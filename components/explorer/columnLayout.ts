"use client";

// (it. 494, refactor) the controls column's measured layout, moved out of ControlsColumn.tsx unchanged: where it stands
// beside the board (the line under the numbers, the drums) and, on a phone, its rows ending under the timer's last digit
import { useLayoutEffect, useState, type RefObject } from 'react';
import { REM_PX } from '../math/shared';

// From md up the column follows the board: its top and the extra room above NATURAL | + / − and the step delay
export function useColumnLine(colRef: RefObject<HTMLDivElement | null>, sdEl: RefObject<HTMLDivElement | null>, followLine: boolean, activeOp: string): { lineTop: number | null; rowGaps: { s: number; d: number } | null } {
  const [lineTop, setLineTop] = useState<number | null>(null);
  const [rowGaps, setRowGaps] = useState<{ s: number; d: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      // (it. 438, Julian) WHOLE | DECIMAL on the middle of the first drum, NATURAL | + / − on the middle of the last one,
      // the step delay on the line under the numbers (if it is lower). Positions are taken in the layout, apart from
      // any slide the board area or the column is making as it comes in (it. 438, Julian: the column went up and came
      // back down when a tab was chosen — it had been measured on the board while the board was still sliding in)
      const col = colRef.current, parent = col?.offsetParent as HTMLElement | null;
      const off = () => { setLineTop(null); setRowGaps(null); };
      if (!col || !parent || !followLine || getComputedStyle(col).position !== 'absolute') { off(); return; }
      const view = document.querySelector<HTMLElement>('.steps-scroll');
      if (!view || view.offsetParent !== parent) { off(); return; }
      const seen = (e: Element | null | undefined) => { const r = e?.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? r : null; };
      // (a board still sliding in — opBoardIn moves [data-op-board] with `translate`: measured where it will arrive, so
      // the column takes its place at once, while it fades in, it. 439)
      const drumEl = view.querySelector('[data-drum]');
      const slider = drumEl?.closest<HTMLElement>('[data-op-board]');
      const ty = slider ? parseFloat(getComputedStyle(slider).translate.split(' ')[1] ?? '0') || 0 : 0;
      const drums = [...view.querySelectorAll('[data-drum]')].map(seen).filter((r): r is DOMRect => !!r).sort((a, b) => a.top - b.top);
      const whole = seen([...col.querySelectorAll('[aria-label="Whole numbers or numbers with decimals"]')].find(seen));
      const nat = seen([...col.querySelectorAll('[aria-label="Natural numbers or numbers with signs"]')].find(seen));
      // (no drums yet — a new operation's board not drawn yet —: stay where it is, not back to the default place first)
      if (!drums.length || !nat) return;
      const k = REM_PX / (parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX);
      const vr0 = view.getBoundingClientRect(), cr = col.getBoundingClientRect();
      const vr = new DOMRect(vr0.x, vr0.y + ty, vr0.width, vr0.height);
      const mid = (r: DOMRect) => (r.top + r.bottom) / 2;
      const onBoard = (r: DOMRect) => mid(r) - vr.top + view.offsetTop;
      const inCol = (r: DOMRect) => mid(r) - cr.top;
      const g = rowGaps ?? { s: 0, d: 0 };
      const first = whole ?? nat;
      const sd = seen(sdEl.current);
      let top: number, s = 0, d = 0;
      if (activeOp === 'fractions') {
        const topOnBoard = (r: DOMRect) => r.top - vr.top + view.offsetTop;
        top = topOnBoard(drums[0]) - (nat.top - cr.top);
        if (sd && drums.length > 1) d = Math.max(0, topOnBoard(drums[1]) - top - (sd.top - cr.top - g.d / k));
      } else {
        top = onBoard(drums[0]) - inCol(first);
        const natBase = inCol(nat) - g.s / k;
        s = whole && drums.length > 1 ? Math.max(0, onBoard(drums[drums.length - 1]) - top - natBase) : 0;
        // (it. 441, Julian) the step delay's wheel: its top on the top of the line under the numbers (division, whose
        // "line" is its ÷ sign: the middles, as before)
        const lineEl = view.querySelector('[data-opline]'), line = seen(lineEl);
        const sdDrum = seen(sdEl.current?.querySelector('.rounded-md'));
        if (line && sd && sdDrum && lineEl?.getAttribute('data-opline') !== 'center') {
          const topOnBoard = (r: DOMRect) => r.top - vr.top + view.offsetTop;
          d = Math.max(0, topOnBoard(line) - top - (sdDrum.top - cr.top - (g.s + g.d) / k) - s);
        } else d = line && sd ? Math.max(0, onBoard(line) - top - (inCol(sd) - (g.s + g.d) / k) - s) : 0;
      }
      // (it. 448: phone held sideways — the step delay sits beside the toggles (absolute), not under them: no gap for it)
      // (it. 1072: nor when it stands moved under How to use's row — `free`, position relative —: the gap is not put on it then, so it
      // was measured missing again and again, d grew without end and the page fell: Division, a tablet held upright, grades 5–7)
      if (sdEl.current && ['absolute', 'relative'].includes(getComputedStyle(sdEl.current).position)) d = 0;
      const r2 = (x: number) => Math.round(x * k * 2) / 2;
      const t = Math.max(0, r2(top));
      setLineTop(prev => (prev !== null && Math.abs(prev - t) < 0.5 ? prev : t));
      setRowGaps(prev => (prev && Math.abs(prev.s - r2(s)) < 0.5 && Math.abs(prev.d - r2(d)) < 0.5 ? prev : { s: r2(s), d: r2(d) }));
    };
    measure();
    window.addEventListener('resize', measure);
    document.addEventListener('transitionend', measure, true);
    return () => { window.removeEventListener('resize', measure); document.removeEventListener('transitionend', measure, true); };
  });
  return { lineTop, rowGaps };
}

