"use client";

import { type CSSProperties, type ReactElement } from 'react';
import { mul2Widths, type Question } from '../model/additionModel';
import { AnswerRow, Frac, FracLine, Mul2Column } from '../testUi';
import { type DemoStep } from './core';
// the board of a step (× 2 digits, division, fractions)
export const demoBox = (v: string | undefined, pop: boolean, attr: Record<string, string>, w = 'var(--sq)') => (
  <span {...attr} className="relative inline-flex items-center justify-center shrink-0 bg-zinc-950 border border-[#8fa9bf] rounded-[0.12em] leading-none" style={{ width: w, height: 'var(--sq)' }}>
    {v ? <span key={v} className={`flex items-center justify-center w-[calc(100%-0.1em)] h-[calc(100%-0.1em)] rounded-[0.1em] text-[#33ffff] ${pop ? 'animate-grow-in-fade' : ''} ${v === '1' ? 'font-sans' : ''}`} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}>{v}</span> : null}
  </span>
);
export function DemoPane({ q, s, pops, cols, dense }: { q: Question; s: DemoStep; pops: Set<string>; cols: number; dense: boolean }): ReactElement {
  const p = s.pane ?? {};
  if (q.op === 'mul') {
    const w = mul2Widths(q);
    const row = (key: 'p1' | 'p2' | 'sum', n: number) => (
      <span data-demo-row={key} className="block"><AnswerRow n={n} cell={k => demoCell(p[key]?.[k] ?? '', pops.has(`${key}-${k}`), false, '', false, k)} /></span>
    );
    return <Mul2Column q={q} cols={cols} pad="3.2rem" dense={dense} p1={row('p1', w.p1)} p2={row('p2', w.p2)} sum={row('sum', w.sum)} />;
  }
  if (q.op === 'div') {
    const A = String(q.a), rows = p.rows ?? [];
    const n = A.length + String(q.b).length + String(Math.floor(q.a / q.b)).length * 1.3 + (q.dm ? 8 : 6);
    return (
      // (held sideways, the screen is low: the long division smaller and its lines closer, so its top stays in view)
      <div className="font-mono font-black leading-[1.3] land:leading-[1.04] [--dfs:1.9rem] land:[--dfs:1.3rem] text-[#cbe1e7] tabular-nums" style={{ fontSize: `min(var(--dfs), calc((100cqw - 1rem) / ${(n * 0.72).toFixed(2)}))`, '--sq': '1.05em' } as unknown as CSSProperties}>
        <div className="flex items-center gap-x-[0.3em] whitespace-pre">
          <span data-demo-dividend className="pl-[1ch]">{A}{p.dz ? <span className="text-zinc-400">.{'0'.repeat(p.dz)}</span> : null}</span>
          <span className="text-cyan-400">÷</span><span>{q.b}</span><span className="text-cyan-400">=</span>
          <span data-demo-answer className="inline-flex items-center gap-[0.12em]">
            {(p.qd ?? []).map((v, k) => <span key={k} className="contents">{demoBox(v, pops.has(`qd-${k}`), { 'data-demo-qd': String(k) })}</span>)}
            {q.dm ? (<>
              <span aria-hidden="true" className="self-end mb-[0.08em] mx-[0.04em] w-[0.18em] h-[0.18em] rounded-full bg-[#cbe1e7]" />
              {(p.dd ?? []).map((v, k) => <span key={k} className="contents">{demoBox(v, pops.has(`dd-${k}`), { 'data-demo-dd': String(k) })}</span>)}
            </>) : (<>
              <span className="ml-[0.3em] mr-[0.15em] font-sans text-[0.75em] text-[#ffb84d]">r</span>
              {demoBox(p.rem, pops.has('rem'), { 'data-demo-rem': '' })}
            </>)}
          </span>
        </div>
        {rows.map((r, k) => (r.line
          ? <div key={k} aria-hidden="true" className="h-[0.12em] rounded-full bg-zinc-500 my-[0.08em] land:my-[0.03em]" style={{ marginLeft: `${1 + r.col - r.line + 1}ch`, width: `${r.line}ch` }} />
          : <div key={k} data-demo-work={k} className="relative animate-text-in whitespace-pre" style={{ paddingLeft: `${1 + r.col - r.t.length + 1}ch` }}>
              {r.minus && <span className="absolute text-cyan-400" style={{ left: `${r.col - r.t.length + 1}ch` }}>−</span>}{r.t}
            </div>))}
      </div>
    );
  }
  // fractions (it. 313: the work rows come ready in the step — pane.wr)
  const box = (v: string | undefined, key: 'an' | 'ad') => demoBox(v, pops.has(key), { 'data-demo-fa': key === 'an' ? 'n' : 'd' }, '2.1em');
  return (
    <div className="flex flex-col gap-3">
      <span data-demo-fracs className="inline-block w-fit" style={{ '--sq': '1.05em' } as unknown as CSSProperties}><FracLine q={q} answer={<span data-demo-answer className="inline-flex items-center gap-x-[0.1em]">{p.asg ? <span className={p.asg === '−' ? 'text-[#ff6b6b]' : 'text-[#6be83f]'}>{p.asg}</span> : null}<Frac n={box(p.an, 'an')} d={box(p.ad, 'ad')} /></span>} /></span>
      <div className="flex flex-col gap-2 font-black text-[#cbe1e7] tabular-nums" style={{ fontSize: 'min(1.5rem, calc((100cqw - 1rem) / 11))' }}>
        {(p.wr ?? []).map((r, k) => <div key={k} data-demo-work={k} className="animate-text-in flex flex-wrap items-center gap-x-[0.35em] gap-y-1 w-fit">{r}</div>)}
      </div>
    </div>
  );
}
// a box of the demo: as in the test (amber digits, green-edged carry boxes, dashed 0s), only shown — `pop`: just written
// (`aim`: the place the last carry comes down into, lit while it comes)
// (Julian, it. 211) the answer's digits a little smaller than their box: ~2px between the digit's top and the box's
// top, and between its foot and the box's bottom — sized by zoom in Demo (a digit is ~0.753 of its font size high; a
// smaller font size would be held up by Julian's minimum font size in tiny boxes), nudged 0.019em down (the font sets
// its digits a little high); the boxes' edges lighter (#8fa9bf)
export const demoCell = (v: string, pop: boolean, locked: boolean, mark = '', aim = false, k = 0) => (
  <span data-demo-cell={k} className={`flex items-center justify-center w-full h-full bg-zinc-950 border rounded-[0.12em] leading-none transition-colors duration-300 ${mark === 'wrong' && v ? 'border-[#c80453] text-[#ff5c93] shadow-[0_0_10px_rgba(200,4,83,0.5)]' : mark === 'ok' && v ? 'border-[#00994c] text-[#4ade80] shadow-[0_0_10px_rgba(0,153,76,0.5)]' : aim ? 'border-dashed border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.55)]' : locked && !v ? 'border-dashed border-zinc-700 text-amber-200' : 'border-[#8fa9bf] text-amber-200'}`}>
    {/* (Julian) the digit written, white: it grows out of the middle of the box on a #2288aa tile, a little past its size,
        settles, then the tile fades away and the digit stays, white on the black box (in the mistake: a red tile when
        wrong, a green one when found right — they stay) */}
    {v && (
      <span key={v} className={`flex items-center justify-center w-[calc(100%-0.1em)] h-[calc(100%-0.1em)] rounded-[0.1em] ${mark ? 'text-white' : 'text-[#33ffff]'} ${mark === 'wrong'
        ? 'bg-linear-[160deg,#ff8fb3_0%,#e0336f_55%,#a3123f_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.25),0_0_8px_rgba(0,0,0,0.35)]'
        : mark === 'ok'
          ? 'bg-linear-[160deg,#33c266_0%,#009933_50%,#006b24_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.25),0_0_8px_rgba(0,0,0,0.35)]'
          : ''} ${pop ? (mark ? 'animate-grow-in' : 'animate-grow-in-fade') : ''} ${v === '1' ? 'font-sans' : ''}`}
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}><span data-digit={mark === 'ok' ? 'ok' : ''} className="leading-none translate-y-[0.019em]">{v}</span></span>
    )}
  </span>
);

