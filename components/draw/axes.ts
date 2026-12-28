// (it. 1144) A graph's paper: the grid, the two axes, their numbers. The numbers and the letters x, y stand outside the grid, at its edges, so
// nothing that is drawn can ever run through them
import { P, type Pt } from './engine';
import type { Pad } from './pad';

export type Axes = { x: [number, number]; y: [number, number]; l: number; r: number; t: number; b: number; ux: number; uy: number; toS: (p: Pt) => Pt; toG: (p: Pt) => Pt; fx: (v: number) => string; gx: number };
const STEPS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
const txt = (v: number) => String(v).replace('-', '−');

export const axes = (pad: Pad, x: [number, number], y: [number, number], fx: (v: number) => string = txt, gx = 1): Axes => {
  const k = pad.k, wide = Math.max(...y.map(v => txt(v).length)), l = (14 + wide * 9) * k, r = pad.W - 30 * k, t = 34 * k, b = pad.H - 28 * k, ux = (r - l) / (x[1] - x[0]), uy = (b - t) / (y[1] - y[0]);
  return { x, y, l, r, t, b, ux, uy, fx, gx, toS: p => P(l + (p.x - x[0]) * ux, b - (p.y - y[0]) * uy), toG: p => P(x[0] + (p.x - l) / ux, y[0] + (b - p.y) / uy) };
};
/** the grid for these ranges, a unit as long up as across when it fits so; more of the graph on both sides fills the board */
export const plane = (pad: Pad, x: [number, number], y: [number, number]): Axes => {
  const a = axes(pad, x, y);
  if (a.ux / a.uy > 2.2 || a.uy / a.ux > 2.2) { const n = Math.floor((a.r - a.l) / Math.max(30 * pad.k, Math.min(a.ux, 60 * pad.k))), more = Math.max(0, n - (x[1] - x[0])); return axes(pad, [x[0] - Math.floor(more / 2), x[1] + Math.ceil(more / 2)], y); }
  const u = Math.min(a.ux, a.uy), nx = Math.floor((a.r - a.l) / u + 1e-6), ny = Math.floor((a.b - a.t) / u + 1e-6), mx = nx - (x[1] - x[0]), my = ny - (y[1] - y[0]);
  return axes(pad, [x[0] - Math.floor(mx / 2), x[1] + Math.ceil(mx / 2)], [y[0] - Math.floor(my / 2), y[1] + Math.ceil(my / 2)]);
};
export const inGrid = (pad: Pad, a: Axes, f: () => void): void => { const { g } = pad; g.save(); g.beginPath(); g.rect(a.l - 4, a.t - 4, a.r - a.l + 8, a.b - a.t + 8); g.clip(); f(); g.restore(); };
/** a curve as points on the screen, from x = from to x = to */
export const along = (a: Axes, f: (x: number) => number, from: number, to: number, n = 160): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const x = from + ((to - from) * i) / n; return a.toS(P(x, f(x))); });

export const paper = (pad: Pad, a: Axes): void => {
  const { g, k } = pad, on = pad.crisp, O = a.toS(P(Math.max(0, a.x[0]), Math.max(0, a.y[0])));
  // how often a line, how often a number: never crowded
  const sy = STEPS.find(s => s * a.uy >= 26 * k) ?? 100, gy = STEPS.find(s => sy % s === 0 && s * a.uy >= 13 * k) ?? sy, nx = [1, 2, 4].find(s => s * a.gx * a.ux >= 27 * k) ?? 5;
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
  for (const v of Y) if (v % sy === 0 && (v !== a.y[0] || a.x[0] < 0)) pad.word(txt(v), a.l - 8 * k, a.toS(P(0, v)).y, '#b9c5d1', 13.5, 'right');
};
