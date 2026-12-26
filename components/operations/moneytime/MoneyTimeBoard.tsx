"use client";

// (it. 830, Julian — mock-ups in the chat) Money & Time, grade 2. One board, three parts (its own switch on top):
// - Money: coins and a dollar bill (pennies, nickels, dimes, quarters — drawn, not photographed); Explain to Me counts
//   them from the biggest, each one's value added on, and writes the total in cents and in dollars ($1.66 = 166¢).
// - Read clock: a clock with hands; Explain to Me reads the short hand (the hour), counts the long hand by fives (the
//   minutes) and writes the time on a digital display, AM or PM from the time of day.
// - Read digital (Julian: children read digital clocks now): a digital display; Explain to Me reads the hour before the
//   dots and the minutes after them, and turns the hands of the clock to the same time.
// Colours tie the two clocks: the hour blue (the short hand), the minutes orange (the long hand). New Numbers picks
// the amount / the time from N1. Slow, every step's words in the balloon (under the answer, never over the picture)
import { remK } from '../../math/remK';
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { useAlignToBand } from '../../explorer/alignToBand';
import { barsTop } from '../../explorer/balloonPlace';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { MtSwitch } from './MtSwitches';
import { useMtMode } from './mtMode';

export const HOUR_C = '#7dd3fc';
export const MIN_C = '#fbbf6b';
export const AMPM_C = '#4ade80';
export const MONEY_C = '#e7c35a';
// (it. 831, Julian) 24-hour (military) time: its own colour, a violet
export const MIL_C = '#c4b5fd';

// ——— money ———
export type Coin = 'dollar' | 'quarter' | 'dime' | 'nickel' | 'penny';
export const VALUE: Record<Coin, number> = { dollar: 100, quarter: 25, dime: 10, nickel: 5, penny: 1 };
export const NAME: Record<Coin, [string, string]> = { dollar: ['dollar bill', 'dollar bills'], quarter: ['quarter', 'quarters'], dime: ['dime', 'dimes'], nickel: ['nickel', 'nickels'], penny: ['penny', 'pennies'] };
// (true to size, one to another: the dime is the smallest coin, the quarter the biggest)
const R: Record<Exclude<Coin, 'dollar'>, number> = { quarter: 25, nickel: 22, penny: 19.5, dime: 18 };
const BILL = { w: 112, h: 54 };
// an amount for N1: 11¢ to $1.99, whole cents
export const moneyOf = (v: number): number => 11 + ((Math.abs(Math.round(v)) * 37) % 189);
// the coins for it, biggest first (a dollar bill for the dollar)
export const coinsFor = (cents: number): Coin[] => {
  const out: Coin[] = [];
  let c = cents;
  for (const k of ['dollar', 'quarter', 'dime', 'nickel', 'penny'] as Coin[]) while (c >= VALUE[k]) { out.push(k); c -= VALUE[k]; }
  return out;
};
const pad2 = (n: number) => String(n).padStart(2, '0');
export const dollarsOf = (cents: number): string => `$${Math.floor(cents / 100)}.${pad2(cents % 100)}`;

