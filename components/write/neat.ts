// (it. 1172) Write it: how each sign looks when it is written neatly. The answer is written with these; a sign too crooked is pulled a little
// towards its neat form, one the board had to ask about, or made in another way, is written anew: the child sees how it is done
import { boxOf, cloud, far, lenOf, line, type Box, type Line } from './reader';
import { lineOf, meet, runOf, thousands, type Sign, type Sum } from './sums';

const FORMS: Record<string, string[]> = {
  0: ['M40 0 C12 0 0 28 0 52 C0 80 14 100 40 100 C66 100 80 78 80 50 C80 24 66 0 40 0'],
  1: ['M0 0 L0 100', 'M0 26 L26 0 L26 100', 'M0 26 L28 0 L28 100|M0 100 L56 100'],
  2: ['M4 24 C10 -6 72 -8 72 26 C72 50 30 72 0 100 L78 100'],
  3: ['M4 12 C24 -8 74 -4 68 24 C64 42 40 46 26 46 C54 44 82 56 74 80 C66 106 18 102 0 86'],
  4: ['M30 0 L4 60 L76 60|M56 26 L52 100', 'M52 100 L52 0 L0 66 L76 66'],
  5: ['M12 0 L6 44 C40 30 74 44 68 74 C62 104 18 104 0 88|M12 2 L68 0', 'M68 0 L14 2 L8 44 C40 30 74 44 68 74 C62 104 18 104 0 88'],
  6: ['M52 0 C20 18 0 48 2 74 C6 106 64 106 64 74 C64 46 18 46 6 70'],
  7: ['M0 0 L68 0 L24 100', 'M0 0 L68 0 L26 100|M16 50 L62 50'],
  8: ['M60 12 C44 -8 6 0 10 24 C14 48 62 50 62 76 C62 106 0 106 2 76 C6 50 62 44 60 12', 'M32 0 C4 0 4 44 32 44 C60 44 60 0 32 0|M32 44 C-4 44 -4 100 32 100 C68 100 68 44 32 44'],
  9: ['M62 14 C50 -8 2 -2 2 28 C4 56 56 54 62 18 L58 100', 'M30 0 C-6 0 -8 50 26 50 C62 50 62 0 30 0|M58 12 L54 100'],
  // (it. 1211) the letters: x as high as two thirds of a digit, y with its tail under the line
  x: ['M0 0 L58 66|M58 0 L0 66', 'M0 6 C24 -8 26 14 28 34 C30 56 36 74 60 60|M58 4 C36 -6 32 16 28 34 C24 54 20 74 0 62', 'M0 4 C18 -4 24 10 25 33 C25 56 16 70 0 62|M58 4 C40 -4 33 10 32 33 C32 56 42 70 58 62', 'M0 4 C18 -4 24 10 25 33 C25 56 16 70 0 62|M58 4 C40 -4 33 10 32 33 C32 56 42 70 58 62|M10 33 L48 33', 'M0 6 C24 -8 26 14 28 34 C30 56 36 74 60 60 C40 40 74 0 58 4 C36 -6 32 16 28 34 C24 54 20 74 0 62'],
  y: ['M0 0 L28 60|M56 0 L14 95', 'M0 0 L28 34|M56 0 L28 34 L28 95', 'M0 0 L30 50|M56 0 L36 76 C30 98 10 98 2 86', 'M0 0 C0 30 6 40 24 40 C42 40 50 24 54 0 C56 40 56 66 46 82 C38 98 14 98 4 84', 'M0 0 L28 60 L56 0 L14 95'],
  // (it. 1212) parentheses: a little taller than the digits between them
  '(': ['M26 0 C-4 34 -4 88 26 122'], ')': ['M0 0 C30 34 30 88 0 122'],
  '+': ['M40 0 L40 80|M0 40 L80 40'], '×': ['M0 0 L70 76|M70 0 L0 76'], '−': ['M0 0 L100 0'], /* (the one that an equation's lines have, not longer than its +) */ '–': ['M0 0 L62 0'], '=': ['M0 0 L90 0|M0 38 L90 38'],
  // (it. 1214) the point of a decimal: a small ring that the pen fills
  '.': ['M6 3 C6 8 0 8 0 3 C0 -2 6 -2 6 3'],
  // (it. 1215) its points as small as a decimal's
  '÷': ['M0 28 L64 28|M36 4 C36 9 29 9 29 4 C29 -1 36 -1 36 4|M36 52 C36 57 29 57 29 52 C29 47 36 47 36 52'],
  // (it. 1240) what is left over: 3 R 1
  R: ['M0 0 L0 100|M0 0 C66 -4 66 54 0 53 L58 100', 'M0 100 L0 0 C66 -4 66 54 0 53 L58 100'],
  // (it. 1213) a fraction's line
  '/': ['M0 0 L100 0'],
};
const NEAT: Record<string, Line[][]> = Object.fromEntries(Object.entries(FORMS).map(([s, l]) => [s, l.map(d => d.split('|').map(line))]));

/** a sign as an SVG path, in a box of 100 (a card's; a 1 with its roof, so it is never taken for a line) */
export const glyph = (s: string): string => {
  const l = NEAT[s][s === '1' ? 1 : 0], b = boxOf(l), k = 100 / Math.max(b.h, b.w * 1.05);
  return l.map(p => 'M' + p.map(q => `${((q[0] - b.cx) * k + 50).toFixed(1)} ${((q[1] - b.cy) * k + 50).toFixed(1)}`).join('L')).join('');
};

