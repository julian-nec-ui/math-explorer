// (it. 1027) How to use for Areas of solids: Volume's tour (the same board), with what is new here — the net: Unfold it,
// Fold it up, the slider that stops it on the way — and its own working; then the step delay, Explain to Me, New Numbers
import { one, els, drum, byText, type Stop } from '../tourHelpers';
import { drawStop } from './drawStop';
import { STOPS } from './addStops';
import { tabsStop, short, DELAY } from './shared';
import { num, press, shape, slide, slider, tab, tabRow, triLine, voStops } from './voStops';

const net = () => one('[data-vo-net]');
const go = () => one('[data-vo-net-go]');
const bar = () => (net()?.querySelector('input[type="range"]') as HTMLInputElement | null) ?? null;

export const arStops = (): Stop[] => {
  const vo = voStops('areas');
  return [
    { ...tabsStop('areas', 'First, the tabs on top. Now we are in Areas of Solids: how much paper covers a cylinder, a cone, a sphere, a cube and a pyramid.'), skip: () => !byText(/^Areas( of Solids)?$/) },
    { find: () => els(tabRow()),
      kid: 'These five tabs are the shapes: the cylinder, the cone, the sphere, the cube and the pyramid. Tap one, and the board shows that shape. Let us pick the cube.',
      act: async a => {
        a.light(els(tabRow()));
        for (const [re, name] of [[/the cylinder/, 'Cylinder'], [/the cone,/, 'Cone'], [/the sphere/, 'Sphere'], [/the cube and/, 'Cube'], [/the pyramid\./, 'Pyramid']] as const) {
          if (!(await a.at(re))) return false;
          if (!(await a.point(tab(name)))) return false;
        }
        if (!(await a.at(/pick the cube/))) return false;
        if (!(await press(a, tab('Cube')))) return false;
        if (!(await a.heard())) return false;
        return a.wait(1200);
      } },
    { find: () => els(net(), shape()),
      kid: 'This is the special button here: Unfold it. The cube opens like a box, until it lies flat. That is its net. Press it again, and it folds up. Or move the slider, and stop it anywhere on the way.',
      act: async a => {
        a.light(els(net(), shape()));
        if (!(await a.point(go()))) return false;
        if (!(await a.at(/opens like a box/))) return false;
        if (!(await press(a, go()))) return false;
        if (!(await a.at(/Press it again/))) return false;
        if (!(await a.wait(1200))) return false;
        if (!(await press(a, go()))) return false;
        if (!(await a.at(/move the slider/))) return false;
        if (!(await a.wait(2600))) return false;
        if (!(await a.point(bar(), 0.1, 0.5))) return false;
        a.press(true);
        if (!(await slide(a, bar(), 550, 2600))) return false;
        if (!(await slide(a, bar(), 0, 1600))) return false;
        a.press(false);
        return a.heard();
      } },
    { find: () => els(shape()),
      kid: 'Closed or open, grab it and drag: it turns any way you like.',
      act: async a => {
        a.light(els(shape()));
        if (!(await a.at(/grab it/))) return false;
        if (!(await a.point(shape(), 0.45, 0.5))) return false;
        a.press(true);
        a.caption('Drag');
        const y = Number(slider('Y')?.value ?? 0);
        if (!(await a.point(shape(), 0.65, 0.5))) return false;
        if (!(await slide(a, slider('Y'), y + 70, 1500))) return false;
        if (!(await a.point(shape(), 0.4, 0.5))) return false;
        if (!(await slide(a, slider('Y'), y, 1500))) return false;
        a.press(false);
        a.caption(null);
        return a.heard();
      } },
    vo[4], vo[5],
    { find: () => els(num()), skip: () => !num(),
      kid: 'Now the cone. Here is the working, line by line: Pythagoras for the slanted height s, the side, the base, and the area. Each piece has the colour it has on the net. A line with a little triangle can be tapped: its triangle comes out of the shape.',
      act: async a => {
        if (!(await press(a, tab('Cone')))) return false;
        if (!(await a.wait(900))) return false;
        a.light(els(num()));
        if (!(await a.point(num(), 0.5, 0.2))) return false;
        if (!(await a.at(/the side/))) return false;
        if (!(await a.point(num(), 0.5, 0.5))) return false;
        if (!(await a.at(/and the area/))) return false;
        if (!(await a.point(num(), 0.5, 0.8))) return false;
        if (!(await a.at(/can be tapped/))) return false;
        if (!(await press(a, triLine('D'), 0.15, 0.5))) return false;
        if (!(await a.heard())) return false;
        return a.wait(4200);
      } },
    drawStop('areas'),
    { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
    { ...vo[9], kid: 'Now the big button. It explains the shape that is on the board, step by step: its lines, then it opens it flat, measures every piece, and adds them up. Watch!' },
    vo[10],
  ];
};
