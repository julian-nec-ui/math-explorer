// (it. 946, Julian) How to use for Equations, as Pythagoras': the tabs, the board (the balance, the working under it),
// the step delay, Explain to Me on 5x + 1 = 3x + 11 to the end (it. 1207: x on both sides), New Numbers
import { boardTour } from './boardTour';

export const eqStops = () => boardTour({
  op: 'equations', writes: true, name: /^Equations$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Equations: finding the number x.',
  look: 'Here is the equation as a balance. Next to it, the working.', first: 'The balance', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let us solve an equation with x on both sides. Watch the balance!', example: [0],
  last: 'Last, New Numbers gives you another equation. Have fun!',
});
