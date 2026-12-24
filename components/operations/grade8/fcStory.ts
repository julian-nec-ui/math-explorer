// (it. 1062) Factoring, Explain to Me: the pieces of the sum on the board; what they have in common (or which numbers fit); put together
// into one rectangle (square) as the voice says it; its sides are the factors; the rule; a check at x = 2
import type { StoryKit } from './boardShell';
import { fcAt, fcText, pairsOf, type FcEx } from './fcGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
export async function fcStory(e: FcEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { a, b, q } = e, T = fcText(e), C = fcAt(e, 2);
  if (e.k === 0) {
    await tell(`Look: ${T.say.q}. ${a} bars of x, and ${a * b} small squares.`, [['Look', all(line('q'), dr('g', 700))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Both are ${a} times something: ${a} times x, and ${a} times ${b}.`, [['Both', line('mid')]]);
    if (!(await next())) return false;
    await tell(`So make ${a} equal rows: in each, one x and ${b} small squares.`, [['rows', all(dr('r', 1600), put('eq', 1))]], { fig: true });
  } else if (e.k === 1) {
    await tell(`Look: ${T.say.q}. A big square x squared, and ${b} bars of x.`, [['Look', all(line('q'), dr('g', 700))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Both have an x: x times x, and ${b} times x.`, [['Both', line('mid')]]);
    if (!(await next())) return false;
    await tell(`Stand the bars beside the square: one rectangle, x high and x plus ${b} wide.`, [['Stand', all(dr('a', 1600), put('eq', 1))]], { fig: true });
  } else if (e.k === 2) {
    await tell(`Look: ${T.say.q}. That is x squared, without a small square ${b} by ${b}.`, [['Look', all(line('q'), dr('g', 900))], ['without', all(dr('c', 1100), line('mid'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Cut off the bottom piece, turn it, and stand it at the side: a rectangle, x plus ${b} wide and x minus ${b} high.`, [['Cut', dr('o', 600)], ['turn', dr('m', 1500)], ['rectangle', put('eq', 1)]], { fig: true });
  } else if (e.k === 3) {
    await tell(`Look: ${T.say.q}. A big square, two strips of ${b} x, and ${b * b} small ones: a small square ${b} by ${b}.`, [['Look', all(line('q'), dr('g', 800))], ['small', line('mid')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Put the strips at two sides of the big square, and the small square in the corner. One square: its side is x plus ${b}.`, [['Put', dr('a', 1400)], ['corner', dr('b', 1200)], ['One', put('eq', 1)]], { fig: true });
  } else {
    const P = pairsOf(b * q);
    await tell(`Look: ${T.say.q}. We need two numbers: times each other they make ${b * q}, and added they make ${b + q}.`, [['Look', all(line('q'), dr('g', 800))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Try the pairs for ${b * q}: ${P.map(([u, v]) => `${u} and ${v}`).join(', ')}. ${b} and ${q} add up to ${b + q}!`, [['pairs', all(dr('s', 1800), line('pairs'))], [`${b + q}!`, line('mid')]]);
    if (!(await next())) return false;
    await tell(`So the strips are ${b} x and ${q} x. Put them round the big square, and the ${b * q} small squares in the corner: a rectangle, x plus ${b} by x plus ${q}.`, [['Put', dr('a', 1400)], ['corner', dr('b', 1200)], ['rectangle', put('eq', 1)]], { fig: true });
  }
  if (!(await next(900))) return false;
  await tell(`So ${T.say.q} = ${T.say.ans}.`, [['So', all(put('eq', 2), line('ans'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`The rule, with any letters: ${T.rule.replace(/²/g, ' squared').replace(/·/g, ' times ')}.`, [['rule', line('rule')]]);
  if (!(await next(900))) return false;
  await tell(`Check it with x = 2. The sum gives ${C.qv}, and the product gives ${C.av}. The same!`, [['Check', line('chk')]]);
  if (!(await next(900))) return false;
  await say('Done! Factoring writes a sum as a product: the pieces put together into one rectangle, its sides are the factors.', true);
}
