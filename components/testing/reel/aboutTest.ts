// (it. 1164, Julian: "a parent or a tutor wants to see what the test is about, how to take it, what the timer does, if it runs out, how to export") the back of a
// level's card (« More »): written for the grown-up beside the child, on every grade. Only what the app really does: change the test → change it here
import type { DrumLevel } from './drum';
import type { Op } from '../model/additionModel';

/** a part of the back: its sign, its name, its lines (the word in front, then what it means); `tint`: the first word in a colour; `on`: the line lit */
export type Line = { t: string; d: string; tint?: string; on?: boolean };
export type Fact = { icon: string; name: string; lines: readonly Line[]; wide?: boolean };
export type Past = { at: number; score: number; total: number; time: string };
type Test = {
  shields: readonly DrumLevel[]; level: number;
  /** how the answers are given */
  answer: readonly Line[];
  /** the timer's first minutes in words; none: the test has no timer */
  timer?: string;
  /** « Again »: the same questions, or new ones */
  same: boolean; past: readonly Past[];
};
// (a sum stays whole on its line: 3.7 + 2.5)
const l = (t: string, d: string): Line => ({ t, d: d.replace(/(\d) ([+−÷=r]) (?=\d)/g, '$1\u00a0$2\u00a0') });

export const aboutTest = ({ shields, level, answer, timer, same, past }: Test): Fact[] => [
  { icon: 'steps', name: `The ${['', '', '', '', 'four', 'five'][shields.length] ?? ''} levels`, wide: true, lines: shields.map((s, i) => ({ t: s.label, d: s.say, tint: s.color, on: i === level })) },
  { icon: 'pencil', name: 'How to answer', lines: answer },
  { icon: 'clock', name: 'The time', lines: timer ? [
    l('No time', 'The clock only counts. The test never stops by itself.'),
    l('Timer', `It starts with ${timer}. Change it with − and +.`),
    l('Near the end', 'A note comes at 2 minutes and at 1 minute left. The clock waits while it is up.'),
    l('Time’s up', 'The test ends by itself. Questions with no answer count as not right.'),
  ] : [l('No limit', 'The clock only counts how long it takes. The test never stops by itself.')] },
  { icon: 'back', name: 'Stopping, or leaving', lines: [
    l('Stop test', 'Ends it now. The answers given are kept, and the results come up.'),
    l('Going away', 'Learning, Lessons, the Roadmap and Log out ask first. Then the test is dropped.'),
    l('Page closed', 'The test waits. Next time you are asked if you want to continue it.'),
  ] },
  { icon: 'graph', name: 'The results, and the PDF', lines: [
    l('On the screen', 'The score, then every question: the answer given and the right one.'),
    l('Export PDF', 'A file to keep, print or send: the score, the time, all the questions or only the missed ones, and why.'),
    l('Again', same ? 'The same questions, one more time.' : 'A new test of the same level.'),
  ] },
  { icon: 'list', name: `Last tests, ${shields[level].label}`, wide: true, lines: past.length ? past.slice(0, 3).map(p => l(`${p.score} / ${p.total}`, `${p.time} · ${new Date(p.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`))
    : [l('None yet', 'The last three of this level will stand here.')] },
  { icon: 'share', name: 'Helping a student', wide: true, lines: [
    l('Before', `Watch Show me how together, or open Lessons.${timer ? ' Take the first test with No time.' : ''}`),
    l('After', 'Look at the missed questions together. The kind that is missed twice is the one to practice.'),
    l('Next level', 'Nearly all right, two tests in a row? Go one level up.'),
    l('Keep them', 'The results stay only in this browser, on this device. Save the PDF if you need them later.'),
  ] },
];

// ——— how the answers are given ———
const LATER = l('Changing it', 'Any question can be opened again until Finish test. Only then you see what was right.');
const WRITE: Record<Op, string> = {
  add: 'One digit in each box, from the right. The small boxes above are for what you carry, and they count too.',
  sub: 'One digit in each box, from the right. The small boxes above are for what you borrow, and they count too.',
  mul: 'One digit in each box, from the right. What you carry, or the two rows, count too.',
  div: 'You type the answer, and what is left over if there is a remainder.',
  frac: 'You type the top and the bottom of the fraction. Any equal fraction is right: 10/12 for 5/6.',
};
/** the five operations: written or picked, and the numbers the card lets you choose */
export const answerOf = (op: Op, choices: boolean): Line[] => [l('Write it', WRITE[op]), l('Multiple choices', 'Four answers, and one is right.'),
  ...(!choices ? [] : op === 'div' ? [l('Result', 'Remainder: 59 ÷ 7 = 8 r 3. Decimals: 59 ÷ 7 = 8.428.')] : op === 'frac' ? [l('Numbers', 'Positive: only fractions above zero. + / −: each one with its own sign.')] : [l('Numbers', `Whole: 47 ${op === 'sub' ? '−' : '+'} 38. Decimal: 3.7 ${op === 'sub' ? '−' : '+'} 2.5.`)]), LATER];
/** every other subject: each question has its own way; `late`: the card lets you choose when the answers are told */
export const answerBy = (hint: string, late: boolean): Line[] => [l('Each question', hint), ...(late
  ? [l('After each', 'Right or not, and why, as soon as a question is answered.'), l('At the end', 'As in an exam: nothing is told until the test is over.')]
  : [l('Right away', 'It says right or not, and why, after each question.')]), l('One way', 'A question that is done can’t be opened again.')];
