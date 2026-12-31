// The voice (moved out of ExplainBalloon.tsx, it. 335 — unchanged): the browser's own voices and Kokoro, the queue of
// sentences, the word being read (for the underline), on / off and the chosen voice (remembered)

import { useEffect, useState, useSyncExternalStore } from 'react';
import { atLatest, holdHooks, pauseHooks, pauseState, seekStartHooks } from '../math/timing';
import { voiceCtl, explainSpeaking, explainVoiceOn } from '../math/explain';

export const VOICE_KEY = 'math-explorer-voice';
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
export let bestVoice: SpeechSynthesisVoice | null = null;
// (Julian: a voice he likes) the one chosen in the balloon's voice menu, remembered; otherwise the best ranked
export const VOICE_NAME_KEY = 'math-explorer-voice-name';
export const englishVoices = (): SpeechSynthesisVoice[] => window.speechSynthesis.getVoices().filter(v => voiceRank(v) >= 0).sort((a, b) => voiceRank(b) - voiceRank(a));
export const pickVoice = () => {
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
export const sentences = (text: string): string[] => text.split(/(?<=[.!?])\s+(?=[A-Z])/).map(t => t.trim()).filter(Boolean);
// A queue of sentences: speak() starts a new step (what was being said stops), speakMore() adds words that come during
// the step (Julian: said when the board shows them, right after what is being said, ADD_GAP_MS after it)
const ADD_GAP_MS = 200;
// (read as words: "−" and "=" said, not skipped)
// (it. 659, Julian) a colon is read as "divided by" only written tight between numbers (48:2): "For x = 4: 6 times 4…"
// (a colon then a space) was being read "4 divided by 6"
// (it. 1002, Julian) a formula is said as a teacher says it: "πr²h" → "pi times r squared times h", a third power "to the
// power of 3", and the dot between two terms is "times" (elsewhere it stays a small pause)
const spokenMath = (t: string) => t
  .replace(/(?<=[\dπ²³)′]|\b[A-Za-z]|area|height) ?· ?(?=[\dπ(√]|[A-Za-z](?![A-Za-z])|height|base)/g, ' times ')
  .replace(/π(?=[A-Za-z(])/g, 'π times ').replace(/π times ([rR])([shl])(?![A-Za-z])/g, 'π times $1 times $2')
  .replace(/²(?=[A-Za-zπ])/g, '² times ').replace(/³(?=[A-Za-zπ])/g, '³ times ')
  // (it. 1065) the new subjects: "√Δ" is "the square root of delta", "±" "plus or minus"
  .replace(/√/g, ' the square root of ').replace(/Δ/g, ' delta ').replace(/±/g, ' plus or minus ').replace(/≈/g, ' about ')
  // (it. 1145) "π/2", "sin 2x": pi over 2, sine 2 x
  .replace(/π\/(\d)/g, 'π over $1').replace(/\bsin(?= (?:\d*x\b|π|\d))/g, 'sine').replace(/\bcos(?= (?:\d*x\b|π|\d))/g, 'cosine')
  // (it. 1230) 2⁴, 10⁻³: "2 to the power of 4", "10 to the power of negative 3"
  .replace(/\u2060/g, '').replace(/ˀ/g, ' to which power').replace(/(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, n: string, d: string) => (!n && /^[²³]$/.test(d) ? m : ` to the power of ${n ? 'negative ' : ''}${[...d].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')}`))
  .replace(/²/g, ' squared').replace(/³/g, ' to the power of 3').replace(/π/g, ' pi ')
  // (it. 1113) "r′", "B′": the natural voice may not know the sign, as with "d₁"
  .replace(/′/g, ' prime')
  // (it. 1013) "d₁": the natural voice could not read it, and the browser's own voice took over
  .replace(/[₀-₉]/g, c => ` ${'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)}`).replace(/ +([.,;:!?])/g, '$1');
// (it. 1218) "3(x + 2)" is not "3 x plus 2": "3 times the quantity x plus 2", as an American teacher says it; "5x − (2x − 3)" too
const spokenBag = (t: string) => t.replace(/(\d)\((?=[−\d.]*x(?![a-z]))/g, '$1 times the quantity ').replace(/([−+] ?)\((?=[−\d.]*x(?![a-z]))/g, '$1the quantity ');
// (it. 1028) an interval, a rule: "[−2, 5)" → "minus 2, 5", "≤" → "less than or equal to", "∞" → "infinity"
const spokenRule = (t: string) => t.replace(/≤/g, ' less than or equal to ').replace(/≥/g, ' greater than or equal to ').replace(/(^| )<(?= |$)/g, ' less than').replace(/(^| )>(?= |$)/g, ' greater than').replace(/∞/g, ' infinity ').replace(/∩/g, ' intersection ').replace(/∪/g, ' union ').replace(/∅/g, ' the empty set ').replace(/ℝ/g, ' R ').replace(/[{}]/g, ' ').replace(/[[\]]/g, ' ').replace(/ +([.,;:!?])/g, '$1');
const spokenText = (text: string) => spokenRule(spokenMath(spokenBag(text))).replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/(\d):(?=[\d(])/g, '$1 divided by ').replace(/(\d) r (?=\d)/g, '$1 remainder ').replace(/[→·]/g, ', ').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();

// A natural voice made in the browser itself (Julian, it. 252: free, no account, no settings): Kokoro-82M, loaded from
// a CDN the first time it is chosen in the voice menu (~80 MB, then kept by the browser). Chosen as "kokoro:af_heart".
// Until it is ready (or if it fails), the browser's own voice says the sentence
const KOKORO_URL = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.0/+esm';
const KOKORO_MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
export const KOKORO_VOICES: { id: string; label: string }[] = [
  { id: 'af_heart', label: 'Heart' }, { id: 'af_bella', label: 'Bella' }, { id: 'af_nicole', label: 'Nicole' },
  { id: 'am_michael', label: 'Michael' }, { id: 'bf_emma', label: 'Emma (British)' },
];
type KAudio = { toBlob?: () => Blob; toWav?: () => ArrayBuffer; audio?: Float32Array; sampling_rate?: number };
type KTts = { generate: (text: string, o: { voice: string; speed?: number }) => Promise<KAudio> };
let kokoro: KTts | null = null;
let kokoroLoading: Promise<KTts | null> | null = null;
export let kokoroState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
export const kokoroListeners = new Set<() => void>();
const setKokoroState = (st: typeof kokoroState) => { kokoroState = st; kokoroListeners.forEach(f => f()); };
// (it. 333, slow phones) when the page opens, the natural voice (~24 MB the first time, then from the browser's cache)
// starts loading only once the page is idle — not while it is still starting; until it is ready the browser's own voice
// speaks (see speakText), as before
let soon = false;
export const loadKokoroSoon = (): void => {
  if (soon || typeof window === 'undefined') return;
  soon = true;
  const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
  const go = () => { void loadKokoro(); };
  if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 3000 }); else window.setTimeout(go, 2500);
};
// (it. 963, Julian — his wife's iPhone 18 Pro, Safari) on an iPhone / iPad every browser is Safari underneath (Apple
// allows only its engine), and Safari closes a page that takes too much memory: the natural voice (fp32 on the GPU,
// ~300 MB at work) made the page go white and load again, over and over. So there: the device's own voice by default;
// the natural voice only when chosen, in its small form (q8, on the CPU); and if the page died while it loaded, it is not
// tried again by itself (the guard below)
export const isIOS = (): boolean => typeof navigator !== 'undefined' && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const GUARD_KEY = 'math-explorer-kokoro-loading', BLOCK_KEY = 'math-explorer-kokoro-blocked';
// (the page was closed while the natural voice was loading: remembered, and said once)
export let kokoroCrashed = false;
if (typeof window !== 'undefined') {
  try { if (localStorage.getItem(GUARD_KEY)) { localStorage.removeItem(GUARD_KEY); localStorage.setItem(BLOCK_KEY, '1'); kokoroCrashed = true; } } catch { /* storage unavailable */ }
}
const kokoroBlocked = (): boolean => { try { return localStorage.getItem(BLOCK_KEY) === '1'; } catch { return false; } };
// can make it at all: WebGPU, or (iPhone / iPad) the small form on the CPU
export const kokoroSupported = (): boolean => typeof navigator !== 'undefined' && ('gpu' in navigator || isIOS());
// the natural voice by itself (no choice made): not on an iPhone / iPad, not after a page died loading it
const kokoroDefault = (): boolean => typeof navigator !== 'undefined' && 'gpu' in navigator && !isIOS() && !kokoroBlocked();
const kokoroOpts = (): { dtype: string; device: string } => (isIOS() ? { dtype: 'q8', device: 'wasm' } : { dtype: 'fp32', device: 'webgpu' });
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
// (it. 432, Julian: on a phone the animation stuttered while the voice was being made) the voice is made in a Worker,
// off the page's own thread, so drawing the steps never waits for it; the same KTts shape for the rest of this file.
// If the Worker can't start or load it (no WebGPU there, blocked), it is made on the page as before
const WORKER_SRC = `
const noisy = a => a.some(x => typeof x === 'string' && /onnxruntime|VerifyEachNodeIsAssignedToAnEp|execution providers/.test(x));
for (const k of ['warn', 'log', 'error']) { const o = console[k].bind(console); console[k] = (...a) => { if (!noisy(a)) o(...a); }; }
let tts = null;
self.onmessage = async e => {
  const m = e.data;
  if (m.type === 'load') {
    try {
      if (m.device === 'webgpu' && !('gpu' in navigator)) throw new Error('no WebGPU');
      const { KokoroTTS } = await import(m.url);
      tts = await KokoroTTS.from_pretrained(m.model, { dtype: m.dtype, device: m.device });
      await tts.generate('Hello.', { voice: 'af_heart' });
      self.postMessage({ type: 'ready' });
    } catch (err) { self.postMessage({ type: 'fail', msg: String(err) }); }
  } else if (m.type === 'gen') {
    try {
      const a = await tts.generate(m.text, { voice: m.voice, speed: m.speed });
      const blob = a.toBlob ? a.toBlob() : new Blob([a.toWav()], { type: 'audio/wav' });
      self.postMessage({ type: 'audio', id: m.id, blob });
    } catch { self.postMessage({ type: 'audio', id: m.id, blob: null }); }
  }
};`;
const workerTts = (): Promise<KTts> => new Promise((resolve, reject) => {
  let w: Worker;
  try { w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })), { type: 'module' }); } catch (err) { reject(err); return; }
  let seq = 0, ready = false;
  const jobs = new Map<number, (b: Blob | null) => void>();
  w.onmessage = (e: MessageEvent<{ type: string; id?: number; blob?: Blob | null }>) => {
    const m = e.data;
    if (m.type === 'ready') {
      ready = true;
      resolve({
        generate: (text, o) => new Promise<KAudio>(res => {
          const id = ++seq;
          // (a sentence that never comes back — the Worker lost its GPU — is said by the browser's voice after 15 s)
          const t = window.setTimeout(() => { jobs.delete(id); res({}); }, 15000);
          jobs.set(id, b => { window.clearTimeout(t); res(b ? { toBlob: () => b } : {}); });
          w.postMessage({ type: 'gen', id, text, voice: o.voice, speed: o.speed });
        }),
      });
    } else if (m.type === 'fail') { w.terminate(); reject(new Error('worker failed')); }
    else if (m.type === 'audio' && m.id !== undefined) { const f = jobs.get(m.id); jobs.delete(m.id); f?.(m.blob ?? null); }
  };
  w.onerror = () => { if (!ready) { w.terminate(); reject(new Error('worker error')); } };
  w.postMessage({ type: 'load', url: KOKORO_URL, model: KOKORO_MODEL, ...kokoroOpts() });
});
// (chosen by hand in the menu: a new try, even where it failed before)
export const unblockKokoro = (): void => { try { localStorage.removeItem(BLOCK_KEY); } catch { /* storage unavailable */ } };
export const loadKokoro = (): Promise<KTts | null> => {
  kokoroLoading ??= (async () => {
    quietOnnx();
    setKokoroState('loading');
    // (the guard: set while it loads; still there at the next page load = the page died loading it)
    // (only on an iPhone / iPad: elsewhere a tab closed while it loads is just closed)
    const guard = (on: boolean) => { if (!isIOS()) return; try { if (on) localStorage.setItem(GUARD_KEY, String(Date.now())); else localStorage.removeItem(GUARD_KEY); } catch { /* storage unavailable */ } };
    guard(true);
    try {
      if (!kokoroSupported()) throw new Error('no WebGPU');
      try {
        kokoro = await workerTts();
        guard(false);
        setKokoroState('ready');
        return kokoro;
      } catch { /* made on the page instead (below) */ }
      const m = (await import(/* webpackIgnore: true */ KOKORO_URL)) as { KokoroTTS: { from_pretrained: (id: string, o: { dtype: string; device: string }) => Promise<KTts> } };
      // (only with WebGPU: measured on Julian's Mac, a sentence takes ~0.6 s there, 6–8 s without it — too slow to keep up)
      if (!kokoroSupported()) throw new Error('no WebGPU');
      const k = await m.KokoroTTS.from_pretrained(KOKORO_MODEL, kokoroOpts());
      // (the first sentence takes a few seconds more: made once now, not during the explanation)
      await k.generate('Hello.', { voice: 'af_heart' });
      kokoro = k;
      guard(false);
      setKokoroState('ready');
      return kokoro;
    } catch {
      guard(false);
      kokoroLoading = null;
      setKokoroState('failed');
      return null;
    }
  })();
  return kokoroLoading;
};
const chosenVoice = (): string | null => { try { return localStorage.getItem(VOICE_NAME_KEY); } catch { return null; } };
// (no choice made yet: the natural voice by default where the device can make it — nothing for a child to set)
export const kokoroVoice = (): string | null => { const c = chosenVoice(); return c?.startsWith('kokoro:') ? c.slice(7) : !c && kokoroDefault() ? 'af_heart' : null; };
// (Julian, it. 257) every page load starts with Heart: a voice chosen in the menu lasts until the page is loaded again
// (without WebGPU: the best browser voice, as before)
if (typeof window !== 'undefined') {
  try { if (kokoroDefault()) localStorage.setItem(VOICE_NAME_KEY, 'kokoro:af_heart'); else localStorage.removeItem(VOICE_NAME_KEY); } catch { /* storage unavailable */ }
  if ('speechSynthesis' in window) pickVoice();
}
// (Julian, it. 283) How to use always speaks, and always with Heart: the voice turned on (not saved: the tour puts it
// back as it was) and Heart chosen; the tour waits until Heart is ready (at most `maxMs`, the first download can be long),
// so no sentence is said in another voice first. Without WebGPU: the best browser voice, at once
export const prepareTourVoice = async (maxMs = 15000): Promise<void> => {
  if (typeof window === 'undefined') return;
  try { if (kokoroDefault()) localStorage.setItem(VOICE_NAME_KEY, 'kokoro:af_heart'); } catch { /* storage unavailable */ }
  if ('speechSynthesis' in window) pickVoice();
  window.dispatchEvent(new CustomEvent('mx-voice', { detail: { on: true } }));
  if (kokoroDefault()) await Promise.race([loadKokoro(), new Promise(r => { window.setTimeout(r, maxMs); })]);
};
// (the voice as the child left it, on / off: what 🔊 saved)
export const savedVoiceOn = (): boolean => { try { return localStorage.getItem(VOICE_KEY) === '1'; } catch { return false; } };

