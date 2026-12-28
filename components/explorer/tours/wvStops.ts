// (it. 1144) How to use for Sine & Cosine: the tabs, the board, Draw it, the step delay, Explain to Me, New Numbers
import { boardTour } from './boardTour';

export const wvStops = () => boardTour({
  op: 'waves', name: /^Sine & Cosine$/, board: 'vo',
  tabs: 'First, the tabs on top. Now we are in Sine and Cosine: a point goes around a circle, and its height makes a wave.',
  look: 'Here is the circle, and the wave it makes. Beside them, the working.', first: 'The circle and the wave', then: [/the working/, 'The working'],
  explain: 'Now the big button. Watch the point go around, and the wave being drawn!', example: [7],
  last: 'Last, New Numbers gives you new waves. Have fun!',
});
