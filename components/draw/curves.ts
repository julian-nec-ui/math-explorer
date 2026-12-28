// (it. 1144) The curves a hand can mean: y as a function of x — a level line, a line, a parabola, a wave —, with neat numbers and their equation
import { boxOf, even, rms, solve, type Pt } from './engine';
import { num } from './pad';

export type CurveKind = 'constant' | 'linear' | 'parabola' | 'sine' | 'cosine';
export type Curve = { kind: CurveKind; eq: string; f: (x: number) => number; d: (x: number) => number; cost: number; off: number; a: number; b: number; h: number; k: number; A: number; w: number; up: number };
type FitKind = 'constant' | 'linear' | 'parabola' | 'wave';
export type Fit = { kind: FitKind; c: number[]; f: (x: number) => number; d: (x: number) => number; off: number; v: number; k: number; w: number; A: number; at: number; up: number };
export type Read = { ok: false; why: '' | 'back' | 'steep' } | (Fit & { ok: true; from: number; to: number; p: Pt[]; tried: Fit[] });

export const plus = (v: number, tail = ''): string => (Math.abs(v) < 1e-9 ? '' : ` ${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 && tail ? '' : num(Math.abs(v))}${tail}`);
export const times = (v: number, tail: string): string => (v === 1 ? tail : v === -1 ? `−${tail}` : `${num(v)}${tail}`);
const roundTo = (v: number, s: number) => Math.round(v / s) * s;
/** how far from the curve, straight to it and not up and down: a steep place would count too much */
export const offTo = (q: Pt[], f: (x: number) => number, d: (x: number) => number, s: Scale = ONE): number => rms(q.map(p => ((p.y - f(p.x)) * s.y) / Math.hypot(1, (d(p.x) * s.y) / s.x)));
/** how big a unit of the graph is on the screen, 1 = 34 px: "near" is what the eye sees, whatever the scale of the axes */
export type Scale = { x: number; y: number };
export const ONE: Scale = { x: 1, y: 1 };

export const readGraph = (raw: Pt[], s: Scale = ONE): Read => {
  const p = even(raw, 120), b = boxOf(p), way = Math.sign(p[119].x - p[0].x) || 1;
  let back = 0;
  for (let i = 1; i < 120; i++) back += Math.max(0, -way * (p[i].x - p[i - 1].x));
  const wide = b.w * s.x;
  if (wide < 0.8 || back > b.w * 0.12) return { ok: false, why: wide < 0.8 || back < b.w * 0.5 ? 'steep' : 'back' };
  const X = p.map(q => q.x), Y = p.map(q => q.y), tried: Fit[] = [], none = { v: 0, k: 0, w: 1, A: 0, at: 0, up: 0, off: 0 };
  const m = Y.reduce((s, v) => s + v, 0) / 120, l = solve(X.map(x => [x, 1]), Y), q = solve(X.map(x => [x * x, x, 1]), Y);
  tried.push({ ...none, kind: 'constant', c: [m], f: () => m, d: () => 0 });
  if (l) tried.push({ ...none, kind: 'linear', c: l, f: x => l[0] * x + l[1], d: () => l[0] });
  if (q) tried.push({ ...none, kind: 'parabola', c: q, f: x => q[0] * x * x + q[1] * x + q[2], d: x => 2 * q[0] * x + q[1], v: -q[1] / 2 / q[0], k: q[2] - (q[1] * q[1]) / 4 / q[0] });
  // (a wave: every width tried, the height and the start by least squares)
  let best: Fit | null = null;
  for (let w = Math.max(0.35, 3.8 / b.w); w <= 5; w *= 1.03) {
    const v = solve(X.map(x => [Math.sin(w * x), Math.cos(w * x), 1]), Y);
    if (!v) continue;
    const f = (x: number) => v[0] * Math.sin(w * x) + v[1] * Math.cos(w * x) + v[2], d = (x: number) => w * (v[0] * Math.cos(w * x) - v[1] * Math.sin(w * x)), off = offTo(p, f, d, s), A = Math.hypot(v[0], v[1]);
    if (A <= 5 && (!best || off < best.off)) best = { ...none, kind: 'wave', c: v, w, A, at: Math.atan2(v[1], v[0]), up: v[2], f, d, off };
  }
  if (best) tried.push(best);
  tried.forEach(t => { t.off = offTo(p, t.f, t.d, s); });
  // the simplest that is nearly as near as the nearest: line before parabola before wave
  const least = Math.min(...tried.map(t => t.off));
  let won = tried.find(t => t.off < Math.max(0.17, least * 1.5) && (t.kind !== 'constant' || Math.abs(((l ? l[0] : 0) * s.y) / s.x) < 0.13)) ?? tried[tried.length - 1];
  if (won.kind === 'parabola' && Math.abs(won.c[0]) * b.w * b.w * s.y < 0.9) won = tried[1];
  if (won.off >= 0.42) return { ok: false, why: '' };
  return { ...won, ok: true, from: b.x, to: b.x + b.w, p, tried };
};

