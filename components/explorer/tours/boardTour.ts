// (refactor step D6) How to use for a subject with one board and New Numbers (Equal Fractions, Tenths, Ratios, Proportions, Pythagoras, Functions,
// Equations, Systems): the same five stops — the tabs, the board, the step delay, Explain to Me to its end, New Numbers. Each gives its own words
import type { MathOp } from '../../math/types';
import { explainHold, explainSpoken } from '../../math/shared';
import { byText, drum, els, one, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { DRAWN } from '../../draw/asked';
import { writeStops } from './writeStop';
import { drawStop } from './drawStop';
import { STOPS } from './addStops';
import { DELAY, balloonText, newNumbersStop, short, tabsStop } from './shared';

export type BoardTour = {
  op: MathOp;
  /** its tab, and how its board is marked (data-<board>-board): 'vo' = the wide card of grade 8 */
  name: RegExp; board: string;
  tabs: string;
  /** the board: what is said, the caption at first, then at a word the next one */
  look: string; first: string; then: [RegExp, string];
  explain: string; example: number[];
  last: string;
  /** (it. 1211) its own « Write it » */ writes?: boolean;
};

export const boardTour = ({ op, name, board: sel, tabs, look, first, then, explain, example, last, writes }: BoardTour): Stop[] => {
  const board = () => one(`[data-${sel}-board]`), num = () => one(`[data-${sel}-num]`), own = sel !== 'vo';
  return [
    { ...tabsStop(op, tabs), skip: () => !byText(name) },
    { find: () => els(own ? num() : board()),
      kid: look,
      act: async a => {
        a.light(own ? els(board(), num()) : els(board()));
        if (!(await a.point(board(), own ? 0.5 : 0.3, own ? 0.2 : 0.45))) return false;
        a.caption(first);
        if (!(await a.at(then[0]))) return false;
        a.caption(then[1]);
        if (!(await a.point(num()))) return false;
        if (!(await a.heard())) return false;
        a.caption(null);
        return a.wait(700);
      } },
    ...(DRAWN.has(op) ? [drawStop(op)] : []), ...(writes ? writeStops('x') : []),
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { find: STOPS[6].find, said: true,
      kid: explain,
      act: async a => {
        a.p().setExample(op, example, [0]);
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
    { ...short(newNumbersStop, last), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
  ];
};
