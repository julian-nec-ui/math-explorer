"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", efa5fa87) The shape in real 3D, to grab and turn: dragging left /
// right turns it around its own axis (from the top it turns like a wheel), up / down around the side axis; two fingers
// twisting (or Shift + drag) around the axis that points at you. Let go while moving: it keeps turning a little. Glass
// faces sorted back to front; the rims and the side's outline split into seen (solid) and hidden (dashed) pieces again
// at every turn. The right triangle h – r – D in green #70DB70 (Julian: only that colour, thin, sharp — no dark line
// under it); the white diameter stops where the green radius starts (never two lines on top of each other). The labels
// outside the triangle; a label whose line points at you (too short to read) is left out
import { remK } from '../../math/remK';
import { KeyIcon } from '../../ui/KeyIcon';
import { calm, keyC } from './bigKey';
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { frView, type FrView, type PyrBase } from './pyrBases';
import { FR_DIST, frTurn, type FrKind } from './frTurn';
import { RIGHT, drawnH, marksOf, soft, type Mark, type VolT } from './volGeo';
import { bringFigure } from './bringFig';

export const VO_TRI = '#70DB70';
export const VO_COL: [string, string][] = [['#38bdf8', '#7dd3fc'], ['#6fbf8e', '#bfe8cd'], ['#f472b6', '#fbcfe8'], ['#a78bfa', '#ddd6fe'], ['#e6b85c', '#f6dca0'], ['#2dd4bf', '#99f6e4'], ['#f87171', '#fecaca']];
const COL = VO_COL;
const N = 56;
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
function hull(P: [number, number][]): [number, number][] {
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
const angAt = (o: number[], a: number[], b: number[]) => { const u = [a[0] - o[0], a[1] - o[1]], v = [b[0] - o[0], b[1] - o[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])) || 1)))); };
// how far a word's box (its middle, half its width, half its height) is from a line; 0: the line goes through it
function boxTo(x: number, y: number, hw: number, hh: number, g: number[][]): number {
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

export function VolSpin({ t, r, h, a = 4, b = 0, pyK = 'g', px = 300, turn, onTurn, still = false, frame, show, pb, anchors, cut, dots = false, dia = false, disk = false, water = 0, rl, hl, al, dl, vals }: { vals?: Record<string, string>; b?: number; pyK?: 'g' | 'D' | 'inv' | 'o'; dl?: string; water?: number; dia?: boolean; disk?: boolean; rl?: string; hl?: string; al?: string; dots?: boolean; cut?: string[]; pb?: PyrBase; t: VolT; r: number; h: number; a?: number; px?: number; turn: Turn; onTurn?: (t: Turn) => void; still?: boolean; frame?: BFrame | null; show?: Record<string, number>; anchors?: { current: TriAnchors | null } }): ReactElement {
  // (it. 962, Julian) Explain to Me draws each line right after it is named: `show` — how far each is drawn (0 … 1;
  // its label once it is whole); none given: all shown
  // (it. 1058) a frustum by hand: only the lines of its own Pythagoras (the slant, or the diagonal)
  // (it. 1059: the pyramid's from the centres — r, r′ to the middles of the sides, R, R′ to the corners; l from O′ to a corner)
  // (it. 1112: a pentagon, a hexagon: r always, its base is worked out from it)
  const many: Record<string, number> = vals && (pb?.id === 'penta' || pb?.id === 'hexa') ? { rb: 1 } : {};
  const FR_DEF: Record<string, number> | null = t === 5 ? (pyK === 'D' ? { h: 1, R: 1, r: 1, hD: 1, d: 1, D: 1 } : pyK === 'o' ? { h: 1, R: 1, r: 1, l: 1 } : { h: 1, R: 1, r: 1, hg: 1, g: 1 })
    : t === 6 ? (pyK === 'D' ? { h: 1, a: 1, b: 1, ...many, Rb: 1, Rt: 1, hD: 1, D: 1 } : pyK === 'o' ? { h: 1, a: 1, b: 1, ...many, Rb: 1, Rt: 1, l: 1 } : { h: 1, a: 1, b: 1, rb: 1, rt: 1, hg: 1, g: 1 }) : null;
  const sv = (key: string) => (show ? show[key] ?? 0 : FR_DEF ? FR_DEF[key] ?? 0 : 1);
  // (it. 1112, Julian: "write them on the picture once they are worked out") a line's letter with its value (`vals`); explaining, once its sum is done
  // (`show['=r']`). The lessons and the tests give none: there it may be the question
  const nv = (n: string) => (vals?.[n] && (!show || (show[`=${n}`] ?? 0) > 0) ? `${n} ${vals[n]}` : n);
  // (it. 1040, Julian: "the names of the edges flicker, they jerk — wait a little longer and move with them, welded on") each
  // word keeps the place it had along its line unless another is clearly better; a change of place glides (0.6 s)
  const wordMem = useRef(new Map<string, { i: number; last: number[]; from: number[] | null; t0: number }>());
  const [, wordTick] = useState(0);
  const gliding = useRef(false);
  useEffect(() => { if (!gliding.current) return; const id = requestAnimationFrame(() => wordTick(n => n + 1)); return () => cancelAnimationFrame(id); });
  gliding.current = false;
  // (it. 1043, Julian: "after a way is built, the section — circles, triangle inside — came all at once: bring it in smoothly")
  // the frames of How it is built over: what is drawn inside the shape and its words fade in (0.9 s)
  const hadFrame = useRef(!!frame), appearT0 = useRef(-1);
  if (hadFrame.current && !frame) appearT0.current = typeof performance !== 'undefined' ? performance.now() : 0;
  hadFrame.current = !!frame;
  const appearU = appearT0.current < 0 ? 1 : Math.min(1, ((typeof performance !== 'undefined' ? performance.now() : 0) - appearT0.current) / 900);
  if (appearU < 1) gliding.current = true;
  const appear = appearU * appearU * (3 - 2 * appearU);
  let secAt = -1;
  const secStart = () => { if (secAt < 0) secAt = out.length; };
  const mix = (p: V3, q: V3, f: number): V3 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
  const lk = frame?.look;
  // (the eye's distance: a frustum's two heights must look parallel)
  const DIST = t === 5 || t === 6 ? FR_DIST : 1400;
  const { ax, ay, az } = turn;
  const rot = (p: V3): V3 => {
    let [x, y, z] = p;
    let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  };
  const pr = (p: V3): V3 => { const q = rot(p), k = DIST / (DIST - q[2]); return [q[0] * k, -q[1] * k, q[2]]; };
  const seen = (n: V3) => rot(n)[2] > 0;
  // (it. 1040) where the right triangle's radius stands in the shape: 30° short of the start view's y-turn (20°), so that at the
  // start it points right and 30° back, as seen from above
  const SEC30 = 0.35 - Math.PI / 6;
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 4 || t === 6 ? pb : undefined, b);
  // (it. 1036) the angle of a circle's rightmost point at height y, as it is seen now
  const level = (y: number): number => { let best = 0, bx = -Infinity; for (let i = 0; i < 360; i++) { const q = (i / 360) * 2 * Math.PI, x = pr([R * Math.cos(q), y, R * Math.sin(q)])[0]; if (x > bx) { bx = x; best = q; } } return best; };
  // (the words keep the same size on the screen whatever the shape's size)
  // (the box: the shape turned any way fits in a circle of its half-diagonal, plus ~20px of room for the words)
  // (it. 964) a build frame that reaches further (sides lying flat): the box made bigger to hold it
  // (it. 977, Julian) the shape fills 85% of its box — the bigger of its width / height reaches 85%, the other in
  // proportion (never stretched) —, measured on the shape as it starts (turnStart), so it keeps its size while turned;
  // worked out again for new numbers or another shape. A build frame that reaches further (sides lying flat) may only
  // make it smaller (its reach must fit too)
  const st = turnStart(t, pb, { a, b, h, py: pyK });
  const rotAt = (p: V3, tu: Turn): V3 => {
    let [x, y, z] = p;
    let c = Math.cos(tu.ay), s2 = Math.sin(tu.ay);[x, z] = [x * c + z * s2, -x * s2 + z * c];
    c = Math.cos(tu.ax); s2 = Math.sin(tu.ax);[y, z] = [y * c - z * s2, y * s2 + z * c];
    c = Math.cos(tu.az); s2 = Math.sin(tu.az);[x, y] = [x * c - y * s2, x * s2 + y * c];
    return [x, y, z];
  };
  const ring = (rr: number, y: number, n = 48): V3[] => [...Array(n)].map((_, i) => [rr * Math.cos((i / n) * 2 * Math.PI), y, rr * Math.sin((i / n) * 2 * Math.PI)] as V3);
  const shapePts: V3[] = t === 5 ? [...ring(R, -H / 2), ...ring(RB, H / 2)] : t === 6 ? pyrPts(pb, a, A).flatMap(q => [[q[0], -H / 2, q[1]], [(q[0] * RB) / A, H / 2, (q[1] * RB) / A]] as V3[])
    : t === 3 ? [-1, 1].flatMap(y => [[-A, y * A, -A], [A, y * A, -A], [A, y * A, A], [-A, y * A, A]] as V3[])
    : t === 4 ? [...pyrPts(pb, a, A).map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]]
    : t === 2 ? [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].flatMap(f => ring(R * Math.sqrt(1 - f * f), R * f)).concat([[0, R, 0], [0, -R, 0]])
    : t === 1 ? [...ring(R, -H / 2), [0, H / 2, 0]] : [...ring(R, -H / 2), ...ring(R, H / 2)];
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  for (const p0 of shapePts) { const q = rotAt(p0, st), kk = DIST / (DIST - q[2]); const X = q[0] * kk, Y = -q[1] * kk; bx0 = Math.min(bx0, X); bx1 = Math.max(bx1, X); by0 = Math.min(by0, Y); by1 = Math.max(by1, Y); }
  const [box, setBox] = useState<[number, number]>([px, px]);
  const bw = Math.max(1, box[0]), bh = Math.max(1, box[1]);
  // (a frame's reach is measured against the pyramid's own size — volPlay's NORM —: at NORM the size is the fitted
  // one, so the picture zooms back smoothly into it as the last side comes up)
  const fitS = Math.min((0.85 * bw) / Math.max(1, bx1 - bx0), (0.85 * bh) / Math.max(1, by1 - by0));
  const norm = (Math.hypot(t === 3 || t === 4 || t === 6 ? A * Math.SQRT2 : R, H / 2) * 1.08) / 1.04;
  // (a net: from the shape's own size to the size at which it is seen whole)
  const netS = lk ? Math.min((0.94 * bw) / lk.w, (0.92 * bh) / lk.h) : fitS;
  // (and at every moment on the way nothing leaves the picture: what is drawn now, measured)
  const nb = lk ? (frame?.faces ?? []).reduce((o, f) => { for (const p of f.p) { const q = pr(p); o[0] = Math.min(o[0], q[0]); o[1] = Math.max(o[1], q[0]); o[2] = Math.min(o[2], q[1]); o[3] = Math.max(o[3], q[1]); } return o; }, [1e9, -1e9, 1e9, -1e9]) : null;
  const sc = lk && nb ? Math.min(1 / ((1 - lk.k) / fitS + lk.k / netS), (0.93 * bw) / Math.max(1, nb[1] - nb[0]), (0.93 * bh) / Math.max(1, nb[3] - nb[2])) : frame?.reach ? fitS * Math.min(1, norm / frame.reach) : fitS;
  const vbW = bw / sc, vbH = bh / sc;
  const hold = (v: number, size: number, lo: number, hi: number) => Math.min(lo - 0.03 * size, Math.max(hi - 0.97 * size, v));
  const vbX0 = (bx0 + bx1) / 2 + (lk ? (lk.cx - (bx0 + bx1) / 2) * lk.k : 0) - vbW / 2, vbY0 = (by0 + by1) / 2 + (lk ? (-lk.cy - (by0 + by1) / 2) * lk.k : 0) - vbH * (0.47 + (lk ? 0.03 * lk.k : 0));
  const vbX = nb ? hold(vbX0, vbW, nb[0], nb[1]) : vbX0, vbY = nb ? hold(vbY0, vbH, nb[2], nb[3]) : vbY0;
  const k = 1 / sc, fs = (px < 320 ? 12.5 : 15) * remK() * k;
  const [c0, c1] = COL[t];
  const out: ReactElement[] = [];
  let key = 0;
  const pts = (ps: V3[]) => ps.map(p => pr(p)).map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  // a 3D curve, cut in seen (solid) and hidden (dashed) pieces
  const curve = (ps: V3[], front: (i: number) => boolean, col: string, w: number, closed = true, op = 1) => {
    const n = closed ? ps.length : ps.length - 1;
    let cur: V3[] = [], cf: boolean | null = null;
    const flush = () => { if (cur.length > 1) out.push(<polyline key={key++} points={cur.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={(cf ? w : Math.max(1.3, w * 0.75)) * k} strokeDasharray={cf ? undefined : `${5 * k} ${4 * k}`} opacity={(cf ? 1 : 0.88) * op} strokeLinecap={cf ? 'round' : 'butt'} />); cur = []; };
    for (let i = 0; i < n; i++) { const f = front(i), a = pr(ps[i]), b = pr(ps[(i + 1) % ps.length]); if (f !== cf) { flush(); cf = f; } if (!cur.length) cur.push(a); cur.push(b); }
    flush();
  };
  const tri = (a: V3, b: V3, front = false, col = VO_TRI) => { const p = pr(a), q = pr(b); out.push(<line key={key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={(front ? 2.2 : 1.9) * k} strokeDasharray={front ? undefined : `${6 * k} ${4 * k}`} />); };
  const len = (a: V3, b: V3) => { const p = pr(a), q = pr(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) / k; };
  // (Julian, it. 993: h, R, s were crowded) each word tries places along its own line, on both sides, a little farther out
  // each time, and keeps the one farthest from every other line and word (near its line, near its middle). (it. 1025) on
  // every shape; a word is as wide as it is — not a circle —, never over its own line, never past the picture's edge; and
  // the lines and words still to come count too: a word already written does not jump when the next line is drawn
  const segs: number[][][] = [], placed: number[][] = [], faint = new Set<number[][]>(); // (`faint`: the base's thin grey lines — a word may rather stand on one of them than on an edge)
  const seg = (p: V3, q: V3) => { segs.push([pr(p), pr(q)]); return segs.length - 1; };
  const word = (key2: string, x: number, y: number, s: string, fill: string, size: number) => <text key={key2} data-vo-word={s} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={size} fontWeight={800} fill={fill} style={{ paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 2.2 * k, strokeLinejoin: 'round', fontFamily: 'Inter, system-ui, sans-serif' }}>{s}</text>;
  const put = (s: string, cands: { p: number[]; pen: number }[], own: number, fill: string, size: number, on: boolean) => {
    const hw = (s.length * 0.29 + 0.12) * size, hh = 0.5 * size;
    const mem = wordMem.current.get(s);
    let at = cands[0].p, best = -Infinity, bi = 0;
    for (let ci = 0; ci < cands.length; ci++) {
      const c = cands[ci];
      const [x, y] = c.p;
      // (it. 1108, Julian: "each word exactly by its own line") `mine`: how far its own line is; another line under it, or nearer than its own: hardly ever
      let d = Infinity, mine = Infinity, near = Infinity;
      segs.forEach((g, i) => {
        const e = boxTo(x, y, hw, hh, g);
        if (i === own) { mine = e; if (e < 1.5 * k) d = Math.min(d, e - 6 * k); return; }
        if (!faint.has(g)) near = Math.min(near, e);
        d = Math.min(d, e < 0.8 * k ? (faint.has(g) ? -3 : -14) * k : e);
      });
      // (two words on top of each other: the worst of all)
      placed.forEach(q => { const gx = Math.abs(q[0] - x) - q[2] - hw, gy = Math.abs(q[1] - y) - q[3] - hh, e = Math.max(gx, gy); d = Math.min(d, e < 2 * k ? (e - 2 * k) * 3 - 8 * k : e); });
      const off = Math.max(0, vbX + 2 * k - (x - hw), x + hw - (vbX + vbW - 2 * k)) + Math.max(0, vbY + 2 * k - (y - hh), y + hh - (vbY + vbH - 2 * k));
      const sc2 = Math.min(d, 9 * k) - c.pen - off * 3 - (own >= 0 && near < mine ? Math.min(8 * k, (mine - near) * 1.2) : 0) + (mem && mem.i === ci ? 7 * k : 0);
      if (sc2 > best) { best = sc2; at = c.p; bi = ci; }
    }
    // (the same place: welded to its line, exactly; another: from where it was shown, eased)
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    let m = mem;
    if (!m) { m = { i: bi, last: at, from: null, t0: now }; wordMem.current.set(s, m); }
    else if (m.i !== bi || (!m.from && Math.hypot(at[0] - m.last[0], at[1] - m.last[1]) > 20 * k)) { m.from = m.last; m.t0 = now; m.i = bi; } // (or its side of the line turned over)
    let shown = at;
    if (m.from) {
      const u = Math.min(1, (now - m.t0) / 600), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      shown = [m.from[0] + (at[0] - m.from[0]) * e, m.from[1] + (at[1] - m.from[1]) * e];
      if (u < 1) gliding.current = true; else m.from = null;
    }
    m.last = shown;
    placed.push([at[0], at[1], hw, hh]);
    if (on) out.push(word(`w${key++}`, shown[0], shown[1], s, fill, size));
  };
  // the places for a word along the line p–q: on the side away from `o` first
  // (it. 1043, Julian: "the pyramid's words at different levels, so they never crowd") `pf`: where along its line a word would
  // rather stand (0.5 the middle)
  const beside = (own: number, s: string, o?: number[], inner = 5, pf = 0.5, far = false) => {
    const [p, q] = segs[own], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    let ux = -dy / l, uy = dx / l;
    if (o && ux * (o[0] - (p[0] + q[0]) / 2) + uy * (o[1] - (p[1] + q[1]) / 2) > 0) { ux = -ux; uy = -uy; }
    const base = (s.length * 0.29 + 0.12) * fs * Math.abs(ux) + 0.5 * fs * Math.abs(uy) + 6 * k, cands: { p: number[]; pen: number }[] = [];
    [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, 0.4, 0.5].map(d => Math.min(0.85, Math.max(0.15, pf + d))).forEach(f => (far ? [0.85, 1, 1.35, 1.8, 2.4, 3] : [0.85, 1, 1.35, 1.8]).forEach((m, mi) => [1, -1].forEach(sd => cands.push({ p: [p[0] + dx * f + ux * base * m * sd, p[1] + dy * f + uy * base * m * sd], pen: [0.5, 0, 3, 6.5, 8, 9.5][mi] * k + Math.abs(f - pf) * (pf === 0.5 ? 8 : 24) * k + (o && sd < 0 ? inner * k : 0) }))));
    return cands;
  };
  // (the shape's words: put when all its lines are known)
  const wait: { own: number; o: number[]; s: string; on: boolean; c: string }[] = [];
  const away = (a: V3, b: V3, o: V3, s: string, on: boolean, c = colOf(s)) => { const own = seg(a, b); if (len(a, b) > 24) wait.push({ own, o: pr(o), s, on, c }); };
  const putAll = () => wait.forEach(w => put(w.s, beside(w.own, w.s, w.o, 5, 0.5, /^[Rr]′/.test(w.s)), w.own, w.c, fs, w.on));
  // (it. 1013) the right angle at c, its two sides along u and w (each as long as it is drawn)
  const right = (c: V3, u: V3, w: V3) => { const at = (i: number, j: number) => [0, 1, 2].map(n => c[n] + u[n] * i + w[n] * j) as V3; out.push(<polygon key={key++} points={pts([c, at(1, 0), at(1, 1), at(0, 1)])} fill={RIGHT} fillOpacity={0.22} />, <polyline key={key++} points={pts([at(1, 0), at(1, 1), at(0, 1)])} fill="none" stroke={RIGHT} strokeWidth={1.7 * k} strokeLinejoin="miter" />); };
  // (it. 1036: along the radius, which is not on x any more)
  const corner = (c: V3, s: number, d: V3 = [1, 0, 0]) => right(c, [0, s, 0], [s * d[0], s * d[1], s * d[2]]);
  const circ = (y: number, rr: number): V3[] => [...Array(N)].map((_, i) => { const a = (i / N) * 2 * Math.PI; return [rr * Math.cos(a), y, rr * Math.sin(a)]; });

  let ancPts: Omit<TriAnchors, 'svg'> | null = null;
  // (it. 1003) the two ends of each line, lit before it is drawn (see marksOf)
  const ends: Record<string, Mark[]> = {};
  const end = (p: V3, ...cr: [V3, V3][]): Mark => ({ p: pr(p), cross: cr.map(c => [pr(c[0]), pr(c[1])]) });
  const Lt: V3 = [-0.45, 0.6, 0.65];
  const glass = (F: { p: V3[]; n: V3; cap?: boolean; o?: number; c?: string; two?: number }[]) => F.map(f => ({ f, rn: rot(f.n), z: f.p.reduce((s, p) => s + rot(p)[2], 0) / f.p.length })).sort((x, y) => x.z - y.z).forEach(({ f, rn }) => {
    const lit = Math.max(0, rn[0] * Lt[0] + rn[1] * Lt[1] + rn[2] * Lt[2]), front = rn[2] > 0, edge = Math.min(1, Math.abs(rn[2]) * 3);
    const op = (f.cap ? 0.16 : front ? 0.12 + lit * 0.22 : 0.06 + (f.two ?? 0) * (0.06 + 0.22 * Math.max(0, -(rn[0] * Lt[0] + rn[1] * Lt[1] + rn[2] * Lt[2])))) * (f.cap ? 1 : 0.35 + 0.65 * edge) * (f.o ?? 1);
    out.push(<polygon key={key++} points={pts(f.p)} fill={f.c ?? c0} fillOpacity={op} stroke="none" />);
  });
  if (frame) {
    // ——— a frame of "How it is built" ———
    glass(frame.faces ?? []);
    (frame.lines ?? []).forEach(L => (L.o ?? 1) > 0.01 && curve(L.p, i => { if (L.front) return L.front(i); if (L.nrm) return L.nrm(i).some(seen); if (L.nn) return L.nn.some(seen); if (!L.ring) return true; const q = L.p[i], w = L.p[(i + 1) % L.p.length], mx = (q[0] + w[0]) / 2, mz = (q[2] + w[2]) / 2, l = Math.hypot(mx, mz) || 1; return seen([mx / l, 0, mz / l]); }, L.c ?? c1, L.w ?? 2.2, !!L.closed, L.o ?? 1));
    (frame.flat ?? []).forEach(F => (F.o ?? 1) > 0.01 && out.push(<polygon key={key++} points={pts(F.p)} fill="#fde68a" fillOpacity={0.55 * (F.o ?? 1)} stroke="#fff" strokeOpacity={F.o ?? 1} strokeWidth={2 * k} strokeLinejoin="round" />));
    (frame.dots ?? []).forEach(d => { const q = pr(d); out.push(<circle key={key++} cx={q[0]} cy={q[1]} r={4.5 * k} fill="#fff" opacity={frame.dotO ?? 1} />); });
    (frame.labels ?? []).forEach(L0 => {
      if ((L0.o ?? 1) <= 0.01) return;
      const S = fs * (L0.z ?? 1), wide = (s: string) => (s.length * 0.29 + 0.1) * S, vz = L0.v && L0.m ? Math.min(1, L0.m[0] / wide(L0.v)) : 0, two = !!vals && L0.m !== undefined && L0.m[1] >= 1.3 * S && vz >= 0.74, one = !two && !!vals && !!L0.v && !!L0.m && L0.m[1] >= 0.6 * S && wide(`${L0.s} ${L0.v}`) <= L0.m[0];
      const q0 = pr(L0.p);
      (two ? [{ ...L0, dy: -0.58 }, { ...L0, s: L0.v!, z: (L0.z ?? 1) * vz, dy: 0.62 }] : [{ ...L0, s: one ? `${L0.s} ${L0.v}` : L0.s, dy: 0 }]).forEach(L => { const q = [q0[0], q0[1] + L.dy * S]; out.push(<text key={key++} x={q[0]} y={q[1]} textAnchor={L.end ? 'end' : 'middle'} dominantBaseline="middle" fontSize={fs * (L.z ?? 1)} fontWeight={800} fill={L.ghost ? 'transparent' : L.c ?? '#fff'} aria-hidden={L.ghost || undefined} opacity={L.o ?? 1} style={L.ghost ? undefined : { paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 2.2 * k, strokeLinejoin: 'round', fontFamily: 'Inter, system-ui, sans-serif' }}>{L.s}</text>); });
    });
  } else if (t === 5) {
    // ——— (it. 1058, Julian: "the cone frustum as the cylinder, cone, pyramid: the small radius, the big one, how it is built, the
    // two radii worked out with the slant and the diagonal") a cone with its tip cut off: the big circle R at the bottom, the
    // small one at the top; its right triangles: the drop from the top edge straight down (as long as h), R − r on the floor
    // and the slant g on the side; or the drop from the top edge on the far side, R + r across the floor and the diagonal D
    // inside. All fixed in the shape at SEC30, like the cylinder's (they turn with it) ———
    const sl = Math.atan2(R - RB, H);
    const sideN = (i: number): V3 => { const m = ((i + 0.5) / N) * 2 * Math.PI; return [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)]; };
    const F: { p: V3[]; n: V3; cap?: boolean }[] = [];
    for (let i = 0; i < N; i++) { const a0 = (i / N) * 2 * Math.PI, b0 = ((i + 1) / N) * 2 * Math.PI; F.push({ p: [[R * Math.cos(a0), -H / 2, R * Math.sin(a0)], [R * Math.cos(b0), -H / 2, R * Math.sin(b0)], [RB * Math.cos(b0), H / 2, RB * Math.sin(b0)], [RB * Math.cos(a0), H / 2, RB * Math.sin(a0)]], n: sideN(i) }); }
    F.push({ p: circ(H / 2, RB), n: [0, 1, 0], cap: true }, { p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
    glass(F);
    curve(circ(-H / 2, R), i => seen(sideN(i)) || seen([0, -1, 0]), c1, 2.2);
    curve(circ(H / 2, RB), i => seen(sideN(i)) || seen([0, 1, 0]), c1, 2.2);
    const sides2: number[][][] = [];
    for (let i = 0; i < N; i++) { if (seen(sideN(i)) !== seen(sideN((i + 1) % N))) { const q = ((i + 1) / N) * 2 * Math.PI, sd: V3[] = [[R * Math.cos(q), -H / 2, R * Math.sin(q)], [RB * Math.cos(q), H / 2, RB * Math.sin(q)]]; curve(sd, () => true, c1, 2.2, false); sides2.push(sd.map(p => pr(p))); } }
    const lv = level(-H / 2), ec = Math.cos(SEC30), es = Math.sin(SEC30);
    secStart();
    curve([[0, -H / 2, 0], [R * Math.cos(lv), -H / 2, R * Math.sin(lv)]], () => false, '#fff', 1.6, false);
    const Bc: V3 = [0, -H / 2, 0], T: V3 = [0, H / 2, 0], E: V3 = [R * ec, -H / 2, R * es], Et: V3 = [RB * ec, H / 2, RB * es], Fg: V3 = [RB * ec, -H / 2, RB * es];
    const Eo: V3 = [-RB * ec, H / 2, -RB * es], Fo: V3 = [-RB * ec, -H / 2, -RB * es];
    segs.push(...sides2);
    ancPts = { tris: { g: [pr(Et), pr(Fg), pr(E)], D: [pr(Eo), pr(Fo), pr(E)], l: [pr(T), pr(Bc), pr(E)] } };
    const cross = (y: number, rr: number): [V3, V3][] => [[[-rr, y, 0], [rr, y, 0]], [[0, y, -rr], [0, y, rr]]];
    Object.assign(ends, { h: [end(T, ...cross(H / 2, RB)), end(Bc, ...cross(-H / 2, R))], R: [end(Bc, ...cross(-H / 2, R)), end(E)], r: [end(T, ...cross(H / 2, RB)), end(Et)], g: [end(Et), end(E)], hg: [end(Et), end(Fg)], D: [end(Eo), end(E)], hD: [end(Eo), end(Fo)], d: [end(Fo), end(E)], l: [end(T, ...cross(H / 2, RB)), end(E)] });
    Object.keys(ends).forEach(k2 => { if (!show && !(sv(k2) > 0)) delete ends[k2]; });
    const gSeen = seen([ec * Math.cos(sl), Math.sin(sl), es * Math.cos(sl)]);
    if (sv('h') > 0) tri(T, mix(T, Bc, sv('h')), false, PY_H);
    if (sv('d') > 0) tri(Fo, mix(Fo, E, sv('d')), false, PY_S);
    if (sv('R') > 0) tri(Bc, mix(Bc, E, sv('R')), false, PY_E);
    if (sv('r') > 0) tri(T, mix(T, Et, sv('r')), seen([0, 1, 0]), PY_S);
    if (sv('hg') > 0) tri(Et, mix(Et, Fg, sv('hg')), false, PY_H);
    if (sv('g') > 0) tri(Et, mix(Et, E, sv('g')), gSeen, colOf('g'));
    if (sv('hD') > 0) tri(Eo, mix(Eo, Fo, sv('hD')), false, PY_H);
    if (sv('D') > 0) tri(Eo, mix(Eo, E, sv('D')), false, colOf('D'));
    // (it. 1059, Julian: "from the centres of the two circles to the big one's edge: Pythagoras with h, R and that line")
    if (sv('l') > 0) tri(T, mix(T, E, sv('l')), false, colOf('l'));
    const cz = Math.min(R, H) * 0.14;
    if (sv('h') >= 1 && sv('R') >= 1) corner(Bc, cz, [ec, 0, es]);
    if (sv('hg') >= 1) corner(Fg, cz, [ec, 0, es]);
    if (sv('hD') >= 1) corner(Fo, cz, [ec, 0, es]);
    away(Bc, T, E, hl ?? `h = ${h}`, sv('h') >= 1);
    away(Bc, E, T, `R = ${r}`, sv('R') >= 1);
    away(T, Et, Bc, rl ?? `r = ${b}`, sv('r') >= 1);
    if (sv('g') > 0) away(Et, E, Bc, nv('g'), sv('g') >= 1);
    if (sv('D') > 0) away(Eo, E, T, nv('D'), sv('D') >= 1);
    if (sv('l') > 0) away(T, E, Bc, nv('l'), sv('l') >= 1);
    putAll();
  } else if (t >= 3) {
    // ——— the cube and the square pyramid: corners, faces (outward normals), edges between two faces ———
    // (it. 964) the pyramid on any base: its corners (real lengths) scaled like the square's, a little smaller if wider
    const bp = t === 4 || t === 6 ? pyrPts(pb, a, A) : [];
    const nb = bp.length;
    const lo6 = -H / 2, hi6 = H / 2;
    const V: V3[] = t === 3 ? [[-A, -A, -A], [A, -A, -A], [A, -A, A], [-A, -A, A], [-A, A, -A], [A, A, -A], [A, A, A], [-A, A, A]]
      : t === 6 ? [...bp.map(q => [q[0], lo6, q[1]] as V3), ...bp.map(q => [(q[0] * RB) / A, hi6, (q[1] * RB) / A] as V3)] : [...bp.map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]];
    const FI = t === 6 ? [[...Array(nb).keys()], [...Array(nb).keys()].map(i => nb + nb - 1 - i), ...[...Array(nb).keys()].map(i => [i, (i + 1) % nb, nb + ((i + 1) % nb), nb + i])] : t === 3 ? [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]] : [[...Array(nb).keys()], ...[...Array(nb).keys()].map(i => [i, nb, (i + 1) % nb])];
    const cen = V.reduce((s, p) => [s[0] + p[0] / V.length, s[1] + p[1] / V.length, s[2] + p[2] / V.length] as V3, [0, 0, 0] as V3);
    const faces = FI.map(ix => {
      const p = ix.map(i => V[i]), u1 = p[1].map((v, j) => v - p[0][j]), v1 = p[2].map((v, j) => v - p[0][j]);
      let n: V3 = [u1[1] * v1[2] - u1[2] * v1[1], u1[2] * v1[0] - u1[0] * v1[2], u1[0] * v1[1] - u1[1] * v1[0]];
      const L = Math.hypot(...n); n = n.map(v => v / L) as V3;
      const c = p.reduce((s, q) => s.map((v, j) => v + q[j] / p.length) as V3, [0, 0, 0] as V3);
      if (n[0] * (c[0] - cen[0]) + n[1] * (c[1] - cen[1]) + n[2] * (c[2] - cen[2]) < 0) n = n.map(v => -v) as V3;
      return { ix, p, n };
    });
    glass(faces);
    const E = new Map<string, { v: number[]; f: number[] }>();
    faces.forEach((f, fi) => f.ix.forEach((v, j) => { const w = f.ix[(j + 1) % f.ix.length], kk = `${Math.min(v, w)}-${Math.max(v, w)}`; if (!E.has(kk)) E.set(kk, { v: [v, w], f: [] }); E.get(kk)!.f.push(fi); }));
    // (Julian) the cube's edge that is also the triangle's side a: only the green line there, never two lines on top of each other
    // (it. 993, Julian: thinner) a pyramid on a picked base: its edges thinner, and the edge that is e drawn as e (orange)
    const pv = t === 4 && pb ? pb.view : null;
    const seg2: number[][][] = [], edgeIx = new Map<string, number>();
    E.forEach((e, kk) => {
      // (it. 1013, Julian: a dashed line has nothing behind it) an edge that a line is drawn on: only what is not drawn yet
      const rest = (from: V3, to: V3, how: number) => { if (how < 1) curve([mix(from, to, how), to], () => e.f.some(fi => seen(faces[fi].n)), c1, pv ? 1.4 : 2.2, false); };
      if (t === 3 && e.v.includes(2) && e.v.includes(6) && sv('a') > 0) { rest(V[6], V[2], sv('a')); return; }
      if (pv) { const p = pr(V[e.v[0]]), q = pr(V[e.v[1]]); edgeIx.set(kk, seg2.length); seg2.push([p, q]); if (e.v.includes(nb) && e.v.includes(pv.vi % nb) && sv('e') > 0) { rest(V[nb], V[pv.vi % nb], sv('e')); return; } }
      const vis = e.f.some(fi => seen(faces[fi].n)); curve([V[e.v[0]], V[e.v[1]]], () => vis, c1, pv ? 1.4 : 2.2, false);
    });
    secStart();
    if (t === 3) {
      // the bottom diagonal d, the vertical edge a, the long diagonal D: a right triangle
      const P0 = V[0], P2 = V[2], P6 = V[6];
      ancPts = { tris: { d: [pr(V[0]), pr(V[1]), pr(V[2])], D: [pr(P6), pr(P2), pr(P0)] } };
      Object.assign(ends, { d: [end(P0), end(P2)], a: [end(P6), end(P2)], D: [end(P6), end(P0)] });
      if (sv('d') > 0) tri(P0, mix(P0, P2, sv('d')), seen([0, -1, 0]), colOf('d'));
      if (sv('a') > 0) tri(P6, mix(P6, P2, sv('a')), seen(faces[3].n) || seen(faces[4].n), '#fff');
      if (sv('D') > 0) tri(P6, mix(P6, P0, sv('D')), false, colOf('D'));
      const s = A * 0.29, d: V3 = [-Math.SQRT1_2, 0, -Math.SQRT1_2];
      if (sv('d') >= 1 && sv('a') >= 1) right(P2, [0, s, 0], [d[0] * s, 0, d[2] * s]);
      away(P2, P6, P0, al ?? `a = ${a}`, sv('a') >= 1);
      if (sv('d') > 0 || show) away(P0, P2, P6, nv('d'), sv('d') >= 1);
      if (sv('D') > 0 || show) away(P0, P6, P2, nv('D'), sv('D') >= 1);
      putAll();
    } else if (t === 6) {
      // ——— (it. 1058–1059) the pyramid frustum on any base: the top the same shape, smaller (×k), right above. From the centres:
      // h joins O and O′; r from O to the middle M of a side, r′ from O′ to the middle M′ of the top's — the right trapezoid O M M′ O′
      // —, the drop from M′ straight down (as long as h) and the slanted height s from M′ to M on that face; or R, R′ to a corner
      // and its drop, and the edge e; or l from O′ to a bottom corner over R ———
      const id5 = pb?.id, kk = RB / A, vw = pb && frAt(pb, { a, b, h, py: pyK }), fi = (vw?.fi ?? 2) % nb, vi = (vw?.vi ?? 2) % nb;
      const O: V3 = [0, lo6, 0], T6: V3 = [0, hi6, 0], P1 = V[fi], P2 = V[(fi + 1) % nb];
      const ex6 = P2[0] - P1[0], ez6 = P2[2] - P1[2], tt = -(P1[0] * ex6 + P1[2] * ez6) / (ex6 * ex6 + ez6 * ez6), M: V3 = [P1[0] + ex6 * tt, lo6, P1[2] + ez6 * tt];
      const Mt: V3 = [M[0] * kk, hi6, M[2] * kk], Fs: V3 = [Mt[0], lo6, Mt[2]], Vc = V[vi], Vt = V[nb + vi], Fe: V3 = [Vt[0], lo6, Vt[2]];
      ancPts = { tris: { s: [pr(Mt), pr(Fs), pr(M)], e: [pr(Vt), pr(Fe), pr(Vc)], l: [pr(T6), pr(O), pr(Vc)] } };
      const co = end(O), ct = end(T6);
      Object.assign(ends, { h: [ct, co], rb: [co, end(M)], rt: [ct, end(Mt)], g: [end(Mt), end(M)], hg: [end(Mt), end(Fs)], Rb: [co, end(Vc)], Rt: [ct, end(Vt)], D: [end(Vt), end(Vc)], hD: [end(Vt), end(Fe)], l: [ct, end(Vc)] });
      Object.keys(ends).forEach(k2 => { if (!show && !(sv(k2) > 0)) delete ends[k2]; });
      const sSeen = seen(faces[2 + fi].n), eSeen = seen(faces[2 + vi].n) || seen(faces[2 + ((vi + nb - 1) % nb)].n);
      const ln6 = (p0: V3, q0: V3, key6: string, col: string, solid = false, w = 2) => { const f = sv(key6); if (f <= 0) return; const p = pr(p0), q = pr(mix(p0, q0, f)); out.push(<line key={key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={(solid ? w : w * 0.95) * k} strokeDasharray={solid ? undefined : `${6 * k} ${4 * k}`} strokeLinecap={solid ? 'round' : 'butt'} />); };
      // (it. 1107: its edges too: no word on one of them)
      E.forEach(e => segs.push([pr(V[e.v[0]]), pr(V[e.v[1]])]));
      if ((id5 === 'penta' || id5 === 'hexa') && (show ? (show.tri1 ?? 0) > 0 : !!vals && sv('rb') > 0)) out.push(<polygon key={key++} points={pts([O, V[fi], V[(fi + 1) % nb]])} fill={PY_S} fillOpacity={0.2} stroke="none" />);
      ln6(T6, O, 'h', PY_H);
      ln6(O, M, 'rb', PY_S); ln6(T6, Mt, 'rt', PY_S, seen([0, 1, 0]));
      ln6(Mt, Fs, 'hg', PY_H); ln6(Mt, M, 'g', colOf('s'), sSeen, 2.2);
      ln6(O, Vc, 'Rb', PY_E); ln6(T6, Vt, 'Rt', PY_E, seen([0, 1, 0]));
      ln6(Vt, Fe, 'hD', PY_H); ln6(Vt, Vc, 'D', colOf('e'), eSeen, 2.2);
      ln6(T6, Vc, 'l', colOf('l'));
      const cz = Math.min(A, H) * 0.14, unit = (p: V3, q: V3): V3 => { const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
      const mk6 = (c: V3, u: V3, w: V3) => right(c, u.map(v => v * cz) as V3, w.map(v => v * cz) as V3);
      if (sv('h') >= 1 && sv('rb') >= 1) mk6(O, [0, 1, 0], unit(O, M));
      if (sv('h') >= 1 && sv('Rb') >= 1 && sv('rb') <= 0) mk6(O, [0, 1, 0], unit(O, Vc));
      if (sv('hg') >= 1) mk6(Fs, [0, 1, 0], unit(Fs, M));
      if (sv('hD') >= 1) mk6(Fe, [0, 1, 0], unit(Fe, Vc));
      [[O, PY_H, sv('h') >= 1], [T6, PY_H, sv('h') >= 1]].forEach(([p0, c, on]) => { if (on) { const q = pr(p0 as V3); out.push(<circle key={key++} cx={q[0]} cy={q[1]} r={2.4 * k} fill={c as string} />); } });
      // the words: the bottom edge(s) as the pyramid's, b on the top for a square, then the lines'
      // (it. 1112: each number on a side of its own length — of its equal ones the nearest to us, not the one with M —, and the same side on top, half as
      // long; a rhombus: its numbers are its two diagonals, thin and grey on the floor)
      const nearE = (L: number[]) => L.map(j => ({ j, y: -rotAt(mix(V[j], V[(j + 1) % nb], 0.5), st)[1] - (j === fi && sv('rb') > 0 ? 1e4 : 0) })).sort((x, y) => y.y - x.y)[0].j;
      // (on top: not the side the line h runs behind — h stands at x = 0 —, nor one where r′ or R′ ends)
      const used = (j: number) => (pyK === 'D' || pyK === 'o' ? j === vi || (j + 1) % nb === vi : j === fi);
      const topE = (L: number[]) => L.map(j => { const p = rotAt(V[nb + j], st), q = rotAt(V[nb + ((j + 1) % nb)], st), mx = (p[0] + q[0]) / 2; return { j, y: -(p[1] + q[1]) / 2 - (Math.abs(mx) < 0.3 * Math.abs(p[0] - q[0]) ? 1e4 : 0) - (used(j) ? 1e4 : 0) }; }).sort((x, y) => y.y - x.y)[0].j;
      const allE = [...Array(nb).keys()], id6 = pb?.id ?? 'square';
      if (id6 === 'rhombus' && pb) {
        const p4 = V.slice(0, 4).map(q => pr(q));
        [[1, 3, `d₁ = ${a + 2}`], [2, 0, `d₂ = ${a}`]].forEach(([i, j2, txt]) => { const p = p4[i as number], q = p4[j2 as number]; if (sv('a') <= 0) return; out.push(<line key={key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#94a3b8" strokeWidth={1 * k} strokeDasharray={`${4 * k} ${4 * k}`} opacity={0.75} />); const far = i === vi || i === (vi + 2) % 4 ? (vi + 2) % 4 : i as number; const own = seg(O, V[far]); faint.add(segs[own]); wait.push({ own, o: pr(T6), s: txt as string, on: sv('a') >= 1, c: '#cbd5e1' }); });
      } else {
        const lab6: [number[], string][] = id6 === 'square' || !pb ? [[allE, `a = ${a}`]] : pb.edges(a).map(([i0, txt]) => [id6 === 'tri' ? [i0] : id6 === 'rect' ? [i0, (i0 + 2) % nb] : allE, txt]);
        lab6.forEach(([L, txt], n6) => {
          const eb = nearE(L), et = topE(L);
          away(V[eb], V[(eb + 1) % nb], O, n6 ? txt : al ?? txt, sv('a') >= 1, '#fff');
          if (n6) return;
          const m6 = /^(\S+) = ([\d.]+)$/.exec(txt);
          away(V[nb + et], V[nb + ((et + 1) % nb)], T6, id6 === 'square' || !m6 ? `b = ${b}` : `${m6[1]}′ = ${+(Number(m6[2]) * kk).toFixed(2)}`, id6 === 'square' ? sv('b') >= 1 : sv('b') >= 1 && sv('a') >= 1, '#fff');
        });
      }
      away(T6, O, M, hl ?? `h = ${h}`, sv('h') >= 1);
      if (sv('rb') > 0) away(O, M, T6, nv('r'), sv('rb') >= 1);
      if (vals?.c && sv('rb') > 0) away(P1, P2, O, `c ${vals.c}`, !show || (show['=c'] ?? 0) > 0, '#fff');
      if (sv('rt') > 0) away(T6, Mt, O, nv('r′'), sv('rt') >= 1);
      if (sv('g') > 0) away(Mt, M, O, nv('s'), sv('g') >= 1);
      if (sv('Rb') > 0) away(O, Vc, T6, nv('R'), sv('Rb') >= 1);
      if (sv('Rt') > 0) away(T6, Vt, O, nv('R′'), sv('Rt') >= 1);
      if (sv('D') > 0) away(Vt, Vc, O, nv('e'), sv('D') >= 1);
      if (sv('l') > 0) away(T6, Vc, O, nv('l'), sv('l') >= 1);
      putAll();
    } else if (pv && pb) {
      // ——— (it. 993, Julian — mock-ups "pyramid: all bases, best view" v1…v6) the pyramid on any base, its right
      // triangles inside: the height h (purple), R from the centre O to a corner and the edge e over it (orange), r from
      // O straight to a side and the slanted height s over it (green) — dashed inside the pyramid, e and s solid on a face
      // we see, dashed behind; the base's diagonals / radii thin and grey (as Julian picked them for each base); the right
      // angles at O and M; every word put where it stands clearest, beside its own line ———
      const T0 = V[nb], O: V3 = [0, -H / 2, 0], vi = pv.vi % nb, fi = pv.fi % nb, Vi = V[vi], P1 = V[fi], P2 = V[(fi + 1) % nb];
      const ex = P2[0] - P1[0], ez = P2[2] - P1[2], tt = -(P1[0] * ex + P1[2] * ez) / (ex * ex + ez * ez), M: V3 = [P1[0] + ex * tt, -H / 2, P1[2] + ez * tt];
      ancPts = { tris: { e: [pr(T0), pr(O), pr(Vi)], s: [pr(T0), pr(O), pr(M)] } };
      // (the centre O shown by the base's diagonals, where it has them)
      const co = nb === 4 ? end(O, [V[0], V[2]], [V[1], V[3]]) : end(O);
      Object.assign(ends, { h: [end(T0), co], R: [co, end(Vi)], e: [end(T0), end(Vi)], r: [co, end(M)], s: [end(T0), end(M)] });
      // (the radius / half diagonal left out: worked out once, on the pyramid as it first shows itself — it stays the same
      // line while turned)
      let skip = -1;
      if (pv.extra === 'tri' || pv.extra === 'hex') {
        const s2 = bp.map(q => { const w = rotAt([q[0], -H / 2, q[1]], st); return [w[0], -w[1]]; });
        let best = Infinity;
        s2.forEach((p, i) => { if (i === vi) return; const g = pv.extra === 'hex' ? p[0] : angAt(p, s2[(i + 1) % nb], s2[(i + nb - 1) % nb]); if (g < best) { best = g; skip = i; } });
      }
      const ln = (p0: V3, q0: V3, col: string, w: number, solid: boolean): number => {
        const p = pr(p0), q = pr(q0); seg2.push([p, q]); if (col === PY_GREY) faint.add(seg2[seg2.length - 1]);
        out.push(<line key={key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={(solid ? w : w * 0.95) * k} strokeDasharray={solid ? undefined : `${6 * k} ${4 * k}`} strokeLinecap={solid ? 'round' : 'butt'} />);
        return seg2.length - 1;
      };
      type Lb = { s: string; own: number; c: string; on: boolean };
      const labs: Lb[] = [];
      // the base's own lines (a rhombus: its diagonals are its numbers, drawn with them)
      const dgv = pb.id === 'rhombus' ? Math.max(sv('a'), sv('R')) : sv('R');
      if (dgv > 0) {
        if (pv.extra === 'diag') {
          // (it. 1013: the half that R goes along is R's alone once R is drawn)
          const [d2b, d1, d2, d1b] = [0, 1, 2, 3].map(i => (i === vi && sv('R') > 0 ? (seg2.push([pr(O), pr(V[i])]), seg2.length - 1) : ln(O, mix(O, V[i], dgv), PY_GREY, 1, false)));
          if (pb.id === 'rhombus' && sv('a') >= 1) { labs.push({ s: `d₁ = ${a + 2}`, own: vi === 1 ? d1b : d1, c: '#cbd5e1', on: true }, { s: `d₂ = ${a}`, own: vi === 2 ? d2b : d2, c: '#cbd5e1', on: true }); }
        } else if (pv.extra !== 'none') for (let i = 0; i < nb; i++) if (i !== vi && i !== skip) ln(O, mix(O, V[i], dgv), PY_GREY, 1, false);
      }
      const eSeen = seen(faces[1 + vi].n) || seen(faces[1 + ((vi + nb - 1) % nb)].n), sSeen = seen(faces[1 + fi].n);
      if ((pb.id === 'penta' || pb.id === 'hexa') && (show ? (show.tri1 ?? 0) > 0 : !!vals)) out.push(<polygon key={key++} points={pts([O, P1, P2])} fill={PY_S} fillOpacity={0.2} stroke="none" />);
      const iR = sv('R') > 0 ? ln(O, mix(O, Vi, sv('R')), PY_E, 1.9, false) : -1;
      const ir = sv('r') > 0 ? ln(O, mix(O, M, sv('r')), PY_S, 1.9, false) : -1;
      const ih = sv('h') > 0 ? ln(T0, mix(T0, O, sv('h')), PY_H, 1.9, false) : -1;
      const ie = sv('e') > 0 ? ln(T0, mix(T0, Vi, sv('e')), colOf('e'), 2, eSeen) : -1;
      const is = sv('s') > 0 ? ln(T0, mix(T0, M, sv('s')), colOf('s'), 2, sSeen) : -1;
      // the right angles: h on the base at O, r on the side at M
      const unit = (p: V3, q: V3): V3 => { const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
      const mark = (c: V3, u: V3, w: V3) => { const z = Math.min(A, H) * 0.18; right(c, u.map(v => v * z) as V3, w.map(v => v * z) as V3); };
      if (sv('h') >= 1 && sv('r') >= 1) mark(O, [0, 1, 0], unit(O, M));
      if (sv('r') >= 1 && sv('s') >= 1) mark(M, unit(M, O), unit(P1, P2));
      const spots: [V3, string, string, boolean][] = [[O, PY_H, 'O', sv('h') >= 1 || sv('R') >= 1], [M, PY_S, 'M', sv('r') >= 1]];
      spots.forEach(([p0, c, , on]) => { const q = pr(p0); placed.push([q[0], q[1], 3 * k, 3 * k]); if (on) out.push(<circle key={key++} cx={q[0]} cy={q[1]} r={2.4 * k} fill={c} />); });
      // (it. 1025) every line, drawn or still to come: whole, in its place
      seg2.forEach((g, i) => { if (![iR, ir, ih, ie, is].includes(i)) segs.push(g); });
      const of = (i: number) => segs.findIndex(g => g === seg2[i]);
      const [jh, jR, je, jr, js] = [seg(T0, O), seg(O, Vi), seg(T0, Vi), seg(O, M), seg(T0, M)];
      // (the base's numbers first: on its outer edges they have the fewest places to go)
      const L2: { own: number; s: string; c: string; on: boolean; pf?: number }[] = labs.map(l => ({ ...l, own: of(l.own) }));
      // (it. 1025) of its equal sides, the one nearest to us — not the one with M, r and s —: a word on a side at the back
      // stood in the middle of the pyramid, by h
      const equal = (i: number) => (pb.id === 'tri' ? [i] : pb.id === 'rect' || pb.id === 'para' ? [i, (i + 2) % nb] : [...Array(nb).keys()]);
      const near = (i: number) => { const m = rotAt(mix(V[i], V[(i + 1) % nb], 0.5), st); return -m[1] - (i === fi ? 1e4 : 0); };
      pb.edges(a).forEach(([i0, txt]) => { const i = equal(i0).reduce((b, x) => (near(x) > near(b) ? x : b)); const j = edgeIx.get([...E.keys()].find(kk => { const v = E.get(kk)!.v; return v.includes(i) && v.includes((i + 1) % nb); }) ?? ''); if (j !== undefined) L2.unshift({ s: al ?? txt, own: of(j), c: '#fff', on: sv('a') >= 1 }); });
      // (it. 1112) the slanted side r stands on: r is worked out from it
      if (vals?.c && (sv('r') > 0 || show)) { const j = edgeIx.get([...E.keys()].find(kk => { const v = E.get(kk)!.v; return v.includes(fi) && v.includes((fi + 1) % nb); }) ?? ''); if (j !== undefined) L2.push({ s: `c ${vals.c}`, own: of(j), c: '#fff', on: !show || (show['=c'] ?? 0) > 0, pf: 0.3 }); }
      // (it. 1043) from the top: h high up its line, s lower, e lower still; on the base: r near O, R farther out
      L2.push({ s: hl ?? `h = ${h}`, own: jh, c: PY_H, on: ih >= 0 && sv('h') >= 1, pf: 0.42 });
      if (sv('R') > 0 || sv('e') > 0 || show) L2.push({ s: nv('R'), own: jR, c: PY_E, on: iR >= 0 && sv('R') >= 1, pf: 0.68 }, { s: nv('e'), own: je, c: colOf('e'), on: ie >= 0 && sv('e') >= 1, pf: 0.72 });
      if (sv('r') > 0 || sv('s') > 0 || show) L2.push({ s: rl ?? nv('r'), own: jr, c: PY_S, on: ir >= 0 && sv('r') >= 1, pf: 0.42 }, { s: nv('s'), own: js, c: colOf('s'), on: is >= 0 && sv('s') >= 1, pf: 0.5 });
      L2.forEach(l => { const g = segs[l.own]; if (g && Math.hypot(g[1][0] - g[0][0], g[1][1] - g[0][1]) / k >= 20) put(l.s, beside(l.own, l.s, undefined, 5, l.pf ?? 0.5), l.own, l.c, fs, l.on); });
      spots.forEach(([p0, c, txt, on]) => {
        const q = pr(p0), cands: { p: number[]; pen: number }[] = [];
        for (let i = 0; i < 12; i++) { const an = (i / 12) * 2 * Math.PI; [0.8, 1.15, 1.6].forEach((m, mi) => cands.push({ p: [q[0] + Math.cos(an) * fs * m + Math.cos(an) * 4 * k, q[1] + Math.sin(an) * fs * m + Math.sin(an) * 4 * k], pen: mi * 1.5 * k })); }
        put(txt, cands, -1, c, fs * 0.9, on);
      });
    } else {
      // the height (top → centre of the base), the line to the middle of a side, the slanted height s
      const T0 = V[4], O: V3 = [0, -H / 2, 0], M: V3 = [A, -H / 2, 0];
      const co = end(O, [V[0], V[2]], [V[1], V[3]]);
      Object.assign(ends, { h: [end(T0), co], s: [end(T0), end(M)] });
      if (sv('h') > 0) tri(T0, mix(T0, O, sv('h')), false, PY_H);
      if (sv('s') > 0) { tri(O, mix(O, M, sv('s')), seen([0, -1, 0]), PY_S); tri(T0, mix(T0, M, sv('s')), seen(faces[2].n), colOf('s')); }
      if (sv('h') >= 1 && sv('s') >= 1) corner(O, Math.min(A, H) * 0.24);
      away(V[2], V[3], O, al ?? `a = ${a}`, sv('a') >= 1);
      away(T0, O, M, hl ?? `h = ${h}`, sv('h') >= 1);
      if (sv('s') > 0) { away(O, M, T0, `a/2 = ${a / 2}`, sv('s') >= 1); away(T0, M, O, 's', sv('s') >= 1); }
      putAll();
    }
  } else {
  // the glass faces, back ones first; light from the top left
  type F = { p: V3[]; n: V3; cap?: boolean };
  const F: F[] = [];
  if (t === 0) {
    for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI; F.push({ p: [[R * Math.cos(a), -H / 2, R * Math.sin(a)], [R * Math.cos(b), -H / 2, R * Math.sin(b)], [R * Math.cos(b), H / 2, R * Math.sin(b)], [R * Math.cos(a), H / 2, R * Math.sin(a)]], n: [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)] }); }
    F.push({ p: circ(H / 2, R), n: [0, 1, 0], cap: true }, { p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
  } else if (t === 1) {
    const sl = Math.atan2(R, H);
    for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI, m = (a + b) / 2; F.push({ p: [[R * Math.cos(a), -H / 2, R * Math.sin(a)], [R * Math.cos(b), -H / 2, R * Math.sin(b)], [0, H / 2, 0]], n: [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)] }); }
    F.push({ p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
  } else {
    const M = 18, P = (th: number, f: number): V3 => [R * Math.cos(th) * Math.cos(f), R * Math.sin(th), R * Math.cos(th) * Math.sin(f)];
    for (let j = 0; j < M; j++) for (let i = 0; i < N / 2; i++) { const t1 = -Math.PI / 2 + (j / M) * Math.PI, t2 = -Math.PI / 2 + ((j + 1) / M) * Math.PI, a = (i / (N / 2)) * 2 * Math.PI, b = ((i + 1) / (N / 2)) * 2 * Math.PI, tm = (t1 + t2) / 2, fm = (a + b) / 2; F.push({ p: [P(t1, a), P(t1, b), P(t2, b), P(t2, a)], n: [Math.cos(tm) * Math.cos(fm), Math.sin(tm), Math.cos(tm) * Math.sin(fm)] }); }
  }
  glass(F);
  // (it. 1025, lessons: as in the flat picture) the water in it; the base lit
  if (t === 0 && water > 0) {
    const top = -H / 2 + H * Math.min(1, water), q = (rr: number, y: number) => circ(y, rr), lo = q(R * 0.985, -H / 2), up = q(R * 0.985, top);
    glass([...lo.map((p, i) => { const j = (i + 1) % N, m = ((i + 0.5) / N) * 2 * Math.PI; return { p: [p, lo[j], up[j], up[i]], n: [Math.cos(m), 0, Math.sin(m)] as V3, c: '#38bdf8', o: 1.1 }; }), { p: up, n: [0, 1, 0] as V3, cap: true, c: '#bae6fd', o: 2 }]);
  }
  if (disk && t !== 2) out.push(<polygon key={key++} points={pts(circ(-H / 2, R))} fill="#38bdf8" fillOpacity={0.5} stroke="#e0f2fe" strokeWidth={2 * k} />);

  if (t !== 2) {
    const sl = Math.atan2(R, H);
    const sideN = (i: number): V3 => { const m = ((i + 0.5) / N) * 2 * Math.PI; return t === 0 ? [Math.cos(m), 0, Math.sin(m)] : [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)]; };
    curve(circ(-H / 2, R), i => seen(sideN(i)) || seen([0, -1, 0]), c1, 2.2);
    if (t === 0) curve(circ(H / 2, R), i => seen(sideN(i)) || seen([0, 1, 0]), c1, 2.2);
    const sides2: number[][][] = [];
    for (let i = 0; i < N; i++) { if (seen(sideN(i)) !== seen(sideN((i + 1) % N))) { const a = ((i + 1) / N) * 2 * Math.PI, sd: V3[] = [[R * Math.cos(a), -H / 2, R * Math.sin(a)], t === 0 ? [R * Math.cos(a), H / 2, R * Math.sin(a)] : [0, H / 2, 0]]; curve(sd, () => true, c1, 2.2, false); sides2.push(sd.map(p => pr(p))); } }
    // the diameters (on a face: solid when that face is seen), the white one only up to the centre
    // (it. 1036, Julian: "the radius from one side across, square to the sides, not slanting") the radius out to the circle's
    // rightmost point as it is seen — level on the screen, where the side starts up; the white half the other way
    // (it. 1040, Julian: "the section turns with the shape; at the start a third of the first quadrant, 30°, counter-clockwise as
    // seen from above, dotted, r on it") the radius of the right triangle is fixed in the shape at SEC30 — it turns with it;
    // the level radius of it. 1036 (square to the sides) stays, white and dotted
    const lv = level(-H / 2), ea = SEC30, ec = Math.cos(ea), es = Math.sin(ea), ta = level(H / 2);
    secStart();
    curve([[0, -H / 2, 0], [R * Math.cos(lv), -H / 2, R * Math.sin(lv)]], () => false, '#fff', 1.6, false);
    if (t === 0) curve([[-R * Math.cos(ta), H / 2, -R * Math.sin(ta)], [R * Math.cos(ta), H / 2, R * Math.sin(ta)]], () => seen([0, 1, 0]), '#fff', 1.6, false);
    const B: V3 = [0, -H / 2, 0], T: V3 = [0, H / 2, 0], E: V3 = [R * ec, -H / 2, R * es];
    segs.push(...sides2);
    // (it. 994) Explain to Me draws them one by one (show); the triangle for TriFly
    ancPts = { tris: { D: [pr(T), pr(B), pr(E)] } };
    const cross = (y: number): [V3, V3][] => [[[-R, y, 0], [R, y, 0]], [[0, y, -R], [0, y, R]]];
    Object.assign(ends, { D: [end(T), end(E)] });
    if (sv('h') > 0) tri(T, mix(T, B, sv('h')), false, PY_H);
    Object.assign(ends, { h: [t === 0 ? end(T, ...cross(H / 2)) : end(T), end(B, ...cross(-H / 2))], r: [end(B, ...cross(-H / 2)), end(E)] });
    if (sv('r') > 0) tri(dia ? [-R * ec, -H / 2, -R * es] : B, mix(B, E, sv('r')), false, PY_S);
    if (sv('D') > 0) tri(T, mix(T, E, sv('D')), t === 1 && (seen(sideN(0)) || seen(sideN(N - 1))), colOf(dl ?? 'D'));
    if (sv('h') >= 1 && sv('r') >= 1) corner(B, Math.min(R, H) * 0.17, [ec, 0, es]);
    away(B, T, E, hl ?? `h = ${h}`, sv('h') >= 1);
    // (it. 1025, lessons: the diameter instead of the radius)
    if (dia) away([-R * ec, -H / 2, -R * es], E, T, rl ?? `d = ${2 * r}`, sv('r') >= 1, PY_S); else away(B, E, T, rl ?? `r = ${r}`, sv('r') >= 1);
    if (sv('D') > 0 || show) away(T, E, B, nv(dl ?? 'D'), sv('D') >= 1);
    putAll();
  } else {
    const c = pr([0, 0, 0]);
    out.push(<circle key={key++} cx={c[0]} cy={c[1]} r={(R * DIST) / (DIST - rot([0, 0, 0])[2])} fill="none" stroke={c1} strokeWidth={2.2 * k} />);
    const eq = circ(0, R), mer: V3[] = [...Array(N)].map((_, i) => { const a = (i / N) * 2 * Math.PI; return [0, R * Math.sin(a), R * Math.cos(a)]; });
    const mid = (ps: V3[], i: number): V3 => ps[i].map((v, j) => (v + ps[(i + 1) % N][j]) / 2 / R) as V3;
    curve(eq, i => seen(mid(eq, i)), c1, 1.8); curve(mer, i => seen(mid(mer, i)), c1, 1.4);
    const lv = level(0), ea = SEC30, ec = Math.cos(ea), es = Math.sin(ea);
    secStart();
    curve([[0, 0, 0], [R * Math.cos(lv), 0, R * Math.sin(lv)]], () => false, '#fff', 1.6, false);
    // (it. 1040: "the ball must be seen to turn") two more meridians, fixed in it, 60° apart
    for (const q of [Math.PI / 3, (2 * Math.PI) / 3]) { const m: V3[] = mer.map(p => [p[2] * Math.sin(q), p[1], p[2] * Math.cos(q)]); curve(m, i => seen(mid(m, i)), c1, 1.1, true, 0.55); }
    const O: V3 = [0, 0, 0], T: V3 = [0, R, 0], E: V3 = [R * ec, 0, R * es];
    ancPts = { tris: { D: [pr(T), pr(O), pr(E)] } };
    Object.assign(ends, { r: [end(O), end(E)], h: [end(O), end(T)], D: [end(T), end(E)] });
    if (sv('r') > 0) tri(dia ? [-R * ec, 0, -R * es] : O, mix(O, E, sv('r')), false, PY_S);
    if (sv('h') > 0) tri(O, mix(O, T, sv('h')), false, PY_H);
    if (sv('D') > 0) tri(T, mix(T, E, sv('D')), false, colOf('D'));
    if (sv('h') >= 1 && sv('r') >= 1) corner(O, R * 0.17, [ec, 0, es]);
    if (dia) away([-R * ec, 0, -R * es], E, T, rl ?? `d = ${2 * r}`, sv('r') >= 1, PY_S); else away(O, E, T, rl ?? `r = ${r}`, sv('r') >= 1);
    if (sv('h') > 0 || show) away(O, T, E, `h = r = ${r}`, sv('h') >= 1);
    if (sv('D') > 0 || show) away(T, E, O, nv('D'), sv('D') >= 1);
    putAll();
  }

  }
  if (!frame && secAt >= 0 && appear < 1) out.splice(secAt, out.length - secAt, <g key="sec" opacity={appear}>{out.slice(secAt)}</g>);

  // dragging; inertia after letting go
  const ref = useRef<SVGSVGElement>(null);
  // (it. 977) the box's own size (the shape is fitted to it)
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => { const w = el.clientWidth, h = el.clientHeight; if (w && h) setBox(b => (Math.abs(b[0] - w) < 1 && Math.abs(b[1] - h) < 1 ? b : [w, h])); };
    m();
    const ro = new ResizeObserver(m); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // (it. 993) the triangles' corners, for TriFly (every render: they move as the shape turns)
  useLayoutEffect(() => { if (anchors) anchors.current = ancPts ? { svg: ref.current, ...ancPts } : null; });
  // (it. 1050, Julian: "while it is being built, the shape cannot be moved, turned, twisted") a frame of How it is built on: the
  // finger and the mouse leave it alone (the page still scrolls)
  const live = useRef({ turn, onTurn, busy: !!frame });
  live.current = { turn, onTurn, busy: !!frame };
  const [, setTick] = useState(0);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const P = new Map<number, [number, number]>();
    let last: [number, number, number] | null = null, twist: number | null = null, spread: number | null = null, vx = 0, vy = 0, raf = 0;
    const glide = () => { if (P.size || live.current.busy || (Math.abs(vx) < 1e-4 && Math.abs(vy) < 1e-4)) return; live.current.onTurn?.(screenTurn(live.current.turn, vx, vy)); vx *= 0.94; vy *= 0.94; raf = requestAnimationFrame(glide); };
    const down = (e: PointerEvent) => { if (live.current.busy) return; el.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY, performance.now()]; vx = vy = 0; cancelAnimationFrame(raf); };
    const move = (e: PointerEvent) => {
      if (!P.has(e.pointerId) || !last) return;
      P.set(e.pointerId, [e.clientX, e.clientY]);
      const c = live.current.turn;
      // (two fingers: twisting turns it about the axis that points at you; spreading / pinching zooms it, 1 to 1.15 —
      // it. 953, Julian: a little, never out of its frame)
      if (P.size === 2) {
        const [a, b] = [...P.values()], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (twist !== null) live.current.onTurn?.(screenTurn(c, 0, 0, ang - twist));
        const sp = spread; if (sp) setZoom(z => Math.max(1, Math.min(1.15, z * (d / sp))));
        twist = ang; spread = d; return;
      }
      const dx = e.clientX - last[0], dy = e.clientY - last[1], dt = Math.max(1, performance.now() - last[2]);
      last = [e.clientX, e.clientY, performance.now()];
      if (e.shiftKey) live.current.onTurn?.(screenTurn(c, 0, 0, dx * 0.01));
      else { live.current.onTurn?.(screenTurn(c, dy * 0.01, dx * 0.01)); vy = ((dx * 0.01) / dt) * 16; vx = ((dy * 0.01) / dt) * 16; }
    };
    const up = (e: PointerEvent) => { P.delete(e.pointerId); twist = null; spread = null; if (P.size === 1) { const [q] = [...P.values()]; last = [q[0], q[1], performance.now()]; } if (!P.size) raf = requestAnimationFrame(glide); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    setTick(1);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [still]);

  // (it. 964, Julian) the shadow has the shape's footprint, not always an ellipse: every corner (circles as many points)
  // turned as the shape is, seen from above (its x and depth), squashed onto the floor under it — a cylinder's or a
  // cone's is round, a cube's or a pyramid's has its corners, and it turns with the shape
  const foot: V3[] = t === 5 || t === 6 ? shapePts : t === 3 ? [-1, 1].flatMap(y => [[-A, y * A, -A], [A, y * A, -A], [A, y * A, A], [-A, y * A, A]] as V3[])
    : t === 4 ? [...pyrPts(pb, a, A).map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]]
    : t === 2 ? [...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), 0, R * Math.sin((i / 32) * 2 * Math.PI)] as V3)
    : [...[...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), -H / 2, R * Math.sin((i / 32) * 2 * Math.PI)] as V3), ...(t === 0 ? [...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), H / 2, R * Math.sin((i / 32) * 2 * Math.PI)] as V3) : [[0, H / 2, 0] as V3])];
  const floorY = Math.min(vbY + vbH - 12 * k, by1 + 12 * k);
  const shadow = hull(foot.map(p => { const q = rot(p); return [q[0] * 1.08, floorY + q[2] * 0.22] as [number, number]; })).map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  return (
    <svg ref={ref} data-vo-spin viewBox={`${(vbX + (vbW - vbW / zoom) / 2).toFixed(2)} ${(vbY + (vbH - vbH / zoom) / 2).toFixed(2)} ${(vbW / zoom).toFixed(2)} ${(vbH / zoom).toFixed(2)}`} className={`block w-full h-full select-none overflow-visible ${still ? '' : 'touch-none cursor-grab active:cursor-grabbing'}`} role="img" aria-label={`${['cylinder', 'cone', 'sphere', 'cube', 'pyramid', 'cone frustum', 'pyramid frustum'][t]}${still ? '' : ': drag to turn it'}`}>
      <polygon points={shadow} fill="#000" opacity={0.32 * (lk ? 1 - lk.k : 1)} style={{ filter: `blur(${(6 * k).toFixed(1)}px)` }} />
      {out}
      {/* (it. 1003) a triangle taken out to its formula: where it was, its dashed outline */}
      {!frame && cut?.map(kind => ancPts?.tris[kind] && <polygon key={`cut-${kind}`} data-vo-cut={kind} points={ancPts.tris[kind].map(p => `${p[0]},${p[1]}`).join(' ')} fill="#5eead4" fillOpacity={0.12} stroke="none" />)}
      {marksOf(show ?? (dots && !frame ? Object.fromEntries(Object.keys(ends).map(n => [`@${n}`, 3])) : undefined), ends, k, !show || !still)}
    </svg>
  );
}

