"use client";

import { KeyWords } from '../ui/KeyIcon';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement } from 'react';
import { LOW_QUERY, onMedia } from '../math/media';
import { setVoiceOn, setVoiceOnly, voiceAllowed, voiceHush, voicePause, voiceResume, voiceSay } from '../explorer/voice';
import { SilentNote, VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { TimesTable, useDeskLayout, type TimesApi } from '../explorer/TimesTable';
import { carryBoxes, withoutCarry, decOf, groupLabel, isMul2, LEVELS, mulNoCarry, resultOf, smallFromBig, type Question } from './model/additionModel';
import { ResultChart } from './ResultChart';
import { type AdditionTest } from './useAdditionTest';
import { markSaid, nodeText, saidMarker } from './demo/said';
import { useDemoArrow } from './demo/useDemoArrow';
import { useDemoMotion } from './demo/useDemoMotion';
import { DemoPane, DemoStep, demoCell, demoSteps, digitAt, mulCol, placeName, subCols, subExpr } from './demoSteps';
import { AGAIN, AnswerRow, BAND_WAIT, BORROW, CARRY, CHECK, CarryRow, Column, ERR_BOLD, Fit, HelpSign, LeaveTestDialog, NEXT, RIGHT, START_TEST, TestDialog, WRONG, gapsOf, widestOperand, zeroDelay } from './testUi';
import { lessonsTour } from './lessons/lessonsTour';
import { fracNodes } from '../math/inlineFrac';
import { HINT_KEY } from './demo/demoParts';
import { demoControls } from './demo/demoControls';
import { demoMoves } from './demo/demoMoves';
import { useDemoPlay } from './demo/useDemoPlay';
import { useDemoHint } from './demo/useDemoHint';
// (it. 494, refactor) nodeText / markSaid / saidMarker: ./demo/said.tsx
const subscribeLow = onMedia(LOW_QUERY);
export { markSaid, nodeText, saidMarker } from './demo/said';
// (it. 316, Lessons) the same demo inside a lesson: its own title and colour, and at the end More examples (new random
// ones of the same kind) and the way on (Try it / the next lesson)
// (it. 840) the steps of Show me how, every example's (what is told the first time only, where the mistake is shown):
// for the demo, and for a lesson's Show me in its PDF
export function demoItemsOf(qs: Question[], lesson: boolean): { q: Question; n: number; s: DemoStep }[] {
  const isFloat = (q: Question) => q.da !== undefined;
  const firstCarry = qs.findIndex(q => q.carry && !isFloat(q));
  const firstFloat = qs.findIndex(isFloat);
  // (the mistake: where forgetting the carry gives a wrong answer — not 1 digit, 8 + 7 is 15 either way)
  const wrongShows = (q: Question) => q.op !== 'div' && q.op !== 'frac' && !isMul2(q) && q.carry && (q.op === 'mul' ? mulNoCarry(q.a, q.b) : q.op === 'sub' ? smallFromBig(q.a, q.b) : withoutCarry(q.a, q.b)) !== resultOf(q);
  // (in a lesson the first example is worked out the right way first; the mistake comes after it)
  const later = (n: number) => !lesson || n >= 1;
  const mistakeInt = qs.findIndex((q, n) => wrongShows(q) && !isFloat(q) && later(n));
  const mistakeFloat = qs.findIndex((q, n) => wrongShows(q) && isFloat(q) && later(n));
  const firstGaps = qs.findIndex(q => gapsOf(q) > 0);
  return qs.flatMap((q, n) => demoSteps(q, { first: n === 0, firstCarry: n === firstCarry, firstFloat: n === firstFloat, firstGaps: n === firstGaps, mistake: n === mistakeInt || n === mistakeFloat }).map(s => ({ q, n, s })));
}
export type DemoLesson = { title: string; color: string; onMore: () => void; next?: { label: string; go: () => void }; onDone?: () => void };
export function Demo({ t, lesson }: { t: AdditionTest; lesson?: DemoLesson }): ReactElement {
  const qs = t.demo ?? [];
  const [items] = useState(() => demoItemsOf(qs, !!lesson));
  const [i, setI] = useState(0);
  // (it. 484, Julian) multiplication: the times table beside the column — what it shows is the last `tt` of this example up
  // to this step; a step that brings one, reached by going on (Play or »), presses the keys; any other way it is set at once
  const ttApi = useRef<TimesApi | null>(null);
  const hasTT = items.some(x => x.s.tt);
  const deskTT = useDeskLayout();
  const ttWas = useRef(-1);
  // (Julian) it waits for Play when it opens — so a child knows it was they who started it (Play glows meanwhile)
  const [paused, setPaused] = useState(true);
  const [started, setStarted] = useState(false);
  // (Julian) « / » step through and stop there: the demo goes on only with Play
  // Close while it plays: asked first, as when going to Learning (the demo waits meanwhile)
  const [askClose, setAskClose] = useState(false);
  const [askWasPaused, setAskWasPaused] = useState(false);
  // (Julian) Autoplay | Step by step — Autoplay when it opens: it plays by itself (Pause / Play). Step by step: only « »,
  // each one goes to its step, plays it from its start, and stops there (« » wait while it plays: `busy`)
  const [stepMode, setStepMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyT = useRef(0);
  const raf = useRef(0);
  // (Julian) "Now running…" and the step only once the switch and the buttons have stopped moving (850ms)
  const startT = useRef(0);
  const switchedAt = useRef(0);
  useEffect(() => () => { window.clearTimeout(busyT.current); window.clearTimeout(raf.current); window.clearTimeout(startT.current); }, []);
  // the help (the first time Step by step is picked — remembered — or with ?)
  const [help, setHelp] = useState<null | 'first' | 'again'>(null);
  // "Now running…" (a new key plays it again)
  const [badge, setBadge] = useState(0);
  // (Julian: "Running first step…" — or the step's number in its example when it starts further on)
  const [badgeStep, setBadgeStep] = useState(1);
  // (Julian) « » in Step by step: the same badge says "Processing step N…" — 0.4s in, 1.6s there, 0.4s out
  const [badgeKind, setBadgeKind] = useState<'run' | 'proc'>('run');
  const stepNo = (at: number) => at - items.findIndex(x => x.n === items[at].n) + 1;
  const announce = (at: number) => {
    if (!stepMode || at >= items.length) return;
    setBadgeKind('proc'); setBadgeStep(stepNo(at)); setBadge(b => b + 1);
  };
  // (a step played again with no step before it in its example: its frame is built anew)
  const [nonce, setNonce] = useState(0);
  const { startedRef, stepRef, startPlay, setIntroOn, introVoice, textOn, hint, setTextOn, hintRef, hintDx, triRef, setHint, setHintClosed } = useDemoHint({ started, stepMode, setStarted, setPaused });
  useEffect(() => {
    let live = true;
    let t2 = 0;
    const go = () => { if (live && !startedRef.current && !stepRef.current) startPlay(); if (live) setIntroOn(false); };
    const t1 = window.setTimeout(() => {
      if (!live || startedRef.current || stepRef.current || lessonsTour.on) { if (live) setIntroOn(false); return; } // (not during the How to use tour)
      if (introVoice && voiceAllowed()) {
        voiceResume();
        void voiceSay(lesson ? "Let's watch some examples." : "Let's see how it's done.", HINT_KEY - 1).done.then(() => { t2 = window.setTimeout(go, 300); });
      } else t2 = window.setTimeout(go, 1500);
    }, 1200);
    return () => { live = false; window.clearTimeout(t1); window.clearTimeout(t2); };
  // (once, when it opens)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { done, cur, playing, hintMark, awayRef, hintWord, voiceOn, morph, stepKey, only, silent, silentPaused, pg } = useDemoPlay({ i, items, paused, lesson, ttWas, ttApi, hasTT, nonce, stepMode, started, setPaused, setNonce, textOn, setI, hint, help });
  // the balloon's pointer: under what the step speaks of
  const wrap = useRef<HTMLDivElement>(null);
  // (it. 494, refactor) the pointer(s) under what a step speaks of: ./demo/useDemoArrow.ts
  // (it. 1233, Julian: the lessons on a phone held sideways) the words beside the sum, not under it: under it the sum's first rows went off the screen
  const beside = useSyncExternalStore(subscribeLow, () => window.matchMedia(LOW_QUERY).matches, () => false);
  const arrow = useDemoArrow(wrap, i, done, cur, textOn, stepMode, nonce, beside);
  // (it. 494, refactor) the carries moving, the band's flash, the digits fitted: ./demo/useDemoMotion.ts
  const { dropRef, bubbleRef, landed, setLanded } = useDemoMotion(wrap, i, done, cur, nonce);
  const level = LEVELS.find(l => l.id === t.level);
  const dense = widestOperand(qs) >= 4;
  const q = cur.q, s = cur.s;
  const gaps = gapsOf(q), boxes = carryBoxes(q);
  // (the lit column's last place in this example: when it moves on, its digits turn back half way)
  const prevItem = i > 0 && !done ? items[i - 1] : undefined;
  const prevBand = prevItem && prevItem.n === cur.n && prevItem.s.target === 'band' ? prevItem.s.band : undefined;
  const moved = s.target === 'band' && prevBand !== undefined && prevBand !== s.band;
  const pops = new Set(s.pop ?? []);
  // the carry the lit column uses: from the column before it (its digits, its own carry in, its sum)
  const recap = (() => {
    const k = s.target === 'band' ? s.band : undefined;
    if (k === undefined || k < 1 || !s.carry[k - 1] || (q.op !== 'mul' && s.carry[k - 1] !== '1')) return null;
    // (multiplication: the carry is the tens of the column before — its multiplication)
    if (q.op === 'mul') { const m = mulCol(q, k - 1); return { from: placeName(q, k - 1), expr: `${m.x} × ${q.b}${m.c ? ` + ${m.c}` : ''}`, sum: m.p, sub: false, carry: s.carry[k - 1] }; }
    // (subtraction: this column lent 1 to the one on its right — what that one did with it)
    if (q.op === 'sub') { const c = subCols(q)[k - 1]; return c ? { from: placeName(q, k - 1), expr: subExpr(c), sum: c.d, sub: true, carry: '1' } : null; }
    let c = 0, expr = '', sum = 0;
    for (let j = 0; j < k; j++) {
      const parts = [digitAt(q.a, j), digitAt(q.b, j)].filter((x): x is number => x !== null);
      sum = parts.reduce((x, y) => x + y, 0) + c;
      expr = [...parts, ...(c ? [1] : [])].join(' + ');
      c = sum >= 10 ? 1 : 0;
    }
    return c ? { from: placeName(q, k - 1), expr, sum, sub: false, carry: '1' } : null;
  })();
  const { pickMode, go, closeHelp } = demoMoves({ raf, busyT, setLanded, items, setBusy, setI, setNonce, startT, i, setBadgeKind, setBadgeStep, stepNo, setBadge, switchedAt, setTextOn, setStepMode, setPaused, setStarted, setHelp, help });
  // (in Step by step: which step of this example)
  const exSteps = items.filter(x => x.n === cur.n).length;
  const exStep = i - items.findIndex(x => x.n === cur.n) + 1;
  // (Julian) on Autoplay only « , only while paused, once a step has been done (to see it again; Play goes on from
  // there, as a video player does); » is Step by step's — on Autoplay it stays off
  const prevOff = i === 0 || (stepMode ? busy : playing || !started);
  const nextOff = done || (stepMode ? busy : true);
  const { modeSwitch, controls } = demoControls({ done, stepMode, pickMode, setHelp, playing, items, i, setPaused, announce, go, prevOff, nextOff, paused, started, hintMark, startPlay, awayRef, setNonce, hint, hintRef, hintDx, triRef, hintWord, voiceOn, setHint, setHintClosed, t, setAskWasPaused, setAskClose });
  const checkKey = <>
            <span data-demo-target="check" className={`${CHECK} pointer-events-none ${s.press ? 'mxk-down' : 'opacity-60'}`}><KeyWords n="check" t="Check" /></span>
            {s.wrong && <span className="animate-pop-in self-center text-[1.6rem] font-black leading-none" style={{ color: WRONG }} aria-label="Wrong">✗</span>}
  </>;
  // (it. 484) the times table: right of Check, near the column (a phone: the small one, under it when no room) 
  const timesTable = hasTT && <div className="self-start ml-2 sm:ml-8"><TimesTable disabled sizeRem={deskTT ? { s: 1.15, mini: false } : { s: 1.25, mini: true }} apiRef={ttApi} /></div>;
  return (
    // (Julian) opening: from both sides, meeting in the middle (animate-demo-in, 1s)
    <div className="animate-demo-in @container flex flex-col gap-3 sm:gap-4">
      {help && (
        <TestDialog id="step-help" icon="?" title={stepMode ? 'Step by step' : 'Autoplay'} onClose={closeHelp} ok={closeHelp} okLabel="Got it">
          {stepMode ? (
          <ul className="mt-3 flex flex-col gap-2 text-[0.95rem] leading-relaxed text-zinc-300">
            <li><HelpSign sign="next" /> <b className="text-[#66ffff]">Next</b>: goes to the next step, plays it from the start, then stops.</li>
            <li><HelpSign sign="prev" /> <b className="text-[#66ffff]">Previous</b>: goes back one step and plays it again.</li>
            <li>Every step waits for you: read it, look at the numbers, then press <HelpSign sign="next" /> when you are ready.</li>
            <li>Want it to play by itself again? Switch to <b className="text-[#66ffff]">Autoplay</b>.</li>
          </ul>
          ) : (
          <ul className="mt-3 flex flex-col gap-2 text-[0.95rem] leading-relaxed text-zinc-300">
            <li><HelpSign sign="play" /> <b className="text-[#66ffff]">Play</b>: the steps run by themselves, one after the other, and each one is explained.</li>
            <li><HelpSign sign="pause" /> <b className="text-[#66ffff]">Pause</b>: it stops where it is.<span className="block mt-1">While it is paused, <HelpSign sign="prev" /> goes back one step, to see it again.</span></li>
            <li>Press <b className="text-[#66ffff]">Resume</b> and it goes on from there.</li>
            <li>Want to go at your own pace? Switch to <b className="text-[#66ffff]">Step by step</b>.</li>
          </ul>
          )}
        </TestDialog>
      )}
      {askClose && <LeaveTestDialog t={t} onStay={() => { setAskClose(false); setPaused(askWasPaused); if (!askWasPaused) voiceResume(); }} onLeave={() => { setAskClose(false); t.endDemo(); }} />}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 low:flex-nowrap low:flex-row-reverse max-sm:low:justify-end">
        <div className="flex flex-col gap-0.5 low:min-w-0 low:text-right max-sm:low:hidden">
          <span className="low:hidden text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.12em]" style={{ color: lesson?.color ?? level?.color }}>{lesson ? lesson.title : <>Show me how · {level?.label}</>}</span>
          {!done && <span className="text-sm low:text-[0.72rem] low:leading-tight text-zinc-400">Example {cur.n + 1} of {qs.length} · {groupLabel(q)}{q.da !== undefined ? ' · decimals' : ''}{stepMode ? ` · step ${exStep} of ${exSteps}` : ''}</span>}
        </div>
        {/* (Julian) the ? halfway between the switch and « (the two gaps equal; « and the rest stay where they were) */}
        <div className="flex flex-wrap low:flex-nowrap low:shrink-0 low:[zoom:0.9] items-center gap-x-[0.5625rem] gap-y-2">
          {modeSwitch}
          {controls}
        </div>
      </div>
      <div className="relative">
        <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true">
          <div className="h-full transition-[width] duration-300" style={{ width: `${(Math.min(i, items.length) / items.length) * 100}%`, background: lesson?.color ?? level?.color }} />
        </div>
        {/* (Julian) Step by step starting: "Now running…" in the corner, metal, coming towards us and fading away (1.7s, once all has stopped moving) */}
        {badge > 0 && !done && (
          <span key={badge} aria-hidden="true" className={`${badgeKind === 'proc' ? 'animate-proc-badge' : 'animate-run-badge'} pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 z-40 flex items-center gap-[0.1em] rounded-full border border-[#8fa3b3]/60 bg-linear-[160deg,#2b3440_0%,#151b22_100%] px-2 sm:px-3 py-0.5 sm:py-1 text-[0.72rem] sm:text-[1rem] font-black uppercase tracking-[0.08em] sm:tracking-[0.12em] shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_0_18px_rgba(0,204,255,0.25),0_6px_14px_rgba(0,0,0,0.5)]`}>
            <span className="bg-linear-[90deg,#c9d6df_0%,#ffffff_30%,#7fdcff_55%,#e6eef3_80%,#9fb2c0_100%] bg-clip-text text-transparent">{badgeKind === 'proc' ? `Processing step ${badgeStep}` : badgeStep === 1 ? 'Running first step' : `Running step ${badgeStep}`}</span>
            {[0, 1, 2].map(d => <span key={d} className="animate-run-dot inline-block text-[#7fdcff]" style={{ animationDelay: `${d * 0.22}s` }}>.</span>)}
          </span>
        )}
      </div>
      {done ? (
        <div className="flex flex-col items-start gap-4 py-2">
          {/* (Julian) the result of the demo too, as after a test: the 3D ring (all right, of course), popping in */}
          <span className="animate-pop-in text-[1.6rem] sm:text-[2rem] font-black leading-none" style={{ color: RIGHT, textShadow: '0 0 18px rgba(0,153,76,0.45)' }}>Well done! {qs.length} / {qs.length}</span>
          <p className="text-[1.05rem] sm:text-[1.2rem] text-zinc-200 leading-relaxed">That&apos;s how it works. <b className="text-white">{lesson ? 'Want to see more?' : 'Now it\u2019s your turn!'}</b></p>
          {/* (the buttons before the ring, as after a test: in view at once on a phone; Close is the one up in the bar) */}
          <div className="flex flex-wrap gap-(--k-gap)">
            {lesson ? (<>
              <button type="button" data-lesson-more className={START_TEST} onClick={lesson.onMore}><KeyWords n="dice" t="More examples" /></button>
              {lesson.next && <button type="button" data-lesson-next className={NEXT} onClick={lesson.next.go}><KeyWords n="list" t={lesson.next.label} /></button>}
            </>) : <button type="button" className={START_TEST} onClick={t.start}><KeyWords n="play" t="Start test" /></button>}
            <button type="button" className={AGAIN} onClick={() => { setLanded(-1); setStepMode(false); setBusy(false); setNonce(x => x + 1); setI(0); setStarted(true); setTextOn(true); setPaused(false); }}><KeyWords n="again" t="Watch again" /></button>
          </div>
          {!lesson && <div className="animate-pop-in [animation-delay:0.25s]"><ResultChart score={qs.length} total={qs.length} /></div>}
        </div>
      ) : (
        <div ref={wrap} key={nonce} className={`relative flex ${beside ? 'flex-row items-start gap-5 scroll-mt-1' : 'flex-col gap-3 sm:gap-4'}`}>
          {s.carryUp !== undefined && landed !== i && (
            <span ref={bubbleRef} key={`b${i}`} aria-hidden="true" className="pointer-events-none absolute z-30 flex items-center justify-center font-black font-sans leading-none text-white opacity-0" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
              {/* (its green tile, apart: it fades in the box while the 1 stays) */}
              <span className={`absolute inset-0 rounded-[0.3em] border ${q.op === 'sub' ? 'border-[#ff8a8a] bg-linear-[180deg,#f05252_0%,#d42a2a_55%,#a3141f_100%] shadow-[0_0_14px_rgba(212,42,42,0.6),0_3px_8px_rgba(0,0,0,0.5)]' : 'border-[#3fae7a] bg-linear-[180deg,#1fb866_0%,#00994c_55%,#007a3d_100%] shadow-[0_0_14px_rgba(0,153,76,0.6),0_3px_8px_rgba(0,0,0,0.5)]'}`} />
              <span className="relative">{s.carryUp !== undefined ? s.carry[s.carryUp] || '1' : '1'}</span>
            </span>
          )}
          <div className={beside ? `flex flex-col gap-2 shrink-0 w-fit max-w-[55%] ${s.pane ? '' : 'pr-9'}` : 'contents'}>
          {q.sx && (
            <div data-demo-signed className="flex items-baseline gap-2 text-[1.35rem] sm:text-[1.6rem] font-black leading-none">
              <span className="text-white">{q.sx} =</span>
              {s.signedDone ? <span key="r" className="animate-pop-in" style={{ color: q.sr?.startsWith('−') ? '#ff6b9a' : RIGHT }}>{q.sr}</span> : <span className="text-zinc-500">?</span>}
            </div>
          )}
          <div className="flex flex-wrap items-end gap-x-3 sm:gap-x-4 gap-y-2">
            <Fit dep={cur.n}>
              <div data-demo-target="column" className="inline-block">
                {s.pane ? <DemoPane q={q} s={s} pops={pops} cols={widestOperand(qs)} dense={dense} /> : <Column q={q} cols={widestOperand(qs)} pad="3.2rem" dense={dense} roomy band={s.target === 'band' ? s.band : undefined} bandFromCarry={s.band !== undefined && s.band >= 1 && s.band - 1 < boxes} bandFrom={moved ? prevBand : undefined} hiDelay={moved ? `${BAND_WAIT + 1.4 + 0.2}s` : '1.5s'}
                  ghost={k => {
                    const filled = k >= gaps - s.zeros;
                    return (
                      <span data-demo-target="zero" className={`animate-zero-in flex items-center justify-center w-full h-full border border-dashed rounded-[0.12em] leading-none text-[#cbe1e7] ${filled ? 'border-[#b04a55] shadow-[0_0_10px_rgba(176,74,85,0.28)]' : 'border-zinc-300/80 animate-zero-glow'}`} style={zeroDelay(q, k)}>
                        {filled && <span className={`mx-zero-text ${pops.has(`z${k}`) ? 'animate-zero-pop' : ''}`}>0</span>}
                      </span>
                    );
                  }}
                  carry={<CarryRow n={boxes} dec={decOf(q)} labelAtLine sub={q.op === 'sub'} box={k => (
                    <span data-demo-carry={k} className={`relative flex items-center justify-center w-full h-full bg-zinc-950 border rounded-[0.12em] text-[0.66em] leading-none ${q.op === 'sub' ? 'text-[#ff6b6b]' : 'text-[#6be83f]'} ${s.drop && k === boxes - 1 ? 'border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.6)]' : 'border-[#b3e0ff]/85 shadow-[0_0_0.14em_rgba(179,224,255,0.4),0_0.05em_0.1em_rgba(0,0,0,0.55)]'}`}>
                      {s.carry[k] && !(s.carryUp === k && landed !== i) && <span data-demo-carry-digit style={{ '--cu': moved ? `${BAND_WAIT + 1.5}s` : '1.6s' } as unknown as CSSProperties} className={`${s.carryUp === k && landed === i ? 'inline-block animate-carry-settle' : pops.has(`k${k}`) ? 'animate-zero-pop' : s.target === 'band' && s.band === k + 1 && prevBand !== s.band ? 'inline-block animate-carry-used' : ''} ${s.drop && k === boxes - 1 ? 'opacity-30' : ''} ${s.carry[k] === '1' ? 'font-sans' : ''}`}>{s.carry[k]}</span>}
                      {/* (the carry coming down: a copy of it, green, flown from here into its place in the answer) */}
                      {s.drop && k === boxes - 1 && <span ref={dropRef} aria-hidden="true" className="absolute inset-0 z-20 flex items-center justify-center font-sans pointer-events-none" style={{ color: CARRY }}>{s.carry[k] || '1'}</span>}
                    </span>
                  )} />}
                  answer={<AnswerRow n={s.cells.length} dec={decOf(q)} cell={k => demoCell(s.cells[k], pops.has(`c${k}`), q.carry && q.op !== 'sub' && k === s.cells.length - 1, s.marks[k], !!s.drop && k === s.cells.length - 1, k)} />} />}
              </div>
            </Fit>
            {!beside && checkKey}
            {!beside && timesTable}
          </div>
          </div>
          <div className={beside ? 'flex-1 min-w-0 flex flex-col gap-3 self-stretch' : 'contents'}>
          {/* the balloon: rounded, a little glow, its pointer up under what it speaks of; it comes in at each step */}
          {/* (Julian) only as wide as its text, ~15px on each side of it; a long text wraps — up to the frame's width on a
              phone, 34rem from sm (tablet, desktop), where the text is also a little bigger */}
          {/* (Julian) one balloon that stays: it slides to what the step speaks of together with the band (1.1s, the same
              ease), its pointer too, and its words change as it goes (they fade in) */}
          {/* (Julian) hidden until Play is first pressed — before that nothing has begun; then it fades in (0.6s). On a
              wrapper: the balloon's own entrance animation holds its opacity */}
          <div className={beside ? 'sticky top-1 z-[5]' : undefined} style={{ opacity: textOn || stepMode ? 1 : 0, visibility: textOn || stepMode ? 'visible' : 'hidden', transform: textOn || stepMode ? 'none' : 'scale(0.92)', transformOrigin: `${arrow ? arrow.left + (arrow.xs[0] + arrow.xs[arrow.xs.length - 1]) / 2 : 0}px 0px`,
            // (Julian, it. 209) a little slower, popping up: 1s, growing from 92% with a soft overshoot
            transition: 'opacity 1000ms ease-out, transform 1000ms cubic-bezier(0.34, 1.4, 0.5, 1), visibility 0ms' }}>
          <div ref={morph} data-demo-balloon className={`${s.err ? ERR_BOLD : '[&_b:not([style])]:text-[#00ccff]'} animate-dialog-in relative transition-[margin-left] duration-[1400ms] ease-in-out w-fit max-w-full sm:max-w-[34rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[6.4rem] low:pr-[0.68rem]! py-[0.55rem] max-sm:pb-[2.4rem] low:pb-[2.3rem]! text-[0.98rem] sm:text-[1.15rem] low:text-[0.95rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}
            style={{ ...(arrow ? { marginLeft: arrow.left, minWidth: arrow.minW } : {}), transitionDelay: moved ? `${BAND_WAIT}s` : '0s' }} role="status" aria-live="polite">
            {/* (Julian) its pointer: only the arrow up — no square turned on its corner (its lower half showed over the
                balloon as a background), exactly centred on what it points at (14px wide, its middle at arrow.x) */}
            {/* (beside the sum: one pointer, to the left, level with what it speaks of) */}
            {beside && <svg aria-hidden="true" viewBox="0 0 9 14" className="absolute overflow-visible transition-[top] duration-300 ease-out" style={{ left: -8, top: `min(${(arrow?.y ?? 24) - 7}px, calc(100% - 26px))`, width: 9, height: 14 }}><polygon points="9,0 0.6,7 9,14" fill="#1c3440" /><polyline points="9,0 0.6,7 9,14" fill="none" stroke="rgba(165,243,252,0.9)" strokeWidth="1" strokeLinejoin="round" /></svg>}
            {(beside ? [] : arrow?.xs ?? [24]).map((x, n) => {
              // (one shape at any size: w wide, h = 4/7 of it, its base on the balloon's edge)
              const w = arrow?.size ?? 14, h = w * 4 / 7 + 1; // (+1px taller, Julian)
              return (
                <svg key={n} aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className="absolute overflow-visible transition-[left] duration-[1400ms] ease-in-out" style={{ left: x - w / 2, top: 1 - h, width: w, height: h, transitionDelay: moved ? `${BAND_WAIT}s` : '0s' }}>
                  <polygon points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="#1c3440" />
                  {/* (Julian) its outline a lighter shade of the balloon's cyan edge */}
                  <polyline points={`0,${h} ${w / 2},${h * 0.075} ${w},${h}`} fill="none" stroke="rgba(165,243,252,0.9)" strokeWidth="1" strokeLinejoin="round" />
                </svg>
              );
            })}
            {/* (it. 315) 🔊 and the voice menu, as on Learning's balloon: top right; on a phone in their own row at the bottom */}
            <VoiceControls words on={voiceOn} up onPicked={() => { voiceResume(); voiceSay(nodeText(s.text), stepKey); }} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 low:top-auto! low:bottom-1 z-10" />
            <span key={`${i}${only ? "o" : silent ? "s" : "t"}`} className={`animate-text-in block [text-wrap:pretty] ${silent ? 'leading-[1.9]' : ''}`}>
              {silent ? <SilentNote paused={silentPaused.current} onSpeaker={() => setVoiceOn(true)} onWords={() => setVoiceOnly(false)} /> : only ? <VoiceOnly k={stepKey} say={() => { voiceHush(); voiceResume(); voiceSay(nodeText(s.text), stepKey); }} pause={stepMode ? undefined : { paused, toggle: () => { if (paused) voiceResume(); else voicePause(); setPaused(p => !p); } }} /> : fracNodes(voiceOn ? markSaid(s.text, nodeText(s.text), saidMarker(nodeText(s.text), pg, stepKey, voiceOn)) : s.text)}
              {/* (Julian) Step by step: where the carry used here came from — the column before it, and its sum */}
              {stepMode && recap && !only && !silent && (
                <span className="mt-1.5 block border-t border-cyan-400/25 pt-1.5 text-[0.85em] text-zinc-300">{recap.sub ? <>↳ This column lent <b style={{ color: BORROW }}>1</b> to the {recap.from}: {recap.expr} = {recap.sum}.</> : <>↳ The <b style={{ color: CARRY }}>{recap.carry}</b> came from the {recap.from}: {recap.expr} = {recap.sum}.</>}</span>
              )}
            </span>
          </div>
          </div>
          {beside && <div className="flex items-start gap-3">{checkKey}{timesTable}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
