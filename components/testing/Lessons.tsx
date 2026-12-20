"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { setVoiceOn, setVoiceOnly, useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { SilentNote, useOnlyMorph, VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { wakeHold } from '../explorer/wakeLock';
import { type Question } from './model/additionModel';
import { Demo, markSaid, nodeText, RESUME, saidMarker, SHOW_ME, TIGHT } from './AdditionTest';
import { type AdditionTest } from './useAdditionTest';
import { TryIt } from './TryIt';
import { lessonsTour } from './lessons/lessonsTour';
import { onHold } from '../explorer/logoutGuard';
import { CountCtx, countTotalMs } from './lessons/lessonCount';
import { SlideToggle, FitScale } from '../explorer/ModeToggle';
import { type LessonDef, lessonQuestions } from './lessons/lessonExamples';
import { LESSON_COLOR } from './pics/lessonPics';
import { LESSONS } from './lessons/lessonsAdd';
import { SUB_LESSONS } from './lessons/lessonsSub';
import { MUL_LESSONS } from './lessons/lessonsMul';
import { DIV_LESSONS } from './lessons/lessonsDiv';
import { FRAC_LESSONS } from './lessons/lessonsFrac';
import { PROB_LESSONS } from './lessons/lessonsProb';
import { LINE_LESSONS } from './lessons/lessonsLines';
import { ProbTest, ProbTry, probShowPages, type Level, type Maker } from './probTry';
import { LINE_LEVELS, makeLine } from './model/lineModel';
import { PLACE_LEVELS, makePlace } from './model/pvModel';
import { PLACE_LESSONS } from './lessons/lessonsPlace';
import { MT_LEVELS, makeMt } from './model/mtModel';
import { MT_LESSONS } from './lessons/lessonsMoneyTime';
import { EF_LEVELS, makeEf } from './model/efModel';
import { EF_LESSONS } from './lessons/lessonsEqualFrac';
import { TH_LEVELS, makeTh } from './model/thModel';
import { TH_LESSONS } from './lessons/lessonsTenths';
import { RA_LEVELS, makeRa } from './model/raModel';
import { RA_LESSONS } from './lessons/lessonsRatios';
import { PP_LEVELS, makePp } from './model/ppModel';
import { PP_LESSONS } from './lessons/lessonsProportions';
import { PY_LEVELS, makePy } from './model/pyModel';
import { PY_LESSONS } from './lessons/lessonsPythagoras';
import { FN_LEVELS, makeFn } from './model/fnModel';
import { FN_LESSONS } from './lessons/lessonsFunctions';
import { EQ_LEVELS, makeEq } from './model/eqModel';
import { EQ_LESSONS } from './lessons/lessonsEquations';
import { SY_LEVELS, makeSy } from './model/syModel';
import { SY_LESSONS } from './lessons/lessonsSystems';
import { VO_LEVELS, makeVo } from './model/voModel';
import { VO_LESSONS } from './lessons/lessonsVolume';
import { EF_STORE, TH_STORE, RA_STORE, PP_STORE, PY_STORE, FN_STORE, EQ_STORE, SY_STORE, VO_STORE, LINE_STORE, MT_STORE, PV_STORE } from '../../lib/testStore';
import { type LessonsState } from './useLessons';
import { fracNodes } from '../math/inlineFrac';
import { ExportPdfButton } from './pdf/ExportPdf';

// (it. 835) how wide a picture is drawn, words sticking out of its SVG included (a graph's axis name: "notebooks")
const drawnWidth = (el: HTMLElement): number => {
  const r = el.getBoundingClientRect();
  let l = r.left, rt = r.right;
  el.querySelectorAll('svg text, svg foreignObject').forEach(t => { const b = t.getBoundingClientRect(); if (b.width) { l = Math.min(l, b.left); rt = Math.max(rt, b.right); } });
  // (centred in its box: the side that sticks out most counts on both sides)
  return r.width + 2 * Math.max(0, r.left - l, rt - r.right);
};
export { useLessons, type LessonsState } from './useLessons';
// (it. 331) split: lessonPics (the pictures), lessonExamples (random numbers, examples, the lesson type), lessonsAdd /
// lessonsSub (the lessons themselves), useLessons (open lesson, progress); this file: the list, a lesson, Learn
// Lessons (Julian, it. 316): addition taught from the very beginning, one small lesson after the other — Basic (units
// and tens, 1 digit, 10 and more, 2 digits without and with carry, 3 digits, big numbers) then Advanced (decimals, and
// next numbers with a minus). Each lesson: Learn (a few pictures, each with its words in the balloon, said aloud with
// the words turning green, as everywhere) → Show me (3–4 random examples worked out step by step: the demo of Show me
// how; More examples gives new ones) → Try it (the child does each step: next iteration).
// What is done is remembered (LESSONS_KEY): ✓ Learn, ✓ Show me.

