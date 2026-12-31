// (it. 1217) How to use for Two-Step Inequalities: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const tiStops = () => boardTour({
  op: 'twoineq', name: /^Two-Step Inequalities$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Two-Step Inequalities: two moves, and we find all the numbers that work.',
  look: 'Here is the inequality as a balance that leans. Next to it, the working.', first: 'The balance', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s solve this one together. Watch the balance!', example: [7],
  last: 'Last, New Numbers gives you another inequality. Have fun!',
});
