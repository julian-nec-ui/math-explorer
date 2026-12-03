"use client";

// (it. 339, Julian) Try it for division and fractions: the same Try it (TryIt.tsx: the balloon asks, the keypad
// answers, a miss explains, a second miss writes it in), with a plan and a board of their own.
// Division: from the left, step by step — each step a number (what was left, the next digit brought down beside it):
// how many times b goes into it (a digit of the answer) and what is left; at the end the remainder, or (decimals) a 0
// brought down after the point, up to 3 digits. Fractions: the numbers are written whole (a box as wide as the number;
// the keypad fills it, then it is checked): the common bottom, each top made bigger, the tops added / subtracted (or
// top × top, bottom × bottom; for : the second turned round), the sign, and the answer made simpler.
import { type ReactElement, type ReactNode } from 'react';
import { fopOf, type Question } from './additionModel';

export type NumAsk = { kind: 'num'; id: string; expect: number; say: ReactNode; why: ReactNode };
export type ChoiceAsk = { kind: 'choice'; options: string[]; expect: number; say: ReactNode; why: ReactNode; id?: string };
const DIVIDE = '#fbbf24', REM = '#ffb84d', MINUS = '#ff6b9a', GOOD = '#4ade80', TOP2 = '#f472b6';
const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
const D = () => <b style={{ color: DIVIDE }}>:</b>;

// ——— division ———
// the steps: `take` the number divided at that step, `q` its digit of the answer, `r` what is left, `dec` after the
// point; `merged` the first step took two digits (the first was smaller than b)
export type DivStep = { take: number; q: number; r: number; dec: boolean; merged: boolean; down: string };
export function divSteps(q: Question): DivStep[] {
  const steps: DivStep[] = [], A = String(q.a), b = q.b;
  let cur = 0, started = false, merged = false;
  for (let i = 0; i < A.length; i++) {
    cur = cur * 10 + Number(A[i]);
    if (!started && cur < b && i < A.length - 1) { merged = true; continue; }
    const d = Math.floor(cur / b);
    steps.push({ take: cur, q: d, r: cur - d * b, dec: false, merged: !started && merged, down: A[i] });
    started = true; cur -= d * b;
  }
  if (q.dm && cur) for (let k = 0; k < 3 && cur; k++) { cur *= 10; const d = Math.floor(cur / b); steps.push({ take: cur, q: d, r: cur - d * b, dec: true, merged: false, down: '0' }); cur -= d * b; }
  return steps;
}
export function planDiv(q: Question): (NumAsk | ChoiceAsk)[] {
  const steps = divSteps(q), b = q.b, asks: (NumAsk | ChoiceAsk)[] = [];
  steps.forEach((s, i) => {
    const prev = steps[i - 1], more = i < steps.length - 1;
    const intro = i === 0
      ? (s.merged ? <>Let&apos;s divide <b>{q.a} <D /> {b}</b>. The first digit is smaller than {b}, so we take <b>{s.take}</b>. </> : <>Let&apos;s divide <b>{q.a} <D /> {b}</b>, from the left. First <b>{s.take}</b>. </>)
      : s.dec && !prev.dec ? <>No digits left, but something is: put a <b>point</b> in the answer and bring down a <b>0</b>: <b>{s.take}</b>. </>
      : <>Bring down the <b>{s.down}</b> next to the <b style={{ color: REM }}>{prev.r}</b>: <b>{s.take}</b>. </>;
    asks.push({ kind: 'num', id: `q${i}`, expect: s.q,
      say: <>{intro}How many times does <b>{b}</b> go into <b>{s.take}</b>? <b>{s.take} <D /> {b}</b> = ?</>,
      why: <>{b} × <b>{s.q}</b> = {s.q * b}{s.r ? <>, and {b} × {s.q + 1} = {(s.q + 1) * b} is more than {s.take}</> : null}: <b>{s.take} <D /> {b} = {s.q}</b>.</> });
    if (s.r && (more || (!q.dm))) {
      asks.push({ kind: 'num', id: more ? `l${i}` : 'rem', expect: s.r,
        say: more ? <>{b} × {s.q} = {s.q * b}. What is <b style={{ color: REM }}>left</b>? <b>{s.take} − {s.q * b}</b> = ?</> : <>{b} × {s.q} = {s.q * b}. There are no more digits: what is the <b style={{ color: REM }}>remainder</b>? <b>{s.take} − {s.q * b}</b> = ?</>,
        why: <>{s.take} − {s.q * b} = <b style={{ color: REM }}>{s.r}</b>{more ? '' : <>: it is smaller than {b}, so it is the remainder</>}.</> });
    }
  });
  return asks;
}
// the answer as written: "18 r 2", "2.25"
export function divAnswer(q: Question): string {
  const steps = divSteps(q);
  let s = String(Number(steps.filter(x => !x.dec).map(x => x.q).join('')));
  if (steps.some(x => x.dec)) s += '.' + steps.filter(x => x.dec).map(x => x.q).join('');
  const last = steps[steps.length - 1];
  return !q.dm && last.r ? `${s} r ${last.r}` : s;
}

