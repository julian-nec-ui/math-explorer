"use client";

// How to use (Julian, it. 269 / 274): a guided tour of the page, for a child (and a parent), shown as if someone sat
// beside them: a hand goes to each control and really uses it — it slides along the operation tabs and opens one, turns
// the digit drums up and down, changes a digit, picks DECIMAL and adds a decimal place, gives a number a minus… — while
// the explanation balloon says what it is for (with the voice when it is on). The rest of the page dims. It goes on by
// itself at the pace of the words; Back / Pause / Next / Skip at the bottom (Pause holds the hand and the voice where
// they are; Resume goes on from there). At the end (or Skip) the page is put back as it was before the tour.
// Addition first; the other operations and a tour of the whole app later.

// (it. 335) The stops are in tourStops.ts (Learning) and lessonStops.ts (Lessons), the small finders in tourHelpers.ts

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainClear, explainCurrentKey, explainRetarget, explainSpoken, explainTour, explainWhenShown, pauseAll, readMs, resumeAll, setAway, voiceCtl } from '../math/shared';
import type { Problem } from './useProblem';
import { getProg, prepareTourVoice, savedVoiceOn, sentences } from './voice';
import { lessonsTour } from '../testing/lessons/lessonsTour';
import { type Act, type Stop, TOUR_SPOKEN_MS, tourCtx } from './tourHelpers';
import { GENERAL_STOPS, STOPS, TOURS } from './tourStops';
import { balloonHold } from './ExplainBalloon';
import { wakeHold } from './wakeLock';
import { onHold } from './logoutGuard';
import { LESSON_STOPS } from './lessonStops';
import { stepsStop } from './tours/generalStops';
import { noStepsWindow } from './StepsWindow';

interface Box { left: number; top: number; width: number; height: number }
const PAD = 6;
const MOVE_MS = 850;
const AFTER_MS = 1100;

// (it. 333) the button is in its own small file, so the page doesn't load the tour itself until it is needed
export { HowToUseButton } from './HowToUseButton';

// (it. 284) two labels in one place: as wide as the wider, `on` shows the second (the tour bar keeps its size)
function Both({ on, a, b }: { on: boolean; a: ReactNode; b: ReactNode }): ReactElement {
  return (
    <span className="inline-grid">
      <span className={`col-start-1 row-start-1 flex items-center justify-center gap-1 sm:gap-1.5 ${on ? 'invisible' : ''}`}>{a}</span>
      <span className={`col-start-1 row-start-1 flex items-center justify-center gap-1 sm:gap-1.5 ${on ? '' : 'invisible'}`}>{b}</span>
    </span>
  );
}

