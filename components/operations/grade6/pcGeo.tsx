"use client";

// (it. 1222, Julian: the American plan, step 2) Percents (grade 6: 6.RP.3c) and Percent Change (grade 7: 7.RP.3) stand on one set of pictures: a hundred little squares, a bar
// with percents over it and amounts under it, an old amount over a new one, money that grows year by year, bars one under the other. The same thing has one colour
// everywhere: the whole blue, the part green, one equal piece gold, what goes away rose, what comes orange. Every number of a picture's state glides to its place
// (useGlide). Used by the boards, the lessons and the tests
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { BIG } from '../../testing/picFit';
import { fracNodes } from '../../math/inlineFrac';
import { num } from '../grade8/ivGeo';
import { useGlide } from '../grade7/tiGeo';

/** the subjects'; the whole, the part, one piece, away, more */
export const PC_C = '#8fcfd0', CH_C = '#a9cf98', W_C = '#8cc8ee', P_C = '#8fcfa6', O_C = '#efcf85', M_C = '#e79bb0', A_C = '#eba474', INK = '#dbe4ee', DIM = '#64748b';
const SANS = 'Inter, system-ui, sans-serif', SERIF = "Georgia, 'Times New Roman', serif", MARK: Record<string, string> = { '[': W_C, '<': P_C, '{': O_C, '~': M_C, '^': A_C };
export const r2 = (v: number): number => Math.round(v * 100) / 100;
/** money: $12, $12.50 */
export const usd = (v: number): string => { const x = r2(v); return `${x < 0 ? '−' : ''}$${Number.isInteger(x) ? Math.abs(x).toLocaleString('en-US') : Math.abs(x).toFixed(2)}`; };
export const amt = (v: number, money = false): string => (money ? usd(v) : num(r2(v)));
/** 30/100 made shorter: 3/10 */
export const short = (p: number, of = 100): string => { let a = p, b = of; while (b) [a, b] = [b, a % b]; return `${p / a}/${of / a}`; };
/** words in the colours of the picture: [whole], <part>, {one piece}, ~away~, ^more^ */
export const PcEl = ({ t, raw = false }: { t: string; /** inside a sentence that is said: its fractions are drawn later, with the sentence */ raw?: boolean }): ReactElement => <span className="whitespace-nowrap font-bold" style={{ fontFamily: SERIF, fontStyle: 'italic' }}>{t.split(/(\[[^\]]+\]|<(?! )[^>]+>|\{[^}]+\}|~[^~]+~|\^[^^]+\^)/).map((p, i) => (i % 2 ? <span key={i} style={{ color: MARK[p[0]] }}>{raw ? p.slice(1, -1) : fracNodes(p.slice(1, -1))}</span> : <span key={i}>{raw ? p : fracNodes(p)}</span>))}</span>;

