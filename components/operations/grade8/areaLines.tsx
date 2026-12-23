"use client";

// (it. 1027) Areas of solids: the numbers, the working (line by line, as Volume's) and the words of Explain to Me. What
// covers the sides and what covers the bases have the two colours they have on the net (NET_COL)
import { type ReactElement, type ReactNode } from 'react';
import { rngOf } from '../../testing/model/probModel';
import { type VolT, pn } from './volGeo';
import { NET_COL } from './solNets';

export type AreaEx = { r: number; h: number; a: number };
// legs and long side, whole: the slanted height comes out exact
export const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [7, 24, 25], [12, 16, 20], [16, 12, 20], [10, 24, 26], [15, 20, 25], [20, 15, 25], [20, 21, 29], [21, 20, 29]];
const MOST = 25;
// [cylinder, cone, sphere, –, cube, pyramid], as Volume's examples are placed; the seed says how the cylinder is: flat, tall, …
export const areaExamples = (seed: number): AreaEx[] => {
  const n = Math.max(1, Math.round(seed)), g = rngOf(n * 7919 + 11), kind = n % 4;
  const r = kind === 1 ? g.int(1, 6) : kind === 0 ? g.int(5, MOST) : g.int(1, 14), h = kind === 0 ? g.int(1, Math.max(1, Math.floor(r * 0.7))) : kind === 1 ? g.int(Math.min(MOST, 3 * r), MOST) : g.int(Math.max(1, r), Math.min(MOST, 2 * r + 2));
  const flat = TRIPLES.filter(t => t[0] > t[1]), tall = TRIPLES.filter(t => t[0] < t[1]);
  const c = g.pick(kind % 2 ? tall : flat), p = g.pick((kind % 2 ? flat : tall).filter(t => 2 * t[0] <= 32));
  return [{ r, h, a: 4 }, { r: c[0], h: c[1], a: 4 }, { r: g.int(1, MOST), h: 0, a: 4 }, { r: 0, h: 0, a: 4 }, { r: 0, h: 0, a: g.int(1, MOST) }, { r: 0, h: p[1], a: 2 * p[0] }];
};
export const slantOf = (h: number, b: number): number => Math.round(Math.sqrt(h * h + b * b) * 100) / 100;
// the whole area: π left out for the round ones
export const areaOf = (t: VolT, { r, h, a }: AreaEx): { side: number; base: number; all: number } => {
  if (t === 0) return { side: 2 * r * h, base: 2 * r * r, all: 2 * r * h + 2 * r * r };
  if (t === 1) { const s = slantOf(h, r); return { side: r * s, base: r * r, all: r * s + r * r }; }
  if (t === 2) return { side: 4 * r * r, base: r * r, all: 4 * r * r };
  if (t === 3) return { side: 6 * a * a, base: a * a, all: 6 * a * a };
  const s = slantOf(h, a / 2); return { side: 2 * a * s, base: a * a, all: 2 * a * s + a * a };
};
export const Sd = ({ t, children }: { t: VolT; children: ReactNode }): ReactElement => <span className="inline-flex items-center gap-x-[0.4em]" style={{ color: `color-mix(in srgb, ${NET_COL[t][0]} 82%, white)` }}>{children}</span>;
export const Bs = ({ t, children }: { t: VolT; children: ReactNode }): ReactElement => <span className="inline-flex items-center gap-x-[0.4em]" style={{ color: `color-mix(in srgb, ${NET_COL[t][1]} 86%, white)` }}>{children}</span>;
export { pn };
