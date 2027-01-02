"use client";

// (it. 1235) Samples, grade 7 (7.SP.1–4): a hundred people and the twenty we ask, one share for a few and for everyone, two groups over the same numbers, two box plots. Those who say
// yes are warm, the others blue, the truth gold, how far apart lilac, the answer green. The dots, the scale and the box: grade6/dtGeo.tsx
import type { ReactElement } from 'react';
import { useGlide } from './tiGeo';
import { useGrab } from './anGeo';
import { T } from '../grade6/bxGeo';
import { Ball, D_C, Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, mixN, soft } from '../grade6/nlGeo';
import { GREY, Gap, Scale, levels, madOf, meanOf, r1, type Five } from '../grade6/dtGeo';

// ════════ 1. a hundred people, and the ones we ask ════════
/** `all`: everyone is there; `pick`: the asked ones come down; `know`: what they say; `truth`: what everyone says; `win`: we ask only inside the frame, `x`: where it stands; `rnd`: the ones asked at random have a ring */
export type CrowdLook = { all?: number; pick?: number; know?: number; truth?: number; win?: number; x?: number; rnd?: number };
/** `yes`: who says yes (0 … 99, five rows of 20); `ask`: the 20 asked at random */
export type Crowd = { yes: readonly number[]; ask: readonly number[] };
export const COLS = 20, ROWS = 5, WIN = 4;
export const inFrame = (c: Crowd, x: number): number => c.yes.filter(i => i % COLS >= x && i % COLS < x + WIN).length;
const IDLE = '#7488a0';
export function CrowdFig({ c, s, w, h, onWin }: { c: Crowd; s: CrowdLook; w: number; h: number; /** the child moves the frame */ onWin?: (x: number) => void }): ReactElement {
  const at = s.x ?? 0, G = useGlide({ all: s.all ?? 0, pick: s.pick ?? 0, know: s.know ?? 0, truth: s.truth ?? 0, win: s.win ?? 0, rnd: s.rnd ?? 0, x: at / COLS }, onWin && s.x !== undefined ? 200 : 1500), f = fsOf(h), framed = s.win !== undefined || s.rnd !== undefined, cell = Math.min((w * 0.97) / COLS, (h * (framed ? 0.62 : 0.5)) / ROWS, 40), r = cell * 0.36, x0 = (w - COLS * cell) / 2, y0 = framed ? f * 0.6 : 3, yes = new Set(c.yes), ask = c.ask, row = [...ask].sort((a, b) => Number(yes.has(b)) - Number(yes.has(a)) || a - b), n = ask.length, k = ask.filter(i => yes.has(i)).length, y2 = y0 + ROWS * cell + (h - y0 - ROWS * cell) * 0.34, c2 = Math.min((w * 0.9) / n, 30), r2 = c2 * 0.4, fx = (w - n * c2) / 2, g = useGrab(w, onWin && (x => onWin(cl(Math.round((x - x0) / cell - WIN / 2), 0, COLS - WIN)))), hit = inFrame(c, at), y3 = y0 + ROWS * cell + f * 1.75;
  const two = w < 430;
  return <Frame w={w} h={h} label={`100 people, ${c.yes.length} of them say yes; ${n} are asked, ${k} say yes`} svg={g.svg}>
    {Array.from({ length: ROWS * COLS }, (_, i) => { const cx = x0 + (i % COLS + 0.5) * cell, cy = y0 + (Math.floor(i / COLS) + 0.5) * cell, o = cl(G.all * 110 - i, 0, 10) / 10, j = row.indexOf(i), t = j < 0 || framed ? 0 : soft(cl(G.pick * 1.6 - (j / n) * 0.6)), inside = i % COLS >= at && i % COLS < at + WIN, seen = G.truth > 0.5 || (G.win > 0.5 && inside) || (G.rnd > 0.5 && j >= 0), col = seen || (j >= 0 && !framed && G.know * n * 1.05 > j) ? (yes.has(i) ? HI_C : LO_C) : IDLE, fade = framed && (G.win > 0.01 || G.rnd > 0.01) && !seen ? 0.5 : 1;
      if (o < 0.01) return null; return <g key={i}>{t > 0 && <circle cx={cx} cy={cy} r={r} fill="none" stroke={IDLE} strokeWidth={1.3} strokeDasharray="2.5 3" opacity={0.6 * cl(t * 3)} />}<circle cx={mixN(cx, fx + (j + 0.5) * c2, t)} cy={mixN(cy, y2, t)} r={mixN(r, r2, t)} fill={col} opacity={o * fade * (seen || t > 0 ? 0.95 : 0.62)} style={{ transition: 'fill .5s' }} />{framed && j >= 0 && G.rnd > 0.01 && <circle cx={cx} cy={cy} r={r + 2.5} fill="none" stroke={OK_C} strokeWidth={2.4} opacity={G.rnd} />}</g>; })}
    {!framed && <T x={w / 2} y={y2 + r2 + f * 1.35} f={f * 1.05} c={HI_C} t={`${k} of ${n} say yes`} o={cl(G.know * 4 - 3)} />}
    {G.win > 0.01 && <g opacity={G.win}><rect x={x0 + G.x * COLS * cell - 1} y={y0 - 3} width={WIN * cell + 2} height={ROWS * cell + 6} rx={8} fill={Z_C} fillOpacity={0.08} stroke={Z_C} strokeWidth={3} /></g>}
    {framed && <g><T x={two ? w / 2 : w * 0.27} y={y3} f={f} c={Z_C} t={`in the frame: ${hit} of ${ROWS * WIN}, ${hit * 5}%`} o={G.win} /><T x={two ? w / 2 : w * 0.76} y={two ? y3 + f * 1.35 : y3} f={f} c={OK_C} t={`at random: ${k} of ${n}, ${Math.round((k / n) * 100)}%`} o={G.rnd} /><T x={w / 2} y={y3 + f * (two ? 2.7 : 1.45)} f={f} c={HI_C} t={`everyone: ${c.yes.length}%`} o={G.truth} /></g>}
    {onWin && G.win > 0.9 && <rect x={x0 + G.x * COLS * cell} y={y0} width={WIN * cell} height={ROWS * cell} fill="transparent" style={{ cursor: 'grab' }} {...g.dot} />}
  </Frame>;
}

