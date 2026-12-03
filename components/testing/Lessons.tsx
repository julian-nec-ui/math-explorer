"use client";

// Lessons (Julian, it. 316): addition taught from the very beginning, one small lesson after the other — Basic (units
// and tens, 1 digit, 10 and more, 2 digits without and with carry, 3 digits, big numbers) then Advanced (decimals, and
// next numbers with a minus). Each lesson: Learn (a few pictures, each with its words in the balloon, said aloud with
// the words turning green, as everywhere) → Show me (3–4 random examples worked out step by step: the demo of Show me
// how; More examples gives new ones) → Try it (the child does each step: next iteration).
// What is done is remembered (LESSONS_KEY): ✓ Learn, ✓ Show me.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { useVoiceOn, useVoiceProg, voiceHush, voiceResume, voiceSay, VoiceControls } from '../explorer/ExplainBalloon';
import { makeExamples, makeQuestion, resultOf, showNum, showOperand, smallFromBig, type Group, type Level, type Question } from './additionModel';
import { Demo, markSaid, nodeText, RESUME, saidMarker, SHOW_ME, TestDialog, TIGHT } from './AdditionTest';
import type { AdditionTest } from './useAdditionTest';
import { TryIt } from './TryIt';
import { lessonsTour } from './lessonsTour';

// the places' colours (the same in every picture and every word that names them)
const UNITS = '#38bdf8';
const TENS = '#f59e0b';
const HUNDREDS = '#c084fc';
const TENTHS = '#2dd4bf';
const CARRY = '#6be83f';
const PLACE_COLORS = [UNITS, TENS, HUNDREDS];
const PLACE_NAMES = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
const LESSON_COLOR = '#a78bfa';

const rnd = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));
const fmtS = (v: number): string => (v < 0 ? `−${Math.abs(v)}` : String(v));
const U = ({ children }: { children: ReactNode }) => <b style={{ color: UNITS }}>{children}</b>;
const T = ({ children }: { children: ReactNode }) => <b style={{ color: TENS }}>{children}</b>;
const H = ({ children }: { children: ReactNode }) => <b style={{ color: HUNDREDS }}>{children}</b>;
const C = ({ children }: { children: ReactNode }) => <b style={{ color: CARRY }}>{children}</b>;

