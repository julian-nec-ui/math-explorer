// (it. 1230, 1231) How to use for Powers and Scientific Notation: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const poStops = () => boardTour({
  op: 'powers', name: /^Powers$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Powers: the same number, again and again, written short.',
  look: 'Here is the number, again and again. Next to it, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the numbers!', example: [7],
  last: 'Last, New Numbers gives you another power. Have fun!',
});
export const snStops = () => boardTour({
  op: 'scinot', name: /^Scientific Notation$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Scientific Notation: very big and very small numbers, written short.',
  look: 'Here are two powers. Next to them, the working.', first: 'The picture', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s look at this one together. Watch the numbers!', example: [7],
  last: 'Last, New Numbers gives you others. Have fun!',
});
