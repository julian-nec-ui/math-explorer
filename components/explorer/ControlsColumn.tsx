"use client";

import type { FracOp } from '../operations/fractions/model';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from 'react';
import { CountDrum, REM_PX, STEP_DELAYS_MS, toRem, type NumberType } from '../math/shared';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import type { DivisionMethod, DivisionResult } from '../operations/basic/DivisionBoard';
import { BOARD_LIFT, COL_DROP, DRUM_BOX_H, EDGE_5 } from './constants';
import type { Problem, SignMode } from './useProblem';
import { FitScale, SlideToggle } from './ModeToggle';

// The two switches' slide: the ease of Learning / Testing, shorter (a small switch)
const TOGGLE_MS = 900;
const TOGGLE_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

// Integer / Float / Redo (+ the decimal method in division, + the decimal places for floats). From md up: on the line of the first operand (N1), aligned with the left edge of the canvas
// (N1's cells start 60px down the board area: 16px padding + 44px, so this is centred on them).
// On a phone: a normal row above the board (the inline `top` only applies when positioned)
// The step delay's drum sits 6px further right than the column's edge (Julian), and the buttons whose right side is on
// that edge (FLOAT, Redo, Pause, and in division CLASSIC, EQUAL DECIMALS and DECIMALS) reach out the same 6px, so they
// all end in line with it
const EDGE_3 = 'md:-mr-[6px]';
const LAND_QUERY = '(min-width: 48rem) and (max-height: 37.49rem)';
const subscribeLand = (cb: () => void) => { const q = window.matchMedia(LAND_QUERY); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb); };

// (Julian, it. 281) The + / − of NATURAL | + / −: drawn, not typed — both bigger and a little bold, and balanced: the minus's
// bar exactly as long (and as thick) as the plus's (the font's + was much smaller than its −). Sized from the label's
// font size as it is really drawn (a browser's minimum font size makes the words bigger than their 10px, and `em` would
// not follow it), so they stay in proportion to NATURAL on every screen
const PM_K = 1.25;
function PlusMinus(): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  const [px, setPx] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setPx(PM_K * (parseFloat(getComputedStyle(el).fontSize) || 10));
  }, []);
  const size = px ? { width: px, height: px } : { width: `${PM_K}em`, height: `${PM_K}em` };
  const icon = (d: string) => (
    <svg viewBox="0 0 12 12" className="block shrink-0 overflow-visible" style={size} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
  return (
    <span ref={ref} className="inline-flex items-center gap-[0.3em] align-middle" aria-label="plus or minus">
      {icon('M1.25 6h9.5M6 1.25v9.5')}
      <span aria-hidden="true" className="opacity-60 font-bold">/</span>
      {icon('M1.25 6h9.5')}
    </span>
  );
}

