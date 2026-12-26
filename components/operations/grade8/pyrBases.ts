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
  view: PyrView;
  fr?: FrView;                               // the same, with its top cut off
};
// (it. 993, Julian — mock-ups "pyramid: all bases, best view" v1…v6) how each pyramid shows itself first, so the lines
// inside it (h, R, e, r, s) are seen apart: the turn (X ax°, Y ay°, read from the mock-ups Julian picked), the height
// drawn as rho × the base's reach (the numbers on it stay the real ones), the side whose foot M gets r and s (fi: from
// corner fi to corner fi + 1), the corner that gets R and e (vi), and which other lines of the base are drawn — the two
// diagonals; none; the triangle's radii but the one to its sharpest corner; the hexagon's half diagonals but the one
// going left from the centre
export type PyrView = { ax: number; ay: number; rho: number; fi: number; vi: number; extra: 'diag' | 'none' | 'tri' | 'hex' };
// (it. 1106) the parallelogram, the pentagon, the hexagon: other turns than those picked in it. 993 — a face of theirs was seen almost from its side
// (it. 1106, Julian: "no edge at the back close to one in front, no face seen almost from its side; the heights, r, R, r′, R′ apart") the same with
// its top cut off: a turn of its own, searched — every 3°, seen from 16° to 31° up — for the one where the nearest two edges, lines and corners are
// the farthest apart, on a flat, a middling and a tall one; and the side / corner its lines go to (of the same length as `view`'s), on a face we see
export type FrView = { ax: number; ay: number; fi: number; vi: number };
const r1 = (x: number) => Math.round(x * 10) / 10;
const reg = (n: number, s: number, rot: number): [number, number][] => { const R = s / (2 * Math.sin(Math.PI / n)); return [...Array(n)].map((_, i) => { const t = rot + (i / n) * 2 * Math.PI; return [R * Math.cos(t), R * Math.sin(t)]; }); };
const side = (a: number) => a / 2 + 1;
export const PYR_BASES: PyrBase[] = [
  { id: 'square', name: 'Square', pts: a => [[-a / 2, -a / 2], [a / 2, -a / 2], [a / 2, a / 2], [-a / 2, a / 2]], area: a => a * a, how: a => `${a} · ${a}`, rule: 'a · a', say: a => `a square, side a = ${a}`, edges: a => [[2, `a = ${a}`]], view: { ax: 27, ay: 60, rho: 1.195, fi: 2, vi: 2, extra: 'diag' }, fr: { ax: 28, ay: -153, fi: 1, vi: 2 } },
  { id: 'rect', name: 'Rectangle', pts: a => { const b = a - 2; return [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]; }, area: a => a * (a - 2), how: a => `${a} · ${a - 2}`, rule: 'a · b', say: a => `a rectangle, a = ${a} by b = ${a - 2}`, edges: a => [[2, `a = ${a}`], [1, `b = ${a - 2}`]], view: { ax: 29, ay: -168, rho: 0.865, fi: 1, vi: 2, extra: 'diag' }, fr: { ax: 31, ay: 34, fi: 3, vi: 0 } },
  { id: 'rhombus', name: 'Rhombus', pts: a => [[0, -a / 2], [(a + 2) / 2, 0], [0, a / 2], [-(a + 2) / 2, 0]], area: a => ((a + 2) * a) / 2, how: a => `${a + 2} · ${a} / 2`, rule: 'd₁ · d₂ / 2', say: a => `a rhombus, its diagonals d₁ = ${a + 2} and d₂ = ${a}`, edges: () => [], view: { ax: 18, ay: -162, rho: 1.037, fi: 3, vi: 3, extra: 'diag' }, fr: { ax: 31, ay: 22, fi: 1, vi: 1 } },
  { id: 'para', name: 'Parallelogram', pts: a => { const hb = a - 2; return [[-a / 2 - 1, -hb / 2], [a / 2 - 1, -hb / 2], [a / 2 + 1, hb / 2], [-a / 2 + 1, hb / 2]]; }, area: a => a * (a - 2), how: a => `${a} · ${a - 2}`, rule: 'b · height', say: a => `a parallelogram, side b = ${a}, ${a - 2} between its long sides`, edges: a => [[2, `b = ${a}`]], view: { ax: 26, ay: 21, rho: 0.727, fi: 3, vi: 2, extra: 'none' } },
  { id: 'tri', name: 'Triangle', pts: a => { const b = a + 2, t = a; return [[-b / 2, -t / 3], [b / 2, -t / 3], [0, (2 * t) / 3]]; }, area: a => ((a + 2) * a) / 2, how: a => `${a + 2} · ${a} / 2`, rule: 'b · height / 2', say: a => `a triangle, side b = ${a + 2}, ${a} high`, edges: a => [[0, `b = ${a + 2}`]], view: { ax: 21, ay: -94, rho: 0.799, fi: 1, vi: 1, extra: 'tri' }, fr: { ax: 28, ay: 132, fi: 2, vi: 1 } },
  { id: 'penta', name: 'Pentagon', pts: a => reg(5, side(a), -Math.PI / 2), area: a => r1(1.7205 * side(a) ** 2), how: a => `5 · ${regNums('penta', side(a)).tri}`, rule: '5 equal triangles', say: a => `a regular pentagon, side a = ${side(a)}: five equal triangles from the centre`, edges: a => [[0, `a = ${side(a)}`]], view: { ax: 17, ay: -135, rho: 1.085, fi: 1, vi: 4, extra: 'none' }, fr: { ax: 29, ay: -133, fi: 1, vi: 4 } },
  { id: 'hexa', name: 'Hexagon', pts: a => reg(6, side(a), 0), area: a => r1(2.5981 * side(a) ** 2), how: a => `6 · ${regNums('hexa', side(a)).tri}`, rule: '6 equal triangles', say: a => `a regular hexagon, side a = ${side(a)}: six equal triangles from the centre`, edges: a => [[0, `a = ${side(a)}`]], view: { ax: 30, ay: -139, rho: 1, fi: 4, vi: 4, extra: 'hex' }, fr: { ax: 22, ay: -110, fi: 4, vi: 4 } },
];
export const frView = (pb: PyrBase): FrView => pb.fr ?? pb.view;
// V = 1/3 · B · h, a whole number or one decimal
export const pyrVol = (b: PyrBase, a: number, h: number): number => r1((b.area(a) * h) / 3);
// (the base picked last: the board is made again for Explain to Me, New Numbers, Stop)
let picked = 0;
export const pyrBaseIx = (): number => picked;
export const setPyrBaseIx = (i: number): void => { picked = (i + PYR_BASES.length) % PYR_BASES.length; };

