"use client";

// The explanation balloon in Learning (Julian, it. 232): the words a board says at each step (explainSay), in the look of
// Show me how's balloon (rounded, cyan edge, a little glow, its pointer up under what it speaks of). One balloon: it
// grows slowly out of its pointer the first time, then slides to what each new step speaks of while its words fade in
// again. Under the lowest of the things it points at, kept inside the board area; on a phone narrower (and so taller).
// 🔊 reads it aloud (the browser's own voice; on / off remembered)

// (it. 335) The voice itself is in voice.ts, its buttons in VoiceControls.tsx

import { KeyIcon } from '../ui/KeyIcon';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactElement, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainAddTaken, explainTakeFade, explainBalloonMounted, explainCurrentKey, explainHold, explainShown, explainSeeking, explainSpeaking, explainSubscribe, explainVoice, type Say } from '../math/explain';
import { unblockKokoro, bestVoice, englishVoices, getProg, hush, KOKORO_VOICES, kokoroListeners, kokoroState, kokoroSupported, kokoroVoice, loadKokoro, loadKokoroSoon, pickVoice, playing, sentences, SETTLE_MS, speak, speakMore, subscribeProg, voiceResume, setVoiceOnly, useVoiceOnly, VOICE_KEY, VOICE_NAME_KEY, voiceDone } from './voice';
import { ROUND, SilentNote, SpeakerToggle, Tip, VoiceOnly, WordsToggle } from './VoiceControls';
import { pauseState } from '../math/timing';
import { AddStrip } from './AddStrip';
import { VoiceDock } from './VoiceDock';
import { WandPointer } from './WandPointer';
// (it. 451, Julian) a colour's name in the words written in its colour ("P (blue)", "the green arrow")
import { colorOf, keepP } from '../testing/pics/probPics';

