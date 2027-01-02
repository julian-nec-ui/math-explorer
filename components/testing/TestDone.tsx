"use client";

import type { ReactElement } from 'react';
import { formatElapsed } from '../math/SevenSeg';
import { type Question, carriesOf, carryExpectedText, carryRight, carryText, decOf, fopOf, answerRight, answerText, groupLabel, isMul2, isRight, lineOf, markBoxes, partialsOf, resultOf, dec4 } from './model/additionModel';
import { ResultChart } from './ResultChart';
import { DoneKeys, QSquares } from './DoneParts';
import { endingOf } from './testEnding';
import { fracNodes } from '../math/inlineFrac';
import { hasPractice } from './model/practice';
import { useGrade } from '../roadmap/grades';
import { KeyWords } from '../ui/KeyIcon';
import { TestPdfButton } from './pdf/TestPdf';
import { type TestRun } from './pdf/TestPages';
import { LEVELS, askText, levelOf, exprText, type Op } from './model/additionModel';

// (it. 948) the column test's results for the PDF: each question as a line, the answer given and the right one
const OP_LABEL: Record<Op, string> = { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division', frac: 'Fractions' };
const markWord = (q: Question): string => (q.op === 'sub' ? 'borrows' : isMul2(q) ? 'partial rows' : 'carries');
const PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions'];
// (it. 1116, Julian: "and why it was not right") where the answer given goes wrong: one or two digits — which ones; else by how much
const whyOff = (q: Question, given: string, right: string): string => {
  const g = given.replace(/,/g, ''), r = right.replace(/,/g, '');
  if (q.op === 'div') { const m = r.match(/^(\d+)(?: r (\d+))?$/); return m ? `Check: ${q.b} × ${m[1]}${m[2] ? ` + ${m[2]}` : ''} = ${q.a}.` : ''; }
  if (q.op === 'frac' && q.fr) {
    const [a, b, c, d] = q.fr, op = fopOf(q);
    if (op === 'mul') return 'Top times top, bottom times bottom, then simplify.';
    if (op === 'div') return q.fs ? 'Turn the second fraction over, then multiply.' : `Turn the second fraction over, then multiply: ${a}/${b} × ${d}/${c}.`;
    let m = Math.max(b, d); while (m % b || m % d) m++;
    if (b === d) return `The same denominator: only the numerators are ${op === 'sub' ? 'subtracted' : 'added'}.`;
    return q.fs ? `The same denominator first: ${m}.` : `The same denominator first, ${m}: ${(a * m) / b}/${m} ${op === 'sub' ? '−' : '+'} ${(c * m) / d}/${m}.`;
  }
  if (!/^\d+$/.test(g) || !/^\d+$/.test(r)) return '';
  const G = [...g].reverse(), R = [...r].reverse(), off = R.map((_, k) => k).filter(k => G[k] !== R[k]);
  if (g.length === r.length && off.length <= 2 && off.every(k => PLACE[k])) return `${off.map(k => `The ${PLACE[k]} digit is ${R[k]}, not ${G[k]}`).join('. ')}.`;
  const by = Number(g) - Number(r);
  return `Your answer is ${Math.abs(by).toLocaleString('en-US')} too ${by > 0 ? 'big' : 'small'}.`;
};
/** (it. 1254) a decimal that is not right: the point in the wrong place, or by how much */
const decOff = (g: number, r: number, right: string): string => {
  const off = [10, 100, 1000].find(p => g === r * p || g * p === r); if (off && r) return `The digits are right, the point is not: your answer is ${off} times too ${g > r ? 'big' : 'small'}.`;
  return `Your answer is ${dec4(Math.abs(g - r))} too ${g > r ? 'big' : 'small'}; it is ${right}.`;
};
/** (it. 1241) a custom test with points: made, out of how many */
const pointsMade = (t: AdditionTest): [number, number] | undefined => t.level === 'custom' && t.questions.some(x => (x.pts ?? 1) > 1) ? [t.questions.reduce((n, x, i) => n + (isRight(x, t.answers[i], t.carries[i]) ? x.pts ?? 1 : 0), 0), t.questions.reduce((n, x) => n + (x.pts ?? 1), 0)] : undefined;
const columnRun = (t: AdditionTest): TestRun => {
  const L = levelOf(t.level) ?? LEVELS[0], named = t.level === 'custom' && t.custom?.name ? `${L.label} · ${t.custom.name}` : L.label;
  const line = (q: Question) => <b style={{ fontSize: '1.15em', color: '#fff' }}>{q.op === 'frac' ? askNode(q) : askText(q).replace(' : ', ' ÷ ')}</b>;
  return {
    op: OP_LABEL[t.op], level: { label: t.drill ? `${named} · Practice` : named, color: L.color }, points: pointsMade(t), total: t.questions.length, ms: t.elapsed, at: (t.drill ? undefined : t.history[0]?.at) ?? Date.now(), ending: endingOf({ answered: t.answered, total: t.questions.length, timeUp: t.timeUp, limitMs: t.limit, lost: t.lost.length }),
    hist: t.drill ? [] : t.history.filter(h => h.level === t.level && (t.level !== 'custom' || h.name === t.custom?.name)).map(h => ({ at: h.at, score: h.score, total: h.total, ms: h.ms })),
    rows: t.questions.map((q, i) => {
      const g = t.answers[i], ok = isRight(q, g, t.carries[i]), res = answerRight(q, g);
      const none = g === null || g === undefined, right = answerText(q, resultOf(q));
      return { ask: line(q), given: none ? null : answerText(q, g), right, ok, ...(res && !ok ? { note: `The result is right, the ${markWord(q)} are not` } : {}),
        // (no answer: the right one beside it says it all)
        why: none ? undefined : q.find && q.op === 'frac' && q.fr ? <>{fracNodes(askText({ ...q, find: undefined }).replace('?', answerText({ ...q, find: undefined }, resultOf({ ...q, find: undefined } as Question))))}, so it is <b style={{ color: '#86efac' }}>{right}</b>.</> : q.dl ? <>{askText({ ...q, find: 'sum' }).replace('?', answerText(q, resultOf({ ...q, find: 'sum' })))}{q.find === 'sum' ? '. ' : <>, so it is <b style={{ color: '#86efac' }}>{right}</b>. </>}{decOff(g ?? 0, resultOf(q), right)}</> : q.ng ? <>{askText({ ...q, find: 'sum' }).replace('?', answerText(q, resultOf({ ...q, find: 'sum' })))}{q.find === 'sum' ? '.' : <>, so it is <b style={{ color: '#86efac' }}>{right}</b>.</>}{g !== null && g === -resultOf(q) ? ' Only the sign was wrong.' : ''}</> : q.find ? <>{q.a} {lineOf(q).sign} {q.b} = {lineOf(q).r}, so it is <b style={{ color: '#86efac' }}>{right}</b>.</> : <>{exprText(q).replace(' : ', ' ÷ ')} = <b style={{ color: '#86efac' }}>{right}</b>. {res && !ok ? <>The result is right, but the {markWord(q)} are not: you wrote {carryText(q, t.carries[i])}, they are <b style={{ color: '#86efac' }}>{carryExpectedText(q)}</b>.</> : whyOff(q, answerText(q, g), right)}</> };
    }),
  };
};
import { type AdditionTest } from './useAdditionTest';
import { ANS, CarryRow, Column, DivLine, LongDone, askNode, FindLine, Fit, FracLine, Mul2Column, NEXT, NavButton, Num, RIGHT, SFrac, Steady, WRONG, colsFor, markColor, numFont, widestOperand, zeroShown } from './testUi';
export function Done({ t }: { t: AdditionTest }): ReactElement {
  const q = t.questions[t.review];
  const dense = widestOperand(t.questions) >= 4;
  const ending = endingOf({ answered: t.answered, total: t.questions.length, timeUp: t.timeUp, limitMs: t.limit, lost: t.lost.length });
  const given = t.answers[t.review];
  const points = pointsMade(t);
  // (it. 1247, Julian) what was missed: the wrong ones, and the ones the time ran out on; not the ones left by stopping early
  const canPractise = hasPractice(t.op, useGrade()), missed = canPractise ? t.questions.flatMap((x, i) => { const g = t.answers[i], none = g === null || g === undefined; return isRight(x, g, t.carries[i]) || (none && !t.timeUp && !t.lost.includes(i)) ? [] : [i]; }) : [];
  const right = (i: number) => isRight(t.questions[i], t.answers[i], t.carries[i]);
  // (the result and the carries are judged each on its own line; the question is right only with both)
  const resultRight = q !== undefined && answerRight(q, given);
  // (no answer: the carries aren't right either — Julian)
  const cRight = q !== undefined && given !== null && given !== undefined && carryRight(q, t.carries[t.review]);
  const anyCarry = t.questions.some(x => markBoxes(x) > 0);
  const anyRows = t.questions.some(x => isMul2(x) && !x.choice);
  return (
    // (Julian) the result after Finish: in from both sides, meeting in the middle, as Start test and Show me how (1s)
    <div className="animate-demo-in @container flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-2xl font-black text-zinc-100">{t.drill ? 'Practice' : 'Score'} {t.score} / {t.questions.length}</span>
        {t.drill && t.score === t.questions.length && <span className="text-lg font-black" style={{ color: '#4ccf8a' }}>All of it is right now.</span>}
        {ending.kind !== 'done' && <span className="text-sm font-bold text-[#f2819f]">{ending.title}</span>}
        {points && <span className="text-lg font-black" style={{ color: levelOf('custom')!.color }}>{points[0]} of {points[1]} points</span>}
        <span className="text-xs text-zinc-400">{!t.drill && t.level === 'custom' && t.custom?.name ? `${t.custom.name} · ` : ''}in {formatElapsed(t.elapsed)}</span>
      </div>
      <QSquares marks={t.questions.map((_, i) => (right(i) ? 'ok' : t.answers[i] === null || t.answers[i] === undefined ? 'none' : 'bad'))} at={t.review} onPick={t.setReview} />
      {q && (
        <div className="flex flex-wrap items-end gap-6">
          {/* (Julian, write) "Correct" on the left of the right result, on its line; "Your answer" on the same line, on the right */}
          <Fit dep={t.review} className={q.choice || q.find || q.op === 'div' || q.op === 'frac' ? '' : 'pl-[4.4rem] sm:pl-[5.4rem]'}>
          {q.find ? <FindLine q={q} answer={<span style={{ color: RIGHT }}>{answerText(q, resultOf(q))}</span>} /> : q.op === 'div' && q.long ? <LongDone q={q} text={answerText(q, resultOf(q))} color={RIGHT} /> : q.op === 'frac' ? (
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
                <Num text={String(resultOf(q))} dense={dense} className="block shrink-0 whitespace-nowrap" style={{ color: RIGHT }} />
              </span>} />
          ) : (
          <Column q={q} cols={colsFor(t.questions, q)} pad={q.choice ? '0rem' : '5.4rem'} dense={dense} ghost={k => zeroShown(q, k)} answer={q.choice ? <Num text={String(resultOf(q))} dense={dense} dec={decOf(q)} className="block" style={{ color: RIGHT }} /> : (
            <span className="flex items-baseline justify-end">
              <span className="font-sans font-normal tracking-normal whitespace-nowrap text-zinc-300 text-[0.93rem] sm:text-[1.302rem] mr-[0.6rem]">Correct:</span>
              <Num text={String(resultOf(q))} dense={dense} dec={decOf(q)} className="block shrink-0 whitespace-nowrap" style={{ color: RIGHT }} />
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
                <span className="max-sm:hidden">Question </span><span className="sm:hidden">Q</span>{t.review + 1} · {groupLabel(q)}{q.pts ? ` · ${q.pts} p` : ''}
              </Steady>
              <NavButton dir="next" onClick={t.next} disabled={!t.canNext} />
            </span>
            {q.choice && (<>
            {/* (Julian) "Your answer" 20% smaller, the answer and its ✓ / ✗ 10% smaller (than 1.25rem / 1.75rem) */}
              <span className="whitespace-nowrap text-[0.93rem] sm:text-[1.302rem]">Your answer: <b className={ANS} style={{ color: resultRight ? RIGHT : WRONG }}>{given === null || given === undefined ? 'No answer' : fracNodes(answerText(q, given, dense))}</b>{given === null || given === undefined ? null : resultRight ? <b className={ANS} style={{ color: RIGHT }}> ✓</b> : <b className={ANS} style={{ color: WRONG }}> ✗</b>}</span>
            </>)}
            {/* multiple choice: the four answers again — the right one green, the one picked (if wrong) red */}
            {q.choice && (
              <span className="flex flex-wrap gap-1.5 sm:gap-2 pt-1" aria-label="The answers to pick from">
                {q.choice.map((v, i) => {
                  const ok = v === resultOf(q), picked = v === given;
                  return (
                    <span key={i} className={`px-3 ${q.op === 'frac' && !q.find ? 'py-[0.55em]' : 'py-0.5'} rounded-full border-2 ${numFont(q)} font-black text-[1rem] sm:text-[1.2rem] tabular-nums`}
                      style={ok ? { borderColor: RIGHT, color: RIGHT, background: 'rgba(0,153,76,0.12)' } : picked ? { borderColor: WRONG, color: '#fff', background: WRONG } : { borderColor: '#3f3f46', color: '#a1a1aa' }}>{fracNodes(answerText(q, v, dense))}</span>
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
            {!q.choice && <span className="whitespace-nowrap text-[0.93rem] sm:text-[1.302rem]">Your answer: <b className={ANS} style={{ color: resultRight ? RIGHT : WRONG }}>{given === null || given === undefined ? 'No answer' : fracNodes(answerText(q, given, dense))}</b>{given === null || given === undefined ? null : resultRight ? <b className={ANS} style={{ color: RIGHT }}> ✓</b> : <b className={ANS} style={{ color: WRONG }}> ✗</b>}{q.op === 'frac' && resultRight && given !== resultOf(q) && <span className="text-zinc-400"> = {answerText(q, resultOf(q))} simplified</span>}</span>}
          </div>
        </div>
      )}
      {/* (Julian) New test: everything free (the level too); Again: the same additions at once (it. 1116: the same keys at every test) */}
      <DoneKeys onNew={t.newTest} onAgain={t.retake} first={missed.length > 0 && <button type="button" data-practise className={NEXT} onClick={() => t.practise(missed)}><KeyWords n="pencil" t={`Practice what you missed (${missed.length})`} /></button>}>
        {/* (it. 948, Julian) the results as a PDF — a finished test, or one ended early with Finish test; off for an empty one */}
        <TestPdfButton run={() => columnRun(t)} opLabel={OP_LABEL[t.op] ?? 'Test'} empty={t.answered === 0} />
      </DoneKeys>
      {/* (Julian) the result as a 3D ring: correct and wrong answers, the score in the middle */}
      <ResultChart points={points} score={t.score} total={t.questions.length} blank={t.questions.length - t.answered} />
    </div>
  );
}
