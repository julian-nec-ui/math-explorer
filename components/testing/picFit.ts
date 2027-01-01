// (it. 1025, Julian: "the picture in the lessons and the tests as big as in Learning") a picture grown (or shrunk) to its room
import { useLayoutEffect, useState, type RefObject } from 'react';
import { LOW_QUERY } from '../math/media';

// (it. 835) how wide a picture is drawn, words sticking out of its SVG included (a graph's axis name: "notebooks")
export const drawnWidth = (el: HTMLElement): number => {
  const r = el.getBoundingClientRect();
  let l = r.left, rt = r.right;
  el.querySelectorAll('svg text, svg foreignObject').forEach(t => { const b = t.getBoundingClientRect(); if (b.width) { l = Math.min(l, b.left); rt = Math.max(rt, b.right); } });
  // (centred in its box: the side that sticks out most counts on both sides)
  return r.width + 2 * Math.max(0, r.left - l, rt - r.right);
};
const MOST = 2.1;
// (it. 1034, Julian: "the pictures as big as the screen lets them") a tablet, a laptop, a desktop: up to 4.4 times, to 92% of
// the room — the phone (upright or sideways) keeps what it had
export const BIG = (): boolean => typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerHeight >= 600;
// (it. 1146, Julian: the cards with a rule or an equation "too big, smaller above all in width") a picture made of such cards: in proportion with the page
const most = (plates: boolean) => (plates ? (BIG() ? 2.2 : 1.3) : BIG() ? 4.4 : MOST), fill = () => (BIG() ? 0.92 : 1);
// the shapes of Volume fill --pic-w × --pic-h by themselves; anything else is zoomed to that room, MOST times at most
export function usePicFit(ref: RefObject<HTMLElement | null>, w: number, h: number, dep: unknown): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || w < 40) return;
    const run = () => {
      if (el.querySelector('[data-vo-fig]')) { el.style.zoom = ''; return; }
      const was = el.style.zoom;
      el.style.zoom = '1';
      const f = fill(), z = Math.max(0.35, Math.min(most(!!el.querySelector('[data-plate]')), (w * f) / Math.max(1, drawnWidth(el)), (h * f) / Math.max(1, el.getBoundingClientRect().height)));
      el.style.zoom = Math.abs(z - Number(was || 0)) < 0.004 ? was : z.toFixed(3);
    };
    run();
    // (once more when it has come in, and whenever it grows — a graph with its worked steps)
    const ids = [320, 900].map(ms => window.setTimeout(run, ms)), ro = new ResizeObserver(run);
    ro.observe(el);
    return () => { ids.forEach(window.clearTimeout); ro.disconnect(); };
  }, [ref, w, h, dep]);
}

// the room for the figure: beside the lines on a wide screen (and a phone held sideways), above them otherwise
export type Room = { two: boolean; w: number; h: number };
// `ask` (Try it, a test): a phone held upright keeps the words and the keys on the screen too
export function useRoom(ref: { current: HTMLElement | null }, on: boolean, ask = false): Room {
  const [room, setRoom] = useState<Room>({ two: false, w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current, area = el?.closest<HTMLElement>('.steps-scroll');
    if (!on || !el || !area) return;
    const m = () => {
      // (it. 1158) a question on a narrow phone held sideways (an iPhone SE, many Androids) too: the picture beside the keys. Above them the
      // question was twice as high as the screen — and there the frame is as high as what is in it, so the picture grew with it
      // (it. 1233) the lessons' Learn and Show me as well
      const low = window.matchMedia(LOW_QUERY).matches && window.innerWidth < 768 && el.clientWidth >= 480;
      const W = el.clientWidth, H = low ? Math.min(area.clientHeight, window.innerHeight) : area.clientHeight, land = low || window.matchMedia('(min-width: 48rem) and (max-height: 37.4375rem)').matches;
      const two = land || (W >= 700 && W > H * 1.05), head = el.getBoundingClientRect().top - area.getBoundingClientRect().top + area.scrollTop;
      const w = Math.floor(two ? W * (low ? (W < 600 ? 0.42 : 0.45) : land ? 0.47 : 0.54) : W) - 2, h = Math.round(two ? Math.max(170, Math.min(w * 0.92, H - Math.min(head, H * 0.4) - (land ? 8 : 22), BIG() ? 900 : 640)) : Math.max(ask ? 165 : 190, Math.min(w * 0.9, ask && window.innerWidth < 768 ? H - 350 : H * (window.innerWidth < 768 ? 0.45 : ask ? 0.42 : 0.5), BIG() ? 760 : 560)));
      setRoom(r => (r.two === two && Math.abs(r.w - w) < 3 && Math.abs(r.h - h) < 6 ? r : { two, w, h }));
    };
    m();
    const ro = new ResizeObserver(m);
    ro.observe(area); ro.observe(el);
    return () => ro.disconnect();
  }, [ref, on, ask]);
  return room;
}
