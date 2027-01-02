// (it. 1251, Julian: Custom for grade 2, Money & Time) the workshop's words for coins and clocks. Two sides, Money and Clocks (`sides`): on Money the question is made of coins, dragged or
// tapped into a box; on Clocks of an hour and its minutes, the third box is the clock that the student reads. What neither holds (change, AM or PM, later …) is made for the grown-up
// and kept as the seed it was made from (`a`, with its level `b`) and a few words for the list (`say`). Its test: moneyTest.ts
import { useId, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { CoinShape, MoneyDefs, NAME, VALUE, type Clock, type Coin } from '../../operations/moneytime/MoneyTimeBoard';
import { nodeText } from '../TestDemo';
import { rand } from '../model/choices';
import type { Find } from '../model/additionModel';
import { mtOf, type MtKind } from '../model/mtModel';
import type { ProbQ } from '../model/probModel';
import type { Asked, Rule } from './customRules';

const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1), one = <T,>(l: readonly T[]): T => l[rand(l.length)];
const pad2 = (n: number): string => String(n).padStart(2, '0');
// ——— the coins of a question as one number: how many of each, 1 dollar 2 quarters 0 dimes 3 nickels 4 pennies → 12034 ———
const ORDER: readonly Coin[] = ['dollar', 'quarter', 'dime', 'nickel', 'penny'];
const code = (l: readonly Coin[]): number => ORDER.reduce((n, c) => n * 10 + l.filter(x => x === c).length, 0);
export const coinsOf = (n: number): Coin[] => ORDER.flatMap((c, i) => Array.from({ length: Math.floor(n / 10 ** (4 - i)) % 10 }, () => c));
const cents = (l: readonly Coin[]): number => l.reduce((s, c) => s + VALUE[c], 0);
const many = (c: Coin, lo: number, hi: number): Coin[] => Array.from({ length: from(lo, hi) }, () => c);

// ——— pictures: the board's own coins (MoneyTimeBoard.tsx), a small clock ———
const BOX: Record<Coin, [number, number]> = { dollar: [116, 58], quarter: [54, 54], nickel: [48, 48], dime: [40, 40], penny: [43, 43] };
/** a coin as on the board, alone; `big`: on a key, all of them on one scale */
const CoinPic = ({ c, big = false }: { c: Coin; big?: boolean }): ReactElement => { const [w, h] = BOX[c], [W, H] = big ? [c === 'dollar' ? w : 62, 62] : [w, h]; return <svg viewBox={`${(w - W) / 2} ${(h - H) / 2} ${W} ${H}`} className="mt-coin" data-coin={c} aria-hidden="true"><MoneyDefs /><CoinShape coin={c} x={2} y={2} /></svg>; };
const Dial = ({ h, m }: { h: number; m: number }): ReactElement => { const id = useId(), p = (d: number, r: number) => `${(12 + r * Math.sin(d * Math.PI / 180)).toFixed(1)} ${(12 - r * Math.cos(d * Math.PI / 180)).toFixed(1)}`; return <svg key={id} viewBox="0 0 24 24" className="mt-dial" aria-hidden="true"><circle cx="12" cy="12" r="10.400" /><path d={`M12 12L${p((h % 12) * 30 + m / 2, 5.2)}`} className="h" /><path d={`M12 12L${p(m * 6, 8.2)}`} className="m" /></svg>; };

// ——— a question as it stands in the list ———
const Q = <i className="cs-q">?</i>, EQ = <em>=</em>;
const groups = (a: number): [Coin, number][] => ORDER.map((c): [Coin, number] => [c, coinsOf(a).filter(x => x === c).length]).filter(([, n]) => n);
/** how wide they are, in letters */
const wide = (l: [Coin, number][]): number => l.reduce((w, [c, n]) => w + (c === 'dollar' ? 2.75 : 1.4) + (n > 1 ? 0.8 : 0) + 0.3, 0.1);
const shown = ({ k, a, b, say }: Asked): ReactElement => (
  <span className={`cs-shown ${k === 'coins' ? 'is-coins' : ''}`} style={k === 'coins' ? { '--n': wide(groups(a)).toFixed(2) } as CSSProperties : undefined}>{k === 'coins' ? <>{groups(a).map(([c, n]) => <span key={c} className="mt-few">{n > 1 && <b>{n}</b>}<CoinPic c={c} /></span>)}{EQ}{Q}</>
    : k === 'readClock' ? <><Dial h={a} m={b} />{EQ}{Q}<small>{a}:{pad2(b)}</small></> : k === 'minutes' ? <><Dial h={a} m={b} /><small>minutes</small>{EQ}{Q}</> : k === 'hourHand' ? <><Dial h={a} m={b} /><small>hour</small>{EQ}{Q}</>
    : <small className="mt-say">{say?.replace(' = ?', '\u00a0=\u00a0?')}</small>}</span>);
