"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", efa5fa87) The shape in real 3D, to grab and turn: dragging left /
// right turns it around its own axis (from the top it turns like a wheel), up / down around the side axis; two fingers
// twisting (or Shift + drag) around the axis that points at you. Let go while moving: it keeps turning a little. Glass
// faces sorted back to front; the rims and the side's outline split into seen (solid) and hidden (dashed) pieces again
// at every turn. The right triangle h – r – D in green #70DB70 (Julian: only that colour, thin, sharp — no dark line
// under it); the white diameter stops where the green radius starts (never two lines on top of each other). The labels
// outside the triangle; a label whose line points at you (too short to read) is left out
import { remK } from '../../math/remK';
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { flushSync } from 'react-dom';
import { type PyrBase } from './pyrBases';
import { FR_DIST } from './frTurn';
import { RIGHT, marksOf, type Mark, type VolT } from './volGeo';
import { VO_TRI, COL, N, type V3, type Turn, turnStart, type BFrame, dims, pyrPts, hull, type TriAnchors, boxTo, colOf } from './volSpace';
import { useSolidTurn } from './useSolidTurn';
import { drawSolid } from './volSolid';

// a phone, held either way; a tablet held upright
const SMALL = 'not ((min-width: 48rem) and (min-height: 37.5rem)), (orientation: portrait) and (max-width: 62.5rem)';

