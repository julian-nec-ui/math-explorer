// (it. 1060) Like terms, Explain to Me: the tiles of the start; like ones pushed together (or a red one on a plain one: zero, they
// vanish; or rows of them; or the squares of x · x), counted with the voice — each number shown as it is said —, the answer, and a
// check with x = 2 (y = 3): the start and the answer give the same number
import type { StoryKit } from './boardShell';
import { ltAt, ltText, type LtEx } from './ltGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
const nums = (n: number) => Array.from({ length: n }, (_, i) => `${i + 1}`).join(', ');
export async function ltStory(e: LtEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { a, b, c, d } = e, T = ltText(e), C = ltAt(e, 2);
  // (counting with the voice: each tile's number comes as the voice says it)
  const count = (key: string, n: number) => Array.from({ length: n }, (_, i) => [`${i + 1}`, put(key, (i + 1) / n)] as [string, () => void]);
  const chk = async () => {
    const vs = e.k === 3 ? 'x = 2 and y = 3' : 'x = 2';
    await tell(`Check it with ${vs}. The start gives ${C.qv}, and ${T.say.ans} gives ${C.av}. The same number!`, [['Check', line('chk')]]);
    return next(900);
  };
  const so = async () => { await tell(`So ${T.say.q} = ${T.say.ans}.`, [['So', all(put('eq', 2), line('ans'))]], { fig: true }); return next(900); };
  if (e.k === 0) {
    await tell(`Look: ${T.say.q}. Each bar is one x.`, [['Look', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell('They are all bars of x: like terms. Push them together.', [['Push', all(dr('g', 1400), put('eq', 1), line('grp'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Count them: ${nums(a + b)}.`, count('n', a + b), { fig: true });
  } else if (e.k === 1) {
    await tell(`Look: ${T.say.q}. ${a} plain bars, and ${b} red ones: a red bar is taken away.`, [['Look', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell('A red bar and a plain bar make zero. Put each red one on a plain one.', [['Put', all(dr('g', 1200), line('z'))]], { fig: true });
    if (!(await next())) return false;
    await tell('Each pair is zero: they vanish.', [['vanish', dr('z', 900)]], { fig: true });
    if (!(await next())) return false;
    await tell(`What is left comes together. Count: ${nums(a - b)}.`, [['left', all(dr('h', 1000), put('eq', 1), line('grp'))], ...count('n', a - b)], { fig: true });
  } else if (e.k === 2 || e.k === 3) {
    const other = e.k === 2 ? 'small squares' : 'shorter bars of y';
    await tell(`Look: ${T.say.q}. Bars of x and ${other}, mixed up.`, [['Look', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Like terms are of the same kind: bars of x with bars of x, ${other} with ${other}. Sort them.`, [['Sort', all(dr('g', 1600), put('eq', 1), line('grp'))]], { fig: true });
    if (!(await next())) return false;
    const n1 = e.k === 2 ? a + b : a + c, n2 = e.k === 2 ? c + d : b + d;
    await tell(`The bars of x: ${nums(n1)}. The ${other}: ${nums(n2)}.`, [...count('n', n1), ...count('n2', n2)], { fig: true });
  } else if (e.k === 4) {
    await tell(`Look: ${T.say.q}. That is ${b} bars of x, taken ${a} times.`, [['Look', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Put down ${a} rows of them.`, [['rows', all(dr('g', 1500), put('eq', 1), line('grp'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Count them by rows: ${Array.from({ length: a }, (_, r) => b * (r + 1)).join(', ')}.`, Array.from({ length: a }, (_, r) => [`${b * (r + 1)}`, put('n', (r + 1) / a)] as [string, () => void]), { fig: true });
  } else if (e.k === 5) {
    await tell(`Look: ${T.say.q}. The bars along the top make ${a} x, the bars down the side ${b} x.`, [['Look', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell('Multiply them: fill the rectangle between them.', [['fill', all(dr('g', 1600), put('eq', 1), line('grp'))]], { fig: true });
    if (!(await next())) return false;
    await tell('Each big square is x times x: x squared.', [['square', line('x2')]], { fig: true });
    if (!(await next())) return false;
    await tell(`How many? ${a} times ${b}: ${nums(a * b)}.`, count('n', a * b), { fig: true });
  } else {
    await tell(`Look: ${a} times, x plus ${b}. The bracket is taken ${a} times.`, [['Look', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Put down ${a} rows of it.`, [['rows', all(dr('g', 1500), line('grp'))]], { fig: true });
    if (!(await next())) return false;
    await tell('Now bars with bars, and small squares with small squares.', [['Now', all(dr('h', 1500), put('eq', 1))]], { fig: true });
    if (!(await next())) return false;
    await tell(`The bars: ${nums(a)}. The small squares: ${nums(a * b)}.`, [...count('n', a), ...count('n2', a * b)], { fig: true });
  }
  if (!(await next())) return false;
  if (!(await so())) return false;
  if (!(await chk())) return false;
  await say(e.k === 4 || e.k === 5 ? 'Done! Multiply the numbers, then the letters.' : e.k === 6 ? 'Done! The number in front multiplies everything in the bracket.' : 'Done! Only like terms go together: x with x, numbers with numbers.', true);
  void c; void d;
}
