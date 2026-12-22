"use client";

// (it. 494, refactor) the words said in a balloon (shared by Show me, Lessons, Try it), moved out of TestDemo.tsx unchanged
import { cloneElement, isValidElement, type ReactNode } from 'react';
import { sayParts } from '../../explorer/voice';

// ——— (it. 315, Julian) Show me how speaks: each step's words read aloud, turning green as they are said (as Learning) ———
// the words of a balloon as text (what is said)
export const nodeText = (n: ReactNode): string => {
  if (n === null || n === undefined || typeof n === 'boolean') return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(nodeText).join('');
  if (isValidElement(n)) return nodeText((n.props as { children?: ReactNode }).children);
  return '';
};
// the balloon's words, each in a span that turns green once said (`mark`: by the word's place in the whole text — a word
// split over two elements, "<b>3</b>.", is one word: both parts turn together)
export function markSaid(node: ReactNode, plain: string, mark: (w: number) => string): ReactNode {
  const wordAt: number[] = [];
  let w = -1;
  for (let c = 0; c < plain.length; c++) { if (!/\s/.test(plain[c]) && (c === 0 || /\s/.test(plain[c - 1]))) w++; wordAt.push(w); }
  let at = 0, key = 0;
  const walk = (n: ReactNode): ReactNode => {
    if (n === null || n === undefined || typeof n === 'boolean') return n;
    if (typeof n === 'string' || typeof n === 'number') {
      const str = String(n);
      const out = str.split(/(\s+)/).map(piece => {
        const start = at;
        at += piece.length;
        if (!piece || /^\s+$/.test(piece)) return piece;
        return <span key={`w${key++}`} className={`say-w ${mark(wordAt[start] ?? -1)}`}>{piece}</span>;
      });
      return out;
    }
    if (Array.isArray(n)) return n.map(walk);
    if (isValidElement(n)) {
      const kids = (n.props as { children?: ReactNode }).children;
      if (kids === undefined) return n;
      const walked = walk(kids);
      return cloneElement(n, { key: n.key ?? `e${key++}` } as never, ...(Array.isArray(walked) ? walked : [walked]));
    }
    return n;
  };
  return walk(node);
}
// which words of a text are said (the voice's place: sentence s, its word w), counted on the whole text
export const saidMarker = (plain: string, pg: { key: number; s: number; w: number } | null, key: number, on: boolean): ((w: number) => string) => {
  if (!on || !pg || pg.key !== key) return () => '';
  const offs: number[] = [];
  let sum = 0;
  for (const t of sayParts(plain)) { offs.push(sum); sum += t.split(/\s+/).filter(Boolean).length; }
  const base = offs[pg.s] ?? sum;
  // (it. 1025) a sentence over, the next not begun: only up to its own end (the whole text lit up in every pause)
  if (pg.w === Infinity) { const end = offs[pg.s + 1] ?? sum; return (w: number) => (w >= 0 && w < end ? 'said' : ''); }
  return (w: number) => (w < 0 ? '' : w < base + pg.w ? 'said' : w === base + pg.w ? 'saying' : '');
};
