"use client";

// (it. 950) Volume — grade 8 (8.G.9): what volume is (the base times the height); the cylinder; the diameter; the cone as
// a third; then (Advanced) the sphere, finding the height, which holds the most, and real-life volumes. Julian: 3–4
// examples a lesson. Each lesson's Show me / Try it: questions of its kinds (voModel), new numbers every time
// (it. 1025, Julian: "the lessons too, like Learning") Learn's own numbers are new every time as well, from 1 to 25, flat
// shapes and tall ones; the shape stays while it is explained and the working is written under it, line by line, each
// line when the voice says it (`work`, work.tsx)
import { type LessonDef } from './lessonExamples';
import { Fig, Fig3, FrFig, PB_REG, PB_WHOLE, SH_CONE, SH_FR, SH_REG, SH_SLANT, SH_VOL, SQ, baseWork, eq1, frWork, inside, n2, pairOf, pi314, regSay, regVal, regWork } from '../model/voModel';
import { pyrSide, pyrVol } from '../../operations/grade8/pyrBases';
import { freshRng } from '../model/probModel';
import { Fr, coneV, cylV, pn, sphV, topOk } from '../../operations/grade8/volGeo';
import { BuildStrip } from '../../operations/grade8/volBuild';
import { Rad } from '../../operations/grade8/pyGeo';
import { type Work } from './work';

// (a cylinder's, a cone's, a sphere's working, each line at its word)
const cylW = (r: number, h: number): Work[] => [{ k: 'Base area', s: `π · ${r}² = ${pn(r * r)}`, at: `${pn(r * r)}` }, { k: 'So', s: `V = ${pn(r * r)} · ${h} = [${pn(cylV(r, h))}]`, at: `${pn(cylV(r, h))}` }];
const coneW = (r: number, h: number): Work[] => [{ k: 'Cylinder', s: `π · ${r}² · ${h} = ${pn(cylV(r, h))}`, at: `${pn(cylV(r, h))}` }, { k: 'So', s: `V = 1/3 · ${pn(cylV(r, h))} = [${pn(coneV(r, h))}]`, at: `${pn(coneV(r, h))}` }];
const sphW = (r: number): Work[] => [{ s: `${r}³ = ${r} · ${r} · ${r} = ${r ** 3}`, at: String(r ** 3) }, { k: 'So', s: `V = 4/3 · ${pn(r ** 3)} = [${pn(sphV(r))}]`, at: `${pn(sphV(r))}` }];

