// (it. 1210) How to use for One-Step Equations: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const osStops = () => boardTour({
  op: 'onestep', writes: true, name: /^One-Step Equations$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in One-Step Equations: one move, and we find the number x.',
  look: 'Here is the equation as a balance. Next to it, the working. Move x under the balance, and see when it is level.', first: 'The balance', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s find x together. Watch the balance!', example: [7],
  last: 'Last, New Numbers gives you another equation. Have fun!',
});
