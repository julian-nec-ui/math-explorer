"use client";

// (it. 910) Ratios' questions (grade 6, 6.RP.1–3) for Show me, Try it and the test (probTry, `make = makeRa`). From easy
// to tough: read a ratio from the groups (the order matters); the missing number in an equal ratio; a ratio table;
// equal or not; the simplest form; the part of the whole; the unit rate; a total shared in a ratio
import { type ProbQ, type Rng, freshRng } from './probModel';
import { BlueC, DLine, Groups, GreenC, KC, Ra, RaRow, RTable } from '../pics/raPics';
import { Ok, hlOf } from './askUi';

export type RaKind = 'read' | 'scaleMiss' | 'table' | 'equalQ' | 'simplify' | 'part' | 'unitRate' | 'total' | /** (it. 1255, only in Custom tests) */ 'speed' | 'many' | 'better';
const Hl = hlOf('bg-[#5c9dff]/[0.2] shadow-[inset_0_-0.14em_0_rgba(92,157,255,0.8)]');
const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
const pair = (r: Rng, max = 6): [number, number] => { for (;;) { const a = r.int(1, max), b = r.int(1, max); if (a !== b) return [a, b]; } };
const s = (x: number, y: number) => `${x} : ${y}`;
const YES = 'Yes, equal', NO = 'No, not equal';

