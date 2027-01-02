"use client";

// (refactor step E6, moved from TestRunning.tsx as it was) The boxes a question of a column test is answered in: the answer's, the zeros in front of a shorter
// decimal, a fraction's, a division's, the rows of × 2 digits, the carries; and sending the answer
import { type Dispatch, type SetStateAction, type RefObject } from 'react';
import { type Question } from './model/additionModel';
import { CARRY, DIV_BOX, markColor, oneFont, opWord, zeroDelay } from './testUi';
import type { AdditionTest } from './useAdditionTest';

export type RunningBoxesIn = {
  anyWritten: boolean;
  changed: boolean;
  drop: string | null;
  commitAfter: RefObject<boolean>;
  drops: boolean;
  carry: string[];
  boxes: number;
  cellsRaw: string;
  columns: number;
  cells: string[];
  dropT: RefObject<number>;
  setDrop: Dispatch<SetStateAction<string | null>>;
  answerValue: string;
  isFrac: boolean;
  setMissing: Dispatch<SetStateAction<number>>;
  fRefs: RefObject<(HTMLInputElement | null)[]>;
  fn: string;
  isDiv: boolean;
  dq: string[];
  dRefs: RefObject<(HTMLInputElement | null)[]>;
  divW: number;
  dd: string[];
  writable: number;
  focusCell: (k: number) => void;
  commit: (v: string) => void;
  cellRefs: RefObject<(HTMLInputElement | null)[]>;
  q: Question;
  setFocusK: Dispatch<SetStateAction<number | null>>;
  setCells: Dispatch<SetStateAction<string[]>>;
  carryInputs: RefObject<(HTMLInputElement | null)[]>;
  landed: boolean;
  missing: number;
  focusK: number | null;
  zeroRefs: RefObject<(HTMLInputElement | null)[]>;
  zs: string[];
  setFocusZ: Dispatch<SetStateAction<number | null>>;
  setZeros: Dispatch<SetStateAction<Record<number, string[]>>>;
  gaps: number;
  t: AdditionTest;
  focusZ: number | null;
  fd: string;
  setFocusP: Dispatch<SetStateAction<string | null>>;
  setFd: Dispatch<SetStateAction<string>>;
  setFn: Dispatch<SetStateAction<string>>;
  focusP: string | null;
  drm: string;
  setDq: Dispatch<SetStateAction<string[]>>;
  setDd: Dispatch<SetStateAction<string[]>>;
  setDrm: Dispatch<SetStateAction<string>>;
  pRefs: RefObject<(HTMLInputElement | null)[][]>;
  pRows: string[][];
  setPRows: Dispatch<SetStateAction<string[][]>>;
  mw: { p1: number; p2: number; sum: number; };
  setFocusC: Dispatch<SetStateAction<number | null>>;
  setCarry: Dispatch<SetStateAction<string[]>>;
  setLanded: Dispatch<SetStateAction<boolean>>;
  afterCarry: (k: number) => void;
  focusC: number | null;
  dropEl: RefObject<HTMLSpanElement | null>;
};

