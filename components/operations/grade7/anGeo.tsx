"use client";

// (it. 1226, 1227, Julian: the American plan, step 2; "colours matte and quiet, everything in step with the voice") Angles, grade 7 (7.G.2, 7.G.5), and Parallel Lines,
// grade 8 (8.G.5): arms and what lies between them, two crossing lines, three sides, two parallels and the line across, a triangle's corners, two triangles of one shape.
// The first angle is blue, the second warm, the third lilac, all together gold, the answer green: the same in the picture, in the sentence (NlEl) and in the lines. Every
// number of a picture's state glides to its place (useGlide). Used by the boards, the lessons and the tests
import { useEffect, useRef, type PointerEvent as Ptr, type ReactElement, type RefObject } from 'react';
import { useGlide } from './tiGeo';
import { T } from '../grade6/bxGeo';
import { Ball, D_C, Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, mixN, soft } from '../grade6/nlGeo';

/** the subjects' */
export const AN_C = '#9fcfb4', PA_C = '#9db9e6';
const LINE = '#b9c6d4', RAD = Math.PI / 180, CS = [LO_C, HI_C, D_C, Z_C];
const at = (x: number, y: number, r: number, deg: number): [number, number] => [x + r * Math.cos(deg * RAD), y - r * Math.sin(deg * RAD)];
export type Kind4 = 'acute' | 'right' | 'obtuse' | 'straight';
export const kindOf = (a: number): Kind4 => (a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : 'straight');
export const deg = (v: number): string => `${v}°`;

/** what lies between two arms, from one direction to another (degrees, against the clock), and its size, where there is room for it */
function Wedge({ x, y, from, to, r, c, t = '', f, o = 1, room = 0 }: { /** (it. 1256) how long the arms are: a wide text, (2x + 15)°, goes as far out as it needs, or past their ends */ room?: number; x: number; y: number; from: number; to: number; r: number; c: string; t?: string; f: number; o?: number }): ReactElement | null {
  const d = to - from; if (o < 0.01 || d < 0.6) return null;
  const [x0, y0] = at(x, y, r, from), [x1, y1] = at(x, y, r, to), mid = (from + to) / 2, sq = Math.abs(d - 90) < 0.3, W = [...t].reduce((k, z) => k + (/[ ()°]/.test(z) ? 0.17 : 0.31), 0) * f, cs = Math.abs(Math.cos(mid * RAD)), sn = Math.abs(Math.sin(mid * RAD)), q = r * 0.72, [a, b, e] = [at(x, y, q, from), at(x, y, q * Math.SQRT2, mid), at(x, y, q, to)];
  const along = W * cs + f * 0.36 * sn, need = along + (W * sn + f * (0.36 * cs + (room ? 0.3 : 0))) / Math.tan((d / 2) * RAD), far = Math.max((sq ? q * 1.4 : r) + along + f * 0.32, d < 120 ? (need <= f * 5 || !room ? Math.min(f * 5, need) : need <= room * 0.94 ? need : room + along + f * 0.35) : 0), [tx, ty] = at(x, y, far, mid);
  return <g opacity={o}>{sq ? <><path d={`M${x} ${y} L${a} L${b} L${e}Z`} fill={c} opacity={0.26} /><path d={`M${a} L${b} L${e}`} fill="none" stroke={c} strokeWidth={3} strokeLinejoin="round" /></>
    : <><path d={`M${x} ${y} L${x0} ${y0} A${r} ${r} 0 ${d > 180 ? 1 : 0} 0 ${x1} ${y1}Z`} fill={c} opacity={0.26} /><path d={`M${x0} ${y0} A${r} ${r} 0 ${d > 180 ? 1 : 0} 0 ${x1} ${y1}`} fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></>}
    {t && <T x={tx} y={ty + f * 0.36} f={f} c={c} t={t} />}</g>;
}
export const Arm = ({ p, q, c = LINE, w = 3.8, dash, o = 1 }: { p: readonly [number, number]; q: readonly [number, number]; c?: string; w?: number; dash?: boolean; o?: number }): ReactElement | null => (o < 0.01 ? null : <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '6 7' : undefined} opacity={o} />);

