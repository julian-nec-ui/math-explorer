// (it. 1211) Write it: an equation read from the paper. Its signs are found as a sum's are (sums.ts: `units`, `group`), with the letters among them; what may follow
// what is an equation's: a number before a letter, one = on a line. Each row is an equation of its own: the first one, and what the child makes of it
import { boxOf, lenOf, SURE, type Guess, type Line } from './reader';
import { group, lineOf, mid, most, near, over, units, withLetters, type Ink, type Said, type Sign, type Stroke, type Sum, type Tok, type Unit } from './sums';
import { decQ, q, rawText, type Eq, type Side } from './eqSolve';

export type EqRow = { signs: Sign[]; toks: Tok[]; /** its two sides, when they hold together */ eq: Eq | null; /** what is missing */ lacks: 'letter' | 'equals' | 'more' | 'close' | 'under' | 'sense' | null; l: Sign[]; e: Sign | null; r: Sign[] };
export type EqSum = Sum & { eqs: EqRow[]; /** x, or y */ letter: string; /** (it. 1214) points that belong to no number (a touch of the hand) */ stray: number[]; /** both of them: two equations, (it. 1216) one under the other */ two: boolean; /** the brace before them, if the child drew one */ brace: number | null };
const EMPTY = { rows: [], items: [], S: 0, rule: null, eq: false, column: false, state: 'empty' as const, toks: [], sum: null, given: null, mine: [], same: [], eqs: [], letter: 'x', two: false, stray: [], brace: null };

