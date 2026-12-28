// (it. 494, refactor) part of the tests' model, moved out of additionModel.ts unchanged
import { groupsOf, sharesOf, fopOf, gcd, fracCalc, resultOf, isMul2, partialsOf, mul2Widths, decOf, columnsOf, carriesOf, hasCarry, type Level, type Group, type Op, type Question } from './additionModel';
import { makeQuestion } from './make';
import { smallFromBig, makeChoices } from './choices';

// (multiplication, division, fractions, it. 312) one example of each group of the level, chosen to show what matters:
// × 1 digit with carry — a carry out of the last column (it comes down) and one before it; × 2 digits with carry — a
// carry in adding the rows; division — at least 2 digits in the quotient from Medium up, with a remainder that isn't
// tiny; fractions — different denominators whose result can be simplified when it can
export function makeDemoMore(level: Level, op: Op, dm: boolean, sg = false): Question[] {
  const used = new Set<string>();
  return groupsOf(level, false, op).map(g => {
    let q = makeQuestion(g, used, undefined, op, dm, sg);
    for (let i = 0; i < 400; i++) {
      let ok = true;
      if (op === 'mul' && !isMul2(q) && g.carry) ok = carriesOf(q)[columnsOf(q) - 1] > 0 && (columnsOf(q) < 2 || carriesOf(q).slice(0, -1).some(Boolean));
      if (op === 'mul' && isMul2(q) && g.carry) { const [p1, p2] = partialsOf(q); ok = hasCarry(p1, p2) && String(q.a * q.b).length <= mul2Widths(q).sum; }
      if (op === 'div') ok = g.table || String(Math.floor(q.a / q.b)).length >= 2;
      // (fractions: the addition one whose result can be simplified, to show that step too)
      if (op === 'frac' && q.fr) { const [n1, d1, n2, d2] = q.fr; const f = fopOf(q), lcm = (d1 * d2) / gcd(d1, d2); ok = f === 'mul' ? gcd(n1 * n2, d1 * d2) > 1 : f === 'div' ? gcd(n1 * d2, d1 * n2) > 1 : (g.fk === 'same' || (d1 !== d2 && Math.max(d1, d2) <= 12)) && (f === 'sub' || fracCalc(q.fr, 'add', q.fs)[1] < lcm); }
      if (ok) break;
      q = makeQuestion(g, used, undefined, op, dm, sg);
    }
    return q;
  });
}
export function makeDemo(level: Level, op: Op = 'add', dm = false, sg = false): Question[] {
  if (op === 'mul' || op === 'div' || op === 'frac') return makeDemoMore(level, op, dm, sg);
  const used = new Set<string>();
  const pick = (g: Group, float: boolean): Question => {
    const mk = () => makeQuestion(g, used, float ? level : undefined, op);
    let q = mk();
    for (let i = 0; i < 400; i++) {
      if (op === 'sub') {
        const gapsOk = !float || level === 'beginner' || q.da !== q.db || !g.carry;
        const showsOk = !g.carry || smallFromBig(q.a, q.b) !== resultOf(q);
        const pointOk = !g.carry || !float || carriesOf(q)[decOf(q) - 1] === 1;
        // (without borrow: no 0 in front of the answer — 186 − 182 = 4 shows little)
        const p = 10 ** (columnsOf(q) - 1);
        const leadOk = g.carry || g.digits === 1 || Math.floor(q.a / p) > Math.floor(q.b / p);
        if (gapsOk && showsOk && pointOk && leadOk) break;
        q = mk();
        continue;
      }
      const gapsOk = !float || level === 'beginner' || q.da !== q.db;
      const lastOk = !g.carry || carriesOf(q)[columnsOf(q) - 1] === 1;
      const pointOk = !g.carry || !float || carriesOf(q)[decOf(q) - 1] === 1;
      // (and a carry before the last column too, when there is more than one: so forgetting it gives a wrong answer)
      const innerOk = !g.carry || columnsOf(q) < 2 || carriesOf(q).slice(0, -1).includes(1);
      if (gapsOk && lastOk && pointOk && innerOk) break;
      q = mk();
    }
    return q;
  };
  return [...groupsOf(level).map(g => pick(g, false)), ...groupsOf(level, true).map(g => pick(g, true))];
}

export function makeTest(level: Level, choice = false, float = false, op: Op = 'add', dm = false, sg = false, count = 10): Question[] {
  const used = new Set<string>();
  // (multiplication, division: whole numbers for now — their decimal numbers come later, it. 308 / 309)
  const fl = float && op !== 'mul' && op !== 'div' && op !== 'frac';
  const gs = groupsOf(level, fl, op), shares = sharesOf(gs, count);
  return gs.flatMap((g, i) => Array.from({ length: shares[i] }, () => {
    const q = makeQuestion(g, used, fl ? level : undefined, op, dm, sg);
    return choice ? { ...q, choice: makeChoices(q) } : q;
  }));
}

// (it. 316, Lessons) the examples of a lesson: one addition of each group given (`fl`: with decimals, as at that level),
// chosen as Show me how chooses them — with carry, a carry out of the last column and one before it; decimals: a carry
// over the point, and from Medium on two numbers with different decimals (to show the 0s)
export function makeExamples(list: { g: Group; fl?: Level }[]): Question[] {
  const used = new Set<string>();
  return list.map(({ g, fl }) => {
    const mk = () => makeQuestion(g, used, fl);
    let q = mk();
    for (let i = 0; i < 400; i++) {
      const gapsOk = !fl || fl === 'beginner' || q.da !== q.db;
      const lastOk = !g.carry || carriesOf(q)[columnsOf(q) - 1] === 1;
      const pointOk = !g.carry || !fl || carriesOf(q)[decOf(q) - 1] === 1;
      const innerOk = !g.carry || columnsOf(q) < 2 || carriesOf(q).slice(0, -1).includes(1);
      if (gapsOk && lastOk && pointOk && innerOk) break;
      q = mk();
    }
    return q;
  });
}
