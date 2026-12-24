/**
 * ZumaEngine — Completely decoupled game logic for both Zuma Deluxe (classic)
 * and Zuma 2: Modern Edition (modern). Logical space: 640 x 480.
 */
import { TrackPath } from './path.js';

export const BALL_COLORS = ['blue', 'green', 'purple', 'red', 'white', 'yellow'];
export const BALL_RADIUS = 13.5;
export const BALL_DIAMETER = BALL_RADIUS * 2;
export const CANVAS_W = 640;
export const CANVAS_H = 480;

export const CHARACTERS = {
  stone_frog: { id: 'stone_frog', scoreMult: 1.2, speedMult: 1.0, bonusMult: 1.0, shotSpeed: 470, permLaser: false, fireEvery: 0 },
  fire_salamander: { id: 'fire_salamander', scoreMult: 1.0, speedMult: 1.0, bonusMult: 1.0, shotSpeed: 470, permLaser: false, fireEvery: 8 },
  time_owl: { id: 'time_owl', scoreMult: 1.0, speedMult: 0.85, bonusMult: 1.3, shotSpeed: 470, permLaser: false, fireEvery: 0 },
  lightning_cheetah: { id: 'lightning_cheetah', scoreMult: 1.0, speedMult: 1.0, bonusMult: 1.0, shotSpeed: 940, permLaser: true, fireEvery: 0 }
};

export const DIFFICULTY = {
  relaxed: { speed: 0.78, target: 0.85, lives: 5 },
  normal: { speed: 1.0, target: 1.0, lives: 3 },
  challenge: { speed: 1.28, target: 1.18, lives: 2 }
};

export class ZumaEngine {
  constructor(opts = {}) {
    this.mode = opts.mode === 'modern' ? 'modern' : 'classic';
    this.onEvent = typeof opts.onEvent === 'function' ? opts.onEvent : () => {};
    this.audio = opts.audio || null;

    this.state = 'menu'; // menu | playing | paused | level_win | game_over
    this.level = null;
    this.levelIndex = 0;
    this.characterId = 'stone_frog';
    this.difficulty = 'normal';
    this.theme = 'jungle';

    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.levelScore = 0;
    this.targetScore = 1000;
    this.zumaTriggered = false;
    this.levelTime = 0;
    this.shotCount = 0;
    this.nextShotIsFireball = false;

    this.frog = { x: 320, y: 240, angle: -Math.PI / 2, recoil: 0, blinkTimer: 3, blinking: 0 };
    this.curColor = 0;
    this.nextColor = 1;
    this.curSpecial = null; // null | 'joker' | 'lightning' | 'fireball'
    this.nextSpecial = null;

    this.tracks = []; // [{ path, balls, spawned, maxBalls, rollingBack, stopTimer, warningPlayed }]
    this.projectiles = [];
    this.coins = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lightningBolts = [];

    this.slowTimer = 0;
    this.reverseTimer = 0;
    this.laserTimer = 0;
    this.multTimer = 0;
    this.shake = 0;
    this.dangerLevel = 0;
    this.coinSpawnTimer = 9;
    this.introBoostTimer = 0;

    this._idSeq = 1;
    this.mouse = { x: 320, y: 100 };
    this.aimGuide = true;
    this.fxIntensity = 1.0;
    this.colorblind = false;
  }

  _nextId() {
    return this._idSeq++;
  }

  _panForX(x) {
    return Math.max(-1, Math.min(1, (x / CANVAS_W) * 2 - 1));
  }

  _sfx(name, x = 320, combo = 1) {
    if (this.audio) {
      this.audio.playSfx(name, { pan: this._panForX(x), combo });
    }
  }

  setCharacter(id) {
    if (CHARACTERS[id]) this.characterId = id;
  }

  setDifficulty(diff) {
    if (DIFFICULTY[diff]) this.difficulty = diff;
  }

  setTheme(theme) {
    this.theme = theme;
  }

