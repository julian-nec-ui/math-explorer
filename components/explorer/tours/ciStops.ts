// (it. 1219) How to use for Circles: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const ciStops = () => boardTour({
  op: 'circles', name: /^Circles$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Circles: how far it is around, and how much is inside.',
  look: 'Here is the circle. Next to it, the working.', first: 'The circle', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the circle!', example: [7],
  last: 'Last, New Numbers gives you another circle. Have fun!',
});
