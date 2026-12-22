'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { TideSystem } = require('../js/tideSystem.js');
const { ContaminationSystem } = require('../js/contamination.js');
const { AutoclaveNetwork } = require('../js/autoclave.js');
const { LEVELS, getLevelConfig, SPECIMEN_CATALOG } = require('../js/levels.js');
const { HerbariumGame } = require('../js/game.js');

test('Pressure increases and decreases according to valve levels and tide drift', () => {
  const game = new HerbariumGame().startLevel(1);
  const ch = game.network.chambers[0];
  const initial = ch.pressure;

  // Set valve to +2 (+9.0 kPa/s, minus -1.1*0.85 ebb drift => positive climb)
  game.setChamberValve(0, 2);
  for (let i = 0; i < 40; i++) game.update(0.05); // 2.0s
  assert.ok(ch.pressure > initial + 12, `Expected pressure to climb, got ${ch.pressure}`);

  const peak = ch.pressure;
  // Set valve to -2 (-9.0 kPa/s)
  game.setChamberValve(0, -2);
  for (let i = 0; i < 40; i++) game.update(0.05); // 2.0s
  assert.ok(ch.pressure < peak - 12, `Expected pressure to drop, got ${ch.pressure}`);
});

test('Sterilization progresses only within safe pressure range and when sealed', () => {
  const game = new HerbariumGame().startLevel(1);
  const ch = game.network.chambers[0];

  // Below safeMin (32 < 65): sterilization stays 0
  game.setChamberValve(0, 0);
  for (let i = 0; i < 40; i++) game.update(0.05);
  assert.equal(ch.sterilization, 0);

  // Move inside safe range [65, 95]
  ch.pressure = 80;
  for (let i = 0; i < 40; i++) game.update(0.05);
  assert.ok(ch.sterilization > 0.1, 'Sterilization should advance inside safe range');

  // Unsealed tray cannot sterilize
  const g4 = new HerbariumGame().startLevel(4);
  const c2 = g4.network.chambers[1];
  assert.equal(c2.sealed, false);
  g4.network.chambers[0].sterilized = true; // bypass stage 1 lock
  c2.pressure = 85;
  for (let i = 0; i < 20; i++) g4.update(0.05);
  assert.equal(c2.sterilization, 0, 'Exposed tray must not sterilize until sealed');
});

test('Tide system alternates Ebb/Flood and reverses spore motion', () => {
  const tide = new TideSystem({ enabled: true, initialPhase: 'EBB', ebbDuration: 5, floodDuration: 5 });
  const contam = new ContaminationSystem({ sporeCount: 10, sporeSpeed: 60 });
  const dummyChamber = [{ sterilized: false, sealed: true, barrierActive: false, pressure: 70, safeMin: 60, contaminationMultiplier: 1 }];

  const xBeforeEbb = contam.spores[0].x;
  contam.update(0.05, dummyChamber, tide.getState());
  assert.ok(contam.spores[0].x < xBeforeEbb, 'Spores must move left during EBB');

  // Advance past 5s to flip tide to FLOOD
  for (let i = 0; i < 110; i++) tide.update(0.05);
  assert.equal(tide.phase, 'FLOOD');
  assert.equal(tide.direction, 1);

  const xBeforeFlood = contam.spores[0].x;
  contam.update(0.05, dummyChamber, tide.getState());
  assert.ok(contam.spores[0].x > xBeforeFlood, 'Spores must move right during FLOOD');
});

test('Failure conditions: overpressure, critical contamination, and timer expiry', () => {
  // 1. Overpressure
  const g1 = new HerbariumGame().startLevel(1);
  g1.network.chambers[0].pressure = 138;
  g1.setChamberValve(0, 2);
  for (let i = 0; i < 20; i++) g1.update(0.05);
  assert.equal(g1.status, 'GAME_OVER');
  assert.match(g1.failureReason, /critical pressure/i);

  // 2. Critical contamination
  const g2 = new HerbariumGame().startLevel(2);
  g2.contamination.level = 99.8;
  for (let i = 0; i < 40; i++) g2.update(0.05);
  assert.equal(g2.status, 'GAME_OVER');
  assert.match(g2.failureReason, /contamination/i);

  // 3. Timer expired
  const g3 = new HerbariumGame().startLevel(2);
  g3.remainingTime = 0.2;
  for (let i = 0; i < 10; i++) g3.update(0.05);
  assert.equal(g3.status, 'GAME_OVER');
  assert.match(g3.failureReason, /timer expired/i);
});

