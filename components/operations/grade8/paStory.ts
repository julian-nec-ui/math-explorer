// (it. 1227) Parallel Lines, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: grade7/anGeo.tsx)
import type { StoryKit } from './boardShell';
import { all } from '../../explorer/wordCues';
import type { Pair } from '../grade7/anGeo';

type Told = Promise<boolean | void>;
export type Tri = { A: number; B: number };
const F = { fig: true } as const;
export async function slideStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell('Two parallel lines never meet: they go the same way. Now a third line goes across both of them.', [['way', line('p')], ['across', put('across', 1)]], F);
  if (!(await next(600))) return false;
  await tell(`At the upper crossing, this angle is ${a} degrees.`, [['is', all(put('m1', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell('Let’s slide it down along the line, to the lower crossing. It fits exactly!', [['slide', put('slide', 1)], ['fits', all(put('m5', 1), put('eq', 1))]], F);
  if (!(await next(600))) return false;
  await tell(`So the lower angle is ${a} degrees too. Angles in the same place at both crossings are called corresponding angles.`, [['is', line('ans')], ['corresponding', line('n')]], F);
  if (!(await next(900))) return false;
  await say('Done! With parallel lines, corresponding angles are equal.', true);
}
export async function eightStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  const b = 180 - a;
  await tell(`Eight angles, and we know only one: ${a} degrees.`, [['one', all(put('m1', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Next to it, on the straight line, it is 180 minus ${a}, that is ${b}.`, [['is', () => {}], ['is', all(put('m2', 1), put('eq', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`Across from each of them it is the same again: ${a} and ${b}.`, [['same', all(put('m3', 1), put('m4', 1), line('c'))]], F);
  if (!(await next())) return false;
  await tell('And now all four slide down to the lower line.', [['slide', put('slide', 1)], ['lower', () => {}]], F);
  if (!(await next(900))) return false;
  await tell(`They fit there as well. So we know all eight: four times ${a}, and four times ${b}.`, [['fit', all(put('m5', 1), put('m6', 1), put('m7', 1), put('m8', 1))], ['eight', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! One angle is enough to know them all.', true);
}
export async function zigStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  await tell('Do you see the letter Z? It goes along one line, across, and along the other line.', [['Z', all(put('zig', 1), line('z'))]], F);
  if (!(await next(900))) return false;
  await tell(`In its upper corner there is an angle of ${a} degrees. How big is the one in the lower corner?`, [['angle', all(put('m3', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Turn the Z half around, and it looks the same. So the lower angle is ${a} degrees too.`, [['same', put('m5', 1)], ['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('They lie between the parallel lines, one on each side. They are called alternate interior angles.', [['between', line('w')], ['alternate', line('n')]]);
  if (!(await next())) return false;
  await tell(`And two angles between the lines, but on the same side? They make 180: ${a} and ${180 - a}.`, [['same', put('m4', 1)], ['make', line('s')]], F);
  if (!(await next(900))) return false;
  await say('Done! Look for the Z: its two corners are equal.', true);
}
export async function sumStory({ A, B }: Tri, { say, tell, put, next, line }: StoryKit): Told {
  const C = 180 - A - B;
  await tell(`Here is a triangle. Two of its angles are ${A} and ${B} degrees. How big is the one on top?`, [[`${A}`, put('a', 1)], [`${B}`, all(put('b', 1), line('k'))]], F);
  if (!(await next())) return false;
  await tell('Let’s draw a line through the top, parallel to the lower side.', [['parallel', all(put('par', 1), line('p'))]], F);
  if (!(await next())) return false;
  await tell('Now the two lower angles turn up to the top. Each of them makes a Z with its side, so they fit there.', [['turn', put('fly', 1)], ['Z', line('z')]], F);
  if (!(await next(700))) return false;
  await tell('With the angle on top they make a straight line. So all three together are 180 degrees.', [['straight', put('all', 1)], ['together', all(put('eq', 1), line('s'))]], F);
  if (!(await next())) return false;
  await tell(`180 minus ${A} minus ${B} is ${C}. That is the angle on top.`, [['is', all(put('c', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! In every triangle, the three angles together make 180 degrees.', true);
}
export async function outStory({ A, B }: Tri, { say, tell, put, next, line }: StoryKit): Told {
  const C = 180 - A - B;
  await tell('The lower side goes on, out of the triangle. There is an angle outside. How big is it?', [['goes', put('ext', 1)], ['outside', all(put('x1', 1), line('x'))]], F);
  if (!(await next())) return false;
  await tell(`The two angles far away from it are ${A} and ${C} degrees.`, [[`${A}`, put('a', 1)], [`${C}`, all(put('c', 1), line('k'))]], F);
  if (!(await next())) return false;
  await tell('Let’s draw a parallel to the left side. The angle on the left slides over, and the one on top turns over.', [['parallel', put('par2', 1)], ['slides', put('fly2', 1)]], F);
  if (!(await next(900))) return false;
  await tell(`Together they fill the angle outside: ${A} plus ${C} is ${A + C}.`, [['fill', line('f')], ['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`We can check it: inside, next to it, there are ${B} degrees, and ${A + C} plus ${B} is 180.`, [['inside', put('b', 1)], ['is', line('c')]], F);
  if (!(await next(900))) return false;
  await say('Done! The angle outside is as big as the two far angles together.', true);
}
export async function sameStory({ A, B, k }: Pair, { say, tell, put, next, line }: StoryKit): Told {
  const C = 180 - A - B, times = k === 2 ? 'twice' : `${k} times`;
  await tell(`Two triangles. Both have an angle of ${A} degrees, and both have one of ${B}.`, [[`${A}`, all(put('a', 1), put('a2', 1), line('a'))], [`${B}`, all(put('b', 1), put('b2', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`What about the third angle? 180 minus ${A} minus ${B} is ${C}, in both of them.`, [['is', all(put('c', 1), put('c2', 1), put('eq', 1), line('c'))]], F);
  if (!(await next())) return false;
  await tell('Let’s move the small one into the corner of the big one, and let it grow.', [['move', put('over', 1)], ['grow', put('grow', 1)]], F);
  if (!(await next(1300))) return false;
  await tell(`It covers the big one exactly. So they have the same shape. They are similar, and here each side is ${times} as long.`, [['covers', () => {}], ['similar', all(put('eq', 2), line('ans'))], ['side', line('s')]], F);
  if (!(await next(900))) return false;
  await say('Done! Two equal angles are enough: then the triangles are similar.', true);
}
