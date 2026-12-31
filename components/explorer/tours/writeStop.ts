// (it. 1172, Julian) How to use's stops for Write it (grade 1's Addition and Subtraction): the window's own demonstration (write/demo.ts), a stop for each
// of its parts, told by the tour: the window itself is quiet
import { one, els, type Stop } from '../tourHelpers';
import { savedChoice } from '../../roadmap/grades';
import { WRITES, writeCtl, type WriteOp } from '../../write/ctl';
import { demo, WR } from '../../write/demo';
import { press } from './voStops';

const key = () => one('[data-write-key]');
// (the n-th word of a stop's words)
const nth = (n: number): RegExp => new RegExp(`(?<=^(?:\\S+\\s+){${n}})\\S+`);
// (the tour's bar stands over the window's keys: it goes up, above them. Sideways, and a computer's star in its corner, are clear of it)
let up = 0;
const liftTo = (px: number): void => { if (Math.abs(px - up) > 1) { up = px; window.dispatchEvent(new CustomEvent('mx-tour-lift', { detail: { px } })); } };
const lift = (): void => {
  const way = one('[data-write-board]')?.dataset.way, keys = way === 'side' ? null : (way === 'desk' ? null : one(WR.ok)) ?? one('.wr-cards') ?? (way === 'up' ? one('.wr-foot') : null);
  liftTo(keys ? window.innerHeight - keys.getBoundingClientRect().top - 6 : 0);
};
export const writeStops = (op: WriteOp): Stop[] => demo(op).map(part => ({
  find: () => els(key()),
  skip: () => !WRITES[op].includes(savedChoice().grade ?? 0),
  kid: part.intro,
  act: async a => {
    let follow = 0; const over = () => { window.clearInterval(follow); liftTo(0); writeCtl.now?.end(); writeCtl.now?.close(); };
    a.onLeave(over);
    if (!(await a.at(/open/))) return false;
    if (!(await press(a, key()))) return false;
    if (!(await a.until(() => !!writeCtl.now && !!one(WR.paper), 6000)) || !(await a.heard())) return false;
    const c = writeCtl.now; if (!c) return false;
    c.begin(); follow = window.setInterval(lift, 200);
    a.light(els(one('.wr-win')), one('[data-wr-mid]'));
    await part.first?.(c);
    for (const s of part.steps.filter(s => !s.pairs || savedChoice().grade === 8)) {
      if (!(await a.say(s.say, one('[data-wr-mid]')))) return false;
      for (const p of s.at) {
        if (!(await a.at(nth(p.word))) || !(await a.point(one(p.el), p.fx, p.fy))) return false;
        if (p.light !== undefined) c.light(p.light);
        if (p.tap && !(await a.tap())) return false;
        if (p.does) { p.does(c); if (!(await a.wait(350))) return false; }
      }
      let did = false; void (async () => { if (s.act === undefined) return; if (s.at.length) await a.heard(); await s.act(c); })().then(() => { did = true; });
      if (!(await a.heard()) || !(await a.until(() => did && (s.until?.(c) ?? true), 14000)) || !(await a.wait(450))) return false;
    }
    if (!(await a.point(one(WR.close))) || !(await a.tap())) return false;
    over();
    return a.wait(700);
  },
}));
