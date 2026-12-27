"use client";

// (refactor step E8, moved from ExplainBalloon.tsx as it was) How the balloon moves: it glides to its new place on a spring, grows in, dissolves where it is
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { explainTakeFade, type Say } from '../math/explain';
import { type Pos } from './balloonPlace';

export type UseBalloonGlideIn = {
  say: Say | null;
  viewRef: RefObject<HTMLDivElement | null>;
};

export function useBalloonGlide({ say, viewRef }: UseBalloonGlideIn) {
  // a new balloon (after none) grows in again: `round` changes
  const [round, setRound] = useState(0);
  const had = useRef(false);
  // (Julian, it. 286) How to use: a stop's balloon doesn't travel to the next stop's place — when the tour takes it
  // away (explainClear(true), as the hand leaves) it dissolves where it is, and the next one grows in right under what it
  // speaks of. React has already taken the element out: it is put back, unseen by React, only to fade away
  const lastEl = useRef<HTMLDivElement | null>(null);
  const lastFree = useRef(false);
  useLayoutEffect(() => {
    if (say && !had.current) setRound(r => r + 1);
    const fadeEnd = !say && had.current && explainTakeFade();
    if (!say && had.current && (lastFree.current || fadeEnd)) {
      const el = lastEl.current, host = viewRef.current?.closest<HTMLElement>('[data-panel]');
      if (el && host && !el.isConnected) {
        el.setAttribute('aria-hidden', 'true');
        el.removeAttribute('role');
        el.style.pointerEvents = 'none';
        el.style.transition = 'none';
        el.classList.remove('animate-say-in');
        host.appendChild(el);
        // (the end of an explanation, it. 488: slower, with the band's glide — 0.9 s, the same curve)
        const a = el.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0)' }, { opacity: 0, translate: '0 -0.4rem', filter: 'blur(3px)' }], fadeEnd ? { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' } : { duration: 550, easing: 'ease-in', fill: 'forwards' });
        a.finished.then(() => el.remove()).catch(() => el.remove());
      }
    }
    had.current = !!say;
    lastFree.current = !!say?.free;
  }, [say, viewRef]);

  const boxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  // (it. 294) leaving the docked place (a phone, the tour): straight to the new one — gliding, the taller balloon of the
  // explanation went under the tour bar on the way
  const wasDock = useRef(false);
  useLayoutEffect(() => { wasDock.current = !!pos?.dock; }, [pos]);
  const posRef = useRef<Pos | null>(null);
  posRef.current = pos;
  // (it. 604, Julian: the balloon went, stopped, then went on — "glitch-uri") it glides by itself, frame by frame, to
  // where it has to be (a critically damped spring): when its place changes again on the way (the board still settling:
  // measured again at 0.35 s, 1.2 s, …) it keeps its speed and simply heads for the new place — no CSS transition
  // starting over from standstill each time. The arrow glides the same way. A new balloon, or one leaving / reaching the
  // docked place, is put there at once
  const arrowRef = useRef<SVGSVGElement>(null);
  const slide = useRef({ el: null as HTMLDivElement | null, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, tx: 0, ty: 0, ta: 0, mode: '', dock: false, raf: 0, t: 0 });
  useLayoutEffect(() => {
    const g = slide.current, el = lastEl.current;
    if (!pos || !el) return;
    const mode = pos.side ? 'side' : pos.up ? 'up' : 'down';
    const ta = pos.side ? pos.py : pos.px;
    const snap = g.el !== el || pos.dock || g.dock;
    g.tx = pos.left; g.ty = pos.top; g.ta = ta; g.dock = !!pos.dock;
    const arrow = () => {
      const ar = arrowRef.current;
      if (!ar) return;
      // (the arrow: 16 wide, 16·4/7+1 high — see its svg)
      const aw = 16, ah = aw * 4 / 7 + 1;
      if (g.mode === 'side') { ar.style.top = `${g.a - ah / 2}px`; ar.style.left = `${1 - ah - (aw - ah) / 2}px`; } else { ar.style.left = `${g.a - aw / 2}px`; ar.style.top = g.mode === 'up' ? '' : `${1 - ah}px`; }
    };
    const put = () => { el.style.left = `${g.x}px`; el.style.top = `${g.y}px`; arrow(); };
    if (snap) {
      cancelAnimationFrame(g.raf); g.raf = 0;
      g.el = el; g.x = g.tx; g.y = g.ty; g.a = ta; g.vx = g.vy = g.va = 0; g.mode = mode;
      put();
      return;
    }
    if (g.mode !== mode) { g.mode = mode; g.a = ta; g.va = 0; }
    if (g.raf) return;
    // one step of a critically damped spring (as Unity's SmoothDamp): `st` about the time to get there
    const damp = (cur: number, to: number, v: number, st: number, dt: number): [number, number] => {
      const om = 2 / st, x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const ch = cur - to, tmp = (v + om * ch) * dt;
      return [to + (ch + tmp) * e, (v - om * tmp) * e];
    };
    g.t = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - g.t) / 1000));
      g.t = now;
      // (out of the times table's way: quicker, as before)
      const st = now < fastUntil.current ? 0.16 : 0.3;
      [g.x, g.vx] = damp(g.x, g.tx, g.vx, st, dt);
      [g.y, g.vy] = damp(g.y, g.ty, g.vy, st, dt);
      [g.a, g.va] = damp(g.a, g.ta, g.va, st, dt);
      const still = Math.abs(g.x - g.tx) < 0.3 && Math.abs(g.y - g.ty) < 0.3 && Math.abs(g.a - g.ta) < 0.3 && Math.abs(g.vx) + Math.abs(g.vy) + Math.abs(g.va) < 6;
      if (still) { g.x = g.tx; g.y = g.ty; g.a = g.ta; g.vx = g.vy = g.va = 0; }
      if (g.el?.isConnected) put();
      g.raf = still || !g.el?.isConnected ? 0 : requestAnimationFrame(step);
    };
    g.raf = requestAnimationFrame(step);
  }, [pos, round]);
  useEffect(() => () => cancelAnimationFrame(slide.current.raf), []);
  const [phone, setPhone] = useState(false);
  // (it. 507, Julian) a phone: the repeated addition right under the line under the numbers (not at the bottom, under
  // the balloon — the child looks up there), the balloon under it; where it stands on the panel
  const [stripAt, setStripAt] = useState<{ left: number; top: number; maxW: number } | null>(null);
  // (it. 507) a phone's times table popping up: the balloon slides out of its way quicker than its usual glide
  const fastUntil = useRef(0);
  return { setPos, posRef, boxRef, setStripAt, fastUntil, setPhone, phone, round, lastEl, pos, arrowRef, stripAt };
}
