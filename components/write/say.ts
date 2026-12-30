// (it. 1172, Julian: "he cannot read yet: only the voice, no writing") everything Write it says is here. It speaks always (its window has no words to read, the
// phone's own volume turns it down), quiet only while How to use speaks
import { useEffect, useRef, useState } from 'react';
import { sayParts, voiceAllowed, voiceHush, voiceResume, voiceSay, whenSaying } from '../explorer/voice';
import type { Way } from './neat';
import type { WriteOp } from './ctl';
import type { Halt, Told, Ui } from './pad';

const WORDS: Record<string, string> = { '+': 'plus', '−': 'minus', '×': 'times', '=': 'equals' };
export const spoken = (s: string): string => WORDS[s] ?? s;
export const hello = (op: WriteOp): string => (op === '×' ? 'Write with your finger: a number, times, one more number, and then equals.' : op === '−' ? 'Write with your finger: a number, minus, a smaller number, and then equals.' : 'Write a sum with your finger, and then equals.');
export const SHOWS = 'Press the question mark, and let’s see how.', AGAIN = 'Write it again, nice and big. Then press OK.', WHICH = 'Which one is it?', PRESS = 'Press the one that you meant.', OTHER = 'Or take the pencil, and write it again.';
/** what is missing, said when the child waits, or presses the star too early */
export const missing = (u: Ui, op: WriteOp): string => {
  const sign = WORDS[op];
  return u.state === 'empty' ? hello(op) : u.state === 'one' ? `Now write ${sign}, and one more number.` : u.state === 'more' ? 'And one more number.' : u.state === 'op' ? `Write ${op === '+' ? 'plus or minus' : sign}, between the numbers.` : u.state === 'odd' ? 'I cannot read this yet. Press the sign that is wrong, up here.' : u.column ? 'Now draw a line under the numbers.' : 'Now write equals.';
};
/** (Multiplication: the answer is worked out on the big board) */
export const READY_TIMES = 'Press the star, and let’s multiply, step by step. Or write the answer yourself.';
export const READY = { tell: 'Press the star, and I say how much it is. Or write it yourself.', check: 'Press the star, and I see if it is right.' };
/** "Did you mean 7, 4, or 1?" and which of its words each sign is */
export const question = (near: string[]): { t: string; at: number[] } => {
  const n = near.length;
  return { t: `Did you mean ${near.map((s, i) => `${i && i === n - 1 ? 'or ' : ''}${spoken(s)}`).join(', ')}?`, at: near.map((_, i) => 3 + i + (i && i === n - 1 ? 1 : 0)) };
};

