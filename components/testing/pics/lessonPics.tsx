"use client";

import { type ReactElement, type ReactNode } from 'react';
import { useCount, useCountPast } from '../lessons/lessonCount';
// the places' colours (the same in every picture and every word that names them)
export const UNITS = '#38bdf8';
export const TENS = '#f59e0b';
export const HUNDREDS = '#c084fc';
export const TENTHS = '#2dd4bf';
export const CARRY = '#6be83f';
export const PLACE_COLORS = [UNITS, TENS, HUNDREDS];
export const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
export const LESSON_COLOR = '#a78bfa';

export const U = ({ children }: { children: ReactNode }) => <b style={{ color: UNITS }}>{children}</b>;
export const T = ({ children }: { children: ReactNode }) => <b style={{ color: TENS }}>{children}</b>;
export const H = ({ children }: { children: ReactNode }) => <b style={{ color: HUNDREDS }}>{children}</b>;
export const C = ({ children }: { children: ReactNode }) => <b style={{ color: CARRY }}>{children}</b>;

// ——— the pictures ———
// (it. 592, Julian: "hundreds" ran over "tens") the name is as wide as it needs — its column grows round it, no overflow
// a number in boxes, each digit in its place's colour with the place's name under it (`hi`: only these places lit)
export function PlaceNum({ n, hi, names = true, cPlaces }: { n: string; hi?: number[]; names?: boolean; cPlaces?: number }): ReactElement {
  // (it. 349) `cPlaces`: the places counted from the right — units 1, tens 2, hundreds 3… (whole numbers)
  const places = useCount(cPlaces ?? -1, n.replace('.', '').length);
  const p = n.indexOf('.');
  const ds = n.split('');
  return (
    <div className={`flex items-end justify-center gap-[0.3rem] ${cPlaces !== undefined ? 'pt-5' : ''}`}>
      {ds.map((d, i) => {
        if (d === '.') return <span key={i} className="text-[2rem] font-black leading-none pb-[1.6rem] text-zinc-200">.</span>;
        const k = p < 0 ? ds.length - 1 - i : i < p ? p - 1 - i : -(i - p);
        const color = k >= 0 ? PLACE_COLORS[k] ?? '#e4e4e7' : TENTHS;
        const lit = !hi || hi.includes(k);
        return (
          <span key={i} className="relative flex flex-col items-center gap-1 min-w-[2.3rem] transition-opacity duration-500" style={{ opacity: lit ? 1 : 0.3 }}>
            {cPlaces !== undefined && <CountMark n={k + 1} on={k < places} />}
            <span className="flex items-center justify-center w-[2.3rem] h-[2.9rem] rounded-lg border-2 bg-zinc-950 text-[1.9rem] font-black leading-none transition-[border-color,box-shadow] duration-300" style={{ color, borderColor: cPlaces !== undefined && k < places ? COUNTED : color, boxShadow: cPlaces !== undefined && k < places ? `0 0 12px ${COUNTED}` : lit && hi ? `0 0 14px ${color}88` : undefined }}>{d}</span>
            {names && <span className="text-[0.62rem] font-bold uppercase tracking-wide leading-[1.05] max-w-[4.4rem] text-center" style={{ color }}>{k >= 0 ? PLACE_NAMES[k] : k === -1 ? 'tenths' : 'hundredths'}</span>}
          </span>
        );
      })}
    </div>
  );
}
// tens as rods of 10 little squares, units as single squares
// (it. 348) counted as the voice counts (lessonCount.tsx): `cTen` the 10 squares of the first ten, top to bottom; `cTens`
// the tens, left to right; `cUnits` the units — each the number of its "Let's count" sentence on the page. What is
// counted is lit red, with its number over it. (Julian, same it.: more room between the squares, the tens, the units)
export const COUNTED = '#ff4d6d';
function CountMark({ n, on }: { n: number; on: boolean }): ReactElement {
  return <span aria-hidden="true" className={`absolute left-1/2 -translate-x-1/2 -top-[1.25rem] text-[0.85rem] font-black leading-none transition-[opacity,scale] duration-300 ${on ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} style={{ color: COUNTED, textShadow: `0 0 6px ${COUNTED}88` }}>{n}</span>;
}
// (it. 349) a dot counted: a red ring and its number inside
const countRing = (on: boolean) => (on ? { outline: `2px solid ${COUNTED}`, outlineOffset: '1px', boxShadow: `0 0 10px ${COUNTED}` } : {});
function DotNum({ n, on, big = true }: { n: number; on: boolean; big?: boolean }): ReactElement | null {
  return on ? <span aria-hidden="true" className={`absolute inset-0 flex items-center justify-center font-black leading-none text-white animate-pop-in ${big ? 'text-[0.62rem]' : 'text-[0.5rem]'}`} style={{ textShadow: '0 0 3px #000' }}>{n}</span> : null;
}
// (it. 349) `h`: hundreds too, as squares of 10 × 10 (`cH`: counted)
export function Blocks({ h = 0, t, u, cH, cTen, cTens, cUnits }: { h?: number; t: number; u: number; cH?: number; cTen?: number; cTens?: number; cUnits?: number }): ReactElement {
  const ten = useCount(cTen ?? -1, 10), tens = useCount(cTens ?? -1, t), units = useCount(cUnits ?? -1, u), hs = useCount(cH ?? -1, h);
  const counting = cTen !== undefined || cTens !== undefined || cUnits !== undefined || cH !== undefined;
  const cell = 'block w-[0.62rem] h-[0.62rem] rounded-[0.12rem] border transition-[background-color,border-color,box-shadow] duration-300';
  const lit = { background: `${COUNTED}dd`, borderColor: COUNTED, boxShadow: `0 0 6px ${COUNTED}` };
  return (
    <div className={`flex flex-wrap items-end justify-center gap-x-[0.6rem] ${counting ? 'pt-5 gap-y-6' : 'gap-y-2'}`}>
      {Array.from({ length: h }, (_, q) => {
        const on = cH !== undefined && q < hs;
        return (
          <span key={`h${q}`} className="relative animate-pop-in grid grid-cols-10 gap-[0.12rem] p-[0.15rem] rounded-[0.2rem] border transition-[border-color,box-shadow] duration-300" style={{ borderColor: on ? COUNTED : `${HUNDREDS}aa`, boxShadow: on ? `0 0 10px ${COUNTED}aa` : undefined, animationDelay: `${q * 0.08}s` }}>
            {cH !== undefined && <CountMark n={q + 1} on={on} />}
            {Array.from({ length: 100 }, (_, c) => <span key={c} className="block w-[0.42rem] h-[0.42rem] rounded-[0.08rem] transition-colors duration-300" style={{ background: on ? `${COUNTED}dd` : `${HUNDREDS}cc` }} />)}
          </span>
        );
      })}
      {h > 0 && (t > 0 || u > 0) && <span className="w-[0.3rem]" />}
      {Array.from({ length: t }, (_, r) => {
        const barOn = cTens !== undefined && r < tens;
        return (
          <span key={`t${r}`} className={`relative animate-pop-in flex flex-col gap-[0.2rem] p-[0.15rem] rounded-[0.2rem] border transition-[border-color,box-shadow] duration-300 ${barOn ? 'animate-[countPulse_0.6s_ease-out]' : ''}`} style={{ borderColor: barOn ? COUNTED : `${TENS}aa`, boxShadow: barOn ? `0 0 10px ${COUNTED}aa` : undefined, animationDelay: barOn ? '0s' : `${r * 0.08}s` }}>
            {cTens !== undefined && <CountMark n={r + 1} on={barOn} />}
            {Array.from({ length: 10 }, (_, c) => {
              const sq = (cTen !== undefined && r === 0 && c < ten) || barOn;
              return (
                <span key={c} className="relative">
                  <span className={cell} style={sq ? lit : { background: `${TENS}cc`, borderColor: TENS }} />
                  {/* (the first ten counted square by square: the number of the one just counted, beside it) */}
                  {cTen !== undefined && r === 0 && c === ten - 1 && ten < 10 + 1 && !barOn && <span aria-hidden="true" className="absolute right-[calc(100%+0.3rem)] top-1/2 -translate-y-1/2 text-[0.8rem] font-black leading-none" style={{ color: COUNTED }}>{c + 1}</span>}
                </span>
              );
            })}
          </span>
        );
      })}
      {t > 0 && u > 0 && <span className="w-[0.5rem]" />}
      {Array.from({ length: u }, (_, r) => {
        const on = cUnits !== undefined && r < units;
        return (
          <span key={`u${r}`} className="relative">
            {cUnits !== undefined && <CountMark n={r + 1} on={on} />}
            <span className={`${cell} animate-pop-in ${on ? 'animate-[countPulse_0.6s_ease-out]' : ''}`} style={{ ...(on ? lit : { background: `${UNITS}cc`, borderColor: UNITS }), animationDelay: on ? '0s' : `${(t + r) * 0.08}s` }} />
          </span>
        );
      })}
    </div>
  );
}
// two groups of dots (`joined`: counted together, with the total)
// (it. 324, subtraction) `away`: a dots, the last b of them crossed out — taken away (`left`: with the count of what is left)
export function AwayDots({ a, b, left = false, cAll, cLeft }: { a: number; b: number; left?: boolean; cAll?: number; cLeft?: number }): ReactElement {
  // (it. 349) `cAll`: all of them counted; `cLeft`: the ones left counted
  const all = useCount(cAll ?? -1, a), lefts = useCount(cLeft ?? -1, a - b);
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="flex flex-wrap justify-center gap-[0.3rem] max-w-[13rem] p-2 rounded-xl border border-zinc-700 bg-zinc-950/60">
        {Array.from({ length: a }, (_, k) => {
          const gone = k >= a - b;
          return (
            <span key={k} className="animate-pop-in relative block w-[1.15rem] h-[1.15rem] rounded-full transition-[opacity,box-shadow] duration-700" style={{ background: '#22d3ee', boxShadow: '0 0 6px #22d3ee99', animationDelay: `${k * 0.06}s`, opacity: gone ? 0.28 : 1, ...countRing((cAll !== undefined && k < all) || (cLeft !== undefined && !gone && k < lefts)) }}>
              <DotNum n={k + 1} on={(cAll !== undefined && k < all) || (cLeft !== undefined && !gone && k < lefts)} />
              {gone && <span className="absolute inset-[-0.15rem] flex items-center justify-center text-[1.2rem] font-black leading-none text-[#ff5c93]">✕</span>}
            </span>
          );
        })}
      </span>
      {left && <span className="text-[1.5rem] font-black text-white">{a} − {b} = <span style={{ color: '#4ade80' }}>{a - b}</span></span>}
    </div>
  );
}
export function Dots({ a, b, joined = false, cA, cB, cAll }: { a: number; b: number; joined?: boolean; cA?: number; cB?: number; cAll?: number }): ReactElement {
  // (it. 349) `cA` / `cB`: each group counted; `cAll`: all of them, one after the other
  const na = useCount(cA ?? -1, a), nb = useCount(cB ?? -1, b), nall = useCount(cAll ?? -1, a + b);
  const counted = (k: number) => (cAll !== undefined && k < nall) || (cA !== undefined && k < a && k < na) || (cB !== undefined && k >= a && k - a < nb);
  const numOf = (k: number) => (cAll !== undefined ? k + 1 : k < a ? k + 1 : k - a + 1);
  const dot = (color: string, k: number) => <span key={k} className="animate-pop-in relative block w-[1.15rem] h-[1.15rem] rounded-full transition-shadow duration-300" style={{ background: color, boxShadow: `0 0 6px ${color}99`, animationDelay: `${k * 0.07}s`, ...countRing(counted(k)) }}><DotNum n={numOf(k)} on={counted(k)} /></span>;
  const box = (n: number, color: string, from: number) => (
    <span className="flex flex-wrap justify-center content-center gap-[0.3rem] max-w-[7.4rem] p-2 rounded-xl border border-zinc-700 bg-zinc-950/60">
      {Array.from({ length: n }, (_, k) => dot(color, from + k))}
    </span>
  );
  return joined ? (
    <div className="flex flex-col items-center gap-2">
      <span className="flex flex-wrap justify-center gap-[0.3rem] max-w-[13rem] p-2 rounded-xl border border-cyan-400/50 bg-zinc-950/60">
        {Array.from({ length: a }, (_, k) => dot('#22d3ee', k))}{Array.from({ length: b }, (_, k) => dot(TENS, a + k))}
      </span>
      <span className="text-[1.5rem] font-black text-white">{a} + {b} = <span style={{ color: '#4ade80' }}>{a + b}</span></span>
    </div>
  ) : (
    <div className="flex items-center justify-center gap-3">
      {box(a, '#22d3ee', 0)}<span className="text-[1.8rem] font-black text-zinc-300">+</span>{box(b, TENS, a)}
    </div>
  );
}
// an addition in a column: the strings already lined up (decimals: the points one under the other). `carry`: the carry
// row (a 1 over its column, spaces elsewhere); `hi`: a column lit (from the right); `ghost`: places of B written as a 0
// added only to line up; `colors`: each column in its place's colour
// (it. 324) `fix`: a borrow — the top digit in column k crossed out and its new value written small above it, in red
export function MiniColumn({ a, b, s = '', carry = '', hi, ghost = [], colors = true, sign = '+', fix = {} }: { a: string; b: string; s?: string; carry?: string; hi?: number; ghost?: number[]; colors?: boolean; sign?: string; fix?: Record<number, string> }): ReactElement {
  const w = Math.max(a.length, b.length, s.length, carry.length);
  const p = [a, b, s].map(x => x.indexOf('.')).find(x => x >= 0);
  const pt = p === undefined ? -1 : (a.indexOf('.') >= 0 ? a.length - 1 - a.indexOf('.') : b.length - 1 - b.indexOf('.'));
  const colorAt = (k: number) => {
    if (!colors) return '#e4e4e7';
    if (pt >= 0) { if (k < pt) return TENTHS; if (k === pt) return '#e4e4e7'; return PLACE_COLORS[k - pt - 1] ?? '#e4e4e7'; }
    return PLACE_COLORS[k] ?? '#e4e4e7';
  };
  const row = (str: string, kind: 'n' | 's' | 'c') => (
    <div className="flex justify-end">
      {Array.from({ length: w }, (_, i) => {
        const k = w - 1 - i;
        const ch = str[str.length - 1 - k] ?? ' ';
        const lit = hi === k;
        return (
          <span key={i} className={`relative flex items-center justify-center ${ch === '.' ? 'w-[0.7rem]' : 'w-[1.7rem]'} ${kind === 'c' ? 'h-[1.3rem] text-[0.95rem]' : 'h-[2.3rem] text-[1.75rem]'} font-black leading-none transition-colors duration-500 ${lit ? 'bg-cyan-400/15' : ''}`}
            style={{ color: kind === 'c' ? CARRY : kind === 's' ? '#4ade80' : colorAt(k) }}>
            {kind === 'n' && str === a && fix[k] !== undefined && ch !== ' ' ? <><span className="relative opacity-60">{ch}<span className="absolute left-[-0.1rem] right-[-0.1rem] top-1/2 h-[0.16rem] -rotate-12 rounded-full bg-[#ff5c93]" /></span><span className="animate-pop-in absolute -top-[1.05rem] left-1/2 -translate-x-1/2 text-[0.95rem] font-black text-[#ff6b6b]">{fix[k]}</span></> : ch !== ' ' && (kind === 'n' && str === b && ghost.includes(k) ? <span className="flex items-center justify-center w-[1.4rem] h-[1.9rem] rounded-md border border-dashed border-zinc-400 text-zinc-300">{ch}</span> : kind === 'c' ? <span className="animate-pop-in flex items-center justify-center w-[1.05rem] h-[1.15rem] rounded-[0.25rem] border border-[#3fae7a] bg-[#00994c]/40 text-white">{ch}</span> : ch)}
          </span>
        );
      })}
    </div>
  );
  return (
    <div className="inline-flex flex-col items-end px-2">
      {carry.trim() ? row(carry, 'c') : <div className="h-[1.3rem]" />}
      {row(a, 'n')}
      <div className="flex items-center"><span className="mr-1 text-[1.75rem] font-black text-zinc-300">{sign}</span>{row(b, 'n')}</div>
      <div className="h-[0.2rem] self-stretch rounded-full bg-zinc-300 my-1" />
      {s ? row(s, 's') : <div className="h-[2.3rem]" />}
    </div>
  );
}

// (it. 321) a number line from lo to hi: 0 lit, a point at `at` and an arrow of the move `move` from it (right: adding
// a positive number, left: adding a negative one); `step`: the ticks' spacing (0.5 for decimals)
export const MINUS = '#ff6b9a';
export function NumberLine({ lo = -10, hi = 10, at, move, step = 1 }: { lo?: number; hi?: number; at?: number; move?: number; step?: number }): ReactElement {
  const n = Math.round((hi - lo) / step);
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const end = at !== undefined && move !== undefined ? at + move : undefined;
  const fmt = (v: number) => (v < 0 ? `−${Math.abs(v)}` : String(v));
  return (
    <div className="relative w-[16.5rem] sm:w-[17.5rem] h-[5.2rem] mx-2">
      {/* the line, its two halves: below zero (pink) and above it (green) */}
      <div className="absolute left-0 right-0 top-[2.6rem] h-[0.18rem] rounded-full" style={{ background: `linear-gradient(90deg, ${MINUS}aa 0%, ${MINUS}aa ${x(0)}, #4ade80aa ${x(0)}, #4ade80aa 100%)` }} />
      {Array.from({ length: n + 1 }, (_, k) => {
        const v = lo + k * step, whole = Math.abs(v - Math.round(v)) < 1e-9;
        return (
          <span key={k} className="absolute top-[2.3rem] -translate-x-1/2 flex flex-col items-center" style={{ left: x(v) }}>
            <span className={`block w-px ${whole ? 'h-[0.8rem] bg-zinc-300' : 'h-[0.45rem] mt-[0.18rem] bg-zinc-500'}`} />
            {whole && (Math.round(v) % (hi - lo > 12 ? 2 : 1) === 0 || v === 0 || v === at || v === end) && <span className={`mt-0.5 text-[0.62rem] font-bold leading-none ${v === 0 ? 'text-white' : v < 0 ? 'text-[#ff9dbb]' : 'text-[#86efac]'}`}>{fmt(Math.round(v))}</span>}
          </span>
        );
      })}
      {/* the move: an arrow over the line, from where we start to where we end */}
      {end !== undefined && at !== undefined && (
        <span className="animate-grow-x absolute top-[1.15rem] h-[0.9rem] origin-left" style={{ left: x(Math.min(at, end)), width: `calc(${x(Math.max(at, end))} - ${x(Math.min(at, end))})`, transformOrigin: end >= at ? 'left' : 'right' }}>
          <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 10" aria-hidden="true">
            <path d="M0 8 Q50 -6 100 8" fill="none" stroke={move! >= 0 ? '#4ade80' : MINUS} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute -top-[0.5rem] text-[0.95rem] font-black leading-none" style={end >= at ? { right: '-0.3rem', color: '#4ade80' } : { left: '-0.3rem', color: MINUS }}>{end >= at ? '▸' : '◂'}</span>
        </span>
      )}
      {at !== undefined && <span className="absolute top-[2.35rem] -translate-x-1/2 w-[0.7rem] h-[0.7rem] rounded-full border-2 border-white bg-cyan-400 shadow-[0_0_8px_#22d3ee]" style={{ left: x(at) }} />}
      {end !== undefined && <span className="animate-pop-in absolute top-[2.3rem] -translate-x-1/2 w-[0.8rem] h-[0.8rem] rounded-full border-2 border-white bg-amber-400 shadow-[0_0_8px_#f59e0b] [animation-delay:0.6s]" style={{ left: x(end) }} />}
    </div>
  );
}

// ——— (it. 337, Julian) multiplication ———
export const TIMES = '#f472b6';
// `n` groups of `k` dots each, side by side (`sum`: the groups added under them — 4 + 4 + 4 = 12, `total`: × too)
export function Groups({ n, k, sum = false, total = false, cGroups, cAll }: { n: number; k: number; sum?: boolean; total?: boolean; cGroups?: number; cAll?: number }): ReactElement {
  // (it. 349) `cGroups`: the groups counted (their box lit, its number over it); `cAll`: every dot, group after group
  const ng = useCount(cGroups ?? -1, n), nall = useCount(cAll ?? -1, n * k);
  const colors = ['#22d3ee', TENS, '#c084fc', '#4ade80', '#f472b6', '#38bdf8', '#facc15', '#fb7185', '#a3e635'];
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`flex flex-wrap justify-center gap-2 max-w-[19rem] ${cGroups !== undefined ? 'pt-5 gap-y-6' : ''}`}>
        {Array.from({ length: n }, (_, g) => (
          <span key={g} className="relative animate-pop-in flex flex-wrap justify-center content-center gap-[0.22rem] w-[3.6rem] min-h-[3.6rem] p-1.5 rounded-xl border bg-zinc-950/60 transition-[border-color,box-shadow] duration-300" style={{ animationDelay: `${g * 0.12}s`, borderColor: cGroups !== undefined && g < ng ? COUNTED : '#3f3f46', boxShadow: cGroups !== undefined && g < ng ? `0 0 10px ${COUNTED}aa` : undefined }}>
            {cGroups !== undefined && <CountMark n={g + 1} on={g < ng} />}
            {Array.from({ length: k }, (_, d) => { const on = cAll !== undefined && g * k + d < nall; return <span key={d} className="relative block w-[0.85rem] h-[0.85rem] rounded-full transition-shadow duration-300" style={{ background: colors[g % colors.length], boxShadow: `0 0 5px ${colors[g % colors.length]}99`, ...countRing(on) }}><DotNum n={g * k + d + 1} on={on} big={false} /></span>; })}
          </span>
        ))}
      </div>
      {sum && <span className="text-[1.35rem] font-black text-white text-center">{Array.from({ length: n }, () => k).join(' + ')} = <span style={{ color: '#4ade80' }}>{n * k}</span></span>}
      {total && <span className="text-[1.5rem] font-black text-white">{n} <span style={{ color: TIMES }}>×</span> {k} = <span style={{ color: '#4ade80' }}>{n * k}</span></span>}
    </div>
  );
}
// a little times table: the row `r` (r × 1 … r × 10), `hi`: the one asked about lit
export function TableRow({ r, hi }: { r: number; hi?: number }): ReactElement {
  return (
    <div className="grid grid-rows-5 grid-flow-col gap-x-4 gap-y-0.5 text-[1.05rem] font-black">
      {Array.from({ length: 10 }, (_, i) => i + 1).map(m => (
        <span key={m} className={`px-2 rounded-md transition-colors duration-500 ${m === hi ? 'bg-cyan-400/20 text-white' : 'text-zinc-300'}`}>{r} <span style={{ color: TIMES }}>×</span> {m} = <span style={{ color: m === hi ? '#4ade80' : '#a1a1aa' }}>{r * m}</span></span>
      ))}
    </div>
  );
}
// a multiplication by 2 digits in a column: the rows of the work one under the other (`rows`: strings already lined up
// to the right, the second one with its 0 at the end), then a line and the sum (`s`). `hi`: the row being made (0 / 1),
// `zero`: the 0 at the end of the second row shown in a dashed box (on a phone held sideways the rows are lower, to fit)
export function MulColumn({ a, b, rows = [], s = '', hi, zero = false }: { a: string; b: string; rows?: string[]; s?: string; hi?: number; zero?: boolean }): ReactElement {
  const w = Math.max(a.length, b.length + 1, ...rows.map(r => r.length), s.length);
  const line = (str: string, color: (k: number) => string, key: string, lit = false, z = false) => (
    <div key={key} className={`flex justify-end rounded-md transition-colors duration-500 ${lit ? 'bg-cyan-400/15' : ''}`}>
      {Array.from({ length: w }, (_, i) => {
        const k = w - 1 - i;
        const ch = str[str.length - 1 - k] ?? ' ';
        return (
          <span key={i} className="flex items-center justify-center w-[1.6rem] h-[2.1rem] land:h-[1.6rem] text-[1.6rem] font-black leading-none" style={{ color: color(k) }}>
            {z && k === 0 ? <span className="flex items-center justify-center w-[1.35rem] h-[1.75rem] land:h-[1.45rem] rounded-md border border-dashed border-zinc-400 text-zinc-300">0</span> : ch !== ' ' && ch}
          </span>
        );
      })}
    </div>
  );
  return (
    <div className="inline-flex flex-col items-end px-2">
      {line(a, k => PLACE_COLORS[k] ?? '#e4e4e7', 'a')}
      <div className="flex items-center"><span className="mr-1 text-[1.6rem] font-black" style={{ color: TIMES }}>×</span>{line(b, k => PLACE_COLORS[k] ?? '#e4e4e7', 'b')}</div>
      <div className="h-[0.2rem] self-stretch rounded-full bg-zinc-300 my-1" />
      {rows.map((r, n) => line(r, () => (n === 0 ? '#e4e4e7' : '#fcd34d'), `r${n}`, hi === n, zero && n === 1))}
      {s && <><span className="self-start text-[1.3rem] font-black leading-none text-zinc-300 -mb-1">+</span><div className="h-[0.2rem] self-stretch rounded-full bg-zinc-300 my-1" />{line(s, () => '#4ade80', 's')}</>}
    </div>
  );
}

