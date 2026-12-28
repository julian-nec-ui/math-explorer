"use client";

// (it. 1032, Julian: "a back button under the window, aligned with the board, at a distance that rests the eye") a tablet, a laptop, a
// desktop — never a phone: under the board's card, its left edge on the card's (it. 1037; the right edge before), a raised bevelled key with an arrow: Back, and
// under the word where it goes (the grade). It goes to the Roadmap, to the chapter it came from (askRoadmap: something running
// asks first). Away while explaining. It follows the card as the area scrolls; under the screen's edge it waits there
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { askRoadmap } from './roadmapBack';
import { gradeSuffix, useGrade } from '../roadmap/grades';

const DESK = '(min-width: 48rem) and (min-height: 37.5rem)';
// (it. 1048, Julian: "I don't like the key's own animation — let the page's groups come in from their sides") the key comes with
// its group while the page comes in (the panel's data-entering, PageStyles): under Step delay it slides in from the left with
// it, under a card it fades in with the board; afterwards (an explanation over) it only fades in
const entering = (): string | null => document.querySelector<HTMLElement>('[data-panel]')?.dataset.entering ?? null;
const withGroup = (kind: 'l' | 'f'): string => { const e = entering(); if (e === null) return 'none'; const first = e === 'first'; return kind === 'l' ? `enterFromLeft 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${first ? 0.18 : 0.75}s both` : `enterFade 0.8s cubic-bezier(0.33, 0, 0.2, 1) ${first ? 0.3 : 0.75}s both`; };
// (how far an element is moved sideways by its own and its ancestors' slides: taken away, the key goes where the group ends)
const slid = (el: Element | null): number => { let x = 0; for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.transform && cs.transform !== 'none') x += new DOMMatrixReadOnly(cs.transform).m41; const tr = cs.translate; if (tr && tr !== 'none') x += parseFloat(tr) || 0; } return x; };
export function BoardBack({ view, on }: { view: { current: HTMLElement | null }; on: boolean }): ReactElement | null {
  const grade = useGrade();
  const ref = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ l: number; t: number } | null>(null);
  const [anim, setAnim] = useState('none');
  const wasAt = useRef(false);
  useEffect(() => { if (!!at !== wasAt.current) { wasAt.current = !!at; if (at) setAnim(withGroup('f')); } }, [at]);
  useEffect(() => {
    if (!on) { setAt(null); return; }
    let raf = 0, last = '';
    const look = () => {
      raf = requestAnimationFrame(look);
      const v = view.current, b = ref.current;
      if (!v || !window.matchMedia(DESK).matches) { if (last) { last = ''; setAt(null); } return; }
      // (it. 1044, Julian: "under the board only where there is a framed board; without one, under Step delay" — StepBack)
      const card = v.querySelector<HTMLElement>('[data-vo-board]');
      if (!card) { if (last) { last = ''; setAt(null); } return; }
      const c = card.getBoundingClientRect();
      // (below the card's raised edge and its shadow: 26 px, then the key)
      const a = v.getBoundingClientRect(), h = b?.offsetHeight || 46;
      // (it. 1037, Julian: "on the same line, but to the left") its left edge on the card's
      // (it. 1042, Julian: "3–4 px higher, the same distance kept — also when it comes down with the box of Build it") 26 px (30)
      const t = Math.round(c.bottom + 26), l = Math.round(c.left);
      const key = t + h > Math.min(window.innerHeight, a.bottom + 64) || t < a.top ? 'x' : `${l}:${t}`;
      if (key === last) return;
      last = key;
      setAt(key === 'x' ? null : { l, t });
    };
    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [on, view]);
  if (!on) return null;
  return <BackKey ref={ref} grade={grade} style={{ left: at?.l ?? 0, top: at?.t ?? -200, opacity: at ? 1 : 0, pointerEvents: at ? 'auto' : 'none', animation: at ? anim : 'none' }} className="hidden desk:inline-flex" />;
}

// the key itself: a raised bevelled metal key, an arrow and Back
// (`inline`, it. 1073: in the rows over the exercise, ControlsRows — not placed by measuring)
export function BackKey({ ref, grade, style, className = '', small = false, inline = false }: { ref?: React.Ref<HTMLButtonElement>; grade: number | null | undefined; style?: React.CSSProperties; className?: string; small?: boolean; inline?: boolean }): ReactElement {
  const to = grade ? `${grade}${gradeSuffix(grade)} grade` : 'the Roadmap';
  return (
    <button ref={ref} type="button" data-board-back onClick={() => askRoadmap()} aria-label={`Back to ${to}, on the Roadmap`} title={`Back to ${to}`}
      className={`mx-board-back ${inline ? 'inline-flex phone:[zoom:0.9]' : 'fixed z-30'} ${className}`} style={{ ...style, ...(small ? { transform: 'scale(.9)', transformOrigin: '0 0' } : {}) }}>
      <span aria-hidden="true" className="mx-board-back-arrow">
        {/* (it. 1146, Julian: a bigger, more modern arrow in a smaller disc) as big as the words are: it was in px, small beside big letters */}
        <svg viewBox="0 0 24 24" className="w-[1.24rem] h-[1.24rem]" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" overflow="visible"><path className="mx-bb-shaft" d="M20 12H4.6" /><path className="mx-bb-head" d="M10.6 5.2C9.4 8.4 7.2 10.8 4 12c3.2 1.2 5.4 3.6 6.6 6.8" /></svg>
      </span>
      <span className="mx-board-back-word leading-none">Back</span>
    </button>
  );
}

