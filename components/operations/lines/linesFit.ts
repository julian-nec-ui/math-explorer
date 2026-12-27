"use client";

// (refactor step E4, moved from LinesBoard.tsx as it was) The graph's size on the board and where the controls beside or over it stand: measured, and
// measured again when the window, the keys or the letters change
import type { RefObject, Dispatch, SetStateAction } from 'react';
import { W, GAP_UNDER_BAND, isCompact, rowsOver, H } from './linesGeo';

export type LinesFit = {
  rootRef: RefObject<HTMLDivElement | null>;
  setCompact: Dispatch<SetStateAction<boolean>>;
  setRowsOn: Dispatch<SetStateAction<boolean>>;
  setLift: Dispatch<SetStateAction<number>>;
  setTip: Dispatch<SetStateAction<number>>;
  offRef: RefObject<number>;
  setOff: Dispatch<SetStateAction<number>>;
  availableWidth: number | undefined;
  setSide: Dispatch<SetStateAction<boolean>>;
  graphWrapRef: RefObject<HTMLDivElement | null>;
  setK: Dispatch<SetStateAction<number>>;
  graphRef: RefObject<SVGSVGElement | null>;
  colRef: RefObject<HTMLDivElement | null>;
  slideRef: RefObject<number>;
  setSlideX: Dispatch<SetStateAction<number>>;
};

