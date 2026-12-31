"use client";

// (it. 1230, 1231, Julian: the American plan, step 2) Powers, grade 6 (6.EE.1), and Scientific Notation, grade 8 (8.EE.1, 8.EE.3, 8.EE.4): the same number, again and again. The
// number itself is blue, how many times (the exponent) gold, a second one warm, what comes out green: the same in the picture, in the sentence (NlEl) and in the lines. Every
// number of a picture's state glides to its place (useGlide). Used by the boards, the lessons and the tests
import type { ReactElement } from 'react';
import { plainPower, POWER, pw } from '../../math/power';
import { useGlide } from '../grade7/tiGeo';
import { Knob, useGrab } from '../grade7/anGeo';
import { T } from './bxGeo';
import { Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, soft } from './nlGeo';

/** the subjects' */
export const PO_C = '#d9b48c', SN_C = '#93c6d0';
export const groups = (n: number | string): string => { const [a, b] = `${n}`.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? `.${b}` : ''); };
/** [2]{⁴}: the base blue, the exponent gold; `c`: another colour's marks for the base */
export const pm2 = (b: number | string, e: number | string, c: '[]' | '<>' = '[]'): string => `${c[0]}${b}${c[1]}{${pw('', e)}}`;
const chr = (z: string): number => (/[ .,·:]/.test(z) ? 0.32 : /[=+−÷<>≈?]/.test(z) ? 0.66 : /[()]/.test(z) ? 0.38 : 0.6);
let pen: CanvasRenderingContext2D | null | undefined; const known = new Map<string, number>();
/** how wide a word is, measured in its own letters (the estimate only where there is no page yet) */
const wordW = (p: string): number => { if (typeof document === 'undefined') return [...p].reduce((k, z) => k + chr(z), 0); const was = known.get(p); if (was !== undefined) return was; pen ??= document.createElement('canvas').getContext('2d'); if (!pen) return [...p].reduce((k, z) => k + chr(z), 0); pen.font = `800 100px ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`; const w = pen.measureText(p).width / 100; if (document.fonts?.status === 'loaded') known.set(p, w); return w; };
export const textW = (t: string, f: number): number => t.split(POWER).reduce((n, p, i) => n + (p ? wordW(i % 2 ? plainPower(p) : p) * f * (i % 2 ? 0.68 : 1) + (i % 2 ? f * 0.04 : 0) : 0), 0);
/** words in a picture, with their powers; `cs`: the exponents' colour */
export const PT = ({ x, y, f, c, t, a = 'middle', o = 1, cs = c }: { x: number; y: number; f: number; c: string; t: string; a?: 'start' | 'middle' | 'end'; o?: number; cs?: string }): ReactElement | null => {
  if (o < 0.01) return null; if (!POWER.test(t)) return <T x={x} y={y} f={f} c={c} t={t} a={a} o={o} />;
  const W = textW(t, f), parts = t.split(POWER); let at = a === 'middle' ? x - W / 2 : a === 'end' ? x - W : x;
  return <g>{parts.map((p, i) => { if (!p) return null; const sup = i % 2 === 1, w = sup ? textW('' + p, f) : textW(p, f), x0 = at; at += w; return <T key={i} x={sup ? x0 + f * 0.03 : x0 + textW(/^ */.exec(p)![0], f)} a="start" y={sup ? y - f * 0.44 : y} f={sup ? f * 0.68 : f} c={sup ? cs : c} t={sup ? plainPower(p) : p} o={o} />; })}</g>;
};
const Tile = ({ x, y, s, t, c, o = 1, f }: { x: number; y: number; s: number; t: string; c: string; o?: number; f: number }): ReactElement | null => (o < 0.01 ? null : <g opacity={o}><rect x={x} y={y} width={s} height={s} rx={s * 0.18} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={2.8} /><T x={x + s / 2} y={y + s / 2 + f * 0.36} f={f} c={c} t={t} /></g>);

