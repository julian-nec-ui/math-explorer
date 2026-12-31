"use client";

// (it. 1208, Julian: "let's add them": 8.EE.7b, numbers in front of x that are not whole) Equations with a part of x: ½x + 3 = 7, 0.75x + 1.5 = 7.5. On the balance x is a
// box of which only some slices are there (its outline waits): the weights off, one slice kept, then the box made whole. A decimal is slices too: 1.5 = 3 halves.
// The numbers of a seed, the sentence, the balance. Used by the board, the lessons and the test
import { type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { Beam, EQ_N, EQ_OK, EQ_X, unit, unitBg } from './eqGeo';
import { G, MOVE, U, gone, heap, row, type Spot } from './eqBoth';
import { serif } from './signs';
import { num } from './ivGeo';

/** p/q · x + b = c; one slice (1/q of a box) weighs w, so x = q · w; `dec`: written as a decimal; `div` (it. 1210): x ÷ q = c, written x over q */
export type PartEx = { p: number; q: number; b: number; c: number; w: number; x: number; dec: boolean; div?: boolean };
export const r2 = (v: number): number => Math.round(v * 100) / 100;
export const coefOf = (e: PartEx): string => (e.dec ? num(r2(e.p / e.q)) : `${e.p}/${e.q}`);
export const mk = (p: number, q: number, w: number, b: number, dec: boolean): PartEx => ({ p, q, b, c: r2(p * w + b), w, x: q * w, dec });
export function makePart(g: Rng, dec: boolean): PartEx {
  // (at most 14 weights on the right, and 12 in the end: they must fit on the pan)
  for (;;) { const [p, q] = g.pick((dec ? [[1, 2], [3, 2], [3, 2], [1, 4], [3, 4]] : [[1, 2], [1, 3], [1, 4], [2, 3], [2, 3], [3, 4]]) as [number, number][]), w = g.int(2, 6), b = dec ? g.pick([0.5, 1.5, 2.5, 1, 2]) : g.int(1, 4); if (q * w <= 12 && p * w + b <= 14 && (p === 1 || w <= 4)) return mk(p, q, w, b, dec); }
}
export const partExamples = (seed: number): [PartEx, PartEx] => { const g = rngOf(Math.max(1, Math.round(seed)) * 2917 + 23); return [makePart(g, false), makePart(g, true)]; };

// ——— the sentence ———
const N = ({ children }: { children: ReactNode }) => <span style={{ color: EQ_N }}>{children}</span>;
const Over = ({ n, d }: { n: ReactNode; d: number }) => <span className="mx-[0.06em] inline-flex flex-col items-center align-middle text-[0.62em] font-extrabold not-italic leading-none" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}><span className="border-b-[0.09em] border-current px-[0.14em] pb-[0.1em]">{n}</span><span className="pt-[0.12em]">{d}</span></span>;
/** ½, or 0.5 */
export const Part = ({ p, q, dec }: { p: number; q: number; dec: boolean }): ReactElement => (dec ? <>{num(r2(p / q))}</> : <Over n={p} d={q} />);
/** x over q */
export const XOver = ({ q, c = EQ_X }: { q: number; c?: string }): ReactElement => <Over n={<span className="italic" style={{ color: c, fontFamily: serif.fontFamily, fontSize: '1.2em' }}>x</span>} d={q} />;
/** how far it is solved: 0 as it was, 3 the weights off, 6 one slice alone, 4 the whole box */
export const PartAt = ({ e, at = 0, style }: { e: PartEx; at?: number; style?: CSSProperties }): ReactElement => (
  <span className="whitespace-nowrap font-bold" style={{ ...serif, ...style }}>{e.div && at !== 4 ? <N><XOver q={e.q} /></N> : <>{at !== 4 && <N><Part p={at === 6 ? 1 : e.p} q={e.q} dec={e.dec} /></N>}<span style={{ color: EQ_X }}>x</span></>}{at === 0 && e.b > 0 && <> + <N>{num(e.b)}</N></>} = <N>{num(at === 0 ? e.c : at === 3 ? e.p * e.w : at === 6 ? e.w : e.x)}</N></span>
);
/** as it is read (`at`: as PartAt's) */
export const partWords = (e: PartEx, at = 0): string => { const k = (p: number) => coefOf({ ...e, p }) + (e.dec ? '' : ' '); return e.div && at !== 4 ? `x ÷ ${e.q} = ${e.c}` : at === 0 ? `${k(e.p)}x${e.b ? ` + ${num(e.b)}` : ''} = ${num(e.c)}` : at === 3 ? `${k(e.p)}x = ${num(r2(e.p * e.w))}` : at === 6 ? `${k(1)}x = ${num(e.w)}` : `x = ${e.x}`; };

