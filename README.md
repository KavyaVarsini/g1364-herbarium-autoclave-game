# G1364: Herbarium Autoclave

A 2D cycle-driven logic and pressure-regulation puzzle game built with **HTML5 Canvas**, **Vanilla JavaScript**, **CSS3**, and the **Web Audio API** — with zero external libraries or asset dependencies.

---

## Overview

Control interconnected pressed-flora autoclave chambers inside Victorian botanical glass conservatories. Maintain each chamber inside its safe operating pressure band (`kPa`) until sterilization completes, adapt to alternating **Ebb** and **Flood** tidal currents, and protect delicate specimens from **spore-drift contamination**.

---

## Project Structure

```text
g1364-herbarium-autoclave/
├── index.html            # Game shell, HUD, Site Briefing overlay, and menu screens
├── style.css             # Botanical laboratory theme, responsive mobile layout, spotlight UI
├── favicon.svg           # Rounded-square botanical autoclave SVG icon
├── manifest.json         # Web app manifest for standalone mobile home-screen install
├── sw.js                 # Service Worker for offline PWA caching and fast startup
├── icons/
│   ├── apple-touch-icon.png  # 180×180 iOS home-screen icon
│   ├── icon-192.png          # 192×192 PWA icon
│   └── icon-512.png          # 512×512 PWA icon
├── js/
│   ├── audio.js          # Web Audio API procedural sound synthesis
│   ├── autoclave.js      # Chamber physics, valve rates, pipes, barriers, emergency vent
│   ├── contamination.js  # Floating spore particles and contamination model
│   ├── tideSystem.js     # Alternating Ebb / Flood tidal current simulation
│   ├── levels.js         # Progressive 6-level definitions & 17-specimen Codex catalog
│   ├── game.js           # Core game controller, win/loss detection, ratings
│   ├── ui.js             # Responsive HTML5 Canvas renderer & pointer hit-testing
│   └── main.js           # Animation loop, Site Briefing tutorial, DOM/touch/keyboard bindings
├── tests/
│   ├── domHarness.js   # Lightweight DOM, Canvas 2D & localStorage test harness
│   ├── game.test.js    # Automated Node.js simulation & solvability tests
│   └── ui.test.js      # Automated UI, menu, briefing & progression tests
├── TESTING_PROGRESS.md # QA testing and commit verification log
└── README.md
```

---

## How to Run Locally

1. Open `index.html` directly in any modern desktop browser, **or** serve the directory with a local static server:
   ```bash
   npx serve .
   ```
   (or `python -m http.server 8080`)
2. Open the served URL in your browser.

### Run Automated Tests (Node.js)

```bash
node --test tests/game.test.js tests/ui.test.js
```

---

## Onboarding, Mobile & Accessibility

- **5-Step Site Briefing**: An interactive pre-game tutorial runs automatically before Level 1 on a first playthrough (and can be replayed anytime from **Site Briefing** on the Main Menu or **`?`** in the HUD). It spotlights live HUD and canvas components—including an interactive Valve Control Deck step—while freezing simulation timers until gameplay begins.
- **Level 3 & Level 4 Mechanic Spotlights**: Quick first-visit spotlights automatically introduce new mechanics when reaching **Level 3** (live interactive **Central Regulator** modes on the Manifold Dock, also controllable via `↑`/`↓` or `W`/`S`) and **Level 4** (**Containment Barriers**, **Stage Sequence Locks**, and **Emergency Blow-Off**, supporting `B` and `E` shortcuts), and can be replayed on those levels via **`?`** in the HUD.
- **Botanical Herbarium Codex**: Sterilizing any chamber specimen unlocks its illustrated field-guide card in the **Herbarium Codex** (accessible from the Main Menu), recording botanical notes, Latin classification, safe `kPa` range, sterilization count, and best protocol rating, with `All`, `Cataloged`, and `Locked` filters.
- **Conservatory Themes**: Switch visual palettes in **Settings** between **Emerald Glasshouse**, **Moonlit Indigo**, and **Sunlit Parchment** (synced across DOM UI, Canvas rendering, and browser `theme-color`).
- **Accessibility & High-Contrast Settings**: Includes **Colorblind Gauge Markers** (high-contrast Okabe-Ito gauge bands, safe/critical boundary ticks, hatched caution zones, and `✓` / `▲` status indicators) and **Reduced Motion** (calms tidal waves, spores, steam, and pulsing animations, plus auto-detects OS `prefers-reduced-motion`).
- **Responsive Mobile & Portrait Workspace**: Adapts automatically for narrow/portrait screens with a 2-row HUD, non-overlapping hint banner, 2×2 compact chamber grid with stepped copper pipes on multi-chamber levels, HiDPI canvas scaling, and unified Pointer Events for touch taps and rotary valve wheel dragging.
- **Offline PWA & Home-Screen Install**: Includes `manifest.json`, `sw.js`, `favicon.svg`, and `icons/` (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) for installing as a standalone, offline-ready mobile web app.

