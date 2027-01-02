"use client";

// (it. 1116, Julian: "when a test ends, show it as at Addition") the results of a question test (Volume, Ratios, Equations …):
// the score, the questions in green / red squares, the one picked with its picture, the answer given and the right one
// (and, when it isn't right, how it is solved), the keys, then the ring with the score
import { isValidElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { formatElapsed } from '../math/SevenSeg';
import { fracNodes } from '../math/inlineFrac';
import { drawn } from './drawn';
import { DoneKeys, QSquares, type Mark } from './DoneParts';
import { ResultChart } from './ResultChart';
import { WorkLine, isWork, type Work } from './lessons/work';
import type { Level } from './probTry';
import type { ProbQ } from './model/probModel';
import type { Ending } from './testEnding';
import { usePicFit } from './picFit';
import { ANS, NavButton, RIGHT, Steady, WRONG } from './testUi';

// ——— a question's answers in words ———
const minus = (s: string) => s.replace(/^-/, '−');
// (the number alone, or with its π and unit: "63π", "240 cm²" — then the answer given is written with them too)
const UNIT = /^−?[\d.]+(π?(?: [a-z]{1,3}[²³]?)?)$/;
const unitOf = (q: ProbQ): string => (q.ans.t === 'num' ? q.answer.match(UNIT)?.[1] ?? '' : '');
/** the right answer: "63π", "3/8", "impossible" */
export const rightText = (q: ProbQ): string => (q.ans.t === 'num' ? `${minus(String(q.ans.v))}${unitOf(q)}` : q.ans.t === 'choice' ? q.ans.v : `${q.ans.n}/${q.ans.d}`);
/** the answer given, as it is written beside the right one ('' : not kept) */
export const givenText = (q: ProbQ, given: string): string => (given === '' ? '—' : q.ans.t === 'num' ? `${minus(given)}${unitOf(q)}` : given);
/** the step that gives the answer: its words, its picture, its lines of working */
export const solved = (q: ProbQ): { text: ReactNode; pic: ReactNode; work: Work[] } => {
  const at = q.answerStep ?? q.steps.length - 1, s = q.steps[at];
  const work = q.allWork ? q.steps.slice(0, at + 1).flatMap(x => x.work ?? []) : s.work ?? [];
  return isWork(s.pic) ? { text: s.text, pic: isWork(q.pic) ? null : q.pic, work: [{ l: s.pic }, ...work] } : { text: s.text, pic: s.pic, work };
};

// (the picture of the question; when the solved one is the same drawing with more of its numbers known, that one — once it isn't right)
const sameKind = (a: ReactNode, b: ReactNode): boolean => isValidElement(a) && isValidElement(b) && typeof a.type !== 'string' && a.type === b.type;
const figureOf = (q: ProbQ, ok: boolean): ReactNode => { const w = solved(q).pic; return !ok && sameKind(q.pic, w) ? w : q.pic; };

// the picture's place: always as big, so the keys under it seldom move from a question to the next
function Figure({ pic, dep }: { pic: ReactNode; dep: string }): ReactElement {
  const box = useRef<HTMLDivElement>(null), fit = useRef<HTMLDivElement>(null);
  const [r, setR] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const m = () => setR({ w: el.clientWidth, h: el.clientHeight });
    m();
    const ro = new ResizeObserver(m);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  usePicFit(fit, r.w - 16, r.h - 16, dep);
  return (
    <div ref={box} data-done-pic className="shrink-0 flex items-center justify-center w-full md:w-[clamp(18rem,36%,30rem)] lg:w-full h-[12rem] md:h-[17rem] lg:h-[clamp(11rem,calc(100vh-40rem),17rem)] rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-hidden" style={{ '--pic-w': `${r.w - 16}px`, '--pic-h': `${r.h - 16}px` } as CSSProperties}>
      {r.w > 0 && <div key={dep} ref={fit} className="flex justify-center">{pic}</div>}
    </div>
  );
}

// (a long line of working on a phone: a little smaller, never cut)
function Fits({ children, className = '' }: { children: ReactNode; className?: string }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      el.style.zoom = '1';
      const r = el.getBoundingClientRect();
      let over = 0;
      el.querySelectorAll('*').forEach(c => { const b = c.getBoundingClientRect(); if (b.width) over = Math.max(over, b.right - r.right); });
      if (over > 4) el.style.zoom = String(Math.max(0.6, r.width / (r.width + over + 2)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  return <div ref={ref} className={`w-full ${className}`}>{children}</div>;
}

export function ProbDone({ qs, marks, givens, level, ms, ending, onNew, onAgain, pdf, lost = [], points, name }: { /** (it. 1250, Custom) the questions whose own time ran out; the points; the test's name */ lost?: readonly number[]; points?: readonly [number, number]; name?: string; qs: ProbQ[]; marks: boolean[]; givens: string[]; level: Level; ms: number; ending: Ending; onNew: () => void; onAgain: () => void; pdf: ReactNode }): ReactElement {
  const [at, setAt] = useState(0);
  const n = qs.length, score = marks.filter(Boolean).length;
  const state = (i: number): Mark => (i >= marks.length || lost.includes(i) ? 'none' : marks[i] ? 'ok' : 'bad');
  const one = (i: number): ReactElement => {
    const q = qs[i], m = state(i), given = givens[i] ?? '', right = rightText(q), how = solved(q);
    return (
      <div className="flex flex-col gap-2 text-zinc-300">
        <Fits className="text-[1.05rem] sm:text-[1.2rem] leading-snug text-zinc-100 [&_b:not([style])]:text-[#00ccff]">{fracNodes(q.ask)}</Fits>
        <span className="text-[0.93rem] sm:text-[1.302rem] leading-tight">Your answer: {m === 'none' ? <b className={ANS} style={{ color: WRONG }}>No answer</b> : <><b className={ANS} style={{ color: m === 'ok' ? RIGHT : WRONG }}>{drawn(givenText(q, given))}</b><b className={ANS} style={{ color: m === 'ok' ? RIGHT : WRONG }}> {m === 'ok' ? '✓' : '✗'}</b></>}</span>
        {m !== 'ok' && <span className="text-[0.93rem] sm:text-[1.302rem] leading-tight">Correct: <b className={ANS} style={{ color: RIGHT }}>{drawn(right)}</b></span>}
        {/* (as at Addition) the answers there were to pick from: the right one green, the one picked (if wrong) red */}
        {q.ans.t === 'choice' && (
          <span className="flex flex-wrap gap-1.5 sm:gap-2 pt-0.5" aria-label="The answers to pick from">
            {q.ans.opts.map(o => (
              <span key={o} className="px-3 py-0.5 rounded-full border-2 font-black text-[0.95rem] sm:text-[1.05rem]"
                style={o === right ? { borderColor: RIGHT, color: RIGHT, background: 'rgba(0,153,76,0.12)' } : o === given ? { borderColor: WRONG, color: '#fff', background: WRONG } : { borderColor: '#3f3f46', color: '#a1a1aa' }}>{drawn(o)}</span>
            ))}
          </span>
        )}
        {m !== 'ok' && (
          <div className="mt-1 pl-3 border-l-2 border-amber-400/60 flex flex-col gap-1.5 text-[0.95rem] sm:text-[1.02rem] leading-snug [&_b:not([style])]:text-[#00ccff] [&_[data-work-line]]:text-[0.98rem]">
            <span className="text-[0.72rem] font-black uppercase tracking-[0.12em] text-amber-300">{m === 'none' ? 'How it is solved' : 'Why'}</span>
            <Fits className="[text-wrap:pretty] leading-[1.7]">{fracNodes(how.text)}</Fits>
            {how.work.map((w, k) => <Fits key={k} className="flex"><WorkLine w={w} small /></Fits>)}
          </div>
        )}
      </div>
    );
  };
  return (
    <div data-prob-done className="animate-demo-in flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-2xl font-black text-zinc-100">Score {score} / {n}</span>
        <span className="text-sm font-black" style={{ color: level.color }}>{level.label}</span>
        {points && <span className="text-lg font-black" style={{ color: level.color }}>{points[0]} of {points[1]} points</span>}
        {ending.kind !== 'done' && <span className="text-sm font-bold text-[#f2819f]">{ending.title}</span>}
        <span className="text-xs text-zinc-400">{name ? `${name} · ` : ''}in {formatElapsed(ms)}</span>
      </div>
      <QSquares marks={qs.map((_, i) => state(i))} at={at} onPick={setAt} />
      {/* a wide screen: the picture, the keys and the ring in one column, the words beside all three — so nothing moves from a
          question to the next, and the ring is always in sight; else one under the other, as at Addition */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[34rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-6">
        <div className="flex max-md:flex-col items-start gap-x-6 gap-y-3 lg:contents">
          <Figure pic={figureOf(qs[at], state(at) === 'ok')} dep={`${at}`} />
          <div className="flex-1 min-w-0 w-full flex flex-col gap-2 lg:col-start-2 lg:row-start-1 lg:row-span-3">
            <span className="flex items-center gap-[0.3rem] sm:gap-[0.6875rem] text-amber-300 text-[1rem] sm:text-[1.25rem]">
              <NavButton dir="prev" onClick={() => setAt(x => x - 1)} disabled={at === 0} />
              <Steady widest={[`Question ${'8'.repeat(String(n).length)} of ${n}`]}>Question {at + 1} of {n}</Steady>
              <NavButton dir="next" onClick={() => setAt(x => x + 1)} disabled={at === n - 1} />
            </span>
            <div key={at}>{one(at)}</div>
          </div>
        </div>
        <div className="lg:col-start-1 lg:row-start-2"><DoneKeys onNew={onNew} onAgain={onAgain}>{pdf}</DoneKeys></div>
        <div className="lg:col-start-1 lg:row-start-3"><ResultChart points={points} score={score} total={n} blank={n - marks.length + lost.length} /></div>
      </div>
    </div>
  );
}
