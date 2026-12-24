/**
 * ZumaRenderer — Separated HTML5 Canvas renderer.
 * - Classic mode renders REAL original Zuma Deluxe sprites & 640x480 backgrounds.
 * - Modern mode (Zuma 2) adds 2.5D depth shadows, glossy highlights, 4 visual themes,
 *   colorblind geometric symbols, lightning bolts, and glowing fireball shots.
 */
import { BALL_COLORS, BALL_RADIUS, CANVAS_H, CANVAS_W } from '../engine/ZumaEngine.js';

export const MODERN_THEMES = {
  jungle: {
    id: 'jungle',
    bg1: '#0f291c',
    bg2: '#07140e',
    trackOuter: '#1c3b29',
    trackInner: '#0c1f15',
    trackRim: '#4d7c58',
    glow: 'rgba(52, 211, 153, 0.25)',
    accent: '#34d399'
  },
  volcano: {
    id: 'volcano',
    bg1: '#3b110b',
    bg2: '#160604',
    trackOuter: '#522014',
    trackInner: '#1f0b06',
    trackRim: '#f97316',
    glow: 'rgba(249, 115, 22, 0.30)',
    accent: '#fb923c'
  },
  frozen: {
    id: 'frozen',
    bg1: '#0c2338',
    bg2: '#05111d',
    trackOuter: '#1e425f',
    trackInner: '#0a1c2b',
    trackRim: '#7dd3fc',
    glow: 'rgba(125, 211, 252, 0.30)',
    accent: '#38bdf8'
  },
  neon: {
    id: 'neon',
    bg1: '#16082c',
    bg2: '#060312',
    trackOuter: '#2d1258',
    trackInner: '#0d061c',
    trackRim: '#e879f9',
    glow: 'rgba(232, 121, 249, 0.35)',
    accent: '#e879f9'
  }
};

const BALL_PALETTE = [
  { fill: '#2563eb', dark: '#1e3a8a', light: '#93c5fd', shape: 'circle' },   // blue
  { fill: '#16a34a', dark: '#14532d', light: '#86efac', shape: 'triangle' }, // green
  { fill: '#a855f7', dark: '#581c87', light: '#e9d5ff', shape: 'diamond' },  // purple
  { fill: '#dc2626', dark: '#7f1d1d', light: '#fca5a5', shape: 'square' },   // red
  { fill: '#e2e8f0', dark: '#64748b', light: '#ffffff', shape: 'cross' },    // white
  { fill: '#eab308', dark: '#713f12', light: '#fef08a', shape: 'star' }      // yellow
];

const PU_ROW = { laser: 0, reverse: 1, bomb: 2, slow: 3, multiplier: 0 };

