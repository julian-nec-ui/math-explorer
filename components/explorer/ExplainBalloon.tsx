"use client";

// The explanation balloon in Learning (Julian, it. 232): the words a board says at each step (explainSay), in the look of
// Show me how's balloon (rounded, cyan edge, a little glow, its pointer up under what it speaks of). One balloon: it
// grows slowly out of its pointer the first time, then slides to what each new step speaks of while its words fade in
// again. Under the lowest of the things it points at, kept inside the board area; on a phone narrower (and so taller).
// 🔊 reads it aloud (the browser's own voice; on / off remembered)

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { pauseHooks, seekStartHooks } from '../math/timing';
import { voiceCtl, explainBalloonMounted, explainCurrentKey, explainHold, explainShown, explainSeeking, explainSpeaking, explainSubscribe, explainVoice, type Say } from '../math/explain';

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
// (Julian: a voice he likes) the one chosen in the balloon's voice menu, remembered; otherwise the best ranked
const VOICE_NAME_KEY = 'math-explorer-voice-name';
const englishVoices = (): SpeechSynthesisVoice[] => window.speechSynthesis.getVoices().filter(v => voiceRank(v) >= 0).sort((a, b) => voiceRank(b) - voiceRank(a));
const pickVoice = () => {
  const vs = englishVoices();
  let chosen: string | null = null;
  try { chosen = localStorage.getItem(VOICE_NAME_KEY); } catch { /* storage unavailable */ }
  bestVoice = vs.find(v => v.name === chosen) ?? vs[0] ?? null;
};
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}
// (Julian: the voice a little behind the picture — not "write 6, carry 1" before it is written) each sentence is said on
// its own: the first SAY_START_MS after the balloon appears, the next ones SAY_GAP_MS after the one before ends
const SAY_START_MS = 200;
// (it. 255) Kokoro a little slower than its natural pace (1), for a 6-7 year old
const KOKORO_SPEED = 0.85;
const SAY_GAP_MS = 1100; // (it. 263: 1700 was too long, Julian; 1300 before it. 255)
let sayGen = 0;
// (a sentence ends at . ! ? followed by a space and a capital letter — never inside a number like 2.5)
const sentences = (text: string): string[] => text.split(/(?<=[.!?])\s+(?=[A-Z])/).map(t => t.trim()).filter(Boolean);
// A queue of sentences: speak() starts a new step (what was being said stops), speakMore() adds words that come during
// the step (Julian: said when the board shows them, right after what is being said, ADD_GAP_MS after it)
const ADD_GAP_MS = 200;
// (read as words: "−" and "=" said, not skipped)
const spokenText = (text: string) => text.replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/(\d)\s*:\s*(?=[\d(])/g, '$1 divided by ').replace(/(\d) r (?=\d)/g, '$1 remainder ').replace(/[→·]/g, ', ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();

// A natural voice made in the browser itself (Julian, it. 252: free, no account, no settings): Kokoro-82M, loaded from
// a CDN the first time it is chosen in the voice menu (~80 MB, then kept by the browser). Chosen as "kokoro:af_heart".
// Until it is ready (or if it fails), the browser's own voice says the sentence
const KOKORO_URL = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.0/+esm';
const KOKORO_MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
export const KOKORO_VOICES: { id: string; label: string }[] = [
  { id: 'af_heart', label: 'Heart' }, { id: 'af_bella', label: 'Bella' }, { id: 'af_nicole', label: 'Nicole' },
  { id: 'am_michael', label: 'Michael' }, { id: 'bf_emma', label: 'Emma (British)' },
];
type KAudio = { toBlob?: () => Blob; toWav?: () => ArrayBuffer };
type KTts = { generate: (text: string, o: { voice: string; speed?: number }) => Promise<KAudio> };
let kokoro: KTts | null = null;
let kokoroLoading: Promise<KTts | null> | null = null;
let kokoroState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
const kokoroListeners = new Set<() => void>();
const setKokoroState = (st: typeof kokoroState) => { kokoroState = st; kokoroListeners.forEach(f => f()); };
export const kokoroSupported = (): boolean => typeof navigator !== 'undefined' && 'gpu' in navigator;
// (Julian: no console noise) the voice engine (onnxruntime) prints harmless warnings when it starts — "Some nodes were
// not assigned to the preferred execution providers…": they are left out of the console; everything else shows
let quieted = false;
const quietOnnx = () => {
  if (quieted || typeof console === 'undefined') return;
  quieted = true;
  const noisy = (args: unknown[]) => args.some(a => typeof a === 'string' && /onnxruntime|VerifyEachNodeIsAssignedToAnEp|execution providers/.test(a));
  for (const k of ['warn', 'log', 'error'] as const) {
    const orig = console[k].bind(console);
    console[k] = (...args: unknown[]) => { if (!noisy(args)) orig(...args); };
  }
};
const loadKokoro = (): Promise<KTts | null> => {
  kokoroLoading ??= (async () => {
    quietOnnx();
    setKokoroState('loading');
    try {
      const m = (await import(/* webpackIgnore: true */ KOKORO_URL)) as { KokoroTTS: { from_pretrained: (id: string, o: { dtype: string; device: string }) => Promise<KTts> } };
      // (only with WebGPU: measured on Julian's Mac, a sentence takes ~0.6 s there, 6–8 s without it — too slow to keep up)
      if (!kokoroSupported()) throw new Error('no WebGPU');
      const k = await m.KokoroTTS.from_pretrained(KOKORO_MODEL, { dtype: 'fp32', device: 'webgpu' });
      // (the first sentence takes a few seconds more: made once now, not during the explanation)
      await k.generate('Hello.', { voice: 'af_heart' });
      kokoro = k;
      setKokoroState('ready');
      return kokoro;
    } catch {
      kokoroLoading = null;
      setKokoroState('failed');
      return null;
    }
  })();
  return kokoroLoading;
};
const chosenVoice = (): string | null => { try { return localStorage.getItem(VOICE_NAME_KEY); } catch { return null; } };
// (no choice made yet: the natural voice by default where the device can make it — nothing for a child to set)
const kokoroVoice = (): string | null => { const c = chosenVoice(); return c?.startsWith('kokoro:') ? c.slice(7) : !c && kokoroSupported() ? 'af_heart' : null; };
// (Julian, it. 257) every page load starts with Heart: a voice chosen in the menu lasts until the page is loaded again
// (without WebGPU: the best browser voice, as before)
if (typeof window !== 'undefined') {
  try { if (kokoroSupported()) localStorage.setItem(VOICE_NAME_KEY, 'kokoro:af_heart'); else localStorage.removeItem(VOICE_NAME_KEY); } catch { /* storage unavailable */ }
  if ('speechSynthesis' in window) pickVoice();
}
// (Julian, it. 283) How to use always speaks, and always with Heart: the voice turned on (not saved: the tour puts it
// back as it was) and Heart chosen; the tour waits until Heart is ready (at most `maxMs`, the first download can be long),
// so no sentence is said in another voice first. Without WebGPU: the best browser voice, at once
export const prepareTourVoice = async (maxMs = 15000): Promise<void> => {
  if (typeof window === 'undefined') return;
  try { if (kokoroSupported()) localStorage.setItem(VOICE_NAME_KEY, 'kokoro:af_heart'); } catch { /* storage unavailable */ }
  if ('speechSynthesis' in window) pickVoice();
  window.dispatchEvent(new CustomEvent('mx-voice', { detail: { on: true } }));
  if (kokoroSupported()) await Promise.race([loadKokoro(), new Promise(r => { window.setTimeout(r, maxMs); })]);
};
// (the voice as the child left it, on / off: what 🔊 saved)
export const savedVoiceOn = (): boolean => { try { return localStorage.getItem(VOICE_KEY) === '1'; } catch { return false; } };

// (one sentence at a time: they are made in the order they will be said)
let genChain: Promise<unknown> = Promise.resolve();
const makeAudio = (text: string, voice: string): Promise<Blob | null> => {
  if (!kokoro) { void loadKokoro(); return Promise.resolve(null); }
  const k = kokoro;
  const p = genChain.then(async () => {
    const a = await k.generate(spokenText(text), { voice, speed: KOKORO_SPEED });
    return a.toBlob ? a.toBlob() : a.toWav ? new Blob([a.toWav()], { type: 'audio/wav' }) : null;
  }).catch(() => null);
  genChain = p;
  return p;
};
let audioEl: HTMLAudioElement | null = null;
const stopAudio = () => { if (audioEl) { audioEl.onended = null; audioEl.pause(); URL.revokeObjectURL(audioEl.src); audioEl = null; } };

type Item = { text: string; gap: number; audio: Promise<Blob | null> | null };
// (Julian, it. 290) the words being said are underlined in metallic green, karaoke-like and cumulative: `s` the
// sentence being said (counted in the step's order, as the balloon shows them), `w` its word now (Infinity: all said),
// `key` the balloon (step) they belong to. Only while the voice speaks: nothing is underlined with it off
type Prog = { key: number; s: number; w: number } | null;
let prog: Prog = null;
let progKey = -1;
let progS = -1;
const progSubs = new Set<() => void>();
const setProg = (p: Prog) => { if (p === prog || (p && prog && p.key === prog.key && p.s === prog.s && p.w === prog.w)) return; prog = p; progSubs.forEach(f => f()); };
const wordsIn = (t: string) => t.split(/\s+/).filter(Boolean);
let queue: Item[] = [];
let playing = false;
// (it. 315, Show me how) who waits for the voice to finish what it was given (or to be hushed)
const doneWaiters: (() => void)[] = [];
const allowed = () => {
  // (Julian heard old steps when only hovering a button: Chrome keeps what is asked before the page was ever clicked
  // and plays it at the first interaction. So nothing is asked before a real click on the page)
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return !(ua && !ua.hasBeenActive);
};
const utter = (text: string) => {
  if (!bestVoice) pickVoice();
  const u = new SpeechSynthesisUtterance(spokenText(text));
  if (bestVoice) u.voice = bestVoice;
  u.lang = bestVoice?.lang ?? 'en-US';
  // (a little slower than normal, for a child; the natural voices sound odd much slower)
  u.rate = bestVoice && /Google/.test(bestVoice.name) ? 0.82 : 0.8;
  u.pitch = 1.05;
  return u;
};
// (each sentence's audio is started as soon as it is queued, so it is ready when its turn comes)
const item = (text: string, gap: number): Item => {
  const v = kokoroVoice();
  return { text, gap, audio: v ? makeAudio(text, v) : null };
};
// (How to use's Pause, it. 274) the voice held where it is: the sentence pauses, the next one waits
let vPaused = false;
const vWaiters: (() => void)[] = [];
voiceCtl.pause = () => {
  vPaused = true;
  if (audioEl) audioEl.pause();
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.pause();
};
voiceCtl.resume = () => {
  vPaused = false;
  if (audioEl) void audioEl.play().catch(() => {});
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume();
  vWaiters.splice(0).forEach(f => f());
};
const playNext = async (gen: number) => {
  if (gen !== sayGen) return;
  while (vPaused) await new Promise<void>(r => { vWaiters.push(r); });
  if (gen !== sayGen) return;
  const it = queue.shift();
  if (!it) { playing = false; explainSpeaking(false); doneWaiters.splice(0).forEach(f => f()); return; }
  playing = true;
  const s = ++progS, key = progKey, words = wordsIn(it.text);
  setProg({ key, s, w: 0 });
  const done = () => { if (gen === sayGen) setProg({ key, s, w: Infinity }); };
  const next = () => { done(); window.setTimeout(() => { void playNext(gen); }, queue[0]?.gap ?? 0); };
  // (the browser's voice says where each word starts; its words are counted on the text as written — "×" is said
  // "times": one word each, so the counts match, else in proportion)
  const weights = words.map(w => w.length + 2), wTotal = weights.reduce((x, y) => x + y, 0) || 1;
  const wordAt = (f: number) => { const at = f * wTotal; let k = 0, sum = weights[0] ?? 0; while (k < words.length - 1 && sum < at) { k++; sum += weights[k]; } return k; };
  const bounds = (u: SpeechSynthesisUtterance) => {
    const said = spokenText(it.text), total = wordsIn(said).length || 1;
    // (it. 291) many phones' voices never say where a word starts (no boundary events): then the words follow an
    // estimate of the time — about 11.5 letters a second at the rate used — until the real events come, if they do
    let real = false, t0 = 0;
    const est = (said.length / 11.5) * 1000;
    const tick = () => {
      if (gen !== sayGen || real || !t0) return;
      if (!window.speechSynthesis.paused) setProg({ key, s, w: wordAt(Math.min(0.98, (performance.now() - t0) / est)) });
      requestAnimationFrame(tick);
    };
    u.onstart = () => { t0 = performance.now(); requestAnimationFrame(tick); };
    u.onboundary = e => {
      if (gen !== sayGen || (e.name && e.name !== 'word')) return;
      real = true;
      const before = wordsIn(said.slice(0, e.charIndex)).length;
      setProg({ key, s, w: Math.min(words.length - 1, Math.round((before * words.length) / total)) });
    };
  };
  const blob = it.audio ? await it.audio : null;
  if (gen !== sayGen) return;
  if (blob) {
    stopAudio();
    const a = new Audio(URL.createObjectURL(blob));
    // (a little slower, for a child; the pitch kept)
    a.playbackRate = 0.95;
    audioEl = a;
    a.onended = () => { if (audioEl === a) { URL.revokeObjectURL(a.src); audioEl = null; } next(); };
    // (the natural voice gives the whole sentence's sound only: each word's moment is estimated from how far the sound
    // has played, the words weighed by their length — a sentence at a time, so it never drifts further than that)
    // (a phone may not know the sound's length — duration Infinity / NaN: the time estimate then)
    const started = performance.now(), est = (spokenText(it.text).length / 11.5) * 1000;
    const follow = () => {
      if (audioEl !== a || gen !== sayGen) return;
      if (!a.paused) {
        const f = Number.isFinite(a.duration) && a.duration > 0 ? a.currentTime / a.duration : Math.min(0.98, (performance.now() - started) / est);
        setProg({ key, s, w: wordAt(f) });
      }
      requestAnimationFrame(follow);
    };
    a.play().then(() => requestAnimationFrame(follow)).catch(() => { audioEl = null; const u = utter(it.text); bounds(u); u.onend = next; window.speechSynthesis.speak(u); });
    return;
  }
  const u = utter(it.text);
  bounds(u);
  u.onend = next;
  window.speechSynthesis.speak(u);
};
// (Julian, it. 258) the balloon and the voice come together: speak() says when the first sentence's sound is ready (the
// natural voice makes it first; at most READY_MAX_MS), the balloon shows then and the voice starts SAY_START_MS later
const READY_MAX_MS = 3000;
// (it. 259) how long a new balloon may still find its place; after that it stays (see measure)
const SETTLE_MS = 1300;
const speak = (text: string, key = -1): Promise<void> => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve();
  window.speechSynthesis.cancel();
  stopAudio();
  const gen = ++sayGen;
  progKey = key;
  progS = -1;
  setProg(null);
  queue = [];
  playing = false;
  explainSpeaking(false);
  if (!allowed()) return Promise.resolve();
  queue = sentences(text).map((t, i) => item(t, i ? SAY_GAP_MS : 0));
  playing = true;
  explainSpeaking(true);
  const first = queue[0]?.audio;
  const ready = first ? Promise.race([first.then(() => undefined), new Promise<void>(r => { window.setTimeout(r, READY_MAX_MS); })]) : Promise.resolve();
  void ready.then(() => { if (gen === sayGen) window.setTimeout(() => { void playNext(gen); }, SAY_START_MS); });
  return ready;
};
const speakMore = (text: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  // (nothing can be said: nobody waits for it)
  if (!allowed()) { if (!playing) explainSpeaking(false); return; }
  for (const t of sentences(text)) queue.push(item(t, ADD_GAP_MS));
  if (!playing) { explainSpeaking(true); void playNext(sayGen); }
};
const hush = () => { setProg(null); sayGen++; queue = []; playing = false; doneWaiters.splice(0).forEach(f => f()); vPaused = false; vWaiters.splice(0).forEach(f => f()); if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume(); explainSpeaking(false); stopAudio(); if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); };
seekStartHooks.add(hush);
pauseHooks.add(hush);

