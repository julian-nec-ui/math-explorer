// (it. 950, Julian) How to use for Volume, as Systems': the tabs, the board (the shape, the formulas), the step delay,
// Explain to Me to the end (it. 959: the shape on the board only), New Numbers
// (it. 996, Julian: "very little is shown — go into it and explain what every button does, how it moves") the whole board,
// control by control, each one really used as the voice names it: the five shape tabs, the pyramid's bases, turning the
// shape (drag, the X / Y / Z sliders), Back to the start, Spin slowly, Top view / Side view, Spin around, the formula
// lines and their right triangles, How it is built (Build it, start to end), then the step delay, Explain to Me, New Numbers
import { one, all, els, drum, byText, type Act, type Stop, TOUR_SPOKEN_MS } from '../tourHelpers';
import { explainHold, explainSpoken, type MathOp } from '../../math/shared';
import { STOPS } from './addStops';
import { tabsStop, newNumbersStop, short, balloonText, DELAY } from './shared';

export const num = () => one('[data-vo-num]');
/** (it. 1068) the lines under the picture, all of them lit (only the first and the last: the long ones between were cut at the sides), and
 *  brought to the middle of the screen, clear of the tour's bar */
export const workLines = () => { const l = all('[data-vo-num] [data-vo-line]') as HTMLElement[]; return l.length ? l : els(num()); };
export const bringLines = async (a: Act): Promise<boolean> => { num()?.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (!(await a.wait(800))) return false; a.light(workLines()); return true; };
export const shape = () => one('[data-vo-spin]');
const controls = () => one('[data-vo-controls]');
const build = () => one('[data-vo-build]');
export const tab = (name: string) => all('[data-vo-tab]').find(b => b.textContent?.trim().startsWith(name)) as HTMLElement | undefined ?? null;
export const tabRow = () => (one('[data-vo-tab]')?.parentElement as HTMLElement | null) ?? null;
const nextBase = () => one('[aria-label="Next base"]');
const prevBase = () => one('[aria-label="Previous base"]');
const bases = () => one('[data-vo-bases]');
export const slider = (k: 'X' | 'Y' | 'Z') => one(`input[aria-label="turn around ${k}"]`) as HTMLInputElement | null;
export const ctrlBtn = (re: RegExp) => (controls() ? [...controls()!.querySelectorAll('button')].find(b => re.test(b.textContent?.trim() ?? '')) as HTMLElement | undefined : undefined) ?? null;
const wayBtn = (name: string) => (build() ? [...build()!.querySelectorAll('button')].find(b => b.textContent?.trim() === name) as HTMLElement | undefined : undefined) ?? null;
const goBtn = () => one('[data-vo-build-go]');
const building = () => !!goBtn()?.querySelector('span:not(.invisible) .rounded-\\[2px\\]');
export const triLine = (k: string) => one(`[data-vo-line="${k}"]`);

// a slider really moved, smoothly, from where it is to `to` degrees (React hears the input events)
export const slide = async (a: Act, el: HTMLInputElement | null, to: number, ms = 1400): Promise<boolean> => {
  if (!el) return true;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  const from = Number(el.value), n = Math.max(1, Math.round(ms / 40));
  for (let i = 1; i <= n; i++) {
    const x = i / n, e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    set?.call(el, String(Math.round(from + (to - from) * e)));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    if (!(await a.wait(40))) return false;
  }
  return true;
};
// the hand goes to a control, taps it, and it is really pressed
export const press = async (a: Act, el: HTMLElement | null, fx = 0.5, fy = 0.5): Promise<boolean> => {
  if (!el) return true;
  if (!(await a.point(el, fx, fy))) return false;
  if (!(await a.tap())) return false;
  el.click();
  return true;
};

