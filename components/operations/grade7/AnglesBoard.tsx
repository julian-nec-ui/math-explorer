"use client";

// (it. 1226) Angles, grade 7 (7.G.2, 7.G.5): a turn, two angles that make 90° or 180°, two lines that cross, an x in an angle, three sides that close or not. The arm can be
// moved with a finger. The board: grade8/eqBoard.tsx; the pictures: anGeo.tsx (the same as Parallel Lines)
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from '../grade6/nlGeo';
import { AN_C, CrossFig, RaysFig, SidesFig, closes, deg, kindOf, type CrossLook, type RayLook, type SideLook, type Sides } from './anGeo';
import { crossStory, findStory, pairStory, sidesStory, turnStory, type FindX } from './anStory';

const mem = shellMem(), WHITE = '#e2e8f0', HINT = 'Move the arm with your finger.';
type Set1 = ((s: EqLook) => void) | undefined;
const turned = (set: Set1, more: EqLook) => (set ? (v: number) => set({ ...more, v }) : undefined), KIND: Record<string, string> = { acute: 'less than 90°', right: 'a square corner', obtuse: 'more than 90°, less than 180°', straight: 'a straight line' };

function turnCase(a: number, name: string, c: string): EqCase {
  const k = kindOf(a);
  return made(name, c, ['how far has it turned?', `[${deg(a)}]`, `[${deg(a)}]: ^${k}^`], (s, q, set) => <RaysFig e={{ parts: [a] }} s={s as RayLook} onTurn={turned(set, { turn: 1, m1: 1, dial: 1 })} {...q} />, { story: q => turnStory(a, q), from: { turn: 0 },
    lines: [{ head: name, c, l: 'an angle says how far' }, { id: 't', k: 'the angle', kc: LO_C, l: 'how far the arm has turned' }, { id: 'r', k: 'right', kc: Z_C, l: E('{90°}, a square corner') }, { id: 's', k: 'straight', kc: Z_C, l: E('{180°}, a straight line') }, big('this one', `${deg(a)}: ${k}`)],
    steps: [{ s: { turn: 0 }, at: 0, key: 'Turn the arm', icon: 'again', c: EQ_X, note: 'Two arms, one on the other.' }, { s: { turn: 1, m1: 1 }, at: 1, key: 'What kind is it?', icon: 'eye', c: EQ_OK, note: `It has turned ${a} degrees.` }, again({ turn: 1, m1: 1, dial: 1 }, 2, HINT)],
    free: { said: s => { const v = s.v ?? a; return E(v ? `[${deg(v)}]: ^${kindOf(v)}^` : '[0°]: not turned yet'); }, note: s => (s.v ? `${kindOf(s.v)[0].toUpperCase()}${kindOf(s.v).slice(1)}: ${KIND[kindOf(s.v)]}.` : 'Move it away from the other one.') } });
}
function pairCase(a: number, T: 90 | 180, name: string, c: string): EqCase {
  const b = T - a, word = T === 90 ? 'complementary' : 'supplementary';
  return made(name, c, [`? + ? = {${deg(T)}}`, `[${deg(a)}] + ? = {${deg(T)}}`, `[${deg(a)}] + ^${deg(b)}^ = {${deg(T)}}`], (s, q, set) => <RaysFig e={{ parts: [a, b], total: T }} s={s as RayLook} onTurn={turned(set, { turn: 1, m1: 1, m2: 1, all: 1 })} {...q} />, { story: q => pairStory(a, T, q), from: { turn: 0 },
    lines: [{ head: name, c, l: 'cut in two by an arm' }, { id: 't', k: 'together', kc: Z_C, l: E(`{${deg(T)}}`) }, { id: 'a', k: 'one part', kc: LO_C, l: E(`[${deg(a)}]`) }, { id: 'm', k: 'the other one', kc: HI_C, l: E(`{${deg(T)}} − [${deg(a)}]`) }, big('so it is', deg(b)), { id: 'n', k: word, kc: WHITE, l: `together ${T}°` }],
    steps: [{ s: { turn: 1, all: 1 }, at: 0, key: 'Measure one part', icon: 'eye', c: EQ_X, note: `Together the two parts make ${T}°.` }, { s: { turn: 1, all: 1, m1: 1 }, at: 1, key: 'And the other one?', icon: 'minus', c: EQ_OK, note: `What is left of ${T}°?` }, again({ turn: 1, all: 1, m1: 1, m2: 1 }, 2, HINT)],
    free: { said: s => { const v = s.v ?? a; return E(`[${deg(v)}] + ^${deg(T - v)}^ = {${deg(T)}}`); }, note: () => `One gets bigger, the other one smaller: always ${T}°.` } });
}
function crossCase(a: number, name: string, c: string): EqCase {
  const b = 180 - a;
  return made(name, c, [`[${deg(a)}], and the others?`, `{180°} − [${deg(a)}] = <${deg(b)}>`, `[${deg(a)}] = [${deg(a)}], <${deg(b)}> = <${deg(b)}>`], (s, q, set) => <CrossFig e={{ a }} s={s as CrossLook} onTurn={turned(set, { m1: 1, m2: 1, m3: 1, m4: 1 })} {...q} />, { story: q => crossStory(a, q),
    lines: [{ head: name, c, l: 'four angles around a point' }, { id: 'a', k: 'one of them', kc: LO_C, l: E(`[${deg(a)}]`) }, { id: 'b', k: 'next to it', kc: HI_C, l: E(`{180°} − [${deg(a)}] = <${deg(b)}>`) }, big('across from it', deg(a)), { id: 'o', k: 'the other two', kc: HI_C, l: E(`<${deg(b)}> and <${deg(b)}>`) }],
    steps: [{ s: { m1: 1 }, at: 0, key: 'The one next to it', icon: 'next', c: EQ_X, note: 'Only one angle is known.' }, { s: { m1: 1, m2: 1, half: 1 }, at: 1, key: 'Turn it half around', icon: 'again', c: EQ_OK, note: 'Next to each other: a straight line, 180°.' }, again({ m1: 1, m2: 1, spin: 1, spin2: 1, m3: 1, m4: 1 }, 2, 'Move the line with your finger.')],
    free: { said: s => { const v = s.v ?? a; return E(`[${deg(v)}] = [${deg(v)}], <${deg(180 - v)}> = <${deg(180 - v)}>`); }, note: s => (s.v === 90 ? 'Four right angles!' : 'Across from each other: always equal.') } });
}
function findCase(f: FindX, name: string, c: string): EqCase {
  const { T, k, p, o, x } = f, m = k * x + p, r = T ? T - o : o, ex = `[${k}x + ${p}]`, t = (s: EqLook): string => (s.done ? deg(m) : `(${k}x + ${p})°`);
  const fig: Parameters<typeof made>[3] = (s, q) => (T ? <RaysFig e={{ parts: [m, o], total: T, t: [t(s), deg(o)] }} s={s as RayLook} {...q} /> : <CrossFig e={{ a: m, t: [t(s), undefined, deg(o)] }} s={{ m1: s.m1, m3: s.m2 }} {...q} />);
  const step = (at: number, key: string, icon: EqStep['icon'], col: string, note: string): EqStep => ({ s: { m1: 1, m2: 1, all: at ? 1 : 0 }, at, key, icon, c: col, note });
  return made(name, c, [`${ex} and <${o}>`, T ? `${ex} + <${o}> = {${T}}` : `${ex} = <${o}>`, `${ex} = ${r}`, `[${k}x] = ${r - p}`, `^x = ${x}^`], fig, { story: q => findStory(f, q),
    lines: [{ head: name, c, l: 'an angle with an x in it' }, { id: 'q', k: T ? `together ${T}°` : 'across: equal', kc: Z_C, l: E(T ? `${ex} + <${o}> = {${T}}` : `${ex} = <${o}>`) }, ...(T ? [{ id: 'r', k: `−${o}`, kc: HI_C, l: E(`${ex} = ${r}`) }] : []), { id: 'k', k: `−${p}`, kc: WHITE, l: E(`[${k}x] = ${r - p}`) }, big(`÷ ${k}`, `x = ${x}`), { id: 'c', k: 'the angle', kc: LO_C, l: E(`${k} · ${x} + ${p} = [${deg(m)}]`) }],
    steps: [step(0, 'Write the equation', 'pencil', EQ_X, T ? `What do they make together?` : 'They are across from each other.'), step(1, T ? `Take ${o} away` : `Take ${p} away`, 'minus', EQ_OK, T ? `Together: ${T}°.` : 'Across from each other: equal.'), ...(T ? [step(2, `Take ${p} away`, 'minus', EQ_X, `${T} − ${o} = ${r}.`)] : []), step(3, `Share it by ${k}`, 'share', T ? EQ_OK : EQ_X, `${r} − ${p} = ${r - p}.`), again({ m1: 1, m2: 1, all: 1, done: 1 }, 4, `The angle is ${k} · ${x} + ${p} = ${m} degrees.`)] });
}
function sidesCase(e: Sides, name: string, c: string): EqCase {
  const ok = closes(e), [s1, m, l] = [e.a, e.b, e.c].sort((p, q) => p - q), sign = (n: number): string => (n > l ? '>' : n === l ? '=' : '<');
  return made(name, c, [`[${e.a}], <${e.b}> and ~${e.c}~`, `[${e.a}], <${e.b}>, ~${e.c}~: ${ok ? '^yes^' : 'no'}`, `${s1} + ${m} ${sign(s1 + m)} ${l}`], (s, q) => <SidesFig e={e} s={s as SideLook} {...q} />, { story: q => sidesStory(e, q),
    lines: [{ head: name, c, l: 'do they make a triangle?' }, { id: 'f', k: 'fasten them', kc: WHITE, l: 'at both ends of the first one' }, big(ok ? 'they meet' : 'they don’t meet', ok ? 'a triangle' : 'no triangle'), { id: 'w', k: 'the two shorter ones', kc: OK_C, l: E(`${s1} + ${m} ${sign(s1 + m)} ${l}`) }, { id: 'r', k: 'together', kc: OK_C, l: 'they must be longer than the longest' }],
    steps: [{ s: { on: 1, lab: 1, two: 1, xv: e.c }, at: 0, key: 'Let them fall', icon: 'again', c: EQ_X, note: 'Two sides are fastened at the ends of the first one.' }, again({ on: 1, lab: 1, two: 1, swing: 1, ok: 1, xv: e.c }, 1, ok ? 'They meet: a triangle.' : 'They lie flat: no triangle.')],
    tries: { sides: same, plate: v => [closes({ ...e, c: v }), closes({ ...e, c: v }) ? 'a triangle' : 'no triangle'], look: v => ({ v, on: 1, two: 1, lab: 1, swing: 1, ok: 1 }), name: v => `${v}`, note: v => { const [a, b, z] = [e.a, e.b, v].sort((p, q) => p - q); return `${a} + ${b} is ${a + b > z ? 'more than' : a + b === z ? 'just' : 'less than'} ${z}.`; }, lo: 1, hi: e.a + e.b, step: 1 } });
}

