// (it. 1211) Write it, an equation of the first degree in one letter: 2x + 3 = 11, 5x + 2 = 3x + 10, 12 = x + 4. What a side makes, and how it is solved, a line at a time,
// as the boards do it (eqBoard.tsx): the same on both sides, the last thing done undone first
/** a number and a sign before it, or so many letters */
export type Term = { n: number; x: boolean };
export type Side = Term[];
export type Eq = { l: Side; r: Side };
export type Q = { n: number; d: number };
/** ax + b */
export type Lin = { a: number; b: number };
export const lin = (s: Side): Lin => ({ a: s.filter(t => t.x).reduce((v, t) => v + t.n, 0), b: s.filter(t => !t.x).reduce((v, t) => v + t.n, 0) });
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const q = (n: number, d: number): Q => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return { n: (s * n) / g, d: (s * d) / g }; };
export type Answer = Q | 'none' | 'all';
export const answerOf = (e: Eq): Answer => { const l = lin(e.l), r = lin(e.r), a = l.a - r.a, b = r.b - l.b; return a ? q(b, a) : b ? 'none' : 'all'; };
export const same = (a: Answer, b: Answer): boolean => (typeof a === 'string' || typeof b === 'string' ? a === b : a.n === b.n && a.d === b.d);
/** it says what x is: x = 4, 4 = x */
export const isDone = (e: Eq): boolean => { const [l, r] = [e.l, e.r].map(s => (s.length === 1 ? s[0] : null)); return !!l && !!r && ((l.x && l.n === 1 && !r.x) || (r.x && r.n === 1 && !l.x)); };

const num = (n: number): string => (n < 0 ? `−${-n}` : `${n}`);
export const qText = (v: Q): string => (v.d === 1 ? num(v.n) : `${num(v.n)}/${v.d}`);
/** a side as it is written: 2x + 3 */
export const sideText = ({ a, b }: Lin, x: string): string => { const t = a ? (a === 1 ? x : a === -1 ? `−${x}` : `${num(a)}${x}`) : ''; return !t ? num(b) : b ? `${t} ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : t; };
/** … and as it is said */
export const said = (t: string): string => t.replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/−\s*/g, 'minus ').replace(/\+/g, 'plus').replace(/=/g, 'equals');
export type Step = { /** the line that is written */ line: string; /** said before it: what is done */ say: string; /** what it is about, in the line before: so many letters, a number alone, or the number before a letter */ hit: { n: number; of: 'x' | 'n' | 'k' } | null };
/** the lines after the equation, until x stands alone */
export function solve(e: Eq, x: string): Step[] {
  let L = lin(e.l), R = lin(e.r); const out: Step[] = [], put = (say: string, hit: Step['hit'] = null): void => { out.push({ line: `${sideText(L, x)} = ${sideText(R, x)}`, say, hit }); };
  if ([e.l, e.r].some(s => s.filter(t => t.x).length > 1 || s.filter(t => !t.x).length > 1)) put('Let’s put together what is alike.');
  // (the letters all on the left; where there are more of them, so that there is no minus before them)
  if (R.a && R.a > L.a) { [L, R] = [R, L]; put('Let’s turn it around.'); }
  if (R.a) { const k = R.a, t = sideText({ a: Math.abs(k), b: 0 }, x); L = { a: L.a - k, b: L.b }; R = { a: 0, b: R.b }; put(k > 0 ? `Take ${t} from both sides.` : `Add ${t} to both sides.`, { n: Math.abs(k), of: 'x' }); if (!L.a) return out; }
  if (!L.a) return out;
  if (L.b) { const k = L.b; L = { a: L.a, b: 0 }; R = { a: 0, b: R.b - k }; put(k > 0 ? `Take ${k} from both sides.` : `Add ${-k} to both sides.`, { n: Math.abs(k), of: 'n' }); }
  if (L.a !== 1) { const k = L.a, v = q(R.b, k); out.push({ line: `${x} = ${qText(v)}`, say: k === -1 ? 'Change the sign on both sides.' : `Divide both sides by ${num(k)}.`, hit: { n: Math.abs(k), of: 'k' } }); }
  return out;
}
/** what both sides make with that number */
export const makes = (s: Side, v: Q): Q => { const { a, b } = lin(s); return q(a * v.n + b * v.d, v.d); };
