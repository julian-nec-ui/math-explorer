"use client";

// (it. 1228) the questions of Scale Drawings (grade 7: 7.G.1) for Show me, Try it and the test. Beginner: from the drawing to the real thing and back, a map, the factor. Medium:
// find the scale, bigger or smaller, the way back on a map, a missing side. Advanced: what the area does, the area of a real room, another scale, somebody's mistake. Pro:
// around a real garden, half inches, the factor from two areas, a model
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { NlEl, nlRoom } from '../../operations/grade6/nlGeo';
import { BarsFig, MapFig, RectsFig, type BarsLook, type MapLook, type OnBars, type OnMap, type OnRects, type RectLook } from '../../operations/grade7/sdGeo';
import { NAMES, V } from './bxModel';
import { nn } from './nlModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type SdKind = 'real' | 'paper' | 'map' | 'factor' | 'scale' | 'way' | 'mapback' | 'miss' | 'area' | 'room' | 'again' | 'around' | 'half' | 'root' | 'model' | 'slip';
const Hl = hlOf('bg-[#d6c38f]/[0.16] shadow-[inset_0_-0.14em_0_rgba(214,195,143,0.8)]');
export const Rects = ({ e, s }: { e: OnRects; s: RectLook }): ReactElement => <RectsFig e={e} s={s} {...nlRoom()} />;
export const Map2 = ({ e, s }: { e: OnMap; s: MapLook }): ReactElement => <MapFig e={e} s={s} {...nlRoom()} />;
export const Bars = ({ e, s }: { e: OnBars; s: BarsLook }): ReactElement => <BarsFig e={e} s={s} {...nlRoom()} />;
const ALL: RectLook = { on: 1, la: 1, grow: 1, LA: 1 }, TOWNS = [['Oak Hill', 'Lakeside'], ['Milltown', 'Redwood'], ['Bay City', 'Pine Lake']] as const;

