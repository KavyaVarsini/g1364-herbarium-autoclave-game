(function () {
  'use strict';

  const { AudioEngine, HerbariumGame, ConservatoryRenderer, LEVELS, SPECIMEN_CATALOG } =
    window.Herbarium;

  const STORAGE_PROGRESS_KEY = 'g1364_herbarium_progress';
  const STORAGE_SETTINGS_KEY = 'g1364_herbarium_settings';

  const DEFAULT_PROGRESS = {
    unlockedLevel: 1,
    completed: {}, // { [levelId]: { rating, bestTime } }
    codex: {}, // { ["levelId:chamberId"]: { unlocked: true, bestRating: 'S'|'A'|'B'|'C'|null, count: number } }
    briefingCompleted: false,
    mechanicBriefingsSeen: {} // { [levelId]: true }
  };

  const DEFAULT_SETTINGS = {
    soundEnabled: true,
    volume: 0.6,
    showHints: true,
    colorblindMode: false,
    reducedMotion: false,
    theme: 'emerald'
  };

  const THEME_META_COLORS = {
    emerald: '#13281b',
    indigo: '#0f1829',
    parchment: '#efe6d5'
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      return { ...JSON.parse(JSON.stringify(fallback)), ...JSON.parse(raw) };
    } catch (_) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function saveJSON(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (_) {
      // Ignore storage errors in restricted modes
    }
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined) return 'UNTIMED';
    const total = Math.max(0, Math.ceil(sec - 1e-6));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    const audio = new AudioEngine();
    const game = new HerbariumGame({
      audio,
      width: canvas.width,
      height: canvas.height
    });
    const renderer = new ConservatoryRenderer(canvas, game);

    let progress = loadJSON(STORAGE_PROGRESS_KEY, DEFAULT_PROGRESS);
    const hasSavedSettings = (() => {
      try {
        return Boolean(localStorage.getItem(STORAGE_SETTINGS_KEY));
      } catch (_) {
        return false;
      }
    })();
    let settings = loadJSON(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS);
    if (
      !hasSavedSettings &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      settings.reducedMotion = true;
    }
    let returnScreenAfterOverlay = 'menu';

    // Apply initial audio settings
    audio.setMuted(!settings.soundEnabled);
    audio.setVolume(settings.volume);

    const els = {
      hudBar: document.getElementById('hud-bar'),
      hudBadge: document.getElementById('hud-level-badge'),
      hudTitle: document.getElementById('hud-level-title'),
      hudObjective: document.getElementById('hud-objective'),
      hudTideCard: document.getElementById('hud-tide-card'),
      hudTidePhase: document.getElementById('hud-tide-phase'),
      hudTideTimer: document.getElementById('hud-tide-timer'),
      hudContamCard: document.getElementById('hud-contam-card'),
      hudContamFill: document.getElementById('hud-contam-fill'),
      hudContamVal: document.getElementById('hud-contam-val'),
      hudTimeVal: document.getElementById('hud-time-val'),
      hintBanner: document.getElementById('hint-banner'),
      hintText: document.getElementById('hint-text'),
      btnHudBriefing: document.getElementById('btn-hud-briefing'),
      btnHudSound: document.getElementById('btn-hud-sound'),
      btnMenuSound: document.getElementById('btn-menu-sound'),
      menuProgressSummary: document.getElementById('menu-progress-summary'),
      menuCodexCount: document.getElementById('menu-codex-count'),
      levelsGrid: document.getElementById('levels-grid'),
      codexGrid: document.getElementById('codex-grid'),
      codexSummary: document.getElementById('codex-summary'),
      codexFilterBtns: Array.from(document.querySelectorAll('[data-codex-filter]')),
      settingSound: document.getElementById('setting-sound'),
      settingVolume: document.getElementById('setting-volume'),
      settingHints: document.getElementById('setting-hints'),
      settingTheme: document.getElementById('setting-theme'),
      settingColorblind: document.getElementById('setting-colorblind'),
      settingReducedMotion: document.getElementById('setting-reduced-motion'),
      briefingOverlay: document.getElementById('briefing-overlay'),
      briefingSpotlight: document.getElementById('briefing-spotlight'),
      briefingCard: document.getElementById('briefing-card'),
      briefingKicker: document.getElementById('briefing-kicker'),
      briefingTitle: document.getElementById('briefing-title'),
      briefingBody: document.getElementById('briefing-body'),
      briefingInteractivePill: document.getElementById('briefing-interactive-pill'),
      briefingDots: document.getElementById('briefing-dots'),
      btnBriefingPrev: document.getElementById('btn-briefing-prev'),
      btnBriefingNext: document.getElementById('btn-briefing-next'),
      btnBriefingSkip: document.getElementById('btn-briefing-skip'),
      briefingBlockers: {
        top: document.getElementById('briefing-block-top'),
        right: document.getElementById('briefing-block-right'),
        bottom: document.getElementById('briefing-block-bottom'),
        left: document.getElementById('briefing-block-left')
      },
      screens: {
        menu: document.getElementById('screen-menu'),
        levels: document.getElementById('screen-levels'),
        codex: document.getElementById('screen-codex'),
        howto: document.getElementById('screen-howto'),
        settings: document.getElementById('screen-settings'),
        pause: document.getElementById('screen-pause'),
        victory: document.getElementById('screen-victory'),
        gameover: document.getElementById('screen-gameover')
      }
    };

    const RATING_RANK = { S: 4, A: 3, B: 2, C: 1 };
    let codexFilter = 'all';

    function recordCodexSpecimen(levelId, chamberId, rating = null, incrementCount = false) {
      progress.codex = progress.codex || {};
      const key = `${levelId}:${chamberId}`;
      const existing = progress.codex[key] || { unlocked: true, bestRating: null, count: 0 };
      let bestRating = existing.bestRating || null;
      if (rating && (!bestRating || (RATING_RANK[rating] || 0) > (RATING_RANK[bestRating] || 0))) {
        bestRating = rating;
      }
      progress.codex[key] = {
        unlocked: true,
        bestRating,
        count: (existing.count || 0) + (incrementCount ? 1 : 0)
      };
    }

    function syncCodexFromCompleted() {
      progress.codex = progress.codex || {};
      let changed = false;
      for (const [lvlId, record] of Object.entries(progress.completed || {})) {
        const lvl = LEVELS.find((l) => l.id === Number(lvlId));
        if (!lvl) continue;
        for (const ch of lvl.chambers) {
          const key = `${lvl.id}:${ch.id}`;
          const prev = progress.codex[key];
          if (
            !prev ||
            !prev.unlocked ||
            (record.rating &&
              (!prev.bestRating ||
                (RATING_RANK[record.rating] || 0) > (RATING_RANK[prev.bestRating] || 0)))
          ) {
            recordCodexSpecimen(lvl.id, ch.id, record.rating || null, !prev);
            changed = true;
          }
        }
      }
      if (changed) saveJSON(STORAGE_PROGRESS_KEY, progress);
    }

    function getUnlockedCodexCount() {
      const codex = progress.codex || {};
      return SPECIMEN_CATALOG.filter((item) => codex[item.key] && codex[item.key].unlocked).length;
    }

    function showScreen(name) {
      Object.entries(els.screens).forEach(([key, el]) => {
        el.classList.toggle('active', key === name);
      });
    }

    function hideAllScreens() {
      Object.values(els.screens).forEach((el) => el.classList.remove('active'));
    }

    function syncSoundUI() {
      const on = settings.soundEnabled;
      audio.setMuted(!on);
      audio.setVolume(settings.volume);
      els.btnHudSound.textContent = on ? '🔊' : '🔇';
      els.btnMenuSound.textContent = `Sound: ${on ? 'ON' : 'OFF'}`;
      els.settingSound.checked = on;
      els.settingVolume.value = Math.round(settings.volume * 100);
      els.settingHints.checked = settings.showHints;
    }

    function syncAccessibilityUI() {
      const cb = Boolean(settings.colorblindMode);
      const rm = Boolean(settings.reducedMotion);
      document.body.classList.toggle('colorblind-mode', cb);
      document.body.classList.toggle('reduced-motion', rm);
      renderer.setAccessibility({ colorblindMode: cb, reducedMotion: rm });
      if (els.settingColorblind) els.settingColorblind.checked = cb;
      if (els.settingReducedMotion) els.settingReducedMotion.checked = rm;
    }

    function syncThemeUI() {
      const theme = THEME_META_COLORS[settings.theme] ? settings.theme : 'emerald';
      settings.theme = theme;
      document.body.dataset.theme = theme;
      renderer.setTheme(theme);
      if (els.settingTheme) els.settingTheme.value = theme;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', THEME_META_COLORS[theme]);
    }

    function refreshMenuSummary() {
      const doneCount = Object.keys(progress.completed || {}).length;
      els.menuProgressSummary.textContent = `${doneCount} / ${LEVELS.length} Protocols Completed`;
      if (els.menuCodexCount) {
        els.menuCodexCount.textContent = `${getUnlockedCodexCount()}/${SPECIMEN_CATALOG.length}`;
      }
      const playBtn = document.getElementById('btn-play');
      const resumeLevel = Math.max(1, Math.min(LEVELS.length, Number(progress.unlockedLevel) || 1));
      playBtn.textContent =
        resumeLevel > 1 ? `Continue (Level ${resumeLevel})` : 'Play Conservatory';
    }

    function renderCodexGrid() {
      const codex = progress.codex || {};
      const unlockedCount = getUnlockedCodexCount();
      els.codexSummary.textContent = `${unlockedCount} / ${SPECIMEN_CATALOG.length} Specimens Cataloged`;

      els.codexFilterBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.codexFilter === codexFilter);
      });

      const items = SPECIMEN_CATALOG.filter((spec) => {
        const isUnlocked = Boolean(codex[spec.key] && codex[spec.key].unlocked);
        if (codexFilter === 'unlocked') return isUnlocked;
        if (codexFilter === 'locked') return !isUnlocked;
        return true;
      });

      els.codexGrid.innerHTML = '';
      if (!items.length) {
        const empty = document.createElement('div');
        empty.className = 'codex-empty';
        empty.textContent =
          codexFilter === 'unlocked'
            ? 'No specimens cataloged yet. Sterilize trays in the conservatory to unlock field-guide entries.'
            : 'All botanical specimens have been cataloged!';
        els.codexGrid.appendChild(empty);
        return;
      }

      items.forEach((spec) => {
        const entry = codex[spec.key];
        const unlocked = Boolean(entry && entry.unlocked);

        const card = document.createElement('article');
        card.className = `codex-card ${unlocked ? 'unlocked' : 'locked'}`;

        const top = document.createElement('div');
        top.className = 'codex-card-top';

        const thumb = document.createElement('canvas');
        thumb.className = 'codex-thumb';
        thumb.setAttribute('aria-hidden', 'true');
        renderer.renderSpecimenThumbnail(thumb, spec.specimenType, unlocked);

        const headInfo = document.createElement('div');
        headInfo.className = 'codex-head-info';

        const badges = document.createElement('div');
        badges.className = 'codex-badges';
        const lvlTag = document.createElement('span');
        lvlTag.className = 'codex-level-tag';
        lvlTag.textContent = `${spec.levelCode} · CH ${spec.chamberLabel}`;
        badges.appendChild(lvlTag);

        if (unlocked) {
          const ratingPill = document.createElement('span');
          ratingPill.className = 'codex-rating-pill';
          ratingPill.textContent = entry.bestRating
            ? `Best: ${entry.bestRating}`
            : 'Cataloged';
          badges.appendChild(ratingPill);
        }

        const title = document.createElement('h3');
        title.textContent = unlocked ? spec.displayName : 'Unclassified Specimen';

        const latin = document.createElement('div');
        latin.className = 'codex-latin';
        latin.textContent = unlocked ? spec.latinName : `Found in ${spec.levelTitle}`;

        headInfo.append(badges, title, latin);
        top.append(thumb, headInfo);

        const note = document.createElement('p');
        note.className = 'codex-note';
        note.textContent = unlocked
          ? spec.notes
          : `Sterilize Chamber ${spec.chamberLabel} in ${spec.levelCode} (${spec.levelTitle}) to unlock botanical field notes.`;

        const metaRow = document.createElement('div');
        metaRow.className = 'codex-meta-row';
        const safeSpan = document.createElement('span');
        safeSpan.textContent = unlocked ? `Safe: ${spec.safeMin}–${spec.safeMax} kPa` : 'Safe: ??? kPa';
        const countSpan = document.createElement('span');
        countSpan.textContent = unlocked
          ? `Sterilized ×${Math.max(1, entry.count || 1)}`
          : 'Locked';
        metaRow.append(safeSpan, countSpan);

        card.append(top, note, metaRow);
        els.codexGrid.appendChild(card);
      });
    }

    function renderLevelsGrid() {
      els.levelsGrid.innerHTML = '';
      LEVELS.forEach((lvl) => {
        const unlocked = lvl.id <= progress.unlockedLevel;
        const record = progress.completed[lvl.id];

        const card = document.createElement('div');
        card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;

        const top = document.createElement('div');
        top.className = 'level-card-top';
        top.innerHTML = `<span class="badge badge-copper">${lvl.code}</span><span class="level-diff">${lvl.difficulty}</span>`;

        const title = document.createElement('h3');
        title.textContent = lvl.title;

        const desc = document.createElement('p');
        desc.textContent = lvl.subtitle;

        const meta = document.createElement('div');
        meta.className = 'level-meta';
        if (record) {
          meta.textContent = `Completed · Rating ${record.rating} · ${formatTime(record.bestTime)}`;
        } else if (unlocked) {
          meta.textContent = 'Ready for Sterilization';
        } else {
          meta.textContent = 'Locked · Complete previous protocol';
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn ${unlocked ? 'btn-primary' : 'btn-ghost'}`;
        btn.textContent = unlocked ? (record ? 'Replay Level' : 'Start Protocol') : 'Locked';
        btn.disabled = !unlocked;
        if (unlocked) {
          btn.addEventListener('click', () => launchLevel(lvl.id));
        }

        card.append(top, title, desc, meta, btn);
        els.levelsGrid.appendChild(card);
      });
    }

    function syncCanvasSize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const isCompactViewport = window.innerWidth <= 780 || rect.width < 720;

      if (!isCompactViewport) {
        renderer.setViewportSize(1100, 580, dpr);
        return;
      }

      const logicalW = rect.width < 520 ? 420 : Math.round(rect.width);
      const logicalH = Math.max(460, Math.round(logicalW * (rect.height / Math.max(1, rect.width))));
      renderer.setViewportSize(logicalW, logicalH, dpr);
    }

    const briefingState = {
      active: false,
      stepIndex: 0,
      targetLevelId: 1,
      midGame: false,
      returnToMenuOnSkip: false,
      valveTested: false,
      mode: 'SITE', // 'SITE' | 'LEVEL3' | 'LEVEL4'
      label: 'SITE BRIEFING',
      steps: null
    };

    const BRIEFING_STEPS = [
      {
        id: 'gauge',
        title: 'Autoclave Pressure Gauge',
        body:
          'Monitor each chamber’s pressure in <strong>kPa</strong>. Keep the needle inside the <strong>green Safe Range</strong> (65–95 kPa here). Exceeding the red critical threshold ruptures the chamber.',
        target: () => renderer.getCanvasRegionRect('gauge'),
        pad: 4,
        interactive: false
      },
      {
        id: 'valve',
        title: 'Valve Control Deck',
        body:
          'Tap <strong>+</strong> or <strong>−</strong> (or drag the copper wheel / press <strong>↑ ↓</strong>) to adjust valve rates from <strong>−2</strong> to <strong>+2</strong>. Use <strong>Vent (E)</strong> for a quick −18 kPa steam dump.',
        target: () => renderer.getCanvasRegionRect('valveDeck'),
        pad: 4,
        interactive: true,
        getPrompt: () => {
          const ch = game.network && game.network.chambers[0];
          if (ch && (ch.valveLevel !== 0 || briefingState.valveTested)) {
            briefingState.valveTested = true;
            const names = {
              '-2': 'VENT -2',
              '-1': 'BLEED -1',
              '0': 'HOLD 0',
              '1': 'FEED +1',
              '2': 'SURGE +2'
            };
            return {
              done: true,
              text: `✓ Valve active (${names[String(ch.valveLevel)]}). Tap Next to continue.`
            };
          }
          return {
            done: false,
            text: 'Try it live: tap + or − inside the spotlight to test the valve.'
          };
        }
      },
      {
        id: 'cylinder',
        title: 'Pressed-Flora Tray & Sterilization',
        body:
          'Hold pressure in the green zone until sterilization hits <strong>100%</strong>. In later protocols, tap <strong>EXPOSED</strong> trays (or press <strong>E</strong>) to seal them and follow stage sequence locks.',
        target: () => renderer.getCanvasRegionRect('cylinder'),
        pad: 4,
        interactive: false
      },
      {
        id: 'tide',
        title: 'Ebb & Flood Tidal Currents',
        body:
          'Tides alternate between <strong>EBB ◀</strong> and <strong>FLOOD ▶</strong>, reversing natural pressure drifts on chambers and flipping spore wind direction. Watch the countdown before currents shift.',
        target: () => els.hudTideCard.getBoundingClientRect(),
        pad: 5,
        interactive: false
      },
      {
        id: 'contamination',
        title: 'Spore Contamination & Containment',
        body:
          'Unsterilized trays accumulate contamination toward <strong>100%</strong>. Completing a tray purges <strong>−8%</strong>, and advanced levels unlock <strong>Shields</strong>, a <strong>Central Regulator</strong>, and <strong>Emergency Blow-Off</strong>.',
        target: () => els.hudContamCard.getBoundingClientRect(),
        pad: 5,
        interactive: false
      }
    ];

    const LEVEL3_BRIEFING_STEPS = [
      {
        id: 'central-regulator',
        title: 'Central Regulator Manifold',
        body:
          'These three chambers are linked by copper pipes. Switch between <strong>ISOLATED</strong> (seal pipes), <strong>EQUALIZE</strong> (balance pressures), and <strong>BIAS ◀ / ▶</strong> (pump left or right). Lock chambers with <strong>ISOLATED</strong> once they settle in the green zone.',
        target: () => renderer.getCanvasRegionRect('centralRegulator'),
        pad: 4,
        interactive: true,
        getPrompt: () => {
          const net = game.network;
          if (net && net.centralMode !== 'EQUALIZE') {
            const actionLabel = briefingState.midGame ? 'Tap Resume Protocol to continue.' : 'Tap Begin to start.';
            return {
              done: true,
              text: `✓ Central Regulator switched to ${net.centralMode.replace('_', ' ')}. ${actionLabel}`
            };
          }
          return {
            done: false,
            text: 'Try it live: tap ISOLATED, BIAS ◀, or BIAS ▶ inside the spotlight.'
          };
        }
      }
    ];

    const LEVEL4_BRIEFING_STEPS = [
      {
        id: 'barriers-sequence',
        title: 'Containment Barriers & Sequence Locks',
        body:
          'Chambers must sterilize in stage order (<strong>I → II → III</strong>)—locked trays show <strong>AWAITING STAGE</strong>. Tap <strong>Shield ON/OFF</strong> (or press <strong>B</strong>) to move your Containment Barrier onto the lane facing incoming spores, and seal <strong>EXPOSED</strong> trays first.',
        target: () => renderer.getCanvasRegionRect('chamberTwo'),
        pad: 4,
        interactive: true,
        getPrompt: () => {
          const ch = game.network && game.network.chambers[1];
          if (ch && (ch.barrierActive || ch.sealed)) {
            const parts = [];
            if (ch.sealed) parts.push('Tray Sealed');
            if (ch.barrierActive) parts.push('Shield Active');
            return {
              done: true,
              text: `✓ ${parts.join(' · ')}! Tap Next for Emergency Blow-Off.`
            };
          }
          return {
            done: false,
            text: 'Try it live: tap Seal or Shield inside Chamber II.'
          };
        }
      },
      {
        id: 'emergency-blowoff',
        title: 'Emergency Blow-Off Valve',
        body:
          'If multiple chambers surge toward critical red pressure at once, trigger <strong>EMERGENCY BLOW-OFF (−26 kPa)</strong> (or <strong>Space</strong> when focused) to dump pressure across the entire conservatory simultaneously.',
        target: () => renderer.getCanvasRegionRect('emergencyBlowOff'),
        pad: 4,
        interactive: false
      }
    ];

    function getActiveBriefingSteps() {
      return briefingState.steps || BRIEFING_STEPS;
    }

    function updateBriefingInteractivePill() {
      const steps = getActiveBriefingSteps();
      const step = steps[briefingState.stepIndex];
      if (!step || !step.interactive || !step.getPrompt) {
        els.briefingInteractivePill.classList.add('hidden');
        els.briefingInteractivePill.classList.remove('completed');
        return;
      }
      const status = step.getPrompt();
      els.briefingInteractivePill.textContent = status.text;
      els.briefingInteractivePill.classList.remove('hidden');
      els.briefingInteractivePill.classList.toggle('completed', Boolean(status.done));
    }

    function positionBriefingOverlay() {
      if (!briefingState.active) return;
      const steps = getActiveBriefingSteps();
      const step = steps[briefingState.stepIndex];
      const rawRect = step.target();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = step.pad || 4;

      const box = rawRect
        ? {
            left: Math.max(4, rawRect.left - pad),
            top: Math.max(4, rawRect.top - pad),
            width: Math.min(vw - 8, rawRect.width + pad * 2),
            height: Math.min(vh - 8, rawRect.height + pad * 2)
          }
        : {
            left: vw * 0.2,
            top: vh * 0.25,
            width: vw * 0.6,
            height: vh * 0.3
          };

      const right = box.left + box.width;
      const bottom = box.top + box.height;

      els.briefingSpotlight.style.left = `${box.left}px`;
      els.briefingSpotlight.style.top = `${box.top}px`;
      els.briefingSpotlight.style.width = `${box.width}px`;
      els.briefingSpotlight.style.height = `${box.height}px`;
      els.briefingSpotlight.style.pointerEvents = step.interactive ? 'none' : 'auto';

      // Surround the spotlight cutout with 4 blocker strips; allow clicks inside on interactive step
      const b = els.briefingBlockers;
      b.top.style.cssText = `left:0;top:0;right:0;height:${Math.max(0, box.top)}px;`;
      b.bottom.style.cssText = `left:0;top:${bottom}px;right:0;bottom:0;`;
      b.left.style.cssText = `left:0;top:${box.top}px;width:${Math.max(0, box.left)}px;height:${box.height}px;`;
      b.right.style.cssText = `left:${right}px;top:${box.top}px;right:0;height:${box.height}px;`;

      // Position floating card without overlapping the spotlighted target
      const card = els.briefingCard;
      const cardRect = card.getBoundingClientRect();
      const cardW = cardRect.width || Math.min(360, vw - 20);
      const cardH = cardRect.height || 220;
      const margin = 12;

      let cardLeft = Math.round((vw - cardW) / 2);
      let cardTop = Math.round((vh - cardH) / 2);

      const spaceRight = vw - right;
      const spaceLeft = box.left;
      const spaceBelow = vh - bottom;
      const spaceAbove = box.top;

      if (vw > 780 && box.top > vh * 0.16 && (spaceRight >= cardW + 26 || spaceLeft >= cardW + 26)) {
        if (spaceRight >= cardW + 26) {
          cardLeft = right + 16;
        } else {
          cardLeft = box.left - cardW - 16;
        }
        cardTop = Math.max(margin, Math.min(vh - cardH - margin, box.top + box.height / 2 - cardH / 2));
      } else {
        cardLeft = Math.max(
          10,
          Math.min(vw - cardW - 10, box.left + box.width / 2 - cardW / 2)
        );
        if (spaceBelow >= cardH + 18) {
          cardTop = bottom + 12;
        } else if (spaceAbove >= cardH + 18) {
          cardTop = box.top - cardH - 12;
        } else if (spaceBelow >= spaceAbove) {
          cardTop = Math.max(margin, vh - cardH - margin);
        } else {
          cardTop = margin;
        }
      }

      card.style.left = `${Math.round(cardLeft)}px`;
      card.style.top = `${Math.round(cardTop)}px`;
    }

    function renderBriefingStep() {
      const steps = getActiveBriefingSteps();
      const idx = briefingState.stepIndex;
      const total = steps.length;
      const step = steps[idx];

      els.briefingKicker.textContent = `${briefingState.label} · STEP ${idx + 1} OF ${total}`;
      els.briefingTitle.textContent = step.title;
      els.briefingBody.innerHTML = step.body;

      els.btnBriefingPrev.disabled = idx === 0;
      els.btnBriefingPrev.style.display = idx === 0 ? 'none' : '';
      els.btnBriefingNext.textContent =
        idx === total - 1
          ? briefingState.midGame
            ? 'Resume Protocol →'
            : 'Begin Sterilization →'
          : 'Next →';

      els.briefingDots.innerHTML = '';
      els.briefingDots.style.display = total > 1 ? 'flex' : 'none';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('span');
        dot.className = `briefing-dot${i === idx ? ' active' : i < idx ? ' done' : ''}`;
        els.briefingDots.appendChild(dot);
      }

      updateBriefingInteractivePill();
      positionBriefingOverlay();
    }

    function startSiteBriefing(levelId = 1, options = {}) {
      audio.ensureContext();
      const midGame = Boolean(options.midGame);
      const lvlNum = Number(levelId) || 1;
      const mode = options.mode || (lvlNum === 3 ? 'LEVEL3' : lvlNum === 4 ? 'LEVEL4' : 'SITE');

      briefingState.active = true;
      briefingState.stepIndex = 0;
      briefingState.targetLevelId = lvlNum;
      briefingState.midGame = midGame;
      briefingState.returnToMenuOnSkip = Boolean(options.returnToMenuOnSkip);
      briefingState.valveTested = false;
      briefingState.mode = mode;

      if (mode === 'LEVEL3') {
        briefingState.label = 'LEVEL 3 SPOTLIGHT';
        briefingState.steps = LEVEL3_BRIEFING_STEPS;
      } else if (mode === 'LEVEL4') {
        briefingState.label = 'LEVEL 4 SPOTLIGHT';
        briefingState.steps = LEVEL4_BRIEFING_STEPS;
      } else {
        briefingState.label = 'SITE BRIEFING';
        briefingState.steps = BRIEFING_STEPS;
      }

      if (!midGame) {
        hideAllScreens();
        game.startLevel(lvlNum);
        renderer.focusSlotIndex = 0;

        const cfg = game.levelConfig;
        els.hudBar.classList.remove('hidden');
        els.hudBadge.textContent = cfg.code;
        els.hudTitle.textContent = cfg.title;
        els.hudObjective.textContent = cfg.objective;
        els.hintBanner.classList.add('hidden');
        syncCanvasSize();
        updateHUD();
      } else {
        hideAllScreens();
      }

      // Render one immediate frame so all canvas briefingRegions are populated
      renderer.render(performance.now() / 1000);
      els.briefingOverlay.classList.remove('hidden');
      renderBriefingStep();
      requestAnimationFrame(() => positionBriefingOverlay());
    }

    function finishSiteBriefing(skipped = false) {
      if (!briefingState.active) return;
      const wasMidGame = briefingState.midGame;
      const returnToMenu = skipped && briefingState.returnToMenuOnSkip;
      const targetLvl = briefingState.targetLevelId;
      const mode = briefingState.mode;

      briefingState.active = false;
      els.briefingOverlay.classList.add('hidden');

      if (mode === 'SITE') {
        progress.briefingCompleted = true;
      } else if (mode === 'LEVEL3' || mode === 'LEVEL4') {
        progress.mechanicBriefingsSeen = progress.mechanicBriefingsSeen || {};
        progress.mechanicBriefingsSeen[targetLvl] = true;
      }
      saveJSON(STORAGE_PROGRESS_KEY, progress);

      if (returnToMenu) {
        game.returnToMenu();
        els.hudBar.classList.add('hidden');
        els.hintBanner.classList.add('hidden');
        refreshMenuSummary();
        showScreen('menu');
        syncCanvasSize();
        return;
      }

      if (wasMidGame) {
        updateHintBanner();
        return;
      }

      launchLevel(targetLvl, { skipBriefing: true });
    }

    function launchLevel(levelId, options = {}) {
      const lvlNum = Number(levelId);
      const seenMechanics = progress.mechanicBriefingsSeen || {};

      if (!options.skipBriefing) {
        if (lvlNum === 1 && !progress.briefingCompleted) {
          startSiteBriefing(1, { mode: 'SITE', midGame: false, returnToMenuOnSkip: false });
          return;
        }
        if (lvlNum === 3 && !seenMechanics[3]) {
          startSiteBriefing(3, { mode: 'LEVEL3', midGame: false, returnToMenuOnSkip: false });
          return;
        }
        if (lvlNum === 4 && !seenMechanics[4]) {
          startSiteBriefing(4, { mode: 'LEVEL4', midGame: false, returnToMenuOnSkip: false });
          return;
        }
      }

      audio.ensureContext();
      hideAllScreens();
      game.startLevel(levelId);
      renderer.focusSlotIndex = 0;

      const cfg = game.levelConfig;
      els.hudBar.classList.remove('hidden');
      els.hudBadge.textContent = cfg.code;
      els.hudTitle.textContent = cfg.title;
      els.hudObjective.textContent = cfg.objective;

      updateHintBanner();
      syncCanvasSize();
      updateHUD();
    }

    function updateHintBanner() {
      if (!settings.showHints || !game.levelConfig || game.status !== 'PLAYING') {
        els.hintBanner.classList.add('hidden');
        return;
      }
      const hints = game.levelConfig.tutorialHints || [];
      if (!hints.length) {
        els.hintBanner.classList.add('hidden');
        return;
      }
      const idx = Math.floor(game.elapsedTime / 10) % hints.length;
      els.hintText.textContent = hints[idx];
      els.hintBanner.classList.remove('hidden');
    }

    function updateHUD() {
      if (game.status === 'MENU' || !game.tide || !game.contamination) return;
      const tide = game.tide.getState();
      els.hudTidePhase.textContent = tide.phase === 'EBB' ? 'EBB ◀' : 'FLOOD ▶';
      els.hudTidePhase.className = `tide-pill ${tide.phase === 'EBB' ? 'ebb' : 'flood'}`;
      els.hudTideTimer.textContent = `${Math.max(0, tide.phaseTimer).toFixed(1)}s`;

      const pct = Math.round(game.contamination.level);
      els.hudContamFill.style.width = `${pct}%`;
      els.hudContamVal.textContent = `${pct}%`;
      els.hudContamCard.classList.toggle('alert', pct >= 70);

      els.hudTimeVal.textContent =
        game.remainingTime === null ? 'UNTIMED' : formatTime(game.remainingTime);
    }

    function handleStateChange(newStatus) {
      if (newStatus === 'VICTORY') {
        els.hintBanner.classList.add('hidden');
        const lvlId = game.currentLevelId;
        const prev = progress.completed[lvlId];
        const elapsed = Math.round(game.elapsedTime);
        const ratingRank = { S: 4, A: 3, B: 2, C: 1 };
        const bestRating =
          prev && ratingRank[prev.rating] > ratingRank[game.rating] ? prev.rating : game.rating;
        const bestTime =
          prev && Number.isFinite(prev.bestTime) ? Math.min(prev.bestTime, elapsed) : elapsed;

        progress.completed[lvlId] = { rating: bestRating, bestTime };
        for (const ch of game.network.chambers) {
          recordCodexSpecimen(lvlId, ch.id, game.rating, false);
        }
        if (lvlId >= progress.unlockedLevel && lvlId < LEVELS.length) {
          progress.unlockedLevel = lvlId + 1;
        }
        saveJSON(STORAGE_PROGRESS_KEY, progress);
        refreshMenuSummary();

        const isFinal = lvlId === LEVELS.length;
        document.getElementById('victory-crest').textContent = isFinal
          ? 'GRAND HERBARIUM PROTOCOL COMPLETE'
          : 'STERILIZATION VERIFIED';
        document.getElementById('victory-title').textContent = isFinal
          ? 'Grand Herbarium Mastered!'
          : `${game.levelConfig.title} Complete`;
        document.getElementById('victory-subtitle').textContent = isFinal
          ? 'All botanical conservatories sterilized and preserved against spore drift.'
          : 'All required pressed-flora trays have been safely sterilized.';

        const totalTrays = game.network.chambers.length;
        document.getElementById('stat-trays').textContent = `${totalTrays} / ${totalTrays}`;
        document.getElementById('stat-time').textContent = formatTime(game.elapsedTime);
        document.getElementById('stat-contam').textContent = `${Math.round(
          game.peakContamination
        )}%`;
        document.getElementById('stat-rating').textContent = game.rating;

        const nextBtn = document.getElementById('btn-next-level');
        nextBtn.classList.toggle('hidden', isFinal);
        showScreen('victory');
      } else if (newStatus === 'GAME_OVER') {
        els.hintBanner.classList.add('hidden');
        document.getElementById('gameover-reason').textContent = game.failureReason;
        showScreen('gameover');
      } else if (newStatus === 'PAUSED') {
        showScreen('pause');
      } else if (newStatus === 'PLAYING') {
        hideAllScreens();
      }
    }

    game.onStateChange = handleStateChange;
    game.onChamberSterilized = (ch, levelId) => {
      recordCodexSpecimen(levelId, ch.id, null, true);
      saveJSON(STORAGE_PROGRESS_KEY, progress);
      refreshMenuSummary();
    };

    // Button Bindings
    document.getElementById('btn-play').addEventListener('click', () => {
      const targetLevel = Math.max(1, Math.min(LEVELS.length, Number(progress.unlockedLevel) || 1));
      launchLevel(targetLevel);
    });

    document.getElementById('btn-briefing').addEventListener('click', () => {
      startSiteBriefing(1, { mode: 'SITE', midGame: false, returnToMenuOnSkip: true });
    });

    els.btnHudBriefing.addEventListener('click', () => {
      if (briefingState.active || game.status !== 'PLAYING') return;
      const curLvl = game.currentLevelId || 1;
      const mode = curLvl === 3 ? 'LEVEL3' : curLvl === 4 ? 'LEVEL4' : 'SITE';
      startSiteBriefing(curLvl, { mode, midGame: true });
    });

    els.btnBriefingPrev.addEventListener('click', () => {
      if (!briefingState.active || briefingState.stepIndex <= 0) return;
      briefingState.stepIndex -= 1;
      renderBriefingStep();
    });

    els.btnBriefingNext.addEventListener('click', () => {
      if (!briefingState.active) return;
      const steps = getActiveBriefingSteps();
      if (briefingState.stepIndex < steps.length - 1) {
        briefingState.stepIndex += 1;
        renderBriefingStep();
      } else {
        finishSiteBriefing(false);
      }
    });

    els.btnBriefingSkip.addEventListener('click', () => {
      finishSiteBriefing(true);
    });

    document.getElementById('btn-levels').addEventListener('click', () => {
      renderLevelsGrid();
      showScreen('levels');
    });

    document.getElementById('btn-codex').addEventListener('click', () => {
      renderCodexGrid();
      showScreen('codex');
    });

    document.getElementById('btn-codex-back').addEventListener('click', () => {
      refreshMenuSummary();
      showScreen('menu');
    });

    els.codexFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        codexFilter = btn.dataset.codexFilter || 'all';
        renderCodexGrid();
      });
    });

    document.getElementById('btn-levels-back').addEventListener('click', () => {
      els.hudBar.classList.add('hidden');
      els.hintBanner.classList.add('hidden');
      game.returnToMenu();
      refreshMenuSummary();
      showScreen('menu');
    });

    document.getElementById('btn-howto').addEventListener('click', () => {
      returnScreenAfterOverlay = 'menu';
      showScreen('howto');
    });

    document.getElementById('btn-howto-back').addEventListener('click', () => {
      showScreen(returnScreenAfterOverlay);
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      showScreen('settings');
    });

    document.getElementById('btn-settings-back').addEventListener('click', () => {
      showScreen('menu');
    });

    const toggleMute = () => {
      settings.soundEnabled = !settings.soundEnabled;
      saveJSON(STORAGE_SETTINGS_KEY, settings);
      syncSoundUI();
    };

    els.btnHudSound.addEventListener('click', toggleMute);
    els.btnMenuSound.addEventListener('click', toggleMute);

    els.settingSound.addEventListener('change', (e) => {
      settings.soundEnabled = e.target.checked;
      saveJSON(STORAGE_SETTINGS_KEY, settings);
      syncSoundUI();
    });

    els.settingVolume.addEventListener('input', (e) => {
      settings.volume = Number(e.target.value) / 100;
      saveJSON(STORAGE_SETTINGS_KEY, settings);
      syncSoundUI();
    });

    els.settingHints.addEventListener('change', (e) => {
      settings.showHints = e.target.checked;
      saveJSON(STORAGE_SETTINGS_KEY, settings);
      updateHintBanner();
    });

    if (els.settingTheme) {
      els.settingTheme.addEventListener('change', (e) => {
        settings.theme = e.target.value;
        saveJSON(STORAGE_SETTINGS_KEY, settings);
        syncThemeUI();
      });
    }

    if (els.settingColorblind) {
      els.settingColorblind.addEventListener('change', (e) => {
        settings.colorblindMode = e.target.checked;
        saveJSON(STORAGE_SETTINGS_KEY, settings);
        syncAccessibilityUI();
      });
    }

    if (els.settingReducedMotion) {
      els.settingReducedMotion.addEventListener('change', (e) => {
        settings.reducedMotion = e.target.checked;
        saveJSON(STORAGE_SETTINGS_KEY, settings);
        syncAccessibilityUI();
      });
    }

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      progress = JSON.parse(JSON.stringify(DEFAULT_PROGRESS));
      saveJSON(STORAGE_PROGRESS_KEY, progress);
      refreshMenuSummary();
      renderLevelsGrid();
      renderCodexGrid();
    });

    // HUD & Overlay Action Buttons
    document.getElementById('btn-hud-restart').addEventListener('click', () => {
      launchLevel(game.currentLevelId);
    });

    document.getElementById('btn-hud-pause').addEventListener('click', () => {
      game.togglePause();
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      game.resume();
    });

    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      launchLevel(game.currentLevelId);
    });

    document.getElementById('btn-pause-howto').addEventListener('click', () => {
      returnScreenAfterOverlay = 'pause';
      showScreen('howto');
    });

    function openLevelSelectionFromOverlay() {
      game.returnToMenu();
      els.hudBar.classList.add('hidden');
      els.hintBanner.classList.add('hidden');
      renderLevelsGrid();
      showScreen('levels');
    }

    document.getElementById('btn-pause-levels').addEventListener('click', openLevelSelectionFromOverlay);

    document.getElementById('btn-next-level').addEventListener('click', () => {
      const next = Math.min(LEVELS.length, game.currentLevelId + 1);
      launchLevel(next);
    });

    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      launchLevel(game.currentLevelId);
    });

    document.getElementById('btn-victory-levels').addEventListener('click', openLevelSelectionFromOverlay);

    document.getElementById('btn-retry').addEventListener('click', () => {
      launchLevel(game.currentLevelId);
    });

    document.getElementById('btn-gameover-levels').addEventListener('click', openLevelSelectionFromOverlay);

    // Canvas Pointer & Touch Controls
    if (window.PointerEvent) {
      canvas.addEventListener('pointermove', (e) => {
        renderer.handlePointerMove(e);
        if (briefingState.active) updateBriefingInteractivePill();
      });
      canvas.addEventListener('pointerdown', (e) => {
        audio.ensureContext();
        renderer.handlePointerDown(e);
        if (briefingState.active) updateBriefingInteractivePill();
        if (renderer.draggingChamber !== null && canvas.setPointerCapture) {
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch (_) {
            // Ignore synthetic events without active pointerId
          }
        }
      });
      window.addEventListener('pointerup', () => renderer.handlePointerUp());
      window.addEventListener('pointercancel', () => renderer.handlePointerUp());
    } else {
      canvas.addEventListener('mousemove', (e) => renderer.handlePointerMove(e));
      canvas.addEventListener('mousedown', (e) => {
        audio.ensureContext();
        renderer.handlePointerDown(e);
        if (briefingState.active) updateBriefingInteractivePill();
      });
      window.addEventListener('mouseup', () => renderer.handlePointerUp());
    }

    window.addEventListener('resize', () => {
      syncCanvasSize();
      if (briefingState.active) {
        renderer.render(performance.now() / 1000);
        positionBriefingOverlay();
      }
    });
    if (typeof ResizeObserver === 'function') {
      const canvasResizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
        if (briefingState.active) {
          renderer.render(performance.now() / 1000);
          positionBriefingOverlay();
        }
      });
      canvasResizeObserver.observe(canvas);
    }

    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      const key = e.key;
      const lower = key.toLowerCase();

      if (briefingState.active) {
        if (key === 'Escape') {
          e.preventDefault();
          finishSiteBriefing(true);
          return;
        }
        if (key === 'ArrowRight' || key === 'Enter') {
          e.preventDefault();
          els.btnBriefingNext.click();
          return;
        }
        if (key === 'ArrowLeft') {
          e.preventDefault();
          els.btnBriefingPrev.click();
          return;
        }
        const steps = getActiveBriefingSteps();
        const activeStep = steps[briefingState.stepIndex];
        if (activeStep && activeStep.interactive) {
          if (briefingState.mode === 'SITE') {
            if (key === 'ArrowUp' || lower === 'w') {
              e.preventDefault();
              game.adjustChamberValve(0, 1);
              updateBriefingInteractivePill();
            } else if (key === 'ArrowDown' || lower === 's') {
              e.preventDefault();
              game.adjustChamberValve(0, -1);
              updateBriefingInteractivePill();
            }
          } else if (briefingState.mode === 'LEVEL3') {
            if (key === 'ArrowUp' || lower === 'w') {
              e.preventDefault();
              game.cycleCentralMode(1);
              updateBriefingInteractivePill();
            } else if (key === 'ArrowDown' || lower === 's') {
              e.preventDefault();
              game.cycleCentralMode(-1);
              updateBriefingInteractivePill();
            }
          } else if (briefingState.mode === 'LEVEL4') {
            if (lower === 'b') {
              e.preventDefault();
              game.toggleBarrier(1);
              updateBriefingInteractivePill();
            } else if (lower === 'e') {
              e.preventDefault();
              game.sealChamber(1);
              updateBriefingInteractivePill();
            }
          }
        }
        return;
      }

      if (key === 'Escape') {
        if (game.status === 'PLAYING' || game.status === 'PAUSED') {
          e.preventDefault();
          game.togglePause();
        }
        return;
      }

      if (lower === 'r' && (game.status === 'PLAYING' || game.status === 'GAME_OVER' || game.status === 'PAUSED')) {
        e.preventDefault();
        launchLevel(game.currentLevelId);
        return;
      }

      if (game.status !== 'PLAYING') return;

      if (key === 'ArrowLeft' || lower === 'a') {
        e.preventDefault();
        renderer.moveNavSlot(-1);
      } else if (key === 'ArrowRight' || lower === 'd') {
        e.preventDefault();
        renderer.moveNavSlot(1);
      } else if (key === 'ArrowUp' || lower === 'w') {
        e.preventDefault();
        const slot = renderer.getCurrentNavSlot();
        if (slot && slot.type === 'CHAMBER') {
          game.adjustChamberValve(slot.index, 1);
        } else if (slot && slot.type === 'CENTRAL') {
          game.cycleCentralMode(1);
        }
      } else if (key === 'ArrowDown' || lower === 's') {
        e.preventDefault();
        const slot = renderer.getCurrentNavSlot();
        if (slot && slot.type === 'CHAMBER') {
          game.adjustChamberValve(slot.index, -1);
        } else if (slot && slot.type === 'CENTRAL') {
          game.cycleCentralMode(-1);
        }
      } else if (key === ' ') {
        e.preventDefault();
        const slot = renderer.getCurrentNavSlot();
        if (!slot) return;
        if (slot.type === 'CHAMBER') {
          if (game.network.hasBarriers) {
            game.toggleBarrier(slot.index);
          } else {
            const ch = game.network.chambers[slot.index];
            const next = ch.valveLevel >= 2 ? -2 : ch.valveLevel + 1;
            game.setChamberValve(slot.index, next);
          }
        } else if (slot.type === 'CENTRAL') {
          game.cycleCentralMode(1);
        } else if (slot.type === 'EMERGENCY') {
          game.triggerEmergencyRelease();
        }
      } else if (lower === 'e') {
        e.preventDefault();
        game.interactChamber(game.selectedChamberIndex);
      } else if (lower === 'b') {
        e.preventDefault();
        game.toggleBarrier(game.selectedChamberIndex);
      } else if (['1', '2', '3', '4'].includes(key)) {
        const idx = Number(key) - 1;
        if (idx < game.network.chambers.length) {
          game.selectedChamberIndex = idx;
          renderer.focusSlotIndex = idx;
        }
      }
    });

    // Expose controller for automated browser inspection if needed
    window.__herbariumApp = {
      game,
      renderer,
      launchLevel,
      startSiteBriefing,
      finishSiteBriefing,
      briefingState
    };

    // Initial UI setup
    syncCodexFromCompleted();
    syncSoundUI();
    syncAccessibilityUI();
    syncThemeUI();
    refreshMenuSummary();
    showScreen('menu');
    syncCanvasSize();

    // Register offline PWA Service Worker on HTTP(S) origins
    if (
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore registration errors in restricted modes
      });
    }

    // Main Animation Loop
    let lastTs = performance.now();
    let hudTick = 0;

    function loop(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (briefingState.active) {
        // Freeze simulation timers & pressure buildup while keeping valve wheel & wave visuals responsive
        if (game.tide) {
          game.tide.waveOffset = (game.tide.waveOffset + game.tide.direction * 35 * dt) % 1000;
        }
        if (game.network) {
          for (const ch of game.network.chambers) {
            const targetAngle = ch.valveLevel * 0.72;
            ch.valveAngle += (targetAngle - ch.valveAngle) * Math.min(1, dt * 12);
          }
        }
      } else {
        game.update(dt);
      }
      renderer.render(now / 1000);

      hudTick += dt;
      if (hudTick >= 0.08 && !briefingState.active) {
        hudTick = 0;
        updateHUD();
        updateHintBanner();
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  });
})();
