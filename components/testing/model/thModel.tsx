"use client";

// (it. 904, Julian: "in the spirit of what we did so far") Tenths & Hundredths' questions (grade 4, 4.NF.5–7), of every
// kind the lessons teach — for Show me, Try it and the test (probTry's ProbAsk / ProbTry / ProbTest, `make = makeTh`).
// From easy to tough: read the tenths; read the hundredths; how many tenths / hundredths in a decimal; a decimal as a
// fraction and back; the number line; tenths are hundredths too (3/10 + 4/100); comparing (0.5 or 0.45 — the trap);
// money (0.25 of a dollar)
import { type ProbQ, type Rng, freshRng } from './probModel';
import { Dec, Grid, HundC, NumLine, PlaceChart, TenthC, ThRow, ThStack } from '../pics/thPics';
import { Fr } from '../pics/efPics';
import { Ok, hlOf } from './askUi';

export type ThKind = 'readTenths' | 'readHund' | 'digits' | 'toFrac' | 'fromFrac' | 'line' | 'addFrac' | 'compare' | 'money';
// what is asked, lit as with a highlighter (in the tenths' teal)
const Hl = hlOf('bg-[#5fb3a6]/[0.2] shadow-[inset_0_-0.14em_0_rgba(95,179,166,0.8)]');
const d2 = (v: number) => (v / 100).toFixed(2);
const tw = (t: number) => `${t} ${t === 1 ? 'tenth' : 'tenths'}`;
const hw = (h: number) => `${h} ${h === 1 ? 'hundredth' : 'hundredths'}`;
// three choices, shuffled
const opts = (r: Rng, xs: string[]): string[] => r.shuffle([...new Set(xs)]);
const CMP = ['<', '=', '>'] as const;

/** two decimals (as hundredths, and as they are written) */
const cmpQ = (a: number, b: number, aS: string, bS: string, trap: boolean): ProbQ => {
  const s = a < b ? '<' : a > b ? '>' : '=';
  return { kind: 'compare', ask: <>{aS} and {bS}. <Hl>Which sign goes between them?</Hl></>,
    pic: <ThRow>{aS} <span className="text-[#7fbfcc]">?</span> {bS}</ThRow>,
    ans: { t: 'choice', v: s, opts: CMP }, answer: `${aS} = ${d2(a)}, ${bS} = ${d2(b)}: ${aS} ${s} ${bS}`,
    steps: [
      { text: <>Write both with hundredths: {aS} = <b>{d2(a)}</b> ({a} hundredths) and {bS} = <b>{d2(b)}</b> ({b} hundredths).</>, pic: <ThRow><Grid t={Math.floor(a / 10)} h={a % 10} size={110} /><Grid t={Math.floor(b / 10)} h={b % 10} size={110} /></ThRow> },
      { text: <>{a} hundredths {s === '<' ? 'is less than' : s === '>' ? 'is more than' : 'is the same as'} {b}: {aS} <Ok>{s}</Ok> {bS}.{trap ? <> More digits does not mean bigger!</> : null}</>, pic: <ThRow>{aS} {s} {bS}</ThRow> },
    ], answerStep: 1 };
};

