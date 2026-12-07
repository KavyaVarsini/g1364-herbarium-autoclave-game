(function () {
  'use strict';

  const { AudioEngine, HerbariumGame, ConservatoryRenderer, LEVELS } = window.Herbarium;

  const STORAGE_PROGRESS_KEY = 'g1364_herbarium_progress';
  const STORAGE_SETTINGS_KEY = 'g1364_herbarium_settings';

  const DEFAULT_PROGRESS = {
    unlockedLevel: 1,
    completed: {}, // { [levelId]: { rating, bestTime } }
    briefingCompleted: false
  };

  const DEFAULT_SETTINGS = {
    soundEnabled: true,
    volume: 0.6,
    showHints: true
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
    const total = Math.max(0, Math.ceil(sec));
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
    let settings = loadJSON(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS);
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
      levelsGrid: document.getElementById('levels-grid'),
      settingSound: document.getElementById('setting-sound'),
      settingVolume: document.getElementById('setting-volume'),
      settingHints: document.getElementById('setting-hints'),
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
        howto: document.getElementById('screen-howto'),
        settings: document.getElementById('screen-settings'),
        pause: document.getElementById('screen-pause'),
        victory: document.getElementById('screen-victory'),
        gameover: document.getElementById('screen-gameover')
      }
    };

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

    function refreshMenuSummary() {
      const doneCount = Object.keys(progress.completed || {}).length;
      els.menuProgressSummary.textContent = `${doneCount} / ${LEVELS.length} Protocols Completed`;
      const playBtn = document.getElementById('btn-play');
      playBtn.textContent =
        progress.unlockedLevel > 1
          ? `Continue (Level ${progress.unlockedLevel})`
          : 'Play Conservatory';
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
      valveTested: false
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

    function updateBriefingInteractivePill() {
      const step = BRIEFING_STEPS[briefingState.stepIndex];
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
      const step = BRIEFING_STEPS[briefingState.stepIndex];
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
      const idx = briefingState.stepIndex;
      const total = BRIEFING_STEPS.length;
      const step = BRIEFING_STEPS[idx];

      els.briefingKicker.textContent = `SITE BRIEFING · STEP ${idx + 1} OF ${total}`;
      els.briefingTitle.textContent = step.title;
      els.briefingBody.innerHTML = step.body;

      els.btnBriefingPrev.disabled = idx === 0;
      els.btnBriefingPrev.style.visibility = idx === 0 ? 'hidden' : 'visible';
      els.btnBriefingNext.textContent =
        idx === total - 1
          ? briefingState.midGame
            ? 'Resume Protocol →'
            : 'Begin Sterilization →'
          : 'Next →';

      els.briefingDots.innerHTML = '';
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
      briefingState.active = true;
      briefingState.stepIndex = 0;
      briefingState.targetLevelId = levelId;
      briefingState.midGame = midGame;
      briefingState.returnToMenuOnSkip = Boolean(options.returnToMenuOnSkip);
      briefingState.valveTested = false;

      if (!midGame) {
        hideAllScreens();
        game.startLevel(levelId);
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

      briefingState.active = false;
      els.briefingOverlay.classList.add('hidden');

      progress.briefingCompleted = true;
      saveJSON(STORAGE_PROGRESS_KEY, progress);

      if (returnToMenu) {
        game.status = 'MENU';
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
      if (
        !options.skipBriefing &&
        !progress.briefingCompleted &&
        Number(levelId) === 1
      ) {
        startSiteBriefing(1, { midGame: false, returnToMenuOnSkip: false });
        return;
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
      els.hudTideTimer.textContent = `${tide.phaseTimer.toFixed(1)}s`;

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
        const bestTime = prev ? Math.min(prev.bestTime, elapsed) : elapsed;

        progress.completed[lvlId] = { rating: bestRating, bestTime };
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

    // Button Bindings
    document.getElementById('btn-play').addEventListener('click', () => {
      launchLevel(Math.min(LEVELS.length, progress.unlockedLevel));
    });

    document.getElementById('btn-briefing').addEventListener('click', () => {
      startSiteBriefing(1, { midGame: false, returnToMenuOnSkip: true });
    });

    els.btnHudBriefing.addEventListener('click', () => {
      if (briefingState.active) return;
      startSiteBriefing(game.currentLevelId || 1, { midGame: true });
    });

    els.btnBriefingPrev.addEventListener('click', () => {
      if (!briefingState.active || briefingState.stepIndex <= 0) return;
      briefingState.stepIndex -= 1;
      renderBriefingStep();
    });

    els.btnBriefingNext.addEventListener('click', () => {
      if (!briefingState.active) return;
      if (briefingState.stepIndex < BRIEFING_STEPS.length - 1) {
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

    document.getElementById('btn-levels-back').addEventListener('click', () => {
      els.hudBar.classList.add('hidden');
      game.status = 'MENU';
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

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      progress = JSON.parse(JSON.stringify(DEFAULT_PROGRESS));
      saveJSON(STORAGE_PROGRESS_KEY, progress);
      refreshMenuSummary();
      renderLevelsGrid();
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

    document.getElementById('btn-pause-levels').addEventListener('click', () => {
      game.status = 'MENU';
      els.hudBar.classList.add('hidden');
      renderLevelsGrid();
      showScreen('levels');
    });

    document.getElementById('btn-next-level').addEventListener('click', () => {
      const next = Math.min(LEVELS.length, game.currentLevelId + 1);
      launchLevel(next);
    });

    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      launchLevel(game.currentLevelId);
    });

    document.getElementById('btn-victory-levels').addEventListener('click', () => {
      game.status = 'MENU';
      els.hudBar.classList.add('hidden');
      renderLevelsGrid();
      showScreen('levels');
    });

    document.getElementById('btn-retry').addEventListener('click', () => {
      launchLevel(game.currentLevelId);
    });

    document.getElementById('btn-gameover-levels').addEventListener('click', () => {
      game.status = 'MENU';
      els.hudBar.classList.add('hidden');
      renderLevelsGrid();
      showScreen('levels');
    });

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
        const activeStep = BRIEFING_STEPS[briefingState.stepIndex];
        if (activeStep && activeStep.interactive) {
          if (key === 'ArrowUp' || lower === 'w') {
            e.preventDefault();
            game.adjustChamberValve(0, 1);
            updateBriefingInteractivePill();
          } else if (key === 'ArrowDown' || lower === 's') {
            e.preventDefault();
            game.adjustChamberValve(0, -1);
            updateBriefingInteractivePill();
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
    syncSoundUI();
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
      const dt = Math.min(0.05, (now - lastTs) / 1000);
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
