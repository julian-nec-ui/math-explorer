// (it. 1256) Samples in the workshop: [12] out of [20] as a percent; and the same for everyone, [12] of [20], and [200] in all: about how many?
import { makeSmQ } from '../../model/smModel';
import { EQ, Q, from, pick, subjectOf } from '../six/subject';

const NS = [10, 20, 25, 40, 50], tell = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer}`;
export const samplesTest = subjectOf({
  op: 'samples', make: makeSmQ, own: ['pct', 'all'],
  told: ({ k, a, b, d = 0 }) => (k === 'all' ? { kind: 'est', vals: [b, a, d / b] } : { kind: 'rate', vals: [b, b === 40 ? a / 2 : a] }),
  near: ({ k, a, b, d = 0 }, v) => (k === 'all' ? [d - v, d - (b - a), a + d / b, (a * d) / b + a] : [a, 100 - v, a * 2, v + 10]),
  typedSay: ({ k, a, b, d = 0 }) => (k === 'all' ? { pts: (d / b) % 10 ? 3 : 2, say: `about ${(a * d) / b} of all` } : { pts: b === 10 || b === 50 ? 1 : 2, say: 'a percent of the sample' }),
  shown: ({ k, a, b, d = 0 }) => (k === 'all' ? <><b>{a}</b><small>of</small><b>{b}</b><em>→</em><small>of</small><b>{d}</b>{EQ}{Q}</> : <><b>{a}</b><small>of</small><b>{b}</b>{EQ}{Q}<b>%</b></>),
  rule: {
    sides: ['In the sample', 'For everyone'], three: side => side === 1, most: [2, 2], most3: 4, signs: ['of', 'of'], signs3: ['', '→'], after: ['=', '='], boxes: ['say yes', 'asked', 'percent'], named: s => (s ? (['say yes', 'asked', 'everyone'] as unknown as [string, string]) : ['say yes', 'asked']), third: () => 'percent', key: '/', spots: () => ['sum'], spotNo: 'Here it stays on the answer.',
    total: (a, b, d = 0, k) => (k === 'all' ? String((a * d) / b) : `${(a * 100) / b}%`),
    no: (a, b, _f, d = 0, k) => (!a || !b || (k === 'all' && !d) ? 'A 0 makes no question here.' : !NS.includes(b) ? 'Ask 10, 20, 25, 40 or 50.' : a >= b ? 'Fewer than all that we ask.' : k === 'all' ? (d <= b ? 'Everyone is more than that.' : d % b ? `Everyone: ${b} times something.` : d > 5000 ? 'Up to 5,000 here.' : '') : !Number.isInteger((a * 100) / b) ? 'The percent should be whole.' : ''),
    tour: { kind: 0, drag: 'We drag a 1 and a 2 into the first box: 12 say yes. Then a 2 and a 0, for the 20 that we ask.', a: '12', b: '20', is: 'The percent, 60, is worked out for us.', move: 'Here it stays on the answer.', ask: 'How many percent of the sample is that?', asked: /of the sample/, other: 'On For everyone we write 12, 20 and 200. 12 of 20 say yes. So of all 200 it is about 120.', oa: '12', ob: '20', od: '200', items: [{ a: 12, b: 20, find: 'sum', k: 'pct', pts: 2 }, { a: 12, b: 20, d: 200, find: 'sum', k: 'all', pts: 2 }, { a: 7, b: 10, find: 'sum', k: 'pct', pts: 1 }], still: true },
  },
  kinds: [
    { id: 'who', say: 'Who is who', eg: 'sample, or all', side: 0, pts: 1, few: (_q, a) => `the ${/the sample/.test(a) ? 'sample' : 'population'}: ${a.replace(/^We want to know (.*?)\. So.*$/, '$1').split(' ').slice(-2).join(' ')}` }, { id: 'pcts', say: 'How many percent', eg: '12 of 20', side: 0, pts: 1, typed: () => { const b = pick(NS), s = b === 40 ? 2 : 1; return [from(Math.ceil((b * 0.15) / s), Math.floor((b * 0.9) / s)) * s, b, 'sum', 'pct']; } }, { id: 'fair', say: 'A fair sample', eg: 'whom to ask', side: 0, pts: 2, few: tell('fair') },
    { id: 'vary', say: 'Many samples', eg: '35%, 40%, 45%', side: 0, pts: 2, few: tell('many samples') }, { id: 'means', say: 'Two groups', eg: 'the greater mean', side: 0, pts: 2, of: ['mid', 'two', 'mads'], few: tell('two groups') }, { id: 'plots', say: 'Two box plots', eg: 'medians, spread', side: 0, pts: 3, of: ['boxm', 'boxl'], few: tell('two box plots') },
    { id: 'alls', say: 'For everyone', eg: '12 of 20, all 200', side: 1, pts: 2, typed: () => { const b = pick([10, 20, 25, 50]); return [from(Math.ceil(b * 0.2), Math.floor(b * 0.8)), b, 'sum', 'all', undefined, b * pick([4, 5, 10, 12, 20, 30])]; } }, { id: 'size', say: 'Big or small', eg: '10 people or 200', side: 1, pts: 1, few: q => `trust: ${q.answer}` }, { id: 'say', say: 'What it says', eg: 'about, exactly', side: 1, pts: 2, few: q => `it says: ${q.answer.replace(/ of all \d+$/, '').replace(/ about all \d+$/, '')}` },
    { id: 'back', say: 'Fish in a pond', eg: 'marked ones', side: 1, pts: 3, few: tell('fish') }, { id: 'apart', say: 'How different', eg: 'how far apart', side: 1, pts: 3, of: ['mads'], few: tell('how different') }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
