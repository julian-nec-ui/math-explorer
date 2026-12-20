"use client";

// (it. 337, Julian) the multiplication lessons, in the spirit of addition's and subtraction's: Basic (what multiplying
// means — equal groups, the times table, 2 digits × 1 digit without and with carry, bigger numbers × 1 digit), Advanced
// (× 2 digits: two rows and their sum; big numbers × 2 digits; decimals; numbers with a minus). Learn → Show me → Try
// it; Try it only where it can do the work (× 1 digit), Learn only where the test can't make examples yet (decimals,
// minus)
import { type ReactElement } from 'react';
import { type LessonDef, gm, pad, rnd } from './lessonExamples';
import { countWords } from './lessonCount';
import { C, Groups, H, MINUS, MiniColumn, MulColumn, T, TableRow, TIMES, U } from '../pics/lessonPics';
import { TablePic } from '../../explorer/TimesTable';

const X = () => <b style={{ color: TIMES }}>×</b>;
// the carries of a × b (b one digit), as a row over the columns: the carry out of column k written over column k + 1
const mulCarryRow = (a: number, b: number): string => {
  const s = String(a), w = s.length + 1;
  const row = Array.from({ length: w }, () => ' ');
  let c = 0;
  for (let k = 0; k < s.length - 1; k++) { c = Math.floor((Number(s[s.length - 1 - k]) * b + c) / 10); if (c) row[w - 2 - k] = String(c); }
  return row.join('');
};
// the answer as far as column k (from the right): what is written after the first k + 1 steps
const mulPartial = (a: number, b: number, k: number): string => {
  const s = String(a), r = String(a * b);
  return k >= s.length - 1 ? r : pad(r.slice(-(k + 1)), r.length);
};
// a sign rule card: two signs and the answer's sign
function SignRule({ l, r, ans, ex }: { l: '+' | '−'; r: '+' | '−'; ans: '+' | '−'; ex: string }): ReactElement {
  const c = (s: string) => (s === '−' ? MINUS : '#4ade80');
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="flex items-center gap-2 text-[2rem] font-black leading-none">
        <span className="flex items-center justify-center w-[2.6rem] h-[2.6rem] rounded-full border-2" style={{ color: c(l), borderColor: c(l) }}>{l}</span>
        <span style={{ color: TIMES }}>×</span>
        <span className="flex items-center justify-center w-[2.6rem] h-[2.6rem] rounded-full border-2" style={{ color: c(r), borderColor: c(r) }}>{r}</span>
        <span className="text-zinc-300">=</span>
        <span className="flex items-center justify-center w-[2.6rem] h-[2.6rem] rounded-full border-2 animate-pop-in" style={{ color: c(ans), borderColor: c(ans), boxShadow: `0 0 12px ${c(ans)}88` }}>{ans}</span>
      </span>
      <span className="text-[1.3rem] font-black text-white">{ex}</span>
    </div>
  );
}

