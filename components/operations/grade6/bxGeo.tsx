"use client";

// (it. 1220, Julian: the American plan, step 1; "together, if you can") Boxes (grade 6: 6.G.2, 6.G.4) and Prisms (grade 7: 7.G.3, 7.G.6) stand on one small engine: a body
// is its base (a polygon on the floor) and its height; it is filled with cubes, laid down and stood up, opened into its net, unrolled, cut. Every point is a point in
// space, seen by a camera that moves with it; every number of a picture's state glides to its place (useGlide), and the picture always fits its room. Used by the
// boards, the lessons and the tests
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { BIG } from '../../testing/picFit';
import { fracNodes } from '../../math/inlineFrac';
import { num } from '../grade8/ivGeo';
import { useGlide } from '../grade7/tiGeo';

/** the subjects'; how long, how wide, how high, the base, the volume, all the faces, around the base */
export const BX_C = '#9db4ee', PR_C = '#c5a5e4', L_C = '#8cc8ee', W_C = '#8fcfb3', H_C = '#cdb8f0', B_C = '#efcf85', V_C = '#eba474', S_C = '#e79bb0', P_C = '#9fd0a0', INK = '#dbe4ee', DIM = '#64748b';
const SERIF = "Georgia, 'Times New Roman', serif", SANS = 'Inter, system-ui, sans-serif', LET: Record<string, string> = { l: L_C, w: W_C, h: H_C, B: B_C, V: V_C, SA: S_C, P: P_C, a: L_C, s: H_C };
/** a formula: its letters in the colours of the picture, its fractions with their line lying */
export const BxEl = ({ t }: { t: string }): ReactElement => <span className="whitespace-nowrap font-bold italic" style={{ fontFamily: SERIF }}>{!/[=·÷+?]/.test(t) ? t : t.split(/(\bSA\b|\b[lwhBVPas]\b)/).map((p, i) => (LET[p] ? <span key={i} style={{ color: LET[p] }}>{p}</span> : <span key={i}>{fracNodes(p)}</span>))}</span>;
/** 2.5 as it is written: "2 1/2" */
export const mix = (v: number): string => { const e = Math.round(Math.abs(v) * 8), q = Math.floor(e / 8), r = e % 8, g = r % 4 === 0 ? 4 : r % 2 === 0 ? 2 : 1; return r ? `${q ? `${q} ` : ''}${r / g}/${8 / g}` : `${q}`; };
/** … and as it is said */
export const said = (v: number): string => { const q = Math.floor(v + 1e-9), r = Math.round((v - q) * 8), w = ['', 'an eighth', 'a quarter', '3 eighths', 'a half', '5 eighths', '3 quarters', '7 eighths'][r]; return r ? (q ? `${q} and ${w}` : w) : `${q}`; };

