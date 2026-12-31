"use client";

// (it. 1227) the questions of Parallel Lines (grade 8: 8.G.5) for Show me, Try it and the test. Beginner: the same place, the Z, the third angle of a triangle. Medium: on the
// same side, how many of the eight, the angle outside, can these be a triangle's angles. Advanced: back from outside, an x at two parallels, similar or not, somebody's
// mistake. Pro: an x in a triangle, are the lines parallel, two steps
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { NlEl, nlRoom } from '../../operations/grade6/nlGeo';
import { ParaFig, SameFig, TriFig, deg, type OnPara, type OnTri, type Pair, type ParaLook, type SameLook, type TriLook } from '../../operations/grade7/anGeo';
import { NAMES, V } from './bxModel';
import { nn } from './nlModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type PaKind = 'corr' | 'alt' | 'side' | 'count' | 'tri' | 'right' | 'ext' | 'back' | 'can' | 'xpara' | 'same' | 'xtri' | 'par' | 'deep' | 'slip';
const Hl = hlOf('bg-[#9db9e6]/[0.18] shadow-[inset_0_-0.14em_0_rgba(157,185,230,0.8)]');
export const Para = ({ e, s }: { e: OnPara; s: ParaLook }): ReactElement => <ParaFig e={e} s={s} {...nlRoom()} />;
export const Tri3 = ({ e, s }: { e: OnTri; s: TriLook }): ReactElement => <TriFig e={e} s={s} {...nlRoom()} />;
export const Same2 = ({ e, s }: { e: Pair; s: SameLook }): ReactElement => <SameFig e={e} s={s} {...nlRoom()} />;
const ABC: TriLook = { a: 1, b: 1, c: 1 };

