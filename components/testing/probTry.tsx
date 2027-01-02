"use client";

// (it. 368–369) Probability: Show me's worked examples (pages for Learn), Try it (3 exercises a round) and the test
// (a level, 10 questions, the results with the right answers). One question at a time: its picture, its words in the
// balloon (read aloud, Voice only too), the answer typed as a fraction (numerator over denominator) on the keypad — or
// a choice (impossible … certain), or a number (a prediction). 3/6 is as right as 1/2
import { KeyWords } from '../ui/KeyIcon';
import { isValidElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { drawn } from './drawn';
import { markSaid, nodeText, saidMarker } from './TestDemo';
import { CANCEL, CHECK, NEXT, SHOW_ME, START_TEST } from './testUi';
import { type Ans, type ProbQ, fracRight, freshRng, makeProb, rngOf } from './model/probModel';
import { TestPdfButton } from './pdf/TestPdf';
import { type TestRun } from './pdf/TestPages';
import { ProbDone, givenText, rightText, solved } from './ProbDone';
import { endingOf } from './testEnding';
import { loadCustom, PROB_STORE, testLeft, type ProbResult, type ProbUnfinished } from '../../lib/testStore';
import type { Rng } from './model/probModel';
import { GOLD } from './pics/probPics';
import { swapToTest, swapWindow } from '../explorer/windowSwap';
import { fracNodes } from '../math/inlineFrac';
import { usePicFit, useRoom } from './picFit';
import { StopTest } from './StopTest';
import { TimerBubble } from './TimerBubble';
import { useProbClock } from './useProbClock';
import { ReelOption, SIGN } from './reel/ReelOption';
import { aboutTest, answerBy } from './reel/aboutTest';
import { RunClock, Minutes, TimerSwitch, timeNote, timeWords } from './reel/timeBits';
import { COUNTS, LevelReel, shieldsOf } from './reel/LevelReel';
import { CUSTOM } from './model/additionModel';
import { CustomShop } from './custom/CustomShop';
import type { CustomTest } from './custom/customModel';
import { hasCustom, type COp, type Rule } from './custom/customRules';
import { aboutCustom, customShield } from './custom/customShield';
import { shieldFoot } from './custom/ShieldFoot';
import { manyQuestions, useGrade } from '../roadmap/grades';
import { WorkLine, isWork } from './lessons/work';
import { type Page } from './lessons/lessonExamples';

const RIGHT_C = '#4ade80', WRONG_C = '#ff6b9a';
// (it. 381, Julian) Check and Next the same: as wide as the keypad, under it, the same height — Check green, Next blue
const WIDE = 'mxk-wide col-span-4';
// (every kind before any comes back: shuffled rounds of them)
const pickKinds = <K,>(kinds: K[], k: number, r = freshRng()): K[] => { const out: K[] = []; while (out.length < k) out.push(...r.shuffle(kinds)); return out.slice(0, k); };
// (it. 704) the same questions, Try it and test for Slope & Lines too: `make` makes one question of a kind (lineModel)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Maker = (kind: any, r: Rng, lv: number) => ProbQ;
// (it. 1151) a question as plain words: its text, its picture's numbers, its answer
const plain = (n: unknown, deep = 0): string => (n === null || n === undefined || typeof n === 'function' || deep > 12 ? '' : typeof n !== 'object' ? `${String(n)},` : Array.isArray(n) ? n.map(x => plain(x, deep + 1)).join('')
  : isValidElement(n) ? plain(n.props, deep + 1) : Object.values(n).map(x => plain(x, deep + 1)).join(''));
const sameAs = (q: ProbQ): string => `${q.kind}|${plain(q.ask)}|${plain(q.pic)}|${plain(q.answer)}`;
// (it. 492) with a seed: the same questions again (a test picked up after the page was closed)
// (it. 832) never the same question twice in a round (Money & Time's Beginner: "a penny is 1¢" twice in a row): a
// question already asked is made again, a few times at most — with the same seed, the same round comes back
export const makeRound = (kinds: readonly string[], k: number, lv: number, seed?: number, make: Maker = makeProb): ProbQ[] => {
  const seen = new Set<string>(), whole = new Set<string>();
  const ks = seed === undefined ? pickKinds([...kinds], k) : pickKinds([...kinds], k, rngOf(seed));
  return ks.map((kind, j) => {
    const again = (kd: string, t: number) => make(kd, seed === undefined ? freshRng() : rngOf(seed + 7919 * (j + 1) + 104729 * t), lv);
    let q = again(kind, 0);
    for (let t = 1; t <= 6 && seen.has(`${q.kind}|${q.answer}`); t++) q = again(kind, t);
    // (it. 1151: up to 20 questions) the very same one, word for word, comes back only if the level has no other: more tries, then another kind
    if (whole.has(sameAs(q))) search: for (const kd of [kind, ...kinds.filter(x => x !== kind)]) for (let t = 7; t < 47; t++) { const n = again(kd, t); if (!whole.has(sameAs(n))) { q = n; break search; } }
    seen.add(`${q.kind}|${q.answer}`); whole.add(sameAs(q));
    return q;
  });
};

// Show me: a few examples, each worked out step by step — pages for Learn (its voice, counting, Autoplay, Voice only)
export function probShowPages(kinds: readonly string[], lv: number, k = 3, make: Maker = makeProb): Page[] {
  return makeRound(kinds, k, lv, undefined, make).flatMap((q, i) => q.steps.map((s, j): Page => (j === 0 ? { text: <><b style={{ color: GOLD }}>Example {i + 1} of {k}.</b> {s.text}</>, fresh: true,
    // (it. 1025: a first step that is only a line of working goes under the question's figure)
    ...(isWork(s.pic) && !isWork(q.pic) ? { pic: q.pic, work: [{ l: s.pic }, ...(s.work ?? [])] } : { pic: s.pic, work: s.work }) } : { ...s, keep: true })));
}

// ——— the balloon: words read aloud (their said words turning green), or Voice only ———
function Balloon({ text, k }: { text: ReactNode; k: number }): ReactElement {
  const voiceOn = useVoiceOn();
  const only = useVoiceOnly() && voiceOn;
  const pg = useVoiceProg();
  const plain = nodeText(text);
  useEffect(() => {
    if (!voiceOn || !voiceAllowed()) return;
    voiceResume();
    voiceSay(plain, k);
  // (new words, or the voice turned on)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, voiceOn]);
  const again = () => { voiceHush(); voiceResume(); voiceSay(plain, k); };
  return (
    <div data-prob-balloon className="relative self-center w-fit max-w-full sm:max-w-[36rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[6.4rem] low:pr-[0.68rem]! py-[0.55rem] max-sm:pb-[2.4rem] low:pb-[2.3rem] text-[1rem] sm:text-[1.15rem] low:text-[0.95rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)] [&_b:not([style])]:text-[#00ccff]" role="status" aria-live="polite">
      <VoiceControls words on={voiceOn} up onPicked={again} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 low:top-auto! low:bottom-1 z-10" />
      <span key={`${k}${only ? 'o' : 't'}`} className="animate-[fadeSlow_0.9s_ease-in-out_both] block [text-wrap:balance]">{only ? <VoiceOnly k={k} say={again} /> : fracNodes(voiceOn ? markSaid(text, plain, saidMarker(plain, pg, k, voiceOn)) : text)}</span>
    </div>
  );
}

// ——— the answer: a fraction (two boxes and a keypad), a choice, or a number ———
const KEY = 'flex items-center justify-center h-10 side:h-[1.85rem] rounded-md border border-zinc-600 bg-linear-[180deg,#2a2e38_0%,#1a1c22_100%] text-[1.15rem] font-black text-zinc-100 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.6)] active:translate-y-[2px] hover:brightness-125 disabled:opacity-40 disabled:pointer-events-none';
// (it. 1255: 10⁶ could not be answered, only 4 digits went in) a whole number has up to 7 digits; its box keeps its width, the digits get smaller, so the keys never move
function NumBox({ v, on, mark, onPick, label, whole = false }: { whole?: boolean; v: string; on: boolean; mark?: 'ok' | 'bad'; onPick?: () => void; label: string }): ReactElement {
  return (
    <button type="button" aria-label={label} onClick={onPick} style={whole ? ({ '--n': Math.max(2, v.length * 0.66 + (/\d{5}/.test(v) ? 0.6 : 0)) } as CSSProperties) : undefined}
      className={`flex items-center justify-center ${whole ? 'whole-box' : 'min-w-[3.6rem] side:min-w-[2.8rem] px-2 text-[1.6rem] side:text-[1.3rem]'} h-[2.9rem] side:h-[2.3rem] rounded-md border-2 font-black tabular-nums cursor-pointer transition-colors duration-200 ${mark === 'ok' ? 'border-[#4ade80] text-[#4ade80]' : mark === 'bad' ? 'border-[#ff6b9a] text-[#ff6b9a]' : on ? 'border-amber-400 text-white bg-amber-400/10 shadow-[0_0_10px_rgba(251,191,36,0.4)]' : 'border-zinc-600 text-zinc-100 bg-zinc-950'}`}>
      {(whole && /\d{5}/.test(v) ? v.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : v) || <span className={on ? 'animate-pulse text-amber-300' : 'text-zinc-600'}>?</span>}
    </button>
  );
}
// `late` (it. 1161): the test tells the answers only at the end — the key's words; what is picked can be changed until it is pressed
function Answer({ ans, done, mark, onCheck, next, late }: { ans: Ans; done: boolean; mark?: 'ok' | 'bad'; onCheck: (ok: boolean, given: string) => void; next?: ReactNode; late?: string }): ReactElement {
  const [n, setN] = useState('');
  const [d, setD] = useState('');
  const [box, setBox] = useState<'n' | 'd'>('n');
  const [chosen, setChosen] = useState<string | null>(null);
  const frac = ans.t === 'frac';
  const ready = frac ? n !== '' && d !== '' : /\d/.test(n), signed = ans.t === 'num' && (ans.signed || ans.v < 0);
  const check = useCallback(() => {
    if (done || !ready) return;
    if (ans.t === 'frac') onCheck(fracRight(Number(n), Number(d), ans), `${n}/${d}`);
    else if (ans.t === 'num') onCheck(Number(n.replace('−', '-')) === ans.v, n);
  }, [done, ready, ans, n, d, onCheck]);
  const type = useCallback((c: string) => {
    if (done) return;
    const set = frac && box === 'd' ? setD : setN;
    if (c === '⌫') { set(x => x.slice(0, -1)); return; }
    // (it. 1209) the minus: before the number, whenever it is pressed; once more = away
    if (c === '−') { if (signed) set(x => (x.startsWith('−') ? x.slice(1) : `−${x}`)); return; }
    set(x => (x.replace('−', '').length >= (frac ? 4 : 7) ? x : (x === '0' ? c : x + c)));
  }, [done, frac, box, signed]);
  // (a keyboard too: digits, Backspace, Enter — Enter on the numerator goes down to the denominator first)
  const keyRef = useRef({ type, check, frac, box, n, d });
  keyRef.current = { type, check, frac, box, n, d };
  useEffect(() => {
    if (ans.t === 'choice') return;
    const onKey = (e: KeyboardEvent) => {
      const k = keyRef.current;
      if (/^\d$/.test(e.key)) { k.type(e.key); e.preventDefault(); }
      else if (e.key === 'Backspace') { k.type('⌫'); e.preventDefault(); }
      else if (e.key === '-' || e.key === '−') { k.type('−'); e.preventDefault(); }
      else if (e.key === 'Enter') { if (k.frac && k.box === 'n' && !k.d) setBox('d'); else k.check(); e.preventDefault(); }
      else if (k.frac && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Tab')) { setBox(b => (b === 'n' ? 'd' : 'n')); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ans.t]);
  // (it. 491) the Lessons tour's Try it stop finds the keys and the right one by these (as in TryIt)
  // (it. 1237: a fraction's top stood on the key's edge: where an answer is one, all the keys are higher)
  // (it. 1256, Julian: nothing alone on the last row) four answers stand four in a row, or two and two, never three and one
  const opts = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = opts.current; if (!el || ans.t !== 'choice' || ans.opts.length < 4) return;
    const fit = () => { el.style.maxWidth = ''; const ks = [...el.querySelectorAll<HTMLElement>(':scope > button')], tops = ks.map(b => b.offsetTop), last = tops.filter(t => t === tops[tops.length - 1]).length; if (last > 1 || new Set(tops).size !== 2) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0, w = ks.map(b => b.offsetWidth).sort((a, b) => b - a), n = Math.ceil(ks.length / 2); el.style.maxWidth = `${Math.ceil(w.slice(0, n).reduce((a, b) => a + b, 0) + (n - 1) * gap + 2)}px`; };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, [ans]);
  const tall = ans.t === 'choice' && ans.opts.some(o => /\d\/\d/.test(o));
  if (ans.t === 'choice') return (
    <div ref={opts} data-try-choices data-expect={ans.opts.indexOf(ans.v)} className="flex flex-wrap justify-center gap-(--k-gap) side:max-w-[14rem]">
      {ans.opts.map(o => {
        const picked = chosen === o, right = done && o === ans.v;
        return (
          <button key={o} type="button" disabled={done} aria-pressed={late ? picked : undefined} onClick={() => { setChosen(o); if (!late) onCheck(o === ans.v, o); }}
            // (it. 1065, Julian: "the keys that answer a question bevelled on their edges, with that shadow") the answers are push keys, as
            // Show me / Yes / No: blue; once checked the right one green, a wrong pick red
            className={`${right ? START_TEST : picked && done ? CANCEL : SHOW_ME} ${/[≤≥<>∞[\]{∩∪∅ℝ²√/x]|^\(/.test(o) ? 'text-[1.05rem]!' : 'text-[1rem]!'} ${tall ? 'h-auto! min-h-[3rem]! py-[0.45rem]!' : ''} disabled:pointer-events-none ${right || (picked && done) ? 'disabled:opacity-100!' : ''} ${late && picked ? 'mxk-picked' : ''}`}><span>{drawn(o)}</span></button>
        );
      })}
      {(next || late) && <div className="basis-full flex justify-center"><div className="grid grid-cols-4 w-[13.5rem] side:w-[11.5rem]">{next ?? <button type="button" disabled={chosen === null} className={`${NEXT} ${WIDE} mt-1`} onClick={() => { if (chosen !== null) onCheck(chosen === ans.v, chosen); }}><KeyWords n="list" t={late ?? ''} /></button>}</div></div>}
    </div>
  );
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 max-[24.99rem]:gap-x-[1.1rem] gap-y-3 side:gap-x-3 side:flex-nowrap">
      {frac ? (
        <span className="flex flex-col items-center gap-1">
          <NumBox v={n} on={!done && box === 'n'} mark={mark} onPick={() => setBox('n')} label="Numerator" />
          <span className="block w-full h-[0.2rem] rounded-full bg-zinc-300" />
          <NumBox v={d} on={!done && box === 'd'} mark={mark} onPick={() => setBox('d')} label="Denominator" />
        </span>
      ) : <span className="flex items-center gap-2 text-[1.1rem] font-black text-zinc-300">{ans.t === 'num' && ans.about ? 'about ' : ''}<NumBox v={n} on={!done} mark={mark} label="Your answer" whole /></span>}
      <div data-try-keypad data-expect={String(ans.t === 'frac' ? ans.n : ans.v)} className="grid grid-cols-4 gap-1.5 side:gap-1 w-[13.5rem] side:w-[10.5rem]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ...(signed ? ['−'] : []), '⌫'].map(c => <button key={c} type="button" disabled={done} aria-label={c === '−' ? 'minus: below zero' : undefined} className={`${KEY} ${c === '⌫' && !signed ? 'col-span-2' : ''}`} onClick={() => type(c)}>{c}</button>)}
        <button type="button" disabled={done || !ready} onClick={check} className={`${late ? NEXT : CHECK} ${WIDE}`}>{late ? <KeyWords n="list" t={late} /> : <KeyWords n="check" t="Check" />}</button>
        {next}
      </div>
    </div>
  );
}

// ——— one question: picture, words, answer; then right / not quite, with the reason ———
export function ProbAsk({ q, k, head, onNext, nextLabel, onAnswer, late = false }: { late?: boolean; q: ProbQ; k: number; head: ReactNode; onNext: (ok: boolean, given: string) => void; nextLabel: string; onAnswer?: (ok: boolean, given: string) => void }): ReactElement {
  const [res, setRes] = useState<{ ok: boolean; given: string } | null>(null);
  const at = q.answerStep ?? q.steps.length - 1;
  const why = q.steps[at].text;
  // (it. 826) after the answer the picture can grow (the worked one): « Next » brought into view if it went under the
  // frame's edge (nothing moves where it shows)
  const ansRef = useRef<HTMLDivElement>(null);
  // (it. 1025, Julian: "in the tests and the lessons the picture as big as in Learning") the picture fills its room: beside
  // the words and the keys on a wide screen (and a phone held sideways), above them otherwise
  const root = useRef<HTMLDivElement>(null), picRef = useRef<HTMLDivElement>(null);
  const room = useRoom(root, true, true);
  usePicFit(picRef, room.w - 14, room.h - (head ? 26 : 12), `${k}${!!res}`);
  // (a new question too: its keys on the screen)
  useEffect(() => {
    const id = window.setTimeout(() => ansRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), res ? 350 : 600);
    return () => window.clearTimeout(id);
  }, [res, room.h]);
  const text = !res ? q.ask : res.ok ? <><b style={{ color: RIGHT_C }}>Right!</b> {why}</> : <><b style={{ color: WRONG_C }}>Not quite</b>, you said {drawn(res.given)}. {why}</>;
  const pic = res ? q.steps[at].pic : q.pic, work = !res ? undefined : q.allWork ? q.steps.slice(0, at + 1).flatMap(s => s.work ?? []) : q.steps[at].work;
  return (
    <div ref={root} className={`animate-demo-in ${room.two ? 'flex items-start gap-4 side:gap-3' : 'flex flex-col gap-3'}`}>
      <div data-prob-pic data-try-board className="relative shrink-0 flex justify-center items-center rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-hidden" style={{ width: room.two ? room.w : '100%', height: room.h || undefined, '--pic-w': `${room.w - 14}px`, '--pic-h': `${room.h - 26}px` } as CSSProperties}>
        <span className="absolute top-1.5 left-2.5 z-10 text-[0.8rem] side:text-[0.68rem] text-zinc-400">{head}</span>
        <div className="pt-3 flex justify-center max-w-full"><div ref={picRef} className="flex justify-center">{pic}</div></div>
      </div>
      <div className={`flex flex-col gap-3 side:gap-2 min-w-0 ${room.two ? 'flex-1' : ''}`}>
        {/* (it. 1025) the working, under the figure as in Learning, once it is answered */}
        {work && <div className="flex flex-col items-center gap-2 side:gap-1">{work.map((w, i) => <WorkLine key={i} w={w} />)}</div>}
        <Balloon text={text} k={k + (res ? 1 : 0)} />
        <div ref={ansRef} className="flex flex-col items-center gap-3 side:gap-2 pb-1">
          <Answer ans={q.ans} done={!!res} mark={res ? (res.ok ? 'ok' : 'bad') : undefined} late={late ? nextLabel : undefined} onCheck={(ok, given) => { if (late) { voiceHush(); onNext(ok, given); return; } setRes({ ok, given }); onAnswer?.(ok, given); }}
            next={res ? <button type="button" className={`${NEXT} ${WIDE} mt-1 animate-pop-in`} onClick={() => { voiceHush(); onNext(res.ok, res.given); }}><KeyWords n="list" t={nextLabel} /></button> : undefined} />
        </div>
      </div>
    </div>
  );
}

// ——— Try it: 3 exercises of the lesson's kinds ———
export function ProbTry({ kinds, lv, onFinish, next, make = makeProb }: { kinds: readonly string[]; lv: number; onFinish: () => void; next: { label: string; go: () => void }; make?: Maker }): ReactElement {
  const [round, setRound] = useState(0);
  const qs = useMemo(() => makeRound(kinds, 3, lv, undefined, make), [kinds, lv, round, make]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const finished = useRef(false);
  useEffect(() => { if (i >= qs.length && !finished.current) { finished.current = true; onFinish(); } }, [i, qs.length, onFinish]);
  if (i >= qs.length) return (
    <div className="animate-demo-in flex flex-col items-start gap-4 py-2">
      <span className="animate-pop-in text-[1.6rem] sm:text-[2rem] font-black leading-none" style={{ color: score === qs.length ? RIGHT_C : GOLD }}>{score === qs.length ? 'Well done!' : 'Good work!'} {score} / {qs.length}</span>
      <p className="text-[1.05rem] text-zinc-200">{score === qs.length ? 'All right! ' : 'Practice makes it easy. '}<b className="text-white">Want more?</b></p>
      <div className="flex flex-wrap gap-(--k-gap)">
        <button type="button" className={START_TEST} onClick={() => { voiceHush(); finished.current = false; setRound(x => x + 1); setI(0); setScore(0); }}><KeyWords n="dice" t="3 more" /></button>
        <button type="button" className={NEXT} onClick={() => { voiceHush(); next.go(); }}><KeyWords n="list" t={next.label} /></button>
      </div>
    </div>
  );
  return <ProbAsk key={`${round}-${i}`} q={qs[i]} k={800_000 + (round % 50) * 100 + i * 10} head={<>Exercise {i + 1} of {qs.length}</>} nextLabel={i + 1 < qs.length ? 'Next »' : 'Finish'} onNext={ok => { if (ok) setScore(s => s + 1); setI(x => x + 1); }} />;
}

// ——— the test ———
export type Level = { id: string; label: string; color: string; kinds: readonly string[]; lv: number; what: string };
// (it. 704) a test's own storage (Probabilities' or Slope & Lines')
export type TestStore = { loadHistory: () => ProbResult[]; saveResult: (r: ProbResult) => void; saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>) => void; loadUnfinished: () => ProbUnfinished | null; discard: () => void; resume: { want: boolean } };
export const PROB_LEVELS: Level[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['one', 'scale', 'die'], lv: 0, what: 'one color, how likely, a die' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['one', 'not', 'die', 'or'], lv: 1, what: 'not, or, a die' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['not', 'or', 'and', 'tree'], lv: 2, what: 'or, and, trees' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['or', 'and', 'tree', 'exp', 'predict', 'not'], lv: 3, what: 'everything, experiments and predictions' },
];
// (it. 1250) a fifth level, Custom: the subject's rules (custom/customRules.ts) and how its test becomes questions; the same seed, the same order and the same four to pick from
export type ProbCustom = { op: COp; rule: Rule; make: (t: CustomTest, seed: number) => { qs: ProbQ[]; pts: number[] }; /** (it. 1255) right or not told only at the end */ late?: (t: CustomTest) => boolean };
const OWN: Level = { id: CUSTOM.id, label: CUSTOM.label, color: CUSTOM.color, kinds: [], lv: 0, what: 'made by you' };
// (it. 1161) the least seconds for a question, by the level (our estimate: a figure to look at, words to read)
const LEAST = [20, 25, 30, 40];
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function ProbTest({ op = '', custom, showMe, onRun, make = makeProb, levels = PROB_LEVELS, store = PROB_STORE, opLabel = 'Probabilities', hint = 'Type each answer as a fraction: the numerator on top, the denominator under it.' }: { op?: string; custom?: ProbCustom; hint?: string; showMe: (kinds: readonly string[], lv: number, back: () => void) => ReactNode; onRun?: (r: { on: boolean; answered: number; total?: number; show?: boolean; done?: boolean; make?: boolean; setup?: () => void }) => void; make?: Maker; levels?: Level[]; store?: TestStore; opLabel?: string }): ReactElement {
  const [lvl, setLvl] = useState(0);
  const [phase, setPhase] = useState<'setup' | 'run' | 'done' | 'show' | 'make'>('setup');
  // (it. 1151, Julian) 10 questions; from middle school up 15 or 20 too — another level: 10 again. `first`: the drum turns only on coming in
  const [total, setTotal] = useState<number>(COUNTS[0]);
  const [first, setFirst] = useState(true);
  const grade = useGrade(), more = manyQuestions(op, grade);
  // (it. 1250) Custom: its card after the others; the test that runs (`cust`); its workshop on the list or on a new one
  const own = custom && hasCustom(custom.op, grade) ? custom : undefined, all = useMemo(() => (own ? [...levels, OWN] : levels), [levels, own]);
  const shields = useMemo(() => [...shieldsOf(op, levels), ...(own ? [customShield(own.op, grade)] : [])], [op, levels, own, grade]);
  const [cust, setCust] = useState<CustomTest | null>(null), [making, setMaking] = useState<'new' | 'list'>('new');
  const [run, setRun] = useState(0);
  const L = all[lvl] ?? all[0], byHand = L === OWN;
  // (it. 492, Julian) the questions come from a seed, kept with the test under way: picked up again, they are the same
  const [seed, setSeed] = useState(1);
  const made = useMemo(() => (L === OWN ? (own && cust ? own.make(cust, seed) : { qs: [], pts: [] }) : { qs: makeRound(L.kinds, total, L.lv, seed, make), pts: [] }), [L, total, seed, make, own, cust]), { qs } = made;
  const [i, setI] = useState(0);
  const [marks, setMarks] = useState<boolean[]>([]);
  // (it. 948) the answers given (for the results and their PDF)
  const [givens, setGivens] = useState<string[]>([]);
  // (it. 1116) the question on the screen, answered but « Next » not pressed yet: Stop test counts it too
  const pending = useRef<{ ok: boolean; given: string } | null>(null);
  const [end, setEnd] = useState({ at: 0, ms: 0, up: false });
  // (it. 1161, Julian) from middle school up: a timer (a minute a question to begin with, until the child sets it), and the answers told after each
  // question or only at the end
  const [timerOn, setTimerOn] = useState(false), [mins, setMins] = useState<number | null>(null), [late, setLate] = useState(false);
  const minutes = mins ?? total;
  const [ran, setRan] = useState({ late: false });
  const timeUp = useRef<() => void>(() => {}), home = useRef<() => void>(() => {});
  const clock = useProbClock(phase === 'run', () => timeUp.current());
  // (it. 1250) a clock for each question: when this one began, and the ones that went by without an answer
  const each = byHand && cust?.time.how === 'each' ? cust.time.secs * 1000 : null, qFrom = useRef(0), [lost, setLost] = useState<number[]>([]), passRef = useRef<() => void>(() => {});
  const qLeft = each === null ? 0 : Math.min(each, Math.max(0, each - (clock.ms - qFrom.current)));
  useEffect(() => { if (phase === 'run' && each !== null && clock.ms - qFrom.current >= each) passRef.current(); }, [phase, each, clock.ms]);
  // (it. 492) the last results, as the other tests show them
  const [hist, setHist] = useState<ProbResult[]>([]);
  useEffect(() => { if (phase !== 'setup') return; const id = window.setTimeout(() => setHist(store.loadHistory()), 0); return () => window.clearTimeout(id); }, [phase]);
  useEffect(() => () => voiceHush(), []);
  // (it. 493, Julian) the page asks before leaving a test under way (another tab, Learning, Back): it is told here
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  // (it. 706) Show me how too: Log out, another mode or operation ask first while it plays
  useEffect(() => { onRunRef.current?.({ on: phase === 'run', answered: i, total, show: phase === 'show', done: phase === 'done', make: phase === 'make', setup: () => home.current() }); }, [phase, i, total]);
  useEffect(() => () => onRunRef.current?.({ on: false, answered: 0 }), []);
  // (it. 492) the test under way is saved as it goes: each answer, the clock every 3 s, and when the page is left
  const snap = useRef<() => void>(() => {});
  snap.current = () => { if (!testLeft()) store.saveProgress({ level: L.id, label: L.label, color: L.color, seed, index: i, marks, givens, total, elapsedMs: clock.read(), limitMs: clock.limit, late: ran.late, grade, ...(byHand && cust ? { custom: cust, lost } : {}) }); };
  useEffect(() => {
    if (phase !== 'run') return;
    snap.current();
    const id = window.setInterval(() => snap.current(), 3000);
    const away = () => snap.current();
    window.addEventListener('pagehide', away);
    document.addEventListener('visibilitychange', away);
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', away); document.removeEventListener('visibilitychange', away); };
  }, [phase, i, marks]);
  // (Continue in the dialog on opening the page: the test picks up where it stopped)
  useEffect(() => {
    if (!store.resume.want) return;
    const u = store.loadUnfinished();
    const k = u ? all.findIndex(x => x.id === u.level) : -1;
    if (!u || k < 0 || (u.level === OWN.id && !u.custom) || u.index >= u.total) { store.resume.want = false; return; }
    // (the flag is taken in the timer: React's strict mode mounts twice in development, the first one is cancelled)
    const id = window.setTimeout(() => { store.resume.want = false; setLvl(k); setCust(u.custom ?? null); setLost(u.lost ?? []); qFrom.current = u.elapsedMs; setTotal(u.total); setSeed(u.seed); setI(u.index); setMarks(u.marks.slice(0, u.index)); setGivens((u.givens ?? []).slice(0, u.index)); pending.current = null; clock.begin(u.limitMs ?? null, u.elapsedMs); setRan({ late: !!u.late }); setRun(x => x + 1); setPhase('run'); }, 0);
    return () => window.clearTimeout(id);
  }, []);
  // (it. 1154, Julian) from one window to the other: the old one goes, then the new one comes in (windowSwap.ts)
  const start = () => { voiceHush(); swapToTest(() => { setFirst(false); setSeed(Math.floor(Math.random() * 2 ** 30) + 1); setRun(x => x + 1); setI(0); setMarks([]); setGivens([]); pending.current = null; clock.begin(more && timerOn ? minutes * 60_000 : null); setRan({ late: more && late }); setPhase('run'); }); };
  // (it. 1250) the test made by hand: each question with its own time goes one after the other, and is told at the end
  const startCustom = (t: CustomTest) => { voiceHush(); swapToTest(() => { setFirst(false); setCust(t); setTotal(t.items.length); setSeed(Math.floor(Math.random() * 2 ** 30) + 1); setRun(x => x + 1); setI(0); setMarks([]); setGivens([]); setLost([]); qFrom.current = 0; pending.current = null; clock.begin(t.time.how === 'all' ? t.time.secs * 1000 : null); setRan({ late: t.time.how === 'each' || !!own?.late?.(t) }); setPhase('run'); }); };
  // (it. 1168, Julian: "Back to Testing: on the level there was before, with every value as at first") `home`: the page's « Back to Testing » comes here too
  const fresh = () => { setTotal(COUNTS[0]); setLate(false); setTimerOn(false); setMins(null); };
  home.current = () => { voiceHush(); store.discard(); fresh(); setPhase('setup'); };
  const toSetup = () => { voiceHush(); swapWindow(() => home.current()); };
  if (phase === 'make' && own) return <CustomShop t={{ op: own.op, rule: own.rule, making, startCustom, newTest: toSetup }} />;
  if (phase === 'show') return <>{showMe(L.kinds, L.lv, toSetup)}</>;
  if (phase === 'setup') {
    // (it. 895's rule: a note when the time is too little — our estimate —, else the child's own pace, from the last tests of the level without a timer)
    const perQ = LEAST[lvl] ?? 40, short = timerOn && minutes * 60 < total * perQ;
    const mine = hist.filter(h => h.level === L.id), paced = mine.filter(h => !h.timed && h.total > 0).slice(0, 3);
    const avg = paced.length ? paced.reduce((n, h) => n + h.ms / h.total, 0) / paced.length / 1000 * total : null;
    // (it. 1166, Julian) what is picked belongs to the level in front; another level starts again from the first values
    const picks = (v: boolean) => (more ? <ReelOption name="Answers" value={v} set={setLate} of={[{ v: false, label: 'After each', sign: SIGN.pick, title: 'Right or not, and why, after each question' }, { v: true, label: 'At the end', sign: SIGN.write, title: 'As in an exam: right or not only when the test is over' }]} /> : undefined);
    const timer = (on: boolean, n: number) => (more ? { on, tray: <TimerSwitch on={on} set={x => { setTimerOn(x); if (!x) setMins(null); }} />, control: <Minutes on={on} n={n} set={setMins} /> } : undefined);
    return (
    <LevelReel shields={shields} level={lvl} onLevel={k => { setLvl(k); fresh(); }} count={total} onCount={setTotal} more={more} hint={hint} spin={first}
      time={timeWords(more && timerOn, minutes)} note={more ? timeNote({ on: timerOn, short, perQ, count: total, grade: null, avg }) : undefined}
      own={own ? shieldFoot(loadCustom(own.op, grade), what => { voiceHush(); swapWindow(() => { setFirst(false); setMaking(what); setPhase('make'); }); }) : undefined}
      about={n => all[n] === OWN && own ? aboutCustom(own.op, grade, shields, n, hist.filter(h => h.level === OWN.id).map(h => ({ ...h, time: mmss(Math.round(h.ms / 1000)) }))) : aboutTest({ shields, level: n, answer: answerBy(hint, more), timer: more ? 'one minute for each question' : undefined, same: false, past: hist.filter(h => h.level === all[n].id).map(h => ({ ...h, time: mmss(Math.round(h.ms / 1000)) })) })}
      options={picks(late)} timer={timer(timerOn, minutes)} plain={{ options: picks(false), timer: timer(false, COUNTS[0]) }}
      onStart={start} onShow={() => { voiceHush(); swapWindow(() => { setFirst(false); setPhase('show'); }, 0); }}
      last={hist.map(h => { const lv = all.find(x => x.id === h.level) ?? (h.level === OWN.id ? OWN : undefined); return { at: h.at, body: <>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · <span style={{ color: lv?.color }}>{lv?.label ?? h.level}{h.name ? ` · ${h.name}` : ''}</span> · <b>{h.score} / {h.total}</b> · {mmss(Math.round(h.ms / 1000))}{h.timeUp ? " · time's up" : ''}</> }; })} />
    );
  }
  // (it. 948, Julian) Stop test: the test ends here with what was answered (none answered: back to the set-up, nothing kept)
  // (it. 1250) the points, where a question is worth more than one
  const pointsOf = (m: boolean[]): [number, number] | undefined => (made.pts.some(p => p > 1) ? [made.pts.reduce((n, p, k) => n + (m[k] ? p : 0), 0), made.pts.reduce((n, p) => n + p, 0)] : undefined);
  const finish = (m: boolean[], g: string[], up = false) => {
    const at = Date.now(), ms = clock.read();
    swapWindow(() => {
      pending.current = null;
      store.discard();
      store.saveResult({ at, level: L.id, score: m.filter(Boolean).length, total, ms, ...(clock.limit !== null ? { timed: true } : {}), ...(each !== null ? { timed: true } : {}), ...(up ? { timeUp: true } : {}), ...(byHand && cust ? { name: cust.name, pts: pointsOf(m) } : {}) });
      setMarks(m); setGivens(g); setEnd({ at, ms, up }); setPhase('done');
    });
  };
  const withOne = (p: { ok: boolean; given: string }): [boolean[], string[]] => [[...marks.slice(0, i), p.ok], [...Array.from({ length: i }, (_, k) => givens[k] ?? ''), p.given]];
  const stopNow = () => {
    voiceHush();
    const p = pending.current;
    if (!marks.length && !p) { toSetup(); return; }
    if (p) finish(...withOne(p)); else finish(marks, givens);
  };
  // (the time is up: the test ends by itself, with what was answered)
  timeUp.current = () => { voiceHush(); const p = pending.current; if (p) finish(...withOne(p), true); else finish(marks, givens, true); };
  if (phase === 'done') {
    const ending = endingOf({ answered: marks.length - lost.length, total, timeUp: end.up, limitMs: clock.limit, lost: lost.length }), points = byHand ? pointsOf(marks) : undefined, name = byHand ? cust?.name : undefined;
    // (it. 948) the results for the PDF: every question, the answered ones with the answer given
    const results = (): TestRun => ({ op: opLabel, level: { label: name ? `${L.label} · ${name}` : L.label, color: L.color, what: L.what }, points, total, ms: end.ms, at: end.at, ending, hist: store.loadHistory().filter(h => h.level === L.id && (!byHand || h.name === name)),
      rows: qs.map((q, k) => { const how = solved(q); return { ask: q.ask, pic: q.pic, given: k < marks.length && !lost.includes(k) ? givenText(q, givens[k] ?? '') : null, right: rightText(q), ok: !!marks[k], why: how.text, whyPic: how.pic, work: how.work }; }) });
    return <ProbDone qs={qs} marks={marks} givens={givens} level={L} ms={end.ms} ending={ending} lost={lost} points={points} name={name} onNew={toSetup} onAgain={() => { if (byHand) { if (cust) startCustom(cust); } else start(); }} pdf={<TestPdfButton run={results} opLabel={opLabel} empty={marks.length === 0} />} />;
  }
  const onward = (m: boolean[], g: string[], gone: number[] = lost) => {
    // (it. 492) finished: kept in the last results, and no longer a test under way
    if (i + 1 >= total) { finish(m, g); return; }
    pending.current = null; qFrom.current = clock.read();
    setMarks(m); setGivens(g); setLost(gone); setI(x => x + 1);
  };
  // (it. 1250) this question's own time is over: it stays without an answer, the next one comes
  passRef.current = () => { if (lost.includes(i) || marks.length > i) return; voiceHush(); const gone = [...lost, i]; setLost(gone); onward(...withOne({ ok: false, given: '' }), gone); };
  return (
    <div className="flex flex-col gap-3 land:gap-2">
      {/* (it. 827) a phone held sideways: the level, the progress and the clock up in the frame's first row, beside
          « Back to Learning » (the frame is low) */}
      <div className="flex items-center gap-3 land:-mt-[2.5rem] land:ml-[12.75rem] land:h-8">
        <span className="text-[0.95rem] sm:text-[1.05rem] land:text-[0.85rem] font-black uppercase tracking-[0.1em] whitespace-nowrap" style={{ color: L.color }}>{L.label} test</span>
        <div className="hidden land:block flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true"><div className="h-full transition-[width] duration-300" style={{ width: `${(i / total) * 100}%`, background: L.color }} /></div>
        <span className="relative ml-auto land:ml-0 flex items-center gap-2">{each !== null && <span className="text-[0.8rem] font-bold text-zinc-400 whitespace-nowrap max-sm:hidden">This question</span>}<RunClock ms={each !== null ? qLeft : clock.limit === null ? clock.ms : clock.limit - clock.ms} limit={each ?? clock.limit} color={L.color} /><TimerBubble sec={clock.bubble} onClose={clock.close} align="end" below /></span><span data-stop-here className="contents" />
      </div>
      <div className="land:hidden h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true"><div className="h-full transition-[width] duration-300" style={{ width: `${(i / total) * 100}%`, background: L.color }} /></div>
      {/* (the time ran out: nothing more to press) */}
      <div inert={clock.bubble === 0} className="contents"><ProbAsk late={ran.late} key={`${run}-${i}`} q={qs[i]} k={820_000 + (run % 50) * 100 + i * 2} head={<>Question {i + 1} of {total}</>} nextLabel={i + 1 < total ? 'Next »' : 'See results'}
        onAnswer={(ok, given) => { pending.current = { ok, given }; }}
        onNext={(ok, given) => onward(...withOne({ ok, given }))} /></div>
      {/* (it. 948, Julian) Stop test: ends it here, with the answers so far (their results can be exported) */}
      <StopTest onStop={stopNow} />
    </div>
  );
}