// (it. 1044, Julian: "a Back key on every subject — grades 1–5 above all: a child of 6 does not read the breadcrumb; where there
// is no framed board, a few px under Step delay; the phone too") the subjects without a board card: 16 px under Step delay (it. 1046), its
// left edge on the words'; if something of the page is there (the + − × ÷ switch, Money | Time …) under that, at the first free
// place. A phone held upright: on Step delay's row, at its right end. Away while explaining, in Lessons and Testing
export function StepBack({ view, on }: { view: { current: HTMLElement | null }; on: boolean }): ReactElement | null {
  const grade = useGrade();
  const ref = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ l: number; t: number; small: boolean } | null>(null);
  const [anim, setAnim] = useState('none');
  const wasAt = useRef(false);
  useEffect(() => { if (!!at !== wasAt.current) { wasAt.current = !!at; if (at) setAnim(withGroup('l')); } }, [at]);
  useEffect(() => {
    if (!on) { setAt(null); return; }
    let last = '';
    const born = performance.now();
    const look = () => {
      // (the page's first moments: its board — maybe a card, under which the key goes — is still being made)
      if (performance.now() - born < 350) return;
      const v = view.current, b = ref.current, sd = document.querySelector<HTMLElement>('[role="group"][aria-label="Step delay"]');
      const words = sd?.firstElementChild as HTMLElement | null;
      const hide = () => { if (last) { last = ''; setAt(null); } };
      if (!v || !b || !sd || !words || v.querySelector('[data-vo-board]') || !sd.offsetParent || getComputedStyle(sd).visibility === 'hidden') { hide(); return; }
      const W = window.innerWidth, H = window.innerHeight, phone = !window.matchMedia(DESK).matches, upright = H > W;
      if (phone && !upright) { hide(); return; }
      const sx = slid(sd.children[1] ?? sd), r0 = sd.getBoundingClientRect(), w0 = words.getBoundingClientRect();
      const r = new DOMRect(r0.left - sx, r0.top, r0.width, r0.height), wr = new DOMRect(w0.left - sx, w0.top, w0.width, w0.height), bw = b.offsetWidth || 96, bh = b.offsetHeight || 40;
      let l: number, t: number;
      if (phone) {
        // (on its row, at the right: the row's own right end is the column's)
        const col = sd.parentElement?.getBoundingClientRect();
        const drum = (sd.children[1] as HTMLElement | undefined)?.getBoundingClientRect(), mid = drum && drum.height ? drum.top + drum.height / 2 : r.top + r.height / 2;
        l = Math.round((col ? Math.min(col.right, W - 10) : W - 10) - bw * 0.9); t = Math.round(mid - (bh * 0.9) / 2);
      } else {
        const drum0 = (sd.children[1] as HTMLElement | undefined)?.getBoundingClientRect(), drum = drum0 ? new DOMRect(drum0.left - sx, drum0.top, drum0.width, drum0.height) : undefined;
        // (it. 1045–1046, Julian: "5 px lower under the drum", then 5 more) 16 px (6 at first)
        l = Math.round(wr.left); t = Math.round((drum && drum.height ? drum.bottom : Math.max(r.bottom, wr.bottom)) + 16);
        // (the first free place under it: nothing of the page in the key's way)
        const things = [...document.querySelectorAll<HTMLElement>('button, [role="switch"], svg, canvas, input, table, img, div, span, p, label')].filter(e => {
          if (b.contains(e) || sd.contains(e) || e.contains(sd)) return false;
          if (e.tagName === 'SPAN' || e.tagName === 'P' || e.tagName === 'LABEL') return !e.childElementCount && !!e.textContent?.trim();
          if (e.tagName !== 'DIV') return true;
          // (a box drawn on the page: with an edge or a background of its own)
          const q = e.getBoundingClientRect();
          if (q.right < l - 4 || q.left > l + bw + 4 || q.bottom < t - 4 || q.height > H * 0.5 || q.width > W * 0.6) return false;
          const cs = getComputedStyle(e);
          return parseFloat(cs.borderTopWidth) > 0 || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none';
        }).map(e => e.getBoundingClientRect()).filter(q => q.width > 2 && q.height > 2 && q.width < W * 0.6 && q.height < H * 0.5 && q.right > l - 4 && q.left < l + bw + 4 && q.bottom > t - 4);
        for (let n = 0; n < 12; n++) { const hit = things.find(q => q.top < t + bh + 6 && q.bottom > t - 6); if (!hit) break; t = Math.round(hit.bottom + 9); }
      }
      const key = t + bh > H - 4 || t < 0 ? 'x' : `${l}:${t}:${phone}`;
      if (key === last) return;
      last = key;
      setAt(key === 'x' ? null : { l, t, small: phone });
    };
    look();
    // (a phone: the page itself scrolls under the fixed key — read at every frame; a wider screen: four times a second)
    let raf = 0;
    const each = () => { look(); raf = requestAnimationFrame(each); };
    const phoneNow = !window.matchMedia(DESK).matches;
    const id = phoneNow ? 0 : window.setInterval(look, 250);
    if (phoneNow) raf = requestAnimationFrame(each);
    window.addEventListener('resize', look);
    return () => { window.clearInterval(id); cancelAnimationFrame(raf); window.removeEventListener('resize', look); };
  }, [on, view]);
  if (!on || typeof document === 'undefined') return null;
  // (on the page itself: an ancestor that slides in would carry a fixed key with it)
  return createPortal(<BackKey ref={ref} grade={grade} small={!!at?.small} className="inline-flex" style={{ left: at?.l ?? 0, top: at?.t ?? -200, opacity: at ? 1 : 0, pointerEvents: at ? 'auto' : 'none', animation: at ? anim : 'none' }} />, document.body);
}

