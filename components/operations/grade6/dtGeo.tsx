"use client";

// (it. 1234–1236, Julian: the American plan, step 2) Data, grade 6 (6.SP), Samples, grade 7 (7.SP.1–4), and Scatter Plots, grade 8 (8.SP): one set of pictures. What was counted is
// blue, a second group and the mean warm, the middle gold, how far apart lilac, the answer green: the same in the picture, in the sentence (NlEl) and in the lines. Every number
// of a picture's state glides to its place (useGlide). Used by the boards, the lessons and the tests
import type { ReactElement } from 'react';
import { useGlide } from '../grade7/tiGeo';
import { Knob, useGrab } from '../grade7/anGeo';
import { T } from './bxGeo';
import { Ball, D_C, Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, mixN, soft } from './nlGeo';

/** the subjects' */
export const DT_C = '#9db8e8', SM_C = '#8ecbb4', SP_C = '#c3aee6', GREY = '#aebccb';
export const sorted = (v: readonly number[]): number[] => [...v].sort((a, b) => a - b), sumOf = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0), meanOf = (v: readonly number[]): number => sumOf(v) / v.length;
export const medOf = (v: readonly number[]): number => { const s = sorted(v), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const madOf = (v: readonly number[]): number => { const m = meanOf(v); return meanOf(v.map(x => Math.abs(x - m))); };
/** the least, the first quartile, the median, the third quartile, the greatest */
export type Five = readonly [number, number, number, number, number];
export const fiveOf = (v: readonly number[]): Five => { const s = sorted(v), n = s.length; return [s[0], medOf(s.slice(0, Math.floor(n / 2))), medOf(s), medOf(s.slice(Math.ceil(n / 2))), s[n - 1]]; };
/** 11 of 20 in percent: 55, never 55.00000000000001 */
export const pct = (k: number, n: number): number => Math.round((k / n) * 1000) / 10;
/** 4.5, never 4.4999 */
export const r1 = (v: number): string => `${Math.round(v * 10) / 10}`.replace('-', '−');
export const countOf = (v: readonly number[], x: number): number => v.filter(z => z === x).length;
/** the number that comes most often */
export const modeOf = (v: readonly number[]): number => sorted([...new Set(v)]).reduce((a, b) => (countOf(v, b) > countOf(v, a) ? b : a));
/** how high in its column each of them stands: 0, 1, 2 … */
export const levels = (v: readonly number[]): number[] => v.map((x, i) => countOf(v.slice(0, i), x));

/** the line of numbers under a picture: as many of them as there is room for */
export const Scale = ({ lo, hi, X, y, f, unit = 1, what, w, end = '' }: { lo: number; hi: number; X: (v: number) => number; y: number; f: number; unit?: number; what?: string; w: number; /** % after each number */ end?: string }): ReactElement => {
  const u = X(lo + unit) - X(lo), nf = cl(f * 0.84, 11.5, 17), wide = Math.max(`${lo}`.length, `${hi}`.length) * nf * 0.6 + end.length * nf * 0.9 + 8, every = [1, 2, 4, 5, 10, 20].find(k => u * k >= wide) ?? 20, N = Math.round((hi - lo) / unit);
  return <g><line x1={X(lo) - 9} x2={X(hi) + 9} y1={y} y2={y} stroke={GREY} strokeWidth={2.6} strokeLinecap="round" />
    <g data-wand-skip>{Array.from({ length: N + 1 }, (_, i) => lo + i * unit).map((v, i) => <g key={v}><line x1={X(v)} x2={X(v)} y1={y} y2={y + 6} stroke={GREY} strokeWidth={2} strokeLinecap="round" />{i % every === 0 && <T x={X(v)} y={y + 8 + nf} f={nf} c="#cbd7e3" t={`${v}${end}`} />}</g>)}</g>
    {what && <T x={w / 2} y={y + 13 + nf + f * 0.86} f={f * 0.86} c="#93a4b8" t={what} />}</g>;
};
/** how much room that takes */
const under = (f: number, what?: string): number => cl(f * 0.84, 11.5, 17) + 14 + (what ? f * 0.95 : 0);
const Dash = ({ x, y0, y1, c, o = 1 }: { x: number; y0: number; y1: number; c: string; o?: number }): ReactElement | null => (o < 0.01 ? null : <line x1={x} x2={x} y1={y0} y2={mixN(y0, y1, soft(o))} stroke={c} strokeWidth={2.8} strokeDasharray="6 5" strokeLinecap="round" opacity={cl(o * 3)} />);
/** a stretch with its length in the middle */
export const Gap = ({ x0, x1, y, c, t, f, o, w, up = true }: { x0: number; x1: number; y: number; c: string; t: string; f: number; o: number; w: number; up?: boolean }): ReactElement | null => { if (o < 0.01) return null; const a = Math.min(x0, x1), b = Math.max(x0, x1), d = up ? 7 : -7, half = t.length * f * 0.3; return <g opacity={cl(o * 2)}><path d={`M${a} ${y + d} V${y} H${mixN(a, b, soft(o))} ${o > 0.98 ? `V${y + d}` : ''}`} fill="none" stroke={c} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /><T x={cl((a + b) / 2, half + 2, w - half - 2)} y={up ? y - 7 : y + 5 + f * 0.84} f={f} c={c} t={t} o={cl(o * 4 - 3)} /></g>; };

// ════════ 1. a dot for everyone ════════
/** `n`: the dots fall into place; `at`, `lit`: one number's column shines, and is counted; `med`: the middle, `mean`: the mean; `range`: from the least to the greatest; `v`: the last one is another number */
export type DotLook = { n?: number; at?: number; lit?: number; med?: number; mean?: number; range?: number; v?: number };
export type OnDots = { vals: readonly number[]; lo: number; hi: number; what?: string };
export function DotsFig({ e, s, w, h, onMove }: { e: OnDots; s: DotLook; w: number; h: number; /** the child moves the gold dot */ onMove?: (v: number) => void }): ReactElement {
  const N = e.vals.length, vals = s.v === undefined ? e.vals : [...e.vals.slice(0, -1), s.v], { lo, hi } = e, span = hi - lo, lv = levels(vals), med = medOf(vals), mean = meanOf(vals), G = useGlide({ n: s.n ?? 0, lit: s.lit ?? 0, med: s.med ?? 0, mean: s.mean ?? 0, range: s.range ?? 0, v: (vals[N - 1] - lo) / span, l: lv[N - 1] / 8, m: (med - lo) / span, a: (mean - lo) / span }, onMove && s.v !== undefined ? 240 : 1500);
  const f = fsOf(h), marks = s.med !== undefined || s.mean !== undefined || s.range !== undefined, pad = Math.max(18, w * 0.04), u = (w - 2 * pad) / span, X = (v: number): number => pad + (v - lo) * u, foot = under(f, e.what) + (s.mean !== undefined ? f * 1.25 : 0), y = h - foot, most = Math.max(...levels(e.vals)) + 1.25, r = Math.min(u * 0.44, (y - f * (marks ? 2.1 : 1.7)) / (most * 2.08), 14), Y = (l: number): number => y - 5 - r - l * r * 2.08, g = useGrab(w, onMove && (x => onMove(cl(Math.round(lo + (x - pad) / u), lo, hi)))), at = s.at ?? NaN;
  return <Frame w={w} h={h} label={`a dot plot: ${sorted(vals).join(', ')}`} svg={g.svg}>
    <Scale lo={lo} hi={hi} X={X} y={y} f={f} what={s.mean !== undefined ? undefined : e.what} w={w} />
    {vals.map((v, i) => { const last = i === N - 1, o = cl(G.n * N * 1.02 - i), moved = last && s.v !== undefined, mine = v === at; if (o < 0.01) return null; return <Ball key={i} x={last ? X(lo + G.v * span) : X(v)} y={(last ? Y(G.l * 8) : Y(lv[i])) - (1 - soft(o)) * h * 0.25} r={r} c={moved ? Z_C : mine && G.lit > 0.5 ? OK_C : LO_C} o={soft(o) * (G.lit > 0.01 && !mine ? 1 - 0.62 * G.lit : 1)} />; })}
    {G.lit > 0.01 && at >= lo && <T x={X(at)} y={Y(Math.max(0, countOf(vals, at) - 1)) - r - 7} f={f * 1.1} c={OK_C} t={`${countOf(vals, at)}`} o={G.lit} />}
    {G.med > 0.01 && <><Dash x={X(lo + G.m * span)} y0={f * 1.45} y1={y} c={Z_C} o={G.med} /><T x={cl(X(lo + G.m * span), f * 2.9, w - f * 2.9)} y={f * 1.05} f={f} c={Z_C} t={`median ${r1(med)}`} o={G.med} /></>}
    {s.mean !== undefined && G.mean > 0.01 && <g opacity={G.mean}><path d={`M${X(lo + G.a * span)} ${y + under(f) - 3} l8 12 h-16 Z`} fill={HI_C} stroke="#0d1218" strokeWidth={2} /><T x={cl(X(lo + G.a * span) + 13, 0, w - f * 4)} y={y + under(f) + f * 0.72} f={f} c={HI_C} t={`mean ${r1(mean)}`} a="start" /></g>}
    <Gap x0={X(Math.min(...vals))} x1={X(Math.max(...vals))} y={f * 1.5} c={D_C} t={`range ${Math.max(...vals) - Math.min(...vals)}`} f={f} o={G.range} w={w} />
    {onMove && G.n > 0.95 && <circle cx={X(lo + G.v * span)} cy={Y(G.l * 8)} r={24} fill="transparent" style={{ cursor: 'grab' }} {...g.dot} />}
  </Frame>;
}

// ════════ 2. in a row, and the middle ════════
/** `n`: the cards are there; `sort`: in order; `cut`: one off at each end, again and again; `mid`: what is left; `v`: the greatest is another number; `ends`: the least and the greatest shine */
export type RowLook = { n?: number; sort?: number; cut?: number; mid?: number; v?: number; ends?: number; q?: number };
export function RowFig({ vals, s, w, h }: { vals: readonly number[]; s: RowLook; w: number; h: number }): ReactElement {
  const N = vals.length, G = useGlide({ n: s.n ?? 0, sort: s.sort ?? 0, cut: s.cut ?? 0, mid: s.mid ?? 0, ends: s.ends ?? 0, q: s.q ?? 0 }, 1500), f = fsOf(h), order = vals.map((_, i) => i).sort((a, b) => vals[a] - vals[b] || a - b), place = order.reduce<number[]>((p, i, k) => { p[i] = k; return p; }, []), size = Math.min((w * 0.96) / (N * 1.16 - 0.16), h * 0.3, 66), step = size * 1.16, x0 = (w - (N * step - size * 0.16)) / 2, y = h * 0.34, P = Math.floor((N - 1) / 2), val = (i: number): number => (place[i] === N - 1 && s.v !== undefined ? s.v : vals[i]), two = N % 2 === 0, med = medOf(vals.map((_, i) => val(i))), a = N % 2 ? P : N / 2 - 1, b = N % 2 ? P : N / 2, half = Math.floor(N / 2), qs = [...(half % 2 ? [(half - 1) / 2, N - 1 - (half - 1) / 2] : [])], five = fiveOf(vals);
  return <Frame w={w} h={h} label={`${vals.map((_, i) => val(i)).join(', ')}; the middle is ${r1(med)}`}>
    {vals.map((_, i) => { const t = soft(G.sort), o = cl(G.n * N * 1.02 - i), k = place[i], x = mixN(x0 + i * step, x0 + k * step, t), hop = Math.sin(Math.PI * t) * (k > i ? -1 : k < i ? 1 : 0) * size * 0.75, pair = Math.min(k, N - 1 - k), off = pair < P ? cl(G.cut * P * 1.02 - pair) : 0, mid = k === a || k === b, c = mid && G.mid > 0.5 ? Z_C : qs.includes(k) && G.q > 0.5 ? D_C : (k === 0 || k === N - 1) && G.ends > 0.5 ? D_C : k === N - 1 && s.v !== undefined ? HI_C : LO_C; if (o < 0.01) return null;
      return <g key={i} opacity={o * (1 - 0.66 * off)}><rect x={x} y={y + hop} width={size} height={size} rx={size * 0.17} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={mid && G.mid > 0.5 ? 3.6 : 2.6} /><T x={x + size / 2} y={y + hop + size / 2 + Math.min(size * 0.5, f * 1.5) * 0.36} f={Math.min(size * 0.5, f * 1.5)} c={c} t={`${val(i)}`} />{off > 0.02 && <line x1={x + size * 0.12} y1={y + size * 0.88} x2={mixN(x + size * 0.12, x + size * 0.88, off)} y2={mixN(y + size * 0.88, y + size * 0.12, off)} stroke="#e39a9a" strokeWidth={3} strokeLinecap="round" />}</g>; })}
    {G.mid > 0.01 && <g opacity={G.mid}><path d={`M${x0 + a * step + size / 2} ${y + size + 6} ${a === b ? `v${h * 0.1}` : `v8 H${x0 + b * step + size / 2} v-8 M${x0 + a * step + size / 2 + step / 2} ${y + size + 14} v${h * 0.1 - 8}`}`} fill="none" stroke={Z_C} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /><T x={w / 2} y={y + size + 12 + h * 0.1 + f} f={f * 1.15} c={Z_C} t={two ? `halfway: ${r1(med)}` : `the middle: ${r1(med)}`} /></g>}
    {G.q > 0.01 && qs.map((k, i) => <g key={k} opacity={G.q}><line x1={x0 + k * step + size / 2} x2={x0 + k * step + size / 2} y1={y - 6} y2={y - h * 0.09} stroke={D_C} strokeWidth={2.6} strokeLinecap="round" /><T x={x0 + k * step + size / 2} y={y - h * 0.09 - 7} f={f} c={D_C} t={`Q${i ? 3 : 1}: ${five[i ? 3 : 1]}`} /></g>)}
    {G.ends > 0.01 && <Gap x0={x0 + size / 2} x1={x0 + (N - 1) * step + size / 2} y={y + size + 20} c={D_C} t={`${Math.max(...vals)} − ${Math.min(...vals)} = ${Math.max(...vals) - Math.min(...vals)}`} f={f * 1.1} o={G.ends} w={w} up={false} />}
  </Frame>;
}

// ════════ 3. all the same height ════════
/** `n`: the towers grow; `lev`: what is too much goes where something is missing; `line`: the mean; `v`: the last tower is another one */
export type TowerLook = { n?: number; lev?: number; line?: number; v?: number };
export function TowersFig({ vals, s, w, h, onSize, most }: { vals: readonly number[]; s: TowerLook; w: number; h: number; most?: number; onSize?: (v: number) => void }): ReactElement {
  const N = vals.length, now = s.v === undefined ? vals : [...vals.slice(0, -1), s.v], m = meanOf(now), M = Math.round(meanOf(vals)), top = most ?? Math.max(...vals) + 1, G = useGlide({ n: s.n ?? 0, lev: s.lev ?? 0, line: s.line ?? 0, m: m / 12, v: now[N - 1] / 12 }, onSize && s.v !== undefined ? 240 : 1700), f = fsOf(h), side = f * 5, y1 = h - f * 1.35, u = Math.min((y1 - f * 0.7) / top, (w - side * 1.15) / (N * 1.55 - 0.55), 46), step = u * 1.55, W = N * step - u * 0.55, x0 = Math.min((w - W) / 2, w - W - side), g = useGrab(w, onSize && ((_, y) => onSize(cl(Math.round((y1 - y) / u), 0, top)))), over: [number, number][] = [], less: [number, number][] = [];
  vals.forEach((v, i) => { for (let k = M; k < v; k++) over.push([i, k]); for (let k = v; k < M; k++) less.push([i, k]); });
  const cell = (x: number, y: number, c: string, key: string, o = 1): ReactElement => <rect key={key} x={x + 1.4} y={y - u + 1.4} width={u - 2.8} height={u - 2.8} rx={Math.min(5, u * 0.16)} fill={c} fillOpacity={0.36} stroke={c} strokeWidth={1.8} opacity={o} />;
  return <Frame w={w} h={h} label={`towers of ${now.join(', ')}; their mean is ${r1(m)}`} svg={g.svg}>
    {now.map((v, i) => { const x = x0 + i * step, o = cl(G.n * N * 1.02 - i); return <g key={i}>{s.v === undefined && less.filter(([t]) => t === i).map(([, k]) => <rect key={`d${k}`} x={x + 2} y={y1 - (k + 1) * u + 2} width={u - 4} height={u - 4} rx={Math.min(5, u * 0.16)} fill="none" stroke="#5b6b7e" strokeWidth={1.5} strokeDasharray="4 4" opacity={cl(G.line * 2) * cl(1 - G.lev * 1.2)} />)}
      {Array.from({ length: v }, (_, k) => (k >= M && s.v === undefined && over.length ? null : cell(x, y1 - k * u, LO_C, `c${k}`, cl(o * v * 1.02 - k))))}<T x={x + u / 2} y={h - f * 0.25} f={f} c={G.lev > 0.95 ? HI_C : LO_C} t={`${G.lev > 0.95 && s.v === undefined ? M : v}`} o={o} /></g>; })}
    {s.v === undefined && over.map(([i, k], j) => { const t = soft(cl(G.lev * (over.length + 1.6) / 2.6 - (j / 2.6))), [a, b] = less[j] ?? [i, k], o = cl(cl(G.n * N * 1.02 - i) * vals[i] * 1.02 - k), x = mixN(x0 + i * step, x0 + a * step, t), y = mixN(y1 - k * u, y1 - b * u, t) - Math.sin(Math.PI * t) * u * 0.9; return cell(x, y, t > 0.02 || G.line > 0.5 ? Z_C : LO_C, `o${j}`, o); })}
    {G.line > 0.01 && <g><line x1={x0 - u * 0.4} x2={mixN(x0 - u * 0.4, x0 + W + u * 0.4, soft(G.line))} y1={y1 - G.m * 12 * u} y2={y1 - G.m * 12 * u} stroke={HI_C} strokeWidth={3} strokeDasharray="7 5" strokeLinecap="round" /><T x={x0 + W + u * 0.4 + 7} y={y1 - G.m * 12 * u + f * 0.34} f={f} c={HI_C} t={`mean ${r1(m)}`} a="start" o={cl(G.line * 4 - 3)} /></g>}
    {onSize && G.n > 0.95 && G.lev < 0.05 && <Knob x={x0 + (N - 1) * step + u / 2} y={y1 - G.v * 12 * u} g={g} />}
  </Frame>;
}

// ════════ 4. how far from the mean ════════
/** `n`: a row for each; `mean`: the mean; `dev`: how far from it; `avg`: all the same distance; `range`: from the least to the greatest */
export type FarLook = { n?: number; mean?: number; dev?: number; avg?: number; range?: number };
export function FarFig({ e, s, w, h }: { e: OnDots; s: FarLook; w: number; h: number }): ReactElement {
  const vals = sorted(e.vals), N = vals.length, m = meanOf(vals), mad = madOf(vals), G = useGlide({ n: s.n ?? 0, mean: s.mean ?? 0, dev: s.dev ?? 0, avg: s.avg ?? 0, range: s.range ?? 0 }, 1500), f = fsOf(h), pad = f * 1.9, u = (w - 2 * pad) / (e.hi - e.lo), X = (v: number): number => pad + (v - e.lo) * u, y = h - under(f) - f * 1.35 - 6, top = f * 1.75, gap = (y - top) / N, r = Math.min(gap * 0.36, 11, u * 0.44), fd = Math.min(f, gap * 0.82), t = soft(G.avg);
  return <Frame w={w} h={h} label={`${vals.join(', ')}; mean ${r1(m)}, on average ${r1(mad)} away from it`}>
    <Scale lo={e.lo} hi={e.hi} X={X} y={y} f={f} w={w} />
    {vals.map((v, i) => { const yy = top + (i + 0.5) * gap, d = v - m, dir = d < 0 ? -1 : 1, o = cl(G.n * N * 1.02 - i), k = cl(G.dev * N * 1.02 - i), L = mixN(Math.abs(d), mad, t) * soft(k), end = X(m) + dir * L * u, c = t > 0.5 ? OK_C : D_C; return <g key={i}><line x1={X(e.lo)} x2={X(e.hi)} y1={yy} y2={yy} stroke="#26323f" strokeWidth={1.4} opacity={o} />{k > 0.01 && L * u > 1 && <line x1={X(m)} x2={end} y1={yy} y2={yy} stroke={c} strokeWidth={Math.min(7, gap * 0.28)} strokeLinecap="round" />}<Ball x={X(v) } y={yy - (1 - soft(o)) * 14} r={r} c={LO_C} o={soft(o) * (1 - t)} /><T x={mixN(X(v), end, t) + dir * (r + 6)} y={yy + fd * 0.36} f={fd} c={c} t={t > 0.5 ? r1(mad) : r1(Math.abs(d))} a={dir < 0 ? 'end' : 'start'} o={cl(k * 3 - 2)} /></g>; })}
    {G.mean > 0.01 && <><Dash x={X(m)} y0={f * 1.4} y1={y} c={HI_C} o={G.mean} /><T x={X(m)} y={f * 1.02} f={f} c={HI_C} t={`mean ${r1(m)}`} o={G.mean} /></>}
    <Gap x0={X(vals[0])} x1={X(vals[N - 1])} y={y + under(f) + 7} c={D_C} t={`range ${vals[N - 1] - vals[0]}`} f={f * 0.95} o={G.range} w={w} up={false} />
  </Frame>;
}

// ════════ 5. four parts, a box ════════
/** `n`: the dots; `med`: the middle; `q`: the middle of each half; `ends`: the least and the greatest; `box`: the box over them, `iqr`: how long it is; `v`: the greatest is another number; `part`: 1 … 4, one of the quarters shines; `hush`: without its numbers */
export type BoxLook = { hush?: number; n?: number; med?: number; q?: number; ends?: number; box?: number; iqr?: number; v?: number; part?: number };
export type OnBox = { vals: readonly number[]; lo: number; hi: number; what?: string };
export function BoxFig({ e, s, w, h, bare = false }: { e: OnBox; s: BoxLook; w: number; h: number; /** only the box, no dots */ bare?: boolean }): ReactElement {
  const v0 = sorted(e.vals), vals = s.v === undefined ? v0 : [...v0.slice(0, -1), s.v], N = vals.length, F = fiveOf(vals), G = useGlide({ n: s.n ?? 0, med: s.med ?? 0, q: s.q ?? 0, ends: s.ends ?? 0, box: s.box ?? 0, iqr: s.iqr ?? 0, e: F[4] / 40, part: s.part ? 1 : 0 }, s.v !== undefined ? 320 : 1400), f = fsOf(h), pad = Math.max(18, w * 0.04), u = (w - 2 * pad) / (e.hi - e.lo), X = (v: number): number => pad + (v - e.lo) * u, y = h - under(f, e.what), bh = bare ? h * 0.24 : h * 0.2, yb = bare ? (y + f) / 2 : y - 14 - bh / 2 - (s.iqr !== undefined ? f * 1.2 : 0), yt = yb - bh / 2 - 8, yd = yt - f * 1.25, lv = levels(vals), most = Math.max(...lv) + 1, r = Math.min(u * 0.44, yd / (most * 2.1), 14), E = G.e * 40, mid = (N - 1) / 2, has = (k: number, i: number): boolean => vals[i] === F[k] && i === vals.indexOf(F[k]) + (k === 2 ? countOf(vals, F[k]) - 1 : 0), cs = [G.ends, G.q, G.med, G.q, G.ends], col = ['#dbe4ee', D_C, Z_C, D_C, '#dbe4ee'], xk = (k: number): number => (k === 4 ? X(E) : X(F[k])), P = s.part ?? 0;
  return <Frame w={w} h={h} label={`the least ${F[0]}, the quartiles ${F[1]} and ${F[3]}, the median ${F[2]}, the greatest ${F[4]}`}>
    <Scale lo={e.lo} hi={e.hi} X={X} y={y} f={f} what={e.what} w={w} />
    {!bare && vals.map((v, i) => { const o = cl(G.n * N * 1.02 - i), k = [2, 1, 3, 0, 4].find(q => has(q, i) && cs[q] > 0.5), c = k !== undefined ? col[k] : G.med > 0.5 && i > mid ? HI_C : LO_C; return <Ball key={i} x={i === N - 1 ? X(E) : X(v)} y={yd - r - lv[i] * r * 2.08 - (1 - soft(o)) * 26} r={r} c={c} o={soft(o)} />; })}
    {!bare && [0, 1, 2, 3, 4].map(k => <line key={k} x1={xk(k)} x2={xk(k)} y1={yd + 2} y2={yt - f * 0.95} stroke={col[k]} strokeWidth={2} strokeDasharray="3 4" opacity={cs[k] * 0.8} />)}
    <g opacity={cl(G.box * 2)}><line x1={X(F[1])} x2={mixN(X(F[1]), X(F[0]), soft(G.box))} y1={yb} y2={yb} stroke={GREY} strokeWidth={3} strokeLinecap="round" /><line x1={X(F[3])} x2={mixN(X(F[3]), X(E), soft(G.box))} y1={yb} y2={yb} stroke={GREY} strokeWidth={3} strokeLinecap="round" />
      <rect x={X(F[1])} y={yb - bh / 2} width={Math.max(0, (X(F[3]) - X(F[1])) * soft(G.box))} height={bh} rx={6} fill={D_C} fillOpacity={0.2} stroke={D_C} strokeWidth={2.8} /></g>
    {P > 0 && <rect x={X(F[P - 1])} y={yb - bh / 2} width={X(F[P]) - X(F[P - 1])} height={bh} rx={5} fill={OK_C} fillOpacity={0.34 * G.part} />}
    {[0, 1, 2, 3, 4].map(k => <g key={k} opacity={cs[k]}><line x1={xk(k)} x2={xk(k)} y1={yb - bh * (k === 2 ? 0.5 : 0.34)} y2={yb + bh * (k === 2 ? 0.5 : 0.34)} stroke={col[k]} strokeWidth={k === 2 ? 4 : 3} strokeLinecap="round" />{!s.hush && <T x={xk(k)} y={yt} f={f} c={col[k]} t={`${k === 4 ? Math.round(E) : r1(F[k])}`} />}</g>)}
    {G.iqr > 0.01 && <Gap x0={X(F[1])} x1={X(F[3])} y={yb + bh / 2 + 9} c={OK_C} t={`${r1(F[3] - F[1])}`} f={f} o={G.iqr} w={w} up={false} />}
  </Frame>;
}

// ════════ 6. numbers in groups ════════
/** `n`: everyone goes into a group; `cnt`: how many they are; `at`, `lit`: one of the bars shines; `to`: all bars up to that one too */
export type HistLook = { n?: number; cnt?: number; at?: number; lit?: number; to?: number };
export type Hist = { counts: readonly number[]; from: number; size: number; what: string };
export const binOf = (e: Hist, i: number): string => `${e.from + i * e.size}–${e.from + (i + 1) * e.size - 1}`;
export function HistFig({ e, s, w, h }: { e: Hist; s: HistLook; w: number; h: number }): ReactElement {
  const K = e.counts.length, all = sumOf(e.counts), G = useGlide({ n: s.n ?? 0, cnt: s.cnt ?? 0, lit: s.lit ?? 0 }, 1900), f = fsOf(h), bw = Math.min((w * 0.94) / K, 104), x0 = (w - K * bw) / 2, nf = Math.min(cl(f * 0.84, 11.5, 17), bw / 3.7), y = h - nf - 12 - f * 0.95, u = (y - f * 1.5) / Math.max(...e.counts), at = s.at ?? -1, on = (i: number): boolean => i === at || (s.to !== undefined && i <= at);
  return <Frame w={w} h={h} label={`a histogram: ${e.counts.map((c, i) => `${binOf(e, i)}: ${c}`).join(', ')}`}>
    {e.counts.map((c, i) => { const before = sumOf(e.counts.slice(0, i)), x = x0 + i * bw, lit = on(i) ? G.lit : 0, dim = G.lit > 0.01 && !on(i) ? 1 - 0.6 * G.lit : 1, k = lit > 0.5 ? OK_C : LO_C; return <g key={i} opacity={dim}>
      {Array.from({ length: c }, (_, j) => { const o = cl(G.n * all * 1.02 - before - j); return o < 0.01 ? null : <rect key={j} x={x + 1.2} y={y - (j + 1) * u - (1 - soft(o)) * 20} width={bw - 2.4} height={u + 0.4} fill={k} fillOpacity={j % 2 ? 0.3 : 0.38} opacity={soft(o)} />; })}
      {G.n > 0.02 && <rect x={x + 1.2} y={y - cl(G.n * all * 1.02 - before, 0, c) * u} width={bw - 2.4} height={cl(G.n * all * 1.02 - before, 0, c) * u} fill="none" stroke={k} strokeWidth={2.4} rx={2} />}
      <T x={x + bw / 2} y={y - c * u - 7} f={f} c={lit > 0.5 ? OK_C : '#dbe4ee'} t={`${c}`} o={G.cnt} /><g data-wand-skip><T x={x + bw / 2} y={y + 7 + nf} f={nf} c="#cbd7e3" t={binOf(e, i)} /></g></g>; })}
    <line x1={x0 - 6} x2={x0 + K * bw + 6} y1={y} y2={y} stroke={GREY} strokeWidth={2.8} strokeLinecap="round" /><T x={w / 2} y={h - f * 0.2} f={f * 0.86} c="#93a4b8" t={e.what} />
  </Frame>;
}
