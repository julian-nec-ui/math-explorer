"use client";

import { cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { sayParts, useVoiceOn, useVoiceProg, voiceHush, voicePause, voiceResume, voiceSay, VoiceControls } from '../explorer/ExplainBalloon';
import { createPortal } from 'react-dom';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import { carriesOf, carryBoxes, columnsOf, withoutCarry, carryRight, carryText, decimalsLabel, decOf, dropsCarry, answerRight, answerText, exprText, fopOf, fracCalc, fracOf, groupLabel, groupsOf, groupSize, isMul2, isRight, LEVELS, markBoxes, mul2Widths, mulNoCarry, partialsOf, resultOf, smallFromBig, showNum, showOperand, type Question } from './additionModel';
import { ResultChart } from './ResultChart';
import { FitScale, SlideToggle } from '../explorer/ModeToggle';
import { MAX_MINUTES, MIN_MINUTES, type AdditionTest } from './useAdditionTest';

// The addition test inside the test frame (Julian): set up (level, timer, start) → the questions one by one → the
// result (score, every question; Retake / New Test). See useAdditionTest for the rules.

// 3D push buttons (Julian), like Pause: a left-to-right gradient (darker edges, a light band a little right of the
// middle), a light top edge, a dark bottom edge and a drop under it; pressed, it sinks 2px and its drop shrinks
export const PUSH = 'whitespace-nowrap px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border text-xs font-black uppercase tracking-[1px] sm:tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default';
// Start test and Finish (Julian): the same gradient made from his #1f7a1f (darker edges, a light band right of the middle)
export const START_TEST = `${PUSH} border-[#114311] bg-linear-[90deg,#165516_0%,#1f7a1f_35%,#5e9f5e_55%,#1c6e1c_80%,#134a13_100%]`;
// (phone) the running test's three buttons, a little tighter
export const TIGHT = 'max-sm:px-[0.3rem] max-sm:tracking-normal';
// Cancel test: #c70050 (Julian)
const CANCEL = `${PUSH} border-[#6e002c] bg-linear-[90deg,#8f003a_0%,#c70050_35%,#ec4a85_55%,#b40048_80%,#800033_100%]`;
// Check: the amber of Pause, the same push
const PRIMARY = `${PUSH} border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]`;
// Retake (Julian): the same gradient and 3D push made from his #e62e00
const RETAKE = `${PUSH} border-[#831a00] bg-linear-[90deg,#bd2600_0%,#e62e00_35%,#f06a45_55%,#d62b00_80%,#9f2000_100%]`;
// New test (Julian): the same button as Retake — gradient, 3D push, size, white text — made from his #179c6d (was #1a9976, #168365, #18a070)
const NEW_TEST = `${PUSH} border-[#0d593e] bg-linear-[90deg,#138059_0%,#179c6d_35%,#5dba99_55%,#159165_80%,#106c4b_100%]`;
// The setup's picks (Julian): the one chosen — level, answers, timer — background and edge in his #99003d, the text white (before: #ed7e5f, #c1f1f1, #118888 / #cce6e6, #005c80 / #eef4f7, #b30047), its edge too
// Play (a paused demo): the green of the explanations' Resume, the same 3D push
export const RESUME = `${PUSH} border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]`;
// ▶ / ⏸, as on the explanations' Pause / Resume
const PlayPauseIcon = ({ play }: { play: boolean }) => (play
  ? <svg viewBox="0 0 12 12" className="w-3 h-3 shrink-0" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>
  : <svg viewBox="0 0 12 12" className="w-3 h-3 shrink-0" aria-hidden="true"><rect x="2.5" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /><rect x="7" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /></svg>);
// (Julian, it. 210) every content animation of Show me how and the test 0.3s slower, for 6–7-year-olds to follow (the band
// and the balloon 1.4s, digits lighting 1.2s, the answer digit growing 1.3s, the carry flights, the last carry coming
// down) and every Show me how step 0.3s longer; the controls (switch, Pause, dialogs) keep their pace
// Show me how: the blue of « » (the same 3D push)
export const SHOW_ME = `${PUSH} border-[#12416e] bg-linear-[90deg,#1a5a96_0%,#2378c4_30%,#6aa8e0_55%,#2a82cc_78%,#185a94_100%]`;
// (Show me how, the mistake) bold words in the red gradient of Close, as text (words already coloured keep their colour)
const ERR_BOLD = '[&_b:not([style])]:bg-linear-[90deg,#d42a2a_0%,#ff7a6b_50%,#e02a35_100%] [&_b:not([style])]:bg-clip-text [&_b:not([style])]:text-transparent';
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
// the carries (Julian): the word "Carry" and every carry digit, everywhere
const CARRY = '#6be83f';
// (it. 303) the borrows of a subtraction: the red of the borrows in Learning
const BORROW = '#ff6b6b';
const markColor = (q: { op?: string }): string => (q.op === 'sub' ? BORROW : CARRY);
const signOf = (q: { op?: string; carry?: boolean; fop?: 'add' | 'sub' | 'mul' | 'div' }): string => (q.op === 'frac' ? { add: '+', sub: '−', mul: '×', div: ':' }[fopOf(q)] : q.op === 'sub' ? '−' : q.op === 'mul' ? '×' : q.op === 'div' ? ':' : '+');
const opWord = (q: { op?: string }): string => (q.op === 'sub' ? 'minus' : q.op === 'mul' ? 'times' : q.op === 'div' ? 'divided by' : 'plus');
// (Julian) "no carry" in the demo's words: bold, in this pink — the child sees at once that nothing goes up
const NO_CARRY = '#ff0066';
// « » beside "Question N / 18" (Julian): the Prev / Next buttons of the controls, without their text, in a lighter blue —
// the same 3D push (gradient, light top edge, drop; pressed it sinks 2px)
const NAV = 'flex items-center justify-center w-10 h-7 rounded-lg border border-[#12416e] bg-linear-[90deg,#1a5a96_0%,#2378c4_30%,#6aa8e0_55%,#2a82cc_78%,#185a94_100%] text-white cursor-pointer transition-[transform,box-shadow,filter] duration-150 ease-out shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-0.5 active:scale-[0.97] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)] disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100 disabled:active:translate-y-0 disabled:active:scale-100';
const Chevrons = ({ dir }: { dir: 'prev' | 'next' }) => (
  <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
    <path d={dir === 'prev' ? 'M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5' : 'M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5'} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
// The help's signs (Julian): no background (not the ⏸ emoji) — ▶ green, ⏸ in the amber of Pause, both as big;
// « » bigger and thicker, white
const HelpSign = ({ sign }: { sign: 'play' | 'pause' | 'prev' | 'next' }) => (
  // (« » 13% smaller than ▶ ⏸, Julian — the stroke thickened in step, so the lines stay as thick; the two arrows
  // of each 1px further apart)
  <svg viewBox="0 0 16 16" aria-hidden="true" className={`inline-block ${sign === 'prev' || sign === 'next' ? 'w-[1em] h-[1em] align-[-0.14em]' : 'w-[1.15em] h-[1.15em] align-[-0.2em]'}`}>
    {sign === 'play' && <path d="M4 2 13.5 8 4 14z" fill="#3ecf6b" />}
    {sign === 'pause' && <><rect x="3" y="2" width="3.6" height="12" rx="0.9" fill="#f0bd3a" /><rect x="9.4" y="2" width="3.6" height="12" rx="0.9" fill="#f0bd3a" /></>}
    {(sign === 'prev' || sign === 'next') && <path d={sign === 'prev' ? 'M7.5 3 2.5 8 7.5 13M14 3 9 8l5 5' : 'M2 3 7 8 2 13M8.5 3 13.5 8 8.5 13'} fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />}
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
const ChoicePill = ({ value, checked, onSelect, focusable, pillRef, digits, font = 'font-sans' }: { value: string; checked: boolean; onSelect: () => void; focusable: boolean; pillRef: (el: HTMLButtonElement | null) => void; digits: number; font?: string }) => (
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

function Setup({ t, back = false }: { t: AdditionTest; back?: boolean }): ReactElement {
  const groups = groupsOf(t.level, t.float, t.op);
  const retake = t.retakeOf !== null;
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
// (Julian: everywhere now, not only with decimals — no 1 with a foot anywhere)
const numFont = (_q: { da?: number }): string => 'font-sans';
const NUM = 'text-right tracking-[var(--tr)] pr-[calc(0.25rem+1px)]';
const numbersWidth = (cols: number): string => `calc(${cols} * ${PITCH} + 0.75rem + 0.3em + var(--pg))`;
export const widestResult = (qs: Question[]): number => Math.max(1, ...qs.map(q => String(resultOf(q)).length));
// (Julian, write) the numbers' room only as wide as the longest number of the test (3 digits in Beginner), so the line
// under them is no longer than it needs: the box for the carry that comes out, and a 4-digit result, sit under the +
// (multiplication by 2 digits: its rows are 2 longer than the first number — the 0 at the end and one digit more)
export const widestOperand = (qs: Question[]): number => Math.max(1, ...qs.map(q => (isMul2(q) && !q.choice ? mul2Widths(q).sum : Math.max(String(q.a).length, String(q.b).length))));
const colsFor = (qs: Question[], q: Question): number => (q.choice ? widestResult(qs) : widestOperand(qs));
// The carry row above the first number (Julian; greenish edges with a little shadow): a square box above each column a
// carry goes into (the tens, the hundreds, …, and the one past the numbers), centred over its column. The row is always
// there (also without boxes), so the operation never moves from one question to the next. Box k sits over column k + 1
// `labelAtLine` (Show me how, Julian): "Carry" right of the numbers, starting where the line under them ends (clear of the lit column)
// `sub` (it. 303): a subtraction's borrows — "Borrow", in their red
const CarryRow = ({ n, box, labelRight = false, dec = 0, labelAtLine = false, sub = false }: { n: number; box: (k: number) => ReactElement; labelRight?: boolean; dec?: number; labelAtLine?: boolean; sub?: boolean }) => (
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
        style={labelAtLine ? { height: CQ, left: 'calc(100% + 0.25rem)' } : labelRight ? { height: CQ, left: `calc(100% - (${colCentre(0)}) + ${CQ} / 2 - 0.5ch + 0.2rem)` } : { height: CQ, right: `calc(${colCentre(n, dec)} + ${CQ} / 2 + 0.4rem)` }}>
        <span className="font-sans font-black text-[0.8625rem] leading-none tracking-normal whitespace-nowrap" style={{ color: sub ? BORROW : CARRY }}>{sub ? 'Borrow' : 'Carry'}</span>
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
      <span aria-hidden="true" data-demo-target="point" className="absolute z-10 rounded-full bg-[#cbe1e7] pointer-events-none" style={{ width: 'var(--pd)', height: 'var(--pd)', bottom: '0.06em', right: `calc(${pointAt(dec)} - var(--pd) / 2)` }} />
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
// `hi` (Show me how, Julian): the digit of column hi — being added — lit in #ff5252, fading in
const Num = ({ text, dense, dec = 0, className = '', style, ghosts = 0, ghost, hi, hiOut }: { text: string; dense: boolean; dec?: number; className?: string; style?: CSSProperties; ghosts?: number; ghost?: (k: number) => ReactElement; hi?: number; hiOut?: number }) => {
  const digits = /^[\d\u00a0]+$/.test(text);
  const whole = digits ? text.length - dec : 0;
  const hiIdx = hi !== undefined && /\d/.test(text[text.length - 1 - hi] ?? '') ? text.length - 1 - hi : -1;
  const outIdx = hiOut !== undefined && /\d/.test(text[text.length - 1 - hiOut] ?? '') ? text.length - 1 - hiOut : -1;
  return (
    <span className={`relative ${NUM} ${className}`} style={style}>
      {dec > 0 && whole > 0 ? <>{footless(text.slice(0, whole), hiIdx, outIdx)}<span className="ml-[var(--pg)]">{blankAsZero(text.slice(whole), hiIdx - whole, outIdx - whole)}</span></> : footless(text, hiIdx, outIdx)}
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
function blankAsZero(t: string, hiAt = -1, outAt = -1): ReactNode {
  const n = t.length - t.replace(/\u00a0+$/, '').length;
  return n ? <>{footless(t.slice(0, t.length - n), hiAt, outAt)}<span className="invisible">{'0'.repeat(n)}</span></> : footless(t, hiAt, outAt);
}
// each 1 drawn in the sans font, in a box exactly one column wide (1ch + the spacing after it, as a letter of the text)
// `hiAt` / `outAt` (Show me how, Julian): the digit being added turns brick red, slowly, once the lit column has settled
// over it (`--hd`: when); the one of the column just left turns back from brick red to the numbers' colour
function footless(t: string, hiAt = -1, outAt = -1): ReactNode {
  if ((hiAt < 0 || hiAt >= t.length) && (outAt < 0 || outAt >= t.length)) {
    if (!t.includes('1')) return t;
    return t.split(/(1)/).map((part, i) => (part === '1'
      ? <span key={i} className="inline-flex justify-center w-[1ch] mr-[var(--tr)] tracking-normal"><span className="font-sans">1</span></span>
      : part));
  }
  return [...t].map((c, i) => {
    // (the box one column of the MONO font wide — its ch, not the sans font's — the sans 1 centred in it, Julian)
    const one = c === '1' ? 'inline-flex justify-center w-[1ch] mr-[var(--tr)] tracking-normal' : '';
    const g = c === '1' ? <span className="font-sans">1</span> : c;
    if (i === hiAt) return <span key={`hi${i}`} className={`animate-digit-hi ${one}`}>{g}</span>;
    if (i === outAt) return <span key={`out${i}`} className={`animate-digit-out ${one}`}>{g}</span>;
    return one ? <span key={i} className={one}>{g}</span> : <span key={i}>{c}</span>;
  });
}
// (an answer box, a carry box: a 1 written in it without the foot too, float)
const oneFont = (_float: boolean, v: string | undefined): string => (v === '1' ? 'font-sans' : '[font-family:inherit]');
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
// `band` (Show me how): the column being added, lit across the whole operation
// `roomy` (Show me how, Julian): the columns 2px further apart (1px on each side of a digit, and of a comma or a point)
// `bandFromCarry`: the lit column starts at the carry box over it (else at the first number: no empty room above)
// `bandFrom`: the column the lit one has just left (its digits turn back); `hiDelay`: when the digits turn brick red
const Column = ({ q, cols, answer, carry, pad = '0rem', dense = false, ghost, band, roomy = false, bandFromCarry = false, bandFrom, hiDelay = '1.1s' }: { q: Question; cols: number; answer?: ReactElement; carry?: ReactElement; pad?: string; dense?: boolean; ghost?: (k: number) => ReactElement; band?: number; roomy?: boolean; bandFromCarry?: boolean; bandFrom?: number; hiDelay?: string }) => (
  <div className={`relative inline-grid gap-x-3 font-mono font-black [--colfs:1.75rem] sm:[--colfs:2rem] leading-none sm:leading-tight text-[#cbe1e7] tabular-nums`}
    style={{ gridTemplateColumns: `auto ${numbersWidth(cols)}`, fontSize: `min(var(--colfs), calc((100cqw - 1.6rem - ${pad}) / ${(cols * (dense ? 0.93 : 1.15) + 1.1 + (q.da !== undefined ? 0.3 : 0)).toFixed(2)}))`,
      ...(dense ? { '--tr': '0.33em', '--sq': '0.87em', '--cq': '0.76em' } : { '--tr': '0.55em', '--sq': '1.05em', '--cq': '0.86em' }),
      '--hd': hiDelay,
      // (Show me how, Julian) the answer boxes 1px bigger on every side too
      ...(roomy ? { '--tr': dense ? 'calc(0.33em + 0.14rem)' : 'calc(0.55em + 0.14rem)', '--sq': dense ? 'calc(0.87em + 0.09rem)' : 'calc(1.05em + 0.09rem)' } : {}),
      // (float, Julian) the answer boxes bigger: as wide as a column less ~2px, so ~2px between two of them; the point
      // (--pd across) gets --pg more room, ~2px on each side of it
      ...(q.da !== undefined ? { '--sq': 'calc(1ch + var(--tr) - 0.09rem)', '--pd': '0.18em', '--pg': 'calc(var(--pd) + 0.09rem)' } : { '--pg': '0px' }) } as unknown as CSSProperties}>
    {carry && <><span />{carry}</>}
    <span />
    <Num text={operandText(q, 'a')} dense={dense} dec={decOf(q)} hi={band} hiOut={bandFrom} ghost={(q.da ?? 0) < (q.db ?? 0) ? ghost : undefined} ghosts={gapsOf(q)} />
    {/* (Julian) the + 20px nearer the numbers, and raised halfway between the two numbers (half a line up, plus ~0.1em:
        its own middle sits that much under the digits' middle) — write; multiple choice: in line with the second number */}
    <span className={`text-cyan-400 translate-x-[0.909rem] ${q.choice ? '-translate-y-[0.1em]' : '-translate-y-[0.6em] sm:-translate-y-[0.725em]'}`}>{signOf(q)}</span>
    <Num text={operandText(q, 'b')} dense={dense} dec={decOf(q)} hi={band} hiOut={bandFrom} ghost={(q.db ?? 0) < (q.da ?? 0) ? ghost : undefined} ghosts={gapsOf(q)} />
    {/* the line under the operation: 2px higher than my-1 (Julian), the answer stays where it was */}
    <span className="col-span-2 h-[3px] mt-[0.125rem] mb-[0.375rem] rounded-full bg-zinc-500" />
    <span />
    <span className="text-right">{answer}</span>
    {band !== undefined && (
      // (Julian) as wide as the answer box (and a little more); it slides slowly from one column to the next (and, see Demo,
      // flashes a little when it gets there)
      // (Julian) only as tall as what is in that column — from its carry box (or its first number) down to its answer
      // box, the same little margin above and below
      <span data-demo-target="band" aria-hidden="true" className={`animate-band-in pointer-events-none absolute ${carry && !bandFromCarry ? 'top-[calc(0.96em-0.14em)]' : '-top-[0.14em]'} -bottom-[0.14em] rounded-[0.2em] bg-cyan-400/10 shadow-[0_0_0_2px_rgba(34,211,238,0.6),0_0_16px_rgba(34,211,238,0.35)] transition-[right] duration-[1400ms] ease-in-out`}
        style={{ width: `calc(${SQ} + 0.16em)`, right: `calc(${colCentre(band, decOf(q))} - (${SQ} + 0.16em) / 2)`, transitionDelay: bandFrom !== undefined ? `${BAND_WAIT}s` : '0s' }} />
    )}
  </div>
);

// Multiplication by 2 digits (it. 308, Julian): written as at school — the two numbers, a line, the first row (× the
// units digit), "+" and the second row (× the tens digit, its 0 at the end already there), a line, the sum
const Mul2Column = ({ q, cols, dense = false, pad = '0rem', p1, p2, sum }: { q: Question; cols: number; dense?: boolean; pad?: string; p1: ReactElement; p2: ReactElement; sum: ReactElement }) => (
  <div className="relative inline-grid gap-x-3 font-mono font-black [--colfs:1.75rem] sm:[--colfs:2rem] leading-none sm:leading-tight text-[#cbe1e7] tabular-nums"
    style={{ gridTemplateColumns: `auto ${numbersWidth(cols)}`, fontSize: `min(var(--colfs), calc((100cqw - 1.6rem - ${pad}) / ${(cols * (dense ? 0.93 : 1.15) + 1.1).toFixed(2)}))`,
      ...(dense ? { '--tr': '0.33em', '--sq': '0.87em', '--cq': '0.76em' } : { '--tr': '0.55em', '--sq': '1.05em', '--cq': '0.86em' }), '--pg': '0px' } as unknown as CSSProperties}>
    <span />
    <Num text={String(q.a)} dense={dense} />
    <span className="text-cyan-400 translate-x-[0.909rem] -translate-y-[0.1em]">×</span>
    <Num text={String(q.b)} dense={dense} />
    <span className="col-span-2 h-[3px] mt-[0.125rem] mb-[0.375rem] rounded-full bg-zinc-500" />
    <span />
    <span className="text-right">{p1}</span>
    <span className="self-center mt-[0.3rem] text-cyan-400 translate-x-[0.909rem]">+</span>
    <span className="text-right mt-[0.3rem]">{p2}</span>
    <span className="col-span-2 h-[3px] mt-[0.4rem] mb-[0.375rem] rounded-full bg-zinc-500" />
    <span />
    <span className="text-right">{sum}</span>
  </div>
);

// Division (it. 309, Julian): written on one line, as at school — 59 : 7 = then the boxes of the quotient (left to
// right, the way division goes), and "r" with the remainder's box, or the point and 3 boxes for the decimals
const DivLine = ({ q, answer, pad = '0rem' }: { q: Question; answer: ReactNode; pad?: string }) => {
  const n = String(q.a).length + String(q.b).length + String(Math.floor(q.a / q.b)).length + (q.dm ? 5 : 4);
  return (
    <div className="flex flex-wrap items-center gap-x-[0.3em] gap-y-2 font-mono font-black leading-none text-[#cbe1e7] tabular-nums"
      style={{ fontSize: `min(2rem, calc((100cqw - 1rem - ${pad}) / ${(n * 0.95).toFixed(2)}))`, '--sq': '1.05em' } as unknown as CSSProperties}>
      <span className="font-sans">{q.a}</span>
      <span className="text-cyan-400">:</span>
      <span className="font-sans">{q.b}</span>
      <span className="text-cyan-400">=</span>
      {answer}
    </div>
  );
};
// Fractions (it. 311, Julian): the two fractions stacked as at school (the top number, a bar, the bottom number), the
// sign between them, "=" and the answer: a box on top and a box under a bar
const Frac = ({ n, d, className = '', style }: { n: ReactNode; d: ReactNode; className?: string; style?: CSSProperties }) => (
  <span className={`inline-flex flex-col items-center leading-none font-sans ${className}`} style={style}>
    <span className="px-[0.1em]">{n}</span>
    <span aria-hidden="true" className="self-stretch h-[0.08em] my-[0.12em] rounded-full bg-current" />
    <span className="px-[0.1em]">{d}</span>
  </span>
);
// (it. 313, + / −) each fraction with its sign, in round brackets as in Learning: (−2/3) + (+1/4)
const Signed = ({ s, children }: { s: number; children: ReactNode }) => (
  <span className="inline-flex items-center gap-x-[0.08em]"><span className="font-sans font-normal text-[1.3em] text-zinc-400">(</span><span className={s < 0 ? 'text-[#ff6b6b]' : 'text-[#6be83f]'}>{s < 0 ? '−' : '+'}</span>{children}<span className="font-sans font-normal text-[1.3em] text-zinc-400">)</span></span>
);
// a fraction given as one number (its sign on the numerator): −5/6 → − then 5 over 6
const SFrac = ({ v, className = '', style }: { v: number; className?: string; style?: CSSProperties }) => {
  const [n, d] = fracOf(v);
  return <span className={`inline-flex items-center gap-x-[0.1em] ${className}`} style={style}>{n < 0 && <span>−</span>}<Frac n={Math.abs(n)} d={d} /></span>;
};
const FracLine = ({ q, answer, pad = '0rem' }: { q: Question; answer: ReactNode; pad?: string }) => {
  const [n1, d1, n2, d2] = q.fr ?? [0, 1, 0, 1];
  const one = (k: 0 | 1) => { const f = <Frac n={k ? n2 : n1} d={k ? d2 : d1} />; return q.fs ? <Signed s={q.fs[k]}>{f}</Signed> : f; };
  return (
    <div className="flex items-center gap-x-[0.35em] font-black leading-none text-[#cbe1e7] tabular-nums"
      style={{ fontSize: `min(2rem, calc((100cqw - 1rem - ${pad}) / ${q.fs ? 11 : 8}))` }}>
      {one(0)}
      <span className="text-cyan-400">{signOf(q)}</span>
      {one(1)}
      <span className="text-cyan-400">=</span>
      {answer}
    </div>
  );
};
const DIV_BOX = 'block w-full h-full p-0 bg-zinc-950 border border-zinc-600 focus:border-amber-400 outline-none rounded-[0.12em] text-center [font-family:inherit] font-black leading-none text-amber-200 caret-transparent';

// The test's dialogs (Julian): modal — a dark metal window (a gradient, a light top edge, a sheen) over a dimmed,
// blurred page. × (top right), the red button, Esc or a click outside it close it (back to the test); the green button
// does what it asks. Both darken under the pointer. The red one has the keyboard at first (the safe answer)
// `oneLine` (Julian, Cancel test): the title on one line — a wider window, on a phone the title on its own line under the
// sign, and if it still doesn't fit it is zoomed down (the browser's smallest font is too big for it on a phone)
export function TestDialog({ id, title, onClose, ok, okLabel, closeLabel, close, focusOk = false, oneLine = false, icon = '!', children }: { id: string; title: string; onClose: () => void; ok: () => void; okLabel: string; closeLabel?: string; close?: () => void; focusOk?: boolean; oneLine?: boolean; icon?: string; children: ReactNode }): ReactElement {
  const closeRef = useRef<HTMLButtonElement>(null);
  // (without a Close button — a help — the ok button gets the focus)
  const okRef = useRef<HTMLButtonElement>(null);
  // (once, when it opens: the test's clock re-renders it ten times a second)
  const closeFn = useRef(onClose);
  useEffect(() => { closeFn.current = onClose; });
  useEffect(() => {
    ((focusOk ? okRef.current : null) ?? closeRef.current ?? okRef.current)?.focus({ preventScroll: true });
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
          <span aria-hidden="true" className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-amber-500/60 bg-amber-500/15 text-amber-300 text-xl font-black shadow-[0_0_14px_rgba(245,158,11,0.3)]"><span className="-translate-x-[0.045rem]" style={{ textShadow: '0.6px 0 0 currentColor, -0.6px 0 0 currentColor' }}>{icon}</span></span>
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
          <button ref={okRef} type="button" className={`${START_TEST} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={ok}>{okLabel}</button>
          {closeLabel && <button ref={closeRef} type="button" className={`${CLOSE} ${TIGHT} ${DIALOG_HOVER} min-w-[4.5rem]`} onClick={close ?? onClose}>{closeLabel}</button>}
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
  const boxes = q ? markBoxes(q) : 0;
  // (multiplication by 2 digits, it. 308: the two partial rows — their digits per box, kept as the question's "carries")
  const mul2 = q ? isMul2(q) && !q.choice : false;
  const mw = q && mul2 ? mul2Widths(q) : { p1: 0, p2: 0, sum: 0 };
  const [pRows, setPRows] = useState<string[][]>([[], []]);
  const pRefs = useRef<(HTMLInputElement | null)[][]>([[], []]);
  const [focusP, setFocusP] = useState<string | null>(null);
  // (division, it. 309: the quotient's boxes, left to right; the remainder's box, or the 3 decimals' boxes)
  const isDiv = q?.op === 'div' && !q.choice;
  const divW = q && q.op === 'div' ? String(Math.floor(q.a / q.b)).length : 0;
  const [dq, setDq] = useState<string[]>([]);
  const [dd, setDd] = useState<string[]>(['', '', '']);
  const [drm, setDrm] = useState('');
  const dRefs = useRef<(HTMLInputElement | null)[]>([]);
  // (fractions, it. 311: the answer's top and bottom numbers, each in its own box)
  const isFrac = q?.op === 'frac' && !q.choice;
  const [fn, setFn] = useState('');
  const [fd, setFd] = useState('');
  // (+ / −: the answer's sign, a ± button before it)
  const [fneg, setFneg] = useState(false);
  const fRefs = useRef<(HTMLInputElement | null)[]>([]);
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
  const nCells = q && !q.choice ? (mul2 ? mw.sum : columns + (q.carry && q.op !== 'sub' ? 1 : 0)) : 0;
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
  // (division: one number — quotient·1000 + remainder, or the result in thousandths; '' while a box is missing)
  const divValue = (): string => {
    if (!q || q.op !== 'div' || dq.length !== divW || dq.some(x => !x)) return '';
    const whole = Number(dq.join(''));
    if (!q.dm) return String(whole * 1000 + Number(drm || 0));
    const last = dd.reduce((m, x, k) => (x ? k : m), -1);
    for (let k = 0; k < last; k++) if (!dd[k]) return '';
    return String(whole * 1000 + Number(dd.map(x => x || '0').join('')));
  };
  const answerValue = q?.choice ? value : q?.op === 'div' ? divValue() : q?.op === 'frac' ? (fn && fd && Number(fd) > 0 && Number(fn) > 0 ? String((fneg ? -1 : 1) * (Number(fn) * 1000 + Number(fd))) : '') : noLead(cellsRaw);
  // (2 digits: the rows as written — the second with its 0; what is kept in place of the carries)
  const pVal = (k: number): string => {
    const r = pRows[k] ?? [];
    if (k === 0) return noLead(cellsValue(r));
    const body = cellsValue(r.slice(1));
    return body ? noLead(body + '0') : '';
  };
  const work = mul2 ? [pVal(0), pVal(1)] : carry;
  // (Julian) with carry the leftmost box is locked: only the carry coming down fills it — the child writes the others
  const writable = q && q.carry && !q.choice && q.op !== 'sub' && !mul2 ? columns : nCells;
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
  // (the carry starting to come down a moment after it is written; Check pressed before it came down: kept once landed)
  const dropT = useRef(0);
  const commitAfter = useRef(false);
  // (just landed: the answer's digit in the carry's green, turning to the answer's amber)
  const [landed, setLanded] = useState(false);
  // (Check with empty boxes left: they flash red — a new key each time)
  const [missing, setMissing] = useState(0);
  useEffect(() => { setMissing(0); }, [t.index]);
  useEffect(() => { setLanded(false); }, [t.index]);
  useEffect(() => () => { window.clearTimeout(landTimer.current); window.clearTimeout(dropT.current); }, []);
  useEffect(() => { commitRef.current = (v: string) => { const n = Number(v); keepKeyboard(); t.submit(n, work); setLast({ n: t.index + 1, q: t.questions[t.index], value: n, carry: work }); }; });
  useLayoutEffect(() => {
    if (drop === null || drop === '') return;
    const el = dropEl.current, box = carryInputs.current[boxes - 1], ans = cellRefs.current[columns];
    // (Julian) a 0 written there comes down too, then fades away: the answer gets no 0 in front
    const v = drop === '0' ? answerValue : noLead(drop + cellsRaw);
    // (the answer with the carry in it stays in view a moment, then it is kept; the timer outlives this effect — setDrop(null) re-runs it)
    // ('' : landed — still nothing can be typed or checked until it is kept)
    // (Julian) it comes down by itself as soon as it is written: landed, it stays in the answer and Check is on — the
    // answer is kept only by Check (if Check brought it down, it is kept right after)
    const land = () => {
      if (drop !== '0') { setCells(c => c.map((x, k) => (k === columns ? drop : x))); setLanded(true); }
      if (commitAfter.current) { commitAfter.current = false; setDrop(''); landTimer.current = window.setTimeout(() => { setDrop(null); commitRef.current(v); }, 450); }
      else setDrop(null);
    };
    if (!el || !box || !ans) { land(); return; }
    const b = box.getBoundingClientRect(), a = ans.getBoundingClientRect();
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    // (Julian) it grows a little in its box, flies down and arrives 30% smaller than its place, then grows slowly to its
    // size there — it doesn't vanish and come back: the answer's digit takes over from it in the same look
    const full = 1 / 0.66;
    const anim = el.animate([
      { transform: 'translateY(0) scale(1)', easing: 'ease-out' },
      { transform: 'translateY(0) scale(1.35)', offset: 0.22, easing: 'cubic-bezier(.45,0,.3,1)' },
      { transform: `translateY(${dy}px) scale(${full * 0.7})`, offset: 0.62, easing: 'cubic-bezier(.3,0,.25,1)' },
      { transform: `translateY(${dy}px) scale(${full})`, opacity: drop === '0' ? 0 : 1 },
    ], { duration: 2000, fill: 'forwards' });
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
  useEffect(() => {
    const qq = t.questions[t.index];
    if (!qq || qq.op !== 'frac' || qq.choice) return;
    const g = t.answers[t.index];
    if (g === null || g === undefined) { setFn(''); setFd(''); setFneg(false); return; }
    const [n, d] = fracOf(g);
    setFn(String(Math.abs(n))); setFd(String(d)); setFneg(n < 0);
  }, [t.index, t.questions, t.answers]);
  useEffect(() => {
    const qq = t.questions[t.index];
    if (!qq || qq.op !== 'div' || qq.choice) return;
    const g = t.answers[t.index], w = String(Math.floor(qq.a / qq.b)).length;
    if (g === null || g === undefined) { setDq(Array.from({ length: w }, () => '')); setDd(['', '', '']); setDrm(''); return; }
    const whole = String(Math.floor(g / 1000)).padStart(w, '0').slice(-w), f = g % 1000;
    setDq(whole.split(''));
    setDd(qq.dm ? String(f).padStart(3, '0').replace(/0+$/, '').padEnd(3, ' ').split('').map(x => (x === ' ' ? '' : x)) : ['', '', '']);
    setDrm(!qq.dm && f ? String(f) : '');
  }, [t.index, t.questions, t.answers]);
  useEffect(() => {
    const qq = t.questions[t.index];
    if (!qq || !isMul2(qq) || qq.choice) return;
    const w = mul2Widths(qq), g = t.carries[t.index] ?? [];
    const row = (v: string, n: number) => Array.from({ length: n }, (_, k) => v[v.length - 1 - k] ?? '');
    setPRows([row(g[0] ?? '', w.p1), row(g[1] ?? '', w.p2).map((x, k) => (k === 0 ? '0' : x))]);
  }, [t.index, t.questions, t.carries]);
  const choiceRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const choiceDigits = Math.max(1, ...t.questions.flatMap(x => (x.choice ?? []).map(v => answerText(x, v, dense).length)));
  useEffect(() => {
    // (write: the first empty box from the right, the units if all are written)
    const g = t.answers[t.index];
    const len = g === null || g === undefined ? 0 : String(g).length;
    const qq = t.questions[t.index];
    const lim = qq && qq.carry && !qq.choice && qq.op !== 'sub' ? Math.max(String(qq.a).length, String(qq.b).length) : cellRefs.current.length;
    const first = cellRefs.current[len < lim ? len : 0];
    // (float: the 0s first, while they aren't all written and there is no answer yet)
    const gz = qq && !qq.choice ? gapsOf(qq) : 0;
    const zero = gz > 0 && len === 0 && !Array.from({ length: gz }, (_, j) => (zeros[t.index] ?? [])[j]).every(Boolean) ? zeroRefs.current[gz - 1] : null;
    // (2 digits: the first row's units first, while nothing is written in it)
    const p0 = qq && isMul2(qq) && !qq.choice && !(t.carries[t.index]?.[0]) ? pRefs.current[0][0] : null;
    const d0 = qq && qq.op === 'div' && !qq.choice ? dRefs.current[0] : null;
    const f0 = qq && qq.op === 'frac' && !qq.choice ? fRefs.current[0] : null;
    if (!t.questions[t.index]?.choice) (f0 ?? d0 ?? p0 ?? zero ?? first)?.focus({ preventScroll: true });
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
    t.submit(n, work);
    setLast({ n: t.index + 1, q, value: n, carry: work });
  };
  // (Julian) Check only when there is something new to keep: an answer not kept yet, or one changed since (the digits
  // or the carries) — a question already checked, unchanged, leaves it off (at the end, with every question answered,
  // only Finish and Cancel are left)
  const savedAnswer = t.answers[t.index];
  const changed = answerValue !== (savedAnswer === null || savedAnswer === undefined ? '' : String(savedAnswer))
    || (!q.choice && work.join('|') !== (t.carries[t.index] ?? []).join('|'));
  // (Julian) Check is on as soon as anything is written — a digit of the answer or a carry — and stays on, also while
  // the last carry comes down (pressed then: kept as soon as it has landed). Off only with nothing written, or with an
  // answer already kept and unchanged
  const anyWritten = q.choice ? value !== '' : isFrac ? fn !== '' || fd !== '' || fneg : isDiv ? dq.some(Boolean) || dd.some(Boolean) || drm !== '' : cells.some(Boolean) || work.some(Boolean);
  const send = () => {
    if (!anyWritten || !changed) return;
    if (drop !== null) { commitAfter.current = true; return; }
    const d = drops ? carry[boxes - 1] : '';
    if (d && cellsRaw.length === columns && !cells[columns]) { window.clearTimeout(dropT.current); commitAfter.current = true; setDrop(d); return; }
    // (something written, but the answer has empty boxes: not kept — the empty boxes flash red and the first takes the
    // cursor, so the child sees what is left to write)
    if (answerValue === '' && isFrac) {
      setMissing(m => m + 1);
      fRefs.current[fn ? 1 : 0]?.focus();
      return;
    }
    if (answerValue === '' && isDiv) {
      setMissing(m => m + 1);
      const k = dq.findIndex(x => !x);
      dRefs.current[k >= 0 ? k : divW + dd.findIndex(x => !x)]?.focus();
      return;
    }
    if (answerValue === '') {
      setMissing(m => m + 1);
      const k = Array.from({ length: writable }, (_, j) => j).find(j => !cells[j]);
      if (k !== undefined) focusCell(k);
      return;
    }
    commit(answerValue);
  };
  const cellBox = (k: number) => (
    <>
    <input ref={el => { cellRefs.current[k] = el; }} readOnly={drop !== null || k >= writable} tabIndex={k >= writable ? -1 : undefined} value={cells[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={k === 0 ? `${q.a} ${opWord(q)} ${q.b} equals, units` : `${q.a} ${opWord(q)} ${q.b} equals, ${['units', 'tens', 'hundreds', 'thousands'][k] ?? 'column ' + (k + 1)}`}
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
      className={`block w-full h-full p-0 bg-zinc-950 border outline-none rounded-[0.12em] text-center ${oneFont(q.da !== undefined, cells[k])} font-black leading-none text-amber-200 caret-transparent ${landed && k === columns && drops ? 'animate-carry-landed' : ''} ${missing && k < writable && !cells[k] ? (missing % 2 ? 'animate-missing' : 'animate-missing-b') : ''} ${k >= writable ? 'border-dashed border-zinc-700 pointer-events-none' : 'border-zinc-600 focus:border-amber-400'}`} />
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
  // the fraction's answer: the top box, a bar, the bottom box (up to 3 digits each); ↓ / ↑ move between them
  const fracBox = (k: 0 | 1) => {
    const v = k ? fd : fn;
    return (
      <span className="relative inline-block" style={{ width: '2.1em', height: '1.05em' }}>
        <input ref={el => { fRefs.current[k] = el; }} value={v} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={3}
          aria-label={k ? 'Bottom number (denominator)' : 'Top number (numerator)'}
          onFocus={e => { e.currentTarget.select(); setFocusP(`f:${k}`); }}
          onBlur={() => setFocusP(f => (f === `f:${k}` ? null : f))}
          onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(0, 3); if (k) setFd(d); else setFn(d); }}
          onKeyDown={e => {
            if (e.key === 'ArrowDown' && !k) { e.preventDefault(); fRefs.current[1]?.focus(); }
            else if (e.key === 'ArrowUp' && k) { e.preventDefault(); fRefs.current[0]?.focus(); }
            else if (e.key === 'Backspace' && !v && k) { e.preventDefault(); fRefs.current[0]?.focus(); }
          }}
          className={`${DIV_BOX} text-[0.85em] ${missing && !v ? (missing % 2 ? 'animate-missing' : 'animate-missing-b') : ''}`} />
        {focusP === `f:${k}` && !v && <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />}
      </span>
    );
  };
  // a box of the division's answer: refs 0 … divW − 1 the quotient, then the remainder (1) or the decimals (3); left to
  // right, a digit moves on to the next box; Backspace in an empty box goes back one
  const divBox = (k: number) => {
    const nAll = divW + (q.dm ? 3 : 1);
    const v = k < divW ? dq[k] ?? '' : q.dm ? dd[k - divW] ?? '' : drm;
    const set = (d: string) => { if (k < divW) setDq(x => x.map((y, j) => (j === k ? d : y))); else if (q.dm) setDd(x => x.map((y, j) => (j === k - divW ? d : y))); else setDrm(d); };
    const need = k < divW;
    return (
      <span key={k} className="relative inline-block shrink-0" style={{ width: 'var(--sq)', height: 'var(--sq)' }}>
        <input ref={el => { dRefs.current[k] = el; }} value={v} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
          aria-label={k < divW ? `Quotient, digit ${k + 1}` : q.dm ? `Decimal ${k - divW + 1}` : 'Remainder'}
          onFocus={e => { e.currentTarget.select(); setFocusP(`d:${k}`); }}
          onBlur={() => setFocusP(f => (f === `d:${k}` ? null : f))}
          onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(-1); set(d); if (d && k + 1 < nAll) dRefs.current[k + 1]?.focus(); }}
          onKeyDown={e => {
            if (e.key === 'Backspace' && !v && k > 0) { e.preventDefault(); dRefs.current[k - 1]?.focus(); }
            else if (e.key === 'ArrowLeft' && k > 0) { e.preventDefault(); dRefs.current[k - 1]?.focus(); }
            else if (e.key === 'ArrowRight' && k + 1 < nAll) { e.preventDefault(); dRefs.current[k + 1]?.focus(); }
          }}
          className={`${DIV_BOX} ${v === '1' ? 'font-sans' : ''} ${missing && need && !v ? (missing % 2 ? 'animate-missing' : 'animate-missing-b') : ''}`} />
        {focusP === `d:${k}` && !v && <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />}
      </span>
    );
  };
  const divBoxes = () => (
    <span className="inline-flex items-center gap-[0.12em]">
      {Array.from({ length: divW }, (_, k) => divBox(k))}
      {q.dm ? (<>
        <span aria-hidden="true" className="self-end mb-[0.08em] mx-[0.04em] w-[0.18em] h-[0.18em] rounded-full bg-[#cbe1e7]" />
        {[0, 1, 2].map(j => divBox(divW + j))}
      </>) : (<>
        <span className="ml-[0.3em] mr-[0.15em] font-sans text-[0.75em] text-[#ffb84d]">r</span>
        {divBox(divW)}
      </>)}
    </span>
  );
  // a box of a partial row (2 digits): right to left as the answer; at the row's end on to the next row (then the sum)
  const nextRow = (r: number) => { if (r === 0) pRefs.current[1][1]?.focus(); else focusCell(0); };
  const rowBox = (r: number, k: number) => (r === 1 && k === 0 ? (
    // (the second row's 0 at the end: already there)
    <span className="flex items-center justify-center w-full h-full border border-dashed border-zinc-600 rounded-[0.12em] leading-none text-zinc-400">0</span>
  ) : (
    <>
    <input ref={el => { pRefs.current[r][k] = el; }} value={pRows[r]?.[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={`${r === 0 ? 'First' : 'Second'} row, ${['units', 'tens', 'hundreds', 'thousands', 'ten thousands'][k] ?? 'column ' + (k + 1)}`}
      onFocus={e => { e.currentTarget.select(); setFocusP(`${r}:${k}`); }}
      onBlur={() => setFocusP(f => (f === `${r}:${k}` ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setPRows(rows => rows.map((row, j) => (j === r ? row.map((x, i) => (i === k ? d : x)) : row)));
        if (d) { if (k + 1 < (r === 0 ? mw.p1 : mw.p2)) pRefs.current[r][k + 1]?.focus(); else nextRow(r); }
      }}
      onKeyDown={e => {
        const lo = r === 1 ? 1 : 0, n = r === 0 ? mw.p1 : mw.p2;
        if (e.key === 'Backspace' && !pRows[r]?.[k] && k > lo) { e.preventDefault(); setPRows(rows => rows.map((row, j) => (j === r ? row.map((x, i) => (i === k - 1 ? '' : x)) : row))); pRefs.current[r][k - 1]?.focus(); }
        else if (e.key === 'ArrowLeft' && k + 1 < n) { e.preventDefault(); pRefs.current[r][k + 1]?.focus(); }
        else if (e.key === 'ArrowRight' && k > lo) { e.preventDefault(); pRefs.current[r][k - 1]?.focus(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); nextRow(r); }
        else if (e.key === 'ArrowUp' && r === 1) { e.preventDefault(); pRefs.current[0][0]?.focus(); }
      }}
      className="block w-full h-full p-0 bg-zinc-950 border border-zinc-600 focus:border-amber-400 outline-none rounded-[0.12em] text-center [font-family:inherit] font-black leading-none text-amber-200 caret-transparent" />
    {focusP === `${r}:${k}` && !pRows[r]?.[k] && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    </>
  ));
  const carryBox = (k: number) => (
    <>
    <input ref={el => { carryInputs.current[k] = el; }} readOnly={drop !== null} value={carry[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={q.op === 'sub' ? `Borrow from the ${['tens', 'hundreds', 'thousands'][k] ?? 'next column'}` : `Carry into the ${['tens', 'hundreds', 'thousands'][k] ?? 'next column'}`}
      onFocus={e => { e.currentTarget.select(); setFocusC(k); }}
      onBlur={() => setFocusC(f => (f === k ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setCarry(c => c.map((x, j) => (j === k ? d : x)));
        // (Julian) the last carry — nothing under it to add: it comes down into its place in the answer by itself, a
        // moment after it is written (changed or cleared: what came down goes away first)
        if (drops && k === boxes - 1) {
          window.clearTimeout(dropT.current);
          setCells(c => c.map((x, j) => (j === columns ? '' : x)));
          setLanded(false);
          if (d) dropT.current = window.setTimeout(() => setDrop(d), 350);
          return;
        }
        if (d) afterCarry(k);
      }}
      onKeyDown={e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); afterCarry(k); }
        else if (e.key === 'ArrowLeft' && k + 1 < boxes) { e.preventDefault(); carryInputs.current[k + 1]?.focus(); }
        else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); carryInputs.current[k - 1]?.focus(); }
      }}
      className={`block w-full h-full p-0 bg-zinc-950 border outline-none rounded-[0.12em] text-center ${oneFont(q.da !== undefined, carry[k])} font-black text-[0.66em] leading-none caret-transparent ${drop !== null && k === boxes - 1 ? 'border-[#00994c] text-transparent' : 'border-[#b3e0ff]/85 shadow-[0_0_0.14em_rgba(179,224,255,0.4),0_0.05em_0.1em_rgba(0,0,0,0.55)] focus:border-amber-400'}`} style={drop !== null && k === boxes - 1 ? undefined : { color: markColor(q) }} />
    {/* (Julian) its cursor too: 80% of the box's height, in its middle, thick */}
    {focusC === k && !carry[k] && drop === null && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[10%] h-[80%] w-[0.075em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    {drop && k === boxes - 1 && (
      <span ref={dropEl} aria-hidden="true" className={`absolute inset-0 z-10 flex items-center justify-center font-black text-[0.66em] leading-none pointer-events-none ${drop === '1' ? 'font-sans' : ''}`} style={{ color: CARRY }}>{drop}</span>
    )}
    </>
  );
  return (
    // (Julian, phone) compact, so that everything fits above the keyboard: smaller gaps; the clocks on their own lines
    // (Julian) Start test: it comes in as Show me how does — from both sides, meeting in the middle (1s)
    <div className="animate-demo-in @container flex flex-col gap-2 sm:gap-4">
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
          {q.op === 'frac' ? <div className="basis-full"><FracLine q={q} answer={value ? <SFrac v={Number(value)} className="text-cyan-200" /> : <span className="font-sans text-zinc-600">?</span>} /></div> : q.op === 'div' ? <div className="basis-full"><DivLine q={q} answer={<span className={`font-sans transition-colors ${value ? 'text-cyan-200' : 'text-zinc-600'}`}>{value ? answerText(q, Number(value)) : '?'}</span>} /></div> :
          <Column q={q} cols={colsFor(t.questions, q)} dense={dense} ghost={k => zeroShown(q, k)} answer={<Num text={value || '?'} dense={dense} dec={decOf(q)} className={`block transition-colors ${value ? 'text-cyan-200' : 'text-zinc-600'}`} />} />}
          {/* (Julian) on a phone one under the other (four in one line don't fit there, not even half the size: the
              smallest font the browser draws is too big for that); from sm up side by side, as many in a row as fit.
              ← → ↑ ↓ move, Enter checks */}
          {/* (Fit: on a phone the longest answers — Pro with decimals — zoom down rather than run off the edge) */}
          <Fit dep={t.index} className="max-md:basis-full md:flex-1 md:shrink">
          <div role="radiogroup" aria-label={`${showOperand(q, 'a')} ${opWord(q)} ${showOperand(q, 'b')} equals`} className="flex max-sm:flex-col max-sm:items-start sm:flex-wrap gap-2 sm:gap-3"
            onKeyDown={e => {
              const ch = q.choice!;
              const at = Math.max(0, ch.indexOf(Number(value)));
              const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
              if (step) { e.preventDefault(); const j = value === '' ? 0 : (at + step + ch.length) % ch.length; setValue(String(ch[j])); choiceRefs.current[j]?.focus(); }
              else if (e.key === 'Enter') { e.preventDefault(); send(); }
            }}>
            {q.choice.map((v, i) => (
              <ChoicePill key={i} font={numFont(q)} value={answerText(q, v, dense)} checked={value === String(v)} onSelect={() => setValue(String(v))}
                focusable={value === '' ? i === 0 : value === String(v)} pillRef={el => { choiceRefs.current[i] = el; }} digits={choiceDigits} />
            ))}
          </div>
          </Fit>
          <span className="basis-full h-0" aria-hidden="true" />
        </>) : (
        // (Fit: on a phone a long one — Pro with decimals — zooms down rather than run off the edge, "Carry" with it)
        isFrac ? <Fit dep={t.index}><FracLine q={q} pad="1rem" answer={<span className="inline-flex items-center gap-x-[0.15em]">
          {q.fs && (
            // (the answer's sign: + or −, a tap changes it)
            <button type="button" aria-label={fneg ? 'The answer is negative — make it positive' : 'The answer is positive — make it negative'} aria-pressed={fneg} onClick={() => setFneg(x => !x)}
              className={`flex items-center justify-center w-[1.15em] h-[1.15em] rounded-full border-2 font-sans text-[0.8em] leading-none cursor-pointer transition-colors ${fneg ? 'border-[#ff6b6b] text-[#ff6b6b] bg-[#ff6b6b]/10' : 'border-[#6be83f] text-[#6be83f] bg-[#6be83f]/10'}`}>{fneg ? '−' : '+'}</button>
          )}
          <Frac n={fracBox(0)} d={fracBox(1)} />
        </span>} /></Fit>
        : isDiv ? <Fit dep={t.index}><DivLine q={q} pad="1rem" answer={divBoxes()} /></Fit>
        : mul2 ? <Fit dep={t.index}><Mul2Column q={q} cols={colsFor(t.questions, q)} pad="1.6rem" dense={dense} p1={<AnswerRow n={mw.p1} cell={k => rowBox(0, k)} />} p2={<AnswerRow n={mw.p2} cell={k => rowBox(1, k)} />} sum={<AnswerRow n={nCells} cell={cellBox} />} /></Fit>
        : <Fit dep={t.index}><Column q={q} cols={colsFor(t.questions, q)} pad="1.6rem" dense={dense} ghost={zeroBox} carry={<CarryRow n={boxes} box={carryBox} labelRight dec={decOf(q)} sub={q.op === 'sub'} />} answer={<AnswerRow n={nCells} cell={cellBox} dec={decOf(q)} />} /></Fit>)}
        {/* (Julian) "Finish test": on a phone the three are a little tighter (less padding, no letter spacing, 4px apart) so they fit on one line */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button ref={checkBtn} type="submit" className={`${PRIMARY} ${TIGHT}`} disabled={!anyWritten || !changed}>Check</button>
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
        {last && <span className="font-bold text-zinc-300">Saved: {last.n}. {last.q.op === 'frac' ? exprText(last.q) : <>{showOperand(last.q, 'a', dense)} {signOf(last.q)} {showOperand(last.q, 'b', dense)}</>} = <span className="text-amber-200">{answerText(last.q, last.value, dense)}</span>{carryBoxes(last.q) > 0 && <> · {isMul2(last.q) ? 'rows' : last.q.op === 'sub' ? 'borrow' : 'carry'} <span className="text-amber-200">{carryText(last.q, last.carry)}</span></>}</span>}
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
  const resultRight = q !== undefined && answerRight(q, given);
  // (no answer: the carries aren't right either — Julian)
  const cRight = q !== undefined && given !== null && given !== undefined && carryRight(q, t.carries[t.review]);
  const anyCarry = t.questions.some(x => markBoxes(x) > 0);
  const anyRows = t.questions.some(x => isMul2(x) && !x.choice);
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
    // (Julian) the result after Finish: in from both sides, meeting in the middle, as Start test and Show me how (1s)
    <div className="animate-demo-in @container flex flex-col gap-4">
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
          <Fit dep={t.review} className={q.choice || q.op === 'div' || q.op === 'frac' ? '' : 'pl-[4.4rem] sm:pl-[5.4rem]'}>
          {q.op === 'frac' ? (
            // (fractions: the right answer, simplified, green)
            <FracLine q={q} answer={<SFrac v={resultOf(q)} style={{ color: RIGHT }} />} />
          ) : q.op === 'div' ? (
            // (division: the right answer on the line, green)
            <DivLine q={q} answer={<span className="font-sans" style={{ color: RIGHT }}>{answerText(q, resultOf(q))}</span>} />
          ) : isMul2(q) && !q.choice ? (
            // (2 digits: the right rows and the right sum, green)
            <Mul2Column q={q} cols={colsFor(t.questions, q)} pad="5.4rem" dense={dense}
              p1={<Num text={String(partialsOf(q)[0])} dense={dense} className="block mt-[0.227rem]" style={{ color: RIGHT }} />}
              p2={<Num text={String(partialsOf(q)[1])} dense={dense} className="block mt-[0.227rem]" style={{ color: RIGHT }} />}
              sum={<span className="flex items-baseline justify-end">
                <span className="font-sans font-normal tracking-normal whitespace-nowrap text-zinc-300 text-[0.93rem] sm:text-[1.302rem] mr-[0.6rem]">Correct:</span>
                <Num text={String(resultOf(q))} dense={dense} className="block" style={{ color: RIGHT }} />
              </span>} />
          ) : (
          <Column q={q} cols={colsFor(t.questions, q)} pad={q.choice ? '0rem' : '5.4rem'} dense={dense} ghost={k => zeroShown(q, k)} answer={q.choice ? <Num text={String(resultOf(q))} dense={dense} dec={decOf(q)} className="block" style={{ color: RIGHT }} /> : (
            <span className="flex items-baseline justify-end">
              <span className="font-sans font-normal tracking-normal whitespace-nowrap text-zinc-300 text-[0.93rem] sm:text-[1.302rem] mr-[0.6rem]">Correct:</span>
              <Num text={String(resultOf(q))} dense={dense} dec={decOf(q)} className="block" style={{ color: RIGHT }} />
            </span>
          )}
            carry={<CarryRow n={markBoxes(q)} dec={decOf(q)} box={k => (
              <span className={`flex items-center justify-center w-full h-full border border-[#b3e0ff]/85 shadow-[0_0_0.14em_rgba(179,224,255,0.4),0_0.05em_0.1em_rgba(0,0,0,0.55)] rounded-[0.12em] text-[0.66em] leading-none font-sans`} style={{ color: markColor(q) }}>{carriesOf(q)[k] ? String(carriesOf(q)[k]) : ''}</span>
            )} sub={q.op === 'sub'} />} />
          )}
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
              <span className="whitespace-nowrap text-[0.93rem] sm:text-[1.302rem]">Your answer: <b className={ANS} style={{ color: resultRight ? RIGHT : WRONG }}>{given === null || given === undefined ? '—' : answerText(q, given, dense)}</b>{resultRight ? <b className={ANS} style={{ color: RIGHT }}> ✓</b> : <b className={ANS} style={{ color: WRONG }}> ✗</b>}</span>
            </>)}
            {/* multiple choice: the four answers again — the right one green, the one picked (if wrong) red */}
            {q.choice && (
              <span className="flex flex-wrap gap-1.5 sm:gap-2 pt-1" aria-label="The answers to pick from">
                {q.choice.map((v, i) => {
                  const ok = v === resultOf(q), picked = v === given;
                  return (
                    <span key={i} className={`px-3 py-0.5 rounded-full border-2 ${numFont(q)} font-black text-[1rem] sm:text-[1.2rem] tabular-nums`}
                      style={ok ? { borderColor: RIGHT, color: RIGHT, background: 'rgba(0,153,76,0.12)' } : picked ? { borderColor: WRONG, color: '#fff', background: WRONG } : { borderColor: '#3f3f46', color: '#a1a1aa' }}>{answerText(q, v, dense)}</span>
                  );
                })}
              </span>
            )}
            {/* (Julian) the carries count too: written as in the boxes, the leftmost column first (– : an empty box) */}
            {/* (Julian) the line is kept (unseen) where a question has no carry, in a test that has carries: going through
                the answers, the block keeps its height and the buttons under it never move */}
            {anyCarry && (
              <span aria-hidden={markBoxes(q) === 0 || undefined} className={`flex flex-wrap items-center gap-[0.3em] text-[0.93rem] sm:text-[1.302rem] ${markBoxes(q) > 0 ? '' : 'invisible'}`}>Your {q.op === 'sub' ? 'borrow' : 'carry'}:
                {/* (Julian) the carries as they were written: each in its small box, as above the numbers — green edged,
                    only the 1s in them (an empty box, or a 0: no carry); a box that is wrong has a red edge */}
                <span className="inline-flex flex-wrap gap-[0.2em]" aria-label={markBoxes(q) > 0 ? carryText(q, t.carries[t.review]) : undefined}>
                  {Array.from({ length: Math.max(1, markBoxes(q)) }, (_, j) => {
                    const k = markBoxes(q) - 1 - j; // (leftmost first)
                    const w = t.carries[t.review]?.[k] ?? '';
                    const ok = markBoxes(q) > 0 && Number(w || 0) === carriesOf(q)[k];
                    return (
                      <span key={j} className={`inline-flex items-center justify-center w-[1.155em] h-[1.155em] rounded-[0.14em] border bg-zinc-950 font-sans font-black text-[0.85em] leading-none shadow-[0_0_0.14em_rgba(179,224,255,0.4),0_0.05em_0.1em_rgba(0,0,0,0.55)]`}
                        style={{ borderColor: ok ? '#b3e0ff' : WRONG, color: ok ? markColor(q) : WRONG }}>{w && w !== '0' ? w : ''}</span>
                    );
                  })}
                </span>
                {cRight ? <b className={ANS} style={{ color: RIGHT }}>✓</b> : <b className={ANS} style={{ color: WRONG }}>✗</b>}</span>
            )}
            {/* (it. 308, multiplication by 2 digits) the two rows as written, each right or wrong */}
            {anyRows && (
              <span aria-hidden={!isMul2(q) || q.choice ? true : undefined} className={`flex flex-wrap items-center gap-[0.3em] text-[0.93rem] sm:text-[1.302rem] ${isMul2(q) && !q.choice ? '' : 'invisible'}`}>Your rows:
                {[0, 1].map(r => { const w = t.carries[t.review]?.[r] ?? ''; const ok = given !== null && given !== undefined && w !== '' && Number(w) === partialsOf(q)[r]; return (
                  <b key={r} className={ANS} style={{ color: ok ? RIGHT : WRONG }}>{r ? '+ ' : ''}{w || '—'}</b>
                ); })}
                {cRight ? <b className={ANS} style={{ color: RIGHT }}>✓</b> : <b className={ANS} style={{ color: WRONG }}>✗</b>}</span>
            )}
            {/* (Julian, write) last: on the line of the right result, under the carries */}
            {!q.choice && <span className="whitespace-nowrap text-[0.93rem] sm:text-[1.302rem]">Your answer: <b className={ANS} style={{ color: resultRight ? RIGHT : WRONG }}>{given === null || given === undefined ? '—' : answerText(q, given, dense)}</b>{resultRight ? <b className={ANS} style={{ color: RIGHT }}> ✓</b> : <b className={ANS} style={{ color: WRONG }}> ✗</b>}{q.op === 'frac' && resultRight && given !== resultOf(q) && <span className="text-zinc-400"> = {answerText(q, resultOf(q))} simplified</span>}</span>}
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

// ——— Show me how (Julian) ———
// An animated demo of the level picked: two additions (without carry, with carry) solved step by step on their own —
// the column being added lit, each digit written into its box, the carries into theirs, with decimals the 0s and the
// point — each step explained in a balloon under the operation, pointing at what it speaks of. It plays by itself;
// Pause / Play, Next (one step on), Close. At the end: Start test, Watch again, Close
type DemoStep = { text: ReactNode; dur: number; target: 'band' | 'zero' | 'point' | 'check' | 'column' | 'pane'; pane?: Pane; focus?: string; band?: number; zeros: number; cells: string[]; carry: string[]; pop?: string[]; press?: boolean; wrong?: boolean; drop?: boolean; carryUp?: number; marks: string[]; err?: boolean; signedDone?: boolean };
const PLACES = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions'];
const DECIMALS = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
const placeName = (q: Question, k: number): string => { const p = k - decOf(q); return p >= 0 ? (PLACES[p] ?? 'next column') : (DECIMALS[-p - 1] ?? 'next column'); };
// the digit of a number of the question in column k (on the question's footing: a missing decimal is a 0 there), or
// null past its first digit
const digitAt = (n: number, k: number): number | null => { const s = String(n); return k < s.length ? Number(s[s.length - 1 - k]) : null; };
// what the demo says the first time only, and where it shows a mistake (Julian): the first example with carry of the
// whole numbers and the first of the decimals — written without the carry, checked, wrong, why, then done right
type DemoCtx = { first: boolean; firstCarry: boolean; firstFloat: boolean; firstGaps: boolean; mistake: boolean };
// (subtraction, it. 307) each column: its top digit t, bottom digit u (none: 0), the 1 it lent to the column on its
// right (`lent`), whether it borrows itself (`need`) and the digit it gives; `lead`: a 0 in front, not written
type SubCol = { t: number; u: number | null; lent: number; need: boolean; d: number; lead: boolean };
const subCols = (q: Question): SubCol[] => {
  const cols = columnsOf(q), b = carriesOf(q), len = Math.max(String(resultOf(q)).length, decOf(q) + 1);
  return Array.from({ length: cols }, (_, k) => {
    const t = digitAt(q.a, k) ?? 0, u = digitAt(q.b, k), lent = k > 0 ? b[k - 1] : 0, need = b[k] === 1;
    return { t, u, lent, need, d: (need ? t + 10 : t) - lent - (u ?? 0), lead: k >= len };
  });
};
// "12 − 7", "5 − 1 − 3" (the − 1: what it lent), "10 − 1 − 4"
const subExpr = (c: SubCol): string => [c.need ? c.t + 10 : c.t, ...(c.lent ? [1] : []), ...(c.u !== null ? [c.u] : [])].join(' − ');
// Show me how for a subtraction (it. 307, Julian): as the addition's, with the borrows — when the top digit is too small,
// 1 is borrowed from the column on the left (a 1 in the red box over it) and the top digit gets 10 more; that column then
// has 1 less. The mistake shown: in a column with borrow, the smaller digit taken from the bigger one
function demoStepsSub(q: Question, ctx: DemoCtx): DemoStep[] {
  const cols = columnsOf(q), gaps = gapsOf(q), boxes = carryBoxes(q), dec = decOf(q);
  const steps: DemoStep[] = [];
  let zeros = 0;
  let cells: string[] = Array.from({ length: cols }, () => '');
  let marks: string[] = Array.from({ length: cols }, () => '');
  const carry: string[] = Array.from({ length: boxes }, () => '');
  let err = false;
  const push = (x: Omit<DemoStep, 'zeros' | 'cells' | 'carry' | 'marks'>) => steps.push({ ...x, dur: Math.round(x.dur * 1.6) + 300, zeros, cells: [...cells], carry: [...carry], marks: [...marks], ...(err ? { err: true } : {}) });
  const A = showOperand(q, 'a'), B = showOperand(q, 'b'), R = showNum(q, resultOf(q));
  const cs = subCols(q);
  const over = (k: number) => (dec > 0 && k === dec - 1 ? <> — over the point</> : null);
  if (ctx.firstFloat) push({ target: 'column', dur: 3400, text: <>Now the same with <b>decimal numbers</b>: they are subtracted the same way, column by column — the points stay one under the other.</> });
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4200 : 2600, text: ctx.first
    ? <>Let&apos;s subtract <b>{A} − {B}</b>, column by column, starting from the right. This one has <b style={{ color: NO_CARRY }}>no borrow</b>: every top digit is big enough.</>
    : ctx.firstCarry
      ? <>Let&apos;s subtract <b>{A} − {B}</b>. This one <b>has borrow</b>: when the top digit is <b>smaller</b> than the one under it, borrow <b style={{ color: BORROW }}>1</b> from the column on the left — write it in the red box over that column — and the top digit gets <b>10 more</b>.</>
      : <>{groupLabel(q)}: let&apos;s subtract <b>{A} − {B}</b>.</> });
  if (gaps > 0) {
    const shorter = (q.da ?? 0) < (q.db ?? 0) ? A : B;
    push({ target: 'zero', dur: ctx.firstGaps ? 4600 : 2400, text: ctx.firstGaps
      ? <><b>{shorter}</b> has fewer decimals. Write <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}: it doesn&apos;t change the number, and both numbers get the same decimals, so the points line up.</>
      : <><b>{shorter}</b> has fewer decimals: <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}.</> });
    for (let k = gaps - 1; k >= 0; k--) { zeros++; push({ target: 'zero', dur: 1200, pop: [`z${k}`], text: <>Write <b>0</b>.</> }); }
  }
  if (ctx.firstFloat) push({ target: 'point', dur: 3800, text: <>The point of the answer is <b>already there</b>, right under the points of the numbers. You only write the digits.</> });
  if (ctx.mistake) {
    err = true;
    // (the mistake: in every column the smaller digit from the bigger one — no borrow; Check — wrong; then column by
    // column: where a borrow was needed (it goes into its box now, the digit mended, green), where a column that lent
    // was taken whole; at the end the answer is right)
    const wrong = String(smallFromBig(q.a, q.b));
    push({ target: 'column', dur: 3600, text: <>First, a <b>mistake</b> many make: when the top digit is smaller, taking the <b>smaller digit from the bigger one</b> instead of borrowing.</> });
    cells = cells.map((_, k) => (k < wrong.length && !(cs[k].lead && wrong[wrong.length - 1 - k] === '0') ? wrong[wrong.length - 1 - k] : ''));
    push({ target: 'column', dur: 2800, pop: cells.map((_, k) => `c${k}`), text: <>Like this: <b>{showNum(q, Number(wrong))}</b>.</> });
    push({ target: 'check', dur: 1800, press: true, text: <>Check…</> });
    marks = cells.map(v => (v ? 'wrong' : ''));
    push({ target: 'column', dur: 3600, wrong: true, text: <><b style={{ color: WRONG }}>✗ Wrong!</b> Let&apos;s find out <b>where</b> it went wrong, column by column, from the right.</> });
    cs.forEach((c, k) => {
      const name = placeName(q, k), was = cells[k], d = c.lead ? '' : String(c.d);
      if (c.need && k < boxes) {
        push({ target: 'band', band: k, dur: 4600, text: <>The <b>{name}</b>: {c.lent ? <>{c.t} − 1 (lent) </> : <>{c.t} </>}is <b>smaller</b> than {c.u ?? 0}! Taking {c.u ?? 0} − {c.t - c.lent < 0 ? 0 : c.t - c.lent} is <b style={{ color: WRONG }}>the mistake</b>. Borrow <b style={{ color: BORROW }}>1</b> from the {placeName(q, k + 1)}{over(k)}.</> });
        carry[k] = '1';
        push({ target: 'band', band: k, dur: 3600, carryUp: k, text: <>The <b>{name}</b> get 10 more: <b style={{ color: BORROW }}>{subExpr(c)} = {c.d}</b>.</> });
        cells[k] = d; marks[k] = d ? 'ok' : '';
        push({ target: 'band', band: k, dur: 3000, pop: [`c${k}`], text: <>So the {name} get <b style={{ color: RIGHT }}>{c.d}</b>{was && was !== d ? <>, not <b style={{ color: WRONG }}>{was}</b></> : null}.</> });
      } else if (c.lent) {
        cells[k] = d; marks[k] = d ? 'ok' : '';
        push({ target: 'band', band: k, dur: 4600, pop: [`c${k}`], text: <>The <b>{name}</b> <b style={{ color: BORROW }}>lent 1</b>, so they have 1 less: <b>{subExpr(c)} = {c.d}</b>{c.lead ? <> — a 0 in front is not written</> : was && was !== d ? <>, not <b style={{ color: WRONG }}>{was}</b></> : null}.</> });
      } else {
        marks[k] = d ? 'ok' : '';
        push({ target: 'band', band: k, dur: 3400, text: <>The <b>{name}</b>: {subExpr(c)} = {c.d}. The <b style={{ color: RIGHT }}>{c.d}</b> is right.</> });
      }
    });
    push({ target: 'column', dur: 4600, text: <>Now it&apos;s right: <b style={{ color: RIGHT }}>{R}</b>, not <b style={{ color: WRONG }}>{showNum(q, Number(wrong))}</b>. When the top digit is smaller, <b>borrow</b> — never turn the digits round.</> });
    marks = marks.map(() => '');
    push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> again.</> });
    push({ target: 'column', dur: 2600, text: <><b style={{ color: RIGHT }}>{A} − {B} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Remember: <b>when the top digit is too small, borrow!</b></> });
    return steps;
  }
  cs.forEach((c, k) => {
    const name = placeName(q, k);
    const told = k < 3;
    const borrow = c.need && k < boxes;
    if (borrow) {
      push({ target: 'band', band: k, dur: told ? 3600 : 2600, text: <>The <b>{name}</b>: {c.lent ? <>{c.t} − 1 (lent to the {placeName(q, k - 1)}) </> : <>{c.t} </>}is <b>smaller</b> than {c.u ?? 0}. Borrow <b style={{ color: BORROW }}>1</b> from the {placeName(q, k + 1)}{over(k)}.</> });
      carry[k] = '1';
      push({ target: 'band', band: k, dur: told ? 3400 : 2400, carryUp: k, text: <>Now the {name} have 10 more: <b>{subExpr(c)} = {c.d}</b>.</> });
    } else if (c.lead) {
      // (a 0 in front: said in one step, not written)
      push({ target: 'band', band: k, dur: 3200, text: <>The <b>{name}</b>: <b>{subExpr(c)} = 0</b>{c.lent ? <> (it lent 1 to the {placeName(q, k - 1)})</> : null}. A <b>0</b> in front is <b>not written</b>.</> });
      return;
    } else if (told) {
      push({ target: 'band', band: k, dur: 3000, text: <>The <b>{name}</b>: <b>{subExpr(c)} = {c.d}</b>{c.lent ? <> (the − <b style={{ color: BORROW }}>1</b>: it lent 1 to the {placeName(q, k - 1)})</> : null}.</> });
    }
    if (c.lead) {
      push({ target: 'band', band: k, dur: 2600, text: <>A <b>0</b> in front is <b>not written</b>: the answer is <b>{R}</b>.</> });
      return;
    }
    cells[k] = String(c.d);
    push({ target: 'band', band: k, dur: told ? 2800 : 1700, pop: [`c${k}`], text: told || borrow
      ? <>Write <b>{c.d}</b> under the {name}{borrow || c.lent ? null : <>, <b style={{ color: NO_CARRY }}>no borrow</b></>}.</>
      : <>{c.lent ? <>The {name}, with the <b style={{ color: BORROW }}>1</b> they lent: </> : null}<b>{subExpr(c)} = {c.d}</b>: write <b>{c.d}</b>.</> });
  });
  push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ target: 'column', dur: 3000, text: <><b>{A} − {B} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Well done! The result is <b style={{ color: RIGHT }}>correct</b>{q.carry ? <>, and every <b style={{ color: BORROW }}>borrow</b> was marked.</> : <> and there is <b style={{ color: NO_CARRY }}>no borrow</b>.</>}</> });
  return steps;
}
// ——— (it. 312, Julian) Show me how for multiplication, division and fractions ———
// Multiplication by one digit plays on the column, as addition (the band, the carries going up, the last one coming
// down). Multiplication by two digits, division and fractions play on their own board (`pane`): what is written so far,
// and the balloon's pointer under what a step speaks of (`focus`, a selector in the board)
type Pane = { p1?: string[]; p2?: string[]; sum?: string[]; qd?: string[]; rem?: string; dd?: string[]; dz?: number; rows?: DivRow[]; work?: number; an?: string; ad?: string; asg?: string; wr?: ReactNode[] };
type DivRow = { t: string; col: number; line?: number; minus?: boolean };
// (× 1 digit) the multiplication of column k: its digit × the second number, + the carry from the column before
const mulCol = (q: Question, k: number): { x: number; p: number; c: number } => {
  let c = 0, p = 0, x = 0;
  for (let j = 0; j <= k; j++) { x = digitAt(q.a, j) ?? 0; p = x * q.b + c; if (j < k) c = Math.floor(p / 10); }
  return { x, p, c: k > 0 ? c : 0 };
};
function demoStepsMul1(q: Question, ctx: DemoCtx): DemoStep[] {
  const cols = columnsOf(q), boxes = carryBoxes(q), y = q.b;
  const nCells = cols + (q.carry ? 1 : 0);
  const steps: DemoStep[] = [];
  let cells: string[] = Array.from({ length: nCells }, () => '');
  let marks: string[] = Array.from({ length: nCells }, () => '');
  const carry: string[] = Array.from({ length: boxes }, () => '');
  let err = false;
  const push = (x: Omit<DemoStep, 'zeros' | 'cells' | 'carry' | 'marks'>) => steps.push({ ...x, dur: Math.round(x.dur * 1.6) + 300, zeros: 0, cells: [...cells], carry: [...carry], marks: [...marks], ...(err ? { err: true } : {}) });
  const A = String(q.a), R = String(resultOf(q));
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4400 : 2600, text: ctx.first && !q.carry
    ? <>Let&apos;s multiply <b>{A} × {y}</b>: each digit of {A}, starting from the right, times <b>{y}</b>. This one has <b style={{ color: NO_CARRY }}>no carry</b>.</>
    : ctx.firstCarry
      ? <>Let&apos;s multiply <b>{A} × {y}</b>. This one <b>has carry</b>: when a column makes, say, <b>21</b>, write <b>1</b> and carry <b style={{ color: CARRY }}>2</b> into the green box over the next column — it is added <b>after</b> that column&apos;s multiplication.</>
      : <>{groupLabel(q)}: let&apos;s multiply <b>{A} × {y}</b>.</> });
  if (ctx.mistake) {
    err = true;
    const wrong = String(mulNoCarry(q.a, y));
    push({ target: 'column', dur: 3600, text: <>First, a <b>mistake</b> many make: multiplying each column, but <b>forgetting the carry</b>.</> });
    cells = cells.map((_, k) => wrong[wrong.length - 1 - k] ?? '');
    push({ target: 'column', dur: 2800, pop: cells.map((_, k) => `c${k}`), text: <>Like this: <b>{wrong}</b>.</> });
    push({ target: 'check', dur: 1800, press: true, text: <>Check…</> });
    marks = cells.map(v => (v ? 'wrong' : ''));
    push({ target: 'column', dur: 3600, wrong: true, text: <><b style={{ color: WRONG }}>✗ Wrong!</b> Let&apos;s find out <b>where</b> it went wrong, column by column, from the right.</> });
    for (let k = 0; k < cols; k++) {
      const { x, p, c } = mulCol(q, k), name = placeName(q, k), d = String(p % 10), was = cells[k], out = Math.floor(p / 10);
      if (c) {
        push({ target: 'band', band: k, dur: 4600, text: <>The <b>{name}</b>: here the carried <b>{c}</b> was <b style={{ color: WRONG }}>forgotten</b>! It isn&apos;t {x} × {y} = {x * y}, but <b style={{ color: CARRY }}>{x} × {y} + {c} = {p}</b>.</> });
        cells[k] = d; marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3000, pop: [`c${k}`], text: <>So the {name} get <b style={{ color: CARRY }}>{d}</b>{was !== d ? <>, not <b style={{ color: WRONG }}>{was}</b></> : null}.</> });
      } else {
        marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3400, text: <>The <b>{name}</b>: {x} × {y} = {p}. The <b style={{ color: CARRY }}>{d}</b> is right.</> });
      }
      if (out && k < boxes) {
        carry[k] = String(out);
        push({ target: 'band', band: k, dur: 4200, carryUp: k, text: k < cols - 1
          ? <><b>{p}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>{out}</b> up to the {placeName(q, k + 1)}. <b>That</b> is what was forgotten.</>
          : <><b>{p}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>{out}</b> — with nothing more to multiply, it comes down in front.</> });
      }
    }
    const last = mulCol(q, cols - 1), lc = Math.floor(last.p / 10);
    if (lc && q.carry) {
      cells[cols] = ''; marks[cols] = '';
      push({ target: 'band', band: cols, dur: 2800, drop: true, text: <>Nothing more to multiply: the last carry <b style={{ color: CARRY }}>comes down</b> into the answer, in front…</> });
      cells[cols] = String(lc); marks[cols] = 'ok';
      push({ target: 'band', band: cols, dur: 2200, text: <>…<b style={{ color: CARRY }}>{lc}</b>.</> });
    }
    push({ target: 'column', dur: 4600, text: <>Now it&apos;s right: <b style={{ color: CARRY }}>{R}</b>, not <b style={{ color: WRONG }}>{wrong}</b>. Every column after a carry came out <b>too small</b>.</> });
    marks = marks.map(() => '');
    push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> again.</> });
    push({ target: 'column', dur: 2600, text: <><b style={{ color: CARRY }}>{A} × {y} = {R}</b> <b style={{ color: CARRY }}>✓</b> Remember: <b>add the carry after you multiply!</b></> });
    return steps;
  }
  for (let k = 0; k < cols; k++) {
    const { x, p, c } = mulCol(q, k), name = placeName(q, k), d = p % 10, out = Math.floor(p / 10);
    const expr = `${x} × ${y}${c ? ` + ${c}` : ''}`;
    const up = out > 0 && k < boxes;
    if (k < 3) push({ target: 'band', band: k, dur: 3200, text: <>The <b>{name}</b>: <b>{expr} = {p}</b>{c ? <> (first {x} × {y} = {x * y}, then + the carry <b style={{ color: CARRY }}>{c}</b>)</> : null}.</> });
    cells[k] = String(d);
    if (up) carry[k] = String(out);
    push({ target: 'band', band: k, dur: k < 3 ? 3200 : 1800, pop: [`c${k}`], ...(up ? { carryUp: k } : {}), text: k < 3
      ? (up ? <>Write <b>{d}</b> under the {name}, and carry <b style={{ color: CARRY }}>{out}</b> up to {k < cols - 1 ? <>the {placeName(q, k + 1)}</> : <>the box in front</>}.</> : <>Write <b>{d}</b> under the {name}, and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>)
      : <><b>{expr} = {p}</b>: write <b>{d}</b>{up ? <>, carry <b style={{ color: CARRY }}>{out}</b></> : <>, <b style={{ color: NO_CARRY }}>no carry</b></>}.</> });
  }
  const last = mulCol(q, cols - 1), lc = Math.floor(last.p / 10);
  if (lc && q.carry) {
    push({ target: 'band', band: cols, dur: 2600, drop: true, text: <>Nothing more to multiply over here: the last carry <b>comes down</b> into the answer, in front…</> });
    cells[cols] = String(lc);
    push({ target: 'band', band: cols, dur: 2200, text: <>…and it is the first digit of the answer: <b>{lc}</b>.</> });
  }
  push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ target: 'column', dur: 3000, text: <><b>{A} × {y} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Well done! The result is <b style={{ color: RIGHT }}>correct</b>{q.carry ? <>, and every <b style={{ color: CARRY }}>carry</b> was added.</> : <> and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>}</> });
  return steps;
}
// the steps of a board (pane) — the step's own copy of the board
const paneStep = (x: { text: ReactNode; dur: number; focus?: string; pop?: string[]; press?: boolean }, pane: Pane): DemoStep => ({
  target: x.press ? 'check' : 'pane', text: x.text, dur: Math.round(x.dur * 1.6) + 300, focus: x.focus, pop: x.pop, press: x.press,
  zeros: 0, cells: [], carry: [], marks: [],
  pane: { ...pane, wr: pane.wr && [...pane.wr], p1: pane.p1 && [...pane.p1], p2: pane.p2 && [...pane.p2], sum: pane.sum && [...pane.sum], qd: pane.qd && [...pane.qd], dd: pane.dd && [...pane.dd], rows: pane.rows && pane.rows.map(r => ({ ...r })) },
});
// × 2 digits: the first row (× the units), the second (× the tens, its 0 first), then the two rows added
function demoStepsMul2(q: Question, ctx: DemoCtx): DemoStep[] {
  const w = mul2Widths(q), u = q.b % 10, z = Math.floor(q.b / 10), A = String(q.a), B = String(q.b), la = A.length;
  const [P1, P2] = partialsOf(q), R = resultOf(q);
  const pane: Pane = { p1: Array(w.p1).fill(''), p2: Array(w.p2).fill(''), sum: Array(w.sum).fill('') };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const cell = (row: string, k: number) => `[data-demo-row="${row}"] [data-demo-cell="${k}"]`;
  push({ dur: ctx.first ? 4600 : 2800, focus: '[data-demo-row="p1"]', text: ctx.first
    ? <>Let&apos;s multiply <b>{A} × {B}</b>. With a 2-digit number we write <b>two rows</b>: first {A} × <b>{u}</b> (the units of {B}), then {A} × <b>{z}</b> tens — and then we <b>add</b> the two rows.</>
    : <>{groupLabel(q)}: let&apos;s multiply <b>{A} × {B}</b> — two rows, then add them.</> });
  const row = (key: 'p1' | 'p2', m: number, shift: number) => {
    let c = 0;
    for (let k = 0; k < la; k++) {
      const x = digitAt(q.a, k) ?? 0, p = x * m + c, d = p % 10;
      const expr = `${x} × ${m}${c ? ` + ${c}` : ''}`;
      c = Math.floor(p / 10);
      pane[key]![k + shift] = String(d);
      push({ dur: k < 2 ? 3400 : 2000, focus: cell(key, k + shift), pop: [`${key}-${k + shift}`], text: <><b>{expr} = {p}</b>: write <b>{d}</b>{c ? <>, and keep <b style={{ color: CARRY }}>{c}</b> in mind for the next digit</> : null}.</> });
    }
    if (c) { pane[key]![la + shift] = String(c); push({ dur: 2600, focus: cell(key, la + shift), pop: [`${key}-${la + shift}`], text: <>Nothing more to multiply: the <b style={{ color: CARRY }}>{c}</b> kept in mind goes in front.</> }); }
  };
  push({ dur: 2600, focus: cell('p1', 0), text: <>First row: <b>{A} × {u}</b>, from the right.</> });
  row('p1', u, 0);
  push({ dur: 2400, focus: '[data-demo-row="p1"]', text: <>The first row is <b>{P1}</b>.</> });
  pane.p2![0] = '0';
  push({ dur: 4200, focus: cell('p2', 0), pop: ['p2-0'], text: <>Second row: <b>{A} × {z}</b>. The {z} is <b>{z} tens</b>, so first we write a <b>0</b> under the units — the row moves one place to the left.</> });
  row('p2', z, 1);
  push({ dur: 2600, focus: '[data-demo-row="p2"]', text: <>The second row is <b>{P2}</b> ({A} × {z * 10}).</> });
  push({ dur: 3000, focus: cell('sum', 0), text: <>Now <b>add the two rows</b>, column by column: <b>{P1} + {P2}</b>.</> });
  let c = 0;
  const len = String(R).length;
  for (let k = 0; k < len; k++) {
    const x = digitAt(P1, k) ?? 0, y = digitAt(P2, k) ?? 0, s = x + y + c, d = s % 10;
    const expr = `${x} + ${y}${c ? ' + 1' : ''}`;
    c = s >= 10 ? 1 : 0;
    pane.sum![k] = String(d);
    push({ dur: k < 2 ? 2800 : 1800, focus: cell('sum', k), pop: [`sum-${k}`], text: <><b>{expr} = {s}</b>: write <b>{d}</b>{c && k < len - 1 ? <>, carry <b style={{ color: CARRY }}>1</b></> : null}.</> });
  }
  push({ dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ dur: 3400, focus: '[data-demo-row="sum"]', text: <><b>{A} × {B} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Well done! {P1} + {P2} = {R}.</> });
  return steps;
}
// Division: as at school — how many times the divisor fits, the multiplication written under, the subtraction, the next
// digit brought down; with DECIMALS the point and 0s brought down, up to 3 decimals; the check at the end
function demoStepsDiv(q: Question, ctx: DemoCtx): DemoStep[] {
  const a = q.a, b = q.b, D = String(a).split('').map(Number), L = D.length;
  const qt = Math.floor(a / b), qLen = String(qt).length;
  const col = (i: number) => (i < L ? i : i + 1); // (the point takes a column)
  const pane: Pane = { qd: Array(qLen).fill(''), rem: '', dd: ['', '', ''], dz: 0, rows: [] };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const work = () => `[data-demo-work="${pane.rows!.length - 1}"]`;
  push({ dur: ctx.first ? 4600 : 2800, focus: '[data-demo-dividend]', text: ctx.first
    ? <>Let&apos;s divide <b>{a} : {b}</b>. We go <b>from the left</b>, digit by digit: how many times does <b>{b}</b> fit?</>
    : <>{groupLabel(q)}: let&apos;s divide <b>{a} : {b}</b>.</> });
  let i = 0, cur = D[0], qi = 0, started = false;
  while (cur < b && i < L - 1) {
    push({ dur: 3600, focus: '[data-demo-dividend]', text: <><b>{cur}</b> is smaller than {b}: it fits <b>0</b> times. Take the next digit too: <b>{cur * 10 + D[i + 1]}</b>.</> });
    i++; cur = cur * 10 + D[i];
  }
  let dec = 0; // decimals written
  for (;;) {
    const qd = Math.floor(cur / b), prod = qd * b, rem = cur - prod;
    const inDec = i >= L;
    if (qd === 0 && started) {
      if (inDec) pane.dd![dec++] = '0'; else pane.qd![qi++] = '0';
      push({ dur: 3400, focus: inDec ? `[data-demo-dd="${dec - 1}"]` : `[data-demo-qd="${qi - 1}"]`, pop: [inDec ? `dd-${dec - 1}` : `qd-${qi - 1}`], text: <><b>{cur}</b> is smaller than {b}: it fits <b>0</b> times — write <b>0</b> in the answer.</> });
    } else {
      started = true;
      if (inDec) pane.dd![dec++] = String(qd); else pane.qd![qi++] = String(qd);
      push({ dur: 4200, focus: inDec ? `[data-demo-dd="${dec - 1}"]` : `[data-demo-qd="${qi - 1}"]`, pop: [inDec ? `dd-${dec - 1}` : `qd-${qi - 1}`], text: <>How many times does <b>{b}</b> fit in <b>{cur}</b>? {b} × {qd} = {prod}{qd < 9 ? <>, and {b} × {qd + 1} = {(qd + 1) * b} is too much</> : null}. So <b>{qd}</b>.</> });
      pane.rows!.push({ t: String(prod), col: col(i), minus: true }, { t: '', col: col(i), line: Math.max(String(cur).length, String(prod).length) }, { t: String(rem), col: col(i) });
      push({ dur: 4200, focus: work(), text: <><b>{qd} × {b} = {prod}</b>: write it under {cur} and subtract: <b>{cur} − {prod} = {rem}</b>.</> });
    }
    const more = i + 1 < L;
    if (more) {
      i++; cur = rem * 10 + D[i];
      const last = pane.rows!.length ? pane.rows![pane.rows!.length - 1] : null;
      if (last && !last.line) { last.t = String(cur); last.col = col(i); } else pane.rows!.push({ t: String(cur), col: col(i) });
      push({ dur: 3400, focus: work(), text: <>Bring down the next digit, <b>{D[i]}</b>: now we have <b>{cur}</b>.</> });
      continue;
    }
    if (!q.dm) {
      pane.rem = rem ? String(rem) : '';
      push({ dur: 4200, focus: '[data-demo-rem]', pop: ['rem'], text: rem
        ? <>No more digits to bring down. <b>{rem}</b> is left over — smaller than {b} — so it is the <b style={{ color: '#ffb84d' }}>remainder</b>: write it after the <b style={{ color: '#ffb84d' }}>r</b>.</>
        : <>No more digits, and nothing is left over: the remainder is <b>0</b> — {a} : {b} = {qt} <b>exactly</b>, the r box stays empty.</> });
      break;
    }
    if (rem === 0 || dec >= 3) {
      push({ dur: 3400, focus: '[data-demo-answer]', text: rem === 0 ? <>Nothing is left over: the result is <b>exact</b>.</> : <>We stop after <b>3 decimals</b>.</> });
      break;
    }
    // (the point, then a 0 brought down)
    i++; cur = rem * 10; pane.dz = i - L + 1;
    const last = pane.rows!.length ? pane.rows![pane.rows!.length - 1] : null;
    if (last && !last.line) { last.t = String(cur); last.col = col(i); } else pane.rows!.push({ t: String(cur), col: col(i) });
    push({ dur: dec === 0 ? 5000 : 3200, focus: work(), text: dec === 0
      ? <>No more digits, but <b>{rem}</b> is left over. We go on <b>after the point</b>: the point goes in the answer, and we bring down a <b>0</b>: <b>{cur}</b>.</>
      : <>Bring down another <b>0</b>: <b>{cur}</b>.</> });
  }
  const ans = answerText(q, resultOf(q));
  push({ dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ dur: 4600, focus: '[data-demo-answer]', text: q.dm
    ? <><b>{a} : {b} = {ans}</b> <b style={{ color: RIGHT }}>✓</b> Well done!{dec >= 3 && (a * 1000) % b ? <> (It goes on forever — we keep 3 decimals.)</> : null}</>
    : <><b>{a} : {b} = {ans}</b> <b style={{ color: RIGHT }}>✓</b> Check it: <b>{qt} × {b}{a % b ? <> + {a % b}</> : null} = {a}</b>.</> });
  return steps;
}
// Fractions: the same denominator — only the tops; else the common denominator (multiples), each fraction amplified,
// the tops added / subtracted, then simplified when it can be
function demoStepsFrac(q: Question, ctx: DemoCtx): DemoStep[] {
  const [n1, d1, n2, d2] = q.fr ?? [1, 2, 1, 4], fop = fopOf(q), fs = q.fs ?? [1, 1], sg = !!q.fs;
  const sym = { add: '+', sub: '−', mul: '×', div: ':' }[fop];
  const word = { add: 'add', sub: 'subtract', mul: 'multiply', div: 'divide' }[fop];
  const g0 = (x: number, y: number): number => (y ? g0(y, Math.abs(x) % y) : Math.abs(x));
  const [rn, rd] = fracCalc([n1, d1, n2, d2], fop, q.fs);
  const pane: Pane = { wr: [], an: '', ad: '', asg: '' };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const wk = () => `[data-demo-work="${pane.wr!.length - 1}"]`;
  const add = (r: ReactNode) => { pane.wr = [...pane.wr!, r]; };
  const F = (n: ReactNode, d: ReactNode, cls = '') => <Frac n={n} d={d} className={cls} />;
  const S = (s: number, f: ReactNode) => (sg ? <Signed s={s}>{f}</Signed> : f);
  const eq = <span className="text-cyan-400">=</span>;
  const opS = (t: string) => <span className="text-cyan-400">{t}</span>;
  const sgn = (x: number) => (x < 0 ? '−' : '+');
  const txt = (x: number) => (sg ? `(${sgn(x)}${Math.abs(x)})` : String(x));
  const one = (k: 0 | 1) => (sg ? `(${sgn(fs[k])}${k ? n2 : n1}/${k ? d2 : d1})` : `${k ? n2 : n1}/${k ? d2 : d1}`);
  push({ dur: ctx.first ? 3600 : 2800, focus: '[data-demo-fracs]', text: <>{ctx.first ? <>Let&apos;s</> : <>{groupLabel(q)}: let&apos;s</>} {word} <b>{one(0)} {sym} {one(1)}</b>.{sg && ctx.first ? <> Each fraction has its <b>sign</b>: <b style={{ color: '#6be83f' }}>+</b> or <b style={{ color: '#ff6b6b' }}>−</b>.</> : null}</> });
  // the answer's sign and size, written top then bottom
  const write = (n: number, d: number, top: ReactNode, bottom: ReactNode) => {
    pane.asg = sg && n < 0 ? '−' : sg ? '+' : '';
    pane.an = String(Math.abs(n));
    push({ dur: 2800, focus: '[data-demo-fa="n"]', pop: ['an'], text: top });
    pane.ad = String(d);
    push({ dur: 2600, focus: '[data-demo-fa="d"]', pop: ['ad'], text: bottom });
  };
  let N = 0, D = 1;
  if (fop === 'mul' || fop === 'div') {
    const tn = fop === 'mul' ? n2 : d2, td = fop === 'mul' ? d2 : n2; // (the second fraction, turned round for :)
    if (sg) {
      const neg = fs[0] * fs[1] < 0;
      push({ dur: 5000, focus: '[data-demo-fracs]', text: <><b>Signs first</b>: {sgn(fs[0])} and {sgn(fs[1])} — {neg ? <>different signs give <b style={{ color: '#ff6b6b' }}>−</b></> : <>the same signs give <b style={{ color: '#6be83f' }}>+</b></>}. Then we work with the fractions without their signs.</> });
    }
    if (fop === 'div') {
      add(<>{F(n1, d1)}{opS(':')}{F(n2, d2)}{eq}{F(n1, d1)}{opS('×')}{F(d2, n2, 'text-amber-300')}</>);
      push({ dur: 5600, focus: wk(), text: <>To <b>divide</b> by a fraction, turn it <b>upside down</b> and <b>multiply</b>: {n2}/{d2} becomes <b>{d2}/{n2}</b>. So {n1}/{d1} : {n2}/{d2} = {n1}/{d1} × {d2}/{n2}.</> });
    } else {
      push({ dur: 4200, focus: '[data-demo-fracs]', text: <>To <b>multiply</b> fractions we <b>don&apos;t need</b> a common bottom number: <b>top × top</b> and <b>bottom × bottom</b>.</> });
    }
    N = n1 * tn; D = d1 * td;
    add(<>{F(`${n1} × ${tn}`, `${d1} × ${td}`, 'text-zinc-300')}{eq}{F(N, D)}</>);
    push({ dur: 4200, focus: wk(), text: <>Tops: <b>{n1} × {tn} = {N}</b>. Bottoms: <b>{d1} × {td} = {D}</b>.</> });
    const sN = fs[0] * fs[1] * N;
    write(sN, D, <>Write {sg ? <>the sign <b>{sgn(sN)}</b> and </> : null}<b>{N}</b> on top…</>, <>…and <b>{D}</b> at the bottom.</>);
    N = sN;
  } else {
    const L = (d1 * d2) / g0(d1, d2), k1 = L / d1, k2 = L / d2;
    const a1 = fs[0] * n1 * k1, a2 = fs[1] * n2 * k2;
    N = fop === 'sub' ? a1 - a2 : a1 + a2; D = L;
    if (d1 === d2) {
      push({ dur: 5200, focus: '[data-demo-fracs]', text: <>The bottom numbers are <b>the same</b> ({d1}): we {word} only the <b>top</b> numbers. The bottom number <b>stays {d1}</b> — it says what size the pieces are.</> });
    } else {
      const big = Math.max(d1, d2), small = Math.min(d1, d2);
      add(<span className="font-sans text-[0.7em] leading-snug">{big}s: {Array.from({ length: L / big }, (_, j) => (j + 1) * big).join(', ')} · {small}s: {Array.from({ length: L / small }, (_, j) => (j + 1) * small).join(', ')} → <b className="text-amber-300">{L}</b></span>);
      push({ dur: 5600, focus: wk(), text: <>The bottom numbers are <b>different</b>: {d1} and {d2}. First we find a <b>common bottom number</b> — the smallest number both go into. Count in {big}s until {small} goes into it too: <b>{L}</b>.</> });
      add(<>{F(n1, d1)}{eq}{k1 > 1 ? <>{F(`${n1}×${k1}`, `${d1}×${k1}`, 'text-zinc-400 text-[0.8em]')}{eq}</> : null}{F(n1 * k1, L)}</>);
      push({ dur: k1 > 1 ? 5000 : 3200, focus: wk(), text: k1 > 1 ? <>To get <b>{L}</b> at the bottom of <b>{n1}/{d1}</b>, multiply the top <b>and</b> the bottom by <b>{k1}</b>: {n1}/{d1} = <b>{n1 * k1}/{L}</b> — the same amount, in smaller pieces.</> : <><b>{n1}/{d1}</b> already has <b>{L}</b> at the bottom.</> });
      add(<>{F(n2, d2)}{eq}{k2 > 1 ? <>{F(`${n2}×${k2}`, `${d2}×${k2}`, 'text-zinc-400 text-[0.8em]')}{eq}</> : null}{F(n2 * k2, L)}</>);
      push({ dur: k2 > 1 ? 5000 : 3200, focus: wk(), text: k2 > 1 ? <><b>{n2}/{d2}</b>: top and bottom × <b>{k2}</b> — <b>{n2 * k2}/{L}</b>.</> : <><b>{n2}/{d2}</b> already has <b>{L}</b> at the bottom.</> });
    }
    add(<>{S(fs[0], F(n1 * k1, L))}{opS(sym)}{S(fs[1], F(n2 * k2, L))}{eq}{sg && N < 0 ? <span>−</span> : null}{F(Math.abs(N), L)}</>);
    const signTip = !sg ? null : fop === 'sub'
      ? <> Taking away {txt(fs[1] * n2 * k2)} is the same as adding {txt(-fs[1] * n2 * k2)}.</>
      : fs[0] !== fs[1] ? <> A <b>+</b> and a <b>−</b>: take the smaller from the bigger, and keep the sign of the bigger.</> : <> Both have the same sign: add them and keep it.</>;
    push({ dur: sg ? 6200 : 5000, focus: wk(), text: <>{d1 === d2 ? null : <>Now the bottoms are the same: </>}{word} the tops, <b>{txt(a1)} {sym} {txt(a2)} = {txt(N)}</b>; the bottom stays <b>{L}</b>.{signTip}{ctx.first && !sg ? <> (Never {word} the bottom numbers!)</> : null}</> });
    write(N, L, <>Write {sg ? <>the sign <b>{sgn(N)}</b> and </> : null}<b>{Math.abs(N)}</b> on top…</>, <>…and <b>{L}</b> at the bottom.</>);
  }
  const g = g0(N, D);
  if (g > 1) {
    add(<>{F(Math.abs(N), D)}{eq}{F(`${Math.abs(N)}:${g}`, `${D}:${g}`, 'text-zinc-400 text-[0.8em]')}{eq}{F(Math.abs(N) / g, D / g)}</>);
    pane.an = String(Math.abs(N) / g); pane.ad = String(D / g);
    push({ dur: 5200, focus: wk(), pop: ['an', 'ad'], text: <><b>{Math.abs(N)}/{D}</b> can be made <b>simpler</b>: {Math.abs(N)} and {D} can both be divided by <b>{g}</b> — <b>{Math.abs(N) / g}/{D / g}</b>.</> });
  } else {
    push({ dur: 3400, focus: '[data-demo-answer]', text: <><b>{Math.abs(N)}/{D}</b> can&apos;t be made simpler: {Math.abs(N)} and {D} have nothing to divide them both.</> });
  }
  push({ dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ dur: 3400, focus: '[data-demo-answer]', text: <><b>{one(0)} {sym} {one(1)} = {rn < 0 ? '−' : ''}{Math.abs(rn)}/{rd}</b> <b style={{ color: RIGHT }}>✓</b> Well done!</> });
  return steps;
}
// the board of a step (× 2 digits, division, fractions)
const demoBox = (v: string | undefined, pop: boolean, attr: Record<string, string>, w = 'var(--sq)') => (
  <span {...attr} className="relative inline-flex items-center justify-center shrink-0 bg-zinc-950 border border-[#8fa9bf] rounded-[0.12em] leading-none" style={{ width: w, height: 'var(--sq)' }}>
    {v ? <span key={v} className={`flex items-center justify-center w-[calc(100%-0.1em)] h-[calc(100%-0.1em)] rounded-[0.1em] text-[#33ffff] ${pop ? 'animate-grow-in-fade' : ''} ${v === '1' ? 'font-sans' : ''}`} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}>{v}</span> : null}
  </span>
);
function DemoPane({ q, s, pops, cols, dense }: { q: Question; s: DemoStep; pops: Set<string>; cols: number; dense: boolean }): ReactElement {
  const p = s.pane ?? {};
  if (q.op === 'mul') {
    const w = mul2Widths(q);
    const row = (key: 'p1' | 'p2' | 'sum', n: number) => (
      <span data-demo-row={key} className="block"><AnswerRow n={n} cell={k => demoCell(p[key]?.[k] ?? '', pops.has(`${key}-${k}`), false, '', false, k)} /></span>
    );
    return <Mul2Column q={q} cols={cols} pad="3.2rem" dense={dense} p1={row('p1', w.p1)} p2={row('p2', w.p2)} sum={row('sum', w.sum)} />;
  }
  if (q.op === 'div') {
    const A = String(q.a), rows = p.rows ?? [];
    const n = A.length + String(q.b).length + String(Math.floor(q.a / q.b)).length * 1.3 + (q.dm ? 8 : 6);
    return (
      // (held sideways, the screen is low: the long division smaller and its lines closer, so its top stays in view)
      <div className="font-mono font-black leading-[1.3] land:leading-[1.04] [--dfs:1.9rem] land:[--dfs:1.3rem] text-[#cbe1e7] tabular-nums" style={{ fontSize: `min(var(--dfs), calc((100cqw - 1rem) / ${(n * 0.72).toFixed(2)}))`, '--sq': '1.05em' } as unknown as CSSProperties}>
        <div className="flex items-center gap-x-[0.3em] whitespace-pre">
          <span data-demo-dividend className="pl-[1ch]">{A}{p.dz ? <span className="text-zinc-400">.{'0'.repeat(p.dz)}</span> : null}</span>
          <span className="text-cyan-400">:</span><span>{q.b}</span><span className="text-cyan-400">=</span>
          <span data-demo-answer className="inline-flex items-center gap-[0.12em]">
            {(p.qd ?? []).map((v, k) => <span key={k} className="contents">{demoBox(v, pops.has(`qd-${k}`), { 'data-demo-qd': String(k) })}</span>)}
            {q.dm ? (<>
              <span aria-hidden="true" className="self-end mb-[0.08em] mx-[0.04em] w-[0.18em] h-[0.18em] rounded-full bg-[#cbe1e7]" />
              {(p.dd ?? []).map((v, k) => <span key={k} className="contents">{demoBox(v, pops.has(`dd-${k}`), { 'data-demo-dd': String(k) })}</span>)}
            </>) : (<>
              <span className="ml-[0.3em] mr-[0.15em] font-sans text-[0.75em] text-[#ffb84d]">r</span>
              {demoBox(p.rem, pops.has('rem'), { 'data-demo-rem': '' })}
            </>)}
          </span>
        </div>
        {rows.map((r, k) => (r.line
          ? <div key={k} aria-hidden="true" className="h-[0.12em] rounded-full bg-zinc-500 my-[0.08em] land:my-[0.03em]" style={{ marginLeft: `${1 + r.col - r.line + 1}ch`, width: `${r.line}ch` }} />
          : <div key={k} data-demo-work={k} className="relative animate-text-in whitespace-pre" style={{ paddingLeft: `${1 + r.col - r.t.length + 1}ch` }}>
              {r.minus && <span className="absolute text-cyan-400" style={{ left: `${r.col - r.t.length + 1}ch` }}>−</span>}{r.t}
            </div>))}
      </div>
    );
  }
  // fractions (it. 313: the work rows come ready in the step — pane.wr)
  const box = (v: string | undefined, key: 'an' | 'ad') => demoBox(v, pops.has(key), { 'data-demo-fa': key === 'an' ? 'n' : 'd' }, '2.1em');
  return (
    <div className="flex flex-col gap-3">
      <span data-demo-fracs className="inline-block w-fit" style={{ '--sq': '1.05em' } as unknown as CSSProperties}><FracLine q={q} answer={<span data-demo-answer className="inline-flex items-center gap-x-[0.1em]">{p.asg ? <span className={p.asg === '−' ? 'text-[#ff6b6b]' : 'text-[#6be83f]'}>{p.asg}</span> : null}<Frac n={box(p.an, 'an')} d={box(p.ad, 'ad')} /></span>} /></span>
      <div className="flex flex-col gap-2 font-black text-[#cbe1e7] tabular-nums" style={{ fontSize: 'min(1.5rem, calc((100cqw - 1rem) / 11))' }}>
        {(p.wr ?? []).map((r, k) => <div key={k} data-demo-work={k} className="animate-text-in flex flex-wrap items-center gap-x-[0.35em] gap-y-1 w-fit">{r}</div>)}
      </div>
    </div>
  );
}
// (it. 321, Lessons) an addition with a minus: the sign rule first, then the column work it needs (an addition when both
// numbers have a minus, a subtraction — bigger minus smaller — when the signs differ), then the sign of the answer
function demoStepsSigned(q: Question, ctx: DemoCtx): DemoStep[] {
  const plain: Question = { ...q, sx: undefined, sr: undefined, sn: undefined, sv: undefined };
  // (a subtraction: first made an addition of the opposite, then added as such)
  const S = q.sv ?? q.sx;
  const inner = demoSteps(plain, { ...ctx, mistake: false });
  const first = inner[0], last = inner[inner.length - 1];
  const A = showOperand(q, 'a'), B = showOperand(q, 'b');
  const MINUS = '#ff6b9a';
  const blank = (text: ReactNode, dur: number): DemoStep => ({ ...first, target: 'column', text, dur: Math.round(dur * 1.6) + 300, pop: undefined, press: false, carryUp: undefined, drop: false, band: undefined });
  const steps: DemoStep[] = [];
  if (q.sv) steps.push(blank(<>Let&apos;s work out <b>{q.sx}</b>. A trick: <b>subtracting</b> a number is the same as <b>adding its opposite</b>. So <b>{q.sx}</b> is <b>{q.sv}</b>.</>, 5200));
  if (q.sn === 'ab') {
    steps.push(blank(<>Let&apos;s add <b>{S}</b>. <b style={{ color: MINUS }}>Both</b> numbers have a <b style={{ color: MINUS }}>minus</b>.</>, 3400));
    steps.push(blank(<>Same signs: <b>add</b> the numbers without their signs, <b>{A} + {B}</b>, and the answer <b style={{ color: MINUS }}>keeps the minus</b>.</>, 4200));
  } else {
    const negBig = !!q.sneg;
    steps.push(blank(<>Let&apos;s add <b>{S}</b>. One number has a <b style={{ color: MINUS }}>minus</b>, the other <b>doesn&apos;t</b>.</>, 3400));
    steps.push(blank(<>Different signs: <b>subtract</b> the smaller number from the bigger one, without their signs: <b>{A} − {B}</b>.</>, 4400));
    steps.push(blank(negBig ? <>The bigger one, <b>{A}</b>, has the <b style={{ color: MINUS }}>minus</b>, so the answer will have a <b style={{ color: MINUS }}>minus</b> too.</> : <>The bigger one, <b>{A}</b>, has <b>no minus</b>, so the answer will be <b>positive</b>.</>, 3800));
  }
  // (the column work, without its own last "well done" — the signed answer is said instead)
  steps.push(...inner.slice(0, -1));
  steps.push({ ...last, target: 'column', signedDone: true, dur: Math.round(3400 * 1.6) + 300, text: <>So <b>{q.sx} = <span style={{ color: q.sr?.startsWith('−') ? MINUS : RIGHT }}>{q.sr}</span></b> <b style={{ color: RIGHT }}>✓</b>{q.sr?.startsWith('−') ? <> — with the minus.</> : <> — positive.</>}</> });
  return steps;
}
function demoSteps(q: Question, ctx: DemoCtx): DemoStep[] {
  if (q.sx) return demoStepsSigned(q, ctx);
  if (q.op === 'mul') return isMul2(q) ? demoStepsMul2(q, ctx) : demoStepsMul1(q, ctx);
  if (q.op === 'div') return demoStepsDiv(q, ctx);
  if (q.op === 'frac') return demoStepsFrac(q, ctx);
  if (q.op === 'sub') return demoStepsSub(q, ctx);
  const cols = columnsOf(q), gaps = gapsOf(q), boxes = carryBoxes(q), dec = decOf(q);
  const nCells = cols + (q.carry ? 1 : 0);
  const steps: DemoStep[] = [];
  let zeros = 0;
  let cells: string[] = Array.from({ length: nCells }, () => '');
  // (the mistake: each box of the answer wrong (red), right (green) or neither)
  let marks: string[] = Array.from({ length: nCells }, () => '');
  const carry: string[] = Array.from({ length: boxes }, () => '');
  // (Julian: slower still, for a first-grader: every step lasts 1.6 times longer)
  // (the mistake's steps: `err` — their bold words in the red of Close, Julian)
  let err = false;
  const push = (s: Omit<DemoStep, 'zeros' | 'cells' | 'carry' | 'marks'>) => steps.push({ ...s, dur: Math.round(s.dur * 1.6) + 300, zeros, cells: [...cells], carry: [...carry], marks: [...marks], ...(err ? { err: true } : {}) });
  const A = showOperand(q, 'a'), B = showOperand(q, 'b');
  if (ctx.firstFloat) push({ target: 'column', dur: 3400, text: <>Now the same with <b>decimal numbers</b>: they are added the same way, column by column — the points stay one under the other.</> });
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4200 : 2600, text: ctx.first
    ? <>Let&apos;s add <b>{A} + {B}</b>, column by column, starting from the right. This one has <b style={{ color: NO_CARRY }}>no carry</b>.</>
    : ctx.firstCarry
      ? <>Let&apos;s add <b>{A} + {B}</b>. This one <b>has carry</b>: when a column makes, say, 13, write <b>3</b> and carry <b style={{ color: CARRY }}>1</b> into the green box over the next column.</>
      : <>{groupLabel(q)}: let&apos;s add <b>{A} + {B}</b>.</> });
  if (gaps > 0) {
    const shorter = (q.da ?? 0) < (q.db ?? 0) ? A : B;
    push({ target: 'zero', dur: ctx.firstGaps ? 4600 : 2400, text: ctx.firstGaps
      ? <><b>{shorter}</b> has fewer decimals. Write <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}: it doesn&apos;t change the number, and both numbers get the same decimals, so the points line up.</>
      : <><b>{shorter}</b> has fewer decimals: <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}.</> });
    for (let k = gaps - 1; k >= 0; k--) { zeros++; push({ target: 'zero', dur: 1200, pop: [`z${k}`], text: <>Write <b>0</b>.</> }); }
  }
  if (ctx.firstFloat) push({ target: 'point', dur: 3800, text: <>The point of the answer is <b>already there</b>, right under the points of the numbers. You only write the digits.</> });
  if (ctx.mistake) {
    err = true;
    // (Julian) the mistake, explained step by step: the answer written without the carries, Check — wrong; then column
    // by column from the right: what is right, where a carry should have gone up (it goes into its box now), where it
    // was forgotten (that digit is mended, green), and the last carry coming down; at the end the answer is right
    const wrong = String(withoutCarry(q.a, q.b));
    push({ target: 'column', dur: 3600, text: <>First, a <b>mistake</b> many make: adding each column, but <b>forgetting the carry</b>.</> });
    cells = cells.map((_, k) => wrong[wrong.length - 1 - k] ?? '');
    push({ target: 'column', dur: 2800, pop: cells.map((_, k) => `c${k}`), text: <>Like this: <b>{showNum(q, Number(wrong))}</b>.</> });
    push({ target: 'check', dur: 1800, press: true, text: <>Check…</> });
    marks = cells.map(v => (v ? 'wrong' : ''));
    push({ target: 'column', dur: 3600, wrong: true, text: <><b style={{ color: WRONG }}>✗ Wrong!</b> Let&apos;s find out <b>where</b> it went wrong, column by column, from the right.</> });
    let ci = 0;
    for (let k = 0; k < cols; k++) {
      const parts = [digitAt(q.a, k), digitAt(q.b, k)].filter((x): x is number => x !== null);
      const plain = parts.reduce((x, y) => x + y, 0);
      const sum = plain + ci;
      const name = placeName(q, k);
      const d = String(sum % 10), was = cells[k];
      if (ci) {
        push({ target: 'band', band: k, dur: 4600, text: <>The <b>{name}</b>: here the carried <b>1</b> was <b style={{ color: WRONG }}>forgotten</b>! It isn&apos;t {parts.join(' + ')} = {plain}, but <b style={{ color: CARRY }}>{parts.join(' + ')} + 1 = {sum}</b>.</> });
        cells[k] = d; marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3000, pop: [`c${k}`], text: <>So the {name} get <b style={{ color: CARRY }}>{d}</b>, not <b style={{ color: WRONG }}>{was}</b>.</> });
      } else {
        marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3400, text: <>The <b>{name}</b>: {parts.join(' + ')} = {sum}. The <b style={{ color: CARRY }}>{d}</b> is right.</> });
      }
      ci = sum >= 10 ? 1 : 0;
      if (ci && k < boxes) {
        carry[k] = '1';
        push({ target: 'band', band: k, dur: 4200, carryUp: k, text: k < cols - 1
          ? <><b>{sum}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>1</b> up to the {placeName(q, k + 1)}{dec > 0 && k === dec - 1 ? <> — over the point</> : null}. <b>That</b> is what was forgotten.</>
          : <><b>{sum}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>1</b> — with nothing to add over there, it comes down in front.</> });
      }
    }
    // the place in front: the last carry
    // (Julian) the last carry, with nothing to add to it: lit, and brought down into its place, animated — also when
    // the wrong answer had a 1 there already
    if (ci && q.carry) {
      cells[cols] = ''; marks[cols] = '';
      push({ target: 'band', band: cols, dur: 2800, drop: true, text: <>Nothing to add over here: the last carry <b style={{ color: CARRY }}>comes down</b> into the answer, in front…</> });
      cells[cols] = '1'; marks[cols] = 'ok';
      push({ target: 'band', band: cols, dur: 2200, text: <>…<b style={{ color: CARRY }}>1</b>.</> });
    }
    push({ target: 'column', dur: 4600, text: <>Now it&apos;s right: <b style={{ color: CARRY }}>{showNum(q, q.a + q.b)}</b>, not <b style={{ color: WRONG }}>{showNum(q, Number(wrong))}</b>. Every column that should have got a carry came out <b>1 too small</b>.</> });
    marks = marks.map(() => '');
    push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> again.</> });
    push({ target: 'column', dur: 2600, text: <><b style={{ color: CARRY }}>{A} + {B} = {showNum(q, q.a + q.b)}</b> <b style={{ color: CARRY }}>✓</b> Remember: <b>never forget the carry!</b></> });
    return steps;
  }
  let c = 0;
  for (let k = 0; k < cols; k++) {
    const parts = [digitAt(q.a, k), digitAt(q.b, k)].filter((x): x is number => x !== null);
    const sum = parts.reduce((x, y) => x + y, 0) + c;
    const expr = [...parts, ...(c ? [1] : [])].join(' + ');
    const name = placeName(q, k);
    const out = sum >= 10 ? 1 : 0;
    // (the first three columns told in full, in two steps; then one quick step each)
    if (k < 3) push({ target: 'band', band: k, dur: 3000, text: <>The <b>{name}</b>: <b>{expr} = {sum}</b>{c ? <> (the last <b>1</b> is the carry from the {placeName(q, k - 1)})</> : null}.</> });
    cells[k] = String(sum % 10);
    if (out && k < boxes) carry[k] = '1';
    push({ target: 'band', band: k, dur: k < 3 ? 3000 : 1700, pop: [`c${k}`], ...(out && k < boxes ? { carryUp: k } : {}), text: k < 3
      ? (out ? <>Write <b>{sum % 10}</b> under the {name}, and carry <b>1</b> up to the {placeName(q, k + 1)}{dec > 0 && k === dec - 1 ? <> — over the point</> : null}.</> : <>Write <b>{sum % 10}</b> under the {name}, and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>)
      : <>{c ? <>The {name}, with the carry from the {placeName(q, k - 1)}: </> : null}<b>{expr} = {sum}</b>: write <b>{sum % 10}</b>{out ? <>, carry <b>1</b></> : <>, <b style={{ color: NO_CARRY }}>no carry</b></>}.</> });
    c = out;
  }
  if (c && q.carry) {
    // (Julian) the carry with nothing under it: it and its place in the answer lit, then it comes down into it
    push({ target: 'band', band: cols, dur: 2600, drop: true, text: <>Nothing more to add over here: the last carry <b>comes down</b> into the answer, in front…</> });
    cells[cols] = '1';
    push({ target: 'band', band: cols, dur: 2200, text: <>…and it is the first digit of the answer: <b>1</b>.</> });
  }
  push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  // (Julian) said plainly at the end: the result is correct, and whether there was a carry
  push({ target: 'column', dur: 3000, text: <><b>{A} + {B} = {showNum(q, q.a + q.b)}</b> <b style={{ color: RIGHT }}>✓</b> Well done! The result is <b style={{ color: RIGHT }}>correct</b>{q.carry ? <>, and every <b style={{ color: CARRY }}>carry</b> was added.</> : <> and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>}</> });
  return steps;
}
// a box of the demo: as in the test (amber digits, green-edged carry boxes, dashed 0s), only shown — `pop`: just written
// (`aim`: the place the last carry comes down into, lit while it comes)
// (Julian, it. 211) the answer's digits a little smaller than their box: ~2px between the digit's top and the box's
// top, and between its foot and the box's bottom — sized by zoom in Demo (a digit is ~0.753 of its font size high; a
// smaller font size would be held up by Julian's minimum font size in tiny boxes), nudged 0.019em down (the font sets
// its digits a little high); the boxes' edges lighter (#8fa9bf)
const demoCell = (v: string, pop: boolean, locked: boolean, mark = '', aim = false, k = 0) => (
  <span data-demo-cell={k} className={`flex items-center justify-center w-full h-full bg-zinc-950 border rounded-[0.12em] leading-none transition-colors duration-300 ${mark === 'wrong' && v ? 'border-[#c80453] text-[#ff5c93] shadow-[0_0_10px_rgba(200,4,83,0.5)]' : mark === 'ok' && v ? 'border-[#00994c] text-[#4ade80] shadow-[0_0_10px_rgba(0,153,76,0.5)]' : aim ? 'border-dashed border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.55)]' : locked && !v ? 'border-dashed border-zinc-700 text-amber-200' : 'border-[#8fa9bf] text-amber-200'}`}>
    {/* (Julian) the digit written, white: it grows out of the middle of the box on a #2288aa tile, a little past its size,
        settles, then the tile fades away and the digit stays, white on the black box (in the mistake: a red tile when
        wrong, a green one when found right — they stay) */}
    {v && (
      <span key={v} className={`flex items-center justify-center w-[calc(100%-0.1em)] h-[calc(100%-0.1em)] rounded-[0.1em] ${mark ? 'text-white' : 'text-[#33ffff]'} ${mark === 'wrong'
        ? 'bg-linear-[160deg,#ff8fb3_0%,#e0336f_55%,#a3123f_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.25),0_0_8px_rgba(0,0,0,0.35)]'
        : mark === 'ok'
          ? 'bg-linear-[160deg,#33c266_0%,#009933_50%,#006b24_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.25),0_0_8px_rgba(0,0,0,0.35)]'
          : ''} ${pop ? (mark ? 'animate-grow-in' : 'animate-grow-in-fade') : ''} ${v === '1' ? 'font-sans' : ''}`}
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}><span data-digit={mark === 'ok' ? 'ok' : ''} className="leading-none translate-y-[0.019em]">{v}</span></span>
    )}
  </span>
);
// (Julian, it. 222) when the band moves on to another column: first the old column's digits turn back to their colour
// (1.2s), a 200ms pause, THEN the band slides (1.4s), and 200ms after it arrives (it. 223) the new digits light up — so nothing
// moves while digits are still red. A step that moves the band lasts MOVE_EXTRA longer
const BAND_WAIT = 1.4; // s: the old digits back (1.2) + 0.2
const MOVE_EXTRA = 1500;
const movesBand = (items: { n: number; s: DemoStep }[], i: number): boolean => {
  const a = items[i - 1], b = items[i];
  return !!a && !!b && a.n === b.n && a.s.target === 'band' && b.s.target === 'band' && a.s.band !== undefined && a.s.band !== b.s.band;
};
// (the Step by step help is shown by itself only the first time — remembered here)
const STEP_HELP_KEY = 'math-explorer-step-help-seen';
// Autoplay | Step by step: how long the switch slides — Pause goes / comes in the same time, with the same ease
const SWITCH_MS = 850;
// (the badge's coming in: 22% of its 1.7s — PageStyles runBadge)
const BADGE_IN_MS = 375;
const SWITCH_MOTION: CSSProperties = { transitionDuration: `${SWITCH_MS}ms`, transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1)' };
// ——— (it. 315, Julian) Show me how speaks: each step's words read aloud, turning green as they are said (as Learning) ———
// the words of a balloon as text (what is said)
export const nodeText = (n: ReactNode): string => {
  if (n === null || n === undefined || typeof n === 'boolean') return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(nodeText).join('');
  if (isValidElement(n)) return nodeText((n.props as { children?: ReactNode }).children);
  return '';
};
// the balloon's words, each in a span that turns green once said (`mark`: by the word's place in the whole text — a word
// split over two elements, "<b>3</b>.", is one word: both parts turn together)
export function markSaid(node: ReactNode, plain: string, mark: (w: number) => string): ReactNode {
  const wordAt: number[] = [];
  let w = -1;
  for (let c = 0; c < plain.length; c++) { if (!/\s/.test(plain[c]) && (c === 0 || /\s/.test(plain[c - 1]))) w++; wordAt.push(w); }
  let at = 0, key = 0;
  const walk = (n: ReactNode): ReactNode => {
    if (n === null || n === undefined || typeof n === 'boolean') return n;
    if (typeof n === 'string' || typeof n === 'number') {
      const str = String(n);
      const out = str.split(/(\s+)/).map(piece => {
        const start = at;
        at += piece.length;
        if (!piece || /^\s+$/.test(piece)) return piece;
        return <span key={`w${key++}`} className={`say-w ${mark(wordAt[start] ?? -1)}`}>{piece}</span>;
      });
      return out;
    }
    if (Array.isArray(n)) return n.map(walk);
    if (isValidElement(n)) {
      const kids = (n.props as { children?: ReactNode }).children;
      if (kids === undefined) return n;
      const walked = walk(kids);
      return cloneElement(n, { key: n.key ?? `e${key++}` } as never, ...(Array.isArray(walked) ? walked : [walked]));
    }
    return n;
  };
  return walk(node);
}
// which words of a text are said (the voice's place: sentence s, its word w), counted on the whole text
export const saidMarker = (plain: string, pg: { key: number; s: number; w: number } | null, key: number, on: boolean): ((w: number) => string) => {
  if (!on || !pg || pg.key !== key) return () => '';
  const offs: number[] = [];
  let sum = 0;
  for (const t of sayParts(plain)) { offs.push(sum); sum += t.split(/\s+/).filter(Boolean).length; }
  const base = offs[pg.s] ?? sum;
  return (w: number) => (w < 0 ? '' : w < base || (pg.w === Infinity && w < (offs[pg.s + 1] ?? sum)) || w < base + pg.w ? 'said' : w === base + pg.w ? 'saying' : '');
};
const HINT_TEXT = 'Press Play to start the demo.';
const HINT_KEY = 999_999;
// (it. 316, Lessons) the same demo inside a lesson: its own title and colour, and at the end More examples (new random
// ones of the same kind) and the way on (Try it / the next lesson)
export type DemoLesson = { title: string; color: string; onMore: () => void; next?: { label: string; go: () => void }; onDone?: () => void };
export function Demo({ t, lesson }: { t: AdditionTest; lesson?: DemoLesson }): ReactElement {
  const qs = t.demo ?? [];
  const [items] = useState(() => {
    const isFloat = (q: Question) => q.da !== undefined;
    const firstCarry = qs.findIndex(q => q.carry && !isFloat(q));
    const firstFloat = qs.findIndex(isFloat);
    // (the mistake: where forgetting the carry gives a wrong answer — not 1 digit, 8 + 7 is 15 either way)
    const wrongShows = (q: Question) => q.op !== 'div' && q.op !== 'frac' && !isMul2(q) && q.carry && (q.op === 'mul' ? mulNoCarry(q.a, q.b) : q.op === 'sub' ? smallFromBig(q.a, q.b) : withoutCarry(q.a, q.b)) !== resultOf(q);
    // (in a lesson the first example is worked out the right way first; the mistake comes after it)
    const later = (n: number) => !lesson || n >= 1;
    const mistakeInt = qs.findIndex((q, n) => wrongShows(q) && !isFloat(q) && later(n));
    const mistakeFloat = qs.findIndex((q, n) => wrongShows(q) && isFloat(q) && later(n));
    const firstGaps = qs.findIndex(q => gapsOf(q) > 0);
    return qs.flatMap((q, n) => demoSteps(q, { first: n === 0, firstCarry: n === firstCarry, firstFloat: n === firstFloat, firstGaps: n === firstGaps, mistake: n === mistakeInt || n === mistakeFloat }).map(s => ({ q, n, s })));
  });
  const [i, setI] = useState(0);
  // (Julian) it waits for Play when it opens — so a child knows it was they who started it (Play glows meanwhile)
  const [paused, setPaused] = useState(true);
  const [started, setStarted] = useState(false);
  // (Julian) « / » step through and stop there: the demo goes on only with Play
  // Close while it plays: asked first, as when going to Learning (the demo waits meanwhile)
  const [askClose, setAskClose] = useState(false);
  const [askWasPaused, setAskWasPaused] = useState(false);
  // (Julian) Autoplay | Step by step — Autoplay when it opens: it plays by itself (Pause / Play). Step by step: only « »,
  // each one goes to its step, plays it from its start, and stops there (« » wait while it plays: `busy`)
  const [stepMode, setStepMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyT = useRef(0);
  const raf = useRef(0);
  // (Julian) "Now running…" and the step only once the switch and the buttons have stopped moving (850ms)
  const startT = useRef(0);
  const switchedAt = useRef(0);
  useEffect(() => () => { window.clearTimeout(busyT.current); window.clearTimeout(raf.current); window.clearTimeout(startT.current); }, []);
  // the help (the first time Step by step is picked — remembered — or with ?)
  const [help, setHelp] = useState<null | 'first' | 'again'>(null);
  // "Now running…" (a new key plays it again)
  const [badge, setBadge] = useState(0);
  // (Julian: "Running first step…" — or the step's number in its example when it starts further on)
  const [badgeStep, setBadgeStep] = useState(1);
  // (Julian) « » in Step by step: the same badge says "Processing step N…" — 0.4s in, 1.6s there, 0.4s out
  const [badgeKind, setBadgeKind] = useState<'run' | 'proc'>('run');
  const stepNo = (at: number) => at - items.findIndex(x => x.n === items[at].n) + 1;
  const announce = (at: number) => {
    if (!stepMode || at >= items.length) return;
    setBadgeKind('proc'); setBadgeStep(stepNo(at)); setBadge(b => b + 1);
  };
  // (a step played again with no step before it in its example: its frame is built anew)
  const [nonce, setNonce] = useState(0);
  // (Julian) not started after 3s: a balloon under Play — "Press ▶ PLAY to start the demo" (its little Play starts it
  // too; X closes it for good). Pressed: the balloon fades away in 0.6s, then it plays
  const [hint, setHint] = useState<'off' | 'on' | 'leaving'>('off');
  const [hintClosed, setHintClosed] = useState(false);
  const hintT = useRef(0);
  // (kept inside the test frame on every screen — a tablet held sideways had it 16px out on the left: moved as little as
  // needed, its pointer staying under Play)
  const hintRef = useRef<HTMLSpanElement>(null);
  const [hintDx, setHintDx] = useState(0);
  const hintDxNow = useRef(0);
  // (Julian) its triangle pulses with Play's ring — the very same beat: its animation started at the ring's start time
  const triRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const tri = triRef.current, play = tri?.parentElement?.previousElementSibling;
    if (hint !== 'on' || !tri || !play) return;
    const ring = play.getAnimations().find(a => (a as CSSAnimation).animationName === 'playHint');
    const beat = tri.getAnimations().find(a => (a as CSSAnimation).animationName === 'triPulse');
    if (ring && beat && ring.startTime !== null) beat.startTime = ring.startTime;
  }, [hint]);
  useLayoutEffect(() => {
    const el = hintRef.current, fr = el?.closest('[data-test-frame]');
    if (hint !== 'on' || !el || !fr) return;
    const fit = () => {
      // (its own width and its middle: it may still be growing in, scaled about its middle)
      const r = el.getBoundingClientRect(), f = fr.getBoundingClientRect();
      const mid = r.left + r.width / 2 - hintDxNow.current, half = el.offsetWidth / 2;
      const lo = f.left + 10, hi = f.right - 18;
      const dx = mid - half < lo ? lo - (mid - half) : mid + half > hi ? hi - (mid + half) : 0;
      hintDxNow.current = dx;
      setHintDx(dx);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [hint]);
  useEffect(() => {
    if (started || stepMode || hintClosed) return;
    const id = window.setTimeout(() => setHint('on'), 3000);
    return () => window.clearTimeout(id);
  }, [started, stepMode, hintClosed]);
  useEffect(() => () => window.clearTimeout(hintT.current), []);
  // (it. 315) the Press Play balloon said aloud too (🔊 on): its words turning green, Play lit while "Play" is said
  const hintVoiceOn = useVoiceOn();
  useEffect(() => {
    if (hint !== 'on' || !hintVoiceOn) return;
    voiceResume();
    voiceSay(HINT_TEXT, HINT_KEY);
  }, [hint, hintVoiceOn]);
  // (Julian) the explanation shows only once it really plays: after the balloon has gone, if it was there
  const [textOn, setTextOn] = useState(false);
  const startPlay = () => {
    setStarted(true);
    if (hint !== 'on') { setHint('off'); setTextOn(true); setPaused(false); return; }
    setHint('leaving');
    hintT.current = window.setTimeout(() => { setHint('off'); setTextOn(true); setPaused(false); }, 600);
  };
  const done = i >= items.length;
  const playing = !paused && !done;
  // (a lesson's Show me watched to the end: its tick in the lessons' list)
  const lessonDone = lesson?.onDone;
  useEffect(() => { if (done) lessonDone?.(); }, [done, lessonDone]);
  const cur = items[Math.min(i, items.length - 1)];
  // (it. 315, Julian) the voice: 🔊 as in Learning (on / off shared); each step said when it is shown; with the voice on,
  // Autoplay goes on only once the step's words have all been said (and its time has passed)
  const voiceOn = useVoiceOn();
  const pg = useVoiceProg();
  const voiceRef = useRef(voiceOn);
  voiceRef.current = voiceOn;
  const voiceDone = useRef(true);
  const wantNext = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const stepKey = 1000 + i * 10 + (nonce % 10);
  useEffect(() => {
    wantNext.current = false;
    if (done || !voiceOn || !(textOn || stepMode)) { voiceDone.current = true; return; }
    voiceDone.current = false;
    voiceResume();
    const k = stepKey;
    const { done: said } = voiceSay(nodeText(cur.s.text), k);
    void said.then(() => {
      if (k !== stepKeyRef.current) return;
      voiceDone.current = true;
      if (wantNext.current && !pausedRef.current) { wantNext.current = false; window.setTimeout(() => { if (k === stepKeyRef.current && !pausedRef.current) setI(x => x + 1); }, 600); }
    });
  // (a new step, the step played again, the voice turned on, the explanation shown)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, nonce, voiceOn, textOn, stepMode, done]);
  const stepKeyRef = useRef(stepKey);
  stepKeyRef.current = stepKey;
  const hintMark = (w: number): string => (hint === 'on' ? saidMarker(HINT_TEXT, pg, HINT_KEY, voiceOn)(w) : '');
  const hintWord = (w: string, n: number) => {
    const m = hintMark(n);
    return <span className={m ? 'text-[#4ade80] transition-colors duration-200' : 'bg-linear-[180deg,#ffffff_0%,#dfe6ec_45%,#9fadb8_100%] bg-clip-text text-transparent'}>{w}</span>;
  };
  useEffect(() => () => voiceHush(), []);
  useEffect(() => {
    if (paused || done || help) return;
    // (Julian) the very first step, once Play is pressed, 30% shorter — counted after its words have come in (1s)
    const id = window.setTimeout(() => { if (voiceRef.current && !voiceDone.current) { wantNext.current = true; return; } setI(x => x + 1); }, (i === 0 ? 1000 + Math.round(cur.s.dur * 0.7) : cur.s.dur) + (movesBand(items, i) ? MOVE_EXTRA : 0));
    return () => window.clearTimeout(id);
  }, [i, paused, done, cur, help]);
  // the balloon's pointer: under what the step speaks of
  const wrap = useRef<HTMLDivElement>(null);
  // (xs: where its pointers stand, from the balloon's left; big: several, twice the size — see place)
  const [arrow, setArrow] = useState<{ xs: number[]; left: number; size: number; minW?: number } | null>(null);
  useLayoutEffect(() => {
    const w = wrap.current;
    if (!w || done) return;
    const place = () => {
      // (Julian) where it points: a lit column → the middle of that column's answer box (where the band is GOING —
      // the band itself is still sliding over then); the whole addition → the middle of all its digits (not the whole
      // block with the +); a 0, the point, Check → that thing
      const balloon = w.querySelector<HTMLElement>('[data-demo-balloon]');
      const wr = w.getBoundingClientRect();
      let span: { l: number; r: number } | null = null;
      if (cur.s.target === 'band' && cur.s.band !== undefined) {
        const c = w.querySelector(`[data-demo-cell="${cur.s.band}"]`)?.getBoundingClientRect();
        if (c) span = { l: c.left, r: c.right };
      } else if (cur.s.target === 'pane') {
        // (it. 312: a board — under what the step speaks of, else the whole of it)
        const r = (cur.s.focus ? w.querySelector(cur.s.focus) : null)?.getBoundingClientRect() ?? w.querySelector('[data-demo-target="column"]')?.getBoundingClientRect();
        if (r) span = { l: r.left, r: r.right };
      } else if (cur.s.target === 'column') {
        const cs = [...w.querySelectorAll('[data-demo-cell]')].filter(e => Number((e as HTMLElement).dataset.demoCell) < columnsOf(cur.q)).map(e => e.getBoundingClientRect());
        if (cs.length) span = { l: Math.min(...cs.map(c => c.left)), r: Math.max(...cs.map(c => c.right)) };
      }
      if (!span) {
        const el = w.querySelector(`[data-demo-target="${cur.s.target}"]`) ?? w.querySelector('[data-demo-target="column"]');
        const r = el?.getBoundingClientRect();
        if (r) span = { l: r.left, r: r.right };
      }
      if (!span || !balloon) return;
      // (Julian) a step about the whole addition, with more than one answer box: a pointer under EACH answer box (the
      // last carry's box too), twice as big; the balloon at least as wide as they need
      const boxes = cur.s.target === 'column' ? [...w.querySelectorAll('[data-demo-cell]')].map(e => e.getBoundingClientRect()) : [];
      const big = boxes.length > 1;
      const mids = big ? boxes.map(c => (c.left + c.right) / 2 - wr.left).sort((a, b) => a - b) : [(span.l + span.r) / 2 - wr.left];
      const minW = big ? Math.min(wr.width, mids[mids.length - 1] - mids[0] + 64) : undefined;
      const bw = Math.max(minW ?? 0, big ? balloon.scrollWidth : balloon.offsetWidth);
      const mid = (mids[0] + mids[mids.length - 1]) / 2;
      const left = Math.max(0, Math.min(wr.width - bw, mid - bw / 2));
      // (twice as big — 28px — where there is room; boxes close together (many digits on a phone): as big as fits between
      // two of them, never under the normal 14px... unless even that doesn't fit)
      const gap = big ? Math.min(...mids.slice(1).map((x, n) => x - mids[n])) : Infinity;
      const size = big ? Math.max(8, Math.min(28, gap - 4)) : 14;
      const edge = size / 2 + 10;
      setArrow({ xs: mids.map(x => Math.max(edge, Math.min(bw - edge, x - left))), left, size, minW });
    };
    place();
    // (on a phone the balloon can fall under the frame's edge: brought into view, as little as needed)
    // (while it waits for Play the explanation is hidden: Play is what must be in view — on a phone held sideways the
    // page had scrolled to the hidden balloon, Play out of sight above)
    const bring = () => {
      if (textOn || stepMode) w.querySelector('[data-demo-balloon]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      else w.closest('[data-test-frame]')?.querySelector('[data-demo-play]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    bring();
    // (the balloon grows in — and its speaker row adds height — so measured at once it was still small: in landscape
    // its bottom stayed under the frame's edge; once more after the entrance settles)
    const later = window.setTimeout(bring, 520);
    const ro = new ResizeObserver(place);
    ro.observe(w);
    const bal = w.querySelector('[data-demo-balloon]');
    if (bal) ro.observe(bal);
    return () => { ro.disconnect(); window.clearTimeout(later); };
  // (nonce too: a step played again from the start rebuilds the frame — measured on the old one, the pointer went astray)
  }, [i, done, cur, textOn, stepMode, nonce]);
  // the last carry coming down (as in the test): it grows a little in its box, then flies down into its place,
  // growing to the answer's size (the box's digit is 0.66 of it)
  const dropRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = dropRef.current, w = wrap.current;
    if (!el || !w || done || !cur.s.drop) return;
    const to = w.querySelector(`[data-demo-cell="${cur.s.cells.length - 1}"]`);
    if (!to) return;
    const a = el.getBoundingClientRect(), b = to.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    // (in the column's own units: a zoomed column (Fit) moves its contents in unzoomed pixels)
    const z = parseFloat((el.closest('[style*="zoom"]') as HTMLElement | null)?.style.zoom || '1') || 1;
    const anim = el.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: 'translate(0, 0) scale(1.4)', offset: 0.3 },
      { transform: `translate(${dx / z}px, ${dy / z}px) scale(${1 / 0.66})` },
    ], { duration: 2100, delay: 600, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' });
    return () => anim.cancel();
  }, [i, done, cur, nonce]);
  // (Julian) a carry going up: a green bubble with a white 1 appears over the digit just written, grows a little,
  // settles, then flies up into the carry box over the next column and becomes its 1 (shown there once it has landed)
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const [landed, setLanded] = useState(-1);
  useLayoutEffect(() => {
    const el = bubbleRef.current, w = wrap.current;
    const k = cur.s.carryUp;
    if (!el || !w || done || k === undefined) return;
    const from = w.querySelector(`[data-demo-cell="${k}"]`), to = w.querySelector(`[data-demo-carry="${k}"]`);
    if (!from || !to) { setLanded(i); return; }
    const wr = w.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const size = b.height * 1.15;
    el.style.width = el.style.height = `${size}px`;
    el.style.fontSize = `${b.height * 0.7}px`;
    el.style.left = `${a.left + a.width / 2 - wr.left - size / 2}px`;
    el.style.top = `${a.top - wr.top - size * 0.9}px`;
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top - size * 0.4);
    const end = b.height / size;
    const total = Math.min(2700, cur.s.dur - 400);
    // (Julian) it doesn't vanish and come back: in its box it sheds its green tile, its 1 turns the carry's green and
    // shrinks a little — then the box's own 1 takes over from that size and pops up to its real size (animate-carry-settle)
    const anim = el.animate([
      { opacity: 0, transform: 'translate(0, 0) scale(0.3)' },
      { opacity: 1, transform: 'translate(0, 0) scale(1.25)', offset: 0.2 },
      { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.36 },
      { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(${end})`, offset: 0.84, color: '#ffffff' },
      { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(${end * 0.72})`, color: markColor(cur.q) },
    ], { duration: total, delay: 250, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
    const tile = el.firstElementChild as HTMLElement | null;
    const fade = tile?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], { duration: total, delay: 250, fill: 'forwards' });
    const step = i;
    anim.onfinish = () => setLanded(step);
    return () => { anim.onfinish = null; anim.cancel(); fade?.cancel(); };
  }, [i, done, cur, nonce]);
  // (Julian) the lit column: when it gets to a new column (it slides there in 1.1s), it flashes a little — rises, glows —
  // and settles back
  const lastBand = useRef<string>('');
  useLayoutEffect(() => {
    const w = wrap.current;
    const key = cur.s.target === 'band' && cur.s.band !== undefined ? `${cur.n}:${cur.s.band}` : '';
    const prev = lastBand.current;
    lastBand.current = key;
    if (!w || done || !key || key === prev) return;
    const el = w.querySelector<HTMLElement>('[data-demo-target="band"]');
    if (!el) return;
    const anim = el.animate([
      { transform: 'translateY(0) scale(1)', boxShadow: '0 0 0 2px rgba(34,211,238,0.6), 0 0 16px rgba(34,211,238,0.35)' },
      { transform: 'translateY(-0.12em) scale(1.04)', boxShadow: '0 0 0 3px rgba(165,243,252,0.95), 0 0 26px rgba(34,211,238,0.8)', offset: 0.4 },
      { transform: 'translateY(0) scale(1)', boxShadow: '0 0 0 2px rgba(34,211,238,0.6), 0 0 16px rgba(34,211,238,0.35)' },
    ], { duration: 1200, delay: prev ? (BAND_WAIT + 1.4) * 1000 : 200, easing: 'ease-in-out' });
    return () => anim.cancel();
  }, [i, done, cur, nonce]);
  // (the answer's digits: zoomed to their box less ~2px above and below — see demoCell)
  useLayoutEffect(() => {
    const w = wrap.current;
    if (!w || done) return;
    const fit = () => w.querySelectorAll<HTMLElement>('[data-digit]').forEach(el => {
      const cell = el.closest<HTMLElement>('[data-demo-cell]'), tile = el.parentElement;
      if (!cell || !tile) return;
      const fs = parseFloat(getComputedStyle(tile).fontSize);
      // (~2px above and below, then 1.5px more in all — it. 214, Julian: ~0.75px more on each side)
      // (on a green tile — corrected / found right — 0.5px more above and below, it. 221)
      const gap = 2 * parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.09 + 1.5 + (el.dataset.digit === 'ok' ? 1 : 0);
      el.style.zoom = String(Math.max(0.3, (cell.clientHeight - gap) / (0.753 * fs)));
    });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(w);
    return () => ro.disconnect();
  });
  const level = LEVELS.find(l => l.id === t.level);
  const dense = widestOperand(qs) >= 4;
  const q = cur.q, s = cur.s;
  const gaps = gapsOf(q), boxes = carryBoxes(q);
  // (the lit column's last place in this example: when it moves on, its digits turn back half way)
  const prevItem = i > 0 && !done ? items[i - 1] : undefined;
  const prevBand = prevItem && prevItem.n === cur.n && prevItem.s.target === 'band' ? prevItem.s.band : undefined;
  const moved = s.target === 'band' && prevBand !== undefined && prevBand !== s.band;
  const pops = new Set(s.pop ?? []);
  // the carry the lit column uses: from the column before it (its digits, its own carry in, its sum)
  const recap = (() => {
    const k = s.target === 'band' ? s.band : undefined;
    if (k === undefined || k < 1 || !s.carry[k - 1] || (q.op !== 'mul' && s.carry[k - 1] !== '1')) return null;
    // (multiplication: the carry is the tens of the column before — its multiplication)
    if (q.op === 'mul') { const m = mulCol(q, k - 1); return { from: placeName(q, k - 1), expr: `${m.x} × ${q.b}${m.c ? ` + ${m.c}` : ''}`, sum: m.p, sub: false, carry: s.carry[k - 1] }; }
    // (subtraction: this column lent 1 to the one on its right — what that one did with it)
    if (q.op === 'sub') { const c = subCols(q)[k - 1]; return c ? { from: placeName(q, k - 1), expr: subExpr(c), sum: c.d, sub: true, carry: '1' } : null; }
    let c = 0, expr = '', sum = 0;
    for (let j = 0; j < k; j++) {
      const parts = [digitAt(q.a, j), digitAt(q.b, j)].filter((x): x is number => x !== null);
      sum = parts.reduce((x, y) => x + y, 0) + c;
      expr = [...parts, ...(c ? [1] : [])].join(' + ');
      c = sum >= 10 ? 1 : 0;
    }
    return c ? { from: placeName(q, k - 1), expr, sum, sub: false, carry: '1' } : null;
  })();
  // (Julian) a step shown with « » is played from its start: from the step before it, as when it plays by itself —
  // the band slides over, the digits light up, the answer's digit grows, the carry flies up — then it stops
  const go = (target: number) => {
    window.clearTimeout(raf.current);
    window.clearTimeout(busyT.current);
    setLanded(-1);
    if (target >= items.length) { setBusy(false); setI(items.length); return; }
    setBusy(true);
    busyT.current = window.setTimeout(() => setBusy(false), Math.min(items[target].s.dur, 3100) + (movesBand(items, target) ? MOVE_EXTRA : 0));
    if (target > 0 && items[target - 1].n === items[target].n) {
      setI(target - 1);
      // (a timer, not animation frames: those wait while the page is hidden)
      raf.current = window.setTimeout(() => setI(target), 40);
    } else { setNonce(x => x + 1); setI(target); }
  };
  const startSteps = () => {
    window.clearTimeout(startT.current);
    // (« » wait meanwhile)
    setBusy(true);
    const at = Math.min(i, items.length - 1);
    // (Julian) 500ms after the switch has stopped the badge comes in; the step starts once the badge is fully in (it
    // announces it, then it happens)
    startT.current = window.setTimeout(() => {
      setBadgeKind('run'); setBadgeStep(stepNo(at));
      setBadge(b => b + 1);
      startT.current = window.setTimeout(() => go(at), BADGE_IN_MS);
    }, Math.max(0, SWITCH_MS + 500 - (Date.now() - switchedAt.current)));
  };
  const pickMode = (m: 'auto' | 'step') => {
    window.clearTimeout(startT.current);
    setTextOn(true);
    if (m === 'auto') { setStepMode(false); window.clearTimeout(busyT.current); setBusy(false); setPaused(false); return; }
    switchedAt.current = Date.now();
    setStarted(true);
    setStepMode(true);
    setPaused(true);
    let seen = false;
    try { seen = localStorage.getItem(STEP_HELP_KEY) === '1'; } catch { /* no storage: shown each time */ }
    if (seen) startSteps(); else setHelp('first');
  };
  const closeHelp = () => {
    const first = help === 'first';
    setHelp(null);
    if (!first) return;
    try { localStorage.setItem(STEP_HELP_KEY, '1'); } catch { /* no storage */ }
    startSteps();
  };
  // (in Step by step: which step of this example)
  const exSteps = items.filter(x => x.n === cur.n).length;
  const exStep = i - items.findIndex(x => x.n === cur.n) + 1;
  // (Julian) on Autoplay only « , only while paused, once a step has been done (to see it again; Play goes on from
  // there, as a video player does); » is Step by step's — on Autoplay it stays off
  const prevOff = i === 0 || (stepMode ? busy : playing || !started);
  const nextOff = done || (stepMode ? busy : true);
  // (on a phone: the switch takes the whole row, the buttons go under it)
  const modeSwitch = !done && (
    <div className="flex items-center gap-[0.5625rem] max-sm:w-full">
      <SlideToggle value={stepMode ? 'step' : 'auto'} options={['auto', 'step']} labels={[<FitScale key="a">Autoplay</FitScale>, <FitScale key="s">Step by step</FitScale>]} onChange={pickMode} ms={SWITCH_MS} className="w-[14rem] max-sm:w-auto max-sm:flex-1 max-sm:min-w-0 max-sm:max-w-[16rem]"
        ariaLabel={stepMode ? 'Step by step (switch to autoplay)' : 'Autoplay (switch to step by step)'} />
      {/* (Julian) ? tells about the mode it is in (Autoplay / Step by step); while Autoplay plays it is off — pause first */}
      <button type="button" aria-label={stepMode ? 'How Step by step works' : 'How Autoplay works'} title={stepMode ? 'How Step by step works' : 'How Autoplay works'} onClick={() => setHelp('again')} disabled={!stepMode && playing}
        className="shrink-0 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center w-[1.875rem] h-[1.875rem] rounded-full border border-[#4a5059] bg-linear-[180deg,#3a3f46,#23262c] text-[0.95rem] font-black text-zinc-200 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.4)] hover:text-white hover:brightness-125 active:scale-95 transition-[filter,transform]">?</button>
    </div>
  );
  const controls = (
    <div className="flex flex-wrap items-center gap-1 sm:gap-2">
      {/* (Julian) « » first (a step back, a step on), then Pause / Play, then Close; « » only when it stands still — paused, or at the end */}
      <button type="button" aria-label="Previous step" title="Previous step" className={`${NAV} max-sm:w-8`} onClick={() => { const at = Math.max(0, Math.min(items.length - 1, i - 1)); setPaused(true); announce(at); go(at); }} disabled={prevOff}><Chevrons dir="prev" /></button>
      <button type="button" aria-label="Next step" title="Next step" className={`${NAV} max-sm:w-8`} onClick={() => { const at = Math.min(items.length, i + 1); setPaused(true); announce(at); go(at); }} disabled={nextOff}><Chevrons dir="next" /></button>
      {/* (Julian) with its icon, as the explanations' Pause / Resume: ⏸ amber while it plays, ▶ green while it stands still */}
      {/* (Step by step: no Pause / Play — only « ». Julian: it goes with the switch, in the same 850ms — wiped out from
          left to right while Close slides left into its place (its room shrinks to nothing, the gap too); back on
          Autoplay the other way round. It keeps its look while it goes) */}
      <span aria-hidden={stepMode || undefined} className={`grid transition-[grid-template-columns,margin] ${stepMode ? 'grid-cols-[0fr] -mr-1 sm:-mr-2 pointer-events-none' : 'grid-cols-[1fr]'}`} style={SWITCH_MOTION}>
        <span className="relative min-w-0">
          <button type="button" data-demo-play tabIndex={stepMode ? -1 : undefined} className={`${paused && !stepMode ? RESUME : PRIMARY} ${TIGHT} ${!started && !stepMode ? `animate-play-hint ${hintMark(1) ? 'scale-100 brightness-125' : 'scale-[0.9]'} relative z-20` : ''} inline-flex items-center justify-center gap-1.5 min-w-[4.8rem] sm:min-w-[6rem]`} onClick={() => { if (!started) { startPlay(); return; } if (paused) voiceResume(); else voicePause(); setPaused(p => !p); }} disabled={done || hint === 'leaving'}
            style={{ transitionProperty: 'clip-path, transform, box-shadow, filter, scale', transitionDuration: `${SWITCH_MS}ms, 150ms, 150ms, 150ms, 300ms`, transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1), ease-out, ease-out, ease-out, ease-out', clipPath: stepMode ? 'inset(-1rem 0 -1rem 100%)' : 'inset(-1rem)' }}>
            {/* (Julian) Play and Pause the same width — what is beside it never moves (the ring: scale only, no layout) */}
            <Steady widest={[<span key="pa" className="inline-flex items-center gap-1.5"><PlayPauseIcon play={false} />Pause</span>, <span key="pl" className="inline-flex items-center gap-1.5"><PlayPauseIcon play />Play</span>]}>
              <span className="inline-flex items-center justify-center gap-1.5"><PlayPauseIcon play={paused && !stepMode} />{paused && !stepMode ? 'Play' : 'Pause'}</span>
            </Steady>
          </button>
          {hint !== 'off' && !stepMode && (
            <span ref={hintRef} role="status" style={{ marginLeft: hintDx }} className={`${hint === 'leaving' ? 'animate-hint-out' : 'animate-hint-in'} absolute z-40 left-1/2 top-[calc(100%+0.97rem)] -translate-x-[calc(50%+1rem)] flex items-center gap-1.5 whitespace-nowrap max-sm:whitespace-normal max-sm:w-[12rem] max-sm:flex-wrap max-sm:justify-center max-sm:text-center max-sm:gap-y-1 max-sm:text-[0.8rem] rounded-xl border border-[#a7f3be] bg-linear-[160deg,#3b4048_0%,#272b32_45%,#1b1e23_100%] pl-3 pr-4 py-[calc(0.5rem+1px)] text-[0.9rem] font-black uppercase tracking-[0.08em] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(0,0,0,0.5),0_0.6rem_1.4rem_rgba(0,0,0,0.6)]`}>
              {/* its pointer, up at Play */}
              {/* (Julian) a triangle only — big, no bar under it (it. 194) — in the green of Play's glowing ring — under Play's middle (the balloon itself is 1rem to the left) */}
              <span aria-hidden="true" ref={triRef} style={{ left: `calc(50% + 1rem - ${hintDx}px)` }} className="animate-tri-pulse absolute bottom-full -translate-x-1/2 w-0 h-0 border-x-[0.62rem] border-x-transparent border-b-[0.815rem] border-b-[#86efa3]" />
              {hintWord('Press', 0)}
              <button type="button" onClick={startPlay} disabled={hint === 'leaving'} aria-label="Play"
                className={`inline-flex items-center gap-1 uppercase rounded-md border border-[#145c2a] hover:brightness-[0.82] transition-[filter,scale] duration-150 ${hintMark(1) === 'saying' ? 'brightness-125 scale-110' : ''} bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%] px-1.5 py-[0.1rem] text-[0.68rem] tracking-[0.06em] text-white cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.25),0_2px_0_rgba(0,0,0,0.45)] active:translate-y-px`} style={{ textShadow: '0 1px 1px rgba(0,0,0,0.45)' }}>
                <svg viewBox="0 0 12 12" className="w-2 h-2" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>Play
              </button>
              <span>{['to', 'start', 'the', 'demo'].map((w, n) => <span key={w}>{n ? ' ' : ''}{hintWord(w, n + 2)}</span>)}</span>
              {/* (it. 315) 🔊 and the voice menu here too, before the demo starts */}
              <VoiceControls on={voiceOn} onPicked={() => { voiceResume(); voiceSay(HINT_TEXT, HINT_KEY); }} className="-my-1 normal-case tracking-normal" />
              <button type="button" aria-label="Close" title="Close" onClick={() => { setHint('off'); setHintClosed(true); voiceHush(); }}
                className="absolute -top-2.5 -right-2.5 flex items-center justify-center w-6 h-6 rounded-full border border-[#d6fbe1] bg-linear-[180deg,#3a3f46,#23262c] text-[#d93a43] cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.5)] hover:brightness-125">
                {/* (Julian) the X in the red of Close's edge (not its light middle), bigger */}
                {/* (Julian) a little lighter, glossy: a light top fading into the red, and a soft red glow */}
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 drop-shadow-[0_0_2px_rgba(255,70,80,0.65)]" aria-hidden="true">
                  <defs><linearGradient id="hint-x" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a8f" /><stop offset="0.45" stopColor="#e8434c" /><stop offset="1" stopColor="#c4202a" /></linearGradient></defs>
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="url(#hint-x)" strokeWidth="2.6" strokeLinecap="round" />
                </svg>
              </button>
            </span>
          )}
        </span>
      </span>
      <button type="button" className={`${CLOSE} ${TIGHT} ${DIALOG_HOVER} z-10`} onClick={() => { if (done) { t.endDemo(); return; } setAskWasPaused(paused); setPaused(true); voicePause(); setAskClose(true); }}>Close</button>
    </div>
  );
  return (
    // (Julian) opening: from both sides, meeting in the middle (animate-demo-in, 1s)
    <div className="animate-demo-in @container flex flex-col gap-3 sm:gap-4">
      {help && (
        <TestDialog id="step-help" icon="?" title={stepMode ? 'Step by step' : 'Autoplay'} onClose={closeHelp} ok={closeHelp} okLabel="Got it">
          {stepMode ? (
          <ul className="mt-3 flex flex-col gap-2 text-[0.95rem] leading-relaxed text-zinc-300">
            <li><HelpSign sign="next" /> <b className="text-[#66ffff]">Next</b>: goes to the next step, plays it from the start, then stops.</li>
            <li><HelpSign sign="prev" /> <b className="text-[#66ffff]">Previous</b>: goes back one step and plays it again.</li>
            <li>Every step waits for you: read it, look at the numbers, then press <HelpSign sign="next" /> when you are ready.</li>
            <li>Want it to play by itself again? Switch to <b className="text-[#66ffff]">Autoplay</b>.</li>
          </ul>
          ) : (
          <ul className="mt-3 flex flex-col gap-2 text-[0.95rem] leading-relaxed text-zinc-300">
            <li><HelpSign sign="play" /> <b className="text-[#66ffff]">Play</b>: the steps run by themselves, one after the other, and each one is explained.</li>
            <li><HelpSign sign="pause" /> <b className="text-[#66ffff]">Pause</b>: it stops where it is.<span className="block mt-1">While it is paused, <HelpSign sign="prev" /> goes back one step, to see it again.</span></li>
            <li>Press <b className="text-[#66ffff]">Play</b> again and it goes on from there.</li>
            <li>Want to go at your own pace? Switch to <b className="text-[#66ffff]">Step by step</b>.</li>
          </ul>
          )}
        </TestDialog>
      )}
      {askClose && <LeaveTestDialog t={t} onStay={() => { setAskClose(false); setPaused(askWasPaused); if (!askWasPaused) voiceResume(); }} onLeave={() => { setAskClose(false); t.endDemo(); }} />}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.12em]" style={{ color: lesson?.color ?? level?.color }}>{lesson ? lesson.title : <>Show me how · {level?.label}</>}</span>
          {!done && <span className="text-sm text-zinc-400">Example {cur.n + 1} of {qs.length} · {groupLabel(q)}{q.da !== undefined ? ' · decimals' : ''}{stepMode ? ` · step ${exStep} of ${exSteps}` : ''}</span>}
        </div>
        {/* (Julian) the ? halfway between the switch and « (the two gaps equal; « and the rest stay where they were) */}
        <div className="flex flex-wrap items-center gap-x-[0.5625rem] gap-y-2">
          {modeSwitch}
          {controls}
        </div>
      </div>
      <div className="relative">
        <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true">
          <div className="h-full transition-[width] duration-300" style={{ width: `${(Math.min(i, items.length) / items.length) * 100}%`, background: lesson?.color ?? level?.color }} />
        </div>
        {/* (Julian) Step by step starting: "Now running…" in the corner, metal, coming towards us and fading away (1.7s, once all has stopped moving) */}
        {badge > 0 && !done && (
          <span key={badge} aria-hidden="true" className={`${badgeKind === 'proc' ? 'animate-proc-badge' : 'animate-run-badge'} pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 z-40 flex items-center gap-[0.1em] rounded-full border border-[#8fa3b3]/60 bg-linear-[160deg,#2b3440_0%,#151b22_100%] px-2 sm:px-3 py-0.5 sm:py-1 text-[0.72rem] sm:text-[1rem] font-black uppercase tracking-[0.08em] sm:tracking-[0.12em] shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_0_18px_rgba(0,204,255,0.25),0_6px_14px_rgba(0,0,0,0.5)]`}>
            <span className="bg-linear-[90deg,#c9d6df_0%,#ffffff_30%,#7fdcff_55%,#e6eef3_80%,#9fb2c0_100%] bg-clip-text text-transparent">{badgeKind === 'proc' ? `Processing step ${badgeStep}` : badgeStep === 1 ? 'Running first step' : `Running step ${badgeStep}`}</span>
            {[0, 1, 2].map(d => <span key={d} className="animate-run-dot inline-block text-[#7fdcff]" style={{ animationDelay: `${d * 0.22}s` }}>.</span>)}
          </span>
        )}
      </div>
      {done ? (
        <div className="flex flex-col items-start gap-4 py-2">
          {/* (Julian) the result of the demo too, as after a test: the 3D ring (all right, of course), popping in */}
          <span className="animate-pop-in text-[1.6rem] sm:text-[2rem] font-black leading-none" style={{ color: RIGHT, textShadow: '0 0 18px rgba(0,153,76,0.45)' }}>Well done! {qs.length} / {qs.length}</span>
          <p className="text-[1.05rem] sm:text-[1.2rem] text-zinc-200 leading-relaxed">That&apos;s how it works. <b className="text-white">{lesson ? 'Want to see more?' : 'Now it\u2019s your turn!'}</b></p>
          {/* (the buttons before the ring, as after a test: in view at once on a phone; Close is the one up in the bar) */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {lesson ? (<>
              <button type="button" data-lesson-more className={`${START_TEST} ${TIGHT}`} onClick={lesson.onMore}>More examples</button>
              {lesson.next && <button type="button" data-lesson-next className={`${RESUME} ${TIGHT}`} onClick={lesson.next.go}>{lesson.next.label}</button>}
            </>) : <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={t.start}>Start test</button>}
            <button type="button" className={`${SHOW_ME} ${TIGHT}`} onClick={() => { setLanded(-1); setStepMode(false); setBusy(false); setNonce(x => x + 1); setI(0); setStarted(true); setTextOn(true); setPaused(false); }}>Watch again</button>
          </div>
          {!lesson && <div className="animate-pop-in [animation-delay:0.25s]"><ResultChart score={qs.length} total={qs.length} /></div>}
        </div>
      ) : (
        <div ref={wrap} key={nonce} className="relative flex flex-col gap-3 sm:gap-4">
          {s.carryUp !== undefined && landed !== i && (
            <span ref={bubbleRef} key={`b${i}`} aria-hidden="true" className="pointer-events-none absolute z-30 flex items-center justify-center font-black font-sans leading-none text-white opacity-0" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
              {/* (its green tile, apart: it fades in the box while the 1 stays) */}
              <span className={`absolute inset-0 rounded-[0.3em] border ${q.op === 'sub' ? 'border-[#ff8a8a] bg-linear-[180deg,#f05252_0%,#d42a2a_55%,#a3141f_100%] shadow-[0_0_14px_rgba(212,42,42,0.6),0_3px_8px_rgba(0,0,0,0.5)]' : 'border-[#3fae7a] bg-linear-[180deg,#1fb866_0%,#00994c_55%,#007a3d_100%] shadow-[0_0_14px_rgba(0,153,76,0.6),0_3px_8px_rgba(0,0,0,0.5)]'}`} />
              <span className="relative">{s.carryUp !== undefined ? s.carry[s.carryUp] || '1' : '1'}</span>
            </span>
          )}
          {q.sx && (
            <div data-demo-signed className="flex items-baseline gap-2 text-[1.35rem] sm:text-[1.6rem] font-black leading-none">
              <span className="text-white">{q.sx} =</span>
              {s.signedDone ? <span key="r" className="animate-pop-in" style={{ color: q.sr?.startsWith('−') ? '#ff6b9a' : RIGHT }}>{q.sr}</span> : <span className="text-zinc-500">?</span>}
            </div>
          )}
          <div className="flex flex-wrap items-end gap-x-3 sm:gap-x-4 gap-y-2">
            <Fit dep={cur.n}>
              <div data-demo-target="column" className="inline-block">
                {s.pane ? <DemoPane q={q} s={s} pops={pops} cols={widestOperand(qs)} dense={dense} /> : <Column q={q} cols={widestOperand(qs)} pad="3.2rem" dense={dense} roomy band={s.target === 'band' ? s.band : undefined} bandFromCarry={s.band !== undefined && s.band >= 1 && s.band - 1 < boxes} bandFrom={moved ? prevBand : undefined} hiDelay={moved ? `${BAND_WAIT + 1.4 + 0.2}s` : '1.5s'}
                  ghost={k => {
                    const filled = k >= gaps - s.zeros;
                    return (
                      <span data-demo-target="zero" className={`animate-zero-in flex items-center justify-center w-full h-full border border-dashed rounded-[0.12em] leading-none text-[#cbe1e7] ${filled ? 'border-zinc-500' : 'border-zinc-300/80 animate-zero-glow'}`} style={zeroDelay(q, k)}>
                        {filled && <span className={pops.has(`z${k}`) ? 'animate-zero-pop' : ''}>0</span>}
                      </span>
                    );
                  }}
                  carry={<CarryRow n={boxes} dec={decOf(q)} labelAtLine sub={q.op === 'sub'} box={k => (
                    <span data-demo-carry={k} className={`relative flex items-center justify-center w-full h-full bg-zinc-950 border rounded-[0.12em] text-[0.66em] leading-none ${q.op === 'sub' ? 'text-[#ff6b6b]' : 'text-[#6be83f]'} ${s.drop && k === boxes - 1 ? 'border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.6)]' : 'border-[#b3e0ff]/85 shadow-[0_0_0.14em_rgba(179,224,255,0.4),0_0.05em_0.1em_rgba(0,0,0,0.55)]'}`}>
                      {s.carry[k] && !(s.carryUp === k && landed !== i) && <span data-demo-carry-digit style={{ '--cu': moved ? `${BAND_WAIT + 1.5}s` : '1.6s' } as unknown as CSSProperties} className={`${s.carryUp === k && landed === i ? 'inline-block animate-carry-settle' : pops.has(`k${k}`) ? 'animate-zero-pop' : s.target === 'band' && s.band === k + 1 && prevBand !== s.band ? 'inline-block animate-carry-used' : ''} ${s.drop && k === boxes - 1 ? 'opacity-30' : ''} ${s.carry[k] === '1' ? 'font-sans' : ''}`}>{s.carry[k]}</span>}
                      {/* (the carry coming down: a copy of it, green, flown from here into its place in the answer) */}
                      {s.drop && k === boxes - 1 && <span ref={dropRef} aria-hidden="true" className="absolute inset-0 z-20 flex items-center justify-center font-sans pointer-events-none" style={{ color: CARRY }}>{s.carry[k] || '1'}</span>}
                    </span>
                  )} />}
                  answer={<AnswerRow n={s.cells.length} dec={decOf(q)} cell={k => demoCell(s.cells[k], pops.has(`c${k}`), q.carry && q.op !== 'sub' && k === s.cells.length - 1, s.marks[k], !!s.drop && k === s.cells.length - 1, k)} />} />}
              </div>
            </Fit>
            <span data-demo-target="check" className={`${PRIMARY} ${TIGHT} pointer-events-none ${s.press ? 'translate-y-0.5 brightness-110 ring-2 ring-amber-300' : 'opacity-60'}`}>Check</span>
            {s.wrong && <span className="animate-pop-in self-center text-[1.6rem] font-black leading-none" style={{ color: WRONG }} aria-label="Wrong">✗</span>}
          </div>
          {/* the balloon: rounded, a little glow, its pointer up under what it speaks of; it comes in at each step */}
          {/* (Julian) only as wide as its text, ~15px on each side of it; a long text wraps — up to the frame's width on a
              phone, 34rem from sm (tablet, desktop), where the text is also a little bigger */}
          {/* (Julian) one balloon that stays: it slides to what the step speaks of together with the band (1.1s, the same
              ease), its pointer too, and its words change as it goes (they fade in) */}
          {/* (Julian) hidden until Play is first pressed — before that nothing has begun; then it fades in (0.6s). On a
              wrapper: the balloon's own entrance animation holds its opacity */}
          <div style={{ opacity: textOn || stepMode ? 1 : 0, visibility: textOn || stepMode ? 'visible' : 'hidden', transform: textOn || stepMode ? 'none' : 'scale(0.92)', transformOrigin: `${arrow ? arrow.left + (arrow.xs[0] + arrow.xs[arrow.xs.length - 1]) / 2 : 0}px 0px`,
            // (Julian, it. 209) a little slower, popping up: 1s, growing from 92% with a soft overshoot
            transition: 'opacity 1000ms ease-out, transform 1000ms cubic-bezier(0.34, 1.4, 0.5, 1), visibility 0ms' }}>
          <div data-demo-balloon className={`${s.err ? ERR_BOLD : '[&_b:not([style])]:text-[#00ccff]'} animate-dialog-in relative transition-[margin-left] duration-[1400ms] ease-in-out w-fit max-w-full sm:max-w-[34rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[4.6rem] py-[0.55rem] max-sm:pb-[2.4rem] text-[0.98rem] sm:text-[1.15rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}
            style={{ ...(arrow ? { marginLeft: arrow.left, minWidth: arrow.minW } : {}), transitionDelay: moved ? `${BAND_WAIT}s` : '0s' }} role="status" aria-live="polite">
            {/* (Julian) its pointer: only the arrow up — no square turned on its corner (its lower half showed over the
                balloon as a background), exactly centred on what it points at (14px wide, its middle at arrow.x) */}
            {(arrow?.xs ?? [24]).map((x, n) => {
              // (one shape at any size: w wide, h = 4/7 of it, its base on the balloon's edge)
              const w = arrow?.size ?? 14, h = w * 4 / 7 + 1; // (+1px taller, Julian)
              return (
                <svg key={n} aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className="absolute overflow-visible transition-[left] duration-[1400ms] ease-in-out" style={{ left: x - w / 2, top: 1 - h, width: w, height: h, transitionDelay: moved ? `${BAND_WAIT}s` : '0s' }}>
                  <polygon points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="#1c3440" />
                  {/* (Julian) its outline a lighter shade of the balloon's cyan edge */}
                  <polyline points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="none" stroke="rgba(165,243,252,0.9)" strokeWidth="1" strokeLinejoin="round" />
                </svg>
              );
            })}
            {/* (it. 315) 🔊 and the voice menu, as on Learning's balloon: top right; on a phone in their own row at the bottom */}
            <VoiceControls on={voiceOn} up onPicked={() => { voiceResume(); voiceSay(nodeText(s.text), stepKey); }} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 z-10" />
            <span key={i} className="animate-text-in block [text-wrap:pretty]">
              {voiceOn ? markSaid(s.text, nodeText(s.text), saidMarker(nodeText(s.text), pg, stepKey, voiceOn)) : s.text}
              {/* (Julian) Step by step: where the carry used here came from — the column before it, and its sum */}
              {stepMode && recap && (
                <span className="mt-1.5 block border-t border-cyan-400/25 pt-1.5 text-[0.85em] text-zinc-300">{recap.sub ? <>↳ This column lent <b style={{ color: BORROW }}>1</b> to the {recap.from}: {recap.expr} = {recap.sum}.</> : <>↳ The <b style={{ color: CARRY }}>{recap.carry}</b> came from the {recap.from}: {recap.expr} = {recap.sum}.</>}</span>
              )}
            </span>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Back to Learning while a test or a Show me how is under way (Julian): asked first, in the same dialog as Cancel test —
// the title on one line; Yes (green) leaves (the test is cancelled, nothing saved / the demo stops), No (red) stays
// `toTesting` (Julian, it. 314): ← Back to Testing — back to the test's set-up, not to Learning
export function LeaveTestDialog({ t, onStay, onLeave, toLabel, fromLabel = 'Addition', toTesting = false }: { t: AdditionTest; onStay: () => void; onLeave: () => void; toLabel?: string; fromLabel?: string; toTesting?: boolean }): ReactElement {
  // (Julian, it. 277) the question says where to: back to Learning here, or on to another operation (`toLabel`)
  const where = toLabel ? <>go to <b className="text-white">{toLabel}</b></> : toTesting ? <>go back to <b className="text-white">Testing</b></> : <>go to Learning</>;
  return t.demo ? (
    <TestDialog id="leave-demo" title={toLabel ? `Stop Show me how and go to ${toLabel}?` : 'Do you want to exit this window?'} oneLine onClose={onStay} ok={onLeave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300"><b className="text-[#66ffff]">Show me how</b> window will stop{toLabel ? <> and you {where}</> : null}. You can watch it again anytime.</p>
    </TestDialog>
  ) : (
    <TestDialog id="leave-test" title={toLabel ? `Leave the ${fromLabel} test and go to ${toLabel}?` : 'Do you really want to leave this test?'} oneLine onClose={onStay} ok={onLeave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">
        {t.answered > 0
          ? <>You have answered <b className="text-white">{t.answered}</b> of <b className="text-white">{t.questions.length}</b> questions. If you {where} now, the current test stops here and nothing gets saved.</>
          : <>If you {where} now, the current test stops here and nothing gets saved.</>}
      </p>
    </TestDialog>
  );
}

// (Julian, it. 226) a test left unfinished — the page closed or reloaded during it — offered back when the page opens:
// Continue (green) picks it up where it stopped, answers and clock; Discard (red) drops it; X / Esc / outside: later
// (it stays saved, offered again next time)
export function ResumeTestDialog({ t, onContinue }: { t: AdditionTest; onContinue: () => void }): ReactElement | null {
  const u = t.pending;
  const [hidden, setHidden] = useState(false);
  if (!u || hidden) return null;
  const done = u.answers.filter(v => v !== null && v !== undefined).length;
  const level = LEVELS.find(l => l.id === u.level);
  return (
    <TestDialog id="resume-test" title="Continue your unfinished test?" oneLine onClose={() => setHidden(true)} ok={onContinue} okLabel="Continue" closeLabel="Discard" close={t.discardPending} focusOk>
      {/* (Julian, it. 228) in short lines that never leave a word alone on a line: the groups kept together (nowrap),
          the lines balanced (text-wrap: balance) — on a phone too */}
      <div className="mt-3 flex flex-col items-center gap-2 text-center text-[0.95rem] leading-relaxed text-zinc-300 [text-wrap:balance]">
        <p>You left a <b style={{ color: level?.color }}>{level?.label}</b> test before finishing it.</p>
        <p className="flex flex-wrap justify-center gap-x-3 gap-y-1">
          <span className="whitespace-nowrap rounded-full border border-zinc-600/70 bg-black/25 px-2.5 py-0.5"><b className="text-white">{done}</b> of <b className="text-white">{u.questions.length}</b> answered</span>
          <span className="whitespace-nowrap rounded-full border border-zinc-600/70 bg-black/25 px-2.5 py-0.5">time <b className="text-white">{(() => { const sec = Math.round(u.elapsedMs / 1000), m = Math.floor(sec / 60); return m ? `${m} min ${sec % 60} s` : `${sec} s`; })()}</b></span>
        </p>
        <p><span className="whitespace-nowrap"><b className="text-[#66ffff]">Continue</b> goes on</span> <span className="whitespace-nowrap">where you stopped.</span></p>
        <p><span className="whitespace-nowrap"><b className="text-[#ff5c93]">Discard</b> drops it —</span> <span className="whitespace-nowrap">nothing is saved.</span></p>
      </div>
    </TestDialog>
  );
}

export function AdditionTestView({ t }: { t: AdditionTest }): ReactElement {
  // (the set-up animated only when coming back to it — not when Testing opens: the frame has its own entrance then)
  const view = t.phase === 'setup' ? (t.demo ? 'demo' : 'setup') : t.phase;
  const [seen, setSeen] = useState(view);
  const [back, setBack] = useState(false);
  if (seen !== view) { setSeen(view); setBack(view === 'setup'); }
  return view === 'demo' ? <Demo t={t} /> : view === 'setup' ? <Setup t={t} back={back} /> : view === 'running' ? <Running t={t} /> : <Done t={t} />;
}