export const voStops = (op: MathOp = 'volume'): Stop[] => [
  { ...tabsStop('volume', 'First, the tabs on top. Now we are in Volume: how much a cylinder, a cone, a sphere, a cube and a pyramid hold.'), skip: () => !byText(/^Volume$/) },
  { find: () => els(tabRow()),
    kid: 'These five tabs are the shapes: the cylinder, the cone, the sphere, the cube and the pyramid. Tap one, and the board shows that shape, with its own formulas. Let us pick the cone. And now the pyramid.',
    act: async a => {
      a.light(els(tabRow()));
      for (const [re, name] of [[/the cylinder/, 'Cylinder'], [/the cone,/, 'Cone'], [/the sphere/, 'Sphere'], [/the cube/, 'Cube'], [/the pyramid\./, 'Pyramid']] as const) {
        if (!(await a.at(re))) return false;
        if (!(await a.point(tab(name)))) return false;
      }
      if (!(await a.at(/pick the cone/))) return false;
      if (!(await press(a, tab('Cone')))) return false;
      if (!(await a.at(/now the pyramid/))) return false;
      if (!(await press(a, tab('Pyramid')))) return false;
      if (!(await a.heard())) return false;
      return a.wait(1200);
    } },
  { find: () => els(bases()),
    kid: 'A pyramid can stand on different bases. These cards choose it: a square, a rectangle, a rhombus, a parallelogram, a triangle, a pentagon or a hexagon. The red arrows, the dots under them, or a swipe on the cards, move to the next base. Let us see the rectangle. Then the rhombus. And back to the square.',
    act: async a => {
      a.light(els(bases()));
      if (!(await a.point(bases(), 0.5, 0.3))) return false;
      if (!(await a.at(/The red arrows/))) return false;
      if (!(await a.point(nextBase()))) return false;
      if (!(await a.at(/the dots/))) return false;
      if (!(await a.point(nextBase()?.parentElement ?? null))) return false;
      if (!(await a.at(/see the rectangle/))) return false;
      if (!(await press(a, nextBase()))) return false;
      if (!(await a.at(/the rhombus\./))) return false;
      if (!(await press(a, nextBase()))) return false;
      if (!(await a.at(/back to the square/))) return false;
      if (!(await press(a, prevBase()))) return false;
      if (!(await a.wait(500))) return false;
      if (!(await press(a, prevBase()))) return false;
      if (!(await a.heard())) return false;
      return a.wait(1200);
    } },
  { find: () => els(shape()),
    kid: 'Here is the pyramid, in 3D. Grab it and drag: it turns any way you like. Inside it, the height h, and the lines that lead to the edge e and to the slanted height s. We find them with Pythagoras.',
    act: async a => {
      a.light(els(shape()));
      if (!(await a.point(shape(), 0.45, 0.5))) return false;
      if (!(await a.at(/Grab it/))) return false;
      a.press(true);
      a.caption('Drag');
      if (!(await a.point(shape(), 0.65, 0.5))) return false;
      if (!(await slide(a, slider('Y'), Number(slider('Y')?.value ?? 0) + 70, 1500))) return false;
      if (!(await a.point(shape(), 0.4, 0.5))) return false;
      if (!(await slide(a, slider('Y'), Number(slider('Y')?.value ?? 0) - 70, 1500))) return false;
      a.press(false);
      a.caption(null);
      if (!(await a.at(/the height h/))) return false;
      a.caption('h, e, s');
      if (!(await a.heard())) return false;
      a.caption(null);
      return a.wait(700);
    } },
  { find: () => els(slider('X'), slider('Y'), slider('Z')),
    kid: 'The three sliders turn it too. X tips it towards you or away from you. Y turns it round, like a wheel. Z turns it facing you, like a clock hand.',
    act: async a => {
      const x0 = Number(slider('X')?.value ?? 0), y0 = Number(slider('Y')?.value ?? 0), z0 = Number(slider('Z')?.value ?? 0);
      if (!(await a.at(/X tips/))) return false;
      if (!(await a.point(slider('X')))) return false;
      a.press(true);
      if (!(await slide(a, slider('X'), x0 + 40))) return false;
      if (!(await slide(a, slider('X'), x0, 900))) return false;
      a.press(false);
      if (!(await a.at(/Y turns/))) return false;
      if (!(await a.point(slider('Y')))) return false;
      a.press(true);
      if (!(await slide(a, slider('Y'), y0 + 90))) return false;
      if (!(await slide(a, slider('Y'), y0, 900))) return false;
      a.press(false);
      if (!(await a.at(/Z turns/))) return false;
      if (!(await a.point(slider('Z')))) return false;
      a.press(true);
      if (!(await slide(a, slider('Z'), z0 + 45))) return false;
      if (!(await slide(a, slider('Z'), z0, 900))) return false;
      a.press(false);
      return a.heard();
    } },
  { find: () => els(ctrlBtn(/Back to the start/), ctrlBtn(/Spin slowly/), ctrlBtn(/Top view/), ctrlBtn(/Side view/)),
    kid: 'Top view shows it as seen from above. Side view shows it at eye level. Press it again, and it goes back. Back to the start does that too, whatever way it is turned. Spin slowly turns it by itself; press it again, and it stops. And Spin around chooses what it spins about: the Y axis, the X axis, or the Z axis.',
    act: async a => {
      if (!(await a.at(/Top view/))) return false;
      if (!(await press(a, ctrlBtn(/Top view/)))) return false;
      if (!(await a.at(/Side view/))) return false;
      if (!(await press(a, ctrlBtn(/Side view/)))) return false;
      if (!(await a.at(/Press it again/))) return false;
      if (!(await press(a, ctrlBtn(/Side view/)))) return false;
      if (!(await a.at(/Back to the start/))) return false;
      if (!(await press(a, ctrlBtn(/Back to the start/)))) return false;
      if (!(await a.at(/Spin slowly/))) return false;
      if (!(await press(a, ctrlBtn(/Spin slowly/)))) return false;
      if (!(await a.at(/it stops/))) return false;
      if (!(await press(a, ctrlBtn(/^Stop$/)))) return false;
      if (!(await a.at(/Spin around/))) return false;
      if (!(await press(a, ctrlBtn(/^X axis$/)))) return false;
      if (!(await a.wait(1800))) return false;
      if (!(await press(a, ctrlBtn(/^X axis$/)))) return false;
      if (!(await press(a, ctrlBtn(/Back to the start/)))) return false;
      return a.heard();
    } },
  // (it. 1137: on a phone, a tablet they come only with Explain to Me)
  { find: () => els(num()), skip: () => !num(),
    kid: 'Here are the formulas, line by line: what the shape is, its base area, its volume, then Pythagoras for the edge e and for the slanted height s. A line with a little triangle can be tapped: its right triangle comes out of the pyramid to that line, and then goes back.',
    act: async a => {
      a.light(els(num()));
      if (!(await a.point(num(), 0.5, 0.15))) return false;
      if (!(await a.at(/its volume/))) return false;
      if (!(await a.point(num(), 0.5, 0.4))) return false;
      if (!(await a.at(/Pythagoras/))) return false;
      if (!(await a.point(triLine('e'), 0.25, 0.5))) return false;
      if (!(await a.at(/can be tapped/))) return false;
      if (!(await press(a, triLine('e'), 0.15, 0.5))) return false;
      if (!(await a.heard())) return false;
      return a.wait(4200);
    } },
  { find: () => els(build()),
    kid: 'How it is built shows where the formula comes from. First choose a way, like Raise the sides. Then press Build it: the pyramid goes back to its start, and it is built while my voice tells each step. Stop ends it at any time. Let us watch it.',
    act: async a => {
      a.light(els(build()));
      if (!(await a.at(/Raise the sides/))) return false;
      if (!(await press(a, wayBtn('Raise the sides')))) return false;
      if (!(await a.at(/press Build it/))) return false;
      if (!(await a.point(goBtn()))) return false;
      if (!(await a.heard())) return false;
      if (!(await press(a, goBtn()))) return false;
      a.hide();
      // (the build speaks for itself; the tour waits until it is done)
      if (!(await a.until(() => building(), 4000))) return false;
      if (!(await a.until(() => !building(), 120000))) return false;
      return a.wait(1500);
    } },
  { ...short(STOPS[5], DELAY), find: () => els(drum(/^Step delay/)) },
  { find: STOPS[6].find, said: true,
    kid: 'Now the big button. It explains the shape that is on the board, step by step: its volume, then each length found with Pythagoras, its right triangle taken out to its formula. Watch!',
    act: async a => {
      a.p().setExample(op, [1], [0]);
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
      if (!(await a.until(() => /Done!/.test(balloonText()), 300000))) return false;
      const release = explainHold();
      const heard = await explainSpoken(TOUR_SPOKEN_MS);
      const ok = await a.wait(heard ? 900 : 3000);
      a.explain.stop();
      release();
      return ok && a.wait(700);
    } },
  { ...short(newNumbersStop, 'Last, New Numbers gives you new shapes every time. Have fun!'), prep: () => { window.scrollTo({ top: 0, behavior: 'instant' }); return () => {}; } },
];
