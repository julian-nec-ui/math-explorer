// (it. 1172) Write it: how each sign looks when it is written neatly. The answer is written with these; a sign too crooked is pulled a little
// towards its neat form, one the board had to ask about, or made in another way, is written anew: the child sees how it is done
import { boxOf, cloud, far, lenOf, line, type Line } from './reader';
import { lineOf, meet, type Sign, type Sum } from './sums';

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
  '+': ['M40 0 L40 80|M0 40 L80 40'], '×': ['M0 0 L70 76|M70 0 L0 76'], '−': ['M0 0 L100 0'], '=': ['M0 0 L90 0|M0 38 L90 38'],
};
const NEAT: Record<string, Line[][]> = Object.fromEntries(Object.entries(FORMS).map(([s, l]) => [s, l.map(d => d.split('|').map(line))]));

/** a sign as an SVG path, in a box of 100 (a card's; a 1 with its roof, so it is never taken for a line) */
export const glyph = (s: string): string => {
  const l = NEAT[s][s === '1' ? 1 : 0], b = boxOf(l), k = 100 / Math.max(b.h, b.w * 1.05);
  return l.map(p => 'M' + p.map(q => `${((q[0] - b.cx) * k + 50).toFixed(1)} ${((q[1] - b.cy) * k + 50).toFixed(1)}`).join('L')).join('');
};

export type Drawn = { p: Line; at: number; for: number };
/** the answer, written as a hand would: from `x` on, or ending there (`right`), `S` high, from the moment `t0` (ms) */
export const written = (txt: string, x: number, y: number, S: number, right: boolean, t0: number): { lines: Drawn[]; end: number; w: number } => {
  const k = S / 100; let w = 0, t = t0;
  const signs = [...txt].map(c => { const ls = NEAT[c][0], b = boxOf(ls), o = { ls, b, x: w }; w += b.w * k + S * 0.26; return o; });
  w -= S * 0.26;
  const x0 = right ? x - w : x, lines: Drawn[] = [];
  for (const o of signs) for (const l of o.ls) {
    const time = 170 + lenOf(l) * 1.1, low = o.b.h < 60 ? S / 2 - (o.b.h * k) / 2 : 0;
    lines.push({ p: cloud([l], 60).map(q => [x0 + o.x + (q[0] - o.b.x) * k, y + low + (q[1] - o.b.y) * k]), at: t, for: time });
    t += time + 70;
  }
  return { lines, end: t, w };
};

export const even = (l: Line): Line => cloud([l], 40);
const gap = (a: Line, b: Line): number => a.reduce((s, q, i) => s + Math.hypot(q[0] - b[i][0], q[1] - b[i][1]), 0);
/** is a sign crooked? (so much that it is told) */
const crook = (t: Sign): boolean => {
  const l = t.strokes.map(lineOf);
  if (t.s === '−') return l[0] && Math.abs(l[0].t) < 11 ? false : true;
  if (t.s === '=') { const [a, b] = l; return l.length === 2 && a && b && !a.arc && !b.arc && Math.abs(a.t) < 11 && Math.abs(b.t) < 11 && Math.abs(a.t - b.t) < 11 && Math.max(a.L, b.L) < 1.5 * Math.min(a.L, b.L) ? false : true; }
  if (t.s === '×') { const [a, b] = l; if (l.length !== 2 || !a || !b) return true; const at = meet(a, b); return [a, b].every(z => Math.abs(z.t) > 30 && Math.abs(z.t) < 64) && at && at.every(u => u > 0.24 && u < 0.76) ? false : true; }
  if (t.s === '+') { const [a, b] = l; if (l.length !== 2 || !a || !b) return true; const at = meet(a, b); return [a, b].every(z => Math.abs(z.t) < 14 || Math.abs(z.t) > 76) && at && at.every(u => u > 0.24 && u < 0.76) ? false : true; }
  return far(t.s, t.strokes) > 0.095;
};
/** (it. 1175, Julian: "every digit and every sign put right, as it should be made") each sign goes all the way to its neat form, at its turn, one after
 *  the other. `better`: the child's own lines slide into it; `other`: a shape that is not the one, or one the board had to ask about: it goes, and is written anew */
export type Way = 'better' | 'other';
export type Tidy = { /** a stroke's way to its neat form (without `to`: it goes, `fresh` comes) */ neat: Record<number, { way: Way; at: number; from?: Line; to?: Line }>; fresh: { p: Line; way: Way; at: number; for: number; id: number }[]; /** how many signs are seen to change: said */ seen: Record<Way, number>; /** how long each way takes */ long: Record<Way, number> };
export const SLIDE = 800;
export const tidy = (r: Sum, asked: (t: Sign) => boolean): Tidy => {
  const neat: Tidy['neat'] = {}, fresh: Tidy['fresh'] = [], seen = { better: 0, other: 0 }, long = { better: 0, other: 0 }; let turn = 0;
  for (const t of r.items) {
    const n = t.strokes.length, b = t.b, own = t.strokes.map(even), S = Math.max(r.S, 1);
    const put = (ls: Line[]): Line[] => { const m = boxOf(ls), k = /[−=]/.test(t.s) ? Math.min(b.w, r.S * 0.75) / m.w : /[+×]/.test(t.s) ? Math.min(Math.max(b.w, b.h), r.S * 0.8) / m.w : Math.max(r.S * 0.85, Math.min(Math.max(b.h, b.w * 0.8), r.S * 1.15)) / m.h; return ls.map(l => l.map(q => [b.cx + (q[0] - m.cx) * k, b.cy + (q[1] - m.cy) * k])); };
    const roof = n === 1 && t.s === '1' && !lineOf(t.strokes[0]), forms = NEAT[t.s].filter(ls => ls.length === n && (t.s !== '1' || n > 1 || roof === ls[0].length > 2)).map(put);
    let best = null as { d: number; to: Line[] } | null;
    // (its strokes in either order, each drawn either way)
    for (const ls of forms) for (const o of n === 2 ? [[0, 1], [1, 0]] : [[0]]) { let d = 0; const to = own.map((p, i) => { const a = even(ls[o[i]]), z = [...a].reverse(), x = gap(p, a), y = gap(p, z); d += Math.min(x, y) / p.length; return x <= y ? a : z; }); if (!best || d < best.d) best = { d: d / n, to }; }
    if (best && !asked(t)) {
      const at = turn, off = best.d / S; // (hardly anything to put right: it is done without a word)
      if (off > 0.04 || crook(t)) { seen.better++; turn += 300; }
      t.ids.forEach((id, i) => { neat[id] = { way: 'better', at, from: own[i], to: best.to[i] }; }); long.better = Math.max(long.better, at + SLIDE);
    } else {
      seen.other++; const at = long.other; let w = at + 380;
      t.ids.forEach(id => { neat[id] = { way: 'other', at }; });
      for (const p of put(NEAT[t.s][t.s === '1' ? 1 : 0])) { const time = 260 + lenOf(p) * 1.6; fresh.push({ p: even(p), way: 'other', at: w, for: time, id: t.ids[0] }); w += time + 90; }
      long.other = w + 150;
    }
  }
  return { neat, fresh, seen, long };
};
