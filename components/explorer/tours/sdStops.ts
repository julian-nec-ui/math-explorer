// (it. 1228, 1229) How to use for Scale Drawings and Transformations: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const sdStops = () => boardTour({
  op: 'scaledraw', name: /^Scale Drawings$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Scale Drawings: plans and maps, small on paper, big in real life.',
  look: 'Here is the drawing. Next to it, the working.', first: 'The drawing', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the plan!', example: [7],
  last: 'Last, New Numbers gives you another plan. Have fun!',
});
export const moStops = () => boardTour({
  op: 'moves', name: /^Transformations$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Transformations: a shape slides, folds over, turns and grows.',
  look: 'Here is the plane, with a triangle. You can move it with your finger. Next to it, the working.', first: 'The plane', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the triangle!', example: [7],
  last: 'Last, New Numbers gives you another triangle. Have fun!',
});
