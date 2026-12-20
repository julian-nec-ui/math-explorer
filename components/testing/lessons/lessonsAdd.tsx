"use client";

import { type LessonDef, carryRow, fmtS, g, neg, pad, rnd, sumNoCarry } from './lessonExamples';
import { countWords } from './lessonCount';
// ("1 ten", "3 tens")
const pl = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
import { Blocks, C, Dots, H, MINUS, MiniColumn, NumberLine, PlaceNum, T, TENTHS, U } from '../pics/lessonPics';
export const LESSONS: LessonDef[] = [
  { id: 'a1', part: 'basic', title: 'Ones and tens', sub: 'What each digit is worth', pages: () => {
    const t = rnd(2, 8), u = rnd(1, 9), n = t * 10 + u;
    const m = rnd(1, 3) * 100 + rnd(1, 4) * 10 + rnd(1, 6);
    const [ca, cb] = sumNoCarry(2);
    return [
      { text: <>Every number is made of <b>digits</b>. Look at <b>{n}</b>: it has two digits, <b>{t}</b> and <b>{u}</b>.</>, pic: <PlaceNum n={String(n)} names={false} /> },
      { text: <>The digit on the <b>right</b> counts the <U>ones</U>: the single cubes. Here {u === 1 ? 'is' : 'are'} <U>{u}</U> {u === 1 ? 'one' : 'ones'}. Let&apos;s count: {countWords(u)}</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(n)} hi={[0]} /><Blocks t={0} u={u} cUnits={0} /></div> },
      { text: <>The digit on its <b>left</b> counts the <T>tens</T>. One ten is <b>10 ones</b> put together. Let&apos;s count: {countWords(10)} Here there are <T>{t}</T> tens. Let&apos;s count: {countWords(t)}</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(n)} hi={[1]} /><Blocks t={t} u={0} cTen={0} cTens={1} /></div> },
      { text: <><b>{n}</b> is <T>{t} tens</T> and <U>{pl(u, 'one')}</U>: {t * 10} + {u} = {n}.</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(n)} /><Blocks t={t} u={u} /></div> },
      { text: <>With three digits, the <H>hundreds</H> come next, on the left: <b>10 tens</b> make <b>1 hundred</b>. <b>{m}</b> is <H>{pl(Math.floor(m / 100), 'hundred')}</H>, <T>{pl(Math.floor(m / 10) % 10, 'ten')}</T> and <U>{pl(m % 10, 'one')}</U>. Let&apos;s count the hundreds: {countWords(Math.floor(m / 100))} Let&apos;s count the tens: {countWords(Math.floor(m / 10) % 10)} Let&apos;s count the ones: {countWords(m % 10)}</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(m)} /><Blocks h={Math.floor(m / 100)} t={Math.floor(m / 10) % 10} u={m % 10} cH={0} cTens={1} cUnits={2} /></div> },
      { text: <>When we add, we add <U>ones with ones</U> and <T>tens with tens</T>. That&apos;s why the numbers stand one under the other, in <b>columns</b>.</>, pic: <MiniColumn a={String(ca)} b={String(cb)} s={String(ca + cb)} /> },
    ];
  } },
  { id: 'a2', part: 'basic', title: 'Adding 1 digit', sub: 'Answers smaller than 10', examples: [{ g: g(1, false) }, { g: g(1, false) }, { g: g(1, false) }], pages: () => {
    const a = rnd(2, 6), b = rnd(1, 9 - a), s = a + b;
    return [
      { text: <><b>Adding</b> means putting things together. Here are <b>{a}</b> dots and <b>{b}</b> dots. Let&apos;s count the blue ones: {countWords(a)} Let&apos;s count the yellow ones: {countWords(b)}</>, pic: <Dots a={a} b={b} cA={0} cB={1} /> },
      { text: <>Put them together. Let&apos;s count them all: {countWords(s)} So <b>{a} + {b} = {s}</b>.</>, pic: <Dots a={a} b={b} joined cAll={0} /> },
      { text: <>In a column, the numbers stand <b>one under the other</b>, with a line under them. The answer goes <b>under the line</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} /> },
      { text: <>The answer, <b>{s}</b>, is smaller than 10: it has just <b>one digit</b>. Now let&apos;s watch some examples!</>, pic: <PlaceNum n={String(s)} /> },
    ];
  } },
  { id: 'a3', part: 'basic', title: 'Making 10 and more', sub: '1 digit, answers of 10 or more', examples: [{ g: g(1, true) }, { g: g(1, true) }, { g: g(1, true) }], pages: () => {
    const a = rnd(5, 9), b = rnd(10 - a, 9), s = a + b;
    return [
      { text: <>Sometimes the answer is <b>10 or more</b>. Look: <b>{a} + {b}</b>.</>, pic: <Dots a={a} b={b} /> },
      { text: <>Let&apos;s count them all: {countWords(s)} That&apos;s <b>{s}</b>. Ten of them make <T>one ten</T>, and <U>{s - 10}</U> {s - 10 === 1 ? 'is' : 'are'} left over.</>, pic: <div className="flex flex-col items-center gap-3"><Dots a={a} b={b} joined cAll={0} /><Blocks t={1} u={s - 10} /></div> },
      { text: <>So <b>{s}</b> has two digits: <T>1</T> in the <T>tens</T> place and <U>{s - 10}</U> in the <U>ones</U> place.</>, pic: <PlaceNum n={String(s)} /> },
      { text: <>In a column: <b>{a} + {b} = {s}</b>. The <T>1</T> of the ten goes <b>in front</b> of the ones.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} /> },
    ];
  } },
  { id: 'a4', part: 'basic', title: '2 digits, no carry', sub: 'Column by column, from the right', examples: [{ g: g(2, false) }, { g: g(2, false) }, { g: g(2, false) }], pages: () => {
    const [a, b] = sumNoCarry(2), s = a + b;
    return [
      { text: <>Now two numbers with <b>two digits</b>: <b>{a} + {b}</b>. We add them <b>column by column</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} /> },
      { text: <>Always start on the <b>right</b>, with the <U>ones</U>: {a % 10} + {b % 10} = <U>{(a % 10) + (b % 10)}</U>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(s % 10), 2)} hi={0} /> },
      { text: <>Then the <T>tens</T>: {Math.floor(a / 10)} + {Math.floor(b / 10)} = <T>{Math.floor(a / 10) + Math.floor(b / 10)}</T>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} hi={1} /> },
      { text: <>Each column made <b>less than 10</b>, so there is <b>nothing to carry</b>: {a} + {b} = <b>{s}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} /> },
    ];
  } },
  { id: 'a5', part: 'basic', title: '2 digits, with carry', sub: 'Carry 1 to the next column', examples: [{ g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }], pages: () => {
    let a = 0, b = 0;
    do { a = rnd(11, 79); b = rnd(11, 79); } while ((a % 10) + (b % 10) < 10 || Math.floor(a / 10) + Math.floor(b / 10) + 1 >= 10);
    const s = a + b, su = (a % 10) + (b % 10), wrong = (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + (su % 10);
    return [
      { text: <>Now <b>{a} + {b}</b>. Start with the <U>ones</U>: {a % 10} + {b % 10} = <b>{su}</b>. That&apos;s <b>10 or more</b>!</>, pic: <MiniColumn a={String(a)} b={String(b)} hi={0} /> },
      { text: <>Write only the <U>{su % 10}</U> under the ones, and <C>carry 1</C> ten up, over the <T>tens</T> column.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(s % 10), 2)} carry="1 " hi={0} /> },
      { text: <>Now the <T>tens</T>, with the carried <C>1</C>: {Math.floor(a / 10)} + {Math.floor(b / 10)} + 1 = <T>{Math.floor(s / 10)}</T>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} carry="1 " hi={1} /> },
      { text: <>{a} + {b} = <b>{s}</b>. <b>Never forget the carry!</b> Without it you would get {wrong}, and that is wrong.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} carry="1 " /> },
    ];
  } },
  { id: 'a6', part: 'basic', title: '3 digits', sub: 'Ones, tens and hundreds', examples: [{ g: g(3, false) }, { g: g(3, true) }, { g: g(3, true) }], pages: () => {
    let a = 0, b = 0;
    do { a = rnd(101, 899); b = rnd(101, 899); } while (a + b >= 1000 || carryRow(a, b, 3).trim() === '');
    let c = 0, d = 0;
    do { c = rnd(400, 989); d = rnd(400, 989); } while (c + d < 1000);
    return [
      { text: <>Three digits: <U>ones</U>, <T>tens</T> and <H>hundreds</H>. The same steps, just <b>one more column</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} /> },
      { text: <>A carry can happen in <b>any column</b>. It always goes <b>one column to the left</b>: {a} + {b} = <b>{a + b}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(a + b)} carry={carryRow(a, b, 3)} /> },
      { text: <>And if the <b>last</b> column makes 10 or more, its carry <b>comes down in front</b> of the answer: {c} + {d} = <b>{c + d}</b>.</>, pic: <MiniColumn a={String(c)} b={String(d)} s={String(c + d)} carry={carryRow(c, d, 3)} /> },
    ];
  } },
  { id: 'a7', part: 'basic', title: 'Big numbers', sub: 'Up to 12 digits', examples: [{ g: g(5, false) }, { g: g(7, true) }, { g: g(12, true) }], pages: () => {
    const big = String(rnd(100000, 999999));
    const a = rnd(10000, 59999), b = rnd(10000, 39999);
    return [
      { text: <>Big numbers, like <b>{big}</b>, have more places: after the <H>hundreds</H> come the <b>thousands</b>, then ten thousands, then hundred thousands… Let&apos;s count the places, from the right: {countWords(big.length)}</>, pic: <PlaceNum n={big} cPlaces={0} /> },
      { text: <>They are added the same way: <b>column by column, from the right</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} colors={false} /> },
      { text: <>Go slowly, <b>one column at a time</b>, and remember <b>every carry</b>: {a} + {b} = <b>{a + b}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(a + b)} carry={carryRow(a, b, 5)} colors={false} /> },
    ];
  } },
  { id: 'a8', part: 'advanced', title: 'Decimal numbers', sub: 'Points one under the other', examples: [{ g: g(2, false), fl: 'beginner' }, { g: g(2, true), fl: 'beginner' }, { g: g(3, true), fl: 'medium' }], pages: () => {
    const xi = rnd(1, 9), xd = rnd(1, 9);
    const a = rnd(11, 59) / 10, b100 = rnd(101, 499);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), S = (a + b100 / 100).toFixed(2);
    return [
      { text: <>A decimal number has a <b>point</b>. <b>{xi}.{xd}</b> means <U>{xi} ones</U> and <b style={{ color: TENTHS }}>{xd} tenths</b>: a tenth is one of 10 equal parts of one whole.</>, pic: <PlaceNum n={`${xi}.${xd}`} /> },
      { text: <>To add decimals, put the <b>points one under the other</b>. The point of the answer goes <b>right under them</b>.</>, pic: <MiniColumn a={`${A} `} b={B} /> },
      { text: <><b>{A}</b> has fewer decimals: write <b>0</b> in the empty place. <b>{A}0</b> is the same number as <b>{A}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} /> },
      { text: <>Then add <b>column by column</b>, from the right, as always: {A} + {B} = <b>{S}</b>. A carry can even jump <b>over the point</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={S} /> },
    ];
  } },
  { id: 'a9', part: 'advanced', title: 'Numbers with a minus', sub: 'Below zero: plus and minus signs', examples: [], signed: [{ kind: 'nb', g: g(2, false) }, { kind: 'pb', g: g(2, true) }, { kind: 'nn', g: g(2, true) }], pages: () => {
    const p = -rnd(2, 6), m = rnd(p < -4 ? 5 : 4, 8);
    const s = rnd(2, 5), t = -rnd(s + 2, 9);
    const n1 = rnd(2, 5), n2 = rnd(2, 4);
    const big = rnd(6, 9), small = rnd(2, big - 2);
    return [
      { text: <>Numbers can go <b>below zero</b>. They have a <b style={{ color: MINUS }}>minus</b> in front: <b style={{ color: MINUS }}>{neg(String(-p))}</b> is {-p} steps to the <b>left</b> of 0.</>, pic: <NumberLine at={p} /> },
      { text: <>Adding a <b style={{ color: '#4ade80' }}>positive</b> number moves to the <b>right</b>. <b>{neg(String(-p))} + {m}</b>: start at {neg(String(-p))}, go {m} steps right, and you land on <b>{fmtS(p + m)}</b>.</>, pic: <NumberLine at={p} move={m} /> },
      { text: <>Adding a <b style={{ color: MINUS }}>negative</b> number moves to the <b>left</b>. <b>{s} + ({neg(String(-t))})</b>: start at {s}, go {-t} steps left: <b>{fmtS(s + t)}</b>.</>, pic: <NumberLine at={s} move={t} /> },
      { text: <><b style={{ color: MINUS }}>Same signs</b>: add the numbers and keep the sign. <b>{neg(String(n1))} + ({neg(String(n2))})</b>: {n1} + {n2} = {n1 + n2}, so the answer is <b style={{ color: MINUS }}>{neg(String(n1 + n2))}</b>.</>, pic: <NumberLine at={-n1} move={-n2} /> },
      { text: <><b>Different signs</b>: forget the signs, take the smaller number from the bigger one, and the answer gets the sign of the number <b>farther from 0</b>. <b>{neg(String(big))} + {small}</b>: {big} − {small} = {big - small}, and {big} has the minus: <b style={{ color: MINUS }}>{neg(String(big - small))}</b>.</>, pic: <MiniColumn a={String(big)} b={String(small)} s={String(big - small)} sign="−" /> },
    ];
  } },
  { id: 'a10', part: 'advanced', title: 'Decimals with plus and minus', sub: 'Everything together', examples: [], signed: [{ kind: 'nb', g: g(2, false), fl: 'beginner' }, { kind: 'pb', g: g(2, true), fl: 'medium' }, { kind: 'nn', g: g(2, true), fl: 'beginner' }], pages: () => {
    const h = rnd(1, 4) + 0.5;
    const a = rnd(31, 79) / 10, b100 = rnd(105, 295);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), R = (a - b100 / 100).toFixed(2);
    return [
      { text: <>Decimal numbers can have a <b style={{ color: MINUS }}>minus</b> too: <b style={{ color: MINUS }}>{neg(h.toFixed(1))}</b> is {h.toFixed(1)} steps to the left of 0 — between {neg(String(Math.ceil(h)))} and {neg(String(Math.floor(h)))}.</>, pic: <NumberLine lo={-5} hi={5} step={0.5} at={-h} /> },
      { text: <>The rules don&apos;t change. <b style={{ color: MINUS }}>Same signs</b>: add, and keep the sign. <b>Different signs</b>: without the signs, subtract the smaller from the bigger, and take the sign of the number <b>farther from 0</b>.</>, pic: <NumberLine lo={-5} hi={5} step={0.5} at={-h} move={h + 1.5} /> },
      { text: <><b>{neg(A)} + {B}</b>: {A} is bigger, so we work out <b>{A} − {B}</b>. Line up the points and write <b>0</b> in the empty place.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} sign="−" /> },
      { text: <>Column by column, from the right: {A}0 − {B} = <b>{R}</b>. {A} has the minus, so the answer is <b style={{ color: MINUS }}>{neg(R)}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={R} sign="−" /> },
    ];
  } },
];
