"use client";

// (it. 763, Julian) The "How it works" window: the scenes (scenes.tsx) one after another, the app's own voice with its
// controls (🔊 on / off, the voice menu, Aa: the words or voice only), the words turning green as they are said, Pause /
// Play, Repeat, and the chapters as the progress bar's parts (pressed: that chapter). Made for a phone first (Julian:
// links are shared by text message — opened on a phone): there it fills the screen, the picture on top, the words in
// their own band under it (they can never cover the picture), the buttons at the bottom; held sideways the picture on
// the left, the rest on the right. On a tablet or desktop a window in the middle of the screen
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { CloseX } from '@/components/ui/CloseX';
import { VoiceControls } from '@/components/explorer/VoiceControls';
import { sayParts, useVoiceOn, useVoiceOnly, useVoiceProg, voiceHush, voicePause, voiceResume, voiceSay } from '@/components/explorer/voice';
import { useRouter } from 'next/navigation';
import { CHAPTERS, Defs, SCENES } from './scenes';

const KEY0 = 9100;
// (the voice off: a scene lasts at least as long as its words take to read — about 0.38 s a word, and a moment more)
const readMs = (s: string) => s.split(/\s+/).length * 380 + 1500;

// The words of the scene, each one turning green (metallic, as in the app's balloons) once the voice has said it (it. 765)
function Words({ text, k }: { text: string; k: number }): ReactElement {
  const pg = useVoiceProg();
  const mine = !!pg && pg.key === k;
  return (
    <p className="tour-words">
      {sayParts(text).map((s, si) => (
        <span key={si}>
          {s.split(/\s+/).map((w, wi) => {
            const said = mine && (si < pg.s || (si === pg.s && wi <= pg.w));
            const now = mine && si === pg.s && wi === pg.w;
            return <span key={wi} className={`${said ? 'tour-said' : ''} ${now ? 'tour-now' : ''}`}>{w}{' '}</span>;
          })}
        </span>
      ))}
    </p>
  );
}

export default function HowItWorks({ onClose }: { onClose: () => void }): ReactElement {
  const on = useVoiceOn();
  const only = useVoiceOnly();
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [t, setT] = useState(0);
  const sc = SCENES[i];
  const k = KEY0 + i;
  const clock = useRef(0);
  const pausedRef = useRef(false);
  pausedRef.current = paused || ended;
  // the narration of this scene: when it started on the scene's clock, and whether it is done
  const narr = useRef({ t0: 0, done: false, gen: 0 });

  // a new scene (or the same one again): its clock from 0
  useEffect(() => { clock.current = 0; setT(0); }, [i, run]);
  // its words said (again when the voice is turned on or off: from their beginning)
  useEffect(() => {
    const n = narr.current;
    const gen = ++n.gen;
    n.t0 = clock.current;
    n.done = false;
    if (!on) { voiceHush(); return; }
    const { done } = voiceSay(sc.say, k);
    void done.then(() => { if (narr.current.gen === gen) narr.current.done = true; });
    if (pausedRef.current) voicePause();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, run, on]);
  // the clock: it runs while not paused; the scene ends after minMs and once its words are said (or read)
  useEffect(() => {
    if (ended) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      if (!pausedRef.current) {
        clock.current += dt;
        setT(clock.current);
        const n = narr.current;
        // (with the voice: when it has said them — or, if a device's voice never says it finished, after twice the
        // time they take to read, and a little more)
        const read = clock.current - n.t0;
        const wordsDone = on ? n.done || read >= readMs(sc.say) * 2 + 4000 : read >= readMs(sc.say);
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
  }, [i, run, on, ended, sc]);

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
    return () => { window.removeEventListener('keydown', key); html.style.overflow = was; voiceHush(); };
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
          How it works
        </div>
        <div className="tour-main">
          <div className="tour-stage">
            <span className="tour-chap">{sc.chapter + 1} · {CHAPTERS[sc.chapter]}</span>
            <svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><Defs /><Visual t={t} /></svg>
            {/* (the end: straight to making an account) */}
            {ended && <button type="button" className="tour-cta" onClick={() => { close(); router.push('/signup'); }}>Create an account</button>}
            {paused && !ended && <button type="button" className="tour-big" onClick={togglePause} aria-label="Play">
              <svg viewBox="0 0 12 12"><path d="M3.4 2.1c0-.7.8-1.1 1.4-.7l5.3 3.9c.5.4.5 1.1 0 1.4l-5.3 3.9c-.6.4-1.4 0-1.4-.7z" fill="currentColor" /></svg>
            </button>}
          </div>
          <div className="tour-side">
            <div className="tour-strip">
              <VoiceControls on={on} words className="tour-voice" />
              {showWords ? <Words text={sc.say} k={k} /> : <p className="tour-words tour-only">Voice only — press Aa to see the words.</p>}
            </div>
            <div className="tour-trans">
              <button type="button" onClick={togglePause} disabled={ended} className={`tour-btn ${paused ? 'tour-play' : 'tour-pause'}`} aria-label={paused ? 'Play' : 'Pause'}>
                <svg viewBox="0 0 12 12" aria-hidden="true">{paused ? <path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /> : <path d="M3 1.5h2.2v9H3zM6.8 1.5H9v9H6.8z" fill="currentColor" />}</svg>
                <span className="tour-btn-w">{paused ? 'Play' : 'Pause'}</span>
              </button>
              <button type="button" onClick={() => goTo(0)} className={`tour-btn tour-again ${ended ? 'tour-ring' : ''}`} aria-label="Repeat from the start">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /><path d="M4.4 1.6v3.3h3.3" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className="tour-btn-w">Repeat</span>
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
