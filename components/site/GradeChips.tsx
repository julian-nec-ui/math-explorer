"use client";

// (it. 1088, Julian) Learn · Explain · Explore: three pieces of brushed, pierced nickel (TabMetal.tsx). What follows tells how they began.
// (it. 524, Julian) Grade 1 · Grade 2 · Grade 3 under the title: three chips side by side with one border between
// each two — an arc, a little bulged, that fades from one grade's colour into the next one's (no gap). Grade 1 starts with
// the same inward curve (it. 526), Grade 3 is round on the right. A click opens a panel below with what the grade is (ages, difficulty, when a child
// is ready, what we learn, the operations in the app's colours, an example, Start); the chosen chip stays fuller.
// A click outside or on the red ✕ closes it with a fade. On a phone the panel scrolls
import { PlayCut } from './PlayCut';
import { TabMetal, TabMetalDefs, tabRise } from './TabMetal';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactElement } from 'react';
import { signedIn } from '@/lib/accounts';
import { CloseX } from '@/components/ui/CloseX';
import { glideScroll, guideToField, onPhone, quick } from './guideHand';


// the operations' colours: as in components/operations/registry.tsx (not imported: the start site stays small)
const OP = { Addition: '#00cccc', Subtraction: '#ff0066', Multiplication: '#009900', Division: '#5feded', Fractions: '#ff3300', Probabilities: '#efef8f', 'Slope & Lines': '#a78bfa' } as const;
// (it. 709, Julian) the three chips were Grade 1 · Grade 2 · Grade 3 (from before the Roadmap); now the page's own three
// words, LEARN · EXPLAIN · EXPLORE: what each part of the app does. The look, the panel and its ways of closing unchanged
const ALL_OPS = Object.keys(OP);
const SCHOOL = { 'Elementary · 1–5': '#ef964e', 'Middle · 6–8': '#f43f5e', 'High · 9–12': '#38bdf8' } as Record<string, string>;
// (it. 1088, Julian) `metal`: the chip (his #57afdb, #339966 and #cc2900, a little nickel in them, darker; the red
// half as vivid, or it looks painted beside the other two); `color`: the same, light enough for
// words on the dark window; `dark`: Start's key
const TABS: { color: string; dark: string; metal: string; title: string; rows: [string, string][]; tagsLabel: string; tags: Record<string, string>; exampleLabel: string; example: string; start: string }[] = [
  { color: '#7fc4e6', dark: '#2f7299', metal: '#4e8dae', title: 'Learn', rows: [
    ['What it is', 'Lessons that teach one idea at a time, from the very beginning.'],
    ['How a lesson goes', 'Learn: read it and hear it. Show me: worked examples, step by step. Try it: your turn, with a hint when you need one.'],
    ['Levels', 'Basic first; Advanced when Basic is done. Finished lessons stay ticked.'],
  ], tagsLabel: 'Lessons in', tags: Object.fromEntries(ALL_OPS.map(o => [o, OP[o as keyof typeof OP]])), exampleLabel: 'A lesson', example: 'm: the slope — 1 to the right, m up', start: 'Start learning' },
  { color: '#66c295', dark: '#1f6e4a', metal: '#317d5b', title: 'Explain', rows: [
    ['What it is', 'Explain to Me: any sum worked out on the board, animated, with a voice.'],
    ['Your numbers', 'Type your own numbers, or press New Numbers — every step is shown and said aloud.'],
    ['At your pace', 'Pause it, go step by step, choose the voice and the size of the words.'],
  ], tagsLabel: 'Explains', tags: Object.fromEntries(ALL_OPS.map(o => [o, OP[o as keyof typeof OP]])), exampleLabel: 'Example', example: '48 + 37: 8 + 7 = 15, write 5, carry 1 … 85', start: 'Start explaining' },
  { color: '#f39a7e', dark: '#7d341e', metal: '#b44d2f', title: 'Explore', rows: [
    ['The Roadmap', 'Elementary, Middle and High School: grades 1 to 12, each with its topics.'],
    ['Testing', 'Tests of 10 questions in four levels, Beginner to Pro, timed, with your last results.'],
    ['Your way', 'Pick a grade, open a topic, and learn, explain or test it.'],
  ], tagsLabel: 'Schools', tags: SCHOOL, exampleLabel: 'A path', example: '7th Grade › Slope & Lines › Pro test', start: 'Start exploring' },
];

// the chips in a 352 × 40 box, drawn by TabMetal: they meet at x = 112 and 222, arcs 8 high (radius 26.6), the last end round
// (it. 602, Julian) the box is cut to the chips themselves (x 2.7 … 332.3, the strokes included: VB), so the row is
// exactly as wide as its box — on a phone as wide as the panel it opens (the same 26rem / full width)
const VB = '2.7 0 329.6 40';
// (it. 953, Julian) on a phone the three chips stand 2–3 px apart (the outer two moved out 2.5 units each)
// (it. 953 fix: 2.5 was eaten by the 2.6-wide borders — they touched) 5.5 units out: ~3 px clear between the borders;
// the outer names move with their chips
// (it. 1088: 2.5 again, the metal pieces have their own gap of 2.2)
const GAP = ['phone:-translate-x-[2.5px]', '', 'phone:translate-x-[2.5px]'];
const GAP_NAME = ['phone:-ml-[3px]', '', 'phone:ml-[3px]'];
const CUTS = ['0%', '33.16%', '66.54%', '100%']; // where each chip's click area starts and ends (the seams at 112, 222)
const LABEL_X = ['18.62%', '51.4%', '82.27%'];


