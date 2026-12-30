// (it. 1144) A graph's paper: the grid, the two axes, their numbers. The numbers and the letters x, y stand outside the grid, at its edges, so
// nothing that is drawn can ever run through them
import { P, type Pt } from './engine';
import { num, type Pad } from './pad';

export type Axes = { x: [number, number]; y: [number, number]; l: number; r: number; t: number; b: number; ux: number; uy: number; toS: (p: Pt) => Pt; toG: (p: Pt) => Pt; fx: (v: number) => string; gx: number; marks: Mark[] };
/** (it. 1198) a number that must be read on the y axis — where a line starts —, in its own colour, whatever the step of the others */
export type Mark = { v: number; c: string };
const STEPS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
const txt = (v: number) => String(v).replace('-', '−');

export const axes = (pad: Pad, x: [number, number], y: [number, number], fx: (v: number) => string = txt, gx = 1, marks: Mark[] = []): Axes => {
  const k = pad.k, wide = Math.max(...y.map(v => txt(Math.round(v)).length), ...marks.map(m => num(m.v).length)), l = (14 + wide * 9) * k, r = pad.W - 30 * k, t = 34 * k, b = pad.H - 28 * k, ux = (r - l) / (x[1] - x[0]), uy = (b - t) / (y[1] - y[0]);
  return { x, y, l, r, t, b, ux, uy, fx, gx, marks, toS: p => P(l + (p.x - x[0]) * ux, b - (p.y - y[0]) * uy), toG: p => P(x[0] + (p.x - l) / ux, y[0] + (b - p.y) / uy) };
};
/** the grid for these ranges, a unit as long up as across when it fits so; more of the graph on both sides fills the board */
export const plane = (pad: Pad, x: [number, number], y: [number, number], marks: Mark[] = []): Axes => {
  const of = (p: [number, number], q: [number, number]) => axes(pad, p, q, undefined, undefined, marks), a = of(x, y);
  if (a.ux / a.uy > 2.2 || a.uy / a.ux > 2.2) { const n = Math.floor((a.r - a.l) / Math.max(30 * pad.k, Math.min(a.ux, 60 * pad.k))), more = Math.max(0, n - (x[1] - x[0])); return of([x[0] - Math.floor(more / 2), x[1] + Math.ceil(more / 2)], y); }
  const u = Math.min(a.ux, a.uy), nx = Math.floor((a.r - a.l) / u + 1e-6), ny = Math.floor((a.b - a.t) / u + 1e-6), mx = nx - (x[1] - x[0]), my = ny - (y[1] - y[0]);
  return of([x[0] - Math.floor(mx / 2), x[1] + Math.ceil(mx / 2)], [y[0] - Math.floor(my / 2), y[1] + Math.ceil(my / 2)]);
};
// (it. 1198, Julian: "−x − 1 and −x − 6: we start from −6, the graph began at −4") how far up and down: what must be seen (`need`: where each line
// starts, its next points) always is; when it fits in the usual range, that one stays
export const upDown = (need: number[], [lo, hi]: [number, number], least = 10): [number, number] => {
  const a = Math.min(0, ...need), b = Math.max(0, ...need);
  if (a >= lo + 1 && b <= hi - 1) return [lo, hi];
  let l = Math.floor(a - 1), h = Math.ceil(b + 1);
  if (h - l < least) { if (a < lo + 1) h = l + least; else l = h - least; }
  return [l, h];
};
/** a line's start and its next points */
export const lineNeeds = (m: number, b: number): number[] => (Math.abs(m) >= 3 ? [b, b + m] : [b, b + m, b + 2 * m]);
export const inGrid = (pad: Pad, a: Axes, f: () => void): void => { const { g } = pad; g.save(); g.beginPath(); g.rect(a.l - 4, a.t - 4, a.r - a.l + 8, a.b - a.t + 8); g.clip(); f(); g.restore(); };
/** a curve as points on the screen, from x = from to x = to */
export const along = (a: Axes, f: (x: number) => number, from: number, to: number, n = 160): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const x = from + ((to - from) * i) / n; return a.toS(P(x, f(x))); });

export const paper = (pad: Pad, a: Axes): void => {
  const { g, k } = pad, on = pad.crisp, O = a.toS(P(Math.max(0, a.x[0]), Math.max(0, a.y[0])));
  // how often a line, how often a number: never crowded
  const sy = STEPS.find(s => s * a.uy >= 18 * k) ?? 100, gy = STEPS.find(s => sy % s === 0 && s * a.uy >= 13 * k) ?? sy, nx = [1, 2, 4].find(s => s * a.gx * a.ux >= 27 * k) ?? 5;
  const X: number[] = [], Y: number[] = [];
  for (let i = Math.ceil(a.x[0] / a.gx); i * a.gx <= a.x[1] + 1e-9; i++) X.push(i);
  for (let v = Math.ceil(a.y[0] / gy) * gy; v <= a.y[1] + 1e-9; v += gy) Y.push(v);
  const rule = (main: boolean, c: string) => { g.strokeStyle = c; g.lineWidth = pad.hair(); g.beginPath(); for (const i of X) if ((i % nx === 0) === main) { const x = on(a.toS(P(i * a.gx, 0)).x); g.moveTo(x, a.t); g.lineTo(x, a.b); } for (const v of Y) if ((v % sy === 0) === main) { const y = on(a.toS(P(0, v)).y); g.moveTo(a.l, y); g.lineTo(a.r, y); } g.stroke(); };
  rule(false, '#1e2a37'); rule(true, '#2e4052');
  const ink = '#a9b6c4', tip = 6 * k, x1 = a.r + 13 * k, y1 = a.t - 13 * k;
  pad.line([P(a.l, on(O.y)), P(x1, on(O.y))], ink, 1.6); pad.line([P(on(O.x), a.b), P(on(O.x), y1)], ink, 1.6);
  g.fillStyle = ink; g.beginPath(); g.moveTo(x1 + tip, O.y); g.lineTo(x1 - 3 * k, O.y - tip * 0.75); g.lineTo(x1 - 3 * k, O.y + tip * 0.75); g.fill(); g.beginPath(); g.moveTo(O.x, y1 - tip); g.lineTo(O.x - tip * 0.75, y1 + 3 * k); g.lineTo(O.x + tip * 0.75, y1 + 3 * k); g.fill();
  pad.word('x', x1 + tip * 0.2, O.y - 14 * k, '#e5edf4', 17, 'center', true); pad.word('y', O.x + 15 * k, y1 + 1 * k, '#e5edf4', 17, 'center', true);
  for (const i of X) if (i % nx === 0) pad.word(a.fx(i * a.gx), a.toS(P(i * a.gx, 0)).x, a.b + 14 * k, '#b9c5d1', 13.5);
  const at = (v: number) => a.toS(P(0, v)).y, marks = a.marks.filter(m => m.v >= a.y[0] && m.v <= a.y[1]);
  marks.forEach((m, i) => { if (!marks.slice(0, i).some(o => Math.abs(at(o.v) - at(m.v)) < 15 * k)) pad.word(num(m.v), a.l - 8 * k, at(m.v), m.c, 15, 'right'); });
  for (const v of Y) if (v % sy === 0 && (v !== a.y[0] || a.x[0] < 0) && !marks.some(m => Math.abs(at(m.v) - at(v)) < 15 * k)) pad.word(txt(v), a.l - 8 * k, a.toS(P(0, v)).y, '#b9c5d1', 13.5, 'right');
};
