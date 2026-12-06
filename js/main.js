(function () {
  'use strict';

  const { AudioEngine, HerbariumGame, ConservatoryRenderer, LEVELS } = window.Herbarium;

  const STORAGE_PROGRESS_KEY = 'g1364_herbarium_progress';
  const STORAGE_SETTINGS_KEY = 'g1364_herbarium_settings';

  const DEFAULT_PROGRESS = {
    unlockedLevel: 1,
    completed: {} // { [levelId]: { rating, bestTime } }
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
      hudTidePhase: document.getElementById('hud-tide-phase'),
      hudTideTimer: document.getElementById('hud-tide-timer'),
      hudContamCard: document.getElementById('hud-contam-card'),
      hudContamFill: document.getElementById('hud-contam-fill'),
      hudContamVal: document.getElementById('hud-contam-val'),
      hudTimeVal: document.getElementById('hud-time-val'),
      hintBanner: document.getElementById('hint-banner'),
      hintText: document.getElementById('hint-text'),
      btnHudSound: document.getElementById('btn-hud-sound'),
      btnMenuSound: document.getElementById('btn-menu-sound'),
      menuProgressSummary: document.getElementById('menu-progress-summary'),
      levelsGrid: document.getElementById('levels-grid'),
      settingSound: document.getElementById('setting-sound'),
      settingVolume: document.getElementById('setting-volume'),
      settingHints: document.getElementById('setting-hints'),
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

    function launchLevel(levelId) {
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
      canvas.addEventListener('pointermove', (e) => renderer.handlePointerMove(e));
      canvas.addEventListener('pointerdown', (e) => {
        audio.ensureContext();
        renderer.handlePointerDown(e);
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
      });
      window.addEventListener('mouseup', () => renderer.handlePointerUp());
    }

    window.addEventListener('resize', syncCanvasSize);
    if (typeof ResizeObserver === 'function') {
      const canvasResizeObserver = new ResizeObserver(() => syncCanvasSize());
      canvasResizeObserver.observe(canvas);
    }

    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      const key = e.key;
      const lower = key.toLowerCase();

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
    window.__herbariumApp = { game, renderer, launchLevel };

    // Initial UI setup
    syncSoundUI();
    refreshMenuSummary();
    showScreen('menu');
    syncCanvasSize();

    // Main Animation Loop
    let lastTs = performance.now();
    let hudTick = 0;

    function loop(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      game.update(dt);
      renderer.render(now / 1000);

      hudTick += dt;
      if (hudTick >= 0.08) {
        hudTick = 0;
        updateHUD();
        updateHintBanner();
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  });
})();
