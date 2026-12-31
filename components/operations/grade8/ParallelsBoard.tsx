"use client";

// (it. 1227) Parallel Lines, grade 8 (8.G.5): the angles at a line across two parallels, a triangle's angles, the angle outside it, two triangles of one shape. The line
// across and the triangle's top can be moved with a finger. The board: eqBoard.tsx; the pictures: grade7/anGeo.tsx (the same as Angles)
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from './boardShell';
import { EqBoard, type EqCase, type EqLook } from './eqBoard';
import { EQ_OK, EQ_X } from './eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from '../grade6/nlGeo';
import { PA_C, ParaFig, SameFig, TriFig, deg, type Pair, type ParaLook, type SameLook, type TriLook } from '../grade7/anGeo';
import { eightStory, outStory, sameStory, slideStory, sumStory, zigStory, type Tri } from './paStory';

const mem = shellMem(), WHITE = '#e2e8f0', HINT = 'Move the line with your finger.', TOP = 'Move the top with your finger.';
type Set1 = ((s: EqLook) => void) | undefined;
const turned = (set: Set1, more: EqLook) => (set ? (v: number) => set({ ...more, v }) : undefined), moved = (set: Set1, more: EqLook) => (set ? (v: number, u: number) => set({ ...more, v, u }) : undefined);
const ALL8 = { m1: 1, m2: 1, m3: 1, m4: 1, m5: 1, m6: 1, m7: 1, m8: 1 };

