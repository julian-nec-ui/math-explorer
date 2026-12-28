// (it. 1064) Quadratic equations, Explain to Me: the curve drawn; the answers found (the number and its minus; two numbers and the factors;
// x in both; the formula with Δ; a square, then lifted) and dropped onto the axis as the voice says them; a check
import type { StoryKit } from './boardShell';
import { dv, fAt, fv, qdText, sn, sn2, type QdEx } from './qdGeo';
import { all } from '../../explorer/wordCues';

// a factor said: x minus 3, x plus 2
const sx = (v: number) => (v < 0 ? `x plus ${-v}` : `x minus ${v}`);
const lw = (v: number) => `${fv(Math.abs(v)).replace('/', ' over ').split(' ').pop()}`;

const say2 = (s: string) => s.replace('/', ' over ').replace('−', 'minus ');
export async function qdStory(e: QdEx, k: StoryKit): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { b, c, p, q } = e, r = e.roots, T = qdText(e);
  await tell(`Look: ${T.say.q}. Here is its curve: the answers are where it meets the x axis.`, [['Look', line('q')], ['curve', dr('g', 1600)]], { fig: true });
  if (!(await next())) return false;
  if (e.k === 0) {
    await tell(`Which numbers, times themselves, make ${-c}? ${p} times ${p} is ${-c}. And minus ${p} times minus ${p} is ${-c} too.`, [[`${p}`, all(line('s0'), dr('zf', 1100))], ['too', put('r', 1)]], { fig: true });
    if (!(await next())) return false;
    await tell(`That is plus or minus the square root of ${-c}.`, [['root', line('s1')]], { fig: true });
  } else if (e.k === 1) {
    await tell(`Find two numbers: times each other they make ${sn(c)}, added they make ${sn(-b)}. They are ${sn(p)} and ${q}.`, [['They', line('s0')]]);
    if (!(await next())) return false;
    await tell(`So it is ${sx(r[0])}, times ${sx(r[1])}, equals 0.`, [['So', line('s1')]]);
    if (!(await next())) return false;
    await tell(`A product is 0 only when one of its factors is 0. So x is ${sn(r[0])}, or x is ${sn(r[1])}.`, [['factors', all(line('s2'), dr('zf', 1100))], [`${lw(r[0])},`, put('r', 0.5)], [`${lw(r[1])}.`, put('r', 1)]], { fig: true });
  } else if (e.k === 2) {
    await tell(`x is in both terms: x times, ${sx(p)}, equals 0.`, [['both', line('s0')]]);
    if (!(await next())) return false;
    await tell(`One factor is 0: x is 0, or x is ${sn(p)}.`, [['factor', all(line('s1'), dr('zf', 1100))], ['0,', put('r', 0.5)], [`${lw(p)}.`, put('r', 1)]], { fig: true });
  } else if (e.k === 5) {
    // (the hand's own: the formula, whatever comes out of it)
    const D = p, s = Math.sqrt(Math.max(0, D)), about = (v: number) => (Math.abs(v - Math.round(v * 100) / 100) > 1e-9 ? 'about ' : ''), a2 = sn2(2 * e.a);
    await tell(`Read a, b and c: a is ${sn2(e.a)}, b is ${sn2(b)}, c is ${sn2(c)}.`, [['Read', line('s0')]]);
    if (!(await next())) return false;
    await tell(`Delta is b squared minus 4 a c: ${dv(b * b)} minus ${sn2(4 * e.a * c)} is ${sn2(D)}.`, [['Delta', line('s1')]]);
    if (!(await next())) return false;
    if (D < 0) await tell('Delta is below 0, and no number times itself is below 0. So there is no answer: the curve never meets the axis.', [['below', line('s2')], ['curve', put('r', 1)]], { fig: true });
    else if (!D) await tell(`Delta is 0: only one answer. x is minus b, over 2 a: ${sn2(-b)}, over ${a2}, is ${about(r[0])}${sn2(r[0])}. The curve just touches the axis.`, [['over', all(line('s2'), dr('zf', 1100))], ['touches', put('r', 1)]], { fig: true });
    else {
      await tell(`Its square root is ${about(s)}${dv(s)}.`, [['root', line('s2')]]);
      if (!(await next())) return false;
      await tell(`x is minus b, plus or minus ${dv(s)}, over 2 a: ${sn2(-b)} plus ${dv(s)}, over ${a2}, is ${about((-b + s) / 2 / e.a)}${sn2((-b + s) / 2 / e.a)}. ${sn2(-b)} minus ${dv(s)}, over ${a2}, gives ${about((-b - s) / 2 / e.a)}${sn2((-b - s) / 2 / e.a)}.`, [['over', all(line('s3'), dr('zf', 1100))], ['is', put('r', 0.5)], ['gives', put('r', 1)]], { fig: true });
    }
  } else if (e.k === 3) {
    const D = b * b - 4 * e.a * c, s = Math.sqrt(D);
    await tell(`Read a, b and c: a is ${e.a}, b is ${sn(b)}, c is ${sn(c)}.`, [['Read', line('s0')]]);
    if (!(await next())) return false;
    await tell(`Delta is b squared minus 4 a c: ${b * b} minus ${sn(4 * e.a * c)} is ${D}. Its square root is ${s}.`, [['Delta', line('s1')], ['root', line('s2')]]);
    if (!(await next())) return false;
    await tell(`x is minus b, plus or minus ${s}, over 2 a: ${sn(-b)} plus ${s}, over ${2 * e.a}, is ${sn(r[1])}. ${sn(-b)} minus ${s}, over ${2 * e.a}, gives ${sn(r[0])}.`, [['over', all(line('s3'), dr('zf', 1100))], ['is', put('r', 0.5)], ['gives', put('r', 1)]], { fig: true });
  } else {
    await tell(`It is a square: ${sx(p)}, squared, equals 0. Only x = ${sn(p)} makes it 0: one answer. The curve just touches the axis.`, [['square', line('s0')], ['Only', all(line('s1'), put('r', 1))]], { fig: true });
    if (!(await next())) return false;
    await tell(`Now lift it up by ${e.up}. It never meets the axis any more: no answer at all.`, [['lift', all(dr('u', 1600), line('s2'))]], { fig: true });
  }
  if (!(await next(900))) return false;
  await tell(`So ${T.say.ans}.`, [['So', all(put('eq', 1), line('ans'), dr('zb', 1300))]], { fig: true });
  if (!(await next(900))) return false;
  if (!r.length) { await say('Done! The curve never meets the x axis: no answer.', true); return; }
  const x0 = r[r.length - 1], y0 = fAt(e, x0);
  await tell(`Check: put x = ${e.k === 5 ? sn2(x0) : say2(fv(x0))} in. It gives ${Math.abs(y0) < 1e-9 ? 0 : fv(y0)}.`, [['Check', line('chk')]]);
  if (!(await next(900))) return false;
  await say(e.k === 4 ? 'Done! Two answers, one, or none: it depends on where the curve meets the axis.' : 'Done! The answers are where the curve meets the x axis.', true);
}