test('Restart resets complete game state cleanly', () => {
  const game = new HerbariumGame().startLevel(3);
  game.network.chambers[0].pressure = 110;
  game.network.chambers[0].sterilization = 0.6;
  game.contamination.level = 42;
  game.elapsedTime = 25;
  game.setCentralMode('BIAS_LEFT');

  game.restartLevel();
  const cfg = getLevelConfig(3);
  assert.equal(game.status, 'PLAYING');
  assert.equal(game.elapsedTime, 0);
  assert.equal(game.remainingTime, cfg.timeLimit);
  assert.equal(game.contamination.level, 0);
  assert.equal(game.network.chambers[0].pressure, cfg.chambers[0].initialPressure);
  assert.equal(game.network.chambers[0].sterilization, 0);
  assert.equal(game.network.centralMode, cfg.initialCentralMode);
});

test('All 6 levels are genuinely playable and completable end-to-end', () => {
  for (const lvl of LEVELS) {
    const game = new HerbariumGame().startLevel(lvl.id);
    const dt = 0.05;
    const maxSteps = 20 * 240; // up to 240s simulated

    for (let step = 0; step < maxSteps && game.status === 'PLAYING'; step++) {
      const net = game.network;
      const tide = game.tide.getState();

      // Isolate manifold once chambers begin approaching individual targets so pipes help early then hold steady
      if (net.hasCentralValve) {
        net.setCentralMode('ISOLATED');
      }

      // Seal any exposed trays immediately
      for (let i = 0; i < net.chambers.length; i++) {
        if (!net.chambers[i].sealed) {
          game.sealChamber(i);
        }
      }

      // Position Containment Barriers on windward unsterilized chambers
      if (net.hasBarriers) {
        const activeCount = net.getActiveBarrierCount();
        const unsterilized = net.chambers
          .map((c, idx) => ({ c, idx }))
          .filter((item) => !item.c.sterilized);
        // Windward order: EBB blows from right->left so right-most chambers take highest drift; FLOOD blows left->right
        unsterilized.sort((a, b) => (tide.direction < 0 ? b.idx - a.idx : a.idx - b.idx));

        for (let b = 0; b < Math.min(net.maxActiveBarriers, unsterilized.length); b++) {
          const targetIdx = unsterilized[b].idx;
          if (!net.chambers[targetIdx].barrierActive && activeCount <= net.maxActiveBarriers) {
            game.toggleBarrier(targetIdx);
          }
        }
      }

      // Emergency blow-off if any active chamber approaches critical
      if (
        net.hasEmergencyValve &&
        net.emergencyCooldown <= 0 &&
        net.chambers.some((c) => !c.sterilized && c.pressure > c.criticalMax - 18)
      ) {
        game.triggerEmergencyRelease();
      }

      // Regulate each chamber's valve toward midpoint of its safe range
      for (let i = 0; i < net.chambers.length; i++) {
        const c = net.chambers[i];
        if (c.sterilized) {
          game.setChamberValve(i, 0);
          continue;
        }
        const mid = (c.safeMin + c.safeMax) / 2;
        if (c.pressure < c.safeMin - 8) {
          game.setChamberValve(i, 2);
        } else if (c.pressure < mid - 2) {
          game.setChamberValve(i, 1);
        } else if (c.pressure > c.safeMax + 8) {
          game.setChamberValve(i, -2);
        } else if (c.pressure > mid + 2) {
          game.setChamberValve(i, -1);
        } else {
          game.setChamberValve(i, 0);
        }
      }

      game.update(dt);
    }

    assert.equal(
      game.status,
      'VICTORY',
      `Level ${lvl.id} (${lvl.title}) did not reach VICTORY: status=${game.status}, reason=${game.failureReason}, contam=${game.contamination.level.toFixed(1)}%`
    );
  }
});