  setAim(x, y) {
    this.mouse.x = x;
    this.mouse.y = y;
    this.frog.angle = Math.atan2(y - this.frog.y, x - this.frog.x);
  }

  loadLevel(levelData, levelIndex = 0, resetScore = false) {
    this.level = levelData;
    this.levelIndex = levelIndex;
    const diffCfg = DIFFICULTY[this.difficulty] || DIFFICULTY.normal;
    if (resetScore) {
      this.score = 0;
      this.lives = diffCfg.lives;
    }

    this.levelScore = 0;
    this.targetScore = Math.round((levelData.targetScore || 1000) * diffCfg.target);
    this.zumaTriggered = false;
    this.combo = 0;
    this.levelTime = 0;
    this.shotCount = 0;
    this.nextShotIsFireball = false;
    this.slowTimer = 0;
    this.reverseTimer = 0;
    this.laserTimer = 0;
    this.multTimer = 0;
    this.shake = 0;
    this.dangerLevel = 0;
    this.coinSpawnTimer = 8;
    this.introBoostTimer = 2.6;

    this.frog.x = levelData.frog?.x ?? 320;
    this.frog.y = levelData.frog?.y ?? 240;
    this.frog.recoil = 0;

    this.projectiles = [];
    this.coins = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lightningBolts = [];

    const rawTracks = levelData.tracks || [];
    const totalBalls = levelData.ballCount || 40;
    const perTrack = Math.max(18, Math.ceil(totalBalls / Math.max(1, rawTracks.length)));

    this.tracks = rawTracks.map(pts => ({
      path: new TrackPath(pts, 24),
      balls: [],
      spawned: 0,
      maxBalls: perTrack,
      warningPlayed: false,
      introSpeed: 135
    }));

    this.curColor = this._pickActiveOrRandomColor(true);
    this.nextColor = this._pickActiveOrRandomColor(true);
    this.curSpecial = null;
    this.nextSpecial = null;
    this.state = 'playing';

    if (this.audio) this.audio.setDangerLevel(0);
    this._sfx('chant', this.frog.x);
  }

  _colorCount() {
    return Math.min(BALL_COLORS.length, Math.max(3, this.level?.colors || 4));
  }

  _pickActiveOrRandomColor(allowAny = false) {
    const present = new Set();
    for (const tr of this.tracks) {
      for (const b of tr.balls) {
        if (b.special !== 'stone' && b.special !== 'joker') present.add(b.color);
      }
    }
    if (present.size > 0 && !allowAny) {
      const arr = [...present];
      return arr[Math.floor(Math.random() * arr.length)];
    }
    return Math.floor(Math.random() * this._colorCount());
  }

  _ensureValidFrogColors() {
    const present = new Set();
    for (const tr of this.tracks) {
      for (const b of tr.balls) {
        if (b.special !== 'stone' && b.special !== 'joker') present.add(b.color);
      }
    }
    if (present.size === 0) return;
    if (!this.curSpecial && !present.has(this.curColor)) {
      this.curColor = [...present][Math.floor(Math.random() * present.size)];
    }
    if (!this.nextSpecial && !present.has(this.nextColor)) {
      this.nextColor = [...present][Math.floor(Math.random() * present.size)];
    }
  }

  _createTrackBall(track) {
    const nColors = this._colorCount();
    let color = Math.floor(Math.random() * nColors);
    if (track.balls.length > 0 && Math.random() < 0.42) {
      color = track.balls[track.balls.length - 1].color;
    }
    let powerup = null;
    let special = null;
    let hp = 1;

    const r = Math.random();
    if (this.mode === 'modern' && r < (this.level?.specialChance || 0.16)) {
      const s = Math.random();
      if (s < 0.42) {
        special = 'stone';
        hp = 2;
      } else if (s < 0.72) {
        special = 'joker';
      } else {
        special = 'lightning';
      }
    } else if (r > 0.90) {
      const pus = ['slow', 'reverse', 'bomb', 'laser', 'multiplier'];
      powerup = pus[Math.floor(Math.random() * pus.length)];
    }

    return {
      id: this._nextId(),
      dist: 0,
      color,
      powerup,
      special,
      hp,
      roll: Math.random() * Math.PI * 2,
      scale: 1,
      x: 0,
      y: 0,
      angle: 0,
      tunnel: false,
      flash: 0
    };
  }

