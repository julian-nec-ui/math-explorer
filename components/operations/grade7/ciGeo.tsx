"use client";

// (it. 1219, Julian: the American plan, step 1; "nice colours that go together, not loud") Circles, grade 7 (7.G.4): the radius and the diameter, what π is (a wheel that
// rolls once), how far it is around, what is inside (slices in a row), back from the edge to the radius, parts of a circle. The numbers of a seed, the pictures: each is
// drawn at the size it is seen, and every number of its state glides to its place (useGlide). Used by the board, the lessons and the test
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { Rng } from '../../testing/model/probModel';
import { BIG } from '../../testing/picFit';
import { num } from '../grade8/ivGeo';
import { useGlide } from './tiGeo';

/** the subject's; the radius, the diameter, the edge, what is inside, "a bit more" */
export const CI_C = '#e9a97c', R_C = '#8cc8ee', D_C = '#efcf85', E_C = '#eba474', A_C = '#8fcfb3', M_C = '#e79bb0', INK = '#dbe4ee', DIM = '#64748b';
export const PI = 3.14;
export const r2 = (v: number): number => Math.round(v * 100) / 100;
export const n2 = (v: number): string => num(r2(v));
export const aroundOf = (d: number): number => r2(PI * d);
export const insideOf = (r: number): number => r2(PI * r * r);
const SERIF = "Georgia, 'Times New Roman', serif", SANS = 'Inter, system-ui, sans-serif', LET: Record<string, string> = { r: R_C, d: D_C, C: E_C, A: A_C, 'π': '#cdb8f0' };
/** a formula: its letters in the colours of the picture */
export const CiEl = ({ t }: { t: string }): ReactElement => <span className="whitespace-nowrap font-bold italic" style={{ fontFamily: SERIF }}>{t.split(/([rdCAπ])/).map((p, i) => (LET[p] ? <span key={i} style={{ color: LET[p] }}>{p}</span> : p))}</span>;

// ——— the numbers ———
export type Circle = { r: number };
export const makeCircle = (g: Rng, lo: number, hi: number): Circle => ({ r: g.int(lo, hi) });

// ——— drawing ———
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const T = ({ x, y, f, c = INK, children, a = 'middle', o = 1, it = false }: { x: number; y: number; f: number; c?: string; children: ReactNode; a?: 'start' | 'middle' | 'end'; o?: number; it?: boolean }): ReactElement | null => (o > 0.01 ? <text x={x} y={y} textAnchor={a} fontSize={f} fontWeight={800} fontStyle={it ? 'italic' : undefined} fontFamily={it ? SERIF : SANS} fill={c} opacity={o} style={{ paintOrder: 'stroke', stroke: '#0d1218', strokeWidth: 4, strokeLinejoin: 'round' } as CSSProperties}>{children}</text> : null);
const Frame = ({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }): ReactElement => <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block mx-auto overflow-visible" role="img" aria-label={label}>{children}</svg>;
const fsOf = (h: number): number => cl(h * 0.082, 14, 24);
const P = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
/** an arc from `a`, `sw` degrees on (below 0: the other way) */
const arc = (cx: number, cy: number, r: number, a: number, sw: number): string => { if (Math.abs(sw) >= 359.9) return `M${P(cx, cy, r, a)} A${r} ${r} 0 1 1 ${P(cx, cy, r, a + 180)} A${r} ${r} 0 1 1 ${P(cx, cy, r, a)}`; return `M${P(cx, cy, r, a)} A${r} ${r} 0 ${Math.abs(sw) > 180 ? 1 : 0} ${sw > 0 ? 1 : 0} ${P(cx, cy, r, a + sw)}`; };
const Dot = ({ x, y, r = 5, c = INK }: { x: number; y: number; r?: number; c?: string }): ReactElement => <circle cx={x} cy={y} r={r} fill={c} stroke="#0d1218" strokeWidth={1.5} />;
/** a span under (or over) something, with its name */
const Span = ({ x0, x1, y, c, t, f, o = 1, up = false }: { x0: number; x1: number; y: number; c: string; t?: string; f: number; o?: number; up?: boolean }): ReactElement | null => (o > 0.01 ? <g opacity={o}><path d={`M${x0 + 1.5} ${y} v${up ? -7 : 7} H${x1 - 1.5} v${up ? 7 : -7}`} fill="none" stroke={c} strokeWidth={2.4} strokeLinejoin="round" />{t && <T x={(x0 + x1) / 2} y={up ? y - 14 : y + 11 + f * 0.86} f={f} c={c}>{t}</T>}</g> : null);