// a box for a whole number: as wide as its digits; the digits typed so far, or the answer once given
export function NumBox({ v, len, on, flash, color = '#33ffff', small = false, id }: { v: string | null; len: number; on: boolean; flash: boolean; color?: string; small?: boolean; id?: string }): ReactElement {
  return (
    <span data-try-num={id} className={`inline-flex items-center justify-center rounded-[0.3rem] border bg-zinc-950 font-black leading-none transition-[border-color,box-shadow] duration-300 ${small ? 'h-[1.75rem] text-[1.25rem] px-[0.2rem]' : 'h-[2.15rem] text-[1.55rem] px-[0.25rem]'} ${on ? (flash ? 'animate-[shakeX_0.4s] border-[#c80453] shadow-[0_0_12px_rgba(200,4,83,0.7)]' : 'border-amber-400 border-dashed shadow-[0_0_12px_rgba(245,158,11,0.6)]') : 'border-[#8fa9bf]'}`} style={{ minWidth: `${len * (small ? 0.85 : 1.05) + (small ? 0.5 : 0.6)}rem` }}>
      {v !== null && v !== '' && <span className="animate-grow-in" style={{ color }}>{v}</span>}
    </span>
  );
}
export type BoardState = { vals: Record<string, number>; cur: string | null; typed: string; flash: boolean };
const shownVal = (st: BoardState, id: string): string | null => (st.cur === id ? st.typed : st.vals[id] !== undefined ? String(st.vals[id]) : null);
const box = (st: BoardState, id: string, expect: number, opts: { color?: string; small?: boolean } = {}) => <NumBox id={id} v={shownVal(st, id)} len={String(expect).length} on={st.cur === id} flash={st.cur === id && st.flash} {...opts} />;
const seen = (st: BoardState, id: string) => st.cur === id || st.vals[id] !== undefined;

export function DivBoard({ q, st }: { q: Question; st: BoardState }): ReactElement {
  const steps = divSteps(q), b = q.b;
  const decAt = steps.findIndex(s => s.dec);
  const last = steps[steps.length - 1];
  return (
    <div data-try-board className="flex flex-col items-start gap-2 select-none">
      <div className="flex flex-wrap items-center gap-x-[0.35rem] gap-y-1 text-[1.75rem] font-black leading-none text-zinc-100">
        <span>{q.a}</span><span style={{ color: DIVIDE }}>:</span><span>{b}</span><span className="text-zinc-300">=</span>
        <span className="inline-flex items-center gap-[0.2rem]">
          {steps.map((s, i) => (
            <span key={i} className="contents">
              {i === decAt && <span className="self-end pb-1 text-zinc-200">.</span>}
              {box(st, `q${i}`, s.q)}
            </span>
          ))}
          {!q.dm && last.r ? <><span className="ml-1.5 text-[1.3rem]" style={{ color: REM }}>r</span>{box(st, 'rem', last.r, { color: REM })}</> : null}
        </span>
      </div>
      <div className="flex flex-col gap-1 text-[1.15rem] font-black text-zinc-300">
        {steps.map((s, i) => seen(st, `q${i}`) && (
          <span key={i} className={`animate-text-in flex flex-wrap items-center gap-x-[0.35rem] gap-y-1 rounded-lg px-2 py-0.5 ${st.cur === `q${i}` || st.cur === `l${i}` || (st.cur === 'rem' && i === steps.length - 1) ? 'bg-cyan-400/15 text-white' : ''}`}>
            {i > 0 && <span className="text-zinc-500 text-[0.95rem]"><span style={{ color: REM }}>{steps[i - 1].r}</span> and {s.down} →</span>}
            <span>{s.take}</span><span style={{ color: DIVIDE }}>:</span><span>{b}</span>=
            {box(st, `q${i}`, s.q, { small: true, color: GOOD })}
            {s.r && i < steps.length - 1 && seen(st, `l${i}`) ? <><span className="text-zinc-500 text-[0.95rem]">left</span>{box(st, `l${i}`, s.r, { small: true, color: REM })}</> : null}
          </span>
        ))}
      </div>
    </div>
  );
}

