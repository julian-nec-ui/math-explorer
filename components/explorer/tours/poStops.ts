// (it. 1230) How to use for Powers: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const poStops = () => boardTour({
  op: 'powers', name: /^Powers$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Powers: the same number, again and again, written short.',
  look: 'Here is the number, again and again. Next to it, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the numbers!', example: [7],
  last: 'Last, New Numbers gives you another power. Have fun!',
});