// ——— time ———
export type Clock = { hour: number; min: number; pm: boolean };
// a time for N1: any 5 minutes of the day, AM or PM
export const timeOf = (v: number): Clock => {
  const x = Math.abs(Math.round(v));
  const m5 = x % 144, h = Math.floor(m5 / 12);
  return { hour: h === 0 ? 12 : h, min: (m5 % 12) * 5, pm: Math.floor(x / 144) % 2 === 1 };
};
const HOURS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const TENS_W: Record<number, string> = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty' };
// how a digital time is read aloud: "seven oh five", "one forty-five", "three o'clock"
export const minWords = (m: number): string => (m === 0 ? "o'clock" : m < 10 ? `oh ${HOURS[m]}` : m === 10 ? 'ten' : m === 15 ? 'fifteen' : m % 10 === 0 ? TENS_W[m / 10] : `${TENS_W[Math.floor(m / 10)]}-${HOURS[m % 10]}`);
export const timeWords = (c: Clock): string => `${HOURS[c.hour]} ${minWords(c.min)}`;
export const timeText = (c: Clock): string => `${c.hour}:${pad2(c.min)} ${c.pm ? 'PM' : 'AM'}`;
// (it. 831, Julian) 24-hour time, as "military" time is written: 4:00 PM is 1600 hours. PM adds 12 to the hour (12 PM stays
// 12, noon); AM keeps it (12 AM is 00, midnight); always four digits, the hour with a 0 in front when it is one digit
export const mil24 = (c: Clock): number => (c.pm ? (c.hour === 12 ? 12 : c.hour + 12) : c.hour === 12 ? 0 : c.hour);
export const milText = (c: Clock): string => `${pad2(mil24(c))}${pad2(c.min)}`;
const TEEN = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const upTo59 = (n: number): string => (n < 10 ? HOURS[n] : n < 20 ? TEEN[n - 10] : n % 10 === 0 ? TENS_W[n / 10] : `${TENS_W[Math.floor(n / 10)]}-${HOURS[n % 10]}`);
// how it is said: "sixteen hundred hours", "zero seven zero five hours", "thirteen forty-five hours"
export const milWords = (c: Clock): string => {
  const h = mil24(c), hw = h === 0 ? 'zero' : h < 10 ? `zero ${HOURS[h]}` : upTo59(h);
  return c.min === 0 ? `${hw} hundred hours` : c.min < 10 ? `${hw} zero ${HOURS[c.min]} hours` : `${hw} ${upTo59(c.min)} hours`;
};
// the rule for this time, in words
export const milRule = (c: Clock): string => (c.pm ? (c.hour === 12 ? '12 PM is noon: the hour stays 12' : `PM: add 12 to the hour. ${c.hour} + 12 = ${c.hour + 12}`) : c.hour === 12 ? '12 AM is midnight: the hour is 00' : c.hour < 10 ? `AM: the hour stays ${c.hour}, with a 0 in front: 0${c.hour}` : `AM: the hour stays ${c.hour}`);
// when in the day it is: what tells AM from PM on a clock with hands
export const partOfDay = (c: Clock): string => (!c.pm ? (c.hour === 12 || c.hour < 6 ? 'at night' : 'in the morning') : c.hour === 12 ? 'at noon' : c.hour < 6 ? 'in the afternoon' : 'in the evening');

