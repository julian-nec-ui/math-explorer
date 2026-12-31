// (it. 1220) How to use for Boxes: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const bxStops = () => boardTour({
  op: 'boxes', name: /^Boxes$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Boxes: how much fits in, and how much paper covers them.',
  look: 'Here is the box. Next to it, the working.', first: 'The box', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the box!', example: [7],
  last: 'Last, New Numbers gives you another box. Have fun!',
});
