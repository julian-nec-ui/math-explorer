"use client";

import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';

export type Mode = 'learning' | 'testing';

// A label scaled down to fit its box with a transform, not zoom (Firefox shrank the zoomed "Step by step" far too much,
// it. 225): the transform doesn't change the layout, so the measuring can't feed back into itself
// (`left`: scaled towards its left edge, for a label at the start of a row)
export const FitScale = ({ children, pad = 12, left = false }: { children: ReactNode; pad?: number; left?: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => { const k = Math.min(1, (box.clientWidth - pad) / Math.max(1, el.offsetWidth)); el.style.transform = k < 1 ? `scale(${k})` : ''; };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [pad]);
  return <span ref={ref} className={`inline-block whitespace-nowrap ${left ? 'origin-left' : 'origin-center'}`}>{children}</span>;
};
// A two-way switch (Julian): a knob slides between the two halves; the active half's name is lit (the first: cyan, the
// second: amber). A click picks the half under it, clicking the active half does nothing; the keyboard (detail 0)
// toggles. `ms`: how long the knob takes to slide over
export function SlideToggle<T extends string>({ value, options, labels, onChange, disabled = false, ms = 300, ariaLabel, className = 'w-[13rem]', labelClass = 'text-[11px] tracking-wider', ease }: { value: T; options: [T, T]; labels: [ReactNode, ReactNode]; onChange: (v: T) => void; disabled?: boolean; ms?: number; ariaLabel: string; className?: string; labelClass?: string; ease?: string }): ReactElement {
  const second = value === options[1];
  // (the same ease both ways, as the page's own change: slow at both ends)
  const motion = { transitionDuration: `${ms}ms`, transitionTimingFunction: ease ?? (ms > 600 ? 'cubic-bezier(0.65, 0, 0.35, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)') };
  // (Julian, it. 267) the knob can also be taken and slid with a finger or the mouse: it follows, and let go it settles on
  // the half it is nearer (a tap / click picks a half as before)
  const knobRef = useRef<HTMLSpanElement>(null);
  const grab = useRef<{ id: number; x: number; base: number; max: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [drag, setDrag] = useState<number | null>(null);
  const knobMax = (btn: HTMLElement) => Math.max(0, btn.clientWidth - 6 - (knobRef.current?.offsetWidth ?? btn.clientWidth / 2));
  return (
    <button
      onPointerDown={e => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const max = knobMax(e.currentTarget);
        grab.current = { id: e.pointerId, x: e.clientX, base: second ? max : 0, max, moved: false };
      }}
      onPointerMove={e => {
        const g = grab.current;
        if (!g || g.id !== e.pointerId) return;
        const dx = e.clientX - g.x;
        if (!g.moved && Math.abs(dx) < 5) return;
        if (!g.moved) { g.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        setDrag(Math.min(g.max, Math.max(0, g.base + dx)));
      }}
      onPointerUp={e => {
        const g = grab.current;
        grab.current = null;
        if (!g || !g.moved) return;
        dragged.current = true;
        window.setTimeout(() => { dragged.current = false; }, 0);
        const at = Math.min(g.max, Math.max(0, g.base + e.clientX - g.x));
        setDrag(null);
        const v = at > g.max / 2 ? options[1] : options[0];
        if (v !== value) onChange(v);
      }}
      onPointerCancel={() => { grab.current = null; setDrag(null); }}
      type="button"
      role="switch"
      aria-checked={second}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={e => {
        // (the click that ends a slide: already handled)
        if (dragged.current) { dragged.current = false; return; }
        if (e.detail === 0) { onChange(second ? options[0] : options[1]); return; }
        const r = e.currentTarget.getBoundingClientRect();
        const v = e.clientX < r.left + r.width / 2 ? options[0] : options[1];
        if (v !== value) onChange(v);
      }}
      className={`relative grid grid-cols-2 shrink-0 ${className} h-[1.875rem] p-[3px] rounded-full border border-zinc-700 bg-zinc-900/80 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)] cursor-pointer touch-pan-y select-none disabled:cursor-default disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-cyan-400`}
    >
      {/* the knob: under the active half, sliding from one to the other */}
      <span
        ref={knobRef}
        aria-hidden="true"
        style={drag !== null ? { translate: `${drag}px 0`, transitionDuration: '0ms' } : motion}
        className={`absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-full transition-[translate,background-color,box-shadow] ${second
          ? 'translate-x-full bg-linear-to-b from-amber-500 to-amber-700 shadow-[0_0_10px_rgba(245,158,11,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]'
          : 'translate-x-0 bg-linear-to-b from-cyan-500 to-cyan-700 shadow-[0_0_10px_rgba(6,182,212,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]'}`}
      />
      {options.map((o, n) => (
        <span key={o} style={{ transitionDuration: `${Math.min(ms, 600)}ms` }} className={`relative z-10 flex items-center justify-center ${labelClass} font-black uppercase whitespace-nowrap transition-colors ${value === o ? 'text-white' : 'text-zinc-500'}`}>
          {labels[n]}
        </span>
      ))}
    </button>
  );
}

// Learning mode / Testing mode (Julian): under the operation's name, learning on at first. The knob slides as long as
// the page itself changes (1.5s: the test frame's entrance / exit) — to the right going to Testing, to the left going
// back to Learning. (Julian) it starts fast, then slows down and settles gently — both ways
// (one word each: with a big minimum font size in the browser, 'Learning mode' didn't fit its half)
export function ModeToggle({ mode, onChange, disabled = false }: { mode: Mode; onChange: (m: Mode) => void; disabled?: boolean }): ReactElement {
  return (
    <SlideToggle value={mode} options={['learning', 'testing']} labels={['Learning', 'Testing']} onChange={onChange} disabled={disabled} ms={1500} ease="cubic-bezier(0.16, 1, 0.3, 1)"
      ariaLabel={mode === 'testing' ? 'Testing mode (switch to learning mode)' : 'Learning mode (switch to testing mode)'} />
  );
}
