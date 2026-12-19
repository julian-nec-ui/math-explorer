"use client";

// (it. 945, Julian — mock-up "Functions board", 27d5769c) Functions, grade 8 (8.F.1–3): the rules, the function machine
// (a 3D plate with its rule; x goes in, f(x) comes out) and the graph (the points, then the line or the curve). Used by
// the board and by the lessons' pictures
import { type CSSProperties, type ReactElement, type ReactNode } from 'react';

export const FN_X = '#f2b84b', FN_Y = '#a78bfa', FN_F = '#3cc4b4';
export type FnRule = { t: string; f: (x: number) => number; xs: number[]; m?: number; b?: number };
// a linear rule y = mx + b, written as a child reads it
export const linRule = (m: number, b: number, xs = [0, 1, 2, 3]): FnRule => ({
  t: `${m === 1 ? '' : m === -1 ? '−' : m < 0 ? `−${-m}` : m}x${b === 0 ? '' : b < 0 ? ` − ${-b}` : ` + ${b}`}`, f: x => m * x + b, xs, m, b,
});
export const sqRule = (): FnRule => ({ t: 'x²', f: x => x * x, xs: [-2, -1, 0, 1, 2] });
export const RULES: FnRule[] = [linRule(2, 1), linRule(3, -2), linRule(-1, 4), sqRule()];
export const neg = (v: number): string => (v < 0 ? `−${-v}` : String(v));
// f(2) = 2·2 + 1 (the rule with x put in)
export const putIn = (r: FnRule, x: number): string => {
  const sx = x < 0 ? `(${neg(x)})` : String(x);
  return r.t.replace(/^(\d+)x/, `$1·${sx}`).replace(/^−(\d+)x/, `−$1·${sx}`).replace(/^−x/, `−${sx}`).replace(/^x²/, `${sx}²`).replace(/^x/, sx);
};

const serif = "Georgia, 'Times New Roman', serif";
export const Fx = ({ children = 'x' }: { children?: ReactNode }) => <i style={{ color: FN_X, fontFamily: serif }}>{children}</i>;
// the rule in colour: f(x) = 2x + 1
export function RuleText({ r, name = true }: { r: FnRule; name?: boolean }): ReactElement {
  const parts = r.t.split('x');
  return (
    <span className="whitespace-nowrap" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 700 }}>
      {name && <><span style={{ color: FN_F }}>f</span>(<Fx />) = </>}
      {parts.map((p, i) => <span key={i}>{p}{i < parts.length - 1 && <Fx />}</span>)}
    </span>
  );
}

// the machine: a teal plate, 3D (stacked edges), its rule on the front; the chutes either side
export function Machine({ r, spin = false, style }: { r: FnRule; spin?: boolean; style?: CSSProperties }): ReactElement {
  return (
    <span className="relative inline-flex items-center justify-center rounded-[14px] border border-[#5eead4] px-5 text-[1.35rem] text-[#e6fffb]"
      style={{ height: 88, minWidth: 180, background: 'linear-gradient(180deg,#25695f,#103a35)', transform: 'perspective(600px) rotateX(10deg)', textShadow: '0 2px 0 rgba(0,0,0,.5)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,.25),inset 0 -6px 14px rgba(0,0,0,.35),0 2px 0 #1f7f75,0 4px 0 #1a6b63,0 6px 0 #155a53,0 8px 0 #104842,0 10px 0 #0b3632,0 12px 0 #05100f,0 22px 26px rgba(0,0,0,.6)', ...style }}>
      <RuleText r={r} />
      <span aria-hidden="true" className="absolute right-2.5 top-2 h-[18px] w-[18px] rounded-full border-[3px] border-dashed border-[#9ff3e7] opacity-60"
        style={{ animation: 'fnSpin 4s linear infinite', animationPlayState: spin ? 'running' : 'paused' }} />
    </span>
  );
}

