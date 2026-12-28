"use client";

// (it. 943, Julian — mock-up "Pythagoras board", 19b5b3da) the right triangle with a square on each side, drawn as 3D
// tiles: a (warm gold) under the triangle, b (teal) on its left, c (coral) on the hypotenuse. The little squares of a²
// and b² fly into c² and fill it exactly. One SVG used by the board (stage by stage) and by the lessons' pictures
import { type ReactElement, type ReactNode } from 'react';

export const PY_A = '#f2b84b', PY_B = '#3cc4b4', PY_C = '#ef7d6d';
export const TRIPLES: [number, number][] = [[3, 4], [6, 8], [5, 12], [8, 15]];
export const hyp = (a: number, b: number): number => Math.hypot(a, b);

// a radical drawn, not the font's √ (in italic serif it looked like a check mark — Julian): the tick, the climb and the
// bar over the number
export const Rad = ({ children }: { children: ReactNode }): ReactElement => (
  <span data-wand-unit className="inline-flex items-stretch whitespace-nowrap not-italic" style={{ verticalAlign: '-0.12em' }}>
    {/* (Julian) the sign runs down the whole height of what is under it — a wrapper stretched by the row, the drawing filling it */}
    <span style={{ position: 'relative', width: '0.62em', flex: 'none', alignSelf: 'stretch' }} aria-hidden="true">
      <svg viewBox="0 0 62 120" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <path d="M2 70 L14 62 L30 112 L58 3.5 L64 3.5" fill="none" stroke="currentColor" strokeWidth={7.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: '0.075em' }} />
      </svg>
    </span>
    <span style={{ borderTop: '0.075em solid currentColor', padding: '0.1em 0.12em 0 0.06em', lineHeight: 1 }}>{children}</span>
    <span className="sr-only">square root of {children}</span>
  </span>
);

// a line of plain text with its √25 / √(9 + 16) drawn as real root signs, the bar over the whole number or bracket
export function radText(s: string): ReactNode {
  const out: ReactNode[] = [];
  let rest = s, k = 0;
  // (it. 1065, Julian: "the radical's arm as long as all that is under it") √ of a bracket, a number, Δ or letters: the bar over all of it
  const RX = /√(\([^()]*\)|[0-9.]+|Δ|[a-zA-Z]+²?)/;
  for (let m = rest.match(RX); m && m.index !== undefined; m = rest.match(RX)) {
    if (m.index) out.push(rest.slice(0, m.index));
    const inner = m[1].startsWith('(') ? m[1].slice(1, -1) : m[1];
    out.push(<Rad key={k++}>{inner}</Rad>);
    rest = rest.slice(m.index + m[0].length);
  }
  if (rest) out.push(rest);
  return out.length === 1 ? out[0] : <>{out}</>;
}

