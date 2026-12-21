"use client";

// (it. 763, Julian) The "How it works" window: the scenes (scenes.tsx) one after another, the app's own voice with its
// controls (🔊 on / off, the voice menu, Aa: the words or voice only), the words turning green as they are said, Pause /
// Play, Repeat, and the chapters as the progress bar's parts (pressed: that chapter). Made for a phone first (Julian:
// links are shared by text message — opened on a phone): there it fills the screen, the picture on top, the words in
// their own band under it (they can never cover the picture), the buttons at the bottom; held sideways the picture on
// the left, the rest on the right. On a tablet or desktop a window in the middle of the screen
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { CloseX } from '@/components/ui/CloseX';
import { VoiceControls } from '@/components/explorer/VoiceControls';
import { kokoroListeners, kokoroState, kokoroVoice, loadKokoro, sayParts, useVoiceOn, useVoiceOnly, useVoiceProg, voiceHush, voicePause, voiceResume, voiceSay } from '@/components/explorer/voice';
import { useRouter } from 'next/navigation';
import { CHAPTERS, Defs, SCENES, syncMarks } from './scenes';

const KEY0 = 9100;
// (the voice off: a scene lasts at least as long as its words take to read — about 0.38 s a word, and a moment more)
// (the voice off: the words go green one after another at about the pace they are read — 0.38 s a word)
const WORD_MS = 380;
const wordsOf = (s: string) => s.split(/\s+/).filter(Boolean);
const readMs = (s: string) => wordsOf(s).length * WORD_MS + 1500;

// The words of the scene: each one turns green (metallic, as in the app's balloons) once it is reached — said by the
// voice, or, with the voice off, read in the silent explanation's pace (it. 765, 767). `upto`: the word reached now
// (its index in the scene's words; −1: none yet)
function Words({ text, upto }: { text: string; upto: number }): ReactElement {
  let n = 0;
  return (
    <p className="tour-words">
      {sayParts(text).map((s, si) => (
        <span key={si}>
          {s.split(/\s+/).map((w, wi) => {
            const g = n++;
            return <span key={wi} className={`${g <= upto ? 'tour-said' : ''} ${g === upto ? 'tour-now' : ''}`}>{w}{' '}</span>;
          })}
        </span>
      ))}
    </p>
  );
}

