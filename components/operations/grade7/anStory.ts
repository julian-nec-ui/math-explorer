// (it. 1226) Angles, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: anGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { closes, kindOf, type Sides } from './anGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const;
/** (k · x + p)° and o° make T, or are across from each other (T = 0) */
export type FindX = { T: 0 | 90 | 180; k: number; p: number; o: number; x: number };
export async function turnStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  const k = kindOf(a);
  await tell('Two arms begin at one point. Now one of them turns away. How far it has turned, that is the angle.', [['turns', all(put('turn', 1), line('t'))]], F);
  if (!(await next(700))) return false;
  await tell(`We measure it in degrees. Here it is ${a} degrees.`, [['degrees', put('dial', 1)], ['is', all(put('m1', 1), put('eq', 1))]], F);
  if (!(await next())) return false;
  await tell('A square corner is 90 degrees: a right angle. Twice as far is 180, and then the two arms make a straight line.', [['right', line('r')], ['straight', line('s')]]);
  if (!(await next())) return false;
  await tell(k === 'acute' ? `${a} is less than 90. So this angle is acute.` : k === 'right' ? 'So this one is a right angle.' : `${a} is more than 90, and less than 180. So this angle is obtuse.`, [[k, all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Look only at the turn. How long the arms are does not matter.', true);
}
export async function pairStory(a: number, T: 90 | 180, { say, tell, put, next, line }: StoryKit): Told {
  const b = T - a, sq = T === 90;
  await tell(sq ? 'Here is a right angle, 90 degrees. An arm in it cuts it into two parts.' : 'Here is a straight line, and that is 180 degrees. An arm on it cuts it into two parts.', [[sq ? 'degrees' : 'degrees', all(put('all', 1), line('t'))], ['arm', put('turn', 1)]], F);
  if (!(await next(700))) return false;
  await tell(`One part is ${a} degrees. How big is the other one?`, [['is', all(put('m1', 1), put('eq', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Together they make ${T}. So we take away: ${T} minus ${a} is ${b}.`, [['away', line('m')], ['is', all(put('m2', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(sq ? 'Two angles that make 90 degrees are called complementary.' : 'Two angles that make 180 degrees are called supplementary.', [[sq ? 'complementary' : 'supplementary', line('n')]]);
  if (!(await next(900))) return false;
  await say(sq ? 'Done! Complementary: together a right angle.' : 'Done! Supplementary: together a straight line.', true);
}
export async function crossStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  const b = 180 - a;
  await tell(`Two straight lines cross. One of the four angles is ${a} degrees. Can we find the others?`, [['is', all(put('m1', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`The angle next to it makes a straight line with it. So it is 180 minus ${a}, that is ${b}.`, [['straight', put('half', 1)], ['is', () => {}], ['is', all(put('m2', 1), put('eq', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`And the one across? Turn the first one half way around the point: it fits. So it is ${a} too.`, [['Turn', all(put('half', 0), put('spin', 1))], ['is', all(put('m3', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next(500))) return false;
  await tell(`The other two are across from each other as well: both are ${b}.`, [['across', put('spin2', 1)], ['both', all(put('m4', 1), line('o'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Angles across from each other are called vertical angles, and they are equal.', true);
}
export async function findStory({ T, k, p, o, x }: FindX, { say, tell, put, next, line }: StoryKit): Told {
  const m = k * x + p, r = T ? T - o : o, rule = T ? `Together they make ${T === 180 ? 'a straight line, 180' : 'a right angle, 90'} degrees.` : 'They are across from each other, so they are equal.';
  await tell(`One angle is ${k}x plus ${p} degrees, the other one is ${o}. How big is x?`, [['is', put('m1', 1)], ['is', put('m2', 1)]], F);
  if (!(await next())) return false;
  await tell(`${rule} So we can write an equation.`, [[T ? 'make' : 'equal', T ? put('all', 1) : () => {}], ['write', all(put('eq', 1), line('q'))]], F);
  if (!(await next())) return false;
  if (T) { await tell(`Take ${o} away on both sides: ${k}x plus ${p} is ${r}.`, [['is', all(put('eq', 2), line('r'))]], F); if (!(await next())) return false; }
  await tell(`Now take ${p} away: ${k}x is ${r - p}.`, [['is', all(put('eq', 3), line('k'))]], F);
  if (!(await next())) return false;
  await tell(`Share it by ${k}: x is ${x}.`, [['is', all(put('eq', 4), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s check: ${k} times ${x}, plus ${p}, is ${m} degrees. ${T ? `And ${m} plus ${o} is ${T}.` : 'The same as across.'}`, [['is', all(put('done', 1), line('c'))]], F);
  if (!(await next(900))) return false;
  await say('Done! First look at the picture: what do the angles make? Then solve the equation.', true);
}
export async function sidesStory(e: Sides, { say, tell, put, next, line }: StoryKit): Told {
  const { a, b, c } = e, ok = closes(e), [s, m, l] = [a, b, c].sort((p, q) => p - q);
  await tell(`Can we make a triangle with the sides ${a}, ${b} and ${c}? The first side lies on the table.`, [['sides', put('lab', 1)], ['first', put('on', 1)]], F);
  if (!(await next())) return false;
  await tell('We fasten the two others at its ends, and let them fall towards each other.', [['fasten', all(put('two', 1), line('f'))], ['fall', put('swing', 1)]], F);
  if (!(await next(1300))) return false;
  await tell(ok ? 'They meet in one point. The triangle closes!' : s + m === l ? 'They only meet when they lie flat. That is a line, and not a triangle.' : 'They lie flat, and still they don’t meet. There is a gap.', [[ok ? 'closes' : s + m === l ? 'line' : 'gap', all(put('ok', 1), put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`Can we know it before? Put the two shorter sides together: ${s} plus ${m} is ${s + m}. That is ${ok ? 'more than' : s + m === l ? 'just as long as' : 'less than'} the longest one, ${l}.`, [['Put', line('w')], ['is', () => {}], ['is', put('eq', 2)]], F);
  if (!(await next(900))) return false;
  await say('Done! The two shorter sides together must be longer than the longest one.', true);
}
