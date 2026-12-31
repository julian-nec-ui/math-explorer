"use client";

// (refactor step E2, moved from VolSpin.tsx as it was) Under a solid: spin / stop, Top view / Side view, and the degrees with their bars
import { KeyIcon } from '../../ui/KeyIcon';
import { calm, keyC } from './bigKey';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { bringFigure } from './bringFig';
import { VO_COL, type Turn, TURN0 } from './volSpace';

// (Julian: the sliders and buttons of the mock-up were missing on the board) X / Y / Z sliders, back to the start, spin
// slowly (around the axis picked: its own Y, X, or Z facing you), look from the top / the side
// (Julian) bigger, detailed icons on the buttons
const IcSpin = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".45" /><path d="M4.2 9.6A9 4 0 0 1 19.8 9.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><path d="M19.8 9.6l.4-3.4M19.8 9.6l-3.3-.9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><path d="M12 4v16" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" /><circle cx="12" cy="12" r="1.8" fill="currentColor" /></svg>;
const IcStop = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>;
const IcTop = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.2Q12 1 19 6.2Q12 11.4 5 6.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="6.2" r="1.9" fill="currentColor" /><path d="M12 10.2v4.3m-2.2-2.1 2.2 2.3 2.2-2.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx="12" cy="19" rx="7" ry="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="19" r="1" fill="currentColor" /></svg>;
const IcSide = ({ s }: { s: number }) => <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12Q5 7.5 8.5 12Q5 16.5 1.5 12Z" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="5" cy="12" r="1.4" fill="currentColor" /><path d="M9.6 12h2.6m-1.3-1.3 1.4 1.3-1.4 1.3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 6.5v11M22 6.5v11" stroke="currentColor" strokeWidth="1.8" /><ellipse cx="18" cy="6.5" rx="4" ry="1.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M14 17.5a4 1.6 0 0 0 8 0" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>;
// the degrees shown, -180 … 180. (it. 1141) Both ends are the same place, yet each is kept as it is: dragged to the right end, 180° was
// written -180° and the knob jumped to the left end. Only past an end (spinning) it goes over to the other
const wrapDeg = (a: number) => { const d = Math.round((a * 180) / Math.PI); return Math.abs(d) <= 180 ? d : ((((d + 180) % 360) + 360) % 360) - 180; };
export function VolSpinControls({ turn, onTurn, small = false, wide = false, touch = false, low = false, start = TURN0, busy = false, c = VO_COL[0][0], lead }: { /** (it. 1202) a key of the board's own, before the others: « Take it apart » */ lead?: ReactElement; c?: string; turn: Turn; onTurn: (t: Turn) => void; small?: boolean; wide?: boolean; touch?: boolean; low?: boolean; start?: Turn; busy?: boolean }): ReactElement {
  const [spin, setSpin] = useState<'x' | 'y' | 'z' | null>(null);
  const live = useRef({ turn, onTurn });
  live.current = { turn, onTurn };
  useEffect(() => {
    if (!spin) return;
    let raf = 0;
    const step = () => { const c = live.current.turn, d = 0.004; live.current.onTurn(spin === 'x' ? { ...c, ax: c.ax + d } : spin === 'z' ? { ...c, az: c.az + d } : { ...c, ay: c.ay + d }); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [spin]);
  // (it. 1192, Julian: "Top view, Side view: a child knows what a view is; pressed once more, back to where it began, without going to Back to the start") the two
  // views stay lit while the shape is seen so; it glides there and back. Turned in any other way (a finger, a slider, Spin slowly), no view is lit
  const [view, setView] = useState<'top' | 'side' | null>(null), mine = useRef(new WeakSet<Turn>()), glide = useRef(0);
  // (it. 1202: only when a view is lit — asked at every frame of a spin, React took it for an endless loop: "Maximum update depth exceeded")
  const lit = useRef(view); lit.current = view;
  useEffect(() => { if (!mine.current.has(turn)) { cancelAnimationFrame(glide.current); if (lit.current) setView(null); } }, [turn]);
  useEffect(() => () => cancelAnimationFrame(glide.current), []);
  const goTo = (to: Turn, v: 'top' | 'side' | null = null): void => {
    setSpin(null); void bringFigure().then(() => {
      cancelAnimationFrame(glide.current); const from = live.current.turn, near = (k: 'ax' | 'ay' | 'az') => { const d = to[k] - from[k]; return from[k] + d - 2 * Math.PI * Math.round(d / (2 * Math.PI)); }, end = { ax: near('ax'), ay: near('ay'), az: near('az') };
      const far = Math.hypot(end.ax - from.ax, end.ay - from.ay, end.az - from.az), ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(750, 350 + far * 260), t0 = performance.now(); setView(v);
      const step = () => { const x = ms && far > 0.001 ? Math.min(1, (performance.now() - t0) / ms) : 1, k = 1 - (1 - x) ** 3, now = x < 1 ? { ax: from.ax + (end.ax - from.ax) * k, ay: from.ay + (end.ay - from.ay) * k, az: from.az + (end.az - from.az) * k } : { ...to }; mine.current.add(now); live.current.onTurn(now); if (x < 1) glide.current = requestAnimationFrame(step); };
      step();
    });
  };
  const see = (v: 'top' | 'side'): void => (view === v ? goTo(start) : goTo({ ...live.current.turn, ax: v === 'top' ? Math.PI / 2 - 0.05 : 0, az: 0 }, v));
  const ic = 21;
  // (it. 1072) what does something: bevelled — Spin slowly / Stop too (it. 1191, Julian: "it runs and stops, as a play key: like the ones beside it"); what is
  // chosen, the axis it goes round: round, lit while it goes
  const btn = 'mxk mxh', pick = (x: boolean) => `mxq is-row ${x ? 'is-on' : ''}`;
  // (it. 1140, Julian: "too small to work with") a phone: the degrees over the middle of their slider, the slider longer by their room and
  // a little lower (1.5px, held sideways 2.5) so they fit; sideways the first slider starts in line with Back to the start (`low`)
  const over = touch && small, down = low ? 2.5 : 1.5;
  const row = (k: 'ax' | 'ay' | 'az', name: string) => over ? (
    <label key={k} className="contents">
      <span className={`font-black ${k === 'ax' ? 'justify-self-end' : 'pl-[10px]'}`} style={{ color: `color-mix(in srgb, ${calm(c)} 60%, white)`, translate: `0 ${down}px` }}>{name}</span>
      <span className="relative h-8" style={{ marginTop: down }}>
        <input type="range" min={-180} max={180} value={wrapDeg(turn[k])} aria-label={`turn around ${name}`} className="block w-full h-8 cursor-pointer" style={{ accentColor: calm(c) }} onChange={e => { setSpin(null); onTurn({ ...turn, [k]: (+e.target.value * Math.PI) / 180 }); }} />
        <span className="absolute inset-x-0 text-center leading-none text-slate-300 tabular-nums pointer-events-none" style={{ bottom: 'calc(50% + 0.6rem)' }}>{wrapDeg(turn[k])}°</span>
      </span>
    </label>
  ) : (
    <label key={k} className="contents">
      <span className="font-black " style={{ color: `color-mix(in srgb, ${calm(c)} 60%, white)` }}>{name}</span>
      <input type="range" min={-180} max={180} value={wrapDeg(turn[k])} aria-label={`turn around ${name}`} className={`w-full cursor-pointer ${wide ? '' : 'h-8'}`} style={{ accentColor: calm(c) }} onChange={e => { setSpin(null); onTurn({ ...turn, [k]: (+e.target.value * Math.PI) / 180 }); }} />
      {/* (Julian) the degrees 6px from their own slider, well away from the next letter */}
      <span className="-ml-0.5 text-left text-slate-400 tabular-nums">{wrapDeg(turn[k])}°</span>
    </label>
  );
  return (
    // (it. 1050: while it is being built the sliders and the keys that turn it rest — dimmed, not to be pressed)
    <div data-vo-controls aria-disabled={busy || undefined} className={`w-full flex flex-col ${wide ? 'gap-2' : 'gap-[10px]'} ${small ? 'text-[0.62rem]' : 'text-[0.82rem]'} ${over ? 'not-first:mt-1.5' : ''} transition-opacity duration-300 ${busy ? 'opacity-45 pointer-events-none' : ''}`} style={{ fontFamily: 'Inter, system-ui, sans-serif', ...keyC(c) }}>
      {/* (it. 1202, Julian: "it lies under the arrow; find it another place, make the window bigger") not on a wide card: right under the shape, on a line of its own */}
      {lead && !wide && <div className="flex justify-center pb-1">{lead}</div>}
      {/* (Julian) on a wide card: X, Y, Z side by side, and all the buttons on one line, in two groups */}
      {/* (it. 985, Julian) a phone: each slider a 32px finger target (the bar and knob as before), the same 18px of room between the text above, X, Y, Z and the buttons below */}
      <div className={`grid items-center gap-x-2 ${wide ? 'gap-y-1' : 'gap-y-0.5'} ${wide ? 'grid-cols-[auto_1fr_3.6rem_auto_1fr_3.6rem_auto_1fr_2.8rem]' : over ? `gap-x-1! ${low ? 'grid-cols-[max(0.5rem,calc(50%-11.25rem))_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]' : 'grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]'}` : touch ? 'grid-cols-[auto_minmax(0,1fr)_2.1rem_auto_minmax(0,1fr)_2.1rem_auto_minmax(0,1fr)_1.9rem] gap-x-1!' : 'grid-cols-[auto_1fr_2.8rem]'}`}>{row('ax', 'X')}{row('ay', 'Y')}{row('az', 'Z')}</div>
      {/* (it. 1137) a finger's screen: what it goes round first, right under the shape; its words on the same line */}
      <div className={`flex flex-wrap items-center justify-center gap-(--k-gap) ${wide ? '' : touch ? 'flex-col-reverse' : 'flex-col'}`}>
      {/* (Julian) a phone: the four in two equal columns, a little bigger; "Spin around:" on its own line, its three buttons
          below in three equal columns, the same width as the rows above */}
      <div className={wide ? 'flex flex-wrap justify-center gap-(--k-gap)' : 'mx-cols grid w-full max-w-[22rem] grid-cols-2 gap-(--k-gap)'}>
        {wide && lead}
        <button type="button" className={btn} onClick={() => goTo(start)}><KeyIcon n="again" />Back to the start</button>
        <button type="button" className={btn} onClick={() => { if (spin) setSpin(null); else void bringFigure().then(() => setSpin('y')); }}>{/* (it. 1041, Julian: "Spin slowly / Stop keep the same width — no other key moves") both words stacked in one cell, the one
          not in use hidden: the key is as wide as the longer one */}<span className="inline-grid items-center justify-items-center">
          <span aria-hidden={!!spin} className={`inline-flex items-center gap-1.5 ${spin ? 'invisible' : ''}`} style={{ gridArea: '1/1' }}><IcSpin s={ic} />Spin slowly</span>
          <span aria-hidden={!spin} className={`inline-flex items-center gap-1.5 ${spin ? '' : 'invisible'}`} style={{ gridArea: '1/1' }}><IcStop s={ic} />Stop</span>
        </span></button>
        <button type="button" aria-pressed={view === 'top'} className={pick(view === 'top')} onClick={() => see('top')}><span className="inline-flex items-center gap-1.5"><IcTop s={ic} />Top view</span></button>
        <button type="button" aria-pressed={view === 'side'} className={pick(view === 'side')} onClick={() => see('side')}><span className="inline-flex items-center gap-1.5"><IcSide s={ic} />Side view</span></button>
      </div>
      {wide && <span className="h-5 w-px bg-slate-600" aria-hidden="true" />}
      <div className={wide ? 'flex flex-wrap items-center justify-center gap-(--k-gap)' : `mx-cols grid w-full max-w-[22rem] ${touch ? 'grid-cols-[auto_1fr_1fr_1fr] items-center' : 'grid-cols-3'} gap-(--k-gap)`}>
        <span className={`font-bold text-slate-400 ${wide ? '' : touch ? 'whitespace-nowrap' : 'col-span-3 text-center'}`}>Spin around:</span>
        {([['y', 'Y axis'], ['x', 'X axis'], ['z', 'Z axis']] as const).map(([a, n]) => <button key={a} type="button" className={pick(spin === a)} onClick={() => { if (spin === a) setSpin(null); else void bringFigure().then(() => setSpin(a)); }}>{n}</button>)}
      </div>
      </div>
    </div>
  );
}
