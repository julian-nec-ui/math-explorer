// (it. 1226) How to use for Angles: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const anStops = () => boardTour({
  op: 'angles', name: /^Angles$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Angles: how far an arm turns, and what angles make together.',
  look: 'Here is the angle. You can move its arm with your finger. Next to it, the working.', first: 'The angle', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the arm!', example: [7],
  last: 'Last, New Numbers gives you another angle. Have fun!',
});
