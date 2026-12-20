"use client";

// (it. 367–368) Probability's pictures: balls in a bag, the 0–1 line, a die, coins, a table of results, a tree — used by
// the lessons (counting in step with the voice), Show me, Try it, the test and the Learning board
import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { rnd } from '../lessons/lessonExamples';
import { fracNodes } from '../../math/inlineFrac';
import { useCount, useCountPast } from '../lessons/lessonCount';

// (it. 752, Julian) a branch's probability on a tree: a fraction with a horizontal bar (1 over 2), not 1/2 — its bottom
// where the text's baseline was, so it stays clear of the branch under it; anything else as plain text. `k`: its digits'
// size (the second level's branches are close together: a little smaller there)
function BranchP({ s, x, y, fs, k = 0.85, ...rest }: { s: string; x: number; y: number; fs: number; k?: number; style?: React.CSSProperties; className?: string }): ReactElement {
  const m = /^(\d+)\/(\d+)$/.exec(s);
  if (!m) return <text x={x} y={y} fontSize={fs} fontWeight="800" fill="#a1a1aa" textAnchor="middle" {...rest}>{s}</text>;
  const f = fs * k, w = Math.max(m[1].length, m[2].length) * f * 0.62 + 3;
  return (
    <g fill="#a1a1aa" fontSize={f} fontWeight="800" textAnchor="middle" {...rest}>
      <text x={x} y={y - f * 1.12}>{m[1]}</text>
      <line x1={x - w / 2} y1={y - f * 0.92} x2={x + w / 2} y2={y - f * 0.92} stroke="#a1a1aa" strokeWidth={1.2} />
      <text x={x} y={y + f * 0.1}>{m[2]}</text>
    </g>
  );
}