// (one sentence at a time: they are made in the order they will be said)
let genChain: Promise<unknown> = Promise.resolve();
// (it. 432, Julian: after Back on a phone the voice took long and ran behind the animation) a sentence made before is
// kept (the last 80), so going back says it at once; and a sentence whose turn comes after the voice was hushed or
// a new step began (sayGen moved on) is skipped — before, the old step's sentences were all still made first
const audioCache = new Map<string, Promise<Blob | null>>();
const makeAudio = (text: string, voice: string): Promise<Blob | null> => {
  if (!kokoro) { void loadKokoro(); return Promise.resolve(null); }
  const k = kokoro;
  const key = `${voice}|${spokenText(text)}`;
  const hit = audioCache.get(key);
  if (hit) { audioCache.delete(key); audioCache.set(key, hit); return hit; }
  const mine = sayGen;
  const p = genChain.then(async () => {
    if (mine !== sayGen) return null;
    const a = await k.generate(spokenText(text), { voice, speed: KOKORO_SPEED });
    const b = a.toBlob ? a.toBlob() : a.toWav ? new Blob([a.toWav()], { type: 'audio/wav' }) : null;
    if (b && a.audio?.length) heardIn.set(b, soundOf(a.audio, a.sampling_rate ?? 24000));
    return b;
  }).catch(() => null);
  genChain = p;
  audioCache.set(key, p);
  void p.then(b => { if (!b && audioCache.get(key) === p) audioCache.delete(key); });
  while (audioCache.size > 80) { const old = audioCache.keys().next().value; if (old === undefined) break; audioCache.delete(old); }
  return p;
};
// (it. 1013) where the sound really is in a sentence made by the natural voice: its first and last sound, and its pauses
// (all as shares of its length) — the words are placed between these, not over the silence round them
type Sound = { from: number; to: number; gaps: [number, number][] };
const heardIn = new WeakMap<Blob, Sound>();
const soundOf = (pcm: Float32Array, rate: number): Sound => {
  const step = Math.max(1, Math.round(rate / 100)), n = Math.floor(pcm.length / step), loud: number[] = [];
  for (let i = 0; i < n; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step; j += 4) m = Math.max(m, Math.abs(pcm[j])); loud.push(m); }
  const top = loud.reduce((x, y) => Math.max(x, y), 0) * 0.05, on = (v: number) => v > top;
  const a = loud.findIndex(on);
  if (a < 0) return { from: 0, to: 1, gaps: [] };
  let b = n - 1;
  while (b > a && !on(loud[b])) b--;
  const gaps: [number, number][] = [];
  for (let i = a, q = -1; i <= b; i++) { if (!on(loud[i])) { if (q < 0) q = i; } else if (q >= 0) { if (i - q >= 12) gaps.push([q / n, i / n]); q = -1; } }
  return { from: a / n, to: (b + 1) / n, gaps };
};
let audioEl: HTMLAudioElement | null = null;
// (it. 1199, Julian: "after the voice is over it still pulses, and in its pauses too") is there a sound right now? What moves with the voice (the
// speakers' waves) follows this, not the words: `sound(ms)`: for that long, unless it is told again; `sound(0)`: quiet
let heardOn = false, heardOff = 0;
const soundSubs = new Set<() => void>();
const sound = (ms: number) => {
  window.clearTimeout(heardOff);
  if (ms > 0) heardOff = window.setTimeout(() => sound(0), ms);
  if (heardOn !== ms > 0) { heardOn = ms > 0; soundSubs.forEach(f => f()); }
};
export const useVoiceSound = (): boolean => useSyncExternalStore(f => { soundSubs.add(f); return () => { soundSubs.delete(f); }; }, () => heardOn, () => false);
/** how long a word lasts as it is said (a device's voice), and a breath */
const wordMs = (w: string): number => Math.max(260, (w.length * 1000) / 11.5) + 170;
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
// (it. 331) read by components through useSyncExternalStore: they redraw only when the place in the words changes
export const subscribeProg = (f: () => void) => { progSubs.add(f); return () => { progSubs.delete(f); }; };
export const getProg = () => prog;
// (it. 1013) and the sentence it is in (wordCues)
export const getSaid = (): { text: string; prog: Prog } => ({ text: progT, prog });
// (it. 508) the sentence being said now, and a wait for one of its words — the board acts on the word as it is said
// (the multiplication table: the row's key with "8", the column's with "9"). Without the voice, or if it never gets
// there: after `fallbackMs`
let progT = '';
export const whenSaying = (text: string, n: number, fallbackMs: number): Promise<void> => new Promise(res => {
  const norm = (x: string) => x.replace(/\s+/g, ' ').trim();
  const want = norm(text);
  let over = false;
  const finish = () => { if (over) return; over = true; unsub(); late(); res(); };
  const check = () => { if (prog && norm(progT) === want && prog.w >= n) finish(); };
  const unsub = subscribeProg(check);
  const late = atLatest(finish, fallbackMs);
  check();
});
const setProg = (p: Prog) => { if (p === prog || (p && prog && p.key === prog.key && p.s === prog.s && p.w === prog.w)) return; prog = p; progSubs.forEach(f => f()); };
const wordsIn = (t: string) => t.split(/\s+/).filter(Boolean);
const NUM_W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS_W = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numLen = (n: number): number => (n < 20 ? NUM_W[n].length : n < 100 ? TENS_W[Math.floor(n / 10)].length + (n % 10 ? 1 + NUM_W[n % 10].length : 0) : String(n).length * 4);
const wordWeight = (w: string): number => {
  const m = w.match(/^\(?(\d+)\)?[,.;:!?]?$/);
  const dec = w.match(/^\(?(\d+)\.(\d+)\)?[,.;:!?]?$/); // ("75.36": seventy-five point three six)
  const base = dec ? numLen(Number(dec[1])) + 6 + [...dec[2]].reduce((x, d) => x + NUM_W[Number(d)].length + 1, 0) : m ? numLen(Number(m[1])) : w.replace(/[^\p{L}\p{N}]/gu, '').length || 1;
  return base + 2 + (/[,;:]$/.test(w) ? 5 : /[.!?]$/.test(w) ? 3 : 0);
};
let queue: Item[] = [];
export let playing = false;
// (it. 315, Show me how) who waits for the voice to finish what it was given (or to be hushed)
const doneWaiters: (() => void)[] = [];
export const voiceAllowed = (): boolean => allowed();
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
// (it. 468, Julian: paused, the speaker must not go on as if someone spoke) who shows the voice can know it is held
const heldSubs = new Set<() => void>();
const tellHeld = () => heldSubs.forEach(f => f());
export const useVoiceHeld = (): boolean => useSyncExternalStore(f => { heldSubs.add(f); return () => { heldSubs.delete(f); }; }, () => vPaused, () => false);
voiceCtl.pause = () => {
  vPaused = true;
  tellHeld();
  if (audioEl) audioEl.pause();
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.pause();
};
voiceCtl.resume = () => {
  vPaused = false;
  tellHeld();
  if (audioEl) void audioEl.play().catch(() => {});
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume();
  vWaiters.splice(0).forEach(f => f());
};
// (it. 1015) the sentence under way, as a HOLD needs it: stop where it is; go again from one word back
let cur: { hold: () => void; again: () => void } | null = null;
let holding = false, heldWithVoice = false;
/** the held sentence can go on: nothing (the page hidden, the voice switched) has taken its place away */
export const voiceKept = (): boolean => holding && heldWithVoice;
const holdVoice = () => {
  if (holding) return;
  holding = true;
  heldWithVoice = explainVoiceOn() || savedVoiceOn(); // (it. 1025: a lesson has no explanation balloon to say so)
  vPaused = true;
  tellHeld();
  cur?.hold();
};
holdHooks.add(holdVoice);
// (it. 1017, Julian) the button dissolves (450 ms), a breath (250 ms), then the voice
const RESUME_WAIT_MS = 700;
// (it. 1020) the page moved again while it is said: cut short
let cutAnnounce: (() => void) | null = null;
export const hushAnnounce = (): void => { cutAnnounce?.(); };
/** said first ("Let's resume our explanation."), then the held sentence from the word before the one it stopped at */
export const resumeHeld = async (announce: string, stillWanted: () => boolean): Promise<boolean> => {
  const g = sayGen, breath = new Promise<void>(r => { window.setTimeout(r, RESUME_WAIT_MS); });
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) { window.speechSynthesis.resume(); }
  const talk = explainVoiceOn() || savedVoiceOn(); // (the voice off: nothing is said, it just goes on)
  const v = talk ? kokoroVoice() : null, blob = v ? await Promise.race([makeAudio(announce, v), new Promise<null>(r => { window.setTimeout(() => r(null), 2500); })]) : null;
  await breath;
  if (!stillWanted()) return false;
  await new Promise<void>(res => {
    const t = window.setTimeout(res, 5000);
    const over = () => { window.clearTimeout(t); cutAnnounce = null; res(); };
    cutAnnounce = () => { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); over(); };
    if (blob) { const a = new Audio(URL.createObjectURL(blob)); a.playbackRate = 0.95; a.onended = a.onerror = over; cutAnnounce = () => { a.pause(); over(); }; a.play().catch(over); }
    else if (talk && typeof window !== 'undefined' && 'speechSynthesis' in window && allowed()) { const u = utter(announce); u.onend = u.onerror = over; window.speechSynthesis.speak(u); }
    else over();
  });
  if (!stillWanted()) return false;
  if (g !== sayGen && !vPaused) return true;
  holding = false;
  vPaused = false;
  tellHeld();
  cur?.again();
  vWaiters.splice(0).forEach(f => f());
  return true;
};
/** (it. 1198) the held sentence at once, nothing said first (the drawing board's Play) */
export const goOnHeld = (): void => {
  if (!holding) return;
  holding = false; vPaused = false; tellHeld();
  cur?.again();
  vWaiters.splice(0).forEach(f => f());
};
const playNext = async (gen: number) => {
  if (gen !== sayGen) return;
  while (vPaused) await new Promise<void>(r => { vWaiters.push(r); });
  if (gen !== sayGen) return;
  const it = queue.shift();
  cur = null;
  if (!it) { playing = false; explainSpeaking(false); doneWaiters.splice(0).forEach(f => f()); return; }
  playing = true;
  const s = ++progS, key = progKey, words = wordsIn(it.text);
  progT = it.text;
  setProg({ key, s, w: 0 });
  const done = () => { if (gen === sayGen) setProg({ key, s, w: Infinity }); };
  // (it. 1021) the utterance being said: one that is over, or was cut by a hold, tells nothing any more ("Done!", a single
  // word, went on being "said" for ever)
  let saying: SpeechSynthesisUtterance | null = null;
  // (said: a hold in the pause after it has nothing to say again)
  const next = () => { cur = null; saying = null; sound(0); done(); window.setTimeout(() => { void playNext(gen); }, queue[0]?.gap ?? 0); };
  // (the browser's voice says where each word starts; its words are counted on the text as written — "×" is said
  // "times": one word each, so the counts match, else in proportion)
  // (it. 361, Julian: the counting ran ahead of the voice — at "7" the squares were at 10) a word weighs what it takes to
  // SAY: a number as its English name ("7," → "seven"), and a pause after a comma / colon / full stop
  // (it. 1013, Julian: in step with the voice) … as it is SAID: "r²" is "r squared", "24π" "twenty four pi" — each word weighs
  // what it adds to the spoken sentence; and it starts being said where the one before it ends
  const spokenTo = words.map((_, i) => spokenText(words.slice(0, i + 1).join(' ')));
  const sums = spokenTo.map(t => wordsIn(t).reduce((x, w) => x + wordWeight(w), 0)).reduce<number[]>((l, v, i) => [...l, Math.max(v, (l[i - 1] ?? 0) + 0.5)], []);
  const wTotal = sums.at(-1) || 1;
  const wordAt = (f: number) => { const at = f * wTotal; let k = 0; while (k < words.length - 1 && sums[k] <= at) k++; return k; };
  // (the natural voice) the moment of the sound → how far in the words: straight lines between the sound's start, its end
  // and each pause that falls near a written pause (, ; : …)
  const pinned = (snd: Sound | undefined): ((f: number) => number) => {
    if (!snd) return f => f;
    const pins: [number, number, number][] = [[snd.from, snd.from, 0]];
    const len = snd.to - snd.from, left = [...snd.gaps];
    words.forEach((w, i) => {
      if (i === words.length - 1 || !/[,;:.…!?]$/.test(w)) return;
      const want = sums[i] / wTotal, at = snd.from + want * len;
      const near = left.filter(g => g[0] > pins.at(-1)![1]).sort((x, y) => Math.abs(x[0] - at) - Math.abs(y[0] - at))[0];
      if (!near || Math.abs(near[0] - at) > 0.14 * len) return;
      pins.push([near[0], near[1], want]);
      left.splice(left.indexOf(near), 1);
    });
    pins.push([snd.to, 1, 1]);
    return f => {
      let i = 0;
      while (i < pins.length - 1 && f >= pins[i + 1][0]) i++;
      if (i >= pins.length - 1) return 1;
      const [, a, u] = pins[i], [b, , v] = pins[i + 1];
      return f <= a ? u : u + ((v - u) * (f - a)) / Math.max(1e-6, b - a);
    };
  };
  const bounds = (u: SpeechSynthesisUtterance, from = 0, text = it.text) => {
    const said = spokenText(text), upto = words.slice(from).map((_, i) => wordsIn(spokenText(words.slice(from, from + i + 1).join(' '))).length), saidTo = upto; // (it. 1013: how many said words each written one ends at)
    // (it. 291) many phones' voices never say where a word starts (no boundary events): then the words follow an
    // estimate of the time — about 11.5 letters a second at the rate used — until the real events come, if they do
    let real = false, t0 = 0;
    const est = (said.length / 11.5) * 1000;
    const tick = () => {
      if (gen !== sayGen || saying !== u || real || !t0) return;
      const base = from ? sums[from - 1] / wTotal : 0;
      if (!window.speechSynthesis.paused && !holding && performance.now() - t0 < est) sound(200);
      if (!window.speechSynthesis.paused && !holding) setProg({ key, s, w: wordAt(Math.min(0.98, base + (1 - base) * ((performance.now() - t0) / est))) });
      requestAnimationFrame(tick);
    };
    u.onstart = () => { heardNow(gen); if (gen === sayGen) sound(500); t0 = performance.now(); requestAnimationFrame(tick); };
    u.onboundary = e => {
      if (gen !== sayGen || saying !== u || (e.name && e.name !== 'word')) return;
      if (e.charIndex > 0) real = true; // (it. 1013: some voices tell only the first word — then the estimate goes on)
      if (!real) return;
      const before = wordsIn(said.slice(0, e.charIndex)).length;
      sound(wordMs(said.slice(e.charIndex).split(/\s/)[0] ?? ''));
      setProg({ key, s, w: Math.min(words.length - 1, from + Math.max(0, saidTo.findIndex(n => n > before))) });
    };
  };
  const browserSay = (from: number) => {
    const text = words.slice(from).join(' '), u = utter(text);
    let live = true;
    saying = u;
    bounds(u, from, text);
    u.onend = () => { if (live) next(); };
    cur = {
      hold: () => { live = false; saying = null; sound(0); window.speechSynthesis.cancel(); },
      again: () => { const at = prog && prog.s === s && Number.isFinite(prog.w) ? Math.max(0, prog.w - 1) : from; setProg({ key, s, w: at }); browserSay(at); },
    };
    window.speechSynthesis.speak(u);
  };
  const blob = it.audio ? await it.audio : null;
  while (vPaused && gen === sayGen) await new Promise<void>(r => { vWaiters.push(r); });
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
    const est = (spokenText(it.text).length / 11.5) * 1000, snd = heardIn.get(blob), place = pinned(snd);
    const loud = (f: number) => (snd ? f >= snd.from && f <= snd.to && !snd.gaps.some(([g0, g1]) => f > g0 && f < g1) : f < 0.97);
    const follow = () => {
      if (audioEl !== a || gen !== sayGen) return;
      if (!a.paused && !holding) {
        const f = Number.isFinite(a.duration) && a.duration > 0 ? place(a.currentTime / a.duration) : Math.min(0.98, (a.currentTime * 1000) / 0.95 / est);
        setProg({ key, s, w: wordAt(f) });
        sound(loud(Number.isFinite(a.duration) && a.duration > 0 ? a.currentTime / a.duration : f) ? 200 : 0);
      }
      requestAnimationFrame(follow);
    };
    cur = {
      hold: () => { sound(0); a.pause(); },
      again: () => {
        const len = a.duration;
        if (prog && prog.s === s && Number.isFinite(prog.w) && Number.isFinite(len) && len > 0) {
          // (the moment the word before is first said)
          const want = Math.max(0, prog.w - 1);
          let lo = 0, hi = 1;
          for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (wordAt(place(m)) >= want) hi = m; else lo = m; }
          a.currentTime = lo * len;
          setProg({ key, s, w: want });
        }
        void a.play().catch(() => {});
        requestAnimationFrame(follow);
      },
    };
    a.play().then(() => { heardNow(gen); requestAnimationFrame(follow); }).catch(() => { audioEl = null; browserSay(0); });
    return;
  }
  browserSay(0);
};
// (Julian, it. 258) the balloon and the voice come together: speak() says when the first sentence's sound is ready (the
// natural voice makes it first; at most READY_MAX_MS), the balloon shows then and the voice starts SAY_START_MS later
const READY_MAX_MS = 3000;
// (it. 972, Julian: on an iPhone the drawing ran ahead and the voice came late) the phone's own voice has no sound to make
// first, so `ready` came at once — but Safari starts speaking only a while later. Now `ready` is the moment the first
// sentence is really HEARD (its utterance's start / the natural voice's sound playing); a voice that never starts lets
// things go on after HEARD_MAX_MS, so nothing stays stuck
// (it. 973, Julian: on an iPhone / iPad nothing moves before the voice — however long it takes; a "Getting the voice
// ready" spinner meanwhile) an Apple device waits longer (15 s) before going on without it; the others 6 s
const HEARD_MAX_MS = 6000, HEARD_MAX_IOS_MS = 15000;
let heard: { gen: number; res: () => void } | null = null;
// waiting for the voice to be heard: what the spinner (VoiceWaitNote) shows
let waiting = false;
const waitSubs = new Set<() => void>();
const setWaiting = (v: boolean) => { if (waiting !== v) { waiting = v; waitSubs.forEach(f => f()); } };
export const useVoiceWaiting = (): boolean => useSyncExternalStore(f => { waitSubs.add(f); return () => { waitSubs.delete(f); }; }, () => waiting, () => false);
const heardNow = (gen: number) => { if (heard && heard.gen === gen) { const h = heard; heard = null; h.res(); } };
// (it. 259) how long a new balloon may still find its place; after that it stays (see measure)
export const SETTLE_MS = 1300;
export const speak = (text: string, key = -1): Promise<void> => {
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
  const made = first ? Promise.race([first.then(() => undefined), new Promise<void>(r => { window.setTimeout(r, READY_MAX_MS); })]) : Promise.resolve();
  void made.then(() => { if (gen === sayGen) window.setTimeout(() => { void playNext(gen); }, SAY_START_MS); });
  // (it. 972) ready = the first sentence is heard (or HEARD_MAX_MS, or a newer speak / hush took its place)
  heard?.res();
  setWaiting(true);
  return new Promise<void>(r => {
    const stop = atLatest(() => { if (heard?.gen === gen) { heard = null; setWaiting(false); } r(); }, isIOS() ? HEARD_MAX_IOS_MS : HEARD_MAX_MS);
    heard = { gen, res: () => { stop(); setWaiting(false); r(); } };
  });
};
export const speakMore = (text: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  // (nothing can be said: nobody waits for it)
  if (!allowed()) { if (!playing) explainSpeaking(false); return; }
  // (it. 444) words that come while the explanation is paused are not said then — Resume says the step again from its
  // beginning (once, in testing, the voice went on after Pause)
  if (pauseState.paused && !holding) return; // (held: they wait their turn)
  for (const t of sentences(text)) queue.push(item(t, ADD_GAP_MS));
  if (!playing) { explainSpeaking(true); void playNext(sayGen); }
};
export const hush = () => { sound(0); const h = heard; heard = null; h?.res(); setProg(null); sayGen++; queue = []; cur = null; holding = false; playing = false; doneWaiters.splice(0).forEach(f => f()); vPaused = false; vWaiters.splice(0).forEach(f => f()); if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.resume(); explainSpeaking(false); stopAudio(); if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); };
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
// (it. 1000) resolved once what is being said has ended (or was hushed)
export const voiceDone = (): Promise<void> => (!queue.length && !playing ? Promise.resolve() : new Promise<void>(r => { doneWaiters.push(r); }));
export const voicePause = (): void => voiceCtl.pause();
export const voiceResume = (): void => voiceCtl.resume();
export const sayParts = (text: string): string[] => sentences(text);
export const useVoiceProg = (): Prog => useSyncExternalStore(subscribeProg, getProg, getProg);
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
    if (savedVoiceOn() && kokoroVoice()) loadKokoroSoon();
    const f = (e: Event) => setOn(!!(e as CustomEvent<{ on: boolean }>).detail?.on);
    window.addEventListener(VOICE_EVT, f);
    return () => window.removeEventListener(VOICE_EVT, f);
  }, []);
  return on;
};

// ——— (it. 344, Julian) "Voice only": the balloons' words hidden — for a child who can't read well yet the voice, the
// lit parts and the pictures say it all; a parent chooses it (the default is voice + text). One setting for the whole
// app, remembered. It counts only while the voice is on: with the voice off the words always come back
export const VOICE_ONLY_KEY = 'math-explorer-voice-only';
const VOICE_ONLY_EVT = 'mx-voice-only';
export const savedVoiceOnly = (): boolean => { try { return localStorage.getItem(VOICE_ONLY_KEY) === '1'; } catch { return false; } };
export const setVoiceOnly = (only: boolean): void => {
  try { localStorage.setItem(VOICE_ONLY_KEY, only ? '1' : '0'); } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent(VOICE_ONLY_EVT, { detail: { only } }));
};
export const useVoiceOnly = (): boolean => {
  const [only, setOnly] = useState(false);
  useEffect(() => {
    setOnly(savedVoiceOnly());
    const f = (e: Event) => setOnly(!!(e as CustomEvent<{ only: boolean }>).detail?.only);
    window.addEventListener(VOICE_ONLY_EVT, f);
    return () => window.removeEventListener(VOICE_ONLY_EVT, f);
  }, []);
  return only;
};

