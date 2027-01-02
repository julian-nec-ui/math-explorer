"use client";

// (it. 1224, Julian: the American plan, step 2; "exactly by the principles we talked about") Number Line (6.NS.5–7) and Coordinate Plane (6.NS.8, 6.G.3), grade 6: the line
// through zero, heights over and under the sea, the plane with its four quarters. Below zero is blue, above zero is warm, zero is gold: the same in the picture, in the
// sentence and in the lines. Every number of a picture's state glides to its place (useGlide). Used by the boards, the lessons and the tests
import { useEffect, useRef, type PointerEvent as Ptr, type ReactElement, type ReactNode } from 'react';
import { BIG } from '../../testing/picFit';
import { fracNodes } from '../../math/inlineFrac';
import { useGlide } from '../grade7/tiGeo';
import { T } from './bxGeo';

/** the subjects'; below zero, above zero, zero, the answer, a distance */
export const NL_C = '#dba9b8', PL_C = '#b3a7e6', LO_C = '#8cc8ee', HI_C = '#eba474', Z_C = '#efcf85', OK_C = '#8fcfa6', D_C = '#c9b2ea', INK = '#dbe4ee', DIM = '#64748b';
const SERIF = "Georgia, 'Times New Roman', serif", MARK: Record<string, string> = { '[': LO_C, '<': HI_C, '{': Z_C, '~': D_C, '^': OK_C };
/** 2.4 as it is written: 2 2/5 (halves, quarters, fifths, eighths) */
const mix = (v: number): string => { const q = Math.floor(v + 1e-9), r = v - q; if (r < 1e-6) return `${q}`; const d = [2, 4, 5, 8].find(k => Math.abs(r * k - Math.round(r * k)) < 1e-6) ?? 100; return `${q ? `${q} ` : ''}${Math.round(r * d)}/${d}`; };
/** −3, 2 1/2 */
export const sg = (v: number): string => (v < 0 ? `−${mix(-v)}` : mix(v));
export const dec = (v: number): string => (v < 0 ? `−${-v}` : `${v}`);
/** as it is said: negative 3 */
export const say = (v: number): string => (v < 0 ? `negative ${-v}` : `${v}`);
export const pt = ([x, y]: Pt): string => `(${sg(x)}, ${sg(y)})`;
export const sayPt = ([x, y]: Pt): string => `${say(x)}, ${say(y)}`;
/** a number in the colour of its side, for NlEl */
export const mk = (v: number, t = sg(v)): string => (v < 0 ? `[${t}]` : v > 0 ? `<${t}>` : `{${t}}`);
/** (it. 1256: a < with a space after it is « less than », not a colour: −4 < −1 < 6 was written −4 −1 < <6) words in the colours of the picture: [below zero], <above zero>, {zero}, ~a distance~, ^the answer^ */
export const NlEl = ({ t, raw = false }: { t: string; raw?: boolean }): ReactElement => <span className="whitespace-nowrap font-bold" style={{ fontFamily: SERIF, fontStyle: 'italic' }}>{t.split(/(\[[^\]]+\]|<(?! )[^>]+>|\{[^}]+\}|~[^~]+~|\^[^^]+\^)/).map((p, i) => (i % 2 ? <span key={i} style={{ color: MARK[p[0]] }}>{raw ? p.slice(1, -1) : fracNodes(p.slice(1, -1))}</span> : <span key={i}>{raw ? p : fracNodes(p)}</span>))}</span>;

