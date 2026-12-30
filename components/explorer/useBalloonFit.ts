"use client";

// (refactor step E8, moved from ExplainBalloon.tsx as it was) The balloon's width by its words (no word left alone on the last line) and its place on the page
import { useEffect, useLayoutEffect, useRef, type RefObject, type Dispatch, type SetStateAction } from 'react';
import { type Say } from '../math/explain';
import { SETTLE_MS } from './voice';
import { barsTop, placeBalloon, tableRoom, type Pos } from './balloonPlace';
import { placeHold } from './balloonHold';

export type UseBalloonFitIn = {
  fitKey: RefObject<string>;
  viewRef: RefObject<HTMLDivElement | null>;
  say: Say | null;
  setPos: Dispatch<SetStateAction<Pos | null>>;
  heldRef: RefObject<number>;
  posRef: RefObject<Pos | null>;
  boxRef: RefObject<HTMLDivElement | null>;
  setStripAt: Dispatch<SetStateAction<{ left: number; top: number; maxW: number; } | null>>;
  dodging: RefObject<boolean>;
  fastUntil: RefObject<number>;
  setPhone: Dispatch<SetStateAction<boolean>>;
};

export function useBalloonFit({ fitKey, viewRef, say, setPos, heldRef, posRef, boxRef, setStripAt, dodging, fastUntil, setPhone }: UseBalloonFitIn) {
  const fitEl = useRef<HTMLElement | null>(null);
  const fitWidth = (box: HTMLElement, key: number) => {
    const txt = box.querySelector<HTMLElement>('[data-say-text]');
    const k = `${key}|${box.textContent?.length ?? 0}|${window.innerWidth}|${window.innerHeight}|${tableRoom()}|${getComputedStyle(box).maxWidth}|${getComputedStyle(box).fontSize}`;
    // (and once per element: the first balloon after none is made anew — its `round` key — right after its first fit)
    // (it. 387, Julian) Voice only: no width of its own left from the last words — its own compact size
    // (not while it glides to that size: the glide sets it when done)
    if (!txt) { if (!box.style.height) box.style.width = ''; fitKey.current = ''; return; }
    if (fitKey.current === k && fitEl.current === box) return;
    fitKey.current = k;
    fitEl.current = box;
    // (from its widest — its max-width, or what the board area leaves — with the width set: left to itself, fit-content
    // with balanced text broke "Multiply by each bottom digit. Then add the rows." in two although it fits in one)
    const view = viewRef.current;
    const maxW = parseFloat(getComputedStyle(box).maxWidth) || 416;
    const full = Math.round(Math.min(maxW, view ? view.getBoundingClientRect().width - 24 - tableRoom() : maxW));
    box.style.width = `${full}px`;
    const h0 = txt.offsetHeight;
    let lo = Math.round(full * 0.3), hi = full;
    while (hi - lo > 2) {
      const mid = (lo + hi) >> 1;
      box.style.width = `${mid}px`;
      if (txt.offsetHeight > h0) lo = mid; else hi = mid;
    }
    // (it. 1077) the last one: never narrower than Summary beside the round buttons
    const sum = box.querySelector<HTMLElement>('.mx-summary-btn');
    if (sum) hi = Math.max(hi, sum.offsetWidth + 56);
    box.style.width = `${hi}px`;
  };
  // (a font that arrives after the first fit — the balloon's bold weight is loaded when first used — makes the text
  // narrower: fitted again then)
  useEffect(() => {
    const f = document.fonts;
    if (!f) return;
    const again = () => { fitKey.current = ''; };
    f.addEventListener('loadingdone', again);
    return () => f.removeEventListener('loadingdone', again);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const lockRef = useRef<{ key: number; t: number; base?: { pos: Pos; sx: number; sy: number } }>({ key: -1, t: 0 });
  useLayoutEffect(() => {
    if (!say) { setPos(null); return; }
    if (lockRef.current.key !== say.key) lockRef.current = { key: say.key, t: performance.now() };
    // (drawn in the page's panel, not in the board area: on a phone the area ends right under the board, and the balloon
    // may then reach over the steps bar under it rather than cover the board)
    const measure = () => {
      // (held under the pointer: it stays where it is, see holdFor)
      if (heldRef.current > 0 && posRef.current) return;
      const view = viewRef.current, box = boxRef.current, panel = view?.closest<HTMLElement>('[data-panel]');
      if (!view || !box || !panel) return;
      fitWidth(box, say.key);
      const ph = !window.matchMedia('(min-width: 48rem)').matches || (window.matchMedia('(min-width: 48rem) and (max-height: 37.49rem)').matches && !!view.querySelector('[data-say-narrow], [data-say-left]'));
      const prr = panel.getBoundingClientRect();
      // (it. 507) a phone: the repeated addition under the operands' line, and the balloon under it
      let minTop: number | undefined;
      if (ph && say.strip) {
        const ln = view.querySelector('[data-opline]')?.getBoundingClientRect();
        if (ln && ln.width) {
          const left = Math.max(6, ln.left - prr.left - 4), top = ln.bottom - prr.top + 10;
          setStripAt(p => (p && Math.abs(p.left - left) < 1 && Math.abs(p.top - top) < 1 ? p : { left, top, maxW: window.innerWidth - prr.left - left - 6 }));
          const st = panel.querySelector<HTMLElement>('[data-add-strip][data-under]');
          if (st) minTop = st.getBoundingClientRect().bottom - prr.top + 18;
        }
      } else setStripAt(null);
      const placed = placeBalloon(say, view, box, panel, minTop);
      if (!placed) return;
      const { pr, bh } = placed;
      let next: Pos = placed.pos;
      // (Julian, it. 259) a step's balloon stays where it was put while its words are said: it settles in the first
      // SETTLE_MS (the board making room), then only moves down if a row written during the step would be under it —
      // never along the row after the next digit. The next step's balloon moves, together with its words
      // (the board area scrolling under it — following a new row — carries it along)
      const p0 = posRef.current, lk = lockRef.current;
      // (it. 447: a tour can hold its balloon too — balloonHold — : it wandered when Aa changed its size)
      if (p0 && lk.key === say.key && (!say.free || placeHold.on) && performance.now() - lk.t > SETTLE_MS) {
        if (!lk.base) lk.base = { pos: p0, sx: view.scrollLeft, sy: view.scrollTop };
        const b = lk.base;
        const held: Pos = { ...b.pos, left: b.pos.left - (view.scrollLeft - b.sx), top: b.pos.top - (view.scrollTop - b.sy) };
        // (it. 1078) a phone on its side: it moves only if a row written meanwhile came under it, to the place that covers less
        if (placed.cost && !placeHold.on) {
          if (placed.cost(held.left, held.top) > placed.cost(next.left, next.top) + 150) { lk.base = { pos: next, sx: view.scrollLeft, sy: view.scrollTop }; Object.assign(held, { up: false }, next); }
        } else if (!placeHold.on && next.top > held.top + 2) { b.pos = { ...b.pos, top: b.pos.top + (next.top - held.top) }; held.top = next.top; }
        next = held;
      }
      // (it. 294) whatever placed it — the held place included —: never under the How-to-use bar
      // (it. 445: nor under the player bar)
      const bt = barsTop();
      // (it. 447: and never past the screen's sides — a longer text made it wider after it had found its place)
      const bw = box.offsetWidth;
      const l0 = next.left;
      const right = Math.min(window.innerWidth - 6, tableRoom() && !say.free ? view.getBoundingClientRect().right - tableRoom() : Infinity); // (it. 1187: nor over the times table)
      if (pr.left + next.left + bw > right) next = { ...next, left: Math.round(right - bw - pr.left) };
      if (pr.left + next.left < 6) next = { ...next, left: Math.round(6 - pr.left) };
      // (the arrow stays over what it points at)
      if (next.left !== l0 && !next.side) next = { ...next, px: Math.max(14, Math.min(bw - 14, next.px + (l0 - next.left))) };
      if (Number.isFinite(bt) && pr.top + next.top + bh > bt - 8) next = { ...next, top: Math.round(bt - 8 - bh - pr.top) };
      // (it. 507, Julian) a phone's times table popping up (the multiplication sets the flag before it opens): the
      // balloon slides left, out of its way, its arrow still over what it speaks of when it can
      const dodge = document.documentElement.dataset.ttDodge !== undefined;
      if (dodge !== dodging.current) { dodging.current = dodge; fastUntil.current = performance.now() + 1500; }
      if (dodge) {
        const tr = document.querySelector('.tt-pop')?.getBoundingClientRect();
        if (tr && tr.width) {
          // (closed, it stands 1.5rem lower than when open; and the balloon grows as its words come — 80px of room for that)
          const open = !!document.querySelector('.tt-pop.tt-open');
          const tTop = tr.top - (open ? 0 : 1.5 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
          const bl = pr.left + next.left, btp = pr.top + next.top;
          if (bl + bw > tr.left - 8 && btp < tr.bottom && btp + bh + 80 > tTop) {
            const l1 = Math.max(Math.round(6 - pr.left), Math.round(tr.left - 8 - bw - pr.left));
            next = next.side ? { ...next, left: l1 } : { ...next, left: l1, px: Math.max(14, Math.min(bw - 14, next.px + (next.left - l1))) };
          }
        }
      }
      setPos(p => (p && Math.abs(p.left - next.left) < 1 && Math.abs(p.top - next.top) < 1 && Math.abs(p.px - next.px) < 1 && p.side === next.side && !!p.up === !!next.up && !!p.dock === !!next.dock && !!p.nop === !!next.nop && Math.abs(p.py - next.py) < 1 ? p : next));
      // (it. 379) narrow on a phone — and on a phone held sideways when the board asks for it (data-say-narrow: Probabilities,
      // its picture on the left, the balloon beside it — the screen is too low for one under the other; it. 1077: the wide cards
      // too, data-say-left: a one-line balloon did not fit beside the card and lay over it)
      setPhone(!window.matchMedia('(min-width: 48rem)').matches || (window.matchMedia('(min-width: 48rem) and (max-height: 37.49rem)').matches && !!view.querySelector('[data-say-narrow], [data-say-left]')));
    };
    measure();
    // (again once the board has settled: a row coming in, the board rescaling)
    const t1 = window.setTimeout(measure, 350), t2 = window.setTimeout(measure, 1200);
    // (and while it stays: a row written during the step moves it down under that row)
    const tick = window.setInterval(measure, 700);
    // (a new window size: it finds its place again)
    const resized = () => { lockRef.current = { key: lockRef.current.key, t: performance.now() }; measure(); };
    window.addEventListener('resize', resized);
    // (it. 507: the multiplication asks for a new look — the times table about to pop up)
    window.addEventListener('mx-balloon-measure', measure);
    // (the board area scrolling, or the page: it follows)
    const view = viewRef.current;
    view?.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true, capture: true });
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearInterval(tick); window.removeEventListener('resize', resized); window.removeEventListener('mx-balloon-measure', measure); view?.removeEventListener('scroll', measure); window.removeEventListener('scroll', measure, { capture: true }); };
  }, [say, viewRef]); // eslint-disable-line react-hooks/exhaustive-deps
  return { fitWidth };
}
