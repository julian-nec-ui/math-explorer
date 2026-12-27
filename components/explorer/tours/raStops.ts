// (it. 910, Julian) How to use for Ratios, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the groups, the ratio table, the double number line, the ratio under them), the step delay, Explain to Me
// on 3 : 2 to the end, New Numbers. (No drums or switches: a ratio comes with New Numbers)
import { boardTour } from './boardTour';

export const raStops = () => boardTour({
  op: 'ratios', name: /^Ratios$/, board: 'ra',
  tabs: 'First, the tabs on top. Now we are in Ratios: comparing two amounts.',
  look: 'Here are groups of marbles and stars. Under them, the ratio table and the number lines.', first: 'The groups', then: [/ratio table/, 'The ratio'],
  explain: 'Now the big button. Let us try 3 to 2. Watch every step!', example: [3, 2],
  last: 'Last, New Numbers gives you a new problem: another ratio. Have fun!',
});