// the lessons of an operation (multiplication since it. 337, division and fractions since it. 338)
export const lessonsOf = (op: string): LessonDef[] | null => (op === 'addition' ? LESSONS : op === 'subtraction' ? SUB_LESSONS : op === 'multiplication' ? MUL_LESSONS : op === 'division' ? DIV_LESSONS : op === 'fractions' ? FRAC_LESSONS : op === 'probability' ? PROB_LESSONS : op === 'lines' ? LINE_LESSONS : op === 'placevalue' ? PLACE_LESSONS : op === 'moneytime' ? MT_LESSONS : op === 'equalfrac' ? EF_LESSONS : op === 'tenths' ? TH_LESSONS : op === 'ratios' ? RA_LESSONS : op === 'proportions' ? PP_LESSONS : op === 'pythagoras' ? PY_LESSONS : op === 'functions' ? FN_LESSONS : op === 'equations' ? EQ_LESSONS : op === 'systems' ? SY_LESSONS : op === 'volume' ? VO_LESSONS : null);

// (it. 839) the lessons' list: Export PDF · All N lessons (in the frame's top row)
export function LessonsExportButton({ op, opLabel }: { op: string; opLabel: string }): ReactElement | null {
  const list = lessonsOf(op);
  return list ? <ExportPdfButton list={list} opLabel={opLabel} /> : null;
}

