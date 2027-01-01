// (it. 1172, Julian: "he cannot read yet: only the voice, no writing") everything Write it says is here. It speaks always (its window has no words to read, the
// phone's own volume turns it down), quiet only while How to use speaks
import { useEffect, useRef, useState } from 'react';
import { sayParts, voiceAllowed, voiceHush, voiceResume, voiceSay, whenSaying } from '../explorer/voice';
import type { Way } from './neat';
import type { WriteOp } from './ctl';
import type { Halt, Told, Ui } from './pad';
import type { ToldEq } from './padKinds';
import { said } from './eqSolve';

const WORDS: Record<string, string> = { '+': 'plus', '−': 'minus', '×': 'times', '=': 'equals', '(': 'open parenthesis', ')': 'close parenthesis', '/': 'over', '.': 'point', '÷': 'divided by', R: 'the R of a remainder' };
export const spoken = (s: string): string => WORDS[s] ?? s;
export const hello = (op: WriteOp, /** (it. 1216) the subject is Systems */ two = false): string => (op === 'x' && two ? 'Write two equations with your finger, one under the other. For example: x plus y equals 10, and then x minus y equals 4.' : op === 'x' ? 'Write an equation with your finger. For example: 2x plus 3 equals 11.' : op === '÷' ? 'Write with your finger: a number, divided by, one more number, and then equals. Or write a long division.' : op === '×' ? 'Write with your finger: a number, times, one more number, and then equals.' : op === '−' ? 'Write with your finger: a number, minus, a smaller number, and then equals.' : 'Write a sum with your finger, and then equals.');
export const SHOWS = 'Press the question mark, and let’s see how.', AGAIN = 'Write it again, nice and big. Then press OK.', WHICH = 'Which one is it?', PRESS = 'Press the one that you meant.', OTHER = 'Or take the pencil, and write it again.';
/** what is missing, said when the child waits, or presses the star too early */
export const missing = (u: Ui, op: WriteOp, two = false): string => {
  if (op === 'x') return u.state === 'empty' ? hello(op, two) : u.state === 'letter' ? 'And where is x? It is the number that we look for.' : u.state === 'more' ? (u.eq ? 'And what is after the equals?' : 'And one more number.') : u.state === 'close' ? 'And close the parentheses.' : u.state === 'under' ? 'And what is under the line?' : u.state === 'second' ? 'Two letters need two equations. Write one more, on the next line.' : u.state === 'odd' ? 'I cannot read this yet.' : 'Now write equals.';
  const sign = WORDS[op]; if (u.need) return u.need === 'front' ? 'And the number in front: what do we divide by?' : 'And the number inside: what do we divide?';
  return u.state === 'empty' ? hello(op) : u.state === 'one' ? `Now write ${sign}, and one more number.` : u.state === 'more' ? 'And one more number.' : u.state === 'op' ? `Write ${op === '+' ? 'plus or minus' : sign}, between the numbers.` : u.state === 'odd' ? 'I cannot read this yet.' : u.column ? 'Now draw a line under the numbers.' : 'Now write equals.';
};
/** (it. 1206) a finished page, and the hand begins to write */
export const FRESH = 'Let’s write a new one.';
/** (it. 1211) an equation, ready: solved together, or line by line by the child */
export const READY_X = { tell: 'Press the star, and let’s find x together. Or go on yourself, on the next line.', check: 'Press the star, and let’s see if it is right.' };
/** (it. 1216) … with x and y */
export const READY_XY = { tell: 'Press the star, and let’s find x and y together. Or go on yourself, on the next line.', check: READY_X.check };
export const READY = { tell: 'Press the star, and I say how much it is. Or write it yourself.', check: 'Press the star, and I see if it is right.' };
/** "Did you mean 7, 4, or 1?" and which of its words each sign is */
export const question = (near: string[]): { t: string; at: number[] } => {
  // (it. 1212: a sign may be more words than one: an open parenthesis)
  const n = near.length, said = near.map((s, i) => `${i && i === n - 1 ? 'or ' : ''}${/[()]/.test(s) ? 'an ' : ''}${spoken(s).replace('close', 'closing')}`.replace('an closing', 'a closing')); let at = 3;
  return { t: `Did you mean ${said.join(', ')}?`, at: said.map(w => { const l = w.split(' ').length, here = at + l - 1; at += l; return here; }) };
};

