"use client";

// (it. 1230) the questions of Powers (grade 6: 6.EE.1, 6.EE.2c) for Show me, Try it and the test. Beginner: write it short, base and exponent, what a power makes, squares.
// Medium: cubes, tens, which exponent, which is greater, what comes first. Advanced: parentheses, the side of a square, x², stories that double, somebody's mistake. Pro:
// fractions, longer sums, x³, tens in a sum
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { pw } from '../../math/power';
import { NlEl, nlRoom } from '../../operations/grade6/nlGeo';
import { DuelFig, SquareFig, StepsFig, TensFig, TilesFig, groups, pm2, type Duel, type DuelLook, type OnTiles, type SquareLook, type StepsLook, type TensLook, type TilesLook } from '../../operations/grade6/poGeo';
import { orderOf, tilesOf } from '../../operations/grade6/PowersBoard';
import { FillFig, type FillLook } from '../../operations/grade6/bxGeo';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Big, Sheet } from './twoModel';
import { hlOf } from './askUi';

export type PoKind = 'write' | 'parts' | 'value' | 'sq' | 'cube' | 'ten' | 'zeros' | 'expo' | 'cmp' | 'order' | 'paren' | 'side' | 'expr' | 'story' | 'frac' | 'long' | 'slip';
const Hl = hlOf('bg-[#d9b48c]/[0.17] shadow-[inset_0_-0.14em_0_rgba(217,180,140,0.8)]');
export const Tiles = ({ e, s }: { e: OnTiles; s: TilesLook }): ReactElement => <TilesFig e={e} s={s} {...nlRoom()} />;
export const Sq = ({ n, s }: { n: number; s: SquareLook }): ReactElement => <SquareFig n={n} most={Math.max(n, s.v ?? 0)} s={s} {...nlRoom()} />;
export const Tens = ({ n, s }: { n: number; s: TensLook }): ReactElement => <TensFig n={n} s={s} {...nlRoom()} />;
export const StepRows = ({ rows, s }: { rows: readonly string[]; s: StepsLook }): ReactElement => <StepsFig rows={rows} s={s} {...nlRoom()} />;
export const DuelP = ({ e, s }: { e: Duel; s: DuelLook }): ReactElement => <DuelFig e={e} s={s} {...nlRoom()} />;
export const Cube = ({ n, s }: { n: number; s: FillLook }): ReactElement => <FillFig e={[n, n, n]} s={s} names={[`${n}`, `${n}`, `${n}`]} {...nlRoom()} />;
/** what we look for, written big */
export const Put = ({ t }: { t: string }): ReactElement => <Big><span className="text-[1.7rem] whitespace-nowrap"><NlEl t={t} /></span></Big>;
const long = (b: number | string, n: number): string => Array.from({ length: n }, () => b).join(' · '), saidLong = (b: number, n: number): ReactNode => <>{Array.from({ length: n - 1 }, (_, i) => `${groups(b ** (i + 1))} times ${b} is ${groups(b ** (i + 2))}`).join(', ')}</>;
const HOT = { hot: 3 };

