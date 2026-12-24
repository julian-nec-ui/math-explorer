// (it. 1068) Square roots, Explain to Me: the side of a square of tiles; a square cut into equal ones; two squares compared; chips counted;
// a rectangle of equal squares, or how many fit; the bottom made a plain number. In step with the voice, then the answer and a check
import type { StoryKit } from './boardShell';
import { rdCheck, rdText, type RdEx } from './rdGeo';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const all = (...f: (() => void)[]) => () => f.forEach(x => x());
export async function rdStory(e: RdEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { a, b, c, d } = e, T = rdText(e), C = rdCheck(e), fig = { fig: true };
  if (e.k === 0) {
    const n = a * a;
    await tell(`The square root of ${n}. Take ${n} small tiles and make a square of them: ${a} rows of ${a}.`, [['root', line('q')], ['make', dr('g', 1900)], ['rows', line('s0')]], fig);
    if (!(await next())) return false;
    await tell(`Its side is ${a}. The side of the square is the square root: ${a} times ${a} is ${n}.`, [['side', dr('s', 800)], ['root', all(put('eq', 1), line('ans'))]], fig);
    if (!(await next(900))) return false;
    if (b !== n) {
      await tell(`What about ${b}? ${n} tiles make the square, and ${b - n} more ${b - n === 1 ? 'is' : 'are'} not enough for the next one, ${a + 1} by ${a + 1}.`, [['make', dr('b', 1500)]], fig);
      if (!(await next())) return false;
      await tell(`So the square root of ${b} is between ${a} and ${a + 1}: ${C.say}.`, [['between', line('more')], ['about', line('chk')]], fig);
      if (!(await next(900))) return false;
    }
    await say('Done! The square root of a number is the side of the square with that area.', true);
    return;
  }
  if (e.k === 1) {
    const n = a * a * b;
    await tell(`The square root of ${n}: a square with the area ${n}, and we look for its side.`, [['square', line('q')]], fig);
    if (!(await next())) return false;
    await tell(`${n} is ${a * a} times ${b}. So cut it into ${a * a} equal squares, each with the area ${b}.`, [['times', line('s0')], ['cut', dr('g', 1300)]], fig);
    if (!(await next())) return false;
    await tell(`The side of a small one is the square root of ${b}. There are ${a} of them along the big side.`, [['side', all(dr('s', 1300), line('s1'))]], fig);
    if (!(await next())) return false;
    await tell(`So the big side is ${a} times the square root of ${b}. We say ${a} root ${b}.`, [['big', all(dr('r', 900), put('eq', 1))]], fig);
  } else if (e.k === 2) {
    const A = a * a * b, D = c * c * d;
    await tell(`Which one is bigger, ${T.say.q}? Look at them as sides of squares.`, [['bigger', line('q')]], fig);
    if (!(await next())) return false;
    await tell(`Put ${a} under the root: it goes in as ${a} squared, ${a * a}. ${a * a} times ${b} is ${A}.`, [['Put', dr('g', 1300)], ['is', line('s0')]], fig);
    if (!(await next())) return false;
    await tell(`Put ${c} in: ${c} squared is ${c * c}, times ${d} is ${D}.`, [['Put', dr('h', 1300)], ['times', line('s1')]], fig);
    if (!(await next())) return false;
    await tell(`${Math.max(A, D)} is more than ${Math.min(A, D)}: the bigger area has the longer side.`, [['bigger', all(dr('w', 900), put('eq', 1), line('two'))]], fig);
  } else if (e.k === 3) {
    await tell(`${cap(T.say.q)}.`, [['root', line('q')]], fig);
    if (!(await next())) return false;
    if (e.v) {
      await tell(`These two do not look alike. Take the squares out first: ${a * a * b} is ${a * a} times ${b}, so it is ${a} root ${b}. ${c * c * b} is ${c * c} times ${b}, so it is ${c} root ${b}.`, [['Take', dr('t', 1400)], ['root', line('s0')]], fig);
      if (!(await next())) return false;
    }
    await tell(`Now both are made of the same chip, root ${b}. Put them together and count: ${a} and ${c} more are ${a + c}.`.replace(/^Now both/, e.v ? 'Now both' : 'Both'), [['Put', all(dr('g', 1200), line(e.v ? 's1' : 's0'))], ['count', dr('n', 1500)], [`${a + c}`, put('eq', 1)]], fig);
  } else if (e.k === 4 && e.v) {
    const n = a * a * b;
    await tell(`${cap(T.say.q)}: how many times does the short one fit along the long one?`, [['root', line('q')]], fig);
    if (!(await next())) return false;
    await tell(`Lay them one after another, and count: ${a}.`, [['Lay', dr('g', 1800)], ['count', all(dr('n', 1500), put('eq', 1))]], fig);
    if (!(await next())) return false;
    await tell(`With numbers: put both under one root. ${n} divided by ${b} is ${a * a}, and its square root is ${a}.`, [['one', line('s0')], ['is', line('s1')]], fig);
  } else if (e.k === 4) {
    const p = a * a * b, r = c * c * b, n = a * b * c;
    await tell(`${cap(T.say.q)}: the area of a rectangle with these two sides.`, [['area', line('q')]], fig);
    if (!(await next())) return false;
    await tell(`It can be cut into ${a * c} equal squares, each with the area ${b}. ${a * c} times ${b} is ${n}.`, [['cut', dr('g', 1300)], ['times', all(dr('n', 1300), put('eq', 1))]], fig);
    if (!(await next())) return false;
    await tell(`With numbers: put both under one root. ${p} times ${r} is ${p * r}, and its square root is ${n}.`, [['one', line('s0')], ['is', line('s1')]], fig);
  } else if (e.k === 5) {
    await tell(`${cap(T.say.q)}. We do not leave a root on the bottom.`, [['over', line('q')]], fig);
    if (!(await next())) return false;
    await tell(`Multiply the top and the bottom by root ${b}: it stays the same number.`, [['Multiply', all(dr('k', 1300), line('s0'))]], fig);
    if (!(await next())) return false;
    await tell(`On the bottom, root ${b} times root ${b} is ${b}. The root is gone.`, [['times', all(dr('m', 1100), line('s1'))]], fig);
    if (!(await next())) return false;
    await tell(`${a * b} divided by ${b} is ${a}. What is left is ${a} root ${b}.`, [['divided', all(dr('r', 1100), put('eq', 1))]], fig);
  } else {
    await tell(`${cap(T.say.q)}. The bottom has a root and a number.`, [['over', line('q')]], fig);
    if (!(await next())) return false;
    await tell(`Multiply the top and the bottom by its other half: root ${a} plus 1. The same two numbers, with the other sign.`, [['Multiply', all(dr('k', 1400), line('s0'))]], fig);
    if (!(await next())) return false;
    await tell(`On the bottom it is a difference of squares: root ${a} squared, minus 1 squared. That is ${a} minus 1.`, [['difference', all(dr('m', 1300), line('s1'))]], fig);
    if (!(await next())) return false;
    await tell(`${a} minus 1 is ${a - 1}. No root on the bottom any more.`, [['is', all(dr('r', 900), put('eq', 1))]], fig);
  }
  if (!(await next(900))) return false;
  await tell(e.k === 2 ? `So ${T.say.ans}.` : `So ${T.say.q} is ${T.say.ans}.`, [['So', all(put('eq', 1), line('ans'))]], fig);
  if (!(await next(900))) return false;
  await tell(e.k === 1 || e.k === 2 ? `Check it with decimals: ${C.say}.` : `Check it with decimals: it is ${C.say}.`, [['Check', line('chk')]]);
  if (!(await next(900))) return false;
  if (e.k === 3) { await tell(`But be careful: root ${b} plus root ${b === 2 ? 3 : 2} can not be put together. They are different chips.`, [['plus', line('more')]]); if (!(await next(900))) return false; }
  await say(['', 'Done! A square number under the root comes out as its own root.', 'Done! To compare, put the numbers in front under the root.', 'Done! Only like roots can be added: count them.', e.v ? 'Done! Divide under one root.' : 'Done! Multiply under one root.', 'Done! Multiply top and bottom by the root, and the bottom is a plain number.', 'Done! The other half has the other sign, and the roots on the bottom go away.'][e.k], true);
}
