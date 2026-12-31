// (it. 1226, 1227) How to use for Angles and Parallel Lines: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const anStops = () => boardTour({
  op: 'angles', name: /^Angles$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Angles: how far an arm turns, and what angles make together.',
  look: 'Here is the angle. You can move its arm with your finger. Next to it, the working.', first: 'The angle', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the arm!', example: [7],
  last: 'Last, New Numbers gives you another angle. Have fun!',
});
export const paStops = () => boardTour({
  op: 'parallels', name: /^Parallel Lines$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Parallel Lines: their angles, and the angles in a triangle.',
  look: 'Here are the lines. You can move the one across with your finger. Next to it, the working.', first: 'The lines', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the angle!', example: [7],
  last: 'Last, New Numbers gives you another angle. Have fun!',
});
