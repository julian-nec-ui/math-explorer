"use client";

// (it. 354 → 355, Julian) Reset progress, in the frame's own row, left of How to use (at the bottom of the list it was hardly
// seen): this operation's lesson ticks wiped, asked first. Only on the list, only when there is a tick to wipe. Light on
// purpose (MathExplorer loads it at once; the lessons themselves load when needed): the ids by their letter
import { KeyIcon } from '../ui/KeyIcon';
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
        className="mxk mxk-mini mxk-dk shrink-0">
        <KeyIcon n="again" />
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
