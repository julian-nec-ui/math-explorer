"use client";

// The explanation balloon in Learning (Julian, it. 232): the words a board says at each step (explainSay), in the look of
// Show me how's balloon (rounded, cyan edge, a little glow, its pointer up under what it speaks of). One balloon: it
// grows slowly out of its pointer the first time, then slides to what each new step speaks of while its words fade in
// again. Under the lowest of the things it points at, kept inside the board area; on a phone narrower (and so taller).
// 🔊 reads it aloud (the browser's own voice; on / off remembered)

// (it. 335) The voice itself is in voice.ts, its buttons in VoiceControls.tsx

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainTakeFade, STRIP_STEP_MS, type Strip, explainBalloonMounted, explainCurrentKey, explainHold, explainShown, explainSeeking, explainSpeaking, explainSubscribe, explainVoice, type Say } from '../math/explain';
import { bestVoice, englishVoices, getProg, hush, KOKORO_VOICES, kokoroListeners, kokoroState, kokoroSupported, kokoroVoice, loadKokoro, loadKokoroSoon, pickVoice, playing, sentences, SETTLE_MS, speak, speakMore, subscribeProg, voiceResume, setVoiceOnly, useVoiceOnly, VOICE_KEY, VOICE_NAME_KEY } from './voice';
import { SilentNote, SpeakerToggle, Tip, VoiceOnly, WordsToggle } from './VoiceControls';
// (it. 451, Julian) a colour's name in the words written in its colour ("P (blue)", "the green arrow")
import { colorOf, keepP } from '../testing/probPics';

// `side`: no room under them — the balloon stands to their right, its pointer to the left at height `py`
// (`up`, it. 288: above what it speaks of, its pointer at the bottom, pointing down — the tour, when there is no room under)
// (`dock`, it. 289: the tour on a phone — right above the tour bar, as wide as the screen, no pointer)
interface Pos { left: number; top: number; px: number; side: boolean; py: number; up?: boolean; dock?: boolean }

