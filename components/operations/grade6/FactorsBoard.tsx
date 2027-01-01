"use client";

// (it. 1237) GCF & LCM, grade 6 (6.NS.4): factors, the greatest common one, the least common multiple, down to the primes, both out of the primes, a factor pulled out of a sum.
// The board: grade8/eqBoard.tsx; the pictures: glGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase, type EqStep } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from './NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from './nlGeo';
import { GL_C, JumpsFig, ListsFig, PullFig, RingsFig, RowsFig, TreeFig, factorsOf, gcfOf, lcmOf, pairsOf, pows, primesOf, prod, shareOf, treeOf, type JumpLook, type ListsLook, type PullLook, type RingsLook, type RowsLook, type TreeLook, type Twig } from './glGeo';
import { gcfStory, lcmStory, oddRow, pullStory, ringsStory, rowsStory, treeStory } from './glStory';

const mem = shellMem(), WHITE = '#e2e8f0';
export const GCFS: readonly (readonly [number, number])[] = [[12, 18], [18, 24], [16, 24], [20, 30], [24, 36], [12, 20], [18, 30]];
export const LCMS: readonly (readonly [number, number])[] = [[4, 6], [3, 5], [6, 8], [3, 4], [6, 9], [4, 10], [8, 12], [2, 5]];
export const TREES: readonly number[] = [24, 36, 40, 54, 60, 48];
export const RINGS: readonly (readonly [number, number])[] = [[12, 18], [24, 36], [18, 30], [20, 30], [12, 30], [28, 42], [18, 24]];
const deep = (t: Twig): number => (t.kids ? 1 + Math.max(deep(t.kids[0]), deep(t.kids[1])) : 0);
/** is there a prime after so many splits? */
const early = (t: Twig, i: number): boolean => (t.kids ? i > 0 && t.kids.some(q => early(q, i - 1)) : true);
const steps = (n: number): string => `${n} ${n === 1 ? 'row' : 'rows'}`;

