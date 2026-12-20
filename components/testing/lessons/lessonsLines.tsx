"use client";

// (it. 703, Julian) Slope & Lines — grades 7–8 (8.EE.5–6, 8.F.3–4): the graph and a point (x, y), b, m as "1 right, m up",
// drawing y = mx + b, reading m and b off a graph (rise ÷ run), steeper lines, y = mx through 0, from a table to the
// equation, a real-life line (a taxi), is a point on the line?; then (Advanced) a fraction slope, y for any x, the slope
// from two points without a graph, slope 0 (and a vertical line), a negative slope. The pictures (linePics) build up
// in the order the words speak of them; their labels never lie over the graph.
import { type LessonDef, rnd } from './lessonExamples';
import { countWords as countTo } from './lessonCount';
import { Frac } from '../pics/lessonPics';
import { Bb, Eq, LC, LineGraph, Mb, Rb, XYTable, Xv, Yv } from '../pics/linePics';

const Pair = ({ x, y, c = LC.pt }: { x: number | string; y: number | string; c?: string }) => <b style={{ color: c }}>({x}, {y})</b>;
const Row = ({ children }: { children: React.ReactNode }) => <span className="flex flex-wrap items-center justify-center gap-3 text-[1.4rem] font-black text-zinc-100">{children}</span>;
const Stack = ({ children }: { children: React.ReactNode }) => <span className="flex flex-col items-center gap-3">{children}</span>;

