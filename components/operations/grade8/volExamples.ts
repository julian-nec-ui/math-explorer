"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) Volume's examples: the numbers of the eight shapes for a New Numbers seed, the frustums'
// from Pythagorean triples
import { rngOf } from '../../testing/model/probModel';
import { topOk } from './volGeo';

// (it. 951) six examples: 1. cylinder → cone → sphere, 2. a cylinder, 3. a cone, 4. a sphere, 5. a cube (a), 6. a square
// pyramid (a even, h below a — Julian: not tall over a small base)
export type Ex = { r: number; h: number; a: number; b?: number; py?: FrPy };
// (it. 1058) a frustum's Pythagoras: the slant (g on the cone, s on the pyramid), the diagonal D, or back from the slant to the
// small radius / side ('inv') — in turn, by New Numbers
export type FrPy = 'g' | 'D' | 'inv' | 'o';
// (whole-number right triangles: two legs and the long side)
// (a frustum's top, of a size that can be seen: `topOk`)
const topOf = (g: ReturnType<typeof rngOf>, big: (top: number) => number, from: number, to: number, step = 1): number => {
  const L: number[] = [];
  for (let q = from; q <= to; q += step) if (topOk(q, big(q))) L.push(q);
  return L[g.int(0, L.length - 1)];
};
const TRIPLES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [12, 5, 13], [4, 3, 5], [8, 6, 10], [12, 9, 15], [15, 8, 17], [16, 12, 20], [24, 7, 25], [20, 15, 25], [24, 10, 26], [21, 20, 29]];
function frustaOf(g: ReturnType<typeof rngOf>, py: FrPy): [Ex, Ex] {
  // the cone: R − r (slant) or R + r (diagonal) a leg of a whole triangle whose other leg is h
  const pickT = (ok: (d: number, hh: number) => boolean) => { const L = TRIPLES.filter(([d, hh]) => ok(d, hh)); return L[g.int(0, L.length - 1)]; };
  let cone: Ex, pyr: Ex;
  if (py === 'D') {
    const [s0, hh] = pickT((d, q) => d >= 3 && d <= 25 && q <= 25);
    const r = topOf(g, q => s0 - q, 1, s0), R = s0 - r;
    cone = { r: R, b: r, h: hh, a: 4, py };
    // the pyramid: D² = h² + (a + b)² / 2 — a + b even, so that half its square is whole
    const a = 2 * g.int(3, 11), b = topOf(g, () => a, 2, a, 2), ph = g.int(2, 20);
    pyr = { r: 0, a, b, h: ph, py };
  } else if (py === 'o') {
    // (the line from the top's centre to the bottom's edge over R: R and h a whole triangle's legs)
    const [R, hh] = pickT((d0, q) => d0 >= 2 && d0 <= 25 && q <= 25);
    cone = { r: R, b: topOf(g, () => R, 1, R), h: hh, a: 4, py };
    const a = 2 * g.int(3, 11), b = topOf(g, () => a, 1, a);
    pyr = { r: 0, a, b, h: g.int(2, 20), py };
  } else {
    const [d, hh] = pickT((d0, q) => d0 <= 16 && q <= 25);
    const r = topOf(g, q => q + d, 1, 25 - d), R = r + d;
    cone = { r: R, b: r, h: hh, a: 4, py };
    // the pyramid: (a − b) / 2 a leg of a whole triangle whose other leg is h
    const [d2, h2] = pickT((d0, q) => d0 <= 8 && q <= 24);
    const b = topOf(g, q => q + 2 * d2, 1, 24 - 2 * d2), a = b + 2 * d2;
    pyr = { r: 0, a, b, h: h2, py };
  }
  return [cone, pyr];
}
// (it. 1025, Julian: "from 1 to 25, varied: h = 1 and r = 3, or h = 3 and r = 1") four kinds in turn — flat, tall, about as
// high as wide, anything —, the seed says which: New Numbers never gives the same kind twice in a row (useProblem). Most
// of the time a cone's volume comes out whole (r² · h a multiple of 3)
const MOST = 25;
const VO_KINDS = 4;
export const examplesOf = (seed: number): Ex[] => {
  const n = Math.max(1, Math.round(seed)), g = rngOf(n * 7919), kind = n % VO_KINDS;
  const pair = (kd: number): { r: number; h: number } => {
    const any = g.int(0, 3) === 0;
    for (;;) {
      const r = kd === 1 ? g.int(1, 7) : kd === 0 ? g.int(3, MOST) : g.int(1, MOST);
      const h = kd === 0 ? g.int(1, Math.max(1, Math.floor(r * 0.8))) : kd === 1 ? g.int(Math.min(MOST, 3 * r), MOST) : kd === 2 ? g.int(r, Math.min(MOST, Math.max(r, Math.round(r * 2.6)))) : g.int(1, MOST);
      if (any || (r * r * h) % 3 === 0) return { r, h };
    }
  };
  const a = { ...pair(kind), a: 4 };
  const b = { ...pair((kind + 1) % VO_KINDS), a: 4 }, c = { ...pair((kind + 2) % VO_KINDS), a: 4 };
  // (the pyramid: a even — a/2, a − 2 and a/2 + 1 are lengths of its other bases —, from flat to tall like the others)
  const pa = 2 * g.int(2, 12), ph = kind === 0 ? g.int(1, Math.max(1, pa / 2 - 1)) : kind === 1 ? g.int(Math.min(MOST, pa + 1), MOST) : g.int(1, MOST);
  // (it. 1058) 7. a cone frustum, 8. a square pyramid frustum
  const py: FrPy = (['g', 'D', 'inv', 'o'] as const)[n % 4];
  return [a, b, c, { r: g.int(1, MOST), h: 0, a: 4 }, { r: 0, h: 0, a: g.int(1, MOST) }, { r: 0, h: ph, a: pa }, ...frustaOf(g, py)];
};
