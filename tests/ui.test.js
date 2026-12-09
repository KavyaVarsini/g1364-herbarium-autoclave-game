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
