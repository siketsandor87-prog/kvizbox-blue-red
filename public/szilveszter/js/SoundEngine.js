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

  _ensureCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.audioCtx) this.audioCtx = new AC();
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
    return this.audioCtx.state === 'running' ? this.audioCtx : null;
  }

  playChipClink() {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const vol = Math.max(0.02, Math.min(1, this.volume)) * 0.14;
    [0, 0.032].forEach((off, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 2450 : 3150, t + off);
      osc.frequency.exponentialRampToValueAtTime(1600, t + off + 0.035);
      gain.gain.setValueAtTime(vol, t + off);
      gain.gain.exponentialRampToValueAtTime(0.001, t + off + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + off);
      osc.stop(t + off + 0.045);
    });
  }

  playCheckTap() {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const vol = Math.max(0.02, Math.min(1, this.volume)) * 0.24;
    [0, 0.1].forEach((off) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(185, t + off);
      osc.frequency.exponentialRampToValueAtTime(75, t + off + 0.045);
      gain.gain.setValueAtTime(vol, t + off);
      gain.gain.exponentialRampToValueAtTime(0.001, t + off + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + off);
      osc.stop(t + off + 0.055);
    });
  }

  playCardSlide() {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dur = 0.065;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(1400, t);
    flt.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.02, Math.min(1, this.volume)) * 0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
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
    if (name === 'chip') {
      this.playChipClink();
      return;
    }
    if (name === 'check_tap') {
      this.playCheckTap();
      return;
    }
    if (name === 'card_slide' || name === 'card_deal') {
      this.playCardSlide();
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
