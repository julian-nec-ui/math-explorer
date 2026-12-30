"use client";

// (refactor step E3, moved from volPlay.tsx as it was) How a solid is built, Print: layer on layer, as a 3D printer
import { type VolT } from './volGeo';
import { dims, pyrPts, type BFace, type Turn, type V3 } from './volSpace';
import { type PyrBase } from './pyrBases';
import { ease } from '../../math/num';
import { sqf } from './solidParts';
import { frus, polyFr, circ, ball, rim, type Step, type Ln, sub, fd, face, UP, CORN } from './volPieces';

// (it. 1039, Julian: "a kind of 3D printing … the layers come from above, like a stack of coins let fall") Print: the shape
// built of coins, all the same thickness, dropped from above one after another. A coin falling is, at every height, as wide
// as the shape there — through a ball it grows to the middle and shrinks again before it lands — and lands as its own
// layer, with a little bounce. The shape stays drawn faintly meanwhile, so the growing and shrinking can be seen to follow it
export function printWay(t: VolT, r: number, h: number, a: number, pb: PyrBase | undefined, view: Turn, b = 0): Step[] {
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 4 || t === 6 ? pb : undefined, b);
  const N = t === 3 ? Math.max(4, Math.min(10, a)) : 10;
  const yb = t === 2 ? -R : t === 3 ? -A : -H / 2, yt = t === 2 ? R : t === 3 ? A : H / 2, dy = (yt - yb) / N, sky = yt + dy * 1.2;
  const bp: number[][] = t === 3 ? CORN.map(([i, j]) => [i * A, j * A]) : t === 4 || t === 6 ? pyrPts(pb, a, A) : [];
  // (it. 1058) the frustums: the cone's coins round, from R down to r; the pyramid's square, from a down to b
  // (it. 1189, Julian: "a coin is round; a base that is not needs its own word: the first pentagon, the second …") what a layer is called: on it (`one`), in the
  // voice (`One`, `many`; a slice of it, for it is thick). A parallelogram is too long a word for its edge
  const one = t <= 2 || t === 5 ? 'coin' : t === 3 ? 'square' : { square: 'square', rect: 'rectangle', rhombus: 'rhombus', para: 'slice', tri: 'triangle', penta: 'pentagon', hexa: 'hexagon' }[pb?.id ?? 'square'] ?? 'slice';
  const many = one === 'rhombus' ? 'rhombuses' : `${one}s`, first = one === 'coin' ? 'Coins' : one === 'slice' ? 'Slices' : `${one[0].toUpperCase()}${one.slice(1)} slices`;
  const round = t <= 2 || t === 5, ref = round ? R : 1, lowest = 0.08;
  // (how wide the shape is at height y: a radius, or the base's size times a factor; above it, as at its top — never less than a
  // little coin)
  const size = (y0: number) => {
    const y = Math.min(y0, yt), v = t === 0 ? R : t === 1 ? R * (1 - (y - yb) / H) : t === 2 ? Math.sqrt(Math.max(0, R * R - y * y)) : t === 3 ? 1 : t === 5 ? R - ((R - RB) * (Math.max(y, yb) - yb)) / H : t === 6 ? 1 - ((1 - RB / A) * (Math.max(y, yb) - yb)) / H : 1 - (y - yb) / H;
    return Math.max(ref * lowest, v);
  };
  // (the shape's real width there, a point at a tip)
  const real = (y: number) => (t === 1 ? R * Math.max(0, 1 - (y - yb) / H) : t === 2 ? Math.sqrt(Math.max(0, R * R - y * y)) : t === 4 ? Math.max(0, 1 - (y - yb) / H) : size(y));
  const ring = (m: number, y: number): V3[] => (round ? circ(m, y) : [...bp, bp[0]].map(q => [q[0] * m, y, q[1] * m] as V3));
  // (it. 1040, Julian: "the last piece of the cone exactly as it is, not a cylinder — the pyramids, anything that narrows") a coin
  // is the shape's own slice: m0 wide at its bottom (y0), m1 at its top — the cone's last one its tip
  const coin = (m0: number, m1: number, y0: number, shade: number): BFace[] => {
    const y1 = y0 + dy, c: V3 = [0, (y0 + y1) / 2, 0];
    const sides = round ? frus(m0, m1, y0, y1, 2 * Math.PI, 40) : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return face([[q[0] * m0, y0, q[1] * m0], [w[0] * m0, y0, w[1] * m0], [w[0] * m1, y1, w[1] * m1], [q[0] * m1, y1, q[1] * m1]], c); });
    return fd(m1 > ref * 0.02 ? [...sides, { p: ring(m1, y1).slice(0, -1), n: UP }] : sides, shade);
  };
  const ON = () => true;
  const edge = (m: number, y: number, o = 1): Ln => ({ p: ring(m, y), c: '#ffffffb0', w: 1.1, front: ON, o });
  const slot = (k: number) => yb + k * dy, shadeOf = (k: number, even = 0) => (k % 2 ? 0.8 + 0.2 * even : 1);
  // (landed: their slices exactly; `even` 0 … 1 the stripes and seams fade — the end, where they melt into one shape)
  const landed = (k: number, even = 0): { faces: BFace[]; lines: Ln[] } => ({
    faces: [...Array(k)].flatMap((_, i) => coin(real(slot(i)), real(slot(i) + dy), slot(i), shadeOf(i, even) * (1 - even))),
    lines: [...Array(k)].flatMap((_, i) => (real(slot(i) + dy) > ref * 0.02 ? [edge(real(slot(i) + dy), slot(i) + dy, 0.55 * (1 - even))] : [])),
  });
  // (coin k, u 0 … 1: falls (eased in, as a weight does) for 82% of the time, then bounces once and settles)
  const falling = (k: number, u: number) => {
    const f = sub(u, 0, 0.82), y = sky + (slot(k) - sky) * f * f, b = u > 0.82 ? Math.sin(sub(u, 0.82, 1) * Math.PI) * dy * 0.35 * (1 - sub(u, 0.82, 1)) : 0;
    const yy = y + b, m0 = u >= 1 ? real(slot(k)) : size(yy), m1 = u >= 1 ? real(slot(k) + dy) : Math.min(m0, Math.max(real(yy + dy), size(yy + dy) * (yy + dy > yt ? 0.6 : 1)));
    return { faces: coin(m0, m1, yy, shadeOf(k)), lines: m1 > ref * 0.02 ? [edge(m1, yy + dy)] : [], y: yy, m0, m1 };
  };
  // (the shape, faint: its outline, so the coins can be seen to follow it)
  const solid: BFace[] = t === 5 ? frus(R, RB, yb, yt) : t === 6 ? polyFr(bp, 1, RB / A, yb, yt) : t === 0 ? frus(R, R, yb, yt) : t === 1 ? frus(R, 0, yb, yt) : t === 2 ? ball(R, R) : t === 3 ? sqf(A, A, yb, yt) : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return face([[q[0], yb, q[1]], [w[0], yb, w[1]], [0, yt, 0]]); });
  const ghost: BFace[] = fd(solid, 0.14);
  const outline: Ln[] = t === 5 ? [{ ...rim(R, yb), o: 0.5 }, { ...rim(RB, yt), o: 0.5 }] : t === 0 ? [{ ...rim(R, yb), o: 0.5 }, { ...rim(R, yt), o: 0.5 }] : t === 1 || t === 2 ? [{ ...rim(R, t === 2 ? 0 : yb), o: 0.5 }] : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return { p: [[q[0], yb, q[1]], [w[0], yb, w[1]]] as V3[], o: 0.5 }; });
  // (it. 1054, Julian: "the words go down with the coin — on its edge if there is room, else beside it, never out of the frame")
  // "coin k of N" rides on the coin: on its side facing you, half way up it, if the coin is thick and wide enough for the words
  // (the words' size taken against the picture's: about 4.5% and 28% of its larger side); else beside it, to the right as seen,
  // if that stays within the shape's width; else just above it, in the middle
  const tr = (v: V3): V3 => { const { ax, ay, az } = view; let [x, y, z] = v; let c = Math.cos(ay), s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(ax); s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c]; return [x, y, z]; };
  const wide = round ? R : Math.max(...bp.map(q => Math.hypot(q[0], q[1]))), big = Math.max(2 * wide, yt - yb), textH = big * 0.045, textW = big * 0.28;
  const best = (f: (q: number) => number): number => { let bq = 0, bv = -Infinity; for (let i = 0; i < 360; i++) { const q = (i / 360) * 2 * Math.PI, v = f(q); if (v > bv) { bv = v; bq = q; } } return bq; };
  const qFront = best(q => tr([Math.cos(q), 0, Math.sin(q)])[2]), qRight = best(q => tr([Math.cos(q), 0, Math.sin(q)])[0]);
  // (a square base: the middle of its side most facing you, and its reach that way)
  const sideFront = round ? null : bp.map((q, i) => { const w = bp[(i + 1) % bp.length]; return [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2]; }).reduce((m, c) => (tr([c[0], 0, c[1]])[2] > tr([m[0], 0, m[1]])[2] ? c : m));
  const count = (k: number, o = 1, y0 = slot(k), m0 = real(slot(k)), m1 = real(slot(k) + dy), num = false) => {
    // (it. 1055: a landed coin keeps only its number — narrower words, the same rule)
    const m = (m0 + m1) / 2, reach = round ? m : m * Math.hypot(sideFront![0], sideFront![1]), s2 = num ? `${k + 1}` : `${one} ${k + 1} of ${N}`, w = num ? big * 0.06 : textW * Math.max(1, s2.length / 12);
    let p: V3;
    if (dy >= textH * 1.15 && 2 * reach * 0.85 >= w) p = round ? [m * Math.cos(qFront), y0 + dy / 2, m * Math.sin(qFront)] : [sideFront![0] * m, y0 + dy / 2, sideFront![1] * m];
    else if (reach + w * 1.05 <= wide * 1.15) { const d = reach + w * 0.55; p = [d * Math.cos(qRight), y0 + dy / 2, d * Math.sin(qRight)]; }
    else p = [0, y0 + dy + textH * 0.9, 0];
    return { p, s: s2, o, c: '#fde68a' };
  };
  // (it. 1055, Julian: "leave each landed coin with its number — 1, then 2 … — and when all melts into one, the numbers go") the
  // numbers of the coins already down
  const nums = (k: number, o = 1) => [...Array(k)].map((_, i) => count(i, o, slot(i), real(slot(i)), real(slot(i) + dy), true));
  const how = t === 5 || t === 6 ? 'it shrinks a little as it falls, until it fits its place' : t === 0 ? 'it is the same circle all the way down' : t === 2 ? 'it grows to the middle of the ball, then shrinks again before it lands' : t === 3 ? 'it is the same square all the way down' : 'it grows as it falls, until it reaches its place';
  const box = pb === undefined || pb.id === 'square' || pb.id === 'rect' ? 'box' : 'prism'; // (what holds three of the pyramid)
  const end = t === 5 ? 'Done: a cone frustum. Its coins shrink from the big circle to the small one, and stop there: no tip.' : t === 6 ? `Done: a pyramid frustum. Its ${many} shrink to the small top, and stop there: no point at the top.` : t === 0 ? `${N} equal coins, h = ${h} high: base area times height.` : t === 1 ? 'Done: a cone. Its coins get smaller and smaller: it holds a third of the cylinder.' : t === 2 ? 'Done: a ball, small coins, then big ones in the middle, then small ones again.' : t === 3 ? `Done: a cube, ${N} equal squares: a · a · a.` : `Done: a pyramid. Its ${many} shrink to a point: it holds a third of the ${box}.`;
  return [
    [5, `${first} of the same thickness fall from above. Watch the first ${one}: ${how}.`, x => { const F = falling(0, x); return { faces: [...ghost, ...F.faces], lines: [...outline, ...F.lines], labels: [count(0, 1, F.y, F.m0, F.m1)] }; }],
    // (it. 1040, Julian: "slower, and not faster and faster towards the end") the same time for every coin
    [1.3 * (N - 1), `Then the next ${one}, and the next, each one landing on the one before.`, x => {
      const f = 1 + (N - 1) * Math.min(0.9999, x), k = Math.floor(f), L = landed(k), F = falling(k, f - k);
      return { faces: [...ghost, ...L.faces, ...F.faces], lines: [...outline, ...L.lines, ...F.lines], labels: [...nums(k), ...(k < N ? [count(k, 1, F.y, F.m0, F.m1)] : [])] };
    }],
    // (it. 1040, Julian: "when all is printed, morph them into the final shape — the layers melt into one another") the stripes
    // and seams fade while the whole shape comes up through them
    [3.6, end, x => { const e = ease(sub(x, 0, 0.75)), L = landed(N, e); return { faces: [...fd(solid, 0.14 + 0.86 * e), ...L.faces], lines: [...outline.map(l => ({ ...l, o: (l.o ?? 1) * (0.5 + 0.5 * e) })), ...L.lines], labels: nums(N, 1 - sub(x, 0, 0.45)) }; }],
  ];
}
