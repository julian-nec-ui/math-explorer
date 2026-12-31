// (it. 1172) Write it: the paper. The child's strokes, what is read from them, the circle round a sign that is not sure, the signs that become neat,
// the answer that writes itself. Everything is drawn on one canvas; the words, the cards and the keys are React's (WriteBoard.tsx)
import { boxOf, cloud, lenOf, line, signs, type Box, type Line } from './reader';
import { inkOf, readSum, thousands, type Said, type Sign, type Stroke } from './sums';
import { even, SLIDE, tidy, withCommas, written, type Drawn, type Room } from './neat';
import { remember, teach } from './ownSigns';
import type { Calls, Halt, Pad, Star } from './padKinds';
import { BITS, paintPaper, SWAP, thickOf, type Answer, type Asked, type Bit, type Paper, type View } from './paintPaper';
import { SHOW } from './showStrokes';

export type { Chip, Flying, Halt, Pad, Star, Told, Ui, Verdict } from './padKinds';

const keyOf = (t: { ids: number[] }): string => t.ids.join('.');
/** Multiplication: how many digits a number may have */
const MOST = 4;
export function createWritePad(cv: HTMLCanvasElement, call: Calls): Pad {
  remember();
  const g = cv.getContext('2d')!, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, view: View = { k: 1, x: 0, y: 0 }, /** (it. 1185) how small the writing has become while it was written: it never grows back until the page is clean */ zoom = 1, scroll = 0, long = 0, strokes: Stroke[] = [], pen: (Stroke & { by: number }) | null = null, uid = 1, fixed: Said = {}, res = readSum([]);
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
  const inked = (): Line[] => [...(inLine && ans ? [] : strokes.map(s => s.p)), ...(ans ? [...ans.lines.map(x => x.p), ...ans.fresh.map(f => f.p), ...Object.values(ans.neat).flatMap(n => (n.to ? [n.to] : []))] : [])];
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
    const was = eye(), b = boxOf(strokes.map(s => s.p)), S = Math.max(res.S, 30), m = 22 * call.k, right = b.r * view.k + view.x;
    const tight = right > W - m - 0.95 * S * view.k, under = (): number => b.b * view.k + view.y + (times() && res.eq ? 1.45 : 0.3) * S * view.k;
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
  const times = (): boolean => call.op() === '×';
  const doubt = (): Sign | undefined => (res.items.length > 2 ? res.items.find(t => !t.sure) : undefined);
  // (it. 1183) grade 1 knows no numbers under 0: such a sum gets no answer, the child is told
  const halt = (): Halt | null => {
    if (demo) return null; if (dim() > 2 || (res.state === 'odd' && !doubt() && res.items.length > 2)) return { why: 'unread', at: 0 };
    if (res.state !== 'ok' || doubt()) return null;
    if (times()) { const i = res.toks.findIndex(t => (t.n?.replace(/^0+(?=\d)/, '').length ?? 0) > MOST); return i >= 0 ? { why: 'long', at: i } : res.toks.length > 3 ? { why: 'many', at: 4 } : null; }
    let have = BigInt(res.toks[0].n!);
    for (let i = 1; i < res.toks.length; i += 2) { const n = BigInt(res.toks[i + 1].n!); if (res.toks[i].o === '+') have += n; else if (n > have) return { why: 'less', a: String(have), b: String(n), at: i + 1 }; else have -= n; } return null;
  };
  const dim = (): number => res.items.filter(t => !t.sure || (times() && t.s === '−')).length;
  const now = (): Star => (ans ? 'next' : halt() ? 'wait' : res.state !== 'ok' || !res.eq ? (doubt() && res.eq ? 'tell' : 'wait') : res.given !== null ? 'check' : 'tell');
  const tell = (): void => {
    const mine = new Set(ans?.verdict ? res.mine : []);
    call.ui({ chips: res.rows.flatMap((l, r) => l.map((t, i) => ({ s: t.s, sure: t.sure, key: keyOf(t), under: r > 0 && !i, comma: !!t.commas || (!!ans?.right && ans.verdict === 'ok' && !ans.swap && res.mine.includes(t) && thousands(res.mine.length, res.mine.indexOf(t))), like: t.alts.slice(0, 3), verdict: mine.has(t) ? ans!.verdict : null }))), state: res.state, eq: res.eq, column: res.column, any: strokes.length > 0, star: now(), swapped: !!ans?.swapped, ans: ans && ans.shown !== null && !ans.right ? ans.txt : null, quiz: quiz && quiz.near, halt: ans ? null : halt() });
  };
  const look = (): void => {
    window.clearTimeout(timer); res = readSum(strokes, fixed, times()); dots = []; lit = new Set();
    if (demo?.odd && !fixed[demo.odd]) { const t = res.items.find(x => keyOf(x) === demo!.odd); if (t) { t.s = '7'; t.near = ['7', '1']; t.sure = false; } }
    tell(); roomy();
  };
  const away = (): void => { drop(); bits = []; ans = null; inLine = false; lit = new Set(); dots = []; };
  const leave = (): void => { if (!quiz) return; quiz = null; call.quiet(); tell(); redraw(); };
  const question = (t: Sign, near = t.near): void => { quiz = { t, near, t0: performance.now() }; tell(); redraw(); call.ask(near); };
  const go = (): void => { const no = halt(); if (no) { call.halt(no); return; } if (res.state !== 'ok' && !doubt()) { call.missing(); return; } if (!res.eq) { call.missing(); return; } const t = res.items.find(x => !x.sure); if (t) question(t); else if (res.state === 'ok') answer(); else call.missing(); };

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
    if (res.sum === null) return;
    const txt = withCommas(String(res.sum)).replace('-', '−'), nice = tidy(res, t => asked.has(keyOf(t)), withCommas(String(res.sum)).replace('-', '−'), room()), { laid } = nice, S = laid?.S ?? Math.max(38, res.S), given = res.given === null ? null : String(res.given).replace('-', '−'), right = given !== null && res.given === res.sum;
    // (the line of a column is put right too)
    const { rule } = res, bar = rule && strokes.find(s => { const b = boxOf([s.p]); return b.x === rule.x && b.y === rule.y && b.r === rule.r; });
    if (rule && bar) { const from = even(bar.p), y = rule.cy, way = from[0][0] < from[from.length - 1][0] ? 1 : -1, n = from.length - 1; nice.neat[bar.id] = { way: 'better', at: 0, from, to: from.map((_, i) => [way > 0 ? rule.x + (rule.w * i) / n : rule.r - (rule.w * i) / n, y]) }; nice.long.better = Math.max(nice.long.better, SLIDE); if (rule.h > 0.12 * S && !nice.seen.better) nice.seen.better = 1; }
    let w: { lines: Drawn[]; end: number };
    if (laid && !right) w = written(txt, laid.x, laid.cy - S / 2, S, false, 100); // (after the sum brought in line)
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
    let below = false; if (!laid && !right && !res.rule && times() && w.lines.length) { const n = boxOf(w.lines.map(l => l.p)), all = boxOf(res.items.flatMap(t => t.strokes)); if (n.r * view.k + view.x > W - 22 * call.k) { below = true; w = written(txt, n.w > all.w ? all.x : all.r, all.b + S * 0.4, S, n.w <= all.w, 100); } }
    let swap = null as { dx: number; dy: number; off: number } | null;
    if (given !== null && !right && w.lines.length) { const m = nice.own ?? boxOf(res.mine.flatMap(t => t.strokes)), n = boxOf(w.lines.map(l => l.p)); swap = { dx: res.rule ? Math.max(...above().map(digits).map(b => b.r)) - n.r : m.x - n.x, dy: below ? m.cy - n.cy : 0, off: S * 0.85 + m.w * 0.4 }; }
    ans = { ...nice, lines: w.lines, pause: w.end + 700, end: w.end + (swap ? 700 + SWAP : 0), go: { better: null, other: null }, swap, swapped: false, txt, shown: null, verdict: null, right }; const old = eye(), top = scroll; inLine = false; fit(); scroll = laid ? Math.min(top, Math.max(0, long - H)) : Math.max(0, long - H); call.page({ long, seen: H, top: scroll }); glideTo(old); tell(); redraw();
    const n = res.toks.flatMap(k => (k.n !== undefined ? [Number(k.n)] : [])), plus = res.toks[1].o === '+', by = res.toks[1].o === '×';
    call.told({ says: res.toks.map(k => (k.n !== undefined ? k.n.replace(/^0+(?=\d)/, '') : k.o === '+' ? 'plus' : k.o === '×' ? 'times' : 'minus')), total: txt.replace(/,/g, ''), given, right, small: !by && n.length === 2 && n[0] <= 10 && n[1] <= 10 && n[0] + n[1] > 0 && (plus || n[1] <= n[0]) ? { a: n[0], b: n[1], plus } : null, seen: nice.seen, laid: !!laid });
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
  const up = (e: PointerEvent): void => { if (!pen || e.pointerId !== pen.by) return; if (ans) { pen = null; redraw(); return; } if (e.type === 'pointerup' && pen.p.length > 1 && lenOf(pen.p) > 6) { if (strokes.length) prev = null; strokes.push({ id: pen.id, p: pen.p }); } pen = null; redraw(); if (strokes.length) { window.clearTimeout(timer); timer = window.setTimeout(look, 260); } };
  const wheel = (e: WheelEvent): void => { if (long <= H + 1 || pen) return; e.preventDefault(); scrollTo(scroll + e.deltaY * (e.deltaMode === 1 ? 30 : 1)); };
  const still = (e: Event): void => e.preventDefault();
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchstart', still, { passive: false }); cv.addEventListener('touchmove', still, { passive: false }); cv.addEventListener('wheel', wheel, { passive: false });
  const ro = new ResizeObserver(size); ro.observe(cv); size(); tell();

  const clear = (): void => { away(); prev = null; quiz = null; strokes = []; fixed = {}; asked.clear(); call.quiet(); fit(); look(); redraw(); };
  const pick = (s: string): void => { if (!quiz) return; const { t } = quiz, k = keyOf(t); fixed[k] = s; asked.add(k); if (!demo) teach(s, t.strokes); quiz = null; call.quiet(); look(); go(); };
  return {
    clear, pick, leave, scroll: scrollTo,
    undo: () => { if (ans) away(); else if (prev && strokes.length === 1) { ({ strokes, fixed, zoom } = prev); prev = null; } else strokes.pop(); call.quiet(); fit(); look(); redraw(); },
    star: () => { if (ans) clear(); else { look(); go(); } },
    glow: n => { const l = n === null ? [] : n < res.toks.length ? res.toks[n].by : n === res.toks.length ? res.same : res.mine; lit = new Set(l.flatMap(inkOf)); redraw(); },
    neaten: way => { if (!ans || ans.go[way] !== null) return; ans.go[way] = performance.now(); if (ans.laid && !inLine) { const was = eye(); inLine = true; fit(); glideTo(was); } redraw(); },
    settled: () => !ans || calm.matches || (['better', 'other'] as const).every(w => ans!.go[w] === null || performance.now() - ans!.go[w]! >= ans!.long[w]),
    reveal: () => {
      if (!ans || ans.shown !== null) return; const a = ans; a.shown = performance.now(); after(calm.matches ? 0 : a.end, cheer);
      if (a.swap) after(calm.matches ? 0 : a.pause, () => { a.swapped = true; tell(); });
      tell(); redraw();
    },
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
      const { t } = quiz, big = ink.map(p => ({ id: uid++, p })), r = readSum(big, {}, times()), one = r.items.length === 1 ? r.items[0] : null, a = boxOf(ink), S = Math.max(res.S, 30), k = one && /[+×−=]/.test(one.s) ? (S * 0.62) / Math.max(a.w, a.h) : Math.min(S / a.h, S / a.w);
      const put: Stroke[] = big.map(s => ({ id: s.id, p: s.p.map(q => [t.b.cx + (q[0] - a.cx) * k, t.b.cy + (q[1] - a.cy) * k]) })), i = strokes.findIndex(s => s.id === t.ids[0]);
      strokes = strokes.filter(s => !t.ids.includes(s.id)); strokes.splice(Math.max(0, i), 0, ...put); quiz = null; call.quiet();
      if (one?.sure) { fixed[keyOf({ ids: put.map(s => s.id) })] = one.s; fixed[keyOf({ ids: put.map(s => s.id).reverse() })] = one.s; look(); go(); redraw(); return; }
      look(); const near = signs(ink, `0123456789${times() ? '×' : '+'}=`).slice(0, 3).map(x => x.s), ls = put.map(s => s.p);
      question({ s: near[0], near, alts: near, d: 1, sure: false, ids: put.map(s => s.id), strokes: ls, b: boxOf(ls) }, near);
    },
    sum: () => { const [a, o, b] = res.toks; return ans?.shown && res.toks.length === 3 && a.n && b.n && res.sum !== null && res.sum >= BigInt(0) ? { op: o.o === '×' ? '×' : o.o === '+' ? '+' : '−', a: a.n, b: b.n } : null; },
    digits: () => {
      const r = cv.getBoundingClientRect(), on = (l: Line): Line => l.map(q => [r.left + q[0] * view.k + view.x, r.top + q[1] * view.k + view.y - scroll]);
      return [0, 1].flatMap(of => (res.toks[of * 2]?.by ?? []).map(t => ({ s: t.s, of: of as 0 | 1, thick: Math.max(4, thickOf(W, H) * view.k), lines: (ans ? [...t.ids.flatMap(id => { const l = ans!.neat[id]?.to; return l ? [l] : []; }), ...ans.fresh.filter(f => f.id === t.ids[0]).map(f => f.p)] : t.strokes).map(on) })));
    },
    begin: () => { if (demo) return; prev = null; demo = { was: strokes, said: fixed, odd: '', zoom }; away(); quiz = null; strokes = []; fixed = {}; asked.clear(); fit(); look(); redraw(); },
    // (the demonstration writes, a stroke after the other, as big as the paper lets it)
    write: async what => {
      if (!demo) return; const me = ++writing, off = () => !demo || over || me !== writing; // (another part of the demonstration began: this hand stops)
      const op = call.op(), first = op === '+' ? 4 : 72, wide = first + 364, low = H < 360 * call.k, k = Math.min((W - 44 * call.k) / wide, low ? (H * 0.29) / 118 : (H - 40) / 118, 1.15 * call.k), sum = [[op !== '+' && what !== 'less' ? SHOW[3] : SHOW[1], 0], [what === 'bent' ? { '+': SHOW.bent, '−': SHOW.bentMinus, '×': SHOW.bentTimes }[op] : SHOW[op], first + 22], [what === 'odd' ? SHOW.seven : what === 'bent' ? SHOW.bentOne : what === 'less' ? SHOW[3] : SHOW.one, first + 118], [what === 'bent' ? SHOW.bentEq : SHOW['='], first + (what === 'less' ? 214 : 192)]] as [string[], number][];
      if (what === 'answer') { away(); look(); redraw(); } else { away(); quiz = null; strokes = []; fixed = {}; asked.clear(); demo.odd = ''; fit(); look(); box0 = { x: Math.max(24 * call.k, (W - wide * k) / 2), y: low ? 20 * call.k : Math.max(24, Math.min(H * 0.2, H - 112 * k)), k }; } // (a low paper: small and high up, the words under it)
      const o = box0, pace = calm.matches || what === 'ready' ? 0 : what === 'wrong' ? 7 : 15, good = op === '×' ? SHOW[3] : SHOW[2], bad = op === '×' ? SHOW[2] : SHOW[3], list = what === 'answer' ? [[good, first + 282] as [string[], number]] : what === 'wrong' ? [...sum, [bad, first + 282] as [string[], number]] : sum;
      for (const [n, [strokesOf, dx]] of list.entries()) for (const d of strokesOf) {
        const p = cloud([line(d)], 26).map(q => [o.x + (q[0] + dx) * o.k, o.y + q[1] * o.k]), id = uid++; if (what === 'odd' && n === 2) demo.odd = String(id);
        const held = { id, by: -1, p: [p[0]] }; pen = held;
        for (const q of p.slice(1)) { if (off()) return; held.p.push([q[0], q[1]]); if (pace) { redraw(); await new Promise(r => setTimeout(r, pace)); } }
        if (off()) return; strokes.push({ id, p: held.p }); pen = null; if (pace) await new Promise(r => setTimeout(r, pace * 9));
      }
      if (off()) return; look(); redraw();
    },
    written: () => !ans || calm.matches || (ans.shown !== null && performance.now() - ans.shown > ans.end),
    ended: () => !!ans && ans.shown !== null && performance.now() - ans.shown > ans.end + 1300,
    back: () => { if (!demo) return; const { was, said, zoom: z } = demo; demo = null; writing++; pen = null; away(); quiz = null; asked.clear(); strokes = was; fixed = said; zoom = z; fit(); look(); redraw(); },
    end: () => { over = true; drop(); window.clearTimeout(timer); cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); cv.removeEventListener('touchstart', still); cv.removeEventListener('touchmove', still); cv.removeEventListener('wheel', wheel); },
  };
}