export function makeSdQ(kind: SdKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1, thing = r.pick(['room', 'garden', 'hall']);
  switch (kind) {
    case 'real': case 'paper': {
      const a = r.int(3, 6), b = r.int(2, Math.min(a - 1, 4)), s = r.pick(hard ? [6, 7, 8, 9, 12] : [2, 3, 4, 5, 10]), long = r.int(0, 1) === 1, n = long ? a : b, back = kind === 'paper', v = back ? n : n * s, word = long ? 'long' : 'wide', e: OnRects = { a, b, k: 1.9, room: thing === 'room', t: { a: `${a} in`, b: `${b} in`, A: `${a * s} ft`, B: `${b * s} ft`, bar: `1 in = ${s} ft` } }, q: OnRects = { ...e, t: { ...e.t, [back ? (long ? 'a' : 'b') : long ? 'A' : 'B']: '?' } };
      return { kind, ask: back ? <>A real {thing} is {n * s} feet {word}. In a drawing, 1 inch is {s} feet. <Hl>How many inches {word} is it in the drawing?</Hl></> : <>In a drawing, 1 inch is {s} feet. A {thing} is {n} inches {word} there. <Hl>How many feet {word} is it really?</Hl></>, pic: <Rects e={q} s={{ ...ALL, bar: 1 }} />, ans: { t: 'num', v }, answer: back ? `${v} in` : `${v} ft`,
        steps: [{ text: back ? <>Each inch holds {s} feet. So {n * s} divided by {s} is <V>{v}</V>.</> : <>Each inch is {s} feet. So {n} times {s} is <V>{v}</V>.</>, pic: <Rects e={e} s={{ ...ALL, bar: 1 }} />, work: [nn(back ? `<${n * s}> ÷ {${s}} = [${n}]` : `[${n}] · {${s}} = <${v}>`, 'is', true)] }] };
    }
    case 'map': case 'mapback': case 'half': {
      const [from, to] = r.pick(TOWNS), half = kind === 'half', back = kind === 'mapback', n = half ? r.int(1, 5) + 0.5 : r.int(2, 6), s = half ? r.pick([4, 6, 10, 20, 30]) : r.pick([5, 10, 15, 20, 25, 50]), v = back ? n : n * s, e: OnMap = { n, most: 6, from, to, t: { len: `${n} in`, bar: `1 in = ${s} miles`, all: `${n * s} miles` } }, q: OnMap = { ...e, t: { ...e.t, ...(back ? { len: '?' } : { all: '?' }) } };
      return { kind, ask: back ? <>From {from} to {to} it is {n * s} miles. On a map, 1 inch is {s} miles. <Hl>How many inches is it on the map?</Hl></> : <>On a map, {from} and {to} are {n} inches apart. 1 inch is {s} miles. <Hl>How many miles is it really?</Hl></>, pic: <Map2 e={q} s={{ on: 1, len: 1, bar: 1, all: 1 }} />, ans: { t: 'num', v }, answer: back ? `${n} in` : `${v} miles`,
        steps: [{ text: back ? <>How many times does {s} go into {n * s}? {n * s} divided by {s} is <V>{v}</V>.</> : half ? <>{Math.floor(n)} inches are {Math.floor(n) * s} miles, and half an inch is {s / 2}. Together that is <V>{v}</V>.</> : <>Each inch is {s} miles. So {n} times {s} is <V>{v}</V>.</>, pic: <Map2 e={e} s={{ on: 1, len: 1, bar: 1, step: 1, all: 1 }} />, work: [nn(back ? `<${n * s}> ÷ {${s}} = [${n}]` : `[${n}] · {${s}} = <${v}>`, 'is', true)] }] };
    }
    case 'factor': case 'miss': {
      const k = r.int(2, 3), a = r.int(2, k === 3 ? 3 : 4), b = r.int(1, a - 1) || 1, miss = kind === 'miss', v = miss ? b * k : k, e: OnRects = { a, b, k, same: true, t: { a: `${a}`, b: `${b}`, A: `${a * k}`, B: `${b * k}` } }, q: OnRects = { ...e, t: { ...e.t, B: '?' } };
      return { kind, ask: miss ? <>The two rectangles have the same shape. The small one is {a} by {b}, and the long side of the big one is {a * k}. <Hl>How long is its short side?</Hl></> : <>A rectangle is {a} by {b}. A bigger one of the same shape is {a * k} by {b * k}. <Hl>What is the scale factor?</Hl></>, pic: <Rects e={miss ? q : e} s={ALL} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: miss ? <>The long side: {a * k} divided by {a} is {k}. So the short one is {k} times {b}, and that is <V>{v}</V>.</> : <>How many times as long is it? {a * k} divided by {a} is <V>{k}</V>. The short sides say the same.</>, pic: <Rects e={e} s={ALL} />, work: miss ? [nn(`<${a * k}> ÷ [${a}] = {${k}}`, 'divided'), nn(`[${b}] · {${k}} = <${v}>`, 'short', true)] : [nn(`<${a * k}> ÷ [${a}] = {${k}}`, 'is', true), nn(`<${b * k}> ÷ [${b}] = {${k}}`, 'short')] }] };
    }
    case 'scale': {
      const n = r.int(2, 6), s = r.int(2, 9), b = r.int(1, n - 1), e: OnRects = { a: n, b, k: 1.9, t: { a: `${n} in`, b: `${b} in`, A: `${n * s} ft`, B: `${b * s} ft`, bar: `1 in = ${s} ft` } };
      return { kind, ask: <>In a drawing a wall is {n} inches long. Really it is {n * s} feet. <Hl>How many feet is 1 inch?</Hl></>, pic: <Rects e={{ ...e, t: { ...e.t, bar: '1 in = ? ft' } }} s={{ ...ALL, bar: 1 }} />, ans: { t: 'num', v: s }, answer: `1 in = ${s} ft`,
        steps: [{ text: <>{n} inches hold {n * s} feet. Share it: {n * s} divided by {n} is <V>{s}</V>.</>, pic: <Rects e={e} s={{ ...ALL, bar: 1 }} />, work: [nn(`<${n * s}> ÷ [${n}] = {${s}}`, 'is', true)] }] };
    }
    case 'way': {
      const w = r.int(0, 2), k = w === 0 ? r.pick(['2', '3', '1.5', '2.5']) : w === 1 ? r.pick(['0.5', '0.75', '0.2', '0.9']) : '1', v = ['bigger', 'smaller', 'the same size'][w];
      return { kind, ask: <>We draw a figure again, with the scale factor {k}. <Hl>How will the new one be?</Hl></>, pic: <Rects e={{ a: 2, b: 1, k: 1, most: 2.5, same: true, t: { a: '2', b: '1', A: '?', B: '?' } }} s={{ on: 1, la: 1 }} />, ans: { t: 'choice', v, opts: ['bigger', 'smaller', 'the same size'] }, answer: v,
        steps: [{ text: w === 2 ? <>Times 1 changes nothing. So it is <V>{v}</V>.</> : <>{k} is {w ? 'less' : 'more'} than 1. So every side gets {w ? 'shorter' : 'longer'}, and the figure is <V>{v}</V>.</>, pic: <Rects e={{ a: 2, b: 1, k: Number(k), most: 3, same: true, t: { a: '2', b: '1', A: `${2 * Number(k)}`, B: k } }} s={ALL} />, work: [nn(`{${k}} ${w === 0 ? '>' : w === 1 ? '<' : '='} 1`, w === 2 ? 'Times' : 'than', true)] }] };
    }
    case 'area': case 'root': {
      const k = r.int(2, hard && lv > 2 ? 6 : 5), back = kind === 'root', v = back ? k : k * k, small = k < 4, e: OnRects = { a: 2, b: 1, k: small ? k : 3, same: true, t: { a: '', b: '', A: small ? `${k} times` : `${k} times`, B: '' } };
      return { kind, ask: back ? <>A figure is drawn bigger. Its area is {k * k} times as big as before. <Hl>What is the scale factor?</Hl></> : <>A figure is drawn bigger, with the scale factor {k}. <Hl>How many times as big is its area?</Hl></>, pic: <Rects e={{ ...e, t: { ...e.t, A: back ? '? times' : `${k} times` } }} s={ALL} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: back ? <>The area grows by the factor times itself. {k} times {k} is {k * k}. So the factor is <V>{k}</V>.</> : <>{k} next to each other, and {k} on top of each other: {k} times {k} is <V>{v}</V>.</>, pic: <Rects e={e} s={{ ...ALL, tiles: small ? 1 : 0 }} />, work: [nn(back ? `? · ? = ~${k * k}~, so {${k}}` : `{${k}} · {${k}} = ~${v}~`, 'is', true)] }] };
    }
    case 'room': case 'around': {
      const a = r.int(3, 5), b = r.int(2, a - 1), s = r.int(2, 5), ar = kind === 'room', A = a * s, B = b * s, v = ar ? A * B : 2 * (A + B), e: OnRects = { a, b, k: 1.9, room: ar, t: { a: `${a} in`, b: `${b} in`, A: `${A} ft`, B: `${B} ft`, bar: `1 in = ${s} ft` } };
      return { kind, ask: ar ? <>On a plan a room is {a} by {b} inches, and 1 inch is {s} feet. <Hl>How many square feet is the real room?</Hl></> : <>On a plan a garden is {a} by {b} inches, and 1 inch is {s} feet. <Hl>How many feet of fence go around the real one?</Hl></>, pic: <Rects e={{ ...e, t: { ...e.t, A: '?', B: '?' } }} s={{ ...ALL, bar: 1 }} />, ans: { t: 'num', v }, answer: `${v} ${ar ? 'square feet' : 'feet'}`,
        steps: [{ text: <>First the real sides: {a} times {s} is {A}, and {b} times {s} is {B} feet.</>, pic: <Rects e={e} s={{ ...ALL, bar: 1 }} />, work: [nn(`[${a}] · {${s}} = <${A}>`, 'is'), nn(`[${b}] · {${s}} = <${B}>`, 'feet')] }, { text: ar ? <>Then the area: {A} times {B} is <V>{v}</V>.</> : <>Then all the way around: {A} plus {B}, two times. That is <V>{v}</V>.</>, pic: <Rects e={e} s={{ ...ALL, bar: 1 }} />, work: [nn(ar ? `<${A} · ${B}> = ^${v}^` : `2 · (<${A} + ${B}>) = ^${v}^`, 'is', true)] }] };
    }
    case 'again': {
      const [m, s, z] = r.pick([[12, 2, 4], [24, 3, 6], [12, 3, 2], [20, 5, 2], [18, 2, 3], [30, 5, 3], [24, 4, 3], [16, 4, 2], [12, 4, 3]] as const), n = m / s, v = m / z, e: OnBars = { n, m: v, names: ['the first drawing', 'the real wall', 'the new drawing'], t: [`${n} cm`, `${m} m`, `${v} cm`], scales: [`1 cm = ${s} m`, `1 cm = ${z} m`] };
      return { kind, ask: <>A wall is {n} centimeters long in a drawing, where 1 centimeter is {s} meters. We draw it again, and now 1 centimeter is {z} meters. <Hl>How many centimeters long is it now?</Hl></>, pic: <Bars e={e} s={{ r0: 1, cut: 1 }} />, ans: { t: 'num', v }, answer: `${v} cm`,
        steps: [{ text: <>The real wall: {n} times {s} is {m} meters.</>, pic: <Bars e={e} s={{ r0: 1, cut: 1, r1: 1 }} />, work: [nn(`[${n}] · {${s}} = <${m}>`, 'is')] }, { text: <>In the new drawing each centimeter holds {z} of them: {m} divided by {z} is <V>{v}</V>.</>, pic: <Bars e={e} s={{ r0: 1, cut: 1, r1: 1, r2: 1 }} />, work: [nn(`<${m}> ÷ {${z}} = ~${v}~`, 'is', true)] }] };
    }
    case 'model': {
      const k = r.pick([10, 20, 25, 50]), n = r.int(4, 20), v = (n * k) / 100, w = r.pick(['car', 'boat', 'bus']); if (!Number.isInteger(v)) return makeSdQ(kind, r, lv);
      const e: OnRects = { a: 3, b: 1, k: 2.2, t: { a: `${n} cm`, b: '', A: `${v} m`, B: '', bar: `1 : ${k}` } };
      return { kind, ask: <>A model of a {w} is {n} centimeters long. The real one is {k} times as long. <Hl>How many meters long is the real {w}?</Hl></>, pic: <Rects e={{ ...e, t: { ...e.t, A: '? m' } }} s={ALL} />, ans: { t: 'num', v }, answer: `${v} m`,
        steps: [{ text: <>{n} times {k} is {n * k} centimeters. 100 of them make a meter, so it is <V>{v}</V>.</>, pic: <Rects e={e} s={ALL} />, work: [nn(`[${n}] · {${k}} = ${n * k} cm`, 'is'), nn(`${n * k} ÷ 100 = <${v} m>`, 'meter', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), k = r.int(2, 5), a = r.int(3, 8), s = r.int(3, 9), who = r.pick(NAMES), none = 'No mistake';
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`how big an area gets with the factor ${k}`, [`each side: ${k} times`, `the area: ${k} times`], 1, <>Line 2 forgets that both sides grow. The area grows {k} times {k}.</>, `${k} · ${k} = ${k * k}`]
        : w === 1 ? [`how long ${a * s} feet are in a drawing with 1 in = ${s} ft`, ['from real to paper', `${a * s} · ${s} = ${a * s * s}`], 1, <>In line 2 it must be divided. The drawing is the small one.</>, `${a * s} ÷ ${s} = ${a}`]
          : w === 2 ? [`the factor from ${a} to ${a * k}`, [`${a * k} − ${a} = ${a * k - a}`, `the factor is ${a * k - a}`], 0, <>Line 1 takes away. But we ask how many times as long it is, so we divide.</>, `${a * k} ÷ ${a} = ${k}`]
            : w === 3 ? [`the side beside ${a}, when ${s} becomes ${s + k}`, [`${s} + ${k} = ${s + k}`, `${a} + ${k} = ${a + k}`], 1, <>Line 2 adds the same number. But sides do not grow by adding: they are taken times the same factor.</>, `${a} times the factor`]
              : [`how long ${a} inches are with 1 in = ${s} ft`, ['from paper to real', `${a} · ${s} = ${a * s}`], -1, <>From the drawing to the real thing we take it times the scale. Every line is right.</>, `${a * s} feet`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const SD_LEVELS: { id: string; label: string; color: string; kinds: SdKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['real', 'paper', 'map', 'factor'], lv: 0, what: 'from paper to real and back, a map, the factor' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['scale', 'way', 'mapback', 'miss', 'real'], lv: 1, what: 'find the scale, bigger or smaller, a missing side' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['area', 'room', 'again', 'paper', 'slip'], lv: 2, what: 'what the area does, another scale, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['around', 'half', 'root', 'model', 'slip'], lv: 3, what: 'around a garden, a model, find the mistake' },
];