export class ZumaRenderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
  }

  render(engine, editor = null) {
    const ctx = this.ctx;
    ctx.save();

    // Screen shake
    if (engine.shake > 0.2) {
      const s = engine.shake * Math.max(0.25, engine.fxIntensity);
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }

    if (engine.mode === 'classic') {
      this._renderBackgroundClassic(ctx, engine);
      this._renderTracksClassic(ctx, engine);
      this._renderSkulls(ctx, engine, true);
      this._renderCoins(ctx, engine);
      this._renderBalls(ctx, engine, true);
      this._renderProjectiles(ctx, engine, true);
      this._renderAimLine(ctx, engine);
      this._renderFrog(ctx, engine, true);
      this._renderParticlesAndFX(ctx, engine);
      this._renderHudClassic(ctx, engine);
    } else {
      const th = MODERN_THEMES[engine.theme] || MODERN_THEMES.jungle;
      this._renderBackgroundModern(ctx, engine, th);
      this._renderTracksModern(ctx, engine, th);
      this._renderSkulls(ctx, engine, false);
      this._renderCoins(ctx, engine);
      this._renderBalls(ctx, engine, false);
      this._renderProjectiles(ctx, engine, false);
      this._renderAimLine(ctx, engine);
      this._renderFrog(ctx, engine, false);
      this._renderParticlesAndFX(ctx, engine);
    }

    // Visual Level Editor overlay (when toggled with 'E')
    if (editor && editor.active) {
      editor.render(ctx);
    }

    ctx.restore();
  }

  _renderBackgroundClassic(ctx, engine) {
    const bgName = engine.level?.bg || 'spiral_of_doom';
    const img = this.assets.get(bgName);
    if (img) {
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    } else {
      ctx.fillStyle = '#1f2d24';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  _renderBackgroundModern(ctx, engine, th) {
    const g = ctx.createRadialGradient(320, 240, 40, 320, 240, 420);
    g.addColorStop(0, th.bg1);
    g.addColorStop(1, th.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Ambient carved grid & subtle stone rings
    ctx.save();
    ctx.strokeStyle = th.glow;
    ctx.lineWidth = 1.5;
    for (let r = 90; r <= 340; r += 85) {
      ctx.beginPath();
      ctx.arc(320, 240, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderTracksClassic(ctx, engine) {
    // Draw a subtle faint guide line only when editing; real stone groove is already in original PNG!
    for (const tr of engine.tracks) {
      const pts = tr.path.samples;
      if (pts.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.lineWidth = BALL_RADIUS * 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderTracksModern(ctx, engine, th) {
    for (const tr of engine.tracks) {
      const pts = tr.path.samples;
      if (pts.length < 2) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Outer rim glow
      ctx.strokeStyle = th.trackRim;
      ctx.lineWidth = BALL_RADIUS * 2 + 10;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // Groove body
      ctx.strokeStyle = th.trackOuter;
      ctx.lineWidth = BALL_RADIUS * 2 + 5;
      ctx.stroke();

      // Dark inner channel
      ctx.strokeStyle = th.trackInner;
      ctx.lineWidth = BALL_RADIUS * 2 - 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderSkulls(ctx, engine, classic) {
    const godhead = this.assets.get('godhead');
    for (const tr of engine.tracks) {
      const end = tr.path.getEnd();
      const openAmt = engine.dangerLevel;
      ctx.save();
      ctx.translate(end.x, end.y);

      if (classic && godhead) {
        // Pulsing danger glow behind skull when chain gets close
        if (openAmt > 0.15) {
          ctx.fillStyle = `rgba(239, 68, 68, ${openAmt * 0.5})`;
          ctx.beginPath();
          ctx.arc(0, 0, 26 + openAmt * 10, 0, Math.PI * 2);
          ctx.fill();
        }
        const sz = 44 + openAmt * 8;
        ctx.drawImage(godhead, -sz / 2, -sz / 2, sz, sz);
      } else {
        // Modern glowing portal skull
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(0, 0, 22 + openAmt * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = openAmt > 0.3 ? '#ef4444' : '#facc15';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Dark mouth opening proportionally to danger
        ctx.fillStyle = openAmt > 0.25 ? '#991b1b' : '#27272a';
        ctx.beginPath();
        ctx.arc(0, 2, 10 + openAmt * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _renderCoins(ctx, engine) {
    for (const c of engine.coins) {
      ctx.save();
      ctx.translate(c.x, c.y);
      const sx = Math.max(0.25, Math.abs(Math.cos(c.spin)));
      ctx.scale(sx, 1);
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#713f12';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Z', 0, 1);
      ctx.restore();
    }
  }

  _drawBall(ctx, x, y, colorIdx, roll, powerup, special, hp, flash, classic, colorblind) {
    ctx.save();
    ctx.translate(x, y);

    // Grounded 2.5D shadow
    ctx.fillStyle = classic ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.52)';
    ctx.beginPath();
    ctx.ellipse(2.5, 4, BALL_RADIUS, BALL_RADIUS * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    if (special === 'stone') {
      const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, BALL_RADIUS);
      g.addColorStop(0, '#cbd5e1');
      g.addColorStop(0.65, '#64748b');
      g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hp <= 1 ? '#f97316' : '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (hp <= 1) {
        // Cracks
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-6, -8); ctx.lineTo(-1, -1); ctx.lineTo(5, 4); ctx.lineTo(8, -2);
        ctx.moveTo(-1, -1); ctx.lineTo(-5, 8);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (special === 'joker') {
      const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, BALL_RADIUS);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#f472b6');
      g.addColorStop(1, '#4f46e5');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, 1);
      ctx.restore();
      return;
    }

    if (special === 'fireball') {
      const g = ctx.createRadialGradient(-2, -3, 2, 0, 0, BALL_RADIUS + 2);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.55, '#f97316');
      g.addColorStop(1, '#991b1b');
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = 14;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const ballsSheet = this.assets.get('balls_sheet');
    const puGrid = this.assets.get('powerups_balls_grid');

    if (powerup && puGrid && powerup !== 'multiplier') {
      const row = PU_ROW[powerup] ?? 0;
      const sx = Math.max(0, Math.min(5, colorIdx)) * 32;
      const sy = row * 32;
      ctx.drawImage(puGrid, sx, sy, 32, 32, -BALL_RADIUS - 1, -BALL_RADIUS - 1, (BALL_RADIUS + 1) * 2, (BALL_RADIUS + 1) * 2);
    } else if (classic && ballsSheet) {
      const col = Math.max(0, Math.min(5, colorIdx));
      const frame = Math.abs(Math.floor(roll * 4)) % 50;
      ctx.drawImage(ballsSheet, col * 32, frame * 32, 32, 32, -BALL_RADIUS - 1, -BALL_RADIUS - 1, (BALL_RADIUS + 1) * 2, (BALL_RADIUS + 1) * 2);
    } else {
      // Modern glossy 2.5D marble
      const pal = BALL_PALETTE[colorIdx % BALL_PALETTE.length];
      const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, BALL_RADIUS);
      g.addColorStop(0, pal.light);
      g.addColorStop(0.45, pal.fill);
      g.addColorStop(1, pal.dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      // Glossy specular reflection
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(-4.5, -5.5, 5, 3, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Powerup multiplier badge (2x)
    if (powerup === 'multiplier') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2x', 0, 1);
    }

    // Chain Lightning overlay
    if (special === 'lightning') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS + 1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', 0, 1);
    }

    // Colorblind geometric symbol
    if (colorblind && !powerup && !special) {
      const pal = BALL_PALETTE[colorIdx % BALL_PALETTE.length];
      ctx.strokeStyle = colorIdx === 4 ? '#0f172a' : '#ffffff';
      ctx.fillStyle = colorIdx === 4 ? '#0f172a' : '#ffffff';
      ctx.lineWidth = 2;
      if (pal.shape === 'circle') {
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.stroke();
      } else if (pal.shape === 'triangle') {
        ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(5, 4); ctx.lineTo(-5, 4); ctx.closePath(); ctx.stroke();
      } else if (pal.shape === 'diamond') {
        ctx.beginPath(); ctx.moveTo(0, -5.5); ctx.lineTo(5.5, 0); ctx.lineTo(0, 5.5); ctx.lineTo(-5.5, 0); ctx.closePath(); ctx.stroke();
      } else if (pal.shape === 'square') {
        ctx.strokeRect(-4, -4, 8, 8);
      } else if (pal.shape === 'cross') {
        ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, 4); ctx.moveTo(4, -4); ctx.lineTo(-4, 4); ctx.stroke();
      } else {
        ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 0, 1);
      }
    }

    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.8, flash * 4)})`;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _renderBalls(ctx, engine, classic) {
    for (const tr of engine.tracks) {
      for (const b of tr.balls) {
        if (b.tunnel) continue;
        this._drawBall(ctx, b.x, b.y, b.color, b.roll, b.powerup, b.special, b.hp, b.flash, classic, engine.colorblind);
      }
    }
  }

  _renderProjectiles(ctx, engine, classic) {
    for (const p of engine.projectiles) {
      this._drawBall(ctx, p.x, p.y, p.color, p.roll, null, p.special, 1, 0, classic, engine.colorblind);
    }
  }

  _renderAimLine(ctx, engine) {
    const show = engine.laserTimer > 0 || (engine.mode === 'modern' && (engine.aimGuide || engine.characterId === 'lightning_cheetah'));
    if (!show || engine.state !== 'playing') return;

    ctx.save();
    ctx.strokeStyle = engine.laserTimer > 0 ? 'rgba(244,114,182,0.85)' : 'rgba(253,224,71,0.45)';
    ctx.lineWidth = engine.laserTimer > 0 ? 2.5 : 1.8;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(engine.frog.x + Math.cos(engine.frog.angle) * 28, engine.frog.y + Math.sin(engine.frog.angle) * 28);
    ctx.lineTo(engine.frog.x + Math.cos(engine.frog.angle) * 320, engine.frog.y + Math.sin(engine.frog.angle) * 320);
    ctx.stroke();
    ctx.restore();
  }

  _renderFrog(ctx, engine, classic) {
    const f = engine.frog;
    const frogImg = this.assets.get('frog');
    ctx.save();
    ctx.translate(f.x, f.y);
    // Original frog.png faces DOWN (+Y), so rotate by angle - PI/2
    ctx.rotate(f.angle - Math.PI / 2);
    const rec = f.recoil * 6;
    ctx.translate(0, -rec);

    // Shadow under pedestal
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.arc(0, 2, 40, 0, Math.PI * 2);
    ctx.fill();

    if (frogImg) {
      ctx.drawImage(frogImg, -44, -44, 88, 88);
      // Character tint ring in Modern mode
      if (!classic) {
        const ringColors = {
          stone_frog: '#94a3b8',
          fire_salamander: '#f97316',
          time_owl: '#38bdf8',
          lightning_cheetah: '#facc15'
        };
        ctx.strokeStyle = ringColors[engine.characterId] || '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Blinking eyes overlay
      if (f.blinking > 0) {
        const closed = this.assets.get('frog_eyes_closed');
        if (closed) ctx.drawImage(closed, -22, -2, 44, 16);
      }
    } else {
      ctx.fillStyle = '#2e8b57';
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active ball in frog mouth (+Y local)
    const mouthSpecial = (engine.mode === 'modern' && engine.nextShotIsFireball) ? 'fireball' : engine.curSpecial;
    this._drawBall(ctx, 0, 28, engine.curColor, 0, null, mouthSpecial, 1, 0, classic, engine.colorblind);

    // Next ball on frog back (-Y local)
    ctx.save();
    ctx.translate(0, -18);
    ctx.scale(0.58, 0.58);
    this._drawBall(ctx, 0, 0, engine.nextColor, 0, null, engine.nextSpecial, 1, 0, classic, engine.colorblind);
    ctx.restore();

    ctx.restore();
  }

  _renderParticlesAndFX(ctx, engine) {
    // Lightning bolts
    for (const lb of engine.lightningBolts) {
      ctx.save();
      const alpha = Math.max(0, lb.life / lb.maxLife);
      ctx.strokeStyle = `rgba(125,211,252,${alpha})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y1);
      const steps = 6;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        ctx.lineTo(
          lb.x1 + (lb.x2 - lb.x1) * t + (Math.random() - 0.5) * 18,
          lb.y1 + (lb.y2 - lb.y1) * t + (Math.random() - 0.5) * 18
        );
      }
      ctx.lineTo(lb.x2, lb.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of engine.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score / combo texts
    for (const ft of engine.floatingTexts) {
      const a = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${Math.round(15 * ft.scale)}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#000';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  _renderHudClassic(ctx, engine) {
    const hud = this.assets.get('hud_frame');
    if (hud) {
      ctx.drawImage(hud, 0, 0, CANVAS_W, CANVAS_H);
    }

    // Score (top-left green slot)
    ctx.save();
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(engine.score).padStart(6, '0'), 24, 16);

    // Frog life icons
    const lifeImg = this.assets.get('frog_life_icon');
    for (let i = 0; i < Math.min(5, engine.lives); i++) {
      if (lifeImg) ctx.drawImage(lifeImg, 174 + i * 24, 4, 20, 20);
      else {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(182 + i * 20, 14, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Zuma bar fill (top-right red slot around x=410..476 or center bar x=272..368)
    const pct = Math.max(0, Math.min(1, engine.levelScore / Math.max(1, engine.targetScore)));
    const barImg = pct >= 1 ? this.assets.get('zuma_bar_green') : this.assets.get('zuma_bar_yellow');
    const bx = 274, by = 8, bw = 92, bh = 16;
    if (barImg && pct > 0.01) {
      ctx.drawImage(barImg, 0, 0, barImg.width, barImg.height, bx, by, bw * pct, bh);
    } else if (pct > 0.01) {
      ctx.fillStyle = pct >= 1 ? '#22c55e' : '#facc15';
      ctx.fillRect(bx, by, bw * pct, bh);
    }
    ctx.font = '800 10px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(pct >= 1 ? 'ZUMA!' : `${Math.round(pct * 100)}%`, bx + bw / 2, by + bh / 2 + 0.5);

    ctx.restore();
  }
}
