"use client";

// (it. 1207, Julian: "grade 8 shows 2x + 3 = 11, that is 7th grade in America: put it right") Equations of grade 8 (8.EE.7): x on both sides; parentheses; and the
// two where the boxes go away — no solution, every x. The numbers of a seed, the sentence at each step, and the balance with boxes on both pans: every box and
// weight has its place and glides to the next one (a bag opened, taken off, shared). Used by the board, the lessons and the test
import { type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { Beam, EQ_N, EQ_OK, EQ_X, box, boxBg, unit, unitBg } from './eqGeo';
import { serif } from './signs';

export const EQ_TABS = ['Both sides', 'Parentheses', 'No solution', 'Every x'] as const;
export const EQ_COL = ['#a78bfa', '#38bdf8', '#f472b6', '#4ade80'];
/** ax + b = dx + c; `par`: a(x + b) = dx + c. x: the answer (0: none, or every number) */
/** `less` (it. 1209): ax − b = c, the b are balloons that pull the pan up */
export type EqEx = { k: 0 | 1 | 2 | 3; a: number; b: number; d: number; c: number; x: number; par: boolean; less?: boolean };
/** the weights on the left once the bags are open; the boxes left when one side has none */
export const weightsOf = (e: EqEx): number => (e.par ? e.a * e.b : e.b);
export const boxesOf = (e: EqEx): number => e.a - e.d;
export const leftOf = (e: EqEx, x: number): number => e.a * x + (e.less ? -1 : 1) * weightsOf(e);
export const rightOf = (e: EqEx, x: number): number => e.d * x + e.c;
export function makeEqEx(k: EqEx['k'], g: Rng): EqEx {
  // (at most 14 weights on the right: they must fit on the pan)
  if (k === 0) { const n = g.int(2, 3), d = g.int(1, 5 - n), x = g.int(2, n === 3 ? 4 : 5), b = g.int(1, 14 - n * x > 4 ? 4 : 14 - n * x); return { k, a: n + d, b, d, c: n * x + b, x, par: false }; }
  if (k === 1) for (;;) { const a = g.int(2, 3), d = g.int(1, a - 1), b = g.int(2, 3), n = a - d, x = g.int(2, 5), c = n * x + a * b; if (c <= 14 && !(n === 1 && a === 3)) return { k, a, b, d, c, x, par: true }; }
  if (k === 2) { const a = g.int(2, 4), b = g.int(1, 6), c = b + g.pick([-3, -2, 2, 3, 4].filter(z => b + z > 0)); return { k, a, b, d: a, c, x: 0, par: false }; }
  const a = g.int(2, 3), b = g.int(2, 4); return { k: 3, a, b, d: a, c: a * b, x: 0, par: true };
}
export const eqExamples = (seed: number): EqEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 3571 + 11); return ([0, 1, 2, 3] as const).map(k => makeEqEx(k, g)); };

// ——— the sentence ———
const N = ({ children }: { children: ReactNode }) => <span style={{ color: EQ_N }}>{children}</span>;
export const Xs = ({ n = 1 }: { n?: number }): ReactElement => <>{n !== 1 && <N>{n}</N>}<span style={{ ...serif, color: EQ_X }}>x</span></>;
export const Side = ({ n, m }: { n: number; m: ReactNode }): ReactElement => <>{n > 0 && <Xs n={n} />}{n > 0 && m !== 0 && ' + '}{(n === 0 || m !== 0) && <N>{m}</N>}</>;
/** how far it is solved: 0 as it was, 1 the bags open, 2 the boxes on one side only, 3 the weights off, 4 one box, 7 one bag (it. 1209) */
export const eqSides = (e: EqEx, at: number): [ReactNode, ReactNode] => {
  const B = weightsOf(e), n = boxesOf(e);
  if (at === 7) return [<Side key="l" n={1} m={e.b} />, <N key="r">{e.c / e.a}</N>];
  if (e.less) return at === 3 ? [<Xs key="l" n={e.a} />, <N key="r">{e.c + e.b}</N>] : at === 4 ? [<Xs key="l" />, <N key="r">{e.x}</N>] : [<><Xs n={e.a} /> − <N>{e.b}</N></>, <N key="r">{e.c}</N>];
  return at === 0 && e.par ? [<><N>{e.a}</N>(<Side n={1} m={e.b} />)</>, <Side key="r" n={e.d} m={e.c} />] : at <= 1 ? [<Side key="l" n={e.a} m={B} />, <Side key="r" n={e.d} m={e.c} />]
    : at === 2 ? [<Side key="l" n={n} m={B} />, <N key="r">{e.c}</N>] : at === 3 ? [<Side key="l" n={n} m={0} />, <N key="r">{e.c - B}</N>] : [<Xs key="l" />, <N key="r">{e.x}</N>];
};
export const EqAt = ({ e, at = 0, style }: { e: EqEx; at?: number; style?: CSSProperties }): ReactElement => { const [l, r] = eqSides(e, at); return <span className="whitespace-nowrap font-bold" style={{ ...serif, ...style }}>{l} = {r}</span>; };
/** as it is read: 5x + 2 = 3x + 10 (`at`: as EqAt's) */
export const eqWords = (e: EqEx, at = 0): string => {
  const B = weightsOf(e), n = boxesOf(e), x = (k: number) => (k === 1 ? 'x' : `${k}x`), side = (k: number, m: number) => (k ? `${x(k)}${m ? ` + ${m}` : ''}` : `${m}`);
  if (at === 7) return `${side(1, e.b)} = ${e.c / e.a}`; if (e.less) return at === 3 ? `${x(e.a)} = ${e.c + e.b}` : at === 4 ? `x = ${e.x}` : `${x(e.a)} − ${e.b} = ${e.c}`;
  return at === 0 && e.par ? `${e.a}(x + ${e.b}) = ${side(e.d, e.c)}` : at <= 1 ? `${side(e.a, B)} = ${side(e.d, e.c)}` : at === 2 ? `${side(n, B)} = ${e.c}` : at === 3 ? `${side(n, 0)} = ${e.c - B}` : `x = ${e.x}`;
};

