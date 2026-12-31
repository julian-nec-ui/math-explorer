"use client";

// (it. 1217, Julian: the American plan, step 1) Two-Step Inequalities, grade 7 (7.EE.4b): ax + b > c solved with the moves of an equation, on a balance that leans, its answer
// on the number line (an empty or a full ring, an arrow without end; no brackets: they come in grade 8); the sign that turns with a negative number; money, where only
// whole numbers count. The numbers of a seed, the pictures. Used by the board, the lessons and the test
import { useEffect, useRef, useState, type ReactElement } from 'react';
import type { Rng } from '../../testing/model/probModel';
import { BIG } from '../../testing/picFit';
import { EqPans, type EqEx, type EqState } from '../grade8/eqBoth';
import { eqEl } from '../grade8/eqGeo';
import { IvLine, num, type IvP } from '../grade8/ivGeo';
import { JumpFig, coef, holds, plus, tried, turn, type Sg } from '../grade8/iqGeo';
import { twoOf } from './twoGeo';
import './ti.css';

export type { Sg } from '../grade8/iqGeo';
export { holds, turn } from '../grade8/iqGeo';
export const TI_C = '#fb7185', TI_CC = '#fde68a', SIGN_C = '#fda4af';
/** ax + b (sg) c, its end at `s`: c = as + b; the line from lo to hi */
export type TiEx = { a: number; b: number; sg: Sg; s: number; lo: number; hi: number };
export const endOf = (e: TiEx): number => e.a * e.s + e.b;
export const outOf = (e: { a: number; sg: Sg }): Sg => (e.a < 0 ? turn(e.sg) : e.sg);
export const goesUp = (g: Sg): boolean => g === '>' || g === '≥';
export const isFull = (g: Sg): boolean => g === '≥' || g === '≤';
export const SAYS: Record<Sg, string> = { '>': 'greater than', '<': 'less than', '≥': 'greater than or equal to', '≤': 'less than or equal to' };
export const tiText = (a: number, b: number, sg: Sg, c: number): string => `${coef(a)}x${plus(b)} ${sg} ${num(c)}`;
export const tiWords = (e: TiEx, at = 0): string => (at >= 4 ? tiText(1, 0, outOf(e), e.s) : at >= 3 ? tiText(e.a, 0, e.sg, e.a * e.s) : tiText(e.a, e.b, e.sg, endOf(e)));
export const makesAt = (e: TiEx, x: number): number => e.a * x + e.b;
export const worksAt = (e: TiEx, x: number): boolean => holds(makesAt(e, x), e.sg, endOf(e));
/** the number put in the place of x: 2 · 3 + 4, or 3 + 4 */
export const putIn = (e: TiEx, x: number): string => (e.a === 1 ? `${num(x)}${plus(e.b)}` : tried(e, x));
/** a sentence, its sign the brightest; `turned`: it comes round on itself */
export function IqEl({ t, turned = false }: { t: string; turned?: boolean }): ReactElement {
  return <span className="whitespace-nowrap">{t.split(/([<>≤≥])/).map((p, i) => (/^[<>≤≥]$/.test(p) ? <b key={`${i}${p}`} className={`inline-block not-italic mx-[0.12em] ${turned ? 'ti-turn' : ''}`} style={{ color: SIGN_C }}>{p}</b> : p ? <span key={i}>{eqEl(p.trim())}</span> : null)).flatMap((q, i) => (i ? [' ', q] : [q]))}</span>;
}

