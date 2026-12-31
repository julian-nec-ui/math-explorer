// (it. 1222, 1223) How to use for Percents and Percent Change: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const pcStops = () => boardTour({
  op: 'percents', name: /^Percents$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Percents: parts of a hundred, and parts of any number.',
  look: 'Here is the picture. Next to it, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the little squares!', example: [7],
  last: 'Last, New Numbers gives you another percent. Have fun!',
});
export const chStops = () => boardTour({
  op: 'pchange', name: /^Percent Change$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Percent Change: what goes away, and what comes on top.',
  look: 'Here are the prices. Next to them, the working.', first: 'The prices', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the old price!', example: [7],
  last: 'Last, New Numbers gives you another price. Have fun!',
});