// ════════ 1. the same number, again and again ════════
/** `n`: so many tiles are there; `cnt`: they are counted; `prod`: what they make, one after another; `v`: another exponent */
export type TilesLook = { n?: number; cnt?: number; prod?: number; v?: number };
export type OnTiles = { b: number | string; n: number; /** what the first 1, 2, 3 … of them make */ made: (k: number) => string };
export function TilesFig({ e, s, w, h }: { e: OnTiles; s: TilesLook; w: number; h: number }): ReactElement {
  const N = Math.max(1, s.v ?? e.n), G = useGlide({ n: (s.n ?? 0) * N / 6, cnt: s.cnt ?? 0, prod: s.prod ?? 0 }, 1500), f = fsOf(h), size = Math.min((w * 0.94) / (N * 1.42 - 0.42), h * 0.3, 78), gap = size * 0.42, W = N * size + (N - 1) * gap, x0 = (w - W) / 2, y = h * 0.3, tf = Math.min(size * 0.5, f * 1.5), longest = e.made(N).length, pf = Math.min(f * 1.15, (size + gap) / (longest * 0.62));
  return <Frame w={w} h={h} label={`${e.b}, ${N} times: ${e.made(N)}`}>
    {Array.from({ length: N }, (_, i) => { const x = x0 + i * (size + gap), o = cl(G.n * 6 - i), k = cl(G.cnt * N * 1.02 - i), p = cl(G.prod * N - i + 0.001); return <g key={i}>
      {i > 0 && <T x={x - gap / 2} y={y + size / 2 + tf * 0.34} f={tf} c="#cbd7e3" t="·" o={o} />}<Tile x={x} y={y - (1 - soft(o)) * 16} s={size} t={`${e.b}`} c={LO_C} o={soft(o)} f={tf} />
      <T x={x + size / 2} y={y - f * 0.7} f={f} c={Z_C} t={`${i + 1}`} o={k} />
      {p > 0.01 && <g opacity={p}><path d={`M${x + size / 2} ${y + size + 7} v${h * 0.07} m-5 -6 l5 6 l5 -6`} fill="none" stroke="#7f91a5" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /><T x={x + size / 2} y={y + size + h * 0.07 + 13 + pf * 0.8} f={pf} c={i === N - 1 ? OK_C : '#cbd7e3'} t={e.made(i + 1)} /></g>}</g>; })}
  </Frame>;
}

// ════════ 2. a square ════════
/** `on`: its first row; `rows`: all of them; `lab`: how long its sides are; `v`: another side */
export type SquareLook = { on?: number; rows?: number; lab?: number; v?: number };
export function SquareFig({ n, most, s, w, h, onSize }: { n: number; most: number; s: SquareLook; w: number; h: number; onSize?: (n: number) => void }): ReactElement {
  const k = s.v ?? n, G = useGlide({ on: s.on ?? 0, rows: s.rows ?? 0, lab: s.lab ?? 0, k: k / 10 }, onSize && s.v !== undefined ? 220 : 1300), f = fsOf(h), u = Math.min((h * 0.8) / most, (w * 0.7) / most), S = G.k * 10 * u, x0 = w / 2 - (most * u) / 2, y1 = h * 0.88, K = Math.round(k), g = useGrab(w, onSize && ((x, y) => onSize(cl(Math.round(Math.max((x - x0) / u, (y1 - y) / u)), 1, most))));
  return <Frame w={w} h={h} label={`a square, ${k} by ${k}`} svg={g.svg}>
    {Array.from({ length: K * K }, (_, i) => { const r = Math.floor(i / K), c = i % K, o = r === 0 ? cl(G.on * K * 1.02 - c) : cl(G.rows * (K - 1) * 1.02 - (r - 1)); return o < 0.01 ? null : <rect key={i} x={x0 + c * u + 1.5} y={y1 - (r + 1) * u + 1.5} width={u - 3} height={u - 3} rx={Math.min(4, u * 0.14)} fill={LO_C} fillOpacity={((r + c) % 2 ? 0.24 : 0.4)} stroke={LO_C} strokeWidth={1.6} opacity={o} />; })}
    <g opacity={G.lab}><T x={x0 + S / 2} y={y1 + f * 1.05} f={f} c={LO_C} t={`${k}`} /><T x={x0 - 9} y={y1 - S / 2 + f * 0.36} f={f} c={LO_C} t={`${k}`} a="end" /></g>
    {onSize && G.rows > 0.9 && <Knob x={x0 + S} y={y1 - S} g={g} />}
  </Frame>;
}

