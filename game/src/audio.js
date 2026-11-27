// Gobble Dash — all sound is synthesized with WebAudio, no audio files.
// The synth wakes on the first user gesture; screenshot mode stays silent.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // The turkey's own voice: three fast low gobbles.
  gobble() {
    if (!this.ctx || this.muted) return;
    [0, 0.09, 0.18].forEach((d, i) => {
      window.setTimeout(() => this.tone(i === 2 ? 150 : 190, 0.09, 'square', 0.5, 110), d * 1000);
    });
  }

  flap() {
    this.tone(320, 0.12, 'triangle', 0.35, 620);
  }

  pickup() {
    this.tone(660, 0.09, 'sine', 0.4);
    window.setTimeout(() => this.tone(990, 0.12, 'sine', 0.4), 70);
  }

  feather() {
    [523, 659, 784, 1047].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.12, 'sine', 0.35), i * 60);
    });
  }

  hit() {
    this.tone(220, 0.25, 'sawtooth', 0.5, 60);
  }

  alarm() {
    this.tone(880, 0.14, 'square', 0.3, 880);
    window.setTimeout(() => this.tone(660, 0.14, 'square', 0.3, 660), 150);
  }

  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.22, 'triangle', 0.4), i * 110);
    });
  }

  lose() {
    [392, 330, 262, 196].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.25, 'triangle', 0.35), i * 130);
    });
  }
}
