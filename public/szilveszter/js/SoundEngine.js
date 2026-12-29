class SoundEngine {
  constructor() {
    this.sounds = {
      correct: new Audio('/szilveszter/sounds/correct.mp3'),
      wrong: new Audio('/szilveszter/sounds/wrong.mp3'),
      applause: new Audio('/szilveszter/sounds/applause.mp3'),
      tension: new Audio('/szilveszter/sounds/tension.mp3'),
      wheel_tick: new Audio('/szilveszter/sounds/wheel_tick.mp3'),
      card_deal: new Audio('/szilveszter/sounds/card_deal.mp3'),
      explosion: new Audio('/szilveszter/sounds/explosion.mp3'),
      phone_ring: new Audio('/szilveszter/sounds/phone_ring.mp3'),
      trapdoor: new Audio('/szilveszter/sounds/trapdoor.mp3'),
      dice: new Audio('/szilveszter/sounds/dice.mp3')
    };
    this.sounds.tension.loop = true;
    Object.values(this.sounds).forEach(a => { a.preload = 'auto'; });
    this.muted = localStorage.getItem('szilveszter_muted') === '1';
    this.volume = Number(localStorage.getItem('szilveszter_vol') ?? 0.8);
    this.audioCtx = null;
    this.lastWheelTickAt = 0;
    this.applyVolume();
  }

  playWheelTick() {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastWheelTickAt < 35) return;
    this.lastWheelTickAt = nowMs;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
      if (this.audioCtx.state !== 'running') return;
      const t = this.audioCtx.currentTime;
      const vol = Math.max(0.02, Math.min(1, this.volume)) * 0.28;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.026);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.032);
    } catch {}
  }

  applyVolume() {
    const v = this.muted ? 0 : Math.max(0, Math.min(1, this.volume));
    Object.values(this.sounds).forEach(a => { a.volume = v; });
  }

  setMuted(m) {
    this.muted = Boolean(m);
    localStorage.setItem('szilveszter_muted', this.muted ? '1' : '0');
    this.applyVolume();
    if (this.muted) this.stop('tension');
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, Number(v)));
    localStorage.setItem('szilveszter_vol', String(this.volume));
    this.applyVolume();
  }

  play(name, delayMs = 0) {
    if (this.muted) return;
    if (delayMs > 0) {
      setTimeout(() => this.play(name, 0), delayMs);
      return;
    }
    if (name === 'stop_tension') {
      this.stop('tension');
      return;
    }
    if (name === 'wheel_tick') {
      this.playWheelTick();
      return;
    }
    const s = this.sounds[name];
    if (!s) return;
    try {
      const vol = this.muted ? 0 : Math.max(0, Math.min(1, this.volume));
      if (name === 'tension') {
        s.volume = vol;
        s.currentTime = 0;
        s.play().catch(() => {});
      } else {
        const inst = s.cloneNode();
        inst.volume = vol;
        inst.play().catch(() => {});
      }
    } catch {}
  }

  stop(name) {
    const s = this.sounds[name];
    if (!s) return;
    try {
      s.pause();
      s.currentTime = 0;
    } catch {}
  }
}

export const soundEngine = new SoundEngine();
