"use client";

// (it. 619–626, Julian) Slope & Lines (grade 7, U.S.): y = mx + b. Two ways (the switch under the equation):
// - Draw the line: m and b are set on their drums (the same steel drums as everywhere: m 1 … 40, b 0 … 40); Explain to
//   Me: b — where the line starts on the y-axis; m — 1 to the right, m up, a staircase; the line through its steps; a
//   check with one x.
// - Read a graph (it. 626): a line is drawn (New Numbers: another one), m and b are "?"; Explain to Me: b where it
//   crosses the y-axis, two points on grid corners, run and rise between them, m = rise ÷ run, the equation, then y for
//   one x read on the graph.
// The graph: 40 × 40, a number at every line, the axes going on twice as far past the end to their arrows, x / y past
// the arrows; every line sharp (no blur, no shadow, no 3D), the dotted ones too. Labels are placed where nothing else is:
// never on an axis or its numbers, a line, a point or another label. Each sentence is said first, then what it says is
// drawn. On a desktop the board stays put: m on the Step delay's line (centre on centre), the graph's top (the y
// arrow's tip) level with the drums' top, sized so the board area never scrolls.
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { CountDrum, OperandDrum, STEP_DELAYS_MS, type BoardProps } from '../../math/shared';
import { FitScale, SlideToggle } from '../../explorer/ModeToggle';
import { BigSwitch } from '../../ui/BigSwitch';
import { FormulaChip } from '../../ui/FormulaChip';
import { DigitDrums } from '../../math/OperandDrum';
import { LinesUploadControls } from './LinesUpload';
import { useAlignToBand } from '../../explorer/alignToBand';
import { BOTH, legendSize } from '../grade8/twice';
import { remK } from '../../math/remK';
import { upIndex, useUploaded } from './linesUploadStore';
import { flyValue, useViewBoxGlide, aroundView } from './linesFx';

import { value, N, CELL, W, NX, setScale, EASE_MODE, X, readScale, YD, drawScale, nice, C, DRAW_MS, isCompact, rowsOver, SANS, hit, planDraw, planRead, Var, Tag, PL, PB, H, NY, Y, type Mode, type Rect } from './linesGeo';
import { explainLines } from './linesScript';
import { linesGraph, TWICE } from './linesGraph';
import { fitLines } from './linesFit';

// (it. 645) the mode of the last board drawn (see the mode change's animation)
let lastMode: Mode | null = null;
// (it. 650) the Bigger numbers setting of the last board drawn
let lastBig: boolean | null = null;
let lastDec: boolean | null = null;

