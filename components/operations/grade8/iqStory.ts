// (it. 1031) Inequalities, Explain to Me: the balance leans; b off both sides, both shared — it leans the same way; one box; then the
// end on the line, in or out, everything on one side of it; two numbers tried. With a minus before the x: the two numbers that
// jump over zero, and the sign turns
import type { StoryKit } from './boardShell';
import { ivText, num } from './ivGeo';
import { SG_WORDS, coef, holds, iqText, leftAt, okAt, outSg, setOf, tried, type IqEx } from './iqGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
export async function iqStory(e: IqEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { a, b, c, sg, s } = e, o = outSg(e), iv = setOf(e), right = iv.b === null, isIn = right ? iv.li : iv.ri, neg = a < 0, more = sg === '≥' || sg === '>';
  await tell(`Look: ${iqText(a, b, sg, c)}. This is an inequality: the left side must be ${SG_WORDS[sg]} ${num(c)}.`, [['Look', line('q')]], { fig: true });
  if (!(await next())) return false;
  if (!neg) {
    await tell(`On the balance, the ${more ? 'left' : 'right'} side is the heavy one: it goes down.`, [['heavy', dr('tilt', 900)]], { fig: true });
    if (!(await next())) return false;
    await tell(`We solve it like an equation. Take ${b} off both sides. The balance leans the same way, so the sign stays the same.`, [['Take', all(put('rm', 2), line('m'))], ['same', all(put('eq', 1), line('m2'))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Share both sides into ${a} equal groups: divide by ${a}.`, [['Share', put('grp', 1)], ['divide', line('d')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Keep one group. One box is ${SG_WORDS[sg]} ${s}: x ${o} ${num(s)}.`, [['Keep', put('one', 1)], ['box', all(put('eq', 2), line('x'))]], { fig: true });
  } else {
    await tell(`We solve it like an equation. Take ${b} off both sides: ${coef(a)}x ${sg} ${num(c - b)}. The sign stays the same.`, [['Take', line('m')], ['sides', all(put('eq', 1), line('m2'))]]);
    if (!(await next())) return false;
    await tell(`Now we must divide by ${num(a)}, a negative number. Careful! Look at 2 and 5: 2 is less than 5.`, [['Look', put('jump', 1)]], { fig: true });
    if (!(await next())) return false;
    await tell('Put a minus on both. They jump over zero, and now −2 is more than −5. The order turned around!', [['jump', dr('t', 1900)]], { fig: true });
    if (!(await next())) return false;
    await tell(`So when we divide by a negative number, the sign turns too: ${sg} becomes ${o}.`, [['sign', line('f')]]);
    if (!(await next())) return false;
    await tell(`${num(c - b)} divided by ${num(a)} is ${num(s)}. So x ${o} ${num(s)}.`, [['So', all(put('eq', 2), line('x'))]]);
  }
  if (!(await next(900))) return false;
  // on the line
  await tell(`Now put the answer on the line. The end is at ${num(s)}. Is ${num(s)} in? We ask: ${num(c)} ${sg} ${num(c)}? ${isIn ? 'Yes, they are equal, so it is in' : 'No, they are equal, so it is out'}.`, [['end', dr(right ? 'eL' : 'eR', 700)], [isIn ? 'Yes' : 'No', dr(right ? 'kL' : 'kR', 500)]], { fig: true });
  if (!(await next())) return false;
  await tell(`And then all the numbers to the ${right ? 'right' : 'left'}. They never stop.`, [['all', dr('fill', 1500)], ['never', dr('inf', 500)]], { fig: true });
  if (!(await next())) return false;
  await tell(`So the answer is an interval: ${ivText(iv)}.`, [['interval', all(dr(right ? 'bL' : 'bR', 700), dr('chip', 700), line('iv'))]], { fig: true });
  if (!(await next(900))) return false;
  // two numbers tried: one inside, one outside
  const yes = right ? s + 2 : s - 1, no = right ? s - 1 : s + 2;
  for (const [x, i] of [[yes, 1], [no, 2]] as const) {
    const L = leftAt(e, x), ok = okAt(e, x);
    await tell(`Let us try x = ${num(x)}: ${tried(e, x)} = ${num(L)}. Is ${num(L)} ${sg} ${num(c)}? ${holds(L, sg, c) && ok ? 'Yes, so it is in.' : 'No, so it is out.'}`, [['x', all(put('try', i), dr(`d${i}`, 900))], [ok ? 'Yes' : 'No', all(dr(`v${i}`, 300), line(`c${i}`))]], { fig: true });
    if (!(await next(900))) return false;
  }
  await say(neg ? 'Done! Divide by a negative number, and the sign turns around. The answer is an interval.' : 'Done! Solve it like an equation, keep the sign, and the answer is an interval.', true);
}
