"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { KeyIcon } from '../ui/KeyIcon';
import { InlineFrac, fracNodes } from '../math/inlineFrac';
import { behind, below, askText, decOf, exprText, fopOf, fracOf, isMul2, lineOf, mul2Widths, resultOf, type Question, dec4, sumFr } from './model/additionModel';

// The addition test inside the test frame (Julian): set up (level, timer, start) → the questions one by one → the
// result (score, every question; Retake / New Test). See useAdditionTest for the rules.

// (it. 1071, Julian) the keys that DO something: components/ui/keys.css (shape, colours, sizes), each with its icon (KeyIcon.tsx).
// Green = start, check, go on; the one blue = Back / Next, also Finish test (on, to the results); a lighter blue = Show me how, the answers
const PUSH = 'mxk mxk-push';
export const START_TEST = `${PUSH} mxk-ck`;
export const CHECK = `${PUSH} mxk-ck`;
export const NEXT = `${PUSH} mxk-nv`;
export const SHOW_ME = `${PUSH} mxk-sm`;
export const AGAIN = `${PUSH} mxk-ag`;
export const NEW_TEST = `${PUSH} mxk-nw`;
export const CANCEL = `${PUSH} mxk-ca`;
export const RESUME = `${PUSH} mxk-re`;
export const PAUSE = `${PUSH} mxk-pa`;
export const CLOSE = `${PUSH} mxk-cl`;
// (the windows' two keys)
export const DIALOG_YES = `${PUSH} mxk-pdf`;
export const DIALOG_CANCEL = `${PUSH} mxk-no`;
// (Julian, it. 210) every content animation of Show me how and the test 0.3s slower, for 6–7-year-olds to follow (the band
// and the balloon 1.4s, digits lighting 1.2s, the answer digit growing 1.3s, the carry flights, the last carry coming
// down) and every Show me how step 0.3s longer; the controls (switch, Pause, dialogs) keep their pace
// (Show me how, the mistake) bold words in the red gradient of Close, as text (words already coloured keep their colour)
export const ERR_BOLD = '[&_b:not([style])]:bg-linear-[90deg,#d42a2a_0%,#ff7a6b_50%,#e02a35_100%] [&_b:not([style])]:bg-clip-text [&_b:not([style])]:text-transparent';
// Wrong / right (Julian): his red #c80453 (also the wrong questions' background) and his green #00994c; a red ✗ only
// after a wrong answer in the review
export const WRONG = '#c80453';
export const RIGHT = '#00994c';
// the carries (Julian): the word "Carry" and every carry digit, everywhere
export const CARRY = '#6be83f';
// (it. 303) the borrows of a subtraction: the red of the borrows in Learning
export const BORROW = '#ff6b6b';
export const markColor = (q: { op?: string }): string => (q.op === 'sub' ? BORROW : CARRY);
export const signOf = (q: { op?: string; carry?: boolean; fop?: 'add' | 'sub' | 'mul' | 'div' }): string => (q.op === 'frac' ? { add: '+', sub: '−', mul: '×', div: '÷' }[fopOf(q)] : q.op === 'sub' ? '−' : q.op === 'mul' ? '×' : q.op === 'div' ? '÷' : '+');
export const opWord = (q: { op?: string }): string => (q.op === 'sub' ? 'minus' : q.op === 'mul' ? 'times' : q.op === 'div' ? 'divided by' : 'plus');
// (Julian) "no carry" in the demo's words: bold, in this pink — the child sees at once that nothing goes up
export const NO_CARRY = '#ff0066';
// « » beside "Question N / 18" (Julian): Back / Next without their words
export const NAV = 'mxk mxk-nav mxk-nv';
// The help's signs (Julian): no background (not the ⏸ emoji) — ▶ green, ⏸ in the amber of Pause, both as big;
// « » bigger and thicker, white
export const HelpSign = ({ sign }: { sign: 'play' | 'pause' | 'prev' | 'next' }) => (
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
export const Steady = ({ children, widest }: { children: ReactNode; widest: ReactNode[] }) => (
  <span className="inline-grid tabular-nums">
    {widest.map((w, i) => <span key={i} aria-hidden="true" className="invisible [grid-area:1/1] whitespace-nowrap">{w}</span>)}
    <span className="[grid-area:1/1] whitespace-nowrap text-center">{children}</span>
  </span>
);
export const NavButton = ({ dir, onClick, disabled }: { dir: 'prev' | 'next'; onClick: () => void; disabled: boolean }) => (
  <button type="button" aria-label={dir === 'prev' ? 'Previous question' : 'Next question'} title={dir === 'prev' ? 'Previous question' : 'Next question'} onClick={onClick} disabled={disabled} className={NAV}>
    <KeyIcon n={dir === 'prev' ? 'back' : 'next'} />
  </button>
);
// the answer (and its ✓ / ✗) in the review
// (Julian: then 7% smaller)
export const ANS = 'text-[1.046rem] sm:text-[1.465rem]';
export const LABEL = 'text-[10px] font-bold uppercase tracking-wider text-zinc-400';

export const Stepper = ({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: string }) => (
  <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="w-8 h-8 rounded-lg border border-zinc-600 bg-zinc-800 text-zinc-100 text-lg font-black leading-none cursor-pointer hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-default">{children}</button>
);

// Multiple choice (Julian; then 15% smaller): the four answers as pills — round, a little oval — each with a small switch in it that
// looks like a toggle (it isn't one: they are radio buttons, one picked at a time). Picked: the knob slides over and
// glows, the pill lights up in the cyan of the + sign
// (Julian) each pill only as wide as it needs: its number's room is the most digits any answer of the test has (`digits`)
export const ChoicePill = ({ value, checked, onSelect, focusable, pillRef, digits, font = 'font-sans' }: { value: ReactNode; checked: boolean; onSelect: () => void; focusable: boolean; pillRef: (el: HTMLButtonElement | null) => void; digits: number; font?: string }) => (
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
export const TR = 'var(--tr)';
export const SQ = 'var(--sq)';
export const CQ = 'var(--cq)';
export const PITCH = `(1ch + ${TR})`;
// the centre of column k (0: the units), from the numbers' right edge
// (float, Julian) at the decimal point the columns open by --pg (0 for whole numbers), so the point has its own room —
// about 2px between it and the answer boxes on each side: the columns from `dec` on (left of the point) move left by it
export const colCentre = (k: number, dec = 0) => `0.25rem + 1px + ${TR} + 0.5ch + ${k} * ${PITCH}${dec > 0 && k >= dec ? ' + var(--pg)' : ''}`;
// the middle of the room between column dec − 1 and column dec: where the point goes
export const pointAt = (dec: number) => `${colCentre(dec - 1)} + ${PITCH} / 2 + var(--pg) / 2`;
// (float, Julian) the 1 without the little foot under it: the 1 of the sans font, in the column of a mono 1 (the columns
// stay measured in the mono font's ch — the sans font's own digits don't match its ch); in the answers to pick from the
// whole number is in the sans font
// (Julian: everywhere now, not only with decimals — no 1 with a foot anywhere)
// (it. 565) `_q` is no longer read, but every caller still passes it: kept so they type-check unchanged
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const numFont = (_q: { da?: number }): string => 'font-sans';
export const NUM = 'text-right tracking-[var(--tr)] pr-[calc(0.25rem+1px)]';
export const numbersWidth = (cols: number): string => `calc(${cols} * ${PITCH} + 0.75rem + 0.3em + var(--pg))`;
export const widestResult = (qs: Question[]): number => Math.max(1, ...qs.filter(q => !q.dl && !q.ng).map(q => String(resultOf(q)).length));
// (Julian, write) the numbers' room only as wide as the longest number of the test (3 digits in Beginner), so the line
// under them is no longer than it needs: the box for the carry that comes out, and a 4-digit result, sit under the +
// (multiplication by 2 digits: its rows are 2 longer than the first number — the 0 at the end and one digit more)
export const widestOperand = (qs: Question[]): number => Math.max(1, ...qs.filter(q => !q.dl && !q.ng).map(q => (isMul2(q) && !q.choice ? mul2Widths(q).sum : Math.max(String(q.a).length, String(q.b).length))));
export const colsFor = (qs: Question[], q: Question): number => (q.choice ? widestResult(qs) : widestOperand(qs));
// The carry row above the first number (Julian; greenish edges with a little shadow): a square box above each column a
// carry goes into (the tens, the hundreds, …, and the one past the numbers), centred over its column. The row is always
// there (also without boxes), so the operation never moves from one question to the next. Box k sits over column k + 1
// `labelAtLine` (Show me how, Julian): "Carry" right of the numbers, starting where the line under them ends (clear of the lit column)
// `sub` (it. 303): a subtraction's borrows — "Borrow", in their red
export const CarryRow = ({ n, box, labelRight = false, dec = 0, labelAtLine = false, sub = false }: { n: number; box: (k: number) => ReactElement; labelRight?: boolean; dec?: number; labelAtLine?: boolean; sub?: boolean }) => (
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
export const AnswerRow = ({ n, cell, dec = 0 }: { n: number; cell: (k: number) => ReactElement; dec?: number }) => (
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
export const Num = ({ text, dense, dec = 0, className = '', style, ghosts = 0, ghost, hi, hiOut }: { text: string; dense: boolean; dec?: number; className?: string; style?: CSSProperties; ghosts?: number; ghost?: (k: number) => ReactElement; hi?: number; hiOut?: number }) => {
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
export function blankAsZero(t: string, hiAt = -1, outAt = -1): ReactNode {
  const n = t.length - t.replace(/\u00a0+$/, '').length;
  return n ? <>{footless(t.slice(0, t.length - n), hiAt, outAt)}<span className="invisible">{'0'.repeat(n)}</span></> : footless(t, hiAt, outAt);
}
// each 1 drawn in the sans font, in a box exactly one column wide (1ch + the spacing after it, as a letter of the text)
// `hiAt` / `outAt` (Show me how, Julian): the digit being added turns brick red, slowly, once the lit column has settled
// over it (`--hd`: when); the one of the column just left turns back from brick red to the numbers' colour
export function footless(t: string, hiAt = -1, outAt = -1): ReactNode {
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
export const oneFont = (_float: boolean, v: string | undefined): string => (v === '1' ? 'font-sans' : '[font-family:inherit]');
// a number of the question as written in its column (float: the places it doesn't have left blank)
export const operandText = (q: Question, which: 'a' | 'b'): string => {
  const s = String(which === 'a' ? q.a : q.b);
  const blanks = decOf(q) - ((which === 'a' ? q.da : q.db) ?? 0);
  return blanks > 0 ? s.slice(0, s.length - blanks) + '\u00a0'.repeat(blanks) : s;
};
// (float) how many 0s the number with fewer decimals can get: as many as it has decimals less than the other
export const gapsOf = (q: Question): number => (q.da !== undefined ? Math.abs(q.da - (q.db ?? 0)) : 0);
// (the boxes come in one after the other, from the point to the right)
export const zeroDelay = (q: Question, k: number): CSSProperties => ({ animationDelay: `${0.25 + (gapsOf(q) - 1 - k) * 0.15}s` });
// the 0 shown already there (multiple choice, the review): (it. 675) as on the board — matte red dashed, metallic 0
export function zeroShown(q: Question, k: number): ReactElement {
  return (
    <span className="animate-zero-in flex items-center justify-center w-full h-full border border-dashed border-[#b04a55] shadow-[0_0_10px_rgba(176,74,85,0.28)] rounded-[0.12em] leading-none" style={zeroDelay(q, k)}><span className="mx-zero-text">0</span></span>
  );
}
// (phone) the browser draws no font smaller than its minimum (18px for Julian), so a long column (Pro, decimals) can't
// shrink its font any more: then the whole of it is zoomed down until it fits the width there is (`dep`: measured again
// when it changes — the question)
export const Fit = ({ children, className = '', dep }: { children: ReactNode; className?: string; dep: unknown }) => {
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
export const Column = ({ q, cols, answer, carry, pad = '0rem', dense = false, ghost, band, roomy = false, bandFromCarry = false, bandFrom, hiDelay = '1.1s' }: { q: Question; cols: number; answer?: ReactElement; carry?: ReactElement; pad?: string; dense?: boolean; ghost?: (k: number) => ReactElement; band?: number; roomy?: boolean; bandFromCarry?: boolean; bandFrom?: number; hiDelay?: string }) => (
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
export const Mul2Column = ({ q, cols, dense = false, pad = '0rem', p1, p2, sum }: { q: Question; cols: number; dense?: boolean; pad?: string; p1: ReactElement; p2: ReactElement; sum: ReactElement }) => (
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
export const DivLine = ({ q, answer, pad = '0rem' }: { q: Question; answer: ReactNode; pad?: string }) => {
  const n = String(q.a).length + String(q.b).length + String(Math.floor(q.a / q.b)).length + (q.dm ? 5 : 4);
  return (
    <div className="flex flex-wrap items-center gap-x-[0.3em] gap-y-2 font-mono font-black leading-none text-[#cbe1e7] tabular-nums"
      style={{ fontSize: `min(2rem, calc((100cqw - 1rem - ${pad}) / ${(n * 0.95).toFixed(2)}))`, '--sq': '1.05em' } as unknown as CSSProperties}>
      <span className="font-sans">{q.a}</span>
      <span className="text-cyan-400">÷</span>
      <span className="font-sans">{q.b}</span>
      <span className="text-cyan-400">=</span>
      {answer}
    </div>
  );
};
// (it. 1241) a custom test's question on one line: 7 + 5 = ?, or with one of its numbers missing, 7 + ? = 12. `answer`: what stands in the empty place
export const FindLine = ({ q, answer, pad = '0rem' }: { q: Question; answer: ReactNode; pad?: string }) => {
  // (it. 1252) a fraction with its top missing: the place is over the line
  if (q.op === 'frac' && q.fr) { const [rn, rd] = sumFr(q), top = (who: Question['find'], v: number, d: number) => (d === 1 ? <span className="font-sans">{q.find === who ? answer : v}</span> : <Frac n={q.find === who ? answer : v} d={d} />); return (<><FracBars q={q} />
    <div className="flex items-center gap-x-[0.35em] font-black leading-none text-[#cbe1e7] tabular-nums" style={{ fontSize: `min(2.2rem, calc((100cqw - 1rem - ${pad}) / 8.5))` }}>{top('a', q.a, q.fr[1])}<span className="text-cyan-400">{signOf(q)}</span>{top('b', q.b, q.fr[3])}<span className="text-cyan-400">=</span>{top('sum', rn, rd)}</div></>); }
  // (it. 1254) two decimals, and under them the same with whole numbers, if it is there to think from
  if (q.dl) { const { sign } = lineOf(q), [x, y, r] = [q.a, q.b, resultOf({ ...q, find: 'sum' })].map(dec4), n = `${x}${y}${r}`.length + 4.6, at = (who: Question['find'], v: string) => (q.find === who ? answer : <span>{v}</span>); return (<>
    <div className="flex items-center gap-x-[0.34em] font-sans font-black leading-none text-[#cbe1e7] tabular-nums whitespace-nowrap" style={{ fontSize: `min(3rem, calc((100cqw - 1rem - ${pad}) / ${(n * 0.66).toFixed(2)}))` }}>{at('a', x)}<span className="text-cyan-400">{sign}</span>{at('b', y)}<span className="text-cyan-400">=</span>{at('sum', r)}</div>
    {q.hint && <p className="mt-[0.7rem] text-[1.05rem] font-bold text-zinc-400">Think: <b className="text-[#e9c46a]">{q.hint}</b></p>}</>); }
  const { sign, r: sum } = lineOf(q), n = `${q.a}${q.b}${sum}`.length + 4.4, at = (who: Question['find'], v: number | string) => (q.find === who ? answer : <span>{v}</span>);
  // (it. 1256) numbers below zero, the second one in parentheses; under them how to think of it
  if (q.ng) return (<>
    <div className="flex items-center gap-x-[0.34em] font-sans font-black leading-none text-[#cbe1e7] tabular-nums whitespace-nowrap" style={{ fontSize: `min(3rem, calc((100cqw - 1rem - ${pad}) / ${((n + 3.4) * 0.66).toFixed(2)}))` }}>{at('a', below(q.a))}<span className="text-cyan-400">{sign}</span>{at('b', behind(q.b))}<span className="text-cyan-400">=</span>{at('sum', below(sum))}</div>
    {q.hint && <p className="mt-[0.7rem] text-[1.05rem] font-bold text-zinc-400">Think: <b className="text-[#e9c46a]">{q.hint}</b></p>}</>);
  return (
    <div className="flex items-center gap-x-[0.34em] font-sans font-black leading-none text-[#cbe1e7] tabular-nums whitespace-nowrap" style={{ fontSize: `min(3rem, calc((100cqw - 1rem - ${pad}) / ${(n * 0.66).toFixed(2)}))` }}>
      {at('a', q.a)}<span className="text-cyan-400">{sign}</span>{at('b', q.b)}<span className="text-cyan-400">=</span>{at('sum', sum)}
    </div>
  );
};
/** (it. 1252) two fractions as two bars, cut into the same parts; the one whose top is asked is empty */
const FracBars = ({ q }: { q: Question }): ReactElement | null => {
  if (!q.bars || !q.fr) return null; const [a, d, b, e] = q.fr, blue = '#3f8fb5', warm = '#b9763a', edge = 'border-[#5b6676]';
  // (it. 1254, times: a square cut both ways; where the two meet is the answer. A whole number, or more than a whole, has none)
  if (q.fop === 'mul') return q.find !== 'a' && q.find !== 'b' && d > 1 && e > 1 && a <= d && b <= e ? <div className={`mb-[0.9rem] grid h-[9.5rem] w-[9.5rem] overflow-hidden rounded-[0.35rem] border-[1.5px] ${edge}`} style={{ gridTemplateColumns: `repeat(${d}, 1fr)`, gridTemplateRows: `repeat(${e}, 1fr)` }} aria-hidden="true">{Array.from({ length: d * e }, (_, i) => { const x = i % d < a, y = Math.floor(i / d) < b; return <i key={i} className={`border-[0.5px] ${edge}`} style={{ background: x && y ? '#5fb98a' : x ? '#28566c' : y ? '#6b4a2b' : '#12171f' }} />; })}</div> : null;
  return <div className="mb-[0.9rem] grid w-[min(20rem,calc(100cqw-1rem))] gap-[0.45rem]" aria-hidden="true">{([['a', a, blue, d], ['b', b, warm, e]] as const).map(([k, n, c, m]) => { const wholes = Math.max(1, Math.ceil(n / m)); return (
    <div key={k} className="flex gap-[0.3rem]">{Array.from({ length: q.find === k ? 1 : wholes }, (_, w) => <div key={w} className={`relative flex h-[1.5rem] flex-1 overflow-hidden rounded-[0.3rem] border-[1.5px] ${edge}`}>{Array.from({ length: m }, (_, i) => <i key={i} className={`flex-1 ${i ? `border-l-[1.5px] ${edge}` : ''}`} style={{ background: q.find !== k && w * m + i < n ? c : '#12171f' }} />)}{q.find === k && <b className="absolute inset-0 grid place-items-center text-[1rem] font-black text-zinc-300">?</b>}</div>)}</div>); })}</div>;
};
/** (it. 1252) the question in a row of words, its fractions with a lying line, also one whose top is missing */
export const askNode = (q: Question, ask = true): ReactNode => { if (q.op !== 'frac' || !q.fr || !q.find) return fracNodes(ask ? askText(q) : exprText(q)); const f = (n: string | number, d: number) => (d === 1 ? n : <InlineFrac n={String(n)} d={String(d)} />), r = sumFr(q); return <>{f(q.find === 'a' ? '?' : q.a, q.fr[1])} {signOf(q)} {f(q.find === 'b' ? '?' : q.b, q.fr[3])} = {f(r[0], r[1])}</>; };
// (it. 1252) a division the long way, as it is written at school: 7 in front, 84 under the line, the answer over it, each digit over its own. `top`: the answer's digit k, `rest`: what is left over
export const LongDiv = ({ q, top, rest, pad = '0rem' }: { q: Question; top: (k: number) => ReactNode; rest?: ReactNode; pad?: string }) => {
  const a = [...String(q.a)], w = String(Math.floor(q.a / q.b)).length, n = a.length * 1.17 + String(q.b).length * 0.6 + 3.6;
  return (
    <div className="inline-grid items-center justify-items-center font-sans font-black leading-none text-[#cbe1e7] tabular-nums" style={{ gridTemplateColumns: `auto 0.5em repeat(${a.length}, 1.17em) auto`, rowGap: '0.16em', fontSize: `min(2.2rem, calc((100cqw - 1rem - ${pad}) / ${n.toFixed(2)}))`, '--sq': '1.05em' } as unknown as CSSProperties}>
      {Array.from({ length: w }, (_, k) => <span key={k} className="grid h-[1.1em] place-items-center" style={{ gridRow: 1, gridColumn: 3 + a.length - w + k }}>{top(k)}</span>)}
      <span className="flex items-center" style={{ gridRow: 1, gridColumn: 3 + a.length }}>{rest}</span>
      <span style={{ gridRow: 2, gridColumn: 1 }}>{q.b}</span>
      <svg aria-hidden="true" viewBox="0 0 10 26" preserveAspectRatio="none" className="h-[1.3em] w-full self-stretch" style={{ gridRow: 2, gridColumn: 2, fill: 'none', stroke: '#22d3ee', strokeWidth: 1.7 }}><path d="M2.500 25.500C7 20 8 8 4 .85H10" /></svg>
      {a.map((d, k) => <span key={k} className="grid h-[1.3em] w-full place-items-center border-t-[0.085em] border-cyan-400" style={{ gridRow: 2, gridColumn: 3 + k }}>{d}</span>)}
    </div>
  );
};
/** the answer over the line, as it is printed: its digits, what is left over */
export const LongDone = ({ q, text, color }: { q: Question; text: string; color?: string }) => { const [w, r] = text.split(' r '), n = String(Math.floor(q.a / q.b)).length, at = w.padStart(n, ' '); return <LongDiv q={q} top={k => <span style={{ color }}>{(k ? '' : at.slice(0, at.length - n + 1).trim()) || at[at.length - n + k]}</span>} rest={r ? <span className="ml-[0.2em]"><span className="text-[0.75em] text-[#ffb84d]">r</span> <span style={{ color }}>{r}</span></span> : undefined} />; };
// Fractions (it. 311, Julian): the two fractions stacked as at school (the top number, a bar, the bottom number), the
// sign between them, "=" and the answer: a box on top and a box under a bar
export const Frac = ({ n, d, className = '', style }: { n: ReactNode; d: ReactNode; className?: string; style?: CSSProperties }) => (
  <span className={`inline-flex flex-col items-center leading-none font-sans ${className}`} style={style}>
    <span className="px-[0.1em]">{n}</span>
    <span aria-hidden="true" className="self-stretch h-[0.08em] my-[0.12em] rounded-full bg-current" />
    <span className="px-[0.1em]">{d}</span>
  </span>
);
// (it. 313, + / −) each fraction with its sign, in round brackets as in Learning: (−2/3) + (+1/4)
export const Signed = ({ s, children }: { s: number; children: ReactNode }) => (
  <span className="inline-flex items-center gap-x-[0.08em]"><span className="font-sans font-normal text-[1.3em] text-zinc-400">(</span><span className={s < 0 ? 'text-[#ff6b6b]' : 'text-[#6be83f]'}>{s < 0 ? '−' : '+'}</span>{children}<span className="font-sans font-normal text-[1.3em] text-zinc-400">)</span></span>
);
// a fraction given as one number (its sign on the numerator): −5/6 → − then 5 over 6
export const SFrac = ({ v, className = '', style }: { v: number; className?: string; style?: CSSProperties }) => {
  const [n, d] = fracOf(v);
  return <span className={`inline-flex items-center gap-x-[0.1em] ${className}`} style={style}>{n < 0 && <span>−</span>}{d === 1 ? <span className="font-sans">{Math.abs(n)}</span> : <Frac n={Math.abs(n)} d={d} />}</span>;
};
export const FracLine = ({ q, answer, pad = '0rem' }: { q: Question; answer: ReactNode; pad?: string }) => {
  const [n1, d1, n2, d2] = q.fr ?? [0, 1, 0, 1];
  const one = (k: 0 | 1) => { const f = (k ? d2 : d1) === 1 ? <span className="font-sans">{k ? n2 : n1}</span> : <Frac n={k ? n2 : n1} d={k ? d2 : d1} />; return q.fs && q.sh ? (q.fs[k] > 0 ? f : k ? <span className="inline-flex items-center gap-x-[0.08em]"><span className="font-sans font-normal text-[1.3em] text-zinc-400">(</span><span className="text-[#ff8f8f]">−</span>{f}<span className="font-sans font-normal text-[1.3em] text-zinc-400">)</span></span> : <span className="inline-flex items-center gap-x-[0.08em]"><span className="text-[#ff8f8f]">−</span>{f}</span>) : q.fs ? <Signed s={q.fs[k]}>{f}</Signed> : f; };
  return (<><FracBars q={q} />
    <div className="flex items-center gap-x-[0.35em] font-black leading-none text-[#cbe1e7] tabular-nums"
      style={{ fontSize: `min(2rem, calc((100cqw - 1rem - ${pad}) / ${q.fs ? 11 : 8}))` }}>
      {one(0)}
      <span className="text-cyan-400">{signOf(q)}</span>
      {one(1)}
      <span className="text-cyan-400">=</span>
      {answer}
    </div>
  </>
  );
};
export const DIV_BOX = 'block w-full h-full p-0 bg-zinc-950 border border-zinc-600 focus:border-amber-400 outline-none rounded-[0.12em] text-center [font-family:inherit] font-black leading-none text-amber-200 caret-transparent';

// (Julian, it. 222) when the band moves on to another column: first the old column's digits turn back to their colour
// (1.2s), a 200ms pause, THEN the band slides (1.4s), and 200ms after it arrives (it. 223) the new digits light up — so nothing
// moves while digits are still red. A step that moves the band lasts MOVE_EXTRA longer
export const BAND_WAIT = 1.4; // s: the old digits back (1.2) + 0.2

// (it. 494, refactor) the dialogs are in ./ui/dialogs.tsx
export { TestDialog, LeaveTestDialog, ResumeTestDialog, ProbResumeDialog, LeaveLessonDialog } from './ui/dialogs';
