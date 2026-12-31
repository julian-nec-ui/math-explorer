"use client";

// (it. 1217) Two-Step Inequalities, grade 7 (7.EE.4b): one step, two steps (the balance leans, the sign stays), why the sign turns, a minus before the x, and money, where
// only whole numbers count. The board: grade8/eqBoard.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { BLUE, EqBoard, GREEN, RED, answer, tick, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { CashFig, IqEl, LeapFig, PanLineFig, SAYS, TI_C, TiLine, endOf, exactly, goesUp, isFull, leanAt, leans, makeCash, makeLeap, makeMinusIq, makeOneIq, makeTwoIq, makesAt, onLine, outOf, paidFor, putIn, short, tiWords, turn, worksAt, type Cash, type CashState, type Leap, type PanLine, type TiEx } from './tiGeo';
import { cashStory, leapStory, minusStory, panStory, sideOf, triedOf } from './tiStory';

const mem = shellMem(), no = <b style={{ color: RED }}>✗</b>;
const why = (e: TiEx): string => { const o = outOf(e), n = num(e.s); return isFull(o) ? `The sign says equal too: ${n} is in, a full ring.` : `${n} is not ${SAYS[o]} ${n}: an empty ring.`; };
const chk = (e: TiEx, id: string, x: number) => ({ id, k: `x = ${num(x)}`, kc: '#e2e8f0', l: nw(<>{putIn(e, x)} = {num(makesAt(e, x))} {worksAt(e, x) ? tick : no}</>) });
/** the last steps of every one of them: the ring, all that works */
const online = (e: TiEx, was: EqLook, at = 4): EqStep[] => { const s = { ...was, xv: e.a < 0 ? 0 : triedOf(e)[0] }; return [
  { s: { ...s, ln: 1, ring: 1 }, at, key: 'Show all that work', icon: 'check', c: EQ_OK, note: why(e) },
  { s: { ...s, ln: 1, ring: 1, fill: 1 }, at, key: 'Start again', icon: 'again', c: EQ_N, note: `Everything to the ${sideOf(e)} of ${num(e.s)}, without end.` },
]; };

