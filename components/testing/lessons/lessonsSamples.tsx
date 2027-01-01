"use client";

// (it. 1235) the lessons of Samples, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of smModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { rngOf } from '../model/probModel';
import { CrowdP, PairP, ShareP, TwinP, runPair } from '../model/smModel';
import { Put } from '../model/poModel';
import { TWINS, crowdOf } from '../../operations/grade7/SamplesBoard';
import type { CrowdLook, Pair, PairLook, Share, ShareLook, TwinLook } from '../../operations/grade7/smGeo';

const C = crowdOf(rngOf(11), 45, 9), C2 = crowdOf(rngOf(23), 45, 9, true), G: Pair = { a: [3, 2, 5, 4, 3, 4, 5, 3, 6, 5], b: [7, 6, 8, 9, 8, 7, 10, 8, 9, 8], names: ['Cats', 'Dogs'], lo: 0, hi: 11, what: 'hours outside' }, RUN = runPair(0), T = TWINS[0];
const crowd = (s: CrowdLook) => <CrowdP c={C} s={s} />, field = (s: CrowdLook) => <CrowdP c={C2} s={{ x: 16, win: 0, rnd: 0, ...s }} />, share = (e: Share) => function Pic(s: ShareLook) { return <ShareP e={e} s={s} />; }, runs = (s: PairLook) => <PairP e={RUN} s={s} />, pair = (s: PairLook) => <PairP e={G} s={{ gap: 0, hop: 0, ...s }} />, twin = (s: TwinLook) => <TwinP e={T} s={s} />;
const S1: Share = { k: 7, n: 20, N: 400 }, S2: Share = { k: 5, n: 25, N: 200 };
export const SM_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'sm1', examples: [], g8: ['who'], plv: 0, part: 'basic', title: 'A few for everyone', sub: 'Population and sample', pages: () => [
    { text: <>Here are 100 children, and we want to know something about all of them. They are the <b>population</b>.</>, pic: <DrawMove<CrowdLook> cues={[['children', { all: 1 }]]} draw={crowd} />, work: [nn('population: [all 100]', 'population')] },
    { text: <>To ask everyone takes too long. So we pick 20 of them, and ask only those. They are the <b>sample</b>.</>, pic: <DrawMove<CrowdLook> from={{ all: 1 }} cues={[['pick', { pick: 1 }]]} draw={crowd} />, work: [nn('sample: [20] of 100', 'sample', true)] },
    { text: <>When we cook soup, we do the same: one spoon tells us how the whole pot tastes. But first we stir!</>, pic: <DrawMove<CrowdLook> from={{ all: 1, pick: 1 }} cues={[['tells', { know: 1 }]]} draw={crowd} />, work: [nn('the spoon: ^the sample^', 'spoon'), nn('the pot: ^the population^', 'pot', true)] },
  ] },
  { id: 'sm2', examples: [], g8: ['rate'], plv: 0, part: 'basic', title: 'The share', sub: 'How many percent of the sample?', pages: () => [
    { text: <>We ask 20 children, and 7 of them have a bike. What share is that?</>, pic: <DrawMove<ShareLook> cues={[['ask', { one: 1 }]]} draw={share({ ...S1, N: 0 })} />, work: [nn('<7> of 20', '7')] },
    { text: <>We divide: 7 divided by 20 is 0.35. That is 35 percent.</>, pic: <DrawMove<ShareLook> from={{ one: 1 }} cues={[['divided', { part: 1 }]]} draw={share({ ...S1, N: 0 })} />, work: [nn('<7> ÷ 20 = 0.35', 'is'), nn('0.35 = ^35%^', 'percent', true)] },
  ] },
  { id: 'sm3', examples: [], g8: ['fair'], plv: 1, part: 'basic', title: 'Is it fair?', sub: 'The same chance for everyone', pages: () => [
    { text: <>Who likes soccer? Somebody asks only at the soccer field. 90 percent say yes!</>, pic: <DrawMove<CrowdLook> from={{ all: 1 }} cues={[['only', { win: 1 }]]} draw={field} />, work: [nn('at the field: {90%}', 'percent')] },
    { text: <>But the ones who don’t like soccer are not there. They have no chance to be asked. This sample is not fair, we say it is <b>biased</b>.</>, pic: <DrawMove<CrowdLook> from={{ all: 1, win: 1 }} draw={field} />, work: [nn('no chance: not fair', 'fair')] },
    { text: <>So we pick them at <b>random</b>, like in a lottery. Now it is 45 percent. And everyone? 45 percent, too!</>, pic: <DrawMove<CrowdLook> from={{ all: 1, win: 1 }} cues={[['random', { rnd: 1 }], ['everyone', { truth: 1 }]]} draw={field} />, work: [nn('at random: ^45%^', 'Now', true)] },
  ] },
  { id: 'sm4', examples: [], g8: ['est'], plv: 1, part: 'basic', title: 'For everyone', sub: 'From the sample to all', pages: () => [
    { text: <>7 of 20 children have a bike. In the whole school there are 400. How many of them have one?</>, pic: <DrawMove<ShareLook> from={{ one: 1, part: 1 }} cues={[['whole', { two: 1 }]]} draw={share(S1)} />, work: [nn('<7> of 20 = {35%}', '20')] },
    { text: <>We think the share is the same. 35 percent of 400 is 140.</>, pic: <DrawMove<ShareLook> from={{ one: 1, part: 1, two: 1 }} cues={[['percent', { ans: 1 }]]} draw={share(S1)} />, work: [nn('0.35 · 400 = ^140^', '140', true)] },
    { text: <>Or faster: 400 is 20 times as many as 20. So it is also 20 times 7. It is an <b>estimate</b>: about 140, not exactly.</>, pic: <DrawMove<ShareLook> from={{ one: 1, part: 1, two: 1, ans: 1 }} draw={share(S1)} />, work: [nn('20 · <7> = ^140^', 'also', true)] },
  ] },
  { id: 'sm5', examples: [], g8: ['size'], plv: 1, part: 'basic', title: 'Again and again', sub: 'Why bigger is better', pages: () => [
    { text: <>We ask 10 children, and write down how many percent say yes. Then another 10. Ten samples, and each says something else!</>, pic: <DrawMove<PairLook> cues={[['another', { a: 1 }]]} draw={runs} />, work: [nn('10 children: [30% to 90%]', 'else')] },
    { text: <>Now we ask 50 every time. The dots stand much closer together.</>, pic: <DrawMove<PairLook> from={{ a: 1 }} cues={[['50', { b: 1 }]]} draw={runs} />, work: [nn('50 children: <50% to 70%>', 'closer')] },
    { text: <>The truth is 60 percent. So a bigger sample is nearer to it. We can trust it more.</>, pic: <DrawMove<PairLook> from={{ a: 1, b: 1 }} cues={[['truth', { truth: 1 }]]} draw={runs} />, work: [nn('bigger: ^closer to the truth^', 'nearer', true)] },
  ] },
  { id: 'sm6', examples: [], g8: ['mid', 'two'], plv: 1, part: 'basic', title: 'Two groups', sub: 'Which has more, and how much?', pages: () => [
    { text: <>Cats and dogs: how many hours are they outside? We put both over the same numbers.</>, pic: <DrawMove<PairLook> cues={[['both', { a: 1, b: 1 }]]} draw={pair} /> },
    { text: <>The dogs stand more to the right. The mean of the cats is 4, the mean of the dogs is 8.</>, pic: <DrawMove<PairLook> from={{ a: 1, b: 1 }} cues={[['mean', { mean: 1 }]]} draw={pair} />, work: [nn('[4] and <8>', '8')] },
    { text: <>8 minus 4 is 4. So on average the dogs are 4 hours more outside.</>, pic: <DrawMove<PairLook> from={{ a: 1, b: 1, mean: 1 }} cues={[['is', { gap: 1 }]]} draw={pair} />, work: [nn('<8> − [4] = ^4^', 'is', true)] },
  ] },
  // ——— Advanced ———
  { id: 'sm7', examples: [], g8: ['vary'], plv: 2, part: 'advanced', title: 'The best estimate', sub: 'The mean of many samples', pages: () => [
    { text: <>Three samples of the same size say: 40 percent, 55 percent and 46 percent. What is true?</>, pic: <Put t="[40%], [55%], [46%]" />, work: [nn('40, 55, 46', 'say')] },
    { text: <>We can’t know it. But their mean is a better estimate than any one of them: 141 divided by 3 is 47.</>, pic: <Put t="[40%], [55%], [46%]: {47%}" />, work: [nn('40 + 55 + 46 = 141', '141'), nn('141 ÷ 3 = ^47^', 'divided', true)] },
  ] },
  { id: 'sm8', examples: [], g8: ['mads'], plv: 2, part: 'advanced', title: 'Is it much?', sub: 'Measured in mean distances', pages: () => [
    { text: <>The two means are 4 apart. Is that much? We look how far the dots are from their own mean: 1 on average.</>, pic: <DrawMove<PairLook> from={{ a: 1, b: 1, mean: 1 }} cues={[['apart', { gap: 1 }]]} draw={pair} />, work: [nn('mean distance: ~1~', 'average')] },
    { text: <>4 divided by 1 is 4. So the means are 4 times that distance apart. The groups almost do not touch!</>, pic: <DrawMove<PairLook> from={{ a: 1, b: 1, mean: 1, gap: 1 }} cues={[['divided', { hop: 1 }]]} draw={pair} />, work: [nn('4 ÷ ~1~ = ^4^', 'divided', true)] },
    { text: <>Less than 1 time would be very little. 2 times or more, and the difference is clear.</>, pic: <DrawMove<PairLook> from={{ a: 1, b: 1, mean: 1, gap: 1, hop: 1 }} draw={pair} />, work: [nn('2 or more: ^clear^', 'clear', true)] },
  ] },
  { id: 'sm9', examples: [], g8: ['boxm', 'boxl'], plv: 2, part: 'advanced', title: 'Two box plots', sub: 'The middle, then the spread', pages: () => [
    { text: <>Two classes wrote the same quiz. Here are their box plots, one over the other.</>, pic: <DrawMove<TwinLook> cues={[['box', { a: 1, b: 1 }]]} draw={twin} /> },
    { text: <>First the medians: 7 and 12. So 7B usually has more points, 5 more.</>, pic: <DrawMove<TwinLook> from={{ a: 1, b: 1 }} cues={[['medians', { med: 1 }], ['more', { gap: 1 }]]} draw={twin} />, work: [nn('{12} − {7} = ^5^', 'more', true)] },
    { text: <>Then the boxes: one is 4 long, the other is 5. In 7B the points are a little more spread out.</>, pic: <DrawMove<TwinLook> from={{ a: 1, b: 1, med: 1, gap: 1 }} cues={[['boxes', { len: 1 }]]} draw={twin} />, work: [nn('~4~ and ~5~ long', 'other')] },
  ] },
  { id: 'sm10', examples: [], g8: ['back'], plv: 3, part: 'advanced', title: 'Fish in a pond', sub: 'Count what we can’t see', pages: () => [
    { text: <>How many fish are in the pond? We catch 40, mark them, and put them back.</>, pic: <Put t="<40> with a mark" />, work: [nn('marked: <40>', 'mark')] },
    { text: <>Later we catch 25, and 5 of them have a mark. That is one fifth.</>, pic: <DrawMove<ShareLook> cues={[['catch', { one: 1 }], ['mark', { part: 1 }]]} draw={share(S2)} />, work: [nn('<5> of 25 = {20%}', 'fifth')] },
    { text: <>So in the whole pond one fifth has a mark, too, and we know that those are 40. Then all together they are 5 times 40: about 200.</>, pic: <DrawMove<ShareLook> from={{ one: 1, part: 1 }} cues={[['whole', { two: 1 }], ['40', { ans: 1 }]]} draw={share(S2)} />, work: [nn('5 · <40> = ^200^', 'times', true)] },
  ] },
  { id: 'sm11', examples: [], g8: ['say'], plv: 3, part: 'advanced', title: 'What can we say?', sub: 'About, never exactly', pages: () => [
    { text: <>50 of 800 students, picked at random. 40 percent of them play an instrument. Then we can say: about 40 percent of all 800.</>, pic: <Put t="[50] of 800: <40%>" />, work: [nn('^about 40% of all^', 'about', true)] },
    { text: <>We can’t say: exactly 320 students. A sample is never exact.</>, pic: <Put t="not exactly, about" />, work: [nn('not: exactly 320', 'exactly')] },
    { text: <>And if all 50 are from the school band? Then it tells us nothing about the whole school. The others had no chance.</>, pic: <Put t="only the band: not fair" />, work: [nn('not at random: ^nothing^', 'nothing', true)] },
  ] },
  { id: 'sm12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: 9 of 20 say yes, and somebody thinks all the others in the school say no. But nobody asked them!</>, pic: <SheetMove lines={['9 say yes, 291 say no', 'so 9 of 300']} cues={['yes', 'thinks', 'But']} bad={0} />, work: [nn('45% of 300 = ^135^', 'asked', true)] },
    { text: <>The second trap: the share is right, but then somebody takes it of the 20 again, not of all 300.</>, pic: <SheetMove lines={['9 ÷ 20 = 0.45', '0.45 · 20 = 9']} cues={['share', 'takes', 'not']} bad={1} />, work: [nn('0.45 · 300 = ^135^', '300', true)] },
    { text: <>And the third: the means are 8 apart, the mean distance is 2. Somebody multiplies. But we ask how often 2 goes into 8!</>, pic: <SheetMove lines={['18 − 10 = 8', '8 · 2 = 16 times']} cues={['means', 'multiplies', 'But']} bad={1} />, work: [nn('8 ÷ 2 = ^4^ times', 'goes', true)] },
  ] },
];