test('All 6 levels are completable with human-paced sequential inputs (1 action per 0.45s)', () => {
  for (const lvl of LEVELS) {
    const game = new HerbariumGame().startLevel(lvl.id);
    const dt = 0.05;
    let cooldown = 0;
    let cursor = 0;
    const maxSteps = 20 * 200;

    for (let step = 0; step < maxSteps && game.status === 'PLAYING'; step++) {
      cooldown -= dt;
      if (cooldown <= 0) {
        cooldown = 0.45;
        const net = game.network;
        const tide = game.tide.getState();
        let acted = false;

        for (let i = 0; i < net.chambers.length && !acted; i++) {
          if (!net.chambers[i].sealed) acted = game.sealChamber(i);
        }

        if (!acted && net.hasCentralValve && net.centralMode !== 'ISOLATED') {
          acted = game.setCentralMode('ISOLATED');
        }

        if (!acted && net.hasEmergencyValve && net.emergencyCooldown <= 0) {
          if (net.chambers.some((c) => !c.sterilized && c.pressure > c.criticalMax - 24)) {
            acted = game.triggerEmergencyRelease();
          }
        }

        // Handle any chamber approaching danger before moving shields
        if (!acted) {
          const dangerIdx = net.chambers.findIndex(
            (c) => !c.sterilized && (c.pressure > c.safeMax || (c.pressure > c.safeMax - 12 && c.netRate > 4))
          );
          if (dangerIdx >= 0) {
            const c = net.chambers[dangerIdx];
            if (c.pressure > c.safeMax + 10 && c.ventCooldown <= 0) {
              acted = game.ventChamber(dangerIdx);
            } else if (c.valveLevel > -2) {
              acted = game.adjustChamberValve(dangerIdx, -1);
            }
          }
        }

        if (!acted && net.hasBarriers) {
          const ordered = net.chambers
            .map((c, idx) => ({ c, idx }))
            .filter((x) => !x.c.sterilized)
            .sort((a, b) => (tide.direction < 0 ? b.idx - a.idx : a.idx - b.idx));
          for (let b = 0; b < Math.min(net.maxActiveBarriers, ordered.length); b++) {
            if (!ordered[b].c.barrierActive) {
              acted = game.toggleBarrier(ordered[b].idx);
              break;
            }
          }
        }

        if (!acted) {
          // Pick the chamber with the highest urgency (overpressure > distance from midpoint)
          let bestIdx = -1;
          let bestScore = -1;
          let bestWant = 0;
          let wantVent = false;
          for (let off = 0; off < net.chambers.length; off++) {
            const idx = (cursor + off) % net.chambers.length;
            const c = net.chambers[idx];
            if (c.sterilized) {
              if (c.valveLevel !== 0) {
                bestIdx = idx;
                bestWant = 0;
                bestScore = 200;
                break;
              }
              continue;
            }
            const mid = (c.safeMin + c.safeMax) / 2;
            const projected = c.pressure + c.netRate * 2.2;
            let want = 0;
            if (c.pressure < c.safeMin - 5) want = 2;
            else if (c.pressure < mid - 3 && projected < c.safeMax - 4) want = 1;
            else if (c.pressure > c.safeMax + 5 || projected > c.safeMax + 8) want = -2;
            else if (c.pressure > mid + 3 || projected > c.safeMax) want = -1;

            const needsVent = c.pressure > c.safeMax + 12 && c.ventCooldown <= 0;
            if (needsVent || c.valveLevel !== want) {
              const overshootRisk = projected > c.safeMax ? 90 : 0;
              const urgency =
                Math.abs(c.pressure - mid) + (c.pressure > c.safeMax ? 120 : overshootRisk);
              if (urgency > bestScore) {
                bestScore = urgency;
                bestIdx = idx;
                bestWant = want;
                wantVent = needsVent;
              }
            }
          }
          if (bestIdx >= 0) {
            const c = net.chambers[bestIdx];
            if (wantVent) {
              game.ventChamber(bestIdx);
            } else {
              game.adjustChamberValve(bestIdx, bestWant > c.valveLevel ? 1 : -1);
            }
            cursor = (bestIdx + 1) % net.chambers.length;
          }
        }
      }
      game.update(dt);
    }

    assert.equal(
      game.status,
      'VICTORY',
      `Human-paced Level ${lvl.id} failed: status=${game.status}, reason=${game.failureReason}`
    );
  }
});

