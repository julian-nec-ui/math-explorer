"use client";

import { type ReactElement, type ReactNode } from 'react';
// the places' colours (the same in every picture and every word that names them)
export const UNITS = '#38bdf8';
export const TENS = '#f59e0b';
export const HUNDREDS = '#c084fc';
export const TENTHS = '#2dd4bf';
export const CARRY = '#6be83f';
export const PLACE_COLORS = [UNITS, TENS, HUNDREDS];
export const PLACE_NAMES = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
export const LESSON_COLOR = '#a78bfa';

export const U = ({ children }: { children: ReactNode }) => <b style={{ color: UNITS }}>{children}</b>;
export const T = ({ children }: { children: ReactNode }) => <b style={{ color: TENS }}>{children}</b>;
export const H = ({ children }: { children: ReactNode }) => <b style={{ color: HUNDREDS }}>{children}</b>;
export const C = ({ children }: { children: ReactNode }) => <b style={{ color: CARRY }}>{children}</b>;

// ——— the pictures ———
// a number in boxes, each digit in its place's colour with the place's name under it (`hi`: only these places lit)
export function PlaceNum({ n, hi, names = true }: { n: string; hi?: number[]; names?: boolean }): ReactElement {
  const p = n.indexOf('.');
  const ds = n.split('');
  return (
    <div className="flex items-end justify-center gap-[0.3rem]">
      {ds.map((d, i) => {
        if (d === '.') return <span key={i} className="text-[2rem] font-black leading-none pb-[1.6rem] text-zinc-200">.</span>;
        const k = p < 0 ? ds.length - 1 - i : i < p ? p - 1 - i : -(i - p);
        const color = k >= 0 ? PLACE_COLORS[k] ?? '#e4e4e7' : TENTHS;
        const lit = !hi || hi.includes(k);
        return (
          <span key={i} className="flex flex-col items-center gap-1 transition-opacity duration-500" style={{ opacity: lit ? 1 : 0.3 }}>
            <span className="flex items-center justify-center w-[2.3rem] h-[2.9rem] rounded-lg border-2 bg-zinc-950 text-[1.9rem] font-black leading-none" style={{ color, borderColor: color, boxShadow: lit && hi ? `0 0 14px ${color}88` : undefined }}>{d}</span>
            {names && <span className="text-[0.62rem] font-bold uppercase tracking-wide leading-none max-w-[3.2rem] text-center" style={{ color }}>{k >= 0 ? PLACE_NAMES[k] : k === -1 ? 'tenths' : 'hundredths'}</span>}
          </span>
        );
      })}
    </div>
  );
}
// tens as rods of 10 little squares, units as single squares
export function Blocks({ t, u }: { t: number; u: number }): ReactElement {
  const cell = 'block w-[0.62rem] h-[0.62rem] rounded-[0.12rem] border';
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-[0.35rem] gap-y-2">
      {Array.from({ length: t }, (_, r) => (
        <span key={`t${r}`} className="animate-pop-in flex flex-col gap-[0.08rem] p-[0.1rem] rounded-[0.2rem] border" style={{ borderColor: `${TENS}aa`, animationDelay: `${r * 0.08}s` }}>
          {Array.from({ length: 10 }, (_, c) => <span key={c} className={cell} style={{ background: `${TENS}cc`, borderColor: TENS }} />)}
        </span>
      ))}
      {t > 0 && u > 0 && <span className="w-[0.6rem]" />}
      {Array.from({ length: u }, (_, r) => <span key={`u${r}`} className={`${cell} animate-pop-in`} style={{ background: `${UNITS}cc`, borderColor: UNITS, animationDelay: `${(t + r) * 0.08}s` }} />)}
    </div>
  );
}
// two groups of dots (`joined`: counted together, with the total)
// (it. 324, subtraction) `away`: a dots, the last b of them crossed out — taken away (`left`: with the count of what is left)
export function AwayDots({ a, b, left = false }: { a: number; b: number; left?: boolean }): ReactElement {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="flex flex-wrap justify-center gap-[0.3rem] max-w-[13rem] p-2 rounded-xl border border-zinc-700 bg-zinc-950/60">
        {Array.from({ length: a }, (_, k) => {
          const gone = k >= a - b;
          return (
            <span key={k} className="animate-pop-in relative block w-[1.15rem] h-[1.15rem] rounded-full transition-opacity duration-700" style={{ background: '#22d3ee', boxShadow: '0 0 6px #22d3ee99', animationDelay: `${k * 0.06}s`, opacity: gone ? 0.28 : 1 }}>
              {gone && <span className="absolute inset-[-0.15rem] flex items-center justify-center text-[1.2rem] font-black leading-none text-[#ff5c93]">✕</span>}
            </span>
          );
        })}
      </span>
      {left && <span className="text-[1.5rem] font-black text-white">{a} − {b} = <span style={{ color: '#4ade80' }}>{a - b}</span></span>}
    </div>
  );
}
export function Dots({ a, b, joined = false }: { a: number; b: number; joined?: boolean }): ReactElement {
  const dot = (color: string, k: number) => <span key={k} className="animate-pop-in block w-[1.15rem] h-[1.15rem] rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}99`, animationDelay: `${k * 0.07}s` }} />;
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
export function Groups({ n, k, sum = false, total = false }: { n: number; k: number; sum?: boolean; total?: boolean }): ReactElement {
  const colors = ['#22d3ee', TENS, '#c084fc', '#4ade80', '#f472b6', '#38bdf8', '#facc15', '#fb7185', '#a3e635'];
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-2 max-w-[19rem]">
        {Array.from({ length: n }, (_, g) => (
          <span key={g} className="animate-pop-in flex flex-wrap justify-center content-center gap-[0.22rem] w-[3.6rem] min-h-[3.6rem] p-1.5 rounded-xl border border-zinc-700 bg-zinc-950/60" style={{ animationDelay: `${g * 0.12}s` }}>
            {Array.from({ length: k }, (_, d) => <span key={d} className="block w-[0.85rem] h-[0.85rem] rounded-full" style={{ background: colors[g % colors.length], boxShadow: `0 0 5px ${colors[g % colors.length]}99` }} />)}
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
export function Share({ n, k, shared = true }: { n: number; k: number; shared?: boolean }): ReactElement {
  const each = Math.floor(n / k), rest = n - each * k;
  const dot = (c: string, i: number) => <span key={i} className="animate-pop-in block w-[0.85rem] h-[0.85rem] rounded-full" style={{ background: c, boxShadow: `0 0 5px ${c}99`, animationDelay: `${i * 0.05}s` }} />;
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
      <span className="text-[1.45rem] font-black text-white">{n} <span style={{ color: DIVIDE }}>:</span> {k} = <span style={{ color: '#4ade80' }}>{each}</span>{rest > 0 && <> <span style={{ color: REM }}>r {rest}</span></>}</span>
    </div>
  );
}
// a division written as the boards write it: "a : b = q r", the digit being worked on lit (`hi`: its index in a)
export function DivLine({ a, b, q = '', r, hi }: { a: string; b: string; q?: string; r?: number; hi?: number[] }): ReactElement {
  return (
    <span className="flex items-center gap-[0.15rem] text-[1.9rem] font-black leading-none text-white">
      {a.split('').map((d, i) => <span key={i} className={`px-[0.12rem] rounded-md transition-colors duration-500 ${hi?.includes(i) ? 'bg-cyan-400/20 text-cyan-200' : ''}`}>{d}</span>)}
      <span className="mx-1.5" style={{ color: DIVIDE }}>:</span>{b}<span className="mx-1.5 text-zinc-300">=</span>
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
export function Pie({ n, d, c = '#22d3ee', size = 5.2 }: { n: number; d: number; c?: string; size?: number }): ReactElement {
  const slices = Array.from({ length: d }, (_, i) => {
    const a0 = (i / d) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / d) * Math.PI * 2 - Math.PI / 2;
    const p = (a: number) => `${50 + 46 * Math.cos(a)} ${50 + 46 * Math.sin(a)}`;
    return d === 1 ? <circle key={i} cx="50" cy="50" r="46" fill={i < n ? c : 'transparent'} /> : <path key={i} d={`M50 50 L${p(a0)} A46 46 0 ${1 / d > 0.5 ? 1 : 0} 1 ${p(a1)} Z`} fill={i < n ? c : '#18181b'} stroke="#e4e4e7" strokeWidth="1.6" />;
  });
  return <svg viewBox="0 0 100 100" className="animate-pop-in" style={{ width: `${size}rem`, height: `${size}rem` }} aria-hidden="true">{slices}<circle cx="50" cy="50" r="46" fill="none" stroke="#e4e4e7" strokeWidth="2" /></svg>;
}
// a bar cut into `d` equal parts, `n` coloured (to compare fractions with different bottoms, one bar under the other)
export function Bar({ n, d, c = '#22d3ee', w = 15 }: { n: number; d: number; c?: string; w?: number }): ReactElement {
  return (
    <span className="flex rounded-md overflow-hidden border-2 border-zinc-300" style={{ width: `${w}rem`, height: '1.6rem' }}>
      {Array.from({ length: d }, (_, i) => <span key={i} className="flex-1 border-r border-zinc-400 last:border-r-0 transition-colors duration-500" style={{ background: i < n ? c : '#18181b' }} />)}
    </span>
  );
}
