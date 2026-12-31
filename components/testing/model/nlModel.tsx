"use client";

// (it. 1224) the questions of Number Line (grade 6: 6.NS.5–7) for Show me, Try it and the test. Beginner: which number is it, words into numbers, opposites, how far from
// zero. Medium: greater or less, in order, parts of a step. Advanced: how far apart, the opposite of the opposite, absolute values compared, somebody's mistake. Pro: money
// owed, two numbers at a distance, a walk over zero
import type { ReactElement } from 'react';
import { type ProbQ, type Rng, belowZero, freshRng } from './probModel';
import { AxisFig, NlEl, SeaFig, dec, mk, nlRoom, sg, type LineLook, type OnAxis, type SeaLook } from '../../operations/grade6/nlGeo';
import { NAMES, V, pickOf } from './bxModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';
import type { ReactNode } from 'react';
import type { Work } from '../lessons/work';

export type NlKind = 'read' | 'write' | 'opp' | 'abs' | 'cmp' | 'order' | 'frac' | 'apart' | 'twice' | 'absc' | 'debt' | 'both' | 'walk' | 'sea' | 'slip';
const Hl = hlOf('bg-[#dba9b8]/[0.2] shadow-[inset_0_-0.14em_0_rgba(219,169,184,0.8)]');
export const nn = (t: string, at: string, big = false): Work => ({ l: <NlEl t={t} />, at, big });
export const Axis = ({ e, s }: { e: OnAxis; s: LineLook }): ReactElement => <AxisFig e={e} s={s} {...nlRoom()} />;
export const Sea = ({ a, b, s }: { a: number; b: number; s: SeaLook }): ReactElement => <SeaFig a={{ v: a, name: 'a bird' }} b={{ v: b, name: 'a fish' }} most={Math.max(Math.abs(a), Math.abs(b)) > 13 ? 22 : 14} s={s} {...nlRoom()} />;
const wide = (...v: number[]): { lo: number; hi: number } => { const m = Math.max(5, ...v.map(Math.abs)) + 1; return { lo: -Math.min(m, 10), hi: Math.min(m, 10) }; }, un = (r: Rng, lo: number, hi: number): number => r.int(lo, hi) * (r.int(0, 1) ? 1 : -1);