export function HowToUseTour({ panelRef, problemRef, stepDelay, setStepDelay, explain, onEnd, lessons = false, general = false }: {
  panelRef: RefObject<HTMLDivElement | null>; problemRef: RefObject<Problem>; stepDelay: number; setStepDelay: (i: number) => void;
  explain: { start: () => void; stop: () => void }; onEnd: () => void; lessons?: boolean; general?: boolean;
}): ReactElement | null {
  // (it. 323) the lessons keep quiet while the tour speaks
  useEffect(() => { if (!lessons) return; lessonsTour.on = true; return () => { lessonsTour.on = false; }; }, [lessons]);
  // (it. 465, Julian) on a phone the explanation window sits at the bottom, under this bar: its stop lifts the bar
  // (smoothly) to show it ('mx-tour-lift', px)
  const [lift, setLift] = useState(0);
  useEffect(() => {
    const on = (e: Event) => setLift(Math.max(0, Math.round((e as CustomEvent<{ px: number }>).detail?.px ?? 0)));
    window.addEventListener('mx-tour-lift', on);
    return () => window.removeEventListener('mx-tour-lift', on);
  }, []);
  // (it. 296) the step delay as it is now, and its setter
  const delayRef = useRef(stepDelay);
  delayRef.current = stepDelay;
  const setStepDelayRef = useRef(setStepDelay);
  setStepDelayRef.current = setStepDelay;
  // (it. 293) the page's latest Explain to Me / stop: a stop's own render is older than the example it put on the board
  const explainRef = useRef(explain);
  explainRef.current = explain;
  // (it. 293) the tour of the operation it was started in
  // (it. 400) Take a Tour: the common parts of the whole app
  tourCtx.p = () => problemRef.current;
  // (it. 699, Julian) no explanation window on a phone / an upright tablet: its stop is left out of the tour
  const stops = useRef((lessons ? LESSON_STOPS : general ? GENERAL_STOPS : TOURS[problemRef.current.activeOp] ?? STOPS).filter(s => !(s === stepsStop && noStepsWindow()) && !s.skip?.())).current;
  // (an explanation started by the tour is running: Pause holds it too)
  const explaining = useRef(false);
  const [step, setStep] = useState(0);
  const [hole, setHole] = useState<Box | null>(null);
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  // (it. 281) a short label beside the hand; the finger held down for a swipe
  const [caption, setCaption] = useState<{ text: string; side: boolean } | null>(null);
  // (it. 288) the label never covers the balloon, a menu, the tour bar or a control: of a few places around the hand
  // (its preferred one first) it takes the first that is free and on the screen
  const capRef = useRef<HTMLDivElement>(null);
  const capSide = useRef(false);
  capSide.current = !!caption?.side;
  // (its box at its full size — it pops in from small, so the drawn box is smaller at first — and as big as it gets while
  // it pops (12% over), plus 4px all round)
  const full = (el: HTMLElement) => {
    const b = el.getBoundingClientRect(), cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    const hw = (el.offsetWidth * 1.12) / 2 + 4, hh = (el.offsetHeight * 1.12) / 2 + 4;
    return { left: cx - hw, right: cx + hw, top: cy - hh, bottom: cy + hh };
  };
  const placeCaption = () => {
    const el = capRef.current;
    if (!el) return;
    const places = [
      ...(capSide.current ? ['calc(-100% - 1.6rem) 10%'] : ['1.4rem -150%']),
      '1.8rem -50%', 'calc(-100% - 1.8rem) -50%', 'calc(-100% - 0.75rem) -150%', '1.6rem 10%', 'calc(-100% - 1.6rem) 10%',
      '-50% 2.8rem', '-50% calc(-100% - 0.8rem)', '-50% calc(-100% - 3rem)', '1.8rem calc(-100% - 2rem)', 'calc(-100% - 1.8rem) calc(-100% - 2rem)',
    ];
    const avoid = [...document.querySelectorAll('[data-panel] > div.absolute.z-40 > [role="status"], [role="menu"], [role="group"][aria-label="How to use"], [role="group"][aria-label="Step controls"]:not([aria-hidden]), button, [role="switch"], [role="spinbutton"], [data-variant], [data-drum-real], [data-drumbox]')]
      .filter(e => !(e as HTMLElement).closest('[aria-hidden="true"]')).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    // (and just above / under the balloon, when the hand is on it — on a phone its 🔊 / ▾ are at its bottom)
    const prev = el.style.translate;
    const bal = document.querySelector('[data-panel] > div.absolute.z-40 > [role="status"]')?.getBoundingClientRect();
    if (bal) {
      el.style.translate = '0px 0px';
      const o = el.getBoundingClientRect(), hh = el.offsetHeight * 1.12, ww = el.offsetWidth;
      const yAbove = bal.top - 12 - hh - o.top, yUnder = bal.bottom + 12 - o.top;
      for (const dx of [-ww / 2, -ww, 0]) { places.push(`${Math.round(dx)}px ${Math.round(yAbove)}px`); places.push(`${Math.round(dx)}px ${Math.round(yUnder)}px`); }
    }
    let best = places[0], bestC = Infinity;
    for (const p of places) {
      el.style.translate = p;
      const r = full(el);
      const off = r.left < 4 || r.top < 4 || r.right > window.innerWidth - 4 || r.bottom > window.innerHeight - 4 ? 1e6 : 0;
      const c = off + avoid.reduce((s, o) => s + Math.max(0, Math.min(r.right, o.right) - Math.max(r.left, o.left)) * Math.max(0, Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top)), 0);
      if (c < bestC - 1) { best = p; bestC = c; }
      if (c === 0) break;
    }
    // (it keeps its place while that is still free: it doesn't hop about)
    if (prev && prev !== best) {
      el.style.translate = prev;
      const r = full(el);
      const free = !(r.left < 4 || r.top < 4 || r.right > window.innerWidth - 4 || r.bottom > window.innerHeight - 4) && !avoid.some(o => Math.min(r.right, o.right) - Math.max(r.left, o.left) > 1 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 1);
      if (free) return;
    }
    el.style.translate = best;
  };
  const placeRef = useRef(placeCaption);
  placeRef.current = placeCaption;
  useLayoutEffect(() => { if (capRef.current) capRef.current.style.translate = ''; placeRef.current(); }, [caption]);
  useLayoutEffect(() => placeRef.current());
  // (and again while it is shown: a menu opening, the balloon moving)
  useEffect(() => {
    if (!caption) return;
    const t = window.setInterval(() => placeRef.current(), 150);
    return () => window.clearInterval(t);
  }, [caption]);
  // (Julian, it. 283) the tour starts with the voice on, in Heart, once Heart is ready; at its end the voice is put
  // back as it was (on / off)
  const [voiceReady, setVoiceReady] = useState(false);
  useEffect(() => {
    let live = true;
    const was = savedVoiceOn();
    void prepareTourVoice().then(() => { if (live) setVoiceReady(true); });
    return () => { live = false; window.dispatchEvent(new CustomEvent('mx-voice', { detail: { on: was } })); };
  }, []);
  const [down, setDown] = useState(false);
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
  // (it. 286) the stop shown now: what it lights is found again when the board has been made anew under it (the page
  // put back at the stop's start, a digit count changed): the old elements are gone, the hole and the balloon follow
  // the new ones
  const curStop = useRef<Stop | null>(null);
  const measure = () => {
    if (targets.current.length && targets.current.every(e => !e.isConnected) && curStop.current && !curStop.current.self) {
      const fresh = curStop.current.find();
      if (fresh.length) {
        targets.current = fresh;
        const b = fresh.filter(e => e.getAttribute('role') !== 'spinbutton');
        explainRetarget(b.length ? b : fresh.slice(0, 1));
      }
    }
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
    else if (awayRef.current) {
      // (it. 467) back after the page was hidden: this stop again from its beginning (its words and the hand together)
      awayRef.current = false;
      setAway(false);
      handRef.current?.getAnimations().forEach(x => x.play());
      if (explaining.current) resumeAll();
      setRerun(r => r + 1);
    } else { voiceCtl.resume(); handRef.current?.getAnimations().forEach(x => x.play()); if (explaining.current) resumeAll(); }
  };
  // (it. 467, Julian: the screen off, another app) the tour pauses when the page is hidden, and waits for Resume
  const awayRef = useRef(false);
  const [rerun, setRerun] = useState(0);
  // (it. 470) the screen kept on while the tour runs (not while paused)
  useEffect(() => { wakeHold('tour', !paused); return () => wakeHold('tour', false); }, [paused]);
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'hidden' || pausedRef.current) return;
      togglePause();
      awayRef.current = true;
      setAway(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); if (awayRef.current) setAway(false); };
  });
  useEffect(() => () => { if (pausedRef.current) voiceCtl.resume(); }, []);
  // (it. 593) Log out asking: the tour pauses; on again if it stays
  const heldRef = useRef(false);
  const toggleRef = useRef(togglePause);
  toggleRef.current = togglePause;
  useEffect(() => onHold(on => {
    if (on) { if (!pausedRef.current) { toggleRef.current(); heldRef.current = true; } }
    else if (heldRef.current) { heldRef.current = false; if (pausedRef.current) toggleRef.current(); }
  }), []);

  useEffect(() => {
    if (!voiceReady) return;
    let live = true;
    const stop = stops[step];
    curStop.current = stop ?? null;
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
    const light = (ts: HTMLElement[], centre: HTMLElement | null = null) => {
      targets.current = ts;
      measure();
      if (centre) { centreBalloon(centre); return; }
      const b = ts.filter(e => e.getAttribute('role') !== 'spinbutton');
      if (b.length) explainRetarget(b);
    };
    // (Julian, it. 287) Explain to Me pressed: the whole board area is lit, and the balloon under it went down to the
    // panel's bottom, under the tour bar. Instead it goes to the middle of the lit part that is on the screen (above the
    // bar): an invisible 1px mark there, the balloon (as tall as it is now) centred on it; from there the explanation's
    // own balloons take over as before
    const centreBalloon = (area: HTMLElement) => {
      const p = panelRef.current;
      if (!p) return;
      const ar = area.getBoundingClientRect(), pr = p.getBoundingClientRect();
      // (it. 445: the player bar too, when shown — it sits just above this tour's bar)
      const barTop = Math.min(window.innerHeight, ...[...document.querySelectorAll('[role="group"][aria-label="How to use"], [role="group"][aria-label="Step controls"]:not([aria-hidden])')].map(e => e.getBoundingClientRect()).filter(r => r.height > 0).map(r => r.top));
      const top = Math.max(ar.top, 0), bottom = Math.min(ar.bottom, barTop - 8, window.innerHeight);
      const balloon = [...p.querySelectorAll<HTMLElement>(':scope > div.absolute.z-40')].find(e => e.style.visibility !== 'hidden' && e.getAttribute('aria-hidden') !== 'true');
      const bh = balloon?.firstElementChild?.getBoundingClientRect().height ?? 100;
      const y = Math.max(top, (top + bottom) / 2 - bh / 2 - 12);
      const mark = document.createElement('div');
      mark.setAttribute('aria-hidden', 'true');
      mark.style.cssText = `position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;left:${(ar.left + ar.right) / 2 - pr.left - p.clientLeft + p.scrollLeft}px;top:${y - pr.top - p.clientTop + p.scrollTop}px`;
      p.appendChild(mark);
      undos.push(() => mark.remove());
      explainRetarget([mark]);
    };
    const until = async (ok: () => boolean, maxMs: number) => {
      let left = maxMs;
      while (!ok() && left > 0) {
        if (!(await wait(200))) return false;
        left -= 200;
      }
      return live;
    };
    const hide = () => { aim.current = null; setHand(null); };
    // (it. 394) the words reaching a place in them: the voice's sentence and word, or — no voice — the time it takes to
    // read up to there, counted from when the words came
    let heardFrom = 0, seen = false, words = stop.kid, sayAt: Element[] = [];
    const say = async (text: string) => {
      words = text; seen = false;
      // (it. 396, Julian: "absolut interzis" to move) the balloon stays where the stop's words put it — for the voice stop,
      // not under its own buttons (that took it down to the bottom)
      const ts = sayAt.filter(e => e.isConnected);
      explainTour(text, ts.length ? ts : targets.current.filter(e => e.isConnected));
      await explainWhenShown();
      heardFrom = performance.now();
      return live;
    };
    const heard = async () => {
      const ok = await explainSpoken(TOUR_SPOKEN_MS);
      if (!live) return false;
      return ok ? live : wait(Math.max(0, readMs(words) * 0.7 - (performance.now() - heardFrom)));
    };
    const at = async (re: RegExp) => {
      const ss = sentences(words);
      let s = -1, w = 0;
      for (let i = 0; i < ss.length && s < 0; i++) { const m = re.exec(ss[i]); if (m) { s = i; w = ss[i].slice(0, m.index).split(/\s+/).filter(Boolean).length; } }
      if (s < 0) return live;
      const before = ss.slice(0, s).join(' ') + ' ' + ss[s].split(/\s+/).slice(0, w).join(' ');
      const readTo = before.trim() ? readMs(before) * 0.85 : 0;
      let waited = 0;
      return until(() => {
        // (only this stop's words: the last stop's voice may still be the one known)
        const pg0 = getProg(), pg = pg0 && pg0.key === explainCurrentKey() ? pg0 : null;
        // (w: Infinity — that sentence said to its end, between two sentences)
        if (pg) { seen = true; return pg.s > s || (pg.s === s && pg.w >= w); }
        // (the voice done with these words — or none: the reading time)
        if (seen) return true;
        waited = performance.now() - heardFrom;
        return waited >= readTo * (savedVoiceOn() ? 1.25 : 1);
      }, 30000);
    };
    const undos: (() => void)[] = [];
    const act: Act = {
      point, tap, wait, light, until, hide, at, say, heard, p: () => problemRef.current,
      delay: { get: () => delayRef.current, set: i => setStepDelayRef.current(i) },
      press: d => setDown(d),
      caption: (t, side = false) => setCaption(t ? { text: t, side } : null),
      onLeave: u => { undos.push(u); },
      explain: {
        start: () => { explaining.current = true; explainRef.current.start(); },
        stop: () => { explaining.current = false; explainRef.current.stop(); },
      },
    };
    (async () => {
      // (each stop starts from the page as it was: a stop left half-way — Next, Back — leaves nothing behind)
      if (step > 0 && before.current) problemRef.current.restore(before.current.p);
      // (Julian, it. 286) the last stop's words dissolve where they are as the hand leaves for this one; this stop's
      // balloon grows in under what it speaks of when its words come (it doesn't slide across the page)
      explainClear(true);
      if (stop.prep) { undos.push(stop.prep()); if (!(await wait(120))) return; }
      if (!stop.self) {
        targets.current = stop.find();
        const t0 = targets.current[0];
        if (t0) aim.current = { el: t0, fx: 0.5, fy: 0.5 };
        measure();
        if (!(await wait(MOVE_MS))) return;
        if (stop.intro && !(await stop.intro(act))) return;
      }
      // (a drum's wheel is drawn apart from its box: the balloon goes under the box, N1 / N2 with it)
      // (found again now: the board may have been made anew since the stop began — it. 286)
      if (!stop.self) { const fresh = stop.find(); if (fresh.length) targets.current = fresh; }
      const boxes = targets.current.filter(e => e.getAttribute('role') !== 'spinbutton');
      const anchor = boxes.length ? boxes : targets.current.slice(0, 1);
      sayAt = stop.self ? [...targets.current] : anchor;
      balloonHold(false); // (it. 448: a stop's held balloon is let go when the next stop's words come)
      explainTour(stop.kid, sayAt);
      await explainWhenShown();
      heardFrom = performance.now();
      if (!live) return;
      if (stop.self) { targets.current = stop.find(); measure(); if (!(await wait(400))) return; }
      // the hand shows it while the words are said; then the words' end, then on
      const shown = stop.act ? stop.act(act) : wait(300);
      const heard = explainSpoken(TOUR_SPOKEN_MS);
      if (!(await shown)) return;
      undos.splice(0).forEach(u => u());
      if (!(await heard) && !stop.said) { if (!(await wait(readMs(stop.kid) * 0.5))) return; }
      if (!(await wait(AFTER_MS))) return;
      if (live) setStep(s => (s === step ? s + 1 : s));
    })();
    return () => {
      live = false;
      undos.splice(0).forEach(u => u());
      balloonHold(false);
      setCaption(null);
      setDown(false);
      if (explaining.current) { explaining.current = false; if (pausedRef.current) resumeAll(); explainRef.current.stop(); }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, voiceReady, rerun]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const panel = panelRef.current;
  if (!panel) return null;
  // (Julian, it. 281) the tour bar's buttons look like the page's own: Pause / Resume as the page's Pause (amber, green
  // when paused, with ⏸ / ▶), Back and Next as one pair of the page's Prev / Next — the same blue, 1px of shade between
  // them, their outer ends cut to an arrow's point (Back's to the left, Next's to the right) — sinking in when pressed
  // (it. 284) the bar never changes size: each button / the counter is as wide as its widest label (both drawn in one
  // grid cell, the other hidden), so Pause ↔ Resume, Next ↔ Done, 9 ↔ 10 don't move its border. On a phone: smaller
  const raised = 'shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.25),0_1px_0_rgba(0,0,0,0.45),0_2px_5px_rgba(0,0,0,0.35)]';
  const press3d = 'cursor-pointer select-none touch-manipulation transition-[box-shadow,filter] duration-150 ease-out hover:brightness-115 disabled:opacity-40 disabled:cursor-default disabled:hover:brightness-100';
  const label = 'text-[10px] sm:text-xs font-black uppercase tracking-[0.8px] sm:tracking-[1.5px] text-white text-shadow-[0_1px_1px_rgba(0,0,0,0.45)] whitespace-nowrap';
  // (it. 284) the push: one movement down while the finger / button is held, one back when let go — never two at once
  // (it was a CSS :active and a click animation over each other: jerky). A tap too short to see still shows it whole
  const PUSH = [{ translate: '0 0', scale: '1' }, { translate: '0 2px', scale: '0.95' }];
  const push = {
    onPointerDown: (e: { currentTarget: HTMLButtonElement }) => {
      const el = e.currentTarget;
      if (el.disabled) return;
      el.getAnimations().forEach(a => a.cancel());
      el.dataset.pushAt = String(performance.now());
      el.animate(PUSH, { duration: 110, easing: 'ease-out', fill: 'forwards' });
    },
    onPointerUp: (e: { currentTarget: HTMLButtonElement }) => release(e.currentTarget),
    onPointerLeave: (e: { currentTarget: HTMLButtonElement }) => release(e.currentTarget),
    onPointerCancel: (e: { currentTarget: HTMLButtonElement }) => release(e.currentTarget),
  };
  function release(el: HTMLButtonElement) {
    const at = Number(el.dataset.pushAt);
    if (!at) return;
    delete el.dataset.pushAt;
    const back = el.animate([...PUSH].reverse(), { duration: 220, delay: Math.max(0, 110 - (performance.now() - at)), easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)', fill: 'forwards' });
    back.finished.then(() => el.getAnimations().forEach(a => a.cancel())).catch(() => {});
  }
  const arrowBtn = `${label} ${press3d} flex items-center gap-1 h-7 sm:h-[1.875rem] [--tip:0.6rem] sm:[--tip:0.8rem] bg-linear-[90deg,#0c3460_0%,#104070_30%,#40668c_55%,#185082_78%,#0b2f56_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25)]`;
  const icon = 'w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0';
  const chev = 'w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0';
  const last = step >= stops.length - 1;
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
          {/* (it. 474, Julian: lit on the balloon's own buttons — 🔊, ▾, Aa — the cyan frame was under the balloon, behind
              them) the frame once more above the balloon (z-40), without the dimming, so it is always in front */}
          {hole && (
            <div aria-hidden="true" className="absolute z-[41] pointer-events-none rounded-xl border-2 border-cyan-300/80 transition-[left,top,width,height] duration-700 ease-in-out"
              style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height, boxShadow: '0 0 18px rgba(103,232,249,0.6)' }} />
          )}
          {hand && (
            <div ref={handRef} aria-hidden="true" className="absolute z-[45] pointer-events-none text-[2.25rem] leading-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)] transition-[left,top,scale] ease-in-out"
              style={{ left: hand.x, top: hand.y, translate: '-35% -8%', scale: down ? '0.84' : '1', transitionDuration: `${MOVE_MS - 50}ms, ${MOVE_MS - 50}ms, 180ms`, transitionProperty: paused ? 'none' : 'left, top, scale' }}>👆</div>
          )}
          {/* (it. 281) what the hand is doing, in two or three words, just above it (on its left near the panel's right edge) */}
          {hand && caption && (
            <div key={caption.text} ref={capRef} aria-live="polite" className="absolute z-[46] pointer-events-none whitespace-nowrap rounded-full border border-cyan-200/60 bg-cyan-400 px-2.5 py-1 text-[0.75rem] font-black uppercase tracking-wider text-zinc-950 shadow-[0_3px_10px_rgba(0,0,0,0.5)] animate-pop-in transition-[left,top] ease-in-out"
              style={{ left: hand.x, top: hand.y, transitionDuration: `${MOVE_MS - 50}ms` }}>{caption.text}</div>
          )}
        </>,
        panel,
      )}
      {createPortal(
        <div role="group" aria-label="How to use" style={{ bottom: `calc(max(0.75rem, env(safe-area-inset-bottom)) + ${lift}px)`, transition: 'bottom 700ms cubic-bezier(0.45, 0, 0.25, 1)' }} className="fixed z-[200] left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-2 rounded-2xl border border-[#24a8a8]/70 bg-[#0c1c1f]/95 px-1.5 sm:px-3 py-1.5 sm:py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6),0_0_14px_rgba(36,168,168,0.25)] w-max max-w-[calc(100vw-1rem)]">
          {/* (it. 453, Julian: two rows of Pause / Prev / Next alike — "complet confuz") the bar says whose it is: the tour's
              compass (How to use: its hand) and its name, in Take a tour's teal */}
          <span className="flex items-center gap-1.5 pr-1.5 sm:pr-2 border-r border-[#24a8a8]/40 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#5fdcdc] whitespace-nowrap">
            {general ? <TourBadge /> : <HandBadge />}
            <span className="max-sm:hidden">{general ? 'Tour' : 'Guide'}</span>
          </span>
          {/* (Julian, it. 276) Pause / Resume first; Back and Next side by side */}
          <button type="button" {...push} onClick={togglePause} aria-label={paused ? 'Resume' : 'Pause'}
            className={`${label} ${press3d} ${raised} flex items-center justify-center h-7 sm:h-[1.875rem] px-2 sm:px-3 rounded-lg border ${paused ? 'border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]' : 'border-[#7a5200] bg-linear-[90deg,#b07a00_0%,#d69a0a_35%,#f0bd3a_55%,#c88a00_80%,#946400_100%]'}`}>
            <Both on={paused}
              a={<><svg viewBox="0 0 12 12" className={icon} aria-hidden="true"><rect x="2.5" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /><rect x="7" y="1.5" width="2.5" height="9" rx="0.6" fill="currentColor" /></svg>Pause</>}
              b={<><svg viewBox="0 0 12 12" className={icon} aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>Resume</>} />
          </button>
          {/* Back | Next: one pair (the shadow drawn around the cut shapes, see `raised` for the others) */}
          <div className="flex items-stretch gap-px drop-shadow-[0_3px_0_rgba(0,0,0,0.45)]">
            <button type="button" aria-label="Back" disabled={step === 0} {...push} onClick={() => { if (pausedRef.current) togglePause(); setStep(s => Math.max(0, s - 1)); }}
              className={`${arrowBtn} rounded-r-md pr-2 sm:pr-3 pl-[calc(var(--tip)+0.15rem)]`}
              style={{ clipPath: 'polygon(var(--tip) 0, 100% 0, 100% 100%, var(--tip) 100%, 0 50%)' }}>
              <svg viewBox="0 0 16 16" className={chev} aria-hidden="true"><path d="M8 3.5 3.5 8 8 12.5M13 3.5 8.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Back
            </button>
            <button type="button" aria-label={last ? 'Done' : 'Next'} {...push} onClick={() => { if (pausedRef.current) togglePause(); setStep(s => s + 1); }}
              className={`${arrowBtn} rounded-l-md pl-2 sm:pl-3 pr-[calc(var(--tip)+0.15rem)]`}
              style={{ clipPath: 'polygon(0 0, calc(100% - var(--tip)) 0, 100% 50%, calc(100% - var(--tip)) 100%, 0 100%)' }}>
              <Both on={last} a="Next" b="Done" />
              <svg viewBox="0 0 16 16" className={chev} aria-hidden="true"><path d="M3 3.5 7.5 8 3 12.5M8 3.5 12.5 8 8 12.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
          <span className="inline-flex flex-col items-center text-[10px] sm:text-[11px] font-bold tabular-nums whitespace-nowrap">
            <Both on={!voiceReady}
              a={<span className="text-zinc-400">{Math.min(step + 1, stops.length)} / {stops.length}</span>}
              b={<span className="text-cyan-300 animate-pulse" title="Getting my voice ready">🔊 …</span>} />
            {/* (the widest the counter gets: its place kept from the start) */}
            <span className="block h-0 overflow-hidden invisible" aria-hidden="true">{stops.length} / {stops.length}</span>
          </span>
          {/* (it. 454, Julian: Skip looked faded, as if off) Exit: made like the others — metallic, 3D, pressed in — in a
              deep cherry red (leaving the tour), its arrow going up out of a line, as tall and bold as Back / Next's */}
          <button type="button" {...push} aria-label="Exit the tour" onClick={end}
            className={`${label} ${press3d} ${raised} flex items-center justify-center gap-0.5 sm:gap-1 h-7 sm:h-[1.875rem] px-1.5 sm:px-3 rounded-lg border border-[#4a0b16] bg-linear-[90deg,#5e0f1d_0%,#86192c_30%,#c24a5e_55%,#8a1a2e_78%,#55101c_100%]`}>
            {/* (it. 455, Julian: variant B) bigger and bolder: the arrow going up out of an open box */}
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 sm:w-[1.125rem] sm:h-[1.125rem] shrink-0" aria-hidden="true"><path d="M8 9.6V1.8M4.4 5.2 8 1.6l3.6 3.6M2.6 8.6v4.6c0 .6.4 1 1 1h8.8c.6 0 1-.4 1-1V8.6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Exit
          </button>
        </div>,
        document.body,
      )}
    </>
  );
}

