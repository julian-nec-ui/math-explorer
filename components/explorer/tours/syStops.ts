// (it. 949, Julian) How to use for Systems of equations, as Pythagoras': the tabs, the board (the cards, the graph), the
// step delay, Explain to Me to the end (four examples), New Numbers
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-sy-board]');
const num = () => one('[data-sy-num]');

export const syStops = (): Stop[] => [
  { ...tabsStop('systems', 'First, the tabs on top. Now we are in Systems of Equations: two lines, one point on both.'), skip: () => !byText(/^Systems of Equations$/) },
  { find: () => els(board()),
    kid: 'Here are the two equations, on their cards. Beside them, the graph.',
    act: async a => {
      a.light(els(board()));
      if (!(await a.point(board(), 0.3, 0.45))) return false;
      a.caption('The equations');
      if (!(await a.at(/the graph/))) return false;
      a.caption('The graph');
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Four examples, one after the other. Watch the lines!',
    act: async a => {
      a.p().setExample('systems', [1], [0]);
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
  { ...short(newNumbersStop, 'Last, New Numbers gives you new systems every time. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
