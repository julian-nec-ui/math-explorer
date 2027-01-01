import { swapWindow } from '../explorer/windowSwap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onHold } from '../explorer/logoutGuard';
import { carryBoxes, isMul2, carryText, carryExpectedText, isRight, makeChoices, makeDemo, makeTest, resultOf, answerText, askText, type AnyLevel, type Op, type Question } from './model/additionModel';
import { toQuestions, type CustomTest } from './custom/customModel';
import { practiceOf } from './model/practice';
import { discardUnfinished, loadHistory, loadUnfinished, saveHistory, saveProgress, type UnfinishedTest } from '../../lib/testStore';

// The addition test's state (Julian):
// - setup: the level, and the timer — No time, or a countdown set in whole minutes (60 s steps);
// - running: one question at a time; the answer is checked when it is given (Enter or Check), then the next one comes;
//   the time since the start runs in TIME ELAPSED, and with a timer the time left counts down to zero (then the test
//   ends: what wasn't answered counts as wrong);
// - done: the score, every question with the answer given; Prev / Next go through them (`review`); Retake: the same
//   numbers again; New Test: new numbers at random, same level.
// The last results are kept in the browser (`history`, newest first, at most 10).
export type Phase = 'setup' | 'running' | 'done';
// (it. 895) `timed`: the test had a timer (its time says nothing about the child's own pace, so no suggestion uses it)
export type TestResult = { at: number; level: AnyLevel; /** (it. 1241) a custom test: its name, the points made and how many there were */ name?: string; pts?: [number, number]; score: number; total: number; ms: number; timeUp: boolean; timed?: boolean; choice?: boolean; float?: boolean; op?: Op; dm?: boolean; sg?: boolean };
// how the answer is given (Julian): written in the column, or picked from four (multiple choice)
export type AnswerMode = 'write' | 'choice';

// (kept through lib/testStore — later a database behind the Express server)
// (it. 303) one list for every operation, each entry with its operation (none: addition); each test shows its own
const readHistory = (op: Op): TestResult[] => loadHistory().filter(h => (h.op ?? 'add') === op).slice(0, 10);

export const MIN_MINUTES = 1;
/** the timer's minutes before anybody sets them */
export const FIRST_MINUTES = 5;
export const MAX_MINUTES = 60;
/** (it. 1166, Julian) the test's own choices, and what they are before the child touches them: another level starts from these */
export type Picks = { mode: AnswerMode; float: boolean; divResult: 'remainder' | 'decimals'; fracSigns: boolean; timerOn: boolean; minutes: number };
export const FIRST_PICKS: Picks = { mode: 'write', float: false, divResult: 'remainder', fracSigns: false, timerOn: false, minutes: FIRST_MINUTES };

