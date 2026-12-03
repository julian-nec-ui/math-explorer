"use client";

import { type LessonDef, borrowPair, fmtS, g, neg, pad, rnd } from './lessonExamples';
import { countWords } from './lessonCount';
import { AwayDots, H, MINUS, MiniColumn, NumberLine, T, U } from './lessonPics';
export const SUB_LESSONS: LessonDef[] = [
  { id: 's1', part: 'basic', op: 'sub', title: 'Taking away', sub: 'Taking away, 1 digit', examples: [{ g: g(1, false) }, { g: g(1, false) }, { g: g(1, false) }], pages: () => {
    const a = rnd(6, 9), b = rnd(2, a - 2), r = a - b;
    return [
      { text: <><b>Subtracting</b> means <b>taking away</b>. Here are <b>{a}</b> dots. Let&apos;s count: {countWords(a)}</>, pic: <AwayDots a={a} b={0} cAll={0} /> },
      { text: <>Take <b>{b}</b> of them away. How many are left? Let&apos;s count: {countWords(r)} So <b>{a} − {b} = {r}</b>.</>, pic: <AwayDots a={a} b={b} left cLeft={0} /> },
      { text: <>In a column, the <b>bigger</b> number goes <b>on top</b>, the one we take away under it, and the answer under the line.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="−" /> },
      { text: <>The <b>minus</b> sign means take away. Now let&apos;s watch some examples!</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="−" colors={false} /> },
    ];
  } },
  { id: 's2', part: 'basic', op: 'sub', title: '2 digits, no borrowing', sub: 'Column by column, from the right', examples: [{ g: g(2, false) }, { g: g(2, false) }, { g: g(2, false) }], pages: () => {
    let a = 0, b = 0; do { a = rnd(35, 98); b = rnd(11, a - 11); } while ((a % 10) < (b % 10));
    const r = a - b;
    return [
      { text: <>Now <b>{a} − {b}</b>. Two digits: we subtract <b>column by column</b>, starting on the right.</>, pic: <MiniColumn a={String(a)} b={String(b)} sign="−" /> },
      { text: <>First the <U>units</U>: {a % 10} − {b % 10} = <U>{(a % 10) - (b % 10)}</U>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(r % 10), 2)} hi={0} sign="−" /> },
      { text: <>Then the <T>tens</T>: {Math.floor(a / 10)} − {Math.floor(b / 10)} = <T>{Math.floor(a / 10) - Math.floor(b / 10)}</T>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r).padStart(2, ' ')} hi={1} sign="−" /> },
      { text: <>Every top digit was <b>bigger</b> than the one under it, so <b>no borrowing</b>: {a} − {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="−" /> },
    ];
  } },
  { id: 's3', part: 'basic', op: 'sub', title: '2 digits, with borrowing', sub: 'Borrow 1 from the next column', examples: [{ g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }], pages: () => {
    const [a, b] = borrowPair(), r = a - b, at = Math.floor(a / 10), au = a % 10;
    const wrong = (at - Math.floor(b / 10)) * 10 + Math.abs(au - (b % 10));
    return [
      { text: <>Now <b>{a} − {b}</b>. The <U>units</U>: {au} − {b % 10}? <b>{au}</b> is <b>smaller</b> than {b % 10}: we can&apos;t take it away!</>, pic: <MiniColumn a={String(a)} b={String(b)} hi={0} sign="−" /> },
      { text: <>So we <b style={{ color: '#ff6b6b' }}>borrow</b> 1 ten from the <T>tens</T>: the {at} tens become <b style={{ color: '#ff6b6b' }}>{at - 1}</b>, and the {au} units become <b style={{ color: '#ff6b6b' }}>{au + 10}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} fix={{ 1: String(at - 1), 0: String(au + 10) }} hi={0} sign="−" /> },
      { text: <>Now it works: {au + 10} − {b % 10} = <U>{r % 10}</U>. Then the tens: {at - 1} − {Math.floor(b / 10)} = <T>{Math.floor(r / 10)}</T>. So {a} − {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} fix={{ 1: String(at - 1), 0: String(au + 10) }} sign="−" /> },
      { text: <><b>Never turn the digits round!</b> Taking {au} from {b % 10} instead would give {wrong}, and that is wrong.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} fix={{ 1: String(at - 1), 0: String(au + 10) }} sign="−" colors={false} /> },
    ];
  } },
  { id: 's4', part: 'basic', op: 'sub', title: '3 digits', sub: 'Units, tens and hundreds', examples: [{ g: g(3, false) }, { g: g(3, true) }, { g: g(3, true) }], pages: () => {
    const h = rnd(4, 9), u = rnd(0, 4), b1 = rnd(1, h - 2), b2 = rnd(1, 9), b3 = rnd(u + 1, 9);
    const a = h * 100 + u, b = b1 * 100 + b2 * 10 + b3, r = a - b;
    return [
      { text: <>Three digits: <U>units</U>, <T>tens</T> and <H>hundreds</H>. The same steps, just <b>one more column</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} sign="−" /> },
      { text: <>You can borrow in <b>any column</b>, always from the column on its <b>left</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} hi={0} sign="−" /> },
      { text: <>And if that column has a <b>0</b>? It borrows first from the next one: the {h} hundreds become <b style={{ color: '#ff6b6b' }}>{h - 1}</b>, the 0 tens become <b style={{ color: '#ff6b6b' }}>9</b>, and the units get <b style={{ color: '#ff6b6b' }}>{u + 10}</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} fix={{ 2: String(h - 1), 1: '9', 0: String(u + 10) }} sign="−" /> },
      { text: <>Then column by column, as always: {a} − {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} s={String(r).padStart(3, ' ')} fix={{ 2: String(h - 1), 1: '9', 0: String(u + 10) }} sign="−" /> },
    ];
  } },
  { id: 's5', part: 'basic', op: 'sub', title: 'Big numbers', sub: 'Up to 12 digits', examples: [{ g: g(5, false) }, { g: g(7, true) }, { g: g(12, true) }], pages: () => {
    const a = rnd(50000, 99999), b = rnd(10000, a - 10000);
    return [
      { text: <>Big numbers are subtracted the same way: <b>column by column, from the right</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} sign="−" colors={false} /> },
      { text: <>Go slowly, <b>one column at a time</b>, and borrow whenever the top digit is <b>smaller</b>: {a} − {b} = <b>{a - b}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(a - b)} sign="−" colors={false} /> },
    ];
  } },
  { id: 's6', part: 'advanced', op: 'sub', title: 'Decimal numbers', sub: 'Points one under the other', examples: [{ g: g(2, false), fl: 'beginner' }, { g: g(2, true), fl: 'beginner' }, { g: g(3, true), fl: 'medium' }], pages: () => {
    const a = rnd(51, 98) / 10, b100 = rnd(105, Math.round(a * 100) - 110);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), R = (a - b100 / 100).toFixed(2);
    return [
      { text: <>To subtract decimals, put the <b>points one under the other</b>. The point of the answer goes <b>right under them</b>.</>, pic: <MiniColumn a={`${A} `} b={B} sign="−" /> },
      { text: <><b>{A}</b> has fewer decimals: write <b>0</b> in the empty place. <b>{A}0</b> is the same number.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} sign="−" /> },
      { text: <>Then subtract <b>column by column</b>, borrowing when you need to, even <b>over the point</b>: {A} − {B} = <b>{R}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={R} sign="−" /> },
    ];
  } },
  { id: 's7', part: 'advanced', op: 'sub', title: 'Numbers with a minus', sub: 'Below zero: plus and minus signs', examples: [], subSigned: [{ kind: 'sb', g: g(2, false) }, { kind: 'nn', g: g(2, true) }, { kind: 'mn', g: g(2, false) }], pages: () => {
    const s = rnd(2, 4), t = rnd(s + 2, 8);
    const p = -rnd(2, 5), q = rnd(2, 4);
    const x = rnd(1, 4), y = rnd(2, 5);
    return [
      { text: <>Subtracting moves to the <b>left</b> on the number line. <b>{s} − {t}</b>: start at {s}, go {t} steps left, and you land <b>below zero</b>: <b style={{ color: MINUS }}>{fmtS(s - t)}</b>.</>, pic: <NumberLine at={s} move={-t} /> },
      { text: <>A trick: <b>subtracting</b> a number is the same as <b>adding its opposite</b>. {s} − {t} is the same as <b>{s} + ({neg(String(t))})</b>. Then the rules of adding work.</>, pic: <NumberLine at={s} move={-t} /> },
      { text: <><b>{fmtS(p)} − {q}</b> = <b>{fmtS(p)} + ({neg(String(q))})</b>: same signs, so add {-p} + {q} and keep the minus: <b style={{ color: MINUS }}>{fmtS(p - q)}</b>.</>, pic: <NumberLine at={p} move={-q} /> },
      { text: <>Taking away a <b>negative</b> number: the two minuses make a <b>plus</b>. <b>{x} − ({neg(String(y))})</b> = <b>{x} + {y}</b> = <b>{x + y}</b>, to the right.</>, pic: <NumberLine at={x} move={y} /> },
    ];
  } },
  { id: 's8', part: 'advanced', op: 'sub', title: 'Decimals with plus and minus', sub: 'Everything together', examples: [], subSigned: [{ kind: 'sb', g: g(2, false), fl: 'beginner' }, { kind: 'nn', g: g(2, true), fl: 'beginner' }, { kind: 'mn', g: g(2, true), fl: 'medium' }], pages: () => {
    const a = rnd(11, 39) / 10, b100 = rnd(105, 245);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), S = (a + b100 / 100).toFixed(2);
    return [
      { text: <>Decimal numbers follow the same rules. First turn the subtraction into an <b>addition of the opposite</b>: <b>{neg(A)} − {B}</b> = <b>{neg(A)} + ({neg(B)})</b>.</>, pic: <NumberLine lo={-5} hi={5} step={0.5} at={-a} move={-Math.min(b100 / 100, 5 - a)} /> },
      { text: <>Same signs: <b>add</b> {A} + {B} — points one under the other, with a <b>0</b> written in the empty place.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} /> },
      { text: <>{A}0 + {B} = {S}, and the answer keeps the minus: <b style={{ color: MINUS }}>{neg(S)}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={S} /> },
    ];
  } },
];
