"use client";

// (it. 1229) Transformations, grade 8 (8.G.1–8.G.4): a shape on the plane that slides, is mirrored, turns and grows. The first shape is blue, its image warm, the way lilac,
// the mirror and the center gold, the answer green: the same in the picture, in the sentence (NlEl) and in the lines. Only letters stand at the corners, away from the shape,
// and no number of an axis is written where a letter stands. Every number of a picture's state glides to its place (useGlide)
import type { ReactElement } from 'react';
import { useGlide } from '../grade7/tiGeo';
import { Knob, useGrab } from '../grade7/anGeo';
import { T } from '../grade6/bxGeo';
import { Ball, D_C, Frame, HI_C, LO_C, Z_C, cl, fsOf, soft, type Pt } from '../grade6/nlGeo';

export const MO_C = '#c7a9dd';
/** first `k` times as far from the origin, then over an axis, then around the origin, then along */
export type Move = { k?: number; mx?: boolean; my?: boolean; rot?: number; dx?: number; dy?: number };
const RAD = Math.PI / 180;
export function moved([x, y]: Pt, { k = 1, mx, my, rot = 0, dx = 0, dy = 0 }: Move): Pt {
  const a = x * k * (my ? -1 : 1), b = y * k * (mx ? -1 : 1), c = Math.round(Math.cos(rot * RAD)), s = Math.round(Math.sin(rot * RAD));
  return [a * c - b * s + dx + 0, a * s + b * c + dy + 0];
}
/** `on`: the shape, `lab`: its letters; `img`: the image has come out of it; `lab2`: the image's letters; `go`: how much of the move is done (first the growing, the mirror, the turn; `go2`: then the way along); `way`: how each corner went; `mir`: the axis is a mirror, `cen`: the center; `dx`, `dy`, `rot`, `k`: another move; `px`, `py`: the first shape stands somewhere else */
export type MoveLook = { on?: number; lab?: number; img?: number; lab2?: number; go?: number; go2?: number; way?: number; mir?: number; cen?: number; mid?: number; dx?: number; dy?: number; rot?: number; k?: number; px?: number; py?: number };
export type OnMove = { pts: readonly Pt[]; m: Move; X?: number; Y?: number; names?: string };
export type Grip = 'slide' | 'shape' | 'turn' | 'grow';
export function MoveFig({ e, s, w, h, grip, onGrip }: { e: OnMove; s: MoveLook; w: number; h: number; grip?: Grip; onGrip?: (s: MoveLook) => void }): ReactElement {
  const m: Move = { ...e.m, ...(s.dx !== undefined ? { dx: s.dx } : {}), ...(s.dy !== undefined ? { dy: s.dy } : {}), ...(s.rot !== undefined ? { rot: s.rot } : {}), ...(s.k !== undefined ? { k: s.k } : {}) }, held = s.dx !== undefined || s.px !== undefined || s.rot !== undefined || s.k !== undefined;
  const G = useGlide({ on: s.on ?? 1, lab: s.lab ?? 1, img: s.img ?? 0, lab2: s.lab2 ?? 0, go: s.go ?? 0, go2: s.go2 ?? 0, way: s.way ?? 0, mir: s.mir ?? 0, cen: s.cen ?? 0, mid: s.mid ?? 0, dx: (m.dx ?? 0) / 14, dy: (m.dy ?? 0) / 14, rot: (m.rot ?? 0) / 360, k: (m.k ?? 1) / 4, px: (s.px ?? 0) / 14, py: (s.py ?? 0) / 14 }, held ? 320 : 1400);
  const MX = e.X ?? 7, MY = e.Y ?? 5, u = Math.min((w - 12) / (2 * MX + 1), (h - 6) / (2 * MY + 1)), ox = w / 2, oy = h / 2, X = (v: number): number => ox + v * u, Y = (v: number): number => oy - v * u, f = cl(fsOf(h), 13, 20), every = u < 15 ? 2 : 1, nf = every > 1 ? cl(u * 0.9, 10.5, 12.5) : cl(u * 0.56, 10.5, 15), xe = (MX + 0.5) * u, ye = (MY + 0.5) * u, N = e.names ?? 'ABCD', go = soft(G.go), go2 = soft(G.go2);
  const from: Pt[] = e.pts.map(([x, y]) => [x + G.px * 14, y + G.py * 14]);
  /** where a corner is now, `t` of the way (and `z` of the way along) */
  const at = ([x, y]: Pt, t: number, z: number): Pt => { const k = 1 + (G.k * 4 - 1) * t, a = x * k * (m.my ? 1 - 2 * t : 1), b = y * k * (m.mx ? 1 - 2 * t : 1), r = G.rot * 360 * t * RAD, c = Math.cos(r), q = Math.sin(r); return [a * c - b * q + G.dx * 14 * z, a * q + b * c + G.dy * 14 * z]; };
  const now = from.map(p => at(p, go, go2)), mid = from.map(p => at(p, 1, 0)), poly = (ps: readonly Pt[]): string => `M${ps.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}Z`;
  const tags = (ps: readonly Pt[], prime: string, taken = false): { x: number; y: number; t: string }[] => { const cx = ps.reduce((q, p) => q + p[0], 0) / ps.length, cy = ps.reduce((q, p) => q + p[1], 0) / ps.length; return ps.map(([x, y], i) => { const d = Math.hypot(x - cx, y - cy) || 1, r = f * (prime ? 1 : 0.92) + (taken && !i ? 9 : 0); return { x: cl(X(x) + ((x - cx) / d) * r, 9, w - 9), y: cl(Y(y) - ((y - cy) / d) * r, 9, h - 9), t: `${N[i]}${prime}` }; }); };
  // (it. 1232) two corners close on both sides of a mirror: their letters, which met between them, go beside them (or over and under them, when the mirror stands), each at its own corner
  const side = (ps: readonly Pt[], q: { x: number; y: number; t: string }, i: number, extra: number, up: boolean): { x: number; y: number; t: string } => { const k = up ? 1 : 0, c = ps.reduce((a, p) => a + p[k], 0) / ps.length, s = ps[i][k] >= c ? 1 : -1, r = f * 0.95 + extra; return { ...q, x: cl(X(ps[i][0]) + (up ? 0 : s * r), 9, w - 9), y: cl(Y(ps[i][1]) - (up ? s * r : 0), 9, h - 9) }; };
  const t1 = tags(from, '', !!onGrip && grip === 'shape' && G.img > 0.3), t2 = tags(now, '′', !!onGrip && grip !== 'shape'), both = G.lab * G.on > 0.3 && G.lab2 * G.img > 0.3;
  if (both) t1.forEach((a, i) => t2.forEach((b, j) => { if (Math.abs(t1[i].x - t2[j].x) < f * 1.35 && Math.abs(t1[i].y - t2[j].y) < f * 1.15) { const up = Math.abs(from[i][0] - now[j][0]) > Math.abs(from[i][1] - now[j][1]); t1[i] = side(from, a, i, !i && !!onGrip && grip === 'shape' ? 9 : 0, up); t2[j] = side(now, b, j, !j && !!onGrip && grip !== 'shape' ? 9 : 0, up); } }));
  const all = [...(G.lab * G.on > 0.3 ? t1 : []), ...(G.lab2 * G.img > 0.3 ? t2 : [])], near = (x: number, y: number, ps: readonly Pt[]): boolean => ps.some(([a, b], i) => { const [c, d] = ps[(i + 1) % ps.length], x1 = X(a), y1 = Y(b), vx = X(c) - x1, vy = Y(d) - y1, t = cl(((x - x1) * vx + (y - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(x - x1 - vx * t, y - y1 - vy * t) < f * 0.62; }),
    // (the dashed ways of the corners)
    ways = G.way > 0.3 ? from.flatMap(p => Array.from({ length: 33 }, (_, i) => (i < 16 ? at(p, i / 16, 0) : at(p, 1, (i - 16) / 16)))) : [],
    // (no number of an axis under a letter, nor under a side of a shape or a corner's way)
    free = (x: number, y: number): boolean => all.every(q => Math.abs(q.x - x) > f * 1.35 || Math.abs(q.y - y) > f) && !(G.on > 0.3 && near(x, y, from)) && !(G.img > 0.3 && near(x, y, now)) && !ways.some(([a, b]) => Math.hypot(X(a) - x, Y(b) - y) < f * 0.55);
  const g = useGrab(w, onGrip && ((x, y) => {
    const gx = (x - ox) / u, gy = (oy - y) / u, P = e.pts[0], inside = (ps: readonly Pt[]): boolean => ps.every(([a, b]) => Math.abs(a) <= MX && Math.abs(b) <= MY);
    if (grip === 'slide') { const [a, b] = moved(P, { ...m, dx: 0, dy: 0 }), dx = Math.round(gx - a), dy = Math.round(gy - b); if (inside(e.pts.map(p => moved(p, { ...m, dx, dy })))) onGrip({ dx, dy }); }
    if (grip === 'shape') { const px = Math.round(gx - P[0]), py = Math.round(gy - P[1]), ps = e.pts.map(([a, b]): Pt => [a + px, b + py]); if (inside(ps) && inside(ps.map(p => moved(p, m)))) onGrip({ px, py }); }
    if (grip === 'turn') { const a = Math.atan2(gy, gx) / RAD - Math.atan2(P[1], P[0]) / RAD; onGrip({ rot: ((Math.round(a / 90) * 90) % 360 + 360) % 360 }); }
    if (grip === 'grow') { const k = cl(Math.round(((gx * P[0] + gy * P[1]) / (P[0] * P[0] + P[1] * P[1])) * 2) / 2, 0.5, 4); if (inside(e.pts.map(p => moved(p, { ...m, k })))) onGrip({ k }); }
  }));
  const path = (p: Pt): string => { const T1 = 24, a = (m.k ?? 1) !== 1 ? `M${ox} ${oy} L${X(at(p, 1, 0)[0])} ${Y(at(p, 1, 0)[1])}` : Array.from({ length: T1 + 1 }, (_, i) => { const [x, y] = at(p, i / T1, 0); return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }).join(''), z = at(p, 1, 1); return m.dx || m.dy ? `${a} L${X(z[0])} ${Y(z[1])}` : a; };
  const hand = grip === 'shape' ? from[0] : now[0];
  return <Frame w={w} h={h} label={`a shape on the plane: ${e.pts.map((p, i) => `${N[i]} (${p[0]}, ${p[1]})`).join(', ')}`} svg={g.svg}>
    <rect x={ox - xe} y={oy - ye} width={2 * xe} height={2 * ye} rx={7} fill="#101821" stroke="#2c3b4d" strokeWidth={1.5} />
    {Array.from({ length: 2 * MX + 1 }, (_, i) => i - MX).map(v => (v ? <line key={`v${v}`} x1={X(v)} x2={X(v)} y1={oy - ye + 2} y2={oy + ye - 2} stroke="#33455a" strokeWidth={1} /> : null))}{Array.from({ length: 2 * MY + 1 }, (_, i) => i - MY).map(v => (v ? <line key={`h${v}`} x1={ox - xe + 2} x2={ox + xe - 2} y1={Y(v)} y2={Y(v)} stroke="#33455a" strokeWidth={1} /> : null))}
    <line x1={ox - xe + 3} x2={ox + xe - 3} y1={oy} y2={oy} stroke="#aebccb" strokeWidth={2.4} strokeLinecap="round" /><line x1={ox} x2={ox} y1={oy - ye + 3} y2={oy + ye - 3} stroke="#aebccb" strokeWidth={2.4} strokeLinecap="round" />
    {G.mir > 0.01 && <line x1={m.mx ? ox - xe + 3 : ox} x2={m.mx ? ox + xe - 3 : ox} y1={m.mx ? oy : oy - ye + 3} y2={m.mx ? oy : oy + ye - 3} stroke={Z_C} strokeWidth={5.5} strokeLinecap="round" opacity={0.9 * G.mir} />}
    <g data-wand-skip>{Array.from({ length: 2 * MX + 1 }, (_, i) => i - MX).map(v => (v && v % every === 0 && free(X(v), oy + 4 + nf * 0.6) ? <T key={`x${v}`} x={X(v)} y={oy + 4 + nf} f={nf} c="#8d9db0" t={v < 0 ? `−${-v}` : `${v}`} /> : null))}{Array.from({ length: 2 * MY + 1 }, (_, i) => i - MY).map(v => (v && v % every === 0 && !(v === -1 && u < nf * 2.4) && free(ox - 12, Y(v)) ? <T key={`y${v}`} x={ox - 5} y={Y(v) + nf * 0.36} f={nf} c="#8d9db0" t={v < 0 ? `−${-v}` : `${v}`} a="end" /> : null))}</g>
    {G.way > 0.01 && from.map((p, i) => <path key={`w${i}`} d={path(p)} fill="none" stroke={D_C} strokeWidth={2.2} strokeDasharray="5 6" opacity={0.75 * G.way} />)}
    <path d={poly(from)} fill={LO_C} fillOpacity={0.22} stroke={LO_C} strokeWidth={3.2} strokeLinejoin="round" opacity={G.on} />
    {G.mid > 0.01 && <path d={poly(mid)} fill={D_C} fillOpacity={0.1} stroke={D_C} strokeWidth={2.6} strokeDasharray="7 6" strokeLinejoin="round" opacity={G.mid} />}
    {G.img > 0.01 && <path d={poly(now)} fill={HI_C} fillOpacity={0.24} stroke={HI_C} strokeWidth={3.4} strokeLinejoin="round" opacity={G.img} />}
    {G.cen > 0.01 && <g opacity={G.cen}><circle cx={ox} cy={oy} r={12} fill={Z_C} opacity={0.2} /><Ball x={ox} y={oy} r={6.5} c={Z_C} /></g>}
    <g opacity={G.on}>{from.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={3.6} fill={LO_C} />)}</g>{G.img > 0.01 && <g opacity={G.img}>{now.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={3.6} fill={HI_C} />)}</g>}
    {t1.map(q => <T key={q.t} x={q.x} y={q.y + f * 0.35} f={f * 0.95} c={LO_C} t={q.t} o={G.lab * G.on} />)}{t2.map(q => <T key={q.t} x={q.x} y={q.y + f * 0.35} f={f * 0.95} c={HI_C} t={q.t} o={G.lab2 * G.img} />)}
    {onGrip && G.img > 0.6 && <Knob x={X(hand[0])} y={Y(hand[1])} g={g} />}
  </Frame>;
}
