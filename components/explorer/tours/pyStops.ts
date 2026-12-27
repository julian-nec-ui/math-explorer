// (it. 943, Julian) How to use for Pythagoras, as Proportions': the same hand, balloon and voice. Its stops: the tabs,
// the board (the squares on the sides, the working beside it), the step delay, Explain to Me on 6 · 8 · 10 to the
// end, New Numbers. (No drums or switches: the triangle comes with New Numbers)
import { boardTour } from './boardTour';

export const pyStops = () => boardTour({
  op: 'pythagoras', name: /^Pythagoras$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Pythagoras: the sides of a right triangle.',
  look: 'Here is a right triangle, with a square on each side. Beside it, the working.', first: 'The squares', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let us try legs 6 and 8. Watch the little squares!', example: [1],
  last: 'Last, New Numbers gives you another right triangle. Have fun!',
});