/** what happens at a word (counted from 0) */
export type Cue = [word: number, does: () => void];
type Line = { t: string; cues: Cue[]; /** (it. 1206) the explanation is over: the keys are the child's again */ free?: boolean };
/** (it. 1175, Julian) said while the child's signs are put right */
const BETTER = { one: 'Let’s draw this better.', many: 'Let’s draw these better.' }, IN_LINE = 'Let’s bring them all in line.', OTHERWISE = { one: 'Let’s draw this in a different way.', many: 'Let’s draw these in a different way.' };
type On = { neaten: (way: Way) => void; glow: (n: number | number[] | null) => void; /** (it. 1216) whole lines */ light: (rows: number[]) => void; judge: (ok: boolean) => void; mark: (row: number, ok: boolean) => void; step: (n: number) => void; reveal: () => void; move: () => void; count: (n: number) => void; balls: () => void };
const upTo = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
/** (it. 1211) an equation: read aloud, each word lighting its signs; the child's own lines looked at, one by one; then what is done on both sides, and the line it makes,
 *  written as it is said */
const eqTold = (o: Told, e: ToldEq, on: On): Line[] => {
  const out: Line[] = [], two = e.pair, base = two ? 2 : 1, first = e.rows[0], own = e.rows.slice(base), wrong = e.again ? undefined : own.find(r => !r.ok), good = own.filter(r => r.ok), lights = (r: ToldEq['rows'][number]): Cue[] => r.at.map((l, i): Cue => [i, () => on.glow(l)]);
  const inLine = o.laid || o.seen.other > 0; // (a sign that is written anew comes when the others are in their places)
  if (inLine) out.push({ t: IN_LINE, cues: [[1, () => on.neaten('better')]] });
  if (o.seen.other) out.push({ t: OTHERWISE[o.seen.other > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('other')]] });
  const Cap = (t: string): string => t.replace(/,$/, '').replace(/^[^xy]/, c => c.toUpperCase());
  out.push({ t: `${Cap(first.words.join(' '))}.`, cues: [...(inLine ? [] : [[0, () => on.neaten('better')] as Cue]), ...lights(first)] }); if (two) out.push({ t: `${Cap(e.rows[1].words.join(' '))}.`, cues: lights(e.rows[1]) });
  if (e.plain && two) return [...out, { t: 'Here x and y stand alone already: there is nothing more to do.', cues: [[0, () => on.glow(null)]] }];
  if (e.plain) return [...out, { t: 'Here x stands alone already: there is nothing more to do.'.replace(' x ', ` ${e.letter} `), cues: [[0, () => on.glow(null)]] }];
  e.rows.forEach((r, i) => { if (i < base || !r.ok) return; out.push({ t: `${Cap(r.words.join(' '))}. ${i % 2 ? 'Yes.' : 'Right.'}`, cues: [...lights(r), [r.words.length, () => { on.glow(null); on.mark(i, true); }]] }); });
  if (wrong) { const i = e.rows.indexOf(wrong); out.push({ t: `${Cap(wrong.words.join(' '))}?`, cues: lights(wrong) }, { t: 'Not yet.', cues: [[0, () => { on.glow(null); on.mark(i, false); }]] }, { t: 'Let’s do this line together.', cues: [[1, () => on.step(-1)]] }); }
  const is = said(e.is), check: Line[] = two?.x ? [{ t: `So x equals ${said(two.x)}, and y equals ${said(two.y)}.`, cues: [[0, () => on.glow(null)]] }, { t: `Let’s see: both sides of the first equation make ${said(two.first)}, and of the second, ${said(two.second)}.`, cues: [[7, () => on.light([0])], [11 + said(two.first).split(' ').length, () => on.light([1])]] }, ] : e.makes === null ? [] : [{ t: `Let’s see: with ${e.letter} equals ${is}, both sides make ${said(e.makes)}.`, cues: [[3, () => on.glow(e.letters)], [5 + is.split(' ').length, () => on.glow(null)]] }];
  if (e.done) return [...out, ...check, { t: 'It is right. Well done!', cues: [[0, () => { on.glow(null); on.step(-1); }]], free: true }];
  if (good.length && !wrong) out.push({ t: 'Right so far. Let’s go on.', cues: [[0, () => on.glow(null)]] });
  e.steps.forEach((s, i) => { const does = s.say.split(' '), line = said(s.line), at = does.length; out.push({ t: `${s.say} ${Cap(line)}.`, cues: [[1, () => (s.rows ? on.light(s.rows) : on.glow(e.hits[i]?.length ? e.hits[i] : null))], [at, () => { on.glow(null); on.step(i); }]] }); });
  if (two && e.answer === 'none') return [...out, { t: 'That is never true. So no x and y work here: the two lines never meet.', cues: [], free: true }];
  if (two && e.answer === 'all') return [...out, { t: 'That is always true. It is the same line twice: every point of it works.', cues: [], free: true }];
  if (e.answer === 'none') return [...out, { t: 'That is never true. So no number works here.', cues: [], free: true }];
  if (e.answer === 'all') return [...out, { t: 'That is always true. So every number works here.', cues: [], free: true }];
  return [...out, ...check, { t: 'It is right!', cues: [[0, () => on.glow(null)]], free: true }];
};
/** a sum, said: each number and sign lights up at its word, the answer is written as it is said; a wrong answer: counted together first */
export const story = (o: Told, on: On): Line[] => {
  if (o.eq) return eqTold(o, o.eq, on);
  const words = o.says.join(' '), n = words.split(' ').length, /* (« divided by » is two words) */ lights: Cue[] = upTo(0, o.says.length).map((i): Cue => [i ? o.says.slice(0, i).join(' ').split(' ').length : 0, () => on.glow(i)]), out: Line[] = [];
  // (it. 1205) in line first, all of it; a sign that is written anew after that, in its place
  if (o.laid) out.push({ t: IN_LINE, cues: [[1, () => on.neaten('better')]] });
  if (o.seen.other) out.push({ t: OTHERWISE[o.seen.other > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('other')]] });
  if (o.seen.better && !o.laid) out.push({ t: BETTER[o.seen.better > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('better')]] });
  const total: Line = { t: `${words} equals ${o.total}.`, cues: [...lights, [n + 1, () => { on.glow(null); on.reveal(); }]] };
  const { small } = o;
  // the balls, counted: all of them up to ten; more: on from the first number
  const counted = (): Line[] => {
    if (!small) return []; const { a, b, plus } = small;
    if (plus && a + b <= 10) return [{ t: `Let us count: ${upTo(1, a + b).join(', ')}.`, cues: [[0, on.balls], [2, on.move], ...upTo(1, a + b).map((k): Cue => [2 + k, () => on.count(k)])] }];
    if (plus) return [{ t: `We have ${a}, and ${b} more: ${upTo(a + 1, a + b).join(', ')}.`, cues: [[0, on.balls], [2, () => on.count(a)], [4, on.move], ...upTo(1, b).map((k): Cue => [5 + k, () => on.count(a + k)])] }];
    return [{ t: `We have ${a}.`, cues: [[0, on.balls]] }, { t: `Take away ${b}.`, cues: [[1, on.move]] }, a === b ? { t: 'Nothing is left.', cues: [] } : { t: `Left: ${upTo(1, a - b).join(', ')}.`, cues: upTo(1, a - b).map((k): Cue => [k, () => on.count(k)]) }];
  };
  // (it. 1185, Julian: "not straight into the explanation: the result first, and a key, step by step") Multiplication: its digits fly to the big board at that key
  // (it. 1193: Addition and Subtraction too)
  // (it. 1240) a division is looked at with a multiplication
  const { share: sh } = o, looked: Line[] = sh ? [{ t: `${sh.q} times ${sh.b} makes ${sh.made}${sh.left ? `, and ${sh.left} is left over` : ''}.`, cues: [[0, () => on.glow(null)], [2, () => on.glow(2)], [4, () => on.glow(sh.left ? null : 0)], ...(sh.left ? [] : [[5, () => on.glow(null)] as Cue])] }] : [];
  const steps: Line[] = [{ t: 'Press the blue key, and let’s see it step by step.', cues: [], free: true }];
  if (o.given === null) return [...out, total, ...looked, ...counted(), ...steps];
  const asked: Line = { t: `${words} equals ${o.given}${o.right ? '.' : '?'}`, cues: [...lights, [n + 1, () => on.glow(o.says.length + 1)]] };
  if (o.right) return [...out, asked, { t: 'It is right. Well done!', cues: [[0, () => { on.judge(true); on.reveal(); }]] }, ...looked, ...counted()]; // (and why: counted too)
  return [...out, asked, ...(sh?.almost ? [{ t: 'Almost. Something is left over.', cues: [[0, () => on.judge(true)] as Cue] }, { ...total, cues: [...lights, [n + 1, () => on.glow(o.says.length + 1)], [n + 2, () => { on.glow(null); on.reveal(); }]] as Cue[] }] : [{ t: 'Not yet.', cues: [[0, () => on.judge(false)] as Cue] }, ...counted(), total]), ...looked, ...steps];
};