// ——— (it. 315, Julian) the same voice for Show me how in Testing ———
// Its balloons say their words with this voice, the words turning green as they are said (the same `prog`), with the
// same 🔊 (on / off, remembered — shared with Learning) and the same voice menu.
const VOICE_EVT = 'mx-voice';
export const voiceSay = (text: string, key: number): { ready: Promise<void>; done: Promise<void> } => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !allowed()) return { ready: Promise.resolve(), done: Promise.resolve() };
  const done = new Promise<void>(r => { doneWaiters.push(r); });
  const ready = speak(text, key);
  if (!queue.length && !playing) doneWaiters.splice(0).forEach(f => f());
  return { ready, done };
};
export const voiceHush = (): void => hush();
export const voicePause = (): void => voiceCtl.pause();
export const voiceResume = (): void => voiceCtl.resume();
export const sayParts = (text: string): string[] => sentences(text);
export const useVoiceProg = (): Prog => {
  const [pg, setPg] = useState<Prog>(prog);
  useEffect(() => { const f = () => setPg(prog); progSubs.add(f); return () => { progSubs.delete(f); }; }, []);
  return pg;
};
// 🔊 on / off, as saved (shared with Learning's balloon: it listens to the same event)
export const setVoiceOn = (on: boolean): void => {
  try { localStorage.setItem(VOICE_KEY, on ? '1' : '0'); } catch { /* storage unavailable */ }
  if (!on) hush();
  else if (kokoroVoice()) void loadKokoro();
  window.dispatchEvent(new CustomEvent(VOICE_EVT, { detail: { on } }));
};
export const useVoiceOn = (): boolean => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(savedVoiceOn());
    if (savedVoiceOn() && kokoroVoice()) void loadKokoro();
    const f = (e: Event) => setOn(!!(e as CustomEvent<{ on: boolean }>).detail?.on);
    window.addEventListener(VOICE_EVT, f);
    return () => window.removeEventListener(VOICE_EVT, f);
  }, []);
  return on;
};
// 🔊 and ▾ the voice menu, as on Learning's balloon (`onPicked`: a voice chosen — say the words again)
export function VoiceControls({ on, onPicked, up = false, className = '' }: { on: boolean; onPicked?: () => void; up?: boolean; className?: string }): ReactElement {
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
    const roomUp = r.top - 12, roomDown = window.innerHeight - r.bottom - 12;
    const upNow = up ? roomUp > 160 || roomUp >= roomDown : roomDown < 220 && roomUp > roomDown;
    setFlip(upNow);
    setAt({ r: Math.max(8, window.innerWidth - r.right), ...(upNow ? { b: window.innerHeight - r.top + 6 } : { t: r.bottom + 6 }), maxH: Math.min(256, upNow ? roomUp : roomDown) });
  }, [menu, up]);
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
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
  const pick = (name: string, kok: boolean) => {
    try { localStorage.setItem(VOICE_NAME_KEY, name); } catch { /* storage unavailable */ }
    if (kok) void loadKokoro(); else pickVoice();
    setMenu(false);
    if (!on) setVoiceOn(true); else onPicked?.();
  };
  const upward = flip;
  return (
    <div ref={box} className={`${/\babsolute\b/.test(className) ? '' : 'relative'} flex items-center gap-1 ${className}`}>
      <button type="button" onClick={() => setVoiceOn(!on)} aria-pressed={on} aria-label={on ? 'Stop reading aloud' : 'Read aloud'}
        className={`group relative w-7 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${on ? 'text-[#86efa3] bg-white/10' : 'text-zinc-400'}`}>
        <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
          <path d="M2.5 6h2.5l3.5-3v10l-3.5-3h-2.5z" fill="currentColor" />
          {on ? <path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 3.8a6 6 0 0 1 0 8.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            : <path d="M10.5 6l3 4M13.5 6l-3 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
        </svg>
        <Tip>{on ? 'Stop reading aloud' : 'Read aloud'}</Tip>
      </button>
      <button type="button" onClick={() => { setVoices(englishVoices()); setMenu(m => !m); }} aria-expanded={menu} aria-label="Choose the voice"
        className={`group relative w-6 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${on ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
        <svg viewBox="0 0 10 10" className={`w-3.5 h-3.5 transition-transform duration-200 ${menu ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {!menu && <Tip>Choose the voice</Tip>}
      </button>
      {menu && at && createPortal(
        <div ref={menuRef} role="menu" style={{ position: 'fixed', right: at.r, top: at.t, bottom: at.b, maxHeight: at.maxH }} className={`${upward ? 'origin-bottom-right' : 'origin-top-right'} z-[300] w-max min-w-[11rem] max-w-[min(18rem,calc(100vw-2rem))] overflow-auto rounded-lg border border-cyan-400/40 bg-[#14232c] p-1 text-[0.8rem] font-medium normal-case tracking-normal shadow-[0_8px_20px_rgba(0,0,0,0.5)] animate-pop-in [&_button]:truncate`}>
          {kokoroSupported() && <div className="px-2 pt-1 pb-0.5 text-[0.7rem] uppercase tracking-wider text-cyan-400/80">Natural voices{kState === 'loading' ? ' — loading…' : kState === 'failed' ? ' — could not load' : ''}</div>}
          {kokoroSupported() && KOKORO_VOICES.map(v => {
            const sel = kokoroVoice() === v.id;
            return <button key={`kokoro:${v.id}`} type="button" role="menuitemradio" aria-checked={sel} onClick={() => pick(`kokoro:${v.id}`, true)}
              className={`block w-full text-left px-2 py-1 rounded cursor-pointer ${sel ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`}>{v.label}</button>;
          })}
          <div className="px-2 pt-2 pb-0.5 text-[0.7rem] uppercase tracking-wider text-zinc-500">{"This device's voices"}</div>
          {voices.map(v => (
            <button key={v.name} type="button" role="menuitemradio" aria-checked={!kokoroVoice() && bestVoice?.name === v.name} onClick={() => pick(v.name, false)}
              className={`block w-full text-left px-2 py-1 rounded cursor-pointer ${!kokoroVoice() && bestVoice?.name === v.name ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-200 hover:bg-white/10'}`}>{v.name}{v.localService ? '' : ' (online)'}</button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

// `side`: no room under them — the balloon stands to their right, its pointer to the left at height `py`
// (Julian) a button's name, shown 0.3 s after the pointer comes over it (the browser's own tooltip takes over a second)
const Tip = ({ children }: { children: string }) => (
  <span role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+0.3rem)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-cyan-400/40 bg-[#0f1a21] px-2 py-0.5 text-[0.75rem] font-medium text-zinc-200 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-hover:delay-300 shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
    {children}
  </span>
);

// (`up`, it. 288: above what it speaks of, its pointer at the bottom, pointing down — the tour, when there is no room under)
// (`dock`, it. 289: the tour on a phone — right above the tour bar, as wide as the screen, no pointer)
interface Pos { left: number; top: number; px: number; side: boolean; py: number; up?: boolean; dock?: boolean }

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
    if (!say && had.current && lastFree.current) {
      const el = lastEl.current, host = viewRef.current?.closest<HTMLElement>('[data-panel]');
      if (el && host && !el.isConnected) {
        el.setAttribute('aria-hidden', 'true');
        el.removeAttribute('role');
        el.style.pointerEvents = 'none';
        el.style.transition = 'none';
        el.classList.remove('animate-say-in');
        host.appendChild(el);
        const a = el.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0)' }, { opacity: 0, translate: '0 -0.4rem', filter: 'blur(2px)' }], { duration: 550, easing: 'ease-in', fill: 'forwards' });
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
    if (!txt || (fitKey.current === k && fitEl.current === box)) return;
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
      const tourBar = document.querySelector('[role="group"][aria-label="How to use"]')?.getBoundingClientRect();
      const floor = Math.min(pr.height, window.innerHeight - pr.top, tourBar ? tourBar.top - pr.top : Infinity) - box.offsetHeight - 8;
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
      let tp = top, side = false, py = 0, up = false, dock = false;
      // (Julian: it covered the + between the rows) nothing drawn on the board under it: lower, past what it would cover
      // — a digit, an operation sign, a line
      const obstacles = shown([...view.querySelectorAll('[data-fit], .rounded-md.border-2, [data-opline]')]).filter(o => !rs.some(r => r.left === o.left && r.top === o.top));
      for (let pass = 0; pass < (free ? 0 : 4); pass++) {
        const t0 = pr.top + tp, l0 = pr.left + left;
        const hit = obstacles.filter(o => o.left < l0 + w - 2 && o.right > l0 + 2 && o.top < t0 + bh - 2 && o.bottom > t0 + 2);
        if (!hit.length) break;
        tp = Math.max(...hit.map(o => o.bottom)) - pr.top + 10;
      }
      tp = Math.min(tp, floor);
      // (no room under them on a wide screen — it would cover digits: to their right instead, if it fits there)
      const sideLeft = Math.max(...(say.aside ? [...rs, ...drawn] : rs).map(r => r.right)) - pr.left + 18;
      if (!free && (want > top + 2 || say.aside || say.beside) && sideLeft <= hi && !window.matchMedia('(max-width: 47.99rem)').matches) {
        const cy = (Math.min(...rs.map(r => r.top)) + Math.max(...rs.map(r => r.bottom))) / 2 - pr.top;
        side = true;
        left = Math.round(sideLeft);
        tp = Math.max(vr.top - pr.top + 4, Math.min(cy - bh / 2, floor));
        py = Math.round(Math.max(14, Math.min(bh - 14, cy - tp)));
        px = 0;
      }
      // (Julian, it. 288) How to use: the balloon must never cover anything — not what it speaks of, not the controls
      // around it, not the tour bar — and must stay on the screen. Places are tried in order: under what it speaks of
      // (centred, then moved right, then left), then to its right (centred on it, then moved down / up); the first that
      // covers nothing wins, else the one that covers least
      if (free) {
        const barR = document.querySelector('[role="group"][aria-label="How to use"]')?.getBoundingClientRect();
        const yMax = Math.min(window.innerHeight, pr.bottom, barR ? barR.top : Infinity) - 8 - bh;
        const yMin = Math.max(4, pr.top + 4);
        const xMin = pr.left + 8, xMax = pr.right - 8 - w;
        const ar = { l: Math.min(...rs.map(r => r.left)), r: Math.max(...rs.map(r => r.right)), t: Math.min(...rs.map(r => r.top)), b: Math.max(...rs.map(r => r.bottom)) };
        // (what it speaks of and the tour bar weigh most: on a phone there may be no place that covers nothing at all —
        // then it covers a dimmed control rather than the thing explained)
        const avoid: { r: DOMRect | { left: number; right: number; top: number; bottom: number }; k: number }[] = shown([...panel.querySelectorAll('button, [role="switch"], [role="spinbutton"], [data-variant], [data-op-icon], [data-opline], [data-drumbox], nav[aria-label="Operations"]')].filter(e => !box.contains(e))).map(r => ({ r, k: 1 }));
        avoid.push(...rs.map(r => ({ r, k: 30 })));
        if (barR) avoid.push({ r: barR, k: 60 });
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
        // (Julian, it. 289) on a phone the screen is too full for the balloon to stand beside what it speaks of without
        // covering something: it stays right above the tour bar, as wide as the screen (the hand and the lit outline
        // show what it speaks of); at the top of the screen instead when what it speaks of is down there
        if (window.matchMedia('(max-width: 47.99rem)').matches) {
          // (from the left edge: its width changes when it docks — as wide as the screen less 2rem — so it never runs off)
          const l = xMin;
          // (what it speaks of, not counting its own 🔊 / ▾ — the voice stop speaks of those, and they go with it)
          const own = say.anchors ? shown(say.anchors.filter(a => !box.contains(a))) : rs;
          // (at the top only when what it speaks of is in the lower half of the screen — decided by where that is, not
          // by the balloon's height, which settles a moment later as its text is fitted: no jumping from top to bottom)
          const low = own.length ? Math.max(...own.map(r => r.bottom)) : -Infinity;
          const t = low > (yMin + (barR ? barR.top : window.innerHeight)) / 2 ? yMin : yMax;
          left = Math.round(l - pr.left);
          tp = t - pr.top;
          side = false;
          up = false;
          dock = true;
          px = -100;
          py = 0;
        }
      }
      let next: Pos = { left, top: Math.round(tp), px, side, py, up, dock };
      // (Julian, it. 259) a step's balloon stays where it was put while its words are said: it settles in the first
      // SETTLE_MS (the board making room), then only moves down if a row written during the step would be under it —
      // never along the row after the next digit. The next step's balloon moves, together with its words
      // (the board area scrolling under it — following a new row — carries it along)
      const p0 = posRef.current, lk = lockRef.current;
      if (p0 && lk.key === say.key && !say.free && performance.now() - lk.t > SETTLE_MS) {
        if (!lk.base) lk.base = { pos: p0, sx: view.scrollLeft, sy: view.scrollTop };
        const b = lk.base;
        const held: Pos = { ...b.pos, left: b.pos.left - (view.scrollLeft - b.sx), top: b.pos.top - (view.scrollTop - b.sy) };
        if (next.top > held.top + 2) { b.pos = { ...b.pos, top: b.pos.top + (next.top - held.top) }; held.top = next.top; }
        next = held;
      }
      // (it. 294) whatever placed it — the held place included —: never under the How-to-use bar
      if (tourBar && pr.top + next.top + bh > tourBar.top - 8) next = { ...next, top: Math.round(tourBar.top - 8 - bh - pr.top) };
      setPos(p => (p && Math.abs(p.left - next.left) < 1 && Math.abs(p.top - next.top) < 1 && Math.abs(p.px - next.px) < 1 && p.side === next.side && !!p.up === !!next.up && !!p.dock === !!next.dock && Math.abs(p.py - next.py) < 1 ? p : next));
      setPhone(!window.matchMedia('(min-width: 48rem)').matches);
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
  const [pg, setPg] = useState<Prog>(prog);
  useEffect(() => { const f = () => setPg(prog); progSubs.add(f); return () => { progSubs.delete(f); }; }, []);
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
  useEffect(() => { explainVoice(voice); return () => explainVoice(false); }, [voice]);
  // (the natural voice is fetched only once 🔊 is on)
  useEffect(() => { if (voice && kokoroVoice()) void loadKokoro(); }, [voice]);
  // Only a NEW step is read (Julian: nothing when coming back to the page, hovering or clicking elsewhere): what was
  // already shown when this balloon was made is not, nor is a step read twice. Turning 🔊 on reads the one shown now
  const spoken = useRef<number | null>(explainCurrentKey());
  const spokenParts = useRef(0);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  // (it. 262) the board's say waits until its balloon is on the screen (explainWhenShown): told here
  useEffect(() => { explainBalloonMounted(true); return () => explainBalloonMounted(false); }, []);
  useEffect(() => { if (say) explainShown(say.key); }, [say]);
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
  useLayoutEffect(() => {
    if (!menu) { setMenuFlip(false); return; }
    const el = menuRef.current;
    if (!el || menuFlip || menuUp) return;
    // (its full height, not as drawn now: it pops in, scaled down at first)
    const from = menuBox.current?.getBoundingClientRect().bottom ?? el.getBoundingClientRect().top;
    // (+12%: it pops in a little bigger than it ends)
    const bottom = from + 0.4 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) + el.offsetHeight * 1.12;
    const bar = document.querySelector('[role="group"][aria-label="How to use"]')?.getBoundingClientRect();
    if (bottom > Math.min(window.innerHeight, bar ? bar.top : Infinity) - 6) setMenuFlip(true);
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
    const onVoice = (e: Event) => { const on = !!(e as CustomEvent<{ on: boolean }>).detail?.on; setVoice(on); if (!on) hush(); };
    const onMenu = (e: Event) => {
      const d = (e as CustomEvent<{ open: boolean; up?: boolean }>).detail;
      if (d?.open) { setVoices(englishVoices()); setMenuMaxW(Math.max(180, (menuBox.current?.getBoundingClientRect().right ?? 300) - 20)); }
      setMenuUp(!!d?.up);
      setMenu(!!d?.open);
    };
    window.addEventListener('mx-voice', onVoice);
    window.addEventListener('mx-voice-menu', onMenu);
    return () => { window.removeEventListener('mx-voice', onVoice); window.removeEventListener('mx-voice-menu', onMenu); };
  });
  const toggleVoice = () => {
    const v = !voice;
    setVoice(v);
    try { localStorage.setItem(VOICE_KEY, v ? '1' : '0'); } catch { /* storage unavailable */ }
    if (!v) hush();
    else if (say) { spoken.current = say.key; spokenParts.current = say.parts.length; speak(say.text, say.key); }
  };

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
        className={`relative w-fit ${phone ? (say.free ? 'max-w-[calc(100vw-2rem)] text-[1.05rem]' : 'max-w-[min(15rem,calc(100vw-2.5rem))] text-[1.05rem]') : 'max-w-[30rem] text-[1.2rem]'} rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] pl-[0.8rem] ${phone ? 'pr-[0.8rem] pt-[0.6rem] pb-[2.3rem]' : 'pr-[4.4rem] py-[0.6rem]'} leading-snug font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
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
        <span key={say.key} data-say-text className="animate-text-in block [text-wrap:balance]">
          {/* (the words added during the step fade in as they come) */}
          {say.parts.flatMap((part, j) => sentences(part).map((t, i) => ({ t, k: `${j}-${i}`, fresh: j > 0 && i === 0 })))
            .map(({ t, k, fresh }, n) => {
              // (it. 290) each word underlined once said (the one being said brighter), sentence by sentence
              let wi = 0;
              const mark = (i: number) => (!voice || !pg || pg.key !== say.key || n > pg.s ? '' : n < pg.s || i < pg.w ? 'said' : i === pg.w ? 'saying' : '');
              return (
                <span key={k} className={`${phone ? 'block' : ''} ${fresh ? 'animate-text-in' : ''}`}>{!phone && n ? ' ' : ''}
                  {t.split(/(\s+)/).map((piece, j) => (!piece || /^\s+$/.test(piece) ? piece : <span key={j} className={`say-w ${mark(wi++)}`}>{piece}</span>))}
                </span>
              );
            })}
        </span>
        {/* 🔊 read aloud: on / off */}
        {/* 🔊 and, right after it, ▾ the voice menu (Julian: the arrow on the right, twice as big, the speaker's colour, so
            it reads as belonging to it; both light up under the pointer; their names show after 0.3 s). On a phone they
            have their own row at the bottom (the balloon one line taller) */}
        <div ref={menuBox} className={`absolute flex items-center gap-1 ${phone ? 'bottom-1 right-1.5' : 'top-1.5 right-1.5'}`}>
          <button type="button" onMouseEnter={onBtnEnter} onClick={() => { releaseBtn(); toggleVoice(); }} aria-pressed={voice} aria-label={voice ? 'Stop reading aloud' : 'Read aloud'}
            className={`group relative w-7 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${voice ? 'text-[#86efa3] bg-white/10' : 'text-zinc-400'}`}>
            <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
              <path d="M2.5 6h2.5l3.5-3v10l-3.5-3h-2.5z" fill="currentColor" />
              {voice ? <path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 3.8a6 6 0 0 1 0 8.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                : <path d="M10.5 6l3 4M13.5 6l-3 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
            </svg>
            <Tip>{voice ? 'Stop reading aloud' : 'Read aloud'}</Tip>
          </button>
          <button type="button" onMouseEnter={onBtnEnter} onClick={() => { releaseBtn(); setVoices(englishVoices()); setMenuMaxW(Math.max(180, (menuBox.current?.getBoundingClientRect().right ?? 300) - 20)); setMenuUp(false); setMenu(m => !m); }} aria-expanded={menu} aria-label="Choose the voice"
            className={`group relative w-6 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${voice ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
            <svg viewBox="0 0 10 10" className={`w-3.5 h-3.5 transition-transform duration-200 ${menu ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {!menu && <Tip>Choose the voice</Tip>}
          </button>
          {/* the menu opens to the right, from the arrow */}
          {menu && (
            <div ref={menuRef} role="menu" style={phone ? { maxWidth: menuMaxW } : undefined} className={`absolute ${phone ? 'right-0 bottom-[calc(100%+0.4rem)] origin-bottom-right [&_button]:truncate' : menuUp || menuFlip ? 'left-[calc(100%-1.5rem)] bottom-[calc(100%+0.4rem)] origin-bottom-left' : 'left-[calc(100%-1.5rem)] top-[calc(100%+0.4rem)] origin-top-left'} z-50 max-h-[16rem] w-max min-w-[11rem] overflow-auto rounded-lg border border-cyan-400/40 bg-[#14232c] p-1 text-[0.8rem] font-medium shadow-[0_8px_20px_rgba(0,0,0,0.5)] animate-pop-in`}>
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
    </div>,
    panel,
  );
}
