// (refactor, it. 954) Slope & Lines: the graph's geometry, its scales, the label placer, the plans of the drawn and the
// read line and the small text pieces — moved out of LinesBoard.tsx as they were (NX / NY are live: setScale changes them)

import type { ReactNode } from 'react';

export type Mode = 'draw' | 'read';
export const value = (d: number[]) => Number(d.join('') || '0');
export const N = 40;
// the graph at its full size (px): a cell, and the room around the grid (left: the y numbers; top / right: the axes
// going on past the end to their arrows, then y / x)
// (it. 653, Julian) PL 66 → 96: room for a three-digit number on the y-axis (100, 150, 300) on a small graph
export const CELL = 25.2, PL = 96, PB = 48, PT = 62, PR = 72;
export const W = PL + N * CELL + PR, H = PT + N * CELL + PB;
// (it. 802, Julian: too close to the Explain to Me buttons, it ran into them) the graph's top this far under their band
export const GAP_UNDER_BAND = 24;
// (it. 633, Julian) each axis may have its own scale (Read graph: x 0…10 / 20 / 40, y 0…40 … 300), drawn on the same
// square: NX, NY are the axes' ends, set for the board being drawn (setScale, at the top of its render)
export let NX = N, NY = N;
export const setScale = (nx: number, ny: number) => { NX = nx; NY = ny; };
// (it. 649, Julian) the mode change's ease: a slow, soft start that gathers speed, then a gentle stop
export const EASE_MODE = 'cubic-bezier(0.6, 0, 0.3, 1)';
export const X = (x: number) => PL + (x * CELL * N) / NX, Y = (y: number) => PT + ((NY - y) * CELL * N) / NY;
export const YS = [40, 60, 80, 100, 150, 200, 300];
// Read graph's scale for a line: x as far as a gentle line needs, y enough for the line over most of x
export const readScale = (m: number, b: number): [number, number] => {
  const nx = m >= 4 ? 10 : m >= 1 ? 20 : 40;
  return [nx, YS.find(n => n >= b + m * nx * 0.8) ?? YS[YS.length - 1]];
};
// (it. 725, Julian) Draw line on a desktop / tablet: its own scale too, so the drawing fills the graph instead of a corner
// of 40 × 40 — x to 10 (20 / 40 for a line that leaves 0…10 too soon to show its steps), y enough for the steps and a
// point well past them (about x = 8); big numbers: bigger axes
export const YD = [10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300];
export const drawScale = (m: number, b: number): [number, number] => {
  const nx = 10;
  return [nx, YD.find(n => n >= b + m * 8) ?? YD[YD.length - 1]];
};
// a "nice" step whose gap on the screen is at least `min` px
export const nice = (unitPx: number, min: number, list = [1, 2, 5, 10, 20, 25, 50, 100]) => list.find(st => st * unitPx >= min) ?? list[list.length - 1];
// (it. 724, Julian) `drawn`: Draw line's own line, in 7th Grade's red (Middle School's colour on the Roadmap)
export const C = { drawn: '#f43f5e', m: '#22d3ee', b: '#f472b6', run: '#fbbf24', line: '#a78bfa', chk: '#fde68a', axis: '#aab3bc', tick: '#e6ebef', pt: '#d6dbe0', p1: '#4ade80', p2: '#fb923c' };
// (it. 637, Julian) Read graph: the first point green, the second orange — on the graph, in the plaque and in the formula
// how long a line takes to be drawn (ms)
export const DRAW_MS = 900;
// (it. 724, Julian) Draw line's line itself: slowly, so it is seen being drawn
export const LINE_MS = 2600;
// (it. 629, Julian) a phone or a tablet (a touch screen, or a narrow window): Step delay and Draw line | Read graph come
// onto the board, at the left of m, b and the equation, 10px under the Explain to Me buttons; the graph under them, or
// beside them when that makes it bigger. The controls column hides its own (.mx-lines-desk-only, app/globals.css)
export const COMPACT = '(hover: none) and (pointer: coarse), (max-width: 47.99rem), (max-height: 37.49rem)';
// (it. 1073) with the controls in rows over the board (ControlsRows): a tablet has the desktop's layout (m, b and the equation at the left
// of the graph), a phone held upright only m, b, the equation and Upload over it (`rowsOn`)
export const rowsOver = (): boolean => !!document.querySelector('[data-rows]');
export const isCompact = (): boolean => window.matchMedia(COMPACT).matches && !(rowsOver() && window.matchMedia('(min-width: 48rem), (orientation: landscape)').matches);
export const SANS = 'Inter, system-ui, sans-serif';
export const SERIF = 'Georgia, serif';
// the labels' sizes (it. 625: 10% bigger)
export const LABEL = 13.75, SMALL = 14.3;

export type Rect = { x1: number; y1: number; x2: number; y2: number };
export type Label = { x: number; y: number; text: string; size: number; color: string };
export const hit = (r: Rect, s: Rect) => !(r.x2 < s.x1 || s.x2 < r.x1 || r.y2 < s.y1 || s.y2 < r.y1);

// Everything a plan draws is an obstacle; each label takes the first free spot around its point
export function placer() {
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
export function planDraw(m: number, b: number, s = 1) {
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
export function planRead(m: number, b: number, q = 1) {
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
export const Var = ({ children }: { children: string }) => <span className="italic" style={{ fontFamily: SERIF, fontSize: '1.12em', lineHeight: 0 }}>{children}</span>;
// (it. 651, Julian) a coefficient in the equation with its letter written small above it (m over the slope, b over the
// start), in its colour, so the numbers keep their names
export const Tag = ({ l, children }: { l: 'm' | 'b'; children: ReactNode }) => (
  <span className="relative inline-block">
    <small aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-[0.78em] text-[0.6em] font-black italic leading-none" style={{ fontFamily: SERIF }}>{l}</small>
    {children}
  </span>
);
export const Txt = ({ l }: { l: Label | null }) => (l ? <text x={l.x} y={l.y} fill={l.color} fontSize={l.size} fontWeight={800} fontFamily={SANS}>{l.text}</text> : null);
