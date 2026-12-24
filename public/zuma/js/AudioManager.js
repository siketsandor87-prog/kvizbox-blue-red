/**
 * AudioManager — Unified sound & dynamic music engine for Zuma Deluxe (Classic) and Zuma 2 (Modern).
 * - Respects browser autoplay restrictions (unlocks on first user gesture).
 * - Separate Music & SFX volume + Mute persisted in localStorage.
 * - Plays original assets from audio_manifest.json when available, with full Web Audio API synthesis fallback.
 * - Modern mode adds StereoPannerNode spatialization, combo pitch escalation,
 *   dynamic danger-level tempo + tribal heartbeat drum, and Zuma 2 special SFX.
 */

const LS_KEY = 'zuma_audio_prefs';

export class AudioManager {
  constructor(mode = 'classic') {
    this.mode = mode === 'modern' ? 'modern' : 'classic';
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.unlocked = false;
    this.dangerLevel = 0; // 0..1

    const saved = this._loadPrefs();
    this.musicVolume = saved.musicVolume ?? 0.55;
    this.sfxVolume = saved.sfxVolume ?? 0.75;
    this.muted = !!saved.muted;

    this.manifest = null;
    this.buffers = new Map();
    this.currentMusicSource = null;
    this.currentMusicBuffer = null;
    this._musicPlaying = false;
    this._synthMusicTimer = null;
    this._heartbeatTimer = null;
    this._beatStep = 0;

    this._bindUnlock();
  }

