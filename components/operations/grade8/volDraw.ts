"use client";

// (refactor step E3, moved from volPlay.tsx as it was) How a solid is built, Draw: line by line, as on paper
import { type VolT } from './volGeo';
import { dims, pyrPts, type BFace, type Turn, type V3 } from './volSpace';
import { type PyrBase } from './pyrBases';
import { ease } from '../../math/num';
import { frus, circ, ball, rim, type Step, type Ln, sub, dr, fd, face, UP, CORN } from './volPieces';

export function drawWay(t: VolT, r: number, h: number, a: number, pb: PyrBase | undefined, view: Turn): Step[] {
  const { R, H, A } = dims(t, r, h, a, t === 4 ? pb : undefined), lo = -H / 2;
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  // (the outline of a round side as it is seen now: where its normal turns from the viewer — the two lines a hand draws)
  const sil = (nrm: (th: number) => V3): number[] => {
    const out: number[] = [], N = 720;
    let prev = tr(nrm(0))[2];
    for (let i = 1; i <= N; i++) { const th = (i / N) * 2 * Math.PI, z = tr(nrm(th))[2]; if ((z > 0) !== (prev > 0)) out.push(th); prev = z; }
    return out.length >= 2 ? out.slice(0, 2) : [0, Math.PI];
  };
  const P = (rr: number, th: number, y: number): V3 => [rr * Math.cos(th), y, rr * Math.sin(th)];
  const radial = (th: number): V3 => [Math.cos(th), 0, Math.sin(th)];
  const ON = () => true;
  const fill = (F: BFace[], x: number) => fd(F, ease(sub(x, 0.35, 1)));
  // (it. 1036, Julian: "the radius from one side across, square to the sides, not slanting") out to the circle's rightmost point
  // as it is seen: level on the screen, where the side starts up
  const qR = (() => { let best = 0, bx = -Infinity; for (let i = 0; i < 720; i++) { const q = (i / 720) * 2 * Math.PI, x = tr(radial(q))[0]; if (x > bx) { bx = x; best = q; } } return best; })();
  const rLine = (y: number, x: number): Ln[] => dr({ p: [[0, y, 0], P(R, qR, y)], c: '#fde68a', w: 2.6, front: ON }, ease(x));
  const rLab = (y: number, o: number) => ({ p: [(R / 2) * Math.cos(qR), y + Math.max(R, H) * 0.05, (R / 2) * Math.sin(qR)] as V3, s: `r = ${r}`, o, c: '#fde68a' });
  if (t === 0 || t === 1) {
    const cone = t === 1, top = lo + H;
    const th = cone ? sil(q => { const L = Math.hypot(H, R) || 1; return [(Math.cos(q) * H) / L, R / L, (Math.sin(q) * H) / L]; }) : sil(radial);
    const sides = (x: number): Ln[] => th.flatMap(q => dr({ p: [P(R, q, lo), cone ? [0, top, 0] : P(R, q, top)], front: ON }, ease(x)));
    const solid = cone ? frus(R, 0, lo, top) : frus(R, R, lo, top);
    return [
      [3.2, `Draw the base: a circle with radius r = ${r}.`, x => ({ lines: [...dr(rim(R, lo), ease(sub(x, 0, 0.75))), ...rLine(lo, sub(x, 0.55, 1))], labels: [rLab(lo, sub(x, 0.75, 1))] })],
      [3.4, cone ? `From the edge of the circle, the sides climb, h = ${h} up, and meet at the tip.` : `From the edge of the circle, the sides go straight up, h = ${h}.`, x => ({ lines: [rim(R, lo), ...rLine(lo, 1), ...sides(x), ...dr({ p: [[0, lo, 0], [0, top, 0]], c: '#7dd3fc', w: 1.8, front: ON }, ease(sub(x, 0.3, 1)))], labels: [rLab(lo, 1), { p: [Math.max(R, H) * 0.1, lo + H * 0.55, 0], s: `h = ${h}`, o: sub(x, 0.75, 1), c: '#7dd3fc' }], dots: cone ? [[0, top, 0]] : undefined, dotO: cone ? sub(x, 0.9, 1) : 0 })],
      [3.2, cone ? 'That is a cone: one circle, and a side that ends in a point.' : 'Close it at the top with the same circle: a cylinder.', x => ({ faces: fill(solid, x), lines: [rim(R, lo), ...rLine(lo, 1), ...sides(1), ...(cone ? [] : dr(rim(R, top), ease(sub(x, 0, 0.7)))), { p: [[0, lo, 0], [0, top, 0]], c: '#7dd3fc', w: 1.8, front: ON }], labels: [rLab(lo, 1), { p: [Math.max(R, H) * 0.1, lo + H * 0.55, 0], s: `h = ${h}`, c: '#7dd3fc' }] })],
    ];
  }
  if (t === 2) {
    // (the ball's outline is a circle facing the viewer, whatever the turn: drawn in the plane across the line of sight)
    const inv = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(-az), s = Math.sin(-az);[x, y] = [x * c - y * s, x * s + y * c]; c = Math.cos(-ax); s = Math.sin(-ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(-ay); s = Math.sin(-ay);[x, z] = [x * c + z * s, -x * s + z * c]; return [x, y, z]; };
    const u = inv([1, 0, 0]), v = inv([0, 1, 0]);
    const outline = { p: [...Array(97)].map((_, i) => { const q = (i / 96) * 2 * Math.PI; return [R * (u[0] * Math.cos(q) + v[0] * Math.sin(q)), R * (u[1] * Math.cos(q) + v[1] * Math.sin(q)), R * (u[2] * Math.cos(q) + v[2] * Math.sin(q))] as V3; }), front: ON };
    return [
      [3.2, `Draw the outline: a circle with radius r = ${r}.`, x => ({ lines: [...dr(outline, ease(sub(x, 0, 0.8)))], dots: [[0, 0, 0]], dotO: sub(x, 0, 0.2) })],
      [3.4, 'Then the circle around its middle, the equator. Its back half is hidden, so it is dotted.', x => ({ lines: [outline, ...dr(rim(R, 0), ease(sub(x, 0, 0.8))), ...rLine(0, sub(x, 0.6, 1))], labels: [rLab(0, sub(x, 0.8, 1))], dots: [[0, 0, 0]] })],
      [3, 'Every point is r away from the centre: a sphere.', x => ({ faces: fill(ball(R, R), x), lines: [outline, rim(R, 0), ...rLine(0, 1)], labels: [rLab(0, 1)], dots: [[0, 0, 0]] })],
    ];
  }
  // ——— the cube and the pyramid: corners, the base's edges one after another, then the edges up together ———
  const bp: number[][] = t === 3 ? CORN.map(([i, j]) => [i * A, j * A]) : pyrPts(pb, a, A);
  const n = bp.length, yb = t === 3 ? -A : lo, yt = t === 3 ? A : lo + H, apex: V3 = [0, yt, 0];
  const B = (i: number): V3 => [bp[i % n][0], yb, bp[i % n][1]], T = (i: number): V3 => [bp[i % n][0], yt, bp[i % n][1]];
  const cen: V3 = [0, t === 3 ? 0 : yb + (yt - yb) / 4, 0];
  const faces: BFace[] = t === 3 ? [face(bp.map((_, i) => B(i)), cen), face(bp.map((_, i) => T(i)), cen), ...bp.map((_, i) => face([B(i), B(i + 1), T(i + 1), T(i)], cen))]
    : [face(bp.map((_, i) => B(i)), cen), ...bp.map((_, i) => face([B(i), B(i + 1), apex], cen))];
  const side = (i: number) => faces[t === 3 ? 2 + (i % n) : 1 + (i % n)].n, baseN = faces[0].n, topN = t === 3 ? faces[1].n : UP;
  const baseE = (i: number): Ln => ({ p: [B(i), B(i + 1)], nn: [baseN, side(i)] });
  const upE = (i: number): Ln => ({ p: [B(i), t === 3 ? T(i) : apex], nn: [side(i + n - 1), side(i)] });
  const topE = (i: number): Ln => ({ p: [T(i), T(i + 1)], nn: [topN, side(i)] });
  // (the base drawn as one stroke, corner after corner)
  const baseAll = (x: number): Ln[] => bp.flatMap((_, i) => dr(baseE(i), ease(sub(x * n, i, i + 1))));
  const what = t === 3 ? `a square, side a = ${a}` : pb ? pb.say(a) : `a square, side a = ${a}`;
  // (a's name outside the base, off the middle of its first side, away from the centre)
  const aLab = (o: number) => { const mx = (B(0)[0] + B(1)[0]) / 2, mz = (B(0)[2] + B(1)[2]) / 2, L = Math.hypot(mx, mz) || 1; return { p: [mx + (mx / L) * A * 0.42, yb, mz + (mz / L) * A * 0.42] as V3, s: `a = ${a}`, o, c: '#fde68a' }; };
  return t === 3 ? [
    [3.4, `Draw the base: ${what}.`, x => ({ lines: baseAll(sub(x, 0, 0.85)), labels: [aLab(sub(x, 0.8, 1))] })],
    [3, `From its four corners, the edges go straight up, a = ${a}.`, x => ({ lines: [...bp.map((_, i) => baseE(i)), ...bp.flatMap((_, i) => dr(upE(i), ease(x)))], labels: [aLab(1)] })],
    [3.2, 'Close the top with the same square: a cube. The edges at the back are dotted.', x => ({ faces: fill(faces, x), lines: [...bp.map((_, i) => baseE(i)), ...bp.map((_, i) => upE(i)), ...bp.flatMap((_, i) => dr(topE(i), ease(sub(x * n, i, i + 1))))], labels: [aLab(1)] })],
  ] : [
    [Math.max(3.4, n * 0.8), `Draw the base: ${what}.`, x => ({ lines: baseAll(sub(x, 0, 0.85)), labels: [aLab(sub(x, 0.8, 1))] })],
    [3.4, `From every corner, an edge climbs, all at once, until they meet at the top, h = ${h} above the base.`, x => ({ lines: [...bp.map((_, i) => baseE(i)), ...bp.flatMap((_, i) => dr(upE(i), ease(x)))], labels: [aLab(1)], dots: [apex], dotO: sub(x, 0.9, 1) })],
    [3.2, 'They meet in one point: a pyramid. The edges at the back are dotted.', x => ({ faces: fill(faces, x), lines: [...bp.map((_, i) => baseE(i)), ...bp.map((_, i) => upE(i))], labels: [aLab(1)] })],
  ];
}
// (it. 1058, Julian: "the cone frustum and the pyramid frustum, as the others: how they are built") Draw: the big base, the sides
// climbing and leaning in, the small top closing it; the old ways: cut the tip off a whole cone (pyramid), or lift a shrinking
// base and stop before it is a point
export function frDraw(t: 5 | 6, r: number, h: number, a: number, b: number, view: Turn, pb?: PyrBase): Step[] {
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 6 ? pb : undefined, b), lo = -H / 2, top = H / 2;
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  const ON = () => true;
  const fill = (F: BFace[], x: number) => fd(F, ease(sub(x, 0.35, 1)));
  const hAxis: Ln = { p: [[0, lo, 0], [0, top, 0]], c: '#7dd3fc', w: 1.8, front: ON };
  const hLab = (o: number) => ({ p: [Math.max(R, A, H) * 0.1, lo + H * 0.55, 0] as V3, s: `h = ${h}`, o, c: '#7dd3fc' });
  if (t === 5) {
    const P = (rr: number, th: number, y: number): V3 => [rr * Math.cos(th), y, rr * Math.sin(th)];
    const L = Math.hypot(H, R - RB) || 1, nrm = (q: number): V3 => [(Math.cos(q) * H) / L, (R - RB) / L, (Math.sin(q) * H) / L];
    const th: number[] = []; { let prev = tr(nrm(0))[2]; for (let i = 1; i <= 720; i++) { const q = (i / 720) * 2 * Math.PI, z = tr(nrm(q))[2]; if ((z > 0) !== (prev > 0)) th.push(q); prev = z; } }
    const sil = th.length >= 2 ? th.slice(0, 2) : [0, Math.PI];
    const qR = (() => { let best = 0, bx = -Infinity; for (let i = 0; i < 720; i++) { const q = (i / 720) * 2 * Math.PI, x = tr([Math.cos(q), 0, Math.sin(q)])[0]; if (x > bx) { bx = x; best = q; } } return best; })();
    const rad = (rr: number, y: number, x: number): Ln[] => dr({ p: [[0, y, 0], P(rr, qR, y)], c: '#fde68a', w: 2.6, front: ON }, ease(x));
    const lab = (rr: number, y: number, s2: string, o: number) => ({ p: [(rr / 2) * Math.cos(qR), y + Math.max(R, H) * 0.05, (rr / 2) * Math.sin(qR)] as V3, s: s2, o, c: '#fde68a' });
    const sides = (x: number): Ln[] => sil.flatMap(q => dr({ p: [P(R, q, lo), P(RB, q, top)], front: ON }, ease(x)));
    const solid = [...frus(R, RB, lo, top), { p: circ(RB, top).slice(0, 48), n: UP }];
    return [
      [3.2, `Draw the base: a circle with the big radius R = ${r}.`, x => ({ lines: [...dr(rim(R, lo), ease(sub(x, 0, 0.75))), ...rad(R, lo, sub(x, 0.55, 1))], labels: [lab(R, lo, `R = ${r}`, sub(x, 0.75, 1))] })],
      [3.4, `From the edge of the circle, the sides climb h = ${h} up, leaning in a little.`, x => ({ lines: [rim(R, lo), ...rad(R, lo, 1), ...sides(x), ...dr(hAxis, ease(sub(x, 0.3, 1)))], labels: [lab(R, lo, `R = ${r}`, 1), hLab(sub(x, 0.75, 1))] })],
      [3.6, `Close it at the top with a smaller circle, r = ${b}: a cone with its tip cut off, a cone frustum.`, x => ({ faces: fill(solid, x), lines: [rim(R, lo), ...rad(R, lo, 1), ...sides(1), ...dr(rim(RB, top), ease(sub(x, 0, 0.6))), ...rad(RB, top, sub(x, 0.4, 0.9)), hAxis], labels: [lab(R, lo, `R = ${r}`, 1), hLab(1), lab(RB, top, `r = ${b}`, sub(x, 0.7, 1))] })],
    ];
  }
  const bp = pyrPts(pb, a, A), n = bp.length, kk = RB / A;
  const Bv = (i: number): V3 => [bp[i % n][0], lo, bp[i % n][1]], Tv = (i: number): V3 => [bp[i % n][0] * kk, top, bp[i % n][1] * kk];
  const cen: V3 = [0, 0, 0];
  const faces: BFace[] = [face(bp.map((_, i) => Bv(i)), cen), face(bp.map((_, i) => Tv(i)), cen), ...bp.map((_, i) => face([Bv(i), Bv(i + 1), Tv(i + 1), Tv(i)], cen))];
  const side = (i: number) => faces[2 + (i % n)].n;
  const baseE = (i: number): Ln => ({ p: [Bv(i), Bv(i + 1)], nn: [faces[0].n, side(i)] });
  const upE = (i: number): Ln => ({ p: [Bv(i), Tv(i)], nn: [side(i + n - 1), side(i)] });
  const topE = (i: number): Ln => ({ p: [Tv(i), Tv(i + 1)], nn: [faces[1].n, side(i)] });
  const baseAll = (x: number): Ln[] => bp.flatMap((_, i) => dr(baseE(i), ease(sub(x * n, i, i + 1))));
  const topAll = (x: number): Ln[] => bp.flatMap((_, i) => dr(topE(i), ease(sub(x * n, i, i + 1))));
  // (a word off the middle of the front side, outwards — on the bottom, or on the top for b)
  const fr0 = bp.map((q, i) => { const w = bp[(i + 1) % n]; return [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2]; }).reduce((m, c) => (tr([c[0], 0, c[1]])[2] > tr([m[0], 0, m[1]])[2] ? c : m));
  const edgeLab = (y: number, s0: number, s2: string, o: number) => { const L0 = Math.hypot(fr0[0], fr0[1]) || 1, f = (s0 / A) + (A * 0.3) / L0; return { p: [fr0[0] * f, y, fr0[1] * f] as V3, s: s2, o, c: '#fde68a' }; };
  const sq6 = !pb || pb.id === 'square', aTxt = sq6 ? `a = ${a}` : pb.edges(a)[0]?.[1] ?? `a = ${a}`;
  return [
    [3.4, `Draw the base: ${sq6 ? `a square, side a = ${a}` : pb.say(a).split(':')[0]}.`, x => ({ lines: baseAll(sub(x, 0, 0.85)), labels: [edgeLab(lo, A, aTxt, sub(x, 0.8, 1))] })],
    [3.4, `From its four corners, the edges climb h = ${h} up, leaning in.`, x => ({ lines: [...bp.map((_, i) => baseE(i)), ...bp.flatMap((_, i) => dr(upE(i), ease(x))), ...dr(hAxis, ease(sub(x, 0.3, 1)))], labels: [edgeLab(lo, A, aTxt, 1), hLab(sub(x, 0.75, 1))] })],
    [3.6, sq6 ? `Close the top with a smaller square, b = ${b}: a pyramid with its top cut off, a pyramid frustum. The edges at the back are dotted.` : 'Close the top with the same shape, half as wide: a pyramid with its top cut off, a pyramid frustum. The edges at the back are dotted.', x => ({ faces: fill(faces, x), lines: [...bp.map((_, i) => baseE(i)), ...bp.map((_, i) => upE(i)), ...topAll(sub(x, 0, 0.7)), hAxis], labels: [edgeLab(lo, A, aTxt, 1), hLab(1), ...(sq6 ? [edgeLab(top, RB, `b = ${b}`, sub(x, 0.65, 1))] : [])] })],
  ];
}