  swapBalls() {
    if (this.state !== 'playing') return;
    const tc = this.curColor;
    const ts = this.curSpecial;
    this.curColor = this.nextColor;
    this.curSpecial = this.nextSpecial;
    this.nextColor = tc;
    this.nextSpecial = ts;
    this._sfx('swap', this.frog.x);
  }

  shoot() {
    if (this.state !== 'playing') return;
    if (this.projectiles.length >= 2 && this.characterId !== 'lightning_cheetah') return;

    const charCfg = this.mode === 'modern' ? (CHARACTERS[this.characterId] || CHARACTERS.stone_frog) : CHARACTERS.stone_frog;
    const speed = this.mode === 'modern' ? charCfg.shotSpeed : 490;
    const isFireball = this.mode === 'modern' && (this.curSpecial === 'fireball' || this.nextShotIsFireball);

    const spawnDist = 26;
    const vx = Math.cos(this.frog.angle) * speed;
    const vy = Math.sin(this.frog.angle) * speed;

    this.projectiles.push({
      id: this._nextId(),
      x: this.frog.x + Math.cos(this.frog.angle) * spawnDist,
      y: this.frog.y + Math.sin(this.frog.angle) * spawnDist,
      vx,
      vy,
      color: this.curColor,
      special: isFireball ? 'fireball' : this.curSpecial,
      roll: 0
    });

    this.frog.recoil = 1;
    this.shotCount++;

    if (isFireball) {
      this._sfx('fireball', this.frog.x);
      this.nextShotIsFireball = false;
    } else {
      this._sfx('shoot', this.frog.x);
    }

    // Advance queue
    this.curColor = this.nextColor;
    this.curSpecial = this.nextSpecial;
    this.nextColor = this._pickActiveOrRandomColor(this.zumaTriggered);

    // Modern specials: Fire Salamander every 8th shot, rare Joker shot
    if (this.mode === 'modern' && charCfg.fireEvery > 0 && (this.shotCount % charCfg.fireEvery === 0)) {
      this.nextShotIsFireball = true;
      this.nextSpecial = 'fireball';
      this._sfx('ability_activate', this.frog.x);
      this._spawnText(this.frog.x, this.frog.y - 42, 'FIREBALL!', '#fb923c', 1.15);
    } else if (this.mode === 'modern' && Math.random() < 0.05) {
      this.nextSpecial = 'joker';
    } else {
      this.nextSpecial = null;
    }
  }

  _spawnParticles(x, y, colorHex, count = 12, speed = 120) {
    const mult = Math.max(0.25, this.fxIntensity);
    const n = Math.max(3, Math.round(count * mult));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.9) * speed;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2.5 + Math.random() * 4.5,
        color: colorHex,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  _spawnText(x, y, text, color = '#fde047', scale = 1) {
    this.floatingTexts.push({
      x, y,
      text,
      color,
      scale,
      life: 1.05,
      maxLife: 1.05
    });
  }

  _colorHex(idx) {
    const map = ['#3b82f6', '#22c55e', '#c084fc', '#ef4444', '#f1f5f9', '#facc15'];
    return map[idx] || '#fde047';
  }