// A phone: the step delay's shift, the column's width (rem) and the switches' grid width
export function usePhoneFit(colRef: RefObject<HTMLDivElement | null>, sdRef: RefObject<HTMLDivElement | null>, navRef: RefObject<HTMLDivElement | null>, gridRef: RefObject<HTMLDivElement | null>): { sdShift: number; colW: number; gridW: number | null } {
  const [sdShift, setSdShift] = useState(0);
  const [gridW, setGridW] = useState<number | null>(null);
  const [colW, setColW] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const g = sdRef.current, drum = g?.querySelector('.rounded-md'), nav = navRef.current;
      const timer = [...document.querySelectorAll('[role="timer"]')].find(t => t.getBoundingClientRect().width > 0);
      // (not on a phone held sideways: there the timer sits at the column's left, the group just after FLOAT)
      // (and not while the group isn't shown — testing mode: nothing to measure, and measuring it looped)
      // (it. 261: no timer in Learning — then the switches' right end, the grid's)
      const ref = timer ?? gridRef.current;
      if (!nav || !nav.offsetParent || !ref || window.matchMedia('(min-width: 48rem)').matches) {
        setSdShift(prev => (prev === 0 ? prev : 0)); return;
      }
      const right = ref.getBoundingClientRect().right;
      // (it. 266: Prev / Next have their own row under Pause on a phone now — no shift)
      // (the step delay now has its own row on an upright phone, ending there by itself: nothing to shift)
      if (!g || !drum || !g.offsetParent || getComputedStyle(g).position !== 'absolute') { setSdShift(prev => (prev === 0 ? prev : 0)); return; }
      // (without the slide it may be in — learning coming back, Julian: it slides in from the left; `translate`, used
      // here, is apart from that `transform`)
      const t = getComputedStyle(g).transform;
      const slide = t && t !== 'none' ? new DOMMatrix(t).m41 : 0;
      const d = right - (drum.getBoundingClientRect().right - slide);
      setSdShift(prev => (Math.abs(d) < 0.5 ? prev : Math.round((prev + d) * 2) / 2));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });
  useLayoutEffect(() => {
    const el = colRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX;
      const w = Math.round((el.clientWidth / root) * 100) / 100;
      setColW(prev => (Math.abs(prev - w) < 0.01 ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [colRef]);
  useLayoutEffect(() => {
    const measure = () => {
      const g = gridRef.current;
      const timer = [...document.querySelectorAll('[role="timer"]')].find(t => t.getBoundingClientRect().width > 0);
      if (!g || !timer || window.matchMedia('(min-width: 48rem)').matches) { setGridW(prev => (prev === null ? prev : null)); return; }
      const k = REM_PX / (parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX);
      const w = Math.round((timer.getBoundingClientRect().right - g.getBoundingClientRect().left) * k * 2) / 2;
      setGridW(prev => (prev !== null && Math.abs(prev - w) < 0.5 ? prev : w));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });
  return { sdShift, colW, gridW };
}