/** the compass: the radius goes around once and draws the circle; then the diameter. `r`: how long it is */
export type PartsLook = { tr?: number; di?: number; r?: number };
export function PartsFig({ e, s, w, h, most = 5 }: { e: Circle; s: PartsLook; w: number; h: number; most?: number }): ReactElement {
  const G = useGlide({ tr: s.tr ?? 0, di: s.di ?? 0, r: s.r ?? e.r }, 1600), f = fsOf(h), u = Math.min(h - 14, w - 30) / (2 * most + 0.6), R = G.r * u, cx = w / 2, cy = h / 2, a = -360 * G.tr, [x, y] = P(cx, cy, R, a), r = s.r ?? e.r, mid = P(cx, cy, R * 0.55, a);
  return (
    <Frame w={w} h={h} label={`a circle, its radius ${r}${s.di ? `, its diameter ${2 * r}` : ''}`}>
      <circle cx={cx} cy={cy} r={R} fill={A_C} opacity={0.1 * G.tr} />
      {G.tr > 0.002 && <path d={arc(cx, cy, R, 0, a)} fill="none" stroke={E_C} strokeWidth={5} strokeLinecap="round" />}
      {G.di > 0.002 && <line x1={cx} y1={cy} x2={cx - R * G.di} y2={cy} stroke={D_C} strokeWidth={5} strokeLinecap="round" />}
      <line x1={cx} y1={cy} x2={x} y2={y} stroke={G.di > 0.5 ? D_C : R_C} strokeWidth={5} strokeLinecap="round" />
      <Dot x={cx} y={cy} r={6} />{G.tr < 0.999 && <Dot x={x} y={y} r={6.5} c={E_C} />}
      <T x={mid[0] - (R < 56 ? 4 * G.tr : 0)} y={mid[1] - 11} f={f} c={R_C}>r = {num(r)}</T>
      <T x={cx} y={cy + f * 1.45} f={f} c={D_C} o={cl(G.di * 2 - 1)}>d = {num(2 * r)}</T>
    </Frame>
  );
}

