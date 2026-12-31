"use client";

// (it. 1031, Julian: "then go on with the next one for algebra") Inequalities — grade 8, Algebra: ax + b ≥ c solved like an equation on
// the balance (which leans instead of standing level), and its answer an interval on the line. The last case: a minus before the
// x — dividing by a negative number turns the sign round, shown by numbers that jump over zero. The numbers of a seed, the
// sentence in colour, the jump. Used by the board, the lessons and the test
import { type ReactElement, type ReactNode } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { num, par, type Iv, type IvEx } from './ivGeo';
import { serif } from './signs';

export type Sg = '≥' | '>' | '≤' | '<';
export const SGS: Sg[] = ['≥', '>', '≤', '<'];
export const IQ_TABS = ['At least', 'More than', 'At most', 'Less than', 'Minus x'] as const;
export const IQ_COL: [string, string][] = [['#38bdf8', '#fbbf24'], ['#f472b6', '#5eead4'], ['#a78bfa', '#facc15'], ['#4ade80', '#fb7185'], ['#fb923c', '#7dd3fc']];
export const SG_WORDS: Record<Sg, string> = { '≥': 'at least', '>': 'more than', '≤': 'at most', '<': 'less than' };
export const turn = (s: Sg): Sg => (({ '≥': '≤', '>': '<', '≤': '≥', '<': '>' }) as const)[s];
export const holds = (l: number, s: Sg, r: number): boolean => (s === '≥' ? l >= r : s === '>' ? l > r : s === '≤' ? l <= r : l < r);
/** ax + b (sg) c, whose end is s = (c − b) / a, a whole number; `x`: a number to try */
export type IqEx = { a: number; b: number; c: number; sg: Sg; s: number; lo: number; hi: number; x: number };
export const outSg = (e: { a: number; sg: Sg }): Sg => (e.a < 0 ? turn(e.sg) : e.sg);
export const setOf = (e: { a: number; sg: Sg; s: number }): Iv => { const o = outSg(e); return o === '≥' || o === '>' ? { a: e.s, b: null, li: o === '≥', ri: false } : { a: null, b: e.s, li: false, ri: o === '≤' }; };
export const leftAt = (e: IqEx, x: number): number => e.a * x + e.b;
export const okAt = (e: IqEx, x: number): boolean => holds(leftAt(e, x), e.sg, e.c);
const mk = (a: number, b: number, sg: Sg, s: number, neg: boolean): IqEx => { const lo = neg ? s - 4 : Math.max(0, s - 3); return { a, b, c: a * s + b, sg, s, lo, hi: lo + 8, x: s + (['≥', '>'].includes(a < 0 ? turn(sg) : sg) ? 2 : -1) }; };
export const makeIq = (g: Rng, sg: Sg, neg = false, lv = 1): IqEx => {
  if (neg) return mk(-g.int(2, lv > 1 ? 5 : 3), g.int(3, 12), sg, g.int(1, lv > 1 ? 6 : 4), true);
  // (the weights must fit on the pan: at most 16 on the right)
  for (;;) { const a = g.int(2, 4), b = g.int(1, 5), s = g.int(2, 5); if (a * s + b <= 16) return mk(a, b, sg, s, false); }
};
export const iqExamples = (seed: number): IqEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 4409 + 7); return [...SGS.map(s => makeIq(g, s)), makeIq(g, g.pick(SGS), true)]; };
export const viewIq = (e: IqEx): IvEx => ({ iv: setOf(e), lo: e.lo, hi: e.hi, x: e.x });

