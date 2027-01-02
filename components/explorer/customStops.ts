// How to use in Testing, Custom: the workshop where a parent or a tutor builds a test (it. 1243, Julian: "How to use, beside My tests"). The hand really
// does it: drags with the same engine as a finger (custom/useTiles.ts), writes on the paper (custom/HandPad.tsx). Each stop puts the workshop where it needs it
import { emptyTest, type COp, type CustomItem } from '../testing/custom/customModel';
import { shopTour, type Shop } from '../testing/custom/shopTour';
import { all, els, one, type Act, type Stop } from './tourHelpers';
import type { Tour } from '../testing/custom/customRules';

const q = (id: string, a: number, b: number, find: CustomItem['find'], pts: CustomItem['pts']): CustomItem => ({ id, a, b, find, pts });
/** the same ten stops, each subject with its own numbers and words: the first question, the one whose ? is moved, the one written by hand. `drag`: where the two digits go */
type Tale = { items: [CustomItem, CustomItem, CustomItem]; drag: [string, string]; r: string; move: string; ask: string; asked: RegExp; kind: number; hand: string; write: RegExp; shown: string; look: RegExp };
const BOXES: [string, string] = ['the first box', 'the second'], LINES = { shown: 'The numbers stand on a line, or in a column.', look: /in a column/ }, MOVE = 'We can drag it onto a number.';
const ADD: Tale = { items: [q('t1', 7, 5, 'sum', 2), q('t2', 12, 6, 'b', 3), q('t3', 3, 5, 'sum', 1)], drag: BOXES, r: 'The answer, 12,', move: MOVE, ask: '12 plus what makes 18?', asked: /12 plus/, kind: 1, hand: '3 plus 5', write: /3 plus/, ...LINES };
const SUB: Tale = { items: [q('t1', 9, 4, 'sum', 1), q('t2', 18, 6, 'b', 3), q('t3', 5, 3, 'sum', 1)], drag: BOXES, r: 'The answer, 5,', move: MOVE, ask: '18 minus what makes 12?', asked: /18 minus/, kind: 1, hand: '5 minus 3', write: /5 minus/, ...LINES };
const SHOW: Record<string, Tale> = {
  add: ADD, sub: SUB,
  // (it. 1251) the 2nd grade, its own numbers; by hand the same few signs
  add2: { ...ADD, items: [q('t1', 48, 37, 'sum', 2), q('t2', 48, 37, 'b', 3), q('t3', 3, 5, 'sum', 1)], r: 'The answer, 85,', ask: '48 plus what makes 85?', asked: /48 plus/ },
  sub2: { ...SUB, items: [q('t1', 72, 38, 'sum', 2), q('t2', 72, 38, 'b', 3), q('t3', 5, 3, 'sum', 1)], r: 'The answer, 34,', ask: '72 minus what makes 34?', asked: /72 minus/ },
  // (it. 1252) the 3rd grade
  mul: { ...ADD, items: [q('t1', 7, 8, 'sum', 2), q('t2', 6, 7, 'b', 3), q('t3', 3, 5, 'sum', 1)], r: 'The answer, 56,', ask: '6 times what makes 42?', asked: /6 times/, kind: 2, hand: '3 times 5', write: /3 times/ },
  div: { ...ADD, items: [q('t1', 56, 7, 'sum', 2), q('t2', 42, 7, 'b', 3), q('t3', 15, 3, 'sum', 1)], r: 'The answer, 8,', ask: '42 divided by what makes 6?', asked: /42 divided/, kind: 2, hand: '15 divided by 3', write: /15 divided/, shown: 'The numbers stand on a line, or the long way.', look: /the long way/ },
  frac: { items: [{ ...q('t1', 1, 2, 'sum', 1), k: 'add', d: 5 }, { ...q('t2', 2, 3, 'b', 3), k: 'add', d: 8 }, { ...q('t3', 3, 1, 'sum', 1), k: 'sub', d: 4 }], drag: BOXES, r: 'The answer, 3 fifths,', move: MOVE, ask: '2 eighths plus how many eighths make 5 eighths?', asked: /how many eighths/, kind: 4, hand: '', write: /./, shown: 'The fractions stand alone, or with their bars.', look: /with their bars/ },
  // (it. 1253) the 4th grade
  mul4: { ...ADD, items: [q('t1', 47, 6, 'sum', 2), q('t2', 7, 12, 'b', 2), q('t3', 3, 5, 'sum', 1)], r: 'The answer, 282,', ask: '7 times what makes 84?', asked: /7 times/, kind: 4, hand: '3 times 5', write: /3 times/, shown: 'The numbers stand in a column, or on a line.', look: /on a line/ },
  div4: { ...ADD, items: [q('t1', 85, 5, 'sum', 1), q('t2', 96, 12, 'b', 3), q('t3', 15, 3, 'sum', 1)], r: 'The answer, 17,', ask: '96 divided by what makes 8?', asked: /96 divided/, kind: 4, hand: '15 divided by 3', write: /15 divided/, shown: 'The numbers stand the long way, or on a line.', look: /on a line/ },
  equal: { items: [{ ...q('t1', 2, 8, 'b', 2), k: 'eq', d: 3, e: 12 }, { ...q('t2', 2, 3, 'sum', 3), k: 'cmp', d: 3, e: 4 }, { ...q('t3', 1, 2, 'b', 1), k: 'eq', d: 2, e: 4 }], drag: BOXES, r: '', move: '', ask: '', asked: /./, kind: 3, hand: '', write: /./, shown: 'The fractions stand alone, or with their bars.', look: /with their bars/ },
  tenths: { items: [{ ...q('t1', 4, 7, 'sum', 2), k: 'read' }, { ...q('t2', 15, 145, 'sum', 3), k: 'cmp' }, { ...q('t3', 3, 0, 'sum', 1), k: 'toFrac' }], drag: BOXES, r: '', move: '', ask: '', asked: /./, kind: 1, hand: '', write: /./, shown: 'The questions stand alone, or with a colored square.', look: /colored square/ },
  // (it. 1254) the 5th grade: decimals (kept in ten-thousandths: 2.5 is 25000), fractions with two bottoms
  add5: { ...ADD, items: [q('t1', 25000, 12500, 'sum', 3), q('t2', 25000, 15000, 'b', 2), q('t3', 35000, 50000, 'sum', 2)], r: 'The answer, 3.75,', ask: '2.5 plus what makes 4?', asked: /2.5 plus/, kind: 4, hand: '3.5 plus 5', write: /3.5 plus/, shown: 'The numbers stand in a column, or on a line.', look: /on a line/ },
  sub5: { ...ADD, items: [q('t1', 55000, 22500, 'sum', 3), q('t2', 60000, 35000, 'b', 3), q('t3', 53000, 30000, 'sum', 2)], r: 'The answer, 3.25,', ask: '6 minus what makes 2.5?', asked: /6 minus/, kind: 4, hand: '5.3 minus 3', write: /5.3 minus/, shown: 'The numbers stand in a column, or on a line.', look: /on a line/ },
  mul5: { ...ADD, items: [q('t1', 25000, 14000, 'sum', 3), q('t2', 4000, 60000, 'b', 2), q('t3', 35000, 50000, 'sum', 1)], r: 'The answer, 3.5,', ask: '0.4 times what makes 2.4?', asked: /0.4 times/, kind: 4, hand: '3.5 times 5', write: /3.5 times/, shown: 'A hint can stand under the question: the same with whole numbers.', look: /with whole numbers/ },
  div5: { ...ADD, items: [q('t1', 48000, 6000, 'sum', 2), q('t2', 72000, 30000, 'b', 3), q('t3', 35000, 50000, 'sum', 2)], r: 'The answer, 8,', ask: '7.2 divided by what makes 2.4?', asked: /7.2 divided/, kind: 2, hand: '3.5 divided by 5', write: /3.5 divided/, shown: 'A hint can stand under the question: the same with whole numbers.', look: /with whole numbers/ },
  frac5: { items: [{ ...q('t1', 1, 1, 'sum', 2), k: 'add', d: 2, e: 3 }, { ...q('t2', 1, 2, 'b', 3), k: 'mul', d: 3, e: 5 }, { ...q('t3', 3, 2, 'sum', 1), k: 'mul', d: 1, e: 7 }], drag: BOXES, r: 'The answer, 5 sixths,', move: MOVE, ask: '', asked: /./, kind: 1, hand: '', write: /./, shown: 'The fractions stand alone, or with a picture.', look: /with a picture/ },
  // (its last one is a division: « Divide has whole numbers, too »)
  // (it. 1256: a minus 3)
  frac7: { items: [{ ...q('t1', 1, 1, 'sum', 2), k: 'add', d: 2, e: 3 }, { ...q('t2', 1, 2, 'b', 3), k: 'mul', d: 3, e: 5 }, { ...q('t3', -3, 2, 'sum', 2), k: 'div', d: 1, e: 7 }], drag: BOXES, r: 'The answer, 5 sixths,', move: MOVE, ask: '', asked: /./, kind: 1, hand: '', write: /./, shown: 'Only a minus is written, or every sign.', look: /or every sign/ },
  frac6: { items: [{ ...q('t1', 1, 1, 'sum', 2), k: 'add', d: 2, e: 3 }, { ...q('t2', 1, 2, 'b', 3), k: 'mul', d: 3, e: 5 }, { ...q('t3', 3, 2, 'sum', 2), k: 'div', d: 1, e: 7 }], drag: BOXES, r: 'The answer, 5 sixths,', move: MOVE, ask: '', asked: /./, kind: 1, hand: '', write: /./, shown: 'The fractions stand alone, or with a picture.', look: /with a picture/ },
  place: { items: [{ ...q('t1', 4, 7, 'sum', 1), k: 'build' }, { ...q('t2', 6, 2, 'b', 1), k: 'ones' }, { ...q('t3', 3, 5, 'sum', 1), k: 'build' }], drag: ['the tens', 'the ones'], r: 'The number, 47,', move: 'We can drag it onto the ones.', ask: 'how many ones are in 62?', asked: /how many ones/, kind: 2, hand: '35', write: /35/, shown: 'The blocks stand beside a question, or stay hidden.', look: /stay hidden/ },
  // (Money & Time: coins in place of the digits, a clock in place of the paper; its own stops below)
  money: { items: [{ ...q('t1', 1100, 0, 'sum', 2), k: 'coins' }, { ...q('t2', 3, 25, 'b', 2), k: 'minutes' }, { ...q('t3', 7, 30, 'sum', 1), k: 'readClock' }], drag: BOXES, r: 'The money, 35 cents,', move: 'We can drag it onto the minutes.', ask: 'how many minutes after the hour?', asked: /how many minutes/, kind: 2, hand: '', write: /./, shown: 'The coins stand in order, or mixed up.', look: /mixed up/ },
};
/** (it. 1255) grade 6's subjects bring their own words and numbers (`tour` in six/) */
const sixTale = (t: Tour): Tale => ({ items: t.items.map((i, n) => ({ id: `t${n + 1}`, ...i })) as unknown as Tale['items'], drag: BOXES, r: t.is, move: t.move, ask: t.ask, asked: t.asked, kind: t.kind, hand: '', write: /./, shown: 'Right or wrong can be told after each question, or only at the end.', look: /only at the end/ });
/** (the 6th grade's fractions and decimals: the same tales as the 5th's) */
const taleOf = (op: COp): Tale => shopTour.rule?.tour ? sixTale(shopTour.rule.tour) : SHOW[`${op}${shopTour.grade ?? ''}`] ?? (shopTour.grade === 6 ? SHOW[`${op}5`] : undefined) ?? SHOW[op];
const readyIn = (op: COp) => (items: CustomItem[], s: Partial<Shop> = {}, t: Partial<Shop['test']> = {}) => () => {
  shopTour.set?.({ page: 'make', way: 'tiles', a: '', b: '', d: '', e: '', find: shopTour.rule?.ask?.(s.side ?? 0) ?? 'sum', on: 'a', edit: null, side: 0, purse: [], kind: shopTour.rule?.kinds[taleOf(op).kind].id ?? '', many: 3, test: { ...emptyTest(op, null, '', shopTour.rule?.look.of[0][0]), items, ...t }, ...s });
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
const INK: Record<string, number[][][]> = { add: [...THREE_AT, [[99, 50], [157, 50]], [[128, 20], [128, 82]], ...along(FIVE_AT, 192)], sub: [...FIVE_AT, [[99, 50], [157, 50]], ...along(THREE_AT, 188)], mul: [...THREE_AT, [[106, 26], [150, 74]], [[150, 26], [106, 74]], ...along(FIVE_AT, 192)],
  div: [[[-8, 0], [-8, 48], [-8, 94]], ...along(FIVE_AT, 18), [[108, 50], [160, 50]], [[133, 24], [135, 25]], [[133, 75], [135, 76]], ...along(THREE_AT, 190)], place: along([...THREE_AT, ...along(FIVE_AT, 96)], 48) };
/** a dot of the pen: the decimal point */
const DOT = (x: number): number[][] => [[x, 90], [x + 1, 91]];
/** (it. 1254) the same signs with a point, 3.5 + 5: a little wider, so a little smaller */
const INK5: Record<string, number[][][]> = { add: [...THREE_AT, DOT(84), ...along(FIVE_AT, 100), [[190, 50], [240, 50]], [[215, 24], [215, 78]], ...along(FIVE_AT, 268)], sub: [...FIVE_AT, DOT(82), ...along(THREE_AT, 98), [[192, 50], [242, 50]], ...along(THREE_AT, 268)],
  mul: [...THREE_AT, DOT(84), ...along(FIVE_AT, 100), [[193, 28], [235, 74]], [[235, 28], [193, 74]], ...along(FIVE_AT, 268)], div: [...THREE_AT, DOT(84), ...along(FIVE_AT, 100), [[190, 50], [242, 50]], [[215, 24], [217, 25]], [[215, 75], [217, 76]], ...along(FIVE_AT, 268)] };
const write = async (a: Act, op: COp): Promise<boolean> => {
  const c = one('.cs-pad canvas'); if (!c) return a.wait(300); const r = c.getBoundingClientRect(), ink = shopTour.rule?.dec ? INK5[op] : INK[op], wide = shopTour.rule?.dec ? 332 : 256, /* (over the words and the Clear key at the paper's foot, never under them) */ high = r.height - (one('.cs-pad-foot')?.getBoundingClientRect().height ?? 0), k = Math.min(1, high / 104, (r.width - 16) / wide), x0 = r.left + (r.width - wide * k) / 2, y0 = r.top + (high - 96 * k) / 2;
  const px = (p: number[]): [number, number] => [x0 + p[0] * k, y0 + p[1] * k]; let down = false; a.onLeave(() => { if (down) fire('pointercancel', c, 0, 0); });
  for (const l of ink) {
    fire('pointerdown', c, ...px(l[0])); down = true;
    for (let i = 1; i < l.length; i++) for (let j = 1; j <= 4; j++) { const u = j / 4; fire('pointermove', c, ...px([l[i - 1][0] + (l[i][0] - l[i - 1][0]) * u, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * u])); await new Promise(f => { requestAnimationFrame(f); }); }
    fire('pointerup', c, ...px(l[l.length - 1])); down = false; if (!(await a.wait(100))) return false;
  }
  return a.until(() => !!one('[data-drop="b"] .is-in'), 4000);
};

export const customStops = (op: COp): Stop[] => {
  const { items: [ONE, TWO, THREE], drag, r, move, ask, asked, kind, hand, write: writes, shown, look } = taleOf(op), rule = shopTour.rule, ready = readyIn(op), text = (n: number): string => rule?.open?.(n, 0) ?? String(n), [A, B] = [text(ONE.a), text(ONE.b)], first = rule?.kinds[0].id ?? '', coins = !!rule?.coins, low3 = String(ONE.d ?? '');
  const two = (n: string) => [...n].join(' and '), put = async (a: Act, n: string, to: string): Promise<boolean> => { for (const d of n) if (!(await carry(a, tile(`d:${d}`), box(to)))) return false; return true; };
  const side = (n: number) => pick(rule?.sides?.join(' or ') ?? '', n);
  // (the coins: dragged into the box; the clock: its two boxes, then the ? on the minutes)
  const MONEY: Stop[] = [
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
      kid: 'Or we write our own, one question at a time. We drag a quarter into the box. Then a dime. A tap works, too.',
      act: async a => (await press(a, way(1))) && (await a.at(/drag a quarter/)) && (await carry(a, tile('c:quarter'), box('purse'))) && (await a.at(/a dime/)) && carry(a, tile('c:dime'), box('purse')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { purse: ['quarter', 'dime'] }),
      kid: `${r} is worked out for us. The stars say how hard it is. When we like the question, we add it to the test.`,
      act: async a => (await a.point(box('sum'))) && (await a.at(/stars/)) && (await a.point(one('.cs-own .cs-stars'))) && (await a.at(/add it/)) && press(a, one('[data-add]')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE]),
      kid: 'On Clocks we set the time. We tap 3 for the hour, then 2 and 5 for the minutes. The student reads the clock.',
      act: async a => (await press(a, side(1))) && (await a.at(/tap 3/)) && (await press(a, tile('d:3'))) && (await a.at(/then 2/)) && (await press(a, tile('d:2'))) && (await press(a, tile('d:5'))) && (await a.at(/reads the clock/)) && a.point(box('sum')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { side: 1, a: '3', b: '25', on: 'b' }),
      kid: `The question mark is what the student finds. ${move.replace('.', ':')} ${ask}`,
      act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(asked)) && a.point(one('.cs-eq'), 0.3, 0.75) },
  ];
  // (it. 1252, the fractions: the first top, the bottom that stands under both, the second top; then the ? and the other sign)
  const FRAC: Stop[] = [
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
      kid: 'Or we write our own. We drag a 1 to the first top. The bottom is a 5, the same for both. Then a 2 for the second top. A tap works, too.',
      act: async a => (await press(a, way(1))) && (await a.at(/We drag/)) && (await put(a, A, 'a')) && (await a.at(/The bottom is/)) && (await put(a, low3, 'd')) && (await a.at(/Then a/)) && put(a, B, 'b') },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: A, b: B, d: low3, on: 'b' }),
      kid: `${r} is worked out for us. The stars say how hard it is. When we like the question, we add it to the test.`,
      act: async a => (await a.point(box('sum'))) && (await a.at(/stars/)) && (await a.point(one('.cs-own .cs-stars'))) && (await a.at(/add it/)) && press(a, one('[data-add]')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { a: String(TWO.a), b: String(TWO.b), d: String(TWO.d ?? ''), on: 'b' }),
      kid: `The question mark is what the student finds. ${move} Now the question is: ${ask}`,
      act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(asked)) && a.point(one('.cs-eq'), 0.3, 0.75) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO], { a: String(THREE.a), b: String(THREE.b), d: String(THREE.d ?? ''), on: 'b' }),
      kid: 'Take away works the same way. We press it, and the plus becomes a minus. The bigger fraction goes first.',
      act: async a => (await a.at(/We press/)) && (await press(a, side(1))) && (await a.at(/The bigger/)) && a.point(box('a')) },
  ];
  // (it. 1253, equal fractions: three numbers, the fourth is found; the ? from the top to the bottom; the other side, the sign)
  const EQUAL: Stop[] = [
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
      kid: 'Or we write our own. We drag a 2 over a 3. Then 1 and 2 for the other bottom. A tap works, too.',
      act: async a => (await press(a, way(1))) && (await a.at(/We drag/)) && (await put(a, '2', 'a')) && (await put(a, '3', 'd')) && (await a.at(/Then 1/)) && put(a, '12', 'e') },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: '2', d: '3', e: '12', on: 'e' }),
      kid: 'The missing top, 8, is worked out for us: that is times 4. The stars say how hard it is. We add it to the test.',
      act: async a => (await a.point(box('b'))) && (await a.at(/times 4/)) && (await a.point(box('sum'))) && (await a.at(/stars/)) && (await a.point(one('.cs-own .cs-stars'))) && (await a.at(/We add/)) && press(a, one('[data-add]')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { a: '2', d: '3', e: '12', on: 'e' }),
      kid: 'The question mark is what the student finds. We can drag it to the bottom: now the 12 is missing.',
      act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('e'))) && (await a.at(/is missing/)) && a.point(box('e')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, THREE], { way: 'tiles' }),
      kid: 'On Compare we write two fractions. The student finds the sign: bigger, smaller or equal.',
      act: async a => (await press(a, side(1))) && (await a.at(/we write/)) && (await press(a, tile('d:2'))) && (await press(a, tile('d:3'))) && (await press(a, tile('d:3'))) && (await press(a, tile('d:4'))) && (await a.at(/the sign/)) && a.point(box('sum')) },
  ];
  // (the decimals: the digits of one; the ? on one of them; two beside each other)
  const TENTHS: Stop[] = [
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
      kid: 'Or we write our own, one question at a time. We drag a 4 to the tenths. Then a 7 to the hundredths. A tap works, too.',
      act: async a => (await press(a, way(1))) && (await a.at(/We drag/)) && (await put(a, '4', 'a')) && (await a.at(/Then a/)) && put(a, '7', 'b') },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: '4', b: '7', on: 'b' }),
      kid: 'The decimal is made for us. The student reads it from a colored square. The stars say how hard it is. We add it to the test.',
      act: async a => (await a.point(box('sum'))) && (await a.at(/stars/)) && (await a.point(one('.cs-own .cs-stars'))) && (await a.at(/We add/)) && press(a, one('[data-add]')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { a: '4', b: '7', on: 'b' }),
      kid: 'The question mark is what the student finds. We can drag it onto a digit: how many hundredths?',
      act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(/how many/)) && a.point(one('.cs-eq'), 0.3, 0.75) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, THREE], { way: 'tiles' }),
      kid: 'On Use it we write two decimals: a 5 here, then 4 and 5 there. Which one is bigger? The student finds the sign.',
      act: async a => (await press(a, side(1))) && (await a.at(/a 5/)) && (await press(a, tile('d:5'))) && (await a.at(/then 4/)) && (await press(a, box('b'))) && (await press(a, tile('d:4'))) && (await press(a, tile('d:5'))) && (await a.at(/the sign/)) && a.point(box('sum')) },
  ];
  // (it. 1254, two fractions with their own bottoms: four boxes, one after the other; the ? on a top; a whole number, and the third side)
  const FRAC5: Stop[] = [
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
      kid: 'Or we write our own. We drag a 1 over a 2. Then a 1 over a 3: a tap works, too.',
      act: async a => (await press(a, way(1))) && (await a.at(/We drag/)) && (await put(a, '1', 'a')) && (await put(a, '2', 'd')) && (await a.at(/Then a/)) && (await press(a, tile('d:1'))) && press(a, tile('d:3')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: '1', d: '2', b: '1', e: '3', on: 'e' }),
      kid: `${r} is worked out for us. The stars say how hard it is, and why: both need the same bottom, 6. We add it to the test.`,
      act: async a => (await a.point(box('sum'))) && (await a.at(/stars/)) && (await a.point(one('.cs-own .cs-stars'))) && (await a.at(/We add/)) && press(a, one('[data-add]')) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { side: 2, a: '1', d: '3', b: '2', e: '5', on: 'e' }),
      kid: 'The question mark is what the student finds. We can drag it onto a top: 1 third times how many fifths makes 2 fifteenths?',
      act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(/how many fifths/)) && a.point(one('.cs-eq'), 0.3, 0.75) },
    { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO], { way: 'tiles' }),
      kid: rule?.neg ? 'Numbers can be below zero, too. On Divide we tap the minus and a 3, and a 1 under it: that is minus 3. Then 2 sevenths.' : rule?.sides?.[3] ? 'Divide has whole numbers, too. We tap 3, and a 1 under it: that is just 3. Then 2 sevenths.' : 'Multiply has whole numbers, too. We tap 3, and a 1 under it: that is just 3. Then 2 sevenths.',
      act: async a => (await press(a, side(rule?.sides?.[3] ? 3 : 2))) && (await a.at(/[Ww]e tap/)) && (!rule?.neg || (await press(a, tile('d:−')))) && (await press(a, tile('d:3'))) && (await a.at(/a 1 under/)) && (await press(a, tile('d:1'))) && (await a.at(/Then 2/)) && (await press(a, box('b'))) && (await press(a, tile('d:2'))) && press(a, tile('d:7')) },
  ];
  // (decimals: as the sums, but the point has its key; the second number is tapped)
  const DEC2: Stop = { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
    kid: `Or we write our own, one question at a time. We drag the ${A[0]} into the first box. Then we tap the point, and the ${A[2]}. The second number is ${B}.`,
    act: async a => { const tap = async (n: string): Promise<boolean> => { for (const d of n) if (!(await press(a, tile(`d:${d}`)))) return false; return true; }; return (await press(a, way(1))) && (await a.at(/We drag/)) && (await put(a, A[0], 'a')) && (await a.at(/Then we/)) && (await tap(A.slice(1))) && (await a.at(/The second/)) && (await press(a, box('b'))) && tap(B); } };
  // (it. 1255) a subject of grade 6: two boxes, then the ? on one of them, then the other side
  const six = (t: Tour): Stop[] => {
    const put2 = async (a: Act, l: string, to: string | null): Promise<boolean> => { if (to && !(await press(a, box(to)))) return false; for (const d of l) if (!(await press(a, tile(`${t.list ? 'c' : 'd'}:${d}`)))) return false; return true; };
    const at: Partial<Shop> = t.list ? { purse: [...`${t.a}${t.b}`] } : { a: t.a, b: t.b, d: t.d ?? '', on: t.d ? 'd' : t.b ? 'b' : 'a' };
    // (it. 1256: boxes of more than one digit are pressed one by one; the other side can have a third box when this one has none)
    const own = !rule?.box, od = t.od ?? t.d ?? '', into = async (a: Act, l: readonly [string, string][]): Promise<boolean> => { for (const [n, to] of l) if (n && !(await put2(a, n, to))) return false; return true; };
    return [
      { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }), kid: `Or we write our own, one question at a time. ${t.drag}${/We tap/.test(t.drag) ? '' : ' A tap works, too.'}`,
        act: async a => { if (!(await press(a, way(1))) || !(await a.at(/We drag|We tap/))) return false; if (t.list) return (await carry(a, tile(`c:${t.a}`), box('purse'))) && (await a.at(/Then/)) && put2(a, t.b, null); if (t.d) return own ? into(a, [[t.a, 'a'], [t.b, 'b'], [t.d, 'd']]) : put2(a, t.a + t.b + t.d, null); return (await put(a, t.a, 'a')) && (await a.at(/Then/)) && put(a, t.b, 'b'); } },
      { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], at), kid: `${t.is} The stars say how hard it is. When we like the question, we add it to the test.`,
        act: async a => (await a.point(box(t.d ? 'd' : 'sum'))) && (await a.at(/stars/)) && (await a.point(one('.cs-own .cs-stars'))) && (await a.at(/add it/)) && press(a, one('[data-add]')) },
      { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], at), kid: `The question mark is what the student finds. ${t.move} ${t.ask}`,
        act: async a => (t.still ? (await a.point(box('sum'))) && a.at(t.asked) : (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box(t.to ?? 'b'))) && (await a.at(t.asked)) && a.point(one('.cs-eq'), 0.3, 0.75)) },
      { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO], { way: 'tiles' }), kid: t.other,
        act: async a => (await press(a, side(1))) && (await a.at(/we write|we tap/)) && (own && od ? await into(a, [[t.oa, 'a'], [t.ob, 'b'], [od, 'd']]) : (await put2(a, t.oa, null)) && (!t.ob || (await put2(a, t.ob, od ? null : 'b'))) && (!od || (await put2(a, od, null)))) && a.point(box(od ? 'd' : 'sum')) },
    ];
  };
  const all10: Stop[] = [
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made', kind: first, many: 2 }),
    kid: 'Let us build a test together. The quickest way: questions made for us. We choose a kind, then how many, and add them all at once.',
    act: async a => (await a.at(/choose a kind/)) && (await press(a, pick('What kind of questions', kind))) && (await a.at(/how many/)) && (await press(a, one('.cs-many [aria-label="One more"]'))) && (await a.at(/add them/)) && press(a, one('[data-made]')) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { way: 'made' }),
    kid: `Or we write our own, one question at a time. We drag ${A.length > 1 ? two(A) : `a ${A}`} into ${drag[0]}. Then ${B.length > 1 ? two(B) : `${B === '8' ? 'an' : 'a'} ${B}`} into ${drag[1]}. A tap works, too.`,
    act: async a => (await press(a, way(1))) && (await a.at(/We drag/)) && (await put(a, A, 'a')) && (await a.at(/Then/)) && put(a, B, 'b') },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([], { a: A, b: B, on: 'b' }),
    kid: `${r} is worked out for us. The stars say how hard it is. When we like the question, we add it to the test.`,
    act: async a => {
      if (!(await a.point(box('sum'))) || !(await a.at(/stars/)) || !(await a.point(one('.cs-say .cs-stars')))) return false;
      return (await a.at(/add it/)) && press(a, one('[data-add]'));
    } },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE], { a: text(TWO.a), b: text(TWO.b), on: 'b' }),
    kid: `The question mark is what the student has to find. ${move} Now the question is: ${ask}`,
    act: async a => (await a.at(/We can drag/)) && (await carry(a, tile('q:'), box('b'))) && (await a.at(asked)) && a.point(one('.cs-eq'), 0.3, 0.75) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO]),
    kid: `We can write it by hand, too. Let us write ${hand}. It turns into print by itself.`,
    act: async a => (await press(a, pick('Digits or by hand', 1))) && (await a.at(writes)) && (a.hide(), await write(a, op)) },
  { find: () => els(one('.cs-list')), intro: bring('.cs-list', true), prep: ready([ONE, TWO, THREE]),
    kid: 'Here is our test. Drag a question to another place. Tap it to change it. Tap the stars for more points, or fewer. The cross takes it out.',
    act: async a => (await a.at(/Drag a question/)) && (await carry(a, row(2)?.querySelector<HTMLElement>('.cs-grip') ?? null, row(0)?.querySelector<HTMLElement>('.cs-grip') ?? null, 0.2)) && (await a.at(/Tap it/)) && (await a.point(row(0)?.querySelector<HTMLElement>('.cs-shown') ?? null)) && (await a.tap()) && (await a.at(/the stars/)) && (await press(a, row(0)?.querySelector<HTMLElement>('.cs-stars') ?? null)) && (await a.at(/cross/)) && a.point(row(0)?.querySelector<HTMLElement>('.cs-off') ?? null) },
  { find: () => els(one('.cs-bench')), intro: bench, prep: ready([ONE, TWO, THREE], { way: 'made' }),
    kid: 'Options can stay as they are. Or we choose: no clock, one clock for the whole test, or a clock for each question.',
    act: async a => (await press(a, way(2))) && (await a.at(/no clock/)) && (await a.point(pick('Time', 0))) && (await a.at(/one clock/)) && (await press(a, pick('Time', 1))) && (await a.at(/a clock for each/)) && (await press(a, pick('Time', 2))) && press(a, one('.cs-mins [aria-label="Less time"]')) },
  { find: () => els(one('.cs-set')), intro: bench, prep: ready([ONE, TWO, THREE], { way: 'opts' }),
    kid: `The student writes the answer, or picks it from four. ${shown} And the order can be a new one every time.`,
    act: async a => (await a.at(/picks/)) && (await press(a, pick('Answers', 1))) && (await a.at(look)) && (await press(a, pick(rule?.look.name ?? '', 1))) && (await a.at(/order/)) && press(a, pick('Order', 1)) },
  { find: () => els(one('.cs-foot')), intro: bring('.cs-foot'), prep: ready([ONE, TWO, THREE]),
    kid: 'Press Start test, and the student can begin. The points come at the end. Save keeps the test for later. New test starts an empty one. Exit leaves. If our test is not saved, we are asked first.',
    act: async a => (await a.point(one('[data-start-custom]'))) && (await a.at(/Save/)) && (await a.point(one('[data-save]'))) && (await a.at(/New test/)) && (await a.point(one('[data-new]'))) && (await a.at(/Exit/)) && a.point(one('[data-exit]')) },
  { find: () => els(one('.cs-top')), intro: bring('.cs-top'), prep: ready([ONE, TWO, THREE]),
    kid: 'We can give the test a name. Every test we save stays in My tests, on this device. There we start it again, or change it.',
    act: async a => (await a.point(one('.cs-name input'), 0.3)) && (await a.at(/My tests/)) && a.point(one('.cs-top [role="tab"]:nth-child(2)')) },
  ];
  // (stops 2 to 5 are the digits and the paper)
  if (rule?.tour) return [all10[0], ...six(rule.tour), ...all10.slice(5)];
  if (rule?.dec) return [all10[0], DEC2, ...all10.slice(2)];
  const OWN = coins ? MONEY : rule?.four ? ((rule.sides?.length ?? 0) > 2 ? FRAC5 : EQUAL) : rule?.pack ? TENTHS : rule?.under ? FRAC : null;
  return OWN ? [all10[0], ...OWN, ...all10.slice(5)] : all10;
};
