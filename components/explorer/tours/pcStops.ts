// (it. 1222) How to use for Percents: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const pcStops = () => boardTour({
  op: 'percents', name: /^Percents$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Percents: parts of a hundred, and parts of any number.',
  look: 'Here is the picture. Next to it, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the little squares!', example: [7],
  last: 'Last, New Numbers gives you another percent. Have fun!',
});
