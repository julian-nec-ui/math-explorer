"use client";

// (it. 1226) the questions of Angles (grade 7: 7.G.2, 7.G.5) for Show me, Try it and the test. Beginner: what kind, what is missing to 90° and to 180°, across. Medium: three
// parts of a straight line, all around a point, how two angles are called, what a pair makes. Advanced: an x in an angle, three sides, somebody's mistake. Pro: an x twice, a
// story in words, how long the third side can be
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { NlEl, nlRoom } from '../../operations/grade6/nlGeo';
import { CrossFig, RaysFig, SidesFig, closes, deg, type CrossLook, type OnCross, type OnRays, type RayLook, type SideLook, type Sides } from '../../operations/grade7/anGeo';
import { NAMES, V } from './bxModel';
import { nn } from './nlModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type AnKind = 'kind' | 'comp' | 'supp' | 'vert' | 'next' | 'three' | 'round' | 'name' | 'xsum' | 'xvert' | 'close' | 'xtwo' | 'times' | 'third' | 'slip';
const Hl = hlOf('bg-[#9fcfb4]/[0.18] shadow-[inset_0_-0.14em_0_rgba(159,207,180,0.8)]');
export const Rays = ({ e, s }: { e: OnRays; s: RayLook }): ReactElement => <RaysFig e={e} s={s} {...nlRoom()} />;
export const Cross = ({ e, s }: { e: OnCross; s: CrossLook }): ReactElement => <CrossFig e={e} s={s} {...nlRoom()} />;
export const Three = ({ e, s }: { e: Sides; s: SideLook }): ReactElement => <SidesFig e={e} s={s} {...nlRoom()} />;
const ALL: RayLook = { m1: 1, m2: 1, m3: 1, m4: 1, all: 1 };