// ——— the numbers (at most 14 weights on a pan) ———
export const oneIq = (b: number, sg: Sg, s: number): TiEx => ({ a: 1, b, sg, s, lo: 0, hi: 10 });
export function makeOneIq(g: Rng): TiEx { for (;;) { const b = g.int(2, 6), s = g.int(3, 7); if (b !== s && b + s <= 13) return oneIq(b, g.pick(['>', '<'] as const), s); } }
export function makeTwoIq(g: Rng): TiEx { for (;;) { const a = g.int(2, 3), b = g.int(1, 4), s = g.int(3, 5); if (a * s + b <= 14 && b !== s && a !== b) return { a, b, sg: g.pick(['≤', '≥'] as const), s, lo: 0, hi: 10 }; } }
export function makeMinusIq(g: Rng): TiEx { for (;;) { const a = -g.int(2, 3), b = g.int(2, 9), s = g.pick([-3, -2, -1, 2, 3]); if (Math.abs(s) !== -a && a * s + b !== 0) return { a, b, sg: g.pick(['>', '<', '≥', '≤'] as const), s, lo: -5, hi: 5 }; } }
export type Leap = { p: number; q: number };
export const makeLeap = (g: Rng): Leap => { const p = g.int(1, 3); return { p, q: p + g.int(2, 3) }; };
/** money: `have` dollars, `fee` once, `each` for every ride; `most`: how many rides at most, never exactly all the money */
export type Cash = { have: number; fee: number; each: number; most: number };
export function makeCash(g: Rng): Cash { const each = g.pick([4, 5, 6]), fee = g.pick([5, 7, 8, 9].filter(v => v !== each)), most = g.int(3, 5); return { each, fee, most, have: fee + each * most + g.int(1, each - 2) }; }
export const paidFor = (m: Cash, x: number): number => m.fee + m.each * x;
export const exactly = (m: Cash): number => (m.have - m.fee) / m.each;
/** 4.5, 4.67 */
export const short = (v: number): string => num(Math.round(v * 100) / 100);