// ════════ 3. ten, again and again ════════
/** `n`: the tens are there; `z`: each of them gives a zero; `v`: another exponent */
export type TensLook = { n?: number; z?: number; v?: number };
export function TensFig({ n, s, w, h }: { n: number; s: TensLook; w: number; h: number }): ReactElement {
  const N = s.v ?? n, G = useGlide({ n: s.n ?? 0, z: s.z ?? 0 }, 1500), f = fsOf(h), size = Math.min((w * 0.9) / (N * 1.36), h * 0.25, 62), gap = size * 0.36, W = N * size + (N - 1) * gap, x0 = (w - W) / 2, y = h * 0.13, card = Math.min((w * 0.86) / (N + 1 + Math.floor(N / 3) * 0.4), h * 0.25, 46), total = N + 1, cw = card * total + Math.floor(N / 3) * card * 0.36, c0 = (w - cw) / 2, cx = (i: number): number => c0 + i * card + (Math.floor(N / 3) - Math.floor((N - i) / 3)) * card * 0.36, y2 = h * 0.62;
  return <Frame w={w} h={h} label={`10, ${N} times: ${groups(10 ** N)}`}>
    {Array.from({ length: N }, (_, i) => { const x = x0 + i * (size + gap), o = cl(G.n * N * 1.02 - i), z = cl(G.z * N * 1.04 - i), xa = x + size / 2, xb = cx(i + 1) + card / 2; return <g key={i}>{i > 0 && <T x={x - gap / 2} y={y + size / 2 + 5} f={f} c="#cbd7e3" t="·" o={o} />}<Tile x={x} y={y - (1 - soft(o)) * 14} s={size} t="10" c={LO_C} o={soft(o)} f={Math.min(size * 0.46, f * 1.2)} />
      {z > 0.01 && <path d={`M${xa} ${y + size + 5} C${xa} ${y + size + h * 0.1} ${xb} ${y2 - h * 0.1} ${xb} ${y2 - 5}`} fill="none" stroke={Z_C} strokeWidth={2.2} strokeDasharray="5 5" opacity={0.75 * z} />}
      <g opacity={soft(z)}><rect x={cx(i + 1) + 2} y={y2} width={card - 4} height={card * 1.2} rx={5} fill={Z_C} fillOpacity={0.16} stroke={Z_C} strokeWidth={2} /><T x={cx(i + 1) + card / 2} y={y2 + card * 0.6 + card * 0.24} f={card * 0.66} c={Z_C} t="0" /></g></g>; })}
    <g opacity={cl(G.z * 6)}><rect x={cx(0) + 2} y={y2} width={card - 4} height={card * 1.2} rx={5} fill={OK_C} fillOpacity={0.16} stroke={OK_C} strokeWidth={2} /><T x={cx(0) + card / 2} y={y2 + card * 0.84} f={card * 0.66} c={OK_C} t="1" />
      {Array.from({ length: Math.floor((N - 0.5) / 3) }, (_, j) => { const i = N + 1 - 3 * (j + 1); return i > 0 ? <T key={j} x={cx(i) - card * 0.18} y={y2 + card * 1.16} f={card * 0.6} c="#cbd7e3" t="," o={cl(G.z * 6 - 5)} /> : null; })}</g>
  </Frame>;
}

