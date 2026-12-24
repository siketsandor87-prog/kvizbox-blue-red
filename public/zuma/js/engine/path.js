/**
 * Arc-length parameterized Catmull-Rom spline path for smooth marble movement.
 * Supports arbitrary control points in logical canvas coordinates (1280x720).
 */
export class TrackPath {
  constructor(controlPoints, samplesPerSeg = 24) {
    this.controlPoints = (controlPoints || []).map(p => ({
      x: Number(p.x) || 0,
      y: Number(p.y) || 0,
      tunnel: Boolean(p.tunnel)
    }));
    this.samples = [];
    this.cumLen = [];
    this.totalLength = 0;
    this._build(samplesPerSeg);
  }

  _catmull(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  }

  _build(samplesPerSeg) {
    const pts = this.controlPoints;
    if (pts.length < 2) {
      this.samples = [{ x: 640, y: 360, tunnel: false }];
      this.cumLen = [0];
      this.totalLength = 0;
      return;
    }

    const raw = [];
    const n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(n - 1, i + 2)];
      for (let s = 0; s < samplesPerSeg; s++) {
        const t = s / samplesPerSeg;
        raw.push({
          x: this._catmull(p0.x, p1.x, p2.x, p3.x, t),
          y: this._catmull(p0.y, p1.y, p2.y, p3.y, t),
          tunnel: p1.tunnel && p2.tunnel
        });
      }
    }
    raw.push({ x: pts[n - 1].x, y: pts[n - 1].y, tunnel: pts[n - 1].tunnel });

    this.samples = raw;
    this.cumLen = [0];
    let acc = 0;
    for (let i = 1; i < raw.length; i++) {
      const dx = raw[i].x - raw[i - 1].x;
      const dy = raw[i].y - raw[i - 1].y;
      acc += Math.hypot(dx, dy);
      this.cumLen.push(acc);
    }
    this.totalLength = acc;
  }

  /**
   * Returns { x, y, tx, ty, angle, tunnel } at arc-length distance `dist`
   */
  sampleAt(dist) {
    const s = this.samples;
    const cl = this.cumLen;
    if (s.length === 1 || this.totalLength <= 0) {
      return { x: s[0].x, y: s[0].y, tx: 1, ty: 0, angle: 0, tunnel: false };
    }
    const d = Math.max(0, Math.min(this.totalLength, dist));
    let lo = 0;
    let hi = cl.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cl[mid] <= d) lo = mid;
      else hi = mid;
    }
    const segLen = Math.max(1e-6, cl[hi] - cl[lo]);
    const t = (d - cl[lo]) / segLen;
    const a = s[lo];
    const b = s[hi];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return {
      x: a.x + dx * t,
      y: a.y + dy * t,
      tx: dx / len,
      ty: dy / len,
      angle: Math.atan2(dy, dx),
      tunnel: a.tunnel
    };
  }

  getStart() {
    return this.sampleAt(0);
  }

  getEnd() {
    return this.sampleAt(this.totalLength);
  }

  /**
   * Returns normalized progress 0..1
   */
  progressAt(dist) {
    return this.totalLength > 0 ? Math.max(0, Math.min(1, dist / this.totalLength)) : 0;
  }
}
