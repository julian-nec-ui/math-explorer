// (it. 913, Julian) How to use for Proportions, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the table, the graph, y = kx under them), the step delay, Explain to Me
// on y = 3x to the end, New Numbers. (No drums or switches: k and a story come with New Numbers)
import { boardTour } from './boardTour';

export const ppStops = () => boardTour({
  op: 'proportions', name: /^Proportions$/, board: 'pp',
  tabs: 'First, the tabs on top. Now we are in Proportions: y is always k times x.',
  look: 'Here is a table of x and y. Beside it, the graph.', first: 'The table', then: [/the graph/, 'The graph'],
  explain: 'Now the big button. Let us try 3 dollars a pound. Watch every step!', example: [3, 0],
  last: 'Last, New Numbers gives you a new problem: another k and a new story. Have fun!',
});
