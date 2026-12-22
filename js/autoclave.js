(function (global) {
  'use strict';

  const VALVE_RATES = {
    '-2': -7.5,
    '-1': -3.8,
    '0': 0.0,
    '1': 3.8,
    '2': 7.5
  };

  const CENTRAL_MODES = ['ISOLATED', 'EQUALIZE', 'BIAS_LEFT', 'BIAS_RIGHT'];

  /**
   * Represents a single pressed-flora glass autoclave chamber.
   */
  class AutoclaveChamber {
    constructor(config = {}, index = 0) {
      this.index = index;
      this.id = config.id || `chamber-${index + 1}`;
      this.label = config.label || ['I', 'II', 'III', 'IV'][index] || String(index + 1);
      this.specimenName = config.specimenName || 'Pressed Fern';
      this.specimenType = config.specimenType || 'fern';

      this.pressure = config.initialPressure !== undefined ? config.initialPressure : 28;
      this.displayPressure = this.pressure;
      this.safeMin = config.safeMin !== undefined ? config.safeMin : 65;
      this.safeMax = config.safeMax !== undefined ? config.safeMax : 95;
      this.criticalMax = config.criticalMax !== undefined ? config.criticalMax : 140;

      this.ebbDrift = config.ebbDrift !== undefined ? config.ebbDrift : -1.2;
      this.floodDrift = config.floodDrift !== undefined ? config.floodDrift : 1.4;
      this.contaminationMultiplier =
        config.contaminationMultiplier !== undefined ? config.contaminationMultiplier : 1.0;

      this.sterilizeDuration = config.sterilizeDuration || 14;
      this.sterilization = 0; // 0..1
      this.sterilized = false;
      this.justSterilized = false;

      this.sealed = config.sealed !== undefined ? config.sealed : true;
      this.barrierActive = Boolean(config.barrierActive);
      this.sequenceOrder = config.sequenceOrder || null; // 1-based if sequenced
      this.sequenceBlocked = false;

      this.valveLevel = config.initialValve !== undefined ? config.initialValve : 0;
      this.valveAngle = this.valveLevel * 0.65;
      this.ventCooldown = 0;
      this.ventMaxCooldown = 3.0;
      this.netRate = 0;
      this.warningPulse = 0;
      this.sterilizeFlash = 0;
      this.steamParticles = [];
    }

    setValve(level) {
      const numeric = Number(level);
      if (!Number.isFinite(numeric)) return false;
      const clamped = Math.max(-2, Math.min(2, Math.round(numeric)));
      const changed = clamped !== this.valveLevel;
      this.valveLevel = clamped;
      return changed;
    }

    adjustValve(delta) {
      return this.setValve(this.valveLevel + delta);
    }

    sealTray() {
      if (this.sealed) return false;
      this.sealed = true;
      return true;
    }

    ventSteam(amount = 18) {
      if (this.ventCooldown > 0 || this.pressure <= 2) return false;
      this.pressure = Math.max(0, this.pressure - amount);
      this.ventCooldown = this.ventMaxCooldown;
      this.spawnSteam(14);
      return true;
    }

    spawnSteam(count = 6) {
      for (let i = 0; i < count; i++) {
        this.steamParticles.push({
          dx: (Math.random() - 0.5) * 34,
          dy: 0,
          vx: (Math.random() - 0.5) * 24,
          vy: -28 - Math.random() * 44,
          r: 3 + Math.random() * 5,
          life: 0.6 + Math.random() * 0.55,
          maxLife: 1.1
        });
      }
    }

    isInSafeRange() {
      return this.pressure >= this.safeMin && this.pressure <= this.safeMax;
    }

    getStatus() {
      if (this.sterilized) return 'STERILIZED';
      if (this.pressure >= this.criticalMax) return 'CRITICAL';
      if (this.pressure > this.safeMax) return 'HIGH_WARN';
      if (this.isInSafeRange()) return 'SAFE';
      return 'LOW';
    }

    updateParticles(dt) {
      // Passive valve bleed steam when venting
      if (this.valveLevel < 0 && Math.random() < dt * (this.valveLevel === -2 ? 18 : 8)) {
        this.spawnSteam(1);
      }
      for (let i = this.steamParticles.length - 1; i >= 0; i--) {
        const p = this.steamParticles[i];
        p.dx += p.vx * dt;
        p.dy += p.vy * dt;
        p.r += dt * 7;
        p.life -= dt;
        if (p.life <= 0) {
          this.steamParticles.splice(i, 1);
        }
      }
    }
  }

  /**
   * Coordinates interconnected autoclaves, central manifold pipes,
   * sequence dependencies, emergency pressure release, and containment barriers.
   */
  class AutoclaveNetwork {
    constructor(levelConfig) {
      this.chambers = (levelConfig.chambers || []).map(
        (cfg, idx) => new AutoclaveChamber(cfg, idx)
      );
      this.pipes = levelConfig.pipes || []; // [[idxA, idxB, conductance], ...]
      this.hasCentralValve = Boolean(levelConfig.hasCentralValve);
      this.centralMode = levelConfig.initialCentralMode || (this.hasCentralValve ? 'EQUALIZE' : 'ISOLATED');
      this.centralAngle = 0;

      this.hasEmergencyValve = Boolean(levelConfig.hasEmergencyValve);
      this.emergencyCooldown = 0;
      this.emergencyMaxCooldown = levelConfig.emergencyCooldown || 8.0;

      this.maxActiveBarriers = levelConfig.maxActiveBarriers || 0;
      this.hasBarriers = this.maxActiveBarriers > 0;
    }

    getActiveBarrierCount() {
      let count = 0;
      for (const ch of this.chambers) {
        if (ch.barrierActive) count++;
      }
      return count;
    }

    toggleBarrier(index) {
      if (!this.hasBarriers) return false;
      const ch = this.chambers[index];
      if (!ch || ch.sterilized) return false;

      if (ch.barrierActive) {
        ch.barrierActive = false;
        return true;
      }

      // If at maxActiveBarriers, rotate off the oldest/first active barrier automatically
      if (this.getActiveBarrierCount() >= this.maxActiveBarriers) {
        for (let i = 0; i < this.chambers.length; i++) {
          if (i !== index && this.chambers[i].barrierActive) {
            this.chambers[i].barrierActive = false;
            break;
          }
        }
      }
      ch.barrierActive = true;
      return true;
    }

    setCentralMode(mode) {
      if (!this.hasCentralValve || !CENTRAL_MODES.includes(mode)) return false;
      if (this.centralMode === mode) return false;
      this.centralMode = mode;
      return true;
    }

    cycleCentralMode(step = 1) {
      if (!this.hasCentralValve) return false;
      const idx = CENTRAL_MODES.indexOf(this.centralMode);
      const next = (idx + step + CENTRAL_MODES.length) % CENTRAL_MODES.length;
      this.centralMode = CENTRAL_MODES[next];
      return true;
    }

    triggerEmergencyRelease() {
      if (!this.hasEmergencyValve || this.emergencyCooldown > 0) return false;
      this.emergencyCooldown = this.emergencyMaxCooldown;
      for (const ch of this.chambers) {
        ch.pressure = Math.max(0, ch.pressure - 26);
        ch.spawnSteam(18);
      }
      return true;
    }

    _updateSequenceLocks() {
      for (const ch of this.chambers) {
        if (!ch.sequenceOrder || ch.sequenceOrder <= 1) {
          ch.sequenceBlocked = false;
          continue;
        }
        let blocked = false;
        for (const other of this.chambers) {
          if (
            other.sequenceOrder &&
            other.sequenceOrder < ch.sequenceOrder &&
            !other.sterilized
          ) {
            blocked = true;
            break;
          }
        }
        ch.sequenceBlocked = blocked;
      }
    }

    update(dt, tideState) {
      if (this.emergencyCooldown > 0) {
        this.emergencyCooldown = Math.max(0, this.emergencyCooldown - dt);
      }

      this._updateSequenceLocks();

      const phase = tideState ? tideState.phase : 'EBB';
      const strength = tideState ? tideState.strength : 1.0;

      // Compute pipe transfer flows
      const pipeDeltas = new Array(this.chambers.length).fill(0);
      if (this.hasCentralValve && this.centralMode !== 'ISOLATED') {
        for (const pipe of this.pipes) {
          const [aIdx, bIdx, conductance = 0.08] = pipe;
          const a = this.chambers[aIdx];
          const b = this.chambers[bIdx];
          if (!a || !b) continue;

          if (this.centralMode === 'EQUALIZE') {
            const flow = (b.pressure - a.pressure) * conductance;
            pipeDeltas[aIdx] += flow;
            pipeDeltas[bIdx] -= flow;
          } else if (this.centralMode === 'BIAS_LEFT') {
            // Pumps pressure from right chamber to left chamber (none if donor is empty)
            const flow =
              b.pressure <= 0
                ? 0
                : Math.min(3.4, Math.min(b.pressure * 0.5, Math.max(1.2, b.pressure * 0.04)));
            pipeDeltas[aIdx] += flow;
            pipeDeltas[bIdx] -= flow * 0.85;
          } else if (this.centralMode === 'BIAS_RIGHT') {
            // Pumps pressure from left chamber to right chamber (none if donor is empty)
            const flow =
              a.pressure <= 0
                ? 0
                : Math.min(3.4, Math.min(a.pressure * 0.5, Math.max(1.2, a.pressure * 0.04)));
            pipeDeltas[bIdx] += flow;
            pipeDeltas[aIdx] -= flow * 0.85;
          }
        }
      }

      let criticalChamber = null;
      const newlySterilized = [];

      for (let i = 0; i < this.chambers.length; i++) {
        const ch = this.chambers[i];
        ch.justSterilized = false;

        if (ch.ventCooldown > 0) {
          ch.ventCooldown = Math.max(0, ch.ventCooldown - dt);
        }
        if (ch.sterilizeFlash > 0) {
          ch.sterilizeFlash = Math.max(0, ch.sterilizeFlash - dt * 1.1);
        }

        const valveRate = VALVE_RATES[String(ch.valveLevel)] || 0;
        const tideDrift = (phase === 'EBB' ? ch.ebbDrift : ch.floodDrift) * strength;
        let totalRate = valveRate + tideDrift + pipeDeltas[i];

        // Completed chambers engage a safety relief bypass above safeMax
        if (ch.sterilized && ch.pressure > ch.safeMax + 4) {
          totalRate -= 5.0;
        }

        ch.netRate = totalRate;
        ch.pressure = Math.max(0, ch.pressure + totalRate * dt);

        // Smooth visual needle & valve wheel interpolation
        ch.displayPressure += (ch.pressure - ch.displayPressure) * Math.min(1, dt * 12);
        const targetAngle = ch.valveLevel * 0.72;
        ch.valveAngle += (targetAngle - ch.valveAngle) * Math.min(1, dt * 10);

        // Warning pulse when above safeMax
        if (!ch.sterilized && ch.pressure > ch.safeMax) {
          ch.warningPulse += dt * 7.5;
        } else {
          ch.warningPulse = 0;
        }

        if (ch.pressure >= ch.criticalMax && !criticalChamber) {
          criticalChamber = ch;
        }

        // Progress sterilization only when sealed, unblocked, and within safe pressure range
        if (!ch.sterilized && ch.sealed && !ch.sequenceBlocked && ch.isInSafeRange()) {
          ch.sterilization = Math.min(1, ch.sterilization + dt / ch.sterilizeDuration);
          if (ch.sterilization >= 1) {
            ch.sterilized = true;
            ch.justSterilized = true;
            ch.barrierActive = false; // Free up barrier slot when done
            ch.valveLevel = 0;
            ch.sterilizeFlash = 1.0;
            ch.spawnSteam(12);
            newlySterilized.push(ch);
          }
        }

        ch.updateParticles(dt);
      }

      const targetCentralAngle = CENTRAL_MODES.indexOf(this.centralMode) * (Math.PI / 2);
      this.centralAngle += (targetCentralAngle - this.centralAngle) * Math.min(1, dt * 10);

      const allSterilized = this.chambers.every((c) => c.sterilized);

      return {
        criticalChamber,
        newlySterilized,
        allSterilized
      };
    }
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.VALVE_RATES = VALVE_RATES;
  root.CENTRAL_MODES = CENTRAL_MODES;
  root.AutoclaveChamber = AutoclaveChamber;
  root.AutoclaveNetwork = AutoclaveNetwork;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      VALVE_RATES,
      CENTRAL_MODES,
      AutoclaveChamber,
      AutoclaveNetwork
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
