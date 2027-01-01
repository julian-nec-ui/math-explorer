"use client";

import { useMemo, useState, type ReactElement } from 'react';
import { formatElapsed } from '../math/SevenSeg';
import { CUSTOM, LEVELS, levelOf, type Op } from './model/additionModel';
import { KeyWords } from '../ui/KeyIcon';
import { loadCustom } from '../../lib/testStore';
import { timeSay } from './custom/customModel';
import { customShield, aboutCustom } from './custom/customShield';
import { hasCustom, type COp } from './custom/customRules';
import { SHOW_ME, START_TEST } from './testUi';
import { FIRST_MINUTES, FIRST_PICKS, type AdditionTest, type Picks } from './useAdditionTest';
import { useGrade, manyQuestions } from '../roadmap/grades';
import { LevelReel, shieldsFrom } from './reel/LevelReel';
import { ReelOption, SIGN } from './reel/ReelOption';
import { aboutTest, answerOf } from './reel/aboutTest';
import { Minutes, TimerSwitch, timeNote, timeWords } from './reel/timeBits';
import { basicWords } from './reel/basicWords';

// (it. 895, Julian — macheta de386fd5) the least time a timer should give, from the number of questions: seconds for one
// question in the child's grade (1st 20 s, 2nd 15 s, 3rd 12 s, later 12 s; no grade 15 s — our estimate), more for the
// harder levels (more digits, carries)
const PER_Q: Record<number, number> = { 1: 20, 2: 15, 3: 12 };
const LEVEL_X: Record<string, number> = { beginner: 1, medium: 1.5, advanced: 2, pro: 2.5 };
const TAB: Record<Op, string> = { add: 'addition', sub: 'subtraction', mul: 'multiplication', div: 'division', frac: 'fractions' };

