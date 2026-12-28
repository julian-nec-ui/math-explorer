"use client";

import { useMemo, type ReactElement } from 'react';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import { LEVELS, type Op } from './model/additionModel';
import { MAX_MINUTES, MIN_MINUTES, type AdditionTest } from './useAdditionTest';
import { Stepper } from './testUi';
import { useGrade, gradeSuffix, manyQuestions } from '../roadmap/grades';
import { COUNTS, LevelReel, shieldsFrom } from './reel/LevelReel';
import { ReelOption } from './reel/ReelOption';
import { basicWords } from './reel/basicWords';

// (it. 895, Julian — macheta de386fd5) the least time a timer should give, from the number of questions: seconds for one
// question in the child's grade (1st 20 s, 2nd 15 s, 3rd 12 s, later 12 s; no grade 15 s — our estimate), more for the
// harder levels (more digits, carries)
const PER_Q: Record<number, number> = { 1: 20, 2: 15, 3: 12 };
const LEVEL_X: Record<string, number> = { beginner: 1, medium: 1.5, advanced: 2, pro: 2.5 };
const mmss = (sec: number) => `${Math.floor(sec / 60)} min${sec % 60 ? ` ${Math.round(sec % 60)} s` : ''}`;
const TAB: Record<Op, string> = { add: 'addition', sub: 'subtraction', mul: 'multiplication', div: 'division', frac: 'fractions' };

// (it. 1151, Julian) the levels on the drum, as every other subject (reel/LevelReel.tsx); beside it the test's own choices: how the answers
// are given, which numbers, the timer
export function Setup({ t, back = false }: { t: AdditionTest; back?: boolean }): ReactElement {
  const grade = useGrade(), dm = t.divResult === 'decimals';
  const shields = useMemo(() => shieldsFrom(basicWords(t.op, { float: t.float, dm, signs: t.fracSigns }), LEVELS), [t.op, t.float, dm, t.fracSigns]);
  const perQ = (grade ? PER_Q[grade] ?? 12 : 15) * (LEVEL_X[t.level] ?? 1);
  const least = Math.round(t.count * perQ);
  const tooShort = t.timerOn && t.minutes * 60 < least;
  // (it. 895) the child's own pace: the last (up to 3) tests of this level without a timer → a timer to start with. (it. 1151: tests of
  // 10, 15 or 20 questions, so by the time of one question)
  const own = t.history.filter(h => !h.timed && !h.timeUp && h.level === t.level && h.total > 0).slice(0, 3);
  const avg = own.length ? own.reduce((n, h) => n + h.ms / h.total, 0) / own.length / 1000 * t.count : null;
  const plus = (t.op === 'add' || t.op === 'sub') && !!t.setFloat;
  return (
    <LevelReel shields={shields} level={LEVELS.findIndex(l => l.id === t.level)} onLevel={n => { t.setLevel(LEVELS[n].id); t.setCount(COUNTS[0]); }} count={t.count} onCount={t.setCount} more={manyQuestions(TAB[t.op], grade)}
      time={t.timerOn ? `${t.minutes} minute${t.minutes === 1 ? '' : 's'}` : 'No time limit'} hint="Write the answers or pick them, with a timer or without." spin={!back} onStart={t.start} onShow={t.showMe}
      fitKey={`${plus}${t.op}${t.timerOn}${tooShort}${t.timerOn && avg !== null}`}
      options={<>
        <ReelOption name="Answers" value={t.mode} set={t.setMode} of={[{ v: 'write', label: 'Write it' }, { v: 'choice', label: 'Multiple choices', short: 'Pick one' }]} />
        {/* (it. 328, Julian) whole numbers or numbers with a decimal point */}
        {plus && <ReelOption name="Numbers" value={t.float} set={f => t.setFloat?.(f)} of={[{ v: false, label: 'Whole' }, { v: true, label: 'Decimal' }]} />}
        {/* (it. 309, Julian) division: the result with a remainder, or going on after the point (up to 3 decimals) */}
        {t.op === 'div' && <ReelOption name="Result" value={t.divResult} set={t.setDivResult} of={[{ v: 'remainder', label: 'Remainder', title: 'The quotient and what is left over (59 : 7 = 8 r 3)' }, { v: 'decimals', label: 'Decimals', title: 'Go on after the point, up to 3 decimals (59 : 7 = 8.428)' }]} />}
        {/* (it. 313, Julian) fractions: positive only, or each with its sign as in Learning */}
        {t.op === 'frac' && <ReelOption name="Numbers" value={t.fracSigns} set={t.setFracSigns} of={[{ v: false, label: 'Positive', title: 'Positive fractions only' }, { v: true, label: '+ / −', title: 'Each fraction with its sign: (−2/3) + (+1/4)' }]} />}
        <ReelOption name="Timer" value={t.timerOn} set={t.setTimerOn} of={[{ v: false, label: 'No time' }, { v: true, label: 'Timer' }]}>
          {t.timerOn && (
            <div className="mins">
              <Stepper label="One minute less" onClick={() => t.setMinutes(t.minutes - 1)} disabled={t.minutes <= MIN_MINUTES}>−</Stepper>
              <SevenSeg text={formatElapsed(t.minutes * 60_000)} label={`Time for the test: ${t.minutes} minute${t.minutes === 1 ? '' : 's'}`} />
              <Stepper label="One minute more" onClick={() => t.setMinutes(t.minutes + 1)} disabled={t.minutes >= MAX_MINUTES}>+</Stepper>
            </div>
          )}
        </ReelOption>
        {/* (it. 895) too little time for the grade: a warning (the parent can still start) */}
        {tooShort && (
          <p role="note" className="note rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-[0.8rem] leading-snug text-amber-100">
            <b className="text-amber-300">Too little time{grade ? ` for ${grade}${gradeSuffix(grade)} Grade` : ''}.</b> For {t.count} questions we suggest at least <b className="text-amber-300">{mmss(least)}</b>, about {Math.round(perQ)} seconds each. You can still start.
          </p>
        )}
        {/* (it. 895) the child's own pace (tests of this level without a timer): a timer to begin with */}
        {t.timerOn && avg !== null && (
          <p role="note" className="note rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-[0.8rem] leading-snug text-sky-100">
            The last {own.length === 1 ? 'test' : `${own.length} tests`} without a timer: about <b className="text-sky-300">{mmss(Math.max(1, Math.round(avg)))}</b> for {t.count} questions. Try <b className="text-sky-300">{Math.ceil(avg / 60)} minute{Math.ceil(avg / 60) === 1 ? '' : 's'}</b>, then a little less each time.
          </p>
        )}
      </>}
      last={t.history.map(h => { const l = LEVELS.find(x => x.id === h.level); return { at: h.at, body: <>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · <span style={{ color: l?.color }}>{l?.label}</span> · <b>{h.score} / {h.total}</b> · {formatElapsed(h.ms)}{h.float ? ' · float' : ''}{h.dm ? ' · decimals' : ''}{h.sg ? ' · + / −' : ''}{h.choice ? ' · choice' : ''}{h.timeUp ? " · time's up" : ''}</> }; })} />
  );
}
