"use client";

// (refactor step E7, moved from GradeChips.tsx as it was) Learn · Explain · Explore: the words of the three windows, their colours, the times of the change (⚠ Repere R14, R1 first), the copy that turns
import { easeCubic as ease } from '../math/num';

// the operations' colours: as in components/operations/registry.tsx (not imported: the start site stays small)
const OP = { Addition: '#00cccc', Subtraction: '#ff0066', Multiplication: '#009900', Division: '#5feded', Fractions: '#ff3300', Probabilities: '#efef8f', 'Slope & Lines': '#a78bfa' } as const;
// (it. 709, Julian) the three chips were Grade 1 · Grade 2 · Grade 3 (from before the Roadmap); now the page's own three
// words, LEARN · EXPLAIN · EXPLORE: what each part of the app does. The look, the panel and its ways of closing unchanged
const ALL_OPS = Object.keys(OP);
const SCHOOL = { 'Elementary · 1–5': '#ef964e', 'Middle · 6–8': '#f43f5e', 'High · 9–12': '#38bdf8' } as Record<string, string>;
// (it. 1088, Julian) `metal`: the chip (his #57afdb, #339966 and #cc2900, a little nickel in them, darker; the red
// half as vivid, or it looks painted beside the other two); `color`: the same, light enough for
// words on the dark window; `dark`: Start's key
export const TABS: { color: string; dark: string; metal: string; title: string; rows: [string, string][]; tagsLabel: string; tags: Record<string, string>; exampleLabel: string; example: string; start: string }[] = [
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

// (it. 981, Julian) once a grade's panel has come in and settled: 300 ms, then the page — and the panel's own scrolling
// part — glide down slowly until its Start button shows whole (a child doesn't know to scroll to it), and the button
// pulses once. Nothing moves if it already shows; a touch, a wheel, a key or a click meanwhile hands the page back at once
export function revealStart(panel: HTMLElement): void {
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
export const SLOW = 500, SOFT = 350;
/** the usual animation's time (ms) after `t` ms, with the slow start */
export const eased = (t: number) => { const u = Math.min(1, t / SLOW); return SLOW * (u ** 3 - u ** 4 / 2) + Math.max(0, t - SLOW); };
export const AWAY = 125; // (ms, Julian) how fast the window on show goes when another word is pressed
export function dress(copy: HTMLElement, i: number): void {
  const t = copy.querySelector<HTMLElement>('[data-gp-title]');
  if (t) { t.textContent = TABS[i].title; t.style.color = TABS[i].color; }
  // (a picture of it, nothing to scroll: a part that scrolls, with its fading edge, is a layer of its own, as big as the copy — on a
  // phone each half then took twice the memory (R14))
  const sc = copy.querySelector<HTMLElement>('[data-gp-scroll]');
  if (sc) { sc.style.overflow = 'clip'; sc.style.maskImage = 'none'; sc.style.webkitMaskImage = 'none'; }
  copy.querySelectorAll<HTMLElement>('[data-gp-face]').forEach(f => f.classList.toggle('invisible', f.dataset.gpFace !== String(i)));
}