  _addScore(pts, x, y, label = null) {
    const mult = this.multTimer > 0 ? 2 : 1;
    const total = Math.round(pts * mult);
    this.score += total;
    this.levelScore += total;
    if (label) {
      this._spawnText(x, y, `${label} +${total}`, '#fde047', 1.15);
    } else {
      this._spawnText(x, y, `+${total}`, '#fff7ed', 0.92);
    }

    if (!this.zumaTriggered && this.levelScore >= this.targetScore) {
      this.zumaTriggered = true;
      this._sfx('zuma', 320);
      this.shake = Math.max(this.shake, 7);
      this._spawnText(CANVAS_W / 2, 110, 'ZUMA!', '#fde047', 2.0);
      this.onEvent('zuma', { score: this.score });
    }
  }

  _activatePowerup(pu, x, y, track) {
    const charCfg = this.mode === 'modern' ? (CHARACTERS[this.characterId] || CHARACTERS.stone_frog) : CHARACTERS.stone_frog;
    const bMult = this.mode === 'modern' ? charCfg.bonusMult : 1;

    switch (pu) {
      case 'slow':
        this.slowTimer = Math.max(this.slowTimer, 7.5 * bMult);
        this._sfx('bonus_slow', x);
        this._spawnText(x, y - 18, 'SLOW!', '#67e8f9', 1.15);
        break;
      case 'reverse':
        this.reverseTimer = Math.max(this.reverseTimer, 4.2 * bMult);
        this._sfx('bonus_reverse', x);
        this._spawnText(x, y - 18, 'REVERSE!', '#a78bfa', 1.15);
        break;
      case 'laser':
        this.laserTimer = Math.max(this.laserTimer, 11 * bMult);
        this._sfx('bonus_laser', x);
        this._spawnText(x, y - 18, 'ACCURACY!', '#f472b6', 1.15);
        break;
      case 'multiplier':
        this.multTimer = Math.max(this.multTimer, 12 * bMult);
        this._sfx('bonus_multiplier', x);
        this._spawnText(x, y - 18, '2x SCORE!', '#facc15', 1.2);
        break;
      case 'bomb':
        this._explodeRadius(x, y, 88, track);
        this._sfx('bonus_bomb', x);
        this.shake = Math.max(this.shake, 11);
        this._spawnText(x, y - 22, 'BOOM!', '#fb923c', 1.35);
        break;
    }
  }

  _explodeRadius(cx, cy, radius, sourceTrack = null) {
    this._spawnParticles(cx, cy, '#fb923c', 26, 200);
    this._spawnParticles(cx, cy, '#fde047', 16, 150);
    let destroyed = 0;
    const targets = sourceTrack ? [sourceTrack] : this.tracks;
    for (const tr of targets) {
      const keep = [];
      for (const b of tr.balls) {
        if (Math.hypot(b.x - cx, b.y - cy) <= radius) {
          destroyed++;
          this._spawnParticles(b.x, b.y, this._colorHex(b.color), 8, 120);
          if (b.special === 'stone') this._sfx('stone_break', b.x);
          if (b.powerup && b.powerup !== 'bomb') this._activatePowerup(b.powerup, b.x, b.y, tr);
        } else {
          keep.push(b);
        }
      }
      tr.balls = keep;
    }
    if (destroyed > 0) {
      this._addScore(destroyed * 60, cx, cy, destroyed >= 5 ? 'BLAST!' : null);
    }
  }

  _triggerChainLightning(color, ox, oy) {
    this._sfx('chain_lightning', ox);
    let candidates = [];
    for (const tr of this.tracks) {
      for (const b of tr.balls) {
        if (b.color === color && b.special !== 'stone') {
          candidates.push({ tr, b });
        }
      }
    }
    // Shuffle and strike up to 3 balls anywhere on track
    candidates.sort(() => Math.random() - 0.5);
    const hit = candidates.slice(0, 3);
    for (const item of hit) {
      this.lightningBolts.push({
        x1: ox, y1: oy,
        x2: item.b.x, y2: item.b.y,
        life: 0.35, maxLife: 0.35
      });
      this._spawnParticles(item.b.x, item.b.y, '#38bdf8', 12, 160);
      item.tr.balls = item.tr.balls.filter(x => x.id !== item.b.id);
      this._addScore(75, item.b.x, item.b.y, 'ZAP!');
    }
    this.shake = Math.max(this.shake, 6);
  }

