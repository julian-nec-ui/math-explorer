"use client";

// (refactor step E1, moved from VolumeBoard.tsx as it was) How Volume's and Areas' worked lines are written: a fraction, a square, ·, =, ≈, the answer,
// π and its decimals; a line (`Line`) and the lines of a square root
import { Children, isValidElement, type ReactNode } from 'react';
import { pn } from './volGeo';
import { colOf } from './volSpace';
import { type TriSpec } from './TriFly';
import { Rad } from './pyGeo';

// (Julian, it. 951 — mock-up "Volume: the formulas, clearer", e0a7f748) the lines of an example: what the shape is,
// then each step with its name in front; plain letters (no handwriting); fractions 1 over 3; a dot between the things
// we multiply, with room around them; a long line breaks into two even halves (text-balance), never one word alone
export const Fr = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span data-wand-unit className="inline-flex flex-col items-center align-middle leading-none text-[0.8em] mx-[0.08em]"><span className="border-b-2 border-current px-[0.2em] pb-[2px]">{a}</span><span className="px-[0.2em] pt-[2px]">{b}</span></span>;
// (it. 997, Julian: fractions, never a slash) "6 · 4 / 2" drawn as 6 · 4 over 2
export const over = (s: string | number): ReactNode => { const m = String(s).match(/^(.+) \/ (\S+)$/); return m ? <Fr a={m[1]} b={m[2]} /> : s; };
export const D = () => <span data-wand-op className="text-[#7dd3fc] font-black">·</span>;
// (a fraction squared: its brackets close to it)
export const Sq2 = ({ children }: { children: ReactNode }) => <span className="inline-flex items-center">({children})²</span>;
export const Q = () => <span data-wand-op className="text-zinc-500">=</span>;
export const AP = () => <span data-wand-op className="text-zinc-500">≈</span>;
export const Ok = ({ children }: { children: ReactNode }) => <span data-wand-result className="text-[#86efac]">{children}</span>;
// (it. 1013: or at "≈")
// (Julian) an equation breaks only at "=": each piece from one "=" to the next stays on one line
export const M = ({ children }: { children: ReactNode }) => {
  const parts: ReactNode[][] = [[]];
  Children.toArray(children).forEach(c => { if (isValidElement(c) && (c.type === Q || c.type === AP) && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(c); });
  const bits = parts.map((p, i) => <span key={i} className="vo-p inline-flex items-center gap-x-[0.4em] whitespace-nowrap">{p}</span>);
  // (it. 1104, Julian: "V alone on its row, the = under it: not so") beside the picture what is before the first "=" goes down with it (`vo-a`)
  return <span className="vo-m inline-flex flex-wrap items-center justify-center gap-x-[0.4em] gap-y-1 align-middle">{bits.length > 1 ? <><span className="vo-a contents">{bits.slice(0, 2)}</span>{bits.slice(2)}</> : bits}</span>;
};
// "112π", "112/3 π" as 112 over 3
export const Pi = ({ n, d = 1 }: { n: number; d?: number }) => { const g = gcd(n, d), a = n / g, b = d / g; return b === 1 ? <>{pn(a)}</> : <><Fr a={a} b={b} /> π</>; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
// (it. 1013, Julian) π's value put in before the last number, and that with two decimals: 24π ≈ 24 · 3.14 = 75.36
export const lowest = (n: number, d = 1): [number, number] => { const g = gcd(n, d); return [n / g, d / g]; };
const piNum = (n: number, d = 1) => (n * 3.14) / d;
export const piExact = (n: number, d = 1) => Math.abs(piNum(n, d) * 100 - Math.round(piNum(n, d) * 100)) < 1e-6;
export const piVal = (n: number, d = 1): string => { const v = piNum(n, d); return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2); };
export const piEnd = (n: number, d = 1): ReactNode[] => { const [a, b] = lowest(n, d); return [<AP key="a" />, b === 1 ? String(a) : <Fr key="n" a={a} b={b} />, <D key="d" />, '3.14', piExact(n, d) ? <Q key="q" /> : <AP key="q" />, <span key="v" className="text-[#86efac]">{piVal(n, d)}</span>]; };
// (it. 1093) `on`: goes on from the line before it — on the same row where there is room (a computer)
// (it. 993–994) `tri`: a Pythagoras line — its right triangle comes to it (TriFly); `id`: found by Explain to Me
export type Line = { k?: string; l: ReactNode; big?: boolean; head?: string; c?: string; kc?: string; tri?: TriSpec; id?: string; on?: boolean };
// (Julian) a square root worked out so the child sees where it comes from:
// √32 = √(16 · 2) = √16 · √2 = √(4²) · √2 = 4 · √2, then √2 ≈ 1.414, so 4 · √2 ≈ 4 · 1.414 ≈ 5.66
// (the last line of a block, found by Explain to Me)
export const endId = (L: Line[], id: string): Line[] => L.map((x, i) => (i === L.length - 1 ? { ...x, id } : x));
// (it. 1107) a right triangle's words, each in its line's colour
export const lab = (labels: [string, string, string]): { labels: [string, string, string]; cols: [string, string, string] } => ({ labels, cols: labels.map(colOf) as [string, string, string] });
export function rootLines(n: number, v: string, kc: string = colOf(v)): Line[] {
  let k = 1;
  for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) k = i;
  const m = n / (k * k), val = Math.sqrt(n);
  if (m === 1) return [{ on: true, k: 'The root', kc, l: <M>{v} <Q /> <Rad>{n}</Rad> <Q /> <Rad>{k}²</Rad> <Q /> <Ok>{k}</Ok></M> }];
  if (k === 1) return [{ on: true, k: `No square inside ${n}`, kc, l: <M>{v} <Q /> <Rad>{n}</Rad> <AP /> <Ok>{val.toFixed(2)}</Ok></M> }];
  const sm = Math.sqrt(m);
  return [
    // (it. 953, Julian: each on ONE line where there is room) the chain in two shorter lines: split the number, then pull
    // the square out
    { on: true, k: `${n} = ${k * k} · ${m}`, kc, l: <M>{v} <Q /> <Rad>{n}</Rad> <Q /> <Rad>{k * k} · {m}</Rad> <Q /> <Rad>{k * k}</Rad> <D /> <Rad>{m}</Rad></M> },
    { on: true, k: `√${k * k} = √(${k}²) = ${k}`, kc, l: <M>{v} <Q /> <Rad>{k}²</Rad> <D /> <Rad>{m}</Rad> <Q /> {k} <D /> <Rad>{m}</Rad></M> },
    { on: true, k: `√${m} ≈ ${sm.toFixed(3)}`, kc, l: <M>{v} <Q /> {k} <D /> <Rad>{m}</Rad> <AP /> {k} <D /> {sm.toFixed(3)} <AP /> <Ok>{val.toFixed(2)}</Ok></M> },
  ];
}
