// (it. 1229) Transformations, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: mvGeo.tsx)
import type { StoryKit } from './boardShell';
import { all } from '../../explorer/wordCues';
import { sayPt, type Pt } from '../grade6/nlGeo';
import { moved, type Move } from './mvGeo';

type Told = Promise<boolean | void>;
export type Moving = { pts: readonly Pt[]; m: Move };
const F = { fig: true } as const, times = (k: number): string => (k === 2 ? 'twice' : `${k} times`);
export const ways = (dx: number, dy: number): string => [dx ? `${Math.abs(dx)} to the ${dx > 0 ? 'right' : 'left'}` : '', dy ? `${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}` : ''].filter(Boolean).join(', and ');
export async function slideStory({ pts, m }: Moving, { say, tell, put, next, line }: StoryKit): Told {
  const { dx = 0, dy = 0 } = m, A = pts[0], B = moved(A, m);
  await tell(`Here is a triangle, with the corners A, B and C. A lies at ${sayPt(A)}.`, [['lies', line('a')]], F);
  if (!(await next())) return false;
  await tell(`Now it slides ${ways(dx, dy)}. Every corner goes the same way.`, [['slides', all(put('img', 1), put('way', 1), put('go', 1), put('go2', 1))], ['corner', line('w')]], F);
  if (!(await next(1100))) return false;
  await tell(`So where is A now? ${dx ? `x: ${A[0] < 0 ? `negative ${-A[0]}` : A[0]} ${dx > 0 ? 'plus' : 'minus'} ${Math.abs(dx)}. ` : ''}${dy ? `y: ${A[1] < 0 ? `negative ${-A[1]}` : A[1]} ${dy > 0 ? 'plus' : 'minus'} ${Math.abs(dy)}. ` : ''}That is ${sayPt(B)}.`, [['is', () => {}], ['is', all(put('lab2', 1), put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell('It has not turned, and it has not grown. This is called a translation.', [['translation', line('n')]]);
  if (!(await next(900))) return false;
  await say('Done! A slide: the same numbers are added everywhere.', true);
}
export async function mirrorStory({ pts, m }: Moving, { say, tell, put, next, line }: StoryKit): Told {
  const A = pts[0], B = moved(A, m), ax = m.mx ? 'x' : 'y', other = m.mx ? 'y' : 'x';
  await tell(`The ${ax}-axis is a mirror. On one side of it lies our triangle, with A at ${sayPt(A)}.`, [['mirror', all(put('mir', 1), line('m'))], ['A', line('a')]], F);
  if (!(await next())) return false;
  await tell('We fold it over the mirror. Each corner lands just as far on the other side.', [['fold', all(put('img', 1), put('go', 1))], ['corner', all(put('way', 1), line('w'))]], F);
  if (!(await next(1000))) return false;
  await tell(`${other} gets the other sign, and ${ax} stays. A is now at ${sayPt(B)}.`, [['sign', () => {}], ['is', all(put('lab2', 1), put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`${m.mx ? 'Up and down' : 'Left and right'} have changed places in it, as in every mirror. This is called a reflection.`, [['reflection', line('n')]]);
  if (!(await next(900))) return false;
  await say('Done! A mirror: as far from it, on the other side.', true);
}
export async function turnStory({ pts, m }: Moving, { say, tell, put, next, line }: StoryKit): Told {
  const { rot = 90 } = m, A = pts[0], B = moved(A, m);
  await tell(`The triangle turns around a point. Let’s take the origin, in the middle. That is the center.`, [['origin', all(put('cen', 1), line('c'))]], F);
  if (!(await next())) return false;
  await tell(`It turns ${rot} degrees counterclockwise, the other way from a clock. Every corner goes along its own circle.`, [['turns', all(put('img', 1), put('go', 1))], ['corner', all(put('way', 1), line('w'))]], F);
  if (!(await next(1200))) return false;
  await tell(`A was at ${sayPt(A)}, and now it is at ${sayPt(B)}. ${rot === 180 ? 'Both numbers have changed their sign.' : 'The two numbers have changed places, and one of them has changed its sign.'}`, [['is', all(put('lab2', 1), put('eq', 1), line('ans'))], ['changed', line('r')]], F);
  if (!(await next())) return false;
  await tell('How far each corner is from the center has not changed. This is called a rotation.', [['rotation', line('n')]]);
  if (!(await next(900))) return false;
  await say('Done! A turn needs a center, an angle, and a direction.', true);
}
export async function growStory({ pts, m }: Moving, { say, tell, put, next, line }: StoryKit): Told {
  const { k = 2 } = m, A = pts[0], B = moved(A, m);
  await tell('Now the triangle grows. From the origin, a line goes through every corner.', [['grows', () => {}], ['origin', put('cen', 1)], ['line', all(put('way', 1), line('c'))]], F);
  if (!(await next())) return false;
  await tell(`Each corner moves out along its line, until it is ${times(k)} as far from the origin.`, [['moves', all(put('img', 1), put('go', 1))], ['far', line('w')]], F);
  if (!(await next(1200))) return false;
  await tell(`So both numbers are taken times ${k}. A was at ${sayPt(A)}, and now it is at ${sayPt(B)}.`, [['times', line('r')], ['is', all(put('lab2', 1), put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`All sides are ${times(k)} as long, but the angles are the same. This is called a dilation.`, [['sides', line('s')], ['dilation', line('n')]]);
  if (!(await next(900))) return false;
  await say('Done! A dilation changes the size, but never the shape.', true);
}
export async function twoStory({ pts, m }: Moving, { say, tell, put, next, line }: StoryKit): Told {
  const { dx = 0, dy = 0, rot } = m, A = pts[0], B = moved(A, { ...m, dx: 0, dy: 0 }), C = moved(A, m);
  await tell(`Two moves, one after the other. First ${rot ? `it turns ${rot} degrees around the origin` : `it goes over the ${m.mx ? 'x' : 'y'}-axis, as in a mirror`}.`, [[rot ? 'turns' : 'goes', all(put('img', 1), put('go', 1), rot ? put('cen', 1) : put('mir', 1), line('o'))]], F);
  if (!(await next(1100))) return false;
  await tell(`A was at ${sayPt(A)}, and now it is at ${sayPt(B)}.`, [['is', all(put('eq', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Then it slides ${ways(dx, dy)}. So A ends at ${sayPt(C)}.`, [['slides', all(put('mid', 1), put('go2', 1), line('t'))], ['ends', all(put('lab2', 1), put('eq', 2), line('ans'))]], F);
  if (!(await next(700))) return false;
  await tell('Every side is still as long as before, and every angle as big. The two triangles are congruent: they fit exactly on each other.', [['side', () => {}], ['congruent', line('n')]]);
  if (!(await next(900))) return false;
  await say('Done! Slide, mirror and turn: the size never changes.', true);
}
export async function likeStory({ m }: Moving, { say, tell, put, next, line }: StoryKit): Told {
  const { k = 2, dx = 0, dy = 0 } = m;
  await tell(`First the triangle grows, ${times(k)} as far from the origin.`, [['grows', all(put('img', 1), put('go', 1), put('cen', 1), line('o'))]], F);
  if (!(await next(1200))) return false;
  await tell(`Then it slides ${ways(dx, dy)}.`, [['slides', all(put('mid', 1), put('go2', 1), line('t'))]], F);
  if (!(await next(1000))) return false;
  await tell(`Is it congruent to the first one? No: its sides are ${times(k)} as long. But its angles are the same.`, [['sides', all(put('lab2', 1), put('eq', 1), line('s'))], ['angles', line('w')]], F);
  if (!(await next())) return false;
  await tell('So it has the same shape, but another size. The two triangles are similar.', [['similar', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! With a dilation in between, they are only similar.', true);
}
