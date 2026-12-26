"use client";

// (it. 1027) Areas of solids — grade 8: what the area of a solid is (its net); the cube; the cylinder's side, then all of it;
// the sphere; then (Advanced) the cone, the square pyramid, backwards, real life. As Volume's: new numbers every time, the
// solid opens before the child's eyes and stays, the working written under it line by line, each line when it is said
import { type LessonDef } from './lessonExamples';
import { pi314 } from '../model/voModel';
import { ArFig, cylOf, tripOf } from '../model/arModel';
import { freshRng } from '../model/probModel';
import { areaOf } from '../../operations/grade8/areaLines';
import { pn } from '../../operations/grade8/volGeo';
import { Rad } from '../../operations/grade8/pyGeo';
import { type Work } from './work';

const Ok = ({ children }: { children: React.ReactNode }) => <span className="text-[#86efac]">{children}</span>;

export const AR_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ar1', examples: [], ar: ['net'], plv: 0, part: 'basic', title: 'What area is', sub: 'Open the solid flat', pages: () => {
    const g = freshRng(), a = g.int(3, 9), [r, h] = cylOf(g, 1, 2), [p, q] = tripOf(g, 1, 12);
    return [
      { text: <>The <b>area</b> of a solid is how much paper covers it, all around. We measure it in squares, like cm².</>, pic: <ArFig t={3} a={a} /> },
      { text: <>Open it flat, like a box: this is its <b>net</b>. A cube is six equal squares.</>, pic: <ArFig t={3} a={a} open words={false} /> },
      { text: <>Open a cylinder: two circles, and a <b>rectangle</b> that was rolled around them.</>, pic: <ArFig t={0} r={r} h={h} open words={false} /> },
      { text: <>Open a pyramid: a square, and four equal <b>triangles</b> that met at the top.</>, pic: <ArFig t={4} a={2 * p} h={q} open words={false} /> },
      { text: <>To find the area: open the solid, measure each piece, and <b>add them up</b>.</>, keep: true, work: [{ s: 'A = all the pieces together', big: true, at: 'add' }] },
    ];
  } },
  { id: 'ar2', examples: [], ar: ['cube'], plv: 0, part: 'basic', title: 'The cube', sub: 'Six equal squares', pages: () => {
    const g = freshRng(), a = g.int(2, 9), b = g.int(10, 25);
    const w = (x: number): Work[] => [{ k: 'One face', s: `${x} · ${x} = ${x * x}`, at: `${x * x}` }, { k: 'So', s: `A = 6 · ${x * x} = [${6 * x * x}]`, at: 'Six' }];
    return [
      { text: <>Open the cube: every face is a square, a · a. There are six of them, so <b>A = 6 · a²</b>.</>, pic: <ArFig t={3} a={a} open />, work: [{ s: 'A = 6 · a²', big: true, at: 'so' }] },
      { text: <>a = {a}: one face is {a} · {a} = {a * a}. Six of them: {6 * a * a}.</>, work: w(a) },
      { text: <>a = {b}: one face is {b} · {b} = {b * b}. Six of them: {6 * b * b}.</>, pic: <ArFig t={3} a={b} open known />, work: w(b) },
    ];
  } },
  { id: 'ar3', examples: [], ar: ['cylSide'], plv: 0, part: 'basic', title: 'The side of a cylinder', sub: 'It unrolls into a rectangle', pages: () => {
    const g = freshRng(), [r, h] = cylOf(g, 0, 2), [r1, h1] = cylOf(g, 1, 1), [r2, h2] = cylOf(g, 1, 0);
    const w = (R: number, H: number): Work[] => [{ k: 'Width', s: `2 · π · r = 2 · π · ${R} = ${pn(2 * R)}`, at: 'width' }, { k: 'So', s: `A = ${pn(2 * R)} · ${H} = [${pn(2 * R * H)}]`, at: 'times' }];
    return [
      { text: <>The label of a can goes all around it. Cut it straight down and <b>unroll</b> it: it is a rectangle.</>, pic: <ArFig t={0} r={r} h={h} open /> },
      { text: <>Its height is h. Its width went once around the circle: <b>2πr</b>. So the side is <b>2πr · h</b>.</>, work: [{ k: 'Width', s: '2 · π · r', at: 'width' }, { s: 'side = 2 · π · r · h', big: true, at: 'side' }] },
      { text: <>r = {r}, h = {h}: the width is {pn(2 * r)}, times {h} is {pn(2 * r * h)}.</>, work: w(r, h) },
      { text: <>A tall one: r = {r1}, h = {h1}. The width is {pn(2 * r1)}, times {h1} is {pn(2 * r1 * h1)}.</>, pic: <ArFig t={0} r={r1} h={h1} open known />, work: w(r1, h1) },
      { text: <>A flat one: r = {r2}, h = {h2}. The width is {pn(2 * r2)}, times {h2} is {pn(2 * r2 * h2)}.</>, pic: <ArFig t={0} r={r2} h={h2} open known />, work: w(r2, h2) },
    ];
  } },
  { id: 'ar4', examples: [], ar: ['cyl'], plv: 1, part: 'basic', title: 'The whole cylinder', sub: 'The side and two circles', pages: () => {
    const g = freshRng(), [r, h] = cylOf(g, 1, 2), [r1, h1] = cylOf(g, 1, g.int(0, 1));
    const w = (R: number, H: number): Work[] => { const A = areaOf(0, { r: R, h: H, a: 0 }); return [{ k: 'Around', s: `2 · π · ${R} = ${pn(2 * R)}`, at: 'side' }, { k: 'Side', s: `${pn(2 * R)} · ${H} = ${pn(A.side)}`, at: 'side' }, { k: 'Two circles', s: `2 · π · ${R}² = 2 · ${pn(R * R)} = ${pn(A.base)}`, at: 'circles' }, { k: 'So', s: `A = ${pn(A.side)} + ${pn(A.base)} = [${pn(A.all)}]`, at: 'Together' }]; };
    const A = areaOf(0, { r, h, a: 0 }), B = areaOf(0, { r: r1, h: h1, a: 0 });
    return [
      { text: <>The side is 2πr · h. Each circle is πr², and there are two: <b>A = 2πr · h + 2πr²</b>.</>, pic: <ArFig t={0} r={r} h={h} open />, work: [{ s: 'A = 2πr · h + 2πr²', big: true, at: 'two' }] },
      { text: <>r = {r}, h = {h}: the side is {pn(A.side)}, the circles {pn(A.base)}. Together: {pn(A.all)}, about {A.all} · 3.14 = {pi314(A.all)}.</>, work: [...w(r, h), { s: `A ≈ ${A.all} · 3.14 = [${pi314(A.all)}]`, at: 'about' }] },
      { text: <>r = {r1}, h = {h1}: the side is {pn(B.side)}, the circles {pn(B.base)}. Together: {pn(B.all)}.</>, pic: <ArFig t={0} r={r1} h={h1} open known />, work: w(r1, h1) },
    ];
  } },
  { id: 'ar5', examples: [], ar: ['sphere'], plv: 1, part: 'basic', title: 'The sphere', sub: 'Four of its circles', pages: () => {
    const g = freshRng(), r = g.int(2, 9), r1 = g.int(10, 25);
    const w = (R: number): Work[] => [{ k: 'One circle', s: `π · ${R}² = ${pn(R * R)}`, at: 'circle' }, { k: 'So', s: `A = 4 · ${pn(R * R)} = [${pn(4 * R * R)}]`, at: 'Four' }];
    return [
      { text: <>Cut a ball through its middle: you see its biggest circle, <b>πr²</b>.</>, pic: <ArFig t={2} r={r} />, work: [{ k: 'One circle', s: 'π · r²', at: 'circle' }] },
      { text: <>Archimedes found that the skin of the ball covers exactly <b>four</b> of them: <b>A = 4πr²</b>.</>, pic: <ArFig t={2} r={r} open />, keep: true, work: [{ s: 'A = 4 · π · r²', big: true, at: 'four' }] },
      { text: <>r = {r}: one circle is {pn(r * r)}. Four of them: {pn(4 * r * r)}.</>, work: w(r) },
      { text: <>r = {r1}: one circle is {pn(r1 * r1)}. Four of them: {pn(4 * r1 * r1)}.</>, pic: <ArFig t={2} r={r1} open known />, work: w(r1) },
    ];
  } },
  // ——— Advanced ———
  { id: 'ar6', examples: [], ar: ['coneSide', 'cone'], plv: 2, part: 'advanced', title: 'The cone', sub: 'A slice of a bigger circle', pages: () => {
    const g = freshRng(), [r, h, s] = tripOf(g, 1), [r1, h1, s1] = tripOf(g, 3);
    return [
      { text: <>From the tip down to the edge of the base: the <b>slanted height</b> s. With h and r it makes a right triangle: s² = h² + r².</>, pic: <ArFig t={1} r={r} h={h} />, work: [{ s: 's² = h² + r²', big: true, at: 's²' }] },
      { text: <>h = {h}, r = {r}: s² = {h * h} + {r * r} = {s * s}, so s = {s}.</>, pic: <ArFig t={1} r={r} h={h} known />, keep: true, work: [{ s: `s² = ${h}² + ${r}² = ${h * h} + ${r * r} = ${s * s}`, at: 's²' }, { k: 'So', l: <>s = <Rad>{s * s}</Rad> = <Ok>{s}</Ok></>, at: 'so' }] },
      { text: <>Open it: the side is a slice of a bigger circle, <b>π · r · s</b>, and the base is a circle, πr².</>, pic: <ArFig t={1} r={r} h={h} open />, work: [{ s: 'A = π · r · s + π · r²', big: true, at: 'and' }] },
      { text: <>The side is π · {r} · {s} = {pn(r * s)}, the base {pn(r * r)}. Together: {pn(r * s + r * r)}.</>, work: [{ k: 'Side', s: `π · ${r} · ${s} = ${pn(r * s)}`, at: 'side' }, { k: 'Base', s: `π · ${r}² = ${pn(r * r)}`, at: 'base' }, { k: 'So', s: `A = ${pn(r * s)} + ${pn(r * r)} = [${pn(r * s + r * r)}]`, at: 'Together' }] },
      { text: <>r = {r1}, h = {h1}: s² = {h1 * h1} + {r1 * r1} = {s1 * s1}, so s = {s1}. The side is {pn(r1 * s1)}, the base {pn(r1 * r1)}. Together: {pn(r1 * s1 + r1 * r1)}.</>, pic: <ArFig t={1} r={r1} h={h1} open known />, work: [{ s: `s² = ${h1}² + ${r1}² = ${h1 * h1} + ${r1 * r1} = ${s1 * s1}`, at: 's²' }, { k: 'So', l: <>s = <Rad>{s1 * s1}</Rad> = {s1}</>, at: 'so' }, { k: 'Side', s: `π · ${r1} · ${s1} = ${pn(r1 * s1)}`, at: 'side' }, { k: 'Base', s: `π · ${r1}² = ${pn(r1 * r1)}`, at: 'base' }, { k: 'So', s: `A = ${pn(r1 * s1)} + ${pn(r1 * r1)} = [${pn(r1 * s1 + r1 * r1)}]`, at: 'Together' }] },
    ];
  } },
  { id: 'ar7', examples: [], ar: ['pyramid', 'pyramidH'], plv: 2, part: 'advanced', title: 'The pyramid', sub: 'A square and four triangles', pages: () => {
    const g = freshRng(), [p, h, s] = tripOf(g, 1, 12), a = 2 * p, one = (a * s) / 2;
    return [
      { text: <>Open a square pyramid: its base, a², and four equal <b>triangles</b>. Each has the side a, and the height <b>s</b>, the slanted one.</>, pic: <ArFig t={4} a={a} h={h} open />, work: [{ k: 'One triangle', s: 'a · s / 2', at: 'Each' }] },
      { text: <>So <b>A = 4 · a · s ÷ 2 + a²</b>.</>, work: [{ s: 'A = 4 · {a · s / 2} + a²', big: true, at: 'So' }] },
      { text: <>First s. Half of a is {a} ÷ 2 = {p}, and h = {h}: s² = {h * h} + {p * p} = {s * s}. That gives s = {s}.</>, pic: <ArFig t={4} a={a} h={h} known />, work: [{ k: 'From O to a side', s: `a / 2 = ${a} / 2 = ${p}`, at: 'Half' }, { s: `s² = h² + ({a / 2})² = ${h}² + ${p}² = ${h * h} + ${p * p} = ${s * s}`, at: 's²' }, { k: 'So', l: <>s = <Rad>{s * s}</Rad> = <Ok>{s}</Ok></>, at: 'That' }] },
      { text: <>One triangle: {a} · {s} ÷ 2 = {one}. Four of them: {4 * one}. The base: {a * a}. Together: {4 * one + a * a}.</>, pic: <ArFig t={4} a={a} h={h} open known />, work: [{ k: 'One triangle', s: `${a} · ${s} / 2 = ${one}`, at: 'triangle' }, { k: 'Four', s: `4 · ${one} = ${4 * one}`, at: 'Four' }, { k: 'Base', s: `a² = ${a}² = ${a * a}`, at: 'base' }, { k: 'So', s: `A = ${4 * one} + ${a * a} = [${4 * one + a * a}]`, at: 'Together' }] },
    ];
  } },
  { id: 'ar8', examples: [], ar: ['back'], plv: 2, part: 'advanced', title: 'Working backwards', sub: 'From the area to the edge', pages: () => {
    const g = freshRng(), a = g.int(3, 15), r = g.int(3, 15);
    return [
      { text: <>A cube has the area {6 * a * a}. Its six faces are equal, so one is {6 * a * a} ÷ 6 = {a * a}.</>, pic: <ArFig t={3} a={a} open words={false} />, work: [{ k: 'One face', s: `a² = ${6 * a * a} ÷ 6 = ${a * a}`, at: 'one' }] },
      { text: <>Which number, times itself, is {a * a}? The edge is a = {a}.</>, work: [{ k: 'So', l: <>a = <Rad>{a * a}</Rad> = <Ok>{a}</Ok></>, at: 'edge' }] },
      { text: <>A ball has the area {pn(4 * r * r)}: four circles. One is {pn(r * r)}, so r² = {r * r} and r = {r}.</>, pic: <ArFig t={2} r={r} open words={false} />, work: [{ k: 'One circle', s: `${pn(4 * r * r)} ÷ 4 = ${pn(r * r)}`, at: 'One' }, { k: 'So', l: <>r = <Rad>{r * r}</Rad> = <Ok>{r}</Ok></>, at: 'r²' }] },
    ];
  } },
  { id: 'ar9', examples: [], ar: ['story'], plv: 3, part: 'advanced', title: 'Areas in real life', sub: 'Labels, tents and balls', pages: () => {
    const g = freshRng(), r = g.int(2, 6), h = g.int(7, 20), [p, q, s] = tripOf(g, 1, 12), a = 2 * p, R = g.int(5, 15);
    return [
      { text: <>The label of a can: r = {r} cm, h = {h} cm. Only the side: 2 · π · {r} = {pn(2 * r)} around, and {pn(2 * r)} · {h} = {pn(2 * r * h)}, about {2 * r * h} · 3.14 = {pi314(2 * r * h)} cm².</>, pic: <ArFig t={0} r={r} h={h} open known />, work: [{ k: 'Around', s: `2 · π · ${r} = ${pn(2 * r)}`, at: 'side' }, { k: 'Side', s: `${pn(2 * r)} · ${h} = [${pn(2 * r * h)}]`, at: 'and' }, { s: `A ≈ ${2 * r * h} · 3.14 = [${pi314(2 * r * h)} cm²]`, at: 'about' }] },
      { text: <>A tent has no floor: only four triangles. a = {a} dm, s = {s} dm. One is {a} · {s} ÷ 2 = {(a * s) / 2}, and 4 · {(a * s) / 2} = {2 * a * s} dm² of cloth.</>, pic: <ArFig t={4} a={a} h={q} open known />, work: [{ k: 'One triangle', s: `${a} · ${s} / 2 = ${(a * s) / 2}`, at: 'One' }, { k: 'So', s: `4 · ${(a * s) / 2} = [${2 * a * s} dm²]`, at: 'cloth' }] },
      { text: <>A ball r = {R} cm: one circle is {pn(R * R)}, and 4 · {pn(R * R)} = {pn(4 * R * R)}, about {4 * R * R} · 3.14 = {pi314(4 * R * R)} cm² of leather.</>, pic: <ArFig t={2} r={R} open known />, work: [{ k: 'One circle', s: `π · ${R}² = ${pn(R * R)}`, at: 'circle' }, { s: `A = 4 · ${pn(R * R)} = [${pn(4 * R * R)}]`, at: '4' }, { s: `A ≈ ${4 * R * R} · 3.14 = [${pi314(4 * R * R)} cm²]`, at: 'about' }] },
    ];
  } },
];