export function makeTh(kind: ThKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'readTenths': {
      const t = r.int(1, 9), right = `0.${t}`;
      return { kind, ask: <>Each column is one tenth. <Hl>What decimal is colored?</Hl></>,
        pic: <Grid t={t} h={0} size={160} />,
        ans: { t: 'choice', v: right, opts: opts(r, [right, `0.0${t}`, `${t}.0`]) }, answer: `${tw(t)} = ${right}`,
        steps: [{ text: <>Count the whole columns: <TenthC>{tw(t)}</TenthC>. Tenths go just after the point: <Ok>{right}</Ok>.</>, pic: <ThStack><Grid t={t} h={0} size={140} /><PlaceChart t={t} h={0} /></ThStack> }] };
    }
    case 'readHund': {
      const h = r.int(1, 9), t = lv < 1 ? 0 : r.int(0, 9), right = `0.${t}${h}`;
      return { kind, ask: <>Each small square is one hundredth. <Hl>What decimal is colored?</Hl></>,
        pic: <Grid t={t} h={h} size={160} />,
        ans: { t: 'choice', v: right, opts: opts(r, [right, ...[`0.${h}${t}`, `0.${h}`, `${h}.${t}`].filter(x => x !== right).slice(0, 2)]) }, answer: `${t ? `${tw(t)} and ` : ''}${hw(h)} = ${right}`,
        steps: [{ text: <>{t ? <><TenthC>{tw(t)}</TenthC> (whole columns) and </> : <>No whole column: 0 tenths. </>}<HundC>{hw(h)}</HundC> (single squares). The hundredths take the second place after the point: <Ok>{right}</Ok>.</>, pic: <ThStack><Grid t={t} h={h} size={140} /><PlaceChart t={t} h={h} /></ThStack> }] };
    }
    case 'digits': {
      const t = r.int(1, 9), h = r.int(1, 9), askT = r.int(0, 1) === 1;
      return { kind, ask: <>Look at <Dec t={t} h={h} />. <Hl>How many {askT ? 'tenths' : 'hundredths'} does it have?</Hl></>,
        pic: <ThStack><Dec t={t} h={h} big /><PlaceChart t={t} h={h} ask={askT ? 'tenths' : 'hundredths'} /></ThStack>,
        ans: { t: 'num', v: askT ? t : h }, answer: `0.${t}${h} = ${tw(t)} and ${hw(h)}`,
        steps: [{ text: <>The first digit after the point is the tenths: <TenthC>{t}</TenthC>. The second is the hundredths: <HundC>{h}</HundC>. So {askT ? <Ok>{tw(t)}</Ok> : <Ok>{hw(h)}</Ok>}.</>, pic: <ThStack><PlaceChart t={t} h={h} /><Grid t={t} h={h} size={130} /></ThStack> }] };
    }
    case 'toFrac': {
      const tenthOnly = lv < 2 && r.int(0, 2) === 0;
      const t = r.int(1, 9), h = tenthOnly ? 0 : r.int(1, 9), v = t * 10 + h;
      return { kind, ask: <><Hl>Write <Dec t={t} h={tenthOnly ? undefined : h} /> as a fraction.</Hl></>,
        // (it. 905, Julian) Advanced / Pro: no colored square — it would show the answer; the steps still draw it
        pic: lv >= 2 ? <ThRow><Dec t={t} h={tenthOnly ? undefined : h} big /></ThRow> : <Grid t={t} h={h} size={150} />,
        ans: tenthOnly ? { t: 'frac', n: t, d: 10 } : { t: 'frac', n: v, d: 100 }, answer: tenthOnly ? `0.${t} = ${t}/10` : `0.${t}${h} = ${v}/100`,
        steps: tenthOnly
          ? [{ text: <><Dec t={t} /> is <TenthC>{tw(t)}</TenthC>: <Ok>{t}/10</Ok>.</>, pic: <ThRow><Dec t={t} big /> = <Fr n={t} d={10} big color={false} /></ThRow> }]
          : [
            { text: <><Dec t={t} h={h} /> is <TenthC>{tw(t)}</TenthC> and <HundC>{hw(h)}</HundC>. One tenth is 10 hundredths, so {tw(t)} are <HundC>{t * 10} hundredths</HundC>.</>, pic: <Grid t={t} h={h} size={140} lines /> },
            { text: <>{t * 10} + {h} = {v} hundredths: <Ok>{v}/100</Ok>.</>, pic: <ThRow><Dec t={t} h={h} big /> = <Fr n={v} d={100} big color={false} /></ThRow> },
          ], answerStep: tenthOnly ? 0 : 1 };
    }
    case 'fromFrac': {
      const hundredths = lv >= 1 && r.int(0, 3) > 0;
      const t = r.int(hundredths ? 0 : 1, 9), h = hundredths ? r.int(1, 9) : 0, v = t * 10 + h;
      const right = hundredths ? d2(v) : `0.${t}`;
      const wrong = (hundredths ? [`0.${h}${t}`, t === 0 ? `0.${h}` : `${t}.${h}`, `${v}.0`] : [`0.0${t}`, `${t}.0`]).filter(x => x !== right).slice(0, 2);
      return { kind, ask: <><Hl>Write <Fr n={hundredths ? v : t} d={hundredths ? 100 : 10} color={false} /> as a decimal.</Hl></>,
        pic: lv >= 2 ? <ThRow><Fr n={hundredths ? v : t} d={hundredths ? 100 : 10} big color={false} /></ThRow> : <Grid t={t} h={h} size={150} />,
        ans: { t: 'choice', v: right, opts: opts(r, [right, ...wrong]) }, answer: `${hundredths ? `${v}/100` : `${t}/10`} = ${right}`,
        steps: [{ text: hundredths
          ? <>{v} hundredths are <TenthC>{tw(t)}</TenthC> and <HundC>{hw(h)}</HundC>. Two places after the point: <Ok>{right}</Ok>{t === 0 ? <> (a 0 keeps the tenths&apos; place)</> : null}.</>
          : <>{t} tenths: one place after the point, <Ok>{right}</Ok>.</>,
        pic: <ThStack><PlaceChart t={t} h={h} /></ThStack> }] };
    }
    case 'line': {
      const v = lv < 2 ? r.int(1, 9) * 10 : r.int(1, 99);
      const right = lv < 2 ? `0.${v / 10}` : d2(v);
      const near = lv < 2 ? [`0.${Math.min(9, v / 10 + 1)}`, `0.${Math.max(1, v / 10 - 1)}`] : [d2(Math.min(99, v + 10)), d2(Math.max(1, v - 1))];
      return { kind, ask: <><Hl>What decimal does the mark show?</Hl></>,
        pic: <NumLine v={v} w={300} label={false} />,
        ans: { t: 'choice', v: right, opts: opts(r, [right, ...near]) }, answer: `the mark is at ${right}`,
        steps: [{ text: <>From 0 to 1 the line has 10 long steps (tenths) and 100 short ones (hundredths). The mark is {Math.floor(v / 10)} long steps{v % 10 ? <> and {v % 10} short ones</> : null} past 0: <Ok>{right}</Ok>.</>, pic: <NumLine v={v} w={300} /> }] };
    }
    case 'addFrac': {
      const t = r.int(1, 9), h = r.int(1, 9);
      return { kind, ask: <><Fr n={t} d={10} color={false} /> + <Fr n={h} d={100} color={false} /> = <Fr n="?" d={100} color={false} />. <Hl>What is the missing number?</Hl></>,
        pic: <ThRow><Fr n={t} d={10} big color={false} /> + <Fr n={h} d={100} big color={false} /></ThRow>,
        ans: { t: 'num', v: t * 10 + h }, answer: `${t}/10 + ${h}/100 = ${t * 10}/100 + ${h}/100 = ${t * 10 + h}/100`,
        steps: [
          { text: <>Make the tenths hundredths: <Fr n={t} d={10} color={false} /> = <Fr n={t * 10} d={100} color={false} /> (× 10 on top and bottom).</>, pic: <Grid t={t} h={0} size={130} lines /> },
          { text: <>Now add the hundredths: {t * 10} + {h} = <Ok>{t * 10 + h}</Ok>. So the sum is <Fr n={t * 10 + h} d={100} color={false} /> = {d2(t * 10 + h)}.</>, pic: <Grid t={t} h={h} size={130} lines /> },
        ], answerStep: 1 };
    }
    case 'compare': {
      // (the trap: more digits is not bigger — 0.5 against 0.45; sometimes equal: 0.3 and 0.30)
      const k = r.int(0, 4);
      let a: number, b: number, aS: string, bS: string;
      if (k === 0) { const t = r.int(1, 9); a = t * 10; b = t * 10; aS = `0.${t}`; bS = `0.${t}0`; }
      else if (k === 1) { const t = r.int(2, 9); a = t * 10; b = r.int(10, t * 10 - 1); if (b % 10 === 0) b += 1; aS = `0.${t}`; bS = d2(b); }
      else { a = r.int(1, 99); b = r.int(1, 99); if (a === b) b = a === 99 ? 98 : a + 1; aS = d2(a); bS = d2(b); }
      if (r.int(0, 1)) { [a, b] = [b, a]; [aS, bS] = [bS, aS]; }
      return cmpQ(a, b, aS, bS, k === 1);
    }
    case 'money': {
      const v = r.pick([5, 10, 25, 50, 75, 30, 45, 60, 90, 15]);
      return { kind, ask: <>A dollar is 100 cents. <Hl>How many cents is {d2(v)} of a dollar?</Hl></>,
        pic: <ThRow>${d2(v)}</ThRow>,
        ans: { t: 'num', v }, answer: `$${d2(v)} = ${v} hundredths of a dollar = ${v}¢`,
        steps: [{ text: <>One cent is one hundredth of a dollar. {d2(v)} is {v} hundredths: <Ok>{v} cents</Ok>.</>, pic: <Grid t={Math.floor(v / 10)} h={v % 10} size={140} /> }] };
    }
  }
}

