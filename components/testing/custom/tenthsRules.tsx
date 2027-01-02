// (it. 1253, Julian: Custom for grade 4) Tenths & hundredths in the workshop. Two sides: Read it, one decimal from its two digits, 0.47 (the ? on the decimal, on its tenths or on its
// hundredths), and Use it, two decimals beside each other, 0.5 or 0.45, as they are written (`pack`: a 1 in front keeps the 0 of 0.05 and the end of 0.50). The line, the fractions, putting
// them together and the cents are made for the grown-up. Its test: tenthsTest.ts
import type { ReactElement, ReactNode } from 'react';
import { rand } from '../model/choices';
import type { Asked, Rule } from './customRules';
import { Fr } from './fracRules';

const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1);
/** 145 → « 0.45 », 15 → « 0.5 » */
export const written = (n: number): string => `0.${String(n).slice(1)}`;
const pack = (v: string): number => Number(`1${v}`), worth = (n: number): number => Math.round(Number(written(n)) * 100), sign = (a: number, b: number): '<' | '=' | '>' => (worth(a) < worth(b) ? '<' : worth(a) > worth(b) ? '>' : '=');
const dec = (a: number, b: number): string => `0.${a}${b || ''}`;
const Q = <i className="cs-q">?</i>, EQ = <em>=</em>, T = ({ children }: { children: ReactNode }) => <b className="th-t">{children}</b>, H = ({ children }: { children: ReactNode }) => <b className="th-h">{children}</b>;
/** the square of a hundred, small: its columns, and the little ones of the next */
const Square = ({ a, b }: { a: number; b: number }): ReactElement => <svg viewBox="0 0 20 20" className="th-sq" aria-hidden="true"><path d={`M0 0h${a * 2}v20h${-a * 2}z`} className="t" />{b > 0 && <path d={`M${a * 2} 0h2v${b * 2}h-2z`} className="h" />}<path d="M.5.5h19v19H.5zM2 0v20M4 0v20M6 0v20M8 0v20M10 0v20M12 0v20M14 0v20M16 0v20M18 0v20" className="l" /></svg>;
const Num = ({ a, b }: { a: number; b: number }): ReactElement => <span><b>0.</b><T>{a}</T>{b > 0 && <H>{b}</H>}</span>;
const shown = ({ k = 'read', a, b, find }: Asked): ReactElement => {
  const whole = b ? a * 10 + b : a, base = b ? 100 : 10;
  return <span className={`cs-shown ${k === 'toFrac' || k === 'fromFrac' || k === 'add' ? 'is-fr' : ''}`}>{k === 'cmp' ? <><b>{written(a)}</b>{Q}<b>{written(b)}</b></>
    : k === 'digits' ? <><Num a={a} b={b} /><small>{find === 'a' ? 'tenths' : 'hundredths'}</small>{Q}</>
    : k === 'line' ? <><small>on a line</small>{EQ}{Q}<small>{dec(a, b)}</small></> : k === 'toFrac' ? <><Num a={a} b={b} />{EQ}<Fr n={Q} d={Q} /></> : k === 'fromFrac' ? <><Fr n={whole} d={base} />{EQ}{Q}</>
    : k === 'add' ? <><Fr n={a} d={10} /><em>+</em><Fr n={b} d={100} />{EQ}<Fr n={Q} d={100} /></> : k === 'money' ? <><b>${dec(a, b).padEnd(4, '0')}</b>{EQ}{Q}<b>¢</b></> : <><Square a={a} b={b} />{EQ}{Q}<small>{dec(a, b)}</small></>}</span>;
};
const SAY: Record<string, string> = { digits: 'one of its digits', line: 'on the line', toFrac: 'as a fraction', fromFrac: 'from a fraction', add: 'tenths and hundredths', money: 'cents of a dollar' };