// ——— drawing ———
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), soft = (v: number): number => { const t = cl(v); return t * t * (3 - 2 * t); }, mixN = (a: number, b: number, t: number): number => a + (b - a) * t;
const fsOf = (h: number): number => cl(h * 0.078, 14, 22), wide = (t: string, f: number): number => [...t].reduce((n, c) => n + (c === ' ' ? 0.28 : /[.,:1lI]/.test(c) ? 0.36 : c === '%' ? 0.95 : /[=+−mw]/.test(c) ? 0.76 : 0.62), 0) * f;
const T = ({ x, y, f, c = INK, t, a = 'middle', o = 1 }: { x: number; y: number; f: number; c?: string; t: string; a?: 'start' | 'middle' | 'end'; o?: number }): ReactElement | null => (o > 0.01 ? <text x={x} y={y} textAnchor={a} fontSize={f} fontWeight={800} fontFamily={SANS} fill={c} opacity={o} style={{ paintOrder: 'stroke', stroke: '#0d1218', strokeWidth: 4, strokeLinejoin: 'round' } as CSSProperties}>{t}</text> : null);
/** a fraction in a picture, its line lying */
const Fr = ({ x, y, f, c, t, o = 1 }: { x: number; y: number; f: number; c: string; t: string; o?: number }): ReactElement | null => { if (o < 0.01) return null; const [a, b] = t.split('/'), W = Math.max(wide(a, f), wide(b, f)) + 4; return <g opacity={o}><T x={x} y={y - f * 0.32} f={f} c={c} t={a} /><line x1={x - W / 2} x2={x + W / 2} y1={y} y2={y} stroke={c} strokeWidth={Math.max(2, f * 0.1)} strokeLinecap="round" /><T x={x} y={y + f * 0.98} f={f} c={c} t={b} /></g>; };
const Frame = ({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }): ReactElement => <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="block mx-auto overflow-visible" role="img" aria-label={label}>{children}</svg>;
/** a bracket over (`up`) or under something, its name in the middle, kept inside the room */
const Brace = ({ x0, x1, y, c, t, f, w, o = 1, up = false }: { x0: number; x1: number; y: number; c: string; t: string; f: number; w: number; o?: number; up?: boolean }): ReactElement | null => { if (o < 0.01) return null; const d = up ? 7 : -7, half = wide(t, f) / 2; return <g opacity={o}><path d={`M${x0 + 1.5} ${y + d} V${y} H${x1 - 1.5} V${y + d}`} fill="none" stroke={c} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" /><T x={cl((x0 + x1) / 2, half + 2, w - half - 2)} y={up ? y - 7 : y + 5 + f * 0.86} f={f} c={c} t={t} /></g>; };
const Tick = ({ x, y, c, t, f, o = 1, up = false, w }: { x: number; y: number; c: string; t: string; f: number; o?: number; up?: boolean; w: number }): ReactElement | null => { if (o < 0.01) return null; const half = wide(t, f) / 2; return <g opacity={o}><line x1={x} x2={x} y1={y} y2={y + (up ? -7 : 7)} stroke={c} strokeWidth={2.6} strokeLinecap="round" /><T x={cl(x, half + 2, w - half - 2)} y={up ? y - 13 : y + 11 + f * 0.86} f={f} c={c} t={t} /></g>; };
/** a colour made darker */
const dark = (c: string, k: number): string => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k)).join(' ')})`;
const Bar = ({ x, y, w, h, c, o = 1, ghost = false }: { x: number; y: number; w: number; h: number; c: string; o?: number; ghost?: boolean }): ReactElement | null => (w > 0.5 && o > 0.01 ? <g opacity={o}><rect x={x + 1} y={y} width={Math.max(0.5, w - 2)} height={h} rx={Math.min(5, w / 3)} fill={ghost ? 'none' : dark(c, 0.84)} stroke={ghost ? c : dark(c, 0.55)} strokeWidth={ghost ? 2 : 1.4} strokeDasharray={ghost ? '5 5' : undefined} />{!ghost && w > 8 && <rect x={x + 3.5} y={y + 2.5} width={w - 7} height={h * 0.2} rx={3} fill="#ffffff" opacity={0.2} />}</g> : null);
/** a lesson's or a question's room */
export const pcRoom = (): { w: number; h: number } => (BIG() ? { w: 470, h: 250 } : { w: 330, h: 215 });

// ════════ 1. a hundred little squares ════════
/** `on`: they are coloured (0 … 1); `gr`: the equal groups; `a`, `b`, `c`: the percent, the fraction, the decimal beside them */
export type HundredLook = { on?: number; gr?: number; a?: number; b?: number; c?: number; p?: number };
/** the squares in the order they are filled, when they go in `k` equal groups */
const groupsOf = (k: number): number[][] => { const at = (x0: number, y0: number, a: number, b: number): number[] => Array.from({ length: a * b }, (_, i) => (y0 + (i % b)) * 10 + x0 + Math.floor(i / b)); if (k === 4) return [at(0, 0, 5, 5), at(5, 0, 5, 5), at(0, 5, 5, 5), at(5, 5, 5, 5)]; if (k === 25) return Array.from({ length: 25 }, (_, i) => at(2 * (i % 5), 2 * Math.floor(i / 5), 2, 2)); if (k === 20) return Array.from({ length: 20 }, (_, i) => at(Math.floor(i / 2), (i % 2) * 5, 1, 5)); const n = 10 / Math.min(k, 10); return Array.from({ length: Math.min(k, 10) }, (_, i) => at(i * n, 0, n, 10)); };
export function HundredFig({ p, k = 10, s, w, h, frac, bare = false }: { /** no words beside it: in the middle */ bare?: boolean; p: number; /** in how many equal groups */ k?: number; s: HundredLook; w: number; h: number; /** the fraction beside it, if it is not p/100 */ frac?: string }): ReactElement {
  const G = useGlide({ on: s.on ?? 0, gr: s.gr ?? 0, a: s.a ?? 0, b: s.b ?? 0, c: s.c ?? 0 }, 1500), P = s.p ?? p, f = fsOf(h) * 1.35, side = Math.min(h - 24, w * 0.62), u = side / 10, room = f * 3.7, x0 = (w - side - (bare ? 0 : room + 14)) / 2, y0 = (h - side) / 2 + 6, gs = groupsOf(k), order = gs.flat(), full = G.on * P, x = x0 + side + 14 + room / 2, dec = num(P / 100), lit = order.slice(0, Math.ceil(full));
  return <Frame w={w} h={h} label={`100 little squares, ${P} of them colored`}>
    <rect x={x0 - 3} y={y0 - 3} width={side + 6} height={side + 6} rx={6} fill="#101821" stroke="#41546a" strokeWidth={2} />
    {order.map(i => { const n = lit.indexOf(i), on = n < 0 ? 0 : cl(full - n); return <g key={i}><rect x={x0 + (i % 10) * u + 1} y={y0 + Math.floor(i / 10) * u + 1} width={u - 2} height={u - 2} rx={2} fill={dark(W_C, 0.34)} />{on > 0 && <rect x={x0 + (i % 10) * u + 1} y={y0 + Math.floor(i / 10) * u + 1} width={u - 2} height={u - 2} rx={2} fill={dark(P_C, 0.9)} opacity={on} />}</g>; })}
    {G.gr > 0.01 && gs.map((g, i) => { const xs = g.map(q => q % 10), ys = g.map(q => Math.floor(q / 10)), a = Math.min(...xs), b = Math.min(...ys); return <rect key={i} x={x0 + a * u} y={y0 + b * u} width={(Math.max(...xs) - a + 1) * u} height={(Math.max(...ys) - b + 1) * u} rx={3} fill="none" stroke={O_C} strokeWidth={2.2} opacity={G.gr} />; })}
    <T x={x} y={h * 0.2 + f * 0.36} f={f} c={P_C} t={`${P}%`} o={G.a} /><Fr x={x} y={h * 0.5} f={f * 0.88} c={P_C} t={frac ?? `${P}/100`} o={G.b} /><T x={x} y={h * 0.82 + f * 0.36} f={f} c={P_C} t={dec} o={G.c} />
  </Frame>;
}

// ════════ 2. a bar: percents over it, amounts under it ════════
/** `f`: the part is coloured; `cut`: the equal pieces; `one`: a single piece and what it is; `v`: the amount of the part; `hp`, `hv`, `hw`: the percent, the part, the whole are not known yet; `p`: another percent, `wh`: another whole */
export type PartLook = { f?: number; cut?: number; one?: number; v?: number; hp?: number; hv?: number; hw?: number; p?: number };
export type PartOf = { p: number; whole: number; /** a piece, in percents */ step: number; money?: boolean; /** the bar goes this far, in percents */ most?: number; unit?: string };
export function PartFig({ e, s, w, h }: { e: PartOf; s: PartLook; w: number; h: number }): ReactElement {
  const P = s.p ?? e.p, G = useGlide({ f: s.f ?? 0, cut: s.cut ?? 0, one: s.one ?? 0, v: s.v ?? 0, hp: s.hp ?? 0, hv: s.hv ?? 0, hw: s.hw ?? 0, p: P / 100 }, 1100), f = fsOf(h), most = Math.max(e.most ?? 100, 100), pad = 12, u = (w - 2 * pad) / most, X = (v: number): number => pad + v * u, bh = cl(h * 0.2, 34, 62), y = (h - bh) / 2, n = Math.round(most / e.step), up = y - 6, lo = y + bh + 6, part = (e.whole * P) / 100, row = f * 2, end = X(100), over = most > 100;
  const val = (v: number): string => amt(v, e.money);
  return <Frame w={w} h={h} label={`${s.hp ? 'some' : P}% of ${s.hw ? 'a number' : val(e.whole)}`}>
    <Bar x={X(0)} y={y} w={100 * u} h={bh} c={dark2(W_C)} />{over && <rect x={X(100)} y={y} width={(most - 100) * u} height={bh} rx={5} fill="#101821" stroke="#334155" strokeWidth={1.4} strokeDasharray="5 5" />}
    <Bar x={X(0)} y={y} w={G.p * 100 * u * soft(G.f)} h={bh} c={P_C} />
    {G.cut > 0.01 && Array.from({ length: n - 1 }, (_, i) => <line key={i} x1={X((i + 1) * e.step)} x2={X((i + 1) * e.step)} y1={y} y2={y + bh * soft(G.cut * 1.6 - (0.6 * i) / n)} stroke="#0d1218" strokeWidth={2.2} />)}
    {G.one > 0.01 && <g opacity={G.one}><rect x={X(0) + 2} y={y + 1} width={e.step * u - 4} height={bh - 2} rx={4} fill={dark(O_C, 0.92)} stroke="#fff3cf" strokeWidth={1.6} /></g>}
    {over && <line x1={end} x2={end} y1={y - 4} y2={y + bh + 4} stroke="#dbe4ee" strokeWidth={3} strokeLinecap="round" />}
    <Brace x0={X(0)} x1={X(e.step)} y={up - 4} c={O_C} t={`${e.step}%`} f={f} w={w} o={G.one} up /><Brace x0={X(0)} x1={X(e.step)} y={lo + 4} c={O_C} t={val((e.whole * e.step) / 100)} f={f} w={w} o={G.one} />
    <Tick x={end} y={up} c={W_C} t="100%" f={f} up w={w} /><Tick x={end} y={lo} c={W_C} t={val(e.whole)} f={f} w={w} o={1 - G.hw} /><Tick x={end} y={lo} c={W_C} t="?" f={f} w={w} o={G.hw} />
    <Brace x0={X(0)} x1={X(G.p * 100)} y={up - row - 3} c={P_C} t={`${P}%`} f={f} w={w} o={cl(G.f * 3 - 1) * (1 - G.hp)} up /><Brace x0={X(0)} x1={X(G.p * 100)} y={up - row - 3} c={P_C} t="? %" f={f} w={w} o={cl(G.f * 3 - 1) * G.hp} up />
    <Brace x0={X(0)} x1={X(G.p * 100)} y={lo + row + 3} c={P_C} t={val(part)} f={f} w={w} o={G.v * (1 - G.hv)} /><Brace x0={X(0)} x1={X(G.p * 100)} y={lo + row + 3} c={P_C} t="?" f={f} w={w} o={cl(G.f * 3 - 1) * G.hv * (1 - G.v)} />
  </Frame>;
}
/** the empty bar: the same blue, deep */
const dark2 = (c: string): string => `#${[1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.62).toString(16).padStart(2, '0')).join('')}`;

