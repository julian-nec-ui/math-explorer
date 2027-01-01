"use client";

// (it. 1237) the questions of GCF & LCM (grade 6: 6.NS.4) for Show me, Try it and the test. Beginner: factors, multiples, which one is prime. Medium: the GCF, the LCM, prime
// factors, a sum. Advanced: out of the primes, stories, the greatest factor pulled out. Pro: which of the two, three numbers, the one from the other, fractions, somebody's mistake
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { nlRoom } from '../../operations/grade6/nlGeo';
import { JumpsFig, ListsFig, PullFig, RingsFig, RowsFig, TreeFig, factorsOf, gcfOf, lcmOf, pairsOf, pows, primesOf, prod, shareOf, treeOf, type JumpLook, type ListsLook, type PullLook, type RingsLook, type RowsLook, type TreeLook, type Twig } from '../../operations/grade6/glGeo';
import { GCFS, LCMS, RINGS, TREES } from '../../operations/grade6/FactorsBoard';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Put } from './poModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type GlKind = 'fac' | 'mult' | 'allf' | 'prime' | 'gcf' | 'lcm' | 'pf' | 'out' | 'gprime' | 'lprime' | 'bags' | 'bus' | 'outg' | 'which' | 'three' | 'rel' | 'frac' | 'slip';
const Hl = hlOf('bg-[#b9c58d]/[0.17] shadow-[inset_0_-0.14em_0_rgba(185,197,141,0.8)]');
export const RowsP = ({ n, s }: { n: number; s: RowsLook }): ReactElement => <RowsFig n={n} s={s} {...nlRoom()} />;
export const ListsP = ({ a, b, s }: { a: number; b: number; s: ListsLook }): ReactElement => <ListsFig a={a} b={b} s={s} {...nlRoom()} />;
export const JumpsP = ({ a, b, s }: { a: number; b: number; s: JumpLook }): ReactElement => <JumpsFig a={a} b={b} s={s} {...nlRoom()} />;
export const TreeP = ({ n, s }: { n: number; s: TreeLook }): ReactElement => <TreeFig n={n} s={s} {...nlRoom()} />;
export const RingsP = ({ a, b, s }: { a: number; b: number; s: RingsLook }): ReactElement => <RingsFig a={a} b={b} s={s} {...nlRoom()} />;
export const PullP = ({ a, b, s }: { a: number; b: number; s: PullLook }): ReactElement => <PullFig a={a} b={b} s={s} {...nlRoom()} />;
export const deep = (t: Twig): number => (t.kids ? 1 + Math.max(deep(t.kids[0]), deep(t.kids[1])) : 0);
const list = (v: readonly (number | string)[]): string => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} and ${v[v.length - 1]}`), x = (v: readonly number[]): string => v.join(' · '), times = (v: readonly number[]): string => v.join(' times ');
const ALL: ListsLook = { a: 1, b: 1, com: 1, best: 1 }, MET: JumpLook = { a: 1, b: 1, meet: 1 }, BIGG: readonly (readonly [number, number])[] = [[32, 48], [36, 54], [45, 60], [28, 42], [40, 60], [24, 60], [30, 45]], swap = (r: Rng, [a, b]: readonly [number, number]): [number, number] => (r.int(0, 1) ? [a, b] : [b, a]);

export function makeGlQ(kind: GlKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'fac': {
      const n = r.pick([12, 16, 18, 20, 24, 28, 30, 36]), d = r.pick(factorsOf(n).filter(k => k > 2 && k < n)), no = r.shuffle(Array.from({ length: 13 }, (_, i) => i + 3).filter(k => n % k)).slice(0, 3), v = `${d}`;
      return { kind, ask: <><Hl>Which number is a factor of {n}?</Hl></>, pic: <RowsP n={n} s={{ n: 1, r: 1 }} />, ans: { t: 'choice', v, opts: r.shuffle([v, ...no.map(String)]) }, answer: v, steps: [{ text: <>A factor goes into {n}, and nothing is left over. {d} times {n / d} is {n}, so it is <V>{d}</V>.</>, pic: <RowsP n={n} s={{ n: 1, r: Math.min(d, n / d), got: pairsOf(n).length }} />, work: [nn(`^${d}^ · ${n / d} = ${n}`, 'times', true)] }] };
    }
    case 'mult': {
      const n = r.int(3, 9), k = r.int(3, 9), v = n * k, no = r.shuffle([v - 1, v + 1, v + 2, v - 2, n + 10 * k].filter(q => q % n && q > 0)).slice(0, 3);
      return { kind, ask: <><Hl>Which number is a multiple of {n}?</Hl></>, pic: <Put t={`[${n}], [${2 * n}], [${3 * n}] …`} />, ans: { t: 'choice', v: `${v}`, opts: r.shuffle([v, ...no].map(String)) }, answer: `${v}`, steps: [{ text: <>The multiples of {n} are {n}, {2 * n}, {3 * n} and so on. {k} times {n} is <V>{v}</V>.</>, pic: <Put t={`${k} · [${n}] = ^${v}^`} />, work: [nn(`${k} · [${n}] = ^${v}^`, 'times', true)] }] };
    }
    case 'allf': {
      const n = r.pick([8, 10, 12, 14, 15, 16, 18, 20]), P = pairsOf(n), F = factorsOf(n);
      return { kind, ask: <><Hl>How many factors does {n} have?</Hl></>, pic: <RowsP n={n} s={{ n: 1, r: 1 }} />, ans: { t: 'num', v: F.length }, answer: `${F.length}`, steps: [{ text: <>Let’s find them in pairs: {list(P.map(([a, b]) => `${a} times ${b}`))}. So the factors are {list(F)}. That makes <V>{F.length}</V>.</>, pic: <RowsP n={n} s={{ n: 1, r: P[P.length - 1][0], got: P.length }} />, work: [nn(P.map(([a, b]) => `${a} · ${b}`).join(', '), 'pairs'), nn(`{${F.join(', ')}}: ^${F.length}^`, 'makes', true)] }] };
    }
    case 'prime': {
      const v = r.pick(hard ? [23, 29, 31, 37, 41, 43, 47] : [7, 11, 13, 17, 19, 23]), no = r.shuffle((hard ? [21, 27, 33, 39, 49, 51, 35] : [9, 15, 21, 12, 25, 27, 14])).slice(0, 3), bad = no[0], p = primesOf(bad)[0];
      return { kind, ask: <><Hl>Which one is a prime number?</Hl></>, pic: <Put t="only 1 and itself" />, ans: { t: 'choice', v: `${v}`, opts: r.shuffle([v, ...no].map(String)) }, answer: `${v}`, steps: [{ text: <>Only 1 and the number itself go into a prime. {bad} is {p} times {bad / p}, so it is not one. But nothing goes into <V>{v}</V>.</>, pic: <TreeP n={bad} s={{ k: deep(treeOf(bad)), lit: 1 }} />, work: [nn(`${bad} = ${p} · ${bad / p}`, 'times'), nn(`^${v}^ = 1 · ${v}`, 'nothing', true)] }] };
    }
    case 'gcf': {
      const [a, b] = swap(r, r.pick(hard ? BIGG : GCFS)), g = gcfOf(a, b), C = factorsOf(g), small = factorsOf(a).length + factorsOf(b).length < 16;
      return { kind, ask: <><Hl>What is the greatest common factor of {a} and {b}?</Hl></>, pic: <Put t={`GCF([${a}], <${b}>) = ?`} />, ans: { t: 'num', v: g }, answer: `${g}`, steps: [{ text: <>These numbers go into both of them: {list(C)}. The greatest one is <V>{g}</V>.</>, pic: small ? <ListsP a={a} b={b} s={ALL} /> : <RingsP a={a} b={b} s={{ a: 1, b: 1, mid: 1, gcf: 1 }} />, work: [nn(`in both: {${C.join(', ')}}`, 'both'), nn(`[${a}] ÷ ^${g}^ = ${a / g}, <${b}> ÷ ^${g}^ = ${b / g}`, 'greatest', true)] }] };
    }
    case 'lcm': {
      const [a, b] = swap(r, r.pick(hard ? [[8, 12], [9, 12], [10, 15], [6, 10], [12, 15], [7, 4], [9, 6]] as const : LCMS)), L = lcmOf(a, b), m = (n: number): number[] => Array.from({ length: L / n }, (_, i) => n * (i + 1));
      return { kind, ask: <><Hl>What is the least common multiple of {a} and {b}?</Hl></>, pic: <JumpsP a={a} b={b} s={{}} />, ans: { t: 'num', v: L }, answer: `${L}`, steps: [{ text: <>We count in steps of {a}: {m(a).join(', ')}. And in steps of {b}: {m(b).join(', ')}. The first number in both is <V>{L}</V>.</>, pic: <JumpsP a={a} b={b} s={MET} />, work: [nn(`[${m(a).join(', ')}]`, `${a}`), nn(`<${m(b).join(', ')}>`, 'And'), nn(`^${L}^`, 'first', true)] }] };
    }
    case 'pf': {
      const n = r.pick(hard ? [48, 54, 60, 72, 84, 90] : [...TREES, 12, 18, 20, 28]), v = pows(n), p = primesOf(n), wrong = [pows(n * 2), pows(n % 3 ? n * 3 : n / 3), pows(n % 4 ? n * 4 : n / 2), pows(n * 5)];
      return { kind, ask: <><Hl>What is {n} as a product of primes?</Hl></>, pic: <TreeP n={n} s={{ k: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, r.shuffle(wrong)) }, answer: v, steps: [{ text: <>We split {n} again and again, until only primes are left. {times(p)} is {n}. In short: <V>{v}</V>.</>, pic: <TreeP n={n} s={{ k: deep(treeOf(n)), lit: 1 }} />, work: [nn(`${n} = ${x(p)}`, 'left'), nn(`${n} = ^${v}^`, 'short', true)] }] };
    }
    case 'out': case 'outg': {
      const [a, b] = swap(r, r.pick(hard ? [[24, 36], [18, 45], [32, 24], [20, 30], [36, 27], [28, 42], [16, 40]] as const : GCFS)), g = gcfOf(a, b), T = (d: number): string => `${d} · (${a / d} + ${b / d})`;
      if (kind === 'out') { const w = r.int(0, 1), v = (w ? b : a) / g; return { kind, ask: <>{a} + {b} = {g} · ({w ? a / g : '?'} + {w ? '?' : b / g}). <Hl>Which number is missing?</Hl></>, pic: <PullP a={a} b={b} s={{ one: 1, two: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>{g} is pulled out, so we divide both by {g}. {w ? b : a} divided by {g} is <V>{v}</V>.</>, pic: <PullP a={a} b={b} s={{ one: 1, two: 1, cut: 1, join: 1 }} />, work: [nn(`${w ? `<${b}>` : `[${a}]`} ÷ ${g} = ^${v}^`, 'divided', true)] }] }; }
      const v = T(g), C = factorsOf(g).filter(d => d > 1 && d < g), wrong = [...C.reverse().map(T), `${g} · (${a / g} + ${b})`, `${g} · (${a} + ${b / g})`, `${g} · (${a / g} + ${b / g + 1})`];
      return { kind, ask: <><Hl>Pull the greatest common factor out of {a} + {b}.</Hl></>, pic: <PullP a={a} b={b} s={{ one: 1, two: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, wrong) }, answer: v, steps: [{ text: <>The greatest common factor is {g}. {a} divided by {g} is {a / g}, and {b} divided by {g} is {b / g}. So it is <V>{v}</V>.</>, pic: <PullP a={a} b={b} s={{ one: 1, two: 1, cut: 1, join: 1 }} />, work: [nn(`GCF = ^${g}^`, 'greatest'), nn(`[${a}] + <${b}> = ^${g}^ · ([${a / g}] + <${b / g}>)`, 'So', true)] }] };
    }
    case 'gprime': case 'lprime': {
      const [a, b] = swap(r, r.pick(hard && r.int(0, 1) ? BIGG.filter(([p, q]) => lcmOf(p, q) <= 180) : RINGS)), { both, left, right } = shareOf(a, b), g = prod(both), L = lcmOf(a, b), low = kind === 'gprime', v = low ? g : L;
      return { kind, ask: <>{a} = {pows(a)}, and {b} = {pows(b)}. <Hl>What is their {low ? 'greatest common factor' : 'least common multiple'}?</Hl></>, pic: <RingsP a={a} b={b} s={{ a: 1, b: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: low ? <>What do both have? {list(both)}. {both.length > 1 ? <>{times(both)} is <V>{g}</V>.</> : <>So it is <V>{g}</V>.</>}</> : <>What both have we take only once: {list(both)}. Then the rest: {list([...left, ...right])}. {times([...left, ...both, ...right])} is <V>{L}</V>.</>, pic: <RingsP a={a} b={b} s={{ a: 1, b: 1, mid: 1, ...(low ? { gcf: 1 } : { gcf: 1, lcm: 1 }) }} />, work: [nn(`in both: {${x(both)}}`, 'both'), nn(low ? `${both.length > 1 ? `{${x(both)}} = ` : ''}^${g}^` : `${x([...left, ...both, ...right])} = ^${L}^`, low ? (both.length > 1 ? 'is' : 'So') : 'rest', true)] }] };
    }
    case 'bags': case 'bus': {
      if (kind === 'bags') {
        const [a, b] = r.pick(hard ? [...GCFS, [28, 42], [32, 24]] as const : GCFS), g = gcfOf(a, b), w = r.int(0, 2), t = ([['apples', 'pears', 'bags'], ['pens', 'notebooks', 'boxes'], ['tulips', 'roses', 'bunches']] as const)[w];
        return { kind, ask: <>We have {a} {t[0]} and {b} {t[1]}. All {t[2]} should be the same, and nothing left over. <Hl>How many {t[2]} can we make at most?</Hl></>, pic: <Put t={`[${a}] and <${b}>`} />, ans: { t: 'num', v: g }, answer: `${g}`, steps: [{ text: <>The number of {t[2]} must go into {a} and into {b}. The greatest one that does is <V>{g}</V>. In each there are {a / g} {t[0]} and {b / g} {t[1]}.</>, pic: <ListsP a={a} b={b} s={ALL} />, work: [nn(`GCF([${a}], <${b}>) = ^${g}^`, 'greatest', true)] }] };
      }
      const [a, b] = r.pick([[6, 8], [4, 6], [10, 15], [6, 9], [8, 12], [9, 12], [5, 8], [12, 15]] as const), L = lcmOf(a, b), w = r.int(0, 2), unit = w === 1 ? 'seconds' : w === 2 ? 'days' : 'minutes';
      return { kind, ask: w === 0 ? <>Bus A leaves every {a} minutes, bus B every {b} minutes. They have just left together. <Hl>After how many minutes do they leave together again?</Hl></> : w === 1 ? <>A red light blinks every {a} seconds, a blue one every {b} seconds. They have just blinked together. <Hl>After how many seconds does it happen again?</Hl></> : <>{r.pick(NAMES)} waters the cactus every {a} days and the fern every {b} days. Today it was both. <Hl>In how many days will it be both again?</Hl></>, pic: <JumpsP a={a} b={b} s={{}} />, ans: { t: 'num', v: L }, answer: `${L} ${unit}`, steps: [{ text: <>We look for the first number that is a multiple of {a} and of {b}. Both land on {L}, so it is after <V>{L}</V> {unit}.</>, pic: <JumpsP a={a} b={b} s={MET} />, work: [nn(`LCM([${a}], <${b}>) = ^${L}^`, 'land', true)] }] };
    }
    case 'which': {
      const w = r.int(0, 1), T = w ? ['Two runners go around a track, one in 6 minutes, one in 8. When are they at the start together again?', 'Hot dogs come in packs of 10, buns in packs of 8. How many of each, so that nothing is left over?', 'One bell rings every 15 minutes, another one every 20. When do both ring together again?', 'We want to add 1/6 and 1/8. Which new denominator do we take?'] : ['We cut two ropes, 24 feet and 36 feet, into pieces that are all the same, as long as can be. How long is a piece?', '18 cookies and 30 candies go into bags that are all the same. How many bags at most?', 'We cover a floor of 12 by 20 feet with square tiles, as big as can be. How long is the side of a tile?', 'We want to simplify 18/24 in one step. What do we divide by?'], q = r.pick(T), v = w ? 'the LCM' : 'the GCF';
      return { kind, ask: <>{q} <Hl>What do we need here?</Hl></>, pic: <Put t="{GCF} or {LCM}?" />, ans: { t: 'choice', v, opts: ['the GCF', 'the LCM'] }, answer: v, steps: [{ text: w ? <>Here the numbers get bigger, until both are at the same place. We look for a common multiple, the least one: <V>the LCM</V>.</> : <>Here we cut something into equal parts, as big as we can. We look for a common factor, the greatest one: <V>the GCF</V>.</>, pic: w ? <JumpsP a={6} b={8} s={MET} /> : <ListsP a={18} b={24} s={ALL} />, work: [nn(w ? 'until they meet: ^LCM^' : 'equal parts: ^GCF^', w ? 'multiple' : 'factor', true)] }] };
    }
    case 'three': {
      if (r.int(0, 1)) { const [a, b, c] = r.pick([[12, 18, 30], [16, 24, 40], [20, 30, 50], [18, 27, 45], [24, 36, 60], [14, 21, 35]] as const), g = gcfOf(a, b), G = gcfOf(g, c); return { kind, ask: <><Hl>What is the greatest common factor of {a}, {b} and {c}?</Hl></>, pic: <Put t={`GCF([${a}], <${b}>, {${c}}) = ?`} />, ans: { t: 'num', v: G }, answer: `${G}`, steps: [{ text: <>First two of them: the greatest common factor of {a} and {b} is {g}. Then {g} and {c}: that is <V>{G}</V>.</>, pic: <ListsP a={g} b={c} s={ALL} />, work: [nn(`GCF([${a}], <${b}>) = ${g}`, 'factor'), nn(`GCF(${g}, {${c}}) = ^${G}^`, 'Then', true)] }] }; }
      const [a, b, c] = r.pick([[2, 3, 4], [3, 4, 6], [4, 6, 9], [2, 5, 6], [4, 5, 10], [3, 5, 6], [6, 8, 12]] as const), l = lcmOf(a, b), L = lcmOf(l, c);
      return { kind, ask: <><Hl>What is the least common multiple of {a}, {b} and {c}?</Hl></>, pic: <Put t={`LCM([${a}], <${b}>, {${c}}) = ?`} />, ans: { t: 'num', v: L }, answer: `${L}`, steps: [{ text: <>First two of them: the least common multiple of {a} and {b} is {l}. Then {l} and {c}: that is <V>{L}</V>.</>, pic: <JumpsP a={l} b={c} s={MET} />, work: [nn(`LCM([${a}], <${b}>) = ${l}`, 'multiple'), nn(`LCM(${l}, {${c}}) = ^${L}^`, 'Then', true)] }] };
    }
    case 'rel': {
      const [a, b] = swap(r, r.pick([...RINGS, [8, 12], [10, 15], [6, 9], [9, 12]] as const)), g = gcfOf(a, b), L = lcmOf(a, b), w = r.int(0, 1), v = w ? L : b;
      return { kind, ask: w ? <>The greatest common factor of {a} and {b} is {g}. <Hl>What is their least common multiple?</Hl></> : <>Two numbers have the GCF {g} and the LCM {L}. One of them is {a}. <Hl>What is the other one?</Hl></>, pic: <Put t={w ? `[${a}] · <${b}> = {${g}} · ?` : `[${a}] · ? = {${g}} · {${L}}`} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: w ? <>The two numbers multiplied are just as much as GCF times LCM. {a} times {b} is {a * b}. {a * b} divided by {g} is <V>{L}</V>.</> : <>The two numbers multiplied are just as much as GCF times LCM. {g} times {L} is {g * L}. {g * L} divided by {a} is <V>{b}</V>.</>, pic: <RingsP a={a} b={b} s={{ a: 1, b: 1, mid: 1, gcf: 1, lcm: 1 }} />, work: w ? [nn(`[${a}] · <${b}> = ${a * b}`, `${a}`), nn(`${a * b} ÷ {${g}} = ^${L}^`, 'divided', true)] : [nn(`{${g}} · {${L}} = ${g * L}`, `${g}`), nn(`${g * L} ÷ [${a}] = ^${b}^`, 'divided', true)] }] };
    }
    case 'frac': {
      const [a, b] = r.pick([[18, 24], [12, 18], [16, 24], [20, 30], [24, 36], [12, 20], [18, 30], [28, 42], [30, 45], [32, 48]] as const), g = gcfOf(a, b), v = `${a / g}/${b / g}`, C = factorsOf(g).filter(d => d > 1 && d < g);
      const wrong = [...C.map(d => `${a / d}/${b / d}`), `${a / g}/${b / g + 1}`, `${a / g + 1}/${b / g}`, `${a / g}/${b / g + 2}`];
      return { kind, ask: <>{`Here is the fraction ${a}/${b}. `}<Hl>What is its simplest form?</Hl></>, pic: <Put t={`${a}/${b} = ?`} />, ans: { t: 'choice', v, opts: pickOf(r, v, wrong) }, answer: v, steps: [{ text: <>We divide the top and the bottom by their greatest common factor, {g}. {a} divided by {g} is {a / g}, and {b} divided by {g} is {b / g}. So it is <V>{v}</V>.</>, pic: <ListsP a={a} b={b} s={ALL} />, work: [nn(`GCF(${a}, ${b}) = {${g}}`, 'greatest'), nn(`${a}/${b} = ^${v}^`, 'So', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), who = r.pick(NAMES), none = 'No mistake', [a, b] = r.pick([[12, 18], [18, 24], [24, 36], [16, 24], [18, 30]] as const), g = gcfOf(a, b), C = factorsOf(g), small = C[C.length - 2], [p, q] = r.pick([[4, 6], [6, 8], [6, 9], [8, 12], [4, 10]] as const), L = lcmOf(p, q);
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the GCF of ${a} and ${b}`, [`in both: ${C.slice(0, -1).join(', ')}`, `GCF = ${small}`], 0, <>Line 1 has forgotten a common factor: {g} goes into both, too.</>, `GCF = ${g}`]
        : w === 1 ? [`the LCM of ${p} and ${q}`, [`${p} · ${q} = ${p * q}`, `LCM = ${p * q}`], 1, <>Line 2 takes the product. That is a common multiple, but not the least one. Both land on {L} first.</>, `LCM = ${L}`]
          : w === 2 ? [`the primes of ${4 * p}`, [`${4 * p} = 4 · ${p}`, `4 and ${p} are prime`], 1, <>Line 2 is not right. 4 is 2 times 2, so it can still be split.</>, `${4 * p} = ${x(primesOf(4 * p))}`]
            : w === 3 ? [`the GCF and the LCM of ${p} and ${q}`, [`GCF = ${L}`, `LCM = ${gcfOf(p, q)}`], 0, <>Line 1 has them the wrong way around. A factor is never greater than the numbers, and {L} is.</>, `GCF = ${gcfOf(p, q)}, LCM = ${L}`]
              : [`the GCF of ${a} and ${b}`, [`in both: ${C.join(', ')}`, `GCF = ${g}`], -1, <>All the common factors, and the greatest of them. Every line is right.</>, `GCF = ${g}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} looked for {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The right way: {right}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'right', true)] }] };
    }
  }
}
export const GL_LEVELS: { id: string; label: string; color: string; kinds: GlKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['fac', 'mult', 'allf', 'prime'], lv: 0, what: 'factors, multiples, which one is prime' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['gcf', 'lcm', 'pf', 'out'], lv: 1, what: 'the GCF, the LCM, prime factors' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['gprime', 'lprime', 'bags', 'bus', 'outg'], lv: 2, what: 'out of the primes, stories, pull a factor out' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['which', 'three', 'rel', 'frac', 'slip'], lv: 3, what: 'which of the two, three numbers, fractions, find the mistake' },
];
