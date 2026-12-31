// (it. 949, Julian) How to use for Systems of equations, as Pythagoras': the tabs, the board (the cards, the graph), the
// step delay, Explain to Me to the end (the first example), New Numbers
import { boardTour } from './boardTour';

export const syStops = () => boardTour({
  op: 'systems', writes: true, name: /^Systems of Equations$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Systems of Equations: two lines, one point on both.',
  look: 'Here are the two equations, on their cards. Beside them, the graph.', first: 'The equations', then: [/the graph/, 'The graph'],
  explain: 'Now the big button. One system, solved in three ways. Watch the lines!', example: [1],
  last: 'Last, New Numbers gives you new systems every time. Have fun!',
});