export const FINDS: FindX[] = [{ T: 180, k: 2, p: 10, o: 70, x: 50 }, { T: 180, k: 3, p: 15, o: 60, x: 35 }, { T: 90, k: 2, p: 10, o: 40, x: 20 }, { T: 90, k: 3, p: 5, o: 25, x: 20 }, { T: 0, k: 3, p: 10, o: 70, x: 20 }, { T: 0, k: 2, p: 14, o: 124, x: 55 }, { T: 180, k: 4, p: 20, o: 80, x: 20 }];
export default function AnglesBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6469 + 3);
    return [turnCase(g.pick([35, 50, 65, 110, 125, 140, 155]), 'A turn', LO_C), pairCase(g.pick([20, 25, 30, 35, 40, 50, 55, 65]), 90, 'Right angle', '#e3b85f'), pairCase(g.pick([40, 50, 65, 70, 110, 125, 130]), 180, 'Straight line', '#e0a182'), crossCase(g.pick([35, 40, 50, 65, 70, 115, 130]), 'Across', '#b9a3e3'), findCase(FINDS[g.int(0, FINDS.length - 1)], 'Find x', AN_C), sidesCase(g.pick([{ a: 7, b: 4, c: 5 }, { a: 7, b: 4, c: 2 }, { a: 6, b: 5, c: 4 }, { a: 8, b: 4, c: 3 }, { a: 7, b: 3, c: 4 }, { a: 6, b: 4, c: 5 }]), 'Three sides', D_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
