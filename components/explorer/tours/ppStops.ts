// (it. 913, Julian) How to use for Proportions, in the spirit of Place Value's tour: the same hand, balloon and voice.
// Its stops: the tabs, the board (the table, the graph, y = kx under them), the step delay, Explain to Me
// on y = 3x to the end, New Numbers. (No drums or switches: k and a story come with New Numbers)
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-pp-board]');
const num = () => one('[data-pp-num]');

export const ppStops = (): Stop[] => [
  { ...tabsStop('proportions', 'First, the tabs on top. Now we are in Proportions: y is always k times x.'), skip: () => !byText(/^Proportions$/) },
  { find: () => els(num()),
    kid: 'Here is a table of x and y. Beside it, the graph.',
    act: async a => {
      a.light(els(board(), num()));
      if (!(await a.point(board(), 0.5, 0.2))) return false;
      a.caption('The table');
      if (!(await a.at(/the graph/))) return false;
      a.caption('The graph');
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Let us try 3 dollars a pound. Watch every step!',
    act: async a => {
      a.p().setExample('proportions', [3, 0], [0]);
      if (!(await a.wait(900))) return false;
      const btn = byText(/^Explain to Me$/);
      if (!(await a.point(btn))) return false;
      a.light(els(btn));
      if (!(await a.wait(1300))) return false;
      if (!(await a.tap())) return false;
      a.hide();
      a.explain.start();
      const area = one('.steps-scroll');
      a.light(els(area), area);
      if (!(await a.until(() => /Done!/.test(balloonText()), 120000))) return false;
      const release = explainHold();
      const heard = await explainSpoken(TOUR_SPOKEN_MS);
      const ok = await a.wait(heard ? 900 : 3000);
      a.explain.stop();
      release();
      return ok && a.wait(700);
    } },
  { ...short(newNumbersStop, 'Last, New Numbers gives you a new problem: another k and a new story. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
