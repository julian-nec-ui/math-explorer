"use client";

// (it. 831, Julian) Money & Time's questions (grade 2: 2.MD.C.7–8; and, Advanced, 24-hour time) — for Show me (worked
// examples), Try it and the test (probTry's ProbAsk / ProbTry / ProbTest, `make = makeMt`). From easy to tough, with the
// traps children fall into: more coins is not always more money; the short and the long hand swapped; 7:05 said
// "seven oh five"; 12 PM is noon; 1600 hours is 4 PM, not 6 PM; 0705 keeps its 0
import { type ProbQ, type Rng, freshRng, rngOf } from './probModel';
import { ApC, ClockPic, CoinRow, DigiPic, HourC, MilC, MilPic, MinC, MoneyC, MtRow } from '../pics/mtPics';
import { NAME, VALUE, coinsFor, dollarsOf, mil24, milText, milWords, minWords, partOfDay, timeText, timeWords, type Clock, type Coin } from '../../operations/moneytime/MoneyTimeBoard';
import { Ok, hlOf } from './askUi';

export type MtKind =
  | 'coinValue' | 'countSame' | 'countMix' | 'countDollar' | 'dollarForm' | 'fewest' | 'moreMoney' | 'change' | 'enough'
  | 'hourHand' | 'minutes' | 'readClock' | 'digitalHands' | 'sayDigital' | 'ampm' | 'noonMid' | 'later' | 'mil12to24' | 'mil24to12';

// what is asked, lit as with a highlighter (in the money's gold)
const Hl = hlOf('bg-[#e7c35a]/[0.2] shadow-[inset_0_-0.14em_0_rgba(231,195,90,0.8)]');
const pad2 = (n: number) => String(n).padStart(2, '0');
const hm = (c: { hour: number; min: number }) => `${c.hour}:${pad2(c.min)}`;
const nm = (k: Coin, n: number) => `${n} ${NAME[k][n === 1 ? 0 : 1]}`;
const sum = (cs: Coin[]) => cs.reduce((s, k) => s + VALUE[k], 0);
const sortBig = (cs: Coin[]) => [...cs].sort((a, b) => VALUE[b] - VALUE[a]);
// counting on, biggest first: "25, 50, 60, 65, 66"
const countOn = (cs: Coin[]) => { let s = 0; return sortBig(cs).map(k => (s += VALUE[k])).join(', '); };
// the coins as words: "2 quarters, 1 dime and 3 pennies"
const coinWords = (cs: Coin[]) => {
  const parts = (['dollar', 'quarter', 'dime', 'nickel', 'penny'] as Coin[]).map(k => [k, cs.filter(c => c === k).length] as const).filter(([, n]) => n > 0).map(([k, n]) => nm(k, n));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] ?? '';
};
const rep = (k: Coin, n: number): Coin[] => Array.from({ length: n }, () => k);
const opts = (r: Rng, right: string, wrong: string[]) => r.shuffle([right, ...[...new Set(wrong)].filter(w => w !== right)].slice(0, 4));
const aClock = (r: Rng, lv: number): Clock => ({ hour: r.int(1, 12), min: lv <= 0 ? r.pick([0, 30]) : r.int(0, 11) * 5, pm: r.int(0, 1) === 1 });
const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max'];

