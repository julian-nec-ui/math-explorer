"use client";

// 🔊 and ▾ the voice menu (moved out of ExplainBalloon.tsx, it. 335 — unchanged), and the buttons' small name tip

import { KeyIcon } from '../ui/KeyIcon';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactElement, type RefObject } from 'react';

import { createPortal } from 'react-dom';
import { explaining, pauseState, subscribePause } from '../math/timing';
import { kokoroCrashed, unblockKokoro, useVoiceOn, bestVoice, englishVoices, KOKORO_VOICES, kokoroListeners, kokoroState, kokoroSupported, kokoroVoice, loadKokoro, pickVoice, setVoiceOn, setVoiceOnly, useVoiceHeld, useVoiceOnly, useVoiceSound, useVoiceProg, useVoiceWaiting, voicePause, voiceResume, VOICE_NAME_KEY } from './voice';

// 🔊 and ▾ the voice menu, as on Learning's balloon (`onPicked`: a voice chosen — say the words again)
// (`words`, it. 344: also the Aa button — the words shown, or voice only; where a balloon can hide its words)
// (it. 450, Julian) the speaker and Aa each in a little round box of its own — always shown, not only under the pointer —
// so the drawings in "Paused. To resume, click 🔊 or Aa" look just like them; while both are off the two pulse gently
export const ROUND = 'border border-cyan-400/35 bg-white/[0.06]';
const RING = 'animate-[voiceBtnRing_1.6s_ease-in-out_infinite]';
const AaGlyph = ({ crossed = false }: { crossed?: boolean }) => (
  <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
    <text x="8" y="11.6" textAnchor="middle" fontSize="10" fontWeight="800" fill="currentColor" fontFamily="system-ui, sans-serif">Aa</text>
    {/* (it. 346, Julian: "not allowed" in red, as on the speaker) */}
    {crossed && <path d="M2.5 13.5 13.5 2.5" stroke="#ff4d4d" strokeWidth="1.8" strokeLinecap="round" />}
  </svg>
);
// Aa: the words shown, or voice only (the same button in the explanation's balloon, the lessons, Try it, Show me)
export function WordsToggle({ hidden, onToggle, onEnter, pulse = false }: { hidden: boolean; onToggle: () => void; onEnter?: () => void; pulse?: boolean }): ReactElement {
  return (
    <button type="button" data-words-toggle {...(pulse ? { 'data-no-pause': '' } : {})} onMouseEnter={onEnter} onClick={onToggle} aria-pressed={!hidden} aria-label={hidden ? 'Show the words' : 'Voice only'}
      className={`group relative w-7 h-7 flex items-center justify-center rounded-full ${ROUND} ${pulse ? RING : ''} cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 text-zinc-300`}>
      <AaGlyph crossed={hidden} />
      <Tip>{hidden ? 'Show the words' : 'Voice only'}</Tip>
    </button>
  );
}
// (it. 450) the voice and the words both off: what the balloon says instead, with the two buttons drawn in it as they
// look on — and they work, pressed there too. `paused`: something was going on and now waits
export function SilentNote({ paused, onSpeaker, onWords }: { paused: boolean; onSpeaker: () => void; onWords: () => void }): ReactElement {
  const btn = `inline-flex align-middle w-7 h-7 -my-1 mx-0.5 items-center justify-center rounded-full ${ROUND} text-zinc-300 cursor-pointer transition-[background-color,scale] duration-200 hover:scale-115 hover:bg-white/10`;
  return (
    <span data-silent data-no-pause className="inline">
      {paused ? 'Paused. To resume, ' : 'My voice and the words are off. '}
      {/* (the two drawings and their words kept on one line) */}
      <span className="whitespace-nowrap">{paused ? 'click ' : 'Click '}<button type="button" className={btn} onClick={onSpeaker} aria-label="Turn on the voice">
        <svg viewBox="0 0 19 18" className="h-[1.15rem] w-[1.214rem] shrink-0 overflow-visible" aria-hidden="true">
          <path d="M1 6.5h3l4-3.5v12l-4-3.5h-3z" fill="#a5f3fc" />
          {VU.slice(0, 3).map((c, j) => <path key={j} d={ARC(3.2 + j * 2.45)} fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" />)}
        </svg>
      </button>
      {' or '}
      <button type="button" className={btn} onClick={onWords} aria-label="Turn on the words"><AaGlyph /></button>.</span>
    </span>
  );
}

export function VoiceControls({ on, onPicked, up = false, className = '', words = false, menuOnly = false }: { on: boolean; onPicked?: () => void; up?: boolean; className?: string; words?: boolean; /** (it. 1172) which voice, nothing else: a window that always speaks */ menuOnly?: boolean }): ReactElement {
  const only = useVoiceOnly();
  // (it. 1198, Julian: "it doesn't pulse any more") while a voice speaks, waves leave the speaker and grow: .mx-spk
  const talks = useVoiceSound() && on;
  const [menu, setMenu] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [kState, setKState] = useState(kokoroState);
  useEffect(() => { const f = () => setKState(kokoroState); kokoroListeners.add(f); return () => { kokoroListeners.delete(f); }; }, []);
  const box = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [flip, setFlip] = useState(false);
  // (the menu is drawn on top of the whole page — in a portal, placed by the buttons: nothing in the page can cover it)
  const [at, setAt] = useState<{ r: number; t?: number; b?: number; maxH: number } | null>(null);
  useLayoutEffect(() => {
    if (!menu) { setFlip(false); setAt(null); return; }
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    // (it. 793, Julian: on a phone the menu must open where it has room) the screen as seen — a phone's address bar or
    // keyboard can hide part of the window — and the menu's full height (256 at most; it scrolls past that): it opens on
    // its own side (`up`: upwards) if it fits there, else on the other side if it fits there, else where there is more room
    const vv = window.visualViewport;
    const seenTop = vv ? vv.offsetTop : 0, seenBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const roomUp = r.top - seenTop - 12, roomDown = seenBottom - r.bottom - 12;
    const need = 256;
    const upNow = up ? (roomUp >= need || (roomDown < need && roomUp >= roomDown)) : (roomDown < need && (roomUp >= need || roomUp > roomDown));
    setFlip(upNow);
    setAt({ r: Math.max(8, window.innerWidth - r.right), ...(upNow ? { b: window.innerHeight - r.top + 6 } : { t: r.bottom + 6 }), maxH: Math.min(256, upNow ? roomUp : roomDown) });
  }, [menu, up]);
  // (it. 1173: Write it has it at the left of its window) never past the screen's left edge either
  // (its own width, not the drawn one: it grows as it opens)
  useLayoutEffect(() => { const w = menuRef.current?.offsetWidth ?? 0, r = window.innerWidth - w - 8; if (at && w && at.r > r) setAt({ ...at, r: Math.max(8, r) }); }, [at]);
  useEffect(() => {
    if (!menu) return;
    // (it. 345, Julian: the list closed as soon as he scrolled it) a scroll inside the menu itself doesn't close it
    const close = (e: Event) => { if (e.type === 'scroll' && menuRef.current?.contains(e.target as Node)) return; setMenu(false); };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [menu]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node) && !menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [menu]);
  // (it. 345, Julian: no voices that don't work) a device voice is tried first, silently: if it doesn't start (not
  // installed, or the browser can't use it), it is struck from the list for good and the voice stays as it was
  const [bad, setBad] = useState<string[]>([]);
  const [note, setNote] = useState('');
  useEffect(() => { setBad(badVoices()); }, [menu]);
  const pick = async (name: string, kok: boolean, v?: SpeechSynthesisVoice) => {
    if (!kok && v && !(await voiceWorks(v))) {
      markBad(v.name); setBad(badVoices());
      setNote(`${v.name} isn't available on this device`);
      window.setTimeout(() => setNote(''), 3500);
      return;
    }
    try { localStorage.setItem(VOICE_NAME_KEY, name); } catch { /* storage unavailable */ }
    if (kok) { unblockKokoro(); void loadKokoro(); } else pickVoice();
    setMenu(false);
    if (!on) setVoiceOn(true); else onPicked?.();
  };
  const upward = flip;
  // (it. 450, Julian) Aa only hides / shows the words, the speaker only turns the voice off / on; both off: they pulse
  const hidden = only;
  const silent = words && only && !on;
  return (
    <div ref={box} className={`${/\babsolute\b/.test(className) ? '' : 'relative'} flex items-center gap-1 ${className}`}>
      {words && <WordsToggle hidden={hidden} pulse={silent} onToggle={() => setVoiceOnly(!hidden)} />}
      {!menuOnly && <button type="button" onClick={() => setVoiceOn(!on)} aria-pressed={on} aria-label={on ? 'Stop reading aloud' : 'Read aloud'} {...(silent ? { 'data-no-pause': '' } : {})}
        className={`group relative w-7 h-7 flex items-center justify-center rounded-full ${ROUND} ${silent ? RING : ''} cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 mx-spk ${talks ? 'is-on' : ''} ${on ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
        <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
        <svg viewBox="0 0 16 16" className="w-4 h-4 overflow-visible" aria-hidden="true">
          <path d="M2.5 6h2.5l3.5-3v10l-3.5-3h-2.5z" fill="currentColor" />
          {on ? ['M10.5 5.5a3.5 3.5 0 0 1 0 5', 'M12 3.8a6 6 0 0 1 0 8.4'].map(d => <path key={d} className="w" d={d} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />)
            : <path d="M10.5 6l3 4M13.5 6l-3 4" fill="none" stroke="#ff4d4d" strokeWidth="1.7" strokeLinecap="round" />}
        </svg>
        <Tip>{on ? 'Stop reading aloud' : 'Read aloud'}</Tip>
      </button>}
      <button type="button" onClick={() => { setVoices(englishVoices()); setMenu(m => !m); }} aria-expanded={menu} aria-label="Choose the voice"
        className={`group relative w-6 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${on ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
        <svg viewBox="0 0 10 10" className={`w-3.5 h-3.5 transition-transform duration-200 ${menu ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {!menu && <Tip>Choose the voice</Tip>}
      </button>
      {menu && at && createPortal(
        <div ref={menuRef} role="menu" style={{ position: 'fixed', right: at.r, top: at.t, bottom: at.b, maxHeight: at.maxH }} className={`${upward ? 'origin-bottom-right' : 'origin-top-right'} z-[300] w-max min-w-[11rem] max-w-[min(18rem,calc(100vw-2rem))] overflow-auto rounded-lg border border-cyan-400/40 bg-[#14232c] p-1 text-[0.8rem] font-medium normal-case tracking-normal shadow-[0_8px_20px_rgba(0,0,0,0.5)] animate-pop-in [&_button]:truncate`}>
          {note && <div role="status" className="mx-1 my-1 rounded border border-amber-500/50 bg-amber-500/10 px-2 py-1 text-[0.72rem] text-amber-200 whitespace-normal">{note}</div>}
          {/* (the natural voices only where they can load: none on a device that can't run them, or once loading failed) */}
          {kokoroSupported() && kState !== 'failed' && <div className="px-2 pt-1 pb-0.5 text-[0.7rem] uppercase tracking-wider text-cyan-400/80">Natural voices{kState === 'loading' ? ' — loading…' : ''}</div>}
          {kokoroSupported() && kState !== 'failed' && KOKORO_VOICES.map(v => {
            const sel = kokoroVoice() === v.id;
            return <button key={`kokoro:${v.id}`} type="button" role="menuitemradio" aria-checked={sel} onClick={() => void pick(`kokoro:${v.id}`, true)}
              className={`block w-full text-left px-2 py-1 rounded cursor-pointer ${sel ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`}>{v.label}</button>;
          })}
          <div className="px-2 pt-2 pb-0.5 text-[0.7rem] uppercase tracking-wider text-zinc-500">{"This device's voices"}</div>
          {voices.filter(v => !bad.includes(v.name)).map(v => (
            <button key={v.name} type="button" role="menuitemradio" aria-checked={!kokoroVoice() && bestVoice?.name === v.name} onClick={() => void pick(v.name, false, v)}
              className={`block w-full text-left px-2 py-1 rounded cursor-pointer ${!kokoroVoice() && bestVoice?.name === v.name ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`}>{v.name}{v.localService ? '' : ' (online)'}</button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

// (it. 963, Julian) a slow connection, or an iPhone making the small natural voice: while the voice chosen is still
// loading and the voice is on, a note at the top of the screen says so (the device's own voice speaks meanwhile); and
// once, after the page was closed while it loaded (too big for this device), that the device's voice is used now
export function VoiceLoadingNote(): ReactElement | null {
  const on = useVoiceOn();
  const [kState, setKState] = useState(kokoroState);
  useEffect(() => { const f = () => setKState(kokoroState); kokoroListeners.add(f); return () => { kokoroListeners.delete(f); }; }, []);
  const [crash, setCrash] = useState(false);
  useEffect(() => { if (!kokoroCrashed) return; setCrash(true); const id = window.setTimeout(() => setCrash(false), 6000); return () => window.clearTimeout(id); }, []);
  // (shown only if it takes more than a moment: from the browser's cache it is ready in a second, no note then)
  const want = on && kState === 'loading' && !!kokoroVoice();
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (!want) { setLoading(false); return; } const id = window.setTimeout(() => setLoading(true), 1500); return () => window.clearTimeout(id); }, [want]);
  if (!loading && !crash) return null;
  return createPortal(
    <div role="status" data-voice-loading className="pointer-events-none fixed left-1/2 top-3 z-[320] -translate-x-1/2 max-w-[calc(100vw-1.5rem)] rounded-full border border-cyan-400/40 bg-[#0f1a21]/95 px-3.5 py-1.5 text-center text-[0.78rem] font-semibold text-cyan-100 shadow-[0_6px_18px_rgba(0,0,0,0.45)]" style={{ animation: 'voChipIn .5s cubic-bezier(.3,.6,.2,1) both' }}>
      {loading ? <span className="inline-flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full border-2 border-cyan-300 border-t-transparent animate-spin" aria-hidden="true" />Loading the voice… the device&apos;s voice speaks meanwhile</span>
        : <>The natural voice is too big for this device — using the device&apos;s own voice.</>}
    </div>,
    document.body,
  );
}

// (it. 973, Julian) while a voice that should speak isn't heard yet — the drawing waits for it — a spinner in the middle
// of the screen's top: "Getting the voice ready…". Only if it takes more than a moment (no flash when it starts at once)
export function VoiceWaitNote(): ReactElement | null {
  const held = useSyncExternalStore(subscribePause, () => pauseState.paused, () => false);
  const want = useVoiceWaiting() && !held; // (it. 1021: not while the explanation is held)
  const [show, setShow] = useState(false);
  useEffect(() => { if (!want) { setShow(false); return; } const id = window.setTimeout(() => setShow(true), 350); return () => window.clearTimeout(id); }, [want]);
  if (!show) return null;
  return createPortal(
    // (it. 996, Julian) one line, no box round it — the spinner and the words only, a little bigger (a dark halo keeps
    // the words readable over whatever is under them)
    <div role="status" data-voice-wait className="pointer-events-none fixed left-1/2 top-3 z-[321] -translate-x-1/2 flex items-center gap-2.5 whitespace-nowrap text-[1rem] max-[380px]:text-[0.92rem] font-bold text-cyan-50 [text-shadow:0_1px_3px_#000,0_0_10px_rgba(0,0,0,0.85)]" style={{ animation: 'voChipIn .45s cubic-bezier(.3,.6,.2,1) both' }}>
      <span aria-hidden="true" className="relative inline-block h-6 w-6">
        <span className="absolute inset-0 rounded-full border-[3px] border-cyan-300/20" />
        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-cyan-300 border-r-cyan-300/60 animate-spin" />
        <span className="absolute inset-[7px] rounded-full bg-cyan-300/80 animate-pulse" />
      </span>
      Getting the voice ready…
    </div>,
    document.body,
  );
}

// (Julian) a button's name, shown 0.3 s after the pointer comes over it (the browser's own tooltip takes over a second)
// (it. 501: hidden it is not drawn at all — invisible, near the screen's right edge it still made the page scroll sideways)
export const Tip = ({ children }: { children: string }) => (
  <span role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+0.3rem)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-cyan-400/40 bg-[#0f1a21] px-2 py-0.5 text-[0.75rem] font-medium text-zinc-200 hidden group-hover:block opacity-100 starting:opacity-0 transition-opacity duration-150 delay-300 shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
    {children}
  </span>
);

// (it. 344) "Voice only": what the balloon shows instead of its words — a speaker that moves while the voice speaks,
// and Say it again (the child missed it, or wants it once more). `say`: say the words again
// (it. 366, Julian) and Pause / Play beside them: the voice held where it is (Autoplay waits for it). `pause`: the
// window's own Pause instead (Show me's demo: its Play / Pause button and this one are the same)
// (it. 386, Julian: "ca un V-metru digital") lit one after another as far as the voice's level reaches; (it. 388, Julian:
// "cercuri din ce în ce mai mari … e mai natural") the sound coming out of the speaker: five arcs, each wider than the
// one before — green, green, green, yellow, red
const VU: string[] = ['#4ade80', '#4ade80', '#4ade80', '#facc15', '#f87171'];
const ARC = (r: number): string => {
  const a = 40 * Math.PI / 180, x = (8 + r * Math.cos(a)).toFixed(2), y1 = (9 - r * Math.sin(a)).toFixed(2), y2 = (9 + r * Math.sin(a)).toFixed(2);
  return `M${x} ${y1}A${r} ${r} 0 0 1 ${x} ${y2}`;
};
// (it. 446) how many of the speaker's arcs are lit for the words of balloon `k` (0 when its voice is quiet / held)
export function useVoiceLit(k: number, paused = false): number {
  const pg = useVoiceProg();
  const held = useVoiceHeld();
  const mine = !!pg && pg.key === k;
  // (it. 468) not while the voice is held — Pause, the tour's Pause, the page away —: still, as when nobody speaks
  const speaking = useVoiceSound() && !paused && !held && !pauseState.paused && mine && pg.w !== Infinity;
  const wordId = mine ? `${pg.s}.${pg.w}` : '';
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!speaking) return;
    const id = window.setInterval(() => setBeat(b => b + 1), 150);
    return () => window.clearInterval(id);
  }, [speaking]);
  const wordBeat = useRef({ id: '', at: 0 });
  if (wordBeat.current.id !== wordId) wordBeat.current = { id: wordId, at: beat };
  const since = beat - wordBeat.current.at;
  if (!speaking) return 0;
  const h = Math.sin((pg ? pg.s * 131 + pg.w * 17 : 0) + beat * 1.9) * 0.5 + 0.5;
  const env = since < 1 ? 1 : since < 2 ? 0.85 : 0.55;
  return Math.max(1, Math.min(VU.length, Math.round(env * (0.62 + 0.38 * h) * VU.length)));
}
// (it. 446, Julian) the speaker that shows the voice coming out is also the voice's on / off: pressed, the voice stops
// and a small red ✕ in a circle sits on top of it; pressed again, the voice is back
export function SpeakerToggle({ k, on, onToggle, onEnter, pulse = false }: { k: number; on: boolean; onToggle: () => void; onEnter?: () => void; pulse?: boolean }): ReactElement {
  const lit = useVoiceLit(k, !on);
  return (
    <button type="button" onMouseEnter={onEnter} onClick={onToggle} aria-pressed={on} aria-label={on ? 'Stop reading aloud' : 'Read aloud'} {...(pulse ? { 'data-no-pause': '' } : {})}
      className={`group relative w-7 h-7 flex items-center justify-center rounded-full ${ROUND} ${pulse ? RING : ''} cursor-pointer transition-[background-color,scale] duration-200 hover:scale-115 hover:bg-white/10`}>
      <svg viewBox="0 0 19 18" className="h-[1.15rem] w-[1.214rem] shrink-0 overflow-visible" aria-hidden="true">
        <path d="M1 6.5h3l4-3.5v12l-4-3.5h-3z" fill={on ? '#a5f3fc' : '#71717a'} className="transition-[fill] duration-200" />
        {VU.map((c, j) => (
          <path key={j} d={ARC(3.2 + j * 2.45)} fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" className="transition-opacity duration-75"
            style={{ opacity: j < lit ? 1 : 0, transitionDelay: j < lit ? `${j * 22}ms` : '0ms' }} />
        ))}
      </svg>
      <span aria-hidden="true" className={`absolute -top-0.5 right-0 w-[0.8rem] h-[0.8rem] rounded-full bg-[#ef4444] shadow-[0_0_0_1.5px_#14232c] flex items-center justify-center transition-[opacity,scale] duration-200 ${on ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}`}>
        <svg viewBox="0 0 8 8" className="w-[0.45rem] h-[0.45rem]"><path d="M1.5 1.5 6.5 6.5M6.5 1.5 1.5 6.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" /></svg>
      </span>
      <Tip>{on ? 'Stop reading aloud' : 'Read aloud'}</Tip>
    </button>
  );
}
export function VoiceOnly({ k, say, pause, noSpeaker = false, row = false, icons = false }: { k: number; say: () => void; pause?: { paused: boolean; toggle: () => void; off?: boolean }; noSpeaker?: boolean; row?: boolean; /** (it. 1175) for a child who cannot read: signs alone */ icons?: boolean }): ReactElement {
  const pg = useVoiceProg();
  const [held, setHeld] = useState(false);
  const mine = !!pg && pg.key === k;
  // (a new step, or the words said again: nothing held any more — the voice starts afresh)
  useEffect(() => { if (!mine) setHeld(false); }, [mine]);
  // (it. 1015, 1021) while an explanation runs, Pause is its own (voice, drawing and all); once it is over, the voice's
  const all = useSyncExternalStore(subscribePause, () => pauseState.paused, () => false);
  const live = useSyncExternalStore(subscribePause, () => explaining.on, () => false);
  if (live && !pause) pause = { paused: all, toggle: () => window.dispatchEvent(new CustomEvent('mx-say-pause')) };
  const paused = pause ? pause.paused : held;
  const voiceHeld = useVoiceHeld();
  const speaking = !paused && !voiceHeld && !pauseState.paused && mine && pg.w !== Infinity;
  // (the voice done — not just between two sentences: still for 0.9s — Pause has nothing to hold; it stays, dimmed)
  const [idle, setIdle] = useState(true);
  useEffect(() => {
    if (speaking) { setIdle(false); return; }
    const id = window.setTimeout(() => setIdle(true), 900);
    return () => window.clearTimeout(id);
  }, [speaking]);
  const canPause = pause ? !pause.off : held || !idle;
  // (it. 383, Julian: "semnalele după voce") the bars follow the words being said: a new word — they jump, higher at its
  // start; while it lasts they flicker a little (a beat every 150ms); between sentences and when quiet, low
  const wordId = mine ? `${pg.s}.${pg.w}` : '';
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!speaking) return;
    const id = window.setInterval(() => setBeat(b => b + 1), 150);
    return () => window.clearInterval(id);
  }, [speaking]);
  const wordBeat = useRef({ id: '', at: 0 });
  if (wordBeat.current.id !== wordId) wordBeat.current = { id: wordId, at: beat };
  const since = beat - wordBeat.current.at;
  // how many segments are lit (0 when quiet): a new word — high (4 to 6), then it settles and flickers (2 to 4)
  const sounds = useVoiceSound();
  const lit = ((): number => {
    if (!speaking || !sounds) return 0;
    const h = Math.sin((pg ? pg.s * 131 + pg.w * 17 : 0) + beat * 1.9) * 0.5 + 0.5;
    const env = since < 1 ? 1 : since < 2 ? 0.85 : 0.55;
    return Math.max(1, Math.min(VU.length, Math.round(env * (0.62 + 0.38 * h) * VU.length)));
  })();
  const toggle = () => {
    if (pause) { pause.toggle(); return; }
    if (held) { setHeld(false); voiceResume(); } else { setHeld(true); voicePause(); }
  };
  return (
    <span data-voice-only className={`${row ? 'flex flex-nowrap' : `inline-grid ${noSpeaker ? 'grid-cols-[auto]' : 'grid-cols-[auto_auto]'} desk:flex desk:flex-nowrap`} items-center gap-x-3 gap-y-2 py-0.5 animate-[fadeSlow_0.9s_ease-in-out_both]`}>
      {/* (it. 382, Julian: "un graphic equalizer, un volumetru"; it. 385: no frame round it) a small speaker, and coming out of it the bars of an
          equalizer that dance while the voice speaks; it. 386: a digital VU meter, its segments lit one after another; none when quiet */}
      {/* (it. 387, Julian: "compactată") one size wherever it is; (it. 388) on a tablet or desktop all in one row — the
          (it. 745: a phone held sideways too keeps Say it again under Pause — narrow, it fits beside the graph)
          meter, Pause, Say it again; on a phone Say it again under Pause */}
      {/* (it. 446: in the explanation balloon the speaker is its own button, beside — noSpeaker) */}
      {!noSpeaker && <span aria-hidden="true" data-voice-eq className="flex items-center h-6">
        <svg viewBox="0 0 19 18" className="h-[1.15rem] w-[1.214rem] shrink-0 overflow-visible">
          <path d="M1 6.5h3l4-3.5v12l-4-3.5h-3z" fill="#a5f3fc" />
          {VU.map((c, j) => (
            <path key={j} d={ARC(3.2 + j * 2.45)} fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" className="transition-opacity duration-75"
              style={{ opacity: j < lit ? 1 : 0, transitionDelay: j < lit ? `${j * 22}ms` : '0ms' }} />
          ))}
        </svg>
      </span>}
      {/* (it. 389, Julian: "mai logic") Pause first, by the speaker; Say it again after it */}
      {(
        <button type="button" data-voice-pause onClick={toggle} disabled={!canPause} aria-label={paused ? 'Resume' : 'Pause'} className={`mx-vbtn mxk ${paused ? 'mxk-re' : 'mxk-pa'}`}>
          <KeyIcon n={paused ? 'play' : 'pause'} />
          {!icons && (paused ? 'Resume' : 'Pause')}
        </button>
      )}
      {/* (it. 996, Julian) Say it again: its own colour, a round "again" arrow */}
      <button type="button" data-say-again onClick={say} aria-label={icons ? 'Say it again' : undefined} className={`mx-vbtn mxk mxk-ag ${noSpeaker ? '' : 'col-start-2'} desk:col-auto`}>
        <KeyIcon n="again" />
        {!icons && 'Say it again'}
      </button>
    </span>
  );
}

// (it. 345) voices that would not start on this device, remembered (they are left out of the menu)
const BAD_KEY = 'math-explorer-voice-bad';
const badVoices = (): string[] => { try { return JSON.parse(localStorage.getItem(BAD_KEY) ?? '[]') as string[]; } catch { return []; } };
const markBad = (name: string) => { try { localStorage.setItem(BAD_KEY, JSON.stringify([...new Set([...badVoices(), name])])); } catch { /* storage unavailable */ } };
// a voice tried with a silent "." — does it start within 3 s? (whatever was being said is stopped first)
const voiceWorks = (v: SpeechSynthesisVoice): Promise<boolean> => new Promise(res => {
  const ss = window.speechSynthesis;
  ss.cancel();
  const u = new SpeechSynthesisUtterance('.');
  u.voice = v; u.lang = v.lang; u.volume = 0;
  let done = false;
  const end = (ok: boolean) => { if (done) return; done = true; window.clearTimeout(t); if (!ok) ss.cancel(); res(ok); };
  const t = window.setTimeout(() => end(false), 3000);
  let started = false;
  u.onstart = () => { started = true; end(true); };
  u.onend = () => end(started);
  u.onerror = () => end(false);
  ss.speak(u);
});

// (it. 347 → 350, Julian: "it disappears and comes back — no: it should shrink gradually and stop") when Voice only is
// turned on or off, the balloon goes from the size it had to its new size smoothly (its width and height glide, 0.9s,
// starting slowly), instead of being drawn anew; the new content fades in meanwhile. Not at the first drawing
export function useOnlyMorph<T extends HTMLElement>(only: boolean | number): RefObject<T | null> {
  const ref = useRef<T>(null);
  const size = useRef<{ w: number; h: number } | null>(null);
  const prev = useRef(only);
  const timer = useRef(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prev.current !== only && size.current) {
      prev.current = only;
      window.clearTimeout(timer.current);
      const st = el.style;
      st.transition = ''; st.width = ''; st.height = '';
      const from = size.current, to = { w: el.offsetWidth, h: el.offsetHeight };
      size.current = to;
      st.overflow = 'hidden'; st.width = `${from.w}px`; st.height = `${from.h}px`;
      void el.offsetWidth;
      st.transition = 'width 0.9s cubic-bezier(0.45, 0, 0.25, 1), height 0.9s cubic-bezier(0.45, 0, 0.25, 1)';
      st.width = `${to.w}px`; st.height = `${to.h}px`;
      timer.current = window.setTimeout(() => { st.transition = ''; st.width = ''; st.height = ''; st.overflow = ''; }, 950);
      return;
    }
    prev.current = only;
    // (the size it has now — what the next change starts from; not while it is gliding)
    if (!el.style.height) size.current = { w: el.offsetWidth, h: el.offsetHeight };
  });
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return ref;
}

