// (it. 1144) The figures of the drawing board: their letters, what comes out of their numbers, when they can't be, and how much room they take
import { num } from './pad';

export type FigKind = 'cylinder' | 'cone' | 'cutcone' | 'sphere' | 'cube' | 'cuboid' | 'pyramid' | 'cutpyramid' | 'triangle' | 'rectangle' | 'square' | 'circle' | 'parallelogram' | 'trapezoid';
export type Nums = Record<string, number>;
export const LET: Record<string, string> = { r: '#46e08a', R: '#ffa552', h: '#c3a8ff', a: '#ffe066', b: '#46e08a', c: '#ffa552', B: '#ffa552', A: '#ffa552', s: '#ff9ed2' };
/** how much we look at them from above, and what is left of a height seen so */
export const K = 0.34, C = 0.94;
const P3 = 3.14, f = num;
type Fig = { name: string; v: string[]; bad?: (v: Nums) => string; out: (v: Nums) => [string, string] };
export const FIG: Record<FigKind, Fig> = {
  cylinder: { name: 'Cylinder', v: ['r', 'h'], out: v => [`V ≈ ${f(P3 * v.r ** 2 * v.h)}`, `The base times the height: 3.14 · ${f(v.r)}² · ${f(v.h)}.`] },
  cone: { name: 'Cone', v: ['r', 'h'], out: v => [`V ≈ ${f((P3 * v.r ** 2 * v.h) / 3)}`, `A third of the cylinder: 3.14 · ${f(v.r)}² · ${f(v.h)} ÷ 3.`] },
  cutcone: { name: 'Cut cone', v: ['R', 'r', 'h'], bad: v => (v.r > v.R ? 'r is the small circle: it can’t be bigger than R.' : ''), out: v => [`V ≈ ${f((P3 * v.h * (v.R ** 2 + v.R * v.r + v.r ** 2)) / 3)}`, v.r === v.R ? 'r and R are the same now: it is a cylinder.' : `3.14 · ${f(v.h)} · (${f(v.R)}² + ${f(v.R)} · ${f(v.r)} + ${f(v.r)}²) ÷ 3.`] },
  sphere: { name: 'Sphere', v: ['r'], out: v => [`V ≈ ${f((4 * P3 * v.r ** 3) / 3)}`, `4 · 3.14 · ${f(v.r)}³ ÷ 3.`] },
  cube: { name: 'Cube', v: ['a'], out: v => [`V = ${f(v.a ** 3)}`, `The edge three times: ${f(v.a)} · ${f(v.a)} · ${f(v.a)}.`] },
  cuboid: { name: 'Cuboid', v: ['a', 'b', 'c'], out: v => [`V = ${f(v.a * v.b * v.c)}`, v.a === v.b && v.b === v.c ? 'All its edges are the same now: it is a cube.' : `Its three edges: ${f(v.a)} · ${f(v.b)} · ${f(v.c)}.`] },
  pyramid: { name: 'Pyramid', v: ['a', 'h'], out: v => [`V ${Math.abs(((v.a * v.a * v.h) / 3) * 100 - Math.round(((v.a * v.a * v.h) / 3) * 100)) > 1e-6 ? '≈' : '='} ${f((v.a * v.a * v.h) / 3)}`, `A third of the box: ${f(v.a)}² · ${f(v.h)} ÷ 3.`] },
  cutpyramid: { name: 'Cut pyramid', v: ['A', 'a', 'h'], bad: v => (v.a > v.A ? 'a is the small square: it can’t be bigger than A.' : ''), out: v => [`V ≈ ${f((v.h * (v.A ** 2 + v.A * v.a + v.a ** 2)) / 3)}`, v.a === v.A ? 'a and A are the same now: it is a box.' : `${f(v.h)} · (${f(v.A)}² + ${f(v.A)} · ${f(v.a)} + ${f(v.a)}²) ÷ 3.`] },
  triangle: { name: 'Triangle', v: ['a', 'b', 'c'], bad: v => { const [x, y, z] = [v.a, v.b, v.c].sort((p, q) => p - q); return x + y <= z ? `${f(x)} + ${f(y)} is not more than ${f(z)}: the two short sides don’t reach each other.` : ''; },
    out: v => { const p = (v.a + v.b + v.c) / 2, S = Math.sqrt(p * (p - v.a) * (p - v.b) * (p - v.c)), h = (2 * S) / v.c, s = [v.a, v.b, v.c].sort((x, y) => x - y), right = Math.abs(s[0] ** 2 + s[1] ** 2 - s[2] ** 2) < 0.01, near = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6; return [`Around ${f(v.a + v.b + v.c)}, area ${near(S) ? '=' : '≈'} ${f(S)}`, `${right ? 'It has a right angle.' : s[0] === s[2] ? 'All its sides are the same.' : s[0] === s[1] || s[1] === s[2] ? 'Two of its sides are the same.' : 'Its sides are all different.'} Area: the base times the height, halved, ${f(v.c)} · ${f(h)} ÷ 2.`]; } },
  rectangle: { name: 'Rectangle', v: ['a', 'b'], out: v => [`Around ${f(2 * (v.a + v.b))}, area = ${f(v.a * v.b)}`, v.a === v.b ? 'Its sides are the same now: it is a square.' : `Around: 2 · (${f(v.a)} + ${f(v.b)}). Area: ${f(v.a)} · ${f(v.b)}.`] },
  square: { name: 'Square', v: ['a'], out: v => [`Around ${f(4 * v.a)}, area = ${f(v.a ** 2)}`, `Around: 4 · ${f(v.a)}. Area: ${f(v.a)} · ${f(v.a)}.`] },
  circle: { name: 'Circle', v: ['r'], out: v => [`Around ≈ ${f(2 * P3 * v.r)}, area ≈ ${f(P3 * v.r ** 2)}`, `Around: 2 · 3.14 · ${f(v.r)}. Area: 3.14 · ${f(v.r)}².`] },
  parallelogram: { name: 'Parallelogram', v: ['a', 'b', 'h'], bad: v => (v.h > v.b ? 'h goes straight up, b is slanted: h can’t be longer than b.' : ''), out: v => [`Around ${f(2 * (v.a + v.b))}, area = ${f(v.a * v.h)}`, v.h === v.b ? 'h and b are the same now: it stands straight, a rectangle.' : `Area: the base times the height, ${f(v.a)} · ${f(v.h)}.`] },
  trapezoid: { name: 'Trapezoid', v: ['B', 'b', 'h'], bad: v => (v.b > v.B ? 'b is the short base: it can’t be longer than B.' : ''), out: v => [`Area = ${f(((v.B + v.b) * v.h) / 2)}`, `The two bases together, times the height, halved: (${f(v.B)} + ${f(v.b)}) · ${f(v.h)} ÷ 2.`] },
};
export const isSolid = (k: FigKind): boolean => ['cylinder', 'cone', 'cutcone', 'sphere', 'cube', 'cuboid', 'pyramid', 'cutpyramid'].includes(k);
export const isRound = (k: FigKind): boolean => ['cylinder', 'cone', 'cutcone'].includes(k);
const triTop = (s: Nums): [number, number] => { const x = (s.b ** 2 + s.c ** 2 - s.a ** 2) / 2 / s.c; return [x, Math.sqrt(Math.max(0, s.b ** 2 - x * x))]; };
const slant = (s: Nums) => Math.sqrt(Math.max(0, s.b ** 2 - s.h ** 2));
/** how wide and how high it is, in its own units */
export const spread = (k: FigKind, s: Nums): [number, number] => {
  if (k === 'sphere' || k === 'circle') return [2 * s.r, 2 * s.r];
  if (isRound(k)) { const R = s.R ?? s.r; return [2 * R, s.h * C + 2 * R * K]; }
  if (k === 'cube' || k === 'cuboid') { const a = s.a, b = s.b ?? a, c = s.c ?? a; return [(a + b) * 0.95, c * C + (a + b) * K]; }
  if (k === 'pyramid' || k === 'cutpyramid') { const A = s.A ?? s.a; return [A * 1.42, s.h * C + A * 1.42 * K]; }
  if (k === 'triangle') { const [x, y] = triTop(s); return [Math.max(s.c, x) - Math.min(0, x), y]; }
  if (k === 'parallelogram') return [s.a + slant(s), s.h];
  if (k === 'trapezoid') return [s.B, s.h];
  return [s.a, s.b ?? s.a];
};
/** the flat ones: their corners, the base down, from left to right. `lean`: which way a parallelogram leans; `off`: where a trapezoid's short base stands, 0 … 1 */
export const corners = (k: FigKind, s: Nums, lean: number, off: number): [number, number][] => {
  if (k === 'triangle') return [[0, 0], [s.c, 0], triTop(s)];
  if (k === 'parallelogram') { const d = slant(s) * lean; return [[0, 0], [s.a, 0], [s.a + d, s.h], [d, s.h]]; }
  if (k === 'trapezoid') { const d = (s.B - s.b) * off; return [[0, 0], [s.B, 0], [d + s.b, s.h], [d, s.h]]; }
  const b = s.b ?? s.a; return [[0, 0], [s.a, 0], [s.a, b], [0, b]];
};
