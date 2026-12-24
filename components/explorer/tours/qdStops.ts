// (it. 1064) How to use for Quadratic equations: the five cases on tabs, the curve, a number tried, the lines, then Explain to Me, New Numbers
import { one, all, els, drum, byText, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { bringLines, press, slide, tabRow, voStops, workLines } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const tabN = (i: number) => one(`[data-vo-tab="${i}"]`);
const bar = () => one('[data-try-x]') as HTMLInputElement | null;
const ln = (id: string) => all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null;

export const qdStops = (): Stop[] => {
  const vo = voStops('quadratic');
  return [
    { ...tabsStop('quadratic', 'First, the tabs on top. Now we are in Quadratic Equations: x squared, two answers, one or none.'), skip: () => !byText(/^Quadratic Equations$/) },
    { find: () => els(tabRow()),
      kid: 'Five cases: x squared equals a number, two numbers, x in both, the formula, and one or none. Let us pick the first one.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, i] of [[/equals a number/, 0], [/two numbers/, 1], [/x in both/, 2], [/the formula/, 3], [/one or none/, 4]] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tabN(i)))) return false;
        }
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, tabN(0)))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1500);
      } },
    { find: () => els(fig()),
      kid: 'Here is the curve of the equation. Its answers are where it meets the x axis.',
      act: async a => { a.light(els(fig())); if (!(await a.point(fig(), 0.5, 0.5))) return false; return a.heard(); } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null),
      kid: 'Here we roll a ball along the curve. Where it touches the axis, the left side is zero: that x is an answer.',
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
      kid: 'Here it is worked out: the steps, the answers, and a check.',
      act: async a => {
        if (!(await bringLines(a))) return false;
        if (!(await a.point(ln('s0'), 0.5, 0.6))) return false;
        if (!(await a.at(/the answer/))) return false;
        if (!(await a.point(ln('ans'), 0.5, 0.6))) return false;
        if (!(await a.at(/a check/))) return false;
        if (!(await a.point(ln('chk'), 0.5, 0.6))) return false;
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It finds the answers and drops them onto the axis as the voice speaks. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new numbers every time. Have fun!' },
  ];
};
