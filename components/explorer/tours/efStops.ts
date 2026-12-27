// (it. 903, Julian) How to use for Equal Fractions, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the bar, the fraction beside it, the equation under it), the step delay, Explain to Me
// on 2/3 × 4 to the end, New Numbers. (No drums or switches: a fraction and its × come with New Numbers)
import { boardTour } from './boardTour';

export const efStops = () => boardTour({
  op: 'equalfrac', name: /^Equal Fractions$/, board: 'ef',
  tabs: 'First, the tabs on top. Now we are in Equal Fractions: the same amount, other numbers.',
  look: 'Here is a fraction bar. Under it, the same amount with other numbers.', first: 'The bar', then: [/other numbers/, 'The fractions'],
  explain: 'Now the big button. Let us try two thirds. Watch every step!', example: [2, 3, 4],
  last: 'Last, New Numbers gives you a new problem: another fraction. Have fun!',
});
