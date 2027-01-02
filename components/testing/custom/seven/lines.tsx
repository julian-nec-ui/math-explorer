// (it. 1256) Slope & Lines in the workshop: y = [3]x + [2], drawn for the student, who finds the slope or where it starts; and y for an x that we choose
import { makeLine } from '../../model/lineModel';
import { Q, from, pick, subjectOf } from '../six/subject';

const X = <i className="cs-x">x</i>, Rise = <svg viewBox="0 0 24 24" className="cs-dot" role="img" aria-label="the line in the plane"><path d="M2 20h20M4 2v20M3 17L21 4" /></svg>, last = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer.replace(/^.*= /, '').replace(/ dollars$/, '')}`;
export const linesTest = subjectOf({
  op: 'lines', make: makeLine as never, own: ['mb', 'at'],
  told: ({ k, a, b, d = 1, find }) => (k === 'at' ? { kind: 'yAt', vals: [a, b, d] } : { kind: find === 'b' ? 'b' : 'm', vals: [a, b] }),
  near: ({ k, a, b, d = 1, find }, v) => (k === 'at' ? [a * (b + d), a + b + d, a * d, v + a] : [find === 'a' ? b : a, a + b, v + 1, v - 1]),
  typedSay: ({ k, a, b, d = 1, find }) => (k === 'at' ? { pts: a * d > 40 ? 3 : 2, say: `y is ${a * d + b}` } : find === 'b' ? { pts: 1, say: 'where the line starts' } : { pts: 2, say: 'the slope, from two points' }),
  shown: ({ k, a, b, d = 1, find }) => (k === 'at' ? <><b>{a}{X}</b><em>+</em><b>{b}</b><em>,</em><b>{X}</b><em>=</em><b>{d}</b></> : <><b>y</b><em>=</em>{find === 'a' ? Q : <b>{a}</b>}<b>{X}</b><em>+</em>{find === 'b' ? Q : <b>{b}</b>}</>),
  rule: {
    sides: ['A line', 'Find y'], three: side => side === 1, most: [2, 2], most3: 2, signs: ['x +', 'x +'], signs3: ['', 'x ='], after: ['→', ''], boxes: ['slope', 'start', 'the line'], named: s => (s ? (['slope', 'start', 'x is'] as unknown as [string, string]) : ['slope', 'start']), third: () => 'the line', key: 'x+', ask: side => (side ? 'sum' : 'a'), spots: side => (side ? ['sum'] : ['a', 'b']), spotNo: 'The slope or the start is asked.',
    total: (a, b, d = 1, k) => (k === 'at' ? String(a * d + b) : Rise), said: (a, b, d = 1, k) => (k === 'at' ? String(a * d + b) : `y = ${a}x + ${b}`),
    no: (a, b, _f, d = 1, k) => (!a || !b || (k === 'at' && !d) ? 'A 0 makes no question here.' : k === 'at' ? (a > 20 || b > 50 || d > 20 ? 'Smaller numbers, please.' : '') : a > 6 ? 'A slope up to 6 here.' : b > 12 ? 'Start at 12 at the most.' : a < 2 ? 'A slope from 2 up here.' : a === b ? 'Two different numbers, please.' : ''),
    tour: { kind: 0, drag: 'We drag a 3 into the first box: that is the slope. Then a 2, where the line starts.', a: '3', b: '2', is: 'The line is drawn for the student.', move: 'We can drag it onto the start.', ask: 'Where does the line cross the y-axis?', asked: /cross the y-axis/, other: 'On Find y we write 3, 2 and 5: y is 3 x plus 2, and x is 5. What is y? 17.', oa: '3', ob: '2', od: '5', items: [{ a: 3, b: 2, find: 'a', k: 'mb', pts: 2 }, { a: 3, b: 2, find: 'b', k: 'mb', pts: 1 }, { a: 3, b: 2, d: 5, find: 'sum', k: 'at', pts: 2 }] },
  },
  kinds: [
    { id: 'slopes', say: 'The slope', eg: 'two points', side: 0, pts: 2, typed: () => { const a = from(2, 5); return [a, pick([1, 2, 3, 4, 5, 6].filter(z => z !== a)), 'a', 'mb']; } }, { id: 'starts', say: 'Where it starts', eg: 'y = 3x + ?', side: 0, pts: 1, typed: () => { const a = from(2, 4); return [a, pick([2, 3, 4, 5, 6, 7, 8, 9].filter(z => z !== a)), 'b', 'mb']; } }, { id: 'steep', say: 'Which is steeper', eg: 'two lines', side: 0, pts: 1, few: q => `steeper: ${q.answer.replace(/ \(.*/, '')}` },
    { id: 'table', say: 'From a table', eg: 'x and y', side: 0, pts: 2, few: q => `a table: ${q.answer.replace(/ \(.*/, '')}` }, { id: 'two', say: 'Two points', eg: '(1, 5), (3, 11)', side: 0, pts: 3, few: last('two points') }, { id: 'frac', say: 'A fraction', eg: 'm = 2/3', side: 0, pts: 3, few: q => `a fraction: ${q.answer.replace('m = ', '')}` },
    { id: 'ats', say: 'Find y', eg: 'y = 3x + 2, x = 5', side: 1, pts: 2, typed: () => [from(2, 9), from(1, 12), 'sum', 'at', undefined, from(3, 12)] }, { id: 'draw', say: 'Step by step', eg: '1 right, 3 up', side: 1, pts: 2, few: q => `steps: ${q.answer.replace(/: .*/, '')}` }, { id: 'taxi', say: 'Tickets, taxis', eg: '$4, $2 a mile', side: 1, pts: 2, of: ['origin', 'taxi'], few: last('tickets, taxis') },
    { id: 'onLine', say: 'Is it on the line', eg: 'the point (2, 8)', side: 1, pts: 2, few: q => `on it: ${q.ans.t === 'choice' ? q.ans.v.toLowerCase() : ''}${q.answer.replace(/^.*: at x/, ', x').replace(/, y.*/, '')}` }, { id: 'flat', say: 'A flat line', eg: 'y = 4', side: 1, pts: 2, few: q => `flat: ${q.answer.replace(/ \(.*| for.*/, '')}` }, { id: 'neg', say: 'Going down', eg: 'y = −2x + 9', side: 1, pts: 3, few: last('going down') },
  ],
});
