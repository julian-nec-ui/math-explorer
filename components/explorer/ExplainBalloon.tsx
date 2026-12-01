"use client";

// The explanation balloon in Learning (Julian, it. 232): the words a board says at each step (explainSay), in the look of
// Show me how's balloon (rounded, cyan edge, a little glow, its pointer up under what it speaks of). One balloon: it
// grows slowly out of its pointer the first time, then slides to what each new step speaks of while its words fade in
// again. Under the lowest of the things it points at, kept inside the board area; on a phone narrower (and so taller).
// 🔊 reads it aloud (the browser's own voice; on / off remembered)

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainCurrentKey, explainSeeking, explainSubscribe, type Say } from '../math/explain';

const VOICE_KEY = 'math-explorer-voice';
// (Julian: less synthetic) the most natural English voice the browser has: the Premium / Enhanced / Natural / Neural
// ones first (macOS: downloadable in System Settings → Accessibility → Spoken Content → Manage Voices; Edge: "… Online
// (Natural)"), then Google's online voice in Chrome, then Samantha (Mac), then any other US one — never the novelty voices
const NOVELTY = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Grandma|Grandpa|Rocko|Fred|Ralph|Kathy/;
const voiceRank = (v: SpeechSynthesisVoice): number => {
  if (!/^en[-_]/i.test(v.lang) || NOVELTY.test(v.name)) return -1;
  const us = /en[-_]US/i.test(v.lang) ? 1 : 0;
  if (/Premium|Natural|Neural/i.test(v.name)) return 50 + us;
  if (/Enhanced/i.test(v.name)) return 40 + us;
  if (/^Google US English/i.test(v.name)) return 30;
  if (/^Google UK English Female/i.test(v.name)) return 25;
  if (/^(Samantha|Ava|Allison|Susan|Zoe|Evan|Nathan)/i.test(v.name)) return 20 + us;
  return 10 + us;
};
let bestVoice: SpeechSynthesisVoice | null = null;
const pickVoice = () => {
  const vs = window.speechSynthesis.getVoices().filter(v => voiceRank(v) >= 0).sort((a, b) => voiceRank(b) - voiceRank(a));
  bestVoice = vs[0] ?? null;
};
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}
const speak = (text: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  // (Julian heard old steps when only hovering a button: Chrome keeps what is asked before the page was ever clicked
  // and plays it at the first interaction. So nothing is asked before a real click on the page)
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (ua && !ua.hasBeenActive) return;
  if (!bestVoice) pickVoice();
  // (read as words: "−" and "=" said, not skipped)
  const u = new SpeechSynthesisUtterance(text.replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by '));
  if (bestVoice) u.voice = bestVoice;
  u.lang = bestVoice?.lang ?? 'en-US';
  // (a little slower than normal, for a child; the natural voices sound odd much slower)
  u.rate = bestVoice && /Google/.test(bestVoice.name) ? 0.9 : 0.88;
  u.pitch = 1.05;
  window.speechSynthesis.speak(u);
};
const hush = () => { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); };

// `side`: no room under them — the balloon stands to their right, its pointer to the left at height `py`
interface Pos { left: number; top: number; px: number; side: boolean; py: number }