// (it. 981, Julian) once a grade's panel has come in and settled: 300 ms, then the page — and the panel's own scrolling
// part — glide down slowly until its Start button shows whole (a child doesn't know to scroll to it), and the button
// pulses once. Nothing moves if it already shows; a touch, a wheel, a key or a click meanwhile hands the page back at once
function revealStart(panel: HTMLElement): void {
  const btn = panel.querySelector<HTMLElement>('.site-start:not([tabindex="-1"])');
  if (!btn) return;
  let stopped = false;
  const halt = () => { stopped = true; off(); };
  const evs = ['touchstart', 'wheel', 'pointerdown', 'keydown'] as const;
  const off = () => evs.forEach(e => window.removeEventListener(e, halt, true));
  evs.forEach(e => window.addEventListener(e, halt, { capture: true, passive: true }));
  window.setTimeout(() => {
    if (stopped || !btn.isConnected) { off(); return; }
    const box = btn.closest<HTMLElement>('.overflow-y-auto');
    const b0 = btn.getBoundingClientRect();
    const inner = box ? Math.max(0, Math.min(b0.bottom + 12 - box.getBoundingClientRect().bottom, box.scrollHeight - box.clientHeight - box.scrollTop)) : 0;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const outer = Math.max(0, Math.min(b0.bottom - inner + 20 - vh, document.documentElement.scrollHeight - vh - window.scrollY));
    if (inner < 2 && outer < 2) { off(); return; }
    // (it. 983) the button and its glow on layers of their own now, while the page glides — not when the pulse starts
    btn.classList.add('site-start-prep');
    const i0 = box?.scrollTop ?? 0, y0 = window.scrollY, ms = 1400, t0 = performance.now();
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const step = (now: number) => {
      if (stopped || !btn.isConnected) { off(); btn.classList.remove('site-start-prep'); return; }
      const f = ease(Math.min(1, (now - t0) / ms));
      if (box && inner) box.scrollTop = i0 + inner * f;
      if (outer) window.scrollTo(0, y0 + outer * f);
      if (f < 1) { requestAnimationFrame(step); return; }
      off();
      // (it. 984, Julian) the same growth in pixels for Start learning / explaining / exploring: 10% of their mean width
      const ws = [...panel.querySelectorAll<HTMLElement>('.site-start')].map(b => b.offsetWidth).filter(Boolean);
      const mean = ws.length ? ws.reduce((x, y) => x + y, 0) / ws.length : btn.offsetWidth;
      btn.style.setProperty('--pulse-s', (1 + (0.1 * mean) / Math.max(1, btn.offsetWidth)).toFixed(4));
      btn.classList.add('site-start-pulse');
      btn.addEventListener('animationend', () => btn.classList.remove('site-start-pulse', 'site-start-prep'), { once: true });
    };
    requestAnimationFrame(step);
  }, 300);
}

// (it. 1119) a copy of the window with the words of tab `i`: all three are in it, one over the other, one seen
// (it. 1121, Julian: "no delay, but let them start slower: appear smoothly, then go on with their animation") the halves set off at
// once, from standing still: over SLOW ms they gather their usual speed, and keep it (so the whole takes SLOW / 2 longer); they
// show softly over SOFT ms meanwhile
const SLOW = 500, SOFT = 350;
/** the usual animation's time (ms) after `t` ms, with the slow start */
const eased = (t: number) => { const u = Math.min(1, t / SLOW); return SLOW * (u ** 3 - u ** 4 / 2) + Math.max(0, t - SLOW); };
const AWAY = 125; // (ms, Julian) how fast the window on show goes when another word is pressed
function dress(copy: HTMLElement, i: number): void {
  const t = copy.querySelector<HTMLElement>('[data-gp-title]');
  if (t) { t.textContent = TABS[i].title; t.style.color = TABS[i].color; }
  // (a picture of it, nothing to scroll: a part that scrolls, with its fading edge, is a layer of its own, as big as the copy — on a
  // phone each half then took twice the memory (R14))
  const sc = copy.querySelector<HTMLElement>('[data-gp-scroll]');
  if (sc) { sc.style.overflow = 'clip'; sc.style.maskImage = 'none'; sc.style.webkitMaskImage = 'none'; }
  copy.querySelectorAll<HTMLElement>('[data-gp-face]').forEach(f => f.classList.toggle('invisible', f.dataset.gpFace !== String(i)));
}