const kind = (s: string): string => (/\d/.test(s) ? 'D' : /[xy]/.test(s) ? 'V' : s === '=' ? 'E' : s === '(' ? 'P' : s === ')' ? 'C' : s === '/' ? 'F' : 'O');
type Way = { c: number; k: string; /** a parenthesis is open */ in: boolean; eq: boolean; v: boolean; n: number; last: string; l: { g: Ink[]; k: Guess[]; s: string; d: number; said?: string }[] };
// what may follow what (0 = usual, more = strange)
const step = (z: Way, s: string): number => {
  const k = kind(s);
  // (it. 1213: a fraction where a number may be; after it a letter, a parenthesis, a sign)
  if (k === 'F') return z.k === 'D' || z.k === 'V' || z.k === 'C' || z.k === 'F' ? 0.12 : 0; if (z.k === 'F') return k === 'D' ? 0.24 : k === 'C' ? (z.in ? 0 : 0.2) : k === 'P' && z.in ? 0.2 : k === 'E' ? (z.in ? 0.12 : 0) + (z.eq ? 0.16 : 0) : 0;
  // (it. 1212: a ( where something may begin, or after its number; a ) only when one is open)
  if (k === 'P') return z.in ? 0.2 : z.k === 'V' ? 0.14 : z.k === 'C' ? 0.16 : z.k === 'D' ? 0 : 0.004; if (k === 'C') return !z.in ? 0.2 : z.k === 'D' || z.k === 'V' ? 0 : 0.1;
  if (k === 'V') return z.k === 'V' ? 0.2 : z.k === 'C' ? 0.12 : 0; if (k === 'E') return (z.in ? 0.12 : 0) + (z.eq ? 0.16 : z.k === 'D' || z.k === 'V' || z.k === 'C' ? 0 : 0.1);
  if (k === 'O') return z.k === 'D' || z.k === 'V' || z.k === 'C' ? 0 : z.k === 'P' ? (s === '−' ? 0.012 : 0.09) : s === '−' ? (z.k === 'O' ? 0.07 : 0.012) : 0.09;
  return z.k === 'V' || z.k === 'C' ? 0.11 : z.last === '0' && z.n === 1 ? 0.012 : 0;
};
// `bare`: the top or the bottom of a fraction: a letter is not waited for there; 'digits': only a number may stand there
const cut = (q: Unit[], S: number, fixed: Said, bare?: 'any' | 'digits'): Sign[] => {
  const best: Way[][] = [[{ c: 0, l: [], k: '', in: false, eq: false, v: false, n: 0, last: '' }]];
  for (let i = 1; i <= q.length; i++) { const here: Record<string, Way> = {};
    for (let n = 1; n <= Math.min(3, i); n++) { const u = q.slice(i - n, i), from = best[i - n], g = u.flatMap(x => x.g); if (!from?.length || g.length > 3 || (n > 1 && u.some(x => x.fr))) continue;
      const bar = u.find(x => x.s === '−'), loose = bar && u.some(x => x !== bar && over(x.b, bar.b) > 0.4 * bar.b.w) ? 0.34 : 0.17;
      if (n > 1) { if (u.some(x => x.s && x.s !== '−')) { if (n > 2 || !(bar && u.some(x => x.dev !== undefined && x.s === 'x' && over(x.b, bar.b) > 0.6 * bar.b.w && Math.abs(x.b.cy - bar.b.cy) < 0.25 * x.b.h))) continue; } const w = boxOf(g.map(s => s.p)); if (w.w > 1.5 * S || w.h > 1.9 * S || !g.every((s, a) => g.some((t, c) => c !== a && near(s.p, t.p) < loose * S))) continue; }
      const said = fixed[g.map(s => s.id).join('.')], k0 = u[0].fr ? [{ s: '/', d: 0 }] : said ? [{ s: said, d: 0 }] : n === 2 && g.length === 3 && u.some(x => x.dev !== undefined) ? [{ s: 'x', d: 0.03 }] : group(u, S), k = bare === 'digits' && k0?.some(x => /\d/.test(x.s)) ? k0.filter(x => /\d/.test(x.s)) : k0; if (!k) continue;
      // (the roof of a 5 is no minus)
      const roof = bare && n === 1 && g[0].l?.k === 'bar' && (bare === 'digits' || q.some(x => x !== u[0] && over(x.b, u[0].b) > 0.45 * u[0].b.w)) ? 0.15 : 0;
      // (… and one across an x is a part of it)
      const across = !bare && n === 1 && g[0].l?.k === 'bar' && !u[0].fr && q.some(x => x !== u[0] && x.b.h > 0.4 * S && over(x.b, u[0].b) > 0.3 * u[0].b.w && Math.abs(x.b.cy - u[0].b.cy) < 0.25 * x.b.h) ? 0.09 : 0;
      for (const z of from) for (const x of k.slice(0, 5)) { const c = z.c + x.d + 0.035 + roof + across + (bare && x.s === '(' ? 0.1 : 0) + step(z, x.s), kk = kind(x.s), eq = z.eq || kk === 'E', v = z.v || kk === 'V' || !!u[0].fr?.up.some(t => /[xy]/.test(t.s)), inn = kk === 'P' || (z.in && kk !== 'C' && kk !== 'E'), key = kk + eq + v + inn + (kk === 'D' && x.s === '0' && z.k !== 'D' ? 0 : ''); if (!here[key] || c < here[key].c) here[key] = { c, k: kk, in: inn, eq, v, n: kk === 'D' ? (z.k === 'D' ? z.n + 1 : 1) : 0, last: x.s, l: [...z.l, { g, k, s: x.s, d: x.d, said }] }; } }
    best[i] = Object.values(here); }
  const end = (best[q.length] ?? []).map(z => ({ ...z, c: z.c + (z.k !== 'O' ? 0 : z.eq ? 0.06 : 0.02) + (z.v || bare ? 0 : 0.05) + (z.in ? (z.eq ? 0.05 : 0.02) : 0) })).sort((a, b) => a.c - b.c)[0];
  const out = (end?.l ?? []).map(({ g, k, s, d, said }) => { const o = k.filter(x => x.s !== s)[0], close = [s, ...k.filter(x => x.s !== s && x.d < d + 0.035).map(x => x.s)].slice(0, 3); return { s, near: close.length > 1 ? close : [s, ...k.filter(x => x.s !== s).map(x => x.s), s === '+' ? 'x' : '+'].slice(0, 2), alts: [s, ...k.map(x => x.s).filter(x => x !== s)], d, sure: !!said || (d < (o ? 0.115 : 0.17) && (!o || o.d - d >= SURE)), ids: g.map(x => x.id), strokes: g.map(x => x.p), b: boxOf(g.map(x => x.p)) }; });
  // (it. 1212) a 1 that could be a parenthesis, or the other way round: its pair tells. Nothing is asked when only one of the two makes sense
  const P = /[()]/, even = out.filter(t => t.s === '(').length === out.filter(t => t.s === ')').length, could = (t: Sign, s: string): boolean => (t.s === s && !even) || (!P.test(t.s) && end?.l.find(z => z.g[0].id === t.ids[0])?.k.some(x => x.s === s && x.d < Math.min(0.075, t.d + 0.035)) === true), paired = out.some(t => t.s === '(') && out.some(t => t.s === ')');
  for (const t of out) { if (t.sure || t.d >= 0.115) continue; const near = (end?.l.find(z => z.g[0].id === t.ids[0])?.k ?? []).filter(x => x.s !== t.s && x.d < t.d + SURE).map(x => x.s); if (P.test(t.s) ? paired && near.every(s => s === '1') : near.length > 0 && near.every(s => P.test(s) && !out.some(o => o !== t && could(o, s === '(' ? ')' : '(')))) t.sure = true; }
  // … and with no pair, a sign that looks more like ( than like anything else, where one can be: it is only not closed yet
  if (!out.some(t => P.test(t.s))) for (const [i, t] of out.entries()) {
    const x = end?.l[i].k.find(z => z.s === '('); if (!x || end?.l[i].said || !/\d/.test(t.s) || x.d > 0.115 || !/[\dxy−]/.test(out[i + 1]?.s ?? '') || !out.slice(i + 1).some(z => /[+−]/.test(z.s)) || /[xy]/.test(out[i - 1]?.s ?? '')) continue;
    if (t.s === '1' ? !t.sure && x.d < 0.075 && x.d + 0.012 < t.d : x.d + 0.012 < t.d) { out[i] = { ...t, s: '(', d: x.d, sure: true, near: ['(', t.s], alts: ['(', ...t.alts.filter(z => z !== '(')] }; break; }
    if (t.s !== '1' && t.d > 0.05 && x.d < t.d + 0.03) { out[i] = { ...t, sure: false, near: [t.s, '('] }; break; }
  }
  // (it. 1216) a + cannot stand before another sign, or before the =, or at the end after the =: it is not asked about there; what is left alone is sure
  if (!bare) { const past = out.findIndex(t => t.s === '='); out.forEach((t, i) => {
    if (t.sure || /[+−÷=]/.test(t.s)) return; const n = out[i + 1]?.s, no = n ? /[+−÷=)]/.test(n) : past >= 0 && i > past; if (!no) return;
    const near = t.near.filter(s => !/[+−÷]/.test(s)); if (near.length === t.near.length) return; if (near.length > 1) t.near = near; else if (t.d < 0.2) { const o = end?.l[i]?.k.find(z => z.s !== t.s && !/[+−÷]/.test(z.s)); if (!o || o.d - t.d >= SURE) t.sure = true; else t.near = [t.s, o.s]; } }); }
  // (a fraction: its top, its line, its bottom, in the row's order)
  return out.flatMap(t => { const u = t.s === '/' ? q.find(x => x.fr && x.g[0].id === t.ids[0]) : undefined; if (!u?.fr) return [t]; const fr = u.g[0].id; return [...u.fr.up.map((x): Sign => ({ ...x, fr, part: 'up' })), { ...t, sure: true, near: ['/'], alts: [], fr, part: 'bar' as const }, ...u.fr.down.map((x): Sign => ({ ...x, fr, part: 'down' }))]; });
};
// how tall the signs are, those in two parts (a ring and its leg, the two lines of a 4) taken together
const tallOf = (all: Ink[], S: number): number => {
  const l = all.filter(s => !(s.l?.k === 'bar')), of = l.map((_, i) => i), root = (i: number): number => (of[i] === i ? i : root(of[i]));
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (Math.max(l[i].b.x, l[j].b.x) < Math.min(l[i].b.r, l[j].b.r) + 0.1 * S && Math.max(l[i].b.y, l[j].b.y) < Math.min(l[i].b.b, l[j].b.b) + 0.1 * S && near(l[i].p, l[j].p) < 0.1 * S) of[root(j)] = root(i);
  return most(l.flatMap((_, i) => { if (of[i] !== i) return []; const b = boxOf(l.filter((_, j) => root(j) === i).map(s => s.p)); return b.h < 1.6 * S + 20 ? [b.h] : []; })) || S;
};
/** (it. 1213) the fractions of the page: a lying line with something right over it and right under it. The minus of a row has the other rows' signs over and under it: farther
 *  away, with neighbours of their own. `half`: nothing is under it yet */
