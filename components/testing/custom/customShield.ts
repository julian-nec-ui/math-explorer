// (it. 1241) Custom's card on the levels' drum: its face, and its back (« More »), written for the grown-up who makes the test. Only what the workshop really does
import type { Fact, Past } from '../reel/aboutTest';
import type { DrumLevel } from '../reel/drumKinds';
import { CUSTOM } from '../model/additionModel';
import type { COp } from './customRules';

// (what the card says in each operation's own numbers)
const SAY: Record<COp, { eg: string; ask: string; drag: string; over: string; miss: string }> = {
  add: { eg: '7 + 5', ask: '7 + 5 = ?', drag: 'Put the digits in the two boxes. The answer is worked out for you.', over: 'over 10', miss: 'Drag it to the number the student has to find: 7 + ? = 12.' },
  sub: { eg: '7 − 5', ask: '7 − 5 = ?', drag: 'Put the digits in the two boxes, the bigger number first. The answer is worked out for you.', over: 'past 10', miss: 'Drag it to the number the student has to find: 12 − ? = 5.' },
  place: { eg: '47', ask: '4 tens 7 ones = ?', drag: 'Put the tens in one box, the ones in the other. The number is worked out for you.', over: 'which is bigger', miss: 'Drag it to what the student has to find: the number, its tens or its ones.' },
};
export const customShield = (op: COp): DrumLevel => ({
  label: CUSTOM.label, color: CUSTOM.color, icon: 'sliders', tag: 'Made by you', rest: 'any length',
  say: 'A parent or a tutor makes it: for this student, for today.',
  k: [['drag', 'Your questions', 'drag the numbers, or write', SAY[op].ask], ['clock', 'Your time', 'none, for all, or for each', '20 seconds each'], ['star', 'Your points', 'a harder one counts more', '1, 2 or 3 points']],
});
const l = (t: string, d: string) => ({ t, d });
export const aboutCustom = (op: COp, levels: readonly DrumLevel[], level: number, past: readonly Past[]): Fact[] => [
  { icon: 'steps', name: 'The five levels', wide: true, lines: levels.map((s, i) => ({ t: s.label, d: s.say, tint: s.color, on: i === level })) },
  { icon: 'drag', name: 'The questions', lines: [
    l('Drag, or tap', SAY[op].drag),
    l('By hand', `Write ${SAY[op].eg} with a finger or the mouse. It turns into print.`),
    l('Made for you', `Choose a kind, like ${SAY[op].over}, and how many. You can change each one.`),
    l('The ?', SAY[op].miss),
  ] },
  { icon: 'star', name: 'The points', lines: [
    l('1, 2 or 3', 'A harder question starts with more points. Tap the stars to change them.'),
    l('The result', 'Says how many are right, and how many points that makes.'),
  ] },
  { icon: 'clock', name: 'The time', lines: [
    l('No time', 'The clock only counts.'), l('Whole test', 'From half a minute to an hour. When it is over, the test ends.'),
    l('Each question', 'From 5 seconds to 3 minutes. Then the next one comes by itself, with no way back. Good for quick practice.'),
  ] },
  { icon: 'list', name: 'My tests', lines: [
    l('Kept', 'A test is kept when you start it, or when you press Save. Start it again, change it or delete it.'),
    l('Where', 'Only in this browser, on this device.'),
  ] },
  { icon: 'graph', name: 'Last tests, Custom', wide: true, lines: past.length ? past.slice(0, 3).map(p => l(`${p.score} / ${p.total}`, `${p.time} · ${new Date(p.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`)) : [l('None yet', 'The last three will stand here.')] },
  { icon: 'share', name: 'Helping a student', wide: true, lines: [
    l('Few, but right', 'Ten good questions are better than thirty. Begin with two easy ones.'),
    l('Time', 'The first time with No time. Add a little pressure only when it goes well.'),
    l('What was missed', 'Open the results together, then make a small test only of those.'),
  ] },
];