// ——— the bodies ———
export type V2 = readonly [number, number]; export type V3 = readonly [number, number, number];
/** `c`: the colour of the two bases, then of each side */
export type Body = { base: V2[]; h: number; /** a pyramid */ apex?: V2; c: string[]; dims: Dim[] };
/** the size of an edge, written beside it */
export type Dim = { a: V3; b: V3; t: string; c: string; /** inside a face: how high a triangle is */ dash?: boolean };
export const R_C = '#eab0a0';
export const boxOf = (l: number, w: number, h: number, t: [string, string, string] = [`l = ${mix(l)}`, `w = ${mix(w)}`, `h = ${mix(h)}`]): Body => ({ base: [[0, 0], [l, 0], [l, w], [0, w]], h, c: [B_C, L_C, W_C, L_C, W_C], dims: ([{ a: [0, 0, 0], b: [l, 0, 0], t: t[0], c: L_C }, { a: [l, 0, 0], b: [l, w, 0], t: t[1], c: W_C }, { a: [0, 0, 0], b: [0, 0, h], t: t[2], c: H_C }] as Dim[]).filter(d => d.t) });
/** a triangle for its base: `a` long, `b` high, its top over `m` of a */
export const triOf = (a: number, b: number, h: number, m = 1, t?: string[]): Body => ({ base: [[0, 0], [a, 0], [a * m, b]], h, c: [B_C, L_C, W_C, R_C], dims: ([{ a: [0, 0, 0], b: [a, 0, 0], t: t?.[0] ?? num(a), c: L_C } as Dim, ...(m === 1 ? [{ a: [a, 0, 0], b: [a, b, 0], t: t?.[1] ?? num(b), c: W_C } as Dim] : [{ a: [a * m, 0, 0], b: [a * m, b, 0], t: t?.[1] ?? num(b), c: '#fff3cf', dash: true } as Dim]), { a: [0, 0, 0], b: [0, 0, h], t: t?.[2] ?? `h = ${num(h)}`, c: H_C }] as Dim[]).filter(d => d.t) });
/** a trapezoid, its longer side in front */
export const trapOf = (a: number, b: number, k: number, h: number): Body => ({ base: [[0, 0], [a, 0], [a, k], [a - b, k]], h, c: [B_C, L_C, W_C, L_C, R_C], dims: [{ a: [0, 0, 0], b: [a, 0, 0], t: num(a), c: L_C }, { a: [a, 0, 0], b: [a, k, 0], t: num(k), c: W_C }, { a: [a - b, k, h], b: [a, k, h], t: num(b), c: L_C }, { a: [0, 0, 0], b: [0, 0, h], t: `h = ${num(h)}`, c: H_C }] });
/** a pyramid on a square, `s` high along its slanted side */
export const pyrOf = (a: number, s: number): Body => ({ base: [[0, 0], [a, 0], [a, a], [0, a]], h: Math.sqrt(s * s - (a * a) / 4), apex: [a / 2, a / 2], c: [B_C, L_C, L_C, L_C, L_C], dims: [{ a: [0, 0, 0], b: [a, 0, 0], t: num(a), c: L_C }, { a: [a, 0, 0], b: [a, a, 0], t: num(a), c: L_C }] });
export const areaOf = (p: readonly V2[]): number => Math.abs(p.reduce((n, q, i) => { const r = p[(i + 1) % p.length]; return n + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2;
const len = (p: readonly V2[], i: number): number => { const a = p[i], b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };

// ——— drawing ———
const RAD = Math.PI / 180, YAW = -33, PIT = 26;
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), soft = (v: number): number => { const t = cl(v); return t * t * (3 - 2 * t); }, mixN = (a: number, b: number, t: number): number => a + (b - a) * t;
type Seen = [x: number, y: number, far: number];
const cam = (yaw = YAW, pitch = PIT) => { const s = Math.sin(yaw * RAD), c = Math.cos(yaw * RAD), S = Math.sin(pitch * RAD), C = Math.cos(pitch * RAD); return (p: V3): Seen => { const X = p[0] * c - p[1] * s, Y = p[0] * s + p[1] * c; return [X, -(p[2] * C + Y * S), Y * C - p[2] * S]; }; };
type Cam = ReturnType<typeof cam>;
/** a face: its corners, its colour */
export type Face = { p: V3[]; c: string; id: number };
const normal = (p: readonly V3[]): V3 => { let n: [number, number, number] = [0, 0, 0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }); const L = Math.hypot(...n) || 1; return [n[0] / L, n[1] / L, n[2] / L]; };
/** the light comes from above, a little from the left; `flat` 1: the same on all */
const lit = (c: string, p: readonly V3[], flat = 0): string => { const n = normal(p), k = mixN(0.64 + 0.36 * Math.abs(n[2]) + 0.17 * Math.abs(n[1]), 0.92, flat), v = [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * Math.min(1, k) * 0.86)); return `rgb(${v.join(' ')})`; };
const mid = (p: readonly V3[]): V3 => [0, 1, 2].map(k => p.reduce((n, q) => n + q[k], 0) / p.length) as unknown as V3;
/** the picture in its room: `pts` all in it, `px`, `py` kept free around them */
const fit = (cm: Cam, pts: readonly V3[], w: number, h: number, px: number, py: number, down = 0) => { const q = pts.map(cm), xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), u = Math.min((w - 2 * px) / Math.max(0.1, x1 - x0), (h - 2 * py - down) / Math.max(0.1, y1 - y0)), ox = w / 2 - (u * (x0 + x1)) / 2, oy = (h - down) / 2 - (u * (y0 + y1)) / 2; return (p: V3): V2 => { const s = cm(p); return [ox + s[0] * u, oy + s[1] * u]; }; };
type At = ReturnType<typeof fit>;
const path = (S: At, p: readonly V3[]): string => `M${p.map(q => S(q).map(v => v.toFixed(1)).join(' ')).join('L')}Z`;
const byFar = (cm: Cam) => (a: Face, b: Face): number => cm(mid(b.p))[2] - cm(mid(a.p))[2];
/** a closed body: only the faces turned to us */
const Faces = ({ f, S, cm, flat = 0, o = 1, line = '#0f151d', lw = 1.6 }: { f: Face[]; S: At; cm: Cam; flat?: number; o?: number; line?: string; lw?: number }): ReactElement => <g opacity={o}>{split(f, cm)[0].sort(byFar(cm)).map((x, i) => <path key={i} d={path(S, x.p)} fill={lit(x.c, x.p, flat)} stroke={line} strokeWidth={lw} strokeLinejoin="round" />)}</g>;
const Glass = ({ f, S, o = 1, back = false }: { f: Face[]; S: At; o?: number; back?: boolean }): ReactElement | null => (o > 0.01 ? <g opacity={o}>{f.map((x, i) => <path key={i} d={path(S, x.p)} fill="#9fb8d6" fillOpacity={back ? 0.07 : 0.05} stroke={back ? '#5b6b80' : '#a9bbd0'} strokeWidth={back ? 1.6 : 2.2} strokeDasharray={back ? '4 5' : undefined} strokeLinejoin="round" />)}</g> : null);
/** the faces turned to us, and the others */
const split = (f: Face[], cm: Cam): [Face[], Face[]] => { const front = f.filter(x => { const n = normal(x.p), k = 0.01 * outward(x, f), c = mid(x.p); return cm([c[0] + n[0] * k, c[1] + n[1] * k, c[2] + n[2] * k])[2] < cm(c)[2] - 1e-7; }); return [front, f.filter(x => !front.includes(x))]; };
const outward = (x: Face, all: Face[]): number => { const n = normal(x.p), c = mid(x.p), m = mid(all.flatMap(y => y.p)); return Math.sign(n[0] * (c[0] - m[0]) + n[1] * (c[1] - m[1]) + n[2] * (c[2] - m[2])) || 1; };

