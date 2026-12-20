"use client";

// (it. 904, Julian: "in the spirit of what we did so far") Tenths & Hundredths — grade 4 (4.NF.5–7): one whole cut into
// 10 (tenths) and into 100 (hundredths); both together; a decimal as a fraction; the number line; then (Advanced) tenths
// are hundredths too (3/10 + 4/100), comparing (0.5 or 0.45) and money. Every idea shown with the square first. Each
// lesson's Show me / Try it: questions of its kinds (thModel)
import { type LessonDef, rnd } from './lessonExamples';
import { Dec, Grid, HundC, NumLine, PlaceChart, TenthC, ThRow, ThStack } from '../pics/thPics';
import { Fr } from '../pics/efPics';

export const TH_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'th1', examples: [], th: ['readTenths'], plv: 0, part: 'basic', title: 'Tenths', sub: 'One whole cut into 10', pages: () => {
    const t = rnd(2, 8);
    return [
      { text: <>This square is <b>one whole</b>. We cut it into <TenthC>10 equal columns</TenthC>.</>, pic: <Grid t={0} h={0} size={170} lines /> },
      { text: <>Each column is <TenthC>one tenth</TenthC>: <Fr n={1} d={10} color={false} />. We can also write it <Dec t={1} />.</>, pic: <Grid t={1} h={0} size={170} lines /> },
      { text: <><TenthC>{t} columns</TenthC> are <TenthC>{t} tenths</TenthC>: <Fr n={t} d={10} color={false} /> = <Dec t={t} />. The tenths go just after the point.</>, pic: <ThStack><Grid t={t} h={0} size={150} lines /><ThRow><Fr n={t} d={10} big color={false} /> = <Dec t={t} big /></ThRow></ThStack> },
    ];
  } },
  { id: 'th2', examples: [], th: ['readHund'], plv: 0, part: 'basic', title: 'Hundredths', sub: 'One whole cut into 100', pages: () => {
    const h = rnd(3, 8);
    return [
      { text: <>Now we cut the whole into <HundC>100 small squares</HundC>.</>, pic: <Grid t={0} h={0} size={170} /> },
      { text: <>Each small square is <HundC>one hundredth</HundC>: <Fr n={1} d={100} color={false} /> = <Dec t={0} h={1} />. The hundredths take the <b>second</b> place after the point.</>, pic: <Grid t={0} h={1} size={170} /> },
      { text: <><HundC>{h} small squares</HundC>: <Fr n={h} d={100} color={false} /> = <Dec t={0} h={h} />. The 0 keeps the tenths&apos; place: there are no tenths.</>, pic: <ThStack><Grid t={0} h={h} size={150} /><PlaceChart t={0} h={h} /></ThStack> },
    ];
  } },
  { id: 'th3', examples: [], th: ['digits', 'readHund'], plv: 1, part: 'basic', title: 'Tenths and hundredths together', sub: '0.47 = 4 tenths and 7 hundredths', pages: () => [
    { text: <>Here is <Dec t={4} h={7} />. The <TenthC>4</TenthC> is in the tenths&apos; place: <TenthC>4 whole columns</TenthC>.</>, pic: <Grid t={4} h={0} size={160} /> },
    { text: <>The <HundC>7</HundC> is in the hundredths&apos; place: <HundC>7 small squares</HundC> more.</>, pic: <Grid t={4} h={7} size={160} /> },
    { text: <>So <Dec t={4} h={7} /> is <TenthC>4 tenths</TenthC> and <HundC>7 hundredths</HundC>.</>, pic: <ThStack><PlaceChart t={4} h={7} /><Dec t={4} h={7} big /></ThStack> },
  ] },
  { id: 'th4', examples: [], th: ['toFrac', 'fromFrac'], plv: 1, part: 'basic', title: 'Decimal and fraction', sub: '0.47 = 47/100', pages: () => [
    { text: <>Count all the small squares of <Dec t={4} h={7} />: each column has 10, so 4 columns are <HundC>40</HundC>, and 7 more make <HundC>47</HundC>.</>, pic: <Grid t={4} h={7} size={160} lines /> },
    { text: <>47 hundredths: <Dec t={4} h={7} /> = <Fr n={47} d={100} color={false} />.</>, pic: <ThRow><Dec t={4} h={7} big /> = <Fr n={47} d={100} big color={false} /></ThRow> },
    { text: <>And only tenths? <Dec t={6} /> = <Fr n={6} d={10} color={false} />. Or in hundredths: <Fr n={60} d={100} color={false} />. The same amount!</>, pic: <ThRow><Dec t={6} big /> = <Fr n={6} d={10} big color={false} /> = <Fr n={60} d={100} big color={false} /></ThRow> },
  ] },
  { id: 'th5', examples: [], th: ['line'], plv: 1, part: 'basic', title: 'On the number line', sub: 'Between 0 and 1', pages: () => [
    { text: <>From 0 to 1, the number line has <TenthC>10 long steps</TenthC>: the tenths. <Dec t={5} /> is in the middle.</>, pic: <NumLine v={50} w={300} /> },
    { text: <>Each tenth has <HundC>10 short steps</HundC>: the hundredths. 100 short steps from 0 to 1.</>, pic: <NumLine w={300} mark={false} /> },
    { text: <><Dec t={4} h={7} /> is 4 long steps and 7 short ones past 0 — a bit before <Dec t={5} />.</>, pic: <NumLine v={47} w={300} /> },
  ] },
  // ——— Advanced ———
  { id: 'th6', examples: [], th: ['addFrac'], plv: 2, part: 'advanced', title: 'Tenths are hundredths too', sub: '3/10 + 4/100 = 34/100', pages: () => [
    { text: <>One tenth is a whole column: 10 small squares. So <Fr n={3} d={10} color={false} /> = <Fr n={30} d={100} color={false} />.</>, pic: <Grid t={3} h={0} size={160} lines /> },
    { text: <>To add <Fr n={3} d={10} color={false} /> and <Fr n={4} d={100} color={false} />, make both hundredths: <Fr n={30} d={100} color={false} /> + <Fr n={4} d={100} color={false} />.</>, pic: <Grid t={3} h={4} size={160} lines /> },
    { text: <>30 + 4 = 34: <Fr n={34} d={100} color={false} /> = <Dec t={3} h={4} />.</>, pic: <ThRow><Fr n={3} d={10} big color={false} /> + <Fr n={4} d={100} big color={false} /> = <Fr n={34} d={100} big color={false} /></ThRow> },
  ] },
  { id: 'th7', examples: [], th: ['compare'], plv: 3, part: 'advanced', title: 'Compare decimals', sub: '0.5 or 0.45?', pages: () => [
    { text: <>Which is bigger, <b>0.5</b> or <b>0.45</b>? 45 looks bigger than 5… careful!</>, pic: <ThRow>0.5 <span className="text-[#7fbfcc]">?</span> 0.45</ThRow> },
    { text: <>Write both with hundredths: 0.5 = <b>0.50</b>. Now compare 50 hundredths and 45 hundredths.</>, pic: <ThRow><Grid t={5} h={0} size={110} /><Grid t={4} h={5} size={110} /></ThRow> },
    { text: <>50 is more than 45: <b>0.5 &gt; 0.45</b>. More digits does not mean bigger — look at the tenths first!</>, pic: <ThRow>0.50 &gt; 0.45</ThRow> },
  ] },
  { id: 'th8', examples: [], th: ['money'], plv: 3, part: 'advanced', title: 'Decimals and money', sub: '$0.25 = 25 cents', pages: () => [
    { text: <>A dollar is 100 cents. So one cent is <HundC>one hundredth</HundC> of a dollar.</>, pic: <Grid t={0} h={1} size={160} /> },
    { text: <>$0.25 is <TenthC>2 tenths</TenthC> and <HundC>5 hundredths</HundC> of a dollar: 25 hundredths, <b>25 cents</b> — a quarter!</>, pic: <ThStack><Grid t={2} h={5} size={150} /><PlaceChart t={2} h={5} /></ThStack> },
    { text: <>$0.50 is 50 cents: half a dollar. $0.10 is 10 cents: a dime, one tenth of a dollar.</>, pic: <Grid t={5} h={0} size={150} /> },
  ] },
];
