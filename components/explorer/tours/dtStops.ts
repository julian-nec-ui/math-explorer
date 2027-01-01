// (it. 1234–1236) How to use for Data, Samples and Scatter Plots: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const dtStops = () => boardTour({
  op: 'data', name: /^Data$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Data: many answers to one question, and what they tell us.',
  look: 'Here are the answers, a dot for each. Next to them, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the dots!', example: [7],
  last: 'Last, New Numbers gives you other answers. Have fun!',
});
export const smStops = () => boardTour({
  op: 'samples', name: /^Samples$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Samples: we ask a few, and learn something about everyone.',
  look: 'Here are the people. Next to them, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the ones we ask!', example: [7],
  last: 'Last, New Numbers gives you other people. Have fun!',
});
export const spStops = () => boardTour({
  op: 'scatter', name: /^Scatter Plots$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Scatter Plots: two numbers for everyone, and a point for each.',
  look: 'Here are the points. Next to them, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the points!', example: [7],
  last: 'Last, New Numbers gives you another cloud. Have fun!',
});
