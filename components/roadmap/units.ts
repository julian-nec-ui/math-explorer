// (it. 1026, Julian: "for 8th grade two more tabs, Geometry and Algebra — different: with subchapters we navigate in") the big
// subjects of a grade, each in chapters, each chapter in subchapters: [sign, name, words, example, op?] — `op`: the part of
// the app that teaches it (OPEN); none yet: SOON. The chapters follow the Romanian 8th-grade curriculum (OMEN 3393/2017),
// with trigonometry (their 7th grade, but on the 8th-grade exam) in Geometry. Shown by roadmapScript.ts (openUnit)
import type { MathOp } from '../math/shared';

export type Sub = [sign: string, name: string, words: string, example: string, op?: MathOp];
export type Unit = { id: string; name: string; chapters: { name: string; subs: Sub[] }[] };

export const UNITS: Record<string, Unit> = {
  algebra: { id: 'algebra', name: 'Algebra', chapters: [
    // (it. 1068)
    { name: 'Real Numbers', subs: [
      ['√', 'Square roots', 'Taking a factor out, adding roots, no root on the bottom.', '√12 = 2√3', 'radicals'],
    ] },
    { name: 'Intervals & Inequalities', subs: [
      ['{ }', 'Sets by a rule', 'All the numbers that obey one condition.', '{x | x > 2}'],
      ['[ )', 'Intervals', 'A piece of the number line, with its ends in or out.', '[−1, 3)', 'intervals'],
      ['∪', 'Union & intersection', 'Two intervals put together, or only what they share.', '[0, 4] ∩ [2, 7] = [2, 4]', 'unions'],
      ['≥', 'Inequalities', 'Solved like an equation; the answer is an interval.', '2x + 1 ≥ 7 → x ≥ 3', 'inequal'],
    ] },
    { name: 'Working with Letters', subs: [
      ['3x', 'Like terms', 'Adding and multiplying numbers and letters.', '3x + 5x = 8x', 'liketerms'],
      ['a²', 'Short formulas', 'The square of a sum, the difference of squares.', '(a + b)² = a² + 2ab + b²', 'formulas'],
      ['( )', 'Factoring', 'A sum written as a product.', 'x² − 9 = (x − 3)(x + 3)', 'factoring'],
      ['/', 'Algebraic fractions', 'Made simpler, added, multiplied.', '(x² − 1) : (x − 1) = x + 1', 'algfrac'],
    ] },
    { name: 'Equations', subs: [
      ['x', 'Equations', 'x on both sides, parentheses, fractions, no solution.', '5x + 2 = 3x + 10 → x = 4', 'equations'],
      ['∩', 'Systems of Equations', 'Two lines, one point on both.', 'y = 2x + 1, y = −x + 7', 'systems'],
      ['x²', 'Quadratic equations', 'x squared: two answers, one or none.', 'x² − 5x + 6 = 0', 'quadratic'],
    ] },
    { name: 'Functions', subs: [
      ['f', 'Functions', 'Input, output, tables and graphs.', 'f(3) = 9', 'functions'],
      ['y', 'The line f(x) = ax + b', 'Slope, where it crosses the axes, its graph.', 'f(x) = 2x + 3', 'lines'],
    ] },
    { name: 'Statistics', subs: [
      ['▤', 'Frequency', 'How many times each value comes up.', '2, 3, 3, 5 → 3 twice'],
      ['x̄', 'Mean & median', 'The average, and the one in the middle.', '2, 4, 9 → mean 5, median 4'],
      ['↔', 'Mode & range', 'The most frequent, and how spread out.', '2, 3, 3, 9 → 3 and 7'],
    ] },
  ] },
  geometry: { id: 'geometry', name: 'Geometry', chapters: [
    { name: 'Triangles & Trigonometry', subs: [
      ['△', 'Pythagoras', 'Right triangles: a² + b² = c².', '3² + 4² = 5²', 'pythagoras'],
      ['sin', 'Sine & cosine', 'A leg over the long side.', 'sin 30° = 1/2'],
      ['tan', 'Tangent & cotangent', 'One leg over the other.', 'tan 45° = 1'],
      ['∠', 'Solving a right triangle', 'All its sides and angles from two of them.', 'c = 10, 30° → a = 5'],
    ] },
    { name: 'Points, Lines & Planes', subs: [
      ['•', 'Points, lines, planes', 'What space is made of, and how we draw it.', '2 points → a line'],
      ['▱', 'What fixes a plane', 'Three points, a line and a point, two lines.', '3 points → a plane'],
      ['⤬', 'Two lines in space', 'Crossing, parallel, or neither.', 'skew lines'],
    ] },
    { name: 'Solids', subs: [
      ['▯', 'Prisms & boxes', 'Faces, edges, corners; the cube too.', 'box: 6 faces, 12 edges'],
      ['▲', 'Pyramids', 'A base and a point on top.', 'square base: 5 faces'],
      ['◯', 'Cylinder & cone', 'The round ones.', 'spin a rectangle → a cylinder'],
      ['✚', 'Nets', 'A solid unfolded flat.', 'cube → 6 squares'],
    ] },
    { name: 'Parallel in Space', subs: [
      ['∥', 'Parallel lines & angles', 'The angle between two lines in space.', 'a ∥ b, b ∥ c → a ∥ c'],
      ['⫽', 'Line & plane, two planes', 'When they never meet.', 'floor ∥ ceiling'],
      ['⏢', 'Cut parallel to the base', 'What is left is a frustum.', 'cone → frustum'],
    ] },
    { name: 'Perpendicular in Space', subs: [
      ['⊥', 'Line on a plane', 'Standing straight up from it.', 'h ⊥ base'],
      ['↧', 'Projections', 'The shadow of a point, of a line.', 'line and plane: their angle'],
      ['∡', 'Angle between two planes', 'Like a book, half open.', 'wall and floor: 90°'],
      ['3⊥', 'Three perpendiculars', 'The distance from a point to a line.', 'the 3 perpendiculars theorem'],
    ] },
    { name: 'Areas & Volumes', subs: [
      ['⬡', 'Volume', 'Cylinders, cones, spheres, cubes and pyramids: how much they hold.', 'V = πr²h', 'volume'],
      ['▦', 'Areas of solids', 'All the faces together.', 'cube: 6a²', 'areas'],
      ['⏢', 'Frustums', 'A cone or a pyramid without its top.', 'V = big − small'],
      ['●', 'The sphere', 'Its area: four of its circles.', 'A = 4πr²'],
    ] },
  ] },
};
export const openIn = (u: Unit): number => u.chapters.reduce((n, c) => n + c.subs.filter(s => s[4]).length, 0);
export const subsIn = (u: Unit): number => u.chapters.reduce((n, c) => n + c.subs.length, 0);
