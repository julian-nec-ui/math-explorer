// (it. 1209) How to use for Two-Step Equations: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const tsStops = () => boardTour({
  op: 'twostep', writes: true, name: /^Two-Step Equations$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Two-Step Equations: two moves, and we find the number x.',
  look: 'Here is the equation as a balance. Next to it, the working.', first: 'The balance', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s solve this one together. Watch the balance!', example: [7],
  last: 'Last, New Numbers gives you another equation. Have fun!',
});
