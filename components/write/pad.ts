// (it. 1172) Write it: the paper. The child's strokes, what is read from them, the circle round a sign that is not sure, the signs that become neat,
// the answer that writes itself. Everything is drawn on one canvas; the words, the cards and the keys are React's (WriteBoard.tsx)
import { boxOf, cloud, lenOf, line, signs, type Box, type Line } from './reader';
import { inkOf, readSum, runOf, thousands, type Said, type Sign, type Stroke } from './sums';
import { braceTo, eqLaid, eqWritten, even, longLaid, SLIDE, tidy, withCommas, written, type Drawn, type Room } from './neat';
import { remember, teach } from './ownSigns';
import { readEq, readOne, type EqSum } from './eqRead';
import { readDiv } from './divRead';
import { answerOf, inDecimals, isDone, makes, qText, said, same as equal, solve, type Eq } from './eqSolve';
import { bothOf, bothText, foundIn, holds, loneOf, makesBoth, solveBoth } from './eqPair';
import { hitsOf, wordsOf } from './eqWords';
import type { Calls, Halt, Pad, Star } from './padKinds';
import { BITS, paintPaper, SWAP, thickOf, type Answer, type Asked, type Bit, type Paper, type View } from './paintPaper';
import { SHOW } from './showStrokes';

export type { Chip, Flying, Halt, Pad, Star, Told, Ui, Verdict } from './padKinds';

