// (it. 1211) Write it, an equation of the first degree in one letter: 2x + 3 = 11, 5x + 2 = 3x + 10, 12 = x + 4. What a side makes, and how it is solved, a line at a time,
// as the boards do it (eqBoard.tsx): the same on both sides, the last thing done undone first
/** a number and a sign before it, or so many letters. (it. 1213) `d`: it is a fraction, over this number; `over`: the letter, or the parentheses, stand on its line too
 *  (x over 3, not one third x) */
export type Term = { n: number; x: boolean; d?: number; over?: Over; /** (it. 1216) which letter, where there are two */ v?: string; /** (it. 1215) as the child wrote it, with ÷ and decimals: what stands before it, and the number after */ txt?: string; src?: { of: Q; by: Q }; /** (it. 1214) written as a decimal: 0.5 is 1 over 2 here too, nothing is rounded */ dec?: boolean; /** (it. 1212) so many times what is in the parentheses */ in?: Term[] };
/** how it stands: on the fraction's line, or (it. 1215) before a ÷ */
export type Over = boolean | 'div';
export type Side = Term[];
export type Eq = { l: Side; r: Side };
export type Q = { n: number; d: number };
/** ax + b */
export type Lin = { a: Q; b: Q };
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a)), lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
export const q = (n: number, d: number): Q => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return { n: (s * n) / g, d: (s * d) / g }; };
export const add = (a: Q, b: Q): Q => q(a.n * b.d + b.n * a.d, a.d * b.d), mul = (a: Q, b: Q): Q => q(a.n * b.n, a.d * b.d), minus = (a: Q): Q => ({ n: -a.n, d: a.d }), of = (t: Term): Q => q(t.n, t.d ?? 1);
export const term = (v: Q, x: boolean, over: Over = false, dec = false): Term => (v.d === 1 ? { n: v.n, x } : dec && decText(v) ? { n: v.n, d: v.d, x, dec } : { n: v.n, d: v.d, x, over });
/** (it. 1214) 1 over 2 = 0.5; null when it never ends (1 over 3), or is longer than 4 places */
export const decText = (v: Q): string | null => { for (let p = 0, t = 1; p < 5; p++, t *= 10) if ((Math.abs(v.n) * t) % v.d === 0) return ((Math.abs(v.n) * t) / v.d / t).toFixed(p); return null; };
/** a decimal as it was written: 0.5, .5, 2.25 */
export const decQ = (t: string): Q => { const p = t.split('.')[1]?.length ?? 0; return q(Math.round(Number(t) * 10 ** p), 10 ** p); };
/** … said digit by digit after its point: 2 point 2 5 */
export const decWords = (t: string): string[] => { const [a, b] = t.split('.'); return b === undefined ? [t] : [...(a ? [a] : []), 'point', ...b]; };
/** without parentheses: 3(x + 2) = 3x + 6 */
export const open = (s: Side, dec = false): Side => s.flatMap(t => (t.in ? open(t.in, dec).map(u => ({ ...term(mul(of(u), of(t)), u.x, false, dec), ...(u.v ? { v: u.v } : {}) })) : [t]));
export const lin = (s: Side): Lin => { const o = open(s), all = (x: boolean): Q => o.filter(t => t.x === x).reduce((v, t) => add(v, of(t)), q(0, 1)); return { a: all(true), b: all(false) }; };
export type Answer = Q | 'none' | 'all';
export const answerOf = (e: Eq): Answer => { const l = lin(e.l), r = lin(e.r), a = add(l.a, minus(r.a)), b = add(r.b, minus(l.b)); return a.n ? mul(b, q(a.d, a.n)) : b.n ? 'none' : 'all'; };
export const same = (a: Answer, b: Answer): boolean => (typeof a === 'string' || typeof b === 'string' ? a === b : a.n === b.n && a.d === b.d);
/** it says what x is: x = 4, 4 = x */
export const isDone = (e: Eq): boolean => { const [l, r] = [e.l, e.r].map(s => (s.length === 1 && !s[0].in ? s[0] : null)), one = (t: Term): boolean => t.x && t.n === 1 && !t.d; return !!l && !!r && ((one(l) && !r.x) || (one(r) && !l.x)); };

