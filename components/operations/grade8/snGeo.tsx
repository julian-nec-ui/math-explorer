"use client";

// (it. 1231) Scientific Notation, grade 8 (8.EE.1, 8.EE.3, 8.EE.4): powers of one base put together, divided, going down below zero; a point that hops over the digits; numbers
// and powers that find each other. The number itself is blue, exponents gold, a second one warm, what comes out green (poGeo.tsx). Every number glides (useGlide)
import type { ReactElement } from 'react';
import { pw } from '../../math/power';
import { useGlide } from '../grade7/tiGeo';
import { Knob, useGrab } from '../grade7/anGeo';
import { T } from '../grade6/bxGeo';
import { D_C, Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, mixN, soft } from '../grade6/nlGeo';
import { PT, textW } from '../grade6/poGeo';

const INKY = '#dbe4ee', RED = '#ef9a9a';
const Tile = ({ x, y, s, t, c, o = 1 }: { x: number; y: number; s: number; t: string; c: string; o?: number }): ReactElement | null => (o < 0.01 ? null : <g opacity={o}><rect x={x} y={y} width={s} height={s} rx={s * 0.18} fill={c} fillOpacity={0.2} stroke={c} strokeWidth={2.6} /><T x={x + s / 2} y={y + s * 0.67} f={s * 0.5} c={c} t={t} /></g>);
const Brace = ({ x0, x1, y, c, t, f, o }: { x0: number; x1: number; y: number; c: string; t: string; f: number; o: number }): ReactElement | null => (o < 0.01 ? null : <g opacity={o}><path d={`M${x0} ${y} v7 H${x1} v-7`} fill="none" stroke={c} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" /><T x={(x0 + x1) / 2} y={y + 13 + f * 0.8} f={f} c={c} t={t} /></g>);

// ════════ 1. one base, two powers: together ════════
/** `a`, `b`: the tiles of each; `lab`: how many; `join`: they stand together; `all`: how many now */
export type JoinLook = { a?: number; b?: number; lab?: number; join?: number; all?: number };
export type Join = { b: number | string; m: number; n: number };
export function JoinFig({ e, s, w, h }: { e: Join; s: JoinLook; w: number; h: number }): ReactElement {
  const G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, lab: s.lab ?? 0, join: s.join ?? 0, all: s.all ?? 0 }, 1200), { m, n } = e, N = m + n, old = cl(1 - G.all * 2.2), now = cl(G.all * 2.2 - 1.2), f = fsOf(h), size = Math.min((w * 0.92) / (N * 1.16 + 1.1), h * 0.26, 64), st = size * 1.16, j = soft(G.join), gap = size * 1.1 * (1 - j), W = N * st + gap, x0 = (w - W) / 2, y = h * 0.34, xb = x0 + m * st + gap;
  return <Frame w={w} h={h} label={`${m} times ${e.b} and ${n} times ${e.b}, together ${N}`}>
    {Array.from({ length: m }, (_, i) => <Tile key={i} x={x0 + i * st} y={y} s={size} t={`${e.b}`} c={LO_C} o={cl(G.a * m * 1.02 - i)} />)}{Array.from({ length: n }, (_, i) => <Tile key={`b${i}`} x={xb + i * st} y={y} s={size} t={`${e.b}`} c={HI_C} o={cl(G.b * n * 1.02 - i)} />)}
    <T x={x0 + m * st + gap / 2 - size * 0.08} y={y + size * 0.62} f={size * 0.55} c={INKY} t="·" o={Math.min(G.a, G.b) * (1 - j)} />
    <PT x={x0 + (m * st) / 2 - size * 0.08} y={y - f * 0.9} f={f * 1.3} c={LO_C} cs={Z_C} t={pw(e.b, m)} o={G.a * old} /><PT x={xb + (n * st) / 2 - size * 0.08} y={y - f * 0.9} f={f * 1.3} c={HI_C} cs={Z_C} t={pw(e.b, n)} o={G.b * old} />
    <Brace x0={x0} x1={x0 + m * st - size * 0.16} y={y + size + 9} c={LO_C} t={`${m}`} f={f} o={G.lab * old} /><Brace x0={xb} x1={xb + n * st - size * 0.16} y={y + size + 9} c={HI_C} t={`${n}`} f={f} o={G.lab * old} />
    <Brace x0={x0} x1={x0 + W - size * 0.16} y={y + size + 9} c={Z_C} t={`${m} + ${n} = ${N}`} f={f * 1.1} o={now} /><PT x={w / 2} y={y - f * 0.9} f={f * 1.4} c={OK_C} cs={Z_C} t={pw(e.b, N)} o={now} />
  </Frame>;
}

