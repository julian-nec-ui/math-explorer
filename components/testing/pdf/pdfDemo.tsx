"use client";

// (it. 840, Julian) A lesson's Show me in its PDF, for the operations whose examples are worked on the column or a board
// (addition, subtraction, multiplication, division, fractions): each example's steps, as Show me how tells them, in
// numbered cards of a few steps each; beside each card the column (or board) as it is after its last step — the first
// card shows how it starts, the last one the answer. Steps that only say to press Check are left out (nothing to press
// on paper)
import { type ReactElement } from 'react';
import { answerText, carryBoxes, exprText, resultOf, type Question } from '../model/additionModel';
import { type ProbQ } from '../model/probModel';
import { AnswerRow, CarryRow, Column, RIGHT, gapsOf, widestOperand } from '../testUi';
import { DemoPane, demoCell, demoSteps, type DemoStep } from '../demoSteps';
import { demoItemsOf } from '../TestDemo';
import { decOf } from '../model/additionModel';
import { lessonQuestions, type LessonDef } from '../lessons/lessonExamples';
import { fracNodes } from '../../math/inlineFrac';
import { radText } from '../../operations/grade8/pyGeo';

export type DemoChunk = { q: Question; cols: number; dense: boolean; n: number; of: number; from: number; steps: DemoStep[]; board: DemoStep };
const PER_CARD = 6;

export function demoChunks(def: LessonDef): DemoChunk[] {
  const qs = lessonQuestions(def);
  if (!qs.length) return [];
  const cols = widestOperand(qs), dense = cols >= 4;
  const items = demoItemsOf(qs, true);
  const out: DemoChunk[] = [];
  qs.forEach((q, n) => {
    const steps = items.filter(x => x.n === n && !x.s.press).map(x => x.s);
    // (cards of even size: 7 steps are 4 + 3, not 6 + a lonely 1)
    const per = Math.ceil(steps.length / Math.ceil(steps.length / PER_CARD));
    for (let k = 0; k < steps.length; k += per) {
      const part = steps.slice(k, k + per);
      out.push({ q, cols, dense, n, of: qs.length, from: k + 1, steps: part, board: part[part.length - 1] });
    }
  });
  return out;
}

// the column (or the board) as a step leaves it: no motion, nothing lit
function DemoBoard({ c }: { c: DemoChunk }): ReactElement {
  const { q, board: s, cols, dense } = c;
  const gaps = gapsOf(q), boxes = carryBoxes(q);
  return (
    // (room on the right for the carry row's "Carry", which sits outside the column)
    <div className="inline-flex flex-col items-start gap-2 pr-14">
      {q.sx && (
        <div className="flex items-baseline gap-2 text-[1.35rem] font-black leading-none">
          <span className="text-white">{q.sx} =</span>
          {s.signedDone ? <span style={{ color: q.sr?.startsWith('−') ? '#ff6b9a' : RIGHT }}>{q.sr}</span> : <span className="text-zinc-500">?</span>}
        </div>
      )}
      {s.pane ? <DemoPane q={q} s={s} pops={new Set()} cols={cols} dense={dense} /> : (
        <Column q={q} cols={cols} pad="3.2rem" dense={dense} roomy
          ghost={k => {
            const filled = k >= gaps - s.zeros;
            return <span className={`flex items-center justify-center w-full h-full border border-dashed rounded-[0.12em] leading-none text-[#cbe1e7] ${filled ? 'border-[#b04a55]' : 'border-zinc-300/80'}`}>{filled && <span className="mx-zero-text">0</span>}</span>;
          }}
          carry={<CarryRow n={boxes} dec={decOf(q)} labelAtLine sub={q.op === 'sub'} box={k => (
            <span className={`relative flex items-center justify-center w-full h-full bg-zinc-950 border border-[#b3e0ff]/85 rounded-[0.12em] text-[0.66em] leading-none ${q.op === 'sub' ? 'text-[#ff6b6b]' : 'text-[#6be83f]'}`}>
              {s.carry[k] && <span className={s.carry[k] === '1' ? 'font-sans' : ''}>{s.carry[k]}</span>}
            </span>
          )} />}
          answer={<AnswerRow n={s.cells.length} dec={decOf(q)} cell={k => demoCell(s.cells[k], false, q.carry && q.op !== 'sub' && k === s.cells.length - 1, s.marks[k], false, k)} />} />
      )}
    </div>
  );
}

// one card: the board on the left, its steps (numbered within the example) on the right
export function DemoCard({ c, Pic }: { c: DemoChunk; Pic: (p: { children: ReactElement }) => ReactElement }): ReactElement {
  return (
    <div className="flex items-center gap-4 rounded-[14px] border border-[#2a2b33] bg-[#14151a] px-4 py-3">
      <div className="flex-none max-w-[400px] flex justify-center"><Pic><DemoBoard c={c} /></Pic></div>
      <div className="flex-1 min-w-[220px] text-[14px] leading-[1.4] text-zinc-100 [text-wrap:pretty]">
        {c.from === 1 && <div className="mb-1 font-black text-[#fbbf24]">Example {c.n + 1} of {c.of}</div>}
        <ol start={c.from} className="list-decimal pl-5 space-y-1 marker:text-zinc-500">
          {c.steps.map((s, i) => <li key={i} className={s.err ? '[&_b:not([style])]:text-[#ff8a8a]' : '[&_b:not([style])]:text-[#00ccff]'}>{fracNodes(s.text)}</li>)}
        </ol>
      </div>
    </div>
  );
}

