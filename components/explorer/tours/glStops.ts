// (it. 1237) How to use for GCF & LCM: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const glStops = () => boardTour({
  op: 'gcflcm', name: /^GCF & LCM$/, board: 'vo',
  tabs: 'First, the tabs on top. Here we look at what two numbers have in common.',
  look: 'Here is the number, laid out in rows. Next to it, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the squares!', example: [7],
  last: 'Last, New Numbers gives you other numbers. Have fun!',
});