// ════════ 2. the same share, of a few and of everyone ════════
/** `one`: the sample, `part`: its share; `two`: everyone; `ans`: as much of them */
export type ShareLook = { one?: number; part?: number; two?: number; ans?: number };
export type Share = { k: number; n: number; N: number; what?: string };
export function ShareFig({ e, s, w, h }: { e: Share; s: ShareLook; w: number; h: number }): ReactElement {
  const G = useGlide({ one: s.one ?? 0, part: s.part ?? 0, two: s.two ?? 0, ans: s.ans ?? 0 }, 1400), f = fsOf(h), p = e.k / e.n, x0 = w * 0.06, W = w * 0.88, bh = h * 0.17, y1 = h * 0.15, y2 = h * 0.6, X = x0 + W * p, bar = (y: number, o: number, part: number, t: string, total: string, k: number): ReactElement => <g opacity={o}><rect x={x0} y={y} width={W} height={bh} rx={8} fill={LO_C} fillOpacity={0.22} stroke={LO_C} strokeWidth={2.4} /><rect x={x0} y={y} width={W * p * soft(part)} height={bh} rx={8} fill={HI_C} fillOpacity={0.42} stroke={HI_C} strokeWidth={2.6} opacity={cl(part * 4)} />{Array.from({ length: k }, (_, i) => (i ? <line key={i} x1={x0 + (W * i) / k} x2={x0 + (W * i) / k} y1={y + 2} y2={y + bh - 2} stroke="#101821" strokeWidth={1.6} opacity={0.8} /> : null))}<T x={x0 + (W * p) / 2} y={y - 7} f={f} c={HI_C} t={t} o={cl(part * 4 - 3)} />{/* (it. 1256) a big share: its percent stands where the total is, so the total goes to the left */}<T x={X - 9 > x0 + W - `the sample: ${e.n}`.length * f * 0.52 - 8 ? x0 : x0 + W} y={y + bh + 5 + f * 0.86} f={f * 0.92} c="#cbd7e3" t={total} a={X - 9 > x0 + W - `the sample: ${e.n}`.length * f * 0.52 - 8 ? 'start' : 'end'} /></g>;
  return <Frame w={w} h={h} label={`${e.k} of ${e.n} is ${Math.round(p * 100)}%, so about ${Math.round(p * e.N)} of ${e.N}`}>
    {bar(y1, G.one, G.part, `${e.k}`, `the sample: ${e.n}`, e.n <= 25 ? e.n : 0)}{bar(y2, G.two, G.ans, `${Math.round(p * e.N)}`, `everyone: ${e.N}`, 0)}
    {G.part > 0.01 && <g opacity={cl(G.part * 4 - 3)}><line x1={X} x2={X} y1={y1 + bh + 3} y2={mixN(y1 + bh + 3, y2 - 3, soft(Math.max(0.3, G.ans)))} stroke={Z_C} strokeWidth={2.4} strokeDasharray="5 5" />{((t): ReactElement => <T x={cl(X - 9, t.length * f * 0.6, w)} y={y1 + bh + f * 1.05} f={f * 1.1} c={Z_C} t={t} a="end" />)(`${Math.round(p * 100)}%`)}</g>}
  </Frame>;
}