// stage: 1 the triangle, 2 + its sides' names, 3 + the square on a, 4 + on b, 5 + on c (empty), 6 the little squares
// moved into c², 7 c known
export function PyFigure({ a, b, stage = 7, fs: fsIn, cLabel, id = 'py', pour = false }: { a: number; b: number; stage?: number; fs?: number; cLabel?: boolean; id?: string; /** (it. 1145) c is not whole: the little squares can't lie in c², they go and it is filled */ pour?: boolean }): ReactElement {
  const c = Math.round(hyp(a, b)), whole = Number.isInteger(hyp(a, b));
  const minX = -b, maxX = a + b, minY = -a, maxY = a + b, pad = 1.6;
  const W = maxX - minX + pad * 2, H = maxY - minY + pad * 2;
  const X = (x: number) => x - minX + pad, Y = (y: number) => maxY - y + pad;
  const P = (x: number, y: number) => `${X(x).toFixed(3)},${Y(y).toFixed(3)}`;
  const th = 0.38, sw = Math.max(0.06, W / 260), fs = fsIn ?? Math.max(1.1, W / 15);
  const on = (s: number) => ({ opacity: stage >= s ? 1 : 0, transition: 'opacity 0.6s' });
  const full = pour && !whole && stage >= 6, slab = (pts: [number, number][], col: string, s: number) => (
    <g style={on(s)}>
      <polygon points={pts.map(p => P(...p)).join(' ')} fill="#000" opacity={0.45} transform={`translate(0 ${th})`} />
      <polygon points={pts.map(p => P(...p)).join(' ')} fill={col} fillOpacity={full && s === 5 ? 0.5 : 0.1} style={pour ? { transition: 'fill-opacity 1.2s ease .3s' } : undefined} stroke={col} strokeWidth={sw * 1.6} strokeLinejoin="round" filter={`url(#${id}-sh)`} />
    </g>
  );
  // the little squares: home in a² / b², target in c² (only for a whole c)
  const e1 = [-a / c, b / c], e2 = [b / c, a / c], ang = (Math.atan2(b, -a) * 180) / Math.PI;
  const cells: { k: 'a' | 'b'; home: [number, number]; t: [number, number, number] }[] = [];
  for (let j = 0; j < a; j++) for (let i = 0; i < a; i++) cells.push({ k: 'a', home: [X(i + 0.5), Y(-(j + 0.5))], t: [0, 0, 0] });
  for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) cells.push({ k: 'b', home: [X(-(i + 0.5)), Y(j + 0.5)], t: [0, 0, 0] });
  if (whole) cells.forEach((q, n) => { const i = n % c, j = Math.floor(n / c); q.t = [X(a + (i + 0.5) * e1[0] + (j + 0.5) * e2[0]), Y((i + 0.5) * e1[1] + (j + 0.5) * e2[1]), -ang]; });
  const fly = whole && stage >= 6, n = cells.length, s = 0.86;
  // (a and b's names sit in their squares: hidden while the little squares fill them, back once they have flown)
  const lab = (x: number, y: number, t: string, col: string, st: number, size = fs, until = 99) => (
    <text x={X(x)} y={Y(y)} textAnchor="middle" dominantBaseline="middle" fill={col} fontSize={size} fontWeight={800} fontStyle="italic" fontFamily="Georgia, 'Times New Roman', serif"
      stroke="#0b0f14" strokeWidth={size * 0.18} strokeLinejoin="round" paintOrder="stroke" style={{ opacity: stage >= st && !(stage >= until && !fly && !full) ? 1 : 0, transition: 'opacity 0.6s' }}>{t}</text>
  );
  const r = Math.min(a, b) * 0.18 + 0.3;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label={`a right triangle with legs ${a} and ${b}${stage >= 7 ? ` and hypotenuse ${c}` : ''}`}>
      <defs>
        {([['a', '#ffd98a', '#d9921e'], ['b', '#7ff0e0', '#14907f']] as const).map(([g, c1, c2]) => (
          <linearGradient key={g} id={`${id}-g${g}`} x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={c1} /><stop offset={1} stopColor={c2} /></linearGradient>
        ))}
        <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx={0} dy={th * 0.6} stdDeviation={th * 0.6} floodColor="#000" floodOpacity={0.55} /></filter>
      </defs>
      <g opacity={0.35}>
        {Array.from({ length: Math.ceil(maxX - minX) + 3 }, (_, i) => { const x = Math.floor(minX) - 1 + i; return <line key={`v${i}`} x1={X(x)} x2={X(x)} y1={Y(minY - 1)} y2={Y(maxY + 1)} stroke="#1c2a33" strokeWidth={sw * 0.5} />; })}
        {Array.from({ length: Math.ceil(maxY - minY) + 3 }, (_, i) => { const y = Math.floor(minY) - 1 + i; return <line key={`h${i}`} y1={Y(y)} y2={Y(y)} x1={X(minX - 1)} x2={X(maxX + 1)} stroke="#1c2a33" strokeWidth={sw * 0.5} />; })}
      </g>
      {slab([[0, 0], [a, 0], [a, -a], [0, -a]], PY_A, 3)}
      {slab([[0, 0], [0, b], [-b, b], [-b, 0]], PY_B, 4)}
      {slab([[a, 0], [0, b], [b, a + b], [a + b, a]], PY_C, 5)}
      <g>
        {cells.map((q, i) => {
          const p = fly ? q.t : [...q.home, 0];
          const vis = !full && (q.k === 'a' ? stage >= 3 : stage >= 4);
          return (
            <g key={i} style={{ transform: `translate(${p[0]}px, ${p[1]}px) rotate(${p[2]}deg)`, opacity: vis ? 1 : 0, transition: 'transform 1.1s cubic-bezier(.45,0,.25,1), opacity .4s', transitionDelay: fly ? `${((i / n) * 0.9).toFixed(3)}s` : '0s' }}>
              <rect x={-s / 2} y={-s / 2 + 0.12} width={s} height={s} rx={0.14} fill="#000" opacity={0.45} />
              <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={0.14} fill={`url(#${id}-g${q.k})`} stroke="rgba(255,255,255,.35)" strokeWidth={sw * 0.4} />
            </g>
          );
        })}
      </g>
      <g style={on(1)}>
        <polygon points={[P(0, 0), P(a, 0), P(0, b)].join(' ')} fill="#000" opacity={0.5} transform={`translate(0 ${th})`} />
        <polygon points={[P(0, 0), P(a, 0), P(0, b)].join(' ')} fill="rgba(244,63,94,.16)" stroke="#fda4af" strokeWidth={sw * 2} strokeLinejoin="round" filter={`url(#${id}-sh)`} />
        <path d={`M${P(r, 0)} L${P(r, r)} L${P(0, r)}`} fill="none" stroke="#fecdd3" strokeWidth={sw * 1.3} />
      </g>
      {lab(a / 2, -a / 2, `a = ${a}`, PY_A, 2, Math.min(fs, a * 0.34), 3)}
      {lab(-b / 2, b / 2, `b = ${b}`, PY_B, 2, fs, 4)}
      {/* (it. 1025, Julian: the words not on top of anything) c in the middle of its own square, as a and b are in theirs; it was
          squeezed in the triangle, over the long side */}
      {stage >= 5 ? lab((a + b) / 2, (a + b) / 2, stage >= 7 || cLabel ? whole ? `c = ${c}` : pour ? `c ≈ ${Math.round(hyp(a, b) * 100) / 100}` : 'c = ?' : 'c = ?', PY_C, 5) : lab(a / 2 + (b / c) * fs * 1.75, b / 2 + (a / c) * fs * 1.1, 'c = ?', PY_C, 2)}
    </svg>
  );
}