/** a wheel rolls once; its painted edge stays on the ground: 3 diameters, and a bit */
export type RollLook = { roll?: number; d?: number };
export function RollFig({ s, d, w, h, most = 4 }: { s: RollLook; d: number; w: number; h: number; most?: number }): ReactElement {
  const dd = s.d ?? d, G = useGlide({ roll: s.roll ?? 0, d: dd }, 3000), f = fsOf(h), D = Math.min((w - 16) / (Math.PI + 1), h * 0.47), q = (D * G.d) / most, R = q / 2, x0 = (w - Math.PI * q) / 2, y = h * 0.65, cx = x0 + G.roll * Math.PI * q, cy = y - R, turn = 360 * G.roll, gone = G.roll * Math.PI, left = 360 - turn;
  return (
    <Frame w={w} h={h} label={G.roll > 0.99 ? 'the wheel rolled once: 3 diameters and a bit more' : 'a wheel, its edge painted'}>
      <line x1={6} x2={w - 6} y1={y + 3} y2={y + 3} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={x0} x2={cx} y1={y + 1} y2={y + 1} stroke={E_C} strokeWidth={6} strokeLinecap="round" opacity={G.roll > 0.004 ? 1 : 0} />
      <circle cx={cx} cy={cy} r={R} fill="#1d2833" stroke="#64748b" strokeWidth={3} />
      <g transform={`rotate(${turn} ${cx} ${cy})`}>{[0, 60, 120].map(a => { const [x1, y1] = P(cx, cy, R - 5, a + 90), [x2, y2] = P(cx, cy, R - 5, a + 270); return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke={a ? '#475569' : D_C} strokeWidth={a ? 2 : 4} strokeLinecap="round" />; })}</g>
      {left > 0.5 && <path d={arc(cx, cy, R, 90, -left)} fill="none" stroke={E_C} strokeWidth={6} strokeLinecap="round" />}
      <Dot x={cx} y={cy} r={4.5} />
      <T x={cx} y={cy - R - 10} f={f} c={D_C} o={1}>d = {num(dd)}</T>
      {[0, 1, 2].map(i => <Span key={i} x0={x0 + i * q} x1={x0 + (i + 1) * q} y={y + 13} c={D_C} t="d" f={f} o={cl((gone - i - 0.9) * 10)} />)}
      <Span x0={x0 + 3 * q} x1={x0 + Math.PI * q} y={y + 13} c={M_C} f={f} o={cl((gone - 3.05) * 12)} />
      <T x={Math.min(w - 4, x0 + Math.PI * q + 6)} y={y + 24 + f * 0.86} f={f * 0.86} c={M_C} o={cl((gone - 3.05) * 12)} a="end">a bit</T>
    </Frame>
  );
}

/** the edge opens until it is a straight line (`t` 1), or bends back; `di`: measured with diameters; `ar`: what is inside; `half`: the radius is shown, not the diameter */
export type EdgeLook = { t?: number; di?: number; ar?: number; ra?: number; /** the circle is not known yet */ hid?: number };
export function EdgeFig({ d, s, w, h, big = false }: { /** it stays a circle: as big as there is room */ big?: boolean; d: number; s: EdgeLook; w: number; h: number }): ReactElement {
  const G = useGlide({ t: s.t ?? 0, di: s.di ?? 0, ar: s.ar ?? 0, ra: s.ra ?? 0, hid: s.hid ?? 0 }, 1800), f = fsOf(h), R = big ? Math.min(w - 40, h - 18) / 2 : Math.min((w - 20) / (2 * Math.PI), (h - f * 3.3 - 30) / 2), cx = w / 2, yb = big ? h / 2 + R : f * 0.9 + 2 * R, k = (1 - G.t) / R, L = Math.PI * R, shut = G.t < 0.004;
  const pts = Array.from({ length: 97 }, (_, i) => { const q = -L + (2 * L * i) / 96; return k < 1e-5 ? [cx + q, yb] : [cx + Math.sin(k * q) / k, yb - (1 - Math.cos(k * q)) / k]; }), D = 2 * R, x0 = cx - L, seen = 1 - G.t, rad = G.ra, di = G.di * cl(G.t * 6 - 5);
  return (
    <Frame w={w} h={h} label={G.t > 0.9 ? `the edge as a line, ${n2(PI * d)} long` : `a circle, its diameter ${num(d)}`}>
      <circle cx={cx} cy={yb - R} r={R} fill={A_C} opacity={0.08 * (1 - G.hid) + 0.34 * G.ar} />
      <g opacity={1 - G.hid}>
      <circle cx={cx} cy={yb - R} r={R} fill="none" stroke={DIM} strokeWidth={2} strokeDasharray="5 6" opacity={shut ? 0 : 0.8} />
      <line x1={cx - R * (1 - rad)} x2={cx + R} y1={yb - R} y2={yb - R} stroke={rad > 0.5 ? R_C : D_C} strokeWidth={4.5} strokeLinecap="round" opacity={0.4 + 0.6 * Math.max(seen, di)} />
      <Dot x={cx} y={yb - R} r={5} />
      <T x={rad > 0.5 && R > f * 3.6 ? cx + R / 2 : cx} y={yb - R - 10} f={f} c={rad > 0.5 ? R_C : D_C}>{rad > 0.5 ? `r = ${num(d / 2)}` : `d = ${num(d)}`}</T>
      </g>
      <path d={`M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${shut ? 'Z' : ''}`} fill="none" stroke={E_C} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <T x={cx} y={yb + (di > 0.4 ? 22 + f * 2.15 : f * 1.35)} f={f} c={E_C} o={Math.max(cl(G.t * 3 - 2), 0)}>C = {n2(PI * d)}</T>
      {[0, 1, 2].map(i => <Span key={i} x0={x0 + i * D} x1={x0 + (i + 1) * D} y={yb + 9} c={D_C} t="d" f={f * 0.92} o={cl(di * 4 - i)} />)}
      <Span x0={x0 + 3 * D} x1={x0 + Math.PI * D} y={yb + 9} c={M_C} f={f} o={cl(di * 4 - 3)} />
    </Frame>
  );
}

