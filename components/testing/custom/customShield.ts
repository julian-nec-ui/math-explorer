// (it. 1241) Custom's card on the levels' drum: its face, and its back (« More »), written for the grown-up who makes the test. Only what the workshop really does
import type { Fact, Past } from '../reel/aboutTest';
import type { DrumLevel } from '../reel/drumKinds';
import { CUSTOM } from '../model/additionModel';
import type { COp } from './customRules';

// (what the card says in each subject's own numbers; `hand`: what is written on its paper, if it has one)
type Words = { ask: string; make: string; drag: string; hand?: string; over: string; miss: string };
const SAY: Record<string, Words> = {
  add: { ask: '7 + 5 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes. The answer is worked out for you.', hand: '7 + 5', over: 'over 10', miss: 'Drag it to the number the student has to find: 7 + ? = 12.' },
  add2: { ask: '48 + 37 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes. The answer is worked out for you.', hand: '48 + 37', over: 'past 100', miss: 'Drag it to the number the student has to find: 48 + ? = 85.' },
  sub: { ask: '7 − 5 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes, the bigger number first. The answer is worked out for you.', hand: '7 − 5', over: 'past 10', miss: 'Drag it to the number the student has to find: 12 − ? = 5.' },
  sub2: { ask: '72 − 38 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes, the bigger number first. The answer is worked out for you.', hand: '72 − 38', over: 'with borrowing', miss: 'Drag it to the number the student has to find: 72 − ? = 34.' },
  mul: { ask: '7 × 8 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes. The answer is worked out for you.', hand: '7 × 8', over: 'times 6 to 9', miss: 'Drag it to the number the student has to find: 6 × ? = 42.' },
  div: { ask: '56 ÷ 7 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes, the bigger number first. The answer is worked out for you, with what is left over.', hand: '56 ÷ 7', over: 'some left over', miss: 'Drag it to the number the student has to find: 42 ÷ ? = 6.' },
  frac: { ask: '1/5 + 2/5 = ?', make: 'two tops, one bottom', drag: 'Put a digit in each top, and one in the bottom: it is the same for both. The answer is worked out for you.', over: 'makes a whole', miss: 'Drag it to what the student has to find: the answer, or one of the tops.' },
  mul4: { ask: '47 × 36 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes. The answer is worked out for you.', hand: '47 × 6', over: 'two by two', miss: 'Drag it to the number the student has to find: 7 × ? = 84.' },
  div4: { ask: '157 ÷ 6 = ?', make: 'drag the numbers, or write', drag: 'Put the digits in the two boxes, the bigger number first. The answer is worked out for you, with what is left over.', hand: '157 ÷ 6', over: 'a 0 in the answer', miss: 'Drag it to the number the student has to find: 96 ÷ ? = 8.' },
  equal: { ask: '2/3 = ?/12', make: 'equal, or which is bigger', drag: 'On Equal, type three numbers: the fourth is worked out for you. On Compare, type two fractions, and the student finds the sign.', over: 'the simplest form', miss: 'On Equal, drag it to the top or to the bottom of the second fraction.' },
  tenths: { ask: '0.47 = ?', make: 'its digits, or two decimals', drag: 'On Read it, one digit for the tenths and one for the hundredths. On Use it, two decimals: the student finds the sign.', over: 'longer, not bigger', miss: 'On Read it, drag it to what the student has to find: the decimal, its tenths or its hundredths.' },
  // (it. 1254) the 5th grade: decimals, and fractions whose bottoms differ
  add5: { ask: '2.5 + 1.25 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you.', hand: '2.5 + 1.4', over: 'different lengths', miss: 'Drag it to the number the student has to find: 2.5 + ? = 4.' },
  sub5: { ask: '5 − 1.35 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you. The bigger number goes first.', hand: '5.8 − 2.3', over: 'from a whole number', miss: 'Drag it to the number the student has to find: 6 − ? = 2.5.' },
  mul5: { ask: '2.5 × 1.4 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you.', hand: '2.5 × 4', over: 'two decimals', miss: 'Drag it to the number the student has to find: 0.4 × ? = 2.4.' },
  div5: { ask: '4.8 ÷ 0.6 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you, and we are told when a division never ends.', hand: '7.5 ÷ 3', over: 'by tenths', miss: 'Drag it to the number the student has to find: 7.2 ÷ ? = 2.4.' },
  frac5: { ask: '1/2 + 1/3 = ?', make: 'add, take away, multiply', drag: 'Each fraction has its own top and bottom. A bottom of 1 makes a whole number. The answer is worked out for you, in its simplest form.', over: 'different bottoms', miss: 'Drag it to what the student has to find: the answer, or one of the tops.' },
  // (it. 1255) the 6th grade
  add6: { ask: '12.75 + 8.125 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you.', hand: '2.5 + 1.4', over: 'different lengths', miss: 'Drag it to the number the student has to find: 2.5 + ? = 4.' },
  sub6: { ask: '25 − 3.125 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you. The bigger number goes first.', hand: '5.8 − 2.3', over: 'from a whole number', miss: 'Drag it to the number the student has to find: 6 − ? = 2.5.' },
  mul6: { ask: '12.5 × 2.4 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you.', hand: '2.5 × 4', over: 'two decimals', miss: 'Drag it to the number the student has to find: 0.4 × ? = 2.4.' },
  div6: { ask: '86.4 ÷ 12 = ?', make: 'drag the numbers, or write', drag: 'Type the numbers as they are written, with their point: the keypad has one. The answer is worked out for you, and we are told when a division never ends.', hand: '7.5 ÷ 3', over: 'by tenths', miss: 'Drag it to the number the student has to find: 7.2 ÷ ? = 2.4.' },
  frac6: { ask: '3/4 ÷ 1/2 = ?', make: 'all four operations', drag: 'Each fraction has its own top and bottom. A bottom of 1 makes a whole number. The answer is worked out for you, in its simplest form.', over: 'different bottoms', miss: 'Drag it to what the student has to find: the answer, or one of the tops.' },
  powers: { ask: '2⁵ = ?', make: 'a power, or a sum', drag: 'On A power, type the base and the exponent. On In a sum, two numbers that are squared. The answer is worked out for you.', over: 'what comes first', miss: 'Drag it to what the student has to find: the answer, the exponent, or the base of a square.' },
  gcflcm: { ask: 'GCF of 12 and 18 = ?', make: 'two numbers, GCF or LCM', drag: 'Type two numbers. On GCF the greatest common factor is asked, on LCM the least common multiple. Both are worked out for you.', over: 'prime factors', miss: 'Drag it to the answer, or to the second number.' },
  ratios: { ask: '2 : 3 = 6 : ?', make: 'equal ratios, rates', drag: 'On Equal ratios, type two numbers: the simplest form is worked out. On Rates, how many things and how many dollars.', over: 'the better buy', miss: 'Drag it to the simplest form, or to one of the two numbers.' },
  percents: { ask: '30% of 40 = ?', make: 'a part, or a percent', drag: 'On A part, type the percent and the whole. On To a percent, a part out of a whole. The third number is worked out for you.', over: 'what is left', miss: 'Drag it to the part, to the percent or to the whole.' },
  numline: { ask: 'from −3 to 2 = ?', make: 'on the line, or compare', drag: 'Type two numbers, also below zero: the keypad has a minus. On the line the distance is asked, on Compare the greater one.', over: 'in order', miss: 'Here it stays on the answer.' },
  plane: { ask: 'Which point is it?', make: 'points and mirrors', drag: 'Type x and y: the point is drawn for the student. On In the plane its image in the y-axis is asked.', over: 'the last corner', miss: 'Drag it to the point, to its x or to its y.' },
  data: { ask: 'median of 7, 2, 9', make: 'your own numbers', drag: 'Put numbers from 0 to 10 in the box. On one side the median is asked, on the other the mean. Both are worked out for you.', over: 'a box plot', miss: 'Here it stays on the answer.' },
  shapes: { ask: '8 by 5: area = ?', make: 'areas, and around', drag: 'Type how long and how wide. On Area the area is asked, on Around the way around it.', over: 'a trapezoid', miss: 'Drag it to the area, or to one of the sides.' },
  boxes: { ask: '5 · 3 · 4 = ?', make: 'a box from three numbers', drag: 'Type how long, how wide and how high. The volume, or the surface area, is worked out for you.', over: 'without a lid', miss: 'Drag it to the height: how high is the water?' },
  onestep: { ask: '5 + x = 12', make: 'plus, or times x', drag: 'Type the two numbers that we know. x is worked out for you, and the student looks for it.', over: 'tricky stories', miss: 'In an equation it stays on x.' },
  // (it. 1256) the 7th grade
  add7: { ask: '−7 + 4 = ?', make: 'numbers below zero', drag: 'Type two numbers; the keypad has a minus. The answer is worked out for you. On What is missing, one of the two numbers is asked.', over: 'opposites', miss: 'On What is missing, drag it to the first or to the second number.' },
  sub7: { ask: '4 − (−7) = ?', make: 'numbers below zero', drag: 'Type two numbers; the keypad has a minus. The answer is worked out for you. On What is missing, one of the two numbers is asked.', over: 'minus a minus', miss: 'On What is missing, drag it to the first or to the second number.' },
  mul7: { ask: '−6 × (−8) = ?', make: 'numbers below zero', drag: 'Type two numbers; the keypad has a minus. The answer is worked out for you. On What is missing, one of the two numbers is asked.', over: 'two minuses', miss: 'On What is missing, drag it to the first or to the second number.' },
  div7: { ask: '−42 ÷ 7 = ?', make: 'numbers below zero', drag: 'Type two numbers; the keypad has a minus. The answer is worked out for you. On What is missing, one of the two numbers is asked.', over: 'two minuses', miss: 'On What is missing, drag it to the first or to the second number.' },
  frac7: { ask: '−1/2 + 1/3 = ?', make: 'all four, with a minus', drag: 'Each fraction has its own top and bottom. The minus stands before the top. A bottom of 1 makes a whole number. The answer is worked out for you.', over: 'two signs', miss: 'Drag it to a top, if no fraction is below zero.' },
  twostep: { ask: '3x + 4 = 19', make: 'two steps, parentheses', drag: 'Type the three numbers that we know. x is worked out for you, and the student looks for it.', over: 'stories', miss: 'In an equation it stays on x.' },
  twoineq: { ask: '−2x + 7 ≤ 1', make: 'greater than, or at most', drag: 'Type the three numbers; the first one can be below zero. The answer is worked out for you.', over: 'the sign turns', miss: 'Here it stays on x.' },
  simplify: { ask: '3(2x + 5) = ?', make: 'open it, or factor it', drag: 'On Open it, three numbers: 3, 2 and 5. On Factor it, two. The answer is worked out for you.', over: 'like terms', miss: 'Here it stays on the answer.' },
  angles: { ask: '35° + ? = 90°', make: 'one angle, or two', drag: 'On The other part, one angle and 90 or 180. On The third one, two angles. The last one is worked out for you.', over: 'across from it', miss: 'Here it stays on the last angle.' },
  circles: { ask: '10 across: around?', make: 'around it, inside it', drag: 'Type one number: how far it is across, or the radius. The answer is worked out for you, with 3.14 for π.', over: 'half a circle', miss: 'Here it stays on the answer.' },
  prisms: { ask: '6 · 4 ÷ 2 · 5 = ?', make: 'its base and its height', drag: 'Type the base and the height, or a triangle and the height. The volume is worked out for you.', over: 'a house', miss: 'Here it stays on the volume.' },
  pchange: { ask: '$80 − 25% = ?', make: 'less, or more', drag: 'Type the old price and the percent. The new price is worked out for you.', over: 'before the sale', miss: 'Drag it to the new price, to the old one or to the percent.' },
  scaledraw: { ask: '5 in, 1 in = 4 ft', make: 'a drawing, or a map', drag: 'Type how many inches, and what one inch stands for. The real size is worked out for you.', over: 'a fence', miss: 'Drag it to the real size, to the inches or to the scale.' },
  samples: { ask: '12 of 20 = ?%', make: 'a sample, and everyone', drag: 'Type how many say yes and how many are asked. On For everyone, also how many there are in all.', over: 'a fair sample', miss: 'Here it stays on the answer.' },
  proportions: { ask: 'y = 4 · 7', make: 'y = k · x, or for one', drag: 'Type k and x: y is worked out for you. On For one, how many miles and how many hours.', over: 'the better buy', miss: 'Drag it to y, to x or to k.' },
  probability: { ask: '3 and 5 balls: P = ?', make: 'a jar, or how often', drag: 'On A jar, the balls of two colors. On How often, a coin or a die, and how many tries.', over: 'two coins', miss: 'Here it stays on the answer.' },
  lines: { ask: 'y = 3x + 2', make: 'a line, or find y', drag: 'Type the slope and where the line starts: it is drawn for the student. On Find y, also an x.', over: 'two points', miss: 'Drag it to the slope, or to the start.' },
  place: { ask: '4 tens 7 ones = ?', make: 'drag the numbers, or write', drag: 'Put the tens in one box, the ones in the other. The number is worked out for you.', hand: '47', over: 'which is bigger', miss: 'Drag it to what the student has to find: the number, its tens or its ones.' },
  money: { ask: '2 dimes = ?', make: 'coins and clocks', drag: 'Put coins in the box: the money is counted for you. On Clocks, the hour and the minutes: the clock is set for you.', over: 'change from $1', miss: 'On Clocks, drag it to what the student has to find: the whole time, the hour or the minutes.' },
};
const of = (op: COp, grade: number | null): Words => SAY[`${op}${grade ?? ''}`] ?? SAY[op];
export const customShield = (op: COp, grade: number | null): DrumLevel => ({
  label: CUSTOM.label, color: CUSTOM.color, icon: 'sliders', tag: 'Made by you', rest: 'any length',
  say: 'A parent or a tutor makes it: for this student, for today.',
  k: [['drag', 'Your questions', of(op, grade).make, of(op, grade).ask], ['clock', 'Your time', 'none, for all, or for each', '20 seconds each'], ['star', 'Your points', 'a harder one counts more', '1, 2 or 3 points']],
});
const l = (t: string, d: string) => ({ t, d });
export const aboutCustom = (op: COp, grade: number | null, levels: readonly DrumLevel[], level: number, past: readonly Past[]): Fact[] => [
  { icon: 'steps', name: 'The five levels', wide: true, lines: levels.map((s, i) => ({ t: s.label, d: s.say, tint: s.color, on: i === level })) },
  { icon: 'drag', name: 'The questions', lines: [
    l('Drag, or tap', of(op, grade).drag),
    ...(of(op, grade).hand ? [l('By hand', `Write ${of(op, grade).hand} with a finger or the mouse. It turns into print.`)] : []),
    l('Made for you', `Choose a kind, like ${of(op, grade).over}, and how many. You can change each one.`),
    l('The ?', of(op, grade).miss),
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