export function makeRa(kind: RaKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'read': {
      const [a, b] = pair(r, 5), right = s(a, b);
      return { kind, ask: <><Hl>What is the ratio of blue marbles to green stars?</Hl></>,
        pic: <Groups a={a} b={b} n={lv < 1 ? 1 : 2} />,
        ans: { t: 'choice', v: lv < 1 ? right : s(a * 2, b * 2), opts: r.shuffle(lv < 1 ? [right, s(b, a), s(a, a + b)] : [s(a * 2, b * 2), s(b * 2, a * 2), s(a * 2, (a + b) * 2)]) },
        answer: lv < 1 ? `blue : green = ${right}` : `blue : green = ${s(a * 2, b * 2)} (= ${right})`,
        steps: [{ text: <>Count the blue first: <BlueC>{lv < 1 ? a : a * 2}</BlueC>, then the green: <GreenC>{lv < 1 ? b : b * 2}</GreenC>. Blue to green, in that order: <Ok>{lv < 1 ? right : s(a * 2, b * 2)}</Ok>.</>, pic: <Groups a={a} b={b} n={lv < 1 ? 1 : 2} /> }] };
    }
    case 'scaleMiss': {
      const [a, b] = pair(r, lv < 1 ? 5 : 9), k = r.int(2, lv < 1 ? 3 : 6), top = r.int(0, 1) === 1;
      const down = lv >= 3 && r.int(0, 1) === 1;
      return { kind, ask: <><Hl>What is the missing number?</Hl></>,
        pic: down
          ? <RaRow><Ra a={a * k} b={b * k} big /> = {top ? <Ra a="?" b={b} big /> : <Ra a={a} b="?" big />}</RaRow>
          : <RaRow><Ra a={a} b={b} big /> = {top ? <Ra a="?" b={b * k} big /> : <Ra a={a * k} b="?" big />}</RaRow>,
        ans: { t: 'num', v: down ? (top ? a : b) : (top ? a * k : b * k) }, answer: `${s(a, b)} = ${s(a * k, b * k)}`,
        steps: [
          { text: down ? <>The {top ? 'green' : 'blue'} side went from {top ? b * k : a * k} to {top ? b : a}: divided by <KC>{k}</KC>.</> : <>The {top ? 'green' : 'blue'} side went from {top ? b : a} to {top ? b * k : a * k}: times <KC>{k}</KC>.</>, pic: <RTable a={a} b={b} ks={[1, k]} /> },
          { text: <>Do the same to the other side: <Ok>{down ? (top ? a : b) : (top ? a * k : b * k)}</Ok>. Equal ratios: <Ra a={a} b={b} /> = <Ra a={a * k} b={b * k} />.</>, pic: <RaRow><Ra a={a} b={b} big /> = <Ra a={a * k} b={b * k} big /></RaRow> },
        ], answerStep: 1 };
    }
    case 'table': {
      const [a, b] = pair(r, lv < 1 ? 5 : 9), ks = lv < 1 ? [1, 2, 3] : [1, 2, 3, 4], col = r.int(1, ks.length - 1), row = r.int(0, 1) as 0 | 1;
      const v = (row ? b : a) * ks[col];
      return { kind, ask: <><Hl>Fill in the ratio table: what goes in the empty box?</Hl></>,
        pic: <RTable a={a} b={b} ks={ks} ask={[row, col]} />,
        ans: { t: 'num', v }, answer: `${row ? b : a} × ${ks[col]} = ${v}`,
        steps: [{ text: <>Every column is the first one times its number. Here: {row ? b : a} × <KC>{ks[col]}</KC> = <Ok>{v}</Ok>.</>, pic: <RTable a={a} b={b} ks={ks} /> }] };
    }
    case 'equalQ': {
      const [a, b] = pair(r, 6), k = r.int(2, 5), eq = r.int(0, 1) === 1;
      const c = a * k, d = eq ? b * k : b * k + (r.int(0, 1) ? 1 : -1);
      return { kind, ask: <><Ra a={a} b={b} /> and <Ra a={c} b={d} />. <Hl>Are they equal ratios?</Hl></>,
        pic: <RaRow><Ra a={a} b={b} big /> <span className="text-zinc-500">?</span> <Ra a={c} b={d} big /></RaRow>,
        ans: { t: 'choice', v: eq ? YES : NO, opts: [YES, NO] }, answer: `${s(a, b)} × ${k} = ${s(a * k, b * k)}${eq ? '' : `, not ${s(c, d)}`}`,
        steps: [
          { text: <>The blue side: {a} × <KC>{k}</KC> = {c}. The green side must be {b} × <KC>{k}</KC> = <b>{b * k}</b>.</>, pic: <RTable a={a} b={b} ks={[1, k]} /> },
          { text: eq ? <>It is {d}: <Ok>{YES}</Ok>.</> : <>It is {d}, not {b * k}: <Ok>{NO}</Ok>.</>, pic: <RaRow><Ra a={a * k} b={b * k} big /> {eq ? '=' : '≠'} <Ra a={c} b={d} big /></RaRow> },
        ], answerStep: 1 };
    }
    case 'simplify': {
      let a = 1, b = 2; for (;;) { [a, b] = pair(r, 7); if (gcd(a, b) === 1) break; }
      const k = r.int(2, lv < 3 ? 4 : 8), right = s(a, b);
      return { kind, ask: <><Hl>Write <Ra a={a * k} b={b * k} /> in its simplest form.</Hl></>,
        pic: <RaRow><Ra a={a * k} b={b * k} big /></RaRow>,
        ans: { t: 'choice', v: right, opts: r.shuffle([right, s(b, a), k % 2 === 0 && (a * k / 2) !== a ? s(a * k / 2, b * k / 2) : s(a + 1, b)]) }, answer: `${s(a * k, b * k)} = ${right}`,
        steps: [{ text: <>The biggest number that divides both {a * k} and {b * k} is <KC>{k}</KC>. Divide both: <Ok>{right}</Ok>.</>, pic: <RaRow><Ra a={a * k} b={b * k} big /> = <Ra a={a} b={b} big /></RaRow> }] };
    }
    case 'part': {
      const [a, b] = pair(r, 6);
      return { kind, ask: <>Blue to green is <Ra a={a} b={b} />. <Hl>What fraction of all the things is blue?</Hl></>,
        pic: <Groups a={a} b={b} />,
        ans: { t: 'frac', n: a, d: a + b }, answer: `${a} of every ${a + b}: ${a}/${a + b}`,
        steps: [{ text: <>In each group: <BlueC>{a} blue</BlueC> and <GreenC>{b} green</GreenC>, {a + b} things in all. Blue is <Ok>{`${a}/${a + b}`}</Ok> of them.</>, pic: <Groups a={a} b={b} /> }] };
    }
    case 'unitRate': {
      const m = r.int(2, lv < 3 ? 5 : 9), n = r.int(2, 6), items = r.pick(['notebooks', 'apples', 'tickets', 'pencils'] as const);
      return { kind, ask: <><BlueC>{n} {items}</BlueC> cost <GreenC>${m * n}</GreenC>. <Hl>How much does 1 cost?</Hl></>,
        pic: <RTable a={n} b={m * n} ks={[1]} />,
        ans: { t: 'num', v: m }, answer: `$${m * n} ÷ ${n} = $${m} for 1`,
        steps: [{ text: <>The unit rate: the price of <b>one</b>. Divide both by {n}: {n} ÷ {n} = 1, and ${m * n} ÷ {n} = <Ok>${m}</Ok>.</>, pic: <DLine a={1} b={m} n={n} w={300} /> }] };
    }
    case 'speed': {
      const m = r.int(3, lv < 3 ? 12 : 60), n = r.int(2, 6), [who, what, unit] = r.pick([['A bike goes', 'miles', 'hour'], ['A pump fills', 'gallons', 'minute'], ['A printer makes', 'pages', 'minute'], ['A hiker walks', 'miles', 'day']] as const);
      return { kind, ask: <>{who} <BlueC>{m * n} {what}</BlueC> in <GreenC>{n} {unit}s</GreenC>, always as fast. <Hl>How many {what} is that in 1 {unit}?</Hl></>,
        pic: <DLine a={m} b={1} n={n} w={320} />, ans: { t: 'num', v: m }, answer: `${m * n} ÷ ${n} = ${m} ${what} in 1 ${unit}`,
        steps: [{ text: <>We want <b>one</b> {unit}. So divide both by {n}: {m * n} ÷ {n} = <Ok>{m}</Ok>, and {n} ÷ {n} = 1.</>, pic: <DLine a={m} b={1} n={n} w={320} /> }] };
    }
    case 'many': {
      const m = r.int(2, 9), n = r.int(2, 6), k = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== n)), items = r.pick(['notebooks', 'apples', 'tickets', 'pencils'] as const);
      return { kind, ask: <><BlueC>{n} {items}</BlueC> cost <GreenC>${m * n}</GreenC>. <Hl>How much do {k} cost?</Hl></>,
        pic: <RTable a={n} b={m * n} ks={[1]} />, ans: { t: 'num', v: m * k }, answer: `$${m * n} ÷ ${n} = $${m}; ${k} × $${m} = $${m * k}`,
        steps: [
          { text: <>First the price of <b>one</b>: ${m * n} ÷ {n} = <KC>${m}</KC>.</>, pic: <DLine a={1} b={m} n={n} w={300} /> },
          { text: <>Then {k} of them: {k} × <KC>${m}</KC> = <Ok>${m * k}</Ok>.</>, pic: <DLine a={1} b={m} n={Math.max(n, k)} w={320} /> },
        ], answerStep: 1 };
    }
    case 'better': {
      const a = r.int(2, 8), b = a + r.pick([1, 2, 3]), n = r.int(3, 6), k = r.pick([2, 3, 4, 5].filter(x => x !== n)), flip = r.int(0, 1) === 1, items = r.pick(['pens', 'muffins', 'balls', 'tickets'] as const);
      const A = `${n} for $${(flip ? b : a) * n}`, B = `${k} for $${(flip ? a : b) * k}`, v = flip ? B : A;
      return { kind, ask: <>One store sells {items} at <BlueC>{A}</BlueC>, another one at <GreenC>{B}</GreenC>. <Hl>Where is one of them cheaper?</Hl></>,
        pic: <RaRow><span className="flex gap-3 text-[1.35rem] font-extrabold"><BlueC>{A}</BlueC><span className="text-zinc-500">or</span><GreenC>{B}</GreenC></span></RaRow>, ans: { t: 'choice', v, opts: [A, B, 'The same'] }, answer: `${v}: $${a} each`,
        steps: [{ text: <>Find the price of <b>one</b> in both. ${(flip ? b : a) * n} ÷ {n} = ${flip ? b : a}, and ${(flip ? a : b) * k} ÷ {k} = ${flip ? a : b}. So it is cheaper at <Ok>{v}</Ok>.</>, pic: <RaRow><span className="flex gap-3 text-[1.35rem] font-extrabold"><BlueC>${flip ? b : a} each</BlueC><span className="text-zinc-500">or</span><GreenC>${flip ? a : b} each</GreenC></span></RaRow> }] };
    }
    case 'total': {
      const [a, b] = pair(r, 5), k = r.int(2, lv < 3 ? 4 : 8), N = (a + b) * k;
      return { kind, ask: <>Blue to green is <Ra a={a} b={b} />. There are <b>{N}</b> things in all. <Hl>How many are blue?</Hl></>,
        pic: <Groups a={a} b={b} />,
        ans: { t: 'num', v: a * k }, answer: `${N} ÷ ${a + b} = ${k} groups; ${k} × ${a} = ${a * k} blue`,
        steps: [
          { text: <>One group has {a} + {b} = {a + b} things. {N} things make {N} ÷ {a + b} = <KC>{k}</KC> groups.</>, pic: <Groups a={a} b={b} n={Math.min(k, 3)} /> },
          { text: <>Each group has {a} blue: {k} × {a} = <Ok>{a * k}</Ok> blue.</>, pic: <RaRow><Ra a={a * k} b={b * k} big /></RaRow> },
        ], answerStep: 1 };
    }
  }
}

export const RA_LEVELS: { id: string; label: string; color: string; kinds: RaKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['read', 'table', 'scaleMiss'], lv: 0, what: 'read a ratio, ratio tables, × 2 or × 3' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['read', 'table', 'scaleMiss', 'equalQ', 'part'], lv: 1, what: 'equal ratios, part of the whole' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['simplify', 'unitRate', 'part', 'equalQ', 'table'], lv: 2, what: 'the simplest form, the unit rate' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['total', 'unitRate', 'simplify', 'scaleMiss'], lv: 3, what: 'sharing a total, rates, both ways' },
];
