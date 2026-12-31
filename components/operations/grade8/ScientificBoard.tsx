"use client";

// (it. 1231) Scientific Notation, grade 8 (8.EE.1, 8.EE.3, 8.EE.4): powers of one base times and divided, the exponents 0 and below, big and small numbers written short,
// calculating with them. The point can be moved with a finger. The board: eqBoard.tsx; the pictures: snGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { pw } from '../../math/power';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from './boardShell';
import { EqBoard, type EqCase, type EqLook } from './eqBoard';
import { EQ_OK, EQ_X } from './eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from '../grade6/nlGeo';
import { SN_C, groups, pm2 } from '../grade6/poGeo';
import { CalcFig, CutFig, JoinFig, LadderFig, PointFig, type Calc, type CalcLook, type CutLook, type Join, type JoinLook, type LadderLook, type PointLook } from './snGeo';
import { bigStory, calcStory, cutStory, joinStory, ladderStory, smallStory, type Sci } from './snStory';

const mem = shellMem(), WHITE = '#e2e8f0', long = (b: number | string, n: number): string => Array.from({ length: n }, () => b).join(' · '), sg = (n: number): string => (n < 0 ? `−${-n}` : `${n}`);
/** 340000 or 0.00052, as its digits, where the point stands and where it goes */
export function sciOf(plain: string): Sci {
  const t = plain.replace(/,/g, ''), [a, b = ''] = t.split('.'), d = a + b, p = a.length, q = d.search(/[1-9]/) + 1, left = d.slice(0, q).replace(/^0+/, ''), right = d.slice(q).replace(/0+$/, '');
  return { plain, d, p, q, m: right ? `${left}.${right}` : left, k: p - q };
}
/** the number the digits make when the point stands after `v` of them */
const at = ({ d, p }: Sci, v: number): { m: string; k: number; good: boolean } => { const l = d.slice(0, v).replace(/^0+(?=\d)/, ''), r = d.slice(v).replace(/0+$/, ''); return { m: groups(r ? `${l}.${r}` : l), k: p - v, good: /^[1-9]$/.test(l) }; };