export const LINE_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'l1', examples: [], line: ['point'], plv: 1, part: 'basic', title: 'The graph', sub: 'Two axes and a point (x, y)', pages: () => {
    const x = rnd(2, 6), y = rnd(3, 8);
    return [
      { text: <>A graph has two number lines. The one across is the <b>x-axis</b>, the one going up is the <b>y-axis</b>. They meet at <b>0</b>.</>, pic: <LineGraph xMax={8} yMax={10} /> },
      { text: <>A point is found by two numbers. First <Xv />: how far to the right. Let&apos;s go {x} to the right: {countTo(x)}</>, pic: <LineGraph xMax={8} yMax={10} guides={[{ x, y: 0, c: LC.run }]} pts={[{ x, y: 0, c: LC.run, delay: 0.4 }]} /> },
      { text: <>Then <Yv />: how far up. From there, {y} up: {countTo(y)}</>, pic: <LineGraph xMax={8} yMax={10} guides={[{ x, y }]} pts={[{ x, y, c: LC.chk, label: `(${x}, ${y})`, delay: 0.5 }]} /> },
      { text: <>We write the point as <Pair x={x} y={y} c={LC.chk} />: always <Xv /> first, then <Yv />. Like an address: the street, then the floor.</>, pic: <LineGraph xMax={8} yMax={10} pts={[{ x, y, c: LC.chk, label: `(${x}, ${y})` }, { x: y > 8 ? 1 : y, y: x, c: LC.p2, label: `(${y > 8 ? 1 : y}, ${x})`, delay: 0.6 }]} /> },
    ];
  } },
  { id: 'l2', examples: [], line: ['b'], plv: 1, part: 'basic', title: 'b: where it starts', sub: 'The line crosses the y-axis at b', pages: () => {
    const b = rnd(3, 8);
    return [
      { text: <>Here is a straight line. Where does it cross the <b>y-axis</b>, the line going up?</>, pic: <LineGraph xMax={8} yMax={20} lines={[{ m: 2, b }]} /> },
      { text: <>At <Bb>{b}</Bb>. That number is called <Bb>b</Bb>: where the line starts, when <Xv /> is 0.</>, pic: <LineGraph xMax={8} yMax={20} lines={[{ m: 2, b }]} bMark={{ b, delay: 0.3 }} /> },
      { text: <>Lines with different <Bb>b</Bb> start higher or lower. They can be just as steep, only moved up or down.</>, pic: <LineGraph xMax={8} yMax={24} lines={[{ m: 2, b: 2, c: '#be185d', label: 'b = 2' }, { m: 2, b: 8, c: LC.b, label: 'b = 8', delay: 0.5 }, { m: 2, b: 14, c: '#fbcfe8', label: 'b = 14', delay: 1 }]} /> },
    ];
  } },
  { id: 'l3', examples: [], line: ['m'], plv: 1, part: 'basic', title: 'm: the slope', sub: '1 to the right, m up', pages: () => {
    const m = rnd(2, 3), b = rnd(1, 4);
    return [
      { text: <>A line goes up as it goes right. <Mb>m</Mb>, the <b>slope</b>, says how much: each time we go <Rb>1 to the right</Rb>, the line goes <Mb>m up</Mb>.</>, pic: <LineGraph xMax={6} yMax={16} lines={[{ m, b }]} bMark={{ b }} /> },
      { text: <>Here <Mb>m = {m}</Mb>. From <Bb>{b}</Bb>: <Rb>1 right</Rb>, <Mb>{m} up</Mb>. Again, and again: a staircase.</>, pic: <LineGraph xMax={6} yMax={16} lines={[{ m, b, c: '#4c3d73' }]} bMark={{ b }} stairs={{ m, b, n: 3, delay: 0.3 }} /> },
      { text: <>Every step is the same: <Rb>1</Rb> right, <Mb>{m}</Mb> up. That is why the line is <b>straight</b>.</>, pic: <LineGraph xMax={6} yMax={16} lines={[{ m, b }]} bMark={{ b }} stairs={{ m, b, n: 3, step: 0.5 }} /> },
    ];
  } },
  { id: 'l4', examples: [], line: ['draw'], plv: 1, part: 'basic', title: 'Draw y = mx + b', sub: 'Start at b, then the steps', pages: () => {
    const m = rnd(2, 4), b = rnd(1, 5);
    return [
      { text: <>Every straight line has an equation: <Yv /> = <Mb>m</Mb><Xv /> + <Bb>b</Bb>. Let&apos;s draw <Yv /> = <Mb>{m}</Mb><Xv /> + <Bb>{b}</Bb>.</>, pic: <Eq m={m} b={b} big /> },
      { text: <>First <Bb>b = {b}</Bb>: a point on the y-axis, at {b}.</>, pic: <LineGraph xMax={5} yMax={24} bMark={{ b }} /> },
      { text: <>Then the steps: <Rb>1 right</Rb>, <Mb>{m} up</Mb>, four times. Each step leaves a point.</>, pic: <LineGraph xMax={5} yMax={24} bMark={{ b }} stairs={{ m, b, n: 4, delay: 0.2, step: 0.9 }} pts={Array.from({ length: 4 }, (_, k) => ({ x: k + 1, y: b + m * (k + 1), label: `(${k + 1}, ${b + m * (k + 1)})`, delay: 0.2 + (k + 0.9) * 0.9 }))} /> },
      { text: <>All the points lie on one straight line: that is <Eq m={m} b={b} />.</>, pic: <LineGraph xMax={5} yMax={24} bMark={{ b }} lines={[{ m, b, label: `y = ${m}x + ${b}` }]} pts={Array.from({ length: 4 }, (_, k) => ({ x: k + 1, y: b + m * (k + 1) }))} /> },
    ];
  } },
  { id: 'l5', examples: [], line: ['m', 'b'], plv: 1, part: 'basic', title: 'Read m and b', sub: 'm = rise ÷ run', pages: () => {
    const m = rnd(2, 3), b = rnd(2, 6), x1 = 1, x2 = 3, y1 = b + m * x1, y2 = b + m * x2;
    return [
      { text: <>Here is a line. Can we find its equation? First <Bb>b</Bb>: it crosses the y-axis at <Bb>{b}</Bb>.</>, pic: <LineGraph xMax={6} yMax={20} lines={[{ m, b }]} bMark={{ b, delay: 0.6 }} /> },
      { text: <>Now two points on it, on corners of the grid: <Pair x={x1} y={y1} c={LC.p1} /> and <Pair x={x2} y={y2} c={LC.p2} />.</>, pic: <LineGraph xMax={6} yMax={20} lines={[{ m, b }]} bMark={{ b }} pts={[{ x: x1, y: y1, c: LC.p1, label: `(${x1}, ${y1})`, delay: 0.2 }, { x: x2, y: y2, c: LC.p2, label: `(${x2}, ${y2})`, delay: 0.6 }]} /> },
      { text: <>From the first to the second: the <Rb>run</Rb> is {x2 - x1} to the right, the <Mb>rise</Mb> is {y2 - y1} up.</>, pic: <LineGraph xMax={6} yMax={20} lines={[{ m, b }]} bMark={{ b }} tri={{ x1, x2, m, b }} /> },
      { text: <><Mb>m</Mb> = <Mb>rise</Mb> ÷ <Rb>run</Rb> = {y2 - y1} ÷ {x2 - x1} = <Mb>{m}</Mb>. So the line is <Eq m={m} b={b} />.</>, pic: <Stack><Row><Frac n={y2 - y1} d={x2 - x1} c={LC.m} /> = <Mb>{m}</Mb></Row><Eq m={m} b={b} big /></Stack> },
    ];
  } },
  { id: 'l6', examples: [], line: ['steep'], plv: 1, part: 'basic', title: 'Steeper lines', sub: 'A bigger m: a steeper line', pages: () => {
    const b = rnd(3, 5);
    return [
      { text: <>Three lines from the same <Bb>b = {b}</Bb>. The first has <Mb>m = 1</Mb>: 1 right, 1 up.</>, pic: <LineGraph xMax={8} yMax={20} bMark={{ b }} lines={[{ m: 1, b, c: '#0891b2', label: 'm = 1', delay: 0.2 }]} /> },
      { text: <>The second, <Mb>m = 2</Mb>: 2 up for each step. It climbs faster.</>, pic: <LineGraph xMax={8} yMax={20} bMark={{ b }} lines={[{ m: 1, b, c: '#0891b2', label: 'm = 1' }, { m: 2, b, c: LC.m, label: 'm = 2', delay: 0.3 }]} /> },
      { text: <>The third, <Mb>m = 3</Mb>: the steepest. The bigger <Mb>m</Mb> is, the <b>steeper</b> the line.</>, pic: <LineGraph xMax={8} yMax={20} bMark={{ b }} lines={[{ m: 1, b, c: '#0891b2', label: 'm = 1' }, { m: 2, b, c: LC.m, label: 'm = 2' }, { m: 3, b, c: '#a5f3fc', label: 'm = 3', delay: 0.3 }]} /> },
    ];
  } },
  { id: 'l7', examples: [], line: ['origin'], plv: 1, part: 'basic', title: 'Through 0', sub: 'y = mx: twice as much, three times as much', pages: () => {
    const m = rnd(2, 3);
    return [
      { text: <>1 notebook costs <b>{m} dollars</b>. 2 notebooks: {2 * m}. 3 notebooks: {3 * m}. And 0 notebooks: 0 dollars.</>, pic: <XYTable rows={[[0, 0], [1, m], [2, 2 * m], [3, 3 * m]]} /> },
      { text: <>On a graph, these points lie on a line that starts at <b>0</b>: here <Bb>b = 0</Bb>.</>, pic: <LineGraph xMax={6} yMax={20} xLabel="notebooks" yLabel="$" pts={[0, 1, 2, 3].map(k => ({ x: k, y: m * k, label: `(${k}, ${m * k})`, delay: 0.2 + k * 0.4 }))} /> },
      { text: <>Its equation is just <Eq m={m} b={0} />: the cost is always {m} times the number of notebooks. Twice as many, twice the cost: that is a <b>proportional</b> line.</>, pic: <LineGraph xMax={6} yMax={20} xLabel="notebooks" yLabel="$" lines={[{ m, b: 0, label: `y = ${m}x` }]} pts={[1, 2, 3].map(k => ({ x: k, y: m * k }))} /> },
    ];
  } },
  { id: 'l8', examples: [], line: ['table'], plv: 1, part: 'basic', title: 'From a table', sub: 'The equation from x and y', pages: () => {
    const m = rnd(2, 4), b = rnd(2, 6), rows: [number, number][] = [0, 1, 2, 3].map(x => [x, b + m * x]);
    return [
      { text: <>This table gives <Xv /> and <Yv />. Can we find the line?</>, pic: <XYTable rows={rows} /> },
      { text: <>Look at <Yv />: each time <Xv /> grows by 1, <Yv /> grows by <Mb>{m}</Mb>. That is <Mb>m = {m}</Mb>.</>, pic: <XYTable rows={rows} diff /> },
      { text: <>And when <Xv /> is 0, <Yv /> is <Bb>{b}</Bb>: that is <Bb>b = {b}</Bb>. So: <Eq m={m} b={b} />.</>, pic: <Stack><XYTable rows={rows} hi={[0]} /><Eq m={m} b={b} big /></Stack> },
      { text: <>The same points, on the graph: one straight line.</>, pic: <LineGraph xMax={5} yMax={24} lines={[{ m, b }]} pts={rows.map(([x, y], i) => ({ x, y, c: i === 0 ? LC.b : LC.pt, label: `(${x}, ${y})`, delay: 0.3 + i * 0.3 }))} /> },
    ];
  } },
  { id: 'l9', examples: [], line: ['taxi'], plv: 1, part: 'basic', title: 'A taxi ride', sub: 'm and b in real life', pages: () => {
    const b = rnd(2, 4), m = 2, k = rnd(4, 6);
    return [
      { text: <>A taxi costs <Bb>{b} dollars</Bb> as soon as you get in, then <Mb>2 dollars</Mb> for every mile.</>, pic: <Row><span className="text-[3rem]">🚕</span></Row> },
      { text: <>The start, <Bb>{b}</Bb>, is <Bb>b</Bb>. The price per mile, <Mb>2</Mb>, is <Mb>m</Mb>. The cost is <Eq m={2} b={b} />, where <Xv /> is the miles.</>, pic: <Eq m={2} b={b} big /> },
      { text: <>On a graph: it starts at <Bb>{b}</Bb>, then 2 up for every mile.</>, pic: <LineGraph xMax={8} yMax={20} xLabel="miles" yLabel="$" lines={[{ m, b }]} bMark={{ b }} /> },
      { text: <>{k} miles? <Yv /> = 2 × {k} + {b} = <b style={{ color: LC.chk }}>{2 * k + b} dollars</b>. Find {k} on the miles axis, go up to the line, then across.</>, pic: <LineGraph xMax={8} yMax={20} xLabel="miles" yLabel="$" lines={[{ m, b }]} guides={[{ x: k, y: 2 * k + b, delay: 0.3 }]} pts={[{ x: k, y: 2 * k + b, c: LC.chk, label: `(${k}, ${2 * k + b})`, delay: 0.8 }]} /> },
    ];
  } },
  { id: 'l10', examples: [], line: ['onLine'], plv: 1, part: 'basic', title: 'On the line?', sub: 'Put x in, see if y matches', pages: () => {
    const m = 2, b = rnd(1, 5), x = rnd(2, 4), y = m * x + b, yy = y + 3;
    return [
      { text: <>Is the point <Pair x={x} y={y} c={LC.p1} /> on the line <Eq m={2} b={b} />? Put <Xv /> = {x} in: 2 × {x} + {b} = <b>{y}</b>.</>, pic: <Row><Eq m={2} b={b} /></Row> },
      { text: <><Yv /> is {y}, just like the point: <b style={{ color: LC.p1 }}>yes</b>, it is on the line.</>, pic: <LineGraph xMax={6} yMax={20} lines={[{ m, b }]} pts={[{ x, y, c: LC.p1, label: `(${x}, ${y}) ✓`, delay: 0.4 }]} /> },
      { text: <>And <Pair x={x} y={yy} c={LC.neg} />? The line gives {y}, not {yy}: <b style={{ color: LC.neg }}>no</b>, it is above the line.</>, pic: <LineGraph xMax={6} yMax={20} lines={[{ m, b }]} pts={[{ x, y, c: LC.p1 }, { x, y: yy, c: LC.neg, label: `(${x}, ${yy}) ✗`, delay: 0.4 }]} /> },
    ];
  } },
  // ——— Advanced ———
  { id: 'l11', examples: [], line: ['frac'], plv: 1, part: 'advanced', title: 'A fraction slope', sub: 'm = 1/2: 2 right, 1 up', pages: () => {
    const b = rnd(2, 5);
    return [
      { text: <>Some lines climb slowly. Here, for every <Rb>2 to the right</Rb>, the line goes only <Mb>1 up</Mb>.</>, pic: <LineGraph xMax={8} yMax={10} lines={[{ m: 0.5, b }]} bMark={{ b }} tri={{ x1: 2, x2: 4, m: 0.5, b, delay: 0.5 }} /> },
      { text: <><Mb>m</Mb> = <Mb>rise</Mb> ÷ <Rb>run</Rb> = 1 ÷ 2 = <Mb>1/2</Mb>. So the line is <Yv /> = <Mb>1/2</Mb> <Xv /> + <Bb>{b}</Bb>.</>, pic: <Row><Frac n={1} d={2} c={LC.m} /><span className="text-[1.1rem]">·</span><Eq m="½" b={b} big /></Row> },
      { text: <>A fraction slope is gentler than 1: <Mb>1/2</Mb> climbs half as fast as <Mb>1</Mb>.</>, pic: <LineGraph xMax={8} yMax={10} bMark={{ b }} lines={[{ m: 1, b, c: '#0891b2', label: 'm = 1' }, { m: 0.5, b, c: LC.m, label: 'm = 1/2', delay: 0.4 }]} /> },
    ];
  } },
  { id: 'l12', examples: [], line: ['yAt'], plv: 1, part: 'advanced', title: 'y for any x', sub: 'Put x in the equation', pages: () => {
    const m = rnd(2, 3), b = rnd(1, 5), x = rnd(6, 9), y = m * x + b;
    return [
      { text: <>We know the line <Eq m={m} b={b} />. What is <Yv /> when <Xv /> = {x}?</>, pic: <Eq m={m} b={b} big /> },
      { text: <>Put {x} in place of <Xv />: <Yv /> = <Mb>{m}</Mb> × {x} + <Bb>{b}</Bb> = {m * x} + {b} = <b style={{ color: LC.chk }}>{y}</b>.</>, pic: <Row><Yv /> = <Mb>{m}</Mb> × {x} + <Bb>{b}</Bb> = <b style={{ color: LC.chk }}>{y}</b></Row> },
      { text: <>On the graph: from {x} on the x-axis, up to the line, then across to the y-axis: <b style={{ color: LC.chk }}>{y}</b>.</>, pic: <LineGraph xMax={10} yMax={y > 30 ? 40 : 30} lines={[{ m, b }]} guides={[{ x, y, delay: 0.3 }]} pts={[{ x, y, c: LC.chk, label: `(${x}, ${y})`, delay: 0.8 }]} /> },
    ];
  } },
  { id: 'l13', examples: [], line: ['two'], plv: 1, part: 'advanced', title: 'Slope from two points', sub: '(y₂ − y₁) ÷ (x₂ − x₁)', pages: () => {
    const m = rnd(2, 4), b = rnd(1, 4), x1 = rnd(1, 2), x2 = x1 + rnd(2, 3), y1 = b + m * x1, y2 = b + m * x2;
    return [
      { text: <>Two points, no graph: <Pair x={x1} y={y1} c={LC.p1} /> and <Pair x={x2} y={y2} c={LC.p2} />. What is the slope?</>, pic: <Row><Pair x={x1} y={y1} c={LC.p1} /><Pair x={x2} y={y2} c={LC.p2} /></Row> },
      { text: <>The <Mb>rise</Mb> is the change in <Yv />: {y2} − {y1} = <Mb>{y2 - y1}</Mb>. The <Rb>run</Rb> is the change in <Xv />: {x2} − {x1} = <Rb>{x2 - x1}</Rb>.</>, pic: <Row><span style={{ color: LC.m }}>{y2} − {y1} = {y2 - y1}</span><span style={{ color: LC.run }}>{x2} − {x1} = {x2 - x1}</span></Row> },
      { text: <><Mb>m</Mb> = {y2 - y1} ÷ {x2 - x1} = <Mb>{m}</Mb>. The same as drawing it and counting the squares.</>, pic: <Stack><Row><Frac n={`${y2} − ${y1}`} d={`${x2} − ${x1}`} /> = <Frac n={y2 - y1} d={x2 - x1} c={LC.m} /> = <Mb>{m}</Mb></Row><LineGraph xMax={6} yMax={24} lines={[{ m, b }]} tri={{ x1, x2, m, b, delay: 0.3 }} /></Stack> },
    ];
  } },
  { id: 'l14', examples: [], line: ['flat'], plv: 1, part: 'advanced', title: 'Slope 0', sub: 'A flat line, y = b', pages: () => {
    const b = rnd(3, 7);
    return [
      { text: <>What if the line doesn&apos;t climb at all? 1 right, <Mb>0 up</Mb>: <Mb>m = 0</Mb>. The line is flat.</>, pic: <LineGraph xMax={8} yMax={10} lines={[{ m: 0, b, label: `y = ${b}` }]} bMark={{ b }} /> },
      { text: <>Its equation: <Yv /> = 0<Xv /> + <Bb>{b}</Bb>, which is just <Yv /> = <Bb>{b}</Bb>. For every <Xv />, <Yv /> stays {b}.</>, pic: <LineGraph xMax={8} yMax={10} lines={[{ m: 0, b }]} pts={[1, 4, 7].map((x, i) => ({ x, y: b, label: `(${x}, ${b})`, delay: 0.2 + i * 0.3 }))} /> },
      { text: <>And a line straight up? Its <Xv /> never changes, so it has <b>no slope</b>: we write it <Xv /> = 3.</>, pic: <LineGraph xMax={8} yMax={10} lines={[{ m: 0, b: 0, vertical: 3, c: LC.run, label: 'x = 3' }]} /> },
    ];
  } },
  { id: 'l15', examples: [], line: ['neg'], plv: 1, part: 'advanced', title: 'Going down', sub: 'A negative slope', pages: () => {
    const b = rnd(8, 10), m = -2;
    return [
      { text: <>Some lines go <b>down</b> as they go right. Here: 1 right, <b style={{ color: LC.neg }}>2 down</b>.</>, pic: <LineGraph xMax={6} yMax={12} lines={[{ m, b, c: LC.neg }]} bMark={{ b }} /> },
      { text: <>Going down means a <b style={{ color: LC.neg }}>negative</b> slope: <Mb>m = −2</Mb>. The equation: <Eq m="−2" b={b} />.</>, pic: <Eq m="−2" b={b} big /> },
      { text: <>Put <Xv /> = 3 in: <Yv /> = −2 × 3 + {b} = −6 + {b} = <b style={{ color: LC.chk }}>{b - 6}</b>. The point (3, {b - 6}) is on it.</>, pic: <LineGraph xMax={6} yMax={12} lines={[{ m, b, c: LC.neg }]} guides={[{ x: 3, y: b - 6, delay: 0.3 }]} pts={[{ x: 3, y: b - 6, c: LC.chk, label: `(3, ${b - 6})`, delay: 0.7 }]} /> },
    ];
  } },
];