export const VO_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'vo1', examples: [], vo: ['base'], plv: 0, part: 'basic', title: 'What volume is', sub: 'How much a shape holds', pages: () => {
    const g = freshRng(), [r, h] = pairOf(g, 1, false, 2), r1 = g.int(1, 4), r2 = g.int(r1 + 2, 25);
    return [
      { text: <><b>Volume</b> is how much space is inside a shape: how much water it holds. We measure it in cubes, like cm³.</>, pic: <Fig t={0} r={r} h={h} fill={1} /> },
      { text: <>A cylinder is a stack of circles. Start with the bottom one: its area is <b>πr²</b>. With r = {r} that is {pn(r * r)}.</>, pic: <Fig t={0} r={r} h={h} disk />, work: [{ k: 'Base area', s: 'π · r²', big: true, at: 'πr²' }, { k: 'So', s: `π · ${r}² = [${pn(r * r)}]`, at: `${pn(r * r)}` }] },
      { text: <>With r = {r1} the base is {pn(r1 * r1)}. A small circle!</>, pic: <Fig t={0} r={r1} h={h} disk />, work: [{ k: 'Base area', s: `π · ${r1}² = [${pn(r1 * r1)}]`, at: `${pn(r1 * r1)}` }] },
      { text: <>With r = {r2} it is {pn(r2 * r2)}. Square the radius, then write π.</>, pic: <Fig t={0} r={r2} h={h} disk />, keep: true, work: [{ k: 'Base area', s: `π · ${r2}² = [${pn(r2 * r2)}]`, at: `${pn(r2 * r2)}` }] },
    ];
  } },
  { id: 'vo2', examples: [], vo: ['cyl'], plv: 0, part: 'basic', title: 'The cylinder', sub: 'The base times the height', pages: () => {
    const g = freshRng(), [r, h] = pairOf(g, 0, false, 2), [r1, h1] = pairOf(g, 1, false, 1), [r2, h2] = pairOf(g, 1, false, 0);
    return [
      { text: <>How a cylinder is built: take a <b>circle</b> and lift it <b>straight up</b>. Every layer is the same circle, h layers high.</>, pic: <BuildStrip shape="cylinder" /> },
      { text: <>Pile the base up, layer by layer, h layers high: <b>V = πr²h</b>.</>, pic: <Fig t={0} r={r} h={h} fill={1} />, work: [{ s: 'V = π · r² · h', big: true, at: 'V' }] },
      { text: <>r = {r}, h = {h}: the base is {pn(r * r)}, times {h} is {pn(cylV(r, h))}. With 3.14 for π, {cylV(r, h)} · 3.14 = {pi314(cylV(r, h))}.</>, work: [...cylW(r, h), { s: `V ≈ ${cylV(r, h)} · 3.14 = [${pi314(cylV(r, h))}]`, at: 'With' }] },
      { text: <>A tall one: r = {r1}, h = {h1}. The base is {pn(r1 * r1)}, times {h1} is {pn(cylV(r1, h1))}.</>, pic: <Fig t={0} r={r1} h={h1} />, work: cylW(r1, h1) },
      { text: <>A flat one: r = {r2}, h = {h2}. The base is {pn(r2 * r2)}, times {h2} is {pn(cylV(r2, h2))}.</>, pic: <Fig t={0} r={r2} h={h2} />, work: cylW(r2, h2) },
    ];
  } },
  { id: 'vo3', examples: [], vo: ['diam'], plv: 1, part: 'basic', title: 'Using the diameter', sub: 'Halve it first', pages: () => {
    const g = freshRng(), [r, h] = pairOf(g, 1, false, 2), [r1, h1] = pairOf(g, 1, false, g.int(0, 1));
    const w = (a: number, b: number): Work[] => [{ k: 'Radius', s: `r = ${2 * a} ÷ 2 = [${a}]`, at: 'r' }, { k: 'Base area', s: `π · ${a}² = ${pn(a * a)}`, at: 'V' }, { k: 'So', s: `V = ${pn(a * a)} · ${b} = [${pn(cylV(a, b))}]`, at: `${pn(cylV(a, b))}` }];
    return [
      { text: <>Sometimes you get the <b>diameter</b>, the whole width. The radius is half of it.</>, pic: <Fig t={0} r={r} h={h} dia />, work: [{ s: 'r = d ÷ 2', big: true, at: 'half' }] },
      { text: <>d = {2 * r}, h = {h}: r = {r}, so V = {pn(r * r)} · {h} = {pn(cylV(r, h))}.</>, work: w(r, h) },
      { text: <>d = {2 * r1}, h = {h1}: r = {r1}, so V = {pn(r1 * r1)} · {h1} = {pn(cylV(r1, h1))}.</>, pic: <Fig t={0} r={r1} h={h1} dia />, work: w(r1, h1) },
    ];
  } },
  { id: 'vo4', examples: [], vo: ['third', 'cone'], plv: 1, part: 'basic', title: 'The cone', sub: 'One third of the cylinder', pages: () => {
    const g = freshRng(), [r, h] = pairOf(g, 1, true, 2), [r1, h1] = pairOf(g, 1, true, g.int(0, 1));
    return [
      { text: <>How a cone is built: lift a <b>circle</b> and make it <b>smaller</b> as it rises, evenly, until it is a point at the top.</>, pic: <BuildStrip shape="cone" /> },
      { text: <>A cone with the same base and height as a cylinder. Pour it in: it fills only a <b>third</b>.</>, pic: <Fig t={1} r={r} h={h} cyl fill={1 / 3} w={300} /> },
      { text: <>Three cones fill the cylinder, so <b>V = 1/3πr²h</b>.</>, pic: <Fig t={1} r={r} h={h} />, work: [{ s: 'V = 1/3 · π · r² · h', big: true, at: 'V' }] },
      { text: <>r = {r}, h = {h}: the cylinder is {pn(cylV(r, h))}, the cone {pn(cylV(r, h))} ÷ 3 = {pn(coneV(r, h))}.</>, work: coneW(r, h) },
      { text: <>r = {r1}, h = {h1}: the cylinder is {pn(cylV(r1, h1))}, the cone {pn(coneV(r1, h1))}.</>, pic: <Fig t={1} r={r1} h={h1} />, work: coneW(r1, h1) },
    ];
  } },
  // (it. 951) the cube
  { id: 'vo9', examples: [], vo: ['cube'], plv: 1, part: 'basic', title: 'The cube', sub: 'Six equal squares', pages: () => {
    const g = freshRng(), a = g.int(1, 9), b = g.int(10, 25);
    const w = (x: number): Work[] => [{ k: 'So', s: `V = ${x} · ${x} · ${x} = [${x ** 3}]`, at: 'V' }];
    return [
      { text: <>How a cube is built: take a <b>square</b> and lift it <b>straight up</b>, as high as it is wide.</>, pic: <BuildStrip shape="cube" /> },
      { text: <>Every edge is the same length a. The base is a · a, the height is a again: <b>V = a · a · a = a³</b>.</>, pic: <Fig3 t={3} a={a} />, work: [{ s: 'V = a · a · a = a³', big: true, at: 'V' }] },
      { text: <>a = {a}: V = {a} · {a} · {a} = {a ** 3}.</>, work: w(a) },
      { text: <>a = {b}: V = {b} · {b} · {b} = {b ** 3}.</>, pic: <Fig3 t={3} a={b} />, work: w(b) },
    ];
  } },
  // ——— Advanced ———
  { id: 'vo5', examples: [], vo: ['sphere'], plv: 2, part: 'advanced', title: 'The sphere', sub: 'Two thirds of a cylinder', pages: () => {
    const g = freshRng(), [r, r1] = g.shuffle([3, 6, 9, 12, 15, 18, 21, 24]);
    return [
      { text: <>How a sphere is built: start at a point, move a <b>circle</b> up, let it grow to the full radius in the middle and shrink back to a point at the top.</>, pic: <BuildStrip shape="sphere" /> },
      { text: <>A sphere fits in a cylinder 2r high. It takes <b>two thirds</b> of it: 2/3 · πr² · 2r = <b>4/3 πr³</b>.</>, pic: <Fig t={2} r={r} h={2 * r} cyl w={240} />, work: [{ s: 'V = 2/3 · π · r² · 2r', at: 'thirds' }, { s: 'V = 4/3 · π · r³', big: true, at: '4/3' }] },
      { text: <>r = {r}: {r}³ = {r ** 3}, 4/3 · {r ** 3} = {sphV(r)}. V = {pn(sphV(r))}.</>, pic: <Fig t={2} r={r} h={2 * r} />, keep: true, work: sphW(r) },
      { text: <>r = {r1}: {r1}³ = {r1 ** 3}, 4/3 · {r1 ** 3} = {sphV(r1)}. V = {pn(sphV(r1))}.</>, pic: <Fig t={2} r={r1} h={2 * r1} />, work: sphW(r1) },
    ];
  } },
  { id: 'vo6', examples: [], vo: ['findH'], plv: 2, part: 'advanced', title: 'Finding the height', sub: 'Work backwards', pages: () => {
    const g = freshRng(), [r, h] = pairOf(g, 1, false, 1), [r1, h1] = pairOf(g, 1, false, 0), [r2, h2] = pairOf(g, 1, true, 2), c = coneV(r2, h2);
    const w = (R: number, H: number): Work[] => [{ k: 'Base area', s: `π · ${R}² = ${pn(R * R)}` }, { s: `${pn(R * R)} · h = ${pn(cylV(R, H))}`, at: 'h' }, { k: 'So', s: `h = ${cylV(R, H)} ÷ ${R * R} = [${H}]`, at: '÷' }];
    return [
      { text: <>A cylinder holds {pn(cylV(r, h))} and r = {r}. Then {pn(r * r)} · h = {pn(cylV(r, h))}: <b>h = {cylV(r, h)} ÷ {r * r} = {h}</b>.</>, pic: <Fig t={0} r={r} h={h} hl="h = ?" />, work: w(r, h) },
      { text: <>A flat one holds {pn(cylV(r1, h1))}, r = {r1}. So {pn(r1 * r1)} · h = {pn(cylV(r1, h1))} and h = {cylV(r1, h1)} ÷ {r1 * r1} = {h1}.</>, pic: <Fig t={0} r={r1} h={h1} hl="h = ?" />, work: w(r1, h1) },
      { text: <>A cone holds {pn(c)}, r = {r2}: 1/3 · {r2 * r2} · h = {c}. Three times as much: {r2 * r2} · h = {3 * c}, so h = {3 * c} ÷ {r2 * r2} = {h2}.</>, pic: <Fig t={1} r={r2} h={h2} hl="h = ?" />, work: [{ k: 'Base area', s: `π · ${r2}² = ${pn(r2 * r2)}` }, { s: `1/3 · ${r2 * r2} · h = ${c}`, at: '1/3' }, { s: `${r2 * r2} · h = 3 · ${c} = ${3 * c}`, at: 'Three' }, { k: 'So', s: `h = ${3 * c} ÷ ${r2 * r2} = [${h2}]`, at: 'so' }] },
    ];
  } },
  { id: 'vo7', examples: [], vo: ['compare'], plv: 3, part: 'advanced', title: 'Which holds the most?', sub: 'Work out each one', pages: () => {
    const g = freshRng(), names = ['cylinder', 'cone', 'sphere'];
    for (;;) {
      const [r, h] = [g.int(1, 7), g.int(1, 25)], [r1, h1] = [g.int(1, 9), g.pick([3, 6, 9, 12, 15, 24])], c = g.pick([3, 6]);
      const v = [cylV(r, h), coneV(r1, h1), sphV(c)], o = [...v].sort((a, b) => b - a);
      if (o[0] - o[1] < 3 || o[1] === o[2] || o[0] > 500) continue;
      const n = (x: number) => v.indexOf(x);
      const [r2, h2] = pairOf(g, 1, true, 2);
      return [
        { text: <>A cylinder r = {r}, h = {h}: {pn(v[0])}. A cone r = {r1}, h = {h1}: {pn(v[1])}. A sphere r = {c}: {pn(v[2])}.</>, pic: <span data-vo-fig className="flex items-end justify-center" style={{ width: 'min(100%, var(--pic-w, 360px))' }}><Fig t={0} r={r} h={h} w={360} part={0.33} /><Fig t={1} r={r1} h={h1} w={360} part={0.33} /><Fig t={2} r={c} h={2 * c} w={360} part={0.33} /></span>,
          work: [{ k: 'Cylinder', s: `π · ${r}² · ${h} = ${pn(v[0])}`, at: `${pn(v[0])}` }, { k: 'Cone', s: `1/3 · π · ${r1}² · ${h1} = ${pn(v[1])}`, at: `${pn(v[1])}` }, { k: 'Sphere', s: `4/3 · π · ${c}³ = ${pn(v[2])}`, at: `${pn(v[2])}` }] },
        { text: <>The {names[n(o[0])]} holds the most: {pn(o[0])}.</>, work: [{ s: `[${pn(o[0])}] > ${pn(o[1])} > ${pn(o[2])}`, at: 'most' }] },
        { text: <>Same r and h? The cylinder always beats the cone, three times over.</>, pic: <Fig t={1} r={r2} h={h2} cyl w={300} />, work: [{ k: 'Cylinder', s: `π · ${r2}² · ${h2} = ${pn(cylV(r2, h2))}`, at: 'cylinder' }, { k: 'Cone', s: `${pn(cylV(r2, h2))} ÷ 3 = ${pn(coneV(r2, h2))}`, at: 'cone' }] },
      ];
    }
  } },
  { id: 'vo8', examples: [], vo: ['story'], plv: 3, part: 'advanced', title: 'Volume in real life', sub: 'Cans, cups and balls', pages: () => {
    const g = freshRng(), r = g.int(2, 6), h = g.int(7, 20), r2 = g.pick([3, 6, 9, 12]);
    let r1 = 0, h1 = 0;
    do { r1 = g.int(2, 6); h1 = g.int(6, 18); } while ((r1 * r1 * h1) % 3);
    return [
      { text: <>A soup can {2 * r} cm wide and {h} cm tall: r = {r}, V = {pn(r * r)} · {h} = {pn(cylV(r, h))} ≈ {cylV(r, h)} · 3.14 = {pi314(cylV(r, h))} cm³.</>, pic: <Fig t={0} r={r} h={h} dia />, work: [{ k: 'Radius', s: `r = ${2 * r} ÷ 2 = ${r}`, at: 'r' }, { k: 'Base area', s: `π · ${r}² = ${pn(r * r)}`, at: 'V' }, { k: 'So', s: `V = ${pn(r * r)} · ${h} = [${pn(cylV(r, h))}]`, at: 'V' }, { s: `V ≈ ${cylV(r, h)} · 3.14 = [${pi314(cylV(r, h))} cm³]`, at: '3.14' }] },
      { text: <>A paper cup (a cone) r = {r1} cm, h = {h1} cm: 1/3 · {pn(r1 * r1)} · {h1} = {pn(coneV(r1, h1))} ≈ {coneV(r1, h1)} · 3.14 = {pi314(coneV(r1, h1))} cm³.</>, pic: <Fig t={1} r={r1} h={h1} />, work: [{ k: 'Base area', s: `π · ${r1}² = ${pn(r1 * r1)}`, at: '1/3' }, { s: `V = 1/3 · ${pn(r1 * r1)} · ${h1} = [${pn(coneV(r1, h1))}]`, at: '1/3' }, { s: `V ≈ ${coneV(r1, h1)} · 3.14 = [${pi314(coneV(r1, h1))} cm³]`, at: '3.14' }] },
      { text: <>A ball r = {r2} cm: 4/3 π · {r2 ** 3} = {pn(sphV(r2))} ≈ {sphV(r2)} · 3.14 = {pi314(sphV(r2))} cm³ of air.</>, pic: <Fig t={2} r={r2} h={2 * r2} />, work: [{ s: `${r2}³ = ${r2} · ${r2} · ${r2} = ${r2 ** 3}`, at: '4/3' }, { s: `V = 4/3 · π · ${r2 ** 3} = [${pn(sphV(r2))}]`, at: '4/3' }, { s: `V ≈ ${sphV(r2)} · 3.14 = [${pi314(sphV(r2))} cm³]`, at: '3.14' }] },
    ];
  } },
  // (it. 951) the square pyramid
  { id: 'vo10', examples: [], vo: ['pyramid', 'slant'], plv: 3, part: 'advanced', title: 'The pyramid', sub: 'One third of the box', pages: () => {
    const g = freshRng(), [p, q, s] = g.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [7, 24, 25]]);
    let a = 0, h = 0;
    do { a = 2 * g.int(1, 12); h = g.int(1, 25); } while ((a * a * h) % 3 || a * a * h > 4000);
    const v = (a * a * h) / 3;
    return [
      { text: <>How a pyramid is built: lift a <b>square</b> and make it <b>smaller</b> as it rises, evenly, until it is a point at the top.</>, pic: <BuildStrip shape="pyramid" /> },
      { text: <>Three pyramids fill the box with the same base and height, so <b>V = 1/3 · a² · h</b>.</>, pic: <FrFig t={4} a={a} h={h} pb={SQ} show={SH_VOL} />, work: [{ s: 'V = 1/3 · a² · h', big: true, at: 'V' }] },
      { text: <>a = {a}, h = {h}: V = <Fr>1/3</Fr> · {a * a} · {h} = {a * a * h} ÷ 3 = {v}.</>, work: [{ k: 'The base', s: `a² = ${a} · ${a} = ${a * a}`, at: 'V' }, { k: 'So', s: `V = 1/3 · ${a * a} · ${h} = ${a * a * h} ÷ 3 = [${v}]`, at: 'V' }] },
      { text: <>The slanted height s goes down the middle of a side. From the centre O to that side is r, half of a. With a = {2 * p}: r = {2 * p} ÷ 2 = {p}. Then s² = h² + r² = {q * q} + {p * p} = {s * s}, so s = {s}.</>, pic: <FrFig t={4} a={2 * p} h={q} pb={SQ} show={SH_SLANT} val={`r = ${p}|s = ${s}`} />, work: [{ k: 'From O to a side', s: `r = ${2 * p} ÷ 2 = ${p}`, at: 'With' }, { s: 's² = h² + r²', big: true, at: 's²' }, { s: `s² = ${q}² + ${p}² = ${q * q} + ${p * p} = ${s * s}`, at: 'r²' }, { k: 'So', l: <>s = <Rad>{s * s}</Rad> = <span className="text-[#86efac]">{s}</span></>, at: 'so' }] },
    ];
  } },
  // (it. 1065, Julian: "the frustums and the pyramids on other bases, for Advanced and Pro, with examples and tests") the pyramid on
  // any base; the cone frustum; the pyramid frustum — Learning's own shapes, turned with a finger once said
  { id: 'vo11', examples: [], vo: ['pbase'], plv: 2, part: 'advanced', title: 'Pyramids on other bases', sub: 'Always 1/3 · B · h', pages: () => {
    const g = freshRng(), [p1, p2] = g.shuffle(PB_WHOLE.filter(b0 => b0.id !== 'square')).slice(0, 2);
    const pick = () => { let a = 0, h = 0; do { a = 2 * g.int(2, 5); h = g.int(3, 12); } while ((p1.area(a) * h) % 3); return [a, h]; };
    const [a, h] = pick(); let b2 = 0, h2 = 0; do { b2 = 2 * g.int(2, 5); h2 = g.int(3, 12); } while ((p2.area(b2) * h2) % 3);
    const B = p1.area(a), v = (B * h) / 3, B2 = p2.area(b2), v2 = (B2 * h2) / 3;
    return [
      { text: <>A pyramid can stand on any flat shape: a rectangle, a rhombus, a triangle. The top is always right above the base&apos;s centre.</>, pic: <FrFig t={4} a={a} h={h} pb={p1} show={SH_VOL} /> },
      { text: <>The rule stays the same for all of them: <b>V = 1/3 · B · h</b>, B the area of the base.</>, work: [{ s: 'V = 1/3 · B · h', big: true, at: 'V' }] },
      { text: <>Here, {p1.say(a)}: B = {p1.rule} = {p1.how(a)} = {B}. With h = {h}: V = {B} · {h} ÷ 3 = {v}.</>, pic: <FrFig t={4} a={a} h={h} pb={p1} show={SH_VOL} />, work: [baseWork(p1, a, 'B'), { k: 'So', s: `V = 1/3 · ${B} · ${h} = [${v}]`, at: 'With' }] },
      { text: <>Another one, {p2.say(b2)}: B = {p2.rule} = {p2.how(b2)} = {B2}, h = {h2}, so V = {B2} · {h2} ÷ 3 = {v2}.</>, pic: <FrFig t={4} a={b2} h={h2} pb={p2} show={SH_VOL} />, work: [baseWork(p2, b2, 'B'), { k: 'So', s: `V = 1/3 · ${B2} · ${h2} = [${v2}]`, at: 'so' }] },
    ];
  } },
  { id: 'vo12', examples: [], vo: ['frcone', 'frslant'], plv: 2, part: 'advanced', title: 'The cone frustum', sub: 'A cone with its tip cut off', pages: () => {
    const g = freshRng();
    let R = 0, r = 0, h = 0;
    do { R = g.int(3, 9); r = g.int(1, R - 1); h = g.int(3, 10); } while (!topOk(r, R) || (h * (R * R + R * r + r * r)) % 3);
    const S = R * R + R * r + r * r, v = (h * S) / 3, [d, hh, gg] = g.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]] as [number, number, number][]), r2 = g.int(3, 5), R2 = r2 + d;
    return [
      { text: <>Cut a cone with a plane parallel to its base: the tip goes, and a <b>frustum</b> is left. Two circles: the big one R at the bottom, the small one r on top.</>, pic: <FrFig t={5} R={R} b={r} h={h} show={SH_CONE} /> },
      { text: <>Its volume: <b>V = 1/3 · π · h · (R² + R · r + r²)</b>. Three circles: the big one, the small one and one in between. With R = {R}, r = {r}, h = {h}: {R * R} + {R * r} + {r * r} = {S}.</>, pic: <FrFig t={5} R={R} b={r} h={h} show={SH_CONE} />, work: [{ s: 'V = 1/3 · π · h · (R² + R · r + r²)', big: true, at: 'V' }, { k: 'Three circles', s: inside(R, r), at: 'With' }] },
      { text: <>So V = π · {h} · {S} ÷ 3 = {pn(v)}.</>, work: [{ k: 'So', s: `V = 1/3 · π · ${h} · ${S} = [${pn(v)}]`, at: 'So' }] },
      { text: <>The slant g: drop a line from the top edge straight down, as long as h. It leaves R − r on the floor, and g² = h² + (R − r)². With R = {R2}, r = {r2}, h = {hh}: R − r = {d}. So g² = {hh * hh} + {d * d} = {gg * gg}, g = {gg}.</>, pic: <FrFig t={5} R={R2} b={r2} h={hh} val={`g = ${gg}`} />, work: [{ s: 'g² = h² + (R − r)²', big: true, at: 'g²' }, { s: `R − r = ${R2} − ${r2} = ${d}`, at: 'With' }, { s: `g² = ${hh}² + ${d}² = ${hh * hh} + ${d * d} = ${gg * gg}`, at: 'So' }, { k: 'So', l: <>g = <Rad>{gg * gg}</Rad> = <span className="text-[#86efac]">{gg}</span></>, at: String(gg) }] },
    ];
  } },
  { id: 'vo13', examples: [], vo: ['frpyr', 'frpslant'], plv: 3, part: 'advanced', title: 'The pyramid frustum', sub: 'Two parallel bases', pages: () => {
    const g = freshRng();
    let a = 0, b = 0, h = 0;
    do { a = g.int(5, 10); b = g.int(2, a - 2); h = g.int(Math.round(a / 2), 10); } while (!topOk(b, a) || (h * (a * a + a * b + b * b)) % 3);
    const S = a * a + a * b + b * b, v = (h * S) / 3, [p, hh, sl] = g.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]] as [number, number, number][]), b2 = 2 * g.int(3, 4), a2 = b2 + 2 * p;
    return [
      { text: <>Cut a pyramid with a plane parallel to its base: a <b>pyramid frustum</b>. Two bases of the same shape: the big square a at the bottom, the small one b on top.</>, pic: <FrFig t={6} a={a} b={b} h={h} show={SH_FR} /> },
      { text: <>Its volume: <b>V = 1/3 · h · (a² + a · b + b²)</b>. Three squares: the big one, the small one and one in between, a by b. Here: {a * a} + {a * b} + {b * b} = {S}.</>, pic: <FrFig t={6} a={a} b={b} h={h} show={SH_FR} />, work: [{ s: 'V = 1/3 · h · (a² + a · b + b²)', big: true, at: 'V' }, { k: 'Three squares', s: inside(a, b), at: 'Here' }] },
      { text: <>So V = {h} · {S} ÷ 3 = {v}.</>, work: [{ k: 'So', s: `V = 1/3 · ${h} · ${S} = [${v}]`, at: 'So' }] },
      { text: <>The slanted height s, from the middle of a top side down to the middle of the bottom one. From the centres to those middles: r is half of a, r′ half of b. With a = {a2}, b = {b2}, h = {hh}: r = {a2 / 2}, r′ = {b2 / 2}, so {p} is left on the floor. Then s² = h² + (r − r′)² = {hh * hh} + {p * p} = {sl * sl}, and s = {sl}.</>, pic: <FrFig t={6} a={a2} b={b2} h={hh} val={`r = ${a2 / 2}|r′ = ${b2 / 2}|s = ${sl}`} />, work: [{ s: `r = ${a2} ÷ 2 = ${a2 / 2}`, at: 'With' }, { s: `r′ = ${b2} ÷ 2 = ${b2 / 2}`, at: 'r′' }, { s: `r − r′ = ${a2 / 2} − ${b2 / 2} = ${p}`, at: 'left' }, { s: 's² = h² + (r − r′)²', big: true, at: 's²' }, { s: `s² = ${hh}² + ${p}² = ${hh * hh} + ${p * p} = ${sl * sl}`, at: String(hh * hh) }, { k: 'So', l: <>s = <Rad>{sl * sl}</Rad> = <span className="text-[#86efac]">{sl}</span></>, at: 'and' }] },
    ];
  } },
  // (it. 1067) the regular pentagon and hexagon under a pyramid, and a frustum on any base: answers to one decimal
  { id: 'vo14', examples: [], vo: ['pbase2', 'frbase'], plv: 3, part: 'advanced', title: 'Any base, any frustum', sub: 'Pentagons, hexagons, half as big', pages: () => {
    const g = freshRng(), pb = g.pick(PB_REG), a = 2 * g.int(2, 4), h = g.int(4, 10), B = pb.area(a), v = pyrVol(pb, a, h), n = pb.id === 'penta' ? 5 : 6;
    const fb = g.pick(PB_WHOLE.filter(b0 => b0.id !== 'square')), fa = 2 * g.int(2, 4), fh = g.int(Math.max(3, fa / 2), 10), FB = fb.area(fa), fS = n2(FB + n2(FB / 4) + n2(FB / 2)), fv = Math.round(((fh * fS) / 3) * 10) / 10;
    return [
      { text: <>A pyramid on a regular {pb.name.toLowerCase()}, side {pyrSide(a)}. Its base is {n} equal triangles from the centre.</>, pic: <FrFig t={4} a={a} h={h} pb={pb} show={SH_REG} /> },
      { text: regSay(pb, a), pic: <FrFig t={4} a={a} h={h} pb={pb} show={SH_REG} val={regVal(pb, a)} />, work: regWork(pb, a) },
      { text: <>The rule is the same: V = 1/3 · B · h = {B} · {h} ÷ 3 {eq1((B * h) / 3)} {v}.{eq1((B * h) / 3) === '≈' ? ' The answer is not whole, so we keep one decimal.' : ''}</>, work: [{ s: 'V = 1/3 · B · h', big: true, at: 'rule' }, { k: 'So', s: `V = 1/3 · ${B} · ${h} ${eq1((B * h) / 3)} [${v}]`, at: String(h) }] },
      { text: <>A frustum on {fb.say(fa)}. Its base: B = {fb.rule} = {fb.how(fa)} = {FB}. The top is the same shape, every length half as long.</>, pic: <FrFig t={6} a={fa} b={fa / 2} h={fh} pb={fb} show={SH_FR} />, work: [baseWork(fb, fa, 'B')] },
      { text: <>The top is half as long and half as wide, so its area is a quarter: B′ = {FB} ÷ 4 = {n2(FB / 4)}. The one in between, √(B · B′), is half of B: {n2(FB / 2)}. Together: {fS}.</>, work: frWork(FB) },
      { text: <>V = 1/3 · h · (B + B′ + √(B · B′)) = {fh} · {fS} ÷ 3 {eq1((fh * fS) / 3)} {fv}.</>, work: [{ s: 'V = 1/3 · h · (B + B′ + √(B · B′))', big: true, at: 'V' }, { k: 'So', s: `V = 1/3 · ${fh} · ${fS} ${eq1((fh * fS) / 3)} [${fv}]`, at: String(fS) }] },
    ];
  } },
];