// ——— the balance ———
/** `rm`: the weights off (1 the left pan, 2 both); `grp` its slices apart, `one` of them kept; `whole`: the box filled, the weights as many times */
export type PartState = { rm?: number; grp?: number; one?: number; whole?: number; tilt?: number };
const S = 46;
export function PartPans({ e, s, scale = 1, near = false }: { e: PartEx; s: PartState; scale?: number; near?: boolean }): ReactElement {
  const { p, q, b, w, dec } = e, { rm = 0, grp = 0, one = 0, whole = 0, tilt = 0 } = s, cut = p > 1 && !!grp, sw = S / q, many = Math.ceil(p / q), alone = !!whole || (cut && !!one);
  // the boxes: full ones and one begun; cut apart: a slice in each; then one
  const homes = alone ? [0] : cut ? row(p, S, 14) : row(many, S, 8), at = (h: number, r: number): Spot => ({ x: (homes[h] ?? 0) - S / 2 + sw * (r + 0.5), y: 2 });
  const slice = (i: number): Spot => {
    if (i >= p) { const t = { x: -S / 2 + sw * (i - p + 1.5), y: 2 }; return whole ? t : gone(t); }
    if (whole || (cut && one)) return i ? gone({ x: row(p, S, 14)[i] - S / 2 + sw / 2, y: 2 }) : at(0, 0);
    return cut ? at(i, 0) : at(Math.floor(i / q), i % q);
  };
  const slices = Array.from({ length: p + q - 1 }, (_, i) => slice(i)), label = (h: number): ReactNode => { const k = whole ? q : cut ? 1 : Math.min(q, p - h * q); return k === q ? 'x' : e.div ? <XOver q={q} c="#fff" /> : <Part p={k} q={q} dec={dec} />; };
  // the weights: whole ones, and a half at the end
  const nb = Math.ceil(b), half = (j: number) => j === nb - 1 && b % 1 > 0, lw = heap(nb, S + 9).map(o => (rm >= 1 ? gone(o) : o));
  const m = p * w, first = heap(m + nb, 0), rest = heap(m, 0), groups = whole ? q : cut ? p : 0, per = whole && q === 4 ? 1 : 2, gw = per * (U + G) + 9, gx = row(Math.max(groups, 1), gw, 8);
  const inGroup = (i: number, x0: number): Spot => { const r = Math.floor(i / per), inRow = Math.min(per, w - r * per); return { x: x0 + row(inRow, U, G)[i % per], y: 6 + r * (U + G) }; };
  const weight = (j: number): Spot => {
    const g = Math.floor(j / w), i = j % w; // (its group, its place there)
    if (whole) return g < q ? inGroup(i, gx[g]) : gone(rest[j] ?? first[j]);
    if (j >= m) return gone(inGroup(i, 0)); // (the ones that come when the box is made whole)
    if (cut) return one ? (g ? gone(inGroup(i, gx[g])) : inGroup(i, 0)) : inGroup(i, gx[g]);
    return rm >= 2 ? rest[j] : first[j];
  };
  const put = (o: Spot, wd: number, h: number): CSSProperties => ({ position: 'absolute', left: -wd / 2, top: -h, width: wd, height: h, transform: `translate(${o.x}px, ${-o.y}px)${o.off ? ' scale(.6)' : ''}`, opacity: o.off ? 0 : 1, transition: MOVE });
  const Unit = (o: Spot, k: string, small = false) => <span key={k} className={unit} style={{ ...unitBg, ...put(o, small ? U / 2 : U, U), ...(small ? { borderRadius: 3 } : {}) }} />;
  const dash = (x: number, i: number, wd: number, h: number, col: string, on: boolean) => <span key={`g${i}`} className="absolute rounded-lg" style={{ left: -wd / 2, top: -h, width: wd, height: h, transform: `translate(${x}px, 0)`, border: `2px dashed ${col}`, background: `color-mix(in srgb, ${col} 12%, transparent)`, opacity: on ? 1 : 0, transition: MOVE }} />;
  const shown = Math.max(many, p), gh = Math.ceil(w / per) * (U + G) + 11, holders = Array.from({ length: shown }, (_, h) => ({ h, on: h < homes.length, x: homes[h] ?? row(p, S, 14)[h] ?? 0 }));
  return <Beam free near={near} drop={112} pw={192} tilt={tilt} scale={scale} label={`a balance: ${partWords(e)}`}
    left={<>
      {slices.map((o, i) => <span key={`s${i}`} style={{ ...put(o, sw - 1, S - 4), background: 'linear-gradient(180deg,#c4b5fd,#7c3aed 60%,#4c1d95)', borderRadius: 5, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.5),0 3px 0 #2e1065' }} />)}
      {holders.map(({ h, on, x }) => <span key={`h${h}`} className="absolute grid place-items-center rounded-[9px] font-extrabold italic text-white [text-shadow:0_1px_3px_#1e0a45,0_0_4px_#1e0a45]" style={{ left: -S / 2, top: -S, width: S, height: S, transform: `translate(${x}px, 0)`, border: '2px dashed rgba(196,181,253,.75)', fontFamily: serif.fontFamily, fontSize: 25, opacity: on ? 1 : 0, transition: MOVE }}><span className={dec && !(label(h) === 'x') ? 'text-[0.66em] not-italic' : ''}>{on ? label(h) : ''}</span></span>)}
      {lw.map((o, i) => Unit(o, `w${i}`, half(i)))}
    </>}
    right={<>
      {Array.from({ length: Math.max(p, q) }, (_, i) => dash(cut && one && !whole ? 0 : gx[i] ?? 0, i, gw, gh, whole ? '#a78bfa' : EQ_OK, cut && one && !whole ? i === 0 : i < groups))}
      {Array.from({ length: Math.max(m, q * w) }, (_, j) => Unit(weight(j), `u${j}`))}
      {Array.from({ length: nb }, (_, j) => { const o = first[m + j]; return Unit(rm >= 2 ? gone(o) : o, `b${j}`, half(j)); })}
    </>} />;
}