/** (it. 1186, Julian: "the answer with its comma for the thousands") 9,337,456; and the comma itself, its middle at `x`, under a digit whose foot is at `foot` */
export const withCommas = (n: string): string => n.replace(/\B(?=(\d{3})+$)/g, ',');
const ROOM = 0.32, comma = (x: number, foot: number, S: number): Line => cloud([line('M3 0 C6 8 3 17 -5 23')], 40).map(q => [x + (q[0] * S) / 100, foot + ((q[1] - 4) * S) / 100]);

export type Drawn = { p: Line; at: number; for: number };
/** the answer, written as a hand would: from `x` on, or ending there (`right`), `S` high, from the moment `t0` (ms) */
export const written = (txt: string, x: number, y: number, S: number, right: boolean, t0: number, column = false): { lines: Drawn[]; end: number; w: number } => {
  const k = S / 100; let w = 0, t = t0;
  const signs = [...txt].map((c, i) => { if (c === ' ') { w += S * 0.13; return { ls: [] as Line[], b: boxOf([[[0, 0]]]), x: -1 }; } if (c === ',') { const o = { ls: [] as Line[], b: boxOf([[[0, 0]]]), x: w + (column ? -0.13 : ROOM / 2 - 0.13) * S }; if (!column) w += ROOM * S; return o; } /* (in a column the digits keep their places) */ const ls = NEAT[c][0], b = boxOf(ls), o = { ls, b, x: w }; w += b.w * k + S * (c === '(' ? 0.15 : c === '.' ? 0.17 : txt[i + 1] === '.' ? (c === '1' ? 0.24 : 0.17) : 0.26); return o; });
  w -= S * 0.26;
  const x0 = right ? x - w : x, lines: Drawn[] = [];
  for (const [n, o] of signs.entries()) { if (o.x === -1) continue; if (!o.ls.length) { lines.push({ p: comma(x0 + o.x, y + S, S), at: t, for: 150 }); t += 220; } for (const l of o.ls) {
    const time = 170 + lenOf(l) * 1.1, low = /[xy]/.test(txt[n]) ? S * 0.34 : /[()]/.test(txt[n]) ? S * -0.11 : txt[n] === '.' ? S * 0.95 : o.b.h < 60 ? S / 2 - (o.b.h * k) / 2 : 0;
    lines.push({ p: cloud([l], 60).map(q => [x0 + o.x + (q[0] - o.b.x) * k, y + low + (q[1] - o.b.y) * k]), at: t, for: time });
    t += time + 70;
  } }
  return { lines, end: t, w };
};

export const even = (l: Line): Line => cloud([l], 40);
const gap = (a: Line, b: Line): number => a.reduce((s, q, i) => s + Math.hypot(q[0] - b[i][0], q[1] - b[i][1]), 0);
/** is a sign crooked? (so much that it is told) */
const crook = (t: Sign): boolean => {
  if (/[.÷]/.test(t.s)) return false; const l = t.strokes.map(lineOf);
  if (t.s === '−' || t.s === '/') return l[0] && Math.abs(l[0].t) < 11 ? false : true;
  if (t.s === '=') { const [a, b] = l; return l.length === 2 && a && b && !a.arc && !b.arc && Math.abs(a.t) < 11 && Math.abs(b.t) < 11 && Math.abs(a.t - b.t) < 11 && Math.max(a.L, b.L) < 1.5 * Math.min(a.L, b.L) ? false : true; }
  if (t.s === '×') { const [a, b] = l; if (l.length !== 2 || !a || !b) return true; const at = meet(a, b); return [a, b].every(z => Math.abs(z.t) > 30 && Math.abs(z.t) < 64) && at && at.every(u => u > 0.24 && u < 0.76) ? false : true; }
  if (t.s === '+') { const [a, b] = l; if (l.length !== 2 || !a || !b) return true; const at = meet(a, b); return [a, b].every(z => Math.abs(z.t) < 14 || Math.abs(z.t) > 76) && at && at.every(u => u > 0.24 && u < 0.76) ? false : true; }
  return far(t.s, t.strokes) > 0.095;
};
/** (it. 1175, Julian: "every digit and every sign put right, as it should be made") each sign goes all the way to its neat form, at its turn, one after
 *  the other. `better`: the child's own lines slide into it; `other`: a shape that is not the one, or one the board had to ask about: it goes, and is written anew */
