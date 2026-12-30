"use client";

// (refactor step E3, moved from volPlay.tsx as it was) Every way a solid can be built: Draw, Print, and its own (a circle lifted, a rectangle spun, a top cut off …)
import { type VolT } from './volGeo';
import { VO_COL, dims, pyrPts, type BFace, type BFrame, type Turn, type V3 } from './volSpace';
import { type PyrBase } from './pyrBases';
import { ease } from '../../math/num';
import { sq, sqf } from './solidParts';
import { frus, polyFr, circ, ball, rim, axis, type Step, type Ln, sub, dr, fd, tint, face, UP, DOWN, CORN, SIDE } from './volPieces';
import { printWay } from './volPrint';
import { drawWay, frDraw } from './volDraw';

// (it. 1033, Julian: "a common one for all: the shape drawn as if by a hand you don't see … the hidden edges dotted") Draw, the
// first way of every shape: its base drawn line by line, then its sides growing from the base together until they meet (a
// point, the top's outline), the hidden edges dotted (VolSpin, from their faces' normals), and only then the glass filling in
export function waysOf(t: VolT, r: number, h: number, a: number, pb?: PyrBase, view: Turn = { ax: 0.35, ay: 0.35, az: 0 }, b = 0): Record<string, Step[]> {
  if (t === 5 || t === 6) return { Draw: frDraw(t, r, h, a, b, view, pb), '3D Print': printWay(t, r, h, a, pb, view, b), ...frOwnWays(t, r, h, a, b, pb) };
  return { Draw: drawWay(t, r, h, a, pb, view), '3D Print': printWay(t, r, h, a, pb, view), ...ownWays(t, r, h, a, pb, view) };
}
function frOwnWays(t: 5 | 6, r: number, h: number, a: number, b: number, pb?: PyrBase): Record<string, Step[]> {
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 6 ? pb : undefined, b), lo = -H / 2, top = H / 2, cone = t === 5;
  // (the pyramid's sizes as factors of its base, any shape)
  const bp = pyrPts(pb, a, A);
  const W = cone ? R : 1, Wt = cone ? RB : RB / A, tipH = W > Wt + 1e-6 ? (H * W) / (W - Wt) : H * 3, apex = lo + Math.min(tipH, H * 3.2);
  const big = (s0: number, s1: number, y0: number, y1: number): BFace[] => (cone ? frus(s0, s1, y0, y1) : polyFr(bp, s0, s1, y0, y1));
  const at = (s0: number, y: number): V3[] => bp.map(q => [q[0] * s0, y, q[1] * s0] as V3);
  const flatAt = (s0: number, y: number): V3[] => (cone ? circ(s0, y, 2 * Math.PI, 48, true) : at(s0, y));
  const edge = (s0: number, y: number): Ln => (cone ? rim(s0, y) : { p: at(s0, y), closed: true });
  const capped = (o = 1): BFace[] => fd([...big(W, Wt, lo, top), { p: cone ? circ(Wt, top).slice(0, 48) : at(Wt, top), n: UP }, { p: cone ? circ(W, lo).slice(0, 48) : at(W, lo), n: DOWN }], o);
  // (the whole one reaches higher: the picture makes room for it)
  const far = cone ? R : Math.max(...bp.map(q => Math.hypot(q[0], q[1]))), NORM = (Math.hypot(far, H / 2) * 1.08) / 1.04, REACH = (Math.hypot(far, apex) * 1.08) / 1.04;
  const Wr = (f: BFrame, k: number): BFrame => ({ ...f, reach: NORM + (REACH - NORM) * k });
  const sq6 = !pb || pb.id === 'square', kind = cone ? 'cone' : 'pyramid', small = cone ? `r = ${b}` : sq6 ? `b = ${b}` : 'half as wide', bigW = cone ? `R = ${r}` : sq6 ? `a = ${a}` : pb.say(a).split(':')[0];
  // (the part of the whole one above the cut, its point where it would be)
  const tip = (lift: number, o: number): BFace[] => fd(tint(big(Wt, 0, top + lift, apex + lift), VO_COL[cone ? 1 : 4][0]), o);
  return {
    [`Cut the top off a ${kind}`]: [
      [3.5, `Start with a whole ${kind}: its base ${bigW}.`, x => Wr({ faces: fd(big(W, 0, lo, apex), ease(sub(x, 0, 0.7))), lines: dr(edge(W, lo), ease(sub(x, 0, 0.6))) }, ease(sub(x, 0, 0.5)))],
      [4.5, `Cut it straight across, h = ${h} above the base, where it is only ${small} wide.`, x => Wr({ faces: [...big(W, Wt, lo, top), ...tip(0, 1)], lines: [edge(W, lo), ...dr({ ...edge(Wt, top), c: '#fde68a', w: 2.6 }, ease(sub(x, 0.2, 0.9)))], flat: [{ p: flatAt(Wt, top), o: sub(x, 0.3, 0.8) }] }, 1)],
      [4.5, 'Lift the small top away.', x => { const k = ease(x); return Wr({ faces: [...capped(), ...tip(k * H * 0.8, 1 - sub(x, 0.4, 1))], lines: [edge(W, lo), edge(Wt, top)], flat: [{ p: flatAt(Wt, top), o: 1 - sub(x, 0, 0.5) }] }, 1 - sub(x, 0.5, 1)); }],
      [3.5, `What is left is the frustum: the big ${kind} less the small one on top.`, x => ({ faces: capped(), lines: [edge(W, lo), ...dr(edge(Wt, top), ease(sub(x, 0, 0.5)))] })]],
    [`Lift a shrinking ${cone ? 'circle' : sq6 ? 'square' : 'base'}`]: [
      [2.5, `Start with the base, ${bigW}.`, x => ({ flat: [{ p: flatAt(W * ease(x), lo) }] })],
      [5, sq6 || cone ? `Lift it and make it smaller as it rises, evenly, until it is ${small}, h = ${h} up.` : `Lift it and make it smaller as it rises, evenly, until it is half as wide, h = ${h} up.`, x => { const kk = ease(x), y = lo + H * kk, w = W + (Wt - W) * kk; return { faces: big(W, w, lo, y), lines: dr(edge(W, lo), sub(x, 0, 0.3)), flat: [{ p: flatAt(w, y) }] }; }],
      [3, `Stop there, before it becomes a point: a ${kind} frustum.`, x => ({ faces: capped(), lines: [edge(W, lo), edge(Wt, top)], flat: [{ p: flatAt(Wt, top), o: 1 - sub(x, 0, 0.6) }] })]],
  };
}
function ownWays(t: VolT, r: number, h: number, a: number, pb?: PyrBase, view: Turn = { ax: 0.35, ay: 0.35, az: 0 }): Record<string, Step[]> {
  const { R, H, A } = dims(t, r, h, a, t === 4 ? pb : undefined), lo = -H / 2;
  const cyl = (hh: number): BFace[] => frus(R, R, lo, lo + hh);
  if (t === 0) return {
    'Lift a circle': [
      [2.5, `Start with a circle on the floor: radius r = ${r}.`, x => ({ flat: [{ p: circ(R * ease(x), lo, 2 * Math.PI, 48, true) }] })],
      [4.5, 'Lift it straight up. Every layer is the same circle, stacked on the one below.', x => { const hh = H * ease(x); return { faces: cyl(hh), lines: dr(rim(R, lo), sub(x, 0, 0.3)), flat: [{ p: circ(R, lo + hh, 2 * Math.PI, 48, true) }] }; }],
      [3.5, `At height h = ${h} it stops: a cylinder. Volume = base area · height = π · r² · h.`, x => ({ faces: cyl(H), lines: [rim(R, lo), ...dr(rim(R, lo + H), ease(sub(x, 0, 0.7)))], flat: [{ p: circ(R, lo + H, 2 * Math.PI, 48, true), o: 1 - sub(x, 0, 0.6) }] })]],
    'Spin a rectangle': [
      [3, `Take a rectangle, r = ${r} wide and h = ${h} tall, standing on the axis.`, x => { const k = ease(sub(x, 0.35, 1)); return { flat: k > 0 ? [{ p: [[0, lo, 0], [R, lo, 0], [R, lo + H * k, 0], [0, lo + H * k, 0]] }] : [], lines: dr(axis(lo, lo + H), ease(sub(x, 0, 0.45))) }; }],
      [5, 'Turn it once around the axis. Its outer edge draws the curved side…', x => { const th = 2 * Math.PI * ease(x); return { faces: frus(R, R, lo, lo + H, th, Math.max(2, Math.round(48 * ease(x)))), flat: [{ p: [[0, lo, 0], [R * Math.cos(th), lo, R * Math.sin(th)], [R * Math.cos(th), lo + H, R * Math.sin(th)], [0, lo + H, 0]] }], lines: [axis(lo, lo + H)] }; }],
      [3.5, '…and the turn is a cylinder.', x => ({ faces: cyl(H), lines: [{ ...axis(lo, lo + H), o: 1 - sub(x, 0, 0.6) }, ...dr(rim(R, lo), ease(sub(x, 0, 0.7))), ...dr(rim(R, lo + H), ease(sub(x, 0, 0.7)))], flat: [{ p: [[0, lo, 0], [R, lo, 0], [R, lo + H, 0], [0, lo + H, 0]], o: 1 - sub(x, 0, 0.6) }] })]],
  };
  if (t === 1) return {
    'Lift a shrinking circle': [
      [2.5, `Start with the base: a circle, r = ${r}.`, x => ({ flat: [{ p: circ(R * ease(x), lo, 2 * Math.PI, 48, true) }] })],
      [5, 'Lift it, and make it smaller as it rises, evenly, until it is just a point.', x => { const kk = ease(x), hh = H * kk, rr = R * (1 - kk); return { faces: frus(R, rr, lo, lo + hh), lines: dr(rim(R, lo), sub(x, 0, 0.3)), flat: rr > 1 ? [{ p: circ(rr, lo + hh, 2 * Math.PI, 48, true) }] : [], dots: rr <= 1 ? [[0, lo + hh, 0]] : [] }; }],
      [3, 'That is a cone.', x => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)], dots: [[0, lo + H, 0]], dotO: 1 - sub(x, 0, 0.6) })]],
    'Spin a triangle': [
      [2.5, `Take a right triangle: r = ${r} along the floor, h = ${h} up the axis.`, x => ({ flat: [{ p: [[0, lo, 0], [R * ease(x), lo, 0], [0, lo + H * ease(x), 0]] }] })],
      [5, 'Turn it once around the axis…', x => { const th = 2 * Math.PI * ease(x); return { faces: frus(R, 0, lo, lo + H, th, Math.max(2, Math.round(48 * ease(x)))), flat: [{ p: [[0, lo, 0], [R * Math.cos(th), lo, R * Math.sin(th)], [0, lo + H, 0]] }] }; }],
      [3, '…and the slanted side draws a cone.', x => ({ faces: frus(R, 0, lo, lo + H), lines: dr(rim(R, lo), ease(sub(x, 0, 0.7))), flat: [{ p: [[0, lo, 0], [R, lo, 0], [0, lo + H, 0]], o: 1 - sub(x, 0, 0.6) }] })]],
    'Cut it out of a cylinder': [
      [3.5, 'Start with a cylinder with the same base and the same height.', x => ({ faces: fd(tint(cyl(H), VO_COL[0][0]), ease(sub(x, 0, 0.7))), lines: [...dr({ ...rim(R, lo + H), c: VO_COL[0][1] }, ease(sub(x, 0, 0.6))), ...dr({ ...rim(R, lo), c: VO_COL[0][1] }, ease(sub(x, 0.2, 0.8)))] })],
      [5, 'Carve away everything around the cone: 2/3 of the cylinder goes.', x => { const kk = ease(x); return { faces: [...fd(tint(cyl(H), VO_COL[0][0]), 1 - kk), ...fd(frus(R, 0, lo, lo + H), kk)], lines: [{ ...rim(R, lo), c: kk < 0.5 ? VO_COL[0][1] : undefined }, { ...rim(R, lo + H), c: VO_COL[0][1], o: 1 - kk }] }; }],
      [3.5, 'What is left is the cone: 1/3 of the cylinder. V = 1/3 · π · r² · h.', () => ({ faces: frus(R, 0, lo, lo + H), lines: [rim(R, lo)] })]],
  };
  if (t === 2) {
    // (it. 961, Julian — Archimedes) the cylinder the ball fits in, less two cones with their points in the middle
    const cy2 = (o: number) => fd(tint(frus(R, R, -R, R), VO_COL[0][0]), o);
    const cones = (dy: number, o: number) => fd(tint([...frus(R, 0, R + dy, dy), ...frus(R, 0, -R - dy, -dy)], VO_COL[1][0]), o);
    return {
      'Grow and shrink a circle': [
        [2.5, 'Start with a single point at the bottom of the ball.', x => ({ dots: [[0, -R, 0]], dotO: ease(sub(x, 0, 0.5)) })],
        [7, `Move a circle up: it grows to the full radius r = ${r} in the middle, then shrinks back to a point at the top.`, x => { const y = -R + 2 * R * ease(x), rr = Math.sqrt(Math.max(0, R * R - y * y)); return { faces: ball(R, y), flat: rr > 1 ? [{ p: circ(rr, y, 2 * Math.PI, 48, true) }] : [], dots: [[0, -R, 0]], dotO: 1 - sub(x, 0, 0.12) }; }],
        [3, 'Every layer is a circle: together they make a sphere.', x => ({ faces: ball(R, R), lines: dr(rim(R, 0), ease(sub(x, 0, 0.7))) })]],
      'Spin a half circle': [
        [2.5, 'Take half a circle, standing on the axis.', x => ({ flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i * ease(x)) / 24; return [R * Math.cos(q), R * Math.sin(q), 0] as V3; }) }] })],
        [5, 'Turn it once around the axis…', x => { const th = 2 * Math.PI * ease(x); return { faces: ball(R, R, th, Math.max(2, Math.round(32 * ease(x))), 18), flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i) / 24; return [R * Math.cos(q) * Math.cos(th), R * Math.sin(q), R * Math.cos(q) * Math.sin(th)] as V3; }) }] }; }],
        [3, '…and the curve draws a sphere.', x => ({ faces: ball(R, R), lines: dr(rim(R, 0), ease(sub(x, 0, 0.7))), flat: [{ p: [...Array(25)].map((_, i) => { const q = -Math.PI / 2 + (Math.PI * i) / 24; return [R * Math.cos(q), R * Math.sin(q), 0] as V3; }), o: 1 - sub(x, 0, 0.6) }] })]],
      'Cylinder less two cones': [
        [4, `The ball fits exactly in a cylinder: radius r = ${r}, height 2r = ${2 * r}. It holds π · r² · 2r = ${2 * r ** 3}π.`, x => ({ faces: cy2(ease(sub(x, 0, 0.7))), lines: [...dr({ ...rim(R, R), c: VO_COL[0][1] }, ease(sub(x, 0, 0.6))), ...dr({ ...rim(R, -R), c: VO_COL[0][1] }, ease(sub(x, 0.2, 0.8)))] })],
        [6, `Archimedes' idea: inside it, two cones with their points in the middle, one from the top, one from the bottom. Each holds 1/3 · π · r² · r, together ${(2 * r ** 3) / 3 === Math.round((2 * r ** 3) / 3) ? (2 * r ** 3) / 3 : `${2 * r ** 3}/3`}π. Take them out.`, x => { const kk = ease(sub(x, 0.45, 1)); return { faces: [...cy2(1), ...cones(kk * 0.55 * R, ease(sub(x, 0, 0.35)) * (1 - ease(sub(x, 0.6, 1))))], lines: [{ ...rim(R, R), c: VO_COL[0][1] }, { ...rim(R, -R), c: VO_COL[0][1] }] }; }],
        [6, `What is left holds exactly as much as the ball: 2πr³ − 2/3·πr³ = 4/3 · π · r³ = ${(4 * r ** 3) % 3 === 0 ? (4 * r ** 3) / 3 : `${4 * r ** 3}/3`}π.`, x => { const kk = ease(sub(x, 0.25, 1)); return { faces: [...cy2(1 - kk), ...fd(ball(R, R), kk)], lines: [{ ...rim(R, R), c: VO_COL[0][1], o: 1 - kk }, { ...rim(R, -R), c: VO_COL[0][1], o: 1 - kk }, ...dr(rim(R, 0), kk)] }; }]],
    };
  }
  if (t === 3) {
    const top = (o: number): BFace[] => fd([{ p: sq(A, A), n: UP }, { p: sq(A, -A), n: DOWN }], o);
    const edges: Ln[] = [
      ...SIDE.map((d, i) => ({ p: [[CORN[i][0] * A, -A, CORN[i][1] * A], [CORN[(i + 1) % 4][0] * A, -A, CORN[(i + 1) % 4][1] * A]] as V3[], nn: [DOWN, d] })),
    ];
    const topE: Ln[] = SIDE.map((d, i) => ({ p: [[CORN[i][0] * A, A, CORN[i][1] * A], [CORN[(i + 1) % 4][0] * A, A, CORN[(i + 1) % 4][1] * A]] as V3[], nn: [UP, d] }));
    const vert: Ln[] = CORN.map(([i, j], k) => ({ p: [[i * A, A, j * A], [i * A, -A, j * A]] as V3[], nn: [SIDE[(k + 3) % 4], SIDE[k]] }));
    return {
      'Point → line → square → cube': [
        [3, `Start with a point, and slide it a distance a = ${a}: a line.`, x => ({ dots: [[-A, -A, A]], dotO: ease(sub(x, 0, 0.25)), lines: dr({ p: [[-A, -A, A], [A, -A, A]], c: '#fde68a', w: 4 }, ease(sub(x, 0.25, 1))) })],
        [3.5, `Slide the line back, a = ${a} again: a square, the base.`, x => { const z = A - 2 * A * ease(x); return { flat: [{ p: [[-A, -A, A], [A, -A, A], [A, -A, z], [-A, -A, z]] }] }; }],
        [4, `Lift the square straight up, a = ${a} once more…`, x => { const y = -A + 2 * A * ease(x); return { faces: sqf(A, A, -A, y), flat: [{ p: sq(A, y) }], lines: edges.flatMap(l => dr(l, sub(x, 0, 0.3))) }; }],
        [3.5, `…a cube: three moves of a, so V = a · a · a = a³ = ${a ** 3}.`, x => ({ faces: [...sqf(A, A, -A, A), ...top(sub(x, 0, 0.6))], flat: [{ p: sq(A, A), o: 1 - sub(x, 0, 0.6) }], lines: [...edges, ...topE.flatMap(l => dr(l, ease(sub(x, 0, 0.5)))), ...vert.flatMap(l => dr(l, ease(sub(x, 0.3, 0.9))))] })]],
    };
  }
  // ——— the pyramid (it. 964: on any base — PyrBase; the sides rise one by one, round the base as it is seen) ———
  const bp = pyrPts(pb, a, A), n = bp.length;
  const P: V3 = [0, lo + H, 0], B = (i: number): V3 => [bp[i % n][0], lo, bp[i % n][1]], T = (i: number): V3 => [bp[i % n][0], lo + H, bp[i % n][1]];
  const at = (k: number, y: number): V3[] => bp.map(q => [q[0] * k, y, q[1] * k] as V3);
  // the outward direction of side i (from corner i to corner i + 1), on the floor
  const OUT: V3[] = bp.map((q, i) => { const w = bp[(i + 1) % n], ex = w[0] - q[0], ez = w[1] - q[1], L = Math.hypot(ex, ez) || 1; let d: V3 = [ez / L, 0, -ex / L]; if (d[0] * (q[0] + w[0]) + d[2] * (q[1] + w[1]) < 0) d = [-d[0], 0, -d[2]]; return d; });
  const ring = (k0: number, k1: number, y0: number, y1: number): BFace[] => bp.map((_, i) => face([[bp[i][0] * k0, y0, bp[i][1] * k0], [bp[(i + 1) % n][0] * k0, y0, bp[(i + 1) % n][1] * k0], [bp[(i + 1) % n][0] * k1, y1, bp[(i + 1) % n][1] * k1], [bp[i][0] * k1, y1, bp[i][1] * k1]], [0, (y0 + y1) / 2 - 0.01, 0]));
  const SN: V3[] = bp.map((_, i) => face([B(i), B(i + 1), P], [0, lo + H / 3, 0]).n);
  const pyr = (o = 1): BFace[] => fd([...bp.map((_, i) => face([B(i), B(i + 1), P], [0, lo + H / 3, 0])), { p: at(1, lo), n: DOWN }], o);
  const baseE: Ln[] = bp.map((_, i) => ({ p: [B(i), B(i + 1)], nn: [DOWN, SN[i]] }));
  const slant: Ln[] = bp.map((_, i) => ({ p: [P, B(i)], nn: [SN[(i + n - 1) % n], SN[i]] }));
  const outline: Ln = { p: at(1, lo), closed: true };
  // which way each thing faces on the screen now (the turn when Build it was pressed): seen or behind, and its place
  // round the base going right → back → left → front
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  const seenN = (v: V3) => tr(v)[2] > 0;
  const ORDER = OUT.map((d, i) => { const q = tr(d); return { i, ang: (Math.atan2(-q[2], q[0]) + 2 * Math.PI) % (2 * Math.PI) }; }).sort((u, v) => u.ang - v.ang).map(o => o.i);
  const rank = (i: number) => ORDER.indexOf(i);
  const backE = (l: Ln) => !(l.nn ?? []).some(seenN);
  const BOX = VO_COL[3][0], BOXL = VO_COL[3][1];
  const boxF = (o: number): BFace[] => fd(tint([...ring(1, 1, lo, lo + H), { p: at(1, lo + H), n: UP }, { p: at(1, lo), n: DOWN }], BOX), o);
  const boxE: Ln[] = [
    ...bp.map((_, i) => ({ p: [T(i), T(i + 1)] as V3[], nn: [UP, OUT[i]], c: BOXL })),
    ...bp.map((_, i) => ({ p: [B(i), B(i + 1)] as V3[], nn: [DOWN, OUT[i]], c: BOXL })),
    ...bp.map((_, i) => ({ p: [T(i), B(i)] as V3[], nn: [OUT[(i + n - 1) % n], OUT[i]], c: BOXL })),
  ];
  const piece = (i: number, off: number, o: number): BFace[] => {
    const d = OUT[i], mv = (q: V3): V3 => [q[0] + d[0] * off, q[1], q[2] + d[2] * off];
    const m = [(bp[i][0] + bp[(i + 1) % n][0]) / 2, (bp[i][1] + bp[(i + 1) % n][1]) / 2], c: V3 = [m[0] * 0.8, lo + H * 0.7, m[1] * 0.8];
    return fd(tint([[B(i), B(i + 1), T(i + 1), T(i)], [T(i), T(i + 1), P], [B(i), B(i + 1), P], [B(i), T(i), P], [B(i + 1), T(i + 1), P]].map(q => face(q.map(mv), mv(c))), BOX), o);
  };
  // a side standing up: hinged on side i, its point going from the floor (outside) up to the top
  const flap = (i: number, x: number): V3[] => {
    const q = bp[i], w = bp[(i + 1) % n], ex = w[0] - q[0], ez = w[1] - q[1], L = Math.hypot(ex, ez) || 1, ux = ex / L, uz = ez / L, tt = -q[0] * ux - q[1] * uz;
    const F: V3 = [q[0] + ux * tt, lo, q[1] + uz * tt], dist = Math.hypot(F[0], F[2]) || 0.01, d = OUT[i], Ls = Math.hypot(H, dist), th = Math.atan2(H, -dist) * x;
    return [B(i), B(i + 1), [F[0] + d[0] * Ls * Math.cos(th), lo + Ls * Math.sin(th), F[2] + d[2] * Ls * Math.cos(th)]];
  };
  // (it. 964) how far the sides reach lying flat (from the centre): the picture makes room for it
  const REACH = Math.max(...bp.map((q, i) => { const w = bp[(i + 1) % n], ex = w[0] - q[0], ez = w[1] - q[1], L = Math.hypot(ex, ez) || 1, tt = -(q[0] * ex + q[1] * ez) / L, fx = q[0] + (ex / L) * tt, fz = q[1] + (ez / L) * tt, dist = Math.hypot(fx, fz); return Math.max(dist + Math.hypot(H, dist), Math.hypot(q[0], q[1])); }));
  const BOXR = Math.max(...bp.map(q => Math.hypot(q[0], q[1]))) + A * 1.15;
  const W1 = (f: BFrame, r: number): BFrame => ({ ...f, wide: true, reach: r });
  // (it. 965, Julian) the picture zooms back in as the sides come up: the room needed is how far the sides still lying
  // reach — it shrinks with each side that rises, smoothly —, never more than 1.7 × the pyramid's own size (it would
  // look too small) and never less than the pyramid itself
  const NORM = (Math.hypot(A * Math.SQRT2, H / 2) * 1.08) / 1.04, CAP = NORM * 1.7;
  const tipAt = (i: number, x: number) => { const v = flap(i, x)[2]; return Math.max(Math.hypot(v[0], v[2]), Math.abs(v[1])); };
  // (zooming in a little with every side that rises — not all at the end with the last one; a side still lying may reach
  // past the picture's own box into the room the formulas left, up to 1.8 × it)
  const reachAt = (x: number) => {
    const ps = bp.map((_, i) => { const s0 = rank(i) * GAPF; return ease(sub(x, s0, s0 + RISE)); });
    const mean = ps.reduce((u, v) => u + v, 0) / n, far = Math.max(...ps.map((p, i) => tipAt(i, p)));
    const top = Math.min(CAP, REACH);
    return Math.min(top, Math.max(NORM, NORM + (top - NORM) * (1 - mean), far / 1.8));
  };
  const RISE = 0.3, GAPF = n > 1 ? (1 - RISE) / (n - 1) : 0;
  const what = pb ? pb.say(a) : `a square, side a = ${a}`, word = pb ? pb.name.toLowerCase() : 'square';
  // (it. 996, Julian: "when you say d₁, put how long it is on the picture, then d₂") the base's numbers as the voice says
  // them: each one's line (a rhombus: its diagonal) drawn in 0.7 s from the moment its name is said, its number beside it
  const said: Record<string, number> = {};
  const numbersOn = (text: string, w: number, keepO = 1): Pick<BFrame, 'lines' | 'labels'> => {
    const ws = text.split(/\s+/), now = performance.now(), cue = (nm: string) => ws.findIndex((x, i) => x.replace(/[^\wₐ-ₜ₀-₉]/g, '') === nm && ws[i + 1] === '=');
    const prog = (nm: string) => { const c = cue(nm); if (c < 0 || w < c) return 0; said[nm] ??= now; return Math.min(1, (now - said[nm]) / 700); };
    const lines: Ln[] = [], labels: NonNullable<BFrame['labels']> = [];
    if (pb?.id === 'rhombus') {
      ([['d₁', 1, 3, a + 2], ['d₂', 0, 2, a]] as const).forEach(([nm, i, j, len]) => {
        const x = prog(nm); if (!x) return;
        const P1 = B(i), P2 = B(j);
        lines.push(...dr({ p: [P1, P2], c: '#fde68a', w: 2, front: () => true }, ease(x)));
        const mid: V3 = [(P1[0] * 0.35 + P2[0] * 0.65), lo, (P1[2] * 0.35 + P2[2] * 0.65)];
        labels.push({ p: [mid[0], lo + A * 0.12, mid[2]], s: `${nm} = ${len}`, o: sub(x, 0.6, 1) * keepO });
      });
    } else (pb ? pb.edges(a) : [[2, `a = ${a}`] as [number, string]]).forEach(([i, txt]) => {
      const nm = txt.split(' ')[0], x = prog(nm); if (!x) return;
      const P1 = B(i), P2 = B(i + 1), d = OUT[i];
      lines.push(...dr({ p: [P1, P2], c: '#fde68a', w: 3, front: () => true }, ease(x)));
      labels.push({ p: [(P1[0] + P2[0]) / 2 + d[0] * A * 0.32, lo, (P1[2] + P2[2]) / 2 + d[2] * A * 0.32], s: txt, o: sub(x, 0.6, 1) * keepO });
    });
    return { lines, labels };
  };
  const startT = `Start with the base: ${what}.`, boxT = `Start with a box with the same base, ${what}, and the same height, h = ${h}.`;
  return {
    'Raise the sides': [
      [4, startT, (x, w) => W1({ flat: [{ p: at(ease(sub(x, 0, 0.5)), lo) }], ...numbersOn(startT, w) }, NORM + (Math.min(CAP, REACH) - NORM) * ease(sub(x, 0, 0.6)))],
      [Math.max(6, n * 1.6), `On each side of the ${word} stands a triangle. Tip them up one by one, round the base, until their points meet at the top.`, x => { const L: Ln[] = []; const F: BFace[] = []; bp.forEach((_, i) => { const k = rank(i), s0 = k * GAPF, o = ease(sub(x, s0 - 0.04, s0 + 0.03)); if (o <= 0) return; const v = flap(i, ease(sub(x, s0, s0 + RISE))); F.push(...fd([face(v, [0, lo + 1, 0])], o)); L.push({ p: v, closed: true, o, c: VO_COL[4][1] }); }); return W1({ flat: [{ p: at(1, lo) }], faces: F, lines: L }, reachAt(x)); }],
      [3.5, `They meet in one point, h = ${h} above the base. The edges at the back are dotted: a pyramid. V = 1/3 · B · h.`, x => W1({ faces: pyr(), flat: [{ p: at(1, lo), o: 1 - sub(x, 0, 0.5) }], lines: [...baseE, ...slant].flatMap(l => (backE(l) ? dr(l, ease(sub(x, 0.15, 0.85))) : [l])) }, NORM)]],
    'Carve it out of a box': [
      [4.5, boxT, (x, w) => { const nb = numbersOn(boxT, w); return { faces: boxF(ease(sub(x, 0, 0.7))), lines: [...boxE.flatMap(l => dr(l, ease(sub(x, 0, 0.8)))), ...(nb.lines ?? [])], labels: nb.labels }; }],
      [4.5, 'Mark the middle of the top, and draw a line from it down to each corner of the base.', x => ({ faces: boxF(1), lines: [...boxE, ...slant.flatMap((l, i) => dr({ ...l, c: '#fde68a', nn: undefined }, ease(sub(x, (i / n) * 0.5, 0.45 + (i / n) * 0.5))))], dots: [P], dotO: ease(sub(x, 0, 0.15)) })],
      [6.5, `Now cut away the ${n} pieces around the pyramid and take them out. Together they are 2/3 of the box.`, x => { const kk = ease(sub(x, 0.15, 1)); return W1({ faces: [...bp.flatMap((_, i) => piece(i, kk * A * 1.1, 1 - sub(x, 0.7, 1))), ...pyr(ease(sub(x, 0, 0.4)))], lines: [...boxE.map(l => ({ ...l, o: 1 - sub(x, 0, 0.3) })), ...baseE, ...slant], dots: [P], dotO: 1 - sub(x, 0, 0.3) }, Math.min(CAP, BOXR)); }],
      [3.5, 'What is left is the pyramid: 1/3 of the box. V = 1/3 · B · h.', () => ({ faces: pyr(), lines: [...baseE, ...slant] })]],
    'Lift a shrinking base': [
      [4, startT, (x, w) => ({ flat: [{ p: at(ease(sub(x, 0, 0.5)), lo) }], ...numbersOn(startT, w) })],
      [5, 'Lift it and make it smaller as it rises, evenly, until it is a point: the top.', x => { const kk = ease(x), y = lo + H * kk, k = 1 - kk; return { faces: ring(1, k, lo, y), lines: dr(outline, sub(x, 0, 0.3)), flat: k > 0.03 ? [{ p: at(k, y) }] : [], dots: k <= 0.03 ? [[0, y, 0]] : [] }; }],
      [3.5, 'A pyramid: 1/3 of a box with the same base and height. V = 1/3 · B · h.', x => ({ faces: pyr(), lines: [...baseE, ...slant.flatMap(l => dr(l, ease(sub(x, 0, 0.7))))], dots: [P], dotO: 1 - sub(x, 0, 0.5) })]],
    'Stack thinner layers': [
      [6, 'Stack layers of the same shape, each one a little smaller than the one below…', x => { const m = 6, F: BFace[] = []; for (let i = 0; i < m; i++) { const o = Math.min(1, Math.max(0, ease(x) * m - i)); if (o <= 0) break; const k = 1 - (i + 0.5) / m, y0 = lo + (H * i) / m, y1 = lo + (H * (i + 1)) / m; F.push(...fd([...ring(k, k, y0, y1), { p: at(k, y1), n: UP }], o)); } return { faces: F }; }],
      [5, '…make the layers thinner and thinner, and the steps become the smooth pyramid.', x => { const k2 = ease(sub(x, 0.7, 1)), m = Math.round(6 + ease(Math.min(1, x / 0.7)) * 30), F: BFace[] = []; for (let i = 0; i < m; i++) { const k = 1 - (i + 0.5) / m, y0 = lo + (H * i) / m, y1 = lo + (H * (i + 1)) / m; F.push(...ring(k, k, y0, y1), { p: at(k, y1), n: UP }); } return { faces: [...fd(F, 1 - k2), ...pyr(k2)], lines: dr(outline, k2) }; }]],
  };
}