// ——— a handful of coins: how much money it is (the makers below; and Custom's own coins, it. 1251) ———
const sameQ = (k: Coin, n: number): ProbQ => {
  const cs = rep(k, n), v = sum(cs);
  return { kind: 'countSame', ask: <>Here are {nm(k, n)}. <Hl>How many cents in all?</Hl></>,
    pic: <CoinRow coins={cs} />,
    ans: { t: 'num', v }, answer: `${countOn(cs)}: ${v}¢`,
    steps: [{ text: <>Count by {VALUE[k]}s: <MoneyC>{countOn(cs)}</MoneyC>. That is <Ok>{v}¢</Ok>.</>, pic: <CoinRow coins={cs} /> }] };
};
const mixQ = (cs: Coin[], shown: Coin[]): ProbQ => {
  const v = sum(cs);
  return { kind: 'countMix', ask: <><Hl>How much money is this?</Hl> Answer in cents.</>,
    pic: <CoinRow coins={shown} />,
    ans: { t: 'num', v }, answer: `${countOn(cs)}: ${v}¢`,
    steps: [
      { text: <>Start with the biggest coins: {coinWords(cs)}.</>, pic: <CoinRow coins={sortBig(cs)} /> },
      { text: <>Count on: <MoneyC>{countOn(cs)}</MoneyC>. That is <Ok>{v}¢</Ok>.</>, pic: <CoinRow coins={sortBig(cs)} /> },
    ], answerStep: 1 };
};
const dollarQ = (cs: Coin[], shown: Coin[] = cs): ProbQ => {
  const v = sum(cs);
  return { kind: 'countDollar', ask: <>A dollar bill and some coins. <Hl>How many cents in all?</Hl></>,
    pic: <CoinRow coins={shown} />,
    ans: { t: 'num', v }, answer: `${countOn(cs)}: ${v}¢ = ${dollarsOf(v)}`,
    steps: [{ text: <>A dollar is 100¢. Count on from 100: <MoneyC>{countOn(cs)}</MoneyC>. That is <Ok>{v}¢</Ok>, or {dollarsOf(v)}.</>, pic: <CoinRow coins={sortBig(cs)} /> }] };
};

