'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./domHarness.js');

test('Landing page initializes cleanly with all menu controls and counters', () => {
  const env = loadApp();
  const { byId, app } = env;

  assert.equal(app.game.status, 'MENU');
  assert.deepEqual(env.getActiveScreens(), ['menu']);
  assert.equal(byId.get('hud-bar').classList.contains('hidden'), true);

  assert.equal(byId.get('btn-play').textContent, 'Play Conservatory');
  assert.equal(byId.get('menu-codex-count').textContent, '0/17');
  assert.equal(byId.get('menu-progress-summary').textContent, '0 / 6 Protocols Completed');
  assert.equal(byId.get('btn-menu-sound').textContent, 'Sound: ON');

  // Verify every landing page button exists and is enabled
  for (const id of [
    'btn-play',
    'btn-levels',
    'btn-codex',
    'btn-briefing',
    'btn-howto',
    'btn-settings',
    'btn-menu-sound'
  ]) {
    const btn = byId.get(id);
    assert.ok(btn, `Expected landing page button #${id} to exist`);
    assert.equal(btn.disabled, false, `Expected #${id} to be enabled`);
  }
});

test('Landing page buttons navigate to every destination and toggle sound', () => {
  const env = loadApp();
  const { byId, app } = env;

  // Sound toggle on landing page
  byId.get('btn-menu-sound').click();
  assert.equal(byId.get('btn-menu-sound').textContent, 'Sound: OFF');
  assert.equal(app.game.audio.muted, true);
  byId.get('btn-menu-sound').click();
  assert.equal(byId.get('btn-menu-sound').textContent, 'Sound: ON');
  assert.equal(app.game.audio.muted, false);

  // Level Selection & Back
  byId.get('btn-levels').click();
  assert.deepEqual(env.getActiveScreens(), ['levels']);
  byId.get('btn-levels-back').click();
  assert.deepEqual(env.getActiveScreens(), ['menu']);

  // Herbarium Codex & Back
  byId.get('btn-codex').click();
  assert.deepEqual(env.getActiveScreens(), ['codex']);
  byId.get('btn-codex-back').click();
  assert.deepEqual(env.getActiveScreens(), ['menu']);

  // How to Play & Back
  byId.get('btn-howto').click();
  assert.deepEqual(env.getActiveScreens(), ['howto']);
  byId.get('btn-howto-back').click();
  assert.deepEqual(env.getActiveScreens(), ['menu']);

  // Settings & Back
  byId.get('btn-settings').click();
  assert.deepEqual(env.getActiveScreens(), ['settings']);
  byId.get('btn-settings-back').click();
  assert.deepEqual(env.getActiveScreens(), ['menu']);

  // Site Briefing from Landing Page & Skip returns to menu
  byId.get('btn-briefing').click();
  assert.equal(app.briefingState.active, true);
  assert.equal(byId.get('briefing-overlay').classList.contains('hidden'), false);
  byId.get('btn-briefing-skip').click();
  assert.equal(app.briefingState.active, false);
  assert.deepEqual(env.getActiveScreens(), ['menu']);
  assert.equal(app.game.status, 'MENU');
});

test('Landing page Play button clamps out-of-range unlockedLevel and starts Briefing on first run', () => {
  const envCorrupt = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({ unlockedLevel: 99, completed: {} })
    }
  });
  assert.equal(envCorrupt.byId.get('btn-play').textContent, 'Continue (Level 6)');

  const envFresh = loadApp();
  envFresh.byId.get('btn-play').click();
  assert.equal(envFresh.app.briefingState.active, true);
  assert.equal(envFresh.app.briefingState.mode, 'SITE');
  assert.equal(envFresh.app.game.currentLevelId, 1);
});

