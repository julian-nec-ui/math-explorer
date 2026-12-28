"use client";

// (it. 997, Julian: "o mână mică, elegantă, cu o baghetă, care arată pe text ca un profesor") the teacher's hand: while a
// board explains, a small fist holding a black etched wand points at what is being said, word by word — on the formula
// lines and on the shape. The board opts in with data-say-wand on its root and data-wand-zone on the parts to read
// ("lines": one child per line; "figure": the labels on the shape). Nothing in the board is changed: the word's place is
// read from the page, and the light under it is drawn on top

import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { calcWindow, linesPlace, linesRoof, stuckArea, stuckBottom, wandAt, ownArea } from './stickFig';
import { pauseState } from '../math/timing';
import { useVoiceHeld, useVoiceProg } from './voice';
import { barsTop } from './balloonPlace';
import { findWord, readBoard, termBox, termOf, type Token, type Tone } from './wandWords';
import { READ_MS } from './wordCues';

// the tip's colour says what the teacher is doing (always the same meaning)
const TONE: Record<Tone, { tip: string; glow: string }> = {
  explain: { tip: '#e2e8f0', glow: 'rgba(226,232,240,0.75)' },
  shape: { tip: '#c4b5fd', glow: 'rgba(167,139,250,0.85)' },
  check: { tip: '#5eead4', glow: 'rgba(45,212,191,0.85)' },
  result: { tip: '#fcd34d', glow: 'rgba(251,191,36,0.9)' },
};
interface Spot { x: number; y: number; l: number; t: number; w: number; h: number }
const same = (a: Spot | null, b: Spot | null) => a === b || (!!a && !!b && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1);