export const tenths: Rule = {
  sign: '', signs: ['', 'or'], after: ['=', ''], key: '<>', eg: '', of: (a, b) => a * 10 + b, boxes: ['tenths', 'hundredths', 'the decimal'], named: s => (s ? ['first', 'second'] : ['tenths', 'hundredths']), third: s => (s ? 'the sign' : 'the decimal'),
  sides: ['Read it', 'Use it'], sideOf: k => (k === 'cmp' || k === 'add' || k === 'money' ? 1 : 0), ask: () => 'sum', spots: s => (s ? ['sum'] : ['sum', 'a', 'b']), spotNo: 'Here the student finds the sign.',
  box: (_to, s) => (s ? 'two' : 'one'), pre: s => (s ? '0.' : ''), pack: (v, s) => (s ? pack(v) : Number(v)), open: (n, s) => (s ? String(n).slice(1) : String(n)),
  kindOf: (_a, _b, find, _k, s) => (s ? 'cmp' : find === 'sum' ? 'read' : 'digits'), boxed: k => k === 'read' || k === 'digits' || k === 'cmp',
  total: (a, b, _d, k) => (k === 'cmp' ? sign(a, b) : dec(a, b)),
  no: (a, b, find, _d, k) => {
    if (k === 'cmp') return !worth(a) && !worth(b) ? 'Two zeros: nothing to compare.' : a === b ? 'These two are the same one.' : '';
    return !a && !b ? 'Two zeros make no decimal.' : find !== 'sum' && (!a || !b) ? 'With a 0, ask for the whole decimal.' : '';
  },
  hard: ({ a, b, k = 'read' }) => {
    if (k === 'read') return b ? { pts: a ? 2 : 1, say: a ? 'tenths and hundredths' : 'hundredths' } : { pts: 1, say: 'tenths' };
    if (k === 'digits') return { pts: 1, say: SAY.digits };
    if (k !== 'cmp') return { pts: k === 'line' ? (b ? 2 : 1) : k === 'add' ? 3 : b ? 2 : 1, say: SAY[k] ?? k };
    const long = String(a).length !== String(b).length;
    return sign(a, b) === '=' ? { pts: 2, say: 'the same number' } : long ? { pts: 3, say: 'longer is not bigger' } : { pts: Math.floor(worth(a) / 10) === Math.floor(worth(b) / 10) ? 2 : 1, say: Math.floor(worth(a) / 10) === Math.floor(worth(b) / 10) ? 'the same tenths' : 'two decimals' };
  },
  kinds: [{ id: 'tenth', say: 'Tenths', eg: '0.4', side: 0 }, { id: 'hund', say: 'Hundredths', eg: '0.47', side: 0 }, { id: 'digits', say: 'The digits', eg: 'the 7 in 0.47', side: 0 },
    { id: 'line', say: 'On the line', eg: '0 … 0.3 … 1', side: 0 }, { id: 'toFrac', say: 'To a fraction', eg: <span className="cs-feg">0.47 =<Fr n="?" d="?" /></span>, side: 0 }, { id: 'fromFrac', say: 'From a fraction', eg: <span className="cs-feg"><Fr n={47} d={100} />= ?</span>, side: 0 },
    { id: 'any', say: 'Which is bigger', eg: '0.62 or 0.35', side: 1 }, { id: 'trap', say: 'Longer, not bigger', eg: '0.5 or 0.45', side: 1 }, { id: 'same', say: 'Equal or not', eg: '0.3 or 0.30', side: 1 },
    { id: 'close', say: 'Close ones', eg: '0.46 or 0.47', side: 1 }, { id: 'add', say: 'Put together', eg: <span className="cs-feg"><Fr n={3} d={10} />+<Fr n={4} d={100} /></span>, side: 1 }, { id: 'money', say: 'Of a dollar', eg: '$0.25 = ? ¢', side: 1 }],
  one: w => {
    const a = from(1, 9), b = from(1, 9), two = (x: string, y: string): ReturnType<Rule['one']> => (rand(2) ? [pack(x), pack(y), 'sum', 'cmp'] : [pack(y), pack(x), 'sum', 'cmp']), p2 = (n: number): string => String(n).padStart(2, '0');
    if (w === 'tenth') return [a, 0, 'sum', 'read'];
    if (w === 'hund') return [from(0, 9), b, 'sum', 'read'];
    if (w === 'digits') return [a, a === b ? (b % 9) + 1 : b, rand(2) ? 'a' : 'b', w];
    if (w === 'line' || w === 'toFrac' || w === 'fromFrac') return [a, rand(3) ? b : 0, 'sum', w];
    if (w === 'add') return [a, b, 'sum', w];
    if (w === 'money') { const v = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 75, 80, 90, 95][rand(16)]; return [Math.floor(v / 10), v % 10, 'sum', w]; }
    if (w === 'trap') { const t = from(2, 9); return two(String(t), p2(from(11, t * 10 - 1))); }
    if (w === 'same') return rand(2) ? two(String(a), `${a}0`) : two(String(a), `0${a}`);
    if (w === 'close') { const v = from(11, 97); return rand(3) ? two(p2(v), p2(v + 1)) : two(p2(a * 10 + b), p2(a === b ? a * 10 : b * 10 + a)); }
    const x = from(11, 98); let y = x; while (Math.floor(y / 10) === Math.floor(x / 10)) y = from(11, 98); return two(p2(x), p2(y));
  },
  shown, look: { name: 'Squares', say: 'with squares', of: [['line', 'Hidden', 'Only the numbers. Where the square is what we read, it always shows'], ['column', 'Shown', 'A colored square beside the question, too']] },
};
