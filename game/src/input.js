/**
 * Pointer and keyboard input controller for twin-panel inspection.
 */

import { PANEL_HEIGHT, PANEL_WIDTH } from './scenes.js';

export function canvasCoordsFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return { x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2 };
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_HEIGHT;
  return {
    x: Math.max(0, Math.min(PANEL_WIDTH, x)),
    y: Math.max(0, Math.min(PANEL_HEIGHT, y)),
  };
}

export class InputController {
  constructor(leftCanvas, rightCanvas, handlers) {
    this.leftCanvas = leftCanvas;
    this.rightCanvas = rightCanvas;
    this.handlers = handlers;
    this.heldKeys = new Set();
    this.bind();
  }

  bind() {
    const attachPanel = (canvas, panelName) => {
      canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const pos = canvasCoordsFromEvent(canvas, e);
        this.handlers.onInspect(pos.x, pos.y, panelName);
      });

      canvas.addEventListener('pointermove', (e) => {
        const pos = canvasCoordsFromEvent(canvas, e);
        this.handlers.onPointerMove(pos.x, pos.y, panelName, true);
      });

      canvas.addEventListener('pointerleave', () => {
        this.handlers.onPointerLeave(panelName);
      });
    };

    attachPanel(this.leftCanvas, 'left');
    attachPanel(this.rightCanvas, 'right');

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      const key = e.key.toLowerCase();
      const targetTag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const onInteractiveControl = targetTag === 'button' || targetTag === 'a' || targetTag === 'input';

      if (key === 'h') {
        e.preventDefault();
        this.handlers.onHint();
        return;
      }
      if (key === 'm') {
        e.preventDefault();
        this.handlers.onMagnifier();
        return;
      }
      if (key === 'p') {
        e.preventDefault();
        this.handlers.onPause();
        return;
      }
      if (key === 'r') {
        e.preventDefault();
        this.handlers.onRestart();
        return;
      }
      if (key === 'escape') {
        e.preventDefault();
        this.handlers.onEscape();
        return;
      }

      if (
        code === 'ArrowUp' || code === 'ArrowDown' ||
        code === 'ArrowLeft' || code === 'ArrowRight' ||
        key === 'w' || key === 'a' || key === 's' || key === 'd'
      ) {
        e.preventDefault();
        this.heldKeys.add(key);
        this.heldKeys.add(code);
        this.handlers.onCursorNudge(code, key, e.shiftKey ? 8 : 20);
        return;
      }

      if ((code === 'Enter' || code === 'Space') && !onInteractiveControl) {
        e.preventDefault();
        this.handlers.onCursorConfirm();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.heldKeys.delete(e.key.toLowerCase());
      this.heldKeys.delete(e.code);
    });
  }

  stepContinuousCursor(dt, state) {
    if (state.screen !== 'playing' || this.heldKeys.size === 0) return;
    let dx = 0;
    let dy = 0;
    if (this.heldKeys.has('ArrowLeft') || this.heldKeys.has('a')) dx -= 1;
    if (this.heldKeys.has('ArrowRight') || this.heldKeys.has('d')) dx += 1;
    if (this.heldKeys.has('ArrowUp') || this.heldKeys.has('w')) dy -= 1;
    if (this.heldKeys.has('ArrowDown') || this.heldKeys.has('s')) dy += 1;
    if (dx === 0 && dy === 0) return;
    const speed = 220;
    state.cursor.visible = true;
    state.cursor.x = Math.max(12, Math.min(PANEL_WIDTH - 12, state.cursor.x + dx * speed * dt));
    state.cursor.y = Math.max(12, Math.min(PANEL_HEIGHT - 12, state.cursor.y + dy * speed * dt));
  }
}