// ——— what glides: every number of the state goes to its place by itself (the board's own steps; Explain to Me and the lessons give it place by place) ———
export function useGlide(want: Record<string, number>, ms = 900): Record<string, number> {
  const now = useRef<Record<string, number>>(want), [, draw] = useState(0), aim = JSON.stringify(want);
  useEffect(() => {
    const goal = JSON.parse(aim) as Record<string, number>, cur: Record<string, number> = {}; for (const k in goal) cur[k] = now.current[k] ?? 0;
    let id = 0, last = performance.now();
    const step = (): void => { const t = performance.now(), d = Math.min(50, t - last) / ms; last = t; let busy = false; for (const k in goal) { const z = goal[k] - cur[k]; if (z) { const m = Math.max(1, Math.abs(z) > 1.5 ? 6 : 1) * d; cur[k] = Math.abs(z) <= m ? goal[k] : cur[k] + Math.sign(z) * m; busy = true; } } now.current = { ...cur }; draw(x => x + 1); if (busy) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [aim, ms]);
  return Object.fromEntries(Object.keys(want).map(k => [k, now.current[k] ?? 0]));
}

// ——— the line ———
/** `ring`: the end stands there; `fill`: all that works; `m1` … `m3`: how far each number tried has fallen, `v1` … its verdict; `xv`: one the child tries */
export type TiLineState = { ring?: number; fill?: number; xv?: number; m1?: number; m2?: number; m3?: number; v1?: number; v2?: number; v3?: number; hush?: number };
export type OnLine = { n: number; sg: Sg; lo: number; hi: number; /** only whole numbers, from 0 to n */ whole?: boolean };
/** drawn at the size it is seen: nothing is stretched, so it stays sharp */
export function TiLine({ e, s, tries = [], w, h, glide = 700, low = false }: { /** nothing is tried on it: no room kept over it */ low?: boolean; e: OnLine; s: TiLineState; tries?: number[]; w: number; h: number; glide?: number }): ReactElement {
  const up = goesUp(e.sg), full = isFull(e.sg), G = useGlide({ ring: s.ring ?? 0, fill: s.fill ?? 0, m1: s.m1 ?? 0, m2: s.m2 ?? 0, m3: s.m3 ?? 0, v1: s.v1 ?? 0, v2: s.v2 ?? 0, v3: s.v3 ?? 0 }, glide), side = up ? 'L' : 'R';
  const iv = e.whole ? { a: 0, b: e.n, li: true, ri: true } : { a: up ? e.n : null, b: up ? null : e.n, li: up && full, ri: !up && full }, p: IvP = e.whole ? {} : { [`e${side}`]: G.ring, [`k${side}`]: G.ring, fill: G.fill };
  const marbles = s.xv !== undefined ? [{ x: s.xv, d: 1, v: 1 }] : s.hush ? [] : tries.map((x, i) => ({ x, d: G[`m${i + 1}`], v: G[`v${i + 1}`] })).filter(m => m.d > 0);
  return <div className="mx-auto" style={{ width: w, height: low ? h * 0.7 : h }} role="img" aria-label={e.whole ? `the whole numbers from 0 to ${e.n}` : `x ${e.sg} ${e.n} on the number line`}><div style={low ? { transform: `translateY(${-h * 0.3}px)` } : undefined}><IvLine flat hide ex={{ iv, lo: e.lo, hi: e.hi, x: e.n }} c={TI_C} cc={TI_CC} p={p} w={w} h={h} marbles={marbles} ints={e.whole ? G.fill : 0} dots={e.whole} /></div></div>;
}
export const onLine = (e: TiEx): OnLine => ({ n: e.s, sg: outOf(e), lo: e.lo, hi: e.hi });
/** a lesson's or a question's: narrower on a phone, so that its numbers stay big there */
export const tiRoom = (): { w: number; h: number } => (BIG() ? { w: 470, h: 232 } : { w: 330, h: 190 });

// ——— the balance: it leans to the heavy side ———
export const pansOf = (e: TiEx): EqEx => twoOf(e.a, e.b, e.s);
export const leans = (e: TiEx): number => (goesUp(e.sg) ? -0.5 : 0.5);
/** with a number in the box */
export const leanAt = (e: TiEx, x: number): number => Math.max(-1, Math.min(1, (endOf(e) - makesAt(e, x)) * 0.22));
/** first the balance, then (`ln`) the line in its place */
export type PanLine = EqState & TiLineState & { ln?: number };
export function PanLineFig({ e, s, k, near, tries = [] }: { e: TiEx; s: PanLine; k: number; near: boolean; tries?: number[] }): ReactElement {
  const w = (near ? 460 : 640) * k, h = 296 * k, on = !!s.ln, layer = (show: boolean, y: number) => ({ position: 'absolute' as const, inset: 0, display: 'grid', placeItems: 'center', opacity: show ? 1 : 0, transform: `translateY(${show ? 0 : y}px)`, transition: 'opacity .5s ease, transform .6s cubic-bezier(.45,0,.25,1)', pointerEvents: 'none' as const });
  return <div className="relative mx-auto" style={{ width: w, height: h }}>
    <div style={layer(!on, -24 * k)} aria-hidden={on}><EqPans e={pansOf(e)} s={{ tilt: leans(e), ...s, ...(on ? { xv: undefined } : {}) }} scale={k} near={near} /></div>
    <div style={layer(on, 24 * k)} aria-hidden={!on}><TiLine e={onLine(e)} s={s} tries={tries} w={w} h={h * 0.86} /></div>
  </div>;
}

// ——— the sign turns: two numbers jump over zero ———
export function LeapFig({ m, t, w, h, glide = 1300, bare }: { bare?: boolean; m: Leap; t: number; w: number; h: number; glide?: number }): ReactElement { const G = useGlide({ t }, glide); return <div className="mx-auto" style={{ width: w, height: h }}><JumpFig p={m.p} q={m.q} t={G.t} w={w} h={h} bare={bare} /></div>; }

// ——— money: what is paid once, what is paid for each, and all there is ———
/** `n`: how many rides are paid; `off`: the ticket is paid already, only the rides are left; `cut`: the money left is cut into rides */
export type CashState = { n?: number; off?: number; cut?: number; ln?: number; fill?: number; xv?: number };
export function CashFig({ m, s, w, h, what = ['Ticket', 'ride'] }: { m: Cash; s: CashState; w: number; h: number; what?: readonly [string, string] }): ReactElement {
  const want = s.xv ?? s.n ?? 0, G = useGlide({ n: want, off: s.off ?? 0, cut: s.cut ?? 0 }, 650), top = Math.max(m.have + m.each * 1.35, paidFor(m, want) + 2), pad = w * 0.035, u = (w - 2 * pad) / top, X = (d: number) => pad + d * u, bh = Math.min(h * 0.27, 74), y = h * 0.44, f = Math.max(12, Math.min(bh * 0.36, m.each * u * 0.42)), big = Math.max(13, Math.min(h * 0.095, 25));
  const font = { fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 800 } as const, over = paidFor(m, want) > m.have, id = 'ti-cash', n = Math.ceil(G.n), end = X(m.have);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block mx-auto overflow-visible" role="img" aria-label={`${m.have} dollars: ${what[0].toLowerCase()} ${m.fee}, and ${want} times ${m.each}`}>
      <defs>{[['f', '#ffe7a8', '#f2b84b', '#9c6a12'], ['r', '#c4b5fd', '#7c3aed', '#4c1d95'], ['x', '#fecaca', '#ef4444', '#991b1b']].map(([k, a, b, c]) => <linearGradient key={k} id={`${id}-${k}`} x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>)}</defs>
      <rect x={pad} y={y} width={end - pad} height={bh} rx={9} fill="#0f1720" stroke="#3f4c5a" strokeWidth={1.5} />
      {/* (the money that is left when the ticket is paid, cut into rides) */}
      {G.cut > 0 && Array.from({ length: m.most }, (_, i) => <rect key={`c${i}`} x={X(m.fee + i * m.each) + 2} y={y + 3} width={m.each * u - 4} height={bh - 6} rx={6} fill="none" stroke="#4ade80" strokeWidth={2} strokeDasharray="5 5" opacity={Math.max(0, Math.min(1, G.cut * m.most - i))} />)}
      <g opacity={1 - 0.62 * G.off}><rect x={pad + 1.5} y={y + 1.5} width={m.fee * u - 3} height={bh - 3} rx={8} fill={`url(#${id}-f)`} /><text x={X(m.fee / 2)} y={y + bh / 2 + f * 0.36} textAnchor="middle" fontSize={f} fill="#3b2503" style={font}>${m.fee}</text></g>
      {Array.from({ length: n }, (_, i) => { const a = Math.max(0, Math.min(1, G.n - i)), bad = paidFor(m, i + 1) > m.have; return <g key={i} opacity={a} transform={`translate(0 ${-(1 - a) * 26})`}><rect x={X(m.fee + i * m.each) + 1.5} y={y + 1.5} width={m.each * u - 3} height={bh - 3} rx={8} fill={`url(#${id}-${bad ? 'x' : 'r'})`} /><text x={X(m.fee + (i + 0.5) * m.each)} y={y + bh / 2 + f * 0.36} textAnchor="middle" fontSize={f} fill="#fff" style={font}>${m.each}</text></g>; })}
      <path d={`M${end} ${y - h * 0.09} V${y + bh + h * 0.05}`} stroke={over ? '#f87171' : '#4ade80'} strokeWidth={3.5} strokeLinecap="round" />
      <text x={Math.min(end, w - pad - big * 3.6)} y={y - h * 0.125} textAnchor="middle" fontSize={big} fill={over ? '#fca5a5' : '#86efac'} style={font}>You have ${m.have}</text>
      <text x={pad} y={y + bh + big * 1.25} fontSize={big * 0.82} fill="#fcd34d" style={font}>{what[0]}</text>
      <text x={w / 2} y={h - big * 0.45} textAnchor="middle" fontSize={big} fill={over ? '#fca5a5' : '#e2e8f0'} style={font}>{want ? `${m.fee} + ${m.each} · ${want} = $${paidFor(m, want)}${over ? ', too much' : ''}` : `$${m.each} for each ${what[1]}`}</text>
    </svg>
  );
}
