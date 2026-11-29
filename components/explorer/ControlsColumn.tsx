"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactElement, type ReactNode, type RefObject } from 'react';
import { CountDrum, REM_PX, STEP_DELAYS_MS, toRem, type NumberType } from '../math/shared';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import type { DivisionMethod, DivisionResult } from '../operations/basic/DivisionBoard';
import { BOARD_LIFT, COL_DROP, DRUM_BOX_H, EDGE_5 } from './constants';
import type { Problem } from './useProblem';

// Integer / Float / Redo (+ the decimal method in division, + the decimal places for floats). From md up: on the line of the first operand (N1), aligned with the left edge of the canvas
// (N1's cells start 60px down the board area: 16px padding + 44px, so this is centred on them).
// On a phone: a normal row above the board (the inline `top` only applies when positioned)
// The step delay's drum sits 6px further right than the column's edge (Julian), and the buttons whose right side is on
// that edge (FLOAT, Redo, Pause, and in division CLASSIC, EQUAL DECIMALS and DECIMALS) reach out the same 6px, so they
// all end in line with it
const EDGE_3 = 'md:-mr-[6px]';
const LAND_QUERY = '(min-width: 48rem) and (max-height: 37.49rem)';
const subscribeLand = (cb: () => void) => { const q = window.matchMedia(LAND_QUERY); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb); };

