"use client";

// (it. 338, Julian) the division lessons, in the spirit of the others: Basic (sharing equally, the times table backwards,
// what is left over, 2 digits : 1 digit digit by digit, a remainder inside — bring down the next digit —, with a
// remainder at the end), Advanced (bigger numbers, going on after the point). Learn → Show me (the Testing demo) →
// Try it (it. 339: tryDivFrac.tsx)
import { type ReactElement } from 'react';
import { type LessonDef, gd, rnd } from './lessonExamples';
import { countWords } from './lessonCount';
import { DIVIDE, DivLine, REM, Share, TableRow } from '../pics/lessonPics';

const D = () => <b style={{ color: DIVIDE }}>÷</b>; // (it. 914: ÷, the US sign — was ':')
const R = ({ r }: { r: number }) => <b style={{ color: REM }}>r {r}</b>;
// long division, digit by digit from the left: each step takes a number (the remainder before it with the next digit
// brought down), its digit of the answer and what is left; `decs` steps go on after the point (a 0 brought down)
type Step = { take: number; q: number; r: number; dec: boolean };
const longDiv = (a: number, b: number, decs = 0): { steps: Step[]; q: string } => {
  const steps: Step[] = [];
  let cur = 0, q = '';
  for (const ch of String(a)) { cur = cur * 10 + Number(ch); const d = Math.floor(cur / b); steps.push({ take: cur, q: d, r: cur - d * b, dec: false }); q += d; cur -= d * b; }
  q = q.replace(/^0+(?=\d)/, '');
  if (decs && cur) { q += '.'; for (let k = 0; k < decs && cur; k++) { cur *= 10; const d = Math.floor(cur / b); steps.push({ take: cur, q: d, r: cur - d * b, dec: true }); q += d; cur -= d * b; } }
  return { steps, q };
};
// the division on top, the steps so far under it (the last one lit)
function DivWork({ a, b, upto, decs = 0, rest = false, bring = false }: { a: number; b: number; upto: number; decs?: number; rest?: boolean; bring?: boolean }): ReactElement {
  const { steps } = longDiv(a, b, decs);
  const shown = steps.slice(0, upto + 1);
  const intDigits = String(a).length;
  let q = shown.filter(s => !s.dec).map(s => s.q).join('').replace(/^0+(?=\d)/, '');
  if (shown.some(s => s.dec)) q += '.' + shown.filter(s => s.dec).map(s => s.q).join('');
  const last = shown[shown.length - 1];
  return (
    <div className="flex flex-col items-center gap-2.5">
      <DivLine a={String(a)} b={String(b)} q={q} r={rest && upto >= steps.length - 1 ? last.r : undefined} hi={upto < intDigits ? [upto] : []} />
      <div className="flex flex-col items-center gap-1 text-[1.15rem] font-black">
        {shown.map((s, i) => (
          <span key={i} className={`rounded-lg px-2.5 py-0.5 transition-colors duration-500 ${i === shown.length - 1 ? 'bg-cyan-400/15 text-white' : 'text-zinc-400'}`}>
            {s.take} <span style={{ color: DIVIDE }}>÷</span> {b} = <span style={{ color: '#4ade80' }}>{s.q}</span>{s.r ? <span style={{ color: REM }}>, left {s.r}</span> : null}
          </span>
        ))}
        {bring && steps[upto + 1] && (
          <span className="animate-pop-in rounded-lg px-2.5 py-0.5 bg-amber-400/10 text-white">
            <span style={{ color: REM }}>{last.r}</span> and {steps[upto + 1].dec ? '0' : String(a)[upto + 1]} <span className="text-zinc-400">→</span> <b className="text-cyan-200">{steps[upto + 1].take}</b>
          </span>
        )}
      </div>
    </div>
  );
}
// (the steps as words: "8 : 4 = 2")
const said = (s: Step, b: number) => <>{s.take} <D /> {b} = <b>{s.q}</b></>;

