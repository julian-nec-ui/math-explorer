// (it. 1151) the shields of the operations' own tests (addition, subtraction, multiplication, division, fractions): what a level asks also
// depends on the test's choices — whole numbers or decimals, a remainder or decimals, fractions with their signs. As the groups of
// ../model/additionModel.ts say: change them together
import type { Op } from '../model/additionModel';
import type { ReelShield, ReelThing } from './reelWords';
const s = (say: string, ...k: string[]): ReelShield => ({ say, k: k.map(x => x.split('|') as unknown as ReelThing) });

const ADD = [
  s('One column at a time, from the right to the left.', 'columns|1 to 3 digits|ones under ones|34 + 25', 'plus|No carry|no column gets to 10|34 + 25 = 59', 'carry|With a carry|10 or more: one goes up|47 + 38 = 85'),
  s('Longer numbers, but the steps are the same.', 'columns|4 to 6 digits|one column at a time|4,215 + 3,162', 'plus|No carry|no column gets to 10|4,215 + 3,162 = 7,377', 'carry|With a carry|it can go up many times|2,748 + 1,675 = 4,423'),
  s('Millions now. You still add one column at a time.', 'columns|7 to 9 digits|the commas help you|2,450,318 + 1,327,461', 'plus|No carry|no column gets to 10|2,450,318 + 1,327,461', 'carry|With a carry|don’t lose the one that goes up|3,867,495 + 2,748,926'),
  s('Billions: long, but not harder. You need patience.', 'columns|10 to 12 digits|the longest ones of all|4,120,350,261', 'plus|No carry|no column gets to 10|one column after the other', 'carry|With a carry|check each one that goes up|no column forgotten'),
];
const ADD_F = [
  s('Small numbers with a point: put the points one under the other.', 'decimal|1 decimal|the points in one line|3.4 + 2.5', 'plus|No carry|no column gets to 10|3.4 + 2.5 = 5.9', 'carry|With a carry|it goes over the point too|3.7 + 2.5 = 6.2'),
  s('One number can have more decimals than the other.', 'decimal|1 or 2 decimals|a 0 in the empty place|12.5 + 3.27', 'plus|No carry|no column gets to 10|12.5 + 3.27 = 15.77', 'carry|With a carry|it goes over the point too|18.75 + 4.6 = 23.35'),
  s('More digits, and more of them after the point.', 'decimal|2 or 3 decimals|a 0 in the empty place|2,450.18 + 31.275', 'plus|No carry|no column gets to 10|one column at a time', 'carry|With a carry|it goes over the point too|1,867.45 + 28.926'),
  s('The longest ones, with up to four decimals.', 'decimal|2 to 4 decimals|the points in one line|41,203.5061', 'plus|No carry|no column gets to 10|one column after the other', 'carry|With a carry|check each one that goes up|no column forgotten'),
];
const SUB = [
  s('One column at a time, from the right to the left.', 'columns|1 to 3 digits|ones under ones|59 − 25', 'minus|No borrow|the top digit is big enough|59 − 25 = 34', 'borrow|With a borrow|take 10 from the next column|52 − 38 = 14'),
  s('Longer numbers, but the steps are the same.', 'columns|4 to 6 digits|one column at a time|7,377 − 3,162', 'minus|No borrow|the top digit is big enough|7,377 − 3,162 = 4,215', 'borrow|With a borrow|it can happen many times|4,423 − 1,675 = 2,748'),
  s('Millions now. You still go one column at a time.', 'columns|7 to 9 digits|the commas help you|3,777,779 − 1,327,461', 'minus|No borrow|the top digit is big enough|one column at a time', 'borrow|With a borrow|remember what you took|6,616,421 − 2,748,926'),
  s('Billions: long, but not harder. You need patience.', 'columns|10 to 12 digits|the longest ones of all|4,120,350,261', 'minus|No borrow|the top digit is big enough|one column after the other', 'borrow|With a borrow|check each column you took from|no column forgotten'),
];
const SUB_F = [
  s('Small numbers with a point: put the points one under the other.', 'decimal|1 decimal|the points in one line|5.9 − 2.5', 'minus|No borrow|the top digit is big enough|5.9 − 2.5 = 3.4', 'borrow|With a borrow|over the point too|6.2 − 2.5 = 3.7'),
  s('One number can have more decimals than the other.', 'decimal|1 or 2 decimals|a 0 in the empty place|15.7 − 3.27', 'minus|No borrow|the top digit is big enough|15.77 − 3.2 = 12.57', 'borrow|With a borrow|over the point too|23.35 − 4.6 = 18.75'),
  s('More digits, and more of them after the point.', 'decimal|2 or 3 decimals|a 0 in the empty place|2,450.18 − 31.275', 'minus|No borrow|the top digit is big enough|one column at a time', 'borrow|With a borrow|over the point too|1,896.37 − 28.926'),
  s('The longest ones, with up to four decimals.', 'decimal|2 to 4 decimals|the points in one line|41,203.5061', 'minus|No borrow|the top digit is big enough|one column after the other', 'borrow|With a borrow|check each column you took from|no column forgotten'),
];
const MUL = [
  s('Times one digit, one column at a time.', 'times|1 to 3 digits|times one digit|213 × 3', 'columns|No carry|each answer is one digit|213 × 3 = 639', 'carry|With a carry|multiply, then add it|47 × 6 = 282'),
  s('Longer numbers, still times one digit.', 'times|4 to 6 digits|times one digit|4,213 × 2', 'columns|No carry|each answer is one digit|4,213 × 2 = 8,426', 'carry|With a carry|multiply, then add it|3,476 × 4 = 13,904'),
  s('Two digits times two digits: two rows, and then you add them.', 'rows|Two rows|times the ones, then the tens|23 × 12 = 46 + 230', 'zero|The 0 at the end|the second row counts tens|23 × 10 = 230', 'carry|With a carry|in the rows, or when you add|47 × 36 = 1,692'),
  s('Three digits times two digits.', 'rows|Two rows|times the ones, then the tens|213 × 12 = 426 + 2,130', 'zero|The 0 at the end|the second row counts tens|213 × 10 = 2,130', 'carry|With a carry|in the rows, or when you add|347 × 26 = 9,022'),
];
const DIV = [
  s('The times table, but backwards.', 'back|Table, backwards|7 times what is 56?|56 ÷ 7 = 8', 'even|No remainder|it comes out even|54 ÷ 9 = 6', 'left|With a remainder|what is left over?|59 ÷ 7 = 8 r 3'),
  s('Two digits divided by one digit.', 'div|2 digits by 1|one digit after the other|84 ÷ 4', 'even|No remainder|it comes out even|84 ÷ 4 = 21', 'left|With a remainder|what is left over?|85 ÷ 4 = 21 r 1'),
  s('Three digits divided by one digit.', 'div|3 digits by 1|one digit after the other|738 ÷ 6', 'even|No remainder|it comes out even|738 ÷ 6 = 123', 'left|With a remainder|what is left over?|740 ÷ 6 = 123 r 2'),
  s('Four digits divided by one digit.', 'div|4 digits by 1|one digit after the other|7,384 ÷ 4', 'even|No remainder|it comes out even|7,384 ÷ 4 = 1,846', 'left|With a remainder|what is left over?|7,387 ÷ 4 = 1,846 r 3'),
];
const DIV_D = ['59 ÷ 7 = 8.428', '85 ÷ 4 = 21.25', '740 ÷ 6 = 123.333', '7,387 ÷ 4 = 1,846.75'];
const FRAC = [
  s('The same bottom number: only the tops change.', 'frac|The same bottom|it stays as it is|1/5 and 2/5', 'plus|Add|put the tops together|1/5 + 2/5 = 3/5', 'minus|Take away|one top minus the other|4/7 − 2/7 = 2/7'),
  s('One bottom goes into the other one.', 'frac|The same bottom|change only one of them|1/2 is 2/4', 'plus|Add|then only the tops|1/2 + 1/4 = 3/4', 'minus|Take away|then only the tops|5/6 − 1/3 = 1/2'),
  s('Bottoms with nothing in common, and multiplying too.', 'frac|A new bottom|one bottom times the other|1/3 and 1/4: twelfths', 'plus|Add, take away|change both of them|1/3 + 1/4 = 7/12', 'times|Multiply|tops first, then bottoms|2/3 × 4/5 = 8/15'),
  s('All four of them: add, take away, multiply and divide.', 'plus|Add, take away|the smallest same bottom|1/4 + 1/6 = 5/12', 'times|Multiply|then make it simpler|3/4 × 2/9 = 1/6', 'div|Divide|turn the second one over|2/3 ÷ 4/5 = 5/6'),
];
const FRAC_S = ['(+2/5) + (−1/5) = 1/5', '(−1/2) + (+1/4) = −1/4', '(−1/3) + (+1/4) = −1/12', '(+1/4) + (−1/6) = 1/12'];

export function basicWords(op: Op, { float, dm, signs }: { float: boolean; dm: boolean; signs: boolean }): readonly ReelShield[] {
  if (op === 'add') return float ? ADD_F : ADD;
  if (op === 'sub') return float ? SUB_F : SUB;
  if (op === 'mul') return MUL;
  if (op === 'div') return dm ? DIV.map((x, i) => ({ ...x, k: [x.k[0], x.k[1], ['decimal', 'With decimals', 'go on after the point', DIV_D[i]] as const] })) : DIV;
  return signs ? FRAC.map((x, i) => ({ ...x, k: [['sides', 'Plus and minus', 'each one has its own sign', FRAC_S[i]] as const, x.k[1], x.k[2]] })) : FRAC;
}
