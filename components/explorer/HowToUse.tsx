"use client";

// How to use (Julian, it. 269): a guided tour of the page, for a child (and a parent). A hand goes to each control and
// taps it, the rest of the page dims, and the explanation balloon says what the control is for (with the voice when
// it is on). It goes on by itself at the pace of the words; Back / Next / Skip at the bottom. Addition first; the
// other operations and a tour of the whole app later.

import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainClear, explainSpoken, explainTour, explainWhenShown, readMs } from '../math/shared';

// (the first of them that is on the screen)
const visible = (els: Element[]): HTMLElement | null =>
  (els.find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e as HTMLElement).offsetParent !== null; }) as HTMLElement | undefined) ?? null;
const all = (sel: string) => [...document.querySelectorAll(sel)];
const byText = (re: RegExp) => all('button').filter(b => re.test(b.textContent?.trim() ?? ''));

interface Stop { find: () => HTMLElement[]; kid: string }
const STOPS: Stop[] = [
  { find: () => { const t = visible(byText(/^Addition$/)); const nav = t?.closest('nav'); return nav ? [nav as HTMLElement] : []; },
    kid: 'Here you pick what to do: add, take away, multiply, divide, or fractions.' },
  // (the drums may be drawn bigger than their box: their own wheels count too)
  { find: () => all('[data-drumbox]').filter(e => (e as HTMLElement).offsetParent !== null).slice(0, 2).flatMap(b => [b, ...b.querySelectorAll('[data-drum], .rounded-md')]) as HTMLElement[],
    kid: 'Turn these wheels to choose how many digits each number has.' },
  { find: () => { const d = visible(all('.steps-scroll [data-variant]')); return d ? [d] : []; },
    kid: 'Tap a digit to change it. You can make your own numbers!' },
  { find: () => { const w = visible(all('[aria-label="Whole numbers or numbers with decimals"]')); return w ? [w] : []; },
    kid: 'Whole numbers, or numbers with a decimal point.' },
  { find: () => { const w = visible(all('[aria-label="Natural numbers or numbers with signs"]')); return w ? [w] : []; },
    kid: 'Plain numbers, or numbers that can have a minus in front.' },
  { find: () => { const w = visible(all('[aria-label="Step delay"]')); return w ? [w] : []; },
    kid: 'This makes me wait a little longer after each step.' },
  { find: () => { const b = visible(byText(/^Explain to Me$/)); return b ? [b] : []; },
    kid: 'Press Explain to Me, and I show you, step by step, how it is done!' },
  { find: () => { const p = visible(all('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]')); const nav = visible(all('button[aria-label="One step back"]'))?.parentElement as HTMLElement | null; return [p, nav].filter((e): e is HTMLElement => !!e); },
    kid: 'Pause stops everything. Prev and Next go one step back, or one step on.' },
  { find: () => { const s = visible(all('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]')); const v = visible(all('[aria-label="Choose the voice"]')); return [s, v].filter((e): e is HTMLElement => !!e); },
    kid: 'Tap the speaker to hear me read. The little arrow picks a voice.' },
  { find: () => { const m = visible(all('[role="switch"][aria-label^="Learning mode"]')); return m ? [m] : []; },
    kid: 'When you are ready, switch to Testing and try it yourself. Have fun!' },
];
// (the voice step: the balloon stays where the step before put it — its own 🔊 is what the hand shows)
const SELF = 8;

interface Box { left: number; top: number; width: number; height: number }
const PAD = 6;
const AFTER_MS = 1200;

export function HowToUseButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }): ReactElement {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title="A short tour of this page"
      className="shrink-0 flex items-center gap-1.5 h-[1.875rem] pl-1.5 pr-3 rounded-full border border-cyan-500/50 bg-zinc-900/80 text-[11px] font-black uppercase tracking-wider text-cyan-300 whitespace-nowrap cursor-pointer transition-[filter,translate] hover:brightness-125 hover:-translate-y-px disabled:opacity-40 disabled:cursor-default disabled:hover:translate-y-0">
      <span aria-hidden="true" className="w-5 h-5 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center text-[12px] leading-none">?</span>
      How to use
    </button>
  );
}