export const DIV_LESSONS: LessonDef[] = [
  { id: 'd1', part: 'basic', op: 'div', title: 'Sharing equally', sub: 'What dividing means', examples: [{ g: gd(2, false, true) }, { g: gd(2, false, true) }, { g: gd(2, false, true) }], pages: () => {
    const k = rnd(2, 4), each = rnd(2, 4), n = k * each;
    return [
      { text: <>Here are <b>{n} dots</b>. Let&apos;s count them: {countWords(n)} We want to <b>share</b> them between <b>{k} friends</b>, so that everyone gets the <b>same</b>.</>, pic: <Share n={n} k={k} shared={false} cAll={0} /> },
      { text: <>Give them out <b>one by one</b>, to each friend in turn, until none are left. Every friend gets <b>{each}</b>. Let&apos;s count one friend&apos;s dots: {countWords(each)}</>, pic: <Share n={n} k={k} cEach={0} /> },
      { text: <>Sharing equally is <b>dividing</b>: <b>{n} <D /> {k} = {each}</b>. We say: {n} <b>divided by</b> {k}.</>, pic: <Share n={n} k={k} /> },
      { text: <>Dividing <b>undoes</b> multiplying: {k} <b>×</b> {each} = {n}, so {n} <D /> {k} = <b>{each}</b>. Now let&apos;s watch some examples!</>, pic: <DivLine a={String(n)} b={String(k)} q={String(each)} /> },
    ];
  } },
  { id: 'd2', part: 'basic', op: 'div', title: 'The times table backwards', sub: 'Which number times b gives a?', examples: [{ g: gd(2, false, true) }, { g: gd(2, false, true) }, { g: gd(2, false, true) }], pages: () => {
    const b = rnd(3, 9), q = rnd(3, 9), a = b * q;
    return [
      { text: <>How much is <b>{a} <D /> {b}</b>? Ask yourself: <b>{b} times what</b> gives {a}?</>, pic: <DivLine a={String(a)} b={String(b)} /> },
      { text: <>Go along the row of <b>{b}</b> in the times table until you reach {a}: {b}, {2 * b}, {3 * b}…</>, pic: <TableRow r={b} /> },
      { text: <>{b} × <b>{q}</b> = {a}. Found it! So {a} <D /> {b} = <b>{q}</b>.</>, pic: <TableRow r={b} hi={q} /> },
      { text: <>Knowing the <b>times table</b> well makes dividing easy: every division in it is a multiplication backwards.</>, pic: <DivLine a={String(a)} b={String(b)} q={String(q)} /> },
    ];
  } },
  { id: 'd3', part: 'basic', op: 'div', title: 'What is left over', sub: 'The remainder', examples: [{ g: gd(2, true, true) }, { g: gd(2, true, true) }, { g: gd(2, true, true) }], pages: () => {
    const k = rnd(3, 4), each = rnd(2, 4), r = rnd(1, k - 1), n = k * each + r;
    return [
      { text: <>Now share <b>{n} dots</b> between <b>{k} friends</b>. Everyone gets <b>{each}</b>, but some dots are <b>left over</b>. Let&apos;s count them: {countWords(r)}</>, pic: <Share n={n} k={k} cRest={0} /> },
      { text: <>The <b style={{ color: REM }}>{r}</b> left over can&apos;t be shared equally: that is the <b style={{ color: REM }}>remainder</b>. It is always <b>smaller</b> than {k}.</>, pic: <Share n={n} k={k} /> },
      { text: <>We write it after an <b style={{ color: REM }}>r</b>: <b>{n} <D /> {k} = {each} <R r={r} /></b>. Check: {k} × {each} = {k * each}, and {k * each} + {r} = {n}.</>, pic: <DivLine a={String(n)} b={String(k)} q={String(each)} r={r} /> },
    ];
  } },
  { id: 'd4', part: 'basic', op: 'div', title: '2 digits ÷ 1 digit', sub: 'Digit by digit, from the left', examples: [{ g: gd(2, false), inner: 'clean' }, { g: gd(2, false), inner: 'clean' }, { g: gd(2, false), inner: 'clean' }], pages: () => {
    const b = rnd(2, 4), qt = rnd(1, Math.floor(9 / b)), qu = rnd(1, Math.floor(9 / b)), q = qt * 10 + qu, a = q * b;
    const { steps } = longDiv(a, b);
    return [
      { text: <>Now <b>{a} <D /> {b}</b>. Dividing is the only one that starts on the <b>left</b>: the tens first.</>, pic: <DivLine a={String(a)} b={String(b)} /> },
      { text: <>The tens: {said(steps[0], b)}. Write <b>{steps[0].q}</b> in the answer.</>, pic: <DivWork a={a} b={b} upto={0} /> },
      { text: <>Then the ones: {said(steps[1], b)}. Write <b>{steps[1].q}</b> next to it.</>, pic: <DivWork a={a} b={b} upto={1} /> },
      { text: <>Nothing is left over: {a} <D /> {b} = <b>{q}</b>. Check: {q} × {b} = {a}.</>, pic: <DivLine a={String(a)} b={String(b)} q={String(q)} /> },
    ];
  } },
  { id: 'd5', part: 'basic', op: 'div', title: 'Bring down the next digit', sub: 'A remainder inside', examples: [{ g: gd(2, false), inner: 'left' }, { g: gd(2, false), inner: 'left' }, { g: gd(2, false), inner: 'left' }], pages: () => {
    let a = 0, b = 0; do { b = rnd(3, 6); a = b * rnd(12, Math.floor(99 / b)); } while (Math.floor(a / 10) % b === 0 || Math.floor(a / 10) < b);
    const { steps, q } = longDiv(a, b);
    return [
      { text: <>Now <b>{a} <D /> {b}</b>. The tens first: {said(steps[0], b)}, and <b style={{ color: REM }}>{steps[0].r}</b> is left over.</>, pic: <DivWork a={a} b={b} upto={0} /> },
      { text: <><b>Bring down</b> the next digit, {a % 10}, next to the <b style={{ color: REM }}>{steps[0].r}</b>: it makes <b>{steps[1].take}</b>.</>, pic: <DivWork a={a} b={b} upto={0} bring /> },
      { text: <>Now {said(steps[1], b)}. Write it in the answer: {a} <D /> {b} = <b>{q}</b>.</>, pic: <DivWork a={a} b={b} upto={1} /> },
      { text: <><b>Never forget</b> what was left over! It goes in front of the next digit, every time.</>, pic: <DivLine a={String(a)} b={String(b)} q={q} /> },
    ];
  } },
  { id: 'd6', part: 'basic', op: 'div', title: 'A remainder at the end', sub: '2 digits ÷ 1 digit, with remainder', examples: [{ g: gd(2, true) }, { g: gd(2, true) }, { g: gd(2, true) }], pages: () => {
    let a = 0, b = 0; do { b = rnd(3, 7); a = rnd(20, 99); } while (a % b === 0 || Math.floor(a / 10) < b);
    const { steps, q } = longDiv(a, b), r = steps[steps.length - 1].r;
    return [
      { text: <>Now <b>{a} <D /> {b}</b>, the same steps. The tens: {said(steps[0], b)}{steps[0].r ? <>, <b style={{ color: REM }}>{steps[0].r}</b> left over</> : null}.</>, pic: <DivWork a={a} b={b} upto={0} /> },
      { text: <>{steps[0].r ? <>Bring down the {a % 10}: </> : <>Then the ones: </>}{said(steps[1], b)}, and <b style={{ color: REM }}>{r}</b> is left over.</>, pic: <DivWork a={a} b={b} upto={1} /> },
      { text: <>There are no more digits to bring down, so the <b style={{ color: REM }}>{r}</b> is the remainder: {a} <D /> {b} = <b>{q}</b> <R r={r} />.</>, pic: <DivWork a={a} b={b} upto={1} rest /> },
    ];
  } },
  { id: 'd7', part: 'advanced', op: 'div', title: 'Bigger numbers', sub: '3 and 4 digits ÷ 1 digit', examples: [{ g: gd(3, false) }, { g: gd(3, true) }, { g: gd(4, false) }], pages: () => {
    let a = 0, b = 0; do { b = rnd(3, 8); a = b * rnd(Math.ceil(100 / b), 99); } while (Math.floor(a / 100) >= b || a % 10 === 0);
    const { steps, q } = longDiv(a, b), two = Math.floor(a / 10);
    return [
      { text: <>Now <b>{a} <D /> {b}</b>. The first digit, {Math.floor(a / 100)}, is <b>smaller</b> than {b}: it gives 0, so we take <b>two digits</b> together: <b>{two}</b>.</>, pic: <DivLine a={String(a)} b={String(b)} hi={[0, 1]} /> },
      { text: <>{said(steps[1], b)}{steps[1].r ? <>, <b style={{ color: REM }}>{steps[1].r}</b> left over</> : null}. Then bring down the last digit and divide again.</>, pic: <DivWork a={a} b={b} upto={1} /> },
      { text: <>{said(steps[2], b)}. So {a} <D /> {b} = <b>{q}</b>. Bigger numbers just mean <b>more steps</b>, the same each time.</>, pic: <DivWork a={a} b={b} upto={2} /> },
    ];
  } },
  { id: 'd8', part: 'advanced', op: 'div', title: 'After the point', sub: 'Going on with decimals', examples: [{ g: gd(2, true), dm: true }, { g: gd(2, true), dm: true }, { g: gd(3, true), dm: true }], pages: () => {
    const b = [2, 4, 5][rnd(0, 2)];
    let a = 0; do { a = rnd(b + 1, 9); } while (a % b === 0);
    const { steps, q } = longDiv(a, b, 3), r0 = steps[0].r;
    return [
      { text: <>{a} <D /> {b} = {steps[0].q} <R r={r0} />. But we can <b>go on</b>: put a <b>point</b> in the answer, and a <b>0</b> next to the remainder.</>, pic: <DivWork a={a} b={b} upto={0} decs={3} bring /> },
      { text: <>The {r0} becomes <b>{steps[1].take}</b>: {said(steps[1], b)}. That digit goes <b>after the point</b>.</>, pic: <DivWork a={a} b={b} upto={1} decs={3} /> },
      { text: <>{steps.length > 2 ? <>Still something left? Another 0, and divide again. </> : null}Nothing left: {a} <D /> {b} = <b>{q}</b>.</>, pic: <DivWork a={a} b={b} upto={steps.length - 1} decs={3} /> },
      { text: <>Sometimes it <b>never ends</b> (10 ÷ 3 = 3.333…). Then we stop after <b>3 digits</b> after the point.</>, pic: <DivLine a="10" b="3" q="3.333" /> },
    ];
  } },
];
