"use client";

// (it. 1223) the lessons of Percent Change, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with
// the questions of chModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { pn } from '../model/pcModel';
import { A_C, ChangeFig, M_C, P_C, PartFig, RowsFig, W_C, YearsFig, pcRoom, usd, type Change, type ChangeLook, type Loan, type PartLook, type RowsLook, type YearsLook } from '../../operations/grade6/pcGeo';
import { barOf } from '../../operations/grade6/PercentsBoard';
import { billOf, movedOf, saleOf } from '../../operations/grade7/ChangeBoard';

const ch = (e: Change) => function Pic(s: ChangeLook) { return <ChangeFig e={e} s={s} {...pcRoom()} />; }, left = (p: number, W: number) => function Pic(s: PartLook) { return <PartFig e={barOf({ p, W }, true)} s={s} {...pcRoom()} />; }, years = (e: Loan) => function Pic(s: YearsLook) { return <YearsFig e={e} s={s} {...pcRoom()} />; };
const rows = (a: [string, number][]) => function Pic(s: RowsLook) { return <RowsFig rows={a.map(([t, v], i) => ({ t, v, say: usd(v), c: [W_C, t.includes('more') ? A_C : M_C, P_C][i] }))} s={s} {...pcRoom()} />; };
const SALE = saleOf({ old: 40, pc: 25 }), TIP: Change = { old: 50, pcs: [{ pc: 20 }], money: true, names: ['the food', 'with the tip'] }, UP: Change = { old: 60, pcs: [{ pc: 50 }], money: true, names: ['the store pays', 'you pay'] }, L: Loan = { P: 200, r: 5, y: 3 };
export const CH_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ch1', examples: [], g8: ['off', 'sale'], plv: 0, part: 'basic', title: 'A sale', sub: 'The old price is 100%', pages: () => [
    { text: <>A jacket costs $40, and today it is 25% off. The old price is all of it, 100%. Let’s mark the 25%.</>, pic: <DrawMove<ChangeLook> cues={[['mark', { cut: 1 }]]} draw={ch(SALE)} /> },
    { text: <>How much is that? 0.25 times 40 is 10. So 10 dollars go away: that is the <b>discount</b>.</>, pic: <DrawMove<ChangeLook> from={{ cut: 1 }} cues={[['10', { t: 1 }]]} draw={ch(SALE)} />, work: [pn('0.25 · [40] = ~10~', '10')] },
    { text: <>Take it off: 40 minus 10 is 30. You pay $30.</>, pic: <DrawMove<ChangeLook> from={{ cut: 1, t: 1 }} cues={[['Take', { go: 1 }], ['is', { n: 1 }]]} draw={ch(SALE)} />, work: [pn('[$40] − ~$10~ = <$30>', '$30', true)] },
  ] },
  { id: 'ch2', examples: [], g8: ['tip', 'up'], plv: 0, part: 'basic', title: 'More on top', sub: 'Tips, and prices that go up', pages: () => [
    { text: <>A dinner costs $50, and you leave a tip of 20%. That is a part of the $50, and it comes on top.</>, pic: <DrawMove<ChangeLook> cues={[['comes', { go: 1 }]]} draw={ch(TIP)} /> },
    { text: <>0.2 times 50 is 10. So all together it is 60 dollars.</>, pic: <DrawMove<ChangeLook> from={{ go: 1 }} cues={[['10', { t: 1 }], ['60', { n: 1 }]]} draw={ch(TIP)} />, work: [pn('0.2 · [50] = ^10^', '10'), pn('[$50] + ^$10^ = <$60>', '60', true)] },
  ] },
  { id: 'ch3', examples: [], g8: ['factor', 'sale'], plv: 1, part: 'basic', title: 'All in one step', sub: 'What is left, or what it makes', pages: () => [
    { text: <>With 25% off, how much is left? 100% minus 25% is 75%. So we can take 75% of the price at once.</>, pic: <DrawMove<ChangeLook> from={{ cut: 1 }} cues={[['left', { go: 1 }]]} draw={ch(SALE)} />, work: [pn('100% − ~25%~ = <75%>', '75%')] },
    { text: <>0.75 times 40 is 30. It is the same as before, but only one step.</>, pic: <DrawMove<ChangeLook> from={{ cut: 1, go: 1 }} cues={[['is', { n: 1 }]]} draw={ch(SALE)} />, work: [pn('0.75 · [40] = <30>', '30', true)] },
    { text: <>And 20% more? That makes 120%, and as a decimal 1.2. So 1.2 times 50 is 60.</>, pic: <DrawMove<ChangeLook> cues={[['makes', { go: 1 }], ['is', { n: 1 }]]} draw={ch(TIP)} />, work: [pn('100% + ^20%^ = <120%>', '120%'), pn('1.2 · [50] = <60>', '60', true)] },
  ] },
  { id: 'ch4', examples: [], g8: ['bill'], plv: 1, part: 'basic', title: 'Tip and tax', sub: 'Both of the food', pages: () => [
    { text: <>A dinner costs $60. On top there is a tip of 20% and a tax of 5%. Both are percents of the food.</>, pic: <DrawMove<ChangeLook> cues={[['top', { go: 1 }]]} draw={ch(billOf({ food: 60, tip: 20, tax: 5 }))} /> },
    { text: <>The tip is 12 dollars, the tax is 3. Add them: 60 plus 12 plus 3 is 75.</>, pic: <DrawMove<ChangeLook> from={{ go: 1 }} cues={[['tip', { t: 1 }], ['is', {}], ['is', { n: 1 }]]} draw={ch(billOf({ food: 60, tip: 20, tax: 5 }))} />, work: [pn('0.2 · [60] = ^12^', '12'), pn('0.05 · [60] = {3}', '3'), pn('[60] + ^12^ + {3} = <75>', '75', true)] },
    { text: <>Or at once: 100% and 20% and 5% make 125%. 1.25 times 60 is 75.</>, pic: <DrawMove<ChangeLook> from={{ go: 1, t: 1, n: 1 }} draw={ch(billOf({ food: 60, tip: 20, tax: 5 }))} />, work: [pn('1.25 · [60] = <75>', '75', true)] },
  ] },
  { id: 'ch5', examples: [], g8: ['more'], plv: 1, part: 'basic', title: 'How many percent more?', sub: 'The change over the old one', pages: () => [
    { text: <>A club had 40 members, and now it has 50. How many percent more is that? First the change: 10 more.</>, pic: <DrawMove<ChangeLook> from={{ hp: 1 }} cues={[['now', { go: 1, n: 1 }], ['change', { t: 1 }]]} draw={ch(movedOf({ old: 40, pc: 25 }))} />, work: [pn('<50> − [40] = ^10^', '10')] },
    { text: <>Compare it with the old number, 40. The piece fits 4 times into it, so it is a quarter: 25%.</>, pic: <DrawMove<ChangeLook> from={{ hp: 1, go: 1, n: 1, t: 1 }} cues={[['fits', { fit: 1 }], ['quarter', { fit: 0, hp: 0 }]]} draw={ch(movedOf({ old: 40, pc: 25 }))} />, work: [pn('^10^ ÷ [40] = 0.25', 'quarter'), pn('^25%^ more', '25%', true)] },
    { text: <>And back from 50 to 40? It is 10 less, but now the old number is 50. 10 of 50 is only 20%!</>, pic: <DrawMove<ChangeLook> from={{ hp: 1 }} cues={[['back', { go: 1, n: 1 }], ['less', { cut: 1, t: 1 }], ['20%', { hp: 0 }]]} draw={ch(movedOf({ old: 50, pc: -20 }))} />, work: [pn('~10~ ÷ [50] = 0.2', '50'), pn('~20%~ less', '20%', true)] },
  ] },
  { id: 'ch6', examples: [], g8: ['year'], plv: 1, part: 'basic', title: 'Interest', sub: 'Every year the same', pages: () => [
    { text: <>You put $200 in a bank, and every year the bank pays you 5% of it. That is called <b>interest</b>.</>, pic: <DrawMove<YearsLook> draw={years(L)} /> },
    { text: <>After one year it is 5% of 200, that is 10 dollars more. And the next year the same again.</>, pic: <DrawMove<YearsLook> cues={[['one', { y: 1 }], ['10', { one: 1 }], ['again', { y: 2, one: 0 }]]} draw={years(L)} />, work: [pn('0.05 · [200] = {10}', '10')] },
    { text: <>After three years it is 3 times 10, 30 dollars. With your own money you have $230.</>, pic: <DrawMove<YearsLook> from={{ y: 2 }} cues={[['three', { y: 3 }], ['30', { t: 1 }], ['With', { n: 1 }]]} draw={years(L)} />, work: [pn('I = [200] · {0.05} · 3 = {30}', '30', true), pn('[200] + {30} = <230>', '$230')] },
  ] },
  // ——— Advanced ———
  { id: 'ch7', examples: [], g8: ['was'], plv: 2, part: 'advanced', title: 'Before the sale', sub: 'The old price is not known', pages: () => [
    { text: <>Shoes cost $32, after 20% off. What was the old price? 20% are gone, so 32 dollars are 80%.</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1, hw: 1, hp: 1 }} cues={[['80%', { hp: 0, cut: 1 }]]} draw={left(80, 40)} />, work: [pn('<80%> = <$32>', '80%')] },
    { text: <>80% are 8 pieces of 10%, so one piece is 4. Ten pieces are 40: the old price was $40.</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1, hw: 1, cut: 1 }} cues={[['one', { one: 1 }], ['40', { hw: 0 }]]} draw={left(80, 40)} />, work: [pn('{10%} = 32 ÷ 8 = {4}', '4'), pn('[100%] = [$40]', '$40', true)] },
    { text: <>The trap: 20% of 32, put back on top. That makes only $38.40! The 20% belong to the old price.</>, pic: <SheetMove lines={['0.2 · 32 = 6.4', '32 + 6.4 = 38.4']} cues={['trap', 'back', 'belong']} bad={0} />, work: [pn('32 ÷ 0.8 = 40 ✓', 'old', true)] },
  ] },
  { id: 'ch8', examples: [], g8: ['markup'], plv: 2, part: 'advanced', title: 'What a store adds', sub: 'The markup', pages: () => [
    { text: <>A store buys a helmet for $60, and sells it for 50% more. What the store adds is called the <b>markup</b>.</>, pic: <DrawMove<ChangeLook> cues={[['sells', { go: 1 }]]} draw={ch(UP)} /> },
    { text: <>Half of 60 is 30, so you pay 90 dollars. Or at once: 1.5 times 60.</>, pic: <DrawMove<ChangeLook> from={{ go: 1 }} cues={[['30', { t: 1 }], ['90', { n: 1 }]]} draw={ch(UP)} />, work: [pn('0.5 · [60] = ^30^', '30'), pn('1.5 · [60] = <90>', '60', true)] },
  ] },
  { id: 'ch9', examples: [], g8: ['error'], plv: 2, part: 'advanced', title: 'How far off?', sub: 'The percent error', pages: () => [
    { text: <>There are 80 beans in a jar. Mia guessed 60. How far off is she? 20 too few.</>, pic: <DrawMove<ChangeLook> from={{ hp: 1 }} cues={[['guessed', { go: 1, n: 1 }], ['20', { cut: 1, t: 1 }]]} draw={ch(movedOf({ old: 80, pc: -25 }, ['really', 'the guess']))} />, work: [pn('[80] − <60> = ~20~', '20')] },
    { text: <>Is that a lot? Compare it with the real number: 20 of 80 is a quarter. So she is 25% off.</>, pic: <DrawMove<ChangeLook> from={{ hp: 1, go: 1, n: 1, cut: 1, t: 1 }} cues={[['So', { hp: 0 }]]} draw={ch(movedOf({ old: 80, pc: -25 }, ['really', 'the guess']))} />, work: [pn('~20~ ÷ [80] = 0.25', 'quarter'), pn('~25%~ off', '25%', true)] },
    { text: <>With 100 instead of 60, she would also be 25% off. Too many or too few: only how far counts.</>, pic: <DrawMove<ChangeLook> from={{ hp: 1 }} cues={[['100', { go: 1, n: 1 }], ['off', { t: 1, hp: 0 }]]} draw={ch(movedOf({ old: 80, pc: 25 }, ['really', 'the guess']))} />, work: [pn('^20^ ÷ [80] = 0.25', '25%')] },
  ] },
  { id: 'ch10', examples: [], g8: ['two', 'updown'], plv: 3, part: 'advanced', title: 'One after the other', sub: 'Up 50%, then down 50%', pages: () => [
    { text: <>A price is $100. It goes up by 50%, to 150. Then it goes down by 50%. Is it 100 again?</>, pic: <DrawMove<RowsLook> from={{ k: 1 }} cues={[['up', { k: 2 }]]} draw={rows([['at first', 100], ['50% more', 150], ['then 50% less', 75]])} />, work: [pn('1.5 · [100] = 150', '150')] },
    { text: <>No! The second 50% belong to 150, and half of 150 is 75.</>, pic: <DrawMove<RowsLook> from={{ k: 2 }} cues={[['is', { k: 3 }]]} draw={rows([['at first', 100], ['50% more', 150], ['then 50% less', 75]])} />, work: [pn('0.5 · 150 = <75>', '75', true)] },
    { text: <>Two sales, 20% and then 10%, are not 30% together. From 100 to 80, and then 10% of 80 off: 72.</>, pic: <DrawMove<RowsLook> from={{ k: 1 }} cues={[['80', { k: 2 }], ['72', { k: 3 }]]} draw={rows([['at first', 100], ['20% off', 80], ['then 10% off', 72]])} />, work: [pn('0.8 · [100] = 80', '80'), pn('0.9 · 80 = <72>', '72', true)] },
  ] },
  { id: 'ch11', examples: [], g8: ['rate', 'best'], plv: 3, part: 'advanced', title: 'The better deal', sub: 'Dollars, or percents?', pages: () => [
    { text: <>A game costs $60. What is better: 20% off, or $10 off? You have to know how much 20% is.</>, pic: <DrawMove<RowsLook> from={{ k: 0 }} cues={[['costs', { k: 1 }]]} draw={rows([['the price', 60]])} /> },
    { text: <>20% of 60 is 12. That is more than 10, so 20% off is better. But for a $40 game it is only 8!</>, pic: <DrawMove<ChangeLook> cues={[['12', { cut: 1, t: 1 }], ['better', { go: 1, n: 1 }]]} draw={ch(saleOf({ old: 60, pc: 20 }))} />, work: [pn('0.2 · [60] = ~12~', '12'), pn('0.2 · [40] = ~8~', '8')] },
    { text: <>It is the same with a bank. $200 gave 30 dollars in 3 years, so 10 a year. 10 of 200 is 5%.</>, pic: <DrawMove<YearsLook> cues={[['years', { y: 3, t: 1 }]]} draw={years(L)} />, work: [pn('{30} ÷ 3 = {10}', '10'), pn('{10} ÷ [200] = {5%}', '5%', true)] },
  ] },
  { id: 'ch12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: from 40 to 50, and somebody divides by 50. But we compare with the old number, 40.</>, pic: <SheetMove lines={['50 − 40 = 10', '10 ÷ 50 = 20%']} cues={['first', 'divides', 'compare']} bad={1} />, work: [pn('10 ÷ [40] = <25%>', 'old', true)] },
    { text: <>The second trap: the discount is not the price. 25% of 40 is what goes away!</>, pic: <SheetMove lines={['0.25 · 40 = 10', 'you pay $10']} cues={['second', 'price', 'away']} bad={1} />, work: [pn('40 − 10 = 30', 'away', true)] },
    { text: <>And the third: two percents of different prices can’t be added. 20% off and 10% off are not 30%.</>, pic: <SheetMove lines={['20% + 10% = 30%', '0.7 · 100 = 70']} cues={['third', 'added', 'not']} bad={0} />, work: [pn('0.9 · 0.8 · 100 = 72', 'not', true)] },
  ] },
];
