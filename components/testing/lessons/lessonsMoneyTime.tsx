"use client";

// (it. 831, Julian) Money & Time — grade 2 (2.MD.C.7: time to 5 minutes, AM / PM; 2.MD.C.8: dollars and coins, $ and ¢)
// and, Advanced, change, "later" and 24-hour (military) time. Every idea shown first with the board's own coins and
// clocks (analog and digital). Each lesson's Show me / Try it: questions of its kinds (mtModel)
import { type LessonDef, rnd } from './lessonExamples';
import { ApC, ClockPic, CoinRow, DigiPic, HourC, MilC, MilPic, MinC, MoneyC, MtRow } from '../pics/mtPics';
import { dollarsOf, milText, milWords, timeText, timeWords, type Clock, type Coin } from '../../operations/moneytime/MoneyTimeBoard';

const pad2 = (n: number) => String(n).padStart(2, '0');
const rep = (k: Coin, n: number): Coin[] => Array.from({ length: n }, () => k);

export const MT_LESSONS: LessonDef[] = [
  // ——— Basic: money ———
  { id: 'mt1', examples: [], mt: ['coinValue'], plv: 0, part: 'basic', title: 'Meet the coins', sub: 'Penny, nickel, dime, quarter', pages: () => [
    { text: <>A <b>penny</b> is worth <MoneyC>1 cent</MoneyC>. We write <MoneyC>1¢</MoneyC>. It is the brown coin.</>, pic: <CoinRow coins={['penny']} /> },
    { text: <>A <b>nickel</b> is worth <MoneyC>5¢</MoneyC>: five pennies.</>, pic: <MtRow><CoinRow coins={['nickel']} /> = <CoinRow coins={rep('penny', 5)} /></MtRow> },
    { text: <>A <b>dime</b> is worth <MoneyC>10¢</MoneyC>. It is the smallest coin, but worth more than a nickel!</>, pic: <MtRow><CoinRow coins={['dime']} /> = <CoinRow coins={rep('nickel', 2)} /></MtRow> },
    { text: <>A <b>quarter</b> is worth <MoneyC>25¢</MoneyC>. Four quarters make a dollar.</>, pic: <MtRow><CoinRow coins={['quarter']} /> = <CoinRow coins={['dime', 'dime', 'nickel']} /></MtRow> },
  ] },
  { id: 'mt2', examples: [], mt: ['countSame', 'countMix'], plv: 1, part: 'basic', title: 'Counting coins', sub: 'Biggest first, then count on', pages: () => {
    const q = rnd(1, 2), d = rnd(1, 3), p = rnd(1, 4);
    const cs: Coin[] = [...rep('quarter', q), ...rep('dime', d), ...rep('penny', p)];
    let s = 0; const on = cs.map(k => (s += k === 'quarter' ? 25 : k === 'dime' ? 10 : 1));
    return [
      { text: <>Coins of one kind: count by their value. Dimes by tens: <MoneyC>10, 20, 30</MoneyC>.</>, pic: <CoinRow coins={rep('dime', 3)} /> },
      { text: <>Nickels by fives: <MoneyC>5, 10, 15, 20</MoneyC>.</>, pic: <CoinRow coins={rep('nickel', 4)} /> },
      { text: <>Mixed coins: put the biggest first. Then count on: <MoneyC>{on.join(', ')}</MoneyC>.</>, pic: <CoinRow coins={cs} /> },
      { text: <>So these coins are <MoneyC>{s}¢</MoneyC>.</>, pic: <MtRow><CoinRow coins={cs} /> = <MoneyC>{s}¢</MoneyC></MtRow> },
    ];
  } },
  { id: 'mt3', examples: [], mt: ['countDollar', 'dollarForm'], plv: 1, part: 'basic', title: 'Dollars and cents', sub: '100¢ = $1', pages: () => {
    const c = rnd(5, 19) * 5, v = 100 + c;
    return [
      { text: <>A <b>dollar</b> is worth <MoneyC>100¢</MoneyC>. We write it <MoneyC>$1.00</MoneyC>.</>, pic: <MtRow><CoinRow coins={['dollar']} /> = <CoinRow coins={rep('quarter', 4)} /></MtRow> },
      { text: <>A dollar and {c} cents is <MoneyC>{v}¢</MoneyC>. With a dollar sign: <MoneyC>{dollarsOf(v)}</MoneyC>. The dot keeps the dollars apart from the cents.</>, pic: <MtRow big><MoneyC>{v}¢</MoneyC> = <MoneyC>{dollarsOf(v)}</MoneyC></MtRow> },
      { text: <>Less than a dollar: {c}¢ is <MoneyC>{dollarsOf(c)}</MoneyC>. The cents always take two places after the dot.</>, pic: <MtRow big><MoneyC>{c}¢</MoneyC> = <MoneyC>{dollarsOf(c)}</MoneyC></MtRow> },
    ];
  } },
  // ——— Basic: time ———
  { id: 'mt4', examples: [], mt: ['hourHand'], plv: 0, part: 'basic', title: 'The clock’s hands', sub: 'The short hand tells the hour', pages: () => {
    const h = rnd(1, 11);
    return [
      { text: <>A clock has three hands. The <HourC>short hand</HourC> tells the <HourC>hour</HourC>. The <MinC>long orange hand</MinC> tells the <MinC>minutes</MinC>. The thin one with the red tip counts the seconds: we read the time without it.</>, pic: <ClockPic c={{ hour: 3, min: 0 }} /> },
      { text: <>When the long orange hand points at 12, it is an o&apos;clock time. Here the short hand points at <HourC>{h}</HourC>: it is <HourC>{h} o&apos;clock</HourC>.</>, pic: <ClockPic c={{ hour: h, min: 0 }} litH /> },
      { text: <>On a digital clock, {h} o&apos;clock is written <HourC>{h}</HourC>:<MinC>00</MinC>.</>, pic: <MtRow><ClockPic c={{ hour: h, min: 0 }} size={130} /><DigiPic c={{ hour: h, min: 0, pm: false }} ap={false} /></MtRow> },
    ];
  } },
  { id: 'mt5', examples: [], mt: ['minutes'], plv: 1, part: 'basic', title: 'Minutes by fives', sub: 'Each number is 5 minutes', pages: () => {
    const k = rnd(3, 9);
    return [
      { text: <>The long orange hand goes all the way around in one hour: <MinC>60 minutes</MinC>.</>, pic: <ClockPic c={{ hour: 12, min: 0 }} /> },
      { text: <>From one number to the next is <MinC>5 minutes</MinC>. So we count by fives: 5, 10, 15, 20…</>, pic: <ClockPic c={{ hour: 12, min: 20 }} count={4} label="20 minutes" litM /> },
      { text: <>The long orange hand points at {k}: count {k} fives, <MinC>{Array.from({ length: k }, (_, j) => (j + 1) * 5).join(', ')}</MinC>. That is <MinC>{k * 5} minutes</MinC>.</>, pic: <ClockPic c={{ hour: 12, min: k * 5 }} count={k} label={`${k * 5} minutes`} litM /> },
    ];
  } },
  { id: 'mt6', examples: [], mt: ['readClock'], plv: 1, part: 'basic', title: 'Reading a clock', sub: 'The hour, then the minutes', pages: () => {
    const c: Clock = { hour: rnd(1, 11), min: rnd(2, 10) * 5, pm: false };
    return [
      { text: <>First the short hand. It is past <HourC>{c.hour}</HourC>, on its way to {c.hour + 1}: the hour is still <HourC>{c.hour}</HourC>.</>, pic: <ClockPic c={c} litH /> },
      { text: <>Then the long orange hand: it points at {c.min / 5}, so <MinC>{c.min} minutes</MinC>.</>, pic: <ClockPic c={c} count={c.min / 5} litM /> },
      { text: <>The time is <HourC>{c.hour}</HourC>:<MinC>{pad2(c.min)}</MinC>. Careful not to mix up the hands: the short one is always the hour!</>, pic: <MtRow><ClockPic c={c} size={130} /><DigiPic c={c} ap={false} /></MtRow> },
    ];
  } },
  { id: 'mt7', examples: [], mt: ['digitalHands', 'sayDigital'], plv: 1, part: 'basic', title: 'Digital clocks', sub: 'On a watch, a phone, an oven', pages: () => {
    const c: Clock = { hour: rnd(1, 12), min: 5, pm: false }, d: Clock = { hour: rnd(1, 12), min: rnd(2, 11) * 5, pm: false };
    return [
      { text: <>A digital clock shows the time with digits. Before the dots: the <HourC>hour</HourC>. After the dots: the <MinC>minutes</MinC>.</>, pic: <DigiPic c={d} ap={false} /> },
      { text: <>{timeText(d).split(' ')[0]} is said &quot;{timeWords(d)}&quot;. On a clock with hands, the long orange hand points at {d.min / 5}.</>, pic: <MtRow><DigiPic c={d} ap={false} /><ClockPic c={d} size={130} /></MtRow> },
      { text: <>Careful with a 0: {c.hour}:05 is said &quot;{timeWords(c)}&quot;, five minutes after {c.hour}.</>, pic: <MtRow><DigiPic c={c} ap={false} /><ClockPic c={c} size={130} /></MtRow> },
    ];
  } },
  { id: 'mt8', examples: [], mt: ['ampm', 'noonMid'], plv: 1, part: 'basic', title: 'AM and PM', sub: 'Before noon, after noon', pages: () => [
    { text: <>Every time comes twice a day: 7:00 in the morning and 7:00 in the evening.</>, pic: <MtRow><DigiPic c={{ hour: 7, min: 0, pm: false }} /><DigiPic c={{ hour: 7, min: 0, pm: true }} /></MtRow> },
    { text: <><ApC>AM</ApC> is from midnight to noon: the night and the morning. Breakfast at 7:00 <ApC>AM</ApC>.</>, pic: <DigiPic c={{ hour: 7, min: 0, pm: false }} /> },
    { text: <><ApC>PM</ApC> is from noon to midnight: the afternoon and the evening. Dinner at 6:30 <ApC>PM</ApC>.</>, pic: <DigiPic c={{ hour: 6, min: 30, pm: true }} /> },
    { text: <>12:00 <ApC>PM</ApC> is <b>noon</b>, the middle of the day. 12:00 <ApC>AM</ApC> is <b>midnight</b>.</>, pic: <MtRow><DigiPic c={{ hour: 12, min: 0, pm: true }} /><DigiPic c={{ hour: 12, min: 0, pm: false }} /></MtRow> },
  ] },
  // ——— Advanced ———
  { id: 'mt9', examples: [], mt: ['fewest', 'moreMoney'], plv: 2, part: 'advanced', title: 'Fewest coins', sub: 'More coins is not more money', pages: () => [
    { text: <>30¢ can be paid in many ways: 6 nickels, or 3 dimes…</>, pic: <MtRow><CoinRow coins={rep('nickel', 6)} /><CoinRow coins={rep('dime', 3)} /></MtRow> },
    { text: <>…or with just 2 coins: a quarter and a nickel. Use the biggest coins first, and you need the fewest.</>, pic: <CoinRow coins={['quarter', 'nickel']} /> },
    { text: <>Careful! 8 pennies are only 8¢: less than 1 dime. Count the money, not the coins.</>, pic: <MtRow><CoinRow coins={rep('penny', 8)} label="8¢" /><CoinRow coins={['dime']} label="10¢" /></MtRow> },
  ] },
  { id: 'mt10', examples: [], mt: ['change', 'enough'], plv: 2, part: 'advanced', title: 'Making change', sub: 'Count up to the dollar', pages: () => {
    const p = rnd(3, 17) * 5;
    return [
      { text: <>A toy costs <MoneyC>{p}¢</MoneyC>. We pay with a <MoneyC>$1</MoneyC> bill: 100¢. That is too much, so we get money back: the <b>change</b>.</>, pic: <MtRow><CoinRow coins={['dollar']} /><MoneyC>{p}¢</MoneyC></MtRow> },
      { text: <>Count up from {p} to 100: the change is <MoneyC>{100 - p}¢</MoneyC>. 100 − {p} = {100 - p}.</>, pic: <MtRow big><MoneyC>{p}¢</MoneyC> + <MoneyC>{100 - p}¢</MoneyC> = <MoneyC>100¢</MoneyC></MtRow> },
      { text: <>Before you buy, check you have enough: count your money and compare it with the price.</>, pic: <CoinRow coins={['quarter', 'quarter', 'dime']} label="60¢" /> },
    ];
  } },
  { id: 'mt11', examples: [], mt: ['later'], plv: 2, part: 'advanced', title: 'Later and earlier', sub: '1 hour, 30 minutes later', pages: () => {
    const c: Clock = { hour: rnd(1, 10), min: rnd(0, 5) * 5, pm: false };
    return [
      { text: <>1 hour later, the short hand moves to the next number. The minutes stay the same: {c.hour}:{pad2(c.min)} → <HourC>{c.hour + 1}</HourC>:{pad2(c.min)}.</>, pic: <MtRow><ClockPic c={c} size={120} />→<ClockPic c={{ hour: c.hour + 1, min: c.min }} size={120} /></MtRow> },
      { text: <>30 minutes later, the long orange hand goes half way around: 6 numbers. {c.hour}:{pad2(c.min)} → {c.hour}:<MinC>{pad2(c.min + 30)}</MinC>.</>, pic: <MtRow><ClockPic c={c} size={120} />→<ClockPic c={{ hour: c.hour, min: c.min + 30 }} size={120} /></MtRow> },
      { text: <>Past 12 on the long orange hand, a new hour starts: 4:45 and 30 minutes is 5:15.</>, pic: <MtRow><ClockPic c={{ hour: 4, min: 45 }} size={120} />→<ClockPic c={{ hour: 5, min: 15 }} size={120} /></MtRow> },
    ];
  } },
  { id: 'mt12', examples: [], mt: ['mil12to24', 'mil24to12'], plv: 3, part: 'advanced', title: '24-hour time', sub: 'Military time: 1600 hours', pages: () => {
    const pm: Clock = { hour: rnd(1, 11), min: rnd(0, 11) * 5, pm: true }, am: Clock = { hour: rnd(1, 9), min: 5, pm: false };
    return [
      { text: <>Some clocks count all <MilC>24 hours</MilC> of the day, with no AM or PM. Soldiers, pilots and trains use them: it is called <b>military time</b>.</>, pic: <MilPic c={{ hour: 4, min: 0, pm: true }} /> },
      { text: <>PM: add 12 to the hour. {timeText(pm)} → {pm.hour} + 12 = {pm.hour + 12}: <MilC>{milText(pm)}</MilC>, &quot;{milWords(pm)}&quot;.</>, pic: <MtRow><DigiPic c={pm} />→<MilPic c={pm} /></MtRow> },
      { text: <>AM: the hour stays, always with two digits. {timeText(am)} → <MilC>{milText(am)}</MilC>, &quot;{milWords(am)}&quot;.</>, pic: <MtRow><DigiPic c={am} />→<MilPic c={am} /></MtRow> },
      { text: <>Noon is <MilC>1200</MilC>. Midnight is <MilC>0000</MilC>. And to go back: 1600 − 12 hours = 4:00 PM.</>, pic: <MtRow><MilPic c={{ hour: 12, min: 0, pm: true }} /><MilPic c={{ hour: 12, min: 0, pm: false }} /></MtRow> },
    ];
  } },
];