  _loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    } catch {
      return {};
    }
  }

  _savePrefs() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        musicVolume: this.musicVolume,
        sfxVolume: this.sfxVolume,
        muted: this.muted
      }));
    } catch {}
  }

  _ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this._applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _bindUnlock() {
    const unlock = () => {
      const ctx = this._ensureContext();
      if (ctx && !this.unlocked) {
        this.unlocked = true;
        if (!this._musicPlaying) this.startMusic();
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
  }

  async init(manifestUrl = '/assets/audio/original/audio_manifest.json') {
    try {
      const res = await fetch(manifestUrl);
      if (res.ok) {
        this.manifest = await res.json();
      }
    } catch {
      this.manifest = null;
    }
  }

  setMode(mode) {
    this.mode = mode === 'modern' ? 'modern' : 'classic';
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, Number(v) || 0));
    this._applyVolumes();
    this._savePrefs();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(v) || 0));
    this._applyVolumes();
    this._savePrefs();
  }

  setMuted(m) {
    this.muted = !!m;
    this._applyVolumes();
    this._savePrefs();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _applyVolumes() {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.musicVolume, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : this.sfxVolume, now, 0.03);
  }

  /**
   * Sets dynamic danger level (0..1) as the ball chain nears the skull.
   * Modern mode accelerates music playbackRate and activates a deep tribal heartbeat.
   */
  setDangerLevel(level) {
    this.dangerLevel = Math.max(0, Math.min(1, Number(level) || 0));
    if (this.mode === 'modern' && this.currentMusicSource && this.ctx) {
      const rate = 1.0 + this.dangerLevel * 0.32;
      this.currentMusicSource.playbackRate.setTargetAtTime(rate, this.ctx.currentTime, 0.15);
    }
  }

  async _loadAudioBuffer(url) {
    if (this.buffers.has(url)) return this.buffers.get(url);
    const ctx = this._ensureContext();
    if (!ctx) return null;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const buf = await ctx.decodeAudioData(arr);
      this.buffers.set(url, buf);
      return buf;
    } catch {
      return null;
    }
  }

  async startMusic(trackIndex = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    this.stopMusic();
    this._musicPlaying = true;

    const musicList = this.manifest?.music || [];
    if (musicList.length > 0) {
      const track = musicList[trackIndex % musicList.length];
      const buf = await this._loadAudioBuffer(track.path);
      if (buf && this._musicPlaying) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        if (this.mode === 'modern') {
          src.playbackRate.value = 1.0 + this.dangerLevel * 0.32;
        }
        src.connect(this.musicGain);
        src.start(0);
        this.currentMusicSource = src;
        this.currentMusicBuffer = buf;
        if (this.mode === 'modern') this._startHeartbeatLoop();
        return;
      }
    }

    // Fallback: procedural Aztec/Mayan marimba + bass ambient loop
    this._startSynthMusicLoop();
    if (this.mode === 'modern') this._startHeartbeatLoop();
  }

  stopMusic() {
    this._musicPlaying = false;
    if (this.currentMusicSource) {
      try { this.currentMusicSource.stop(); } catch {}
      this.currentMusicSource = null;
    }
    if (this._synthMusicTimer) {
      clearTimeout(this._synthMusicTimer);
      this._synthMusicTimer = null;
    }
    if (this._heartbeatTimer) {
      clearTimeout(this._heartbeatTimer);
      this._heartbeatTimer = null;
    }
  }

  _startSynthMusicLoop() {
    if (!this._musicPlaying || !this.ctx) return;
    const scale = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const pattern = [0, 2, 4, 2, 5, 4, 3, 1];
    const note = scale[pattern[this._beatStep % pattern.length]];
    this._beatStep++;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = this.mode === 'modern' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(note, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.3);

    const baseInterval = 360;
    const interval = this.mode === 'modern'
      ? Math.max(190, baseInterval / (1 + this.dangerLevel * 0.45))
      : baseInterval;

    this._synthMusicTimer = setTimeout(() => this._startSynthMusicLoop(), interval);
  }

  _startHeartbeatLoop() {
    if (!this._musicPlaying || !this.ctx || this.mode !== 'modern') return;
    if (this.dangerLevel > 0.25) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      const strength = 0.12 + this.dangerLevel * 0.28;
      g.gain.setValueAtTime(strength, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    const beatMs = Math.max(240, 720 - this.dangerLevel * 420);
    this._heartbeatTimer = setTimeout(() => this._startHeartbeatLoop(), beatMs);
  }

  /**
   * Play SFX by event name.
   * @param {string} name - Event name from audio_manifest.json sfx_events
   * @param {object} opts - { pan?: -1..1, combo?: number }
   */
  async playSfx(name, opts = {}) {
    const ctx = this._ensureContext();
    if (!ctx || this.muted) return;

    const panVal = this.mode === 'modern' ? Math.max(-1, Math.min(1, Number(opts.pan) || 0)) : 0;
    const combo = Math.max(1, Number(opts.combo) || 1);
    const pitchMult = this.mode === 'modern' ? Math.min(1.85, 1 + (combo - 1) * 0.12) : 1;

    // Try original manifest file first via event_map (e.g. 'shoot' -> 'fireball1')
    const mappedName = this.manifest?.event_map?.[name] || name;
    const match = (this.manifest?.sfx || []).find(s => s.name === mappedName || s.name === name || s.name.includes(mappedName));
    if (match) {
      const buf = await this._loadAudioBuffer(match.path);
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = pitchMult;
        this._connectWithPan(src, panVal);
        src.start(0);
        // In Modern mode, layer synthetic punch for Zuma 2 special abilities
        if (this.mode === 'modern' && ['fireball', 'chain_lightning', 'stone_crack', 'stone_break', 'ability_activate'].includes(name)) {
          this._playSynthSfx(name, panVal, pitchMult);
        }
        return;
      }
    }

    // Web Audio API synthesized sound fallback + Zuma 2 layered effects
    this._playSynthSfx(name, panVal, pitchMult);
  }

  _connectWithPan(node, panVal) {
    if (!this.ctx) return;
    if (this.mode === 'modern' && typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = panVal;
      node.connect(panner);
      panner.connect(this.sfxGain);
    } else {
      node.connect(this.sfxGain);
    }
  }

  _playSynthSfx(name, panVal, pitchMult) {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const tone = (freqStart, freqEnd, dur, type = 'sine', vol = 0.25, delay = 0) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart * pitchMult, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd * pitchMult), now + delay + dur);
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(g);
      this._connectWithPan(g, panVal);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    const noise = (dur, filterFreq = 900, vol = 0.22) => {
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = filterFreq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt);
      flt.connect(g);
      this._connectWithPan(g, panVal);
      src.start(now);
    };

    switch (name) {
      case 'shoot':
        tone(520, 180, 0.11, 'triangle', 0.24);
        break;
      case 'hit':
        tone(280, 160, 0.06, 'sine', 0.2);
        break;
      case 'explode':
      case 'combo':
        tone(340, 680, 0.18, 'triangle', 0.28);
        noise(0.16, 1200, 0.16);
        break;
      case 'bonus_slow':
        tone(620, 260, 0.35, 'sine', 0.25);
        break;
      case 'bonus_reverse':
        tone(300, 740, 0.28, 'sawtooth', 0.16);
        break;
      case 'bonus_bomb':
      case 'fireball':
        tone(180, 45, 0.38, 'sawtooth', 0.32);
        noise(0.35, 700, 0.32);
        break;
      case 'bonus_laser':
        tone(1200, 320, 0.22, 'sawtooth', 0.2);
        break;
      case 'bonus_multiplier':
      case 'zuma':
        tone(440, 554, 0.12, 'triangle', 0.25, 0);
        tone(554, 659, 0.12, 'triangle', 0.25, 0.08);
        tone(659, 880, 0.22, 'triangle', 0.28, 0.16);
        break;
      case 'chain_lightning':
        tone(1450, 420, 0.18, 'square', 0.18);
        noise(0.15, 2800, 0.22);
        break;
      case 'stone_crack':
        tone(220, 110, 0.10, 'square', 0.22);
        noise(0.08, 1600, 0.18);
        break;
      case 'stone_break':
        tone(190, 60, 0.22, 'square', 0.28);
        noise(0.20, 1000, 0.28);
        break;
      case 'ability_activate':
        tone(330, 990, 0.28, 'triangle', 0.26);
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => tone(f, f * 1.02, 0.22, 'triangle', 0.24, idx * 0.1));
        break;
      case 'lose':
        [392, 349, 311, 261].forEach((f, idx) => tone(f, f * 0.95, 0.25, 'sawtooth', 0.2, idx * 0.14));
        break;
      default:
        tone(440, 320, 0.12, 'sine', 0.18);
    }
  }
}
