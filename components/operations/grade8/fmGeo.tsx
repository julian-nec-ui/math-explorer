"use client";

// (it. 1061, Julian: "grade 8, Algebra › Working with Letters, chapter 2 — go on") Short formulas, each one seen as an AREA: (x + b)² a
// square of side x + b — its four pieces x², bx, bx, b²; the two bx stand together: 2bx —; (x − b)² a square x² with a strip b wide
// taken off the top and one off the side, the corner taken twice so given back; (x − b)(x + b) a square x² without its corner b², the
// rest cut and turned into a rectangle x + b by x − b; (x + p)(x + q) a rectangle of four pieces, px and qx together. The letter x is
// drawn as a length of its own (longer than any number), the numbers in units. The figure only follows the story's parts
import { remK } from '../../math/remK';
import { type ReactElement } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { LtT } from './ltGeo';

export const FM_TABS = ['(a + b)²', '(a − b)²', '(a − b)(a + b)', '(x + p)(x + q)'] as const;
export const FM_COL = ['#60a5fa', '#f472b6', '#facc15', '#4ade80'];
/** a case: 0 (x + b)², 1 (x − b)², 2 (x − b)(x + b), 3 (x + p)(x + q) — b is p; q only for 3 */
export type FmEx = { k: number; p: number; q: number };
export const makeFm = (g: Rng, k: number): FmEx => (k === 3 ? (() => { const p = g.int(1, 5); let q = g.int(1, 5); if (q === p) q = p === 5 ? 4 : p + 1; return { k, p, q }; })() : { k, p: g.int(k === 0 ? 1 : 2, 5), q: 0 });
export const fmExamples = (seed: number): FmEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 7243 + 11); return FM_TABS.map((_, k) => makeFm(g, k)); };
const cx = (n: number) => (n === 1 ? 'x' : `${n}x`);
export function fmText(e: FmEx): { q: string; pieces: string; ans: string; rule: string; say: { q: string; ans: string } } {
  const { p: b, q } = e;
  if (e.k === 0) return { q: `(x + ${b})²`, pieces: `x² + ${cx(b)} + ${cx(b)} + ${b * b}`, ans: `x² + ${cx(2 * b)} + ${b * b}`, rule: '(a + b)² = a² + 2ab + b²', say: { q: `x plus ${b}, squared`, ans: `x squared plus ${2 * b} x plus ${b * b}` } };
  if (e.k === 1) return { q: `(x − ${b})²`, pieces: `x² − ${cx(b)} − ${cx(b)} + ${b * b}`, ans: `x² − ${cx(2 * b)} + ${b * b}`, rule: '(a − b)² = a² − 2ab + b²', say: { q: `x minus ${b}, squared`, ans: `x squared minus ${2 * b} x plus ${b * b}` } };
  if (e.k === 2) return { q: `(x − ${b})(x + ${b})`, pieces: `x² − ${b * b}`, ans: `x² − ${b * b}`, rule: '(a − b)(a + b) = a² − b²', say: { q: `x minus ${b}, times x plus ${b}`, ans: `x squared minus ${b * b}` } };
  return { q: `(x + ${b})(x + ${q})`, pieces: `x² + ${cx(b)} + ${cx(q)} + ${b * q}`, ans: `x² + ${cx(b + q)} + ${b * q}`, rule: '(x + p)(x + q) = x² + (p + q)x + pq', say: { q: `x plus ${b}, times x plus ${q}`, ans: `x squared plus ${b + q} x plus ${b * q}` } };
}
/** both sides at x */
export function fmAt(e: FmEx, x: number): { q: string; qv: number; ans: string; av: number } {
  const { p: b, q } = e;
  if (e.k === 0) return { q: `(${x} + ${b})²`, qv: (x + b) ** 2, ans: `${x}² + ${2 * b}·${x} + ${b * b}`, av: x * x + 2 * b * x + b * b };
  if (e.k === 1) return { q: `(${x} − ${b})²`, qv: (x - b) ** 2, ans: `${x}² − ${2 * b}·${x} + ${b * b}`, av: x * x - 2 * b * x + b * b };
  if (e.k === 2) return { q: `(${x} − ${b})(${x} + ${b})`, qv: (x - b) * (x + b), ans: `${x}² − ${b * b}`, av: x * x - b * b };
  return { q: `(${x} + ${b})(${x} + ${q})`, qv: (x + b) * (x + q), ans: `${x}² + ${b + q}·${x} + ${b * q}`, av: x * x + (b + q) * x + b * q };
}
export const FmT = LtT;
// the order of the parts at rest
export const FM_REST: string[][] = [['g', 'h', 'p', 'o', 'm'], ['g', 'p', 'c', 'f'], ['g', 'c', 'o', 'm'], ['g', 'h', 'p', 'o', 'm']];

