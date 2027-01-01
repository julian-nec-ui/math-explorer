"use client";

// (it. 557, refactor — moved out of MathExplorer.tsx unchanged) The header's own layout, measured after every render:
// - the tabs on the title's row (a wide window): Log out / avatar / Take a Tour stand before them (the "lead"), with
//   room kept for them when Explain to Me's band shares the row; their words fold away (Log out's, the name, Take a
//   Tour's) rather than run into a long title; even spacing between them (evenSpacing)
// - the tabs on a row of their own (phone, tablet, held sideways): the same at the top right (the "key"), its middle
//   level with the title's letters; (it. 1168) all of it, and How to use on a phone held upright, ending on one line: the edge of the
//   Explain to Me box and of Back under it
// - on a desktop, Explain to Me / New Numbers / Stop level with the Learning · Lessons · Testing row
import { useLayoutEffect, type RefObject } from 'react';
import { evenSpacing } from './evenSpacing';

// (the phone's sizes, held either way: `phone` in globals.css)
const LOW = 'not ((min-width: 48rem) and (min-height: 37.5rem))';

export type HeaderRefs = {
  tourKey: RefObject<HTMLElement | null>;
  title: RefObject<HTMLElement | null>;
  header: RefObject<HTMLElement | null>;
  band: RefObject<HTMLElement | null>;
  tabs: RefObject<HTMLElement | null>;
  panel: RefObject<HTMLElement | null>;
};

// (a place in the header's layout, whatever slides in meanwhile)
const endOf = (el: HTMLElement, hd: HTMLElement): number => { let x = el.offsetWidth; for (let e: HTMLElement | null = el; e && e !== hd; e = e.offsetParent as HTMLElement | null) x += e.offsetLeft; const now = el.getBoundingClientRect().right - hd.getBoundingClientRect().left; return Math.abs(now - x) < 2.5 ? now : x; };

