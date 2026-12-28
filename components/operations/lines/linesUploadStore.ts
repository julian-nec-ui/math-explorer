// (it. 837, Julian) Slope & Lines, Draw line: lines from a file — a .csv / .txt with m and b, two whole numbers a line
// (m 1 … 40, b 0 … 40, as on the drums), an optional first row "m,b", several pairs on a row allowed, at most 5 lines
// (Julian: more than 5 on one graph is too many to tell apart).
// The reading of the file (what is drawn, what is left out and why) and the lines kept for the page's session: the
// board draws them all, each in its colour, the one on the drums bold; « / » take the next one onto the drums
import { useSyncExternalStore } from 'react';

/** `twin`: the same line is in the file twice; the places of both, the first one first (the lines count from 0) */
export type UpLine = { m: number; b: number; color: string; twin?: [number, number] };
export type UpNote = { kind: 'warn' | 'error'; text: string };
export type UpRead = { lines: UpLine[]; notes: UpNote[]; ok: boolean };

export const UP_MAX = 5;
export const UP_RANGE = { m: [1, 40], b: [0, 40] } as const;
// (each line its own colour, clear of one another on the dark graph — none of them Draw line's own red)
export const UP_COLORS = ['#a78bfa', '#fbbf24', '#4ade80', '#38bdf8', '#fb923c'];
// (it. 879: said in the Upload window's rules too)
export const UP_KB = 100;
const MAX_BYTES = UP_KB * 1000;

// (it. 1149, Julian: "the same m and b twice: accept it, one line on the other; three times: stop, something is wrong") the colours of the two, as in twice.tsx
const TWIN = ['#ff9a24', '#3d8bff'];
const listed = (a: number[]): string => (a.length < 2 ? `${a[0]}` : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const WHOLE = /^\+?\d+$/;
const NUMBERISH = /^[+-]?(\d+([.,]\d+)?|\d*\.\d+|\d+\/\d+)$/;

// the file's text → its lines (the first UP_MAX), and what to tell about it
export function readLinesFile(name: string, text: string, bytes: number): UpRead {
  const notes: UpNote[] = [];
  const fail = (t: string): UpRead => ({ lines: [], notes: [{ kind: 'error', text: t }], ok: false });
  if (!/\.(csv|txt)$/i.test(name)) return fail('Choose a .csv or .txt file.');
  if (bytes > MAX_BYTES) return fail(`The file is over ${UP_KB} KB, so it was not read. A file of lines is only a few rows.`);
  const rows = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  const found: { m: number; b: number; row: number }[] = [];
  let first = true;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].trim();
    if (!row) continue;
    const toks = row.split(/[,;\t ]+/).filter(Boolean);
    const at = `Row ${i + 1}`;
    // (the first row with words only, "m,b" or "m,b,m,b": the columns' names, not a line)
    if (first && toks.every(t => /^[a-z]+$/i.test(t))) { first = false; continue; }
    first = false;
    const bad = toks.find(t => !NUMBERISH.test(t));
    if (bad !== undefined) return fail(`${at}: "${bad.length > 12 ? `${bad.slice(0, 12)}…` : bad}" is not a number. Write m and b as whole numbers, like 2 and 5. Nothing was drawn.`);
    if (toks.length % 2 === 1) notes.push({ kind: 'warn', text: `${at} has ${toks.length} numbers: the last one, ${toks[toks.length - 1]}, was left out.` });
    for (let j = 0; j + 1 < toks.length; j += 2) {
      const [ms, bs] = [toks[j], toks[j + 1]];
      const m = WHOLE.test(ms) ? Number(ms) : NaN, b = WHOLE.test(bs) ? Number(bs) : NaN;
      const mOk = m >= UP_RANGE.m[0] && m <= UP_RANGE.m[1], bOk = b >= UP_RANGE.b[0] && b <= UP_RANGE.b[1];
      if (!mOk) notes.push({ kind: 'warn', text: `${at}: m = ${ms} — m must be a whole number from 1 to 40. That line was left out.` });
      else if (!bOk) notes.push({ kind: 'warn', text: `${at}: b = ${bs} — b must be a whole number from 0 to 40. That line was left out.` });
      else found.push({ m, b, row: i + 1 });
    }
  }
  if (!found.length) return { lines: [], notes: [...notes, { kind: 'error', text: 'No line to draw: the file needs at least one pair m, b of whole numbers.' }], ok: false };
  // (counted in the whole file, also past the lines that are drawn)
  const same = (l: { m: number; b: number }) => found.filter(q => q.m === l.m && q.b === l.b), often = found.find(l => same(l).length > 2);
  if (often) {
    const all = same(often), at = [...new Set(all.map(l => l.row))];
    return fail(`The line m = ${often.m}, b = ${often.b} is in the file ${all.length} times (${at.length > 1 ? 'rows' : 'row'} ${listed(at)}). Twice is fine; ${all.length} times looks like a mistake. Nothing was drawn.`);
  }
  if (found.length > UP_MAX) notes.push({ kind: 'warn', text: `${found.length} lines in the file: only the first ${UP_MAX} are drawn.` });
  const kept = found.slice(0, UP_MAX), lines = kept.map(({ m, b }, i): UpLine => {
    const two = kept.flatMap((q, k) => (q.m === m && q.b === b ? [k] : []));
    return two.length === 2 ? { m, b, color: TWIN[two.indexOf(i)], twin: [two[0], two[1]] } : { m, b, color: UP_COLORS[i] };
  });
  lines.forEach((l, i) => { if (l.twin?.[0] === i) notes.push({ kind: 'warn', text: `Lines ${l.twin[0] + 1} and ${l.twin[1] + 1} are the same line, m = ${l.m}, b = ${l.b}: drawn one on the other.` }); });
  return { lines, notes, ok: true };
}

// ——— the lines kept (the page's session: while it is open) ———
/** `at`: the one last picked: two that are the same have the same m and b */
export type State = { file: string; lines: UpLine[]; at?: number } | null;
let state: State = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
export const setUploaded = (s: State): void => { state = s; emit(); };
export const getUploaded = (): State => state;
/** which of the file's lines is on the drums (−1: none of them) */
export const upIndex = (up: State, m: number, b: number): number => { if (!up) return -1; const l = up.lines[up.at ?? -1]; return l && l.m === m && l.b === b ? up.at! : up.lines.findIndex(q => q.m === m && q.b === b); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useUploaded = (): State => useSyncExternalStore(subscribe, getUploaded, () => null);
