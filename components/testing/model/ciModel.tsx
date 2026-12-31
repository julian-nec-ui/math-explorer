"use client";

// (it. 1219) the questions of Circles (grade 7, 7.G.4) for Show me, Try it and the test. Beginner: radius and diameter, around or inside, around it. Medium: around it from
// the radius, inside it, both with π. Advanced: the diameter given for the area, back to the radius, halves, somebody's mistake. Pro: rings, a square without its circle,
// wheels, twice as wide, which pizza is more. π is 3.14
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { num } from '../../operations/grade8/ivGeo';
import { CiEl, EdgeFig, HoleFig, PI, PartFig, PartsFig, RollFig, SliceFig, TwoFig, aroundOf, ciRoom, insideOf, n2, type EdgeLook, type PartLook } from '../../operations/grade7/ciGeo';
import { Sheet } from './twoModel';
import { Ok, hlOf } from './askUi';
import type { Work } from '../lessons/work';

export type CiKind = 'dia' | 'which' | 'pi' | 'around' | 'around2' | 'pinum' | 'area' | 'areapi' | 'aread' | 'back' | 'backa' | 'half' | 'halfr' | 'ring' | 'left' | 'wheel' | 'twice' | 'pizza' | 'slip';
const Hl = hlOf('bg-[#e9a97c]/[0.2] shadow-[inset_0_-0.14em_0_rgba(233,169,124,0.8)]');
const NAMES = ['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const;
export const cn = (t: string, at: string, big = false): Work => ({ l: <CiEl t={t} />, at, big });
const V = ({ children }: { children: ReactNode }): ReactElement => <span className="whitespace-nowrap"><Ok>{children}</Ok></span>;
/** four different ones, the right one among them */
const pickOf = (r: Rng, v: string, wrong: string[]): string[] => { const w = [...new Set(wrong)].filter(t => t !== v); return r.shuffle([v, ...w.slice(0, 3)]); };
const Edge = ({ d, s, big = false }: { d: number; s: EdgeLook; big?: boolean }): ReactElement => <EdgeFig d={d} s={s} big={big} {...ciRoom()} />;
const Part = ({ r, s }: { r: number; s: PartLook }): ReactElement => <PartFig e={{ r }} s={s} {...ciRoom()} />;
const Whole = ({ r, d = false }: { r: number; d?: boolean }): ReactElement => <Edge big d={2 * r} s={d ? {} : { ra: 1 }} />;
const Inside = ({ r, d = false }: { r: number; d?: boolean }): ReactElement => <Edge big d={2 * r} s={d ? { ar: 1 } : { ra: 1, ar: 1 }} />;

export function makeCiQ(kind: CiKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'dia': {
      const R = r.int(2, 12), back = r.int(0, 1) === 1, v = back ? R : 2 * R, pic = <PartsFig e={{ r: R }} s={back ? { tr: 1, di: 1 } : { tr: 1 }} most={R} {...ciRoom()} />;
      return { kind, ask: back ? <>The diameter of a circle is {2 * R} inches. <Hl>How long is its radius?</Hl></> : <>The radius of a circle is {R} inches. <Hl>How long is its diameter?</Hl></>, pic: back ? <Whole r={R} d /> : <Whole r={R} />, ans: { t: 'num', v }, answer: back ? `r = ${2 * R} ÷ 2 = ${R}` : `d = 2 · ${R} = ${2 * R}`,
        steps: [{ text: back ? <>The diameter goes all the way across: it is two radii. So the radius is half of it: <V>{R}</V>.</> : <>The diameter goes all the way across. It is two radii, one after the other: 2 times {R} is <V>{2 * R}</V>.</>, pic, work: [cn(back ? `r = ${2 * R} ÷ 2 = ${R}` : `d = 2 · ${R} = ${2 * R}`, back ? 'half' : 'is', true)] }] };
    }
    case 'which': {
      const [t, around, why] = r.pick([['You want to put a fence around a round garden.', true, 'A fence stands on the edge'], ['You want to paint the top of a round table.', false, 'Paint covers all of it'], ['A ribbon goes once around a cake.', true, 'The ribbon lies on the edge'], ['You sow grass on a round field.', false, 'Grass grows on all of it'], ['You run once around a round pond.', true, 'You run along the edge'], ['How much cheese covers a round pizza?', false, 'Cheese covers all of it'], ['A wheel rolls around once. How far does it go?', true, 'The edge of the wheel lies down on the road']] as [string, boolean, string][]), C = 'The circumference', A = 'The area', v = around ? C : A;
      return { kind, ask: <>{t} <Hl>What do you need?</Hl></>, pic: <Whole r={5} />, ans: { t: 'choice', v, opts: [C, A] }, answer: v,
        steps: [{ text: <>{why}. {around ? <>The way around a circle has its own name: <V>{C.toLowerCase()}</V>.</> : <>What is inside a circle has its own name: <V>{A.toLowerCase()}</V>.</>}</>, pic: around ? <Edge d={10} s={{ t: 1 }} /> : <Inside r={5} />, work: [cn(around ? 'C = π · d' : 'A = π · r²', around ? 'around' : 'inside', true)] }] };
    }
    case 'pi': {
      const v = 'a little more than 3', d = r.int(2, 4);
      return { kind, ask: <>A wheel is {d} feet across, and it rolls around once. <Hl>How many times does its diameter fit on that way?</Hl></>, pic: <RollFig d={d} s={{ roll: 0 }} {...ciRoom()} />, ans: { t: 'choice', v, opts: r.shuffle([v, 'exactly 3', 'exactly 4', 'it depends on the wheel']) }, answer: v,
        steps: [{ text: <>Three diameters fit, and a bit is left over: <V>{v}</V>. That number is pi, about 3.14, and it is the same for every circle.</>, pic: <RollFig d={d} s={{ roll: 1 }} {...ciRoom()} />, work: [cn('C ÷ d = π ≈ 3.14', 'pi', true)] }] };
    }
    case 'around': {
      const d = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 20]), C = aroundOf(d), v = n2(C);
      return { kind, ask: <>A circle is {d} inches across. <Hl>How many inches is it around?</Hl> Use 3.14 for π.</>, pic: <Edge d={d} s={{}} />, ans: { t: 'choice', v, opts: pickOf(r, v, [n2(2 * C), n2(C / 2), n2(3.14 + d), n2(insideOf(d))]) }, answer: `C = 3.14 · ${d} = ${v}`,
        steps: [{ text: <>Across is the diameter, and it fits around the circle pi times. So 3.14 times {d}, that is <V>{v}</V>.</>, pic: <Edge d={d} s={{ t: 1, di: 1 }} />, work: [cn('C = π · d', 'pi'), cn(`C = 3.14 · ${d} = ${v}`, 'that', true)] }, { text: <>A quick check: 3 times {d} is {3 * d}, and it must be a little more.</>, pic: <Edge d={d} s={{ t: 1, di: 1 }} />, work: [cn(`3 · ${d} = ${3 * d} ✓`, 'is')] }] };
    }
    case 'around2': {
      const R = r.int(2, hard ? 15 : 10), C = aroundOf(2 * R), v = n2(C);
      return { kind, ask: <>The radius of a circle is {R} inches. <Hl>How many inches is it around?</Hl> Use 3.14 for π.</>, pic: <Whole r={R} />, ans: { t: 'choice', v, opts: pickOf(r, v, [n2(C / 2), n2(2 * C), n2(insideOf(R)), n2(C + 3.14), n2(C - 3.14)]) }, answer: `C = 2 · 3.14 · ${R} = ${v}`,
        steps: [{ text: <>We know the radius, but pi goes with the diameter. So first 2 times {R}: the diameter is {2 * R}.</>, pic: <Edge d={2 * R} s={{}} />, work: [cn(`d = 2 · ${R} = ${2 * R}`, 'diameter')] }, { text: <>Now 3.14 times {2 * R}. That is <V>{v}</V>.</>, pic: <Edge d={2 * R} s={{ t: 1, di: 1 }} />, work: [cn(`C = 3.14 · ${2 * R} = ${v}`, 'is', true)] }] };
    }
    case 'pinum': {
      const R = r.int(2, 15), byD = r.int(0, 1) === 1, v = byD ? R : 2 * R;
      return { kind, ask: <>The {byD ? 'diameter' : 'radius'} of a circle is {R}. The way around it is written with π. <Hl>Which number stands in front of π?</Hl></>, pic: byD ? <Edge d={R} s={{}} /> : <Whole r={R} />, ans: { t: 'num', v }, answer: `C = ${v}π`,
        steps: [{ text: <>The way around is pi times the diameter{byD ? <>, and that is {R}</> : <>. The diameter is 2 times {R}, that is {v}</>}. So C is <V>{v}π</V>. That is exact: nothing was rounded.</>, pic: <Edge d={v} s={{ t: 1, di: 1 }} />, work: [cn(byD ? `C = π · ${R}` : `C = 2 · π · ${R}`, 'diameter'), cn(`C = ${v}π`, 'exact', true)] }] };
    }
    case 'area': {
      const R = r.int(2, hard ? 12 : 10), A = insideOf(R), v = n2(A);
      return { kind, ask: <>The radius of a circle is {R} feet. <Hl>How many square feet are inside?</Hl> Use 3.14 for π.</>, pic: <Whole r={R} />, ans: { t: 'choice', v, opts: pickOf(r, v, [n2(aroundOf(2 * R)), n2(PI * R), n2(4 * A), n2(A + 3.14), n2(PI * (R + 1) ** 2)]) }, answer: `A = 3.14 · ${R} · ${R} = ${v}`,
        steps: [{ text: <>Slices in a row make a rectangle: half of the edge long, and as high as the radius. So the area is pi times r times r.</>, pic: <SliceFig e={{ r: R }} s={{ n: 24, sl: 1, m: 1, box: 1 }} {...ciRoom()} />, work: [cn('A = π · r · r', 'area')] }, { text: <>{R} times {R} is {R * R}, and 3.14 times {R * R} is <V>{v}</V>.</>, pic: <Inside r={R} />, work: [cn(`${R} · ${R} = ${R * R}`, 'is'), cn(`A = 3.14 · ${R * R} = ${v}`, '3.14', true)] }] };
    }
    case 'areapi': {
      const R = r.int(2, 12), byD = hard && r.int(0, 1) === 1;
      return { kind, ask: <>The {byD ? 'diameter' : 'radius'} of a circle is {byD ? 2 * R : R}. The area is written with π. <Hl>Which number stands in front of π?</Hl></>, pic: <Whole r={R} d={byD} />, ans: { t: 'num', v: R * R }, answer: `A = ${R * R}π`,
        steps: [{ text: <>{byD ? <>Careful: the area needs the radius, and that is half of {2 * R}: {R}. </> : null}The area is pi times r times r. {R} times {R} is {R * R}, so it is <V>{R * R}π</V>.</>, pic: <Inside r={R} />, work: [...(byD ? [cn(`r = ${2 * R} ÷ 2 = ${R}`, 'half')] : []), cn(`A = π · ${R} · ${R}`, 'times'), cn(`A = ${R * R}π`, 'so', true)] }] };
    }
    case 'aread': {
      const R = r.int(2, 10), A = insideOf(R), v = n2(A);
      return { kind, ask: <>A round table is {2 * R} feet across. <Hl>How many square feet is its top?</Hl> Use 3.14 for π.</>, pic: <Whole r={R} d />, ans: { t: 'choice', v, opts: pickOf(r, v, [n2(4 * A), n2(aroundOf(2 * R)), n2(2 * A), n2(PI * R), n2(A + 3.14)]) }, answer: `r = ${R}, A = 3.14 · ${R} · ${R} = ${v}`,
        steps: [{ text: <>Across is the diameter, but the area needs the radius. So half of {2 * R} first: {R}.</>, pic: <Whole r={R} />, work: [cn(`r = ${2 * R} ÷ 2 = ${R}`, 'half')] }, { text: <>Now 3.14 times {R} times {R}. That is <V>{v}</V>.</>, pic: <Inside r={R} />, work: [cn(`A = 3.14 · ${R} · ${R} = ${v}`, 'is', true)] }] };
    }
    case 'back': {
      const R = r.int(2, 15), C = aroundOf(2 * R), rad = r.int(0, 1) === 1;
      return { kind, ask: <>A string goes once around a tree. It is {n2(C)} inches long. <Hl>How many inches is the {rad ? 'radius' : 'diameter'} of the tree?</Hl> Use 3.14 for π.</>, pic: <Edge d={2 * R} s={{ t: 1, hid: 1 }} />, ans: { t: 'num', v: rad ? R : 2 * R }, answer: `d = ${n2(C)} ÷ 3.14 = ${2 * R}${rad ? `, r = ${R}` : ''}`,
        steps: [{ text: <>The string is pi times the diameter. So divide by pi: {n2(C)} divided by 3.14 is {rad ? 2 * R : <V>{2 * R}</V>}.</>, pic: <Edge d={2 * R} s={{ t: 1, di: 1 }} />, work: [cn(`d = ${n2(C)} ÷ 3.14 = ${2 * R}`, 'divided', !rad)] }, ...(rad ? [{ text: <>The radius is half of that: <V>{R}</V>.</>, pic: <Whole r={R} />, work: [cn(`r = ${2 * R} ÷ 2 = ${R}`, 'half', true)] }] : [])] };
    }
    case 'backa': {
      const R = r.int(2, 10), A = insideOf(R);
      return { kind, ask: <>A round rug covers {n2(A)} square feet. <Hl>How many feet is its radius?</Hl> Use 3.14 for π.</>, pic: <Edge big d={2 * R} s={{ ar: 1, hid: 1 }} />, ans: { t: 'num', v: R }, answer: `${n2(A)} ÷ 3.14 = ${R * R}, r = ${R}`,
        steps: [{ text: <>The area is pi times r times r. So divide by pi: {n2(A)} divided by 3.14 is {R * R}.</>, pic: <Edge big d={2 * R} s={{ ar: 1, hid: 1 }} />, work: [cn(`r · r = ${n2(A)} ÷ 3.14 = ${R * R}`, 'divided')] }, { text: <>Which number times itself makes {R * R}? {R} times {R}. So the radius is <V>{R}</V>.</>, pic: <Inside r={R} />, work: [cn(`r = ${R}`, 'So', true)] }] };
    }
    case 'half': {
      const R = r.int(1, 5) * 2, q = r.pick([1, 2]), A = insideOf(R), v = n2((A * q) / 4), w = q === 2 ? 'half' : 'a quarter';
      return { kind, ask: <>This is {w} of a circle. The radius is {R} inches. <Hl>How many square inches are inside?</Hl> Use 3.14 for π.</>, pic: <Part r={R} s={{ q }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [n2(A), n2((A * (3 - q)) / 4), n2((aroundOf(2 * R) * q) / 4), n2((A * 3) / 4), n2(A * q)]) }, answer: `${n2(A)} ÷ ${4 / q} = ${v}`,
        steps: [{ text: <>First the whole circle: 3.14 times {R} times {R} is {n2(A)}.</>, pic: <Part r={R} s={{ q: 4, ar: 1 }} />, work: [cn(`A = 3.14 · ${R} · ${R} = ${n2(A)}`, 'is')] }, { text: <>We have only {w} of it. Divided by {4 / q} it is <V>{v}</V>.</>, pic: <Part r={R} s={{ q, ar: 1 }} />, work: [cn(`${n2(A)} ÷ ${4 / q} = ${v}`, 'is', true)] }] };
    }
    case 'halfr': {
      const R = r.int(2, 10), q = hard ? r.pick([1, 2]) : 2, C = aroundOf(2 * R), c = (C * q) / 4, v = n2(c + 2 * R), w = q === 2 ? 'half' : 'a quarter';
      return { kind, ask: <>This window is {w} of a circle. The radius is {R} feet. <Hl>How many feet is it all the way around?</Hl> Use 3.14 for π.</>, pic: <Part r={R} s={{ q }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [n2(c), n2(c + R), n2(C + 2 * R), n2(C), n2(c + 4 * R)]) }, answer: `${n2(c)} + ${2 * R} = ${v}`,
        steps: [{ text: <>The whole way around would be {n2(C)}. The curve is {w} of that: {n2(c)}.</>, pic: <Part r={R} s={{ q, e: 1 }} />, work: [cn(`C = 3.14 · ${2 * R} = ${n2(C)}`, 'be'), cn(`${n2(C)} ÷ ${4 / q} = ${n2(c)}`, 'that')] }, { text: <>But the straight sides belong to it too: {q === 2 ? `the diameter, ${2 * R}` : `two radii, ${R} and ${R}`}. Together it is <V>{v}</V>.</>, pic: <Part r={R} s={{ q, e: 1, st: 1 }} />, work: [cn(`${n2(c)} + ${2 * R} = ${v}`, 'is', true)] }] };
    }
    case 'ring': {
      const b = r.int(1, 7), a = b + r.int(1, 5), v = a * a - b * b, pic = (gone: number) => <HoleFig R={a} r={b} s={{ gone }} {...ciRoom()} />;
      return { kind, ask: <>A path goes around a round pond. The pond has a radius of {b}, and with the path it is {a}. The area of the path is written with π. <Hl>Which number stands in front of π?</Hl></>, pic: pic(0), ans: { t: 'num', v }, answer: `${a * a}π − ${b * b}π = ${v}π`,
        steps: [{ text: <>The big circle has {a} times {a}, that is {a * a}π. The pond inside has {b} times {b}, that is {b * b}π.</>, pic: pic(0), work: [cn(`A = ${a} · ${a} · π = ${a * a}π`, 'big'), cn(`A = ${b} · ${b} · π = ${b * b}π`, 'pond')] }, { text: <>Take the pond out: {a * a} minus {b * b} is {v}. So the path is <V>{v}π</V>.</>, pic: pic(1), work: [cn(`${a * a}π − ${b * b}π = ${v}π`, 'is', true)] }] };
    }
    case 'left': {
      const R = r.int(1, 10), S = 4 * R * R, A = insideOf(R), v = n2(S - A), pic = (gone: number) => <HoleFig R={R} r={R} sq s={{ gone }} {...ciRoom()} />;
      return { kind, ask: <>A square piece of wood is {2 * R} inches wide. The biggest circle is cut out of it. <Hl>How many square inches are left over?</Hl> Use 3.14 for π.</>, pic: pic(0), ans: { t: 'choice', v, opts: pickOf(r, v, [n2(A), n2(S - aroundOf(2 * R) > 0 ? S - aroundOf(2 * R) : S), n2(S - A + 1), n2(2 * (S - A)), n2((S - A) / 2)]) }, answer: `${S} − ${n2(A)} = ${v}`,
        steps: [{ text: <>The square is {2 * R} times {2 * R}: {S}. The circle is as wide as the square, so its radius is {R}, and it has {n2(A)}.</>, pic: pic(0), work: [cn(`${2 * R} · ${2 * R} = ${S}`, 'square'), cn(`A = 3.14 · ${R} · ${R} = ${n2(A)}`, 'has')] }, { text: <>Take the circle away: {S} minus {n2(A)} is <V>{v}</V>.</>, pic: pic(1), work: [cn(`${S} − ${n2(A)} = ${v}`, 'is', true)] }] };
    }
    case 'wheel': {
      const d = r.pick([10, 12, 15, 20, 24, 25, 26]), C = aroundOf(d), n = r.pick([5, 10, 20, 50, 100]), back = r.int(0, 1) === 1, way = n2(C * n), pic = (roll: number) => <RollFig d={d} s={{ roll }} most={d} {...ciRoom()} />;
      return back ? { kind, ask: <>A bike wheel is {d} inches across. The bike went {way} inches. <Hl>How many times did the wheel turn?</Hl> Use 3.14 for π.</>, pic: pic(0), ans: { t: 'num', v: n }, answer: `${way} ÷ ${n2(C)} = ${n}`,
        steps: [{ text: <>In one turn the wheel goes once its way around: 3.14 times {d} is {n2(C)}.</>, pic: pic(1), work: [cn(`C = 3.14 · ${d} = ${n2(C)}`, 'is')] }, { text: <>How many times does that fit into {way}? Divide: <V>{n}</V> times.</>, pic: pic(1), work: [cn(`${way} ÷ ${n2(C)} = ${n}`, 'Divide', true)] }] }
        : { kind, ask: <>A bike wheel is {d} inches across, and it turns {n} times. <Hl>How many inches does the bike go?</Hl> Use 3.14 for π.</>, pic: pic(0), ans: { t: 'choice', v: way, opts: pickOf(r, way, [n2(d * n), n2(C), n2(2 * C * n), n2(insideOf(d / 2)), n2((C * n) / 2)]) }, answer: `${n2(C)} · ${n} = ${way}`,
          steps: [{ text: <>In one turn the wheel goes once its way around: 3.14 times {d} is {n2(C)}.</>, pic: pic(1), work: [cn(`C = 3.14 · ${d} = ${n2(C)}`, 'is')] }, { text: <>It turns {n} times, so {n} times that: <V>{way}</V>.</>, pic: pic(1), work: [cn(`${n2(C)} · ${n} = ${way}`, 'so', true)] }] };
    }
    case 'twice': {
      const k = r.int(2, 5), a = r.int(1, 3), area = r.int(0, 2) > 0, v = area ? k * k : k, pic = (on: number) => <TwoFig a={a} b={a * k} on={on} {...ciRoom()} />;
      return { kind, ask: <>One circle has a radius of {a}, another one of {a * k}. <Hl>How many times as {area ? 'much is inside' : 'far is it around'} the big one?</Hl></>, pic: pic(1), ans: { t: 'num', v }, answer: area ? `${k} · ${k} = ${k * k}` : `${k}`,
        steps: [{ text: area ? <>The radius is {k} times as long. But the area takes it two times, r times r. So it grows {k} times, and {k} times again: <V>{k * k}</V>.</> : <>The way around is 2 times pi times r. There the radius stands only once, so it grows just as the radius does: <V>{k}</V> times.</>, pic: pic(1), work: [cn(`${a * k} ÷ ${a} = ${k}`, 'radius'), cn(area ? `${k} · ${k} = ${k * k}` : `${k}`, area ? 'again' : 'just', true)] }] };
    }
    case 'pizza': {
      const [D, d, n] = r.pick([[12, 8, 2], [14, 10, 2], [16, 12, 2], [18, 12, 2], [16, 8, 3], [14, 8, 3], [10, 8, 2], [12, 10, 2]] as [number, number, number][]), one = `One, ${D} inches`, many = `${n === 2 ? 'Two' : 'Three'}, ${d} inches`, a = (D / 2) ** 2, b = n * (d / 2) ** 2, v = a > b ? one : many;
      return { kind, ask: <>One pizza is {D} inches across. {n === 2 ? 'Two' : 'Three'} other ones are {d} inches across each. They cost the same. <Hl>Where do you get more pizza?</Hl></>, pic: <TwoFig a={D / 2} b={d / 2} names={['one of these', `${n} of these`]} {...ciRoom()} />, ans: { t: 'choice', v, opts: [one, many, 'It is the same'] }, answer: `${num(a)}π and ${num(b)}π`,
        steps: [{ text: <>Look at what is inside. The big one: {D / 2} times {D / 2}, that is {a}π. A small one: {d / 2} times {d / 2}, that is {b / n}π.</>, pic: <TwoFig a={D / 2} b={d / 2} names={['one of these', `${n} of these`]} {...ciRoom()} />, work: [cn(`A = ${D / 2} · ${D / 2} · π = ${a}π`, 'big'), cn(`A = ${d / 2} · ${d / 2} · π = ${b / n}π`, 'small')] }, { text: <>{n} small ones have {b}π, and the big one has {a}π. So more is: <V>{v}</V>.</>, pic: <TwoFig a={D / 2} b={d / 2} names={['one of these', `${n} of these`]} {...ciRoom()} />, work: [cn(`${n} · ${b / n}π = ${b}π`, 'have'), cn(`${a}π ${a > b ? '>' : '<'} ${b}π`, 'So', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), R = r.int(3, 10), d = 2 * R, A = insideOf(R), C = aroundOf(d), who = r.pick(NAMES), none = 'No mistake';
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the area of a circle ${d} inches across`, [`d = ${d}`, `A = 3.14 · ${d} · ${d}`, `A = ${n2(insideOf(d))}`], 1, <>In line 2 the diameter was taken. The area needs the radius, {R}.</>, `A = ${n2(A)}`]
        : w === 1 ? [`the area of a circle with radius ${R}`, [`A = 3.14 · ${R}²`, `A = 3.14 · ${2 * R}`, `A = ${n2(PI * 2 * R)}`], 1, <>In line 2 there is 2 times {R}. But r squared is {R} times {R}, that is {R * R}.</>, `A = ${n2(A)}`]
          : w === 2 ? [`how far it is around a circle with radius ${R}`, [`r = ${R}`, `C = 3.14 · ${R}`, `C = ${n2(PI * R)}`], 1, <>In line 2 the radius was taken. The way around is pi times the diameter, {d}.</>, `C = ${n2(C)}`]
            : w === 3 ? [`how far it is around half a circle with radius ${R}`, [`C = 3.14 · ${d} = ${n2(C)}`, `${n2(C)} ÷ 2 = ${n2(C / 2)}`, `around it: ${n2(C / 2)}`], 2, <>In line 3 the straight side is missing: the diameter, {d}.</>, `${n2(C / 2)} + ${d} = ${n2(C / 2 + d)}`]
              : [`the radius of a circle that is ${n2(C)} around`, [`d = ${n2(C)} ÷ 3.14`, `d = ${d}`, `r = ${d} ÷ 2 = ${R}`], -1, <>First divided by pi, that is the diameter. Then half of it. Every line is right.</>, `r = ${R}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: ['Line 1', 'Line 2', 'Line 3', none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {CiEl({ t: right })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [cn(right, 'answer', true)] }] };
    }
  }
}
export const CI_LEVELS: { id: string; label: string; color: string; kinds: CiKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['dia', 'which', 'around', 'pi'], lv: 0, what: 'radius and diameter, and around a circle' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['around2', 'area', 'pinum', 'areapi', 'which'], lv: 1, what: 'around it and inside it, also with π' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['aread', 'back', 'half', 'halfr', 'backa', 'slip'], lv: 2, what: 'back to the radius, halves, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['ring', 'left', 'wheel', 'twice', 'pizza', 'slip'], lv: 3, what: 'rings, wheels, twice as wide, find the mistake' },
];
