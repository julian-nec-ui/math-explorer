"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { setVoiceOn, setVoiceOnly, useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voicePause, voiceResume, voiceSay } from '../explorer/voice';
import { SilentNote, useOnlyMorph, VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { setAway } from '../math/timing';
import { wakeHold } from '../explorer/wakeLock';
import { TimesTable, useDeskLayout, type TimesApi } from '../explorer/TimesTable';
import { carryBoxes, withoutCarry, decOf, groupLabel, isMul2, LEVELS, mulNoCarry, resultOf, smallFromBig, type Question } from './model/additionModel';
import { ResultChart } from './ResultChart';
import { FitScale, SlideToggle } from '../explorer/ModeToggle';
import { type AdditionTest } from './useAdditionTest';
import { markSaid, nodeText, saidMarker } from './demo/said';
import { useDemoArrow } from './demo/useDemoArrow';
import { useDemoMotion } from './demo/useDemoMotion';
import { DemoPane, DemoStep, demoCell, demoSteps, digitAt, mulCol, placeName, subCols, subExpr } from './demoSteps';
import { AnswerRow, BAND_WAIT, BORROW, CARRY, CLOSE, CarryRow, Chevrons, Column, DIALOG_HOVER, ERR_BOLD, Fit, HelpSign, LeaveTestDialog, NAV, PRIMARY, PlayPauseIcon, RESUME, RIGHT, SHOW_ME, START_TEST, Steady, TIGHT, TestDialog, WRONG, gapsOf, widestOperand, zeroDelay } from './testUi';
import { CloseX } from '@/components/ui/CloseX';
import { lessonsTour } from './lessons/lessonsTour';
import { onHold } from '../explorer/logoutGuard';
import { fracNodes } from '../math/inlineFrac';
export const MOVE_EXTRA = 1500;
export const movesBand = (items: { n: number; s: DemoStep }[], i: number): boolean => {
  const a = items[i - 1], b = items[i];
  return !!a && !!b && a.n === b.n && a.s.target === 'band' && b.s.target === 'band' && a.s.band !== undefined && a.s.band !== b.s.band;
};
// (the Step by step help is shown by itself only the first time — remembered here)
export const STEP_HELP_KEY = 'math-explorer-step-help-seen';
// Autoplay | Step by step: how long the switch slides — Pause goes / comes in the same time, with the same ease
export const SWITCH_MS = 850;
// (the badge's coming in: 22% of its 1.7s — PageStyles runBadge)
export const BADGE_IN_MS = 375;
export const SWITCH_MOTION: CSSProperties = { transitionDuration: `${SWITCH_MS}ms`, transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1)' };
// (it. 494, refactor) nodeText / markSaid / saidMarker: ./demo/said.tsx
export { markSaid, nodeText, saidMarker } from './demo/said';
export const HINT_TEXT = 'Press Play to start the demo.';
export const HINT_KEY = 999_999;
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
  // (Julian) not started after 3s: a balloon under Play — "Press ▶ PLAY to start the demo" (its little Play starts it
  // too; X closes it for good). Pressed: the balloon fades away in 0.6s, then it plays
  const [hint, setHint] = useState<'off' | 'on' | 'leaving'>('off');
  const [hintClosed, setHintClosed] = useState(false);
  const hintT = useRef(0);
  // (kept inside the test frame on every screen — a tablet held sideways had it 16px out on the left: moved as little as
  // needed, its pointer staying under Play)
  const hintRef = useRef<HTMLSpanElement>(null);
  const [hintDx, setHintDx] = useState(0);
  const hintDxNow = useRef(0);
  // (Julian) its triangle pulses with Play's ring — the very same beat: its animation started at the ring's start time
  const triRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const tri = triRef.current, play = tri?.parentElement?.previousElementSibling;
    if (hint !== 'on' || !tri || !play) return;
    const ring = play.getAnimations().find(a => (a as CSSAnimation).animationName === 'playHint');
    const beat = tri.getAnimations().find(a => (a as CSSAnimation).animationName === 'triPulse');
    if (ring && beat && ring.startTime !== null) beat.startTime = ring.startTime;
  }, [hint]);
  useLayoutEffect(() => {
    const el = hintRef.current, fr = el?.closest('[data-test-frame]');
    if (hint !== 'on' || !el || !fr) return;
    const fit = () => {
      // (its own width and its middle: it may still be growing in, scaled about its middle)
      const r = el.getBoundingClientRect(), f = fr.getBoundingClientRect();
      const mid = r.left + r.width / 2 - hintDxNow.current, half = el.offsetWidth / 2;
      const lo = f.left + 10, hi = f.right - 18;
      const dx = mid - half < lo ? lo - (mid - half) : mid + half > hi ? hi - (mid + half) : 0;
      hintDxNow.current = dx;
      setHintDx(dx);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [hint]);
  // (it. 591, Julian) it starts by itself after a short announcement (see below): no "Press Play" balloon meanwhile
  const [introOn, setIntroOn] = useState(true);
  useEffect(() => {
    if (started || stepMode || hintClosed || introOn) return;
    const id = window.setTimeout(() => setHint('on'), 3000);
    return () => window.clearTimeout(id);
  }, [started, stepMode, hintClosed, introOn]);
  useEffect(() => () => window.clearTimeout(hintT.current), []);
  // (it. 315) the Press Play balloon said aloud too (🔊 on): its words turning green, Play lit while "Play" is said
  const hintVoiceOn = useVoiceOn();
  useEffect(() => {
    if (hint !== 'on' || !hintVoiceOn) return;
    voiceResume();
    voiceSay(HINT_TEXT, HINT_KEY);
  }, [hint, hintVoiceOn]);
  // (Julian) the explanation shows only once it really plays: after the balloon has gone, if it was there
  const [textOn, setTextOn] = useState(false);
  const startPlay = () => {
    setStarted(true);
    if (hint !== 'on') { setHint('off'); setTextOn(true); setPaused(false); return; }
    setHint('leaving');
    hintT.current = window.setTimeout(() => { setHint('off'); setTextOn(true); setPaused(false); }, 600);
  };
  // (it. 591, Julian) the child already chose Show me: after 1.2 s "Let's watch some examples." (Testing: "Let's see how
  // it's done.") is said, then it plays on Autoplay by itself. Play pressed, or Step by step picked, meanwhile: that wins
  const startedRef = useRef(false);
  startedRef.current = started;
  const stepRef = useRef(false);
  stepRef.current = stepMode;
  const introVoice = useVoiceOn();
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
  const done = i >= items.length;
  const playing = !paused && !done;
  // (a lesson's Show me watched to the end: its tick in the lessons' list)
  const lessonDone = lesson?.onDone;
  useEffect(() => { if (done) lessonDone?.(); }, [done, lessonDone]);
  const cur = items[Math.min(i, items.length - 1)];
  // (it. 484) the times table follows the steps (see ttApi)
  useEffect(() => {
    const was = ttWas.current;
    ttWas.current = i;
    const t = ttApi.current;
    if (!t || !hasTT) return;
    const at = Math.min(i, items.length - 1), n = items[at]?.n;
    let tt: DemoStep['tt'];
    for (let j = at; j >= 0 && items[j].n === n; j--) if (items[j].s.tt) { tt = items[j].s.tt; break; }
    if (!tt) { t.reset(true); return; }
    if (i === was + 1 && items[at].s.tt) t.look(tt.c, tt.r); else t.jump(tt.c, tt.r);
  }, [i, nonce, items, hasTT]);
  // (it. 315, Julian) the voice: 🔊 as in Learning (on / off shared); each step said when it is shown; with the voice on,
  // Autoplay goes on only once the step's words have all been said (and its time has passed)
  const voiceOn = useVoiceOn();
  const only = useVoiceOnly() && voiceOn;
  // (it. 450, Julian) the voice and the words both off: Autoplay pauses; either one back on — the step again from its
  // beginning, playing on
  const silent = useVoiceOnly() && !voiceOn;
  const morph = useOnlyMorph<HTMLDivElement>(only ? 1 : silent ? 2 : 0);
  const silentPaused = useRef(false);
  // (it. 467, Julian) the page hidden — the screen off, another app — while it plays: it pauses; back, Play takes the
  // step again from its beginning (Play pulses meanwhile)
  const awayRef = useRef(false);
  // (it. 470) the screen kept on while Show me plays by itself
  useEffect(() => { wakeHold('demo', !stepMode && started && !paused && !done); return () => wakeHold('demo', false); }, [stepMode, started, paused, done]);
  const playRef = useRef({ stepMode, started, paused, done });
  playRef.current = { stepMode, started, paused, done };
  // (it. 593) Log out asking: paused as by Pause; on again if it stays
  const heldRef = useRef(false);
  useEffect(() => onHold(on => {
    const P = playRef.current;
    if (on) { if (!P.stepMode && P.started && !P.paused && !P.done) { voicePause(); setPaused(true); heldRef.current = true; } }
    else if (heldRef.current) { heldRef.current = false; voiceResume(); setPaused(false); }
  }), []);
  useEffect(() => {
    const onVis = () => {
      const P = playRef.current;
      if (document.visibilityState !== 'hidden' || P.stepMode || !P.started || P.paused || P.done) return;
      voicePause(); setPaused(true); awayRef.current = true; setAway(true);
    };
    // (it. 469) back on the page: said too, with the voice on
    const onBack = () => { if (document.visibilityState === 'visible' && awayRef.current && voiceRef.current) { voiceResume(); voiceSay('Welcome back! Press Resume, and we go on from where we stopped.', 99_469); } };
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('visibilitychange', onBack);
    return () => { document.removeEventListener('visibilitychange', onVis); document.removeEventListener('visibilitychange', onBack); if (awayRef.current) setAway(false); };
  }, []);
  useEffect(() => {
    if (silent) { if (!stepMode && started && !paused && !done) { silentPaused.current = true; setPaused(true); } }
    else if (silentPaused.current) { silentPaused.current = false; setNonce(x => x + 1); setPaused(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [silent]);
  const pg = useVoiceProg();
  const voiceRef = useRef(voiceOn);
  voiceRef.current = voiceOn;
  const voiceDone = useRef(true);
  const wantNext = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const stepKey = 1000 + i * 10 + (nonce % 10);
  useEffect(() => {
    wantNext.current = false;
    if (done || !voiceOn || !(textOn || stepMode)) { voiceDone.current = true; return; }
    voiceDone.current = false;
    voiceResume();
    const k = stepKey;
    const { done: said } = voiceSay(nodeText(cur.s.text), k);
    void said.then(() => {
      if (k !== stepKeyRef.current) return;
      voiceDone.current = true;
      if (wantNext.current && !pausedRef.current) { wantNext.current = false; window.setTimeout(() => { if (k === stepKeyRef.current && !pausedRef.current) setI(x => x + 1); }, 600); }
    });
  // (a new step, the step played again, the voice turned on, the explanation shown)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, nonce, voiceOn, textOn, stepMode, done]);
  const stepKeyRef = useRef(stepKey);
  stepKeyRef.current = stepKey;
  const hintMark = (w: number): string => (hint === 'on' ? saidMarker(HINT_TEXT, pg, HINT_KEY, voiceOn)(w) : '');
  const hintWord = (w: string, n: number) => {
    const m = hintMark(n);
    return <span className={m ? 'text-[#4ade80] transition-colors duration-200' : 'bg-linear-[180deg,#ffffff_0%,#dfe6ec_45%,#9fadb8_100%] bg-clip-text text-transparent'}>{w}</span>;
  };
  useEffect(() => () => voiceHush(), []);
  useEffect(() => {
    if (paused || done || help) return;
    // (Julian) the very first step, once Play is pressed, 30% shorter — counted after its words have come in (1s)
    const id = window.setTimeout(() => { if (voiceRef.current && !voiceDone.current) { wantNext.current = true; return; } setI(x => x + 1); }, (i === 0 ? 1000 + Math.round(cur.s.dur * 0.7) : cur.s.dur) + (movesBand(items, i) ? MOVE_EXTRA : 0));
    return () => window.clearTimeout(id);
  }, [i, paused, done, cur, help]);
  // the balloon's pointer: under what the step speaks of
  const wrap = useRef<HTMLDivElement>(null);
  // (it. 494, refactor) the pointer(s) under what a step speaks of: ./demo/useDemoArrow.ts
  const arrow = useDemoArrow(wrap, i, done, cur, textOn, stepMode, nonce);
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
  // (Julian) a step shown with « » is played from its start: from the step before it, as when it plays by itself —
  // the band slides over, the digits light up, the answer's digit grows, the carry flies up — then it stops
  const go = (target: number) => {
    window.clearTimeout(raf.current);
    window.clearTimeout(busyT.current);
    setLanded(-1);
    if (target >= items.length) { setBusy(false); setI(items.length); return; }
    setBusy(true);
    busyT.current = window.setTimeout(() => setBusy(false), Math.min(items[target].s.dur, 3100) + (movesBand(items, target) ? MOVE_EXTRA : 0));
    if (target > 0 && items[target - 1].n === items[target].n) {
      setI(target - 1);
      // (a timer, not animation frames: those wait while the page is hidden)
      raf.current = window.setTimeout(() => setI(target), 40);
    } else { setNonce(x => x + 1); setI(target); }
  };
  const startSteps = () => {
    window.clearTimeout(startT.current);
    // (« » wait meanwhile)
    setBusy(true);
    const at = Math.min(i, items.length - 1);
    // (Julian) 500ms after the switch has stopped the badge comes in; the step starts once the badge is fully in (it
    // announces it, then it happens)
    startT.current = window.setTimeout(() => {
      setBadgeKind('run'); setBadgeStep(stepNo(at));
      setBadge(b => b + 1);
      startT.current = window.setTimeout(() => go(at), BADGE_IN_MS);
    }, Math.max(0, SWITCH_MS + 500 - (Date.now() - switchedAt.current)));
  };
  const pickMode = (m: 'auto' | 'step') => {
    window.clearTimeout(startT.current);
    setTextOn(true);
    if (m === 'auto') { setStepMode(false); window.clearTimeout(busyT.current); setBusy(false); setPaused(false); return; }
    switchedAt.current = Date.now();
    setStarted(true);
    setStepMode(true);
    setPaused(true);
    let seen = false;
    try { seen = localStorage.getItem(STEP_HELP_KEY) === '1'; } catch { /* no storage: shown each time */ }
    if (seen) startSteps(); else setHelp('first');
  };
  const closeHelp = () => {
    const first = help === 'first';
    setHelp(null);
    if (!first) return;
    try { localStorage.setItem(STEP_HELP_KEY, '1'); } catch { /* no storage */ }
    startSteps();
  };
  // (in Step by step: which step of this example)
  const exSteps = items.filter(x => x.n === cur.n).length;
  const exStep = i - items.findIndex(x => x.n === cur.n) + 1;
  // (Julian) on Autoplay only « , only while paused, once a step has been done (to see it again; Play goes on from
  // there, as a video player does); » is Step by step's — on Autoplay it stays off
  const prevOff = i === 0 || (stepMode ? busy : playing || !started);
  const nextOff = done || (stepMode ? busy : true);
  // (on a phone: the switch takes the whole row, the buttons go under it)
  const modeSwitch = !done && (
    <div className="flex items-center gap-[0.5625rem] max-sm:w-full">
      <SlideToggle value={stepMode ? 'step' : 'auto'} options={['auto', 'step']} labels={[<FitScale key="a">Autoplay</FitScale>, <FitScale key="s">Step by step</FitScale>]} onChange={pickMode} ms={SWITCH_MS} className="w-[14rem] max-sm:w-auto max-sm:flex-1 max-sm:min-w-0 max-sm:max-w-[16rem]"
        ariaLabel={stepMode ? 'Step by step (switch to autoplay)' : 'Autoplay (switch to step by step)'} />
      {/* (Julian) ? tells about the mode it is in (Autoplay / Step by step); while Autoplay plays it is off — pause first */}
      <button type="button" aria-label={stepMode ? 'How Step by step works' : 'How Autoplay works'} title={stepMode ? 'How Step by step works' : 'How Autoplay works'} onClick={() => setHelp('again')} disabled={!stepMode && playing}
        className="shrink-0 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center w-[1.875rem] h-[1.875rem] rounded-full border border-[#4a5059] bg-linear-[180deg,#3a3f46,#23262c] text-[0.95rem] font-black text-zinc-200 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_4px_rgba(0,0,0,0.4)] hover:text-white hover:brightness-125 active:scale-95 transition-[filter,transform]">?</button>
    </div>
  );
  const controls = (
    <div className="flex flex-wrap items-center gap-1 sm:gap-2">
      {/* (Julian) « » first (a step back, a step on), then Pause / Play, then Close; « » only when it stands still — paused, or at the end */}
      <button type="button" aria-label="Previous step" title="Previous step" className={`${NAV} max-sm:w-8`} onClick={() => { const at = Math.max(0, Math.min(items.length - 1, i - 1)); setPaused(true); announce(at); go(at); }} disabled={prevOff}><Chevrons dir="prev" /></button>
      <button type="button" aria-label="Next step" title="Next step" className={`${NAV} max-sm:w-8`} onClick={() => { const at = Math.min(items.length, i + 1); setPaused(true); announce(at); go(at); }} disabled={nextOff}><Chevrons dir="next" /></button>
      {/* (Julian) with its icon, as the explanations' Pause / Resume: ⏸ amber while it plays, ▶ green while it stands still */}
      {/* (Step by step: no Pause / Play — only « ». Julian: it goes with the switch, in the same 850ms — wiped out from
          left to right while Close slides left into its place (its room shrinks to nothing, the gap too); back on
          Autoplay the other way round. It keeps its look while it goes) */}
      <span aria-hidden={stepMode || undefined} className={`grid transition-[grid-template-columns,margin] ${stepMode ? 'grid-cols-[0fr] -mr-1 sm:-mr-2 pointer-events-none' : 'grid-cols-[1fr]'}`} style={SWITCH_MOTION}>
        <span className="relative min-w-0">
          <button type="button" data-demo-play tabIndex={stepMode ? -1 : undefined} className={`${paused && !stepMode ? RESUME : PRIMARY} ${TIGHT} ${!started && !stepMode ? `animate-play-hint ${hintMark(1) ? 'scale-100 brightness-125' : 'scale-[0.9]'} relative z-20` : ''} inline-flex items-center justify-center gap-1.5 min-w-[4.8rem] sm:min-w-[6rem]`} onClick={() => { if (!started) { startPlay(); return; } if (paused && awayRef.current) { awayRef.current = false; setAway(false); voiceHush(); voiceResume(); setNonce(x => x + 1); setPaused(false); return; } if (paused) voiceResume(); else voicePause(); setPaused(p => !p); }} disabled={done || hint === 'leaving'}
            style={{ transitionProperty: 'clip-path, transform, box-shadow, filter, scale', transitionDuration: `${SWITCH_MS}ms, 150ms, 150ms, 150ms, 300ms`, transitionTimingFunction: 'cubic-bezier(0.65, 0, 0.35, 1), ease-out, ease-out, ease-out, ease-out', clipPath: stepMode ? 'inset(-1rem 0 -1rem 100%)' : 'inset(-1rem)' }}>
            {/* (it. 592, Julian) once started, a pause is resumed: Resume, not Play — Play only before the start */}
            {/* (Julian) Play and Pause the same width — what is beside it never moves (the ring: scale only, no layout) */}
            <Steady widest={[<span key="pa" className="inline-flex items-center gap-1.5"><PlayPauseIcon play={false} />Pause</span>, <span key="pl" className="inline-flex items-center gap-1.5"><PlayPauseIcon play />Play</span>, <span key="re" className="inline-flex items-center gap-1.5"><PlayPauseIcon play />Resume</span>]}>
              <span className="inline-flex items-center justify-center gap-1.5"><PlayPauseIcon play={paused && !stepMode} />{paused && !stepMode ? (started ? 'Resume' : 'Play') : 'Pause'}</span>
            </Steady>
          </button>
          {hint !== 'off' && !stepMode && (
            <span ref={hintRef} role="status" style={{ marginLeft: hintDx }} className={`${hint === 'leaving' ? 'animate-hint-out' : 'animate-hint-in'} absolute z-40 left-1/2 top-[calc(100%+0.97rem)] -translate-x-[calc(50%+1rem)] flex items-center gap-1.5 whitespace-nowrap max-sm:whitespace-normal max-sm:w-[12rem] max-sm:flex-wrap max-sm:justify-center max-sm:text-center max-sm:gap-y-1 max-sm:text-[0.8rem] rounded-xl border border-[#a7f3be] bg-linear-[160deg,#3b4048_0%,#272b32_45%,#1b1e23_100%] pl-3 pr-[calc(28px+0.5rem)] py-[calc(0.5rem+1px)] text-[0.9rem] font-black uppercase tracking-[0.08em] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(0,0,0,0.5),0_0.6rem_1.4rem_rgba(0,0,0,0.6)]`}>
              {/* its pointer, up at Play */}
              {/* (Julian) a triangle only — big, no bar under it (it. 194) — in the green of Play's glowing ring — under Play's middle (the balloon itself is 1rem to the left) */}
              <span aria-hidden="true" ref={triRef} style={{ left: `calc(50% + 1rem - ${hintDx}px)` }} className="animate-tri-pulse absolute bottom-full -translate-x-1/2 w-0 h-0 border-x-[0.62rem] border-x-transparent border-b-[0.815rem] border-b-[#86efa3]" />
              {hintWord('Press', 0)}
              <button type="button" onClick={startPlay} disabled={hint === 'leaving'} aria-label="Play"
                className={`inline-flex items-center gap-1 uppercase rounded-md border border-[#145c2a] hover:brightness-[0.82] transition-[filter,scale] duration-150 ${hintMark(1) === 'saying' ? 'brightness-125 scale-110' : ''} bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%] px-1.5 py-[0.1rem] text-[0.68rem] tracking-[0.06em] text-white cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.25),0_2px_0_rgba(0,0,0,0.45)] active:translate-y-px`} style={{ textShadow: '0 1px 1px rgba(0,0,0,0.45)' }}>
                <svg viewBox="0 0 12 12" className="w-2 h-2" aria-hidden="true"><path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" /></svg>Play
              </button>
              <span>{['to', 'start', 'the', 'demo'].map((w, n) => <span key={w}>{n ? ' ' : ''}{hintWord(w, n + 2)}</span>)}</span>
              {/* (it. 315) 🔊 and the voice menu here too, before the demo starts */}
              <VoiceControls on={voiceOn} onPicked={() => { voiceResume(); voiceSay(HINT_TEXT, HINT_KEY); }} className="-my-1 normal-case tracking-normal" />
              {/* (it. 524, Julian) the red ✕ of every window, inside the balloon's corner */}
              <CloseX radius="0.75rem" onClick={() => { setHint('off'); setHintClosed(true); voiceHush(); }} />
            </span>
          )}
        </span>
      </span>
      <button type="button" className={`${CLOSE} ${TIGHT} ${DIALOG_HOVER} z-10`} onClick={() => { if (done) { t.endDemo(); return; } setAskWasPaused(paused); setPaused(true); voicePause(); setAskClose(true); }}>Close</button>
    </div>
  );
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
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.12em]" style={{ color: lesson?.color ?? level?.color }}>{lesson ? lesson.title : <>Show me how · {level?.label}</>}</span>
          {!done && <span className="text-sm text-zinc-400">Example {cur.n + 1} of {qs.length} · {groupLabel(q)}{q.da !== undefined ? ' · decimals' : ''}{stepMode ? ` · step ${exStep} of ${exSteps}` : ''}</span>}
        </div>
        {/* (Julian) the ? halfway between the switch and « (the two gaps equal; « and the rest stay where they were) */}
        <div className="flex flex-wrap items-center gap-x-[0.5625rem] gap-y-2">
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
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {lesson ? (<>
              <button type="button" data-lesson-more className={`${START_TEST} ${TIGHT}`} onClick={lesson.onMore}>More examples</button>
              {lesson.next && <button type="button" data-lesson-next className={`${RESUME} ${TIGHT}`} onClick={lesson.next.go}>{lesson.next.label}</button>}
            </>) : <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={t.start}>Start test</button>}
            <button type="button" className={`${SHOW_ME} ${TIGHT}`} onClick={() => { setLanded(-1); setStepMode(false); setBusy(false); setNonce(x => x + 1); setI(0); setStarted(true); setTextOn(true); setPaused(false); }}>Watch again</button>
          </div>
          {!lesson && <div className="animate-pop-in [animation-delay:0.25s]"><ResultChart score={qs.length} total={qs.length} /></div>}
        </div>
      ) : (
        <div ref={wrap} key={nonce} className="relative flex flex-col gap-3 sm:gap-4">
          {s.carryUp !== undefined && landed !== i && (
            <span ref={bubbleRef} key={`b${i}`} aria-hidden="true" className="pointer-events-none absolute z-30 flex items-center justify-center font-black font-sans leading-none text-white opacity-0" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
              {/* (its green tile, apart: it fades in the box while the 1 stays) */}
              <span className={`absolute inset-0 rounded-[0.3em] border ${q.op === 'sub' ? 'border-[#ff8a8a] bg-linear-[180deg,#f05252_0%,#d42a2a_55%,#a3141f_100%] shadow-[0_0_14px_rgba(212,42,42,0.6),0_3px_8px_rgba(0,0,0,0.5)]' : 'border-[#3fae7a] bg-linear-[180deg,#1fb866_0%,#00994c_55%,#007a3d_100%] shadow-[0_0_14px_rgba(0,153,76,0.6),0_3px_8px_rgba(0,0,0,0.5)]'}`} />
              <span className="relative">{s.carryUp !== undefined ? s.carry[s.carryUp] || '1' : '1'}</span>
            </span>
          )}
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
            <span data-demo-target="check" className={`${PRIMARY} ${TIGHT} pointer-events-none ${s.press ? 'translate-y-0.5 brightness-110 ring-2 ring-amber-300' : 'opacity-60'}`}>Check</span>
            {s.wrong && <span className="animate-pop-in self-center text-[1.6rem] font-black leading-none" style={{ color: WRONG }} aria-label="Wrong">✗</span>}
            {/* (it. 484) the times table: right of Check, near the column (a phone: the small one, under it when no room) */}
            {hasTT && <div className="self-start ml-2 sm:ml-8"><TimesTable disabled sizeRem={deskTT ? { s: 1.15, mini: false } : { s: 1.25, mini: true }} apiRef={ttApi} /></div>}
          </div>
          {/* the balloon: rounded, a little glow, its pointer up under what it speaks of; it comes in at each step */}
          {/* (Julian) only as wide as its text, ~15px on each side of it; a long text wraps — up to the frame's width on a
              phone, 34rem from sm (tablet, desktop), where the text is also a little bigger */}
          {/* (Julian) one balloon that stays: it slides to what the step speaks of together with the band (1.1s, the same
              ease), its pointer too, and its words change as it goes (they fade in) */}
          {/* (Julian) hidden until Play is first pressed — before that nothing has begun; then it fades in (0.6s). On a
              wrapper: the balloon's own entrance animation holds its opacity */}
          <div style={{ opacity: textOn || stepMode ? 1 : 0, visibility: textOn || stepMode ? 'visible' : 'hidden', transform: textOn || stepMode ? 'none' : 'scale(0.92)', transformOrigin: `${arrow ? arrow.left + (arrow.xs[0] + arrow.xs[arrow.xs.length - 1]) / 2 : 0}px 0px`,
            // (Julian, it. 209) a little slower, popping up: 1s, growing from 92% with a soft overshoot
            transition: 'opacity 1000ms ease-out, transform 1000ms cubic-bezier(0.34, 1.4, 0.5, 1), visibility 0ms' }}>
          <div ref={morph} data-demo-balloon className={`${s.err ? ERR_BOLD : '[&_b:not([style])]:text-[#00ccff]'} animate-dialog-in relative transition-[margin-left] duration-[1400ms] ease-in-out w-fit max-w-full sm:max-w-[34rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[6.4rem] py-[0.55rem] max-sm:pb-[2.4rem] text-[0.98rem] sm:text-[1.15rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)]`}
            style={{ ...(arrow ? { marginLeft: arrow.left, minWidth: arrow.minW } : {}), transitionDelay: moved ? `${BAND_WAIT}s` : '0s' }} role="status" aria-live="polite">
            {/* (Julian) its pointer: only the arrow up — no square turned on its corner (its lower half showed over the
                balloon as a background), exactly centred on what it points at (14px wide, its middle at arrow.x) */}
            {(arrow?.xs ?? [24]).map((x, n) => {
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
            <VoiceControls words on={voiceOn} up onPicked={() => { voiceResume(); voiceSay(nodeText(s.text), stepKey); }} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 z-10" />
            <span key={`${i}${only ? "o" : silent ? "s" : "t"}`} className={`animate-text-in block [text-wrap:pretty] ${silent ? 'leading-[1.9]' : ''}`}>
              {silent ? <SilentNote paused={silentPaused.current} onSpeaker={() => setVoiceOn(true)} onWords={() => setVoiceOnly(false)} /> : only ? <VoiceOnly k={stepKey} say={() => { voiceHush(); voiceResume(); voiceSay(nodeText(s.text), stepKey); }} pause={stepMode ? undefined : { paused, toggle: () => { if (paused) voiceResume(); else voicePause(); setPaused(p => !p); } }} /> : fracNodes(voiceOn ? markSaid(s.text, nodeText(s.text), saidMarker(nodeText(s.text), pg, stepKey, voiceOn)) : s.text)}
              {/* (Julian) Step by step: where the carry used here came from — the column before it, and its sum */}
              {stepMode && recap && !only && !silent && (
                <span className="mt-1.5 block border-t border-cyan-400/25 pt-1.5 text-[0.85em] text-zinc-300">{recap.sub ? <>↳ This column lent <b style={{ color: BORROW }}>1</b> to the {recap.from}: {recap.expr} = {recap.sum}.</> : <>↳ The <b style={{ color: CARRY }}>{recap.carry}</b> came from the {recap.from}: {recap.expr} = {recap.sum}.</>}</span>
              )}
            </span>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