// ════════ 2. one over the other: they cancel ════════
/** `top`, `bot`: over and under the line; `cut`: one over, one under, away they go; `left`: what stays */
export type CutLook = { top?: number; bot?: number; cut?: number; left?: number };
export function CutFig({ e, s, w, h }: { e: Join; s: CutLook; w: number; h: number }): ReactElement {
  const G = useGlide({ top: s.top ?? 0, bot: s.bot ?? 0, cut: s.cut ?? 0, left: s.left ?? 0 }, 1300), { m, n } = e, f = fsOf(h), N = Math.max(m, n), size = Math.min((w * 0.66) / (N * 1.2), h * 0.25, 60), st = size * 1.2, x0 = w * 0.56 - (N * st) / 2, y1 = h * 0.18, y2 = h * 0.57, gone = Math.min(m, n), row = (k: number, y: number, c: string, o: number): ReactElement[] => Array.from({ length: k }, (_, i) => { const q = i < gone ? cl(G.cut * gone * 1.05 - i) : 0; return <g key={`${y}${i}`}><Tile x={x0 + i * st} y={y} s={size} t={`${e.b}`} c={i >= gone && G.left > 0.5 ? OK_C : c} o={cl(o * k * 1.02 - i) * (1 - 0.68 * q)} />{q > 0.01 && <line x1={x0 + i * st + size * 0.12} y1={y + size * 0.88} x2={x0 + i * st + size * (0.12 + 0.76 * q)} y2={y + size * (0.88 - 0.76 * q)} stroke={RED} strokeWidth={3.4} strokeLinecap="round" />}</g>; });
  return <Frame w={w} h={h} label={`${m} times ${e.b} over ${n} times ${e.b}`}>
    <PT x={x0 - 16} y={y1 + size / 2 + f * 0.42} f={f * 1.3} c={LO_C} cs={Z_C} t={pw(e.b, m)} a="end" o={G.top} /><PT x={x0 - 16} y={y2 + size / 2 + f * 0.42} f={f * 1.3} c={HI_C} cs={Z_C} t={pw(e.b, n)} a="end" o={G.bot} />
    <line x1={x0 - f * 3.2} x2={x0 + N * st} y1={(y1 + size + y2) / 2} y2={(y1 + size + y2) / 2} stroke={INKY} strokeWidth={3} strokeLinecap="round" opacity={G.top} />{row(m, y1, LO_C, G.top)}{row(n, y2, HI_C, G.bot)}
    {G.left > 0.01 && m > n && <T x={x0 + (gone + (m - n) / 2) * st - size * 0.1} y={y2 + size * 0.62} f={f * 1.1} c={OK_C} t={`${m - n} left`} o={G.left} />}
  </Frame>;
}

// ════════ 3. down the ladder, below zero ════════
/** `k`: so many rungs are there; `arr`: divided each time; `at`: the exponent that shines */
export type LadderLook = { k?: number; arr?: number; at?: number };
export function LadderFig({ b, from = 3, to = -3, s, w, h }: { b: number; from?: number; to?: number; s: LadderLook; w: number; h: number }): ReactElement {
  const n = from - to + 1, G = useGlide({ k: (s.k ?? 0) / 7, arr: s.arr ?? 0, at: ((s.at ?? from) + 5) / 10, on: s.at === undefined ? 0 : 1 }, 2600), W = w * 0.98, cw = W / n, f = Math.min(fsOf(h) * 1.1, cw * 0.38), x = (i: number): number => w * 0.01 + cw * (i + 0.5), y1 = h * 0.36, y2 = h * 0.62, val = (e: number): string => (e >= 0 ? `${b ** e}` : `1/${b ** -e}`), hot = from - (G.at * 10 - 5);
  return <Frame w={w} h={h} label={`the powers of ${b}, from ${from} down to ${to}`}>
    <rect x={x(hot) - cw * 0.46} y={h * 0.17} width={cw * 0.92} height={h * 0.6} rx={9} fill={Z_C} fillOpacity={0.12} stroke={Z_C} strokeWidth={2} opacity={G.on} />
    {Array.from({ length: n }, (_, i) => { const e = from - i, o = cl(G.k * 7 - i), c = e > 0 ? LO_C : e === 0 ? OK_C : HI_C; return o < 0.01 ? null : <g key={i} opacity={o}><PT x={x(i)} y={y1} f={f * 1.2} c={c} cs={Z_C} t={pw(b, e)} /><T x={x(i)} y={y1 + (y2 - y1) * 0.52} f={f} c="#8d9db0" t="=" /><T x={x(i)} y={y2 + f * 0.4} f={f * (val(e).length > 4 ? 0.95 : 1.15)} c={INKY} t={val(e)} />
      {i > 0 && G.arr > 0.01 && <g opacity={G.arr}><path d={`M${x(i - 1) + 5} ${h * 0.83} Q${(x(i - 1) + x(i)) / 2} ${h * 0.93} ${x(i) - 6} ${h * 0.835} m-7 -1 l7 1 l-3 7`} fill="none" stroke={D_C} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></g>}</g>; })}
    <T x={Math.max(textW(`each step: ÷ ${b}`, 17) / 2, x((Math.max(2, Math.min(n, G.k * 7)) - 1) / 2))} y={h * 0.985} f={Math.min(fsOf(h), 17)} c={D_C} t={`each step: ÷ ${b}`} o={G.arr} />
  </Frame>;
}

