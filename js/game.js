(function (global) {
  'use strict';

  const ns = global.Herbarium || {};
  const TideSystem =
    ns.TideSystem || (typeof require === 'function' ? require('./tideSystem.js').TideSystem : null);
  const ContaminationSystem =
    ns.ContaminationSystem ||
    (typeof require === 'function' ? require('./contamination.js').ContaminationSystem : null);
  const AutoclaveNetwork =
    ns.AutoclaveNetwork ||
    (typeof require === 'function' ? require('./autoclave.js').AutoclaveNetwork : null);
  const getLevelConfig =
    ns.getLevelConfig ||
    (typeof require === 'function' ? require('./levels.js').getLevelConfig : null);

  /**
   * Core game simulation controller for G1364: Herbarium Autoclave.
   * Pure logic & state transitions live here so it can be run in both Browser and Node.js.
   */
  class HerbariumGame {
    constructor(options = {}) {
      this.audio = options.audio || null;
      this.onStateChange = options.onStateChange || null;
      this.onChamberSterilized = options.onChamberSterilized || null;
      this.canvasWidth = options.width || 1100;
      this.canvasHeight = options.height || 580;

      this.status = 'MENU'; // MENU | PLAYING | PAUSED | VICTORY | GAME_OVER
      this.currentLevelId = 1;
      this.levelConfig = null;
      this.tide = null;
      this.contamination = null;
      this.network = null;

      this.elapsedTime = 0;
      this.remainingTime = null;
      this.peakContamination = 0;
      this.failureReason = '';
      this.rating = 'A';
      this.selectedChamberIndex = 0;
      this.focusControlIndex = 0;
      this.chamberBounds = [];
      this.warnBeepCooldown = 0;
      this.grandVictoryParticles = [];
    }

    startLevel(levelId) {
      const cfg = getLevelConfig(levelId);
      if (!cfg) {
        throw new Error(`Unknown level id: ${levelId}`);
      }

      this.currentLevelId = cfg.id;
      this.levelConfig = cfg;
      this.tide = new TideSystem(cfg.tide);
      this.contamination = new ContaminationSystem({
        ...cfg.contamination,
        width: this.canvasWidth,
        height: this.canvasHeight
      });
      this.network = new AutoclaveNetwork(cfg);

      this.tide.onShiftCallback = (newPhase) => {
        if (this.audio) this.audio.playTideShift(newPhase);
      };

      this.elapsedTime = 0;
      this.remainingTime = cfg.timeLimit !== null && cfg.timeLimit !== undefined ? cfg.timeLimit : null;
      this.peakContamination = 0;
      this.failureReason = '';
      this.rating = 'A';
      this.selectedChamberIndex = 0;
      this.focusControlIndex = 0;
      this.warnBeepCooldown = 0;
      this.grandVictoryParticles = [];
      this.status = 'PLAYING';

      if (typeof this.onStateChange === 'function') {
        this.onStateChange(this.status);
      }
      return this;
    }

    restartLevel() {
      if (!this.levelConfig) {
        return this.startLevel(this.currentLevelId || 1);
      }
      return this.startLevel(this.currentLevelId);
    }

    pause() {
      if (this.status === 'PLAYING') {
        this.status = 'PAUSED';
        if (typeof this.onStateChange === 'function') this.onStateChange(this.status);
      }
    }

    resume() {
      if (this.status === 'PAUSED') {
        this.status = 'PLAYING';
        if (typeof this.onStateChange === 'function') this.onStateChange(this.status);
      }
    }

    togglePause() {
      if (this.status === 'PLAYING') this.pause();
      else if (this.status === 'PAUSED') this.resume();
    }

    returnToMenu() {
      this.status = 'MENU';
      this.levelConfig = null;
      this.tide = null;
      this.contamination = null;
      this.network = null;
      this.grandVictoryParticles = [];
      this.failureReason = '';
      if (typeof this.onStateChange === 'function') {
        this.onStateChange(this.status);
      }
      return this;
    }

    resize(width, height) {
      this.canvasWidth = width;
      this.canvasHeight = height;
      if (this.contamination) {
        this.contamination.resize(width, height);
      }
    }

    adjustChamberValve(index, delta) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ch = this.network.chambers[index];
      if (!ch) return false;
      const changed = ch.adjustValve(delta);
      if (changed && this.audio) {
        this.audio.playValveClick(delta);
        this.audio.playPressureAdjust(ch.valveLevel);
      }
      return changed;
    }

    setChamberValve(index, level) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ch = this.network.chambers[index];
      if (!ch) return false;
      const prev = ch.valveLevel;
      const changed = ch.setValve(level);
      if (changed && this.audio) {
        this.audio.playValveClick(level - prev);
        this.audio.playPressureAdjust(ch.valveLevel);
      }
      return changed;
    }

    interactChamber(index) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ch = this.network.chambers[index];
      if (!ch) return false;
      if (!ch.sealed) {
        const ok = ch.sealTray();
        if (ok && this.audio) this.audio.playValveClick(1);
        return ok;
      }
      const vented = ch.ventSteam(18);
      if (vented && this.audio) this.audio.playSteamRelease(0.6);
      return vented;
    }

    sealChamber(index) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ch = this.network.chambers[index];
      if (!ch) return false;
      const ok = ch.sealTray();
      if (ok && this.audio) this.audio.playValveClick(1);
      return ok;
    }

    ventChamber(index) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ch = this.network.chambers[index];
      if (!ch) return false;
      const vented = ch.ventSteam(18);
      if (vented && this.audio) this.audio.playSteamRelease(0.6);
      return vented;
    }

    toggleBarrier(index) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ok = this.network.toggleBarrier(index);
      if (ok && this.audio) this.audio.playValveClick(1);
      return ok;
    }

    cycleCentralMode(step = 1) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ok = this.network.cycleCentralMode(step);
      if (ok && this.audio) this.audio.playValveClick(step);
      return ok;
    }

    setCentralMode(mode) {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ok = this.network.setCentralMode(mode);
      if (ok && this.audio) this.audio.playValveClick(1);
      return ok;
    }

    triggerEmergencyRelease() {
      if (this.status !== 'PLAYING' || !this.network) return false;
      const ok = this.network.triggerEmergencyRelease();
      if (ok && this.audio) this.audio.playSteamRelease(1.0);
      return ok;
    }

    _computeRating() {
      const contam = this.peakContamination;
      let timeRatio = 1.0;
      if (this.levelConfig.timeLimit) {
        timeRatio = Math.max(0, this.remainingTime) / this.levelConfig.timeLimit;
      }
      if (contam < 35 && timeRatio >= 0.4) return 'S';
      if (contam < 55 && timeRatio >= 0.22) return 'A';
      if (contam < 78) return 'B';
      return 'C';
    }

    _initGrandVictoryParticles() {
      this.grandVictoryParticles = [];
      const colors = ['#7FA385', '#E0A44B', '#F4EFE6', '#C87A4B', '#A7D3DE'];
      for (let i = 0; i < 85; i++) {
        this.grandVictoryParticles.push({
          x: Math.random() * this.canvasWidth,
          y: -20 - Math.random() * 240,
          vx: (Math.random() - 0.5) * 45,
          vy: 35 + Math.random() * 65,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3.5,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length]
        });
      }
    }

    update(dt) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));

      if (this.status === 'VICTORY' && this.grandVictoryParticles.length > 0) {
        for (const p of this.grandVictoryParticles) {
          p.x += p.vx * clampedDt;
          p.y += p.vy * clampedDt;
          p.rot += p.vRot * clampedDt;
          if (p.y > this.canvasHeight + 20) {
            p.y = -15;
            p.x = Math.random() * this.canvasWidth;
          }
        }
        return;
      }

      if (this.status !== 'PLAYING' || !this.network || !this.tide || !this.contamination) {
        return;
      }

      this.elapsedTime += clampedDt;
      if (this.remainingTime !== null) {
        this.remainingTime = Math.max(0, this.remainingTime - clampedDt);
      }

      this.tide.update(clampedDt);
      const tideState = this.tide.getState();

      const netResult = this.network.update(clampedDt, tideState);

      for (const ch of netResult.newlySterilized) {
        this.contamination.purge(8);
        if (this.audio) this.audio.playTraySterilized();
        if (typeof this.onChamberSterilized === 'function') {
          this.onChamberSterilized(ch, this.currentLevelId);
        }
      }

      // High-pressure audio warning tick
      if (this.warnBeepCooldown > 0) {
        this.warnBeepCooldown -= clampedDt;
      }
      const anyHighWarn = this.network.chambers.some(
        (c) => !c.sterilized && c.pressure > c.safeMax && c.pressure < c.criticalMax
      );
      if (anyHighWarn && this.warnBeepCooldown <= 0) {
        this.warnBeepCooldown = 0.85;
        if (this.audio) this.audio.playPressureWarn();
      }

      const contamResult = this.contamination.update(
        clampedDt,
        this.network.chambers,
        tideState,
        this.chamberBounds
      );
      this.peakContamination = Math.max(this.peakContamination, this.contamination.level);

      if (contamResult.warningEvent && this.audio) {
        this.audio.playContaminationWarn();
      }

      // Check failure conditions first (critical burst / contamination / timeout)
      if (netResult.criticalChamber) {
        this.status = 'GAME_OVER';
        const c = netResult.criticalChamber;
        this.failureReason = `Chamber ${c.label} (${c.specimenName}) exceeded critical pressure (${Math.round(
          c.pressure
        )} / ${c.criticalMax} kPa).`;
        if (this.audio) this.audio.playFailure();
        if (typeof this.onStateChange === 'function') this.onStateChange(this.status);
        return;
      }

      if (contamResult.critical) {
        this.status = 'GAME_OVER';
        this.failureReason = 'Conservatory spore contamination reached 100% critical threshold.';
        if (this.audio) this.audio.playFailure();
        if (typeof this.onStateChange === 'function') this.onStateChange(this.status);
        return;
      }

      if (netResult.allSterilized) {
        this.status = 'VICTORY';
        this.rating = this._computeRating();
        const isFinal = Boolean(this.levelConfig && this.levelConfig.isFinal);
        if (isFinal) {
          this._initGrandVictoryParticles();
        }
        if (this.audio) this.audio.playLevelComplete(isFinal);
        if (typeof this.onStateChange === 'function') this.onStateChange(this.status);
        return;
      }

      if (this.remainingTime !== null && this.remainingTime <= 0) {
        this.status = 'GAME_OVER';
        this.failureReason = 'Sterilization protocol timer expired before all trays completed.';
        if (this.audio) this.audio.playFailure();
        if (typeof this.onStateChange === 'function') this.onStateChange(this.status);
      }
    }
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.HerbariumGame = HerbariumGame;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HerbariumGame };
  }
})(typeof window !== 'undefined' ? window : globalThis);
