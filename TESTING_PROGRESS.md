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
