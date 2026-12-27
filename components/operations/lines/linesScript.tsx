"use client";

// (refactor step E4, moved from LinesBoard.tsx as it was) Slope & Lines, Explain to Me: what is said and drawn, for Draw line and for Read graph
import type { Dispatch, RefObject, SetStateAction } from 'react';
import { type ReactNode } from 'react';
import { explainGate, explainSay, explainSpoken, explainWhenShown } from '../../math/shared';
import { runClock, waiter } from '../../math/timing';
import { N, NX, C, DRAW_MS, LINE_MS, NY , planDraw, planRead } from './linesGeo';
import type { VB } from './linesFx';

export type LinesStory = {
  run: boolean;
  onStatus: (text: string) => void;
  graphRef: RefObject<SVGSVGElement | null>;
  setDemo: Dispatch<SetStateAction<{ ms: number[]; grow: number; on: boolean; } | null>>;
  plqOn: RefObject<boolean>;
  setHlEq: Dispatch<SetStateAction<"" | "m" | "b" | "all">>;
  setPlq: Dispatch<SetStateAction<{ rows: ReactNode[][]; n: number; color: string; on: boolean; }>>;
  m: number;
  b: number;
  d: ReturnType<typeof planDraw>;
  around: (_x0: number, x1: number, y0: number, y1: number) => [number, number, number, number];
  zoomTo: (to: VB, ms?: number) => void;
  setStage: Dispatch<SetStateAction<number>>;
  zoomRef: RefObject<boolean>;
  setChk: Dispatch<SetStateAction<{ v: number; h: number; }>>;
  onDone: () => void;
  nx: number;
  ny: number;
  fly: (to: HTMLElement | null, text: string, color: string) => Promise<void>;
  eqBRef: RefObject<HTMLSpanElement | null>;
  setLanded: Dispatch<SetStateAction<{ b: boolean; m: boolean; }>>;
  pop: (el: HTMLElement | null) => Animation | undefined;
  r: ReturnType<typeof planRead>;
  mText: string;
  mSpoken: string;
  Q: number;
  P: number;
  eqMRef: RefObject<HTMLSpanElement | null>;
  FULL: [number, number, number, number];
  read: boolean;
};