// (it. 445, Julian: the balloon fell under the bars at the bottom) the top of the lowest bars it must stay above: How to
// use's bar and the Pause / Prev / Next player bar (when shown); Infinity when neither is there
// (it. 447) the tour's Aa demonstration: the balloon keeps its place while it changes size
export const AWAY_TEXT = 'Welcome back! Press Resume, and we go on from where we stopped.';
const placeHold = { on: false };
export const balloonHold = (on: boolean): void => { placeHold.on = on; };
const barsTop = (): number => Math.min(Infinity, ...[...document.querySelectorAll('[role="group"][aria-label="How to use"], [role="group"][aria-label="Step controls"]:not([aria-hidden])')].map(e => e.getBoundingClientRect()).filter(r => r.height > 0).map(r => r.top));
export function ExplainBalloon({ viewRef }: { viewRef: RefObject<HTMLDivElement | null> }): ReactElement | null {
  // (it. 258) what the board says (`incoming`) and what the balloon shows (`say`): a new step is shown when its voice is
  // ready, so they come together
  const [incoming, setIncoming] = useState<Say | null>(null);
  useEffect(() => explainSubscribe(setIncoming), []);
  const [say, setSay] = useState<Say | null>(null);
  const incomingRef = useRef<Say | null>(null);
  incomingRef.current = incoming;
  // (Julian, it. 258) the pointer over the balloon holds it — no new step, no move — 1.5 s; over 🔊 / ▾ 2 s or until
  // clicked; the voice menu open: until it closes. Then it goes on by itself, the pointer still there or not
  const [held, setHeld] = useState(0);
  const heldRef = useRef(0);
  heldRef.current = held;
  const holdFor = (ms: number) => {
    const rel = explainHold(ms);
    setHeld(h => h + 1);
    let done = false;
    const end = () => { if (done) return; done = true; rel(); setHeld(h => h - 1); };
    window.setTimeout(end, Number.isFinite(ms) ? ms : 0x7fffffff);
    return end;
  };
  const boxHold = useRef<(() => void) | null>(null);
  const btnHold = useRef<(() => void) | null>(null);
  const menuHold = useRef<(() => void) | null>(null);
  const onBoxEnter = () => { if (!boxHold.current) { const e = holdFor(1500); boxHold.current = () => { e(); boxHold.current = null; }; window.setTimeout(() => { boxHold.current = null; }, 1500); } };
  const onBtnEnter = () => { btnHold.current?.(); btnHold.current = holdFor(2000); };
  const releaseBtn = () => { btnHold.current?.(); btnHold.current = null; boxHold.current?.(); };
  // a new balloon (after none) grows in again: `round` changes
  const [round, setRound] = useState(0);
  const had = useRef(false);
  // (Julian, it. 286) How to use: a stop's balloon doesn't travel to the next stop's place — when the tour takes it
  // away (explainClear(true), as the hand leaves) it dissolves where it is, and the next one grows in right under what it
  // speaks of. React has already taken the element out: it is put back, unseen by React, only to fade away
  const lastEl = useRef<HTMLDivElement | null>(null);
  const lastFree = useRef(false);
  useLayoutEffect(() => {
    if (say && !had.current) setRound(r => r + 1);
    const fadeEnd = !say && had.current && explainTakeFade();
    if (!say && had.current && (lastFree.current || fadeEnd)) {
      const el = lastEl.current, host = viewRef.current?.closest<HTMLElement>('[data-panel]');
      if (el && host && !el.isConnected) {
        el.setAttribute('aria-hidden', 'true');
        el.removeAttribute('role');
        el.style.pointerEvents = 'none';
        el.style.transition = 'none';
        el.classList.remove('animate-say-in');
        host.appendChild(el);
        // (the end of an explanation, it. 488: slower, with the band's glide — 0.9 s, the same curve)
        const a = el.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0)' }, { opacity: 0, translate: '0 -0.4rem', filter: 'blur(3px)' }], fadeEnd ? { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' } : { duration: 550, easing: 'ease-in', fill: 'forwards' });
        a.finished.then(() => el.remove()).catch(() => el.remove());
      }
    }
    had.current = !!say;
    lastFree.current = !!say?.free;
  }, [say, viewRef]);

  const boxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  // (it. 294) leaving the docked place (a phone, the tour): straight to the new one — gliding, the taller balloon of the
  // explanation went under the tour bar on the way
  const wasDock = useRef(false);
  useLayoutEffect(() => { wasDock.current = !!pos?.dock; }, [pos]);
  const posRef = useRef<Pos | null>(null);
  posRef.current = pos;
  const [phone, setPhone] = useState(false);
  // (Julian: no single word left alone on the last line) the balloon is made as narrow as it can be without taking
  // more lines: its lines come out even (and the text is balanced too, text-wrap: balance). Once per text and width
  const fitKey = useRef('');
  const fitEl = useRef<HTMLElement | null>(null);
  const fitWidth = (box: HTMLElement, key: number) => {
    const txt = box.querySelector<HTMLElement>('[data-say-text]');
    const k = `${key}|${box.textContent?.length ?? 0}|${window.innerWidth}|${window.innerHeight}|${getComputedStyle(box).maxWidth}|${getComputedStyle(box).fontSize}`;
    // (and once per element: the first balloon after none is made anew — its `round` key — right after its first fit)
    // (it. 387, Julian) Voice only: no width of its own left from the last words — its own compact size
    // (not while it glides to that size: the glide sets it when done)
    if (!txt) { if (!box.style.height) box.style.width = ''; fitKey.current = ''; return; }
    if (fitKey.current === k && fitEl.current === box) return;
    fitKey.current = k;
    fitEl.current = box;
    // (from its widest — its max-width, or what the board area leaves — with the width set: left to itself, fit-content
    // with balanced text broke "Multiply by each bottom digit. Then add the rows." in two although it fits in one)
    const view = viewRef.current;
    const maxW = parseFloat(getComputedStyle(box).maxWidth) || 416;
    const full = Math.round(Math.min(maxW, view ? view.getBoundingClientRect().width - 24 : maxW));
    box.style.width = `${full}px`;
    const h0 = txt.offsetHeight;
    let lo = Math.round(full * 0.3), hi = full;
    while (hi - lo > 2) {
      const mid = (lo + hi) >> 1;
      box.style.width = `${mid}px`;
      if (txt.offsetHeight > h0) lo = mid; else hi = mid;
    }
    box.style.width = `${hi}px`;
  };
  // (a font that arrives after the first fit — the balloon's bold weight is loaded when first used — makes the text
  // narrower: fitted again then)
  useEffect(() => {
    const f = document.fonts;
    if (!f) return;
    const again = () => { fitKey.current = ''; };
    f.addEventListener('loadingdone', again);
    return () => f.removeEventListener('loadingdone', again);
  }, []);
  const lockRef = useRef<{ key: number; t: number; base?: { pos: Pos; sx: number; sy: number } }>({ key: -1, t: 0 });
  useLayoutEffect(() => {
    if (!say) { setPos(null); return; }
    if (lockRef.current.key !== say.key) lockRef.current = { key: say.key, t: performance.now() };
    // (drawn in the page's panel, not in the board area: on a phone the area ends right under the board, and the balloon
    // may then reach over the steps bar under it rather than cover the board)
    const measure = () => {
      // (held under the pointer: it stays where it is, see holdFor)
      if (heldRef.current > 0 && posRef.current) return;
      const view = viewRef.current, box = boxRef.current, panel = view?.closest<HTMLElement>('[data-panel]');
      if (!view || !box || !panel) return;
      fitWidth(box, say.key);
      const shown = (els: Element[]) => els.filter(a => a.isConnected && !a.closest('[data-drum]')).map(a => a.getBoundingClientRect()).filter(r => r.width && r.height);
      // 'auto' (multiplication, division, fractions): the lit digits, under everything drawn
      // (a board that keeps the room for its rows still to come marks it data-say-room: the balloon goes under that room,
      // so it never covers a row about to be written)
      // (a board that marks the cell being written, data-say — multiplication, Julian: the balloon right under that cell,
      // close to what is computed, not under the whole board)
      const marked = say.anchors ? [] : shown([...view.querySelectorAll('[data-say]')]);
      // (Julian: next to what is computed, never down at the bottom of the board: nothing lit → under the lowest digits
      // actually written, e.g. the operands at the start, the result at the end)
      const cells = say.anchors || marked.length ? [] : shown([...view.querySelectorAll('.rounded-md.border-2, [data-opline]')]);
      const drawn = say.aside ? cells : [];
      let rs = say.anchors ? shown(say.anchors) : marked.length ? marked : shown([...view.querySelectorAll('[data-variant="highlight"], [data-variant="ghostHighlight"]')]);
      if (!rs.length) rs = cells;
      if (!rs.length) return;
      // (lit digits far apart — the quotient at the top and the work under it: the lowest ones, where the work is)
      if (!say.anchors) {
        const low = Math.max(...rs.map(r => r.bottom)), cellH = Math.max(...rs.map(r => r.height));
        rs = rs.filter(r => r.bottom >= low - 2.2 * cellH);
      }
      const pr = panel.getBoundingClientRect(), vr = view.getBoundingClientRect();
      const x = (Math.min(...rs.map(r => r.left)) + Math.max(...rs.map(r => r.right))) / 2 - pr.left;
      // (under them; but never past the panel's bottom — then it covers what is under it)
      const want = Math.max(...rs.map(r => r.bottom), ...drawn.map(r => r.bottom)) - pr.top + 16;
      // (nor past the bottom of the screen: on a phone the page itself is taller than the screen)
      // (it. 294: nor under the How-to-use bar, for the explanation's own balloons during the tour too)
      // (it. 489: the repeated addition under it needs its room too)
      const stripH = box.parentElement?.querySelector<HTMLElement>('[data-add-strip]')?.offsetHeight;
      const floor = Math.min(pr.height, window.innerHeight - pr.top, barsTop() - pr.top) - box.offsetHeight - 8 - (stripH ? stripH + 8 : 0);
      // (How to use, it. 269 — `free`: right under the control spoken of, anywhere on the panel, nothing pushed)
      const free = !!say.free;
      const top = free ? Math.min(want, floor) : Math.max(vr.top - pr.top + 4, Math.min(want, floor));
      const w = box.offsetWidth;
      // (from the board area's left edge — the board may reach into its padding — but clear of the controls column when
      // that stands beside the balloon's height)
      const bh = box.offsetHeight;
      const col = document.querySelector('[data-controls]')?.getBoundingClientRect();
      const colClear = col && col.width && col.top < pr.top + top + bh && col.bottom > pr.top + top ? col.right - pr.left + 12 : -Infinity;
      const lo = free ? 8 : Math.max(vr.left - pr.left + 4, colClear), hi = free ? pr.width - w - 8 : vr.right - pr.left - w - 8;
      let left = Math.round(Math.max(lo, Math.min(hi, x - w / 2)));
      let px = Math.round(Math.max(18, Math.min(w - 18, x - left)));
      let tp = top, side = false, py = 0, up = false;
      const dock = false;
      // (Julian: it covered the + between the rows) nothing drawn on the board under it: lower, past what it would cover
      // — a digit, an operation sign, a line
      // (it. 473, Julian: never over the digits worked with — the small new values of a simplification, the ÷6 chip, a
      // crossed digit's new value — marked data-keep-clear by the boards)
      const keep = shown([...view.querySelectorAll('[data-keep-clear]')]);
      const obstacles = [...shown([...view.querySelectorAll('[data-fit], .rounded-md.border-2, [data-opline]')]), ...keep].filter(o => !rs.some(r => r.left === o.left && r.top === o.top));
      for (let pass = 0; pass < (free ? 0 : 4); pass++) {
        const t0 = pr.top + tp, l0 = pr.left + left;
        const hit = obstacles.filter(o => o.left < l0 + w - 2 && o.right > l0 + 2 && o.top < t0 + bh - 2 && o.bottom > t0 + 2);
        if (!hit.length) break;
        tp = Math.max(...hit.map(o => o.bottom)) - pr.top + 10;
      }
      tp = Math.min(tp, floor);
      // (no room under them on a wide screen — it would cover digits: to their right instead, if it fits there)
      const cy = (Math.min(...rs.map(r => r.top)) + Math.max(...rs.map(r => r.bottom))) / 2 - pr.top;
      const sTop = Math.max(vr.top - pr.top + 4, Math.min(cy - bh / 2, floor));
      // (and right of what must stay clear at that height too — the ÷6 chip beside the result)
      const nearKeep = keep.filter(o => o.top < pr.top + sTop + bh && o.bottom > pr.top + sTop);
      const sideLeft = Math.max(...(say.aside ? [...rs, ...drawn, ...nearKeep] : [...rs, ...nearKeep]).map(r => r.right)) - pr.left + 18;
      const sideHits = obstacles.some(o => o.left < pr.left + sideLeft + w - 2 && o.right > pr.left + sideLeft + 2 && o.top < pr.top + sTop + bh - 2 && o.bottom > pr.top + sTop + 2);
      if (!free && (want > top + 2 || say.aside || say.beside) && sideLeft <= hi && !sideHits && !window.matchMedia('(max-width: 47.99rem)').matches) {
        side = true;
        left = Math.round(sideLeft);
        tp = sTop;
        py = Math.round(Math.max(14, Math.min(bh - 14, cy - tp)));
        px = 0;
      }
      // (Julian, it. 288) How to use: the balloon must never cover anything — not what it speaks of, not the controls
      // around it, not the tour bar — and must stay on the screen. Places are tried in order: under what it speaks of
      // (centred, then moved right, then left), then to its right (centred on it, then moved down / up); the first that
      // covers nothing wins, else the one that covers least
      if (free) {
        const yMax = Math.min(window.innerHeight, pr.bottom, barsTop()) - 8 - bh;
        const yMin = Math.max(4, pr.top + 4);
        const xMin = pr.left + 8, xMax = pr.right - 8 - w;
        const ar = { l: Math.min(...rs.map(r => r.left)), r: Math.max(...rs.map(r => r.right)), t: Math.min(...rs.map(r => r.top)), b: Math.max(...rs.map(r => r.bottom)) };
        // (what it speaks of and the tour bar weigh most: on a phone there may be no place that covers nothing at all —
        // then it covers a dimmed control rather than the thing explained)
        const avoid: { r: DOMRect | { left: number; right: number; top: number; bottom: number }; k: number }[] = shown([...panel.querySelectorAll('button, [role="switch"], [role="spinbutton"], [data-variant], [data-op-icon], [data-opline], [data-drumbox], nav[aria-label="Operations"]')].filter(e => !box.contains(e))).map(r => ({ r, k: 1 }));
        avoid.push(...rs.map(r => ({ r, k: 30 })));
        document.querySelectorAll('[role="group"][aria-label="How to use"], [role="group"][aria-label="Step controls"]:not([aria-hidden])').forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0) avoid.push({ r, k: 60 }); });
        const cost = (l: number, t: number) => avoid.reduce((s, { r: o, k }) => s + k * Math.max(0, Math.min(l + w, o.right) - Math.max(l, o.left)) * Math.max(0, Math.min(t + bh, o.bottom) - Math.max(t, o.top)), 0);
        const cx = (ar.l + ar.r) / 2;
        const tries: { l: number; t: number; side: boolean; up: boolean }[] = [];
        const shifts = [0, 1, 2, 3, 4, 6, 8, 10, 14, 18, -1, -2, -3, -4, -6];
        // (under what lies right under it too — the board's line under the numbers: it grows when digits are added, and
        // must not run in under the balloon then)
        const under = avoid.filter(a => a.k === 1 && a.r.top >= ar.b - 2 && a.r.top < ar.b + 40 && a.r.left < ar.r && a.r.right > ar.l).map(a => a.r.bottom);
        const below = Math.max(ar.b, ...under) + 16, above = ar.t - 16 - bh;
        // (a little lower too: a line or a sign just under what it speaks of)
        for (const dy of [0, 14, 28]) for (const d of shifts) tries.push({ l: cx - w / 2 + d * 40, t: below + dy, side: false, up: false });
        const rightL = ar.r + 18, cy = (ar.t + ar.b) / 2;
        for (const d of [0, 1, 2, 3, 4, -1, -2, -3, -4]) tries.push({ l: rightL, t: cy - bh / 2 + d * 40, side: true, up: false });
        for (const d of shifts) tries.push({ l: cx - w / 2 + d * 40, t: above, side: false, up: true });
        let best: { l: number; t: number; side: boolean; up: boolean; c: number } | null = null;
        for (const c0 of tries) {
          const l = Math.max(xMin, Math.min(xMax, c0.l)), t = Math.max(yMin, Math.min(yMax, c0.t));
          // (each kind only where it really is: to the right of it, under it, above it — clamping must not move it over)
          if (c0.side && l < ar.r + 6) continue;
          if (!c0.side && !c0.up && t < ar.b + 4) continue;
          if (c0.up && t + bh > ar.t - 4) continue;
          // (it. 420, Julian: its arrow must point at it — under or above, the arrow's place has to be over what it speaks of)
          if (!c0.side && (cx < l + 16 || cx > l + w - 16)) continue;
          if (c0.side && (cy < t + 12 || cy > t + bh - 12)) continue;
          const c = cost(l, t);
          if (!best || c < best.c) best = { l, t, side: c0.side, up: c0.up, c };
          if (c === 0) break;
        }
        // (nowhere clean or not: under it, clamped, as before — better than nothing)
        best ??= { l: Math.max(xMin, Math.min(xMax, cx - w / 2)), t: Math.max(yMin, Math.min(yMax, below)), side: false, up: false, c: 0 };
        left = Math.round(best.l - pr.left);
        tp = best.t - pr.top;
        side = best.side;
        up = best.up;
        if (side) { px = 0; py = Math.round(Math.max(14, Math.min(bh - 14, cy - best.t))); }
        else { px = Math.round(Math.max(18, Math.min(w - 18, cx - best.l))); py = 0; }
        // (Julian, it. 289 → it. 420) on a phone too it stands by what it speaks of, its arrow pointing at it — under,
        // beside or above, wherever it covers least — no longer docked at the top or bottom of the screen
      }
      let next: Pos = { left, top: Math.round(tp), px, side, py, up, dock };
      // (Julian, it. 259) a step's balloon stays where it was put while its words are said: it settles in the first
      // SETTLE_MS (the board making room), then only moves down if a row written during the step would be under it —
      // never along the row after the next digit. The next step's balloon moves, together with its words
      // (the board area scrolling under it — following a new row — carries it along)
      const p0 = posRef.current, lk = lockRef.current;
      // (it. 447: a tour can hold its balloon too — balloonHold — : it wandered when Aa changed its size)
      if (p0 && lk.key === say.key && (!say.free || placeHold.on) && performance.now() - lk.t > SETTLE_MS) {
        if (!lk.base) lk.base = { pos: p0, sx: view.scrollLeft, sy: view.scrollTop };
        const b = lk.base;
        const held: Pos = { ...b.pos, left: b.pos.left - (view.scrollLeft - b.sx), top: b.pos.top - (view.scrollTop - b.sy) };
        if (!placeHold.on && next.top > held.top + 2) { b.pos = { ...b.pos, top: b.pos.top + (next.top - held.top) }; held.top = next.top; }
        next = held;
      }
      // (it. 294) whatever placed it — the held place included —: never under the How-to-use bar
      // (it. 445: nor under the player bar)
      const bt = barsTop();
      // (it. 447: and never past the screen's sides — a longer text made it wider after it had found its place)
      const bw = box.offsetWidth;
      const l0 = next.left;
      if (pr.left + next.left + bw > window.innerWidth - 6) next = { ...next, left: Math.round(window.innerWidth - 6 - bw - pr.left) };
      if (pr.left + next.left < 6) next = { ...next, left: Math.round(6 - pr.left) };
      // (the arrow stays over what it points at)
      if (next.left !== l0 && !next.side) next = { ...next, px: Math.max(14, Math.min(bw - 14, next.px + (l0 - next.left))) };
      if (Number.isFinite(bt) && pr.top + next.top + bh > bt - 8) next = { ...next, top: Math.round(bt - 8 - bh - pr.top) };
      setPos(p => (p && Math.abs(p.left - next.left) < 1 && Math.abs(p.top - next.top) < 1 && Math.abs(p.px - next.px) < 1 && p.side === next.side && !!p.up === !!next.up && !!p.dock === !!next.dock && Math.abs(p.py - next.py) < 1 ? p : next));
      // (it. 379) narrow on a phone — and on a phone held sideways when the board asks for it (data-say-narrow: Probabilities,
      // its picture on the left, the balloon beside it — the screen is too low for one under the other)
      setPhone(!window.matchMedia('(min-width: 48rem)').matches || (window.matchMedia('(min-width: 48rem) and (max-height: 37.49rem)').matches && !!view.querySelector('[data-say-narrow]')));
    };
    measure();
    // (again once the board has settled: a row coming in, the board rescaling)
    const t1 = window.setTimeout(measure, 350), t2 = window.setTimeout(measure, 1200);
    // (and while it stays: a row written during the step moves it down under that row)
    const tick = window.setInterval(measure, 700);
    // (a new window size: it finds its place again)
    const resized = () => { lockRef.current = { key: lockRef.current.key, t: performance.now() }; measure(); };
    window.addEventListener('resize', resized);
    // (the board area scrolling, or the page: it follows)
    const view = viewRef.current;
    view?.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true, capture: true });
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearInterval(tick); window.removeEventListener('resize', resized); view?.removeEventListener('scroll', measure); window.removeEventListener('scroll', measure, { capture: true }); };
  }, [say, viewRef]);

  // 🔊 (Julian's idea for children who can't read yet): reads each new balloon aloud while on
  const [voice, setVoice] = useState(false);
  // (it. 290) which words have been said (see Prog)
  const pg = useSyncExternalStore(subscribeProg, getProg, getProg);
  const [menu, setMenu] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  // (the in-browser natural voice: its loading state for the menu; loaded at once when it was chosen before)
  const [kState, setKState] = useState(kokoroState);
  useEffect(() => {
    const f = () => setKState(kokoroState);
    kokoroListeners.add(f);
    return () => { kokoroListeners.delete(f); };
  }, []);
  useEffect(() => { try { setVoice(localStorage.getItem(VOICE_KEY) === '1'); } catch { /* storage unavailable */ } }, []);
  // (the boards' pace follows the voice while it is on: explainGate)
  // (it. 469, Julian: in the tour's quick steps the speaker showed a red ✕ — "mute") the tour can keep the voice quiet a
  // moment without touching the speaker: it stays as it is, only nothing is said ('mx-voice-quiet')
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { const q = !!(e as CustomEvent<{ on: boolean }>).detail?.on; setQuiet(q); if (q) hush(); };
    window.addEventListener('mx-voice-quiet', on);
    return () => window.removeEventListener('mx-voice-quiet', on);
  }, []);
  const talk = voice && !quiet;
  useEffect(() => { explainVoice(talk); return () => explainVoice(false); }, [talk]);
  // (the natural voice is fetched only once 🔊 is on)
  useEffect(() => { if (voice && kokoroVoice()) loadKokoroSoon(); }, [voice]);
  // Only a NEW step is read (Julian: nothing when coming back to the page, hovering or clicking elsewhere): what was
  // already shown when this balloon was made is not, nor is a step read twice. Turning 🔊 on reads the one shown now
  const spoken = useRef<number | null>(explainCurrentKey());
  const spokenParts = useRef(0);
  const voiceRef = useRef(talk);
  voiceRef.current = talk;
  // (it. 262) the board's say waits until its balloon is on the screen (explainWhenShown): told here
  useEffect(() => { explainBalloonMounted(true); return () => explainBalloonMounted(false); }, []);
  useEffect(() => { if (say) explainShown(say.key); }, [say]);
  // (it. 445, Julian: nothing hidden — on a phone held sideways the page scrolls and a new balloon could sit below the
  // screen's bottom) once it has found its place, the page scrolls just enough to show it whole, above the bars
  const sayKey = say?.key;
  useEffect(() => {
    if (sayKey === undefined) return;
    const t = window.setTimeout(() => {
      const b = boxRef.current?.getBoundingClientRect();
      if (!b || !b.height || document.documentElement.scrollHeight <= window.innerHeight + 2) return;
      const floor = Math.min(window.innerHeight, barsTop()) - 8;
      if (b.bottom > floor) window.scrollBy({ top: Math.min(b.bottom - floor, Math.max(0, b.top - 8)), behavior: 'smooth' });
      else if (b.top < 0) window.scrollBy({ top: b.top - 8, behavior: 'smooth' });
    }, SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [sayKey]);
  const pending = useRef<number | null>(null);
  useEffect(() => {
    const it = incoming;
    if (!it) { hush(); pending.current = null; setSay(null); return; }
    // (the words added during the step, explainAdd: said as they come)
    if (spoken.current === it.key) {
      if (it.parts.length > spokenParts.current && voiceRef.current && !explainSeeking()) speakMore(it.parts.slice(spokenParts.current).join(' '));
      else if (!playing) explainSpeaking(false);
      spokenParts.current = it.parts.length;
      if (pending.current !== it.key) { it.onShow?.(); setSay(it); }
      return;
    }
    spoken.current = it.key;
    spokenParts.current = it.parts.length;
    if (voiceRef.current && !explainSeeking()) {
      pending.current = it.key;
      void speak(it.text, it.key).then(() => {
        if (pending.current !== it.key) return;
        pending.current = null;
        const cur = incomingRef.current;
        if (cur && cur.key === it.key) { cur.onShow?.(); setSay(cur); }
      });
    } else {
      pending.current = null;
      explainSpeaking(false);
      it.onShow?.();
      setSay(it);
    }
  }, [incoming]);
  // (Julian, it. 259) a click anywhere outside the menu (and its buttons) closes it, the voice as it was
  const menuBox = useRef<HTMLDivElement>(null);
  // (on a phone the menu opens upwards, right-aligned to its buttons: no wider than the room on their left)
  const [menuMaxW, setMenuMaxW] = useState(300);
  // (How to use, it. 281: the tour shows the menu opening upwards, as on a phone, on a bigger screen too)
  const [menuUp, setMenuUp] = useState(false);
  // (it. 288) no room under it — off the screen or under the tour bar: the menu opens upwards, on any screen
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuFlip, setMenuFlip] = useState(false);
  const [menuMaxH, setMenuMaxH] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!menu) { setMenuFlip(false); setMenuMaxH(null); return; }
    const el = menuRef.current;
    if (!el || menuFlip || menuUp) return;
    // (its full height, not as drawn now: it pops in, scaled down at first)
    const from = menuBox.current?.getBoundingClientRect().bottom ?? el.getBoundingClientRect().top;
    // (+12%: it pops in a little bigger than it ends)
    const bottom = from + 0.4 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) + el.offsetHeight * 1.12;
    const floor = Math.min(window.innerHeight, barsTop()) - 6;
    if (bottom <= floor) { setMenuMaxH(null); return; }
    // (it. 448) a short screen (phone landscape): no room above either — it opens on the side with more room,
    // as tall as that room (it scrolls)
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const top0 = menuBox.current?.getBoundingClientRect().top ?? 0;
    const roomUp = top0 + 3.4 * rem - 6, roomDown = floor - from - 0.4 * rem;
    if (el.offsetHeight * 1.12 <= roomUp || roomUp >= roomDown) { setMenuFlip(true); setMenuMaxH(el.offsetHeight * 1.12 <= roomUp ? null : Math.floor(roomUp / 1.12)); }
    else setMenuMaxH(Math.floor(roomDown / 1.12));
  }, [menu, menuFlip, menuUp]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!menuBox.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [menu]);
  // (the voice menu open holds the explanation until it closes)
  useEffect(() => {
    if (!menu) { menuHold.current?.(); menuHold.current = null; return; }
    menuHold.current = holdFor(Infinity);
  }, [menu]);
  // (nothing left over from an earlier page or explanation; silent when the page is hidden or left)
  useEffect(() => {
    hush();
    const onHide = () => { if (document.visibilityState === 'hidden') hush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', hush);
    return () => { hush(); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', hush); };
  }, []);
  // (How to use, it. 281) the tour really turns the voice off and on (the balloon's words aren't read again when it
  // comes back on) and opens / closes the voice menu; nothing is saved, the tour puts the voice back as it was
  useEffect(() => {
    const onVoice = (e: Event) => { const on = !!(e as CustomEvent<{ on: boolean }>).detail?.on; keepSize(); setVoice(on); if (!on) hush(); };
    const onMenu = (e: Event) => {
      const d = (e as CustomEvent<{ open: boolean; up?: boolean }>).detail;
      if (d?.open) { setVoices(englishVoices()); setMenuMaxW(Math.max(160, (menuBox.current?.getBoundingClientRect().left ?? 300) - 12)); }
      setMenuUp(!!d?.up);
      setMenu(!!d?.open);
    };
    window.addEventListener('mx-voice', onVoice);
    window.addEventListener('mx-voice-menu', onMenu);
    return () => { window.removeEventListener('mx-voice', onVoice); window.removeEventListener('mx-voice-menu', onMenu); };
  });
  const only = useVoiceOnly();
  const sizeRef = useRef<{ w: number; h: number } | null>(null);
  // (the size it has when the speaker or Aa changes what it shows: where the glide starts from)
  const keepSize = () => { const b = boxRef.current; sizeRef.current = b ? { w: b.offsetWidth, h: b.offsetHeight } : null; };
  const toggleVoice = () => {
    keepSize();
    const v = !voice;
    setVoice(v);
    try { localStorage.setItem(VOICE_KEY, v ? '1' : '0'); } catch { /* storage unavailable */ }
    if (!v) hush();
    // (it. 449: paused because the voice and the words were both off — the step starts again and is said from there)
    else if (say && !mutePaused) { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); }
  };

  // (it. 365, Julian) Voice only here too, as in the lessons: Aa hides the words while the voice reads them (the same
  // setting for the whole app); Say it again reads the step once more
  // (it. 449, Julian) the voice and the words are separate: the speaker only turns the voice off / on, Aa only hides /
  // shows the words. Both off — nothing left to follow —: the explanation pauses (useExplanation, 'mx-silent') and the
  // balloon says how to go on; either one back on: the current step again from its beginning
  const hideWords = only;
  const silent = only && !voice;
  const [mutePaused, setMutePaused] = useState(false);
  // (it. 467) paused because the page was hidden: the balloon says so until Resume
  const [away, setAwayNote] = useState(false);
  useEffect(() => {
    const on = (e: Event) => { keepSize(); setAwayNote(!!(e as CustomEvent<{ on: boolean }>).detail?.on); };
    window.addEventListener('mx-away', on);
    return () => window.removeEventListener('mx-away', on);
  });
  const sayKeyRef = useRef<number | null>(null);
  sayKeyRef.current = say?.key ?? null;
  // (it. 469, Julian: "să-l avertizăm verbal") back on the page while paused away: said too, with the voice on
  useEffect(() => {
    if (!away) return;
    const back = () => { if (document.visibilityState === 'visible' && voiceRef.current) { voiceResume(); void speak(AWAY_TEXT, sayKeyRef.current ?? -469); } };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [away]);
  // (it. 387, Julian: "să o animăm") the words going or coming back: the balloon glides from the size it had to its new
  // one (the words hidden — its own compact size; back — fitted to them again)
  const glide = useRef(0);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || !say) return;
    const from = sizeRef.current;
    sizeRef.current = null;
    window.clearTimeout(glide.current);
    const st = box.style;
    st.transition = ''; st.height = '';
    fitKey.current = '';
    fitWidth(box, say.key);
    const w = st.width;
    const to = { w: box.offsetWidth, h: box.offsetHeight };
    if (!from || (from.w === to.w && from.h === to.h)) return;
    st.overflow = 'hidden'; st.width = `${from.w}px`; st.height = `${from.h}px`;
    void box.offsetWidth;
    box.dataset.noPause = '';
    st.transition = 'width 0.9s cubic-bezier(0.45, 0, 0.25, 1), height 0.9s cubic-bezier(0.45, 0, 0.25, 1)';
    st.width = `${to.w}px`; st.height = `${to.h}px`;
    glide.current = window.setTimeout(() => { st.transition = ''; st.height = ''; st.overflow = ''; st.width = w; delete box.dataset.noPause; }, 950);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hideWords, silent, away]);
  useEffect(() => () => window.clearTimeout(glide.current), []);
  // (the size it has when Aa is pressed: where the glide starts from)
  const toggleWords = () => { keepSize(); setVoiceOnly(!hideWords); };
  useEffect(() => { window.dispatchEvent(new CustomEvent('mx-silent', { detail: { silent } })); }, [silent, say?.key]);
  useEffect(() => {
    const onPaused = (e: Event) => setMutePaused(!!(e as CustomEvent<{ paused: boolean }>).detail?.paused);
    window.addEventListener('mx-silent-paused', onPaused);
    return () => window.removeEventListener('mx-silent-paused', onPaused);
  }, []);
  // (it. 393, Julian: "nu vreau să auzim it's done") said again without the "Done!" in front of the last step's result
  const sayAgain = () => { if (!say) return; hush(); spoken.current = say.key; spokenParts.current = say.parts.length; void speak(say.text.replace(/^Done!\s*/, ''), say.key); };
  const panel = viewRef.current?.closest<HTMLElement>('[data-panel]');
  if (!say || !panel) return null;
  const w = 16, h = w * 4 / 7 + 1;
  return createPortal(
    <div
      key={round}
      ref={el => { if (el) lastEl.current = el; }}
      onMouseEnter={onBoxEnter}
      className="absolute z-40 animate-say-in"
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden', transformOrigin: pos?.dock ? '50% 50%' : `${pos?.px ?? 0}px 0px`,
        // (docked above the tour bar on a phone: it keeps to the bar at once while the page scrolls, no gliding under it)
        transition: pos?.dock || wasDock.current ? 'none' : 'left 1600ms cubic-bezier(0.45, 0, 0.25, 1), top 1600ms cubic-bezier(0.45, 0, 0.25, 1)' }}
    >
      <div ref={boxRef} role="status" aria-live="polite"
        className={`relative w-fit ${phone ? (say.free ? 'max-w-[calc(100vw-2rem)] text-[1.05rem]' : 'max-w-[min(15rem,calc(100vw-2.5rem))] text-[1.05rem]') : 'max-w-[30rem] text-[1.2rem]'} rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] pl-[0.8rem] ${phone ? 'pr-[2.4rem] py-[0.6rem]' : 'pr-[2.7rem] py-[0.6rem]'} min-h-[5.6rem] leading-snug font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
        {/* its pointer: the arrow up, centred under what it speaks of (as in Show me how) */}
        <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className={`absolute overflow-visible ${pos?.dock ? 'hidden' : ''}`} style={pos?.side
          // (to the right of what it speaks of: the same arrow, turned to point left)
          ? { left: 1 - h - (w - h) / 2, top: pos.py - h / 2, width: w, height: h, rotate: '-90deg', transition: 'top 1600ms cubic-bezier(0.45, 0, 0.25, 1)' }
          : pos?.up
            // (above what it speaks of: the arrow at the bottom, pointing down)
            ? { left: pos.px - w / 2, bottom: 1 - h, width: w, height: h, rotate: '180deg', transition: 'left 1600ms cubic-bezier(0.45, 0, 0.25, 1)' }
            : { left: (pos?.px ?? 24) - w / 2, top: 1 - h, width: w, height: h, transition: 'left 1600ms cubic-bezier(0.45, 0, 0.25, 1)' }}>
          <polygon points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill={pos?.up ? '#14232c' : '#1c3440'} />
          <polyline points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="none" stroke="rgba(165,243,252,0.9)" strokeWidth="1" strokeLinejoin="round" />
        </svg>
        {/* (Julian) on a phone each sentence on its own line ("2 × 8 = 16." / "Write 6, carry 1."): narrow and tall; on a
            tablet or desktop they follow each other, on one line when they fit */}
        {away ? (
          <span key="away" data-no-pause className="animate-text-in flex items-center min-h-[4.4rem] max-w-[19rem] text-[0.95em] text-zinc-100">
            {AWAY_TEXT}
          </span>
        ) : silent ? (
          <span key="silent" data-no-pause className="animate-text-in flex items-center min-h-[4.4rem] max-w-[19rem] text-[0.92em] leading-[1.9] text-zinc-200">
            <span><SilentNote paused={mutePaused} onSpeaker={() => { releaseBtn(); toggleVoice(); }} onWords={() => { releaseBtn(); toggleWords(); }} /></span>
          </span>
        ) : hideWords ? <span key={`o${say.key}`} className="flex items-center min-h-[4.4rem]"><VoiceOnly noSpeaker k={say.key} say={sayAgain} /></span> : (
        <span key={say.key} data-say-text className="animate-text-in block [text-wrap:balance]">
          {/* (the words added during the step fade in as they come) */}
          {say.parts.flatMap((part, j) => sentences(part).map((t, i) => ({ t, k: `${j}-${i}`, fresh: j > 0 && i === 0 })))
            .map(({ t, k, fresh }, n) => {
              // (it. 290) each word underlined once said (the one being said brighter), sentence by sentence
              let wi = 0;
              const mark = (i: number) => (!talk || !pg || pg.key !== say.key || n > pg.s ? '' : n < pg.s || i < pg.w ? 'said' : i === pg.w ? 'saying' : '');
              return (
                <span key={k} className={`${phone ? 'block' : ''} ${fresh ? 'animate-text-in' : ''}`}>{!phone && n ? ' ' : ''}
                  {keepP(t).split(/(\s+)/).map((piece, j) => { if (!piece || /^\s+$/.test(piece)) return piece; const col = colorOf(piece.replace(/[^a-z]/gi, '')); return <span key={j} className={`say-w ${mark(wi++)} ${col ? 'font-black' : ''}`} style={col ? { color: col } : undefined}>{piece}</span>; })}
                </span>
              );
            })}
        </span>
        )}
        {/* 🔊 read aloud: on / off */}
        {/* 🔊 and, right after it, ▾ the voice menu (Julian: the arrow on the right, twice as big, the speaker's colour, so
            it reads as belonging to it; both light up under the pointer; their names show after 0.3 s). On a phone they
            have their own row at the bottom (the balloon one line taller) */}
        {/* (it. 446, Julian) one under the other on the right: the speaker (on / off), ▾ the voices, Aa the words */}
        <div ref={menuBox} className="absolute flex flex-col items-center gap-0 top-1 right-1">
          {/* (it. 446, Julian) the speaker that shows the voice coming out is the on / off too (a red ✕ on it when off) */}
          <SpeakerToggle k={say.key} on={voice} pulse={silent} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleVoice(); }} />
          <button type="button" onMouseEnter={onBtnEnter} onClick={() => { releaseBtn(); setVoices(englishVoices()); setMenuMaxW(Math.max(160, (menuBox.current?.getBoundingClientRect().left ?? 300) - 12)); setMenuUp(false); setMenu(m => !m); }} aria-expanded={menu} aria-label="Choose the voice"
            className={`group relative w-6 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${voice ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
            <svg viewBox="0 0 10 10" className={`w-3.5 h-3.5 transition-transform duration-200 ${menu ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {!menu && <Tip>Choose the voice</Tip>}
          </button>
          <WordsToggle hidden={hideWords} pulse={silent} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleWords(); }} />
          {/* (it. 447) the list opens beside the column, on its left, from the arrow down (up when there is no room below) */}
          {menu && (
            <div ref={menuRef} role="menu" style={{ ...(phone ? { maxWidth: menuMaxW } : {}), ...(menuMaxH ? { maxHeight: menuMaxH } : {}) }} className={`absolute ${phone ? '[&_button]:truncate' : ''} ${menuUp || menuFlip ? 'right-[calc(100%+0.3rem)] bottom-[calc(100%-3.4rem)] origin-bottom-right' : 'right-[calc(100%+0.3rem)] top-[1.6rem] origin-top-right'} z-50 max-h-[16rem] w-max min-w-[11rem] overflow-auto rounded-lg border border-cyan-400/40 bg-[#14232c] p-1 text-[0.8rem] font-medium shadow-[0_8px_20px_rgba(0,0,0,0.5)] animate-pop-in`}>
              {kokoroSupported() && <div className="px-2 pt-1 pb-0.5 text-[0.7rem] uppercase tracking-wider text-cyan-400/80">Natural voices{kState === 'loading' ? ' — loading…' : kState === 'failed' ? ' — could not load' : ''}</div>}
              {kokoroSupported() && KOKORO_VOICES.map(v => {
                const on = kokoroVoice() === v.id;
                return (
                  <button key={`kokoro:${v.id}`} type="button" role="menuitemradio" aria-checked={on}
                    onClick={() => { try { localStorage.setItem(VOICE_NAME_KEY, `kokoro:${v.id}`); } catch { /* storage unavailable */ } void loadKokoro(); setMenu(false); if (!voice) toggleVoice(); else if (say) { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); } }}
                    className={`block w-full text-left px-2 py-1 rounded cursor-pointer ${on ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`}>
                    {v.label}
                  </button>
                );
              })}
              <div className="px-2 pt-2 pb-0.5 text-[0.7rem] uppercase tracking-wider text-zinc-500">{"This device's voices"}</div>
              {voices.map(v => (
                <button key={v.name} type="button" role="menuitemradio" aria-checked={!kokoroVoice() && bestVoice?.name === v.name}
                  onClick={() => { try { localStorage.setItem(VOICE_NAME_KEY, v.name); } catch { /* storage unavailable */ } pickVoice(); setMenu(false); if (!voice) toggleVoice(); else if (say) { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); } }}
                  className={`block w-full text-left px-2 py-1 rounded cursor-pointer ${!kokoroVoice() && bestVoice?.name === v.name ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`}>
                  {v.name}{v.localService ? '' : ' (online)'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {say.strip && <AddStrip key={`s${say.key}`} s={say.strip} phone={phone} />}
    </div>,
    panel,
  );
}

// (it. 489, Julian) "multiplying is adding the same number a certain number of times", with our numbers: the terms come
// one by one, each with its count under it (yellow), then "= result" (blue). Many terms: the first three, "…", the last
function AddStrip({ s, phone }: { s: Strip; phone: boolean }): ReactElement {
  const many = s.count > 6;
  const ks = many ? [1, 2, 3, 0, s.count] : Array.from({ length: s.count }, (_, i) => i + 1);
  const at = (i: number) => ({ animationDelay: `${i * STRIP_STEP_MS}ms` });
  return (
    <div data-add-strip aria-hidden="true" className={`mt-2 w-fit max-w-[calc(100vw-2rem)] flex flex-wrap items-start gap-x-1.5 gap-y-1 rounded-xl border border-white/10 bg-[#101820]/90 px-3 py-2 font-black leading-none ${phone ? 'text-[1.25rem]' : 'text-[1.6rem]'}`}>
      {ks.map((k, i) => (
        <span key={i} className="flex items-start gap-1.5">
          {i > 0 && <span className="animate-strip-in text-zinc-400" style={at(i)}>+</span>}
          <span className="animate-strip-in flex flex-col items-center gap-1" style={at(i)}>
            <span className="text-zinc-100">{k ? s.term : '…'}</span>
            <span className={`flex items-center justify-center min-w-[1.3rem] h-[1.3rem] px-1 rounded-full text-[0.65rem] ${k ? 'bg-[#ffcc00] text-[#2a1f00]' : 'text-[#ffcc00]'}`}>{k || '…'}</span>
          </span>
        </span>
      ))}
      <span className="animate-strip-in text-[#4aa8ff]" style={at(ks.length)}>= {s.result}</span>
    </div>
  );
}
