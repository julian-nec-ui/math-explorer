"use client";

// (it. 1228, Julian: the American plan, step 2; "calm colours, the notations never over each other, the motion with the voice") Scale Drawings, grade 7 (7.G.1): a small
// drawing and the great one that comes out of it, a map, one real thing drawn twice. The drawing is blue, the real one warm, the scale gold, an area lilac, the answer green:
// the same in the picture, in the sentence (NlEl) and in the lines. Every number of a picture's state glides to its place (useGlide). The boards, the lessons, the tests
import type { ReactElement } from 'react';
import { useGlide } from './tiGeo';
import { Knob, useGrab } from './anGeo';
import { T } from '../grade6/bxGeo';
import { D_C, Frame, HI_C, LO_C, Z_C, cl, fsOf, mixN, soft } from '../grade6/nlGeo';

export const SD_C = '#d6c38f';

// ════════ 1. a drawing, and what it is a drawing of ════════
/** `on`: the drawing; `la`: how long its sides are; `grow`: the great one comes out of it; `LA`: how long its sides are; `bar`: the scale, one square of each in gold; `tiles`: the drawing fits in the great one so many times; `v`: another scale */
export type RectLook = { on?: number; la?: number; grow?: number; LA?: number; bar?: number; tiles?: number; v?: number };
/** `a`, `b`: its sides, in squares; `k`: how many times as long the great one is, in the picture; `most`: the greatest k there can be; `same`: the squares are of one size in both; `room`: a door and a window; `t`: what is written on the sides, and under them */
export type OnRects = { a: number; b: number; k: number; most?: number; same?: boolean; room?: boolean; t: { a: string; b: string; A: string; B: string; bar?: string } };
export function RectsFig({ e, s, w, h, onGrow }: { e: OnRects; s: RectLook; w: number; h: number; onGrow?: (k: number) => void }): ReactElement {
  const M = e.most ?? e.k, G = useGlide({ on: s.on ?? 0, la: s.la ?? 0, grow: s.grow ?? 0, LA: s.LA ?? 0, bar: s.bar ?? 0, tiles: s.tiles ?? 0, k: e.k / 4 }, onGrow && s.v !== undefined ? 240 : 1300), { a, b, t } = e, f = fsOf(h), sl = f * 0.62 * Math.max(2, t.b.length) + 6, sr = f * 0.62 * Math.max(2, t.B.length) + 10, gap = Math.max(20, w * 0.07), foot = t.bar ? f * 1.7 : f * 0.5, u = Math.min((w - gap - sl - sr) / (a * (1 + M)), (h - foot - f * 1.7 - 6) / (b * M));
  const k = G.k * 4, y = h - foot - 4 - (h - foot - f * 1.7 - 6 - b * u * M) * 0.42, x1 = (w - (a * u * (1 + M) + gap + sl + sr)) / 2 + sl, x2 = x1 + a * u + gap, q = soft(G.grow), gk = mixN(1, k, q), gx = mixN(x1, x2, q), gw = a * u * gk, gh = b * u * gk, cell = e.same ? u : u * gk, sw = a * u, sh = b * u;
  const g = useGrab(w, onGrow && (x => { onGrow(cl(Math.round(((x - x2) / (a * u)) * 2) / 2, 1, M)); }));
  const net = (x: number, W: number, H: number, c: number, col: string): ReactElement => <g stroke={col} strokeWidth={1.1} opacity={0.5}>{Array.from({ length: Math.max(0, Math.ceil(W / c - 0.01) - 1) }, (_, i) => <line key={`v${i}`} x1={x + (i + 1) * c} x2={x + (i + 1) * c} y1={y} y2={y - H} />)}{Array.from({ length: Math.max(0, Math.ceil(H / c - 0.01) - 1) }, (_, i) => <line key={`h${i}`} x1={x} x2={x + W} y1={y - (i + 1) * c} y2={y - (i + 1) * c} />)}</g>;
  /** a door and a window, as on a plan */
  const door = (x: number, W: number, c: number, H: number): ReactElement => <g><path d={`M${x + W * 0.16} ${y} v${-c * 0.62} A${c * 0.62} ${c * 0.62} 0 0 1 ${x + W * 0.16 + c * 0.62} ${y}`} fill="none" stroke="#c9d6e3" strokeWidth={1.8} opacity={0.8} /><line x1={x + W * 0.42} x2={x + W * 0.72} y1={y - H} y2={y - H} stroke="#c9d6e3" strokeWidth={5} strokeLinecap="round" opacity={0.85} /></g>;
  const K = Math.round(k), whole = e.same && Math.abs(k - K) < 0.02, n = K * K;
  return <Frame w={w} h={h} label={`a drawing, ${t.a} by ${t.b}, and ${t.A} by ${t.B}`} svg={g.svg}>
    <g opacity={G.on}><rect x={x1} y={y - sh} width={sw} height={sh} fill={LO_C} fillOpacity={0.16} />{net(x1, sw, sh, u, LO_C)}{e.room && door(x1, sw, u, sh)}<rect x={x1} y={y - sh} width={sw} height={sh} fill="none" stroke={LO_C} strokeWidth={3.2} strokeLinejoin="round" /></g>
    {G.grow > 0.01 && <g><rect x={gx} y={y - gh} width={gw} height={gh} fill={HI_C} fillOpacity={0.13} />{net(gx, gw, gh, cell, HI_C)}
      {whole && G.tiles > 0.01 && Array.from({ length: n }, (_, i) => { const o = cl(G.tiles * n - i), cx = i % K, cy = Math.floor(i / K); return <rect key={i} x={gx + cx * sw + 2} y={y - (cy + 1) * sh + 2} width={sw - 4} height={sh - 4} rx={3} fill={D_C} fillOpacity={(cx + cy) % 2 ? 0.2 : 0.38} stroke={D_C} strokeWidth={2} opacity={o} />; })}
      {e.room && door(gx, gw, cell, gh)}<rect x={gx} y={y - gh} width={gw} height={gh} fill="none" stroke={HI_C} strokeWidth={3.4} strokeLinejoin="round" /></g>}
    {G.bar > 0.01 && !e.same && <g opacity={G.bar}><rect x={x1 + sw - u} y={y - u} width={u} height={u} fill={Z_C} fillOpacity={0.5} stroke={Z_C} strokeWidth={2} />{G.grow > 0.9 && <rect x={gx + gw - cell} y={y - cell} width={cell} height={cell} fill={Z_C} fillOpacity={0.42} stroke={Z_C} strokeWidth={2.4} />}</g>}
    {t.bar && <T x={(x1 + x2 + a * u * M) / 2} y={y + f * 1.55} f={f * 1.05} c={Z_C} t={t.bar} o={G.bar} />}
    <T x={x1 + sw / 2} y={y - sh - f * 0.55} f={f} c={LO_C} t={t.a} o={G.la * G.on} /><T x={x1 - 8} y={y - sh / 2 + f * 0.36} f={f} c={LO_C} t={t.b} a="end" o={G.la * G.on} />
    <T x={gx + gw / 2} y={y - gh - f * 0.55} f={f} c={HI_C} t={t.A} o={G.LA * cl(G.grow * 6 - 5)} /><T x={gx + gw + 9} y={y - gh * (onGrow ? 0.4 : 0.5) + f * 0.36} f={f} c={HI_C} t={t.B} a="start" o={G.LA * cl(G.grow * 6 - 5)} />
    {onGrow && G.grow > 0.95 && <Knob x={gx + gw} y={y - gh} g={g} />}
  </Frame>;
}