// ════════ 3. two groups over the same numbers ════════
/** `a`, `b`: their dots; `mean`: their means; `gap`: how far apart those are; `hop`: counted in steps of the mean distance; `truth`: the real number */
export type PairLook = { a?: number; b?: number; mean?: number; gap?: number; hop?: number; truth?: number };
export type Pair = { a: readonly number[]; b: readonly number[]; names: readonly [string, string]; lo: number; hi: number; unit?: number; end?: string; what?: string; truth?: number };
export function PairFig({ e, s, w, h }: { e: Pair; s: PairLook; w: number; h: number }): ReactElement {
  const G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, mean: s.mean ?? 0, gap: s.gap ?? 0, hop: s.hop ?? 0, truth: s.truth ?? 0 }, 1500), f = fsOf(h), fn = f * 0.9, unit = e.unit ?? 1, left = Math.max(...e.names.map(t => t.length)) * fn * 0.58 + 19, u = (w - left - (e.end ? 30 : 20)) / (e.hi - e.lo), X = (v: number): number => left + (v - e.lo) * u, nf = cl(f * 0.84, 11.5, 17), y2 = h - nf - 14 - (e.what ? f * 0.95 : 0), head = f * 1.35, mid = s.gap !== undefined || s.hop !== undefined ? f * 2.3 : f * 0.7, band = (y2 - head - mid) / 2, y1 = head + band, la = levels(e.a), lb = levels(e.b), most = Math.max(...la, ...lb) + 1, r = Math.min(u * unit * 0.45, band / (most * 2.08), 13), ma = meanOf(e.a), mb = meanOf(e.b), mad = Math.max(madOf(e.a), madOf(e.b)), hops = Math.max(1, Math.round(Math.abs(ma - mb) / mad)), dir = mb < ma ? -1 : 1;
  const dots = (v: readonly number[], lv: readonly number[], y: number, c: string, t: number, name: string): ReactElement => <g><line x1={X(e.lo) - 8} x2={X(e.hi) + 8} y1={y} y2={y} stroke="#4a5b6e" strokeWidth={2} strokeLinecap="round" /><T x={left - 14} y={y - band * 0.38 + fn * 0.3} f={fn} c={c} t={name} a="end" />{v.map((x, i) => { const o = soft(cl(t * v.length * 1.02 - i)); return <Ball key={i} x={X(x)} y={y - 4 - r - lv[i] * r * 2.08 - (1 - o) * 26} r={r} c={c} o={o} />; })}</g>;
  return <Frame w={w} h={h} label={`${e.names[0]}: ${[...e.a].join(', ')}; ${e.names[1]}: ${[...e.b].join(', ')}`}>
    <Scale lo={e.lo} hi={e.hi} X={X} y={y2} f={f} unit={unit} what={e.what} w={w} end={e.end} />{dots(e.a, la, y1, LO_C, G.a, e.names[0])}{dots(e.b, lb, y2 - 2, HI_C, G.b, e.names[1])}
    {G.mean > 0.01 && [[ma, head * 0.98, y1], [mb, y2 - band + 2, y2]].map(([m, a, b], i) => <g key={i} opacity={G.mean}><line x1={X(m)} x2={X(m)} y1={a} y2={b} stroke={Z_C} strokeWidth={2.8} strokeDasharray="6 5" />{i === 0 ? <T x={cl(X(m), f * 2.7, w - f * 2.7)} y={f} f={f} c={Z_C} t={`mean ${r1(m)}`} /> : null}</g>)}
    {G.mean > 0.01 && G.gap < 0.02 && G.hop < 0.02 && mid > f * 2 && <T x={cl(X(mb), f * 2.7, w - f * 2.7)} y={y1 + mid - 8} f={f} c={Z_C} t={`mean ${r1(mb)}`} o={G.mean} />}
    {s.gap !== undefined && <Gap x0={X(ma)} x1={X(mb)} y={y1 + 9} c={G.hop > 0.5 ? D_C : OK_C} t={G.hop > 0.5 ? `${hops} · ${r1(mad)}` : `${r1(Math.abs(ma - mb))} apart`} f={f} o={G.gap} w={w} up={false} />}
    {G.hop > 0.01 && Array.from({ length: hops - 1 }, (_, i) => <line key={i} x1={X(ma + dir * (i + 1) * mad)} x2={X(ma + dir * (i + 1) * mad)} y1={y1 + 3} y2={y1 + 11} stroke={D_C} strokeWidth={3.4} strokeLinecap="round" opacity={cl(G.hop * hops - i)} />)}
    {e.truth !== undefined && G.truth > 0.01 && <g opacity={G.truth}><line x1={X(e.truth)} x2={X(e.truth)} y1={f * 1.35} y2={y2} stroke={Z_C} strokeWidth={3} strokeDasharray="7 5" strokeLinecap="round" /><T x={cl(X(e.truth), f * 3, w - f * 3)} y={f} f={f} c={Z_C} t={`really ${e.truth}${e.end ?? ''}`} /></g>}
  </Frame>;
}

