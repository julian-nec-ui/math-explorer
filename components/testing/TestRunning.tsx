"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import { carryBoxes, carryText, decOf, dropsCarry, answerText, exprText, fracOf, groupLabel, isMul2, markBoxes, mul2Widths, showOperand, type Question } from './additionModel';
import { type AdditionTest } from './useAdditionTest';
import { AnswerRow, CANCEL, CARRY, CarryRow, ChoicePill, Column, DIV_BOX, DivLine, Fit, Frac, FracLine, LABEL, Mul2Column, NavButton, Num, PRIMARY, SFrac, START_TEST, Steady, TIGHT, TestDialog, colsFor, gapsOf, markColor, numFont, oneFont, opWord, signOf, widestOperand, zeroDelay, zeroShown } from './testUi';
// Finish test with questions not answered yet (Julian): says so and lists them — a number opens that question; Finish
// anyway ends the test as it is (the unanswered ones count as wrong)
export function UnansweredDialog({ missing, total, onClose, onGo, onFinish }: { missing: number[]; total: number; onClose: () => void; onGo: (i: number) => void; onFinish: () => void }): ReactElement {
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
export function CancelDialog({ answered, total, onClose, onCancel }: { answered: number; total: number; onClose: () => void; onCancel: () => void }): ReactElement {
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

export function Running({ t }: { t: AdditionTest }): ReactElement {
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
