// (it. 1063) How to use for Algebraic fractions: the cases on their cards, the chips, a number tried, the lines, then Explain to Me, New Numbers
import { caseTour } from './caseTour';

export const afStops = () => caseTour({
  op: 'algfrac', name: /^Algebraic Fractions$/,
  tabs: 'First, the tabs on top. Now we are in Algebraic Fractions: fractions with letters in them.',
  cases: 'There are six cases, on cards. Turn them with the arrows, a finger or the mouse. Let us pick the first one, Simplify.',
  figure: 'Every top and bottom is written as a product of chips. The same chip on top and at the bottom makes one, and is struck out.', points: [[0.5, 0.12], [0.4, 0.6, /same chip/]],
  tried: 'Here we try a number for x. The start and the answer give the same number, unless a bottom is zero.', was: 2, span: [1, 6],
  lines: 'Here it is worked out, line by line, then the answer, and a check.', line: [['q'], ['ans', /the answer/], ['chk', /check/]],
  explain: 'Now the big button. It explains the case on the board, step by step: the chips move as the voice speaks. Watch!',
});