export function makeMt(kind: MtKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    // ——— money ———
    case 'coinValue': {
      const k = r.pick(['quarter', 'dime', 'nickel', 'penny'] as Coin[]);
      return { kind, ask: <>This coin is a <b>{NAME[k][0]}</b>. <Hl>How many cents is it worth?</Hl></>,
        pic: <CoinRow coins={[k]} face="name" />,
        ans: { t: 'num', v: VALUE[k] }, answer: `a ${NAME[k][0]} is ${VALUE[k]}¢`,
        steps: [{ text: <>A {NAME[k][0]} is worth <Ok>{VALUE[k]}¢</Ok>.{k === 'dime' ? ' It is the smallest coin, but it is worth more than a penny or a nickel!' : k === 'quarter' ? ' A quarter is a fourth of a dollar: 4 quarters make 100¢.' : ''}</>, pic: <CoinRow coins={[k]} /> }] };
    }
    case 'countSame': {
      const k = r.pick(['dime', 'nickel', 'quarter'] as Coin[]), n = k === 'quarter' ? r.int(2, 4) : r.int(3, lv >= 2 ? 9 : 6);
      return sameQ(k, n);
    }
    case 'countMix': {
      let cs: Coin[] = [];
      do {
        cs = [...rep('quarter', r.int(0, 2)), ...rep('dime', r.int(0, 3)), ...rep('nickel', r.int(0, 2)), ...rep('penny', r.int(0, 4))];
      } while (cs.length < 3 || new Set(cs).size < 2 || sum(cs) >= 100);
      // (from level 2 the coins come mixed up: first put them in order)
      return mixQ(cs, lv >= 2 ? r.shuffle(cs) : sortBig(cs));
    }
    case 'countDollar': {
      let cs: Coin[] = [];
      do { cs = ['dollar', ...rep('quarter', r.int(0, 3)), ...rep('dime', r.int(0, 2)), ...rep('nickel', r.int(0, 1)), ...rep('penny', r.int(0, 3))]; } while (cs.length < 3);
      return dollarQ(cs);
    }
    case 'dollarForm': {
      const v = r.int(1, 39) * 5 + (lv >= 2 ? r.int(0, 4) : 0);
      const right = dollarsOf(v);
      const o = opts(r, right, [`$${v}.00`, `$${(v / 10).toFixed(2)}`, v < 100 ? `$${v}` : v % 100 < 10 ? `$${Math.floor(v / 100)}.${v % 100}` : `$${Math.floor(v / 10)}.${v % 10}`]); // (the traps: $103.00, $10.30, $1.3 — the 0 of the cents lost)
      return { kind, ask: <><Hl>How do we write {v}¢ with a dollar sign?</Hl></>,
        pic: <MtRow big><MoneyC>{v}¢</MoneyC></MtRow>,
        ans: { t: 'choice', v: right, opts: o }, answer: `${v}¢ = ${right}`,
        steps: [{ text: v >= 100
          ? <>100¢ make one dollar. {v}¢ is 1 dollar and {v - 100} cents: <Ok>{right}</Ok>. The cents always take two places after the dot.</>
          : <>{v}¢ is less than a dollar: 0 dollars and {v} cents. We write <Ok>{right}</Ok>: the cents take two places after the dot.</>,
          pic: <MtRow big><MoneyC>{v}¢</MoneyC> = <MoneyC>{right}</MoneyC></MtRow> }] };
    }
    case 'fewest': {
      const v = r.pick([15, 20, 30, 35, 40, 45, 50, 55, 60, 75]);
      const best = coinsFor(v);
      // (other ways to pay it: without quarters; with nickels only; with dimes and nickels)
      const noQ = (() => { let c = v; const out: Coin[] = []; for (const k of ['dime', 'nickel'] as Coin[]) while (c >= VALUE[k]) { out.push(k); c -= VALUE[k]; } return out; })();
      const nick = rep('nickel', v / 5);
      const mixed = v >= 25 ? (['quarter', ...rep('nickel', (v - 25) / 5)] as Coin[]) : rep('nickel', v / 5).slice(0, -2).concat(['dime']);
      const right = coinWords(best);
      const o = opts(r, right, [coinWords(noQ), coinWords(nick), coinWords(mixed)]);
      return { kind, ask: <>Pay <MoneyC>{v}¢</MoneyC>. <Hl>Which way uses the fewest coins?</Hl></>,
        pic: <MtRow big><MoneyC>{v}¢</MoneyC></MtRow>,
        ans: { t: 'choice', v: right, opts: o }, answer: `${right}: ${best.length} coins`,
        steps: [{ text: <>Use the biggest coins first: {best.map(k => `${VALUE[k]}¢`).join(' + ')} = {v}¢. Only <Ok>{best.length} {best.length === 1 ? 'coin' : 'coins'}: {right}</Ok>.</>, pic: <CoinRow coins={best} /> }] };
    }
    case 'moreMoney': {
      // (the trap: more coins is not always more money)
      const [a, b] = r.shuffle([...NAMES]).slice(0, 2);
      const pairs: [Coin[], Coin[]][] = [[rep('penny', r.int(6, 9)), ['dime']], [rep('nickel', r.int(3, 4)), ['quarter']], [rep('dime', 2), ['quarter']], [rep('penny', 4), ['nickel']], [rep('nickel', r.pick([6, 8])), ['quarter', 'dime']]]; // (never 7 nickels: 35¢ = 35¢)
      const [many, few] = r.pick(pairs);
      const swap = r.int(0, 1) === 1, ca = swap ? few : many, cb = swap ? many : few;
      const va = sum(ca), vb = sum(cb), right = va > vb ? a : b;
      return { kind, ask: <>{a} has {coinWords(ca)}. {b} has {coinWords(cb)}. <Hl>Who has more money?</Hl></>,
        pic: <MtRow><CoinRow coins={ca} label={a} /><CoinRow coins={cb} label={b} delay={0.2} /></MtRow>,
        ans: { t: 'choice', v: right, opts: [a, b] }, answer: `${a}: ${va}¢, ${b}: ${vb}¢`,
        steps: [{ text: <>Count the money, not the coins: {a} has <MoneyC>{va}¢</MoneyC>, {b} has <MoneyC>{vb}¢</MoneyC>. <Ok>{right}</Ok> has more{(right === a ? ca : cb).length < (right === a ? cb : ca).length ? ', with fewer coins!' : '.'}</>, pic: <MtRow><CoinRow coins={ca} label={`${a}: ${va}¢`} /><CoinRow coins={cb} label={`${b}: ${vb}¢`} /></MtRow> }] };
    }
    case 'change': {
      const p = r.int(lv >= 3 ? 3 : 2, 19) * 5, back = 100 - p;
      const who = r.pick(NAMES);
      return { kind, ask: <>{who} pays with a <MoneyC>$1</MoneyC> bill for a toy that costs <MoneyC>{p}¢</MoneyC>. <Hl>How much change does {who} get?</Hl> Answer in cents.</>,
        pic: <MtRow><CoinRow coins={['dollar']} /><span className="text-zinc-400">−</span><MoneyC>{p}¢</MoneyC></MtRow>,
        ans: { t: 'num', v: back }, answer: `100¢ − ${p}¢ = ${back}¢`,
        steps: [{ text: <>A dollar is 100¢. Count up from {p} to 100: that is <Ok>{back}¢</Ok>. 100 − {p} = {back}.</>, pic: <MtRow big><MoneyC>{p}¢</MoneyC> + <MoneyC>{back}¢</MoneyC> = <MoneyC>100¢</MoneyC></MtRow> }] };
    }
    case 'enough': {
      let cs: Coin[] = [];
      do { cs = [...rep('quarter', r.int(1, 3)), ...rep('dime', r.int(0, 3)), ...rep('nickel', r.int(0, 2))]; } while (sum(cs) > 95 || cs.length < 2);
      const have = sum(cs), price = Math.max(5, have + r.pick([-15, -10, -5, 5, 10, 15]));
      const yes = have >= price, who = r.pick(NAMES);
      return { kind, ask: <>{who} has {coinWords(cs)}. An apple costs <MoneyC>{price}¢</MoneyC>. <Hl>Can {who} buy it?</Hl></>,
        pic: <CoinRow coins={sortBig(cs)} />,
        ans: { t: 'choice', v: yes ? 'Yes' : 'No', opts: ['Yes', 'No'] }, answer: `${have}¢ ${yes ? '≥' : '<'} ${price}¢`,
        steps: [{ text: <>Count the money: <MoneyC>{countOn(cs)}</MoneyC>, so {who} has {have}¢. The apple costs {price}¢. {yes ? <><Ok>Yes</Ok>: {have}¢ is enough{have > price ? `, with ${have - price}¢ left` : ''}.</> : <><Ok>No</Ok>: {price - have}¢ more is needed.</>}</>, pic: <CoinRow coins={sortBig(cs)} /> }] };
    }
    // ——— time ———
    case 'hourHand': {
      const c: Clock = { hour: r.int(1, 12), min: 0, pm: false };
      return { kind, ask: <>The long orange hand points at 12. <Hl>What hour is it?</Hl></>,
        pic: <ClockPic c={c} />,
        ans: { t: 'num', v: c.hour }, answer: `${c.hour} o'clock`,
        steps: [{ text: <>The short hand shows the hour: it points at <HourC>{c.hour}</HourC>. The long orange hand on 12 means zero minutes. It is <Ok>{c.hour} o&apos;clock</Ok>, {hm(c)}.</>, pic: <ClockPic c={c} litH /> }] };
    }
    case 'minutes': {
      const c: Clock = { hour: r.int(1, 12), min: r.int(1, 11) * 5, pm: false }, k = c.min / 5;
      return { kind, ask: <><Hl>How many minutes after the hour</Hl> does the long orange hand show?</>,
        pic: <ClockPic c={c} />,
        ans: { t: 'num', v: c.min }, answer: `${k} × 5 = ${c.min} minutes`,
        steps: [{ text: <>The long orange hand points at {k}. Count by fives up to it: <MinC>{Array.from({ length: k }, (_, j) => (j + 1) * 5).join(', ')}</MinC>. That is <Ok>{c.min} minutes</Ok>.</>, pic: <ClockPic c={c} count={k} label={`${c.min} minutes`} litM /> }] };
    }
    case 'readClock': {
      const c = aClock(r, lv);
      const right = hm(c);
      // (the traps: the hands swapped; the hour after; 5 minutes for every number forgotten)
      const swapped = { hour: c.min === 0 ? 12 : c.min / 5, min: (c.hour % 12) * 5 };
      const o = opts(r, right, [hm(swapped), hm({ hour: (c.hour % 12) + 1, min: c.min }), c.min > 0 && c.min < 60 ? `${c.hour}:${pad2(c.min / 5)}` : hm({ hour: c.hour, min: 30 })]);
      return { kind, ask: <><Hl>What time does the clock show?</Hl></>,
        pic: <ClockPic c={c} />,
        ans: { t: 'choice', v: right, opts: o }, answer: right,
        steps: [
          { text: <>The short hand shows the hour: {c.min === 0 ? <>it points at <HourC>{c.hour}</HourC></> : <>it is past <HourC>{c.hour}</HourC></>}.</>, pic: <ClockPic c={c} litH /> },
          { text: <>The long orange hand shows the minutes: it points at {c.min === 0 ? '12, zero minutes' : `${c.min / 5}, and ${c.min / 5} × 5 = ${c.min}`}. It is <Ok>{right}</Ok>.</>, pic: <ClockPic c={c} litM count={c.min / 5} /> },
        ], answerStep: 1 };
    }
    case 'digitalHands': {
      const c: Clock = { hour: r.int(1, 12), min: r.int(1, 11) * 5, pm: r.int(0, 1) === 1 }, k = c.min / 5;
      return { kind, ask: <>The digital clock shows {hm(c)}. On a clock with hands, <Hl>which number does the long orange hand point at?</Hl></>,
        pic: <DigiPic c={c} />,
        ans: { t: 'num', v: k }, answer: `${c.min} ÷ 5 = ${k}`,
        steps: [{ text: <>After the dots: <MinC>{pad2(c.min)}</MinC> minutes. Each number is 5 minutes: {Array.from({ length: k }, (_, j) => (j + 1) * 5).join(', ')}. The long orange hand points at <Ok>{k}</Ok>.</>, pic: <MtRow><DigiPic c={c} /><ClockPic c={c} size={130} count={k} litM /></MtRow> }] };
    }
    case 'sayDigital': {
      // (with the minutes under 10 more often: 7:05 is "seven oh five")
      const c: Clock = { hour: r.int(1, 12), min: r.int(0, 2) === 0 ? r.pick([5, 0]) : r.int(1, 11) * 5, pm: false };
      const right = timeWords(c);
      const wrong = [c.min > 0 && c.min < 10 ? `${timeWords({ ...c, min: 0 }).replace(" o'clock", '')} five` : timeWords({ ...c, min: (c.min + 30) % 60 }), timeWords({ ...c, hour: (c.hour % 12) + 1 }), c.min === 0 ? `${timeWords({ ...c, min: 0 }).replace(" o'clock", '')} zero zero` : `${minWords(c.min).replace(/^oh /, '')} ${timeWords({ ...c, min: 0 }).replace(" o'clock", '')}`];
      return { kind, ask: <><Hl>How do we say this time?</Hl></>,
        pic: <DigiPic c={c} ap={false} />,
        ans: { t: 'choice', v: right, opts: opts(r, right, wrong) }, answer: right,
        steps: [{ text: c.min === 0
          ? <>00 minutes: we say <Ok>{right}</Ok>.</>
          : c.min < 10 ? <>The hour first, then the minutes. 05 is said &quot;oh five&quot;: <Ok>{right}</Ok>.</>
          : <>The hour first, <HourC>{c.hour}</HourC>, then the minutes, <MinC>{c.min}</MinC>: <Ok>{right}</Ok>.</>,
          pic: <DigiPic c={c} ap={false} /> }] };
    }
    case 'ampm': {
      const acts: [string, number, number, boolean][] = [['eats breakfast', 7, 30, false], ['goes to school', 8, 0, false], ['eats lunch', 12, 15, true], ['plays outside after school', 4, 0, true], ['eats dinner', 6, 30, true], ['goes to bed', 8, 30, true], ['is fast asleep', 2, 0, false], ['wakes up', 6, 45, false]];
      const [act, hour, min, pm] = r.pick(acts), who = r.pick(NAMES), c: Clock = { hour, min, pm };
      return { kind, ask: <>{who} {act} at {hm(c)}. <Hl>Is it AM or PM?</Hl></>,
        pic: <DigiPic c={c} ap={false} />,
        ans: { t: 'choice', v: pm ? 'PM' : 'AM', opts: ['AM', 'PM'] }, answer: `${timeText(c)}, ${partOfDay(c)}`,
        steps: [{ text: <>{who} {act} {c.hour === 12 && c.pm ? 'just after noon' : partOfDay(c)}. {pm ? <>After noon is <ApC>PM</ApC></> : <>Before noon is <ApC>AM</ApC></>}: <Ok>{timeText(c)}</Ok>.</>, pic: <DigiPic c={c} /> }] };
    }
    case 'noonMid': {
      const pm = r.int(0, 1) === 1, c: Clock = { hour: 12, min: 0, pm };
      return { kind, ask: <><Hl>12:00 {pm ? 'PM' : 'AM'} is noon or midnight?</Hl></>,
        pic: <DigiPic c={c} />,
        ans: { t: 'choice', v: pm ? 'noon' : 'midnight', opts: ['noon', 'midnight'] }, answer: pm ? '12:00 PM = noon' : '12:00 AM = midnight',
        steps: [{ text: pm ? <>12:00 PM is the middle of the day: <Ok>noon</Ok>. One minute later it is 12:01 PM, after noon.</> : <>12:00 AM is the middle of the night: <Ok>midnight</Ok>. A new day starts, in the AM.</>, pic: <DigiPic c={c} /> }] };
    }
    case 'later': {
      const c: Clock = { hour: r.int(1, 11), min: r.int(0, 11) * 5, pm: false };
      const add = lv >= 2 ? r.pick([30, 60, 90, 15]) : r.pick([60, 30]);
      const tot = c.hour * 60 + c.min + add, e: Clock = { hour: ((Math.floor(tot / 60) - 1) % 12) + 1, min: tot % 60, pm: false };
      const right = hm(e);
      const o = opts(r, right, [hm({ hour: e.hour, min: c.min }), hm({ hour: c.hour, min: (c.min + add) % 60 }), hm({ hour: (e.hour % 12) + 1, min: e.min })]);
      const words = add === 60 ? '1 hour' : add === 90 ? '1 hour and 30 minutes' : `${add} minutes`;
      return { kind, ask: <>It is {hm(c)}. <Hl>What time will it be {words} later?</Hl></>,
        pic: <ClockPic c={c} />,
        ans: { t: 'choice', v: right, opts: o }, answer: `${hm(c)} + ${words} = ${right}`,
        steps: [{ text: add >= 60
          ? <>{add === 90 ? <>1 hour later: <HourC>{hm({ hour: (c.hour % 12) + 1, min: c.min })}</HourC>. Then 30 minutes more: <Ok>{right}</Ok>.</> : <>1 hour later the short hand moves to the next number; the minutes stay the same: <Ok>{right}</Ok>.</>}</>
          : <>The long orange hand moves {add / 5} numbers ({add} minutes){c.min + add >= 60 ? <>, past 12 into the next hour</> : null}: <Ok>{right}</Ok>.</>,
          pic: <MtRow><ClockPic c={c} size={120} /><span className="text-zinc-400">→</span><ClockPic c={e} size={120} /></MtRow> }] };
    }
    case 'mil12to24': {
      // (PM times: typed; AM ones: chosen — their 0 in front is the trap)
      const c: Clock = { hour: r.int(1, 12), min: r.int(0, 11) * 5, pm: lv >= 3 ? r.int(0, 2) > 0 : true };
      const steps = [{ text: <>{c.pm ? (c.hour === 12 ? <>12 PM is noon: the hour stays <MilC>12</MilC>.</> : <>PM: add 12 to the hour. <HourC>{c.hour}</HourC> + 12 = <MilC>{c.hour + 12}</MilC>.</>) : c.hour === 12 ? <>12 AM is midnight: the hour is <MilC>00</MilC>.</> : <>AM: the hour stays {c.hour}, written with two digits: <MilC>{pad2(c.hour)}</MilC>.</>} Then the minutes: <Ok>{milText(c)}</Ok>, &quot;{milWords(c)}&quot;.</>, pic: <MtRow><DigiPic c={c} /><span className="text-zinc-400">→</span><MilPic c={c} /></MtRow> }];
      if (c.pm) return { kind, ask: <>Write <b>{timeText(c)}</b> in 24-hour time. <Hl>Type the four digits.</Hl></>,
        pic: <DigiPic c={c} />, ans: { t: 'num', v: Number(milText(c)) }, answer: `${timeText(c)} = ${milText(c)} hours`, steps };
      const right = milText(c);
      return { kind, ask: <><Hl>Which is {timeText(c)} in 24-hour time?</Hl></>,
        pic: <DigiPic c={c} />,
        ans: { t: 'choice', v: right, opts: opts(r, right, [`${c.hour === 12 ? 12 : c.hour}${pad2(c.min)}`, `${pad2(mil24({ ...c, pm: true }))}${pad2(c.min)}`, `${pad2(c.hour === 12 ? 0 : c.hour)}${pad2((c.min + 30) % 60)}`]) },
        answer: `${timeText(c)} = ${right} hours`, steps };
    }
    case 'mil24to12': {
      const c: Clock = { hour: r.int(1, 12), min: r.int(0, 11) * 5, pm: r.int(0, 3) > 0 };
      const right = timeText(c), h = mil24(c);
      // (the trap: 16 read as 6)
      const o = opts(r, right, [timeText({ ...c, pm: !c.pm }), h >= 13 ? timeText({ ...c, hour: h % 10 === 0 ? 10 : h % 10 }) : timeText({ ...c, hour: (c.hour % 12) + 1 }), h >= 13 ? `${h}:${pad2(c.min)}` : timeText({ ...c, min: (c.min + 30) % 60 })]);
      return { kind, ask: <>A clock shows <MilC>{milText(c)} hours</MilC>. <Hl>What time is it on a 12-hour clock?</Hl></>,
        pic: <MilPic c={c} />,
        ans: { t: 'choice', v: right, opts: o }, answer: `${milText(c)} = ${right}`,
        steps: [{ text: h >= 13 ? <>The hour {h} is more than 12: take 12 away. {h} − 12 = <HourC>{c.hour}</HourC>, and it is <ApC>PM</ApC>: <Ok>{right}</Ok>.</> : h === 12 ? <>12 is noon: <Ok>{right}</Ok>.</> : h === 0 ? <>00 is midnight, 12 AM: <Ok>{right}</Ok>.</> : <>The hour {pad2(h)} is less than 12: it is the morning, <ApC>AM</ApC>: <Ok>{right}</Ok>.</>,
          pic: <MtRow><MilPic c={c} /><span className="text-zinc-400">→</span><DigiPic c={c} /></MtRow> }] };
    }
  }
}

