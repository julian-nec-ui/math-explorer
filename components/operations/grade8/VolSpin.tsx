"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", efa5fa87) The shape in real 3D, to grab and turn: dragging left /
// right turns it around its own axis (from the top it turns like a wheel), up / down around the side axis; two fingers
// twisting (or Shift + drag) around the axis that points at you. Let go while moving: it keeps turning a little. Glass
// faces sorted back to front; the rims and the side's outline split into seen (solid) and hidden (dashed) pieces again
// at every turn. The right triangle h – r – D in green #70DB70 (Julian: only that colour, thin, sharp — no dark line
// under it); the white diameter stops where the green radius starts (never two lines on top of each other). The labels
// outside the triangle; a label whose line points at you (too short to read) is left out
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { type PyrBase } from './pyrBases';
import { type VolT } from './volGeo';

export const VO_TRI = '#70DB70';
export const VO_COL: [string, string][] = [['#38bdf8', '#7dd3fc'], ['#6fbf8e', '#bfe8cd'], ['#f472b6', '#fbcfe8'], ['#a78bfa', '#ddd6fe'], ['#e6b85c', '#f6dca0']];
const COL = VO_COL;
const N = 56, DIST = 1400;
export type V3 = [number, number, number];
export type Turn = { ax: number; ay: number; az: number };
export const TURN0: Turn = { ax: 0.35, ay: 0.35, az: 0 };
// (Julian) the cube first comes in a little from above, a corner towards you
const deg = (x: number, y: number): Turn => ({ ax: (x * Math.PI) / 180, ay: (y * Math.PI) / 180, az: 0 });
// the start turn (also "Back to the start"): cube X24° Y34°, pyramid X8.92° Y-30.26°, read exactly from Julian's turn in the app
export const turnStart = (t: VolT): Turn => (t === 3 ? deg(24, 34) : t === 4 ? deg(8.92, -30.26) : TURN0);
// a frame of "How it is built": glass faces, lines, a flat figure in light, dots
export type BFace = { p: V3[]; n: V3; o?: number; c?: string };
// (it. 961) `o`: how much it shows (fading in / out); a line's `nn`: the normals of the faces it joins — seen if one of
// them faces us, dashed otherwise
export type BFrame = { faces?: BFace[]; lines?: { p: V3[]; front?: (i: number) => boolean; nn?: V3[]; c?: string; w?: number; closed?: boolean; ring?: boolean; o?: number }[]; flat?: { p: V3[]; o?: number }[]; dots?: V3[]; dotO?: number; wide?: boolean; reach?: number };
// the sizes in drawing units: the radius / half-side, the height
export function dims(t: VolT, r: number, h: number, a: number): { R: number; H: number; A: number } {
  if (t === 3) { const u = Math.min(40, 260 / (a * 1.35)); return { R: 0, A: (a * u) / 2, H: a * u }; }
  // (it. 974, Julian: the pyramid — and the cone — came out very flat; drawn at least 1.25× as tall as their base is wide
  // (the numbers on them stay the real ones); the shape then fills ~80% of its box's height
  if (t === 4) { const u = Math.min(40, 260 / Math.max(h, a * 1.05)); return { R: 0, A: (a * u) / 2, H: Math.max(h * u, 1.25 * a * u) }; }
  const u = Math.min(40, 280 / Math.max(h, 2 * r), 150 / r); return { R: r * u, A: 0, H: t === 2 ? 2 * r * u : t === 1 ? Math.max(h * u, 2.5 * r * u) : h * u };
}