// ════════ 4. the point hops ════════
/** `on`: the digits; `go`: the point hops to its place, `cnt`: the hops are counted; `v`: the point stands after so many digits */
export type PointLook = { on?: number; go?: number; cnt?: number; v?: number };
/** `d`: the digits; the point stands after `p` of them, and goes to stand after `q` */
export type OnPoint = { d: string; p: number; q: number };
export function PointFig({ e, s, w, h, onPoint }: { e: OnPoint; s: PointLook; w: number; h: number; onPoint?: (v: number) => void }): ReactElement {
  const { d, p, q } = e, n = d.length, held = s.v !== undefined, to = s.v ?? q, G = useGlide({ on: s.on ?? 0, go: s.go ?? 0, cnt: s.cnt ?? 0, v: (held ? to : p) / 12 }, held ? 200 : Math.max(1300, Math.abs(q - p) * 420)), f = fsOf(h), cw = Math.min((w * 0.94) / n, h * 0.24, 60), x0 = (w - n * cw) / 2, y = h * 0.42, ch = cw * 1.25, X = (k: number): number => x0 + k * cw, steps = Math.abs(to - p), dir = Math.sign(to - p), run = held ? steps : G.go * steps, k = Math.min(steps, Math.floor(run + 1e-6)), z = run - k, px = held ? X(G.v * 12) : X(p + dir * run), hop = cw * 0.62, py = y + ch * 0.86 - (held ? 0 : Math.sin(Math.PI * z) * hop), done = held ? steps : k, yh = y - 9;
  const g = useGrab(w, onPoint && (x => onPoint(cl(Math.round((x - x0) / cw), 1, n))));
  /** the first digit that is not a zero, and the last one: the others are pale once the point has gone */
  const a = d.search(/[1-9]/), b = n - [...d].reverse().join('').search(/[1-9]/), pale = held || G.go > 0.98;
  return <Frame w={w} h={h} label={`${d.slice(0, p)}${p < n ? `.${d.slice(p)}` : ''}, the point goes ${steps} ${dir < 0 ? 'to the left' : 'to the right'}`} svg={g.svg}>
    {[...d].map((c, i) => { const dim = pale && ((i < a && i < to - 1) || (i >= b && i >= to)); return <g key={i} opacity={cl(G.on * n * 1.05 - i) * (dim ? 0.36 : 1)}><rect x={X(i) + 2} y={y} width={cw - 4} height={ch} rx={cw * 0.13} fill={LO_C} fillOpacity={0.14} stroke={LO_C} strokeWidth={2} /><T x={X(i) + cw / 2} y={y + ch * 0.5 + cw * 0.23} f={cw * 0.64} c={c === '0' ? '#a9c3d8' : '#e8f1f8'} t={c} /></g>; })}
    {(held || G.go > 0.001) && Array.from({ length: steps }, (_, i) => { const o = held ? 1 : cl(run - i), xa = X(p + dir * i), xb = X(p + dir * (i + 1)); return o < 0.02 ? null : <g key={i}><path d={`M${xa} ${yh} Q${(xa + xb) / 2} ${yh - hop * 1.1} ${xb} ${yh}`} fill="none" stroke={Z_C} strokeWidth={2.6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - o} /><T x={(xa + xb) / 2} y={yh - hop * 0.55 - f * 0.45} f={Math.min(f, cw * 0.5)} c={Z_C} t={`${i + 1}`} o={(held ? 1 : G.cnt) * cl(done - i)} /></g>; })}
    {!held && steps > 0 && <circle cx={X(p)} cy={y + ch * 0.86} r={cw * 0.1} fill="none" stroke={Z_C} strokeWidth={1.8} strokeDasharray="3 3" opacity={G.go > 0.05 ? 0.7 : 0} />}
    <circle cx={px} cy={py} r={Math.max(4.5, cw * 0.12)} fill={Z_C} stroke="#0d1218" strokeWidth={2} opacity={cl(G.on * n * 1.05 - p + 1)} />{onPoint && (held || G.go > 0.995) && <><line x1={px} x2={px} y1={y + ch * 0.95} y2={y + ch + h * 0.1} stroke={Z_C} strokeWidth={2.4} opacity={0.7} /><Knob x={px} y={y + ch + h * 0.13} g={g} /></>}
  </Frame>;
}