// (it. 1240) « 3 R 1 » is said « 3, remainder 1 »
const said2 = (t: string): string => t.replace(' R ', ' remainder ');
const tiny = (p: Line): boolean => p.length < 2 || lenOf(p) <= 6;
const keyOf = (t: { ids: number[] }): string => t.ids.join('.');
/** Multiplication: how many digits a number may have */
const MOST = 4, /** (it. 1240) Division: … and the number that it is divided by */ BY = 2;
export function createWritePad(cv: HTMLCanvasElement, call: Calls): Pad {
  remember();
  const g = cv.getContext('2d')!, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, view: View = { k: 1, x: 0, y: 0 }, /** (it. 1185) how small the writing has become while it was written: it never grows back until the page is clean */ zoom = 1, scroll = 0, long = 0, strokes: Stroke[] = [], pen: (Stroke & { by: number }) | null = null, uid = 1, fixed: Said = {}, res = readSum([]), /** (it. 1211) … as an equation, when that is what is written here */ eq = null as EqSum | null;
  let ans: Answer | null = null, quiz: Asked | null = null;
  /** the paper as it was before it became smaller: it gets there softly */ let from = null as Paper['from'];
  let writing = 0, lit = new Set<number>(), dots: Line[] = [], box0 = { x: 0, y: 0, k: 1 };
  let bits: Bit[] = [], raf = 0, over = false, timer = 0, demo: { was: Stroke[]; said: Said; odd: string; zoom: number } | null = null;
  /** (it. 1206) the page before a new line began a new one: Undo brings it back; `ghost`: its picture, going out */ let prev = null as { strokes: Stroke[]; fixed: Said; zoom: number } | null, ghost = null as Paper['ghost'];
  const asked = new Set<string>(), later = new Set<number>();
  const after = (ms: number, f: () => void): void => { const id = window.setTimeout(() => { later.delete(id); f(); }, ms); later.add(id); };
  const drop = (): void => { later.forEach(window.clearTimeout); later.clear(); };

  // ——— the paper holds everything written: smaller only when it must be (a turned phone, a long answer), and longer than its window when that is not enough ———
  const LEAST = 0.28, eye = (): View => ({ ...view, y: view.y - scroll });
  // (softly: `from` = what is seen now)
  const glideTo = (was: View): void => { const e = eye(); if (Math.abs(was.k - e.k) > 0.001 || Math.abs(was.x - e.x) > 0.5 || Math.abs(was.y - e.y) > 0.5) from = { ...was, t: performance.now() }; };
  /** (it. 1205) the sum is in line: the paper holds that, no longer where it was written */ let inLine = false;
  // (it. 1240) a long division has its answer over the line: that room is kept free
  const sky = (): Line[] => { const l = !ans && res.div?.long; return l ? [[[l.x, l.y - 1.2 * res.S], [l.r, l.y - 1.2 * res.S]]] : []; };
  const inked = (): Line[] => [...sky(), ...(inLine && ans ? [] : strokes.map(s => s.p)), ...(ans ? [...ans.lines.map(x => x.p), ...(ans.more ?? []).flatMap(m => m.lines.map(x => x.p)), ...ans.fresh.map(f => f.p), ...Object.values(ans.neat).flatMap(n => (n.to ? [n.to] : []))] : [])];
  const fit = (): void => {
    const l = inked(); if (!l.length) { view = { k: 1, x: 0, y: 0 }; zoom = 1; scroll = 0; long = H; call.page({ long, seen: H, top: 0 }); return; }
    const b = boxOf(l), m = 22 * call.k, wide = Math.min(zoom, (W - 2 * m) / Math.max(b.w, 1)), k = Math.min(wide, Math.max((H - 2 * m) / Math.max(b.h, 1), Math.min(wide, 0.62))), put = (a: number, w: number, z: number) => (a * k < m ? m - a * k : (a + w) * k > z - m ? z - m - (a + w) * k : 0), tall = b.h * k + 2 * m > H;
    view = { k, x: put(b.x, b.w, W), y: tall ? m - b.y * k : put(b.y, b.h, H) };
    long = Math.max(H, b.b * k + view.y + m); scroll = Math.max(0, Math.min(scroll, long - H)); call.page({ long, seen: H, top: scroll });
  };
  // (it. 1185, Julian: "make it smaller, little by little, animated, as there are more digits, so that there is room for the rest and for the answer under it") while
  // the hand rests: the writing comes near the right edge = a little smaller; near the bottom = the paper goes up, a bar on its edge
  const roomy = (): void => {
    if (demo || ans || quiz || pen || !strokes.length || !res.items.length) return;
    if (res.div?.long) { const was = eye(), b = boxOf(inked()), m = 22 * call.k, at = (y: number): number => y * was.k + was.y; if (at(b.y) >= 2 && at(b.b) <= H - 4 && b.r * was.k + was.x <= W - 4) return; zoom = Math.max(LEAST, Math.min(view.k, (H - 2 * m) / b.h, (W - 2 * m) / b.w)); scroll = 0; fit(); glideTo(was); redraw(); return; }
    const was = eye(), b = boxOf(strokes.map(s => s.p)), S = Math.max(res.S, 30), m = 22 * call.k, right = b.r * view.k + view.x;
    const tight = right > W - m - 0.95 * S * view.k, under = (): number => b.b * view.k + view.y + ((many() || eq) && res.eq ? 1.45 : 0.3) * S * view.k;
    if (!tight && under() <= H && long <= H) return; // (room enough: nothing moves under the hand)
    if (tight) zoom = Math.max(LEAST, Math.min(view.k, (W - 2 * m) / (b.w + 2.1 * S)));
    fit(); const low = b.b * view.k + view.y, room = 1.45 * S * view.k; if (under() > H) { long = Math.max(long, low + room); scroll = Math.max(scroll, low + room - H); }
    call.page({ long, seen: H, top: scroll }); glideTo(was); redraw();
  };
  const size = (): void => { const d = Math.min(window.devicePixelRatio || 1, 3); W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); fit(); draw(); };
  const redraw = (): void => { if (!raf && !over) raf = requestAnimationFrame(draw); };
  function draw(): void {
    raf = 0; const left = paintPaper(g, { W, H, rem: call.k, scroll, calm, view: eye(), from, strokes, pen, res, ans, quiz, lit, dots, bits, ghost });
    from = left.from; bits = left.bits; if (left.more) redraw();
  }

  // ——— what is read ———
  const times = (): boolean => call.op() === '×', /** (it. 1240) a division */ shares = (): boolean => call.op() === '÷', many = (): boolean => times() || shares(), /** what is written here, read */ readNow = (l: Stroke[], f: Said = {}): ReturnType<typeof readSum> => (shares() ? readDiv(l, f) : readSum(l, f, times())), letters = (): boolean => call.op() === 'x';
  const doubt = (): Sign | undefined => (res.items.length > 2 ? res.items.find(t => !t.sure) : undefined);
  // (it. 1183) grade 1 knows no numbers under 0: such a sum gets no answer, the child is told
  const halt = (): Halt | null => {
    if (eq && !demo) { if (eq.two && !call.pairs() && !doubt()) return { why: 'two', at: eq.toks.findIndex(t => t.o === 'y') }; const i = eq.toks.findIndex(t => (t.n?.replace('.', '').length ?? 0) > MOST); if (dim() > 3 || (eq.state === 'odd' && !doubt() && eq.items.length > 2)) return { why: 'unread', at: 0 }; return i >= 0 && eq.state === 'ok' ? { why: 'long', at: i } : null; }
    if (demo) return null; if (dim() > 2 || (res.state === 'odd' && !doubt() && res.items.length > 2)) return { why: 'unread', at: 0 };
    if (res.state !== 'ok' || doubt()) return null;
    if (times()) { const i = res.toks.findIndex(t => (t.n?.replace(/^0+(?=\d)/, '').length ?? 0) > MOST); return i >= 0 ? { why: 'long', at: i } : res.toks.length > 3 ? { why: 'many', at: 4 } : null; }
    if (shares()) { const long = [0, 2].find(i => (res.toks[i]?.n?.length ?? 0) > (i ? BY : MOST)); return long !== undefined ? { why: 'long', at: long, most: long ? BY : MOST } : res.div && BigInt(res.toks[2].n!) === BigInt(0) ? { why: 'zero', at: 2 } : null; }
    let have = BigInt(res.toks[0].n!);
    for (let i = 1; i < res.toks.length; i += 2) { const n = BigInt(res.toks[i + 1].n!); if (res.toks[i].o === '+') have += n; else if (n > have) return { why: 'less', a: String(have), b: String(n), at: i + 1 }; else have -= n; } return null;
  };
  const dim = (): number => res.items.filter(t => !t.sure || (times() && t.s === '−')).length;
  const now = (): Star => (ans ? 'next' : halt() ? 'wait' : res.state !== 'ok' || !res.eq ? (doubt() && res.eq ? 'tell' : 'wait') : res.given !== null ? 'check' : 'tell');
  const tell = (): void => {
    const mine = new Set(ans?.verdict ? res.mine : []);
    // (an equation: the row that is being written, or the one with a sign that is not clear; once it is solved, the first one)
    const rows = eq && res.rows.length > 1 ? [ans ? res.rows[0] : res.rows.find(l => l.some(t => !t.sure)) ?? res.rows[res.rows.length - 1]] : res.rows;
    const long = res.div?.long && res.state === 'ok'; // (a long division is shown as 12 ÷ 3 =, so the = is put there)
    call.ui({ chips: rows.flatMap((l, r) => l.map((t, i) => ({ s: t.s, sure: t.sure, key: keyOf(t), ...(t.fr !== undefined ? { fr: t.fr, part: t.part } : {}), under: r > 0 && !i, comma: !!t.commas || (!!ans?.right && ans.verdict === 'ok' && !ans.swap && res.mine.includes(t) && !res.div?.long && thousands(runOf(res.mine, t).length, runOf(res.mine, t).indexOf(t))), like: t.alts.slice(0, 3), verdict: mine.has(t) ? ans!.verdict : null }))).flatMap((c, i) => (long && i === res.items.length - res.mine.length - 1 ? [c, { s: '=', sure: true, key: '=', under: false, comma: false, like: [], verdict: null }] : [c])), need: res.div?.need, state: res.state, eq: res.eq, column: res.column, any: strokes.length > 0, two: !!eq?.two, star: now(), swapped: !!ans?.swapped, ans: ans && !ans.right && (ans.more ? ans.more.every(m => m.shown !== null) : ans.shown !== null) ? ans.txt : null, never: !!ans?.more?.some(m => m.no), quiz: quiz && quiz.near, halt: ans ? null : halt() });
  };
  let put = 0; // (when the hand was lifted)
  const look = (): void => {
    window.clearTimeout(timer); eq = letters() ? readEq(strokes, fixed) : null; res = eq ?? readNow(strokes, fixed); if (res.stray?.length && !demo) { const stray = res.stray!, late = performance.now() - put > 1500, was = strokes.length; strokes = strokes.filter((s, i) => !stray.includes(s.id) || (!late && i > strokes.length - 3)); if (strokes.length !== was) redraw(); if (!late && strokes.some(s => stray.includes(s.id))) timer = window.setTimeout(() => { if (!ans && !quiz && !pen) look(); }, 1600); } // (a moment longer: the first point of a ÷ comes before its line)
    res = eq ?? readNow(strokes, fixed); dots = []; lit = new Set();
    if (demo?.odd && !fixed[demo.odd]) { const t = res.items.find(x => keyOf(x) === demo!.odd); if (t) { t.s = '7'; t.near = ['7', '1']; t.sure = false; if (eq) { eq.state = 'ok'; } } }
    tell(); roomy();
  };
  const away = (): void => { drop(); bits = []; ans = null; inLine = false; lit = new Set(); dots = []; };
  const leave = (): void => { if (!quiz) return; quiz = null; call.quiet(); tell(); redraw(); };
  // (it. 1214) an equation's points that belong to nothing: the page is asked about, they go
  const rest = (): void => { window.clearTimeout(timer); const n = strokes.length; strokes = strokes.filter(s => !tiny(s.p) || res.items.some(t => t.ids.includes(s.id))); if (strokes.length !== n) redraw(); };
  const question = (t: Sign, near = t.near): void => { quiz = { t, near, t0: performance.now() }; tell(); redraw(); call.ask(near); };
  const go = (): void => { rest(); const no = halt(); if (no) { call.halt(no); return; } if (res.state !== 'ok' && !doubt()) { call.missing(); return; } if (!res.eq) { call.missing(); return; } const t = res.items.find(x => !x.sure); if (t) question(t); else if (res.state === 'ok') answer(); else call.missing(); };

  const cheer = (): void => {
    if (calm.matches) return;
    const b: Box = boxOf(ans?.lines.length ? ans.lines.map(l => l.p) : strokes.map(s => s.p)), x = (b.cx + (ans?.swap?.dx ?? 0)) * view.k + view.x, y = (b.cy + (ans?.swap?.dy ?? 0)) * view.k + view.y - scroll, now = performance.now();
    for (let i = 0; i < 34; i++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 210; bits.push({ t: now, life: 900 + Math.random() * 500, x: x + Math.cos(a) * (b.w * view.k * 0.6 + 26), y: y + Math.sin(a) * (b.h * view.k * 0.6 + 26), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, a, w: 8 * (Math.random() - 0.5), s: 7 + Math.random() * 6, c: BITS[i % 5] }); }
    redraw();
  };
  // (it. 1205) the paper that is seen, in its own units; the digits as high as they were written, but never too small or too large for this screen
  const room = (): Room => { const m = 22 * call.k, v = eye(), low = Math.min(56 * call.k, H * 0.27), h = Math.max(low, Math.min(res.S * v.k, 118 * call.k, H * 0.42)); return { x: (m - v.x) / v.k, r: (W - m - v.x) / v.k, y: (m * 0.8 - v.y) / v.k, b: (H - m * 0.8 - v.y) / v.k, h: h / v.k }; };
  const digits = (l: Sign[]): Box => boxOf(l.filter(t => /\d/.test(t.s)).flatMap(t => t.strokes));
  // (a column: what is under its line is the child's answer)
  const above = (): Sign[][] => { const { rule } = res; return rule ? res.rows.filter(l => l.some(t => t.b.cy < rule.cy)) : res.rows; };
  // (it. 1182) where the line that a sign stands on ends: right of everything at that height, wherever on the paper the = was written
  const endOf = (y: number, S: number): number => Math.max(...res.items.filter(t => t.b.y < y + S / 2 && t.b.b > y - S / 2).map(t => t.b.r));
  // everything is read: the answer is made ready, and the board (WriteBoard.tsx) says the sum: `glow`, `judge`, `reveal` at its words
  function answer(): void {
    if (eq) { solved(eq); return; }
    if (res.sum === null) return;
    const dv = res.div, left = dv?.is && dv.is.r > BigInt(0) ? String(dv.is.r) : null, /** 34, and no R: that is right, only the R is put beside it */ almost = !!left && dv!.q === dv!.is!.q && dv!.r === null, full = withCommas(String(res.sum)).replace('-', '−') + (left ? ` R ${left}` : ''), txt = almost ? `R ${left}` : full, lg = dv?.long ? longLaid(res, strokes, left, room()) : null, nice = tidy(res, t => asked.has(keyOf(t)), txt, room(), lg ?? undefined, strokes), { laid } = nice, S = laid?.S ?? Math.max(38, res.S), given = res.given === null ? null : dv ? `${dv.q}${dv.r !== null ? ` R ${dv.r}` : ''}` : String(res.given).replace('-', '−'), right = given !== null && res.given === res.sum;
    // (the line of a column is put right too)
    const { rule } = res, bar = rule && strokes.find(s => { const b = boxOf([s.p]); return b.x === rule.x && b.y === rule.y && b.r === rule.r; });
    if (rule && bar) { const from = even(bar.p), y = rule.cy, way = from[0][0] < from[from.length - 1][0] ? 1 : -1, n = from.length - 1; nice.neat[bar.id] = { way: 'better', at: 0, from, to: from.map((_, i) => [way > 0 ? rule.x + (rule.w * i) / n : rule.r - (rule.w * i) / n, y]) }; nice.long.better = Math.max(nice.long.better, SLIDE); if (rule.h > 0.12 * S && !nice.seen.better) nice.seen.better = 1; }
    let w: { lines: Drawn[]; end: number };
    if (lg && !right) w = lg.put(almost ? '' : String(res.sum), left, almost || given === null ? 0 : Math.max(0, lg.end + S * 0.5 - (lg.spots.get(res.toks[0].by[0])?.cx ?? 0) + S * 0.5));
    else if (laid && !right) w = written(txt, laid.x, laid.cy - S / 2, S, false, 100); // (after the sum brought in line)
    else if (right) { // a tick after the child's own answer
      const b = nice.own ?? boxOf(res.mine.flatMap(t => t.strokes)), x = b.r + S * 0.45, y = b.cy - S * 0.3, p = [[x, y + S * 0.34], [x + S * 0.24, y + S * 0.6], [x + S * 0.72, y]], t0 = 60 + nice.commas.length * 220; w = { lines: [...nice.commas.map((p, i) => ({ p, at: 60 + i * 220, for: 150 })), { p: cloud([p], 40), at: t0, for: 420 }], end: t0 + 420 }; // (its commas first)
    } else if (res.rule && !res.mine.length) { // in a column: its last digit under the last ones
      w = written(txt, Math.max(...above().map(digits).map(b => b.r)), res.rule.b + S * 0.26, S, true, 100, true);
    } else {
      // (at the height of the child's answer; else of the numbers beside the =, or of the = itself when it stands alone under them)
      const e = res.same.length ? boxOf(res.same.flatMap(t => t.strokes)) : null, by = res.mine.length ? digits(res.mine) : digits(res.items.filter(t => !e || Math.abs(t.b.cy - e.cy) < 0.36 * t.b.h)), y = by.h > 0 ? by.cy : e ? e.cy : digits(res.items).cy;
      w = written(txt, (res.rule ? Math.max(...res.mine.map(i => i.b.r)) : endOf(y, S)) + S * (given === null ? 0.32 : 0.55), y - S / 2, S, false, 100);
    }
    // (it. 1185) no room beside it: the answer goes on the next row, its end under the end of what is written
    let below = false; if (!laid && !right && !res.rule && many() && w.lines.length) { const n = boxOf(w.lines.map(l => l.p)), all = boxOf(res.items.flatMap(t => t.strokes)); if (n.r * view.k + view.x > W - 22 * call.k) { below = true; w = written(txt, n.w > all.w ? all.x : all.r, all.b + S * 0.4, S, n.w <= all.w, 100); } }
    let swap = null as { dx: number; dy: number; off: number } | null;
    if (given !== null && !right && !almost && w.lines.length) { const m = nice.own ?? boxOf(res.mine.flatMap(t => t.strokes)), n = boxOf(w.lines.map(l => l.p)); swap = { dx: lg ? -Math.max(0, lg.end + S * 0.5 - (lg.spots.get(res.toks[0].by[0])?.cx ?? 0) + S * 0.5) : res.rule ? Math.max(...above().map(digits).map(b => b.r)) - n.r : m.x - n.x, dy: below ? m.cy - n.cy : 0, off: S * 0.85 + m.w * 0.4 }; }
    ans = { ...nice, lines: w.lines, pause: w.end + 700, end: w.end + (swap ? 700 + SWAP : 0), go: { better: null, other: null }, swap, swapped: false, txt, shown: null, verdict: null, right }; const old = eye(), top = scroll; inLine = false; fit(); scroll = laid ? Math.min(top, Math.max(0, long - H)) : Math.max(0, long - H); call.page({ long, seen: H, top: scroll }); glideTo(old); tell(); redraw();
    const n = res.toks.flatMap(k => (k.n !== undefined ? [Number(k.n)] : [])), plus = res.toks[1].o === '+', by = res.toks[1].o === '×' || !!dv;
    call.told({ says: res.toks.map(k => (k.n !== undefined ? k.n.replace(/^0+(?=\d)/, '') : k.o === '+' ? 'plus' : k.o === '×' ? 'times' : k.o === '÷' ? 'divided by' : 'minus')), total: said2(full.replace(/,/g, '')), given: given && said2(given), right, ...(dv?.is ? { share: { q: String(dv.is.q), b: res.toks[2].n!, made: String(dv.is.q * BigInt(res.toks[2].n!)), left, almost } } : {}), small: !by && n.length === 2 && n[0] <= 10 && n[1] <= 10 && n[0] + n[1] > 0 && (plus || n[1] <= n[0]) ? { a: n[0], b: n[1], plus } : null, seen: nice.seen, laid: !!laid && !lg });
  }

  // (it. 1211) an equation: the child's rows one under the other, their = in line; every row of its own is looked at (does it keep the same x?), then the board goes on
  // from the last good one
  function solved(e: EqSum): void {
    const rows = e.eqs, first = rows[0].eq!, x = e.letter, dec = inDecimals(rows.map(r => r.eq)), base = e.two ? 2 : 1;
    // (it. 1216) x and y: the first two rows are the equations, the others hold with both numbers or they do not
    const two = e.two ? ([rows[0].eq!, rows[1].eq!] as [Eq, Eq]) : null, both = two && bothOf(two), a = both ? (typeof both === 'string' ? both : both.x) : answerOf(first), pair = both && typeof both !== 'string' ? both : null;
    const bad = rows.findIndex((r, i) => (two ? i > 1 && !!pair && !holds(r.eq!, pair) : !equal(answerOf(r.eq!), a) || (typeof a === 'string' && r !== rows[0] && !r.eq))), good = bad < 0 ? rows.length : bad, last = rows[good - 1].eq!, mine = rows.slice(0, good);
    const got = new Set(mine.map(r => foundIn(r.eq!))), all = got.has('x') && got.has('y'), from1 = pair ? mine.map((r, i) => i > 1 && !!loneOf(r.eq!)).lastIndexOf(true) : -1, steps = !two ? solve(last, x, dec) : all ? [] : solveBoth(two, good, from1 > 1 ? { e: rows[from1].eq!, row: from1 } : null, dec), done = bad < 0 && rows.length > base && !steps.length;
    const rowsNow = rows.map(r => ({ l: r.l, e: r.e, r: r.r })), place = eqLaid(rowsNow, good, steps.map(s => s.line), done, room(), Math.max(thickOf(W, H), 4 / view.k), undefined, e.brace === null ? 0 : 0.55, two ? good + steps.findIndex(s => s.next) : 0), nice = tidy(res, t => asked.has(keyOf(t)), '', room(), place), S = place.S;
    const brace = strokes.find(s => s.id === e.brace); if (brace && rows.length > 1) { const x0 = Math.min(...[...rows[0].signs, ...rows[1].signs].map(t => { const p = place.spots.get(t)!; return p.cx - (p.w ?? p.h * 0.4) / 2; })), from = even(brace.p), to = even(braceTo(x0 - 0.62 * S, place.cy(0) - 0.62 * S, place.cy(1) + 0.62 * S, S)); nice.neat[brace.id] = { way: 'better', at: 0, from, to: from[0][1] < from[from.length - 1][1] ? to : [...to].reverse() }; nice.long.better = Math.max(nice.long.better, SLIDE); }
    // (how far the signs go: only a little = nothing is said about it)
    const far = rows.some(r => { const d = r.signs.filter(t => /\d/.test(t.s) && t.fr === undefined).map(t => t.b.cy); return d.length > 1 && Math.max(...d) - Math.min(...d) > 0.3 * Math.max(res.S, 1); });
    const more = steps.map((s, i) => { const w = eqWritten(s.line, place.x(good + i), place.cy(good + i), S, 60); return { ...w, shown: null as number | null, no: a === 'none' && i === steps.length - 1 }; });
    let lines: Drawn[] = []; if (done) { const tx = place.end(good - 1) + S * 0.4, y = place.cy(good - 1) - S * 0.3; lines = [{ p: cloud([[[tx, y + S * 0.34], [tx + S * 0.24, y + S * 0.6], [tx + S * 0.72, y]]], 40), at: 60, for: 420 }]; }
    res.mine = rows.slice(good).flatMap(r => r.signs); const crossed = bad < 0 ? null : boxOf(rows[bad].signs.flatMap(t => { const p = place.spots.get(t)!; return [[[p.cx - p.h * 0.35, p.cy - p.h * 0.45], [p.cx + p.h * 0.35, p.cy + p.h * 0.45]]]; }));
    ans = { ...nice, own: crossed, lines, more, marks: new Map(), pause: 0, end: done ? 500 : 0, go: { better: null, other: null }, swap: bad < 0 ? null : { dx: 0, dy: 0, off: S * 1.4 }, swapped: false, txt: typeof a === 'string' ? (more[more.length - 1] ? steps[steps.length - 1].line.replace('=', a === 'none' ? '≠' : '=') : '') : pair ? bothText(pair, dec) : `${x} = ${qText(a, dec)}`, shown: null, verdict: null, right: done, flat: typeof a === 'string', base: good };
    const old = eye(), top = scroll; inLine = false; fit(); scroll = Math.min(top, Math.max(0, long - H)); call.page({ long, seen: H, top: scroll }); glideTo(old); tell(); redraw();
    // its words, and which numbers and signs each is: 2x is one word
    let at = 0; const told = rows.map(r => { const w = wordsOf(r.toks), from = at; at += r.toks.length; return { words: w.words, at: w.at.map(l => l.map(k => k + from)), ok: false }; });
    told.forEach((t, i) => { t.ok = i < good; }); const row = rows.slice(0, good - 1).reduce((n, r) => n + r.toks.length, 0), hits = steps.map((s, i) => (i || two ? [] : hitsOf(rows[good - 1].toks, s.hit).map(k => k + row))), v = typeof a === 'string' || two ? null : makes(first.l, a);
    call.told({ says: [], total: said(ans.txt), given: rows.length > base ? '' : null, right: done, small: null, seen: nice.seen, laid: far, eq: { letter: x, rows: told, steps, answer: a, done, plain: rows.length === base && (two ? all : isDone(first)), ...(two ? { pair: pair ? { x: qText(pair.x, dec), y: qText(pair.y, dec), first: qText(makesBoth(two[0].l, pair), dec), second: qText(makesBoth(two[1].l, pair), dec) } : { x: '', y: '', first: '', second: '' } } : {}), makes: v && qText(v, dec), is: typeof a === 'string' ? '' : qText(a, dec), letters: rows[0].toks.flatMap((t, k) => (/[xy]/.test(t.o ?? '') ? [k] : [])), hits } });
  }

  function scrollTo(to: number): void { const top = Math.max(0, Math.min(long - H, to)); if (top === scroll) return; from = null; scroll = top; call.page({ long, seen: H, top }); redraw(); }
  // ——— the hand: one finger, one pen ———
  const at = (e: PointerEvent): number[] => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.x) / view.k, (e.clientY - r.top - view.y + scroll) / view.k]; };
  const down = (e: PointerEvent): void => {
    if (pen || demo || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault();
    if (quiz) { const q = at(e), b = quiz.t.b, m = 26 / view.k; if (q[0] > b.x - m && q[0] < b.r + m && q[1] > b.y - m && q[1] < b.b + m) call.redo(); else leave(); return; }
    if (ans) { if (call.busy()) return; const was = document.createElement('canvas'); was.width = cv.width; was.height = cv.height; was.getContext('2d')!.drawImage(cv, 0, 0); ghost = { cv: was, t: 0 }; }
    else { call.quiet(); dots = []; lit = new Set(); from = null; }
    window.clearTimeout(timer); try { cv.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
    pen = { id: uid++, by: e.pointerId, p: [at(e)] }; redraw();
  };
  // (it. 1206, Julian: "once the hand is put down again, what was there goes, and the line that was begun stays") a finished page: the new line is the first of a
  // new sum. Only a real line does it, never a touch
  const fresh = (): void => {
    if (!pen || !ans) return; prev = { strokes, fixed, zoom }; if (ghost) ghost.t = performance.now();
    pen.p = pen.p.map(q => [q[0] * view.k + view.x, q[1] * view.k + view.y - scroll]);
    away(); strokes = []; fixed = {}; asked.clear(); from = null; fit(); look(); call.quiet(); call.fresh();
  };
  const move = (e: PointerEvent): void => { if (!pen || e.pointerId !== pen.by) return; const l = e.getCoalescedEvents?.() ?? []; for (const q of l.length ? l : [e]) { const p = at(q), z = pen.p[pen.p.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 1.6) pen.p.push(p); if (ans && lenOf(pen.p) * view.k > 12 * call.k) fresh(); } redraw(); };
  const up = (e: PointerEvent): void => { if (!pen || e.pointerId !== pen.by) return; if (ans) { pen = null; redraw(); return; } if (e.type === 'pointerup' && (letters() || shares()) && tiny(pen.p) && strokes.length) { const [q] = pen.p; strokes.push({ id: pen.id, p: [q, [q[0] + 0.8, q[1] + 0.8]] }); } // (it. 1214) a touch: the point of a decimal; when it stands by no number it goes again (`look`)
    else if (e.type === 'pointerup' && !tiny(pen.p)) { if (strokes.length) prev = null; strokes.push({ id: pen.id, p: pen.p }); } pen = null; put = performance.now(); redraw(); if (strokes.length) { window.clearTimeout(timer); timer = window.setTimeout(look, 260); } };
  const wheel = (e: WheelEvent): void => { if (long <= H + 1 || pen) return; e.preventDefault(); scrollTo(scroll + e.deltaY * (e.deltaMode === 1 ? 30 : 1)); };
  const still = (e: Event): void => e.preventDefault();
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchstart', still, { passive: false }); cv.addEventListener('touchmove', still, { passive: false }); cv.addEventListener('wheel', wheel, { passive: false });
  const ro = new ResizeObserver(size); ro.observe(cv); size(); tell();

  // (it. 1211) the demonstration's equation: 2x + 3 = 11, and under it x = 4 (or, not right, x = 5)
  const writeEq = async (what: string, off: () => boolean): Promise<void> => {
    if (!demo) return; const two = what === 'answer', bent = what === 'bent', frac = what === 'frac', long = what === 'paren' ? 610 : frac ? 400 : what === 'dec' ? 456 : what === 'pair' ? 488 : 528, k = Math.min((W - 48 * call.k) / long, (H - 28 * call.k) / 262, 1.1 * call.k), row: [string[], number, number][] = [[SHOW[2], 0, 0], [bent ? SHOW.bentX : SHOW.x, 92, 0], [bent ? SHOW.bentPlus : SHOW['+'], 178, 0], [SHOW[3], 262, 0], [bent ? SHOW.bentEq : SHOW['='], 356, 0], [SHOW.one, 446, 0], [what === 'odd' ? SHOW.seven : bent ? SHOW.bentOne : SHOW.one, 492, 0]], under = (n: string[]): [string[], number, number][] => [[SHOW.x, 262, 152], [SHOW['='], 356, 152], [n, 446, 152]];
    if (two) { away(); look(); redraw(); } else { away(); quiz = null; strokes = []; fixed = {}; asked.clear(); demo.odd = ''; fit(); look(); box0 = { x: Math.max(20 * call.k, (W - long * k) / 2), y: Math.max(14, (H - 262 * k) * 0.3), k }; }
    const o = box0, pace = calm.matches || what === 'ready' ? 0 : what === 'wrong' ? 6 : 12, list: [string[], number, number, number?][] = what === 'pair' ? [0, 1].flatMap((r): [string[], number, number][] => [[SHOW.x, 0, 152 * r], [r ? SHOW['−'] : SHOW['+'], 92, 152 * r], [SHOW.y, 176, 152 * r], [SHOW['='], 268, 152 * r], ...(r ? [[SHOW[4], 356, 152]] : [[SHOW.one, 356, 0], [SHOW[0], 404, 0]]) as [string[], number, number][]]) : what === 'dec' ? [[SHOW[0], 0, 0], [SHOW.dot, 86, 92], [SHOW[5], 112, 0], [SHOW.x, 200, 0], [SHOW['='], 286, 0], [SHOW[4], 376, 0]] : frac ? [[SHOW.one, 14, 0, 0.7], [SHOW.bar, 0, 84], [SHOW[2], 8, 98, 0.7], [SHOW.x, 96, 34], [SHOW['='], 184, 34], [SHOW[5], 284, 34]] : what === 'paren' ? [[SHOW[3], 0, 0], [SHOW.open, 88, 0], [SHOW.x, 124, 0], [SHOW['+'], 204, 0], [SHOW[2], 282, 0], [SHOW.close, 368, 0], [SHOW['='], 412, 0], [SHOW.one, 492, 0], [SHOW[2], 530, 0]] as [string[], number, number][] : two ? under(SHOW[4]) : what === 'wrong' ? [...row, ...under(SHOW[5])] : row;
    for (const [n, [ds, dx, dy, s = 1]] of list.entries()) for (const d of ds) {
      const p = cloud([line(d)], 24).map(q => [o.x + (q[0] * s + dx) * o.k, o.y + (q[1] * s + dy) * o.k]), id = uid++, held = { id, by: -1, p: [p[0]] }; if (what === 'odd' && n === 6) demo.odd = String(id);
      pen = held; for (const q of p.slice(1)) { if (off()) return; held.p.push([q[0], q[1]]); if (pace) { redraw(); await new Promise(r => setTimeout(r, pace)); } }
      if (off()) return; strokes.push({ id, p: held.p }); pen = null; if (pace) await new Promise(r => setTimeout(r, pace * 7));
    }
    if (off()) return; look(); redraw();
  };
  // (it. 1240) the demonstration's other divisions: 7 ÷ 2 = (something is left over), and a long one: 4, the arc and the line, 12
  const writeShare = async (what: 'rest' | 'long', off: () => boolean): Promise<void> => {
    const long1 = what === 'long', wide = long1 ? 300 : 330, tall = long1 ? 270 : 118, k = Math.min((W - 60 * call.k) / (wide + (long1 ? 0 : 330)), (H - 36 * call.k) / tall, 1.15 * call.k), o = { x: (W - (wide + (long1 ? 0 : 330)) * k) / 2, y: Math.max(14, (H - tall * k) * (long1 ? 0.12 : 0.3)) + (long1 ? 130 * k : 0) };
    away(); quiz = null; strokes = []; fixed = {}; asked.clear(); if (demo) demo.odd = ''; fit(); look(); redraw(); const pace = calm.matches ? 0 : 14;
    const list: [string[], number, number][] = long1 ? [[SHOW[4], 0, 0], [SHOW.arc, 102, -22], [SHOW.over, 110, -22], [SHOW.one, 146, 2], [SHOW[2], 196, 2]] : [[SHOW[7], 0, 0], [SHOW['÷'], 84, 0], [SHOW[2], 178, 0], [SHOW['='], 286, 0]];
    for (const [ds, dx, dy] of list) for (const d of ds) {
      const p = cloud([line(d)], 26).map(q => [o.x + (q[0] + dx) * k, o.y + (q[1] + dy) * k]), id = uid++, held = { id, by: -1, p: [p[0]] }; pen = held;
      for (const q of p.slice(1)) { if (off()) return; held.p.push([q[0], q[1]]); if (pace && d.length > 14) { redraw(); await new Promise(r => setTimeout(r, pace)); } }
      if (off()) return; strokes.push({ id, p: held.p }); pen = null; if (pace) await new Promise(r => setTimeout(r, pace * 9));
    }
    if (off()) return; look(); redraw();
  };
  const clear = (): void => { away(); prev = null; quiz = null; strokes = []; fixed = {}; asked.clear(); call.quiet(); fit(); look(); redraw(); };
  const pick = (s: string): void => { if (!quiz) return; const { t } = quiz, k = keyOf(t); fixed[k] = s; asked.add(k); if (!demo) teach(s, t.strokes); quiz = null; call.quiet(); look(); go(); };
  return {
    clear, pick, leave, scroll: scrollTo,
    undo: () => { if (ans) away(); else if (prev && strokes.length === 1) { ({ strokes, fixed, zoom } = prev); prev = null; } else strokes.pop(); call.quiet(); fit(); look(); redraw(); },
    star: () => { if (ans) clear(); else { look(); go(); } },
    glow: n => { const l = n === null ? [] : Array.isArray(n) ? n.flatMap(i => res.toks[i]?.by ?? []) : n < res.toks.length ? res.toks[n].by : n === res.toks.length ? res.same : res.mine; lit = new Set(l.flatMap(inkOf)); ans?.more?.forEach(m => { m.lit = false; }); redraw(); },
    light: l => { if (!ans?.more || !eq) return; const n = ans.base ?? 0, { eqs } = eq; lit = new Set(l.filter(i => i < n).flatMap(i => eqs[i].signs.flatMap(inkOf))); ans.more.forEach((m, i) => { m.lit = l.includes(n + i); }); redraw(); },
    neaten: way => { if (!ans || ans.go[way] !== null) return; ans.go[way] = performance.now(); if (ans.laid && !inLine) { const was = eye(); inLine = true; fit(); glideTo(was); } redraw(); },
    settled: () => !ans || calm.matches || (['better', 'other'] as const).every(w => ans!.go[w] === null || performance.now() - ans!.go[w]! >= ans!.long[w]),
    reveal: () => {
      if (!ans || ans.shown !== null) return; const a = ans; a.shown = performance.now(); after(calm.matches ? 0 : a.end, cheer);
      if (a.swap) after(calm.matches ? 0 : a.pause, () => { a.swapped = true; tell(); });
      tell(); redraw();
    },
    mark: (row, ok) => { if (!ans || !eq) return; eq.rows[row]?.flatMap(inkOf).forEach(id => ans!.marks!.set(id, ok ? 'ok' : 'no')); if (!ok) { ans.verdict = 'no'; eq.rows.slice(row + 1).flat().flatMap(inkOf).forEach(id => ans!.marks!.set(id, 'no')); } lit = new Set(); tell(); redraw(); },
    step: n => {
      if (!ans?.more) return; const a = ans, now = performance.now();
      if (n < 0) { if (a.shown !== null) return; a.shown = now; if (a.swap) after(calm.matches ? 0 : SWAP * 0.6, () => { a.swapped = true; tell(); }); if (a.right) after(calm.matches ? 0 : a.end, cheer); }
      else { const m = a.more![n]; if (!m || m.shown !== null) return; m.shown = now; if (n === a.more!.length - 1 && !a.flat) after(calm.matches ? 0 : m.end, cheer); }
      tell(); redraw();
    },
    finish: slow => { if (!ans?.more) return; const a = ans; let t = performance.now() + (slow ? 700 : 0); a.verdict = a.swap ? 'no' : a.verdict; if (a.shown === null) { a.shown = t; if (a.swap) { a.swapped = true; t += SWAP * 0.6; } if (a.right) after(calm.matches ? 0 : a.end, cheer); } for (const m of a.more!) { if (m.shown === null) m.shown = t; t = Math.max(t, m.shown + m.end) + (slow ? 1100 : 0); } if (a.more!.length) after(calm.matches ? 0 : t - performance.now(), cheer); tell(); redraw(); },
    judge: v => { if (!ans) return; ans.verdict = v; lit = new Set(); tell(); redraw(); },
    hint: () => {
      if (ans || quiz || pen || !res.items.length || res.eq) return; const S = Math.max(38, res.S), last = res.rows[res.rows.length - 1], b = boxOf((last.some(t => /\d/.test(t.s)) ? last.filter(t => /\d/.test(t.s)) : last).flatMap(t => t.strokes));
      if (res.column) { const all = boxOf(res.items.flatMap(t => t.strokes)); dots = [cloud([[[all.x - 4, all.b + S * 0.24], [all.r + 8, all.b + S * 0.24]]], 60)]; }
      else dots = written('=', endOf(b.cy, S) + S * 0.32, b.cy - S / 2, S, false, 0).lines.map(l => l.p);
      const m = boxOf(dots); if (m.r * view.k + view.x > W - 6 || m.b * view.k + view.y - scroll > H) dots = []; redraw();
    },
    name: (key, s) => { const t = res.items.find(x => keyOf(x) === key); if (!t) return; fixed[key] = s; teach(s, t.strokes); look(); },
    again: ink => {
      if (!quiz || !ink.length) return;
      // the new drawing takes the place of the old one, as big as its neighbours
      const { t } = quiz, big = ink.map(p => ({ id: uid++, p })), r = eq ? null : shares() && signs(ink, '0123456789R')[0]?.s === 'R' ? null : readSum(big, {}, many()), one = eq ? readOne(ink) : !r ? { s: 'R', near: ['R'], sure: true } : r.items.length === 1 && !(shares() && /[×−]/.test(r.items[0].s)) ? r.items[0] : null, a = boxOf(ink), S = Math.max(res.S, 30), k = one && /[+×−=]/.test(one.s) ? (S * 0.62) / Math.max(a.w, a.h) : (one?.s === 'x' ? 0.68 : 1) * Math.min(S / a.h, S / a.w);
      const put: Stroke[] = big.map(s => ({ id: s.id, p: s.p.map(q => [t.b.cx + (q[0] - a.cx) * k, t.b.cy + (q[1] - a.cy) * k]) })), i = strokes.findIndex(s => s.id === t.ids[0]);
      strokes = strokes.filter(s => !t.ids.includes(s.id)); strokes.splice(Math.max(0, i), 0, ...put); quiz = null; call.quiet();
      if (one?.sure) { fixed[keyOf({ ids: put.map(s => s.id) })] = one.s; fixed[keyOf({ ids: put.map(s => s.id).reverse() })] = one.s; look(); go(); redraw(); return; }
      look(); const near = signs(ink, `0123456789${shares() ? 'R' : times() ? '×' : '+'}=${eq ? 'xy' : ''}`).slice(0, 3).map(x => x.s), ls = put.map(s => s.p);
      question({ s: near[0], near, alts: near, d: 1, sure: false, ids: put.map(s => s.id), strokes: ls, b: boxOf(ls) }, near);
    },
    sum: () => { const [a, o, b] = res.toks; return !eq && ans?.shown && res.toks.length === 3 && a.n && b.n && res.sum !== null && res.sum >= BigInt(0) ? { op: o.o === '÷' ? '÷' : o.o === '×' ? '×' : o.o === '+' ? '+' : '−', a: a.n, b: b.n } : null; },
    digits: () => {
      const r = cv.getBoundingClientRect(), on = (l: Line): Line => l.map(q => [r.left + q[0] * view.k + view.x, r.top + q[1] * view.k + view.y - scroll]);
      return [0, 1].flatMap(of => (res.toks[of * 2]?.by ?? []).map(t => ({ s: t.s, of: of as 0 | 1, thick: Math.max(4, thickOf(W, H) * view.k), lines: (ans ? [...t.ids.flatMap(id => { const l = ans!.neat[id]?.to; return l ? [l] : []; }), ...ans.fresh.filter(f => f.id === t.ids[0]).map(f => f.p)] : t.strokes).map(on) })));
    },
    begin: () => { if (demo) return; prev = null; demo = { was: strokes, said: fixed, odd: '', zoom }; away(); quiz = null; strokes = []; fixed = {}; asked.clear(); fit(); look(); redraw(); },
    // (the demonstration writes, a stroke after the other, as big as the paper lets it)
    write: async what => {
      if (!demo) return; const me = ++writing, off = () => !demo || over || me !== writing; // (another part of the demonstration began: this hand stops)
      if (letters()) { await writeEq(what, off); return; }
      if (what === 'rest' || what === 'long') { await writeShare(what, off); return; }
      const op = call.op() as '+' | '−' | '×' | '÷', first = op === '+' ? 4 : 72, wide = first + 364, low = H < 360 * call.k, k = Math.min((W - 44 * call.k) / wide, low ? (H * 0.29) / 118 : (H - 40) / 118, 1.15 * call.k), sum = [[op !== '+' && what !== 'less' ? SHOW[3] : SHOW[1], 0], [what === 'bent' ? { '+': SHOW.bent, '−': SHOW.bentMinus, '×': SHOW.bentTimes, '÷': SHOW.bentShare }[op] : SHOW[op], first + 22], [what === 'odd' ? SHOW.seven : what === 'bent' ? SHOW.bentOne : what === 'less' ? SHOW[3] : SHOW.one, first + 118], [what === 'bent' ? SHOW.bentEq : SHOW['='], first + (what === 'less' ? 214 : 192)]] as [string[], number][];
      if (what === 'answer') { away(); look(); redraw(); } else { away(); quiz = null; strokes = []; fixed = {}; asked.clear(); demo.odd = ''; fit(); look(); box0 = { x: Math.max(24 * call.k, (W - wide * k) / 2), y: low ? 20 * call.k : Math.max(24, Math.min(H * 0.2, H - 112 * k)), k }; } // (a low paper: small and high up, the words under it)
      const o = box0, pace = calm.matches || what === 'ready' ? 0 : what === 'wrong' ? 7 : 15, good = op === '×' || op === '÷' ? SHOW[3] : SHOW[2], bad = op === '×' || op === '÷' ? SHOW[2] : SHOW[3], list = what === 'answer' ? [[good, first + 282] as [string[], number]] : what === 'wrong' ? [...sum, [bad, first + 282] as [string[], number]] : sum;
      for (const [n, [strokesOf, dx]] of list.entries()) for (const d of strokesOf) {
        const p = cloud([line(d)], 26).map(q => [o.x + (q[0] + dx) * o.k, o.y + q[1] * o.k]), id = uid++; if (what === 'odd' && n === 2) demo.odd = String(id);
        const held = { id, by: -1, p: [p[0]] }; pen = held;
        for (const q of p.slice(1)) { if (off()) return; held.p.push([q[0], q[1]]); if (pace) { redraw(); await new Promise(r => setTimeout(r, pace)); } }
        if (off()) return; strokes.push({ id, p: held.p }); pen = null; if (pace) await new Promise(r => setTimeout(r, pace * 9));
      }
      if (off()) return; look(); redraw();
    },
    written: () => !ans || calm.matches || (ans.more ? (!ans.lines.length || ans.shown !== null) && ans.more.every(m => m.shown !== null && performance.now() - m.shown > m.end) : ans.shown !== null && performance.now() - ans.shown > ans.end),
    ended: () => !!ans && ans.more ? ans.more.every(m => m.shown !== null && performance.now() - m.shown > m.end + 1300) && (ans.shown !== null || !ans.right) && (ans.more.length > 0 || performance.now() - (ans.shown ?? 0) > 1800) : !!ans && ans.shown !== null && performance.now() - ans.shown > ans.end + 1300,
    back: () => { if (!demo) return; const { was, said, zoom: z } = demo; demo = null; writing++; pen = null; away(); quiz = null; asked.clear(); strokes = was; fixed = said; zoom = z; fit(); look(); redraw(); },
    end: () => { over = true; drop(); window.clearTimeout(timer); cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); cv.removeEventListener('touchstart', still); cv.removeEventListener('touchmove', still); cv.removeEventListener('wheel', wheel); },
  };
}