// ——— (it. 841, Julian) Try it on paper: the lesson's exercises to solve, their answers at the end of the file ———
// The column's operations: 3 exercises, each its column (or board) as it starts — empty boxes to write in; the others
// (Probability, Slope & Lines, Place value, Money & Time): 3 questions with their picture and a place for the answer
export type TryCol = { kind: 'col'; q: Question; cols: number; dense: boolean; board: DemoStep; no: number };
export type TryProb = { kind: 'prob'; q: ProbQ; no: number };
export type TryEx = TryCol | TryProb;
export function tryCols(def: LessonDef): TryCol[] {
  const qs = lessonQuestions(def).slice(0, 3);
  const cols = widestOperand(qs), dense = cols >= 4;
  return qs.map((q, i) => ({ kind: 'col', q, cols, dense, no: i + 1, board: demoSteps(q, { first: false, firstCarry: false, firstFloat: false, firstGaps: false, mistake: false })[0] }));
}
export function tryProbs(qs: ProbQ[]): TryProb[] {
  return qs.map((q, i) => ({ kind: 'prob', q, no: i + 1 }));
}
// the answer, as a line of the answers' pages
export const tryAnswer = (x: TryEx): string => {
  if (x.kind === 'prob') return x.q.answer;
  const q = x.q;
  return q.sx ? `${q.sx} = ${q.sr ?? ''}` : `${exprText(q)} = ${answerText(q, resultOf(q))}`;
};

// the column's exercises: side by side, each with its number
export function TryColsCard({ xs, Pic }: { xs: TryCol[]; Pic: (p: { children: ReactElement }) => ReactElement }): ReactElement {
  return (
    <div className="grid gap-3 rounded-[14px] border border-[#2a2b33] bg-[#14151a] px-4 py-3" style={{ gridTemplateColumns: `repeat(${xs.length}, minmax(0, 1fr))` }}>
      {xs.map(x => (
        <div key={x.no} className="flex flex-col items-center gap-2 min-w-0">
          <span className="self-start text-[13px] font-black text-[#fbbf24]">Exercise {x.no}</span>
          <Pic><DemoBoard c={{ q: x.q, cols: x.cols, dense: x.dense, n: 0, of: 1, from: 1, steps: [], board: x.board }} /></Pic>
        </div>
      ))}
    </div>
  );
}

// a question with its picture: its words, and where the answer is written (a fraction: over and under a line; a choice:
// its options, one to circle)
export function TryProbCard({ x, Pic }: { x: TryProb; Pic: (p: { children: ReactElement }) => ReactElement }): ReactElement {
  const a = x.q.ans;
  // (it. 1068) a drawn root is wider than its letter: four of them go two by two, not off the page
  const len = a.t === 'choice' ? a.opts.join('').length + 2 * a.opts.join('').split('√').length - 2 : 0;
  const box = 'inline-block w-[64px] h-[34px] rounded-md border-2 border-zinc-400 bg-zinc-950';
  return (
    <div className="flex items-center gap-4 rounded-[14px] border border-[#2a2b33] bg-[#14151a] px-4 py-3">
      {x.q.pic && <div className="flex-none max-w-[400px] flex justify-center text-zinc-100"><Pic><>{x.q.pic}</></Pic></div>}
      <div className="flex-1 min-w-[220px] text-[15px] leading-[1.45] text-zinc-100 [&_b:not([style])]:text-[#00ccff] [text-wrap:pretty]">
        <div className="mb-1 text-[13px] font-black text-[#fbbf24]">Exercise {x.no}</div>
        {/* (it. 991, Julian) the question's own words kept on one line ("Its area is ?π"), and Answer right after them
            when there is room — not on a line of its own pressed under the words */}
        {/* (it. 1031) a long one (a story) may break: on one line it ran off the page */}
        <div className="[&_[data-ask]]:whitespace-nowrap" ref={el => { el?.querySelectorAll<HTMLElement>('[data-ask]').forEach(k => { if (k.offsetWidth > el.clientWidth - 4) k.style.whiteSpace = 'normal'; }); }}>{fracNodes(x.q.ask)}
        <span className="ml-3 mt-2 inline-flex items-center gap-3 align-middle text-zinc-300">
          <span>Answer:</span>
          {a.t === 'frac' ? <span className="inline-flex flex-col items-center gap-1"><span className={box} /><span className="w-[72px] h-[2px] bg-zinc-300" /><span className={box} /></span>
            : a.t === 'choice' ? <span className={a.opts.length === 4 && a.opts.some(o => o.length > 13) ? 'grid gap-y-1' : a.opts.length === 4 && len > 20 ? 'grid grid-cols-2 gap-x-5 gap-y-1' : len <= 20 ? 'flex gap-x-3.5' : 'flex flex-wrap gap-x-4 gap-y-1'}>{a.opts.map(o => <span key={o} className="whitespace-nowrap inline-flex items-center gap-1.5"><span className="inline-block shrink-0 w-[14px] h-[14px] rounded-full border-2 border-zinc-400" /><span>{radText(o)}</span></span>)}</span>
              : <span className="inline-block w-[120px] h-[34px] rounded-md border-2 border-zinc-400 bg-zinc-950" />}
        </span>
        </div>
      </div>
    </div>
  );
}