export function HowToUseTour({ panelRef, onEnd }: { panelRef: RefObject<HTMLDivElement | null>; onEnd: () => void }): ReactElement | null {
  const [step, setStep] = useState(0);
  const [hole, setHole] = useState<Box | null>(null);
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const targets = useRef<HTMLElement[]>([]);

  // (where things are, in the panel's coordinates: the tour's layers are drawn in the panel, under the balloon)
  const toPanel = (r: DOMRect): Box | null => {
    const p = panelRef.current;
    if (!p) return null;
    const pr = p.getBoundingClientRect();
    return { left: r.left - pr.left - p.clientLeft + p.scrollLeft, top: r.top - pr.top - p.clientTop + p.scrollTop, width: r.width, height: r.height };
  };
  const measure = () => {
    const els = targets.current.filter(e => e.isConnected);
    if (!els.length) { setHole(null); return; }
    const rs = els.map(e => e.getBoundingClientRect());
    const u = new DOMRect(Math.min(...rs.map(r => r.left)) - PAD, Math.min(...rs.map(r => r.top)) - PAD, 0, 0);
    u.width = Math.max(...rs.map(r => r.right)) + PAD - u.left;
    u.height = Math.max(...rs.map(r => r.bottom)) + PAD - u.top;
    const b = toPanel(u);
    setHole(prev => (prev && b && Math.abs(prev.left - b.left) < 0.5 && Math.abs(prev.top - b.top) < 0.5 && Math.abs(prev.width - b.width) < 0.5 && Math.abs(prev.height - b.height) < 0.5 ? prev : b));
    // the hand: its fingertip on the first target's centre
    const f = toPanel(rs[0]);
    if (f) setHand(prev => { const x = f.left + f.width / 2, y = f.top + f.height / 2; return prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.y - y) < 0.5 ? prev : { x, y }; });
  };
  useEffect(() => {
    const t = window.setInterval(measure, 150);
    window.addEventListener('resize', measure);
    return () => { window.clearInterval(t); window.removeEventListener('resize', measure); };
  });

  // Each stop: the hand goes there, taps, the balloon says it; then on by itself once the words are over
  useEffect(() => {
    let live = true;
    const stop = STOPS[step];
    if (!stop) { explainClear(); onEnd(); return; }
    (async () => {
      if (step !== SELF) {
        targets.current = stop.find();
        targets.current[0]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        measure();
        await new Promise(r => { window.setTimeout(r, 900); });
        if (!live) return;
        handRef.current?.animate([{ scale: '1' }, { scale: '0.8' }, { scale: '1' }], { duration: 450, easing: 'ease-in-out' });
        explainTour(stop.kid, targets.current);
      } else {
        explainTour(stop.kid, targets.current);
        await explainWhenShown();
        await new Promise(r => { window.setTimeout(r, 400); });
        if (!live) return;
        targets.current = stop.find();
        measure();
        await new Promise(r => { window.setTimeout(r, 900); });
        if (!live) return;
        handRef.current?.animate([{ scale: '1' }, { scale: '0.8' }, { scale: '1' }], { duration: 450, easing: 'ease-in-out' });
      }
      await explainWhenShown();
      const heard = await explainSpoken();
      if (!heard) await new Promise(r => { window.setTimeout(r, readMs(stop.kid) * 0.6); });
      await new Promise(r => { window.setTimeout(r, AFTER_MS); });
      if (live) setStep(s => (s === step ? s + 1 : s));
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  useEffect(() => () => explainClear(), []);
  // Esc: the tour ends
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onEnd(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onEnd]);

  const panel = panelRef.current;
  if (!panel) return null;
  const btn = 'px-3.5 py-1.5 rounded-lg border text-xs font-black uppercase tracking-[1.5px] cursor-pointer transition-[filter,translate] hover:brightness-125 active:translate-y-px disabled:opacity-40 disabled:cursor-default';
  return (
    <>
      {createPortal(
        <>
          {/* nothing on the page can be clicked during the tour (the balloon's 🔊 / ▾ can: they are above) */}
          <div className="absolute inset-0 z-[34]" aria-hidden="true" />
          {/* the light on the control spoken of; everything else dimmed */}
          {hole && (
            <div aria-hidden="true" className="absolute z-[35] pointer-events-none rounded-xl border-2 border-cyan-300/80 transition-[left,top,width,height] duration-700 ease-in-out"
              style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height, boxShadow: '0 0 0 200vmax rgba(0,0,0,0.6), 0 0 18px rgba(103,232,249,0.6)' }} />
          )}
          {/* the hand, its fingertip on the control */}
          {hand && (
            <div ref={handRef} aria-hidden="true" className="absolute z-[45] pointer-events-none text-[2.25rem] leading-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)] transition-[left,top] duration-900 ease-in-out"
              style={{ left: hand.x, top: hand.y, translate: '-35% -8%' }}>👆</div>
          )}
        </>,
        panel,
      )}
      {createPortal(
        <div role="group" aria-label="How to use" className="fixed z-[200] left-1/2 -translate-x-1/2 bottom-[max(1rem,env(safe-area-inset-bottom))] flex items-center gap-2 rounded-2xl border border-cyan-500/40 bg-[#0f1a21]/95 px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
          <button type="button" className={`${btn} border-zinc-600 text-zinc-200`} disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>Back</button>
          <span className="text-[11px] font-bold text-zinc-400 tabular-nums whitespace-nowrap min-w-12 text-center">{Math.min(step + 1, STOPS.length)} / {STOPS.length}</span>
          <button type="button" className={`${btn} border-cyan-600 bg-cyan-700 text-white`} onClick={() => setStep(s => s + 1)}>{step >= STOPS.length - 1 ? 'Done' : 'Next'}</button>
          <button type="button" className={`${btn} border-zinc-700 text-zinc-400`} onClick={onEnd}>Skip</button>
        </div>,
        document.body,
      )}
    </>
  );
}
