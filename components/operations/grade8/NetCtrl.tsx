"use client";

// (it. 1027, Julian: "bright, bevelled buttons with shadows") the solid opened by hand: one big button — Unfold it / Fold it
// up — and a slider that stops it anywhere on the way; the shape can be turned at any moment, open or closed
import { useEffect, useRef, type ReactElement } from 'react';

export function NetCtrl({ u, onU, c, small = false }: { u: number; onU: (u: number) => void; c: string; small?: boolean }): ReactElement {
  const raf = useRef(0), live = useRef(onU);
  live.current = onU;
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const open = u > 0.5;
  const go = () => {
    cancelAnimationFrame(raf.current);
    const from = u, to = open ? 0 : 1, ms = 2900 * Math.abs(to - from) + 200;
    let t = 0, last = performance.now();
    const step = (now: number) => { t += Math.min(50, now - last); last = now; const x = Math.min(1, t / ms); live.current(from + (to - from) * x); if (x < 1) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  };
  return (
    <div data-vo-net className={`w-full flex items-center justify-center gap-3 ${small ? 'px-1' : ''}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <button type="button" data-vo-net-go onClick={go} aria-pressed={open}
        className={`shrink-0 inline-grid items-center justify-items-center rounded-[0.8rem] border font-black tracking-wide cursor-pointer transition-[translate,filter] duration-150 hover:brightness-110 active:translate-y-[3px] ${small ? 'px-3.5 py-2 text-[0.8rem]' : 'px-5 py-2.5 text-[1rem]'}`}
        style={{ color: '#07131c', borderColor: `color-mix(in srgb, ${c} 60%, white)`, textShadow: '0 1px 0 rgba(255,255,255,.45)', background: `linear-gradient(180deg, color-mix(in srgb, ${c} 45%, white) 0%, ${c} 46%, color-mix(in srgb, ${c} 78%, black) 100%)`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.65), inset 0 -3px 5px rgba(0,0,0,.22), inset 2px 0 0 rgba(255,255,255,.18), inset -2px 0 0 rgba(0,0,0,.14), 0 3px 0 color-mix(in srgb, ${c} 52%, black), 0 5px 0 color-mix(in srgb, ${c} 32%, black), 0 9px 14px rgba(0,0,0,.55)` }}>
        <span style={{ gridArea: '1/1' }} aria-hidden={open} className={`inline-flex items-center gap-2 ${open ? 'invisible' : ''}`}><svg viewBox="0 0 20 20" className="h-[1.1em] w-[1.1em]" aria-hidden="true"><path d="M7 7h6v6H7zM7 1h6v6H7zM7 13h6v6H7zM1 7h6v6H1zM13 7h6v6h-6z" fill="currentColor" stroke={c} strokeWidth="1.1" /></svg>Unfold it</span>
        <span style={{ gridArea: '1/1' }} aria-hidden={!open} className={`inline-flex items-center gap-2 ${open ? '' : 'invisible'}`}><svg viewBox="0 0 20 20" className="h-[1.1em] w-[1.1em]" aria-hidden="true"><path d="M10 1.5 18 6v8l-8 4.500L2 14V6z" fill="currentColor" /><path d="M2 6l8 4.500L18 6M10 10.500v8" fill="none" stroke={c} strokeWidth="1.300" /></svg>Fold it up</span>
      </button>
      <input type="range" min={0} max={1000} value={Math.round(u * 1000)} aria-label="how far it is open" className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-8'} max-w-[22rem]`} style={{ accentColor: c }}
        onChange={e => { cancelAnimationFrame(raf.current); onU(Number(e.target.value) / 1000); }} />
    </div>
  );
}