// (it. 494, refactor) where it goes — Pos, barsTop, placeBalloon — is in ./balloonPlace.ts
import { barsTop, placeBalloon, type Pos } from './balloonPlace';
import { fracLine, fracNodes } from '../math/inlineFrac';
// (it. 447) the tour's Aa demonstration: the balloon keeps its place while it changes size
export const AWAY_TEXT = 'Welcome back! Press Resume, and we go on from where we stopped.';
const placeHold = { on: false };
export const balloonHold = (on: boolean): void => { placeHold.on = on; };
// (it. 987, Julian) `steps`: the explanation's lines (Learning) — the last balloon ("Done! …") offers a Summary of them
export function ExplainBalloon({ viewRef, steps }: { viewRef: RefObject<HTMLDivElement | null>; steps?: string[] }): ReactElement | null {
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
  // (it. 604, Julian: the balloon went, stopped, then went on — "glitch-uri") it glides by itself, frame by frame, to
  // where it has to be (a critically damped spring): when its place changes again on the way (the board still settling:
  // measured again at 0.35 s, 1.2 s, …) it keeps its speed and simply heads for the new place — no CSS transition
  // starting over from standstill each time. The arrow glides the same way. A new balloon, or one leaving / reaching the
  // docked place, is put there at once
  const arrowRef = useRef<SVGSVGElement>(null);
  const slide = useRef({ el: null as HTMLDivElement | null, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, tx: 0, ty: 0, ta: 0, mode: '', dock: false, raf: 0, t: 0 });
  useLayoutEffect(() => {
    const g = slide.current, el = lastEl.current;
    if (!pos || !el) return;
    const mode = pos.side ? 'side' : pos.up ? 'up' : 'down';
    const ta = pos.side ? pos.py : pos.px;
    const snap = g.el !== el || pos.dock || g.dock;
    g.tx = pos.left; g.ty = pos.top; g.ta = ta; g.dock = !!pos.dock;
    const arrow = () => {
      const ar = arrowRef.current;
      if (!ar) return;
      // (the arrow: 16 wide, 16·4/7+1 high — see its svg)
      const aw = 16, ah = aw * 4 / 7 + 1;
      if (g.mode === 'side') { ar.style.top = `${g.a - ah / 2}px`; ar.style.left = `${1 - ah - (aw - ah) / 2}px`; } else { ar.style.left = `${g.a - aw / 2}px`; ar.style.top = g.mode === 'up' ? '' : `${1 - ah}px`; }
    };
    const put = () => { el.style.left = `${g.x}px`; el.style.top = `${g.y}px`; arrow(); };
    if (snap) {
      cancelAnimationFrame(g.raf); g.raf = 0;
      g.el = el; g.x = g.tx; g.y = g.ty; g.a = ta; g.vx = g.vy = g.va = 0; g.mode = mode;
      put();
      return;
    }
    if (g.mode !== mode) { g.mode = mode; g.a = ta; g.va = 0; }
    if (g.raf) return;
    // one step of a critically damped spring (as Unity's SmoothDamp): `st` about the time to get there
    const damp = (cur: number, to: number, v: number, st: number, dt: number): [number, number] => {
      const om = 2 / st, x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const ch = cur - to, tmp = (v + om * ch) * dt;
      return [to + (ch + tmp) * e, (v - om * tmp) * e];
    };
    g.t = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - g.t) / 1000));
      g.t = now;
      // (out of the times table's way: quicker, as before)
      const st = now < fastUntil.current ? 0.16 : 0.3;
      [g.x, g.vx] = damp(g.x, g.tx, g.vx, st, dt);
      [g.y, g.vy] = damp(g.y, g.ty, g.vy, st, dt);
      [g.a, g.va] = damp(g.a, g.ta, g.va, st, dt);
      const still = Math.abs(g.x - g.tx) < 0.3 && Math.abs(g.y - g.ty) < 0.3 && Math.abs(g.a - g.ta) < 0.3 && Math.abs(g.vx) + Math.abs(g.vy) + Math.abs(g.va) < 6;
      if (still) { g.x = g.tx; g.y = g.ty; g.a = g.ta; g.vx = g.vy = g.va = 0; }
      if (g.el?.isConnected) put();
      g.raf = still || !g.el?.isConnected ? 0 : requestAnimationFrame(step);
    };
    g.raf = requestAnimationFrame(step);
  }, [pos, round]);
  useEffect(() => () => cancelAnimationFrame(slide.current.raf), []);
  const [phone, setPhone] = useState(false);
  // (it. 507, Julian) a phone: the repeated addition right under the line under the numbers (not at the bottom, under
  // the balloon — the child looks up there), the balloon under it; where it stands on the panel
  const [stripAt, setStripAt] = useState<{ left: number; top: number; maxW: number } | null>(null);
  // (it. 507) a phone's times table popping up: the balloon slides out of its way quicker than its usual glide
  const fastUntil = useRef(0);
  const dodging = useRef(false);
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
    // (it. 1077) the last one: never narrower than Summary beside the round buttons
    const sum = box.querySelector<HTMLElement>('.mx-summary-btn');
    if (sum) hi = Math.max(hi, sum.offsetWidth + 56);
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
      const ph = !window.matchMedia('(min-width: 48rem)').matches || (window.matchMedia('(min-width: 48rem) and (max-height: 37.49rem)').matches && !!view.querySelector('[data-say-narrow], [data-say-left]'));
      const prr = panel.getBoundingClientRect();
      // (it. 507) a phone: the repeated addition under the operands' line, and the balloon under it
      let minTop: number | undefined;
      if (ph && say.strip) {
        const ln = view.querySelector('[data-opline]')?.getBoundingClientRect();
        if (ln && ln.width) {
          const left = Math.max(6, ln.left - prr.left - 4), top = ln.bottom - prr.top + 10;
          setStripAt(p => (p && Math.abs(p.left - left) < 1 && Math.abs(p.top - top) < 1 ? p : { left, top, maxW: window.innerWidth - prr.left - left - 6 }));
          const st = panel.querySelector<HTMLElement>('[data-add-strip][data-under]');
          if (st) minTop = st.getBoundingClientRect().bottom - prr.top + 18;
        }
      } else setStripAt(null);
      const placed = placeBalloon(say, view, box, panel, minTop);
      if (!placed) return;
      const { pr, bh } = placed;
      let next: Pos = placed.pos;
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
        // (it. 1078) a phone on its side: it moves only if a row written meanwhile came under it, to the place that covers less
        if (placed.cost && !placeHold.on) {
          if (placed.cost(held.left, held.top) > placed.cost(next.left, next.top) + 150) { lk.base = { pos: next, sx: view.scrollLeft, sy: view.scrollTop }; Object.assign(held, { up: false }, next); }
        } else if (!placeHold.on && next.top > held.top + 2) { b.pos = { ...b.pos, top: b.pos.top + (next.top - held.top) }; held.top = next.top; }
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
      // (it. 507, Julian) a phone's times table popping up (the multiplication sets the flag before it opens): the
      // balloon slides left, out of its way, its arrow still over what it speaks of when it can
      const dodge = document.documentElement.dataset.ttDodge !== undefined;
      if (dodge !== dodging.current) { dodging.current = dodge; fastUntil.current = performance.now() + 1500; }
      if (dodge) {
        const tr = document.querySelector('.tt-pop')?.getBoundingClientRect();
        if (tr && tr.width) {
          // (closed, it stands 1.5rem lower than when open; and the balloon grows as its words come — 80px of room for that)
          const open = !!document.querySelector('.tt-pop.tt-open');
          const tTop = tr.top - (open ? 0 : 1.5 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
          const bl = pr.left + next.left, btp = pr.top + next.top;
          if (bl + bw > tr.left - 8 && btp < tr.bottom && btp + bh + 80 > tTop) {
            const l1 = Math.max(Math.round(6 - pr.left), Math.round(tr.left - 8 - bw - pr.left));
            next = next.side ? { ...next, left: l1 } : { ...next, left: l1, px: Math.max(14, Math.min(bw - 14, next.px + (next.left - l1))) };
          }
        }
      }
      setPos(p => (p && Math.abs(p.left - next.left) < 1 && Math.abs(p.top - next.top) < 1 && Math.abs(p.px - next.px) < 1 && p.side === next.side && !!p.up === !!next.up && !!p.dock === !!next.dock && !!p.nop === !!next.nop && Math.abs(p.py - next.py) < 1 ? p : next));
      // (it. 379) narrow on a phone — and on a phone held sideways when the board asks for it (data-say-narrow: Probabilities,
      // its picture on the left, the balloon beside it — the screen is too low for one under the other; it. 1077: the wide cards
      // too, data-say-left: a one-line balloon did not fit beside the card and lay over it)
      setPhone(!window.matchMedia('(min-width: 48rem)').matches || (window.matchMedia('(min-width: 48rem) and (max-height: 37.49rem)').matches && !!view.querySelector('[data-say-narrow], [data-say-left]')));
    };
    measure();
    // (again once the board has settled: a row coming in, the board rescaling)
    const t1 = window.setTimeout(measure, 350), t2 = window.setTimeout(measure, 1200);
    // (and while it stays: a row written during the step moves it down under that row)
    const tick = window.setInterval(measure, 700);
    // (a new window size: it finds its place again)
    const resized = () => { lockRef.current = { key: lockRef.current.key, t: performance.now() }; measure(); };
    window.addEventListener('resize', resized);
    // (it. 507: the multiplication asks for a new look — the times table about to pop up)
    window.addEventListener('mx-balloon-measure', measure);
    // (the board area scrolling, or the page: it follows)
    const view = viewRef.current;
    view?.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true, capture: true });
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearInterval(tick); window.removeEventListener('resize', resized); window.removeEventListener('mx-balloon-measure', measure); view?.removeEventListener('scroll', measure); window.removeEventListener('scroll', measure, { capture: true }); };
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
    let t = 0;
    const look = () => {
      // (it. 1074) a phone: the subject's choices are still folding away — everything is still going up: look again after it
      if (document.querySelector('.mxr-fold')?.getAnimations().length) { t = window.setTimeout(look, 350); return; }
      const b = boxRef.current?.getBoundingClientRect();
      if (pauseState.paused || !b || !b.height || document.documentElement.scrollHeight <= window.innerHeight + 2) return;
      const floor = Math.min(window.innerHeight, barsTop()) - 8;
      if (b.bottom > floor) window.scrollBy({ top: Math.min(b.bottom - floor, Math.max(0, b.top - 8)), behavior: 'smooth' });
      else if (b.top < 0) window.scrollBy({ top: b.top - 8, behavior: 'smooth' });
      // (it. 1078) a small upright phone, a card with words under its picture: held up by the screen's foot it lay over the last line — the
      // page goes up by that much, and the balloon under the line
      const card = b.bottom > floor - 6 && window.innerWidth < window.innerHeight ? viewRef.current?.querySelector('[data-say-left]:not([data-say-wand])') : null;
      if (card && b.bottom <= floor + 1) {
        const last = Math.max(...[...card.querySelectorAll('p, span')].filter(e => e.checkVisibility({ opacityProperty: true })).map(e => e.getBoundingClientRect().bottom));
        if (last + 14 > b.top) window.scrollBy({ top: last + 14 - b.top, behavior: 'smooth' });
      }
    };
    t = window.setTimeout(look, SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [sayKey]);
  const pending = useRef<number | null>(null);
  useEffect(() => {
    const it = incoming;
    if (!it) { hush(); pending.current = null; setSay(null); return; }
    // (the words added during the step, explainAdd: said as they come)
    if (spoken.current === it.key) {
      explainAddTaken(); // (it. 604: from here the voice knows of them — see explainAdd)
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
  const dockRef = useRef<HTMLDivElement>(null);
  // (the dock's own box: never `boxRef` — the balloon's placing, fitting and page-scrolling work on that one, and on a
  // fixed box they scrolled the page at every step while the wand scrolled it back)
  const dockBox = useRef<HTMLDivElement>(null);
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
    else if (say && !mutePaused && !pauseState.paused) { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); }
  };

  // (it. 365, Julian) Voice only here too, as in the lessons: Aa hides the words while the voice reads them (the same
  // setting for the whole app); Say it again reads the step once more
  // (it. 449, Julian) the voice and the words are separate: the speaker only turns the voice off / on, Aa only hides /
  // shows the words. Both off — nothing left to follow —: the explanation pauses (useExplanation, 'mx-silent') and the
  // balloon says how to go on; either one back on: the current step again from its beginning
  const hideWords = only;
  const silent = only && !voice;
  const [mutePaused, setMutePaused] = useState(false);
  // (it. 996, Julian: "to gain room") the balloon folds into a small chip — the speaker that moves with the voice and a
  // triangle; the triangle opens it again (remembered for the whole app). Never while it has to tell something (paused
  // away, voice and words both off)
  const [mini, setMini] = useState(() => { try { return localStorage.getItem('math-explorer-balloon-mini') === '1'; } catch { return false; } });
  const toggleMini = () => { keepSize(); setMenu(false); setMini(m => { const n = !m; try { localStorage.setItem('math-explorer-balloon-mini', n ? '1' : '0'); } catch { /* storage unavailable */ } return n; }); };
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
  }, [hideWords, silent, away, mini]);
  useEffect(() => () => window.clearTimeout(glide.current), []);
  // (the size it has when Aa is pressed: where the glide starts from)
  const toggleWords = () => { keepSize(); setVoiceOnly(!hideWords); };
  useEffect(() => { window.dispatchEvent(new CustomEvent('mx-silent', { detail: { silent } })); }, [silent, say?.key]);
  const [replay, setReplay] = useState<number | null>(null);
  const replayNo = useRef(0);
  useEffect(() => {
    const onPaused = (e: Event) => setMutePaused(!!(e as CustomEvent<{ paused: boolean }>).detail?.paused);
    window.addEventListener('mx-silent-paused', onPaused);
    return () => window.removeEventListener('mx-silent-paused', onPaused);
  }, []);
  // (it. 393, Julian: "nu vreau să auzim it's done") said again without the "Done!" in front of the last step's result
  const sayAgain = () => {
    if (!say) return; hush(); spoken.current = say.key; spokenParts.current = say.parts.length; void speak(say.text.replace(/^Done!\s*/, ''), say.key);
    // (it. 1000, Julian) Summary is away while it is said again, back once it has been said
    const n = ++replayNo.current;
    setReplay(say.key);
    void voiceDone().then(() => { if (n === replayNo.current) setReplay(null); });
  };
  const panel = viewRef.current?.closest<HTMLElement>('[data-panel]');
  if (!say || !panel) return null;
  const small = mini && !away && !silent;
  // (it. 996) the fold / open button: a triangle in a ring, a little bigger than the voice menu's arrow
  const foldBtn = (
    <button type="button" onMouseEnter={onBtnEnter} onClick={() => { releaseBtn(); toggleMini(); }} aria-label={small ? 'Open the balloon' : 'Make the balloon small'} aria-expanded={!small}
      className={`group relative w-7 h-7 flex items-center justify-center rounded-full ${ROUND} cursor-pointer text-cyan-200 transition-[background-color,scale] duration-200 hover:scale-115 hover:bg-white/10`}>
      <svg viewBox="0 0 12 12" className={`w-3.5 h-3.5 transition-transform duration-300 ${small ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M3.5 2.2 9.3 6 3.5 9.8z" fill="currentColor" /></svg>
      <Tip>{small ? 'Open the balloon' : 'Make it small'}</Tip>
    </button>
  );
  const words = (
    <span key={say.key} data-say-text className="animate-text-in block [text-wrap:balance] [[data-voice-dock]_&]:[text-wrap:wrap]">
      {/* (the words added during the step fade in as they come) */}
      {say.parts.flatMap((part, j) => sentences(part).map((t, i) => ({ t, k: `${j}-${i}`, fresh: j > 0 && i === 0 })))
        .map(({ t, k, fresh }, n) => {
          // (it. 290) each word underlined once said (the one being said brighter), sentence by sentence
          let wi = 0;
          const mark = (i: number) => (!talk || !pg || pg.key !== say.key || n > pg.s ? '' : n < pg.s || i < pg.w ? 'said' : i === pg.w ? 'saying' : '');
          return (
            <span key={k} className={`${phone ? 'block [[data-voice-dock]_&]:inline' : ''} ${fresh ? 'animate-text-in' : ''}`}>{n ? ' ' : ''}
              {keepP(t).split(/(\s+)/).map((piece, j) => { if (!piece || /^\s+$/.test(piece)) return piece; const col = colorOf(piece.replace(/[^a-z]/gi, '')); return <span key={j} className={`say-w ${mark(wi++)} ${col ? 'font-black' : ''}`} style={col ? { color: col } : undefined}>{fracNodes(piece)}</span>; })}
            </span>
          );
        })}
    </span>
  );
  // (it. 997, Julian) a board where the teacher's wand points (data-say-wand): no balloon moving about — the wand shows
  // what is said, and the voice's buttons wait in a box that folds and can be dragged
  // (not the How-to-use tour's own balloons — `free` —: they stand by the control they speak of)
  if (!say.free && viewRef.current?.querySelector('[data-say-wand]')) {
    const openMenu = () => { releaseBtn(); setVoices(englishVoices()); setMenu(m => !m); };
    const chooser = (name: string, kok: boolean) => {
      try { localStorage.setItem(VOICE_NAME_KEY, name); } catch { /* storage unavailable */ }
      if (kok) { unblockKokoro(); void loadKokoro(); } else pickVoice();
      setMenu(false);
      if (!voice) toggleVoice(); else { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); }
    };
    const item = (on: boolean) => `block w-full text-left px-2 py-1 rounded cursor-pointer ${on ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`;
    return (
      <>
        {!away && !silent && <WandPointer viewRef={viewRef} sayKey={say.key} sentences={say.parts.flatMap(p => sentences(p))} talk={talk} dockRef={dockRef} />}
        <VoiceDock dockRef={dockRef} boxRef={dockBox} small={small} corner={foldBtn} onEnter={onBoxEnter}>
          {small ? (
            <span key="mini" className="flex"><span hidden data-said-text={say.text} /><SpeakerToggle k={say.key} on={voice} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleVoice(); }} /></span>
          ) : (
            <div className="flex flex-col gap-2 min-w-[min(18.7rem,calc(100vw-3rem))] animate-text-in">
              <span hidden data-said-text={say.text} />
              {away ? <span data-no-pause className="max-w-[18rem] text-[0.95rem] leading-snug">{AWAY_TEXT}</span>
                : silent ? <span data-no-pause className="max-w-[18rem] text-[0.92rem] leading-[1.9] text-zinc-200"><SilentNote paused={mutePaused} onSpeaker={() => { releaseBtn(); toggleVoice(); }} onWords={() => { releaseBtn(); toggleWords(); }} /></span>
                : !hideWords && <DockWords>{words}</DockWords>}
              {!away && !silent && (
                <div className="flex items-center justify-between gap-2">
                  {/* (it. 1003, Julian) Say it again: the whole explanation over, from the beginning; Stop beside it */}
                  <VoiceOnly noSpeaker row k={say.key} say={() => { hush(); window.dispatchEvent(new CustomEvent('mx-say-restart')); }} />
                  <button type="button" data-say-stop onClick={() => window.dispatchEvent(new CustomEvent('mx-say-stop'))} className="mx-vbtn mxk mxk-st">
                    <KeyIcon n="stop" />
                    Stop
                  </button>
                </div>
              )}
              <div className="relative min-h-8">
                {steps && <Summary key="sum" steps={steps} onEnter={onBtnEnter} ready={steps.length > 1 && /^Done/.test(say.text)} />}
                {/* (it. 1013, Julian) the three round buttons the same distance apart, the last one under Stop's right end (Summary's
                    place kept from the start, so they never move) */}
                <div ref={menuBox} className="absolute top-0.5 left-[6.7rem] right-0 flex items-center justify-between"><i aria-hidden="true" />
                  <SpeakerToggle k={say.key} on={voice} pulse={silent} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleVoice(); }} />
                  <WordsToggle hidden={hideWords} pulse={silent} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleWords(); }} />
                  <button type="button" onMouseEnter={onBtnEnter} onClick={openMenu} aria-expanded={menu} aria-label="Choose the voice"
                    className={`group relative w-7 h-7 flex items-center justify-center rounded-full ${ROUND} cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${voice ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
                    <svg viewBox="0 0 10 10" className={`w-3.5 h-3.5 transition-transform duration-200 ${menu ? '' : 'rotate-180'}`} aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {!menu && <Tip>Choose the voice</Tip>}
                  </button>
                  {menu && (
                    <div role="menu" className={`absolute ${(menuBox.current?.getBoundingClientRect().right ?? 999) < 270 ? 'left-0' : 'right-0'} bottom-[calc(100%+0.5rem)] z-50 max-h-[min(16rem,50vh)] w-max min-w-[11rem] max-w-[min(18rem,calc(100vw-2rem))] overflow-auto rounded-lg border border-cyan-400/40 bg-[#14232c] p-1 text-[0.8rem] font-medium shadow-[0_8px_20px_rgba(0,0,0,0.5)] animate-pop-in`}>
                      {kokoroSupported() && <div className="px-2 pt-1 pb-0.5 text-[0.7rem] uppercase tracking-wider text-cyan-400/80">Natural voices{kState === 'loading' ? ' — loading…' : kState === 'failed' ? ' — could not load' : ''}</div>}
                      {kokoroSupported() && KOKORO_VOICES.map(v => <button key={v.id} type="button" role="menuitemradio" aria-checked={kokoroVoice() === v.id} onClick={() => chooser(`kokoro:${v.id}`, true)} className={item(kokoroVoice() === v.id)}>{v.label}</button>)}
                      <div className="px-2 pt-2 pb-0.5 text-[0.7rem] uppercase tracking-wider text-zinc-500">{"This device's voices"}</div>
                      {voices.map(v => <button key={v.name} type="button" role="menuitemradio" aria-checked={!kokoroVoice() && bestVoice?.name === v.name} onClick={() => chooser(v.name, false)} className={item(!kokoroVoice() && bestVoice?.name === v.name)}>{v.name}{v.localService ? '' : ' (online)'}</button>)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </VoiceDock>
      </>
    );
  }
  const w = 16, h = w * 4 / 7 + 1;
  const balloon = createPortal(
    <div
      key={round}
      ref={el => { if (el) lastEl.current = el; }}
      onMouseEnter={onBoxEnter}
      className="absolute z-40 animate-say-in"
      // (it. 604: left / top are set by its glide — see `slide` —, not here)
      style={{ visibility: pos ? 'visible' : 'hidden', transformOrigin: pos?.dock ? '50% 50%' : `${pos?.px ?? 0}px 0px` }}
    >
      <div ref={boxRef} data-explain-box role="status" aria-live="polite"
        className={`relative w-fit ${phone ? (say.free ? 'max-w-[calc(100vw-2rem)] text-[1.05rem]'  : 'max-w-[min(15rem,calc(100vw-2.5rem))] text-[1.05rem]') : 'max-w-[30rem] text-[1.2rem]'} rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] ${small ? 'p-1' : `pl-[0.8rem] ${phone ? 'pr-[2.4rem] py-[0.6rem]' : 'pr-[2.7rem] py-[0.6rem]'} min-h-[5.6rem]`} leading-snug font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
        {/* its pointer: the arrow up, centred under what it speaks of (as in Show me how) */}
        <svg ref={arrowRef} aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className={`absolute overflow-visible ${pos?.dock || pos?.nop ? 'hidden' : ''}`} style={pos?.side
          // (to the right of what it speaks of: the same arrow, turned to point left)
          // (it. 604: where along its side — left, or top when turned — is set by the balloon's glide)
          ? { width: w, height: h, rotate: '-90deg' }
          : pos?.up
            // (above what it speaks of: the arrow at the bottom, pointing down)
            ? { bottom: 1 - h, width: w, height: h, rotate: '180deg' }
            : { width: w, height: h }}>
          <polygon points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill={pos?.up ? '#14232c' : '#1c3440'} />
          <polyline points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="none" stroke="rgba(165,243,252,0.9)" strokeWidth="1" strokeLinejoin="round" />
        </svg>
        {/* (Julian) on a phone each sentence on its own line ("2 × 8 = 16." / "Write 6, carry 1."): narrow and tall; on a
            tablet or desktop they follow each other, on one line when they fit */}
        {small ? (
          <span key="mini" className="flex items-center gap-1">
            <SpeakerToggle k={say.key} on={voice} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleVoice(); }} />
            {foldBtn}
          </span>
        ) : away ? (
          <span key="away" data-no-pause className="animate-text-in flex items-center min-h-[4.4rem] max-w-[19rem] text-[0.95em] text-zinc-100">
            {AWAY_TEXT}
          </span>
        ) : silent ? (
          <span key="silent" data-no-pause className="animate-text-in flex items-center min-h-[4.4rem] max-w-[19rem] text-[0.92em] leading-[1.9] text-zinc-200">
            <span><SilentNote paused={mutePaused} onSpeaker={() => { releaseBtn(); toggleVoice(); }} onWords={() => { releaseBtn(); toggleWords(); }} /></span>
          </span>
        ) : hideWords ? <span key={`o${say.key}`} className="flex items-center min-h-[4.4rem]"><VoiceOnly noSpeaker k={say.key} say={sayAgain} /></span> : (
        words
        )}
        {/* (it. 987, Julian) the last balloon: Summary opens the whole worked solution, numbered, the result in gold (it
            scrolls in the balloon when long); only in Learning, only here — no copy, no export */}
        {!small && !away && !silent && steps && /^Done/.test(say.text) && steps.length > 1 && <Summary key={`sum${say.key}`} steps={steps} onEnter={onBtnEnter} away={replay === say.key} />}
        {/* (it. 996) open: the fold button sits on the balloon's top-left corner, half outside it — over no word */}
        {!small && !away && !silent && <span className="absolute -top-3 -left-3 z-10 rounded-full bg-[#14232c] shadow-[0_2px_6px_rgba(0,0,0,0.5)]">{foldBtn}</span>}
        {/* 🔊 read aloud: on / off */}
        {/* 🔊 and, right after it, ▾ the voice menu (Julian: the arrow on the right, twice as big, the speaker's colour, so
            it reads as belonging to it; both light up under the pointer; their names show after 0.3 s). On a phone they
            have their own row at the bottom (the balloon one line taller) */}
        {/* (it. 446, Julian) one under the other on the right: the speaker (on / off), ▾ the voices, Aa the words */}
        <div ref={menuBox} className={`absolute flex flex-col items-center gap-0 top-1 right-1 ${small ? 'hidden' : ''}`}>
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
                    onClick={() => { try { localStorage.setItem(VOICE_NAME_KEY, `kokoro:${v.id}`); } catch { /* storage unavailable */ } unblockKokoro(); void loadKokoro(); setMenu(false); if (!voice) toggleVoice(); else if (say) { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); } }}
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
      {say.strip && !phone && <AddStrip key={`s${say.key}`} s={say.strip} phone={phone} />}
    </div>,
    panel,
  );
  // (it. 507, Julian) a phone: the repeated addition under the operands' line, on its own
  const strip = say.strip && phone && stripAt
    ? createPortal(<div className="absolute z-30" style={{ left: stripAt.left, top: stripAt.top, maxWidth: stripAt.maxW }}><AddStrip key={`s${say.key}`} s={say.strip} phone under /></div>, panel)
    : null;
  return <>{balloon}{strip}</>;
}

// (it. 1013, Julian) the words in the voice's box: the whole width used; the box grows softly for more lines and softly back
function DockWords({ children }: { children: ReactNode }): ReactElement {
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const m = () => setH(el.offsetHeight);
    m();
    const ro = new ResizeObserver(m);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="max-h-[30vh] overflow-x-hidden overflow-y-auto [scrollbar-width:none] w-[18.7rem] max-w-full" style={{ height: h ?? undefined, transition: 'height .55s cubic-bezier(.4,0,.2,1)' }}>
      <div ref={inner} className="text-[0.95rem] leading-snug pb-px">{children}</div>
    </div>
  );
}

// (it. 987) the Summary in the last balloon: a button (the dark cyan metal, its sides soft) and the steps, opening smoothly
function Summary({ steps, onEnter, ready = true, away = false }: { steps: string[]; onEnter: () => void; ready?: boolean; away?: boolean }): ReactElement {
  const [open, setOpen] = useState(false);
  if (away && open) setOpen(false);
  const lines = steps.map(l => l.replace(/^Step \d+:\s*/, ''));
  return (
    <div className={`mt-2.5 pr-7 text-[0.78em] [[data-voice-dock]_&]:mt-0 [[data-voice-dock]_&]:pr-0 ${away ? 'invisible' : ''}`}>
      <button type="button" onMouseEnter={onEnter} onClick={() => setOpen(o => !o)} disabled={!ready} aria-expanded={open && ready} title={ready ? undefined : 'When the explanation ends'} className="mx-summary-btn mxk mxk-su">
        <KeyIcon n="list" />
        {open && ready ? 'Hide summary' : 'Summary'}
      </button>
      <div className={`mx-summary ${open && ready ? 'is-open' : ''}`} aria-hidden={!(open && ready)}>
        <ol>
          {lines.map((l, i) => <li key={i} className={i === lines.length - 1 && /^Done/.test(l) ? 'is-result' : ''}>{fracLine(l)}</li>)}
        </ol>
      </div>
    </div>
  );
}