// ——— the balance ———
/** `open`: the bags; `bag` (it. 1209): both sides shared by the bags (1), one of them kept (2), its weights off (3); with `less`, `rm`: the weights come (1), and go with the balloons (2); `bx`, `rm`: the boxes, the weights taken off (1 the left pan, 2 both); `grp` shared, `one` a group kept; `xv`: a number tried, on the boxes */
export type EqState = { bag?: number; open?: number; bx?: number; rm?: number; grp?: number; one?: number; tilt?: number; xv?: number };
// (`Spot`: a tile's place, from the middle of the pan's floor; `row`, `heap`: a row of them, the weights piled up; `gone`: up and out. eqPart.tsx too)
const S = 36;
export const U = 18, G = 3, MOVE = 'transform .95s cubic-bezier(.4,0,.2,1), opacity .55s';
export type Spot = { x: number; y: number; off?: boolean };
export const row = (n: number, w: number, gap: number): number[] => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (w + gap));
export const heap = (n: number, y: number, per = 8): Spot[] => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / per), inRow = Math.min(per, n - r * per); return { x: row(inRow, U, G)[i % per], y: y + r * (U + G) }; });
export const gone = (p: Spot): Spot => ({ x: p.x, y: p.y + 52, off: true });
type Bag = { x: number; w: number; h: number; off: boolean };
export function EqPans({ e, s, scale = 1, near = false }: { e: EqEx; s: EqState; scale?: number; near?: boolean }): ReactElement {
  const { a, d, par, x, less } = e, B = weightsOf(e), c = less ? e.c + B : e.c, n = boxesOf(e), { bag = 0, open = 0, bx = 0, rm = 0, grp = 0, one = 0, tilt = 0, xv } = s, shut = par && !open, up = S + 6;
  // a bag: a box, its weights over it, two in a row
  const bw = 52, bagX = row(a, bw, 7), rowsIn = Math.ceil(e.b / 2), full = row(a, S, 4);
  const lost = bx >= 1 ? d : 0, stay = a - lost, now = row(stay, S, 4), apart = row(Math.max(n, 1), S, n > 3 ? 12 : 26);
  const boxes: Spot[] = Array.from({ length: a }, (_, i) => (shut ? (bag >= 2 ? (i ? gone({ x: bagX[i], y: 5 }) : { x: 0, y: 5 }) : { x: bagX[i], y: 5 }) : i >= stay ? gone({ x: full[i], y: 0 }) : grp ? (one ? (i ? gone({ x: apart[i], y: 5 }) : { x: 0, y: 5 }) : { x: apart[i], y: 5 }) : { x: now[i], y: 0 }));
  const flat = heap(B, stay ? up : 0), lw: Spot[] = Array.from({ length: B }, (_, j) => {
    if (!shut) return (less ? rm !== 1 : rm >= 1) ? gone(flat[j]) : flat[j];
    const g = Math.floor(j / e.b), i = j % e.b, r = Math.floor(i / 2), inRow = Math.min(2, e.b - r * 2); const q = { x: (bag >= 2 && !g ? 0 : bagX[g]) + row(inRow, U, G)[i % 2], y: up + 4 + r * (U + G) }; return (bag >= 2 && g) || bag === 3 ? gone(q) : q;
  });
  const rx = row(d, S, 4), rb = Array.from({ length: d }, (_, i) => (bx >= 2 ? gone({ x: rx[i], y: 0 }) : { x: rx[i], y: 0 })), left = less ? (rm ? c : e.c) : c - (rm >= 2 ? B : 0), all = heap(c, bx >= 2 || !d ? 0 : up), rest = heap(left, bx >= 2 || !d ? 0 : up);
  // (it. 1209: `cols`: the groups as wide as the pan lets them be, 4 of them only one weight wide)
  const cols = (each: number, of: number) => { let k = each > 4 ? 3 : Math.min(2, each); while (k > 1 && of * (k * (U + G) + 9) + (of - 1) * 8 > 192) k--; return Math.max(1, k); };
  const per = cols(x, n), gw = per * (U + G) + 9, gx = row(Math.max(n, 1), gw, 8);
  // (it. 1209: as many weights for every bag)
  const each = c / a, per2 = cols(each, a), gw2 = per2 * (U + G) + 9, gx2 = row(a, gw2, 8);
  const rw: Spot[] = Array.from({ length: c }, (_, j) => {
    if (shut && bag) { const g = Math.floor(j / each), i = j % each, r = Math.floor(i / per2), inRow = Math.min(per2, each - r * per2), q = { x: (bag >= 2 && !g ? 0 : gx2[g]) + row(inRow, U, G)[i % per2], y: 6 + r * (U + G) }; return (bag >= 2 && g) || (bag === 3 && i >= x) ? gone(q) : q; }
    if (j >= left) return gone(all[j]); if (!grp) return rest[j];
    const g = Math.floor(j / x), i = j % x, r = Math.floor(i / per), inRow = Math.min(per, x - r * per), q = { x: gx[g] + row(inRow, U, G)[i % per], y: 6 + r * (U + G) }; return one ? (g ? gone(q) : { x: q.x - gx[0], y: q.y }) : q;
  });
  const at = (p: Spot, w: number): CSSProperties => ({ position: 'absolute', left: -w / 2, top: -w, width: w, height: w, transform: `translate(${p.x}px, ${-p.y}px)${p.off ? ' scale(.6)' : ''}`, opacity: p.off ? 0 : 1, transition: MOVE });
  const Box = (p: Spot, k: string) => <span key={k} className={box} style={{ ...boxBg, ...at(p, S), fontSize: xv === undefined ? 19 : 18, fontStyle: xv === undefined ? 'italic' : 'normal' }}>{xv ?? 'x'}</span>;
  const Unit = (p: Spot, k: string) => <span key={k} className={unit} style={{ ...unitBg, ...at(p, U) }} />;
  const dash = (b: Bag, i: number, col: string, on: boolean) => <span key={`g${i}`} className="absolute rounded-lg" style={{ left: -b.w / 2, top: -b.h, width: b.w, height: b.h, transform: `translate(${b.x}px, 0)`, border: `2px dashed ${col}`, background: `color-mix(in srgb, ${col} 12%, transparent)`, opacity: on && !b.off ? 1 : 0, transition: MOVE }} />;
  const bags = par ? bagX.map((q, i) => dash({ x: bag >= 2 && !i ? 0 : q, w: bw, h: up + 6 + rowsIn * (U + G), off: bag >= 2 && i > 0 }, i, '#7dd3fc', shut)) : [];
  const lots = par && !d ? gx2.map((q, i) => dash({ x: bag >= 2 && !i ? 0 : q, w: gw2, h: Math.ceil(each / per2) * (U + G) + 11, off: bag >= 2 && i > 0 }, i + 40, '#7dd3fc', shut && !!bag)) : [];
  // (a balloon pulls up as much as a weight pushes down)
  const fly = less ? row(B, 21, 6).map((q, i) => { const o = { x: q, y: up + U + 7 }; return <span key={`b${i}`} className="absolute" style={{ ...at(rm >= 2 ? gone(o) : o, 21), height: 24, borderRadius: '50% 50% 50% 50% / 46% 46% 54% 54%', background: 'radial-gradient(circle at 34% 28%,#fecaca,#ef4444 48%,#991b1b)', boxShadow: '0 2px 4px rgba(0,0,0,.45)' }}><i className="absolute left-1/2 top-full -ml-px w-0.5 bg-[#fca5a5]/70" style={{ height: U + 4 }} /></span>; }) : [];
  const shares = n > 1 ? gx.flatMap((q, i) => [dash({ x: one ? 0 : q, w: gw, h: Math.ceil(x / per) * (U + G) + 11, off: !!one && i > 0 }, i, EQ_OK, !!grp)]) : [];
  const mine = n > 1 ? apart.map((q, i) => dash({ x: one ? 0 : q, w: S + 10, h: S + 10, off: !!one && i > 0 }, i + 20, EQ_OK, !!grp)) : [];
  return <Beam free near={near} drop={112} pw={192} tilt={tilt} scale={scale} label={`a balance: ${eqWords(e)}`}
    left={<>{bags}{mine}{fly}{boxes.map((p, i) => Box(p, `x${i}`))}{lw.map((p, i) => Unit(p, `w${i}`))}</>}
    right={<>{lots}{shares}{rb.map((p, i) => Box(p, `x${i}`))}{rw.map((p, i) => Unit(p, `w${i}`))}</>} />;
}
