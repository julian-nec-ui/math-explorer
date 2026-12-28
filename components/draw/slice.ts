// (it. 1145) A slice of a circle, found in a stroke: its tip, which way it points, how wide it opens and how long its sides are
import { boxOf, dist, even, P, rms, type Pt } from './engine';

export type Slice = { tip: Pt; dir: number; half: number; R: number; off: number };
const seg = (q: Pt, a: Pt, b: Pt) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy); };
const turn = (a: number) => { let d = a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
// how far the points are from its outline: x, y, dir, half, R
const far = (p: Pt[], [x, y, d, h, R]: number[]): number => { const o = P(x, y), a = P(x + R * Math.cos(d - h), y + R * Math.sin(d - h)), b = P(x + R * Math.cos(d + h), y + R * Math.sin(d + h)); return rms(p.map(q => Math.min(seg(q, o, a), seg(q, o, b), Math.abs(turn(Math.atan2(q.y - y, q.x - x) - d)) <= h ? Math.abs(dist(q, o) - R) : 1e9))); };
/** null: it is not a slice (`off`: the points' distance from it, as a part of the drawing) */
export const fitSlice = (raw: Pt[]): Slice | null => {
  const p = even(raw, 96), big = boxOf(p).diag, c = P(p.reduce((s, q) => s + q.x, 0) / 96, p.reduce((s, q) => s + q.y, 0) / 96);
  if (big < 40 || dist(p[0], p[95]) > big * 0.42) return null;
  // the tip is near one of the points; the slice opens towards the middle of the drawing
  const tries = p.filter((_, i) => i % 3 === 0).map(o => {
    const l = p.map(q => dist(q, o)).sort((a, b) => b - a), R = l.slice(0, 28).reduce((s, v) => s + v, 0) / 28, d = Math.atan2(c.y - o.y, c.x - o.x), w = p.filter(q => dist(q, o) > R * 0.5).map(q => Math.abs(turn(Math.atan2(q.y - o.y, q.x - o.x) - d))).sort((a, b) => b - a), v = [o.x, o.y, d, Math.min(2.7, w[Math.floor(w.length * 0.06)] ?? 1), R];
    return { v, e: far(p, v) };
  }).sort((a, b) => a.e - b.e).slice(0, 4);
  // each made better, a step at a time in each of its five numbers
  for (const t of tries) for (let s = 1; s > 0.02; s *= 0.6) for (let i = 0; i < 5; i++) for (const m of [-1, 1]) { const v = t.v.slice(); v[i] += m * s * (i === 2 || i === 3 ? 0.18 : big * 0.05); if (v[3] < 0.15 || v[3] > 2.8) continue; const e = far(p, v); if (e < t.e) { t.e = e; t.v = v; } }
  const { v, e } = tries.sort((a, b) => a.e - b.e)[0], off = e / big;
  return off < 0.045 + 2 / big && v[3] > 0.27 && v[3] < 2.75 ? { tip: P(v[0], v[1]), dir: v[2], half: v[3], R: v[4], off } : null;
};