// ——— the pictures ———
// a number in boxes, each digit in its place's colour with the place's name under it (`hi`: only these places lit)
function PlaceNum({ n, hi, names = true }: { n: string; hi?: number[]; names?: boolean }): ReactElement {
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
function Blocks({ t, u }: { t: number; u: number }): ReactElement {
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
function AwayDots({ a, b, left = false }: { a: number; b: number; left?: boolean }): ReactElement {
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
function Dots({ a, b, joined = false }: { a: number; b: number; joined?: boolean }): ReactElement {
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
function MiniColumn({ a, b, s = '', carry = '', hi, ghost = [], colors = true, sign = '+', fix = {} }: { a: string; b: string; s?: string; carry?: string; hi?: number; ghost?: number[]; colors?: boolean; sign?: string; fix?: Record<number, string> }): ReactElement {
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
const MINUS = '#ff6b9a';
function NumberLine({ lo = -10, hi = 10, at, move, step = 1 }: { lo?: number; hi?: number; at?: number; move?: number; step?: number }): ReactElement {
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
// (it. 321) the examples of the lessons with a minus: a and b without their signs, the column work they need, and the
// addition as written. kinds: 'nb' a minus on the bigger number, first (−27 + 15 → −12); 'pb' a minus on the smaller,
// second (27 + (−15) → 12); 'nn' both with a minus (−27 + (−15) → −42)
const neg = (t: string) => `−${t}`;
function signedExample(kind: 'nb' | 'pb' | 'nn', g: Group, fl: Level | undefined, used: Set<string>): Question {
  if (kind === 'nn') {
    const q = makeExamples([{ g, fl }])[0];
    const A = showOperand(q, 'a'), B = showOperand(q, 'b');
    return { ...q, op: 'add', sx: `${neg(A)} + (${neg(B)})`, sr: neg(showNum(q, resultOf(q))), sn: 'ab', sneg: true };
  }
  let q = makeQuestion(g, used, fl, 'sub');
  for (let i = 0; i < 200 && resultOf(q) === 0; i++) q = makeQuestion(g, used, fl, 'sub');
  const A = showOperand(q, 'a'), B = showOperand(q, 'b'), R = showNum(q, resultOf(q));
  return kind === 'nb' ? { ...q, sx: `${neg(A)} + ${B}`, sr: neg(R), sn: 'a', sneg: true } : { ...q, sx: `${A} + (${neg(B)})`, sr: R, sn: 'b', sneg: false };
}

// (it. 324) the subtraction lessons' examples: whole / decimal numbers, the top one bigger — as Show me how picks them
// (a borrow that matters: taking the smaller digit from the bigger would give a wrong answer)
function subExamples(list: { g: Group; fl?: Level }[]): Question[] {
  const used = new Set<string>();
  return list.map(({ g, fl }) => {
    let q = makeQuestion(g, used, fl, 'sub');
    for (let i = 0; i < 300; i++) {
      const p = 10 ** (Math.max(String(q.a).length, String(q.b).length) - 1);
      const ok = resultOf(q) > 0 && (g.carry ? smallFromBig(q.a, q.b) !== resultOf(q) : g.digits === 1 || Math.floor(q.a / p) > Math.floor(q.b / p));
      if (ok) break;
      q = makeQuestion(g, used, fl, 'sub');
    }
    return q;
  });
}
// (it. 324) subtraction with a minus, written as the addition of the opposite (`sv`): 'sb' small − big (27 − 74 =
// 27 + (−74) → −47), 'nn' a negative minus a positive (−27 − 15 = −27 + (−15) → −42), 'mn' minus a negative (−74 − (−61)
// = −74 + 61 → −13)
function signedSubExample(kind: 'sb' | 'nn' | 'mn', g: Group, fl: Level | undefined, used: Set<string>): Question {
  if (kind === 'nn') {
    const q = makeExamples([{ g, fl }])[0];
    const A = showOperand(q, 'a'), B = showOperand(q, 'b');
    return { ...q, op: 'add', sx: `${neg(A)} − ${B}`, sv: `${neg(A)} + (${neg(B)})`, sr: neg(showNum(q, resultOf(q))), sn: 'ab', sneg: true };
  }
  let q = makeQuestion(g, used, fl, 'sub');
  for (let i = 0; i < 200 && resultOf(q) === 0; i++) q = makeQuestion(g, used, fl, 'sub');
  const A = showOperand(q, 'a'), B = showOperand(q, 'b'), R = showNum(q, resultOf(q));
  return kind === 'sb'
    ? { ...q, sx: `${B} − ${A}`, sv: `${B} + (${neg(A)})`, sr: neg(R), sn: 'b', sneg: true }
    : { ...q, sx: `${neg(A)} − (${neg(B)})`, sv: `${neg(A)} + ${B}`, sr: neg(R), sn: 'a', sneg: true };
}

// ——— the lessons ———
type Page = { text: ReactNode; pic?: ReactNode };
export type LessonDef = { id: string; part: 'basic' | 'advanced'; title: string; sub: string; pages?: () => Page[]; examples?: { g: Group; fl?: Level }[]; signed?: { kind: 'nb' | 'pb' | 'nn'; g: Group; fl?: Level }[]; subSigned?: { kind: 'sb' | 'nn' | 'mn'; g: Group; fl?: Level }[]; op?: 'sub'; soon?: boolean };
const g = (digits: number, carry: boolean): Group => ({ digits, carry });
const pad = (x: string, n: number) => x.padStart(n, ' ');
const sumNoCarry = (d: number): [number, number] => {
  let a = 0, b = 0;
  for (let k = 0; k < d; k++) { const x = rnd(k === d - 1 ? 1 : 0, 8), y = rnd(k === d - 1 ? 1 : 0, Math.max(k === d - 1 ? 1 : 0, 9 - x - (k === d - 1 ? 1 : 0))); a += x * 10 ** k; b += y * 10 ** k; }
  return [a, b];
};
// the carries of a + b, as a row over the columns ("1" over the column that gets it)
const carryRow = (a: number, b: number, w: number): string => {
  let c = 0, out = '';
  for (let k = 0; k < w; k++) { const s = Math.floor(a / 10 ** k) % 10 + Math.floor(b / 10 ** k) % 10 + c; c = s >= 10 ? 1 : 0; out = (c && k + 1 < w ? '1' : ' ') + out; }
  return out.padStart(w, ' ');
};
export const LESSONS: LessonDef[] = [
  { id: 'a1', part: 'basic', title: 'Units and tens', sub: 'What each digit is worth', pages: () => {
    const t = rnd(2, 8), u = rnd(1, 9), n = t * 10 + u;
    const m = rnd(1, 9) * 100 + rnd(1, 9) * 10 + rnd(1, 9);
    const [ca, cb] = sumNoCarry(2);
    return [
      { text: <>Every number is made of <b>digits</b>. Look at <b>{n}</b>: it has two digits, <b>{t}</b> and <b>{u}</b>.</>, pic: <PlaceNum n={String(n)} names={false} /> },
      { text: <>The digit on the <b>right</b> counts the <U>units</U>: single ones. Here there are <U>{u}</U> units.</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(n)} hi={[0]} /><Blocks t={0} u={u} /></div> },
      { text: <>The digit on its <b>left</b> counts the <T>tens</T>. One ten is <b>10 units</b> put together. Here there are <T>{t}</T> tens.</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(n)} hi={[1]} /><Blocks t={t} u={0} /></div> },
      { text: <><b>{n}</b> is <T>{t} tens</T> and <U>{u} units</U>: {t * 10} + {u} = {n}.</>, pic: <div className="flex flex-col items-center gap-3"><PlaceNum n={String(n)} /><Blocks t={t} u={u} /></div> },
      { text: <>With three digits, the <H>hundreds</H> come next, on the left: <b>10 tens</b> make <b>1 hundred</b>. <b>{m}</b> is <H>{Math.floor(m / 100)} hundreds</H>, <T>{Math.floor(m / 10) % 10} tens</T> and <U>{m % 10} units</U>.</>, pic: <PlaceNum n={String(m)} /> },
      { text: <>When we add, we add <U>units with units</U> and <T>tens with tens</T>. That&apos;s why the numbers stand one under the other, in <b>columns</b>.</>, pic: <MiniColumn a={String(ca)} b={String(cb)} s={String(ca + cb)} /> },
    ];
  } },
  { id: 'a2', part: 'basic', title: 'Adding 1 digit', sub: 'Answers smaller than 10', examples: [{ g: g(1, false) }, { g: g(1, false) }, { g: g(1, false) }], pages: () => {
    const a = rnd(2, 6), b = rnd(1, 9 - a), s = a + b;
    return [
      { text: <><b>Adding</b> means putting things together. Here are <b>{a}</b> dots and <b>{b}</b> dots.</>, pic: <Dots a={a} b={b} /> },
      { text: <>Put them together and count them all: <b>{a} + {b} = {s}</b>.</>, pic: <Dots a={a} b={b} joined /> },
      { text: <>In a column, the numbers stand <b>one under the other</b>, with a line under them. The answer goes <b>under the line</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} /> },
      { text: <>The answer, <b>{s}</b>, is smaller than 10: it has just <b>one digit</b>. Now let&apos;s watch some examples!</>, pic: <PlaceNum n={String(s)} /> },
    ];
  } },
  { id: 'a3', part: 'basic', title: 'Making 10 and more', sub: '1 digit, answers of 10 or more', examples: [{ g: g(1, true) }, { g: g(1, true) }, { g: g(1, true) }], pages: () => {
    const a = rnd(5, 9), b = rnd(10 - a, 9), s = a + b;
    return [
      { text: <>Sometimes the answer is <b>10 or more</b>. Look: <b>{a} + {b}</b>.</>, pic: <Dots a={a} b={b} /> },
      { text: <>Count them: <b>{s}</b>. Ten of them make <T>one ten</T>, and <U>{s - 10}</U> {s - 10 === 1 ? 'is' : 'are'} left over.</>, pic: <div className="flex flex-col items-center gap-3"><Dots a={a} b={b} joined /><Blocks t={1} u={s - 10} /></div> },
      { text: <>So <b>{s}</b> has two digits: <T>1</T> in the <T>tens</T> place and <U>{s - 10}</U> in the <U>units</U> place.</>, pic: <PlaceNum n={String(s)} /> },
      { text: <>In a column: <b>{a} + {b} = {s}</b>. The <T>1</T> of the ten goes <b>in front</b> of the units.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} /> },
    ];
  } },
  { id: 'a4', part: 'basic', title: '2 digits, no carry', sub: 'Column by column, from the right', examples: [{ g: g(2, false) }, { g: g(2, false) }, { g: g(2, false) }], pages: () => {
    const [a, b] = sumNoCarry(2), s = a + b;
    return [
      { text: <>Now two numbers with <b>two digits</b>: <b>{a} + {b}</b>. We add them <b>column by column</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} /> },
      { text: <>Always start on the <b>right</b>, with the <U>units</U>: {a % 10} + {b % 10} = <U>{(a % 10) + (b % 10)}</U>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(s % 10), 2)} hi={0} /> },
      { text: <>Then the <T>tens</T>: {Math.floor(a / 10)} + {Math.floor(b / 10)} = <T>{Math.floor(a / 10) + Math.floor(b / 10)}</T>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} hi={1} /> },
      { text: <>Each column made <b>less than 10</b>, so there is <b>nothing to carry</b>: {a} + {b} = <b>{s}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} /> },
    ];
  } },
  { id: 'a5', part: 'basic', title: '2 digits, with carry', sub: 'Carry 1 to the next column', examples: [{ g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }], pages: () => {
    let a = 0, b = 0;
    do { a = rnd(11, 79); b = rnd(11, 79); } while ((a % 10) + (b % 10) < 10 || Math.floor(a / 10) + Math.floor(b / 10) + 1 >= 10);
    const s = a + b, su = (a % 10) + (b % 10), wrong = (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + (su % 10);
    return [
      { text: <>Now <b>{a} + {b}</b>. Start with the <U>units</U>: {a % 10} + {b % 10} = <b>{su}</b>. That&apos;s <b>10 or more</b>!</>, pic: <MiniColumn a={String(a)} b={String(b)} hi={0} /> },
      { text: <>Write only the <U>{su % 10}</U> under the units, and <C>carry 1</C> ten up, over the <T>tens</T> column.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(s % 10), 2)} carry="1 " hi={0} /> },
      { text: <>Now the <T>tens</T>, with the carried <C>1</C>: {Math.floor(a / 10)} + {Math.floor(b / 10)} + 1 = <T>{Math.floor(s / 10)}</T>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} carry="1 " hi={1} /> },
      { text: <>{a} + {b} = <b>{s}</b>. <b>Never forget the carry!</b> Without it you would get {wrong}, and that is wrong.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(s)} carry="1 " /> },
    ];
  } },
  { id: 'a6', part: 'basic', title: '3 digits', sub: 'Units, tens and hundreds', examples: [{ g: g(3, false) }, { g: g(3, true) }, { g: g(3, true) }], pages: () => {
    let a = 0, b = 0;
    do { a = rnd(101, 899); b = rnd(101, 899); } while (a + b >= 1000 || carryRow(a, b, 3).trim() === '');
    let c = 0, d = 0;
    do { c = rnd(400, 989); d = rnd(400, 989); } while (c + d < 1000);
    return [
      { text: <>Three digits: <U>units</U>, <T>tens</T> and <H>hundreds</H>. The same steps, just <b>one more column</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} /> },
      { text: <>A carry can happen in <b>any column</b>. It always goes <b>one column to the left</b>: {a} + {b} = <b>{a + b}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(a + b)} carry={carryRow(a, b, 3)} /> },
      { text: <>And if the <b>last</b> column makes 10 or more, its carry <b>comes down in front</b> of the answer: {c} + {d} = <b>{c + d}</b>.</>, pic: <MiniColumn a={String(c)} b={String(d)} s={String(c + d)} carry={carryRow(c, d, 3)} /> },
    ];
  } },
  { id: 'a7', part: 'basic', title: 'Big numbers', sub: 'Up to 12 digits', examples: [{ g: g(5, false) }, { g: g(7, true) }, { g: g(12, true) }], pages: () => {
    const big = String(rnd(100000, 999999));
    const a = rnd(10000, 59999), b = rnd(10000, 39999);
    return [
      { text: <>Big numbers, like <b>{big}</b>, have more places: after the <H>hundreds</H> come the <b>thousands</b>, then ten thousands, then hundred thousands…</>, pic: <PlaceNum n={big} /> },
      { text: <>They are added the same way: <b>column by column, from the right</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} colors={false} /> },
      { text: <>Go slowly, <b>one column at a time</b>, and remember <b>every carry</b>: {a} + {b} = <b>{a + b}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(a + b)} carry={carryRow(a, b, 5)} colors={false} /> },
    ];
  } },
  { id: 'a8', part: 'advanced', title: 'Decimal numbers', sub: 'Points one under the other', examples: [{ g: g(2, false), fl: 'beginner' }, { g: g(2, true), fl: 'beginner' }, { g: g(3, true), fl: 'medium' }], pages: () => {
    const xi = rnd(1, 9), xd = rnd(1, 9);
    const a = rnd(11, 59) / 10, b100 = rnd(101, 499);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), S = (a + b100 / 100).toFixed(2);
    return [
      { text: <>A decimal number has a <b>point</b>. <b>{xi}.{xd}</b> means <U>{xi} units</U> and <b style={{ color: TENTHS }}>{xd} tenths</b>: a tenth is one of 10 equal parts of a unit.</>, pic: <PlaceNum n={`${xi}.${xd}`} /> },
      { text: <>To add decimals, put the <b>points one under the other</b>. The point of the answer goes <b>right under them</b>.</>, pic: <MiniColumn a={`${A} `} b={B} /> },
      { text: <><b>{A}</b> has fewer decimals: write <b>0</b> in the empty place. <b>{A}0</b> is the same number as <b>{A}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} /> },
      { text: <>Then add <b>column by column</b>, from the right, as always: {A} + {B} = <b>{S}</b>. A carry can even jump <b>over the point</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={S} /> },
    ];
  } },
  { id: 'a9', part: 'advanced', title: 'Numbers with a minus', sub: 'Below zero: plus and minus signs', examples: [], signed: [{ kind: 'nb', g: g(2, false) }, { kind: 'pb', g: g(2, true) }, { kind: 'nn', g: g(2, true) }], pages: () => {
    const p = -rnd(2, 6), m = rnd(p < -4 ? 5 : 4, 8);
    const s = rnd(2, 5), t = -rnd(s + 2, 9);
    const n1 = rnd(2, 5), n2 = rnd(2, 4);
    const big = rnd(6, 9), small = rnd(2, big - 2);
    return [
      { text: <>Numbers can go <b>below zero</b>. They have a <b style={{ color: MINUS }}>minus</b> in front: <b style={{ color: MINUS }}>{neg(String(-p))}</b> is {-p} steps to the <b>left</b> of 0.</>, pic: <NumberLine at={p} /> },
      { text: <>Adding a <b style={{ color: '#4ade80' }}>positive</b> number moves to the <b>right</b>. <b>{neg(String(-p))} + {m}</b>: start at {neg(String(-p))}, go {m} steps right, and you land on <b>{fmtS(p + m)}</b>.</>, pic: <NumberLine at={p} move={m} /> },
      { text: <>Adding a <b style={{ color: MINUS }}>negative</b> number moves to the <b>left</b>. <b>{s} + ({neg(String(-t))})</b>: start at {s}, go {-t} steps left: <b>{fmtS(s + t)}</b>.</>, pic: <NumberLine at={s} move={t} /> },
      { text: <><b style={{ color: MINUS }}>Same signs</b>: add the numbers and keep the sign. <b>{neg(String(n1))} + ({neg(String(n2))})</b>: {n1} + {n2} = {n1 + n2}, so the answer is <b style={{ color: MINUS }}>{neg(String(n1 + n2))}</b>.</>, pic: <NumberLine at={-n1} move={-n2} /> },
      { text: <><b>Different signs</b>: subtract the smaller number from the bigger one, and the answer gets the sign of the <b>bigger</b> one. <b>{neg(String(big))} + {small}</b>: {big} − {small} = {big - small}, and {big} has the minus: <b style={{ color: MINUS }}>{neg(String(big - small))}</b>.</>, pic: <MiniColumn a={String(big)} b={String(small)} s={String(big - small)} sign="−" /> },
    ];
  } },
  { id: 'a10', part: 'advanced', title: 'Decimals with plus and minus', sub: 'Everything together', examples: [], signed: [{ kind: 'nb', g: g(2, false), fl: 'beginner' }, { kind: 'pb', g: g(2, true), fl: 'medium' }, { kind: 'nn', g: g(2, true), fl: 'beginner' }], pages: () => {
    const h = rnd(1, 4) + 0.5;
    const a = rnd(31, 79) / 10, b100 = rnd(105, 295);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), R = (a - b100 / 100).toFixed(2);
    return [
      { text: <>Decimal numbers can have a <b style={{ color: MINUS }}>minus</b> too: <b style={{ color: MINUS }}>{neg(h.toFixed(1))}</b> is {h.toFixed(1)} steps to the left of 0 — between {neg(String(Math.ceil(h)))} and {neg(String(Math.floor(h)))}.</>, pic: <NumberLine lo={-5} hi={5} step={0.5} at={-h} /> },
      { text: <>The rules don&apos;t change. <b style={{ color: MINUS }}>Same signs</b>: add, and keep the sign. <b>Different signs</b>: subtract the smaller from the bigger, and take the sign of the <b>bigger</b> one.</>, pic: <NumberLine lo={-5} hi={5} step={0.5} at={-h} move={h + 1.5} /> },
      { text: <><b>{neg(A)} + {B}</b>: {A} is bigger, so we work out <b>{A} − {B}</b>. Line up the points and write <b>0</b> in the empty place.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} sign="−" /> },
      { text: <>Column by column, from the right: {A}0 − {B} = <b>{R}</b>. {A} has the minus, so the answer is <b style={{ color: MINUS }}>{neg(R)}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={R} sign="−" /> },
    ];
  } },
];

