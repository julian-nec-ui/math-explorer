import type { CSSProperties } from 'react';
import { PageHead } from '@/components/site/fields';

// (it. 518, Julian) Explore math — a page of its own, in the tab's green (Multiplication's); each operation in its own
// colour from the app's tabs
const C = '#009900';
const OPS = {
  add: { name: 'Addition', c: '#00cccc', s: '+' },
  sub: { name: 'Subtraction', c: '#ff0066', s: '−' },
  mul: { name: 'Multiplication', c: '#22c55e', s: '×' },
  div: { name: 'Division', c: '#5feded', s: '÷' },
  frac: { name: 'Fractions', c: '#ff3300', s: '½' },
  prob: { name: 'Probabilities', c: '#efef8f', s: 'P' },
} as const;
const GRADES: { g: string; t: string; ops: (keyof typeof OPS)[] }[] = [
  { g: 'Grade 1', t: 'Numbers to 100: adding and taking away, the columns, the first carries.', ops: ['add', 'sub'] },
  { g: 'Grade 2', t: 'Bigger numbers, carrying and borrowing; multiplication as repeated addition.', ops: ['add', 'sub', 'mul'] },
  { g: 'Grade 3', t: 'Multiplying and dividing in columns, fractions with a common denominator, chances.', ops: ['mul', 'div', 'frac', 'prob'] },
];

export default function ExploreMathPage() {
  return (
    <div style={{ '--c': C } as CSSProperties}>
      <PageHead c={C} title="Explore math" lede="Six operations, three grades — pick one and watch it worked out, step by step." />
      <div className="grid gap-4 md:grid-cols-3">
        {GRADES.map((g, n) => (
          <section key={g.g} className="site-tile rounded-2xl p-5 flex flex-col" style={{ animationDelay: `${0.15 + n * 0.1}s` }}>
            <p className="text-[0.75rem] uppercase tracking-[0.18em] text-zinc-500">Level {n + 1}</p>
            <h2 className="font-black text-[1.5rem] text-green-400">{g.g}</h2>
            <p className="site-tile-text mt-1 mb-4 text-[0.9rem] leading-relaxed">{g.t}</p>
            <ul className="mt-auto flex flex-wrap gap-2">
              {g.ops.map(k => {
                const o = OPS[k];
                return (
                  <li key={k} className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[0.85rem] font-semibold transition-transform hover:-translate-y-0.5"
                    style={{ color: o.c, borderColor: `color-mix(in srgb, ${o.c} 45%, transparent)`, background: `color-mix(in srgb, ${o.c} 10%, transparent)`, boxShadow: `0 0 10px color-mix(in srgb, ${o.c} 18%, transparent)` }}>
                    {/* (it. 751, Julian) Fractions' sign: 1 over 2 with a horizontal bar, not ½ */}
                    {k === 'frac'
                      ? <span aria-hidden="true" className="inline-flex flex-col items-center font-black leading-none text-[0.62em]"><span className="px-[0.1em]">1</span><span className="px-[0.1em] border-t-[1.5px] border-current pt-[0.08em] mt-[0.06em]">2</span></span>
                      : <span className="font-black">{o.s}</span>}{o.name}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {/* (it. 545, Julian) no "Open Math Explorer" here: the app is reached by signing in */}
    </div>
  );
}