// ——— drawing ———
export const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), soft = (v: number): number => { const t = cl(v); return t * t * (3 - 2 * t); }, mixN = (a: number, b: number, t: number): number => a + (b - a) * t;
export const fsOf = (h: number): number => cl(h * 0.078, 14, 22), colOf = (v: number): string => (v < -1e-6 ? LO_C : v > 1e-6 ? HI_C : Z_C);
export const dark = (c: string, k: number): string => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k)).join(' ')})`;
export const Frame = ({ w, h, label, children, svg }: { w: number; h: number; label: string; children: ReactNode; svg?: Record<string, unknown> }): ReactElement => <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block mx-auto overflow-visible" role="img" aria-label={label} {...svg}>{children}</svg>;
export const Ball = ({ x, y, r, c, o = 1 }: { x: number; y: number; r: number; c: string; o?: number }): ReactElement | null => (o > 0.01 ? <g opacity={o}><circle cx={x} cy={y} r={r} fill={dark(c, 0.9)} stroke="#0d1218" strokeWidth={2} /><circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#ffffff" opacity={0.45} /></g> : null);
/** a bracket over or under a stretch, how long it is in its middle */
const Span = ({ x0, x1, y, c, t, f, o = 1, up = true, w }: { x0: number; x1: number; y: number; c: string; t: string; f: number; o?: number; up?: boolean; w: number }): ReactElement | null => { if (o < 0.01 || Math.abs(x1 - x0) < 1) return null; const d = up ? 7 : -7, a = Math.min(x0, x1), b = Math.max(x0, x1), half = t.length * f * 0.32; return <g opacity={o}><path d={`M${a + 1.5} ${y + d} V${y} H${b - 1.5} V${y + d}`} fill="none" stroke={c} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" /><T x={cl((a + b) / 2, half, w - half)} y={up ? y - 7 : y + 5 + f * 0.86} f={f} c={c} t={t} /></g>; };
/** a lesson's or a question's room */
export const nlRoom = (): { w: number; h: number } => (BIG() ? { w: 470, h: 250 } : { w: 330, h: 215 });

// ════════ 1. the line through zero ════════
/** `on`, `bon`: the first, the second number is there (0 … 1); `hop`: it goes there from zero, step by step; `d`, `bd`: how far from zero; `flip`: its opposite, over zero; `cut`: the parts between two whole numbers; `more`: the arrow to the greater ones; `sum`: how far apart; `v`, `bv`: another number; `q`: the number is not said; `con`: a third number is there */
export type LineLook = { on?: number; hop?: number; d?: number; bon?: number; bhop?: number; bd?: number; flip?: number; cut?: number; more?: number; sum?: number; v?: number; bv?: number; q?: number; con?: number };
export type OnAxis = { lo: number; hi: number; a: number; b?: number; /** a third number, there with `con` */ c?: number; /** in how many parts a step is cut */ parts?: number };
export function AxisFig({ e, s, w, h }: { e: OnAxis; s: LineLook; w: number; h: number }): ReactElement {
  const a = s.v ?? e.a, b = s.bv ?? e.b ?? 0, { lo, hi } = e, span = hi - lo, G = useGlide({ on: s.on ?? 0, hop: s.hop ?? 0, d: s.d ?? 0, bon: s.bon ?? 0, bhop: s.bhop ?? 0, bd: s.bd ?? 0, flip: s.flip ?? 0, cut: s.cut ?? 0, more: s.more ?? 0, sum: s.sum ?? 0, con: s.con ?? 0, a: a / span, b: b / span }, 1300);
  const f = fsOf(h), pad = 20, u = (w - 2 * pad) / span, X = (v: number): number => pad + (v - lo) * u, y = h * (s.sum !== undefined || e.b !== undefined ? 0.66 : 0.62), r = cl(u * 0.36, 7, 9.5), every = u < (Math.max(-lo, hi) > 9 ? 32 : 21) ? 2 : 1, nf = cl(u * (every > 1 ? 0.8 : 0.62), 11, f), ga = G.a * span, gb = G.b * span, parts = e.parts ?? 1, A = Math.sign(a) * Math.floor(Math.abs(a) + 1e-6), nums = Array.from({ length: span + 1 }, (_, i) => lo + i);
  /** the way from zero, a hop for every step */
  const hops = (v: number, t: number, c: string): ReactElement | null => { const n = Math.ceil(Math.abs(v) - 1e-6), k = Math.sign(v); if (!n || t < 0.01) return null; return <g>{Array.from({ length: n }, (_, i) => { const o = cl(t * n * 1.05 - i), x0 = X(k * i), x1 = X(k * Math.min(i + 1, Math.abs(v))), m = (x0 + x1) / 2, up = Math.min(u * 0.75, h * 0.13) * (Math.abs(x1 - x0) / u); return <path key={i} d={`M${x0} ${y - 5} Q${m} ${y - 5 - up * 2} ${x1} ${y - 5}`} fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - soft(o)} opacity={o > 0.01 ? 1 : 0} />; })}</g>; };
  // (it. 1256) three numbers, two of them a step apart: −4 and −3 were written into one another; the one in the middle stands a row higher
  const three = e.c !== undefined ? [a, b, e.c].sort((m, n) => m - n) : [], wideOf = (v: number): number => sg(v).length * f * 0.68, tight = (m: number, n: number): boolean => X(n) - X(m) < (wideOf(m) + wideOf(n)) / 2 + f * 0.4, higher = three.length && (tight(three[0], three[1]) || tight(three[1], three[2])) ? three[1] : undefined;
  const at = s.hop !== undefined ? mixN(0, ga, soft(G.hop)) : ga, bt = s.bhop !== undefined ? mixN(0, gb, soft(G.bhop)) : gb, tag = (v: number, x: number, o: number): ReactElement => <T x={cl(x, 16, w - 16)} y={y - r - 9 - (v === higher ? f * 1.25 : 0) - (G.hop > 0.05 || G.bhop > 0.05 ? Math.min(u * 0.75, h * 0.13) + 4 : Number.isInteger(v) ? 0 : 9)} f={f * 1.12} c={colOf(v)} t={s.q ? '?' : sg(v)} o={o} />, top = y - r - f * 2.5 - Math.min(u * 0.75, h * 0.13) * 0.9, fx = mixN(X(ga), X(-ga), soft(G.flip)), fy = y - Math.sin(Math.PI * soft(G.flip)) * Math.min(Math.abs(ga) * u, h * 0.42);
  return <Frame w={w} h={h} label={`the number line from ${dec(lo)} to ${dec(hi)}`}>
    <line x1={X(0)} x2={6} y1={y} y2={y} stroke={dark(LO_C, 0.85)} strokeWidth={4} strokeLinecap="round" /><line x1={X(0)} x2={w - 6} y1={y} y2={y} stroke={dark(HI_C, 0.85)} strokeWidth={4} strokeLinecap="round" />
    <path d={`M13 ${y - 6} L5 ${y} L13 ${y + 6}`} fill="none" stroke={dark(LO_C, 0.85)} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /><path d={`M${w - 13} ${y - 6} L${w - 5} ${y} L${w - 13} ${y + 6}`} fill="none" stroke={dark(HI_C, 0.85)} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    {G.cut > 0.01 && parts > 1 && <g opacity={G.cut}><rect x={Math.min(X(A), X(A + Math.sign(a || 1)))} y={y - 15} width={u} height={30} rx={5} fill={Z_C} opacity={0.16} />{Array.from({ length: parts - 1 }, (_, i) => { const x = X(A + (Math.sign(a || 1) * (i + 1)) / parts); return <line key={i} x1={x} x2={x} y1={y - 9 * soft(G.cut * 1.6 - (0.6 * i) / parts)} y2={y + 9 * soft(G.cut * 1.6 - (0.6 * i) / parts)} stroke={Z_C} strokeWidth={2.4} strokeLinecap="round" />; })}</g>}
    {/* (the wand does not stop at the numbers of an axis: it looks for the ones we talk about) */}
    {nums.map(v => <g key={v} data-wand-skip><line x1={X(v)} x2={X(v)} y1={y - (v ? 7 : 11)} y2={y + (v ? 7 : 11)} stroke={v ? '#c3cfdc' : Z_C} strokeWidth={v ? 2 : 3.6} strokeLinecap="round" />{(v % every === 0 || v === 0) && <T x={X(v)} y={y + 14 + nf} f={v ? nf : nf * 1.12} c={v ? (v < 0 ? LO_C : HI_C) : Z_C} t={dec(v)} />}</g>)}
    {hops(ga, G.hop, colOf(a))}{e.b !== undefined && hops(gb, G.bhop, colOf(b))}
    <Span x0={X(0)} x1={X(ga)} y={top} c={D_C} t={sg(Math.abs(a))} f={f} o={G.d} w={w} />{e.b !== undefined && <Span x0={X(0)} x1={X(gb)} y={top} c={D_C} t={sg(Math.abs(b))} f={f} o={G.bd} w={w} />}
    {G.sum > 0.01 && <Span x0={X(ga)} x1={X(gb)} y={y + 24 + nf} c={OK_C} t={`${sg(Math.abs(a - b))} apart`} f={f} o={G.sum} up={false} w={w} />}
    {G.more > 0.01 && <g opacity={G.more}><path d={`M${w * 0.3} ${y + 32 + nf} H${mixN(w * 0.3, w * 0.7, soft(G.more))} m-9 -6 l9 6 l-9 6`} fill="none" stroke={OK_C} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /><T x={w / 2} y={y + 36 + nf + f} f={f} c={OK_C} t="greater and greater" /></g>}
    {G.flip > 0.01 && <path d={`M${X(ga)} ${y - r} A${Math.abs(ga) * u} ${Math.min(Math.abs(ga) * u, h * 0.42)} 0 0 ${ga < 0 ? 1 : 0} ${X(-ga)} ${y - r}`} fill="none" stroke={D_C} strokeWidth={2.4} strokeDasharray="5 6" opacity={0.7 * G.flip} />}
    <Ball x={X(at)} y={y} r={r} c={colOf(a)} o={G.on} />{tag(a, X(at), G.on * (s.hop !== undefined ? cl(G.hop * 5 - 4) : 1))}
    {e.c !== undefined && <><Ball x={X(e.c)} y={y} r={r} c={colOf(e.c)} o={G.con} />{tag(e.c, X(e.c), G.con)}</>}
    {e.b !== undefined && <><Ball x={X(bt)} y={y} r={r} c={colOf(b)} o={G.bon} />{tag(b, X(bt), G.bon * (s.bhop !== undefined ? cl(G.bhop * 5 - 4) : 1))}</>}
    {G.flip > 0.01 && <><Ball x={fx} y={fy} r={r} c={colOf(-a)} /><T x={cl(X(-ga), 16, w - 16)} y={y - r - 9} f={f * 1.12} c={colOf(-a)} t={sg(-a)} o={cl(G.flip * 5 - 4)} /></>}
  </Frame>;
}

// ════════ 2. over and under the sea ════════
/** something at a height: `v` feet over the sea, or under it */
export type AtSea = { v: number; name: string };
/** `a`, `b`: they are there; `da`, `db`: how far from the sea; `sum`: how far apart; `bv`: another depth */
export type SeaLook = { a?: number; b?: number; da?: number; db?: number; sum?: number; av?: number; bv?: number };
export function SeaFig({ a, b, most, s, w, h, unit = 'ft' }: { a: AtSea; b: AtSea; /** the heights go so far, up and down */ most: number; s: SeaLook; w: number; h: number; unit?: string }): ReactElement {
  const av = s.av ?? a.v, bv = s.bv ?? b.v, G = useGlide({ a: s.a ?? 0, b: s.b ?? 0, da: s.da ?? 0, db: s.db ?? 0, sum: s.sum ?? 0, av: av / (2 * most), bv: bv / (2 * most) }, 1300), f = fsOf(h), u = (h - 16) / (2 * most), y0 = h / 2, Y = (v: number): number => y0 - v * u, ax = w * 0.36, step = most > 24 ? 10 : most > 12 ? 5 : 2, ya = Y(G.av * 2 * most), yb = Y(G.bv * 2 * most), marks = Array.from({ length: 2 * Math.floor(most / step) + 1 }, (_, i) => (i - Math.floor(most / step)) * step), xo = ax + w * 0.16, far = 36 + f * 1.15;
  const leg = ({ y, v, x, o, c, t }: { y: number; v: number; x: number; o: number; c: string; t: string }): ReactElement | null => (o < 0.01 || !v ? null : <g opacity={o}><path d={`M${x + 7} ${y0} H${x} V${y} H${x + 7}`} fill="none" stroke={c} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" /><T x={x - 8} y={(y0 + y) / 2 + f * 0.36} f={f} c={c} t={t} a="end" /></g>);
  return <Frame w={w} h={h} label={`${a.name} at ${dec(av)}, ${b.name} at ${dec(bv)} ${unit}`}>
    <rect x={2} y={y0} width={w - 4} height={h / 2 - 2} rx={8} fill={LO_C} opacity={0.13} /><path d={`M2 ${y0} ${Array.from({ length: Math.floor((w - 4) / 24) }, (_, i) => `q6 ${i % 2 ? 4 : -4} 12 0 t12 0`).join(' ')}`} fill="none" stroke={Z_C} strokeWidth={2.4} opacity={0.85} />
    <line x1={ax} x2={ax} y1={y0} y2={8} stroke={dark(HI_C, 0.85)} strokeWidth={3.6} strokeLinecap="round" /><line x1={ax} x2={ax} y1={y0} y2={h - 8} stroke={dark(LO_C, 0.85)} strokeWidth={3.6} strokeLinecap="round" />
    {marks.map(v => <g key={v} data-wand-skip><line x1={ax - 5} x2={ax + 5} y1={Y(v)} y2={Y(v)} stroke={v ? '#c3cfdc' : Z_C} strokeWidth={v ? 2 : 3.4} strokeLinecap="round" /><T x={ax + 11} y={Y(v) + f * 0.32} f={f * 0.82} c={v ? (v < 0 ? LO_C : HI_C) : Z_C} t={dec(v)} a="start" /></g>)}
    {([[ya, av, a.name, G.a], [yb, bv, b.name, G.b]] as const).map(([y, v, name, o], i) => <g key={i}><line x1={marks.some(m => Math.abs(Y(m) - y) < f * 0.6) ? ax + 14 + dec(v).length * f * 0.5 : ax} x2={xo - 9} y1={y} y2={y} stroke={colOf(v)} strokeWidth={2} strokeDasharray="4 5" opacity={0.7 * o} /><Ball x={xo} y={y} r={9} c={colOf(v)} o={o} /><T x={xo + 17} y={y + f * 0.36} f={f} c={colOf(v)} t={`${name}: ${dec(v)}`} a="start" o={o} /></g>)}
    {leg({ y: ya, v: av, x: ax - 20, o: G.da, c: D_C, t: `${Math.abs(av)}` })}{leg({ y: yb, v: bv, x: ax - 20, o: G.db, c: D_C, t: `${Math.abs(bv)}` })}
    {G.sum > 0.01 && <g opacity={G.sum}><path d={`M${ax - far + 7} ${ya} H${ax - far} V${yb} H${ax - far + 7}`} fill="none" stroke={OK_C} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" /><T x={ax - far - 8} y={(ya + yb) / 2 + f * 0.36} f={f * 1.1} c={OK_C} t={`${Math.abs(av - bv)}`} a="end" /></g>}
  </Frame>;
}

// ════════ 3. the plane ════════
export type Pt = readonly [number, number];
/** `p`: the point is there; `wx`, `wy`: the way to it, along and then up or down; `lab`: its two numbers; `q`: the four quarters with their signs, `q1`: only its own; `mx`, `my`: its mirror image over the x-axis, over the y-axis, `mb`: over both; `n`: so many corners; `side`: the sides, `len`: how long, `ar`: what is inside; `d`: how far apart two points are, `d0`: from the axis to each; `x`, `y`: the point is somewhere else; `hide`: the last corner is not known */
export type PlaneLook = { p?: number; wx?: number; wy?: number; lab?: number; q?: number; q1?: number; mx?: number; my?: number; mb?: number; n?: number; side?: number; len?: number; ar?: number; d?: number; d0?: number; x?: number; y?: number; hide?: number };
export type OnPlane = { pts: readonly Pt[]; /** how far the axes go */ X?: number; Y?: number; names?: readonly string[] };
export const quadOf = ([x, y]: Pt): number => (x === 0 || y === 0 ? 0 : x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
export const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const QC = ['#efcf85', '#8fcfa6', '#c9b2ea', '#8cc8ee', '#eba474'];
export function PlaneFig({ e, s, w, h, onPoint }: { e: OnPlane; s: PlaneLook; w: number; h: number; /** the child moves the point itself */ onPoint?: (p: Pt) => void }): ReactElement {
  const MX = e.X ?? 7, MY = e.Y ?? 5, first: Pt = [s.x ?? e.pts[0][0], s.y ?? e.pts[0][1]], G = useGlide({ p: s.p ?? 0, wx: s.wx ?? 0, wy: s.wy ?? 0, lab: s.lab ?? 0, q: s.q ?? 0, q1: s.q1 ?? 0, mx: s.mx ?? 0, my: s.my ?? 0, mb: s.mb ?? 0, side: s.side ?? 0, len: s.len ?? 0, ar: s.ar ?? 0, d: s.d ?? 0, d0: s.d0 ?? 0, x: first[0] / 20, y: first[1] / 20, n: (s.n ?? 0) / 4, hide: s.hide ?? 0 }, onPoint && s.x !== undefined ? 260 : 1300);
  const u = Math.min((w - 12) / (2 * MX + 1), (h - 6) / (2 * MY + 1)), ox = w / 2, oy = h / 2, X = (v: number): number => ox + v * u, Y = (v: number): number => oy - v * u, f = cl(fsOf(h), 13, 20), every = u < 15 ? 2 : 1, nf = every > 1 ? cl(u * 0.95, 10.5, 12.5) : cl(u * 0.56, 10.5, 15), gx = G.x * 20, gy = G.y * 20, r = cl(u * 0.3, 6, 10), xe = (MX + 0.5) * u, ye = (MY + 0.5) * u, walk = s.wx !== undefined || s.wy !== undefined, own = quadOf(first), poly = e.pts.length > 2, svg = useRef<SVGSVGElement>(null), held = useRef(false);
  const put = (ev: Ptr<SVGElement>): void => { const b = svg.current?.getBoundingClientRect(); if (!b || !onPoint) return; const k = w / b.width; onPoint([cl(Math.round(((ev.clientX - b.left) * k - ox) / u), -MX, MX), cl(Math.round((oy - (ev.clientY - b.top) * k) / u), -MY, MY)]); };
  /** a finger on the point moves the point, not the page (touch-action is not read inside a drawing); beside it the page scrolls as ever */
  const moves = !!onPoint; useEffect(() => { const el = svg.current; if (!el || !moves) return; const stay = (ev: TouchEvent): void => { if ((ev.target as Element).hasAttribute('data-drag')) ev.preventDefault(); }; el.addEventListener('touchstart', stay, { passive: false }); return () => el.removeEventListener('touchstart', stay); }, [moves]);
  const drop = (): void => { setTimeout(() => { held.current = false; }, 0); };
  /** a name beside its point, away from the axes, always inside */
  const tag = ({ x, y, t, c = '#ffffff', o = 1, side = 0 }: { x: number; y: number; t: string; c?: string; o?: number; /** 1: over it, −1: under it */ side?: number }): ReactElement => { const W = t.length * f * 0.52, up = side ? side > 0 : y >= 0, X0 = X(x), cx = x >= 0 ? Math.max(X0, ox + 7 + W / 2) : Math.min(X0, ox - 10 - nf * 1.1 - W / 2); return <T x={cl(cx, W / 2 + 3, w - W / 2 - 3)} y={Y(y) + (up ? -r - 6 : r + 4 + f * 0.86)} f={f} c={c} t={t} o={o} />; };
  /** a length's place, off the numbers of the axes */
  const offY = (x: number): number => (x > ox - 30 && x < ox + 14 ? ox + 16 : x), offX = (y: number): number => (y > oy - 6 && y < oy + nf + 14 ? oy - 13 : y);
  const wxAt = walk ? soft(G.wx) * gx : gx, wyAt = walk ? soft(G.wy) * gy : gy, corners = Math.round(G.n * 4 * 10) / 10, img = (x: number, y: number, t: number, key: string, fx: boolean): ReactElement | null => { if (t < 0.01) return null; const k = soft(t), px = fx ? gx : gx * (1 - 2 * k), py = fx ? gy * (1 - 2 * k) : gy; return <g key={key}><line x1={X(gx)} y1={Y(gy)} x2={X(px)} y2={Y(py)} stroke={D_C} strokeWidth={2.4} strokeDasharray="5 5" opacity={0.8} /><Ball x={X(px)} y={Y(py)} r={r} c={D_C} />{tag({ x, y, t: pt([x, y]), c: D_C, o: cl(t * 5 - 4) })}</g>; };
  const [p0, p1] = [first, e.pts[1] ?? first], flat = p0[1] === p1[1], under = p0[1] >= 0 || (p0[1] > -3 && Math.max(p0[0], p1[0]) > 2), dist = Math.abs(p0[0] - p1[0]) + Math.abs(p0[1] - p1[1]), dx = X(p0[0]), dy = Y(p0[1]);
  return <Frame w={w} h={h} label={`the coordinate plane${s.p ? `, a point at ${pt(first)}` : ''}`} svg={{ ref: svg, ...(onPoint ? { onClick: (ev: Ptr<SVGElement>) => { if (!held.current) put(ev); }, style: { cursor: 'pointer' } } : {}) }}>
    <rect x={ox - xe} y={oy - ye} width={2 * xe} height={2 * ye} rx={7} fill="#101821" stroke="#2c3b4d" strokeWidth={1.5} />
    {[1, 2, 3, 4].map(q => { const l = q === 1 || q === 4, t = q < 3, o = 0.17 * Math.max(G.q, q === own ? G.q1 : 0); return o > 0.002 ? <g key={q}><rect x={l ? ox : ox - xe} y={t ? oy - ye : oy} width={xe} height={ye} fill={QC[q]} opacity={o} /><T x={X((l ? 1 : -1) * MX * 0.62)} y={Y((t ? 1 : -1) * MY * 0.88) + f * 0.36} f={f} c={QC[q]} t={`${ROMAN[q]}  (${l ? '+' : '−'}, ${t ? '+' : '−'})`} o={G.q} /></g> : null; })}
    {Array.from({ length: 2 * MX + 1 }, (_, i) => i - MX).map(v => (v ? <line key={`v${v}`} x1={X(v)} x2={X(v)} y1={oy - ye + 2} y2={oy + ye - 2} stroke="#33455a" strokeWidth={1} /> : null))}{Array.from({ length: 2 * MY + 1 }, (_, i) => i - MY).map(v => (v ? <line key={`h${v}`} x1={ox - xe + 2} x2={ox + xe - 2} y1={Y(v)} y2={Y(v)} stroke="#33455a" strokeWidth={1} /> : null))}
    {poly && G.ar > 0.01 && <path d={`M${e.pts.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}Z`} fill={OK_C} opacity={0.32 * G.ar} />}
    <line x1={ox - xe + 3} x2={ox + xe - 3} y1={oy} y2={oy} stroke="#aebccb" strokeWidth={2.6} strokeLinecap="round" /><line x1={ox} x2={ox} y1={oy - ye + 3} y2={oy + ye - 3} stroke="#aebccb" strokeWidth={2.6} strokeLinecap="round" />
    <T x={ox + xe - 7} y={oy - 7} f={nf * 1.15} c={INK} t="x" /><T x={ox + 11} y={oy - ye + nf + 2} f={nf * 1.15} c={INK} t="y" />
    {walk && G.wx > 0.01 && <line x1={ox} x2={X(wxAt)} y1={oy} y2={oy} stroke={colOf(gx)} strokeWidth={5} strokeLinecap="round" />}{walk && G.wy > 0.01 && <line x1={X(gx)} x2={X(gx)} y1={oy} y2={Y(wyAt)} stroke={colOf(gy)} strokeWidth={5} strokeLinecap="round" />}
    {!poly && e.pts[1] && G.d > 0.01 && <g opacity={cl(G.d * 3)}><line x1={dx} y1={dy} x2={mixN(dx, X(p1[0]), soft(G.d))} y2={mixN(dy, Y(p1[1]), soft(G.d))} stroke={OK_C} strokeWidth={5} strokeLinecap="round" />{G.d0 < 0.5 && (flat ? <T x={offY((dx + X(p1[0])) / 2)} y={dy + (under ? 9 + f * 0.8 : -9)} f={f * 1.1} c={OK_C} t={`${dist}`} o={cl(G.d * 4 - 3)} /> : <T x={dx + (p0[0] >= 0 ? 11 : -11)} y={offX((dy + Y(p1[1])) / 2) + f * 0.36} f={f * 1.1} c={OK_C} t={`${dist}`} a={p0[0] >= 0 ? 'start' : 'end'} o={cl(G.d * 4 - 3)} />)}</g>}
    {!poly && e.pts[1] && G.d0 > 0.01 && [p0, p1].map((p, i) => (flat ? <g key={i} opacity={G.d0}><line x1={ox} x2={X(p[0])} y1={dy} y2={dy} stroke={colOf(p[0])} strokeWidth={5} strokeLinecap="round" /><T x={(ox + X(p[0])) / 2} y={dy + (p0[1] >= 0 ? 9 + f * 0.8 : -9)} f={f} c={colOf(p[0])} t={`${Math.abs(p[0])}`} /></g> : <g key={i} opacity={G.d0}><line x1={dx} x2={dx} y1={oy} y2={Y(p[1])} stroke={colOf(p[1])} strokeWidth={5} strokeLinecap="round" /><T x={dx + (p0[0] >= 0 ? 11 : -11)} y={(oy + Y(p[1])) / 2 + f * 0.36} f={f} c={colOf(p[1])} t={`${Math.abs(p[1])}`} a={p0[0] >= 0 ? 'start' : 'end'} /></g>))}
    {poly && e.pts.map((p, i) => { const q = e.pts[(i + 1) % e.pts.length], n = e.pts.length, o = cl(G.side * n - i), hid = G.hide * (i === n - 1 || i === n - 2 ? 1 : 0); return <line key={`l${i}`} x1={X(p[0])} y1={Y(p[1])} x2={mixN(X(p[0]), X(q[0]), soft(o))} y2={mixN(Y(p[1]), Y(q[1]), soft(o))} stroke={OK_C} strokeWidth={4} strokeLinecap="round" opacity={o > 0.01 ? 1 - hid : 0} />; })}
    <g data-wand-skip>{Array.from({ length: 2 * MX + 1 }, (_, i) => i - MX).map(v => (v && v % every === 0 ? <T key={`x${v}`} x={X(v)} y={oy + 4 + nf} f={nf} c={v < 0 ? LO_C : HI_C} t={dec(v)} /> : null))}{Array.from({ length: 2 * MY + 1 }, (_, i) => i - MY).map(v => (v && v % every === 0 ? <T key={`y${v}`} x={ox - 5} y={Y(v) + nf * 0.36} f={nf} c={v < 0 ? LO_C : HI_C} t={dec(v)} a="end" /> : null))}</g>
    {poly ? <g>{e.pts.map((p, i) => { const q = e.pts[(i + 1) % e.pts.length], n = e.pts.length, L = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]), cx = e.pts.reduce((k, z) => k + z[0], 0) / n, cy = e.pts.reduce((k, z) => k + z[1], 0) / n, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, h0 = p[1] === q[1], str = h0 || p[0] === q[0]; return <g key={`s${i}`}>{str && <T x={h0 ? offY(X(mx)) : X(mx) + (mx > cx ? 12 : -12)} y={h0 ? Y(my) + (my > cy ? -9 : 9 + f * 0.8) : offX(Y(my)) + f * 0.36} f={f} c={OK_C} t={`${L}`} a={h0 ? 'middle' : mx > cx ? 'start' : 'end'} o={G.len} />}</g>; })}
      {e.pts.map((p, i) => { const last = i === e.pts.length - 1, o = cl(corners - i), cy = e.pts.reduce((k, z) => k + z[1], 0) / e.pts.length, lo = last && G.hide > 0.5; return <g key={`p${i}`} opacity={o}>{!lo && <Ball x={X(p[0])} y={Y(p[1])} r={r} c={last && s.hide !== undefined ? D_C : HI_C} />}{!lo && tag({ x: p[0], y: p[1], side: p[1] >= cy ? 1 : -1, t: pt(p), c: last && s.hide !== undefined ? D_C : '#ffffff', o: G.lab * (1 - G.len) })}</g>; })}</g>
      : <g>{G.mx > 0.01 && img(first[0], -first[1], G.mx, 'mx', true)}{G.my > 0.01 && img(-first[0], first[1], G.my, 'my', false)}
        {G.mb > 0.01 && <g opacity={cl(G.mb * 2)}><line x1={X(gx)} y1={Y(-gy)} x2={X(gx * (1 - 2 * soft(G.mb)))} y2={Y(-gy)} stroke={D_C} strokeWidth={2.4} strokeDasharray="5 5" opacity={0.8} /><Ball x={X(gx * (1 - 2 * soft(G.mb)))} y={Y(-gy)} r={r} c={D_C} />{tag({ x: -first[0], y: -first[1], t: pt([-first[0], -first[1]]), c: D_C, o: cl(G.mb * 5 - 4) })}</g>}
        {e.pts[1] && <g opacity={G.p}><Ball x={X(p1[0])} y={Y(p1[1])} r={r} c={HI_C} />{tag({ x: p1[0], y: p1[1], side: flat ? 0 : p1[1] > p0[1] ? 1 : -1, t: e.names?.[1] ?? pt(p1), o: G.lab })}</g>}
        <Ball x={X(walk ? wxAt : gx)} y={Y(walk ? wyAt : gy)} r={onPoint ? r * 1.2 : r} c={e.pts[1] ? HI_C : Z_C} o={G.p} />{tag({ x: first[0], y: first[1], side: e.pts[1] && !flat ? (p0[1] > p1[1] ? 1 : -1) : 0, t: e.names?.[0] ?? pt(first), o: G.lab })}
        {onPoint && G.p > 0.5 && <circle cx={X(gx)} cy={Y(gy)} r={24} fill="transparent" style={{ cursor: 'grab' }} data-drag onPointerDown={ev => { held.current = true; ev.currentTarget.setPointerCapture(ev.pointerId); }} onPointerMove={ev => { if (held.current && ev.currentTarget.hasPointerCapture(ev.pointerId)) put(ev); }} onPointerUp={drop} onPointerCancel={drop} />}</g>}
  </Frame>;
}