// (Julian: the sliders and buttons of the mock-up were missing on the board) X / Y / Z sliders, back to the start, spin
// slowly (around the axis picked: its own Y, X, or Z facing you), look from the top / the side
// (Julian) bigger, detailed icons on the buttons
const IcSpin = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".45" /><path d="M4.2 9.6A9 4 0 0 1 19.8 9.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><path d="M19.8 9.6l.4-3.4M19.8 9.6l-3.3-.9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><path d="M12 4v16" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" /><circle cx="12" cy="12" r="1.8" fill="currentColor" /></svg>;
const IcStop = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>;
const IcTop = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.2Q12 1 19 6.2Q12 11.4 5 6.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="6.2" r="1.9" fill="currentColor" /><path d="M12 10.2v4.3m-2.2-2.1 2.2 2.3 2.2-2.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx="12" cy="19" rx="7" ry="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="19" r="1" fill="currentColor" /></svg>;
const IcSide = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12Q5 7.5 8.5 12Q5 16.5 1.5 12Z" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="5" cy="12" r="1.4" fill="currentColor" /><path d="M9.6 12h2.6m-1.3-1.3 1.4 1.3-1.4 1.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 6.5v11M22 6.5v11" stroke="currentColor" strokeWidth="1.8" /><ellipse cx="18" cy="6.5" rx="4" ry="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M14 17.5a4 1.6 0 0 0 8 0" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>;
const wrapDeg = (a: number) => Math.round(((((a * 180) / Math.PI + 180) % 360) + 360) % 360 - 180);
export function VolSpinControls({ turn, onTurn, small = false, wide = false, start = TURN0, busy = false, c = VO_COL[0][0] }: { c?: string; turn: Turn; onTurn: (t: Turn) => void; small?: boolean; wide?: boolean; start?: Turn; busy?: boolean }): ReactElement {
  const [spin, setSpin] = useState<'x' | 'y' | 'z' | null>(null);
  const live = useRef({ turn, onTurn });
  live.current = { turn, onTurn };
  useEffect(() => {
    if (!spin) return;
    let raf = 0;
    const step = () => { const c = live.current.turn, d = 0.004; live.current.onTurn(spin === 'x' ? { ...c, ax: c.ax + d } : spin === 'z' ? { ...c, az: c.az + d } : { ...c, ay: c.ay + d }); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [spin]);
  const ic = 21;
  // (it. 1072) what turns it once: bevelled; what it goes round until stopped: round, lit while it goes
  const btn = 'mxk mxh', pick = (x: boolean) => `mxq is-row ${x ? 'is-on' : ''}`;
  const row = (k: 'ax' | 'ay' | 'az', name: string) => (
    <label key={k} className="contents">
      <span className="font-black " style={{ color: `color-mix(in srgb, ${calm(c)} 60%, white)` }}>{name}</span>
      <input type="range" min={-180} max={180} value={wrapDeg(turn[k])} aria-label={`turn around ${name}`} className={`w-full cursor-pointer ${wide ? '' : 'h-8'}`} style={{ accentColor: calm(c) }} onChange={e => { setSpin(null); onTurn({ ...turn, [k]: (+e.target.value * Math.PI) / 180 }); }} />
      {/* (Julian) the degrees 6px from their own slider, well away from the next letter */}
      <span className="-ml-0.5 text-left text-slate-400 tabular-nums">{wrapDeg(turn[k])}°</span>
    </label>
  );
  return (
    // (it. 1050: while it is being built the sliders and the keys that turn it rest — dimmed, not to be pressed)
    <div data-vo-controls aria-disabled={busy || undefined} className={`w-full flex flex-col ${wide ? 'gap-2' : 'gap-[10px]'} ${small ? 'text-[0.62rem]' : 'text-[0.82rem]'} transition-opacity duration-300 ${busy ? 'opacity-45 pointer-events-none' : ''}`} style={{ fontFamily: 'Inter, system-ui, sans-serif', ...keyC(c) }}>
      {/* (Julian) on a wide card: X, Y, Z side by side, and all the buttons on one line, in two groups */}
      {/* (it. 985, Julian) a phone: each slider a 32px finger target (the bar and knob as before), the same 18px of room between the text above, X, Y, Z and the buttons below */}
      <div className={`grid items-center gap-x-2 ${wide ? 'gap-y-1' : 'gap-y-0.5'} ${wide ? 'grid-cols-[auto_1fr_3.6rem_auto_1fr_3.6rem_auto_1fr_2.8rem]' : 'grid-cols-[auto_1fr_2.8rem]'}`}>{row('ax', 'X')}{row('ay', 'Y')}{row('az', 'Z')}</div>
      <div className={`flex flex-wrap items-center justify-center gap-(--k-gap) ${wide ? '' : 'flex-col'}`}>
      {/* (Julian) a phone: the four in two equal columns, a little bigger; "Spin around:" on its own line, its three buttons
          below in three equal columns, the same width as the rows above */}
      <div className={wide ? 'flex flex-wrap justify-center gap-(--k-gap)' : 'mx-cols grid w-full max-w-[22rem] grid-cols-2 gap-(--k-gap)'}>
        <button type="button" className={btn} onClick={() => { setSpin(null); void bringFigure().then(() => onTurn(start)); }}><KeyIcon n="again" />Back to the start</button>
        <button type="button" className={pick(!!spin)} onClick={() => { if (spin) setSpin(null); else void bringFigure().then(() => setSpin('y')); }}>{/* (it. 1041, Julian: "Spin slowly / Stop keep the same width — no other key moves") both words stacked in one cell, the one
          not in use hidden: the key is as wide as the longer one */}<span className="inline-grid items-center justify-items-center">
          <span aria-hidden={!!spin} className={`inline-flex items-center gap-1.5 ${spin ? 'invisible' : ''}`} style={{ gridArea: '1/1' }}><IcSpin s={ic} />Spin slowly</span>
          <span aria-hidden={!spin} className={`inline-flex items-center gap-1.5 ${spin ? '' : 'invisible'}`} style={{ gridArea: '1/1' }}><IcStop s={ic} />Stop</span>
        </span></button>
        <button type="button" className={btn} onClick={() => { setSpin(null); void bringFigure().then(() => onTurn({ ...turn, ax: Math.PI / 2 - 0.05, az: 0 })); }}><span className="inline-flex items-center gap-1.5"><IcTop s={ic} />From the top</span></button>
        <button type="button" className={btn} onClick={() => { setSpin(null); void bringFigure().then(() => onTurn({ ...turn, ax: 0, az: 0 })); }}><span className="inline-flex items-center gap-1.5"><IcSide s={ic} />From the side</span></button>
      </div>
      {wide && <span className="h-5 w-px bg-slate-600" aria-hidden="true" />}
      <div className={wide ? 'flex flex-wrap items-center justify-center gap-(--k-gap)' : 'mx-cols grid w-full max-w-[22rem] grid-cols-3 gap-(--k-gap)'}>
        <span className={`font-bold text-slate-400 ${wide ? '' : 'col-span-3 text-center'}`}>Spin around:</span>
        {([['y', 'its axis (Y)'], ['x', 'X'], ['z', wide ? 'Z (facing you)' : 'Z (to you)']] as const).map(([a, n]) => <button key={a} type="button" className={pick(spin === a)} onClick={() => { if (spin === a) setSpin(null); else void bringFigure().then(() => setSpin(a)); }}>{n}</button>)}
      </div>
      </div>
    </div>
  );
}