export function fitLines({ rootRef, setCompact, setRowsOn, setLift, setTip, offRef, setOff, availableWidth, setSide, graphWrapRef, setK, graphRef, colRef, slideRef, setSlideX }: LinesFit) {
  const el = rootRef.current;
  if (!el) return;
  // (it. 644, Julian: the board jerked when the tab opened) the board comes in sliding down 1.5rem ([data-op-board],
  // opBoardIn, 0.8 s): measured during it, m / b / the graph followed the slide back, 100ms at a time — so the slide is
  // taken out of the measures (its translate, read now)
  const animY = () => {
    const ob = el.closest('[data-op-board]');
    return ob ? parseFloat(getComputedStyle(ob).translate.split(' ')[1] ?? '0') || 0 : 0;
  };
  const fit = () => {
    if (isCompact()) {
      const over = rowsOver();
      setCompact(true); setRowsOn(over);
      setLift(0); setTip(0);
      const box = el.getBoundingClientRect();
      const top0 = box.top - animY();
      // under the Explain to Me buttons (when they are above the board): 10px under them
      const band = [...document.querySelectorAll('[data-band-col]')].map(e => e.getBoundingClientRect()).find(r => r.width && r.height);
      const stacked = !!band && band.left < box.right && band.right > box.left && band.top < top0;
      // (the board's own top without the margin given it last time)
      const natural = top0 - offRef.current;
      // (held sideways the buttons stand at the left: the first row level with their top)
      // (it. 802, Julian: the graph ran into the buttons) on a tablet further from them, 24px (a phone keeps 10)
      const shift = over ? 0 : stacked ? Math.round(band.bottom + (window.matchMedia('(min-width: 48rem)').matches ? GAP_UNDER_BAND : 10) - natural) : band ? Math.round(band.top - 4 - natural) : 0;
      offRef.current = shift;
      setOff(shift);
      // the room: as wide as the board area (never wider than the screen), as tall as the screen under the board
      // (it. 653, Julian) as big as it can be: under the controls as wide as the board area (the page may scroll);
      // beside them (held sideways) as tall as the screen
      const area0 = el.closest('.steps-scroll');
      // (it. 880: its own side padding left out — on a phone held upright it grew by 3px, the board staying where it was)
      const roomW = area0 instanceof HTMLElement ? area0.clientWidth - (parseFloat(getComputedStyle(area0).paddingLeft) || 0) - (parseFloat(getComputedStyle(area0).paddingRight) || 0) - 2 : Math.min(availableWidth || 800, window.innerWidth - 16) - 8;
      const roomH = window.innerHeight - 24;
      const PW = 360;
      const kSide = Math.min((roomW - PW - 24) / W, roomH / H);
      // (it. 742, Julian: a phone turned sideways showed only a corner of the graph — it was as wide as the screen,
      // twice as tall as it) held sideways: never taller than the screen, the whole graph in sight
      const sideways = window.innerWidth > window.innerHeight;
      const kBelow0 = sideways ? Math.min(roomW / W, roomH / H) : roomW / W;
      setSide(kSide > kBelow0);
      // (and above the explanation window's strip on the screen's bottom edge, over the page — the graph's top and its
      // x-axis both in sight without scrolling)
      const stripH = sideways ? document.querySelector<HTMLElement>('div.sticky.bottom-0')?.offsetHeight ?? 0 : 0;
      const kBelow = sideways ? Math.min(kBelow0, (roomH - stripH - 8) / H) : kBelow0;
      // (it. 653, Julian) under the controls: the explanation window opened at the bottom of the screen — the graph
      // gets smaller (animated) so it ends above it; closed again, it grows back
      let kB = kBelow;
      const sbr = document.querySelector('[data-steps-box]')?.getBoundingClientRect();
      const gTop = graphWrapRef.current?.getBoundingClientRect().top;
      if (kSide <= kBelow && sbr && sbr.height > 40 && gTop !== undefined && sbr.top > gTop) kB = Math.min(kB, Math.max(0.2, (sbr.top - 10 - gTop) / H));
      const kk = Math.max(0.2, Math.min(1, sideways && kSide <= kBelow0 ? kB : Math.max(kSide, kB)));
      setK(kk);
      const area = el.closest('.steps-scroll');
      if (area instanceof HTMLElement) area.style.overflow = '';
      return;
    }
    setCompact(false); setOff(0); offRef.current = 0;
    const wide = window.matchMedia('(min-width: 48rem), (orientation: landscape)').matches;
    const desk = wide && window.innerHeight >= 600 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // side by side: the m drum's middle on the Step delay drum's middle (its outer box, border included)
    const inner = document.querySelector('[aria-label^="Step delay:"]');
    const delay = inner?.parentElement?.parentElement ?? inner;
    const box = el.getBoundingClientRect();
    const scale = el.offsetWidth ? box.width / el.offsetWidth : 1;
    const top0 = box.top - animY() * scale;
    // (the real drum is drawn a little bigger than its 40px place, from its top: its middle is lower by half of that)
    const real = document.querySelector('[data-drum-real] > *')?.getBoundingClientRect();
    const grow = real && real.height ? (real.height / scale - 40) / 2 : 0;
    let up = 0;
    if (wide && delay) {
      const dr = delay.getBoundingClientRect();
      up = Math.max(0, Math.round((dr.top + dr.height / 2 - top0) / scale - 24 - grow));
      // the graph's top (the y arrow's tip) on the Step delay drum's top edge
      setTip(Math.max(0, Math.round((dr.top - top0) / scale)));
    } else setTip(0);
    // (it. 801, Julian: on a desktop the graph bigger — a little higher, lower, wider) its top up to just under the
    // Explain to Me band when the band stands over it (on the title's row, lg up), else on the Step delay drum as
    // before; its foot 4px above the board area's bottom (was 22). Set below, once its size is known
    let topAt: number | null = null;
    const bandH = document.querySelector('[data-band-head]');
    const gb = graphRef.current?.getBoundingClientRect();
    if (desk && wide && delay && bandH && gb && !bandH.closest('.invisible') && !bandH.classList.contains('invisible')) {
      const br = bandH.getBoundingClientRect();
      const dr = delay.getBoundingClientRect();
      if (br.width && br.bottom < dr.top && br.left < gb.right && br.right > gb.left) topAt = Math.max(0, Math.round((br.bottom + GAP_UNDER_BAND - top0) / scale));
    }
    setLift(up);
    // (it. 634, Julian) on a desktop m and b (their column's left edge) under How to use's left edge (How to use is 10px
    // further right in Slope & Lines, MathExplorer): the column slid sideways (a translate — nothing else moves)
    // (it. 1073: under the rows, at their left edge)
    const how = [...document.querySelectorAll('[data-rows]'), ...document.querySelectorAll('[data-howto]')].map(e => e.getBoundingClientRect()).find(rr => rr.width);
    const col = colRef.current;
    if (wide && how && col) {
      // (it. 644) from the translate the column really has now (not the last one asked for: two measures before React
      // has drawn the first gave it twice, -46 then -23px — the jerk on opening the tab)
      const now = parseFloat(col.style.translate) || 0;
      // (it. 647) nor the mode change's slide in from the left (its transform, read now): measured with it, the column
      // was pushed back against its own animation — the jerk on going to Draw line
      const tf = getComputedStyle(col).transform;
      const anim = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m41 : 0;
      const natural = col.getBoundingClientRect().left - (now + anim) * scale;
      const dx = Math.round((how.left - natural) / scale);
      slideRef.current = dx; setSlideX(dx);
    } else { slideRef.current = 0; setSlideX(0); }
    // (it. 622) on a desktop the graph keeps its size (the window decides it, not the steps window opening or closing:
    // room is kept for it open, ~300px), and (it. 623) is never taller than the board area: the page must not scroll.
    // On a phone / tablet it follows the room, never wider than the screen
    const room = Math.min(availableWidth || el.parentElement?.getBoundingClientRect().width || 800, window.innerWidth - 24) - 8;
    const area = el.closest('.steps-scroll');
    const roomH = area ? (area.getBoundingClientRect().bottom - top0) / scale - up - 4 - 24 : Infinity;
    // (it. 801) the room from that top to 4px above the area's bottom
    const roomH2 = area && topAt !== null ? (area.getBoundingClientRect().bottom - top0) / scale - topAt - 4 : null;
    // (it. 653, Julian) as wide as the board area allows beside m / b (the steps window's width counted: opening it,
    // the graph gets smaller, animated — see the svg's transition); on a desktop never taller than the area
    // (it. 653) from the graph's left edge to the board area's right edge, read now: while the steps window slides
    // open or shut the area follows it frame by frame (the steps box is watched), and the graph with it
    const colW = (colRef.current?.offsetWidth ?? 176) + 32 + 12;
    const gl = graphRef.current?.getBoundingClientRect().left, ar = area instanceof HTMLElement ? area.getBoundingClientRect().right : undefined;
    const besideW = gl !== undefined && ar !== undefined && ar > gl ? (ar - gl - 20) / scale : room - colW;
    const kk = desk
      ? Math.max(0.3, Math.min(1.4, besideW / W, roomH2 !== null ? roomH2 / H : (roomH + 6) / H))
      : Math.max(window.innerHeight < 600 ? 0.17 : 0.25, Math.min(1, (wide ? besideW : room) / W, window.innerHeight < 600 ? Math.max(200, window.innerHeight - (top0 + window.scrollY) - 14) / H : 1)); // (it. 1075: a phone on its side: the whole graph in sight under the keys)
    setK(kk);
    // (the wrapper's margin is tip − 6k: the top lands on topAt)
    if (topAt !== null) setTip(topAt + 6 * kk);
    // (it. 624) on a desktop the board area never scrolls while Slope & Lines is shown
    if (area instanceof HTMLElement) area.style.overflow = desk ? 'hidden' : '';
  };
  fit();
  // (it. 626) the controls column may still be coming in (its entering animation): follow it for 2 s
  const iv = window.setInterval(fit, 100);
  const stop = window.setTimeout(() => window.clearInterval(iv), 2000);
  window.addEventListener('resize', fit);
  // (it. 653) the explanation window opening / closing (its height, on a phone; its width beside the board)
  const sbox = document.querySelector('[data-steps-box]');
  const ro = sbox ? new ResizeObserver(() => fit()) : null;
  if (sbox) ro?.observe(sbox);
  return () => {
    ro?.disconnect();
    window.clearInterval(iv);
    window.clearTimeout(stop);
    window.removeEventListener('resize', fit);
    const area = el.closest('.steps-scroll');
    if (area instanceof HTMLElement) area.style.overflow = '';
  };
}
