// (it. 1213, moved out of pad.ts) an equation's row as it is said: each word, and which of its numbers and signs it is (they light up at it); and what a step is about
import type { Tok } from './sums';
import { decWords, fracWords, type Step } from './eqSolve';

type Words = { words: string[]; at: number[][] };
const isXY = (t?: Tok): boolean => /[xy]/.test(t?.o ?? ''), part = (t: Tok): string | undefined => t.by[0].part;
/** 2x is one word; 3(x + 2) = „3 times the quantity x plus 2,”; a fraction: „one half”, „x over 3”, „x plus 2, all over 3” */
export const wordsOf = (toks: Tok[], ids = toks.map((_, i) => i), inside = false): Words => {
  const words: string[] = [], at: number[][] = [], put = (w: string, l: number[]): void => { words.push(w); at.push(l); };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], p = toks[i - 1], fr = t.by[0].fr;
    if (fr !== undefined && !inside) {
      const all = toks.map((_, j) => j).filter(j => toks[j].by[0].fr === fr), of = (k: string): number[] => all.filter(j => part(toks[j]) === k), up = of('up'), low = of('down'), id = (l: number[]): number[] => l.map(j => ids[j]), d = low.map(j => toks[j].n ?? '').join('');
      if (up.length === 1 && toks[up[0]].n) { const w = fracWords(toks[up[0]].n!, Number(d)); put(w.top, id(up)); w.low.split(' ').forEach(v => put(v, id([...of('bar'), ...low]))); }
      else { const w = wordsOf(up.map(j => toks[j]), id(up), true), many = up.some(j => /[+−]/.test(toks[j].o ?? '')); w.words.forEach((v, j) => put(many && j === w.words.length - 1 ? `${v.replace(/,$/, '')},` : v, w.at[j])); if (many) put('all', id(of('bar'))); put('over', id(of('bar'))); put(many ? `${d},` : d, id(low)); }
      i = all[all.length - 1]; continue;
    }
    if (isXY(t) && p?.n !== undefined && (inside || p.by[0].fr === undefined)) { words[words.length - 1] += t.o; at[at.length - 1].push(ids[i]); }
    else if (t.o === '(') { const end = toks.findIndex((z, j) => j > i && z.o === ')'), both = [ids[i], ids[end]]; for (const v of [...(p?.n !== undefined || (p?.o === '−' && i === 1) ? ['times'] : []), 'the', 'quantity']) put(v, both); }
    else if (t.o === ')') words[words.length - 1] = `${words[words.length - 1].replace(/,$/, '')},`;
    else if (t.n !== undefined) decWords(t.n).forEach(w => put(w, [ids[i]])); // (0.5: „0 point 5”)
    else if (t.o === '÷') ['divided', 'by'].forEach(w => put(w, [ids[i]]));
    else put((t.o === '+' ? 'plus' : t.o === '−' ? 'minus' : t.o === '=' ? 'equals' : t.o!), [ids[i]]);
  }
  return { words, at };
};
/** which of the row's numbers and signs a step is about */
export const hitsOf = (l: Tok[], h: Step['hit']): number[] => l.flatMap((t, k) => {
  if (!h) return []; const { fr } = t.by[0], next = l[k + 1], n = t.n === undefined ? null : Number(t.n), v = h.n / (h.d ?? 1), is = (k: string | null | number): boolean => k !== null && Math.abs(Number(k) - v) < 1e-9;
  if (h.of === 'd') return (fr !== undefined && part(t) !== 'up') || t.n?.includes('.') || t.o === '÷' || l[k - 1]?.o === '÷' ? [k] : [];
  if (h.of === 'n' && h.d && fr !== undefined) { if (part(t) !== 'bar') return []; const own = l.map((_, j) => j).filter(j => l[j].by[0].fr === fr), of = (v: string) => own.filter(j => part(l[j]) === v), u = of('up'), d = of('down'), after = l[own[own.length - 1] + 1]; return u.length === 1 && d.length === 1 && !isXY(after) && after?.o !== '(' && Number(l[u[0]].n) * h.d === Number(l[d[0]].n) * h.n ? own : []; }
  if (h.of === 'p') return t.o === '(' || t.o === ')' || (n !== null && next?.o === '(') ? [k] : [];
  if (fr !== undefined || l[k - 1]?.o === '÷') return [];
  if (h.of === 'x') { const p = l[k - 1]?.by[0].fr === undefined ? l[k - 1]?.n : undefined; return isXY(t) && is(p ?? 1) ? (p !== undefined ? [k - 1, k] : [k]) : []; }
  return is(n) && (isXY(next) || next?.o === '(') === (h.of === 'k') ? [k] : [];
});
