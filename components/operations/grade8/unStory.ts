// (it. 1029) Union & intersection, Explain to Me: the two intervals come down over the line one after the other; what they share
// lights up and falls onto the line (or: one number, or nothing); its ends asked about; a number tried in both; then the two
// together, and a number that is in one of them only
import type { StoryKit } from './boardShell';
import { has, ivText, num } from './ivGeo';
import { capText, cupText, inter, isPt, oneOf, relOf, tryOf, union, type UnEx } from './unGeo';

const all = (...f: (() => void)[]) => () => f.forEach(x => x());
export async function unStory(ex: UnEx, k: StoryKit, setX: (x: number) => void): Promise<boolean | void> {
  const { say, tell, dr, put, next, line } = k, { A, B } = ex, cap = inter(A, B), cup = union(A, B), rel = relOf(A, B), pt = isPt(cap);
  await tell(`Two intervals on the same line. The first one is A = ${ivText(A)}.`, [['first', dr('A', 1300)], ['A', line('A')]], { fig: true });
  if (!(await next())) return false;
  await tell(`The second one, under it, is B = ${ivText(B)}.`, [['second', dr('B', 1300)], ['B', line('B')]], { fig: true });
  if (!(await next())) return false;
  // what they share
  if (!cap) await tell(`Which numbers are in both? Look between them: ${rel === 2 ? 'they touch, but the number where they meet is not in both of them' : 'there is a gap'}. They share nothing.`, [['between', dr('cap', 1300)], ['nothing', put('none', 1)]], { fig: true });
  else if (pt) await tell(`Which numbers are in both? They touch at ${num(cap.pt)}, and ${num(cap.pt)} is in A and in B. They share one single number.`, [['touch', dr('cap', 1500)]], { fig: true });
  else await tell(`Which numbers are in both? Look, the part they share lights up${rel === 1 ? ': one is all inside the other' : ''}.`, [['share', dr('cap', 1700)]], { fig: true });
  if (!(await next())) return false;
  if (cap && !pt) {
    const end = (v: number, side: 'L' | 'R') => { const a = has(A, v), b = has(B, v), n = num(v); return tell(a && b ? `Its ${side === 'L' ? 'left' : 'right'} end: ${n} is in A, and in B. In both, so it is in.` : `Its ${side === 'L' ? 'left' : 'right'} end: ${n} is ${a ? 'in A, but not in B' : b ? 'in B, but not in A' : 'not in A, and not in B'}. So it is out.`, [['so', dr(`k${side}`, 600)]], { fig: true }); };
    if (cap.a !== null) { await end(cap.a, 'L'); if (!(await next())) return false; }
    if (cap.b !== null) { await end(cap.b, 'R'); if (!(await next())) return false; }
  }
  await tell(`This is called the intersection. We write: A ∩ B = ${capText(cap)}.${cap ? '' : ' That sign means: the empty set.'}`, [['intersection', put('op', 0)], ['write', all(dr('chip', 700), line('cap'))]]);
  if (!(await next(900))) return false;
  const yn = (x: boolean) => (x ? 'yes' : 'no');
  // (`x`: the number the plumb line stands at; drawn anew for the second one)
  const x1 = tryOf(A, B), a1 = has(A, x1), b1 = has(B, x1);
  await tell(`Let us try x = ${num(x1)}. In A: ${yn(a1)}. In B: ${yn(b1)}. ${a1 && b1 ? 'In both, so it is in the intersection.' : 'Not in both, so it is not in the intersection.'}`, [['x', dr('x', 900)], [yn(a1), dr('vA', 400)], [yn(b1), dr('vB', 400)], ['so', all(put('vx', 1), line('rule'))]], { fig: true, first: () => setX(x1) });
  if (!(await next(900))) return false;
  // both together
  await tell('Now put them together: every number that is in A, or in B, or in both.', [['put', all(put('x', 0), put('vA', 0), put('vB', 0), put('vx', 0))], ['together', all(put('op', 1), put('chip', 0), dr('cup', 2000))]], { fig: true });
  if (!(await next())) return false;
  await tell(`This is called the union. We write: A ∪ B = ${cupText(cup)}.${cup.length > 1 ? ' There is a gap, so it stays in two pieces.' : cupText(cup) === 'ℝ' ? ' That letter means: all the numbers.' : ''}`, [['write', all(dr('chip', 700), line('cup'))]]);
  if (!(await next(900))) return false;
  const x2 = oneOf(A, B), a2 = has(A, x2), b2 = has(B, x2);
  await tell(`Let us try x = ${num(x2)}. In A: ${yn(a2)}. In B: ${yn(b2)}. ${a2 !== b2 ? 'One is enough, so it is in the union.' : 'So it is in the union.'}`, [['x', dr('x', 900)], [yn(a2), dr('vA', 400)], [yn(b2), dr('vB', 400)], ['so', all(put('vx', 1), line('rule2'))]], { fig: true, first: () => setX(x2) });
  if (!(await next(900))) return false;
  await say('Done! The intersection keeps only what they share: in A and in B. The union keeps everything: in A or in B.', true);
}