test('Central manifold modes, sequence order, barriers, and pause/resume work properly', () => {
  // Central manifold BIAS_RIGHT transfers pressure left -> right vs ISOLATED
  const g3Iso = new HerbariumGame().startLevel(3);
  g3Iso.network.chambers[0].pressure = 80;
  g3Iso.network.chambers[1].pressure = 50;
  g3Iso.network.chambers[2].pressure = 50;
  g3Iso.setCentralMode('ISOLATED');
  g3Iso.update(0.05);

  const g3Right = new HerbariumGame().startLevel(3);
  g3Right.network.chambers[0].pressure = 80;
  g3Right.network.chambers[1].pressure = 50;
  g3Right.network.chambers[2].pressure = 50;
  g3Right.setCentralMode('BIAS_RIGHT');
  g3Right.update(0.05);
  assert.ok(
    g3Right.network.chambers[2].pressure > g3Iso.network.chambers[2].pressure,
    'BIAS_RIGHT should feed rightmost chamber relative to ISOLATED'
  );

  // Sequence order in Level 4
  const g4 = new HerbariumGame().startLevel(4);
  g4.sealChamber(1);
  g4.network.chambers[1].pressure = 85;
  g4.update(0.05);
  assert.equal(g4.network.chambers[1].sequenceBlocked, true);
  assert.equal(g4.network.chambers[1].sterilization, 0);

  g4.network.chambers[0].sterilized = true;
  g4.update(0.05);
  assert.equal(g4.network.chambers[1].sequenceBlocked, false);
  assert.ok(g4.network.chambers[1].sterilization > 0);

  // Containment barrier slows contamination rate
  const cUnshielded = new HerbariumGame().startLevel(4);
  cUnshielded.update(0.05);
  const rateUnshielded = cUnshielded.contamination.ratePerSecond;

  const cShielded = new HerbariumGame().startLevel(4);
  cShielded.toggleBarrier(0);
  cShielded.update(0.05);
  const rateShielded = cShielded.contamination.ratePerSecond;
  assert.ok(rateShielded < rateUnshielded * 0.85, 'Barrier should noticeably reduce contamination rate');

  // Pause freezes simulation updates
  cShielded.pause();
  const tPaused = cShielded.elapsedTime;
  const pPaused = cShielded.network.chambers[0].pressure;
  for (let i = 0; i < 20; i++) cShielded.update(0.05);
  assert.equal(cShielded.elapsedTime, tPaused);
  assert.equal(cShielded.network.chambers[0].pressure, pPaused);
  cShielded.resume();
  cShielded.update(0.05);
  assert.ok(cShielded.elapsedTime > tPaused);
});

test('Specimen catalog covers all chambers and fires onChamberSterilized unlock hook', () => {
  const totalChambers = LEVELS.reduce((acc, lvl) => acc + lvl.chambers.length, 0);
  assert.equal(SPECIMEN_CATALOG.length, totalChambers);
  assert.ok(SPECIMEN_CATALOG.every((s) => s.displayName && s.latinName && s.notes && s.safeMax > s.safeMin));

  const unlocked = [];
  const game = new HerbariumGame({
    onChamberSterilized: (ch, levelId) => unlocked.push(`${levelId}:${ch.id}`)
  }).startLevel(1);

  game.network.chambers[0].pressure = 80;
  for (let i = 0; i < 300 && game.status === 'PLAYING'; i++) {
    game.update(0.05);
  }
  assert.equal(game.status, 'VICTORY');
  assert.deepEqual(unlocked, ['1:c1']);
});