const ease = (v: number) => (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
const cl = (v: number) => Math.max(0, Math.min(1, v));
const C = { x2: ['#60a5fa', '#bfdbfe'], bx: ['#a78bfa', '#ddd6fe'], qx: ['#2dd4bf', '#99f6e4'], b2: ['#fbbf24', '#fde68a'], neg: ['#f87171', '#fecaca'], back: ['#4ade80', '#bbf7d0'] } as const;
// (a piece that turns, `m` 0 … 1: from its place (x, y — w by h) to (tx, ty) standing up — h by w —, turning about its middle as it goes)
type Pc = { x: number; y: number; w: number; h: number; c: readonly [string, string]; l: string; o: number; tx?: number; ty?: number; m?: number; glow?: number };

export function AreaFig({ e, p, w, h }: { e: FmEx; p: Record<string, number>; w: number; h: number }): ReactElement {
  const b = e.p, q = e.k === 3 ? e.q : e.p, L = Math.max(5, Math.max(b, q) + 2.6), P = (k: string) => p[k] ?? 0, E = (k: string) => ease(cl(P(k)));
  const pcs: Pc[] = [], side: { s: string; x: number; y: number; vert?: boolean; o: number }[] = [];
  let W0 = 0, H0 = 0, outline: { x: number; y: number; w: number; h: number; o: number } | null = null;
  const gap = 0.55;
  if (e.k === 0 || e.k === 3) {
    // the square (rectangle) of side x + b by x + q; its pieces come one by one, part from each other (o), and the two middle ones stand
    // together (m): bx turned up beside qx
    const o = E('o') * gap, m = E('m'), on = (i: number) => cl(P('p') * 4 - i);
    W0 = L + b + gap * 2 + (q + 0.4) * 1.0 + 0.6; H0 = L + q + gap;
    outline = { x: 0, y: 0, w: L + b, h: L + q, o: E('g') * (1 - E('o')) };
    const lab2 = e.k === 0 ? `${cx(b)}` : `${cx(b)}`, labq = `${cx(q)}`;
    pcs.push({ x: -o, y: -o, w: L, h: L, c: C.x2, l: 'x²', o: on(0) });
    pcs.push({ x: L + o, y: -o, w: b, h: L, c: C.bx, l: lab2, o: on(1) });
    // (the bottom strip: x wide, q high — turned up and set beside the other at m)
    const bx0 = -o, by0 = L + o, tx = L + o + b + 0.12, ty = -o;
    pcs.push({ x: bx0, y: by0, w: L, h: q, c: e.k === 0 ? C.bx : C.qx, l: labq, o: on(2), tx, ty, m });
    pcs.push({ x: L + o + (e.k === 0 ? 0 : 0), y: L + o, w: b, h: q, c: C.b2, l: `${b * q}`, o: on(3) });
    const so = E('g');
    side.push({ s: 'x', x: L / 2, y: -0.75 - o, o: so }, { s: `${b}`, x: L + o + b / 2, y: -0.75 - o, o: so * (1 - m) }, { s: 'x', x: -0.8 - o, y: L / 2, vert: true, o: so }, { s: `${q}`, x: -0.8 - o, y: L + o + q / 2, vert: true, o: so * (1 - m) });
    if (m > 0.6) side.push({ s: e.k === 0 ? `${cx(2 * b)}` : `${cx(b + q)}`, x: L + o + (b + 0.12 + q) / 2, y: -0.75 - o, o: cl((m - 0.6) / 0.4) });
  } else if (e.k === 4) {
    // (it. 1062, Factoring: x² + bx = x(x + b)) x² and b bars of x lying apart; they come together (`a`): a rectangle x high, x + b wide
    const A = E('a'), gp = 1.4 * (1 - A);
    W0 = L + b + gp; H0 = L;
    outline = { x: 0, y: 0, w: L + b, h: L, o: cl((A - 0.7) / 0.3) };
    pcs.push({ x: 0, y: 0, w: L, h: L, c: C.x2, l: 'x²', o: E('g') });
    for (let i = 0; i < b; i++) pcs.push({ x: L + gp + i * (1 + 0.25 * (1 - A)), y: 0, w: 1, h: L, c: C.bx, l: 'x', o: E('g') });
    side.push({ s: 'x', x: -0.8, y: L / 2, vert: true, o: E('g') }, { s: 'x', x: L / 2, y: -0.75, o: E('g') * (1 - A) }, { s: `x + ${b}`, x: (L + b) / 2, y: -0.75, o: cl((A - 0.6) / 0.4) });
  } else if (e.k === 1) {
    // x², a strip b off the top and one b off the side — red —, the corner taken twice: given back (green); what is left: (x − b)²
    W0 = L; H0 = L;
    outline = { x: 0, y: 0, w: L, h: L, o: E('g') };
    pcs.push({ x: 0, y: 0, w: L, h: L, c: C.x2, l: '', o: E('g') });
    const t1 = cl(P('p') * 2), t2 = cl(P('p') * 2 - 1), cc = E('c'), f = E('f');
    pcs.push({ x: 0, y: 0, w: L, h: b, c: C.neg, l: `−${cx(b)}`, o: ease(t1) * 0.92 * (1 - f * 0.5) });
    pcs.push({ x: 0, y: 0, w: b, h: L, c: C.neg, l: `−${cx(b)}`, o: ease(t2) * 0.92 * (1 - f * 0.5) });
    pcs.push({ x: 0, y: 0, w: b, h: b, c: C.back, l: `+${b * b}`, o: cc });
    pcs.push({ x: b, y: b, w: L - b, h: L - b, c: C.x2, l: `(x − ${b})²`, o: f, glow: f });
    side.push({ s: 'x', x: L / 2, y: -0.75, o: E('g') }, { s: 'x', x: -0.8, y: L / 2, vert: true, o: E('g') }, { s: `${b}`, x: L + 0.6, y: b / 2, o: t1 }, { s: `${b}`, x: b / 2, y: L + 0.65, o: t2 });
  } else {
    // x² without its corner b² (slides off), then the bottom piece turned and set at the side: a rectangle x + b by x − b
    const cc = E('c'), o = E('o'), m = E('m');
    W0 = L + b + 0.2; H0 = L + 1.6;
    outline = { x: 0, y: 0, w: L, h: L, o: E('g') * (1 - o) };
    pcs.push({ x: 0, y: 0, w: L, h: L - b, c: C.x2, l: m > 0.5 ? '' : '', o: E('g') });
    // (the bottom-left piece: x − b wide, b high → turned up, at the right: b wide, x − b high)
    const bx0 = 0, by0 = L - b + o * 0.35, tx = L + 0.06, ty = 0;
    pcs.push({ x: bx0, y: by0, w: L - b, h: b, c: C.bx, l: '', o: E('g'), tx, ty, m });
    pcs.push({ x: L - b + cc * 1.2, y: L - b + cc * 1.6, w: b, h: b, c: C.neg, l: `−${b * b}`, o: E('g') * (1 - cl((cc - 0.55) / 0.45)) });
    const so = E('g');
    side.push({ s: 'x', x: L / 2, y: -0.75, o: so * (1 - m) }, { s: 'x', x: -0.8, y: L / 2, vert: true, o: so * (1 - o) }, { s: `${b}`, x: L - b / 2, y: L + 0.65, o: so * (1 - cc) });
    if (m > 0.5) side.push({ s: `x + ${b}`, x: (L + b) / 2, y: -0.75, o: cl((m - 0.5) / 0.5) }, { s: `x − ${b}`, x: -1.35, y: (L - b) / 2, vert: true, o: cl((m - 0.5) / 0.5) });
    if (m > 0.8) side.push({ s: `x² − ${b * b}`, x: (L + b) / 2, y: (L - b) / 2, o: cl((m - 0.8) / 0.2) });
  }
  // (the room: the pieces, and the words round them — on the left and on top)
  const lx0 = -1.75, ty0 = -1.35, by1 = H0 + 0.9, u = Math.min((w - 12) / (W0 - lx0 + 0.4), (h - 8) / (by1 - ty0), 70 * remK()), ox = (w - (W0 - lx0) * u) / 2 - lx0 * u, oy = (h - (by1 - ty0) * u) / 2 - ty0 * u;
  const X = (v: number) => ox + v * u, Y = (v: number) => oy + v * u, fs = Math.max(13, Math.min(26 * remK(), u * 0.8));
  return (
    <svg data-fm-fig viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible" role="img" aria-label="the formula as an area">
      {outline && outline.o > 0.01 && <rect x={X(outline.x)} y={Y(outline.y)} width={outline.w * u} height={outline.h * u} fill="none" stroke="#e2e8f0" strokeWidth={2} strokeDasharray={`${(outline.w + outline.h) * 2 * u}`} strokeDashoffset={(1 - outline.o) * (outline.w + outline.h) * 2 * u} opacity={0.85} />}
      {e.k !== 1 && e.k !== 2 && P('h') > 0.01 && <g opacity={E('h') * (1 - E('o'))} stroke="#e2e8f0" strokeWidth={1.6} strokeDasharray="6 5">
        <line x1={X(L)} y1={Y(0)} x2={X(L)} y2={Y(0) + (L + q) * u * E('h')} /><line x1={X(0)} y1={Y(L)} x2={X(0) + (L + b) * u * E('h')} y2={Y(L)} />
      </g>}
      {pcs.map((c, i) => {
        if (c.o <= 0.01) return null;
        const m = c.m ?? 0, c0 = [c.x + c.w / 2, c.y + c.h / 2], c1 = c.tx === undefined ? c0 : [c.tx + c.h / 2, (c.ty ?? 0) + c.w / 2];
        const mx = X(c0[0] + (c1[0] - c0[0]) * m), my = Y(c0[1] + (c1[1] - c0[1]) * m), rw = c.w * u, rh = c.h * u, small = m > 0.5 ? Math.min(rw, rh) : Math.min(rw, rh);
        return (
          <g key={i} opacity={c.o}>
            <rect x={-rw / 2} y={-rh / 2} width={rw} height={rh} rx={3} transform={`translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${(90 * m).toFixed(1)})`} fill={`color-mix(in srgb, ${c.c[0]} 52%, #0b1018)`} stroke={c.c[1]} strokeWidth={1.6} style={c.glow ? { filter: `drop-shadow(0 0 ${8 * c.glow}px ${c.c[0]})` } : undefined} />
            {c.l && small > fs * 0.9 && <text x={mx} y={my + 1} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(fs * 1.15, small * 0.5, Math.max(rw, rh) / (c.l.length * 0.55))} fontWeight={800} fill="#f8fafc" style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic', paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 3 }}>{c.l}</text>}
          </g>
        );
      })}
      {side.map((s, i) => s.o > 0.01 && <text key={`s${i}`} x={X(s.x)} y={Y(s.y)} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fontWeight={800} fill="#fde68a" opacity={s.o} transform={s.vert ? `rotate(-90 ${X(s.x)} ${Y(s.y)})` : undefined} style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic', paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 3 }}>{s.s}</text>)}
    </svg>
  );
}
