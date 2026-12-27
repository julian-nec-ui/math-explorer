// (it. 1061) How to use for Short formulas: the four formulas on tabs, the area, a number tried, the lines, then Explain to Me, New Numbers
import { caseTour } from './caseTour';

export const fmStops = () => caseTour({
  op: 'formulas', name: /^Short Formulas$/,
  tabs: 'First, the tabs on top. Now we are in Short Formulas: products we meet so often that we learn them by heart.',
  cases: 'Four formulas: the square of a sum, the square of a difference, the difference of two squares, and two brackets with x. Let us pick the first one.',
  words: [/square of a sum/, /square of a difference/, /two squares/, /brackets/],
  figure: 'Each formula is drawn as an area: a square, or a rectangle, cut into pieces. The formula is the sum of the pieces.', points: [[0.5, 0.5]],
  tried: 'Here we try a number for x. Both sides always give the same number.', was: 3, span: [1, 9],
  lines: 'Here it is worked out: the pieces, the answer, the rule with letters, and a check.', line: [['pc'], ['ans', /the answer/], ['rule', /the rule/]],
  explain: 'Now the big button. It draws the formula piece by piece, as the voice speaks. Watch!',
});