const AGAIN_FROM = 'Press the rubber, and let’s write it again.';
/** (it. 1183, Julian: "warn that the first number must be bigger than the next: grade 1 knows no negative numbers") more is taken away than there is.
 *  (it. 1184) Multiplication: "at most 4 digits for each number", and only two numbers */
export const halted = (h: Halt, on: { glow: (n: number | null) => void; rubber: () => void }): Line[] => {
  const last: Line = { t: AGAIN_FROM, cues: [[0, () => on.glow(null)], [2, on.rubber]] }, { at } = h;
  if (h.why === 'unread') return [{ t: 'I cannot read this.', cues: [] }, { t: 'Can you please write it again?', cues: [] }, { t: 'Press the rubber first.', cues: [[2, on.rubber]] }];
  if (h.why === 'two') return [{ t: 'I see two letters here, x and y.', cues: [[3, () => on.glow(at)]] }, { t: 'With one equation, let’s use just one letter.', cues: [] }, last];
  if (h.why === 'zero') return [{ t: 'We cannot divide by 0.', cues: [[3, () => on.glow(at)]] }, { t: 'There are no groups to share into.', cues: [] }, last];
  if (h.why !== 'less') return [...(h.why === 'long' ? [{ t: 'This number is too long.', cues: [[1, () => on.glow(at)] as Cue] }, { t: h.most === 2 ? 'Let’s divide by a number with up to 2 digits.' : 'Let’s use numbers with up to 4 digits.', cues: [] }]
    : [{ t: 'That is one number too many.', cues: [[1, () => on.glow(at)] as Cue] }, { t: 'Let’s multiply just two numbers.', cues: [] }]), last];
  const { a, b } = h;
  return [
  { t: `${a} minus ${b}?`, cues: [[0, () => on.glow(at - 2)], [1, () => on.glow(at - 1)], [2, () => on.glow(at)]] },
  { t: `We cannot take ${b} away from ${a}: ${a} is smaller.`, cues: [[3, () => on.glow(at)], [6, () => on.glow(at - 2)]] },
  { t: at === 2 ? `The first number must be the bigger one: ${b} minus ${a}.` : 'We can only take away what we have.', cues: at === 2 ? [[1, () => on.glow(0)]] : [] },
  last,
  ];
};