// ════════ 2. a map ════════
/** `on`: the way between the two places; `len`: how long it is on the map; `bar`: the scale; `step`: the scale goes along the way, one inch after another; `all`: how far it is; `v`: another length */
export type MapLook = { on?: number; len?: number; bar?: number; step?: number; all?: number; v?: number };
export type OnMap = { n: number; most?: number; from: string; to: string; t: { len: string; bar: string; all: string } };
export function MapFig({ e, s, w, h }: { e: OnMap; s: MapLook; w: number; h: number }): ReactElement {
  const n = s.v ?? e.n, M = Math.max(e.most ?? e.n, e.n), G = useGlide({ on: s.on ?? 0, len: s.len ?? 0, bar: s.bar ?? 0, step: s.step ?? 0, all: s.all ?? 0, n: n / 10 }, 1300), f = fsOf(h), u = (w * 0.74) / M, len = G.n * 10 * u, x0 = w / 2 - len / 2, y = h * 0.5, hop = Math.min(u * 0.36, h * 0.13), N = Math.ceil(n - 1e-6), /* the length's half and a little room: no name comes nearer */ side = e.t.len.length * f * 0.28 + 9, pin = (x: number, c: string, t: string): ReactElement => <g><path d={`M${x} ${y} c-10 -13 -10 -24 0 -25 c10 1 10 12 0 25Z`} fill={c} stroke="#0d1218" strokeWidth={1.6} /><circle cx={x} cy={y - 16} r={3.6} fill="#0d1218" /><T x={x < w / 2 ? cl(Math.min(x, w / 2 - side - t.length * f * 0.28), t.length * f * 0.28 + 6, w) : cl(Math.max(x, w / 2 + side + t.length * f * 0.28), 0, w - t.length * f * 0.28 - 6)} y={y + f * 1.35} f={f * 0.94} c="#dbe4ee" t={t} /></g>;
  return <Frame w={w} h={h} label={`a map: ${e.t.len} from ${e.from} to ${e.to}`}>
    <rect x={4} y={4} width={w - 8} height={h - 8} rx={12} fill="#16222b" stroke="#2f4251" strokeWidth={1.5} />
    <g fill="none" strokeLinecap="round" opacity={0.75}><path d={`M10 ${h * 0.2} C${w * 0.2} ${h * 0.05} ${w * 0.35} ${h * 0.34} ${w * 0.55} ${h * 0.17} S${w * 0.85} ${h * 0.22} ${w - 10} ${h * 0.08}`} stroke="#2b5468" strokeWidth={6} /><path d={`M${w * 0.06} ${h * 0.88} q${w * 0.06} ${-h * 0.09} ${w * 0.12} 0 t${w * 0.12} 0`} stroke="#33503f" strokeWidth={3} /><path d={`M${w * 0.7} ${h * 0.86} q${w * 0.05} ${-h * 0.09} ${w * 0.1} 0 t${w * 0.1} 0`} stroke="#33503f" strokeWidth={3} /></g>
    <g opacity={G.on}><line x1={x0} x2={x0 + len} y1={y} y2={y} stroke={LO_C} strokeWidth={4.4} strokeLinecap="round" /></g>
    {Array.from({ length: N }, (_, i) => { const o = cl(G.step * N * 1.04 - i), a = x0 + i * u, b = Math.min(x0 + (i + 1) * u, x0 + len); return o < 0.01 || b <= a ? null : <g key={i}><path d={`M${a} ${y - 3} Q${(a + b) / 2} ${y - 3 - hop * 2 * ((b - a) / u)} ${b} ${y - 3}`} fill="none" stroke={Z_C} strokeWidth={2.8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - soft(o)} />{i < N - 1 && <line x1={b} x2={b} y1={y - 7} y2={y + 7} stroke={Z_C} strokeWidth={2.6} strokeLinecap="round" opacity={o} />}</g>; })}
    <g opacity={G.on}>{pin(x0, LO_C, e.from)}{pin(x0 + len, HI_C, e.to)}</g>
    <T x={w / 2} y={y + f * 1.35} f={f} c={LO_C} t={e.t.len} o={G.len} /><T x={w / 2} y={y - hop - f * 1.25} f={f * 1.15} c={HI_C} t={e.t.all} o={G.all} />
    <g opacity={G.bar}><path d={`M${w / 2 - u / 2} ${h - f * 2.6} v8 h${u} v-9`} fill="none" stroke={Z_C} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /><T x={w / 2} y={h - f * 0.75} f={f} c={Z_C} t={e.t.bar} /></g>
  </Frame>;
}

