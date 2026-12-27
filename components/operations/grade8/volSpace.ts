"use client";

// (refactor step E2, moved from VolSpin.tsx as it was) The solids' space: their colours and their lines' colours, a turn, a face, a picture of a build
// (BFrame), a solid's size on the picture, turning by hand, the pyramid's corners, and where a word stands clear of the lines
import { frView, type FrView, type PyrBase } from './pyrBases';
import { frTurn, type FrKind } from './frTurn';
import { drawnH, soft, type VolT } from './volGeo';

export const VO_TRI = '#70DB70';
export const VO_COL: [string, string][] = [['#38bdf8', '#7dd3fc'], ['#6fbf8e', '#bfe8cd'], ['#f472b6', '#fbcfe8'], ['#a78bfa', '#ddd6fe'], ['#e6b85c', '#f6dca0'], ['#2dd4bf', '#99f6e4'], ['#f87171', '#fecaca']];
export const COL = VO_COL;
export const N = 56;
export type V3 = [number, number, number];
export type Turn = { ax: number; ay: number; az: number };
export const TURN0: Turn = { ax: 0.35, ay: 0.35, az: 0 };
// (Julian) the cube first comes in a little from above, a corner towards you
const deg = (x: number, y: number): Turn => ({ ax: (x * Math.PI) / 180, ay: (y * Math.PI) / 180, az: 0 });
// the start turn (also "Back to the start"): cube X24° Y34°, pyramid X8.92° Y-30.26°, read exactly from Julian's turn in the app
// (it. 993, Julian) a pyramid on a picked base: that base's own turn (pyrBases' view), so h, R, e, r and s are seen apart
// (it. 1109) a frustum: its numbers too (`fr`) — the turn picked for its base, moved a little where a point would stand on an edge
export type FrNums = { a: number; b: number; h: number; py: FrKind };
export const frAt = (pb: PyrBase, { a, b, h, py }: FrNums): FrView => { const d = dims(6, 0, h, a, pb, b); return frTurn(`${pb.id}|${a}|${b}|${h}|${py}`, pyrPts(pb, a, d.A), d.B / d.A, d.H, py, frView(pb)); };
export const turnStart = (t: VolT, pb?: PyrBase, fr?: FrNums): Turn => (t === 6 ? (pb ? (v => deg(v.ax, v.ay))(fr ? frAt(pb, fr) : frView(pb)) : deg(18, 34)) : t === 3 ? deg(24, 34) : t === 4 ? (pb ? deg(pb.view.ax, pb.view.ay) : deg(8.92, -30.26)) : TURN0);
// a frame of "How it is built": glass faces, lines, a flat figure in light, dots
// `two` (0 … 1): seen as well from behind — a sheet of paper, not the wall of a closed shape
export type BFace = { p: V3[]; n: V3; o?: number; c?: string; two?: number };
// (it. 961) `o`: how much it shows (fading in / out); a line's `nn`: the normals of the faces it joins — seen if one of
// them faces us, dashed otherwise
// (it. 996) `labels`: words on the picture (the base's numbers, said by the voice), fading in with `o`
// (it. 1027) `look`: a net opens — by k (0 … 1) the picture draws back so that w × h round (cx, cy) fits (`turn`: from where it is
// best seen — the board turns it there); a line's `nrm`: the normals at its i-th piece (seen if one faces us); a label's colour and size
// (it. 1115) a label's `v`: what its piece comes to ("= 72π"), under it — or beside it — where the piece has the room (`m`: its half-width, half-height); `end`: the word ends at its place
export type BFrame = { look?: { turn: Turn; k: number; w: number; h: number; cx: number; cy: number }; labels?: { p: V3; s: string; v?: string; m?: [number, number]; end?: boolean; o?: number; c?: string; z?: number; ghost?: boolean }[]; faces?: BFace[]; lines?: { p: V3[]; front?: (i: number) => boolean; nn?: V3[]; nrm?: (i: number) => V3[]; c?: string; w?: number; closed?: boolean; ring?: boolean; o?: number }[]; flat?: { p: V3[]; o?: number }[]; dots?: V3[]; dotO?: number; wide?: boolean; reach?: number };
// the sizes in drawing units: the radius / half-side, the height
// (it. 1058) a frustum: `b` its small radius (5) / small side (6); B its small radius / half side in drawing units
export function dims(t: VolT, r: number, h: number, a: number, pb?: PyrBase, b = 0): { R: number; H: number; A: number; B: number } {
  if (t === 5) { const hd = 2 * r * soft(h / (2 * r), 0.55), u = Math.min(280 / Math.max(hd, 2 * r), 150 / r); return { R: r * u, A: 0, H: hd * u, B: b * u }; }
  if (t === 6) { const u = 260 / (a * 1.12), A = (a * u) / 2, reach = pb ? Math.max(...pyrPts(pb, a, A).map(q => Math.hypot(q[0], q[1]))) : A * Math.SQRT2; return { R: 0, A, H: reach * 1.34 * soft(h / a, 0.4), B: (b * u) / 2 }; }
  if (t === 3) { const u = 260 / (a * 1.35); return { R: 0, A: (a * u) / 2, H: a * u, B: 0 }; }
  // (it. 974, Julian: the pyramid — and the cone — came out very flat; drawn at least 1.25× as tall as their base is wide
  // (the numbers on them stay the real ones); the shape then fills ~80% of its box's height
  // (it. 993, Julian — mock-ups v1…v6) a picked base: drawn as tall as Julian chose for it (rho × the base's reach)
  if (t === 4) {
    const u = 260 / (a * 1.05), A = (a * u) / 2;
    // (it. 1025: a little taller or flatter as its real numbers are)
    if (pb) return { R: 0, A, H: pb.view.rho * soft(h / (0.7 * a), 0.28) * Math.max(...pyrPts(pb, a, A).map(q => Math.hypot(q[0], q[1]))), B: 0 };
    return { R: 0, A, H: 1.25 * a * u * soft(h / (0.7 * a), 0.28), B: 0 };
  }
  const hd = t === 2 ? 2 * r : drawnH(t, r, h), u = Math.min(280 / Math.max(hd, 2 * r), 150 / r); return { R: r * u, A: 0, H: hd * u, B: 0 };
}

