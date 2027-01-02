// (it. 1256, Julian: Custom for grade 7) Negative Numbers in the workshop: + − × ÷ with whole numbers that may be below zero (the keypad has a minus). Always on one line, −7 + 4 = ?, the second
// one in parentheses: 4 − (−7). Two sides under the same tabs: the answer is asked, or one of the two numbers; six kinds on each. The answer is always whole
import { behind, below } from '../model/additionModel';
import { rand } from '../model/choices';
import type { Asked, Points, Rule, Spot, Tour } from './customRules';

type Op4 = 'add' | 'sub' | 'mul' | 'div';
const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1), pick = (...l: number[]): number => l[rand(l.length)], flip = (n: number): number => (rand(2) ? -n : n);
const SIGN: Record<Op4, '+' | '−' | '×' | '÷'> = { add: '+', sub: '−', mul: '×', div: '÷' };
const is = (op: Op4, a: number, b: number): number => { const v = op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : a / b; return v === 0 ? 0 : v; };
/** how to think of it, under the question: 4 − (−7) is 4 + 7 */
export const thinkOf = (op: string, a: number, b: number): string => {
  const x = Math.abs(a), y = Math.abs(b), s = SIGN[op as Op4];
  if (op === 'sub') return `${below(a)} + ${behind(-b)}`;
  if (op === 'mul' || op === 'div') return `${x} ${s} ${y}, ${a < 0 && b < 0 ? 'and two minuses make a plus' : 'with a minus'}`;
  return a < 0 && b < 0 ? `${x} + ${y}, with a minus` : x === y ? 'they are opposites' : `${Math.max(x, y)} − ${Math.min(x, y)}, with the sign of ${below(x > y ? a : b)}`;
};
const hard = (op: Op4) => ({ a, b, find }: Asked): { pts: Points; say: string } => {
  const m = find !== 'sum', big = Math.max(Math.abs(a), Math.abs(b)) > (op === 'mul' || op === 'div' ? 12 : 20), two = a < 0 && b < 0, up = (p: number, say: string) => ({ pts: Math.min(3, p + (m ? 1 : 0) + (big ? 1 : 0)) as Points, say: m ? 'a number is missing' : say });
  if (op === 'add') return two ? up(1, 'both below zero') : a + b === 0 ? up(1, 'two opposites') : up(a + b > 0 ? 1 : 2, a + b > 0 ? 'over zero' : 'two signs, still below zero');
  if (op === 'sub') return b < 0 ? up(2, 'minus a minus is a plus') : a < 0 ? up(1, 'further below zero') : up(1, 'past zero');
  return two ? up(2, 'two minuses make a plus') : up(1, 'one minus: below zero');
};
const no = (op: Op4) => (a: number, b: number, find: Spot): string => {
  if (op === 'div') { if (!b) return 'We can’t divide by 0.'; if (!a) return 'A 0 makes no question here.'; if (a % b) return 'The answer should be whole.'; } else if (!a || !b) return 'A 0 makes no question here.';
  if (a > 0 && b > 0 && (op !== 'sub' || a >= b)) return op === 'sub' ? 'Go past zero, or press the −.' : 'Put a minus before one of them.';
  return op === 'div' && Math.abs(b) === 1 && find !== 'sum' ? 'Take a bigger one than 1.' : '';
};
const T: Record<Op4, Tour> = {
  add: { kind: 0, drag: 'We drag the minus and a 7 into the first box. Then a 4 into the second.', a: '−7', b: '4', is: 'The answer, minus 3, is worked out for us.', move: 'On this side it stays on the answer.', ask: 'Minus 7 plus 4 is how much?', asked: /is how much/, other: 'On the other side we write minus 4 and 9, and the second number is asked. Minus 4 plus what makes 5?', oa: '−4', ob: '9', items: [{ a: -7, b: 4, find: 'sum', k: 'go', pts: 2 }, { a: -4, b: 9, find: 'b', k: 'miss', pts: 2 }, { a: -5, b: -8, find: 'sum', k: 'go', pts: 1 }], still: true },
  sub: { kind: 2, drag: 'We drag a 4 into the first box. Then the minus and a 7 into the second.', a: '4', b: '−7', is: 'The answer, 11, is worked out for us.', move: 'On this side it stays on the answer.', ask: '4 minus minus 7 is how much?', asked: /is how much/, other: 'On the other side we write 3 and 8, and the second number is asked. 3 minus what makes minus 5?', oa: '3', ob: '8', items: [{ a: 4, b: -7, find: 'sum', k: 'go', pts: 2 }, { a: 3, b: 8, find: 'b', k: 'miss', pts: 2 }, { a: -3, b: 5, find: 'sum', k: 'go', pts: 1 }], still: true },
  mul: { kind: 1, drag: 'We drag the minus and a 6 into the first box. Then a 7 into the second.', a: '−6', b: '7', is: 'The answer, minus 42, is worked out for us.', move: 'On this side it stays on the answer.', ask: 'Minus 6 times 7 is how much?', asked: /is how much/, other: 'On the other side we write minus 5 and 8, and the second number is asked. Minus 5 times what makes minus 40?', oa: '−5', ob: '8', items: [{ a: -6, b: 7, find: 'sum', k: 'go', pts: 1 }, { a: -5, b: 8, find: 'b', k: 'miss', pts: 2 }, { a: -6, b: -8, find: 'sum', k: 'go', pts: 2 }], still: true },
  div: { kind: 1, drag: 'We drag the minus, a 4 and a 2 into the first box. Then a 7 into the second.', a: '−42', b: '7', is: 'The answer, minus 6, is worked out for us.', move: 'On this side it stays on the answer.', ask: 'Minus 42 divided by 7 is how much?', asked: /is how much/, other: 'On the other side we write minus 24 and 6, and the second number is asked. Minus 24 divided by what makes minus 4?', oa: '−24', ob: '6', items: [{ a: -42, b: 7, find: 'sum', k: 'go', pts: 1 }, { a: -24, b: 6, find: 'b', k: 'miss', pts: 2 }, { a: -48, b: -8, find: 'sum', k: 'go', pts: 2 }], still: true },
};
const base = (op: Op4, key: string, kinds: Rule['kinds'], two: (k: string) => [number, number]): Rule => ({
  sign: SIGN[op], key, neg: true, most: [2, 2], of: (a, b) => is(op, a, b), total: (a, b) => below(is(op, a, b)), no: no(op), hard: hard(op), eg: '', kinds, tour: T[op],
  sides: ['Work it out', 'What is missing'], ask: side => (side ? 'b' : 'sum'), spots: side => (side ? ['b', 'a'] : ['sum']), spotNo: 'The other side asks for a number.', kindOf: (_a, _b, find) => (find === 'sum' ? 'go' : 'miss'), sideOf: k => (k === 'miss' ? 1 : 0), boxed: () => true,
  one: k => { const [a, b] = two(k.slice(1)); return k[0] === 'm' ? [a, b, rand(3) ? 'b' : 'a', 'miss'] : [a, b, 'sum', 'go']; },
  look: { name: 'Hint', say: 'with a hint', of: [['line', 'Hidden', 'Only the numbers'], ['column', 'Shown', 'Under the question, how to think of it. Only where the answer is asked']] },
});
/** the same six on both sides, in their own words (`g`: the answer is asked, `m`: a number) */
const both = (go: readonly (readonly [string, string, string])[], miss: readonly (readonly [string, string, string])[]): Rule['kinds'] => [...go.map(([id, say, eg]) => ({ id: `g${id}`, say, eg, side: 0 })), ...miss.map(([id, say, eg]) => ({ id: `m${id}`, say, eg, side: 1 }))];
const OF: Record<Op4, Rule> = {
  add: base('add', '+', both(
    [['x', 'Two signs', '−7 + 4'], ['n', 'Both below zero', '−5 + (−8)'], ['o', 'Over zero', '−4 + 9'], ['s', 'Plus a minus', '6 + (−9)'], ['z', 'Opposites', '−6 + 6'], ['t', 'Two digits', '−36 + 18']],
    [['x', 'Two signs', '−7 + ? = −3'], ['n', 'Both below zero', '−5 + ? = −13'], ['o', 'Over zero', '−4 + ? = 5'], ['s', 'Plus a minus', '6 + ? = −3'], ['z', 'To zero', '−6 + ? = 0'], ['t', 'Two digits', '−36 + ? = −18']]),
  k => { if (k === 'x') { const a = from(4, 15); return [-a, from(1, a - 1)]; } if (k === 'n') return [-from(2, 12), -from(2, 12)]; if (k === 'o') { const a = from(2, 9); return [-a, a + from(1, 9)]; } if (k === 's') { const a = from(2, 12), b = from(2, 15); return [a, -(b === a ? b + 1 : b)]; } if (k === 'z') { const a = flip(from(3, 30)); return [a, -a]; }
    const a = from(21, 79), b = from(12, 69), y = b === a ? b + 1 : b; return pick(0, 1, 2) ? (rand(2) ? [-a, y] : [a, -y]) : [-a, -Math.min(y, 99 - 12)]; }),
  sub: base('sub', '', both(
    [['p', 'Past zero', '4 − 9'], ['f', 'Further below', '−3 − 5'], ['m', 'Minus a minus', '4 − (−7)'], ['b', 'Two minuses', '−8 − (−3)'], ['o', 'Back over zero', '−5 − (−12)'], ['t', 'Two digits', '−24 − 38']],
    [['p', 'Past zero', '4 − ? = −5'], ['f', 'Further below', '−3 − ? = −8'], ['m', 'Minus a minus', '4 − ? = 11'], ['b', 'Two minuses', '−8 − ? = −5'], ['o', 'Back over zero', '−5 − ? = 7'], ['t', 'Two digits', '−24 − ? = −62']]),
  k => { if (k === 'p') { const a = from(1, 12); return [a, a + from(1, 12)]; } if (k === 'f') return [-from(2, 12), from(2, 12)]; if (k === 'm') return [from(2, 15), -from(2, 12)]; if (k === 'b') { const a = from(4, 15); return [-a, -from(1, a - 1)]; } if (k === 'o') { const a = from(2, 12); return [-a, -(a + from(1, 9))]; }
    const a = from(12, 69), b = from(12, 69); return pick(0, 1, 2) ? (rand(2) ? [-a, b] : [a, -b]) : [-a, -b]; }),
  mul: base('mul', 'x*×', both(
    [['n', 'Both below zero', '−6 × (−8)'], ['x', 'The first one', '−6 × 7'], ['s', 'The second one', '7 × (−4)'], ['e', 'Times tens', '−30 × 4'], ['o', 'By minus 1', '−1 × 9'], ['t', 'Two digits', '−12 × (−6)']],
    [['n', 'Two minuses', '−6 × ? = 48'], ['x', 'One minus', '−6 × ? = −42'], ['s', 'The second one', '7 × ? = −28'], ['e', 'Times tens', '−30 × ? = −120'], ['o', 'The sign turns', '9 × ? = −9'], ['t', 'Two digits', '−12 × ? = 72']]),
  k => { if (k === 'n') return [-from(2, 9), -from(2, 9)]; if (k === 'x') return [-from(2, 9), from(2, 9)]; if (k === 's') return [from(2, 9), -from(2, 9)]; if (k === 'e') { const a = 10 * from(2, 9), b = from(2, 9); return rand(2) ? [-a, b] : rand(2) ? [-a, -b] : [a, -b]; } if (k === 'o') { const a = from(2, 30); return rand(2) ? [-a, -1] : [a, -1]; }
    const a = from(11, 25), b = from(3, 9); return rand(2) ? [-a, -b] : rand(2) ? [-a, b] : [a, -b]; }),
  div: base('div', '/÷', both(
    [['n', 'Both below zero', '−48 ÷ (−8)'], ['x', 'The first one', '−42 ÷ 7'], ['s', 'The second one', '36 ÷ (−4)'], ['e', 'With tens', '−80 ÷ 4'], ['o', 'By minus 1', '−9 ÷ (−1)'], ['t', 'Two digits', '−96 ÷ 12']],
    [['n', 'Two minuses', '−48 ÷ ? = 6'], ['x', 'One minus', '−42 ÷ ? = −6'], ['s', 'The second one', '36 ÷ ? = −9'], ['e', 'With tens', '−80 ÷ ? = −20'], ['o', 'The first number', '? ÷ 3 = −7'], ['t', 'Two digits', '−96 ÷ ? = 8']]),
  k => { if (k === 'e') { const b = from(2, 4), r = 10 * from(1, Math.floor(9 / b)); return rand(2) ? [-b * r, b] : [b * r, -b]; } if (k === 'o') return [flip(from(2, 30)), -1]; if (k === 't') { const b = from(11, 16), r = from(2, Math.floor(99 / b)); return rand(2) ? [-b * r, b] : [-b * r, -b]; }
    const b = from(2, 9), r = from(2, 9); return k === 'n' ? [-b * r, -b] : k === 'x' ? [-b * r, b] : [b * r, -b]; }),
};
// (÷, « The first number »: that one is always asked)
const div1 = OF.div.one; OF.div = { ...OF.div, one: k => { if (k !== 'mo') return div1(k); const b = from(2, 9), r = from(2, 9); return [-b * r, b, 'a', 'miss']; } };
export const negRule = (op: string): Rule => OF[op as Op4] ?? OF.add;