/** what happens at a word (counted from 0) */
export type Cue = [word: number, does: () => void];
type Line = { t: string; cues: Cue[] };
/** (it. 1175, Julian) said while the child's signs are put right */
const BETTER = { one: 'Let’s draw this better.', many: 'Let’s draw these better.' }, OTHERWISE = { one: 'Let’s draw this in a different way.', many: 'Let’s draw these in a different way.' };
type On = { neaten: (way: Way) => void; glow: (n: number | null) => void; judge: (ok: boolean) => void; reveal: () => void; move: () => void; count: (n: number) => void; balls: () => void };
const upTo = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
/** a sum, said: each number and sign lights up at its word, the answer is written as it is said; a wrong answer: counted together first */
export const story = (o: Told, on: On): Line[] => {
  const n = o.says.length, words = o.says.join(' '), lights: Cue[] = [...upTo(0, n).map((i): Cue => [i, () => on.glow(i)])], out: Line[] = [];
  if (o.seen.other) out.push({ t: OTHERWISE[o.seen.other > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('other')]] });
  if (o.seen.better) out.push({ t: BETTER[o.seen.better > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('better')]] });
  const total: Line = { t: `${words} equals ${o.total}.`, cues: [...lights, [n + 1, () => { on.glow(null); on.reveal(); }]] };
  const { small } = o;
  // the balls, counted: all of them up to ten; more: on from the first number
  const counted = (): Line[] => {
    if (!small) return []; const { a, b, plus } = small;
    if (plus && a + b <= 10) return [{ t: `Let us count: ${upTo(1, a + b).join(', ')}.`, cues: [[0, on.balls], [2, on.move], ...upTo(1, a + b).map((k): Cue => [2 + k, () => on.count(k)])] }];
    if (plus) return [{ t: `We have ${a}, and ${b} more: ${upTo(a + 1, a + b).join(', ')}.`, cues: [[0, on.balls], [2, () => on.count(a)], [4, on.move], ...upTo(1, b).map((k): Cue => [5 + k, () => on.count(a + k)])] }];
    return [{ t: `We have ${a}.`, cues: [[0, on.balls]] }, { t: `Take away ${b}.`, cues: [[1, on.move]] }, a === b ? { t: 'Nothing is left.', cues: [] } : { t: `Left: ${upTo(1, a - b).join(', ')}.`, cues: upTo(1, a - b).map((k): Cue => [k, () => on.count(k)]) }];
  };
  if (o.given === null) return [...out, total, ...counted()];
  const asked: Line = { t: `${words} equals ${o.given}${o.right ? '.' : '?'}`, cues: [...lights, [n + 1, () => on.glow(n + 1)]] };
  if (o.right) return [...out, asked, { t: 'It is right. Well done!', cues: [[0, () => { on.judge(true); on.reveal(); }]] }, ...counted()]; // (and why: counted too)
  return [...out, asked, { t: 'Not yet.', cues: [[0, () => on.judge(false)]] }, ...counted(), total, ...(small ? [] : [{ t: 'Press the blue key, and let’s see why.', cues: [] }])];
};

/** (it. 1184) a multiplication, said: a right answer is praised; else the numbers go to the big board and are multiplied there (`WriteBoard.tsx` sends them once this is said) */
export const product = (o: Told, on: Pick<On, 'neaten' | 'glow' | 'judge' | 'reveal'>): Line[] => {
  const n = o.says.length, words = o.says.join(' '), lights: Cue[] = upTo(0, n - 1).map((i): Cue => [i, () => on.glow(i)]), out: Line[] = [];
  if (o.seen.other) out.push({ t: OTHERWISE[o.seen.other > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('other')]] });
  if (o.seen.better) out.push({ t: BETTER[o.seen.better > 1 ? 'many' : 'one'], cues: [[1, () => on.neaten('better')]] });
  if (o.given === null) return [...out, { t: `${words}. Let’s multiply, step by step.`, cues: [...lights, [n, () => on.glow(null)]] }];
  const asked: Line = { t: `${words} equals ${o.given}${o.right ? '.' : '?'}`, cues: [...lights, [n, () => on.glow(n)], [n + 1, () => on.glow(n + 1)]] };
  if (o.right) return [...out, asked, { t: 'It is right. Well done!', cues: [[0, () => { on.judge(true); on.reveal(); }]] }];
  return [...out, asked, { t: 'Not yet. Let’s multiply together, step by step.', cues: [[0, () => on.judge(false)]] }];
};
const AGAIN_FROM = 'Press the rubber, and let’s write it again.';
/** (it. 1183, Julian: "warn that the first number must be bigger than the next: grade 1 knows no negative numbers") more is taken away than there is.
 *  (it. 1184) Multiplication: "at most 4 digits for each number", and only two numbers */
export const halted = (h: Halt, on: { glow: (n: number | null) => void; rubber: () => void }): Line[] => {
  const last: Line = { t: AGAIN_FROM, cues: [[0, () => on.glow(null)], [2, on.rubber]] }, { at } = h;
  if (h.why !== 'less') return [...(h.why === 'long' ? [{ t: 'This number is too long.', cues: [[1, () => on.glow(at)] as Cue] }, { t: 'Let’s use numbers with up to 4 digits.', cues: [] }]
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