export type Way = 'better' | 'other';
export type Tidy = { /** a stroke's way to its neat form (without `to`: it goes, `fresh` comes) */ neat: Record<number, { way: Way; at: number; from?: Line; to?: Line; /** (a sign written anew, in a sum brought in line: first it goes there as the child made it, at `on`) */ via?: Line; on?: number }>; fresh: { p: Line; way: Way; at: number; for: number; id: number }[]; /** how many signs are seen to change: said */ seen: Record<Way, number>; /** how long each way takes */ long: Record<Way, number>; /** (it. 1205) the sum was brought in line: where the answer goes */ laid: Laid | null; /** the child's own answer, when it goes elsewhere: where it ends up; the commas it has not */ own: Box | null; commas: Line[] };
export const SLIDE = 800;
type Spot = { cx: number; cy: number; h: number; /** (it. 1213) how long a fraction's line is */ w?: number; /** which row of the page */ row?: number };
/** a digit or a letter: it keeps its shape, whatever its place */
const LETTER = /[xy]/, SHAPE = /[\dxy()R]/;
const highs = (l: Sign[]): number[] => l.map(t => Math.max(t.b.h, t.b.w * 0.8)).sort((a, b) => a - b), uneven = (hs: number[]): boolean => hs.length > 2 && hs[hs.length - 1] > 1.3 * hs[0];
/** how wide a sign is, `h` high; a row of them, one after the other, from `x` on */
const wide = (t: { s: string }, h: number): number => { const m = boxOf(NEAT[t.s][0]); return /[−=]/.test(t.s) ? h * 0.6 : /[+×÷]/.test(t.s) ? h * 0.62 : t.s === 'x' ? h * 0.58 : t.s === 'y' ? h * 0.56 : /[()]/.test(t.s) ? h * 0.23 : t.s === '.' ? h * 0.06 : (m.w * h) / m.h; }, between = (a: { s: string }, b: { s: string }, comma?: Set<unknown>): number => (a.s === '.' || b.s === '.') ? (a.s === '1' ? 0.26 : 0.19) : 0.31 + (/\d/.test(a.s) && /\d/.test(b.s) ? 0 : 0.12) + (comma?.has(a) ? ROOM : 0) - (LETTER.test(b.s) && /\d/.test(a.s) ? 0.12 : 0) - (a.s === '(' || b.s === ')' ? (a.s === '1' || b.s === '1' ? 0.1 : 0.2) : b.s === '(' && /\d/.test(a.s) ? 0.17 : 0); // (a number stands a little apart from its signs)
const rowOf = (l: Sign[], h: number, cy: number, comma: Set<Sign>, x = Math.min(...l.map(t => t.b.x))): Map<Sign, Spot> => {
  const out = new Map<Sign, Spot>();
  l.forEach((t, i) => { const w = wide(t, h); if (i) x += between(l[i - 1], t, comma) * h; out.set(t, { cx: x + w / 2, cy, h }); x += w; }); return out;
};
// ——— (it. 1205, Julian: "the numbers, the sign, the equals are too far apart, on other rows: bring them on one line where there is room, where there is not on the next, in
// proportion to the screen; then we say it") the whole sum in line ———
/** the part of the paper that is seen, and how high its digits should be there */
export type Room = { x: number; y: number; r: number; b: number; h: number };
/** where the answer goes: its left end, the middle of its row, how high */
export type Laid = { x: number; cy: number; S: number };
// is it written all over the place? (one row, evenly: it stays where the child wrote it)
const apartFrom = (l: Sign[], S: number): { turns: boolean; loose: boolean } => {
  const cy = l.reduce((s, t) => s + t.b.cy, 0) / l.length, turns = l.some((t, i) => (i > 0 && t.b.cx <= l[i - 1].b.cx) || Math.abs(t.b.cy - cy) > 0.62 * S), signs = l.slice(1).flatMap((t, i) => (/\d/.test(t.s) && /\d/.test(l[i].s) ? [] : [t.b.x - l[i].b.r])); // (the gaps round the signs: even ones)
  return { turns, loose: turns || uneven(highs(l.filter(t => /\d/.test(t.s)))) || l.some((t, i) => Math.abs(t.b.cy - cy) > (/\d/.test(t.s) ? 0.24 : 0.17) * S || (i > 0 && t.b.x - l[i - 1].b.r > 1.15 * S)) || (signs.length > 1 && (Math.min(...signs) < 0.12 * S || Math.max(...signs) - Math.min(...signs) > 0.4 * S)) };
};
// (a longer sum takes more rows: which rows, so that its digits are as large as they can be; one row is worth more than two)
const WORTH = [1, 0.68, 0.5, 0.4, 0.34];
const inLine = (r: Sum, comma: Set<Sign>, tail: { w: number; gap: number }, room: Room): { spots: Map<Sign, Spot>; laid: Laid } | null => {
  const l = [...r.toks.flatMap(k => k.by), ...r.same, ...r.mine]; if (r.rule || !r.same.length || l.length !== r.items.length) return null;
  const { turns, loose } = apartFrom(l, Math.max(r.S, 1)); if (!loose) return null;
  const len = (s: Sign[]): number => s.reduce((w, t, i) => w + wide(t, 1) + (i ? between(s[i - 1], t, comma) : 0), 0);
  type Row = { l: Sign[]; ans?: boolean }; const full = (q: Row): number => len(q.l) + (q.ans ? (q.l.length ? tail.gap : 0) + tail.w : 0);
  // its parts: the first number, then every sign with its number; `n` rows of them, the widest as narrow as can be
  const parts: Sign[][] = []; r.toks.forEach(k => { if (k.n === undefined || !parts.length || r.toks[r.toks.indexOf(k) - 1]?.n !== undefined) parts.push([...k.by]); else parts[parts.length - 1].push(...k.by); });
  const split = (p: Sign[][], n: number): Sign[][] => { if (n <= 1) return [p.flat()]; let best = null as Sign[][] | null; for (let i = 1; i <= p.length - n + 1; i++) { const c = [p.slice(0, i).flat(), ...split(p.slice(i), n - 1)]; if (!best || Math.max(...c.map(len)) < Math.max(...best.map(len))) best = c; } return best!; };
  let top = null as { rows: Row[]; h: number; worth: number } | null;
  for (let n = 1; n <= Math.min(4, parts.length); n++) {
    const rows = split(parts, n), first = rows.slice(0, -1).map((q): Row => ({ l: q })), last = rows[rows.length - 1];
    // all of it; the answer on the next row; the = with it (only when that makes everything larger)
    for (const [o, k] of [[[...first, { l: [...last, ...r.same, ...r.mine], ans: true }], 1], [[...first, { l: [...last, ...r.same] }, { l: r.mine, ans: true }], 1], [[...first, { l: last }, { l: [...r.same, ...r.mine], ans: true }], 0.88]] as [Row[], number][]) {
      const h = Math.min(room.h, (room.r - room.x) / Math.max(...o.map(full)), (room.b - room.y) / (o.length * 1.45 - 0.45)), worth = h * k * (WORTH[o.length - 1] ?? 0.3); if (!top || worth > top.worth * 1.001) top = { rows: o, h, worth };
    }
  }
  const { rows, h } = top!, W = Math.max(...rows.map(full)) * h, H = (rows.length * 1.45 - 0.45) * h, ink = boxOf(l.flatMap(t => t.strokes)), held = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  const x0 = turns || rows.length > 1 ? (room.x + room.r - W) / 2 : held(ink.x, room.x, room.r - W), y0 = held(ink.cy - H / 2, room.y, room.b - H), spots = new Map<Sign, Spot>(); let laid: Laid = { x: x0, cy: y0, S: h }, end = x0;
  // (an answer on a row of its own ends under the end of the sum)
  rows.forEach((q, i) => { const cy = y0 + h * (0.5 + 1.45 * i), w = full(q) * h, own = i > 0 && !q.l.some(t => !r.mine.includes(t)), x = own ? Math.max(x0, end - w) : x0; rowOf(q.l, h, cy, comma, x).forEach((s, t) => spots.set(t, s)); if (q.ans) laid = { x: x + w - tail.w * h, cy, S: h }; end = x + w; });
  return { spots, laid };
};
// ——— (it. 1211) an equation and the lines under it: their = one under the other, as on a good page ———
// (it. 1213) a fraction always has its line lying, its top and its bottom a little smaller than the row's digits ({1|2}: eqSolve.ts)
const EQ_W = 0.62, SMALL = 0.7, W1 = (t: string): number => (t ? written(t, 0, 0, 100, false, 0).w / 100 : 0);
/** how far from the middle of its row a fraction goes, a digit 1 high */
let LEAN = 0.2; // (between a fraction's line and its numbers: more of it when the pen is thick for so small a writing; set in `eqLaid`)
const HALF = (): number => SMALL + LEAN + 0.03, tail = (t: string): number => (/y/.test(t) ? 0.17 : 0);
type Piece = { t: string; d: string };
const pieces = (txt: string): Piece[] => txt.replace(/−/g, '–').split(/(\{[^{}]*\})/).filter(Boolean).map(s => { const f = s.match(/^\{(.*)\|(.*)\}$/); return f ? { t: f[1], d: f[2] } : { t: s, d: '' }; });
const pieceW = (p: Piece): number => (p.d ? Math.max(W1(p.t), W1(p.d)) * SMALL + 0.16 : W1(p.t)), pieceGap = (a: Piece, b: Piece): number => (/ $/.test(a.t) && !a.d ? 0.2 : /^ /.test(b.t) && !b.d ? 0.2 : 0.2);
const sideW = (txt: string): number => pieces(txt).reduce((w, p, i, l) => w + pieceW(p) + (i ? pieceGap(l[i - 1], p) : 0), 0);
const sideOn = (txt: string, x: number, cy: number, S: number, t0: number): { lines: Drawn[]; end: number } => {
  const lines: Drawn[] = []; let t = t0;
  pieces(txt).forEach((p, i, l) => {
    if (i) x += pieceGap(l[i - 1], p) * S; const w = pieceW(p) * S;
    if (!p.d) { const a = written(p.t, x, cy - S / 2, S, false, t); lines.push(...a.lines); t = a.end; }
    else { const s = S * SMALL, put = (n: string, y: number, at: number) => written(n, x + (w - W1(n) * s) / 2, y, s, false, at), up = put(p.t, cy - s - (LEAN + tail(p.t)) * S, t), low = put(p.d, cy + LEAN * S, up.end + 260); lines.push(...up.lines, { p: cloud([[[x, cy], [x + w, cy]]], 30), at: up.end, for: 200 }, ...low.lines); t = low.end; }
    x += w;
  });
  return { lines, end: t };
};
/** how wide its two sides are, a digit 1 high; `half`: how far its row goes from its middle */
const widths = (txt: string): { l: number; r: number; half: number } => { const [l, r] = txt.split(' = '); return { l: sideW(l), r: sideW(r), half: txt.includes('{') ? HALF() + (/\{[^|}]*y/.test(txt) ? tail('y') : 0) : 0.5 }; };
/** `x`: where its = begins, `cy`: the middle of its row */
export const eqWritten = (txt: string, x: number, cy: number, S: number, t0: number): { lines: Drawn[]; end: number } => {
  const [l, r] = txt.split(' = '), a = sideOn(l, x - (0.42 + sideW(l)) * S, cy, S, t0), e = [-0.14, 0.14].map((d, i): Drawn => ({ p: cloud([[[x, cy + d * S], [x + EQ_W * S, cy + d * S]]], 30), at: a.end + i * 260, for: 200 })), b = sideOn(r, x + S * (EQ_W + 0.42), cy, S, a.end + 520);
  return { lines: [...a.lines, ...e, ...b.lines], end: b.end };
};
/** (it. 1216) the brace of two equations: from the top of the first to the foot of the second */
export const braceTo = (x: number, y: number, b: number, S: number): Line => cloud([line('M26 0 C6 0 18 44 2 50 C18 56 6 100 26 100')], 40).map(q => [x + (q[0] / 26) * 0.3 * S, y + (q[1] / 100) * (b - y)]);
type EqLine = { l: Sign[]; e: Sign | null; r: Sign[] };
/** a sign of a row, or a whole fraction */
type Node = { t: Sign } | { up: Sign[]; bar: Sign; down: Sign[] };
const nodesOf = (l: Sign[]): Node[] => { const out: Node[] = []; let fr: number | undefined; for (const t of l) { if (t.fr === undefined) out.push({ t }); else if (t.fr !== fr) { const f = l.filter(s => s.fr === t.fr); out.push({ up: f.filter(s => s.part === 'up'), bar: f.find(s => s.part === 'bar')!, down: f.filter(s => s.part === 'down') }); } fr = t.fr; } return out; };
const lenOn = (l: Sign[]): number => l.reduce((w, t, i) => w + wide(t, 1) + (i ? between(l[i - 1], t) : 0), 0), nodeW = (n: Node): number => ('t' in n ? wide(n.t, 1) : Math.max(lenOn(n.up), lenOn(n.down)) * SMALL + 0.16);
const nodeGap = (a: Node, b: Node, first: boolean): number => { if ('t' in a && 't' in b) return between(a.t, b.t); const s = 't' in a ? a.t.s : 't' in b ? b.t.s : ''; return /[+−÷]/.test(s) ? (first && 't' in a ? 0.24 : 0.36) : 0.2; };
const nodesW = (l: Sign[]): number => nodesOf(l).reduce((w, n, i, a) => w + nodeW(n) + (i ? nodeGap(a[i - 1], n, i === 1) : 0), 0);
/** the child's rows and the board's lines, each in its place. `over`: from this row on the child's are wrong: the board's lines take their places. `tick`: room for a ✓ */
export const eqLaid = (rows: EqLine[], over: number, lines: string[], tick: boolean, room: Room, pen = 0, lean = 0.2, /** (it. 1216) room before the rows, for a brace */ before = 0, /** from this row on, in a second column, when all of it is larger so */ cut = 0): { spots: Map<Sign, Spot>; laid: Laid; S: number; /** … so that all of it is seen at once */ fit: number; x: (row: number) => number; cy: (row: number) => number; end: (row: number) => number } => {
  LEAN = lean; const mine = rows.map(q => { const f = [...q.l, ...q.r].filter(t => t.fr !== undefined); return { l: nodesW(q.l), r: nodesW(q.r), half: f.length ? HALF() + tail(f.filter(t => t.part === 'up').map(t => t.s).join('')) : 0.5 }; }), ours = lines.map(widths), good = Math.min(over, rows.length), n = Math.max(rows.length, good + ours.length);
  // (it. 1213: a row with a fraction is taller than one without)
  const split = cut > 0 && cut < n ? cut : n, half = Array.from({ length: n }, (_, i) => Math.max(mine[i]?.half ?? 0.5, i >= good ? ours[i - good]?.half ?? 0.5 : 0.5)), col = (i: number): number => (i < split ? 0 : 1), mid = half.map((h, i) => half.slice(col(i) ? split : 0, i).reduce((s, v) => s + 2 * v + 0.5, 0) + h);
  // (its = in a line of their own in each column)
  const inCol = (c: number, side: 'l' | 'r'): number => Math.max(0, ...mine.filter((_, i) => col(i) === c).map(q => q[side]), ...ours.filter((_, i) => col(good + i) === c).map(q => q[side])), L = inCol(0, 'l') + before, R = inCol(0, 'r'), wideOne = L + R + EQ_W + 0.84, L2 = inCol(1, 'l'), wideTwo = split < n ? 2.3 + L2 + inCol(1, 'r') + EQ_W + 0.84 : 0;
  const wideAll = wideOne + wideTwo + (tick ? 1 : 0), tallOf = (a: number, b: number): number => (b > a ? mid[b - 1] + half[b - 1] + 0.15 : 0), tall = Math.max(tallOf(0, split), tallOf(split, n)), fit = Math.min(room.h, (room.r - room.x) / wideAll, (room.b - room.y) / tall), h = Math.min(room.h, (room.r - room.x) / wideAll, Math.max((room.b - room.y) / tall, room.h * 0.5)), H = tall * h, spots = new Map<Sign, Spot>();
  if (split < n) { const plain = eqLaid(rows, over, lines, tick, room, pen, lean, before); if (fit < 1.12 * plain.fit) return plain; LEAN = lean; }
  if (lean === 0.2 && 0.2 * h < 1.5 * pen && half.some(v => v > 0.5)) return eqLaid(rows, over, lines, tick, room, pen, Math.min(0.32, (1.5 * pen) / h), before, cut);
  const first = rows[0].l.filter(t => t.fr === undefined || t.part === 'bar'), was = boxOf((first.length ? first : rows[0].l).flatMap(t => t.strokes)).cy, x0 = room.x + Math.max(0, (room.r - room.x - wideAll * h) / 2), xe = (row: number): number => x0 + (col(row) ? wideOne + 2.3 + L2 + 0.42 : L + 0.42) * h, y0 = Math.max(room.y, Math.min(was - half[0] * h, room.b - H)), cy = (row: number): number => y0 + h * mid[row];
  const spot = (t: Sign, x: number, y: number, s: number, row: number): void => { const cx = x + wide(t, s) / 2; spots.set(t, t.s === 'x' ? { cx, cy: y + 0.17 * s, h: 0.66 * s, row } : t.s === 'y' ? { cx, cy: y + 0.315 * s, h: 0.95 * s, row } : /[()]/.test(t.s) ? { cx, cy: y, h: 1.22 * s, row } : t.s === '.' ? { cx, cy: y + 0.48 * s, h: s, w: 0.06 * s, row } : { cx, cy: y, h: s, row }); };
  const on = (l: Sign[], x: number, y: number, s: number, row: number): void => l.forEach((t, i) => { if (i) x += between(l[i - 1], t) * s; spot(t, x, y, s, row); x += wide(t, s); });
  const put = (l: Sign[], x: number, row: number): void => nodesOf(l).forEach((q, i, a) => { if (i) x += nodeGap(a[i - 1], q, i === 1) * h; const w = nodeW(q) * h, y = cy(row), s = SMALL * h; if ('t' in q) spot(q.t, x, y, h, row); else { on(q.up, x + (w - lenOn(q.up) * s) / 2, y - (LEAN + tail(q.up.map(t => t.s).join(''))) * h - s / 2, s, row); spots.set(q.bar, { cx: x + w / 2, cy: y, h, w, row }); on(q.down, x + (w - lenOn(q.down) * s) / 2, y + LEAN * h + s / 2, s, row); } x += w; });
  rows.forEach((q, i) => { put(q.l, xe(i) - 0.42 * h - mine[i].l * h, i); if (q.e) spots.set(q.e, { cx: xe(i) + (EQ_W * h) / 2, cy: cy(i), h, row: i }); put(q.r, xe(i) + (EQ_W + 0.42) * h, i); });
  return { spots, laid: { x: x0, cy: cy(0), S: h }, S: h, fit, x: xe, cy, end: row => xe(row) + (EQ_W + 0.42 + (mine[row]?.r ?? 0)) * h };
};
/** (it. 1240) a long division in its places: the number to divide under the line, what it is divided by before the arc, the answer over the line, each digit over the digit that it ends
 *  with, then R and what is left over. `put`: the right answer, written there (`dx`: beside it, to slide in) */
