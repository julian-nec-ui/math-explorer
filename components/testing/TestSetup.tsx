"use client";

import { type ReactElement } from 'react';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import { decimalsLabel, groupLabel, groupsOf, groupSize, LEVELS } from './model/additionModel';
import { MAX_MINUTES, MIN_MINUTES, type AdditionTest } from './useAdditionTest';
import { LABEL, PICKED_SEG, SHOW_ME, START_TEST, Stepper, TIGHT } from './testUi';
import { useGrade, gradeSuffix } from '../roadmap/grades';

// (it. 895, Julian — macheta de386fd5) the least time a timer should give, from the number of questions: seconds for one
// question in the child's grade (1st 20 s, 2nd 15 s, 3rd 12 s, later 12 s; no grade 15 s — our estimate), more for the
// harder levels (more digits, carries)
const PER_Q: Record<number, number> = { 1: 20, 2: 15, 3: 12 };
const LEVEL_X: Record<string, number> = { beginner: 1, medium: 1.5, advanced: 2, pro: 2.5 };
const mmss = (sec: number) => `${Math.floor(sec / 60)} min${sec % 60 ? ` ${Math.round(sec % 60)} s` : ''}`;
export function Setup({ t, back = false }: { t: AdditionTest; back?: boolean }): ReactElement {
  const groups = groupsOf(t.level, t.float, t.op);
  const retake = t.retakeOf !== null;
  const grade = useGrade();
  const count = groups.reduce((n, g) => n + groupSize(g), 0);
  const perQ = (grade ? PER_Q[grade] ?? 12 : 15) * (LEVEL_X[t.level] ?? 1);
  const least = Math.round(count * perQ);
  const tooShort = t.timerOn && t.minutes * 60 < least;
  // (it. 895) the child's own pace: the last (up to 3) tests of this level without a timer → a timer to start with
  const own = t.history.filter(h => !h.timed && !h.timeUp && h.level === t.level).slice(0, 3);
  const avg = own.length ? own.reduce((n, h) => n + h.ms, 0) / own.length / 1000 : null;
  return (
    // (Julian) back here from Show me how, a test or its result: it comes in from the left, wiping over to the right (1s)
    <div className={`${back ? 'animate-wipe-in ' : ''}flex flex-col gap-4 sm:gap-5`}>
      {/* (Julian) on a phone Start test comes right after the level and the timer, high enough to be seen at once; the list
          of the additions and the last results come after it */}
      {/* (Julian) a retake shows only the answers (written / multiple choice), the timer and Start test */}
      {!retake && <div className="@container flex flex-col gap-2">
        <span className={LABEL}>Level</span>
        {/* (Julian) the four levels all as wide as the widest: in one row where it fits (desktop, tablet), else two by two */}
        {/* (Julian) like the band keys of an old radio: one block of keys touching each other, no borders — each one raised
            (dark, lit on top, shaded below), its name in its level's colour; the picked one is pushed in and stays in, filled
            with its colour, its name white; picking another pops it back out */}
        <div className="grid grid-cols-2 @min-[30rem]:grid-cols-4 @min-[30rem]:w-max rounded-lg overflow-hidden bg-[#0c0d10] p-[3px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),0_1px_0_rgba(255,255,255,0.06)]" role="radiogroup" aria-label="Level">
          {LEVELS.map(l => {
            const on = t.level === l.id;
            return (
              <button key={l.id} type="button" role="radio" aria-checked={on} disabled={!l.ready} title={l.ready ? undefined : 'Coming soon'}
                onClick={() => t.setLevel(l.id)}
                style={on
                  ? { color: '#ffffff', background: `radial-gradient(ellipse 70% 85% at 50% 50%, color-mix(in srgb, ${l.color} 50%, black) 0%, color-mix(in srgb, ${l.color} 72%, black) 45%, ${l.color} 100%)`, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.45), inset 0 -1px 0 rgba(255,255,255,0.18), inset 1px 0 1px rgba(0,0,0,0.3), inset -1px 0 1px rgba(0,0,0,0.3)', textShadow: '0 1px 2px rgba(0,0,0,0.65)' }
                  : { color: l.color }}
                className={`relative rounded-[0.09rem] px-3 py-2 text-xs font-black uppercase tracking-[1.5px] cursor-pointer disabled:cursor-default disabled:opacity-40 transition-[translate,background,box-shadow,color] duration-150 ease-out ${on
                  ? 'translate-y-[0.045rem]'
                  : 'bg-linear-[180deg,#363b43_0%,#272b31_45%,#1d2025_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-3px_0_rgba(0,0,0,0.45),inset_1px_0_0_rgba(255,255,255,0.05),inset_-1px_0_0_rgba(0,0,0,0.6)] hover:brightness-125 active:translate-y-[0.045rem]'}`}>
                {l.label}{!l.ready && <span className="hidden sm:inline ml-1.5 normal-case tracking-normal font-semibold text-zinc-500">soon</span>}
              </button>
            );
          })}
        </div>
      </div>}
      <div className="flex flex-col gap-2">
        <span className={LABEL}>Answers</span>
        <div className="flex">
          <div className="flex rounded-lg border border-zinc-700 overflow-hidden" role="radiogroup" aria-label="Answers">
            {(['write', 'choice'] as const).map(m => (
              <button key={m} type="button" role="radio" aria-checked={t.mode === m} onClick={() => t.setMode(m)}
                className={`max-sm:px-[0.3rem] sm:px-3 py-1.5 text-xs font-black uppercase max-sm:tracking-normal sm:tracking-[1.5px] cursor-pointer whitespace-nowrap rounded-[0.4rem] ${t.mode === m ? PICKED_SEG : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'}`}>
                {/* (Julian) the whole name on a phone too (there: tighter letters) */}{m === 'write' ? 'Write it' : 'Multiple choices'}
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* (it. 328, Julian) whole numbers or numbers with a decimal point — here, with the test's other choices (it was in
          the controls column, outside the test) */}
      {(t.op === 'add' || t.op === 'sub') && t.setFloat && !retake && (
        <div className="flex flex-col gap-2">
          <span className={LABEL}>Numbers</span>
          <div className="flex">
            <div className="flex rounded-lg border border-zinc-700 overflow-hidden" role="radiogroup" aria-label="Numbers">
              {([false, true] as const).map(f => (
                <button key={String(f)} type="button" role="radio" aria-checked={t.float === f} onClick={() => t.setFloat?.(f)}
                  className={`max-sm:px-[0.3rem] sm:px-3 py-1.5 text-xs font-black uppercase max-sm:tracking-normal sm:tracking-[1.5px] cursor-pointer whitespace-nowrap rounded-[0.4rem] ${t.float === f ? PICKED_SEG : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'}`}>
                  {f ? 'Decimal' : 'Whole'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* (it. 309, Julian) division: the result with a remainder, or going on after the point (up to 3 decimals) */}
      {t.op === 'div' && !retake && (
        <div className="flex flex-col gap-2">
          <span className={LABEL}>Result</span>
          <div className="flex">
            <div className="flex rounded-lg border border-zinc-700 overflow-hidden" role="radiogroup" aria-label="Result">
              {(['remainder', 'decimals'] as const).map(m => (
                <button key={m} type="button" role="radio" aria-checked={t.divResult === m} onClick={() => t.setDivResult(m)}
                  title={m === 'remainder' ? 'The quotient and what is left over (59 : 7 = 8 r 3)' : 'Go on after the point, up to 3 decimals (59 : 7 = 8.428)'}
                  className={`max-sm:px-[0.3rem] sm:px-3 py-1.5 text-xs font-black uppercase max-sm:tracking-normal sm:tracking-[1.5px] cursor-pointer whitespace-nowrap rounded-[0.4rem] ${t.divResult === m ? PICKED_SEG : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'}`}>
                  {m === 'remainder' ? 'Remainder' : 'Decimals'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* (it. 313, Julian) fractions: positive only, or each with its sign as in Learning */}
      {t.op === 'frac' && !retake && (
        <div className="flex flex-col gap-2">
          <span className={LABEL}>Numbers</span>
          <div className="flex">
            <div className="flex rounded-lg border border-zinc-700 overflow-hidden" role="radiogroup" aria-label="Numbers">
              {([false, true] as const).map(on => (
                <button key={String(on)} type="button" role="radio" aria-checked={t.fracSigns === on} onClick={() => t.setFracSigns(on)}
                  title={on ? 'Each fraction with its sign: (−2/3) + (+1/4)' : 'Positive fractions only'}
                  className={`max-sm:px-[0.3rem] sm:px-3 py-1.5 text-xs font-black uppercase max-sm:tracking-normal sm:tracking-[1.5px] cursor-pointer whitespace-nowrap rounded-[0.4rem] ${t.fracSigns === on ? PICKED_SEG : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'}`}>
                  {on ? '+ / −' : 'Positive'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* (Julian) the list of the additions, title too, all in the picked level's colour, a little bigger */}
      {!retake && <div className="flex flex-col gap-2 max-md:order-1" style={{ color: LEVELS.find(l => l.id === t.level)?.color }}>
        <span className="text-[12px] font-bold uppercase tracking-wider">{groups.reduce((n, g) => n + groupSize(g), 0)} {t.op === 'sub' ? 'subtractions' : t.op === 'mul' ? 'multiplications' : t.op === 'div' ? 'divisions' : t.op === 'frac' ? 'fractions' : 'additions'}{t.float && (t.op === 'add' || t.op === 'sub') ? ` · ${decimalsLabel(t.level)}` : ''}</span>
        <ol className="grid grid-cols-1 sm:grid-cols-[auto_auto] sm:justify-start gap-x-10 gap-y-1 text-[0.95rem]">
          {groups.map((g, i) => (
            <li key={i}><span className="font-bold">{groupSize(g)} ×</span> {groupLabel(g, t.op, t.divResult === 'decimals')}</li>
          ))}
        </ol>
      </div>}
      <div className="flex flex-col gap-2">
        <span className={LABEL}>Timer</span>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex rounded-lg border border-zinc-700 overflow-hidden" role="radiogroup" aria-label="Timer">
            {[false, true].map(on => (
              <button key={String(on)} type="button" role="radio" aria-checked={t.timerOn === on} onClick={() => t.setTimerOn(on)}
                className={`px-3 py-1.5 text-xs font-black uppercase tracking-[1.5px] cursor-pointer rounded-[0.4rem] ${t.timerOn === on ? PICKED_SEG : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'}`}>
                {on ? 'Timer' : 'No time'}
              </button>
            ))}
          </div>
          {/* (Julian) the time is always shown, with its default (5 minutes); it can be changed with Timer on — with
              No time it is only shown, dimmed, and the test has no limit */}
          <div className={`flex items-center gap-2 transition-opacity ${t.timerOn ? '' : 'opacity-40'}`}>
            <Stepper label="One minute less" onClick={() => t.setMinutes(t.minutes - 1)} disabled={!t.timerOn || t.minutes <= MIN_MINUTES}>−</Stepper>
            <SevenSeg text={formatElapsed(t.minutes * 60_000)} label={`Time for the test: ${t.minutes} minute${t.minutes === 1 ? '' : 's'}`} />
            <Stepper label="One minute more" onClick={() => t.setMinutes(t.minutes + 1)} disabled={!t.timerOn || t.minutes >= MAX_MINUTES}>+</Stepper>
          </div>
        </div>
        {/* (it. 895) too little time for the grade: a warning (the parent can still start) */}
        {tooShort && (
          <p role="note" className="max-w-[30rem] rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-[0.8rem] leading-snug text-amber-100">
            <b className="text-amber-300">Too little time{grade ? ` for ${grade}${gradeSuffix(grade)} Grade` : ''}.</b> For {count} questions we suggest at least <b className="text-amber-300">{mmss(least)}</b> — about {Math.round(perQ)} seconds each. You can still start.
          </p>
        )}
        {/* (it. 895) the child's own pace (tests of this level without a timer): a timer to begin with */}
        {t.timerOn && avg !== null && (
          <p role="note" className="max-w-[30rem] rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-[0.8rem] leading-snug text-sky-100">
            The last {own.length === 1 ? 'test' : `${own.length} tests`} without a timer took <b className="text-sky-300">{mmss(Math.round(avg))}</b>{own.length > 1 ? ' on average' : ''}. Try <b className="text-sky-300">{Math.ceil(avg / 60)} minutes</b>, then a little less each time.
          </p>
        )}
      </div>
      {/* (Julian) Show me how: an animated demo of the level picked — two additions solved step by step, with explanations */}
      <div className="flex flex-wrap items-stretch gap-1.5 sm:gap-2">
        {/* (Julian) Show me how first (left), then Start test — on one line on a phone too (tighter there) */}
        {/* (it. 308) multiplication: its Show me how comes later */}
        <button type="button" className={`${SHOW_ME} ${TIGHT}`} onClick={t.showMe}>Show me how</button>
        <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={t.start}>Start test</button>
      </div>
      {!retake && t.history.length > 0 && (
        <div className="flex flex-col gap-1 max-md:order-2">
          <span className={LABEL}>Last results</span>
          <ul className="text-xs text-zinc-400 flex flex-col gap-0.5">
            {t.history.slice(0, 5).map(h => (
              <li key={h.at}>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {LEVELS.find(l => l.id === h.level)?.label} · <span className="text-zinc-200 font-bold">{h.score} / {h.total}</span> · {formatElapsed(h.ms)}{h.float ? ' · float' : ''}{h.dm ? ' · decimals' : ''}{h.sg ? ' · + / −' : ''}{h.choice ? ' · choice' : ''}{h.timeUp ? " · time's up" : ''}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