export const coef = (a: number): string => (a === 1 ? '' : a === -1 ? '−' : num(a));
export const plus = (b: number): string => (b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`);
export const iqText = (a: number, b: number, sg: Sg, c: number): string => `${coef(a)}x${plus(b)} ${sg} ${num(c)}`;
export const tried = (e: { a: number; b: number }, x: number): string => `${num(e.a)} · ${par(x)}${plus(e.b)}`;
// the sentence in colour: its sign the brightest
export const Sign = ({ children }: { children: ReactNode }): ReactElement => <>{' '}<span data-wand-op className="not-italic mx-[0.06em]" style={{ color: '#fda4af' }}>{children}</span>{' '}</>;
export const IqT = ({ a, b = 0, sg, c }: { a: number; b?: number; sg: Sg; c: ReactNode }): ReactElement => (
  <span className="whitespace-nowrap"><span style={{ color: '#f2b84b' }}>{coef(a)}</span><i style={{ color: '#c4b5fd', ...serif }}>x</i>{b !== 0 && <> {b < 0 ? '−' : '+'} <span style={{ color: '#f2b84b' }}>{Math.abs(b)}</span></>}<Sign>{sg}</Sign><span style={{ color: '#f2b84b' }}>{typeof c === 'number' ? num(c) : c}</span></span>
);

// why the sign turns: two numbers, the small one and the big one, jump over zero (`t` 0 … 1) — and now the other one is bigger
/** `bare`: what it says stands above it already */
export function JumpFig({ p = 2, q = 5, t, w, h, bare = false }: { bare?: boolean; p?: number; q?: number; t: number; w: number; h: number }): ReactElement {
  const m = q + 1, pad = Math.max(18, w * 0.05), u = (w - 2 * pad) / (2 * m), X = (v: number) => w / 2 + v * u, fs = Math.max(11, Math.min(22, h * 0.12)), y = h * 0.72, r = Math.max(9, Math.min(20, h * 0.095, u * 0.46));
  const mono = { fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 800 } as const, top = Math.max(1.35 * r + fs * 1.6, h * 0.22), rise = Math.min(q * u, y - top) ;
  const ball = (v: number, c: string, k: string) => { const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, an = Math.PI * e, x = w / 2 + Math.cos(an) * v * u, by = y - Math.sin(an) * rise * (v / q) - r * 0.2;
    return <g key={k}>
      {t > 0 && <path d={`M${X(v)} ${y} A${v * u} ${rise * (v / q)} 0 0 0 ${X(-v)} ${y}`} fill="none" stroke={c} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="5 5" pathLength={undefined} />}
      <ellipse cx={x} cy={y + r * 0.95} rx={r * 0.8} ry={r * 0.2} fill="#000" opacity={0.4} />
      <circle cx={x} cy={by} r={r} fill={c} stroke="#0b0f14" strokeWidth={1.5} /><ellipse cx={x - r * 0.3} cy={by - r * 0.4} rx={r * 0.34} ry={r * 0.2} fill="#fff" opacity={0.75} />
    </g>; };
  const word = t < 0.5 ? `${p} < ${q}` : `−${p} > −${q}`, o = Math.abs(t - 0.5) * 2;
  return (
    <svg data-iq-jump viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block overflow-visible" role="img" aria-label={`${p} is less than ${q}, but −${p} is more than −${q}`}>
      <line x1={8} x2={w - 8} y1={y} y2={y} stroke="#94a3b8" strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: 2 * m - 1 }, (_, i) => i - m + 1).map(v => { const on = [p, q, -p, -q].includes(v); return <g key={v}><line x1={X(v)} x2={X(v)} y1={y} y2={y + r + 4} stroke="#94a3b8" strokeWidth={v ? 1.6 : 3} />
        {(on || !v || u > fs * 1.7) && <text x={X(v)} y={y + r + 6 + fs} textAnchor="middle" fontSize={fs * (on ? 1.1 : 0.95)} fill={Math.abs(v) === p ? '#7dd3fc' : Math.abs(v) === q ? '#fbbf24' : '#94a3b8'} style={mono}>{num(v)}</text>}</g>; })}
      {ball(q, '#fbbf24', 'q')}{ball(p, '#38bdf8', 'p')}
      {!bare && <text x={w / 2} y={fs * 1.55} textAnchor="middle" fontSize={fs * 1.65} fill={t < 0.5 ? '#e2e8f0' : '#fda4af'} opacity={0.15 + 0.85 * o} style={mono}>{word}</text>}
    </svg>
  );
}