type Long = { spots: Map<Sign, Spot>; laid: Laid; S: number; /** the arc, the line, and the child's own work under the number */ marks: Record<number, Line>; put: (q: string, r: string | null, dx: number) => { lines: Drawn[]; end: number }; /** where the child's answer ends */ end: number };
const PITCH = 0.92, AFTER = 0.42, TO_R = 0.42, W_R = (r: string): number => AFTER + W1('R') + TO_R + W1(r);
export const longLaid = (r: Sum, strokes: { id: number; p: Line }[], rest: string | null, room: Room): Long => {
  const { long, work } = r.div!, was = long!, a = r.toks[0].by, b = r.toks[2].by, at = r.mine.findIndex(t => t.s === 'R'), q = at < 0 ? r.mine : r.mine.slice(0, at), own = at < 0 ? [] : r.mine.slice(at), len = (l: Sign[]): number => l.reduce((w, t, i) => w + wide(t, 1) + (i ? between(l[i - 1], t) : 0), 0);
  const low = work.length ? boxOf(strokes.filter(s => work.includes(s.id)).map(s => s.p)) : null, more = low ? Math.max(0, low.b - was.b) / Math.max(r.S, 1) : 0, before = len(b) + 0.2, W = before + 0.4 + a.length * PITCH + Math.max(rest ? W_R(rest) : 0, own.length ? AFTER + len(own) : 0.06), H = 2.42 + more;
  const h = Math.min(room.h, (room.r - room.x) / W, Math.max((room.b - room.y) / H, room.h * 0.35)), ink = boxOf(r.items.flatMap(t => t.strokes)), held = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v)), x0 = held(ink.x, room.x, room.r - W * h), y0 = held(ink.cy - 1.21 * h, room.y, Math.max(room.y, room.b - H * h));
  const corner = x0 + before * h, bar = y0 + 1.17 * h, foot = y0 + 2.42 * h, xa = corner + 0.4 * h, up = y0 + h / 2, down = y0 + 1.8 * h, col = (i: number): number => xa + (i + 0.5) * PITCH * h, spots = new Map<Sign, Spot>(), marks: Long['marks'] = {};
  rowOf(b, h, down, new Set(), x0).forEach((s, t) => spots.set(t, { ...s, row: 1 })); a.forEach((t, i) => spots.set(t, { cx: col(i), cy: down, h, row: 1 })); q.forEach((t, i) => spots.set(t, { cx: col(a.length - q.length + i), cy: up, h, row: 0 })); if (own.length) rowOf(own, h, up, new Set(), xa + (a.length * PITCH - 0.1 + AFTER) * h).forEach((s, t) => spots.set(t, { ...s, row: 0 }));
  const arc = line(`M${corner} ${bar} C${corner + 0.26 * h} ${bar + 0.36 * h} ${corner + 0.24 * h} ${bar + 0.92 * h} ${corner - 0.04 * h} ${foot}`), over: Line = [[corner, bar], [xa + a.length * PITCH * h, bar]], parts = strokes.filter(s => was.ids.includes(s.id)), to = (id: number, from: Line, l: Line): void => { const f = even(from), z = even(l), back = [...z].reverse(); marks[id] = gap(f, z) <= gap(f, back) ? z : back; };
  if (parts.length === 1) to(parts[0].id, parts[0].p, [...[...arc].reverse(), ...over]); else { const [s, t] = boxOf([parts[0].p]).h > boxOf([parts[1].p]).h ? parts : [parts[1], parts[0]]; to(s.id, s.p, arc); to(t.id, t.p, over); }
  const k = h / Math.max(r.S, 1); strokes.forEach(s => { if (work.includes(s.id)) marks[s.id] = even(s.p).map(z => [xa + (z[0] - Math.min(...a.map(t => t.b.x))) * k, foot + (z[1] - was.b) * k]); });
  return { spots, laid: { x: x0, cy: up, S: h }, S: h, marks, end: Math.max(...r.mine.map(t => { const s = spots.get(t)!; return s.cx + (wide(t, h)) / 2; }), xa), put: (n, left, dx) => {
    const lines: Drawn[] = []; let t = 100; [...n].forEach((c, i) => { const w = W1(c) * h, o = written(c, col(a.length - n.length + i) - w / 2 + dx, y0, h, false, t); lines.push(...o.lines); t = o.end; });
    if (left) { const x = xa + (a.length * PITCH - 0.1 + AFTER) * h + dx, m = written('R', x, y0, h, false, t + 120), o = written(left, x + (W1('R') + TO_R) * h, y0, h, false, m.end + 60); lines.push(...m.lines, ...o.lines); t = o.end; } return { lines, end: t };
  } };
};
/** `txt`: the right answer, `room`: the paper that is seen */
export const tidy = (r: Sum, asked: (t: Sign) => boolean, txt: string, room: Room, /** (it. 1211) an equation: its places */ own2?: { spots: Map<Sign, Spot>; laid: Laid; /** (it. 1240) lines that are not signs: a long division's */ marks?: Record<number, Line> }, all: { id: number; p: Line }[] = []): Tidy => {
  // (it. 1186) where commas go: the child's own ones in the right place; in its own right answer all of them, its digits a little apart for them
  const right = r.given !== null && r.given === r.sum, good = right && r.mine.length > 3 && r.mine.every(t => /\d/.test(t.s)) && !own2?.marks, may = new Set([...r.toks.map(k => (k.n !== undefined ? k.by : [])), ...(r.mine.length ? [runOf(r.mine, r.mine[0]), runOf(r.mine, r.mine[r.mine.length - 1])] : [])].flatMap(l => l.filter((_, i) => thousands(l.length, i)))), due = new Set([...may].filter(t => t.commas || (good && r.mine.includes(t)))), commas: Line[] = [];
  const mid = r.mine.reduce((s, t) => s + t.b.cy, 0) / Math.max(1, r.mine.length), tall = highs(r.mine), apart = good && !r.rule && r.mine.every((t, i, l) => /\d/.test(t.s) && Math.abs(t.b.cy - mid) < 0.5 * tall[0] && (!i || t.b.cx > l[i - 1].b.cx)) ? rowOf(r.mine, tall[tall.length >> 1], mid, due) : null;
  const tail = right ? { w: 0.72, gap: 0.45 } : { w: written(txt, 0, 0, 100, false, 0).w / 100, gap: r.given === null ? 0.44 : 0.55 }, line1 = own2 ?? inLine(r, due, tail, room), row = line1?.spots, own1 = uneven(highs(r.items.filter(t => /\d/.test(t.s)))) && r.items.length > 4; // (`own1`: too uneven for one size: each keeps its own)
  const neat: Tidy['neat'] = {}, fresh: Tidy['fresh'] = [], seen = { better: 0, other: 0 }, long = { better: 0, other: 0 }; let turn = 0;
  // (it. 1212) an equation's signs go in the order in which none goes over another: those that go right from the last one, those that go left from the first
  const when = new Map<Sign, number>(); if (own2) { const rows = new Map<number, Sign[]>(), way = (t: Sign): number => own2.spots.get(t)!.cx - t.b.cx; for (const t of r.items) { const s = own2.spots.get(t); if (s) { const y = s.row ?? 0; rows.set(y, [...(rows.get(y) ?? []), t]); } } let k = 0; for (const l of [...rows.values()]) { const s = [...l].sort((a, b) => a.b.cx - b.b.cx); s.filter(t => way(t) > 0).reverse().forEach((t, i) => when.set(t, (k + i) * 110)); s.filter(t => way(t) <= 0).forEach((t, i) => when.set(t, (k + i) * 110)); k += 2; } }
  // (it. 1240) the arc and the line of a long division
  if (own2?.marks) { all.forEach(s => { const to = own2.marks![s.id]; if (to) neat[s.id] = { way: 'better', at: 0, from: even(s.p), to }; }); long.better = SLIDE; }
  for (const t of r.items) {
    if (t.long) continue; if (when.has(t)) turn = when.get(t)!;
    const n = t.strokes.length, spot = row?.get(t) ?? apart?.get(t), b = spot ? { ...t.b, cx: spot.cx, cy: spot.cy, h: spot.h, w: spot.w ?? (SHAPE.test(t.s) ? 0 : spot.h * 0.62) } : t.b, S0 = spot?.h ?? (own1 && /\d/.test(t.s) ? Math.max(b.h, b.w * 0.8) : r.S), own0 = t.strokes.map(even), S = Math.max(line1 ? S0 : r.S, 1);
    // (in line: the child's own lines there, as large as they will be: what its neat form is measured against)
    const z = t.s === '.' ? 1 : spot?.w ? spot.w / Math.max(t.b.w, 1) : spot ? (SHAPE.test(t.s) ? spot.h / Math.max(t.b.h, t.b.w * 0.8, 1) : (spot.h * 0.62) / Math.max(t.b.w, /[−=]/.test(t.s) ? 1 : t.b.h, 1)) : 1, own = spot ? own0.map(l => l.map(q => [spot.cx + (q[0] - t.b.cx) * z, spot.cy + (q[1] - t.b.cy) * z])) : own0;
    const put = (ls: Line[]): Line[] => { const m = boxOf(ls), k = t.s === '/' ? b.w / m.w : t.s === '.' ? S0 / 100 : /[−=]/.test(t.s) ? Math.min(b.w, S0 * 0.75) / m.w : /[+×÷]/.test(t.s) ? Math.min(Math.max(b.w, spot ? 0 : b.h), S0 * 0.8) / m.w : Math.max(S0 * 0.85, Math.min(Math.max(b.h, b.w * 0.8), S0 * 1.15)) / m.h; return ls.map(l => l.map(q => [b.cx + (q[0] - m.cx) * k, b.cy + (q[1] - m.cy) * k])); };
    const roof = n === 1 && t.s === '1' && !lineOf(t.strokes[0]), forms = NEAT[t.s].filter(ls => ls.length === n && (t.s !== '1' || n > 1 || roof === ls[0].length > 2)).map(put);
    let best = null as { d: number; to: Line[] } | null;
    // (its strokes in either order, each drawn either way)
    for (const ls of forms) for (const o of n === 3 ? [[0, 1, 2], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0], [2, 1, 0]] : n === 2 ? [[0, 1], [1, 0]] : [[0]]) { let d = 0; const to = own.map((p, i) => { const a = even(ls[o[i]]), z = [...a].reverse(), x = gap(p, a), y = gap(p, z); d += Math.min(x, y) / p.length; return x <= y ? a : z; }); if (!best || d < best.d) best = { d: d / n, to }; }
    if (best && !asked(t)) {
      const at = turn, off = best.d / S; // (hardly anything to put right: it is done without a word)
      if (off > 0.04 || crook(t)) seen.better++; if (line1) turn += 110; else if (off > 0.04 || crook(t)) turn += 300;
      t.ids.forEach((id, i) => { neat[id] = { way: 'better', at, from: own0[i], to: best.to[i] }; }); long.better = Math.max(long.better, at + SLIDE);
    } else {
      seen.other++; const at = long.other; let w = at + 380;
      t.ids.forEach((id, i) => { neat[id] = line1 ? { way: 'other', at, from: own0[i], via: own[i], on: turn } : { way: 'other', at }; }); if (line1) { long.better = Math.max(long.better, turn + SLIDE); turn += 110; }
      for (const p of put(NEAT[t.s][t.s === '1' ? 1 : 0])) { const time = 260 + lenOf(p) * 1.6; fresh.push({ p: even(p), way: 'other', at: w, for: time, id: t.ids[0] }); w += time + 90; }
      long.other = w + 150;
    }
  }
  for (const t of r.items) if (!t.long && (due.has(t) || t.commas)) {
    const to = [...t.ids.flatMap(id => { const l = neat[id].to; return l ? [l] : []; }), ...fresh.filter(f => f.id === t.ids[0]).map(f => f.p)], b = boxOf(to), l = r.mine.includes(t) ? runOf(r.mine, t) : r.toks.find(k => k.by.includes(t))?.by ?? [], next = l[l.indexOf(t) + 1], free = own2?.marks ? 0.3 * b.h : next && !row?.has(t) && !apart?.has(t) ? next.b.x - b.r : (0.31 + ROOM) * b.h, p = comma(b.r + free / 2, b.b, Math.max(b.h, 1));
    (t.commas ?? []).forEach((c, i) => { if (due.has(t) && !i) neat[c.id] = { way: 'better', at: neat[t.ids[0]].way === 'better' ? neat[t.ids[0]].at : 0, from: even(c.p), to: p }; else { neat[c.id] = { way: 'other', at: 0 }; seen.other++; long.other = Math.max(long.other, 420); } });
    if (due.has(t) && !t.commas) commas.push(p);
  }
  const own = r.mine.length && (apart || row?.has(r.mine[0])) ? boxOf(r.mine.flatMap(t => [...t.ids.flatMap(id => { const l = neat[id].to; return l ? [l] : []; }), ...fresh.filter(f => f.id === t.ids[0]).map(f => f.p)])) : null;
  return { neat, fresh, seen, long, own, commas, laid: line1?.laid ?? null };
};
