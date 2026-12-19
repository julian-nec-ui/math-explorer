// (it. 950, Julian) How to use for Volume, as Systems': the tabs, the board (the shape, the formulas), the step delay,
// Explain to Me to the end (four examples: the cylinder, the cone poured in, the sphere; then one of each), New Numbers
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-vo-board]');
const num = () => one('[data-vo-num]');

export const voStops = (): Stop[] => [
  { ...tabsStop('volume', 'First, the tabs on top. Now we are in Volume: how much a cylinder, a cone and a sphere hold.'), skip: () => !byText(/^Volume$/) },
  { find: () => els(board()),
    kid: 'Here is the shape, see-through, with its radius and height. Beside it, the formulas.',
    act: async a => {
      a.light(els(board()));
      if (!(await a.point(board(), 0.3, 0.5))) return false;
      a.caption('The shape');
      if (!(await a.at(/the formulas/))) return false;
      a.caption('The formulas');
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Four examples, one after the other. Watch the water!',
    act: async a => {
      a.p().setExample('volume', [1], [0]);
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
  { ...short(newNumbersStop, 'Last, New Numbers gives you new shapes every time. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