export function runningBoxes({ anyWritten, changed, drop, commitAfter, drops, carry, boxes, cellsRaw, columns, cells, dropT, setDrop, answerValue, isFrac, setMissing, fRefs, fn, isDiv, dq, dRefs, divW, dd, writable, focusCell, commit, cellRefs, q, setFocusK, setCells, carryInputs, landed, missing, focusK, zeroRefs, zs, setFocusZ, setZeros, gaps, t, focusZ, fd, setFocusP, setFd, setFn, focusP, drm, setDq, setDd, setDrm, pRefs, pRows, setPRows, mw, setFocusC, setCarry, setLanded, afterCarry, focusC, dropEl }: RunningBoxesIn) {
  const send = () => {
    if (!anyWritten || !changed) return;
    if (drop !== null) { commitAfter.current = true; return; }
    const d = drops ? carry[boxes - 1] : '';
    if (d && cellsRaw.length === columns && !cells[columns]) { window.clearTimeout(dropT.current); commitAfter.current = true; setDrop(d); return; }
    // (something written, but the answer has empty boxes: not kept — the empty boxes flash red and the first takes the
    // cursor, so the child sees what is left to write)
    if (answerValue === '' && isFrac) {
      setMissing(m => m + 1);
      fRefs.current[fn ? 1 : 0]?.focus();
      return;
    }
    if (answerValue === '' && isDiv) {
      setMissing(m => m + 1);
      const k = dq.findIndex(x => !x);
      dRefs.current[k >= 0 ? k : divW + dd.findIndex(x => !x)]?.focus();
      return;
    }
    if (answerValue === '') {
      setMissing(m => m + 1);
      const k = Array.from({ length: writable }, (_, j) => j).find(j => !cells[j]);
      if (k !== undefined) focusCell(k);
      return;
    }
    commit(answerValue);
  };
  const cellBox = (k: number) => (
    <>
    <input ref={el => { cellRefs.current[k] = el; }} readOnly={drop !== null || k >= writable} tabIndex={k >= writable ? -1 : undefined} value={cells[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={k === 0 ? `${q.a} ${opWord(q)} ${q.b} equals, ones` : `${q.a} ${opWord(q)} ${q.b} equals, ${['ones', 'tens', 'hundreds', 'thousands'][k] ?? 'column ' + (k + 1)}`}
      onFocus={e => { e.currentTarget.select(); setFocusK(k); }}
      onBlur={() => setFocusK(f => (f === k ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setCells(c => c.map((x, j) => (j === k ? d : x)));
        // (Julian, variant A) after each digit the cursor goes up to the carry box above the next column — always, so it
        // doesn't tell whether there is a carry; written there (or ↓), it comes down to the next column
        if (d) { if (k < boxes) carryInputs.current[k]?.focus(); else if (k + 1 < writable) focusCell(k + 1); }
      }}
      onKeyDown={e => {
        if (e.key === 'Backspace' && !cells[k] && k > 0) { e.preventDefault(); setCells(c => c.map((x, j) => (j === k - 1 ? '' : x))); focusCell(k - 1); }
        else if (e.key === 'ArrowLeft' && k + 1 < writable) { e.preventDefault(); focusCell(k + 1); }
        else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); focusCell(k - 1); }
        else if (e.key === 'ArrowUp' && boxes > 0) { e.preventDefault(); carryInputs.current[Math.min(boxes - 1, k)]?.focus(); }
      }}
      className={`block w-full h-full p-0 bg-zinc-950 border outline-none rounded-[0.12em] text-center ${oneFont(q.da !== undefined, cells[k])} font-black leading-none text-amber-200 caret-transparent ${landed && k === columns && drops ? 'animate-carry-landed' : ''} ${missing && k < writable && !cells[k] ? (missing % 2 ? 'animate-missing' : 'animate-missing-b') : ''} ${k >= writable ? 'border-dashed border-zinc-700 pointer-events-none' : 'border-zinc-600 focus:border-amber-400'}`} />
    {/* (Julian) the cursor: 85% of the box's height, a little thicker, in its middle (the browser's own one is as tall as the box) */}
    {focusK === k && !cells[k] && drop === null && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    </>
  );
  const afterZero = (k: number) => { if (k > 0) zeroRefs.current[k - 1]?.focus(); else focusCell(0); };
  const zeroBox = (k: number) => (
    <span className="animate-zero-in relative block w-full h-full" style={zeroDelay(q, k)}>
      <input ref={el => { zeroRefs.current[k] = el; }} readOnly={drop !== null} value={zs[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
        aria-label="A 0 for the number with fewer decimals"
        onFocus={e => { e.currentTarget.select(); setFocusZ(k); }}
        onBlur={() => setFocusZ(f => (f === k ? null : f))}
        onChange={e => {
          const d = e.target.value.replace(/\D/g, '').slice(-1);
          if (d && d !== '0') return; // (only a 0 goes there)
          setZeros(z => { const cur = Array.from({ length: gaps }, (_, j) => (z[t.index] ?? [])[j] ?? ''); cur[k] = d; return { ...z, [t.index]: cur }; });
          if (d) afterZero(k);
        }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); focusCell(0); }
          else if (e.key === 'ArrowLeft' && k + 1 < gaps) { e.preventDefault(); zeroRefs.current[k + 1]?.focus(); }
          else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); zeroRefs.current[k - 1]?.focus(); }
        }}
        className={`block w-full h-full p-0 bg-transparent border border-dashed outline-none rounded-[0.12em] text-center [font-family:inherit] font-black leading-none caret-transparent text-[#cbe1e7] focus:border-amber-400 ${zs[k] ? 'border-[#b04a55] shadow-[0_0_10px_rgba(176,74,85,0.28)] text-[#c3c9cf]! animate-zero-pop' : 'border-zinc-300/80 animate-zero-glow'}`} />
      {focusZ === k && !zs[k] && (
        <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />
      )}
    </span>
  );
  // the fraction's answer: the top box, a bar, the bottom box (up to 3 digits each); ↓ / ↑ move between them
  const fracBox = (k: 0 | 1) => {
    const v = k ? fd : fn;
    return (
      <span className="relative inline-block" style={{ width: '2.1em', height: '1.05em' }}>
        <input ref={el => { fRefs.current[k] = el; }} value={v} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={3}
          aria-label={k ? 'Bottom number (denominator)' : 'Top number (numerator)'}
          onFocus={e => { e.currentTarget.select(); setFocusP(`f:${k}`); }}
          onBlur={() => setFocusP(f => (f === `f:${k}` ? null : f))}
          onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(0, 3); if (k) setFd(d); else setFn(d); }}
          onKeyDown={e => {
            if (e.key === 'ArrowDown' && !k) { e.preventDefault(); fRefs.current[1]?.focus(); }
            else if (e.key === 'ArrowUp' && k) { e.preventDefault(); fRefs.current[0]?.focus(); }
            else if (e.key === 'Backspace' && !v && k) { e.preventDefault(); fRefs.current[0]?.focus(); }
          }}
          className={`${DIV_BOX} text-[0.85em] ${missing && !v ? (missing % 2 ? 'animate-missing' : 'animate-missing-b') : ''}`} />
        {focusP === `f:${k}` && !v && <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />}
      </span>
    );
  };
  // a box of the division's answer: refs 0 … divW − 1 the quotient, then the remainder (1) or the decimals (3); left to
  // right, a digit moves on to the next box; Backspace in an empty box goes back one
  const divBox = (k: number) => {
    const nAll = divW + (q.dm ? 3 : 1);
    const v = k < divW ? dq[k] ?? '' : q.dm ? dd[k - divW] ?? '' : drm;
    const set = (d: string) => { if (k < divW) setDq(x => x.map((y, j) => (j === k ? d : y))); else if (q.dm) setDd(x => x.map((y, j) => (j === k - divW ? d : y))); else setDrm(d); };
    const need = k < divW;
    return (
      <span key={k} className="relative inline-block shrink-0" style={{ width: 'var(--sq)', height: 'var(--sq)' }}>
        <input ref={el => { dRefs.current[k] = el; }} value={v} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
          aria-label={k < divW ? `Quotient, digit ${k + 1}` : q.dm ? `Decimal ${k - divW + 1}` : 'Remainder'}
          onFocus={e => { e.currentTarget.select(); setFocusP(`d:${k}`); }}
          onBlur={() => setFocusP(f => (f === `d:${k}` ? null : f))}
          onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(-1); set(d); if (d && k + 1 < nAll) dRefs.current[k + 1]?.focus(); }}
          onKeyDown={e => {
            if (e.key === 'Backspace' && !v && k > 0) { e.preventDefault(); dRefs.current[k - 1]?.focus(); }
            else if (e.key === 'ArrowLeft' && k > 0) { e.preventDefault(); dRefs.current[k - 1]?.focus(); }
            else if (e.key === 'ArrowRight' && k + 1 < nAll) { e.preventDefault(); dRefs.current[k + 1]?.focus(); }
          }}
          className={`${DIV_BOX} ${v === '1' ? 'font-sans' : ''} ${missing && need && !v ? (missing % 2 ? 'animate-missing' : 'animate-missing-b') : ''}`} />
        {focusP === `d:${k}` && !v && <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />}
      </span>
    );
  };
  const divBoxes = () => (
    <span className="inline-flex items-center gap-[0.12em]">
      {Array.from({ length: divW }, (_, k) => divBox(k))}
      {q.dm ? (<>
        <span aria-hidden="true" className="self-end mb-[0.08em] mx-[0.04em] w-[0.18em] h-[0.18em] rounded-full bg-[#cbe1e7]" />
        {[0, 1, 2].map(j => divBox(divW + j))}
      </>) : (<>
        <span className="ml-[0.3em] mr-[0.15em] font-sans text-[0.75em] text-[#ffb84d]">r</span>
        {divBox(divW)}
      </>)}
    </span>
  );
  /** (it. 1252) the long way: each digit of the answer over its own, what is left over beside them */
  const longBoxes = { top: divBox, rest: <><span className="ml-[0.35em] mr-[0.15em] font-sans text-[0.75em] text-[#ffb84d]">r</span>{divBox(divW)}</> };
  // a box of a partial row (2 digits): right to left as the answer; at the row's end on to the next row (then the sum)
  const nextRow = (r: number) => { if (r === 0) pRefs.current[1][1]?.focus(); else focusCell(0); };
  const rowBox = (r: number, k: number) => (r === 1 && k === 0 ? (
    // (the second row's 0 at the end: already there)
    <span className="flex items-center justify-center w-full h-full border border-dashed border-zinc-600 rounded-[0.12em] leading-none text-zinc-400">0</span>
  ) : (
    <>
    <input ref={el => { pRefs.current[r][k] = el; }} value={pRows[r]?.[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={`${r === 0 ? 'First' : 'Second'} row, ${['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'][k] ?? 'column ' + (k + 1)}`}
      onFocus={e => { e.currentTarget.select(); setFocusP(`${r}:${k}`); }}
      onBlur={() => setFocusP(f => (f === `${r}:${k}` ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setPRows(rows => rows.map((row, j) => (j === r ? row.map((x, i) => (i === k ? d : x)) : row)));
        if (d) { if (k + 1 < (r === 0 ? mw.p1 : mw.p2)) pRefs.current[r][k + 1]?.focus(); else nextRow(r); }
      }}
      onKeyDown={e => {
        const lo = r === 1 ? 1 : 0, n = r === 0 ? mw.p1 : mw.p2;
        if (e.key === 'Backspace' && !pRows[r]?.[k] && k > lo) { e.preventDefault(); setPRows(rows => rows.map((row, j) => (j === r ? row.map((x, i) => (i === k - 1 ? '' : x)) : row))); pRefs.current[r][k - 1]?.focus(); }
        else if (e.key === 'ArrowLeft' && k + 1 < n) { e.preventDefault(); pRefs.current[r][k + 1]?.focus(); }
        else if (e.key === 'ArrowRight' && k > lo) { e.preventDefault(); pRefs.current[r][k - 1]?.focus(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); nextRow(r); }
        else if (e.key === 'ArrowUp' && r === 1) { e.preventDefault(); pRefs.current[0][0]?.focus(); }
      }}
      className="block w-full h-full p-0 bg-zinc-950 border border-zinc-600 focus:border-amber-400 outline-none rounded-[0.12em] text-center [font-family:inherit] font-black leading-none text-amber-200 caret-transparent" />
    {focusP === `${r}:${k}` && !pRows[r]?.[k] && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[7.5%] h-[85%] w-[0.09em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    </>
  ));
  const carryBox = (k: number) => (
    <>
    <input ref={el => { carryInputs.current[k] = el; }} readOnly={drop !== null} value={carry[k] ?? ''} inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={2}
      aria-label={q.op === 'sub' ? `Borrow from the ${['tens', 'hundreds', 'thousands'][k] ?? 'next column'}` : `Carry into the ${['tens', 'hundreds', 'thousands'][k] ?? 'next column'}`}
      onFocus={e => { e.currentTarget.select(); setFocusC(k); }}
      onBlur={() => setFocusC(f => (f === k ? null : f))}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '').slice(-1);
        setCarry(c => c.map((x, j) => (j === k ? d : x)));
        // (Julian) the last carry — nothing under it to add: it comes down into its place in the answer by itself, a
        // moment after it is written (changed or cleared: what came down goes away first)
        if (drops && k === boxes - 1) {
          window.clearTimeout(dropT.current);
          setCells(c => c.map((x, j) => (j === columns ? '' : x)));
          setLanded(false);
          if (d) dropT.current = window.setTimeout(() => setDrop(d), 350);
          return;
        }
        if (d) afterCarry(k);
      }}
      onKeyDown={e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); afterCarry(k); }
        else if (e.key === 'ArrowLeft' && k + 1 < boxes) { e.preventDefault(); carryInputs.current[k + 1]?.focus(); }
        else if (e.key === 'ArrowRight' && k > 0) { e.preventDefault(); carryInputs.current[k - 1]?.focus(); }
      }}
      className={`block w-full h-full p-0 bg-zinc-950 border outline-none rounded-[0.12em] text-center ${oneFont(q.da !== undefined, carry[k])} font-black text-[0.66em] leading-none caret-transparent ${drop !== null && k === boxes - 1 ? 'border-[#00994c] text-transparent' : 'border-[#b3e0ff]/85 shadow-[0_0_0.14em_rgba(179,224,255,0.4),0_0.05em_0.1em_rgba(0,0,0,0.55)] focus:border-amber-400'}`} style={drop !== null && k === boxes - 1 ? undefined : { color: markColor(q) }} />
    {/* (Julian) its cursor too: 80% of the box's height, in its middle, thick */}
    {focusC === k && !carry[k] && drop === null && (
      <span aria-hidden="true" className="animate-caret pointer-events-none absolute left-1/2 top-[10%] h-[80%] w-[0.075em] -translate-x-1/2 rounded-full bg-amber-300" />
    )}
    {drop && k === boxes - 1 && (
      <span ref={dropEl} aria-hidden="true" className={`absolute inset-0 z-10 flex items-center justify-center font-black text-[0.66em] leading-none pointer-events-none ${drop === '1' ? 'font-sans' : ''}`} style={{ color: CARRY }}>{drop}</span>
    )}
    </>
  );
  return { send, fracBox, divBoxes, longBoxes, rowBox, cellBox, zeroBox, carryBox };
}
