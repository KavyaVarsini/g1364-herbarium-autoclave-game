# Testing Progress Log — G1364: Herbarium Autoclave

- **Repository**: `g1364-herbarium-autoclave`
- **Branch**: `main`
- **Baseline Commit Count**: 15 (latest prior commit: `6c04667`)
- **Target Additional Commits**: 20
- **Minimum Interval Between Commits**: 10 minutes (600 seconds)

---

## Additional Commit 1
- **Commit Hash**: `bf0fe1f`
- **Commit Message**: `test: Verify landing page navigation and buttons`
- **Feature Tested**: Landing page (`#screen-menu`), initial counters, Play/Continue button label, Level Selection, Herbarium Codex, Site Briefing, How to Play, Settings, and Sound toggle buttons.
- **Issues Identified**: `#btn-play` displayed an unclamped `Continue (Level X)` string if saved `unlockedLevel` exceeded `LEVELS.length` (6), even though `launchLevel` clamped the launched level.
- **Fixes Applied**: Clamped `resumeLevel` in `refreshMenuSummary()` in `js/main.js` and added `tests/domHarness.js` + `tests/ui.test.js` landing page suite.
- **Testing Result**: 12/12 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-09 18:36:46 +0530`
- **Next Eligible Commit Time**: `2026-12-09 18:46:46 +0530`

## Additional Commit 2
- **Commit Hash**: `b507760`
- **Commit Message**: `test: Verify demo and tutorial interactions`
- **Feature Tested**: 5-step Site Briefing pre-game tutorial, interactive valve deck step, simulation freeze during briefing, Level 3 Central Regulator spotlight, Level 4 Containment Barrier & Emergency Blow-Off spotlight, and mid-game `?` replay.
- **Issues Identified**: (1) Pressing `B`/`E` during Level 4 spotlight or `Up`/`Down` during Level 3 spotlight did not interact with the spotlighted control despite instructions mentioning `press B`; (2) Level 3 interactive pill prompt said `Tap Begin to start` even during mid-game replay (`Resume Protocol`).
- **Fixes Applied**: Extended briefing `keydown` handling in `js/main.js` for Level 3 (`ArrowUp`/`W`, `ArrowDown`/`S`) and Level 4 (`B`, `E`), updated Level 3 prompt text for mid-game mode, and added tutorial/spotlight tests in `tests/ui.test.js`.
- **Testing Result**: 14/14 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-09 18:49:26 +0530`
- **Next Eligible Commit Time**: `2026-12-09 18:59:26 +0530`

## Additional Commit 3
- **Commit Hash**: `b37357e`
- **Commit Message**: `test: Validate main menu functionality`
- **Feature Tested**: Main Menu transitions across Play, Level Selection, Codex, How to Play (from Menu and from Pause), Settings, and back-navigation cleanup.
- **Issues Identified**: (1) `#btn-play` did not clamp invalid `unlockedLevel <= 0`, which could throw `Unknown level id`; (2) returning to Level Selection from Pause left `#hint-banner` visible over overlays.
- **Fixes Applied**: Clamped `#btn-play` target level in `js/main.js`, extracted `openLevelSelectionFromOverlay()` to hide both HUD and hint banner consistently across Pause/Victory/Game Over, and added tests in `tests/ui.test.js`.
- **Testing Result**: 15/15 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-09 19:06:54 +0530`
- **Next Eligible Commit Time**: `2026-12-09 19:16:54 +0530`

## Additional Commit 4
- **Commit Hash**: `7cd5bd2`
- **Commit Message**: `test: Verify game progression and selection controls`
- **Feature Tested**: Level Selection grid (levels 1–6), locked/unlocked/completed states, replay labels, level unlock progression, and Codex specimen counters & filters (`all`, `unlocked`, `locked`).
- **Issues Identified**: (1) Fallback `#codex-summary` text in `index.html` still showed `0 / 13 Specimens Cataloged` instead of `0 / 17`; (2) `bestTime` calculation in `handleStateChange` could produce `NaN` if a stored completion record had a non-numeric `bestTime`; (3) dynamically generated level buttons omitted `type="button"`.
- **Fixes Applied**: Updated fallback `#codex-summary` text in `index.html` to `0 / 17 Specimens Cataloged`, guarded `prev.bestTime` with `Number.isFinite` and set `btn.type = 'button'` in `js/main.js`, and added progression/filter tests in `tests/ui.test.js`.
- **Testing Result**: 16/16 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-22 18:30:34 +0530`
- **Next Eligible Commit Time**: `2026-12-22 18:40:34 +0530`

## Additional Commit 5
- **Commit Hash**: `8737e35`
- **Commit Message**: `feat: implement autoclave mechanics, chambers, networks, and tests` (core gameplay mechanics validation)
- **Feature Tested**: Valve rates (`-2` to `+2`), safe pressure band sterilization, steam venting & cooldowns, Emergency Blow-Off, Central Manifold transfer (`EQUALIZE`, `BIAS_LEFT`, `BIAS_RIGHT`, `ISOLATED`), and Level 6 paired sequence locks.
- **Issues Identified**: (1) `AutoclaveChamber.setValve()` could propagate `NaN` when passed non-finite input; (2) `BIAS_LEFT` / `BIAS_RIGHT` pumped phantom pressure (`1.2 kPa/s`) even when the donor chamber was at `0 kPa`.
- **Fixes Applied**: Added `Number.isFinite` validation in `AutoclaveChamber.setValve()`, clamped `BIAS_LEFT`/`BIAS_RIGHT` flow to `0` when donor pressure `<= 0` in `js/autoclave.js`, and added core mechanic tests in `tests/game.test.js`.
- **Testing Result**: 17/17 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-22 18:45:35 +0530`
- **Next Eligible Commit Time**: `2026-12-22 18:55:35 +0530`

