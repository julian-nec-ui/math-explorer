// (it. 1172–1173, Julian: "every key discussed, step by step") how Write it is used, told once, in four parts: a sum and its answer; the child's own answer;
// a sign that is not clear; all the keys. The window's own « ? » plays them with the window's voice; How to use, a stop each, with the tour's
// (explorer/tours/writeStop.ts). Each thing is really done, at its words
import type { WriteCtl, WriteOp } from './ctl';

export const WR = { paper: '.wr-cv', star: '[data-wr-star]', card: (s: string) => `[data-wr-card="${s}"]`, pencil: '[data-wr-pencil]', close: '.wr-x', horn: '[data-wr-horn]', help: '[data-wr-help]', undo: '.wr-left button:first-child', rubber: '.wr-left button:last-child', wipe: '.wr-wipe', ok: '.wr-ok', read: '.wr-read', chip: '.wr-read button', signs: '.wr-pick button', why: '.wr-why', voice: '.wr-voice button' };
export type Point = { el: string; /** the word of `say` it comes at (from 0) */ word: number; fx?: number; fy?: number; tap?: boolean; /** a card of the question lit (null: none) */ light?: number | null; does?: (c: WriteCtl) => void };
export type Step = { say: string; at: Point[]; /** once the hand has been everywhere */ act?: (c: WriteCtl) => void | Promise<void>; /** (it. 1216) only where there are x and y (grade 8) */ pairs?: boolean; /** waited for */ until?: (c: WriteCtl) => boolean };
export type Part = { /** How to use's words before it */ intro: string; /** what is already there */ first?: (c: WriteCtl) => Promise<void>; steps: Step[] };
const done = (c: WriteCtl): boolean => c.done(), star = (word: number): Point => ({ el: WR.star, word, tap: true, does: c => c.star() });
// (it. 1211) an equation: solved together; the child's own lines; a sign that is not clear; the keys
const demoEq = (): Part[] => [
  { intro: 'Write it: here you write an equation with your finger, as on paper, and we solve it together. Let us open it.', steps: [
    { say: 'Write an equation with your finger. Here: 2x plus 3 equals 11.', at: [], act: c => c.write('sum') },
    { say: 'Press the star, and let’s find x.', at: [star(1)] },
    { say: 'Take 3 from both sides, then divide both sides by 2. So x equals 4. A line for every step, and the equals signs one under the other.', at: [], until: done },
    { say: 'It works with parentheses too.', at: [], act: c => c.write('paren') },
    { say: 'Press the star. Here we divide first, and the parentheses are gone.', at: [star(1)], until: done },
    { say: 'With fractions, too. Draw the line lying, like this.', at: [], act: c => c.write('frac') },
    { say: 'Press the star. We multiply both sides by 2, and the fraction is gone.', at: [star(1)], until: done },
    { say: 'And with decimals. The point is a small dot, low, between the numbers.', at: [], act: c => c.write('dec') },
    { say: 'Press the star, and let’s look.', at: [star(1)], until: done },
    { say: 'And with x and y: two equations, one under the other.', at: [], act: c => c.write('pair'), pairs: true },
    { say: 'Press the star. One letter goes, then we find the other one.', at: [star(1)], until: done, pairs: true },
    { say: 'And with y, with a division sign, with x on both sides, and with a minus.', at: [] },
  ] },
  { intro: 'Write it, once more. Now you solve it yourself. Let us open it.', first: c => c.write('ready'), steps: [
    { say: 'Go on, on the next line. You can write every step, or only what x is.', at: [], act: c => c.write('answer') },
    { say: 'Now the star looks at each of your lines.', at: [star(2)] },
    { say: 'It is right. Well done!', at: [], until: done },
    { say: 'And if a line is not right?', at: [], act: c => c.write('wrong') },
    { say: 'Press the star. I say: not yet. That line goes, and we do it together.', at: [star(1)], until: done },
  ] },
  { intro: 'Write it: and when a sign is not clear? Let us open it.', steps: [
    { say: 'Is a sign not drawn right? Let’s draw it better, together.', at: [], act: c => c.write('bent') },
    { say: 'Press the star, and look.', at: [star(1)], until: done },
    { say: 'Sometimes a sign is not clear.', at: [], act: c => c.write('odd') },
    { say: 'Press the star.', at: [star(1)] },
    { say: 'A circle goes round the sign, and I ask: did you mean 7, or 1?', at: [{ el: WR.paper, word: 1, fx: 0.84, fy: 0.2 }, { el: WR.card('7'), word: 12, light: 0 }, { el: WR.card('1'), word: 14, light: 1 }] },
    { say: 'Press the one that you meant.', at: [{ el: WR.card('1'), word: 1, light: 1 }] },
    { say: 'Is it none of them? Press the pencil, and write the sign again, nice and big.', at: [{ el: WR.pencil, word: 5, light: 2, tap: true, does: c => c.sheet(true) }], act: c => c.ink() },
    { say: 'Then press OK.', at: [{ el: WR.ok, word: 1, tap: true, does: c => c.ok() }] },
    { say: 'Now I can read it.', at: [], until: done },
  ] },
  { intro: 'Write it: and what do its keys do? Let us open it.', first: c => c.write('ready'), steps: [
    { say: 'This key takes back the last thing that you wrote.', at: [{ el: WR.undo, word: 0, tap: true, does: c => c.undo() }] },
    { say: 'The rubber cleans everything.', at: [{ el: WR.rubber, word: 0, tap: true, does: c => c.clear() }], act: c => c.write('ready') },
    { say: 'Up here you see what I read.', at: [{ el: WR.read, word: 1 }] },
    { say: 'Is one of them wrong? Press it, and choose the right sign.', at: [{ el: WR.chip, word: 5, tap: true, does: c => c.signs(true) }, { el: WR.signs, word: 8 }], act: c => { c.signs(false); c.star(); }, until: done },
    { say: 'The green arrows give you a new page. Or just start to write.', at: [{ ...star(1) }] },
    { say: 'The speaker says it again.', at: [{ el: WR.horn, word: 0 }] },
    { say: 'And with the little arrow you choose the voice that you like.', at: [{ el: WR.voice, word: 3, tap: true, does: c => c.voices(true) }], act: c => c.voices(false) },
    { say: 'The question mark shows you all this again. The red key closes the window.', at: [{ el: WR.help, word: 0 }, { el: WR.close, word: 8 }] },
  ] },
];
export const demo = (op: WriteOp): Part[] => { if (op === 'x') return demoEq(); const minus = op === '−', times = op === '×', shares = op === '÷', what = times ? 'multiplication' : shares ? 'division' : 'sum'; return [
  { intro: `Write it: here you write a ${what} with your finger, as on paper, and the board reads it. Let us open it.`, steps: [
    { say: shares ? 'Write a number, then divided by, then one more number. At the end, write equals.' : times ? 'Write a number, then times, then one more number. At the end, write equals.' : minus ? 'Write a number, then minus, then a smaller number. At the end, write equals.' : 'Write a sum with your finger. At the end, write equals.', at: [], act: c => c.write('sum') },
    { say: 'Press the star, and I say how much it is.', at: [star(1)] },
    { say: shares ? '3 divided by 1 equals 3.' : times ? '3 times 1 equals 3.' : `${minus ? '3 minus 1' : '1 plus 1'} equals 2.`, at: [], until: done },
    ...(times ? [{ say: 'Each number can have up to 4 digits.', at: [] }] : []),
    // (it. 1240) what is left over; the long division
    ...(shares ? [{ say: 'Sometimes something is left over. Here: 7 divided by 2.', at: [], act: (c: WriteCtl) => c.write('rest') }, { say: 'Press the star. It equals 3, remainder 1. We write a big R for it.', at: [star(1)], until: done },
      { say: 'You can write a long division too: 4, and 12 under the line.', at: [], act: (c: WriteCtl) => c.write('long') }, { say: 'Press the star. The answer comes over the line.', at: [star(1)], until: done }] : []),
    // (it. 1183) what cannot be, in grade 1
    ...(minus ? [{ say: 'But not like this: we cannot take 3 away from 1.', at: [], act: (c: WriteCtl) => c.write('less') }, { say: 'The first number must be the bigger one.', at: [{ el: WR.chip, word: 1 }] }] : []),
  ] },
  { intro: 'Write it, once more. Now you write the answer too. Let us open it.', first: c => c.write('ready'), steps: [
    { say: 'Write the answer yourself, after the equals.', at: [], act: c => c.write('answer') },
    { say: 'Now the star looks if it is right.', at: [star(1)] },
    { say: 'It is right. Well done!', at: [], until: done },
    { say: 'And if it is not right?', at: [], act: c => c.write('wrong') },
    { say: `Press the star. I say: not yet. ${times || shares ? 'And' : 'We count together, and'} the right one takes its place.`, at: [star(1)], until: done },
  ] },
  { intro: 'Write it: and when a sign is not clear? Let us open it.', steps: [
    { say: 'Is a sign not drawn right? Let’s draw it better, together.', at: [], act: c => c.write('bent') },
    { say: 'Press the star, and look.', at: [star(1)], until: done },
    { say: 'Sometimes a sign is not clear.', at: [], act: c => c.write('odd') },
    { say: 'Press the star.', at: [star(1)] },
    { say: 'A circle goes round the sign, and I ask: did you mean 7, or 1?', at: [{ el: WR.paper, word: 1, fx: op !== '+' ? 0.6 : 0.52, fy: 0.42 }, { el: WR.card('7'), word: 12, light: 0 }, { el: WR.card('1'), word: 14, light: 1 }] },
    { say: 'Press the one that you meant.', at: [{ el: WR.card('1'), word: 1, light: 1 }] },
    { say: 'Is it none of them? Press the pencil.', at: [{ el: WR.pencil, word: 5, light: 2, tap: true, does: c => c.sheet(true) }] },
    { say: 'Write the sign again, nice and big.', at: [], act: c => c.ink() },
    { say: 'Not good yet? The rubber cleans the page.', at: [{ el: WR.wipe, word: 3 }] },
    { say: 'Then press OK.', at: [{ el: WR.ok, word: 1, tap: true, does: c => c.ok() }] },
    { say: 'Now I can read it.', at: [], until: done },
  ] },
  { intro: 'Write it: and what do its keys do? Let us open it.', first: c => c.write('ready'), steps: [
    { say: 'This key takes back the last thing that you wrote.', at: [{ el: WR.undo, word: 0, tap: true, does: c => c.undo() }] },
    { say: 'The rubber cleans everything.', at: [{ el: WR.rubber, word: 0, tap: true, does: c => c.clear() }], act: c => c.write('ready') },
    { say: 'Up here you see what I read.', at: [{ el: WR.read, word: 1 }] },
    { say: 'Is one of them wrong? Press it, and choose the right sign.', at: [{ el: WR.chip, word: 5, tap: true, does: c => c.signs(true) }, { el: WR.signs, word: 8 }], act: c => { c.signs(false); c.star(); }, until: done },
    { say: times || shares ? `The blue key: your numbers fly to the big board, and we ${times ? 'multiply' : 'divide'} there, step by step.` : 'The blue key: your numbers fly to the big board, and we work it out there, step by step.', at: [{ el: WR.why, word: 1 }] },
    { say: 'The green arrows give you a new page. Or just start to write.', at: [{ ...star(1) }] },
    { say: 'The speaker says it again.', at: [{ el: WR.horn, word: 0 }] },
    { say: 'And with the little arrow you choose the voice that you like.', at: [{ el: WR.voice, word: 3, tap: true, does: c => c.voices(true) }], act: c => c.voices(false) },
    { say: 'The question mark shows you all this again. The red key closes the window.', at: [{ el: WR.help, word: 0 }, { el: WR.close, word: 8 }] },
  ] },
]; };
