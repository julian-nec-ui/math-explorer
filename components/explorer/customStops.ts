// How to use in Testing, Custom: the workshop where a parent or a tutor builds a test (it. 1243, Julian: "How to use, beside My tests"). The hand really
// does it: drags with the same engine as a finger (custom/useTiles.ts), writes on the paper (custom/HandPad.tsx). Each stop puts the workshop where it needs it
import { emptyTest, type COp, type CustomItem } from '../testing/custom/customModel';
import { shopTour, type Shop } from '../testing/custom/shopTour';
import { all, els, one, type Act, type Stop } from './tourHelpers';

const q = (id: string, a: number, b: number, find: CustomItem['find'], pts: CustomItem['pts']): CustomItem => ({ id, a, b, find, pts });
/** the same ten stops, each operation with its own numbers: the first question, the one with a missing number, the one written by hand */
const SHOW: Record<COp, { items: [CustomItem, CustomItem, CustomItem]; r: number; what: string; hand: string }> = {
  add: { items: [q('t1', 7, 5, 'sum', 2), q('t2', 12, 6, 'b', 3), q('t3', 3, 5, 'sum', 1)], r: 12, what: '12 plus what makes 18?', hand: '3 plus 5' },
  sub: { items: [q('t1', 9, 4, 'sum', 1), q('t2', 18, 6, 'b', 3), q('t3', 5, 3, 'sum', 1)], r: 5, what: '18 minus what makes 12?', hand: '5 minus 3' },
};
const readyIn = (op: COp) => (items: CustomItem[], s: Partial<Shop> = {}, t: Partial<Shop['test']> = {}) => () => {
  shopTour.set?.({ page: 'make', way: 'tiles', a: '', b: '', find: 'sum', on: 'a', edit: null, kind: 'over', many: 3, test: { ...emptyTest(op, null), items, ...t }, ...s });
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
// 3 + 5 (5 − 3), as a hand writes it: for a paper 135 px tall
const THREE_AT = [[[4, 12], [30, -2], [60, 16], [50, 40], [24, 46], [56, 54], [70, 78], [44, 100], [2, 88]]], FIVE_AT = [[[8, 2], [4, 42], [38, 36], [64, 60], [48, 92], [2, 92]], [[8, 2], [60, 2]]];
const along = (ls: number[][][], x: number): number[][][] => ls.map(l => l.map(p => [p[0] + x, p[1]]));
const INK: Record<COp, number[][][]> = { add: [...THREE_AT, [[99, 50], [157, 50]], [[128, 20], [128, 82]], ...along(FIVE_AT, 192)], sub: [...FIVE_AT, [[99, 50], [157, 50]], ...along(THREE_AT, 188)] };
const write = async (a: Act, op: COp): Promise<boolean> => {
  const c = one('.cs-pad canvas'); if (!c) return a.wait(300); const r = c.getBoundingClientRect(), k = Math.min(1, r.height / 125), x0 = r.left + r.width / 2 - 128 * k, y0 = r.top + (r.height - 96 * k) / 2;
  const px = (p: number[]): [number, number] => [x0 + p[0] * k, y0 + p[1] * k]; let down = false; a.onLeave(() => { if (down) fire('pointercancel', c, 0, 0); });
  for (const l of INK[op]) {
    fire('pointerdown', c, ...px(l[0])); down = true;
    for (let i = 1; i < l.length; i++) for (let j = 1; j <= 4; j++) { const u = j / 4; fire('pointermove', c, ...px([l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u])); await new Promise(f => { requestAnimationFrame(f); }); }
    fire('pointerup', c, ...px(l[l.length - 1])); down = false; if (!(await a.wait(100))) return false;
  }
  return a.until(() => !!one('[data-drop="b"] .is-in'), 4000);
};

export const customStops = (op: COp): Stop[] => { const { items: [ONE, TWO, THREE], r, what, hand } = SHOW[op], ready = readyIn(op), [A, B] = [String(ONE.a), String(ONE.b)], [n] = what.split(' what'); return [
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made', kind: 'ten', many: 2 }),
    kid: 'Let us build a test together. The quickest way: questions made for us. We choose a kind, then how many, and add them all at once.',
    act: async a => (await a.at(/choose a kind/)) && (await press(a, pick('What kind of questions', 1))) && (await a.at(/how many/)) && (await press(a, one('.cs-many [aria-label="One more"]'))) && (await a.at(/add them/)) && press(a, one('[data-made]')) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
    kid: `Or we write our own, one question at a time. We drag a ${A} into the first box. Then a ${B} into the second. A tap works, too.`,
    act: async a => (await press(a, way(1))) && (await a.at(new RegExp(`drag a ${A}`))) && (await carry(a, tile(`d:${A}`), box('a'))) && (await a.at(new RegExp(`a ${B}`))) && (await carry(a, tile(`d:${B}`), box('b'))) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: A, b: B, on: 'b' }),
    kid: `The answer, ${r}, is worked out for us. The stars say how hard it is. When we like the question, we add it to the test.`,
    act: async a => {
      if (!(await a.point(box('sum'))) || !(await a.at(/stars/)) || !(await a.point(one('.cs-say .cs-stars')))) return false;
      return (await a.at(/add it/)) && press(a, one('[data-add]'));
    } },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { a: String(TWO.a), b: String(TWO.b), on: 'b' }),
    kid: `The question mark is what the student has to find. We can drag it onto a number. Now the question is: ${what}`,
    act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(new RegExp(n))) && a.point(one('.cs-eq'), 0.3, 0.75) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO]),
    kid: `We can write it by hand, too. Let us write ${hand}. It turns into print by itself.`,
    act: async a => (await press(a, pick('Digits or by hand', 1))) && (await a.at(new RegExp(hand.slice(0, -2)))) && (a.hide(), await write(a, op)) },
  { find: () => els(one('.cs-list')), intro: bring('.cs-list', true), prep: ready([ONE, TWO, THREE]),
    kid: 'Here is our test. Drag a question to another place. Tap it to change it. Tap the stars for more points, or fewer. The cross takes it out.',
    act: async a => (await a.at(/Drag a question/)) && (await carry(a, row(2)?.querySelector<HTMLElement>('.cs-grip') ?? null, row(0)?.querySelector<HTMLElement>('.cs-grip') ?? null, 0.2)) && (await a.at(/Tap it/)) && (await a.point(row(0)?.querySelector<HTMLElement>('.cs-shown') ?? null)) && (await a.tap()) && (await a.at(/the stars/)) && (await press(a, row(0)?.querySelector<HTMLElement>('.cs-stars') ?? null)) && (await a.at(/cross/)) && a.point(row(0)?.querySelector<HTMLElement>('.cs-off') ?? null) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO, THREE], { way: 'made' }),
    kid: 'Options can stay as they are. Or we choose: no clock, one clock for the whole test, or a clock for each question.',
    act: async a => (await press(a, way(2))) && (await a.at(/no clock/)) && (await a.point(pick('Time', 0))) && (await a.at(/one clock/)) && (await press(a, pick('Time', 1))) && (await a.at(/a clock for each/)) && (await press(a, pick('Time', 2))) && press(a, one('.cs-mins [aria-label="Less time"]')) },
  { find: () => els(one('.cs-set')), intro: bench, prep: ready([ONE, TWO, THREE], { way: 'opts' }),
    kid: 'The student writes the answer, or picks it from four. The numbers stand on a line, or in a column. And the order can be a new one every time.',
    act: async a => (await a.at(/picks/)) && (await press(a, pick('Answers', 1))) && (await a.at(/in a column/)) && (await press(a, pick('Shown', 1))) && (await a.at(/order/)) && press(a, pick('Order', 1)) },
  { find: () => els(one('.cs-foot')), intro: bring('.cs-foot'), prep: ready([ONE, TWO, THREE]),
    kid: 'Press Start test, and the student can begin. The points come at the end. Save keeps the test for later. New test starts an empty one. Exit leaves. If our test is not saved, we are asked first.',
    act: async a => (await a.point(one('[data-start-custom]'))) && (await a.at(/Save/)) && (await a.point(one('[data-save]'))) && (await a.at(/New test/)) && (await a.point(one('[data-new]'))) && (await a.at(/Exit/)) && a.point(one('[data-exit]')) },
  { find: () => els(one('.cs-top')), intro: bring('.cs-top'), prep: ready([ONE, TWO, THREE]),
    kid: 'We can give the test a name. Every test we save stays in My tests, on this device. There we start it again, or change it.',
    act: async a => (await a.point(one('.cs-name input'), 0.3)) && (await a.at(/My tests/)) && a.point(one('.cs-top [role="tab"]:nth-child(2)')) },
]; };