// ——— Learn: the pictures one by one, each with its words ———
export const LEARN_KEY = 700_000;
// (it. 353, Julian) « Back / Next » when they can be pressed: brighter, a little up, a glow in their colour (off: nothing —
// PUSH turns pointer events off)
const NAV_HOVER = 'hover:brightness-125 hover:-translate-y-0.5';
// (it. 591, Julian) `intro`: before the first picture, after a moment, the lesson is announced — "Lesson 1: Units and tens.
// Let's start!" — said and shown; then the pictures go on by themselves (Autoplay). Not during the How to use tour
export type LearnIntro = { head: string; title: string; say: string };
export function Learn({ def, seed, onEnd, endLabel, intro }: { def: LessonDef; seed: number; onEnd: () => void; endLabel: string; intro?: LearnIntro }): ReactElement {
  const [introOn, setIntroOn] = useState(() => !!intro && !lessonsTour.on);
  const [pages] = useState(() => def.pages?.() ?? []);
  const [p, setP] = useState(0);
  const page = pages[p];
  // (it. 363, Julian: "pe ce apăsăm ca să vedem exemplele? Nu se spune") the last page says which button: Show me
  const toShow = p === pages.length - 1 && !!def.examples && !!page;
  const text = toShow ? <>{page.text} {/examples/i.test(nodeText(page.text)) ? <>Press <b>Show me</b> to see them.</> : <>Press <b>Show me</b> to watch some examples.</>}</> : page?.text;
  const plain = nodeText(text);
  const voiceOn = useVoiceOn();
  const only = useVoiceOnly() && voiceOn;
  // (it. 450, Julian) the voice and the words both off: nothing to follow — the page waits (Autoplay doesn't go on);
  // either one back on: the page from its beginning (said again, or its time to read it again)
  const silent = useVoiceOnly() && !voiceOn;
  // (it. 467, Julian) the page hidden — the screen off, another app —: the voice stops; back, the page is said again from
  // its beginning (Autoplay waits for its words, as always)
  const [backN, setBackN] = useState(0);
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'hidden') voiceHush(); else setBackN(n => n + 1); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const morph = useOnlyMorph<HTMLDivElement>(only ? 1 : silent ? 2 : 0);
  const pg = useVoiceProg();
  const key = LEARN_KEY + (seed % 100) * 100 + p;
  // (the page's words all said — or, with the voice off, 1.5s for reading them: Next glows)
  const [heardAt, setHeardAt] = useState(-1);
  const heard = heardAt === p;
  // (it. 591) the announcement: 1.2 s of quiet, then said (or a time to read it), then the first picture
  useEffect(() => {
    if (!introOn || !intro) return;
    let live = true;
    let t2 = 0;
    const t1 = window.setTimeout(() => {
      if (!live) return;
      if (voiceOn && !silent && voiceAllowed()) {
        voiceResume();
        void voiceSay(intro.say, LEARN_KEY - 1).done.then(() => { if (live) t2 = window.setTimeout(() => { if (live) setIntroOn(false); }, 500); });
      } else t2 = window.setTimeout(() => { if (live) setIntroOn(false); }, 2200);
    }, 1200);
    return () => { live = false; window.clearTimeout(t1); window.clearTimeout(t2); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introOn]);
  useEffect(() => {
    let live = true;
    if (silent || introOn) return;
    // (it. 348: and for its counting, done on its own with the voice off)
    if (!voiceOn || lessonsTour.on || !voiceAllowed()) { const id = window.setTimeout(() => { if (live) setHeardAt(p); }, Math.max(1500, countTotalMs(plain) + 400)); return () => { live = false; window.clearTimeout(id); }; }
    voiceResume();
    const { done } = voiceSay(plain, key);
    void done.then(() => { if (live) setHeardAt(p); });
    return () => { live = false; };
  // (a new page, the voice turned on; the announcement over)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, voiceOn, silent, backN, introOn]);
  useEffect(() => () => { if (!lessonsTour.on) voiceHush(); }, []);
  const last = p === pages.length - 1;
  const go = (to: number) => { voiceHush(); setP(to); };
  // (it. 348, Julian) Autoplay | Step by step: on Autoplay the next picture comes by itself once this one's words are
  // all said (with the voice off: a time to read them, ~60ms a letter, and its counting); the last one waits for Show me.
  // (Julian, it. 351) on Autoplay « Back and Next » are off — as in Show me; Step by step is the pause. The last page's
  // button (Show me / Next lesson) stays on
  // (it. 591, Julian) Autoplay every time a lesson opens — Step by step if picked, until the lesson is left (no longer
  // remembered: a child coming back starts on Autoplay again)
  const [auto, setAuto] = useState(true);
  // (it. 470) the screen kept on while Autoplay turns the pages by itself
  useEffect(() => { wakeHold('lessons', auto && !last); return () => wakeHold('lessons', false); }, [auto, last]);
  const pickAuto = (a: boolean) => setAuto(a);
  // (it. 593) Log out asking: Autoplay waits (the voice is paused by Log out itself)
  const [held, setHeld] = useState(false);
  useEffect(() => onHold(setHeld), []);
  useEffect(() => {
    if (!auto || last || lessonsTour.on || silent || introOn || held) return;
    if (voiceOn) { if (!heard) return; const id = window.setTimeout(() => go(p + 1), 1400); return () => window.clearTimeout(id); }
    const id = window.setTimeout(() => go(p + 1), Math.max(3000, 1200 + plain.length * 60, countTotalMs(plain) + 1500));
    return () => window.clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, heard, p, voiceOn, silent, introOn, held]);
  const bottomRef = useRef<HTMLDivElement>(null);
  // (the balloon and « Back / Next » in view: on a phone held sideways they can be under the frame's edge — after the
  // picture has grown in)
  useEffect(() => {
    // (it. 825) also when the announcement ends: the first page's balloon was left under the frame's edge
    const id = window.setTimeout(() => bottomRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 450);
    return () => window.clearTimeout(id);
  }, [p, introOn]);
  // (it. 835) the picture never wider than its box: a tablet upright, the lessons' column narrow beside the board — a
  // graph (Slope & Lines) at its bigger tablet / desktop size went past the box on both sides; made smaller to fit
  const picZoom = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = picZoom.current;
    if (!el) return;
    const run = () => {
      el.style.zoom = '';
      const w = drawnWidth(el), room = (el.parentElement?.clientWidth ?? w) - 12;
      const base = window.matchMedia('(min-width: 48rem) and (max-height: 37.4375rem)').matches ? 0.8 : window.matchMedia('(min-width: 48rem)').matches ? 1.35 : 1;
      if (w > room) el.style.zoom = String(Math.max(0.4, (base * room) / w));
    };
    run();
    const id = window.setTimeout(run, 300);
    window.addEventListener('resize', run);
    return () => { window.clearTimeout(id); window.removeEventListener('resize', run); };
  }, [p, introOn]);
  if (!page) return <></>;
  // (it. 591) the announcement, where the first picture will be: the lesson's number and title, its words in the balloon
  if (introOn && intro) return (
    <div className="flex flex-col gap-3 sm:gap-4" data-lesson-intro>
      <div className="animate-dialog-in flex flex-col justify-center items-center gap-1 min-h-[7rem] land:min-h-[5.5rem] py-6 px-4 rounded-xl border border-zinc-800 bg-zinc-950/40 text-center">
        <span className="text-[0.85rem] sm:text-[0.95rem] font-black uppercase tracking-[0.18em]" style={{ color: LESSON_COLOR }}>{intro.head}</span>
        <span className="text-[1.5rem] sm:text-[2rem] font-black text-white [text-wrap:balance]">{intro.title}</span>
      </div>
      <div className="self-center w-fit max-w-full sm:max-w-[36rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] py-[0.55rem] text-[1rem] sm:text-[1.15rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)] animate-[fadeSlow_0.9s_ease-in-out_both]" role="status" aria-live="polite">{intro.say}</div>
    </div>
  );
  // (it. 826, Julian) a phone held sideways: two columns — the picture left, the balloon and the buttons right
  return (
    <div className="flex flex-col gap-3 sm:gap-4 land:grid land:grid-cols-2 land:items-start land:gap-3">
      <div key={`pic${p}`} data-lesson-pic className="animate-dialog-in flex justify-center items-center min-h-[7rem] land:min-h-[5.5rem] py-2 rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-x-auto">
        {/* (bigger where there is room: tablet / desktop) */}
        <div ref={picZoom} className="desk:[zoom:1.35] land:[zoom:0.8]"><CountCtx.Provider value={{ key, plain, voice: voiceOn && !lessonsTour.on, heard }}>{page.pic}</CountCtx.Provider></div>
      </div>
      <div ref={bottomRef} className="flex flex-col gap-3 sm:gap-4">
      <div ref={morph} data-lesson-balloon className={`relative self-center w-fit max-w-full sm:max-w-[36rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[6.4rem] land:pr-[0.68rem]! py-[0.55rem] max-sm:pb-[2.4rem] land:pb-[2.3rem] text-[1rem] sm:text-[1.15rem] land:text-[0.95rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)] [&_b:not([style])]:text-[#00ccff]`} role="status" aria-live="polite">
        <VoiceControls words on={voiceOn} up onPicked={() => { voiceResume(); voiceSay(plain, key); }} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 land:top-auto! land:bottom-1 z-10" />
        <span key={`${p}${only ? "o" : silent ? "s" : "t"}`} className={`animate-[fadeSlow_0.9s_ease-in-out_both] block [text-wrap:pretty] ${silent ? 'leading-[1.9]' : ''}`}>{silent ? <SilentNote paused={auto && !last} onSpeaker={() => setVoiceOn(true)} onWords={() => setVoiceOnly(false)} /> : only ? <VoiceOnly k={key} say={() => { voiceHush(); voiceResume(); voiceSay(plain, key); }} /> : fracNodes(voiceOn ? markSaid(text, plain, saidMarker(plain, pg, key, voiceOn)) : text)}</span>
      </div>
      {/* (on a phone held sideways the switch stands beside « Back / Next: one row, so the picture keeps more room) */}
      <div className="flex flex-col items-center gap-3 sm:gap-4 land:flex-row land:flex-wrap land:justify-center land:gap-2.5">
      <SlideToggle value={auto ? 'auto' : 'step'} options={['auto', 'step']} labels={[<FitScale key="a">Autoplay</FitScale>, <FitScale key="s">Step by step</FitScale>]} onChange={v => pickAuto(v === 'auto')} className="w-[14rem] land:w-[9.5rem]"
        ariaLabel={auto ? 'Autoplay (switch to step by step)' : 'Step by step (switch to autoplay)'} />
      <div className="flex items-center justify-center gap-3">
        <button type="button" data-lesson-prev className={`${SHOW_ME} ${TIGHT} ${NAV_HOVER} hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35),0_0_14px_rgba(106,168,224,0.7)]`} disabled={p === 0 || (auto && !lessonsTour.on)} onClick={() => go(p - 1)}>« Back</button>
        <span className="flex items-center gap-1.5" aria-label={`Picture ${p + 1} of ${pages.length}`}>
          {pages.map((_, k) => <span key={k} className={`block rounded-full transition-all duration-300 ${k === p ? 'w-4 h-2 bg-violet-400' : k < p ? 'w-2 h-2 bg-violet-400/60' : 'w-2 h-2 bg-zinc-600'}`} />)}
        </span>
        <button type="button" data-lesson-next-page className={`${RESUME} ${TIGHT} ${NAV_HOVER} hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35),0_0_14px_rgba(79,191,111,0.75)] ${heard && (!auto || last) ? 'animate-[playHint_1.6s_ease-in-out_infinite]' : ''}`} disabled={auto && !last && !lessonsTour.on} onClick={() => (last ? onEnd() : go(p + 1))}>{last ? endLabel : 'Next »'}</button>
      </div>
      </div>
      </div>
    </div>
  );
}

