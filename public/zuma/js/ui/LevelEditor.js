/**
 * Visual Level Editor — toggled with the hidden 'E' key in Zuma Deluxe.
 * Allows dragging track control points, adding new points, right-clicking to delete,
 * moving the frog pedestal, previewing the spline live, and copying JSON with one click.
 */
import { TrackPath } from '../engine/path.js';
import { t } from '../i18n.js';

export class LevelEditor {
  constructor(canvas, engine, onApply) {
    this.canvas = canvas;
    this.engine = engine;
    this.onApply = onApply;
    this.active = false;
    this.trackIdx = 0;
    this.dragging = null; // { type: 'pt' | 'frog', idx?: number }
    this.points = [];
    this.origPoints = [];
    this.panel = null;
    this._createPanel();
    this._bindEvents();
  }

  _createPanel() {
    const el = document.createElement('div');
    el.id = 'zuma-editor-panel';
    el.style.cssText = `
      position: fixed; right: 16px; bottom: 16px; z-index: 900;
      background: rgba(15,23,42,0.94); color: #f8fafc;
      border: 2px solid #eab308; border-radius: 14px;
      padding: 12px 14px; width: 290px; font-family: system-ui, sans-serif;
      box-shadow: 0 18px 40px rgba(0,0,0,0.6); display: none;
    `;
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="color:#fde047;font-size:13px;" id="ze-title">Pályaszerkesztő (E)</strong>
        <button type="button" id="ze-close" style="background:none;border:none;color:#cbd5e1;font-size:16px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:11px;color:#cbd5e1;margin-bottom:8px;" id="ze-hint"></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <button type="button" id="ze-copy" style="flex:1;padding:6px 8px;border-radius:8px;border:none;background:#eab308;color:#0f172a;font-weight:800;font-size:11px;cursor:pointer;">JSON</button>
        <button type="button" id="ze-reset" style="padding:6px 8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-weight:700;font-size:11px;cursor:pointer;">Reset</button>
      </div>
      <div id="ze-status" style="font-size:11px;color:#86efac;min-height:14px;"></div>
    `;
    document.body.appendChild(el);
    this.panel = el;

    el.querySelector('#ze-close').onclick = () => this.toggle(false);
    el.querySelector('#ze-reset').onclick = () => {
      this.points = this.origPoints.map(p => ({ ...p }));
      this._applyLive();
    };
    el.querySelector('#ze-copy').onclick = () => this.copyJson();
  }

  refreshLang() {
    this.panel.querySelector('#ze-title').textContent = t('editorTitle');
    this.panel.querySelector('#ze-hint').textContent = t('editorHint');
    this.panel.querySelector('#ze-copy').textContent = t('editorCopyJson');
    this.panel.querySelector('#ze-reset').textContent = t('editorReset');
  }

  toggle(force) {
    this.active = typeof force === 'boolean' ? force : !this.active;
    if (this.active) {
      const tr = this.engine.tracks[this.trackIdx];
      this.points = tr ? tr.path.controlPoints.map(p => ({ ...p })) : [];
      this.origPoints = this.points.map(p => ({ ...p }));
      this.refreshLang();
      this.panel.style.display = 'block';
    } else {
      this.panel.style.display = 'none';
      this.dragging = null;
    }
  }

  _canvasCoords(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - r.left) / r.width) * this.canvas.width),
      y: Math.round(((e.clientY - r.top) / r.height) * this.canvas.height)
    };
  }

  _applyLive() {
    const tr = this.engine.tracks[this.trackIdx];
    if (tr) {
      tr.path = new TrackPath(this.points, 24);
      if (this.engine.level?.tracks?.[this.trackIdx]) {
        this.engine.level.tracks[this.trackIdx] = this.points.map(p => ({ ...p }));
      }
      if (this.onApply) this.onApply(this.engine.level);
    }
  }

  copyJson() {
    const json = JSON.stringify({
      id: this.engine.level?.id,
      name: this.engine.level?.name,
      frog: { x: Math.round(this.engine.frog.x), y: Math.round(this.engine.frog.y) },
      tracks: this.engine.tracks.map(tr => tr.path.controlPoints.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) })))
    }, null, 2);
    navigator.clipboard?.writeText(json).then(() => {
      this.panel.querySelector('#ze-status').textContent = t('editorCopied');
      setTimeout(() => { this.panel.querySelector('#ze-status').textContent = ''; }, 2400);
    }).catch(() => {
      prompt('JSON:', json);
    });
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', e => {
      if (!this.active) return;
      const pt = this._canvasCoords(e);
      if (e.button === 2) {
        // Delete closest point
        const idx = this.points.findIndex(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 12);
        if (idx >= 0 && this.points.length > 2) {
          this.points.splice(idx, 1);
          this._applyLive();
        }
        return;
      }
      if (Math.hypot(pt.x - this.engine.frog.x, pt.y - this.engine.frog.y) < 22) {
        this.dragging = { type: 'frog' };
        return;
      }
      const idx = this.points.findIndex(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 12);
      if (idx >= 0) {
        this.dragging = { type: 'pt', idx };
      } else {
        this.points.push({ x: pt.x, y: pt.y });
        this.dragging = { type: 'pt', idx: this.points.length - 1 };
        this._applyLive();
      }
    });

    window.addEventListener('pointermove', e => {
      if (!this.active || !this.dragging) return;
      const pt = this._canvasCoords(e);
      if (this.dragging.type === 'frog') {
        this.engine.frog.x = Math.max(40, Math.min(600, pt.x));
        this.engine.frog.y = Math.max(50, Math.min(440, pt.y));
        if (this.engine.level?.frog) {
          this.engine.level.frog.x = this.engine.frog.x;
          this.engine.level.frog.y = this.engine.frog.y;
        }
      } else if (this.dragging.type === 'pt') {
        this.points[this.dragging.idx].x = Math.max(4, Math.min(636, pt.x));
        this.points[this.dragging.idx].y = Math.max(4, Math.min(476, pt.y));
        this._applyLive();
      }
    });

    window.addEventListener('pointerup', () => {
      this.dragging = null;
    });
  }

  render(ctx) {
    ctx.save();
    // Draw spline centerline in bright cyan
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    const samples = this.engine.tracks[this.trackIdx]?.path?.samples || [];
    if (samples.length > 1) {
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) ctx.lineTo(samples[i].x, samples[i].y);
      ctx.stroke();
    }
    // Control points
    this.points.forEach((p, idx) => {
      ctx.fillStyle = idx === 0 ? '#22c55e' : idx === this.points.length - 1 ? '#ef4444' : '#fde047';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // Frog handle
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.engine.frog.x, this.engine.frog.y, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
