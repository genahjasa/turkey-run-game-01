// Gobble Dash — keyboard, mouse and touch input, translated into the few
// verbs the game understands: jump, hide, pause, restart, mute, start.

export class Input {
  constructor(canvas, hooks) {
    this.hooks = hooks;
    this.keys = new Set();
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this.keys.add(e.code);
      this.onKey(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.hooks.onTap(this.toGameCoords(canvas, e));
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  toGameCoords(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 960 / rect.width;
    const scaleY = 540 / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }

  onKey(code) {
    const h = this.hooks;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') h.onJump();
    else if (code === 'ArrowDown' || code === 'KeyS') h.onHide();
    else if (code === 'KeyP' || code === 'Escape') h.onPause();
    else if (code === 'KeyR' || code === 'Enter') h.onRestart();
    else if (code === 'KeyM') h.onMute();
  }
}
