"use client";

// (it. 880, Julian) on a phone / tablet, the controls under the Explain to Me · New Numbers · Stop box line up with that
// box: the left column starts at its left edge, the right one ends at its right edge. `useAlignToBand(ref, on)`: the
// element (a row, its children spread apart: justify-between) gets the box's width and lies exactly under it — its
// margins are set so the row takes no room across in the page (nothing widens or moves around it).
import { useLayoutEffect, type RefObject } from 'react';

function band(): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>('[data-band-col]');
  for (const el of all) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return el; }
  return null;
}

// how far the element's ancestors are slid sideways right now (a translate / transform: the board's slide in, a nudge) —
// left out, so the margins are where the row lies at rest
function slid(el: HTMLElement | null): number {
  let x = 0;
  for (let a = el; a && a !== document.body; a = a.parentElement) {
    const cs = getComputedStyle(a);
    if (cs.transform && cs.transform !== 'none') x += new DOMMatrixReadOnly(cs.transform).m41;
    if (cs.translate && cs.translate !== 'none') x += parseFloat(cs.translate) || 0;
  }
  return x;
}

// (`when`: a media query — only while it matches, e.g. a phone held upright)
export function useAlignToBand(ref: RefObject<HTMLElement | null>, on: boolean, when?: string): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const clear = () => { el.style.width = ''; el.style.marginLeft = ''; el.style.marginRight = ''; el.style.alignSelf = ''; };
    if (!on) { clear(); return; }
    let raf = 0;
    const extra = { l: 0, r: 0 };
    const fit = () => {
      const b = band(), p = el.parentElement;
      if (!b || !p || !el.getClientRects().length || (when && !window.matchMedia(when).matches)) { clear(); return; }
      const br = b.getBoundingClientRect();
      // (the box where it is seen — its own small shift kept; but never past the edges of what clips the board, the
      // drums' and the switches' edges would be cut there)
      let lo = br.left, hi = br.right, clip: HTMLElement | null = null;
      for (let a = p.parentElement; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX !== 'visible') {
          const ar = a.getBoundingClientRect(), ax = slid(a);
          lo = Math.max(lo, ar.left - ax);
          hi = Math.min(hi, ar.right - ax);
          clip = a;
          break;
        }
      }
      const set = (l: number, h: number) => {
        el.style.alignSelf = 'flex-start';
        el.style.width = `${h - l}px`;
        // (where it lies with no margins — at the start of its place, a flex column or a grid cell alike — then moved to
        // the box; its margins: it takes no room across at all — the page keeps the width the rest gives it)
        el.style.marginLeft = '0px';
        el.style.marginRight = `${-(h - l)}px`;
        const nat = el.getBoundingClientRect().left - slid(el);
        const ml = l - nat;
        el.style.marginLeft = `${ml.toFixed(2)}px`;
        el.style.marginRight = `${(-(h - l) - ml).toFixed(2)}px`;
      };
      // (what is drawn over the row's places and is a little bigger than them — the drums laid over their slots, scaled
      // up: kept inside the edges too — the row narrowed by as much as they stick out past its own edges; kept from one
      // fit to the next, as they follow their slots a moment later)
      // (each such drawing measured against the place under it — the row's own element it starts on: how much wider it
      // is does not change as it follows, so the fit never swings)
      if (clip) {
        const er = el.getBoundingClientRect(), own = Array.from(el.querySelectorAll<HTMLElement>('*')).map(o => o.getBoundingClientRect()).filter(o => o.width > 0);
        let l = 0, r = 0, seen = false;
        for (const d of clip.querySelectorAll<HTMLElement>('*')) {
          if (el.contains(d)) continue;
          const q = d.getBoundingClientRect();
          if (!q.width || q.bottom <= er.top || q.top >= er.bottom || q.width > er.width / 2) continue;
          const under = own.find(o => Math.abs(o.left - q.left) < 4 && o.bottom > q.top && o.top < q.bottom && o.width < q.width);
          if (!under) continue;
          seen = true;
          r = Math.max(r, q.right - er.right);
          l = Math.max(l, er.left - q.left);
        }
        // (none on its place yet — still moving after it: the last measure kept)
        if (seen) { extra.r = Math.max(0, r); extra.l = Math.max(0, l); }
      }
      set(lo + extra.l, hi - extra.r);
    };
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
    fit();
    // (the drums and the board settle in a moment after: fitted again a few times)
    const ts = [120, 450, 1000, 2000].map(t => window.setTimeout(later, t));
    const ro = new ResizeObserver(later);
    const b = band();
    if (b) ro.observe(b);
    if (el.parentElement) ro.observe(el.parentElement);
    window.addEventListener('resize', later);
    // (and again when a slide or a fade around it ends)
    document.addEventListener('transitionend', later, true);
    document.addEventListener('animationend', later, true);
    return () => { ts.forEach(t => window.clearTimeout(t)); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('resize', later); document.removeEventListener('transitionend', later, true); document.removeEventListener('animationend', later, true); clear(); };
  }, [ref, on, when]);
}
