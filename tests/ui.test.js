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
