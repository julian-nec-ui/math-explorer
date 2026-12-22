"use client";

// Learn (and Show me, where its examples are pages): the pictures one by one, each with its words — said aloud, the words
// lit as they are said. (it. 1025, Julian: "in the lessons as in Learning, Pythagoras and all") moved out of Lessons.tsx and
// laid out as Learning: the figure big, staying at the top while the working goes on under it (beside it where the
// screen is wide), the words in the voice's box at the bottom (LessonDock); a scroll by hand holds everything, Resume
// takes it up again (lessonHold)
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { sayParts, setVoiceOn, useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { READ_MS } from '../explorer/wordCues';
import { ResumeHold } from '../explorer/ResumeHold';
import { linesPlace } from '../explorer/stickFig';
import { onHold } from '../explorer/logoutGuard';
import { wakeHold } from '../explorer/wakeLock';
import { SlideToggle, FitScale } from '../explorer/ModeToggle';
import { atLatest, pauseState } from '../math/timing';
import { fracNodes } from '../math/inlineFrac';
import { markSaid, nodeText, RESUME, saidMarker, SHOW_ME, TIGHT } from './AdditionTest';
import { LessonDock } from './LessonDock';
import { useLessonHold } from './lessonHold';
import { usePicFit, useRoom } from './picFit';
import { CountCtx, countTotalMs } from './lessons/lessonCount';
import { lessonsTour } from './lessons/lessonsTour';
import { type LessonDef, type Page } from './lessons/lessonExamples';
import { WorkLine, isWork, samePic, type Work } from './lessons/work';
import { LESSON_COLOR } from './pics/lessonPics';

export const LEARN_KEY = 700_000;
// (it. 353, Julian) « Back / Next » when they can be pressed: brighter, a little up, a glow in their colour (off: nothing —
// PUSH turns pointer events off)
const NAV_HOVER = 'hover:brightness-125 hover:-translate-y-0.5';
// (it. 591, Julian) `intro`: before the first picture, after a moment, the lesson is announced — "Lesson 1: Units and tens.
// Let's start!" — said and shown; then the pictures go on by themselves (Autoplay). Not during the How to use tour
export type LearnIntro = { head: string; title: string; say: string };

// what each page shows: its figure (`fig`: the page it came with) and the lines written under it so far
type Shown = { fig: number; pic: ReactNode; lines: { w: Work; page: number }[] };
const layPages = (pages: Page[]): Shown[] => {
  let was: Shown | null = null;
  return pages.map((g, i) => {
    const over = !!was && !g.fresh && isWork(g.pic) && was.pic !== undefined; // (only a line of working: under the figure)
    const own: { w: Work; page: number }[] = [...(over ? [{ w: { l: g.pic }, page: i }] : []), ...(g.work ?? []).map(w => ({ w, page: i }))];
    const same = !!was && !g.fresh && (over || g.pic === undefined || samePic(was.pic, g.pic));
    const next: Shown = { fig: same ? was!.fig : i, pic: same ? was!.pic : g.pic, lines: [...(was && !g.fresh && (same || g.keep) ? was.lines : []), ...own] };
    was = next;
    return next;
  });
};

const bare = (w: string) => w.replace(/^[("“]+|[).,;:!?…"”]+$/g, '');
// how many of the page's own lines are written: each when its word is reached — by the voice, or, with it off, at a
// reader's pace. Once there, a line stays (Resume goes a word back)
function useWritten(work: Work[], plain: string, key: number, o: { voice: boolean; heard: boolean; now: boolean }): number {
  const pg = useVoiceProg();
  const at = useMemo(() => {
    const ws = sayParts(plain).flatMap(t => t.split(/\s+/).filter(Boolean)).map(bare);
    let from = 0;
    return work.map(w => { if (!w.at) return 0; const i = ws.findIndex((x, n) => n >= from && (w.at!.length > 1 ? x.toLowerCase() === w.at!.toLowerCase() : x === w.at)); if (i < 0) return from; from = i + 1; return i; });
  }, [work, plain]);
  const [best, setBest] = useState({ key, n: 0 });
  let n = best.key === key ? best.n : 0;
  if (o.heard || o.now) n = work.length;
  else if (o.voice && pg && pg.key === key) {
    const lens = sayParts(plain).map(t => t.split(/\s+/).filter(Boolean).length), w = lens.slice(0, pg.s).reduce((a, b) => a + b, 0) + Math.min(pg.w, lens[pg.s] ?? 0);
    n = Math.max(n, at.filter(i => i <= w).length);
  }
  useEffect(() => { if (best.key !== key || best.n < n) setBest({ key, n }); }, [key, n, best]);
  useEffect(() => {
    if (o.voice || o.heard || o.now || !work.length) return;
    const stops = at.map((i, k) => atLatest(() => setBest(b => ({ key, n: Math.max(b.key === key ? b.n : 0, k + 1) })), 500 + i * READ_MS));
    return () => stops.forEach(f => f());
  }, [key, o.voice, o.heard, o.now, at, work.length]);
  return n;
}

export function Learn({ def, seed, onEnd, endLabel, intro }: { def: LessonDef; seed: number; onEnd: () => void; endLabel: string; intro?: LearnIntro }): ReactElement {
  const tour = lessonsTour.on;
  const [introOn, setIntroOn] = useState(() => !!intro && !tour);
  const [pages] = useState(() => def.pages?.() ?? []);
  const shown = useMemo(() => layPages(pages), [pages]);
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
  const [backN, setBackN] = useState(0);
  const pg = useVoiceProg();
  const key = LEARN_KEY + (seed % 100) * 100 + p;
  // (the page's words all said — or, with the voice off, 1.5s for reading them: Next glows)
  const [heardAt, setHeardAt] = useState(-1);
  const heard = heardAt === p;
  const last = p === pages.length - 1;
  // (it. 348, Julian) Autoplay | Step by step: on Autoplay the next picture comes by itself once this one's words are
  // all said (with the voice off: a time to read them, ~60ms a letter, and its counting); the last one waits for Show me.
  // (Julian, it. 351) on Autoplay « Back and Next » are off — as in Show me; Step by step is the pause. The last page's
  // button (Show me / Next lesson) stays on
  // (it. 591, Julian) Autoplay every time a lesson opens — Step by step if picked, until the lesson is left (no longer
  // remembered: a child coming back starts on Autoplay again)
  const [auto, setAuto] = useState(true);
  // (it. 1025) held by hand (a scroll, Pause) while something is said or about to go on
  const active = !tour && !silent && !introOn && (!heard || (auto && !last));
  const said = useRef(0); // (which saying of the page: one cut short does not count as heard)
  const again = () => { said.current++; setHeardAt(-1); setBackN(n => n + 1); };
  const { paused, toggle, drop } = useLessonHold(active, again);
  // (it. 467, Julian) the page hidden — the screen off, another app —: the voice stops; back, the page is said again from
  // its beginning (Autoplay waits for its words, as always); (it. 1025) held: it waits for Resume
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'hidden') voiceHush(); else if (!pauseState.paused) setBackN(n => n + 1); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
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
    drop(); // (the voice turned on while held: it goes on)
    // (it. 348: and for its counting, done on its own with the voice off; it. 1025: and for its lines to be written)
    if (!voiceOn || tour || !voiceAllowed()) { const off = atLatest(() => { if (live) setHeardAt(p); }, Math.max(1500, countTotalMs(plain) + 400, page?.work?.length && !voiceOn ? plain.split(/\s+/).length * READ_MS + 900 : 0)); return () => { live = false; off(); }; }
    voiceResume();
    const { done } = voiceSay(plain, key), mineSaid = ++said.current;
    void done.then(() => { if (live && mineSaid === said.current && !pauseState.paused) setHeardAt(p); });
    return () => { live = false; };
  // (a new page, the voice turned on; the announcement over)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, voiceOn, silent, backN, introOn]);
  useEffect(() => () => { if (!lessonsTour.on) voiceHush(); }, []);
  const go = (to: number) => { drop(); voiceHush(); setP(to); };
  // (it. 470) the screen kept on while Autoplay turns the pages by itself
  useEffect(() => { wakeHold('lessons', auto && !last && !paused); return () => wakeHold('lessons', false); }, [auto, last, paused]);
  // (it. 593) Log out asking: Autoplay waits (the voice is paused by Log out itself)
  const [held, setHeld] = useState(false);
  useEffect(() => onHold(setHeld), []);
  useEffect(() => {
    if (!auto || last || tour || silent || introOn || held || paused) return;
    if (voiceOn) { if (!heard) return; const id = window.setTimeout(() => go(p + 1), 1400); return () => window.clearTimeout(id); }
    return atLatest(() => go(p + 1), Math.max(3000, 1200 + plain.length * 60, countTotalMs(plain) + 1500, page?.work?.length ? plain.split(/\s+/).length * READ_MS + 2200 : 0));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, heard, p, voiceOn, silent, introOn, held, paused]);

  const S = shown[p];
  const mine = useMemo(() => S?.lines.filter(l => l.page === p).map(l => l.w) ?? [], [S, p]);
  const before = (S?.lines.length ?? 0) - mine.length;
  const written = useWritten(mine, plain, key, { voice: voiceOn && !tour && voiceAllowed(), heard, now: tour || silent });
  const root = useRef<HTMLDivElement>(null), pic = useRef<HTMLDivElement>(null), foot = useRef<HTMLDivElement>(null);
  const room = useRoom(root, !!page && !(introOn && intro));
  const flat = isWork(S?.pic); // (only a line of working: no tall box for it)
  const boxH = tour && !room.two && window.innerWidth < 768 ? Math.round(room.h * 0.62) : room.h; // (the tour's bar and balloon need the room)
  const picW = room.w - 14, picH = boxH - 12;
  usePicFit(pic, picW, flat ? 90 : picH, `${S?.fig}-${introOn}`);
  // (the last line and « Back / Next » clear of the voice's box, never under the figure that stays: moved only as much as
  // that takes — not while held: the page is the child's)
  useEffect(() => {
    if (!room.w || tour) return;
    const see = () => {
      const area = root.current?.closest<HTMLElement>('.steps-scroll'), f = foot.current;
      if (!area || !f || pauseState.paused || performance.now() < Number(document.body.dataset.pageHeld ?? 0)) return;
      const dock = document.querySelector('[data-voice-dock]')?.getBoundingClientRect(), r = f.getBoundingClientRect(), a = area.getBoundingClientRect();
      const over = dock && dock.right > r.left && dock.left < r.right && dock.top > window.innerHeight / 3;
      const need = r.bottom + 10 - Math.min(a.bottom, over ? dock.top - 14 : Infinity);
      // (as far as that; but no further than leaves the newest line under the figure)
      const line = [...area.querySelectorAll('[data-work-line]')].filter(l => Number(getComputedStyle(l).opacity) > 0.4).at(-1), fig = area.querySelector('[data-lesson-pic]'), stuck = area.querySelector('[data-stick-fig]');
      const low = stuck && fig ? a.top + (fig as HTMLElement).offsetHeight + 8 : a.top + 8;
      const top = line ? line.getBoundingClientRect().top : stuck ? r.top : fig?.getBoundingClientRect().top ?? r.top;
      // (and back up, if the page before left it higher than that)
      const by = top < low ? top - low : need > 2 ? Math.min(need, top - low) : 0;
      if (Math.abs(by) > 3) area.scrollBy({ top: by, behavior: 'smooth' });
    };
    const ids = [350, 1100].map(ms => window.setTimeout(see, ms));
    return () => ids.forEach(window.clearTimeout);
  }, [p, written, introOn, room, paused, tour]);
  // (a new figure on a page scrolled down: from its top)
  const figWas = useRef(-1);
  useEffect(() => {
    if (!S || figWas.current === S.fig) return;
    figWas.current = S.fig;
    const at = linesPlace(0), area = root.current?.closest<HTMLElement>('.steps-scroll');
    if (area && at !== null && area.scrollTop > at + 40) area.scrollTo({ top: at, behavior: 'smooth' });
  }, [S]);

  if (!page || !S) return <></>;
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
  const { two } = room;
  const nav = (
    <div ref={foot} className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2.5 land:gap-x-2.5 land:gap-y-1.5 land:[zoom:0.84]">
      <SlideToggle value={auto ? 'auto' : 'step'} options={['auto', 'step']} labels={[<FitScale key="a">Autoplay</FitScale>, <FitScale key="s">Step by step</FitScale>]} onChange={v => setAuto(v === 'auto')} className="w-[12.5rem] land:w-[9.5rem]"
        ariaLabel={auto ? 'Autoplay (switch to step by step)' : 'Step by step (switch to autoplay)'} />
      <div className="flex items-center justify-center gap-3 land:gap-2">
        <button type="button" data-lesson-prev className={`${SHOW_ME} ${TIGHT} ${NAV_HOVER} hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35),0_0_14px_rgba(106,168,224,0.7)]`} disabled={p === 0 || (auto && !tour)} onClick={() => go(p - 1)}>« Back</button>
        <span className="flex items-center gap-1.5" aria-label={`Picture ${p + 1} of ${pages.length}`}>
          {pages.map((_, k) => <span key={k} className={`block rounded-full transition-all duration-300 ${k === p ? 'w-4 h-2 bg-violet-400' : k < p ? 'w-2 h-2 bg-violet-400/60' : 'w-2 h-2 bg-zinc-600'}`} />)}
        </span>
        <button type="button" data-lesson-next-page className={`${RESUME} ${TIGHT} ${NAV_HOVER} hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_0_rgba(0,0,0,0.25),0_3px_0_rgba(0,0,0,0.45),0_6px_12px_rgba(0,0,0,0.35),0_0_14px_rgba(79,191,111,0.75)] ${heard && (!auto || last) ? 'animate-[playHint_1.6s_ease-in-out_infinite]' : ''}`} disabled={auto && !last && !tour} onClick={() => { if (last) { drop(); onEnd(); } else go(p + 1); }}>{last ? endLabel : 'Next »'}</button>
      </div>
    </div>
  );
  return (
    <div ref={root} className={two ? 'flex items-start gap-4 land:gap-3' : 'flex flex-col gap-3'}>
      {active && <ResumeHold />}
      <div data-lesson-pic data-stick-fig={two ? undefined : ''} className="sticky z-[5] top-0 shrink-0 flex justify-center items-center rounded-xl border border-zinc-800 bg-[#101216] shadow-[0_8px_14px_-6px_rgba(0,0,0,0.7)] overflow-hidden"
        style={{ width: two ? room.w : '100%', height: flat ? undefined : boxH || undefined, minHeight: flat ? 110 : undefined, '--pic-w': `${picW}px`, '--pic-h': `${picH}px` } as CSSProperties}>
        <div key={S.fig} className="animate-dialog-in flex justify-center items-center max-w-full">
          <div ref={pic} className="flex justify-center"><CountCtx.Provider value={{ key, plain, voice: voiceOn && !tour, heard }}>{S.pic}</CountCtx.Provider></div>
        </div>
      </div>
      <div data-dock-room className={`min-w-0 flex flex-col gap-3.5 land:gap-2.5 ${two ? 'flex-1' : ''}`}>
        {S.lines.length > 0 && (
          <div key={`${S.fig}-${S.lines[0].page}`} data-wand-zone="lines" className="flex flex-col items-center gap-2 land:gap-1.5 pt-0.5">
            {S.lines.map((l, i) => <WorkLine key={`${l.page}-${i}`} w={l.w} on={i < before + written} />)}
          </div>
        )}
        {!tour && nav}
        <LessonDock inline={tour} k={key} voiceOn={voiceOn} hidden={only} silent={silent} waiting={auto && !last} paused={paused} canPause={active} onPause={toggle}
          onAgain={() => { again(); drop(); voiceHush(); voiceResume(); if (!voiceOn) setVoiceOn(true); }}
          words={<span key={p} className="animate-text-in block">{fracNodes(voiceOn ? markSaid(text, plain, saidMarker(plain, pg, key, voiceOn)) : text)}</span>} />
        {tour && nav}
      </div>
    </div>
  );
}
