// (it. 1060) How to use for Like terms: the cases on their cards, the tiles, a number tried, the lines, then Explain to Me, New Numbers
import { caseTour } from './caseTour';

export const ltStops = () => caseTour({
  op: 'liketerms', name: /^Like Terms$/,
  tabs: 'First, the tabs on top. Now we are in Like Terms: adding and multiplying numbers and letters.',
  cases: 'There are seven cases, on cards. Turn them with the arrows, a finger or the mouse. Let us pick the first one, Add.',
  figure: 'These are algebra tiles. A tall bar is one x, a small square is one. Bars of the same kind slide together, and we count them.', points: [[0.5, 0.12], [0.4, 0.6, /tall bar/]],
  tried: 'Here we try a number for x. The start and the answer always give the same number.', was: 2, span: [1, 6],
  lines: 'Here it is worked out, line by line, then the answer, and a check.', line: [['q'], ['ans', /the answer/], ['chk', /check/]],
  explain: 'Now the big button. It explains the case on the board, step by step: the tiles move as the voice speaks. Watch!',
});