// ════════ 4. step after step ════════
/** a line, and what is worked out next in it, between ‹ and ›. `k`: the line we are at; `hot`: in so many lines it shines */
const f0of = (h: number): number => Math.min(h * 0.13, 32);
export type StepsLook = { k?: number; hot?: number };
export function StepsFig({ rows, s, w, h }: { rows: readonly string[]; s: StepsLook; w: number; h: number }): ReactElement {
  const G = useGlide({ k: (s.k ?? 0) / 3, hot: (s.hot ?? 0) / 3 }, 1400), k = G.k * 3, room = f0of(h) * 0.26, n = rows.length, f = Math.min(f0of(h), ...rows.map(r => (w * 0.9 - room * 2) / Math.max(1, textW(r.replace(/[‹›]/g, ''), 1)))), gap = (h * 0.86) / n, y = (i: number): number => h * 0.12 + i * gap + f * 0.5;
  return <Frame w={w} h={h} label={rows.map(r => plainPower(r.replace(/[‹›]/g, ''))).join(', then ')}>
    {rows.map((r, i) => { const o = cl((k - i) * 2 + 1), [a, b = '', c = ''] = r.split(/[‹›]/), lit = b ? cl(G.hot * 3 - i) : 0, ga = b && a ? room * lit : 0, gc = b && c ? (POWER.test(c.slice(0, 3)) ? room * 0.6 : room) * lit : 0, W = textW(a + b + c, f) + ga + gc, x0 = w / 2 - W / 2, wa = textW(a, f) + ga, wb = textW(b, f), last = i === n - 1; if (o < 0.01) return null; return <g key={i} opacity={o}>
      {b && <rect x={x0 + wa - 6} y={y(i) - f * 0.98} width={wb + 12} height={f * 1.36} rx={7} fill={Z_C} fillOpacity={0.17} stroke={Z_C} strokeWidth={2.2} opacity={lit} />}
      <PT x={x0} y={y(i)} f={f} c={last ? OK_C : '#dbe4ee'} t={a} a="start" /><PT x={x0 + wa} y={y(i)} f={f} c={lit > 0.5 ? Z_C : last ? OK_C : '#dbe4ee'} t={b} a="start" /><PT x={x0 + wa + wb + gc} y={y(i)} f={f} c={last ? OK_C : '#dbe4ee'} t={c} a="start" /></g>; })}
  </Frame>;
}

// ════════ 5. two of them, one over the other ════════
/** `one`, `two`: their tiles; `sum`: what they make; `more`: the greater one shines */
export type DuelLook = { one?: number; two?: number; sum?: number; more?: number };
export type Duel = { a: readonly [b: number, n: number]; b: readonly [b: number, n: number] };
export function DuelFig({ e, s, w, h }: { e: Duel; s: DuelLook; w: number; h: number }): ReactElement {
  const G = useGlide({ one: s.one ?? 0, two: s.two ?? 0, sum: s.sum ?? 0, more: s.more ?? 0 }, 1200), f = fsOf(h), va = e.a[0] ** e.a[1], vb = e.b[0] ** e.b[1], N = Math.max(e.a[1], e.b[1]), head = f * (Math.max(e.a[0], e.b[0]) > 9 ? 3 : 2.3), tail = textW(`= ${Math.max(va, vb)}`, f * 1.15) + 10, size = Math.min((w * 0.94 - head - tail) / (N * 1.26), h * 0.24, 52), all = head + N * size * 1.26 + tail, xa = Math.max(w * 0.03, (w - all) / 2);
  const row = ([b, n]: readonly [number, number], y: number, c: string, o: number, v: number, best: boolean): ReactElement => <g><rect x={xa - w * 0.015} y={y - size * 0.32} width={Math.min(all + w * 0.03, w * 0.97)} height={size * 1.64} rx={9} fill={OK_C} opacity={best ? 0.14 * G.more : 0} /><PT x={xa} y={y + size / 2 + f * 0.4} f={f * 1.25} c={c} cs={Z_C} t={pw(b, n)} a="start" />{Array.from({ length: n }, (_, i) => <Tile key={i} x={xa + head + i * size * 1.26} y={y} s={size} t={`${b}`} c={c} o={cl(o * n * 1.02 - i)} f={Math.min(size * 0.5, f * 1.1)} />)}<T x={xa + head + n * size * 1.26 + 2} y={y + size / 2 + f * 0.4} f={f * 1.15} c={best && G.more > 0.5 ? OK_C : '#dbe4ee'} t={`= ${v}`} a="start" o={G.sum} /></g>;
  return <Frame w={w} h={h} label={`${e.a[0]} to the power of ${e.a[1]}, and ${e.b[0]} to the power of ${e.b[1]}`}>{row(e.a, h * 0.18, LO_C, G.one, va, va > vb)}{row(e.b, h * 0.58, HI_C, G.two, vb, vb > va)}</Frame>;
}