// ——— fractions ———
type FracPlan = { asks: (NumAsk | ChoiceAsk)[]; L: number; m1: number; m2: number; T: number; Dn: number; neg: boolean; g: number; same: boolean; muls: boolean };
export function fracExpr(q: Question): string {
  const [n1, d1, n2, d2] = q.fr ?? [1, 2, 1, 4], fs = q.fs ?? [1, 1];
  const fx = (n: number, d: number, s = 1) => `${s < 0 ? '−' : ''}${n}/${d}`;
  return `${fx(n1, d1, fs[0])} ${{ add: '+', sub: '−', mul: '×', div: ':' }[fopOf(q)]} ${fs[1] < 0 ? `(${fx(n2, d2, fs[1])})` : fx(n2, d2, fs[1])}`;
}
export function planFrac(q: Question): FracPlan {
  const [n1, d1, n2, d2] = q.fr ?? [1, 2, 1, 4], fop = fopOf(q), fs = q.fs ?? [1, 1], sg = !!q.fs;
  const asks: (NumAsk | ChoiceAsk)[] = [];
  const expr = fracExpr(q);
  if (fop === 'mul' || fop === 'div') {
    const tn = fop === 'mul' ? n2 : d2, td = fop === 'mul' ? d2 : n2;
    const T = n1 * tn, Dn = d1 * td, neg = fs[0] * fs[1] < 0, g = gcd(T, Dn);
    if (fop === 'div') asks.push({ kind: 'choice', id: 'turn', options: [`${n1}/${d1} → ${d1}/${n1}`, `${n2}/${d2} → ${d2}/${n2}`], expect: 1,
      say: <>Let&apos;s work out <b>{expr}</b>. To <b>divide</b> by a fraction, we turn one fraction <b>upside down</b> and multiply. Which one?</>,
      why: <>Only the <b>second</b> fraction is turned round: {n2}/{d2} becomes <b>{d2}/{n2}</b>.</> });
    if (sg) asks.push({ kind: 'choice', id: 'sign', options: ['+  no minus', '−  minus'], expect: neg ? 1 : 0,
      say: <>{fop === 'mul' ? <>Let&apos;s work out <b>{expr}</b>. </> : null}Signs first: {fs[0] < 0 ? 'minus' : 'plus'} and {fs[1] < 0 ? 'minus' : 'plus'}. Which sign does the answer get?</>,
      why: neg ? <><b>Different signs</b> give a <b style={{ color: MINUS }}>minus</b>.</> : <><b>The same signs</b> give a <b style={{ color: GOOD }}>plus</b>.</> });
    const intro = fop === 'mul' && !sg ? <>Let&apos;s work out <b>{expr}</b>. To multiply, <b>top × top</b>. </> : fop === 'mul' ? <>Now <b>top × top</b>. </> : <>So it is {n1}/{d1} × {d2}/{n2}. <b>Top × top</b>: </>;
    asks.push({ kind: 'num', id: 'T', expect: T, say: <>{intro}<b>{n1} × {tn}</b> = ?</>, why: <>{n1} × {tn} = <b>{T}</b>.</> });
    asks.push({ kind: 'num', id: 'D', expect: Dn, say: <>And <b>bottom × bottom</b>: <b>{d1} × {td}</b> = ?</>, why: <>{d1} × {td} = <b>{Dn}</b>.</> });
    simplify(asks, T, Dn, g);
    return { asks, L: 0, m1: 0, m2: 0, T, Dn, neg, g, same: false, muls: true };
  }
  const L = (d1 * d2) / gcd(d1, d2), k1 = L / d1, k2 = L / d2, m1 = n1 * k1, m2 = n2 * k2;
  const s1 = m1 * fs[0], s2 = (fop === 'sub' ? -1 : 1) * m2 * fs[1], tot = s1 + s2, T = Math.abs(tot), neg = tot < 0, g = gcd(T, L);
  const same = d1 === d2;
  if (same) {
    // (same bottom: nothing to make the same)
  } else {
    const how = L === Math.max(d1, d2) ? <>{Math.max(d1, d2)} is a multiple of {Math.min(d1, d2)}, so the common bottom is the bigger one.</> : L === d1 * d2 ? <>{d1} and {d2} have nothing in common: the common bottom is {d1} × {d2}.</> : <>Count in {Math.max(d1, d2)}s until {Math.min(d1, d2)} goes into it too: {Array.from({ length: L / Math.max(d1, d2) }, (_, i) => (i + 1) * Math.max(d1, d2)).join(', ')}.</>;
    asks.push({ kind: 'num', id: 'L', expect: L, say: <>Let&apos;s work out <b>{expr}</b>. The bottoms are <b>different</b>: we need a <b>common bottom</b>. What is the smallest number both {d1} and {d2} go into?</>, why: <>{how} The common bottom is <b>{L}</b>.</> });
    if (k1 > 1) asks.push({ kind: 'num', id: 'm1', expect: m1, say: <>{n1}/{d1}: {d1} × <b>{k1}</b> = {L}, so the top is multiplied by {k1} too. <b>{n1} × {k1}</b> = ?</>, why: <>{n1} × {k1} = <b>{m1}</b>: {n1}/{d1} = {m1}/{L}.</> });
    if (k2 > 1) asks.push({ kind: 'num', id: 'm2', expect: m2, say: <>{n2}/{d2}: {d2} × <b>{k2}</b> = {L}, so the top is multiplied by {k2} too. <b>{n2} × {k2}</b> = ?</>, why: <>{n2} × {k2} = <b>{m2}</b>: {n2}/{d2} = {m2}/{L}.</> });
  }
  const tops = same ? <>Let&apos;s work out <b>{expr}</b>. The bottoms are <b>the same</b>: the bottom stays {L}, and we work only with the tops. </> : <>Now the bottoms are the same, {L}. </>;
  if (sg) {
    // (with signs: add the tops, or take the smaller from the bigger; then the sign of the bigger)
    const addThem = Math.sign(s1) === Math.sign(s2);
    asks.push({ kind: 'choice', id: 'how', options: ['Add the tops', 'Subtract the tops'], expect: addThem ? 0 : 1,
      say: <>{tops}As tops with their signs: <b>{s1 < 0 ? '−' : ''}{m1}</b> and <b>{s2 < 0 ? '−' : ''}{m2}</b>{fop === 'sub' ? <> (subtracting is adding the opposite)</> : null}. Same signs or different: do we <b>add</b> or <b>subtract</b> {m1} and {m2}?</>,
      why: addThem ? <>Same signs: we <b>add</b> them and keep the sign.</> : <>Different signs: we take the <b>smaller</b> from the <b>bigger</b>.</> });
    asks.push({ kind: 'num', id: 'T', expect: T, say: addThem ? <><b>{m1} + {m2}</b> = ?</> : <><b>{Math.max(m1, m2)} − {Math.min(m1, m2)}</b> = ?</>, why: addThem ? <>{m1} + {m2} = <b>{T}</b>.</> : <>{Math.max(m1, m2)} − {Math.min(m1, m2)} = <b>{T}</b>.</> });
    asks.push({ kind: 'choice', id: 'sign', options: ['+  no minus', '−  minus'], expect: neg ? 1 : 0,
      say: <>Which sign does the answer get?</>,
      why: neg ? <>The one with the <b style={{ color: MINUS }}>minus</b> was bigger: the answer gets a <b style={{ color: MINUS }}>minus</b>.</> : <>The bigger one has no minus: the answer is <b>positive</b>.</> });
  } else {
    const plus = fop === 'add';
    asks.push({ kind: 'num', id: 'T', expect: T, say: <>{tops}<b>{m1} {plus ? '+' : '−'} {m2}</b> = ?</>, why: <>{m1} {plus ? '+' : '−'} {m2} = <b>{T}</b>. The bottom stays <b>{L}</b>.</> });
  }
  simplify(asks, T, L, g);
  return { asks, L, m1, m2, T, Dn: L, neg, g, same, muls: false };
}
function simplify(asks: (NumAsk | ChoiceAsk)[], T: number, Dn: number, g: number) {
  if (g <= 1) return;
  asks.push({ kind: 'num', id: 'sT', expect: T / g, say: <>{T}/{Dn} can be made <b>simpler</b>: {T} and {Dn} can both be divided by <b>{g}</b>. The top: <b>{T} : {g}</b> = ?</>, why: <>{T} : {g} = <b>{T / g}</b>.</> });
  asks.push({ kind: 'num', id: 'sD', expect: Dn / g, say: <>And the bottom: <b>{Dn} : {g}</b> = ?</>, why: <>{Dn} : {g} = <b>{Dn / g}</b>.</> });
}
export function fracAnswer(q: Question): string {
  const p = planFrac(q), n = p.T / p.g, d = p.Dn / p.g;
  return `${p.neg ? '−' : ''}${n}/${d}`;
}