// ════════ 3. an old amount, a new one ════════
/** a piece that comes (above 0) or goes; `t`: its name */
export type Piece = { pc: number; t?: string };
export type Change = { old: number; pcs: Piece[]; money?: boolean; names: readonly [string, string] };
/** `cut`: the piece is marked on the old bar; `go`: the new bar comes, and the piece with it or away from it; `t`: what the pieces are; `n`: the new amount; `fit`: how often the piece fits into the old bar; `hp`: the percent is not known yet */
export type ChangeLook = { cut?: number; go?: number; t?: number; n?: number; fit?: number; hp?: number; k?: number };
export const newOf = (e: Change): number => r2(e.old + e.pcs.reduce((n, p) => n + (e.old * p.pc) / 100, 0));
export function ChangeFig({ e, s, w, h }: { e: Change; s: ChangeLook; w: number; h: number }): ReactElement {
  const all = e.pcs.reduce((n, p) => n + p.pc, 0), up = all > 0, one = e.pcs.length === 1, G = useGlide({ cut: s.cut ?? 0, go: s.go ?? 0, t: s.t ?? 0, n: s.n ?? 0, fit: s.fit ?? 0, hp: s.hp ?? 0, all: all / 100 }, 1300), f = fsOf(h), pad = 8, most = Math.max(100, 100 + Math.max(all, 0)), u = (w - 2 * pad) / most, X = (v: number): number => pad + v * u, bh = cl(h * 0.17, 30, 52), gap = f * 1.15 + 12, y1 = (h - 2 * bh - gap * 3.1) / 2 + gap * 0.95, y2 = y1 + bh + gap * 1.25, go = soft(G.go), val = (v: number): string => amt(v, e.money), size = Math.abs(all), pieceC = up ? A_C : M_C, keepTo = up ? 100 : 100 + all, times = Math.round(100 / Math.max(1, size));
  const named = (p: Piece): string => { const v = val(Math.abs((e.old * p.pc) / 100)); return `${p.t ? `${p.t} ` : ''}${G.hp > 0.5 ? '' : `${Math.abs(p.pc)}% = `}${v}`; };
  let at = 100;
  return <Frame w={w} h={h} label={`${e.names[0]} ${val(e.old)}${s.go ? `, ${e.names[1]} ${val(newOf(e))}` : ''}`}>
    <T x={X(0) + 2} y={y1 - 8} f={f} c={W_C} t={e.names[0]} a="start" /><T x={X(100) - 2} y={y1 - 8} f={f} c={W_C} t={val(e.old)} a="end" />
    <Bar x={X(0)} y={y1} w={100 * u} h={bh} c={W_C} />
    {G.fit > 0.01 && times > 1 && Array.from({ length: times - 1 }, (_, i) => { const x = X((i + 1) * size); return <line key={i} x1={x} x2={x} y1={y1} y2={y1 + bh * soft(G.fit * 1.6 - (0.6 * i) / times)} stroke="#0d1218" strokeWidth={2.6} />; })}
    {!up && G.cut > 0.01 && <Bar x={X(keepTo)} y={y1} w={size * u} h={bh} c={M_C} o={G.cut} />}
    <T x={up || G.cut < 0.5 ? X(50) : X(keepTo / 2)} y={y1 + bh / 2 + f * 0.36} f={f} c="#ffffff" t={up || G.cut < 0.5 ? '100%' : `${keepTo}%`} o={G.hp > 0.5 || G.fit > 0.1 ? 0 : 1} /><T x={X(0) + 2} y={y1 + bh + 7 + f * 0.86} f={f} c={INK} t={`the piece fits ${times} times`} a="start" o={G.fit} />
    {go > 0.01 && <g opacity={cl(go * 2)}><Bar x={X(0)} y={mixN(y1, y2, go)} w={keepTo * u} h={bh} c={P_C} />
      {!up && <Bar x={X(keepTo)} y={y2} w={size * u} h={bh} c={M_C} ghost o={go} />}
      {up && e.pcs.map((p, i) => { const x = at; at += p.pc; return <Bar key={i} x={X(x) + (1 - go) * 40} y={y2} w={p.pc * u} h={bh} c={i ? O_C : A_C} o={go} />; })}
      <T x={X(keepTo / 2)} y={mixN(y1, y2, go) + bh / 2 + f * 0.36} f={f} c="#ffffff" t={`${keepTo}%`} o={G.hp > 0.5 ? 0 : 1} />
    </g>}
    {one ? <Brace x0={X(up ? 100 : keepTo)} x1={X(up ? 100 + size : 100)} y={up ? y2 - 5 : y1 + bh + 6} c={pieceC} t={named(e.pcs[0])} f={f} w={w} o={G.t} up={up} />
      : e.pcs.map((p, i) => { const x0 = 100 + e.pcs.slice(0, i).reduce((n, q) => n + q.pc, 0); return <Brace key={i} x0={X(x0)} x1={X(x0 + p.pc)} y={i ? y2 + bh + 5 : y2 - 5} c={i ? O_C : A_C} t={named(p)} f={f} w={w} o={G.t} up={!i} />; })}
    <T x={X(0) + 2} y={y2 + bh + 8 + f * 0.86} f={f} c={P_C} t={e.names[1]} a="start" o={go} /><T x={one ? X(up ? 100 + size : keepTo) - 2 : X(0) + 2 + wide(`${e.names[1]}  `, f)} y={y2 + bh + 8 + f * 0.86} f={f} c={P_C} t={val(newOf(e))} a={one ? 'end' : 'start'} o={G.n} />
  </Frame>;
}