  _colorsMatch(a, b) {
    if (a.special === 'stone' || b.special === 'stone') return false;
    if (a.special === 'joker' || b.special === 'joker') return true;
    return a.color === b.color;
  }

  _checkMatchAt(track, idx, isChain = false) {
    if (idx < 0 || idx >= track.balls.length) return false;
    const pivot = track.balls[idx];
    if (pivot.special === 'stone') return false;

    // Pick concrete reference color (in case pivot is joker, inspect neighbor)
    let refColor = pivot.color;
    if (pivot.special === 'joker') {
      const left = track.balls[idx - 1];
      const right = track.balls[idx + 1];
      if (left && left.special !== 'stone') refColor = left.color;
      else if (right && right.special !== 'stone') refColor = right.color;
    }

    let l = idx;
    while (l > 0) {
      const b = track.balls[l - 1];
      if (b.special === 'stone') break;
      if (b.special === 'joker' || b.color === refColor) l--;
      else break;
    }
    let r = idx;
    while (r < track.balls.length - 1) {
      const b = track.balls[r + 1];
      if (b.special === 'stone') break;
      if (b.special === 'joker' || b.color === refColor) r++;
      else break;
    }

    const count = r - l + 1;
    if (count < 3) return false;

    // Match found!
    this.combo = isChain ? this.combo + 1 : 1;
    const removed = track.balls.splice(l, count);
    const mid = removed[Math.floor(removed.length / 2)];

    const charCfg = this.mode === 'modern' ? (CHARACTERS[this.characterId] || CHARACTERS.stone_frog) : CHARACTERS.stone_frog;
    const stoneBonus = (this.mode === 'modern' && this.characterId === 'stone_frog' && this.combo >= 2) ? charCfg.scoreMult : 1;
    const pts = Math.round(count * 35 * Math.pow(1.45, this.combo - 1) * stoneBonus);

    const sfxName = this.combo >= 5 ? 'combo5' : this.combo >= 4 ? 'combo4' : this.combo >= 3 ? 'combo3' : this.combo >= 2 ? 'combo2' : 'explode';
    this._sfx(sfxName, mid.x, this.combo);
    if (this.combo >= 2) this._sfx('combo', mid.x, this.combo);

    this._addScore(pts, mid.x, mid.y, this.combo >= 2 ? `COMBO x${this.combo}!` : null);
    this.shake = Math.max(this.shake, Math.min(12, 2.5 + this.combo * 1.8));

    for (const b of removed) {
      this._spawnParticles(b.x, b.y, this._colorHex(b.color), 10, 140);
      if (b.powerup) this._activatePowerup(b.powerup, b.x, b.y, track);
      if (b.special === 'lightning') this._triggerChainLightning(refColor, b.x, b.y);
    }

    // Crack adjacent stone balls
    for (const adjIdx of [l - 1, l]) {
      const adj = track.balls[adjIdx];
      if (adj && adj.special === 'stone') {
        adj.hp--;
        if (adj.hp <= 0) {
          this._sfx('stone_break', adj.x);
          this._spawnParticles(adj.x, adj.y, '#94a3b8', 16, 160);
          track.balls.splice(adjIdx, 1);
          this._addScore(100, adj.x, adj.y, 'CRUSH!');
        } else {
          adj.flash = 0.25;
          this._sfx('stone_crack', adj.x);
        }
      }
    }

    this._ensureValidFrogColors();
    return true;
  }

