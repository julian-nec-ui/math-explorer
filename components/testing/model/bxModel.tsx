"use client";

// (it. 1220) the questions of Boxes (grade 6: 6.G.2, 6.G.4) for Show me, Try it and the test. Beginner: cubes, a layer, the volume, one face. Medium: the volume, a net,
// back to the height, cubes or paper, half cubes. Advanced: sides with a half, all the faces, a tent, a pyramid, somebody's mistake. Pro: a box without its lid, boxes in
// a box, water, a cube from its faces
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { num } from '../../operations/grade8/ivGeo';
import { BodyFig, BxEl, FillFig, NetFig, boxOf, bxRoom, mix, pyrOf, said, type BodyLook, type FillLook, type NetLook, type Trio } from '../../operations/grade6/bxGeo';
import { PYRS, TENTS, boxAreas, boxNd, pyrAreas, tentAreas, tentNd, tentOf } from '../../operations/grade6/BoxesBoard';
import type { Pyr, Tent } from '../../operations/grade6/bxStory';
import { fracNodes } from '../../math/inlineFrac';
import { Sheet } from './twoModel';
import { Ok, hlOf } from './askUi';
import type { Work } from '../lessons/work';

export type BxKind = 'count' | 'layer' | 'vol' | 'face' | 'net' | 'high' | 'which' | 'small' | 'half' | 'surf' | 'tent' | 'pyr' | 'lid' | 'pack' | 'tank' | 'cube' | 'slip';
const Hl = hlOf('bg-[#9db4ee]/[0.2] shadow-[inset_0_-0.14em_0_rgba(157,180,238,0.8)]');
export const NAMES = ['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const;
export const bn = (t: string, at: string, big = false): Work => ({ l: <BxEl t={t} />, at, big });
export const V = ({ children }: { children: ReactNode }): ReactElement => <span className="whitespace-nowrap"><Ok>{fracNodes(children)}</Ok></span>;
/** four different ones, the right one among them */
export const pickOf = (r: Rng, v: string, wrong: string[]): string[] => { const w = [...new Set(wrong)].filter(t => t !== v); return r.shuffle([v, ...w.slice(0, 3)]); };
const plain = (e: Trio): [string, string, string] => [mix(e[0]), mix(e[1]), mix(e[2])];
const Fill = ({ e, s, half = false }: { e: Trio; s: FillLook; half?: boolean }): ReactElement => <FillFig e={e} s={s} half={half} names={plain(e)} {...bxRoom()} />;
export const FULL: FillLook = { row: 1, lay: 1, all: 1 };
const Shut = ({ e }: { e: Trio }): ReactElement => <BodyFig b={boxOf(...e, plain(e))} s={{}} note={`a box, ${e.map(mix).join(' by ')}`} {...bxRoom()} />;
const Net = ({ e: [l, w, h], s }: { e: Trio; s: NetLook }): ReactElement => <NetFig b={boxOf(l, w, h, plain([l, w, h]))} s={s} areas={boxAreas(l, w, h)} nd={boxNd(l, w, h)} {...bxRoom()} />;
const TentNet = ({ e, s }: { e: Tent; s: NetLook }): ReactElement => <NetFig roll left={1} lie={1} b={tentOf(e)} s={s} areas={tentAreas(e)} nd={tentNd(e)} {...bxRoom()} />;
const PyrNet = ({ e, s }: { e: Pyr; s: NetLook }): ReactElement => <NetFig b={pyrOf(e.a, e.s)} s={s} slant={`${e.s}`} areas={pyrAreas(e)} {...bxRoom()} />;
/** a glass box `top` high, water in it */
const Tank = ({ e: [l, w], top, s }: { e: Trio; top: number; s: BodyLook }): ReactElement => <BodyFig glass water b={boxOf(l, w, top, [`${l}`, `${w}`, ''])} s={s} note={`a tank, ${l} by ${w}`} {...bxRoom()} />;
const OPEN: NetLook = { t: 1 }, SEEN: NetLook = { t: 1, ar: 1 };
const volOf = ([l, w, h]: Trio): number => l * w * h, skin = ([l, w, h]: Trio): number => 2 * (l * w + l * h + w * h);
const some = (r: Rng, hi: number): Trio => { for (;;) { const e: Trio = [r.int(3, hi), r.int(2, hi - 1), r.int(2, hi - 1)]; if (new Set(e).size === 3 && e[0] > e[1]) return e; } };

export function makeBxQ(kind: BxKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'count': {
      const e: Trio = [r.int(2, 5), r.int(2, 4), r.int(2, 4)], [l, w, h] = e, v = volOf(e);
      return { kind, ask: <>This box is full of little cubes. <Hl>How many are there in all?</Hl></>, pic: <Fill e={e} s={FULL} />, ans: { t: 'num', v }, answer: `${l} · ${w} · ${h} = ${v}`,
        steps: [{ text: <>We can’t see all of them, so let’s look at one layer: {w} rows of {l}. That is {l * w} cubes.</>, pic: <Fill e={e} s={{ row: 1, lay: 1 }} />, work: [bn(`${l} · ${w} = ${l * w}`, 'is')] }, { text: <>And there are {h} layers, all the same: {h} times {l * w} is <V>{v}</V>.</>, pic: <Fill e={e} s={FULL} />, work: [bn(`${l * w} · ${h} = ${v}`, 'is', true)] }] };
    }
    case 'layer': {
      const e: Trio = [r.int(3, 6), r.int(2, 5), r.int(2, 6)], [l, w, h] = e, B = l * w, v = B * h;
      return { kind, ask: <>One layer in this box has {B} cubes. The box is {h} layers high. <Hl>How many cubes fill it?</Hl></>, pic: <Fill e={e} s={{ row: 1, lay: 1 }} />, ans: { t: 'num', v }, answer: `${B} · ${h} = ${v}`,
        steps: [{ text: <>Every layer is the same: {B} cubes. {h} layers have {h} times {B}, that is <V>{v}</V>.</>, pic: <Fill e={e} s={FULL} />, work: [bn(`${B} · ${h} = ${v}`, 'is', true)] }] };
    }
    case 'vol': {
      const e = some(r, hard ? 12 : 9), [l, w, h] = e, v = volOf(e);
      return { kind, ask: <>A box is {l} inches long, {w} inches wide and {h} inches high. <Hl>How many cubic inches is its volume?</Hl></>, pic: <Shut e={e} />, ans: { t: 'num', v }, answer: `V = ${l} · ${w} · ${h} = ${v}`,
        steps: [{ text: <>The bottom layer has {l} times {w}, that is {l * w} cubes.</>, pic: <Fill e={e} s={{ row: 1, lay: 1 }} />, work: [bn(`${l} · ${w} = ${l * w}`, 'is')] }, { text: <>There are {h} layers: {l * w} times {h} is <V>{v}</V>.</>, pic: <Fill e={e} s={FULL} />, work: [bn(`V = ${l} · ${w} · ${h} = ${v}`, 'is', true)] }] };
    }
    case 'face': {
      const e = some(r, 9), [l, w, h] = e, k = r.int(0, 2), [name, a, b, why] = ([['top', l, w, 'as long and as wide as the box'], ['front', l, h, 'as long and as high as the box'], ['right side', w, h, 'as wide and as high as the box']] as const)[k];
      return { kind, ask: <>A box is {l} inches long, {w} inches wide and {h} inches high. <Hl>How many square inches is its {name}?</Hl></>, pic: <Shut e={e} />, ans: { t: 'num', v: a * b }, answer: `${a} · ${b} = ${a * b}`,
        steps: [{ text: <>The {name} is a rectangle, {why}: {a} times {b} is <V>{a * b}</V>.</>, pic: <Net e={e} s={{ t: 1, ar: 1, on: [1, 2, 3][k] }} />, work: [bn(`${a} · ${b} = ${a * b}`, 'is', true)] }] };
    }
    case 'net': case 'surf': {
      const e = some(r, hard ? 9 : 7), [l, w, h] = e, v = skin(e), net = kind === 'net';
      return { kind, ask: net ? <>This is the net of a box. <Hl>How many square inches of paper is it?</Hl></> : <>A box is {l} inches long, {w} inches wide and {h} inches high. <Hl>How many square inches is its surface area?</Hl></>, pic: net ? <Net e={e} s={OPEN} /> : <Shut e={e} />, ans: { t: 'num', v }, answer: `SA = ${2 * l * w} + ${2 * l * h} + ${2 * w * h} = ${v}`,
        steps: [{ text: <>{net ? null : 'Let’s open it. '}There are three kinds of faces, and each comes twice: {l * w}, {l * h} and {w * h}.</>, pic: <Net e={e} s={SEEN} />, work: [bn(`2 · ${l} · ${w} = ${2 * l * w}`, 'three'), bn(`2 · ${l} · ${h} = ${2 * l * h}`, 'kinds'), bn(`2 · ${w} · ${h} = ${2 * w * h}`, 'twice')] }, { text: <>Add them all: {2 * l * w} plus {2 * l * h} plus {2 * w * h} is <V>{v}</V>.</>, pic: <Net e={e} s={SEEN} />, work: [bn(`SA = ${v}`, 'is', true)] }] };
    }
    case 'high': {
      const e: Trio = [r.int(3, hard ? 12 : 8), r.int(2, hard ? 8 : 5), r.int(2, hard ? 9 : 7)], [l, w, h] = e, B = l * w, V0 = B * h, top = h + r.int(1, 2);
      return { kind, ask: <>A tank is {l} feet long and {w} feet wide. There are {V0} cubic feet of water in it. <Hl>How many feet high is the water?</Hl></>, pic: <Tank e={e} top={top} s={{ f: h / top }} />, ans: { t: 'num', v: h }, answer: `${V0} ÷ ${B} = ${h}`,
        steps: [{ text: <>A layer of water 1 foot high takes {l} times {w}, that is {B} cubic feet.</>, pic: <Tank e={e} top={top} s={{ f: 1 / top }} />, work: [bn(`${l} · ${w} = ${B}`, 'is')] }, { text: <>How many layers are in {V0}? {V0} divided by {B} is <V>{h}</V>.</>, pic: <Tank e={e} top={top} s={{ f: h / top }} />, work: [bn(`h = ${V0} ÷ ${B} = ${h}`, 'is', true)] }] };
    }
    case 'which': {
      const [t, vol, why] = r.pick([['You want to wrap a present.', false, 'Paper covers the outside'], ['You fill a sandbox with sand.', true, 'Sand fills it up'], ['How much water goes into a fish tank?', true, 'Water fills it up'], ['You want to paint a wooden box.', false, 'Paint covers the outside'], ['How much cereal fits into a box?', true, 'Cereal fills it up'], ['How much cardboard does a box need?', false, 'Cardboard is only on the outside'], ['How much air is in this room?', true, 'Air fills it up'], ['You put new paper on the walls, the floor and the ceiling of a dollhouse.', false, 'Paper covers its faces']] as [string, boolean, string][]), A = 'The volume', B = 'The surface area', v = vol ? A : B, e: Trio = [5, 3, 3];
      return { kind, ask: <>{t} <Hl>What do you need?</Hl></>, pic: <Shut e={e} />, ans: { t: 'choice', v, opts: [A, B] }, answer: v,
        steps: [{ text: <>{why}. {vol ? <>So we count cubes: <V>{A.toLowerCase()}</V>.</> : <>So we count squares, on every face: <V>{B.toLowerCase()}</V>.</>}</>, pic: vol ? <Fill e={e} s={FULL} /> : <Net e={e} s={SEEN} />, work: [bn(vol ? 'V = l · w · h' : 'SA = 2 · l · w + 2 · l · h + 2 · w · h', 'count', true)] }] };
    }
    case 'small': {
      const e: Trio = r.pick([[1.5, 1, 2], [2.5, 1, 2], [2, 1.5, 1], [2, 1, 1.5], [2.5, 1.5, 1], [1.5, 1.5, 2], [2, 1.5, 1.5], [3, 1.5, 1]] as Trio[]), [l, w, h] = e, v = 8 * volOf(e);
      return { kind, ask: <>A box is {mix(l)} inches long, {mix(w)} wide and {mix(h)} high. The cubes are 1/2 inch on every side. <Hl>How many of them fill it?</Hl></>, pic: <Fill e={e} half s={{}} />, ans: { t: 'num', v }, answer: `${2 * l} · ${2 * w} · ${2 * h} = ${v}`,
        steps: [{ text: <>Two of them stand on every inch. So there are {2 * l} in a row, {2 * w} rows, and {2 * h} layers.</>, pic: <Fill e={e} half s={{ sm: 1 }} />, work: [bn(`2 · ${mix(l)} = ${2 * l}`, 'row'), bn(`2 · ${mix(w)} = ${2 * w}`, 'rows'), bn(`2 · ${mix(h)} = ${2 * h}`, 'layers')] }, { text: <>{2 * l} times {2 * w} times {2 * h} is <V>{v}</V>.</>, pic: <Fill e={e} half s={{ sm: 1 }} />, work: [bn(`${2 * l} · ${2 * w} · ${2 * h} = ${v}`, 'is', true)] }] };
    }
    case 'half': {
      const e: Trio = r.pick([[2.5, 1.5, 2], [3.5, 1.5, 2], [1.5, 2.5, 2], [2.5, 2, 1.5], [3.5, 2, 1.5], [4.5, 2, 2.5], [2.5, 3, 2], [4.5, 3, 1], [1.5, 1.5, 2], [2.5, 2.5, 2], [3.5, 3, 2.5], [5.5, 2, 1.5]] as Trio[]), [l, w, h] = e, x = volOf(e), v = mix(x), B = l * w;
      return { kind, ask: <>A box is {mix(l)} feet long, {mix(w)} feet wide and {mix(h)} feet high. <Hl>How many cubic feet is its volume?</Hl></>, pic: <Shut e={e} />, ans: { t: 'choice', v, opts: pickOf(r, v, [mix(Math.floor(l) * Math.floor(w) * Math.floor(h)), mix(l + w + h), mix(2 * x), mix(x + 1), mix(x + 2)]) }, answer: `V = ${mix(l)} · ${mix(w)} · ${mix(h)} = ${v}`,
        steps: [{ text: <>With fractions the rule is the same: long times wide times high. First the bottom: {said(l)} times {said(w)} is {said(B)}.</>, pic: <Fill e={e} half s={{ sm: 1 }} />, work: [bn(`${mix(l)} · ${mix(w)} = ${mix(B)}`, 'is')] }, { text: <>Now times {said(h)}. That is <V>{v}</V>.</>, pic: <Fill e={e} half s={{ sm: 1 }} />, work: [bn(`${mix(B)} · ${mix(h)} = ${v}`, 'is', true)] }] };
    }
    case 'tent': {
      const e = r.pick(TENTS), { a, k, s, L } = e, T = a * k, v = T + a * L + 2 * s * L;
      return { kind, ask: <>A tent has a floor {a} feet wide and {L} feet long. Its triangles are {k} feet high, and its slanted sides {s} feet. <Hl>How many square feet of cloth is it, with the floor?</Hl></>, pic: <TentNet e={e} s={{}} />, ans: { t: 'num', v }, answer: `SA = ${T} + ${a * L} + ${2 * s * L} = ${v}`,
        steps: [{ text: <>Let’s open it. The two triangles make {a} times {k}: together that is {T}.</>, pic: <TentNet e={e} s={{ ...SEEN, on: 1 }} />, work: [bn(`2 · ${a} · ${k} ÷ 2 = ${T}`, 'is')] }, { text: <>The floor is {a} times {L}, {a * L}. And the two slanted sides are {s} times {L} each: {2 * s * L}.</>, pic: <TentNet e={e} s={SEEN} />, work: [bn(`${a} · ${L} = ${a * L}`, 'floor'), bn(`2 · ${s} · ${L} = ${2 * s * L}`, 'each')] }, { text: <>Add them all: <V>{v}</V>.</>, pic: <TentNet e={e} s={SEEN} />, work: [bn(`SA = ${T} + ${a * L} + ${2 * s * L} = ${v}`, 'all', true)] }] };
    }
    case 'pyr': {
      const e = r.pick(PYRS), { a, s } = e, T = (a * s) / 2, v = a * a + 4 * T;
      return { kind, ask: <>This is the net of a pyramid. The square is {a} inches wide, and the triangles are {s} inches high. <Hl>How many square inches is it all together?</Hl></>, pic: <PyrNet e={e} s={OPEN} />, ans: { t: 'num', v }, answer: `SA = ${a * a} + 4 · ${num(T)} = ${num(v)}`,
        steps: [{ text: <>The square is {a} times {a}, {a * a}. One triangle is half of {a} times {s}, that is {num(T)}.</>, pic: <PyrNet e={e} s={SEEN} />, work: [bn(`${a} · ${a} = ${a * a}`, 'square'), bn(`${a} · ${s} ÷ 2 = ${num(T)}`, 'that')] }, { text: <>There are four triangles: {num(4 * T)}. With the square it is <V>{num(v)}</V>.</>, pic: <PyrNet e={e} s={SEEN} />, work: [bn(`4 · ${num(T)} = ${num(4 * T)}`, 'four'), bn(`SA = ${a * a} + ${num(4 * T)} = ${num(v)}`, 'is', true)] }] };
    }
    case 'lid': {
      const e = some(r, 9), [l, w, h] = e, v = skin(e) - l * w;
      return { kind, ask: <>A box has no lid. It is {l} inches long, {w} inches wide and {h} inches high. <Hl>How many square inches of cardboard is it?</Hl></>, pic: <Shut e={e} />, ans: { t: 'num', v }, answer: `${l * w} + ${2 * l * h} + ${2 * w * h} = ${v}`,
        steps: [{ text: <>Five faces, not six: the bottom comes only once. It has {l * w}.</>, pic: <Net e={e} s={{ ...SEEN, on: 1 }} />, work: [bn(`${l} · ${w} = ${l * w}`, 'once')] }, { text: <>The four sides are {2 * l * h} and {2 * w * h}. With the bottom, that is <V>{v}</V>.</>, pic: <Net e={e} s={SEEN} />, work: [bn(`2 · ${l} · ${h} = ${2 * l * h}`, 'sides'), bn(`2 · ${w} · ${h} = ${2 * w * h}`, 'and'), bn(`${l * w} + ${2 * l * h} + ${2 * w * h} = ${v}`, 'is', true)] }] };
    }
    case 'pack': {
      const n: Trio = [r.int(2, 5), r.int(2, 4), r.int(2, 4)], u = r.int(2, 5), v = volOf(n), E3 = n.map(x => x * u) as unknown as Trio;
      return { kind, ask: <>A big box is {E3[0]} inches long, {E3[1]} wide and {E3[2]} high. The little boxes are cubes, {u} inches on every side. <Hl>How many of them fit in?</Hl></>, pic: <FillFig e={n} s={{ row: 1 }} names={E3.map(String) as [string, string, string]} {...bxRoom()} />, ans: { t: 'num', v }, answer: `${n[0]} · ${n[1]} · ${n[2]} = ${v}`,
        steps: [{ text: <>How many stand in a row? {E3[0]} divided by {u} is {n[0]}. And there are {n[1]} rows and {n[2]} layers.</>, pic: <FillFig e={n} s={{ row: 1, lay: 1 }} names={E3.map(String) as [string, string, string]} {...bxRoom()} />, work: [bn(`${E3[0]} ÷ ${u} = ${n[0]}`, 'is'), bn(`${E3[1]} ÷ ${u} = ${n[1]}`, 'rows'), bn(`${E3[2]} ÷ ${u} = ${n[2]}`, 'layers')] }, { text: <>{n[0]} times {n[1]} times {n[2]} is <V>{v}</V>.</>, pic: <FillFig e={n} s={FULL} names={E3.map(String) as [string, string, string]} {...bxRoom()} />, work: [bn(`${n[0]} · ${n[1]} · ${n[2]} = ${v}`, 'is', true)] }] };
    }
    case 'tank': {
      const l = r.int(4, 10), w = r.int(3, 6), top = r.int(5, 9), h = r.int(2, top - 2), more = r.int(0, 1) === 1, v = l * w * (more ? top - h : h), e: Trio = [l, w, top];
      return { kind, ask: <>A pool is {l} feet long, {w} feet wide and {top} feet deep. The water is {h} feet high. <Hl>How many {more ? 'more cubic feet fit in' : 'cubic feet of water are in it'}?</Hl></>, pic: <Tank e={e} top={top} s={{ f: h / top }} />, ans: { t: 'num', v }, answer: `${l} · ${w} · ${more ? top - h : h} = ${v}`,
        steps: [{ text: more ? <>The empty part is what counts: from {h} up to {top}, that is {top - h} feet.</> : <>Only the water counts. It is {h} feet high, not {top}.</>, pic: <Tank e={e} top={top} s={{ f: h / top }} />, work: [bn(more ? `h = ${top} − ${h} = ${top - h}` : `h = ${h}`, more ? 'that' : 'high')] }, { text: <>{l} times {w} times {more ? top - h : h} is <V>{v}</V>.</>, pic: <Tank e={e} top={top} s={{ f: more ? 1 : h / top }} />, work: [bn(`${l} · ${w} · ${more ? top - h : h} = ${v}`, 'is', true)] }] };
    }
    case 'cube': {
      const a = r.int(2, 10), S = 6 * a * a, back = r.int(0, 2) > 0, e: Trio = [a, a, a];
      return { kind, ask: back ? <>A cube has a surface area of {S} square inches. <Hl>How many inches long is one of its sides?</Hl></> : <>A cube is {a} inches on every side. <Hl>How many square inches is its surface area?</Hl></>, pic: <BodyFig b={boxOf(a, a, a, back ? ['', '', ''] : [`${a}`, `${a}`, `${a}`])} s={{}} note="a cube" {...bxRoom()} />, ans: { t: 'num', v: back ? a : S }, answer: back ? `${S} ÷ 6 = ${a * a}, ${a} · ${a} = ${a * a}` : `6 · ${a} · ${a} = ${S}`,
        steps: back ? [{ text: <>A cube has six faces, all the same. So one face is {S} divided by 6, that is {a * a}.</>, pic: <NetFig b={boxOf(a, a, a)} s={OPEN} {...bxRoom()} />, work: [bn(`${S} ÷ 6 = ${a * a}`, 'is')] }, { text: <>Which number times itself is {a * a}? It is <V>{a}</V>.</>, pic: <Net e={e} s={SEEN} />, work: [bn(`${a} · ${a} = ${a * a}`, 'It', true)] }]
          : [{ text: <>A cube has six faces, all the same. One is {a} times {a}, {a * a}. Six of them: <V>{S}</V>.</>, pic: <Net e={e} s={SEEN} />, work: [bn(`${a} · ${a} = ${a * a}`, 'times'), bn(`6 · ${a * a} = ${S}`, 'Six', true)] }] };
    }
    case 'slip': {
      const w0 = r.int(0, 4), e = some(r, 8), [l, w, h] = e, who = r.pick(NAMES), none = 'No mistake', A = l * w, B = l * h, C = w * h, V0 = volOf(e), S = skin(e), T: Tent = r.pick(TENTS), size = `${l} by ${w} by ${h}`;
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w0 === 0 ? [`the surface area of a box, ${size}`, [`${A} + ${B} + ${C} = ${A + B + C}`, `SA = ${A + B + C}`], 1, <>Line 1 is right: these are three faces. But a box has six: every face comes twice.</>, `SA = 2 · ${A + B + C} = ${S}`]
        : w0 === 1 ? [`the volume of a box, ${size}`, [`${l} · ${w} = ${A}`, `V = ${A} + ${h}`, `V = ${A + h}`], 1, <>In line 2 there must be times: {h} layers of {A}, not {A} and {h} more.</>, `V = ${A} · ${h} = ${V0}`]
          : w0 === 2 ? [`the volume of a box ${l} by ${w} by 1/2`, [`${l} · ${w} = ${A}`, `V = ${A} · 1/2`, `V = ${2 * A}`], 2, <>In line 3 it was made twice as big. A half of a layer is less than a layer: half of {A}.</>, `V = ${num(A / 2)}`]
            : w0 === 3 ? [`how much cloth the two ends of a tent are, ${T.a} wide and ${T.k} high`, [`${T.a} · ${T.k} = ${T.a * T.k}`, `one end = ${T.a * T.k}`, `two ends = ${2 * T.a * T.k}`], 1, <>In line 2 the half is missing. An end is a triangle, only half of the rectangle.</>, `2 · ${T.a * T.k} ÷ 2 = ${T.a * T.k}`]
              : [`how high the water is: ${V0} cubic feet in a tank ${l} by ${w}`, [`${l} · ${w} = ${A}`, `h = ${V0} ÷ ${A}`, `h = ${h}`], -1, <>One layer first, then how many layers there are. Every line is right.</>, `h = ${h}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {BxEl({ t: right })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [bn(right, 'answer', true)] }] };
    }
  }
}
export const BX_LEVELS: { id: string; label: string; color: string; kinds: BxKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['count', 'layer', 'vol', 'face'], lv: 0, what: 'cubes in a box, and one of its faces' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['vol', 'net', 'high', 'which', 'small'], lv: 1, what: 'nets, water in a tank, cubes or paper' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['half', 'surf', 'tent', 'pyr', 'high', 'slip'], lv: 2, what: 'halves, tents and pyramids, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['lid', 'pack', 'tank', 'cube', 'tent', 'slip'], lv: 3, what: 'no lid, boxes in a box, pools, find the mistake' },
];
