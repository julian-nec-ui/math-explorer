// The explanation balloon in Learning (Julian, it. 232): at each step a board can say, in a few easy words for a child of
// 6–7, what is happening, under the digits it speaks of. The board calls `explainSay`; the page draws the balloon
// (ExplainBalloon) and listens here. The step then stays on screen long enough to be read (`readMs`, added to the
// board's next pause, like the step delay)

import { pace, seek } from './timing';

export interface Say {
  // the words in the balloon
  text: string;
  // what it points at (its pointer goes under their middle; the balloon sits under the lowest of them). null ('auto'):
  // the digits lit on the board (data-variant="highlight"), and the balloon under everything drawn so far
  anchors: Element[] | null;
  // ('aside', fractions: a board that grows in every direction) to the right of everything drawn, its pointer to the left
  aside: boolean;
  // a new one each time (the text fades in again)
  key: number;
}

type Listener = (s: Say | null) => void;
const listeners = new Set<Listener>();
let current: Say | null = null;
let n = 0;

export const explainSubscribe = (l: Listener): (() => void) => {
  listeners.add(l);
  l(current);
  return () => { listeners.delete(l); };
};
const emit = () => listeners.forEach(l => l(current));

// Reading time (Julian: a first-grader reads slowly): READ_MS_PER_WORD a word, at least READ_MIN_MS. The animation of the
// step runs meanwhile, so the balloon stays on after it ends
export const READ_MS_PER_WORD = 1100;
export const READ_MIN_MS = 3000;
export const readMs = (text: string): number => {
  const words = text.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  return Math.max(READ_MIN_MS, words * READ_MS_PER_WORD);
};

// A board's step: show `text` under `anchors`. Call it right after the step is announced (onStatus): its reading time
// goes on top of the step delay the page has just set. `last`: the final words (nothing comes after them to wait)
export const explainSay = (text: string, anchors: (Element | null | undefined)[] | 'auto' | 'aside', last = false): void => {
  current = { text, anchors: typeof anchors === 'string' ? null : anchors.filter((a): a is Element => !!a), aside: anchors === 'aside', key: ++n };
  if (!last) pace.owed += readMs(text);
  emit();
};

// The board is cleared (a reset, Stop, new numbers, a board made again)
export const explainClear = (): void => {
  if (current === null) return;
  current = null;
  emit();
};

// (the step shown now, if any: a balloon made later doesn't read it aloud again)
export const explainCurrentKey = (): number | null => current?.key ?? null;

// (Prev / Next run the steps again without waiting: the balloon is not read aloud then)
export const explainSeeking = (): boolean => seek.active;

// Columns by their place (Julian, it. 235): "Let's take the first column", "Now we move to the second column", … the
// last one called "the last column" (when there are 3 or more and `total` is known). `i` counts from the right, from 0
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth'];
export const columnWord = (i: number, total?: number): string => (total !== undefined && total >= 3 && i === total - 1 ? 'last' : ORDINALS[i] ?? `${i + 1}th`);
// "Let's take the first column" / "Now we move to the third column" / "And now the last column"
export const columnIntro = (i: number, total?: number): string => {
  const w = columnWord(i, total);
  return i === 0 ? "Let's take the first column" : w === 'last' ? 'And now the last column' : `Now we move to the ${w} column`;
};
