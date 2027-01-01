// How to use in Testing, Custom: the workshop where a parent or a tutor builds a test (it. 1243, Julian: "How to use, beside My tests"). The hand really
// does it: drags with the same engine as a finger (custom/useTiles.ts), writes on the paper (custom/HandPad.tsx). Each stop puts the workshop where it needs it
import { emptyTest, type CustomItem } from '../testing/custom/customModel';
import { shopTour, type Shop } from '../testing/custom/shopTour';
import { all, els, one, type Act, type Stop } from './tourHelpers';

const q = (id: string, a: number, b: number, find: CustomItem['find'], pts: CustomItem['pts']): CustomItem => ({ id, a, b, find, pts });
const ONE = q('t1', 7, 5, 'sum', 2), TWO = q('t2', 12, 6, 'b', 3), THREE = q('t3', 3, 5, 'sum', 1);
const ready = (items: CustomItem[], s: Partial<Shop> = {}, t: Partial<Shop['test']> = {}) => () => {
  shopTour.set?.({ page: 'make', way: 'tiles', a: '', b: '', find: 'sum', on: 'a', edit: null, kind: 'over', many: 3, test: { ...emptyTest(null), items, ...t }, ...s });
  return () => {};
};
const fire = (t: string, to: EventTarget, x: number, y: number) => to.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const mid = (e: HTMLElement, fy = 0.5): [number, number] => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * fy]; };
/** the hand takes one thing to another place, as slowly as it goes there */
const carry = async (a: Act, from: HTMLElement | null, to: HTMLElement | null, fy = 0.5): Promise<boolean> => {
  if (!from || !to) return a.wait(300);
  if (!(await a.point(from))) return false;
  a.press(true); let held = true; a.onLeave(() => { if (held) fire('pointercancel', window, 0, 0); });
  const [x, y] = mid(from); fire('pointerdown', from, x, y); if (!(await a.wait(200))) return false;
  const go = a.point(to, 0.5, fy), t0 = performance.now();
  const step = () => { if (!held) return; const u = Math.min(1, (performance.now() - t0) / 800), e = u * u * (3 - 2 * u), [tx, ty] = mid(to, fy); fire('pointermove', window, x + (tx - x) * e, y + (ty - y) * e); if (u < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  if (!(await go)) return false;
  const [tx, ty] = mid(to, fy); fire('pointermove', window, tx, ty); held = false; fire('pointerup', window, tx, ty); a.press(false);
  return a.wait(500);
};
const press = async (a: Act, e: HTMLElement | null): Promise<boolean> => { if (!(await a.point(e)) || !(await a.tap())) return false; e?.click(); return a.wait(350); };
/** a part further down comes to the middle first: on a phone it stood under the guide's bar. On a phone on its side the high parts go down to the guide's bar, so the words have room over them */
const low = (): boolean => window.innerHeight < 500;
const bring = (sel: string, high = false) => async (a: Act): Promise<boolean> => { one(sel)?.scrollIntoView({ block: high && low() ? 'end' : 'center', behavior: 'smooth' }); return a.wait(700); };
const bench = async (a: Act): Promise<boolean> => !low() || bring('.cs-bench', true)(a);
const tile = (t: string) => one(`.cs-tray [data-tile="${t}"]`), box = (b: string) => one(`[data-drop="${b}"]`), pick = (name: string, n: number) => (one(`.cs [role="radiogroup"][aria-label="${name}"]`)?.children[n] ?? null) as HTMLElement | null;
const way = (n: number) => pick('The way to make a question', n), row = (n: number) => (all('.cs-list li')[n] ?? null) as HTMLElement | null;
// 3 + 5, as a hand writes it: for a paper 135 px tall
const INK = [[[4, 12], [30, -2], [60, 16], [50, 40], [24, 46], [56, 54], [70, 78], [44, 100], [2, 88]], [[99, 50], [157, 50]], [[128, 20], [128, 82]], [[200, 2], [196, 42], [230, 36], [256, 60], [240, 92], [194, 92]], [[200, 2], [252, 2]]];
const write = async (a: Act): Promise<boolean> => {
  const c = one('.cs-pad canvas'); if (!c) return a.wait(300); const r = c.getBoundingClientRect(), k = Math.min(1, r.height / 125), x0 = r.left + r.width / 2 - 128 * k, y0 = r.top + (r.height - 96 * k) / 2;
  const px = (p: number[]): [number, number] => [x0 + p[0] * k, y0 + p[1] * k]; let down = false; a.onLeave(() => { if (down) fire('pointercancel', c, 0, 0); });
  for (const l of INK) {
    fire('pointerdown', c, ...px(l[0])); down = true;
    for (let i = 1; i < l.length; i++) for (let j = 1; j <= 4; j++) { const u = j / 4; fire('pointermove', c, ...px([l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u])); await new Promise(f => { requestAnimationFrame(f); }); }
    fire('pointerup', c, ...px(l[l.length - 1])); down = false; if (!(await a.wait(100))) return false;
  }
  return a.until(() => !!one('[data-drop="b"] .is-in'), 4000);
};

export const CUSTOM_STOPS: Stop[] = [
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([]),
    kid: 'Let us build a test together, one question at a time. We drag a 7 into the first box. Then a 5 into the second. A tap works, too.',
    act: async a => (await a.at(/drag a 7/)) && (await carry(a, tile('d:7'), box('a'))) && (await a.at(/a 5/)) && (await carry(a, tile('d:5'), box('b'))) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: '7', b: '5', on: 'b' }),
    kid: 'The answer, 12, is worked out for us. The stars say how hard it is. When we like the question, we add it to the test.',
    act: async a => {
      if (!(await a.point(box('sum'))) || !(await a.at(/stars/)) || !(await a.point(one('.cs-say .cs-stars')))) return false;
      return (await a.at(/add it/)) && press(a, one('[data-add]'));
    } },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { a: '12', b: '6', on: 'b' }),
    kid: 'The question mark is what the student has to find. We can drag it onto a number. Now the question is: 12 plus what makes 18?',
    act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(/12 plus/)) && a.point(one('.cs-eq'), 0.3, 0.75) },
  { find: () => els(one('.cs-eq'), one('.cs-ways')), prep: ready([ONE, TWO]),
    kid: 'We can write it by hand, too. Let us write 3 plus 5. It turns into print by itself.',
    act: async a => (await press(a, way(1))) && (await a.at(/3 plus/)) && (a.hide(), await write(a)) },
  { find: () => els(one('.cs-ways'), one('.cs-bench > .cs-row')), prep: ready([ONE, TWO, THREE], { way: 'made', kind: 'ten', many: 2 }),
    kid: 'In a hurry? Some can be made for us. We choose a kind, then how many, and add them all at once.',
    act: async a => (await a.at(/choose a kind/)) && (await press(a, pick('What kind of questions', 1))) && (await a.at(/how many/)) && (await press(a, one('.cs-many [aria-label="One more"]'))) && (await a.at(/add them/)) && press(a, one('[data-made]')) },
  { find: () => els(one('.cs-list')), intro: bring('.cs-list', true), prep: ready([ONE, TWO, THREE]),
    kid: 'Here is our test. Drag a question to another place. Tap it to change it. Tap the stars for more points, or fewer. The cross takes it out.',
    act: async a => (await a.at(/Drag a question/)) && (await carry(a, row(2)?.querySelector<HTMLElement>('.cs-grip') ?? null, row(0)?.querySelector<HTMLElement>('.cs-grip') ?? null, 0.2)) && (await a.at(/Tap it/)) && (await a.point(row(0)?.querySelector<HTMLElement>('.cs-shown') ?? null)) && (await a.tap()) && (await a.at(/the stars/)) && (await press(a, row(0)?.querySelector<HTMLElement>('.cs-stars') ?? null)) && (await a.at(/cross/)) && a.point(row(0)?.querySelector<HTMLElement>('.cs-off') ?? null) },
  { find: () => els(one('.cs-time')), intro: bring('.cs-time'), prep: ready([ONE, TWO, THREE]),
    kid: 'Now the time. No time at all. Or one clock for the whole test. Or a clock for each question. Short times are good practice, when the student is ready.',
    act: async a => (await a.point(pick('Time', 0))) && (await a.at(/one clock/)) && (await press(a, pick('Time', 1))) && (await a.at(/a clock for each/)) && (await press(a, pick('Time', 2))) && (await a.at(/Short/)) && press(a, one('.cs-mins [aria-label="Less time"]')) },
  { find: () => els(one('.cs-set')), intro: bring('.cs-set'), prep: ready([ONE, TWO, THREE]),
    kid: 'The student writes the answer, or picks it from four. The numbers stand on a line, or in a column. And the order can be a new one every time.',
    act: async a => (await a.at(/picks/)) && (await press(a, pick('Answers', 1))) && (await a.at(/in a column/)) && (await press(a, pick('Shown', 1))) && (await a.at(/order/)) && press(a, pick('Order', 1)) },
  { find: () => els(one('.cs-foot')), intro: bring('.cs-foot'), prep: ready([ONE, TWO, THREE]),
    kid: 'Press Start test, and the student can begin. The points come at the end. Save keeps the test for later. New test starts an empty one. Exit leaves. If our test is not saved, we are asked first.',
    act: async a => (await a.point(one('[data-start-custom]'))) && (await a.at(/Save/)) && (await a.point(one('[data-save]'))) && (await a.at(/New test/)) && (await a.point(one('[data-new]'))) && (await a.at(/Exit/)) && a.point(one('[data-exit]')) },
  { find: () => els(one('.cs-top')), intro: bring('.cs-top'), prep: ready([ONE, TWO, THREE]),
    kid: 'We can give the test a name. Every test we save stays in My tests, on this device. There we start it again, or change it.',
    act: async a => (await a.point(one('.cs-name input'), 0.3)) && (await a.at(/My tests/)) && a.point(one('.cs-top [role="tab"]:nth-child(2)')) },
];
