"use client";

// (it. 1025, Julian: "the explanation goes under the figure, as in Learning") what a lesson writes under its picture: a
// line of working, each when the voice gets to its word (`at`); they stay, one under the other, while the picture is the
// same. `s`: "V = π · r² · h = [45π] ≈ 141.4" — what is in [ ] green, 1/3 as a fraction, broken only before = and ≈
import { Rad } from '../../operations/grade8/pyGeo';
import { Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

export type Work = { k?: string; s?: string; l?: ReactNode; at?: string; big?: boolean };

const Frac = ({ a, b }: { a: ReactNode; b: string }) => <span className="inline-flex flex-col items-center align-middle leading-none text-[0.78em] mx-[0.1em]"><span className="border-b-2 border-current px-[0.2em] pb-[2px]">{a}</span><span className="px-[0.2em] pt-[2px]">{b}</span></span>;
const piece = (t: string, i: number): ReactNode => {
  const f = t.match(/^(\d+)\/(\d+)$/);
  return f ? <Frac key={i} a={f[1]} b={f[2]} /> : /^[·×÷+−]$/.test(t) ? <span key={i} className="text-sky-400 font-semibold mx-[0.28em]">{t}</span> : <Fragment key={i}>{t}</Fragment>;
};
// (it. 1028: words next to each other keep their space — "it is in" came out as one word)
const plainOf = (s: string) => {
  const out: string[] = [];
  let glue = false;
  for (const t of s.split(/(\s+|(?<![\d.])\d+\/\d+(?![\d.]))/)) {
    if (!t || !t.trim()) continue;
    const word = !/^(\d+\/\d+|[·×÷+−])$/.test(t);
    if (word && glue) out[out.length - 1] += `\u00a0${t}`; else out.push(t);
    glue = word;
  }
  return out.map(piece);
};
// (it. 1113) as on the board: "12 · 10 / 2" is 12 · 10 over 2, "√(B · B′)" has its bar over B · B′
const bits = (t: string): ReactNode => {
  const m = t.includes('{') ? null : t.match(/^(.+) \/ (\S+)$/);
  if (m) return <Frac a={<span className="inline-flex items-center whitespace-nowrap">{bits(m[1])}</span>} b={m[2]} />;
  // (it. 1115: "4 · {a · s / 2} + a²": the braces' fraction among other terms)
  return t.split(/(√\([^)]*\)|\{[^}]*\})/).map((q, i) => (q.startsWith('{') ? <Fragment key={i}>{bits(q.slice(1, -1))}</Fragment> : q.startsWith('√(') ? <Rad key={i}>{plainOf(q.slice(2, -1))}</Rad> : <Fragment key={i}>{plainOf(q)}</Fragment>));
};
export function WorkText({ s, one = false }: { s: string; one?: boolean }): ReactElement {
  const parts = s.split(/\s*([=≈≠<>])\s*/);
  return (
    <span className={`inline-flex ${one ? 'whitespace-nowrap' : 'flex-wrap'} items-center justify-center gap-x-[0.35em] gap-y-1`}>
      {parts.map((p, i) => i % 2 ? null : (
        <span key={i} className="inline-flex items-center whitespace-nowrap">
          {i > 0 && <span className="text-slate-400 font-semibold mr-[0.35em]">{parts[i - 1]}</span>}
          {p.split(/(\[[^\]]+\])/).map((q, j) => (q.startsWith('[') ? <span key={j} className="inline-flex items-center text-[#86efac]">{plainOf(q.slice(1, -1))}</span> : <Fragment key={j}>{bits(q)}</Fragment>))}
        </span>
      ))}
    </span>
  );
}
export function WorkLine({ w, on = true, small = false }: { w: Work; on?: boolean; small?: boolean }): ReactElement {
  const over = /^[^=≈]*( \/ |√\()/.test(w.s ?? ''); // (the line begins with a fraction or a root: its name level with its middle)
  return (
    <span data-work-line className={`max-w-full text-center font-bold text-zinc-100 transition-[opacity,transform] duration-500 ${w.big ? `rounded-[14px] border border-sky-700/70 bg-[linear-gradient(180deg,#1f3a50,#16293a)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_3px_0_#0e1d2a,0_6px_10px_rgba(0,0,0,0.4)] ${small ? 'px-3 py-1' : 'px-4 py-1.5 land:py-1'}` : ''} ${small ? 'text-[15px] whitespace-nowrap' : 'text-[1.02rem] sm:text-[1.15rem] land:text-[0.92rem]'}`}
      style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(6px)', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {w.k && <span className={`font-extrabold mr-[0.45em] text-[0.88em] whitespace-nowrap text-sky-200 ${over ? 'align-middle' : ''}`}>{w.k}:</span>}{w.s ? (over ? <span className="inline-flex align-middle"><WorkText s={w.s} one={small} /></span> : <WorkText s={w.s} one={small} />) : w.l}
    </span>
  );
}
// a picture that is only a line of working (Pythagoras' "3² + 4² = 25"): written under the figure before it
export const isWork = (el: ReactNode): boolean => isValidElement(el) && (el.type as { work?: boolean }).work === true;
// the same picture again (the same drawing with the same numbers)
export const samePic = (a: ReactNode, b: ReactNode): boolean => {
  if (a === b) return true;
  if (!isValidElement(a) || !isValidElement(b) || a.type !== b.type) return false;
  const p = a.props as Record<string, unknown>, q = b.props as Record<string, unknown>, ks = new Set([...Object.keys(p), ...Object.keys(q)]);
  return [...ks].every(k => p[k] === q[k] || (isValidElement(p[k]) && samePic(p[k] as ReactNode, q[k] as ReactNode)));
};
