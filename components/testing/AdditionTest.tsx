"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import { carriesOf, carryBoxes, carryRight, carryText, decimalsLabel, decOf, dropsCarry, groupLabel, groupsOf, isRight, LEVELS, PER_GROUP, showNum, showOperand, type Question } from './additionModel';
import { ResultChart } from './ResultChart';
import { MAX_MINUTES, MIN_MINUTES, type AdditionTest } from './useAdditionTest';

// The addition test inside the test frame (Julian): set up (level, timer, start) → the questions one by one → the
// result (score, every question; Retake / New Test). See useAdditionTest for the rules.

// 3D push buttons (Julian), like Pause: a left-to-right gradient (darker edges, a light band a little right of the
// middle), a light top edge, a dark bottom edge and a drop under it; pressed, it sinks 2px and its drop shrinks
const PUSH = 'whitespace-nowrap px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border text-xs font-black uppercase tracking-[1px] sm:tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default';
// Start test and Finish (Julian): the same gradient made from his #1f7a1f (darker edges, a light band right of the middle)
const START_TEST = `${PUSH} border-[#114311] bg-linear-[90deg,#165516_0%,#1f7a1f_35%,#5e9f5e_55%,#1c6e1c_80%,#134a13_100%]`;
// (phone) the running test's three buttons, a little tighter
const TIGHT = 'max-sm:px-[0.3rem] max-sm:tracking-normal';
// Cancel test: #c70050 (Julian)
const CANCEL = `${PUSH} border-[#6e002c] bg-linear-[90deg,#8f003a_0%,#c70050_35%,#ec4a85_55%,#b40048_80%,#800033_100%]`;
// Check: the amber of Pause, the same push
const PRIMARY = `${PUSH} border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]`;
// Retake (Julian): the same gradient and 3D push made from his #e62e00
const RETAKE = `${PUSH} border-[#831a00] bg-linear-[90deg,#bd2600_0%,#e62e00_35%,#f06a45_55%,#d62b00_80%,#9f2000_100%]`;
// New test (Julian): the same button as Retake — gradient, 3D push, size, white text — made from his #179c6d (was #1a9976, #168365, #18a070)
const NEW_TEST = `${PUSH} border-[#0d593e] bg-linear-[90deg,#138059_0%,#179c6d_35%,#5dba99_55%,#159165_80%,#106c4b_100%]`;
// The setup's picks (Julian): the one chosen — level, answers, timer — background and edge in his #99003d, the text white (before: #ed7e5f, #c1f1f1, #118888 / #cce6e6, #005c80 / #eef4f7, #b30047), its edge too
// Close in the dialogs (Julian): a red gradient, the same 3D push
const CLOSE = `${PUSH} border-[#7f1018] bg-linear-[90deg,#a3141f_0%,#d42a2a_35%,#ee6a5f_55%,#c4202a_80%,#8c111b_100%]`;
// (Julian) in the dialog, under the pointer they get a little darker (not lighter): more contrast with their white text —
// a dark layer laid over the colour only, under the text (a filter would darken the white text too)
const DIALOG_HOVER = "hover:brightness-100! relative isolate before:content-[''] before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-black/0 before:transition-colors before:duration-150 hover:before:bg-black/25";
const PICKED_SEG = 'bg-[#99003d] text-white shadow-[inset_0_0_0_1px_#99003d]';
// Wrong / right (Julian): his red #c80453 (also the wrong questions' background) and his green #00994c; a red ✗ only
// after a wrong answer in the review
const WRONG = '#c80453';
const RIGHT = '#00994c';
// « » beside "Question N / 18" (Julian): the Prev / Next buttons of the controls, without their text, in a lighter blue —
// the same 3D push (gradient, light top edge, drop; pressed it sinks 2px)
const NAV = 'flex items-center justify-center w-10 h-7 rounded-lg border border-[#12416e] bg-linear-[90deg,#1a5a96_0%,#2378c4_30%,#6aa8e0_55%,#2a82cc_78%,#185a94_100%] text-white cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100';
const Chevrons = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
    <path d={dir === 'prev' ? 'M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5' : 'M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5'} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
// (Julian) text that changes in place (between the « »): as wide as the widest it can be, so what is beside it never
// moves — the widest ones laid unseen in the same place, the digits all equally wide
const Steady = ({ children, widest }: { children: ReactNode; widest: ReactNode[] }) => (
  <span className="inline-grid tabular-nums">
    {widest.map((w, i) => <span key={i} aria-hidden="true" className="invisible [grid-area:1/1] whitespace-nowrap">{w}</span>)}
    <span className="[grid-area:1/1] whitespace-nowrap text-center">{children}</span>
  </span>
);
const NavButton = ({ dir, onClick, disabled, slim = false }: { dir: 'prev' | 'next'; onClick: () => void; disabled: boolean; slim?: boolean }) => (
  <button type="button" aria-label={dir === 'prev' ? 'Previous question' : 'Next question'} title={dir === 'prev' ? 'Previous question' : 'Next question'} onClick={onClick} disabled={disabled} className={`${NAV} ${slim ? 'max-sm:w-7' : ''}`}>
    <Chevrons dir={dir} />
  </button>
);
// the answer (and its ✓ / ✗) in the review
// (Julian: then 7% smaller)
const ANS = 'text-[1.046rem] sm:text-[1.465rem]';
const LABEL = 'text-[10px] font-bold uppercase tracking-wider text-zinc-400';

const Stepper = ({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: string }) => (
  <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="w-8 h-8 rounded-lg border border-zinc-600 bg-zinc-800 text-zinc-100 text-lg font-black leading-none cursor-pointer hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-default">{children}</button>
);

// Multiple choice (Julian; then 15% smaller): the four answers as pills — round, a little oval — each with a small switch in it that
// looks like a toggle (it isn't one: they are radio buttons, one picked at a time). Picked: the knob slides over and
// glows, the pill lights up in the cyan of the + sign
// (Julian) each pill only as wide as it needs: its number's room is the most digits any answer of the test has (`digits`)
const ChoicePill = ({ value, checked, onSelect, focusable, pillRef, digits, font = 'font-mono' }: { value: string; checked: boolean; onSelect: () => void; focusable: boolean; pillRef: (el: HTMLButtonElement | null) => void; digits: number; font?: string }) => (
  <button ref={pillRef} type="button" role="radio" aria-checked={checked} tabIndex={focusable ? 0 : -1} onClick={onSelect}
    className={`flex items-center gap-[0.32rem] sm:gap-[0.64rem] w-max pl-[0.32rem] sm:pl-[0.53rem] pr-[0.64rem] sm:pr-[1.06rem] py-[0.32rem] sm:py-[0.425rem] rounded-full border-2 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/25 transition-[background-color,border-color,box-shadow,transform] duration-200 ease-out active:scale-[0.97] ${checked
      ? 'border-cyan-400 bg-linear-[90deg,rgba(34,211,238,0.24)_0%,rgba(34,211,238,0.07)_100%] shadow-[0_0_0_3px_rgba(34,211,238,0.14),0_6px_16px_rgba(0,0,0,0.45)]'
      : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500 hover:bg-zinc-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_3px_8px_rgba(0,0,0,0.35)]'}`}>
    <span aria-hidden="true" className={`relative shrink-0 w-[1.7rem] h-[0.98rem] sm:w-[2.3375rem] sm:h-[1.275rem] rounded-full border transition-colors duration-200 ${checked ? 'bg-cyan-500/40 border-cyan-300' : 'bg-zinc-800 border-zinc-600'}`}>
      <span className={`absolute top-1/2 left-[3px] -translate-y-1/2 w-[0.6375rem] h-[0.6375rem] sm:w-[0.935rem] sm:h-[0.935rem] rounded-full transition-[translate,background-color,box-shadow] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] ${checked ? 'translate-x-[0.7225rem] sm:translate-x-[1.02rem] bg-cyan-100 shadow-[0_0_10px_rgba(103,232,249,0.9)]' : 'bg-zinc-500'}`} />
    </span>
    <span style={{ minWidth: `calc(${digits} * (1ch + 0.08em))` }} className={`ml-auto text-right ${font} font-black text-[1.02rem] sm:text-[1.4875rem] leading-none tabular-nums tracking-[0.04em] sm:tracking-[0.08em] transition-colors duration-200 ${checked ? 'text-cyan-50' : 'text-zinc-100'}`}>{value}</span>
  </button>
);

