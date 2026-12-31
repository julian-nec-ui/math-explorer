"use client";

// (it. 1224) Number Line, grade 6 (6.NS.5–7): below zero, opposites, how far from zero, which is greater, between two whole numbers, how far apart. The board:
// grade8/eqBoard.tsx; the pictures: nlGeo.tsx
import { useMemo, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, GREEN, answer, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { AxisFig, D_C, HI_C, LO_C, NL_C, NlEl, OK_C, SeaFig, Z_C, dec, mk, sg, type LineLook, type SeaLook } from './nlGeo';
import { absStory, betweenStory, lowStory, moreStory, oppStory, seaStory, type Between, type Two } from './nlStory';

const mem = shellMem(), WHITE = '#e2e8f0';
type Room = { w: number; h: number };
export const again = (s: EqLook, at: number, note: string): EqStep => ({ s, at, key: 'Start again', icon: 'again', c: EQ_N, note });
export const made = (name: string, c: string, texts: string[], fig: (s: EqLook, q: Room, set?: (s: EqLook) => void) => ReactNode, rest: Omit<EqCase, 'name' | 'c' | 'said' | 'fig'>): EqCase => ({ name, c, said: at => <NlEl t={texts[Math.min(at, texts.length - 1)]} />, fig: (s, k, near, set) => fig(s, { w: (near ? 460 : 640) * k, h: 290 * k }, set), ...rest });
export const E = (t: string) => <NlEl t={t} />, big = (k: string, t: string) => ({ id: 'ans', big: true, answer: true, k, kc: GREEN, l: answer(E(t)) }), same = (v: number): [number, number] => [v, v];
const side = (v: number): string => (v < 0 ? LO_C : v > 0 ? HI_C : Z_C), steps = (n: number): string => `${n} ${n === 1 ? 'step' : 'steps'}`;

function lowCase(a: number, name: string, c: string): EqCase {
  const n = -a, e = { lo: -10, hi: 10, a };
  return made(name, c, [`${n}° below {zero}`, `${n}° below {zero} = ${mk(a, `${sg(a)}°`)}`], (s, q) => <AxisFig e={e} s={s as LineLook} {...q} />, { story: k => lowStory(a, k), from: { hop: 0 },
    lines: [{ head: name, c, l: 'to the left of zero' }, { id: 'z', k: 'we begin', kc: Z_C, l: E('at {0}') }, { id: 'g', k: 'below means', kc: LO_C, l: `${steps(n)} to the left` }, big('we write', mk(a)), { id: 'o', k: 'and above', kc: HI_C, l: E(`${n}° above zero = <${n}°>`) }],
    steps: [{ s: { on: 1, hop: 0, xv: a }, at: 0, key: 'Walk to the left', icon: 'back', c: EQ_X, note: 'We stand at zero.' }, again({ on: 1, hop: 1, xv: a }, 1, `${steps(n)} to the left of zero.`)],
    tries: { sides: same, plate: v => [true, v < 0 ? `${-v} below` : v ? `${v} above` : 'zero'], look: v => ({ v, on: 1, hop: 1 }), name: v => dec(v), note: v => (v < 0 ? 'Left of zero: with a minus.' : v ? 'Right of zero: no sign needed.' : 'Zero is in the middle, neither one nor the other.'), lo: -10, hi: 10, step: 1 } });
}
function oppCase(a: number, name: string, c: string): EqCase {
  return made(name, c, [`the opposite of ${mk(a)}`, `−(${mk(a)}) = ${mk(-a)}`], (s, q) => <AxisFig e={{ lo: -8, hi: 8, a }} s={s as LineLook} {...q} />, { story: k => oppStory(a, k),
    lines: [{ head: name, c, l: 'as far, on the other side' }, { id: 'a', k: 'the number', kc: side(a), l: E(mk(a)) }, big('its opposite', mk(-a)), { id: 's', k: 'we write', kc: WHITE, l: E(`−(${mk(a)}) = ${mk(-a)}`) }, { id: 'z', k: 'and zero', kc: Z_C, l: 'is its own opposite' }],
    steps: [{ s: { on: 1, xv: a }, at: 0, key: 'Over to the other side', icon: 'share', c: EQ_X, note: `${steps(Math.abs(a))} from zero.` }, again({ on: 1, flip: 1, xv: a }, 1, 'Just as far from zero, on the other side.')],
    tries: { sides: same, plate: v => [true, dec(-v)], look: v => ({ v, on: 1, flip: v ? 1 : 0 }), name: v => dec(v), note: v => (v ? `${dec(v)} and ${dec(-v)}: both ${steps(Math.abs(v))} from zero.` : 'The opposite of zero is zero.'), lo: -8, hi: 8, step: 1 } });
}
function absCase(a: number, name: string, c: string): EqCase {
  const n = Math.abs(a);
  return made(name, c, [`|${mk(a)}| = ?`, `|${mk(a)}| = ~${n}~`, `|${mk(a)}| = |${mk(-a)}| = ~${n}~`], (s, q) => <AxisFig e={{ lo: -8, hi: 8, a, b: -a }} s={s as LineLook} {...q} />, { story: k => absStory(a, k), from: { hop: 0, bhop: 0 },
    lines: [{ head: name, c, l: 'we count the steps' }, { id: 'n', k: 'count', kc: side(a), l: `${steps(n)} from zero` }, big('the absolute value', `|${mk(a)}| = ${n}`), { id: 'o', k: 'and also', kc: side(-a), l: E(`|${mk(-a)}| = ~${n}~`) }, { id: 'w', k: 'never below zero', kc: WHITE, l: 'a distance has no minus' }],
    steps: [{ s: { on: 1, hop: 0, xv: a }, at: 0, key: 'Count the steps', icon: 'next', c: EQ_X, note: 'How far is it from zero?' }, { s: { on: 1, hop: 1, d: 1, xv: a }, at: 1, key: 'And its opposite?', icon: 'share', c: EQ_OK, note: `${steps(n)}. Only how far, not to which side.` }, again({ on: 1, hop: 1, d: 1, bon: 1, bhop: 1, bd: 1, xv: a }, 2, 'Both are as far from zero.')],
    tries: { sides: same, plate: v => [true, `${Math.abs(v)}`], look: v => ({ v, on: 1, hop: 1, d: v ? 1 : 0, bon: 0, bd: 0 }), name: v => `|${dec(v)}|`, note: v => (v ? `${steps(Math.abs(v))} from zero.` : 'Zero is no step away from itself.'), lo: -8, hi: 8, step: 1 } });
}
function moreCase({ a, b }: Two, name: string, c: string): EqCase {
  const m = Math.max(a, b), l = Math.min(a, b);
  return made(name, c, [`${mk(a)} ? ${mk(b)}`, `${mk(a)} ^${a > b ? '>' : '<'}^ ${mk(b)}`], (s, q) => <AxisFig e={{ lo: -9, hi: 9, a, b }} s={s as LineLook} {...q} />, { story: k => moreStory({ a, b }, k),
    lines: [{ head: name, c, l: 'the one more to the right' }, { id: 'p', k: 'on the line', kc: WHITE, l: E(`${mk(m)} is to the right of ${mk(l)}`) }, big('so', `${mk(a)} ${a > b ? '>' : '<'} ${mk(b)}`), { id: 't', k: 'as warm and cold', kc: OK_C, l: E(`${mk(m, `${sg(m)}°`)} is warmer than ${mk(l, `${sg(l)}°`)}`) }],
    steps: [{ s: { xv: a }, at: 0, key: 'Put them on the line', icon: 'plus', c: EQ_X, note: 'Two numbers. Which one is greater?' }, { s: { on: 1, bon: 1, xv: a }, at: 0, key: 'Compare them', icon: 'check', c: EQ_OK, note: 'Look at their places, not at the digits.' }, again({ on: 1, bon: 1, more: 1, xv: a }, 1, 'To the right it gets greater and greater.')],
    tries: { sides: same, plate: v => [true, v === b ? `${dec(v)} = ${dec(b)}` : `${dec(v)} ${v > b ? '>' : '<'} ${dec(b)}`], look: v => ({ v, on: 1, bon: 1, more: 1 }), name: v => dec(v), note: v => (v === b ? 'The same number.' : `${dec(v)} is to the ${v > b ? 'right' : 'left'} of ${dec(b)}, so it is ${v > b ? 'greater' : 'less'}.`), lo: -9, hi: 9, step: 1 } });
}
function betweenCase({ n, k, d }: Between, name: string, c: string): EqCase {
  const a = -(n + k / d);
  return made(name, c, [`where is ${mk(a)}?`, `between [−${n + 1}] and ${mk(-n)}`, `${mk(a)} = ${mk(a, dec(a))}`], (s, q) => <AxisFig e={{ lo: -4, hi: 4, a, parts: s.pp ?? d }} s={s as LineLook} {...q} />, { story: q => betweenStory({ n, k, d }, q),
    lines: [{ head: name, c, l: 'not only whole numbers' }, { id: 'b', k: 'it lies', kc: LO_C, l: E(`between ${mk(-n)} and [−${n + 1}]`) }, { id: 'c', k: 'cut the step', kc: Z_C, l: `into ${d} equal parts` }, big(`${k} of them to the left`, mk(a)), { id: 'd', k: 'as a decimal', kc: WHITE, l: E(mk(a, dec(a))) }],
    steps: [{ s: { xv: a }, at: 0, key: `Cut the step into ${d}`, icon: 'share', c: EQ_X, note: `Left of −${n}, and right of −${n + 1}.` }, { s: { cut: 1, xv: a }, at: 1, key: `Take ${k} of them`, icon: 'back', c: EQ_OK, note: `From ${n ? `−${n}` : '0'} we go on to the left.` }, again({ cut: 1, on: 1, xv: a }, 2, 'Below zero we count to the left, with parts too.')],
    tries: { sides: same, plate: v => [true, v < 0 ? 'below zero' : v ? 'above zero' : 'zero'], look: v => ({ v, on: 1, cut: Number.isInteger(v) ? 0 : 1, pp: 4 }), name: v => dec(v), note: v => (Number.isInteger(v) ? 'A whole number.' : `Between ${dec(Math.floor(v))} and ${dec(Math.floor(v) + 1)}.`), lo: -3.75, hi: 3.75, step: 0.25 } });
}
function seaCase({ a, b }: Two, name: string, c: string): EqCase {
  const m = Math.max(a, -b) > 12 ? 20 : 14;
  return made(name, c, [`<${a}> and [${sg(b)}]`, `|<${a}>| = ~${a}~, |[${sg(b)}]| = ~${-b}~`, `~${a}~ + ~${-b}~ = ^${a - b}^`], (s, q) => <SeaFig a={{ v: a, name: 'a bird' }} b={{ v: b, name: 'a diver' }} most={m} s={s as SeaLook} {...q} />, { story: k => seaStory({ a, b }, k),
    lines: [{ head: name, c, l: 'the sea is zero' }, { id: 'a', k: 'over the sea', kc: HI_C, l: E(`the bird: <${a}> feet`) }, { id: 'b', k: 'under it', kc: LO_C, l: E(`the diver: [${sg(b)}] feet`) }, { id: 'd', k: 'to the sea', kc: D_C, l: E(`~${a}~ feet, and ~${-b}~ feet`) }, big('how far apart', `${a} + ${-b} = ${a - b}`)],
    steps: [{ s: { xv: b }, at: 0, key: 'Who is there?', icon: 'eye', c: EQ_X, note: 'The gold line is the sea: zero.' }, { s: { a: 1, b: 1, xv: b }, at: 0, key: 'How far to the sea?', icon: 'move', c: EQ_OK, note: 'One over it, one under it.' }, { s: { a: 1, b: 1, da: 1, db: 1, xv: b }, at: 1, key: 'Put them together', icon: 'plus', c: EQ_X, note: 'Two distances: no minus.' }, again({ a: 1, b: 1, da: 1, db: 1, sum: 1, xv: b }, 2, 'On two sides of zero we add them.')],
    tries: { sides: same, plate: v => [true, `${a - v} apart`], look: v => ({ bv: v, a: 1, b: 1, da: 1, db: 1, sum: 1 }), name: v => dec(v), note: v => `${a} + ${-v} = ${a - v} feet.`, lo: -m, hi: -1, step: 1 } });
}

export default function NumberLineBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6451 + 5), sgn = g.int(0, 1) ? 1 : -1, lo = -g.int(2, 8), two = (): Two => { const b = -g.int(1, 8), a = g.int(0, 2) ? -g.int(1, 8) : g.int(1, 6); return a === b ? { a: b - 1, b } : { a, b }; };
    return [lowCase(-g.int(2, 9), 'Below zero', LO_C), oppCase(sgn * g.int(2, 7), 'Opposites', '#b9a3e3'), absCase(lo, 'How far from zero?', '#e3b85f'), moreCase(two(), 'Which is greater?', '#8fcfa6'), betweenCase(g.pick([{ n: 1, k: 1, d: 2 }, { n: 2, k: 1, d: 2 }, { n: 1, k: 3, d: 4 }, { n: 2, k: 1, d: 4 }, { n: 0, k: 3, d: 4 }, { n: 1, k: 2, d: 5 }, { n: 2, k: 3, d: 4 }]), 'In between', NL_C), seaCase({ a: g.int(3, 12), b: -g.int(4, 12) }, 'Over and under', '#7db4dc')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
