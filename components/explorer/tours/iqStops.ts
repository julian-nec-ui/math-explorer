// (it. 1031) How to use for Inequalities: the four signs and the minus, the balance and the line, a number tried, the lines, then
// Explain to Me, New Numbers
import { one, all, els, drum, byText, type Stop } from '../tourHelpers';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { bringLines, press, slide, tab, tabRow, voStops, workLines } from './voStops';

const fig = () => one('[data-wand-zone="figure"]');
const bar = () => one('[data-try-x]') as HTMLInputElement | null;
const ln = (id: string) => all(`[data-vo-line="${id}"]`)[0] as HTMLElement | undefined ?? null;

export const iqStops = (): Stop[] => {
  const vo = voStops('inequal');
  return [
    { ...tabsStop('inequal', 'First, the tabs on top. Now we are in Inequalities: like an equation, but one side is bigger.'), skip: () => !byText(/^Inequalities$/) },
    { find: () => els(tabRow()),
      kid: 'There are four signs: at least, more than, at most, and less than. The last tab has a minus before the x. Let us pick the first one.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, name] of [[/at least,/, 'At least'], [/more than,/, 'More than'], [/at most,/, 'At most'], [/less than\./, 'Less than'], [/a minus/, 'Minus x']] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tab(name)))) return false;
        }
        if (!(await a.at(/pick the first/))) return false;
        if (!(await press(a, tab('At least')))) return false;
        if (!(await a.heard())) return false;
        return a.wait(2000);
      } },
    { find: () => els(fig()),
      kid: 'Here is the inequality, and the balance: it leans to the heavy side. Under it, the answer on the number line.',
      act: async a => {
        a.light(els(fig()));
        if (!(await a.point(fig(), 0.5, 0.08))) return false;
        if (!(await a.at(/the balance/))) return false;
        if (!(await a.point(fig(), 0.5, 0.36))) return false;
        if (!(await a.at(/the answer/))) return false;
        if (!(await a.point(fig(), 0.62, 0.8))) return false;
        return a.heard();
      } },
    { find: () => els(bar()?.closest('label') as HTMLElement | null, fig()),
      kid: 'And here we try a number. Move the slider: the boxes get heavier or lighter, the balance leans, and the marble falls in the answer, or out of it.',
      act: async a => {
        a.light(els(bar()?.closest('label') as HTMLElement | null, fig()));
        if (!(await a.at(/Move the slider/))) return false;
        if (!(await a.point(bar(), 0.5, 0.5))) return false;
        const from = Number(bar()?.value ?? 0), lo = Number(bar()?.min ?? 0), hi = Number(bar()?.max ?? 0);
        a.press(true);
        if (!(await slide(a, bar(), lo, 2400))) return false;
        if (!(await slide(a, bar(), hi - 1, 3000))) return false;
        if (!(await slide(a, bar(), from, 1500))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: workLines,
      kid: 'Here it is solved, line by line. Then the answer, and the interval.',
      act: async a => {
        if (!(await bringLines(a))) return false;
        if (!(await a.point(ln('q'), 0.5, 0.6))) return false;
        if (!(await a.at(/line by line/))) return false;
        if (!(await a.point(ln('m2'), 0.5, 0.6))) return false;
        if (!(await a.at(/the answer/))) return false;
        if (!(await a.point(ln('x'), 0.5, 0.6))) return false;
        if (!(await a.at(/the interval/))) return false;
        if (!(await a.point(ln('iv'), 0.5, 0.6))) return false;
        return a.heard();
      } },
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It solves the inequality that is on the board, step by step, puts the answer on the line, and tries two numbers. Watch!' },
    { ...vo[10], kid: 'Last, New Numbers gives you new inequalities every time. Have fun!' },
  ];
};
