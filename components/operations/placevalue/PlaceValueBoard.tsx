"use client";

// (it. 822, Julian — mock-ups in the chat, variant A) Place value, grade 1: a number from 10 to 99 (New Numbers) and
// Explain to Me shows what its two digits mean. The cubes come in one by one; ten at a time they climb into the TENS
// column and weld into a bar of ten (blue); the ones left over go to the ONES column (orange); then the digits rise,
// each in its column's colour, and the number is written out: 4 tens + 7 ones = 40 + 7. Slow, so a child can follow;
// every step's words in the balloon and read aloud (the page's explain timing: Pause / Prev / Next as on every board).
// Drawn in one SVG (it scales with the board, nothing runs into the words under it)
import { remK } from '../../math/remK';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { barsTop } from '../../explorer/balloonPlace';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';

// the two colours (variant A): tens a cool blue, ones a warm orange — each a little metal: light, colour, shade, edge
export const PV_TENS = { light: '#d7f2fe', mid: '#56b8e8', dark: '#1f6f9c', edge: '#164f6e', text: '#7dd3fc' };
export const PV_ONES = { light: '#fde4b8', mid: '#f2a24a', dark: '#b96f1c', edge: '#7a4810', text: '#fbbf6b' };
// the bar's lines between its cubes: a dark grey (Julian: not white)
const SEAM = '#3a4550';
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

// the picture's own units (the SVG's viewBox): the pile of cubes on top, the two columns under it. (it. 823, Julian:
// responsive) two shapes: a wide one, and a tall one for a phone held upright (fewer cubes a row, bigger cubes, the bars
// narrower and closer) — so the cubes are never specks
type Geo = { VW: number; VH: number; C: number; pool: { x: number; y: number; gap: number; perRow: number }; col: { y: number; h: number; tensX: number; onesX: number; w: number }; rod: { w: number; cell: number; top: number; step: number }; label: number };
const WIDE: Geo = { VW: 600, VH: 440, C: 16, pool: { x: 100, y: 22, gap: 20, perRow: 20 }, col: { y: 168, h: 262, tensX: 16, onesX: 312, w: 272 }, rod: { w: 18, cell: 15, top: 212, step: 27 }, label: 15 };
const TALL: Geo = { VW: 360, VH: 480, C: 18, pool: { x: 39, y: 10, gap: 24, perRow: 12 }, col: { y: 236, h: 236, tensX: 8, onesX: 186, w: 166 }, rod: { w: 14, cell: 13, top: 274, step: 18 }, label: 14 };

type Spot = { x: number; y: number; show: boolean; tens: boolean };