test('Site Briefing 5-step tutorial navigates, supports interactive valve control, freezes time, and launches Level 1', () => {
  const env = loadApp();
  const { byId, app } = env;

  byId.get('btn-briefing').click();
  assert.equal(app.briefingState.active, true);
  assert.equal(app.briefingState.stepIndex, 0);
  assert.equal(byId.get('briefing-kicker').textContent, 'SITE BRIEFING · STEP 1 OF 5');
  assert.equal(byId.get('btn-briefing-prev').disabled, true);

  // Advance to interactive Step 2 (Valve Control Deck)
  byId.get('btn-briefing-next').click();
  assert.equal(app.briefingState.stepIndex, 1);
  assert.equal(byId.get('btn-briefing-prev').disabled, false);
  assert.match(byId.get('briefing-interactive-pill').textContent, /Try it live/);

  // Keyboard interactive valve test
  env.pressKey('ArrowUp');
  assert.equal(app.game.network.chambers[0].valveLevel, 1);
  assert.match(byId.get('briefing-interactive-pill').textContent, /FEED \+1/);

  // Simulation time must remain frozen while briefing is active
  env.tickFrames(30, 50);
  assert.equal(app.game.elapsedTime, 0);

  // Back and forward navigation
  byId.get('btn-briefing-prev').click();
  assert.equal(app.briefingState.stepIndex, 0);
  byId.get('btn-briefing-next').click();
  assert.equal(app.briefingState.stepIndex, 1);

  // Advance through steps 3, 4, 5 and begin actual game
  byId.get('btn-briefing-next').click(); // step 3
  byId.get('btn-briefing-next').click(); // step 4
  byId.get('btn-briefing-next').click(); // step 5
  assert.equal(byId.get('btn-briefing-next').textContent, 'Begin Sterilization →');

  byId.get('btn-briefing-next').click();
  assert.equal(app.briefingState.active, false);
  assert.equal(app.game.status, 'PLAYING');
  assert.equal(app.game.currentLevelId, 1);
  assert.equal(app.game.network.chambers[0].valveLevel, 0); // clean reset on launch
});

test('Level 3 and Level 4 mechanic spotlights and mid-game replay work with keyboard and buttons', () => {
  const env = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 4,
        briefingCompleted: true,
        mechanicBriefingsSeen: {},
        completed: {},
        codex: {}
      })
    }
  });
  const { byId, app } = env;

  // Level 3 first visit triggers Level 3 Spotlight
  app.launchLevel(3);
  assert.equal(app.briefingState.active, true);
  assert.equal(app.briefingState.mode, 'LEVEL3');
  env.pressKey('ArrowUp');
  assert.notEqual(app.game.network.centralMode, 'EQUALIZE');
  assert.match(byId.get('briefing-interactive-pill').textContent, /Tap Begin to start/);
  byId.get('btn-briefing-next').click();
  assert.equal(app.briefingState.active, false);
  assert.equal(app.game.status, 'PLAYING');

  // Mid-game replay on Level 3 shows Resume Protocol
  byId.get('btn-hud-briefing').click();
  assert.equal(app.briefingState.active, true);
  assert.equal(app.briefingState.midGame, true);
  assert.equal(byId.get('btn-briefing-next').textContent, 'Resume Protocol →');
  env.pressKey('Escape');
  assert.equal(app.briefingState.active, false);
  assert.equal(app.game.status, 'PLAYING');

  // Level 4 first visit triggers 2-step Level 4 Spotlight with B / E keyboard shortcuts
  app.launchLevel(4);
  assert.equal(app.briefingState.active, true);
  assert.equal(app.briefingState.mode, 'LEVEL4');
  env.pressKey('b');
  env.pressKey('e');
  assert.equal(app.game.network.chambers[1].barrierActive, true);
  assert.equal(app.game.network.chambers[1].sealed, true);
  assert.match(byId.get('briefing-interactive-pill').textContent, /Tray Sealed · Shield Active/);

  byId.get('btn-briefing-next').click();
  assert.equal(app.briefingState.stepIndex, 1);
  assert.equal(byId.get('briefing-title').textContent, 'Emergency Blow-Off Valve');
  byId.get('btn-briefing-next').click();
  assert.equal(app.briefingState.active, false);
  assert.equal(app.game.status, 'PLAYING');
});

test('Main menu transitions, invalid unlockedLevel clamping, and pause-to-menu hint cleanup work cleanly', () => {
  // Invalid unlockedLevel <= 0 must clamp safely to Level 1 when Play is clicked
  const envBad = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 0,
        briefingCompleted: true,
        completed: {},
        codex: {}
      })
    }
  });
  assert.equal(envBad.byId.get('btn-play').textContent, 'Play Conservatory');
  envBad.byId.get('btn-play').click();
  assert.equal(envBad.app.game.status, 'PLAYING');
  assert.equal(envBad.app.game.currentLevelId, 1);
  assert.equal(envBad.byId.get('hint-banner').classList.contains('hidden'), false);

  // Pause -> Level Selection -> Back to Main Menu must hide HUD and hint banner
  envBad.byId.get('btn-hud-pause').click();
  assert.deepEqual(envBad.getActiveScreens(), ['pause']);
  envBad.byId.get('btn-pause-howto').click();
  assert.deepEqual(envBad.getActiveScreens(), ['howto']);
  envBad.byId.get('btn-howto-back').click();
  assert.deepEqual(envBad.getActiveScreens(), ['pause']);

  envBad.byId.get('btn-pause-levels').click();
  assert.deepEqual(envBad.getActiveScreens(), ['levels']);
  assert.equal(envBad.byId.get('hud-bar').classList.contains('hidden'), true);
  assert.equal(envBad.byId.get('hint-banner').classList.contains('hidden'), true);

  envBad.byId.get('btn-levels-back').click();
  assert.deepEqual(envBad.getActiveScreens(), ['menu']);
  assert.equal(envBad.app.game.status, 'MENU');
});