---

## Controls

### Mouse & Touch
- **Tap / Click `-` / `+` buttons** or **drag rotary copper valve wheels** to adjust chamber valve rates (`-2`, `-1`, `0`, `+1`, `+2`).
- **Tap / Click cylinder / `Seal (E)`** on exposed trays to seal them before sterilizing.
- **Tap / Click `Vent (E)`** to release `-18 kPa` of steam pressure on a chamber.
- **Tap / Click `Shield ON/OFF`** (Levels 4–6) to move Containment Barriers onto exposed lanes.
- **Tap / Click Central Regulator modes** (`ISOLATED`, `EQUALIZE`, `BIAS ◀`, `BIAS ▶`) on linked levels (Levels 3, 5 & 6).
- **Tap / Click `EMERGENCY BLOW-OFF`** (Levels 4–6) for a `-26 kPa` conservatory-wide pressure dump.

### Keyboard
- **`←` / `→` or `A` / `D`**: Navigate across chambers and console controls (or `1`–`4` for chambers)
- **`↑` / `↓` or `W` / `S`**: Adjust selected chamber valve (`+1` / `-1`) or cycle Central Regulator
- **`Space`**: Activate focused control (toggle Containment Barrier, cycle valve/regulator, or trigger Emergency Release)
- **`E`**: Seal exposed tray or vent `-18 kPa` steam on the selected chamber
- **`B`**: Toggle Containment Barrier on the selected chamber
- **`R`**: Restart current level
- **`Esc`**: Pause / Resume

---

## Core Rules & Mechanics

- **Safe Pressure & Sterilization**: Each chamber must remain inside its green safe range (`safeMin`–`safeMax` kPa) while sealed and unblocked to advance sterilization toward `100%`.
- **Critical Overpressure**: Reaching a chamber's critical red pressure threshold causes an immediate containment rupture.
- **Tidal Reversals**: Alternating **Ebb (`◀`)** and **Flood (`▶`)** currents reverse pressure drifts on chambers and flip spore wind direction.
- **Spore Contamination**: Unsterilized chambers—especially exposed/unsealed trays and windward lanes—accumulate contamination toward `100%`. Completing a tray triggers an `-8%` bio-purge; Containment Barriers block `85%` of incoming contamination on protected chambers.

---

## Levels

1. **Level 1 – Botanical Initiation** (*Easy*): Single-chamber tutorial introducing valve adjustments, safe pressure bands, and mild spore drift.
2. **Level 2 – Divided Conservatory** (*Easy–Medium*): Dual autoclave lanes with opposing Ebb/Flood tidal pressure drifts and a countdown timer.
3. **Level 3 – Tidal Pressure Chambers** (*Medium*): Three interconnected chambers linked by copper pipes and a **Central Regulator** (`ISOLATED`, `EQUALIZE`, `BIAS ◀`, `BIAS ▶`).
4. **Level 4 – Spore Containment Protocol** (*Medium–Hard*): Exposed trays requiring sealing, sequenced sterilization (`Stage 1 → 2 → 3`), a movable **Containment Barrier**, and an **Emergency Blow-Off Valve**.
5. **Level 5 – Grand Herbarium: Final Sterilization** (*Hard*): Four interconnected chambers, unpredictable Ebb/Flood intervals, dual Containment Barriers, Central Regulator, Emergency Release, and high-density spore drift.
6. **Level 6 – Sovereign Arboretum: Apex Synthesis** (*Master*): Paired Stage 1 (`I & II`) → Stage 2 (`III & IV`) sequence locks across four linked chambers, erratic Flood/Ebb tides, dual Containment Barriers, Central Regulator, Emergency Release, and dense spore storms.