function joinCase(e: Join, name: string, c: string): EqCase {
  const { b, m, n } = e;
  return made(name, c, [`${pm2(b, m)} · ${pm2(b, n, '<>')}`, `${pm2(b, m)} · ${pm2(b, n, '<>')} = ^${pw(b, m + n)}^`], (s, q) => <JoinFig e={e} s={s as JoinLook} {...q} />, { story: k => joinStory(e, k),
    lines: [{ head: name, c, l: 'the same base, times' }, { id: 'a', k: 'the first', kc: LO_C, l: E(`${pm2(b, m)} = [${long(b, m)}]`) }, { id: 'b', k: 'the second', kc: HI_C, l: E(`${pm2(b, n, '<>')} = <${long(b, n)}>`) }, { id: 's', k: 'all together', kc: Z_C, l: E(`{${m} + ${n} = ${m + n}}`) }, big('so it is', pw(b, m + n)), { id: 'w', k: 'the base', kc: WHITE, l: `stays ${b}` }],
    steps: [{ s: { a: 1, b: 1, lab: 1 }, at: 0, key: 'Put them together', icon: 'move', c: EQ_X, note: `${m} of them, and ${n} of them.` }, again({ a: 1, b: 1, join: 1, all: 1 }, 1, 'We add the exponents.')] });
}
function cutCase(e: Join, name: string, c: string): EqCase {
  const { b, m, n } = e;
  return made(name, c, [`${pm2(b, m)} ÷ ${pm2(b, n, '<>')}`, `${pm2(b, m)} ÷ ${pm2(b, n, '<>')} = ^${pw(b, m - n)}^`], (s, q) => <CutFig e={e} s={s as CutLook} {...q} />, { story: k => cutStory(e, k),
    lines: [{ head: name, c, l: 'the same base, divided' }, { id: 'a', k: 'over the line', kc: LO_C, l: E(`${pm2(b, m)} = [${long(b, m)}]`) }, { id: 'b', k: 'under it', kc: HI_C, l: E(`${pm2(b, n, '<>')} = <${long(b, n)}>`) }, { id: 'c', k: 'they cancel', kc: '#fca5a5', l: `${b} ÷ ${b} = 1` }, { id: 's', k: 'left over', kc: Z_C, l: E(`{${m} − ${n} = ${m - n}}`) }, big('so it is', pw(b, m - n))],
    steps: [{ s: { top: 1, bot: 1 }, at: 0, key: 'Cancel them', icon: 'close', c: EQ_X, note: 'One above and one below make 1.' }, again({ top: 1, bot: 1, cut: 1, left: 1 }, 1, 'We subtract the exponents.')] });
}
function ladderCase(b: number, name: string, c: string): EqCase {
  const val = (e: number): string => (e >= 0 ? `${b ** e}` : `1/${b ** -e}`);
  return made(name, c, [`${pm2(b, 3)}, ${pm2(b, 2)}, ${pm2(b, 1)}, …`, `${pm2(b, 0)} = ^1^`, `${pm2(b, '−2')} = ^1/${b * b}^`], (s, q) => <LadderFig b={b} s={s as LadderLook} {...q} />, { story: k => ladderStory(b, k),
    lines: [{ head: name, c, l: 'the exponent goes on, down' }, { id: 'd', k: 'the exponent', kc: Z_C, l: '1 less each time' }, { id: 's', k: 'the number', kc: D_C, l: `divided by ${b} each time` }, { id: 'z', k: 'at zero', kc: OK_C, l: E(`${pm2(b, 0)} = ^1^`) }, big('below zero', `${pw(b, '−2')} = 1/${b * b}`), { id: 'w', k: 'the minus', kc: WHITE, l: 'makes it small, not negative' }],
    steps: [{ s: { k: 3, xv: 0 }, at: 0, key: 'What happens each step?', icon: 'eye', c: EQ_X, note: 'The exponent gets 1 less.' }, { s: { k: 3, arr: 1, xv: 0 }, at: 0, key: 'Go on to zero', icon: 'next', c: EQ_OK, note: `Divided by ${b}, every time.` }, { s: { k: 4, arr: 1, at: 0, xv: 0 }, at: 1, key: 'And below zero', icon: 'next', c: EQ_X, note: `${b} ÷ ${b} = 1.` }, again({ k: 7, arr: 1, at: -2, xv: -2 }, 2, 'Below zero they are fractions.')],
    tries: { sides: same, plate: v => [true, v > 0 ? 'a whole number' : v ? 'a fraction' : 'always 1'], look: v => ({ k: 7, arr: 1, at: v }), name: v => pw(b, v), note: v => (v < 0 ? `1 over ${b ** -v}.` : `${val(v)}.`), lo: -3, hi: 3, step: 1 } });
}
function pointCase(e: Sci, name: string, c: string): EqCase {
  const small = e.k < 0, n = Math.abs(e.k), done: EqLook = { on: 1, go: 1, cnt: 1 };
  return made(name, c, [`[${e.plain}]`, `[${e.m}] · ?`, `^${e.m} · ${pw(10, e.k)}^`], (s, q, set) => <PointFig e={e} s={s as PointLook} onPoint={set ? v => set({ ...done, v }) : undefined} {...q} />, { story: k => (small ? smallStory(e, k) : bigStory(e, k)),
    lines: [{ head: name, c, l: small ? 'very small, written short' : 'very big, written short' }, { id: 'a', k: 'the number', kc: LO_C, l: E(`[${e.plain}]`) }, { id: 'h', k: 'the point hops', kc: Z_C, l: `${n} places to the ${small ? 'right' : 'left'}` }, { id: 'm', k: 'then it is', kc: LO_C, l: E(`[${e.m}], from 1 up to 10`) }, big('so we write', `${e.m} · ${pw(10, e.k)}`), { id: 'n', k: 'we call it', kc: Z_C, l: 'scientific notation' }],
    steps: [{ s: { on: 1 }, at: 0, key: 'Let the point hop', icon: small ? 'next' : 'back', c: EQ_X, note: small ? 'Until one digit that is not 0 stands before it.' : 'Until only one digit stands before it.' }, again(done, 2, 'Move the point with your finger.')],
    free: { said: s => { const { m, k, good } = at(e, s.v ?? e.q); return E(good ? `^${m} · ${pw(10, k)}^` : k ? `[${m}] · [10]{${pw('', k)}}` : `[${m}]`); }, note: s => { const { good, k } = at(e, s.v ?? e.q); return good ? 'One digit before the point: scientific notation!' : k ? 'It is the same number, but not scientific notation yet.' : 'Here the point stood at the beginning.'; } } });
}
function calcCase(e: Calc, name: string, c: string): EqCase {
  const { a, m, b, n, op, v, k } = e, by = op === '·' ? '+' : '−', p = (x: number): string => (x < 0 ? `(${sg(x)})` : `${x}`);
  return made(name, c, [`([${a}] · [${pw(10, m)}]) ${op} (<${b}> · <${pw(10, n)}>)`, `^${v} · ${pw(10, k)}^`], (s, q) => <CalcFig e={e} s={s as CalcLook} {...q} />, { story: q => calcStory(e, q),
    lines: [{ head: name, c, l: 'with very big numbers' }, { id: 'o', k: 'another order', kc: WHITE, l: 'numbers together, powers together' }, { id: 'v', k: 'the numbers', kc: LO_C, l: E(`[${a}] ${op} <${b}> = ${v}`) }, { id: 'p', k: 'the exponents', kc: Z_C, l: E(`{${sg(m)} ${by} ${p(n)} = ${sg(k)}}`) }, big('so it is', `${v} · ${pw(10, k)}`)],
    steps: [{ s: { on: 1 }, at: 0, key: 'Change the order', icon: 'share', c: EQ_X, note: 'Two numbers, and two powers of 10.' }, { s: { on: 1, pair: 1 }, at: 0, key: 'Work them out', icon: 'next', c: EQ_OK, note: 'Numbers with numbers, powers with powers.' }, again({ on: 1, pair: 1, num: 1, pow: 1 }, 1, op === '·' ? 'We add the exponents.' : 'We subtract the exponents.')] });
}
export const BIGS = ['340,000', '52,000', '7,100,000', '93,000,000', '4,500', '680,000'], SMALLS = ['0.00052', '0.0037', '0.000081', '0.0046', '0.00029'];
export const CALCS: Calc[] = [{ a: '3', m: 4, b: '2', n: 3, op: '·', v: '6', k: 7 }, { a: '8', m: 9, b: '2', n: 4, op: '÷', v: '4', k: 5 }, { a: '4', m: 5, b: '2', n: 6, op: '·', v: '8', k: 11 }, { a: '9', m: 8, b: '3', n: 2, op: '÷', v: '3', k: 6 }, { a: '1.5', m: 3, b: '4', n: 5, op: '·', v: '6', k: 8 }];

export default function ScientificBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6529 + 3), b = g.pick([2, 3, 5, 7]);
    return [joinCase({ b, m: g.int(2, 4), n: g.int(2, 3) }, 'Times', LO_C), cutCase({ b: g.pick([2, 3, 5]), m: g.int(5, 6), n: g.int(2, 3) }, 'Divided', '#e0a182'), ladderCase(g.pick([2, 2, 3, 5]), 'Below zero', '#e3b85f'), pointCase(sciOf(g.pick(BIGS)), 'Big numbers', '#b9a3e3'), pointCase(sciOf(g.pick(SMALLS)), 'Small numbers', '#8fcfa6'), calcCase(g.pick(CALCS), 'Calculate', SN_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
