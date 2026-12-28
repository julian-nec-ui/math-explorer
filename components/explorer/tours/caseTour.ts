// (refactor step D6) How to use for a subject of the common board (boardShell) with cases — on cards (Like Terms, Algebraic Fractions, Square
// Roots) or on tabs (Short Formulas, Factoring, Quadratic Equations): the tabs on top, the cases, the figure, a number tried, the worked lines, then
// Volume's last stops (Explain to Me, New Numbers). Each gives its own words
import type { MathOp } from '../../math/types';
import { byText, card, cards, drum, els, fig, lineOf, type Stop, tabN, tryBar as bar } from '../tourHelpers';
import { DRAWN } from '../../draw/asked';
import { drawStop } from './drawStop';
import { STOPS } from './addStops';
import { DELAY, short, tabsStop } from './shared';
import { bringLines, press, slide, tabRow, voStops, workLines } from './voStops';

/** where on the figure, and the word waited for before going there */
type At = [x: number, y: number, word?: RegExp];
export type CaseTour = {
  op: MathOp; name: RegExp; tabs: string;
  /** the cases: on cards (no `words`), or on tabs, each pointed at when it is named */
  cases: string; words?: RegExp[];
  figure: string; points: At[];
  /** the number tried: where the bar goes (`to`: [place, ms]; not given: its end, its start), then back to where it was (`was`: if it cannot be read; `span` too) */
  tried: string; was: number; span?: [number, number]; to?: [number, number][];
  /** the worked lines pointed at, each after its word (the first at once) */
  lines: string; line: [string, RegExp?][];
  explain: string;
};

export const caseTour = ({ op, name, tabs, cases, words, figure, points, tried, was, span: [lo0, hi0] = [0, 0], to, lines, line, explain }: CaseTour): Stop[] => {
  const vo = voStops(op);
  return [
    { ...tabsStop(op, tabs), skip: () => !byText(name) },
    words ? { find: () => els(tabRow()),
      kid: cases,
      act: async a => {
        a.light(els(tabRow()));
        for (const [i, re] of words.entries()) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tabN(i)))) return false;
        }
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, tabN(0)))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } } : { find: () => els(cards()),
      kid: cases,
      act: async a => {
        a.light(els(cards()));
        if (!(await a.point(cards(), 0.5, 0.35))) return false;
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, card(0)))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } },
    { find: () => els(fig()),
      kid: figure,
      act: async a => {
        a.light(els(fig()));
        for (const [x, y, word] of points) {
          if (word && !(await a.at(word))) return false;
          if (!(await a.point(fig(), x, y))) return false;
        }
        return a.heard();
      } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null),
      kid: tried,
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null));
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? was), lo = Number(bar()?.min ?? lo0), hi = Number(bar()?.max ?? hi0);
        a.press(true);
        for (const [v, ms] of to ?? [[hi, 2200], [lo, 2200]]) if (!(await slide(a, bar(), v, ms))) return false;
        if (!(await slide(a, bar(), from, 1200))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: workLines,
      kid: lines,
      act: async a => {
        if (!(await bringLines(a))) return false;
        for (const [id, word] of line) {
          if (word && !(await a.at(word))) return false;
          if (!(await a.point(lineOf(id), 0.5, 0.6))) return false;
        }
        return a.heard();
      } },
    ...(DRAWN.has(op) ? [drawStop(op)] : []),
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: explain },
    { ...vo[10], kid: 'Last, New Numbers gives you new numbers every time. Have fun!' },
  ];
};