// ——— (it. 338, Julian) division and fractions ———
export const DIVIDE = '#fbbf24';
export const REM = '#ffb84d';
// `n` dots shared into `k` boxes, one by one (`left`: what can't be shared — the remainder — set apart)
export function Share({ n, k, shared = true, cAll, cEach, cRest }: { n: number; k: number; shared?: boolean; cAll?: number; cEach?: number; cRest?: number }): ReactElement {
  const each = Math.floor(n / k), rest = n - each * k;
  // (it. 349) `cAll`: all the dots counted (not shared yet); `cEach`: the first friend's; `cRest`: what is left over
  const nall = useCount(cAll ?? -1, n), neach = useCount(cEach ?? -1, each), nrest = useCount(cRest ?? -1, rest);
  const on = (i: number) => (cAll !== undefined && !shared && i < nall) || (cEach !== undefined && shared && i < each && i < neach) || (cRest !== undefined && i >= n && i - n < nrest);
  const num = (i: number) => (i >= n ? i - n + 1 : !shared ? i + 1 : i + 1);
  const dot = (c: string, i: number) => <span key={i} className="animate-pop-in relative block w-[0.85rem] h-[0.85rem] rounded-full transition-shadow duration-300" style={{ background: c, boxShadow: `0 0 5px ${c}99`, animationDelay: `${i * 0.05}s`, ...countRing(on(i)) }}><DotNum n={num(i)} on={on(i)} big={false} /></span>;
  if (!shared) return <span className="flex flex-wrap justify-center gap-[0.25rem] max-w-[14rem] p-2 rounded-xl border border-zinc-700 bg-zinc-950/60">{Array.from({ length: n }, (_, i) => dot('#22d3ee', i))}</span>;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-2 max-w-[19rem]">
        {Array.from({ length: k }, (_, g) => (
          <span key={g} className="flex flex-wrap justify-center content-center gap-[0.22rem] w-[3.6rem] min-h-[3.4rem] p-1.5 rounded-xl border border-zinc-700 bg-zinc-950/60">
            {Array.from({ length: each }, (_, d) => dot('#22d3ee', g * each + d))}
          </span>
        ))}
      </div>
      {rest > 0 && <span className="flex items-center gap-1.5 text-[0.95rem] font-black" style={{ color: REM }}>left over: <span className="flex gap-[0.22rem]">{Array.from({ length: rest }, (_, i) => dot(REM, n + i))}</span></span>}
      <span className="text-[1.45rem] font-black text-white">{n} <span style={{ color: DIVIDE }}>÷</span> {k} = <span style={{ color: '#4ade80' }}>{each}</span>{rest > 0 && <> <span style={{ color: REM }}>r {rest}</span></>}</span>
    </div>
  );
}
// a division written as the boards write it: "a : b = q r", the digit being worked on lit (`hi`: its index in a)
export function DivLine({ a, b, q = '', r, hi }: { a: string; b: string; q?: string; r?: number; hi?: number[] }): ReactElement {
  return (
    <span className="flex items-center gap-[0.15rem] text-[1.9rem] font-black leading-none text-white">
      {a.split('').map((d, i) => <span key={i} className={`px-[0.12rem] rounded-md transition-colors duration-500 ${hi?.includes(i) ? 'bg-cyan-400/20 text-cyan-200' : ''}`}>{d}</span>)}
      <span className="mx-1.5" style={{ color: DIVIDE }}>÷</span>{b}<span className="mx-1.5 text-zinc-300">=</span>
      <span style={{ color: '#4ade80' }}>{q || '?'}</span>{r ? <span className="ml-2 text-[1.4rem]" style={{ color: REM }}>r {r}</span> : null}
    </span>
  );
}
// a fraction, top over bottom (`c`: the top's colour)
export function Frac({ n, d, c = '#e4e4e7', big = false }: { n: number | string; d: number | string; c?: string; big?: boolean }): ReactElement {
  return (
    <span className={`inline-flex flex-col items-center leading-none font-black ${big ? 'text-[1.9rem]' : 'text-[1.5rem]'}`}>
      <span style={{ color: c }}>{n}</span><span className="block self-stretch h-[0.18rem] my-[0.15rem] rounded-full bg-zinc-300" /><span className="text-zinc-200">{d}</span>
    </span>
  );
}
// a circle cut into `d` equal slices, `n` of them coloured
// (it. 364, Julian: "1 pe 5: ăsta e pie-ul, 1, 2, 3, 4, 5, luăm una, highlight") the slices counted in step with the
// voice, each with its number, the newest lit: `cAll` counts all d slices (the coloured ones fill only once the count
// is done: "we take one"); `cTake` counts the n taken ones, filling one by one. Only up to 8 slices — more are not counted
export function Pie({ n, d, c = '#22d3ee', size = 5.2, cAll, cTake }: { n: number; d: number; c?: string; size?: number; cAll?: number; cTake?: number }): ReactElement {
  const small = d <= 8;
  const all = useCount(small && cAll !== undefined ? cAll : -1, d);
  const take = useCount(small && cTake !== undefined ? cTake : -1, n);
  const countAll = small && cAll !== undefined, countTake = small && cTake !== undefined;
  // (it. 366) the slice taken only once the count is over — when the voice goes on to "We take one"
  const allPast = useCountPast(countAll ? cAll : -1);
  const filled = (i: number) => (countTake ? i < take : countAll ? allPast && i < n : i < n);
  const numbered = (i: number) => (countAll ? i < all : countTake ? i < take : false);
  const newest = (i: number) => (countAll ? (allPast ? i < n : i === all - 1) : countTake ? i === take - 1 : false); // (the count done: the light on the taken ones)
  const slices = Array.from({ length: d }, (_, i) => {
    const a0 = (i / d) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / d) * Math.PI * 2 - Math.PI / 2;
    const p = (a: number) => `${50 + 46 * Math.cos(a)} ${50 + 46 * Math.sin(a)}`;
    return d === 1 ? <circle key={i} cx="50" cy="50" r="46" fill={filled(i) ? c : 'transparent'} /> : <path key={i} d={`M50 50 L${p(a0)} A46 46 0 ${1 / d > 0.5 ? 1 : 0} 1 ${p(a1)} Z`} fill={filled(i) ? c : '#18181b'} stroke="#e4e4e7" strokeWidth="1.6" style={{ transition: 'fill 0.4s ease' }} />;
  });
  const labels = (countAll || countTake) && d > 1 ? Array.from({ length: d }, (_, i) => {
    if (!numbered(i)) return null;
    const m = ((i + 0.5) / d) * Math.PI * 2 - Math.PI / 2, r = d <= 4 ? 26 : 30;
    const x = 50 + r * Math.cos(m), y = 50 + r * Math.sin(m), on = filled(i), lit = newest(i);
    return (
      <g key={`n${i}`} className="animate-pop-in" style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle cx={x} cy={y} r="9" fill={lit ? 'rgba(255,255,255,0.85)' : on ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.12)'} style={{ transition: 'fill 0.3s ease' }} />
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="900" fill={lit || on ? '#0b0f19' : '#ffffff'}>{i + 1}</text>
      </g>
    );
  }) : null;
  return <svg viewBox="0 0 100 100" className="animate-pop-in" style={{ width: `${size}rem`, height: `${size}rem` }} aria-hidden="true">{slices}<circle cx="50" cy="50" r="46" fill="none" stroke="#e4e4e7" strokeWidth="2" />{labels}</svg>;
}
// a bar cut into `d` equal parts, `n` coloured (to compare fractions with different bottoms, one bar under the other)
// (it. 357) `k`: every part cut into k smaller ones (thin dashed lines) — the same amount, in smaller pieces
// (it. 362, Julian) `cCount`: the small coloured slices numbered one by one as the voice counts them ("Let's count the
// small slices: 1, 2, 3.") — dark bold numbers on the slice's colour, the slice lit as it is counted
export function Bar({ n, d, c = '#22d3ee', w = 15, k = 1, cCount }: { n: number; d: number; c?: string; w?: number; k?: number; cCount?: number }): ReactElement {
  const counted = useCount(cCount ?? -1, n * k);
  const counting = cCount !== undefined && n * k <= 12; // (it. 364: with k = 1 too — the parts themselves)
  return (
    <span className="flex rounded-md overflow-hidden border-2 border-zinc-300" style={{ width: `${w}rem`, height: counting && k > 1 ? '2rem' : '1.6rem' }}>
      {Array.from({ length: d }, (_, i) => (
        <span key={i} className="relative flex-1 border-r border-zinc-400 last:border-r-0 transition-colors duration-500" style={{ background: i < n ? c : '#18181b' }}>
          {k > 1 && Array.from({ length: k - 1 }, (_, j) => <span key={j} className="absolute top-0 bottom-0 border-l border-dashed border-zinc-900/70 animate-[fadeSlow_0.9s_ease-in-out_both]" style={{ left: `${((j + 1) / k) * 100}%`, animationDelay: `${0.3 + j * 0.15}s` }} />)}
          {counting && i < n && Array.from({ length: k }, (_, j) => {
            const idx = i * k + j, on = idx < counted;
            return (
              <span key={`n${j}`} aria-hidden="true" className={`absolute top-0 bottom-0 flex items-center justify-center text-[0.7rem] font-black leading-none transition-[opacity,background-color] duration-300 ${on ? 'opacity-100' : 'opacity-0'}`}
                style={{ left: `${(j / k) * 100}%`, width: `${100 / k}%`, color: '#0b0f19', background: on && idx === counted - 1 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.18)', textShadow: '0 0 2px rgba(255,255,255,0.8)' }}>{idx + 1}</span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
// (it. 357, Julian: the common denominator, explained better) two rows of the times tables — a's multiples and b's —
// one under the other. With counting (`cA` / `cB`: the page's "Let's count in steps of …" sentences) each number lights
// as the voice says it; once both rows are there, the numbers in BOTH rows are ringed: the first one (`L`) in green —
// the common denominator —, a later one in amber. `upA` / `upB`: how many of each (default: up to L); `hit` false: no ring
// (Try it, before the child has found it); `compact`: smaller (Show me, Try it)
export function Multiples({ a, b, L, upA, upB, cA, cB, hit = true, compact = false, ca = '#22d3ee', cb = '#f472b6' }: { a: number; b: number; L: number; upA?: number; upB?: number; cA?: number; cB?: number; hit?: boolean; compact?: boolean; ca?: string; cb?: string }): ReactElement {
  const na = upA ?? L / a, nb = upB ?? L / b;
  const sa = useCount(cA ?? -1, na), sb = useCount(cB ?? -1, nb);
  const done = sa >= na && sb >= nb;
  const cw = compact ? 1.75 : 1.9, ch = compact ? 1.6 : 2;
  const top = Math.max(na * a, nb * b);
  // (lined up by value — the same number one under the other — while it fits; else simply in a row)
  const W = compact ? 15 : 15.5;
  const align = (Math.min(a, b) / top) * (W - cw) >= cw + 0.15;
  const x = (v: number) => ((v - Math.min(a, b)) / (top - Math.min(a, b) || 1)) * (W - cw);
  const cellCls = `${compact ? 'text-[0.85rem]' : 'text-[1rem]'} flex items-center justify-center rounded-md border font-black leading-none transition-[opacity,border-color,box-shadow,background-color] duration-300`;
  const cellOf = (m: number, i: number, seen: number, c: string, counting: boolean) => {
    const v = (i + 1) * m, on = !counting || i < seen, both = v % a === 0 && v % b === 0;
    const ring = hit && done && both ? (v === L ? '#4ade80' : '#fbbf24') : null;
    return (
      <span key={i} className={`${cellCls} ${align ? 'absolute top-0' : ''} ${on ? 'opacity-100' : 'opacity-0'}`}
        style={{ width: `${cw}rem`, height: `${ch}rem`, left: align ? `${x(v)}rem` : undefined, color: ring ?? c, borderColor: ring ?? `${c}66`, background: ring ? `${ring}22` : '#09090b', boxShadow: ring ? `0 0 10px ${ring}aa` : counting && i === seen - 1 ? `0 0 8px ${COUNTED}` : undefined, borderWidth: ring ? 2 : 1 }}>{v}</span>
    );
  };
  const label = (m: number, c: string) => <span className={`shrink-0 text-right font-black ${compact ? 'w-[2.4rem] text-[0.8rem]' : 'w-[2.9rem] text-[0.95rem]'}`} style={{ color: c }}>×{m}</span>;
  const row = (m: number, n: number, seen: number, c: string, counting: boolean) => (
    <div className={`flex items-center gap-[0.3rem] ${align ? '' : 'flex-wrap'}`}>
      {label(m, c)}
      {align ? <span className="relative block" style={{ width: `${W}rem`, height: `${ch}rem` }}>{Array.from({ length: n }, (_, i) => cellOf(m, i, seen, c, counting))}</span> : Array.from({ length: n }, (_, i) => cellOf(m, i, seen, c, counting))}
    </div>
  );
  // (lined up: a green line joins the common denominator in the two rows once both are counted)
  const gap = 0.35;
  return (
    <div className="relative flex flex-col items-start" style={{ gap: `${gap}rem` }}>
      {row(a, na, sa, ca, cA !== undefined)}
      {row(b, nb, sb, cb, cB !== undefined)}
      {align && hit && done && <span aria-hidden="true" className="absolute animate-[fadeSlow_0.9s_ease-in-out_both] rounded-full" style={{ left: `calc(${compact ? 2.4 : 2.9}rem + 0.3rem + ${x(L) + cw / 2}rem - 1.5px)`, top: `${ch}rem`, width: 3, height: `${gap}rem`, background: '#4ade80', boxShadow: '0 0 6px #4ade80' }} />}
    </div>
  );
}

// (it. 358) a mixed number: the wholes, big, and the fraction left beside them (`neg`: a minus in front)
export function Mixed({ w, n, d, c = '#4ade80', neg = false }: { w: number; n: number; d: number; c?: string; neg?: boolean }): ReactElement {
  return (
    <span className="inline-flex items-center gap-[0.2rem] font-black leading-none">
      {neg && <span className="text-[1.9rem]" style={{ color: MINUS }}>−</span>}
      <span className="text-[2.4rem]" style={{ color: c }}>{w}</span>
      {n > 0 && <Frac n={n} d={d} c={c} />}
    </span>
  );
}


// ——— (it. 361, Julian) prime factors: for big denominators the common denominator comes from them ———
export const primeFactors = (n: number): number[] => { const out: number[] = []; let m = n; for (let p = 2; p * p <= m; p++) while (m % p === 0) { out.push(p); m /= p; } if (m > 1) out.push(m); return out; };
// (it. 361) the common denominator from prime factors when the numbers are big — else from the rows of multiples
const gcdN = (x: number, y: number): number => (y ? gcdN(y, x % y) : x);
export const primesNeeded = (d1: number, d2: number): boolean => Math.max(d1, d2) > 10 || (d1 * d2) / gcdN(d1, d2) > 30;
export const PRIME_C: Record<number, string> = { 2: '#38bdf8', 3: '#f59e0b', 5: '#c084fc', 7: '#4ade80', 11: '#f472b6', 13: '#fb7185', 17: '#a3e635', 19: '#facc15' };
export const primeColor = (p: number): string => PRIME_C[p] ?? '#e4e4e7';
// a prime in a ring, in its colour (`lit`: ringed green — taken)
export function PrimeChip({ p, lit = false, delay = 0, small = false }: { p: number; lit?: boolean; delay?: number; small?: boolean }): ReactElement {
  const c = primeColor(p);
  return <span className={`animate-pop-in inline-flex items-center justify-center rounded-full border-2 font-black leading-none ${small ? 'w-[1.45rem] h-[1.45rem] text-[0.8rem]' : 'w-[1.9rem] h-[1.9rem] text-[1rem]'}`} style={{ color: c, borderColor: lit ? '#4ade80' : c, boxShadow: lit ? '0 0 10px #4ade80aa' : undefined, background: '#09090b', animationDelay: `${delay}s` }}>{p}</span>;
}
// a number broken into primes, one split at a time, each line coming after the one before:
// 12 → 2 × 6 → 2 × 2 × 3 (the primes ringed, what is still to break plain)
export function FactorTree({ n }: { n: number }): ReactElement {
  const ps = primeFactors(n);
  const lines: number[][] = [[n]];
  for (let i = 0; i < ps.length - 1; i++) { const rest = ps.slice(i + 1).reduce((a, b) => a * b, 1); lines.push([...ps.slice(0, i + 1), rest]); }
  if (ps.length > 1) lines[lines.length - 1] = ps;
  return (
    <div className="flex flex-col items-start gap-2">
      {lines.map((ln, li) => (
        <span key={li} className="animate-pop-in flex items-center gap-1.5 text-[1.4rem] font-black text-white" style={{ animationDelay: `${li * 0.9}s` }}>
          {li > 0 && <span className="text-zinc-400 mr-1">=</span>}
          {ln.map((x, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-zinc-400">×</span>}
              {li > 0 && (i < ln.length - 1 || ps.includes(x) && primeFactors(x).length === 1) ? <PrimeChip p={x} delay={li * 0.9} /> : <span>{x}</span>}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
// the denominators' primes in columns (the 2s under the 2s, the 3s under the 3s…); `take`: a last row with each prime as
// many times as it is in the row that has it most — their product is the common denominator (`L`)
export function PrimeRows({ ns, take = false, small = false }: { ns: number[]; take?: boolean; small?: boolean }): ReactElement {
  const fs = ns.map(primeFactors);
  const primes = [...new Set(fs.flat())].sort((a, b) => a - b);
  const most = primes.map(p => Math.max(...fs.map(f => f.filter(x => x === p).length)));
  const L = primes.reduce((acc, p, i) => acc * p ** most[i], 1);
  const slot = small ? 'w-[1.45rem]' : 'w-[1.9rem]';
  const row = (label: ReactNode, counts: number[], lit: boolean, key: string, delay: number) => (
    <div key={key} className="flex items-center gap-1">
      <span className={`shrink-0 text-right font-black ${small ? 'w-[2.6rem] text-[0.95rem]' : 'w-[3.4rem] text-[1.25rem]'} ${lit ? 'text-[#4ade80]' : 'text-white'}`}>{label}</span>
      <span className="text-zinc-400 font-black mx-0.5">=</span>
      {primes.map((p, pi) => (
        <span key={p} className="flex gap-1 mr-1.5">
          {Array.from({ length: most[pi] }, (_, j) => <span key={j} className={`${slot} flex justify-center`}>{j < counts[pi] ? <PrimeChip p={p} lit={lit} delay={delay} small={small} /> : null}</span>)}
        </span>
      ))}
    </div>
  );
  return (
    <div className="flex flex-col items-start gap-1.5">
      {ns.map((n, i) => row(n, primes.map(p => fs[i].filter(x => x === p).length), false, `n${i}`, i * 0.5))}
      {take && <div className="self-stretch h-[2px] rounded-full bg-zinc-600 my-0.5" />}
      {take && row(L, most, true, 'L', 0.9)}
    </div>
  );
}
// a fraction made bigger by k/k — one whole, so the same amount: 1/4 · 3/3 = 3/12
export function Amplify({ n, d, k, c = '#22d3ee' }: { n: number; d: number; k: number; c?: string }): ReactElement {
  return (
    <span className="flex items-center gap-2 text-[1.5rem] font-black text-zinc-300">
      <Frac n={n} d={d} c={c} /><span>·</span><Frac n={k} d={k} c="#fbbf24" /><span>=</span><Frac n={n * k} d={d * k} c={c} />
    </span>
  );
}