// how plain a number is: 0 nothing to write, whole ones next, halves, quarters last
const cost = (v: number, none: number) => (Math.abs(v - none) < 1e-9 ? 0 : Math.abs(v - Math.round(v)) < 1e-9 ? 0.6 + 0.12 * Math.abs(Math.abs(v) - 1) : Math.abs(v * 2 - Math.round(v * 2)) < 1e-9 ? 1.5 : 3);
const zero = { a: 0, b: 0, h: 0, k: 0, A: 0, w: 1, up: 0, off: 0 };
export const constant = (k: number): Curve => ({ ...zero, kind: 'constant', b: k, f: () => k, d: () => 0, eq: `y = ${num(k)}`, cost: cost(k, 0) });
export const linear = (a: number, b: number): Curve => ({ ...zero, kind: 'linear', a, b, f: x => a * x + b, d: () => a, eq: `y = ${times(a, 'x')}${plus(b)}`, cost: cost(a, 1) + cost(b, 0) });
export const parabola = (a: number, h: number, k: number): Curve => ({ ...zero, kind: 'parabola', a, h, k, f: x => a * (x - h) ** 2 + k, d: x => 2 * a * (x - h), eq: `y = ${times(a, h ? `(x${plus(-h)})²` : 'x²')}${plus(k)}`, cost: cost(Math.abs(a), 1) + cost(h, 0) + cost(k, 0) });
/** `q`: 0 sine, 1 cosine, 2 and 3 the same upside down */
export const wave = (A: number, w: number, q: number, up: number): Curve => {
  const g = q % 2 ? Math.cos : Math.sin, dg = q % 2 ? (x: number) => -Math.sin(x) : Math.cos, s = q > 1 ? -A : A;
  return { ...zero, kind: q % 2 ? 'cosine' : 'sine', A: s, w, up, f: x => s * g(w * x) + up, d: x => s * w * dg(w * x), eq: `y = ${s === 1 ? '' : s === -1 ? '−' : `${num(s)} `}${q % 2 ? 'cos' : 'sin'} ${times(w, 'x')}${plus(up)}`, cost: cost(A, 1) + cost(w, 1) + cost(up, 0) + (s < 0 ? 0.4 : 0) };
};
const near = (v: number, step: number, n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => (Math.round(v / step) + i - n) * step);
const wrap = (a: number) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
const PLAIN = 0.024;
export type Good = Extract<Read, { ok: true }>;
/** the numbers are not rounded one by one: every neat curve round the fitted one is measured against what was drawn; the plainest of those that
 *  lie as near wins, the next best ones follow: what else it may have meant */
export const neatCurves = (r: Good, t: Fit = r, s: Scale = ONE): Curve[] => {
  const mx = (r.from + r.to) / 2;
  let all: Curve[];
  if (t.kind === 'constant') all = near(t.c[0], 0.5, 1).map(constant);
  else if (t.kind === 'linear') { all = [...near(t.c[0], 0.5, 1), ...near(t.c[0], 0.25, 1)].filter(a => a && a * t.c[0] > 0).flatMap(a => near(t.f(mx) - a * mx, 0.5, 1).map(b => linear(a, b))); if (!all.length) all = [linear(Math.sign(t.c[0]) * 0.25, roundTo(t.f(mx), 0.5))]; }
  else if (t.kind === 'parabola') { const a0 = t.c[0], g = Math.sign(a0) || 1; all = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5].filter(a => a / Math.abs(a0) < 1.75 && a / Math.abs(a0) > 0.57).flatMap(a => near(t.v, 0.5, 1).flatMap(h => near(t.k, 0.5, 2).map(k => parabola(g * a, h, k)))); if (!all.length) all = [parabola(g * Math.max(0.25, Math.round(Math.abs(a0))), roundTo(t.v, 0.5), roundTo(t.k, 0.5))]; }
  else { all = [0.5, 1, 1.5, 2, 3, 4].filter(w => Math.abs(Math.log(w / t.w)) < 0.45).flatMap(w => { const q = Math.round(wrap(t.w * mx + t.at - w * mx) / (Math.PI / 2)) % 4; return near(t.A, 0.5, 1).filter(A => A > 0).flatMap(A => near(t.up, 0.5, 1).map(up => wave(A, w, q, up))); }); if (!all.length) all = [wave(Math.max(0.5, roundTo(t.A, 0.5)), Math.max(0.5, roundTo(t.w, 0.5)), Math.round(wrap(t.at) / (Math.PI / 2)) % 4, roundTo(t.up, 0.5))]; }
  const seen = new Set<string>();
  return all.filter(n => !seen.has(n.eq) && !!seen.add(n.eq)).map(n => ({ ...n, off: offTo(r.p, n.f, n.d, s) })).sort((x, y) => x.off + PLAIN * x.cost - y.off - PLAIN * y.cost);
};
/** what else it may have meant: the next best numbers, and the simpler kinds that lie nearly as near */
export const others = (r: Good, list: Curve[], s: Scale = ONE): Curve[] => {
  const n = list[0], more = r.tried.slice(0, r.tried.findIndex(t => t.kind === r.kind)).filter(t => t.off < r.off + 0.16 && (t.kind !== 'parabola' || Math.abs(t.c[0]) > 0.12)).map(t => neatCurves(r, t, s)[0]);
  return [...list.slice(1), ...more].filter((m, i, a) => m.eq !== n.eq && a.findIndex(o => o.eq === m.eq) === i && m.off < n.off + 0.16).sort((a, b) => a.off - b.off).slice(0, 3);
};
