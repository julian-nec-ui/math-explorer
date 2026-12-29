// (it. 1172, Julian: "in the window itself, or in How to use? both") how Write it is used: one demonstration, told once. The window's own « ? » plays it
// with the window's voice; How to use plays it with the tour's (explorer/tours/writeStop.ts). Each step is really done, at its words
import type { WriteCtl } from './ctl';

export const WR = { paper: '.wr-cv', star: '[data-wr-star]', card: (s: string) => `[data-wr-card="${s}"]`, pencil: '[data-wr-pencil]', close: '.wr-x', horn: '[data-wr-horn]' };
export type Step = { say: string; /** where the hand goes, at which word (the words' number, from 0) */ at: { el: string; word: number; fx?: number; fy?: number; tap?: boolean; light?: number | null }[]; /** done at the last tap (no tap: at once) */ act?: (c: WriteCtl) => void | Promise<void>; /** waited for */ until?: (c: WriteCtl) => boolean };
export const DEMO: Step[] = [
  { say: 'Write a sum with your finger. At the end, write equals.', at: [], act: c => c.write('sum') },
  { say: 'Then press the star.', at: [{ el: WR.star, word: 1, tap: true }], act: c => c.star() },
  { say: 'This sign is not clear, so a circle goes round it, and I ask: did you mean 7, or 1?', at: [{ el: WR.paper, word: 6, fx: 0.52, fy: 0.42 }, { el: WR.card('7'), word: 16, light: 0 }, { el: WR.card('1'), word: 18, light: 1 }] },
  { say: 'Is it none of them? The pencil gives you a clean page, to write it again.', at: [{ el: WR.pencil, word: 6, light: 2 }] },
  { say: 'Press the one that you meant.', at: [{ el: WR.card('1'), word: 0, tap: true, light: 1 }], act: c => c.pick('1') },
  { say: 'And I say how much it is: 1 plus 1 equals 2.', at: [], until: c => c.done() },
  { say: 'Or write the answer yourself, after the equals.', at: [], act: c => c.write('answer') },
  { say: 'Then press the star, and I see if it is right.', at: [{ el: WR.star, word: 1, tap: true }], act: c => c.star() },
  { say: 'It is right. Well done!', at: [], until: c => c.done() },
];