// ════════ 4. two box plots ════════
/** `a`, `b`: the boxes; `med`: their medians shine, with their numbers; `gap`: how far apart; `len`: how long the boxes are */
export type TwinLook = { a?: number; b?: number; med?: number; gap?: number; len?: number };
export type Twin = { a: Five; b: Five; names: readonly [string, string]; lo: number; hi: number; what?: string };
export function TwinFig({ e, s, w, h }: { e: Twin; s: TwinLook; w: number; h: number }): ReactElement {
  const G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, med: s.med ?? 0, gap: s.gap ?? 0, len: s.len ?? 0 }, 1400), f = fsOf(h), fn = f * 0.9, left = Math.max(...e.names.map(t => t.length)) * fn * 0.56 + 16, u = (w - left - 20) / (e.hi - e.lo), X = (v: number): number => left + (v - e.lo) * u, nf = cl(f * 0.84, 11.5, 17), y = h - nf - 14 - (e.what ? f * 0.95 : 0), part = y / 2, bh = Math.min(part * 0.36, 46), yg = part - f * 0.2, ya = part * 0.5, yb = part * 1.5;
  const box = (q: Five, yy: number, c: string, t: number, name: string): ReactElement => <g><T x={left - 14} y={yy + fn * 0.35} f={fn} c={c} t={name} a="end" o={cl(t * 3)} /><g opacity={cl(t * 2)}><line x1={X(q[1])} x2={mixN(X(q[1]), X(q[0]), soft(t))} y1={yy} y2={yy} stroke={GREY} strokeWidth={3} strokeLinecap="round" /><line x1={X(q[3])} x2={mixN(X(q[3]), X(q[4]), soft(t))} y1={yy} y2={yy} stroke={GREY} strokeWidth={3} strokeLinecap="round" />{[0, 4].map(k => <line key={k} x1={X(q[k])} x2={X(q[k])} y1={yy - bh * 0.3} y2={yy + bh * 0.3} stroke="#dbe4ee" strokeWidth={3} strokeLinecap="round" opacity={cl(t * 4 - 3)} />)}<rect x={X(q[1])} y={yy - bh / 2} width={(X(q[3]) - X(q[1])) * soft(t)} height={bh} rx={6} fill={c} fillOpacity={0.22} stroke={c} strokeWidth={2.8} /><line x1={X(q[2])} x2={X(q[2])} y1={yy - bh / 2} y2={yy + bh / 2} stroke={Z_C} strokeWidth={4} strokeLinecap="round" opacity={cl(t * 3 - 2)} /></g>
    <T x={X(q[2])} y={yy - bh / 2 - 7} f={f} c={Z_C} t={`${q[2]}`} o={G.med} /><Gap x0={X(q[1])} x1={X(q[3])} y={yy + bh / 2 + 8} c={D_C} t="" f={f} o={G.len} w={w} up={false} /><T x={X(q[3]) + 8} y={yy + bh / 2 + 8 + f * 0.3} f={f * 0.95} c={D_C} t={`${q[3] - q[1]}`} a="start" o={cl(G.len * 4 - 3)} /></g>;
  return <Frame w={w} h={h} label={`${e.names[0]}: ${e.a.join(', ')}; ${e.names[1]}: ${e.b.join(', ')}`}>
    <Scale lo={e.lo} hi={e.hi} X={X} y={y} f={f} what={e.what} w={w} />{box(e.a, ya, LO_C, G.a, e.names[0])}{box(e.b, yb, HI_C, G.b, e.names[1])}
    {G.gap > 0.01 && <g opacity={G.gap}>{[e.a[2], e.b[2]].map((m, i) => <line key={i} x1={X(m)} x2={X(m)} y1={i ? yg : ya + bh / 2} y2={i ? yb - bh / 2 - f - 9 : yg} stroke={Z_C} strokeWidth={2.2} strokeDasharray="4 4" />)}<line x1={X(e.a[2])} x2={mixN(X(e.a[2]), X(e.b[2]), soft(G.gap))} y1={yg} y2={yg} stroke={OK_C} strokeWidth={4} strokeLinecap="round" /><T x={X(e.b[2]) + (e.b[2] > e.a[2] ? 9 : -9)} y={yg + f * 0.36} f={f} c={OK_C} t={`${Math.abs(e.a[2] - e.b[2])} apart`} a={e.b[2] > e.a[2] ? 'start' : 'end'} /></g>}
  </Frame>;
}