export default function HowItWorks({ onClose }: { onClose: () => void }): ReactElement {
  const on = useVoiceOn();
  const only = useVoiceOnly();
  const pg = useVoiceProg();
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [t, setT] = useState(0);
  // (it. 776) a new voice chosen, or the natural voice just ready: the words said again, from the word reached, at once
  const [vrev, setVrev] = useState(0);
  // (it. 777) waiting for the natural voice before the first words (shown in the picture's corner)
  const [waiting, setWaiting] = useState(false);
  const sc = SCENES[i];
  const k = KEY0 + i;
  const words = wordsOf(sc.say);
  // (the scene's sync marks as word places: each mark's word found after the one before)
  const marks = useMemo(() => syncMarks(sc), [sc]);
  const clock = useRef(0);
  const pausedRef = useRef(false);
  pausedRef.current = paused || ended;
  // the narration of this scene: when it started on the scene's clock, from which word, the sentences' lengths of
  // what the voice was given (from that word on), and whether it is done
  // (`voice`: whether the voice was on when it started — the place is read the same way until the next start; `best`:
  // the furthest word reached — never back, so turning the voice off (which stops its words at once) loses nothing)
  const narr = useRef({ t0: 0, from: 0, lens: [] as number[], done: false, gen: 0, voice: false, best: -1, scene: -1, run: -1, wall: 0, free: false, stall: 0, lastR: -2, natural: false, waiting: false, giveUp: false });
  // (it. 767, Julian) the word reached so far — the voice turned on again goes on from it; turned off, the green goes
  // on from where the voice was
  const reached = useRef(-1);
  const at = useRef({ i: -1, run: -1 });

  // the word reached now: by the voice (its sentence and word, counted from where it started), or by the clock
  const n = narr.current;
  let upto: number;
  if (n.scene !== i || n.run !== run) upto = -1;
  else if (ended) upto = words.length - 1;
  else if (n.voice) {
    const mine = !!pg && pg.key === k && n.lens.length > 0;
    upto = !mine ? n.from - 1 : n.from + n.lens.slice(0, pg.s).reduce((a, b) => a + b, 0) + (pg.w === Infinity ? (n.lens[pg.s] ?? 1) - 1 : pg.w);
  } else upto = n.from + Math.floor(Math.max(0, t - n.t0) / WORD_MS);
  upto = Math.min(words.length - 1, Math.max(upto, n.scene === i && n.run === run ? n.best : -1));
  if (n.scene === i && n.run === run) n.best = upto;
  reached.current = upto;

  // a new scene (or the same one again): its clock from 0
  useEffect(() => { clock.current = 0; setT(0); }, [i, run]);
  // its words said — from the beginning of a new scene; when the voice is turned on or off, from the word reached
  useEffect(() => {
    const nr = narr.current;
    const gen = ++nr.gen;
    const fresh = at.current.i !== i || at.current.run !== run;
    at.current = { i, run };
    // (it. 778, Julian: the new voice said the last word again) on from the NEXT word — the one reached was said.
    // (it. 791, Julian: the tour began with "that move", not "Numbers that move") but coming from the silent reading
    // (the voice was off — also for an instant as the tour opens, before the voice setting is read), the word reached is
    // only the one being read: the voice starts WITH it
    const wasVoice = nr.voice && nr.scene === i && nr.run === run;
    nr.from = fresh ? 0 : Math.max(0, reached.current + (wasVoice ? 1 : 0));
    nr.t0 = clock.current;
    nr.done = false;
    nr.lens = [];
    nr.voice = on;
    nr.best = nr.from - 1;
    nr.wall = 0; nr.free = false; nr.stall = 0; nr.lastR = -2;
    // (whether the natural voice could say these words — if it was chosen but still loading, the device's voice says them)
    nr.natural = !kokoroVoice() || kokoroState === 'ready';
    nr.scene = i;
    nr.run = run;
    nr.waiting = false;
    setWaiting(false);
    if (!on) { voiceHush(); return undefined; }
    // (it. 777, Julian: the tour began in another voice for 2–3 s, then Heart came and said the last word again) the
    // natural voice chosen but not ready yet: nothing is said (and the picture waits) until it is — then the words
    // start in it from where they are. If it takes more than 6 s (a slow connection), the device's voice speaks instead
    if (kokoroVoice() && kokoroState !== 'ready' && kokoroState !== 'failed' && !nr.giveUp) {
      nr.waiting = true;
      setWaiting(true);
      void loadKokoro();
      const id = window.setTimeout(() => { if (narr.current.gen === gen) { narr.current.giveUp = true; setVrev(v => v + 1); } }, 6000);
      return () => window.clearTimeout(id);
    }
    if (nr.from >= words.length) { nr.done = true; return undefined; }
    const rest = words.slice(nr.from).join(' ');
    nr.lens = sayParts(rest).map(x => wordsOf(x).length);
    const { done } = voiceSay(rest, k);
    void done.then(() => { if (narr.current.gen === gen) narr.current.done = true; });
    if (pausedRef.current) voicePause();
    return undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, run, on, vrev]);
  // the clock: it runs while not paused; the scene ends after minMs and once its words are said (or read)
  useEffect(() => {
    if (ended) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      if (!pausedRef.current) {
        const n = narr.current;
        // (waiting for the natural voice: the picture holds, nothing counts)
        if (n.waiting) { raf = requestAnimationFrame(tick); return; }
        n.wall += dt;
        // (it. 769, Julian) with the voice the picture keeps pace with it: it may not pass the moment of a scene's `sync`
        // mark before the voice has reached that mark's word (it waits there); not before the voice has begun either.
        // If the voice makes no progress for 2.5 s (it. 770, Julian: 4 s was too long — a device whose voice doesn't start,
        // or one slow to begin), the picture goes on on its own; as soon as the voice moves again it is followed again
        let next = clock.current + dt;
        if (n.voice && !n.done) {
          const r = reached.current;
          if (r !== n.lastR) { n.lastR = r; n.stall = 0; n.free = false; }
          const cap = marks.find(m => m.w > r)?.ms;
          if (!n.free && cap !== undefined && next > cap) {
            next = Math.max(clock.current, cap);
            n.stall += dt;
            if (n.stall > 2500) n.free = true;
          }
        }
        if (next !== clock.current) { clock.current = next; setT(next); }
        // (with the voice: when it has said them — or, if a device's voice never says it finished, after twice the
        // time they take to read, and a little more)
        const read = n.wall, left = Math.max(0, words.length - n.from);
        const wordsDone = on ? n.done || read >= (left * WORD_MS + 1500) * 2 + 4000 : clock.current - n.t0 >= left * WORD_MS + 1500;
        if (clock.current >= sc.minMs && wordsDone) {
          if (i < SCENES.length - 1) { setI(i + 1); return; }
          setEnded(true);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, run, on, ended, sc, words.length, marks]);

  // (it. 776, Julian: Heart is the default, but another voice spoke first, and a voice chosen came only later) the
  // natural voice starts loading as the window opens; the moment it is ready, what is being said goes on in it
  useEffect(() => {
    if (kokoroVoice()) void loadKokoro();
    const f = () => {
      const n = narr.current;
      if (kokoroState === 'ready' && n.voice && !n.done && (n.waiting || !n.natural) && kokoroVoice()) setVrev(v => v + 1);
      // (it failed: the device's voice at once)
      if (kokoroState === 'failed' && n.waiting) setVrev(v => v + 1);
    };
    kokoroListeners.add(f);
    return () => { kokoroListeners.delete(f); };
  }, []);
  const togglePause = useCallback(() => {
    setPaused(p => {
      if (p) voiceResume(); else voicePause();
      return !p;
    });
  }, []);
  const goTo = useCallback((j: number) => {
    voiceHush();
    setEnded(false);
    setPaused(false);
    setI(j);
    setRun(r => r + 1);
  }, []);
  const router = useRouter();
  const close = useCallback(() => { voiceHush(); onClose(); }, [onClose]);

  // the page hidden (another app, the screen off): paused, as the app's explanations do
  useEffect(() => {
    const f = () => { if (document.visibilityState === 'hidden' && !pausedRef.current) { setPaused(true); voicePause(); } };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  // Esc closes; the page under the window doesn't scroll; the voice stops when the window goes
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); else if (e.key === ' ' && !(e.target as HTMLElement)?.closest('button')) { e.preventDefault(); togglePause(); } };
    window.addEventListener('keydown', key);
    const html = document.documentElement, was = html.style.overflow;
    html.style.overflow = 'hidden';
    // (it. 768) the page's own moving parts (the emblem's turning ring) held while the window is open: nothing under it
    // is drawn again and again
    html.classList.add('tour-open');
    return () => { window.removeEventListener('keydown', key); html.style.overflow = was; html.classList.remove('tour-open'); voiceHush(); };
  }, [close, togglePause]);

  // how far the scene is (its bar part fills with it)
  const span = Math.max(sc.minMs, on ? sc.minMs : readMs(sc.say));
  const frac = ended ? 1 : Math.min(1, t / span);
  const built = new Set(SCENES.map(s => s.chapter));
  const Visual = sc.Visual;
  const showWords = !(on && only);

  return (
    <div className="tour-back" data-site-keep onPointerDown={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="tour-win" role="dialog" aria-modal="true" aria-label="How it works">
        <CloseX corner onClick={close} radius="1.1rem" className="mx-corner-grade" />
        <div className="tour-top">
          <span className="tour-top-ic" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.4 2.1c0-.7.8-1.1 1.4-.7l5.3 3.9c.5.4.5 1.1 0 1.4l-5.3 3.9c-.6.4-1.4 0-1.4-.7z" fill="currentColor" /></svg></span>
          <span className="tour-title">How it works</span>
          {/* (it. 768) the voice's controls at the top right: their menu opens downwards, all of it on the screen */}
          <VoiceControls on={on} words className="tour-voice" onPicked={() => setVrev(v => v + 1)} />
        </div>
        {/* (it. 798, Julian) Aa — voice only: the words' panel slides down out of view and the picture grows after it, then
            "Voice only — press Aa…" comes up under the buttons at the top and the picture gives way a little for it; Aa
            again: the line goes up out of view, the picture rises to its place and draws back below, the words come up
            into theirs (tour.css .tour-off). A phone held sideways: the line where the words were */}
        <div className={`tour-main ${showWords ? '' : 'tour-off'}`}>
          <div className="tour-pic">
          <div className="tour-hint" aria-hidden={showWords}><p className="tour-words tour-only">Voice only — press <b className="tour-aa">Aa</b> to see the words.</p></div>
          <div className="tour-stage">
            <span className="tour-chap">{sc.chapter + 1} · {CHAPTERS[sc.chapter]}{waiting && on ? <em className="tour-wait"> · getting the voice ready…</em> : null}</span>
            <svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><Defs /><Visual t={t} /></svg>
            {/* (the end: straight to making an account) */}
            {ended && <button type="button" className="tour-cta" onClick={() => { close(); router.push('/signup'); }}>Create an account</button>}
            {paused && !ended && <button type="button" className="tour-big" onClick={togglePause} aria-label="Play">
              <svg viewBox="0 0 12 12"><path d="M3.4 2.1c0-.7.8-1.1 1.4-.7l5.3 3.9c.5.4.5 1.1 0 1.4l-5.3 3.9c-.6.4-1.4 0-1.4-.7z" fill="currentColor" /></svg>
            </button>}
          </div>
          </div>
          <div className="tour-side">
            <div className="tour-hint tour-hint-side" aria-hidden="true"><p className="tour-words tour-only">Voice only — press <b className="tour-aa">Aa</b> to see the words.</p></div>
            <div className="tour-fold" aria-hidden={!showWords}>
              <div className="tour-fold-in">
                <div className="tour-strip">
                  <Words text={sc.say} upto={upto} />
                </div>
              </div>
            </div>
            <div className="tour-trans">
              {/* (it. 772–773, Julian) Pause / Play here, beside Repeat, above (or beside) the chapters — on every screen */}
              <button type="button" onClick={togglePause} disabled={ended} className={`tour-btn tour-metal ${paused ? 'tour-play' : 'tour-pause'}`} aria-label={paused ? 'Play' : 'Pause'}>
                <svg viewBox="0 0 12 12" aria-hidden="true">{paused ? <path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /> : <path d="M3 1.5h2.2v9H3zM6.8 1.5H9v9H6.8z" fill="currentColor" />}</svg>
                <span className="tour-btn-w">{paused ? 'Play' : 'Pause'}</span>
              </button>
              <button type="button" onClick={() => goTo(0)} className={`tour-btn tour-metal tour-again ${ended ? 'tour-ring' : ''}`} aria-label="Repeat from the start">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /><path d="M4.4 1.6v3.3h3.3" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="tour-btn-w">Repeat</span>
              </button>
              {/* (it. 978, Julian) Exit: closes the window, as its ✕ does — near the thumb on a phone */}
              <button type="button" onClick={close} className="tour-btn tour-metal tour-exit" aria-label="Exit">
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                <span className="tour-btn-w">Exit</span>
              </button>
              <div className="tour-bar" role="group" aria-label="Chapters">
                {CHAPTERS.map((c, j) => {
                  const done = j < sc.chapter || (j === sc.chapter && ended);
                  const fill = done ? 1 : j === sc.chapter ? frac : 0;
                  const ok = built.has(j);
                  return (
                    <button key={c} type="button" disabled={!ok} onClick={() => goTo(SCENES.findIndex(s => s.chapter === j))} className="tour-part" aria-label={ok ? c : `${c} (soon)`} aria-current={j === sc.chapter || undefined}>
                      <span className="tour-part-bar"><i style={{ width: `${fill * 100}%` }} /></span>
                      <span className="tour-part-w">{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
