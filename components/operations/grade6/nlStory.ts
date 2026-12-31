// (it. 1224) Number Line, Explain to Me. What moves comes at its word or a word after it, never before (the pictures glide to their place by themselves: nlGeo.tsx)
import type { StoryKit } from '../grade8/boardShell';
import { all } from '../../explorer/wordCues';
import { say as word } from './nlGeo';

type Told = Promise<boolean | void>;
export type Two = { a: number; b: number };
/** −(n and k parts of d) */
export type Between = { n: number; k: number; d: number };
const F = { fig: true } as const, PARTS: Record<number, [string, string]> = { 2: ['half', 'halves'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'] };
export async function lowStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  const n = -a;
  await tell(`It is cold today: ${n} degrees below zero. Where is that on the line? We begin at zero.`, [['begin', all(put('on', 1), line('z'))]], F);
  if (!(await next())) return false;
  await tell(`Below zero means to the left. So we walk ${n} steps to the left.`, [['walk', all(put('hop', 1), line('g'))]], F);
  if (!(await next(900))) return false;
  await tell(`We write it with a minus, and we say negative ${n}.`, [['minus', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`And ${n} degrees above zero would be on the right. That is only ${n}, without a sign.`, [['above', line('o')]]);
  if (!(await next(900))) return false;
  await say('Done! Left of zero with a minus, right of zero without.', true);
}
export async function oppStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  const n = Math.abs(a);
  await tell(`Here is ${word(a)}. It is ${n} steps from zero, on the ${a < 0 ? 'left' : 'right'}.`, [['is', all(put('on', 1), line('a'))]], F);
  if (!(await next())) return false;
  await tell(`Its opposite is just as far from zero, but on the other side. Over it goes: ${word(-a)}!`, [['goes', put('flip', 1)], [`${n}`, all(put('eq', 1), line('ans'))]], F);
  if (!(await next(900))) return false;
  await tell(`A minus in front means the opposite. So minus, and then ${word(a)}, is ${word(-a)}.`, [['minus', line('s')]], F);
  if (!(await next())) return false;
  await tell('And zero? It has no other side. Zero is its own opposite.', [['own', line('z')]]);
  if (!(await next(900))) return false;
  await say('Done! Fold the line at zero, and the opposites lie on each other.', true);
}
export async function absStory(a: number, { say, tell, put, next, line }: StoryKit): Told {
  const n = Math.abs(a);
  await tell(`How far is ${word(a)} from zero? Let’s begin at zero and count the steps.`, [['begin', put('on', 1)], ['count', put('hop', 1)]], F);
  if (!(await next(1100))) return false;
  await tell(`It is ${n} steps. Only how far, not to which side!`, [['is', all(put('d', 1), line('n'))]], F);
  if (!(await next())) return false;
  await tell(`That is called the absolute value. We write two straight lines around the number. The absolute value of ${word(a)} is ${n}.`, [['lines', () => {}], ['is', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`And of ${word(-a)}? It is as far on the other side, so it is ${n} too.`, [['far', all(put('bon', 1), put('bhop', 1))], ['is', all(put('bd', 1), put('eq', 2), line('o'))]], F);
  if (!(await next(900))) return false;
  await tell('A distance has no minus. So an absolute value is never below zero.', [['never', line('w')]]);
  if (!(await next(900))) return false;
  await say('Done! Absolute value: how far from zero.', true);
}
export async function moreStory({ a, b }: Two, { say, tell, put, next, line }: StoryKit): Told {
  const m = Math.max(a, b), l = Math.min(a, b), trap = Math.abs(l) > Math.abs(m);
  await tell(`Which is greater, ${word(a)} or ${word(b)}? Let’s put them on the line.`, [['put', all(put('on', 1), put('bon', 1))]], F);
  if (!(await next(600))) return false;
  await tell('To the right, the numbers get greater and greater.', [['right', put('more', 1)]], F);
  if (!(await next())) return false;
  await tell(`${word(m)[0].toUpperCase()}${word(m).slice(1)} is more to the right. So it is the greater one.`, [['right', line('p')], ['greater', all(put('eq', 1), line('ans'))]], F);
  if (!(await next())) return false;
  if (trap) { await tell(`But isn’t ${Math.abs(l)} more than ${Math.abs(m)}? Yes, but below zero that means farther to the left, and that is less.`, [['less', () => {}]], F); if (!(await next())) return false; }
  await tell(`Think of the weather: ${word(m)} degrees is warmer than ${word(l)} degrees.`, [['warmer', line('t')]]);
  if (!(await next(900))) return false;
  await say('Done! Don’t look at the digits, look at the place on the line.', true);
}
export async function betweenStory({ n, k, d }: Between, { say, tell, put, next, line }: StoryKit): Told {
  const [one, more] = PARTS[d], v = `${n ? `${n} and ` : ''}${k === 1 ? `a ${one}` : `${k} ${more}`}`, from = n ? `negative ${n}` : 'zero';
  await tell(`Between the whole numbers there is room too. Where is negative ${v}?`, [['room', () => {}]], F);
  if (!(await next())) return false;
  await tell(`It is more than ${n} ${n === 1 ? 'step' : 'steps'} to the left, but not yet ${n + 1}. So it lies between ${from} and negative ${n + 1}.`, [['between', all(put('eq', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`Let’s cut this step into ${d} equal parts.`, [['cut', all(put('cut', 1), line('c'))]], F);
  if (!(await next(600))) return false;
  await tell(`From ${from} we go on to the left: ${k === 1 ? 'one part' : `${k} parts`}. There it is, negative ${v}!`, [['There', all(put('on', 1), line('ans'))]], F);
  if (!(await next())) return false;
  await tell(`As a decimal, it is negative ${n + k / d}.`, [['decimal', all(put('eq', 2), line('d'))]], F);
  if (!(await next(900))) return false;
  await say('Done! Below zero we count to the left, with the parts too.', true);
}
export async function seaStory({ a, b }: Two, { say, tell, put, next, line }: StoryKit): Told {
  await tell(`The sea is zero. A bird flies ${a} feet over it, and a diver is ${-b} feet under it.`, [['bird', all(put('a', 1), line('a'))], ['diver', all(put('b', 1), line('b'))]], F);
  if (!(await next())) return false;
  await tell(`How far is each of them from the sea? The bird ${a} feet, the diver ${-b} feet. Those are the absolute values, so there is no minus.`, [['bird', put('da', 1)], ['diver', put('db', 1)], ['values', all(put('eq', 1), line('d'))]], F);
  if (!(await next())) return false;
  await tell(`How far apart are they? They are on two sides of zero, so we put the two distances together: ${a} plus ${-b} is ${a - b} feet.`, [['together', put('sum', 1)], ['is', all(put('eq', 2), line('ans'))]], F);
  if (!(await next(900))) return false;
  await say('Done! On two sides of zero we add. On the same side we would take away.', true);
}