const readMs = (t: string): number => 500 + t.split(/\s+/).length * 330;
export type Teller = { /** the waves leave the speaker */ talking: boolean; /** resolved when it has been said; a voice that never comes holds nothing up. false: something else is being said now */ tell: (text: string, cues?: Cue[]) => Promise<boolean>; stop: () => void };
export function useTeller(silent: boolean): Teller {
  const [talking, setTalking] = useState(false), turn = useRef(0), quiet = useRef(silent), key = useRef(90000), me = useRef<Omit<Teller, 'talking'> | null>(null);
  quiet.current = silent;
  if (!me.current) {
    const word = (loud: boolean, text: string, n: number): Promise<void> => {
      if (!loud) return new Promise(r => setTimeout(r, 120 + n * 330));
      // (the voice says a sentence at a time: its own words are counted)
      let k = n; for (const s of sayParts(text)) { const w = s.split(/\s+/).length; if (k < w) return whenSaying(s, k, 9000 + n * 400); k -= w; }
      return Promise.resolve();
    };
    me.current = {
      tell: async (text, cues = []) => {
        const mine = ++turn.current, loud = !quiet.current && voiceAllowed() && 'speechSynthesis' in window, here = () => mine === turn.current, left = new Set(cues);
        setTalking(loud); if (loud) { voiceHush(); voiceResume(); }
        const said = loud ? Promise.race([voiceSay(text, ++key.current).done, new Promise(r => setTimeout(r, readMs(text) * 2 + 7000))]) : new Promise(r => setTimeout(r, readMs(text)));
        for (const c of cues) void word(loud, text, c[0]).then(() => { if (here() && left.delete(c)) c[1](); });
        await said; if (!here()) return false;
        left.forEach(c => c[1]()); setTalking(false); return true; // (what the voice went past is still done)
      },
      stop: () => { turn.current++; setTalking(false); if (!quiet.current) voiceHush(); },
    };
  }
  const { tell, stop } = me.current;
  useEffect(() => () => stop(), [stop]);
  return { talking, tell, stop };
}
