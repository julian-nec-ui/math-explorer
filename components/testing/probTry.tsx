"use client";

// (it. 368–369) Probability: Show me's worked examples (pages for Learn), Try it (3 exercises a round) and the test
// (a level, 10 questions, the results with the right answers). One question at a time: its picture, its words in the
// balloon (read aloud, Voice only too), the answer typed as a fraction (numerator over denominator) on the keypad — or
// a choice (impossible … certain), or a number (a prediction). 3/6 is as right as 1/2
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { useVoiceOn, useVoiceOnly, useVoiceProg, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { radText } from '../operations/grade8/pyGeo';
import { markSaid, nodeText, saidMarker } from './TestDemo';
import { LABEL, NEW_TEST, RESUME, SHOW_ME, START_TEST, TIGHT } from './testUi';
import { type Ans, type ProbQ, fracRight, freshRng, makeProb, rngOf } from './model/probModel';
import { TestPdfButton, type TestRun } from './pdf/TestPdf';
import { discardProbUnfinished, loadProbHistory, loadProbUnfinished, probResume, saveProbProgress, saveProbResult, type ProbResult, type ProbUnfinished } from '../../lib/testStore';
import type { Rng } from './model/probModel';
import { GOLD } from './pics/probPics';
import { onHold } from '../explorer/logoutGuard';
import { fracNodes } from '../math/inlineFrac';

// (it. 835) how wide a picture is drawn, words sticking out of its SVG included (a graph's axis name: "notebooks")
const drawnWidth = (el: HTMLElement): number => {
  const r = el.getBoundingClientRect();
  let l = r.left, rt = r.right;
  el.querySelectorAll('svg text, svg foreignObject').forEach(t => { const b = t.getBoundingClientRect(); if (b.width) { l = Math.min(l, b.left); rt = Math.max(rt, b.right); } });
  // (centred in its box: the side that sticks out most counts on both sides)
  return r.width + 2 * Math.max(0, r.left - l, rt - r.right);
};

const RIGHT_C = '#4ade80', WRONG_C = '#ff6b9a';
// (it. 380, Julian) Next / Finish / See results after an answer: blue #236bb3 — not the green of Check — in the same gradient
// as the green buttons (darker edges, a light band in the middle)
// (it. 381, Julian) Check and Next the same: as wide as the keypad, under it, the same height, light band and shadows —
// Check green, Next blue #236bb3
const WIDE_KEY = 'col-span-4 flex items-center justify-center gap-2 h-10 land:h-[1.85rem] rounded-md border text-[0.95rem] font-black uppercase tracking-wide text-white cursor-pointer [text-shadow:0_1px_1px_rgba(0,0,0,0.4)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-2px_0_rgba(0,0,0,0.2),0_2px_0_rgba(0,0,0,0.6),0_4px_8px_rgba(0,0,0,0.35)] transition-[filter,translate] duration-150 hover:brightness-115 active:translate-y-[2px] disabled:opacity-40 disabled:pointer-events-none';
const CHECK_BTN = `${WIDE_KEY} border-[#145c2a] bg-linear-[90deg,#1d7a3c_0%,#2a9a4e_35%,#4fbf6f_55%,#23864a_80%,#165f30_100%]`;
const NEXT_BTN = `${WIDE_KEY} border-[#123d68] bg-linear-[90deg,#1b5a99_0%,#236bb3_35%,#5b97d6_55%,#1f63a8_80%,#164b80_100%]`;
// "Next »": the chevrons twice as big
const nextWords = (label: string): ReactNode => (label.endsWith('»') ? <>{label.slice(0, -1).trim()}<span aria-hidden="true" className="text-[2em] leading-[0] -mt-[0.12em]">»</span></> : label);
// (every kind before any comes back: shuffled rounds of them)
const pickKinds = <K,>(kinds: K[], k: number, r = freshRng()): K[] => { const out: K[] = []; while (out.length < k) out.push(...r.shuffle(kinds)); return out.slice(0, k); };
// (it. 704) the same questions, Try it and test for Slope & Lines too: `make` makes one question of a kind (lineModel)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Maker = (kind: any, r: Rng, lv: number) => ProbQ;
// (it. 492) with a seed: the same questions again (a test picked up after the page was closed)
// (it. 832) never the same question twice in a round (Money & Time's Beginner: "a penny is 1¢" twice in a row): a
// question already asked is made again, a few times at most — with the same seed, the same round comes back
export const makeRound = (kinds: readonly string[], k: number, lv: number, seed?: number, make: Maker = makeProb): ProbQ[] => {
  const seen = new Set<string>();
  const ks = seed === undefined ? pickKinds([...kinds], k) : pickKinds([...kinds], k, rngOf(seed));
  return ks.map((kind, j) => {
    let q = make(kind, seed === undefined ? freshRng() : rngOf(seed + 7919 * (j + 1)), lv);
    for (let t = 1; t <= 6 && seen.has(`${q.kind}|${q.answer}`); t++) q = make(kind, seed === undefined ? freshRng() : rngOf(seed + 7919 * (j + 1) + 104729 * t), lv);
    seen.add(`${q.kind}|${q.answer}`);
    return q;
  });
};

// Show me: a few examples, each worked out step by step — pages for Learn (its voice, counting, Autoplay, Voice only)
export function probShowPages(kinds: readonly string[], lv: number, k = 3, make: Maker = makeProb): { text: ReactNode; pic: ReactNode }[] {
  return makeRound(kinds, k, lv, undefined, make).flatMap((q, i) => q.steps.map((s, j) => (j === 0 ? { text: <><b style={{ color: GOLD }}>Example {i + 1} of {k}.</b> {s.text}</>, pic: s.pic } : s)));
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
    <div data-prob-balloon className="relative self-center w-fit max-w-full sm:max-w-[36rem] rounded-xl border border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%] px-[0.68rem] sm:pr-[6.4rem] land:pr-[0.68rem]! py-[0.55rem] max-sm:pb-[2.4rem] land:pb-[2.3rem] text-[1rem] sm:text-[1.15rem] land:text-[0.95rem] leading-snug text-zinc-100 shadow-[0_0_18px_rgba(34,211,238,0.18),0_8px_20px_rgba(0,0,0,0.5)] [&_b:not([style])]:text-[#00ccff]" role="status" aria-live="polite">
      <VoiceControls words on={voiceOn} up onPicked={again} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 land:top-auto! land:bottom-1 z-10" />
      <span key={`${k}${only ? 'o' : 't'}`} className="animate-[fadeSlow_0.9s_ease-in-out_both] block [text-wrap:pretty]">{only ? <VoiceOnly k={k} say={again} /> : fracNodes(voiceOn ? markSaid(text, plain, saidMarker(plain, pg, k, voiceOn)) : text)}</span>
    </div>
  );
}

