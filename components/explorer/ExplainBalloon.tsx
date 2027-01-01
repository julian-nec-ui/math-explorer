"use client";

// The explanation balloon in Learning (Julian, it. 232): the words a board says at each step (explainSay), in the look of
// Show me how's balloon (rounded, cyan edge, a little glow, its pointer up under what it speaks of). One balloon: it
// grows slowly out of its pointer the first time, then slides to what each new step speaks of while its words fade in
// again. Under the lowest of the things it points at, kept inside the board area; on a phone narrower (and so taller).
// 🔊 reads it aloud (the browser's own voice; on / off remembered)

// (it. 335) The voice itself is in voice.ts, its buttons in VoiceControls.tsx

import { KeyIcon } from '../ui/KeyIcon';
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { explainHold, explainSubscribe, type Say } from '../math/explain';
import { unblockKokoro, bestVoice, englishVoices, hush, KOKORO_VOICES, kokoroSupported, kokoroVoice, loadKokoro, pickVoice, sentences, speak, voiceResume, setVoiceOnly, VOICE_KEY, VOICE_NAME_KEY, voiceDone } from './voice';
import { ROUND, SilentNote, SpeakerToggle, Tip, VoiceOnly, WordsToggle } from './VoiceControls';
import { pauseState } from '../math/timing';
import { AddStrip } from './AddStrip';
import { VoiceDock } from './VoiceDock';
import { WandPointer } from './WandPointer';
// (it. 451, Julian) a colour's name in the words written in its colour ("P (blue)", "the green arrow")
import { colorOf, keepP } from '../testing/pics/probPics';

