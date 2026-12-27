"use client";

// (refactor step E3, moved from volPlay.tsx as it was) What a build is drawn from: round, polygon and flat layers, a ball, a rim, an axis; a step of a build
// (Step: seconds, words, the picture at a moment), a path drawn so far, faded, tinted
import { type BFace, type BFrame, type V3 } from './volSpace';

export const frus = (r0: number, r1: number, y0: number, y1: number, th = 2 * Math.PI, n = 48): BFace[] => {
  const F: BFace[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * th, b = ((i + 1) / n) * th, m = (a + b) / 2, dy = y1 - y0, dr = r0 - r1, L = Math.hypot(dy, dr) || 1;
    F.push({ p: [[r0 * Math.cos(a), y0, r0 * Math.sin(a)], [r0 * Math.cos(b), y0, r0 * Math.sin(b)], [r1 * Math.cos(b), y1, r1 * Math.sin(b)], [r1 * Math.cos(a), y1, r1 * Math.sin(a)]], n: [(Math.cos(m) * dy) / L, dr / L, (Math.sin(m) * dy) / L] });
  }
  return F;
};
// (it. 1059) a polygon's frustum: its sides, the base's corners × m0 at y0 up to × m1 at y1
export const polyFr = (bp: number[][], m0: number, m1: number, y0: number, y1: number): BFace[] => bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return face([[q[0] * m0, y0, q[1] * m0], [w[0] * m0, y0, w[1] * m0], [w[0] * m1, y1, w[1] * m1], [q[0] * m1, y1, q[1] * m1]], [0, (y0 + y1) / 2 - 1e-3, 0]); });
export const circ = (r: number, y: number, th = 2 * Math.PI, n = 48, centre = false): V3[] => { const p = [...Array(n + 1)].map((_, i) => [r * Math.cos((i / n) * th), y, r * Math.sin((i / n) * th)] as V3); return centre ? [[0, y, 0], ...p] : p; };
export const ball = (R: number, top: number, th = 2 * Math.PI, nn = 32, layers = 22): BFace[] => { const F: BFace[] = []; for (let i = 0; i < layers; i++) { const y0 = -R + ((top + R) * i) / layers, y1 = -R + ((top + R) * (i + 1)) / layers; F.push(...frus(Math.sqrt(Math.max(0, R * R - y0 * y0)), Math.sqrt(Math.max(0, R * R - y1 * y1)), y0, y1, th, nn)); } return F; };
// a rim: its back half dashed (VolSpin works out which half faces away, at every turn)
export const rim = (r: number, y: number) => ({ p: circ(r, y).slice(0, 48), closed: true, ring: true });
export const axis = (lo: number, hi: number) => ({ p: [[0, lo - 10, 0], [0, hi + 16, 0]] as V3[], c: '#ffffff', w: 1.3, front: () => false });

// (it. 996) a step's drawing gets how far it is (x, 0 … 1) and how many of its words have been said (w) — what a word
// names is drawn when that word is said
export type Step = [number, string, (x: number, w: number) => BFrame];
export type Ln = NonNullable<BFrame['lines']>[number];
// (it. 961, Julian: nothing may pop up) the part of a path drawn so far (0 … 1 of its length); a closed path is closed
// only once it is drawn whole
const part = (p: V3[], x: number, closed = false): V3[] => {
  const P = closed ? [...p, p[0]] : p;
  if (x >= 1) return P;
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1], q[2] - P[i][2]));
  let left = seg.reduce((u, v) => u + v, 0) * Math.max(0, x);
  const out: V3[] = [P[0]];
  for (let i = 0; i < seg.length; i++) {
    if (left >= seg[i]) { out.push(P[i + 1]); left -= seg[i]; continue; }
    const f = seg[i] ? left / seg[i] : 0, a = P[i], b = P[i + 1];
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
    break;
  }
  return out;
};
export const sub = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
// a line drawn in: x 0 … 1 (nothing at 0)
export const dr = (l: Ln, x: number): Ln[] => (x <= 0.001 ? [] : x >= 1 ? [l] : [{ ...l, p: part(l.p, x, !!l.closed), closed: false }]);
export const fd = (F: BFace[], o: number): BFace[] => F.map(f => ({ ...f, o: (f.o ?? 1) * o }));
export const tint = (F: BFace[], c: string): BFace[] => F.map(f => ({ ...f, c }));
// a face's normal, turned away from `c` (a point inside the solid)
export const face = (p: V3[], c: V3 = [0, 0, 0]): BFace => {
  const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], v = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
  let n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const m = p.reduce((q, w) => [q[0] + w[0] / p.length, q[1] + w[1] / p.length, q[2] + w[2] / p.length] as V3, [0, 0, 0] as V3);
  if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) + n[2] * (m[2] - c[2]) < 0) n = [-n[0], -n[1], -n[2]];
  const L = Math.hypot(...n) || 1;
  return { p, n: [n[0] / L, n[1] / L, n[2] / L] };
};
export const UP: V3 = [0, 1, 0], DOWN: V3 = [0, -1, 0];
export const CORN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
// the outward direction of the square's i-th side (from corner i to corner i + 1)
export const SIDE: V3[] = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