export const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
export const f = (n: number, d: number) => `${n}/${d}`;
// " = 1/2" when it can be made simpler (nothing otherwise)
// (it. 390, Julian: "4/10 = 2/5 e confuzant — să arătăm simplificarea cu 2") the number it is simplified by, said
export const simpler = (n: number, d: number): string => { const k = gcd(n, d); if (k <= 1 || n === 0) return ''; return ` → simplified by ${k}: ${d / k === 1 ? n / k : f(n / k, d / k)}`; };
export const shuffle = <T,>(xs: T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ——— the colours of the balls (and of their names in the words) ———
export const COL = { green: '#22c55e', white: '#f4f4f5', red: '#ef4444', blue: '#3b82f6', yellow: '#facc15', purple: '#a855f7', orange: '#f97316' } as const;
export type Cn = keyof typeof COL;
export const TXT: Record<Cn, string> = { green: '#4ade80', white: '#ffffff', red: '#f87171', blue: '#60a5fa', yellow: '#fde047', purple: '#c084fc', orange: '#fb923c' };
export const K = ({ c, children }: { c: Cn; children: ReactNode }) => <b style={{ color: TXT[c] }}>{children}</b>;
// (it. 451, Julian: "oriunde avem text și specificăm o culoare, textul trebuie să aibă culoarea") every colour's name in
// the words written in its colour — "P (blue)", "the green balls", "heads and red" too — not only where K was put by hand
const COLOR_WORD = new RegExp(`\\b(${Object.keys(TXT).join('|')})\\b`, 'i');
export const colorOf = (word: string): string | undefined => TXT[word.toLowerCase() as Cn];
// (it. 452, Julian: "P" at a line's end and "(purple)" on the next one) "P (" never split, and a short P (…) kept whole
export const keepP = (s: string): string => s
  .replace(/\bP \(([^()]{1,24})\)/g, (_m, x: string) => `P\u00a0(${x.replace(/ /g, '\u00a0')})`)
  .replace(/\bP \(/g, 'P\u00a0(');
export function tint(n: ReactNode): ReactNode {
  if (typeof n === 'string') {
    const str = keepP(n);
    if (!COLOR_WORD.test(str)) return str;
    return str.split(new RegExp(COLOR_WORD.source, 'gi')).map((p, i) => (i % 2 ? <K key={`t${i}`} c={p.toLowerCase() as Cn}>{p}</K> : p));
  }
  if (Array.isArray(n)) return Children.map(n, tint);
  if (isValidElement(n)) {
    if (n.type === K) return n;
    const kids = (n.props as { children?: ReactNode }).children;
    if (kids === undefined || typeof kids === 'function') return n;
    return cloneElement(n, undefined, ...(Children.map(kids, tint) ?? []));
  }
  return n;
}
export const OK = '#4ade80', GOLD = '#efef8f';

export function Row({ children }: { children: ReactNode }): ReactElement {
  return <span className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-[1.5rem] font-black text-zinc-300">{children}</span>;
}
// "P(green) =" before a fraction
export const P = ({ what, c }: { what: string; c?: Cn }) => <span className="text-[1.25rem] font-black whitespace-nowrap" style={{ color: c ? TXT[c] : '#e4e4e7' }}>P ({what})</span>;

// a ball: shiny, its number on it while it is counted (the newest lit), dimmed when it is not one we want
export function Ball({ c, num, lit, dim, up, shake, i = 0, size = 2.2 }: { c: Cn; num?: number; lit?: boolean; dim?: boolean; up?: boolean; shake?: boolean; i?: number; size?: number }): ReactElement {
  const col = COL[c];
  return (
    <span className={`relative flex items-center justify-center rounded-full transition-[opacity,transform,box-shadow] duration-500 ${shake ? 'animate-[ballShake_0.45s_ease-in-out_infinite]' : ''}`}
      style={{ width: `${size}rem`, height: `${size}rem`, background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9) 0, ${col} 40%, color-mix(in srgb, ${col} 55%, black) 100%)`, opacity: dim ? 0.22 : 1, transform: up ? 'translateY(-1.5rem) scale(1.12)' : undefined, boxShadow: lit ? '0 0 0 3px #ffffff, 0 0 14px rgba(255,255,255,0.7)' : up ? `0 0 18px ${col}` : '0 2px 4px rgba(0,0,0,0.5)', animationDelay: `${i * 0.07}s` }}>
      {num !== undefined && <span className="animate-pop-in text-[0.9rem] font-black leading-none text-[#0b0f19]" style={{ textShadow: '0 0 3px rgba(255,255,255,0.9)' }}>{num}</span>}
    </span>
  );
}
// a bag (a jar seen from the side) with its balls. `cAll`: all of them counted; `cOf`: only those of these colours
// counted (the others dimmed once the count is over); `hl`: these colours lit, the others dimmed; `pick`: this ball
// comes up out of the bag (after the others have been shaken)
// (it. 377, Julian: "le grupăm … una sub alta, nu spread random") counting the balls of a colour, the bag first shows
// them mixed, then they glide into rows — each colour its own row, the colours asked for first — and are counted along
// their row; with `hl` (the next steps) they are already in rows. `group={false}`: always mixed
// (it. 378) `order`: the rows' colours, fixed (the same rows from one step to the next); `settled`: already in rows when
// counting (the next colours of the same bag)
export function Bag({ balls, cAll, cOf, hl, pick: picked, group = true, order: rowOrder, settled = false }: { balls: Cn[]; cAll?: number; cOf?: { c: Cn[]; g: number }; hl?: Cn[]; pick?: number; group?: boolean; order?: Cn[]; settled?: boolean }): ReactElement {
  const n = balls.length;
  const want = cOf?.c ?? hl ?? null;
  const mode: 'animate' | 'static' | null = !group || !want || new Set(balls).size < 2 || cAll !== undefined || picked !== undefined ? null : cOf && !settled ? 'animate' : 'static';
  // the rows: the colours asked for first, then the others; each colour's balls in their order
  const order = rowOrder ?? [...new Set<Cn>([...(want ?? []).filter(c => balls.includes(c)), ...balls])];
  const rows = order.map(c => balls.map((b, i) => (b === c ? i : -1)).filter(i => i >= 0));
  const [grouped, setGrouped] = useState(mode === 'static');
  const boxRef = useRef<HTMLSpanElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  useEffect(() => {
    if (mode !== 'animate') return;
    const id = window.setTimeout(() => {
      const m = new Map<string, DOMRect>();
      boxRef.current?.querySelectorAll<HTMLElement>('[data-ball]').forEach(el => m.set(el.dataset.ball ?? '', el.getBoundingClientRect()));
      before.current = m;
      setGrouped(true);
    }, 900);
    return () => window.clearTimeout(id);
  }, [mode]);
  // (each ball glides from where it was to its place in its row — measured before and after; the pictures may be zoomed)
  useLayoutEffect(() => {
    const m = before.current;
    if (!grouped || !m) return;
    before.current = null;
    boxRef.current?.querySelectorAll<HTMLElement>('[data-ball]').forEach(el => {
      const a = m.get(el.dataset.ball ?? ''), b = el.getBoundingClientRect();
      if (!a) return;
      const k = el.offsetWidth ? b.width / el.offsetWidth : 1;
      el.animate([{ transform: `translate(${(a.left - b.left) / k}px, ${(a.top - b.top) / k}px)` }, { transform: 'translate(0, 0)' }], { duration: 1000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }, [grouped]);
  const all = useCount(cAll ?? -1, n);
  // (counted along the rows: the first row's balls 1, 2, 3…)
  const ofIdx = cOf ? (mode ? rows.flat() : balls.map((_, i) => i)).filter(i => cOf.c.includes(balls[i])) : [];
  const of = useCount(cOf ? cOf.g : -1, ofIdx.length);
  const ofPast = useCountPast(cOf ? cOf.g : -1);
  const [phase, setPhase] = useState<'shake' | 'up' | null>(picked === undefined ? null : 'shake');
  useEffect(() => {
    if (picked === undefined) return;
    const id = window.setTimeout(() => setPhase('up'), 1600);
    return () => window.clearTimeout(id);
  }, [picked]);
  // (it. 376: bags up to 24 balls — three rows from 15, so a big one fits a phone)
  const cols = n <= 4 ? n : n <= 14 ? Math.ceil(n / 2) : Math.ceil(n / 3);
  const cell = (i: number) => {
    const b = balls[i];
    let num: number | undefined, lit = false;
    if (cAll !== undefined && i < all) { num = i + 1; lit = i === all - 1 && all < n; }
    const k = ofIdx.indexOf(i);
    if (cOf && k >= 0 && k < of) { num = k + 1; lit = k === of - 1 && !ofPast; }
    const dim = (!!hl && !hl.includes(b)) || (!!cOf && ofPast && k < 0) || (phase === 'up' && i !== picked);
    return <span key={i} data-ball={i} className="block"><Ball c={b} i={i} num={num} lit={lit} dim={dim} shake={phase === 'shake'} up={phase === 'up' && i === picked} /></span>;
  };
  const jar = 'px-3 pt-3 pb-3 rounded-b-[1.4rem] border-2 border-t-0 border-zinc-400/70 bg-white/[0.04]';
  return (
    <span className="inline-flex flex-col items-center">
      <span className="block self-stretch -mx-2 h-[0.35rem] rounded-full bg-zinc-400/70" />
      {grouped ? (
        <span ref={boxRef} className={`flex flex-col gap-1.5 ${jar}`}>
          {rows.map((r, j) => <span key={j} className="flex gap-1.5">{r.map(cell)}</span>)}
        </span>
      ) : (
        <span ref={boxRef} className={`grid gap-1.5 ${jar}`} style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
          {balls.map((_, i) => cell(i))}
        </span>
      )}
    </span>
  );
}

// the probability line: 0 (impossible) … 1/2 (even) … 1 (certain); `marks` pop in over it one after the other
export function Scale({ marks }: { marks: { v: number; t: string; c: string }[] }): ReactElement {
  const WORDS: [number, string][] = [[0, 'impossible'], [0.25, 'unlikely'], [0.5, 'even'], [0.75, 'likely'], [1, 'certain']];
  return (
    <span className="relative block w-[15rem] mx-9 pt-11 pb-[4.6rem]">
      <span className="block h-[0.6rem] rounded-full" style={{ background: 'linear-gradient(90deg,#ef4444,#facc15 50%,#22c55e)' }} />
      {[0, 0.5, 1].map(v => <span key={v} className="absolute top-[2.45rem] w-[2px] h-[1rem] bg-white/70" style={{ left: `calc(${v * 100}% - 1px)` }} />)}
      {([[0, '0'], [0.5, '1/2'], [1, '1']] as [number, string][]).map(([v, t]) => <span key={t} className="absolute top-[3.75rem] -translate-x-1/2 text-[0.9rem] font-black text-zinc-100" style={{ left: `${v * 100}%` }}>{t}</span>)}
      {/* (the in-between words a row lower: on a phone they would touch their neighbours) */}
      {WORDS.map(([v, t], i) => <span key={t} className={`absolute ${i % 2 ? 'top-[6.2rem]' : 'top-[5.1rem]'} -translate-x-1/2 text-[0.64rem] font-bold uppercase tracking-wide text-zinc-400 whitespace-nowrap`} style={{ left: `${v * 100}%` }}>{t}</span>)}
      {marks.map((m, i) => (
        <span key={i} className="absolute top-0 -translate-x-1/2 flex flex-col items-center animate-pop-in" style={{ left: `${m.v * 100}%`, animationDelay: `${0.4 + i * 0.6}s` }}>
          <span className="text-[0.85rem] font-black whitespace-nowrap" style={{ color: m.c }}>{fracNodes(m.t)}</span>
          <span className="w-0 h-0 border-x-[0.45rem] border-x-transparent border-t-[0.6rem]" style={{ borderTopColor: m.c }} />
        </span>
      ))}
    </span>
  );
}

// ——— a die ———
export const PIPS: Record<number, [number, number][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
export function Die({ v, num, lit, on, dim }: { v: number; num?: number; lit?: boolean; on?: boolean; dim?: boolean }): ReactElement {
  return (
    <span className="relative inline-block w-[2.7rem] h-[2.7rem] rounded-[0.55rem] bg-linear-[160deg,#ffffff_0%,#d4d4d8_100%] transition-[opacity,box-shadow] duration-500"
      style={{ opacity: dim ? 0.25 : 1, boxShadow: lit ? '0 0 0 3px #ffffff, 0 0 14px rgba(255,255,255,0.7)' : on ? `0 0 0 3px ${GOLD}, 0 0 14px rgba(239,239,143,0.6)` : '0 2px 4px rgba(0,0,0,0.5)' }}>
      {PIPS[v].map(([x, y], k) => <span key={k} className="absolute w-[0.5rem] h-[0.5rem] rounded-full bg-[#18181b]" style={{ left: `${0.35 + x * 0.75}rem`, top: `${0.35 + y * 0.75}rem` }} />)}
      {num !== undefined && <span className="animate-pop-in absolute -top-2 -right-2 flex items-center justify-center w-[1.3rem] h-[1.3rem] rounded-full bg-violet-500 text-[0.72rem] font-black text-white">{num}</span>}
    </span>
  );
}
// the six faces. `cAll`: all counted; `hit`: the faces we want — counted with `cHit` (the others dimmed after), or lit at once
export function Dice({ cAll, hit, cHit }: { cAll?: number; hit?: (v: number) => boolean; cHit?: number }): ReactElement {
  const all = useCount(cAll ?? -1, 6);
  const hits = [1, 2, 3, 4, 5, 6].filter(v => hit?.(v));
  const h = useCount(cHit ?? -1, hits.length);
  const past = useCountPast(cHit ?? -1);
  return (
    <span className="flex flex-wrap justify-center gap-3 max-w-[13rem] sm:max-w-none">
      {[1, 2, 3, 4, 5, 6].map((v, i) => {
        const k = hits.indexOf(v);
        let num: number | undefined, lit = false, on = false;
        if (cAll !== undefined && i < all) { num = i + 1; lit = i === all - 1 && all < 6; }
        if (hit && k >= 0) { if (cHit === undefined) on = true; else if (k < h) { num = k + 1; lit = k === h - 1 && !past; on = past; } }
        const dim = !!hit && k < 0 && (cHit === undefined || past);
        return <Die key={v} v={v} num={num} lit={lit} on={on} dim={dim} />;
      })}
    </span>
  );
}

// ——— a coin ———
export function Coin({ s, num, lit, dim, delay = 0, size = 2.2 }: { s: 'H' | 'T'; num?: number; lit?: boolean; dim?: boolean; delay?: number; size?: number }): ReactElement {
  const head = s === 'H';
  return (
    <span className="animate-pop-in relative flex items-center justify-center rounded-full font-black transition-[opacity,box-shadow] duration-500"
      style={{ width: `${size}rem`, height: `${size}rem`, fontSize: `${size * 0.45}rem`, animationDelay: `${delay}s`, color: head ? '#5b4300' : '#334155', background: head ? 'radial-gradient(circle at 35% 30%, #fff6c8 0, #f5c542 45%, #a67c00 100%)' : 'radial-gradient(circle at 35% 30%, #ffffff 0, #cbd5e1 45%, #64748b 100%)', opacity: dim ? 0.3 : 1, boxShadow: lit ? '0 0 0 3px #ffffff, 0 0 14px rgba(255,255,255,0.7)' : '0 2px 4px rgba(0,0,0,0.5)' }}>
      {s}
      {num !== undefined && <span className="animate-pop-in absolute -top-2 -right-2 flex items-center justify-center w-[1.2rem] h-[1.2rem] rounded-full bg-violet-500 text-[0.68rem] font-black text-white">{num}</span>}
    </span>
  );
}
// tosses, one after the other; `cHeads`: the heads counted (the tails dimmed after)
export function Flips({ res, cHeads }: { res: ('H' | 'T')[]; cHeads?: number }): ReactElement {
  const heads = res.map((r, i) => (r === 'H' ? i : -1)).filter(i => i >= 0);
  const h = useCount(cHeads ?? -1, heads.length);
  const past = useCountPast(cHeads ?? -1);
  return (
    <span className="grid grid-cols-5 gap-2.5">
      {res.map((r, i) => {
        const k = heads.indexOf(i);
        const counted = cHeads !== undefined && k >= 0 && k < h;
        return <Coin key={i} s={r} delay={cHeads === undefined ? 0.3 + i * 0.35 : 0} num={counted ? k + 1 : undefined} lit={counted && k === h - 1 && !past} dim={cHeads !== undefined && past && r === 'T'} />;
      })}
    </span>
  );
}
// the share of heads after 10, 100 and 1000 tosses: bars growing to it, the line at 1/2
export function Bars({ rows }: { rows: { n: number; h: number }[] }): ReactElement {
  const [on, setOn] = useState(false);
  useEffect(() => { const id = window.setTimeout(() => setOn(true), 300); return () => window.clearTimeout(id); }, []);
  return (
    <span className="flex flex-col gap-2.5">
      {rows.map((r, i) => (
        <span key={r.n} className="flex items-center gap-2.5 text-[0.85rem] font-black text-zinc-200">
          <span className="w-[5.4rem] text-right whitespace-nowrap">{r.n} tosses</span>
          <span className="relative block w-[8rem] h-[1rem] rounded-full bg-zinc-800 overflow-hidden">
            <span className="block h-full rounded-full bg-linear-[90deg,#a67c00,#f5c542] transition-[width] duration-1000 ease-out" style={{ width: on ? `${(r.h / r.n) * 100}%` : '0%', transitionDelay: `${i * 0.8}s` }} />
            <span className="absolute top-0 bottom-0 left-1/2 w-[2px] bg-white/80" />
          </span>
          <span className="w-[4.4rem] whitespace-nowrap" style={{ color: GOLD }}>{r.h}/{r.n}</span>
        </span>
      ))}
    </span>
  );
}

// ——— a table of every result of two things (two coins) ———
export function Table({ rows, cols, hit, cAll, cHit }: { rows: string[]; cols: string[]; hit?: (r: number, c: number) => boolean; cAll?: number; cHit?: number }): ReactElement {
  const total = rows.length * cols.length;
  const all = useCount(cAll ?? -1, total);
  const hits: number[] = [];
  rows.forEach((_, r) => cols.forEach((_, c) => { if (hit?.(r, c)) hits.push(r * cols.length + c); }));
  const h = useCount(cHit ?? -1, hits.length);
  const past = useCountPast(cHit ?? -1);
  const head = 'flex items-center justify-center w-[3.1rem] h-[2.3rem] text-[1rem] font-black';
  return (
    <span className="inline-grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols.length + 1}, auto)` }}>
      <span className={`${head} text-[0.65rem] text-zinc-500 uppercase leading-tight text-center`}>1st \ 2nd</span>
      {cols.map(c => <span key={c} className={`${head} text-zinc-300`}>{c}</span>)}
      {rows.map((rw, r) => [
        <span key={`h${r}`} className={`${head} text-zinc-300`}>{rw}</span>,
        ...cols.map((cl, c) => {
          const idx = r * cols.length + c, k = hits.indexOf(idx);
          const shown = cAll === undefined || idx < all;
          let num: number | undefined, lit = false, on = false;
          if (cAll !== undefined && idx < all) { num = idx + 1; lit = idx === all - 1 && all < total; }
          if (hit && k >= 0) { if (cHit === undefined) on = true; else if (k < h) { num = k + 1; lit = k === h - 1 && !past; on = past; } }
          const dim = !!hit && k < 0 && (cHit === undefined || past);
          return (
            <span key={`${r}-${c}`} className={`${head} relative rounded-md border transition-[opacity,box-shadow,background-color] duration-500`}
              style={{ opacity: !shown ? 0 : dim ? 0.3 : 1, borderColor: on ? GOLD : '#52525b', background: on ? 'rgba(239,239,143,0.16)' : 'rgba(255,255,255,0.04)', boxShadow: lit ? '0 0 0 2px #ffffff, 0 0 12px rgba(255,255,255,0.6)' : 'none', color: on ? GOLD : '#f4f4f5' }}>
              {rw}{cl}
              {num !== undefined && <span className="animate-pop-in absolute -top-2 -right-2 flex items-center justify-center w-[1.2rem] h-[1.2rem] rounded-full bg-violet-500 text-[0.66rem] font-black text-white">{num}</span>}
            </span>
          );
        }),
      ])}
    </span>
  );
}