## Additional Commit 6
- **Commit Hash**: `e9075b1`
- **Commit Message**: `feat: implement canvas-based conservatory UI and conservatory renderer` (player controls & input handling verification)
- **Feature Tested**: Keyboard controls (`←`/`→`/`A`/`D`, `↑`/`↓`/`W`/`S`, `1`–`4`, `Space`, `E`, `B`, `R`, `Esc`), canvas pointer clicks, and vertical rotary valve wheel dragging.
- **Issues Identified**: (1) Clicking `Seal`, `Vent`, or `Shield` canvas buttons did not sync `selectedChamberIndex` / `focusSlotIndex` to that chamber; (2) rotary valve wheel drag did not abort cleanly if game status left `PLAYING`.
- **Fixes Applied**: Added `_selectChamber()` helper across chamber action buttons and guarded pointer drag state on `game.status === 'PLAYING'` in `js/ui.js`, plus added input handling tests in `tests/ui.test.js`.
- **Testing Result**: 18/18 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-22 18:53:46 +0530`
- **Next Eligible Commit Time**: `2026-12-22 19:03:46 +0530`

## Additional Commit 7
- **Commit Hash**: `7045bb4`
- **Commit Message**: `refactor: initialize core game runner and settings management in main.js` (interactive game elements verification)
- **Feature Tested**: HUD action buttons (`?`, Sound, Restart, Pause), canvas interactive buttons (`-`, `+`, cylinder, `Seal`, `Vent`, `Shield`, Central Regulator modes, `EMERGENCY BLOW-OFF`), disabled states during cooldowns, and hover cursor feedback.
- **Issues Identified**: (1) Clicking HUD `?` while `PAUSED`, `VICTORY`, or `GAME_OVER` closed the active overlay and left the screen stuck without restoring it; (2) moving the pointer over the canvas while non-`PLAYING` could preserve stale `hoverId`/cursor state.
- **Fixes Applied**: Guarded `#btn-hud-briefing` on `game.status === 'PLAYING'` in `js/main.js`, reset `hoverId` and cursor when non-`PLAYING` in `js/ui.js`, and added interactive element tests in `tests/ui.test.js`.
- **Testing Result**: 19/19 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-22 19:39:13 +0530`
- **Next Eligible Commit Time**: `2026-12-22 19:49:13 +0530`

## Additional Commit 8
- **Commit Hash**: `5167f63`
- **Commit Message**: `feat: add core game simulation controller and entry point with automated test coverage` (game state transitions validation)
- **Feature Tested**: State transitions across `MENU`, `PLAYING`, `PAUSED`, `VICTORY`, and `GAME_OVER`, action guards per state, and UI overlay/HUD synchronization.
- **Issues Identified**: Returning from gameplay overlays (`Pause`, `Victory`, `Game Over`, `Levels`) to the Main Menu only mutated `game.status = 'MENU'` without clearing `network`/`tide`/`contamination`, preventing the idle conservatory showcase from rendering.
- **Fixes Applied**: Added `HerbariumGame.returnToMenu()` in `js/game.js`, wired it into `js/main.js` menu-return handlers, and added state transition tests in `tests/game.test.js` and `tests/ui.test.js`.
- **Testing Result**: 21/21 tests passing (`node --test tests/game.test.js tests/ui.test.js`).
- **Actual Commit Timestamp**: `2026-12-22 19:51:49 +0530`
- **Next Eligible Commit Time**: `2026-12-22 20:01:49 +0530`