// (it. 1251, Custom) a question of these coins, of this clock (`a`: the hour, `b`: the minutes), or the one that came from a seed (`a`, at the level `b`). The clock's maker takes the
// numbers in the order in which it would have drawn them; the answers to pick from are mixed by `r`
export function mtOf({ k, a, b }: { k: MtKind | 'coins'; a: number; b: number }, { coins = [], mixed = false, r = freshRng() }: { coins?: Coin[]; mixed?: boolean; r?: Rng } = {}): ProbQ {
  if (k === 'coins') {
    const cs = sortBig(coins), shown = mixed ? r.shuffle(cs) : cs;
    return cs.includes('dollar') ? dollarQ(cs, shown) : cs.length > 1 && new Set(cs).size === 1 ? sameQ(cs[0], cs.length) : mixQ(cs, shown);
  }
  if (k !== 'readClock' && k !== 'minutes' && k !== 'hourHand') return makeMt(k, rngOf(a), b);
  const l = [a, b / 5, 0]; let i = 0;
  return makeMt(k, { int: () => l[i++] ?? 0, shuffle: x => r.shuffle(x), pick: x => x[0] }, 2);
}

export const MT_LEVELS: { id: string; label: string; color: string; kinds: MtKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['coinValue', 'countSame', 'hourHand', 'minutes'], lv: 0, what: 'coins, counting by 5s and 10s, the hour, the minutes' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['countMix', 'countDollar', 'readClock', 'digitalHands', 'ampm'], lv: 1, what: 'mixed coins, a dollar, reading clocks, AM and PM' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['dollarForm', 'fewest', 'change', 'readClock', 'sayDigital', 'later', 'mil12to24'], lv: 2, what: '$ and ¢, fewest coins, change, later, 24-hour time' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['moreMoney', 'enough', 'change', 'readClock', 'noonMid', 'later', 'mil12to24', 'mil24to12'], lv: 3, what: 'everything: tricky coins, noon and midnight, 24-hour time both ways' },
];