export default function LinesBoard({ num1, num2, run, onStatus, onDone, availableWidth, mode = 'draw', onMode, stepDelay = 0, setStepDelay, readSlope = [1, 1], big = false, onBig, dec = false, onDec }: BoardProps & { dec?: boolean; onDec?: (on: boolean) => void; mode?: Mode; onMode?: (m: Mode) => void; stepDelay?: number; setStepDelay?: (v: number) => void; readSlope?: [number, number]; big?: boolean; onBig?: (on: boolean) => void }): ReactElement {
  const read = mode === 'read';
  const n1 = Math.max(1, value(num1.digits)), b = value(num2.digits);
  // (it. 837) Draw line: a file's lines (Upload m & b) — all on the graph, the one on the drums bold; m and b put on the
  // drums as if turned there
  const up = useUploaded();
  const drumsCtx = useContext(DigitDrums);
  const setLine = (mm: number, bb: number) => { drumsCtx?.set('n1', mm); drumsCtx?.set('n2', bb); };
  // (it. 632) Read graph: the slope as rise / run (a fraction for the gentle ones); Draw line: the drum's whole number
  const [P, Q] = read && readSlope[0] === n1 ? readSlope : [n1, 1];
  const m = P / Q;
  const mText = Q === 1 ? String(P) : `${P}/${Q}`;
  const mSpoken = Q === 1 ? String(P) : `${P} over ${Q}`;
  // (it. 633) the axes' ends: Read graph's own scale, Draw line's 40 × 40
  // (it. 725) Draw line on a desktop / tablet (not a phone, where the magnifier follows the steps): its own scale
  const phoneNow = typeof window !== 'undefined' && window.matchMedia('(max-width: 47.99rem), (max-height: 37.49rem)').matches;
  const scaled = !read && !phoneNow;
  // (it. 727, Julian) a phone too: its axes follow the line (big numbers: bigger axes), the magnifier following the steps on them
  // (it. 837) a file's lines on the graph: the axes tall enough for all of them, not only the one on the drums
  const upNeed = !read && up ? Math.max(...up.lines.map(l => l.b + l.m * 8)) : 0;
  const [nx, ny0] = read ? readScale(m, b) : drawScale(m, b);
  const ny = upNeed > ny0 ? (YD.find(n => n >= upNeed) ?? YD[YD.length - 1]) : ny0;
  setScale(nx, ny);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const d = useMemo(() => planDraw(m, b), [m, b, nx, ny]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const r = useMemo(() => planRead(m, b, Q), [m, b, Q, nx, ny]);
  // Draw: 0 nothing yet, 1 the b point, then 2 + 2(k − 1) the k-th run, 3 + 2(k − 1) its rise and point; 20 the line,
  // 21 the check. Read: 0 the line, 1 b, 2 the first point, 3 the second, 4 the run, 5 the rise, 6 m found, 7 y for xq
  const [stage, setStage] = useState(0);
  const [hlEq, setHlEq] = useState<'' | 'm' | 'b' | 'all'>('');
  // (it. 724) the check drawn in: up from the x-axis to the point (v), then across to the y-axis (h), 0 … 1
  const [chk, setChk] = useState({ v: 0, h: 0 });
  useEffect(() => { if (stage < 20) setChk({ v: 0, h: 0 }); }, [stage]);
  // (it. 654) the slope's demonstration: a line through b at slope `m` (turning 1 → 2 → 3)
  // (it. 699, Julian) every slope shown stays: m = 1, then 2 beside it, then 3 — each one drawn growing out of b (`grow`:
  // how far the newest is drawn, 0 … 1), each a lighter shade than the one before; all fade out together at the end
  const [demo, setDemo] = useState<{ ms: number[]; grow: number; on: boolean } | null>(null);
  const graphRef = useRef<SVGSVGElement>(null);
  // (it. 637, Julian) Read graph: the plaque in the graph's corner (b = …; then x₁, y₁ / x₂, y₂ / the formula / the
  // numbers, a row at a time, each calculation on one row), and the value found flying from it into the equation
  const [plq, setPlq] = useState<{ rows: ReactNode[][]; n: number; color: string; on: boolean }>({ rows: [], n: 0, color: C.b, on: false });
  const [landed, setLanded] = useState({ b: false, m: false });
  const plqOn = useRef(false);
  plqOn.current = plq.on;
  const plaqueRef = useRef<HTMLDivElement>(null);
  // the plaque's size (measured), for its place
  const [pw, setPw] = useState(0), [ph, setPh] = useState(0);
  useLayoutEffect(() => {
    const el = plaqueRef.current;
    if (el) { setPw(el.offsetWidth); setPh(el.offsetHeight); }
  }, [plq.rows, plq.n]);
  const eqMRef = useRef<HTMLSpanElement>(null), eqBRef = useRef<HTMLSpanElement>(null);
  const fly = (to: HTMLElement | null, text: string, color: string) => flyValue(plaqueRef.current, to, text, color);
  const pop = (el: HTMLElement | null) => el?.animate([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
  // (it. 632, Julian) the magnifier: on a phone / tablet, Read graph's explanation glides the graph in on what it speaks
  // of (b, the two points with their run and rise, the y read), its numbers and labels growing with it; back to the
  // whole graph at the end. `vb`: the part of the graph shown (its viewBox)
  const FULL: [number, number, number, number] = [0, 0, W, H];
  const { vb, zoomRef, zoomTo } = useViewBoxGlide(FULL);
  // the view box around a part of the graph (graph units), the svg's shape kept
  // (it. 655, Julian) the axes stay where they are on the screen: the y-axis at its place from the left edge, the x-axis
  // (or, when the part shown is high above it, its rule) at its place near the bottom — only the units grow. The part
  // asked for (x from 0 to x1, y from y0 to y1) fits to the right of the y-axis and above the x-axis' place; the origin
  // stays in its corner when the part is low enough, otherwise the picture rises (the rule stays at the bottom)
  const around = (_x0: number, x1: number, y0: number, y1: number) => aroundView(kRef.current, x1, y0, y1);

  useEffect(() => explainLines({ run, onStatus, graphRef, setDemo, plqOn, setHlEq, setPlq, m, b, d, around, zoomTo, setStage, zoomRef, setChk, onDone, nx, ny, fly, eqBRef, setLanded, pop, r, mText, mSpoken, Q, P, eqMRef, FULL, read }), [run]); // eslint-disable-line react-hooks/exhaustive-deps -- (the board is remounted, a new key, for every new run and mode)

  // (it. 645–646, Julian) every screen: changing Draw line ⇄ Read graph, what changes comes in animated — to Draw line from
  // the left, to Read graph from below (m, b and the equation; the graph; Bigger numbers)
  const bandRowRef = useRef<HTMLDivElement>(null);
  const paramsRef = useRef<HTMLDivElement>(null), graphWrapRef = useRef<HTMLDivElement>(null), bigRef = useRef<HTMLDivElement>(null);
  // (it. 650) a new board starts in the desktop layout and turns compact a moment later (`compact`, set by `fit`): the
  // animation waits for the layout it is meant for, so it isn't run on elements about to be replaced
  const pendingMode = useRef(false);
  useLayoutEffect(() => {
    const was = lastMode;
    lastMode = mode;
    if (was && was !== mode) pendingMode.current = true;
  }, [mode]);
  const runModeAnim = (compactNow: boolean) => {
    const from = mode === 'draw' ? 'translateX(-56px)' : 'translateY(48px)';
    // (it. 646, Julian) on a desktop too: m / b and the equation (their column), the graph, and Bigger numbers under the
    // buttons (MathExplorer's, outside the board). (it. 648) on a desktop 125ms slower
    const dur = compactNow ? 1100 : 1225;
    // (under the switch: Bigger numbers in Read graph, the Formula plate in Draw line — it. 651)
    const under = mode === 'draw'
      ? (compactNow && !rowsOver() ? rootRef.current?.querySelector<HTMLElement>('.mx-formula') : document.querySelector<HTMLElement>('[data-rows] .mx-formula, .mx-lines-desk-only .mx-formula')?.parentElement)
      : (compactNow && !rowsOver() ? bigRef.current : document.querySelector<HTMLElement>('[data-rows] .mx-big, .mx-lines-desk-only .mx-big')?.parentElement);
    [compactNow ? paramsRef.current : colRef.current, graphWrapRef.current, under ?? null].forEach((el, i) => el?.animate(
      [{ transform: from, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: dur, delay: i * 90, easing: EASE_MODE, fill: 'backwards' }));
    // (the m / b drums, drawn over the board and moved with their places every frame: they fade in with the column)
    if (mode === 'draw') document.querySelectorAll<HTMLElement>('[data-drum-real]').forEach(el => el.animate(
      [{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: EASE_MODE, fill: 'backwards' }));
  };

  // the graph's size, and the m row's place (`lift`)
  const rootRef = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.8);
  // (it. 725) Draw line on a desktop / tablet: its labels as big on the screen as at full size (the graph may be drawn smaller)
  // (it. 727) a phone too (its axes follow the line now, so the whole drawing is often in view, not magnified)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const dl = useMemo(() => (!read && k < 0.95 ? planDraw(m, b, 1 / Math.max(scaled ? 0.55 : 0.45, k)) : d), [d, k, scaled, read]);
  const kRef = useRef(0.8);
  kRef.current = k;
  const [lift, setLift] = useState(0);
  const [tip, setTip] = useState(0);
  const [compact, setCompact] = useState(false);
  const [rowsOn, setRowsOn] = useState(false);
  const [side, setSide] = useState(false);
  // (it. 880) the graph under the controls (not beside them): the controls at the Explain to Me box's edges
  // (a phone held upright only: sideways the box is in the column beside the board)
  useAlignToBand(bandRowRef, compact && !side && !rowsOn, '(orientation: portrait) and (width < 48rem)');
  const [off, setOff] = useState(0);
  const offRef = useRef(0);
  const colRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef(0);
  const [slideX, setSlideX] = useState(0);
  useLayoutEffect(() => fitLines({ rootRef, setCompact, setRowsOn, setLift, setTip, offRef, setOff, availableWidth, setSide, graphWrapRef, setK, graphRef, colRef, slideRef, setSlideX }), [availableWidth]);

  // (it. 650) the mode change's animation, once the layout is the right one (see `pendingMode`)
  useLayoutEffect(() => {
    if (!pendingMode.current && !pendingLine.current) return;
    const compactNow = isCompact();
    if (compactNow !== compact || !graphWrapRef.current) return;
    if (pendingMode.current) { pendingMode.current = false; runModeAnim(compactNow); }
    if (pendingLine.current) {
      pendingLine.current = false;
      const el = graphRef.current?.querySelector<SVGLineElement>(`line[stroke="${C.line}"]`);
      if (el) {
        const len = Math.hypot(Number(el.getAttribute('x2')) - Number(el.getAttribute('x1')), Number(el.getAttribute('y2')) - Number(el.getAttribute('y1'))) || 1;
        const dur = compactNow ? 1100 : 1225;
        el.animate([{ strokeDasharray: `${len}`, strokeDashoffset: `${len}` }, { strokeDasharray: `${len}`, strokeDashoffset: '0' }], { duration: dur, easing: EASE_MODE });
      }
    }
  });
  // (it. 650, Julian) Read graph: Bigger numbers on / off draws the new line in (as a line being drawn, from its start on
  // the y-axis), at the same pace as the mode change. (The board may be a new one: the last setting is kept outside it)
  const pendingLine = useRef(false);
  useLayoutEffect(() => {
    const was = lastBig, wasDec = lastDec;
    lastBig = big; lastDec = dec;
    // (it. 699: the Decimal switch too)
    if (read && ((was !== null && was !== big) || (wasDec !== null && wasDec !== dec)) && !pendingMode.current) pendingLine.current = true;
  }, [big, dec, read, mode]);

  const ln = (x1: number, y1: number, x2: number, y2: number, c: string, on: boolean, key: string, width = 2.5, dashed = false, dash = '5 4', ms = DRAW_MS) => {
    const len = Math.hypot(X(x2) - X(x1), Y(y2) - Y(y1)) || 1;
    // drawn in by its dash (hidden until then: a cap would leave a dot at its end); a dotted line just appears
    const style = dashed
      ? { opacity: on ? 1 : 0, transition: 'opacity 400ms' }
      : { strokeDasharray: `${len}`, strokeDashoffset: on ? 0 : len, opacity: on ? 1 : 0, transition: `stroke-dashoffset ${ms}ms cubic-bezier(0.45,0,0.25,1), opacity ${on ? 120 : 400}ms` };
    return <line key={key} data-curve x1={X(x1)} y1={Y(y1)} x2={X(x2)} y2={Y(y2)} stroke={c} strokeWidth={width} strokeLinecap="butt" strokeDasharray={dashed ? dash : undefined} style={style} />;
  };
  const dotAt = (x: number, y: number, c: string, on: boolean, key: string, rad = 5) => (
    <circle key={key} cx={X(x)} cy={Y(y)} r={rad} fill={c} stroke="#0d1117" strokeWidth="1.5" style={{ opacity: on ? 1 : 0, transition: 'opacity 300ms' }} />
  );
  const eqDim = (part: 'm' | 'b' | 'x') => (hlEq && hlEq !== 'all' && hlEq !== part ? 'opacity-45' : 'opacity-100');
  const rowCls = 'flex items-center gap-3 h-12';
  // Read: m and b stay "?" until found
  const mShown = !read || (stage >= 6 && landed.m), bShown = !read || (stage >= 1 && landed.b);
  const bOn = read ? stage >= 1 : stage >= 1;

  // m or b: its drum (Draw), or a box with "?" / the number found (Read)
  const slot = (part: 'n1' | 'n2', shown: boolean, v: number, color: string) => (read ? (
    <div className="relative h-10 shrink-0 rounded-md border-2 bg-zinc-900 flex items-center justify-center font-black text-[1.5rem] text-zinc-100 transition-colors duration-500" style={{ width: 'calc(3.5rem + 5px)', borderColor: color, fontFamily: SANS }}>
      {shown ? (part === 'n1' ? frac(P, Q) : v) : <span className="text-zinc-500">?</span>}
    </div>
  ) : <OperandDrum part={part} />);
  const letter = (v: 'm' | 'b', color: string) => (
    /* (the same width for "m =" and "b =": their drums one above the other) */
    /* (it. 880, Julian: b too far from its "=" — b is narrower than m; the letters a little smaller) the letter right
       against its "=" (the same 6px for m and b), the two pushed to the right: the drums still one above the other */
    <span className={`inline-flex ${rowsOn ? 'w-auto' : 'w-[3.1rem]'} items-center justify-end gap-1.5`}>
      <span className="font-serif italic font-black text-[1.6rem] leading-none" style={{ color }}>{v}</span>
      <span className="font-serif font-black text-[1.5rem] leading-none text-zinc-200">=</span>
    </span>
  );

  // the magnifier (phone / tablet, Read graph): how much it is magnified, and sizes given in screen px whatever the zoom
  // (it. 633, Julian) every screen: desktop, tablet, phone
  // (it. 651, Julian) Draw line too, on a phone (upright or sideways), not a tablet: its graph is too small to follow the steps
  // (it. 725) Draw line on a desktop / tablet: drawn with the scales (as Read graph), but nothing glides (no magnifier)
  const zoomable = read || phoneNow || scaled;
  zoomRef.current = read || phoneNow;
  const z = zoomable ? W / vb[2] : 1;
  const fs = (px: number) => px / Math.max(0.05, k * z);
  const near = z >= 1.5;
  // the scales on the screen: px per unit on each axis, the grid's steps and the numbers' steps
  const ux = ((CELL * N) / nx) * k * z, uy = ((CELL * N) / ny) * k * z;
  const gx = nice(ux, 6, [1, 2, 5, 10, 20, 50]), gy = nice(uy, 6, [1, 2, 5, 10, 20, 50]);
  // (it. 725) Draw line's own scale on a desktop / tablet: the numbers as big as on its old 40 × 40 (14px)
  const tf = fs(scaled ? 14 : near ? 12 : compact ? 9.5 : 10.5);
  const lx = nice(ux, tf * k * z * 2.2), ly = nice(uy, tf * k * z * 2.2);
  const ticksX = Array.from({ length: Math.floor(nx / lx) }, (_, i) => (i + 1) * lx);
  const ticksY = [...new Set([...Array.from({ length: Math.floor(ny / ly) }, (_, i) => (i + 1) * ly), ...(ny === 100 && ly >= 20 ? [50] : [])])];
  // the part shown's bottom edge: the x-axis is pinned there when the magnifier is high above it
  const vBottom = vb[1] + vb[3];
  // (it. 655) the x-axis' place on the screen (as unzoomed): the rule is drawn there when the axis itself is below it
  const axisAt = vBottom - (PB * vb[2]) / W;
  const pinX = zoomable && z > 1.15 && Y(0) > axisAt + 1;
  // a fraction p / q, written one over the other
  const frac = (p: number, q: number) => (q === 1 ? String(p) : (
    <span className="inline-flex flex-col items-center align-middle leading-[1.05] text-[0.62em] mx-[2px]"><span className="border-b-[1.5px] border-current px-[2px]">{p}</span><span>{q}</span></span>
  ));
  // the plaque's letters: as the graph grows (desktop 22px, phone ~16px; a short graph held sideways: smaller, 13px at least)
  const pfs = Math.round(Math.max(13, Math.min(20, W * k * 0.04, H * k * 0.044)));
  // (it. 640, Julian) where the plaque goes: at the right edge, just under the line (the line rises to the right, so the
  // plaque's left edge decides), below the run / rise when it reaches over them, and clear of the speech bubble under the
  // graph; the text written right on the graph, no frame
  const gw = W * k, gh = H * k, pRight = Math.round(Math.max(8, gw * 0.025));
  const view = zoomable ? vb : FULL;
  const sxOf = (x: number) => ((X(x) - view[0]) / view[2]) * gw, syOf = (y: number) => ((Y(y) - view[1]) / view[3]) * gh;
  const gxOf = (sx: number) => ((view[0] + (sx / gw) * view[2] - PL) * NX) / (CELL * N);
  const lineSy = (sx: number) => syOf(b + m * Math.max(0, gxOf(sx)));
  // the lowest it may go: above the x-axis's numbers and the speech bubble under the graph
  // (it. 729: a phone held upright has its balloon under the graph — only the x-axis' numbers to keep clear)
  const uprightP = phoneNow && typeof window !== 'undefined' && window.matchMedia('(orientation: portrait)').matches;
  const pMax = uprightP ? syOf(0) - ph - 8 : Math.min(gh - ph - (compact ? 44 : 64), syOf(0) - ph - 8);
  // A: at the right, under the line (and under the run / rise when it reaches over them)
  const aLeft = gw - pRight - pw;
  let aTop = Math.max(10, lineSy(aLeft) + 16);
  if (read && stage >= 2 && r.run > 0 && aLeft < sxOf(r.x2) + 80) aTop = Math.max(aTop, syOf(r.y1) + 46);
  // (it. 652) Draw line: under the whole staircase when it reaches over it (the staircase starts at b, its lowest point)
  if (!read && aLeft < sxOf(Math.min(d.steps, Math.floor((stage - 1) / 2))) + 60) aTop = Math.max(aTop, syOf(b) + 34);
  // B: at the top left, over the line (when A has no room)
  // (it. 730: clear of the y-axis' letter y at its top)
  const bLeft = Math.max(sxOf(0) + 34, 10), bTop = 10;
  const bFits = read
    ? bTop + ph + 14 < lineSy(bLeft + pw) && (stage < 2 || r.run <= 0 || bTop + ph + 14 < syOf(r.y2) - 20 || bLeft + pw + 10 < sxOf(r.x1))
    // (Draw line: above the line, clear of the points' labels just over it)
    : bTop + ph + 34 < lineSy(bLeft + pw);
  // (Draw line: the top left first — the staircase is under the line — then the right)
  // (it. 729, Julian) a phone held upright: the balloon is under the graph now, the plaque over the line first (the empty
  // top left of the first quadrant) when there is room for it there; a steep line: under it, as before
  const useB = read ? (uprightP ? bFits : aTop > pMax && bFits) : bFits;
  // (it. 640, Julian) neither has room (a very small graph): it stays under the line / the run and rise and gets smaller
  // until it fits (down to 55%), rather than lying over anything
  const squeeze = !useB && aTop > pMax && ph > 0 ? Math.max(0.55, Math.min(1, (pMax + ph - aTop) / ph)) : 1;
  const pTop = Math.round(useB ? bTop : squeeze < 1 ? Math.max(10, aTop) : Math.max(10, Math.min(aTop, pMax)));
  let pPos: CSSProperties = useB ? { left: Math.round(bLeft), top: pTop } : { right: pRight, top: Math.min(pTop, Math.round(gh - 10 - ph * squeeze)), ...(squeeze < 1 ? { transform: `scale(${squeeze})`, transformOrigin: 'top right' } : {}) };
  // (it. 729, Julian) a phone held upright, Read graph: over the line at the top left when it fits there, otherwise at the
  // bottom right, just over the x-axis' numbers (the balloon is under the graph) — always its own size
  if (read && uprightP && !useB) pPos = { right: pRight, top: Math.round(Math.max(10, pMax)) };
  // (it. 652) Draw line: the calculations keep clear of the staircase drawn so far (and its labels); until the line is
  // drawn the top right corner is free (the magnifier keeps room above the steps), then over or under the line
  if (!read) {
    const sd = Math.max(0, Math.min(d.steps, Math.floor((stage - 1) / 2)));
    const sL = sxOf(0) - 70, sR = sxOf(sd) + 64, sT = syOf(b + m * sd) - 18, sB = syOf(b) + 30;
    const free = (l: number, t: number) => !(stage >= 1 && l < sR && l + pw > sL && t < sB && t + ph > sT) && t >= 8 && t <= pMax + 1;
    const right = gw - pRight - pw;
    const lineOk = (t: number, l: number) => stage < 20 || t > lineSy(l) + 14 || t + ph + 14 < lineSy(l + pw);
    const spots: [number, number, 'l' | 'r'][] = [[right, 10, 'r'], [Math.round(bLeft), 10, 'l'], [right, Math.round(aTop), 'r'], [right, Math.round(sB + 4), 'r'], [Math.round(bLeft), Math.round(sB + 4), 'l'], [right, Math.round(pMax), 'r']];
    const spot = spots.find(([l, t]) => free(l, t) && lineOk(t, l));
    if (spot) pPos = spot[2] === 'r' ? { right: pRight, top: spot[1] } : { left: spot[0], top: spot[1] };
  }
  const axisFs = zoomable ? fs(17) : Math.max(24, 17 / Math.max(0.05, k));
  // (it. 699, Julian) magnified, the labels have fixed places by their points — when two of them (a point's coordinates
  // and the run / rise, say, on a gentle slope) would touch, the later one goes above its point, or under it, so they
  // never cross. All places worked out at once, so a label never jumps when the next one appears
  const zPos: Record<string, { x: number; y: number }> = {};
  if (read && zoomable && r.run > 0) {
    const fz = fs(12.5);
    const want: [string, number, number, number, number, string][] = [
      ['zp1', r.x1, r.y1, -2, 17, `(${r.x1}, ${r.y1})`], ['zp2', r.x2, r.y2, 7, 4, `(${r.x2}, ${r.y2})`],
      ['zrun', (r.x1 + r.x2) / 2, r.y1, -22, 33, `run = ${r.run}`], ['zrise', r.x2, (r.y1 + r.y2) / 2, 6, 4, `rise = ${r.y2 - r.y1}`],
      ['zq', r.xq, r.yq, 7, 4, `(${r.xq}, ${r.yq})`],
    ];
    const taken: Rect[] = [r.x1 > 0 ? [r.x1, r.y1] : null, [r.x2, r.y2], r.xq ? [r.xq, r.yq] : null]
      .filter((p): p is number[] => !!p).map(([px, py]) => ({ x1: X(px) - fs(6), y1: Y(py) - fs(6), x2: X(px) + fs(6), y2: Y(py) + fs(6) }));
    // (the axes' numbers too: the band under the x-axis and the column left of the y-axis)
    taken.push({ x1: X(0) - tf * 4, y1: Y(0) - fs(2), x2: X(NX) + fs(60), y2: Y(0) + tf * 1.6 }, { x1: X(0) - tf * 4, y1: Y(NY) - fs(60), x2: X(0) + fs(2), y2: Y(0) + tf * 1.6 });
    for (const [key, px, py, dx, dy, t] of want) {
      if (key === 'zp1' && !(r.x1 > 0)) continue;
      if (key === 'zq' && !r.xq) continue;
      const w = t.length * fz * 0.58;
      // its own place first, then above its point, then under it, then the same a little to the left
      const tries: [number, number][] = [[dx, dy], [dx, -9], [dx, 22], [-4 - t.length * 7.2, -9], [-t.length * 7.2, 22], [dx, -24], [dx, 37]];
      let pick = { x: X(px) + fs(dx), y: Y(py) + fs(dy) };
      for (const [tx, ty] of tries) {
        const box = { x1: X(px) + fs(tx) - fs(2), y1: Y(py) + fs(ty) - fz, x2: X(px) + fs(tx) + w + fs(2), y2: Y(py) + fs(ty) + fs(3) };
        if (!taken.some(o => hit(box, o))) { pick = { x: X(px) + fs(tx), y: Y(py) + fs(ty) }; taken.push(box); break; }
      }
      zPos[key] = pick;
    }
  }
  const zl = (x: number, y: number, dx: number, dy: number, t: string, c: string, key: string) => {
    const at = zPos[key];
    return <text key={key} x={at ? at.x : X(x) + fs(dx)} y={at ? at.y : Y(y) + fs(dy)} fill={c} fontSize={fs(12.5)} fontWeight={800} fontFamily={SANS}>{t}</text>;
  };

  // m, b and the equation; the graph (both layouts)
  // (it. 838, Julian — mock-up A, then "2 points are enough") the file's line on the drums: two of its points, whole
  // numbers, far apart but on the graph, each with dashed lines to both axes and its (x, y) beside it — no background, on
  // the side where no line, no dashed line and not the other label is; its x and y on the axes in its colour (the axis'
  // own numbers close to them hidden). Not while it is explained (the explanation draws its own check)
  const upAt = read ? -1 : upIndex(up, m, b);
  const upCol = upAt >= 0 && up ? up.lines[upAt].color : '';
  const upPts: { x: number; y: number }[] = [];
  if (upAt >= 0 && !run) {
    const fits = (x: number) => x <= NX * 0.85 && b + m * x <= NY * 0.9;
    const pair = ([[2, 6], [2, 5], [2, 4], [1, 4], [1, 3], [1, 2], [1]] as number[][]).find(p => p.every(fits));
    for (const x of pair ?? []) upPts.push({ x, y: b + m * x });
  }
  const upFz = fs(14);
  const upLabels: { x: number; y: number; t: string }[] = [];
  // (a line through a box: the line's y at the box's two sides, against the box's top and bottom)
  const cuts = (bx: Rect) => (up?.lines ?? []).filter(l => {
    const gx = (sx: number) => ((sx - X(0)) * NX) / (X(NX) - X(0));
    const g1 = Math.max(0, gx(bx.x1)), g2 = Math.min(NX, gx(bx.x2));
    if (g2 < g1) return false;
    const ya = Y(l.b + l.m * g1), yb = Y(l.b + l.m * g2), wide = Math.max(1, X(g2) - X(g1));
    const half = l.twin ? (fs(TWICE) * BOTH.w * Math.hypot(yb - ya, wide)) / 2 / wide : 0; // (the same line twice is a wide one)
    return Math.min(ya, yb) - half <= bx.y2 && Math.max(ya, yb) + half >= bx.y1;
  }).length;
  const dashes: Rect[] = upPts.flatMap(pt => [
    { x1: X(pt.x) - fs(3), y1: Y(pt.y), x2: X(pt.x) + fs(3), y2: Y(0) },
    { x1: X(0), y1: Y(pt.y) - fs(3), x2: X(pt.x), y2: Y(pt.y) + fs(3) },
    { x1: X(pt.x) - fs(6), y1: Y(pt.y) - fs(6), x2: X(pt.x) + fs(6), y2: Y(pt.y) + fs(6) },
  ]);
  // (it. 1149) the same line twice in the file: the legend, in the corner no line and no dashed line comes to — the top left first, always in sight
  const upTwin = (upAt >= 0 ? up?.lines[upAt] : up?.lines.find(l => l.twin))?.twin, lgF = fs(12.5 * remK()), lg = legendSize(lgF), lgX = [X(0) + fs(8), X(NX) - lg.w - fs(8)], lgY = [Y(NY) + fs(8), Y(0) - lg.h - fs(8)];
  const lgBox = !read && !run && upTwin ? ([[0, 0], [1, 1], [1, 0], [0, 1]] as const).map(([i, j], n) => { const o = { x1: lgX[i], y1: lgY[j], x2: lgX[i] + lg.w, y2: lgY[j] + lg.h }; return { ...o, bad: cuts(o) * 10 + dashes.filter(q => hit(o, q)).length * 3 + n * 0.1 }; }).reduce((p, q) => (q.bad < p.bad ? q : p)) : null;
  // (no free corner on a small graph: the list beside it, with the same bits of line, says it; a phone upright has no list)
  const upLegend = lgBox && upTwin && (lgBox.bad < 1 || compact) ? { at: [lgBox.x1, lgBox.y1] as [number, number], f: lgF, names: upTwin.map(i => `Line ${i + 1}`) as [string, string] } : null;
  if (upPts.length && up) {
    const taken: Rect[] = lgBox && upLegend ? [...dashes, lgBox] : [...dashes];
    for (const pt of upPts) {
      const t = `(${pt.x}, ${pt.y})`, w = t.length * upFz * 0.56, px = X(pt.x), py = Y(pt.y);
      // (around the point, nearest first; then further out — lines crossing close by (y = x + 12 through (2, 14)); and if
      // no place is free, the one crossed by fewest lines)
      const tries: [number, number][] = [[fs(8), fs(18)], [-fs(8) - w, -fs(9)], [fs(8), -fs(9)], [-fs(8) - w, fs(18)], [fs(8), fs(32)], [-fs(8) - w, -fs(23)], [fs(14), fs(4)], [-fs(14) - w, fs(4)]];
      // (then a wider ring of places, further and further out)
      for (const rr of [24, 36, 50, 64]) for (const [ux, uy] of [[1, 1], [-1, -1], [1, -1], [-1, 1], [1, 0], [-1, 0], [0, 1], [0, -1]]) tries.push([ux >= 0 ? fs(rr * ux + (ux ? 0 : -w / fs(1) / 2)) : -fs(rr) - w, uy * fs(rr) + fs(5)]);
      let pick: [number, number] = tries[0], pickBox: Rect | null = null, best = Infinity;
      for (const [dx, dy] of tries) {
        // (the text's whole box: from above the digits down to the tails of the brackets)
        const bx = { x1: px + dx - fs(2), y1: py + dy - upFz * 0.8, x2: px + dx + w + fs(2), y2: py + dy + upFz * 0.24 };
        const inside = bx.x1 > X(0) + fs(4) && bx.x2 < X(NX) + fs(30) && bx.y1 > Y(NY) - fs(10) && bx.y2 < Y(0) - fs(4);
        const cost = (inside ? 0 : 100) + cuts(bx) * 10 + taken.filter(o => hit(bx, o)).length * 5 + Math.hypot(dx, dy) / fs(400);
        if (cost < best) { best = cost; pick = [dx, dy]; pickBox = bx; }
        if (cost < 1) break;
      }
      if (pickBox) taken.push(pickBox);
      upLabels.push({ x: px + pick[0], y: py + pick[1], t });
    }
  }
  // (the axis' own numbers too close to those of the points: hidden)
  const nearUpX = (n: number) => upPts.some(pt => Math.abs(X(n) - X(pt.x)) < tf * 1.6);
  const nearUpY = (n: number) => upPts.some(pt => Math.abs(Y(n) - Y(pt.y)) < tf * 1.2);
  const mSlot = <>{letter('m', C.m)}{slot('n1', mShown, m, C.m)}</>, bSlot = <>{letter('b', C.b)}{slot('n2', bShown, b, C.b)}</>;
  const equation = (cls: string) => (
    <p data-fit className={`${cls} text-[1.34rem] font-bold text-zinc-100 whitespace-nowrap`} style={{ fontFamily: SANS, fontVariantNumeric: 'lining-nums tabular-nums' }}>
      <span className={`transition-opacity ${eqDim('x')}`}><Var>y</Var> = </span>
      <span ref={eqMRef} className={`inline-block transition-opacity ${eqDim('m')}`} style={{ color: C.m }}>{mShown ? <Tag l="m">{frac(P, Q)}</Tag> : <Var>m</Var>}</span>
      <span className={`transition-opacity ${eqDim('x')}`}>{/* (it. 633, Julian) 2px between m and x */}<span className="ml-[2px]"><Var>x</Var></span> + </span>
      <span ref={eqBRef} className={`inline-block transition-opacity ${eqDim('b')}`} style={{ color: C.b }}>{bShown ? <Tag l="b">{b}</Tag> : <Var>b</Var>}</span>
    </p>
  );
  const params = (
    <>
        <div data-fit className={rowCls}>{mSlot}</div>
        {/* (it. 624, Julian) b a little lower: twice the gap between the drums (8 → 16px); the equation comes down with it */}
        <div data-fit className={`${rowCls} mt-2`}>{bSlot}</div>
        {/* (it. 621, Julian) digits and letters the same height: lining digits (Georgia's old-style 3 and 4 hang below
            the line, its 1 is small) and y / x drawn bigger, their x-height as tall as a digit */}
        {equation('mt-5')}
        {/* (it. 837) a desktop / tablet: under the equation, with the list of the file's lines */}
        {!read && !compact && <LinesUploadControls m={m} b={b} disabled={run} setLine={setLine} legend />}
    </>
  );
  const graphEl = (
    linesGraph({ graphWrapRef, tip, k, compact, side, graphRef, z, zoomable, vb, FULL, read, m, b, nx, gx, fs, ny, gy, axisFs, tf, pinX, ticksX, nearUpX, ticksY, nearUpY, bOn, ly, axisAt, ln, r, stage, dotAt, near, zl, up, run, upPts, upCol, upLegend, upLabels, upFz, d, chk, dl, demo, view, plq, plaqueRef, pPos, pfs })
  );

  if (compact) return (
    // (it. 629, Julian) phone / tablet: Step delay over Draw line | Read graph (as wide), m, b and the equation at
    // their right (m on Step delay's line), 10px under the Explain to Me buttons; the graph under them or beside them
    <div ref={rootRef} data-say-room className={`relative mx-auto flex ${side ? 'flex-row items-start' : 'flex-col items-center'} gap-x-8 gap-y-3`} style={off ? { marginTop: off } : undefined}>
      {/* (it. 1073) under the rows of keys: m and b on one row from the left edge, the equation and Upload under them */}
      {rowsOn && (
        <div ref={paramsRef} className="self-stretch flex flex-col -mx-2" style={{ gap: 'var(--k-gap)' }}>
          <div className="flex items-center" style={{ gap: 'calc(2 * var(--k-gap))' }}>
            <div data-fit data-first className={rowCls}>{mSlot}</div>
            <div data-fit className={rowCls}>{bSlot}</div>
          </div>
          <div className="flex items-end justify-between" style={{ gap: 'var(--k-gap)' }}>
            {equation('mt-3 leading-none')}
            {!read && <LinesUploadControls m={m} b={b} disabled={run} setLine={setLine} compact />}
          </div>
        </div>
      )}
      {/* (it. 880, Julian) the two columns under the Explain to Me box, at its edges (alignToBand) */}
      {!rowsOn && <div ref={bandRowRef} className="flex items-start justify-between gap-6 shrink-0">
        <div className="flex flex-col gap-2 w-[10.5rem]">
          <div className="flex items-center justify-between h-12">
            <span className="text-[11px] font-bold uppercase whitespace-nowrap text-cyan-500">Step delay</span>
            <CountDrum value={stepDelay} min={0} max={STEP_DELAYS_MS.length - 1} onChange={v => setStepDelay?.(v)} grow={1.3} color="cyan"
              disabled={run} label={`Step delay: ${STEP_DELAYS_MS[stepDelay] / 1000} seconds`} format={i => String(STEP_DELAYS_MS[i] / 1000)}
              textStyle={i => (STEP_DELAYS_MS[i] === 2000 ? { fontSize: '26.75px' } : undefined)} />
          </div>
          {onMode && (
            <div className="w-full">
              <SlideToggle<Mode> value={mode} options={['draw', 'read']} labels={[<FitScale key="d">Draw line</FitScale>, <FitScale key="r">Read graph</FitScale>]}
              onChange={onMode} disabled={run} ariaLabel="Draw the line from m and b, or read m and b off a graph" className="w-full" labelClass="text-[10px] tracking-wider" />
            </div>
          )}
          {/* (it. 633) Read graph: Bigger numbers, under Draw line | Read graph, as wide */}
          {read && onBig && <div ref={bigRef}><BigSwitch on={big} onChange={onBig} disabled={run} className="mx-big-compact" />
            {/* (it. 699, Julian) Decimal: fraction slopes (m = 1/2, 1/4 …) */}
            {onDec && <BigSwitch on={dec} onChange={onDec} disabled={run} className="mx-big-compact mt-[4px]" label="Decimal" title={dec ? 'Decimal: on — slopes like a half, a quarter, one and a half' : 'Decimal: off — whole slopes only'} />}</div>}
          {/* (it. 651) Draw line: the general formula under the switch */}
          {!read && <FormulaChip />}
          {/* (it. 837) a phone: Upload m & b in the room left under the formula (beside the equation, not under it: the
              graph is not pushed down) */}
          {!read && <LinesUploadControls m={m} b={b} disabled={run} setLine={setLine} compact />}
        </div>
        <div ref={paramsRef} className="flex flex-col shrink-0">{params}</div>
      </div>}
      {graphEl}
    </div>
  );

  return (
    <div ref={rootRef} data-say-room className="relative mx-auto flex flex-col md:flex-row side:flex-row items-center md:items-start side:items-start gap-x-8 gap-y-4">
      <div ref={colRef} className="flex flex-col shrink-0 md:w-[11rem] side:w-[11rem]" style={{ ...(lift ? { marginTop: lift } : {}), ...(slideX ? { translate: `${slideX}px 0` } : {}) }}>
        {params}
      </div>

      {graphEl}
    </div>
  );
}