// (it. 953, Julian: on a phone, once tipped, the shape couldn't be turned back) a drag turns the shape about the SCREEN's
// axes, whatever its position: the turn so far (Rz·Rx·Ry, as rot() applies it) gets the new small turn in front, and is
// read back into X, Y, Z. So any position is reachable and every drag can be undone by dragging back
type M3 = number[][];
const mul = (a: M3, b: M3): M3 => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
const mRx = (v: number): M3 => { const c = Math.cos(v), s = Math.sin(v); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const mRy = (v: number): M3 => { const c = Math.cos(v), s = Math.sin(v); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const mRz = (v: number): M3 => { const c = Math.cos(v), s = Math.sin(v); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
export function screenTurn(t: Turn, dX: number, dY: number, dZ = 0): Turn {
  const m = mul(mRz(dZ), mul(mRx(dX), mul(mRy(dY), mul(mRz(t.az), mul(mRx(t.ax), mRy(t.ay))))));
  const ax = Math.asin(Math.max(-1, Math.min(1, m[2][1])));
  if (Math.abs(Math.cos(ax)) < 1e-6) return { ax, ay: t.ay, az: Math.atan2(m[1][0], m[0][0]) - t.ay };
  return { ax, ay: Math.atan2(-m[2][0], m[2][2]), az: Math.atan2(-m[0][1], m[1][1]) };
}

// (it. 964) a pyramid base's corners in drawing units: like the square's (its half side = A), shrunk if it reaches further
export function pyrPts(pb: PyrBase | undefined, a: number, A: number): [number, number][] {
  if (!pb) return [[-A, -A], [A, -A], [A, A], [-A, A]];
  // (it. 993, Julian) drawn always in the shape Julian picked the views on (a = 6), grown to this a — a rectangle 4 by 2
  // would come out a thin strip, its lines on top of each other; the numbers on it stay the real ones
  const P = pb.pts(6).map(q => [(q[0] * a) / 6, (q[1] * a) / 6]), u = A / (a / 2), far = Math.max(...P.map(q => Math.hypot(q[0], q[1]))), f = Math.min(1, (a / 2) * Math.SQRT2 * 1.06 / far);
  return P.map(q => [q[0] * u * f, q[1] * u * f]);
}

// the convex hull of points on a plane (monotone chain)
export function hull(P: [number, number][]): [number, number][] {
  const p = [...P].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const cr = (o: number[], u: number[], v: number[]) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}

// (it. 993) where the shape's right triangles are on the screen, for TriFly: the picture, and their corners in its own units
// (it. 994) every shape: its right triangles by name, each [the top of the standing leg, the right angle, the far end]
export type TriAnchors = { svg: SVGSVGElement | null; tris: Record<string, number[][]> };
export const angAt = (o: number[], a: number[], b: number[]) => { const u = [a[0] - o[0], a[1] - o[1]], v = [b[0] - o[0], b[1] - o[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])) || 1)))); };
// how far a word's box (its middle, half its width, half its height) is from a line; 0: the line goes through it
export function boxTo(x: number, y: number, hw: number, hh: number, g: number[][]): number {
  const x0 = g[0][0] - x, y0 = g[0][1] - y, dx = g[1][0] - g[0][0], dy = g[1][1] - g[0][1];
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, x0 + hw], [dx, hw - x0], [-dy, y0 + hh], [dy, hh - y0]]) { if (Math.abs(p) < 1e-9) { if (q < 0) { t0 = 2; break; } } else if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p); }
  if (t0 <= t1) return 0;
  const pt = (u: number, v: number) => Math.hypot(Math.max(0, Math.abs(u) - hw), Math.max(0, Math.abs(v) - hh)), l2 = dx * dx + dy * dy || 1;
  let best = Math.min(pt(x0, y0), pt(x0 + dx, y0 + dy));
  for (const sx of [-hw, hw]) for (const sy of [-hh, hh]) { const t = Math.max(0, Math.min(1, ((sx - x0) * dx + (sy - y0) * dy) / l2)); best = Math.min(best, Math.hypot(x0 + dx * t - sx, y0 + dy * t - sy)); }
  return best;
}
export const PY_H = '#c4a5ff', PY_E = '#ff9a3d', PY_S = '#4ff07f', PY_GREY = '#64748b';
// (it. 1107, Julian: "the words must not be confused: if h = 29 has a colour, its dotted line has the same") every line inside a solid has its colour,
// the same on every solid, for its word, for its right triangle and for its row of the sums: h purple, R (R′) orange, r (r′, d of a circle) green,
// the slant — s, g — blue, the edge e and the cube's d yellow, what crosses the inside — l, D — pink. A side (a, b) stays white
const LINE_C: Record<string, string> = { h: PY_H, R: PY_E, r: PY_S, s: '#38d6ff', g: '#38d6ff', e: '#ffe14d', d: '#ffe14d', l: '#ff86d3', D: '#ff86d3' };
export const colOf = (w: string): string => (/^a\/2/.test(w) ? PY_S : LINE_C[w.replace(/^\(/, '')[0]] ?? '#fff');