// (it. 494, refactor) where it goes — Pos, barsTop, placeBalloon — is in ./balloonPlace.ts
import { fracLine, fracNodes } from '../math/inlineFrac';
import { useBalloonMenu } from './useBalloonMenu';
import { useBalloonVoice } from './useBalloonVoice';
import { useBalloonFit } from './useBalloonFit';
import { useBalloonGlide } from './useBalloonGlide';
export { balloonHold } from './balloonHold';
// (it. 447) the tour's Aa demonstration: the balloon keeps its place while it changes size
export const AWAY_TEXT = 'Welcome back! Press Resume, and we go on from where we stopped.';
// (it. 987, Julian) `steps`: the explanation's lines (Learning) — the last balloon ("Done! …") offers a Summary of them
// (it. 1175, Julian: "he does not read there, he wants to hear it") `heard`: grade 1's Addition and Subtraction — only the voice, always on: no words, no
// Summary, no key that brings them back
export function ExplainBalloon({ viewRef, steps, heard = false }: { viewRef: RefObject<HTMLDivElement | null>; steps?: string[]; heard?: boolean }): ReactElement | null {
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
  const { setPos, posRef, boxRef, setStripAt, fastUntil, setPhone, phone, round, lastEl, pos, arrowRef, stripAt } = useBalloonGlide({ say, viewRef });
  const dodging = useRef(false);
  // (Julian: no single word left alone on the last line) the balloon is made as narrow as it can be without taking
  // more lines: its lines come out even (and the text is balanced too, text-wrap: balance). Once per text and width
  const fitKey = useRef('');
  const { fitWidth } = useBalloonFit({ fitKey, viewRef, say, setPos, heldRef, posRef, boxRef, setStripAt, dodging, fastUntil, setPhone });
  const { menu, setMenu, setVoice, setVoices, voice, spoken, spokenParts, voiceRef, talk, pg, kState, voices } = useBalloonVoice({ say, boxRef, viewRef, incoming, setSay, incomingRef, heard });
  const { keepSize, only: aa, sizeRef, dockRef, dockBox, menuBox, setMenuMaxW, setMenuUp, menuRef, menuMaxW, menuMaxH, menuUp, menuFlip } = useBalloonMenu({ menu, setMenu, menuHold, holdFor, setVoice, setVoices, boxRef });
  const only = aa || heard;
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
  const small = mini && !away && !silent && !heard;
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
            <div className="flex flex-col gap-2 min-w-[min(18.7rem,calc(100vw-3rem))] max-[22rem]:min-w-[calc(100vw-3.75rem)] animate-text-in">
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
        className={`relative w-fit ${phone ? (say.free ? 'max-w-[calc(100vw-2rem)] text-[1.05rem]'  : 'max-w-[min(15rem,calc(100vw-2.5rem))] text-[1.05rem]') : 'max-w-[30rem] text-[1.2rem]'} rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] ${small ? 'p-1' : `pl-[0.8rem] ${phone ? 'pr-[2.4rem] py-[0.6rem]' : 'pr-[2.7rem] py-[0.6rem]'} ${heard ? '' : 'min-h-[5.6rem]'}`} leading-snug font-semibold text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}>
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
        ) : away && !heard ? (
          <span key="away" data-no-pause className="animate-text-in flex items-center min-h-[4.4rem] max-w-[19rem] text-[0.95em] text-zinc-100">
            {AWAY_TEXT}
          </span>
        ) : silent ? (
          <span key="silent" data-no-pause className="animate-text-in flex items-center min-h-[4.4rem] max-w-[19rem] text-[0.92em] leading-[1.9] text-zinc-200">
            <span><SilentNote paused={mutePaused} onSpeaker={() => { releaseBtn(); toggleVoice(); }} onWords={() => { releaseBtn(); toggleWords(); }} /></span>
          </span>
        ) : hideWords ? <span key={heard ? 'heard' : `o${say.key}`} className={`flex items-center ${heard ? 'min-h-[2.6rem]' : 'min-h-[4.4rem]'}`}><VoiceOnly noSpeaker={!heard} icons={heard} row={heard} k={say.key} say={sayAgain} /></span> : (
        words
        )}
        {/* (it. 987, Julian) the last balloon: Summary opens the whole worked solution, numbered, the result in gold (it
            scrolls in the balloon when long); only in Learning, only here — no copy, no export */}
        {!small && !away && !silent && !heard && steps && /^Done/.test(say.text) && steps.length > 1 && <Summary key={`sum${say.key}`} steps={steps} onEnter={onBtnEnter} away={replay === say.key} />}
        {/* (it. 996) open: the fold button sits on the balloon's top-left corner, half outside it — over no word */}
        {!small && !away && !silent && !heard && <span className="absolute -top-3 -left-3 z-10 rounded-full bg-[#14232c] shadow-[0_2px_6px_rgba(0,0,0,0.5)]">{foldBtn}</span>}
        {/* 🔊 read aloud: on / off */}
        {/* 🔊 and, right after it, ▾ the voice menu (Julian: the arrow on the right, twice as big, the speaker's colour, so
            it reads as belonging to it; both light up under the pointer; their names show after 0.3 s). On a phone they
            have their own row at the bottom (the balloon one line taller) */}
        {/* (it. 446, Julian) one under the other on the right: the speaker (on / off), ▾ the voices, Aa the words */}
        <div ref={menuBox} className={`absolute flex flex-col items-center gap-0 top-1 right-1 ${small ? 'hidden' : ''}`}>
          {/* (it. 446, Julian) the speaker that shows the voice coming out is the on / off too (a red ✕ on it when off) */}
          {!heard && <SpeakerToggle k={say.key} on={voice} pulse={silent} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleVoice(); }} />}
          <button type="button" onMouseEnter={onBtnEnter} onClick={() => { releaseBtn(); setVoices(englishVoices()); setMenuMaxW(Math.max(160, (menuBox.current?.getBoundingClientRect().left ?? 300) - 12)); setMenuUp(false); setMenu(m => !m); }} aria-expanded={menu} aria-label="Choose the voice"
            className={`group relative w-6 h-7 flex items-center justify-center rounded-full cursor-pointer transition-[color,background-color,scale] duration-200 hover:scale-115 hover:text-cyan-300 hover:bg-white/10 ${voice ? 'text-[#86efa3]' : 'text-zinc-400'}`}>
            <svg viewBox="0 0 10 10" className={`w-3.5 h-3.5 transition-transform duration-200 ${menu ? 'rotate-180' : ''}`} aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {!menu && <Tip>Choose the voice</Tip>}
          </button>
          {!heard && <WordsToggle hidden={hideWords} pulse={silent} onEnter={onBtnEnter} onToggle={() => { releaseBtn(); toggleWords(); }} />}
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
