// (it. 1064) How to use for Quadratic equations: the five cases on tabs, the curve, a number tried, the lines, then Explain to Me, New Numbers
import { caseTour } from './caseTour';

export const qdStops = () => caseTour({
  op: 'quadratic', name: /^Quadratic Equations$/,
  tabs: 'First, the tabs on top. Now we are in Quadratic Equations: x squared, two answers, one or none.',
  cases: 'Five cases: x squared equals a number, two numbers, x in both, the formula, and one or none. Let us pick the first one.',
  words: [/equals a number/, /two numbers/, /x in both/, /the formula/, /one or none/],
  figure: 'Here is the curve of the equation. Its answers are where it meets the x axis.', points: [[0.5, 0.5]],
  tried: 'Here we roll a ball along the curve. Where it touches the axis, the left side is zero: that x is an answer.', was: 3, span: [1, 9],
  lines: 'Here it is worked out: the steps, the answers, and a check.', line: [['s0'], ['ans', /the answer/], ['chk', /a check/]],
  explain: 'Now the big button. It finds the answers and drops them onto the axis as the voice speaks. Watch!',
});
