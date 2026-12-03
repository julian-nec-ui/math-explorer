"use client";

// (it. 354 → 355, Julian) Reset progress, in the frame's own row, left of How to use (at the bottom of the list it was hardly
// seen): this operation's lesson ticks wiped, asked first. Only on the list, only when there is a tick to wipe. Light on
// purpose (MathExplorer loads it at once; the lessons themselves load when needed): the ids by their letter
import { useState, type ReactElement } from 'react';
import { TestDialog } from './testUi';
import { type LessonsState } from './useLessons';

const LETTER: Record<string, string> = { addition: 'a', subtraction: 's', multiplication: 'm', division: 'd', fractions: 'f' };
export const lessonIdsDone = (ls: LessonsState, op: string): string[] => {
  const l = LETTER[op];
  if (!l) return [];
  return Object.entries(ls.progress).filter(([id, p]) => new RegExp(`^${l}\\d+$`).test(id) && (p.learn || p.show || p.try)).map(([id]) => id);
};
export function LessonsResetButton({ ls, op, opLabel }: { ls: LessonsState; op: string; opLabel: string }): ReactElement | null {
  const [ask, setAsk] = useState(false);
  const ids = lessonIdsDone(ls, op);
  if (ls.open !== null || (!ids.length && !ask)) return null;
  return (
    <>
      <button type="button" data-lessons-reset onClick={() => setAsk(true)} title="Reset progress" aria-label="Reset progress"
        className="shrink-0 flex items-center gap-1.5 h-[1.875rem] pl-2 pr-3 rounded-full border border-zinc-600 bg-zinc-900/80 text-[11px] font-black uppercase tracking-wider text-zinc-300 whitespace-nowrap cursor-pointer transition-[filter,translate,border-color,color] hover:border-[#ff6b6b] hover:text-white hover:brightness-125 hover:-translate-y-px">
        <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.25M3.5 3v2.5H6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {/* (a phone: shorter — the row is narrow) */}
        <span className="sm:hidden">Reset</span><span className="max-sm:hidden">Reset progress</span>
      </button>
      {ask && (
        <TestDialog id="reset-lessons" title="Start again?" oneLine onClose={() => setAsk(false)} ok={() => { ls.reset(ids); setAsk(false); }} okLabel="Yes, reset" closeLabel="No">
          <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">All the ticks of the <b className="text-[#66ffff]">{opLabel}</b> lessons are cleared, and they start again from lesson 1. The other lessons keep theirs.</p>
        </TestDialog>
      )}
    </>
  );
}