export const MUL_LESSONS: LessonDef[] = [
  { id: 'm1', part: 'basic', op: 'mul', title: 'Equal groups', sub: 'What multiplying means', examples: [{ g: gm(1, false) }, { g: gm(1, false) }, { g: gm(1, false) }], pages: () => {
    const n = rnd(3, 4), k = rnd(2, 3), t = n * k;
    return [
      { text: <>Here are <b>{n} groups</b>. Let&apos;s count them: {countWords(n)} Every group has the <b>same</b> number of dots: <b>{k}</b>.</>, pic: <Groups n={n} k={k} cGroups={0} /> },
      { text: <>How many dots are there in all? Let&apos;s count them all: {countWords(t)} We can also add the groups: <b>{Array.from({ length: n }, () => k).join(' + ')} = {t}</b>.</>, pic: <Groups n={n} k={k} sum cAll={0} /> },
      { text: <>Adding the <b>same number</b> again and again is <b>multiplying</b>: <b>{n} <X /> {k} = {t}</b>. We say: {n} <b>times</b> {k}.</>, pic: <Groups n={n} k={k} total /> },
      { text: <>Turn it round: <b>{k} groups of {n}</b> give the same: <b>{k} <X /> {n} = {t}</b>. The order doesn&apos;t change the answer.</>, pic: <Groups n={k} k={n} total /> },
      { text: <>In a column, the bigger number goes on top and the <b>times</b> sign <X /> in front of the one under it. Now let&apos;s watch some examples!</>, pic: <MiniColumn a={String(Math.max(n, k))} b={String(Math.min(n, k))} s={String(t)} sign="×" colors={false} /> },
    ];
  } },
  { id: 'm2', part: 'basic', op: 'mul', title: 'The times table', sub: '1 digit × 1 digit', examples: [{ g: gm(1, false) }, { g: gm(1, true) }, { g: gm(1, true) }], pages: () => {
    const r = rnd(3, 9), m = rnd(3, 9), p = r * m;
    return [
      { text: <>The <b>times table</b> is a list of answers to learn by heart. Here is the row of <b>{r}</b>: {r} <X /> 1, {r} <X /> 2, and so on.</>, pic: <TableRow r={r} /> },
      { text: <>Every step in the row is <b>{r} more</b>: {r}, {2 * r}, {3 * r}… So {r} <X /> {m} is <b>{p}</b>.</>, pic: <TableRow r={r} hi={m} /> },
      // (it. 485, Julian) the whole times table: every row together; the answer where a column and a row meet
      { text: <>All the rows together make the <b>multiplication table</b>. Press <b>{m}</b> on top: two lines run down its column. Then <b>{r}</b> on the left: the lines meet, and there is the answer. {r} <X /> {m} = <b>{p}</b>.</>, pic: <TablePic c={m} r={r} /> },
      { text: <><b>Two</b> handy rules: a number <X /> <b>1</b> stays the same ({r} <X /> 1 = {r}), and a number <X /> <b>10</b> gets a <b>0</b> at the end ({r} <X /> 10 = {r * 10}).</>, pic: <TableRow r={r} hi={10} /> },
      { text: <>When the answer is <b>10 or more</b>, it has <b>two digits</b>: write them both. {r} <X /> {m} = <b>{p}</b>.</>, pic: <MiniColumn a={String(r)} b={String(m)} s={String(p)} sign="×" /> },
    ];
  } },
  { id: 'm3', part: 'basic', op: 'mul', title: '2 digits × 1 digit', sub: 'Digit by digit, no carry', examples: [{ g: gm(2, false) }, { g: gm(2, false) }, { g: gm(2, false) }], pages: () => {
    const b = rnd(2, 3), at = rnd(1, Math.floor(9 / b)), au = rnd(1, Math.floor(9 / b)), a = at * 10 + au, r = a * b;
    return [
      { text: <>Now <b>{a} <X /> {b}</b>. We multiply <b>every digit</b> of {a} by {b}, starting on the <b>right</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} sign="×" /> },
      { text: <>First the <U>ones</U>: {au} <X /> {b} = <U>{au * b}</U>. Write it under the ones.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(au * b), 2)} hi={0} sign="×" /> },
      { text: <>Then the <T>tens</T>: {at} <X /> {b} = <T>{at * b}</T>. Write it under the tens.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} hi={1} sign="×" /> },
      { text: <>Every answer was smaller than 10, so <b>no carry</b>: {a} <X /> {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="×" /> },
    ];
  } },
  { id: 'm4', part: 'basic', op: 'mul', title: '2 digits × 1 digit, with carry', sub: 'The carry is added to the next digit', examples: [{ g: gm(2, true) }, { g: gm(2, true) }, { g: gm(2, true) }], pages: () => {
    let a = 0, b = 0; do { b = rnd(3, 9); a = rnd(2, 9) * 10 + rnd(2, 9); } while ((a % 10) * b < 10 || a * b > 999);
    const au = a % 10, at = Math.floor(a / 10), p1 = au * b, c1 = Math.floor(p1 / 10), r = a * b;
    return [
      { text: <>Now <b>{a} <X /> {b}</b>. The <U>ones</U> first: {au} <X /> {b} = <b>{p1}</b>. That&apos;s <b>10 or more</b>!</>, pic: <MiniColumn a={String(a)} b={String(b)} hi={0} sign="×" /> },
      { text: <>Write only its <b>last digit</b>, <U>{p1 % 10}</U>, and <C>carry</C> the <C>{c1}</C> up to the tens, in the green box.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(p1 % 10), String(r).length)} carry={mulCarryRow(a, b)} hi={0} sign="×" /> },
      { text: <>Then the <T>tens</T>: {at} <X /> {b} = {at * b}, and <b>add the carry</b>: {at * b} + <C>{c1}</C> = <b>{at * b + c1}</b>. It&apos;s the last digit, so write it all: {a} <X /> {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} carry={mulCarryRow(a, b)} hi={1} sign="×" /> },
      { text: <><b>Never forget the carry!</b> Without it, {at} <X /> {b} would give {at * b} and the answer {at * b}{p1 % 10}, and that is wrong.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} carry={mulCarryRow(a, b)} sign="×" colors={false} /> },
    ];
  } },
  { id: 'm5', part: 'basic', op: 'mul', title: 'Bigger numbers × 1 digit', sub: '3 and 4 digits', examples: [{ g: gm(3, true) }, { g: gm(3, true) }, { g: gm(4, true) }], pages: () => {
    const b = rnd(3, 9), a = rnd(2, 9) * 100 + rnd(1, 9) * 10 + rnd(2, 9), r = a * b;
    return [
      { text: <>Bigger numbers, the <b>same steps</b>: <U>ones</U>, <T>tens</T>, <H>hundreds</H>, each one <X /> {b}, from the right.</>, pic: <MiniColumn a={String(a)} b={String(b)} sign="×" /> },
      { text: <>After each digit, the <C>carry</C> goes up to the next column, and is <b>added</b> to the next answer.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={mulPartial(a, b, 1)} carry={mulCarryRow(a, b)} hi={1} sign="×" /> },
      { text: <>At the last digit, write the whole answer: {a} <X /> {b} = <b>{r}</b>. Go slowly, one digit at a time!</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} carry={mulCarryRow(a, b)} sign="×" /> },
    ];
  } },
  { id: 'm6', part: 'advanced', op: 'mul', title: '2 digits × 2 digits', sub: 'Two rows, then add them', examples: [{ g: gm(2, false, 2) }, { g: gm(2, true, 2) }, { g: gm(2, true, 2) }], pages: () => {
    const a = rnd(12, 49), bu = rnd(2, 9), bt = rnd(1, 4), b = bt * 10 + bu, p1 = a * bu, p2 = a * bt * 10, r = a * b;
    return [
      { text: <>Now <b>{a} <X /> {b}</b>: {b} has <b>two digits</b>. We make <b>two rows</b>, one for each digit of {b}, then add them.</>, pic: <MulColumn a={String(a)} b={String(b)} /> },
      { text: <>Row 1: {a} <X /> the <U>ones</U> of {b}, <U>{bu}</U>: {a} <X /> {bu} = <b>{p1}</b>.</>, pic: <MulColumn a={String(a)} b={String(b)} rows={[String(p1)]} hi={0} /> },
      { text: <>Row 2: {a} <X /> the <T>tens</T>, <T>{bt}</T>. They are tens, so first we write a <b>0</b> at the end, then {a} <X /> {bt} = {a * bt}: the row is <b>{p2}</b>.</>, pic: <MulColumn a={String(a)} b={String(b)} rows={[String(p1), String(p2)]} hi={1} zero /> },
      { text: <>Now <b>add the two rows</b>: {p1} + {p2} = <b>{r}</b>. So {a} <X /> {b} = <b>{r}</b>.</>, pic: <MulColumn a={String(a)} b={String(b)} rows={[String(p1), String(p2)]} s={String(r)} /> },
    ];
  } },
  { id: 'm7', part: 'advanced', op: 'mul', title: 'Big numbers × 2 digits', sub: '3 digits × 2 digits', examples: [{ g: gm(3, false, 2) }, { g: gm(3, true, 2) }, { g: gm(3, true, 2) }], pages: () => {
    const a = rnd(112, 489), bu = rnd(2, 9), bt = rnd(1, 4), b = bt * 10 + bu, p1 = a * bu, p2 = a * bt * 10, r = a * b;
    return [
      { text: <>A bigger number, the <b>same two rows</b>: {a} <X /> <U>{bu}</U> = {p1}, then {a} <X /> <T>{bt}</T> with a <b>0</b> at the end: {p2}.</>, pic: <MulColumn a={String(a)} b={String(b)} rows={[String(p1), String(p2)]} zero /> },
      { text: <>Add the rows <b>column by column</b>, with carries as in addition: {p1} + {p2} = <b>{r}</b>.</>, pic: <MulColumn a={String(a)} b={String(b)} rows={[String(p1), String(p2)]} s={String(r)} /> },
    ];
  } },
  { id: 'm8', part: 'advanced', op: 'mul', examples: [], mulX: ['d1', 'd1c', 'd2'], title: 'Decimal numbers', sub: 'Count the digits after the point', pages: () => {
    let x = rnd(11, 29); while (x % 10 === 0) x = rnd(11, 29);
    const b = rnd(2, 4), y = x * b, a = (x / 10).toFixed(1), r = (y / 10).toFixed(1);
    const u = rnd(2, 4), v = rnd(2, 3);
    return [
      { text: <>To multiply decimals, first multiply <b>as if there were no points</b>: {a} <X /> {b} → {x} <X /> {b} = <b>{y}</b>.</>, pic: <MiniColumn a={String(x)} b={String(b)} s={String(y)} sign="×" colors={false} /> },
      { text: <>Then <b>count the digits after the point</b> in the numbers: {a} has <b>one</b>. So the answer gets <b>one</b> too: {a} <X /> {b} = <b>{r}</b>.</>, pic: <MiniColumn a={a} b={String(b)} s={r} sign="×" /> },
      { text: <>Two decimals in all? Then two in the answer: 0.{u} <X /> 0.{v} → {u} <X /> {v} = {u * v}, so 0.{u} <X /> 0.{v} = <b>{(u * v / 100).toFixed(2)}</b>.</>, pic: <span className="text-[1.6rem] font-black text-white">0.{u} <span style={{ color: TIMES }}>×</span> 0.{v} = <span style={{ color: '#4ade80' }}>{(u * v / 100).toFixed(2)}</span></span> },
    ];
  } },
  { id: 'm9', part: 'advanced', op: 'mul', examples: [], mulX: ['na', 'nn', 'nb'], title: 'Numbers with a minus', sub: 'The sign rule', pages: () => {
    const a = rnd(2, 9), b = rnd(2, 9), p = a * b;
    return [
      { text: <>Multiply the numbers <b>without their signs</b> first: {a} <X /> {b} = <b>{p}</b>. Then the sign.</>, pic: <SignRule l="+" r="+" ans="+" ex={`${a} × ${b} = ${p}`} /> },
      { text: <><b>Different signs</b> give a <b style={{ color: MINUS }}>minus</b>: −{a} <X /> {b} = <b style={{ color: MINUS }}>−{p}</b>.</>, pic: <SignRule l="−" r="+" ans="−" ex={`−${a} × ${b} = −${p}`} /> },
      { text: <><b>Same signs</b> give a <b style={{ color: '#4ade80' }}>plus</b>, even two minuses: −{a} <X /> (−{b}) = <b style={{ color: '#4ade80' }}>{p}</b>.</>, pic: <SignRule l="−" r="−" ans="+" ex={`−${a} × (−${b}) = ${p}`} /> },
    ];
  } },
];