test('Level Selection renders 6 levels, enforces locks, unlocks next level, and updates Codex filters', () => {
  const env = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 1,
        briefingCompleted: true,
        mechanicBriefingsSeen: { 3: true, 4: true },
        completed: {},
        codex: {}
      })
    }
  });
  const { byId, app } = env;

  byId.get('btn-levels').click();
  const cards = byId.get('levels-grid').children;
  assert.equal(cards.length, 6);
  assert.equal(cards[0].classList.contains('unlocked'), true);
  assert.equal(cards[0].children[4].textContent, 'Start Protocol');
  assert.equal(cards[0].children[4].disabled, false);

  for (let i = 1; i < 6; i++) {
    assert.equal(cards[i].classList.contains('locked'), true);
    assert.equal(cards[i].children[4].textContent, 'Locked');
    assert.equal(cards[i].children[4].disabled, true);
    cards[i].children[4].click(); // should remain in menu/levels
  }
  assert.equal(app.game.status, 'MENU');

  // Launch Level 1 from card button and complete it
  cards[0].children[4].click();
  assert.equal(app.game.status, 'PLAYING');
  assert.equal(app.game.currentLevelId, 1);

  app.game.network.chambers[0].pressure = 80;
  for (let i = 0; i < 300 && app.game.status === 'PLAYING'; i++) {
    app.game.update(0.05);
  }
  assert.equal(app.game.status, 'VICTORY');
  assert.deepEqual(env.getActiveScreens(), ['victory']);

  // Go to Level Selection from Victory: Level 1 is Replay, Level 2 is unlocked, Levels 3-6 locked
  byId.get('btn-victory-levels').click();
  const updatedCards = byId.get('levels-grid').children;
  assert.equal(updatedCards[0].children[4].textContent, 'Replay Level');
  assert.match(updatedCards[0].children[3].textContent, /Completed · Rating [SABC]/);
  assert.equal(updatedCards[1].classList.contains('unlocked'), true);
  assert.equal(updatedCards[1].children[4].textContent, 'Start Protocol');
  assert.equal(updatedCards[2].classList.contains('locked'), true);

  // Replay Level 1 and launch Level 2
  updatedCards[1].children[4].click();
  assert.equal(app.game.currentLevelId, 2);
  assert.equal(app.game.status, 'PLAYING');

  // Check Codex count and filters (1 cataloged, 16 locked)
  byId.get('btn-hud-pause').click();
  byId.get('btn-pause-levels').click();
  byId.get('btn-levels-back').click();
  byId.get('btn-codex').click();
  assert.equal(byId.get('codex-summary').textContent, '1 / 17 Specimens Cataloged');
  assert.equal(byId.get('codex-grid').children.length, 17);

  const filterBtns = env.document.querySelectorAll('[data-codex-filter]');
  filterBtns.find((b) => b.dataset.codexFilter === 'unlocked').click();
  assert.equal(byId.get('codex-grid').children.length, 1);
  filterBtns.find((b) => b.dataset.codexFilter === 'locked').click();
  assert.equal(byId.get('codex-grid').children.length, 16);
  filterBtns.find((b) => b.dataset.codexFilter === 'all').click();
  assert.equal(byId.get('codex-grid').children.length, 17);
});