/** the question in a few words, out of what its maker says: « $1 − 35¢ = ? » */
const few = (k: MtKind, q: ProbQ): string => {
  const ask = nodeText(q.ask as ReactNode), left = q.answer.split(' = ')[0], c = (q.pic as ReactElement<{ c?: Clock }>).props.c, t = c ? `${c.hour}:${pad2(c.min)}` : '', c2 = q.answer.match(/\d+¢/g) ?? [];
  switch (k) {
    case 'coinValue': return `${q.answer.replace(/ is .*/, '')} = ?`;
    case 'fewest': return `${ask.match(/\d+¢/)?.[0]}, fewest coins`;
    case 'moreMoney': return `${c2[0]} or ${c2[1]}: more?`;
    case 'change': return `$1 − ${c2[1]} = ?`;
    case 'enough': return `has ${c2[0]}, costs ${c2[1]}`;
    case 'digitalHands': return `${t}, the long hand`;
    case 'sayDigital': return `say ${t}`;
    case 'ampm': return `${t}, AM or PM`;
    case 'later': return `${left.replace('1 hour and 30 minutes', '1 h 30 min').replace('minutes', 'min')} = ?`;
    default: return `${left} = ?`;
  }
};
const SAY: Record<string, string> = { coins: 'count the coins', readClock: 'read the clock', minutes: 'the minutes', hourHand: 'the hour', coinValue: 'one coin', dollarForm: 'with a $ sign', fewest: 'the fewest coins', moreMoney: 'who has more', change: 'change from $1', enough: 'is it enough', digitalHands: 'the long hand', sayDigital: 'say it', ampm: 'AM or PM', noonMid: 'noon or midnight', later: 'how much later', mil12to24: '24-hour time', mil24to12: '24-hour time' };
const HARD: Record<string, 1 | 2 | 3> = { coinValue: 1, hourHand: 1, ampm: 1, minutes: 2, dollarForm: 2, moreMoney: 2, digitalHands: 2, sayDigital: 2, noonMid: 2, fewest: 3, change: 3, enough: 3, later: 3, mil12to24: 3, mil24to12: 3 };
const coinHard = (l: readonly Coin[]): 1 | 2 | 3 => (new Set(l).size < 2 ? 1 : l.length > 6 || cents(l) > 100 ? 3 : 2);