test('Core mechanics: valve clamping, vent cooldown, emergency blow-off, paired locks, and zero-pressure manifold guard', () => {
  const g1 = new HerbariumGame().startLevel(1);
  const c0 = g1.network.chambers[0];

  // Valve clamping and non-finite guard
  assert.equal(g1.setChamberValve(0, 99), true);
  assert.equal(c0.valveLevel, 2);
  assert.equal(g1.setChamberValve(0, Number.NaN), false);
  assert.equal(c0.valveLevel, 2);
  assert.equal(g1.setChamberValve(0, -99), true);
  assert.equal(c0.valveLevel, -2);

  // Vent releases 18 kPa and respects 3s cooldown and minimum pressure floor
  c0.pressure = 80;
  assert.equal(g1.ventChamber(0), true);
  assert.equal(c0.pressure, 62);
  assert.equal(g1.ventChamber(0), false, 'Vent must respect cooldown');
  c0.ventCooldown = 0;
  c0.pressure = 1.5;
  assert.equal(g1.ventChamber(0), false, 'Vent must not fire at <= 2 kPa');

  // Emergency Blow-Off unavailable on L1, available on L4 with cooldown
  assert.equal(g1.triggerEmergencyRelease(), false);
  const g4 = new HerbariumGame().startLevel(4);
  g4.network.chambers[0].pressure = 100;
  g4.network.chambers[1].pressure = 90;
  g4.network.chambers[2].pressure = 20;
  assert.equal(g4.triggerEmergencyRelease(), true);
  assert.equal(g4.network.chambers[0].pressure, 74);
  assert.equal(g4.network.chambers[1].pressure, 64);
  assert.equal(g4.network.chambers[2].pressure, 0);
  assert.equal(g4.triggerEmergencyRelease(), false, 'Emergency blow-off must respect cooldown');

  // BIAS_RIGHT must not pump phantom pressure when donor chamber is at 0 kPa
  const g3 = new HerbariumGame().startLevel(3);
  g3.network.chambers[0].pressure = 0;
  g3.network.chambers[1].pressure = 0;
  g3.network.chambers[2].pressure = 50;
  g3.network.chambers.forEach((ch) => {
    ch.ebbDrift = 0;
    ch.floodDrift = 0;
    ch.valveLevel = 0;
  });
  g3.setCentralMode('BIAS_RIGHT');
  g3.update(0.05);
  assert.equal(g3.network.chambers[2].pressure, 50);

  // Level 6 paired Stage 1 (I & II) -> Stage 2 (III & IV) sequence locks
  const g6 = new HerbariumGame().startLevel(6);
  g6.sealChamber(1);
  g6.sealChamber(2);
  g6.sealChamber(3);
  g6.network.chambers[2].pressure = 95;
  g6.network.chambers[0].sterilized = true; // only half of Stage 1 done
  g6.update(0.05);
  assert.equal(g6.network.chambers[2].sequenceBlocked, true);
  assert.equal(g6.network.chambers[2].sterilization, 0);

  g6.network.chambers[1].sterilized = true; // both Stage 1 chambers done
  g6.update(0.05);
  assert.equal(g6.network.chambers[2].sequenceBlocked, false);
  assert.ok(g6.network.chambers[2].sterilization > 0);
});

