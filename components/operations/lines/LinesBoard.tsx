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
import { CountDrum, OperandDrum, STEP_DELAYS_MS, explainGate, explainSay, explainSpoken, explainWhenShown, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { FitScale, SlideToggle } from '../../explorer/ModeToggle';
import { BigSwitch } from '../../ui/BigSwitch';
import { FormulaChip } from '../../ui/FormulaChip';
import { DigitDrums } from '../../math/OperandDrum';
import { LinesUploadControls } from './LinesUpload';
import { useAlignToBand } from '../../explorer/alignToBand';
import { useUploaded } from './linesUploadStore';

type Mode = 'draw' | 'read';
const value = (d: number[]) => Number(d.join('') || '0');
const N = 40;
// the graph at its full size (px): a cell, and the room around the grid (left: the y numbers; top / right: the axes
// going on past the end to their arrows, then y / x)
// (it. 653, Julian) PL 66 → 96: room for a three-digit number on the y-axis (100, 150, 300) on a small graph
const CELL = 25.2, PL = 96, PB = 48, PT = 62, PR = 72;
const W = PL + N * CELL + PR, H = PT + N * CELL + PB;
// (it. 802, Julian: too close to the Explain to Me buttons, it ran into them) the graph's top this far under their band
const GAP_UNDER_BAND = 24;
// (it. 633, Julian) each axis may have its own scale (Read graph: x 0…10 / 20 / 40, y 0…40 … 300), drawn on the same
// square: NX, NY are the axes' ends, set for the board being drawn (setScale, at the top of its render)
let NX = N, NY = N;
const setScale = (nx: number, ny: number) => { NX = nx; NY = ny; };
// (it. 645) the mode of the last board drawn (see the mode change's animation)
let lastMode: Mode | null = null;
// (it. 650) the Bigger numbers setting of the last board drawn
let lastBig: boolean | null = null;
let lastDec: boolean | null = null;
// (it. 649, Julian) the mode change's ease: a slow, soft start that gathers speed, then a gentle stop
const EASE_MODE = 'cubic-bezier(0.6, 0, 0.3, 1)';
const X = (x: number) => PL + (x * CELL * N) / NX, Y = (y: number) => PT + ((NY - y) * CELL * N) / NY;
const YS = [40, 60, 80, 100, 150, 200, 300];
// Read graph's scale for a line: x as far as a gentle line needs, y enough for the line over most of x
const readScale = (m: number, b: number): [number, number] => {
  const nx = m >= 4 ? 10 : m >= 1 ? 20 : 40;
  return [nx, YS.find(n => n >= b + m * nx * 0.8) ?? YS[YS.length - 1]];
};
// (it. 725, Julian) Draw line on a desktop / tablet: its own scale too, so the drawing fills the graph instead of a corner
// of 40 × 40 — x to 10 (20 / 40 for a line that leaves 0…10 too soon to show its steps), y enough for the steps and a
// point well past them (about x = 8); big numbers: bigger axes
const YD = [10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300];
const drawScale = (m: number, b: number): [number, number] => {
  const nx = 10;
  return [nx, YD.find(n => n >= b + m * 8) ?? YD[YD.length - 1]];
};
// a "nice" step whose gap on the screen is at least `min` px
const nice = (unitPx: number, min: number, list = [1, 2, 5, 10, 20, 25, 50, 100]) => list.find(st => st * unitPx >= min) ?? list[list.length - 1];
// (it. 724, Julian) `drawn`: Draw line's own line, in 7th Grade's red (Middle School's colour on the Roadmap)
const C = { drawn: '#f43f5e', m: '#22d3ee', b: '#f472b6', run: '#fbbf24', line: '#a78bfa', chk: '#fde68a', axis: '#aab3bc', tick: '#e6ebef', pt: '#d6dbe0', p1: '#4ade80', p2: '#fb923c' };
// (it. 637, Julian) Read graph: the first point green, the second orange — on the graph, in the plaque and in the formula
// how long a line takes to be drawn (ms)
const DRAW_MS = 900;
// (it. 724, Julian) Draw line's line itself: slowly, so it is seen being drawn
const LINE_MS = 2600;
// (it. 629, Julian) a phone or a tablet (a touch screen, or a narrow window): Step delay and Draw line | Read graph come
// onto the board, at the left of m, b and the equation, 10px under the Explain to Me buttons; the graph under them, or
// beside them when that makes it bigger. The controls column hides its own (.mx-lines-desk-only, app/globals.css)
const COMPACT = '(hover: none) and (pointer: coarse), (max-width: 47.99rem), (max-height: 37.49rem)';
const SANS = 'Inter, system-ui, sans-serif';
const SERIF = 'Georgia, serif';
// the labels' sizes (it. 625: 10% bigger)
const LABEL = 13.75, SMALL = 14.3;

type Rect = { x1: number; y1: number; x2: number; y2: number };
type Label = { x: number; y: number; text: string; size: number; color: string };
const hit = (r: Rect, s: Rect) => !(r.x2 < s.x1 || s.x2 < r.x1 || r.y2 < s.y1 || s.y2 < r.y1);

// Everything a plan draws is an obstacle; each label takes the first free spot around its point
function placer() {
  const obst: Rect[] = [
    { x1: 0, y1: Y(0) - 3, x2: W, y2: H }, // the x-axis and its numbers
    { x1: 0, y1: 0, x2: X(0) + 3, y2: H }, // the y-axis and its numbers
  ];
  const seg = (x1: number, y1: number, x2: number, y2: number, pad = 3) => {
    const n = Math.max(2, Math.ceil(Math.hypot(X(x2) - X(x1), Y(y2) - Y(y1)) / 3));
    for (let i = 0; i <= n; i++) {
      const px = X(x1) + ((X(x2) - X(x1)) * i) / n, py = Y(y1) + ((Y(y2) - Y(y1)) * i) / n;
      obst.push({ x1: px - pad, y1: py - pad, x2: px + pad, y2: py + pad });
    }
  };
  const dot = (x: number, y: number, r: number) => obst.push({ x1: X(x) - r - 2, y1: Y(y) - r - 2, x2: X(x) + r + 2, y2: Y(y) + r + 2 });
  const place = (px: number, py: number, text: string, size: number, color: string): Label | null => {
    const w = text.length * size * 0.6 + 4, h = size + 2;
    const tries: [number, number][] = [[8, -8], [8, h + 6], [-w - 8, -8], [-w - 8, h + 6], [10, h / 2], [-w - 10, h / 2], [-w / 2, -12], [-w / 2, h + 12],
      [14, -16], [14, h + 14], [-w - 14, -16], [-w - 14, h + 14], [22, h / 2], [30, h / 2], [22, -14], [22, h + 16], [-w - 22, -20], [-w / 2, -22],
      [40, h / 2], [-w / 2, h + 24], [-w / 2, -32]];
    for (const [dx, dy] of tries) {
      const r = { x1: px + dx, y1: py + dy - h + 2, x2: px + dx + w, y2: py + dy + 3 };
      if (r.x1 < X(0) + 4 || r.x2 > X(NX) - 2 || r.y1 < Y(NY) + 2 || r.y2 > Y(0) - 4) continue;
      if (obst.some(o => hit(r, o))) continue;
      obst.push(r);
      return { x: r.x1 + 2, y: py + dy, text, size, color };
    }
    return null;
  };
  return { seg, dot, place };
}

// Draw the line: the staircase, the line, the check, and their labels
function planDraw(m: number, b: number, s = 1) {
  // (it. 699, Julian) up to 4 steps (was 3), so the line shows better
  const steps = Math.max(0, Math.min(4, Math.floor((NY - b) / m)));
  const xEnd = Math.min(NX, (NY - b) / m);
  // (it. 724, Julian) the point checked is never one of the steps' points: further along the line; none when the line
  // leaves the graph at the last step
  const xMaxInt = Math.floor(Math.min(NX, (NY - b) / m) + 1e-9);
  // (it. 730, Julian) not far from the steps: 2 or 3 past the last one (chosen by the line itself, so it stays put)
  const xc = xMaxInt > steps ? Math.min(xMaxInt, steps + 2 + ((m * 7 + b * 3) % 2)) : 0;
  const { seg, dot, place } = placer();
  for (let k = 1; k <= steps; k++) { seg(k - 1, b + m * (k - 1), k, b + m * (k - 1)); seg(k, b + m * (k - 1), k, b + m * k); dot(k, b + m * k, 4.5); }
  seg(0, b, xEnd, b + m * xEnd);
  dot(0, b, 6);
  if (xc) { seg(xc, 0, xc, b + m * xc); seg(0, b + m * xc, xc, b + m * xc); }
  // (it. 725: `s` — the labels' size, so they keep theirs on the screen when the graph is drawn smaller)
  const one = steps ? place(X(0.5), Y(b) + 4 * s, '1', SMALL * s, C.run) : null;
  const rise = steps ? place(X(1), Y(b + m / 2) + 4 * s, String(m), SMALL * s, C.m) : null;
  const points = Array.from({ length: steps }, (_, i) => place(X(i + 1), Y(b + m * (i + 1)), `(${i + 1}, ${b + m * (i + 1)})`, LABEL * s, C.pt));
  if (xc) dot(xc, b + m * xc, 5.5);
  // (it. 724) the checked point's coordinates, in brackets, by it
  const chkL = xc ? place(X(xc), Y(b + m * xc), `(${xc}, ${b + m * xc})`, LABEL * s, C.chk) : null;
  return { steps, xEnd, xc, one, rise, points, chkL };
}

// Read a graph: two points on grid corners (x1 = 1 if it can), the run and rise between them, one x to read y for
// (it. 632: m = rise / run may be a fraction p / q — the points then on x = multiples of q, so they sit on grid corners)
function planRead(m: number, b: number, q = 1) {
  const xEnd = Math.min(NX, (NY - b) / m);
  const yAt = (x: number) => Math.round((b + m * x) * 1000) / 1000;
  // (it. 633) the run about a tenth of the x-axis (a multiple of q), the first point one run in
  const step = q * Math.max(1, Math.round(NX / 10 / q));
  let x1 = 0, run = 0;
  for (const xs of [step, q, 0]) {
    for (const r of [step, q]) if (yAt(xs + r) <= NY) { x1 = xs; run = r; break; }
    if (run) break;
  }
  const x2 = x1 + run, y1 = yAt(x1), y2 = yAt(x2);
  let xq = 0;
  // (well right of the second point: its rise keeps room for its label)
  for (const c of [x2 + 2 * step, x2 + step, x2 + 3 * step, x2 + q, x2 + 2 * q]) if (c % q === 0 && c <= NX && c !== x1 && c !== x2 && yAt(c) <= NY) { xq = c; break; }
  const yq = yAt(xq);
  const { seg, dot, place } = placer();
  seg(0, b, xEnd, b + m * xEnd);
  dot(0, b, 6);
  if (run) { dot(x1, y1, 5); dot(x2, y2, 5); seg(x1, y1, x2, y1); seg(x2, y1, x2, y2); }
  if (xq) { seg(xq, 0, xq, yq); seg(0, yq, xq, yq); dot(xq, yq, 5.5); }
  const p1 = run && x1 ? place(X(x1), Y(y1), `(${x1}, ${y1})`, LABEL, C.p1) : null;
  const p2 = run ? place(X(x2), Y(y2), `(${x2}, ${y2})`, LABEL, C.p2) : null;
  const runL = run ? place(X((x1 + x2) / 2), Y(y1) + 4, `run = ${run}`, SMALL, C.run) : null;
  const riseL = run ? place(X(x2), Y((y1 + y2) / 2) + 4, `rise = ${y2 - y1}`, SMALL, C.m) : null;
  const qL = xq ? place(X(xq), Y(yq), `(${xq}, ${yq})`, LABEL, C.chk) : null;
  return { xEnd, x1, x2, y1, y2, run, xq, yq, p1, p2, runL, riseL, qL };
}

// a letter of the equation (Read: m and b stay letters, in their colours, until found — it. 631)
// (it. 631, Julian: the x looked like a capital X at 1.42em) a little bigger than the text, clearly lower case
const Var = ({ children }: { children: string }) => <span className="italic" style={{ fontFamily: SERIF, fontSize: '1.12em', lineHeight: 0 }}>{children}</span>;
// (it. 651, Julian) a coefficient in the equation with its letter written small above it (m over the slope, b over the
// start), in its colour, so the numbers keep their names
const Tag = ({ l, children }: { l: 'm' | 'b'; children: ReactNode }) => (
  <span className="relative inline-block">
    <small aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[0.78em] text-[0.6em] font-black italic leading-none" style={{ fontFamily: SERIF }}>{l}</small>
    {children}
  </span>
);
const Txt = ({ l }: { l: Label | null }) => (l ? <text x={l.x} y={l.y} fill={l.color} fontSize={l.size} fontWeight={800} fontFamily={SANS}>{l.text}</text> : null);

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
  const fly = (to: HTMLElement | null, text: string, color: string) => new Promise<void>(done => {
    const vals = plaqueRef.current?.querySelectorAll<HTMLElement>('[data-val]');
    const from = vals?.[vals.length - 1];
    if (!from || !to) { done(); return; }
    const a = from.getBoundingClientRect(), t = to.getBoundingClientRect();
    const el = document.createElement('div');
    el.textContent = text;
    Object.assign(el.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, color, font: `900 ${getComputedStyle(from).fontSize} ${SANS}`, zIndex: '80', pointerEvents: 'none', whiteSpace: 'nowrap', textShadow: `0 0 12px ${color}99` });
    document.body.appendChild(el);
    const dx = t.left + t.width / 2 - (a.left + a.width / 2), dy = t.top + t.height / 2 - (a.top + a.height / 2);
    const lift = Math.min(90, Math.abs(dx) * 0.25 + 40);
    const anim = el.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(1.3)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)` },
    ], { duration: 1150, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
    // (also ended by a timer: a page in the background may not run the animation)
    let over = false;
    const end = () => { if (over) return; over = true; el.remove(); done(); };
    anim.onfinish = end;
    window.setTimeout(end, 1500);
  });
  const pop = (el: HTMLElement | null) => el?.animate([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
  // (it. 632, Julian) the magnifier: on a phone / tablet, Read graph's explanation glides the graph in on what it speaks
  // of (b, the two points with their run and rise, the y read), its numbers and labels growing with it; back to the
  // whole graph at the end. `vb`: the part of the graph shown (its viewBox)
  const FULL: [number, number, number, number] = [0, 0, W, H];
  const [vb, setVb] = useState<[number, number, number, number]>(FULL);
  const vbRef = useRef(vb);
  const zoomRef = useRef(false);
  const glideRaf = useRef(0);
  const zoomTo = (to: [number, number, number, number], ms = 900) => {
    if (!zoomRef.current) return;
    cancelAnimationFrame(glideRaf.current);
    const from = vbRef.current.slice() as [number, number, number, number], t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const now = from.map((a, i) => a + (to[i] - a) * e) as [number, number, number, number];
      vbRef.current = now; setVb(now);
      if (p < 1) glideRaf.current = requestAnimationFrame(step);
    };
    glideRaf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(glideRaf.current), []);
  // the view box around a part of the graph (graph units), the svg's shape kept
  // (it. 655, Julian) the axes stay where they are on the screen: the y-axis at its place from the left edge, the x-axis
  // (or, when the part shown is high above it, its rule) at its place near the bottom — only the units grow. The part
  // asked for (x from 0 to x1, y from y0 to y1) fits to the right of the y-axis and above the x-axis' place; the origin
  // stays in its corner when the part is low enough, otherwise the picture rises (the rule stays at the bottom)
  const around = (_x0: number, x1: number, y0: number, y1: number): [number, number, number, number] => {
    const kk = Math.max(0.1, kRef.current);
    // (margins in screen px: above the part, under it, and at its right for the points' labels)
    const top = 34 / kk, bot = 30 / kk, right = 70 / kk;
    const bw = Math.max(1, X(x1) - X(0)), bh = Math.max(1, Y(y0) - Y(y1));
    // (it. 742, Julian: held sideways only two units were left in sight) a phone held sideways magnifies at most 3×
    const zMax = typeof window !== 'undefined' && window.innerWidth > window.innerHeight && window.matchMedia('(max-height: 37.49rem)').matches ? 3 : 8;
    let z = Math.max(1, Math.min((W - PL - right) / bw, (H - PB - top - bot) / bh, zMax));
    // (it. 730) nearly the whole graph: the origin kept in its corner — stepping back just enough that the part's top
    // and the x-axis with its numbers are both in sight
    const wantOrigin = y0 <= Math.max(1, (y1 - y0) * 0.35) || z < 1.3;
    if (wantOrigin) z = Math.max(1, Math.min(z, (H - PB - top) / Math.max(1, Y(0) - Y(y1))));
    const vw = W / z, vh = H / z;
    const vx = X(0) - PL / z;
    // the origin in its corner (the x-axis at its place) if the part's top is then in sight; otherwise the part's top
    // just under the top edge
    const vyOrigin = Y(0) + PB / z - vh;
    // (it. 730, Julian) only when the part starts near the x-axis: a line starting high (y = x + 20) is looked at where it
    // is, not from 0 up (the x-axis' rule stays pinned at the bottom with its numbers)
    // (a view of nearly the whole graph keeps the origin too — the x-axis' rule is only pinned when magnified)
    const vy = wantOrigin ? vyOrigin : Y(y1) - top / z;
    return [vx, vy, vw, vh];
  };

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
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
        const t0 = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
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
          const t0 = performance.now();
          const step = (t: number) => {
            const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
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
  // The board is remounted (new key) for every new run and mode
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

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
      ? (compactNow ? rootRef.current?.querySelector<HTMLElement>('.mx-formula') : document.querySelector<HTMLElement>('.mx-lines-desk-only .mx-formula')?.parentElement)
      : (compactNow ? bigRef.current : document.querySelector<HTMLElement>('.mx-lines-desk-only .mx-big')?.parentElement);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  // (it. 727) a phone too (its axes follow the line now, so the whole drawing is often in view, not magnified)
  const dl = useMemo(() => (!read && k < 0.95 ? planDraw(m, b, 1 / Math.max(scaled ? 0.55 : 0.45, k)) : d), [d, k, scaled, read]);
  const kRef = useRef(0.8);
  kRef.current = k;
  const [lift, setLift] = useState(0);
  const [tip, setTip] = useState(0);
  const [compact, setCompact] = useState(false);
  const [side, setSide] = useState(false);
  // (it. 880) the graph under the controls (not beside them): the controls at the Explain to Me box's edges
  // (a phone held upright only: sideways the box is in the column beside the board)
  useAlignToBand(bandRowRef, compact && !side, '(orientation: portrait) and (width < 48rem)');
  const [off, setOff] = useState(0);
  const offRef = useRef(0);
  const colRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef(0);
  const [slideX, setSlideX] = useState(0);
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    // (it. 644, Julian: the board jerked when the tab opened) the board comes in sliding down 1.5rem ([data-op-board],
    // opBoardIn, 0.8 s): measured during it, m / b / the graph followed the slide back, 100ms at a time — so the slide is
    // taken out of the measures (its translate, read now)
    const animY = () => {
      const ob = el.closest('[data-op-board]');
      return ob ? parseFloat(getComputedStyle(ob).translate.split(' ')[1] ?? '0') || 0 : 0;
    };
    const fit = () => {
      if (window.matchMedia(COMPACT).matches) {
        setCompact(true);
        setLift(0); setTip(0);
        const box = el.getBoundingClientRect();
        const top0 = box.top - animY();
        // under the Explain to Me buttons (when they are above the board): 10px under them
        const band = [...document.querySelectorAll('[data-band-col]')].map(e => e.getBoundingClientRect()).find(r => r.width && r.height);
        const stacked = !!band && band.left < box.right && band.right > box.left && band.top < top0;
        // (the board's own top without the margin given it last time)
        const natural = top0 - offRef.current;
        // (held sideways the buttons stand at the left: the first row level with their top)
        // (it. 802, Julian: the graph ran into the buttons) on a tablet further from them, 24px (a phone keeps 10)
        const shift = stacked ? Math.round(band.bottom + (window.matchMedia('(min-width: 48rem)').matches ? GAP_UNDER_BAND : 10) - natural) : band ? Math.round(band.top - 4 - natural) : 0;
        offRef.current = shift;
        setOff(shift);
        // the room: as wide as the board area (never wider than the screen), as tall as the screen under the board
        // (it. 653, Julian) as big as it can be: under the controls as wide as the board area (the page may scroll);
        // beside them (held sideways) as tall as the screen
        const area0 = el.closest('.steps-scroll');
        // (it. 880: its own side padding left out — on a phone held upright it grew by 3px, the board staying where it was)
        const roomW = area0 instanceof HTMLElement ? area0.clientWidth - (parseFloat(getComputedStyle(area0).paddingLeft) || 0) - (parseFloat(getComputedStyle(area0).paddingRight) || 0) - 2 : Math.min(availableWidth || 800, window.innerWidth - 16) - 8;
        const roomH = window.innerHeight - 24;
        const PW = 360;
        const kSide = Math.min((roomW - PW - 24) / W, roomH / H);
        // (it. 742, Julian: a phone turned sideways showed only a corner of the graph — it was as wide as the screen,
        // twice as tall as it) held sideways: never taller than the screen, the whole graph in sight
        const sideways = window.innerWidth > window.innerHeight;
        const kBelow0 = sideways ? Math.min(roomW / W, roomH / H) : roomW / W;
        setSide(kSide > kBelow0);
        // (and above the explanation window's strip on the screen's bottom edge, over the page — the graph's top and its
        // x-axis both in sight without scrolling)
        const stripH = sideways ? document.querySelector<HTMLElement>('div.sticky.bottom-0')?.offsetHeight ?? 0 : 0;
        const kBelow = sideways ? Math.min(kBelow0, (roomH - stripH - 8) / H) : kBelow0;
        // (it. 653, Julian) under the controls: the explanation window opened at the bottom of the screen — the graph
        // gets smaller (animated) so it ends above it; closed again, it grows back
        let kB = kBelow;
        const sbr = document.querySelector('[data-steps-box]')?.getBoundingClientRect();
        const gTop = graphWrapRef.current?.getBoundingClientRect().top;
        if (kSide <= kBelow && sbr && sbr.height > 40 && gTop !== undefined && sbr.top > gTop) kB = Math.min(kB, Math.max(0.2, (sbr.top - 10 - gTop) / H));
        const kk = Math.max(0.2, Math.min(1, sideways && kSide <= kBelow0 ? kB : Math.max(kSide, kB)));
        setK(kk);
        const area = el.closest('.steps-scroll');
        if (area instanceof HTMLElement) area.style.overflow = '';
        return;
      }
      setCompact(false); setOff(0); offRef.current = 0;
      const wide = window.matchMedia('(min-width: 48rem)').matches;
      const desk = wide && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      // side by side: the m drum's middle on the Step delay drum's middle (its outer box, border included)
      const inner = document.querySelector('[aria-label^="Step delay:"]');
      const delay = inner?.parentElement?.parentElement ?? inner;
      const box = el.getBoundingClientRect();
      const scale = el.offsetWidth ? box.width / el.offsetWidth : 1;
      const top0 = box.top - animY() * scale;
      // (the real drum is drawn a little bigger than its 40px place, from its top: its middle is lower by half of that)
      const real = document.querySelector('[data-drum-real] > *')?.getBoundingClientRect();
      const grow = real && real.height ? (real.height / scale - 40) / 2 : 0;
      let up = 0;
      if (wide && delay) {
        const dr = delay.getBoundingClientRect();
        up = Math.max(0, Math.round((dr.top + dr.height / 2 - top0) / scale - 24 - grow));
        // the graph's top (the y arrow's tip) on the Step delay drum's top edge
        setTip(Math.max(0, Math.round((dr.top - top0) / scale)));
      } else setTip(0);
      // (it. 801, Julian: on a desktop the graph bigger — a little higher, lower, wider) its top up to just under the
      // Explain to Me band when the band stands over it (on the title's row, lg up), else on the Step delay drum as
      // before; its foot 4px above the board area's bottom (was 22). Set below, once its size is known
      let topAt: number | null = null;
      const bandH = document.querySelector('[data-band-head]');
      const gb = graphRef.current?.getBoundingClientRect();
      if (desk && wide && delay && bandH && gb && !bandH.closest('.invisible') && !bandH.classList.contains('invisible')) {
        const br = bandH.getBoundingClientRect();
        const dr = delay.getBoundingClientRect();
        if (br.width && br.bottom < dr.top && br.left < gb.right && br.right > gb.left) topAt = Math.max(0, Math.round((br.bottom + GAP_UNDER_BAND - top0) / scale));
      }
      setLift(up);
      // (it. 634, Julian) on a desktop m and b (their column's left edge) under How to use's left edge (How to use is 10px
      // further right in Slope & Lines, MathExplorer): the column slid sideways (a translate — nothing else moves)
      const how = [...document.querySelectorAll('[data-howto]')].map(e => e.getBoundingClientRect()).find(rr => rr.width);
      const col = colRef.current;
      if (wide && how && col) {
        // (it. 644) from the translate the column really has now (not the last one asked for: two measures before React
        // has drawn the first gave it twice, -46 then -23px — the jerk on opening the tab)
        const now = parseFloat(col.style.translate) || 0;
        // (it. 647) nor the mode change's slide in from the left (its transform, read now): measured with it, the column
        // was pushed back against its own animation — the jerk on going to Draw line
        const tf = getComputedStyle(col).transform;
        const anim = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m41 : 0;
        const natural = col.getBoundingClientRect().left - (now + anim) * scale;
        const dx = Math.round((how.left - natural) / scale);
        slideRef.current = dx; setSlideX(dx);
      } else { slideRef.current = 0; setSlideX(0); }
      // (it. 622) on a desktop the graph keeps its size (the window decides it, not the steps window opening or closing:
      // room is kept for it open, ~300px), and (it. 623) is never taller than the board area: the page must not scroll.
      // On a phone / tablet it follows the room, never wider than the screen
      const room = Math.min(availableWidth || el.parentElement?.getBoundingClientRect().width || 800, window.innerWidth - 24) - 8;
      const area = el.closest('.steps-scroll');
      const roomH = area ? (area.getBoundingClientRect().bottom - top0) / scale - up - 4 - 24 : Infinity;
      // (it. 801) the room from that top to 4px above the area's bottom
      const roomH2 = area && topAt !== null ? (area.getBoundingClientRect().bottom - top0) / scale - topAt - 4 : null;
      // (it. 653, Julian) as wide as the board area allows beside m / b (the steps window's width counted: opening it,
      // the graph gets smaller, animated — see the svg's transition); on a desktop never taller than the area
      // (it. 653) from the graph's left edge to the board area's right edge, read now: while the steps window slides
      // open or shut the area follows it frame by frame (the steps box is watched), and the graph with it
      const colW = (colRef.current?.offsetWidth ?? 176) + 32 + 12;
      const gl = graphRef.current?.getBoundingClientRect().left, ar = area instanceof HTMLElement ? area.getBoundingClientRect().right : undefined;
      const besideW = gl !== undefined && ar !== undefined && ar > gl ? (ar - gl - 20) / scale : room - colW;
      const kk = desk
        ? Math.max(0.3, Math.min(1.4, besideW / W, roomH2 !== null ? roomH2 / H : (roomH + 6) / H))
        : Math.max(0.25, Math.min(1, (wide ? besideW : room) / W));
      setK(kk);
      // (the wrapper's margin is tip − 6k: the top lands on topAt)
      if (topAt !== null) setTip(topAt + 6 * kk);
      // (it. 624) on a desktop the board area never scrolls while Slope & Lines is shown
      if (area instanceof HTMLElement) area.style.overflow = desk ? 'hidden' : '';
    };
    fit();
    // (it. 626) the controls column may still be coming in (its entering animation): follow it for 2 s
    const iv = window.setInterval(fit, 100);
    const stop = window.setTimeout(() => window.clearInterval(iv), 2000);
    window.addEventListener('resize', fit);
    // (it. 653) the explanation window opening / closing (its height, on a phone; its width beside the board)
    const sbox = document.querySelector('[data-steps-box]');
    const ro = sbox ? new ResizeObserver(() => fit()) : null;
    if (sbox) ro?.observe(sbox);
    return () => {
      ro?.disconnect();
      window.clearInterval(iv);
      window.clearTimeout(stop);
      window.removeEventListener('resize', fit);
      const area = el.closest('.steps-scroll');
      if (area instanceof HTMLElement) area.style.overflow = '';
    };
  }, [availableWidth]);

  // (it. 650) the mode change's animation, once the layout is the right one (see `pendingMode`)
  useLayoutEffect(() => {
    if (!pendingMode.current && !pendingLine.current) return;
    const compactNow = window.matchMedia(COMPACT).matches;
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
    <span className="inline-flex w-[3.6rem] items-center justify-end gap-1.5">
      <span className="font-serif italic font-black text-[1.6rem] leading-none" style={{ color }}>{v}</span>
      <span className="font-serif font-black text-[1.5rem] leading-none text-zinc-200">=</span>
    </span>
  );

  // the magnifier (phone / tablet, Read graph): how much it is magnified, and sizes given in screen px whatever the zoom
  // (it. 633, Julian) every screen: desktop, tablet, phone
  // (it. 651, Julian) Draw line too, on a phone (upright or sideways), not a tablet: its graph is too small to follow the steps
  // (it. 725) Draw line on a desktop / tablet: drawn with the scales (as Read graph), but nothing glides (no magnifier)
  const zoomable = read || (compact && phoneNow) || scaled;
  zoomRef.current = read || (compact && phoneNow);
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
  const upAt = !read && up ? up.lines.findIndex(l => l.m === m && l.b === b) : -1;
  const upCol = upAt >= 0 && up ? up.lines[upAt].color : '';
  const upPts: { x: number; y: number }[] = [];
  if (upAt >= 0 && !run) {
    const fits = (x: number) => x <= NX * 0.85 && b + m * x <= NY * 0.9;
    const pair = ([[2, 6], [2, 5], [2, 4], [1, 4], [1, 3], [1, 2], [1]] as number[][]).find(p => p.every(fits));
    for (const x of pair ?? []) upPts.push({ x, y: b + m * x });
  }
  const upFz = fs(14);
  const upLabels: { x: number; y: number; t: string }[] = [];
  if (upPts.length && up) {
    const taken: Rect[] = upPts.flatMap(pt => [
      { x1: X(pt.x) - fs(3), y1: Y(pt.y), x2: X(pt.x) + fs(3), y2: Y(0) },
      { x1: X(0), y1: Y(pt.y) - fs(3), x2: X(pt.x), y2: Y(pt.y) + fs(3) },
      { x1: X(pt.x) - fs(6), y1: Y(pt.y) - fs(6), x2: X(pt.x) + fs(6), y2: Y(pt.y) + fs(6) },
    ]);
    // (a line through a box: the line's y at the box's two sides, against the box's top and bottom)
    const cuts = (bx: Rect) => up.lines.filter(l => {
      const gx = (sx: number) => ((sx - X(0)) * NX) / (X(NX) - X(0));
      const g1 = Math.max(0, gx(bx.x1)), g2 = Math.min(NX, gx(bx.x2));
      if (g2 < g1) return false;
      const ya = Y(l.b + l.m * g1), yb = Y(l.b + l.m * g2);
      return Math.min(ya, yb) <= bx.y2 && Math.max(ya, yb) >= bx.y1;
    }).length;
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
  const params = (
    <>
        <div data-fit className={rowCls}>{letter('m', C.m)}{slot('n1', mShown, m, C.m)}</div>
        {/* (it. 624, Julian) b a little lower: twice the gap between the drums (8 → 16px); the equation comes down with it */}
        <div data-fit className={`${rowCls} mt-2`}>{letter('b', C.b)}{slot('n2', bShown, b, C.b)}</div>
        {/* (it. 621, Julian) digits and letters the same height: lining digits (Georgia's old-style 3 and 4 hang below
            the line, its 1 is small) and y / x drawn bigger, their x-height as tall as a digit */}
        <p data-fit className="mt-5 text-[1.34rem] font-bold text-zinc-100 whitespace-nowrap" style={{ fontFamily: SANS, fontVariantNumeric: 'lining-nums tabular-nums' }}>
          <span className={`transition-opacity ${eqDim('x')}`}><Var>y</Var> = </span>
          <span ref={eqMRef} className={`inline-block transition-opacity ${eqDim('m')}`} style={{ color: C.m }}>{mShown ? <Tag l="m">{frac(P, Q)}</Tag> : <Var>m</Var>}</span>
          <span className={`transition-opacity ${eqDim('x')}`}>{/* (it. 633, Julian) 2px between m and x */}<span className="ml-[2px]"><Var>x</Var></span> + </span>
          <span ref={eqBRef} className={`inline-block transition-opacity ${eqDim('b')}`} style={{ color: C.b }}>{bShown ? <Tag l="b">{b}</Tag> : <Var>b</Var>}</span>
        </p>
        {/* (it. 837) a desktop / tablet: under the equation, with the list of the file's lines */}
        {!read && !compact && <LinesUploadControls m={m} b={b} disabled={run} setLine={setLine} legend />}
    </>
  );
  const graphEl = (
    <>
      {/* the graph */}
      <div ref={graphWrapRef} className="relative shrink-0" style={{ ...(tip ? { marginTop: Math.max(0, tip - 6 * k) } : {}), ...(compact && !side ? { marginInline: -8 } : {}) }}>
      {/* (it. 653) its size follows the room frame by frame while the steps window slides (see `fit`) */}
      {/* (it. 717) data-plot: where the plot is in it (left, top, right, bottom margins as parts of its size) — the
          explanation balloon goes inside it, where it covers least (explorer/balloonPlace.ts) */}
      <svg ref={graphRef} data-fit data-plot={`${PL / W},${PT / H},${PR / W},${PB / H}`} width={W * k} height={H * k} style={{ width: W * k, height: H * k }} viewBox={(zoomable ? vb : FULL).join(' ')} className="block" role="img" aria-label={read ? 'A line to read m and b from' : `The graph of y = ${m}x + ${b}`}>
        <g shapeRendering="crispEdges">
          {zoomable ? <>
            {/* (each axis its own grid step: a line every 1, 2, 5 … units, never closer than 6px on the screen) */}
            {Array.from({ length: Math.floor(nx / gx) + 1 }, (_, i) => i * gx).map(i => <line key={`gx${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(NY)} stroke={i % (gx * 5) === 0 ? '#2a323c' : '#1c222a'} strokeWidth={fs(1)} />)}
            {Array.from({ length: Math.floor(ny / gy) + 1 }, (_, i) => i * gy).map(i => <line key={`gy${i}`} x1={X(0)} y1={Y(i)} x2={X(NX)} y2={Y(i)} stroke={i % (gy * 5) === 0 ? '#2a323c' : '#1c222a'} strokeWidth={fs(1)} />)}
          </> : Array.from({ length: N + 1 }, (_, i) => (
            <g key={`g${i}`} stroke={i % 5 === 0 ? '#2a323c' : '#1c222a'} strokeWidth="1">
              <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(NY)} />
              <line x1={X(0)} y1={Y(i)} x2={X(NX)} y2={Y(i)} />
            </g>
          ))}
          {/* the axes, on twice as far past the end, an arrow at each end */}
          <line x1={X(0)} y1={Y(0)} x2={X(NX) + 46} y2={Y(0)} stroke={C.axis} strokeWidth={zoomable ? fs(1.6) : 2} />
          <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(NY) - 46} stroke={C.axis} strokeWidth={zoomable ? fs(1.6) : 2} />
        </g>
        {/* (it. 722, Julian) the arrow heads twice as big (24 long, 24 wide — were 12), their tips where they were; zoomed in
            (the magnifier) they are left out */}
        {!(zoomable && vb[2] < W - 1) && <>
          {/* (a phone / tablet draws the graph smaller: twice as big there too, but never under 12px on the screen — a
              phone: their tips out at the graph's edge, clear of the 40s at the axes' ends) */}
          {(() => { const A = zoomable ? Math.max(24, fs(12)) : 24, hw = zoomable ? A * 0.46 : 12, tx = zoomable ? Math.min(PR - 2, Math.max(56, fs(21))) : 56, ty = zoomable ? Math.min(PT - 2, Math.max(56, fs(18))) : 56; return <>
            <polygon points={`${X(NX) + tx},${Y(0)} ${X(NX) + tx - A},${Y(0) - hw} ${X(NX) + tx - A},${Y(0) + hw}`} fill={C.axis} />
            <polygon points={`${X(0)},${Y(NY) - ty} ${X(0) - hw},${Y(NY) - ty + A} ${X(0) + hw},${Y(NY) - ty + A}`} fill={C.axis} />
          </>; })()}
        </>}
        {/* (it. 640, Julian) x / y as big as the numbers (a little bigger): x over the end of its arrow, y beside its tip
            (it. 722: clear of the bigger arrow heads) */}
        <text x={X(NX) + 30} y={Y(0) - fs(8) - (zoomable ? fs(5) : 12)} fill={C.tick} fontSize={axisFs} fontStyle="italic" fontWeight="700" fontFamily={SERIF}>x</text>
        <text x={X(0) + fs(9) + (zoomable ? fs(3) : 8)} y={Y(NY) - 56 + axisFs * 0.72} fill={C.tick} fontSize={axisFs} fontStyle="italic" fontWeight="700" fontFamily={SERIF}>y</text>
        {zoomable ? (
          // (the magnifier / the scales: each axis numbered every 1, 2, 5, 10, 20 … — as close as the screen allows; at 100
          // the 50 too; y's numbers near b, and under the pinned x-axis, left out)
          <g fill={C.tick} fontSize={tf} fontWeight="700" fontFamily={SANS}>
            {/* (it. 727: not when the pinned rule shows them — both drawn, a hair apart, they looked smudged) */}
            {!pinX && ticksX.filter(n => !nearUpX(n)).map(n => <text key={`tx${n}`} x={X(n)} y={Y(0) + tf * 1.3} textAnchor="middle">{n}</text>)}
            {ticksY.filter(n => !nearUpY(n) && !(bOn && (Math.abs(n - b) < ly * 0.6 || (n > b && Y(b) - Y(n) < tf * 2.4))) && Y(n) + tf * 0.5 < (pinX ? axisAt : Infinity) - fs(2)).map(n => <text key={`ty${n}`} x={X(0) - tf * 0.5} y={Y(n) + tf * 0.36} textAnchor="end">{n}</text>)}
            {!pinX && <text x={X(0) - tf * 0.5} y={Y(0) + tf * 1.3} textAnchor="end">0</text>}
          </g>
        ) : (
        <g fill={C.tick} fontSize="14" fontWeight="700" fontFamily={SANS}>
          {Array.from({ length: N }, (_, i) => i + 1).map(n => (
            <g key={`t${n}`}>
              <text x={X(n)} y={Y(0) + 20} textAnchor="middle">{n}</text>
              {/* (b's own number gives its place to "b = …"; the ones next to it fade) */}
              <text x={X(0) - 8} y={Y(n) + 5} textAnchor="end" style={{ opacity: bOn && (n === b || n === b + 1) ? 0 : bOn && n === b - 1 ? 0.4 : 1, transition: 'opacity 300ms' }}>{n}</text>
            </g>
          ))}
          <text x={X(0) - 8} y={Y(0) + 20} textAnchor="end">0</text>
        </g>
        )}

        {read ? <>
          {/* the line to read, there from the start */}
          {ln(0, b, r.xEnd, b + m * r.xEnd, C.line, true, 'line', zoomable ? fs(2.2) : 3)}
          {r.run > 0 && <>
            {ln(r.x1, r.y1, r.x2, r.y1, C.run, stage >= 4, 'run', zoomable ? fs(2.2) : 2.5)}
            {ln(r.x2, r.y1, r.x2, r.y2, C.m, stage >= 5, 'rise', zoomable ? fs(2.2) : 2.5)}
            {dotAt(r.x1, r.y1, C.p1, stage >= 2, 'p1', zoomable ? fs(4) : 5)}
            {dotAt(r.x2, r.y2, C.p2, stage >= 3, 'p2', zoomable ? fs(4) : 5)}
          </>}
          {r.xq > 0 && <>
            {ln(r.xq, 0, r.xq, r.yq, C.chk, stage >= 7, 'qx', zoomable ? fs(1.3) : 1.5, true, zoomable ? `${fs(4)} ${fs(3)}` : '5 4')}
            {ln(0, r.yq, r.xq, r.yq, C.chk, stage >= 7, 'qy', zoomable ? fs(1.3) : 1.5, true, zoomable ? `${fs(4)} ${fs(3)}` : '5 4')}
            {dotAt(r.xq, r.yq, C.chk, stage >= 7, 'q', zoomable ? fs(4.5) : 5.5)}
          </>}
          {zoomable ? (near && <>
            {/* (magnified: each label at a fixed place by its point, in screen px — the first under it, the run's under
                the run, the rise's and the others at their right) */}
            {stage >= 2 && r.x1 > 0 && zl(r.x1, r.y1, -2, 17, `(${r.x1}, ${r.y1})`, C.p1, 'zp1')}
            {stage >= 3 && zl(r.x2, r.y2, 7, 4, `(${r.x2}, ${r.y2})`, C.p2, 'zp2')}
            {stage >= 4 && zl((r.x1 + r.x2) / 2, r.y1, -22, 33, `run = ${r.run}`, C.run, 'zrun')}
            {stage >= 5 && zl(r.x2, (r.y1 + r.y2) / 2, 6, 4, `rise = ${r.y2 - r.y1}`, C.m, 'zrise')}
            {stage >= 7 && zl(r.xq, r.yq, 7, 4, `(${r.xq}, ${r.yq})`, C.chk, 'zq')}
          </>) : <>
            {stage >= 2 && <Txt l={r.p1} />}
            {stage >= 3 && <Txt l={r.p2} />}
            {stage >= 4 && <Txt l={r.runL} />}
            {stage >= 5 && <Txt l={r.riseL} />}
            {stage >= 7 && <Txt l={r.qL} />}
          </>}
        </> : <>
          {/* (it. 837) a file's lines, each in its colour, cut at the plot's edges: the one on the drums bold, the others
              faint; while it is explained only the others, fainter (the explanation draws its own) */}
          {up && <>
            <defs><clipPath id="lines-up-clip"><rect x={X(0)} y={Y(NY)} width={X(NX) - X(0)} height={Y(0) - Y(NY)} /></clipPath></defs>
            <g clipPath="url(#lines-up-clip)" data-lines-up-graph>
              {up.lines.map((l, i) => {
                const on = l.m === m && l.b === b;
                if (on && run) return null;
                const x2 = Math.min(NX, (NY + 1 - l.b) / l.m);
                return <line key={`up${i}`} x1={X(0)} y1={Y(l.b)} x2={X(x2)} y2={Y(l.b + l.m * x2)} stroke={l.color} strokeWidth={zoomable ? fs(on ? 3 : 2) : on ? 4 : 2.5} strokeLinecap="round" style={{ opacity: on ? 0.95 : run ? 0.18 : 0.45, transition: 'opacity 400ms' }} />;
              })}
            </g>
            {upPts.length > 0 && <g data-lines-up-pts>
              {upPts.map(pt => <g key={`upp${pt.x}`}>
                <line x1={X(pt.x)} y1={Y(0)} x2={X(pt.x)} y2={Y(pt.y)} stroke={upCol} strokeWidth={fs(1.4)} strokeDasharray={`${fs(5)} ${fs(4)}`} />
                <line x1={X(0)} y1={Y(pt.y)} x2={X(pt.x)} y2={Y(pt.y)} stroke={upCol} strokeWidth={fs(1.4)} strokeDasharray={`${fs(5)} ${fs(4)}`} />
                <circle cx={X(pt.x)} cy={Y(pt.y)} r={fs(4.5)} fill={upCol} stroke="#0d1117" strokeWidth={fs(1.5)} />
                <text x={X(pt.x)} y={Y(0) + tf * 1.3} textAnchor="middle" fill={upCol} fontSize={tf} fontWeight={900} fontFamily={SANS}>{pt.x}</text>
                <text x={X(0) - tf * 0.5} y={Y(pt.y) + tf * 0.36} textAnchor="end" fill={upCol} fontSize={tf} fontWeight={900} fontFamily={SANS}>{pt.y}</text>
              </g>)}
              {upLabels.map(l => <text key={l.t} x={l.x} y={l.y} fill={upCol} fontSize={upFz} fontWeight={800} fontFamily={SANS}>{l.t}</text>)}
            </g>}
          </>}
          {/* the staircase: 1 to the right, m up */}
          {Array.from({ length: d.steps }, (_, i) => {
            const s = i + 1, y0 = b + m * i;
            return [
              ln(i, y0, s, y0, C.run, stage >= 2 + 2 * i, `r${s}`),
              ln(s, y0, s, y0 + m, C.m, stage >= 3 + 2 * i, `u${s}`),
              dotAt(s, y0 + m, C.line, stage >= 3 + 2 * i, `p${s}`, 4.5),
            ];
          })}
          {/* the line, through the steps */}
          {/* (it. 724, Julian) drawn slowly (LINE_MS), in 7th Grade's red */}
          {ln(0, b, d.xEnd, b + m * d.xEnd, C.drawn, stage >= 20, 'line', 3.5, false, '5 4', LINE_MS)}
          {/* the check: up from the x-axis to the point, then across to the y-axis, then the point and its (x, y) */}
          {d.xc > 0 && (() => { const yc = b + m * d.xc, dash = zoomable ? `${fs(6)} ${fs(4)}` : '6 4', w = zoomable ? fs(1.8) : 2; return <>
            {/* (it. 743, Julian: on a phone the balloon stood over the dashed line going up) the check's whole path, unseen,
                from the moment the line is drawn: the balloon keeps clear of where it will be drawn (balloonPlace:
                [data-curve]) */}
            {stage >= 20 && <path data-curve="key" d={`M ${X(d.xc)} ${Y(0)} L ${X(d.xc)} ${Y(yc)} L ${X(0)} ${Y(yc)}`} fill="none" stroke="none" />}
            {chk.v > 0 && <line x1={X(d.xc)} y1={Y(0)} x2={X(d.xc)} y2={Y(yc * chk.v)} stroke={C.chk} strokeWidth={w} strokeDasharray={dash} />}
            {chk.h > 0 && <line x1={X(d.xc)} y1={Y(yc)} x2={X(d.xc * (1 - chk.h))} y2={Y(yc)} stroke={C.chk} strokeWidth={w} strokeDasharray={dash} />}
            {dotAt(d.xc, yc, C.chk, stage >= 21, 'c', 5.5)}
            {stage >= 21 && <Txt l={dl.chkL} />}
            {/* (it. 744, Julian) its x on the x-axis as the dashed line leaves it, its y on the y-axis once the line gets
                there — in the check's colour, over the axis' own numbers */}
            {zoomable && chk.v > 0 && <text x={X(d.xc)} y={Y(0) + tf * 1.3} textAnchor="middle" fill={C.chk} fontSize={tf * 1.12} fontWeight="900" fontFamily={SANS} stroke="#10151c" strokeWidth={tf * 0.35} paintOrder="stroke">{d.xc}</text>}
            {zoomable && chk.h >= 1 && <text x={X(0) - tf * 0.5} y={Y(yc) + tf * 0.36} textAnchor="end" fill={C.chk} fontSize={tf * 1.12} fontWeight="900" fontFamily={SANS} stroke="#10151c" strokeWidth={tf * 0.35} paintOrder="stroke">{yc}</text>}
            {/* (and its (x, y), unseen until it is written: kept clear too) */}
            {stage === 20 && <g opacity={0} aria-hidden="true"><Txt l={dl.chkL} /></g>}
          </>; })()}
          {stage >= 2 && <Txt l={dl.one} />}
          {stage >= 3 && <Txt l={dl.rise} />}
          {dl.points.map((l, i) => (stage >= 3 + 2 * i ? <Txt key={`l${i}`} l={l} /> : null))}
        </>}
        {/* (it. 654, Julian) what m does: a line through b turned to m = 1, 2, 3 (dashed, cyan), each with its name */}
        {demo && (() => {
          const vRight = ((view[0] + view[2] - PL) * NX) / (CELL * N), vTop = NY - ((view[1] - PT) * NY) / (CELL * N);
          // (darker for the gentlest, lighter as it gets steeper)
          const shades = ['#0891b2', '#22d3ee', '#a5f3fc'];
          return (
            <g style={{ opacity: demo.on ? 1 : 0, transition: 'opacity 400ms' }}>
              {demo.ms.map((mm, i) => {
                const last = i === demo.ms.length - 1, g = last ? demo.grow : 1;
                const xe = Math.min(NX, (NY - b) / mm) * g;
                const xMax = Math.min(Math.min(NX, (NY - b) / mm), vRight, (vTop - b) / mm);
                const c = shades[Math.min(i, shades.length - 1)];
                // (it. 723, Julian) the steepest one's name on the left of its line (right under it, on a phone, the line
                // before it went through it); moved up its line until there is room for it right of the y-axis' numbers
                const lfs = zoomable ? fs(14) : 18, lw = `m = ${mm}`.length * lfs * 0.6;
                const left = i >= 2; // (only the third, steepest one: the others never change sides)
                const xl = left ? Math.min(xMax * 0.92, Math.max(xMax * 0.6, (lw + (zoomable ? fs(14) : 18) + tf * 2.2) / CELL))
                  : Math.max(0.2, xMax * 0.72);
                return (
                  <g key={mm}>
                    <line data-curve x1={X(0)} y1={Y(b)} x2={X(xe)} y2={Y(b + mm * xe)} stroke={c} strokeWidth={zoomable ? fs(2.6) : 3} strokeDasharray={zoomable ? `${fs(8)} ${fs(5)}` : '10 6'} strokeLinecap="round" />
                    {/* (its name once it has grown past it — the value itself, never a number in between) */}
                    <text x={left ? X(xl) - (zoomable ? fs(8) : 10) : X(xl) + (zoomable ? fs(8) : 10)} y={left ? Y(b + mm * xl) - (zoomable ? fs(2) : 3) : Y(b + mm * xl) + (zoomable ? fs(14) : 18)} textAnchor={left ? 'end' : 'start'}
                      fill={c} fontSize={lfs} fontWeight={900} fontFamily={SANS}
                      style={{ opacity: g >= 0.8 ? 1 : 0, transition: 'opacity 250ms' }}>m = {mm}</text>
                  </g>
                );
              })}
            </g>
          );
        })()}
        {/* b: where it starts, on the y-axis */}
        {dotAt(0, b, C.b, bOn, 'b0', zoomable ? fs(4.5) : 6)}
        {zoomable
          // (it. 656, Julian) b on the y-axis: its number in the numbers' place (pink, bold), a small b over it — no
          // "b =" beside the axis (on a phone the axis is close to the edge)
          ? <g fill={C.b} fontFamily={SANS} style={{ opacity: bOn ? 1 : 0, transition: 'opacity 300ms' }}>
              <text x={X(0) - tf * 0.5} y={Y(b) + tf * 0.36} textAnchor="end" fontSize={tf * 1.12} fontWeight="900">{b}</text>
              <text x={X(0) - tf * 0.5 - (String(b).length * tf * 0.62) / 2} y={Y(b) - tf * 0.72} textAnchor="middle" fontSize={tf * 0.95} fontWeight="900" fontStyle="italic" fontFamily={SERIF}>b</text>
            </g>
          : <g fill={C.b} fontFamily={SANS} style={{ opacity: bOn ? 1 : 0, transition: 'opacity 300ms' }}>
              <text x={X(0) - 8} y={Y(b) + 5} textAnchor="end" fontSize="15" fontWeight="900">{b}</text>
              <text x={X(0) - 8 - String(b).length * 4.6} y={Y(b) - 10} textAnchor="middle" fontSize="13" fontWeight="900" fontStyle="italic" fontFamily={SERIF}>b</text>
            </g>}
        {/* (it. 633, Julian) the x-axis pinned to the bottom edge while the magnifier is high above it: a ruler with its
            numbers, so x stays in sight */}
        {pinX && (
          <g>
            <line x1={X(0)} y1={axisAt} x2={vb[0] + vb[2]} y2={axisAt} stroke={C.axis} strokeWidth={fs(1.6)} />
            <g fill={C.tick} fontSize={tf} fontWeight="700" fontFamily={SANS}>
              {ticksX.filter(n => X(n) > vb[0] && X(n) < vb[0] + vb[2]).map(n => (
                <g key={`px${n}`}>
                  <line x1={X(n)} y1={axisAt - fs(3)} x2={X(n)} y2={axisAt + fs(3)} stroke={C.axis} strokeWidth={fs(1.2)} />
                  <text x={X(n)} y={axisAt + tf * 1.3} textAnchor="middle">{n}</text>
                </g>
              ))}
              {/* (it. 654, Julian) 0 at the origin, always */}
              {X(0) >= vb[0] && <text x={X(0) - tf * 0.5} y={axisAt + tf * 1.3} textAnchor="end">0</text>}
            </g>
          </g>
        )}
      </svg>
      {/* (it. 637 / 640, Julian) the plaque: at the right, under the line, its size following the graph's */}
      {(read || plq.rows.length > 0) && (
        <div ref={plaqueRef} data-keep-clear aria-live="polite" className="pointer-events-none absolute rounded-md"
          style={{ ...pPos, fontSize: pfs, padding: `${pfs * 0.25}px ${pfs * 0.4}px`, color: '#e6ebef', fontFamily: SANS, fontWeight: 800, fontVariantNumeric: 'lining-nums tabular-nums', textShadow: '0 1px 2px #000', opacity: plq.on ? 1 : 0, transition: 'opacity 450ms' }}>
          {/* (it. 652, Julian) Draw line on a phone (the magnifier on): only the point being worked out, the row before
              giving it its place — the small graph has no room for the whole list */}
          {!read && zoomable ? (plq.n > 0 && plq.rows[plq.n - 1] && (
            <div key={plq.n} className="whitespace-nowrap flex items-center mx-row-in" style={{ lineHeight: 1.25 }}><span className="whitespace-pre">{plq.rows[plq.n - 1][0]}</span></div>
          )) : (() => { let seg = 0; return plq.rows.map((row, i) => (
            <div key={i} className="whitespace-nowrap flex items-center" style={{ lineHeight: 1.25, marginTop: i ? pfs * 0.3 : 0 }}>
              {row.map((part, j) => { const on = seg++ < plq.n; return <span key={j} className="inline-flex items-center" style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(4px)', transition: 'opacity 450ms, transform 450ms' }}><span className="whitespace-pre">{part}</span></span>; })}
            </div>
          )); })()}
        </div>
      )}
      </div>
    </>
  );

  if (compact) return (
    // (it. 629, Julian) phone / tablet: Step delay over Draw line | Read graph (as wide), m, b and the equation at
    // their right (m on Step delay's line), 10px under the Explain to Me buttons; the graph under them or beside them
    <div ref={rootRef} data-say-room className={`relative mx-auto flex ${side ? 'flex-row items-start' : 'flex-col items-center'} gap-x-8 gap-y-3`} style={off ? { marginTop: off } : undefined}>
      {/* (it. 880, Julian) the two columns under the Explain to Me box, at its edges (alignToBand) */}
      <div ref={bandRowRef} className="flex items-start justify-between gap-6 shrink-0">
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
      </div>
      {graphEl}
    </div>
  );

  return (
    <div ref={rootRef} data-say-room className="relative mx-auto flex flex-col md:flex-row items-center md:items-start gap-x-8 gap-y-4">
      <div ref={colRef} className="flex flex-col shrink-0 md:w-[11rem]" style={{ ...(lift ? { marginTop: lift } : {}), ...(slideX ? { translate: `${slideX}px 0` } : {}) }}>
        {params}
      </div>

      {graphEl}
    </div>
  );
}