// ——— the answer: a fraction (two boxes and a keypad), a choice, or a number ———
const KEY = 'flex items-center justify-center h-10 land:h-[1.85rem] rounded-md border border-zinc-600 bg-linear-[180deg,#2a2e38_0%,#1a1c22_100%] text-[1.15rem] font-black text-zinc-100 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_0_rgba(0,0,0,0.6)] active:translate-y-[2px] hover:brightness-125 disabled:opacity-40 disabled:pointer-events-none';
function NumBox({ v, on, mark, onPick, label }: { v: string; on: boolean; mark?: 'ok' | 'bad'; onPick?: () => void; label: string }): ReactElement {
  return (
    <button type="button" aria-label={label} onClick={onPick}
      className={`flex items-center justify-center min-w-[3.6rem] land:min-w-[2.8rem] h-[2.9rem] land:h-[2.3rem] px-2 rounded-md border-2 text-[1.6rem] land:text-[1.3rem] font-black tabular-nums cursor-pointer transition-colors duration-200 ${mark === 'ok' ? 'border-[#4ade80] text-[#4ade80]' : mark === 'bad' ? 'border-[#ff6b9a] text-[#ff6b9a]' : on ? 'border-amber-400 text-white bg-amber-400/10 shadow-[0_0_10px_rgba(251,191,36,0.4)]' : 'border-zinc-600 text-zinc-100 bg-zinc-950'}`}>
      {v || <span className={on ? 'animate-pulse text-amber-300' : 'text-zinc-600'}>?</span>}
    </button>
  );
}
function Answer({ ans, done, mark, onCheck, next }: { ans: Ans; done: boolean; mark?: 'ok' | 'bad'; onCheck: (ok: boolean, given: string) => void; next?: ReactNode }): ReactElement {
  const [n, setN] = useState('');
  const [d, setD] = useState('');
  const [box, setBox] = useState<'n' | 'd'>('n');
  const [chosen, setChosen] = useState<string | null>(null);
  const frac = ans.t === 'frac';
  const ready = frac ? n !== '' && d !== '' : n !== '';
  const check = useCallback(() => {
    if (done || !ready) return;
    if (ans.t === 'frac') onCheck(fracRight(Number(n), Number(d), ans), `${n}/${d}`);
    else if (ans.t === 'num') onCheck(Number(n) === ans.v, n);
  }, [done, ready, ans, n, d, onCheck]);
  const type = useCallback((c: string) => {
    if (done) return;
    const set = frac && box === 'd' ? setD : setN;
    if (c === '⌫') { set(x => x.slice(0, -1)); return; }
    set(x => (x.length >= 4 ? x : (x === '0' ? c : x + c)));
  }, [done, frac, box]);
  // (a keyboard too: digits, Backspace, Enter — Enter on the numerator goes down to the denominator first)
  const keyRef = useRef({ type, check, frac, box, n, d });
  keyRef.current = { type, check, frac, box, n, d };
  useEffect(() => {
    if (ans.t === 'choice') return;
    const onKey = (e: KeyboardEvent) => {
      const k = keyRef.current;
      if (/^\d$/.test(e.key)) { k.type(e.key); e.preventDefault(); }
      else if (e.key === 'Backspace') { k.type('⌫'); e.preventDefault(); }
      else if (e.key === 'Enter') { if (k.frac && k.box === 'n' && !k.d) setBox('d'); else k.check(); e.preventDefault(); }
      else if (k.frac && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Tab')) { setBox(b => (b === 'n' ? 'd' : 'n')); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ans.t]);
  // (it. 491) the Lessons tour's Try it stop finds the keys and the right one by these (as in TryIt)
  if (ans.t === 'choice') return (
    <div data-try-choices data-expect={ans.opts.indexOf(ans.v)} className="flex flex-wrap justify-center gap-1.5 land:max-w-[14rem]">
      {ans.opts.map(o => {
        const picked = chosen === o, right = done && o === ans.v;
        return (
          <button key={o} type="button" disabled={done} onClick={() => { setChosen(o); onCheck(o === ans.v, o); }}
            className={`px-3 py-2 rounded-md border-2 text-[0.85rem] font-black uppercase tracking-wide cursor-pointer transition-colors duration-200 disabled:cursor-default ${right ? 'border-[#4ade80] text-[#4ade80] bg-[#4ade80]/10' : picked && done ? 'border-[#ff6b9a] text-[#ff6b9a]' : 'border-zinc-600 text-zinc-200 bg-zinc-950 hover:border-amber-400'}`}>{o}</button>
        );
      })}
      {next && <div className="basis-full flex justify-center"><div className="grid grid-cols-4 w-[13.5rem] land:w-[11.5rem]">{next}</div></div>}
    </div>
  );
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 land:gap-x-3 land:flex-nowrap">
      {frac ? (
        <span className="flex flex-col items-center gap-1">
          <NumBox v={n} on={!done && box === 'n'} mark={mark} onPick={() => setBox('n')} label="Numerator" />
          <span className="block w-full h-[0.2rem] rounded-full bg-zinc-300" />
          <NumBox v={d} on={!done && box === 'd'} mark={mark} onPick={() => setBox('d')} label="Denominator" />
        </span>
      ) : <span className="flex items-center gap-2 text-[1.1rem] font-black text-zinc-300">{ans.t === 'num' && ans.about ? 'about ' : ''}<NumBox v={n} on={!done} mark={mark} label="Your answer" /></span>}
      <div data-try-keypad data-expect={String(ans.t === 'frac' ? ans.n : ans.v)} className="grid grid-cols-4 gap-1.5 land:gap-1 w-[13.5rem] land:w-[10.5rem]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '⌫'].map(c => <button key={c} type="button" disabled={done} className={`${KEY} ${c === '⌫' ? 'col-span-2' : ''}`} onClick={() => type(c)}>{c}</button>)}
        <button type="button" disabled={done || !ready} onClick={check} className={CHECK_BTN}>Check</button>
        {next}
      </div>
    </div>
  );
}

// ——— one question: picture, words, answer; then right / not quite, with the reason ———
export function ProbAsk({ q, k, head, onNext, nextLabel }: { q: ProbQ; k: number; head: ReactNode; onNext: (ok: boolean, given: string) => void; nextLabel: string }): ReactElement {
  const [res, setRes] = useState<{ ok: boolean; given: string } | null>(null);
  const at = q.answerStep ?? q.steps.length - 1;
  const why = q.steps[at].text;
  // (it. 826) after the answer the picture can grow (the worked one): « Next » brought into view if it went under the
  // frame's edge (nothing moves where it shows)
  const ansRef = useRef<HTMLDivElement>(null);
  // (it. 827) a phone held sideways: the picture a little smaller when it would go under the frame's edge (a graph
  // with its worked rise / run is tall) — fitted to the room left, never below 0.4
  const picRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = picRef.current;
    if (!el) return;
    const run = () => {
      // (it. 835) elsewhere: never wider than its box — a tablet upright, the test's column narrow beside the board, the
      // graph (Slope & Lines) at its bigger desktop size went past the frame on both sides
      if (!window.matchMedia('(min-width: 48rem) and (max-height: 37.4375rem)').matches) {
        const was = el.style.zoom;
        el.style.zoom = '';
        const w = drawnWidth(el), room = (el.parentElement?.clientWidth ?? w) - 12;
        const base = window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches ? 1.2 : 1;
        el.style.zoom = was;
        const z = w > room ? Math.max(0.4, (base * room) / w) : null;
        setFit(f => (f === z || (f !== null && z !== null && Math.abs(f - z) < 0.01) ? f : z));
        return;
      }
      const was = el.style.zoom;
      el.style.zoom = '';
      const r = el.getBoundingClientRect(), box = el.parentElement?.getBoundingClientRect();
      const pad = box ? box.height - r.height : 0;
      const room = window.innerHeight - 6 - (box ? box.top : r.top) - pad;
      el.style.zoom = was;
      const z = r.height > room ? Math.max(0.4, (0.65 * room) / r.height) : null;
      setFit(f => (f === z || (f !== null && z !== null && Math.abs(f - z) < 0.01) ? f : z));
    };
    run();
    window.addEventListener('resize', run);
    return () => window.removeEventListener('resize', run);
  }, [res, q]);
  useEffect(() => {
    if (!res) return;
    const id = window.setTimeout(() => ansRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 350);
    return () => window.clearTimeout(id);
  }, [res]);
  const text = !res ? q.ask : res.ok ? <><b style={{ color: RIGHT_C }}>Right!</b> {why}</> : <><b style={{ color: WRONG_C }}>Not quite</b>, you said {res.given}. {why}</>;
  return (
    <div className="animate-demo-in flex flex-col gap-3 sm:gap-4">
      <span className="text-sm text-zinc-400 land:hidden">{head}</span>
      {/* (it. 379) a phone held sideways is low: everything a little smaller there (the frame is too narrow for two columns) */}
      {/* (it. 826, Julian) sideways: two columns — the picture and the words left, the answer right (all in view) */}
      <div className="flex flex-col gap-3 sm:gap-4 land:grid land:grid-cols-[minmax(0,1fr)_auto] land:items-start land:gap-3">
        {/* (it. 827) and the picture beside the words: a graph is tall (Slope & Lines), the words went under the edge */}
        <div className="flex flex-col gap-3 sm:gap-4 land:grid land:grid-cols-2 land:items-start land:gap-2 min-w-0">
          <div data-prob-pic data-try-board className="relative flex justify-center items-center min-h-[7rem] land:min-h-[4rem] py-2 land:pt-5 rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-x-auto">
            <span className="hidden land:block absolute top-1 left-2 text-[0.68rem] text-zinc-500">{head}</span>
            <div ref={picRef} className="desk:[zoom:1.2] land:[zoom:0.65]" style={fit ? { zoom: fit } : undefined}>{res ? q.steps[at].pic : q.pic}</div>
          </div>
          <Balloon text={text} k={k + (res ? 1 : 0)} />
        </div>
        <div ref={ansRef} className="flex flex-col items-center gap-3 land:gap-2">
          <Answer ans={q.ans} done={!!res} mark={res ? (res.ok ? 'ok' : 'bad') : undefined} onCheck={(ok, given) => setRes({ ok, given })}
            next={res ? <button type="button" className={`${NEXT_BTN} mt-1 animate-pop-in`} onClick={() => { voiceHush(); onNext(res.ok, res.given); }}>{nextWords(nextLabel)}</button> : undefined} />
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
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={() => { voiceHush(); finished.current = false; setRound(x => x + 1); setI(0); setScore(0); }}>3 more</button>
        <button type="button" className={`${RESUME} ${TIGHT}`} onClick={() => { voiceHush(); next.go(); }}>{next.label}</button>
      </div>
    </div>
  );
  return <ProbAsk key={`${round}-${i}`} q={qs[i]} k={800_000 + (round % 50) * 100 + i * 10} head={<>Exercise {i + 1} of {qs.length}</>} nextLabel={i + 1 < qs.length ? 'Next »' : 'Finish'} onNext={ok => { if (ok) setScore(s => s + 1); setI(x => x + 1); }} />;
}

// ——— the test ———
export type Level = { id: string; label: string; color: string; kinds: readonly string[]; lv: number; what: string };
// (it. 704) a test's own storage (Probabilities' or Slope & Lines')
export type TestStore = { loadHistory: () => ProbResult[]; saveResult: (r: ProbResult) => void; saveProgress: (t: Omit<ProbUnfinished, 'v' | 'savedAt'>) => void; loadUnfinished: () => ProbUnfinished | null; discard: () => void; resume: { want: boolean } };
export const PROB_STORE: TestStore = { loadHistory: loadProbHistory, saveResult: saveProbResult, saveProgress: saveProbProgress, loadUnfinished: loadProbUnfinished, discard: discardProbUnfinished, resume: probResume };
export const PROB_LEVELS: Level[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['one', 'scale', 'die'], lv: 0, what: 'one colour, how likely, a die' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['one', 'not', 'die', 'or'], lv: 1, what: 'not, or, a die' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['not', 'or', 'and', 'tree'], lv: 2, what: 'or, and, trees' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['or', 'and', 'tree', 'exp', 'predict', 'not'], lv: 3, what: 'everything, experiments and predictions' },
];
const TEST_N = 10;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function ProbTest({ showMe, onRun, make = makeProb, levels = PROB_LEVELS, store = PROB_STORE, opLabel = 'Probabilities', hint = 'Type each answer as a fraction: the numerator on top, the denominator under it.' }: { hint?: string; showMe: (kinds: readonly string[], lv: number, back: () => void) => ReactNode; onRun?: (r: { on: boolean; answered: number; show?: boolean }) => void; make?: Maker; levels?: Level[]; store?: TestStore; opLabel?: string }): ReactElement {
  const [lvl, setLvl] = useState(0);
  const [phase, setPhase] = useState<'setup' | 'run' | 'done' | 'show'>('setup');
  const [run, setRun] = useState(0);
  const L = levels[lvl];
  // (it. 492, Julian) the questions come from a seed, kept with the test under way: picked up again, they are the same
  const [seed, setSeed] = useState(1);
  const qs = useMemo(() => makeRound(L.kinds, TEST_N, L.lv, seed, make), [L, seed, make]);
  const [i, setI] = useState(0);
  const [marks, setMarks] = useState<boolean[]>([]);
  // (it. 948) the answers given (for the results' PDF) and whether the test was stopped before its end
  const [givens, setGivens] = useState<string[]>([]);
  const [stopped, setStopped] = useState(false);
  const [endAt, setEndAt] = useState(0);
  const [t0, setT0] = useState(0);
  const [now, setNow] = useState(0);
  // (it. 492) the last results, as the other tests show them
  const [hist, setHist] = useState<ProbResult[]>([]);
  useEffect(() => { if (phase !== 'setup') return; const id = window.setTimeout(() => setHist(store.loadHistory()), 0); return () => window.clearTimeout(id); }, [phase]);
  useEffect(() => {
    if (phase !== 'run') return;
    // (it. 593) Log out asking: the clock stands still; the time asked doesn't count
    let heldAt = 0;
    const off = onHold(on => { if (on) heldAt = Date.now(); else if (heldAt) { const d = Date.now() - heldAt; heldAt = 0; setT0(t => t + d); } });
    const id = window.setInterval(() => { if (!heldAt) setNow(Date.now()); }, 500);
    return () => { window.clearInterval(id); off(); };
  }, [phase]);
  useEffect(() => () => voiceHush(), []);
  // (it. 493, Julian) the page asks before leaving a test under way (another tab, Learning, Back): it is told here
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  // (it. 706) Show me how too: Log out, another mode or operation ask first while it plays
  useEffect(() => { onRunRef.current?.({ on: phase === 'run', answered: i, show: phase === 'show' }); }, [phase, i]);
  useEffect(() => () => onRunRef.current?.({ on: false, answered: 0 }), []);
  // (it. 492) the test under way is saved as it goes: each answer, the clock every 3 s, and when the page is left
  const snap = useRef<() => void>(() => {});
  snap.current = () => store.saveProgress({ level: L.id, label: L.label, color: L.color, seed, index: i, marks, total: TEST_N, elapsedMs: Date.now() - t0 });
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
    const k = u ? levels.findIndex(x => x.id === u.level) : -1;
    if (!u || k < 0 || u.index >= TEST_N) { store.resume.want = false; return; }
    // (the flag is taken in the timer: React's strict mode mounts twice in development, the first one is cancelled)
    const id = window.setTimeout(() => { store.resume.want = false; setLvl(k); setSeed(u.seed); setI(u.index); setMarks(u.marks.slice(0, u.index)); setGivens([]); setStopped(false); setT0(Date.now() - u.elapsedMs); setNow(Date.now()); setRun(x => x + 1); setPhase('run'); }, 0);
    return () => window.clearTimeout(id);
  }, []);
  const start = () => { voiceHush(); setSeed(Math.floor(Math.random() * 2 ** 30) + 1); setRun(x => x + 1); setI(0); setMarks([]); setGivens([]); setStopped(false); setT0(Date.now()); setNow(Date.now()); setPhase('run'); };
  const toSetup = () => { voiceHush(); store.discard(); setPhase('setup'); };
  const secs = Math.max(0, Math.round((now - t0) / 1000));
  if (phase === 'show') return <>{showMe(L.kinds, L.lv, () => { voiceHush(); setPhase('setup'); })}</>;
  if (phase === 'setup') return (
    <div className="animate-demo-in flex flex-col items-start gap-4 py-1">
      <p className="text-[1rem] sm:text-[1.1rem] text-zinc-300 leading-relaxed">A test of <b className="text-white">{TEST_N} questions</b>. Choose a level, then press <b className="text-[#4ade80]">Start test</b>. {hint}</p>
      {/* (it. 832) as many columns as the panel has room for — 4 on a wide one, 2 in the test column beside the board (a tablet upright: the names ran out of their boxes) */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] gap-2 w-full">
        {levels.map((x, k) => (
          <button key={x.id} type="button" onClick={() => setLvl(k)} aria-pressed={k === lvl}
            className={`flex flex-col items-start gap-1 p-2.5 rounded-xl border-2 text-left cursor-pointer transition-colors duration-200 ${k === lvl ? 'bg-white/[0.06]' : 'border-zinc-700 hover:border-zinc-500'}`} style={k === lvl ? { borderColor: x.color } : undefined}>
            <span className="text-[0.9rem] font-black uppercase tracking-wider" style={{ color: x.color }}>{x.label}</span>
            <span className="text-[0.78rem] leading-tight text-zinc-400">{x.what}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={start}>Start test</button>
        <button type="button" className={`${SHOW_ME} ${TIGHT}`} onClick={() => { voiceHush(); setPhase('show'); }}>Show me how</button>
      </div>
      {hist.length > 0 && (
        <div data-prob-history className="flex flex-col gap-1">
          <span className={LABEL}>Last results</span>
          <ul className="text-xs text-zinc-400 flex flex-col gap-0.5">
            {hist.slice(0, 5).map(h => { const lv = levels.find(x => x.id === h.level); return (
              <li key={h.at}>{new Date(h.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · <span style={{ color: lv?.color }}>{lv?.label ?? h.level}</span> · <span className="text-zinc-200 font-bold">{h.score} / {h.total}</span> · {mmss(Math.round(h.ms / 1000))}</li>
            ); })}
          </ul>
        </div>
      )}
    </div>
  );
  // (it. 948, Julian) Stop test: the test ends here with what was answered (none answered: back to the set-up, nothing kept)
  const stopNow = () => {
    voiceHush();
    if (!marks.length) { toSetup(); return; }
    store.discard();
    store.saveResult({ at: Date.now(), level: L.id, score: marks.filter(Boolean).length, total: TEST_N, ms: Date.now() - t0 });
    setStopped(true); setEndAt(Date.now()); setNow(Date.now()); setPhase('done');
  };
  // (it. 948) the results for the PDF: every question, the answered ones with the answer given
  const ansText = (a: ProbQ['ans']): string => (a.t === 'num' ? String(a.v).replace('-', '−') : a.t === 'choice' ? a.v : `${a.n}/${a.d}`);
  const results = (): TestRun => ({ op: opLabel, level: { label: L.label, color: L.color, what: L.what }, total: TEST_N, ms: (endAt || now) - t0, at: endAt || now, stopped, hist: store.loadHistory().filter(h => h.level === L.id),
    rows: qs.map((q, k) => { const at = q.answerStep ?? q.steps.length - 1; return { ask: q.ask, pic: q.pic, given: k < marks.length ? (givens[k] ?? '') : null, right: ansText(q.ans), ok: !!marks[k], why: q.steps[at].text, whyPic: q.steps[at].pic }; }) });
  if (phase === 'done') {
    const score = marks.filter(Boolean).length;
    return (
      <div className="animate-demo-in flex flex-col items-start gap-4 py-1">
        <span className="animate-pop-in text-[1.8rem] sm:text-[2.2rem] font-black leading-none" style={{ color: score >= 8 ? RIGHT_C : score >= 5 ? GOLD : WRONG_C }}>{score} / {TEST_N} <span className="text-[1rem] text-zinc-400">· {Math.round((score / TEST_N) * 100)}% · {mmss(secs)}</span></span>
        <p className="text-[1rem] text-zinc-200">{score === TEST_N ? 'Perfect!' : score >= 8 ? 'Very good!' : score >= 5 ? 'Good — look at the ones that went wrong.' : 'Keep practising: the lessons show how.'} <span className="text-zinc-400">Level: <b style={{ color: L.color }}>{L.label}</b></span></p>
        {stopped && <p className="text-[0.9rem] text-[#fca5a5]">Stopped after {marks.length} of {TEST_N}: the others count as not answered.</p>}
        <ol className="flex flex-col gap-1.5 w-full">
          {qs.slice(0, stopped ? marks.length : TEST_N).map((q, k) => (
            <li key={k} className="flex items-start gap-2 text-[0.92rem] leading-snug text-zinc-300">
              <b className="shrink-0 w-5 text-right text-zinc-500">{k + 1}.</b>
              <b className="shrink-0" style={{ color: marks[k] ? RIGHT_C : WRONG_C }}>{marks[k] ? '✓' : '✗'}</b>
              <span>{radText(q.answer)}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <button type="button" className={`${NEW_TEST} ${TIGHT}`} onClick={toSetup}>New test</button>
          <button type="button" className={`${START_TEST} ${TIGHT}`} onClick={start}>Again</button>
          {marks.length > 0 && <TestPdfButton run={results} opLabel={opLabel} />}
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 land:gap-2">
      {/* (it. 827) a phone held sideways: the level, the progress and the clock up in the frame's first row, beside
          « Back to Learning » (the frame is low) */}
      <div className="flex items-center gap-3 land:-mt-[2.5rem] land:ml-[12.75rem] land:h-8">
        <span className="text-[0.95rem] sm:text-[1.05rem] land:text-[0.85rem] font-black uppercase tracking-[0.1em] whitespace-nowrap" style={{ color: L.color }}>{L.label} test</span>
        <div className="hidden land:block flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true"><div className="h-full transition-[width] duration-300" style={{ width: `${(i / TEST_N) * 100}%`, background: L.color }} /></div>
        <span className="ml-auto land:ml-0 text-sm font-bold tabular-nums text-zinc-400">{mmss(secs)}</span>
      </div>
      <div className="land:hidden h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true"><div className="h-full transition-[width] duration-300" style={{ width: `${(i / TEST_N) * 100}%`, background: L.color }} /></div>
      <ProbAsk key={`${run}-${i}`} q={qs[i]} k={820_000 + (run % 50) * 100 + i * 2} head={<>Question {i + 1} of {TEST_N}</>} nextLabel={i + 1 < TEST_N ? 'Next »' : 'See results'}
        onNext={(ok, given) => {
          const m = [...marks, ok];
          setMarks(m);
          setGivens(gv => [...gv.slice(0, i), given]);
          if (i + 1 < TEST_N) { setI(x => x + 1); return; }
          // (it. 492) finished: kept in the last results, and no longer a test under way
          store.discard();
          store.saveResult({ at: Date.now(), level: L.id, score: m.filter(Boolean).length, total: TEST_N, ms: Date.now() - t0 });
          setStopped(false); setEndAt(Date.now()); setNow(Date.now()); setPhase('done');
        }} />
      {/* (it. 948, Julian) Stop test: ends it here, with the answers so far (their results can be exported) */}
      <div className="flex justify-end">
        <button type="button" data-stop-test onClick={stopNow} className="text-[0.75rem] font-black uppercase tracking-wider text-zinc-400 hover:text-[#fca5a5] border border-zinc-700 hover:border-[#fca5a5]/60 rounded-full px-3 py-1 cursor-pointer">Stop test</button>
      </div>
    </div>
  );
}
