"use client";

// (it. 1116, Julian: "at the end of every test as at Addition") what every test's results share — the column tests (TestDone)
// and the question tests (ProbDone): the numbered squares, and the keys under the question (New test, Again, Export PDF)
import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { KeyWords } from '../ui/KeyIcon';
import { NEW_TEST, START_TEST } from './testUi';

// the question squares' rows: as few as fit `per` a row, the squares shared out evenly (the first rows one more when it
// doesn't divide: 18 by 5 a row → 5 5 4 4)
export const qRows = (n: number, per: number): [number, number][] => {
  const rows = Math.max(1, Math.ceil(n / per)), base = Math.floor(n / rows), extra = n % rows;
  const out: [number, number][] = [];
  for (let r = 0, at = 0; r < rows; r++) { const len = base + (r < extra ? 1 : 0); out.push([at, at + len]); at += len; }
  return out;
};

export type Mark = 'ok' | 'bad' | 'none';
// (right: green; wrong: red; no answer: red too, but empty — only its edge)
const LOOK: Record<Mark, string> = {
  ok: 'border-emerald-600 bg-emerald-500/15 text-emerald-300',
  bad: 'border-[#8f0339] bg-[#c80453] text-white',
  none: 'border-[#c80453]/75 border-dashed bg-transparent text-[#f2819f]',
};
const SAID: Record<Mark, string> = { ok: 'right', bad: 'wrong', none: 'no answer' };
// (Julian) the question squares in even rows: as many rows as the width needs, then the squares shared out evenly
// among them (18 on a phone: 3 rows of 6, not 7 + 7 + 4), centred on a phone; the grid as compact as it can be
export function QSquares({ marks, at, onPick }: { marks: Mark[]; at: number; onPick: (i: number) => void }): ReactElement {
  const n = marks.length;
  const gridRef = useRef<HTMLDivElement>(null);
  const [per, setPer] = useState(n);
  useLayoutEffect(() => {
    const el = gridRef.current, box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      const sq = el.querySelector('button')?.getBoundingClientRect().width || 1;
      const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
      setPer(Math.max(1, Math.floor((box.clientWidth + gap) / (sq + gap))));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [n]);
  return (
    <div ref={gridRef} className="flex flex-col gap-[0.15rem] md:gap-1.5 max-md:items-center" role="list" aria-label="Questions">
      {qRows(n, per).map(([from, to]) => (
        <div key={from} className="flex gap-[0.15rem] md:gap-1.5">
          {marks.slice(from, to).map((m, j) => { const i = from + j; return (
            <button key={i} type="button" role="listitem" onClick={() => onPick(i)} aria-current={i === at || undefined} aria-label={`Question ${i + 1}: ${SAID[m]}`}
              className={`shrink-0 w-[2.1rem] h-[2.1rem] md:w-[2.4rem] md:h-[2.4rem] rounded-md text-[1.17rem] font-black cursor-pointer border ${LOOK[m]} ${i === at ? 'ring-2 ring-amber-400' : ''}`}>
              {i + 1}
            </button>
          ); })}
        </div>
      ))}
    </div>
  );
}

// (Julian) the same keys at every test: New test (back to the setup), Again (at once), Export PDF
export function DoneKeys({ onNew, onAgain, first, children }: { onNew: () => void; onAgain: () => void; /** before them */ first?: ReactNode; children?: ReactNode }): ReactElement {
  return (
    <div className="flex flex-wrap gap-(--k-gap) mb-2.5">
      {first}
      <button type="button" className={NEW_TEST} onClick={onNew}><KeyWords n="dice" t="New test" /></button>
      <button type="button" className={START_TEST} onClick={onAgain}><KeyWords n="again" t="Again" /></button>
      {children}
    </div>
  );
}