function slideCase(a: number, name: string, c: string): EqCase {
  return made(name, c, [`[${deg(a)}], and below?`, `[${deg(a)}] = ^${deg(a)}^`], (s, q, set) => <ParaFig e={{ a }} s={s as ParaLook} onTurn={turned(set, { m1: 1, m5: 1 })} {...q} />, { story: k => slideStory(a, k), from: { across: 0 },
    lines: [{ head: name, c, l: 'a line across two parallels' }, { id: 'p', k: 'parallel', kc: WHITE, l: 'they go the same way' }, { id: 'a', k: 'above', kc: LO_C, l: E(`[${deg(a)}]`) }, big('below, the same place', deg(a)), { id: 'n', k: 'we call them', kc: Z_C, l: 'corresponding angles' }],
    steps: [{ s: { m1: 1 }, at: 0, key: 'Slide it down', icon: 'move', c: EQ_X, note: 'Two parallel lines, and one across.' }, again({ m1: 1, m5: 1, slide: 1 }, 1, HINT)],
    free: { said: s => E(`[${deg(s.v ?? a)}] = ^${deg(s.v ?? a)}^`), note: () => 'Above and below: always the same.' } });
}
function eightCase(a: number, name: string, c: string): EqCase {
  const b = 180 - a;
  return made(name, c, [`only [${deg(a)}] is known`, `{180°} − [${deg(a)}] = <${deg(b)}>`, `4 times [${deg(a)}], 4 times <${deg(b)}>`], (s, q, set) => <ParaFig e={{ a }} s={s as ParaLook} onTurn={turned(set, ALL8)} {...q} />, { story: k => eightStory(a, k),
    lines: [{ head: name, c, l: 'one is enough for all of them' }, { id: 'a', k: 'we know', kc: LO_C, l: E(`[${deg(a)}]`) }, { id: 'b', k: 'next to it', kc: HI_C, l: E(`{180°} − [${deg(a)}] = <${deg(b)}>`) }, { id: 'c', k: 'across', kc: WHITE, l: 'the same again' }, big('all eight', `${deg(a)} or ${deg(b)}`)],
    steps: [{ s: { m1: 1 }, at: 0, key: 'The one next to it', icon: 'next', c: EQ_X, note: 'Only one of the eight is known.' }, { s: { m1: 1, m2: 1 }, at: 1, key: 'The ones across', icon: 'again', c: EQ_OK, note: 'On a straight line: together 180°.' }, { s: { m1: 1, m2: 1, m3: 1, m4: 1 }, at: 1, key: 'Slide them down', icon: 'move', c: EQ_X, note: 'Across from each other: equal.' }, again({ ...ALL8, slide: 1 }, 2, HINT)],
    free: { said: s => { const v = s.v ?? a; return E(v === 90 ? '8 times {90°}' : `4 times [${deg(v)}], 4 times <${deg(180 - v)}>`); }, note: s => (s.v === 90 ? 'All eight are right angles!' : 'Only two sizes, and together they make 180°.') } });
}
function zigCase(a: number, name: string, c: string): EqCase {
  return made(name, c, [`[${deg(a)}] in one corner`, `[${deg(a)}] = ^${deg(a)}^`], (s, q, set) => <ParaFig e={{ a }} s={s as ParaLook} onTurn={turned(set, { zig: 1, m3: 1, m5: 1 })} {...q} />, { story: k => zigStory(a, k),
    lines: [{ head: name, c, l: 'the letter Z' }, { id: 'z', k: 'the Z', kc: Z_C, l: 'along, across, and along' }, { id: 'a', k: 'one corner', kc: LO_C, l: E(`[${deg(a)}]`) }, big('the other corner', deg(a)), { id: 'w', k: 'they lie', kc: WHITE, l: 'between the lines, on two sides' }, { id: 'n', k: 'we call them', kc: Z_C, l: 'alternate interior angles' }, { id: 's', k: 'on the same side', kc: HI_C, l: E(`[${deg(a)}] + <${deg(180 - a)}> = {180°}`) }],
    steps: [{ s: {}, at: 0, key: 'Find the Z', icon: 'eye', c: EQ_X, note: 'Look for a letter in the lines.' }, { s: { zig: 1, m3: 1 }, at: 0, key: 'And the other corner?', icon: 'again', c: EQ_OK, note: 'Along, across, and along.' }, again({ zig: 1, m3: 1, m5: 1 }, 1, HINT)],
    free: { said: s => E(`[${deg(s.v ?? a)}] = ^${deg(s.v ?? a)}^`), note: () => 'The two corners of the Z are equal.' } });
}
function sumCase(e: Tri, name: string, c: string): EqCase {
  const { A, B } = e, C = 180 - A - B, all = { a: 1, b: 1, c: 1 };
  return made(name, c, [`[${deg(A)}], <${deg(B)}>, and ?`, `[${deg(A)}] + <${deg(B)}> + ? = {180°}`, `[${deg(A)}] + <${deg(B)}> + ~${deg(C)}~ = {180°}`], (s, q, set) => <TriFig e={e} s={s as TriLook} onTop={moved(set, all)} {...q} />, { story: k => sumStory(e, k),
    lines: [{ head: name, c, l: 'three angles together' }, { id: 'k', k: 'we know', kc: LO_C, l: E(`[${deg(A)}] and <${deg(B)}>`) }, { id: 'p', k: 'through the top', kc: Z_C, l: 'a parallel to the lower side' }, { id: 'z', k: 'two Zs', kc: WHITE, l: 'the lower angles fit on top' }, { id: 's', k: 'together', kc: Z_C, l: E('a straight line, {180°}') }, big('on top', `180° − ${deg(A)} − ${deg(B)} = ${deg(C)}`)],
    steps: [{ s: { a: 1, b: 1 }, at: 0, key: 'Draw a parallel', icon: 'pencil', c: EQ_X, note: 'Two angles are known.' }, { s: { a: 1, b: 1, par: 1 }, at: 0, key: 'Turn them up', icon: 'up', c: EQ_OK, note: 'Through the top, parallel to the lower side.' }, { s: { a: 1, b: 1, par: 1, fly: 1, all: 1 }, at: 1, key: 'How much is left?', icon: 'minus', c: EQ_X, note: 'All three make a straight line.' }, again({ ...all, par: 1, fly: 1, all: 1 }, 2, TOP)],
    free: { said: s => { const v = s.v ?? A, u = s.u ?? B; return E(`[${deg(v)}] + <${deg(u)}> + ~${deg(180 - v - u)}~ = {180°}`); }, note: () => 'Whatever the triangle: always 180°.' } });
}
function outCase(e: Tri, name: string, c: string): EqCase {
  const { A, B } = e, C = 180 - A - B, all = { a: 1, c: 1, ext: 1, x1: 1 };
  return made(name, c, ['how big is it outside?', `[${deg(A)}] + ~${deg(C)}~ = ^${deg(A + C)}^`], (s, q, set) => <TriFig e={{ ...e, ...(s.eq || s.done ? {} : { t: [undefined, undefined, undefined, '?'] }) }} s={{ ext: 0, ...s } as TriLook} onTop={moved(set, { ...all, done: 1 })} {...q} />, { story: k => outStory(e, k),
    lines: [{ head: name, c, l: 'one side goes on' }, { id: 'x', k: 'we look for', kc: OK_C, l: 'the angle outside' }, { id: 'k', k: 'far from it', kc: LO_C, l: E(`[${deg(A)}] and ~${deg(C)}~`) }, { id: 'f', k: 'together', kc: WHITE, l: 'they fill it' }, big('outside', `${deg(A)} + ${deg(C)} = ${deg(A + C)}`), { id: 'c', k: 'check', kc: HI_C, l: E(`^${deg(A + C)}^ + <${deg(B)}> = {180°}`) }],
    steps: [{ s: { ext: 1, x1: 1 }, at: 0, key: 'Look far away', icon: 'eye', c: EQ_X, note: 'The lower side goes on, out of the triangle.' }, { s: { ...all, par2: 1 }, at: 0, key: 'Move them over', icon: 'move', c: EQ_OK, note: 'Two angles that don’t touch it.' }, { s: { ...all, par2: 1, fly2: 1, done: 1 }, at: 1, key: 'So how big is it?', icon: 'plus', c: EQ_X, note: 'The two of them fill it.' }, again({ ...all, done: 1 }, 1, TOP)],
    free: { said: s => { const v = s.v ?? A, u = s.u ?? B; return E(`[${deg(v)}] + ~${deg(180 - v - u)}~ = ^${deg(180 - u)}^`); }, note: () => 'Outside: the two far angles together.' } });
}
function sameCase(e: Pair, name: string, c: string): EqCase {
  const { A, B, k } = e, C = 180 - A - B;
  return made(name, c, ['the same shape?', `[${deg(A)}], <${deg(B)}>, ~${deg(C)}~`, '^similar triangles^'], (s, q) => <SameFig e={e} s={s as SameLook} {...q} />, { story: q => sameStory(e, q),
    lines: [{ head: name, c, l: 'a small one and a big one' }, { id: 'a', k: 'one angle', kc: LO_C, l: E(`[${deg(A)}] in both`) }, { id: 'b', k: 'another one', kc: HI_C, l: E(`<${deg(B)}> in both`) }, { id: 'c', k: 'so the third', kc: D_C, l: E(`{180°} − ${deg(A)} − ${deg(B)} = ~${deg(C)}~`) }, big('the same shape', 'similar'), { id: 's', k: 'each side', kc: WHITE, l: `${k === 2 ? 'twice' : `${k} times`} as long` }],
    steps: [{ s: {}, at: 0, key: 'Measure two angles', icon: 'eye', c: EQ_X, note: 'One is bigger. But is the shape the same?' }, { s: { a: 1, b: 1, a2: 1, b2: 1 }, at: 0, key: 'And the third one?', icon: 'minus', c: EQ_OK, note: 'Two angles are equal.' }, { s: { a: 1, b: 1, c: 1, a2: 1, b2: 1, c2: 1 }, at: 1, key: 'Let the small one grow', icon: 'share', c: EQ_X, note: 'Then the third ones are equal too.' }, again({ a: 1, b: 1, c: 1, a2: 1, b2: 1, c2: 1, over: 1, grow: 1 }, 2, 'It covers the big one exactly.')] });
}

export default function ParallelsBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6473 + 9), a = (): number => g.pick([50, 55, 60, 65, 70, 75, 110, 115, 120, 125]);
    return [slideCase(a(), 'Slide it', LO_C), eightCase(a(), 'All eight', '#e3b85f'), zigCase(g.pick([45, 50, 55, 60, 65]), 'The Z', '#8fcfa6'), sumCase(g.pick([{ A: 50, B: 60 }, { A: 65, B: 45 }, { A: 40, B: 70 }, { A: 55, B: 50 }, { A: 35, B: 65 }]), 'In a triangle', '#b9a3e3'), outCase(g.pick([{ A: 50, B: 60 }, { A: 40, B: 65 }, { A: 60, B: 50 }, { A: 45, B: 70 }]), 'Outside', '#e0a182'), sameCase(g.pick([{ A: 50, B: 70, k: 2 }, { A: 65, B: 45, k: 2 }, { A: 40, B: 60, k: 3 }, { A: 60, B: 50, k: 2 }]), 'Same shape', PA_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