/** (it. 1253) what Custom asks (../custom/tenthsRules.tsx): `a` tenths and `b` hundredths, or two decimals to compare, as they are written (« 0.5 », « 0.45 »). The maker takes the numbers in the
 *  order in which it would have drawn them. `show`: the colored square beside the question */
export function thOf({ k, a, b, find, two }: { k: string; a: number; b: number; find: string; two?: readonly [string, string] }, show: boolean, r: Rng = freshRng()): ProbQ {
  if (k === 'cmp' && two) { const [x, y] = two.map(s => Math.round(Number(s) * 100)), long = two[0].length !== two[1].length, q = cmpQ(x, y, two[0], two[1], long && (x > y) === (two[0].length < two[1].length) && x !== y); return show ? { ...q, pic: <ThStack>{q.pic}<ThRow><Grid t={Math.floor(x / 10)} h={x % 10} size={120} /><Grid t={Math.floor(y / 10)} h={y % 10} size={120} /></ThRow></ThStack> } : q; }
  const v = a * 10 + b, draw = (kind: ThKind, l: number[], lv: number): ProbQ => { let i = 0; return makeTh(kind, { int: () => l[i++] ?? 0, shuffle: x => r.shuffle(x), pick: () => v as never }, lv); };
  const square = (q: ProbQ): ProbQ => (show ? { ...q, pic: <ThStack>{q.pic}<Grid t={a} h={b} size={150} /></ThStack> } : q);
  if (k === 'line') return b ? draw('line', [v], 2) : draw('line', [a], 1);
  if (k === 'toFrac') { const q = draw('toFrac', b ? [1, a, b] : [0, a], 1); return show ? q : { ...q, pic: <ThRow><Dec t={a} h={b || undefined} big /></ThRow> }; }
  if (k === 'fromFrac') { const q = draw('fromFrac', b ? [1, a, b] : [0, a], 1); return show ? q : { ...q, pic: <ThRow><Fr n={b ? v : a} d={b ? 100 : 10} big color={false} /></ThRow> }; }
  if (k === 'add') return square(draw('addFrac', [a, b], 2));
  if (k === 'money') return square(draw('money', [], 3));
  if (k === 'digits') return square(draw('digits', [a, b, find === 'a' ? 1 : 0], 1));
  return b ? draw('readHund', [b, a], 1) : draw('readTenths', [a], 1);
}

export const TH_LEVELS: { id: string; label: string; color: string; kinds: ThKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['readTenths', 'readHund', 'digits'], lv: 0, what: 'tenths and hundredths in the square, the digits' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['readHund', 'digits', 'toFrac', 'fromFrac', 'line'], lv: 1, what: 'decimals and fractions, the number line' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['toFrac', 'fromFrac', 'line', 'addFrac', 'compare'], lv: 2, what: 'hundredths on the line, 3/10 + 4/100, comparing' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['compare', 'addFrac', 'money', 'fromFrac', 'line'], lv: 3, what: 'tricky comparing, money, everything' },
];