// ——— the list ———
export function Card({ def, n, done, here, onOpen }: { def: LessonDef; n: number; done: { learn?: boolean; show?: boolean; try?: boolean }; here: boolean; onOpen: (at?: 'learn' | 'show' | 'try') => void }): ReactElement {
  // (it. 342, Julian: the cards taller, less crowded) the labels on their own row under the number, from its left edge,
  // less round; all the cards of a section the same height (the grid's rows: auto-rows-fr), and of both sections where
  // two columns are narrow (tablet upright, phone sideways: titles and labels take two lines)
  // (it. 343, Julian: a child presses them) Learn / Show me / Try it are buttons: straight to that part of this lesson
  // (the card itself still opens Learn); bigger, a shadow under them, pushed down when pressed, the edge lit on hover.
  // Start here stays a label, a tag on the card's top edge
  const PILL = 'whitespace-nowrap rounded-[0.3rem] border px-[0.6rem] py-[0.32rem] text-[0.74rem] font-bold uppercase tracking-wide leading-none';
  const part = (on: boolean | undefined, label: string, at: 'learn' | 'show' | 'try') => (
    <button type="button" data-lesson-go={at} onClick={e => { e.stopPropagation(); onOpen(at); }}
      className={`${PILL} cursor-pointer bg-linear-[180deg,#262a34_0%,#17191f_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.6),0_3px_6px_rgba(0,0,0,0.35)] transition-[border-color,color,filter,translate,box-shadow] duration-150 hover:brightness-125 active:translate-y-[2px] active:shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] ${on ? 'border-[#00994c] text-[#4ade80] hover:border-[#4ade80] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.6),0_0_10px_rgba(74,222,128,0.45)]' : 'border-zinc-600 text-zinc-300 hover:border-violet-400 hover:text-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.6),0_0_10px_rgba(167,139,250,0.5)]'}`}>
      {on ? '✓ ' : ''}{label}
    </button>
  );
  const inner = (
    <>
      {/* (Start here: a tag on the card's top edge, so the three buttons keep one row) */}
      {here && !def.soon && <span className="absolute -top-[0.5rem] right-3 rounded-[0.3rem] border border-violet-400 bg-violet-500 px-[0.45rem] py-[0.2rem] text-[0.62rem] font-black uppercase tracking-wide leading-none text-white shadow-[0_2px_6px_rgba(0,0,0,0.5)]">Start here</span>}
      <span className="flex items-center gap-3 min-w-0">
        <span className={`shrink-0 flex items-center justify-center w-[2.1rem] h-[2.1rem] rounded-full text-[1rem] font-black ${def.soon ? 'bg-zinc-800 text-zinc-500' : 'bg-violet-500/25 text-violet-200 border border-violet-400/60'}`}>{n}</span>
        <span className="flex flex-col items-start gap-[0.4rem] min-w-0 text-left">
          <span className={`text-[0.98rem] font-black leading-tight ${def.soon ? 'text-zinc-400' : 'text-white'}`}>{def.title}</span>
          <span className="text-[0.78rem] leading-tight text-zinc-400">{fracNodes(def.sub)}</span>
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5 mt-auto pt-3.5">
        {def.soon ? <span className={`${PILL} border-amber-500/60 font-bold text-amber-300`}>Coming next</span>
          : <>{part(done.learn, 'Learn', 'learn')}{def.examples && part(done.show, 'Show me', 'show')}{def.examples && !def.noTry && part(done.try, 'Try it', 'try')}</>}
      </span>
    </>
  );
  return def.soon ? (
    <div data-lesson-card={def.id} className="flex flex-col items-stretch p-2.5 pb-3 sm:@max-[32rem]:min-h-[10.6rem] rounded-xl border border-dashed border-zinc-700 bg-zinc-950/30 opacity-80">{inner}</div>
  ) : (
    // (a div, not a button: buttons can't hold buttons)
    <div role="button" tabIndex={0} data-lesson-card={def.id} onClick={() => onOpen()} onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(); } }}
      className={`relative flex flex-col items-stretch p-2.5 pb-3 sm:@max-[32rem]:min-h-[10.6rem] rounded-xl border bg-zinc-950/40 cursor-pointer transition-[background-color,box-shadow,translate] duration-200 hover:bg-zinc-800/60 hover:-translate-y-px ${here ? 'border-violet-400 shadow-[0_0_14px_rgba(139,92,246,0.35)]' : 'border-zinc-700'}`}>{inner}</div>
  );
}