/** the child takes a dot of the picture and moves it: a finger ON the dot moves it, beside it the page scrolls (as in nlGeo.tsx) */
export type Grab = { svg: Record<string, unknown>; dot: Record<string, unknown> };
export function useGrab(w: number, move?: (x: number, y: number) => void): Grab {
  const ref = useRef<SVGSVGElement>(null), held = useRef(false), on = !!move;
  useEffect(() => { const el = ref.current; if (!el || !on) return; const stay = (ev: TouchEvent): void => { if ((ev.target as Element).hasAttribute('data-drag')) ev.preventDefault(); }; el.addEventListener('touchstart', stay, { passive: false }); return () => el.removeEventListener('touchstart', stay); }, [on]);
  const put = (ev: Ptr<SVGElement>): void => { const b = ref.current?.getBoundingClientRect(); if (b && move) move(((ev.clientX - b.left) * w) / b.width, ((ev.clientY - b.top) * w) / b.width); };
  return { svg: { ref: ref as RefObject<SVGSVGElement> }, dot: { 'data-drag': true, onPointerDown: (ev: Ptr<SVGElement>) => { held.current = true; ev.currentTarget.setPointerCapture(ev.pointerId); }, onPointerMove: (ev: Ptr<SVGElement>) => { if (held.current) put(ev); }, onPointerUp: () => { held.current = false; }, onPointerCancel: () => { held.current = false; } } };
}
export const Knob = ({ x, y, g, o = 1 }: { x: number; y: number; g: Grab; o?: number }): ReactElement => <g opacity={o}><circle cx={x} cy={y} r={14} fill={Z_C} opacity={0.18} /><Ball x={x} y={y} r={8.5} c={Z_C} /><circle cx={x} cy={y} r={25} fill="transparent" style={{ cursor: 'grab' }} {...g.dot} /></g>;
const degOf = (x: number, y: number, cx: number, cy: number): number => (Math.atan2(cy - y, x - cx) / RAD + 360) % 360;