export const makeNlQ = (kind: NlKind, r: Rng = freshRng(), lv = 1): ProbQ => belowZero(askNl(kind, r, lv));
function askNl(kind: NlKind, r: Rng, lv: number): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'read': {
      const a = -r.int(1, 9), e = { lo: -10, hi: 10, a };
      return { kind, ask: <>A marble lies on the number line. <Hl>Which number is it at?</Hl></>, pic: <Axis e={e} s={{ on: 1, q: 1 }} />, ans: { t: 'num', v: a }, answer: sg(a),
        steps: [{ text: <>It lies {-a} {a === -1 ? 'step' : 'steps'} to the left of zero. So it is at <V>{sg(a)}</V>.</>, pic: <Axis e={e} s={{ on: 1, hop: 1 }} />, work: [nn(mk(a), 'at', true)] }] };
    }
    case 'write': {
      const n = r.int(2, 9), [t, neg] = r.pick([['It is # degrees below zero.', true], ['It is # degrees above zero.', false], ['A fish swims # feet under the sea.', true], ['You go down # floors from the lobby, floor zero.', true], ['A game costs you # points.', true], ['You win # points.', false], ['Somebody owes # dollars.', true], ['A bird flies # feet over the sea.', false]] as [string, boolean][]), v = neg ? -n : n;
      return { kind, ask: <>{t.replace('#', `${n}`)} <Hl>Which number says that?</Hl></>, pic: <Axis e={{ lo: -10, hi: 10, a: v }} s={{}} />, ans: { t: 'num', v }, answer: sg(v),
        steps: [{ text: neg ? <>That is less than zero, so it stands to the left, with a minus: <V>{sg(v)}</V>.</> : <>That is more than zero, so it stands to the right, without a sign: <V>{n}</V>.</>, pic: <Axis e={{ lo: -10, hi: 10, a: v }} s={{ on: 1, hop: 1 }} />, work: [nn(mk(v), neg ? 'minus' : 'sign', true)] }] };
    }
    case 'opp': case 'twice': {
      const a = un(r, 1, hard ? 25 : 9), tw = kind === 'twice', v = tw ? a : -a, e = { ...wide(a), a };
      return { kind, ask: tw ? <><Hl>What is the opposite of the opposite of {sg(a)}?</Hl></> : <><Hl>What is the opposite of {sg(a)}?</Hl></>, pic: Math.abs(a) > 9 ? <Axis e={{ lo: -5, hi: 5, a: 0 }} s={{}} /> : <Axis e={e} s={{ on: 1 }} />, ans: { t: 'num', v }, answer: sg(v),
        steps: [{ text: tw ? <>The opposite of {sg(a)} is {sg(-a)}. And its opposite is back on the first side: <V>{sg(a)}</V>.</> : <>It is as far from zero, on the other side: <V>{sg(-a)}</V>.</>, pic: Math.abs(a) > 9 ? <Axis e={{ lo: -5, hi: 5, a: a < 0 ? -4 : 4 }} s={{}} /> : <Axis e={e} s={{ on: 1, flip: 1 }} />, work: [nn(`−(${mk(a)}) = ${mk(-a)}`, tw ? 'is' : 'other', !tw), ...(tw ? [nn(`−(−(${mk(a)})) = ${mk(a)}`, 'back', true)] : [])] }] };
    }
    case 'abs': {
      const a = r.int(0, 3) ? -r.int(1, hard ? 40 : 9) : r.int(1, 9), n = Math.abs(a), big = n > 9;
      return { kind, ask: <><Hl>|{sg(a)}| = ?</Hl></>, pic: big ? <Axis e={{ lo: -5, hi: 5, a: 0 }} s={{}} /> : <Axis e={{ ...wide(a), a }} s={{ on: 1 }} />, ans: { t: 'num', v: n }, answer: `|${sg(a)}| = ${n}`,
        steps: [{ text: <>The two lines ask: how far from zero? {sg(a)} is {n} {n === 1 ? 'step' : 'steps'} away, so it is <V>{n}</V>.</>, pic: big ? <Axis e={{ lo: -5, hi: 5, a: 0 }} s={{}} /> : <Axis e={{ ...wide(a), a }} s={{ on: 1, hop: 1, d: 1 }} />, work: [nn(`|${mk(a)}| = ~${n}~`, 'is', true)] }] };
    }
    case 'cmp': {
      for (;;) {
        const a = r.int(0, 3) ? -r.int(1, 9) : r.int(0, 9), b = r.int(0, 2) ? -r.int(1, 9) : r.int(0, 9); if (a === b) continue;
        const less = r.int(0, 1) === 1, v = less ? Math.min(a, b) : Math.max(a, b), m = Math.max(a, b), l = Math.min(a, b);
        return { kind, ask: <><Hl>Which one is {less ? 'less' : 'greater'}: {sg(a)}, or {sg(b)}?</Hl></>, pic: <Axis e={{ ...wide(a, b), a, b }} s={{}} />, ans: { t: 'choice', v: sg(v), opts: [sg(a), sg(b)] }, answer: `${sg(l)} < ${sg(m)}`,
          steps: [{ text: <>On the line {sg(m)} is to the right of {sg(l)}, so {sg(m)} is greater. {less ? <>Less is <V>{sg(l)}</V>.</> : <>So it is <V>{sg(m)}</V>.</>}</>, pic: <Axis e={{ ...wide(a, b), a, b }} s={{ on: 1, bon: 1, more: 1 }} />, work: [nn(`${mk(m)} > ${mk(l)}`, 'greater', true)] }] };
      }
    }
    case 'order': {
      const set = new Set<number>(); while (set.size < 3) set.add(set.size === 2 && ![...set].some(v => v < 0) ? -r.int(1, 9) : r.int(-9, 6)); const ns = [...set], up = r.int(0, 2) > 0, right = [...ns].sort((x, y) => (up ? x - y : y - x)), t = (a: number[]): string => a.map(sg).join(', '), v = t(right), byDigit = [...ns].sort((x, y) => (Math.abs(x) - Math.abs(y)) * (up ? 1 : -1)), mid: [number, number, number] = [right[1], right[0], right[2]];
      return { kind, ask: <>{t(r.shuffle(ns))}. <Hl>Put them in order, from the {up ? 'least to the greatest' : 'greatest to the least'}.</Hl></>, pic: <Axis e={{ lo: -10, hi: 10, a: 0 }} s={{}} />, ans: { t: 'choice', v, opts: pickOf(r, v, [t([...right].reverse()), t(byDigit), t(mid), t([right[0], right[2], right[1]])]) }, answer: v,
        steps: [{ text: <>On the line, from the {up ? 'left to the right' : 'right to the left'}: <V>{v}</V>. Below zero a bigger digit means less.</>, pic: <Axis e={{ lo: -10, hi: 10, a: right[0], b: right[2], c: right[1] }} s={{ on: 1, bon: 1, con: 1 }} />, work: [nn(right.map(x => mk(x)).join(up ? ' < ' : ' > '), 'line', true)] }] };
    }
    case 'frac': {
      const d = r.pick(hard ? [2, 4, 4, 5] : [2, 4]), n = r.int(0, 2), k = d === 4 ? r.pick([1, 3]) : r.int(1, d - 1), a = -(n + k / d), v = sg(a), e = { lo: -4, hi: 4, a, parts: d };
      return { kind, ask: <>The step is cut into {d} equal parts. <Hl>Which number is the marble at?</Hl></>, pic: <Axis e={e} s={{ on: 1, cut: 1, q: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [sg(-(n + 1 - k / d)), sg(-(n + 1 + k / d)), sg(-a), sg(-(n + 1)), sg(-(n + 1 + (1 - k / d)))].filter(o => o !== v)) }, answer: `${v} = ${dec(a)}`,
        steps: [{ text: <>It lies to the left of {n ? `−${n}` : 'zero'}, and not yet at −{n + 1}. From there {k} {k === 1 ? 'part' : 'parts'} of {d} to the left: <V>{v}</V>.</>, pic: <Axis e={e} s={{ on: 1, cut: 1 }} />, work: [nn(`${mk(a)} = ${mk(a, dec(a))}`, 'left', true)] }] };
    }
    case 'apart': case 'sea': {
      const sea = kind === 'sea', two = sea || r.int(0, 2) > 0, b = -r.int(2, sea ? 20 : 9), a = two ? r.int(1, sea ? 20 : 9) : b + r.int(2, 6), same = a < 0, v = a - b;
      if (a === 0) return askNl(kind, r, lv);
      const pic = (on: boolean): ReactElement => (sea ? <Sea a={a} b={b} s={{ a: 1, b: 1, ...(on ? { da: 1, db: 1, sum: 1 } : {}) }} /> : <Axis e={{ ...wide(a, b), a, b }} s={{ on: 1, bon: 1, ...(on ? { sum: 1, ...(same ? {} : { d: 1, bd: 1 }) } : {}) }} />);
      return { kind, ask: sea ? <>A bird is {a} feet over the sea, and a fish {-b} feet under it. <Hl>How many feet are they apart?</Hl></> : <><Hl>How far apart are {sg(b)} and {sg(a)}?</Hl></>, pic: pic(false), ans: { t: 'num', v }, answer: same ? `${-b} − ${-a} = ${v}` : `${-b} + ${a} = ${v}`,
        steps: [{ text: same ? <>Both are on the same side of zero, {-b} and {-a} steps away. So take away: {-b} minus {-a} is <V>{v}</V>.</> : <>They are on two sides of zero, {-b} and {a} away. So put them together: {-b} plus {a} is <V>{v}</V>.</>, pic: pic(true), work: [nn(`|${mk(b)}| = ${-b}, |${mk(a)}| = ${Math.abs(a)}`, 'zero'), nn(same ? `${-b} − ${-a} = ^${v}^` : `${-b} + ${a} = ^${v}^`, 'is', true)] }] };
    }
    case 'absc': {
      for (;;) {
        const a = un(r, 1, 9), b = un(r, 1, 9), A = Math.abs(a), B = Math.abs(b); if (a === b || (A === B && r.int(0, 2))) continue; const v = A > B ? '>' : A < B ? '<' : '=';
        return { kind, ask: <><Hl>|{sg(a)}| ? |{sg(b)}|. Which sign belongs there?</Hl></>, pic: <Axis e={{ ...wide(a, b), a, b }} s={{ on: 1, bon: 1 }} />, ans: { t: 'choice', v, opts: ['<', '=', '>'] }, answer: `|${sg(a)}| ${v} |${sg(b)}|`,
          steps: [{ text: <>Only how far from zero counts: {sg(a)} is {A} away, and {sg(b)} is {B} away. So the sign is <V>{v}</V>.</>, pic: <Axis e={{ ...wide(a, b), a, b }} s={{ on: 1, bon: 1, ...(a * b < 0 ? { d: 1, bd: 1 } : {}) }} />, work: [nn(`|${mk(a)}| = ${A}, |${mk(b)}| = ${B}`, 'and'), nn(`${A} ^${v}^ ${B}`, 'sign', true)] }] };
      }
    }
    case 'debt': {
      const a = -r.int(2, 6), b = a - r.int(2, 4), who = r.shuffle([...NAMES]).slice(0, 2), first = r.int(0, 1) === 1, [x, y] = first ? [a, b] : [b, a], most = r.int(0, 1) === 1, worst = x < y ? who[0] : who[1], best = x < y ? who[1] : who[0], v = most ? worst : best;
      return { kind, ask: <>{who[0]} has {sg(x)} dollars, and {who[1]} has {sg(y)} dollars. A minus means that they owe it. <Hl>Who {most ? 'owes more' : 'has more money'}?</Hl></>, pic: <Axis e={{ lo: -10, hi: 10, a: 0 }} s={{}} />, ans: { t: 'choice', v, opts: [who[0], who[1], 'They are the same'] }, answer: v,
        steps: [{ text: <>{sg(b)} is farther to the left than {sg(a)}, so it is less money, and a bigger debt. It is <V>{v}</V>.</>, pic: <Axis e={{ lo: -10, hi: 10, a, b }} s={{ on: 1, bon: 1 }} />, work: [nn(`${mk(b)} < ${mk(a)}`, 'less'), nn(`|${mk(b)}| > |${mk(a)}|`, 'debt', true)] }] };
    }
    case 'both': {
      const n = r.int(2, 9), v = `−${n} and ${n}`;
      return { kind, ask: <><Hl>Which numbers have the absolute value {n}?</Hl></>, pic: <Axis e={{ ...wide(n), a: 0 }} s={{}} />, ans: { t: 'choice', v, opts: r.shuffle([v, `only ${n}`, `only −${n}`, `0 and ${n}`]) }, answer: `|−${n}| = |${n}| = ${n}`,
        steps: [{ text: <>Which ones are {n} steps from zero? One to the right, and one to the left: <V>{v}</V>.</>, pic: <Axis e={{ ...wide(n), a: -n, b: n }} s={{ on: 1, bon: 1, d: 1, bd: 1 }} />, work: [nn(`|[−${n}]| = |<${n}>| = ~${n}~`, 'left', true)] }] };
    }
    case 'walk': {
      const a = -r.int(2, 8), up = r.int(-a + 1, 14), v = a + up; if (v > 9) return askNl(kind, r, lv);
      return { kind, ask: <>In the morning it was {sg(a)} degrees. Then it got {up} degrees warmer. <Hl>How many degrees is it now?</Hl></>, pic: <Axis e={{ lo: -10, hi: 10, a }} s={{ on: 1 }} />, ans: { t: 'num', v }, answer: `${-a} to zero, ${v} more: ${v}`,
        steps: [{ text: <>Go to the right. First {-a} steps, up to zero. Then there are {up} minus {-a} left, that is {v}. So it is <V>{v}</V>.</>, pic: <Axis e={{ lo: -10, hi: 10, a, b: v }} s={{ on: 1, bon: 1, d: 1, bd: 1 }} />, work: [nn(`${mk(a)} → {0}: ${-a}`, 'zero'), nn(`${up} − ${-a} = <${v}>`, 'is', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), b = r.int(5, 9), a = r.int(1, 4), who = r.pick(NAMES), none = 'No mistake';
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`which is greater, −${a} or −${b}`, [`${b} > ${a}`, `so −${b} > −${a}`], 1, <>Line 1 is right. But below zero it is the other way around: −{b} is farther to the left.</>, `−${b} < −${a}`]
        : w === 1 ? [`the absolute value of −${b}`, [`−${b} is ${b} steps from zero`, `|−${b}| = −${b}`], 1, <>In line 2 there is a minus. But a distance is never below zero.</>, `|−${b}| = ${b}`]
          : w === 2 ? [`how far apart −${b} and ${a} are`, [`|−${b}| = ${b}, |${a}| = ${a}`, `${b} − ${a} = ${b - a}`], 1, <>They are on two sides of zero, so in line 2 the distances must be added.</>, `${b} + ${a} = ${a + b}`]
            : w === 3 ? [`the opposite of −${b}`, [`−${b} is left of zero`, `the opposite is −(−${b})`, `−(−${b}) = −${b}`], 2, <>In line 3 it did not move. The opposite lies on the other side of zero.</>, `−(−${b}) = ${b}`]
              : [`which is colder, −${a}° or −${b}°`, [`−${b} is left of −${a}`, `so −${b} < −${a}`, `−${b}° is colder`], -1, <>Farther to the left is less, and less is colder. Every line is right.</>, `−${b} < −${a}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const NL_LEVELS: { id: string; label: string; color: string; kinds: NlKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['read', 'write', 'opp', 'abs'], lv: 0, what: 'below zero, opposites, how far from zero' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['cmp', 'order', 'frac', 'abs', 'sea'], lv: 1, what: 'which is greater, in order, parts of a step' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['apart', 'twice', 'absc', 'frac', 'order', 'slip'], lv: 2, what: 'how far apart, absolute values, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['debt', 'both', 'walk', 'apart', 'absc', 'slip'], lv: 3, what: 'money owed, over zero, find the mistake' },
];
