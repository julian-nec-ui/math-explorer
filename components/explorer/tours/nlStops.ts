// (it. 1224) How to use for Number Line: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const nlStops = () => boardTour({
  op: 'numline', name: /^Number Line$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are on the Number Line: right of zero, and left of it too.',
  look: 'Here is the line. Next to it, the working.', first: 'The line', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the marble!', example: [7],
  last: 'Last, New Numbers gives you another number. Have fun!',
});
