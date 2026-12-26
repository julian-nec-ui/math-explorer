"use client";

// (it. 903, Julian — mock-up "Equal Fractions lessons and tests") Equal Fractions' questions (grade 4, 4.NF.1–2), of
// every kind the lessons teach — for Show me (worked examples), Try it and the test (probTry's ProbAsk / ProbTry /
// ProbTest, `make = makeEf`). From easy to tough: the missing top or bottom (×k); equal or not; making it simpler (÷);
// the simplest form; comparing — the same bottom made first, then any two; and comparing with one half
import { type ReactElement, type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { CutC, EfRow, EfStack, FracBar, Fr, PartC } from '../pics/efPics';

export type EfKind = 'missNum' | 'missDen' | 'equalQ' | 'divide' | 'simplify' | 'compareSame' | 'compareDiff' | 'half';
// what is asked, lit as with a highlighter (in the grade 4 orange)
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#ec683c]/[0.2] shadow-[inset_0_-0.14em_0_rgba(236,104,60,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const Q = () => <span className="text-[#7fbfcc]">?</span>;
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
// a fraction a/b in its simplest form, b from 2 to `maxB`
const simple = (r: Rng, maxB: number): [number, number] => { for (;;) { const b = r.int(2, maxB), a = r.int(1, b - 1); if (gcd(a, b) === 1) return [a, b]; } };
const bars = (d: number) => d <= 12; // (a bar of more pieces would be too thin to read)
const YES = 'Yes, equal', NO = 'No, not equal';
const CMP = ['<', '=', '>'] as const;
const sign = (x: number, y: number) => (x < y ? '<' : x > y ? '>' : '=');

export function makeEf(kind: EfKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'missNum':
    case 'missDen': {
      const [a, b] = simple(r, lv < 1 ? 4 : 6), k = r.int(2, lv < 1 ? 3 : 5);
      const top = kind === 'missNum';
      return { kind, ask: <>{lv < 1 && <>Every part is cut into <CutC>{k}</CutC>. </>}<Hl>What is the missing number?</Hl></>,
        pic: <EfStack>{lv < 1 && bars(b * k) && <><FracBar n={a} d={b} w={260} /><FracBar n={a} d={b} cut={k} w={260} /></>}<EfRow><Fr n={a} d={b} big /> = {top ? <Fr n={<Q />} d={b * k} big /> : <Fr n={a * k} d={<Q />} big />}</EfRow></EfStack>,
        ans: { t: 'num', v: top ? a * k : b * k }, answer: `${a}/${b} = ${a * k}/${b * k}`,
        steps: [
          { text: top
            ? <>The bottom went from <PartC>{b}</PartC> to <PartC>{b * k}</PartC>: it was multiplied by <CutC>{k}</CutC> (<PartC>{b}</PartC> × <CutC>{k}</CutC> = <PartC>{b * k}</PartC>).</>
            : <>The top went from <PartC>{a}</PartC> to <PartC>{a * k}</PartC>: it was multiplied by <CutC>{k}</CutC> (<PartC>{a}</PartC> × <CutC>{k}</CutC> = <PartC>{a * k}</PartC>).</>,
          pic: bars(b * k) ? <EfStack><FracBar n={a} d={b} w={260} /><FracBar n={a} d={b} cut={k} w={260} guide /></EfStack> : <EfRow><Fr n={a} d={b} big /></EfRow> },
          { text: <>The top and the bottom must be multiplied by the same number. So the {top ? 'top' : 'bottom'} is {top ? a : b} × <CutC>{k}</CutC> = <Ok>{top ? a * k : b * k}</Ok>.</>,
          pic: <EfRow><Fr n={a} d={b} big /> = <Fr n={a * k} d={b * k} big /></EfRow> },
        ], answerStep: 1 };
    }
    case 'equalQ': {
      const [a, b] = simple(r, 6), k = r.int(2, 4), eq = r.int(0, 1) === 1;
      // (not equal: the top a little off — never a fraction of 0 or past 1)
      const c = eq ? a * k : a * k + (a * k + 1 < b * k ? 1 : -1), d = b * k;
      return { kind, ask: <><Fr n={a} d={b} /> and <Fr n={c} d={d} />. <Hl>Are they equal?</Hl></>,
        pic: <EfRow><Fr n={a} d={b} big /> <span className="text-zinc-500">?</span> <Fr n={c} d={d} big /></EfRow>,
        ans: { t: 'choice', v: eq ? YES : NO, opts: [YES, NO] }, answer: `${a}/${b} = ${a * k}/${d}${eq ? '' : `, not ${c}/${d}`}`,
        steps: [
          { text: <>The bottom <PartC>{b}</PartC> × <CutC>{k}</CutC> = <PartC>{d}</PartC>. Multiply the top by the same <CutC>{k}</CutC>: <PartC>{a}</PartC> × <CutC>{k}</CutC> = <PartC>{a * k}</PartC>. So <Fr n={a} d={b} /> = <Fr n={a * k} d={d} />.</>,
            pic: bars(d) ? <EfStack><FracBar n={a} d={b} w={260} /><FracBar n={a} d={b} cut={k} w={260} guide /></EfStack> : <EfRow><Fr n={a} d={b} big /> = <Fr n={a * k} d={d} big /></EfRow> },
          { text: eq ? <>That is exactly <Fr n={c} d={d} />: <Ok>{YES}</Ok>.</> : <>But here the top is <PartC>{c}</PartC>, not <PartC>{a * k}</PartC>: <Ok>{NO}</Ok>.</>,
            pic: <EfRow><Fr n={a * k} d={d} big /> {eq ? '=' : '≠'} <Fr n={c} d={d} big /></EfRow> },
        ], answerStep: 1 };
    }
    case 'divide': {
      const [a, b] = simple(r, 5), k = r.int(2, lv < 3 ? 3 : 5), top = r.int(0, 1) === 1;
      return { kind, ask: <>Make it simpler. <Hl>What is the missing number?</Hl></>,
        pic: <EfRow><Fr n={a * k} d={b * k} big /> = {top ? <Fr n={<Q />} d={b} big /> : <Fr n={a} d={<Q />} big />}</EfRow>,
        ans: { t: 'num', v: top ? a : b }, answer: `${a * k}/${b * k} = ${a}/${b}`,
        steps: [
          { text: <>The {top ? 'bottom' : 'top'} went from <PartC>{top ? b * k : a * k}</PartC> to <PartC>{top ? b : a}</PartC>: it was divided by <CutC>{k}</CutC>.</>, pic: <EfRow><Fr n={a * k} d={b * k} big /></EfRow> },
          { text: <>Divide the {top ? 'top' : 'bottom'} by the same <CutC>{k}</CutC>: {top ? a * k : b * k} ÷ {k} = <Ok>{top ? a : b}</Ok>. Bigger pieces, fewer of them — the same amount.</>,
            pic: bars(b * k) ? <EfStack><FracBar n={a} d={b} cut={k} w={260} /><FracBar n={a} d={b} w={260} guide /></EfStack> : <EfRow><Fr n={a * k} d={b * k} big /> = <Fr n={a} d={b} big /></EfRow> },
        ], answerStep: 1 };
    }
    case 'simplify': {
      const [a, b] = simple(r, lv < 3 ? 4 : 6), k = r.int(2, lv < 3 ? 3 : 6);
      return { kind, ask: <><Hl>Write <Fr n={a * k} d={b * k} /> in its simplest form.</Hl></>,
        pic: <EfRow><Fr n={a * k} d={b * k} big /> = <Fr n={<Q />} d={<Q />} big /></EfRow>,
        ans: { t: 'frac', n: a, d: b, exact: true }, answer: `${a * k}/${b * k} = ${a}/${b}`,
        steps: [
          { text: <>Find the biggest number that divides both <PartC>{a * k}</PartC> and <PartC>{b * k}</PartC>: it is <CutC>{k}</CutC>.</>, pic: <EfRow><Fr n={a * k} d={b * k} big /></EfRow> },
          { text: <>Divide both by <CutC>{k}</CutC>: <PartC>{a * k}</PartC> ÷ {k} = <PartC>{a}</PartC>, <PartC>{b * k}</PartC> ÷ {k} = <PartC>{b}</PartC>. Nothing divides {a} and {b} any more: <Ok>{`${a}/${b}`}</Ok>.</>,
            pic: <EfRow><Fr n={a * k} d={b * k} big /> = <Fr n={a} d={b} big /></EfRow> },
        ], answerStep: 1 };
    }
    case 'compareSame': {
      // (one bottom a multiple of the other: only one fraction to change)
      const b = r.int(2, 4), k = r.int(2, 3), d = b * k, a = r.int(1, b - 1);
      let c = r.int(1, d - 1); if (c === a * k && r.int(0, 2) > 0) c = Math.min(d - 1, c + 1);
      const s = sign(a * k, c);
      return { kind, ask: <><Fr n={a} d={b} /> and <Fr n={c} d={d} />. <Hl>Which sign goes between them?</Hl></>,
        pic: <EfRow><Fr n={a} d={b} big /> <span className="text-[#7fbfcc]">?</span> <Fr n={c} d={d} big /></EfRow>,
        ans: { t: 'choice', v: s, opts: CMP }, answer: `${a}/${b} = ${a * k}/${d} ${s} ${c}/${d}`,
        steps: [
          { text: <>Make the bottoms the same: <Fr n={a} d={b} /> = <Fr n={a * k} d={d} /> (× <CutC>{k}</CutC>).</>, pic: bars(d) ? <EfStack><FracBar n={a} d={b} cut={k} w={260} /><FracBar n={c} d={d} w={260} /></EfStack> : <EfRow><Fr n={a * k} d={d} big /></EfRow> },
          { text: <>Now compare the tops: {a * k} and {c}. So <Fr n={a} d={b} /> <Ok>{s}</Ok> <Fr n={c} d={d} />.</>, pic: <EfRow><Fr n={a * k} d={d} big /> {s} <Fr n={c} d={d} big /></EfRow> },
        ], answerStep: 1 };
    }
    case 'compareDiff': {
      let a = 1, b = 2, c = 1, d = 3;
      for (let t = 0; t < 30; t++) { [a, b] = simple(r, 6); [c, d] = simple(r, 6); if (b !== d && a * d !== c * b) break; }
      const L = (b * d) / gcd(b, d), x = a * (L / b), y = c * (L / d), s = sign(x, y);
      return { kind, ask: <><Fr n={a} d={b} /> and <Fr n={c} d={d} />. <Hl>Which sign goes between them?</Hl></>,
        pic: <EfRow><Fr n={a} d={b} big /> <span className="text-[#7fbfcc]">?</span> <Fr n={c} d={d} big /></EfRow>,
        ans: { t: 'choice', v: s, opts: CMP }, answer: `${a}/${b} = ${x}/${L} ${s} ${y}/${L} = ${c}/${d}`,
        steps: [
          { text: <>The bottoms differ: {b} and {d}. Find a bottom both go into: <PartC>{L}</PartC>.</>, pic: <EfRow><Fr n={a} d={b} big /> <Fr n={c} d={d} big /></EfRow> },
          { text: <><Fr n={a} d={b} /> = <Fr n={x} d={L} /> (× <CutC>{L / b}</CutC>) and <Fr n={c} d={d} /> = <Fr n={y} d={L} /> (× <CutC>{L / d}</CutC>).</>, pic: <EfRow><Fr n={x} d={L} big /> <Fr n={y} d={L} big /></EfRow> },
          { text: <>Compare the tops: {x} and {y}. So <Fr n={a} d={b} /> <Ok>{s}</Ok> <Fr n={c} d={d} />.</>, pic: bars(b) && bars(d) ? <EfStack><FracBar n={a} d={b} w={260} /><FracBar n={c} d={d} w={260} /></EfStack> : <EfRow><Fr n={x} d={L} big /> {s} <Fr n={y} d={L} big /></EfRow> },
        ], answerStep: 2 };
    }
    case 'half': {
      const b = r.int(3, 10), a = r.int(1, b - 1);
      const s = sign(2 * a, b), MORE = 'More than 1/2', LESS = 'Less than 1/2', EQ = 'Exactly 1/2';
      const v = s === '>' ? MORE : s === '<' ? LESS : EQ;
      return { kind, ask: <><Hl>Is <Fr n={a} d={b} /> more or less than one half?</Hl></>,
        // (it. 905, Julian) Advanced / Pro: the fraction only — the bar would show the answer; the steps still draw it
        pic: lv >= 2 ? <EfRow><Fr n={a} d={b} big /></EfRow> : <FracBar n={a} d={b} w={280} />,
        ans: { t: 'choice', v, opts: [LESS, EQ, MORE] }, answer: `half of ${b} is ${b / 2}: ${a}/${b} is ${v.toLowerCase()}`,
        steps: b % 2 === 0 ? [
          { text: <>Half of the bottom: half of {b} is <PartC>{b / 2}</PartC>. So one half = <Fr n={b / 2} d={b} />.</>, pic: <FracBar n={a} d={b} w={280} half /> },
          { text: <>The top is <PartC>{a}</PartC>{s === '=' ? <>, just the half</> : s === '>' ? <>, more than {b / 2}</> : <>, less than {b / 2}</>}: <Ok>{v}</Ok>.</>, pic: <FracBar n={a} d={b} w={280} half /> },
        ] : [
          { text: <>Double the top: 2 × <PartC>{a}</PartC> = <PartC>{2 * a}</PartC>. One half would be a top that, doubled, makes the bottom, <PartC>{b}</PartC>.</>, pic: <FracBar n={a} d={b} w={280} half /> },
          { text: <><PartC>{2 * a}</PartC> is {2 * a > b ? 'more' : 'less'} than <PartC>{b}</PartC>: <Ok>{v}</Ok>.</>, pic: <FracBar n={a} d={b} w={280} half /> },
        ], answerStep: 1 };
    }
  }
}

export const EF_LEVELS: { id: string; label: string; color: string; kinds: EfKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['missNum', 'missDen'], lv: 0, what: 'the missing number, × 2 or × 3, with bars' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['missNum', 'missDen', 'equalQ'], lv: 1, what: 'the missing number up to × 5, equal or not' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['divide', 'simplify', 'compareSame', 'equalQ'], lv: 2, what: 'making it simpler, comparing with the same bottom' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['simplify', 'compareDiff', 'half', 'missDen'], lv: 3, what: 'the simplest form, any two compared, one half' },
];
