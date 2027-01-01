// (it. 1235) Samples, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: smGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { madOf, meanOf, pct } from '../grade6/dtGeo';
import { inFrame, type Crowd, type Pair, type Share, type Twin } from './smGeo';

type Told = Promise<boolean | void>;
const F = { fig: true } as const, hits = (c: Crowd): number => c.ask.filter(i => c.yes.includes(i)).length;
export async function askStory(c: Crowd, { say, tell, put, next, line }: StoryKit): Told {
  const k = hits(c), n = c.ask.length;
  await tell('Here are 100 children. Do they like the new playground? All of them together are the population.', [['children', put('all', 1)], ['population', line('p')]], F);
  if (!(await next(700))) return false;
  await tell(`It takes too long to ask everyone. So we ask only ${n} of them. That is a sample.`, [['ask', put('pick', 1)], ['sample', all(put('eq', 1), line('s'))]], F);
  if (!(await next(1300))) return false;
  await tell(`What do they say? ${k} say yes, and ${n - k} say no.`, [['yes', all(put('know', 1), line('k'))]], F);
  if (!(await next(900))) return false;
  await tell(`${k} of ${n}, that is ${pct(k, n)} percent. So we think: about ${pct(k, n)} percent of all the children like it.`, [['is', put('eq', 2)], ['about', line('ans')]], F);
  if (!(await next(900))) return false;
  await say('Done! A small group tells us something about the big one.', true);
}
export async function fairStory(c: Crowd, { say, tell, put, next, line }: StoryKit): Told {
  const k = hits(c), n = c.ask.length, far = inFrame(c, 16) * 5;
  await tell('Who likes soccer? We go to the soccer field and ask only the children who are there.', [['only', all(put('win', 1), put('x', 16))]], F);
  if (!(await next(700))) return false;
  await tell(`${far} percent say yes! But can that be true for everyone? At the soccer field there are the ones who like it.`, [['percent', all(put('eq', 1), line('w'))], ['But', line('b')]], F);
  if (!(await next())) return false;
  await tell(`Now we pick ${n} of them at random, here and there. Everyone has the same chance. It is ${pct(k, n)} percent.`, [['random', put('rnd', 1)], ['chance', line('r')], ['is', put('eq', 2)]], F);
  if (!(await next())) return false;
  await tell(`And if we really ask everyone? ${c.yes.length} percent. Our random sample was much closer!`, [['everyone', put('truth', 1)], ['percent', all(put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! A sample is fair when everyone has the same chance to be in it.', true);
}
export async function shareStory({ k, n, N, what = 'children' }: Share, { say, tell, put, next, line }: StoryKit): Told {
  const p = pct(k, n);
  await tell(`We asked ${n} ${what}, and ${k} of them walk to school.`, [['asked', put('one', 1)], ['walk', all(put('part', 1), line('s'))]], F);
  if (!(await next(700))) return false;
  await tell(`What share is that? ${k} divided by ${n} is ${p / 100}, that is ${p} percent.`, [['divided', put('eq', 1)], ['percent', line('p')]], F);
  if (!(await next())) return false;
  await tell(`In the whole school there are ${N} ${what}. We think the share is the same for them.`, [['whole', all(put('two', 1), line('n'))]], F);
  if (!(await next())) return false;
  await tell(`So ${p} percent of ${N}: about ${(k * N) / n} ${what} walk to school.`, [['percent', put('ans', 1)], ['about', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! The same share, for a few and for everyone.', true);
}
export async function manyStory(e: Pair, { say, tell, put, next, line }: StoryKit): Told {
  await tell('We take a sample of 10 children, and count how many percent say yes. Then another 10, and another. Each dot is one sample.', [['another', put('a', 1)], ['dot', line('d')]], F);
  if (!(await next(1100))) return false;
  await tell(`The results are not the same! One says ${Math.min(...e.a)} percent, one says ${Math.max(...e.a)} percent.`, [['not', line('v')], ['percent', put('eq', 1)]], F);
  if (!(await next())) return false;
  await tell('Now we ask 50 children every time, not 10. Look how the dots stand together now!', [['50', put('b', 1)], ['together', all(put('eq', 2), line('b'))]], F);
  if (!(await next(1100))) return false;
  await tell(`And the truth is ${e.truth} percent. All the samples lie around it, and the big ones are closer.`, [['truth', put('truth', 1)], ['closer', line('ans')]], F);
  if (!(await next(900))) return false;
  await say('Done! Every sample is a little different. The bigger it is, the more we can trust it.', true);
}
export async function pairStory(e: Pair, { say, tell, put, next, line }: StoryKit): Told {
  const a = meanOf(e.a), b = meanOf(e.b), m = madOf(e.a), d = Math.abs(a - b);
  await tell(`Here are two groups: ${e.names[0]} and ${e.names[1]}. Both stand over the same numbers, so we can compare them.`, [['groups', all(put('a', 1), put('b', 1))], ['compare', line('g')]], F);
  if (!(await next(1100))) return false;
  await tell(`The mean of ${e.names[0]} is ${a}. The mean of ${e.names[1]} is ${b}.`, [['mean', put('mean', 1)], ['is', () => {}], ['is', all(put('eq', 1), line('m'))]], F);
  if (!(await next(700))) return false;
  await tell(`So they are ${d} apart. Is that much, or only a little?`, [['are', all(put('gap', 1), put('eq', 2), line('d'))]], F);
  if (!(await next())) return false;
  await tell(`It depends on how far the dots are from their own mean. On average that is ${m}. And ${d} is ${d / m} times as much!`, [['average', line('a')], ['times', all(put('hop', 1), put('eq', 3), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Two times or more, and the groups are really different.', true);
}
export async function twinStory(e: Twin, { say, tell, put, next, line }: StoryKit): Told {
  const [m, n] = [e.a[2], e.b[2]], up = n > m ? 1 : 0, la = e.a[3] - e.a[1], lb = e.b[3] - e.b[1];
  await tell(`Two box plots, one over the other: ${e.names[0]} and ${e.names[1]}.`, [['plots', all(put('a', 1), put('b', 1))]], F);
  if (!(await next(700))) return false;
  await tell(`First the medians, the gold lines: ${m} and ${n}. So ${e.names[up]} usually has more.`, [['medians', all(put('med', 1), put('eq', 1))], ['So', all(put('gap', 1), line('m'))]], F);
  if (!(await next(700))) return false;
  await tell(`Then the boxes, how long are they? ${la} and ${lb}. ${la === lb ? 'Both are just as long.' : `In ${e.names[la > lb ? 0 : 1]} the numbers are more spread out.`}`, [['long', all(put('len', 1), put('eq', 2))], ['and', line('l')]], F);
  if (!(await next(700))) return false;
  const over = Math.min(e.a[3], e.b[3]) > Math.max(e.a[1], e.b[1]);
  await tell(`And do the boxes overlap? ${over ? 'Yes, they have a part in common. So some in the lower group have more than some in the upper one.' : 'No! So the two groups are clearly different.'}`, [['overlap', line('ans')]], F);
  if (!(await next(900))) return false;
  await say('Done! First compare the middle, then how far the numbers go.', true);
}