test('Player keyboard, pointer click, and rotary valve wheel drag controls work across chambers and dock', () => {
  const env = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 5,
        briefingCompleted: true,
        mechanicBriefingsSeen: { 3: true, 4: true },
        completed: {},
        codex: {}
      })
    }
  });
  const { app, byId } = env;
  const canvas = byId.get('game-canvas');

  app.launchLevel(5);
  app.renderer.render(0);

  // Number keys 1-4 select chambers; ArrowUp/W & ArrowDown/S adjust valve
  env.pressKey('3');
  assert.equal(app.game.selectedChamberIndex, 2);
  env.pressKey('w');
  assert.equal(app.game.network.chambers[2].valveLevel, 1);
  env.pressKey('e'); // seals exposed Chamber III
  assert.equal(app.game.network.chambers[2].sealed, true);
  env.pressKey('b'); // activates barrier on Chamber III
  assert.equal(app.game.network.chambers[2].barrierActive, true);

  // Navigate to CENTRAL and EMERGENCY dock slots with ArrowRight / D
  env.pressKey('4');
  env.pressKey('ArrowRight'); // CENTRAL slot
  assert.equal(app.renderer.getCurrentNavSlot().type, 'CENTRAL');
  const prevCentral = app.game.network.centralMode;
  env.pressKey(' ');
  assert.notEqual(app.game.network.centralMode, prevCentral);

  env.pressKey('d'); // EMERGENCY slot
  assert.equal(app.renderer.getCurrentNavSlot().type, 'EMERGENCY');
  const pBefore = app.game.network.chambers[0].pressure;
  env.pressKey(' ');
  assert.equal(app.game.network.chambers[0].pressure, pBefore - 26);

  // Pointer click on Seal button of Chamber IV updates selectedChamberIndex & focusSlotIndex
  app.renderer.render(0.1);
  const seal4 = app.renderer.hitRegions.find((r) => r.id === 'seal-3');
  assert.ok(seal4, 'Expected seal-3 hitRegion on Level 5');
  const rect = canvas.getBoundingClientRect();
  canvas.dispatchEvent({
    type: 'pointerdown',
    pointerId: 1,
    clientX: rect.left + seal4.x + seal4.w / 2,
    clientY: rect.top + seal4.y + seal4.h / 2
  });
  env.window.dispatchEvent({ type: 'pointerup' });
  assert.equal(app.game.network.chambers[3].sealed, true);
  assert.equal(app.game.selectedChamberIndex, 3);
  assert.equal(app.renderer.focusSlotIndex, 3);

  // Pointer drag on rotary valve wheel adjusts valve and stops cleanly on pause
  const wheel0 = app.renderer.hitRegions.find((r) => r.id === 'wheel-0');
  assert.ok(wheel0, 'Expected wheel-0 hitRegion');
  const startX = rect.left + wheel0.x + wheel0.w / 2;
  const startY = rect.top + wheel0.y + wheel0.h / 2;
  canvas.dispatchEvent({ type: 'pointerdown', pointerId: 2, clientX: startX, clientY: startY });
  canvas.dispatchEvent({ type: 'pointermove', pointerId: 2, clientX: startX, clientY: startY - 44 });
  assert.equal(app.game.network.chambers[0].valveLevel, 2);
  env.pressKey('Escape'); // pause mid-drag
  assert.equal(app.game.status, 'PAUSED');
  canvas.dispatchEvent({ type: 'pointermove', pointerId: 2, clientX: startX, clientY: startY + 44 });
  assert.equal(app.renderer.draggingChamber, null);
});

test('Interactive HUD buttons, canvas hit regions, cooldown disabling, and hover cursors work accurately', () => {
  const env = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 5,
        briefingCompleted: true,
        mechanicBriefingsSeen: { 3: true, 4: true },
        completed: {},
        codex: {}
      })
    }
  });
  const { app, byId } = env;
  const canvas = byId.get('game-canvas');
  const rect = canvas.getBoundingClientRect();

  app.launchLevel(5);
  app.renderer.render(0.1);

  // Verify every interactive hit region exists on Level 5
  const ids = new Set(app.renderer.hitRegions.map((r) => r.id));
  for (const expected of [
    'cyl-0', 'minus-0', 'plus-0', 'wheel-0', 'vent-0', 'barrier-0',
    'cyl-2', 'seal-2', 'barrier-2',
    'central-ISOLATED', 'central-EQUALIZE', 'central-BIAS_LEFT', 'central-BIAS_RIGHT',
    'emergency-release'
  ]) {
    assert.ok(ids.has(expected), `Missing interactive region ${expected}`);
  }

  // Hovering a button sets hoverId and pointer cursor; moving off resets to default
  const plus0 = app.renderer.hitRegions.find((r) => r.id === 'plus-0');
  canvas.dispatchEvent({
    type: 'pointermove',
    clientX: rect.left + plus0.x + 5,
    clientY: rect.top + plus0.y + 5
  });
  assert.equal(app.renderer.hoverId, 'plus-0');
  assert.equal(canvas.style.cursor, 'pointer');

  canvas.dispatchEvent({ type: 'pointermove', clientX: rect.left + 2, clientY: rect.top + 2 });
  assert.equal(app.renderer.hoverId, null);
  assert.equal(canvas.style.cursor, 'default');

  // Clicking Vent and Emergency Release disables them during cooldown on next render
  const vent0 = app.renderer.hitRegions.find((r) => r.id === 'vent-0');
  app.game.network.chambers[0].pressure = 80;
  canvas.dispatchEvent({
    type: 'pointerdown',
    clientX: rect.left + vent0.x + 5,
    clientY: rect.top + vent0.y + 5
  });
  const emerg = app.renderer.hitRegions.find((r) => r.id === 'emergency-release');
  canvas.dispatchEvent({
    type: 'pointerdown',
    clientX: rect.left + emerg.x + 5,
    clientY: rect.top + emerg.y + 5
  });
  app.renderer.render(0.2);
  assert.equal(app.renderer.hitRegions.some((r) => r.id === 'vent-0'), false);
  assert.equal(app.renderer.hitRegions.some((r) => r.id === 'emergency-release'), false);

  // HUD ? button must NOT hijack screen when PAUSED
  byId.get('btn-hud-pause').click();
  assert.equal(app.game.status, 'PAUSED');
  byId.get('btn-hud-briefing').click();
  assert.equal(app.briefingState.active, false);
  assert.deepEqual(env.getActiveScreens(), ['pause']);

  // HUD sound & restart buttons work from paused state
  byId.get('btn-hud-sound').click();
  assert.equal(byId.get('btn-hud-sound').textContent, '🔇');
  byId.get('btn-hud-restart').click();
  assert.equal(app.game.status, 'PLAYING');
  assert.equal(app.game.elapsedTime, 0);
});