// the lessons inside the frame: the list, or one lesson (Learn / Show me)
export function LessonsView({ ls, op, opLabel, onAddition }: { ls: LessonsState; op: string; opLabel: string; onAddition?: () => void }): ReactElement {
  const list = lessonsOf(op) ?? LESSONS;
  const sub = op === 'subtraction', mul = op === 'multiplication', div = op === 'division', frac = op === 'fractions', prob = op === 'probability', lines = op === 'lines', place = op === 'placevalue', mt = op === 'moneytime', ef = op === 'equalfrac', th = op === 'tenths', ra = op === 'ratios', pp = op === 'proportions', py = op === 'pythagoras', fn = op === 'functions', eq = op === 'equations', sy = op === 'systems', vo = op === 'volume';
  const anyTry = list.some(d => d.examples && !d.noTry);
  // (it. 324) the tour's Try it: a lesson with two digits and a carry / borrow
  lessonsTour.tryAt = sub ? 2 : mul ? 3 : div ? 4 : frac ? 2 : prob ? 1 : place || mt || ef || th || ra || pp || py || fn || eq || sy || vo ? 2 : 4;
  lessonsTour.advanced = vo ? 'the sphere, finding the height, which holds the most, and real-life volumes' : sy ? 'elimination, no solution or infinitely many, and stories' : fn ? 'the slope, crossing the y-axis, and the rule from a table' : eq ? 'a minus, x on both sides, and stories' : py ? 'finding a leg, right triangle or not, ladders and distances' : pp ? 'proportional or not, solving a proportion, and using k' : ra ? 'the simplest form, the part of the whole, and the unit rate' : th ? 'tenths as hundredths, comparing decimals, and money' : ef ? 'the simplest form, comparing fractions, and comparing with one half' : mt ? 'the fewest coins, making change, later and earlier, and 24-hour time' : place ? '10 more and 10 less, trading ten ones for a ten, and one hundred' : lines ? 'fraction slopes, y for any x, the slope from two points, flat lines and lines going down' : prob ? 'two things at once: or, and, trees, and trying it many times' : div ? 'bigger numbers, and going on after the point' : frac ? 'harder denominators, multiplying and dividing fractions, and fractions with a minus' : 'decimal numbers, and numbers with a minus';
  lessonsTour.tryWord = div || frac || prob || lines || place || mt || ef || th || ra || pp || py || fn || eq || sy || vo ? 'box' : 'column';
  const firstOpen = list.findIndex(d => !d.soon && !(ls.progress[d.id]?.learn && (!d.examples || (ls.progress[d.id]?.show && (d.noTry || ls.progress[d.id]?.try)))));
  if (onAddition || !lessonsOf(op)) return (
    <div className="flex flex-col items-start gap-3 py-2">
      <p className="text-[1rem] text-zinc-300">Lessons for <b className="text-white">{opLabel}</b> are coming soon. Start with the <b className="text-[#66ffff]">Addition</b> lessons.</p>
      <button type="button" className={`${RESUME} ${TIGHT}`} onClick={() => onAddition?.()}>Addition lessons</button>
    </div>
  );
  if (ls.open === null) return (
    <div className="animate-demo-in flex flex-col gap-4">
      <p className="text-[0.95rem] sm:text-[1.05rem] text-zinc-300 leading-relaxed">Learn {vo ? <>about volume: cylinders, cones and spheres</> : sy ? <>to solve systems of equations</> : fn ? <>about functions</> : eq ? <>to solve equations</> : py ? <>about the Pythagorean theorem</> : pp ? <>about proportions</> : ra ? <>about ratios</> : th ? <>about tenths and hundredths</> : ef ? <>about equal fractions</> : mt ? <>about money and time</> : place ? <>about tens and ones</> : lines ? <>about slopes and straight lines</> : prob ? <>about probability</> : frac ? <>about fractions</> : <>to {sub ? 'subtract' : mul ? 'multiply' : div ? 'divide' : 'add'}</>} <b className="text-white">step by step</b>, from the very beginning. {list.some(d => d.examples) ? <>Each lesson: <b className="text-violet-300">Learn</b>, then <b className="text-violet-300">Show me</b> examples{anyTry ? <>, then <b className="text-violet-300">Try it</b> yourself</> : null}.</> : <>Each lesson: <b className="text-violet-300">Learn</b>, with pictures, read aloud. Show me and Try it are coming next.</>}</p>
      {(['basic', 'advanced'] as const).map(part => (
        <section key={part} className="flex flex-col gap-2">
          <h3 className="text-[0.8rem] font-black uppercase tracking-[0.18em]" style={{ color: part === 'basic' ? LESSON_COLOR : '#f0abfc' }}>{part === 'basic' ? 'Basic' : 'Advanced'}{part === 'advanced' && <span className="ml-2 normal-case tracking-normal font-semibold text-zinc-500">when Basic is done</span>}</h3>
          <div className="@container grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 auto-rows-fr gap-x-2 gap-y-3">
            {list.map((d, i) => d.part === part && <Card key={d.id} def={d} n={i + 1} done={ls.progress[d.id] ?? {}} here={i === firstOpen} onOpen={at => ls.openLesson(i, at)} />)}
          </div>
        </section>
      ))}
    </div>
  );
  return <Lesson ls={ls} list={list} opLabel={opLabel} />;
}