  _spawnCoinIfDue(dt) {
    this.coinSpawnTimer -= dt;
    if (this.coinSpawnTimer <= 0 && this.coins.length === 0) {
      this.coinSpawnTimer = 12 + Math.random() * 8;
      // Pick a clear position away from frog center
      const a = Math.random() * Math.PI * 2;
      const rad = 115 + Math.random() * 80;
      const cx = Math.max(70, Math.min(CANVAS_W - 70, this.frog.x + Math.cos(a) * rad));
      const cy = Math.max(85, Math.min(CANVAS_H - 65, this.frog.y + Math.sin(a) * rad));
      this.coins.push({ x: cx, y: cy, r: 16, life: 9.5, maxLife: 9.5, spin: 0 });
      this._sfx('coin_appear', cx);
    }
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.life -= dt;
      c.spin += dt * 4.5;
      if (c.life <= 0) {
        this._sfx('coin_vanish', c.x);
        this.coins.splice(i, 1);
      }
    }
  }

  update(rawDt) {
    const dt = Math.min(0.05, Math.max(0, rawDt));

    // Ambient frog blink
    this.frog.blinkTimer -= dt;
    if (this.frog.blinkTimer <= 0) {
      this.frog.blinking = 0.16;
      this.frog.blinkTimer = 2.6 + Math.random() * 3.5;
    }
    if (this.frog.blinking > 0) this.frog.blinking = Math.max(0, this.frog.blinking - dt);
    if (this.frog.recoil > 0) this.frog.recoil = Math.max(0, this.frog.recoil - dt * 7);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

    // Update particles & texts even on win/gameover
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].life -= dt;
      if (this.lightningBolts[i].life <= 0) this.lightningBolts.splice(i, 1);
    }

    if (this.state !== 'playing') return;

    this.levelTime += dt;
    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.reverseTimer > 0) this.reverseTimer = Math.max(0, this.reverseTimer - dt);
    if (this.laserTimer > 0) this.laserTimer = Math.max(0, this.laserTimer - dt);
    if (this.multTimer > 0) this.multTimer = Math.max(0, this.multTimer - dt);
    if (this.introBoostTimer > 0) this.introBoostTimer = Math.max(0, this.introBoostTimer - dt);

    this._spawnCoinIfDue(dt);

    const diffCfg = DIFFICULTY[this.difficulty] || DIFFICULTY.normal;
    const charCfg = this.mode === 'modern' ? (CHARACTERS[this.characterId] || CHARACTERS.stone_frog) : CHARACTERS.stone_frog;
    const baseSpeed = (this.level?.speed || 36) * diffCfg.speed * charCfg.speedMult;

    let maxProgress = 0;
    let totalBallsRemaining = 0;

    for (const tr of this.tracks) {
      // Spawn new balls until Zuma bar is full
      const canSpawn = !this.zumaTriggered;
      if (canSpawn) {
        if (tr.balls.length === 0) {
          tr.balls.push(this._createTrackBall(tr));
          tr.spawned++;
        } else if (tr.balls[tr.balls.length - 1].dist >= BALL_DIAMETER) {
          const nb = this._createTrackBall(tr);
          nb.dist = Math.max(0, tr.balls[tr.balls.length - 1].dist - BALL_DIAMETER);
          tr.balls.push(nb);
          tr.spawned++;
        }
      }

      // Determine movement speed for tail (last ball in array)
      let moveSpd = baseSpeed;
      if (this.introBoostTimer > 0) moveSpd = Math.max(moveSpd, 118);
      if (this.slowTimer > 0) moveSpd *= 0.42;
      if (this.reverseTimer > 0) moveSpd = -baseSpeed * 1.45;

      // Remember array ordering: index 0 is FRONT (closest to skull), last index is BACK (closest to tunnel/start)
      if (tr.balls.length > 0) {
        if (moveSpd < 0) {
          // Reverse: push back ball backward and keep balls touching
          tr.balls[0].dist = Math.max(0, tr.balls[0].dist + moveSpd * dt);
          for (let i = 1; i < tr.balls.length; i++) {
            const maxD = tr.balls[i - 1].dist - BALL_DIAMETER;
            if (tr.balls[i].dist > maxD) tr.balls[i].dist = maxD;
          }
          // Trim any pushed behind start
          while (tr.balls.length > 0 && tr.balls[tr.balls.length - 1].dist < 0) {
            tr.balls[tr.balls.length - 1].dist = 0;
            break;
          }
        } else {
          // Forward: push back ball forward, cascade push to touching balls in front
          const backIdx = tr.balls.length - 1;
          tr.balls[backIdx].dist += moveSpd * dt;
          for (let i = backIdx - 1; i >= 0; i--) {
            const needed = tr.balls[i + 1].dist + BALL_DIAMETER;
            if (tr.balls[i].dist < needed) {
              tr.balls[i].dist = needed;
            }
          }

          // Magnetic pullback across gaps when matching colors face each other!
          for (let i = 0; i < tr.balls.length - 1; i++) {
            const front = tr.balls[i];
            const back = tr.balls[i + 1];
            const gap = front.dist - back.dist;
            if (gap > BALL_DIAMETER + 1.5 && this._colorsMatch(front, back)) {
              const pull = 220 * dt;
              const newDist = Math.max(back.dist + BALL_DIAMETER, front.dist - pull);
              const shift = front.dist - newDist;
              // Shift front segment backward
              for (let j = i; j >= 0; j--) {
                tr.balls[j].dist -= shift;
                if (j < i && tr.balls[j].dist - tr.balls[j + 1].dist < BALL_DIAMETER) {
                  tr.balls[j].dist = tr.balls[j + 1].dist + BALL_DIAMETER;
                }
              }
              if (tr.balls[i].dist - back.dist <= BALL_DIAMETER + 1.5) {
                tr.balls[i].dist = back.dist + BALL_DIAMETER;
                this._sfx('hit', back.x);
                const chained = this._checkMatchAt(tr, i, true);
                if (!chained) this.combo = 0;
                break;
              }
            }
          }
        }
      }

      // Sync world coordinates & check skull loss
      for (const b of tr.balls) {
        const s = tr.path.sampleAt(b.dist);
        b.x = s.x;
        b.y = s.y;
        b.angle = s.angle;
        b.tunnel = s.tunnel;
        b.roll = b.dist / BALL_RADIUS;
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
      }

      if (tr.balls.length > 0) {
        const prog = tr.path.progressAt(tr.balls[0].dist);
        if (prog > maxProgress) maxProgress = prog;
        if (prog > 0.78 && !tr.warningPlayed) {
          tr.warningPlayed = true;
          this._sfx('warning', tr.balls[0].x);
        } else if (prog < 0.7) {
          tr.warningPlayed = false;
        }
        if (prog >= 0.995) {
          this._handleSkullLoss();
          return;
        }
      }
      totalBallsRemaining += tr.balls.length;
    }

    // Dynamic danger level for AudioManager + skull jaw animation
    const dLevel = Math.max(0, Math.min(1, (maxProgress - 0.55) / 0.45));
    this.dangerLevel = dLevel;
    if (this.audio) this.audio.setDangerLevel(dLevel);

    // Update projectiles & collisions
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.roll += dt * 16;

      // Coin hit check
      let coinHit = false;
      for (let ci = this.coins.length - 1; ci >= 0; ci--) {
        const c = this.coins[ci];
        if (Math.hypot(p.x - c.x, p.y - c.y) <= c.r + BALL_RADIUS) {
          this.coins.splice(ci, 1);
          this._sfx('coin', c.x);
          this._addScore(500, c.x, c.y, 'COIN!');
          this._spawnParticles(c.x, c.y, '#facc15', 16, 150);
          coinHit = true;
          break;
        }
      }
      if (coinHit) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Off-screen removal
      if (p.x < -30 || p.x > CANVAS_W + 30 || p.y < -30 || p.y > CANVAS_H + 30) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Ball collision check
      let hit = false;
      for (const tr of this.tracks) {
        for (let bi = 0; bi < tr.balls.length; bi++) {
          const b = tr.balls[bi];
          if (b.tunnel) continue;
          const dist = Math.hypot(p.x - b.x, p.y - b.y);
          if (dist <= BALL_DIAMETER * 0.92) {
            if (p.special === 'fireball') {
              this._explodeRadius(p.x, p.y, 76, null);
              this.shake = Math.max(this.shake, 10);
              this.projectiles.splice(i, 1);
              hit = true;
              break;
            }

            // Stone ball direct hit cracks/breaks it!
            if (b.special === 'stone') {
              b.hp--;
              if (b.hp <= 0) {
                this._sfx('stone_break', b.x);
                this._spawnParticles(b.x, b.y, '#94a3b8', 16, 160);
                tr.balls.splice(bi, 1);
                this._addScore(100, b.x, b.y, 'CRUSH!');
              } else {
                b.flash = 0.25;
                this._sfx('stone_crack', b.x);
                this._spawnParticles(b.x, b.y, '#cbd5e1', 8, 90);
              }
              this.projectiles.splice(i, 1);
              hit = true;
              break;
            }

            // Determine insert in front or behind `b` using tangent dot product
            const s = tr.path.sampleAt(b.dist);
            const dot = (p.x - b.x) * s.tx + (p.y - b.y) * s.ty;
            const insertIdx = dot >= 0 ? bi : bi + 1;
            const newDist = dot >= 0 ? b.dist + BALL_DIAMETER : b.dist;
            const newBall = {
              id: this._nextId(),
              dist: newDist,
              color: p.color,
              powerup: null,
              special: p.special === 'joker' ? 'joker' : null,
              hp: 1,
              roll: p.roll,
              scale: 1,
              x: p.x,
              y: p.y,
              angle: s.angle,
              tunnel: false,
              flash: 0.14
            };
            tr.balls.splice(insertIdx, 0, newBall);
            // Push balls in front to make room cleanly
            for (let k = insertIdx - 1; k >= 0; k--) {
              const need = tr.balls[k + 1].dist + BALL_DIAMETER;
              if (tr.balls[k].dist < need) tr.balls[k].dist = need;
            }
            // Update coords immediately
            for (const bb of tr.balls) {
              const ss = tr.path.sampleAt(bb.dist);
              bb.x = ss.x; bb.y = ss.y; bb.angle = ss.angle;
            }
            this._sfx('hit', b.x);
            const matched = this._checkMatchAt(tr, insertIdx, false);
            if (!matched) this.combo = 0;

            this.projectiles.splice(i, 1);
            hit = true;
            break;
          }
        }
        if (hit) break;
      }
    }

    // Victory check when Zuma bar is full & all balls cleared
    if (this.zumaTriggered && totalBallsRemaining === 0) {
      this.state = 'level_win';
      const timeBonus = Math.max(0, Math.round((90 - this.levelTime) * 15));
      if (timeBonus > 0) this.score += timeBonus;
      this._sfx('win', 320);
      this.onEvent('level_win', { score: this.score, levelIndex: this.levelIndex, timeBonus });
    }
  }

  _handleSkullLoss() {
    this.lives--;
    this._sfx('lose', 320);
    this.shake = 14;
    if (this.lives <= 0) {
      this.state = 'game_over';
      this.onEvent('game_over', { score: this.score, levelIndex: this.levelIndex });
    } else {
      // Clear track back slightly & keep playing
      for (const tr of this.tracks) {
        tr.balls = tr.balls.filter(b => tr.path.progressAt(b.dist) < 0.55);
        tr.warningPlayed = false;
      }
      this._spawnText(CANVAS_W / 2, CANVAS_H / 2 - 40, `−1 LIFE (${this.lives})`, '#f87171', 1.6);
      this.dangerLevel = 0;
      if (this.audio) this.audio.setDangerLevel(0);
    }
  }
}