test('Game state transitions enforce valid actions per state and clean returnToMenu()', () => {
  const states = [];
  const game = new HerbariumGame({ onStateChange: (s) => states.push(s) });

  assert.equal(game.status, 'MENU');
  assert.equal(game.adjustChamberValve(0, 1), false);
  assert.equal(game.ventChamber(0), false);
  game.pause();
  assert.equal(game.status, 'MENU');

  // MENU -> PLAYING -> PAUSED -> PLAYING -> VICTORY
  game.startLevel(1);
  assert.equal(game.status, 'PLAYING');
  game.pause();
  assert.equal(game.status, 'PAUSED');
  assert.equal(game.adjustChamberValve(0, 1), false, 'Controls must be blocked while paused');
  game.resume();
  assert.equal(game.status, 'PLAYING');

  game.network.chambers[0].pressure = 80;
  for (let i = 0; i < 300 && game.status === 'PLAYING'; i++) game.update(0.05);
  assert.equal(game.status, 'VICTORY');
  assert.equal(game.adjustChamberValve(0, 1), false, 'Controls must be blocked on VICTORY');

  // VICTORY -> MENU cleans active simulation state
  game.returnToMenu();
  assert.equal(game.status, 'MENU');
  assert.equal(game.network, null);
  assert.equal(game.tide, null);
  assert.equal(game.contamination, null);

  // PLAYING -> GAME_OVER -> restartLevel() -> PLAYING
  game.startLevel(1);
  game.network.chambers[0].pressure = 141;
  game.setChamberValve(0, 2);
  game.update(0.05);
  assert.equal(game.status, 'GAME_OVER');
  assert.equal(game.setChamberValve(0, -1), false, 'Controls must be blocked on GAME_OVER');
  game.restartLevel();
  assert.equal(game.status, 'PLAYING');
  assert.deepEqual(states, ['PLAYING', 'PAUSED', 'PLAYING', 'VICTORY', 'MENU', 'PLAYING', 'GAME_OVER', 'PLAYING']);
});

test('Timers, cooldowns, sterilization progress, and pause/resume behavior remain accurate', () => {
  // Untimed Level 1
  const g1 = new HerbariumGame().startLevel(1);
  assert.equal(g1.remainingTime, null);
  g1.update(0.05);
  assert.ok(Math.abs(g1.elapsedTime - 0.05) < 1e-9);

  // Timed Level 4: countdown, tide timer, vent & emergency cooldowns, sterilization progress
  const g4 = new HerbariumGame().startLevel(4);
  const cfg4 = getLevelConfig(4);
  assert.equal(g4.remainingTime, cfg4.timeLimit);

  g4.network.chambers[0].pressure = 75;
  g4.ventChamber(0);
  assert.equal(g4.network.chambers[0].ventCooldown, 3.0);
  g4.triggerEmergencyRelease();
  assert.equal(g4.network.emergencyCooldown, cfg4.emergencyCooldown);

  const initialTideTimer = g4.tide.phaseTimer;
  g4.network.chambers[0].pressure = 75; // inside safe [60, 90]
  for (let i = 0; i < 40; i++) g4.update(0.05); // 2.0s

  assert.ok(Math.abs(g4.elapsedTime - 2.0) < 1e-6);
  assert.ok(Math.abs(g4.remainingTime - (cfg4.timeLimit - 2.0)) < 1e-6);
  assert.ok(Math.abs(g4.tide.phaseTimer - (initialTideTimer - 2.0)) < 1e-6);
  assert.ok(Math.abs(g4.network.chambers[0].ventCooldown - 1.0) < 1e-6);
  assert.ok(Math.abs(g4.network.emergencyCooldown - (cfg4.emergencyCooldown - 2.0)) < 1e-6);
  assert.ok(g4.network.chambers[0].sterilization > 0.1);

  // Pause freezes every timer & progress value; resume continues smoothly
  g4.pause();
  const snap = {
    elapsed: g4.elapsedTime,
    remaining: g4.remainingTime,
    tide: g4.tide.phaseTimer,
    vent: g4.network.chambers[0].ventCooldown,
    emerg: g4.network.emergencyCooldown,
    steril: g4.network.chambers[0].sterilization
  };
  for (let i = 0; i < 30; i++) g4.update(0.05);
  assert.equal(g4.elapsedTime, snap.elapsed);
  assert.equal(g4.remainingTime, snap.remaining);
  assert.equal(g4.tide.phaseTimer, snap.tide);
  assert.equal(g4.network.chambers[0].ventCooldown, snap.vent);
  assert.equal(g4.network.emergencyCooldown, snap.emerg);
  assert.equal(g4.network.chambers[0].sterilization, snap.steril);

  g4.resume();
  for (let i = 0; i < 21; i++) g4.update(0.05); // +1.05s to clear float epsilon
  assert.equal(g4.network.chambers[0].ventCooldown, 0);
  assert.ok(g4.elapsedTime > snap.elapsed);
  assert.ok(g4.remainingTime < snap.remaining);
});