// (it. 993) the base seen from its centre O: the corner V that R goes to, the foot M of the line from O straight to the
// side fi (r), and their squares (real lengths)
export type PyrRad = { V: [number, number]; M: [number, number]; R2: number; r2: number };
export function pyrRad(b: PyrBase, a: number): PyrRad {
  const P = b.pts(a), n = P.length, V = P[b.view.vi % n], p = P[b.view.fi % n], q = P[(b.view.fi + 1) % n];
  const ex = q[0] - p[0], ez = q[1] - p[1], t = -(p[0] * ex + p[1] * ez) / (ex * ex + ez * ez), M: [number, number] = [p[0] + ex * t, p[1] + ez * t];
  return { V, M, R2: V[0] ** 2 + V[1] ** 2, r2: M[0] ** 2 + M[1] ** 2 };
}
// the regular polygons' side (pentagon, hexagon)
export const pyrSide = side;
// (it. 1112–1113) a regular base from one of its equal triangles, as Learning, the lessons and the tests all write it: r (from the centre O straight
// to a side) and that triangle's area, each to two decimals — the area from the r that is written
export function regNums(id: string, sd: number): { n: number; r: number; r2: number; tri: number } {
  const n = id === 'penta' ? 5 : 6, r2 = n === 5 ? (sd / (2 * Math.tan(Math.PI / 5))) ** 2 : 0.75 * sd * sd, two = (x: number) => Math.round(x * 100 + 1e-6) / 100, r = two(Math.sqrt(r2));
  return { n, r, r2, tri: two((sd * r) / 2) };
}