test('UI overlays and HUD stay synchronized across PLAYING, PAUSED, GAME_OVER, VICTORY, and MENU transitions', () => {
  const env = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 2,
        briefingCompleted: true,
        mechanicBriefingsSeen: {},
        completed: {},
        codex: {}
      })
    }
  });
  const { app, byId } = env;

  app.launchLevel(1);
  assert.equal(app.game.status, 'PLAYING');
  assert.equal(byId.get('hud-bar').classList.contains('hidden'), false);
  assert.deepEqual(env.getActiveScreens(), []);

  // Pause & Resume
  env.pressKey('Escape');
  assert.equal(app.game.status, 'PAUSED');
  assert.deepEqual(env.getActiveScreens(), ['pause']);
  byId.get('btn-resume').click();
  assert.equal(app.game.status, 'PLAYING');
  assert.deepEqual(env.getActiveScreens(), []);

  // Game Over & Retry
  app.game.network.chambers[0].pressure = 141;
  app.game.setChamberValve(0, 2);
  app.game.update(0.05);
  assert.equal(app.game.status, 'GAME_OVER');
  assert.deepEqual(env.getActiveScreens(), ['gameover']);
  byId.get('btn-retry').click();
  assert.equal(app.game.status, 'PLAYING');
  assert.deepEqual(env.getActiveScreens(), []);

  // Victory -> Level Selection -> Back to Menu resets network to idle showcase
  app.game.network.chambers[0].pressure = 80;
  for (let i = 0; i < 300 && app.game.status === 'PLAYING'; i++) app.game.update(0.05);
  assert.equal(app.game.status, 'VICTORY');
  assert.deepEqual(env.getActiveScreens(), ['victory']);
  byId.get('btn-victory-levels').click();
  assert.equal(app.game.status, 'MENU');
  assert.equal(app.game.network, null);
  assert.equal(byId.get('hud-bar').classList.contains('hidden'), true);
});

test('HUD timer formatting displays UNTIMED for Level 1, countdown for timed levels, and freezes on pause', () => {
  const env = loadApp({
    initialStorage: {
      g1364_herbarium_progress: JSON.stringify({
        unlockedLevel: 2,
        briefingCompleted: true,
        mechanicBriefingsSeen: {},
        completed: {},
        codex: {}
      })
    }
  });
  const { app, byId } = env;

  app.launchLevel(1);
  assert.equal(byId.get('hud-time-val').textContent, 'UNTIMED');

  app.launchLevel(2);
  assert.equal(byId.get('hud-time-val').textContent, '01:35');
  env.tickFrames(60, 50); // 3.0s
  assert.equal(byId.get('hud-time-val').textContent, '01:32');
  assert.equal(byId.get('hud-tide-timer').textContent, '9.0s');

  // Pause freezes HUD timer
  byId.get('btn-hud-pause').click();
  env.tickFrames(40, 50);
  assert.equal(byId.get('hud-time-val').textContent, '01:32');
  assert.equal(byId.get('hud-tide-timer').textContent, '9.0s');

  // Resume advances HUD timer
  byId.get('btn-resume').click();
  env.tickFrames(20, 50); // +1.0s
  assert.equal(byId.get('hud-time-val').textContent, '01:31');
});
