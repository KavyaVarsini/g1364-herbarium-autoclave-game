(function (global) {
  'use strict';

  /**
   * Simulates spore-drift particles and botanical contamination buildup.
   * Spores travel along the active tide direction and target exposed trays.
   */
  class ContaminationSystem {
    constructor(config = {}) {
      this.level = config.initialLevel || 0;
      this.maxLevel = 100;
      this.baseRate = config.baseRate !== undefined ? config.baseRate : 0.45;
      this.sporeCount = config.sporeCount || 26;
      this.sporeSpeed = config.sporeSpeed || 52;
      this.width = config.width || 1100;
      this.height = config.height || 580;

      this.ratePerSecond = 0;
      this.lastWarningThreshold = 0;
      this.spores = [];
      this.deflections = [];
      this._seed = config.seed || 4242;

      this._initSpores();
    }

    _rand() {
      this._seed = (this._seed * 1664525 + 1013904223) >>> 0;
      return this._seed / 4294967296;
    }

    _initSpores() {
      this.spores = [];
      for (let i = 0; i < this.sporeCount; i++) {
        this.spores.push(this._makeSpore(this._rand() * this.width));
      }
    }

    _makeSpore(x) {
      return {
        x,
        y: 65 + this._rand() * (this.height - 175),
        r: 2.0 + this._rand() * 3.0,
        vxFactor: 0.65 + this._rand() * 0.75,
        vyPhase: this._rand() * Math.PI * 2,
        vyAmp: 10 + this._rand() * 18,
        alpha: 0.45 + this._rand() * 0.45,
        hueShift: this._rand()
      };
    }

    resize(width, height) {
      this.width = width;
      this.height = height;
    }

    purge(amount) {
      this.level = Math.max(0, this.level - amount);
      if (this.level < 55) this.lastWarningThreshold = 0;
    }

    /**
     * Updates contamination accumulation and particle drift.
     * @param {number} dt
     * @param {Array} chambers - AutoclaveChamber instances
     * @param {object} tideState - TideSystem.getState()
     * @param {Array} chamberBounds - optional UI rects for particle deflection visuals
     */
    update(dt, chambers, tideState, chamberBounds = []) {
      const dir = tideState ? tideState.direction : -1;
      const tideStrength = tideState ? tideState.strength : 1.0;

      let activeRate = 0;
      const count = chambers.length || 1;

      for (let i = 0; i < chambers.length; i++) {
        const ch = chambers[i];
        if (ch.sterilized) continue;

        // Windward exposure: during EBB (dir = -1), right-side chambers catch drift first;
        // during FLOOD (dir = +1), left-side chambers catch drift first.
        const normPos = count === 1 ? 0.5 : i / (count - 1);
        const windwardFactor = dir < 0 ? 0.8 + normPos * 0.6 : 0.8 + (1 - normPos) * 0.6;

        let chamberRate = this.baseRate * windwardFactor * ch.contaminationMultiplier;

        // Unsealed or low-pressure chambers attract additional contamination
        if (!ch.sealed) {
          chamberRate *= 1.35;
        }
        if (ch.pressure < ch.safeMin * 0.5) {
          chamberRate *= 1.15;
        }

        // Active containment barrier blocks 85% of spore contamination
        if (ch.barrierActive) {
          chamberRate *= 0.15;
        }

        activeRate += chamberRate;
      }

      this.ratePerSecond = activeRate;
      this.level = Math.min(this.maxLevel, this.level + activeRate * dt);

      // Move visual spore particles
      const baseVx = dir * this.sporeSpeed * tideStrength;
      for (let i = 0; i < this.spores.length; i++) {
        const s = this.spores[i];
        s.vyPhase += dt * 2.1;
        s.x += baseVx * s.vxFactor * dt;
        s.y += Math.sin(s.vyPhase) * s.vyAmp * dt;

        if (s.y < 58) s.y = 58;
        if (s.y > this.height - 115) s.y = this.height - 115;

        // Deflect off active containment barriers
        for (let b = 0; b < chamberBounds.length; b++) {
          const box = chamberBounds[b];
          const ch = chambers[b];
          if (!ch || !ch.barrierActive || ch.sterilized) continue;
          if (
            s.x > box.x - 10 &&
            s.x < box.x + box.w + 10 &&
            s.y > box.y - 10 &&
            s.y < box.y + box.h + 10
          ) {
            this.deflections.push({ x: s.x, y: s.y, life: 0.45 });
            s.x = dir > 0 ? box.x - 12 : box.x + box.w + 12;
            s.y += (s.vyPhase % 2 > 1 ? -1 : 1) * 26;
          }
        }

        if (dir < 0 && s.x < -16) {
          s.x = this.width + 12;
          s.y = 65 + this._rand() * (this.height - 175);
        } else if (dir > 0 && s.x > this.width + 16) {
          s.x = -12;
          s.y = 65 + this._rand() * (this.height - 175);
        }
      }

      for (let i = this.deflections.length - 1; i >= 0; i--) {
        this.deflections[i].life -= dt;
        if (this.deflections[i].life <= 0) {
          this.deflections.splice(i, 1);
        }
      }

      let warningEvent = null;
      if (this.level >= 80 && this.lastWarningThreshold < 80) {
        this.lastWarningThreshold = 80;
        warningEvent = 'HIGH';
      } else if (this.level >= 60 && this.lastWarningThreshold < 60) {
        this.lastWarningThreshold = 60;
        warningEvent = 'ELEVATED';
      }

      return {
        critical: this.level >= this.maxLevel,
        warningEvent
      };
    }
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.ContaminationSystem = ContaminationSystem;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ContaminationSystem };
  }
})(typeof window !== 'undefined' ? window : globalThis);