const fractions = (all: Ink[], S: number, fixed: Said): { bar: Ink; up: Ink[]; down: Ink[]; half: boolean }[] => {
  const out: { bar: Ink; up: Ink[]; down: Ink[]; half: boolean }[] = [], used = new Set<Ink>(), flat = (s: Ink) => s.l?.k === 'bar' && !s.l.arc, solid = (s: Ink) => s.b.h > 0.3 * S || (!flat(s) && s.b.h > 0.2 * S);
  const crossed = (f: Ink): boolean => all.some(s => s !== f && s.b.y < f.b.cy - 0.14 * S && s.b.b > f.b.cy + 0.14 * S && s.b.cx > f.b.x - 0.05 * S && s.b.cx < f.b.r + 0.05 * S && near(s.p, f.p) < 0.06 * S);
  const side = (f: Ink, dir: -1 | 1): Ink[] | null => {
    const free = all.filter(s => s !== f && !used.has(s) && (dir < 0 ? s.b.cy < f.b.cy && s.b.b < f.b.cy + 0.18 * S : s.b.cy > f.b.cy && s.b.y > f.b.cy - 0.18 * S)), gap = (s: Ink) => (dir < 0 ? f.b.cy - s.b.b : s.b.y - f.b.cy), over1 = (s: Ink) => s.b.cx > f.b.x - 0.12 * S && s.b.cx < f.b.r + 0.12 * S;
    let seeds = free.filter(s => solid(s) && over1(s) && gap(s) < (f.b.w > 1.3 * S ? 0.78 : 0.52) * S); // (a long line is no minus)
    // (a 5 whose roof stands apart from it: the roof is near the line, the rest a little farther)
    if (dir > 0 && seeds.every(s => s.b.h < 0.45 * S)) { const roof = free.filter(s => !solid(s) || s.b.h < 0.45 * S).filter(s => over1(s) && gap(s) < 0.45 * S && s.b.w < 1.1 * S), b = roof.length ? Math.max(...roof.map(s => s.b.b)) : 0, rest = roof.length ? free.filter(s => solid(s) && over1(s) && s.b.y - b < 0.3 * S && s.b.b - f.b.cy < 1.75 * S) : []; if (rest.length) seeds = [...roof, ...rest]; }
    if (!seeds.length) return null;
    // (all that stands on the same line as they do, over the line or close beside)
    const g = new Set(seeds); for (let more = true; more;) { more = false; const b = boxOf([...g].map(s => s.p)); for (const s of free) if (!g.has(s) && [...g].some(z => near(z.p, s.p) < 0.1 * S) && Math.max(s.b.b, b.b) - Math.min(s.b.y, b.y) < 1.5 * S && (over1(s) || over(s.b, b) > 0)) { g.add(s); more = true; } else if (!g.has(s) && s.b.cy > b.y - 0.3 * b.h && s.b.cy < b.b + (dir > 0 ? 0.2 : 0) * b.h && (over1(s) || (solid(s) && Math.min(s.b.b, b.b) - Math.max(s.b.y, b.y) > 0.6 * s.b.h && s.b.h < 1.25 * b.h && s.b.cx > f.b.x - 0.35 * S && s.b.cx < f.b.r + 0.35 * S))) { g.add(s); more = true; } }
    return [...g];
  };
  for (const f of all.filter(s => flat(s) && s.b.w > 0.3 * S && !crossed(s) && !(fixed[String(s.id)] && fixed[String(s.id)] !== '/')).sort((a, b) => b.b.w - a.b.w)) {
    if (used.has(f)) continue; const up = side(f, -1), down = up && side(f, 1); if (!up) continue;
    const far = (g: Ink[], dir: number): number => Math.max(0, dir < 0 ? f.b.cy - Math.max(...g.map(s => s.b.b)) : Math.min(...g.map(s => s.b.y)) - f.b.cy);
    // (a neighbour beside the top that is not over the line: that is a row, and this is its next one's minus)
    const b = boxOf(up.map(s => s.p)), beside = all.some(s => s !== f && !up.includes(s) && !down?.includes(s) && solid(s) && s.b.b < f.b.cy + 0.05 * S && Math.min(s.b.b, b.b) - Math.max(s.b.y, b.y) > 0.55 * Math.min(s.b.h, b.h) && Math.max(s.b.x - b.r, b.x - s.b.r) < 0.75 * S && !all.some(h => h !== f && flat(h) && Math.abs(h.b.cy - f.b.cy) < 0.4 * S && h.b.x < s.b.cx && h.b.r > s.b.cx));
    if (beside) continue;
    if (!down) {
      // (a line with nothing under it: a fraction only when it is as long as what is over it, and no line of an = or a 1's foot)
      const twin = all.some(s => s !== f && flat(s) && Math.abs(s.b.cy - f.b.cy) < 0.6 * S && over(s.b, f.b) > 0.4 * Math.min(s.b.w, f.b.w)), lower = all.some(s => s.b.y > f.b.cy && s.b.y < f.b.cy + 1.1 * S && over(s.b, f.b) > 0); if (twin || lower || far(up, -1) > 0.4 * S || up.some(s => near(s.p, f.p) < 0.09 * S) || f.b.w < 0.8 * b.w) continue;
      out.push({ bar: f, up, down: [], half: true }); [f, ...up].forEach(s => used.add(s)); continue;
    }
    if (far(up, -1) + far(down, 1) > (f.b.w > 1.3 * S ? 1.2 : 0.85) * S) continue;
    // (the roof of a 5, under another row's signs: it is no longer than what is under it, and touches it, or is far from what is over it)
    { const d = boxOf(down.map(s => s.p)); if (f.b.w < 1.08 * d.w && (far(up, -1) > 0.28 * S || down.some(s => near(s.p, f.p) < 0.07 * S && s.b.b - f.b.cy > 0.5 * S)) && far(up, -1) > 0.12 * S) continue; }
    // (another lying line is nearer to what is over it: this one is the roof of a 5 or of a 7 under that; or it is the foot of a 1, and that line is under it)
    const low = Math.max(...up.map(s => s.b.b)), line2 = all.filter(h => h !== f && flat(h) && !used.has(h) && !crossed(h) && over(h.b, f.b) > 0.4 * Math.min(h.b.w, f.b.w));
    if (line2.some(h => !up.includes(h) && h.b.cy < f.b.cy && h.b.cy > low - 0.18 * S) || (up.some(s => near(s.p, f.p) < 0.06 * S) && line2.some(h => h.b.cy > f.b.cy + 0.06 * S && h.b.w > f.b.w && !down.some(s => s !== h && near(s.p, h.p) < 0.06 * S)))) continue;
    out.push({ bar: f, up, down, half: false }); [f, ...up, ...down].forEach(s => used.add(s));
  }
  return out;
};
// numbers and signs out of a row's signs
const toksOf = (l: Sign[]): Tok[] => { const out: Tok[] = []; l.forEach((t, i) => { const p = out[out.length - 1]; if (/[\d.]/.test(t.s) && p?.n !== undefined && /[\d.]/.test(l[i - 1].s) && t.fr === l[i - 1].fr && t.part === l[i - 1].part) { p.n += t.s; p.by.push(t); } else out.push(/[\d.]/.test(t.s) ? { n: t.s, by: [t] } : { o: t.s, by: [t] }); }); return out; };
// a number as it may be written: 12, 0.5, .5; not 012, not 1.2.3
const fine = (n: string): boolean => /^(0|[1-9]\d*)?(\.\d+)?$/.test(n) && n !== '';
const num = (n: string, sg: number): { n: number; d?: number; dec?: boolean } => { const v = decQ(n); return v.d > 1 ? { n: sg * v.n, d: v.d, dec: true } : { n: sg * v.n }; };
/** (it. 1215) ÷: a short lying line, a point over it and one under it (one of them is enough). The points may be small rings */
const divides = (body: Ink[], marks: Ink[], S: number): Unit[] => {
  const out: Unit[] = [], used = new Set<Ink>(), rings = body.filter(s => Math.max(s.b.w, s.b.h) < 0.25 * S);
  for (const f of body.filter(s => s.l?.k === 'bar' && s.b.w > 0.22 * S && s.b.w < 1.2 * S)) {
    const near1 = (dir: -1 | 1): Ink | undefined => [...marks, ...rings].filter(m => m !== f && !used.has(m) && Math.abs(m.b.cx - f.b.cx) < 0.36 * f.b.w && (m.b.cy - f.b.cy) * dir > 0.06 * S && (m.b.cy - f.b.cy) * dir < 0.5 * S).sort((a, b) => Math.abs(a.b.cy - f.b.cy) - Math.abs(b.b.cy - f.b.cy))[0], up = near1(-1), low = near1(1);
    // (a point of another row's number: then the other one is not there, and the line has a digit right over it)
    if (!up && !low) continue; if ((!up || !low) && !marks.includes((up ?? low)!)) continue;
    const g = [f, up, low].filter((s): s is Ink => !!s); g.forEach(s => used.add(s)); out.push({ s: '÷', g, b: boxOf(g.map(s => s.p)) });
  }
  return out;
};
/** (it. 1214) the points: a touch of the pen, low, between two digits, or before one */
const pointed = (rows: Sign[][], dots: Ink[], S: number): { rows: Sign[][]; stray: number[] } => {
  const stray: number[] = [], out = rows.map(l => [...l]);
  for (const d of dots) {
    let best = null as { c: number; row: Sign[]; at: number; by: Sign } | null, waits = false, next = undefined as Sign | undefined;
    for (const row of out) row.forEach((r, i) => {
      if (!/\d/.test(r.s)) return; const h = Math.max(r.b.h, r.b.w * 0.8), low = (t: Sign): boolean => d.b.cy > t.b.y + 0.62 * h && d.b.cy < t.b.b + 0.3 * h, p = row[i - 1], l = p && /\d/.test(p.s) && p.part === r.part && p.fr === r.fr ? p : null;
      // (a number that is not finished yet: 0. and nothing after it)
      if (low(r) && d.b.cx > r.b.cx && d.b.cx - r.b.r < 0.9 * h && !(row[i + 1] && row[i + 1].b.cx < d.b.cx)) { waits = true; next = row[i + 1]; }
      if (d.b.cx > r.b.cx || (p && d.b.cx < p.b.cx) || !(low(r) || (l && low(l)))) return; const c = r.b.x - d.b.cx; if (c > (l ? 1.2 : 0.6) * S || (best && best.c < c)) return; best = { c, row, at: i, by: r };
    });
    if (best) { const { row, at, by } = best as { c: number; row: Sign[]; at: number; by: Sign }; if (!by.sure && by.d < 0.115 && !by.near.slice(1).some(z => /\d/.test(z))) { by.sure = true; } /* (after a point only a digit) */ row.splice(at, 0, { s: '.', near: ['.'], alts: ['.'], d: 0, sure: true, ids: [d.id], strokes: [d.p], b: d.b, ...(by.fr !== undefined ? { fr: by.fr, part: by.part } : {}) }); } else if (!waits) stray.push(d.id);
    // (a point, and then no digit: that sign may be one after all, it is asked about)
    else if (next?.sure && !/\d/.test(next.s) && next.b.x - d.b.cx < 0.7 * S) { const digit = next.alts.find(a => /\d/.test(a)); if (digit) { next.sure = false; next.near = [digit, next.s]; } }
  }
  return { rows: out, stray };
};
/** a side: numbers, letters, + and − between them, (it. 1212) parentheses with a number before them or none; null when it does not hold together; `end`: it ends with a
 *  sign, more is to come; `shut`: its parenthesis is not closed yet */