// ════════ 4. money that grows, year by year ════════
/** `y`: how many years have passed; `t`: the interest together, `n`: all the money */
export type YearsLook = { y?: number; t?: number; n?: number; one?: number };
export type Loan = { P: number; r: number; y: number };
export const yearOf = (e: Loan): number => r2((e.P * e.r) / 100);
export function YearsFig({ e, s, w, h, most = Math.max(e.y, 3) }: { e: Loan; s: YearsLook; w: number; h: number; most?: number }): ReactElement {
  const Y = s.y ?? 0, G = useGlide({ y: Y, t: s.t ?? 0, n: s.n ?? 0, one: s.one ?? 0 }, 1500), f = fsOf(h), I = yearOf(e), side = f * 4.4, cw = (w - side - 10) / (most + 1), bw = cw * 0.74, base = h - f * 1.5, top = f * 1.6, k = (base - top) / (e.P * (1 + (e.r * most) / 100)), X = (i: number): number => 6 + i * cw + (cw - bw) / 2, last = Math.round(cl(G.y, 0, most)), xe = X(last) + bw;
  return <Frame w={w} h={h} label={`${usd(e.P)}, and ${usd(I)} more every year, ${Y} years`}>
    <line x1={4} x2={w - side + 4} y1={base} y2={base} stroke={DIM} strokeWidth={2} strokeLinecap="round" />
    {Array.from({ length: most + 1 }, (_, i) => { const o = i === 0 ? 1 : cl((G.y - i + 1) * 3); return <g key={i}><Bar x={X(i)} y={base - e.P * k} w={bw} h={e.P * k} c={W_C} o={o} />{Array.from({ length: i }, (_, j) => { const drop = j === i - 1 ? (1 - soft(G.y - i + 1)) * 26 : 0; return <Bar key={j} x={X(i)} y={base - (e.P + (j + 1) * I) * k - drop} w={bw} h={Math.max(3, I * k - 1.5)} c={O_C} o={j === i - 1 ? cl((G.y - i + 1) * 1.6) : o} />; })}<T x={X(i) + bw / 2} y={base + 6 + f * 0.8} f={f * 0.9} c={i <= Y ? INK : DIM} t={i ? `${i}` : 'now'} /></g>; })}
    <T x={Math.max(X(0) + bw / 2, wide(usd(e.P), f) / 2 + 2)} y={base - e.P * k - 8} f={f} c={W_C} t={usd(e.P)} o={1 - (last ? 0 : G.n)} />
    {G.y > 0.5 && <g opacity={Math.max(G.t, G.one)}><path d={`M${xe + 3} ${base - e.P * k - 1} h7 V${base - (e.P + last * I) * k + 1} h-7`} fill="none" stroke={O_C} strokeWidth={2.4} strokeLinejoin="round" /><T x={xe + 15} y={base - (e.P + (last * I) / 2) * k + f * 0.36} f={f} c={O_C} t={`+ ${usd(I * last)}`} a="start" /></g>}
    <T x={X(last) + bw / 2} y={base - (e.P + last * I) * k - 8} f={f} c={P_C} t={usd(e.P + last * I)} o={G.n} />
  </Frame>;
}