// the graph: x across (gold numbers), f(x) up (violet numbers), n points, the line / curve drawn in
export function FGraph({ r, n, curve, W = 320, H = 300, fs = 11 }: { r: FnRule; n: number; curve: boolean; W?: number; H?: number; fs?: number }): ReactElement {
  const ys = r.xs.map(r.f), lo = Math.min(0, ...ys) - 1, hi = Math.max(...ys) + 1, xl = Math.min(0, ...r.xs) - 1, xh = Math.max(...r.xs) + 1;
  const L = 30, T = 10, R = W - 10, B = H - 26;
  const X = (x: number) => L + ((x - xl) / (xh - xl)) * (R - L), Y = (y: number) => B - ((y - lo) / (hi - lo)) * (B - T);
  let d = '';
  for (let i = 0; i <= 80; i++) { const x = xl + 0.3 + ((xh - xl - 0.6) * i) / 80, y = r.f(x); if (y < lo || y > hi) continue; d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }
  const xt: number[] = [], yt: number[] = [];
  for (let x = Math.ceil(xl); x <= xh; x++) xt.push(x);
  for (let y = Math.ceil(lo); y <= hi; y++) yt.push(y);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }} role="img" aria-label="the graph of the function">
      <defs><clipPath id="fnclip"><rect x={L} y={T} width={R - L} height={B - T} rx={10} /></clipPath><radialGradient id="fnpt" cx=".35" cy=".3"><stop offset="0" stopColor="#e9dcff" /><stop offset=".55" stopColor={FN_Y} /><stop offset="1" stopColor="#5b3fb0" /></radialGradient></defs>
      <rect x={L} y={T} width={R - L} height={B - T} rx={10} fill="#0d151b" stroke="#22333b" />
      {xt.map(x => <g key={`x${x}`}><line x1={X(x)} x2={X(x)} y1={T} y2={B} stroke={x === 0 ? '#3b4a56' : '#1c2a33'} /><text x={X(x)} y={B + 16} textAnchor="middle" fontSize={fs} fontWeight={700} fill={FN_X}>{neg(x)}</text></g>)}
      {yt.map(y => <g key={`y${y}`}><line y1={Y(y)} y2={Y(y)} x1={L} x2={R} stroke={y === 0 ? '#3b4a56' : '#1c2a33'} />{(yt.length < 12 || y % 2 === 0) && <text x={L - 6} y={Y(y) + 4} textAnchor="end" fontSize={fs} fontWeight={700} fill={FN_Y}>{neg(y)}</text>}</g>)}
      <path d={d} clipPath="url(#fnclip)" fill="none" stroke={FN_F} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1"
        style={{ strokeDashoffset: curve ? 0 : 1, opacity: curve ? 1 : 0, transition: 'stroke-dashoffset 1.4s ease, opacity .3s', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))' }} />
      {r.xs.map((x, i) => (
        <g key={x} style={{ opacity: i < n ? 1 : 0, transition: 'opacity .5s' }}>
          <circle cx={X(x)} cy={Y(r.f(x)) + 2} r={8} fill="#000" opacity={0.5} />
          <circle cx={X(x)} cy={Y(r.f(x))} r={7.5} fill="url(#fnpt)" stroke="#2e1d66" />
        </g>
      ))}
    </svg>
  );
}

// the table: x (gold) and f(x) (violet), n columns shown
export function FTable({ r, n, xs, ask, small = false }: { r: FnRule; n?: number; xs?: number[]; ask?: number; small?: boolean }): ReactElement {
  const cols = xs ?? r.xs, shown = n ?? cols.length;
  const cell = `inline-grid place-items-center ${small ? 'min-w-[1.75rem] h-[1.6rem] text-[0.8rem]' : 'min-w-[2.7rem] h-[2.1rem] text-[1rem]'} px-1 rounded-lg border border-[#22333b] bg-[#0f1a20] font-extrabold transition-all duration-500`;
  const lab = `inline-grid place-items-center ${small ? 'min-w-[2.3rem] h-[1.6rem] text-[0.75rem]' : 'min-w-[3.4rem] h-[2.1rem] text-[0.9rem]'} rounded-lg border border-[#22333b] bg-[#141b24] font-bold italic`;
  return (
    <span className="inline-flex flex-col gap-1 max-w-full" style={{ fontFamily: serif }}>
      {([['x', FN_X, (x: number) => neg(x)], ['f(x)', FN_Y, (x: number) => neg(r.f(x))]] as const).map(([name, c, val], ri) => (
        <span key={name} className="flex gap-1">
          <span className={lab} style={{ color: ri ? FN_F : FN_X }}>{name}</span>
          {cols.map((x, i) => <span key={i} className={cell} style={{ color: c, opacity: i < shown ? 1 : 0, transform: i < shown ? 'none' : 'perspective(300px) rotateX(-70deg)' }}>{ri === 1 && ask === i ? <span className="text-[#e6d6a0]">?</span> : val(x)}</span>)}
        </span>
      ))}
    </span>
  );
}