// (it. 453) the tour bar's badge: Take a tour's compass, still (its metallic disc, teal ring, the needle on north)
function TourBadge(): ReactElement {
  return (
    <span aria-hidden="true" className="w-[1.5rem] h-[1.5rem] shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#6a7077_0%,#2c2f34_45%,#0b0c0e_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-2px_3px_rgba(0,0,0,0.85),0_0_8px_rgba(36,168,168,0.35)] ring-1 ring-[#24a8a8]/60 flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-[1.15rem] h-[1.15rem] overflow-visible">
        <circle cx="12" cy="12" r="11.1" fill="none" stroke="#8d959c" strokeWidth="1.8" />
        <g transform="translate(12 12) scale(1.85) rotate(-45) translate(-12 -12)">
          <path d="M15.6 8.4 13.9 13.9 8.4 15.6 10.1 10.1z" fill="#f4f6f8" stroke="#c9ced3" strokeWidth="0.3" strokeLinejoin="round" />
          <path d="M15.6 8.4 13.9 13.9 10.1 10.1z" fill="#ff2e2e" stroke="#c9ced3" strokeWidth="0.3" strokeLinejoin="round" />
        </g>
        <circle cx="12" cy="12" r="4.2" fill="#d4a017" stroke="#1b1d20" strokeWidth="0.6" />
          <circle cx="10.9" cy="10.8" r="1.6" fill="#ffe9a3" opacity="0.85" pointerEvents="none" />
      </svg>
    </span>
  );
}
// (How to use's own: its hand)
function HandBadge(): ReactElement {
  return (
    <span aria-hidden="true" className="w-[1.5rem] h-[1.5rem] shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#6a7077_0%,#2c2f34_45%,#0b0c0e_100%)] ring-1 ring-[#24a8a8]/60 flex items-center justify-center text-[#5fdcdc]">
      <svg viewBox="0 0 24 24" className="w-[0.95rem] h-[0.95rem]"><path d="M9 4.45a1.6 1.6 0 0 1 3.2 0V10l.1-.05a1.6 1.6 0 0 1 2.2.9 1.6 1.6 0 0 1 2.3 1 1.6 1.6 0 0 1 2.4 1.3v3.6c0 3-2.2 5.25-5.3 5.25h-1.2c-1.7 0-3-.7-4-2L4.6 15.5a1.55 1.55 0 0 1 2.3-2.1L9 15.2z" fill="currentColor" /></svg>
    </span>
  );
}