function panCase(e: TiEx, name: string, c: string): EqCase {
  const { a, b, sg, s } = e, C = endOf(e), T = leans(e), more = goesUp(sg), key = `Take ${b} off both sides`, m = a * s, two = a > 1, [yes, not] = triedOf(e), stay = { tilt: T }, last = { rm: 2, tilt: T, ...(two ? { grp: 1, one: 1 } : {}) };
  return {
    name, c, story: k => panStory(e, k), said: at => <IqEl t={tiWords(e, at)} />, from: stay, fig: (q, k, near) => <PanLineFig e={e} s={q as PanLine} k={k} near={near} tries={[yes, not]} />,
    lines: [{ head: name, c, l: 'the balance leans: many numbers work' }, { id: 'q', l: <IqEl t={tiWords(e)} /> }, ...(two ? [{ id: 'm', k: `−${b} on both sides`, kc: RED, l: <IqEl t={tiWords(e, 3)} /> }] : []),
      { id: 'x0', k: two ? `÷ ${a} on both sides` : `−${b} on both sides`, kc: RED, l: <IqEl t={tiWords(e, 4)} /> }, { id: 'x', big: true, answer: true, k: `to the ${sideOf(e)} of ${s}`, kc: GREEN, l: answer(<IqEl t={tiWords(e, 4)} />) }, chk(e, 'c1', yes), chk(e, 'c2', not)],
    steps: [{ s: stay, at: 0, key, icon: 'minus', c: EQ_X, note: 'Solve it like an equation. Only: it is not level.' }, { s: { rm: 1, tilt: more ? 0.25 : 1 }, at: 0, key, icon: 'minus', c: EQ_X, note: 'The same on the other side!', then: true },
      ...(two ? [{ s: { rm: 2, tilt: T }, at: 3, key: `Share into ${a} groups`, icon: 'share', c: EQ_OK, note: `${a} boxes: ${SAYS[sg]} ${m}. It leans the same way.` }, { s: { rm: 2, tilt: T, grp: 1 }, at: 3, key: 'Keep one group', icon: 'box', c: EQ_OK, note: `${a} equal groups on each side.` }] as EqStep[] : []),
      { s: last, at: 4, key: 'Show it on the line', icon: 'check', c: EQ_X, note: `One box: ${SAYS[sg]} ${s}.` }, ...online(e, last)],
    tries: { sides: x => [makesAt(e, x), C], plate: x => [worksAt(e, x), worksAt(e, x) ? `${num(makesAt(e, x))} ${sg} ${C} ✓` : `${num(makesAt(e, x))}: no`], look: x => ({ xv: x, tilt: leanAt(e, x) }), note: x => (worksAt(e, x) ? `x = ${num(x)} works.` : makesAt(e, x) === C ? 'Exactly level: here it doesn’t count.' : `x = ${num(x)} doesn’t work.`), lo: 0, hi: 10, step: 1 },
  };
}
function leapCase(m: Leap, name: string, c: string): EqCase {
  const { p, q } = m;
  return {
    name, c, story: k => leapStory(m, k), said: at => (at ? <IqEl t={`−${p} > −${q}`} turned /> : <IqEl t={`${p} < ${q}`} />), fig: (s, k, near) => <LeapFig m={m} t={s.t ?? 0} bare w={(near ? 460 : 640) * k} h={280 * k} />,
    lines: [{ head: name, c, l: 'two numbers jump over zero' }, { id: 'q', l: <IqEl t={`${p} < ${q}`} /> }, { id: 't', big: true, answer: true, k: 'times −1', kc: RED, l: answer(<IqEl t={`−${p} > −${q}`} />) }, { id: 'r', k: '× or ÷ by a negative', kc: BLUE, l: <span className="font-bold">the sign turns</span> }, { id: 's', k: '+ or −', kc: BLUE, l: <span className="font-bold">nothing turns</span> }],
    steps: [{ s: { t: 0 }, at: 0, key: 'Multiply by −1', icon: 'again', c: EQ_X, note: `${p} is less than ${q}: it stands more to the left.` }, { s: { t: 1 }, at: 1, key: 'Start again', icon: 'again', c: EQ_N, note: `Now −${q} stands more to the left: the order turned around.` }],
  };
}
function minusCase(e: TiEx, name: string, c: string): EqCase {
  const { a, b, sg, s } = e, C = endOf(e), o = outOf(e), [yes, not] = triedOf(e);
  return {
    name, c, story: k => minusStory(e, k), said: at => <IqEl key={at >= 4 ? 1 : 0} t={tiWords(e, at)} turned={at >= 4} />, fig: (q, k, near) => <TiLine e={onLine(e)} s={q as PanLine} tries={[yes, not]} w={(near ? 460 : 640) * k} h={272 * k} />,
    lines: [{ head: name, c, l: 'a minus before the x' }, { id: 'q', l: <IqEl t={tiWords(e)} /> }, { id: 'm', k: `−${b} on both sides`, kc: RED, l: <IqEl t={tiWords(e, 3)} /> }, { id: 'f', k: `÷ (${num(a)})`, kc: RED, l: nw(<>the sign turns: <IqEl t={sg} /> → <IqEl t={turn(sg)} /></>) },
      { id: 'x0', k: `${num(a * s)} ÷ (${num(a)}) = ${num(s)}`, kc: BLUE, l: <IqEl t={tiWords(e, 4)} /> }, { id: 'x', big: true, answer: true, k: `to the ${sideOf(e)} of ${num(s)}`, kc: GREEN, l: answer(<IqEl t={tiWords(e, 4)} />) }, chk(e, 'c1', yes)],
    steps: [{ s: {}, at: 0, key: `Take ${b} off both sides`, icon: 'minus', c: EQ_X, note: 'First the easy part.' }, { s: {}, at: 3, key: `Divide by ${num(a)}`, icon: 'share', c: EQ_OK, note: 'Careful: that is a negative number!' }, { s: {}, at: 4, key: `Put the ring at ${num(s)}`, icon: 'box', c: EQ_X, note: `The sign turned: ${sg} is ${o} now.` }, ...online(e, {})],
    tries: { sides: x => [makesAt(e, x), C], plate: x => [worksAt(e, x), worksAt(e, x) ? `${num(makesAt(e, x))} ${sg} ${num(C)} ✓` : `${num(makesAt(e, x))}: no`], note: x => `${putIn(e, x)} = ${num(makesAt(e, x))}. ${worksAt(e, x) ? 'It works.' : 'It doesn’t work.'}`, lo: e.lo, hi: e.hi, step: 1, start: 0 },
  };
}
function cashCase(m: Cash, name: string, c: string): EqCase {
  const { have, fee, each, most } = m, x = short(exactly(m)), t = (at: number) => (at >= 5 ? `x ≤ ${most}` : at >= 4 ? `x ≤ ${x}` : at >= 3 ? `${each}x ≤ ${have - fee}` : `${each}x + ${fee} ≤ ${have}`);
  return {
    name, c, story: k => cashStory(m, k), said: at => <IqEl t={t(at)} />,
    fig: (s, k, near) => { const w = (near ? 460 : 640) * k, h = 284 * k, on = !!s.ln; return <div className="relative mx-auto" style={{ width: w, height: h }}>
      <div className="absolute inset-0" style={{ opacity: on ? 0 : 1, transition: 'opacity .5s' }}><CashFig m={m} s={s as CashState} w={w} h={h} /></div>
      <div className="absolute inset-0 grid place-items-center" style={{ opacity: on ? 1 : 0, transition: 'opacity .5s' }}><TiLine e={{ n: most, sg: '≤', lo: 0, hi: most + 3, whole: true }} s={{ fill: s.fill, xv: s.xv }} w={w} h={h * 0.86} /></div>
    </div>; },
    lines: [{ head: name, c, l: `$${have}; the ticket $${fee}, a ride $${each}` }, { id: 'q', l: <IqEl t={t(0)} /> }, { id: 'm', k: `−${fee} on both sides`, kc: RED, l: <IqEl t={t(3)} /> }, { id: 'x0', k: `÷ ${each} on both sides`, kc: RED, l: <IqEl t={t(4)} /> },
      { id: 'x', big: true, answer: true, k: 'only whole rides', kc: GREEN, l: answer(<span className="whitespace-nowrap font-extrabold">{most} rides at most</span>) }, { id: 'c1', k: `${most} rides`, kc: '#e2e8f0', l: nw(<>${paidFor(m, most)} {tick}</>) }, { id: 'c2', k: `${most + 1} rides`, kc: '#e2e8f0', l: nw(<>${paidFor(m, most + 1)} {no}</>) }],
    steps: [{ s: { xv: 0 }, at: 0, key: 'Pay the ticket', icon: 'minus', c: EQ_X, note: 'How many rides, at most? Try some.' }, { s: { xv: 0, off: 1 }, at: 3, key: `Cut the rest into ${each}s`, icon: 'share', c: EQ_OK, note: `$${have - fee} are left for the rides.` }, { s: { xv: 0, off: 1, cut: 1 }, at: 4, key: 'Take whole rides', icon: 'box', c: EQ_X, note: `${x} rides? Nobody can take a part of one.` },
      { s: { xv: most, off: 1, cut: 1 }, at: 5, key: 'Show it on the line', icon: 'check', c: EQ_X, note: `${most} rides at most.` }, { s: { ln: 1, fill: 1, xv: most }, at: 5, key: 'Start again', icon: 'again', c: EQ_N, note: `Fewer are fine too: every whole number from 0 to ${most}.` }],
    tries: { sides: v => [paidFor(m, v), have], plate: v => [paidFor(m, v) <= have, paidFor(m, v) <= have ? `$${paidFor(m, v)} ✓` : `$${paidFor(m, v)}: no`], note: v => (paidFor(m, v) <= have ? `${v} ride${v === 1 ? '' : 's'}: you can pay that.` : `${v} rides: not enough money.`), lo: 0, hi: most + 1, step: 1 },
  };
}

export default function TwoIneqBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 5231 + 3);
    return [panCase(makeOneIq(g), 'One step', TI_C), panCase(makeTwoIq(g), 'Two steps', '#a78bfa'), leapCase(makeLeap(g), 'Why it turns', '#38bdf8'), minusCase(makeMinusIq(g), 'With a minus', '#fb923c'), cashCase(makeCash(g), 'With money', '#4ade80')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
