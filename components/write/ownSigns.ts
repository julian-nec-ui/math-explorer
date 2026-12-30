// (it. 1181, moved out of pad.ts) the child's own way of writing a sign, learnt and kept on this device
import { learn, type Line } from './reader';
import { lineOf } from './sums';

const KEY = 'math-explorer-write-signs';
// the child's own way of writing a sign, kept on this device only
let own: [string, Line[]][] | null = null;
export const remember = (): void => { if (own) return; own = []; try { (JSON.parse(localStorage.getItem(KEY) ?? '[]') as [string, Line[]][]).forEach(([s, l]) => { own!.push([s, l]); learn(s, l); }); } catch { /* storage unavailable */ } };
export const teach = (s: string, l: Line[]): void => {
  if (l.length === 1 && lineOf(l[0])) return; // (a plain line says nothing about the hand)
  learn(s, l); own!.push([s, l.map(p => p.filter((_, i) => i % 2 === 0 || i === p.length - 1).map(q => [Math.round(q[0]), Math.round(q[1])]))]); if (own!.length > 60) own!.shift();
  try { localStorage.setItem(KEY, JSON.stringify(own)); } catch { /* storage unavailable */ }
};