export default function PlaceValueBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const n = Math.max(10, Math.min(99, Math.round(numberValue(num1)) || 10));
  const tens = Math.floor(n / 10), ones = n % 10;
  // (it. 823) the shape for the room: tall on a narrow board (a phone held upright), wide elsewhere
  // (a low board — a phone held sideways — keeps the wide shape: its height is what is short)
  const G = (availableWidth ?? 640) < 480 && (!availableHeight || availableHeight > (availableWidth ?? 640) * 1.1) ? TALL : WIDE;
  const { VW, VH, C } = G, POOL = G.pool, COL = G.col, ROD = G.rod;
  // what the picture shows: how many cubes are out, how many tens are welded, the group climbing now (its cubes moved so
  // far), the ones moved, the digits up, the number written out
  // (at rest — before Explain to Me — the pile of cubes and the number are already there: the board is never empty)
  const [out, setOut] = useState(n);
  const [welded, setWelded] = useState(0);
  const [climb, setClimb] = useState<{ t: number; k: number } | null>(null);
  const [onesMoved, setOnesMoved] = useState(0);
  const [digits, setDigits] = useState(2);
  const [written, setWritten] = useState(false);
  // (it. 823, Julian: on a phone the balloon covered the cubes) the balloon goes under the number — the room kept for it
  // there — never over the picture
  const numRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const tick = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), ms));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      setOut(0); setWelded(0); setClimb(null); setOnesMoved(0); setDigits(0); setWritten(false);
      await say(`Here is the number ${n}. What do its two digits mean? Let us build it with cubes.`);
      if (!alive || !(await wait(1200))) return;
      await say(`Here are ${n} cubes, one for every one in ${n}.`);
      // (one by one — quicker when there are many, so the pile never takes too long)
      const each = n > 60 ? 45 : n > 30 ? 60 : 80;
      for (let i = 1; i <= n; i++) { setOut(i); if (!(await tick(each))) return; }
      if (!(await wait(1600))) return;
      await say('Counting one by one takes long. So we make groups of ten.');
      if (!(await wait(1200))) return;
      for (let t = 0; t < tens; t++) {
        await say(t === 0 ? 'Ten cubes make one ten. They go into the TENS column and become one bar.' : `Ten more cubes make another ten. That makes ${t + 1} tens.`);
        if (!alive) return;
        for (let k = 1; k <= 10; k++) { setClimb({ t, k }); if (!(await tick(130))) return; }
        if (!(await tick(1000))) return;
        setWelded(t + 1); setClimb(null);
        if (!(await wait(900))) return;
      }
      if (ones > 0) {
        await say(`${ones === 1 ? 'One cube is' : `${WORDS[ones][0].toUpperCase()}${WORDS[ones].slice(1)} cubes are`} left over: not enough for another ten. ${ones === 1 ? 'It is a one' : 'They are ones'}, and go into the ONES column.`);
        if (!alive) return;
        for (let j = 1; j <= ones; j++) { setOnesMoved(j); if (!(await tick(170))) return; }
        if (!(await wait(1800))) return;
      } else {
        await say('No cubes are left over. There are zero ones.');
        if (!(await wait(1400))) return;
      }
      await say(`${tens} ${tens === 1 ? 'ten' : 'tens'} and ${ones} ${ones === 1 ? 'one' : 'ones'}. The tens digit comes first: ${tens}. Then the ones digit: ${ones}.`, false, () => setDigits(1));
      if (!(await wait(1000))) return;
      setDigits(2);
      if (!(await wait(1800))) return;
      await say(`${tens} ${tens === 1 ? 'ten is' : 'tens are'} ${tens * 10}. So ${n} is ${tens * 10} and ${ones}.`, false, () => setWritten(true));
      if (!(await wait(1400))) return;
      await say(`Done! ${n} = ${tens} ${tens === 1 ? 'ten' : 'tens'} + ${ones} ${ones === 1 ? 'one' : 'ones'} = ${tens * 10} + ${ones}`, true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // where every cube is now: in the pile, climbing into its bar, gone into a welded bar, or in the ONES column
  const spots = useMemo<Spot[]>(() => Array.from({ length: n }, (_, i): Spot => {
    const t = Math.floor(i / 10), k = i % 10;
    const pile = { x: POOL.x + (i % POOL.perRow) * POOL.gap, y: POOL.y + Math.floor(i / POOL.perRow) * POOL.gap };
    if (i >= out) return { ...pile, show: false, tens: false };
    if (t < tens) {
      const rodX = tensRodX(G, t, tens) + (ROD.w - C) / 2, cellY = ROD.top + (9 - k) * ROD.cell + (ROD.cell - C) / 2;
      if (t < welded) return { x: rodX, y: cellY, show: false, tens: true };
      if (climb && climb.t === t && k < climb.k) return { x: rodX, y: cellY, show: true, tens: true };
      return { ...pile, show: true, tens: false };
    }
    const j = i - tens * 10;
    if (j < onesMoved) { const p = onesSpot(G, j, ones); return { ...p, show: true, tens: false }; }
    return { ...pile, show: true, tens: false };
  // (C, POOL, COL, ROD all come from G)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [G, n, tens, ones, out, welded, climb, onesMoved]);

  // (it. 823, Julian: responsive) as big as the board area allows — its width, and its height with room for the number
  // and the words under the picture (about 8rem) — never past 1000px (a big screen: one size, not a giant picture)
  // (a low board keeps less room under the picture: the balloon then finds its place beside it)
  // (it. 828) How to use's bar at the screen's bottom: room left for it — on a phone held sideways (the board's size set
  // by the height) the number at the bottom was under the bar, and the balloon under the number pushed up over it
  const [barRoom, setBarRoom] = useState(0);
  useEffect(() => {
    const f = () => { const t = barsTop(); const v = Number.isFinite(t) ? Math.max(0, window.innerHeight - t) : 0; setBarRoom(b => (Math.abs(b - v) < 4 ? b : v)); };
    f();
    const id = window.setInterval(f, 500);
    return () => window.clearInterval(id);
  }, []);
  const rk = remK(); // (it. 1102: the browser's letters bigger than 16px — the picture as much bigger)
  const avH = availableHeight ? Math.max(200 * rk, availableHeight * rk - (barRoom ? barRoom + 12 : 0)) : availableHeight;
  const byH = avH ? ((avH - Math.min(250 * rk, avH * 0.3)) * VW) / VH : Infinity;
  // (with How to use's bar it may be smaller: a phone held sideways had it at its smallest and the number still under the bar)
  const w = Math.round(Math.max(barRoom ? 200 : 280, Math.min(1000 * rk, (availableWidth ?? 640) * rk - 16, byH)));
  const cube = (s: Spot, i: number) => {
    const c = s.tens ? PV_TENS : PV_ONES;
    const style: CSSProperties = { transform: `translate(${s.x}px, ${s.y}px)`, opacity: s.show ? 1 : 0, transition: 'transform 1.1s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s' };
    return (
      <g key={i} data-tour-avoid style={style}>
        <rect width={C} height={C} rx={3} fill={`url(#pv${s.tens ? 't' : 'o'})`} stroke={c.edge} strokeWidth={1} style={{ transition: 'fill 0.9s, stroke 0.9s' }} />
        <rect x={2} y={1.2} width={C - 4} height={1.4} rx={0.7} fill="#fff" opacity={0.35} />
      </g>
    );
  };
  return (
    // (pb: the balloon's room under the number; data-say-left, it. 828: with no room there — How to use's bar at the
    // bottom of a phone held sideways — the balloon may stand on the board's left, where the screen is empty)
    <div data-say-left className="flex flex-col items-center gap-2 pt-2 desk:pt-[52px] pb-28" style={{ width: w }}>
      <svg data-pv-board viewBox={`0 0 ${VW} ${VH}`} width="100%" role="img" aria-label={`${n}: ${tens} tens and ${ones} ones`} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="pvt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={PV_TENS.light} /><stop offset=".6" stopColor={PV_TENS.mid} /><stop offset="1" stopColor={PV_TENS.dark} /></linearGradient>
          <linearGradient id="pvo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={PV_ONES.light} /><stop offset=".6" stopColor={PV_ONES.mid} /><stop offset="1" stopColor={PV_ONES.dark} /></linearGradient>
          <linearGradient id="pvbar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={PV_TENS.dark} /><stop offset=".4" stopColor={PV_TENS.light} /><stop offset=".55" stopColor={PV_TENS.mid} /><stop offset="1" stopColor={PV_TENS.dark} /></linearGradient>
        </defs>
        {/* the two columns */}
        {[{ x: COL.tensX, label: 'TENS', c: PV_TENS }, { x: COL.onesX, label: 'ONES', c: PV_ONES }].map(col => (
          <g key={col.label}>
            <rect data-pv-col={col.label} data-tour-avoid x={col.x} y={COL.y} width={COL.w} height={COL.h} rx={14} fill="#0f1a20" stroke="#22333b" />
            <text x={col.x + COL.w / 2} y={COL.y + 24} textAnchor="middle" fontSize={G.label} fontWeight={700} letterSpacing="0.16em" fill={col.c.text}>{col.label}</text>
          </g>
        ))}
        {/* the welded bars of ten: a clear edge, dark grey seams between their ten cubes */}
        {Array.from({ length: welded }, (_, t) => (
          <g key={`rod${t}`} data-tour-avoid style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animation: 'pvRodIn 0.9s cubic-bezier(0.2, 1.15, 0.4, 1) both' }}>
            <rect x={tensRodX(G, t, tens)} y={ROD.top} width={ROD.w} height={ROD.cell * 10} rx={3} fill="url(#pvbar)" stroke={PV_TENS.edge} strokeWidth={1.2} />
            {Array.from({ length: 9 }, (_, s) => <line key={s} x1={tensRodX(G, t, tens) + 1} x2={tensRodX(G, t, tens) + ROD.w - 1} y1={ROD.top + (s + 1) * ROD.cell} y2={ROD.top + (s + 1) * ROD.cell} stroke={SEAM} strokeWidth={1.4} />)}
          </g>
        ))}
        {spots.map(cube)}
      </svg>
      {/* the number, its digits in their columns' colours, and written out */}
      <div ref={numRef} data-pv-num data-tour-avoid className="flex flex-col items-center gap-1 min-h-[5.5rem]" aria-live="polite">
        <div className="text-[2.6rem] sm:text-[3rem] font-black leading-none tracking-wide">
          <span style={{ color: PV_TENS.text, opacity: digits >= 1 ? 1 : 0, display: 'inline-block', translate: digits >= 1 ? '0 0' : '0 14px', transition: 'opacity 0.7s, translate 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}>{tens}</span>
          <span style={{ color: PV_ONES.text, opacity: digits >= 2 ? 1 : 0, display: 'inline-block', translate: digits >= 2 ? '0 0' : '0 14px', transition: 'opacity 0.7s, translate 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}>{ones}</span>
        </div>
        <p className="text-[1rem] sm:text-[1.1rem] font-semibold text-zinc-300" style={{ opacity: written ? 1 : 0, transition: 'opacity 0.9s' }}>
          <b style={{ color: PV_TENS.text }}>{tens} {tens === 1 ? 'ten' : 'tens'}</b> + <b style={{ color: PV_ONES.text }}>{ones} {ones === 1 ? 'one' : 'ones'}</b> = <b style={{ color: PV_TENS.text }}>{tens * 10}</b> + <b style={{ color: PV_ONES.text }}>{ones}</b>
        </p>
      </div>
    </div>
  );
}

// the bars stand side by side in the middle of the TENS column
function tensRodX(G: Geo, t: number, count: number): number {
  const total = count * G.rod.w + (count - 1) * (G.rod.step - G.rod.w);
  return G.col.tensX + (G.col.w - total) / 2 + t * G.rod.step;
}
// the ones: in rows of three, in the middle of the ONES column, as high as the bars
function onesSpot(G: Geo, j: number, count: number): { x: number; y: number } {
  const per = 3, g = G.C + 10, rows = Math.ceil(count / per);
  const r = Math.floor(j / per), c = j % per, inRow = Math.min(per, count - r * per);
  const x0 = G.col.onesX + G.col.w / 2 - (inRow * g - (g - G.C)) / 2;
  const y0 = G.rod.top + (G.rod.cell * 10 - (rows * g - (g - G.C))) / 2;
  return { x: x0 + c * g, y: y0 + r * g };
}