// (it. 953, Julian: on a phone, once tipped, the shape couldn't be turned back) a drag turns the shape about the SCREEN's
// axes, whatever its position: the turn so far (Rz·Rx·Ry, as rot() applies it) gets the new small turn in front, and is
// read back into X, Y, Z. So any position is reachable and every drag can be undone by dragging back
type M3 = number[][];
const mul = (a: M3, b: M3): M3 => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
const mRx = (v: number): M3 => { const c = Math.cos(v), s = Math.sin(v); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const mRy = (v: number): M3 => { const c = Math.cos(v), s = Math.sin(v); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const mRz = (v: number): M3 => { const c = Math.cos(v), s = Math.sin(v); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
export function screenTurn(t: Turn, dX: number, dY: number, dZ = 0): Turn {
  const m = mul(mRz(dZ), mul(mRx(dX), mul(mRy(dY), mul(mRz(t.az), mul(mRx(t.ax), mRy(t.ay))))));
  const ax = Math.asin(Math.max(-1, Math.min(1, m[2][1])));
  if (Math.abs(Math.cos(ax)) < 1e-6) return { ax, ay: t.ay, az: Math.atan2(m[1][0], m[0][0]) - t.ay };
  return { ax, ay: Math.atan2(-m[2][0], m[2][2]), az: Math.atan2(-m[0][1], m[1][1]) };
}

// (it. 964) a pyramid base's corners in drawing units: like the square's (its half side = A), shrunk if it reaches further
export function pyrPts(pb: PyrBase | undefined, a: number, A: number): [number, number][] {
  if (!pb) return [[-A, -A], [A, -A], [A, A], [-A, A]];
  const P = pb.pts(a), u = A / (a / 2), far = Math.max(...P.map(q => Math.hypot(q[0], q[1]))), f = Math.min(1, (a / 2) * Math.SQRT2 * 1.06 / far);
  return P.map(q => [q[0] * u * f, q[1] * u * f]);
}

// the convex hull of points on a plane (monotone chain)
function hull(P: [number, number][]): [number, number][] {
  const p = [...P].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const cr = (o: number[], u: number[], v: number[]) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}

export function VolSpin({ t, r, h, a = 4, px = 300, turn, onTurn, still = false, frame, show, pb }: { pb?: PyrBase; t: VolT; r: number; h: number; a?: number; px?: number; turn: Turn; onTurn?: (t: Turn) => void; still?: boolean; frame?: BFrame | null; show?: Record<string, number> }): ReactElement {
  // (it. 962, Julian) Explain to Me draws each line right after it is named: `show` — how far each is drawn (0 … 1;
  // its label once it is whole); none given: all shown
  const sv = (key: string) => (show ? show[key] ?? 0 : 1);
  const mix = (p: V3, q: V3, f: number): V3 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
  const { ax, ay, az } = turn;
  const rot = (p: V3): V3 => {
    let [x, y, z] = p;
    let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  };
  const pr = (p: V3): V3 => { const q = rot(p), k = DIST / (DIST - q[2]); return [q[0] * k, -q[1] * k, q[2]]; };
  const seen = (n: V3) => rot(n)[2] > 0;
  const { R, H, A } = dims(t, r, h, a);
  // (the words keep the same size on the screen whatever the shape's size)
  // (the box: the shape turned any way fits in a circle of its half-diagonal, plus ~20px of room for the words)
  // (it. 964) a build frame that reaches further (sides lying flat): the box made bigger to hold it
  // (it. 977, Julian) the shape fills 85% of its box — the bigger of its width / height reaches 85%, the other in
  // proportion (never stretched) —, measured on the shape as it starts (turnStart), so it keeps its size while turned;
  // worked out again for new numbers or another shape. A build frame that reaches further (sides lying flat) may only
  // make it smaller (its reach must fit too)
  const st = turnStart(t);
  const rotAt = (p: V3, tu: Turn): V3 => {
    let [x, y, z] = p;
    let c = Math.cos(tu.ay), s2 = Math.sin(tu.ay);[x, z] = [x * c + z * s2, -x * s2 + z * c];
    c = Math.cos(tu.ax); s2 = Math.sin(tu.ax);[y, z] = [y * c - z * s2, y * s2 + z * c];
    c = Math.cos(tu.az); s2 = Math.sin(tu.az);[x, y] = [x * c - y * s2, x * s2 + y * c];
    return [x, y, z];
  };
  const ring = (rr: number, y: number, n = 48): V3[] => [...Array(n)].map((_, i) => [rr * Math.cos((i / n) * 2 * Math.PI), y, rr * Math.sin((i / n) * 2 * Math.PI)] as V3);
  const shapePts: V3[] = t === 3 ? [-1, 1].flatMap(y => [[-A, y * A, -A], [A, y * A, -A], [A, y * A, A], [-A, y * A, A]] as V3[])
    : t === 4 ? [...pyrPts(pb, a, A).map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]]
    : t === 2 ? [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].flatMap(f => ring(R * Math.sqrt(1 - f * f), R * f)).concat([[0, R, 0], [0, -R, 0]])
    : t === 1 ? [...ring(R, -H / 2), [0, H / 2, 0]] : [...ring(R, -H / 2), ...ring(R, H / 2)];
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  for (const p0 of shapePts) { const q = rotAt(p0, st), kk = DIST / (DIST - q[2]); const X = q[0] * kk, Y = -q[1] * kk; bx0 = Math.min(bx0, X); bx1 = Math.max(bx1, X); by0 = Math.min(by0, Y); by1 = Math.max(by1, Y); }
  const [box, setBox] = useState<[number, number]>([px, px]);
  const bw = Math.max(1, box[0]), bh = Math.max(1, box[1]);
  // (a frame's reach is measured against the pyramid's own size — volPlay's NORM —: at NORM the size is the fitted
  // one, so the picture zooms back smoothly into it as the last side comes up)
  const fitS = Math.min((0.85 * bw) / Math.max(1, bx1 - bx0), (0.85 * bh) / Math.max(1, by1 - by0));
  const norm = (Math.hypot(t >= 3 ? A * Math.SQRT2 : R, H / 2) * 1.08) / 1.04;
  const sc = frame?.reach ? fitS * Math.min(1, norm / frame.reach) : fitS;
  const vbW = bw / sc, vbH = bh / sc, vbX = (bx0 + bx1) / 2 - vbW / 2, vbY = (by0 + by1) / 2 - vbH * 0.47;
  const k = 1 / sc, fs = (px < 320 ? 12.5 : 15) * k;
  const [c0, c1] = COL[t];
  const out: ReactElement[] = [];
  let key = 0;
  const pts = (ps: V3[]) => ps.map(p => pr(p)).map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  // a 3D curve, cut in seen (solid) and hidden (dashed) pieces
  const curve = (ps: V3[], front: (i: number) => boolean, col: string, w: number, closed = true, op = 1) => {
    const n = closed ? ps.length : ps.length - 1;
    let cur: V3[] = [], cf: boolean | null = null;
    const flush = () => { if (cur.length > 1) out.push(<polyline key={key++} points={cur.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={(cf ? w : w * 0.75) * k} strokeDasharray={cf ? undefined : `${5 * k} ${5 * k}`} opacity={(cf ? 1 : 0.7) * op} strokeLinecap="round" />); cur = []; };
    for (let i = 0; i < n; i++) { const f = front(i), a = pr(ps[i]), b = pr(ps[(i + 1) % ps.length]); if (f !== cf) { flush(); cf = f; } if (!cur.length) cur.push(a); cur.push(b); }
    flush();
  };
  const tri = (a: V3, b: V3, front = false) => { const p = pr(a), q = pr(b); out.push(<line key={key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={VO_TRI} strokeWidth={1.5 * k} strokeDasharray={front ? undefined : `${5 * k} ${4 * k}`} />); };
  const len = (a: V3, b: V3) => { const p = pr(a), q = pr(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) / k; };
  // a label beside the line p–q, on the side away from o, far enough for its width
  const away = (a: V3, b: V3, o: V3, s: string) => {
    const p = pr(a), q = pr(b), oo = pr(o), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[1] - p[1], q[0] - p[0]) || 1;
    let ux = -(q[1] - p[1]) / L, uy = (q[0] - p[0]) / L;
    if (ux * (oo[0] - m[0]) + uy * (oo[1] - m[1]) > 0) { ux = -ux; uy = -uy; }
    const d = (8 + Math.abs(ux) * s.length * 4.4 + Math.abs(uy) * 9) * k;
    out.push(<text key={key++} x={m[0] + ux * d} y={m[1] + uy * d} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fontWeight={800} fill="#fff" style={{ paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 4 * k, strokeLinejoin: 'round', fontFamily: 'Inter, system-ui, sans-serif' }}>{s}</text>);
  };
  const corner = (c: V3, s: number) => { const P = [[c[0], c[1] + s, c[2]], [c[0] + s, c[1] + s, c[2]], [c[0] + s, c[1], c[2]]] as V3[]; out.push(<polyline key={key++} points={pts(P)} fill="none" stroke={VO_TRI} strokeWidth={1.3 * k} />); };
  const circ = (y: number, rr: number): V3[] => [...Array(N)].map((_, i) => { const a = (i / N) * 2 * Math.PI; return [rr * Math.cos(a), y, rr * Math.sin(a)]; });

  const Lt: V3 = [-0.45, 0.6, 0.65];
  const glass = (F: { p: V3[]; n: V3; cap?: boolean; o?: number; c?: string }[]) => F.map(f => ({ f, rn: rot(f.n), z: f.p.reduce((s, p) => s + rot(p)[2], 0) / f.p.length })).sort((x, y) => x.z - y.z).forEach(({ f, rn }) => {
    const lit = Math.max(0, rn[0] * Lt[0] + rn[1] * Lt[1] + rn[2] * Lt[2]), front = rn[2] > 0, edge = Math.min(1, Math.abs(rn[2]) * 3);
    const op = (f.cap ? 0.16 : front ? 0.12 + lit * 0.22 : 0.06) * (f.cap ? 1 : 0.35 + 0.65 * edge) * (f.o ?? 1);
    out.push(<polygon key={key++} points={pts(f.p)} fill={f.c ?? c0} fillOpacity={op} stroke="none" />);
  });
  if (frame) {
    // ——— a frame of "How it is built" ———
    glass(frame.faces ?? []);
    (frame.lines ?? []).forEach(L => (L.o ?? 1) > 0.01 && curve(L.p, i => { if (L.front) return L.front(i); if (L.nn) return L.nn.some(seen); if (!L.ring) return true; const q = L.p[i], w = L.p[(i + 1) % L.p.length], mx = (q[0] + w[0]) / 2, mz = (q[2] + w[2]) / 2, l = Math.hypot(mx, mz) || 1; return seen([mx / l, 0, mz / l]); }, L.c ?? c1, L.w ?? 2.2, !!L.closed, L.o ?? 1));
    (frame.flat ?? []).forEach(F => (F.o ?? 1) > 0.01 && out.push(<polygon key={key++} points={pts(F.p)} fill="#fde68a" fillOpacity={0.55 * (F.o ?? 1)} stroke="#fff" strokeOpacity={F.o ?? 1} strokeWidth={2 * k} strokeLinejoin="round" />));
    (frame.dots ?? []).forEach(d => { const q = pr(d); out.push(<circle key={key++} cx={q[0]} cy={q[1]} r={4.5 * k} fill="#fff" opacity={frame.dotO ?? 1} />); });
  } else if (t >= 3) {
    // ——— the cube and the square pyramid: corners, faces (outward normals), edges between two faces ———
    // (it. 964) the pyramid on any base: its corners (real lengths) scaled like the square's, a little smaller if wider
    const bp = t === 4 ? pyrPts(pb, a, A) : [];
    const nb = bp.length;
    const V: V3[] = t === 3 ? [[-A, -A, -A], [A, -A, -A], [A, -A, A], [-A, -A, A], [-A, A, -A], [A, A, -A], [A, A, A], [-A, A, A]] : [...bp.map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]];
    const FI = t === 3 ? [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]] : [[...Array(nb).keys()], ...[...Array(nb).keys()].map(i => [i, nb, (i + 1) % nb])];
    const cen = V.reduce((s, p) => [s[0] + p[0] / V.length, s[1] + p[1] / V.length, s[2] + p[2] / V.length] as V3, [0, 0, 0] as V3);
    const faces = FI.map(ix => {
      const p = ix.map(i => V[i]), u1 = p[1].map((v, j) => v - p[0][j]), v1 = p[2].map((v, j) => v - p[0][j]);
      let n: V3 = [u1[1] * v1[2] - u1[2] * v1[1], u1[2] * v1[0] - u1[0] * v1[2], u1[0] * v1[1] - u1[1] * v1[0]];
      const L = Math.hypot(...n); n = n.map(v => v / L) as V3;
      const c = p.reduce((s, q) => s.map((v, j) => v + q[j] / p.length) as V3, [0, 0, 0] as V3);
      if (n[0] * (c[0] - cen[0]) + n[1] * (c[1] - cen[1]) + n[2] * (c[2] - cen[2]) < 0) n = n.map(v => -v) as V3;
      return { ix, p, n };
    });
    glass(faces);
    const E = new Map<string, { v: number[]; f: number[] }>();
    faces.forEach((f, fi) => f.ix.forEach((v, j) => { const w = f.ix[(j + 1) % f.ix.length], kk = `${Math.min(v, w)}-${Math.max(v, w)}`; if (!E.has(kk)) E.set(kk, { v: [v, w], f: [] }); E.get(kk)!.f.push(fi); }));
    // (Julian) the cube's edge that is also the triangle's side a: only the green line there, never two lines on top of each other
    E.forEach(e => { if (t === 3 && e.v.includes(2) && e.v.includes(6) && sv('a') >= 1) return; const vis = e.f.some(fi => seen(faces[fi].n)); curve([V[e.v[0]], V[e.v[1]]], () => vis, c1, 2.2, false); });
    if (t === 3) {
      // the bottom diagonal d, the vertical edge a, the long diagonal D: a right triangle
      const P0 = V[0], P2 = V[2], P6 = V[6];
      if (sv('d') > 0) tri(P0, mix(P0, P2, sv('d')), seen([0, -1, 0]));
      if (sv('a') > 0) tri(P6, mix(P6, P2, sv('a')), seen(faces[3].n) || seen(faces[4].n));
      if (sv('D') > 0) tri(P6, mix(P6, P0, sv('D')));
      const s = A * 0.22, d: V3 = [-Math.SQRT1_2, 0, -Math.SQRT1_2];
      if (sv('d') >= 1 && sv('a') >= 1) out.push(<polyline key={key++} points={pts([[P2[0], P2[1] + s, P2[2]], [P2[0] + d[0] * s, P2[1] + s, P2[2] + d[2] * s], [P2[0] + d[0] * s, P2[1], P2[2] + d[2] * s]])} fill="none" stroke={VO_TRI} strokeWidth={1.3 * k} />);
      if (len(P0, P2) > 40 && sv('d') >= 1) away(P0, P2, P6, 'd');
      if (len(P2, P6) > 40 && sv('a') >= 1) away(P2, P6, P0, `a = ${a}`);
      if (len(P0, P6) > 40 && sv('D') >= 1) away(P0, P6, P2, 'D');
    } else if (pb && pb.id !== 'square') {
      // (it. 964) another base: the height, and the base's own lengths on its sides (a rhombus: its diagonals)
      const T0 = V[nb], O: V3 = [0, -H / 2, 0];
      if (sv('h') > 0) tri(T0, mix(T0, O, sv('h')));
      if (len(T0, O) > 50 && sv('h') >= 1) away(T0, O, V[0], `h = ${h}`);
      if (pb.id === 'rhombus' && sv('a') > 0) {
        tri(V[1], mix(V[1], V[3], sv('a')), seen([0, -1, 0])); tri(V[0], mix(V[0], V[2], sv('a')), seen([0, -1, 0]));
        if (sv('a') >= 1) { away(V[1], O, V[0], `d₁ = ${a + 2}`); away(V[2], O, V[1], `d₂ = ${a}`); }
      }
      if (sv('a') >= 1) pb.edges(a).forEach(([i, txt]) => { if (len(V[i], V[(i + 1) % nb]) > 40) away(V[i], V[(i + 1) % nb], O, txt); });
    } else {
      // the height (top → centre of the base), the line to the middle of a side, the slanted height s
      const T0 = V[4], O: V3 = [0, -H / 2, 0], M: V3 = [A, -H / 2, 0];
      if (sv('h') > 0) tri(T0, mix(T0, O, sv('h')));
      if (sv('s') > 0) { tri(O, mix(O, M, sv('s')), seen([0, -1, 0])); tri(T0, mix(T0, M, sv('s')), seen(faces[2].n)); }
      if (sv('h') >= 1 && sv('s') >= 1) corner(O, Math.min(A, H) * 0.18);
      if (len(T0, O) > 50 && sv('h') >= 1) away(T0, O, M, `h = ${h}`);
      if (len(O, M) > 40 && sv('s') >= 1) away(O, M, T0, `a/2 = ${a / 2}`);
      if (len(T0, M) > 50 && sv('s') >= 1) away(T0, M, O, 's');
      if (len(V[2], V[3]) > 40 && sv('a') >= 1) away(V[2], V[3], O, `a = ${a}`);
    }
  } else {
  // the glass faces, back ones first; light from the top left
  type F = { p: V3[]; n: V3; cap?: boolean };
  const F: F[] = [];
  if (t === 0) {
    for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI; F.push({ p: [[R * Math.cos(a), -H / 2, R * Math.sin(a)], [R * Math.cos(b), -H / 2, R * Math.sin(b)], [R * Math.cos(b), H / 2, R * Math.sin(b)], [R * Math.cos(a), H / 2, R * Math.sin(a)]], n: [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)] }); }
    F.push({ p: circ(H / 2, R), n: [0, 1, 0], cap: true }, { p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
  } else if (t === 1) {
    const sl = Math.atan2(R, H);
    for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI, m = (a + b) / 2; F.push({ p: [[R * Math.cos(a), -H / 2, R * Math.sin(a)], [R * Math.cos(b), -H / 2, R * Math.sin(b)], [0, H / 2, 0]], n: [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)] }); }
    F.push({ p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
  } else {
    const M = 18, P = (th: number, f: number): V3 => [R * Math.cos(th) * Math.cos(f), R * Math.sin(th), R * Math.cos(th) * Math.sin(f)];
    for (let j = 0; j < M; j++) for (let i = 0; i < N / 2; i++) { const t1 = -Math.PI / 2 + (j / M) * Math.PI, t2 = -Math.PI / 2 + ((j + 1) / M) * Math.PI, a = (i / (N / 2)) * 2 * Math.PI, b = ((i + 1) / (N / 2)) * 2 * Math.PI, tm = (t1 + t2) / 2, fm = (a + b) / 2; F.push({ p: [P(t1, a), P(t1, b), P(t2, b), P(t2, a)], n: [Math.cos(tm) * Math.cos(fm), Math.sin(tm), Math.cos(tm) * Math.sin(fm)] }); }
  }
  glass(F);

  if (t !== 2) {
    const sl = Math.atan2(R, H);
    const sideN = (i: number): V3 => { const m = ((i + 0.5) / N) * 2 * Math.PI; return t === 0 ? [Math.cos(m), 0, Math.sin(m)] : [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)]; };
    curve(circ(-H / 2, R), i => seen(sideN(i)) || seen([0, -1, 0]), c1, 2.2);
    if (t === 0) curve(circ(H / 2, R), i => seen(sideN(i)) || seen([0, 1, 0]), c1, 2.2);
    for (let i = 0; i < N; i++) { if (seen(sideN(i)) !== seen(sideN((i + 1) % N))) { const a = ((i + 1) / N) * 2 * Math.PI; curve([[R * Math.cos(a), -H / 2, R * Math.sin(a)], t === 0 ? [R * Math.cos(a), H / 2, R * Math.sin(a)] : [0, H / 2, 0]], () => true, c1, 2.2, false); } }
    // the diameters (on a face: solid when that face is seen), the white one only up to the centre
    curve([[-R, -H / 2, 0], [0, -H / 2, 0]], () => seen([0, -1, 0]), '#fff', 1.6, false);
    if (t === 0) curve([[-R, H / 2, 0], [R, H / 2, 0]], () => seen([0, 1, 0]), '#fff', 1.6, false);
    const B: V3 = [0, -H / 2, 0], T: V3 = [0, H / 2, 0], E: V3 = [R, -H / 2, 0];
    tri(B, T); tri(B, E); tri(T, E, t === 1 && (seen(sideN(0)) || seen(sideN(N - 1))));
    corner(B, Math.min(R, H) * 0.12);
    if (len(T, E) > 50) away(T, E, B, 'D');
    if (len(B, T) > 60) away(B, T, E, `h = ${h}`);
    if (len(B, E) > 45) away(B, E, T, `r = ${r}`);
  } else {
    const c = pr([0, 0, 0]);
    out.push(<circle key={key++} cx={c[0]} cy={c[1]} r={(R * DIST) / (DIST - rot([0, 0, 0])[2])} fill="none" stroke={c1} strokeWidth={2.2 * k} />);
    const eq = circ(0, R), mer: V3[] = [...Array(N)].map((_, i) => { const a = (i / N) * 2 * Math.PI; return [0, R * Math.sin(a), R * Math.cos(a)]; });
    const mid = (ps: V3[], i: number): V3 => ps[i].map((v, j) => (v + ps[(i + 1) % N][j]) / 2 / R) as V3;
    curve(eq, i => seen(mid(eq, i)), c1, 1.8); curve(mer, i => seen(mid(mer, i)), c1, 1.4);
    curve([[-R, 0, 0], [0, 0, 0]], () => false, '#fff', 1.6, false);
    const O: V3 = [0, 0, 0], T: V3 = [0, R, 0], E: V3 = [R, 0, 0];
    tri(O, E); tri(O, T); tri(T, E);
    corner(O, R * 0.12);
    if (len(O, E) > 45) away(O, E, T, `r = ${r}`);
    if (len(O, T) > 45) away(O, T, E, `h = r = ${r}`);
    if (len(T, E) > 50) away(T, E, O, 'D');
  }

  }

  // dragging; inertia after letting go
  const ref = useRef<SVGSVGElement>(null);
  // (it. 977) the box's own size (the shape is fitted to it)
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => { const w = el.clientWidth, h = el.clientHeight; if (w && h) setBox(b => (Math.abs(b[0] - w) < 1 && Math.abs(b[1] - h) < 1 ? b : [w, h])); };
    m();
    const ro = new ResizeObserver(m); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const live = useRef({ turn, onTurn });
  live.current = { turn, onTurn };
  const [, setTick] = useState(0);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const P = new Map<number, [number, number]>();
    let last: [number, number, number] | null = null, twist: number | null = null, spread: number | null = null, vx = 0, vy = 0, raf = 0;
    const glide = () => { if (P.size || (Math.abs(vx) < 1e-4 && Math.abs(vy) < 1e-4)) return; live.current.onTurn?.(screenTurn(live.current.turn, vx, vy)); vx *= 0.94; vy *= 0.94; raf = requestAnimationFrame(glide); };
    const down = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY, performance.now()]; vx = vy = 0; cancelAnimationFrame(raf); };
    const move = (e: PointerEvent) => {
      if (!P.has(e.pointerId) || !last) return;
      P.set(e.pointerId, [e.clientX, e.clientY]);
      const c = live.current.turn;
      // (two fingers: twisting turns it about the axis that points at you; spreading / pinching zooms it, 1 to 1.15 —
      // it. 953, Julian: a little, never out of its frame)
      if (P.size === 2) {
        const [a, b] = [...P.values()], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (twist !== null) live.current.onTurn?.(screenTurn(c, 0, 0, ang - twist));
        const sp = spread; if (sp) setZoom(z => Math.max(1, Math.min(1.15, z * (d / sp))));
        twist = ang; spread = d; return;
      }
      const dx = e.clientX - last[0], dy = e.clientY - last[1], dt = Math.max(1, performance.now() - last[2]);
      last = [e.clientX, e.clientY, performance.now()];
      if (e.shiftKey) live.current.onTurn?.(screenTurn(c, 0, 0, dx * 0.01));
      else { live.current.onTurn?.(screenTurn(c, dy * 0.01, dx * 0.01)); vy = ((dx * 0.01) / dt) * 16; vx = ((dy * 0.01) / dt) * 16; }
    };
    const up = (e: PointerEvent) => { P.delete(e.pointerId); twist = null; spread = null; if (P.size === 1) { const [q] = [...P.values()]; last = [q[0], q[1], performance.now()]; } if (!P.size) raf = requestAnimationFrame(glide); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    setTick(1);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [still]);

  // (it. 964, Julian) the shadow has the shape's footprint, not always an ellipse: every corner (circles as many points)
  // turned as the shape is, seen from above (its x and depth), squashed onto the floor under it — a cylinder's or a
  // cone's is round, a cube's or a pyramid's has its corners, and it turns with the shape
  const foot: V3[] = t === 3 ? [-1, 1].flatMap(y => [[-A, y * A, -A], [A, y * A, -A], [A, y * A, A], [-A, y * A, A]] as V3[])
    : t === 4 ? [...pyrPts(pb, a, A).map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]]
    : t === 2 ? [...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), 0, R * Math.sin((i / 32) * 2 * Math.PI)] as V3)
    : [...[...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), -H / 2, R * Math.sin((i / 32) * 2 * Math.PI)] as V3), ...(t === 0 ? [...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), H / 2, R * Math.sin((i / 32) * 2 * Math.PI)] as V3) : [[0, H / 2, 0] as V3])];
  const floorY = Math.min(vbY + vbH - 12 * k, by1 + 12 * k);
  const shadow = hull(foot.map(p => { const q = rot(p); return [q[0] * 1.08, floorY + q[2] * 0.22] as [number, number]; })).map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  return (
    <svg ref={ref} data-vo-spin viewBox={`${(vbX + (vbW - vbW / zoom) / 2).toFixed(2)} ${(vbY + (vbH - vbH / zoom) / 2).toFixed(2)} ${(vbW / zoom).toFixed(2)} ${(vbH / zoom).toFixed(2)}`} className={`block w-full h-full select-none overflow-visible ${still ? '' : 'touch-none cursor-grab active:cursor-grabbing'}`} role="img" aria-label={`${['cylinder', 'cone', 'sphere', 'cube', 'pyramid'][t]}${still ? '' : ': drag to turn it'}`}>
      <polygon points={shadow} fill="#000" opacity={0.32} style={{ filter: `blur(${(6 * k).toFixed(1)}px)` }} />
      {out}
    </svg>
  );
}

