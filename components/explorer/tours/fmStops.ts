// (it. 1061) How to use for Short formulas: the four formulas on tabs, the area, a number tried, the lines, then Explain to Me, New Numbers
import { one, all, els, drum, byText, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { bringLines, press, slide, tabRow, voStops, workLines } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const tabN = (i: number) => one(`[data-vo-tab="${i}"]`);
const bar = () => one('[data-try-x]') as HTMLInputElement | null;
const ln = (id: string) => all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null;

export const fmStops = (): Stop[] => {
  const vo = voStops('formulas');
  return [
    { ...tabsStop('formulas', 'First, the tabs on top. Now we are in Short Formulas: products we meet so often that we learn them by heart.'), skip: () => !byText(/^Short Formulas$/) },
    { find: () => els(tabRow()),
      kid: 'Four formulas: the square of a sum, the square of a difference, the difference of two squares, and two brackets with x. Let us pick the first one.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, i] of [[/square of a sum/, 0], [/square of a difference/, 1], [/two squares/, 2], [/brackets/, 3]] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tabN(i)))) return false;
        }
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, tabN(0)))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } },
    { find: () => els(fig()),
      kid: 'Each formula is drawn as an area: a square, or a rectangle, cut into pieces. The formula is the sum of the pieces.',
      act: async a => { a.light(els(fig())); if (!(await a.point(fig(), 0.5, 0.5))) return false; return a.heard(); } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null),
      kid: 'Here we try a number for x. Both sides always give the same number.',
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null));
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? 3), lo = Number(bar()?.min ?? 1), hi = Number(bar()?.max ?? 9);
        a.press(true);
        if (!(await slide(a, bar(), hi, 2200))) return false;
        if (!(await slide(a, bar(), lo, 2200))) return false;
        if (!(await slide(a, bar(), from, 1200))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: workLines,
      kid: 'Here it is worked out: the pieces, the answer, the rule with letters, and a check.',
      act: async a => {
        if (!(await bringLines(a))) return false;
        if (!(await a.point(ln('pc'), 0.5, 0.6))) return false;
        if (!(await a.at(/the answer/))) return false;
        if (!(await a.point(ln('ans'), 0.5, 0.6))) return false;
        if (!(await a.at(/the rule/))) return false;
        if (!(await a.point(ln('rule'), 0.5, 0.6))) return false;
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It draws the formula piece by piece, as the voice speaks. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new numbers every time. Have fun!' },
  ];
};