export function makeAnQ(kind: AnKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1, fine = (lo: number, hi: number): number => (hard ? r.int(lo, hi) : r.int(Math.ceil(lo / 5), Math.floor(hi / 5)) * 5);
  switch (kind) {
    case 'kind': {
      const k = r.pick(['acute', 'acute', 'right', 'obtuse', 'obtuse', 'straight'] as const), a = k === 'acute' ? r.int(4, 17) * 5 : k === 'right' ? 90 : k === 'obtuse' ? r.int(20, 34) * 5 : 180;
      return { kind, ask: <>This angle is {deg(a)}. <Hl>What kind of angle is it?</Hl></>, pic: <Rays e={{ parts: [a] }} s={{ m1: 1 }} />, ans: { t: 'choice', v: k, opts: ['acute', 'right', 'obtuse', 'straight'] }, answer: k,
        steps: [{ text: <>{k === 'acute' ? <>{a} is less than 90, so it is smaller than a square corner.</> : k === 'right' ? <>90 degrees is a square corner.</> : k === 'obtuse' ? <>{a} is more than 90, and less than 180.</> : <>180 degrees: the two arms make one line.</>} So it is <V>{k}</V>.</>, pic: <Rays e={{ parts: [a] }} s={{ m1: 1, dial: 1 }} />, work: [nn(k === 'acute' ? `[${deg(a)}] < {90°}` : k === 'obtuse' ? `{90°} < [${deg(a)}] < {180°}` : `[${deg(a)}] = {${deg(a)}}`, 'is', true)] }] };
    }
    case 'comp': case 'supp': {
      const T = kind === 'comp' ? 90 : 180, a = fine(15, T - 15), v = T - a, e = { parts: [a, v], total: T as 90 | 180 }, bare = lv > 0 && r.int(0, 2) === 0;
      return { kind, ask: bare ? <>Two angles are {T === 90 ? 'complementary' : 'supplementary'}. One of them is {deg(a)}. <Hl>How many degrees is the other one?</Hl></> : <>An arm cuts a {T === 90 ? 'right angle' : 'straight line'} into two parts. One part is {deg(a)}. <Hl>How many degrees is the other one?</Hl></>, pic: <Rays e={{ ...e, t: [undefined, '?'] }} s={{ m1: 1, m2: 1 }} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: <>Together they make {T} degrees. So {T} minus {a} is <V>{v}</V>.</>, pic: <Rays e={e} s={ALL} />, work: [nn(`[${deg(a)}] + ? = {${deg(T)}}`, 'make'), nn(`${T} − ${a} = ^${v}^`, 'is', true)] }] };
    }
    case 'vert': case 'next': {
      const a = fine(25, 155), across = kind === 'vert'; if (Math.abs(a - 90) < 5) return makeAnQ(kind, r, lv);
      const v = across ? a : 180 - a, e: OnCross = { a, t: [undefined, across ? undefined : '?', across ? '?' : undefined] };
      return { kind, ask: <>Two straight lines cross. One angle is {deg(a)}. <Hl>How many degrees is the one {across ? 'across from it' : 'next to it'}?</Hl></>, pic: <Cross e={e} s={{ m1: 1, ...(across ? { m3: 1 } : { m2: 1 }) }} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: across ? <>Turn the first one half around: it fits. Angles across from each other are equal, so it is <V>{v}</V>.</> : <>Next to each other they make a straight line: 180 minus {a} is <V>{v}</V>.</>, pic: <Cross e={{ a }} s={across ? { m1: 1, spin: 1, m3: 1 } : { m1: 1, m2: 1, half: 1 }} />, work: [nn(across ? `[${deg(a)}] = ^${deg(a)}^` : `180 − ${a} = ^${v}^`, across ? 'equal' : 'is', true)] }] };
    }
    case 'three': case 'round': {
      const T = kind === 'three' ? 180 : 360, a = fine(T === 180 ? 30 : 60, T === 180 ? 80 : 130), b = fine(T === 180 ? 30 : 60, T === 180 ? 80 : 130), v = T - a - b; if (v < 30 || v > 175) return makeAnQ(kind, r, lv);
      const e = { parts: [a, b, v], total: T as 180 | 360 };
      return { kind, ask: <>{T === 180 ? 'Three angles lie on a straight line.' : 'Three angles go all the way around a point.'} Two of them are {deg(a)} and {deg(b)}. <Hl>How many degrees is the third one?</Hl></>, pic: <Rays e={{ ...e, t: [undefined, undefined, '?'] }} s={{ m1: 1, m2: 1, m3: 1 }} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: <>{T === 180 ? 'A straight line is 180 degrees.' : 'All the way around is 360 degrees.'} The two of them make {a + b}. So {T} minus {a + b} is <V>{v}</V>.</>, pic: <Rays e={e} s={ALL} />, work: [nn(`[${a}] + <${b}> = ${a + b}`, 'make'), nn(`${T} − ${a + b} = ^${v}^`, 'minus', true)] }] };
    }
    case 'name': {
      const w = r.int(0, 2), a = r.int(4, 14) * 5, T = w === 0 ? 90 : w === 1 ? 180 : r.pick([80, 100, 120, 160, 170, 200]), b = T - a; if (b < 10 || b > 170) return makeAnQ(kind, r, lv);
      const v = w === 0 ? 'complementary' : w === 1 ? 'supplementary' : 'neither of them', pic = (s: RayLook): ReactElement => <Rays e={{ parts: [a, b], ...(w < 2 ? { total: T as 90 | 180 } : {}) }} s={s} />;
      return { kind, ask: <>Two angles are {deg(a)} and {deg(b)}. <Hl>What are they together?</Hl></>, pic: T > 180 ? <Rays e={{ parts: [a] }} s={{ m1: 1 }} /> : pic({ m1: 1, m2: 1 }), ans: { t: 'choice', v, opts: ['complementary', 'supplementary', 'neither of them'] }, answer: v,
        steps: [{ text: <>{a} plus {b} is {T}. {w === 0 ? 'That is a right angle' : w === 1 ? 'That is a straight line' : 'That is not 90, and not 180'}, so they are <V>{v}</V>.</>, pic: T > 180 ? <Rays e={{ parts: [a] }} s={{ m1: 1 }} /> : pic(ALL), work: [nn(`[${a}] + <${b}> = ${w < 2 ? `{${T}}` : T}`, 'is', true)] }] };
    }
    case 'xsum': case 'xvert': case 'xtwo': {
      for (;;) {
        const T = kind === 'xvert' ? 0 : r.pick([90, 180]), k = r.int(2, hard ? 5 : 3), x = r.int(6, hard ? 38 : 20), p = r.int(1, 6) * (hard ? 3 : 5), m = k * x + p, two = kind === 'xtwo', j = two ? r.int(1, 3) : 0, o = T ? T - m : m, q = o - j * x; if (m < 25 || m > 150 || Math.abs(m - 90) < 6 || (T && (o < 22 || (two && (q < 2 || q > 60))))) continue;
        const L = `(${k}x + ${p})°`, M = two ? `(${j === 1 ? '' : j}x + ${q})°` : deg(o), s = k + j, w = p + q, pic = (t: boolean): ReactElement => (T ? <Rays e={{ parts: [m, o], total: T as 90 | 180, t: t ? undefined : [L, M] }} s={{ m1: 1, m2: 1, ...(t ? { all: 1 } : {}) }} /> : <Cross e={{ a: m, t: t ? undefined : [L, undefined, M] }} s={{ m1: 1, m3: 1 }} />);
        return { kind, ask: <>{T === 0 ? 'Two lines cross.' : T === 90 ? 'Two angles make a right angle.' : 'Two angles make a straight line.'} One is {k}x + {p} degrees, the one {T ? 'next to' : 'across from'} it is {two ? <>{j === 1 ? '' : j}x + {q}</> : o} degrees. <Hl>How big is x?</Hl></>, pic: pic(false), ans: { t: 'num', v: x }, answer: `x = ${x}`,
          steps: [{ text: T === 0 ? <>Across from each other they are equal: {k}x + {p} = {o}.</> : two ? <>Together they make {T}. All the x are {s}x, and {p} plus {q} is {w}: {s}x + {w} = {T}.</> : <>Together they make {T}: {k}x + {p} + {o} = {T}. So {k}x + {p} = {m}.</>, pic: pic(false), work: [nn(T === 0 ? `[${k}x + ${p}] = <${o}>` : two ? `[${s}x + ${w}] = {${T}}` : `[${k}x + ${p}] + <${o}> = {${T}}`, T === 0 ? 'equal' : 'make')] },
            { text: <>Take {two ? w : p} away: {two ? s : k}x = {(two ? s : k) * x}. So x is <V>{x}</V>.</>, pic: pic(true), work: [nn(`[${two ? s : k}x] = ${(two ? s : k) * x}`, 'away'), nn(`^x = ${x}^`, 'is', true)] }] };
      }
    }
    case 'close': {
      const a = r.int(5, 9), b = r.int(2, a), want = r.int(0, 2), c = want === 0 ? Math.max(1, a - b - r.int(0, 1)) : r.int(Math.max(1, a - b + 1), Math.min(a, a + b - 1)), e = { a, b, c }, ok = closes(e), [s, m, l] = [a, b, c].sort((x, y) => x - y), v = ok ? 'yes' : s + m === l ? 'no, they lie flat' : 'no, there is a gap';
      return { kind, ask: <>Three sticks are {a}, {b} and {c} inches long. <Hl>Do they make a triangle?</Hl></>, pic: <Three e={e} s={{ on: 1, two: 1, lab: 1 }} />, ans: { t: 'choice', v, opts: ['yes', 'no, they lie flat', 'no, there is a gap'] }, answer: v,
        steps: [{ text: <>The two shorter ones together: {s} plus {m} is {s + m}. That is {ok ? 'more than' : s + m === l ? 'just as long as' : 'less than'} the longest one, {l}. So: <V>{v}</V>.</>, pic: <Three e={e} s={{ on: 1, two: 1, lab: 1, swing: 1, ok: 1 }} />, work: [nn(`${s} + ${m} ^${ok ? '>' : s + m === l ? '=' : '<'}^ ${l}`, 'is', true)] }] };
    }
    case 'third': {
      const a = r.int(6, 9), b = r.int(3, a - 1), long = r.int(0, 1) === 1, v = long ? a + b - 1 : a - b + 1, e = { a, b, c: v };
      return { kind, ask: <>Two sides of a triangle are {a} and {b} inches long. The third one is a whole number of inches. <Hl>How long can it be at {long ? 'most' : 'least'}?</Hl></>, pic: <Three e={{ a, b, c: Math.max(a - b + 2, 4) }} s={{ on: 1, two: 1, lab: 1 }} />, ans: { t: 'num', v }, answer: `${v} inches`,
        steps: [{ text: long ? <>It must be shorter than the two others together: {a} plus {b} is {a + b}. So at most it is <V>{v}</V>.</> : <>With {b} it must be longer than {a}. {a} minus {b} is {a - b}, and that would lie flat. So at least it is <V>{v}</V>.</>, pic: <Three e={e} s={{ on: 1, two: 1, lab: 1, swing: 1, ok: 1 }} />, work: [nn(long ? `? < [${a}] + <${b}> = ${a + b}` : `? > [${a}] − <${b}> = ${a - b}`, 'is'), nn(`~${v}~`, long ? 'most' : 'least', true)] }] };
    }
    case 'times': {
      const T = r.pick([90, 180]), k = r.pick([2, 3, 4, 5].filter(z => T % (z + 1) === 0)), x = T / (k + 1), big = r.int(0, 1) === 1, v = big ? k * x : x;
      return { kind, ask: <>Two angles are {T === 90 ? 'complementary' : 'supplementary'}. One is {k} times as big as the other one. <Hl>How many degrees is the {big ? 'bigger' : 'smaller'} one?</Hl></>, pic: <Rays e={{ parts: [x, k * x], total: T as 90 | 180, t: ['x', `${k}x`] }} s={{ m1: 1, m2: 1 }} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: <>The smaller one is x, the bigger one {k}x. Together they are {k + 1}x, and that is {T}.</>, pic: <Rays e={{ parts: [x, k * x], total: T as 90 | 180, t: ['x', `${k}x`] }} s={ALL} />, work: [nn(`[x] + <${k}x> = {${T}}`, 'Together')] }, { text: <>{T} shared by {k + 1} is {x}. {big ? <>And {k} times {x} is <V>{v}</V>.</> : <>So the smaller one is <V>{v}</V>.</>}</>, pic: <Rays e={{ parts: [x, k * x], total: T as 90 | 180 }} s={ALL} />, work: [nn(`x = ${T} ÷ ${k + 1} = ${x}`, 'shared', !big), ...(big ? [nn(`${k} · ${x} = ^${v}^`, 'times', true)] : [])] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), a = r.int(4, 13) * 5, k = r.int(2, 4), x = r.int(3, 7) * 5, p = r.int(1, 3) * 5, who = r.pick(NAMES), none = 'No mistake', o = 180 - k * x - p, c = r.int(5, 8), b = r.int(1, 2), d = r.int(1, 2);
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the angle complementary to ${deg(a)}`, ['together: 180°', `180 − ${a} = ${180 - a}`], 0, <>Complementary angles make a right angle. So in line 1 it must be 90.</>, `90 − ${a} = ${90 - a}`]
        : w === 1 ? [`the angle across from ${deg(a)}`, ['two lines cross', `180 − ${a} = ${180 - a}`], 1, <>Line 2 is the angle next to it. Across from each other they are equal.</>, deg(a)]
          : w === 2 ? [`x, when ${k}x + ${p} and ${o} make a straight line`, [`${k}x + ${p} + ${o} = 180`, `${k}x + ${p + o} = 180`, `${k}x = ${180 + p + o}`], 2, <>In line 3 it must be taken away, and not added.</>, `${k}x = ${k * x}, x = ${x}`]
            : w === 3 ? [`if ${c}, ${b} and ${d} can be a triangle’s sides`, [`${c} + ${b} = ${c + b}`, `${c + b} > ${d}, so yes`], 1, <>Line 2 looks at the wrong sides. The two shorter ones must be longer than the longest one.</>, `${b} + ${d} < ${c}: no`]
              : [`the angle supplementary to ${deg(a)}`, ['together: 180°', `180 − ${a} = ${180 - a}`], -1, <>Supplementary angles make a straight line. Every line is right.</>, deg(180 - a)];
      if (w === 2 && o < 20) return makeAnQ(kind, r, lv);
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const AN_LEVELS: { id: string; label: string; color: string; kinds: AnKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['kind', 'comp', 'supp', 'vert'], lv: 0, what: 'what kind it is, to 90° and to 180°, across' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['next', 'three', 'round', 'name', 'comp'], lv: 1, what: 'three on a line, around a point, their names' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['xsum', 'xvert', 'close', 'three', 'slip'], lv: 2, what: 'an x in an angle, three sides, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['xtwo', 'times', 'third', 'xvert', 'slip'], lv: 3, what: 'an x in both angles, the third side, find the mistake' },
];