export function ControlsColumn({ colRef, cell, timerGap, elapsed, problem, isAnimating, stepDelay, setStepDelay, band, under, testing = false, lessons = false, timeLabel = 'Time elapsed' }: {
  colRef: RefObject<HTMLDivElement | null>; cell: number; timerGap: number; elapsed: number; problem: Problem; isAnimating: boolean;
  paused: boolean; stepDelay: number; setStepDelay: (v: number) => void;
  // (Julian) 'Time left' in a test with a timer (then `elapsed` is the time left)
  timeLabel?: string;
  onTogglePause: () => void;
  canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void; seeking: boolean;
  // Testing mode (Julian): no step delay and no Pause there, for now
  testing?: boolean;
  // (it. 316) Lessons: nothing here is used by a lesson — the column is not shown
  lessons?: boolean;
  // The control band, when it doesn't fit on the title's row (null otherwise)
  band: ReactNode;
  // (it. 477, Julian) under the band (desktop, tablet): Multiplication's times table
  under?: ReactNode;
}): ReactElement {
  void timerGap; // (the timer now sits a fixed 25px above the drums' box)
  // From md up, except in fractions (Julian): the buttons come down, INTEGER / FLOAT's top on the line under the
  // operands (division: on its =), so they keep clear of the digit-count drums on the board. Measured on the page (the board's `data-opline`), again after every render, resize and transition
  const defaultTop = 60 - BOARD_LIFT + COL_DROP + (2 * cell + 34 - DRUM_BOX_H) / 2;
  const [lineTop, setLineTop] = useState<number | null>(null);
  // (it. 434, Julian: the space left of the board and above it was unused) Pause / Prev / Next left the column, so it
  // holds only the settings now: it stands at the top, beside the board, in every operation (as fractions did)
  // (it. 436) fractions keep that top: centred on its four drums the column ran into the lower ones on a tablet
  // (probability: no drums, its own default place)
  // (it. 439, Julian) fractions too: NATURAL's top on the first drum's top, the step delay's top on the second's
  const followLine = problem.activeOp !== 'probability';
  // (it. 438) extra room (nominal px) above NATURAL | + / − and above the step delay, so each lines up with its own
  // part of the board (null: none)
  const [rowGaps, setRowGaps] = useState<{ s: number; d: number } | null>(null);
  const sdEl = useRef<HTMLDivElement | null>(null);
  // (it. 439, Julian: the buttons appeared all at once when another operation was chosen) the settings fade in and
  // slide in from the left, in step with the board (not at the first showing)
  const prevOp = useRef(problem.activeOp);
  useEffect(() => {
    if (prevOp.current === problem.activeOp) return;
    prevOp.current = problem.activeOp;
    // (it. 443, Julian: not one row after another) the whole group slides in from the left at once, in step with the
    // numbers dropping in (opDigitIn: 0.75 s after 0.2 s, the same easing)
    gridRef.current?.animate([{ opacity: 0, translate: '-2.5rem 0' }, { opacity: 1, translate: '0 0' }], { duration: 750, delay: 200, easing: 'cubic-bezier(0.33, 0, 0.2, 1)', fill: 'backwards' });
  }, [problem.activeOp]);
  useLayoutEffect(() => {
    const measure = () => {
      // (it. 438, Julian) WHOLE | DECIMAL on the middle of the first drum, NATURAL | + / − on the middle of the last one,
      // the step delay on the line under the numbers (if it is lower). Positions are taken in the layout, apart from
      // any slide the board area or the column is making as it comes in (it. 438, Julian: the column went up and came
      // back down when a tab was chosen — it had been measured on the board while the board was still sliding in)
      const col = colRef.current, parent = col?.offsetParent as HTMLElement | null;
      const off = () => { setLineTop(null); setRowGaps(null); };
      if (!col || !parent || !followLine || getComputedStyle(col).position !== 'absolute') { off(); return; }
      const view = document.querySelector<HTMLElement>('.steps-scroll');
      if (!view || view.offsetParent !== parent) { off(); return; }
      const seen = (e: Element | null | undefined) => { const r = e?.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? r : null; };
      // (a board still sliding in — opBoardIn moves [data-op-board] with `translate`: measured where it will arrive, so
      // the column takes its place at once, while it fades in, it. 439)
      const drumEl = view.querySelector('[data-drum]');
      const slider = drumEl?.closest<HTMLElement>('[data-op-board]');
      const ty = slider ? parseFloat(getComputedStyle(slider).translate.split(' ')[1] ?? '0') || 0 : 0;
      const drums = [...view.querySelectorAll('[data-drum]')].map(seen).filter((r): r is DOMRect => !!r).sort((a, b) => a.top - b.top);
      const whole = seen([...col.querySelectorAll('[aria-label="Whole numbers or numbers with decimals"]')].find(seen));
      const nat = seen([...col.querySelectorAll('[aria-label="Natural numbers or numbers with signs"]')].find(seen));
      // (no drums yet — a new operation's board not drawn yet —: stay where it is, not back to the default place first)
      if (!drums.length || !nat) return;
      const k = REM_PX / (parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX);
      const vr0 = view.getBoundingClientRect(), cr = col.getBoundingClientRect();
      const vr = new DOMRect(vr0.x, vr0.y + ty, vr0.width, vr0.height);
      const mid = (r: DOMRect) => (r.top + r.bottom) / 2;
      const onBoard = (r: DOMRect) => mid(r) - vr.top + view.offsetTop;
      const inCol = (r: DOMRect) => mid(r) - cr.top;
      const g = rowGaps ?? { s: 0, d: 0 };
      const first = whole ?? nat;
      const sd = seen(sdEl.current);
      let top: number, s = 0, d = 0;
      if (problem.activeOp === 'fractions') {
        const topOnBoard = (r: DOMRect) => r.top - vr.top + view.offsetTop;
        top = topOnBoard(drums[0]) - (nat.top - cr.top);
        if (sd && drums.length > 1) d = Math.max(0, topOnBoard(drums[1]) - top - (sd.top - cr.top - g.d / k));
      } else {
        top = onBoard(drums[0]) - inCol(first);
        const natBase = inCol(nat) - g.s / k;
        s = whole && drums.length > 1 ? Math.max(0, onBoard(drums[drums.length - 1]) - top - natBase) : 0;
        // (it. 441, Julian) the step delay's wheel: its top on the top of the line under the numbers (division, whose
        // "line" is its ÷ sign: the middles, as before)
        const lineEl = view.querySelector('[data-opline]'), line = seen(lineEl);
        const sdDrum = seen(sdEl.current?.querySelector('.rounded-md'));
        if (line && sd && sdDrum && lineEl?.getAttribute('data-opline') !== 'center') {
          const topOnBoard = (r: DOMRect) => r.top - vr.top + view.offsetTop;
          d = Math.max(0, topOnBoard(line) - top - (sdDrum.top - cr.top - (g.s + g.d) / k) - s);
        } else d = line && sd ? Math.max(0, onBoard(line) - top - (inCol(sd) - (g.s + g.d) / k) - s) : 0;
      }
      // (it. 448: phone held sideways — the step delay sits beside the toggles (absolute), not under them: no gap for it)
      if (sdEl.current && getComputedStyle(sdEl.current).position === 'absolute') d = 0;
      const r2 = (x: number) => Math.round(x * k * 2) / 2;
      const t = Math.max(0, r2(top));
      setLineTop(prev => (prev !== null && Math.abs(prev - t) < 0.5 ? prev : t));
      setRowGaps(prev => (prev && Math.abs(prev.s - r2(s)) < 0.5 && Math.abs(prev.d - r2(d)) < 0.5 ? prev : { s: r2(s), d: r2(d) }));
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
  useLayoutEffect(() => {
    const measure = () => {
      const g = sdRef.current, drum = g?.querySelector('.rounded-md'), nav = navRef.current;
      const timer = [...document.querySelectorAll('[role="timer"]')].find(t => t.getBoundingClientRect().width > 0);
      // (not on a phone held sideways: there the timer sits at the column's left, the group just after FLOAT)
      // (and not while the group isn't shown — testing mode: nothing to measure, and measuring it looped)
      // (it. 261: no timer in Learning — then the switches' right end, the grid's)
      const ref = timer ?? gridRef.current;
      if (!nav || !nav.offsetParent || !ref || window.matchMedia('(min-width: 48rem)').matches) {
        setSdShift(prev => (prev === 0 ? prev : 0)); return;
      }
      const right = ref.getBoundingClientRect().right;
      // (it. 266: Prev / Next have their own row under Pause on a phone now — no shift)
      // (the step delay now has its own row on an upright phone, ending there by itself: nothing to shift)
      if (!g || !drum || !g.offsetParent || getComputedStyle(g).position !== 'absolute') { setSdShift(prev => (prev === 0 ? prev : 0)); return; }
      // (without the slide it may be in — learning coming back, Julian: it slides in from the left; `translate`, used
      // here, is apart from that `transform`)
      const t = getComputedStyle(g).transform;
      const slide = t && t !== 'none' ? new DOMMatrix(t).m41 : 0;
      const d = right - (drum.getBoundingClientRect().right - slide);
      setSdShift(prev => (Math.abs(d) < 0.5 ? prev : Math.round((prev + d) * 2) / 2));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });
  // Phone held upright (Julian): WHOLE | DECIMAL and NATURAL | + / − share the first row and end exactly under the
  // elapsed time's last digit, like the step delay's drum and Next: the grid gets that width, measured on the page
  const gridRef = useRef<HTMLDivElement>(null);
  const [gridW, setGridW] = useState<number | null>(null);
  // (it. 297) the column's width (rem): on a phone the Pause / Prev / Next row is exactly as wide as the band under it
  const [colW, setColW] = useState(0);
  useLayoutEffect(() => {
    const el = colRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX;
      const w = Math.round((el.clientWidth / root) * 100) / 100;
      setColW(prev => (Math.abs(prev - w) < 0.01 ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [colRef]);
  useLayoutEffect(() => {
    const measure = () => {
      const g = gridRef.current;
      const timer = [...document.querySelectorAll('[role="timer"]')].find(t => t.getBoundingClientRect().width > 0);
      if (!g || !timer || window.matchMedia('(min-width: 48rem)').matches) { setGridW(prev => (prev === null ? prev : null)); return; }
      const k = REM_PX / (parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX);
      const w = Math.round((timer.getBoundingClientRect().right - g.getBoundingClientRect().left) * k * 2) / 2;
      setGridW(prev => (prev !== null && Math.abs(prev - w) < 0.5 ? prev : w));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });
  // (fractions: where it always was, 7px lower like the others — Julian)
  // (a phone held sideways, Julian: at the top, beside the board, all of it on the screen)
  const land = useSyncExternalStore(subscribeLand, () => window.matchMedia(LAND_QUERY).matches, () => false);
  const colTop = land ? 4 : followLine && lineTop !== null ? lineTop : defaultTop + 7;
  // Learning ↔ Testing (Julian): the elapsed time, WHOLE | DECIMAL, NATURAL | + / − and the decimal places slide in
  // from the left one after the other (`cascade(i)`), like the rest of the page. Not when the page first opens: only
  // after a switch (`switched`); `key` remounts them on every switch, so the animation runs again. Measured layouts
  // (gridW, the shifts) that saw them moving measure again at the end
  const [switched, setSwitched] = useState(false);
  const firstMode = useRef(testing);
  useLayoutEffect(() => {
    if (firstMode.current === testing && !switched) return;
    setSwitched(true);
    const t = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 1900);
    return () => window.clearTimeout(t);
  }, [testing]); // eslint-disable-line react-hooks/exhaustive-deps
  const cascade = (i: number): { className: string; style?: CSSProperties } => (switched ? { className: 'animate-cascade-in', style: { animationDelay: `${0.75 + i * 0.15}s` } } : { className: '' });
  const modeKey = testing ? 't' : 'l';
  const { activeOp, numberTypes, divisionMethod, effectiveDivisionResult, effectiveDecimals, changeDecimals, chooseType, chooseDivisionMethod, chooseDivisionResult } = problem;
  // N1 / N2 DECIMALS (Julian, it. 267): right under WHOLE | DECIMAL (desk / tablet; an upright phone: under the row it
  // shares with NATURAL | + / −). DECIMAL chosen: what is under it slides down to make room and the rows slide in from
  // above; WHOLE: back up. Held sideways (land): where they were, at the bottom, their room kept (the column is full)
  const isFloat = numberTypes[activeOp] === 'float';
  // (it. 399, Julian: they do nothing in Probabilities — not there either)
  const showDec = activeOp !== 'fractions' && activeOp !== 'probability' && !testing;
  const decSlot = (only: string) => showDec && !land && (
    <div className={`${only} col-span-2 grid transition-[grid-template-rows,margin-top] duration-500 ease-in-out ${isFloat ? 'grid-rows-[1fr] mt-0.5' : 'grid-rows-[0fr] -mt-2'}`} role="group" aria-label="Decimal places" aria-hidden={isFloat ? undefined : true} inert={!isFloat}>
      <div className="min-h-0 overflow-hidden">
        <div className={`flex flex-col gap-1.5 phone:grid phone:grid-cols-[repeat(4,max-content)] phone:items-center phone:gap-x-2 phone:gap-y-1 py-0.5 transition-[translate,opacity] duration-500 ease-in-out ${isFloat ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
            {(['n1', 'n2'] as const).map(w => {
              const d = effectiveDecimals(w);
              const step = 'w-6.5 h-6.5 flex items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 text-sm font-bold leading-none transition-all hover:-translate-y-px hover:border-cyan-700 hover:text-cyan-300 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300';
              return (
                <div key={w} className="flex items-center gap-2 phone:contents">
                  {/* 5px more between the label and the − button (mr-1.25 on top of the row's 8px gap) */}
                  {/* (Julian, it. 266) phone, upright or sideways: the label 1.5px bigger, − 0 + 20px after it (not at the far end) */}
                  <span className={`flex-1 min-w-0 mr-1.25 phone:flex-none phone:mr-3 text-[8px] phone:text-[9.5px] font-bold uppercase whitespace-nowrap ${w === 'n1' ? 'text-cyan-500' : 'text-pink-500'}`}><FitScale pad={0} left>{w.toUpperCase()} Decimals</FitScale></span>
                  <button type="button" className={step} onClick={() => changeDecimals(w, -1)} disabled={isAnimating || d <= 0 || numberTypes[activeOp] !== 'float'} aria-label={`Fewer decimal places in ${w.toUpperCase()}`}>−</button>
                  <span className={`w-6.5 text-center text-xs font-bold ${w === 'n1' ? 'text-cyan-400' : 'text-pink-400'}`} aria-live="polite">{d}</span>
                  <button type="button" className={step} onClick={() => changeDecimals(w, 1)} disabled={isAnimating || d >= 4 || numberTypes[activeOp] !== 'float'} aria-label={`More decimal places in ${w.toUpperCase()}`}>+</button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
  return (
    <div ref={colRef} data-controls className={`${lessons ? 'hidden!' : testing ? 'max-md:hidden!' /* (it. 328) Testing on a phone: nothing here — the test frame has its own clock, and Whole / Decimal is in its set-up */ : ''} flex flex-col gap-2 w-full md:w-max md:max-w-60 md:absolute md:left-0 land:w-[22rem]! land:max-w-none! ${EDGE_5} md:z-10`} style={{ ...toRem({ top: colTop }), ...(colW ? ({ '--col-w': `${colW}rem` } as CSSProperties) : {}) }}>
      {/* INTEGER | FLOAT (Redo is gone: Explain to Me starts from the beginning anyway, Julian), then in division
          CLASSIC and EQUAL DECIMALS, each on its own row: everything as wide as the drums' box (Julian) */}
      {/* On a phone (under md) the column is a normal row above the board: the elapsed time on its own line, at the top,
          centred */}
      {/* (Julian, it. 261) the elapsed time only in Testing (Show me how, the test): in Learning it said nothing to a child */}
      {testing && <div key={`tp${modeKey}`} className={`flex md:hidden land:flex! land:justify-start items-center justify-center gap-2 ${cascade(0).className}`} style={cascade(0).style}>
        <span aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap text-zinc-400">{timeLabel}</span>
        {/* the digits 10% smaller on a phone (Julian) */}
        <div className="[zoom:0.9]"><SevenSeg text={formatElapsed(elapsed)} label={`${timeLabel} ${formatElapsed(elapsed)}`} /></div>
      </div>}
      {/* As wide as its widest row (on a phone too, Julian: FLOAT ends in line with the step delay's drum, not at the
          screen's edge) */}
      {/* (Julian) on a phone 4px lower: 5px between the elapsed time's digits and the step delay's drum, as between the drum and Pause / Prev / Next */}
      <div ref={gridRef} className="relative grid w-max grid-cols-[1fr_1fr] md:grid-cols-[auto_1fr] gap-2 phone:mt-1" style={gridW !== null ? toRem({ width: gridW }) : undefined}>
      {/* Elapsed time (Julian), tablet / desktop: first, where INTEGER / FLOAT were (its top is what the column lines up
          with the line under the operands, data-colanchor), everything else under it. TIME ELAPSED over the digits, both
          centred on the buttons; placed absolutely in a row as tall as they are, so the timer (a little wider than the
          buttons) never widens the column. On a phone the timer has its own row at the top (above) */}
      {/* (Julian) Its digits start at the same left edge as the title's first letter, INTEGER, STEP DELAY and Pause, and
          INTEGER / FLOAT are 10px further down than before (mb: 4px + 10px) */}
      <div data-colanchor className={`hidden md:block land:hidden! col-span-2 ${EDGE_3} relative ${testing ? 'h-[2.6875rem] mb-[14px]' : 'h-0 -mb-2'}`}>
        {testing && <div key={`td${modeKey}`} className={`absolute left-0 top-0 flex flex-col items-start gap-1.5 ${cascade(0).className}`} style={cascade(0).style}>
          <span aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap text-zinc-400">{timeLabel}</span>
          {/* (fractions: the column stands beside the fractions' drums, so the digits are 15% smaller there, to end before
              them) */}
          <div className={problem.activeOp !== 'fractions' ? '' : '[zoom:0.85]'}><SevenSeg text={formatElapsed(elapsed)} label={`${timeLabel} ${formatElapsed(elapsed)}`} /></div>
        </div>}
      </div>
      {/* How many digits each number has: now on the board, next to each number (see OperandDrum) */}
      {/* Fractions are made of whole numbers: no INTEGER / FLOAT there (Julian). From desk up the rest moves up into their
          row; on a phone their room stays (empty), so the step delay keeps its place on that row, under the elapsed time */}
      {/* WHOLE | DECIMAL (Julian: a slide switch like Learning / Testing, a click picks the half it lands on) */}
      {/* (it. 472, Julian) Fractions: in its place, what the two fractions do — + / − (with their signs), × or ÷ */}
      {activeOp === 'fractions' && !testing && (
        <div key={`fo${modeKey}`} className={`col-span-2 max-md:col-span-1 ${EDGE_3} max-md:mr-0! ${cascade(1).className}`} style={cascade(1).style}>
          <SlideToggle<FracOp>
            value={problem.fracOp}
            options={['add', 'mul', 'div']}
            labels={[<FitScale key="a"><PlusMinus /></FitScale>,
              <svg key="m" viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-label="times"><path d="M4 4l16 16M20 4 4 20" /></svg>,
              <svg key="d" viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-label="divided by"><path d="M3 12h18" /><circle cx="12" cy="4.6" r="2.3" fill="currentColor" stroke="none" /><circle cx="12" cy="19.4" r="2.3" fill="currentColor" stroke="none" /></svg>]}
            onChange={problem.chooseFracOp}
            disabled={isAnimating}
            ms={TOGGLE_MS}
            ease={TOGGLE_EASE}
            ariaLabel="What the fractions do: add, multiply or divide"
            className="w-full min-w-[7.5rem] max-md:min-w-0 land:min-w-0 land:w-[6.5rem]"
            labelClass="text-[10px] tracking-wider"
          />
        </div>
      )}
      <div key={`w${modeKey}`} className={`${testing ? 'hidden!' : ''} col-span-2 max-md:col-span-1 ${EDGE_3} max-md:mr-0! ${activeOp === 'fractions' || activeOp === 'probability' ? 'invisible desk:hidden' : ''} ${activeOp === 'fractions' && !testing ? 'hidden!' : ''} ${cascade(1).className}`} style={cascade(1).style} aria-hidden={activeOp === 'fractions' || undefined}>
        <SlideToggle<NumberType>
          value={numberTypes[activeOp]}
          options={['integer', 'float']}
          labels={[<FitScale key="w">Whole</FitScale>, <FitScale key="d">Decimal</FitScale>]}
          onChange={chooseType}
          disabled={isAnimating || activeOp === 'fractions'}
          ms={TOGGLE_MS}
          ease={TOGGLE_EASE}
          ariaLabel="Whole numbers or numbers with decimals"
          className="w-full min-w-[7.5rem] max-md:min-w-0 land:min-w-0 land:w-[6.5rem]"
          labelClass="text-[10px] tracking-wider"
        />
      </div>
      {decSlot('max-md:hidden!')}
      {/* NATURAL | + / − (Julian): natural numbers only (no signs; a subtraction's first number is the bigger one), or
          signs that can be changed. Not in a test: tests are natural numbers */}
      <div key={`s${modeKey}`} className={`${testing ? 'hidden!' : ''} ${activeOp === 'probability' ? 'invisible desk:hidden' : ''} col-span-2 max-md:col-span-1 ${EDGE_3} mt-1 max-md:mt-0 ${cascade(activeOp === 'fractions' ? 1 : 2).className}`} style={{ ...cascade(activeOp === 'fractions' ? 1 : 2).style, ...(rowGaps ? toRem({ marginTop: 4 + rowGaps.s }) : {}) }}>
        <SlideToggle<SignMode>
          value={problem.signMode}
          options={['natural', 'integer']}
          labels={[<FitScale key="n">Natural</FitScale>, <FitScale key="s"><PlusMinus /></FitScale>]}
          onChange={problem.chooseSignMode}
          disabled={isAnimating}
          ms={TOGGLE_MS}
          ease={TOGGLE_EASE}
          ariaLabel="Natural numbers or numbers with signs"
          className="w-full min-w-[7.5rem] max-md:min-w-0 land:min-w-0 land:w-[6.5rem]"
          labelClass="text-[10px] tracking-wider"
        />
      </div>
      {decSlot('md:hidden!')}
      {/* Step delay (Julian; on a phone the drum sits 15px after its label, from md up at the column's right edge): extra time after each explanation step, 0 / 0.5 / 1 / 1.5 / 2 s, on a drum like the digit
          counts (it stops at 0 and 2); the label left-aligned with INTEGER, the drum right-aligned with FLOAT. Unlike
          the other controls it works while an explanation runs: the step under way finishes as it was, the
          next ones take the new delay */}
      {/* (Julian) On a phone: WHOLE | DECIMAL and NATURAL | + / − share the first row, the step delay comes under them
          (its drum at their right end); held sideways (land) the switches are one under the other and the step delay
          sits on the first one's row, 1rem after it */}
      <div data-enter className={`${testing ? 'hidden!' : ''} col-span-2 mt-1 flex items-center justify-start gap-[10px] desk:justify-between desk:gap-0 land:absolute land:mt-0 land:top-0 land:left-[calc(100%+1rem)] land:h-[1.875rem] land:whitespace-nowrap`} style={{ ...(sdShift ? { translate: `${sdShift}px 0` } : {}), ...(rowGaps ? toRem({ marginTop: 4 + rowGaps.d }) : {}) }} ref={el => { sdRef.current = el; sdEl.current = el; }} role="group" aria-label="Step delay">
        {/* (Julian, it. 266) phone, upright or sideways: bigger, its drum 10px after it (not at the far end) */}
        <span className="text-[8.8px] phone:text-[11px] font-bold uppercase whitespace-nowrap text-cyan-500">Step delay</span>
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
      {/* (Julian, it. 266) phone, upright or sideways: Prev / Next on the row under Pause (side by side they ran into it).
          Held sideways Pause sits beside NATURAL | + / − (as the step delay beside WHOLE | DECIMAL): no row more */}
      {/* (Julian, it. 297) on a phone, upright or sideways: Pause, Prev and Next on ONE row, as wide as the Explain to Me
          band under them, each button exactly as wide as the one under it (the same formula, the same gaps): aligned.
          The row is 0 wide itself (the buttons go on past it), so it never widens the grid of switches — held sideways
          the step delay stands right after that grid */}
      {/* (Julian, it. 305) phone, upright and sideways: this row and the Explain to Me band swap places — the band here,
          above it, as wide as the column (--col-w, as before: a 0-wide cell, so it never widens the grid), where Pause was
          (the same margins, swapped: the band −0.5px, this row mt-1); the rows land exactly where the other one was. From md up (tablet, desktop) the band stays at the end */}
      {/* (it. 431, Julian) Explain to Me / New Numbers / Stop first from md up (tablet, desktop), above Pause / Prev / Next */}
      {band && <div className="contents phone:hidden">{band}</div>}
      {/* (it. 477, Julian) the times table under the band (it stays in the column when the band is on the title's row) */}
      {under && <div className="col-span-2 w-0 min-w-full mt-3 phone:hidden">{under}</div>}
      {/* (it. 433, Julian) Pause / Prev / Next are no longer here: a player bar at the bottom (PlayerBar) */}
      {/* (it. 435, Julian) on a phone Explain to Me / New Numbers / Stop come first, right under the tabs (order-first), the
          settings under them */}
      {band && (
        <div className="hidden phone:block col-span-2 w-0 phone:portrait:order-first phone:portrait:mb-1 phone:landscape:mt-1">
          <div className="w-[var(--col-w)]">{band}</div>
        </div>
      )}
      {/* Division only: how the decimal points are moved before dividing (the grid's second row) */}
      {/* (it. 327) not in Testing: the test has its own Remainder / Decimals choice — and held sideways this row ran under
          the test frame */}
      {activeOp === 'division' && !testing ? (
        <div className="contents land:grid! land:grid-cols-[repeat(4,max-content)] land:col-span-2 land:w-0 land:gap-1.5" role="group" aria-label="Decimal method">
          {/* (Julian, it. 306) held sideways the four on ONE row (CLASSIC · EQUAL DECIMALS · REMAINDER · DECIMALS), each as
              wide as its word: on two rows the second ran under the steps bar at the bottom (1160×536) */}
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
                data-op-drop
                style={{ '--d': m === 'classic' ? 0 : 1 } as CSSProperties}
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
                data-op-drop
                style={{ '--d': 2 } as CSSProperties}
                disabled={isAnimating || locked}
                title={locked ? 'Numbers with decimals always give a result with decimals' : hint}
                aria-pressed={active}
                onClick={() => chooseDivisionResult(r)}
                className={`whitespace-nowrap px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:-translate-y-px hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2 land:mt-0 ${r === 'decimals' ? EDGE_3 : ''} ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 hover:bg-cyan-500/20' : 'border-zinc-700 text-zinc-500 hover:border-cyan-700 hover:text-cyan-300'}`}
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
      {/* (Julian) its room is kept with WHOLE numbers too (hidden), and it is never wider than the switches above: the board
          doesn't move when DECIMAL is chosen (held sideways: as wide as its content, as before — the board is beside it) */}
      {/* (Julian, it. 300) held sideways the decimal places come AFTER Explain to Me / New Numbers / Stop (order-last): their
          kept room pushed the three down under the steps bar at the bottom; now the three stand right under Pause / Prev /
          Next and don't move when DECIMAL is chosen. (it. 301) N1 and N2 DECIMALS side by side on one row there, so they
          stay above the steps bar too */}
      {showDec && land && (
        <div key={`d${modeKey}`} className={`mt-1.25 w-0 min-w-full land:w-max land:min-w-0 land:order-last flex flex-col gap-1.5 phone:grid phone:grid-cols-[repeat(4,max-content)] land:grid-cols-[repeat(8,max-content)]! land:gap-x-1.5! phone:items-center phone:gap-x-2 phone:gap-y-1 transition-[opacity,translate] duration-500 ease-in-out ${numberTypes[activeOp] === 'float' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'} ${cascade(3).className}`} style={cascade(3).style} role="group" aria-label="Decimal places" aria-hidden={numberTypes[activeOp] === 'float' ? undefined : true}>
          {(['n1', 'n2'] as const).map(w => {
            const d = effectiveDecimals(w);
            const step = 'w-6.5 h-6.5 land:w-6 land:h-6 flex items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 text-sm font-bold leading-none transition-all hover:-translate-y-px hover:border-cyan-700 hover:text-cyan-300 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300';
            return (
              <div key={w} className="flex items-center gap-2 phone:contents">
                {/* 5px more between the label and the − button (mr-1.25 on top of the row's 8px gap) */}
                {/* (Julian, it. 266) phone, upright or sideways: the label 1.5px bigger, − 0 + 20px after it (not at the far end) */}
                <span className={`flex-1 min-w-0 mr-1.25 phone:flex-none phone:mr-3 land:mr-1 ${w === 'n2' ? 'land:ml-3' : ''} text-[8px] phone:text-[9.5px] font-bold uppercase whitespace-nowrap ${w === 'n1' ? 'text-cyan-500' : 'text-pink-500'}`}>
                  {/* (it. 301, sideways: on two short lines — "N1" over "DECIMALS" — so both groups fit in the column) */}
                  <span className="land:hidden"><FitScale pad={0} left>{w.toUpperCase()} Decimals</FitScale></span>
                  <span className="hidden land:inline-flex flex-col leading-[1.05]"><span>{w.toUpperCase()}</span><span>Decimals</span></span>
                </span>
                <button type="button" className={step} onClick={() => changeDecimals(w, -1)} disabled={isAnimating || d <= 0 || numberTypes[activeOp] !== 'float'} aria-label={`Fewer decimal places in ${w.toUpperCase()}`}>−</button>
                <span className={`w-6.5 land:w-5 text-center text-xs font-bold ${w === 'n1' ? 'text-cyan-400' : 'text-pink-400'}`} aria-live="polite">{d}</span>
                <button type="button" className={step} onClick={() => changeDecimals(w, 1)} disabled={isAnimating || d >= 4 || numberTypes[activeOp] !== 'float'} aria-label={`More decimal places in ${w.toUpperCase()}`}>+</button>
              </div>
            );
          })}
        </div>
      )}
      {/* The control band, when it doesn't fit on the title's row: under the controls, 20px apart (the 8px gap
          plus mt-3), exactly as wide as they are (w-0 min-w-full: it takes the column's width, never widens it). Phone: one row of three. From md up: Explain to Me on its own row,
          New Numbers and Stop under it */}
    </div>
  );
}

// (it. 431, Julian: the two groups swapped) Pause / Prev / Next as one piece: in the controls column (stacked layouts), or
// on the title's row in the header (`header`: the three side by side), where Explain to Me / New Numbers / Stop were
export function PauseNav({ testing = false, isAnimating, seeking, paused, onTogglePause, canPrev, canNext, onPrev, onNext, navRef, header = false, compact = false }: { compact?: boolean; testing?: boolean; isAnimating: boolean; seeking: boolean; paused: boolean; onTogglePause: () => void; canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void; navRef?: RefObject<HTMLDivElement | null>; header?: boolean }): ReactElement {
  return (
    <>
      {/* Pause / Resume (Julian): freezes the explanation exactly where it is, and goes on from there. Amber
          (Pause) / green (Resume), darker, a metallic gradient from left to right, slightly 3D, with a shadow; pressed, it sinks in and springs
          back. Only while an explanation runs */}
      <button data-enter
        type="button"
        onClick={onTogglePause}
        disabled={!isAnimating || seeking}
        aria-pressed={paused}
        title={paused ? 'Go on from here' : 'Stop for a moment, exactly here'}
        className={`${testing ? 'hidden!' : ''} shrink-0 phone:flex-1 phone:min-w-0 phone:landscape:px-[0.375rem] phone:h-[1.9rem] phone:px-1 flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-black uppercase tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100 ${paused ? 'border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]' : 'border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]'}`}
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
      <div ref={navRef} className={`${testing ? 'hidden!' : ''} ${header ? 'contents' : 'shrink-0 grid grid-cols-2 gap-2 phone:contents'}`}>
        {([['prev', 'Prev', canPrev, onPrev, 'One step back'], ['next', 'Next', canNext, onNext, 'One step on']] as const).map(([k, label, can, go, hint]) => (
          <button
            key={k}
            type="button"
            onClick={go}
            disabled={!can}
            title={hint}
            aria-label={hint}
            className={`flex items-center justify-center gap-1.5 px-2 py-1.5 phone:shrink-0 phone:flex-1 phone:min-w-0 phone:landscape:px-[0.375rem] phone:h-[1.9rem] phone:px-1 rounded-lg border border-[#0a2a4a] bg-linear-[90deg,#0c3460_0%,#104070_30%,#40668c_55%,#185082_78%,#0b2f56_100%] text-white text-xs font-black uppercase tracking-[1.5px] text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100`}
          >
            {k === 'prev' && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
            {compact ? null : label}
            {k === 'next' && (
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </button>
        ))}
      </div>
    </>
  );
}
