(function (global) {
  'use strict';

  const THEMES = {
    emerald: {
      deepGreen: '#13281b',
      botanicalGreen: '#2d5a3c',
      sageGreen: '#7fa385',
      sageLight: '#a9c7ad',
      cream: '#f4efe6',
      creamDark: '#dfd5c3',
      copper: '#c87a4b',
      copperDark: '#8c4b25',
      copperBright: '#e39a6c',
      glassBlue: '#5b9aa9',
      glassBright: '#a7d3de',
      amber: '#e0a44b',
      red: '#c94a38',
      bgTop: '#1c3b28',
      bgMid: '#13281b',
      bgBot: '#0b1810',
      beamTop: 'rgba(167, 211, 222, 0.085)',
      beamBot: 'rgba(167, 211, 222, 0)',
      mullionStroke: 'rgba(127, 163, 133, 0.16)',
      foliageFill: 'rgba(45, 90, 60, 0.28)',
      chamberFill: 'rgba(16, 35, 24, 0.92)',
      chamberBorder: 'rgba(200, 122, 75, 0.55)',
      chamberTitle: '#f4efe6',
      chamberSub: '#dfd5c3',
      safeSub: 'rgba(244, 239, 230, 0.72)',
      rateSafe: '#a9c7ad',
      rateWarn: '#ff8f7c',
      rateInfo: '#a7d3de',
      cylIdle: 'rgba(91, 154, 169, 0.09)',
      cylSafe: 'rgba(167, 211, 222, 0.16)',
      cylDone: 'rgba(127, 163, 133, 0.24)',
      cylStroke: 'rgba(167, 211, 222, 0.4)',
      dockFill: 'rgba(13, 28, 19, 0.92)',
      dockBtnOff: '#244530',
      dockLabel: '#f4efe6',
      btnText: '#f4efe6',
      thumbCenter: '#244d35',
      thumbEdge: '#0e1d14',
      thumbLockCenter: '#14261c',
      thumbLockEdge: '#0e1d14',
      thumbQ: 'rgba(244, 239, 230, 0.55)'
    },
    indigo: {
      deepGreen: '#0f1829',
      botanicalGreen: '#274d6e',
      sageGreen: '#7295bf',
      sageLight: '#a6c0de',
      cream: '#eef3fa',
      creamDark: '#cdd9ea',
      copper: '#d4a24c',
      copperDark: '#8e6622',
      copperBright: '#ecc273',
      glassBlue: '#5693bd',
      glassBright: '#b4dbf2',
      amber: '#ebbc63',
      red: '#d95b4a',
      bgTop: '#1a2b4a',
      bgMid: '#0f1829',
      bgBot: '#080e1a',
      beamTop: 'rgba(180, 219, 242, 0.09)',
      beamBot: 'rgba(180, 219, 242, 0)',
      mullionStroke: 'rgba(114, 149, 191, 0.18)',
      foliageFill: 'rgba(39, 77, 110, 0.28)',
      chamberFill: 'rgba(13, 22, 39, 0.93)',
      chamberBorder: 'rgba(212, 162, 76, 0.58)',
      chamberTitle: '#eef3fa',
      chamberSub: '#cdd9ea',
      safeSub: 'rgba(238, 243, 250, 0.72)',
      rateSafe: '#a6e3c6',
      rateWarn: '#ff9c8c',
      rateInfo: '#b4dbf2',
      cylIdle: 'rgba(106, 167, 207, 0.1)',
      cylSafe: 'rgba(180, 219, 242, 0.18)',
      cylDone: 'rgba(114, 149, 191, 0.25)',
      cylStroke: 'rgba(180, 219, 242, 0.42)',
      dockFill: 'rgba(11, 19, 34, 0.94)',
      dockBtnOff: '#223659',
      dockLabel: '#eef3fa',
      btnText: '#eef3fa',
      thumbCenter: '#203559',
      thumbEdge: '#0b1322',
      thumbLockCenter: '#132038',
      thumbLockEdge: '#0b1322',
      thumbQ: 'rgba(238, 243, 250, 0.55)'
    },
    parchment: {
      deepGreen: '#efe6d5',
      botanicalGreen: '#2f6d43',
      sageGreen: '#4b7858',
      sageLight: '#2f5e3e',
      cream: '#fbf7ee',
      creamDark: '#2f4335',
      copper: '#b66538',
      copperDark: '#7d3e1c',
      copperBright: '#d48152',
      glassBlue: '#2f7485',
      glassBright: '#1c5a69',
      amber: '#c4751c',
      red: '#b83a2a',
      bgTop: '#f5efe1',
      bgMid: '#e8dec8',
      bgBot: '#d9ccb0',
      beamTop: 'rgba(255, 251, 235, 0.42)',
      beamBot: 'rgba(255, 251, 235, 0)',
      mullionStroke: 'rgba(75, 115, 84, 0.2)',
      foliageFill: 'rgba(75, 120, 88, 0.14)',
      chamberFill: 'rgba(252, 248, 239, 0.94)',
      chamberBorder: 'rgba(168, 93, 52, 0.6)',
      chamberTitle: '#1c2c21',
      chamberSub: '#3b5342',
      safeSub: 'rgba(28, 44, 33, 0.72)',
      rateSafe: '#1f6e39',
      rateWarn: '#b83a2a',
      rateInfo: '#1c5a69',
      cylIdle: 'rgba(28, 60, 52, 0.22)',
      cylSafe: 'rgba(32, 82, 56, 0.28)',
      cylDone: 'rgba(42, 98, 64, 0.35)',
      cylStroke: 'rgba(47, 116, 133, 0.5)',
      dockFill: 'rgba(250, 245, 234, 0.96)',
      dockBtnOff: '#4a6b54',
      dockLabel: '#1c2c21',
      btnText: '#fdfaf4',
      thumbCenter: '#e9dfc9',
      thumbEdge: '#d4c5a5',
      thumbLockCenter: '#dfd4bc',
      thumbLockEdge: '#cfc0a0',
      thumbQ: 'rgba(28, 44, 33, 0.5)'
    }
  };

  const COLORS = { ...THEMES.emerald };

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  /**
   * Renders the interactive HTML5 Canvas conservatory and handles pointer hit-testing.
   */
  class ConservatoryRenderer {
    constructor(canvas, game) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.game = game;
      this.logicalWidth = canvas.width || 1100;
      this.logicalHeight = canvas.height || 580;
      this.dpr = 1;
      this.hitRegions = [];
      this.hoverId = null;
      this.focusSlotIndex = 0;
      this.draggingChamber = null;
      this.dragStartY = 0;
      this.dragStartValve = 0;
      this.colorblindMode = false;
      this.reducedMotion = false;
      this.themeId = 'emerald';
      this.palette = THEMES.emerald;
      this.briefingRegions = {
        gauge: null,
        cylinder: null,
        valveDeck: null,
        aqueduct: null,
        centralRegulator: null,
        emergencyBlowOff: null,
        chamberTwo: null
      };
      this.bgLeaves = this._generateBgLeaves(this.logicalWidth);
    }

    setAccessibility({ colorblindMode, reducedMotion } = {}) {
      if (colorblindMode !== undefined) this.colorblindMode = Boolean(colorblindMode);
      if (reducedMotion !== undefined) this.reducedMotion = Boolean(reducedMotion);
    }

    setTheme(themeId = 'emerald') {
      const key = THEMES[themeId] ? themeId : 'emerald';
      this.themeId = key;
      this.palette = THEMES[key];
      Object.assign(COLORS, this.palette);
    }

    getCanvasRegionRect(key) {
      const reg = this.briefingRegions && this.briefingRegions[key];
      if (!reg) return null;
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const sx = rect.width / this.logicalWidth;
      const sy = rect.height / this.logicalHeight;
      return {
        left: rect.left + reg.x * sx,
        top: rect.top + reg.y * sy,
        width: reg.w * sx,
        height: reg.h * sy
      };
    }

    setViewportSize(logicalW, logicalH, dpr = 1) {
      const w = Math.max(320, Math.round(logicalW));
      const h = Math.max(320, Math.round(logicalH));
      const scale = Math.max(1, Math.min(2, dpr || 1));
      const pixelW = Math.round(w * scale);
      const pixelH = Math.round(h * scale);

      if (
        this.logicalWidth === w &&
        this.logicalHeight === h &&
        this.dpr === scale &&
        this.canvas.width === pixelW &&
        this.canvas.height === pixelH
      ) {
        return false;
      }

      this.logicalWidth = w;
      this.logicalHeight = h;
      this.dpr = scale;
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
      this.bgLeaves = this._generateBgLeaves(w);
      if (this.game && typeof this.game.resize === 'function') {
        this.game.resize(w, h);
      }
      return true;
    }

    _generateBgLeaves(width = 1100) {
      const leaves = [];
      for (let i = 0; i < 14; i++) {
        leaves.push({
          x: (i / 13) * width,
          y: 65 + ((i * 73) % 120),
          scale: 0.65 + ((i * 19) % 10) * 0.05,
          angle: -0.4 + ((i * 31) % 8) * 0.1
        });
      }
      return leaves;
    }

    getNavSlots() {
      const net = this.game.network;
      if (!net) return [];
      const slots = net.chambers.map((_, i) => ({ type: 'CHAMBER', index: i }));
      if (net.hasCentralValve) slots.push({ type: 'CENTRAL' });
      if (net.hasEmergencyValve) slots.push({ type: 'EMERGENCY' });
      return slots;
    }

    getCurrentNavSlot() {
      const slots = this.getNavSlots();
      if (!slots.length) return null;
      const idx = Math.max(0, Math.min(slots.length - 1, this.focusSlotIndex));
      return slots[idx];
    }

    moveNavSlot(delta) {
      const slots = this.getNavSlots();
      if (!slots.length) return;
      this.focusSlotIndex = (this.focusSlotIndex + delta + slots.length) % slots.length;
      const slot = slots[this.focusSlotIndex];
      if (slot.type === 'CHAMBER') {
        this.game.selectedChamberIndex = slot.index;
      }
    }

    _canvasCoords(evt) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.logicalWidth / Math.max(1, rect.width);
      const scaleY = this.logicalHeight / Math.max(1, rect.height);
      return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY
      };
    }

    _selectChamber(idx) {
      this.game.selectedChamberIndex = idx;
      this.focusSlotIndex = idx;
    }

    handlePointerMove(evt) {
      if (this.game.status !== 'PLAYING') {
        this.draggingChamber = null;
        this.hoverId = null;
        this.canvas.style.cursor = 'default';
        return;
      }
      const pt = this._canvasCoords(evt);
      if (this.draggingChamber !== null) {
        const dy = this.dragStartY - pt.y;
        const stepDelta = Math.round(dy / 22);
        this.game.setChamberValve(this.draggingChamber, this.dragStartValve + stepDelta);
        return;
      }

      let found = null;
      for (let i = this.hitRegions.length - 1; i >= 0; i--) {
        const r = this.hitRegions[i];
        if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
          found = r.id;
          break;
        }
      }
      this.hoverId = found;
      this.canvas.style.cursor = found ? 'pointer' : 'default';
    }

    handlePointerDown(evt) {
      if (this.game.status !== 'PLAYING') {
        this.draggingChamber = null;
        return;
      }
      const pt = this._canvasCoords(evt);
      for (let i = this.hitRegions.length - 1; i >= 0; i--) {
        const r = this.hitRegions[i];
        if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
          if (r.type === 'VALVE_WHEEL') {
            const ch = this.game.network && this.game.network.chambers[r.chamberIndex];
            if (!ch) return;
            this.draggingChamber = r.chamberIndex;
            this.dragStartY = pt.y;
            this.dragStartValve = ch.valveLevel;
            this._selectChamber(r.chamberIndex);
            return;
          }
          r.onClick();
          return;
        }
      }
    }

    handlePointerUp() {
      this.draggingChamber = null;
    }

    _getLayoutMetrics(W, H) {
      const isCompact = W < 760;
      const net = this.game.network;
      const hasDock = Boolean(net && (net.hasCentralValve || net.hasEmergencyValve || net.hasBarriers));
      const aqueductH = isCompact ? 62 : 106;
      const aqueductTopY = H - aqueductH;

      let dockH = 0;
      let dockRows = 0;
      if (hasDock) {
        if (isCompact) {
          const hasRow1 = net.hasCentralValve;
          const hasRow2 = net.hasBarriers || net.hasEmergencyValve;
          dockRows = (hasRow1 ? 1 : 0) + (hasRow2 ? 1 : 0);
          dockH = dockRows === 2 ? 84 : 46;
        } else {
          dockRows = 1;
          dockH = 52;
        }
      }
      const dockY = hasDock ? aqueductTopY - (isCompact ? 6 : 12) - dockH : aqueductTopY;
      const stageBottomY = hasDock
        ? dockY - (isCompact ? 8 : 10)
        : aqueductTopY - (isCompact ? 8 : 12);

      return {
        isCompact,
        aqueductH,
        aqueductTopY,
        hasDock,
        dockH,
        dockRows,
        dockY,
        stageBottomY
      };
    }

    render(timeSec) {
      const ctx = this.ctx;
      const W = this.logicalWidth;
      const H = this.logicalHeight;
      this.hitRegions = [];

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      this._drawConservatoryBackground(ctx, W, H, timeSec);

      if (!this.game.network || !this.game.tide || !this.game.contamination) {
        this._drawIdleShowcase(ctx, W, H, timeSec);
        ctx.restore();
        return;
      }

      const metrics = this._getLayoutMetrics(W, H);
      this._drawTideAqueduct(ctx, W, H, timeSec, metrics);
      this._drawCopperPipes(ctx, W, H, timeSec, metrics);
      this._drawChambers(ctx, W, H, timeSec, metrics);
      this._drawSpores(ctx);
      this._drawManifoldDock(ctx, W, H, metrics);

      if (this.game.status === 'VICTORY' && this.game.grandVictoryParticles.length > 0) {
        this._drawGrandVictoryEffects(ctx, W, H, timeSec);
      }
      ctx.restore();
    }

    _drawConservatoryBackground(ctx, W, H, t) {
      const p = this.palette;
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, p.bgTop);
      grad.addColorStop(0.65, p.bgMid);
      grad.addColorStop(1, p.bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Sunbeam shafts through glass roof
      ctx.save();
      const beamCount = W < 700 ? 2 : 4;
      const beamStep = W / beamCount;
      for (let i = 0; i < beamCount; i++) {
        const sway = this.reducedMotion ? 0 : Math.sin(t * 0.25 + i) * 10;
        const bx = beamStep * 0.22 + i * beamStep + sway;
        const beam = ctx.createLinearGradient(bx, 0, bx + 110, H * 0.78);
        beam.addColorStop(0, p.beamTop);
        beam.addColorStop(1, p.beamBot);
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 120, 0);
        ctx.lineTo(bx + 240, H * 0.8);
        ctx.lineTo(bx + 40, H * 0.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Victorian greenhouse glass mullion ribs & arches
      ctx.save();
      ctx.strokeStyle = p.mullionStroke;
      ctx.lineWidth = 2;
      const paneCount = W < 700 ? 3 : 6;
      const paneW = W / paneCount;
      const archY = Math.min(95, H * 0.16);
      for (let i = 0; i <= paneCount; i++) {
        const px = i * paneW;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, H * 0.84);
        ctx.stroke();
        if (i < paneCount) {
          ctx.beginPath();
          ctx.arc(px + paneW / 2, archY, paneW / 2, Math.PI, 0);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Distant greenhouse foliage silhouettes
      ctx.save();
      ctx.fillStyle = p.foliageFill;
      for (const leaf of this.bgLeaves) {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle);
        ctx.scale(leaf.scale, leaf.scale);
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawIdleShowcase(ctx, W, H, t) {
      // Gentle decorative water wave when menu is open
      ctx.save();
      ctx.fillStyle = 'rgba(91, 154, 169, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) {
        const waveY = this.reducedMotion ? 0 : Math.sin(x * 0.015 + t * 1.4) * 7;
        const y = H - 85 + waveY;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawTideAqueduct(ctx, W, H, t, metrics) {
      const tide = this.game.tide.getState();
      const topY = metrics ? metrics.aqueductTopY : H - 106;
      const isCompact = metrics ? metrics.isCompact : false;

      // Glass channel border
      ctx.save();
      ctx.fillStyle = 'rgba(10, 24, 28, 0.85)';
      ctx.fillRect(0, topY, W, H - topY);

      ctx.strokeStyle = tide.warning ? COLORS.amber : COLORS.copper;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(W, topY);
      ctx.stroke();

      // Animated water waves (calm flat water in Reduced Motion)
      const waveColor = this.colorblindMode
        ? tide.phase === 'EBB'
          ? 'rgba(86, 180, 233, 0.44)'
          : 'rgba(230, 159, 0, 0.38)'
        : tide.phase === 'EBB'
        ? 'rgba(91, 154, 169, 0.42)'
        : 'rgba(224, 164, 75, 0.34)';
      const deepColor = this.colorblindMode
        ? tide.phase === 'EBB'
          ? 'rgba(42, 118, 168, 0.56)'
          : 'rgba(180, 118, 12, 0.44)'
        : tide.phase === 'EBB'
        ? 'rgba(45, 108, 128, 0.55)'
        : 'rgba(168, 110, 48, 0.42)';

      const waveOffset = this.reducedMotion ? 0 : this.game.tide.waveOffset;
      const drawWave = (amp, freq, yOff, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 18) {
          const y =
            topY +
            yOff +
            (this.reducedMotion ? 0 : Math.sin(x * freq - waveOffset * 0.03) * amp);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      };

      drawWave(isCompact ? 4 : 6, 0.018, isCompact ? 16 : 22, waveColor);
      drawWave(isCompact ? 3 : 4, 0.028, isCompact ? 28 : 36, deepColor);

      // Directional current chevrons
      ctx.fillStyle = 'rgba(244, 239, 230, 0.45)';
      ctx.font = isCompact ? 'bold 12px Consolas, monospace' : 'bold 15px Consolas, monospace';
      ctx.textAlign = 'center';
      const arrowChar = tide.direction < 0 ? '◀' : '▶';
      const chevronSpacing = isCompact ? 110 : 140;
      const shift = this.reducedMotion
        ? chevronSpacing * 0.5
        : ((waveOffset * 0.7) % chevronSpacing + chevronSpacing) % chevronSpacing;
      for (let x = -70 + shift; x < W + 70; x += chevronSpacing) {
        ctx.fillText(`${arrowChar} ${arrowChar}`, x, topY + (isCompact ? 51 : 62));
      }

      // Aqueduct phase banner & countdown bar (always dark glass channel for crisp water contrast)
      const barW = Math.min(320, W - 28);
      const barX = W / 2 - barW / 2;
      const barY = topY + (isCompact ? 9 : 14);
      const barH = isCompact ? 26 : 30;
      const progress = 1 - Math.max(0, tide.phaseTimer) / Math.max(1, tide.phaseDuration);

      roundRect(ctx, barX - 8, barY - 4, barW + 16, barH, 8);
      ctx.fillStyle = 'rgba(12, 24, 18, 0.88)';
      ctx.fill();
      ctx.strokeStyle = tide.warning ? COLORS.amber : 'rgba(167, 211, 222, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#f4efe6';
      ctx.font = isCompact ? 'bold 11px Segoe UI, sans-serif' : 'bold 12px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      const label =
        tide.phase === 'EBB' ? '◀ EBB CURRENT (LEFT)' : 'FLOOD CURRENT (RIGHT) ▶';
      ctx.fillText(label, barX + 4, barY + 11);

      ctx.textAlign = 'right';
      ctx.fillStyle = tide.warning ? COLORS.amber : '#a7d3de';
      ctx.fillText(
        tide.warning ? `SHIFT IN ${tide.phaseTimer.toFixed(1)}s!` : `${tide.phaseTimer.toFixed(1)}s`,
        barX + barW - 4,
        barY + 11
      );

      // Progress track
      const trackY = barY + (isCompact ? 16 : 18);
      ctx.fillStyle = 'rgba(244, 239, 230, 0.16)';
      ctx.fillRect(barX + 4, trackY, barW - 8, 4);
      ctx.fillStyle = tide.phase === 'EBB' ? COLORS.glassBright : COLORS.amber;
      ctx.fillRect(barX + 4, trackY, (barW - 8) * progress, 4);

      this.briefingRegions.aqueduct = {
        x: barX - 10,
        y: barY - 6,
        w: barW + 20,
        h: barH + 4
      };

      // Flash overlay on tide reversal (suppressed in Reduced Motion)
      if (tide.transitionFlash > 0 && !this.reducedMotion) {
        ctx.fillStyle = `rgba(167, 211, 222, ${tide.transitionFlash * 0.25})`;
        ctx.fillRect(0, topY, W, H - topY);
      }
      ctx.restore();
    }

    _computeChamberLayout(W, H, metrics) {
      const chambers = this.game.network.chambers;
      const count = chambers.length;
      const m = metrics || this._getLayoutMetrics(W, H || this.logicalHeight);

      if (m.isCompact) {
        const topY = 8;
        const availH = Math.max(190, m.stageBottomY - topY);
        const rects = [];

        if (count === 1) {
          const cardW = Math.min(350, W - 24);
          const cardH = Math.min(380, availH);
          const x = (W - cardW) / 2;
          const y = topY + Math.max(0, (availH - cardH) / 2);
          rects.push({ x, y, w: cardW, h: cardH });
        } else if (count === 2) {
          const margin = 10;
          const gap = 10;
          const cardW = (W - margin * 2 - gap) / 2;
          const cardH = Math.min(370, availH);
          const y = topY + Math.max(0, (availH - cardH) / 2);
          for (let i = 0; i < 2; i++) {
            rects.push({ x: margin + i * (cardW + gap), y, w: cardW, h: cardH });
          }
        } else {
          const margin = 10;
          const gapX = 10;
          const gapY = 12;
          const cols = 2;
          const rows = Math.ceil(count / cols);
          const cardW = (W - margin * 2 - gapX) / cols;
          const cardH = Math.floor((availH - (rows - 1) * gapY) / rows);

          for (let i = 0; i < count; i++) {
            const row = Math.floor(i / cols);
            const col = i % cols;
            let x = margin + col * (cardW + gapX);
            if (count === 3 && row === 1) {
              x = (W - cardW) / 2;
            }
            const y = topY + row * (cardH + gapY);
            rects.push({ x, y, w: cardW, h: cardH });
          }
        }

        this.game.chamberBounds = rects;
        return rects;
      }

      let cardW = 290;
      let gap = 70;
      if (count === 1) {
        cardW = 330;
        gap = 0;
      } else if (count === 2) {
        cardW = 295;
        gap = 96;
      } else if (count === 3) {
        cardW = 256;
        gap = 54;
      } else if (count >= 4) {
        cardW = 224;
        gap = 26;
      }

      const totalW = count * cardW + (count - 1) * gap;
      const startX = (W - totalW) / 2;
      const y = 50;
      const h = 350;

      const rects = [];
      for (let i = 0; i < count; i++) {
        rects.push({ x: startX + i * (cardW + gap), y, w: cardW, h });
      }
      this.game.chamberBounds = rects;
      return rects;
    }

    _drawCopperPipes(ctx, W, H, t, metrics) {
      const net = this.game.network;
      if (!net.pipes.length) return;
      const rects = this._computeChamberLayout(W, H, metrics);

      ctx.save();
      for (const [aIdx, bIdx] of net.pipes) {
        const ra = rects[aIdx];
        const rb = rects[bIdx];
        if (!ra || !rb) continue;

        const sameRow = Math.abs(ra.y - rb.y) < 20;
        let dir = 0;
        if (net.centralMode !== 'ISOLATED') {
          if (net.centralMode === 'BIAS_LEFT') dir = -1;
          else if (net.centralMode === 'BIAS_RIGHT') dir = 1;
          else {
            const pa = net.chambers[aIdx].pressure;
            const pb = net.chambers[bIdx].pressure;
            dir = pb > pa + 1 ? -1 : pa > pb + 1 ? 1 : 0;
          }
        }

        if (sameRow) {
          const x1 = ra.x + ra.w - 4;
          const x2 = rb.x + 4;
          const pipeY = ra.y + ra.h * 0.52;

          ctx.strokeStyle = COLORS.copperDark;
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(x1, pipeY);
          ctx.lineTo(x2, pipeY);
          ctx.stroke();

          ctx.strokeStyle = COLORS.copper;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(x1, pipeY);
          ctx.lineTo(x2, pipeY);
          ctx.stroke();

          const midX = (x1 + x2) / 2;
          if (net.centralMode === 'ISOLATED') {
            ctx.fillStyle = COLORS.red;
            ctx.fillRect(midX - 4, pipeY - 9, 8, 18);
          } else if (dir !== 0) {
            const span = Math.max(8, x2 - x1 - 12);
            const pulseOffset = ((t * 40 * dir) % span + span) % span;
            ctx.fillStyle = COLORS.cream;
            ctx.font = 'bold 11px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(dir > 0 ? '▶' : '◀', x1 + 6 + pulseOffset, pipeY + 4);
          }
        } else {
          // Stepped orthogonal pipe connecting top row chamber to lower row chamber
          const sx = ra.x + ra.w / 2;
          const sy = ra.y + ra.h - 2;
          const ex = rb.x + rb.w / 2;
          const ey = rb.y + 2;
          const midY = (sy + ey) / 2;

          ctx.lineJoin = 'round';
          ctx.strokeStyle = COLORS.copperDark;
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, midY);
          ctx.lineTo(ex, midY);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          ctx.strokeStyle = COLORS.copper;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, midY);
          ctx.lineTo(ex, midY);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          const midX = (sx + ex) / 2;
          if (net.centralMode === 'ISOLATED') {
            ctx.fillStyle = COLORS.red;
            ctx.fillRect(midX - 4, midY - 8, 8, 16);
          } else if (dir !== 0) {
            const leftX = Math.min(sx, ex);
            const rightX = Math.max(sx, ex);
            const flowSign = ex >= sx ? dir : -dir;
            const span = Math.max(20, rightX - leftX);
            const pulseOffset = ((t * 48 * flowSign) % span + span) % span;
            ctx.fillStyle = COLORS.cream;
            ctx.font = 'bold 11px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(flowSign > 0 ? '▶' : '◀', leftX + pulseOffset, midY + 4);
          }
        }
      }
      ctx.restore();
    }

    _drawChambers(ctx, W, H, t, metrics) {
      const rects = this._computeChamberLayout(W, H, metrics);
      const chambers = this.game.network.chambers;
      const slot = this.getCurrentNavSlot();

      for (let i = 0; i < chambers.length; i++) {
        const ch = chambers[i];
        const r = rects[i];
        const isSelected = slot && slot.type === 'CHAMBER' && slot.index === i;
        if (r.h < 305) {
          this._drawCompactChamber(ctx, ch, r, i, isSelected, t);
        } else {
          this._drawSingleChamber(ctx, ch, r, i, isSelected, t);
        }
      }
    }

    _drawSingleChamber(ctx, ch, r, idx, isSelected, t) {
      const status = ch.getStatus();
      const cx = r.x + r.w / 2;

      ctx.save();

      // Containment Barrier outer aura if active
      if (ch.barrierActive && !ch.sterilized) {
        roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 18);
        ctx.fillStyle = 'rgba(91, 154, 169, 0.14)';
        ctx.fill();
        ctx.strokeStyle = COLORS.glassBright;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Main Chamber Frame
      const p = this.palette;
      roundRect(ctx, r.x, r.y, r.w, r.h, 14);
      ctx.fillStyle = p.chamberFill;
      ctx.fill();

      let borderColor = p.chamberBorder;
      if (status === 'HIGH_WARN' || status === 'CRITICAL') {
        const pulse = this.reducedMotion ? 0.85 : 0.5 + 0.5 * Math.sin(ch.warningPulse);
        borderColor = this.colorblindMode
          ? `rgba(255, 148, 77, ${0.65 + pulse * 0.35})`
          : `rgba(201, 74, 56, ${0.6 + pulse * 0.4})`;
      } else if (status === 'STERILIZED') {
        borderColor = this.colorblindMode ? '#009e73' : COLORS.sageLight;
      } else if (isSelected) {
        borderColor = COLORS.amber;
      }
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = isSelected ? 3 : 2;
      if (this.colorblindMode && (status === 'HIGH_WARN' || status === 'CRITICAL')) {
        ctx.setLineDash([8, 4]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Header row: Chamber label + specimen name + sequence badge
      const compactHeader = r.w < 220;
      ctx.fillStyle = p.chamberTitle;
      ctx.font = compactHeader ? 'bold 12px Segoe UI, sans-serif' : 'bold 13px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      const headerLabel = compactHeader ? `CH ${ch.label}` : `CHAMBER ${ch.label}`;
      ctx.fillText(headerLabel, r.x + 12, r.y + 20);

      ctx.textAlign = 'right';
      ctx.fillStyle = ch.sterilized ? p.rateSafe : p.chamberSub;
      ctx.font = compactHeader ? '10px Segoe UI, sans-serif' : '11px Segoe UI, sans-serif';
      ctx.fillText(ch.specimenName, r.x + r.w - 12, r.y + 20, Math.max(60, r.w - 86));

      const extraH = Math.max(0, r.h - 350);
      const gaugeY = r.y + 68 + Math.round(extraH * 0.12);
      const gaugeR = r.w >= 260 ? 42 : 38;

      // Analog Pressure Gauge
      this._drawGauge(ctx, ch, cx, gaugeY, gaugeR);

      // Net pressure rate & Safe Range pill
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px Consolas, monospace';
      const rateSign = ch.netRate >= 0 ? '+' : '';
      const rateColor = this.colorblindMode
        ? status === 'HIGH_WARN'
          ? p.rateWarn
          : status === 'SAFE'
          ? p.rateSafe
          : p.rateInfo
        : status === 'HIGH_WARN'
        ? p.rateWarn
        : status === 'SAFE'
        ? p.rateSafe
        : p.rateInfo;
      const statusTag = this.colorblindMode
        ? status === 'HIGH_WARN' || status === 'CRITICAL'
          ? '▲ '
          : status === 'SAFE'
          ? '✓ '
          : ''
        : '';
      ctx.fillStyle = rateColor;
      ctx.fillText(
        `${statusTag}${Math.round(ch.pressure)} kPa (${rateSign}${ch.netRate.toFixed(1)}/s)`,
        cx,
        gaugeY + 46
      );

      ctx.fillStyle = p.safeSub;
      ctx.font = '10px Segoe UI, sans-serif';
      ctx.fillText(`Safe: ${ch.safeMin}–${ch.safeMax} kPa`, cx, gaugeY + 60);

      // Glass Autoclave Cylinder (Pressed Flora Tray)
      const cylX = r.x + 16;
      const cylY = gaugeY + 68;
      const cylW = r.w - 32;
      const cylH = 104 + Math.round(extraH * 0.45);

      // Copper end-caps
      ctx.fillStyle = COLORS.copperDark;
      roundRect(ctx, cylX - 3, cylY - 4, cylW + 6, 8, 3);
      ctx.fill();
      roundRect(ctx, cylX - 3, cylY + cylH - 4, cylW + 6, 8, 3);
      ctx.fill();

      // Glass interior
      roundRect(ctx, cylX, cylY + 3, cylW, cylH - 6, 8);
      ctx.fillStyle = ch.sterilized
        ? p.cylDone
        : status === 'SAFE'
        ? p.cylSafe
        : p.cylIdle;
      ctx.fill();
      ctx.strokeStyle = p.cylStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sterilization fluid/glow fill
      if (ch.sterilization > 0) {
        const fillW = (cylW - 4) * ch.sterilization;
        ctx.save();
        roundRect(ctx, cylX + 2, cylY + 5, cylW - 4, cylH - 10, 6);
        ctx.clip();
        ctx.fillStyle = ch.sterilized
          ? 'rgba(127, 163, 133, 0.34)'
          : 'rgba(224, 164, 75, 0.22)';
        ctx.fillRect(cylX + 2, cylY + 5, fillW, cylH - 10);
        ctx.restore();
      }

      // Draw Pressed Botanical Specimen
      this._drawSpecimen(ctx, ch.specimenType, cx, cylY + cylH / 2, ch.sterilized);

      // Specular glass highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cylX + 10, cylY + 12);
      ctx.lineTo(cylX + 10, cylY + cylH - 12);
      ctx.stroke();

      // Status / Sequence / Exposed Badges inside Cylinder
      if (!ch.sealed) {
        roundRect(ctx, cx - 56, cylY + 10, 112, 22, 6);
        ctx.fillStyle = 'rgba(201, 74, 56, 0.9)';
        ctx.fill();
        ctx.fillStyle = COLORS.cream;
        ctx.font = 'bold 10px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('EXPOSED! SEAL (E)', cx, cylY + 25);
      } else if (ch.sequenceBlocked) {
        roundRect(ctx, cx - 64, cylY + 10, 128, 20, 6);
        ctx.fillStyle = 'rgba(224, 164, 75, 0.85)';
        ctx.fill();
        ctx.fillStyle = '#13281b';
        ctx.font = 'bold 10px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`AWAITING STAGE ${ch.sequenceOrder - 1}`, cx, cylY + 24);
      }

      if (ch.sterilized) {
        roundRect(ctx, cx - 52, cylY + cylH - 30, 104, 21, 6);
        ctx.fillStyle = COLORS.botanicalGreen;
        ctx.fill();
        ctx.strokeStyle = COLORS.sageLight;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = p.btnText;
        ctx.font = 'bold 10px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STERILIZED ✓', cx, cylY + cylH - 16);
      } else {
        // Sterilization progress bar
        const pBarW = cylW - 24;
        const pBarX = cylX + 12;
        const pBarY = cylY + cylH - 16;
        ctx.fillStyle = 'rgba(13, 28, 19, 0.78)';
        ctx.fillRect(pBarX, pBarY, pBarW, 7);
        ctx.fillStyle = ch.isInSafeRange() && ch.sealed && !ch.sequenceBlocked ? COLORS.sageLight : COLORS.amber;
        ctx.fillRect(pBarX, pBarY, pBarW * ch.sterilization, 7);

        ctx.fillStyle = p.chamberTitle;
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(ch.sterilization * 100)}%`, cylX + cylW - 8, cylY + cylH - 22);
      }

      // Click cylinder to select or seal if exposed
      this.hitRegions.push({
        id: `cyl-${idx}`,
        type: 'CYLINDER',
        x: cylX,
        y: cylY,
        w: cylW,
        h: cylH,
        onClick: () => {
          this.game.selectedChamberIndex = idx;
          this.focusSlotIndex = idx;
          if (!ch.sealed) this.game.sealChamber(idx);
        }
      });

      // Steam particles rising from cylinder top (omitted in Reduced Motion)
      if (!this.reducedMotion) {
        for (const p of ch.steamParticles) {
          ctx.fillStyle = `rgba(244, 239, 230, ${Math.max(0, p.life / p.maxLife) * 0.55})`;
          ctx.beginPath();
          ctx.arc(cx + p.dx, cylY + p.dy, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // VALVE CONTROL DECK
      const deckY = cylY + cylH + 10;
      const btnSize = r.w < 220 ? 38 : 36;
      const deckPad = r.w < 220 ? 14 : 18;

      // [-] Button
      const minusX = r.x + deckPad;
      this._drawButton(
        ctx,
        `minus-${idx}`,
        minusX,
        deckY + 6,
        btnSize,
        btnSize,
        '−',
        ch.valveLevel <= -2,
        COLORS.glassBlue,
        () => {
          this.game.selectedChamberIndex = idx;
          this.focusSlotIndex = idx;
          this.game.adjustChamberValve(idx, -1);
        }
      );

      // Rotary Copper Valve Wheel
      this._drawValveWheel(ctx, ch, cx, deckY + 24, 21, idx);

      // [+] Button
      const plusX = r.x + r.w - deckPad - btnSize;
      this._drawButton(
        ctx,
        `plus-${idx}`,
        plusX,
        deckY + 6,
        btnSize,
        btnSize,
        '+',
        ch.valveLevel >= 2,
        COLORS.copper,
        () => {
          this.game.selectedChamberIndex = idx;
          this.focusSlotIndex = idx;
          this.game.adjustChamberValve(idx, 1);
        }
      );

      // Valve setting label
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px Consolas, monospace';
      const valveNames = { '-2': 'VENT -2', '-1': 'BLEED -1', '0': 'HOLD 0', '1': 'FEED +1', '2': 'SURGE +2' };
      ctx.fillStyle = ch.valveLevel > 0 ? COLORS.amber : ch.valveLevel < 0 ? COLORS.glassBright : COLORS.creamDark;
      ctx.fillText(valveNames[String(ch.valveLevel)], cx, deckY + 58);

      // Bottom action buttons: Vent / Seal + Optional Barrier
      const actionY = Math.min(r.y + r.h - 36, deckY + 66);
      const actionH = r.w < 220 ? 30 : 26;
      const hasBarrier = this.game.network.hasBarriers;
      const actionW = hasBarrier ? (r.w - 38) / 2 : r.w - 32;

      if (!ch.sealed) {
        this._drawButton(
          ctx,
          `seal-${idx}`,
          r.x + 16,
          actionY,
          actionW,
          actionH,
          'Seal (E)',
          false,
          COLORS.amber,
          () => {
            this._selectChamber(idx);
            this.game.sealChamber(idx);
          },
          11
        );
      } else {
        const ventLabel = ch.ventCooldown > 0 ? `Vent ${ch.ventCooldown.toFixed(1)}s` : 'Vent (E)';
        this._drawButton(
          ctx,
          `vent-${idx}`,
          r.x + 16,
          actionY,
          actionW,
          actionH,
          ventLabel,
          ch.ventCooldown > 0,
          COLORS.glassBlue,
          () => {
            this._selectChamber(idx);
            this.game.ventChamber(idx);
          },
          11
        );
      }

      if (hasBarrier) {
        const barLabel = ch.barrierActive ? 'Shield ON' : 'Shield OFF';
        this._drawButton(
          ctx,
          `barrier-${idx}`,
          r.x + 16 + actionW + 6,
          actionY,
          actionW,
          actionH,
          barLabel,
          ch.sterilized,
          ch.barrierActive ? COLORS.sageGreen : p.dockBtnOff,
          () => {
            this._selectChamber(idx);
            this.game.toggleBarrier(idx);
          },
          11
        );
      }

      if (idx === 0) {
        this.briefingRegions.gauge = {
          x: cx - gaugeR - 14,
          y: gaugeY - gaugeR - 8,
          w: (gaugeR + 14) * 2 + 24,
          h: gaugeR * 2 + 46
        };
        // Center gauge box symmetrically around cx
        this.briefingRegions.gauge.x = cx - this.briefingRegions.gauge.w / 2;
        this.briefingRegions.cylinder = {
          x: cylX - 6,
          y: cylY - 6,
          w: cylW + 12,
          h: cylH + 12
        };
        this.briefingRegions.valveDeck = {
          x: r.x + 8,
          y: deckY,
          w: r.w - 16,
          h: actionY + actionH - deckY + 6
        };
      }

      if (idx === 1) {
        this.briefingRegions.chamberTwo = {
          x: r.x - 4,
          y: r.y - 4,
          w: r.w + 8,
          h: r.h + 8
        };
      }

      ctx.restore();
    }

    _drawCompactChamber(ctx, ch, r, idx, isSelected, t) {
      const status = ch.getStatus();
      const cx = r.x + r.w / 2;

      ctx.save();

      // Containment Barrier outer aura if active
      if (ch.barrierActive && !ch.sterilized) {
        roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 15);
        ctx.fillStyle = 'rgba(91, 154, 169, 0.14)';
        ctx.fill();
        ctx.strokeStyle = COLORS.glassBright;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Main Chamber Frame
      const p = this.palette;
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fillStyle = p.chamberFill;
      ctx.fill();

      let borderColor = p.chamberBorder;
      if (status === 'HIGH_WARN' || status === 'CRITICAL') {
        const pulse = this.reducedMotion ? 0.85 : 0.5 + 0.5 * Math.sin(ch.warningPulse);
        borderColor = this.colorblindMode
          ? `rgba(255, 148, 77, ${0.65 + pulse * 0.35})`
          : `rgba(201, 74, 56, ${0.6 + pulse * 0.4})`;
      } else if (status === 'STERILIZED') {
        borderColor = this.colorblindMode ? '#009e73' : COLORS.sageLight;
      } else if (isSelected) {
        borderColor = COLORS.amber;
      }
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = isSelected ? 2.5 : 1.75;
      if (this.colorblindMode && (status === 'HIGH_WARN' || status === 'CRITICAL')) {
        ctx.setLineDash([7, 3]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Header row
      ctx.fillStyle = p.chamberTitle;
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`CH ${ch.label}`, r.x + 10, r.y + 17);

      ctx.textAlign = 'right';
      ctx.fillStyle = ch.sterilized ? p.rateSafe : p.chamberSub;
      ctx.font = '10px Segoe UI, sans-serif';
      ctx.fillText(ch.specimenName, r.x + r.w - 10, r.y + 17, Math.max(55, r.w - 66));

      // Upper split: Left = Gauge + Pressure, Right = Glass Cylinder
      const upperY = r.y + 24;
      const deckHeight = 82;
      const upperH = Math.max(76, r.h - 24 - deckHeight);

      const leftCx = r.x + r.w * 0.26;
      const gaugeR = Math.min(27, Math.max(21, Math.floor(upperH * 0.28)));
      const gaugeCy = upperY + gaugeR + 4;

      this._drawGauge(ctx, ch, leftCx, gaugeCy, gaugeR);

      ctx.textAlign = 'center';
      ctx.font = 'bold 10.5px Consolas, monospace';
      const rateSign = ch.netRate >= 0 ? '+' : '';
      const rateColor = this.colorblindMode
        ? status === 'HIGH_WARN'
          ? p.rateWarn
          : status === 'SAFE'
          ? p.rateSafe
          : p.rateInfo
        : status === 'HIGH_WARN'
        ? p.rateWarn
        : status === 'SAFE'
        ? p.rateSafe
        : p.rateInfo;
      const statusTag = this.colorblindMode
        ? status === 'HIGH_WARN' || status === 'CRITICAL'
          ? '▲ '
          : status === 'SAFE'
          ? '✓ '
          : ''
        : '';
      ctx.fillStyle = rateColor;
      ctx.fillText(
        `${statusTag}${Math.round(ch.pressure)} (${rateSign}${ch.netRate.toFixed(1)})`,
        leftCx,
        gaugeCy + gaugeR + 14,
        r.w * 0.46
      );

      ctx.fillStyle = p.safeSub;
      ctx.font = '9.5px Segoe UI, sans-serif';
      ctx.fillText(`Safe ${ch.safeMin}–${ch.safeMax}`, leftCx, gaugeCy + gaugeR + 26, r.w * 0.46);

      // Right: Compact Glass Autoclave Cylinder
      const cylX = r.x + Math.round(r.w * 0.5);
      const cylY = upperY + 2;
      const cylW = r.x + r.w - 10 - cylX;
      const cylH = Math.min(92, Math.max(66, upperH - 8));
      const cylCx = cylX + cylW / 2;
      const cylCy = cylY + cylH / 2;

      ctx.fillStyle = COLORS.copperDark;
      roundRect(ctx, cylX - 2, cylY - 3, cylW + 4, 6, 2);
      ctx.fill();
      roundRect(ctx, cylX - 2, cylY + cylH - 3, cylW + 4, 6, 2);
      ctx.fill();

      roundRect(ctx, cylX, cylY + 2, cylW, cylH - 4, 7);
      ctx.fillStyle = ch.sterilized
        ? p.cylDone
        : status === 'SAFE'
        ? p.cylSafe
        : p.cylIdle;
      ctx.fill();
      ctx.strokeStyle = p.cylStroke;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      if (ch.sterilization > 0) {
        const fillW = (cylW - 4) * ch.sterilization;
        ctx.save();
        roundRect(ctx, cylX + 2, cylY + 4, cylW - 4, cylH - 8, 5);
        ctx.clip();
        ctx.fillStyle = ch.sterilized
          ? 'rgba(127, 163, 133, 0.34)'
          : 'rgba(224, 164, 75, 0.22)';
        ctx.fillRect(cylX + 2, cylY + 4, fillW, cylH - 8);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cylCx, cylCy - 2);
      ctx.scale(0.74, 0.74);
      this._drawSpecimen(ctx, ch.specimenType, 0, 0, ch.sterilized);
      ctx.restore();

      if (!ch.sealed) {
        const bw = Math.min(cylW - 6, 84);
        roundRect(ctx, cylCx - bw / 2, cylY + 6, bw, 18, 5);
        ctx.fillStyle = 'rgba(201, 74, 56, 0.92)';
        ctx.fill();
        ctx.fillStyle = COLORS.cream;
        ctx.font = 'bold 9px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('EXPOSED! SEAL', cylCx, cylY + 18, bw - 4);
      } else if (ch.sequenceBlocked) {
        const bw = Math.min(cylW - 6, 86);
        roundRect(ctx, cylCx - bw / 2, cylY + 6, bw, 18, 5);
        ctx.fillStyle = 'rgba(224, 164, 75, 0.88)';
        ctx.fill();
        ctx.fillStyle = '#13281b';
        ctx.font = 'bold 9px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`WAIT STG ${ch.sequenceOrder - 1}`, cylCx, cylY + 18, bw - 4);
      }

      if (ch.sterilized) {
        const bw = Math.min(cylW - 6, 84);
        roundRect(ctx, cylCx - bw / 2, cylY + cylH - 24, bw, 18, 5);
        ctx.fillStyle = COLORS.botanicalGreen;
        ctx.fill();
        ctx.strokeStyle = COLORS.sageLight;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = p.btnText;
        ctx.font = 'bold 9px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STERILIZED ✓', cylCx, cylY + cylH - 12, bw - 4);
      } else {
        const pBarW = cylW - 14;
        const pBarX = cylX + 7;
        const pBarY = cylY + cylH - 12;
        ctx.fillStyle = 'rgba(13, 28, 19, 0.78)';
        ctx.fillRect(pBarX, pBarY, pBarW, 6);
        ctx.fillStyle =
          ch.isInSafeRange() && ch.sealed && !ch.sequenceBlocked ? COLORS.sageLight : COLORS.amber;
        ctx.fillRect(pBarX, pBarY, pBarW * ch.sterilization, 6);

        ctx.fillStyle = p.chamberTitle;
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(ch.sterilization * 100)}%`, cylX + cylW - 6, cylY + cylH - 16);
      }

      this.hitRegions.push({
        id: `cyl-${idx}`,
        type: 'CYLINDER',
        x: cylX,
        y: cylY,
        w: cylW,
        h: cylH,
        onClick: () => {
          this.game.selectedChamberIndex = idx;
          this.focusSlotIndex = idx;
          if (!ch.sealed) this.game.sealChamber(idx);
        }
      });

      if (!this.reducedMotion) {
        for (const p of ch.steamParticles) {
          ctx.fillStyle = `rgba(244, 239, 230, ${Math.max(0, p.life / p.maxLife) * 0.5})`;
          ctx.beginPath();
          ctx.arc(cylCx + p.dx * 0.65, cylY + p.dy * 0.7, p.r * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Lower Valve Control Deck
      const deckY = r.y + r.h - 78;
      const btnW = 36;
      const btnH = 32;

      this._drawButton(
        ctx,
        `minus-${idx}`,
        r.x + 10,
        deckY,
        btnW,
        btnH,
        '−',
        ch.valveLevel <= -2,
        COLORS.glassBlue,
        () => {
          this.game.selectedChamberIndex = idx;
          this.focusSlotIndex = idx;
          this.game.adjustChamberValve(idx, -1);
        }
      );

      this._drawValveWheel(ctx, ch, cx, deckY + 16, 16, idx);

      this._drawButton(
        ctx,
        `plus-${idx}`,
        r.x + r.w - 10 - btnW,
        deckY,
        btnW,
        btnH,
        '+',
        ch.valveLevel >= 2,
        COLORS.copper,
        () => {
          this.game.selectedChamberIndex = idx;
          this.focusSlotIndex = idx;
          this.game.adjustChamberValve(idx, 1);
        }
      );

      ctx.textAlign = 'center';
      ctx.font = 'bold 10px Consolas, monospace';
      const valveNames = { '-2': 'VENT -2', '-1': 'BLEED -1', '0': 'HOLD 0', '1': 'FEED +1', '2': 'SURGE +2' };
      ctx.fillStyle = ch.valveLevel > 0 ? COLORS.amber : ch.valveLevel < 0 ? COLORS.glassBright : COLORS.creamDark;
      ctx.fillText(valveNames[String(ch.valveLevel)], cx, deckY + 42);

      // Action buttons
      const actionY = r.y + r.h - 33;
      const actionH = 26;
      const hasBarrier = this.game.network.hasBarriers;
      const actionW = hasBarrier ? (r.w - 26) / 2 : r.w - 20;

      if (!ch.sealed) {
        this._drawButton(
          ctx,
          `seal-${idx}`,
          r.x + 10,
          actionY,
          actionW,
          actionH,
          'Seal',
          false,
          COLORS.amber,
          () => {
            this._selectChamber(idx);
            this.game.sealChamber(idx);
          },
          10.5
        );
      } else {
        const ventLabel = ch.ventCooldown > 0 ? `${ch.ventCooldown.toFixed(1)}s` : 'Vent';
        this._drawButton(
          ctx,
          `vent-${idx}`,
          r.x + 10,
          actionY,
          actionW,
          actionH,
          ventLabel,
          ch.ventCooldown > 0,
          COLORS.glassBlue,
          () => {
            this._selectChamber(idx);
            this.game.ventChamber(idx);
          },
          10.5
        );
      }

      if (hasBarrier) {
        const barLabel = ch.barrierActive ? 'Shield ON' : 'Shield';
        this._drawButton(
          ctx,
          `barrier-${idx}`,
          r.x + 10 + actionW + 6,
          actionY,
          actionW,
          actionH,
          barLabel,
          ch.sterilized,
          ch.barrierActive ? COLORS.sageGreen : p.dockBtnOff,
          () => {
            this._selectChamber(idx);
            this.game.toggleBarrier(idx);
          },
          10.5
        );
      }

      if (idx === 0) {
        this.briefingRegions.gauge = {
          x: r.x + 4,
          y: upperY - 2,
          w: r.w * 0.46,
          h: gaugeR * 2 + 42
        };
        this.briefingRegions.cylinder = {
          x: cylX - 4,
          y: cylY - 4,
          w: cylW + 8,
          h: cylH + 8
        };
        this.briefingRegions.valveDeck = {
          x: r.x + 6,
          y: deckY - 4,
          w: r.w - 12,
          h: actionY + actionH - deckY + 8
        };
      }

      if (idx === 1) {
        this.briefingRegions.chamberTwo = {
          x: r.x - 4,
          y: r.y - 4,
          w: r.w + 8,
          h: r.h + 8
        };
      }

      ctx.restore();
    }

    _drawGauge(ctx, ch, cx, cy, radius) {
      const maxScale = 150;
      const startAngle = Math.PI * 0.78;
      const sweep = Math.PI * 1.44;

      const angleFor = (val) => startAngle + (Math.max(0, Math.min(maxScale, val)) / maxScale) * sweep;

      ctx.save();
      // Copper outer ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.copperDark;
      ctx.fill();

      // Cream dial face (always light cream dial for gauge readability)
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#f4efe6';
      ctx.fill();

      // Zone arcs (colorblind-safe Okabe-Ito palette + distinct markers when enabled)
      const drawZone = (v0, v1, color) => {
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 6, angleFor(v0), angleFor(v1));
        ctx.strokeStyle = color;
        ctx.lineWidth = 7;
        ctx.stroke();
      };
      if (this.colorblindMode) {
        drawZone(0, ch.safeMin, '#56b4e9');
        drawZone(ch.safeMin, ch.safeMax, '#009e73');
        drawZone(ch.safeMax, ch.criticalMax, '#f0e442');
        drawZone(ch.criticalMax, maxScale, '#d55e00');

        // Crisp inner safe-band ring for instant visual contrast
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 11.5, angleFor(ch.safeMin), angleFor(ch.safeMax));
        ctx.strokeStyle = '#007a5a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Caution band radial hatch ticks
        ctx.strokeStyle = '#2b2408';
        ctx.lineWidth = 1.4;
        for (let v = ch.safeMax + 6; v < ch.criticalMax - 2; v += 9) {
          const a = angleFor(v);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (radius - 9.5), cy + Math.sin(a) * (radius - 9.5));
          ctx.lineTo(cx + Math.cos(a) * (radius - 2.5), cy + Math.sin(a) * (radius - 2.5));
          ctx.stroke();
        }

        // Bold protruding boundary ticks at safeMin, safeMax, and criticalMax
        const drawBoundaryTick = (val, tickColor) => {
          const a = angleFor(val);
          ctx.strokeStyle = '#13281b';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (radius - 13), cy + Math.sin(a) * (radius - 13));
          ctx.lineTo(cx + Math.cos(a) * (radius + 1), cy + Math.sin(a) * (radius + 1));
          ctx.stroke();

          ctx.strokeStyle = tickColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (radius - 12), cy + Math.sin(a) * (radius - 12));
          ctx.lineTo(cx + Math.cos(a) * (radius), cy + Math.sin(a) * (radius));
          ctx.stroke();
        };
        drawBoundaryTick(ch.safeMin, '#ffffff');
        drawBoundaryTick(ch.safeMax, '#ffffff');
        drawBoundaryTick(ch.criticalMax, '#ff4d00');

        // Zone callout glyphs ('OK' inside safe arc, '!' in critical arc) on standard gauges
        if (radius >= 32) {
          const midSafe = angleFor((ch.safeMin + ch.safeMax) / 2);
          const midCrit = angleFor((ch.criticalMax + maxScale) / 2);
          ctx.font = 'bold 8px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0c4a35';
          ctx.fillText('OK', cx + Math.cos(midSafe) * (radius - 17), cy + Math.sin(midSafe) * (radius - 17));
          ctx.fillStyle = '#a83300';
          ctx.fillText('!', cx + Math.cos(midCrit) * (radius - 16), cy + Math.sin(midCrit) * (radius - 16));
        }
      } else {
        drawZone(0, ch.safeMin, COLORS.glassBlue);
        drawZone(ch.safeMin, ch.safeMax, COLORS.botanicalGreen);
        drawZone(ch.safeMax, ch.criticalMax, COLORS.amber);
        drawZone(ch.criticalMax, maxScale, COLORS.red);
      }

      // Tick marks
      ctx.strokeStyle = '#334237';
      ctx.lineWidth = 1.5;
      for (let v = 0; v <= maxScale; v += 30) {
        const a = angleFor(v);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (radius - 12), cy + Math.sin(a) * (radius - 12));
        ctx.lineTo(cx + Math.cos(a) * (radius - 2), cy + Math.sin(a) * (radius - 2));
        ctx.stroke();
      }

      // Needle
      const nAngle = angleFor(this.reducedMotion ? ch.pressure : ch.displayPressure);
      ctx.strokeStyle = ch.pressure > ch.safeMax ? (this.colorblindMode ? '#d55e00' : COLORS.red) : '#1d2d22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(nAngle) * (radius - 10), cy + Math.sin(nAngle) * (radius - 10));
      ctx.stroke();

      // Center brass pin
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.copper;
      ctx.fill();
      ctx.restore();
    }

    _drawValveWheel(ctx, ch, cx, cy, r, idx) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ch.valveAngle);

      ctx.strokeStyle = COLORS.copper;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 4; s++) {
        const a = (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }

      // Indicator spoke
      ctx.fillStyle = COLORS.amber;
      ctx.beginPath();
      ctx.arc(0, -r + 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = COLORS.cream;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this.hitRegions.push({
        id: `wheel-${idx}`,
        type: 'VALVE_WHEEL',
        chamberIndex: idx,
        x: cx - r - 4,
        y: cy - r - 4,
        w: (r + 4) * 2,
        h: (r + 4) * 2,
        onClick: () => {}
      });
    }

    _drawButton(ctx, id, x, y, w, h, label, disabled, bgColor, onClick, fontSize = 18) {
      const hovered = this.hoverId === id && !disabled;
      ctx.save();
      roundRect(ctx, x, y, w, h, 7);
      ctx.fillStyle = disabled ? 'rgba(60, 75, 65, 0.45)' : bgColor;
      ctx.fill();
      ctx.strokeStyle = hovered ? this.palette.btnText : 'rgba(244, 239, 230, 0.32)';
      ctx.lineWidth = hovered ? 2 : 1.2;
      ctx.stroke();

      ctx.fillStyle = disabled ? 'rgba(244, 239, 230, 0.55)' : this.palette.btnText;
      ctx.font = `bold ${fontSize}px Segoe UI, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
      ctx.restore();

      if (!disabled) {
        this.hitRegions.push({
          id,
          type: 'BUTTON',
          x,
          y,
          w,
          h,
          onClick
        });
      }
    }

    _drawSpecimen(ctx, type, cx, cy, sterilized) {
      ctx.save();
      ctx.translate(cx, cy);
      const leafColor = sterilized ? '#a9d6ae' : COLORS.sageGreen;
      const accentColor = sterilized ? '#f3cb78' : COLORS.copperBright;

      // Stem
      ctx.strokeStyle = '#6c8d6f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.quadraticCurveTo(3, 0, 0, -24);
      ctx.stroke();

      if (type === 'fern') {
        ctx.fillStyle = leafColor;
        for (let i = -3; i <= 3; i++) {
          const y = i * 6.5;
          const len = 24 - Math.abs(i) * 4;
          ctx.beginPath();
          ctx.ellipse(-len * 0.55, y, len * 0.5, 3.2, -0.35, 0, Math.PI * 2);
          ctx.ellipse(len * 0.55, y, len * 0.5, 3.2, 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (type === 'rose' || type === 'camellia') {
        ctx.fillStyle = leafColor;
        ctx.beginPath();
        ctx.ellipse(-12, 12, 9, 4.5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(12, 8, 9, 4.5, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = type === 'rose' ? '#d4746a' : '#e6a89c';
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 8, -10 + Math.sin(a) * 8, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(0, -10, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'lavender') {
        ctx.fillStyle = '#9b89c9';
        for (let i = 0; i < 6; i++) {
          const y = -22 + i * 5;
          ctx.beginPath();
          ctx.arc(-3.5, y, 3.2, 0, Math.PI * 2);
          ctx.arc(3.5, y + 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (type === 'ginkgo') {
        ctx.fillStyle = '#d8b75a';
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.arc(0, -12, 22, Math.PI * 1.15, Math.PI * 1.85);
        ctx.closePath();
        ctx.fill();
      } else if (type === 'orchid' || type === 'lotus') {
        ctx.fillStyle = type === 'lotus' ? '#f0e2d0' : '#c694d4';
        for (let p = -2; p <= 2; p++) {
          ctx.beginPath();
          ctx.ellipse(p * 6, -10 + Math.abs(p) * 2, 6, 14, p * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(0, -8, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'bamboo') {
        ctx.fillStyle = '#b9c96f';
        for (let seg = -2; seg <= 1; seg++) {
          ctx.fillRect(-3.5, seg * 11 - 4, 7, 9);
        }
        ctx.fillStyle = leafColor;
        ctx.beginPath();
        ctx.ellipse(-11, -12, 9, 3, -0.45, 0, Math.PI * 2);
        ctx.ellipse(11, -2, 9, 3, 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'hibiscus') {
        ctx.fillStyle = leafColor;
        ctx.beginPath();
        ctx.ellipse(-12, 14, 9, 4.5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(12, 10, 9, 4.5, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e05752';
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5 - Math.PI / 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 10, -8 + Math.sin(a) * 10, 7, 10, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f6d365';
        ctx.beginPath();
        ctx.arc(0, -8, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Eucalyptus
        ctx.fillStyle = '#7bb0a6';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(i % 2 === 0 ? -9 : 9, i * 8, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    renderSpecimenThumbnail(canvasEl, type, unlocked) {
      const size = 68;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = size * dpr;
      canvasEl.height = size * dpr;
      const ctx = canvasEl.getContext('2d');
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const p = this.palette;
      const bg = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size * 0.7);
      bg.addColorStop(0, unlocked ? p.thumbCenter : p.thumbLockCenter);
      bg.addColorStop(1, unlocked ? p.thumbEdge : p.thumbLockEdge);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      if (unlocked) {
        // Subtle copper capsule caps
        ctx.fillStyle = COLORS.copperDark;
        ctx.fillRect(8, 5, size - 16, 4);
        ctx.fillRect(8, size - 9, size - 16, 4);
        this._drawSpecimen(ctx, type, size / 2, size / 2, true);
      } else {
        ctx.globalAlpha = 0.22;
        this._drawSpecimen(ctx, type, size / 2, size / 2, false);
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.thumbQ;
        ctx.font = 'bold 20px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', size / 2, size / 2);
      }
      ctx.restore();
    }

    _drawSpores(ctx) {
      if (this.reducedMotion) return;
      const contam = this.game.contamination;
      ctx.save();
      for (const s of contam.spores) {
        const g = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, s.r * 2.2);
        g.addColorStop(0, `rgba(244, 210, 118, ${s.alpha})`);
        g.addColorStop(1, 'rgba(224, 164, 75, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const d of contam.deflections) {
        ctx.strokeStyle = `rgba(167, 211, 222, ${d.life * 2})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(d.x, d.y, (0.5 - d.life) * 28 + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawManifoldDock(ctx, W, H, metrics) {
      const net = this.game.network;
      if (!net.hasCentralValve && !net.hasEmergencyValve && !net.hasBarriers) return;

      const m = metrics || this._getLayoutMetrics(W, H);
      const dockY = m.dockY;
      const dockH = m.dockH;
      const slot = this.getCurrentNavSlot();

      const p = this.palette;
      if (m.isCompact) {
        const boxX = 10;
        const boxW = W - 20;
        ctx.save();
        roundRect(ctx, boxX, dockY, boxW, dockH, 10);
        ctx.fillStyle = p.dockFill;
        ctx.fill();
        ctx.strokeStyle = p.chamberBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        let rowY = dockY + 8;

        if (net.hasCentralValve) {
          const modes = [
            { id: 'ISOLATED', label: 'ISOLATED' },
            { id: 'EQUALIZE', label: 'EQUALIZE' },
            { id: 'BIAS_LEFT', label: 'BIAS ◀' },
            { id: 'BIAS_RIGHT', label: 'BIAS ▶' }
          ];
          const gap = 6;
          const btnW = (boxW - 16 - gap * 3) / 4;
          let bx = boxX + 8;
          for (const mode of modes) {
            const active = net.centralMode === mode.id;
            this._drawButton(
              ctx,
              `central-${mode.id}`,
              bx,
              rowY,
              btnW,
              30,
              mode.label,
              false,
              active ? COLORS.copper : p.dockBtnOff,
              () => this.game.setCentralMode(mode.id),
              10.5
            );
            bx += btnW + gap;
          }
          rowY += 38;
          this.briefingRegions.centralRegulator = {
            x: boxX + 2,
            y: dockY + 2,
            w: boxW - 4,
            h: 40
          };
        }

        if (net.hasBarriers || net.hasEmergencyValve) {
          if (net.hasBarriers) {
            ctx.fillStyle = COLORS.glassBright;
            ctx.font = 'bold 11px Segoe UI, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(
              `SHIELDS: ${net.getActiveBarrierCount()} / ${net.maxActiveBarriers}`,
              boxX + 12,
              rowY + 19
            );
          }

          if (net.hasEmergencyValve) {
            const btnW = net.hasBarriers ? Math.min(220, boxW - 130) : boxW - 16;
            const bx = boxX + boxW - 8 - btnW;
            const cooling = net.emergencyCooldown > 0;
            const label = cooling
              ? `EMERGENCY (${net.emergencyCooldown.toFixed(1)}s)`
              : 'EMERGENCY BLOW-OFF (-26 kPa)';
            this._drawButton(
              ctx,
              'emergency-release',
              bx,
              rowY,
              btnW,
              30,
              label,
              cooling,
              COLORS.red,
              () => this.game.triggerEmergencyRelease(),
              10.5
            );
            this.briefingRegions.emergencyBlowOff = {
              x: bx - 4,
              y: rowY - 4,
              w: btnW + 8,
              h: 38
            };
          }
        }

        ctx.restore();
        return;
      }

      ctx.save();
      roundRect(ctx, 26, dockY, W - 52, dockH, 12);
      ctx.fillStyle = p.dockFill;
      ctx.fill();
      ctx.strokeStyle = p.chamberBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      let curX = 42;

      if (net.hasCentralValve) {
        const isCentralFocused = slot && slot.type === 'CENTRAL';
        ctx.fillStyle = isCentralFocused ? COLORS.amber : p.dockLabel;
        ctx.font = 'bold 11px Segoe UI, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('CENTRAL REGULATOR:', curX, dockY + 29);
        curX += 132;

        const modes = [
          { id: 'ISOLATED', label: 'ISOLATED' },
          { id: 'EQUALIZE', label: 'EQUALIZE' },
          { id: 'BIAS_LEFT', label: 'BIAS ◀' },
          { id: 'BIAS_RIGHT', label: 'BIAS ▶' }
        ];
        for (const mode of modes) {
          const active = net.centralMode === mode.id;
          this._drawButton(
            ctx,
            `central-${mode.id}`,
            curX,
            dockY + 11,
            82,
            30,
            mode.label,
            false,
            active ? COLORS.copper : p.dockBtnOff,
            () => this.game.setCentralMode(mode.id),
            11
          );
          curX += 88;
        }
        this.briefingRegions.centralRegulator = {
          x: 32,
          y: dockY + 4,
          w: curX - 30,
          h: dockH - 8
        };
      }

      if (net.hasBarriers) {
        ctx.fillStyle = COLORS.glassBright;
        ctx.font = 'bold 12px Segoe UI, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
          `SHIELDS: ${net.getActiveBarrierCount()} / ${net.maxActiveBarriers} ACTIVE`,
          curX + 12,
          dockY + 30
        );
      }

      if (net.hasEmergencyValve) {
        const isEmergFocused = slot && slot.type === 'EMERGENCY';
        const btnW = 210;
        const bx = W - 42 - btnW;
        const cooling = net.emergencyCooldown > 0;
        const label = cooling
          ? `EMERGENCY VENT (${net.emergencyCooldown.toFixed(1)}s)`
          : 'EMERGENCY BLOW-OFF (-26 kPa)';
        if (isEmergFocused) {
          roundRect(ctx, bx - 4, dockY + 7, btnW + 8, 38, 9);
          ctx.strokeStyle = COLORS.amber;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        this._drawButton(
          ctx,
          'emergency-release',
          bx,
          dockY + 11,
          btnW,
          30,
          label,
          cooling,
          COLORS.red,
          () => this.game.triggerEmergencyRelease(),
          11
        );
        this.briefingRegions.emergencyBlowOff = {
          x: bx - 4,
          y: dockY + 7,
          w: btnW + 8,
          h: 38
        };
      }

      ctx.restore();
    }

    _drawGrandVictoryEffects(ctx, W, H, t) {
      if (this.reducedMotion) return;
      ctx.save();
      for (const p of this.game.grandVictoryParticles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  const root = (global.Herbarium = global.Herbarium || {});
  root.ConservatoryRenderer = ConservatoryRenderer;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ConservatoryRenderer };
  }
})(typeof window !== 'undefined' ? window : globalThis);