export const money: Rule = {
  sign: ':', key: ':', eg: '3:25', of: (a, b) => a * 100 + b, most: [2, 2], boxes: ['hour', 'minutes', 'the clock'], total: (a, b) => `${a}:${pad2(b)}`, jump: v => Number(v) > 1, top: 12, wait: v => v.length === 1 && v !== '0' && v !== '5',
  no: (a, b, find) => (a < 1 || a > 12 ? 'The hour goes from 1 to 12.' : b > 55 || b % 5 ? 'The minutes go by fives: 0, 5, 10 … 55.' : find === 'a' && b ? 'Ask for the hour when the minutes are 0.' : find === 'b' && !b ? 'With 0 minutes, ask for the hour.' : ''),
  hard: ({ a, b, k = 'readClock' }) => ({ pts: k === 'coins' ? coinHard(coinsOf(a)) : k === 'readClock' ? (b % 30 ? 2 : 1) : HARD[k] ?? 1, say: SAY[k] ?? k }),
  sides: ['Money', 'Clocks'],
  coins: { all: ORDER, most: 12, code: l => code(l as Coin[]), open: coinsOf, pic: (c, big) => <CoinPic c={c as Coin} big={big} />, name: c => NAME[c as Coin][0], sum: l => { const v = cents(l as Coin[]); return v < 100 ? `${v}¢` : `$${(v / 100).toFixed(2)}`; }, kind: 'coins',
    no: l => (l.filter(c => c === 'dollar').length > 1 ? 'One dollar bill is enough here.' : l.some(c => l.filter(x => x === c).length > 9) ? 'Up to 9 of the same coin.' : l.length === 1 && l[0] === 'dollar' ? 'Add a coin to the dollar.' : '') },
  kinds: [
    { id: 'coinValue', side: 0, say: 'One coin', eg: 'a dime = ?' }, { id: 'same', side: 0, say: 'The same coins', eg: '5 dimes' }, { id: 'mix', side: 0, say: 'Mixed coins', eg: '25 + 10 + 5' },
    { id: 'dollar', side: 0, say: 'A dollar, too', eg: '$1 + coins' }, { id: 'dollarForm', side: 0, say: 'With a $ sign', eg: '125¢ = $1.25' }, { id: 'moreMoney', side: 0, say: 'Who has more', eg: '8¢ or 10¢' },
    { id: 'enough', side: 0, say: 'Is it enough', eg: 'costs 40¢' }, { id: 'change', side: 0, say: 'Change from $1', eg: '$1 − 35¢' }, { id: 'fewest', side: 0, say: 'Fewest coins', eg: '45¢' },
    { id: 'hourHand', side: 1, say: 'The hour', eg: '4 o’clock' }, { id: 'minutes', side: 1, say: 'The minutes', eg: 'by fives' }, { id: 'readClock', side: 1, say: 'Read the clock', eg: '3:25' },
    { id: 'digitalHands', side: 1, say: 'The long hand', eg: '3:25 is on 5' }, { id: 'sayDigital', side: 1, say: 'Say it', eg: '7:05, oh five' }, { id: 'ampm', side: 1, say: 'AM or PM', eg: 'lunch, noon' },
    { id: 'later', side: 1, say: 'How much later', eg: '+ 30 minutes' }, { id: 'mil12to24', side: 1, say: 'To 24 hours', eg: '4 PM = 1600' }, { id: 'mil24to12', side: 1, say: 'From 24 hours', eg: '1600 = 4 PM' }],
  one: w => {
    const coins = (l: Coin[]): [number, number, Find, string] => [code(l), 0, 'sum', 'coins'];
    if (w === 'same') { const c = one<Coin>(['dime', 'nickel', 'quarter']); return coins(c === 'quarter' ? many(c, 2, 4) : many(c, 3, 8)); }
    if (w === 'mix' || w === 'dollar' || w === 'coins') {
      let l: Coin[] = [];
      do l = [...(w === 'dollar' ? ['dollar' as Coin] : []), ...many('quarter', 0, 2), ...many('dime', 0, 3), ...many('nickel', 0, 2), ...many('penny', 0, 4)]; while (l.length < 3 || l.length > 9 || new Set(l).size < 2 || cents(l) % 100 === 0 || (w !== 'dollar' && cents(l) > 99));
      return coins(l);
    }
    const h = from(1, 12), m = from(1, 11) * 5;
    if (w === 'hourHand') return [h, 0, 'a', w];
    if (w === 'minutes') return [h, m, 'b', w];
    if (w === 'readClock') return [h, rand(4) ? m : 0, 'sum', w];
    const k = (w === 'ampm' || w === 'noonMid' ? (rand(4) ? 'ampm' : 'noonMid') : w) as MtKind, seed = from(1, 2 ** 30), lv = 2;
    return [seed, lv, 'sum', k, few(k, mtOf({ k, a: seed, b: lv }))];
  },
  kindOf: (_a, _b, find) => (find === 'sum' ? 'readClock' : find === 'a' ? 'hourHand' : 'minutes'), boxed: k => k === 'readClock' || k === 'minutes' || k === 'hourHand', shown,
  look: { name: 'Coins', say: 'coins mixed up', of: [['line', 'In order', 'The biggest coins first'], ['bare', 'Mixed up', 'The student puts them in order first']] },
};
