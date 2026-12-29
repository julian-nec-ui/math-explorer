"use client";

// (it. 972, Julian) a phone held upright: the board reaches almost to the screen's right edge, leaving a strip of ~20 px
// where a finger can still move the page. A touch there (or the page moving) shows a scroll bar in that strip — a little
// in from the screen's edge — telling that the page can be moved; its thumb can be dragged too. It fades a moment after.
// (it. 1018, Julian) one bar for the whole app, on every page (app/layout.tsx), 12 px wide; it was Volume's only.
// (it. 1014, Julian) on every screen, in place of the browser's own bar (hidden while this one is here — `data-ownscroll`):
// what scrolls is the page (a phone) or the board's own window (a computer); wheel, trackpad and finger move it as before.
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { frameArea } from './stickFig';

export const HINT_STRIP = 20; // px of the screen's right side left free for a finger
// how far to the right of its place the board that holds `el` is now, px: it slides in with `translate` (coming-in.css)
export const slidIn = (el: Element): number => { const b = el.closest('[data-op-board]'); return (b && parseFloat(getComputedStyle(b).translate)) || 0; };
// (it. 1114, Julian: "a layer twice as wide as the bar, not seen, over the figure's edge: the finger slips off the bar and the figure turns instead of the
// page moving") over the right edge of a figure that is turned with a finger, as high as it: a touch begun here moves the page — once it has, the finger
// may slide over the figure too. A finger's screen only; its parent `relative`
export const FIG_STRIP = 24;
export const FigStrip = (): ReactElement => <i aria-hidden="true" data-fig-strip data-no-swipe className="hidden pointer-coarse:block absolute right-0 inset-y-0 z-[2]" style={{ width: FIG_STRIP, touchAction: 'pan-y' }} />;
const WIDE = 12; // its width once it is used ((it. 1018, Julian) 15 before)
const INSET = 6; // the bar's distance from the screen's edge
// (it. 1019, Julian) one height on every page, however long the page is: what it was on the roadmap's 8th Grade on a phone
// (231 px), 10% shorter; on a low screen (a phone held sideways) the same share of it
// (it. 1168, Julian: "too big; 40% shorter, everything else as it is") 208 and 0.256 before
const TALL = 125, TALL_SHARE = 0.154;

// what scrolls: the board's window if it has something to scroll, else the page
function scroller(): { el: Element; own: boolean; top: number; right: number; H: number } {
  // (it. 1025: a lesson's or a test's frame scrolls by itself, on every screen)
  const v = frameArea() ?? document.querySelector('.steps-scroll[data-enter="f"]');
  if (v && v.scrollHeight > v.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(v).overflowY)) {
    const r = v.getBoundingClientRect();
    return { el: v, own: true, top: r.top, right: Math.max(0, window.innerWidth - r.right), H: v.clientHeight };
  }
  return { el: document.scrollingElement ?? document.documentElement, own: false, top: 0, right: 0, H: window.innerHeight };
}
// (it. 1008, Julian) dark steel with fine square holes, chequered: a black square and a thin lit edge under it
const HOLES = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6">'
  + [[0, 0], [4, 0], [2, 3], [6, 3]].map(([x, y]) => `<rect x="${x}" y="${y + 0.8}" width="2" height="2" fill="#fff" fill-opacity=".32"/><rect x="${x}" y="${y}" width="2" height="2" fill="#07080a"/>`).join('')
  + '</svg>')}")`;