// ——— the pictures ———
// (`face`: 'name' — the coin's name on it instead of its value, for questions that ask the value)
export function CoinShape({ coin, x, y, lit = false, dim = false, face = 'value' }: { coin: Coin; x: number; y: number; lit?: boolean; dim?: boolean; face?: 'value' | 'name' }): ReactElement {
  const style = { opacity: dim ? 0.35 : 1, transition: 'opacity 0.5s' };
  if (coin === 'dollar') return (
    <g style={style}>
      {lit && <rect x={x - 4} y={y - 4} width={BILL.w + 8} height={BILL.h + 8} rx={9} fill="none" stroke={MONEY_C} strokeWidth={3} />}
      <rect x={x} y={y} width={BILL.w} height={BILL.h} rx={6} fill="url(#mtBill)" stroke="#2f6b3c" strokeWidth={2} />
      <rect x={x + 6} y={y + 6} width={BILL.w - 12} height={BILL.h - 12} rx={4} fill="none" stroke="#2f6b3c" strokeWidth={1} opacity={0.7} />
      <circle cx={x + BILL.w / 2} cy={y + BILL.h / 2} r={15} fill="#a7d8b2" stroke="#2f6b3c" strokeWidth={1} />
      <text x={x + BILL.w / 2} y={y + BILL.h / 2 + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#0f2e17">$1</text>
      <text x={x + 13} y={y + 18} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0f2e17">1</text>
      <text x={x + BILL.w - 13} y={y + BILL.h - 9} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0f2e17">1</text>
    </g>
  );
  const r = R[coin], copper = coin === 'penny';
  return (
    <g style={style}>
      {lit && <circle cx={x + r} cy={y + r} r={r + 5} fill="none" stroke={MONEY_C} strokeWidth={3} />}
      <circle cx={x + r} cy={y + r} r={r} fill={copper ? 'url(#mtCopper)' : 'url(#mtSilver)'} stroke={copper ? '#7a4810' : '#5b6470'} strokeWidth={2} />
      <circle cx={x + r} cy={y + r} r={r - 4} fill="none" stroke={copper ? '#8a5a2a' : '#8b939e'} strokeWidth={1} />
      {face === 'name'
        ? <text x={x + r} y={y + r + 3.5} textAnchor="middle" fontSize={r > 20 ? 9.5 : 8} fontWeight={800} letterSpacing="0.06em" fill={copper ? '#2b1406' : '#1f2937'}>{NAME[coin][0].toUpperCase()}</text>
        : <text x={x + r} y={y + r + 5} textAnchor="middle" fontSize={r > 20 ? 14 : 12} fontWeight={800} fill={copper ? '#2b1406' : '#1f2937'}>{VALUE[coin]}¢</text>}
    </g>
  );
}
export function MoneyDefs(): ReactElement {
  return (
    <defs>
      <radialGradient id="mtSilver" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#f4f6f8" /><stop offset=".55" stopColor="#c0c6ce" /><stop offset="1" stopColor="#8b939e" /></radialGradient>
      <radialGradient id="mtCopper" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#f3c193" /><stop offset=".55" stopColor="#c9824a" /><stop offset="1" stopColor="#8a5226" /></radialGradient>
      <linearGradient id="mtBill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b9e3c2" /><stop offset="1" stopColor="#7fbf8e" /></linearGradient>
    </defs>
  );
}
const itemW = (c: Coin) => (c === 'dollar' ? BILL.w : R[c] * 2);
const itemH = (c: Coin) => (c === 'dollar' ? BILL.h : R[c] * 2);
// the coins in rows, centred (a row a little taller than the bill, the running total under each)
export const layoutCoins = (coins: Coin[], VW: number): { pos: { x: number; y: number; cx: number; bottom: number }[]; VH: number } => {
  const GAP = 14, ROW = 92, rows: Coin[][] = [[]];
  let used = 0;
  for (const c of coins) { const w = itemW(c); if (rows[rows.length - 1].length && used + GAP + w > VW - 24) { rows.push([]); used = 0; } used += (rows[rows.length - 1].length ? GAP : 0) + w; rows[rows.length - 1].push(c); }
  const pos: { x: number; y: number; cx: number; bottom: number }[] = [];
  rows.forEach((row, ri) => {
    const total = row.reduce((s, c, i) => s + itemW(c) + (i ? GAP : 0), 0);
    let x = (VW - total) / 2;
    const mid = 12 + ri * ROW + 30;
    for (const c of row) { const y = mid - itemH(c) / 2; pos.push({ x, y, cx: x + itemW(c) / 2, bottom: mid + 30 }); x += itemW(c) + GAP; }
  });
  return { pos, VH: rows.length * ROW + 8 };
};

// (it. 1075, Julian) the second hand: metallic blue, a little raised, its tip sharp and red — the longest of the three, thin. It goes
// round second by second while the board is at rest (`run`); while the clock is read, and in the lessons' and tests' pictures, it
// stays still between two numbers, away from the other two hands
const REST_AT = [45, 75, 105, 135, 225, 255, 285, 315];
function SecondHand({ degH, degM, run }: { degH: number; degM: number; run: boolean }): ReactElement {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const off = (a: number, b: number) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return Math.min(d, 360 - d); };
  const rest = useMemo(() => REST_AT.reduce((best, a) => (Math.min(off(a, degH), off(a, degM)) > Math.min(off(best, degH), off(best, degM)) + 0.01 ? a : best)), [degH, degM]);
  const [deg, setDeg] = useState(rest);
  useEffect(() => {
    // (always on the shortest way to where it stops)
    if (!run || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDeg(d => { const w = ((((rest - d) % 360) + 540) % 360) - 180; return d + w; }); return; }
    const t = window.setInterval(() => setDeg(d => Math.round(d / 6) * 6 + 6), 1000);
    return () => window.clearInterval(t);
  }, [run, rest]);
  return (
    <g data-mt-hand="second" style={{ transform: `rotate(${deg}deg)`, transformOrigin: '120px 120px', transformBox: 'view-box', transition: run ? 'transform 0.22s cubic-bezier(0.3, 1.6, 0.6, 1)' : 'transform 0.9s cubic-bezier(0.45, 0, 0.25, 1)', filter: 'drop-shadow(0 1.5px 1.5px rgba(0, 0, 0, 0.55))' }}>
      <defs>
        <linearGradient id={`${id}b`}><stop offset="0" stopColor="#26425c" /><stop offset="0.36" stopColor="#a9c6de" /><stop offset="0.6" stopColor="#5e88ad" /><stop offset="1" stopColor="#1f364c" /></linearGradient>
        <linearGradient id={`${id}r`}><stop offset="0" stopColor="#c20024" /><stop offset="0.24" stopColor="#ff1236" /><stop offset="0.38" stopColor="#ffb3bf" /><stop offset="0.52" stopColor="#ff1236" /><stop offset="0.76" stopColor="#f50029" /><stop offset="1" stopColor="#b00020" /></linearGradient>
      </defs>
      <path d="M116.4 146 Q120 149.5 123.6 146 L122.2 52 H117.8 Z" fill={`url(#${id}b)`} />
      <path d="M117.7 52.3 H122.3 L121.3 30 L120 12 L118.7 30 Z" fill={`url(#${id}r)`} />
      <circle cx={120} cy={120} r={4.6} fill={`url(#${id}b)`} stroke="#1c3145" strokeWidth={0.6} />
    </g>
  );
}

