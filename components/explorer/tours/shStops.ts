// (it. 1144) How to use for Flat Shapes: the tabs, the board, Draw it, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const shStops = () => boardTour({
  op: 'shapes', name: /^Flat Shapes$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Flat Shapes: how far it is around a shape, and how much is inside.',
  look: 'Here is the shape with its sizes. Beside it, the working.', first: 'The shape', then: [/the working/, 'The working'],
  explain: 'Now the big button. It measures around the shape, then fills it with little squares. Watch!', example: [7],
  last: 'Last, New Numbers gives you new sizes. Have fun!',
});
