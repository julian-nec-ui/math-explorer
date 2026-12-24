"use client";

// (it. 1027, Julian: "bright, bevelled buttons with shadows") the solid opened by hand: one big button — Unfold it / Fold it
// up — and a slider that stops it anywhere on the way; the shape can be turned at any moment, open or closed
import { KeyIcon } from '../../ui/KeyIcon';
import { calm, keyC } from './bigKey';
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
    <div data-vo-net className={`w-full flex items-center justify-center gap-(--k-gap) ${small ? 'px-1' : ''}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <button type="button" data-vo-net-go onClick={go} aria-pressed={open} className={`mxb shrink-0 inline-grid! justify-items-center ${small ? 'is-small px-3.5!' : ''}`} style={keyC(c)}>
        <span style={{ gridArea: '1/1' }} aria-hidden={open} className={`inline-flex items-center gap-2 ${open ? 'invisible' : ''}`}><KeyIcon n="net" />Unfold it</span>
        <span style={{ gridArea: '1/1' }} aria-hidden={!open} className={`inline-flex items-center gap-2 ${open ? '' : 'invisible'}`}><KeyIcon n="box" />Fold it up</span>
      </button>
      <input type="range" min={0} max={1000} value={Math.round(u * 1000)} aria-label="how far it is open" className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-8'} max-w-[22rem]`} style={{ accentColor: calm(c) }}
        onChange={e => { cancelAnimationFrame(raf.current); onU(Number(e.target.value) / 1000); }} />
    </div>
  );
}
