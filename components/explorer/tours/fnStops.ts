// (it. 945, Julian) How to use for Functions, as Pythagoras': the tabs, the board (the machine, the table, the graph),
// the step delay, Explain to Me on f(x) = 2x + 1 to the end, New Numbers
import { boardTour } from './boardTour';

export const fnStops = () => boardTour({
  op: 'functions', name: /^Functions$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Functions: a rule that turns each number into another.',
  look: 'Here is the function machine and its table. Beside it, the graph.', first: 'The machine', then: [/the graph/, 'The graph'],
  explain: 'Now the big button. Let us try f of x equals 2x plus 1. Watch the machine!', example: [0],
  last: 'Last, New Numbers gives you another rule. Have fun!',
});