// the clock with hands: the hour (short, blue) and the minute (long, orange) at their angles; numbers lit while the long
// hand's fives are counted; what is being counted written low on its face
export function ClockFace({ degH, degM, size, litH = false, litM = false, count = 0, label = '', smooth = true, ticking = false }: { degH: number; degM: number; size: number; litH?: boolean; litM?: boolean; count?: number; label?: string; smooth?: boolean; /** the second hand goes round */ ticking?: boolean }): ReactElement {
  const off = (deg: number, at: number) => { const d = Math.abs((((deg - at) % 360) + 360) % 360); return Math.min(d, 360 - d); };
  const labelDown = Math.min(off(degH, 180), off(degM, 180)) >= Math.min(off(degH, 0), off(degM, 0));
  const C = 120, glow = (on: boolean, c: string) => (on ? { filter: `drop-shadow(0 0 6px ${c})` } : {});
  const hand = (deg: number): CSSProperties => ({ transform: `rotate(${deg}deg)`, transformOrigin: `${C}px ${C}px`, transformBox: 'view-box', transition: smooth ? 'transform 0.9s cubic-bezier(0.3, 1.2, 0.5, 1)' : 'none' });
  return (
    <svg data-mt-clock viewBox="0 0 240 240" width={size} height={size} role="img" aria-label="A clock with hands" style={{ display: 'block' }}>
      <circle cx={C} cy={C} r={114} fill="#0f1a20" stroke="#56b8e8" strokeWidth={5} />
      {Array.from({ length: 60 }, (_, i) => { const a = (i * 6 * Math.PI) / 180, big = i % 5 === 0; return <line key={i} x1={C + Math.sin(a) * (big ? 98 : 103)} y1={C - Math.cos(a) * (big ? 98 : 103)} x2={C + Math.sin(a) * 108} y2={C - Math.cos(a) * 108} stroke={big ? '#9fb3bf' : '#46555f'} strokeWidth={big ? 2.5 : 1.2} />; })}
      {Array.from({ length: 12 }, (_, i) => { const n = i + 1, a = (n * 30 * Math.PI) / 180, on = n <= count; return <text key={n} x={C + Math.sin(a) * 82} y={C - Math.cos(a) * 82 + 7} textAnchor="middle" fontSize={on ? 21 : 19} fontWeight={on ? 900 : 700} fill={on ? MIN_C : '#e4e4e7'} style={{ transition: 'fill 0.3s' }}>{n}</text>; })}
      {/* (it. 831: under the middle, or over it when the hands point down there — never crossed by a hand) */}
      {label && <text x={C} y={labelDown ? C + 50 : C - 40} textAnchor="middle" fontSize={15} fontWeight={800} fill={MIN_C} stroke="#0b0d12" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">{label}</text>}
      <line data-mt-hand="hour" x1={C} y1={C + 10} x2={C} y2={C - 56} stroke={HOUR_C} strokeWidth={9} strokeLinecap="round" style={{ ...hand(degH), ...glow(litH, HOUR_C) }} />
      <line data-mt-hand="minute" x1={C} y1={C + 14} x2={C} y2={C - 92} stroke={MIN_C} strokeWidth={5} strokeLinecap="round" style={{ ...hand(degM), ...glow(litM, MIN_C) }} />
      <circle cx={C} cy={C} r={7} fill="#e4e4e7" />
      <SecondHand degH={degH} degM={degM} run={ticking} />
    </svg>
  );
}
// a digital display (an LCD, as on a watch, an oven, a phone): the hour blue, the minutes orange, AM / PM lit
export function Digital({ hour, min, pm, showH = true, showM = true, showAP = true, big = true }: { hour: number; min: number; pm: boolean; showH?: boolean; showM?: boolean; showAP?: boolean; big?: boolean }): ReactElement {
  return (
    <div data-mt-digital className={`inline-flex items-center gap-3 rounded-xl border-[3px] border-[#2d3a40] bg-[#06090b] shadow-[inset_0_0_18px_rgba(0,0,0,0.8)] ${big ? 'px-5 py-2' : 'px-3 py-1'}`}>
      <span className={`whitespace-nowrap font-mono font-black tabular-nums leading-none tracking-wider ${big ? 'text-[2.8rem] sm:text-[3.4rem]' : 'text-[1.8rem]'}`} style={{ textShadow: '0 0 10px rgba(125,211,252,0.25)' }}>
        <span style={{ color: showH ? HOUR_C : '#1f2a30' }}>{showH ? String(hour).padStart(2, ' ') : '--'}</span>
        <span className="animate-pulse" style={{ color: '#9aa' }}>:</span>
        <span style={{ color: showM ? MIN_C : '#1f2a30' }}>{showM ? pad2(min) : '--'}</span>
      </span>
      <span className={`flex flex-col font-mono font-black leading-tight ${big ? 'text-[0.9rem]' : 'text-[0.7rem]'}`}>
        <span style={{ color: showAP && !pm ? AMPM_C : '#26323a' }}>AM</span>
        <span style={{ color: showAP && pm ? AMPM_C : '#26323a' }}>PM</span>
      </span>
    </div>
  );
}

// (it. 831) the same time in 24 hours: four digits, "hours"
export function Military({ c, show = true, big = true }: { c: Clock; show?: boolean; big?: boolean }): ReactElement {
  const t = milText(c);
  return (
    <div data-mt-military className={`inline-flex items-baseline gap-2 rounded-xl border-[3px] bg-[#06090b] shadow-[inset_0_0_18px_rgba(0,0,0,0.8)] ${big ? 'px-4 py-1.5' : 'px-3 py-1'}`} style={{ borderColor: show ? '#7c6bc4' : '#2d3a40', transition: 'border-color 0.6s' }}>
      <span className={`whitespace-nowrap font-mono font-black tabular-nums leading-none tracking-wider ${big ? 'text-[2rem] sm:text-[2.4rem]' : 'text-[1.5rem]'}`} style={{ color: show ? MIL_C : '#1f2a30' }}>{show ? t : '----'}</span>
      <span className={`font-bold ${big ? 'text-[0.9rem]' : 'text-[0.75rem]'}`} style={{ color: show ? MIL_C : '#26323a' }}>hours</span>
    </div>
  );
}

// ——— the switch on top: Money | Time, and for Time, Read clock | Read digital — MtSwitches.tsx (it. 882) ———

export default function MoneyTimeBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const mode = useMtMode();
  const v = Math.max(1, Math.round(numberValue(num1)) || 1);
  const cents = moneyOf(v), coins = useMemo(() => coinsFor(cents), [cents]);
  const t = timeOf(v);
  const narrow = (availableWidth ?? 640) < 480 && (!availableHeight || availableHeight > (availableWidth ?? 640) * 1.1);
  // what the picture shows while it is explained
  const [busy, setBusy] = useState(false);
  const [counted, setCounted] = useState(0);
  const [lit, setLit] = useState(-1);
  const [total, setTotal] = useState(0);
  const [shown, setShown] = useState<0 | 1 | 2>(0);
  const [litH, setLitH] = useState(false);
  const [litM, setLitM] = useState(false);
  const [count, setCount] = useState(0);
  const [label, setLabel] = useState('');
  const [dig, setDig] = useState({ h: false, m: false, ap: false });
  const [mil, setMil] = useState(false);
  const atRestH = (t.hour % 12) * 30 + t.min * 0.5, atRestM = t.min * 6;
  const [hands, setHands] = useState({ h: 0, m: 0 });
  // (the board at rest: Money — the coins, the total asked; Read clock — the hands set, the display empty; Read digital —
  // the display set, the hands at 12)
  useEffect(() => {
    if (busy) return;
    setCounted(0); setLit(-1); setTotal(0); setShown(0); setLitH(false); setLitM(false); setCount(0); setLabel('');
    setDig(mode === 'digital' ? { h: true, m: true, ap: true } : { h: false, m: false, ap: false });
    setMil(false);
    setHands(mode === 'digital' ? { h: 0, m: 0 } : { h: atRestH, m: atRestM });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, v]);
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const tick = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), ms));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    const money = async () => {
      setCounted(0); setLit(-1); setTotal(0); setShown(0);
      await say('Let us count the money. We start with the biggest, and count on.');
      if (!(await wait(1200))) return;
      let sum = 0, i = 0;
      while (i < coins.length) {
        const k = coins[i], n = coins.filter(c => c === k).length, from = i;
        const vals: number[] = [];
        for (let j = 0; j < n; j++) vals.push(sum + VALUE[k] * (j + 1));
        await say(k === 'dollar' ? 'A dollar bill is 100 cents.' : `${n === 1 ? `A ${NAME[k][0]} is` : `${n} ${NAME[k][1]}: each is`} ${VALUE[k]}¢.${n > 1 || sum > 0 ? ` Count on: ${vals.join(', ')}.` : ''}`);
        if (!alive) return;
        for (let j = 0; j < n; j++) {
          setLit(from + j); sum += VALUE[k]; setTotal(sum); setCounted(from + j + 1);
          if (!(await tick(900))) return;
        }
        i += n;
        if (!(await wait(900))) return;
      }
      setLit(-1);
      setShown(1);
      await say(`All together: ${cents} cents, ${cents}¢.`);
      if (!(await wait(1400))) return;
      if (cents >= 100) await say(`100 cents make one dollar. So ${cents}¢ is 1 dollar and ${cents - 100} cents. We write ${dollarsOf(cents)}.`, false, () => setShown(2));
      else await say(`It is less than a dollar: ${cents}¢. With a dollar sign, we write ${dollarsOf(cents)}.`, false, () => setShown(2));
      if (!(await wait(1600))) return;
      await say(`Done! ${dollarsOf(cents)} = ${cents}¢`, true);
    };
    // (it. 831) the same time in 24 hours — 'military' time
    const milStep = async () => {
      // (its room is kept from the start; a phone: the page goes up first, so the balloon fits under it, never on it)
      const nb = numRef.current?.getBoundingClientRect();
      const need = nb ? nb.bottom + 210 - (Math.min(window.innerHeight, barsTop()) - 8) : 0;
      if (need > 0) { window.scrollBy({ top: need, behavior: 'smooth' }); if (!(await wait(450))) return false; }
      setMil(true);
      await say(`Some clocks count all 24 hours of the day. ${milRule(t)}: we write ${milText(t)} and say "${milWords(t)}".`);
      return wait(1800);
    };
    const clock = async () => {
      setDig({ h: false, m: false, ap: false }); setCount(0); setLabel(''); setMil(false);
      setHands({ h: atRestH, m: atRestM });
      await say('Let us read the clock. It has three hands: a short one, a long orange one, and a thin one with a red tip. The thin one counts the seconds: we read the time without it.');
      if (!(await wait(1200))) return;
      setLitH(true);
      await say(t.min === 0 ? `The short hand is the hour hand. It points at ${t.hour}: the hour is ${t.hour}.` : `The short hand is the hour hand. It is past ${t.hour}, before ${t.hour === 12 ? 1 : t.hour + 1}: the hour is ${t.hour}.`, false, () => setDig(d => ({ ...d, h: true })));
      if (!(await wait(1400))) return;
      setLitH(false); setLitM(true);
      const k = t.min / 5;
      if (k === 0) {
        await say('The long orange hand is the minute hand. It points at 12: zero minutes, so we say o\'clock.', false, () => setDig(d => ({ ...d, m: true })));
      } else {
        await say(`The long orange hand is the minute hand. It points at ${k}. Each number is 5 minutes: we count by fives.`);
        if (!alive) return;
        for (let j = 1; j <= k; j++) { setCount(j); setLabel(`${j * 5} minutes`); if (!(await tick(650))) return; }
        if (!(await wait(700))) return;
        await say(`${k} fives make ${t.min} minutes.`, false, () => setDig(d => ({ ...d, m: true })));
      }
      if (!(await wait(1300))) return;
      setLitM(false);
      await say(`It is ${partOfDay(t)}, so it is ${t.pm ? 'PM: after noon' : 'AM: before noon'}.`, false, () => setDig(d => ({ ...d, ap: true })));
      if (!(await wait(1400))) return;
      if (!(await milStep())) return;
      await say(`Done! ${timeText(t)}. We read it: ${timeWords(t)}. In 24-hour time: ${milText(t)} hours.`, true);
    };
    const digital = async () => {
      setDig({ h: true, m: true, ap: true }); setCount(0); setLabel(''); setMil(false);
      setHands({ h: 0, m: 0 });
      await say('Let us read the digital clock. Before the dots: the hour. After the dots: the minutes.');
      if (!(await wait(1400))) return;
      setLitH(true);
      await say(`The hour is ${t.hour}. The short hand goes to ${t.hour}.`, false, () => setHands(h => ({ ...h, h: (t.hour % 12) * 30 })));
      if (!(await wait(1500))) return;
      setLitH(false); setLitM(true);
      const k = t.min / 5;
      if (k === 0) {
        await say('The minutes are 00: zero minutes. The long orange hand stays at 12, and we say o\'clock.');
        if (!(await wait(1200))) return;
      } else {
        await say(`The minutes are ${pad2(t.min)}. The long orange hand moves 5 minutes for each number.`);
        if (!alive) return;
        for (let j = 1; j <= k; j++) { setHands(h => ({ ...h, m: j * 30 })); setCount(j); setLabel(`${j * 5} minutes`); if (!(await tick(700))) return; }
        if (!(await wait(700))) return;
        await say(`It stops at ${k}: ${t.min} minutes. And the short hand moves a little past ${t.hour}, on its way to ${t.hour === 12 ? 1 : t.hour + 1}.`, false, () => setHands(h => ({ ...h, h: atRestH })));
        if (!(await wait(1500))) return;
      }
      setLitM(false);
      await say(t.pm ? 'PM means after noon: in the afternoon or in the evening.' : 'AM means before noon: at night or in the morning.');
      if (!(await wait(1400))) return;
      if (!(await milStep())) return;
      await say(`Done! ${timeText(t)} is ${timeWords(t)}, ${partOfDay(t)}. In 24-hour time: ${milText(t)} hours.`, true);
    };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setBusy(true);
      setLitH(false); setLitM(false);
      if (mode === 'money') await money(); else if (mode === 'clock') await clock(); else await digital();
      if (!alive) return;
      setBusy(false);
      onDone();
    })();
    return () => { alive = false; setBusy(false); };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // (as big as the board area allows — its width, and its height with room for the answer and the words under it —
  // never past 900px; with How to use's bar at the bottom, room left for it)
  const [barRoom, setBarRoom] = useState(0);
  useEffect(() => {
    const f = () => { const b = barsTop(); const r = Number.isFinite(b) ? Math.max(0, window.innerHeight - b) : 0; setBarRoom(x => (Math.abs(x - r) < 4 ? x : r)); };
    f();
    const id = window.setInterval(f, 500);
    return () => window.clearInterval(id);
  }, []);
  const rk = remK(); // (it. 1102: the browser's letters bigger than 16px — the pictures as much bigger)
  const avW = (availableWidth ?? 640) * rk - 16;
  const avH = availableHeight ? Math.max(220 * rk, availableHeight * rk - (barRoom ? barRoom + 12 : 0)) : 600;
  const w = Math.round(Math.max(260, Math.min(900 * rk, avW)));
  // Money: the coins' picture, its own units (rows of coins), scaled to the width and to the room in height
  // (the picture's width follows how many coins there are: three coins fill it as well as ten; at most 1.8 times its own
  // size, so a few coins don't become giant)
  const natural = coins.reduce((s, c, i) => s + itemW(c) + (i ? 14 : 0), 0) + 24;
  const VW = narrow ? 360 : Math.min(620, Math.max(320, natural));
  const lay = useMemo(() => layoutCoins(coins, VW), [coins, VW]);
  const roomH = avH - Math.min(240 * rk, avH * 0.42);
  const moneyW = Math.round(Math.max(240, Math.min(w, (roomH * VW) / lay.VH, narrow ? w : 760 * rk, VW * 1.8 * rk)));
  // Time: the clock as big as fits — beside the display on a wide board, above it on a narrow one
  // (it. 1074, Julian) a phone held upright: small enough for the keys, the clock, its display and the balloon to be on the screen together
  // (all but the clock: ~560px)
  const [winH] = useState(() => (typeof window === 'undefined' ? 844 : window.innerHeight));
  const clockSize = Math.round(Math.max(150, narrow ? Math.max(180, Math.min(w - 8, 300, roomH, winH - 560)) : Math.min(w * 0.48, 340 * rk, winH < 600 ? winH - 180 : roomH)));
  const time = mode !== 'money';
  // (a board under 560px — a phone, a phone held sideways: the switch smaller, in one row, the display smaller)
  const compact = w < 560 * rk;
  // (it. 880, Julian) a phone held upright: the switches at the Explain to Me box's edges — Money | Time from its left
  // edge, Read clock | Read digital to its right one
  const pillsRef = useRef<HTMLDivElement>(null);
  useAlignToBand(pillsRef, true, '(orientation: portrait) and (width < 48rem)');
  return (
    // (pb: the balloon's room under the answer; data-say-left: with no room there, it may stand on the board's left)
    // (data-mt-board: with the keys in rows over it — it. 1073 — everything starts at the board's left edge: app/globals.css)
    <div data-say-left data-mt-board className={`flex flex-col items-center gap-3 pt-1 desk:pt-[52px] ${time && narrow ? 'pb-64' : 'pb-28'}`} style={{ width: w }}>
      {/* (it. 882) on the board only on a phone held upright (narrower than md); wider, in the controls column (MathExplorer) */}
      <div ref={pillsRef} data-mt-pills className={`flex md:hidden ${compact ? 'flex-nowrap gap-1.5' : 'flex-wrap gap-2'} items-center justify-center phone:portrait:justify-between`}>
        <MtSwitch which="kind" small={compact} disabled={busy} />
        <MtSwitch which="clock" small={compact} disabled={busy} />
      </div>
      {!time ? (
        <>
          <svg data-mt-coins data-tour-avoid data-keep-clear viewBox={`0 0 ${VW} ${lay.VH}`} width={moneyW} role="img" aria-label={`${coins.length} coins and bills`} style={{ display: 'block', overflow: 'visible', marginLeft: `calc(var(--k-left, 0) * ${-Math.round((Math.min(...lay.pos.map(q => q.x)) - 2) * moneyW / VW)}px)` }}>
            <MoneyDefs />
            {coins.map((c, i) => <CoinShape key={i} coin={c} x={lay.pos[i].x} y={lay.pos[i].y} lit={lit === i} dim={busy && counted > 0 && i >= counted && lit !== i} />)}
            {coins.map((_, i) => (i < counted ? <text key={`s${i}`} x={lay.pos[i].cx} y={lay.pos[i].bottom + 16} textAnchor="middle" fontSize={14} fontWeight={800} fill={i === counted - 1 ? MONEY_C : '#a1a1aa'}>{coins.slice(0, i + 1).reduce((s, k) => s + VALUE[k], 0)}¢</text> : null))}
          </svg>
          <div ref={numRef} data-mt-answer data-tour-avoid className="flex flex-col items-center gap-1 min-h-[5rem]" aria-live="polite">
            {shown === 0 && !busy && <span className="text-[1.3rem] sm:text-[1.5rem] font-bold text-zinc-400">How much money?</span>}
            {(busy || shown > 0) && <span className="text-[2.4rem] sm:text-[2.8rem] font-black leading-none tabular-nums" style={{ color: shown > 0 ? MONEY_C : '#71717a' }}>{shown > 0 ? `${cents}¢` : `${total}¢`}</span>}
            <span className="text-[1.5rem] sm:text-[1.8rem] font-black leading-none" style={{ color: '#e4e4e7', opacity: shown === 2 ? 1 : 0, transition: 'opacity 0.8s' }}>{dollarsOf(cents)}</span>
          </div>
        </>
      ) : (
        <div data-mt-time className={`flex ${narrow ? 'flex-col' : 'flex-row'} items-center justify-center gap-4 sm:gap-8`}>
          <div data-tour-avoid data-keep-clear className="relative">
            <ClockFace degH={hands.h} degM={hands.m} size={clockSize} litH={litH} litM={litM} count={count} label={label} ticking={!busy} />
          </div>
          <div ref={numRef} data-mt-answer data-tour-avoid className="flex flex-col items-center gap-2" aria-live="polite">
            {mode === 'clock' && <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-[0.9rem] font-bold text-zinc-300">{partOfDay(t)}</span>}
            <Digital hour={t.hour} min={t.min} pm={t.pm} showH={dig.h} showM={dig.m} showAP={dig.ap} big={!compact} />
            <span className="text-[1rem] sm:text-[1.1rem] font-bold text-zinc-300" style={{ opacity: !busy && (mode === 'digital' || dig.ap) ? 1 : 0, transition: 'opacity 0.8s' }}>{timeWords(t)}</span>
            {/* (it. 831) the 24-hour time, once it has been explained — its room kept from the start, so nothing moves under a balloon */}
            <div className="flex flex-col items-center gap-1" style={{ opacity: mil ? 1 : 0, transition: 'opacity 0.8s' }} aria-hidden={!mil}>
              <Military c={t} big={!compact} />
              <span className="text-[0.85rem] font-semibold" style={{ color: MIL_C }}>{milWords(t)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
