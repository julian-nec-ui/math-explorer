"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { GROUP_BOX } from './ActionButtons';
import { PauseNav } from './ControlsColumn';
import { onMedia } from '../math/media';

// (it. 433, Julian) Pause / Back (Prev) / Next as a player bar at the bottom of the screen, in the middle — like How to
// use's own bar — shown while an explanation runs or can be stepped through. It frees the controls column (only the
// settings stay there). `lift`: a tour's bar takes the bottom, so this one sits above it. (it. 1077) On a phone nearer the screen's edge
// too: the steps' strip that was under it is gone, and it lay over the last balloon's Summary
// (it. 625–626, Julian) `top` (Slope & Lines, from md up): not at the bottom but up top, its left edge on the left of
// the signed-in user's circle (J), on the same line as How to use (its middle on How to use's middle)
const visible = (sel: string) => [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).find(r => r.width && r.height);
function useTopPlace(on: boolean, ref: RefObject<HTMLDivElement | null>): { left: number; top: number } | null {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    if (!on) { setPos(null); return; }
    const place = () => {
      const user = visible('[data-user-ring]'), how = visible('[data-howto]');
      if (!window.matchMedia('(min-width: 48rem)').matches || !user || !how) { setPos(null); return; }
      // (a fixed bar inside a moved / scaled panel is placed from that panel, not the screen: what it is off by is
      // read from where it is drawn now, and taken off)
      const el = ref.current, cur = el ? { left: parseFloat(el.style.left), top: parseFloat(el.style.top) } : null;
      let ox = 0, oy = 0;
      if (el && cur && !Number.isNaN(cur.left) && !Number.isNaN(cur.top)) {
        const r = el.getBoundingClientRect();
        ox = r.left - cur.left; oy = r.top + r.height / 2 - cur.top;
      }
      const left = Math.round(user.left - ox), top = Math.round(how.top + how.height / 2 - oy);
      setPos(p => (p && p.left === left && p.top === top ? p : { left, top }));
    };
    place();
    // (the header still settles after the page comes in — the user, How to use: kept in step with them)
    const id = window.setInterval(place, 300);
    window.addEventListener('resize', place);
    return () => { window.clearInterval(id); window.removeEventListener('resize', place); };
  }, [on, ref]);
  return pos;
}

// (it. 1013, Julian: "lower, so the red 3D edge of the window shows: half-way between it and the page's end") a phone held
// upright, on a board with the teacher's wand (its card has that red edge, RED px high): how far from the page's end
const RED = 15;
function useUnderCard(on: boolean, ref: RefObject<HTMLDivElement | null>): number | null {
  const [b, setB] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!on) return;
    const place = () => {
      const el = ref.current, card = document.querySelector('[data-say-wand] [data-vo-board]');
      if (!el || !card || !window.matchMedia('(max-width: 47.99rem) and (orientation: portrait)').matches) { setB(null); return; }
      const r = el.getBoundingClientRect(), end = r.bottom + (parseFloat(getComputedStyle(el).bottom) || 0);
      const room = end - (card.getBoundingClientRect().bottom + RED);
      const want = Math.max(4, Math.round((room - r.height) / 2));
      setB(p => (p !== null && Math.abs(p - want) < 2 ? p : want));
    };
    place();
    const id = window.setInterval(place, 400);
    return () => window.clearInterval(id);
  }, [on, ref]);
  return on ? b : null;
}

// (it. 1190) a tablet, a computer: a long answer whose last digits reach under the bar (4 × 4 digits on a tablet on its side): the bar stands past them
function useAside(on: boolean, ref: RefObject<HTMLDivElement | null>): number {
  const [dx, setDx] = useState(0), now = useRef(0);
  now.current = dx;
  useEffect(() => {
    if (!on) { setDx(0); return; }
    const look = () => {
      const r = ref.current?.getBoundingClientRect(); if (!r?.width || !window.matchMedia('(min-width: 48rem)').matches) return;
      const l = r.left - now.current, under = [...document.querySelectorAll('.steps-scroll .rounded-md.border-2')].map(e => e.getBoundingClientRect()).filter(c => c.width && c.bottom > r.top - 4 && c.top < r.bottom && c.right > l - 12 && c.left < l + r.width);
      const want = under.length ? Math.round(Math.min(Math.max(...under.map(c => c.right)) + 16 - l, window.innerWidth - r.width - 16 - l)) : 0;
      if (Math.abs(want - now.current) > 1) setDx(want);
    };
    const id = window.setInterval(look, 300); look(); return () => window.clearInterval(id);
  }, [on, ref]);
  return dx;
}

