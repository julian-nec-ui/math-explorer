// (it. 1172, Julian) How to use's stop for Write it (grade 1's Addition and Subtraction): what the key is for, then the window's own demonstration
// (write/demo.ts), told by the tour: the window itself is quiet
import { one, els, type Stop } from '../tourHelpers';
import { savedChoice } from '../../roadmap/grades';
import { writeCtl } from '../../write/ctl';
import { DEMO, WR } from '../../write/demo';
import { press } from './voStops';

const key = () => one('[data-write-key]');
// (the n-th word of a stop's words)
const nth = (n: number): RegExp => new RegExp(`(?<=^(?:\\S+\\s+){${n}})\\S+`);
// (the tour's bar stands over the window's keys: it goes up, above them. Sideways, and a computer's star in its corner, are clear of it)
const lift = (): void => {
  const w = one('[data-write-board]'), way = w?.dataset.way, keys = one('.wr-cards') ?? (way === 'up' ? one('.wr-foot') : null);
  window.dispatchEvent(new CustomEvent('mx-tour-lift', { detail: { px: keys && way !== 'side' ? window.innerHeight - keys.getBoundingClientRect().top - 6 : 0 } }));
};
const down = (): void => { window.dispatchEvent(new CustomEvent('mx-tour-lift', { detail: { px: 0 } })); };
export const writeStop = (): Stop => ({
  find: () => els(key()),
  skip: () => savedChoice().grade !== 1,
  kid: 'Write it: here you write a sum with your finger, as on paper, and the board reads it. Let us open it.',
  act: async a => {
    a.onLeave(() => { down(); writeCtl.now?.end(); writeCtl.now?.close(); });
    if (!(await a.at(/open/))) return false;
    if (!(await press(a, key()))) return false;
    if (!(await a.until(() => !!writeCtl.now && !!one(WR.paper), 6000)) || !(await a.heard())) return false;
    const c = writeCtl.now; if (!c) return false;
    c.begin(); lift();
    a.light(els(one('.wr-win')), one('[data-wr-mid]'));
    for (const s of DEMO) {
      if (!(await a.say(s.say, one('[data-wr-mid]')))) return false;
      for (const p of s.at) {
        if (!(await a.at(nth(p.word))) || !(await a.point(one(p.el), p.fx, p.fy))) return false;
        if (p.light !== undefined) c.light(p.light);
        if (p.tap && !(await a.tap())) return false;
      }
      let done = false; window.setTimeout(lift, 120); void Promise.resolve(s.act?.(c)).then(() => { done = true; });
      if (!(await a.heard()) || !(await a.until(() => done && (s.until?.(c) ?? true), 14000)) || !(await a.wait(500))) return false;
    }
    if (!(await a.say('The speaker says it again, the question mark shows you all this again, and the red key closes the window.'))) return false;
    if (!(await a.at(/speaker/)) || !(await a.point(one(WR.horn))) || !(await a.at(/question/)) || !(await a.point(one('[data-wr-help]'))) || !(await a.at(/red/)) || !(await a.point(one(WR.close))) || !(await a.tap())) return false;
    down(); c.end(); c.close();
    return a.wait(900);
  },
});
