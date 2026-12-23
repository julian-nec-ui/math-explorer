// (it. 1028) Intervals, Explain to Me: what is said and what happens at each word (wordCues). The two ends first, then every
// number between them; each end asked about — in or out? — with its dot and its bracket; the name; the rule; a number
// tried, then an end itself; the whole numbers, one by one; how long it is
import type { StoryKit } from './boardShell';
import { has, ivText, kindOf, num, par, ruleText, wholes, type IvEx } from './ivGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
// (the two numbers tried: one inside; then an end, one left out if there is one)
export const triesOf = ({ iv, x }: IvEx): [number, number] => [x, iv.a !== null && !iv.li ? iv.a : iv.b !== null ? iv.b : iv.a!];

export async function ivStory(ex: IvEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { iv } = ex, { a, b } = iv, ray = a === null || b === null, name = ivText(iv);
  await tell('An interval is a piece of the number line.', [['piece', dr('sweep', 1500)]], { fig: true });
  if (!(await next())) return false;
  if (!ray) await tell(`This one goes from ${num(a!)} to ${num(b!)}. Every number between them is in it, whole or not.`, [['from', dr('eL', 600)], ['to', dr('eR', 600)], ['Every', dr('fill', 1700)]], { fig: true });
  else if (b === null) await tell(`This one starts at ${num(a!)} and never stops. Every number after ${num(a!)} is in it.`, [['starts', dr('eL', 600)], ['never', dr('fill', 2200)]], { fig: true });
  else await tell(`This one comes from far away on the left, and stops at ${num(b)}. Every number before ${num(b)} is in it.`, [['far', dr('fill', 2200)], ['stops', dr('eR', 600)]], { fig: true });
  if (!(await next())) return false;
  // an end, in or out: its dot, its bracket, its line
  const endSay = async (side: 'L' | 'R', v: number, isIn: boolean, first: boolean) => {
    const q = first ? `Is ${num(v)} itself in?` : `And ${num(v)}, is it in?`;
    await tell(isIn ? `${q} Yes. So we draw a full dot, and write a square bracket.` : `${q} No. So we draw an empty dot, and write a round bracket.`,
      [[isIn ? 'Yes' : 'No', line(side)], ['dot', dr(`k${side}`, 600)], ['bracket', dr(`b${side}`, 700)]], { fig: true, first: put('side', side === 'L' ? 1 : 2) });
    return next();
  };
  const farSay = async (side: 'L' | 'R') => {
    await tell(`On the ${side === 'L' ? 'left' : 'right'} there is no end. We write ${side === 'L' ? '−∞' : '∞'}, ${side === 'L' ? 'minus infinity' : 'infinity'}. Nobody ever gets there, so its bracket is always round.`,
      [['write', dr('inf', 700)], ['bracket', all(dr(`b${side}`, 700), line(side))]], { fig: true, first: put('side', 0) });
    return next();
  };
  if (a !== null) { if (!(await endSay('L', a, iv.li, true))) return false; } else if (!(await endSay('R', b!, iv.ri, true))) return false;
  if (a !== null && b !== null) { if (!(await endSay('R', b, iv.ri, false))) return false; } else if (!(await farSay(a === null ? 'L' : 'R'))) return false;
  await tell(`So we write it like this: ${name}.`, [['write', dr('chip', 700)], ['this', line('iv')]], { first: put('side', 0) });
  if (!(await next(900))) return false;
  const eq = iv.li || iv.ri;
  await tell(`As a rule: ${ruleText(iv)}. ${eq ? 'The little line under the sign means: or equal.' : 'No little line under the signs: x is never one of the ends.'}`, [['rule', line('rule')]]);
  if (!(await next())) return false;
  const [t1, t2] = triesOf(ex);
  const t1s = ray ? (b === null ? `It is more than ${num(a!)}` : `It is less than ${num(b)}`) : `It is more than ${num(a!)} and less than ${num(b!)}`;
  await tell(`Let us try x = ${num(t1)}. ${t1s}, so it is in.`, [['x', dr('m1', 1000)], ['so', all(dr('v1', 400), line('t1'))]], { fig: true });
  if (!(await next())) return false;
  const lower = t2 === a, sign = lower ? (iv.li ? '≤' : '<') : iv.ri ? '≤' : '<', ok = has(iv, t2);
  await tell(`Now the end itself, x = ${num(t2)}. Is ${num(t2)} ${sign} ${num(t2)}? ${ok ? 'Yes, they are equal, so it is in.' : 'No, they are equal, so it is out.'}`, [['x', dr('m2', 1000)], ['so', all(dr('v2', 400), line('t2'))]], { fig: true });
  if (!(await next())) return false;
  if (!ray) {
    const W = wholes(iv), long = W.length > 9 ? null : W;
    if (W.length && long) await tell(`Which whole numbers are in it? ${W.map(num).join(', ')}. That makes ${W.length}.`, [...W.map((v, i): [string, () => void] => [num(v), put('ints', (i + 1) / W.length)]), ['That', line('ints')]], { fig: true });
    if (!(await next())) return false;
    await tell(`How long is it? From end to end: ${num(b!)} − ${par(a!)} = ${num(b! - a!)}.`, [['long', dr('len', 900)], ['end', line('len')]]);
    if (!(await next(900))) return false;
  }
  const t = kindOf(iv);
  await say(t === 0 ? 'Done! A closed interval keeps both its ends: full dots, square brackets.' : t === 1 ? 'Done! An open interval leaves both its ends out: empty dots, round brackets.'
    : t === 2 ? 'Done! A half-open interval keeps one end, and leaves the other one out.' : 'Done! It goes on forever on one side, and infinity always takes a round bracket.', true);
}
