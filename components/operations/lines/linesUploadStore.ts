// (it. 837, Julian) Slope & Lines, Draw line: lines from a file — a .csv / .txt with m and b, two whole numbers a line
// (m 1 … 40, b 0 … 40, as on the drums), an optional first row "m,b", several pairs on a row allowed, at most 5 lines
// (Julian: more than 5 on one graph is too many to tell apart).
// The reading of the file (what is drawn, what is left out and why) and the lines kept for the page's session: the
// board draws them all, each in its colour, the one on the drums bold; « / » take the next one onto the drums
import { useSyncExternalStore } from 'react';

export type UpLine = { m: number; b: number; color: string };
export type UpNote = { kind: 'warn' | 'error'; text: string };
export type UpRead = { lines: UpLine[]; notes: UpNote[]; ok: boolean };

export const UP_MAX = 5;
export const UP_RANGE = { m: [1, 40], b: [0, 40] } as const;
// (each line its own colour, clear of one another on the dark graph — none of them Draw line's own red)
export const UP_COLORS = ['#a78bfa', '#fbbf24', '#4ade80', '#38bdf8', '#fb923c'];
// (it. 879: said in the Upload window's rules too)
export const UP_KB = 100;
const MAX_BYTES = UP_KB * 1000;

const WHOLE = /^\+?\d+$/;
const NUMBERISH = /^[+-]?(\d+([.,]\d+)?|\d*\.\d+|\d+\/\d+)$/;

// the file's text → its lines (the first UP_MAX), and what to tell about it
export function readLinesFile(name: string, text: string, bytes: number): UpRead {
  const notes: UpNote[] = [];
  const fail = (t: string): UpRead => ({ lines: [], notes: [{ kind: 'error', text: t }], ok: false });
  if (!/\.(csv|txt)$/i.test(name)) return fail('Choose a .csv or .txt file.');
  if (bytes > MAX_BYTES) return fail(`The file is over ${UP_KB} KB, so it was not read. A file of lines is only a few rows.`);
  const rows = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  const found: { m: number; b: number }[] = [];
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
      else found.push({ m, b });
    }
  }
  if (!found.length) return { lines: [], notes: [...notes, { kind: 'error', text: 'No line to draw: the file needs at least one pair m, b of whole numbers.' }], ok: false };
  if (found.length > UP_MAX) notes.push({ kind: 'warn', text: `${found.length} lines in the file: only the first ${UP_MAX} are drawn.` });
  return { lines: found.slice(0, UP_MAX).map((l, i) => ({ ...l, color: UP_COLORS[i] })), notes, ok: true };
}

// ——— the lines kept (the page's session: while it is open) ———
export type State = { file: string; lines: UpLine[] } | null;
let state: State = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
export const setUploaded = (s: State): void => { state = s; emit(); };
export const getUploaded = (): State => state;
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useUploaded = (): State => useSyncExternalStore(subscribe, getUploaded, () => null);
