"use client";

// (it. 1203, Julian: "a piece pressed: a nicer animation, three or four ways for each, at random") « Take it apart »: how a piece comes in. Each kind of piece has
// its four ways, all of them about the piece itself; never the same twice in a row. `k` runs 0 → 1; SolidTree draws the solid from it
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { type Piece } from './solidPieces';
import { type TriAnchors } from './volSpace';

/** card: it flies out of its card and grows · spin: the solid turns once · draw: its lines one by one · out: its triangle leaves the solid and lands flat ·
 *  paint: its faces coloured all the way round · unroll: the solid rolls, its side comes off flat · look: tipped to show it from above, and back · fill: from
 *  the floor up · flip: over like a coin */
export type Way = 'card' | 'spin' | 'draw' | 'out' | 'paint' | 'unroll' | 'look' | 'fill' | 'flip';
const WAYS: Record<'line' | 'side' | 'base' | 'whole' | 'volume' | 'first', Way[]> = {
  line: ['out', 'draw', 'spin', 'card'], side: ['unroll', 'paint', 'spin', 'card'], base: ['look', 'paint', 'card', 'flip'],
  whole: ['paint', 'spin', 'card', 'flip'], volume: ['fill', 'spin', 'card', 'flip'], first: ['card', 'spin', 'flip'],
};
const MS: Record<Way, number> = { card: 1100, spin: 1700, draw: 1900, out: 1700, paint: 1800, unroll: 1900, look: 2300, fill: 2000, flip: 1200 };
const kindOf = (p: Piece, first: boolean): keyof typeof WAYS => (first ? 'first' : p.tri ? 'line' : p.lit === 'side' ? 'side' : p.lit === 'base' || p.lit === 'top' ? 'base' : p.id === 'V' ? 'volume' : 'whole');
export type Spot = { x: number; y: number; k: number };
/** where a solid is seen: the middle of its room, how large it is drawn */
export const spotOf = (el: Element | null | undefined): Spot | null => { const r = el?.getBoundingClientRect(), m = el?.querySelector<SVGSVGElement>('svg[data-vo-spin]')?.getScreenCTM(); return r && r.width && m ? { x: r.x + r.width / 2, y: r.y + r.height / 2, k: m.a } : null; };
/** from where it was to where it is now — once VolSpin has fitted it to its new room (its own observer is the older one: told first, before anything is painted) */
export const glideFrom = (el: HTMLElement, a: Spot, ms: number, fade = false): (() => void) => {
  const ro = new ResizeObserver(() => {
    ro.disconnect(); const b = spotOf(el); if (!b) return;
    const from = `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.k / b.k})`;
    el.animate(fade ? [{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }] : [{ transform: from }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)' });
  });
  ro.observe(el); return () => ro.disconnect();
};
export const soft01 = (x: number): number => { const u = Math.max(0, Math.min(1, x)); return u * u * u * (u * (6 * u - 15) + 10); };

export function usePieceWay(root: RefObject<HTMLElement | null>, anchors: RefObject<TriAnchors | null>, ghost: RefObject<SVGSVGElement | null>) {
  const [fx, setFx] = useState<{ way: Way; k: number } | null>(null), raf = useRef(0), used = useRef<Partial<Record<string, Way[]>>>({}), last = useRef<Way | null>(null);
  const hide = useCallback(() => { if (ghost.current) ghost.current.style.opacity = '0'; }, [ghost]);
  const stop = useCallback(() => { cancelAnimationFrame(raf.current); hide(); setFx(null); }, [hide]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // « out »: the triangle, from its three corners on the solid to the three of the flat one
  const flyTri = (kind: string, cols: string[], k: number): void => {
    const g = ghost.current, a = anchors.current, m = a?.svg?.getScreenCTM(), P = a?.tris[kind] ?? a?.tris.D, flat = root.current?.querySelector<SVGPathElement>('[data-tri]'), f = flat?.getScreenCTM(), o = root.current?.getBoundingClientRect();
    if (!g || !m || !P || !flat || !f || !o) return;
    const [x, y0, y1, x1] = flat.dataset.tri!.split(' ').map(Number), Q = [[x, y0], [x, y1], [x1, y1]], u = soft01((k - 0.22) / 0.7), lift = Math.sin(Math.PI * u) * 26;
    const at = P.map((p, i) => { const s = [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f], q = [f.a * Q[i][0] + f.e, f.d * Q[i][1] + f.f]; return [s[0] + (q[0] - s[0]) * u - o.x, s[1] + (q[1] - s[1]) * u - lift - o.y]; });
    const d = (i: number, j: number) => `M${at[i][0].toFixed(1)} ${at[i][1].toFixed(1)}L${at[j][0].toFixed(1)} ${at[j][1].toFixed(1)}`, [face, ...sides] = [...g.children];
    face.setAttribute('d', `${d(0, 1)}L${at[2][0].toFixed(1)} ${at[2][1].toFixed(1)}Z`);
    ([[0, 1], [1, 2], [0, 2]] as const).forEach(([i, j], n) => { sides[n].setAttribute('d', d(i, j)); sides[n].setAttribute('stroke', cols[n]); });
    g.style.opacity = String(Math.min(1, k / 0.12, (1 - k) / 0.04));
  };
  /** the piece is there: bring it in. `from`: its card (none: it can't fly out of it). True: the figure's own way in, not the window's soft one */
  const start = (p: Piece, first: boolean, from: Spot | null): boolean => {
    const kind = kindOf(p, first), all = WAYS[kind].filter(w => from || w !== 'card'), seen = used.current[kind] ?? [], left = all.filter(w => !seen.includes(w)), fresh = (left.length ? left : all).filter(w => w !== last.current), pool = fresh.length ? fresh : all;
    const way = pool[Math.floor(Math.random() * pool.length)], fig = root.current?.querySelector<HTMLElement>('.sv-solid'); last.current = way; used.current[kind] = left.length ? [...seen, way] : [way]; // (each of its ways once, before any comes again)
    cancelAnimationFrame(raf.current); hide();
    if (way === 'card' && fig && from) glideFrom(fig, from, MS.card, true);
    if (way === 'flip') fig?.animate([{ transform: 'perspective(70rem) rotateY(-110deg) scale(0.8)', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'perspective(70rem) rotateY(12deg) scale(1.02)', offset: 0.75 }, { transform: 'perspective(70rem) rotateY(0deg)' }], { duration: MS.flip, easing: 'ease-in-out' });
    const t0 = performance.now(), step = () => {
      const k = Math.min(1, (performance.now() - t0) / MS[way]);
      if (way === 'out' && p.tri) flyTri(p.tri.kind, p.tri.cols, k);
      if (k < 1) { setFx({ way, k }); raf.current = requestAnimationFrame(step); } else { hide(); setFx(null); }
    };
    setFx({ way, k: 0 }); raf.current = requestAnimationFrame(step);
    return way === 'card' || way === 'flip';
  };
  return { fx, start, stop };
}