// float (Julian): INTEGER / FLOAT of the controls — a new test is made with decimal numbers when FLOAT is on
// op (it. 303, Julian): 'sub' — the same test for subtraction (borrows instead of carries)
// (it. 328) `setFloat`: Whole / Decimal, chosen in the test's own set-up (it was in the controls column)
export function useAdditionTest(float = false, op: Op = 'add', setFloat?: (f: boolean) => void) {
  const markWord = op === 'sub' ? 'borrow' : 'carry';
  // (multiplication by 2 digits: the partial rows are kept where the carries are)
  const mw = (q: Question) => (isMul2(q) ? 'partials' : markWord);
  const [level, setLevel] = useState<AnyLevel>('beginner');
  // (it. 1241) a custom test: the one that runs (`custom`), and its workshop open (`making`: ./custom/)
  const [custom, setCustom] = useState<CustomTest | null>(null), [making, setMaking] = useState<false | 'new' | 'list'>(false);
  // (it. 1247) « Practice what you missed » runs: no time, each answer said at once whether it is right, one question after the other; not among the results kept
  const [drill, setDrill] = useState(false);
  const each = !drill && level === 'custom' && custom?.time.how === 'each' ? custom.time.secs * 1000 : null;
  const oneWay = each !== null || drill;
  // (the time for each question: when this one began, what is left of it; the ones that went by without an answer)
  const qFrom = useRef(0), [qLeft, setQLeft] = useState(0), [lost, setLost] = useState<number[]>([]);
  // (it. 1151, Julian) how many questions: 10; from middle school up 15 or 20 too
  const [count, setCount] = useState(10);
  const [timerOn, setTimerOn] = useState(false);
  const [mode, setMode] = useState<AnswerMode>('write');
  // (division, it. 309, Julian) the result with a remainder, or with decimals (up to 3)
  const [divResult, setDivResult] = useState<'remainder' | 'decimals'>('remainder');
  // (fractions, it. 313, Julian) positive fractions only, or each with its sign (+ / −), as in Learning
  const [fracSigns, setFracSigns] = useState(false);
  // Retake (Julian): back to the setup with the same additions kept here — the answers (written / multiple choice) and
  // the timer can be changed there, not the level; Start test begins them again
  const [retakeOf, setRetakeOf] = useState<Question[] | null>(null);
  // Show me how (Julian): the demo's two additions while it plays (from the setup, for the level picked)
  const [demo, setDemo] = useState<Question[] | null>(null);
  const showMe = () => setDemo(makeDemo(level === 'custom' ? 'beginner' : level, op, op === 'div' && divResult === 'decimals', op === 'frac' && fracSigns));
  // (it. 1168, Julian) back in the set-up, from Show me how, a test or its results: the same level, every choice as at first
  const endDemo = () => { setDemo(null); freshPicks(); };
  const [minutes, setMinutesRaw] = useState(FIRST_MINUTES);
  const setMinutes = (m: number) => setMinutesRaw(Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(m))));
  const freshPicks = () => { const p = FIRST_PICKS; setCount(10); setMode(p.mode); setDivResult(p.divResult); setFracSigns(p.fracSigns); setTimerOn(p.timerOn); setMinutesRaw(p.minutes); if (float !== p.float) setFloat?.(p.float); };
  const [phase, setPhase] = useState<Phase>('setup');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  // the carries written for each question (see additionModel: one box per column the carry goes into)
  const [carries, setCarries] = useState<string[][]>([]);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const [review, setReview] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [history, setHistory] = useState<TestResult[]>([]);
  useEffect(() => { const id = window.setTimeout(() => setHistory(readHistory(op)), 0); return () => window.clearTimeout(id); }, [op]);
  const startAt = useRef(0);
  const limit = drill ? null : level === 'custom' ? (custom?.time.how === 'all' ? custom.time.secs * 1000 : null) : timerOn ? minutes * 60_000 : null;
  // (it. 895, Julian) a timed test: at 2:00 and 1:00 left, and at 0:00, a bubble over the clock — 5 s, or until it is
  // clicked; the clock stands still while it shows and for 2 s after it closes; the one at 0:00 ends the test when it
  // closes. `bubble`: the seconds left it tells (120, 60, 0) or null
  const [bubble, setBubble] = useState<120 | 60 | 0 | null>(null);
  const bubbleRef = useRef<120 | 60 | 0 | null>(null);
  const bubbleTimer = useRef(0);
  const resumeAt = useRef(0);
  const pauseFrom = useRef(0);
  const told = useRef(new Set<number>());

  const begin = useCallback((qs: Question[]) => {
    setQuestions(qs);
    setAnswers(qs.map(() => null));
    setCarries(qs.map(q => Array.from({ length: carryBoxes(q) }, () => '')));
    setIndex(0);
    setElapsed(0);
    setTimeUp(false);
    setReview(0);
    setLog([]); setLost([]); qFrom.current = 0;
    told.current = new Set(); bubbleRef.current = null; setBubble(null); resumeAt.current = 0; pauseFrom.current = 0; window.clearTimeout(bubbleTimer.current);
    startAt.current = performance.now();
    setPhase('running');
  }, []);

  const finish = useCallback((given: (number | null)[], carried: string[][], up: boolean) => {
    const ms = performance.now() - startAt.current;
    const final = limit !== null ? Math.min(ms, limit) : ms;
    setElapsed(final);
    setTimeUp(up);
    window.clearTimeout(bubbleTimer.current); bubbleRef.current = null; setBubble(null);
    setPhase('done');
    setReview(0);
    if (drill) { discardUnfinished(); return; }
    const score = questions.filter((q, i) => isRight(q, given[i], carried[i])).length;
    // (only now is it said what was right: while the test runs the answers can still be changed, Julian)
    setLog([
      ...questions.map((q, i) => {
        const c = carryBoxes(q) > 0 ? ` · ${mw(q)} ${carryText(q, carried[i])}` : '';
        const ok = isRight(q, given[i], carried[i]);
        const g = given[i];
        return `${i + 1}. ${askText(q)} ${g === null || g === undefined ? '—' : answerText(q, g)}${c} ${ok ? '✓' : `(correct: ${answerText(q, resultOf(q))}${c ? ` · ${mw(q)} ${carryExpectedText(q)}` : ''})`}`;
      }),
      ...(up ? ["Time's up."] : []),
      `Done! Score ${score} / ${questions.length}`,
    ]);
    const result: TestResult = { at: Date.now(), level, score, total: questions.length, ms: final, timeUp: up, ...(level === 'custom' && custom ? { name: custom.name, pts: questions.reduce((p, q, i) => [p[0] + (isRight(q, given[i], carried[i]) ? q.pts ?? 1 : 0), p[1] + (q.pts ?? 1)], [0, 0]) as [number, number] } : {}), ...(limit !== null || each !== null ? { timed: true } : {}), ...(questions[0]?.choice ? { choice: true } : {}), ...(questions[0]?.da !== undefined ? { float: true } : {}), ...(op !== 'add' ? { op } : {}), ...(questions[0]?.dm ? { dm: true } : {}), ...(questions[0]?.fs ? { sg: true } : {}) };
    discardUnfinished();
    // (the other operations' results kept as they are: at most 10 of each)
    const all = [result, ...loadHistory()];
    const per: Record<string, number> = {};
    saveHistory(all.filter(h => { const k = h.op ?? 'add'; per[k] = (per[k] ?? 0) + 1; return per[k] <= 10; }));
    setHistory(h => [result, ...h].slice(0, 10));
  }, [limit, each, questions, level, custom, op, markWord, drill]);

  // the clock while the test runs (and the end when the time is up)
  const answersRef = useRef(answers);
  const carriesRef = useRef(carries);
  useEffect(() => { answersRef.current = answers; carriesRef.current = carries; }, [answers, carries]);
  useEffect(() => {
    if (phase !== 'running') return;
    // (it. 593) Log out asking: the clock stands still; the time asked doesn't count
    let heldAt = 0;
    const off = onHold(on => { if (on) heldAt = performance.now(); else if (heldAt) { startAt.current += performance.now() - heldAt; heldAt = 0; } });
    const open = (sec: 120 | 60 | 0) => {
      bubbleRef.current = sec; setBubble(sec);
      window.clearTimeout(bubbleTimer.current);
      bubbleTimer.current = window.setTimeout(() => closeRef.current(), 5000);
    };
    const id = window.setInterval(() => {
      if (heldAt) return;
      const now = performance.now();
      // (it. 895) a bubble showing, or the 2 s after it: the clock stands still (the time doesn't count)
      if (bubbleRef.current !== null || now < resumeAt.current) { if (!pauseFrom.current) pauseFrom.current = now; return; }
      if (pauseFrom.current) { startAt.current += now - pauseFrom.current; pauseFrom.current = 0; }
      const ms = now - startAt.current;
      if (limit !== null) {
        for (const k of [120, 60] as const) {
          if (limit > k * 1000 && limit - ms <= k * 1000 && !told.current.has(k)) {
            told.current.add(k); startAt.current = now - (limit - k * 1000); setElapsed(limit - k * 1000); open(k); return;
          }
        }
        if (ms >= limit) {
          setElapsed(limit);
          if (!told.current.has(0)) { told.current.add(0); open(0); }
          return;
        }
      }
      setElapsed(ms);
      if (each !== null) { const left = each - (ms - qFrom.current); setQLeft(Math.max(0, left)); if (left <= 0) passRef.current(ms); }
    }, 100);
    return () => { window.clearInterval(id); off(); window.clearTimeout(bubbleTimer.current); };
  }, [phase, limit, each, finish]);
  // the bubble closed (a click, or its 5 s): the clock goes on 2 s later; at 0:00 the test ends
  const closeBubble = useCallback(() => {
    const b = bubbleRef.current;
    if (b === null) return;
    window.clearTimeout(bubbleTimer.current);
    bubbleRef.current = null; setBubble(null);
    if (b === 0) { swapWindow(() => finish(answersRef.current, carriesRef.current, true)); return; }
    resumeAt.current = performance.now() + 2000;
  }, [finish]);
  const closeRef = useRef(closeBubble);
  useEffect(() => { closeRef.current = closeBubble; }, [closeBubble]);

  // (it. 1241) the time of this question is over: it stays without an answer, the next one comes; after the last one, the results
  const onward = (given: (number | null)[], carried: string[][]) => { const j = index + 1; qFrom.current = performance.now() - startAt.current; setQLeft(each ?? 0); if (j < questions.length) setIndex(j); else swapWindow(() => finish(given, carried, false)); };
  const passRef = useRef<(ms: number) => void>(() => {});
  useEffect(() => { passRef.current = () => { if (lost.includes(index) || answers[index] !== null) return; setLost(l => [...l, index]); onward(answers, carries); }; });
  // (the custom test picked in its workshop)
  const startCustom = (t: CustomTest) => { setDrill(false); setCustom(t); setLevel('custom'); setMaking(false); setDemo(null); setRetakeOf(null); setQLeft(t.time.secs * 1000); begin(toQuestions(t)); };
  // (a retake as multiple choice keeps the four answers it had, or gets them now; written, it has none)
  const start = () => {
    setDemo(null); setDrill(false);
    const qs = retakeOf
      ? retakeOf.map(q => { const { choice, ...plain } = q; return mode === 'choice' ? { ...plain, choice: choice ?? makeChoices(plain) } : plain; })
      : makeTest(level === 'custom' ? 'beginner' : level, mode === 'choice', float, op, op === 'div' && divResult === 'decimals', op === 'frac' && fracSigns, count);
    setRetakeOf(null);
    begin(qs);
  };
  const toSetup = () => { setPhase('setup'); setElapsed(0); setLog([]); };
  // Retake (Julian): the same test again at once — the same additions, answers (written / multiple choice, the same
  // four to pick from) and timer; no setup in between
  const retake = () => { setRetakeOf(null); setQLeft(each ?? 0); begin(questions); };
  // (it. 1247) what was missed (their places in the test), and others like them
  const practise = (missed: readonly number[]) => { const qs = practiceOf(missed.map(i => questions[i]), level === 'custom' ? 'beginner' : level); if (!qs.length) return; setRetakeOf(null); setDrill(true); begin(qs); };
  // New test (Julian): the setup again, on the same level; new numbers at Start
  const newTest = () => { setDrill(false); setMaking(false); setRetakeOf(null); freshPicks(); toSetup(); };
  // Stop test with nothing answered: stops the test under way, back to the setup; nothing is scored or kept
  const cancel = () => { setDrill(false); discardUnfinished(); freshPicks(); setRetakeOf(null); setPhase('setup'); setElapsed(0); setLog(['Test cancelled.']); };
  // (coming into Testing; Whole / Decimal stays as Learning has it)
  const reset = useCallback(() => { const p = FIRST_PICKS; setDrill(false); setCount(10); setMode(p.mode); setDivResult(p.divResult); setFracSigns(p.fracSigns); setTimerOn(p.timerOn); setMinutesRaw(p.minutes); setDemo(null); setMaking(false); setLevel(l => (l === 'custom' ? 'beginner' : l)); setPhase('setup'); setElapsed(0); setLog([]); setQuestions([]); setAnswers([]); setCarries([]); }, []);

  // The answer to the current question (Julian: a history to go back to — any question can be opened again and its
  // answer changed until Finish). It is kept, then the next question without an answer comes (after this one, else from
  // the start); when all have one, it stays. Nothing says yet whether it is right
  const submit = (value: number, carry: string[]) => {
    if (phase !== 'running') return;
    const given = answers.map((v, i) => (i === index ? value : v));
    const carried = carries.map((c, i) => (i === index ? carry : c));
    setAnswers(given);
    setCarries(carried);
    setLog(questions.flatMap((q, i) => (given[i] === null ? [] : [`${i + 1}. ${askText(q)} ${answerText(q, given[i] as number)}${carryBoxes(q) > 0 ? ` · ${mw(q)} ${carryText(q, carried[i])}` : ''}`])));
    if (oneWay) { onward(given, carried); return; } // (one after the other, no way back)
    const n = questions.length;
    for (let k = 1; k < n; k++) {
      const j = (index + k) % n;
      if (given[j] === null) { setIndex(j); return; }
    }
  };
  const goTo = (i: number) => { if (!oneWay && phase === 'running' && i >= 0 && i < questions.length) setIndex(i); };
  // Finish (Julian): the test ends here — the questions without an answer count as wrong
  const finishNow = () => { if (phase === 'running') finish(answers, carries, false); };
  const answered = answers.filter(v => v !== null).length;

  // (Julian, it. 226) the test under way is saved as it goes — every answer at once, the clock every 3 s and when the
  // page goes away — so closing the page loses nothing: when it opens again, the unfinished test is offered back
  const snapshot = useCallback((): Omit<UnfinishedTest, 'v' | 'savedAt'> => ({
    level, mode, timerOn, minutes, questions, answers, carries, index, elapsedMs: performance.now() - startAt.current, ...(level === 'custom' && custom ? { custom } : {}), ...(drill ? { drill } : {}),
  }), [drill, custom, level, mode, timerOn, minutes, questions, answers, carries, index]);
  useEffect(() => { if (phase === 'running') saveProgress(snapshot()); }, [phase, snapshot]);
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => saveProgress(snapshot()), 3000);
    const away = () => saveProgress(snapshot());
    // and the browser's own question when the page is closed or reloaded during a test (its words and buttons are the
    // browser's: no page may show its own window there)
    const ask = (e: BeforeUnloadEvent) => { away(); e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('pagehide', away);
    window.addEventListener('beforeunload', ask);
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', away); window.removeEventListener('beforeunload', ask); };
  }, [phase, snapshot]);
  // the unfinished test found when the page opens (see MathExplorer: Continue / Discard)
  const [pending, setPending] = useState<UnfinishedTest | null>(null);
  // (only this operation's: the questions say which — none: addition)
  useEffect(() => { const id = window.setTimeout(() => { const u = loadUnfinished(); setPending(u && (u.questions[0]?.op ?? 'add') === op ? u : null); }, 0); return () => window.clearTimeout(id); }, [op]);
  const resume = () => {
    const u = pending;
    if (!u) return;
    setPending(null);
    setDemo(null);
    setRetakeOf(null);
    setDrill(!!u.drill); setLevel(u.level); setCustom(u.custom ?? null); setLost([]); qFrom.current = u.elapsedMs; setQLeft((u.custom?.time.secs ?? 0) * 1000); setCount(u.questions.length > 15 ? 20 : u.questions.length > 10 ? 15 : 10); setMode(u.mode); setTimerOn(u.timerOn); setMinutesRaw(u.minutes);
    setQuestions(u.questions);
    setAnswers(u.questions.map((_, i) => u.answers[i] ?? null));
    setCarries(u.questions.map((q, i) => u.carries[i] ?? Array.from({ length: carryBoxes(q) }, () => '')));
    setIndex(Math.min(Math.max(0, u.index), u.questions.length - 1));
    setTimeUp(false);
    setReview(0);
    setLog([]);
    // (the clock goes on from where it was: the time away doesn't count)
    startAt.current = performance.now() - u.elapsedMs;
    setElapsed(u.elapsedMs);
    setPhase('running');
  };
  const discardPending = () => { discardUnfinished(); setPending(null); };

  const score = questions.filter((q, i) => isRight(q, answers[i], carries[i])).length;
  const remaining = limit !== null ? Math.max(0, limit - elapsed) : null;
  // Prev / Next: through the questions while the test runs (to change an answer), through the results after it
  const canPrev = (phase === 'running' && !oneWay && index > 0) || (phase === 'done' && review > 0);
  const canNext = (phase === 'running' && !oneWay && index < questions.length - 1) || (phase === 'done' && review < questions.length - 1);
  const prev = () => { if (!canPrev) return; if (phase === 'running') setIndex(index - 1); else setReview(review - 1); };
  const next = () => { if (!canNext) return; if (phase === 'running') setIndex(index + 1); else setReview(review + 1); };

  return {
    pending, resume, discardPending, custom, startCustom, making, setMaking, each, qLeft, lost, drill, oneWay, practise,
    freshPicks, setFloat, op, divResult, setDivResult, fracSigns, setFracSigns, float, demo, showMe, endDemo, level, setLevel, count, setCount, mode, setMode, retakeOf, timerOn, setTimerOn, minutes, setMinutes, phase, questions, answers, carries, index, elapsed, remaining, timeUp, limit, bubble, closeBubble,
    review, setReview, log, history, score, start, retake, newTest, toSetup, cancel, reset, submit, goTo, finishNow, answered, canPrev, canNext, prev, next,
  };
}
export type AdditionTest = ReturnType<typeof useAdditionTest>;
