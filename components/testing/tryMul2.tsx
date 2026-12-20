"use client";

// (it. 486, Julian) Try it for multiplication by 2 digits (lessons m6, m7): the same Try it (TryIt.tsx: the balloon asks,
// the keypad answers, a miss explains, a second miss writes it in), as Show me does it: the first row (× the units of
// the second number, from the right; what is carried kept in mind, the last carry written in front), the second row
// (× the tens: a 0 under the units first, then the same), then the two rows added column by column.
import { type ReactElement, type ReactNode } from 'react';
import { type Question } from './model/additionModel';
import { NumBox, type BoardState, type NumAsk } from './tryDivFrac';

const TIMES = '#f472b6', CARRY = '#6be83f';
const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
const digitOf = (n: number, k: number): number | null => { const s = String(n); return k < s.length ? Number(s[s.length - 1 - k]) : null; };
const X = () => <b style={{ color: TIMES }}>×</b>;
const K = ({ children }: { children: ReactNode }) => <b style={{ color: CARRY }}>{children}</b>;

export const isMul2Try = (q: Question): boolean => q.op === 'mul' && q.b >= 10 && !q.sx && !q.da && !q.db;

// one row: a × m, written from column `shift` on
function rowAsks(q: Question, m: number, key: 'p1' | 'p2', shift: number, asks: NumAsk[], intro: ReactNode): void {
  const la = String(q.a).length;
  let c = 0;
  for (let k = 0; k < la; k++) {
    const x = digitOf(q.a, k) ?? 0, pr = x * m + c, last = k === la - 1;
    const expr = c ? <>{x} <X /> {m} + <K>{c}</K></> : <>{x} <X /> {m}</>;
    const exprT = c ? `${x} × ${m} + ${c}` : `${x} × ${m}`;
    asks.push({ kind: 'num', id: `${key}-${k + shift}`, expect: pr % 10,
      say: <>{k === 0 ? intro : null}<b>{expr}</b>{c ? <> (the <K>{c}</K> kept in mind)</> : null} = ? Write the {pr >= 10 ? 'last digit' : 'answer'}.</>,
      why: pr >= 10 ? <>{exprT} = <b>{pr}</b>: write <b>{pr % 10}</b>{last ? '' : <> and keep <K>{Math.floor(pr / 10)}</K> in mind for the next digit</>}.</> : <>{exprT} = <b>{pr}</b>. Write <b>{pr}</b>.</> });
    if (last && pr >= 10) {
      const up = Math.floor(pr / 10);
      asks.push({ kind: 'num', id: `${key}-${la + shift}`, expect: up,
        say: <>That was the last digit: the <K>{up}</K> kept in mind goes <b>in front</b>. Write it.</>,
        why: <>Nothing more to multiply: the <K>{up}</K> is written in front.</> });
    }
    c = Math.floor(pr / 10);
  }
}

export function planMul2(q: Question): NumAsk[] {
  const u = q.b % 10, z = Math.floor(q.b / 10), A = String(q.a);
  const P1 = q.a * u, P2 = q.a * z * 10, R = q.a * q.b;
  const asks: NumAsk[] = [];
  rowAsks(q, u, 'p1', 0, asks, <>Let&apos;s multiply <b>{A} <X /> {q.b}</b>: two rows, then add them. <b>First row</b>: {A} <X /> <b>{u}</b> (the ones of {q.b}), from the right. </>);
  asks.push({ kind: 'num', id: 'p2-0', expect: 0,
    say: <><b>Second row</b>: {A} <X /> <b>{z}</b>. That {z} is <b>{z} tens</b>, so the row moves one place to the left: what do we write under the <b>ones</b> first?</>,
    why: <>We multiply by <b>tens</b>: the ones place stays empty, so we write a <b>0</b> there.</> });
  rowAsks(q, z, 'p2', 1, asks, <>Now {A} <X /> <b>{z}</b>, from the right, written from the tens. </>);
  const len = String(R).length;
  let c = 0;
  for (let k = 0; k < len; k++) {
    const x = digitOf(P1, k) ?? 0, y = digitOf(P2, k) ?? 0, s = x + y + c;
    const expr = `${x} + ${y}${c ? ` + ${c}` : ''}`;
    asks.push({ kind: 'num', id: `s-${k}`, expect: s % 10,
      say: k === 0
        ? <>Both rows are ready. Now <b>add them</b>: {P1} + {P2}, column by column. The <b>ones</b>: <b>{expr}</b> = ?</>
        : <>The <b>{PLACES[k] ?? 'next column'}</b>: <b>{expr}</b>{c ? <> (the last {c} is the <K>carry</K>)</> : null} = ? Write the {s >= 10 ? 'last digit' : 'answer'}.</>,
      why: s >= 10 ? <>{expr} = <b>{s}</b>: write <b>{s % 10}</b>{k < len - 1 ? <> and carry <K>1</K></> : null}.</> : <>{expr} = <b>{s}</b>.</> });
    c = s >= 10 ? 1 : 0;
  }
  return asks;
}

// the column: the two numbers, the two rows, the line, the sum; the digits being multiplied lit
export function Mul2Board({ q, st }: { q: Question; st: BoardState }): ReactElement {
  const u = q.b % 10, z = Math.floor(q.b / 10), la = String(q.a).length;
  const P1 = q.a * u, P2 = q.a * z * 10, R = q.a * q.b;
  const l1 = String(P1).length, l2 = String(P2).length, ls = String(R).length;
  const w = Math.max(ls, la + 1, l2) + 1;
  // what is asked now: its row and column
  const [row, kS] = (st.cur ?? '').split('-');
  const kNow = Number(kS);
  const litA = row === 'p1' ? kNow : row === 'p2' ? kNow - 1 : -1;
  const litB = row === 'p1' ? 0 : row === 'p2' && kNow >= 1 ? 1 : -1;
  const cell = 'flex items-center justify-center w-[2rem] h-[2.4rem] text-[1.7rem] font-black leading-none';
  const line = <div className="h-[0.2rem] self-stretch rounded-full bg-zinc-300 my-1" />;
  const digits = (n: number, lit: number) => (
    <div className="flex justify-end">
      {Array.from({ length: w }, (_, i) => {
        const k = w - 1 - i, d = digitOf(n, k);
        return <span key={k} className={`${cell} rounded-md transition-colors duration-300 ${k === lit ? 'bg-cyan-400/20 text-white' : 'text-zinc-100'}`} >{d ?? ''}</span>;
      })}
    </div>
  );
  const boxes = (key: string, len: number) => (
    <div className="flex justify-end">
      {Array.from({ length: w }, (_, i) => {
        const k = w - 1 - i, id = `${key}-${k}`;
        if (k >= len) return <span key={k} className={cell} />;
        const v = st.cur === id ? st.typed : st.vals[id] !== undefined ? String(st.vals[id]) : null;
        return <span key={k} className={cell}><NumBox id={id} v={v} len={1} on={st.cur === id} flash={st.cur === id && st.flash} /></span>;
      })}
    </div>
  );
  return (
    <div data-try-board className="inline-flex flex-col items-end px-1 select-none">
      {digits(q.a, litA)}
      <div className="flex items-center"><span className="mr-1 text-[1.7rem] font-black" style={{ color: TIMES }}>×</span>{digits(q.b, litB)}</div>
      {line}
      {boxes('p1', l1)}
      {boxes('p2', l2)}
      {line}
      {boxes('s', ls)}
    </div>
  );
}
