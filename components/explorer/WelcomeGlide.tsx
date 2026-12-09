"use client";

// (it. 544, Julian) Right after signing in: "Welcome, <name>!" in 3D green metal comes up in the middle of the app,
// stays 300 ms, then glides — one continuous move, smaller and smaller — to the top right: "Welcome," and "!" melt on
// the way, the name lands exactly on the name beside Log out, and the disc grows beside it: the greeting becomes the
// avatar (UserBadge). On a phone (the disc alone) the name melts into the disc. Its size follows the screen.
// The flag: sessionStorage "mx-welcome" (set by Sign in), read once
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';

const EASE = 'cubic-bezier(0.5, 0, 0.25, 1)';

export function WelcomeGlide(): ReactElement | null {
  const [user, setUser] = useState<string | null>(null);
  const shade = useRef<HTMLSpanElement>(null), a = useRef<HTMLSpanElement>(null), b = useRef<HTMLSpanElement>(null), c = useRef<HTMLSpanElement>(null), ring = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    let u: string | null = null;
    try { u = sessionStorage.getItem('mx-welcome'); sessionStorage.removeItem('mx-welcome'); } catch { /* (no storage) */ }
    if (!u || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.dataset.welcome = '';
    setUser(u);
  }, []);
  useEffect(() => {
    if (!user) return;
    const A = a.current, B = b.current, C = c.current, Rg = ring.current;
    if (!A || !B || !C || !Rg) return;
    let stop = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>(r => { timers.push(window.setTimeout(r, ms)); });
    const end = () => { delete document.documentElement.dataset.welcome; setUser(null); };
    const at = (x: number, y: number, s: number) => `translate(${x}px, ${y}px) scale(${s})`;
    (async () => {
      await wait(350); // (the app is fading in)
      if (stop) return;
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const wa = A.offsetWidth, wb = B.offsetWidth, wc = C.offsetWidth, h = B.offsetHeight;
      const x0 = (vw - wa - wb - wc) / 2, y0 = vh * 0.42 - h / 2, xb0 = x0 + wa;
      const appear = { duration: 600, easing: EASE, fill: 'both' as const };
      // (a soft dark glow behind the words, no edges, so they read over the board; it goes as they leave)
      const Sh = shade.current;
      if (Sh) { Sh.style.left = `${vw / 2}px`; Sh.style.top = `${y0 + h / 2}px`; Sh.animate([{ opacity: 0 }, { opacity: 1 }], appear); }
      A.animate([{ transform: at(x0, y0 + 18, 1), opacity: 0 }, { transform: at(x0, y0, 1), opacity: 1 }], appear);
      B.animate([{ transform: at(xb0, y0 + 18, 1), opacity: 0 }, { transform: at(xb0, y0, 1), opacity: 1 }], appear);
      C.animate([{ transform: at(xb0 + wb, y0 + 18, 1), opacity: 0 }, { transform: at(xb0 + wb, y0, 1), opacity: 1 }], appear);
      await wait(600 + 300);
      if (stop) return;
      // where it goes: the badge shown now (the tabs' row on a desktop, the key at the top right otherwise)
      const shown = (e: Element) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e.closest('[data-tour-lead]') ?? e).visibility !== 'hidden';
      const badge = [...document.querySelectorAll('[data-user]')].find(shown);
      if (!badge) { end(); return; }
      const name = badge.querySelector<HTMLElement>('[data-user-name]');
      const rr = badge.querySelector<HTMLElement>('[data-user-ring]')!.getBoundingClientRect();
      const withName = !!name && name.offsetParent !== null && getComputedStyle(name).display !== 'none';
      const fs = parseFloat(getComputedStyle(B).fontSize) || 1;
      let xb1: number, yb1: number, s: number;
      if (withName) {
        const nr = name!.getBoundingClientRect();
        s = (parseFloat(getComputedStyle(name!).fontSize) || 13) / fs;
        xb1 = nr.left; yb1 = nr.top + (nr.height - h * s) / 2;
      } else {
        s = (rr.height * 0.45) / h;
        xb1 = rr.left + rr.width / 2 - (wb * s) / 2; yb1 = rr.top + (rr.height - h * s) / 2;
      }
      const o = { duration: 1100, easing: EASE, fill: 'forwards' as const };
      shade.current?.animate([{ opacity: 1 }, { opacity: 0, offset: 0.45 }, { opacity: 0 }], o);
      B.animate([{ transform: at(xb0, y0, 1), opacity: 1 }, ...(withName ? [{ transform: at(xb1, yb1, s), opacity: 1 }] : [{ opacity: 1, offset: 0.6 }, { transform: at(xb1, yb1, s), opacity: 0 }])], o);
      A.animate([{ transform: at(x0, y0, 1), opacity: 1 }, { opacity: 0.6, offset: 0.4 }, { transform: at(xb1 - wa * s, yb1, s), opacity: 0 }], o);
      C.animate([{ transform: at(xb0 + wb, y0, 1), opacity: 1 }, { opacity: 0.6, offset: 0.4 }, { transform: at(xb1 + wb * s, yb1, s), opacity: 0 }], o);
      Rg.style.left = `${rr.left}px`; Rg.style.top = `${rr.top}px`; Rg.style.width = `${rr.width}px`; Rg.style.height = `${rr.height}px`;
      Rg.animate([{ opacity: 0, scale: 0.2 }, { opacity: 0, scale: 0.2, offset: 0.55 }, { opacity: 1, scale: 1.08, offset: 0.88 }, { opacity: 1, scale: 1 }], o);
      await wait(1120);
      end();
    })();
    return () => { stop = true; timers.forEach(t => window.clearTimeout(t)); };
  }, [user]);
  if (!user) return null;
  return createPortal(
    <div className="mx-welcome" role="status" aria-live="polite">
      <span ref={shade} aria-hidden="true" className="mx-welcome-shade" />
      <span ref={a} className="mx-welcome-w mx-metal-3d">Welcome,&nbsp;</span>
      <span ref={b} className="mx-welcome-w mx-metal-3d">{user}</span>
      <span ref={c} className="mx-welcome-w mx-metal-3d">!</span>
      <span ref={ring} aria-hidden="true" className="mx-user-ring mx-welcome-ring"><span className="mx-user-ini">{user.slice(0, 1).toUpperCase()}</span></span>
    </div>,
    document.body,
  );
}