export function WandPointer({ viewRef, sayKey, sentences, talk, dockRef }: { viewRef: RefObject<HTMLDivElement | null>; sayKey: number; sentences: string[]; talk: boolean; dockRef: RefObject<HTMLDivElement | null> }): ReactElement | null {
  const pg = useVoiceProg();
  const held = useVoiceHeld();
  // (the voice off: the hand reads at a child's pace by itself)
  const [quiet, setQuiet] = useState({ key: -1, i: 0 });
  const words = sentences.map(s => s.split(/\s+/).filter(Boolean));
  const total = words.reduce((n, s) => n + s.length, 0);
  useEffect(() => {
    if (talk) return;
    setQuiet({ key: sayKey, i: 0 });
    const id = window.setInterval(() => { if (!pauseState.paused) setQuiet(q => ({ key: sayKey, i: q.key === sayKey ? q.i + 1 : 0 })); }, READ_MS);
    return () => window.clearInterval(id);
  }, [sayKey, talk]);
  // the word being said, counted from the step's first
  let at = -1;
  if (talk) {
    if (pg && pg.key === sayKey) {
      const before = words.slice(0, pg.s).reduce((n, s) => n + s.length, 0);
      at = before + (pg.w === Infinity ? (words[pg.s]?.length ?? 1) - 1 : pg.w);
    }
  } else if (quiet.key === sayKey) at = quiet.i;
  at = Math.min(at, total - 1);

  const [spot, setSpot] = useState<Spot | null>(null);
  const [tone, setTone] = useState<Tone>('explain');
  const token = useRef<Token | null>(null);
  const done = useRef({ key: -1, at: -1 });
  const flat = words.flat();
  const flatRef = useRef(flat);
  flatRef.current = flat;

  // each new word: is it written somewhere on the board? then the wand goes there (otherwise it stays)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    // (looked at again every 0.3 s: a label or a line named a moment before it is drawn is found when it comes)
    const look = () => {
      const board = readBoard(view);
      // (it. 1027) a line that has gone behind the figure that stays is not pointed at: the same word further down, or on the figure
      const roof = linesRoof(), onView = (t: Token) => t.line < 0 || (t.node.parentElement?.getBoundingClientRect().bottom ?? Infinity) > roof;
      if (done.current.key !== sayKey) done.current = { key: sayKey, at: -1 };
      // (a new step, and the word it was on has gone — the board made again, or its line not drawn yet)
      const t = token.current;
      const all = [...board.lines.flat(), ...board.figure];
      if (t && !all.some(x => x.node === t.node && x.from === t.from)) token.current = all.find(x => x.from === t.from && x.node.textContent === t.node.textContent) ?? null;
      // ("Done! …": the answer itself, in gold, while it is said once more)
      const all2 = board.lines.flat().filter(x => x.result), answer = /^done/i.test(flatRef.current[0] ?? '') ? all2.find(x => x.node.parentElement?.closest('[data-wand-answer]')) ?? all2[0] : undefined;
      if (answer) { token.current = answer; setTone('result'); return; }
      for (let i = done.current.at + 1; i <= at; i++) {
        const hit = findWord(board, flatRef.current, i, token.current, onView);
        if (hit) { token.current = hit.token; done.current.at = i; setTone(hit.tone); }
      }
      // (nothing named yet: the start of the line being written — once named, the hand waits where it is)
      if (done.current.at < 0) token.current ??= board.lines.at(-1)?.[0] ?? board.figure[0] ?? null;
    };
    look();
    const id = window.setInterval(look, 300);
    return () => window.clearInterval(id);
  }, [at, sayKey, viewRef]);

  // where that word is now, and the way there (it. 998, Julian: "the hand must not tremble; the whole motion smooth, and
  // a smooth stop"): read and moved at every frame by one critically damped spring — a new word only changes where it is
  // heading, the speed it has is kept (never begun again), it eases in and never overshoots. The board scrolling carries
  // the hand with it, at once
  const pos = useRef<{ a: number[]; v: number[]; s: number[] } | null>(null);
  const goal = useRef<Spot | null>(null);
  const handEl = useRef<HTMLDivElement>(null);
  const lightEl = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0, last = performance.now(), zone: Element | null = null, zx = 0, zy = 0;
    let term: { t: Token | null; e: ReturnType<typeof termOf> } = { t: null, e: [] };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = token.current;
      if (t && t.node.isConnected) {
        try {
          wandAt.el = t.node.parentElement;
          if (term.t !== t) term = { t, e: termOf(t) }; // (it. 1013: the whole term, not the one sign)
          let r = termBox(term.e);
          if (!r.width || !r.height) r = t.node.parentElement!.getBoundingClientRect();
          const next: Spot = { x: r.left + r.width / 2, y: r.bottom - 1, l: r.left, t: r.top, w: r.width, h: r.height };
          if (r.width && !same(goal.current, next)) { goal.current = next; setSpot(next); }
        } catch { /* (the line written again this moment: the next frame finds it) */ }
        const z = t.node.parentElement?.closest('[data-wand-zone]') ?? null;
        if (z) {
          const zr = z.getBoundingClientRect();
          if (z === zone && pos.current) { for (const v of [pos.current.a, pos.current.v]) { v[0] += zr.left - zx; v[2] += zr.left - zx; v[1] += zr.top - zy; v[3] += zr.top - zy; } }
          zone = z; zx = zr.left; zy = zr.top;
        }
      }
      let g = goal.current;
      if (!g) return;
      // (it. 1023: the page scrolled by hand, its word behind the figure that stays — it. 1034, Julian: "the wand always to be
      // seen": the hand goes to the figure that stays, and only the light is put out)
      const roof = zone?.getAttribute('data-wand-zone') === 'lines' ? linesRoof() : 0;
      const win = roof ? calcWindow()?.getBoundingClientRect() : undefined;
      const seen = !roof || (g.t + g.h > roof && !(win && g.t > win.bottom - 4)) ? '' : 'hidden'; // (where it goes, not where it is: it may come from the figure)
      if (seen) {
        const f = document.querySelector('[data-stick-fig] [data-wand-zone="figure"] svg, [data-stick-fig] svg, [data-wand-zone="figure"] svg')?.getBoundingClientRect();
        if (f && f.width && f.bottom > 0) g = { x: f.left + f.width * 0.62, y: f.top + f.height * 0.7, l: g.l, t: g.t, w: g.w, h: g.h };
      }
      // (hand x, y — light left, top, width, height)
      const to = [g.x, g.y, g.l - 4, g.t - 2, g.w + 8, g.h + 4];
      const p = (pos.current ??= { a: [...to], v: [...to], s: to.map(() => 0) });
      const om = 11, e = Math.exp(-om * dt), lead = 1 - Math.exp(-14 * dt);
      to.forEach((end, i) => {
        if (still) { p.v[i] = end; return; }
        // (where it heads slides there too: so it sets off softly, not with a kick)
        const aim = (p.a[i] += (end - p.a[i]) * lead);
        const d = p.v[i] - aim, j = p.s[i] + om * d;
        p.v[i] = aim + (d + j * dt) * e;
        p.s[i] = (p.s[i] - om * j * dt) * e;
      });
      const hand = handEl.current, light = lightEl.current;
      if (hand && hand.style.visibility) hand.style.visibility = '';
      if (light && light.style.visibility !== seen) light.style.visibility = seen;
      if (hand) hand.style.transform = `translate3d(${p.v[0]}px, ${p.v[1]}px, 0)`;
      if (light) { light.style.transform = `translate3d(${p.v[2]}px, ${p.v[3]}px, 0)`; light.style.width = `${p.v[4]}px`; light.style.height = `${p.v[5]}px`; }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // the word off the screen, under the bars or under the voice box: the page scrolls to show it
  const lastScroll = useRef(0);
  const padded = useRef(new Set<HTMLElement>());
  // (the room made under the lines goes when the explanation does)
  useEffect(() => { const set = padded.current; return () => { set.forEach(z => { z.style.paddingBottom = ''; }); set.clear(); }; }, []);
  // (it. 1034: a look that was not let scroll — the page held a moment — is tried again while the word stays under the box)
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      const g = goal.current, d = dockRef.current;
      const r = d && !d.hasAttribute('data-placed') ? d.getBoundingClientRect() : null;
      if (g && r && g.x > r.left - 10 && g.x < r.right + 10 && g.y > r.top - 24 && g.t < r.bottom) setTick(t => t + 1);
    }, 700);
    return () => window.clearInterval(id);
  }, [dockRef]);
  useEffect(() => {
    if (!spot || held || pauseState.paused || performance.now() - lastScroll.current < 900) return;
    // (a triangle in flight has scrolled the page to where it lands: not scrolled back under it — up and down, it looked)
    if (document.querySelector('[data-tri-fly]') || performance.now() < Number(document.body.dataset.pageHeld ?? 0)) return;
    // (it. 1137) a word in the window of the sums: that one moves, never the page ("Done! …": back to the answer)
    const win = token.current?.node.parentElement?.closest('[data-vo-calc]') ? calcWindow() : null;
    if (win) {
      const wr = win.getBoundingClientRect(), need = spot.t < wr.top + 6 ? spot.t - wr.top - wr.height * 0.35 : spot.y > wr.bottom - 6 ? spot.y - wr.bottom + wr.height * 0.35 : 0;
      if (need && /^done/i.test(flatRef.current[0] ?? '')) { lastScroll.current = performance.now(); win.scrollBy({ top: need, behavior: 'smooth' }); }
      return;
    }
    const dock = dockRef.current?.getBoundingClientRect();
    let floor = Math.min(window.innerHeight, barsTop()) - 40;
    // (it. 1009, Julian) a box put somewhere by hand never scrolls the page: it is moved again if it is in the way
    if (dock && !dockRef.current?.hasAttribute('data-placed') && spot.x > dock.left - 10 && spot.x < dock.right + 10 && dock.top > window.innerHeight / 2) floor = Math.min(floor, dock.top - 24);
    // (it. 1023: with a figure that stays at the top the page only goes on down — never back for a word of an old line)
    const area = stuckArea();
    // (it. 1024: but "Done! …" brings back the answer the wand is on, the lines after it under it as far as they go)
    if (/^done/i.test(flatRef.current[0] ?? '') && stuckBottom() && token.current?.node.parentElement?.closest('[data-wand-zone="lines"]')) {
      const now = area ? area.scrollTop : window.scrollY, p = linesPlace(0);
      if (p === null || Math.abs(p - now) < 6) return;
      lastScroll.current = performance.now();
      document.body.dataset.pageHeld = String(performance.now() + 1500);
      (area ?? window).scrollTo({ top: p, behavior: 'smooth' });
      return;
    }
    const by = spot.y > floor ? spot.y - floor + 24 : spot.t < 8 && !stuckBottom() ? spot.t - 60 : 0;
    // (it. 1034: the last line, the answer, under the voice box with nothing more to scroll — room is made under the lines,
    // for as long as this explanation lasts, so it can come up above the box)
    // (a tablet, a computer: the board's own area scrolls, with or without a figure that stays)
    const box = area ?? ownArea();
    if (by > 0) {
      const sc = box ?? document.documentElement, left = sc.scrollHeight - sc.clientHeight - (box ? box.scrollTop : window.scrollY);
      const z = token.current?.node.parentElement?.closest<HTMLElement>('[data-wand-zone="lines"]');
      if (z && by > left + 2) { z.style.paddingBottom = `${(parseFloat(z.style.paddingBottom) || 0) + Math.ceil(by - left) + 8}px`; padded.current.add(z); }
    }
    if (!by || (!box && document.documentElement.scrollHeight <= window.innerHeight + 2)) return;
    lastScroll.current = performance.now();
    (box ?? window).scrollBy({ top: by, behavior: 'smooth' });
  }, [spot, held, dockRef, tick]);

  // (it. 1027) and again for a few seconds: the last line may be written, or the box grow, after that look — it stayed half
  // behind the box. A finger or the wheel ends it: the page is the child's
  const ended = /^done/i.test(flat[0] ?? '') && !held;
  useEffect(() => {
    if (!ended) return;
    let n = 0;
    const end = () => window.clearInterval(id);
    const id = window.setInterval(() => {
      if (++n > 10) { end(); return; }
      if (pauseState.paused || !stuckBottom() || performance.now() - lastScroll.current < 900 || performance.now() < Number(document.body.dataset.pageHeld ?? 0)) return;
      if (dockRef.current?.hasAttribute('data-placed') || !token.current?.node.parentElement?.closest('[data-wand-zone="lines"]')) return;
      const area = stuckArea(), now = area ? area.scrollTop : window.scrollY, p = linesPlace(0);
      if (p === null || Math.abs(p - now) < 6) return;
      lastScroll.current = performance.now();
      (area ?? window).scrollTo({ top: p, behavior: 'smooth' });
    }, 500);
    window.addEventListener('wheel', end, { passive: true });
    window.addEventListener('touchmove', end, { passive: true });
    return () => { end(); window.removeEventListener('wheel', end); window.removeEventListener('touchmove', end); };
  }, [ended, sayKey, dockRef]);

  // (the answer said: the hand draws back — it stood over the lines under the answer —, the light stays on it)
  const [gone, setGone] = useState(-1);
  const mirrored = useRef(false);
  const over = /^done/i.test(sentences[0] ?? '') && at >= total - 1;
  useEffect(() => {
    if (!over) return;
    const id = window.setTimeout(() => setGone(sayKey), 2500);
    return () => window.clearTimeout(id);
  }, [over, sayKey]);
  if (!spot) return null;
  const phone = window.innerWidth < 600 || window.innerHeight < 500;
  const size = phone ? 0.72 : 1;
  // (near the right edge the hand comes from the left — and turns back only well clear of it: no flipping to and fro)
  const edge = spot.x + 165 * size - (window.innerWidth - 4);
  if (edge > 0) mirrored.current = true; else if (edge < -48) mirrored.current = false;
  const mirror = mirrored.current;
  const v = pos.current?.v ?? [spot.x, spot.y, spot.l - 4, spot.t - 2, spot.w + 8, spot.h + 4];
  const { tip, glow } = TONE[tone];
  return createPortal(
    <>
      <div ref={lightEl} aria-hidden="true" data-wand-light className="pointer-events-none fixed left-0 top-0 z-[58] rounded-[5px]"
        style={{ width: v[4], height: v[5], transform: `translate3d(${v[2]}px, ${v[3]}px, 0)`, background: `color-mix(in srgb, ${tip} 16%, transparent)`, boxShadow: `inset 0 -2px 0 ${tip}, 0 0 12px ${glow}`, transition: 'box-shadow .3s, background .3s' }} />
      <div ref={handEl} aria-hidden="true" data-wand className="pointer-events-none fixed left-0 top-0 z-[59]" style={{ transform: `translate3d(${v[0]}px, ${v[1]}px, 0)`, opacity: gone === sayKey ? 0 : 1, transition: 'opacity .8s', willChange: 'transform' }}>
        <svg width="1" height="1" style={{ overflow: 'visible' }}>
          <g style={{ transform: `scale(${mirror ? -1 : 1}, 1) rotate(36deg) scale(${size})`, transition: 'transform .4s ease-in-out' }}>
            <Wand tip={tip} glow={glow} />
          </g>
        </svg>
      </div>
    </>,
    document.body,
  );
}