// (it. 1077) a phone on its side: the page is higher than the screen, and `fixed` in the panel (its backdrop blur) means "from the
// panel's end" — the bar was cut by the screen's edge, or under it. There it goes in <body>, as the times table does, and at the right: the boards start at the left (`left`: a wide card,
// which stands at the right, its balloon beside it)
const SIDE_MQ = '(orientation: landscape) and (max-width: 47.99rem), (orientation: landscape) and (max-height: 37.49rem)';
const subscribeSide = onMedia(SIDE_MQ);

export function PlayerBar({ show, lift, top = false, left = false, ...nav }: { top?: boolean; left?: boolean; show: boolean; lift: boolean; isAnimating: boolean; seeking: boolean; paused: boolean; onTogglePause: () => void; canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void }): ReactElement {
  const barRef = useRef<HTMLDivElement>(null);
  const side = useSyncExternalStore(subscribeSide, () => window.matchMedia(SIDE_MQ).matches, () => false);
  const at = useTopPlace(top, barRef);
  const under = useUnderCard(show && !lift, barRef), aside = useAside(show && !lift && !at && !side, barRef);
  // (it. 1078) a phone, the explanation over: the choices come back over the exercise and pushed the answer under the screen's foot, or
  // under the last balloon — once they are back the page goes up: on its side just enough to show the answer (never past the first
  // number), upright, a card with its last line covered, to its end, where the line, the balloon and this bar stand one under the other
  useEffect(() => {
    if (!show || lift || !window.matchMedia(`${SIDE_MQ}, (max-width: 47.99rem)`).matches) return;
    const boxes = (sel: string) => [...document.querySelectorAll(sel)].filter(e => !e.closest('[data-explain-box]') && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(e => e.getBoundingClientRect()).filter(r => r.height > 0);
    const look = () => {
      if (document.querySelector('.steps-scroll [data-say-wand]')) return;
      const card = boxes('.steps-scroll [data-say-left] :is(p, span, b)');
      if (!side) {
        const say = document.querySelector('[data-explain-box]')?.getBoundingClientRect();
        if (say && card.length && Math.max(...card.map(r => r.bottom)) + 10 > say.top) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
        return;
      }
      const rs = [...card, ...boxes('.steps-scroll .rounded-md.border-2, .steps-scroll [data-prob-board-pic]')];
      if (!rs.length) return;
      const over = Math.min(Math.max(...rs.map(r => r.bottom)) + 14 - window.innerHeight, Math.min(...rs.map(r => r.top)) - 10);
      if (over > 1) window.scrollBy({ top: over, behavior: 'smooth' });
    };
    const a = window.setTimeout(look, 900), b = window.setTimeout(look, 1900);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [show, side, lift]);
  const bar = (
    <div ref={barRef} data-mode-out role="group" aria-label="Step controls" aria-hidden={!show || undefined} inert={!show}
      style={at ? { left: at.left, top: at.top, bottom: 'auto', translate: '0 -50%' } : { ...(under !== null ? { bottom: under } : {}), ...(aside ? { marginLeft: aside } : {}) }}
      className={`fixed z-[60] ${side && !at ? (left ? 'left-3' : 'right-3') : 'left-1/2 -translate-x-1/2'} ${at ? '' : lift ? 'bottom-[4.75rem] phone:bottom-[6.5rem]' : 'bottom-4 phone:bottom-3'} ${GROUP_BOX} bg-[#15181f]/95 rounded-2xl px-2 py-1.5 flex items-center gap-2 transition-[opacity,translate,bottom] duration-300 ease-out ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}>
      <PauseNav header {...nav} />
    </div>
  );
  return side ? <>{createPortal(bar, document.body)}</> : bar;
}
