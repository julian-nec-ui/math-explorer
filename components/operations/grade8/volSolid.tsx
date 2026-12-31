"use client";

// (refactor step E2, moved from VolSpin.tsx as it was) What is drawn in the picture of a solid: a moment of How it is built, or the solid itself — its glass, its lines and their names, its right
// triangles —, shape by shape. A function that draws, called in the same place as before: it only adds to `out`
import { type ReactElement } from 'react';
import { type PyrBase } from './pyrBases';
import { type Mark, type VolT } from './volGeo';
import { N, type V3, type Turn, frAt, type BFrame, pyrPts, type TriAnchors, angAt, PY_H, PY_E, PY_S, PY_GREY, colOf } from './volSpace';

export type DrawSolidIn = {
  frame: BFrame | null | undefined;
  glass: (F: { p: V3[]; n: V3; cap?: boolean | undefined; o?: number | undefined; c?: string | undefined; two?: number | undefined; }[]) => void;
  curve: (ps: V3[], front: (i: number) => boolean, col: string, w: number, closed?: boolean, op?: number) => void;
  seen: (n: V3) => boolean;
  c1: string;
  out: ReactElement[];
  pen: { key: number; tris: Omit<TriAnchors, "svg"> | null; };
  pts: (ps: V3[]) => string;
  k: number;
  pr: (p: V3) => V3;
  fs: number;
  vals: Record<string, string> | undefined;
  t: VolT;
  R: number;
  RB: number;
  H: number;
  circ: (y: number, rr: number) => V3[];
  level: (y: number) => number;
  SEC30: number;
  secStart: () => void;
  segs: number[][][];
  ends: Record<string, Mark[]>;
  end: (p: V3, ...cr: [V3, V3][]) => Mark;
  show: Record<string, number> | undefined;
  sv: (key: string) => number;
  tri: (a: V3, b: V3, front?: boolean, col?: string, op?: number) => void;
  clearOf: (a: V3, b: V3, by: number[][][]) => number;
  mix: (p: V3, q: V3, f: number) => V3;
  corner: (c: V3, s: number, d?: V3) => void;
  away: (a: V3, b: V3, o: V3, s: string, on: boolean, c?: string) => void;
  hl: string | undefined;
  h: number;
  r: number;
  rl: string | undefined;
  b: number;
  nv: (n: string) => string;
  putAll: () => void;
  pb: PyrBase | undefined;
  a: number;
  A: number;
  right: (c: V3, u: V3, w: V3) => void;
  al: string | undefined;
  pyK: "g" | "D" | "inv" | "o";
  rotAt: (p: V3, tu: Turn) => V3;
  st: Turn;
  seg: (p: V3, q: V3) => number;
  faint: Set<number[][]>;
  rim: Set<number[][]>;
  wait: { own: number; o: number[]; s: string; on: boolean; c: string; }[];
  placed: number[][];
  put: (s: string, cands: { p: number[]; pen: number; }[], own: number, fill: string, size: number, on: boolean) => void;
  beside: (own: number, s: string, o?: number[] | undefined, inner?: number, pf?: number, far?: boolean) => { p: number[]; pen: number; }[];
  water: number;
  disk: boolean;
  dia: boolean;
  dl: string | undefined;
  DIST: 1000000 | 1400;
  rot: (p: V3) => V3;
  /** a round side's outline as it is seen now: at which angles of its circles; where its strips begin */
  limb: number[];
  A0: number;
  /** (it. 1201) the section stands on the outline, at this angle (null: at its own fixed one) */
  eA: number | null;
  lit: { on: string; c: string; k?: number } | undefined;
  /** « Take it apart »: the height drawn whole, not dashed — the line the others are measured by */
  edge: boolean;
};