// ——— (it. 324, Julian) the subtraction lessons, in the same way: Basic (taking away, 2 digits without and with
// borrowing, 3 digits — a 0 that lends too — big numbers), Advanced (decimals, numbers with a minus, decimals with + / −)
const borrowPair = (): [number, number] => { let a = 0, b = 0; do { a = rnd(31, 92); b = rnd(12, a - 10); } while ((a % 10) >= (b % 10) || Math.floor(a / 10) - 1 < Math.floor(b / 10)); return [a, b]; };
export const SUB_LESSONS: LessonDef[] = [
  { id: 's1', part: 'basic', op: 'sub', title: 'Taking away', sub: 'Taking away, 1 digit', examples: [{ g: g(1, false) }, { g: g(1, false) }, { g: g(1, false) }], pages: () => {
    const a = rnd(6, 9), b = rnd(2, a - 2), r = a - b;
    return [
      { text: <><b>Subtracting</b> means <b>taking away</b>. Here are <b>{a}</b> dots.</>, pic: <AwayDots a={a} b={0} /> },
      { text: <>Take <b>{b}</b> of them away. How many are left? Count them: <b>{a} − {b} = {r}</b>.</>, pic: <AwayDots a={a} b={b} left /> },
      { text: <>In a column, the <b>bigger</b> number goes <b>on top</b>, the one we take away under it, and the answer under the line.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="−" /> },
      { text: <>The <b>minus</b> sign means take away. Now let&apos;s watch some examples!</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="−" colors={false} /> },
    ];
  } },
  { id: 's2', part: 'basic', op: 'sub', title: '2 digits, no borrowing', sub: 'Column by column, from the right', examples: [{ g: g(2, false) }, { g: g(2, false) }, { g: g(2, false) }], pages: () => {
    let a = 0, b = 0; do { a = rnd(35, 98); b = rnd(11, a - 11); } while ((a % 10) < (b % 10));
    const r = a - b;
    return [
      { text: <>Now <b>{a} − {b}</b>. Two digits: we subtract <b>column by column</b>, starting on the right.</>, pic: <MiniColumn a={String(a)} b={String(b)} sign="−" /> },
      { text: <>First the <U>units</U>: {a % 10} − {b % 10} = <U>{(a % 10) - (b % 10)}</U>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={pad(String(r % 10), 2)} hi={0} sign="−" /> },
      { text: <>Then the <T>tens</T>: {Math.floor(a / 10)} − {Math.floor(b / 10)} = <T>{Math.floor(a / 10) - Math.floor(b / 10)}</T>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r).padStart(2, ' ')} hi={1} sign="−" /> },
      { text: <>Every top digit was <b>bigger</b> than the one under it, so <b>no borrowing</b>: {a} − {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} sign="−" /> },
    ];
  } },
  { id: 's3', part: 'basic', op: 'sub', title: '2 digits, with borrowing', sub: 'Borrow 1 from the next column', examples: [{ g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }, { g: g(2, true) }], pages: () => {
    const [a, b] = borrowPair(), r = a - b, at = Math.floor(a / 10), au = a % 10;
    const wrong = (at - Math.floor(b / 10)) * 10 + Math.abs(au - (b % 10));
    return [
      { text: <>Now <b>{a} − {b}</b>. The <U>units</U>: {au} − {b % 10}? <b>{au}</b> is <b>smaller</b> than {b % 10}: we can&apos;t take it away!</>, pic: <MiniColumn a={String(a)} b={String(b)} hi={0} sign="−" /> },
      { text: <>So we <b style={{ color: '#ff6b6b' }}>borrow</b> 1 ten from the <T>tens</T>: the {at} tens become <b style={{ color: '#ff6b6b' }}>{at - 1}</b>, and the {au} units become <b style={{ color: '#ff6b6b' }}>{au + 10}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} fix={{ 1: String(at - 1), 0: String(au + 10) }} hi={0} sign="−" /> },
      { text: <>Now it works: {au + 10} − {b % 10} = <U>{r % 10}</U>. Then the tens: {at - 1} − {Math.floor(b / 10)} = <T>{Math.floor(r / 10)}</T>. So {a} − {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} fix={{ 1: String(at - 1), 0: String(au + 10) }} sign="−" /> },
      { text: <><b>Never turn the digits round!</b> Taking {au} from {b % 10} instead would give {wrong}, and that is wrong.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(r)} fix={{ 1: String(at - 1), 0: String(au + 10) }} sign="−" colors={false} /> },
    ];
  } },
  { id: 's4', part: 'basic', op: 'sub', title: '3 digits', sub: 'Units, tens and hundreds', examples: [{ g: g(3, false) }, { g: g(3, true) }, { g: g(3, true) }], pages: () => {
    const h = rnd(4, 9), u = rnd(0, 4), b1 = rnd(1, h - 2), b2 = rnd(1, 9), b3 = rnd(u + 1, 9);
    const a = h * 100 + u, b = b1 * 100 + b2 * 10 + b3, r = a - b;
    return [
      { text: <>Three digits: <U>units</U>, <T>tens</T> and <H>hundreds</H>. The same steps, just <b>one more column</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} sign="−" /> },
      { text: <>You can borrow in <b>any column</b>, always from the column on its <b>left</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} hi={0} sign="−" /> },
      { text: <>And if that column has a <b>0</b>? It borrows first from the next one: the {h} hundreds become <b style={{ color: '#ff6b6b' }}>{h - 1}</b>, the 0 tens become <b style={{ color: '#ff6b6b' }}>9</b>, and the units get <b style={{ color: '#ff6b6b' }}>{u + 10}</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} fix={{ 2: String(h - 1), 1: '9', 0: String(u + 10) }} sign="−" /> },
      { text: <>Then column by column, as always: {a} − {b} = <b>{r}</b>.</>, pic: <MiniColumn a={String(a).padStart(3, '0')} b={String(b)} s={String(r).padStart(3, ' ')} fix={{ 2: String(h - 1), 1: '9', 0: String(u + 10) }} sign="−" /> },
    ];
  } },
  { id: 's5', part: 'basic', op: 'sub', title: 'Big numbers', sub: 'Up to 12 digits', examples: [{ g: g(5, false) }, { g: g(7, true) }, { g: g(12, true) }], pages: () => {
    const a = rnd(50000, 99999), b = rnd(10000, a - 10000);
    return [
      { text: <>Big numbers are subtracted the same way: <b>column by column, from the right</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} sign="−" colors={false} /> },
      { text: <>Go slowly, <b>one column at a time</b>, and borrow whenever the top digit is <b>smaller</b>: {a} − {b} = <b>{a - b}</b>.</>, pic: <MiniColumn a={String(a)} b={String(b)} s={String(a - b)} sign="−" colors={false} /> },
    ];
  } },
  { id: 's6', part: 'advanced', op: 'sub', title: 'Decimal numbers', sub: 'Points one under the other', examples: [{ g: g(2, false), fl: 'beginner' }, { g: g(2, true), fl: 'beginner' }, { g: g(3, true), fl: 'medium' }], pages: () => {
    const a = rnd(51, 98) / 10, b100 = rnd(105, Math.round(a * 100) - 110);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), R = (a - b100 / 100).toFixed(2);
    return [
      { text: <>To subtract decimals, put the <b>points one under the other</b>. The point of the answer goes <b>right under them</b>.</>, pic: <MiniColumn a={`${A} `} b={B} sign="−" /> },
      { text: <><b>{A}</b> has fewer decimals: write <b>0</b> in the empty place. <b>{A}0</b> is the same number.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} sign="−" /> },
      { text: <>Then subtract <b>column by column</b>, borrowing when you need to, even <b>over the point</b>: {A} − {B} = <b>{R}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={R} sign="−" /> },
    ];
  } },
  { id: 's7', part: 'advanced', op: 'sub', title: 'Numbers with a minus', sub: 'Below zero: plus and minus signs', examples: [], subSigned: [{ kind: 'sb', g: g(2, false) }, { kind: 'nn', g: g(2, true) }, { kind: 'mn', g: g(2, false) }], pages: () => {
    const s = rnd(2, 4), t = rnd(s + 2, 8);
    const p = -rnd(2, 5), q = rnd(2, 4);
    const x = rnd(1, 4), y = rnd(2, 5);
    return [
      { text: <>Subtracting moves to the <b>left</b> on the number line. <b>{s} − {t}</b>: start at {s}, go {t} steps left, and you land <b>below zero</b>: <b style={{ color: MINUS }}>{fmtS(s - t)}</b>.</>, pic: <NumberLine at={s} move={-t} /> },
      { text: <>A trick: <b>subtracting</b> a number is the same as <b>adding its opposite</b>. {s} − {t} is the same as <b>{s} + ({neg(String(t))})</b>. Then the rules of adding work.</>, pic: <NumberLine at={s} move={-t} /> },
      { text: <><b>{fmtS(p)} − {q}</b> = <b>{fmtS(p)} + ({neg(String(q))})</b>: same signs, so add {-p} + {q} and keep the minus: <b style={{ color: MINUS }}>{fmtS(p - q)}</b>.</>, pic: <NumberLine at={p} move={-q} /> },
      { text: <>Taking away a <b>negative</b> number: the two minuses make a <b>plus</b>. <b>{x} − ({neg(String(y))})</b> = <b>{x} + {y}</b> = <b>{x + y}</b>, to the right.</>, pic: <NumberLine at={x} move={y} /> },
    ];
  } },
  { id: 's8', part: 'advanced', op: 'sub', title: 'Decimals with plus and minus', sub: 'Everything together', examples: [], subSigned: [{ kind: 'sb', g: g(2, false), fl: 'beginner' }, { kind: 'nn', g: g(2, true), fl: 'beginner' }, { kind: 'mn', g: g(2, true), fl: 'medium' }], pages: () => {
    const a = rnd(11, 39) / 10, b100 = rnd(105, 245);
    const A = a.toFixed(1), B = (b100 / 100).toFixed(2), S = (a + b100 / 100).toFixed(2);
    return [
      { text: <>Decimal numbers follow the same rules. First turn the subtraction into an <b>addition of the opposite</b>: <b>{neg(A)} − {B}</b> = <b>{neg(A)} + ({neg(B)})</b>.</>, pic: <NumberLine lo={-5} hi={5} step={0.5} at={-a} move={-Math.min(b100 / 100, 5 - a)} /> },
      { text: <>Same signs: <b>add</b> {A} + {B} — points one under the other, with a <b>0</b> written in the empty place.</>, pic: <MiniColumn a={`${A}0`} b={B} ghost={[0]} /> },
      { text: <>{A}0 + {B} = {S}, and the answer keeps the minus: <b style={{ color: MINUS }}>{neg(S)}</b>.</>, pic: <MiniColumn a={`${A}0`} b={B} s={S} /> },
    ];
  } },
];
// the lessons of an operation (none yet: multiplication, division, fractions)
export const lessonsOf = (op: string): LessonDef[] | null => (op === 'addition' ? LESSONS : op === 'subtraction' ? SUB_LESSONS : null);

