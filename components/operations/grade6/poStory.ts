// (it. 1230) Powers, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: poGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { groups, type Duel } from './poGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const;
export async function powerStory({ b, n }: { b: number; n: number }, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`We take the number ${b}, ${n} times, and multiply: ${Array.from({ length: n }, () => b).join(' times ')}. That is long to write!`, [['multiply', put('n', 1)], ['long', line('l')]], F);
  if (!(await next())) return false;
  await tell(`So we write it short. Big, below: the number ${b}. That is the base.`, [['short', put('eq', 1)], ['base', line('b')]], F);
  if (!(await next())) return false;
  await tell(`And small, up beside it: how many times. Let’s count them: ${n}. That is the exponent.`, [['count', put('cnt', 1)], ['exponent', line('e')]], F);
  if (!(await next())) return false;
  await tell(`Now let’s work it out, one after another. ${Array.from({ length: n - 1 }, (_, i) => `${b ** (i + 1)} times ${b} is ${b ** (i + 2)}`).join(', ')}.`, [['out', put('prod', 1 / n)], ...Array.from({ length: n - 1 }, (_, i): [string, () => void] => ['is', put('prod', (i + 2) / n)])], F);
  if (!(await next(700))) return false;
  await tell(`So ${b} to the power of ${n} is ${b ** n}. Careful, it is not ${b} times ${n}!`, [['is', all(put('eq', 2), line('ans'))], ['not', line('w')]], F);
  if (!(await next(900))) return false;
  await say('Done! The exponent counts how many times the base is multiplied.', true);
}
export async function squareStory(n: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Here is a row of ${n} little squares.`, [['row', all(put('on', 1), line('r'))]], F);
  if (!(await next())) return false;
  await tell(`And now ${n} such rows, one on top of the other. It makes a big square!`, [['rows', all(put('rows', 1), line('t'))], ['big', put('lab', 1)]], F);
  if (!(await next(700))) return false;
  await tell(`${n} times ${n} is ${n * n}. That is why we say: ${n} squared.`, [['is', all(put('eq', 1), line('ans'))], ['squared', line('n')]], F);
  if (!(await next(900))) return false;
  await say('Done! With the exponent 2, a number makes a square.', true);
}
export async function cubeStory(n: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`First ${n} little cubes in a row. Then ${n} rows next to each other, that is a whole layer: ${n * n}.`, [['row', all(put('row', 1), line('r'))], ['layer', all(put('lay', 1), line('l'))]], F);
  if (!(await next(700))) return false;
  await tell(`And now ${n} layers, one on top of the other. It is a big cube!`, [['layers', all(put('all', 1), line('t'))]], F);
  if (!(await next(1100))) return false;
  await tell(`${n} times ${n} times ${n} is ${n ** 3}. That is why we say: ${n} cubed.`, [['is', all(put('eq', 1), line('ans'))], ['cubed', line('n')]], F);
  if (!(await next(900))) return false;
  await say('Done! With the exponent 3, a number makes a cube.', true);
}
export async function tensStory(n: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`Now the base is 10. We take it ${n} times.`, [['take', all(put('n', 1), line('t'))]], F);
  if (!(await next())) return false;
  await tell(`Every 10 gives us one more zero, behind a 1. Let’s count them: ${n} zeros.`, [['zero', put('z', 1)], ['count', line('z')]], F);
  if (!(await next(900))) return false;
  await tell(`So 10 to the power of ${n} is ${groups(10 ** n)}. The exponent tells us how many zeros there are.`, [['is', all(put('eq', 1), line('ans'))], ['zeros', line('r')]], F);
  if (!(await next(900))) return false;
  await say('Done! With 10, the exponent counts the zeros.', true);
}
/** what is worked out in each step, said */
export type Order = { rows: string[]; said: string[]; val: number };
export async function orderStory({ rows, said, val }: Order, { say, tell, put, next, line }: StoryKit): Told {
  await tell('There is a power in it, and more. What comes first?', [['first', put('k', 0)]], F);
  if (!(await next())) return false;
  for (let i = 0; i < said.length; i++) {
    await tell(said[i], [[said[i].startsWith('Then') ? 'Then' : said[i].startsWith('And') ? 'comes' : said[i].startsWith('Par') ? 'come' : 'comes', put('hot', i + 1)], ['is', all(put('k', i + 1), put('eq', i + 1), i === said.length - 1 ? line('ans') : line(`s${i}`))]], F);
    if (!(await next(i === said.length - 1 ? 900 : 700))) return false;
  }
  await tell(`So it is ${val}. ${rows[0].startsWith('‹(') ? 'Without the parentheses it would be something else!' : 'If we just went from left to right, it would be wrong!'}`, [['is', line('w')]], F);
  if (!(await next(900))) return false;
  await say('Done! Parentheses first, then powers, then times and divided, and plus and minus last.', true);
}
export async function duelStory({ a, b }: Duel, { say, tell, put, next, line }: StoryKit): Told {
  const [p, m] = a, [q, n] = b, va = p ** m, vb = q ** n;
  await tell(`Which is greater: ${p} to the power of ${m}, or ${q} to the power of ${n}? They have the same numbers in them!`, [['numbers', () => {}]], F);
  if (!(await next())) return false;
  await tell(`The first one is ${m} times the number ${p}. That makes ${va}.`, [['times', put('one', 1)], ['makes', line('a')]], F);
  if (!(await next())) return false;
  await tell(`The second one is ${n} times the number ${q}. That makes ${vb}.`, [['times', put('two', 1)], ['makes', all(put('sum', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(va === vb ? `Both are ${va}. That happens only here!` : `${Math.max(va, vb)} is more. So ${va > vb ? p : q} to the power of ${va > vb ? m : n} is greater.`, [[va === vb ? 'Both' : 'is', all(put('more', 1), put('eq', 1), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Base and exponent must not change places.', true);
}
