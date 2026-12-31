"use client";

// (it. 1210, Julian: "correct explanations, the voice in step with the animation, good on every screen") One-Step Equations, grade 6 (6.EE.5–8): a number tried on the
// balance, then found in one move — plus, minus (balloons), times (shared), divided by (a slice made whole), a fraction of x — and x > 4 on the line.
// The board: grade8/eqBoard.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { BLUE, EqBoard, GREEN, RED, answer, tick, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X, eqEl } from '../grade8/eqGeo';
import { EqAt, EqPans, type EqEx } from '../grade8/eqBoth';
import { Part, PartAt, PartPans, type PartEx } from '../grade8/eqPart';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { LINE_C, LineFig, lineWords, makeDiv, makeFrac, makeLine, makeMinus, makePlus, makeTimes, makeTry, than, works, type LineEx, type LineState, type TryEx } from './oneGeo';
import { divStory, fracStory, lineStory, minusStory, plusStory, timesStory, triedOn, tryStory } from './oneStory';

const mem = shellMem(), no = <b style={{ color: RED }}>✗</b>;
const again = (s: EqLook, x: number): EqStep => ({ s, at: 4, key: 'Start again', icon: 'again', c: EQ_N, note: `One box weighs ${x}: x = ${x}.` });
const pans = (e: EqEx): EqCase['fig'] => function pan(s, k, near) { return <EqPans e={e} s={s} scale={k} near={near} />; };

