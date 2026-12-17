import type { CSSProperties, ReactNode } from 'react';
import { PageHead } from '@/components/site/fields';

// (it. 518, Julian) What we do — a page of its own, in the tab's magenta (Subtraction's)
// (it. 685, Julian) the tab's softer magenta (was #ff0066): the title, the cards' border and tint under the pointer
const C = '#b30047'; // (it. 686, Julian)
const icon = (d: ReactNode) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const POINTS: { h: string; t: string; i: ReactNode }[] = [
  { h: 'Step by step', t: 'Every operation is worked the way a teacher does it on the board — one small step at a time, never a jump.', i: icon(<><path d="M4 18h4v-4h4v-4h4V6h4" /></>) },
  { h: 'With a voice', t: 'Each step is read aloud. What the words say lights up on the board when they say it — never before.', i: icon(<><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>) },
  { h: 'Learn, Show me, Try it', t: 'Short lessons: first the idea, then a worked example, then the child solves one — with help at hand.', i: icon(<><path d="M4 19.5V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" /><path d="M8 7h7M8 11h5" /></>) },
  { h: 'Tests and scores', t: 'Timed tests by level, a score at the end, and the right answer shown when it was missed.', i: icon(<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>) },
  { h: 'A living board', t: 'Digits on drums, carries that hop, a times table that finds the answer — the numbers move like real ones.', i: icon(<><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M7 9h2M11 9h2M15 9h2M7 13h10" /></>) },
  { h: 'Made for grades 1–12', t: 'Big, clear numbers, kind words, phones and tablets as well as computers.', i: icon(<><path d="M12 3 2 8l10 5 10-5-10-5z" /><path d="M6 10.5V16c2 1.5 4 2 6 2s4-.5 6-2v-5.5" /></>) },
];

export default function WhatWeDoPage() {
  return (
    <div style={{ '--c': C } as CSSProperties}>
      <PageHead c={C} title="What we do" lede="Math Explorer turns column arithmetic into something a child can watch, hear and try — at their own pace." />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {POINTS.map((p, n) => (
          <li key={p.h} className="site-tile rounded-2xl p-5" style={{ animationDelay: `${0.15 + n * 0.08}s` }}>
            <span className="site-icon mb-3">{p.i}</span>
            <p className="font-bold text-[1.05rem] text-zinc-100">{p.h}</p>
            <p className="site-tile-text mt-1 text-[0.9rem] leading-relaxed">{p.t}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