// (it. 1151, Julian) the levels on the drum, as every other subject (reel/LevelReel.tsx); beside it the test's own choices: how the answers
// are given, which numbers, the timer
export function Setup({ t, back = false }: { t: AdditionTest; back?: boolean }): ReactElement {
  const grade = useGrade(), dm = t.divResult === 'decimals';
  // (it. 1241, Julian: "a fifth one, over Pro") Custom: which operations and grades have it is said in custom/customRules.ts
  const byHand = hasCustom(t.op, grade), all = byHand ? [...LEVELS, CUSTOM] : LEVELS;
  const at = Math.max(0, all.findIndex(l => l.id === t.level));
  const [mine] = useState(() => (byHand ? loadCustom(t.op, grade) : []));
  // (it. 1166, Julian) what is picked belongs to the level in front: the others ask what they ask at first
  const plus = (t.op === 'add' || t.op === 'sub') && !!t.setFloat, always = !plus && t.float;
  const first = useMemo(() => shieldsFrom(basicWords(t.op, { float: always, dm: false, signs: false }), LEVELS), [t.op, always]), also = useMemo(() => shieldsFrom(basicWords(t.op, { float: always || plus, dm: true, signs: true }), LEVELS), [t.op, always, plus]);
  const withOwn = useMemo(() => (hasCustom(t.op, grade) ? [customShield(t.op)] : []), [t.op, grade]);
  const other = (plus && t.float) || dm || t.fracSigns, shields = useMemo(() => [...(other ? first.map((l, i) => (i === at ? also[i] : l)) : first), ...withOwn], [first, also, other, at, withOwn]), alsoAll = useMemo(() => [...also, ...withOwn], [also, withOwn]);
  const perQ = (grade ? PER_Q[grade] ?? 12 : 15) * (LEVEL_X[t.level] ?? 1);
  const least = Math.round(t.count * perQ);
  const tooShort = t.timerOn && t.minutes * 60 < least;
  // (it. 895) the child's own pace: the last (up to 3) tests of this level without a timer → a timer to start with. (it. 1151: tests of
  // 10, 15 or 20 questions, so by the time of one question)
  const own = t.history.filter(h => !h.timed && !h.timeUp && h.level === t.level && h.total > 0).slice(0, 3);
  const avg = own.length ? own.reduce((n, h) => n + h.ms / h.total, 0) / own.length / 1000 * t.count : null;
  // (it. 1159, Julian: "with the timer or without, the card stays as it is; nothing grows, nothing moves out of its place"; the bits: reel/timeBits.tsx)
  const picks = (v: Picks) => <>
    <ReelOption name="Answers" value={v.mode} set={t.setMode} of={[{ v: 'write', label: 'Write it', sign: SIGN.write }, { v: 'choice', label: 'Multiple choices', short: 'Pick one', sign: SIGN.pick }]} />
    {/* (it. 328, Julian) whole numbers or numbers with a decimal point */}
    {plus && <ReelOption name="Numbers" value={v.float} set={f => t.setFloat?.(f)} of={[{ v: false, label: 'Whole', sign: '5' }, { v: true, label: 'Decimal', sign: '0.5' }]} />}
    {/* (it. 309, Julian) division: the result with a remainder, or going on after the point (up to 3 decimals) */}
    {t.op === 'div' && <ReelOption name="Result" value={v.divResult} set={t.setDivResult} of={[{ v: 'remainder', label: 'Remainder', sign: 'r 3', title: 'The quotient and what is left over (59 : 7 = 8 r 3)' }, { v: 'decimals', label: 'Decimals', sign: '0.5', title: 'Go on after the point, up to 3 decimals (59 : 7 = 8.428)' }]} />}
    {/* (it. 313, Julian) fractions: positive only, or each with its sign as in Learning */}
    {t.op === 'frac' && <ReelOption name="Numbers" value={v.fracSigns} set={t.setFracSigns} of={[{ v: false, label: 'Positive', sign: '+', title: 'Positive fractions only' }, { v: true, label: '+ / −', sign: '±', title: 'Each fraction with its sign: (−2/3) + (+1/4)' }]} />}
  </>;
  const timer = (v: Picks) => ({ on: v.timerOn, tray: <TimerSwitch on={v.timerOn} set={on => { t.setTimerOn(on); if (!on) t.setMinutes(FIRST_MINUTES); }} />, control: <Minutes on={v.timerOn} n={v.minutes} set={t.setMinutes} /> });
  return (
    <LevelReel shields={shields} also={alsoAll} level={at} onLevel={n => { t.setLevel(all[n].id); t.freshPicks(); }} count={t.count} onCount={t.setCount} more={manyQuestions(TAB[t.op], grade)}
      time={timeWords(t.timerOn, t.minutes)} hint="Write the answers or pick them, with a timer or without." spin={!back} onStart={t.start} onShow={t.showMe}
      own={byHand ? { words: mine.length ? <><span>The last one</span><b>{mine[0].name}</b><span>{mine[0].items.length} question{mine[0].items.length === 1 ? '' : 's'} · {timeSay(mine[0].time)}</span></> : <><span>Nothing here yet.</span><b>Build the first one.</b><span>It takes a minute or two.</span></>, keys: <>
        <button type="button" data-make className={START_TEST} onClick={() => t.setMaking('new')}><KeyWords n="pencil" t="Build a test" /></button>
        <button type="button" data-my-tests className={SHOW_ME} disabled={!mine.length} onClick={() => t.setMaking('list')}><KeyWords n="list" t={mine.length ? `My tests (${mine.length})` : 'My tests'} /></button></> } : undefined}
      about={n => all[n].id === 'custom' ? aboutCustom(t.op as COp, shields, n, t.history.filter(h => h.level === 'custom').map(h => ({ ...h, time: formatElapsed(h.ms) }))) : aboutTest({ shields, level: n, answer: answerOf(t.op, plus || t.op === 'div' || t.op === 'frac'), timer: `${FIRST_MINUTES} minutes`, same: true, past: t.history.filter(h => h.level === all[n].id).map(h => ({ ...h, time: formatElapsed(h.ms) })) })}
      fitKey={`${plus}${t.op}`} timer={timer(t)} options={picks(t)} plain={{ options: picks(FIRST_PICKS), timer: timer(FIRST_PICKS) }} note={timeNote({ on: t.timerOn, short: tooShort, perQ, count: t.count, grade, avg })}
      last={t.history.map(h => { const l = levelOf(h.level); return { at: h.at, body: <>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · <span style={{ color: l?.color }}>{l?.label}{h.name ? ` · ${h.name}` : ''}</span> · <b>{h.score} / {h.total}</b> · {formatElapsed(h.ms)}{h.float ? ' · float' : ''}{h.dm ? ' · decimals' : ''}{h.sg ? ' · + / −' : ''}{h.choice ? ' · choice' : ''}{h.timeUp ? " · time's up" : ''}</> }; })} />
  );
}