// ════════ 3. one thing, drawn twice ════════
/** `r0`: the first drawing, `r1`: the real one, `r2`: the new drawing; `cut`: they are cut into the centimeters of the drawing */
export type BarsLook = { r0?: number; r1?: number; r2?: number; cut?: number };
export type OnBars = { n: number; m: number; t: readonly [string, string, string]; names: readonly [string, string, string]; scales: readonly [string, string] };
export function BarsFig({ e, s, w, h }: { e: OnBars; s: BarsLook; w: number; h: number }): ReactElement {
  const G = useGlide({ r0: s.r0 ?? 0, r1: s.r1 ?? 0, r2: s.r2 ?? 0, cut: s.cut ?? 0 }, 1200), f = fsOf(h), W = w * 0.9, x = w * 0.05, bh = h * 0.13, big = Math.max(e.n, e.m), unit = (W * 0.62) / big, rows: [number, number, string, number, string, string, string][] = [[e.n * unit, e.n, LO_C, G.r0, e.names[0], e.t[0], e.scales[0]], [W, 0, HI_C, G.r1, e.names[1], e.t[1], ''], [e.m * unit, e.m, D_C, G.r2, e.names[2], e.t[2], e.scales[1]]];
  return <Frame w={w} h={h} label={`${e.names[1]} ${e.t[1]}, drawn as ${e.t[0]} and as ${e.t[2]}`}>
    {rows.map(([len, n, c, o, name, t, sc], i) => { const y = h * (0.16 + i * 0.31), L = len * soft(o); return o < 0.01 ? null : <g key={i} opacity={cl(o * 3)}><T x={x} y={y - f * 0.45} f={f * 0.92} c="#cbd7e3" t={name} a="start" />{sc && <T x={x + W} y={y - f * 0.45} f={f * 0.92} c={Z_C} t={sc} a="end" />}<rect x={x} y={y} width={L} height={bh} rx={5} fill={c} fillOpacity={0.24} stroke={c} strokeWidth={3} />{n > 0 && Array.from({ length: n - 1 }, (_, j) => <line key={j} x1={x + (j + 1) * (len / n)} x2={x + (j + 1) * (len / n)} y1={y + 2} y2={y + bh - 2} stroke={c} strokeWidth={1.8} opacity={0.75 * G.cut} />)}{n > 0 ? <T x={x + len + 10} y={y + bh / 2 + f * 0.36} f={f} c={c} t={t} a="start" o={cl(o * 5 - 4)} /> : <T x={x + W / 2} y={y + bh / 2 + f * 0.36} f={f} c={c} t={t} o={cl(o * 5 - 4)} />}</g>; })}
  </Frame>;
}
