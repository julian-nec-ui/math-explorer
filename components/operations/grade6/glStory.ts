// (it. 1237) GCF & LCM, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: glGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { factorsOf, gcfOf, lcmOf, pairsOf, primesOf, prod, shareOf, treeOf, type Twig } from './glGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const, list = (v: readonly (number | string)[]): string => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} and ${v[v.length - 1]}`);
/** the first number of rows that does not come out even */
export const oddRow = (n: number): number => { let r = 2; while (n % r === 0) r++; return r; };
export async function rowsStory(n: number, { say, tell, put, next, line }: StoryKit): Told {
  const P = pairsOf(n), x = oddRow(n), fs = factorsOf(n);
  await tell(`Here are ${n} little squares, all in one row: 1 times ${n}.`, [['squares', all(put('r', 1), put('n', 1))], ['times', all(put('got', 1), line('p'))]], F);
  if (!(await next(900))) return false;
  for (let i = 1; i < P.length; i++) {
    const [a, b] = P[i];
    await tell(i === 1 ? `Can we put them in ${a} equal rows? Yes: ${a} rows of ${b}. So ${a} and ${b} are factors, too.` : `In ${a} rows? Yes, ${a} rows of ${b}. That gives us ${a === b ? a : `${a} and ${b}`}.`, [['rows', put('r', a)], [i === 1 ? 'So' : 'gives', put('got', i + 1)]], F);
    if (!(await next(700))) return false;
  }
  await tell(`And in ${x} rows? No! ${n % x} ${n % x === 1 ? 'is' : 'are'} left over. So ${x} is not a factor of ${n}.`, [['rows', put('r', x)], ['left', line('no')]], F);
  if (!(await next(900))) return false;
  await tell(`These are all the factors of ${n}: ${list(fs)}.`, [['all', all(put('r', P[P.length - 1][0]), put('eq', 1))], ['factors', line('ans')]], F);
  if (!(await next(900))) return false;
  await say('Done! A factor goes into the number, and nothing is left over. They always come in pairs.', true);
}
export async function gcfStory(a: number, b: number, { say, tell, put, next, line }: StoryKit): Told {
  const A = factorsOf(a), B = factorsOf(b), c = A.filter(d => B.includes(d)), g = gcfOf(a, b);
  await tell(`First the factors of ${a}: ${list(A)}.`, [['factors', put('a', 1)], ['and', line('a')]], F);
  if (!(await next(700))) return false;
  await tell(`Then the factors of ${b}: ${list(B)}.`, [['factors', put('b', 1)], ['and', line('b')]], F);
  if (!(await next(700))) return false;
  await tell(`Some of them are in both lists. We call them common factors: ${list(c)}.`, [['both', put('com', 1)], ['common', all(put('eq', 1), line('c'))]], F);
  if (!(await next(700))) return false;
  await tell(`And the greatest of these is ${g}. That is the greatest common factor.`, [['greatest', put('best', 1)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Greatest, common, factor. In short we write G C F.', true);
}
export async function lcmStory(a: number, b: number, { say, tell, put, next, line }: StoryKit): Told {
  const L = lcmOf(a, b), m = (n: number): string => Array.from({ length: Math.min(4, L / n + 1) }, (_, i) => n * (i + 1)).join(', ');
  await tell(`Somebody jumps ${a} every time. So we land on ${m(a)}, and so on. These are the multiples of ${a}.`, [['jumps', put('a', 1)], ['multiples', line('a')]], F);
  if (!(await next(1500))) return false;
  await tell(`And somebody else jumps ${b} every time: ${m(b)}, and so on.`, [['jumps', put('b', 1)], ['on', line('b')]], F);
  if (!(await next(1500))) return false;
  await tell(`Where do both of them land? Here, on ${L}!`, [['both', all(put('meet', 1), put('eq', 1))], ['Here', line('c')]], F);
  if (!(await next(900))) return false;
  await tell(`They meet again and again, but the first time is at ${L}. That is the least common multiple.`, [['first', put('eq', 2)], ['least', line('ans')]], F);
  if (!(await next(900))) return false;
  await say('Done! The least number that is in both rows. In short we write L C M.', true);
}
/** what is split at each step, said */
const splits = (t: Twig): string[] => { const out: string[] = []; let now: Twig[] = [t]; while (now.some(q => q.kids)) { out.push(list([...new Set(now.filter(q => q.kids).map(q => `${q.n} is ${q.kids![0].n} times ${q.kids![1].n}`))])); now = now.flatMap(q => (q.kids ? [...q.kids] : [])); } return out; };
export async function treeStory(n: number, { say, tell, put, next, line }: StoryKit): Told {
  const S = splits(treeOf(n)), v = primesOf(n);
  await tell(`Let’s take ${n} apart. ${S[0]}.`, [['apart', line('n')], ['times', put('k', 1)]], F);
  if (!(await next(900))) return false;
  for (let i = 1; i < S.length; i++) {
    await tell(`${i === 1 ? 'And these can be split, too' : 'And again'}: ${S[i]}.`, [['times', put('k', i + 1)]], F);
    if (!(await next(900))) return false;
  }
  await tell(`Now we can’t go on. ${list([...new Set(v)])} can only be split into 1 and ${[...new Set(v)].length > 1 ? 'themselves' : 'itself'}. They are prime numbers.`, [['on', put('lit', 1)], ['prime', line('p')]], F);
  if (!(await next(900))) return false;
  await tell(`So ${n} is ${v.join(' times ')}. That is its prime factorization.`, [['is', all(put('eq', 1), line('l'))], ['prime', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! However we begin, at the end there are always the same primes.', true);
}
export async function ringsStory(a: number, b: number, { say, tell, put, next, line }: StoryKit): Told {
  const { both, left, right } = shareOf(a, b), g = prod(both), L = lcmOf(a, b);
  await tell(`The primes of ${a} go into the blue circle: ${list(primesOf(a))}.`, [['primes', put('a', 1)], ['circle', line('a')]], F);
  if (!(await next(700))) return false;
  await tell(`And the primes of ${b} go into the other one: ${list(primesOf(b))}.`, [['primes', put('b', 1)], ['other', line('b')]], F);
  if (!(await next(700))) return false;
  await tell(`What both have goes into the middle: ${list(both)}.`, [['both', put('mid', 1)], ['middle', put('eq', 1)]], F);
  if (!(await next(1100))) return false;
  await tell(`The middle is the greatest common factor: ${both.length > 1 ? `${both.join(' times ')} is ${g}` : g}.`, [['middle', put('gcf', 1)], ['factor', all(put('eq', 2), line('g'))]], F);
  if (!(await next(900))) return false;
  await tell(`And all of them together are the least common multiple: ${[...left, ...both, ...right].join(' times ')} is ${L}.`, [['all', put('lcm', 1)], ['multiple', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! The middle gives the one, everything gives the other.', true);
}
export async function pullStory(a: number, b: number, { say, tell, put, next, line }: StoryKit): Told {
  const g = gcfOf(a, b), p = a / g, q = b / g;
  await tell(`Here is a sum, ${a} plus ${b}. Each number is the area of a rectangle.`, [['sum', put('one', 1)], ['plus', put('two', 1)], ['area', line('s')]], F);
  if (!(await next(900))) return false;
  await tell(`Both have the same height: ${g}, their greatest common factor. So the first one is ${p} long, and the second one is ${q} long.`, [['height', put('cut', 1)], ['greatest', line('g')], ['first', line('w')]], F);
  if (!(await next(900))) return false;
  await tell(`Now we push them together. It is one big rectangle, ${g} high and ${p} plus ${q} long.`, [['push', put('join', 1)], ['big', put('eq', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`So ${a} plus ${b} is ${g} times the sum of ${p} and ${q}. We have pulled the ${g} out!`, [['times', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say(`Done! Inside the parentheses, ${p} and ${q} have nothing in common any more. So it was really the greatest.`, true);
}