// a fraction of the board: top over bottom, either a number or a box
function F({ n, d, c = '#e4e4e7', sign }: { n: ReactNode; d: ReactNode; c?: string; sign?: string }): ReactElement {
  return (
    <span className="inline-flex items-center gap-[0.15rem]">
      {sign && <span style={{ color: MINUS }}>{sign}</span>}
      <span className="inline-flex flex-col items-center leading-none font-black"><span style={{ color: c }}>{n}</span><span className="block self-stretch h-[0.16rem] my-[0.18rem] rounded-full bg-zinc-300" /><span className="text-zinc-200">{d}</span></span>
    </span>
  );
}
export function FracBoard({ q, st }: { q: Question; st: BoardState }): ReactElement {
  const [n1, d1, n2, d2] = q.fr ?? [1, 2, 1, 4], fop = fopOf(q), fs = q.fs ?? [1, 1];
  const p = planFrac(q);
  const sym = { add: '+', sub: '−', mul: '×', div: ':' }[fop];
  const signVal = st.vals.sign;
  const resSign = signVal === 1 ? '−' : '';
  const row = 'flex flex-wrap items-center gap-x-[0.45rem] gap-y-2 text-[1.6rem] font-black text-zinc-300';
  const hasL = p.asks.some(a => a.kind === 'num' && a.id === 'L');
  const showD = p.muls ? box(st, 'D', p.Dn) : <span className="text-zinc-200">{p.L}</span>;
  const turned = fop === 'div' && st.vals.turn !== undefined;
  return (
    <div data-try-board className="flex flex-col items-start gap-3 select-none">
      <div className={row}>
        <F n={n1} d={d1} c="#22d3ee" sign={fs[0] < 0 ? '−' : undefined} />
        <span style={{ color: fop === 'mul' || fop === 'div' ? TOP2 : undefined }}>{sym}</span>
        {fs[1] < 0 ? <>(<F n={n2} d={d2} c={TOP2} sign="−" />)</> : <F n={n2} d={d2} c={TOP2} />}
        <span>=</span>
        {p.muls
          ? <F n={box(st, 'T', p.T)} d={box(st, 'D', p.Dn)} c="#33ffff" sign={resSign || undefined} />
          : seen(st, 'T') || !hasL ? <F n={box(st, 'T', p.T)} d={showD} sign={resSign || undefined} /> : <span className="text-zinc-500">?</span>}
        {(seen(st, 'sT')) && <><span>=</span><F n={box(st, 'sT', p.T / p.g, { color: GOOD })} d={box(st, 'sD', p.Dn / p.g, { color: GOOD })} sign={resSign || undefined} /></>}
      </div>
      {turned && (
        <div className={`${row} text-[1.3rem] animate-text-in`}><F n={n1} d={d1} c="#22d3ee" sign={fs[0] < 0 ? '−' : undefined} /><span style={{ color: TOP2 }}>×</span><F n={d2} d={n2} c={TOP2} sign={fs[1] < 0 ? '−' : undefined} /></div>
      )}
      {hasL && (
        <div className="flex flex-col gap-2 text-[1.2rem] font-black text-zinc-300">
          <span className="flex items-center gap-2 animate-text-in"><span className="text-zinc-400 text-[1rem]">common bottom</span>{box(st, 'L', p.L, { small: true, color: GOOD })}</span>
          {[{ id: 'm1', n: n1, d: d1, m: p.m1, c: '#22d3ee' }, { id: 'm2', n: n2, d: d2, m: p.m2, c: TOP2 }].map(x => (st.vals.L !== undefined) && (
            <span key={x.id} className="flex items-center gap-2 animate-text-in text-[1.3rem]">
              <F n={x.n} d={x.d} c={x.c} /> = <F n={p.asks.some(a => a.kind === 'num' && a.id === x.id) ? box(st, x.id, x.m, { small: true, color: x.c }) : x.m} d={p.L} c={x.c} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