const sideOf = (l: Tok[], /** the top of a fraction */ inside = false): { side: Side | null; end: boolean; shut?: boolean; under?: boolean } => {
  const side: Side = [], x1 = l.find(t => /[xy]/.test(t.o ?? ''))?.o ?? 'x'; let sg = 1, open = true, first = true;
  for (let i = 0; i < l.length; i++) { const t = l[i];
    // (it. 1215) what stands before a ÷, shared by a number
    if (t.o === '÷') {
      const last = side[side.length - 1], by = l[i + 1], after = l[i + 2]; if (open || !last || inside) return { side: null, end: false }; if (!by) return { side: null, end: true };
      if (by.n === undefined || !fine(by.n) || !Number(by.n) || /[xy(]/.test(after?.o ?? '') || after?.o === '÷' || last.over || (last.d && !last.dec)) return { side: null, end: false };
      const v = decQ(by.n), k = num(by.n, 1), was = q(last.n, last.d ?? 1), plain = !last.d && !k.d, whole = q(was.n * v.d, was.d * v.n);
      side[side.length - 1] = plain ? { ...last, d: v.n, over: 'div' } : { n: whole.n, d: whole.d, x: last.x, ...(last.in ? { in: last.in } : {}), over: 'div', dec: true, src: { of: q(Math.abs(was.n), was.d), by: v }, txt: `${rawText([{ ...last, n: Math.abs(last.n) }], x1)} ÷ ${by.n}` }; i++; continue;
    }
    if (t.o === '+' || t.o === '−') { if (open && !(first && t.o === '−')) return { side: null, end: false }; sg = t.o === '−' ? -1 : 1; open = true; first = false; continue; }
    // (it. 1213) a fraction: a number over a number, before a letter or parentheses too; or the letter, or a few terms, over a number
    const { fr, part } = t.by[0]; if (fr !== undefined && !inside) {
      if (!open || part !== 'up') return { side: null, end: false }; const to = l.findIndex((z, j) => j > i && z.by[0].fr !== fr), last = to < 0 ? l.length : to, part1 = l.slice(i, last), of = (k: string) => part1.filter(z => z.by[0].part === k), top = sideOf(of('up'), true), low = of('down'); if (!low.length) return { side: null, end: true, under: true };
      if (!top.side) return { side: null, end: top.end, shut: top.shut }; const d = Number(low[0].n); if (low.length !== 1 || !low[0].n || !/^[1-9]\d*$/.test(low[0].n) || top.side.some(z => z.dec && !z.x && top.side!.length === 1)) return { side: null, end: false }; const one = top.side.length === 1 ? top.side[0] : null; first = false; open = false;
      if (one && !one.in && !one.x) { const z = l[last]; if (/[xy]/.test(z?.o ?? '') && z.by[0].fr === undefined) { side.push({ n: sg * one.n, d, x: true, v: z.o }); i = last; }
        else if (z?.o === '(') { const end = l.findIndex((w, j) => j > last && w.o === ')'), m = sideOf(end < 0 ? l.slice(last + 1) : l.slice(last + 1, end)); if (end < 0) return { side: null, end: !!m.side || m.end || last + 1 >= l.length, shut: !!m.side }; if (!m.side || m.side.some(w => w.in)) return { side: null, end: false }; side.push({ n: sg * one.n, d, x: false, in: m.side }); i = end; }
        else { side.push({ n: sg * one.n, d, x: false }); i = last - 1; } }
      else { if (!one && top.side.some(z => z.in)) return { side: null, end: false }; side.push(one ? { ...one, n: sg * one.n, d, over: true } : { n: sg, d, x: false, over: true, in: top.side }); i = last - 1; }
      sg = 1; continue;
    }
    if (open && (t.o === '(' || (t.n !== undefined && l[i + 1]?.o === '('))) {
      const from = i + (t.n !== undefined ? 2 : 1), to = l.findIndex((z, j) => j >= from && z.o === ')'), m = sideOf(to < 0 ? l.slice(from) : l.slice(from, to)); if (t.n !== undefined && (!fine(t.n) || !Number(t.n))) return { side: null, end: false };
      if (to < 0) return { side: null, end: !!m.side || m.end || from >= l.length, shut: !!m.side }; if (!m.side || m.side.some(z => z.in)) return { side: null, end: false };
      side.push({ ...(t.n !== undefined ? num(t.n, sg) : { n: sg }), x: false, in: m.side }); i = to; open = false; first = false; sg = 1; continue;
    }
    if (!open) return { side: null, end: false };
    if (t.n !== undefined) { const x = /[xy]/.test(l[i + 1]?.o ?? ''); if (!fine(t.n)) return { side: null, end: false }; side.push({ ...num(t.n, sg), x, ...(x ? { v: l[i + 1].o } : {}) }); if (x) i++; } else if (/[xy]/.test(t.o ?? '')) side.push({ n: sg, x: true, v: t.o }); else return { side: null, end: false };
    open = false; first = false; sg = 1; }
  return { side: open ? null : side, end: open };
};
const rowOf = (signs: Sign[]): EqRow => {
  const at = signs.findIndex(t => t.s === '='), toks = toksOf(signs), k = toks.findIndex(t => t.o === '='), l = at < 0 ? signs : signs.slice(0, at), r = at < 0 ? [] : signs.slice(at + 1), A = sideOf(k < 0 ? toks : toks.slice(0, k)), B = k < 0 ? null : sideOf(toks.slice(k + 1)), letter = signs.some(t => /[xy]/.test(t.s));
  const lacks = !A.side && !A.end ? 'sense' : A.under || B?.under ? 'under' : A.shut || B?.shut ? 'close' : at < 0 ? (A.end ? 'more' : letter ? 'equals' : 'letter') : !A.side ? 'sense' : !r.length || (B && !B.side && B.end) ? 'more' : !B?.side ? 'sense' : !letter ? 'letter' : null;
  return { signs, toks, l, e: at < 0 ? null : signs[at], r, lacks, eq: lacks || !A.side || !B?.side ? null : { l: A.side, r: B.side } };
};
/** (it. 1216) one tall line before two rows of signs: the brace of a system. It is no sign */
const braceOf = (strokes: Stroke[]): number | null => {
  const l = strokes.map(s => ({ id: s.id, b: boxOf([s.p]) })), t = [...l].sort((a, b) => a.b.cx - b.b.cx)[0]; if (!t || l.length < 6) return null;
  const rest = l.filter(s => s !== t), h = most(rest.map(s => s.b.h)); return t.b.h > 1.7 * h && t.b.h > 2.2 * t.b.w && rest.every(s => s.b.cx > t.b.x) && rest.some(s => s.b.b < t.b.cy + 0.2 * h) && rest.some(s => s.b.y > t.b.cy - 0.2 * h) && !rest.some(s => s.b.y < t.b.y + 0.3 * t.b.h && s.b.b > t.b.b - 0.3 * t.b.h) ? t.id : null;
};
/** what is written, row by row */
export const readEq = (strokes: Stroke[], fixed: Said = {}): EqSum => {
  withLetters(true); try {
    const brace = braceOf(strokes), ink = strokes.filter(s => s.id !== brace).map((s): Ink => ({ ...s, b: boxOf([s.p]), l: s.p.length > 1 && lenOf(s.p) > 6 ? lineOf(s.p) : null })), size = Math.max(...ink.map(s => (s.l?.k === 'bar' ? s.b.w * 0.3 : s.b.h)), 1);
    // (it. 1214) the points; every other sign is larger
    const small = (s: Ink): boolean => { const f = fixed[String(s.id)]; return f ? f === '.' : s.p.length < 2 || lenOf(s.p) <= 6 || (Math.max(s.b.w, s.b.h) < 0.15 * size && lenOf(s.p) < 0.6 * size); }, marks = ink.filter(small), body = ink.filter(s => !small(s)), shares = divides(body, marks, size), gone = new Set(shares.flatMap(u => u.g)), dots = marks.filter(s => !gone.has(s)), every = body.filter(s => !gone.has(s)); if (!every.length && !shares.length) return { ...EMPTY, stray: dots.map(s => s.id) };
    // (it. 1213) the fractions first: each is one thing in its row, read by itself
    const flat = (s: Ink) => s.l?.k === 'bar', high = (l: Ink[]) => most(l.filter(s => !flat(s)).map(s => Math.max(s.b.h, s.b.w * 0.7))), frs = fractions(every, tallOf(every, high(every) || mid(every.map(s => s.b.w))), fixed), all = every.filter(s => !frs.some(f => f.bar === s || f.up.includes(s) || f.down.includes(s)));
    const S0 = most(all.filter(s => !flat(s)).map(s => Math.max(s.b.h, s.b.w * 0.7))) || high(every) * (frs.length ? 1.15 : 1) || mid(every.map(s => s.b.w)), plain = [...units(all, S0, ''), ...shares], big = (u: Unit) => !!u.fr || u.s === null || u.s === '8' || u.s === 'x', S = Math.max(most(plain.filter(big).map(u => Math.max(u.b.h, u.b.w * 0.7))) || S0, frs.length ? tallOf(frs.flatMap(f => [...f.up, ...f.down]), S0) : 0);
    const piece = (l: Ink[], bare: 'any' | 'digits'): Sign[] => { if (!l.length) return []; const h = Math.max(boxOf(l.map(s => s.p)).h, 0.8 * S, 1); return cut(units(l, h, '').sort((a, b) => a.b.cx - b.b.cx), h, fixed, bare); };
    const us: Unit[] = [...plain, ...frs.map((f): Unit => { const b = boxOf([f.bar, ...f.up, ...f.down].map(s => s.p)), y = f.bar.b.cy - S / 2; return { s: '/', g: [f.bar], b: { ...b, y, b: y + S, h: S, cy: f.bar.b.cy }, fr: { up: piece(f.up, 'any'), down: piece(f.down, 'digits') } }; })], tall = us.filter(big);
    // the rows, by the tall signs; the small ones (+ − =) go to the nearest
    const rows: { y: number; b: number; l: Unit[] }[] = [];
    [...tall].sort((a, b) => b.b.h - a.b.h).forEach(u => { const c = rows.map(r => ({ r, o: (Math.min(r.b, u.b.b) - Math.max(r.y, u.b.y)) / Math.min(Math.max(u.b.h, 1), r.b - r.y) })).filter(x => x.o > 0.35).sort((a, b) => b.o - a.o)[0]; if (c) { const { r } = c; r.l.push(u); const h = r.l.filter(v => v.b.h > 0.6 * S); if (h.length) { r.y = mid(h.map(v => v.b.y)); r.b = mid(h.map(v => v.b.b)); } } else rows.push({ y: u.b.y, b: u.b.b, l: [u] }); });
    // (signs written in two parts, a ring and its leg, make no two rows: together they are hardly taller than one)
    rows.sort((x, y) => x.y - y.y); for (let i = rows.length - 1; i > 0; i--) { const a = rows[i - 1], c = rows[i]; if (Math.max(a.b, c.b) - Math.min(a.y, c.y) < 1.4 * S) { a.l.push(...c.l); a.b = Math.max(a.b, c.b); a.y = Math.min(a.y, c.y); rows.splice(i, 1); } }
    // (a small piece that touches a sign of another row belongs there: the stem of a 4, the tail of a y)
    for (let i = rows.length - 1; i >= 0; i--) { const r = rows[i]; if (rows.length < 2 || r.l.length > 1 || r.l[0].s) continue; const o = rows.find(o => o !== r && o.l.some(v => v.g.some(s => near(s.p, r.l[0].g[0].p) < 0.14 * S) && Math.max(v.b.b, r.l[0].b.b) - Math.min(v.b.y, r.l[0].b.y) < 1.7 * S)); if (o) { o.l.push(r.l[0]); rows.splice(i, 1); } }
    us.filter(u => !tall.includes(u)).forEach(u => { const c = rows.map(r => ({ r, d: u.b.cy < r.y ? r.y - u.b.cy : u.b.cy > r.b ? u.b.cy - r.b : Math.abs(u.b.cy - (r.y + r.b) / 2) * 0.01 })).sort((a, b) => a.d - b.d)[0]; if (c && (c.d < 0.5 * S || rows.length === 1)) c.r.l.push(u); else rows.push({ y: u.b.cy - S / 2, b: u.b.cy + S / 2, l: [u] }); });
    rows.sort((a, b) => a.y - b.y);
    const read = (l: Unit[]) => cut([...l].sort((a, b) => a.b.cx - b.b.cx), S, fixed), read1: Sign[][] = [];
    // an equation that goes on in the next row (after a sign, or before its =) is one
    for (const r of rows) { const t = read(r.l), p = read1[read1.length - 1]; if (!t.length) continue; const has = (l: Sign[]) => l.some(s => s.s === '='); if (p && !(has(p) && has(t)) && (/[+−=]/.test(p[p.length - 1].s) || (/[+=]/.test(t[0].s)))) p.push(...t); else read1.push(t); }
    const { rows: lines, stray } = pointed(read1, dots, S);
    const eqs = lines.map(rowOf), items = lines.flat(), letters = new Set(items.filter(t => /[xy]/.test(t.s)).map(t => t.s)), letter = letters.has('y') && !letters.has('x') ? 'y' : 'x', two = letters.size > 1;
    // what is missing: in the last row; a row that makes no sense, wherever it is
    const last = eqs[eqs.length - 1], bad = eqs.find(e => e.lacks === 'sense') ?? eqs.slice(0, -1).find(e => e.lacks), lacks = bad ? 'sense' : last.lacks, eq = !!last.e;
    // (a + at the very end, after the =: it may be a 4)
    { const t = last.r[last.r.length - 1]; if (t && t.s === '+' && !fixed[t.ids.join('.')]) t.sure = false; }
    // (it does not hold together: the least sure sign of it is asked about, never guessed)
    if (bad) { const t = [...bad.signs].filter(t => !fixed[t.ids.join('.')]).sort((a, b) => (b.d - (b.sure ? 1 : 0)) - (a.d - (a.sure ? 1 : 0)))[0]; if (t && t.d > 0.03) t.sure = false; }
    return { rows: lines, items, S, rule: null, eq, column: false, state: lacks === 'sense' ? 'odd' : lacks === 'letter' ? 'letter' : lacks === 'more' ? 'more' : lacks === 'close' ? 'close' : lacks === 'under' ? 'under' : two && eqs.length < 2 && eq ? 'second' : 'ok', toks: eqs.flatMap(e => e.toks), sum: null, given: eqs.length > (two ? 2 : 1) ? BigInt(0) : null, mine: [], same: [], eqs, letter, two, stray, brace };
  } finally { withLetters(false); }
};
/** one sign alone, on a clean page */
export const readOne = (ink: Line[]): { s: string; near: string[]; sure: boolean } => {
  const r = readEq(ink.map((p, i) => ({ id: -1 - i, p }))), t = r.items.length === 1 ? r.items[0] : null; return t ? { s: t.s, near: t.near, sure: t.sure } : { s: 'x', near: ['x', '+'], sure: false };
};