// ════════ 5. bars, one under the other ════════
/** `k`: how many of them are there */
export type RowsLook = { k?: number };
export type Row = { t: string; v: number; c: string; say: string };
export function RowsFig({ rows, s, w, h }: { rows: Row[]; s: RowsLook; w: number; h: number }): ReactElement {
  const G = useGlide({ k: s.k ?? rows.length }, 1100), f = fsOf(h), n = rows.length, most = Math.max(...rows.map(r => r.v)), bh = Math.min(46, h / n - f * 1.35 - 12), all = n * (bh + f * 1.35 + 8), y0 = (h - all) / 2;
  return <Frame w={w} h={h} label={rows.map(r => `${r.t}: ${r.say}`).join(', ')}>{rows.map((r, i) => { const o = cl(G.k - i), y = y0 + i * (bh + f * 1.35 + 8) + f * 1.2 + 3, W = ((w - 16) * r.v) / most; return <g key={i}><T x={10} y={y - 7} f={f} c={r.c} t={r.t} a="start" o={o} /><Bar x={8} y={y} w={W * soft(o)} h={bh} c={r.c} />{/^\d+\/\d+$/.test(r.say) ? <Fr x={8 + W / 2} y={y + bh / 2} f={Math.min(f * 0.8, bh * 0.42)} c="#ffffff" t={r.say} o={cl(o * 3 - 2)} /> : <T x={8 + Math.max(W, wide(r.say, f) + 14) / 2} y={y + bh / 2 + f * 0.36} f={f} c="#ffffff" t={r.say} o={cl(o * 3 - 2)} />}</g>; })}</Frame>;
}