const chr = (c: string): number => (c === ' ' ? 0.27 : /[lI.,1:]/.test(c) ? 0.36 : /[wm=+−]/.test(c) ? 0.76 : 0.61);
const wide = (t: string, f: number): number => t.split(/(\d+\/\d+)/).reduce((n, p) => n + (/\//.test(p) ? 0.56 * f * Math.max(...p.split('/').map(q => q.length)) : [...p].reduce((k, c) => k + chr(c), 0) * f), 0);
/** words in a picture; a fraction in them has its line lying */
export const T = ({ x, y, f, c = INK, t, a = 'middle', o = 1 }: { x: number; y: number; f: number; c?: string; t: string; a?: 'start' | 'middle' | 'end'; o?: number }): ReactElement | null => {
  if (o < 0.01) return null;
  const st = { paintOrder: 'stroke', stroke: '#0d1218', strokeWidth: 4, strokeLinejoin: 'round' } as CSSProperties, own = /^[a-zA-Z]+ = /.test(t), base = { fontWeight: own ? 700 : 800, fontFamily: own ? SERIF : SANS, fontStyle: own ? 'italic' : undefined, fill: c, style: st };
  if (!/\d\/\d/.test(t)) return <text x={x} y={y} textAnchor={a} fontSize={f} opacity={o} {...base}>{t}</text>;
  let at = a === 'middle' ? x - wide(t, f) / 2 : a === 'end' ? x - wide(t, f) : x;
  return <g opacity={o}>{t.split(/(\d+\/\d+)/).filter(Boolean).map((p, i) => {
    const W = wide(p, f), x0 = at; at += W;
    if (!/\//.test(p)) return <text key={i} x={x0} y={y} fontSize={f} xmlSpace="preserve" {...base}>{p}</text>;
    const [n, d] = p.split('/'), g = f * 0.72, m = x0 + W / 2, ym = y - f * 0.34;
    return <g key={i}><text x={m} y={ym - f * 0.13} textAnchor="middle" fontSize={g} {...base}>{n}</text><text x={m} y={ym + g * 0.86} textAnchor="middle" fontSize={g} {...base}>{d}</text><line x1={x0 + 1} x2={x0 + W - 1} y1={ym} y2={ym} stroke={c} strokeWidth={Math.max(1.5, f * 0.09)} /></g>;
  })}</g>;
};
/** a size beside its edge, on the side away from `m` */
const Size = ({ S, d, m, f, o = 1, gap = 7 }: { S: At; d: Dim; m: V2; f: number; o?: number; gap?: number }): ReactElement | null => {
  if (o < 0.01) return null;
  const [x0, y0] = S(d.a), [x1, y1] = S(d.b);
  if (d.dash) return <g opacity={o}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={d.c} strokeWidth={2.4} strokeDasharray="5 5" /><T x={x0 * 0.62 + x1 * 0.38 + 6} y={y0 * 0.62 + y1 * 0.38 + f * 0.36} f={f} c={d.c} t={d.t} a="start" /></g>;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; let nx = (y1 - y0) / L, ny = (x0 - x1) / L; if (nx * (mx - m[0]) + ny * (my - m[1]) < 0) { nx = -nx; ny = -ny; }
  const k = gap + Math.abs(nx) * (wide(d.t, f) / 2) + Math.abs(ny) * f * 0.46;
  return <g opacity={o}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={d.c} strokeWidth={4} strokeLinecap="round" /><T x={mx + nx * k} y={my + ny * k + f * 0.36} f={f} c={d.c} t={d.t} /></g>;
};
const Frame = ({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }): ReactElement => <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block mx-auto overflow-visible" role="img" aria-label={label}>{children}</svg>;
const fsOf = (h: number): number => cl(h * 0.078, 14, 22);
/** a lesson's or a question's room */
export const bxRoom = (): { w: number; h: number } => (BIG() ? { w: 470, h: 250 } : { w: 330, h: 215 });
/** the sizes of a body that lies on its side (its base in front), or stands */
const dimsAt = (b: Body, H: number, lie: number): Dim[] => { const P = lieAt(lie), on = lie > 0.5, e = b.base[1]; return b.dims.filter(d => on || !d.dash).map(d => (d.b[2] > d.a[2] ? (on ? { ...d, a: P([e[0], e[1], 0]), b: P([e[0], e[1], H]) } : { ...d, b: [d.b[0], d.b[1], H] as V3 }) : on ? { ...d, a: P([d.a[0], d.a[1], H]), b: P([d.b[0], d.b[1], H]) } : d.a[2] > 0 ? { ...d, a: [d.a[0], d.a[1], H] as V3, b: [d.b[0], d.b[1], H] as V3 } : d)); };
const roomFor = (dims: Dim[], f: number): number => (dims.length ? Math.max(...dims.map(d => wide(d.t, f))) + 14 : 12);

// ——— a body's faces, in space ———
/** `lie` 1: it lies on its side, its base in front; `up`: moved */
export const facesOf = (b: Body, h = b.h, lie = 0, off: V3 = [0, 0, 0], z0 = 0): Face[] => {
  const s = Math.sin(lie * 90 * RAD), c = Math.cos(lie * 90 * RAD), at = (p: V3): V3 => [p[0] + off[0], p[1] * c - p[2] * s + off[1], p[1] * s + p[2] * c + off[2]], n = b.base.length;
  if (b.apex) { const top = at([b.apex[0], b.apex[1], h]); return [{ p: b.base.map(q => at([q[0], q[1], z0])), c: b.c[0], id: 0 }, ...b.base.map((q, i) => { const r = b.base[(i + 1) % n]; return { p: [at([q[0], q[1], z0]), at([r[0], r[1], z0]), top], c: b.c[1 + i], id: 1 + i }; })]; }
  return [{ p: b.base.map(q => at([q[0], q[1], z0])), c: b.c[0], id: 0 }, ...b.base.map((q, i) => { const r = b.base[(i + 1) % n]; return { p: [at([q[0], q[1], z0]), at([r[0], r[1], z0]), at([r[0], r[1], h]), at([q[0], q[1], h])], c: b.c[1 + i], id: 1 + i }; }), { p: b.base.map(q => at([q[0], q[1], h])), c: b.c[0], id: n + 1 }];
};
const lieAt = (lie: number) => { const s = Math.sin(lie * 90 * RAD), c = Math.cos(lie * 90 * RAD); return (p: V3): V3 => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
const ptsOf = (f: Face[]): V3[] => f.flatMap(x => x.p);

// ════════ 1. filled with cubes ════════
/** `row`: the first row, `lay`: the rest of the layer, `all`: every layer; `H`: how high it is now. With half cubes: `sm`: the small ones, `bl`: eight of them make a whole one */
export type FillLook = { row?: number; lay?: number; all?: number; H?: number; L?: number; sm?: number; bl?: number };
export type Trio = readonly [l: number, w: number, h: number];
export function FillFig({ e: [l, wd, hi], s, w, h, half = false, names }: { e: Trio; s: FillLook; w: number; h: number; half?: boolean; names?: [string, string, string] }): ReactElement {
  const G = useGlide({ row: s.row ?? 0, lay: s.lay ?? 0, all: s.all ?? 0, H: s.H ?? hi, L: s.L ?? l, sm: s.sm ?? 0, bl: s.bl ?? 0 }, 1500), H = s.H ?? hi, Ln = s.L ?? l, cm = cam(), f = fsOf(h), b = boxOf(G.L, wd, G.H, names ?? [`l = ${mix(Ln)}`, `w = ${mix(wd)}`, `h = ${mix(H)}`]), all = facesOf(b), S = fit(cm, ptsOf(all), w, h, roomFor(b.dims, f), f * 1.7), [front, back] = split(all, cm), m = S([G.L / 2, wd / 2, G.H / 2]);
  /** `u` big cubes, so many of them there */
  const cubes = (u: number, n: number, o: number): ReactElement | null => {
    if (n < 0.02 || o < 0.01) return null;
    const X = Math.floor(Ln / u + 1e-6), Y = Math.floor(wd / u + 1e-6), Z = Math.floor(H / u + 1e-6), idx = (x: number, y: number, z: number): number => z * X * Y + (Y - 1 - y) * X + x, there = (x: number, y: number, z: number): boolean => x >= 0 && y >= 0 && x < X && y < Y && z < Z && n - idx(x, y, z) >= 0.98, out: ReactElement[] = [];
    for (let z = 0; z < Z; z++) for (let y = Y - 1; y >= 0; y--) for (let x = 0; x < X; x++) {
      const k = cl(n - idx(x, y, z)); if (k <= 0) continue;
      const drop = (1 - soft(k)) * u * 1.4, x0 = x * u, y0 = y * u, z0 = z * u + drop, x1 = x0 + u, y1 = y0 + u, z1 = z0 + u, one = u < 1 && G.bl > 0.02 && x < 2 && y < 2 && z >= Z - 2, col = one ? B_C : z % 2 ? W_C : L_C, fc: V3[][] = [];
      if (!there(x, y + 0, z + 1)) fc.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
      if (!there(x, y - 1, z)) fc.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
      if (!there(x + 1, y, z)) fc.push([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]);
      out.push(<g key={`${x},${y},${z}`} opacity={k}>{fc.map((p, i) => <path key={i} d={path(S, p)} fill={lit(col, p)} stroke="#0f151d" strokeWidth={1.3} strokeLinejoin="round" />)}</g>);
    }
    return <g opacity={o}>{out}</g>;
  };
  const X = Math.floor(Ln), Y = Math.floor(wd), N = X * Y * Math.floor(H), n = G.row * X + G.lay * X * (Y - 1) + G.all * (N - X * Y), small = Math.round(8 * Ln * wd * H);
  return <Frame w={w} h={h} label={`a box, ${mix(Ln)} long, ${mix(wd)} wide, ${mix(H)} high`}>
    <Glass f={back} S={S} back />{half ? <>{cubes(1, n, 1 - cl(G.sm * 4))}{cubes(0.5, cl(G.sm * 1.25 - 0.25) * small, 1)}</> : cubes(1, n, 1)}<Glass f={front} S={S} />
    {b.dims.map((d, i) => <Size key={i} S={S} d={d} m={m} f={f} />)}
  </Frame>;
}

// ════════ 2. a body, laid down or standing, filled up ════════
/** `lie` 1: on its side; `f`: filled up to that part of its height; `bs`: its base in colour; `H`: how high */
export type BodyLook = { lie?: number; f?: number; bs?: number; H?: number };
export function BodyFig({ b, s, w, h, glass = false, water = false, B, under = false, note }: { b: Body; s: BodyLook; w: number; h: number; /** you see inside */ glass?: boolean; /** it is filled with water, not with layers */ water?: boolean; /** what is written on the base */ B?: string; /** (it. 1256) under it: nothing else is written there */ under?: boolean; note?: string }): ReactElement {
  const G = useGlide({ lie: s.lie ?? 0, f: s.f ?? 0, bs: s.bs ?? 0, H: s.H ?? b.h }, 1500), cm = cam(), f = fsOf(h), lie = soft(G.lie), dims = dimsAt(b, G.H, lie).map(d => (s.H !== undefined && d.c === H_C ? { ...d, t: d.t.replace(/[\d.]+$/, num(s.H)) } : d)), all = facesOf(b, G.H, lie), S = fit(cm, ptsOf(all), w, h, roomFor(dims, f), f * 1.7), [front, back] = split(all, cm), P = lieAt(lie), m = S(mid(ptsOf(all))), top = G.H * G.f, slabs: ReactElement[] = [];
  if (glass && top > 0.01) for (let z = 0, i = 0; z < top - 0.005; z = water ? top : z + 1, i++) { const z1 = water ? top : Math.min(top, z + 1); slabs.push(<Faces key={i} f={facesOf({ ...b, c: water ? b.c.map(() => '#74b3dc') : b.c.map(() => (i % 2 ? W_C : L_C)) }, z1, lie, [0, 0, 0], z)} S={S} cm={cm} lw={1.3} />); }
  const baseMid = S(P([...mid(b.base.map(q => [q[0], q[1], 0] as V3)).slice(0, 2), lie > 0.5 ? G.H : 0] as unknown as V3)), low = all[0], hi = all[all.length - 1];
  return <Frame w={w} h={h} label={note ?? `a prism, ${num(Math.round(G.H * 100) / 100)} high`}>
    {glass ? <><Glass f={back} S={S} back />{G.bs > 0.01 && <path d={path(S, (lie > 0.5 ? hi : low).p)} fill={B_C} fillOpacity={0.75 * G.bs * (1 - cl(G.f * 3))} stroke={B_C} strokeWidth={2.4} strokeLinejoin="round" />}{slabs}<Glass f={front} S={S} /></> : <Faces f={all} S={S} cm={cm} />}
    {B && <T x={baseMid[0]} y={under ? Math.max(...low.p.map(q => S(q)[1])) + f * 1.25 : baseMid[1] + f * 0.36} f={f} c="#fff3cf" t={B} o={G.bs * (1 - cl(G.f * 3))} />}
    {dims.map((d, i) => <Size key={i} S={S} d={d} m={m} f={f} o={cl(Math.abs(lie - 0.5) * 6 - 2)} />)}
  </Frame>;
}

// ════════ 3. opened into its net ════════
/** `t` 1: it lies flat; `ar`: how much is on each face; `on`: only that kind of face is lit (1: the bases, 2 … the sides) */
export type NetLook = { t?: number; ar?: number; on?: number };
/** the bottom stays, the sides fall over, the lid is on side `lid` */
function hinged(b: Body, t: number, lid: number): Face[] {
  const p = b.base, n = p.length, up = soft(t * 1.8), out = soft(b.apex ? t : t * 1.8 - 0.8), fs: Face[] = [{ p: p.map(q => [q[0], q[1], 0]), c: b.c[0], id: 0 }];
  p.forEach((q, i) => {
    const r = p[(i + 1) % n], L = len(p, i), e: V2 = [(r[0] - q[0]) / L, (r[1] - q[1]) / L], N: V2 = [e[1], -e[0]], put = (u: number, go: number, a: number, go2 = 0, a2 = 0): V3 => { const c = go * Math.cos(a * RAD) + go2 * Math.cos(a2 * RAD), z = go * Math.sin(a * RAD) + go2 * Math.sin(a2 * RAD); return [q[0] + e[0] * u + N[0] * c, q[1] + e[1] * u + N[1] * c, z]; };
    if (b.apex) { const F: V2 = [b.apex[0] - q[0], b.apex[1] - q[1]], u = F[0] * e[0] + F[1] * e[1], ap = -(F[0] * N[0] + F[1] * N[1]), sl = Math.hypot(ap, b.h), a = mixN(180 - Math.atan2(b.h, ap) / RAD, 0, out); fs.push({ p: [put(0, 0, 0), put(L, 0, 0), put(u, sl, a)], c: b.c[1 + i], id: 1 + i }); return; }
    const a = mixN(90, 0, out); fs.push({ p: [put(0, 0, 0), put(L, 0, 0), put(L, b.h, a), put(0, b.h, a)], c: b.c[1 + i], id: 1 + i });
    if (i === lid) fs.push({ p: p.map(g => { const d: V2 = [g[0] - q[0], g[1] - q[1]]; return put(d[0] * e[0] + d[1] * e[1], b.h, a, -(d[0] * N[0] + d[1] * N[1]), a + 90 * (1 - up)); }), c: b.c[0], id: n + 1 });
  });
  return fs;
}
/** the first side stays, the others open like a book, `left` of them to the left; the two bases fold away from it */
function unrolled(b: Body, t: number, left: number): Face[] {
  const p = b.base, n = p.length, o = soft(t * 1.25), dir = (i: number): number => { const q = p[i], r = p[(i + 1) % n]; return Math.atan2(r[1] - q[1], r[0] - q[0]) / RAD; }, th = p.map((_, i) => dir(i)), turn = (a: number): number => ((((a % 360) + 540) % 360) - 180), fs: Face[] = [], wall = (q: V2, r: V2, i: number): void => { fs.push({ p: [[q[0], q[1], 0], [r[0], r[1], 0], [r[0], r[1], b.h], [q[0], q[1], b.h]], c: b.c[1 + i], id: 1 + i }); };
  wall(p[0], p[1], 0);
  let at: V2 = p[1], a = th[0];
  for (let i = 1; i < n - left; i++) { a += turn(th[i] - th[i - 1]) * (1 - o); const L = len(p, i), to: V2 = [at[0] + L * Math.cos(a * RAD), at[1] + L * Math.sin(a * RAD)]; wall(at, to, i); at = to; }
  at = p[0]; a = th[0];
  for (let i = n - 1; i >= n - left; i--) { a -= turn(th[(i + 1) % n] - th[i]) * (1 - o); const L = len(p, i), to: V2 = [at[0] - L * Math.cos(a * RAD), at[1] - L * Math.sin(a * RAD)]; wall(to, at, i); at = to; }
  const d = soft(t * 1.25) * 90 * RAD, C = Math.cos(d), Z = Math.sin(d);
  fs.push({ p: p.map(q => [q[0], q[1] * C, -q[1] * Z]), c: b.c[0], id: 0 }, { p: p.map(q => [q[0], q[1] * C, b.h + q[1] * Z]), c: b.c[0], id: n + 1 });
  return fs;
}
/** a net's sizes: which face, which of its edges */
export type NetDim = [face: number, edge: number, t: string, c: string];
export function NetFig({ b, s, w, h, roll = false, left = 0, lie = 0, lid = 1, areas, nd = [], slant }: { b: Body; s: NetLook; w: number; h: number; /** unrolled, not fallen open */ roll?: boolean; left?: number; lie?: number; lid?: number; /** what is on each face, by its number */ areas?: Record<number, string>; nd?: NetDim[]; /** a pyramid: how high its triangles are */ slant?: string }): ReactElement {
  const G = useGlide({ t: s.t ?? 0, ar: s.ar ?? 0, on: s.on ? 1 : 0 }, 2300), t = G.t, f = fsOf(h), flat = roll && !lie, z = soft(t * 1.15), cm = cam(mixN(YAW, 0, z), mixN(PIT, flat ? 0 : 90, z)), P = lieAt(lie), fs = (roll ? unrolled(b, t, left) : hinged(b, t, lid)).map(x => ({ ...x, p: x.p.map(P) })), dims = dimsAt(b, b.h, lie), S = fit(cm, ptsOf(fs), w, h, mixN(roomFor(dims, f), nd.length ? roomFor(nd.map(d => ({ a: [0, 0, 0], b: [0, 0, 0], t: d[2], c: d[3] })), f) : 10, z), mixN(f * 1.7, nd.length ? f * 1.5 : 8, z)), m = S(mid(ptsOf(fs))), n = b.base.length, kind = (id: number): number => (id === 0 || id === n + 1 ? 1 : 1 + id), kindC = (id: number): string => b.c[id === 0 || id === n + 1 ? 0 : id];
  const dim = (id: number): number => (s.on && kindC(id) !== b.c[(s.on ?? 1) - 1] ? 1 - 0.68 * G.on : 1);
  return <Frame w={w} h={h} label={t > 0.9 ? 'its net: every face lies flat' : 'a body, closed'}>
    {[...fs].sort(byFar(cm)).map(x => <path key={x.id} d={path(S, x.p)} fill={lit(x.c, x.p, z)} opacity={dim(x.id)} stroke="#0f151d" strokeWidth={2} strokeLinejoin="round" data-kind={kind(x.id)} />)}
    {slant && t > 0.9 && (() => { const q = fs[1].p, foot = S(mid([q[0], q[1]])), top = S(q[2]), o = cl(t * 10 - 9); return <g opacity={o}><line x1={foot[0]} y1={foot[1]} x2={top[0]} y2={top[1]} stroke="#4b3f63" strokeWidth={2.6} strokeDasharray="5 5" /><T x={foot[0] + 8} y={foot[1] * 0.68 + top[1] * 0.32 + f * 0.36} f={f} c={H_C} t={slant} a="start" /></g>; })()}
    {areas && fs.map(x => { const q = S(mid(x.p)); return areas[x.id] ? <T key={`a${x.id}`} x={q[0]} y={q[1] + f * 0.36} f={f * 1.05} c="#ffffff" t={areas[x.id]} o={G.ar * cl(t * 6 - 5) * (dim(x.id) < 0.5 ? 0.35 : 1)} /> : null; })}
    {dims.map((d, i) => <Size key={i} S={S} d={d} m={m} f={f} o={1 - cl(t * 8)} />)}
    {nd.map(([id, e, tx, c], i) => { const q = fs.find(x => x.id === id)?.p; if (!q) return null; return <Size key={`n${i}`} S={S} d={{ a: q[e], b: q[(e + 1) % q.length], t: tx, c }} m={S(mid(q))} f={f} o={cl(t * 10 - 9)} />; })}
  </Frame>;
}

// ════════ 4. two bodies, put together ════════
/** `ap`: taken apart; `on` 1 or 2: only that one is lit */
export type PairLook = { ap?: number; on?: number; len?: number };
/** the second stands on the first; `lie`: it lies on its side there */
export type Pair = { a: Body; b: Body; at: V3; lie?: number; alie?: number; dims: (Dim & { of: 0 | 1 })[]; gap: number; label: string };
export function PairFig({ e, s, w, h }: { e: Pair; s: PairLook; w: number; h: number }): ReactElement {
  const G = useGlide({ ap: s.ap ?? 0, on: s.on ? 1 : 0 }, 1300), cm = cam(), f = fsOf(h), up = soft(G.ap) * e.gap, A = facesOf(e.a, e.a.h, e.alie ?? 0), B = facesOf(e.b, e.b.h, e.lie ?? 0, [e.at[0], e.at[1], e.at[2] + up]), S = fit(cm, ptsOf([...A, ...B]), w, h, roomFor(e.dims, f), f * 1.7), m = S(mid(ptsOf([...A, ...B]))), o = (i: number): number => (s.on && s.on !== i ? 1 - 0.72 * G.on : 1);
  return <Frame w={w} h={h} label={e.label}><Faces f={A} S={S} cm={cm} o={o(1)} /><Faces f={B} S={S} cm={cm} o={o(2)} />
    {e.dims.map((d, i) => <Size key={i} S={S} d={d.of ? { ...d, a: [d.a[0], d.a[1], d.a[2] + up], b: [d.b[0], d.b[1], d.b[2] + up] } : d} m={m} f={f} o={o(d.of + 1)} />)}</Frame>;
}

// ════════ 5. cut through ════════
const keep = (p: readonly V3[], ax: 1 | 2, d: number, side: 1 | -1): V3[] => { const out: V3[] = [], v = (q: V3): number => (q[ax] - d) * side; p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = v(a), y = v(b); if (x >= 0) out.push(a); if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const t = x / (x - y); out.push([mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t)]); } }); return out; };
const capOf = (f: Face[], ax: 1 | 2, d: number): V3[] => { const pts: V3[] = []; f.forEach(x => x.p.forEach((a, i) => { const b = x.p[(i + 1) % x.p.length], u = a[ax] - d, v = b[ax] - d; if (u * v < 0) { const t = u / (u - v); pts.push([mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t)]); } })); if (pts.length < 3) return []; const m = mid(pts), k = ax === 2 ? 1 : 2; return pts.sort((a, b) => Math.atan2(a[k] - m[k], a[0] - m[0]) - Math.atan2(b[k] - m[k], b[0] - m[0])).filter((q, i, z) => { const o = z[(i + 1) % z.length]; return Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) > 1e-6; }); };
/** `c`: how high it is cut (0 … 1), `up`: the part taken away; `st` 1: cut upright, from the top down */
export type CutLook = { c?: number; up?: number; st?: number; pl?: number };
export function CutFig({ bodies, s, w, h, names }: { bodies: Body[]; s: CutLook; w: number; h: number; names?: string[] }): ReactElement {
  const G = useGlide({ c: s.c ?? 0.5, up: s.up ?? 0, pl: s.pl ?? 0 }, 1500), st = !!s.st, f = fsOf(h), n = bodies.length, W = w / n, cm = cam(), gone = soft(G.up);
  return <Frame w={w} h={h} label={`cut ${st ? 'upright' : 'flat'}: ${names?.join(', ') ?? 'a flat shape'}`}>{bodies.map((b, i) => {
    const all = facesOf(b), D = Math.max(...b.base.map(q => q[1])), X = Math.max(...b.base.map(q => q[0])), ax = st ? 1 : 2, d = st ? D * 0.5 : cl(G.c, 0.02, 0.98) * b.h, side = st ? 1 : -1, stay = all.map(x => ({ ...x, p: keep(x.p, ax, d + 1e-7, side as 1 | -1) })).filter(x => x.p.length > 2), off = all.map(x => ({ ...x, p: keep(x.p, ax, d + 1e-7, -side as 1 | -1) })).filter(x => x.p.length > 2), cap = capOf(all, ax, d + 1e-7), go: V3 = st ? [-0.1 * X * gone, -0.75 * D * gone, 0] : [0, 0, 0.55 * b.h * gone], moved = off.map(x => ({ ...x, p: x.p.map(q => [q[0] + go[0], q[1] + go[1], q[2] + go[2]] as V3) })), k = 0.22, plane: V3[] = st ? [[-k * X, d, -0.04 * b.h], [X * (1 + k), d, -0.04 * b.h], [X * (1 + k), d, b.h * 1.12], [-k * X, d, b.h * 1.12]] : [[-k * X, -k * D, d], [X * (1 + k), -k * D, d], [X * (1 + k), D * (1 + k), d], [-k * X, D * (1 + k), d]], S0 = fit(cm, [...ptsOf(all), ...plane, ...(st ? [[-0.12 * X, -0.77 * D, 0] as V3, [-0.12 * X, -0.77 * D, b.h] as V3, [0.92 * X, -0.77 * D, 0] as V3] : [[0, 0, b.h * 1.55] as V3, ...(b.apex ? [] : [[X, D, b.h * 1.56] as V3])])], W, h, 8, 8, names ? f * 1.7 : 0), S: At = p => { const q = S0(p); return [q[0] + i * W, q[1]]; }, cut = gone > 0.01 || G.pl > 0.01;
    const cutPlane = <path d={path(S, plane)} fill={S_C} fillOpacity={0.16} stroke={S_C} strokeWidth={2} strokeLinejoin="round" opacity={cl(G.pl) * (1 - gone * 0.75)} />, Cap = cap.length > 2 ? <path d={path(S, cap)} fill={S_C} stroke="#ffe3ea" strokeWidth={2.6} strokeLinejoin="round" opacity={cut ? 1 : 0} /> : null;
    if (!cut) return <g key={i}><Faces f={all} S={S} cm={cm} /></g>;
    return <g key={i}><Faces f={stay} S={S} cm={cm} />{Cap}{cutPlane}<Faces f={moved} S={S} cm={cm} o={cut ? 1 - 0.72 * gone : 1} />{names && <T x={i * W + W / 2} y={h - f * 0.35} f={f} c="#f3b3c4" t={names[i]} o={gone} />}</g>;
  })}</Frame>;
}