export function Lesson({ ls, list, opLabel }: { ls: LessonsState; list: LessonDef[]; opLabel: string }): ReactElement {
  const i = Math.min(ls.open ?? 0, list.length - 1);
  const def = list[i];
  const nextI = list.findIndex((d, k) => k > i && !d.soon);
  // (new random ones each time: Show me's examples, and each round of Try it — 3 exercises)
  const makeQs = useCallback((): Question[] => lessonQuestions(def), [def]);
  const examples = useMemo(() => makeQs(), [makeQs, ls.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const makeTry = useCallback(() => makeQs().slice(0, 3), [makeQs]);
  const { mark, setPart, setSeed, openLesson, close } = ls;
  const t = useMemo(() => ({ demo: examples, endDemo: close, level: 'beginner', start: () => {} }) as unknown as AdditionTest, [examples, close]);
  const onShowDone = useCallback(() => mark(def.id, 'show'), [mark, def.id]);
  const tab = (on: boolean, n: number, label: string, go?: () => void, soon = false) => (
    <button type="button" data-lesson-tab={label} onClick={go} disabled={soon}
      className={`${soon ? 'max-sm:hidden' : ''} flex items-center gap-1.5 land:gap-1 h-8 land:h-7 pl-1 land:pl-2.5 pr-2.5 rounded-full border text-[0.72rem] land:text-[0.66rem] font-black uppercase tracking-wider transition-colors duration-200 ${on ? 'border-violet-400 bg-violet-500/30 text-white' : soon ? 'border-zinc-800 text-zinc-600 cursor-default' : 'border-zinc-700 text-zinc-300 cursor-pointer hover:bg-zinc-800/70'}`}>
      <span className={`flex land:hidden items-center justify-center w-6 h-6 rounded-full text-[0.75rem] ${on ? 'bg-violet-400 text-zinc-950' : 'bg-zinc-800'}`}>{n}</span>{label}{soon && <span className="normal-case tracking-normal font-semibold text-zinc-600">soon</span>}
    </button>
  );
  const nextLabel = nextI >= 0 ? 'Next lesson »' : 'All lessons';
  const toNext = () => (nextI >= 0 ? openLesson(nextI) : close());
  return (
    <div className="flex flex-col gap-3 sm:gap-4 land:gap-2">
      {/* (it. 826) sideways: the title and the three parts in one row (the title cut short if it must) */}
      <div className="flex flex-wrap land:flex-nowrap items-center justify-between gap-x-4 land:gap-x-3 gap-y-2 land:-mt-[2.5rem] land:ml-[12rem] land:h-8">
        {/* (it. 839) Export PDF · This lesson, beside the lesson's title (the three parts keep their one row on a phone) */}
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="min-w-0 text-[0.95rem] sm:text-[1.1rem] land:text-[0.8rem] land:truncate font-black uppercase tracking-[0.1em] land:tracking-[0.06em]" style={{ color: LESSON_COLOR }}>Lesson {i + 1} · {def.title}</span>
          <ExportPdfButton list={list} at={i} opLabel={opLabel} />
        </span>
        <div className="flex flex-wrap land:flex-nowrap land:shrink-0 items-center gap-1.5 land:gap-1">
          {tab(ls.part === 'learn', 1, 'Learn', () => { voiceHush(); setPart('learn'); setSeed(x => x + 1); })}
          {def.examples && tab(ls.part === 'show', 2, 'Show me', () => { voiceHush(); setPart('show'); setSeed(x => x + 1); })}
          {def.examples && !def.noTry && tab(ls.part === 'try', 3, 'Try it', () => { voiceHush(); setPart('try'); setSeed(x => x + 1); })}
        </div>
      </div>
      {ls.part === 'learn' ? (
        <Learn key={`l${ls.seed}`} def={def} seed={ls.seed} endLabel={def.examples ? 'Show me »' : nextLabel} intro={{ head: `Lesson ${i + 1}`, title: def.title, say: `Lesson ${i + 1}: ${def.title}. Let's start!` }}
          onEnd={() => { mark(def.id, 'learn'); if (def.examples) { voiceHush(); setPart('show'); setSeed(x => x + 1); } else toNext(); }} />
      ) : def.prob || def.line || def.pv || def.mt || def.ef || def.th || def.ra || def.pp || def.py || def.fn || def.eq || def.sy || def.vo ? (
        // (it. 368) Probability: Show me = worked examples as Learn pages (the same voice, counting, Autoplay); Try it its own
        ls.part === 'show' ? (
          <Learn key={`s${ls.seed}`} def={{ ...def, examples: undefined, pages: () => probShowPages(def.line ?? def.pv ?? def.mt ?? def.ef ?? def.th ?? def.ra ?? def.pp ?? def.py ?? def.fn ?? def.eq ?? def.sy ?? def.vo ?? def.prob ?? [], def.plv ?? 1, 3, def.line ? makeLine : def.pv ? (makePlace as Maker) : def.mt ? (makeMt as Maker) : def.ef ? (makeEf as Maker) : def.th ? (makeTh as Maker) : def.ra ? (makeRa as Maker) : def.pp ? (makePp as Maker) : def.py ? (makePy as Maker) : def.fn ? (makeFn as Maker) : def.eq ? (makeEq as Maker) : def.sy ? (makeSy as Maker) : def.vo ? (makeVo as Maker) : undefined) }} seed={ls.seed + 50} endLabel="Try it »" intro={{ head: 'Show me', title: def.title, say: "Let's watch some examples." }}
            onEnd={() => { mark(def.id, 'show'); voiceHush(); setPart('try'); setSeed(x => x + 1); }} />
        ) : (
          <ProbTry key={`t${ls.seed}`} kinds={def.line ?? def.pv ?? def.mt ?? def.ef ?? def.th ?? def.ra ?? def.pp ?? def.py ?? def.fn ?? def.eq ?? def.sy ?? def.vo ?? def.prob ?? []} lv={def.plv ?? 1} make={def.line ? (makeLine as Maker) : def.pv ? (makePlace as Maker) : def.mt ? (makeMt as Maker) : def.ef ? (makeEf as Maker) : def.th ? (makeTh as Maker) : def.ra ? (makeRa as Maker) : def.pp ? (makePp as Maker) : def.py ? (makePy as Maker) : def.fn ? (makeFn as Maker) : def.eq ? (makeEq as Maker) : def.sy ? (makeSy as Maker) : def.vo ? (makeVo as Maker) : undefined} onFinish={() => mark(def.id, 'try')} next={{ label: nextLabel, go: toNext }} />
        )
      ) : (
        ls.part === 'show' ? (
        <Demo key={`d${ls.seed}`} t={t} lesson={{ title: 'Show me: examples', color: LESSON_COLOR, onMore: () => { voiceHush(); setSeed(x => x + 1); }, next: def.noTry ? { label: nextLabel, go: toNext } : { label: 'Try it »', go: () => { voiceHush(); setPart('try'); setSeed(x => x + 1); } }, onDone: onShowDone }} />
        ) : (
        <TryIt key={`t${ls.seed}`} make={makeTry} onFinish={() => mark(def.id, 'try')} next={{ label: nextLabel, go: toNext }} word={def.op === 'sub' ? 'subtractions' : def.op === 'mul' ? 'multiplications' : def.op === 'div' ? 'divisions' : def.op === 'frac' ? 'fraction exercises' : 'additions'} />
        )
      )}
    </div>
  );
}

export { LeaveLessonDialog } from './testUi';

// (it. 369) Probability's test in the Testing frame; its Show me how: worked examples of the level's kinds, as Learn pages
// (it. 704) Slope & Lines' test too (`op` 'lines'): the same test, its own questions, levels and storage
export function ProbTestFrame({ onRun, op = 'probability', opLabel }: { onRun?: (r: { on: boolean; answered: number; show?: boolean }) => void; op?: string; opLabel?: string }): ReactElement {
  const [n, setN] = useState(0);
  const lines = op === 'lines';
  // (it. 827) Place value: its own questions, levels and store
  const place = op === 'placevalue';
  // (it. 832) Money & Time too
  const mt = op === 'moneytime';
  // (it. 903) Equal Fractions too
  const ef = op === 'equalfrac';
  // (it. 904) Tenths & Hundredths too
  const th = op === 'tenths';
  // (it. 910) Ratios too
  const ra = op === 'ratios';
  // (it. 913) Proportions too
  const pp = op === 'proportions';
  const py = op === 'pythagoras';
  const fn = op === 'functions', eq = op === 'equations', sy = op === 'systems', vo = op === 'volume';
  const make = lines ? (makeLine as Maker) : place ? (makePlace as Maker) : mt ? (makeMt as Maker) : ef ? (makeEf as Maker) : th ? (makeTh as Maker) : ra ? (makeRa as Maker) : pp ? (makePp as Maker) : py ? (makePy as Maker) : fn ? (makeFn as Maker) : eq ? (makeEq as Maker) : sy ? (makeSy as Maker) : vo ? (makeVo as Maker) : undefined;
  return <ProbTest onRun={onRun} opLabel={opLabel} make={make} levels={lines ? (LINE_LEVELS as Level[]) : place ? (PLACE_LEVELS as Level[]) : mt ? (MT_LEVELS as Level[]) : ef ? (EF_LEVELS as Level[]) : th ? (TH_LEVELS as Level[]) : ra ? (RA_LEVELS as Level[]) : pp ? (PP_LEVELS as Level[]) : py ? (PY_LEVELS as Level[]) : fn ? (FN_LEVELS as Level[]) : eq ? (EQ_LEVELS as Level[]) : sy ? (SY_LEVELS as Level[]) : vo ? (VO_LEVELS as Level[]) : undefined} store={lines ? LINE_STORE : place ? PV_STORE : mt ? MT_STORE : ef ? EF_STORE : th ? TH_STORE : ra ? RA_STORE : pp ? PP_STORE : py ? PY_STORE : fn ? FN_STORE : eq ? EQ_STORE : sy ? SY_STORE : vo ? VO_STORE : undefined} hint={vo ? 'Type the number in front of π (a whole number), or pick the right one.' : sy ? 'Type each answer as a whole number (it can be below 0), or pick the right one.' : py || fn || eq ? 'Type each answer as a whole number, or pick the right one.' : lines ? "Type each answer as a number: a whole number, or a fraction (top over bottom) when it needs one." : place || mt ? 'Type each answer as a number, or pick the right one.' : ef || th || ra || pp ? 'Type each answer as a number, or a fraction (top over bottom), or pick the right one.' : undefined} showMe={(kinds: readonly string[], lv: number, back: () => void) => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.1em]" style={{ color: LESSON_COLOR }}>Show me how</span>
        <button type="button" className={`${SHOW_ME} ${TIGHT}`} onClick={() => { voiceHush(); setN(x => x + 1); back(); }}>« Back to the test</button>
      </div>
      <Learn key={`ps${n}`} def={{ id: 'prob-show', part: 'basic', title: '', sub: '', pages: () => probShowPages(kinds, lv, 3, make) }} seed={90 + n} endLabel="Back to the test" onEnd={() => { setN(x => x + 1); back(); }} />
    </div>
  )} />;
}