export function drawSolid({ eA, lit, edge, frame, glass, curve, seen, c1, out, pen, pts, k, pr, fs, vals, t, R, RB, H, circ, level, SEC30, secStart, segs, ends, end, show, sv, tri, clearOf, mix, corner, away, hl, h, r, rl, b, nv, putAll, pb, a, A, right, al, pyK, rotAt, st, seg, faint, rim, wait, placed, put, beside, water, disk, dia, dl, DIST, rot, limb, A0 }: DrawSolidIn) {
  if (frame) {
    // ——— a frame of "How it is built" ———
    glass(frame.faces ?? []);
    (frame.lines ?? []).forEach(L => (L.o ?? 1) > 0.01 && curve(L.p, i => { if (L.front) return L.front(i); if (L.nrm) return L.nrm(i).some(seen); if (L.nn) return L.nn.some(seen); if (!L.ring) return true; const q = L.p[i], w = L.p[(i + 1) % L.p.length], mx = (q[0] + w[0]) / 2, mz = (q[2] + w[2]) / 2, l = Math.hypot(mx, mz) || 1; return seen([mx / l, 0, mz / l]); }, L.c ?? c1, L.w ?? 2.2, !!L.closed, L.o ?? 1));
    (frame.flat ?? []).forEach(F => (F.o ?? 1) > 0.01 && out.push(<polygon key={pen.key++} points={pts(F.p)} fill="#fde68a" fillOpacity={0.55 * (F.o ?? 1)} stroke="#fff" strokeOpacity={F.o ?? 1} strokeWidth={2 * k} strokeLinejoin="round" />));
    (frame.dots ?? []).forEach(d => { const q = pr(d); out.push(<circle key={pen.key++} cx={q[0]} cy={q[1]} r={4.5 * k} fill="#fff" opacity={frame.dotO ?? 1} />); });
    (frame.labels ?? []).forEach(L0 => {
      if ((L0.o ?? 1) <= 0.01) return;
      const S = fs * (L0.z ?? 1), wide = (s: string) => (s.length * 0.29 + 0.1) * S, vz = L0.v && L0.m ? Math.min(1, L0.m[0] / wide(L0.v)) : 0, two = !!vals && L0.m !== undefined && L0.m[1] >= 1.3 * S && vz >= 0.74, one = !two && !!vals && !!L0.v && !!L0.m && L0.m[1] >= 0.6 * S && wide(`${L0.s} ${L0.v}`) <= L0.m[0];
      const q0 = pr(L0.p);
      (two ? [{ ...L0, dy: -0.58 }, { ...L0, s: L0.v!, z: (L0.z ?? 1) * vz, dy: 0.62 }] : [{ ...L0, s: one ? `${L0.s} ${L0.v}` : L0.s, dy: 0 }]).forEach(L => { const q = [q0[0], q0[1] + L.dy * S]; out.push(<text key={pen.key++} x={q[0]} y={q[1]} textAnchor={L.end ? 'end' : 'middle'} dominantBaseline="middle" fontSize={fs * (L.z ?? 1)} fontWeight={800} fill={L.ghost ? 'transparent' : L.c ?? '#fff'} aria-hidden={L.ghost || undefined} opacity={L.o ?? 1} style={L.ghost ? undefined : { paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 2.2 * k, strokeLinejoin: 'round', fontFamily: 'Inter, system-ui, sans-serif' }}>{L.s}</text>); });
    });
  } else if (t === 5) {
    // ——— (it. 1058, Julian: "the cone frustum as the cylinder, cone, pyramid: the small radius, the big one, how it is built, the
    // two radii worked out with the slant and the diagonal") a cone with its tip cut off: the big circle R at the bottom, the
    // small one at the top; its right triangles: the drop from the top edge straight down (as long as h), R − r on the floor
    // and the slant g on the side; or the drop from the top edge on the far side, R + r across the floor and the diagonal D
    // inside. All fixed in the shape at SEC30, like the cylinder's (they turn with it) ———
    const sl = Math.atan2(R - RB, H);
    const sideN = (i: number): V3 => { const m = A0 + ((i + 0.5) / N) * 2 * Math.PI; return [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)]; };
    const F: { p: V3[]; n: V3; cap?: boolean }[] = [];
    for (let i = 0; i < N; i++) { const a0 = A0 + (i / N) * 2 * Math.PI, b0 = A0 + ((i + 1) / N) * 2 * Math.PI; F.push({ p: [[R * Math.cos(a0), -H / 2, R * Math.sin(a0)], [R * Math.cos(b0), -H / 2, R * Math.sin(b0)], [RB * Math.cos(b0), H / 2, RB * Math.sin(b0)], [RB * Math.cos(a0), H / 2, RB * Math.sin(a0)]], n: sideN(i) }); }
    F.push({ p: circ(H / 2, RB), n: [0, 1, 0], cap: true }, { p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
    glass(F);
    curve(circ(-H / 2, R), i => seen(sideN(i)) || seen([0, -1, 0]), c1, 2.2);
    curve(circ(H / 2, RB), i => seen(sideN(i)) || seen([0, 1, 0]), c1, 2.2);
    const sides2: number[][][] = [];
    for (const q of limb) { const sd: V3[] = [[R * Math.cos(q), -H / 2, R * Math.sin(q)], [RB * Math.cos(q), H / 2, RB * Math.sin(q)]]; curve(sd, () => true, c1, 2.2, false); sides2.push(sd.map(p => pr(p))); }
    // (it. 1200) its lines stand 18° further round than the other solids': the slant g well inside the outline, not along it
    const SEC = eA ?? SEC30 - Math.PI / 10, lv = level(-H / 2), ec = Math.cos(SEC), es = Math.sin(SEC), at = (rr: number, y: number): V3 => [rr * ec, y, rr * es], lo = -H / 2, hi = H / 2;
    secStart();
    // the slant g and its drop: on the side where R goes; with l (from the top's centre, over R) on the other side, so the two triangles stand apart
    const sg = pyK === 'o' ? -1 : 1, Bc: V3 = [0, lo, 0], T: V3 = [0, hi, 0], E = at(R, lo), Et = at(sg * RB, hi), Eg = at(sg * R, lo), Fg = at(sg * RB, lo), Eo = at(-RB, hi), Fo = at(-RB, lo);
    segs.push(...sides2); sides2.forEach(q => rim.add(q));
    // (no word across the two circles either; the far side of the base, dashed, and the level radius count less)
    for (let i = 0; i < 36; i++) { const low = [i, i + 1].map(j => pr([R * Math.cos((j / 18) * Math.PI), lo, R * Math.sin((j / 18) * Math.PI)])), m = ((i + 0.5) / 18) * Math.PI; segs.push([i, i + 1].map(j => pr([RB * Math.cos((j / 18) * Math.PI), hi, RB * Math.sin((j / 18) * Math.PI)])), low); if (!seen([Math.cos(m), 0, Math.sin(m)])) faint.add(low); }
    const S = (p: V3, q: V3) => [pr(p), pr(q)], lvE: V3 = [R * Math.cos(lv), lo, R * Math.sin(lv)], hS = S(T, Bc), lvS = S(Bc, lvE); segs.push(lvS); faint.add(lvS);
    // (it. 1200, Julian: "the radii of one circle in one colour") the level one too, out to the outline
    if (eA === null) tri(Bc, lvE, false, PY_E, sv('R') > 0 ? 0.9 * clearOf(Bc, lvE, [S(Bc, E), ...(sg < 0 ? [S(Bc, Eg)] : [])]) : 0.9);
    pen.tris = { tris: { g: [pr(Et), pr(Fg), pr(Eg)], D: [pr(Eo), pr(Fo), pr(E)], l: [pr(T), pr(Bc), pr(E)] } };
    const cross = (y: number, rr: number): [V3, V3][] => [[[-rr, y, 0], [rr, y, 0]], [[0, y, -rr], [0, y, rr]]];
    Object.assign(ends, { h: [end(T, ...cross(hi, RB)), end(Bc, ...cross(lo, R))], R: [end(Bc, ...cross(lo, R)), end(E)], r: [end(T, ...cross(hi, RB)), end(Et)], g: [end(Et), end(Eg)], hg: [end(Et), end(Fg)], D: [end(Eo), end(E)], hD: [end(Eo), end(Fo)], d: [end(Fo), end(E)], l: [end(T, ...cross(hi, RB)), end(E)] });
    Object.keys(ends).forEach(k2 => { if (!show && !(sv(k2) > 0)) delete ends[k2]; });
    const gSeen = seen([sg * ec * Math.cos(sl), Math.sin(sl), sg * es * Math.cos(sl)]), top = seen([0, 1, 0]);
    const oG = clearOf(Et, Fg, [hS, ...sides2]), oD = clearOf(Eo, Fo, [hS, ...sides2, ...(sv('hg') > 0 ? [S(Et, Fg)] : [])]);
    if (sv('h') > 0) tri(T, mix(T, Bc, sv('h')), edge, PY_H);
    if (sv('d') > 0) tri(Fo, mix(Fo, E, sv('d')), false, PY_S);
    if (sv('R') > 0) tri(Bc, mix(Bc, E, sv('R')), false, PY_E);
    if (sg < 0 && sv('hg') > 0) tri(Bc, mix(Bc, Eg, sv('hg')), false, PY_E);
    if (sv('r') > 0) tri(T, mix(T, Et, sv('r')), top, PY_S);
    if (sv('hD') > 0) tri(T, mix(T, Eo, sv('hD')), top, PY_S);
    if (sv('hg') > 0) tri(Et, mix(Et, Fg, sv('hg')), false, PY_H, oG);
    if (sv('g') > 0) tri(Et, mix(Et, Eg, sv('g')), gSeen || eA !== null, colOf('g'), gSeen || eA !== null ? 1 : clearOf(Et, Eg, sides2));
    if (sv('hD') > 0) tri(Eo, mix(Eo, Fo, sv('hD')), false, PY_H, oD);
    if (sv('D') > 0) tri(Eo, mix(Eo, E, sv('D')), false, colOf('D'), clearOf(Eo, E, [hS, ...sides2]));
    // (it. 1059, Julian: "from the centres of the two circles to the big one's edge: Pythagoras with h, R and that line")
    if (sv('l') > 0) tri(T, mix(T, E, sv('l')), false, colOf('l'), clearOf(T, E, [hS, ...sides2]));
    const cz = Math.min(R, H) * 0.14;
    if (sv('h') >= 1 && sv('R') >= 1) corner(Bc, cz, [ec, 0, es]);
    if (sv('hg') >= 1 && oG > 0.5) corner(Fg, cz, [sg * ec, 0, sg * es]);
    if (sv('hD') >= 1 && oD > 0.5) corner(Fo, cz, [ec, 0, es]);
    away(Bc, T, E, hl ?? `h = ${h}`, sv('h') >= 1);
    away(Bc, E, T, `R = ${r}`, sv('R') >= 1);
    away(T, Et, Bc, rl ?? `r = ${b}`, sv('r') >= 1);
    if (sv('g') > 0) away(Et, Eg, Bc, nv('g'), sv('g') >= 1);
    if (sv('D') > 0) away(Eo, E, T, nv('D'), sv('D') >= 1);
    if (sv('l') > 0) away(T, E, Bc, nv('l'), sv('l') >= 1);
    if (sv('hg') > 0) segs.push(S(Et, Fg)); if (sv('hD') > 0) segs.push(S(Eo, Fo));
    putAll();
  } else if (t >= 3) {
    // ——— the cube and the square pyramid: corners, faces (outward normals), edges between two faces ———
    // (it. 964) the pyramid on any base: its corners (real lengths) scaled like the square's, a little smaller if wider
    const bp = t === 4 || t === 6 ? pyrPts(pb, a, A) : [];
    const nb = bp.length;
    const lo6 = -H / 2, hi6 = H / 2;
    const V: V3[] = t === 3 ? [[-A, -A, -A], [A, -A, -A], [A, -A, A], [-A, -A, A], [-A, A, -A], [A, A, -A], [A, A, A], [-A, A, A]]
      : t === 6 ? [...bp.map(q => [q[0], lo6, q[1]] as V3), ...bp.map(q => [(q[0] * RB) / A, hi6, (q[1] * RB) / A] as V3)] : [...bp.map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]];
    const FI = t === 6 ? [[...Array(nb).keys()], [...Array(nb).keys()].map(i => nb + nb - 1 - i), ...[...Array(nb).keys()].map(i => [i, (i + 1) % nb, nb + ((i + 1) % nb), nb + i])] : t === 3 ? [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]] : [[...Array(nb).keys()], ...[...Array(nb).keys()].map(i => [i, nb, (i + 1) % nb])];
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
    // (it. 993, Julian: thinner) a pyramid on a picked base: its edges thinner, and the edge that is e drawn as e (orange)
    const pv = t === 4 && pb ? pb.view : null;
    const seg2: number[][][] = [], edgeIx = new Map<string, number>();
    E.forEach((e, kk) => {
      // (it. 1013, Julian: a dashed line has nothing behind it) an edge that a line is drawn on: only what is not drawn yet
      const rest = (from: V3, to: V3, how: number) => { if (how < 1) curve([mix(from, to, how), to], () => e.f.some(fi => seen(faces[fi].n)), c1, pv ? 1.4 : 2.2, false); };
      if (t === 3 && e.v.includes(2) && e.v.includes(6) && sv('a') > 0) { rest(V[6], V[2], sv('a')); return; }
      if (pv) { const p = pr(V[e.v[0]]), q = pr(V[e.v[1]]); edgeIx.set(kk, seg2.length); seg2.push([p, q]); if (e.v.includes(nb) && e.v.includes(pv.vi % nb) && sv('e') > 0) { rest(V[nb], V[pv.vi % nb], sv('e')); return; } }
      const vis = e.f.some(fi => seen(faces[fi].n)); curve([V[e.v[0]], V[e.v[1]]], () => vis, c1, pv ? 1.4 : 2.2, false);
    });
    secStart();
    if (t === 3) {
      // the bottom diagonal d, the vertical edge a, the long diagonal D: a right triangle
      const P0 = V[0], P2 = V[2], P6 = V[6];
      pen.tris = { tris: { d: [pr(V[0]), pr(V[1]), pr(V[2])], D: [pr(P6), pr(P2), pr(P0)] } };
      Object.assign(ends, { d: [end(P0), end(P2)], a: [end(P6), end(P2)], D: [end(P6), end(P0)] });
      if (sv('d') > 0) tri(P0, mix(P0, P2, sv('d')), seen([0, -1, 0]), colOf('d'));
      if (sv('a') > 0) tri(P6, mix(P6, P2, sv('a')), seen(faces[3].n) || seen(faces[4].n), '#fff');
      if (sv('D') > 0) tri(P6, mix(P6, P0, sv('D')), false, colOf('D'));
      const s = A * 0.29, d: V3 = [-Math.SQRT1_2, 0, -Math.SQRT1_2];
      if (sv('d') >= 1 && sv('a') >= 1) right(P2, [0, s, 0], [d[0] * s, 0, d[2] * s]);
      away(P2, P6, P0, al ?? `a = ${a}`, sv('a') >= 1);
      if (sv('d') > 0 || show) away(P0, P2, P6, nv('d'), sv('d') >= 1);
      if (sv('D') > 0 || show) away(P0, P6, P2, nv('D'), sv('D') >= 1);
      putAll();
    } else if (t === 6) {
      // ——— (it. 1058–1059) the pyramid frustum on any base: the top the same shape, smaller (×k), right above. From the centres:
      // h joins O and O′; r from O to the middle M of a side, r′ from O′ to the middle M′ of the top's — the right trapezoid O M M′ O′
      // —, the drop from M′ straight down (as long as h) and the slanted height s from M′ to M on that face; or R, R′ to a corner
      // and its drop, and the edge e; or l from O′ to a bottom corner over R ———
      const id5 = pb?.id, kk = RB / A, vw = pb && frAt(pb, { a, b, h, py: pyK }), fi = (vw?.fi ?? 2) % nb, vi = (vw?.vi ?? 2) % nb;
      const O: V3 = [0, lo6, 0], T6: V3 = [0, hi6, 0], P1 = V[fi], P2 = V[(fi + 1) % nb];
      const ex6 = P2[0] - P1[0], ez6 = P2[2] - P1[2], tt = -(P1[0] * ex6 + P1[2] * ez6) / (ex6 * ex6 + ez6 * ez6), M: V3 = [P1[0] + ex6 * tt, lo6, P1[2] + ez6 * tt];
      const Mt: V3 = [M[0] * kk, hi6, M[2] * kk], Fs: V3 = [Mt[0], lo6, Mt[2]], Vc = V[vi], Vt = V[nb + vi], Fe: V3 = [Vt[0], lo6, Vt[2]];
      pen.tris = { tris: { s: [pr(Mt), pr(Fs), pr(M)], e: [pr(Vt), pr(Fe), pr(Vc)], l: [pr(T6), pr(O), pr(Vc)] } };
      const co = end(O), ct = end(T6);
      Object.assign(ends, { h: [ct, co], rb: [co, end(M)], rt: [ct, end(Mt)], g: [end(Mt), end(M)], hg: [end(Mt), end(Fs)], Rb: [co, end(Vc)], Rt: [ct, end(Vt)], D: [end(Vt), end(Vc)], hD: [end(Vt), end(Fe)], l: [ct, end(Vc)] });
      Object.keys(ends).forEach(k2 => { if (!show && !(sv(k2) > 0)) delete ends[k2]; });
      const sSeen = seen(faces[2 + fi].n), eSeen = seen(faces[2 + vi].n) || seen(faces[2 + ((vi + nb - 1) % nb)].n);
      const ln6 = (p0: V3, q0: V3, key6: string, col: string, solid = false, w = 2, op = 1) => { const f = sv(key6); if (f <= 0 || op <= 0.02) return; const p = pr(p0), q = pr(mix(p0, q0, f)); out.push(<line key={pen.key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={(solid ? w : w * 0.95) * k} strokeDasharray={solid ? undefined : `${6 * k} ${4 * k}`} strokeLinecap={solid ? 'round' : 'butt'} opacity={op} />); };
      // (it. 1200) the drops go out where, turned, they come to lie along h, an edge up the side, or each other
      const S6 = (p: V3, q: V3) => [pr(p), pr(q)], up6 = [...Array(nb).keys()].map(j => S6(V[j], V[nb + j])), oG = clearOf(Mt, Fs, [S6(T6, O), ...up6]), oD = clearOf(Vt, Fe, [S6(T6, O), ...up6, ...(sv('hg') > 0 ? [S6(Mt, Fs)] : [])]);
      // (it. 1107: its edges too: no word on one of them)
      E.forEach(e => segs.push([pr(V[e.v[0]]), pr(V[e.v[1]])]));
      if ((id5 === 'penta' || id5 === 'hexa') && (show ? (show.tri1 ?? 0) > 0 : !!vals && sv('rb') > 0)) out.push(<polygon key={pen.key++} points={pts([O, V[fi], V[(fi + 1) % nb]])} fill={PY_S} fillOpacity={0.2} stroke="none" />);
      ln6(T6, O, 'h', PY_H, edge);
      ln6(O, M, 'rb', PY_S); ln6(T6, Mt, 'rt', PY_S, seen([0, 1, 0]));
      ln6(Mt, Fs, 'hg', PY_H, false, 2, oG); ln6(Mt, M, 'g', colOf('s'), sSeen, 2.2);
      ln6(O, Vc, 'Rb', PY_E); ln6(T6, Vt, 'Rt', PY_E, seen([0, 1, 0]));
      ln6(Vt, Fe, 'hD', PY_H, false, 2, oD); ln6(Vt, Vc, 'D', colOf('e'), eSeen, 2.2);
      ln6(T6, Vc, 'l', colOf('l'));
      const cz = Math.min(A, H) * 0.14, unit = (p: V3, q: V3): V3 => { const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
      const mk6 = (c: V3, u: V3, w: V3) => right(c, u.map(v => v * cz) as V3, w.map(v => v * cz) as V3);
      if (sv('h') >= 1 && sv('rb') >= 1) mk6(O, [0, 1, 0], unit(O, M));
      if (sv('h') >= 1 && sv('Rb') >= 1 && sv('rb') <= 0) mk6(O, [0, 1, 0], unit(O, Vc));
      if (sv('hg') >= 1 && oG > 0.5) mk6(Fs, [0, 1, 0], unit(Fs, M));
      if (sv('hD') >= 1 && oD > 0.5) mk6(Fe, [0, 1, 0], unit(Fe, Vc));
      [[O, PY_H, sv('h') >= 1], [T6, PY_H, sv('h') >= 1]].forEach(([p0, c, on]) => { if (on) { const q = pr(p0 as V3); out.push(<circle key={pen.key++} cx={q[0]} cy={q[1]} r={2.4 * k} fill={c as string} />); } });
      // the words: the bottom edge(s) as the pyramid's, b on the top for a square, then the lines'
      // (it. 1112: each number on a side of its own length — of its equal ones the nearest to us, not the one with M —, and the same side on top, half as
      // long; a rhombus: its numbers are its two diagonals, thin and grey on the floor)
      const nearE = (L: number[]) => L.map(j => ({ j, y: -rotAt(mix(V[j], V[(j + 1) % nb], 0.5), st)[1] - (j === fi && sv('rb') > 0 ? 1e4 : 0) })).sort((x, y) => y.y - x.y)[0].j;
      // (on top: not the side the line h runs behind — h stands at x = 0 —, nor one where r′ or R′ ends)
      const used = (j: number) => ((pyK === 'D' || pyK === 'o') && (j === vi || (j + 1) % nb === vi)) || j === fi;
      const topE = (L: number[]) => L.map(j => { const p = rotAt(V[nb + j], st), q = rotAt(V[nb + ((j + 1) % nb)], st), mx = (p[0] + q[0]) / 2; return { j, y: -(p[1] + q[1]) / 2 - (Math.abs(mx) < 0.3 * Math.abs(p[0] - q[0]) ? 1e4 : 0) - (used(j) ? 1e4 : 0) }; }).sort((x, y) => y.y - x.y)[0].j;
      const allE = [...Array(nb).keys()], id6 = pb?.id ?? 'square';
      if (id6 === 'rhombus' && pb) {
        const p4 = V.slice(0, 4).map(q => pr(q));
        [[1, 3, `d₁ = ${a + 2}`], [2, 0, `d₂ = ${a}`]].forEach(([i, j2, txt]) => { const p = p4[i as number], q = p4[j2 as number]; if (sv('a') <= 0) return; out.push(<line key={pen.key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#94a3b8" strokeWidth={1 * k} strokeDasharray={`${4 * k} ${4 * k}`} opacity={0.75} />); const far = i === vi || i === (vi + 2) % 4 ? (vi + 2) % 4 : i as number; const own = seg(O, V[far]); faint.add(segs[own]); wait.push({ own, o: pr(T6), s: txt as string, on: sv('a') >= 1, c: '#cbd5e1' }); });
      } else {
        const lab6: [number[], string][] = id6 === 'square' || !pb ? [[allE, `a = ${a}`]] : pb.edges(a).map(([i0, txt]) => [id6 === 'tri' ? [i0] : id6 === 'rect' ? [i0, (i0 + 2) % nb] : allE, txt]);
        lab6.forEach(([L, txt], n6) => {
          const eb = nearE(L), et = topE(L);
          away(V[eb], V[(eb + 1) % nb], O, n6 ? txt : al ?? txt, sv('a') >= 1, '#fff');
          if (n6) return;
          const m6 = /^(\S+) = ([\d.]+)$/.exec(txt);
          away(V[nb + et], V[nb + ((et + 1) % nb)], T6, id6 === 'square' || !m6 ? `b = ${b}` : `${m6[1]}′ = ${+(Number(m6[2]) * kk).toFixed(2)}`, id6 === 'square' ? sv('b') >= 1 : sv('b') >= 1 && sv('a') >= 1, '#fff');
        });
      }
      away(T6, O, M, hl ?? `h = ${h}`, sv('h') >= 1);
      if (sv('rb') > 0) away(O, M, T6, nv('r'), sv('rb') >= 1);
      if (vals?.c && sv('rb') > 0) away(P1, P2, O, `c ${vals.c}`, !show || (show['=c'] ?? 0) > 0, '#fff');
      if (sv('rt') > 0) away(T6, Mt, O, nv('r′'), sv('rt') >= 1);
      if (sv('g') > 0) away(Mt, M, O, nv('s'), sv('g') >= 1);
      if (sv('Rb') > 0) away(O, Vc, T6, nv('R'), sv('Rb') >= 1);
      if (sv('Rt') > 0) away(T6, Vt, O, nv('R′'), sv('Rt') >= 1);
      if (sv('D') > 0) away(Vt, Vc, O, nv('e'), sv('D') >= 1);
      if (sv('l') > 0) away(T6, Vc, O, nv('l'), sv('l') >= 1);
      if (sv('hg') > 0) segs.push(S6(Mt, Fs)); if (sv('hD') > 0) segs.push(S6(Vt, Fe));
      putAll();
    } else if (pv && pb) {
      // ——— (it. 993, Julian — mock-ups "pyramid: all bases, best view" v1…v6) the pyramid on any base, its right
      // triangles inside: the height h (purple), R from the centre O to a corner and the edge e over it (orange), r from
      // O straight to a side and the slanted height s over it (green) — dashed inside the pyramid, e and s solid on a face
      // we see, dashed behind; the base's diagonals / radii thin and grey (as Julian picked them for each base); the right
      // angles at O and M; every word put where it stands clearest, beside its own line ———
      const T0 = V[nb], O: V3 = [0, -H / 2, 0], vi = pv.vi % nb, fi = pv.fi % nb, Vi = V[vi], P1 = V[fi], P2 = V[(fi + 1) % nb];
      const ex = P2[0] - P1[0], ez = P2[2] - P1[2], tt = -(P1[0] * ex + P1[2] * ez) / (ex * ex + ez * ez), M: V3 = [P1[0] + ex * tt, -H / 2, P1[2] + ez * tt];
      pen.tris = { tris: { e: [pr(T0), pr(O), pr(Vi)], s: [pr(T0), pr(O), pr(M)] } };
      // (the centre O shown by the base's diagonals, where it has them)
      const co = nb === 4 ? end(O, [V[0], V[2]], [V[1], V[3]]) : end(O);
      Object.assign(ends, { h: [end(T0), co], R: [co, end(Vi)], e: [end(T0), end(Vi)], r: [co, end(M)], s: [end(T0), end(M)] });
      // (the radius / half diagonal left out: worked out once, on the pyramid as it first shows itself — it stays the same
      // line while turned)
      let skip = -1;
      if (pv.extra === 'tri' || pv.extra === 'hex') {
        const s2 = bp.map(q => { const w = rotAt([q[0], -H / 2, q[1]], st); return [w[0], -w[1]]; });
        let best = Infinity;
        s2.forEach((p, i) => { if (i === vi) return; const g = pv.extra === 'hex' ? p[0] : angAt(p, s2[(i + 1) % nb], s2[(i + nb - 1) % nb]); if (g < best) { best = g; skip = i; } });
      }
      const ln = (p0: V3, q0: V3, col: string, w: number, solid: boolean): number => {
        const p = pr(p0), q = pr(q0); seg2.push([p, q]); if (col === PY_GREY) faint.add(seg2[seg2.length - 1]);
        out.push(<line key={pen.key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={(solid ? w : w * 0.95) * k} strokeDasharray={solid ? undefined : `${6 * k} ${4 * k}`} strokeLinecap={solid ? 'round' : 'butt'} />);
        return seg2.length - 1;
      };
      type Lb = { s: string; own: number; c: string; on: boolean };
      const labs: Lb[] = [];
      // the base's own lines (a rhombus: its diagonals are its numbers, drawn with them)
      const dgv = pb.id === 'rhombus' ? Math.max(sv('a'), sv('R')) : sv('R');
      if (dgv > 0) {
        if (pv.extra === 'diag') {
          // (it. 1013: the half that R goes along is R's alone once R is drawn)
          const [d2b, d1, d2, d1b] = [0, 1, 2, 3].map(i => (i === vi && sv('R') > 0 ? (seg2.push([pr(O), pr(V[i])]), seg2.length - 1) : ln(O, mix(O, V[i], dgv), PY_GREY, 1, false)));
          if (pb.id === 'rhombus' && sv('a') >= 1) { labs.push({ s: `d₁ = ${a + 2}`, own: vi === 1 ? d1b : d1, c: '#cbd5e1', on: true }, { s: `d₂ = ${a}`, own: vi === 2 ? d2b : d2, c: '#cbd5e1', on: true }); }
        } else if (pv.extra !== 'none') for (let i = 0; i < nb; i++) if (i !== vi && i !== skip) ln(O, mix(O, V[i], dgv), PY_GREY, 1, false);
      }
      const eSeen = seen(faces[1 + vi].n) || seen(faces[1 + ((vi + nb - 1) % nb)].n), sSeen = seen(faces[1 + fi].n);
      if ((pb.id === 'penta' || pb.id === 'hexa') && (show ? (show.tri1 ?? 0) > 0 : !!vals)) out.push(<polygon key={pen.key++} points={pts([O, P1, P2])} fill={PY_S} fillOpacity={0.2} stroke="none" />);
      const iR = sv('R') > 0 ? ln(O, mix(O, Vi, sv('R')), PY_E, 1.9, false) : -1;
      const ir = sv('r') > 0 ? ln(O, mix(O, M, sv('r')), PY_S, 1.9, false) : -1;
      const ih = sv('h') > 0 ? ln(T0, mix(T0, O, sv('h')), PY_H, edge ? 2.2 : 1.9, edge) : -1;
      const ie = sv('e') > 0 ? ln(T0, mix(T0, Vi, sv('e')), colOf('e'), 2, eSeen) : -1;
      const is = sv('s') > 0 ? ln(T0, mix(T0, M, sv('s')), colOf('s'), 2, sSeen) : -1;
      // the right angles: h on the base at O, r on the side at M
      const unit = (p: V3, q: V3): V3 => { const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
      const mark = (c: V3, u: V3, w: V3) => { const z = Math.min(A, H) * 0.18; right(c, u.map(v => v * z) as V3, w.map(v => v * z) as V3); };
      if (sv('h') >= 1 && sv('r') >= 1) mark(O, [0, 1, 0], unit(O, M));
      if (sv('r') >= 1 && sv('s') >= 1) mark(M, unit(M, O), unit(P1, P2));
      const spots: [V3, string, string, boolean][] = [[O, PY_H, 'O', sv('h') >= 1 || sv('R') >= 1], [M, PY_S, 'M', sv('r') >= 1]];
      spots.forEach(([p0, c, , on]) => { const q = pr(p0); placed.push([q[0], q[1], 3 * k, 3 * k]); if (on) out.push(<circle key={pen.key++} cx={q[0]} cy={q[1]} r={2.4 * k} fill={c} />); });
      // (it. 1025) every line, drawn or still to come: whole, in its place
      seg2.forEach((g, i) => { if (![iR, ir, ih, ie, is].includes(i)) segs.push(g); });
      const of = (i: number) => segs.findIndex(g => g === seg2[i]);
      const [jh, jR, je, jr, js] = [seg(T0, O), seg(O, Vi), seg(T0, Vi), seg(O, M), seg(T0, M)];
      // (the base's numbers first: on its outer edges they have the fewest places to go)
      const L2: { own: number; s: string; c: string; on: boolean; pf?: number }[] = labs.map(l => ({ ...l, own: of(l.own) }));
      // (it. 1025) of its equal sides, the one nearest to us — not the one with M, r and s —: a word on a side at the back
      // stood in the middle of the pyramid, by h
      const equal = (i: number) => (pb.id === 'tri' ? [i] : pb.id === 'rect' || pb.id === 'para' ? [i, (i + 2) % nb] : [...Array(nb).keys()]);
      const near = (i: number) => { const m = rotAt(mix(V[i], V[(i + 1) % nb], 0.5), st); return -m[1] - (i === fi ? 1e4 : 0); };
      pb.edges(a).forEach(([i0, txt]) => { const i = equal(i0).reduce((b, x) => (near(x) > near(b) ? x : b)); const j = edgeIx.get([...E.keys()].find(kk => { const v = E.get(kk)!.v; return v.includes(i) && v.includes((i + 1) % nb); }) ?? ''); if (j !== undefined) L2.unshift({ s: al ?? txt, own: of(j), c: '#fff', on: sv('a') >= 1 }); });
      // (it. 1112) the slanted side r stands on: r is worked out from it
      if (vals?.c && (sv('r') > 0 || show)) { const j = edgeIx.get([...E.keys()].find(kk => { const v = E.get(kk)!.v; return v.includes(fi) && v.includes((fi + 1) % nb); }) ?? ''); if (j !== undefined) L2.push({ s: `c ${vals.c}`, own: of(j), c: '#fff', on: !show || (show['=c'] ?? 0) > 0, pf: 0.3 }); }
      // (it. 1043) from the top: h high up its line, s lower, e lower still; on the base: r near O, R farther out
      L2.push({ s: hl ?? `h = ${h}`, own: jh, c: PY_H, on: ih >= 0 && sv('h') >= 1, pf: 0.42 });
      if (sv('R') > 0 || sv('e') > 0 || show) L2.push({ s: nv('R'), own: jR, c: PY_E, on: iR >= 0 && sv('R') >= 1, pf: 0.68 }, { s: nv('e'), own: je, c: colOf('e'), on: ie >= 0 && sv('e') >= 1, pf: 0.72 });
      if (sv('r') > 0 || sv('s') > 0 || show) L2.push({ s: rl ?? nv('r'), own: jr, c: PY_S, on: ir >= 0 && sv('r') >= 1, pf: 0.42 }, { s: nv('s'), own: js, c: colOf('s'), on: is >= 0 && sv('s') >= 1, pf: 0.5 });
      L2.forEach(l => { const g = segs[l.own]; if (g && Math.hypot(g[1][0] - g[0][0], g[1][1] - g[0][1]) / k >= 20) put(l.s, beside(l.own, l.s, undefined, 5, l.pf ?? 0.5), l.own, l.c, fs, l.on); });
      spots.forEach(([p0, c, txt, on]) => {
        const q = pr(p0), cands: { p: number[]; pen: number }[] = [];
        for (let i = 0; i < 12; i++) { const an = (i / 12) * 2 * Math.PI; [0.8, 1.15, 1.6].forEach((m, mi) => cands.push({ p: [q[0] + Math.cos(an) * fs * m + Math.cos(an) * 4 * k, q[1] + Math.sin(an) * fs * m + Math.sin(an) * 4 * k], pen: mi * 1.5 * k })); }
        put(txt, cands, -1, c, fs * 0.9, on);
      });
    } else {
      // the height (top → centre of the base), the line to the middle of a side, the slanted height s
      const T0 = V[4], O: V3 = [0, -H / 2, 0], M: V3 = [A, -H / 2, 0];
      const co = end(O, [V[0], V[2]], [V[1], V[3]]);
      Object.assign(ends, { h: [end(T0), co], s: [end(T0), end(M)] });
      if (sv('h') > 0) tri(T0, mix(T0, O, sv('h')), edge, PY_H);
      if (sv('s') > 0) { tri(O, mix(O, M, sv('s')), seen([0, -1, 0]), PY_S); tri(T0, mix(T0, M, sv('s')), seen(faces[2].n), colOf('s')); }
      if (sv('h') >= 1 && sv('s') >= 1) corner(O, Math.min(A, H) * 0.24);
      away(V[2], V[3], O, al ?? `a = ${a}`, sv('a') >= 1);
      away(T0, O, M, hl ?? `h = ${h}`, sv('h') >= 1);
      if (sv('s') > 0) { away(O, M, T0, `a/2 = ${a / 2}`, sv('s') >= 1); away(T0, M, O, 's', sv('s') >= 1); }
      putAll();
    }
  } else {
  // the glass faces, back ones first; light from the top left
  type F = { p: V3[]; n: V3; cap?: boolean };
  const F: F[] = [];
  if (t === 0) {
    for (let i = 0; i < N; i++) { const a = A0 + (i / N) * 2 * Math.PI, b = A0 + ((i + 1) / N) * 2 * Math.PI; F.push({ p: [[R * Math.cos(a), -H / 2, R * Math.sin(a)], [R * Math.cos(b), -H / 2, R * Math.sin(b)], [R * Math.cos(b), H / 2, R * Math.sin(b)], [R * Math.cos(a), H / 2, R * Math.sin(a)]], n: [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)] }); }
    F.push({ p: circ(H / 2, R), n: [0, 1, 0], cap: true }, { p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
  } else if (t === 1) {
    const sl = Math.atan2(R, H);
    for (let i = 0; i < N; i++) { const a = A0 + (i / N) * 2 * Math.PI, b = A0 + ((i + 1) / N) * 2 * Math.PI, m = (a + b) / 2; F.push({ p: [[R * Math.cos(a), -H / 2, R * Math.sin(a)], [R * Math.cos(b), -H / 2, R * Math.sin(b)], [0, H / 2, 0]], n: [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)] }); }
    F.push({ p: circ(-H / 2, R), n: [0, -1, 0], cap: true });
  } else {
    const M = 18, P = (th: number, f: number): V3 => [R * Math.cos(th) * Math.cos(f), R * Math.sin(th), R * Math.cos(th) * Math.sin(f)];
    for (let j = 0; j < M; j++) for (let i = 0; i < N / 2; i++) { const t1 = -Math.PI / 2 + (j / M) * Math.PI, t2 = -Math.PI / 2 + ((j + 1) / M) * Math.PI, a = A0 + (i / (N / 2)) * 2 * Math.PI, b = A0 + ((i + 1) / (N / 2)) * 2 * Math.PI, tm = (t1 + t2) / 2, fm = (a + b) / 2; F.push({ p: [P(t1, a), P(t1, b), P(t2, b), P(t2, a)], n: [Math.cos(tm) * Math.cos(fm), Math.sin(tm), Math.cos(tm) * Math.sin(fm)] }); }
  }
  glass(F);
  // (it. 1025, lessons: as in the flat picture) the water in it; the base lit
  if (t === 0 && water > 0) {
    const top = -H / 2 + H * Math.min(1, water), q = (rr: number, y: number) => circ(y, rr), lo = q(R * 0.985, -H / 2), up = q(R * 0.985, top);
    glass([...lo.map((p, i) => { const j = (i + 1) % N, m = A0 + ((i + 0.5) / N) * 2 * Math.PI; return { p: [p, lo[j], up[j], up[i]], n: [Math.cos(m), 0, Math.sin(m)] as V3, c: '#38bdf8', o: 1.1 }; }), { p: up, n: [0, 1, 0] as V3, cap: true, c: '#bae6fd', o: 2 }]);
  }
  if (disk && t !== 2) out.push(<polygon key={pen.key++} points={pts(circ(-H / 2, R))} fill="#38bdf8" fillOpacity={0.5} stroke="#e0f2fe" strokeWidth={2 * k} />);

  if (t !== 2) {
    const sl = Math.atan2(R, H);
    const sideN = (i: number): V3 => { const m = A0 + ((i + 0.5) / N) * 2 * Math.PI; return t === 0 ? [Math.cos(m), 0, Math.sin(m)] : [Math.cos(m) * Math.cos(sl), Math.sin(sl), Math.sin(m) * Math.cos(sl)]; };
    curve(circ(-H / 2, R), i => seen(sideN(i)) || seen([0, -1, 0]), c1, 2.2);
    if (t === 0) curve(circ(H / 2, R), i => seen(sideN(i)) || seen([0, 1, 0]), c1, 2.2);
    const sides2: number[][][] = [];
    for (const a of limb) { const sd: V3[] = [[R * Math.cos(a), -H / 2, R * Math.sin(a)], t === 0 ? [R * Math.cos(a), H / 2, R * Math.sin(a)] : [0, H / 2, 0]]; curve(sd, () => true, c1, 2.2, false); sides2.push(sd.map(p => pr(p))); }
    // the diameters (on a face: solid when that face is seen), the white one only up to the centre
    // (it. 1036, Julian: "the radius from one side across, square to the sides, not slanting") the radius out to the circle's
    // rightmost point as it is seen — level on the screen, where the side starts up; the white half the other way
    // (it. 1040, Julian: "the section turns with the shape; at the start a third of the first quadrant, 30°, counter-clockwise as
    // seen from above, dotted, r on it") the radius of the right triangle is fixed in the shape at SEC30 — it turns with it;
    // the level radius of it. 1036 (square to the sides) stays, white and dotted
    const lv = level(-H / 2), ea = eA ?? SEC30, ec = Math.cos(ea), es = Math.sin(ea), ta = level(H / 2);
    secStart();
    // (it. 1200, Julian: "the radii of one circle in one colour, not one white and one green") as r; where the two come together it goes out
    const lvE: V3 = [R * Math.cos(lv), -H / 2, R * Math.sin(lv)];
    if (eA === null) tri([0, -H / 2, 0], lvE, false, PY_S, 0.9 * (sv('r') > 0 ? clearOf([0, -H / 2, 0], lvE, [[pr([0, -H / 2, 0]), pr([R * ec, -H / 2, R * es])]]) : 1));
    if (t === 0 && eA === null) curve([[-R * Math.cos(ta), H / 2, -R * Math.sin(ta)], [R * Math.cos(ta), H / 2, R * Math.sin(ta)]], () => seen([0, 1, 0]), PY_S, 1.6, false);
    const B: V3 = [0, -H / 2, 0], T: V3 = [0, H / 2, 0], E: V3 = [R * ec, -H / 2, R * es];
    segs.push(...sides2);
    // (it. 1170) the two white lines count too (the base's dotted one less): a cylinder's « D ≈ … » stood right on the one at the top, struck through
    if (t === 0 && eA === null) { const wl = [[[-R * Math.cos(ta), H / 2, -R * Math.sin(ta)], [R * Math.cos(ta), H / 2, R * Math.sin(ta)]], [[0, -H / 2, 0], [R * Math.cos(lv), -H / 2, R * Math.sin(lv)]]].map(l => l.map(p => pr(p as V3))); segs.push(...wl); faint.add(wl[1]);
      // (and the two circles: « D = 15 » lay across the top one; the far side of the base, dashed, counts less)
      for (let i = 0; i < 36; i++) {
        const m = ((i + 0.5) / 36) * 2 * Math.PI, near = seen([Math.cos(m), 0, Math.sin(m)]), at = (y: number) => [i, i + 1].map(j => { const q = (j / 36) * 2 * Math.PI; return pr([R * Math.cos(q), y, R * Math.sin(q)]); }), low = at(-H / 2);
        segs.push(at(H / 2), low); if (!near) faint.add(low);
      }
    }
    // (it. 994) Explain to Me draws them one by one (show); the triangle for TriFly
    pen.tris = { tris: { D: [pr(T), pr(B), pr(E)] } };
    const cross = (y: number): [V3, V3][] => [[[-R, y, 0], [R, y, 0]], [[0, y, -R], [0, y, R]]];
    Object.assign(ends, { D: [end(T), end(E)] });
    if (sv('h') > 0) tri(T, mix(T, B, sv('h')), edge, PY_H);
    Object.assign(ends, { h: [t === 0 ? end(T, ...cross(H / 2)) : end(T), end(B, ...cross(-H / 2))], r: [end(B, ...cross(-H / 2)), end(E)] });
    if (sv('r') > 0) tri(dia ? [-R * ec, -H / 2, -R * es] : B, mix(B, E, sv('r')), false, PY_S);
    if (sv('D') > 0) tri(T, mix(T, E, sv('D')), t === 1 && (eA !== null || seen([ec * Math.cos(sl), Math.sin(sl), es * Math.cos(sl)])), colOf(dl ?? 'D'));
    if (sv('h') >= 1 && sv('r') >= 1) corner(B, Math.min(R, H) * 0.17, [ec, 0, es]);
    away(B, T, E, hl ?? `h = ${h}`, sv('h') >= 1);
    // (it. 1025, lessons: the diameter instead of the radius)
    if (dia) away([-R * ec, -H / 2, -R * es], E, T, rl ?? `d = ${2 * r}`, sv('r') >= 1, PY_S); else away(B, E, T, rl ?? `r = ${r}`, sv('r') >= 1);
    if (sv('D') > 0 || show) away(T, E, B, nv(dl ?? 'D'), sv('D') >= 1);
    putAll();
  } else {
    const c = pr([0, 0, 0]);
    out.push(<circle key={pen.key++} cx={c[0]} cy={c[1]} r={(R * DIST) / (DIST - rot([0, 0, 0])[2])} fill="none" stroke={c1} strokeWidth={2.2 * k} />);
    const eq = circ(0, R), mer: V3[] = [...Array(N)].map((_, i) => { const a = (i / N) * 2 * Math.PI; return [0, R * Math.sin(a), R * Math.cos(a)]; });
    const mid = (ps: V3[], i: number): V3 => ps[i].map((v, j) => (v + ps[(i + 1) % N][j]) / 2 / R) as V3;
    if (lit?.on === 'base') out.push(<polygon key={pen.key++} points={pts((lit.k ?? 1) >= 1 ? eq : [[0, 0, 0], ...eq.slice(0, Math.max(3, Math.round(eq.length * lit.k!)))])} fill={lit.c} fillOpacity={0.34} />);
    curve(eq, i => seen(mid(eq, i)), c1, 1.8); curve(mer, i => seen(mid(mer, i)), c1, 1.4);
    const lv = level(0), ea = eA ?? SEC30, ec = Math.cos(ea), es = Math.sin(ea);
    secStart();
    if (eA === null) { const lvE: V3 = [R * Math.cos(lv), 0, R * Math.sin(lv)]; tri([0, 0, 0], lvE, false, PY_S, 0.9 * (sv('r') > 0 ? clearOf([0, 0, 0], lvE, [[pr([0, 0, 0]), pr([R * ec, 0, R * es])]]) : 1)); }
    // (it. 1040: "the ball must be seen to turn") two more meridians, fixed in it, 60° apart
    for (const q of [Math.PI / 3, (2 * Math.PI) / 3]) { const m: V3[] = mer.map(p => [p[2] * Math.sin(q), p[1], p[2] * Math.cos(q)]); curve(m, i => seen(mid(m, i)), c1, 1.1, true, 0.55); }
    const O: V3 = [0, 0, 0], T: V3 = [0, R, 0], E: V3 = [R * ec, 0, R * es];
    pen.tris = { tris: { D: [pr(T), pr(O), pr(E)] } };
    Object.assign(ends, { r: [end(O), end(E)], h: [end(O), end(T)], D: [end(T), end(E)] });
    if (sv('r') > 0) tri(dia ? [-R * ec, 0, -R * es] : O, mix(O, E, sv('r')), false, PY_S);
    if (sv('h') > 0) tri(O, mix(O, T, sv('h')), edge, PY_H);
    if (sv('D') > 0) tri(T, mix(T, E, sv('D')), false, colOf('D'));
    if (sv('h') >= 1 && sv('r') >= 1) corner(O, R * 0.17, [ec, 0, es]);
    if (dia) away([-R * ec, 0, -R * es], E, T, rl ?? `d = ${2 * r}`, sv('r') >= 1, PY_S); else away(O, E, T, rl ?? `r = ${r}`, sv('r') >= 1);
    if (sv('h') > 0 || show) away(O, T, E, `h = r = ${r}`, sv('h') >= 1);
    if (sv('D') > 0 || show) away(T, E, O, nv('D'), sv('D') >= 1);
    putAll();
  }

  }
}
