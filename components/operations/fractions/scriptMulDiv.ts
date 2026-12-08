import type { Dispatch, SetStateAction } from 'react';
import { explainGate, explainSay, explainWhenShown, paced, pausableTimeout, doneMessage } from '../../math/shared';
import { type Frac, type FracOp, type Mark, showFrac } from './model';

// (it. 472, Julian) × and ÷ of two fractions, step by step: ÷ first turns the second fraction upside down (and ÷
// becomes ×); then the numerators are multiplied, the denominators too, the result simplified and, when it is more
// than a whole, written as a mixed number
export interface MulDivState {
  flip: boolean;
  top: boolean;
  bot: boolean;
  res: boolean;
  simp: Mark | null;
  // (it. 473, Julian) after a simplification: "= 5/4" written clean on its own line
  clean: boolean;
  final: boolean;
}
export interface MulDivScript {
  run: boolean; ready: boolean; op: FracOp; f1: Frac; f2: Frac; second: Frac; s: 1 | -1;
  pn: number; pd: number; g: number; mn: number; md: number; whole: number; rem: number;
  onStatus: (t: string) => void; onDone: () => void; setHl: Dispatch<SetStateAction<string>>;
  setMd: Dispatch<SetStateAction<MulDivState | null>>;
}

export function runFracMulDiv({ run, ready, op, f1, f2, second, s, pn, pd, g, mn, md, whole, rem, onStatus, onDone, setHl, setMd }: MulDivScript) {
  if (!run || !ready) return;
  let alive = true;
  const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
  const say = async (text: string, kid?: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(kid ?? text, 'aside', last || text.startsWith('Done'), onShow); await explainWhenShown(); };
  const st: MulDivState = { flip: false, top: false, bot: false, res: false, simp: null, clean: false, final: false };
  const show = () => setMd({ ...st });
  const sym = op === 'mul' ? '×' : '÷';
  const a = showFrac(f1), b = showFrac(f2);
  const neg = s < 0 && pn !== 0;

  (async () => {
    await say(`Let's ${op === 'mul' ? 'multiply' : 'divide'} ${a} ${sym} ${b}.`, `Let's ${op === 'mul' ? 'multiply' : 'divide'}: ${a} ${sym} ${b}.`);
    if (!(await wait(1200))) return;
    if (op === 'div') {
      setHl('f2');
      await say(`Dividing by a fraction is the same as multiplying by it upside down: ${f2.n}/${f2.d} becomes ${second.n}/${second.d}, and ÷ becomes ×.`,
        `To divide, turn the second fraction upside down — ${f2.n}/${f2.d} becomes ${second.n}/${second.d} — and multiply.`, false, () => { st.flip = true; show(); });
      if (!(await wait(1800))) return;
      setHl('');
    }
    if (f1.s < 0 || f2.s < 0) {
      await say(f1.s < 0 && f2.s < 0 ? 'The signs: minus times minus is plus, so the answer is positive.' : 'The signs: one of them is negative, so the answer is negative.',
        f1.s < 0 && f2.s < 0 ? 'Two minuses make a plus.' : 'One minus: the answer is negative.');
      if (!(await wait(1000))) return;
    }
    await say(`Multiply the numerators: ${f1.n} × ${second.n} = ${pn}.`, `Numerators: ${f1.n} × ${second.n} = ${pn}.`, false, () => { st.top = true; show(); });
    if (!(await wait(1400))) return;
    await say(`Multiply the denominators: ${f1.d} × ${second.d} = ${pd}.`, `Denominators: ${f1.d} × ${second.d} = ${pd}.`, false, () => { st.bot = true; show(); });
    if (!(await wait(1400))) return;
    await say(`So we get ${neg ? '−' : ''}${pn}/${pd}.`, `That gives ${neg ? '−' : ''}${pn}/${pd}.`, false, () => { st.res = true; show(); });
    if (!(await wait(1200))) return;
    if (pn !== 0 && g > 1) {
      await say(`${pn} and ${pd} can both be divided by ${g}, so we simplify: the numerator and the denominator ÷ ${g}.`, `Both can be divided by ${g}. Make it simpler!`, false, () => { st.simp = { k: g, crossed: false, n: mn, d: md }; show(); });
      if (!(await wait(1200))) return;
      await say(`${pn} ÷ ${g} = ${mn}  and  ${pd} ÷ ${g} = ${md}.`, `Numerator: ${pn} ÷ ${g} = ${mn}. Denominator: ${pd} ÷ ${g} = ${md}.`, false, () => { st.simp = { k: g, crossed: true, n: mn, d: md }; show(); });
      if (!(await wait(1600))) return;
      if (md !== 1) {
        await say(`So the simplified fraction is ${neg ? '−' : ''}${mn}/${md}.`, `So it is ${neg ? '−' : ''}${mn}/${md}.`, false, () => { st.clean = true; show(); });
        if (!(await wait(1400))) return;
      }
    }
    if (pn !== 0 && md === 1) {
      await say(`${mn}/1 is just ${mn}: a whole number.`, `Over 1, it is just ${mn}.`, false, () => { st.final = true; show(); });
      if (!(await wait(1400))) return;
    } else if (pn !== 0 && mn > md) {
      await say(`${mn}/${md} is more than a whole. ${mn} ÷ ${md} = ${whole} remainder ${rem}, so it is the mixed number ${whole} ${rem}/${md}.`,
        `${mn} ÷ ${md} = ${whole} remainder ${rem}: it is ${whole} and ${rem}/${md}.`, false, () => { st.final = true; show(); });
      if (!(await wait(1600))) return;
    }
    const sign = neg ? '−' : '';
    const result = pn === 0 ? '0' : md === 1 ? `${sign}${mn}` : mn > md ? `${sign}${whole} ${rem}/${md}` : `${sign}${mn}/${md}`;
    await say(doneMessage(result, mn > md && md > 1 ? `  (= ${sign}${mn}/${md})` : ''), `All done! The answer is ${result}.`);
    onDone();
  })();
  return () => { alive = false; };
}