function Setup({ t }: { t: AdditionTest }): ReactElement {
  const groups = groupsOf(t.level, t.float);
  const retake = t.retakeOf !== null;
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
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
                  ? { color: '#ffffff', background: `radial-gradient(ellipse 70% 85% at 50% 50%, color-mix(in srgb, ${l.color} 50%, black) 0%, color-mix(in srgb, ${l.color} 72%, black) 45%, ${l.color} 100%)`, boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.55), inset 0 -1px 0 rgba(255,255,255,0.18), inset 1px 0 2px rgba(0,0,0,0.35), inset -1px 0 2px rgba(0,0,0,0.35)', textShadow: '0 1px 2px rgba(0,0,0,0.65)' }
                  : { color: l.color }}
                className={`relative rounded-[0.09rem] px-3 py-2 text-xs font-black uppercase tracking-[1.5px] cursor-pointer disabled:cursor-default disabled:opacity-40 transition-[translate,background,box-shadow,color] duration-150 ease-out ${on
                  ? 'translate-y-[2px]'
                  : 'bg-linear-[180deg,#363b43_0%,#272b31_45%,#1d2025_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-3px_0_rgba(0,0,0,0.45),inset_1px_0_0_rgba(255,255,255,0.05),inset_-1px_0_0_rgba(0,0,0,0.6)] hover:brightness-125 active:translate-y-[2px]'}`}>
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
      {/* (Julian) the list of the additions, title too, all in the picked level's colour, a little bigger */}
      {!retake && <div className="flex flex-col gap-2 max-md:order-1" style={{ color: LEVELS.find(l => l.id === t.level)?.color }}>
        <span className="text-[12px] font-bold uppercase tracking-wider">{groups.length * PER_GROUP} additions{t.float ? ` · ${decimalsLabel(t.level)}` : ''}</span>
        <ol className="grid grid-cols-1 sm:grid-cols-[auto_auto] sm:justify-start gap-x-10 gap-y-1 text-[0.95rem]">
          {groups.map((g, i) => (
            <li key={i}><span className="font-bold">{PER_GROUP} ×</span> {groupLabel(g)}</li>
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
      </div>
      <div><button type="button" className={START_TEST} onClick={t.start}>Start test</button></div>
      {!retake && t.history.length > 0 && (
        <div className="flex flex-col gap-1 max-md:order-2">
          <span className={LABEL}>Last results</span>
          <ul className="text-xs text-zinc-400 flex flex-col gap-0.5">
            {t.history.slice(0, 5).map(h => (
              <li key={h.at}>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {LEVELS.find(l => l.id === h.level)?.label} · <span className="text-zinc-200 font-bold">{h.score} / {h.total}</span> · {formatElapsed(h.ms)}{h.float ? ' · float' : ''}{h.choice ? ' · choice' : ''}{h.timeUp ? " · time's up" : ''}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// An addition written in a column, as on the board: the two numbers right-aligned, + before the second, a line under.
// `cols` (Julian): the numbers' column is as wide as the longest result of the whole test, for every question, so the
// column only grows to the left inside it and what is beside it (the answer box, the buttons, the text) never moves
// the numbers' right edge in line with the answer boxes (see the columns below)
// The columns (Julian): the answer is written in square boxes, one per column, the digit the same size as above and
// as far from each side of its box — so the columns are spaced to fit them: TR is the letter spacing between digits
// (a column = 1ch + TR), SQ the answer box's side, CQ the carry box's side. Everything is placed from the right edge:
// the padding, the spacing after the last digit, then a column for each one
// (Julian, Medium to Pro: the digits 40% closer — 0.33em — with a thousands comma halfway between two digits; the boxes
// a little smaller to fit; Beginner keeps 0.55em) — set per column by `dense` (CSS variables)
const TR = 'var(--tr)';
const SQ = 'var(--sq)';
const CQ = 'var(--cq)';
const PITCH = `(1ch + ${TR})`;
// the centre of column k (0: the units), from the numbers' right edge
// (float, Julian) at the decimal point the columns open by --pg (0 for whole numbers), so the point has its own room —
// about 2px between it and the answer boxes on each side: the columns from `dec` on (left of the point) move left by it
const colCentre = (k: number, dec = 0) => `0.25rem + 1px + ${TR} + 0.5ch + ${k} * ${PITCH}${dec > 0 && k >= dec ? ' + var(--pg)' : ''}`;
// the middle of the room between column dec − 1 and column dec: where the point goes
const pointAt = (dec: number) => `${colCentre(dec - 1)} + ${PITCH} / 2 + var(--pg) / 2`;
// (float, Julian) the 1 without the little foot under it: the 1 of the sans font, in the column of a mono 1 (the columns
// stay measured in the mono font's ch — the sans font's own digits don't match its ch); in the answers to pick from the
// whole number is in the sans font
const numFont = (q: { da?: number }): string => (q.da !== undefined ? 'font-sans' : 'font-mono');
const NUM = 'text-right tracking-[var(--tr)] pr-[calc(0.25rem+1px)]';
const numbersWidth = (cols: number): string => `calc(${cols} * ${PITCH} + 0.75rem + 0.3em + var(--pg))`;
export const widestResult = (qs: Question[]): number => Math.max(1, ...qs.map(q => String(q.a + q.b).length));
// (Julian, write) the numbers' room only as wide as the longest number of the test (3 digits in Beginner), so the line
// under them is no longer than it needs: the box for the carry that comes out, and a 4-digit result, sit under the +
export const widestOperand = (qs: Question[]): number => Math.max(1, ...qs.map(q => Math.max(String(q.a).length, String(q.b).length)));
const colsFor = (qs: Question[], q: Question): number => (q.choice ? widestResult(qs) : widestOperand(qs));
// The carry row above the first number (Julian; greenish edges with a little shadow): a square box above each column a
// carry goes into (the tens, the hundreds, …, and the one past the numbers), centred over its column. The row is always
// there (also without boxes), so the operation never moves from one question to the next. Box k sits over column k + 1
const CarryRow = ({ n, box, labelRight = false, dec = 0 }: { n: number; box: (k: number) => ReactElement; labelRight?: boolean; dec?: number }) => (
  <span className="relative block h-[0.96em]">
    {Array.from({ length: n }, (_, k) => (
      <span key={k} className="absolute top-0" style={{ width: CQ, height: CQ, right: `calc(${colCentre(k + 1, dec)} - ${CQ} / 2)` }}>{box(k)}</span>
    ))}
    {/* (Julian) "Carry" beside the boxes, halfway up them — as big as the question numbers under the progress line: on their
        left, or (write: the numbers' room is only as wide as the numbers, the last box reaches over the +) on their right,
        above the units, where no carry goes */}
    {n > 0 && (
      // (placed in the numbers' own font, so ch / em measure the columns; the word itself in its own size)
      <span aria-hidden="true" className="absolute top-0 flex items-center"
        style={labelRight ? { height: CQ, left: `calc(100% - (${colCentre(0)}) + ${CQ} / 2 - 0.5ch + 0.2rem)` } : { height: CQ, right: `calc(${colCentre(n, dec)} + ${CQ} / 2 + 0.4rem)` }}>
        <span className="font-sans font-black text-[0.8625rem] leading-none tracking-normal text-[#3fae7a] whitespace-nowrap">Carry</span>
      </span>
    )}
  </span>
);
// The answer's boxes (Julian): squares, one under each column, centred on its digits (box k under column k)
// (float, Julian) the decimal point is already there, between the boxes under the numbers' points: only digits are written
const AnswerRow = ({ n, cell, dec = 0 }: { n: number; cell: (k: number) => ReactElement; dec?: number }) => (
  // (Julian) 5px lower, a little more apart from the line; the buttons beside them come down with them
  <span className="relative block mt-[0.227rem]" style={{ height: SQ }}>
    {Array.from({ length: n }, (_, k) => (
      <span key={k} className="absolute top-0" style={{ width: SQ, height: SQ, right: `calc(${colCentre(k, dec)} - ${SQ} / 2)` }}>{cell(k)}</span>
    ))}
    {dec > 0 && n > dec && (
      <span aria-hidden="true" className="absolute z-10 rounded-full bg-[#cbe1e7] pointer-events-none" style={{ width: 'var(--pd)', height: 'var(--pd)', bottom: '0.06em', right: `calc(${pointAt(dec)} - var(--pd) / 2)` }} />
    )}
  </span>
);
// (Julian: Medium to Pro, up to 12 digits) the column's size shrinks so the whole of it fits the width there is: at most
// 1.75rem (2rem from sm), else what the test frame's width (100cqw, less `pad` taken beside it) allows for `cols` columns
// — everything in it is measured in em, so it all shrinks together (write: `pad` keeps room for "Carry" on the right of
// the carry boxes, the same for every question so nothing changes size between them)
// a number written in the column, right-aligned on its columns; `dense`: with a comma between every 3 digits from the
// right, halfway between the two digits (laid over, so the digits keep their columns; 10% smaller, Julian)
// `dec` (float, Julian): the decimal point laid over the same way, between the columns dec and dec − 1; the commas only
// in the whole part. The text can end in blanks (U+00A0): the places a number with fewer decimals doesn't have
// `ghost` (float, Julian): a dashed box over each of the `ghosts` places the number doesn't have (its missing decimals,
// the rightmost ones), for the 0 that can go there — as the placeholders of the addition in Learning
const Num = ({ text, dense, dec = 0, className = '', style, ghosts = 0, ghost }: { text: string; dense: boolean; dec?: number; className?: string; style?: CSSProperties; ghosts?: number; ghost?: (k: number) => ReactElement }) => {
  const digits = /^[\d\u00a0]+$/.test(text);
  const whole = digits ? text.length - dec : 0;
  return (
    <span className={`relative ${NUM} ${className}`} style={style}>
      {dec > 0 && whole > 0 ? <>{footless(text.slice(0, whole))}<span className="ml-[var(--pg)]">{blankAsZero(text.slice(whole))}</span></> : dec > 0 ? footless(text) : text}
      {dense && digits && Array.from({ length: Math.max(0, Math.floor((whole - 1) / 3)) }, (_, i) => (
        <span key={i} aria-hidden="true" className="absolute top-0 tracking-normal" style={{ right: `calc(${colCentre(dec + 3 * (i + 1) - 1, dec)} + 0.5ch + ${TR} / 2)`, transform: 'translateX(50%) scale(0.9)', transformOrigin: '50% 80%' }}>,</span>
      ))}
      {dec > 0 && whole > 0 && (
        <span aria-hidden="true" className="absolute top-0 tracking-normal" style={{ right: `calc(${pointAt(dec)})`, transform: 'translateX(50%)' }}>.</span>
      )}
      {ghost && Array.from({ length: ghosts }, (_, k) => (
        <span key={`g${k}`} className="absolute top-1/2 -translate-y-1/2 tracking-normal" style={{ width: SQ, height: SQ, right: `calc(${colCentre(k)} - ${SQ} / 2)` }}>{ghost(k)}</span>
      ))}
    </span>
  );
};
// the blanks at the end as unseen 0s: a space isn't as wide as a digit in the sans font (float), a 0 is
function blankAsZero(t: string): ReactNode {
  const n = t.length - t.replace(/\u00a0+$/, '').length;
  return n ? <>{footless(t.slice(0, t.length - n))}<span className="invisible">{'0'.repeat(n)}</span></> : footless(t);
}
// each 1 drawn in the sans font, in a box exactly one column wide (1ch + the spacing after it, as a letter of the text)
function footless(t: string): ReactNode {
  if (!t.includes('1')) return t;
  return t.split(/(1)/).map((part, i) => (part === '1'
    ? <span key={i} className="inline-block w-[1ch] mr-[var(--tr)] text-center font-sans tracking-normal">1</span>
    : part));
}
// (an answer box, a carry box: a 1 written in it without the foot too, float)
const oneFont = (float: boolean, v: string | undefined): string => (float && v === '1' ? 'font-sans' : '[font-family:inherit]');
// a number of the question as written in its column (float: the places it doesn't have left blank)
const operandText = (q: Question, which: 'a' | 'b'): string => {
  const s = String(which === 'a' ? q.a : q.b);
  const blanks = decOf(q) - ((which === 'a' ? q.da : q.db) ?? 0);
  return blanks > 0 ? s.slice(0, s.length - blanks) + '\u00a0'.repeat(blanks) : s;
};
// (float) how many 0s the number with fewer decimals can get: as many as it has decimals less than the other
const gapsOf = (q: Question): number => (q.da !== undefined ? Math.abs(q.da - (q.db ?? 0)) : 0);
// (the boxes come in one after the other, from the point to the right)
const zeroDelay = (q: Question, k: number): CSSProperties => ({ animationDelay: `${0.25 + (gapsOf(q) - 1 - k) * 0.15}s` });
// the 0 shown already there (multiple choice, the review): dashed, a little dimmer than the numbers' digits
function zeroShown(q: Question, k: number): ReactElement {
  return (
    <span className="animate-zero-in flex items-center justify-center w-full h-full border border-dashed border-zinc-500 rounded-[0.12em] leading-none text-zinc-400" style={zeroDelay(q, k)}>0</span>
  );
}
// (phone) the browser draws no font smaller than its minimum (18px for Julian), so a long column (Pro, decimals) can't
// shrink its font any more: then the whole of it is zoomed down until it fits the width there is (`dep`: measured again
// when it changes — the question)
const Fit = ({ children, className = '', dep }: { children: ReactNode; className?: string; dep: unknown }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      el.style.zoom = '';
      const need = el.scrollWidth, have = box.clientWidth;
      if (need > have + 0.5) el.style.zoom = String(Math.max(0.5, have / need));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [dep]);
  return <div ref={ref} className={`max-w-none shrink-0 ${className}`}>{children}</div>;
};
// the numbers of the question in #cbe1e7 (Julian), not white
const Column = ({ q, cols, answer, carry, pad = '0rem', dense = false, ghost }: { q: Question; cols: number; answer?: ReactElement; carry?: ReactElement; pad?: string; dense?: boolean; ghost?: (k: number) => ReactElement }) => (
  <div className={`inline-grid gap-x-3 font-mono font-black [--colfs:1.75rem] sm:[--colfs:2rem] leading-none sm:leading-tight text-[#cbe1e7] tabular-nums`}
    style={{ gridTemplateColumns: `auto ${numbersWidth(cols)}`, fontSize: `min(var(--colfs), calc((100cqw - 1.6rem - ${pad}) / ${(cols * (dense ? 0.93 : 1.15) + 1.1 + (q.da !== undefined ? 0.3 : 0)).toFixed(2)}))`,
      ...(dense ? { '--tr': '0.33em', '--sq': '0.87em', '--cq': '0.76em' } : { '--tr': '0.55em', '--sq': '1.05em', '--cq': '0.86em' }),
      // (float, Julian) the answer boxes bigger: as wide as a column less ~2px, so ~2px between two of them; the point
      // (--pd across) gets --pg more room, ~2px on each side of it
      ...(q.da !== undefined ? { '--sq': 'calc(1ch + var(--tr) - 0.09rem)', '--pd': '0.18em', '--pg': 'calc(var(--pd) + 0.09rem)' } : { '--pg': '0px' }) } as CSSProperties}>
    {carry && <><span />{carry}</>}
    <span />
    <Num text={operandText(q, 'a')} dense={dense} dec={decOf(q)} ghost={(q.da ?? 0) < (q.db ?? 0) ? ghost : undefined} ghosts={gapsOf(q)} />
    {/* (Julian) the + 20px nearer the numbers, and raised halfway between the two numbers (half a line up, plus ~0.1em:
        its own middle sits that much under the digits' middle) — write; multiple choice: in line with the second number */}
    <span className={`text-cyan-400 translate-x-[0.909rem] ${q.choice ? '-translate-y-[0.1em]' : '-translate-y-[0.6em] sm:-translate-y-[0.725em]'}`}>+</span>
    <Num text={operandText(q, 'b')} dense={dense} dec={decOf(q)} ghost={(q.db ?? 0) < (q.da ?? 0) ? ghost : undefined} ghosts={gapsOf(q)} />
    {/* the line under the operation: 2px higher than my-1 (Julian), the answer stays where it was */}
    <span className="col-span-2 h-[3px] mt-[0.125rem] mb-[0.375rem] rounded-full bg-zinc-500" />
    <span />
    <span className="text-right">{answer}</span>
  </div>
);

// The test's dialogs (Julian): modal — a dark metal window (a gradient, a light top edge, a sheen) over a dimmed,
// blurred page. × (top right), the red button, Esc or a click outside it close it (back to the test); the green button
// does what it asks. Both darken under the pointer. The red one has the keyboard at first (the safe answer)
// `oneLine` (Julian, Cancel test): the title on one line — a wider window, on a phone the title on its own line under the
// sign, and if it still doesn't fit it is zoomed down (the browser's smallest font is too big for it on a phone)
function TestDialog({ id, title, onClose, ok, okLabel, closeLabel, oneLine = false, children }: { id: string; title: string; onClose: () => void; ok: () => void; okLabel: string; closeLabel: string; oneLine?: boolean; children: ReactNode }): ReactElement {
  const closeRef = useRef<HTMLButtonElement>(null);
  // (once, when it opens: the test's clock re-renders it ten times a second)
  const closeFn = useRef(onClose);
  useEffect(() => { closeFn.current = onClose; });
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); closeFn.current(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return createPortal(
    <div className="animate-backdrop-in fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain p-4 max-sm:p-2 bg-black/60 backdrop-blur-[3px]" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}
        className={`animate-dialog-in relative m-auto w-full ${oneLine ? 'max-w-[36rem]' : 'max-w-[27rem]'} rounded-2xl border border-[#4a5059] bg-linear-[160deg,#3b4048_0%,#272b32_38%,#1b1e23_75%,#14161a_100%] p-4 sm:p-6 text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.5),0_1.5rem_3rem_rgba(0,0,0,0.6),0_0_0_1px_rgba(0,0,0,0.4)]`}>
        {/* the metal's sheen: a soft light band across the top */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 rounded-t-2xl bg-linear-[180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0)_100%]" />
        <button type="button" aria-label="Close" title="Close" onClick={onClose}
          className="absolute z-10 top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full border border-[#4a5059] bg-linear-[180deg,#3a3f46,#23262c] text-zinc-300 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.4)] hover:text-white hover:brightness-125 active:scale-95 transition-[filter,transform]">
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
        <div className={`relative flex items-center gap-3 ${oneLine ? 'max-sm:flex-col max-sm:items-start sm:pr-9' : 'pr-9'}`}>
          <span aria-hidden="true" className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-amber-500/60 bg-amber-500/15 text-amber-300 text-xl font-black shadow-[0_0_14px_rgba(245,158,11,0.3)]">!</span>
          {oneLine ? (
            <div className="min-w-0 flex-1 max-sm:w-full">
              <Fit dep={title}><h2 id={`${id}-title`} className="text-[1.15rem] sm:text-[1.3rem] font-black leading-tight text-white whitespace-nowrap">{title}</h2></Fit>
            </div>
          ) : (
            <h2 id={`${id}-title`} className="text-[1.15rem] sm:text-[1.3rem] font-black leading-tight text-white">{title}</h2>
          )}
        </div>
        <div id={`${id}-text`} className="relative">{children}</div>
        <div className="relative mt-5 flex flex-wrap justify-end gap-1.5 sm:gap-2">
          <button type="button" className={`${START_TEST} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={ok}>{okLabel}</button>
          <button ref={closeRef} type="button" className={`${CLOSE} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={onClose}>{closeLabel}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
// Finish test with questions not answered yet (Julian): says so and lists them — a number opens that question; Finish
// anyway ends the test as it is (the unanswered ones count as wrong)
function UnansweredDialog({ missing, total, onClose, onGo, onFinish }: { missing: number[]; total: number; onClose: () => void; onGo: (i: number) => void; onFinish: () => void }): ReactElement {
  const n = missing.length;
  return (
    <TestDialog id="unanswered" title="You have unanswered questions" onClose={onClose} ok={onFinish} okLabel="Finish anyway" closeLabel="Close">
      <p className="mt-3 text-[0.95rem] leading-relaxed text-zinc-300">
        You answered <b className="text-white">{total - n}</b> of <b className="text-white">{total}</b>. {n === 1 ? 'This question is' : `These ${n} questions are`} still waiting for you — tap one to go back to it:
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="list" aria-label="Unanswered questions">
        {missing.map(i => (
          <button key={i} type="button" role="listitem" onClick={() => onGo(i)} aria-label={`Question ${i + 1}`}
            className="w-9 h-9 rounded-md border border-amber-600 bg-amber-500/15 text-amber-300 text-[0.95rem] font-black cursor-pointer hover:bg-amber-500/30 active:scale-95 transition-[background-color,transform]">{i + 1}</button>
        ))}
      </div>
      <p className="mt-3 text-[0.85rem] text-zinc-400">If you finish now, they count as wrong.</p>
    </TestDialog>
  );
}
// Cancel test (Julian): asked first — Yes (green) cancels it, No (red) goes back to it
function CancelDialog({ answered, total, onClose, onCancel }: { answered: number; total: number; onClose: () => void; onCancel: () => void }): ReactElement {
  return (
    <TestDialog id="cancel-test" title="Do you really want to cancel this test?" oneLine onClose={onClose} ok={onCancel} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-[0.95rem] leading-relaxed text-zinc-300">
        {answered > 0
          ? <>You have answered <b className="text-white">{answered}</b> of <b className="text-white">{total}</b> questions. If you cancel, the test stops here and nothing is saved.</>
          : <>If you cancel, the test stops here and nothing is saved.</>}
      </p>
    </TestDialog>
  );
}

function Running({ t }: { t: AdditionTest }): ReactElement {
  const q = t.questions[t.index];
  const dense = widestOperand(t.questions) >= 4;
  const [value, setValue] = useState('');
  const [last, setLast] = useState<{ n: number; q: Question; value: number; carry: string[] } | null>(null);
  // the carries of this question (Julian): written by hand in the boxes above — nothing jumps there by itself; a click
  // (a tap) or ↑ from the answer opens the box above the column being written, a digit typed there goes back to the answer
  const [carry, setCarry] = useState<string[]>([]);
  const carryInputs = useRef<(HTMLInputElement | null)[]>([]);
  const boxes = q ? carryBoxes(q) : 0;
  const givenCarry = t.carries[t.index];
  useEffect(() => { setCarry(Array.from({ length: boxes }, (_, k) => givenCarry?.[k] ?? '')); }, [t.index, givenCarry, boxes]);
  // 1 digit with carry (Julian): at Check the carry written above the tens turns green and comes down into the answer,
  // in front of the digit typed — then the answer (with it) is kept
  const drops = q ? dropsCarry(q) : false;
  const [drop, setDrop] = useState<string | null>(null);
  const dropEl = useRef<HTMLSpanElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // The answer, written one digit per column (Julian): under each column its own box, as big as the digits above, the
  // digit in amber — the units first, then each digit typed sends the cursor one box to the left (right to left, as in a
  // column addition). Backspace in an empty box goes back one box to the right and clears it; ← → move, ↑ goes to the
  // carry box above. With carry there is one box more on the left (always, so the boxes don't tell whether the result
  // gets one digit more): the carry out of the leftmost column comes down into it at Check, or it is typed there
  const columns = q ? Math.max(String(q.a).length, String(q.b).length) : 1;
  const nCells = q && !q.choice ? columns + (q.carry ? 1 : 0) : 0;
  const [cells, setCells] = useState<string[]>([]);
  const [focusK, setFocusK] = useState<number | null>(null);
  const cellRefs = useRef<(HTMLInputElement | null)[]>([]);
  // (float, Julian) the 0s the shorter number can get: written first (the cursor starts there), only a 0 is taken; they
  // help line the places up and don't count — the question is right when its result is (kept per question here)
  const gaps = q && !q.choice ? gapsOf(q) : 0;
  const [zeros, setZeros] = useState<Record<number, string[]>>({});
  const zs = zeros[t.index] ?? [];
  const zeroRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [focusZ, setFocusZ] = useState<number | null>(null);
  // Finish test with questions left without an answer: the dialog (see UnansweredDialog)
  const [ask, setAsk] = useState(false);
  // Cancel test: asked first (see CancelDialog)
  const [askCancel, setAskCancel] = useState(false);
  // the answer the boxes make: right to left with no empty box in between (else none yet); a 0 in front falls away
  const cellsValue = (cs: string[]): string => {
    let top = -1;
    cs.forEach((c, k) => { if (c) top = k; });
    if (top < 0) return '';
    for (let k = 0; k <= top; k++) if (!cs[k]) return '';
    return cs.slice(0, top + 1).reverse().join('');
  };
  // (the digits as written, a 0 in front kept — what the carry comes down in front of; the answer itself without it)
  const noLead = (v: string) => v.replace(/^0+(?=\d)/, '');
  const cellsRaw = cellsValue(cells);
  const answerValue = q?.choice ? value : noLead(cellsRaw);
  // (Julian) with carry the leftmost box is locked: only the carry coming down fills it — the child writes the others
  const writable = q && q.carry && !q.choice ? columns : nCells;
  const checkBtn = useRef<HTMLButtonElement>(null);
  // after the carry box above column k + 1: down to that column's box, or (past the numbers) to Check
  // (Julian, phone) the keyboard must stay open: past the last column the cursor stays in the carry box — the keyboard's
  // Go key checks (Enter submits the form) — instead of going to the Check button, which would close it
  const afterCarry = (k: number) => { if (k + 1 < writable) focusCell(k + 1); };
  // at Check, the units box of the next question takes the keyboard at once (an input to an input, in the same tap):
  // it is the one box every question has, so the keyboard never closes between questions
  const keepKeyboard = () => { const a = document.activeElement; if (a instanceof HTMLInputElement && form.current?.contains(a)) cellRefs.current[0]?.focus({ preventScroll: true }); };
  const [focusC, setFocusC] = useState<number | null>(null);
  const focusCell = (k: number) => { const el = cellRefs.current[k]; if (el) { el.focus({ preventScroll: true }); el.select(); } };
  // the carry coming down (see drops): green and a little bigger in its box, then down into the answer's leftmost box,
  // growing to the answer's size (the box's digits are 0.66 of it); there it becomes the answer's first digit
  const commitRef = useRef<(v: string) => void>(() => {});
  const landTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(landTimer.current), []);
  useEffect(() => { commitRef.current = (v: string) => { const n = Number(v); keepKeyboard(); t.submit(n, carry); setLast({ n: t.index + 1, q: t.questions[t.index], value: n, carry }); }; });
  useLayoutEffect(() => {
    if (drop === null || drop === '') return;
    const el = dropEl.current, box = carryInputs.current[boxes - 1], ans = cellRefs.current[columns];
    // (Julian) a 0 written there comes down too, then fades away: the answer gets no 0 in front
    const v = drop === '0' ? answerValue : noLead(drop + cellsRaw);
    // (the answer with the carry in it stays in view a moment, then it is kept; the timer outlives this effect — setDrop(null) re-runs it)
    // ('' : landed — still nothing can be typed or checked until it is kept)
    const land = () => { if (drop !== '0') setCells(c => c.map((x, k) => (k === columns ? drop : x))); setDrop(''); landTimer.current = window.setTimeout(() => { setDrop(null); commitRef.current(v); }, 450); };
    if (!el || !box || !ans) { land(); return; }
    const b = box.getBoundingClientRect(), a = ans.getBoundingClientRect();
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const anim = el.animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(0) scale(1.35)', offset: 0.3 },
      { transform: `translateY(${dy}px) scale(${1 / 0.66})`, opacity: drop === '0' ? 0 : 1 },
    ], { duration: 1000, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' });
    anim.onfinish = land;
    return () => { anim.onfinish = null; anim.cancel(); };
    // (only when a carry starts coming down)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drop]);
  // the answer box gets the keyboard; on a small screen the question, the box and the buttons are scrolled into view
  // (going back to a question: its answer is in the box again, to be changed — Julian)
  const given = t.answers[t.index];
  useEffect(() => {
    const g = given === null || given === undefined ? '' : String(given);
    setValue(g);
    setCells(Array.from({ length: nCells }, (_, k) => g[g.length - 1 - k] ?? ''));
  }, [t.index, given, nCells]);
  const choiceRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const choiceDigits = Math.max(1, ...t.questions.flatMap(x => (x.choice ?? []).map(v => showNum(x, v, dense).length)));
  useEffect(() => {
    // (write: the first empty box from the right, the units if all are written)
    const g = t.answers[t.index];
    const len = g === null || g === undefined ? 0 : String(g).length;
    const qq = t.questions[t.index];
    const lim = qq && qq.carry && !qq.choice ? Math.max(String(qq.a).length, String(qq.b).length) : cellRefs.current.length;
    const first = cellRefs.current[len < lim ? len : 0];
    // (float: the 0s first, while they aren't all written and there is no answer yet)
    const gz = qq && !qq.choice ? gapsOf(qq) : 0;
    const zero = gz > 0 && len === 0 && !Array.from({ length: gz }, (_, j) => (zeros[t.index] ?? [])[j]).every(Boolean) ? zeroRefs.current[gz - 1] : null;
    if (!t.questions[t.index]?.choice) (zero ?? first)?.focus({ preventScroll: true });
    // (multiple choice: the picked answer, else the first, gets the keyboard)
    const ch = t.questions[t.index]?.choice;
    if (ch) choiceRefs.current[Math.max(0, ch.indexOf(t.answers[t.index] ?? NaN))]?.focus({ preventScroll: true });
    const show = () => form.current?.scrollIntoView({ block: 'nearest' });
    const id = window.setTimeout(show, 350);
    // (and again when the keyboard opens or closes: the page changes height)
    window.addEventListener('resize', show);
    return () => { window.clearTimeout(id); window.removeEventListener('resize', show); };
  }, [t.index]);
  if (!q) return <></>;
  const commit = (v: string) => {
    const n = Number(v);
    keepKeyboard();
    t.submit(n, carry);
    setLast({ n: t.index + 1, q, value: n, carry });
  };
  // (Julian) Check only when there is something new to keep: an answer not kept yet, or one changed since (the digits
  // or the carries) — a question already checked, unchanged, leaves it off (at the end, with every question answered,
  // only Finish and Cancel are left)
  const savedAnswer = t.answers[t.index];
  const changed = answerValue !== (savedAnswer === null || savedAnswer === undefined ? '' : String(savedAnswer))
    || (!q.choice && carry.join('|') !== (t.carries[t.index] ?? []).join('|'));
  const send = () => {
    if (answerValue === '' || drop !== null || !changed) return;
    const d = drops ? carry[boxes - 1] : '';
    if (d && cellsRaw.length === columns && !cells[columns]) { setDrop(d); return; }
    commit(answerValue);
  };
  const cellBox = (k: number) => (
    <>
    <input ref={el => { cellRefs.current[k] = el; }} readOnly={drop !== null || k >= writable} tabIndex={k >= writable ? -1 : undefined} value={cells[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={k === 0 ? `${q.a} plus ${q.b} equals, units` : `${q.a} plus ${q.b} equals, ${['units', 'tens', 'hundreds', 'thousands'][k] ?? 'column ' + (k + 1)}`}
      onFocus={e => { e.currentTarget.select(); setFocusK(k); }}
      onBlur={() => setFocusK(f => (f === k ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setCells(c => c.map((x, j) => (j === k ? d : x)));
        // (Julian, variant A) after each digit the cursor goes up to the carry box above the next column — always, so it
        // doesn't tell whether there is a carry; written there (or ↓), it comes down to the next column
        if (d) { if (k < boxes) carryInputs.current[k]?.focus(); else if (k + 1 < writable) focusCell(k + 1); }
      }}
      onKeyDown={e => {
        if (e.key === 'Backspace' && !cells[k] && k > 0) { e.preventDefault(); setCells(c => c.map((x, j) => (j === k - 1 ? '' : x))); focusCell(k - 1); }
        else if (e.key === 'ArrowLeft' && k + 1 < writable) { e.preventDefault(); focusCell(k + 1); }
        else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); focusCell(k - 1); }
        else if (e.key === 'ArrowUp' && boxes > 0) { e.preventDefault(); carryInputs.current[Math.min(boxes - 1, k)]?.focus(); }
      }}
      className={`block w-full h-full p-0 bg-zinc-950 border outline-none rounded-[0.12em] text-center ${oneFont(q.da !== undefined, cells[k])} font-black leading-none text-amber-200 caret-transparent ${k >= writable ? 'border-dashed border-zinc-700 pointer-events-none' : 'border-zinc-600 focus:border-amber-400'}`} />
    {/* (Julian) the cursor: 85% of the box's height, a little thicker, in its middle (the browser's own one is as tall as the box) */}
    {focusK === k && !cells[k] && drop === null && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    </>
  );
  const afterZero = (k: number) => { if (k > 0) zeroRefs.current[k - 1]?.focus(); else focusCell(0); };
  const zeroBox = (k: number) => (
    <span className="animate-zero-in relative block w-full h-full" style={zeroDelay(q, k)}>
      <input ref={el => { zeroRefs.current[k] = el; }} readOnly={drop !== null} value={zs[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
        aria-label="A 0 for the number with fewer decimals"
        onFocus={e => { e.currentTarget.select(); setFocusZ(k); }}
        onBlur={() => setFocusZ(f => (f === k ? null : f))}
        onChange={e => {
          const d = e.target.value.replace(/\D/g, '').slice(-1);
          if (d && d !== '0') return; // (only a 0 goes there)
          setZeros(z => { const cur = Array.from({ length: gaps }, (_, j) => (z[t.index] ?? [])[j] ?? ''); cur[k] = d; return { ...z, [t.index]: cur }; });
          if (d) afterZero(k);
        }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); focusCell(0); }
          else if (e.key === 'ArrowLeft' && k + 1 < gaps) { e.preventDefault(); zeroRefs.current[k + 1]?.focus(); }
          else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); zeroRefs.current[k - 1]?.focus(); }
        }}
        className={`block w-full h-full p-0 bg-transparent border border-dashed outline-none rounded-[0.12em] text-center [font-family:inherit] font-black leading-none caret-transparent text-[#cbe1e7] focus:border-amber-400 ${zs[k] ? 'border-zinc-500 animate-zero-pop' : 'border-zinc-300/80 animate-zero-glow'}`} />
      {focusZ === k && !zs[k] && (
        <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />
      )}
    </span>
  );
  const carryBox = (k: number) => (
    <>
    <input ref={el => { carryInputs.current[k] = el; }} readOnly={drop !== null} value={carry[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={`Carry into the ${['tens', 'hundreds', 'thousands'][k] ?? 'next column'}`}
      onFocus={e => { e.currentTarget.select(); setFocusC(k); }}
      onBlur={() => setFocusC(f => (f === k ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setCarry(c => c.map((x, j) => (j === k ? d : x)));
        if (d) afterCarry(k);
      }}
      onKeyDown={e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); afterCarry(k); }
        else if (e.key === 'ArrowLeft' && k + 1 < boxes) { e.preventDefault(); carryInputs.current[k + 1]?.focus(); }
        else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); carryInputs.current[k - 1]?.focus(); }
      }}
      className={`block w-full h-full p-0 bg-zinc-950 border outline-none rounded-[0.12em] text-center ${oneFont(q.da !== undefined, carry[k])} font-black text-[0.66em] leading-none caret-transparent ${drop !== null && k === boxes - 1 ? 'border-[#00994c] text-transparent' : 'border-[#3fae7a]/75 shadow-[0_0_0.14em_rgba(63,174,122,0.45),0_0.05em_0.1em_rgba(0,0,0,0.55)] focus:border-amber-400 text-amber-300'}`} />
    {/* (Julian) its cursor too: 80% of the box's height, in its middle, thick */}
    {focusC === k && !carry[k] && drop === null && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[10%] h-[80%] w-[0.075em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    {drop && k === boxes - 1 && (
      <span ref={dropEl} aria-hidden="true" className="absolute inset-0 z-10 flex items-center justify-center font-black text-[0.66em] leading-none pointer-events-none" style={{ color: RIGHT }}>{drop}</span>
    )}
    </>
  );
  return (
    // (Julian, phone) compact, so that everything fits above the keyboard: smaller gaps; the clocks on their own lines
    <div className="@container flex flex-col gap-2 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {/* (Julian) back and forth through the questions, to change an answer until Finish */}
          {/* (Julian) the question bigger (then 5% smaller again: 0.9975rem), 3px more between it and the «» (gap 0.5rem + 3px); the group 20% bigger (it showed at the 18px minimum font: 18 × 1.2) */}
          <div className="flex items-center gap-[0.6875rem]">
            <NavButton dir="prev" onClick={t.prev} disabled={!t.canPrev} />
            <span className="text-[0.9975rem] font-black text-zinc-100 whitespace-nowrap"><Steady widest={[`Question ${'8'.repeat(String(t.questions.length).length)} / ${t.questions.length}`]}>Question {t.index + 1} / {t.questions.length}</Steady></span>
            <NavButton dir="next" onClick={t.next} disabled={!t.canNext} />
          </div>
          <span className="text-[0.98rem] text-amber-300 whitespace-nowrap">{groupLabel(q)}</span>
        </div>
      </div>
      {/* (phone) the frame covers the controls while the test runs, so the elapsed time is shown here (Julian: it must
          stay in view), and under it the time left when there is a timer; each on its own line, the digits a little smaller */}
      {/* (Julian) one time only: with a timer the time left, without one the time from 0 (from md up it is in the controls) */}
      <div className="md:hidden flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className={`${LABEL} whitespace-nowrap`}>{t.remaining !== null ? 'Time left' : 'Time elapsed'}</span>
          <div className="[zoom:0.7]"><SevenSeg text={formatElapsed(t.remaining ?? t.elapsed)} label={`${t.remaining !== null ? 'Time left' : 'Elapsed time'} ${formatElapsed(t.remaining ?? t.elapsed)}`} /></div>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true">
        <div className="h-full bg-amber-500 transition-[width] duration-300" style={{ width: `${(t.answered / t.questions.length) * 100}%` }} />
      </div>
      {/* (from md up) every question: answered (amber) or not, the current one ringed; a click opens it */}
      <div className="max-md:hidden flex flex-wrap gap-1.5" role="list" aria-label="Questions">
        {t.questions.map((_, i) => (
          <button key={i} type="button" role="listitem" onClick={() => t.goTo(i)} aria-current={i === t.index || undefined}
            className={`w-8 h-8 rounded-md text-[0.8625rem] font-black cursor-pointer border ${t.answers[i] !== null ? 'border-amber-600 bg-amber-500/15 text-amber-300' : 'border-zinc-700 bg-zinc-900 text-zinc-500'} ${i === t.index ? 'ring-2 ring-amber-400' : ''}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <form ref={form} className="flex flex-wrap items-end gap-x-3 sm:gap-x-4 gap-y-2 sm:gap-y-3" onSubmit={e => { e.preventDefault(); send(); }}>
        {q.choice ? (<>
          <Column q={q} cols={colsFor(t.questions, q)} dense={dense} ghost={k => zeroShown(q, k)} answer={<Num text={value || '?'} dense={dense} dec={decOf(q)} className={`block transition-colors ${value ? 'text-cyan-200' : 'text-zinc-600'}`} />} />
          {/* (Julian) on a phone one under the other (four in one line don't fit there, not even half the size: the
              smallest font the browser draws is too big for that); from sm up side by side, as many in a row as fit.
              ← → ↑ ↓ move, Enter checks */}
          {/* (Fit: on a phone the longest answers — Pro with decimals — zoom down rather than run off the edge) */}
          <Fit dep={t.index} className="max-md:basis-full md:flex-1 md:shrink">
          <div role="radiogroup" aria-label={`${showOperand(q, 'a')} plus ${showOperand(q, 'b')} equals`} className="flex max-sm:flex-col max-sm:items-start sm:flex-wrap gap-2 sm:gap-3"
            onKeyDown={e => {
              const ch = q.choice!;
              const at = Math.max(0, ch.indexOf(Number(value)));
              const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
              if (step) { e.preventDefault(); const j = value === '' ? 0 : (at + step + ch.length) % ch.length; setValue(String(ch[j])); choiceRefs.current[j]?.focus(); }
              else if (e.key === 'Enter') { e.preventDefault(); send(); }
            }}>
            {q.choice.map((v, i) => (
              <ChoicePill key={i} font={numFont(q)} value={showNum(q, v, dense)} checked={value === String(v)} onSelect={() => setValue(String(v))}
                focusable={value === '' ? i === 0 : value === String(v)} pillRef={el => { choiceRefs.current[i] = el; }} digits={choiceDigits} />
            ))}
          </div>
          </Fit>
          <span className="basis-full h-0" aria-hidden="true" />
        </>) : (
        // (Fit: on a phone a long one — Pro with decimals — zooms down rather than run off the edge, "Carry" with it)
        <Fit dep={t.index}><Column q={q} cols={colsFor(t.questions, q)} pad="1.6rem" dense={dense} ghost={zeroBox} carry={<CarryRow n={boxes} box={carryBox} labelRight dec={decOf(q)} />} answer={<AnswerRow n={nCells} cell={cellBox} dec={decOf(q)} />} /></Fit>)}
        {/* (Julian) "Finish test": on a phone the three are a little tighter (less padding, no letter spacing, 4px apart) so they fit on one line */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button ref={checkBtn} type="submit" className={`${PRIMARY} ${TIGHT}`} disabled={answerValue === '' || drop !== null || !changed}>Check</button>
          {/* (Julian) the test ends only here (or when the time is up) */}
          {/* (Julian) "Finish test" */}
          <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={() => (t.answered < t.questions.length ? setAsk(true) : t.finishNow())}>Finish test</button>
          <button type="button" className={`${CANCEL} ${TIGHT}`} onClick={() => setAskCancel(true)}>Cancel<span className="max-sm:hidden"> test</span></button>
        </div>
      </form>
      {/* (Julian) every question answered: said in big letters (then 30% smaller), in the cyan of the +, under the rest — the answers can still
          be changed until Finish */}
      {t.answered === t.questions.length && (
        <div className="font-black uppercase tracking-[0.12em] text-cyan-400 text-[0.91rem] sm:text-[1.12rem] leading-none" role="status">Questions completed</div>
      )}
      {ask && (
        <UnansweredDialog total={t.questions.length} missing={t.answers.flatMap((a, i) => (a === null ? [i] : []))}
          onClose={() => setAsk(false)} onGo={i => { setAsk(false); t.goTo(i); }} onFinish={() => { setAsk(false); t.finishNow(); }} />
      )}
      {askCancel && (
        <CancelDialog answered={t.answered} total={t.questions.length} onClose={() => setAskCancel(false)} onCancel={() => { setAskCancel(false); t.cancel(); }} />
      )}
      <div className="min-h-6 text-sm" aria-live="polite">
        {/* (only kept: whether it is right is told at Finish, the answer can still be changed) */}
        {last && <span className="font-bold text-zinc-300">Saved: {last.n}. {showOperand(last.q, 'a', dense)} + {showOperand(last.q, 'b', dense)} = <span className="text-amber-200">{showNum(last.q, last.value, dense)}</span>{carryBoxes(last.q) > 0 && <> · carry <span className="text-amber-200">{carryText(last.q, last.carry)}</span></>}</span>}
      </div>
    </div>
  );
}

// the question squares' rows: as few as fit `per` a row, the squares shared out evenly (the first rows one more when it
// doesn't divide: 18 by 5 a row → 5 5 4 4)
const qRows = (n: number, per: number): [number, number][] => {
  const rows = Math.max(1, Math.ceil(n / per)), base = Math.floor(n / rows), extra = n % rows;
  const out: [number, number][] = [];
  for (let r = 0, at = 0; r < rows; r++) { const len = base + (r < extra ? 1 : 0); out.push([at, at + len]); at += len; }
  return out;
};
function Done({ t }: { t: AdditionTest }): ReactElement {
  const q = t.questions[t.review];
  const dense = widestOperand(t.questions) >= 4;
  const given = t.answers[t.review];
  const right = (i: number) => isRight(t.questions[i], t.answers[i], t.carries[i]);
  // (the result and the carries are judged each on its own line; the question is right only with both)
  const resultRight = given !== null && given !== undefined && q !== undefined && given === q.a + q.b;
  // (no answer: the carries aren't right either — Julian)
  const cRight = q !== undefined && given !== null && given !== undefined && carryRight(q, t.carries[t.review]);
  const anyCarry = t.questions.some(x => carryBoxes(x) > 0);
  // (Julian) the question squares in even rows: as many rows as the width needs, then the squares shared out evenly
  // among them (18 on a phone: 3 rows of 6, not 7 + 7 + 4), centred on a phone; the grid as compact as it can be
  const nQ = t.questions.length;
  const gridRef = useRef<HTMLDivElement>(null);
  const [qPer, setQPer] = useState(nQ);
  useLayoutEffect(() => {
    const el = gridRef.current, box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      const sq = el.querySelector('button')?.getBoundingClientRect().width || 1;
      const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
      setQPer(Math.max(1, Math.floor((box.clientWidth + gap) / (sq + gap))));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [nQ]);
  return (
    <div className="@container flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-2xl font-black text-zinc-100">Score {t.score} / {t.questions.length}</span>
        {t.timeUp && <span className="text-sm font-bold" style={{ color: WRONG }}>{"Time's up"}</span>}
        <span className="text-xs text-zinc-400">in {formatElapsed(t.elapsed)}</span>
      </div>
      <div ref={gridRef} className="flex flex-col gap-[0.15rem] md:gap-1.5 max-md:items-center" role="list" aria-label="Questions">
        {qRows(nQ, qPer).map(([from, to]) => (
        <div key={from} className="flex gap-[0.15rem] md:gap-1.5">
        {t.questions.slice(from, to).map((_, j) => { const i = from + j; return (
          <button key={i} type="button" role="listitem" onClick={() => t.setReview(i)} aria-current={i === t.review || undefined}
            className={`shrink-0 w-[2.1rem] h-[2.1rem] md:w-[2.4rem] md:h-[2.4rem] rounded-md text-[1.17rem] font-black cursor-pointer border ${right(i) ? 'border-emerald-600 bg-emerald-500/15 text-emerald-300' : t.answers[i] === null ? 'border-zinc-600 bg-zinc-800 text-zinc-400' : 'border-[#8f0339] bg-[#c80453] text-white'} ${i === t.review ? 'ring-2 ring-amber-400' : ''}`}>
            {i + 1}
          </button>
        ); })}
        </div>
        ))}
      </div>
      {q && (
        <div className="flex flex-wrap items-end gap-6">
          {/* (Julian, write) "Correct" on the left of the right result, on its line; "Your answer" on the same line, on the right */}
          <Fit dep={t.review} className={q.choice ? '' : 'pl-[4.4rem] sm:pl-[5.4rem]'}>
          <Column q={q} cols={colsFor(t.questions, q)} pad={q.choice ? '0rem' : '5.4rem'} dense={dense} ghost={k => zeroShown(q, k)} answer={q.choice ? <Num text={String(q.a + q.b)} dense={dense} dec={decOf(q)} className="block" style={{ color: RIGHT }} /> : (
            <span className="flex items-baseline justify-end">
              <span className="font-sans font-normal tracking-normal whitespace-nowrap text-zinc-300 text-[0.93rem] sm:text-[1.302rem] mr-[0.6rem]">Correct:</span>
              <Num text={String(q.a + q.b)} dense={dense} dec={decOf(q)} className="block" style={{ color: RIGHT }} />
            </span>
          )}
            carry={<CarryRow n={carryBoxes(q)} dec={decOf(q)} box={k => (
              <span className={`flex items-center justify-center w-full h-full border border-[#3fae7a]/75 shadow-[0_0_0.14em_rgba(63,174,122,0.45),0_0.05em_0.1em_rgba(0,0,0,0.55)] rounded-[0.12em] text-[0.66em] leading-none ${q.da !== undefined ? 'font-sans' : ''}`} style={{ color: RIGHT }}>{carriesOf(q)[k] ? '1' : ''}</span>
            )} />} />
          </Fit>
          {/* (Julian) twice the size it was (on a phone a little less, so it doesn't break into many lines); a red ✗ after a wrong answer */}
          <div className="text-[1.25rem] sm:text-[1.75rem] leading-snug text-zinc-300 flex flex-col gap-1 pb-1">
            {/* (Julian, phone) on one line: narrower « », less room beside them, and "Q16" for "Question 16" */}
            <span className="flex items-center gap-[0.3rem] sm:gap-[0.6875rem] text-amber-300 text-[0.9rem] sm:text-[1.35rem]">
              <NavButton dir="prev" onClick={t.prev} disabled={!t.canPrev} slim />
              <Steady widest={[...new Set(t.questions.map(x => groupLabel(x)))].map(g => <><span className="max-sm:hidden">Question </span><span className="sm:hidden">Q</span>{'8'.repeat(String(t.questions.length).length)} · {g}</>)}>
                <span className="max-sm:hidden">Question </span><span className="sm:hidden">Q</span>{t.review + 1} · {groupLabel(q)}
              </Steady>
              <NavButton dir="next" onClick={t.next} disabled={!t.canNext} slim />
            </span>
            {q.choice && (<>
            {/* (Julian) "Your answer" 20% smaller, the answer and its ✓ / ✗ 10% smaller (than 1.25rem / 1.75rem) */}
              <span className="whitespace-nowrap text-[0.93rem] sm:text-[1.302rem]">Your answer: <b className={ANS} style={{ color: resultRight ? RIGHT : WRONG }}>{given === null || given === undefined ? '—' : showNum(q, given, dense)}</b>{resultRight ? <b className={ANS} style={{ color: RIGHT }}> ✓</b> : <b className={ANS} style={{ color: WRONG }}> ✗</b>}</span>
            </>)}
            {/* multiple choice: the four answers again — the right one green, the one picked (if wrong) red */}
            {q.choice && (
              <span className="flex flex-wrap gap-1.5 sm:gap-2 pt-1" aria-label="The answers to pick from">
                {q.choice.map((v, i) => {
                  const ok = v === q.a + q.b, picked = v === given;
                  return (
                    <span key={i} className={`px-3 py-0.5 rounded-full border-2 ${numFont(q)} font-black text-[1rem] sm:text-[1.2rem] tabular-nums`}
                      style={ok ? { borderColor: RIGHT, color: RIGHT, background: 'rgba(0,153,76,0.12)' } : picked ? { borderColor: WRONG, color: '#fff', background: WRONG } : { borderColor: '#3f3f46', color: '#a1a1aa' }}>{showNum(q, v, dense)}</span>
                  );
                })}
              </span>
            )}
            {/* (Julian) the carries count too: written as in the boxes, the leftmost column first (– : an empty box) */}
            {/* (Julian) the line is kept (unseen) where a question has no carry, in a test that has carries: going through
                the answers, the block keeps its height and the buttons under it never move */}
            {anyCarry && (
              <span aria-hidden={carryBoxes(q) === 0 || undefined} className={`flex flex-wrap items-center gap-[0.3em] text-[0.93rem] sm:text-[1.302rem] ${carryBoxes(q) > 0 ? '' : 'invisible'}`}>Your carry:
                {/* (Julian) the carries as they were written: each in its small box, as above the numbers — green edged,
                    only the 1s in them (an empty box, or a 0: no carry); a box that is wrong has a red edge */}
                <span className="inline-flex flex-wrap gap-[0.2em]" aria-label={carryBoxes(q) > 0 ? carryText(q, t.carries[t.review]) : undefined}>
                  {Array.from({ length: Math.max(1, carryBoxes(q)) }, (_, j) => {
                    const k = carryBoxes(q) - 1 - j; // (leftmost first)
                    const w = t.carries[t.review]?.[k] ?? '';
                    const ok = carryBoxes(q) > 0 && Number(w || 0) === carriesOf(q)[k];
                    return (
                      <span key={j} className={`inline-flex items-center justify-center w-[1.155em] h-[1.155em] rounded-[0.14em] border bg-zinc-950 font-mono font-black text-[0.85em] leading-none shadow-[0_0_0.14em_rgba(63,174,122,0.45),0_0.05em_0.1em_rgba(0,0,0,0.55)]`}
                        style={{ borderColor: ok ? '#3fae7a' : WRONG, color: ok ? RIGHT : WRONG }}>{w && w !== '0' ? w : ''}</span>
                    );
                  })}
                </span>
                {cRight ? <b className={ANS} style={{ color: RIGHT }}>✓</b> : <b className={ANS} style={{ color: WRONG }}>✗</b>}</span>
            )}
            {/* (Julian, write) last: on the line of the right result, under the carries */}
            {!q.choice && <span className="whitespace-nowrap text-[0.93rem] sm:text-[1.302rem]">Your answer: <b className={ANS} style={{ color: resultRight ? RIGHT : WRONG }}>{given === null || given === undefined ? '—' : showNum(q, given, dense)}</b>{resultRight ? <b className={ANS} style={{ color: RIGHT }}> ✓</b> : <b className={ANS} style={{ color: WRONG }}> ✗</b>}</span>}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={RETAKE} onClick={t.retake}>Retake</button>
        {/* (Julian) both go back to the setup: Retake with the same additions, New test with everything free (the level too) */}
        <button type="button" className={NEW_TEST} onClick={t.newTest}>New test</button>
      </div>
      {/* (Julian) the result as a 3D ring: correct and wrong answers, the score in the middle */}
      <ResultChart score={t.score} total={t.questions.length} />
    </div>
  );
}

export function AdditionTestView({ t }: { t: AdditionTest }): ReactElement {
  return t.phase === 'setup' ? <Setup t={t} /> : t.phase === 'running' ? <Running t={t} /> : <Done t={t} />;
}
