// (it. 1061) Short formulas, Explain to Me: the product drawn as an area — its sides named, then each piece named as it comes, in step
// with the voice; the like pieces put together; the rule in letters; and a check at x = 2
import type { StoryKit } from './boardShell';
import { fmAt, fmText, type FmEx } from './fmGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
export async function fmStory(e: FmEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, b = e.p, q = e.k === 3 ? e.q : e.p, T = fmText(e), C = fmAt(e, 2);
  if (e.k === 0 || e.k === 3) {
    const sq = e.k === 0;
    await tell(sq ? `Look: x plus ${b}, squared. That is a square, its side x plus ${b}.` : `Look: x plus ${b}, times x plus ${q}. That is a rectangle: x plus ${b} wide, x plus ${q} high.`, [['Look', line('q')], [sq ? 'square' : 'rectangle', dr('g', 1300)]], { fig: true });
    if (!(await next())) return false;
    await tell('Cut it where x ends, both ways: four pieces.', [['Cut', dr('h', 1000)]], { fig: true });
    if (!(await next())) return false;
    await tell(`x times x is x squared. x times ${b} is ${b} x. ${sq ? 'And again' : `x times ${q} is ${q} x`}, ${sq ? `${b} x` : ''}. ${b} times ${q} is ${b * q}.`.replace(' ,', ','),
      [['squared', put('p', 0.25)], [`${b}`, put('p', 0.5)], [sq ? 'again' : `${q}`, all(put('p', 0.75), line('pc'))], ['is', () => undefined], [`${b * q}.`, put('p', 1)]], { fig: true });
    if (!(await next())) return false;
    await tell(sq ? `The two middle pieces are the same, ${b} x each: put them together, ${2 * b} x.` : `The two middle pieces are both x times a number: put them together, ${b + q} x.`, [['put', all(dr('o', 700), dr('m', 1300))], ['together', all(put('eq', 1), line('ans'))]], { fig: true });
  } else if (e.k === 1) {
    await tell(`Look: x minus ${b}, squared. Start with a square of side x: x squared.`, [['Look', line('q')], ['square', dr('g', 1200)]], { fig: true });
    if (!(await next())) return false;
    await tell(`Take off a strip ${b} wide along the top: minus ${b} x. And one down the side: minus ${b} x again.`, [['top', dr('p', 900)], ['side', all(put('p', 1), line('pc'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`But the corner was taken twice! Give it back once: plus ${b * b}.`, [['corner', () => undefined], ['back', dr('c', 900)]], { fig: true });
    if (!(await next())) return false;
    await tell(`What is left is a square of side x minus ${b}.`, [['left', all(dr('f', 1100), put('eq', 1), line('ans'))]], { fig: true });
  } else {
    await tell(`Look: x minus ${b}, times x plus ${b}. Start with a square of side x: x squared.`, [['Look', line('q')], ['square', dr('g', 1200)]], { fig: true });
    if (!(await next())) return false;
    await tell(`Take away a small square from the corner, ${b} by ${b}: minus ${b * b}.`, [['away', all(dr('c', 1100), line('pc'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Now cut off the bottom piece, turn it, and stand it at the side. It is a rectangle: x plus ${b} wide, x minus ${b} high.`, [['cut', dr('o', 600)], ['turn', dr('m', 1500)], ['rectangle', all(put('eq', 1), line('ans'))]], { fig: true });
  }
  if (!(await next(900))) return false;
  await tell(`So ${T.say.q} = ${T.say.ans}.`, [['So', all(put('eq', 2), line('ans'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`The rule, with any letters: ${T.rule.replace(/²/g, ' squared').replace(/·/g, ' times ')}.`, [['rule', line('rule')]]);
  if (!(await next(900))) return false;
  await tell(`Check it with x = 2. The start gives ${C.qv}, and ${T.say.ans} gives ${C.av}. The same!`, [['Check', line('chk')]]);
  if (!(await next(900))) return false;
  await say(e.k === 2 ? 'Done! The difference of two squares: a minus b, times a plus b, is a squared minus b squared.' : 'Done! Draw it as an area, and the formula is the sum of its pieces.', true);
}
