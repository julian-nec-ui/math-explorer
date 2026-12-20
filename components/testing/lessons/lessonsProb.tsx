"use client";

// (it. 367, Julian) Probability — grade 7 in the US (7.SP.5–8): what a probability is (a number from 0 to 1: the ones we
// want out of all), the scale from impossible to certain, "not", a die and the sample space; then two things at once:
// OR (add), AND (a table of results, multiply), a tree, and the experimental probability (try it many times).
// The pictures (probPics) count in step with the voice, as everywhere ("Let's count them: 1, 2, 3.").
// (it. 368) Show me and Try it: worked examples and exercises of each lesson's kinds (`prob`, see probModel)
import { type LessonDef, rnd } from './lessonExamples';
import { countWords as countTo } from './lessonCount';
import { Frac } from '../pics/lessonPics';
import { Bag, Bars, type Br, COL, Coin, Dice, Flips, GOLD, K, OK, P, Row, Scale, Table, Tree, TXT, bagOf, f, shuffle, simpler, tint, type Cn } from '../pics/probPics';


const RAW_LESSONS: LessonDef[] = [
  { id: 'p1', examples: [], prob: ['one'], plv: 0, part: 'basic', title: 'What probability is', sub: 'One ball out of two', pages: () => {
    const balls: Cn[] = ['green', 'white'];
    const out = rnd(0, 1);
    return [
      { text: <>A jar has <b>2 balls</b>: one <K c="green">green</K> and one <K c="white">white</K>. Let&apos;s count them: {countTo(2)}</>, pic: <Bag balls={balls} cAll={0} /> },
      { text: <>We close our eyes and pick one. Each ball has the <b>same chance</b> to come out: the green one or the white one. This time, it is the {out ? 'white' : 'green'} one.</>, pic: <Bag balls={balls} pick={out} /> },
      { text: <>The <b>probability</b> of picking <K c="green">green</K> is the green balls out of all the balls: <b>1/2</b>. We say <b>1 out of 2</b>, and we write it P (green) = 1/2.</>, pic: <span className="flex items-center gap-5"><Bag balls={balls} hl={['green']} group={false} /><Row><P what="green" c="green" /> = <Frac n={1} d={2} c={TXT.green} big /></Row></span> },
      { text: <>A probability is a number from <b>0</b> to <b>1</b>. 1/2 = 0.5 = 50%: green comes out about <b>half the time</b>.</>, pic: <Row><Frac n={1} d={2} c={TXT.green} /> = <span>0.5</span> = <span style={{ color: GOLD }}>50%</span></Row> },
    ];
  } },
  { id: 'p2', examples: [], prob: ['one'], plv: 1, part: 'basic', title: 'More balls', sub: 'The ones we want out of all', pages: () => {
    const n = rnd(5, 8), g = rnd(2, n - 2), r = n - g;
    const balls = shuffle(bagOf([['green', g], ['red', r]]));
    const more = g > r ? <><K c="green">green</K> is more likely</> : g < r ? <><K c="red">red</K> is more likely</> : <>they are just as likely</>;
    return [
      { text: <>This jar has more balls. Let&apos;s count all of them: {countTo(n)}</>, pic: <Bag balls={balls} cAll={0} /> },
      { text: <>Now only the <K c="green">green</K> ones. Let&apos;s count them: {countTo(g)}</>, pic: <Bag balls={balls} cOf={{ c: ['green'], g: 0 }} /> },
      { text: <>P (green) = the green balls out of all the balls: <b>{f(g, n)}</b>{simpler(g, n)}.</>, pic: <span className="flex flex-wrap items-center justify-center gap-5"><Bag balls={balls} hl={['green']} /><Row><P what="green" c="green" /> = <Frac n={g} d={n} c={TXT.green} big /></Row></span> },
      { text: <>And <K c="red">red</K>? There {r === 1 ? 'is 1 red ball' : `are ${r} red balls`}: P (red) = <b>{f(r, n)}</b>{simpler(r, n)}.</>, pic: <span className="flex flex-wrap items-center justify-center gap-5"><Bag balls={balls} hl={['red']} /><Row><P what="red" c="red" /> = <Frac n={r} d={n} c={TXT.red} big /></Row></span> },
      { text: <>The bigger the probability, the more often it happens: {f(g, n)} {g > r ? '>' : g < r ? '<' : '='} {f(r, n)}, so {more}.</>, pic: <Row><Frac n={g} d={n} c={TXT.green} /> {g > r ? '>' : g < r ? '<' : '='} <Frac n={r} d={n} c={TXT.red} /></Row> },
    ];
  } },
  { id: 'p3', examples: [], prob: ['scale'], plv: 1, part: 'basic', title: 'Impossible to certain', sub: 'The probability line from 0 to 1', pages: () => [
    { text: <>A jar with only <K c="green">green</K> balls: green is sure to come out. P (green) = 4/4 = <b>1</b>: <b>certain</b>.</>, pic: <span className="flex flex-col items-center gap-2"><Bag balls={bagOf([['green', 4]])} /><Scale marks={[{ v: 1, t: 'green', c: TXT.green }]} /></span> },
    { text: <>Can we pick a <K c="red">red</K> one from it? No, there are none: P (red) = 0/4 = <b>0</b>: <b>impossible</b>.</>, pic: <span className="flex flex-col items-center gap-2"><Bag balls={bagOf([['green', 4]])} /><Scale marks={[{ v: 1, t: 'green', c: TXT.green }, { v: 0, t: 'red', c: TXT.red }]} /></span> },
    { text: <>Half <K c="green">green</K>, half <K c="white">white</K>: P (green) = 2/4 = <b>1/2</b>, right in the middle. Green is just as likely as not.</>, pic: <span className="flex flex-col items-center gap-2"><Bag balls={['green', 'white', 'white', 'green']} hl={['green']} /><Scale marks={[{ v: 0.5, t: '1/2', c: TXT.green }]} /></span> },
    { text: <>Every probability is somewhere on this line. Near 0 it is <b>unlikely</b>: 1/10 of the time. Near 1 it is <b>likely</b>: 9/10 of the time.</>, pic: <Scale marks={[{ v: 0.1, t: '1/10', c: '#fb923c' }, { v: 0.9, t: '9/10', c: OK }]} /> },
  ] },
  { id: 'p4', examples: [], prob: ['not'], plv: 1, part: 'basic', title: 'Not green', sub: 'P (not A) = 1 − P (A)', pages: () => {
    const n = rnd(5, 8), g = rnd(2, 3), o = n - g;
    const rest = bagOf([['blue', Math.ceil(o / 2)], ['yellow', Math.floor(o / 2)]]);
    const balls = shuffle([...bagOf([['green', g]]), ...rest]);
    return [
      { text: <>{n} balls, {g} of them <K c="green">green</K>: P (green) = <b>{f(g, n)}</b>.</>, pic: <span className="flex flex-wrap items-center justify-center gap-5"><Bag balls={balls} hl={['green']} /><Row><P what="green" c="green" /> = <Frac n={g} d={n} c={TXT.green} big /></Row></span> },
      { text: <>What about <b>not green</b>? Let&apos;s count the balls that are not green: {countTo(o)}</>, pic: <Bag balls={balls} cOf={{ c: ['blue', 'yellow'], g: 0 }} /> },
      { text: <>P (not green) = <b>{f(o, n)}</b>. Together they make every ball: {f(g, n)} + {f(o, n)} = {f(n, n)} = <b>1</b>.</>, pic: <Row><Frac n={g} d={n} c={TXT.green} /> + <Frac n={o} d={n} c={GOLD} /> = <Frac n={n} d={n} /> = <span className="text-white">1</span></Row> },
      { text: <>So P (not green) = 1 − P (green) = 1 − {f(g, n)} = <b>{f(o, n)}</b>. When we know one, we know the other.</>, pic: <Row><span className="text-white">1</span> − <Frac n={g} d={n} c={TXT.green} /> = <Frac n={o} d={n} c={GOLD} /></Row> },
    ];
  } },
  { id: 'p5', examples: [], prob: ['die'], plv: 1, part: 'basic', title: 'A die', sub: 'Every result: the sample space', pages: () => [
    { text: <>A die has 6 faces. Let&apos;s count them: {countTo(6)} Each face has the same chance: P (each one) = <b>1/6</b>.</>, pic: <Dice cAll={0} /> },
    { text: <>P (an even number)? The even faces are 2, 4 and 6. Let&apos;s count them: {countTo(3)} So P (even) = <b>3/6 = 1/2</b>.</>, pic: <Dice hit={v => v % 2 === 0} cHit={0} /> },
    { text: <>P (a number bigger than 4)? Only 5 and 6. Let&apos;s count them: {countTo(2)} So P (bigger than 4) = <b>2/6 = 1/3</b>.</>, pic: <Dice hit={v => v > 4} cHit={0} /> },
    { text: <>All the results that can happen are the <b>sample space</b>: here 1 to 6. A probability is always the results we want out of all the results.</>, pic: <span className="flex flex-col items-center gap-3"><Dice /><Row><span className="text-[1.05rem]" style={{ color: GOLD }}>P</span> = <Frac n="results we want" d="all the results" /></Row></span> },
  ] },
  { id: 'p6', examples: [], prob: ['or'], plv: 1, part: 'advanced', title: 'Green or red', sub: 'OR: add the chances', pages: () => {
    const g = rnd(1, 3), r = rnd(2, 3), b = rnd(2, 3), n = g + r + b;
    const balls = shuffle(bagOf([['green', g], ['red', r], ['blue', b]]));
    return [
      { text: <>This jar: {g} <K c="green">green</K>, {r} <K c="red">red</K> and {b} <K c="blue">blue</K>. Let&apos;s count all of them: {countTo(n)}</>, pic: <Bag balls={balls} cAll={0} /> },
      { text: <>P (green <b>or</b> red): a green ball is good for us, and a red one too. Let&apos;s count them: {countTo(g + r)}</>, pic: <Bag balls={balls} cOf={{ c: ['green', 'red'], g: 0 }} /> },
      { text: <>So P (green or red) = <b>{f(g + r, n)}</b>. A ball can&apos;t be green and red at once, so we just add: {f(g, n)} + {f(r, n)} = {f(g + r, n)}.</>, pic: <Row><Frac n={g} d={n} c={TXT.green} /> + <Frac n={r} d={n} c={TXT.red} /> = <Frac n={g + r} d={n} c={GOLD} /></Row> },
      { text: <>Or with <b>not</b>: green or red means not blue! 1 − {f(b, n)} = <b>{f(g + r, n)}</b>. The same answer.</>, pic: <span className="flex flex-wrap items-center justify-center gap-5"><Bag balls={balls} hl={['green', 'red']} /><Row><span className="text-white">1</span> − <Frac n={b} d={n} c={TXT.blue} /> = <Frac n={g + r} d={n} c={GOLD} /></Row></span> },
    ];
  } },
  { id: 'p7', examples: [], prob: ['and'], plv: 1, part: 'advanced', title: 'Two coins', sub: 'AND: a table of results', pages: () => [
    { text: <>We toss <b>two coins</b>. Each one lands on heads, H, or tails, T.</>, pic: <span className="flex items-center gap-6"><span className="flex gap-2"><Coin s="H" /><Coin s="T" delay={0.3} /></span><span className="flex gap-2"><Coin s="H" delay={0.6} /><Coin s="T" delay={0.9} /></span></span> },
    { text: <>Every result, in a table: the first coin, then the second. Let&apos;s count them: {countTo(4)}</>, pic: <Table rows={['H', 'T']} cols={['H', 'T']} cAll={0} /> },
    { text: <>P (two heads)? Only one result, HH, out of 4: P (H and H) = <b>1/4</b>.</>, pic: <Table rows={['H', 'T']} cols={['H', 'T']} hit={(r, c) => r === 0 && c === 0} /> },
    { text: <>P (one heads and one tails)? HT and TH. Let&apos;s count them: {countTo(2)} So it is <b>2/4 = 1/2</b>.</>, pic: <Table rows={['H', 'T']} cols={['H', 'T']} hit={(r, c) => r !== c} cHit={0} /> },
    { text: <>A shortcut: the coins don&apos;t change each other, so <b>and</b> means <b>multiply</b>: P (H and H) = 1/2 × 1/2 = <b>1/4</b>.</>, pic: <Row><Frac n={1} d={2} c={GOLD} /> × <Frac n={1} d={2} c={GOLD} /> = <Frac n={1} d={4} c={OK} /></Row> },
  ] },
  { id: 'p8', examples: [], prob: ['tree'], plv: 1, part: 'advanced', title: 'A tree', sub: 'A coin, then a ball', pages: () => {
    const A: Br[] = [{ t: 'H', c: '#f5c542', p: '1/2' }, { t: 'T', c: '#cbd5e1', p: '1/2' }];
    const B: Br[] = [{ t: 'G', c: COL.green, p: '1/3' }, { t: 'R', c: COL.red, p: '1/3' }, { t: 'B', c: COL.blue, p: '1/3' }];
    return [
      { text: <>We toss a coin, then pick a ball from a jar with one <K c="green">green</K>, one <K c="red">red</K> and one <K c="blue">blue</K> ball.</>, pic: <span className="flex items-center gap-5"><span className="flex gap-2"><Coin s="H" /><Coin s="T" delay={0.3} /></span><Bag balls={['green', 'red', 'blue']} /></span> },
      { text: <>A <b>tree</b> shows every result: first the coin, then the ball. Let&apos;s count the ends: {countTo(6)}</>, pic: <Tree a={A} b={B} cAll={0} /> },
      { text: <>P (heads and green): one end out of 6, <b>1/6</b>. Along its branches: 1/2 × 1/3 = 1/6, the same.</>, pic: <Tree a={A} b={B} hit={(i, j) => i === 0 && j === 0} /> },
      { text: <>P (tails and not blue)? Tails and green, tails and red. Let&apos;s count them: {countTo(2)} So it is <b>2/6 = 1/3</b>.</>, pic: <Tree a={A} b={B} hit={(i, j) => i === 1 && j < 2} cHit={0} /> },
    ];
  } },
  { id: 'p9', examples: [], prob: ['exp', 'predict'], plv: 1, part: 'advanced', title: 'Try it many times', sub: 'Experimental probability', pages: () => {
    const toss = (k: number) => Array.from({ length: k }, () => (Math.random() < 0.5 ? 'H' : 'T') as 'H' | 'T');
    let res = toss(10);
    // (a run that shows it: not exactly 5 heads, nor all heads)
    for (let i = 0; i < 30 && (res.filter(x => x === 'H').length === 5 || res.filter(x => x === 'H').length < 2 || res.filter(x => x === 'H').length > 8); i++) res = toss(10);
    const h = res.filter(x => x === 'H').length;
    const big = [100, 1000].map(k => ({ n: k, h: toss(k).filter(x => x === 'H').length }));
    return [
      { text: <>In theory, a coin lands on heads half the time: P (heads) = <b>1/2</b>. This is the <b>theoretical</b> probability.</>, pic: <span className="flex items-center gap-4"><Coin s="H" size={3} /><Row><P what="heads" /> = <Frac n={1} d={2} c={GOLD} big /></Row></span> },
      { text: <>Now let&apos;s really toss it, <b>10 times</b>.</>, pic: <Flips res={res} /> },
      { text: <>Let&apos;s count the heads: {countTo(h)} That makes {h} heads out of 10: <b>{f(h, 10)}</b>. This is the <b>experimental</b> probability: what really happened.</>, pic: <Flips res={res} cHeads={0} /> },
      { text: <>{f(h, 10)} is not exactly 1/2, and that is fine! The more times we toss, the closer it gets to 1/2: here {big[0].h} out of 100, then {big[1].h} out of 1000.</>, pic: <Bars rows={[{ n: 10, h }, ...big]} /> },
    ];
  } },
];
// (it. 451, Julian) the colours' names in the pages' words written in their colours
export const PROB_LESSONS: LessonDef[] = RAW_LESSONS.map(l => { const pg = l.pages; return pg ? { ...l, pages: () => pg().map(p => ({ ...p, text: tint(p.text) })) } : l; });
