/**
 * Twin-panel renderer: composites the diorama buffers, mirrored numbered found
 * markers, broad compass-quadrant hints, dual magnifier loupes, and keyboard cursor.
 */

import { drawDiorama } from './dioramas.js';
import { PANEL_HEIGHT, PANEL_WIDTH } from './scenes.js';

function createBufferCanvas() {
  const c = document.createElement('canvas');
  c.width = PANEL_WIDTH;
  c.height = PANEL_HEIGHT;
  return c;
}

export class TwinRenderer {
  constructor(leftCanvas, rightCanvas) {
    this.leftCanvas = leftCanvas;
    this.rightCanvas = rightCanvas;
    this.leftCtx = leftCanvas.getContext('2d');
    this.rightCtx = rightCanvas.getContext('2d');
    this.leftBuffer = createBufferCanvas();
    this.rightBuffer = createBufferCanvas();
    this.cachedKey = '';
  }

  ensureDioramaBuffers(state) {
    if (!state.round) return;
    const key = `${state.scene.id}:${state.round.seed}`;
    if (this.cachedKey === key) return;
    this.cachedKey = key;

    const lCtx = this.leftBuffer.getContext('2d');
    const rCtx = this.rightBuffer.getContext('2d');
    lCtx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
    rCtx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
    drawDiorama(lCtx, state.scene, state.round.leftValues);
    drawDiorama(rCtx, state.scene, state.round.rightValues);
  }

  render(state) {
    if (!state.round) return;
    this.ensureDioramaBuffers(state);
    this.renderPanel(this.leftCtx, this.leftBuffer, state);
    this.renderPanel(this.rightCtx, this.rightBuffer, state);
  }

  renderPanel(ctx, buffer, state) {
    ctx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);

    // Subtle horizontal shake when a wrong click occurs
    let shakeX = 0;
    if (!state.reducedMotion && state.animTime < state.missShakeUntil) {
      const t = (state.missShakeUntil - state.animTime) / 0.35;
      shakeX = Math.sin(state.animTime * 55) * 4 * t;
    }

    ctx.save();
    ctx.translate(shakeX, 0);
    ctx.drawImage(buffer, 0, 0);

    // 1. Broad compass-quadrant hint overlay (never highlights the exact object)
    if (state.activeHint) {
      this.drawHintQuadrant(ctx, state.activeHint.quadrant, state.animTime, state.reducedMotion);
    }

    // 2. Dual magnifier loupe (before markers so markers stay legible over lens edge)
    if (state.magnifierActive && state.screen === 'playing') {
      const target = this.getMagnifierTarget(state);
      this.drawMagnifierLoupe(ctx, buffer, target.x, target.y);
    }

    // 3. Mirrored numbered found markers on both panels
    const byId = new Map(state.round.diffs.map((d) => [d.id, d]));
    state.foundIds.forEach((id, index) => {
      const diff = byId.get(id);
      if (diff) this.drawFoundMarker(ctx, diff.x, diff.y, index + 1);
    });

    // 4. Transient ring/particle feedback & floating score labels
    for (const fx of state.effects) {
      this.drawEffect(ctx, fx, state.animTime, state.reducedMotion);
    }

    // 5. Keyboard focus reticle mirrored on both panels
    if (state.cursor.visible && state.screen === 'playing') {
      this.drawKeyboardCursor(ctx, state.cursor.x, state.cursor.y, state.animTime, state.reducedMotion);
    }