export function explainLines({ run, onStatus, graphRef, setDemo, plqOn, setHlEq, setPlq, m, b, d, around, zoomTo, setStage, zoomRef, setChk, onDone, nx, ny, fly, eqBRef, setLanded, pop, r, mText, mSpoken, Q, P, eqMRef, FULL, read }: LinesStory) {
  if (!run) return;
  let alive = true;
  const wait = waiter(() => alive);
  const say = async (text: string, kid: string, last = false, onShow?: () => void) => {
    await explainGate();
    if (!alive) return;
    onStatus(text);
    explainSay(kid, graphRef.current ? [graphRef.current] : 'aside', last, onShow);
    await explainWhenShown();
  };
  // (it. 622, Julian) the drawing comes after the words: each sentence is said (or read) first, then what it says is
  // drawn, then a short pause, so every step can be watched
  const heard = async () => {
    const spoke = await explainSpoken();
    return alive && (await wait(spoke ? 350 : 1600));
  };
  const draw = async (show: () => void, ms = DRAW_MS + 600) => { show(); return wait(ms); };
  // (it. 654, Julian) m changes the slope: a line through b shown at m = 1, turned to 2, then 3, then gone
  // (it. 657, Julian) the words with the picture: first which slopes we look at — the line appears with it — then each
  // value said as the line shows it, the next turn only after it was heard (and a short pause), then what it means
  const slopeDemo = async (v1: number, zoom: () => void) => {
    const [m1, m2, m3] = [v1, 2 * v1, 3 * v1];
    // the newest line grows out of b, along its slope, to its end
    const growIn = (ms: number[], dur = 900) => new Promise<void>(done => {
      const run = runClock();
      const step = () => {
        const p = Math.min(1, run() / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        setDemo({ ms, grow: e, on: true });
        if (p < 1 && alive) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    // (the calculations step aside while it turns, so nothing lies over it)
    const hid = plqOn.current;
    await say(`m is the slope. Let’s look at m = ${m1}, ${m2} and ${m3}.`, `m is the slope. Let's look at the line for m = ${m1}, ${m2} and ${m3}.`, false, () => {
      setHlEq('m'); zoom();
      if (hid) setPlq(p => ({ ...p, on: false }));
      setDemo({ ms: [m1], grow: 0, on: true });
    });
    if (!(await heard())) return false;
    await growIn([m1]);
    if (!(await wait(500))) return false;
    await say(`m = ${m1}.`, `m = ${m1}.`);
    if (!(await heard()) || !(await wait(700))) return false;
    // (it. 717, Julian) said first, then shown: each steeper line grows only once its words were heard
    await say(`m = ${m2}: steeper.`, `m = ${m2}: the line is steeper.`);
    if (!(await heard())) return false;
    await growIn([m1, m2]);
    if (!(await wait(700))) return false;
    await say(`m = ${m3}: steeper still.`, `m = ${m3}: steeper still.`);
    if (!(await heard())) return false;
    await growIn([m1, m2, m3]);
    if (!(await wait(800))) return false;
    await say('The bigger m is, the steeper the line.', 'So: the bigger m is, the steeper the line.', false, () => setDemo({ ms: [m1, m2, m3], grow: 1, on: false }));
    if (!(await heard())) return false;
    if (hid) setPlq(p => ({ ...p, on: true }));
    return wait(450);
  };
  const drawLine = async () => {
    // (it. 651, Julian) first the general formula (its plate lit), then m and b, then the line asked for
    const chip = (on: boolean) => document.querySelectorAll('[data-formula-chip]').forEach(e => e.classList.toggle('mx-formula-lit', on));
    await say('Every straight line has the formula y = mx + b.', 'Every straight line has the formula: y equals m x plus b. m is the slope, and b is where the line starts on the y-axis.', false, () => { setHlEq(''); chip(true); });
    if (!(await heard())) return;
    chip(false);
    await say(`Here m = ${m} and b = ${b}: we draw y = ${m}x + ${b}.`, `Here m is ${m} and b is ${b}. So we draw the line y = ${m}x + ${b}.`, false, () => setHlEq('all'));
    if (!(await heard())) return;
    // (it. 652, Julian) every screen: each point's y worked out with the formula, written on the graph, a row with each
    // point (x = 0 → y = m × 0 + b = b, x = 1 → …)
    const cm = (t: ReactNode) => <span style={{ color: C.m }}>{t}</span>, cb = (t: ReactNode) => <span style={{ color: C.b }}>{t}</span>;
    const row = (x: number) => [<>x = {x} → y = {cm(m)} × {x} + {cb(b)} = <span style={{ color: x ? C.line : C.b }}>{b + m * x}</span></>];
    setPlq({ rows: Array.from({ length: d.steps + 1 }, (_, x) => row(x)), n: 0, color: C.line, on: true });
    // (it. 651, Julian) on a phone the magnifier follows the steps too (zoomTo does nothing elsewhere)
    // (it. 652) room kept at the right of the steps for the calculations (the steps in the left ~45%)
    // (it. 658, Julian) every point so far in sight, from b up: not only the last step
    // (it. 727) the margins were made for 0 … 40: in proportion to the y-axis now (uy), clamped to the axes' ends
    const uy = NY / N;
    // (it. 730, Julian) close in from the start; each step only widens it a little (was up to 2.2 × the steps — by the
    // fourth the whole graph, the line small)
    const stepBox = (k: number) => around(0, Math.min(NX, k + 0.7), Math.max(0, b - 2 * uy), Math.min(NY, b + m * k + 3 * uy));
    // (it. 658, Julian) stepping back after the line: not to the whole 40 × 40 (too small on a phone), but to the steps
    // with a piece of the line beyond them (a little further out than the steps' own view)
    const xBack = Math.min(NX, Math.max(d.steps + 2.5, d.xc + 1)), backBox = around(0, xBack, Math.max(0, b - 2 * uy), Math.min(NY, b + m * xBack + 2 * uy));
    await say(`b = ${b}: the line starts on the y-axis at ${b}.`, `b = ${b} is where the line starts: on the y-axis, at ${b}. When x is 0, y is ${b}.`, false, () => { setHlEq('b'); zoomTo(around(0, 2.5, Math.max(0, b - 3 * uy), Math.min(NY, b + 4 * uy))); });
    if (!(await heard()) || !(await draw(() => { setStage(1); setPlq(p => ({ ...p, n: 1 })); }, 1400))) return;
    // (it. 727) the demonstration's slopes in proportion to the y-axis: 1, 2, 3 up to 0 … 40; 4, 8, 12 on 0 … 150 …
    const v1 = Math.max(1, Math.round(NY / 40));
    if (!(await slopeDemo(v1, () => zoomTo(around(0, 6, Math.max(0, b - 2 * uy), Math.min(NY, b + 18 * uy)))))) return;
    await say(`m = ${m}: 1 to the right, ${m} up.`, `m = ${m} is the slope: each time we go 1 to the right, the line goes ${m} up.`, false, () => { setHlEq('m'); zoomTo(around(0, 2.5, Math.max(0, b - 3 * uy), Math.min(NY, b + 4 * uy))); });
    if (!(await heard())) return;
    for (let k = 1; k <= d.steps; k++) {
      const y = b + m * k;
      if (k === 1) {
        await say('Right 1.', 'One to the right.', false, () => zoomTo(stepBox(1)));
        if (!(await heard()) || !(await draw(() => setStage(2)))) return;
        await say(`Up ${m}.`, `${m} up.`);
        if (!(await heard()) || !(await draw(() => setStage(3)))) return;
        await say(`We are at (1, ${y}).`, `Now we are at 1, ${y}.`, false, () => setPlq(p => ({ ...p, n: 2 })));
        if (!(await heard())) return;
      } else {
        await say(`Again: right 1, up ${m}.`, `Again: one to the right, ${m} up.`, false, () => zoomTo(stepBox(k)));
        if (!(await heard()) || !(await draw(() => setStage(2 + 2 * (k - 1)))) || !(await draw(() => setStage(3 + 2 * (k - 1))))) return;
        await say(`We are at (${k}, ${y}).`, `Now we are at ${k}, ${y}.`, false, () => setPlq(p => ({ ...p, n: k + 1 })));
        if (!(await heard())) return;
      }
    }
    if (!d.steps) {
      await say(`m = ${m} is so big that one step already leaves the graph.`, `m = ${m} is so big that one step up already leaves the graph: the line is very steep.`);
      if (!(await heard())) return;
    }
    // (it. 652, Julian) on a phone the line is drawn where the magnifier is (through the steps), and only then the
    // magnifier steps back, slowly, to the whole graph
    await say('The steps lie on one straight line.', `All the steps lie on one straight line: y = ${m}x + ${b}.`, false, () => setHlEq('all'));
    if (!(await heard()) || !(await draw(() => setStage(20), LINE_MS + 700))) return;
    if (zoomRef.current) {
      await say(`This is the line y = ${m}x + ${b}.`, `This is the whole line: y = ${m}x + ${b}.`, false, () => zoomTo(backBox, 1700));
      if (!(await heard()) || !(await wait(1900))) return;
    }
    if (d.xc) {
      const x = d.xc;
      await say(`Check: x = ${x} → y = ${m} × ${x} + ${b} = ${m * x + b}.`, `Let's check one point. For x = ${x}: ${m} times ${x}, plus ${b}, is ${m * x + b}.`);
      if (!(await heard())) return;
      // (it. 724, Julian) drawn in: up from x on the x-axis to the line, then across to y on the y-axis, then the point
      const tween = (key: 'v' | 'h', ms: number) => new Promise<void>(done => {
        const run = runClock();
        const step = () => {
          const p = Math.min(1, run() / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          setChk(c => ({ ...c, [key]: e }));
          if (p < 1 && alive) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      });
      await tween('v', 1100);
      if (!alive) return;
      await tween('h', 1000);
      if (!(await draw(() => setStage(21), 1800))) return;
    }
    await say(`Done! y = ${m}x + ${b}.`, 'Done! A bigger m makes the line steeper; a bigger b moves it up.', true, () => { setHlEq(''); zoomTo(backBox); setPlq(p => ({ ...p, on: false })); });
    onDone();
  };
  const readGraph = async () => {
    await say('Here is a line. Let’s find its equation y = mx + b.', 'Here is a line. Let’s find its equation: y equals m x plus b. We need two numbers, m and b.', false, () => setHlEq('all'));
    if (!(await heard())) return;
    await say(`b: the line crosses the y-axis at ${b}. So b = ${b}.`, `First b: where does the line cross the y-axis? At ${b}. So b = ${b}.`, false, () => { setHlEq('b'); zoomTo(around(0, 2.5 * nx / 10, Math.max(0, b - 1.5 * ny / 10), b + 2 * ny / 10)); });
    if (!(await heard()) || !(await draw(() => setStage(1), 1400))) return;
    setPlq({ rows: [[<>b = <span data-val style={{ color: C.b }}>{b}</span></>]], n: 1, color: C.b, on: true });
    if (!(await wait(1300))) return;
    await say('Let’s replace b in the formula.', 'Let’s replace b in the formula.');
    if (!(await heard())) return;
    await fly(eqBRef.current, String(b), C.b);
    if (!alive) return;
    setLanded(l => ({ ...l, b: true })); pop(eqBRef.current); setPlq(p => ({ ...p, on: false }));
    if (!(await wait(900))) return;
    if (!r.run) {
      await say(`This line is too steep to read here: m = ${mText}.`, `This line is so steep that it leaves the graph before x = 1. Its slope is ${mSpoken}.`, false, () => { setStage(6); setLanded(l => ({ ...l, m: true })); });
      if (!(await heard())) return;
    } else {
      // (it. 637) the magnifier keeps the bottom right free for the plaque: the points up and to the left
      // (Read graph: the axes' own scale — the slopes shown are as steep on the screen as 1, 2, 3 on equal axes)
      const v1 = Math.max(1, Math.round(ny / nx));
      if (!(await slopeDemo(v1, () => zoomTo(around(0, 6 * nx / 40, Math.max(0, b - 2 * ny / 40), Math.min(ny, b + 18 * ny / 40)))))) return;
      await say('Now m, the slope. We pick two points on the line, on corners of the grid.', 'Now m, the slope. We pick two points on the line, right on corners of the grid, where we can read them exactly.', false, () => { setHlEq('m'); zoomTo(around(0, r.x2 + Math.max(2.4 * nx / 10, 1.2 * r.x2), Math.max(0, r.y1 - 2.2 * ny / 10), r.y2 + ny / 10)); });
      if (!(await heard())) return;
      const k1 = (t: ReactNode) => <span style={{ color: C.p1 }}>{t}</span>, k2 = (t: ReactNode) => <span style={{ color: C.p2 }}>{t}</span>;
      const sb = (n: number) => <sub className="text-[0.68em]">{n}</sub>;
      // (it. 640, Julian) a fraction, one over the other (no ÷); the formula, then its numbers, then the result, on one row
      const rise = r.y2 - r.y1;
      // (the fraction rise / run is written unless it already is m as written: 8/2 → 4 and 8/1 → 8, but 2/3 is not written twice)
      const mid = !(Q !== 1 && rise === P && r.run === Q);
      const fr = (top: ReactNode, bot: ReactNode) => <span className="inline-flex flex-col items-center align-middle text-[0.86em] leading-[1.15] mx-[3px]"><span className="border-b-[1.5px] border-current/70 px-[2px] text-[#e6ebef]">{top}</span><span className="px-[2px]">{bot}</span></span>;
      setPlq({ rows: [
        [<>{k1(<>x{sb(1)} = {r.x1}</>)},&nbsp; {k1(<>y{sb(1)} = {r.y1}</>)}</>],
        [<>{k2(<>x{sb(2)} = {r.x2}</>)},&nbsp; {k2(<>y{sb(2)} = {r.y2}</>)}</>],
        [
          <>m = {fr(<>{k2(<>y{sb(2)}</>)} − {k1(<>y{sb(1)}</>)}</>, <>{k2(<>x{sb(2)}</>)} − {k1(<>x{sb(1)}</>)}</>)}</>,
          <>&nbsp;= {fr(<>{k2(r.y2)} − {k1(r.y1)}</>, <>{k2(r.x2)} − {k1(r.x1)}</>)}</>,
          // (it. 661, Julian) the differences worked out first (rise / run, not yet divided), unless that already is m
          ...(mid ? [<>&nbsp;= {fr(rise, r.run)}</>] : []),
          <>&nbsp;= <span data-val style={{ color: C.m }}>{Q === 1 ? P : fr(P, Q)}</span></>,
        ],
      ], n: 0, color: C.m, on: true });
      await say(`The first point: x₁ = ${r.x1}, y₁ = ${r.y1}.`, `The first point: x one is ${r.x1}, y one is ${r.y1}.`);
      if (!(await heard()) || !(await draw(() => { setStage(2); setPlq(p => ({ ...p, n: 1 })); }, 1400))) return;
      await say(`The second point: x₂ = ${r.x2}, y₂ = ${r.y2}.`, `The second point: x two is ${r.x2}, y two is ${r.y2}.`);
      if (!(await heard()) || !(await draw(() => { setStage(3); setPlq(p => ({ ...p, n: 2 })); }, 1400))) return;
      await say(`Run: from x = ${r.x1} to x = ${r.x2}, ${r.run} to the right.`, `The run: from x = ${r.x1} to x = ${r.x2}, we go ${r.run} to the right.`);
      if (!(await heard()) || !(await draw(() => setStage(4)))) return;
      await say(`Rise: from y = ${r.y1} to y = ${r.y2}, ${r.y2 - r.y1} up.`, `The rise: from y = ${r.y1} to y = ${r.y2}, we go ${r.y2 - r.y1} up.`);
      if (!(await heard()) || !(await draw(() => setStage(5)))) return;
      await say('The slope: m = (y₂ − y₁) / (x₂ − x₁).', 'The slope is the rise divided by the run: y two minus y one, divided by x two minus x one.');
      if (!(await heard()) || !(await draw(() => setPlq(p => ({ ...p, n: 3 })), 1600))) return;
      // (it. 661, Julian) step by step: the numbers put in; the two differences (rise / run); the division; m
      await say(`m = (${r.y2} − ${r.y1}) / (${r.x2} − ${r.x1}).`, `Now with the numbers: ${r.y2} minus ${r.y1}, over ${r.x2} minus ${r.x1}.`, false, () => setPlq(p => ({ ...p, n: 4 })));
      if (!(await heard()) || !(await wait(500))) return;
      if (mid) {
        await say(`${r.y2} − ${r.y1} = ${rise}, ${r.x2} − ${r.x1} = ${r.run}: ${rise}/${r.run}.`, `${r.y2} minus ${r.y1} is ${rise}. ${r.x2} minus ${r.x1} is ${r.run}. So we have ${rise} over ${r.run}.`, false, () => setPlq(p => ({ ...p, n: 5 })));
        if (!(await heard()) || !(await wait(600))) return;
        await say(`${rise} ÷ ${r.run} = ${mText}. So m = ${mText}.`, `${rise} divided by ${r.run} is ${mSpoken}. So m = ${mSpoken}.`, false, () => { setStage(6); setPlq(p => ({ ...p, n: 6 })); });
      } else {
        await say(`${r.y2} − ${r.y1} = ${rise}, ${r.x2} − ${r.x1} = ${r.run}: m = ${mText}.`, `${r.y2} minus ${r.y1} is ${rise}. ${r.x2} minus ${r.x1} is ${r.run}. So m = ${mSpoken}.`, false, () => { setStage(6); setPlq(p => ({ ...p, n: 5 })); });
      }
      if (!(await heard()) || !(await wait(900))) return;
      await say('Let’s replace m in the formula.', 'Let’s replace m in the formula.');
      if (!(await heard())) return;
      await fly(eqMRef.current, mText, C.m);
      if (!alive) return;
      setLanded(l => ({ ...l, m: true })); pop(eqMRef.current); setPlq(p => ({ ...p, on: false }));
      if (!(await wait(900))) return;
    }
    await say(`So the line is y = ${mText}x + ${b}.`, `So the line is y = ${mSpoken} x + ${b}.`, false, () => setHlEq('all'));
    if (!(await heard())) return;
    if (r.xq) {
      // (it. 660, Julian) y for one x worked out step by step, written on the graph: the formula with the numbers, the
      // product, the sum — each said, then shown — and only then the dashed way on the graph
      const prod = Math.round(m * r.xq * 1000) / 1000;
      const cm = (t: ReactNode) => <span style={{ color: C.m }}>{t}</span>, cb = (t: ReactNode) => <span style={{ color: C.b }}>{t}</span>, cq = (t: ReactNode) => <span style={{ color: C.chk }}>{t}</span>;
      const mN = Q === 1 ? P : `${P}/${Q}`;
      setPlq({ rows: [
        [<>x = {cq(r.xq)}: &nbsp;y = {cm(mN)} × {cq(r.xq)} + {cb(b)}</>],
        [<>{cm(mN)} × {cq(r.xq)} = {prod}</>],
        [<>{prod} + {cb(b)} = <span style={{ color: C.chk }}>{r.yq}</span></>],
      ], n: 0, color: C.chk, on: true });
      await say(`Now y for any x. Take x = ${r.xq}: y = ${mText} × ${r.xq} + ${b}.`, `Now we can find y for any x. Take x = ${r.xq}: y equals ${mSpoken} times ${r.xq}, plus ${b}.`, false, () => { setPlq(p => ({ ...p, n: 1 })); zoomTo(around(0, Math.min(nx, r.xq * 2 + nx / 10), 0, r.yq + ny / 10)); });
      if (!(await heard()) || !(await wait(500))) return;
      await say(`${mText} × ${r.xq} = ${prod}.`, `${mSpoken} times ${r.xq} is ${prod}.`, false, () => setPlq(p => ({ ...p, n: 2 })));
      if (!(await heard()) || !(await wait(600))) return;
      await say(`${prod} + ${b} = ${r.yq}. So y = ${r.yq}.`, `${prod} plus ${b} is ${r.yq}. So y is ${r.yq}.`, false, () => setPlq(p => ({ ...p, n: 3 })));
      if (!(await heard()) || !(await wait(600))) return;
      await say(`On the graph: up from ${r.xq} to the line, across to ${r.yq}.`, `On the graph: up from ${r.xq} to the line, then across to the y-axis: ${r.yq}.`);
      if (!(await heard()) || !(await draw(() => setStage(7), 1600))) return;
    }
    await say(`Done! y = ${mText}x + ${b}.`, 'Done! b is where the line crosses the y-axis, and m is the rise divided by the run.', true, () => { setHlEq(''); zoomTo(FULL); setPlq(p => ({ ...p, on: false })); });
    onDone();
  };
  (async () => {
    await Promise.resolve();
    if (!alive) return;
    await (read ? readGraph() : drawLine());
  })();
  return () => { alive = false; };
}
