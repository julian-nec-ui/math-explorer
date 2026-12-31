"use client";

// (it. 1209, Julian: "the American programme, up to grade 8; raise the bar") Two-Step Equations, grade 7 (7.EE.4a): two steps, a minus (balloons), parentheses (bags,
// shared before they are opened), numbers below zero (a road walked back), fractions and decimals of x. The board: grade8/eqBoard.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { BLUE, EqBoard, GREEN, RED, answer, eqCase, partCase, tick, type EqCase, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X, eqEl } from '../grade8/eqGeo';
import { EqAt, EqPans, type EqEx } from '../grade8/eqBoth';
import { partExamples } from '../grade8/eqPart';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { RoadFig, THERE, coef, makeRoad, roadWords, type RoadEx, type RoadState } from './chain';
import { bagStory, lessStory, roadCheck, roadHead, roadStory, twoStory } from './twoStory';
import { makeBag, makeLess, makeTwo } from './twoGeo';

const mem = shellMem();
const again = (s: EqStep['s'], x: number): EqStep => ({ s, at: 4, key: 'Start again', icon: 'again', c: EQ_N, note: `One box weighs ${x}: x = ${x}.` });
const shared = (n: number, x: number, s: EqStep['s']): EqStep[] => [{ s, at: 3, key: `Share into ${n} groups`, icon: 'share', c: EQ_OK, note: `${n} boxes weigh ${n * x}.` }, { s: { ...s, grp: 1 }, at: 3, key: 'Keep one group', icon: 'box', c: EQ_OK, note: `${n} equal groups on each side.` }, again({ ...s, grp: 1, one: 1 }, x)];

function lessCase(e: EqEx, name: string, c: string): EqCase {
  const { a, b, x } = e, key = `Add ${b} to both sides`, at = (n: number) => <EqAt e={e} at={n} />;
  return {
    name, c, story: k => lessStory(e, k), said: at, fig: (s, k, near) => <EqPans e={e} s={s} scale={k} near={near} />,
    lines: [{ head: name, c, l: 'a balloon pulls up, a weight pushes down' }, { id: 'q', l: at(0) }, { id: 'm', k: `+${b} on both sides`, kc: RED, l: at(3) }, { id: 'x', big: true, answer: true, k: `÷ ${a} on both sides`, kc: RED, l: answer(at(4)) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{a} · {x} − {b} = {e.c} {tick}</>) }],
    steps: [{ s: {}, at: 0, key, icon: 'plus', c: EQ_X, note: `${b} balloon${b === 1 ? '' : 's'}: that is the minus ${b}.` }, { s: { rm: 1 }, at: 0, key, icon: 'plus', c: EQ_X, note: 'A balloon and a weight make zero.', then: true }, ...shared(a, x, { rm: 2 })],
  };
}
function bagCase(e: EqEx, name: string, c: string): EqCase {
  const { a, b, x } = e, each = e.c / a, at = (n: number) => <EqAt e={e} at={n} />;
  return {
    name, c, story: k => bagStory(e, k), said: at, fig: (s, k, near) => <EqPans e={e} s={s} scale={k} near={near} />,
    lines: [{ head: name, c, l: `${a} bags, the same in each` }, { id: 'q', l: at(0) }, { id: 's', k: `÷ ${a} on both sides`, kc: RED, l: at(7) }, { id: 'x', big: true, answer: true, k: `−${b} on both sides`, kc: RED, l: answer(at(4)) }, { id: 'o', k: 'Or open them', kc: BLUE, l: at(1) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{a} · ({x} + {b}) = {e.c} {tick}</>) }],
    steps: [{ s: {}, at: 0, key: `Share into ${a} groups`, icon: 'share', c: EQ_OK, note: `${a} bags, the same in each.` }, { s: { bag: 1 }, at: 0, key: 'Keep one bag', icon: 'box', c: EQ_OK, note: `${each} weights for every bag.` }, { s: { bag: 2 }, at: 7, key: `Take ${b} off both sides`, icon: 'minus', c: EQ_X, note: `One bag weighs ${each}.` }, again({ bag: 3 }, x)],
  };
}
function roadCase(e: RoadEx, name: string, c: string): EqCase {
  const { a, b, x } = e, m = e.c - b, B = Math.abs(b), un = b < 0 ? `+${B}` : `−${B}`, at = (n: number) => eqEl(roadWords(e, n));
  return {
    name, c, story: k => roadStory(e, k), said: at, fig: (s, k, near) => <RoadFig e={e} s={s as RoadState} scale={k} near={near} />,
    lines: [{ head: name, c, l: roadHead(a) }, { id: 'q', l: at(0) }, { id: 'm', k: `${un} on both sides`, kc: RED, l: at(3) }, { id: 'x', big: true, answer: true, k: `÷ (${num(a)}) on both sides`.replace(/\((\d+)\)/, '$1'), kc: RED, l: answer(at(4)) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{roadCheck(e)} {tick}</>) }],
    steps: [{ s: THERE, at: 0, key: b < 0 ? `Undo it: add ${B}` : `Undo it: take ${B} away`, icon: b < 0 ? 'plus' : 'minus', c: EQ_X, note: 'Walk back: the last step first.' }, { s: { ...THERE, un1: 1, v1: 1 }, at: 3, key: `Undo it: divide by ${num(a)}`, icon: 'share', c: EQ_OK, note: `Here ${coef(a)}x was ${num(m)}.` }, { s: { ...THERE, un1: 1, v1: 1, un2: 1, v2: 1 }, at: 4, key: 'Start again', icon: 'again', c: EQ_N, note: `x = ${num(x)}: ${m < 0 === a < 0 ? 'the same signs, so above zero.' : 'different signs, so below zero.'}` }],
  };
}

export default function TwoStepBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6113 + 5), two = makeTwo(g), [fr, dec] = partExamples(seed + 311);
    return [{ ...eqCase(two, 'Two steps', '#a78bfa'), story: k => twoStory(two, k) }, lessCase(makeLess(g), 'With a minus', '#f87171'), bagCase(makeBag(g), 'Parentheses', '#38bdf8'), roadCase(makeRoad(g), 'Below zero', '#4ade80'), partCase(fr, 'Fractions', '#fb923c'), partCase(dec, 'Decimals', '#facc15')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