// ——— how a line is written: a fraction is {1|2}, always with its line lying (neat.ts, WriteParts.tsx draw it, `said` says it) ———
const num = (n: number): string => (n < 0 ? `−${-n}` : `${n}`);
export const qText = (v: Q, dec = false): string => (v.d === 1 ? num(v.n) : dec && decText(v) ? `${v.n < 0 ? '−' : ''}${decText(v)}` : `${v.n < 0 ? '−' : ''}{${Math.abs(v.n)}|${v.d}}`);
const body = (t: Term, x: string): string => {
  const m = Math.abs(t.n), k = t.in ? `(${rawText(t.in, x)})` : t.x ? t.v ?? x : '';
  if (t.txt) return t.txt; if (t.d && t.over === 'div') return `${m === 1 && k ? '' : m}${k} ÷ ${t.d}`;
  if (t.d && t.dec) return `${decText({ n: m, d: t.d })}${k}`;
  if (!t.d) return `${m === 1 && k ? '' : m}${k}`; if (t.over) return `{${m === 1 ? (t.in ? rawText(t.in, x) : k) : `${m}${k}`}|${t.d}}`; return `{${m}|${t.d}}${k}`;
};
/** every number as it stands, nothing put together */
export const rawText = (s: Side, x: string): string => s.map((t, i) => (i ? ` ${t.n < 0 ? '−' : '+'} ${body(t, x)}` : `${t.n < 0 ? '−' : ''}${body(t, x)}`)).join('');
/** a side put together: 2x + 3; `over`: its letter stands on the fraction's line */
export const sideText = ({ a, b }: Lin, x: string, over: Over = false, dec = false, /** the letter as it stood, when it is still as many */ keep?: Term): string => rawText([...(a.n ? [keep && same(of(keep), a) ? keep : term(a, true, over, dec)] : []), ...(b.n || !a.n ? [term(b, false, false, dec)] : [])], x);
const PARTS = ['', '', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** a fraction in words, the words of its top, and those of its line and its bottom: one half, 3 fourths, x over 3, x plus 2, all over 3 */
export const fracWords = (top: string, d: number): { top: string; low: string } => (/^\d+$/.test(top) ? (d >= 2 && d <= 10 ? { top: top === '1' ? 'one' : top, low: top === '1' ? PARTS[d] : d === 2 ? 'halves' : `${PARTS[d]}s` } : { top, low: `over ${d}` }) : /[+−]/.test(top) ? { top: `${top},`, low: `all over ${d},` } : { top, low: `over ${d}` });
/** … and as it is said */
export const said = (t: string): string => t.replace(/\d*\.\d+/g, z => decWords(z).join(' ')).replace(/\{([^{}|]*)\|(\d+)\}(?=([xy(])?)/g, (_, a: string, d: string, k?: string) => { const w = fracWords(a, +d); return `${w.top} ${w.low}${k ? ' ' : ''}`; }).replace(/(\d|\w )\(/g, (_, k: string) => `${k.trim()} times the quantity `).replace(/\(/g, 'the quantity ').replace(/\)/g, ',').replace(/−\s*/g, 'minus ').replace(/\+/g, 'plus').replace(/=/g, 'equals').replace(/÷/g, 'divided by').replace(/,,/g, ',').trim();
export const sayQ = (v: Q, dec = false): string => said(qText(v, dec));
/** (it. 1214) decimals, and no fraction: what comes of them is written as a decimal too, the way the child writes */
export const inDecimals = (l: (Eq | null)[]): boolean => { const all = (s: Side): Term[] => s.flatMap(t => [t, ...all(t.in ?? [])]), t = l.flatMap(e => (e ? all([...e.l, ...e.r]) : [])); return t.some(z => z.dec) && !t.some(z => z.d && !z.dec && z.over !== 'div'); };
export const tens = (d: number): number => { let t = 10; while (t % d) t *= 10; return t; };
export type Step = { /** the line that is written */ line: string; /** said before it: what is done */ say: string; /** what it is about, in the line before: so many letters, a number alone, or the number before a letter */ /** (it. 1216) the lines that it is about: the child's, then the board's */ rows?: number[]; /** (it. 1216) here the other letter begins: on a wide paper, beside the first */ next?: boolean; hit: { n: number; d?: number; of: 'x' | 'n' | 'k' | /** the parentheses, and the numbers before them */ 'p' | /** (it. 1213) the fractions' lines, and what is under them */ 'd' } | null };
/** the lines after the equation, until x stands alone */
export function solve(e: Eq, x: string, dec = inDecimals([e])): Step[] {
  const out: Step[] = [], line = (): string => `${rawText(e.l, x)} = ${rawText(e.r, x)}`, D: Step['hit'] = { n: 0, of: 'd' }; let over: Over = [...e.l, ...e.r].find(t => t.x && t.over)?.over ?? false;
  // (it. 1214) decimals and fractions together: fractions, all of them
  if (!dec) { const plain = (s: Side): Side => s.map(t => ({ n: t.n, x: t.x, ...(t.d ? { d: t.d, ...(t.over ? { over: t.over } : {}) } : {}), ...(t.txt ? { txt: t.txt, src: t.src } : {}), ...(t.in ? { in: plain(t.in) } : {}) })), any = (s: Side): boolean => s.some(t => t.dec || (t.in && any(t.in))); if (any([...e.l, ...e.r])) { e = { l: plain(e.l), r: plain(e.r) }; if (!isDone(e)) out.push({ line: line(), say: 'Let’s write every number as a fraction.', hit: { n: 0, of: 'd' } }); } }
  // (it. 1215) numbers alone round a ÷: how much they make, first
  { const nums = [...e.l, ...e.r].filter(t => t.over === 'div' && !t.x && !t.in); if (nums.length) { const calc = (s: Side): Side => s.map(t => (nums.includes(t) ? term(of(t), false, false, dec) : t)); const one = nums[0], v = of(one); e = { l: calc(e.l), r: calc(e.r) }; out.push({ line: line(), say: nums.length > 1 ? 'First we divide the numbers.' : `${said(rawText([{ ...one, n: Math.abs(one.n) }], x)).replace(/^[a-z]/, c => c.toUpperCase())} is ${sayQ({ n: Math.abs(v.n), d: v.d }, dec)}.`, hit: D }); } }
  // (it. 1212) the parentheses: shared first, when they stand alone and the other side can be shared (as the bags on the balance); opened otherwise
  // (it. 1213) the fractions: both sides times the number under the line; where there are more of them, or beside other things, every part times one number, and no fraction is left
  for (let n = 0; n < 6; n++) {
    const all = [...e.l, ...e.r], groups = all.filter(t => t.in), fr = all.some(t => t.d && (!dec || t.over === 'div')), [g, o] = e.l.length === 1 && e.l[0].in ? [e.l[0], e.r] : e.r.length === 1 && e.r[0].in ? [e.r[0], e.l] : [null, null], alone = !!g && !!o && o.length === 1 && !o[0].in && !o[0].x, k = g?.n ?? 1;
    const both = (mine: Side, other: Side): void => { e = g === e.l[0] ? { l: mine, r: other } : { l: other, r: mine }; };
    if (alone && g?.src) { const { of: was, by } = g.src; both(was.n === 1 && was.d === 1 && g.n > 0 ? g.in! : [{ ...term(q(Math.sign(g.n) * was.n, was.d), false, false, true), in: g.in }], [term(mul(of(o[0]), by), false, false, dec)]); out.push({ line: line(), say: `Multiply both sides by ${sayQ(by, dec)}.`, hit: D }); continue; }
    if (alone && g?.d && dec && g.over !== 'div') { const m = tens(g.d), v = mul(of(o[0]), q(m, 1)); both([{ n: (k * m) / g.d, x: false, in: g.in }], [term(v, false, false, true)]); out.push({ line: line(), say: `Multiply both sides by ${m}.`, hit: D }); continue; }
    if (alone && g?.d) { const m = k === -1 ? -g.d : g.d, v = mul(of(o[0]), q(m, 1)); both(Math.abs(k) === 1 ? g.in! : [{ n: k, x: false, in: g.in }], [term(v, false, false, dec)]); out.push({ line: line(), say: `Multiply both sides by ${num(m)}.`, hit: D }); continue; }
    if (alone && g && !o[0].d && Math.abs(k) > 1 && o[0].n % k === 0) { both(g.in!, [{ n: o[0].n / k, x: false }]); out.push({ line: line(), say: `Divide both sides by ${num(k)}.`, hit: { n: Math.abs(k), of: 'k' } }); continue; }
    if (fr) {
      const xs = all.filter(t => t.x), home = e.l.some(t => t.x) ? e.l : e.r, away = home === e.l ? e.r : e.l, own = home.filter(t => !t.x), c = xs[0] ? of(xs[0]) : null;
      // (one letter only: what was done last is undone first; it goes without multiplying everything)
      if (!groups.length && c && xs.length === 1 && home.length < 3 && away.length === 1 && (!own.length || dec || Math.abs(c.n / c.d) === 1 || (!own[0].d && !away[0].d))) break;
      const m = all.reduce((v, t) => lcm(v, t.d ?? 1), 1), up = (s: Side): Side => s.map(t => { const v = mul(of(t), q(m, 1)); return { n: v.n, x: t.x, ...(t.in ? { in: t.in } : {}) }; });
      e = { l: up(e.l), r: up(e.r) }; over = false; out.push({ line: line(), say: all.length > 2 ? `Multiply every part by ${m}. ${all.some(t => t.d && t.over !== 'div') ? 'No fraction is left.' : 'Nothing is left to divide.'}` : `Multiply both sides by ${m}.`, hit: D }); continue;
    }
    if (!groups.length) break;
    const g0 = groups[0], one = groups.length === 1 ? (g0.d ? NaN : g0.n) : 0; e = { l: open(e.l, dec), r: open(e.r, dec) };
    out.push({ line: line(), say: Number.isNaN(one) ? `Open the parentheses. ${g0.n < 0 ? `Minus ${sayQ({ n: -g0.n, d: g0.d! }, dec)}` : `The ${sayQ({ n: g0.n, d: g0.d! }, dec)}`} multiplies everything inside.` : one === 1 ? 'Open the parentheses. Nothing changes inside.' : one === -1 ? 'Open the parentheses. The minus changes every sign inside.' : one ? `Open the parentheses. ${one < 0 ? `Minus ${-one}` : `The ${one}`} multiplies everything inside.` : 'Open the parentheses. The number before them multiplies everything inside.', hit: { n: 0, of: 'p' } });
  }
  const xs = [...e.l, ...e.r].filter(t => t.x), keep = xs.length === 1 && xs[0].d && (!xs[0].dec || xs[0].txt) ? xs[0] : undefined;
  let L = lin(e.l), R = lin(e.r); const zero = q(0, 1), put = (say: string, hit: Step['hit'] = null): void => { out.push({ line: `${sideText(L, x, over, dec, keep)} = ${sideText(R, x, over, dec, keep)}`, say, hit }); };
  if (isDone(e) && out.length && (e.l[0].x || !e.r[0].x)) return out;
  if ([e.l, e.r].some(s => s.filter(t => t.x).length > 1 || s.filter(t => !t.x).length > 1)) put('Let’s put together what is alike.');
  // (the letters all on the left; where there are more of them, so that there is no minus before them)
  if (R.a.n && R.a.n / R.a.d > L.a.n / L.a.d) { [L, R] = [R, L]; put('Let’s turn it around.'); }
  if (R.a.n) { const k = R.a, m = { n: Math.abs(k.n), d: k.d }, t = said(sideText({ a: m, b: zero }, x, false, dec)); L = { a: add(L.a, minus(k)), b: L.b }; R = { a: zero, b: R.b }; put(k.n > 0 ? `Take ${t} from both sides.` : `Add ${t} to both sides.`, { n: m.n, ...(m.d > 1 ? { d: m.d } : {}), of: 'x' }); if (!L.a.n) return out; }
  if (!L.a.n) return out;
  if (L.b.n) {
    const k = L.b, m = { n: Math.abs(k.n), d: k.d }, was = R.b, does = k.n > 0 ? `Take ${sayQ(m, dec)} from both sides.` : `Add ${sayQ(m, dec)} to both sides.`, hit: Step['hit'] = { n: m.n, ...(m.d > 1 ? { d: m.d } : {}), of: 'n' }; L = { a: L.a, b: zero }; R = { a: zero, b: add(was, minus(k)) };
    // (it. 1213) with fractions: first as it stands, then both in the same parts
    if (!dec && (m.d > 1 || was.d > 1) && was.n) {
      const d = lcm(m.d, was.d), a = (was.n * d) / was.d, b = (m.n * d) / m.d, c = k.n > 0 ? a - b : a + b, w = (n: number): string => said(`${n < 0 ? '−' : ''}{${Math.abs(n)}|${d}}`), first = `${w(a)} ${k.n > 0 ? 'minus' : 'plus'} ${w(b)}`; out.push({ line: `${sideText(L, x, over, false, keep)} = ${rawText([term(was, false), term(k.n > 0 ? minus(m) : m, false)], x)}`, say: does, hit });
      put(`${first.charAt(0).toUpperCase()}${first.slice(1)}${c && gcd(c, d) > 1 ? ` is ${w(c)}` : ''}.`);
    } else put(does, hit);
  }
  if (keep?.src) { const { of: was, by } = keep.src; L = { a: q(Math.sign(keep.n) * was.n, was.d), b: zero }; R = { a: zero, b: mul(R.b, by) }; put(`Multiply both sides by ${sayQ(by, dec)}.`, D); }
  // (it. 1214) a decimal before the letter: ten times (a hundred times) both sides, and it is a whole number
  if (dec && L.a.d > 1 && (!keep || keep.src)) { const k = tens(L.a.d); L = { a: mul(L.a, q(k, 1)), b: zero }; R = { a: zero, b: mul(R.b, q(k, 1)) }; put(`Multiply both sides by ${k}.${R.b.d === 1 ? ' No decimals are left.' : ''}`, D); }
  if (L.a.d > 1) { const [n, d] = keep && !keep.src ? [keep.n, keep.d!] : [L.a.n, L.a.d], k = Math.abs(n) === 1 ? n * d : d; L = { a: mul(L.a, q(k, 1)), b: zero }; R = { a: zero, b: mul(R.b, q(k, 1)) }; put(`Multiply both sides by ${num(k)}.`, D); }
  if (L.a.n !== 1) { const k = L.a.n, v = mul(R.b, q(1, k)); out.push({ line: `${x} = ${qText(v, dec)}`, say: k === -1 ? 'Change the sign on both sides.' : `Divide both sides by ${num(k)}.${dec && v.d > 1 && !decText(v) ? ' As a decimal it never ends, so we write a fraction.' : ''}`, hit: { n: Math.abs(k), of: 'k' } }); }
  return out;
}
/** what both sides make with that number */
export const makes = (s: Side, v: Q): Q => { const { a, b } = lin(s); return add(mul(a, v), b); };