// the wand along +x, its point at (0, 0); the hand holds its far end (the thumb on top, over the first finger)
function Wand({ tip, glow }: { tip: string; glow: string }): ReactElement {
  const skin = '#eab690', edge = '#8a5638';
  return (
    <g style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.55))' }}>
      <defs>
        <linearGradient id="mxWandBlack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d10" /><stop offset="0.22" stopColor="#4b5563" /><stop offset="0.36" stopColor="#c3ccd8" /><stop offset="0.52" stopColor="#252b33" /><stop offset="1" stopColor="#050608" />
        </linearGradient>
        <linearGradient id="mxWandSilver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#64748b" /><stop offset="0.38" stopColor="#ffffff" /><stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      {/* the shaft: thick at the hand, thinner to the point, a light rim so it is seen on black; straight flutes */}
      <path d="M13 -2.3 L100 -5 Q103 0 100 5 L13 2.3 Z" fill="url(#mxWandBlack)" stroke="#cbd5e1" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M17 -0.2 L90 -0.4 M18 1.4 L90 2.7" fill="none" stroke="#000" strokeWidth="0.8" />
      <path d="M18 -1.4 L90 -2.9 M20 2.1 L88 3.8" fill="none" stroke="rgba(226,232,240,0.55)" strokeWidth="0.5" />
      {/* the silver point, its colour and its white dot */}
      <path d="M0 0 L15 -2.6 L15 2.6 Z" fill="url(#mxWandSilver)" />
      <path d="M0 0 L11 -1.9 L11 1.9 Z" fill={tip} style={{ transition: 'fill .3s' }} />
      <rect x="13.4" y="-3" width="2.6" height="6" rx="0.8" fill="url(#mxWandSilver)" />
      <circle cx="0.6" cy="0" r="4.2" fill={glow} style={{ filter: 'blur(2.5px)', transition: 'fill .3s' }} />
      <circle cx="0.6" cy="0" r="1.5" fill="#fff" />
      {/* the sleeve and the shirt's cuff */}
      <path d="M126 -8 L156 -10 Q161 4 155 18 L124 16 Z" fill="#1e293b" stroke="#475569" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M118 -8.5 L129 -9 Q133 4 128 17 L117 15.5 Q121 4 118 -8.5 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" strokeLinejoin="round" />
      <circle cx="124" cy="10" r="1.3" fill="#94a3b8" />
      {/* the wrist and the palm */}
      <path d="M97 -5 Q106 -10 119 -8 Q122 4 118 15 Q108 17 101 13 Q94 8 97 -5 Z" fill={skin} stroke={edge} strokeWidth="0.9" strokeLinejoin="round" />
      {/* three fingers folded under the wand */}
      <rect x="99" y="8.2" width="11.5" height="6.6" rx="3.3" fill={skin} stroke={edge} strokeWidth="0.9" transform="rotate(18 104 11)" />
      <rect x="93.5" y="5.2" width="12" height="6.8" rx="3.4" fill={skin} stroke={edge} strokeWidth="0.9" transform="rotate(16 99 8)" />
      <rect x="88.5" y="1.8" width="12.5" height="6.8" rx="3.4" fill={skin} stroke={edge} strokeWidth="0.9" transform="rotate(13 94 5)" />
      {/* the first finger round the wand, the thumb over it */}
      <path d="M103 -6 Q92 -8 85.5 -3.5 Q83 -0.6 85.6 0.8 Q91 0.4 96 -0.6 Q102 0 105 -1 Z" fill={skin} stroke={edge} strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M113 -7.6 Q103 -12.5 93 -9 Q88.5 -7 89.4 -4.2 Q91 -2.2 95.5 -3.4 Q103 -5 108 -2.4 Z" fill="#f0c29e" stroke={edge} strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M91 -6.6 Q93.4 -7.8 95.6 -7.2" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  );
}