export function makePoQ(kind: PoKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'write': {
      const n = r.int(3, 5); let b = r.int(2, 9); if (b === n || (b === 2 && n === 4)) b = n + 1; const v = pw(b, n);
      return { kind, ask: <><Hl>How do we write {long(b, n)} as a power?</Hl></>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [pw(n, b), `${b} · ${n}`, pw(b, n + 1), pw(b + 1, n)]) }, answer: v,
        steps: [{ text: <>We multiply the number {b}, so {b} is the base. Let’s count how many times: {n}. That is the exponent, so it is <V>{v}</V>.</>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1, cnt: 1 }} />, work: [nn(`[${long(b, n)}] = ${pm2(b, n)}`, 'exponent', true)] }] };
    }
    case 'parts': {
      const n = r.int(3, 7); let b = r.int(2, 12); if (b === n) b = n + 2; const w = r.int(0, 2), v = w === 0 ? b : n;
      return { kind, ask: <>Look at this power. <Hl>{w === 0 ? 'Which number is the base?' : w === 1 ? 'Which number is the exponent?' : `How many times do we multiply the number ${b}?`}</Hl></>, pic: <Put t={pm2(b, n)} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: w === 0 ? <>The base is the big number below, the one we multiply. It is <V>{b}</V>.</> : <>The small number up beside it says how many times. It is the exponent: <V>{n}</V>.</>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1, cnt: 1 }} />, work: [nn(`${pm2(b, n)} = [${long(b, n)}]`, 'It', true)] }] };
    }
    case 'value': {
      const [b, n] = r.pick(hard ? [[2, 6], [2, 7], [3, 5], [4, 4], [5, 4], [6, 3], [7, 3]] : [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [4, 3], [5, 3], [1, 6]] as const), v = b ** n;
      return { kind, ask: <><Hl>What is {pw(b, n)}?</Hl></>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1 }} />, ans: { t: 'num', v }, answer: `${pw(b, n)} = ${groups(v)}`,
        steps: [{ text: b === 1 ? <>1 times 1 is 1, however often we do it. So it is <V>1</V>.</> : <>We take the number {b}, {n} times. {saidLong(b, n)}. So it is <V>{groups(v)}</V>.</>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1, cnt: 1, prod: 1 }} />, work: [nn(`${pm2(b, n)} = [${long(b, n)}] = ^${groups(v)}^`, 'So', true)] }] };
    }
    case 'sq': case 'side': {
      const n = r.int(3, hard ? 10 : 9), v = kind === 'sq' ? n * n : n, side = kind === 'side';
      return { kind, ask: side ? <>{n * n} little squares make one big square. <Hl>How many are there in each row?</Hl></> : <><Hl>What is {n} squared?</Hl></>, pic: side ? <Put t={`[?]{${pw('', 2)}} = ${n * n}`} /> : <Sq n={n} s={{ on: 1, lab: 1 }} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: side ? <>Which number, times itself, makes {n * n}? {n} times {n} does. So it is <V>{n}</V>.</> : <>{n} rows of {n} little squares: {n} times {n} is <V>{n * n}</V>.</>, pic: <Sq n={n} s={{ on: 1, rows: 1, lab: 1 }} />, work: [nn(`${pm2(n, 2)} = [${n} · ${n}] = ^${n * n}^`, side ? 'does' : 'is', true)] }] };
    }
    case 'cube': {
      const n = r.int(2, 5), v = n ** 3;
      return { kind, ask: <><Hl>What is {n} cubed?</Hl></>, pic: <Cube n={n} s={{ row: 1, lay: 1 }} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: <>One layer is {n} times {n}, that is {n * n}. There are {n} layers, so it is <V>{v}</V>.</>, pic: <Cube n={n} s={{ row: 1, lay: 1, all: 1 }} />, work: [nn(`[${n} · ${n}] = ${n * n}`, 'is'), nn(`${pm2(n, 3)} = ${n * n} · [${n}] = ^${v}^`, 'layers', true)] }] };
    }
    case 'ten': {
      const n = r.int(2, 6), v = groups(10 ** n);
      return { kind, ask: <><Hl>What is {pw(10, n)}?</Hl></>, pic: <Tens n={n} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [groups(10 ** (n + 1)), groups(10 ** (n - 1)), `${10 * n}`, groups(10 ** (n + 2))]) }, answer: v,
        steps: [{ text: <>Every 10 gives one more zero behind the 1. {n} of them give {n} zeros: <V>{v}</V>.</>, pic: <Tens n={n} s={{ n: 1, z: 1 }} />, work: [nn(`${pm2(10, n)} = ^${v}^`, 'zeros', true)] }] };
    }
    case 'zeros': {
      const n = r.int(2, 7), a = hard ? r.int(2, 9) : 1, v = n;
      return { kind, ask: a > 1 ? <>{groups(a * 10 ** n)} is {a} times a power of 10. <Hl>Which exponent does the 10 have?</Hl></> : <><Hl>Which power of 10 is {groups(10 ** n)}? Give the exponent.</Hl></>, pic: <Put t={`${a > 1 ? `${a} · ` : ''}[10]{${pw('', '?')}} = ${groups(a * 10 ** n)}`} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: <>Let’s count the zeros: there are {n}. So the exponent is <V>{n}</V>.</>, pic: <Tens n={n} s={{ n: 1, z: 1 }} />, work: [nn(`${groups(a * 10 ** n)} = ${a > 1 ? `${a} · ` : ''}${pm2(10, n)}`, 'exponent', true)] }] };
    }
    case 'expo': {
      const [b, n] = r.pick(hard ? [[2, 6], [2, 7], [3, 5], [4, 4], [5, 4]] : [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [4, 3], [5, 3], [6, 2], [9, 2]] as const);
      return { kind, ask: <><Hl>{b} to which power is {groups(b ** n)}?</Hl></>, pic: <Put t={`[${b}]{${pw('', '?')}} = ${groups(b ** n)}`} />, ans: { t: 'num', v: n }, answer: `${n}`,
        steps: [{ text: <>Let’s take the number {b} again and again, until we are at {groups(b ** n)}. {saidLong(b, n)}. We needed it <V>{n}</V> times.</>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1, cnt: 1, prod: 1 }} />, work: [nn(`${pm2(b, n)} = ^${groups(b ** n)}^`, 'needed', true)] }] };
    }
    case 'cmp': {
      const e = r.pick([{ a: [2, 5], b: [5, 2] }, { a: [3, 2], b: [2, 3] }, { a: [3, 4], b: [4, 3] }, { a: [2, 6], b: [6, 2] }, { a: [2, 4], b: [4, 2] }, { a: [5, 3], b: [3, 5] }, { a: [2, 5], b: [3, 3] }, { a: [10, 2], b: [3, 4] }] as Duel[]), d: Duel = r.int(0, 1) ? e : { a: e.b, b: e.a }, A = pw(...d.a), B = pw(...d.b), va = d.a[0] ** d.a[1], vb = d.b[0] ** d.b[1], v = va > vb ? A : va < vb ? B : 'the same';
      return { kind, ask: <><Hl>Which is greater, {A} or {B}?</Hl></>, pic: <DuelP e={d} s={{ one: 1, two: 1 }} />, ans: { t: 'choice', v, opts: [A, B, 'the same'] }, answer: v,
        steps: [{ text: <>Let’s work them out. The first one is {va}, and the second one is {vb}. {va === vb ? <>So they are <V>the same</V>.</> : <>So <V>{v}</V> is greater.</>}</>, pic: <DuelP e={d} s={{ one: 1, two: 1, sum: 1, more: 1 }} />, work: [nn(`${pm2(...d.a)} = ${va}`, 'first'), nn(`${pm2(...d.b, '<>')} = ${vb}`, 'second')] }] };
    }
    case 'order': case 'paren': {
      const k = kind === 'paren' ? 1 : r.pick([0, 2]), o = k === 0 ? orderOf(0, r.int(2, 9), r.int(2, 5), r.int(2, 5)) : k === 1 ? orderOf(1, r.int(1, 5), r.int(1, 4), r.int(1, 9)) : orderOf(2, r.int(2, 5), r.int(1, 7), r.int(2, 5)), rows = o.rows.map(t => t.replace(/[‹›]/g, ''));
      if (o.val < 1) return makePoQ(kind, r, lv);
      return { kind, ask: <><Hl>What is {rows[0]}?</Hl></>, pic: <StepRows rows={o.rows} s={{ k: 0 }} />, ans: { t: 'num', v: o.val }, answer: `${o.val}`,
        steps: [{ text: <>{o.said[0]} {o.said[1]} {o.said[2].replace(/ is \d+\.$/, ' is ')}<V>{o.val}</V>.</>, pic: <StepRows rows={o.rows} s={{ k: 3, ...HOT }} />, work: [nn(rows[1], k === 1 ? 'Then' : 'Then'), nn(rows[2], 'And'), nn(`^${rows[3]}^`, 'last', true)] }] };
    }
    case 'expr': {
      const n = hard && lv > 2 ? 3 : 2, x = n === 3 ? r.int(2, 4) : r.int(2, 9), a = r.int(2, 4), c = r.int(1, 9), w = n === 3 ? 0 : r.int(0, 1), p = x ** n, v = w ? a * p : p + c, t = w ? `${a}x` : 'x';
      return { kind, ask: <><Hl>What is {w ? pw(`${a}x`, n) : `${pw('x', n)} + ${c}`}, when x is {x}?</Hl></>, pic: <Put t={`${w ? `${a}` : ''}[x]{${pw('', n)}}${w ? '' : ` + ${c}`}, [x = ${x}]`} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: <>We put {x} where the x is. The power comes first: {n === 2 ? `${x} times ${x} is ${p}` : `${x} times ${x} times ${x} is ${p}`}. {w ? <>Then {a} times {p} is <V>{v}</V>.</> : <>Then {p} plus {c} is <V>{v}</V>.</>}</>, pic: <StepRows rows={[w ? pw(t, n) : `${pw('x', n)} + ${c}`, w ? `${a} · ‹${pw(x, n)}›` : `‹${pw(x, n)}› + ${c}`, w ? `‹${a} · ${p}›` : `‹${p} + ${c}›`, `${v}`]} s={{ k: 3, ...HOT }} />, work: [nn(`${pm2(x, n)} = ${p}`, 'is'), nn(w ? `${a} · ${p} = ^${v}^` : `${p} + ${c} = ^${v}^`, 'Then', true)] }] };
    }
    case 'story': {
      const w = r.int(0, 3), b = w === 0 ? 3 : 2, n = r.int(3, w === 0 ? 4 : 5), v = b ** n, who = r.pick(NAMES);
      const ask = w === 0 ? <>{who} tells a secret to 3 friends. The next day each of them tells it to 3 new ones, and so it goes on, every day. <Hl>How many new ones hear it on day {n}?</Hl></>
        : w === 1 ? <>We fold a sheet of paper in half, {n} times, one after another. <Hl>How many layers does it have then?</Hl></>
          : w === 2 ? <>A cell splits into 2 every hour. At first there is only one. <Hl>How many are there after {n} hours?</Hl></>
            : <>{who} gets 2 dollars on day 1, and every day twice as many as the day before. <Hl>How many dollars is it on day {n}?</Hl></>;
      return { kind, ask, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1 }} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: <>Every time it is {b} times as many. That happens {n} times, so it is {b} to the power of {n}: {saidLong(b, n)}. It is <V>{v}</V>.</>, pic: <Tiles e={tilesOf(b, n)} s={{ n: 1, cnt: 1, prod: 1 }} />, work: [nn(`${pm2(b, n)} = ^${v}^`, 'power', true)] }] };
    }
    case 'frac': {
      const n = r.int(2, 3), d = r.int(2, n === 3 ? 4 : 6), a = r.int(1, d - 1); if (a === 2 && d === 4) return makePoQ(kind, r, lv); const v = `${a ** n}/${d ** n}`, f = `(${a}/${d})`, one = `${a}/${d}`, W = [`${a}/${d ** n}`, `${a * n}/${d * n}`, `${a ** n}/${d}`, `${a ** n}/${d * n}`, `${a * n}/${d}`];
      return { kind, ask: <><Hl>What is {pw(f, n)}?</Hl></>, pic: <Put t={`(${`[${a}/${d}]`}){${pw('', n)}}`} />, ans: { t: 'choice', v, opts: pickOf(r, v, W.filter(t => { const [x, y] = t.split('/').map(Number); return x * d ** n !== a ** n * y; })) }, answer: v,
        steps: [{ text: <>We take the whole fraction, {n} times. On top: {Array.from({ length: n }, () => a).join(' times ')} is {a ** n}. And at the bottom: {Array.from({ length: n }, () => d).join(' times ')} is {d ** n}. So it is <V>{v}</V>.</>, pic: <Put t={`[${long(one, n)}] = ^${v}^`} />, work: [nn(`{${long(a, n)}} = ${a ** n}`, 'is'), nn(`{${long(d, n)}} = ${d ** n}`, 'bottom'), nn(`^${v}^`, 'So', true)] }] };
    }
    case 'long': {
      const w = r.int(0, 2), a = r.int(2, 5), b = r.int(2, 5), c = r.int(2, 4); let rows: string[], v: number, t: ReactNode;
      if (w === 0) { v = a * a + b * b; rows = [`‹${pw(a, 2)}› + ${pw(b, 2)}`, `${a * a} + ‹${pw(b, 2)}›`, `‹${a * a} + ${b * b}›`, `${v}`]; t = <>First the powers: {a} squared is {a * a}. Then {b} squared is {b * b}. And together they are <V>{v}</V>.</>; }
      else if (w === 1) { const q = c * b * b; v = q / c + a; rows = [`${q} ÷ ${c} + ${a}`]; const p = b * b; rows = [`${c * p} ÷ ‹${pw(b, 2)}› + ${a}`, `‹${c * p} ÷ ${p}› + ${a}`, `‹${c} + ${a}›`, `${c + a}`]; v = c + a; t = <>First the power: {b} squared is {p}. Then {c * p} divided by {p} is {c}. And {c} plus {a} is <V>{v}</V>.</>; }
      else { const h = a + b; v = 100 - h * h; if (v < 1) return makePoQ(kind, r, lv); rows = [`${pw(10, 2)} − ‹(${a} + ${b})›${pw('', 2)}`, `${pw(10, 2)} − ‹${pw(h, 2)}›`, `‹${pw(10, 2)}› − ${h * h}`, `${v}`]; t = <>First the parentheses: {a} plus {b} is {h}. Then the powers: {h} squared is {h * h}, and 10 squared is 100. And 100 minus {h * h} is <V>{v}</V>.</>; }
      const pl = rows.map(x => x.replace(/[‹›]/g, ''));
      return { kind, ask: <><Hl>What is {pl[0]}?</Hl></>, pic: <StepRows rows={rows} s={{ k: 0 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: t, pic: <StepRows rows={rows} s={{ k: 3, ...HOT }} />, work: [nn(pl[1], 'is'), nn(pl[2], 'Then'), nn(`^${v}^`, 'And', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), b = r.int(3, 6), n = r.pick([3, 4]), c = r.int(2, 5), a = r.int(2, 5), who = r.pick(NAMES), none = 'No mistake';
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [pw(b, 3), [`${pw(b, 3)} = ${b} · 3`, `${b} · 3 = ${b * 3}`], 0, <>Line 1 takes {b} times 3. But the 3 only counts how many times.</>, `${long(b, 3)} = ${b ** 3}`]
        : w === 1 ? [`${a} + ${pw(c, 2)}`, [`${a} + ${c} = ${a + c}`, `${pw(a + c, 2)} = ${(a + c) ** 2}`], 0, <>Line 1 adds first. But the power comes before plus.</>, `${a} + ${c * c} = ${a + c * c}`]
          : w === 2 ? [`${a} · ${pw(c, 2)}`, [`${a} · ${c} = ${a * c}`, `${pw(a * c, 2)} = ${(a * c) ** 2}`], 0, <>Line 1 multiplies first. But the exponent belongs only to the {c}, and the power comes first.</>, `${a} · ${c * c} = ${a * c * c}`]
            : w === 3 ? [pw(10, n), [`${pw(10, n)} = ${long(10, n)}`, `= ${groups(10 ** (n + 1))}`], 1, <>Line 2 has one zero too many. {n} tens give {n} zeros.</>, groups(10 ** n)]
              : [pw(2, n), [`${pw(2, n)} = ${long(2, n)}`, `= ${2 ** n}`], -1, <>The number 2, {n} times: that makes {2 ** n}. Every line is right.</>, `${2 ** n}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to work out {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const PO_LEVELS: { id: string; label: string; color: string; kinds: PoKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['write', 'parts', 'value', 'sq'], lv: 0, what: 'write it short, what a power makes, squares' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['cube', 'ten', 'expo', 'cmp', 'order'], lv: 1, what: 'cubes, tens, which is greater, what comes first' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['paren', 'side', 'expr', 'zeros', 'slip'], lv: 2, what: 'parentheses, x², the way back, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['story', 'frac', 'long', 'expr', 'slip'], lv: 3, what: 'doubling, fractions, long sums, find the mistake' },
];
