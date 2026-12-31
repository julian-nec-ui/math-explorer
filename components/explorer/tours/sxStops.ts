// (it. 1218) How to use for Simplify Expressions: the tabs, the board, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const sxStops = () => boardTour({
  op: 'simplify', name: /^Simplify Expressions$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Simplify Expressions: the same thing, said in a shorter way.',
  look: 'Here are the tiles: a long one is an x, a small one is a 1. Next to them, the working.', first: 'The tiles', then: [/the working/, 'The working'],
  explain: 'Now the big button. Let’s do this one together. Watch the tiles!', example: [7],
  last: 'Last, New Numbers gives you other ones. Have fun!',
});
