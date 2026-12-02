"use client";

// How to use (Julian, it. 269 / 274): a guided tour of the page, for a child (and a parent), shown as if someone sat
// beside them: a hand goes to each control and really uses it — it slides along the operation tabs and opens one, turns
// the digit drums up and down, changes a digit, picks DECIMAL and adds a decimal place, gives a number a minus… — while
// the explanation balloon says what it is for (with the voice when it is on). The rest of the page dims. It goes on by
// itself at the pace of the words; Back / Pause / Next / Skip at the bottom (Pause holds the hand and the voice where
// they are; Resume goes on from there). At the end (or Skip) the page is put back as it was before the tour.
// Addition first; the other operations and a tour of the whole app later.

import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainClear, explainHold, explainRetarget, explainSpoken, explainTour, explainWhenShown, nav, pauseAll, readMs, resumeAll, voiceCtl } from '../math/shared';
import type { Problem } from './useProblem';

// (the first of them that is on the screen)
const visible = (els: Element[]): HTMLElement | null =>
  (els.find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) as HTMLElement | undefined) ?? null;
const all = (sel: string) => [...document.querySelectorAll(sel)];
const one = (sel: string) => visible(all(sel));
const byText = (re: RegExp) => visible(all('button').filter(b => re.test(b.textContent?.trim() ?? '')));
const els = (...e: (HTMLElement | null | undefined)[]) => e.filter((x): x is HTMLElement => !!x);

// What a stop does on the page: the hand moves (screen points), taps, and the page really changes
interface Act {
  point: (el: HTMLElement | null, fx?: number, fy?: number) => Promise<boolean>;
  tap: () => Promise<boolean>;
  wait: (ms: number) => Promise<boolean>;
  light: (targets: HTMLElement[]) => void;
  p: () => Problem;
  // (it. 275) a real explanation: started, then stopped after a few steps; `until` waits (paused: standing still)
  explain: { start: () => void; stop: () => void };
  until: (ok: () => boolean, maxMs: number) => Promise<boolean>;
  hide: () => void;
}
// (`said`: its act already took the time — no reading time after it)
// (`intro`: what the hand shows before the words come — Julian, it. 276: over both drums first, then the words)
interface Stop { find: () => HTMLElement[]; kid: string; act?: (a: Act) => Promise<boolean>; intro?: (a: Act) => Promise<boolean>; self?: boolean; said?: boolean }

// (a drum's arrows are on its right part: the upper half counts up, the lower half down)
const UP: [number, number] = [0.81, 0.3];
const DOWN: [number, number] = [0.81, 0.72];
const drum = (label: RegExp) => visible(all('[role="spinbutton"]').filter(e => label.test(e.getAttribute('aria-label') ?? '')));

