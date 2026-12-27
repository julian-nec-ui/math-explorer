// (it. 1062) How to use for Factoring: the five cases on tabs, the pieces put together, a number tried, the lines, then Explain to Me, New Numbers
import { caseTour } from './caseTour';

export const fcStops = () => caseTour({
  op: 'factoring', name: /^Factoring$/,
  tabs: 'First, the tabs on top. Now we are in Factoring: a sum written as a product.',
  cases: 'Five cases: a common number, a common x, two squares, a perfect square, and two numbers. Let us pick the first one.',
  words: [/common number/, /common x/, /two squares/, /perfect square/, /two numbers/],
  figure: 'The pieces of the sum are put together into one rectangle. Its sides are the factors.', points: [[0.5, 0.5]],
  tried: 'Here we try a number for x. The sum and the product always give the same number.', was: 3, span: [1, 9],
  lines: 'Here it is worked out: what they have in common, the answer, the rule with letters, and a check.', line: [['mid'], ['ans', /the answer/], ['rule', /the rule/]],
  explain: 'Now the big button. It puts the pieces together as the voice speaks. Watch!',
});