// ════════ 5. numbers to numbers, powers to powers ════════
/** `on`: the four cards; `pair`: they change places; `num`: the numbers are worked out; `pow`: the powers are */
export type CalcLook = { on?: number; pair?: number; num?: number; pow?: number };
/** (a · 10^m) and (b · 10^n), `op` between them; `v`: what the numbers make, `k`: the new exponent */
export type Calc = { a: string; m: number; b: string; n: number; op: '·' | '÷'; v: string; k: number };
export function CalcFig({ e, s, w, h }: { e: Calc; s: CalcLook; w: number; h: number }): ReactElement {
  const G = useGlide({ on: s.on ?? 0, pair: s.pair ?? 0, num: s.num ?? 0, pow: s.pow ?? 0 }, 1200), f = fsOf(h), cw = Math.min(w * 0.2, h * 0.42), ch = cw * 0.72, g = cw * 0.24, W = 4 * cw + 3 * g, x0 = (w - W) / 2, X = (i: number): number => x0 + i * (cw + g), q = soft(G.pair), y = h * 0.16, y2 = h * 0.62, cf = Math.min(cw * 0.36, f * 1.5), lift = Math.sin(Math.PI * q) * ch * 0.62;
  const card = (x: number, yy: number, t: string, c: string, o: number, W1 = cw): ReactElement | null => (o < 0.01 ? null : <g opacity={o}><rect x={x} y={yy} width={W1} height={ch} rx={9} fill={c} fillOpacity={0.18} stroke={c} strokeWidth={2.8} /><PT x={x + W1 / 2} y={yy + ch / 2 + cf * 0.38} f={Math.min(cf, (W1 * 0.84) / Math.max(1, textW(t, 1)))} c={c} cs={Z_C} t={t} /></g>), xm = mixN(X(1), X(2), q), xb = mixN(X(2), X(1), q), mid = (i: number): number => X(i) + cw + g / 2;
  return <Frame w={w} h={h} label={`${e.a} times 10 to the ${e.m}, ${e.op === '·' ? 'times' : 'divided by'} ${e.b} times 10 to the ${e.n}`}>
    {card(X(0), y, e.a, LO_C, cl(G.on * 4))}{card(xm, y + lift, pw(10, e.m), LO_C, cl(G.on * 4 - 1))}{card(xb, y - lift * 0.2, e.b, HI_C, cl(G.on * 4 - 2))}{card(X(3), y, pw(10, e.n), HI_C, cl(G.on * 4 - 3))}
    <T x={mid(0)} y={y + ch * 0.62} f={cf} c={INKY} t="·" o={G.on * (1 - cl(q * 3))} /><T x={mid(1)} y={y + ch * 0.62} f={cf} c={INKY} t={e.op} o={G.on * (1 - cl(q * 3))} /><T x={mid(2)} y={y + ch * 0.62} f={cf} c={INKY} t="·" o={G.on * (1 - cl(q * 3))} />
    <T x={mid(0)} y={y + ch * 0.62} f={cf} c={INKY} t={e.op} o={cl(q * 3 - 2)} /><T x={mid(1)} y={y + ch * 0.62} f={cf} c={INKY} t="·" o={cl(q * 3 - 2)} /><T x={mid(2)} y={y + ch * 0.62} f={cf} c={INKY} t={e.op} o={cl(q * 3 - 2)} />
    {([[0, G.num], [2, G.pow]] as const).map(([i, o]) => (o < 0.01 ? null : <g key={i} opacity={o}><path d={`M${X(i) + cw * 0.3} ${y + ch + 6} V${y + ch + (y2 - y - ch) * 0.45} H${X(i + 1) + cw * 0.7} V${y + ch + 6} M${mid(i)} ${y + ch + (y2 - y - ch) * 0.45} V${y2 - 7}`} fill="none" stroke="#7f91a5" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />{card(mid(i) - cw * 0.62, y2, i ? pw(10, e.k) : e.v, OK_C, 1, cw * 1.24)}</g>))}
    <T x={w / 2} y={y2 + ch * 0.62} f={cf} c={OK_C} t="·" o={Math.min(G.num, G.pow)} />
  </Frame>;
}
