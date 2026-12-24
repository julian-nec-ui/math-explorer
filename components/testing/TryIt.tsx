"use client";

// Try it (Julian, it. 322): the third part of a lesson — the child works the addition out, step by step, the app only
// asking and checking. Column by column from the right: the digit of the answer (a keypad of 0–9 or the keyboard), the
// carry 1 into its green box, the last carry in front; with a minus first the sign rule (same / different, add /
// subtract) and at the end the answer's sign. A wrong answer: the balloon says at once why and what is right (the box
// shakes red), and the child tries again; a second miss writes it in, explained. Every question and every answer is
// said aloud, the words turning green, as everywhere. Three exercises, new random ones each time.

import { KeyWords } from '../ui/KeyIcon';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { setVoiceOn, setVoiceOnly, useVoiceOn, useVoiceOnly, useVoiceProg, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { SilentNote, useOnlyMorph, VoiceControls, VoiceOnly } from '../explorer/VoiceControls';
import { columnsOf, decOf, resultOf, showNum, showOperand, type Question } from './model/additionModel';
import { markSaid, nodeText, NEXT, saidMarker, SHOW_ME, START_TEST } from './AdditionTest';
import { lessonsTour } from './lessons/lessonsTour';
import { DivBoard, divAnswer, fracAnswer, FracBoard, fracExpr, planDiv, planFrac, type NumAsk } from './tryDivFrac';
import { isMul2Try, Mul2Board, planMul2 } from './tryMul2';
import { fracNodes } from '../math/inlineFrac';

const MINUS = '#ff6b9a';
const TIMES = '#f472b6';
const CARRY = '#6be83f';
const GOOD = '#4ade80';
const BAD = '#ff5c93';
const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions'];
const DECIMALS = ['tenths', 'hundredths', 'thousandths'];

// one thing the child does: a digit of the answer in column k, a carry into column k (its box), or a choice
type Ask =
  | { kind: 'digit'; k: number; expect: number; say: ReactNode; why: ReactNode; carryIn: boolean }
  | { kind: 'carry'; k: number; expect: number; say: ReactNode; why: ReactNode }
  | { kind: 'choice'; options: string[]; expect: number; say: ReactNode; why: ReactNode; id?: string }
  | NumAsk;
// (it. 339: 'num' — a whole number in its own box, for division and fractions: tryDivFrac.tsx)

const digitOf = (n: number, k: number): number | null => { const s = String(n); return k < s.length ? Number(s[s.length - 1 - k]) : null; };

function plan(q: Question): { asks: Ask[]; cols: number; cells: number; boxes: boolean } {
  if (q.op === 'div') return { asks: planDiv(q), cols: 0, cells: 0, boxes: false };
  if (q.op === 'frac') return { asks: planFrac(q).asks, cols: 0, cells: 0, boxes: false };
  // (it. 486) × 2 digits: two rows and their sum (tryMul2.tsx)
  if (isMul2Try(q)) return { asks: planMul2(q), cols: 0, cells: 0, boxes: false };
  const dec = decOf(q);
  const cols = Math.max(columnsOf(q), dec + 1);
  const name = (k: number) => (k >= dec ? PLACES[k - dec] ?? 'next column' : DECIMALS[dec - 1 - k] ?? 'next column');
  const asks: Ask[] = [];
  const A = showOperand(q, 'a'), B = showOperand(q, 'b');
  const sub = q.op === 'sub';
  if (q.sx && q.op !== 'mul') {
    const same = q.sn === 'ab';
    // (a subtraction: first made the addition of the opposite — the right one, or the second number's sign not changed)
    if (q.sv) {
      const wrong = q.sx.replace(/ − /, ' + ');
      const right = Math.random() < 0.5;
      asks.push({ kind: 'choice', options: right ? [q.sv, wrong] : [wrong, q.sv], expect: right ? 0 : 1,
        say: <>Let&apos;s work out <b>{q.sx}</b>. <b>Subtracting</b> a number is the same as <b>adding its opposite</b>. Which addition is the same as {q.sx}?</>,
        why: <>The number we subtract changes its sign: <b>{q.sx}</b> is <b>{q.sv}</b>.</> });
    }
    const S = q.sv ?? q.sx;
    asks.push({ kind: 'choice', options: ['Same signs', 'Different signs'], expect: same ? 0 : 1,
      say: <>Let&apos;s add <b>{S}</b>. Look at the two numbers: do they have the <b>same signs</b> or <b>different signs</b>?</>,
      why: same ? <>Both numbers have a <b style={{ color: MINUS }}>minus</b>: the signs are the <b>same</b>.</> : <>One number has a <b style={{ color: MINUS }}>minus</b> and the other doesn&apos;t: the signs are <b>different</b>.</> });
    asks.push({ kind: 'choice', options: ['Add them', 'Subtract them'], expect: same ? 0 : 1,
      say: same ? <>Same signs! So, without their signs, do we <b>add</b> or <b>subtract</b> {A} and {B}?</> : <>Different signs! So, without their signs, do we <b>add</b> or <b>subtract</b> {A} and {B}?</>,
      why: same ? <>Same signs: we <b>add</b> them, {A} + {B}, and keep the minus.</> : <>Different signs: without the signs, we <b>subtract</b> the smaller from the bigger, {A} − {B}. The answer takes the sign of the one farther from 0.</> });
  }
  // (it. 337) multiplication by one digit: every digit of the top number × it, from the right; what is 10 or more
  // carries its tens up to the next digit (any carry, 1 to 8), and at the last digit the whole product is written
  if (q.op === 'mul') {
    let c = 0;
    const la = String(q.a).length;
    // (it. 487, m9) a minus: the signs first, then the work without them
    if (q.sn) asks.push({ kind: 'choice', options: ['Same signs', 'Different signs'], expect: q.sn === 'ab' ? 0 : 1,
      say: <>Let&apos;s work out <b>{q.sx}</b>. Look at the two numbers: do they have the <b>same signs</b> or <b>different signs</b>?</>,
      why: q.sn === 'ab' ? <>Both numbers have a <b style={{ color: MINUS }}>minus</b>: the signs are the <b>same</b>.</> : <>One number has a <b style={{ color: MINUS }}>minus</b> and the other doesn&apos;t: the signs are <b>different</b>.</> });
    const firstDigit = asks.length;
    for (let k = 0; k < la; k++) {
      const t = digitOf(q.a, k) ?? 0, pr = t * q.b + c, nm = name(k), last = k === la - 1;
      const expr = c ? <>{t} <b style={{ color: TIMES }}>×</b> {q.b} + <b style={{ color: CARRY }}>{c}</b></> : <>{t} <b style={{ color: TIMES }}>×</b> {q.b}</>;
      const exprT = c ? `${t} × ${q.b} + ${c}` : `${t} × ${q.b}`;
      asks.push({ kind: 'digit', k, expect: pr % 10, carryIn: !!c,
        say: <>The <b>{nm}</b>: <b>{expr}</b>{c ? <> (the {c} is the <b style={{ color: CARRY }}>carry</b>)</> : null} = ? Write the {pr >= 10 ? 'last digit' : 'answer'}.</>,
        why: pr >= 10 ? <>{exprT} = <b>{pr}</b>. That&apos;s 10 or more: write only <b>{pr % 10}</b>{last ? '' : <> — the {Math.floor(pr / 10)} is <b style={{ color: CARRY }}>carried</b></>}.</> : <>{exprT} = <b>{pr}</b>. Write <b>{pr}</b>.</> });
      if (pr >= 10) {
        const up = Math.floor(pr / 10);
        asks.push(!last
          ? { kind: 'carry', k: k + 1, expect: up, say: <><b>{pr}</b> is 10 or more! What do we <b style={{ color: CARRY }}>carry</b> up to the {name(k + 1)}? Write it in the green box.</>, why: <>The tens of <b>{pr}</b> go up: we carry <b style={{ color: CARRY }}>{up}</b>.</> }
          : { kind: 'carry', k: la, expect: up, say: <>That was the last digit, so <b>{pr}</b> is written <b>whole</b>: write its <b>{up}</b> in front.</>, why: <>The last digit&apos;s answer is written whole: <b>{up}</b> goes in front.</> });
      }
      c = pr >= 10 ? Math.floor(pr / 10) : 0;
    }
    const resM = resultOf(q), R = String(resM);
    const lead = asks[firstDigit];
    if (lead && (q.pt || q.sn)) lead.say = <>{q.pt ? <>Let&apos;s work out <b>{q.sx}</b>, first <b>as if there were no point</b>: </> : <>Now <b>without the signs</b>: </>}<b>{q.a} × {q.b}</b>. {lead.say}</>;
    // (it. 487, m8) the point: count the digits after it, then put it in
    if (q.pt) {
      const [pa, pb] = q.pt, n = pa + pb, [sa, sb] = (q.sx ?? '').split(' × ');
      asks.push({ kind: 'choice', options: ['1', '2', '3'], expect: n - 1,
        say: <>{q.a} × {q.b} = <b>{R}</b>. Now count the digits <b>after the point</b> in {sa} and in {sb}: how many in all?</>,
        why: <>{sa} has {pa}, {sb} has {pb}: <b>{n}</b> in all.</> });
      const opts = [showNum({ da: n }, resM), showNum({ da: n === 1 ? 2 : 1 }, resM), R].sort(() => Math.random() - 0.5);
      asks.push({ kind: 'choice', options: opts, expect: opts.indexOf(q.sr ?? ''),
        say: <>So the answer has <b>{n}</b> digit{n > 1 ? 's' : ''} after the point. Where does the point go in {R}?</>,
        why: <>{n} digit{n > 1 ? 's' : ''} after the point: <b>{q.sr}</b>{R.length <= n ? <> — a 0 in front fills the empty place</> : null}.</> });
    }
    if (q.sn) asks.push({ kind: 'choice', options: ['+  no minus', '−  minus'], expect: q.sr?.startsWith('−') ? 1 : 0,
      say: <>{q.a} × {q.b} = <b>{R}</b>. {q.sn === 'ab' ? 'Both numbers had a minus' : 'One number had a minus'}. Which sign does the answer get?</>,
      why: q.sn === 'ab' ? <>Same signs — minus times minus — give a <b>plus</b>.</> : <>Different signs give a <b style={{ color: MINUS }}>minus</b>.</> });
    return { asks, cols: la, cells: String(resM).length, boxes: asks.some(a => a.kind === 'carry' && a.k < la) };
  }
  // the column work
  let c = 0;
  const res = resultOf(q);
  const resLen = Math.max(String(res).length, dec + 1);
  for (let k = 0; k < cols; k++) {
    const t = digitOf(q.a, k) ?? 0, u = digitOf(q.b, k);
    const nm = name(k);
    if (sub) {
      const top = t - c;
      const need = top < (u ?? 0);
      const d = (need ? top + 10 : top) - (u ?? 0);
      // (a 0 in front of the answer isn't written)
      if (k >= resLen) { c = need ? 1 : 0; continue; }
      const topTxt = c ? <>{t} − 1 (lent) = {top}</> : <>{t}</>;
      asks.push({ kind: 'digit', k, expect: d, carryIn: !!c,
        say: need
          ? <>The <b>{nm}</b>: {c ? <>{topTxt}, </> : null}<b>{top} − {u}</b>? {top} is smaller than {u}: <b>borrow 1</b> from the next column, so it&apos;s <b>{top + 10} − {u}</b>. Write the answer.</>
          : <>The <b>{nm}</b>: {c ? <>{topTxt}, so </> : null}<b>{top} − {u ?? 0}</b> = ?</>,
        why: need ? <>{top + 10} − {u} = <b>{d}</b>. (We borrowed 1, so {top} became {top + 10}.)</> : <>{top} − {u ?? 0} = <b>{d}</b>.</> });
      c = need ? 1 : 0;
      continue;
    }
    const sum = t + (u ?? 0) + c;
    const expr = [t, ...(u !== null ? [u] : []), ...(c ? [1] : [])].join(' + ');
    asks.push({ kind: 'digit', k, expect: sum % 10, carryIn: !!c,
      say: <>The <b>{nm}</b>: <b>{expr}</b>{c ? <> (the last 1 is the <b style={{ color: CARRY }}>carry</b>)</> : null} = ? Write the {sum >= 10 ? 'last digit' : 'answer'}.</>,
      why: sum >= 10 ? <>{expr} = <b>{sum}</b>. That&apos;s 10 or more: write only <b>{sum % 10}</b> — the 1 is <b style={{ color: CARRY }}>carried</b>.</> : <>{expr} = <b>{sum}</b>. Write <b>{sum}</b>.</> });
    if (sum >= 10) {
      asks.push(k < cols - 1
        ? { kind: 'carry', k: k + 1, expect: 1, say: <><b>{sum}</b> is 10 or more! What do we <b style={{ color: CARRY }}>carry</b> up to the {name(k + 1)}? Write it in the green box.</>, why: <>The 1 of <b>{sum}</b> goes up: we carry <b style={{ color: CARRY }}>1</b>.</> }
        : { kind: 'carry', k: cols, expect: 1, say: <><b>{sum}</b> is 10 or more, and there&apos;s nothing more to add. The <b style={{ color: CARRY }}>carry</b> comes down <b>in front</b> of the answer: write it.</>, why: <>The carry <b style={{ color: CARRY }}>1</b> comes down in front.</> });
    }
    c = sum >= 10 ? 1 : 0;
  }
  if (q.sx) {
    const negAns = q.sr?.startsWith('−');
    asks.push({ kind: 'choice', options: ['+  no minus', '−  minus'], expect: negAns ? 1 : 0,
      say: q.sn === 'ab' ? <>{A} + {B} = {showNum(q, res)}. Both numbers had a minus. Which sign does the answer get?</> : <>{A} − {B} = {showNum(q, res)}. The bigger number, <b>{A}</b>, {q.sneg ? 'has' : "doesn't have"} a minus. Which sign does the answer get?</>,
      why: q.sn === 'ab' ? <>Same signs: the answer <b style={{ color: MINUS }}>keeps the minus</b>.</> : q.sneg ? <>The bigger number has the minus, so the answer gets a <b style={{ color: MINUS }}>minus</b>.</> : <>The bigger number has no minus, so the answer is <b>positive</b>.</> });
  }
  const cells = sub ? resLen : cols + (String(res).length > cols ? 1 : 0);
  return { asks, cols, cells, boxes: !sub && asks.some(a => a.kind === 'carry' && a.k < cols) };
}

// the column: the carry boxes (green), the two numbers, the line, the answer's boxes; the column asked about lit
function Board({ q, cols, cells, boxes, answer, carries, at, flash }: { q: Question; cols: number; cells: number; boxes: boolean; answer: (number | null)[]; carries: (number | null)[]; at: { row: 'ans' | 'carry'; k: number } | null; flash: 'bad' | null }): ReactElement {
  const dec = decOf(q);
  const w = Math.max(cols, cells);
  const sub = q.op === 'sub';
  const cell = 'relative flex items-center justify-center w-[2rem] h-[2.5rem] text-[1.75rem] font-black leading-none';
  const box = (on: boolean, v: number | null, small = false, k = 0) => (
    <span className={`flex items-center justify-center ${small ? 'w-[1.3rem] h-[1.4rem] text-[1rem]' : 'w-[1.75rem] h-[2.15rem] text-[1.6rem]'} rounded-[0.3rem] border bg-zinc-950 transition-[border-color,box-shadow] duration-300 ${on ? (flash === 'bad' ? 'animate-[shakeX_0.4s] border-[#c80453] shadow-[0_0_12px_rgba(200,4,83,0.7)]' : 'border-amber-400 border-dashed shadow-[0_0_12px_rgba(245,158,11,0.6)]') : small ? 'border-[#3fae7a]/70' : 'border-[#8fa9bf]'}`} data-try-box={`${small ? 'c' : 'a'}${k}`}>
      {v !== null && <span className={`animate-grow-in ${small ? 'text-white' : 'text-[#33ffff]'}`}>{v}</span>}
    </span>
  );
  const col = (k: number, body: ReactNode, key: string) => {
    const lit = at && at.k === k && at.row === 'ans' && k < cols;
    return <span key={key} className={`${cell} ${lit ? 'bg-cyan-400/15' : ''}`}>{body}</span>;
  };
  // (the point: between the units and the tenths — after the units' column, going left to right)
  const point = (k: number, key: string) => (dec > 0 && k === dec ? <span key={`p${key}${k}`} className="w-[0.55rem] flex items-end justify-center pb-1 text-[1.75rem] font-black leading-none text-zinc-200">.</span> : null);
  const row = (fill: (k: number) => ReactNode, key: string) => (
    <div className="flex justify-end">
      {Array.from({ length: w }, (_, i) => { const k = w - 1 - i; return [col(k, fill(k), `${key}${k}`), point(k, key)]; })}
    </div>
  );
  // (the 0s that line up the decimals: dashed, already there)
  const digitShown = (n: number, own: number, k: number) => {
    const d = digitOf(n, k);
    if (d === null) return null;
    const ghost = k < dec - own;
    return ghost ? <span className="flex items-center justify-center w-[1.5rem] h-[2rem] rounded-md border border-dashed border-zinc-500 text-zinc-300">0</span> : <span className="text-zinc-100">{d}</span>;
  };
  return (
    <div data-try-board className="inline-flex flex-col items-end px-1 select-none">
      {boxes ? row(k => (k >= 1 && k < cols ? box(at?.row === 'carry' && at.k === k, carries[k], true, k) : null), 'c') : <div className="h-[0.5rem]" />}
      {row(k => digitShown(q.a, q.da ?? 0, k), 'a')}
      <div className="flex items-center"><span className="mr-1 text-[1.75rem] font-black text-zinc-300" style={q.op === 'mul' ? { color: TIMES } : undefined}>{sub ? '−' : q.op === 'mul' ? '×' : '+'}</span>{row(k => digitShown(q.b, q.db ?? 0, k), 'b')}</div>
      <div className="h-[0.2rem] self-stretch rounded-full bg-zinc-300 my-1" />
      {row(k => (k < cells ? box(!!at && at.k === k && (at.row === 'ans' || (at.row === 'carry' && k === cols)), answer[k]) : null), 'r')}
    </div>
  );
}

const TRY_KEY = 800_000;
type Score = { done: number; clean: number };
export function TryIt({ make, onFinish, next, word = 'additions' }: { make: () => Question[]; onFinish: (s: Score) => void; next: { label: string; go: () => void }; word?: string }): ReactElement {
  const [round, setRound] = useState(0);
  const qs = useMemo(() => make(), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ex, setEx] = useState(0);
  const q = qs[Math.min(ex, qs.length - 1)];
  const p = useMemo(() => plan(q), [q]);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<(number | null)[]>([]);
  const [carries, setCarries] = useState<(number | null)[]>([]);
  // (division / fractions: the numbers given, by the ask's id; the digits typed so far into the box asked about)
  const [vals, setVals] = useState<Record<string, number>>({});
  const [typed, setTyped] = useState('');
  const [misses, setMisses] = useState(0);
  const [exMiss, setExMiss] = useState(0);
  const [score, setScore] = useState<Score>({ done: 0, clean: 0 });
  // the balloon: the question, or what was wrong (red), or what was right
  const [note, setNote] = useState<{ text: ReactNode; tone: 'ask' | 'bad' | 'good' } | null>(null);
  const [flash, setFlash] = useState<'bad' | null>(null);
  const [lock, setLock] = useState(false);
  const allDone = ex >= qs.length;
  const exDone = !allDone && step >= p.asks.length;
  const ask = exDone || allDone ? null : p.asks[step];
  const voiceOn = useVoiceOn();
  const only = useVoiceOnly() && voiceOn;
  // (it. 450) the voice and the words both off: the balloon says how to turn one back on
  const silent = useVoiceOnly() && !voiceOn;
  const morph = useOnlyMorph<HTMLDivElement>(only ? 1 : silent ? 2 : 0);
  const pg = useVoiceProg();
  const [sayN, setSayN] = useState(0);
  const key = TRY_KEY + (round % 50) * 1000 + ex * 200 + (sayN % 200);
  const shown: { text: ReactNode; tone: 'ask' | 'bad' | 'good' } = note ?? (ask ? { text: ask.say, tone: 'ask' } : exDone
    ? { text: <><b style={{ color: GOOD }}>✓ Correct!</b> <b>{q.op === 'div' ? `${q.a} ÷ ${q.b} = ${divAnswer(q)}` : q.op === 'frac' ? `${fracExpr(q)} = ${fracAnswer(q)}` : `${q.sx ?? `${showOperand(q, 'a')} ${q.op === 'sub' ? '−' : q.op === 'mul' ? '×' : '+'} ${showOperand(q, 'b')}`} = ${q.sr ?? showNum(q, resultOf(q))}`}</b>. {exMiss === 0 ? 'Perfect, not a single mistake!' : 'Well done — you fixed every mistake.'}</>, tone: 'good' }
    : { text: <>All done! You worked out <b>{score.done}</b> {word}{score.clean ? <>, <b>{score.clean}</b> of them with no mistake at all</> : null}. <b>Great job!</b></>, tone: 'good' });
  const plain = nodeText(shown.text);
  // say what the balloon shows, each time it changes
  useEffect(() => {
    if (!voiceOn || lessonsTour.on) return;
    voiceHush(); voiceResume(); voiceSay(plain, key);
  // (a new text: sayN changes with it)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sayN, voiceOn]);
  useEffect(() => () => { if (!lessonsTour.on) voiceHush(); }, []);
  const bump = () => setSayN(x => x + 1);
  // new exercise: empty boxes
  useEffect(() => { setAnswer([]); setCarries([]); setVals({}); setTyped(''); setStep(0); setMisses(0); setExMiss(0); setNote(null); bump(); }, [ex, round]);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => bottomRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 350);
    return () => window.clearTimeout(id);
  }, [step, ex, exDone, allDone]);
  const put = (a: Ask, v: number) => {
    setTyped('');
    if (a.kind === 'num' || (a.kind === 'choice' && a.id)) { const id = a.id as string; setVals(x => ({ ...x, [id]: v })); return; }
    if (a.kind === 'digit') setAnswer(x => { const y = [...x]; y[a.k] = v; return y; });
    else if (a.kind === 'carry') { if (a.k < p.cols) setCarries(x => { const y = [...x]; y[a.k] = v; return y; }); else setAnswer(x => { const y = [...x]; y[a.k] = v; return y; }); }
  };
  const give = useCallback((v: number) => {
    if (!ask || lock) return;
    // (a whole number: digit by digit into its box, checked once it has all its digits)
    if (ask.kind === 'num') {
      const t = typed + String(v), len = String(ask.expect).length;
      if (t.length < len) { setTyped(t); return; }
      v = Number(t);
    }
    if (v === ask.expect) {
      put(ask, v);
      setFlash(null); setMisses(0); setNote(null);
      setStep(s => s + 1);
      if (step + 1 >= p.asks.length) { setScore(s => ({ done: s.done + 1, clean: s.clean + (exMiss === 0 ? 1 : 0) })); }
      bump();
      return;
    }
    // wrong: why, and try again; the second miss writes it in
    setFlash('bad'); setExMiss(m => m + 1);
    if (ask.kind === 'num') { setTyped(String(v)); if (misses < 1) window.setTimeout(() => setTyped(''), 450); }
    if (misses >= 1) {
      setLock(true);
      setNote({ text: <><b style={{ color: BAD }}>Not quite.</b> {ask.why} I&apos;ll write it for you.</>, tone: 'bad' });
      bump();
      window.setTimeout(() => { put(ask, ask.expect); setMisses(0); setNote(null); setLock(false); setStep(s => s + 1); if (step + 1 >= p.asks.length) setScore(s => ({ done: s.done + 1, clean: s.clean })); bump(); }, 3200);
    } else {
      setMisses(1);
      setNote({ text: <><b style={{ color: BAD }}>Not quite!</b> {ask.why} Try again.</>, tone: 'bad' });
      bump();
    }
    window.setTimeout(() => setFlash(null), 450);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, lock, misses, step, p, exMiss, typed]);
  // the keyboard too: 0–9
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (/^[0-9]$/.test(e.key) && ask?.kind !== 'choice') { e.preventDefault(); give(Number(e.key)); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [give, ask]);
  useEffect(() => { if (allDone) onFinish(score); }, [allDone]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = ask && ask.kind !== 'choice' && ask.kind !== 'num' ? { row: ask.kind === 'carry' ? 'carry' as const : 'ans' as const, k: ask.k } : null;
  const tone = shown.tone === 'bad' ? 'border-[#c80453]/70 bg-linear-[160deg,#3a1c28_0%,#24141b_100%]' : shown.tone === 'good' ? 'border-[#00994c]/70 bg-linear-[160deg,#173a26_0%,#11241a_100%]' : 'border-cyan-400/50 bg-linear-[160deg,#1c3440_0%,#14232c_100%]';
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[0.95rem] sm:text-[1.1rem] font-black uppercase tracking-[0.12em] text-violet-300">Try it yourself</span>
        <span className="flex items-center gap-1.5" aria-label={`Exercise ${Math.min(ex + 1, qs.length)} of ${qs.length}`}>
          {qs.map((_, k) => <span key={k} className={`block rounded-full transition-all duration-300 ${k === ex ? 'w-4 h-2 bg-violet-400' : k < ex ? 'w-2 h-2 bg-[#4ade80]' : 'w-2 h-2 bg-zinc-600'}`} />)}
        </span>
      </div>
      {/* (it. 337) on a phone held sideways the column stands beside the balloon and the keys, so it stays in view */}
      <div className="flex flex-col gap-3 sm:gap-4 land:flex-row land:items-start land:gap-5">
      {!allDone && (
        <div className="flex flex-col items-start gap-2 land:shrink-0">
          {q.sx && <div data-try-signed className="text-[1.35rem] sm:text-[1.6rem] font-black leading-none text-white">{q.sx} = {exDone ? <span className="animate-pop-in" style={{ color: q.sr?.startsWith('−') ? MINUS : GOOD }}>{q.sr}</span> : <span className="text-zinc-500">?</span>}</div>}
          <div className="max-w-full overflow-x-auto desk:[zoom:1.2]">
            {q.op === 'div' || q.op === 'frac' || isMul2Try(q) ? (() => {
              const st = { vals, cur: ask && (ask.kind === 'num' || ask.kind === 'choice') ? ask.id ?? null : null, typed, flash: flash === 'bad' };
              return q.op === 'div' ? <DivBoard key={`${round}-${ex}`} q={q} st={st} /> : q.op === 'mul' ? <Mul2Board key={`${round}-${ex}`} q={q} st={st} /> : <FracBoard key={`${round}-${ex}`} q={q} st={st} />;
            })() : <Board key={`${round}-${ex}`} q={q} cols={p.cols} cells={p.cells} boxes={p.boxes} answer={answer} carries={carries} at={at} flash={flash} />}
          </div>
        </div>
      )}
      <div ref={bottomRef} className="flex flex-col gap-3 land:min-w-0">
        <div ref={morph} data-try-balloon className={`relative w-fit max-w-full sm:max-w-[36rem] rounded-xl border ${tone} px-[0.68rem] sm:pr-[6.4rem] py-[0.55rem] max-sm:pb-[2.4rem] text-[1rem] sm:text-[1.15rem] leading-snug text-zinc-100 shadow-[0_8px_20px_rgba(0,0,0,0.5)] [&_b:not([style])]:text-[#00ccff]`} role="status" aria-live="polite">
          <VoiceControls words on={voiceOn} up onPicked={() => { voiceResume(); voiceSay(plain, key); }} className="absolute max-sm:bottom-1 max-sm:right-1.5 sm:top-1.5 sm:right-1.5 z-10" />
          <span key={`${sayN}${only ? "o" : silent ? "s" : "t"}`} className={`animate-text-in block [text-wrap:pretty] ${silent ? 'leading-[1.9]' : ''}`}>{silent ? <SilentNote paused={false} onSpeaker={() => setVoiceOn(true)} onWords={() => setVoiceOnly(false)} /> : only ? <span className="flex items-center gap-2.5">{shown.tone !== 'ask' && <b className="text-[1.4rem] leading-none" style={{ color: shown.tone === 'bad' ? BAD : GOOD }} aria-hidden="true">{shown.tone === 'bad' ? '✗' : '✓'}</b>}<VoiceOnly k={key} say={() => { voiceHush(); voiceResume(); voiceSay(plain, key); }} /></span> : fracNodes(voiceOn ? markSaid(shown.text, plain, saidMarker(plain, pg, key, voiceOn)) : shown.text)}</span>
        </div>
        {ask?.kind === 'choice' ? (
          <div data-try-choices data-expect={ask.expect} className="flex flex-wrap gap-(--k-gap)">
            {ask.options.map((o, n) => <button key={o} type="button" disabled={lock} className={SHOW_ME} onClick={() => give(n)}>{o}</button>)}
          </div>
        ) : ask ? (
          <div data-try-keypad data-expect={ask.expect} className="grid grid-cols-5 gap-(--k-gap) w-fit">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => (
              <button key={d} type="button" disabled={lock} onClick={() => give(d)}
                className="w-[2.9rem] h-[2.6rem] rounded-lg border border-zinc-600 bg-linear-[180deg,#2b2f3a_0%,#1b1e26_100%] text-[1.35rem] font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_rgba(0,0,0,0.5)] cursor-pointer transition-[transform,filter] duration-100 hover:brightness-125 active:translate-y-0.5 disabled:opacity-50 disabled:cursor-default">{d}</button>
            ))}
          </div>
        ) : exDone ? (
          <button type="button" data-try-next className={`${NEXT} w-fit animate-pop-in`} onClick={() => setEx(x => x + 1)}><KeyWords n="flag" t={ex + 1 < qs.length ? 'Next exercise »' : 'Finish'} /></button>
        ) : (
          <div className="flex flex-wrap gap-(--k-gap)">
            <button type="button" data-try-more className={START_TEST} onClick={() => { setScore({ done: 0, clean: 0 }); setEx(0); setRound(r => r + 1); }}><KeyWords n="dice" t="Try more" /></button>
            <button type="button" data-try-on className={NEXT} onClick={next.go}><KeyWords n="list" t={next.label} /></button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