// ════════ 1. arms from one point ════════
/** `turn`: the arms open; `m1` … `m4`: each angle and its size; `all`: what they make together; `dial`: the degrees around; `v`: the first angle is another one */
export type RayLook = { turn?: number; m1?: number; m2?: number; m3?: number; m4?: number; all?: number; dial?: number; v?: number };
/** the angles one after another; `total`: 90, 180 or 360 when they fill it; `t`: what is written in them, if not their size */
export type OnRays = { parts: readonly number[]; total?: 90 | 180 | 360; t?: readonly (string | undefined)[] };
export function RaysFig({ e, s, w, h, onTurn }: { e: OnRays; s: RayLook; w: number; h: number; onTurn?: (a: number) => void }): ReactElement {
  const { total = 0 } = e, first = s.v ?? e.parts[0], parts = [first, ...(e.parts.length === 2 && s.v !== undefined && total ? [total - s.v] : e.parts.slice(1))], G = useGlide({ turn: s.turn ?? 1, m1: s.m1 ?? 0, m2: s.m2 ?? 0, m3: s.m3 ?? 0, m4: s.m4 ?? 0, all: s.all ?? 0, dial: s.dial ?? 0, ...Object.fromEntries(parts.map((p, i) => [`a${i}`, p / 180])) }, onTurn && s.v !== undefined ? 260 : 1300) as Record<string, number>;
  const f = fsOf(h), round = total === 360, L = round ? Math.min(h * 0.46, w * 0.42) : total === 90 ? Math.min(h * 0.74, w * 0.6) : Math.min(h * 0.72, w * 0.42), cx = total === 90 ? w / 2 - L * 0.42 : w / 2, cy = round ? h / 2 : h * 0.9, r = L * (parts.length > 2 ? 0.27 : 0.3), t = soft(G.turn), O: [number, number] = [cx, cy];
  const ends = parts.reduce<number[]>((k, _, i) => [...k, k[i] + G[`a${i}`] * 180], [0]), way = (i: number): number => (total && i === parts.length ? ends[i] : ends[i] * t), size = (i: number): string => e.t?.[i] ?? deg(parts[i]), marks = [G.m1, G.m2, G.m3, G.m4], R = L * 0.92, arm = at(cx, cy, L, way(1));
  const g = useGrab(w, onTurn && ((x, y) => { const v = degOf(x, y, cx, cy), top = total || 180; onTurn(cl(Math.round((v > 270 ? 0 : v) / 5) * 5, total ? 5 : 0, total ? top - 5 : top)); }));
  return <Frame w={w} h={h} label={`angles: ${parts.map(deg).join(', ')}`} svg={g.svg}>
    {G.dial > 0.01 && <g opacity={G.dial} data-wand-skip>{Array.from({ length: 19 }, (_, i) => i * 10).map(v => { const [x0, y0] = at(cx, cy, L * (v % 30 ? 0.95 : 0.91), v), [x1, y1] = at(cx, cy, L, v), [tx, ty] = at(cx, cy, L + f * 0.9, v); return <g key={v}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#5b6d82" strokeWidth={v % 30 ? 1.6 : 2.6} strokeLinecap="round" />{v % 30 === 0 && <T x={tx} y={ty + f * 0.3} f={f * 0.78} c="#8fa0b3" t={`${v}`} />}</g>; })}</g>}
    {total > 0 && !round && G.all > 0.01 && (() => { const [x0, y0] = at(cx, cy, R, 0), k = total * soft(G.all), [x1, y1] = at(cx, cy, R, Math.max(k, 0.5)), [tx, ty] = at(cx, cy, R + f * (total === 90 ? 1.5 : 0.9), [0, -22, 22, -38, 38].map(z => total / 2 + z).find(z => ends.every((v, i) => (i === parts.length || !i) || Math.abs(v - z) > 13)) ?? total / 2); return <g><path d={`M${x0} ${y0} A${R} ${R} 0 0 0 ${x1} ${y1}`} fill="none" stroke={Z_C} strokeWidth={2.6} strokeDasharray="7 6" strokeLinecap="round" /><T x={tx} y={ty + f * 0.3} f={f * 1.1} c={Z_C} t={deg(total)} o={cl(G.all * 4 - 3)} /></g>; })()}
    {parts.map((_, i) => <Wedge key={i} x={cx} y={cy} from={way(i)} to={way(i + 1)} r={r * (1 + (parts.length > 2 ? 0 : i * 0.12))} c={CS[i]} t={size(i)} f={f} o={marks[i]} room={total && e.t?.[i] ? L : 0} />)}
    <Arm p={O} q={at(cx, cy, L, 0)} />{parts.map((_, i) => (round && i === parts.length - 1 ? null : <Arm key={i} p={O} q={at(cx, cy, L, way(i + 1))} />))}
    {total === 90 && <path d={`M${cx + 13} ${cy} v-13 h-13`} fill="none" stroke={Z_C} strokeWidth={2.4} />}
    <Ball x={cx} y={cy} r={5.5} c={LINE} />{onTurn && G.turn > 0.6 && <Knob x={arm[0]} y={arm[1]} g={g} />}
  </Frame>;
}

// ════════ 2. two lines that cross ════════
/** `m1` … `m4`: the four angles, from the right, against the clock; `spin`: the first one turns half way around, onto the one across; `spin2`: the second one too; `v`: another angle; `half`: the straight angle over the first line */
export type CrossLook = { m1?: number; m2?: number; m3?: number; m4?: number; spin?: number; spin2?: number; half?: number; v?: number };
export type OnCross = { a: number; t?: readonly (string | undefined)[] };
export function CrossFig({ e, s, w, h, onTurn }: { e: OnCross; s: CrossLook; w: number; h: number; onTurn?: (a: number) => void }): ReactElement {
  const a = s.v ?? e.a, G = useGlide({ m1: s.m1 ?? 0, m2: s.m2 ?? 0, m3: s.m3 ?? 0, m4: s.m4 ?? 0, spin: s.spin ?? 0, spin2: s.spin2 ?? 0, half: s.half ?? 0, a: a / 180 }, onTurn && s.v !== undefined ? 260 : 1300);
  const f = fsOf(h), cx = w / 2, cy = h / 2, L = Math.min(w * 0.42, h * 0.86), k = G.a * 180, l2 = Math.min(L, (h / 2 - 11) / Math.max(0.1, Math.sin(k * RAD))), r = h * 0.15, size = (i: number): string => e.t?.[i] ?? deg(i % 2 ? 180 - a : a), from = [0, k, 180, 180 + k], to = [k, 180, 180 + k, 360], c = [LO_C, HI_C, LO_C, HI_C], end = at(cx, cy, l2, k);
  const g = useGrab(w, onTurn && ((x, y) => { const v = degOf(x, y, cx, cy); onTurn(cl(Math.round((v > 270 ? 0 : v) / 5) * 5, 20, 160)); }));
  const spun = (i: number, q: number): ReactElement | null => (q > 0.01 && q < 0.995 ? <Wedge x={cx} y={cy} from={from[i] + 180 * soft(q)} to={to[i] + 180 * soft(q)} r={r * 1.12} c={c[i]} f={f} /> : null);
  return <Frame w={w} h={h} label={`two lines cross at ${deg(a)}`} svg={g.svg}>
    {[G.m1, G.m2, Math.max(G.m3, cl(G.spin * 12 - 11)), Math.max(G.m4, cl(G.spin2 * 12 - 11))].map((o, i) => <Wedge key={i} x={cx} y={cy} from={from[i]} to={to[i]} r={r * (i % 2 ? 0.86 : 1)} c={c[i]} t={size(i)} f={f} o={o} />)}{spun(0, G.spin)}{spun(1, G.spin2)}
    {G.half > 0.01 && (() => { const R = h * 0.4, [x1, y1] = at(cx, cy, R, Math.max(1, 180 * soft(G.half))); return <g><path d={`M${cx + R} ${cy} A${R} ${R} 0 0 0 ${x1} ${y1}`} fill="none" stroke={Z_C} strokeWidth={2.6} strokeDasharray="7 6" strokeLinecap="round" /><T x={cx + (k > 90 ? 1 : -1) * R * 0.74} y={cy - R * 0.84} f={f * 1.1} c={Z_C} t="180°" a={k > 90 ? 'start' : 'end'} o={cl(G.half * 4 - 3)} /></g>; })()}
    <Arm p={[cx - L, cy]} q={[cx + L, cy]} /><Arm p={at(cx, cy, l2, k + 180)} q={end} /><Ball x={cx} y={cy} r={5.5} c={LINE} />{onTurn && <Knob x={end[0]} y={end[1]} g={g} />}
  </Frame>;
}

// ════════ 3. three sides: do they close? ════════
/** `on`: the first side lies there; `two`: the two others are fastened at its ends; `swing`: they fall towards each other until they meet, or lie flat; `lab`: how long; `ok`: what comes of it; `v`: the last side is another one */
export type SideLook = { on?: number; two?: number; swing?: number; lab?: number; ok?: number; v?: number };
export type Sides = { a: number; b: number; c: number };
export const closes = ({ a, b, c }: Sides): boolean => a + b > c && a + c > b && b + c > a;
const angleOf = (p: number, q: number, r: number): number => Math.acos(cl((p * p + q * q - r * r) / (2 * p * q), -1, 1)) / RAD;
export function SidesFig({ e, s, w, h, names: ns }: { e: Sides; s: SideLook; w: number; h: number; names?: readonly string[] }): ReactElement {
  const { a, b } = e, v = s.v ?? e.c, G = useGlide({ on: s.on ?? 0, two: s.two ?? 0, swing: s.swing ?? 0, lab: s.lab ?? 0, ok: s.ok ?? 0, c: v / 12 }, 1400), c = G.c * 12, f = fsOf(h), u = Math.min((w * 0.46) / (a / 2 + b), (h * 0.6) / Math.min(b, 7)), y = h * 0.72, xl = w / 2 - (a * u) / 2, xr = w / 2 + (a * u) / 2, A = angleOf(a, b, c), B = angleOf(a, c, b), lift = (z: number, len: number): number => Math.max(z, Math.min(z + 38, Math.asin(cl((h * 0.64) / (len * u))) / RAD)), k = soft(G.swing), Al = mixN(lift(A, b), A, k), Bl = mixN(lift(B, c), B, k), P = at(xl, y, b * u, Al), Q = at(xr, y, c * u, 180 - Bl), whole = closes({ a, b, c: v }), gap = Math.hypot(P[0] - Q[0], P[1] - Q[1]), up = A < 1 || A > 179 ? 5 : 0, done = cl(G.ok);
  const lab = (p: readonly [number, number], q: readonly [number, number], n: number, side: number): ReactElement => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, m = f * 0.95; return <T x={(p[0] + q[0]) / 2 + (dy / d) * m * side} y={(p[1] + q[1]) / 2 - (dx / d) * m * side + f * 0.36} f={f} c={CS[n]} t={ns?.[n] ?? `${[a, b, v][n]}`} o={G.lab} />; };
  const arc = (x: number, len: number, z: number, d: number): ReactElement => <path d={Array.from({ length: 13 }, (_, i) => { const [px, py] = at(x, y, len * u, d > 0 ? z - 12 + i * 2 : 180 - z + 12 - i * 2); return `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`; }).join('')} fill="none" stroke="#6b7d92" strokeWidth={2} strokeDasharray="4 5" opacity={G.two * (1 - done * 0.4)} />;
  return <Frame w={w} h={h} label={`sides ${a}, ${b} and ${v}`}>
    {G.two > 0.01 && G.swing > 0.05 && whole && <>{arc(xl, b, A, 1)}{arc(xr, c, B, -1)}</>}
    {whole && done > 0.01 && <path d={`M${xl} ${y} L${xr} ${y} L${P[0]} ${P[1]}Z`} fill={OK_C} opacity={0.18 * done} />}
    <g opacity={G.on}><Arm p={[xl, y]} q={[xr, y]} c={LO_C} w={5} />{lab([xl, y], [xr, y], 0, -1)}</g>
    <g opacity={G.two}><Arm p={[xl, y - up]} q={[P[0], P[1] - up]} c={HI_C} w={5} /><Arm p={[xr, y - up]} q={[Q[0], Q[1] - up]} c={D_C} w={5} />{lab([xl, y - up], [P[0], P[1] - up], 1, 1)}{lab([Q[0], Q[1] - up], [xr, y - up], 2, 1)}<Ball x={xl} y={y} r={5.5} c={LINE} /><Ball x={xr} y={y} r={5.5} c={LINE} /></g>
    {!whole && done > 0.01 && G.swing > 0.98 && gap > 3 && <g opacity={done}><path d={`M${P[0]} ${y + f * 1.6} v7 H${Q[0]} v-7`} fill="none" stroke="#ef9a9a" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" /><T x={(P[0] + Q[0]) / 2} y={y + f * 2.45 + 11} f={f * 0.95} c="#ef9a9a" t="a gap" /></g>}
  </Frame>;
}

// ════════ 4. two parallels and the line across ════════
/** `across`: the third line is there; `m1` … `m4`: the angles at the upper crossing, `m5` … `m8`: at the lower one (from the right, against the clock); `slide`: the upper ones slide down the line, onto the lower ones; `zig`: the Z; `v`: another angle; `half`: the straight angle at the lower one */
export type ParaLook = { across?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number; m7?: number; m8?: number; slide?: number; zig?: number; v?: number };
export type OnPara = { a: number; t?: Partial<Record<number, string>>; /** the lower line leans: not parallel */ lean?: number };
export function ParaFig({ e, s, w, h, onTurn }: { e: OnPara; s: ParaLook; w: number; h: number; onTurn?: (a: number) => void }): ReactElement {
  const a = s.v ?? e.a, lean = e.lean ?? 0, G = useGlide({ across: s.across ?? 1, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => [`m${i}`, (s as Record<string, number | undefined>)[`m${i}`] ?? 0])), slide: s.slide ?? 0, zig: s.zig ?? 0, a: a / 180 }, onTurn && s.v !== undefined ? 260 : 1300) as Record<string, number>;
  const f = fsOf(h), cx = w / 2, cy = h / 2, k = G.a * 180, dy = h * 0.225, L = w * 0.42, off = dy / Math.tan(k * RAD), up: [number, number] = [cx + off, cy - dy], low: [number, number] = [cx - off, cy + dy], reach = (h / 2 - 11) / Math.sin(k * RAD), end = at(cx, cy, reach, k), r = h * 0.105, sizes = [k, 180 - k, k, 180 - k], c = [LO_C, HI_C, LO_C, HI_C], from = [0, k, 180, 180 + k], q = soft(G.slide), G2: [number, number] = [mixN(up[0], low[0], q), mixN(up[1], low[1], q)];
  const g = useGrab(w, onTurn && ((x, y) => { const v = degOf(x, y, cx, cy); onTurn(cl(Math.round((v > 270 ? 0 : v) / 5) * 5, 40, 140)); })), arrow = (x: number, y: number): ReactElement => <path d={`M${x - 5} ${y - 6} l7 6 l-7 6`} fill="none" stroke={LINE} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />;
  const text = (i: number): string => e.t?.[i] ?? deg(i % 2 ? a : 180 - a), l0 = at(low[0], low[1], L + off, lean), l1 = at(low[0], low[1], -(L - off), lean);
  return <Frame w={w} h={h} label={`two ${lean ? 'lines' : 'parallel lines'} and a line across, ${deg(a)}`} svg={g.svg}>
    {[1, 2, 3, 4].map(i => <Wedge key={i} x={up[0]} y={up[1]} from={from[i - 1]} to={from[i - 1] + sizes[i - 1]} r={r} c={c[i - 1]} t={text(i)} f={f * 0.94} o={G[`m${i}`]} />)}
    {[1, 2, 3, 4].map(i => { const l = lean * (i === 1 || i === 3 ? 1 : 0), l2 = lean * (i === 2 || i === 4 ? 1 : 0); return <Wedge key={`l${i}`} x={low[0]} y={low[1]} from={from[i - 1] + l} to={from[i - 1] + sizes[i - 1] + l2} r={r} c={c[i - 1]} t={text(i + 4)} f={f * 0.94} o={G[`m${i + 4}`]} />; })}
    {G.slide > 0.01 && G.slide < 0.995 && [1, 2, 3, 4].map(i => (G[`m${i}`] > 0.5 ? <Wedge key={`s${i}`} x={G2[0]} y={G2[1]} from={from[i - 1]} to={from[i - 1] + sizes[i - 1]} r={r * 1.1} c={c[i - 1]} f={f} /> : null))}
    <Arm p={[cx - L, up[1]]} q={[cx + L, up[1]]} /><Arm p={l1} q={l0} />{!lean && <>{arrow(cx - L * 0.86, up[1])}{arrow(cx - L * 0.86, low[1])}</>}
    <g opacity={G.across}><Arm p={at(cx, cy, reach, k + 180)} q={end} />{G.zig > 0.01 && <path d={`M${cx - L * 0.8} ${up[1]} L${up[0]} ${up[1]} L${low[0]} ${low[1]} L${cx + L * 0.8} ${low[1]}`} fill="none" stroke={Z_C} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - soft(G.zig)} opacity={0.85} />}<Ball x={up[0]} y={up[1]} r={5.5} c={LINE} /><Ball x={low[0]} y={low[1]} r={5.5} c={LINE} /></g>
    {onTurn && G.across > 0.6 && <Knob x={end[0]} y={end[1]} g={g} />}
  </Frame>;
}

// ════════ 5. a triangle ════════
/** `a`, `b`, `c`: the corner on the left, on the right, on top; `par`: the parallel through the top; `fly`: the two lower corners turn over, up to the top one; `all`: together, straight; `ext`: the lower side goes on, `x1`: the angle outside; `par2`: a parallel to the left side, `fly2`: the two far corners move into the angle outside; `v`, `u`: other corners */
export type TriLook = { a?: number; b?: number; c?: number; par?: number; fly?: number; all?: number; ext?: number; x1?: number; par2?: number; fly2?: number; v?: number; u?: number };
export type OnTri = { A: number; B: number; t?: readonly (string | undefined)[] };
/** how wide a triangle's lower side is in a room: a flat one is wider */
const baseOf = (h: number, A: number, B: number, most: number): number => { const ta = Math.tan(A * RAD), tb = Math.tan(B * RAD), k = 1 / (1 / ta + 1 / tb); return Math.min(most, (h * 0.7) / Math.max(k, 0.2)); };
export function TriFig({ e, s, w, h, onTop }: { e: OnTri; s: TriLook; w: number; h: number; onTop?: (A: number, B: number) => void }): ReactElement {
  const A = s.v ?? e.A, B = s.u ?? e.B, C = 180 - A - B, G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, c: s.c ?? 0, par: s.par ?? 0, fly: s.fly ?? 0, all: s.all ?? 0, ext: s.ext ?? 0, x1: s.x1 ?? 0, par2: s.par2 ?? 0, fly2: s.fly2 ?? 0, A: A / 180, B: B / 180 }, onTop && s.v !== undefined ? 200 : 1300);
  const f = fsOf(h), base = baseOf(h, e.A, e.B, s.ext !== undefined ? w * 0.48 : w * 0.6), x0 = w / 2 - base * (s.ext !== undefined ? 0.66 : 0.5), y0 = h * 0.86, a = G.A * 180, b = G.B * 180, c = 180 - a - b, side = (base * Math.sin(b * RAD)) / Math.sin(c * RAD), L: [number, number] = [x0, y0], R: [number, number] = [x0 + base, y0], P = at(x0, y0, side, a), r = h * 0.12, rt = h * 0.12, fl = soft(G.fly), fl2 = soft(G.fly2), t = (i: number): string => e.t?.[i] ?? deg([A, B, C, 180 - B][i]);
  const g = useGrab(w, onTop && ((x, y) => { const px = cl(x, x0 - base * 0.3, x0 + base * 1.3), py = cl(y, h * 0.1, y0 - base * 0.24), na = Math.round(degOf(px, py, x0, y0)), nb = Math.round(180 - degOf(px, py, x0 + base, y0)); if (na >= 15 && nb >= 15 && na + nb <= 160) onTop(na, nb); }));
  /** a corner turned half way around the middle of a side, `q` of the way (`d`: 1 against the clock, −1 with it): where it stands, how far it has turned */
  const over = (p: readonly [number, number], z: readonly [number, number], q: number, d: number): [number, number, number] => { const mx = (p[0] + z[0]) / 2, my = (p[1] + z[1]) / 2, th = -180 * q * d * RAD, dx = p[0] - mx, dy = p[1] - my; return [mx + dx * Math.cos(th) - dy * Math.sin(th), my + dx * Math.sin(th) + dy * Math.cos(th), 180 * q * d]; };
  const fa = over(L, P, fl, -1), fb = over(R, P, fl, 1), fc = over(P, R, fl2, -1), wide = w * 0.44;
  return <Frame w={w} h={h} label={`a triangle: ${A}°, ${B}°, ${C}°`} svg={g.svg}>
    <path d={`M${L} L${R} L${P}Z`} fill="#22303f" opacity={0.55} />
    <Arm p={[Math.max(8, P[0] - wide), P[1]]} q={[Math.min(w - 8, P[0] + wide), P[1]]} dash o={G.par} c={Z_C} w={2.8} /><Arm p={R} q={[Math.min(w - 8, R[0] + base * 0.62), y0]} o={G.ext} />{G.par2 > 0.01 && <Arm p={R} q={at(R[0], R[1], Math.min(side, base * 0.75), a)} dash o={G.par2} c={Z_C} w={2.8} />}
    <Wedge x={R[0]} y={R[1]} from={0} to={180 - b} r={r * 1.25} c={OK_C} t={G.par2 > 0.4 && t(3) === '?' ? '' : t(3)} f={f} o={G.x1 * (1 - G.fly2)} />
    <Wedge x={L[0]} y={L[1]} from={0} to={a} r={r} c={LO_C} t={t(0)} f={f} o={G.a} /><Wedge x={R[0]} y={R[1]} from={180 - b} to={180} r={r} c={HI_C} t={t(1)} f={f} o={G.b} /><Wedge x={P[0]} y={P[1]} from={180 + a} to={360 - b} r={rt} c={D_C} t={t(2)} f={f} o={G.c} />
    {G.fly > 0.01 && <><Wedge x={fa[0]} y={fa[1]} from={fa[2] + 360} to={fa[2] + 360 + a} r={rt} c={LO_C} t={fl > 0.97 ? t(0) : ''} f={f} /><Wedge x={fb[0]} y={fb[1]} from={180 - b + fb[2]} to={180 + fb[2]} r={rt} c={HI_C} t={fl > 0.97 ? t(1) : ''} f={f} /></>}
    {G.fly2 > 0.01 && <><Wedge x={mixN(L[0], R[0], fl2)} y={y0} from={0} to={a} r={r} c={LO_C} t={fl2 > 0.97 ? t(0) : ''} f={f} /><Wedge x={fc[0]} y={fc[1]} from={180 + a + fc[2]} to={360 - b + fc[2]} r={rt} c={D_C} t={fl2 > 0.97 ? t(2) : ''} f={f} /></>}
    <Arm p={L} q={R} /><Arm p={L} q={P} /><Arm p={R} q={P} />
    {G.all > 0.01 && (() => { const R2 = h * 0.36, k = 180 * soft(G.all), [x1, y1] = at(P[0], P[1], R2, 180 + Math.max(1, k)); return <g><path d={`M${P[0] - R2} ${P[1]} A${R2} ${R2} 0 0 0 ${x1} ${y1}`} fill="none" stroke={Z_C} strokeWidth={2.6} strokeDasharray="7 6" strokeLinecap="round" /><T x={P[0] + R2 + 8} y={P[1] + f * 1.25} f={f * 1.1} c={Z_C} t="180°" a="start" o={cl(G.all * 4 - 3)} /></g>; })()}
    <Ball x={L[0]} y={L[1]} r={5} c={LINE} /><Ball x={R[0]} y={R[1]} r={5} c={LINE} />{onTop ? <Knob x={P[0]} y={P[1]} g={g} /> : <Ball x={P[0]} y={P[1]} r={5} c={LINE} />}
  </Frame>;
}

