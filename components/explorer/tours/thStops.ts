// (it. 904, Julian) How to use for Tenths & Hundredths, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the square, the chart, the number line, the decimal under them), the step delay, Explain to Me
// on 0.47 to the end, New Numbers. (No drums or switches: a decimal comes with New Numbers)
import { boardTour } from './boardTour';

export const thStops = () => boardTour({
  op: 'tenths', name: /^Tenths & Hundredths$/, board: 'th',
  tabs: 'First, the tabs on top. Now we are in Tenths and Hundredths: what decimals mean.',
  look: 'Here is one whole, cut into 100 small squares. Beside it, the places, and the number line.', first: 'One whole', then: [/the places/, 'The decimal'],
  explain: 'Now the big button. Let us try 0.47. Watch every step!', example: [4, 7],
  last: 'Last, New Numbers gives you a new problem: another decimal. Have fun!',
});