    ctx.restore();
  }

  getMagnifierTarget(state) {
    if (state.cursor.visible && !state.pointer.inside) {
      return { x: state.cursor.x, y: state.cursor.y };
    }
    return { x: state.pointer.x, y: state.pointer.y };
  }

  drawHintQuadrant(ctx, quadrant, animTime, reducedMotion) {
    const hw = PANEL_WIDTH / 2;
    const hh = PANEL_HEIGHT / 2;
    const qx = quadrant.includes('E') ? hw : 0;
    const qy = quadrant.includes('S') ? hh : 0;
    const pulse = reducedMotion ? 0.22 : 0.14 + 0.1 * Math.sin(animTime * 4.5);

    ctx.save();
    ctx.fillStyle = `rgba(245, 196, 81, ${pulse.toFixed(3)})`;
    ctx.fillRect(qx + 4, qy + 4, hw - 8, hh - 8);

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(qx + 6, qy + 6, hw - 12, hh - 12);
    ctx.setLineDash([]);

    // Compass badge in outer corner of quadrant
    const bx = quadrant.includes('E') ? qx + hw - 52 : qx + 14;
    const by = quadrant.includes('S') ? qy + hh - 34 : qy + 14;
    ctx.fillStyle = 'rgba(20, 27, 36, 0.88)';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, 38, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd166';
    ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(quadrant, bx + 19, by + 11.5);
    ctx.restore();
  }

  drawFoundMarker(ctx, x, y, num) {
    ctx.save();
    // Outer ring shadow + crisp emerald/gold ring
    ctx.strokeStyle = 'rgba(13, 21, 30, 0.85)';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#4be39c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.stroke();

    // Number pill tucked cleanly on top-right of ring
    const nx = Math.min(PANEL_WIDTH - 16, x + 20);
    const ny = Math.max(16, y - 20);
    ctx.fillStyle = '#121b26';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(nx, ny, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff9e8';
    ctx.font = '800 12px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), nx, ny + 0.5);
    ctx.restore();
  }

  drawMagnifierLoupe(ctx, buffer, cx, cy) {
    const radius = 72;
    const zoom = 2.0;
    const clampedX = Math.max(24, Math.min(PANEL_WIDTH - 24, cx));
    const clampedY = Math.max(24, Math.min(PANEL_HEIGHT - 24, cy));
    const srcW = (radius * 2) / zoom;
    const srcH = (radius * 2) / zoom;
    const sx = Math.max(0, Math.min(PANEL_WIDTH - srcW, clampedX - srcW / 2));
    const sy = Math.max(0, Math.min(PANEL_HEIGHT - srcH, clampedY - srcH / 2));

    ctx.save();
    // Drop shadow behind loupe
    ctx.fillStyle = 'rgba(10, 15, 22, 0.4)';
    ctx.beginPath();
    ctx.arc(clampedX + 4, clampedY + 5, radius + 3, 0, Math.PI * 2);
    ctx.fill();

    // Clipped magnified lens view
    ctx.save();
    ctx.beginPath();
    ctx.arc(clampedX, clampedY, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#141b24';
    ctx.fillRect(clampedX - radius, clampedY - radius, radius * 2, radius * 2);
    ctx.drawImage(
      buffer,
      sx,
      sy,
      srcW,
      srcH,
      clampedX - radius,
      clampedY - radius,
      radius * 2,
      radius * 2
    );

    // Subtle glass specular arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(clampedX, clampedY, radius - 8, Math.PI * 1.1, Math.PI * 1.48);
    ctx.stroke();

    // Fine reticle inside lens
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(clampedX - 10, clampedY);
    ctx.lineTo(clampedX + 10, clampedY);
    ctx.moveTo(clampedX, clampedY - 10);
    ctx.lineTo(clampedX, clampedY + 10);
    ctx.stroke();
    ctx.restore();

    // Brass rim
    ctx.strokeStyle = '#141b24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(clampedX, clampedY, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#e0b354';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(clampedX, clampedY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 2x tag
    ctx.fillStyle = '#141b24';
    ctx.strokeStyle = '#e0b354';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(clampedX - 16, clampedY + radius - 11, 32, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8e6b4';
    ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2.0×', clampedX, clampedY + radius - 2);
    ctx.restore();
  }

  drawEffect(ctx, fx, animTime, reducedMotion) {
    const p = Math.min(1, Math.max(0, (animTime - fx.born) / fx.duration));
    const alpha = 1 - p;
    ctx.save();

    if (fx.type === 'find') {
      if (!reducedMotion) {
        const ringR = 24 + p * 30;
        ctx.strokeStyle = `rgba(75, 227, 156, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + p * 0.6;
          const dist = 20 + p * 34;
          ctx.fillStyle = `rgba(255, 214, 102, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(fx.x + Math.cos(a) * dist, fx.y + Math.sin(a) * dist, 3.2 * (1 - p * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const labelY = Math.max(22, fx.y - 34 - (reducedMotion ? 0 : p * 18));
      ctx.globalAlpha = alpha;
      ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
      const tw = ctx.measureText(fx.label).width + 16;
      const lx = Math.max(tw / 2 + 8, Math.min(PANEL_WIDTH - tw / 2 - 8, fx.x));
      ctx.fillStyle = '#122422';
      ctx.strokeStyle = '#4be39c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(lx - tw / 2, labelY - 12, tw, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e7fff3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fx.label, lx, labelY);
    } else {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 3.5;
      const s = 11;
      ctx.beginPath();
      ctx.moveTo(fx.x - s, fx.y - s);
      ctx.lineTo(fx.x + s, fx.y + s);
      ctx.moveTo(fx.x + s, fx.y - s);
      ctx.lineTo(fx.x - s, fx.y + s);
      ctx.stroke();

      ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = '#ffd2d2';
      ctx.strokeStyle = '#181014';
      ctx.lineWidth = 3;
      ctx.textAlign = 'center';
      const ly = Math.max(20, fx.y - 20 - (reducedMotion ? 0 : p * 12));
      ctx.strokeText(fx.label, fx.x, ly);
      ctx.fillText(fx.label, fx.x, ly);
    }
    ctx.restore();
  }

  drawKeyboardCursor(ctx, x, y, animTime, reducedMotion) {
    const pulse = reducedMotion ? 1 : 1 + 0.08 * Math.sin(animTime * 6);
    const r = 20 * pulse;
    ctx.save();
    ctx.strokeStyle = '#141b24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