export function useHeaderLayout(r: HeaderRefs, bandInline: boolean): void {
  // (it. 413, Julian: "la același nivel ca scrisul") Take a Tour at the top right (phone, tablet, held sideways): level
  // with the title's letters — its middle on theirs, measured
  useLayoutEffect(() => {
    const k = r.tourKey.current, h = r.title.current, hd = r.header.current, bd = r.band.current;
    if (!h || !hd) return;
    const place = () => {
      // (it. 721) its own size first (made smaller below only when it doesn't fit)
      h.style.fontSize = '';
      const hr = h.getBoundingClientRect(), dr = hd.getBoundingClientRect();
      // (it. 418, Julian: Probabilities hidden under it) the tabs on the title's row (a wide window, or a low one held
      // sideways): Take a Tour stands before them; the tabs on a row of their own: at the top right, by the title
      const nv = r.tabs.current, lead = nv?.querySelector<HTMLElement>('[data-tour-lead]');
      if (k && nv) {
        // (it. 804) held sideways (a low screen) with no tabs (a grade's topic: the breadcrumb at the top right): always at
        // the top right, by the title — the empty tabs' row had slipped up beside the title and taken them down a row
        const noTabs = !nv.querySelector('button[data-op]') && window.matchMedia('(max-height: 37.49rem)').matches;
        const nr = nv.getBoundingClientRect(), same = !noTabs && window.innerWidth >= 768 && nr.top < hr.bottom - 4;
        // (kept laid out when not shown — invisible — so its width can always be measured)
        if (lead) { lead.style.visibility = same ? 'visible' : 'hidden'; lead.style.pointerEvents = same ? '' : 'none'; }
        // (with Explain to Me / New Numbers / Stop on the same row: room kept for it on the tabs' left, its real width)
        if (lead && lead.offsetWidth) lead.dataset.w = String(Math.max(Number(lead.dataset.w ?? 0), lead.offsetWidth));
        nv.style.marginLeft = bandInline && lead?.dataset.w ? `${Number(lead.dataset.w) + 12}px` : '';
        k.style.display = same ? 'none' : 'flex';
        // (it. 1168, Julian: "check the tablets too") with no tabs after them, they end at the header's own edge, where Back does under them: the empty row of
        // tabs and its gap kept them 16px from it
        if (lead) lead.style.marginRight = same && !nv.querySelector('button[data-op]') && window.matchMedia('(pointer: coarse)').matches ? `${Math.round((nr.left - dr.right) * 10) / 10}px` : '';
        // (it. 536) a long title (MULTIPLICATION, PROBABILITIES) and Log out + Take a Tour before the tabs: Log out's word
        // goes first, then Take a Tour's, so they never run into the title
        if (lead && same) {
          // (it. 663) the Roadmap button's word goes first of all
          const words = [lead.querySelector<HTMLElement>('[data-roadmap-label]'), lead.querySelector<HTMLElement>('[data-logout-label]'), lead.querySelector<HTMLElement>('[data-user-name]'), lead.querySelector<HTMLElement>('[data-tour-label]')];
          words.forEach(el => { if (el) el.style.display = ''; });
          evenSpacing(lead);
          for (const el of words) if (el && lead.getBoundingClientRect().left < hr.right + 10) { el.style.display = 'none'; evenSpacing(lead); }
        }
      }
      if (k && k.style.display !== 'none') {
        // (it. 416) its words only while they leave room after the title (a long title: the compass alone)
        const lb = k.querySelector<HTMLElement>('[data-tour-label]');
        if (lb) lb.style.display = '';
        // (it. 1074, Julian) a phone on its side: Learning · Lessons · Testing and How to use stand on the title's row, after it (Title
        // `under`) — room for them too (`more`)
        const under = window.matchMedia('(orientation: landscape) and (not ((min-width: 48rem) and (min-height: 37.5rem)))').matches ? hd.querySelector<HTMLElement>('[data-mode-row]') : null;
        // (a small phone and a long name — under 18px beside them — : they go on the next row, as upright)
        hd.removeAttribute('data-below');
        const beside = under ? under.offsetWidth + 12 : 0;
        const below = !!under && (hr.width * 18) / (parseFloat(getComputedStyle(h).fontSize) || 26) > hd.clientWidth - beside - 150;
        hd.toggleAttribute('data-below', below);
        const more = below ? 0 : beside, end = () => hr.right + more + 18;
        delete k.dataset.tight;
        k.querySelectorAll<HTMLElement>('[data-roadmap-label], [data-logout-label], [data-user-name], [data-user]').forEach(el => { el.style.display = ''; });
        // (it. 1168, Julian: "the four at the top and How to use, in line at the right with the box of the three keys and with Back") the box is 0.125rem
        // wider than the header on a phone held upright (ControlsRows), as wide as it elsewhere. The compass's ring is drawn 1px outside it
        const upright = window.matchMedia('(max-width: 47.99rem) and (orientation: portrait)').matches, rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const edge = hd.getBoundingClientRect().width + (upright ? 0.125 * rem : 0), disc = k.querySelector<HTMLElement>('[data-take-tour] span[aria-hidden="true"]'), compact = window.matchMedia(LOW).matches;
        const align = () => { k.style.right = ''; const e = compact && disc?.offsetParent ? endOf(disc, hd) + 1 : endOf(k, hd), d = edge - e; if (Math.abs(d) >= 0.5) k.style.right = `${-d}px`; };
        const how = hd.querySelector<HTMLElement>('[data-howto]')?.parentElement;
        if (how) { how.style.left = ''; how.style.position = 'relative'; for (let i = 0; upright && i < 2; i++) how.style.left = `${Math.max(0, (parseFloat(how.style.left) || 0) + edge - endOf(how, hd))}px`; }
        evenSpacing(k); align();
        // (it. 663) the Roadmap button's word first, before Take a Tour's
        const rl = k.querySelector<HTMLElement>('[data-roadmap-label]');
        if (rl && k.getBoundingClientRect().left < end()) { rl.style.display = 'none'; evenSpacing(k); align(); }
        if (lb && k.getBoundingClientRect().left < end()) { lb.style.display = 'none'; evenSpacing(k); align(); }
        // (it. 536) then Log out's word too, if still short of room
        // (it. 663) and, a long title on a phone (MULTIPLICATION), the avatar's disc last of all — Roadmap and Log out stay
        // (sideways: first the road and its arrow — only the grade stays —, then the title a little smaller, below)
        if (under && k.getBoundingClientRect().left < end()) { k.dataset.tight = ''; evenSpacing(k); align(); }
        if (!under || k.getBoundingClientRect().left < end() - hr.width * 0.25) for (const sel of ['[data-logout-label]', '[data-user-name]', '[data-user]']) {
          const ll = k.querySelector<HTMLElement>(sel);
          if (ll && k.getBoundingClientRect().left < end()) { ll.style.display = 'none'; evenSpacing(k); align(); }
        }
        // (it. 1232) a phone upright and a very long name (Systems of Equations, Simplify Expressions): it would be under two thirds of its size — the road and its arrow go here too
        if (!under && upright && k.getBoundingClientRect().left - 10 - hr.left < hr.width * 0.68) { k.dataset.tight = ''; evenSpacing(k); align(); }
        // (it. 721, Julian) still into the title (SLOPE & LINES on a phone, under ‹ 7th): the title just small enough to
        // end 10px before the buttons
        const room = Math.max(under ? 110 : 0, k.getBoundingClientRect().left - 10 - hr.left - more);
        // (twice: its letter spacing has a fixed part, so one step falls a little short)
        for (let i = 0; i < 2 && room > 40; i++) {
          const w = h.getBoundingClientRect().width;
          if (w <= room) break;
          h.style.fontSize = `${(parseFloat(getComputedStyle(h).fontSize) * room) / w}px`;
        }
        // (it. 1077) the row's place read again with it: a smaller name moves a page scrolled down, and the icons came 4px too high
        const hr2 = h.getBoundingClientRect(), top2 = hd.getBoundingClientRect().top; // (its size may have just changed)
        k.style.top = `${Math.round(hr2.top + hr2.height / 2 - top2 - k.offsetHeight / 2)}px`;
        align();
      }
      // (it. 415, Julian: "parte din operațiunea în sine") on a desktop, Explain to Me / New Numbers / Stop go down to the
      // row of Learning · Lessons · Testing and How to use, their middle on its middle; the top row keeps the app's own
      // (the title, Take a Tour, the tabs)
      if (bd) {
        const how = document.querySelector<HTMLElement>('[data-howto]');
        if (bandInline && how && how.offsetParent) {
          const r = how.getBoundingClientRect();
          bd.style.marginTop = `${Math.max(0, Math.round(r.top + r.height / 2 - dr.top - bd.offsetHeight / 2))}px`;
        } else bd.style.marginTop = '';
      }
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(h); ro.observe(hd);
    if (r.tabs.current) ro.observe(r.tabs.current);
    // (and once the title has come in — it slides in: measured while moving, it is not where it ends)
    const tm = window.setTimeout(place, 1100);
    hd.addEventListener('animationend', place);
    return () => { ro.disconnect(); window.clearTimeout(tm); hd.removeEventListener('animationend', place); };
  });
}
