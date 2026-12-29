"use client";

// (it. 1139, Julian) Learning, Lessons, Testing: the window open now fades out softly (OUT_MS), all of it at once, and only then the
// other one comes in, each time from another side. (It was: back to Learning, the old frame was made again and folded away for
// 1.5 s over the page already coming in — two motions at once, a flash on a phone)
import type { Mode } from './ModeToggle';

export const OUT_MS = 240;

// from the left, the right, above, below; `grow`: Lessons' own (it opens out); `sides`: Learning's own (its parts, each from its side)
export type Way = 'l' | 'r' | 't' | 'b' | 'grow' | 'sides';
const WAYS: Record<Mode, readonly Way[]> = { learning: ['sides', 't', 'b', 'r'], lessons: ['grow', 't', 'b', 'l'], testing: ['r', 't', 'b', 'l'] };

// by chance, but never the way this window came the last time, nor the way the last window came
const last: { of: Partial<Record<Mode, Way>>; any: Way | null } = { of: {}, any: null };
export const nextWay = (m: Mode): Way => {
  const ok = WAYS[m].filter(w => w !== last.of[m] && w !== last.any);
  const w = ok[Math.floor(Math.random() * ok.length)];
  last.of[m] = w; last.any = w;
  return w;
};

// What goes when the mode `from` is left: a test's or a lesson's frame; in Learning everything that is only there
// ([data-enter-mode]: small keys of rows that stay — How to use, Take a Tour). The name, the switch and the tabs stay
const PARTS = '[data-enter]:not([data-mode-row], nav), [data-enter-mode], [data-mode-out]';
// (laid over the elements' own motions, so one caught half-way in goes out from where it is; kept at 0 until `cancel`)
export const fadeOut = (from: Mode): Animation[] =>
  [...document.querySelectorAll<HTMLElement>(from === 'learning' ? PARTS : '[data-test-frame], [data-stop-test]')]
    .map(e => e.animate({ opacity: 0 }, { duration: OUT_MS, easing: 'ease-in-out', fill: 'forwards' }));