function rowsCase(n: number, name: string, c: string): EqCase {
  const P = pairsOf(n), fs = factorsOf(n), x = oddRow(n), last = P[P.length - 1][0], all: RowsLook = { n: 1, got: P.length };
  return made(name, c, [`${n} squares`, `^${fs.join(', ')}^`], (s, q) => <RowsFig n={n} s={{ r: 1, ...s } as RowsLook} {...q} />, { story: k => rowsStory(n, k), from: { r: 1 },
    lines: [{ head: name, c, l: 'what goes into a number' }, { id: 'p', k: 'in pairs', kc: LO_C, l: P.map(([a, b]) => `${a} · ${b}`).join(', ') }, { id: 'no', k: 'not a factor', kc: HI_C, l: `${x}: ${n % x} left over` }, big(`the factors of ${n}`, fs.length > 7 ? `${fs.length} of them` : fs.join(', '))],
    steps: [{ s: { n: 1, r: 1, got: 1, xv: 1 }, at: 0, key: 'Make equal rows', icon: 'net', c: EQ_X, note: `1 row of ${n}.` }, again({ ...all, r: last, xv: last }, 1, 'Try any number of rows: does it come out even?')],
    tries: { sides: same, plate: v => [n % v === 0, n % v === 0 ? 'a factor' : `${n % v} left over`], look: v => ({ ...all, r: v }), name: v => steps(v), note: v => (n % v ? `${n} ÷ ${v} leaves ${n % v}, so ${v} is not a factor.` : `${v} · ${n / v} = ${n}: both are factors.`), lo: 1, hi: Math.min(12, n), step: 1 } });
}
function gcfCase(a: number, b: number, name: string, c: string): EqCase {
  const A = factorsOf(a), B = factorsOf(b), C = A.filter(d => B.includes(d)), g = gcfOf(a, b), all: ListsLook = { a: 1, b: 1, com: 1, best: 1 };
  return made(name, c, [`[${a}] and <${b}>`, `in both: {${C.join(', ')}}`, `GCF([${a}], <${b}>) = ^${g}^`], (s, q) => <ListsFig a={a} b={b} s={s as ListsLook} {...q} />, { story: k => gcfStory(a, b, k),
    lines: [{ head: name, c, l: 'greatest common factor' }, { id: 'a', k: `of ${a}`, kc: LO_C, l: A.join(', ') }, { id: 'b', k: `of ${b}`, kc: HI_C, l: B.join(', ') }, { id: 'c', k: 'in both', kc: Z_C, l: C.join(', ') }, big('the greatest', `${g}`)],
    steps: [{ s: { xv: g }, at: 0, key: 'List the factors', icon: 'list', c: EQ_X, note: 'What goes into each of them?' }, { s: { a: 1, b: 1, xv: g }, at: 0, key: 'Which are in both?', icon: 'eye', c: EQ_OK, note: 'The same numbers stand over each other.' }, { s: { a: 1, b: 1, com: 1, xv: g }, at: 1, key: 'The greatest one', icon: 'check', c: EQ_X, note: 'These are the common factors.' }, again({ ...all, xv: g }, 2, `${g} goes into both, and nothing greater does.`)],
    tries: { sides: same, plate: v => [a % v === 0 && b % v === 0, a % v === 0 && b % v === 0 ? 'in both' : 'not in both'], look: v => ({ ...all, at: v }), name: v => `is it ${v}?`, note: v => `${a} ÷ ${v} ${a % v ? `leaves ${a % v}` : `= ${a / v}`}, and ${b} ÷ ${v} ${b % v ? `leaves ${b % v}` : `= ${b / v}`}.`, lo: 1, hi: 12, step: 1 } });
}
function lcmCase(a: number, b: number, name: string, c: string): EqCase {
  const L = lcmOf(a, b), m = (n: number): string => `${Array.from({ length: Math.min(5, L / n + 1) }, (_, i) => n * (i + 1)).join(', ')} …`, all: JumpLook = { a: 1, b: 1, meet: 1 };
  return made(name, c, [`jumps of [${a}] and <${b}>`, `both land on {${L}}`, `LCM([${a}], <${b}>) = ^${L}^`], (s, q) => <JumpsFig a={a} b={b} s={s as JumpLook} {...q} />, { story: k => lcmStory(a, b, k),
    lines: [{ head: name, c, l: 'least common multiple' }, { id: 'a', k: `multiples of ${a}`, kc: LO_C, l: m(a) }, { id: 'b', k: `multiples of ${b}`, kc: HI_C, l: m(b) }, { id: 'c', k: 'in both', kc: Z_C, l: `${L}, ${2 * L}, ${3 * L} …` }, big('the least', `${L}`)],
    steps: [{ s: { xv: b }, at: 0, key: 'Let them jump', icon: 'next', c: EQ_X, note: `One jumps ${a} every time, the other one ${b}.` }, { s: { a: 1, b: 1, xv: b }, at: 0, key: 'Where do they meet?', icon: 'eye', c: EQ_OK, note: 'Every landing is a multiple.' }, again({ ...all, xv: b }, 2, 'They meet again and again. This is the first time.')],
    tries: { sides: same, plate: v => [true, `LCM ${lcmOf(a, v)}`], look: v => ({ ...all, v }), name: v => `${a} and ${v}`, note: v => `Both land on ${lcmOf(a, v)} first${lcmOf(a, v) === a * v ? `: that is ${a} · ${v}.` : `, sooner than ${a} · ${v} = ${a * v}.`}`, lo: 2, hi: 10, step: 1 } });
}
function treeCase(n: number, name: string, c: string): EqCase {
  const t = treeOf(n), D = deep(t), v = primesOf(n), keys = ['Split it', 'Split again', 'And again', 'Once more'];
  return made(name, c, [`${n} = ?`, `${n} = ^${v.join(' · ')}^`, `${n} = ^${pows(n)}^`], (s, q) => <TreeFig n={n} s={s as TreeLook} {...q} />, { story: k => treeStory(n, k), from: { k: 0 },
    lines: [{ head: name, c, l: 'as far as it goes' }, { id: 'n', k: 'we begin', kc: LO_C, l: `${n} = ${t.kids?.[0].n} · ${t.kids?.[1].n}` }, { id: 'p', k: 'prime', kc: Z_C, l: 'only 1 and itself go into it' }, { id: 'l', k: 'the long way', kc: WHITE, l: E(v.join(' · ')) }, big('short', `${n} = ${pows(n)}`)],
    steps: [...Array.from({ length: D }, (_, i): EqStep => ({ s: { k: i }, at: 0, key: keys[Math.min(i, 3)], icon: 'share', c: i % 2 ? EQ_OK : EQ_X, note: i ? (early(t, i) ? 'The gold ones are prime: they stay.' : 'Can these be split, too?') : 'Which two numbers make it?' })), again({ k: D, lit: 1 }, 2, 'Another way down ends with the same primes.')] });
}
function ringsCase(a: number, b: number, name: string, c: string): EqCase {
  const { both, left, right } = shareOf(a, b), g = prod(both), L = lcmOf(a, b), three = [...left, ...both, ...right].join(' · ');
  return made(name, c, [`[${a}] and <${b}>`, `in both: {${both.join(', ')}}`, `GCF = ${both.length > 1 ? `{${both.join(' · ')}} = ` : ''}^${g}^`, `LCM = ^${L}^`], (s, q) => <RingsFig a={a} b={b} s={s as RingsLook} {...q} />, { story: k => ringsStory(a, b, k),
    lines: [{ head: name, c, l: 'both out of the primes' }, { id: 'a', k: `${a}`, kc: LO_C, l: E(`[${primesOf(a).join(' · ')}]`) }, { id: 'b', k: `${b}`, kc: HI_C, l: E(`<${primesOf(b).join(' · ')}>`) }, { id: 'g', k: 'GCF, the middle', kc: Z_C, l: `${both.length > 1 ? `${both.join(' · ')} = ` : ''}${g}` }, big('LCM, all', `${three} = ${L}`)],
    steps: [{ s: { a: 1, b: 1 }, at: 0, key: 'What do both have?', icon: 'eye', c: EQ_X, note: `The primes of ${a}, and the primes of ${b}.` }, { s: { a: 1, b: 1, mid: 1 }, at: 1, key: 'The middle', icon: 'check', c: EQ_OK, note: 'The ones that both have are only there once.' }, { s: { a: 1, b: 1, mid: 1, gcf: 1 }, at: 2, key: 'All of them', icon: 'plus', c: EQ_X, note: 'What both have, multiplied: the GCF.' }, again({ a: 1, b: 1, mid: 1, gcf: 1, lcm: 1 }, 3, 'Everything, multiplied: the LCM.')] });
}
function pullCase(a: number, b: number, name: string, c: string): EqCase {
  const g = gcfOf(a, b), com = factorsOf(g), all: PullLook = { one: 1, two: 1, cut: 1, join: 1 };
  return made(name, c, [`[${a}] + <${b}>`, `^${g}^ · [${a / g}] + ^${g}^ · <${b / g}>`, `[${a}] + <${b}> = ^${g}^ · ([${a / g}] + <${b / g}>)`], (s, q) => <PullFig a={a} b={b} s={s as PullLook} {...q} />, { story: k => pullStory(a, b, k),
    lines: [{ head: name, c, l: 'a factor out of a sum' }, { id: 's', k: 'two areas', kc: LO_C, l: `${a} and ${b}` }, { id: 'g', k: 'the same height', kc: OK_C, l: `${g}, the GCF` }, { id: 'w', k: 'how long', kc: D_C, l: `${a / g} and ${b / g}` }, big('so', `${a} + ${b} = ${g} · (${a / g} + ${b / g})`)],
    steps: [{ s: { one: 1, two: 1, xv: com.length }, at: 0, key: 'The same height', icon: 'up', c: EQ_X, note: `Two rectangles, ${a} and ${b}.` }, { s: { one: 1, two: 1, cut: 1, xv: com.length }, at: 1, key: 'Push them together', icon: 'next', c: EQ_OK, note: `Both are ${g} high.` }, again({ ...all, xv: com.length }, 2, 'Pull out another common factor: what is left inside?')],
    tries: { sides: same, plate: i => { const d = com[i - 1]; return [d === g, d === g ? 'the greatest' : `still ${g / d} in both`]; }, look: i => ({ ...all, v: com[i - 1] }), name: i => `${com[i - 1]} out`, note: i => { const d = com[i - 1]; return `${a} + ${b} = ${d} · (${a / d} + ${b / d})${d === g ? '.' : `. Inside, both can still be divided by ${g / d}.`}`; }, lo: 1, hi: com.length, step: 1 } });
}

export default function FactorsBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6581 + 7), A = g.int(0, GCFS.length - 1), R = g.pick([...RINGS]), P = GCFS[(A + 1 + g.int(0, 4)) % GCFS.length];
    return [rowsCase(g.pick([12, 16, 18, 20, 24]), 'Factors', LO_C), gcfCase(...GCFS[A], 'GCF', '#e3b85f'), lcmCase(...g.pick([...LCMS]), 'LCM', '#e0a182'), treeCase(g.pick([...TREES]), 'Prime factors', '#8fcfa6'), ringsCase(R[0], R[1], 'Two circles', '#b9a3e3'), pullCase(...P, 'Pull it out', GL_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