// ——— a tree: the first thing's branches, then the second's from each; every end is one result ———
export type Br = { t: string; c: string; p: string };
export function Tree({ a, b, hit, cAll, cHit }: { a: Br[]; b: Br[]; hit?: (i: number, j: number) => boolean; cAll?: number; cHit?: number }): ReactElement {
  const leaves = a.length * b.length;
  const all = useCount(cAll ?? -1, leaves);
  const hits: number[] = [];
  a.forEach((_, i) => b.forEach((_, j) => { if (hit?.(i, j)) hits.push(i * b.length + j); }));
  const h = useCount(cHit ?? -1, hits.length);
  const past = useCountPast(cHit ?? -1);
  const H = leaves * 30 + 10, W = 250;
  const ly = (k: number) => 20 + k * 30;
  const ay = (i: number) => (ly(i * b.length) + ly(i * b.length + b.length - 1)) / 2;
  const fade = (d: number) => ({ className: 'animate-[fadeSlow_0.9s_ease-in-out_both]', style: { animationDelay: `${d}s` } });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: `${(W / 16) * 1.05}rem`, height: `${(H / 16) * 1.05}rem` }} aria-hidden="true">
      <circle cx="10" cy={H / 2} r="5" fill="#e4e4e7" />
      {a.map((x, i) => (
        <g key={i}>
          <line x1="10" y1={H / 2} x2="88" y2={ay(i)} stroke="#a1a1aa" strokeWidth="2" {...fade(0.2)} />
          <BranchP s={x.p} x={46} y={(H / 2 + ay(i)) / 2 - 6} fs={11} {...fade(0.4)} />
          <circle cx="100" cy={ay(i)} r="12" fill={x.c} {...fade(0.5)} />
          <text x="100" y={ay(i) + 4.5} fontSize="12" fontWeight="900" fill="#18181b" textAnchor="middle" {...fade(0.5)}>{x.t}</text>
          {b.map((y, j) => {
            const k = i * b.length + j, hk = hits.indexOf(k);
            let num: number | undefined, lit = false, on = false;
            if (cAll !== undefined && k < all) { num = k + 1; lit = k === all - 1 && all < leaves; }
            if (hit && hk >= 0) { if (cHit === undefined) on = true; else if (hk < h) { num = hk + 1; lit = hk === h - 1 && !past; on = past; } }
            const dim = !!hit && hk < 0 && (cHit === undefined || past);
            return (
              <g key={j} style={{ opacity: dim ? 0.3 : 1, transition: 'opacity 0.5s' }}>
                <line x1="112" y1={ay(i)} x2="168" y2={ly(k)} stroke="#a1a1aa" strokeWidth="2" {...fade(1 + i * 0.2)} />
                <BranchP s={y.p} x={150} y={ay(i) + 0.68 * (ly(k) - ay(i)) - 4} fs={10} k={0.78} {...fade(1.2 + i * 0.2)} />
                <g {...fade(1.3 + i * 0.2)}>
                  {(on || lit) && <rect x="160" y={ly(k) - 12} width="66" height="24" rx="6" fill={on ? 'rgba(239,239,143,0.18)' : 'rgba(255,255,255,0.2)'} stroke={on ? GOLD : '#ffffff'} strokeWidth="1.5" />}
                  <circle cx="178" cy={ly(k)} r="9" fill={y.c} />
                  <text x="178" y={ly(k) + 3.5} fontSize="10" fontWeight="900" fill="#18181b" textAnchor="middle">{y.t}</text>
                  <text x="194" y={ly(k) + 4.5} fontSize="12" fontWeight="900" fill={on ? GOLD : '#f4f4f5'}>{x.t}{y.t}</text>
                </g>
                {num !== undefined && <g className="animate-pop-in" style={{ transformOrigin: `238px ${ly(k)}px` }}><circle cx="238" cy={ly(k)} r="8" fill="#8b5cf6" /><text x="238" y={ly(k) + 3.5} fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle">{num}</text></g>}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

export const bagOf = (spec: [Cn, number][]): Cn[] => spec.flatMap(([c, k]) => Array.from({ length: k }, () => c));