// (Julian: the sliders and buttons of the mock-up were missing on the board) X / Y / Z sliders, back to the start, spin
// slowly (around the axis picked: its own Y, X, or Z facing you), look from the top / the side
// (Julian) bigger, detailed icons on the buttons
const IcSpin = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".45" /><path d="M4.2 9.6A9 4 0 0 1 19.8 9.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><path d="M19.8 9.6l.4-3.4M19.8 9.6l-3.3-.9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><path d="M12 4v16" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" /><circle cx="12" cy="12" r="1.8" fill="currentColor" /></svg>;
const IcStop = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>;
const IcTop = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.2Q12 1 19 6.2Q12 11.4 5 6.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="6.2" r="1.9" fill="currentColor" /><path d="M12 10.2v4.3m-2.2-2.1 2.2 2.3 2.2-2.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx="12" cy="19" rx="7" ry="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="19" r="1" fill="currentColor" /></svg>;
const IcSide = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12Q5 7.5 8.5 12Q5 16.5 1.5 12Z" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="5" cy="12" r="1.4" fill="currentColor" /><path d="M9.6 12h2.6m-1.3-1.3 1.4 1.3-1.4 1.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 6.5v11M22 6.5v11" stroke="currentColor" strokeWidth="1.8" /><ellipse cx="18" cy="6.5" rx="4" ry="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M14 17.5a4 1.6 0 0 0 8 0" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>;
const wrapDeg = (a: number) => Math.round(((((a * 180) / Math.PI + 180) % 360) + 360) % 360 - 180);
export function VolSpinControls({ turn, onTurn, small = false, wide = false, start = TURN0 }: { turn: Turn; onTurn: (t: Turn) => void; small?: boolean; wide?: boolean; start?: Turn }): ReactElement {
  const [spin, setSpin] = useState<'x' | 'y' | 'z' | null>(null);
  const live = useRef({ turn, onTurn });
  live.current = { turn, onTurn };
  useEffect(() => {
    if (!spin) return;
    let raf = 0;
    const step = () => { const c = live.current.turn, d = 0.004; live.current.onTurn(spin === 'x' ? { ...c, ax: c.ax + d } : spin === 'z' ? { ...c, az: c.az + d } : { ...c, ay: c.ay + d }); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [spin]);
  const ic = small ? 18 : 21;
  const btn = `rounded-[0.55rem] border border-slate-700 bg-[linear-gradient(180deg,#273241,#161d27)] font-extrabold text-slate-200 shadow-[0_3px_0_#0a0e13] transition-transform active:translate-y-[2px] cursor-pointer ${small ? 'px-2 py-1 text-[0.62rem]' : 'px-2.5 py-[4.75px] text-[0.75rem]'}`;
  const on = 'border-[#38bdf8]! text-white translate-y-[2px] shadow-[0_1px_0_#38bdf8]!';
  const row = (k: 'ax' | 'ay' | 'az', name: string) => (
    <label key={k} className="contents">
      <span className="font-black text-[#bae6fd]">{name}</span>
      <input type="range" min={-180} max={180} value={wrapDeg(turn[k])} aria-label={`turn around ${name}`} className={`w-full accent-[#38bdf8] cursor-pointer ${wide ? '' : 'h-8'}`} onChange={e => { setSpin(null); onTurn({ ...turn, [k]: (+e.target.value * Math.PI) / 180 }); }} />
      {/* (Julian) the degrees 6px from their own slider, well away from the next letter */}
      <span className="-ml-0.5 text-left text-slate-400 tabular-nums">{wrapDeg(turn[k])}°</span>
    </label>
  );
  return (
    <div data-vo-controls className={`w-full flex flex-col ${wide ? 'gap-2' : 'gap-[10px]'} ${small ? 'text-[0.62rem]' : 'text-[0.75rem]'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* (Julian) on a wide card: X, Y, Z side by side, and all the buttons on one line, in two groups */}
      {/* (it. 985, Julian) a phone: each slider a 32px finger target (the bar and knob as before), the same 18px of room between the text above, X, Y, Z and the buttons below */}
      <div className={`grid items-center gap-x-2 ${wide ? 'gap-y-1' : 'gap-y-0.5'} ${wide ? 'grid-cols-[auto_1fr_3.6rem_auto_1fr_3.6rem_auto_1fr_2.8rem]' : 'grid-cols-[auto_1fr_2.8rem]'}`}>{row('ax', 'X')}{row('ay', 'Y')}{row('az', 'Z')}</div>
      <div className={`flex flex-wrap items-center justify-center gap-1.5 ${wide ? 'gap-y-2' : 'flex-col gap-2.5'}`}>
      {/* (Julian) a phone: the four in two equal columns, a little bigger; "Spin around:" on its own line, its three buttons
          below in three equal columns, the same width as the rows above */}
      <div className={wide ? 'flex flex-wrap justify-center gap-1.5' : 'grid w-full max-w-[22rem] grid-cols-2 gap-1.5 [&>button]:py-2 [&>button]:text-[0.72rem] max-[350px]:[&>button]:text-[0.64rem] [&>button]:whitespace-nowrap [&>button]:px-1.5 [&>button]:justify-center [&>button]:flex'}>
        <button type="button" className={btn} onClick={() => { setSpin(null); onTurn(start); }}>↺ Back to the start</button>
        <button type="button" className={`${btn} ${spin ? on : ''}`} onClick={() => setSpin(s => (s ? null : 'y'))}><span className="inline-flex items-center gap-1.5">{spin ? <IcStop s={ic} /> : <IcSpin s={ic} />}{spin ? 'Stop' : 'Spin slowly'}</span></button>
        <button type="button" className={btn} onClick={() => { setSpin(null); onTurn({ ...turn, ax: Math.PI / 2 - 0.05, az: 0 }); }}><span className="inline-flex items-center gap-1.5"><IcTop s={ic} />From the top</span></button>
        <button type="button" className={btn} onClick={() => { setSpin(null); onTurn({ ...turn, ax: 0, az: 0 }); }}><span className="inline-flex items-center gap-1.5"><IcSide s={ic} />From the side</span></button>
      </div>
      {wide && <span className="mx-2 h-5 w-px bg-slate-600" aria-hidden="true" />}
      <div className={wide ? 'flex flex-wrap items-center justify-center gap-1.5' : 'grid w-full max-w-[22rem] grid-cols-3 gap-1.5 [&>button]:py-2 [&>button]:text-[0.72rem]'}>
        <span className={`font-bold text-slate-400 ${wide ? '' : 'col-span-3 text-center'}`}>Spin around:</span>
        {([['y', 'its axis (Y)'], ['x', 'X'], ['z', wide ? 'Z (facing you)' : 'Z (to you)']] as const).map(([a, n]) => <button key={a} type="button" className={`${btn} ${spin === a ? on : ''} ${!wide ? 'whitespace-nowrap px-1!' : ''} ${!wide && a === 'x' ? 'text-[0.9rem]! py-1.5!' : ''}`} onClick={() => setSpin(s => (s === a ? null : a))}>{n}</button>)}
      </div>
      </div>
    </div>
  );
}