// ——— what is done (remembered) ———
const LESSONS_KEY = 'math-explorer-lessons';
type Progress = Record<string, { learn?: boolean; show?: boolean; try?: boolean }>;
const loadProgress = (): Progress => { try { return JSON.parse(localStorage.getItem(LESSONS_KEY) ?? '{}') as Progress; } catch { return {}; } };

export type LessonsState = ReturnType<typeof useLessons>;
export function useLessons() {
  const [open, setOpen] = useState<number | null>(null);
  const [part, setPart] = useState<'learn' | 'show' | 'try'>('learn');
  // (a new seed: new random numbers — in the pictures and the examples)
  const [seed, setSeed] = useState(1);
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => { setProgress(loadProgress()); }, []);
  const mark = useCallback((id: string, what: 'learn' | 'show' | 'try') => {
    setProgress(p => {
      if (p[id]?.[what]) return p;
      const next = { ...p, [id]: { ...p[id], [what]: true } };
      try { localStorage.setItem(LESSONS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);
  const openLesson = useCallback((i: number, at: 'learn' | 'show' | 'try' = 'learn') => { if (!lessonsTour.on) voiceHush(); setOpen(i); setPart(at); setSeed(x => x + 1); }, []);
  const close = useCallback(() => { if (!lessonsTour.on) voiceHush(); setOpen(null); }, []);
  useEffect(() => { lessonsTour.open = openLesson; lessonsTour.close = close; lessonsTour.now = { open, part }; });
  return { open, part, setPart, seed, setSeed, progress, mark, openLesson, close };
}

// ——— Learn: the pictures one by one, each with its words ———
const LEARN_KEY = 700_000;
function Learn({ def, seed, onEnd, endLabel }: { def: LessonDef; seed: number; onEnd: () => void; endLabel: string }): ReactElement {
  const [pages] = useState(() => def.pages?.() ?? []);
  const [p, setP] = useState(0);
  const page = pages[p];
  const plain = nodeText(page?.text);
  const voiceOn = useVoiceOn();
  const pg = useVoiceProg();
  const key = LEARN_KEY + (seed % 100) * 100 + p;
  // (the page's words all said — or, with the voice off, 1.5s for reading them: Next glows)
  const [heardAt, setHeardAt] = useState(-1);
  const heard = heardAt === p;
  useEffect(() => {
    let live = true;
    if (!voiceOn || lessonsTour.on) { const id = window.setTimeout(() => { if (live) setHeardAt(p); }, 1500); return () => { live = false; window.clearTimeout(id); }; }
    voiceResume();
    const { done } = voiceSay(plain, key);
    void done.then(() => { if (live) setHeardAt(p); });
    return () => { live = false; };
  // (a new page, the voice turned on)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, voiceOn]);
  useEffect(() => () => { if (!lessonsTour.on) voiceHush(); }, []);
  const last = p === pages.length - 1;
  const go = (to: number) => { voiceHush(); setP(to); };
  const bottomRef = useRef<HTMLDivElement>(null);
  // (the balloon and « Back / Next » in view: on a phone held sideways they can be under the frame's edge — after the
  // picture has grown in)
  useEffect(() => {
    const id = window.setTimeout(() => bottomRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 450);
    return () => window.clearTimeout(id);
  }, [p]);
  if (!page) return <></>;
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div key={`pic${p}`} data-lesson-pic className="animate-dialog-in flex justify-center items-center min-h-[7rem] land:min-h-[5.5rem] py-2 rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-x-auto">
        {/* (bigger where there is room: tablet / desktop) */}
        <div className="desk:[zoom:1.35] land:[zoom:0.8]">{page.pic}</div>
      </div>
      <div ref={bottomRef} className="flex flex-col gap-3 sm:gap-4">
      <div data-lesson-balloon className="relative self-center w-fit max-w-full sm:max-w-[36rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[4.6rem] py-[0.55rem] max-sm:pb-[2.4rem] text-[1rem] sm:text-[1.15rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)] [&_b:not([style])]:text-[#00ccff]" role="status" aria-live="polite">
        <VoiceControls on={voiceOn} up onPicked={() => { voiceResume(); voiceSay(plain, key); }} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 z-10" />
        <span key={p} className="animate-text-in block [text-wrap:pretty]">{voiceOn ? markSaid(page.text, plain, saidMarker(plain, pg, key, voiceOn)) : page.text}</span>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button type="button" data-lesson-prev className={`${SHOW_ME} ${TIGHT}`} disabled={p === 0} onClick={() => go(p - 1)}>« Back</button>
        <span className="flex items-center gap-1.5" aria-label={`Picture ${p + 1} of ${pages.length}`}>
          {pages.map((_, k) => <span key={k} className={`block rounded-full transition-all duration-300 ${k === p ? 'w-4 h-2 bg-violet-400' : k < p ? 'w-2 h-2 bg-violet-400/60' : 'w-2 h-2 bg-zinc-600'}`} />)}
        </span>
        <button type="button" data-lesson-next-page className={`${RESUME} ${TIGHT} ${heard ? 'animate-[playHint_1.6s_ease-in-out_infinite]' : ''}`} onClick={() => (last ? onEnd() : go(p + 1))}>{last ? endLabel : 'Next »'}</button>
      </div>
      </div>
    </div>
  );
}

// ——— the list ———
function Card({ def, n, done, here, onOpen }: { def: LessonDef; n: number; done: { learn?: boolean; show?: boolean; try?: boolean }; here: boolean; onOpen: () => void }): ReactElement {
  const tick = (on: boolean | undefined, label: string) => (
    <span className={`whitespace-nowrap rounded-full border px-1.5 py-px text-[0.62rem] font-bold uppercase tracking-wide ${on ? 'border-[#00994c] bg-[#00994c]/25 text-[#4ade80]' : 'border-zinc-700 text-zinc-500'}`}>{on ? '✓ ' : ''}{label}</span>
  );
  const inner = (
    <>
      <span className={`shrink-0 flex items-center justify-center w-[2.1rem] h-[2.1rem] rounded-full text-[1rem] font-black ${def.soon ? 'bg-zinc-800 text-zinc-500' : 'bg-violet-500/25 text-violet-200 border border-violet-400/60'}`}>{n}</span>
      <span className="flex flex-col items-start gap-1 min-w-0 text-left">
        <span className={`text-[0.98rem] font-black leading-tight ${def.soon ? 'text-zinc-400' : 'text-white'}`}>{def.title}</span>
        <span className="text-[0.78rem] leading-tight text-zinc-400">{def.sub}</span>
        <span className="flex flex-wrap gap-1">
          {def.soon ? <span className="rounded-full border border-amber-500/60 px-1.5 py-px text-[0.62rem] font-bold uppercase tracking-wide text-amber-300">Coming next</span>
            : <>{tick(done.learn, 'Learn')}{def.examples && tick(done.show, 'Show me')}{def.examples && tick(done.try, 'Try it')}{here && <span className="rounded-full bg-violet-500 px-1.5 py-px text-[0.62rem] font-black uppercase tracking-wide text-white">Start here</span>}</>}
        </span>
      </span>
    </>
  );
  return def.soon ? (
    <div data-lesson-card={def.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/30 opacity-80">{inner}</div>
  ) : (
    <button type="button" data-lesson-card={def.id} onClick={onOpen} className={`flex items-center gap-3 p-2.5 rounded-xl border bg-zinc-950/40 cursor-pointer transition-[background-color,box-shadow,translate] duration-200 hover:bg-zinc-800/60 hover:-translate-y-px ${here ? 'border-violet-400 shadow-[0_0_14px_rgba(139,92,246,0.35)]' : 'border-zinc-700'}`}>{inner}</button>
  );
}

// the lessons inside the frame: the list, or one lesson (Learn / Show me)
export function LessonsView({ ls, op, opLabel, onAddition }: { ls: LessonsState; op: string; opLabel: string; onAddition?: () => void }): ReactElement {
  const list = lessonsOf(op) ?? LESSONS;
  const sub = op === 'subtraction';
  // (it. 324) the tour's Try it: a lesson with two digits and a carry / borrow
  lessonsTour.tryAt = sub ? 2 : 4;
  const firstOpen = list.findIndex(d => !d.soon && !(ls.progress[d.id]?.learn && (!d.examples || (ls.progress[d.id]?.show && ls.progress[d.id]?.try))));
  if (onAddition || !lessonsOf(op)) return (
    <div className="flex flex-col items-start gap-3 py-2">
      <p className="text-[1rem] text-zinc-300">Lessons for <b className="text-white">{opLabel}</b> are coming soon. Start with the <b className="text-[#66ffff]">Addition</b> lessons.</p>
      <button type="button" className={`${RESUME} ${TIGHT}`} onClick={() => onAddition?.()}>Addition lessons</button>
    </div>
  );
  if (ls.open === null) return (
    <div className="animate-demo-in flex flex-col gap-4">
      <p className="text-[0.95rem] sm:text-[1.05rem] text-zinc-300 leading-relaxed">Learn to {sub ? 'subtract' : 'add'} <b className="text-white">step by step</b>, from the very beginning. Each lesson: <b className="text-violet-300">Learn</b>, then <b className="text-violet-300">Show me</b> examples, then <b className="text-violet-300">Try it</b> yourself.</p>
      {(['basic', 'advanced'] as const).map(part => (
        <section key={part} className="flex flex-col gap-2">
          <h3 className="text-[0.8rem] font-black uppercase tracking-[0.18em]" style={{ color: part === 'basic' ? LESSON_COLOR : '#f0abfc' }}>{part === 'basic' ? 'Basic' : 'Advanced'}{part === 'advanced' && <span className="ml-2 normal-case tracking-normal font-semibold text-zinc-500">when Basic is done</span>}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {list.map((d, i) => d.part === part && <Card key={d.id} def={d} n={i + 1} done={ls.progress[d.id] ?? {}} here={i === firstOpen} onOpen={() => ls.openLesson(i)} />)}
          </div>
        </section>
      ))}
    </div>
  );
  return <Lesson ls={ls} list={list} />;
}

function Lesson({ ls, list }: { ls: LessonsState; list: LessonDef[] }): ReactElement {
  const i = Math.min(ls.open ?? 0, list.length - 1);
  const def = list[i];
  const nextI = list.findIndex((d, k) => k > i && !d.soon);
  // (new random ones each time: Show me's examples, and each round of Try it — 3 exercises)
  const makeQs = useCallback((): Question[] => {
    if (def.signed) { const used = new Set<string>(); return def.signed.map(x => signedExample(x.kind, x.g, x.fl, used)); }
    if (def.subSigned) { const used = new Set<string>(); return def.subSigned.map(x => signedSubExample(x.kind, x.g, x.fl, used)); }
    if (def.op === 'sub') return def.examples ? subExamples(def.examples) : [];
    return def.examples ? makeExamples(def.examples) : [];
  }, [def]);
  const examples = useMemo(() => makeQs(), [makeQs, ls.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const makeTry = useCallback(() => makeQs().slice(0, 3), [makeQs]);
  const { mark, setPart, setSeed, openLesson, close } = ls;
  const t = useMemo(() => ({ demo: examples, endDemo: close, level: 'beginner', start: () => {} }) as unknown as AdditionTest, [examples, close]);
  const onShowDone = useCallback(() => mark(def.id, 'show'), [mark, def.id]);
  const tab = (on: boolean, n: number, label: string, go?: () => void, soon = false) => (
    <button type="button" data-lesson-tab={label} onClick={go} disabled={soon}
      className={`${soon ? 'max-sm:hidden' : ''} flex items-center gap-1.5 h-8 pl-1 pr-2.5 rounded-full border text-[0.72rem] font-black uppercase tracking-wider transition-colors duration-200 ${on ? 'border-violet-400 bg-violet-500/30 text-white' : soon ? 'border-zinc-800 text-zinc-600 cursor-default' : 'border-zinc-700 text-zinc-300 cursor-pointer hover:bg-zinc-800/70'}`}>
      <span className={`flex items-center justify-center w-6 h-6 rounded-full text-[0.75rem] ${on ? 'bg-violet-400 text-zinc-950' : 'bg-zinc-800'}`}>{n}</span>{label}{soon && <span className="normal-case tracking-normal font-semibold text-zinc-600">soon</span>}
    </button>
  );
  const nextLabel = nextI >= 0 ? 'Next lesson »' : 'All lessons';
  const toNext = () => (nextI >= 0 ? openLesson(nextI) : close());
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.1em]" style={{ color: LESSON_COLOR }}>Lesson {i + 1} · {def.title}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {tab(ls.part === 'learn', 1, 'Learn', () => { voiceHush(); setPart('learn'); setSeed(x => x + 1); })}
          {def.examples && tab(ls.part === 'show', 2, 'Show me', () => { voiceHush(); setPart('show'); setSeed(x => x + 1); })}
          {def.examples && tab(ls.part === 'try', 3, 'Try it', () => { voiceHush(); setPart('try'); setSeed(x => x + 1); })}
        </div>
      </div>
      {ls.part === 'learn' ? (
        <Learn key={`l${ls.seed}`} def={def} seed={ls.seed} endLabel={def.examples ? 'Show me »' : nextLabel}
          onEnd={() => { mark(def.id, 'learn'); if (def.examples) { voiceHush(); setPart('show'); setSeed(x => x + 1); } else toNext(); }} />
      ) : (
        ls.part === 'show' ? (
        <Demo key={`d${ls.seed}`} t={t} lesson={{ title: 'Show me: examples', color: LESSON_COLOR, onMore: () => { voiceHush(); setSeed(x => x + 1); }, next: { label: 'Try it »', go: () => { voiceHush(); setPart('try'); setSeed(x => x + 1); } }, onDone: onShowDone }} />
        ) : (
        <TryIt key={`t${ls.seed}`} make={makeTry} onFinish={() => mark(def.id, 'try')} next={{ label: nextLabel, go: toNext }} word={def.op === 'sub' ? 'subtractions' : 'additions'} />
        )
      )}
    </div>
  );
}

// back from a lesson while its examples play: asked first
export function LeaveLessonDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }): ReactElement {
  return (
    <TestDialog id="leave-lesson" title="Leave this lesson?" oneLine onClose={onStay} ok={onLeave} okLabel="Yes" closeLabel="No">
      <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">The examples stop and you go back to the <b className="text-[#66ffff]">lessons</b>. You can come back to it anytime.</p>
    </TestDialog>
  );
}
