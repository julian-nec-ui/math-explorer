"use client";

// (it. 951, Julian — mock-up "Volume: turn the shapes", How it is built) How each shape is built, animated: a flat figure
// (light yellow) moved or turned into the solid — lift a circle (cylinder), spin a rectangle; lift a shrinking circle,
// spin a triangle, carve it out of a cylinder (cone); grow and shrink a circle, spin a half circle (sphere); point → line
// → square → cube; lift a shrinking square, stack thinner layers (pyramid). With voice and words (or one of them); every
// word turns green as the voice says it (onboundary; a steady timer when the voice doesn't report). The next step only
// once the animation is done and the voice has finished its sentence. The frames are drawn by VolSpin (`frame`)
import { KeyIcon } from '../../ui/KeyIcon';
import { keyC } from './bigKey';
import { bringFigure } from './bringFig';
import { wakeHold } from '../../explorer/wakeLock';
import { useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../../explorer/voice';
import { VoiceControls } from '../../explorer/VoiceControls';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { type VolT } from './volGeo';
import { VO_COL, type BFrame, type Turn } from './volSpace';
import { type PyrBase } from './pyrBases';
import { waysOf } from './volWays';

let sayN = 0;

// (it. 996, Julian) `onHome`: Build it first brings the shape back to its start (as Back to the start does) — it is built
// as seen from there — and gives that turn
export function VolBuild({ t, r, h, a, b = 0, onFrame, small = false, pb, turn, onHome, c = VO_COL[0][0] }: { c?: string; t: VolT; r: number; h: number; a: number; b?: number; onFrame: (f: BFrame | null) => void; small?: boolean; pb?: PyrBase; turn?: Turn; onHome?: () => Promise<Turn> }): ReactElement {
  // (it. 964) the pyramid's base, and the turn the shape has when Build it is pressed (which side is right, back, …)
  const viewRef = useRef(turn);
  viewRef.current = turn;
  const ways = waysOf(t, r, h, a, pb, undefined, b), names = Object.keys(ways);
  const [way, setWay] = useState(names[0]);
  const voiceOn = useVoiceOn(), only = useVoiceOnly() && voiceOn, pg = useVoiceProg();
  const [playing, setPlaying] = useState(false);
  // (it. 1052, Julian: "while it explains, the phone or tablet must not dim and go to sleep") a shape being built holds the screen on
  useEffect(() => { wakeHold('build', playing); return () => wakeHold('build', false); }, [playing]);
  const [caption, setCaption] = useState<{ words: string[]; said: number; key: number } | null>(null);
  // (the words last shown, kept while the box closes)
  const lastCap = useRef<typeof caption>(null);
  if (caption) lastCap.current = caption;
  const shownCap = caption ?? lastCap.current;
  const live = useRef({ onFrame });
  live.current = { onFrame };
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => { if (!names.includes(way)) setWay(names[0]); }, [t, names, way]);
  // a new shape or new numbers: stop
  useEffect(() => () => stopRef.current(), [t, r, h, a, b, pb]);

  const pgRef = useRef(pg);
  pgRef.current = pg;
  const go = () => {
    let cancelled = false;
    stopRef.current = () => { cancelled = true; setPlaying(false); };
    setPlaying(true);
    // (it. 1040: built again — the box left from last time closes first, animated, and opens again with the new words)
    const was = !!caption;
    if (was) setCaption(null);
    void Promise.all([onHome ? onHome() : Promise.resolve(viewRef.current), new Promise(res => window.setTimeout(res, was ? 520 : 0)), bringFigure(true)]).then(([v]) => { if (!cancelled) play((v as Turn | undefined) ?? viewRef.current); });
  };
  const play = (view?: Turn) => {
    const steps = waysOf(t, r, h, a, pb, view, b)[names.includes(way) ? way : names[0]];
    // (it. 961, Julian: the drawing came before the voice) each step: the voice starts first; the drawing starts
    // LEAD ms after the voice is really heard (Heart needs a moment to make its sound) — or, without the voice, after
    // the first words; the next step only once both the drawing and the sentence are finished
    const LEAD = 900, LEAD_WORDS = 900, WORD = 330;
    let si = 0, t0 = performance.now(), drawAt = Infinity, raf = 0, speaking = false, timer = 0, alive = true, saidK = -1, heardAt = Infinity, key = 0;
    // (Julian) the app's own voice: the 🔊 / Aa / voice menu, the same as everywhere else
    const voiced = voiceOn && voiceAllowed();
    const startStep = (i: number) => {
      si = i; t0 = performance.now(); drawAt = Infinity;
      const words = steps[i][1].split(/\s+/).filter(Boolean);
      key = 70000 + ++sayN; saidK = -1; heardAt = Infinity;
      setCaption({ words, said: -1, key });
      window.clearInterval(timer);
      if (!voiced) {
        drawAt = t0 + LEAD_WORDS;
        let k = -1; timer = window.setInterval(() => { k++; saidK = k; setCaption(c => (c ? { ...c, said: k } : c)); if (k >= words.length - 1) window.clearInterval(timer); }, WORD);
        return;
      }
      speaking = true;
      voiceHush(); voiceResume();
      const said = voiceSay(steps[i][1], key);
      void said.ready.then(() => { if (alive && si === i) { heardAt = performance.now(); drawAt = heardAt + LEAD; } });
      void said.done.then(() => { if (si === i) speaking = false; });
    };
    const tick = () => {
      if (!alive) return;
      const [sec, txt] = steps[si], now = performance.now(), el = now - drawAt, x = el <= 0 ? 0 : Math.min(1, el / (sec * 1000));
      // (how many words are said: from the voice's own word marks, else guessed from the time since it was heard)
      const p = pgRef.current, w = !voiced ? saidK : p && p.key === key ? (Number.isFinite(p.w) ? p.w : Infinity) : now > heardAt ? (now - heardAt) / 380 : -1;
      live.current.onFrame(steps[si][2](x, w));
      const drawn = x >= 1 && el >= sec * 1000 + 350;
      const next = voiced ? drawn && !speaking : drawn && now - t0 >= txt.split(/\s+/).length * WORD + 500;
      if (next) {
        if (si < steps.length - 1) startStep(si + 1);
        else { window.setTimeout(() => { if (alive) stop(true); }, 1800); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    const stop = (keepWords = false) => {
      alive = false; cancelAnimationFrame(raf); window.clearInterval(timer);
      if (voiced) voiceHush();
      live.current.onFrame(null); setPlaying(false);
      if (!keepWords) setCaption(null);
    };
    stopRef.current = () => stop();
    if (!alive) return;
    setPlaying(true);
    startStep(0);
    raf = requestAnimationFrame(tick);
  };
  // the word being said: from the voice when it speaks, else from the timer
  const saidAt = (c: { said: number; key: number; words: string[] }) => (voiceOn && pg && pg.key === c.key ? (Number.isFinite(pg.w) ? pg.w : c.words.length - 1) : c.said);

  return (
    <div data-vo-build className="w-full flex flex-col items-center gap-2" style={{ fontFamily: 'Inter, system-ui, sans-serif', ...keyC(c) }}>
      <div className="flex flex-wrap items-center justify-center gap-(--k-gap)">
        <span data-vo-how className={`font-bold text-slate-400 ${small ? 'w-full text-center text-[0.62rem] [@media(min-width:37.5rem)_and_(min-height:37.5rem)]:text-[0.8rem]' : 'text-[0.78rem]'}`}>How it is built:</span>
        {names.map((n, i) => <button key={n} type="button" disabled={playing} aria-pressed={n === way} className={`mxq is-row ${n === way ? 'is-on' : ''}`} style={{ animation: `voChipIn 0.9s ${(0.3 + i * 0.15).toFixed(2)}s cubic-bezier(.3,.6,.2,1) both` }} onClick={() => setWay(n)}>{n}</button>)}
        {/* (it. 1072) Build it: the board's one main key; Stop, as every Stop, red. Both labels share one grid cell: the key keeps its width */}
        <button type="button" data-vo-build-go className={`${playing ? 'mxk mxk-st h-[1.95rem]! text-[0.82rem]! px-[0.8rem]!' : 'mxb is-row'} inline-grid! justify-items-center`} onClick={() => (playing ? stopRef.current() : go())}>
          <span style={{ gridArea: '1/1' }} aria-hidden={playing} className={`inline-flex items-center gap-1.5 ${playing ? 'invisible' : ''}`}><KeyIcon n="play" />Build it</span>
          <span style={{ gridArea: '1/1' }} aria-hidden={!playing} className={`inline-flex items-center gap-1.5 ${playing ? '' : 'invisible'}`}><KeyIcon n="stop" />Stop</span>
        </button>
<VoiceControls words on={voiceOn} />
      </div>
      {/* (it. 1040, Julian: "the box should not just appear: the window grows down, then the words come up from the back, zooming
          in") the row opens (0.45 s), then the box comes in (opacity, a slight zoom); it closes the same way — the card, and the Back
          key under it, follow */}
      {!only && (
        <div aria-hidden={!caption} style={{ display: 'grid', gridTemplateRows: caption ? '1fr' : '0fr', transition: 'grid-template-rows .45s cubic-bezier(.3,.7,.3,1)', width: '100%', justifyItems: 'center' }}>
          <div style={{ overflow: 'hidden', minHeight: 0, display: 'flex', justifyContent: 'center', width: '100%' }}>
            {shownCap && (
              <p aria-live="polite" className={`max-w-[40rem] rounded-xl border border-[#2b3a48] bg-[linear-gradient(180deg,#1b2530,#121922)] px-3.5 py-2 text-center font-bold text-slate-200 text-balance ${small ? 'text-[0.8rem]' : 'text-[1rem]'}`}
                style={caption ? { animation: 'voCapIn .55s cubic-bezier(.3,.7,.3,1) .3s both' } : { opacity: 0, transform: 'scale(.92)', transition: 'opacity .25s ease, transform .3s ease' }}>
                {shownCap.words.map((w, i) => <span key={i} className="transition-colors duration-150" style={{ color: caption && i <= saidAt(shownCap) ? '#86efac' : undefined, textShadow: caption && i === saidAt(shownCap) ? '0 0 10px rgba(134,239,172,.45)' : undefined }}>{w}{i < shownCap.words.length - 1 ? ' ' : ''}</span>)}
              </p>
            )}
          </div>
        </div>
      )}
      <FloatStop on={playing} onStop={() => stopRef.current()} />
    </div>
  );
}

// (it. 1050, Julian: "while it is being built, a Stop appears, gently, animated — on a phone under Cube, there is room; sideways
// in line with Pyramid, to the right; bevelled like our keys") the shape tabs' first row: under its last tab (upright phone: Cube;
// one row: Pyramid), its right edge on that tab's; read every frame (a phone's page scrolls); on the page itself (a portal)
function FloatStop({ on, onStop }: { on: boolean; onStop: () => void }): ReactElement | null {
  const ref = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ r?: number; l?: number; t: number } | null>(null);
  useEffect(() => {
    if (!on) { setAt(null); return; }
    let raf = 0, last = '';
    const look = () => {
      // (it. 1057: the tabs are a carousel now — its arrows mark where the row starts and ends)
      const aL = document.querySelector<HTMLElement>('[data-vo-arrow="-1"]')?.getBoundingClientRect(), aR = document.querySelector<HTMLElement>('[data-vo-arrow="1"]')?.getBoundingClientRect();
      const card = document.querySelector<HTMLElement>('[data-vo-board]')?.getBoundingClientRect();
      if (aL && aR && card && aR.width > 0) {
        const bw = ref.current?.offsetWidth || 64, bh = ref.current?.offsetHeight || 26;
        // (a phone: right under the right arrow, its right edge on the arrow's; the page scrolled past it: at the screen's top)
        let next: { r?: number; l?: number; t: number } = { r: Math.round(window.innerWidth - aR.right), t: Math.round(Math.max(aR.bottom + 8, 8)) };
        // (it. 1190) a phone on its side: the picture is at the left, the sliders and the keys at the right: over the picture's corner
        if (window.matchMedia('(orientation: landscape) and (max-height: 37.49rem)').matches) next = { l: Math.round(card.left + 10), t: Math.round(Math.max(aL.bottom + 8, 8)) };
        // (it. 1055, Julian: "on a computer, a laptop, a tablet — upright and sideways — in the corner left of Cylinder, in the way of
        // nothing") a tablet or wider: the card's left corner, on the row of the tabs, if it fits before the left arrow
        if (window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches && card.left + 10 + bw <= aL.left - 10)
          next = { l: Math.round(card.left + 10), t: Math.round(aL.top + (aL.height - bh) / 2) };
        const key = `${next.r}:${next.l}:${next.t}`;
        if (key !== last) { last = key; setAt(next); }
      }
      raf = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, [on]);
  if (!on || typeof document === 'undefined') return null;
  return createPortal(
    <button ref={ref} type="button" data-vo-float-stop onClick={onStop} aria-label="Stop building"
      className="mxk mxk-mini mxk-st fixed z-40"
      style={{ ...(at?.l !== undefined ? { left: at.l } : { right: at?.r ?? -200 }), top: at?.t ?? -200, visibility: at ? 'visible' : 'hidden', animation: 'voStopIn .45s cubic-bezier(.3,.8,.3,1.2) .15s both' }}>
      <KeyIcon n="stop" />Stop
    </button>,
    document.body,
  );
}
