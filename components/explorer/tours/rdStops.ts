// (it. 1068) How to use for Square Roots: the cases on their cards, the figure, a number tried, the lines, then Explain to Me, New Numbers
import { caseTour } from './caseTour';

export const rdStops = () => caseTour({
  op: 'radicals', name: /^Square Roots$/,
  tabs: 'First, the tabs on top. Now we are in Square Roots: the side of a square, from its area.',
  cases: 'There are seven cases, on cards. Turn them with the arrows, a finger or the mouse. Let us pick the first one, Side of a square.',
  figure: 'The number is an area, made of small tiles. Its square root is the side of the square.', points: [[0.5, 0.6], [0.5, 0.28, /the side/]],
  tried: 'Here we try any number up to one hundred, and see between which two squares it is.', was: 50, to: [[90, 2200], [12, 2400]],
  lines: 'Here it is worked out, line by line, then the answer, and a check.', line: [['q'], ['ans', /the answer/], ['chk', /check/]],
  explain: 'Now the big button. It explains the case on the board, step by step: the squares are cut and counted as the voice speaks. Watch!',
});