export function makePaQ(kind: PaKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1, fine = (lo: number, hi: number): number => (hard ? r.int(lo, hi) : r.int(Math.ceil(lo / 5), Math.floor(hi / 5)) * 5), slant = (): number => { for (;;) { const a = fine(45, 135); if (Math.abs(a - 90) > 8) return a; } };
  /** a triangle that is not too thin */
  const three = (): [number, number, number] => { for (;;) { const A = fine(30, 80), B = fine(30, 80), C = 180 - A - B; if (C >= 30 && C <= 110) return [A, B, C]; } };
  switch (kind) {
    case 'corr': case 'alt': case 'side': {
      const a = slant(), v = kind === 'side' ? 180 - a : a, low = kind === 'side' ? 6 : 5, up = kind === 'corr' ? 1 : 3, known = a, e: OnPara = { a, t: { [low]: '?' } }, s = { [`m${up}`]: 1, [`m${low}`]: 1 } as ParaLook;
      return { kind, ask: <>The two lines are parallel. The upper angle is {deg(known)}. <Hl>How many degrees is the lower one?</Hl></>, pic: <Para e={e} s={s} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: kind === 'corr' ? <>Slide the upper one down the line: it fits. In the same place they are equal, so it is <V>{v}</V>.</> : kind === 'alt' ? <>They are the two corners of a Z, between the parallels. So they are equal: <V>{v}</V>.</> : <>Both lie between the parallels, on the same side. Together they make 180: 180 minus {a} is <V>{v}</V>.</>, pic: <Para e={{ a }} s={{ ...s, ...(kind === 'corr' ? { slide: 1 } : kind === 'alt' ? { zig: 1 } : {}) }} />, work: [nn(kind === 'side' ? `180 − ${a} = ^${v}^` : `[${deg(a)}] = ^${deg(a)}^`, kind === 'side' ? 'is' : 'equal', true)] }] };
    }
    case 'count': {
      const a = slant(), other = r.int(0, 1) === 1, b = 180 - a, v = other ? b : a, ask2 = r.int(0, 1) === 1;
      if (ask2) return { kind, ask: <>The lines are parallel, and one angle is {deg(a)}. <Hl>How many of the eight angles are {deg(v)}?</Hl></>, pic: <Para e={{ a }} s={{ m1: 1 }} />, ans: { t: 'num', v: 4 }, answer: '4',
        steps: [{ text: <>At each crossing two are {a}, and two are {b}. There are two crossings, so it is 2 times 2: <V>4</V>.</>, pic: <Para e={{ a }} s={{ m1: 1, m2: 1, m3: 1, m4: 1, m5: 1, m6: 1, m7: 1, m8: 1 }} />, work: [nn('2 · 2 = ^4^', 'times', true)] }] };
      const i = r.pick([6, 7, 8]), w = i % 2 ? a : b;
      return { kind, ask: <>The lines are parallel. One angle is {deg(a)}. <Hl>How many degrees is the one with the question mark?</Hl></>, pic: <Para e={{ a, t: { [i]: '?' } }} s={{ m1: 1, [`m${i}`]: 1 }} />, ans: { t: 'num', v: w }, answer: deg(w),
        steps: [{ text: i === 7 ? <>First slide {a} down to the lower line. Across from it the angle is equal: <V>{w}</V>.</> : <>First slide {a} down to the lower line. Next to it, it is 180 minus {a}, that is <V>{w}</V>.</>, pic: <Para e={{ a }} s={{ m1: 1, m5: 1, [`m${i}`]: 1, slide: 1 }} />, work: [nn(i === 7 ? `[${deg(a)}] = ^${deg(a)}^` : `180 − ${a} = ^${w}^`, i === 7 ? 'equal' : 'minus', true)] }] };
    }
    case 'tri': case 'right': {
      const rt = kind === 'right', [A0, B0] = three(), A = rt ? fine(25, 65) : A0, B = rt ? 90 : B0, C = 180 - A - B, i = rt ? 2 : r.int(0, 2), vs = [A, B, C], v = vs[i], [p, q] = vs.filter((_, k) => k !== i), t = vs.map((x, k) => (k === i ? '?' : deg(x)));
      return { kind, ask: rt ? <>A triangle has a right angle, and another angle of {deg(A)}. <Hl>How many degrees is the third one?</Hl></> : <>Two angles of a triangle are {deg(p)} and {deg(q)}. <Hl>How many degrees is the third one?</Hl></>, pic: <Tri3 e={{ A, B, t }} s={ABC} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: rt ? <>All three make 180 degrees. The right angle is 90, so {A} and the third one make 90. 90 minus {A} is <V>{v}</V>.</> : <>All three make 180 degrees. {p} plus {q} is {p + q}, and 180 minus {p + q} is <V>{v}</V>.</>, pic: <Tri3 e={{ A, B }} s={{ ...ABC, par: 1, fly: 1, all: 1 }} />, work: rt ? [nn(`90 − ${A} = ^${v}^`, 'minus', true)] : [nn(`${p} + ${q} = ${p + q}`, 'plus'), nn(`180 − ${p + q} = ^${v}^`, 'minus', true)] }] };
    }
    case 'ext': case 'back': {
      const [A, B, C] = three(), out = 180 - B, back = kind === 'back', v = back ? C : out, e: OnTri = { A, B, t: back ? [undefined, undefined, '?', undefined] : [undefined, undefined, undefined, '?'] };
      return { kind, ask: back ? <>The angle outside a triangle is {deg(out)}. One of the two far angles is {deg(A)}. <Hl>How many degrees is the other far one?</Hl></> : <>One side of a triangle goes on. The two far angles are {deg(A)} and {deg(C)}. <Hl>How many degrees is the angle outside?</Hl></>, pic: <Tri3 e={e} s={{ a: 1, c: 1, ext: 1, x1: 1 }} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: back ? <>The two far angles together are as big as the one outside, {out}. So {out} minus {A} is <V>{v}</V>.</> : <>The two far angles fill the one outside. So we add them: {A} plus {C} is <V>{v}</V>.</>, pic: <Tri3 e={{ A, B }} s={back ? { a: 1, c: 1, ext: 1, x1: 1 } : { a: 1, c: 1, ext: 1, x1: 1, par2: 1, fly2: 1 }} />, work: [nn(back ? `${out} − ${A} = ^${v}^` : `[${A}] + ~${C}~ = ^${v}^`, 'is', true)] }] };
    }
    case 'can': {
      const [A, B, C] = three(), ok = r.int(0, 1) === 1, D = ok ? C : C + r.pick([-10, 10, 5, 20]), S = A + B + D, v = ok ? 'yes' : S > 180 ? 'no, too much' : 'no, too little';
      return { kind, ask: <><Hl>Can {deg(A)}, {deg(B)} and {deg(D)} be the angles of a triangle?</Hl></>, pic: <Tri3 e={{ A, B, t: ['?', '?', '?'] }} s={ABC} />, ans: { t: 'choice', v, opts: ['yes', 'no, too much', 'no, too little'] }, answer: v,
        steps: [{ text: <>Put them together: {A} plus {B} plus {D} is {S}. {ok ? 'That is just right' : 'It must be 180'}. So: <V>{v}</V>.</>, pic: <Tri3 e={{ A, B, t: [deg(A), deg(B), deg(D)] }} s={ABC} />, work: [nn(`${A} + ${B} + ${D} = ${ok ? `^${S}^` : S}`, 'is', true)] }] };
    }
    case 'xpara': {
      for (;;) {
        const k = r.int(2, 5), x = r.int(8, 38), p = r.int(1, 8) * 3, a = k * x + p, z = r.int(0, 2), o = z === 2 ? 180 - a : a; if (a < 45 || a > 135 || Math.abs(a - 90) < 8) continue;
        const up = z === 0 ? 1 : 3, low = z === 2 ? 6 : 5, L = `(${k}x + ${p})°`, e: OnPara = { a, t: { [up]: L, [low]: deg(o) } }, s = { [`m${up}`]: 1, [`m${low}`]: 1 } as ParaLook;
        return { kind, ask: <>The lines are parallel. One angle is {k}x + {p} degrees, the other one is {deg(o)}. <Hl>How big is x?</Hl></>, pic: <Para e={e} s={s} />, ans: { t: 'num', v: x }, answer: `x = ${x}`,
          steps: [{ text: z === 0 ? <>They are in the same place, so they are equal: {k}x + {p} = {o}.</> : z === 1 ? <>They are the corners of a Z, so they are equal: {k}x + {p} = {o}.</> : <>They are on the same side, so together they make 180: {k}x + {p} = {a}.</>, pic: <Para e={e} s={{ ...s, ...(z === 1 ? { zig: 1 } : z === 0 ? { slide: 1 } : {}) }} />, work: [nn(z === 2 ? `[${k}x + ${p}] + <${o}> = {180}` : `[${k}x + ${p}] = ${o}`, z === 2 ? 'make' : 'equal')] },
            { text: <>Take {p} away: {k}x = {k * x}. So x is <V>{x}</V>.</>, pic: <Para e={{ a }} s={s} />, work: [nn(`[${k}x] = ${k * x}`, 'away'), nn(`^x = ${x}^`, 'is', true)] }] };
      }
    }
    case 'same': {
      for (;;) {
        const [A, B, C] = three(), ok = r.int(0, 1) === 1, sh = ok ? 0 : r.pick([-10, 10, 15]), C2 = C - sh, B2 = B + sh; if (Math.min(A, B, C, B2, C2) < 40 || Math.max(B2, C, C2) > 85 || (!ok && (C2 === B || B2 === C || C2 === A || B2 === A))) continue;
        const e: Pair = { A, B, k: 2, B2, t: [undefined, undefined, '?'], t2: [undefined, '?', undefined] }, s: SameLook = { a: 1, b: 1, a2: 1, c2: 1 }, v = ok ? 'yes, similar' : 'no';
        return { kind, ask: <>One triangle has the angles {deg(A)} and {deg(B)}, another one {deg(A)} and {deg(C2)}. <Hl>Do they have the same shape?</Hl></>, pic: <Same2 e={e} s={s} />, ans: { t: 'choice', v, opts: ['yes, similar', 'no'] }, answer: v,
          steps: [{ text: <>The third angle of the first one: 180 minus {A} minus {B} is {C}. The other one has {C2} there. So: <V>{v}</V>.</>, pic: <Same2 e={{ A, B, k: 2, B2 }} s={{ a: 1, b: 1, c: 1, a2: 1, b2: 1, c2: 1, ...(ok ? { over: 1, grow: 1 } : {}) }} />, work: [nn(`180 − ${A} − ${B} = ~${C}~`, 'is'), nn(ok ? `~${C}~ = ~${C2}~` : `~${C}~ ≠ ~${C2}~`, 'there', true)] }] };
      }
    }
    case 'xtri': {
      for (;;) {
        const i = r.int(1, 3), j = r.int(1, 4), k = r.int(1, 5), s = i + j + k, p = r.pick([0, 0, 6, 12, 18, 30]); if ((180 - p) % s) continue; const x = (180 - p) / s, A = i * x, B = j * x, C = k * x + p; if (A < 28 || B < 28 || C < 28 || A > 88 || B > 88 || C > 115) continue;
        const nx = (n: number): string => `${n === 1 ? '' : n}x`, t = [`${nx(i)}°`, `${nx(j)}°`, p ? `(${nx(k)} + ${p})°` : `${nx(k)}°`];
        return { kind, ask: <>The angles of a triangle are {nx(i)}, {nx(j)} and {nx(k)}{p ? ` + ${p}` : ''} degrees. <Hl>How big is x?</Hl></>, pic: <Tri3 e={{ A, B, t }} s={ABC} />, ans: { t: 'num', v: x }, answer: `x = ${x}`,
          steps: [{ text: <>Together they make 180, and all the x are {s}x. So {s}x{p ? ` + ${p}` : ''} = 180.</>, pic: <Tri3 e={{ A, B, t }} s={ABC} />, work: [nn(`[${s}x${p ? ` + ${p}` : ''}] = {180}`, 'So')] }, { text: <>{p ? <>Take {p} away: {s}x = {180 - p}. </> : null}Share it by {s}: x is <V>{x}</V>.</>, pic: <Tri3 e={{ A, B }} s={ABC} />, work: [nn(`x = ${180 - p} ÷ ${s} = ^${x}^`, 'is', true)] }] };
      }
    }
    case 'par': {
      const a = slant(), ok = r.int(0, 1) === 1, d = ok ? 0 : r.pick([4, 5, 6]) * (a > 90 ? -1 : 1), z = r.int(0, 1), v = ok ? 'yes' : 'no', e: OnPara = { a, lean: d, t: { 5: deg(a - d) } }, s = (z ? { m3: 1, m5: 1 } : { m1: 1, m5: 1 }) as ParaLook;
      return { kind, ask: <>A line goes across two others. The angles are {deg(a)} above, and {deg(a - d)} below. <Hl>Are the two lines parallel?</Hl></>, pic: <Para e={e} s={s} />, ans: { t: 'choice', v, opts: ['yes', 'no'] }, answer: v,
        steps: [{ text: <>{z ? 'They are the corners of a Z.' : 'They are in the same place at both crossings.'} With parallel lines they must be equal, and they are {ok ? 'equal' : 'not'}. So: <V>{v}</V>.</>, pic: <Para e={e} s={{ ...s, ...(z ? { zig: 1 } : {}) }} />, work: [nn(ok ? `[${deg(a)}] = [${deg(a)}]` : `[${deg(a)}] ≠ [${deg(a - d)}]`, 'must', true)] }] };
    }
    case 'deep': {
      const [A, B, C] = three(), out = 180 - A, v = C;
      return { kind, ask: <>In a triangle, one angle is {deg(B)}. Next to another one, outside, there are {deg(out)}. <Hl>How many degrees is the third angle of the triangle?</Hl></>, pic: <Tri3 e={{ A: B, B: A, t: [undefined, undefined, '?', undefined] }} s={{ a: 1, c: 1, ext: 1, x1: 1 }} />, ans: { t: 'num', v }, answer: deg(v),
        steps: [{ text: <>Inside, next to {out}, there are 180 minus {out}, that is {A}.</>, pic: <Tri3 e={{ A: B, B: A, t: [undefined, undefined, '?', undefined] }} s={{ a: 1, b: 1, c: 1, ext: 1, x1: 1 }} />, work: [nn(`180 − ${out} = <${A}>`, 'is')] }, { text: <>Now the three of them: 180 minus {A} minus {B} is <V>{v}</V>.</>, pic: <Tri3 e={{ A: B, B: A }} s={{ a: 1, b: 1, c: 1, ext: 1 }} />, work: [nn(`180 − ${A} − ${B} = ^${v}^`, 'is', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), a = r.int(10, 16) * 5, who = r.pick(NAMES), none = 'No mistake', [A, B, C] = three();
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the third angle beside ${deg(A)} and ${deg(B)}`, [`${A} + ${B} = ${A + B}`, `360 − ${A + B} = ${360 - A - B}`], 1, <>In line 2 it must be 180: a triangle’s angles make a straight line together.</>, `180 − ${A + B} = ${C}`]
        : w === 1 ? [`the other corner of a Z with ${deg(a)}`, ['the lines are parallel', `180 − ${a} = ${180 - a}`], 1, <>In line 2 something is taken away. But the two corners of a Z are equal.</>, deg(a)]
          : w === 2 ? [`the angle outside, with ${deg(A)} and ${deg(C)} far away`, ['the far angles fill it', `180 − ${A} − ${C} = ${B}`], 1, <>Line 2 is the angle inside, next to it. Outside, the two far angles are added.</>, `${A} + ${C} = ${A + C}`]
            : w === 3 ? [`if two triangles are similar`, [`first: ${deg(A)}, ${deg(B)}`, `second: ${deg(A)}, ${deg(C)}`, `${B} is not ${C}, so no`], 2, <>Line 3 forgets the third angle. It is {C} in the first one, and {B} in the second one. So all three are equal.</>, 'yes, similar']
              : [`the third angle beside ${deg(A)} and ${deg(B)}`, [`${A} + ${B} = ${A + B}`, `180 − ${A + B} = ${C}`], -1, <>Together all three make 180. Every line is right.</>, deg(C)];
      if (w === 3 && (B === C || A === B || A === C)) return makePaQ(kind, r, lv);
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {w === 3 ? 'out ' : ''}{task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const PA_LEVELS: { id: string; label: string; color: string; kinds: PaKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['corr', 'alt', 'tri', 'right'], lv: 0, what: 'the same place, the Z, the third angle' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['side', 'count', 'ext', 'can', 'tri'], lv: 1, what: 'the same side, all eight, the angle outside' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['back', 'xpara', 'same', 'count', 'slip'], lv: 2, what: 'an x at two parallels, the same shape, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['xtri', 'par', 'deep', 'xpara', 'slip'], lv: 3, what: 'an x in a triangle, parallel or not, find the mistake' },
];
