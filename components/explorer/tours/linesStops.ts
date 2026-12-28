// (it. 636, Julian) How to use for Slope & Lines — in the spirit of the other operations' tours: the same hand, balloon
// and voice, the hand moving only once the words have reached what it shows (a.at / a.heard). Its stops: the tabs, the
// Draw line | Read graph switch, the m and b drums (really turned), the step delay, Explain to Me on y = 2x + 3 to the
// end, Read graph with its Bigger numbers and (it. 704) Decimal switches, New Numbers. On a phone / tablet the step delay, the switch and
// Bigger numbers are on the board (under the buttons): found wherever they are shown
import { all, visible, els, drum, UP, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { drawStop } from './drawStop';
import { tabsStop, fullExplainStop, newNumbersStop, short, DELAY } from './shared';

const modeSwitch = () => visible(all('[aria-label^="Draw the line from m and b"]'));
const bigSwitch = () => visible(all('.mx-big').filter(e => /Bigger/.test(e.textContent ?? '')));
// (it. 704) Read graph's Decimal switch: fraction slopes
const decSwitch = () => visible(all('.mx-big').filter(e => /Decimal/.test(e.textContent ?? '')));
const mDrum = () => drum(/^m: /);
const bDrum = () => drum(/^b: /);

// a drum really turned up once, then back to where it was, the new value beside the hand
const turn = (which: 'n1' | 'n2', el: () => HTMLElement | null, word: RegExp, name: string): Stop['act'] => async a => {
  const p = a.p();
  const was = Number((which === 'n1' ? p.num1 : p.num2).digits.join('') || '0');
  a.onLeave(() => a.p().setLineValue(which, was));
  if (!(await a.point(el(), ...UP))) return false;
  if (!(await a.at(word))) return false;
  if (!(await a.tap())) return false;
  a.p().setLineValue(which, was + 1);
  a.caption(`${name} = ${was + 1}`);
  if (!(await a.wait(1600))) return false;
  if (!(await a.tap())) return false;
  a.p().setLineValue(which, was + 2);
  a.caption(`${name} = ${was + 2}`);
  if (!(await a.heard())) return false;
  if (!(await a.wait(900))) return false;
  a.caption(null);
  a.p().setLineValue(which, was);
  return a.wait(700);
};

export const linesStops = (): Stop[] => [
  tabsStop('lines', 'First, the tabs on top. Now we are in Slope & Lines: straight lines on a graph, y = mx + b.'),
  { find: () => els(modeSwitch()),
    kid: 'This switch chooses what we do. Draw line: we choose m and b, and we draw the line. Read graph: we get a line, and we find its m and b.',
    act: async a => {
      if (a.p().lineMode !== 'draw') a.p().chooseLineMode('draw');
      if (!(await a.point(modeSwitch(), 0.25, 0.5))) return false;
      if (!(await a.at(/Read graph/))) return false;
      if (!(await a.point(modeSwitch(), 0.75, 0.5))) return false;
      return a.heard();
    } },
  { find: () => els(mDrum()),
    kid: 'm is the slope: how steep the line is. A bigger m makes a steeper line. Let\'s turn its drum up.',
    act: turn('n1', mDrum, /turn its drum/i, 'm') },
  { find: () => els(bDrum()),
    kid: 'b is where the line starts, on the y-axis. A bigger b moves the line up. Let\'s turn it up too.',
    act: turn('n2', bDrum, /turn it up/i, 'b') },
  // (it. 1144) Draw it
  drawStop('lines'),
  // (the step delay: addition's stop, its drum wherever it is shown — on a phone it is on the board)
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  fullExplainStop('Now the big button. Let us try y = 2x + 3. Press Explain to Me, and I show you every step, to the end!', p => p.setExample('lines', [2], [3])),
  { find: () => els(modeSwitch(), bigSwitch(), decSwitch()),
    kid: 'Now Read graph: we get a line, and we find its equation from two points. Bigger numbers gives steeper lines with bigger numbers. And Decimal gives slopes that are fractions, like one half.',
    act: async a => {
      const wasBig = a.p().bigNumbers, wasDec = a.p().fracSlopes;
      a.onLeave(() => { a.p().chooseBigNumbers(wasBig); a.p().chooseFracSlopes(wasDec); a.p().chooseLineMode('draw'); });
      if (!(await a.point(modeSwitch(), 0.75, 0.5))) return false;
      if (!(await a.at(/Read graph/))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseLineMode('read');
      if (!(await a.wait(1400))) return false;
      if (!(await a.at(/Bigger numbers/))) return false;
      if (!(await a.point(bigSwitch(), 0.15, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseBigNumbers(true);
      if (!(await a.wait(1600))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseBigNumbers(false);
      // (it. 704) Decimal: on, a fraction slope shown, then off again
      if (!(await a.at(/Decimal/))) return false;
      if (!(await a.point(decSwitch(), 0.15, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseFracSlopes(true);
      if (!(await a.wait(1600))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseFracSlopes(false);
      if (!(await a.heard())) return false;
      if (!(await a.wait(900))) return false;
      // (back to Draw line for the last stop)
      if (!(await a.point(modeSwitch(), 0.25, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseLineMode('draw');
      return a.wait(1000);
    } },
  newNumbersStop,
];
