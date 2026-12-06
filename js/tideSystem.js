(function (global) {
  'use strict';

  /**
   * Manages alternating Ebb and Flood tidal currents inside the conservatory.
   * Ebb flows Right -> Left (direction = -1).
   * Flood flows Left -> Right (direction = +1).
   */
  class TideSystem {
    constructor(config = {}) {
      this.enabled = config.enabled !== false;
      this.phase = config.initialPhase === 'FLOOD' ? 'FLOOD' : 'EBB';
      this.ebbDuration = config.ebbDuration || 18;
      this.floodDuration = config.floodDuration || 18;
      this.unpredictable = Boolean(config.unpredictable);
      this.jitterRange = config.jitterRange || 3.0;
      this.strength = config.strength !== undefined ? config.strength : 1.0;

      this._rngSeed = config.seed || 1364;
      this.phaseDuration = this._computeDuration(this.phase);
      this.phaseTimer = this.phaseDuration;
      this.transitionFlash = 0;
      this.totalCycles = 0;
      this.waveOffset = 0;
      this.onShiftCallback = null;
    }

    _nextRand() {
      // Deterministic LCG so automated tests and replays behave consistently
      this._rngSeed = (this._rngSeed * 1664525 + 1013904223) >>> 0;
      return this._rngSeed / 4294967296;
    }

    _computeDuration(phase) {
      const base = phase === 'EBB' ? this.ebbDuration : this.floodDuration;
      if (!this.unpredictable) {
        return base;
      }
      const offset = (this._nextRand() * 2 - 1) * this.jitterRange;
      return Math.max(7.5, Number((base + offset).toFixed(1)));
    }

    get direction() {
      return this.phase === 'EBB' ? -1 : 1;
    }

    get progress() {
      if (this.phaseDuration <= 0) return 0;
      return 1 - Math.max(0, this.phaseTimer) / this.phaseDuration;
    }

    isWarning() {
      return this.enabled && this.phaseTimer <= 3.0;
    }

    update(dt) {
      const speed = this.enabled ? 55 * this.strength : 22;
      this.waveOffset = (this.waveOffset + this.direction * speed * dt) % 1000;

      if (this.transitionFlash > 0) {
        this.transitionFlash = Math.max(0, this.transitionFlash - dt * 1.4);
      }

      if (!this.enabled) {
        return false;
      }

      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.phase = this.phase === 'EBB' ? 'FLOOD' : 'EBB';
        this.phaseDuration = this._computeDuration(this.phase);
        this.phaseTimer = this.phaseDuration;
        this.transitionFlash = 1.0;
        this.totalCycles += 1;
        if (typeof this.onShiftCallback === 'function') {
          this.onShiftCallback(this.phase);
        }
        return true;
      }
      return false;
    }

    getState() {
      return {
        enabled: this.enabled,
        phase: this.phase,
        direction: this.direction,
        phaseTimer: this.phaseTimer,
        phaseDuration: this.phaseDuration,
        warning: this.isWarning(),
        strength: this.strength,
        transitionFlash: this.transitionFlash,
        totalCycles: this.totalCycles
      };
    }
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.TideSystem = TideSystem;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TideSystem };
  }
})(typeof window !== 'undefined' ? window : globalThis);