export function ControlsColumn({ colRef, cell, timerGap, elapsed, problem, isAnimating, paused, stepDelay, setStepDelay, onTogglePause, canPrev, canNext, onPrev, onNext, seeking, band, testing = false, timeLabel = 'Time elapsed' }: {
  colRef: RefObject<HTMLDivElement | null>; cell: number; timerGap: number; elapsed: number; problem: Problem; isAnimating: boolean;
  paused: boolean; stepDelay: number; setStepDelay: (v: number) => void;
  // (Julian) 'Time left' in a test with a timer (then `elapsed` is the time left)
  timeLabel?: string;
  onTogglePause: () => void;
  canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void; seeking: boolean;
  // Testing mode (Julian): no step delay and no Pause there, for now
  testing?: boolean;
  // The control band, when it doesn't fit on the title's row (null otherwise)
  band: ReactNode;
}): ReactElement {
  void timerGap; // (the timer now sits a fixed 25px above the drums' box)
  // From md up, except in fractions (Julian): the buttons come down, INTEGER / FLOAT's top on the line under the
  // operands (division: on its =), so they keep clear of the digit-count drums on the board. Measured on the page (the board's `data-opline`), again after every render, resize and transition
  const defaultTop = 60 - BOARD_LIFT + COL_DROP + (2 * cell + 34 - DRUM_BOX_H) / 2;
  const [lineTop, setLineTop] = useState<number | null>(null);
  const followLine = problem.activeOp !== 'fractions';
  useLayoutEffect(() => {
    const measure = () => {
      const col = colRef.current, parent = col?.offsetParent as HTMLElement | null;
      const line = document.querySelector('[data-opline]'), anchor = col?.querySelector('[data-colanchor]');
      if (!col || !parent || !line || !anchor || !followLine || getComputedStyle(col).position !== 'absolute') { setLineTop(null); return; }
      const k = REM_PX / (parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX);
      const l = line.getBoundingClientRect(), a = anchor.getBoundingClientRect(), c = col.getBoundingClientRect();
      // INTEGER / FLOAT's top edge 32px under the line's top edge (Julian); division's = is a glyph: on its middle
      const ly = line.getAttribute('data-opline') === 'center' ? l.top + l.height / 2 : l.top;
      const top = Math.round(((ly - parent.getBoundingClientRect().top - (a.top - c.top)) * k + 32) * 2) / 2; // 32px under it (Julian: 25, then 7px lower)
      setLineTop(prev => (prev !== null && Math.abs(prev - top) < 0.5 ? prev : top));
    };
    measure();
    window.addEventListener('resize', measure);
    document.addEventListener('transitionend', measure, true);
    return () => { window.removeEventListener('resize', measure); document.removeEventListener('transitionend', measure, true); };
  });
  // Phone (Julian): the step delay's drum ends exactly under the elapsed time's last digit (the tenths); the whole
  // step delay group (label, 15px, drum) moves with it. Measured on the page (screen px; tolerance, not ===)
  const sdRef = useRef<HTMLDivElement>(null);
  const [sdShift, setSdShift] = useState(0);
  // (and Prev / Next, Julian: Next ends there too, the pair moved right; Pause stays at the left)
  const navRef = useRef<HTMLDivElement>(null);
  const [navShift, setNavShift] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const g = sdRef.current, drum = g?.querySelector('.rounded-md'), nav = navRef.current;
      const timer = [...document.querySelectorAll('[role="timer"]')].find(t => t.getBoundingClientRect().width > 0);
      // (not on a phone held sideways: there the timer sits at the column's left, the group just after FLOAT)
      // (and not while the group isn't shown — testing mode: nothing to measure, and measuring it looped)
      if (!g || !drum || !nav || !timer || !g.offsetParent || getComputedStyle(g).position !== 'absolute' || window.matchMedia('(min-width: 48rem)').matches) {
        setSdShift(prev => (prev === 0 ? prev : 0)); setNavShift(prev => (prev === 0 ? prev : 0)); return;
      }
      const right = timer.getBoundingClientRect().right;
      // (without the slide it may be in — learning coming back, Julian: it slides in from the left; `translate`, used
      // here, is apart from that `transform`)
      const t = getComputedStyle(g).transform;
      const slide = t && t !== 'none' ? new DOMMatrix(t).m41 : 0;
      const d = right - (drum.getBoundingClientRect().right - slide);
      setSdShift(prev => (Math.abs(d) < 0.5 ? prev : Math.round((prev + d) * 2) / 2));
      const n = right - nav.getBoundingClientRect().right;
      setNavShift(prev => (Math.abs(n) < 0.5 ? prev : Math.round((prev + n) * 2) / 2));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });
  // (fractions: where it always was, 7px lower like the others — Julian)
  // (a phone held sideways, Julian: at the top, beside the board, all of it on the screen)
  const land = useSyncExternalStore(subscribeLand, () => window.matchMedia(LAND_QUERY).matches, () => false);
  const colTop = land ? 4 : followLine && lineTop !== null ? lineTop : defaultTop + 7;
  const { activeOp, numberTypes, divisionMethod, effectiveDivisionResult, effectiveDecimals, changeDecimals, chooseType, chooseDivisionMethod, chooseDivisionResult } = problem;
  return (
    <div ref={colRef} className={`flex flex-col gap-2 w-full md:w-max md:max-w-60 md:absolute md:left-0 land:w-[22rem]! land:max-w-none! ${EDGE_5} md:z-10`} style={toRem({ top: colTop })}>
      {/* INTEGER | FLOAT (Redo is gone: Explain to Me starts from the beginning anyway, Julian), then in division
          CLASSIC and EQUAL DECIMALS, each on its own row: everything as wide as the drums' box (Julian) */}
      {/* On a phone (under md) the column is a normal row above the board: the elapsed time on its own line, at the top,
          centred */}
      <div className="flex md:hidden land:flex! land:justify-start items-center justify-center gap-2">
        <span aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap text-zinc-400">{timeLabel}</span>
        {/* the digits 10% smaller on a phone (Julian) */}
        <div className="[zoom:0.9]"><SevenSeg text={formatElapsed(elapsed)} label={`${timeLabel} ${formatElapsed(elapsed)}`} /></div>
      </div>
      {/* As wide as its widest row (on a phone too, Julian: FLOAT ends in line with the step delay's drum, not at the
          screen's edge) */}
      {/* (Julian) on a phone 4px lower: 5px between the elapsed time's digits and the step delay's drum, as between the drum and Pause / Prev / Next */}
      <div className="relative grid w-max grid-cols-[auto_1fr] gap-2 phone:mt-1">
      {/* Elapsed time (Julian), tablet / desktop: first, where INTEGER / FLOAT were (its top is what the column lines up
          with the line under the operands, data-colanchor), everything else under it. TIME ELAPSED over the digits, both
          centred on the buttons; placed absolutely in a row as tall as they are, so the timer (a little wider than the
          buttons) never widens the column. On a phone the timer has its own row at the top (above) */}
      {/* (Julian) Its digits start at the same left edge as the title's first letter, INTEGER, STEP DELAY and Pause, and
          INTEGER / FLOAT are 10px further down than before (mb: 4px + 10px) */}
      <div data-colanchor className={`hidden md:block land:hidden! col-span-2 ${EDGE_3} relative h-[2.6875rem] mb-[14px]`}>
        <div className="absolute left-0 top-0 flex flex-col items-start gap-1.5">
          <span aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap text-zinc-400">{timeLabel}</span>
          {/* (fractions: the column stands beside the fractions' drums, so the digits are 15% smaller there, to end before
              them) */}
          <div className={followLine ? '' : '[zoom:0.85]'}><SevenSeg text={formatElapsed(elapsed)} label={`${timeLabel} ${formatElapsed(elapsed)}`} /></div>
        </div>
      </div>
      {/* How many digits each number has: now on the board, next to each number (see OperandDrum) */}
      {/* Fractions are made of whole numbers: no INTEGER / FLOAT there (Julian). From desk up the rest moves up into their
          row; on a phone their room stays (empty), so the step delay keeps its place on that row, under the elapsed time */}
      {(['integer', 'float'] as NumberType[]).map(t => {
        const active = numberTypes[activeOp] === t;
        return (
          <button
            type="button"
            disabled={isAnimating || activeOp === 'fractions'}
            aria-hidden={activeOp === 'fractions' || undefined}
            key={t}
            onClick={() => chooseType(t)}
            className={`whitespace-nowrap px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:-translate-y-px hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none ${t === 'float' ? EDGE_3 : ''} ${activeOp === 'fractions' ? 'invisible desk:hidden' : ''} ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 hover:bg-cyan-500/20' : 'border-zinc-700 text-zinc-500 hover:border-cyan-700 hover:text-cyan-300'}`}
          >
            {t.toUpperCase()}
          </button>
        );
      })}
      {/* Step delay (Julian; on a phone the drum sits 15px after its label, from md up at the column's right edge): extra time after each explanation step, 0 / 0.5 / 1 / 1.5 / 2 s, on a drum like the digit
          counts (it stops at 0 and 2); the label left-aligned with INTEGER, the drum right-aligned with FLOAT. Unlike
          the other controls it works while an explanation runs: the step under way finishes as it was, the
          next ones take the new delay */}
      {/* (Julian) On a phone it sits on INTEGER / FLOAT's row, 1rem after FLOAT, centred on it (out of the grid, so the
          column stays as wide as INTEGER / FLOAT); Pause comes under it, 4px below the drum */}
      <div data-enter className={`${testing ? 'hidden!' : ''} col-span-2 mt-1 flex items-center justify-start gap-[0.9375rem] desk:justify-between desk:gap-0 phone:absolute phone:mt-0 phone:top-0 phone:left-[calc(100%+1rem)] phone:h-[1.625rem] phone:whitespace-nowrap`} style={sdShift ? { translate: `${sdShift}px 0` } : undefined} ref={sdRef} role="group" aria-label="Step delay">
        <span className="text-[8.8px] font-bold uppercase whitespace-nowrap text-cyan-500">Step delay</span>
        <div className="relative desk:left-[6px]">
          <CountDrum
            value={stepDelay}
            min={0}
            max={STEP_DELAYS_MS.length - 1}
            onChange={setStepDelay}
            color="cyan"
            label={`Step delay: ${STEP_DELAYS_MS[stepDelay] / 1000} seconds`}
            format={i => String(STEP_DELAYS_MS[i] / 1000)}
            // The 2 alone looks smaller than 0.5 / 1.5 at the same size: 7% bigger (Julian)
            textStyle={i => (STEP_DELAYS_MS[i] === 2000 ? { fontSize: '26.75px' } : undefined)}
          />
        </div>
      </div>
      {/* (Julian) On a phone: 4px between the step delay, Pause, Prev / Next and the Explain to Me band (the grid's 8px
          gap minus 4px), to win room below */}
      {/* (Julian) On a phone Pause, Prev and Next share one row (from md up Prev / Next stay under Pause, 12px lower). On a
          phone the row doesn't widen the column (w-0, the buttons go on past it), so INTEGER / FLOAT keep their width */}
      <div className={`col-span-2 ${EDGE_3} mt-1 flex gap-2 phone:w-0 desk:flex-col desk:gap-3`}>
      {/* Pause / Resume (Julian): freezes the explanation exactly where it is, and goes on from there. Amber
          (Pause) / green (Resume), darker, a metallic gradient from left to right, slightly 3D, with a shadow; pressed, it sinks in and springs
          back. Only while an explanation runs */}
      <button data-enter
        type="button"
        onClick={onTogglePause}
        disabled={!isAnimating || seeking}
        aria-pressed={paused}
        title={paused ? 'Go on from here' : 'Stop for a moment, exactly here'}
        className={`${testing ? 'hidden!' : ''} shrink-0 phone:min-w-[6.75rem] flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-black uppercase tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100 ${paused ? 'border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]' : 'border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]'}`}
      >
        {paused ? (
          <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true"><rect x="2.5" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /><rect x="7" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /></svg>
        )}
        {paused ? 'Resume' : 'Pause'}
      </button>
      {/* (testing mode: not here — the test has its own «» beside "Question N / 18", Julian) */}
      {/* Prev / Next (Julian): under Pause, made exactly like it (the same 3D look, shadows, push), #104070 with a #40668c metallic gradient, white text and double chevrons.
          While paused, or once the explanation is finished: one step back / on (see prevStep / nextStep) */}
      <div ref={navRef} className={`${testing ? 'hidden!' : ''} shrink-0 grid grid-cols-2 gap-2`} style={navShift ? { translate: `${navShift}px 0` } : undefined}>
        {([['prev', 'Prev', canPrev, onPrev, 'One step back'], ['next', 'Next', canNext, onNext, 'One step on']] as const).map(([k, label, can, go, hint]) => (
          <button
            key={k}
            type="button"
            onClick={go}
            disabled={!can}
            title={hint}
            aria-label={hint}
            className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#0a2a4a] bg-linear-[90deg,#0c3460_0%,#104070_30%,#40668c_55%,#185082_78%,#0b2f56_100%] text-white text-xs font-black uppercase tracking-[1.5px] text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100`}
          >
            {k === 'prev' && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
            {label}
            {k === 'next' && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </button>
        ))}
      </div>
      </div>
      {/* Division only: how the decimal points are moved before dividing (the grid's second row) */}
      {activeOp === 'division' ? (
        <div className="contents land:grid! land:grid-cols-[10.25rem_10.25rem] land:col-span-2 land:w-0 land:gap-2" role="group" aria-label="Decimal method">
          {/* (Julian) on a phone held sideways two by two under Pause, as wide as the column (out of the grid's columns, so INTEGER / FLOAT keep their width) */}
          {([
            ['classic', 'CLASSIC', 'Move the decimal point by the divisor’s decimal places, so the divisor becomes a whole number'],
            ['equalize', 'EQUAL DECIMALS', 'Give both numbers the same number of decimal places, so both become whole numbers'],
          ] as [DivisionMethod, string, string][]).map(([m, label, hint]) => {
            const active = divisionMethod === m;
            return (
              <button
                type="button"
                key={m}
                disabled={isAnimating}
                title={hint}
                aria-pressed={active}
                onClick={() => chooseDivisionMethod(m)}
                className={`col-span-2 land:col-span-1 ${EDGE_3} land:mr-0! whitespace-nowrap px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:-translate-y-px hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 hover:bg-cyan-500/20' : 'border-zinc-700 text-zinc-500 hover:border-cyan-700 hover:text-cyan-300'}`}
              >
                {label}
              </button>
            );
          })}
          {/* The result: with a remainder or with decimals (Julian), side by side */}
          {([
            ['remainder', 'REMAINDER', 'Stop at the units: the quotient is a whole number and what is left over is the remainder'],
            ['decimals', 'DECIMALS', 'Go on after the decimal point: the quotient gets up to 3 decimal places'],
          ] as [DivisionResult, string, string][]).map(([r, label, hint]) => {
            const active = effectiveDivisionResult === r;
            const locked = r === 'remainder' && numberTypes.division === 'float';
            return (
              <button
                type="button"
                key={r}
                disabled={isAnimating || locked}
                title={locked ? 'Numbers with decimals always give a result with decimals' : hint}
                aria-pressed={active}
                onClick={() => chooseDivisionResult(r)}
                className={`whitespace-nowrap px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:-translate-y-px hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2 ${r === 'decimals' ? EDGE_3 : ''} ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 hover:bg-cyan-500/20' : 'border-zinc-700 text-zinc-500 hover:border-cyan-700 hover:text-cyan-300'}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
      </div>
      {/* FLOAT: how many decimal places each number gets (0 to 4); 5px of extra space above */}
      {/* (Julian) not in a test: there the level sets the decimals */}
      {numberTypes[activeOp] === 'float' && !testing && (
        <div className="mt-1.25 flex flex-col gap-1.5" role="group" aria-label="Decimal places">
          {(['n1', 'n2'] as const).map(w => {
            const d = effectiveDecimals(w);
            const step = 'w-6.5 h-6.5 flex items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 text-sm font-bold leading-none transition-all hover:-translate-y-px hover:border-cyan-700 hover:text-cyan-300 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300';
            return (
              <div key={w} className="flex items-center gap-2">
                {/* 5px more between the label and the − button (mr-1.25 on top of the row's 8px gap) */}
                <span className={`w-22 shrink-0 mr-1.25 text-[8px] font-bold uppercase whitespace-nowrap ${w === 'n1' ? 'text-cyan-500' : 'text-pink-500'}`}>{w.toUpperCase()} Decimals</span>
                <button type="button" className={step} onClick={() => changeDecimals(w, -1)} disabled={isAnimating || d <= 0} aria-label={`Fewer decimal places in ${w.toUpperCase()}`}>−</button>
                <span className={`w-6.5 text-center text-xs font-bold ${w === 'n1' ? 'text-cyan-400' : 'text-pink-400'}`} aria-live="polite">{d}</span>
                <button type="button" className={step} onClick={() => changeDecimals(w, 1)} disabled={isAnimating || d >= 4} aria-label={`More decimal places in ${w.toUpperCase()}`}>+</button>
              </div>
            );
          })}
        </div>
      )}
      {/* The control band, when it doesn't fit on the title's row: under the controls, 20px apart (the 8px gap
          plus mt-3), exactly as wide as they are (w-0 min-w-full: it takes the column's width, never widens it). Phone: one row of three. From md up: Explain to Me on its own row,
          New Numbers and Stop under it */}
      {band}
    </div>
  );
}