export function GradeChips(): ReactElement {
  const router = useRouter();
  // (it. 560) the path without the site's base path: on GitHub Pages the address starts with the repo's name, so
  // location.pathname was never '/' there and Start went straight to the card, without the hand
  const pathname = usePathname();
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [down, setDown] = useState<number | null>(null);
  // (it. 1088) the word chosen: held down from the press on (`open` changes only after the window before it has faded), let go as its
  // window starts to close
  const [aim, setAim] = useState<number | null>(null);
  // (it. 1119–1120) another word pressed while a window is open: the SAME window goes on (`face`: the words in it) — it fades in AWAY ms,
  // takes the new words unseen, and shows again when the new one's halves have met over it. Before: it faded (blurred, 380 ms), was taken
  // out of the page and a new one was built in its place
  const [face, setFace] = useState(0);
  const [gen, setGen] = useState(0); // (a new window only when none is open, or the open one is closing)
  // an entrance under way, and what was pressed meanwhile (a word, or close): done when the halves have met, a little sooner (`hurry`)
  const busy = useRef(false), next = useRef<number | 'close' | null>(null), hurry = useRef<(() => void) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // (it. 550, Julian) a phone (upright or sideways): the page first glides down until the whole panel shows, and only
  // then does the panel come in — not both at once. `go`: the panel's entrance may play
  const [go, setGo] = useState(false);
  // (it. 781, Julian) Learn's panel comes in from both sides: its left half from the left, its right half from the right,
  // meeting in the middle. (it. 782, Julian) Explain the same, up and down: its top half from above, its bottom half from
  // below; Explore cut along its diagonal: the top-right part from the top right (where it came from), the bottom-left
  // part from the opposite side. For the entrance only, two copies of the panel — each seen through its part — slide in
  // (moved, never redrawn: no flicker on phones, it. 775); the real panel shows when they meet
  useLayoutEffect(() => {
    const p = panelRef.current;
    if (open === null || !go || !p) return;
    // (it. 842, Julian: on a phone, as the two halves met, the background showed for a moment along the cut) the halves'
    // own size is the panel's exact one (not rounded: they ended up to half a pixel off it), and each half reaches OV px
    // past the cut, under the other: where they meet, a moving edge is softened against the page's background — now
    // against the other half
    const r = p.getBoundingClientRect(), W = r.width, H = r.height, OV = 0;
    if (!W || !H) return;
    const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
    // each part: the window it is seen through (x, y, w, h, or a diagonal cut) and where it comes from (% of the panel)
    // (`diag`: Explore's two triangles, cut along the diagonal top-left → bottom-right)
    type Part = { x: number; y: number; w: number; h: number; diag?: 'up' | 'down'; from: [number, number] };
    const parts: Part[] = open === 0
      ? [{ x: 0, y: 0, w: hw + OV, h: H, from: [-27.5, 0] }, { x: hw - OV, y: 0, w: W - hw + OV, h: H, from: [27.5, 0] }]
      : open === 1
        // (it. 876, Julian: Explain the other way — from the middle out: each half starts over the middle line (its top half
        // a quarter of the panel lower, its bottom half as much higher) and opens out to its place; everywhere)
        // (it. 953, Julian) like Learn's, up and down: the top half from above, tipped, coming down; the bottom half from
        // below, tipped the other way, coming up; they meet in the middle
        ? [{ x: 0, y: 0, w: W, h: hh + OV, from: [0, -12] }, { x: 0, y: hh - OV, w: W, h: H - hh + OV, from: [0, 12] }]
        // (it. 877, Julian: the true diagonal of it. 876 flashed on his phone at the panel's foot (the big circle showing) —
        // a phone keeps Explore's two straight halves coming at 45° (it. 787, 842), a tablet / desktop the cut along the
        // diagonal (it. 786))
        : onPhone()
          ? [{ x: hw - OV, y: 0, w: W - hw + OV, h: H, from: [12, -12] }, { x: 0, y: 0, w: hw + OV, h: H, from: [-12, 12] }]
          : [{ x: 0, y: 0, w: W, h: H, diag: 'up', from: [12, -12] }, { x: 0, y: 0, w: W, h: H, diag: 'down', from: [-12, 12] }];
    // (it. 786, Julian: Explore flickered on a phone held upright — the background too) its triangles were cut with a
    // clip-path, which a phone draws again for every frame of the move; now each is a window turned along the diagonal
    // (angle a, as long as it, L) that clips by its own edges — the copy inside turned back — so the move only shifts it
    const scrW = document.documentElement.clientWidth;
    const upright = onPhone() && window.innerHeight > window.innerWidth;
    const a = Math.atan2(H, W), L = Math.ceil(Math.hypot(W, H)) + 2, deg = (a * 180) / Math.PI;
    const ms = quick(onPhone() ? 1000 : 1100), dur0 = Math.round(ms * 1.3);
    // (it. 1119) another window on show: it is this same one, with its words (`face`)
    const swap = face !== open;
    // (it. 785, Julian: on a phone held upright the page jerked up and down as the panel came) the halves start outside the
    // panel — off the screen's side on a phone: placed in the page they made it wider than the screen for a moment, and
    // the phone re-fitted the page (it jumped). They are in a screen-sized frame now that clips them, fixed: nothing of the
    // page's size changes
    // (it. 846, Julian: keep the halves — but on his phone the background flashed as they met) the frame was fixed to the
    // screen: after the page glides down, the phone's address bar slides away and moves the page — the panel with it, the
    // halves not — so they no longer lay on the panel when it took their place. Now the frame is in the page itself (the
    // whole page's size, clipping, in .site-bg), so the halves move with the page and the panel, whatever moves it; and
    // nothing of the page's size changes (it is clipped)
    const host = (p.closest('.site-bg') as HTMLElement | null) ?? document.body;
    const hr = host.getBoundingClientRect();
    const frame = document.createElement('div');
    frame.setAttribute('aria-hidden', 'true');
    // (it. 969, Julian: the foot of the screen flashed, now and then, on a Samsung) the frame was as tall as the WHOLE page, a
    // huge layer a phone draws in tiles — the lowest tiles late, the background showing there. Now it is only a little
    // taller than the panel (the halves' reach), cut at the page's top and foot
    const padY = Math.ceil(Math.max(W, H) * 0.4), pageTop = r.top - hr.top;
    const ft = Math.max(0, pageTop - padY), fb = Math.min(hr.height, pageTop + H + padY);
    Object.assign(frame.style, { position: 'absolute', left: '0', right: '0', top: `${ft}px`, height: `${fb - ft}px`, // (it. 855: sideways nothing is cut — Learn's and Explore's halves crossed that cut as they came in from off the
      // screen, and only those flashed; .site-bg's own overflow-x-clip still keeps the page from widening. Up and down
      // they are cut at the page's foot, so the page never grows longer for a moment)
      overflowX: 'visible', overflowY: 'clip', pointerEvents: 'none', zIndex: '40' });
    const stage = document.createElement('div');
    // (it. 953 fix 2) a phone: NO perspective at all — Safari sorts 3D layers in depth across the page (a tilted half's far
    // side, behind z = 0, went behind the background's own layers: the flicker and the background showing through)
    Object.assign(stage.style, { position: 'absolute', left: `${r.left - hr.left}px`, top: `${pageTop - ft}px`, width: `${W}px`, height: `${H}px`, ...(onPhone() ? {} : { perspective: `${Math.round(Math.max(W, H) * 1.6)}px` }) });
    frame.appendChild(stage);
    const anims: Animation[] = [];
    for (const pt of parts) {
      const win = document.createElement('div');
      // (it. 783: each part on a layer of its own from the start to the end — none is drawn anew as it moves or stops)
      Object.assign(win.style, { position: 'absolute', left: `${pt.x}px`, top: `${pt.y}px`, width: `${pt.diag ? L : pt.w}px`, height: `${pt.diag ? L : pt.h}px`, overflow: 'hidden', willChange: 'translate, opacity', backfaceVisibility: 'hidden' });
      const copy = p.cloneNode(true) as HTMLElement;
      copy.removeAttribute('id');
      copy.removeAttribute('role');
      dress(copy, open);
      Object.assign(copy.style, { position: 'absolute', left: `${-pt.x}px`, top: `${-pt.y}px`, width: `${W}px`, height: `${H}px`, margin: '0', opacity: '1', animation: 'none', visibility: 'visible' });
      if (pt.diag) {
        // the window: turned by a about the panel's top-left corner, lying above the diagonal ('up') or below it ('down');
        // the copy: the window's turn undone, so it sits exactly on the panel (1 px of overlap along the cut)
        const lift = pt.diag === 'up' ? -L : 0;
        win.style.transformOrigin = '0 0';
        win.style.transform = `rotate(${deg.toFixed(4)}deg) translateY(${lift}px)`;
        copy.style.left = '0';
        copy.style.top = '0';
        copy.style.transformOrigin = '0 0';
        copy.style.transform = `translateY(${-lift}px) rotate(${(-deg).toFixed(4)}deg)`;
      }
      win.appendChild(copy);
      // (it. 953, Julian — mock-home-biscuit.html) each part a biscuit's slab: it holds the window and a thick edge standing
      // out toward you along the cut; the slab turns on the cut (its hinge) and moves — the window itself only fades in
      const slab = document.createElement('div');
      // (it. 953 fix, Julian: the flicker and the background were back on phones) a phone: the slab flat (no preserve-3d — no
      // sorting in depth each frame), its edge a flat strip that shrinks as it lies down; a computer: the real 3D edge.
      // Every layer its own from the start to the end, never drawn anew (as in it. 783)
      const flat3d = onPhone();
      Object.assign(slab.style, { position: 'absolute', left: '0', top: '0', width: `${W}px`, height: `${H}px`, transformStyle: flat3d ? 'flat' : 'preserve-3d', willChange: 'transform', backfaceVisibility: 'hidden', pointerEvents: 'none' });
      // the cut: a line from (x0, y0) at angle ang, len long; its middle is the hinge
      const cut = pt.diag ? { x0: 0, y0: 0, ang: deg, len: Math.hypot(W, H) }
        : open === 1 ? { x0: 0, y0: hh, ang: 0, len: W }
        : { x0: hw, y0: 0, ang: 90, len: H };
      const ux = Math.cos((cut.ang * Math.PI) / 180), uy = Math.sin((cut.ang * Math.PI) / 180);
      const hx = cut.x0 + (ux * cut.len) / 2, hy = cut.y0 + (uy * cut.len) / 2;
      slab.style.transformOrigin = `${hx.toFixed(1)}px ${hy.toFixed(1)}px`;
      // the part's middle, from the hinge: its far side tips away from you (the turn's sign from u × c)
      const cx = (pt.diag ? (pt.diag === 'up' ? W * 0.66 : W * 0.33) : pt.x + pt.w / 2) - hx, cy = (pt.diag ? (pt.diag === 'up' ? H * 0.33 : H * 0.66) : pt.y + pt.h / 2) - hy;
      // (it. 953, Julian: more 3D — 74° on a computer; a phone stays at 62°, the setting he saw without flicker)
      const tilt = -Math.sign(ux * cy - uy * cx || 1) * (onPhone() ? 62 : 74);
      const edge = document.createElement('div');
      const T = Math.round(Math.max(10, Math.min(18, Math.min(W, H) * 0.035)) * (onPhone() ? 1 : 1.2));
      // (a phone: the strip lies in the page, on the far side of the cut from its part, and only its height changes)
      const side = Math.sign(-uy * cx + ux * cy) || 1;
      Object.assign(edge.style, { position: 'absolute', left: `${cut.x0}px`, top: `${cut.y0}px`, width: `${cut.len.toFixed(1)}px`, height: `${T}px`, transformOrigin: '0 0',
        transform: flat3d ? `rotate(${cut.ang.toFixed(4)}deg)${side > 0 ? ' translateY(-100%)' : ''}` : `rotate(${cut.ang.toFixed(4)}deg) rotateX(90deg)`,
        background: 'linear-gradient(180deg, #4a8aa0, #22414e)', border: '1px solid #67a8bd', boxSizing: 'border-box', willChange: 'transform, opacity', backfaceVisibility: 'hidden' });
      Object.assign(pt, { side, flat3d, T });
      slab.appendChild(win);
      slab.appendChild(edge);
      stage.appendChild(slab);
      (pt as Part & { slab?: HTMLElement; edge?: HTMLElement; tilt?: number; u?: [number, number] }).slab = slab;
      Object.assign(pt, { edge, tilt, u: [ux, uy] });
      // (the distance as a share of the whole panel, whatever the part's size)
      // (it. 842, Julian: on a phone Explore's halves didn't come at 45°) its two straight halves: as far across as down —
      // the same share of the panel's longer side for both, so the path is a true 45° diagonal whatever the panel's shape
      const d45 = open === 2 && !pt.diag ? (Math.abs(pt.from[0]) / 100) * Math.max(W, H) : 0;
      const fx = `${(d45 ? Math.sign(pt.from[0]) * d45 : (pt.from[0] / 100) * W).toFixed(1)}px`, fy = `${(d45 ? Math.sign(pt.from[1]) * d45 : (pt.from[1] / 100) * H).toFixed(1)}px`;
      // (it. 875, Julian: the old animation back — fully there from 45% of the way, as before it. 871)
      // (it. 953, Julian) one smooth move each, no stop: the slide over the whole time (the second part on an arc: its
      // sideways share eases out sooner); the tilt ends at 80% — flat before they touch, no glitch; the thick edge fades
      // as the part lies flat. All sampled on a plain timeline (linear), so the curves are exactly these
      const q = pt as Part & { slab: HTMLElement; edge: HTMLElement; tilt: number; u: [number, number]; side: number; flat3d: boolean };
      const second = parts.indexOf(pt) === 1;
      const ease = (x: number) => 1 - Math.pow(1 - x, 3), easeArc = (x: number) => 1 - Math.pow(1 - x, 4.5), io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const fxN = parseFloat(fx), fyN = parseFloat(fy);
      // (the arc: across the slide, the share of the move that is NOT the main direction eases out sooner)
      const mainX = Math.abs(fxN) >= Math.abs(fyN);
      const frames: Keyframe[] = [], edgeFrames: Keyframe[] = [], K = 30, dur = dur0 + SLOW / 2;
      const rot = q.edge.style.transform.split(' ')[0];
      for (let k = 0; k <= K; k++) {
        const at = k / K, x = k === K ? 1 : Math.min(1, eased(at * dur) / dur0), m = io(x), arc = second || (open === 2 && upright) ? easeArc(x) : m; // (it. 979, Julian) Explore upright: both on arcs, turning toward each other like a carousel
        let tl = q.tilt * (1 - ease(Math.min(1, x / 0.8)));
        const dx = fxN * (1 - (mainX ? m : arc)), dy = fyN * (1 - (mainX ? arc : m));
        // (it. 975–976, Julian: the flash shows only on a phone held UPRIGHT, only for Learn and Explore — halves from the
        // sides —, never for Explain nor sideways) upright, the panel is nearly as wide as the screen and the halves started
        // past the screen's side. Pinning them at the edge (975) made them stop and Explore's wobble; now the path and the
        // timing are untouched — a half only stays tilted a little longer (squeezed toward its cut) while it still has
        // ground to cover, just enough that its outer edge never leaves the screen. Sideways / tablet / desktop: as before
        if (upright && !pt.diag && open !== 1) {
          const left = pt.x < hw, room = left ? r.left - 2 : scrW - 2 - r.left - W, side = left ? hw : W - hw;
          const need = Math.abs(dx) - room;
          if (need > 0) tl = Math.sign(q.tilt) * Math.max(Math.abs(tl), (Math.acos(Math.max(-1, 1 - need / side)) * 180) / Math.PI);
        }
        // (it. 953 fix) flat from 80% on: a plain 2D move, and nothing at all at the end — the same picture as the real
        // panel when they swap, no resampling flash
        // (a phone: the tilt drawn in 2D only — the half squeezed toward its cut by cos(tilt), across the cut — a plain 2D
        // matrix, nothing in depth: what a phone showed without flicker before the 3D)
        const cutA = (Math.atan2(q.u[1], q.u[0]) * 180) / Math.PI;
        const tilt2d = `rotate(${cutA.toFixed(3)}deg) scaleY(${Math.cos((tl * Math.PI) / 180).toFixed(4)}) rotate(${(-cutA).toFixed(3)}deg)`;
        frames.push({ offset: at, transform: k === K ? 'none' : x >= 0.8 ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` : q.flat3d ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) ${tilt2d}` : `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate3d(${q.u[0].toFixed(4)}, ${q.u[1].toFixed(4)}, 0, ${tl.toFixed(2)}deg)` });
        if (q.flat3d) edgeFrames.push({ offset: at, transform: `${rot} scaleY(${Math.abs(Math.sin((tl * Math.PI) / 180)).toFixed(3)})${q.side > 0 ? ' translateY(-100%)' : ''}`, opacity: x >= 0.8 ? 0 : 1 });
        else edgeFrames.push({ offset: at, opacity: x < 0.5 ? 1 : Math.max(0, 1 - (x - 0.5) / 0.3) });
      }
      anims.push(q.slab.animate(frames, { duration: dur, easing: 'linear', fill: 'backwards' }));
      // (no fade on the window: a see-through layer inside the moving one made a phone redraw it every frame — they come
      // from off their place, tilted, as in the mock)
      anims.push(q.edge.animate(edgeFrames, { duration: dur, easing: 'linear', fill: 'both' }));
    }
    host.appendChild(frame);
    // (it. 979, Julian: on a phone the halves popped up at their start) the whole group fades in over 300 ms, once, on its
    // own layer — not each half (a see-through half made a phone redraw it every frame)
    // (it. 1121) everywhere now, over SOFT ms
    frame.style.willChange = 'opacity';
    const seen = frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SOFT, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' });
    // (it. 852, kept: the real panel a layer of its own from the start — will-change, never taken away — see-through
    // while the halves come)
    p.style.willChange = 'opacity';
    // (it. 1120, Julian: "the one behind stays too long: the 3D of those coming is lost") the window on show goes first, softly but at once
    // (AWAY ms, only see-through: nothing is drawn again), and the halves come in as they always did, against the page; unseen, it takes
    // the new words, drawn by the time the halves meet
    const hold = p.animate(swap ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0 }], { duration: swap ? AWAY : dur0, easing: 'ease-out', fill: 'both' });
    const turn = () => { p.querySelector('[data-gp-scroll]')?.scrollTo(0, 0); setFace(open); };
    if (swap) void hold.finished.then(turn, () => {});
    hurry.current = () => { for (const a of [...anims, seen]) a.updatePlaybackRate(2.2); };
    const settle = () => {
      busy.current = false;
      hurry.current = null;
      const n = next.current;
      next.current = null;
      if (n === 'close') hideRef.current(); else if (n !== null && n !== open) swapRef.current(n); else return false;
      return true;
    };
    let done = false;
    let gone = 0;
    const remove = () => { window.clearTimeout(gone); frame.remove(); };
    const end = (now = false) => {
      if (now) { stop(); remove(); hold.cancel(); }
      if (done) return;
      done = true;
      if (now) return;
      // (when they meet: 25 ms, the real panel made whole under them, then the halves go — 75 ms, it. 858–862; it. 1120: 260 — a phone may
      // draw its last piece that late, and it has to be under them. The same picture: nothing is seen)
      gone = window.setTimeout(() => {
        hold.cancel();
        gone = window.setTimeout(() => { stop(); remove(); if (!settle()) revealStart(p); }, 260);
      }, 25);
    };
    for (const a of anims) a.effect?.updateTiming({ fill: 'both' });
    // (it. 784) the panel's size changes meanwhile (a phone turned, the browser's bars): the halves no longer fit it — they go
    // at once and the panel shows as it is now
    const ro = new ResizeObserver(() => { const q = p.getBoundingClientRect(); if (Math.abs(q.width - W) > 1 || Math.abs(q.height - H) > 1) { anims.forEach(a => a.cancel()); if (done) return; end(true); if (swap) turn(); settle(); } });
    ro.observe(p);
    // (it. 788: the page settling meanwhile — now nothing to follow: the halves are in the page, with the panel)
    const stop = () => { ro.disconnect(); };
    void Promise.all(anims.map(a => a.finished)).then(() => end(), () => end(true));
    return () => end(true);
  // (`face` as it is when the halves are made)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, go]);
  const panelRef = useRef<HTMLDivElement>(null);
  // (it. 599, Julian: closing was too abrupt) closing plays its own animation (gradeClose0/1/2 in site.css): back toward
  // the grade it came from, a little smaller, fading and blurring; the panel goes only when it has finished
  const [closing, setClosing] = useState(false);
  const closeMs = () => quick(onPhone() ? 700 : 550); // (it. 603: −100 ms on a phone / tablet, as all below)
  const closeId = useRef(0); // (a grade opened while one closes: that closing doesn't finish)
  const show = (i: number) => {
    setAim(i);
    if (busy.current) { next.current = i; hurry.current?.(); return; }
    if (open !== null && shown && !closingRef.current) { if (open !== i) swapTo(i); return; }
    open1(i);
  };
  // the window on show turns into another's
  const swapTo = (i: number) => {
    busy.current = true;
    setGo(false);
    setOpen(i);
  };
  const swapRef = useRef(swapTo);
  swapRef.current = swapTo;
  const open1 = (i: number) => {
    clearTimeout(timer.current);
    closeId.current++;
    closingRef.current = false;
    busy.current = true;
    next.current = null;
    setClosing(false);
    setGo(false);
    setShown(false);
    setGen(n => n + 1);
    setFace(i);
    setOpen(i);
  };
  useEffect(() => {
    if (open === null || go) return;
    let live = true;
    (async () => {
      const el = panelRef.current;
      if (el && onPhone()) {
        const r = el.getBoundingClientRect(), room = window.innerHeight;
        const dy = r.bottom + 16 > room ? Math.min(r.bottom + 16 - room, r.top - 12) : r.top < 0 ? r.top - 12 : 0;
        // (it. 785, Julian: on a phone held upright the page jerked up and down before the panel came) the page glides by our
        // own steps (ease-in-out, as when the panel closes), not the browser's smooth scroll — which, while the address bar
        // slid away under it, overshot and came back
        if (Math.abs(dy) > 2) await glideScroll(window.scrollY + dy, quick(750));
      }
      if (!live) return;
      setGo(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    })();
    return () => { live = false; };
  }, [open, go]);
  const closingRef = useRef(false);
  closingRef.current = closing;
  const hide = () => {
    if (closingRef.current) return;
    if (busy.current) { setAim(null); next.current = 'close'; hurry.current?.(); return; }
    closingRef.current = true;
    setAim(null);
    clearTimeout(timer.current);
    setClosing(true);
    const id = ++closeId.current;
    timer.current = setTimeout(() => { void glideBack(id).then(() => { if (id !== closeId.current) return; setOpen(null); setShown(false); setClosing(false); }); }, closeMs());
  };
  // (it. 600, Julian: on a phone / tablet the page then jumped) the panel below the card makes the page longer; when it
  // goes, the page is shorter and the browser would snap the scroll up at once. So, once it has faded, the page first
  // glides (slowly, eased) to where it will have to be — the panel's room still there, empty — and only then it goes
  function glideBack(id: number): Promise<void> {
    const el = panelRef.current;
    if (!el) return Promise.resolve();
    const lost = el.offsetHeight + (parseFloat(getComputedStyle(el).marginTop) || 0);
    const y0 = window.scrollY, to = Math.max(0, document.documentElement.scrollHeight - lost - window.innerHeight);
    if (to >= y0 - 1) return Promise.resolve();
    const ms = quick(onPhone() ? 900 : 750), t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    return new Promise(done => {
      const step = (now: number) => {
        if (id !== closeId.current) { done(); return; } // (a grade opened meanwhile: it stops here)
        const t = Math.min(1, (now - t0) / ms);
        window.scrollTo({ top: y0 + (to - y0) * ease(t), behavior: 'instant' });
        if (t < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }
  const hideRef = useRef(hide);
  hideRef.current = hide;
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (open === null) return;
    // (it. 1086, Julian: "a click outside the window closes it, always") outside = anything but the window itself and the three words
    // (they open / close it themselves). It was the whole row round them, wider than the window: a click at its right did nothing.
    // The page's own scroll bar is not a click outside
    const out = (e: PointerEvent) => {
      const t = e.target as Element;
      if (panelRef.current?.contains(t) || (box.current?.contains(t) && t.closest('button'))) return;
      if (t === document.documentElement && e.clientX >= t.clientWidth) return;
      hideRef.current();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') hideRef.current(); };
    document.addEventListener('pointerdown', out, true);
    window.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', out, true); window.removeEventListener('keydown', key); };
  }, [open]);

  const [leaving, setLeaving] = useState(false);
  const start = (e: MouseEvent<HTMLButtonElement>) => {
    if (signedIn()) { hide(); router.push('/roadmap'); return; }
    // not signed in yet: elsewhere, to the sign in page
    const field = document.querySelector<HTMLInputElement>('.site-card input');
    if (pathname !== '/' || !field) { hide(); router.push('/'); return; }
    // (it. 546, Julian) on the sign in page: the panel fades away (a little smaller, blurred), and a hand shows the way
    // to the first field — "You have to log in first" — then the caret stays there
    guide(e.currentTarget.getBoundingClientRect(), field);
  };
  // (it. 598, Julian: "n-are sens") the panel's red ✕ only closes it — always; the hand that shows the way to the sign in
  // card comes only after Start Grade N (it. 561 had it after the ✕ too)
  const closeX = () => { if (!leaving) hide(); };
  function guide(from: DOMRect, field: HTMLInputElement) {
    // (it. 550, Julian) a phone: the panel fades away slowly and all the way first; only then the page glides up to the
    // card and the hand comes (from where the panel was)
    const phone = onPhone(), fade = quick(phone ? 900 : 650);
    setLeaving(true);
    setAim(null);
    clearTimeout(timer.current);
    const gone = () => { busy.current = false; next.current = null; setOpen(null); setShown(false); setLeaving(false); };
    if (phone) {
      // (it. 551) the faded panel keeps its room until the page has glided up: taken away at once, the page got shorter
      // and the browser jumped up in one go
      window.setTimeout(() => { void guideToField(from, field, 'You have to log in first', true, gone); }, fade);
    } else {
      timer.current = setTimeout(gone, fade);
      void guideToField(from, field, 'You have to log in first');
    }
  }

  // (it. 774, Julian: on a phone the chip flickered — lit while pressed, dark again when the finger left (touch: the
  // pointer leaves at once), lit again only once the panel showed, ~0.7 s later, after the page had glided down) the
  // chosen grade's chip stays lit from the tap on
  const g = open === null ? null : TABS[face];
  return (
    <div ref={box} data-site-keep className="site-from-right mt-5 max-md:order-4 max-md:mt-8 max-md:portrait:mt-4">
      {/* (it. 570, Julian) a little wider (23rem, was 20), thicker walls (2.6, was 1.5) and seams (4, was 2.6, more
          diffused into the next colour), the words 55% bigger (1.24rem, was 0.8) */}
      {/* (it. 1120, Julian: "the shade the pressed one gets is part of that flash" — it was) a small layer of its own, as big as the three
          pieces. They were drawn on one with the window (its height changing with it): a press, its shade and its move broke that big one into
          ten and made it whole again 0.3 s later, all drawn anew just as the halves came in */}
      <div className="relative w-full max-w-[21.55rem] phone:max-w-[26rem] aspect-[329.6/40] [will-change:transform]">
        <svg viewBox={VB} className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
          <TabMetalDefs metals={TABS.map(t => t.metal)} />
          {TABS.map((t, i) => <TabMetal key={t.title} i={i} metal={t.metal} held={aim === i} any={aim !== null} over={hover === i} down={down === i} className={GAP[i]} />)}
        </svg>
        {TABS.map((gr, i) => (
          <button key={gr.title} type="button" aria-expanded={open === i} onClick={() => (open !== null && aim === i && shown && !closing ? hide() : show(i))}
            onPointerEnter={() => setHover(i)} onPointerLeave={() => { setHover(h => (h === i ? null : h)); setDown(null); }}
            onPointerDown={() => { setHover(i); setDown(i); }} onPointerUp={() => setDown(null)}
            className="absolute inset-y-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ left: CUTS[i], width: `calc(${CUTS[i + 1]} - ${CUTS[i]})`, outlineColor: gr.color }}>
            <span className="sr-only">{gr.title}</span>
          </button>
        ))}
        {TABS.map((gr, i) => (
          <span key={gr.title} aria-hidden="true" className={`${GAP_NAME[i]} site-grade-name site-tab-move pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[1.24rem] font-bold`}
            style={{ left: LABEL_X[i], transform: `translateY(${tabRise(hover === i, down === i, aim === i, aim !== null)}px)` }}>{gr.title}</span>
        ))}
      </div>
      {g && (
        // (it. 527, Julian) the panel comes in from its top-left corner, down the diagonal; the three grades' texts are
        // stacked in one grid cell, so it keeps one size whichever grade is open
        // (it. 528, Julian: keyed by the grade; it. 1119: by `gen` — the same window turns from one into another)
        <div key={gen} ref={panelRef} role="region" aria-label={g.title} className={`site-gpanel ${go ? `site-gpanel-${open}` : ''} relative mt-3 w-full max-w-[26rem] rounded-2xl flex flex-col phone:max-h-[60svh] text-[0.85rem] text-zinc-300`}
          style={leaving ? { animation: `gradeOut ${quick(onPhone() ? 900 : 650)}ms cubic-bezier(0.5, 0, 0.25, 1) forwards`, willChange: 'transform, opacity' } : closing ? { animation: `gradeClose${open} ${closeMs()}ms cubic-bezier(0.45, 0, 0.55, 1) forwards`, pointerEvents: 'none', willChange: 'transform, opacity' } : { opacity: shown ? 1 : 0, animationDuration: `${quick(1600)}ms` }}>
          {/* (it. 595, Julian) set into the panel's corner, as on Log out's window — a little smaller, the X a little bigger */}
          <CloseX corner className="mx-corner-grade" onClick={closeX} />
          {/* (it. 601, Julian) the title and the ✕ stay put (on every screen): only what is under the title scrolls, inside
              the panel (a phone: at most 60svh — it. 784: was 60dvh, which changed while the address bar slid away as the page
              glided down, and the panel grew / shrank under its entrance); the ✕ is on the panel itself, not in what scrolls */}
          <div data-gp-title className="shrink-0 px-4 pt-4 pr-12 text-[1.05rem] font-bold" style={{ color: g.color }}>{g.title}</div>
          <div data-gp-scroll className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pr-9 pt-1 [mask-image:linear-gradient(to_bottom,transparent,#000_0.45rem)]">
          <div className="grid">
            {TABS.map((gr, i) => (
              <div key={gr.title} data-gp-face={i} aria-hidden={i !== face || undefined} className={`[grid-area:1/1] flex flex-col ${i === face ? '' : 'invisible'}`}>
                <dl>
                  {gr.rows.map(([k, v]) => (
                    <div key={k}><dt className="mt-2 text-[0.75rem] text-[#7d8a96]">{k}</dt><dd>{v}</dd></div>
                  ))}
                  <dt className="mt-2 text-[0.75rem] text-[#7d8a96]">{gr.tagsLabel}</dt>
                  <dd className="flex flex-wrap gap-1.5 mt-0.5">
                    {Object.entries(gr.tags).map(([o, c]) => <span key={o} className="rounded-md px-2 py-0.5 text-[0.75rem]" style={{ color: c, border: `1px solid color-mix(in srgb, ${c} 45%, transparent)` }}>{o}</span>)}
                  </dd>
                  <dt className="mt-2 text-[0.75rem] text-[#7d8a96]">{gr.exampleLabel}</dt>
                  <dd className="font-mono">{gr.example}</dd>
                </dl>
                {/* (it. 596, Julian) Start Grade N the same distance from the bottom in all three: pushed down (mt-auto), at least 0.75rem under the text */}
                <span aria-hidden="true" className="h-6 shrink-0" /> {/* (it. 709, Julian) more room above the button: 1.5rem, was 0.75 */}
                <button type="button" tabIndex={i === face ? undefined : -1} onClick={start} className="mxk site-start mt-auto self-start" style={{ '--g': gr.color, '--gd': gr.dark } as CSSProperties}><PlayCut />{gr.start}</button>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