export function ExplainBalloon({ viewRef }: { viewRef: RefObject<HTMLDivElement | null> }): ReactElement | null {
  const [say, setSay] = useState<Say | null>(null);
  useEffect(() => explainSubscribe(setSay), []);
  // a new balloon (after none) grows in again: `round` changes
  const [round, setRound] = useState(0);
  const had = useRef(false);
  useLayoutEffect(() => {
    if (say && !had.current) setRound(r => r + 1);
    had.current = !!say;
  }, [say]);

  const boxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const [phone, setPhone] = useState(false);
  // (Julian: no single word left alone on the last line) the balloon is made as narrow as it can be without taking
  // more lines: its lines come out even (and the text is balanced too, text-wrap: balance). Once per text and width
  const fitKey = useRef('');
  const fitWidth = (box: HTMLElement, key: number) => {
    const txt = box.querySelector<HTMLElement>('[data-say-text]');
    const k = `${key}|${window.innerWidth}|${window.innerHeight}|${getComputedStyle(box).maxWidth}|${getComputedStyle(box).fontSize}`;
    if (!txt || fitKey.current === k) return;
    fitKey.current = k;
    box.style.width = '';
    const full = box.offsetWidth, h0 = txt.offsetHeight;
    const lineH = parseFloat(getComputedStyle(txt).lineHeight) || 24;
    if (h0 < lineH * 1.5) return;
    let lo = Math.round(full * 0.35), hi = full;
    while (hi - lo > 2) {
      const mid = (lo + hi) >> 1;
      box.style.width = `${mid}px`;
      if (txt.offsetHeight > h0) lo = mid; else hi = mid;
    }
    box.style.width = `${hi}px`;
  };
  useLayoutEffect(() => {
    if (!say) { setPos(null); return; }
    // (drawn in the page's panel, not in the board area: on a phone the area ends right under the board, and the balloon
    // may then reach over the steps bar under it rather than cover the board)
    const measure = () => {
      const view = viewRef.current, box = boxRef.current, panel = view?.closest<HTMLElement>('[data-panel]');
      if (!view || !box || !panel) return;
      fitWidth(box, say.key);
      const shown = (els: Element[]) => els.filter(a => a.isConnected && !a.closest('[data-drum]')).map(a => a.getBoundingClientRect()).filter(r => r.width && r.height);
      // 'auto' (multiplication, division, fractions): the lit digits, under everything drawn
      // (a board that keeps the room for its rows still to come marks it data-say-room: the balloon goes under that room,
      // so it never covers a row about to be written)
      const drawn = say.anchors ? [] : shown([...view.querySelectorAll('.rounded-md.border-2, [data-opline], [data-say], [data-say-room]')]);
      let rs = say.anchors ? shown(say.anchors) : shown([...view.querySelectorAll('[data-variant="highlight"], [data-variant="ghostHighlight"], [data-say]')]);
      if (!rs.length) rs = drawn;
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
      const floor = Math.min(pr.height, window.innerHeight - pr.top) - box.offsetHeight - 8;
      const top = Math.max(vr.top - pr.top + 4, Math.min(want, floor));
      const w = box.offsetWidth;
      // (from the board area's left edge — the board may reach into its padding — but clear of the controls column when
      // that stands beside the balloon's height)
      const bh = box.offsetHeight;
      const col = document.querySelector('[data-controls]')?.getBoundingClientRect();
      const colClear = col && col.width && col.top < pr.top + top + bh && col.bottom > pr.top + top ? col.right - pr.left + 12 : -Infinity;
      const lo = Math.max(vr.left - pr.left + 4, colClear), hi = vr.right - pr.left - w - 8;
      let left = Math.round(Math.max(lo, Math.min(hi, x - w / 2)));
      let px = Math.round(Math.max(18, Math.min(w - 18, x - left)));
      let tp = top, side = false, py = 0;
      // (no room under them on a wide screen — it would cover digits: to their right instead, if it fits there)
      const sideLeft = Math.max(...(say.aside ? [...rs, ...drawn] : rs).map(r => r.right)) - pr.left + 18;
      if ((want > top + 2 || say.aside) && sideLeft <= hi && !window.matchMedia('(max-width: 47.99rem)').matches) {
        const cy = (Math.min(...rs.map(r => r.top)) + Math.max(...rs.map(r => r.bottom))) / 2 - pr.top;
        side = true;
        left = Math.round(sideLeft);
        tp = Math.max(vr.top - pr.top + 4, Math.min(cy - bh / 2, floor));
        py = Math.round(Math.max(14, Math.min(bh - 14, cy - tp)));
        px = 0;
      }
      const next: Pos = { left, top: Math.round(tp), px, side, py };
      setPos(p => (p && Math.abs(p.left - next.left) < 1 && Math.abs(p.top - next.top) < 1 && Math.abs(p.px - next.px) < 1 && p.side === next.side && Math.abs(p.py - next.py) < 1 ? p : next));
      setPhone(!window.matchMedia('(min-width: 48rem)').matches);
    };
    measure();
    // (again once the board has settled: a row coming in, the board rescaling)
    const t1 = window.setTimeout(measure, 350), t2 = window.setTimeout(measure, 1200);
    // (and while it stays: a row written during the step moves it down under that row)
    const tick = window.setInterval(measure, 700);
    window.addEventListener('resize', measure);
    // (the board area scrolling, or the page: it follows)
    const view = viewRef.current;
    view?.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true, capture: true });
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearInterval(tick); window.removeEventListener('resize', measure); view?.removeEventListener('scroll', measure); window.removeEventListener('scroll', measure, { capture: true }); };
  }, [say, viewRef]);

  // 🔊 (Julian's idea for children who can't read yet): reads each new balloon aloud while on
  const [voice, setVoice] = useState(false);
  useEffect(() => { try { setVoice(localStorage.getItem(VOICE_KEY) === '1'); } catch { /* storage unavailable */ } }, []);
  // Only a NEW step is read (Julian: nothing when coming back to the page, hovering or clicking elsewhere): what was
  // already shown when this balloon was made is not, nor is a step read twice. Turning 🔊 on reads the one shown now
  const spoken = useRef<number | null>(explainCurrentKey());
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  useEffect(() => {
    if (!say) { hush(); return; }
    if (spoken.current === say.key) return;
    spoken.current = say.key;
    if (voiceRef.current && !explainSeeking()) speak(say.text);
  }, [say]);
  // (nothing left over from an earlier page or explanation; silent when the page is hidden or left)
  useEffect(() => {
    hush();
    const onHide = () => { if (document.visibilityState === 'hidden') hush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', hush);
    return () => { hush(); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', hush); };
  }, []);
  const toggleVoice = () => {
    const v = !voice;
    setVoice(v);
    try { localStorage.setItem(VOICE_KEY, v ? '1' : '0'); } catch { /* storage unavailable */ }
    if (!v) hush();
    else if (say) { spoken.current = say.key; speak(say.text); }
  };

  const panel = viewRef.current?.closest<HTMLElement>('[data-panel]');
  if (!say || !panel) return null;
  const w = 16, h = w * 4 / 7 + 1;
  return createPortal(
    <div
      key={round}
      className="absolute z-40 animate-say-in"
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden', transformOrigin: `${pos?.px ?? 0}px 0px`,
        transition: 'left 1100ms cubic-bezier(0.45, 0, 0.25, 1), top 1100ms cubic-bezier(0.45, 0, 0.25, 1)' }}
    >
      <div ref={boxRef} role="status" aria-live="polite"
        className={`relative w-fit ${phone ? 'max-w-[min(15rem,calc(100vw-2.5rem))] text-[1.05rem]' : 'max-w-[26rem] text-[1.2rem]'} rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] pl-[0.8rem] pr-[2.4rem] py-[0.6rem] leading-snug font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
        {/* its pointer: the arrow up, centred under what it speaks of (as in Show me how) */}
        <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className="absolute overflow-visible" style={pos?.side
          // (to the right of what it speaks of: the same arrow, turned to point left)
          ? { left: 1 - h - (w - h) / 2, top: pos.py - h / 2, width: w, height: h, rotate: '-90deg', transition: 'top 1100ms cubic-bezier(0.45, 0, 0.25, 1)' }
          : { left: (pos?.px ?? 24) - w / 2, top: 1 - h, width: w, height: h, transition: 'left 1100ms cubic-bezier(0.45, 0, 0.25, 1)' }}>
          <polygon points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="#1c3440" />
          <polyline points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="none" stroke="rgba(165,243,252,0.9)" strokeWidth="1" strokeLinejoin="round" />
        </svg>
        <span key={say.key} data-say-text className="animate-text-in block [text-wrap:balance]">{say.text}</span>
        {/* 🔊 read aloud: on / off */}
        <button type="button" onClick={toggleVoice} aria-pressed={voice} title={voice ? 'Stop reading aloud' : 'Read aloud'} aria-label={voice ? 'Stop reading aloud' : 'Read aloud'}
          className={`absolute top-1.5 right-1.5 w-7 h-7 flex items-center justify-center rounded-full cursor-pointer transition-colors ${voice ? 'text-[#86efa3] bg-white/10' : 'text-zinc-400 hover:text-cyan-300'}`}>
          <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
            <path d="M2.5 6h2.5l3.5-3v10l-3.5-3h-2.5z" fill="currentColor" />
            {voice ? <path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 3.8a6 6 0 0 1 0 8.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              : <path d="M10.5 6l3 4M13.5 6l-3 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
          </svg>
        </button>
      </div>
    </div>,
    panel,
  );
}