const toLine = (q: number[], [a, b]: number[][]): number => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t); };
/** (it. 1201) which faces are lit, in what colour (« Take it apart »: a side, a base, all of it) */
// (it. 1203) `k` of it so far: `by` all the way round (a face after another) or from the floor up
export type Lit = { on: 'side' | 'base' | 'top' | 'whole'; c: string; k?: number; by?: 'round' | 'up' } | undefined;
// (it. 1201, Julian: "the edges a little sharper") a solid's own edges: a little brighter, a little firmer than they were
const CRISP = 1.14;
// `edge`: the section stands on the outline as it is seen (Julian: "why not use the edge already drawn?"): the radii go straight to it, a slant IS the edge.
// `mini`: a small still figure: smaller words, no room round it
export function VolSpin({ t, r, h, a = 4, b = 0, pyK = 'g', px = 300, turn, onTurn, still = false, frame, show, pb, anchors, cut, dots = false, dia = false, disk = false, water = 0, rl, hl, al, dl, vals, edge = false, lit, mini = false }: { edge?: boolean; lit?: Lit; mini?: boolean; vals?: Record<string, string>; b?: number; pyK?: 'g' | 'D' | 'inv' | 'o'; dl?: string; water?: number; dia?: boolean; disk?: boolean; rl?: string; hl?: string; al?: string; dots?: boolean; cut?: string[]; pb?: PyrBase; t: VolT; r: number; h: number; a?: number; px?: number; turn: Turn; onTurn?: (t: Turn) => void; still?: boolean; frame?: BFrame | null; show?: Record<string, number>; anchors?: { current: TriAnchors | null } }): ReactElement {
  // (it. 962, Julian) Explain to Me draws each line right after it is named: `show` — how far each is drawn (0 … 1;
  // its label once it is whole); none given: all shown
  // (it. 1058) a frustum by hand: only the lines of its own Pythagoras (the slant, or the diagonal)
  // (it. 1059: the pyramid's from the centres — r, r′ to the middles of the sides, R, R′ to the corners; l from O′ to a corner)
  // (it. 1112: a pentagon, a hexagon: r always, its base is worked out from it)
  const many: Record<string, number> = vals && (pb?.id === 'penta' || pb?.id === 'hexa') ? { rb: 1 } : {};
  const FR_DEF: Record<string, number> | null = t === 5 ? (pyK === 'D' ? { h: 1, R: 1, r: 1, hD: 1, d: 1, D: 1, hg: 1, g: 1 } : pyK === 'o' ? { h: 1, R: 1, r: 1, l: 1, hg: 1, g: 1 } : { h: 1, R: 1, r: 1, hg: 1, g: 1 })
    : t === 6 ? (pyK === 'D' ? { h: 1, a: 1, b: 1, ...many, Rb: 1, Rt: 1, hD: 1, D: 1, rb: 1, rt: 1, hg: 1, g: 1 } : pyK === 'o' ? { h: 1, a: 1, b: 1, ...many, Rb: 1, Rt: 1, l: 1, rb: 1, rt: 1, hg: 1, g: 1 } : { h: 1, a: 1, b: 1, rb: 1, rt: 1, hg: 1, g: 1 }) : null;
  const sv = (key: string) => (show ? show[key] ?? 0 : FR_DEF ? FR_DEF[key] ?? 0 : 1);
  // (it. 1112, Julian: "write them on the picture once they are worked out") a line's letter with its value (`vals`); explaining, once its sum is done
  // (`show['=r']`). The lessons and the tests give none: there it may be the question
  // (it. 1200) a very small figure (a phone on its side) of a cut pyramid: its four radii keep only their letters, their values are in the text
  const tiny = useRef(false);
  const nv = (n: string) => (vals?.[n] && !(tiny.current && t === 6 && /^[Rr]/.test(n)) && (!show || (show[`=${n}`] ?? 0) > 0) ? `${n} ${vals[n]}` : n);
  // (it. 1040, Julian: "the names of the edges flicker, they jerk — wait a little longer and move with them, welded on") each
  // word keeps the place it had along its line unless another is clearly better; a change of place glides (0.6 s)
  const wordMem = useRef(new Map<string, { i: number; last: number[]; from: number[] | null; t0: number }>());
  const [, wordTick] = useState(0);
  const gliding = useRef(false);
  useEffect(() => { if (!gliding.current) return; const id = requestAnimationFrame(() => wordTick(n => n + 1)); return () => cancelAnimationFrame(id); });
  gliding.current = false;
  // (it. 1043, Julian: "after a way is built, the section — circles, triangle inside — came all at once: bring it in smoothly")
  // the frames of How it is built over: what is drawn inside the shape and its words fade in (0.9 s)
  const hadFrame = useRef(!!frame), appearT0 = useRef(-1);
  if (hadFrame.current && !frame) appearT0.current = typeof performance !== 'undefined' ? performance.now() : 0;
  hadFrame.current = !!frame;
  const appearU = appearT0.current < 0 ? 1 : Math.min(1, ((typeof performance !== 'undefined' ? performance.now() : 0) - appearT0.current) / 900);
  if (appearU < 1) gliding.current = true;
  const appear = appearU * appearU * (3 - 2 * appearU);
  let secAt = -1;
  const secStart = () => { if (secAt < 0) secAt = out.length; };
  const mix = (p: V3, q: V3, f: number): V3 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
  const lk = frame?.look;
  // (the eye's distance: a frustum's two heights must look parallel)
  const DIST = t === 5 || t === 6 ? FR_DIST : 1400;
  const { ax, ay, az } = turn;
  const rot = (p: V3): V3 => {
    let [x, y, z] = p;
    let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(az); s = Math.sin(az);[x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  };
  const pr = (p: V3): V3 => { const q = rot(p), k = DIST / (DIST - q[2]); return [q[0] * k, -q[1] * k, q[2]]; };
  const seen = (n: V3) => rot(n)[2] > 0;
  // (it. 1040) where the right triangle's radius stands in the shape: 30° short of the start view's y-turn (20°), so that at the
  // start it points right and 30° back, as seen from above
  const SEC30 = 0.35 - Math.PI / 6;
  const { R, H, A, B: RB } = dims(t, r, h, a, t === 4 || t === 6 ? pb : undefined, b);
  // (it. 1036) the angle of a circle's rightmost point at height y, as it is seen now
  const level = (y: number): number => { let best = 0, bx = -Infinity; for (let i = 0; i < 360; i++) { const q = (i / 360) * 2 * Math.PI, x = pr([R * Math.cos(q), y, R * Math.sin(q)])[0]; if (x > bx) { bx = x; best = q; } } let w = Math.PI / 180; for (let i = 0; i < 9; i++) { w /= 2; for (const q of [best - w, best + w]) { const x = pr([R * Math.cos(q), y, R * Math.sin(q)])[0]; if (x > bx) { bx = x; best = q; } } } return best; }; // (it. 1191: to a hundredth of a degree — by whole degrees its line trembled while it turned)
  // (the words keep the same size on the screen whatever the shape's size)
  // (the box: the shape turned any way fits in a circle of its half-diagonal, plus ~20px of room for the words)
  // (it. 964) a build frame that reaches further (sides lying flat): the box made bigger to hold it
  // (it. 977, Julian) the shape fills 85% of its box — the bigger of its width / height reaches 85%, the other in
  // proportion (never stretched) —, measured on the shape as it starts (turnStart), so it keeps its size while turned;
  // worked out again for new numbers or another shape. A build frame that reaches further (sides lying flat) may only
  // make it smaller (its reach must fit too)
  const st = turnStart(t, pb, { a, b, h, py: pyK });
  const rotAt = (p: V3, tu: Turn): V3 => {
    let [x, y, z] = p;
    let c = Math.cos(tu.ay), s2 = Math.sin(tu.ay);[x, z] = [x * c + z * s2, -x * s2 + z * c];
    c = Math.cos(tu.ax); s2 = Math.sin(tu.ax);[y, z] = [y * c - z * s2, y * s2 + z * c];
    c = Math.cos(tu.az); s2 = Math.sin(tu.az);[x, y] = [x * c - y * s2, x * s2 + y * c];
    return [x, y, z];
  };
  const ring = (rr: number, y: number, n = 48): V3[] => [...Array(n)].map((_, i) => [rr * Math.cos((i / n) * 2 * Math.PI), y, rr * Math.sin((i / n) * 2 * Math.PI)] as V3);
  const shapePts: V3[] = t === 5 ? [...ring(R, -H / 2), ...ring(RB, H / 2)] : t === 6 ? pyrPts(pb, a, A).flatMap(q => [[q[0], -H / 2, q[1]], [(q[0] * RB) / A, H / 2, (q[1] * RB) / A]] as V3[])
    : t === 3 ? [-1, 1].flatMap(y => [[-A, y * A, -A], [A, y * A, -A], [A, y * A, A], [-A, y * A, A]] as V3[])
    : t === 4 ? [...pyrPts(pb, a, A).map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]]
    : t === 2 ? [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].flatMap(f => ring(R * Math.sqrt(1 - f * f), R * f)).concat([[0, R, 0], [0, -R, 0]])
    : t === 1 ? [...ring(R, -H / 2), [0, H / 2, 0]] : [...ring(R, -H / 2), ...ring(R, H / 2)];
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  for (const p0 of shapePts) { const q = rotAt(p0, st), kk = DIST / (DIST - q[2]); const X = q[0] * kk, Y = -q[1] * kk; bx0 = Math.min(bx0, X); bx1 = Math.max(bx1, X); by0 = Math.min(by0, Y); by1 = Math.max(by1, Y); }
  const [box, setBox] = useState<[number, number]>([px, px]);
  const bw = Math.max(1, box[0]), bh = Math.max(1, box[1]);
  tiny.current = bh < 190;
  // (a frame's reach is measured against the pyramid's own size — volPlay's NORM —: at NORM the size is the fitted
  // one, so the picture zooms back smoothly into it as the last side comes up)
  const fitS = Math.min((0.85 * bw) / Math.max(1, bx1 - bx0), (0.85 * bh) / Math.max(1, by1 - by0));
  const norm = (Math.hypot(t === 3 || t === 4 || t === 6 ? A * Math.SQRT2 : R, H / 2) * 1.08) / 1.04;
  // (a net: from the shape's own size to the size at which it is seen whole)
  const netS = lk ? Math.min((0.94 * bw) / lk.w, (0.92 * bh) / lk.h) : fitS;
  // (and at every moment on the way nothing leaves the picture: what is drawn now, measured)
  const nb = lk ? (frame?.faces ?? []).reduce((o, f) => { for (const p of f.p) { const q = pr(p); o[0] = Math.min(o[0], q[0]); o[1] = Math.max(o[1], q[0]); o[2] = Math.min(o[2], q[1]); o[3] = Math.max(o[3], q[1]); } return o; }, [1e9, -1e9, 1e9, -1e9]) : null;
  // (it. 1170, Julian: "turned, the shapes come under keys and words; a little is fine, much less than now; the phone above all") it fills its frame as it stands
  // at first; turned, it reaches further: there it draws back, just enough to pass the frame by no more than OVER px (a phone, a tablet held upright)
  // (it. 1204: in « Take it apart » on every screen, and a little inside its room, its letters too: a key stands right above it)
  const OVER = (edge ? -6 : 12) * remK(), tame = !still && !!onTurn && (edge || (typeof window !== 'undefined' && window.matchMedia(SMALL).matches));
  const now = tame ? shapePts.reduce((o, p) => { const q = pr(p); return [Math.min(o[0], q[0]), Math.max(o[1], q[0]), Math.min(o[2], q[1]), Math.max(o[3], q[1])]; }, [1e9, -1e9, 1e9, -1e9]) : null;
  const back = now ? Math.min(1, (bw + 2 * OVER) / ((now[1] - now[0]) * fitS), (bh + 2 * OVER) / ((now[3] - now[2]) * fitS)) : 1;
  const sc0 = lk && nb ? Math.min(1 / ((1 - lk.k) / fitS + lk.k / netS), (0.93 * bw) / Math.max(1, nb[1] - nb[0]), (0.93 * bh) / Math.max(1, nb[3] - nb[2])) : frame?.reach ? fitS * Math.min(1, norm / frame.reach) : fitS, sc = sc0 * (lk ? 1 - (1 - back) * (1 - lk.k) : back);
  const vbW = bw / sc, vbH = bh / sc;
  const hold = (v: number, size: number, lo: number, hi: number) => Math.min(lo - 0.03 * size, Math.max(hi - 0.97 * size, v));
  const vbX0 = (bx0 + bx1) / 2 + (lk ? (lk.cx - (bx0 + bx1) / 2) * lk.k : 0) - vbW / 2, vbY0 = (by0 + by1) / 2 + (lk ? (-lk.cy - (by0 + by1) / 2) * lk.k : 0) - vbH * (0.47 + (lk ? 0.03 * lk.k : 0));
  // (moved no more than it takes to keep each side within OVER of the frame)
  const keep = (v: number, size: number, lo: number, hi: number) => { const o = OVER / sc; return hi - lo > size + 2 * o ? (lo + hi - size) / 2 : Math.min(lo + o, Math.max(hi - size - o, v)); };
  const vbX = nb ? hold(vbX0, vbW, nb[0], nb[1]) : now ? keep(vbX0, vbW, now[0], now[1]) : vbX0, vbY = nb ? hold(vbY0, vbH, nb[2], nb[3]) : now ? keep(vbY0, vbH, now[2], now[3]) : vbY0;
  const k = 1 / sc, fs = (mini ? 13 : px < 320 ? 12.5 : 15) * remK() * k;
  const [c0, c1] = COL[t];
  const out: ReactElement[] = [];
  // (what the drawing below leaves for the rest: the next part's key, the right triangles' corners)
  const pen: { key: number; tris: Omit<TriAnchors, 'svg'> | null } = { key: 0, tris: null };
  const pts = (ps: V3[]) => ps.map(p => pr(p)).map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  // a 3D curve, cut in seen (solid) and hidden (dashed) pieces
  const curve = (ps: V3[], front: (i: number) => boolean, col: string, w: number, closed = true, op = 1) => {
    const n = closed ? ps.length : ps.length - 1; if (col === c1) w *= CRISP;
    let cur: V3[] = [], cf: boolean | null = null;
    const flush = () => { if (cur.length > 1) out.push(<polyline key={pen.key++} points={cur.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={(cf ? w : Math.max(1.3, w * 0.75)) * k} strokeDasharray={cf ? undefined : `${5 * k} ${4 * k}`} opacity={(cf ? 1 : 0.88) * op} strokeLinecap={cf ? 'round' : 'butt'} shapeRendering="geometricPrecision" />); cur = []; };
    for (let i = 0; i < n; i++) { const f = front(i), a = pr(ps[i]), b = pr(ps[(i + 1) % ps.length]); if (f !== cf) { flush(); cf = f; } if (!cur.length) cur.push(a); cur.push(b); }
    flush();
  };
  const tri = (a: V3, b: V3, front = false, col = VO_TRI, op = 1) => { if (op <= 0.02) return; const p = pr(a), q = pr(b); out.push(<line key={pen.key++} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={(front ? 2.2 : 1.9) * k} strokeDasharray={front ? undefined : `${6 * k} ${4 * k}`} opacity={op} />); };
  // (it. 1200, Julian: "no line stuck to another, still or turning") how much a line inside shows: as the shape turns and it comes to lie along one of
  // `by` (a height, an edge, the outline), it goes out — under 3 px nothing of it, from 11 px on all of it
  const clearOf = (a: V3, b: V3, by: number[][][]): number => { const p = pr(a), q = pr(b); let near = Infinity; for (const g of by) { let d = 0; for (let i = 0; i <= 4; i++) d += toLine([p[0] + ((q[0] - p[0]) * i) / 4, p[1] + ((q[1] - p[1]) * i) / 4], g); near = Math.min(near, d / 5 / k); } return Math.max(0, Math.min(1, (near - 3) / 8)); };
  const len = (a: V3, b: V3) => { const p = pr(a), q = pr(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) / k; };
  // (Julian, it. 993: h, R, s were crowded) each word tries places along its own line, on both sides, a little farther out
  // each time, and keeps the one farthest from every other line and word (near its line, near its middle). (it. 1025) on
  // every shape; a word is as wide as it is — not a circle —, never over its own line, never past the picture's edge; and
  // the lines and words still to come count too: a word already written does not jump when the next line is drawn
  const segs: number[][][] = [], placed: number[][] = [], faint = new Set<number[][]>(), rim = new Set<number[][]>(); // (`rim`: a cut cone's outline — the slant g runs along it, so g may stand outside it) (`faint`: the base's thin grey lines — a word may rather stand on one of them than on an edge)
  const seg = (p: V3, q: V3) => { segs.push([pr(p), pr(q)]); return segs.length - 1; };
  const word = (key2: string, x: number, y: number, s: string, fill: string, size: number) => <text key={key2} data-vo-word={s} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={size} fontWeight={800} fill={fill} style={{ paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 2.2 * k, strokeLinejoin: 'round', fontFamily: 'Inter, system-ui, sans-serif' }}>{s}</text>;
  const put = (s0: string, cands: { p: number[]; pen: number }[], own: number, fill: string, size: number, on: boolean) => {
    // (it. 1201: a small still figure keeps only the letters)
    const s = mini ? s0.replace(/ *[=≈].*$/, '') : s0;
    const hw = (s.length * 0.29 + 0.12) * size, hh = 0.5 * size;
    const mem = wordMem.current.get(s);
    let at = cands[0].p, best = -Infinity, bi = 0;
    for (let ci = 0; ci < cands.length; ci++) {
      const c = cands[ci];
      const [x, y] = c.p;
      // (it. 1108, Julian: "each word exactly by its own line") `mine`: how far its own line is; another line under it, or nearer than its own: hardly ever
      let d = Infinity, mine = Infinity, near = Infinity;
      segs.forEach((g, i) => {
        const e = boxTo(x, y, hw, hh, g);
        if (i === own) { mine = e; if (e < 1.5 * k) d = Math.min(d, e - 6 * k); return; }
        if (!faint.has(g) && !(s[0] === 'g' && rim.has(g))) near = Math.min(near, e);
        d = Math.min(d, e < 0.8 * k ? (faint.has(g) ? -3 : -14) * k : e);
      });
      // (two words on top of each other: the worst of all)
      placed.forEach(q => { const gx = Math.abs(q[0] - x) - q[2] - hw, gy = Math.abs(q[1] - y) - q[3] - hh, e = Math.max(gx, gy); d = Math.min(d, e < 2 * k ? (e - 2 * k) * 3 - 8 * k : e); });
      const off = Math.max(0, vbX + 2 * k - (x - hw), x + hw - (vbX + vbW - 2 * k)) + Math.max(0, vbY + 2 * k - (y - hh), y + hh - (vbY + vbH - 2 * k));
      const sc2 = Math.min(d, 9 * k) - c.pen - off * 3 - (own >= 0 && near < mine ? Math.min(8 * k, (mine - near) * 1.2) : 0) + (mem && mem.i === ci ? 7 * k : 0);
      if (sc2 > best) { best = sc2; at = c.p; bi = ci; }
    }
    // (the same place: welded to its line, exactly; another: from where it was shown, eased)
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    let m = mem;
    if (!m) { m = { i: bi, last: at, from: null, t0: now }; wordMem.current.set(s, m); }
    else if (m.i !== bi || (!m.from && Math.hypot(at[0] - m.last[0], at[1] - m.last[1]) > 20 * k)) { m.from = m.last; m.t0 = now; m.i = bi; } // (or its side of the line turned over)
    let shown = at;
    if (m.from) {
      const u = Math.min(1, (now - m.t0) / 600), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      shown = [m.from[0] + (at[0] - m.from[0]) * e, m.from[1] + (at[1] - m.from[1]) * e];
      if (u < 1) gliding.current = true; else m.from = null;
    }
    m.last = shown;
    placed.push([at[0], at[1], hw, hh]);
    if (on) out.push(word(`w${pen.key++}`, shown[0], shown[1], s, fill, size));
  };
  // the places for a word along the line p–q: on the side away from `o` first
  // (it. 1043, Julian: "the pyramid's words at different levels, so they never crowd") `pf`: where along its line a word would
  // rather stand (0.5 the middle)
  const beside = (own: number, s: string, o?: number[], inner = 5, pf = 0.5, far = false) => {
    const [p, q] = segs[own], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    let ux = -dy / l, uy = dx / l;
    if (o && ux * (o[0] - (p[0] + q[0]) / 2) + uy * (o[1] - (p[1] + q[1]) / 2) > 0) { ux = -ux; uy = -uy; }
    const base = (s.length * 0.29 + 0.12) * fs * Math.abs(ux) + 0.5 * fs * Math.abs(uy) + 6 * k, cands: { p: number[]; pen: number }[] = [];
    [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, 0.4, 0.5].map(d => Math.min(0.85, Math.max(0.15, pf + d))).forEach(f => (far ? [0.85, 1, 1.35, 1.8, 2.4, 3] : [0.85, 1, 1.35, 1.8]).forEach((m, mi) => [1, -1].forEach(sd => cands.push({ p: [p[0] + dx * f + ux * base * m * sd, p[1] + dy * f + uy * base * m * sd], pen: [0.5, 0, 3, 6.5, 8, 9.5][mi] * k + Math.abs(f - pf) * (pf === 0.5 ? 8 : 24) * k + (o && sd < 0 ? inner * k : 0) }))));
    return cands;
  };
  // (the shape's words: put when all its lines are known)
  const wait: { own: number; o: number[]; s: string; on: boolean; c: string }[] = [];
  const away = (a: V3, b: V3, o: V3, s: string, on: boolean, c = colOf(s)) => { const own = seg(a, b); if (len(a, b) > 24) wait.push({ own, o: pr(o), s, on, c }); };
  const putAll = () => wait.forEach(w => put(w.s, beside(w.own, w.s, w.o, 5, 0.5, /^[Rr]′/.test(w.s) || (t === 0 && w.s[0] === 'D') || (t === 5 && /^[gDl]/.test(w.s))), w.own, w.c, fs, w.on));
  // (it. 1013) the right angle at c, its two sides along u and w (each as long as it is drawn)
  const right = (c: V3, u: V3, w: V3) => { const at = (i: number, j: number) => [0, 1, 2].map(n => c[n] + u[n] * i + w[n] * j) as V3; out.push(<polygon key={pen.key++} points={pts([c, at(1, 0), at(1, 1), at(0, 1)])} fill={RIGHT} fillOpacity={0.22} />, <polyline key={pen.key++} points={pts([at(1, 0), at(1, 1), at(0, 1)])} fill="none" stroke={RIGHT} strokeWidth={1.7 * k} strokeLinejoin="miter" />); };
  // (it. 1036: along the radius, which is not on x any more)
  const corner = (c: V3, s: number, d: V3 = [1, 0, 0]) => right(c, [0, s, 0], [s * d[0], s * d[1], s * d[2]]);
  // (it. 1191, Julian: "the cylinder's left and right edges flicker while it turns") a round side is drawn in N flat strips; its outline used to be the nearest
  // strip's edge, so it jumped from one to the next. `limb`: where the outline really is now, seen from the eye (none: seen from above or below only);
  // `A0`: the strips begin there, so while it turns they stand still, and nothing on them jumps
  const eye = [rot([1, 0, 0])[2], rot([0, 1, 0])[2], rot([0, 0, 1])[2]].map(v => v * DIST), flat = Math.hypot(eye[0], eye[2]) || 1e-6, az0 = Math.atan2(eye[2], eye[0]);
  const lean = t === 0 || t === 2 ? 0 : (R - (t === 5 ? RB : 0)) / H, cosL = (R - lean * (eye[1] + H / 2)) / flat;
  const limb = t === 2 || Math.abs(cosL) >= 1 ? [] : [az0 - Math.acos(cosL), az0 + Math.acos(cosL)], A0 = limb[0] ?? az0;
  const circ = (y: number, rr: number): V3[] => [...Array(N)].map((_, i) => { const a = A0 + (i / N) * 2 * Math.PI; return [rr * Math.cos(a), y, rr * Math.sin(a)]; });

  // (it. 1003) the two ends of each line, lit before it is drawn (see marksOf)
  const ends: Record<string, Mark[]> = {};
  const end = (p: V3, ...cr: [V3, V3][]): Mark => ({ p: pr(p), cross: cr.map(c => [pr(c[0]), pr(c[1])]) });
  const glow = lit, Lt: V3 = [-0.45, 0.6, 0.65];
  // (it. 1203) what of a face lies under a height: how full the solid is so far
  const H1 = t === 2 ? R : t === 3 ? A : H / 2;
  const under = (p: V3[], y: number): V3[] => p.flatMap((q, i) => { const n = p[(i + 1) % p.length], a = q[1] <= y, b = n[1] <= y, cut = (): V3 => mix(q, n, (y - q[1]) / (n[1] - q[1])); return a ? (b ? [q] : [q, cut()]) : b ? [cut()] : []; });
  const glass = (F: { p: V3[]; n: V3; cap?: boolean; o?: number; c?: string; two?: number }[]) => F.map(f => ({ f, rn: rot(f.n), z: f.p.reduce((s, p) => s + rot(p)[2], 0) / f.p.length })).sort((x, y) => x.z - y.z).forEach(({ f, rn }) => {
    const lit = Math.max(0, rn[0] * Lt[0] + rn[1] * Lt[1] + rn[2] * Lt[2]), front = rn[2] > 0, edge = Math.min(1, Math.abs(rn[2]) * 3);
    const op = (f.cap ? 0.16 : front ? 0.12 + lit * 0.22 : 0.06 + (f.two ?? 0) * (0.06 + 0.22 * Math.max(0, -(rn[0] * Lt[0] + rn[1] * Lt[1] + rn[2] * Lt[2])))) * (f.cap ? 1 : 0.35 + 0.65 * edge) * (f.o ?? 1);
    // (it. 1201) lit: these faces in the piece's colour, the others fainter
    const cap = t !== 2 && (f.cap || Math.abs(f.n[1]) > 0.99), me = !!glow && !frame && (glow.on === 'whole' || (t === 2 ? false : glow.on === 'side' ? !cap : cap && (glow.on === 'top') === f.n[1] > 0));
    const full = cap ? 0.3 : 0.1 + op * 0.95, gk = glow?.k ?? 1;
    if (!me || gk >= 1) { out.push(<polygon key={pen.key++} points={pts(f.p)} fill={me ? glow!.c : f.c ?? c0} fillOpacity={me ? full : glow && !frame ? op * 0.6 : op} stroke="none" />); return; }
    out.push(<polygon key={pen.key++} points={pts(f.p)} fill={f.c ?? c0} fillOpacity={op * 0.6} stroke="none" />);
    if (glow!.by === 'up') { const q = under(f.p, -H1 + 2 * H1 * gk); if (q.length > 2) out.push(<polygon key={pen.key++} points={pts(q)} fill={glow!.c} fillOpacity={full} stroke="none" />); return; }
    // (all of it: the side first, then the ends; an end alone: a circle's slice growing, a straight-sided one coming up)
    const side = glow!.on === 'whole' ? gk / 0.75 : gk, end01 = glow!.on === 'whole' ? (gk - 0.7) / 0.3 : gk, slice = cap && glow!.on !== 'whole' && f.p.length > 12;
    if (slice) { const m = Math.max(2, Math.round(f.p.length * gk)), y = f.p[0][1]; out.push(<polygon key={pen.key++} points={pts([[0, y, 0], ...f.p.slice(0, m + 1)])} fill={glow!.c} fillOpacity={full} stroke="none" />); return; }
    const turnAt = (((Math.atan2(f.n[2], f.n[0]) / (2 * Math.PI) + 0.5 + ay / (2 * Math.PI)) % 1) + 1) % 1, on = Math.max(0, Math.min(1, cap ? end01 : (side * 1.12 - turnAt) / 0.12));
    if (on > 0) out.push(<polygon key={pen.key++} points={pts(f.p)} fill={glow!.c} fillOpacity={full * on} stroke="none" />);
  });
  // (the outline's right-hand edge: where the circle reaches furthest right)
  const eA = edge && t !== 3 && t !== 4 && t !== 6 ? (limb.length ? limb.map(q => ({ q, x: pr([R * Math.cos(q), -H / 2, R * Math.sin(q)])[0] })).sort((x, y) => y.x - x.x)[0].q : level(t === 2 ? 0 : -H / 2)) : null;
  drawSolid({ eA, lit, edge, frame, glass, curve, seen, c1, out, pen, pts, k, pr, fs, vals, t, R, RB, H, circ, level, SEC30, secStart, segs, ends, end, show, sv, tri, clearOf, mix, corner, away, hl, h, r, rl, b, nv, putAll, pb, a, A, right, al, pyK, rotAt, st, seg, faint, rim, wait, placed, put, beside, water, disk, dia, dl, DIST, rot, limb, A0 });
  // (…its top, as water stands in a glass)
  if (lit?.by === 'up' && (lit.k ?? 1) > 0.01 && (lit.k ?? 1) < 1 && !frame) {
    const u = lit.k!, y = -H1 + 2 * H1 * u, rr = t === 0 ? R : t === 1 ? R * (1 - u) : t === 5 ? R + (RB - R) * u : Math.sqrt(Math.max(0, R * R - y * y));
    const f = t === 6 ? 1 + (RB / A - 1) * u : 1 - u, top: V3[] = t === 3 ? [[-A, y, -A], [A, y, -A], [A, y, A], [-A, y, A]] : t === 4 || t === 6 ? pyrPts(pb, a, A).map(q => [q[0] * f, y, q[1] * f] as V3) : ring(rr, y);
    out.push(<polygon key={pen.key++} points={pts(top)} fill={lit.c} fillOpacity={0.42} stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4 * k} />);
  }
  if (!frame && secAt >= 0 && appear < 1) out.splice(secAt, out.length - secAt, <g key="sec" opacity={appear}>{out.slice(secAt)}</g>);

  // dragging; inertia after letting go
  const ref = useRef<SVGSVGElement>(null);
  // (it. 977) the box's own size (the shape is fitted to it)
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const m = () => { const w = el.clientWidth, h = el.clientHeight; if (w && h) setBox(b => (Math.abs(b[0] - w) < 1 && Math.abs(b[1] - h) < 1 ? b : [w, h])); };
    m();
    // (it. 1202) in « Take it apart » the room changes while it is looked at: fitted before it is painted, or it is seen small for a moment
    const ro = new ResizeObserver(edge ? () => flushSync(m) : m); ro.observe(el);
    return () => ro.disconnect();
  }, [edge]);
  // (it. 993) the triangles' corners, for TriFly (every render: they move as the shape turns)
  useLayoutEffect(() => { if (anchors) anchors.current = pen.tris ? { svg: ref.current, ...pen.tris } : null; });
  const { zoom } = useSolidTurn({ turn, onTurn, frame, ref, still });

  // (it. 964, Julian) the shadow has the shape's footprint, not always an ellipse: every corner (circles as many points)
  // turned as the shape is, seen from above (its x and depth), squashed onto the floor under it — a cylinder's or a
  // cone's is round, a cube's or a pyramid's has its corners, and it turns with the shape
  const foot: V3[] = t === 5 || t === 6 ? shapePts : t === 3 ? [-1, 1].flatMap(y => [[-A, y * A, -A], [A, y * A, -A], [A, y * A, A], [-A, y * A, A]] as V3[])
    : t === 4 ? [...pyrPts(pb, a, A).map(q => [q[0], -H / 2, q[1]] as V3), [0, H / 2, 0]]
    : t === 2 ? [...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), 0, R * Math.sin((i / 32) * 2 * Math.PI)] as V3)
    : [...[...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), -H / 2, R * Math.sin((i / 32) * 2 * Math.PI)] as V3), ...(t === 0 ? [...Array(32)].map((_, i) => [R * Math.cos((i / 32) * 2 * Math.PI), H / 2, R * Math.sin((i / 32) * 2 * Math.PI)] as V3) : [[0, H / 2, 0] as V3])];
  const floorY = Math.min(vbY + vbH - 12 * k, by1 + 12 * k);
  const shadow = hull(foot.map(p => { const q = rot(p); return [q[0] * 1.08, floorY + q[2] * 0.22] as [number, number]; })).map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  return (
    <svg ref={ref} data-vo-spin viewBox={`${(vbX + (vbW - vbW / zoom) / 2).toFixed(2)} ${(vbY + (vbH - vbH / zoom) / 2).toFixed(2)} ${(vbW / zoom).toFixed(2)} ${(vbH / zoom).toFixed(2)}`} className={`block w-full h-full select-none overflow-visible ${still ? '' : 'touch-none cursor-grab active:cursor-grabbing'}`} role="img" aria-label={`${['cylinder', 'cone', 'sphere', 'cube', 'pyramid', 'cone frustum', 'pyramid frustum'][t]}${still ? '' : ': drag to turn it'}`}>
      <polygon points={shadow} fill="#000" opacity={0.32 * (lk ? 1 - lk.k : 1)} style={{ filter: `blur(${(6 * k).toFixed(1)}px)` }} />
      {out}
      {/* (it. 1003) a triangle taken out to its formula: where it was, its dashed outline */}
      {!frame && cut?.map(kind => pen.tris?.tris[kind] && <polygon key={`cut-${kind}`} data-vo-cut={kind} points={pen.tris.tris[kind].map(p => `${p[0]},${p[1]}`).join(' ')} fill="#5eead4" fillOpacity={0.12} stroke="none" />)}
      {marksOf(show ?? (dots && !frame ? Object.fromEntries(Object.keys(ends).map(n => [`@${n}`, 3])) : undefined), ends, k, !show || !still)}
    </svg>
  );
}
