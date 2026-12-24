"use client";

import { KeyWords } from '../ui/KeyIcon';
import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { formatElapsed } from '../math/SevenSeg';
import { carriesOf, carryRight, carryText, decOf, answerRight, answerText, groupLabel, isMul2, isRight, markBoxes, partialsOf, resultOf } from './model/additionModel';
import { ResultChart } from './ResultChart';
import { TestPdfButton, type TestRun } from './pdf/TestPdf';
import { LEVELS, exprText, type Op } from './model/additionModel';

// (it. 948) the column test's results for the PDF: each question as a line, the answer given and the right one
const OP_LABEL: Record<Op, string> = { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division', frac: 'Fractions' };
const columnRun = (t: AdditionTest): TestRun => {
  const L = LEVELS.find(x => x.id === t.level) ?? LEVELS[0];
  const line = (s: string) => <b style={{ fontSize: '1.15em', color: '#fff' }}>{s.replace(' : ', ' ÷ ')} = ?</b>;
  return {
    op: OP_LABEL[t.op], level: { label: L.label, color: L.color }, total: t.questions.length, ms: t.elapsed, at: Date.now(), stopped: t.answered < t.questions.length, timeUp: t.timeUp,
    hist: t.history.filter(h => h.level === t.level).map(h => ({ at: h.at, score: h.score, total: h.total, ms: h.ms })),
    rows: t.questions.map((q, i) => {
      const g = t.answers[i], ok = isRight(q, g, t.carries[i]), res = answerRight(q, g);
      return { ask: line(exprText(q)), given: g === null || g === undefined ? null : answerText(q, g), right: answerText(q, resultOf(q)), ok,
        why: <>{exprText(q).replace(' : ', ' ÷ ')} = <b style={{ color: '#86efac' }}>{answerText(q, resultOf(q))}</b>{res && !ok ? <>. The result was right, but the {q.op === 'sub' ? 'borrows' : isMul2(q) ? 'partial rows' : 'carries'} were not: {carryText(q, t.carries[i])}.</> : '.'}</> };
    }),
  };
};
import { type AdditionTest } from './useAdditionTest';
import { ANS, CarryRow, Column, DivLine, Fit, FracLine, Mul2Column, NEW_TEST, NavButton, Num, RETAKE, RIGHT, SFrac, Steady, WRONG, colsFor, markColor, numFont, widestOperand, zeroShown } from './testUi';
// the question squares' rows: as few as fit `per` a row, the squares shared out evenly (the first rows one more when it
// doesn't divide: 18 by 5 a row → 5 5 4 4)
export const qRows = (n: number, per: number): [number, number][] => {
  const rows = Math.max(1, Math.ceil(n / per)), base = Math.floor(n / rows), extra = n % rows;
  const out: [number, number][] = [];
  for (let r = 0, at = 0; r < rows; r++) { const len = base + (r < extra ? 1 : 0); out.push([at, at + len]); at += len; }
  return out;
};
export function Done({ t }: { t: AdditionTest }): ReactElement {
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
              <NavButton dir="prev" onClick={t.prev} disabled={!t.canPrev} />
              <Steady widest={[...new Set(t.questions.map(x => groupLabel(x)))].map(g => <><span className="max-sm:hidden">Question </span><span className="sm:hidden">Q</span>{'8'.repeat(String(t.questions.length).length)} · {g}</>)}>
                <span className="max-sm:hidden">Question </span><span className="sm:hidden">Q</span>{t.review + 1} · {groupLabel(q)}
              </Steady>
              <NavButton dir="next" onClick={t.next} disabled={!t.canNext} />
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
      <div className="flex flex-wrap gap-(--k-gap) mb-2.5">
        <button type="button" className={RETAKE} onClick={t.retake}><KeyWords n="again" t="Retake" /></button>
        {/* (Julian) both go back to the setup: Retake with the same additions, New test with everything free (the level too) */}
        <button type="button" className={NEW_TEST} onClick={t.newTest}><KeyWords n="dice" t="New test" /></button>
        {/* (it. 948, Julian) the results as a PDF — a finished test, or one ended early with Finish test; not an empty one */}
        {t.answered > 0 && <TestPdfButton run={() => columnRun(t)} opLabel={OP_LABEL[t.op] ?? 'Test'} />}
      </div>
      {/* (Julian) the result as a 3D ring: correct and wrong answers, the score in the middle */}
      <ResultChart score={t.score} total={t.questions.length} />
    </div>
  );
}
