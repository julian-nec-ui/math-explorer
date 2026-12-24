"use client";

// (it. 477, Julian) The multiplication table under Explain to Me / New Numbers / Stop (Multiplication, Learning).
// Yellow plastic keys; the numbers 1–10 on top and on the left are radio keys (blue, pressed: #ff0066). The first number
// pressed sends two light-metal lines down (or across) its column's (row's) edges; the second number's lines run up to
// the crossing, the rest of the first ones fades away, and the answer lights up green in the cell where they meet.
// After an answer, another number on either side keeps the other one: its lines slide over and the new answer shows.
// The red key in the corner clears the table.
// Where 11 × 11 keys don't fit (Julian's 1456×828: ~215px under the band) a small table: the number, the one before and
// the one after on each side (3 × 3) — it re-centres on the number pressed.
// `timesApi`: the explanation presses the keys itself (it. 478+).

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type MutableRefObject, type ReactElement, type RefObject } from 'react';

type Kind = 'c' | 'r';
// (it. 484) the `desk` layout (globals.css): the whole table there, the small one elsewhere (phone, tablets at a big font)
const DESK_MQ = '(min-width: 48rem) and (min-height: 37.5rem)';
const subscribeDesk = (f: () => void) => { const m = window.matchMedia(DESK_MQ); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
export const useDeskLayout = (): boolean => useSyncExternalStore(subscribeDesk, () => window.matchMedia(DESK_MQ).matches, () => true);
// pick: one key, as a child presses it; look(c, r): the column c and the row r, animated, the other kept when it is
// already pressed — returns about how long until the answer is fully shown (ms); jump(c, r): at once, no animation
// (Prev / Next going through the explanation)
// popup: the phone's table, which only opens for a moment (the explanation uses it at its first product only)
export type TimesApi = { pick: (k: Kind, v: number) => void; reset: (anim?: boolean) => void; look: (c: number, r: number) => number; jump: (c: number, r: number) => void; popup: boolean; open: (on: boolean) => void };
// (the answer's own fade-in: the green 1.2s, the number from 0.45s for 1.4s)
const SHOW_MS = 1850;
export const timesApi: { current: TimesApi | null } = { current: null };

const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const around = (v: number): number[] => (v <= 1 ? [1, 2, 3] : v >= 10 ? [8, 9, 10] : [v - 1, v, v + 1]);
const GAP = 2;
// px: the smallest key of the whole table (smaller: the 3 × 3 one), the biggest key of either
const MIN_FULL = 20;
// (it. 480, Julian) the small table shows that there is more: a narrow strip of dots before and after its three numbers
// (only where numbers are left out), as wide as this part of a key
const DOTS = 0.45;
const MAX_KEY = 48;

const CSS = `
.tt-grid{position:relative;display:grid;gap:${GAP}px;padding:${GAP}px;background:#0b0b0d;border-radius:0.4rem;width:max-content}
.tt-c{box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:center;border-radius:0.25rem;user-select:none;font-weight:800;line-height:1;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 2px rgba(0,0,0,.3),0 1px 1px rgba(0,0,0,.6);transition:background .45s,box-shadow .15s,transform .15s;
  background:radial-gradient(ellipse at center,#dcb42e 0%,#e6c23c 50%,#f7dd62 100%)}
.tt-k{cursor:pointer;color:#fff;background:radial-gradient(ellipse at center,#2068ad 0%,#2a7fcb 50%,#7ab6ec 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 2px rgba(0,20,50,.4),0 1px 1px rgba(0,0,0,.6)}
.tt-k span{text-shadow:0 -1px 0 rgba(5,30,60,.8),0 1px 0 rgba(190,225,255,.4);transition:opacity .25s,transform .25s}
.tt-k span.tt-flip{opacity:0;transform:rotateX(90deg)}
.tt-k:active:not(.tt-on):not(:disabled),.tt-rs:active:not(:disabled){transform:translateY(1.5px) scale(.96);box-shadow:inset 0 2px 4px rgba(0,0,0,.5),inset 0 -1px 0 rgba(255,255,255,.2)}
.tt-k:disabled,.tt-rs:disabled{cursor:default}
.tt-k.tt-on{transform:translateY(1.5px) scale(.96);background:radial-gradient(ellipse at center,#d6005a 0%,#f0006a 50%,#ff78aa 100%);
  box-shadow:inset 0 3px 5px rgba(0,0,0,.5),inset 0 -1px 0 rgba(255,190,215,.45)}
.tt-k.tt-on span{text-shadow:0 -1px 0 rgba(70,0,25,.85),0 1px 0 rgba(255,200,222,.4)}
.tt-rs{cursor:pointer;color:#fff;background:radial-gradient(ellipse at center,#b30048 0%,#cf0057 50%,#f36498 100%)}
.tt-out::after{content:'';position:absolute;inset:0;border-radius:0.25rem;opacity:0;background:radial-gradient(ellipse at center,#0e5a3b 0%,#156b47 50%,#349a6d 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 2px rgba(0,0,0,.45);transition:opacity .5s}
.tt-out.tt-x::after{opacity:1;transition:opacity 1.2s cubic-bezier(.4,0,.2,1)}
.tt-out span{position:relative;z-index:1;opacity:0}
.tt-out span.tt-3{zoom:.66;letter-spacing:-.06em}
.tt-out.tt-x span{color:#ecece6;text-shadow:0 1px 0 rgba(0,0,0,.95),0 -1px 0 rgba(0,0,0,.45);animation:ttRise 1.4s .45s cubic-bezier(.22,.61,.36,1) both}
@keyframes ttRise{0%{opacity:0;transform:scale(.7);filter:blur(3px)}55%{opacity:1;filter:blur(0)}100%{opacity:1;transform:scale(1)}}
.tt-dots{display:flex;align-items:center;justify-content:center;color:#a1a1aa;font-weight:900;line-height:1;overflow:hidden}
.tt-pop{opacity:0;transform:translateY(1.5rem);pointer-events:none;transition:opacity .5s ease-out,transform .55s cubic-bezier(.22,1,.36,1)}
.tt-pop.tt-open{opacity:1;transform:none;pointer-events:auto}
.tt-toggle{display:flex;align-items:center;gap:.3rem;padding:.25rem .6rem;border-radius:.5rem;font-weight:900;font-size:.8rem;color:#3a2a00;cursor:pointer;
  background:radial-gradient(ellipse at center,#dcb42e 0%,#e6c23c 50%,#f7dd62 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 2px rgba(0,0,0,.3),0 1px 3px rgba(0,0,0,.6);transition:transform .15s}
.tt-toggle:active{transform:translateY(1.5px) scale(.96)}
.tt-toggle[aria-expanded="true"]{background:radial-gradient(ellipse at center,#d6005a 0%,#f0006a 50%,#ff78aa 100%);color:#fff}
.tt-lines{position:absolute;inset:0;pointer-events:none;z-index:5}
.tt-ln{position:absolute;width:0;height:0;border-radius:3px;box-shadow:0 0 0 .5px rgba(20,30,30,.9),0 0 5px rgba(255,0,102,.4)}
/* (it. 481, Julian) the lines' edges #ff0066 (were #f1fefe), the dark core kept */
.tt-v{background:linear-gradient(90deg,#a3003f 0%,#ff0066 16%,#ff0066 26%,#ffb3cc 40%,#ffffff 50%,#ffb3cc 60%,#ff0066 74%,#ff0066 84%,#a3003f 100%)}
.tt-h{background:linear-gradient(180deg,#a3003f 0%,#ff0066 16%,#ff0066 26%,#ffb3cc 40%,#ffffff 50%,#ffb3cc 60%,#ff0066 74%,#ff0066 84%,#a3003f 100%)}
.tt-tail{transition:opacity 1.1s ease-out,filter 1.1s ease-out}
.tt-tail.tt-fade{opacity:0;filter:blur(4px)}
@media (prefers-reduced-motion: reduce){.tt-out.tt-x span{animation-duration:1ms}}
`;

// (it. 480) `compact`: the phone's table — always the small one, keys 1.3rem (1.05rem on a low screen: held sideways),
// in a corner of the screen
// (it. 484) `sizeRem`: the size given from outside (a key, in rem, and which table) — nothing measured; `apiRef`: this
// table's own remote (Show me's), instead of the page's `timesApi`
export function TimesTable({ disabled = false, panelRef, compact = false, sizeRem, apiRef }: { disabled?: boolean; panelRef?: RefObject<HTMLDivElement | null>; compact?: boolean; sizeRem?: { s: number; mini: boolean }; apiRef?: MutableRefObject<TimesApi | null> }): ReactElement {
  const wrapRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  // the key size (px) and which table: measured from the room under the band (not while an explanation runs: the band
  // leaves the column then and the room grows — the table keeps its size, it only moves up)
  const [fit, setFit] = useState<{ s: number; mini: boolean } | null>(null);
  const [cols, setCols] = useState<number[]>(ALL);
  const [rows, setRows] = useState<number[]>(ALL);
  const [sel, setSel] = useState<{ c: number; r: number }>({ c: 0, r: 0 });
  const [shown, setShown] = useState(false);
  const [flip, setFlip] = useState<Kind | null>(null);
  // (it. 480, Julian) the phone's table opens for a moment (or by its key) and closes again
  const [open, setOpen] = useState(false);
  const closeT = useRef(0);
  useEffect(() => { if (compact) { window.clearTimeout(closeT.current); setOpen(false); } }, [disabled, compact]);
  const st = useRef({ c: 0, r: 0, first: null as Kind | null, cols: ALL, rows: ALL, timers: [] as number[], busy: false });
  const lines = useRef<{ v: HTMLDivElement[]; h: HTMLDivElement[]; tails: HTMLDivElement[] } | null>(null);

  // (it. 483: made while an explanation or a tour runs — How to use opens Multiplication — it is measured once anyway)
  const measured = useRef(false);
  const givenS = sizeRem?.s, givenMini = sizeRem?.mini;
  useLayoutEffect(() => {
    if (givenS !== undefined) {
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const next = { s: givenS * root, mini: !!givenMini };
      setFit(p => (p && Math.abs(p.s - next.s) < 0.5 && p.mini === next.mini ? p : next));
      return;
    }
    if (disabled && measured.current) return;
    const wrap = wrapRef.current, panel = panelRef?.current;
    if (!wrap || !panel) return;
    const measure = () => {
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      if (compact) { measured.current = true; // (it. 500, Julian: the keys were small on a phone) ~20% bigger: it pops up over the page, nothing else moves
      const k = (window.innerHeight < 30 * root ? 1.25 : 1.55) * root; setFit(p => (p && Math.abs(p.s - k) < 0.5 ? p : { s: k, mini: true })); return; }
      // (it. 478, Julian) exactly as wide as Explain to Me's band above it (its frame), when the band is there
      const band = document.querySelector<HTMLElement>('[data-band-col]');
      // (it. 1073: beside the numbers, not under the band: its own box's width)
      const w = band && band.offsetWidth && Math.abs(band.getBoundingClientRect().left - wrap.getBoundingClientRect().left) < 12 ? band.getBoundingClientRect().width : wrap.clientWidth;
      const pr = panel.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      const room = pr.bottom - wr.top - 0.75 * root;
      // (it. 490, Julian: the page scrolled at 1280×900) nor past the screen's bottom, with the steps window under the
      // board kept in view: the panel grows with the table, so its own bottom is no limit then
      const steps = document.querySelector<HTMLElement>('[data-steps-box]')?.getBoundingClientRect();
      const below = steps && steps.height && steps.top > wr.top ? Math.max(0, pr.bottom - steps.top) : 0;
      const screenRoom = window.innerHeight - 0.75 * root - below - (window.scrollY + wr.top) - 0.75 * root;
      const side = Math.min(w, room, screenRoom);
      // (the keys may be a fraction of a pixel: the table then ends exactly where the band ends)
      const full = (side - 12 * GAP) / 11;
      const next = full >= MIN_FULL ? { s: Math.min(full, MAX_KEY), mini: false } : { s: Math.min((side - 7 * GAP) / (4 + 2 * DOTS), MAX_KEY), mini: true };
      // (a change under half a pixel is not a new size: the answer shown stays)
      measured.current = true;
      setFit(p => (p && Math.abs(p.s - next.s) < 0.5 && p.mini === next.mini ? p : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [disabled, panelRef, compact, givenS, givenMini]);

  // (Julian) when Explain to Me's band leaves the column (an explanation starts) the table rises smoothly into its place,
  // and comes down again at the end
  const flipAt = useRef({ top: null as number | null, at: 0 });
  useEffect(() => { flipAt.current.at = performance.now(); }, [disabled]);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // (the place in the layout, not where a glide still running has it now: its own transform taken off)
    const top = el.getBoundingClientRect().top - new DOMMatrix(getComputedStyle(el).transform).f;
    const f = flipAt.current, from = f.top;
    f.top = top;
    if (from === null || Math.abs(from - top) < 4 || performance.now() - f.at > 1500) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // (held where it was for a frame, then glides from there: the layout may still settle in the next frame)
    el.getAnimations().forEach(a => a.cancel());
    el.style.transform = `translateY(${from - top}px)`;
    window.requestAnimationFrame(() => {
      el.style.transform = '';
      const now = el.getBoundingClientRect().top;
      f.top = now;
      el.animate([{ transform: `translateY(${from - now}px)` }, { transform: 'none' }], { duration: 900, easing: EASE });
    });
  });

  const s = fit?.s ?? MIN_FULL, mini = fit?.mini ?? false;
  const n = mini ? 3 : 10;
  const W = Math.max(4, Math.min(7, Math.round(s * 0.2)));
  // the dots' strips (small table): between the corner and the first number, and after the last one
  const e = Math.round(s * DOTS);
  const L = useCallback((i: number) => (!mini ? GAP + i * (s + GAP) : i === 0 ? GAP : GAP + s + GAP + e + GAP + (i - 1) * (s + GAP)), [s, mini, e]);
  const full = mini ? 4 * s + 2 * e + 7 * GAP : GAP + (n + 1) * (s + GAP);
  const end = useCallback((k: number) => L(k) + s + W - 1, [L, s, W]);
  const edge = useCallback((k: number, j: number) => `${j ? L(k) + s + 2.5 - W / 2 : L(k) - 2.5 - W / 2}px`, [L, s, W]);

  // the four lines live outside React (their lengths and places are animated from here)
  useLayoutEffect(() => {
    const host = linesRef.current;
    if (!host) return;
    host.replaceChildren();
    const mk = (k: 'v' | 'h') => { const d = document.createElement('div'); d.className = `tt-ln tt-${k}`; d.style[k === 'v' ? 'width' : 'height'] = `${W}px`; host.appendChild(d); return d; };
    lines.current = { v: [mk('v'), mk('v')], h: [mk('h'), mk('h')], tails: [] };
  }, [W, s, mini, fit]);

  // (it. 499) how long the second line runs out (`ext`) and the first one slides back (`ret`, 0: nothing past the answer)
  const syncMs = (bn: number, an: number): { ext: number; ret: number; tot: number } => {
    const ext = Math.max(500, bn * 170) * 1.2;
    const ret = full - end(an) > 2 ? Math.max(600, ext) : 0;
    return { ext, ret, tot: Math.max(ext, ret) };
  };
  const later = (f: () => void, ms: number) => { st.current.timers.push(window.setTimeout(f, ms)); };
  const clearTimers = () => { st.current.timers.forEach(t => window.clearTimeout(t)); st.current.timers = []; };
  const set = (els: HTMLDivElement[], prop: 'width' | 'height' | 'left' | 'top', v: string, ms = 0) => els.forEach(e => { e.style.transition = ms ? `${prop} ${ms}ms ${EASE}` : 'none'; e.style[prop] = v; });
  const dropTails = () => { const l = lines.current; if (!l) return; l.tails.forEach(t => t.remove()); l.tails = []; };

  const reset = useCallback((anim = true) => {
    clearTimers();
    dropTails();
    const l = lines.current;
    st.current = { ...st.current, c: 0, r: 0, first: null, busy: false };
    setSel({ c: 0, r: 0 });
    setShown(false);
    if (l) { set(l.v, 'height', '0', anim ? 600 : 0); set(l.h, 'width', '0', anim ? 600 : 0); }
  }, []);

  // a new size or table: start clean
  useEffect(() => {
    reset(false);
    const a = mini ? around(5) : ALL;
    st.current.cols = a; st.current.rows = a;
    setCols(a); setRows(a);
  }, [mini, s, reset]);

  const show = () => { setShown(false); window.requestAnimationFrame(() => setShown(true)); };

  // (it. 499: the part past the answer no longer fades — it slides back with the second line, see pickIndex)

  const pickIndex = (kind: Kind, i: number) => {
    const l = lines.current;
    if (!l) return;
    const S = st.current;
    // after an answer: the other number stays, this one's lines slide over
    if (S.c && S.r) {
      if ((kind === 'c' ? S.c : S.r) === i) { show(); return; }
      clearTimers(); dropTails(); setShown(false);
      const ms = Math.max(600, Math.abs(i - (kind === 'c' ? S.c : S.r)) * 170);
      if (kind === 'c') { S.c = i; l.v.forEach((e, j) => { e.style.transition = `left ${ms}ms ${EASE}`; e.style.left = edge(i, j); }); set(l.h, 'width', `${end(i)}px`, ms); }
      else { S.r = i; l.h.forEach((e, j) => { e.style.transition = `top ${ms}ms ${EASE}`; e.style.top = edge(i, j); }); set(l.v, 'height', `${end(i)}px`, ms); }
      setSel({ c: S.c, r: S.r });
      later(show, ms + 80);
      return;
    }
    clearTimers();
    if (!S.first) S.first = kind;
    if (kind === S.first) { set(l.v, 'height', '0'); set(l.h, 'width', '0'); }
    if (kind === 'c') S.c = i; else S.r = i;
    setSel({ c: S.c, r: S.r });
    if (S.c) l.v.forEach((e, j) => { e.style.left = edge(S.c, j); e.style.top = '0px'; });
    if (S.r) l.h.forEach((e, j) => { e.style.top = edge(S.r, j); e.style.left = '0px'; });
    void linesRef.current?.offsetWidth;
    if (!(S.c && S.r)) { if (S.c) set(l.v, 'height', `${full}px`, 1100); else set(l.h, 'width', `${full}px`, 1100); return; }
    const fc = S.first === 'c', A = fc ? l.v : l.h, B = fc ? l.h : l.v;
    const bn = fc ? S.c : S.r, an = fc ? S.r : S.c;
    // (it. 499, Julian) at the same time: the second line runs out to the first one while the first one's part past the
    // answer slides back, both arriving together (the shorter way a little slower; a long way back at least 0.6 s)
    const { ext, ret, tot } = syncMs(bn, an);
    set(B, fc ? 'width' : 'height', `${end(bn)}px`, ext);
    if (ret) set(A, fc ? 'height' : 'width', `${end(an)}px`, ret);
    later(show, tot + 150);
  };

  // a number 1–10 on one side (the small table first turns its labels to the three around it)
  const pick = (kind: Kind, v: number) => {
    const S = st.current;
    const labels = kind === 'c' ? S.cols : S.rows;
    if (!mini) { pickIndex(kind, labels.indexOf(v) + 1); return; }
    const next = around(v);
    if (next.join() === labels.join()) { pickIndex(kind, next.indexOf(v) + 1); return; }
    setShown(false);
    setFlip(kind);
    later(() => {
      if (kind === 'c') { S.cols = next; setCols(next); } else { S.rows = next; setRows(next); }
      setFlip(null);
      later(() => pickIndex(kind, next.indexOf(v) + 1), 200);
    }, 260);
  };

  // (it. 479) the explanation's own timers: not cleared by a key's (pickIndex clears those)
  const lookTimers = useRef<number[]>([]);
  const clearLook = () => { lookTimers.current.forEach(t => window.clearTimeout(t)); lookTimers.current = []; };
  const labelsFor = (v: number) => (mini ? around(v) : ALL);
  const relabelMs = (kind: Kind, v: number) => (mini && around(v).join() !== (kind === 'c' ? st.current.cols : st.current.rows).join() ? 460 : 0);
  const look = (cv: number, rv: number): number => {
    const ms = lookAnim(cv, rv);
    if (compact) { window.clearTimeout(closeT.current); setOpen(true); closeT.current = window.setTimeout(() => setOpen(false), ms + 1500); }
    return ms;
  };
  const lookAnim = (cv: number, rv: number): number => {
    clearLook();
    const S = st.current;
    const ci = labelsFor(cv).indexOf(cv) + 1, ri = labelsFor(rv).indexOf(rv) + 1;
    if (!S.c || !S.r) {
      reset(false);
      const rc = relabelMs('c', cv);
      pick('c', cv);
      const at = 1300 + rc;
      lookTimers.current.push(window.setTimeout(() => pickRef.current('r', rv), at));
      return at + relabelMs('r', rv) + syncMs(ci, ri).tot + 150 + SHOW_MS;
    }
    const dc = cv !== S.cols[S.c - 1], dr = rv !== S.rows[S.r - 1];
    let t = 0;
    if (dc) { const ms = relabelMs('c', cv) + Math.max(600, Math.abs(ci - S.c) * 170); pick('c', cv); t = ms + 150; }
    if (dr) {
      const ms = relabelMs('r', rv) + Math.max(600, Math.abs(ri - S.r) * 170);
      if (t) lookTimers.current.push(window.setTimeout(() => pickRef.current('r', rv), t)); else pick('r', rv);
      t += ms;
    }
    if (!dc && !dr) show();
    return t + 80 + SHOW_MS;
  };
  const jump = (cv: number, rv: number) => {
    clearTimers(); clearLook(); dropTails();
    const S = st.current, cs = labelsFor(cv), rs = labelsFor(rv);
    const ci = cs.indexOf(cv) + 1, ri = rs.indexOf(rv) + 1;
    S.cols = cs; S.rows = rs; S.c = ci; S.r = ri; S.first = 'c';
    setCols(cs); setRows(rs); setSel({ c: ci, r: ri }); setFlip(null);
    const l = lines.current;
    if (l) {
      l.v.forEach((e, j) => { e.style.transition = 'none'; e.style.left = edge(ci, j); e.style.top = '0px'; e.style.height = `${end(ri)}px`; });
      l.h.forEach((e, j) => { e.style.transition = 'none'; e.style.top = edge(ri, j); e.style.left = '0px'; e.style.width = `${end(ci)}px`; });
    }
    setShown(true);
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const impl = useRef({ look, jump });
  impl.current = { look, jump };
  useEffect(() => {
    const api: TimesApi = { pick: (k, v) => pickRef.current(k, v), reset: anim => { clearLook(); reset(anim); }, look: (c, r) => impl.current.look(c, r), jump: (c, r) => impl.current.jump(c, r), popup: compact,
      // (it. 483: the tours open the phone's table to show it; on a desk it is always open)
      open: on => { if (!compact) return; window.clearTimeout(closeT.current); setOpen(on); } };
    const holder = apiRef ?? timesApi;
    holder.current = api;
    return () => { if (holder.current === api) holder.current = null; clearTimers(); clearLook(); window.clearTimeout(closeT.current); };
  }, [reset, compact, apiRef]);

  const key = (kind: Kind, idx: number, v: number) => (
    <button key={`${kind}${idx}`} type="button" disabled={disabled} aria-pressed={(kind === 'c' ? sel.c : sel.r) === idx + 1}
      aria-label={`${kind === 'c' ? 'Column' : 'Row'} ${v}`} onClick={() => pick(kind, v)}
      className={`tt-c tt-k ${(kind === 'c' ? sel.c : sel.r) === idx + 1 ? 'tt-on' : ''}`} style={{ width: s, height: s }}>
      <span className={flip === kind ? 'tt-flip' : ''}>{v}</span>
    </button>
  );

  const tracks = mini ? `${s}px ${e}px repeat(3, ${s}px) ${e}px` : `repeat(${n + 1}, ${s}px)`;
  const dots = (k: string, on: boolean, t: string) => <div key={k} className="tt-dots" aria-hidden="true">{on ? t : ''}</div>;
  // (a strip of dots across: the dots under the row numbers, nothing in the rest)
  const dotRow = (k: string, on: boolean) => [dots(k, on, '⋮'), ...[0, 1, 2, 3, 4].map(i => <div key={`${k}${i}`} />)];

  return (
    <div ref={wrapRef} data-keep-clear data-times className={compact ? 'flex flex-col items-end gap-2' : 'w-full'}>
      <style>{CSS}</style>
      {fit && (<div className={compact ? `tt-pop ${open ? 'tt-open' : ''}` : ''} aria-hidden={compact && !open ? true : undefined}>
        <div className="tt-grid" style={{ gridTemplateColumns: tracks, gridTemplateRows: tracks, fontSize: Math.round(s * 0.58) }} role="group" aria-label="Multiplication table">
          <button type="button" disabled={disabled} aria-label="Clear the table" onClick={() => reset(true)} className="tt-c tt-rs" style={{ width: s, height: s }}>
            <svg viewBox="0 0 24 24" width={s * 0.6} height={s * 0.6} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8.1 8.1 0 0 0-15.5-2m-.5-4v4h4" /><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" /></svg>
          </button>
          {mini && dots('cb', cols[0] > 1, '⋯')}
          {cols.map((v, i) => key('c', i, v))}
          {mini && dots('ca', cols[cols.length - 1] < 10, '⋯')}
          {mini && dotRow('rb', rows[0] > 1)}
          {rows.map((rv, r) => [
            key('r', r, rv),
            ...(mini ? [<div key={`b${r}`} />] : []),
            ...cols.map((cv, c) => {
              const on = shown && sel.r === r + 1 && sel.c === c + 1;
              return <div key={`x${r}_${c}`} className={`tt-c tt-out ${on ? 'tt-x' : ''}`} style={{ width: s, height: s }} aria-live={on ? 'polite' : undefined}><span className={on && rv * cv >= 100 ? 'tt-3' : undefined}>{on ? rv * cv : ''}</span></div>;
            }),
            ...(mini ? [<div key={`a${r}`} />] : []),
          ])}
          {mini && dotRow('ra', rows[rows.length - 1] < 10)}
          <div ref={linesRef} className="tt-lines" />
        </div>
      </div>)}
      {compact && !disabled && (
        <button type="button" className="tt-toggle" aria-expanded={open} onClick={() => { window.clearTimeout(closeT.current); setOpen(o => !o); }}>
          <span aria-hidden="true">×</span> Table
        </button>
      )}
    </div>
  );
}

// (it. 485, Julian) a lesson's picture: the times table pressing c on top and r on the left by itself, a moment after the
// page shows (its words have begun); the whole table on a desk, the small one elsewhere
export function TablePic({ c, r, delay = 1600 }: { c: number; r: number; delay?: number }): ReactElement {
  const api = useRef<TimesApi | null>(null);
  const desk = useDeskLayout();
  useEffect(() => {
    const t = window.setTimeout(() => api.current?.look(c, r), delay);
    return () => window.clearTimeout(t);
  }, [c, r, delay, desk]);
  return <TimesTable disabled sizeRem={desk ? { s: 1.1, mini: false } : { s: 1.4, mini: true }} apiRef={api} />;
}
