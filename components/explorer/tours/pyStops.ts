// (it. 943, Julian) How to use for Pythagoras, as Proportions': the same hand, balloon and voice. Its stops: the tabs,
// the board (the squares on the sides, the working beside it), the step delay, Explain to Me on 6 · 8 · 10 to the
// end, New Numbers. (No drums or switches: the triangle comes with New Numbers)
import { one, els, drum, byText, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

const board = () => one('[data-py-board]');
const num = () => one('[data-py-num]');

export const pyStops = (): Stop[] => [
  { ...tabsStop('pythagoras', 'First, the tabs on top. Now we are in Pythagoras: the sides of a right triangle.'), skip: () => !byText(/^Pythagoras$/) },
  { find: () => els(board()),
    kid: 'Here is a right triangle, with a square on each side. Beside it, the working.',
    act: async a => {
      a.light(els(board()));
      if (!(await a.point(board(), 0.3, 0.45))) return false;
      a.caption('The squares');
      if (!(await a.at(/the working/))) return false;
      a.caption('The working');
      if (!(await a.point(num()))) return false;
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. Let us try legs 6 and 8. Watch the little squares!',
    act: async a => {
      a.p().setExample('pythagoras', [1], [0]);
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
  { ...short(newNumbersStop, 'Last, New Numbers gives you another right triangle. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