function tryCase({ e, low, high }: TryEx, name: string, c: string): EqCase {
  const { b, x } = e, R = e.c, lean = (v: number) => Math.max(-1, Math.min(1, (x - v) * 0.3)), look = (v: number): EqLook => ({ xv: v, tilt: lean(v) }), say = (v: number) => (v === x ? 'level: this one works!' : v < x ? 'too small' : 'too big');
  const step = (v: number, next: string, last = false): EqStep => ({ s: look(v), at: last ? 4 : 0, key: next, icon: last ? 'again' : 'box', c: last ? EQ_N : EQ_X, note: `${v} + ${b} = ${v + b}: ${say(v)}` });
  const tried = (id: string, v: number) => ({ id, k: `x = ${v}`, kc: '#e2e8f0', l: nw(<>{v + b}, not {R} {no}</>) });
  return {
    name, c, story: k => tryStory({ e, low, high }, k), said: at => <EqAt e={e} at={at} />, fig: pans(e),
    lines: [{ head: name, c, l: 'which x makes both sides the same?' }, { id: 'q', l: <EqAt e={e} /> }, tried('t1', low), tried('t2', high), { id: 'x', big: true, answer: true, k: `${x} + ${b} = ${R}`, kc: GREEN, l: answer(<EqAt e={e} at={4} />) }],
    steps: [step(low, 'Try another number'), step(high, 'Try another number'), step(x, 'Start again', true)],
    tries: { sides: v => [v + b, R], back: 0, note: v => `${v} + ${b} = ${v + b}: ${say(v)}`, look, hi: 10 },
  };
}
function plusCase(e: EqEx, name: string, c: string): EqCase {
  const { b, x } = e, key = `Take ${b} off both sides`;
  return {
    name, c, story: k => plusStory(e, k), said: at => <EqAt e={e} at={at} />, fig: pans(e),
    lines: [{ head: name, c, l: `a number, and ${b} more` }, { id: 'q', l: <EqAt e={e} /> }, { id: 'x', big: true, answer: true, k: `−${b} on both sides`, kc: RED, l: answer(<EqAt e={e} at={4} />) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{x} + {b} = {e.c} {tick}</>) }],
    steps: [{ s: {}, at: 0, key, icon: 'minus', c: EQ_X, note: 'We want the box alone.' }, { s: { rm: 1, tilt: 1 }, at: 0, key, icon: 'minus', c: EQ_X, note: 'It tips: the same on the other side!', then: true }, again({ rm: 2 }, x)],
  };
}
function minusCase(e: EqEx, name: string, c: string): EqCase {
  const { b, x } = e, key = `Add ${b} to both sides`;
  return {
    name, c, story: k => minusStory(e, k), said: at => <EqAt e={e} at={at} />, fig: pans(e),
    lines: [{ head: name, c, l: 'a balloon pulls up, a weight pushes down' }, { id: 'q', l: <EqAt e={e} /> }, { id: 'x', big: true, answer: true, k: `+${b} on both sides`, kc: RED, l: answer(<EqAt e={e} at={4} />) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{x} − {b} = {e.c} {tick}</>) }],
    steps: [{ s: {}, at: 0, key, icon: 'plus', c: EQ_X, note: `${b} balloons: that is the minus ${b}.` }, { s: { rm: 1 }, at: 0, key, icon: 'plus', c: EQ_X, note: 'A balloon and a weight make zero.', then: true }, again({ rm: 2 }, x)],
  };
}
function timesCase(e: EqEx, name: string, c: string): EqCase {
  const { a, x } = e;
  return {
    name, c, story: k => timesStory(e, k), said: at => <EqAt e={e} at={at} />, fig: pans(e),
    lines: [{ head: name, c, l: nw(<>{a}x means {a} times x</>) }, { id: 'q', l: <EqAt e={e} /> }, { id: 'x', big: true, answer: true, k: `÷ ${a} on both sides`, kc: RED, l: answer(<EqAt e={e} at={4} />) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{a} · {x} = {e.c} {tick}</>) }],
    steps: [{ s: {}, at: 0, key: `Share into ${a} groups`, icon: 'share', c: EQ_OK, note: `${a} boxes weigh ${e.c}.` }, { s: { grp: 1 }, at: 0, key: 'Keep one group', icon: 'box', c: EQ_OK, note: `${a} equal groups on each side.` }, again({ grp: 1, one: 1 }, x)],
  };
}
const slices = (e: PartEx): EqCase['fig'] => function slice(s, k, near) { return <PartPans e={e} s={s} scale={k} near={near} />; };
function divCase(e: PartEx, name: string, c: string): EqCase {
  const { q, w, x } = e;
  return {
    name, c, story: k => divStory(e, k), said: at => <PartAt e={e} at={at} />, fig: slices(e),
    lines: [{ head: name, c, l: nw(<>only one of {q} equal slices</>) }, { id: 'q', l: nw(<>{eqEl(`x ÷ ${q} = ${w}`)} <span className="opacity-70">or</span> <PartAt e={e} /></>) }, { id: 'x', big: true, answer: true, k: `× ${q} on both sides`, kc: RED, l: answer(<PartAt e={e} at={4} />) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{x} ÷ {q} = {w} {tick}</>) }],
    steps: [{ s: {}, at: 0, key: 'Make the box whole', icon: 'box', c: EQ_X, note: `One slice weighs ${w}. A box has ${q}.` }, again({ whole: 1 }, x)],
  };
}
function fracCase(e: PartEx, name: string, c: string): EqCase {
  const { p, q, w, x } = e, m = p * w;
  return {
    name, c, story: k => fracStory(e, k), said: at => <PartAt e={e} at={at} />, fig: slices(e),
    lines: [{ head: name, c, l: nw(<>{p} of {q} equal slices</>) }, { id: 'q', l: <PartAt e={e} /> }, { id: 'p', k: `÷ ${p} on both sides`, kc: RED, l: <PartAt e={e} at={6} /> }, { id: 'x', big: true, answer: true, k: `× ${q} on both sides`, kc: RED, l: answer(<PartAt e={e} at={4} />) },
      { id: 'd', k: 'Or', kc: BLUE, l: nw(<>{m} ÷ <Part p={p} q={q} dec={false} /> = {m} · <Part p={q} q={p} dec={false} /> = {x}</>) }, { id: 'c', k: 'Check', kc: GREEN, l: nw(<><Part p={p} q={q} dec={false} /> · {x} = {m} {tick}</>) }],
    steps: [{ s: {}, at: 0, key: `Share into ${p} groups`, icon: 'share', c: EQ_OK, note: `${p} slices of ${q} on the left.` }, { s: { grp: 1 }, at: 0, key: 'Keep one group', icon: 'box', c: EQ_OK, note: `${p} equal groups on each side.` }, { s: { grp: 1, one: 1 }, at: 6, key: 'Make the box whole', icon: 'box', c: EQ_X, note: `One slice weighs ${w}. A box has ${q}.` }, { ...again({ grp: 1, one: 1, whole: 1 }, x), note: `One box weighs ${q} times ${w}: x = ${x}.` }],
  };
}
function lineCase(e: LineEx, name: string, c: string): EqCase {
  const { n, gt } = e, t = triedOn(e), side = gt ? 'right' : 'left', sign = gt ? '>' : '<', tried = (id: string, v: number) => ({ id, k: `x = ${v}`, kc: '#e2e8f0', l: works(e, v) ? nw(<>{v} {sign} {n} {tick}</>) : nw(<>{v} is not {sign} {n} {no}</>) });
  return {
    name, c, story: k => lineStory(e, k), said: () => eqEl(lineWords(e)), fig: (s, k, near) => <LineFig e={e} s={s as LineState} tries={s.hush ? [] : t} w={(near ? 460 : 640) * k} h={296 * k} />,
    lines: [{ head: name, c, l: 'many numbers work, not only one' }, { id: 'q', l: nw(<>{eqEl(lineWords(e))}: x is {than(gt)} {n}</>) }, tried('t1', t[0]), tried('t2', t[1]), { id: 'x', big: true, answer: true, k: `to the ${side} of ${n}`, kc: GREEN, l: answer(eqEl(lineWords(e))) }],
    steps: [{ s: {}, at: 0, key: `Put the ring at ${n}`, icon: 'box', c: EQ_X, note: `Move x. When is it ${than(gt)} ${n}?` }, { s: { ring: 1 }, at: 0, key: 'Show all that work', icon: 'check', c: EQ_OK, note: `${n} is not ${than(gt)} ${n}: an empty ring.` }, { s: { ring: 1, fill: 1 }, at: 0, key: 'Start again', icon: 'again', c: EQ_N, note: `Everything to the ${side} of ${n}, without end.` }],
    tries: { sides: v => [v, n], plate: v => [works(e, v), works(e, v) ? `${v} ${sign} ${n} ✓` : `not ${sign} ${n}`], note: v => (v === n ? `${n} is not ${than(gt)} ${n}: they are the same.` : works(e, v) ? 'This one works.' : 'This one doesn’t work.'), lo: 0, hi: 10, step: 0.5, start: gt ? n + 2 : n - 2 },
  };
}

export default function OneStepBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 4507 + 9);
    return [tryCase(makeTry(g), 'Try a number', '#facc15'), plusCase(makePlus(g), 'Plus', '#a78bfa'), minusCase(makeMinus(g), 'Minus', '#f87171'), timesCase(makeTimes(g), 'Times', '#38bdf8'), divCase(makeDiv(g), 'Divide', '#4ade80'), fracCase(makeFrac(g), 'Fractions', '#fb923c'), lineCase(makeLine(g), 'More or less', LINE_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
