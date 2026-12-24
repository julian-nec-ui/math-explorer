// (it. 1063) Algebraic fractions, Explain to Me: the top (and bottom) written as products; the same chip on top and bottom goes — it is
// 1 —; adding: the same bottom first; multiplying: one fraction; dividing: the second turned over. In step with the voice; a check
import type { StoryKit } from './boardShell';
import { afAt, afText, fmtV, type AfEx } from './afGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
export async function afStory(e: AfEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { a, b, c } = e, T = afText(e), X = e.k === 0 || e.k === 4 ? b + 2 : 2, C = afAt(e, X);
  await tell(`Look: ${T.say.q}.`, [['Look', line('q')]], { fig: true });
  if (!(await next())) return false;
  if (e.k === 0 || e.k === 1) {
    await tell(e.k === 0 ? `Write the top as a product: x squared minus ${b * b} is x minus ${b}, times x plus ${b}.` : `Write both as products: ${a} times, x plus ${b}, over ${c} times, x plus ${b}.`, [['product', all(dr('f', 1300), line('s0'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`x plus ${b} on top and x plus ${b} at the bottom`.replace(e.k === 0 ? /x plus/g : /$^/, e.k === 0 ? 'x minus' : '') + ': the same chip, divided by itself, is 1. Strike them out.', [['Strike', all(dr('c', 1100), line('s1'))]], { fig: true });
    if (!(await next())) return false;
    await tell('What is left is the answer.', [['left', all(dr('r', 1000), put('eq', 1))]], { fig: true });
  } else if (e.k === 2) {
    await tell(`The bottoms are the same, x. So keep x, and add the tops: ${a} plus ${b}.`, [['add', all(dr('s', 1400), line('s0'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`${a} plus ${b} is ${a + b}.`, [['is', all(dr('r', 800), put('eq', 1))]], { fig: true });
  } else if (e.k === 3) {
    await tell(`The bottoms are not the same: x and ${c} x. Multiply the first one by ${c}, top and bottom: it stays the same number.`, [['Multiply', all(dr('k', 1200), line('s0'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`${a} times ${c} is ${a * c}, and x times ${c} is ${c} x.`, [['is', dr('m', 1000)]], { fig: true });
    if (!(await next())) return false;
    await tell(`Now the bottoms are the same. Keep ${c} x, and add the tops: ${a * c} plus ${b} is ${a * c + b}.`, [['add', all(dr('s', 1400), line('s1'))], [`${a * c + b}.`, all(dr('r', 800), put('eq', 1))]], { fig: true });
  } else if (e.k === 4) {
    await tell('Multiply: top times top, bottom times bottom. One fraction.', [['One', all(dr('m', 1300), line('s0'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`x minus ${b} on top and at the bottom: it is 1. Strike them out.`, [['Strike', all(dr('c', 1100), line('s1'))]], { fig: true });
    if (!(await next())) return false;
    await tell('What is left is the answer.', [['left', all(dr('r', 1000), put('eq', 1))]], { fig: true });
  } else {
    await tell('To divide by a fraction, turn it over and multiply.', [['turn', all(dr('v', 1300), line('s0'))]], { fig: true });
    if (!(await next())) return false;
    await tell('Now one fraction. And x squared is x times x.', [['one', all(dr('m', 1200), line('s1'))], ['times', dr('f', 900)]], { fig: true });
    if (!(await next())) return false;
    await tell('An x on top and an x at the bottom: it is 1. Strike them out. What is left is the answer.', [['Strike', dr('c', 1100)], ['left', all(dr('r', 1000), put('eq', 1))]], { fig: true });
  }
  if (!(await next(900))) return false;
  await tell(`So ${T.say.q} = ${T.say.ans}.`, [['So', all(put('eq', 1), line('ans'))]], { fig: true });
  if (!(await next(900))) return false;
  await tell(`Check it with x = ${X}. The start gives ${fmtV(C.qv)}, and the answer gives ${fmtV(C.av)}. The same!`, [['Check', line('chk')]]);
  if (!(await next(900))) return false;
  await say(e.k === 2 || e.k === 3 ? 'Done! To add fractions, make the bottoms the same first.' : 'Done! A chip on top and the same chip at the bottom make 1: strike them out.', true);
}
