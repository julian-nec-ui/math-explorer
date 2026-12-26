// (it. 1027, Julian: "keep the figure big, let it turn, flawless animation") Areas of solids: a solid opened flat, its net — the
// cylinder's circles fold away and its side unrolls into a rectangle, the cone's side into a slice of a bigger circle, the
// cube's six squares and the pyramid's four triangles tip out, the sphere gives four of its own circles. Every shape is a
// true one at every moment (nothing stretched: a side unrolls bending less and less). `p`: how far each part is (0 … 1):
// lid (what folds away first), roll (the rest), and the words on it (w, h, side, base …). Drawn by VolSpin (`frame`)
import { pn, type VolT } from './volGeo';
import type { PyrBase } from './pyrBases';
import { dims, type BFace, type BFrame, type Turn, type V3 } from './VolSpin';

// what covers the sides, and what covers the bases: the shape's colour and the one across from it on the wheel — the same
// two in the formulas
export const NET_COL: [string, string][] = [['#38bdf8', '#fbbf24'], ['#5fd08c', '#fb7a93'], ['#f472b6', '#5eead4'], ['#a78bfa', '#facc15'], ['#f0b429', '#60a5fa']];
const GOLD = '#fde68a';
export type NetP = Record<string, number>;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (p: V3[]): V3 => { const u = sub(p[1], p[0]), v = sub(p[2], p[0]), n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
const neg = (n: V3): V3 => [-n[0], -n[1], -n[2]];
type Ln = NonNullable<BFrame['lines']>[number];
type Lb = NonNullable<BFrame['labels']>[number];
// a line drawn as far as x
const cutTo = (P: V3[], x: number): V3[] => {
  if (x >= 1) return P;
  const L = P.slice(1).map((q, i) => Math.hypot(...sub(q, P[i])));
  let left = L.reduce((a, b) => a + b, 0) * cl(x);
  const out: V3[] = [P[0]];
  for (let i = 0; i < L.length; i++) { const f = L[i] ? Math.min(1, left / L[i]) : 1; out.push(P[i].map((v, j) => v + (P[i + 1][j] - v) * f) as V3); left -= L[i]; if (left <= 0) break; }
  return out;
};
const gold = (P: V3[], x: number): Ln[] => (x > 0.001 ? [{ p: cutTo(P, x), c: GOLD, w: 4, front: () => true }] : []);
// (a part's name, not seen: where the wand goes when it is said)
const say = (p: V3, s: string, on = true): Lb => ({ p, s, o: on ? 1 : 0, ghost: true });
const mid = (P: V3[]): V3 => P.reduce((a, q) => [a[0] + q[0] / P.length, a[1] + q[1] / P.length, a[2] + q[2] / P.length] as V3, [0, 0, 0] as V3);
const FRONT: Turn = { ax: 0, ay: 0, az: 0 }, ABOVE: Turn = { ax: Math.PI / 2 - 0.0001, ay: 0, az: 0 };

export function netOf(t: VolT, r: number, h: number, a: number, pb?: PyrBase): (p: NetP) => BFrame {
  const { R, H, A } = dims(t, r, h, a, pb), [cs, cb] = NET_COL[t], N = 48;
  const at = (p: NetP, k: string) => cl(p[k] ?? 0);
  // how much the picture has turned to look straight at the net, and drawn back to hold it
  const look = (p: NetP, turn: Turn, w: number, hh: number, cx: number, cy: number): BFrame['look'] => ({ turn, k: cl(Math.max(at(p, 'lid') * 0.35, at(p, 'lid') * 0.35 + at(p, 'roll') * 0.65)), w, h: hh, cx, cy });
  // (what is flat shines a little more than the glass did)
  const bright = (p: NetP) => 1 + 1.7 * at(p, 'roll');

  if (t === 0) return p => {
    const u = at(p, 'roll'), f = at(p, 'lid'), W = Math.PI * R;
    // the side: an arc of its own length, its circle growing until it is a straight line
    const arc = (s: number): [number, number] => { if (u > 0.9995) return [s, R]; const q = R / (1 - u), th = s / q; return [q * Math.sin(th), R - q * (1 - Math.cos(th))]; };
    const side = [...Array(N + 1)].map((_, i) => arc(-W + (2 * W * i) / N));
    const faces: BFace[] = side.slice(0, -1).map((q, i) => { const w = side[i + 1], P: V3[] = [[q[0], -H / 2, q[1]], [w[0], -H / 2, w[1]], [w[0], H / 2, w[1]], [q[0], H / 2, q[1]]]; return { p: P, n: norm(P), c: cs, o: bright(p), two: cl(at(p, 'roll') * 2) }; });
    const lid = (up: 1 | -1): V3[] => [...Array(N)].map((_, i) => { const g = (i / N) * 2 * Math.PI, x = R * Math.cos(g), d = R - R * Math.sin(g), ph = (f * Math.PI) / 2; return [x, up * (H / 2 + d * Math.sin(ph)), R - d * Math.cos(ph)] as V3; });
    const top = lid(1), bot = lid(-1), nt = f < 0.001 ? [0, 1, 0] as V3 : [0, Math.cos((f * Math.PI) / 2), Math.sin((f * Math.PI) / 2)] as V3;
    faces.push({ p: top, n: nt, c: cb, o: 1.3 + 1.7 * f }, { p: bot, n: [nt[0], -nt[1], nt[2]], c: cb, o: 1.3 + 1.7 * f });
    const rimN = (i: number): V3[] => [faces[Math.min(N - 1, i)].n];
    const lines: Ln[] = [
      ...[1, -1].map((s): Ln => ({ p: side.map(q => [q[0], (s * H) / 2, q[1]] as V3), nrm: i => [...rimN(i), ...(f < 0.02 ? [[0, s, 0] as V3] : [])], c: '#a5e3ff', w: 2.2 })),
      ...[0, N].map((i): Ln => ({ p: [[side[i][0], -H / 2, side[i][1]], [side[i][0], H / 2, side[i][1]]], c: '#a5e3ff', w: 2.2, o: Math.min(1, u * 5), front: () => true })),
      ...(f > 0.02 ? [top, bot].map((q): Ln => ({ p: q, closed: true, c: '#ffe2a3', w: 2.2, front: () => true, o: Math.min(1, f * 4) })) : []),
      ...gold([[-W, H / 2, R], [W, H / 2, R]], at(p, 'w')), ...gold([[-W, -H / 2, R], [-W, H / 2, R]], at(p, 'h')),
    ];
    const q = Math.min(H, R) * 0.2;
    const labels: Lb[] = [
      say(mid(top), 'circles', at(p, 'base') < 0.5), say([0, 0, R], 'side', at(p, 'side') < 0.5),
      { p: [-(W + R) / 2, H / 2 + q + R * 0.1, R], s: `2πr`, o: cl(at(p, 'w') * 2 - 1), c: GOLD, z: 1.1 },
      { p: [-W - R * 0.16, 0, R], s: `h = ${h}`, end: true, o: cl(at(p, 'h') * 2 - 1), c: GOLD },
      { p: [0, 0, R], s: '2πr · h', v: `= ${pn(2 * r * h)}`, m: [W * 0.94, H / 2], o: at(p, 'side'), z: 1.25 },
      { p: [0, H / 2 + R, R], s: 'πr²', v: `= ${pn(r * r)}`, m: [R * 0.84, R], o: at(p, 'base'), z: 1.2 }, { p: [0, -H / 2 - R, R], s: 'πr²', v: `= ${pn(r * r)}`, m: [R * 0.84, R], o: at(p, 'base'), z: 1.2 },
    ];
    return { faces, lines, labels, look: look(p, FRONT, 2 * W + R * 2.4, H + 4 * R, -R * 0.6, 0) };
  };

  if (t === 1) return p => {
    const u = at(p, 'roll'), f = at(p, 'lid'), G = Math.hypot(R, H), b0 = Math.asin(R / G), al = (2 * Math.PI * R) / G;
    const sb = R / G + (1 - R / G) * u, bu = Math.asin(Math.min(1, sb)), bt = b0 * (1 - u), de = bu - bt, span = al / sb;
    const pt = (g: number, q: number): V3 => { const y = -q * Math.cos(bu), z = q * sb * Math.cos(g); return [q * sb * Math.sin(g), H / 2 + y * Math.cos(de) - z * Math.sin(de), z * Math.cos(de) + y * Math.sin(de)]; };
    const rim = [...Array(N + 1)].map((_, i) => pt(-span / 2 + (span * i) / N, G)), tip: V3 = [0, H / 2, 0];
    const faces: BFace[] = rim.slice(0, -1).map((q, i) => { const P: V3[] = [tip, q, rim[i + 1]]; return { p: P, n: norm(P), c: cs, o: bright(p), two: cl(at(p, 'roll') * 2) }; });
    const F = pt(0, G), ph = (f * Math.PI) / 2, dir: V3 = [0, -Math.sin(ph), -Math.cos(ph)];
    const lid = [...Array(N)].map((_, i) => { const g = (i / N) * 2 * Math.PI, d = R - R * Math.sin(g); return [R * Math.cos(g), F[1] + dir[1] * d, F[2] + dir[2] * d] as V3; });
    faces.push({ p: lid, n: [0, -Math.cos(ph), Math.sin(ph)], c: cb, o: 1.3 + 1.7 * f });
    const wide = al >= Math.PI ? 2 * G : 2 * G * Math.sin(al / 2), up = al > Math.PI ? -G * Math.cos(al / 2) : 0, down = G + 2 * R;
    const e0 = rim[0], m = (q: number): V3 => e0.map((v, i) => tip[i] + (v - tip[i]) * q) as V3;
    const lines: Ln[] = [
      { p: rim, nrm: i => [faces[Math.min(N - 1, i)].n, ...(f < 0.02 ? [[0, -1, 0] as V3] : [])], c: '#c9f5da', w: 2.2 },
      ...[rim[0], rim[N]].map((q): Ln => ({ p: [tip, q], c: '#c9f5da', w: 2.2, o: Math.min(1, u * 5), front: () => true })),
      ...(f > 0.02 ? [{ p: lid, closed: true, c: '#ffc9d3', w: 2.2, front: () => true, o: Math.min(1, f * 4) } as Ln] : []),
      ...gold([tip, e0], at(p, 'h')), ...gold(rim, at(p, 'w')),
    ];
    const s = Math.round(Math.hypot(r, h) * 100) / 100, out = 0.17 * G;
    const labels: Lb[] = [
      say(mid(lid), 'circle', at(p, 'base') < 0.5), say(pt(0, G * 0.62), 'side', at(p, 'side') < 0.5),
      { p: [m(0.5)[0] - out * Math.cos(al / 2), m(0.5)[1] + out * Math.sin(al / 2), 0], s: `s = ${s}`, o: cl(at(p, 'h') * 2 - 1), c: GOLD },
      { p: [Math.sin(al * 0.33) * G * 1.2, H / 2 - Math.cos(al * 0.33) * G * 1.2, 0], s: '2πr', o: cl(at(p, 'w') * 2 - 1), c: GOLD, z: 1.1 },
      { p: [0, H / 2 - G * 0.62, 0], s: 'π · r · s', v: `= ${pn(Math.round(r * s * 100) / 100)}`, m: [G * 0.5 * Math.sin(Math.min(Math.PI / 2, al / 2)), G * 0.25], o: at(p, 'side'), z: 1.25 },
      { p: [0, H / 2 - G - R, 0], s: 'πr²', v: `= ${pn(r * r)}`, m: [R * 0.84, R], o: at(p, 'base'), z: 1.2 },
    ];
    return { faces, lines, labels, look: look(p, FRONT, wide * 1.32 + R * 0.3, up + down, 0, H / 2 + (up - down) / 2) };
  };

  if (t === 2) return p => {
    // four of its own circles come out of it, one after the other; the ball fades as they take its skin
    const M = 12, faces: BFace[] = [], lines: Ln[] = [], labels: Lb[] = [], d = R * 1.12, out = [0, 1, 2, 3].map(i => at(p, `d${i}`)), left = 1 - out.reduce((x, y) => x + y, 0) / 4;
    const P = (th: number, f: number): V3 => [R * Math.cos(th) * Math.cos(f), R * Math.sin(th), R * Math.cos(th) * Math.sin(f)];
    if (left > 0.01) for (let j = 0; j < M; j++) for (let i = 0; i < 28; i++) { const t1 = -Math.PI / 2 + (j / M) * Math.PI, t2 = t1 + Math.PI / M, g = (i / 28) * 2 * Math.PI, e = ((i + 1) / 28) * 2 * Math.PI, tm = (t1 + t2) / 2, fm = (g + e) / 2; faces.push({ p: [P(t1, g), P(t1, e), P(t2, e), P(t2, g)], n: [Math.cos(tm) * Math.cos(fm), Math.sin(tm), Math.cos(tm) * Math.sin(fm)], c: cs, o: left }); }
    const ring = (y: number, rr: number): V3[] => [...Array(N)].map((_, i) => [rr * Math.cos((i / N) * 2 * Math.PI), y, rr * Math.sin((i / N) * 2 * Math.PI)] as V3);
    if (left > 0.01) lines.push({ p: ring(0, R), closed: true, ring: true, c: '#fbcfe8', w: 1.8, o: left });
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], i) => {
      const x = out[i]; if (x <= 0.001) return;
      const q = [...Array(N)].map((_, k) => { const g = (k / N) * 2 * Math.PI; return [sx * d * x + R * Math.cos(g), sy * d * x + R * Math.sin(g), R * 0.02 * i] as V3; });
      faces.push({ p: q, n: [0, 0, 1], c: cb, o: 2.7 * Math.min(1, x * 3) });
      lines.push({ p: q, closed: true, c: '#c6fff2', w: 2.2, front: () => true, o: Math.min(1, x * 3) });
      labels.push({ p: [sx * d * x, sy * d * x, R * 0.1], s: `${i + 1}`, o: Math.min(1, x * 2) * (1 - at(p, 'base')), z: 1.7, c: '#ccfff3' });
      labels.push({ p: [sx * d, sy * d, R * 0.1], s: 'πr²', v: `= ${pn(r * r)}`, m: [R * 0.84, R], o: at(p, 'base') * x, z: 1.2 });
    });
    const k = cl(out[0] * 0.4 + out[1] * 0.2 + out[2] * 0.2 + out[3] * 0.2);
    return { faces, lines, labels, look: { turn: FRONT, k, w: 4.4 * R, h: 4.4 * R, cx: 0, cy: 0 } };
  };

  if (t === 3) return p => {
    const u = at(p, 'roll'), f = at(p, 'lid'), S = 2 * A, q1 = (f * Math.PI) / 2, q2 = (u * Math.PI) / 2;
    // (x, z) after going `d` in the direction th: 0 = straight back, 90° = to the side
    const go = (o: [number, number], th: number, d: number): [number, number] => [o[0] + Math.sin(th) * d, o[1] - Math.cos(th) * d];
    const quad = (P: V3[], n0: V3, c: string, o: number): BFace => { const n = norm(P); return { p: P, n: n[0] * n0[0] + n[1] * n0[1] + n[2] * n0[2] < 0 ? neg(n) : n, c, o, two: 1 }; };
    const rA: [number, number] = [A, A], rB = go(rA, q2, S), rC = go(rB, -Math.PI / 2 + 2 * q2, S), o = bright(p);
    const V = (x: number, y: number, z: number): V3 => [x, y, z];
    const t0 = go([A, A], q1, S), up = t0[0] - A, back = t0[1];
    const sideN: V3 = [Math.cos(q2), 0, Math.sin(q2)];
    const Q: BFace[] = [
      quad([V(-A, -A, A), V(A, -A, A), V(A, A, A), V(-A, A, A)], [0, 0, 1], cs, o),
      quad([V(-A, A, A), V(A, A, A), V(A, A + up, back), V(-A, A + up, back)], [0, Math.cos(q1), Math.sin(q1)], cs, o),
      quad([V(-A, -A, A), V(A, -A, A), V(A, -A - up, back), V(-A, -A - up, back)], [0, -Math.cos(q1), Math.sin(q1)], cs, o),
      quad([V(rA[0], -A, rA[1]), V(rB[0], -A, rB[1]), V(rB[0], A, rB[1]), V(rA[0], A, rA[1])], sideN, cs, o),
      quad([V(-rA[0], -A, rA[1]), V(-rB[0], -A, rB[1]), V(-rB[0], A, rB[1]), V(-rA[0], A, rA[1])], [-sideN[0], 0, sideN[2]], cs, o),
      quad([V(rB[0], -A, rB[1]), V(rC[0], -A, rC[1]), V(rC[0], A, rC[1]), V(rB[0], A, rB[1])], [Math.sin(2 * q2), 0, -Math.cos(2 * q2)], cs, o),
    ];
    const one = at(p, 'one'), lines: Ln[] = Q.flatMap((g, i) => g.p.map((v, j): Ln => ({ p: [v, g.p[(j + 1) % 4]], nn: [g.n, ...(f < 0.02 ? Q.filter((_, k) => k !== i).filter(z => z.p.filter(w => [v, g.p[(j + 1) % 4]].some(m => Math.hypot(...sub(w, m)) < 0.5)).length === 2).map(z => z.n) : [])], c: '#ddd6fe', w: 2.2 })));
    if (one > 0) Q[0] = { ...Q[0], c: cb, o: o * (0.6 + 0.8 * one) };
    lines.push(...gold([V(-A, -A, A), V(A, -A, A)], at(p, 'w')), ...gold([V(A, -A, A), V(A, A, A)], at(p, 'h')));
    const c = (g: BFace): V3 => g.p.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4, s[2] + v[2] / 4] as V3, [0, 0, 0] as V3);
    const labels: Lb[] = [...([[1, 'top'], [2, 'bottom'], [3, 'sides'], [0, 'square']] as const).map(([i, w]) => say(c(Q[i]), w, Math.max(one, at(p, 'side')) < 0.5)), ...Q.map((g, i): Lb => ({ p: c(g), s: i ? 'a²' : 'a · a', v: `= ${a * a}`, m: [A * 0.94, A], o: i ? at(p, 'side') : Math.max(one, at(p, 'side')), z: 1.2 }))];
    return { faces: Q, lines, labels, look: look(p, FRONT, 4 * S * 1.06, 3 * S * 1.08, A, 0) };
  };

  // ——— the square pyramid: its base on the floor, the four triangles tip out from the top; seen from above ———
  return p => {
    const lo = -H / 2, D = Math.hypot(H, A), th0 = Math.atan2(H, -A), K = [[-1, -1], [1, -1], [1, 1], [-1, 1]], OUT: V3[] = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
    const f = at(p, 'lid'), u = at(p, 'roll'), th = th0 * (1 - u), B = K.map(q => [q[0] * A, lo, q[1] * A] as V3);
    void f;
    const tips = OUT.map(d => [d[0] * (A + D * Math.cos(th)), lo + D * Math.sin(th), d[2] * (A + D * Math.cos(th))] as V3);
    const faces: BFace[] = tips.map((T, i) => { const P: V3[] = [B[i], B[(i + 1) % 4], T], n = norm(P), w = OUT[i][0] * n[0] + OUT[i][2] * n[2] + n[1] < 0 ? neg(n) : n; return { p: P, n: w, c: cs, o: 1.15 + 1.5 * u, two: cl(u * 3) }; });
    faces.push({ p: B, n: u > 0.3 ? [0, 1, 0] : [0, -1, 0], c: cb, o: 1.2 + 1.8 * u });
    const one = at(p, 'one'), half = OUT.map(d => [d[0] * A, lo, d[2] * A] as V3);
    if (one > 0) faces[2] = { ...faces[2], o: faces[2].o! * (1 + 0.7 * one) };
    const lines: Ln[] = [
      ...B.map((v, i): Ln => ({ p: [v, B[(i + 1) % 4]], nn: [faces[i].n, ...(u < 0.02 ? [[0, -1, 0] as V3] : [[0, 1, 0] as V3])], c: '#ffe2a3', w: 2.2 })),
      ...tips.flatMap((T, i): Ln[] => [0, 1].map(j => ({ p: [B[(i + j) % 4], T], front: u > 0.22 ? () => true : undefined, nn: [faces[i].n, ...(u < 0.02 ? [faces[(i + (j ? 1 : 3)) % 4].n] : [])], c: '#ffe2a3', w: 2.2 }))),
      ...gold([half[2], tips[2]], at(p, 'h')), ...gold([B[3], B[2]], at(p, 'w')),
    ];
    const e = (i: number, q: number): V3 => half[i].map((v, j) => v + (tips[i][j] - v) * q) as V3, s = Math.hypot(h, a / 2);
    const labels: Lb[] = [
      say(e(1, 0.36), 'triangle', at(p, 'side') < 0.5), say(e(2, 0.3), 'side', at(p, 'side') < 0.5), say([0, lo + 1, -A * 0.1], 'square', at(p, 'base') < 0.5),
      { p: [A * 0.92, lo + 1, A + D * 0.56], s: `s = ${Math.round(s * 100) / 100}`, o: cl(at(p, 'h') * 2 - 1), c: GOLD },
      { p: [0, lo + 1, A * 0.72], s: `a = ${a}`, o: cl(at(p, 'w') * 2 - 1), c: GOLD },
      { p: [0, lo + 1, -A * 0.24], s: 'a²', v: `= ${a * a}`, m: [A * 0.94, A * 0.72], o: at(p, 'base'), z: 1.25 },
      ...[0, 1, 3].map((i): Lb => ({ p: e(i, 0.36), s: 'a·s/2', v: `= ${Math.round(a * s * 50) / 100}`, m: [Math.min(A * 0.64, D * 0.4), Math.min(D * 0.3, A * 0.5)], o: at(p, 'side') })),
    ];
    return { faces, lines, labels, look: { turn: ABOVE, k: u, w: 2 * (A + D) * 1.05, h: 2 * (A + D) * 1.05, cx: 0, cy: 0 } };
  };
}
// every part open, every word on it (the picture of a lesson)
export const NET_ALL: NetP = { lid: 1, roll: 1, w: 1, h: 1, side: 1, base: 1, d0: 1, d1: 1, d2: 1, d3: 1 };
// one number (0 closed … 1 open), as the slider and the button have it: what folds away first, then the rest, then the words
const ez = (x: number) => { const v = cl(x); return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; };
export const netAt = (t: VolT, u: number): NetP => {
  const w = cl((u - 0.94) / 0.06), z: NetP = { side: w, base: w, ...(t === 3 ? {} : { w, h: w }) };
  if (t === 2) return { d0: ez(u / 0.34), d1: ez((u - 0.2) / 0.34), d2: ez((u - 0.4) / 0.34), d3: ez((u - 0.6) / 0.34), ...z };
  if (t === 4) return { lid: ez(u / 0.94), roll: ez(u / 0.94), ...z };
  return { lid: ez(u / 0.42), roll: ez((u - 0.3) / 0.64), ...z };
};
export const mixTurn = (a: Turn, b: Turn, k: number): Turn => ({ ax: a.ax + (b.ax - a.ax) * k, ay: a.ay + (b.ay - a.ay) * k, az: a.az + (b.az - a.az) * k });