// ════════ 6. two triangles of one shape ════════
/** `two`: the greater one is there too; `a`, `b`, `c`: the corners of the small one, `a2`, `b2`, `c2`: of the great one; `over`: the small one moves into the corner of the great one, `grow`: it grows until it covers it */
export type SameLook = { two?: number; a?: number; b?: number; c?: number; a2?: number; b2?: number; c2?: number; over?: number; grow?: number };
export type Pair = { A: number; B: number; k: number; /** the second one's corners, if they are others */ A2?: number; B2?: number; t?: readonly (string | undefined)[]; t2?: readonly (string | undefined)[] };
export function SameFig({ e, s, w, h }: { e: Pair; s: SameLook; w: number; h: number }): ReactElement {
  const { A, B, k, A2 = A, B2 = B } = e, G = useGlide({ two: s.two ?? 1, a: s.a ?? 0, b: s.b ?? 0, c: s.c ?? 0, a2: s.a2 ?? 0, b2: s.b2 ?? 0, c2: s.c2 ?? 0, over: s.over ?? 0, grow: s.grow ?? 0 }, 1300), f = fsOf(h), big = baseOf(h, A2, B2, w * 0.45), small = big / k, gap = w * 0.11, x1 = (w - big - small - gap) / 2, y0 = h * 0.86, x2 = x1 + small + gap, r = h * 0.1;
  const tri = (x: number, b0: number, a: number, b: number, o: number, c: string, fill: number): ReactElement => { const P = at(x, y0, (b0 * Math.sin(b * RAD)) / Math.sin((a + b) * RAD), a); return <path d={`M${x} ${y0} L${x + b0} ${y0} L${P[0]} ${P[1]}Z`} fill={c} fillOpacity={fill} stroke={c} strokeWidth={3.8} strokeLinejoin="round" opacity={o} />; };
  const corners = (x: number, b0: number, a: number, b: number, o: readonly number[], t: readonly (string | undefined)[] | undefined, rr: number): ReactElement => { const P = at(x, y0, (b0 * Math.sin(b * RAD)) / Math.sin((a + b) * RAD), a), ff = f; if (rr < r) return <>{/* the small one: no room inside, so the sizes stand around it */}<Wedge x={x} y={y0} from={0} to={a} r={rr} c={LO_C} f={f} o={o[0]} /><Wedge x={x + b0} y={y0} from={180 - b} to={180} r={rr} c={HI_C} f={f} o={o[1]} /><Wedge x={P[0]} y={P[1]} from={180 + a} to={360 - b} r={rr} c={D_C} f={f} o={o[2]} /><T x={x - 4} y={y0 + 5 + f * 0.86} f={f} c={LO_C} t={t?.[0] ?? deg(a)} o={o[0]} /><T x={x + b0 + 4} y={y0 + 5 + f * 0.86} f={f} c={HI_C} t={t?.[1] ?? deg(b)} o={o[1]} /><T x={P[0]} y={P[1] - 8} f={f} c={D_C} t={t?.[2] ?? deg(180 - a - b)} o={o[2]} /></>; return <><Wedge x={x} y={y0} from={0} to={a} r={rr} c={LO_C} t={t?.[0] ?? deg(a)} f={ff} o={o[0]} /><Wedge x={x + b0} y={y0} from={180 - b} to={180} r={rr} c={HI_C} t={t?.[1] ?? deg(b)} f={ff} o={o[1]} /><Wedge x={P[0]} y={P[1]} from={180 + a} to={360 - b} r={rr} c={D_C} t={t?.[2] ?? deg(180 - a - b)} f={ff} o={o[2]} /></>; };
  return <Frame w={w} h={h} label={`two triangles: ${A}°, ${B}° and ${A2}°, ${B2}°`}>
    {tri(x2, big, A2, B2, G.two, LINE, 0.06)}{corners(x2, big, A2, B2, [G.a2, G.b2, G.c2], e.t2, r)}{tri(x1, small, A, B, 1, LINE, 0.06)}{corners(x1, small, A, B, [G.a, G.b, G.c], e.t, Math.min(r * 0.8, small * 0.28))}
    {G.over > 0.01 && tri(mixN(x1, x2, soft(G.over)), small * mixN(1, k, soft(G.grow)), A, B, 1, OK_C, 0.22)}
  </Frame>;
}
