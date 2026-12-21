// (it. 964, Julian — mock-up "pyramid bases carousel") the pyramid's base, picked on a carousel: square, rectangle,
// rhombus, parallelogram, triangle, regular pentagon, regular hexagon. The numbers come from the example's a (4, 6 or 8);
// the base is drawn round its centre (the top is always right above it). V = 1/3 · B · h for every one
export type PyrBase = {
  id: string; name: string;
  pts: (a: number) => [number, number][];  // the corners, in real lengths, round (0, 0)
  area: (a: number) => number;
  how: (a: number) => string;               // B = … (the numbers)
  rule: string;                              // B = … (the letters)
  say: (a: number) => string;                // "a rectangle, a = 6 by b = 4"
  edges: (a: number) => [number, string][];  // labels on the base's sides: [side index, text]
};
const r1 = (x: number) => Math.round(x * 10) / 10;
const reg = (n: number, s: number, rot: number): [number, number][] => { const R = s / (2 * Math.sin(Math.PI / n)); return [...Array(n)].map((_, i) => { const t = rot + (i / n) * 2 * Math.PI; return [R * Math.cos(t), R * Math.sin(t)]; }); };
const side = (a: number) => a / 2 + 1;
export const PYR_BASES: PyrBase[] = [
  { id: 'square', name: 'Square', pts: a => [[-a / 2, -a / 2], [a / 2, -a / 2], [a / 2, a / 2], [-a / 2, a / 2]], area: a => a * a, how: a => `${a} · ${a}`, rule: 'a · a', say: a => `a square, side a = ${a}`, edges: a => [[2, `a = ${a}`]] },
  { id: 'rect', name: 'Rectangle', pts: a => { const b = a - 2; return [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]; }, area: a => a * (a - 2), how: a => `${a} · ${a - 2}`, rule: 'a · b', say: a => `a rectangle, a = ${a} by b = ${a - 2}`, edges: a => [[2, `a = ${a}`], [1, `b = ${a - 2}`]] },
  { id: 'rhombus', name: 'Rhombus', pts: a => [[0, -a / 2], [(a + 2) / 2, 0], [0, a / 2], [-(a + 2) / 2, 0]], area: a => ((a + 2) * a) / 2, how: a => `${a + 2} · ${a} / 2`, rule: 'd₁ · d₂ / 2', say: a => `a rhombus, its diagonals d₁ = ${a + 2} and d₂ = ${a}`, edges: () => [] },
  { id: 'para', name: 'Parallelogram', pts: a => { const hb = a - 2; return [[-a / 2 - 1, -hb / 2], [a / 2 - 1, -hb / 2], [a / 2 + 1, hb / 2], [-a / 2 + 1, hb / 2]]; }, area: a => a * (a - 2), how: a => `${a} · ${a - 2}`, rule: 'b · height', say: a => `a parallelogram, side b = ${a}, ${a - 2} between its long sides`, edges: a => [[2, `b = ${a}`]] },
  { id: 'tri', name: 'Triangle', pts: a => { const b = a + 2, t = a; return [[-b / 2, -t / 3], [b / 2, -t / 3], [0, (2 * t) / 3]]; }, area: a => ((a + 2) * a) / 2, how: a => `${a + 2} · ${a} / 2`, rule: 'b · height / 2', say: a => `a triangle, side b = ${a + 2}, ${a} high`, edges: a => [[0, `b = ${a + 2}`]] },
  { id: 'penta', name: 'Pentagon', pts: a => reg(5, side(a), -Math.PI / 2), area: a => r1(1.7205 * side(a) ** 2), how: a => `5 · ${r1((1.7205 * side(a) ** 2) / 5)}`, rule: '5 equal triangles', say: a => `a regular pentagon, side s = ${side(a)}: five equal triangles from the centre`, edges: a => [[0, `s = ${side(a)}`]] },
  { id: 'hexa', name: 'Hexagon', pts: a => reg(6, side(a), 0), area: a => r1(2.5981 * side(a) ** 2), how: a => `6 · ${r1((2.5981 * side(a) ** 2) / 6)}`, rule: '6 equal triangles', say: a => `a regular hexagon, side s = ${side(a)}: six equal triangles from the centre`, edges: a => [[0, `s = ${side(a)}`]] },
];
// V = 1/3 · B · h, a whole number or one decimal
export const pyrVol = (b: PyrBase, a: number, h: number): number => r1((b.area(a) * h) / 3);
// (the base picked last: the board is made again for Explain to Me, New Numbers, Stop)
let picked = 0;
export const pyrBaseIx = (): number => picked;
export const setPyrBaseIx = (i: number): void => { picked = (i + PYR_BASES.length) % PYR_BASES.length; };