// (Julian, it. 276) each stop's words start by saying what comes now: "First…", "Next…", "Last…"
const STOPS: Stop[] = [
  { find: () => { const nav = byText(/^Addition$/)?.closest('nav') as HTMLElement | null; return els(nav); },
    kid: 'First, the tabs on top. Here you pick what to do: add, take away, multiply, divide, or fractions.',
    act: async a => {
      // along the tabs to Fractions and back, then one is opened and closed again
      if (!(await a.point(byText(/^Addition$/)))) return false;
      if (!(await a.point(byText(/^Fractions$/)))) return false;
      if (!(await a.point(byText(/^Addition$/)))) return false;
      if (!(await a.point(byText(/^Subtraction$/)))) return false;
      if (!(await a.tap())) return false;
      a.p().selectOp('subtraction');
      if (!(await a.wait(1600))) return false;
      if (!(await a.point(byText(/^Addition$/)))) return false;
      if (!(await a.tap())) return false;
      a.p().selectOp('addition');
      return a.wait(600);
    } },
  { find: () => els(...all('[data-drumbox]').filter(e => e.getBoundingClientRect().width > 0).slice(0, 2) as HTMLElement[], drum(/^N1/), drum(/^N2/)),
    kid: 'Next, the wheels. The green arrow gives a number one more digit. The red arrow takes one away.',
    intro: async a => {
      if (!(await a.point(drum(/^N1/)))) return false;
      if (!(await a.point(drum(/^N2/)))) return false;
      return a.point(drum(/^N1/));
    },
    act: async a => {
      const n1 = () => drum(/^N1/);
      if (!(await a.point(n1(), ...UP))) return false;
      for (let i = 0; i < 2; i++) {
        if (!(await a.tap())) return false;
        const p = a.p();
        p.handleDigitCountChange('n1', Math.min(12, p.digitCounts[p.activeOp].n1 + 1));
        if (!(await a.wait(900))) return false;
      }
      if (!(await a.point(n1(), ...DOWN))) return false;
      if (!(await a.tap())) return false;
      { const p = a.p(); p.handleDigitCountChange('n1', Math.max(1, p.digitCounts[p.activeOp].n1 - 1)); }
      return a.wait(900);
    } },
  { find: () => { const d = one('.steps-scroll [data-variant]'); return els(d); },
    kid: 'Next, the digits. You can change any digit yourself, to make your own numbers!',
    act: async a => {
      const first = one('.steps-scroll [data-variant]');
      if (!first) return true;
      // the last digit of the top number (its row: the cells level with the first one)
      const t = first.getBoundingClientRect().top;
      const row = all('.steps-scroll [data-variant]').filter(e => Math.abs(e.getBoundingClientRect().top - t) < 3) as HTMLElement[];
      const last = row.sort((x, y) => x.getBoundingClientRect().left - y.getBoundingClientRect().left)[row.length - 1];
      a.light(els(last));
      if (!(await a.point(last))) return false;
      for (let i = 0; i < 2; i++) {
        if (!(await a.tap())) return false;
        const p = a.p();
        p.cycleDigit('n1', p.num1.digits.length - 1, 1);
        if (!(await a.wait(800))) return false;
      }
      return true;
    } },
  { find: () => els(one('[aria-label="Whole numbers or numbers with decimals"]')),
    kid: 'Next, this switch: whole numbers, or numbers with a decimal point. Here you choose how many digits come after the point.',
    act: async a => {
      const sw = () => one('[aria-label="Whole numbers or numbers with decimals"]');
      if (!(await a.point(sw(), 0.75, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseType('float');
      if (!(await a.wait(900))) return false;
      const plus = one('[aria-label="More decimal places in N1"]');
      a.light(els(sw(), plus, one('[aria-label="More decimal places in N2"]')));
      if (!(await a.point(plus))) return false;
      if (!(await a.tap())) return false;
      a.p().changeDecimals('n1', 1);
      if (!(await a.wait(1400))) return false;
      a.light(els(sw()));
      if (!(await a.point(sw(), 0.25, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseType('integer');
      return a.wait(800);
    } },
  { find: () => els(one('[aria-label="Natural numbers or numbers with signs"]')),
    kid: 'And this one: plain numbers, or numbers that can have a minus in front.',
    act: async a => {
      const sw = () => one('[aria-label="Natural numbers or numbers with signs"]');
      if (!(await a.point(sw(), 0.75, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseSignMode('integer');
      if (!(await a.wait(1000))) return false;
      const sign = one('[aria-label="Toggle sign of N1"]');
      a.light(els(sw(), sign));
      if (!(await a.point(sign))) return false;
      if (!(await a.tap())) return false;
      a.p().toggleSign('n1');
      if (!(await a.wait(1400))) return false;
      a.light(els(sw()));
      if (!(await a.point(sw(), 0.25, 0.5))) return false;
      if (!(await a.tap())) return false;
      a.p().chooseSignMode('natural');
      return a.wait(800);
    } },
  { find: () => els(one('[aria-label="Step delay"]')),
    kid: 'Next, the step delay. It makes me wait a little longer after each step.',
    act: async a => {
      const d = drum(/^Step delay/);
      if (!(await a.point(d, ...UP))) return false;
      return a.tap();
    } },
  { find: () => els(byText(/^Explain to Me$/)),
    kid: 'Now the big button. Press Explain to Me, and I show you, step by step, how it is done! Look:', said: true,
    act: async a => {
      // (Julian, it. 275) it really starts: the first steps of the explanation, with their words and voice, then it
      // stops and the tour goes on
      if (!(await a.point(byText(/^Explain to Me$/)))) return false;
      if (!(await a.tap())) return false;
      a.hide();
      a.explain.start();
      a.light(els(one('.steps-scroll')));
      if (!(await a.until(() => nav.step >= 3, 45000))) return false;
      // the third step's words to their end (the fourth held back meanwhile)
      const release = explainHold();
      const heard = await explainSpoken();
      const ok = await a.wait(heard ? 700 : 2500);
      a.explain.stop();
      release();
      return ok && a.wait(700);
    } },
  { find: () => els(one('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]'), one('button[aria-label="One step back"]')?.parentElement as HTMLElement | null),
    kid: 'Next, Pause, Prev and Next. Pause stops everything. Prev and Next go one step back, or one step on.',
    act: async a => {
      if (!(await a.point(one('button[title="Stop for a moment, exactly here"], button[title="Go on from here"]')))) return false;
      if (!(await a.point(one('button[aria-label="One step back"]')))) return false;
      return a.point(one('button[aria-label="One step on"]'));
    } },
  { find: () => els(one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]'), one('[aria-label="Choose the voice"]')),
    kid: 'Next, my voice. Tap the speaker to hear me read. The little arrow picks a voice.', self: true,
    act: async a => {
      if (!(await a.point(one('[aria-label="Read aloud"], [aria-label="Stop reading aloud"]')))) return false;
      if (!(await a.tap())) return false;
      return a.point(one('[aria-label="Choose the voice"]'));
    } },
  { find: () => els(one('[role="switch"][aria-label^="Learning mode"]')),
    kid: 'Last, Learning and Testing. When you are ready, switch to Testing and try it yourself. Have fun!',
    act: async a => { const m = one('[role="switch"][aria-label^="Learning mode"]'); if (!(await a.point(m, 0.75, 0.5))) return false; return a.tap(); } },
];

interface Box { left: number; top: number; width: number; height: number }
const PAD = 6;
const MOVE_MS = 850;
const AFTER_MS = 1100;

export function HowToUseButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }): ReactElement {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title="A short tour of this page"
      className="shrink-0 flex items-center gap-1.5 h-[1.875rem] pl-1.5 pr-3 rounded-full border border-cyan-500/50 bg-zinc-900/80 text-[11px] font-black uppercase tracking-wider text-cyan-300 whitespace-nowrap cursor-pointer transition-[filter,translate] hover:brightness-125 hover:-translate-y-px disabled:opacity-40 disabled:cursor-default disabled:hover:translate-y-0">
      <span aria-hidden="true" className="w-5 h-5 rounded-full bg-cyan-500 text-zinc-950 flex items-center justify-center text-[12px] leading-none">?</span>
      How to use
    </button>
  );
}

export function HowToUseTour({ panelRef, problemRef, stepDelay, setStepDelay, explain, onEnd }: {
  panelRef: RefObject<HTMLDivElement | null>; problemRef: RefObject<Problem>; stepDelay: number; setStepDelay: (i: number) => void;
  explain: { start: () => void; stop: () => void }; onEnd: () => void;
}): ReactElement | null {
  // (an explanation started by the tour is running: Pause holds it too)
  const explaining = useRef(false);
  const [step, setStep] = useState(0);
  const [hole, setHole] = useState<Box | null>(null);
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const handRef = useRef<HTMLDivElement>(null);
  const targets = useRef<HTMLElement[]>([]);
  // (the hand's point on the screen; kept in screen terms so it follows the page when it scrolls)
  const aim = useRef<{ el: HTMLElement; fx: number; fy: number } | null>(null);
  // what the page was before the tour (put back at the end)
  const before = useRef<{ p: ReturnType<Problem['snapshot']>; delay: number } | null>(null);
  if (!before.current) before.current = { p: problemRef.current.snapshot(), delay: stepDelay };
  const end = () => {
    const b = before.current;
    if (b) { problemRef.current.restore(b.p); setStepDelay(b.delay); }
    explainClear(true);
    onEnd();
  };

  const toPanel = (r: { left: number; top: number; width: number; height: number }): Box | null => {
    const p = panelRef.current;
    if (!p) return null;
    const pr = p.getBoundingClientRect();
    return { left: r.left - pr.left - p.clientLeft + p.scrollLeft, top: r.top - pr.top - p.clientTop + p.scrollTop, width: r.width, height: r.height };
  };
  const measure = () => {
    const ts = targets.current.filter(e => e.isConnected);
    if (ts.length) {
      const rs = ts.map(e => e.getBoundingClientRect()).filter(r => r.width || r.height);
      if (rs.length) {
        const l = Math.min(...rs.map(r => r.left)) - PAD, t = Math.min(...rs.map(r => r.top)) - PAD;
        const b = toPanel({ left: l, top: t, width: Math.max(...rs.map(r => r.right)) + PAD - l, height: Math.max(...rs.map(r => r.bottom)) + PAD - t });
        setHole(prev => (prev && b && Math.abs(prev.left - b.left) < 0.5 && Math.abs(prev.top - b.top) < 0.5 && Math.abs(prev.width - b.width) < 0.5 && Math.abs(prev.height - b.height) < 0.5 ? prev : b));
      }
    }
    const a = aim.current;
    if (a && a.el.isConnected) {
      const r = a.el.getBoundingClientRect();
      const f = toPanel({ left: r.left + r.width * a.fx, top: r.top + r.height * a.fy, width: 0, height: 0 });
      if (f) setHand(prev => (prev && Math.abs(prev.x - f.left) < 0.5 && Math.abs(prev.y - f.top) < 0.5 ? prev : { x: f.left, y: f.top }));
    }
  };
  useEffect(() => {
    const t = window.setInterval(measure, 120);
    window.addEventListener('resize', measure);
    return () => { window.clearInterval(t); window.removeEventListener('resize', measure); };
  });

  // Pause: the hand and the voice hold where they are
  const togglePause = () => {
    const p = !pausedRef.current;
    pausedRef.current = p;
    setPaused(p);
    if (p) { voiceCtl.pause(); handRef.current?.getAnimations().forEach(x => x.pause()); if (explaining.current) pauseAll(); }
    else { voiceCtl.resume(); handRef.current?.getAnimations().forEach(x => x.play()); if (explaining.current) resumeAll(); }
  };
  useEffect(() => () => { if (pausedRef.current) voiceCtl.resume(); }, []);

  useEffect(() => {
    let live = true;
    const stop = STOPS[step];
    if (!stop) { end(); return; }
    // (a wait that stands still while paused; false: the stop was left)
    const wait = async (ms: number) => {
      let left = ms;
      while (left > 0) {
        await new Promise(r => { window.setTimeout(r, 100); });
        if (!live) return false;
        if (!pausedRef.current) left -= 100;
      }
      return live;
    };
    const point = async (el: HTMLElement | null, fx = 0.5, fy = 0.5) => {
      if (!el) return live;
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      aim.current = { el, fx, fy };
      measure();
      return wait(MOVE_MS);
    };
    const tap = async () => {
      handRef.current?.animate([{ scale: '1' }, { scale: '0.78' }, { scale: '1' }], { duration: 420, easing: 'ease-in-out' });
      return wait(450);
    };
    // (more of the page lit: the balloon moves under all of it)
    const light = (ts: HTMLElement[]) => { targets.current = ts; measure(); const b = ts.filter(e => e.getAttribute('role') !== 'spinbutton'); if (b.length) explainRetarget(b); };
    const until = async (ok: () => boolean, maxMs: number) => {
      let left = maxMs;
      while (!ok() && left > 0) {
        if (!(await wait(200))) return false;
        left -= 200;
      }
      return live;
    };
    const hide = () => { aim.current = null; setHand(null); };
    const act: Act = {
      point, tap, wait, light, until, hide, p: () => problemRef.current,
      explain: {
        start: () => { explaining.current = true; explain.start(); },
        stop: () => { explaining.current = false; explain.stop(); },
      },
    };
    (async () => {
      // (each stop starts from the page as it was: a stop left half-way — Next, Back — leaves nothing behind)
      if (step > 0 && before.current) problemRef.current.restore(before.current.p);
      if (!stop.self) {
        targets.current = stop.find();
        const t0 = targets.current[0];
        if (t0) aim.current = { el: t0, fx: 0.5, fy: 0.5 };
        measure();
        if (!(await wait(MOVE_MS))) return;
        if (stop.intro && !(await stop.intro(act))) return;
      }
      // (a drum's wheel is drawn apart from its box: the balloon goes under the box, N1 / N2 with it)
      const boxes = targets.current.filter(e => e.getAttribute('role') !== 'spinbutton');
      const anchor = boxes.length ? boxes : targets.current.slice(0, 1);
      explainTour(stop.kid, stop.self ? targets.current : anchor);
      await explainWhenShown();
      if (!live) return;
      if (stop.self) { targets.current = stop.find(); measure(); if (!(await wait(400))) return; }
      // the hand shows it while the words are said; then the words' end, then on
      const shown = stop.act ? stop.act(act) : wait(300);
      const heard = explainSpoken();
      if (!(await shown)) return;
      if (!(await heard) && !stop.said) { if (!(await wait(readMs(stop.kid) * 0.5))) return; }
      if (!(await wait(AFTER_MS))) return;
      if (live) setStep(s => (s === step ? s + 1 : s));
    })();
    return () => {
      live = false;
      if (explaining.current) { explaining.current = false; if (pausedRef.current) resumeAll(); explain.stop(); }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const panel = panelRef.current;
  if (!panel) return null;
  const btn = 'px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-black uppercase tracking-[1.2px] sm:tracking-[1.5px] cursor-pointer transition-[filter,translate] hover:brightness-125 active:translate-y-px disabled:opacity-40 disabled:cursor-default';
  return (
    <>
      {createPortal(
        <>
          {/* nothing on the page can be clicked during the tour (the balloon's 🔊 / ▾ can: they are above) */}
          <div className="absolute inset-0 z-[34]" aria-hidden="true" />
          {hole && (
            <div aria-hidden="true" className="absolute z-[35] pointer-events-none rounded-xl border-2 border-cyan-300/80 transition-[left,top,width,height] duration-700 ease-in-out"
              style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height, boxShadow: '0 0 0 200vmax rgba(0,0,0,0.6), 0 0 18px rgba(103,232,249,0.6)' }} />
          )}
          {hand && (
            <div ref={handRef} aria-hidden="true" className="absolute z-[45] pointer-events-none text-[2.25rem] leading-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)] transition-[left,top] ease-in-out"
              style={{ left: hand.x, top: hand.y, translate: '-35% -8%', transitionDuration: `${MOVE_MS - 50}ms`, transitionProperty: paused ? 'none' : 'left, top' }}>👆</div>
          )}
        </>,
        panel,
      )}
      {createPortal(
        <div role="group" aria-label="How to use" className="fixed z-[200] left-1/2 -translate-x-1/2 bottom-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-1.5 sm:gap-2 rounded-2xl border border-cyan-500/40 bg-[#0f1a21]/95 px-2 sm:px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)] w-max max-w-[calc(100vw-1rem)]">
          {/* (Julian, it. 276) Pause / Resume first; Back and Next side by side */}
          <button type="button" className={`${btn} ${paused ? 'border-[#145c2a] bg-[#1d7a3c]' : 'border-[#7a5200] bg-[#b07a00]'} text-white min-w-[5.25rem]`} onClick={togglePause}>{paused ? 'Resume' : 'Pause'}</button>
          <button type="button" className={`${btn} border-zinc-600 text-zinc-200`} disabled={step === 0} onClick={() => { if (pausedRef.current) togglePause(); setStep(s => Math.max(0, s - 1)); }}>Back</button>
          <button type="button" className={`${btn} border-cyan-600 bg-cyan-700 text-white`} onClick={() => { if (pausedRef.current) togglePause(); setStep(s => s + 1); }}>{step >= STOPS.length - 1 ? 'Done' : 'Next'}</button>
          <span className="text-[11px] font-bold text-zinc-400 tabular-nums whitespace-nowrap min-w-9 text-center">{Math.min(step + 1, STOPS.length)} / {STOPS.length}</span>
          <button type="button" className={`${btn} border-zinc-700 text-zinc-400`} onClick={end}>Skip</button>
        </div>,
        document.body,
      )}
    </>
  );
}
