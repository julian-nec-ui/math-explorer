"use client";

import { KeyWords } from '../ui/KeyIcon';
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { RunClock } from './reel/timeBits';
import { TimerBubble } from './TimerBubble';
import { answerRight, carryBoxes, carryExpectedText, carryText, decOf, isRight, resultOf, dropsCarry, answerText, askText, exprText, fracOf, groupLabel, isMul2, levelOf, markBoxes, mul2Widths, showOperand, type Question } from './model/additionModel';
import { type AdditionTest } from './useAdditionTest';
import { AnswerRow, CHECK, CarryRow, ChoicePill, Column, DivLine, FindLine, Fit, Frac, FracLine, LABEL, LongDiv, LongDone, askNode, Mul2Column, NEXT, NavButton, Num, SFrac, Steady, colsFor, gapsOf, numFont, opWord, signOf, widestOperand, zeroShown } from './testUi';
// (it. 494, refactor) UnansweredDialog: ./ui/dialogs.tsx
import { fracNodes } from '../math/inlineFrac';
import { StopTest } from './StopTest';
import { UnansweredDialog } from './ui/dialogs';
import { runningBoxes } from './runningBoxes';
export { UnansweredDialog };

/** « 47 + 8 = 55 », or what it is and what was written */
function DrillSaid({ q, v, carry }: { q: Question; v: number; carry: string[] }): ReactElement {
  const ok = isRight(q, v, carry), res = answerRight(q, v), whole = fracNodes(q.find ? askText(q).replace('?', String(resultOf(q))) : `${exprText(q)} = ${answerText(q, resultOf(q))}`);
  return <span className="animate-text-in text-[1.05rem] font-bold text-zinc-200"><b style={{ color: ok ? '#4ccf8a' : '#f2819f' }}>{ok ? '✓ Right.' : '✗ Not yet.'}</b> {whole}{ok ? '' : res ? `. The ${q.op === 'sub' ? 'borrow' : 'carry'} is ${carryExpectedText(q)}, not ${carryText(q, carry)}.` : <>, not {fracNodes(answerText(q, v))}.</>}</span>;
}
export function Running({ t }: { t: AdditionTest }): ReactElement {
  const q = t.questions[t.index];
  // (it. 895) the time shown: the time left counted in whole seconds up, or the time since the start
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
  // (it. 1241) a custom test's question on one line: its answer in one box, wherever the empty place is
  const isLine = !!q?.find && !q.choice, [ln, setLn] = useState(''), lnRef = useRef<HTMLInputElement>(null);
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
  const nCells = q && !q.choice && !q.find ? (mul2 ? mw.sum : columns + (q.carry && q.op !== 'sub' ? 1 : 0)) : 0;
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
  const answerValue = q?.choice ? value : isLine ? (q?.dl ? (/\d/.test(ln) ? String(Math.round(Number(ln) * 1e6) / 100) : '') : q?.ng ? (/\d/.test(ln) ? String(Number(ln.replace('−', '-')) || 0) : '') : noLead(ln)) : q?.op === 'div' ? divValue() : q?.op === 'frac' ? (fn && !fd && !fneg && q && q.fr && resultOf(q) === Number(fn) * 1000 + 1 ? resultOf(q).toString() /* (it. 1254: 6 × 2/3 = 4 needs no bottom) */ : fn && fd && Number(fd) > 0 && Number(fn) > 0 ? String((fneg ? -1 : 1) * (Number(fn) * 1000 + Number(fd))) : '') : noLead(cellsRaw);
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
  const keepKeyboard = () => { const a = document.activeElement; if (a instanceof HTMLInputElement && form.current?.contains(a)) (lnRef.current ?? cellRefs.current[0])?.focus({ preventScroll: true }); };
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
    setValue(g); setLn(g && (q?.dl || q?.ng) ? answerText(q, Number(g)) : g);
    setCells(Array.from({ length: nCells }, (_, k) => g[g.length - 1 - k] ?? ''));
  }, [t.index, given, nCells, q]);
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
  const choiceDigits = Math.max(1, ...t.questions.flatMap(x => (x.choice ?? []).map(v => (x.op === 'frac' ? 2 : answerText(x, v, dense).length))));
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
    if (!t.questions[t.index]?.choice) (lnRef.current ?? f0 ?? d0 ?? p0 ?? zero ?? first)?.focus({ preventScroll: true });
    // (multiple choice: the picked answer, else the first, gets the keyboard)
    const ch = t.questions[t.index]?.choice;
    if (ch) choiceRefs.current[Math.max(0, ch.indexOf(t.answers[t.index] ?? NaN))]?.focus({ preventScroll: true });
    const show = () => form.current?.scrollIntoView({ block: 'nearest' });
    const id = window.setTimeout(show, 350);
    // (and again when the keyboard opens or closes: the page changes height)
    window.addEventListener('resize', show);
    return () => { window.clearTimeout(id); window.removeEventListener('resize', show); };
  }, [t.index]); // eslint-disable-line react-hooks/exhaustive-deps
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
  const anyWritten = q.choice ? value !== '' : isLine ? /\d/.test(ln) : isFrac ? fn !== '' || fd !== '' || fneg : isDiv ? dq.some(Boolean) || dd.some(Boolean) || drm !== '' : cells.some(Boolean) || work.some(Boolean);
  const { send, fracBox, divBoxes, longBoxes, rowBox, cellBox, zeroBox, carryBox } = runningBoxes({ anyWritten, changed, drop, commitAfter, drops, carry, boxes, cellsRaw, columns, cells, dropT, setDrop, answerValue, isFrac, setMissing, fRefs, fn, isDiv, dq, dRefs, divW, dd, writable, focusCell, commit, cellRefs, q, setFocusK, setCells, carryInputs, landed, missing, focusK, zeroRefs, zs, setFocusZ, setZeros, gaps, t, focusZ, fd, setFocusP, setFd, setFn, focusP, drm, setDq, setDd, setDrm, pRefs, pRows, setPRows, mw, setFocusC, setCarry, setLanded, afterCarry, focusC, dropEl });
  return (
    // (Julian, phone) compact, so that everything fits above the keyboard: smaller gaps; the clocks on their own lines
    // (Julian) Start test: it comes in as Show me how does — from both sides, meeting in the middle (1s)
    <div className="animate-demo-in @container flex flex-col gap-2 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {/* (Julian) back and forth through the questions, to change an answer until Finish */}
          {/* (Julian) the question bigger (then 5% smaller again: 0.9975rem), 3px more between it and the «» (gap 0.5rem + 3px); the group 20% bigger (it showed at the 18px minimum font: 18 × 1.2) */}
          <div className="flex items-center gap-(--k-gap)">
            <NavButton dir="prev" onClick={t.prev} disabled={!t.canPrev} />
            <span className="text-[0.9975rem] font-black text-zinc-100 whitespace-nowrap"><Steady widest={[`Question ${'8'.repeat(String(t.questions.length).length)} / ${t.questions.length}`]}>Question {t.index + 1} / {t.questions.length}</Steady></span>
            <NavButton dir="next" onClick={t.next} disabled={!t.canNext} />
          </div>
          <span className="text-[0.98rem] text-amber-300 whitespace-nowrap">{groupLabel(q)}{q.pts ? ` · ${q.pts} point${q.pts > 1 ? 's' : ''}` : ''}</span>
        </div>
      </div>
      {/* (phone) the frame covers the controls while the test runs, so the elapsed time is shown here (Julian: it must
          stay in view), and under it the time left when there is a timer; each on its own line, the digits a little smaller */}
      {/* (it. 1075) on every screen now: the frame has the whole width, there is no column beside it */}
      {/* (Julian) one time only: with a timer the time left, without one the time from 0 (from md up it is in the controls) */}
      {/* (it. 1247) a practice has no clock: in its place, how the last answer was, in sight on every screen */}
      {t.drill ? <div className="flex items-center min-h-[1.9rem]" aria-live="polite">{last ? <DrillSaid key={last.n} q={last.q} v={last.value} carry={last.carry} /> : <span className="text-[1.05rem] font-bold text-zinc-400">No clock. Take your time.</span>}</div> : <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between md:justify-start gap-(--k-label)">
          <span className={`${LABEL} whitespace-nowrap`}>{t.each !== null ? 'This question' : t.remaining !== null ? 'Time left' : 'Time elapsed'}</span>
          <div className="relative"><RunClock ms={t.each !== null ? t.qLeft : t.remaining ?? t.elapsed} limit={t.each ?? (t.remaining !== null ? t.limit : null)} color={levelOf(t.level)?.color ?? '#4ade80'} /><TimerBubble sec={t.bubble} onClose={t.closeBubble} small align="end" /></div>
        </div>
      </div>}
      <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true">
        <div className="h-full bg-amber-500 transition-[width] duration-300" style={{ width: `${((t.oneWay ? t.index : t.answered) / t.questions.length) * 100}%` }} />
      </div>
      {/* (from md up) every question: answered (amber) or not, the current one ringed; a click opens it */}
      <div className="max-md:hidden flex flex-wrap gap-1.5" role="list" aria-label="Questions">
        {t.questions.map((_, i) => (
          <button key={i} type="button" role="listitem" disabled={t.oneWay} onClick={() => t.goTo(i)} aria-current={i === t.index || undefined}
            className={`w-8 h-8 rounded-md text-[0.8625rem] font-black not-disabled:cursor-pointer border ${t.lost.includes(i) ? 'border-zinc-700 bg-zinc-900 text-zinc-600 line-through' : t.drill && t.answers[i] !== null ? (isRight(t.questions[i], t.answers[i], t.carries[i]) ? 'border-emerald-600 bg-emerald-500/15 text-emerald-300' : 'border-[#8f0339] bg-[#c80453] text-white') : t.answers[i] !== null ? 'border-amber-600 bg-amber-500/15 text-amber-300' : 'border-zinc-700 bg-zinc-900 text-zinc-500'} ${i === t.index ? 'ring-2 ring-amber-400' : ''}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <form ref={form} className="flex flex-wrap items-end gap-x-3 sm:gap-x-4 gap-y-2 sm:gap-y-3" onSubmit={e => { e.preventDefault(); send(); }}>
        {q.choice ? (<>
          {q.find ? <div className="basis-full"><FindLine q={q} answer={<span className={`inline-flex min-w-[1.3em] justify-center rounded-[0.16em] border border-dashed border-zinc-600 px-[0.14em] transition-colors ${value ? 'text-cyan-200' : 'text-zinc-600'}`}>{value ? answerText(q, Number(value)) : '?'}</span>} /></div> : q.op === 'frac' ? <div className="basis-full"><FracLine q={q} answer={value ? <SFrac v={Number(value)} className="text-cyan-200" /> : <span className="font-sans text-zinc-600">?</span>} /></div> : q.op === 'div' && q.long ? <div className="basis-full">{value ? <LongDone q={q} text={answerText(q, Number(value))} color="#a5f3fc" /> : <LongDiv q={q} top={k => (k === String(Math.floor(q.a / q.b)).length - 1 ? <span className="text-zinc-600">?</span> : null)} />}</div> : q.op === 'div' ? <div className="basis-full"><DivLine q={q} answer={<span className={`font-sans transition-colors ${value ? 'text-cyan-200' : 'text-zinc-600'}`}>{value ? answerText(q, Number(value)) : '?'}</span>} /></div> :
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
              <ChoicePill key={i} font={numFont(q)} value={q.op === 'frac' && !q.find ? <SFrac v={v} className="text-[0.84em]" /> : answerText(q, v, dense)} checked={value === String(v)} onSelect={() => setValue(String(v))}
                focusable={value === '' ? i === 0 : value === String(v)} pillRef={el => { choiceRefs.current[i] = el; }} digits={choiceDigits} />
            ))}
          </div>
          </Fit>
          <span className="basis-full h-0" aria-hidden="true" />
        </>) : (
        // (Fit: on a phone a long one — Pro with decimals — zooms down rather than run off the edge, "Carry" with it)
        isLine ? <Fit dep={t.index}><FindLine q={q} pad="1rem" answer={<span className="inline-flex items-center gap-x-[0.14em]">{/* (it. 1256) the sign of the answer: a phone’s digits have no minus */}{q.ng && <button type="button" aria-label={ln.startsWith('−') ? 'The answer is below zero: make it positive' : 'The answer is positive: make it below zero'} aria-pressed={ln.startsWith('−')} onClick={() => { setLn(v => (v.startsWith('−') ? v.slice(1) : `−${v}`)); lnRef.current?.focus({ preventScroll: true }); }} className={`flex items-center justify-center w-[1.15em] h-[1.15em] rounded-full border-2 font-sans text-[0.7em] leading-none cursor-pointer transition-colors ${ln.startsWith('−') ? 'border-[#ff6b6b] text-[#ff6b6b] bg-[#ff6b6b]/10' : 'border-[#6be83f] text-[#6be83f] bg-[#6be83f]/10'}`}>{ln.startsWith('−') ? '−' : '+'}</button>}<input ref={lnRef} value={q.ng ? ln.replace('−', '') : ln} inputMode={q.dl ? 'decimal' : 'numeric'} enterKeyHint="go" autoComplete="off" maxLength={q.dl ? 8 : q.ng ? 6 : 5} aria-label={`${askText(q)} The number that is missing`} onChange={e => setLn(q.dl ? e.target.value.replace(/,/g, '.').replace(/[^\d.]/g, '').replace(/^\./, '0.').replace(/(\..*)\./g, '$1').slice(0, 8) : q.ng ? `${/[-−]/.test(e.target.value) !== ln.startsWith('−') ? '−' : ''}${e.target.value.replace(/\D/g, '').slice(0, 5)}` : e.target.value.replace(/\D/g, '').slice(0, 5))} onFocus={e => e.currentTarget.select()} className={`h-[1.3em] ${q.dl ? 'w-[3.1em]' : q.find === 'sum' && resultOf(q) > 9999 ? 'w-[3.7em]' : q.find === 'sum' && resultOf(q) > 999 ? 'w-[3.1em]' : 'w-[2.5em]'} rounded-[0.16em] border border-zinc-600 bg-zinc-950 p-0 text-center font-black leading-none text-amber-200 outline-none [font-family:inherit] focus:border-amber-400`} /></span>} /></Fit>
        : isFrac ? <Fit dep={t.index}><FracLine q={q} pad="1rem" answer={<span className="inline-flex items-center gap-x-[0.15em]">
          {q.fs && (
            // (the answer's sign: + or −, a tap changes it)
            <button type="button" aria-label={fneg ? 'The answer is negative — make it positive' : 'The answer is positive — make it negative'} aria-pressed={fneg} onClick={() => setFneg(x => !x)}
              className={`flex items-center justify-center w-[1.15em] h-[1.15em] rounded-full border-2 font-sans text-[0.8em] leading-none cursor-pointer transition-colors ${fneg ? 'border-[#ff6b6b] text-[#ff6b6b] bg-[#ff6b6b]/10' : 'border-[#6be83f] text-[#6be83f] bg-[#6be83f]/10'}`}>{fneg ? '−' : '+'}</button>
          )}
          <Frac n={fracBox(0)} d={fracBox(1)} />
        </span>} /></Fit>
        : isDiv && q.long ? <Fit dep={t.index}><LongDiv q={q} pad="1rem" {...longBoxes} /></Fit>
        : isDiv ? <Fit dep={t.index}><DivLine q={q} pad="1rem" answer={divBoxes()} /></Fit>
        : mul2 ? <Fit dep={t.index}><Mul2Column q={q} cols={colsFor(t.questions, q)} pad="1.6rem" dense={dense} p1={<AnswerRow n={mw.p1} cell={k => rowBox(0, k)} />} p2={<AnswerRow n={mw.p2} cell={k => rowBox(1, k)} />} sum={<AnswerRow n={nCells} cell={cellBox} />} /></Fit>
        : <Fit dep={t.index}><Column q={q} cols={colsFor(t.questions, q)} pad="1.6rem" dense={dense} ghost={zeroBox} carry={<CarryRow n={boxes} box={carryBox} labelRight dec={decOf(q)} sub={q.op === 'sub'} />} answer={<AnswerRow n={nCells} cell={cellBox} dec={decOf(q)} />} /></Fit>)}
        {/* (Julian) "Finish test": on a phone the keys are a little tighter (less padding, no letter spacing, 4px apart) so they fit on one line */}
        <div className="flex flex-wrap items-center gap-(--k-gap)">
          <button ref={checkBtn} type="submit" className={CHECK} disabled={!anyWritten || !changed}><KeyWords n="check" t="Check" /></button>
          {/* (Julian) the test ends only here (or when the time is up) */}
          {/* (Julian) "Finish test" */}
          <button type="button" className={NEXT} onClick={() => (!t.drill && t.answered + t.lost.length < t.questions.length ? setAsk(true) : t.finishNow())}><KeyWords n="flag" t={t.drill ? 'Finish' : 'Finish test'} /></button>
        </div>
      </form>
      {/* (Julian) every question answered: said in big letters (then 30% smaller), in the cyan of the +, under the rest — the answers can still
          be changed until Finish */}
      {t.answered === t.questions.length && (
        <div className="font-black uppercase tracking-[0.12em] text-cyan-400 text-[0.91rem] sm:text-[1.12rem] leading-none" role="status">Questions completed</div>
      )}
      {ask && (
        <UnansweredDialog total={t.questions.length} missing={t.answers.flatMap((a, i) => (a === null && !t.lost.includes(i) ? [i] : []))}
          onClose={() => setAsk(false)} onGo={i => { setAsk(false); t.goTo(i); }} onFinish={() => { setAsk(false); t.finishNow(); }} />
      )}
      {/* (it. 1158, Julian) Stop test up by the page's switch, as on every other subject, in the place of Cancel test: with an answer given the
          results, with none back to the levels */}
      <StopTest covers onStop={() => (t.answered > 0 ? t.finishNow() : t.cancel())} />
      <div className="min-h-6 text-sm" aria-live="polite">
        {/* (only kept: whether it is right is told at Finish, the answer can still be changed) */}
        {last && !t.drill && <span className="font-bold text-zinc-300">Saved: {last.n}. {last.q.op === 'frac' ? askNode(last.q, false) : last.q.find ? askText(last.q).replace(' = ?', '') : <>{showOperand(last.q, 'a', dense)} {signOf(last.q)} {showOperand(last.q, 'b', dense)}</>}{last.q.find === 'a' || last.q.find === 'b' ? ': ' : ' = '}<span className="text-amber-200">{fracNodes(answerText(last.q, last.value, dense))}</span>{carryBoxes(last.q) > 0 && <> · {isMul2(last.q) ? 'rows' : last.q.op === 'sub' ? 'borrow' : 'carry'} <span className="text-amber-200">{carryText(last.q, last.carry)}</span></>}</span>}
      </div>
    </div>
  );
}