export function PageScrollHint(): ReactElement | null {
  const path = usePathname();
  const [on, setOn] = useState(false);
  const [geo, setGeo] = useState({ top: 0, h: 0, right: 0, can: false });
  const hide = useRef(0);
  const drag = useRef<{ y: number; s: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  // (it. 974, Julian) on landing: shown a moment in the middle of the screen, thin, then it fades; once the page moves
  // (or the thumb is held) it grows wide — from near the screen's edge almost to the board's red border
  const [wide, setWide] = useState(false);
  const [land, setLand] = useState(true);
  useEffect(() => {
    setMounted(true);
    // (another page: it says again, on a finger's screen, that this one moves)
    setOn(false); setLand(true); setWide(false);
    const measure = () => {
      const { el, own, top, right, H } = scroller(), S = el.scrollHeight;
      // (a page held still — the How it works window over it — has no bar)
      const can = S > H + 4 && (own || getComputedStyle(document.documentElement).overflowY !== 'hidden'), track = H - 16, h = Math.round(Math.min(TALL, TALL_SHARE * window.innerHeight, track * 0.36));
      setGeo({ can, h, right, top: top + 8 + ((track - h) * el.scrollTop) / Math.max(1, S - H) });
    };
    const show = () => { measure(); setLand(false); setWide(true); setOn(true); window.clearTimeout(hide.current); hide.current = window.setTimeout(() => { if (!drag.current) setOn(false); }, 1300); };
    // a touch or the mouse in the right-hand strip, or the page moving
    const near = (x: number) => x >= window.innerWidth - scroller().right - HINT_STRIP - 8;
    const touch = (e: TouchEvent) => { const t = e.touches[0]; if (t && near(t.clientX)) show(); };
    const mouse = (e: PointerEvent) => { if (e.pointerType === 'mouse' && near(e.clientX)) show(); };
    const scrolled = (e: Event) => { if (e.target === document || e.target === scroller().el) show(); };
    measure();
    // the landing (a finger's screen): a moment in the middle, then away
    const t1 = window.setTimeout(() => { if (window.matchMedia('(pointer: coarse)').matches) { measure(); setOn(true); } }, 400);
    const t2 = window.setTimeout(() => setOn(o => { if (drag.current) return o; return false; }), 2200);
    document.addEventListener('scroll', scrolled, { passive: true, capture: true });
    window.addEventListener('touchstart', touch, { passive: true });
    window.addEventListener('pointermove', mouse, { passive: true });
    window.addEventListener('resize', measure);
    // (a page growing or shrinking by itself: a tab, a list opened)
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      document.removeEventListener('scroll', scrolled, { capture: true }); window.removeEventListener('touchstart', touch); window.removeEventListener('pointermove', mouse); window.removeEventListener('resize', measure);
      window.clearTimeout(hide.current); window.clearTimeout(t1); window.clearTimeout(t2);
    };
  }, [path]);
  if (!mounted || !geo.can) return null;
  const move = (y: number) => {
    const d = drag.current; if (!d) return;
    const { el, H } = scroller(), S = el.scrollHeight, track = H - 16;
    el.scrollTop = d.s + ((y - d.y) * (S - H)) / Math.max(1, track - geo.h);
  };
  return createPortal(
    <div aria-hidden="true" data-own-bar className="fixed z-[60] rounded-full transition-[opacity,width,right] duration-300"
      style={{ right: geo.right + (wide ? 3 : INSET), width: wide ? WIDE : 6, top: land ? (window.innerHeight - geo.h) / 2 : geo.top, height: geo.h, opacity: on ? 1 : 0, pointerEvents: on ? 'auto' : 'none', touchAction: 'none',
        background: 'linear-gradient(90deg, #3b434e, #7d8896 42%, #565f6b 62%, #2a3038)', boxShadow: '0 0 0 1px rgba(0,0,0,0.45), 0 0 8px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.4)' }}
      onPointerDown={e => { e.preventDefault(); window.dispatchEvent(new CustomEvent('mx-user-scroll', { detail: { finger: e.pointerType === 'touch' } })); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { y: e.clientY, s: scroller().el.scrollTop }; setLand(false); setWide(true); window.clearTimeout(hide.current); }}
      onPointerMove={e => move(e.clientY)}
      // a mouse resting on it: it stays
      onPointerEnter={e => { if (e.pointerType === 'mouse') window.clearTimeout(hide.current); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse' && !drag.current) hide.current = window.setTimeout(() => setOn(false), 1300); }}
      onPointerUp={() => { drag.current = null; hide.current = window.setTimeout(() => setOn(false), 1300); }}
      onPointerCancel={() => { drag.current = null; setOn(false); }}>
      {/* the holes: only on the wide bar */}
      <span className="absolute inset-x-0 inset-y-2 transition-opacity duration-300" style={{ backgroundImage: HOLES, backgroundRepeat: 'repeat-y', backgroundPosition: 'center top', opacity: wide ? 1 : 0 }} />
      {/* a wider, unseen grip for a finger */}
      <span className="absolute inset-y-0 -left-[10px] -right-[6px]" />
    </div>,
    document.body,
  );
}