/** cut into `n` slices (`sl`), and they stand in a row, one up, one down (`m`); `box`: how long, how high */
export type SliceLook = { n?: number; sl?: number; m?: number; box?: number };
export function SliceFig({ e, s, w, h, nums = true }: { e: Circle; s: SliceLook; w: number; h: number; /** its numbers, not only the letters */ nums?: boolean }): ReactElement {
  const n = s.n ?? 8, G = useGlide({ sl: s.sl ?? 0, m: s.m ?? 0, box: s.box ?? 0 }, 2200), f = fsOf(h), R = Math.min((w - 70) / Math.PI, (h - 10) / 2, h * 0.46), cx = w / 2, cy = h / 2, W = Math.PI * R, st = 360 / n, half = (st / 2) * (Math.PI / 180), ex = R * Math.cos(half), ey = R * Math.sin(half);
  return (
    <Frame w={w} h={h} label={G.m > 0.9 ? `${n} slices in a row: almost a rectangle` : `a circle, its radius ${e.r}`}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={DIM} strokeWidth={2} strokeDasharray="5 6" opacity={0.7 * cl(G.m * 3) * (1 - G.box)} />
      {Array.from({ length: n }, (_, i) => {
        const p = cl(G.m * 1.5 - (0.5 * i) / n), q = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, down = i % 2 === 0, a0 = -90 + (i + 0.5) * st, a1 = down ? 90 : -90, turn = ((((a1 - a0) % 360) + 540) % 360) - 180, X = cx + q * (-W / 2 + ((i + 0.5) * W) / n), Y = cy + q * (down ? -ex / 2 : ex / 2) - Math.sin(Math.PI * q) * R * 0.1;
        return <path key={i} d={`M0 0 L${ex} ${-ey} A${R} ${R} 0 0 1 ${ex} ${ey} Z`} transform={`translate(${X} ${Y}) rotate(${a0 + turn * q})`} fill={down ? A_C : '#5d9fb8'} fillOpacity={0.85} stroke="#0d1218" strokeWidth={G.sl > 0.02 ? 1.6 * G.sl : 0} strokeLinejoin="round" />;
      })}
      {G.m < 0.02 && <circle cx={cx} cy={cy} r={R} fill="none" stroke={E_C} strokeWidth={5} />}
      {G.m < 0.05 && <g><line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={R_C} strokeWidth={5} strokeLinecap="round" /><Dot x={cx} y={cy} /><T x={cx + R / 2} y={cy - 10} f={f} c={R_C}>r = {num(e.r)}</T></g>}
      {G.box > 0.01 && <g opacity={G.box}>
        <path d={`M${cx - W / 2} ${cy + ex / 2 + 3} H${cx + W / 2}`} stroke={E_C} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${cx - W / 2 - 9} ${cy - ex / 2} V${cy + ex / 2}`} stroke={R_C} strokeWidth={5} strokeLinecap="round" />
        <T x={cx - W / 2 - 17} y={cy + f * 0.35} f={f} c={R_C} a="end">r</T>
        <T x={cx} y={cy + ex / 2 + f * 1.45} f={f} c={E_C}>half of the edge: {nums ? n2(PI * e.r) : 'π · r'}</T>
      </g>}
    </Frame>
  );
}

/** a part of a circle, `q` quarters of it; `e`: its curved edge walked, `st`: its straight sides, `ar`: what is inside */
export type PartLook = { q?: number; e?: number; st?: number; ar?: number };
export const QUARTERS = ['', 'a quarter', 'half', 'three quarters', 'the whole circle'];
export function PartFig({ e, s, w, h }: { e: Circle; s: PartLook; w: number; h: number }): ReactElement {
  const want = s.q ?? 4, G = useGlide({ q: want, e: s.e ?? 0, st: s.st ?? 0, ar: s.ar ?? 0 }, 1100), f = fsOf(h), R = Math.min((w - 30) / 2, (h - f * 2.3) / 2), cx = w / 2, cy = 6 + R, sw = 90 * G.q, whole = G.q > 3.98, [ax, ay] = P(cx, cy, R, 180), [bx, by] = P(cx, cy, R, 180 + sw), wedge = whole ? arc(cx, cy, R, 180, 360) : `M${cx} ${cy} L${ax} ${ay} A${R} ${R} 0 ${sw > 180 ? 1 : 0} 1 ${bx} ${by} Z`;
  const curve = r2((PI * 2 * e.r * want) / 4), str = want === 4 ? 0 : 2 * e.r;
  return (
    <Frame w={w} h={h} label={`${QUARTERS[want]} of a circle, its radius ${e.r}`}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={DIM} strokeWidth={2} strokeDasharray="5 6" opacity={0.8} />
      <path d={wedge} fill={A_C} fillOpacity={0.14 + 0.36 * G.ar} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {G.e > 0.004 && <path d={arc(cx, cy, R, 180, sw * G.e)} fill="none" stroke={E_C} strokeWidth={7} strokeLinecap="round" />}
      {G.st > 0.004 && !whole && <path d={`M${cx} ${cy} L${cx + (ax - cx) * G.st} ${cy + (ay - cy) * G.st} M${cx} ${cy} L${cx + (bx - cx) * G.st} ${cy + (by - cy) * G.st}`} stroke={R_C} strokeWidth={7} strokeLinecap="round" />}
      {!whole && <Dot x={cx} y={cy} />}
      <T x={cx - R / 2} y={cy - 11} f={f} c={R_C}>r = {num(e.r)}</T>
      {whole && <><line x1={cx - R} y1={cy} x2={cx} y2={cy} stroke={R_C} strokeWidth={5} strokeLinecap="round" /><Dot x={cx} y={cy} /></>}
      <T x={cx - (str ? 8 : 0)} y={h - f * 0.25} f={f} c={E_C} o={G.e} a={str ? 'end' : 'middle'}>curve {n2(curve)}</T>
      {str > 0 && <T x={cx + 8} y={h - f * 0.25} f={f} c={R_C} o={G.st} a="start">straight {num(str)}</T>}
    </Frame>
  );
}

/** a ring, or a square with a circle cut out of it: `gone`: the inner circle is out */
export type HoleLook = { gone?: number };
export function HoleFig({ R: big, r: small, sq = false, s, w, h }: { R: number; r: number; /** the outside is a square, its side 2R */ sq?: boolean; s: HoleLook; w: number; h: number }): ReactElement {
  const G = useGlide({ gone: s.gone ?? 0 }, 1300), f = fsOf(h), B = Math.min(w - 60, h - (sq ? f * 1.7 : f * 2.1)) / 2, u = B / big, q = small * u, cx = w / 2, cy = sq ? 5 + B : (h - f * 0.7) / 2, id = `ci-hole-${sq ? 's' : 'r'}`;
  return (
    <Frame w={w} h={h} label={sq ? `a square, ${2 * big} wide, with a circle in it` : `a ring: a circle of radius ${big} without one of radius ${small}`}>
      <defs><mask id={id}><rect width={w} height={h} fill="#fff" /><circle cx={cx} cy={cy} r={q} fill="#000" opacity={G.gone} /></mask></defs>
      <g mask={`url(#${id})`}>{sq ? <rect x={cx - B} y={cy - B} width={2 * B} height={2 * B} rx={4} fill={A_C} fillOpacity={0.5} /> : <circle cx={cx} cy={cy} r={B} fill={A_C} fillOpacity={0.5} />}</g>
      {sq ? <rect x={cx - B} y={cy - B} width={2 * B} height={2 * B} rx={4} fill="none" stroke={INK} strokeWidth={3} /> : <circle cx={cx} cy={cy} r={B} fill="none" stroke={INK} strokeWidth={3} />}
      <circle cx={cx} cy={cy} r={q} fill="none" stroke={E_C} strokeWidth={4} strokeDasharray={G.gone > 0.5 ? '6 6' : undefined} />
      <line x1={cx} y1={cy} x2={cx + q} y2={cy} stroke={R_C} strokeWidth={4.5} strokeLinecap="round" /><Dot x={cx} y={cy} /><T x={cx + q / 2} y={cy - 9} f={f * 0.92} c={R_C}>{num(small)}</T>
      {!sq && (() => { const [x, y] = P(cx, cy, B, 130), m = P(cx, cy, B + f * 0.62, 130); return <g><line x1={cx} y1={cy} x2={x} y2={y} stroke={D_C} strokeWidth={4.5} strokeLinecap="round" /><Dot x={cx} y={cy} /><T x={m[0]} y={m[1] + f * 0.3} f={f * 0.92} c={D_C}>{num(big)}</T></g>; })()}
      {sq && <T x={cx} y={cy + B + f * 1.15} f={f * 0.92} c={D_C}>{num(2 * big)}</T>}
    </Frame>
  );
}
/** two circles side by side, in their true sizes */
export function TwoFig({ a, b, w, h, on = 1, names }: { a: number; b: number; w: number; h: number; on?: number; names?: readonly [string, string] }): ReactElement {
  const G = useGlide({ on }, 1200), f = fsOf(h), u = Math.min((w - 40) / (2 * (a + b)), (h - f * 1.8) / (2 * Math.max(a, b))), y = (h - f * 1.6) - Math.max(a, b) * u, xa = (w - 24) / 2 - b * u, xb = xa + (a + b) * u + 24;
  return <Frame w={w} h={h} label={`two circles, their radii ${a} and ${b}`}>{([[xa, a, A_C, 1, names?.[0]], [xb, b, '#5d9fb8', G.on, names?.[1]]] as const).map(([x, r, c, o, name], i) => <g key={i} opacity={o}><circle cx={x} cy={y} r={r * u} fill={c} fillOpacity={0.45} stroke={E_C} strokeWidth={4} /><line x1={x} y1={y} x2={x + r * u} y2={y} stroke={R_C} strokeWidth={4.5} strokeLinecap="round" /><Dot x={x} y={y} r={4.5} /><T x={r * u > f * 2.4 ? x + (r * u) / 2 : x} y={y - 9} f={f} c={R_C}>{num(r)}</T>{name && <T x={x} y={h - f * 0.3} f={f * 0.95}>{name}</T>}</g>)}</Frame>;
}
/** a lesson's or a question's room */
export const ciRoom = (): { w: number; h: number } => (BIG() ? { w: 470, h: 250 } : { w: 330, h: 215 });
