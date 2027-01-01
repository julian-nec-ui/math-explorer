// (it. 1116, Julian: "say how the test went: ended early by the user, ended because the time ran out, or finished in the time it
// had") how a test ended, in words — on its results and at the head of their PDF.
// `limitMs`: the time it had (null: no timer)
export type EndKind = 'done' | 'early' | 'time';
export type Ending = { kind: EndKind; title: string; more: string };
export const clock = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export function endingOf({ answered, total, timeUp = false, limitMs = null, lost = 0 }: { answered: number; total: number; timeUp?: boolean; limitMs?: number | null; /** (it. 1241) each question with a time of its own: how many ran out */ lost?: number }): Ending {
  const left = total - answered;
  const none = left ? ` ${left} ${left === 1 ? 'question has' : 'questions have'} no answer.` : ' Every question was answered.';
  if (timeUp) return { kind: 'time', title: 'The time ran out', more: `The test ended by itself${limitMs ? ` after ${clock(limitMs)}` : ''}, with ${answered} of ${total} questions answered.${none}` };
  if (left && lost >= left) return { kind: 'time', title: `The time ran out on ${left} question${left === 1 ? '' : 's'}`, more: `Every question had a time of its own; ${answered} of ${total} were answered in it.` };
  if (left) return { kind: 'early', title: 'Ended early by the user', more: `The test was stopped after ${answered} of ${total} questions.${none}` };
  return { kind: 'done', title: 'Test completed normally', more: limitMs ? `Every question was answered in the time allowed (${clock(limitMs)}).` : 'Every question was answered. The test had no time limit.' };
}
