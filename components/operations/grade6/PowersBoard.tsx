"use client";

// (it. 1230) Powers, grade 6 (6.EE.1): the same number again and again, squared, cubed, tens, what comes first, which is greater. The square's corner can be moved with a
// finger. The board: grade8/eqBoard.tsx; the pictures: poGeo.tsx, the cube bxGeo.tsx (Boxes)
import { useMemo, type ReactElement } from 'react';
import { pw } from '../../math/power';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase, type EqStep } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from './NumberLineBoard';
import { FillFig, type FillLook } from './bxGeo';
import { HI_C, LO_C, Z_C } from './nlGeo';
import { DuelFig, PO_C, SquareFig, StepsFig, TensFig, TilesFig, groups, pm2, type Duel, type DuelLook, type SquareLook, type StepsLook, type TensLook, type TilesLook } from './poGeo';
import { cubeStory, duelStory, orderStory, powerStory, squareStory, tensStory, type Order } from './poStory';

const mem = shellMem(), WHITE = '#e2e8f0', long = (b: number, n: number): string => Array.from({ length: n }, () => b).join(' · ');
export const tilesOf = (b: number, n: number) => ({ b, n, made: (k: number): string => groups(b ** k) });

function powerCase({ b, n }: { b: number; n: number }, name: string, c: string): EqCase {
  const hi = b === 2 ? 6 : b === 3 ? 5 : 4, all: TilesLook = { n: 1, cnt: 1, prod: 1 };
  return made(name, c, [`[${long(b, n)}]`, pm2(b, n), `${pm2(b, n)} = ^${b ** n}^`], (s, q) => <TilesFig e={tilesOf(b, n)} s={s as TilesLook} {...q} />, { story: k => powerStory({ b, n }, k),
    lines: [{ head: name, c, l: 'the same number, again and again' }, { id: 'l', k: 'long', kc: LO_C, l: E(`[${long(b, n)}]`) }, { id: 'b', k: 'the base', kc: LO_C, l: E(`[${b}], what we multiply`) }, { id: 'e', k: 'the exponent', kc: Z_C, l: E(`{${n}}, how many times`) }, big('it makes', `${pw(b, n)} = ${groups(b ** n)}`), { id: 'w', k: 'not', kc: '#fca5a5', l: `${b} · ${n} = ${b * n}` }],
    steps: [{ s: { n: 1, xv: n }, at: 0, key: 'Write it short', icon: 'pencil', c: EQ_X, note: `The number ${b}, ${n} times.` }, { s: { n: 1, cnt: 1, xv: n }, at: 1, key: 'Work it out', icon: 'next', c: EQ_OK, note: `The small number says how many: ${n}.` }, again({ ...all, xv: n }, 2, `Times ${b}, every time.`)],
    tries: { sides: same, plate: v => [true, `${groups(b ** v)}`], look: v => ({ ...all, v }), name: v => `${v} ${v === 1 ? 'time' : 'times'}`, note: v => (v === 1 ? `Only one ${b}: it stays ${b}.` : `${v} times the number ${b}.`), lo: 1, hi, step: 1 } });
}
function squareCase(n: number, name: string, c: string): EqCase {
  const all: SquareLook = { on: 1, rows: 1, lab: 1 };
  return made(name, c, [`[${n} · ${n}]`, `${pm2(n, 2)} = ^${n * n}^`], (s, q, set) => <SquareFig n={n} most={10} s={s as SquareLook} onSize={set ? v => set({ ...all, v }) : undefined} {...q} />, { story: k => squareStory(n, k),
    lines: [{ head: name, c, l: 'the exponent is 2' }, { id: 'r', k: 'in a row', kc: LO_C, l: `${n} squares` }, { id: 't', k: 'and rows', kc: LO_C, l: `${n} of them` }, big('together', `${pw(n, 2)} = ${n} · ${n} = ${n * n}`), { id: 'n', k: 'we say', kc: Z_C, l: `${n} squared` }],
    steps: [{ s: { on: 1 }, at: 0, key: 'Build the rows', icon: 'up', c: EQ_X, note: `One row of ${n}.` }, again(all, 1, 'Move the corner with your finger.')],
    free: { said: s => E(`${pm2(s.v ?? n, 2)} = ^${(s.v ?? n) ** 2}^`), note: s => `${s.v ?? n} rows of ${s.v ?? n}.` } });
}
function cubeCase(n: number, name: string, c: string): EqCase {
  const all: FillLook = { row: 1, lay: 1, all: 1 };
  return made(name, c, [`[${n} · ${n} · ${n}]`, `${pm2(n, 3)} = ^${n ** 3}^`], (s, q) => { const v = s.v ?? n; return <FillFig key={v} e={[v, v, v]} s={s as FillLook} names={[`${v}`, `${v}`, `${v}`]} {...q} />; }, { story: k => cubeStory(n, k),
    lines: [{ head: name, c, l: 'the exponent is 3' }, { id: 'r', k: 'in a row', kc: LO_C, l: `${n} cubes` }, { id: 'l', k: 'in a layer', kc: LO_C, l: E(`[${n} · ${n}] = ${n * n}`) }, { id: 't', k: 'layers', kc: LO_C, l: `${n} of them` }, big('together', `${pw(n, 3)} = ${n} · ${n} · ${n} = ${n ** 3}`), { id: 'n', k: 'we say', kc: Z_C, l: `${n} cubed` }],
    steps: [{ s: { row: 1, xv: n }, at: 0, key: 'Make a layer', icon: 'box', c: EQ_X, note: `One row of ${n}.` }, { s: { row: 1, lay: 1, xv: n }, at: 0, key: 'Stack the layers', icon: 'up', c: EQ_OK, note: `One layer: ${n} · ${n} = ${n * n}.` }, again({ ...all, xv: n }, 1, `${n} layers of ${n * n}.`)],
    tries: { sides: same, plate: v => [true, `${v ** 3}`], look: v => ({ ...all, v }), name: v => `${v} cubed`, note: v => `${v} · ${v} · ${v} = ${v ** 3}.`, lo: 1, hi: 6, step: 1 } });
}
function tensCase(n: number, name: string, c: string): EqCase {
  return made(name, c, [`${pm2(10, n)} = ?`, `${pm2(10, n)} = ^${groups(10 ** n)}^`], (s, q) => <TensFig key={s.v ?? n} n={n} s={s as TensLook} {...q} />, { story: k => tensStory(n, k),
    lines: [{ head: name, c, l: 'the base is 10' }, { id: 't', k: 'we take 10', kc: LO_C, l: `${n} times` }, { id: 'z', k: 'each one', kc: Z_C, l: 'gives a zero' }, big('so it is', groups(10 ** n)), { id: 'r', k: 'the exponent', kc: Z_C, l: E(`{${n}}: ${n} zeros`) }],
    steps: [{ s: { n: 1, xv: n }, at: 0, key: 'Work it out', icon: 'next', c: EQ_X, note: `10, ${n} times.` }, again({ n: 1, z: 1, xv: n }, 1, `A 1, and ${n} zeros.`)],
    tries: { sides: same, plate: v => [true, groups(10 ** v)], look: v => ({ n: 1, z: 1, v }), name: v => `${v} ${v === 1 ? 'time' : 'times'}`, note: v => `A 1, and ${v} ${v === 1 ? 'zero' : 'zeros'}.`, lo: 1, hi: 6, step: 1 } });
}
/** three kinds of sums with a power in them, step by step */
export function orderOf(kind: number, a: number, b: number, c: number): Order {
  const p = (x: number): string => pw(x, 2);
  if (kind === 0) return { rows: [`${a} + ${b} · ‹${p(c)}›`, `${a} + ‹${b} · ${c * c}›`, `‹${a} + ${b * c * c}›`, `${a + b * c * c}`], said: [`The power comes first: ${c} squared is ${c * c}.`, `Then times: ${b} times ${c * c} is ${b * c * c}.`, `And plus comes last: ${a} plus ${b * c * c} is ${a + b * c * c}.`], val: a + b * c * c };
  if (kind === 1) return { rows: [`‹(${a} + ${b})›${pw('', 2)} − ${c}`, `‹${p(a + b)}› − ${c}`, `‹${(a + b) ** 2} − ${c}›`, `${(a + b) ** 2 - c}`], said: [`Parentheses come first of all: ${a} plus ${b} is ${a + b}.`, `Then the power: ${a + b} squared is ${(a + b) ** 2}.`, `And minus comes last: ${(a + b) ** 2} minus ${c} is ${(a + b) ** 2 - c}.`], val: (a + b) ** 2 - c };
  return { rows: [`${a} · ‹${p(c)}› − ${b}`, `‹${a} · ${c * c}› − ${b}`, `‹${a * c * c} − ${b}›`, `${a * c * c - b}`], said: [`The power comes first: ${c} squared is ${c * c}.`, `Then times: ${a} times ${c * c} is ${a * c * c}.`, `And minus comes last: ${a * c * c} minus ${b} is ${a * c * c - b}.`], val: a * c * c - b };
}
const plain = (r: string): string => r.replace(/[‹›]/g, '');
function orderCase(o: Order, name: string, c: string): EqCase {
  const { rows } = o, what = rows[0].startsWith('‹(') ? ['the parentheses', 'the power', 'minus'] : ['the power', 'times', rows[0].includes('+') ? 'plus' : 'minus'], keys = ['The first step', 'The next step', 'The last step'];
  return made(name, c, rows.map((r, i) => (i === 3 ? `${plain(rows[0])} = ^${plain(r)}^` : plain(r))), (s, q) => <StepsFig rows={rows} s={s as StepsLook} {...q} />, { story: k => orderStory(o, k), from: { k: 0 },
    lines: [{ head: name, c, l: 'not just from left to right' }, { id: 's0', k: `1. ${what[0]}`, kc: Z_C, l: E(plain(rows[1])) }, { id: 's1', k: `2. ${what[1]}`, kc: Z_C, l: E(plain(rows[2])) }, big(`3. ${what[2]}`, plain(rows[3])), { id: 'w', k: 'the order', kc: WHITE, l: E('( ), powers, · and ÷, + and −') }],
    steps: [...[0, 1, 2].map((i): EqStep => ({ s: { k: i, hot: i + 1 }, at: i, key: keys[i], icon: 'next', c: i === 1 ? EQ_OK : EQ_X, note: i === 0 ? `First ${what[0]}.` : i === 1 ? `Then ${what[1]}.` : `And ${what[2]} last.` })), again({ k: 3, hot: 3 }, 3, `It is ${o.val}.`)] });
}
function duelCase(d: Duel, name: string, c: string): EqCase {
  const [p, m] = d.a, [q, n] = d.b, va = p ** m, vb = q ** n, sign = va > vb ? '>' : va < vb ? '<' : '=';
  return made(name, c, [`${pm2(p, m)} ? ${pm2(q, n, '<>')}`, `${pm2(p, m)} ^${sign}^ ${pm2(q, n, '<>')}`], (s, z) => <DuelFig e={d} s={s as DuelLook} {...z} />, { story: k => duelStory(d, k),
    lines: [{ head: name, c, l: 'base and exponent change places' }, { id: 'a', k: 'the first one', kc: LO_C, l: E(`[${long(p, m)}] = ${va}`) }, { id: 'b', k: 'the second one', kc: HI_C, l: E(`<${long(q, n)}> = ${vb}`) }, big('so', `${pw(p, m)} ${sign} ${pw(q, n)}`)],
    steps: [{ s: {}, at: 0, key: 'Write them long', icon: 'list', c: EQ_X, note: 'The same two numbers. Is it the same?' }, { s: { one: 1, two: 1 }, at: 0, key: 'Work them out', icon: 'check', c: EQ_OK, note: `${m} times ${p}, and ${n} times ${q}.` }, again({ one: 1, two: 1, sum: 1, more: 1 }, 1, va === vb ? 'Both are the same.' : `${Math.max(va, vb)} is more than ${Math.min(va, vb)}.`)] });
}

export default function PowersBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6521 + 7), k = g.int(0, 2);
    return [powerCase(g.pick([{ b: 2, n: 4 }, { b: 2, n: 5 }, { b: 3, n: 4 }, { b: 5, n: 3 }, { b: 4, n: 3 }]), 'A power', LO_C), squareCase(g.int(4, 9), 'Squared', '#8fcfa6'), cubeCase(g.int(2, 4), 'Cubed', '#b9a3e3'), tensCase(g.int(3, 6), 'Tens', '#e3b85f'), orderCase(k === 0 ? orderOf(0, g.int(2, 9), g.int(2, 5), g.int(2, 5)) : k === 1 ? orderOf(1, g.int(1, 4), g.int(1, 4), g.int(1, 3)) : orderOf(2, g.int(2, 5), g.int(1, 7), g.int(2, 5)), 'What first?', '#dba9b8'), duelCase(g.pick([{ a: [2, 5], b: [5, 2] }, { a: [3, 4], b: [4, 3] }, { a: [2, 3], b: [3, 2] }, { a: [2, 6], b: [6, 2] }, { a: [3, 5], b: [5, 3] }] as Duel[]), 'Compare', PO_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
