// (it. 1255, Julian: Custom for grade 6) twelve subjects, one engine. Each subject says only what is its own (powers.tsx, factors.tsx …): its two sides, six kinds on each, what its boxes hold.
// Its questions are those of the subject's own test, with their pictures and their worked steps: a maker (../../model/poModel.tsx …) asks for random numbers, and here it gets the
// grown-up's instead (`told`). What the boxes don't hold is made from a seed, kept with the question (`a`, its level `b`) and a few words for the list (`say`)
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { ProbCustom } from '../../probTry';
import { nodeText } from '../../TestDemo';
import { fracNodes } from '../../../math/inlineFrac';
import { rand } from '../../model/choices';
import { rngOf, type ProbQ, type Rng } from '../../model/probModel';
import type { CustomItem } from '../customModel';
import type { Asked, COp, Points, Rule, Spot } from '../customRules';

export const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1), pick = <T,>(l: readonly T[]): T => l[rand(l.length)];
export const Q = <i className="cs-q">?</i>, EQ = <em>=</em>;
/** numbers that were chosen, in the order the maker asks for them; then random ones again. What is only shuffled (the four to pick from) stays random */
/** (it. 1256) « this one stays random » among them; a function picks one out of those that the maker offers */
export const ANY = Symbol('any');
const told = (vals: readonly unknown[], r: Rng): Rng => { const l = [...vals], or = <T,>(f: () => T, xs?: readonly T[]): T => { if (!l.length) return f(); const v = l.shift(); return v === ANY ? f() : typeof v === 'function' && xs ? (v(xs) as T) : (v as T); }; return { int: (a, b) => or(() => r.int(a, b)), pick: xs => or(() => r.pick(xs), xs), shuffle: r.shuffle }; };
/** the maker's question for these numbers */
export type Told = { kind: string; vals: readonly unknown[]; lv?: number; /** a whole list of numbers */ given?: readonly number[] };
type Maker = (kind: never, r: Rng, lv: number, given?: readonly number[]) => ProbQ;
export type Kind = { id: string; say: string; eg: ReactNode; side: number; pts: Points; /** typed numbers of this kind */ typed?: () => ReturnType<Rule['one']>; /** the maker's kinds, its level */ of?: readonly string[]; lv?: number; /** (it. 1256) what the maker is given first, before its random numbers */ first?: readonly unknown[]; /** its words in the list, out of the question */ few?: (q: ProbQ, ask: string) => string };
export type Subject = {
  op: COp; make: Maker; kinds: readonly Kind[]; /** what the boxes ask, on each side: its kind */ own: readonly [string, string]; told: (i: Asked) => Told; /** the words of a kind that is typed */ typedSay?: (i: Asked) => { pts: Points; say: string };
  /** the usual mistakes, to pick from */ near: (i: Asked, v: number) => readonly number[]; shown: (i: Asked) => ReactNode; rule: Partial<Rule> & Pick<Rule, 'sides' | 'no' | 'boxes'>;
};
const few = (k: Kind, q: ProbQ): string => {
  const ask = nodeText(q.ask as ReactNode).replace(/\s+/g, ' ').trim(); if (k.few) return k.few(q, ask);
  const m = ask.match(/^What is ([^.]{1,22})\?$/); return m ? `${m[1]} = ?` : `${k.id === 'slip' ? 'mistake' : k.say}: ${q.answer.split(/[;,] |\. /)[0].slice(0, 26)}`;
};
/** (it. 1256) what is measured or counted here is never below zero, so no answer to pick from is either */
const PLUS: readonly COp[] = ['angles', 'circles', 'prisms', 'pchange', 'scaledraw', 'samples', 'probability'];
export const subjectOf = (s: Subject): ProbCustom => {
  const by = new Map(s.kinds.map(k => [k.id, k])), typed = (k?: string): boolean => !!k && s.own.includes(k);
  const seeded = (k: Kind, seed: number): ProbQ => { const r = rngOf(seed); const kind = k.of ? r.pick(k.of) : k.id; return s.make(kind as never, k.first ? told(k.first, r) : r, k.lv ?? 2); };
  const rule: Rule = {
    sign: '', key: '', ask: () => 'sum', of: (a, b) => a + b, eg: '', most: [2, 2], ...s.rule, kinds: s.kinds.map(({ id, say, eg, side }) => ({ id, say, eg, side })),
    sideOf: k => (typed(k) ? s.own.indexOf(k) : by.get(k)?.side ?? 0), kindOf: (_a, _b, _f, _k, side = 0) => s.own[side], boxed: typed,
    hard: i => (typed(i.k) ? s.typedSay?.(i) ?? { pts: 2, say: '' } : { pts: by.get(i.k ?? '')?.pts ?? 2, say: '' }),
    one: w => { const k = by.get(w); if (!k) { const first = s.kinds.find(x => x.typed && x.typed()[3] === w); return first!.typed!(); } if (k.typed) return k.typed(); const seed = from(1, 2 ** 30); return [seed, k.lv ?? 2, 'sum', w, few(k, seeded(k, seed))]; },
    shown: (i): ReactElement => { const own = typed(i.k) ? s.shown(i) : null; return <span className={`cs-shown is-six ${own ? '' : 'is-said'}`} style={own ? ({ '--n': (nodeText(own).length * 0.58 + 3.3).toFixed(1) } as CSSProperties) : undefined}>{own ?? <small className="mt-say">{fracNodes(i.say ?? '')}</small>}</span>; },
    look: { name: 'Results', say: 'told at the end', of: [['line', 'After each', 'Right or not, and why, after each question'], ['column', 'At the end', 'As in an exam: right or not only when the test is over']] },
  };
  const ask = (i: CustomItem, r: Rng): ProbQ => { const k = by.get(i.k ?? ''); if (!typed(i.k) && k) return seeded(k, i.a); const t = s.told(i); return s.make(t.kind as never, told(t.vals, r), t.lv ?? 2, t.given); };
  /** four to pick from: the right one, the usual mistakes, and its neighbours */
  const four = (i: CustomItem, v: number, r: Rng): string[] => { const low = v < 0 || (!PLUS.includes(s.op) && s.near(i, v).some(x => x < 0)), ok = (x: number): boolean => Number.isInteger(x) && x !== v && (low || x >= 0), t = (x: number): string => (x < 0 ? `−${-x}` : x.toLocaleString('en-US')), step = Math.abs(v) >= 1000 ? 100 : Math.abs(v) >= 100 ? 10 : 1; return r.shuffle([v, ...[...new Set([...(typed(i.k) ? s.near(i, v) : []), ...r.shuffle([v + step, v - step, v + 2 * step]), v - 2 * step, v + 3 * step, v + 4 * step])].filter(ok).slice(0, 3)].map(t)); };
  /** (it. 1256) the same for a fraction: its other part, one too many, one too few; none as big as the right one */
  const fourFr = (n: number, d: number, r: Rng): string[] => { const out: [number, number][] = [[n, d]]; for (const [x, y] of [[d - n, d], [n, d - n], ...r.shuffle([[n + 1, d], [n - 1, d], [n, d + 1]]), [1, d], [n + 2, d], [n, d + 2], [d, n]]) if (out.length < 4 && x > 0 && y > 1 && out.every(([p, q]) => p * y !== x * q)) out.push([x, y]); return r.shuffle(out.map(([x, y]) => `${x}/${y}`)); };
  return {
    op: s.op, rule, late: t => t.view === 'column',
    make: (t, seed) => { const r = rngOf(seed), items = t.mix ? r.shuffle(t.items) : t.items; return { pts: items.map(i => i.pts), qs: items.map(i => { const q = ask(i, r); return t.answer === 'choice' && q.ans.t === 'num' ? { ...q, ans: { t: 'choice', v: q.ans.v < 0 ? `−${-q.ans.v}` : q.ans.v.toLocaleString('en-US'), opts: four(i, q.ans.v, r) } } : t.answer === 'choice' && q.ans.t === 'frac' ? { ...q, ans: { t: 'choice', v: `${q.ans.n}/${q.ans.d}`, opts: fourFr(q.ans.n, q.ans.d, r) } } : q; }) }; },
  };
};
export type { Asked, Spot };
