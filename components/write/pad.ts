// (it. 1172) Write it: the paper. The child's strokes, what is read from them, the circle round a sign that is not sure, the signs that become neat,
// the answer that writes itself. Everything is drawn on one canvas; the words, the cards and the keys are React's (WriteBoard.tsx)
import { boxOf, cloud, learn, lenOf, line, signs, type Box, type Line } from './reader';
import { lineOf, readSum, type Said, type Sign, type Stroke, type Sum } from './sums';
import type { Shown } from './ctl';
import { even, SLIDE, tidy, written, type Drawn, type Tidy, type Way } from './neat';

export type Chip = { s: string; sure: boolean; key: string; /** the first of the row under */ under: boolean; like: string[]; /** the child's own answer, looked at */ verdict: Verdict };
export type Verdict = 'ok' | 'no' | null;
/** what the star does now: nothing yet (something is missing), says how much it is, checks the child's answer, a new page */
export type Star = 'wait' | 'tell' | 'check' | 'next';
export type Ui = { chips: Chip[]; state: Sum['state']; /** its = (or the line of a column) is there */ eq: boolean; column: boolean; any: boolean; star: Star; /** the answer, once it is written */ ans: string | null; /** the wrong one is gone, the right one in its place */ swapped: boolean; quiz: string[] | null };
/** a sum to be said: its numbers and signs in order; the child's answer, if there is one */
export type Told = { says: string[]; total: string; given: string | null; right: boolean; /** two numbers up to ten: counted with balls */ small: { a: number; b: number; plus: boolean } | null; /** (it. 1175) signs put right: how many of the child's own slide into their neat form, how many are written in another way */ seen: Record<Way, number> };
export type Pad = {
  undo: () => void; clear: () => void; star: () => void; pick: (s: string) => void; leave: () => void;
  /** the child says what a sign is; the sign asked about, drawn once more */
  name: (key: string, s: string) => void; again: (ink: Line[]) => void;
  /** while a sum is said: the n-th of its numbers and signs lights up (the = and the child's answer after them; null: none); the answer is written; the child's one is right or not */
  glow: (n: number | null) => void; /** its signs are put right, one after the other */ neaten: (way: Way) => void; /** … and that is over */ settled: () => boolean; reveal: () => void; judge: (v: Verdict) => void;
  /** the missing =, or line, dotted on the paper */
  hint: () => void;
  /** two numbers and a sign: what Explain to Me can start with */
  sum: () => { op: '+' | '−'; a: string; b: string } | null;
  begin: () => void; write: (what: Shown) => Promise<void>; ended: () => boolean; back: () => void;
  end: () => void;
};
type Calls = { /** px per rem / 16 */ k: number; /** Subtraction */ minus: () => boolean; ui: (u: Ui) => void; /** the voice */ ask: (near: string[]) => void; told: (t: Told) => void; quiet: () => void; /** the star was pressed too early */ missing: () => void; /** the circled sign itself was pressed */ redo: () => void };

const INK = '#ffffff', LIT = '#ffd45e', NO = '#ff86ac', OK = '#46e08a', BLUE = '#45d0ff', RULE = '#1d2938', AMBER = '#ffc24d', BITS = [OK, BLUE, '#ffa552', '#ffc93c', '#ff86ac'];
const KEY = 'math-explorer-write-signs';
// the child's own way of writing a sign, kept on this device only
let own: [string, Line[]][] | null = null;
const remember = (): void => { if (own) return; own = []; try { (JSON.parse(localStorage.getItem(KEY) ?? '[]') as [string, Line[]][]).forEach(([s, l]) => { own!.push([s, l]); learn(s, l); }); } catch { /* storage unavailable */ } };
const teach = (s: string, l: Line[]): void => {
  if (l.length === 1 && lineOf(l[0])) return; // (a plain line says nothing about the hand)
  learn(s, l); own!.push([s, l.map(p => p.filter((_, i) => i % 2 === 0 || i === p.length - 1).map(q => [Math.round(q[0]), Math.round(q[1])]))]); if (own!.length > 60) own!.shift();
  try { localStorage.setItem(KEY, JSON.stringify(own)); } catch { /* storage unavailable */ }
};
const ease = (t: number): number => 1 - (1 - t) ** 3;
const glide = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), SWAP = 1000;
const keyOf = (t: { ids: number[] }): string => t.ids.join('.');
// the demonstration's sums: 1 + 1 = 2 (3 − 1 = 2), its second 1 clear, or with a roof so flat that it could be a 7
const SHOW = { 1: ['M4 0 L0 100'], 3: ['M4 12 C24 -8 74 -4 68 24 C64 42 40 46 26 46 C54 44 82 56 74 80 C66 106 18 102 0 86'], '+': ['M2 52 C24 48 44 50 62 48', 'M32 20 C30 42 32 66 30 84'], '−': ['M4 52 C24 48 44 50 60 48'], bent: ['M6 34 L58 66', 'M47 20 L18 84'], bentMinus: ['M4 38 L60 62'], bentOne: ['M28 0 L2 100'], bentEq: ['M0 42 L56 27', 'M8 66 L50 60'], one: ['M0 28 L27 0 L25 102'], seven: ['M0 16 L46 0 L30 102'], '=': ['M0 34 C20 30 36 36 56 30', 'M4 60 C22 58 40 64 58 58'], 2: ['M4 24 C10 -6 72 -8 72 26 C72 50 30 72 0 100 L78 100'] };

export function createWritePad(cv: HTMLCanvasElement, call: Calls): Pad {
  remember();
  const g = cv.getContext('2d')!, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, view = { k: 1, x: 0, y: 0 }, strokes: Stroke[] = [], pen: (Stroke & { by: number }) | null = null, uid = 1, fixed: Said = {}, res = readSum([]);
  /** `shown`: from when its answer is being written; `verdict`: the child's own answer */
  let ans: (Tidy & { lines: Drawn[]; txt: string; pause: number; shown: number | null; verdict: Verdict; right: boolean; end: number; go: Record<Way, number | null>; /** a wrong answer slides away to the left, the right one into its place: how far this one goes */ swap: { dx: number; dy: number; off: number } | null; swapped: boolean }) | null = null, quiz: { t: Sign; near: string[]; t0: number } | null = null;
  /** the paper as it was before it became smaller: it gets there softly */ let from = null as { k: number; x: number; y: number; t: number } | null;
  let writing = 0, lit = new Set<number>(), dots: Line[] = [], box0 = { x: 0, y: 0, k: 1 };
  let bits: { t: number; life: number; x: number; y: number; vx: number; vy: number; a: number; w: number; s: number; c: string }[] = [], raf = 0, over = false, timer = 0, demo: { was: Stroke[]; said: Said; odd: string } | null = null;
  const asked = new Set<string>(), later = new Set<number>();
  const after = (ms: number, f: () => void): void => { const id = window.setTimeout(() => { later.delete(id); f(); }, ms); later.add(id); };
  const drop = (): void => { later.forEach(window.clearTimeout); later.clear(); };

  // ——— the paper holds everything written: smaller only when it must be (a turned phone, a long answer) ———
  const fit = (): void => {
    const l = [...strokes.map(s => s.p), ...(ans ? [...ans.lines.map(x => x.p), ...ans.fresh.map(f => f.p), ...Object.values(ans.neat).flatMap(n => (n.to ? [n.to] : []))] : [])];
    if (!l.length) { view = { k: 1, x: 0, y: 0 }; return; }
    const b = boxOf(l), m = 22 * call.k, k = Math.min(1, (W - 2 * m) / Math.max(b.w, 1), (H - 2 * m) / Math.max(b.h, 1)), put = (a: number, w: number, z: number) => (a * k < m ? m - a * k : (a + w) * k > z - m ? z - m - (a + w) * k : 0);
    view = { k, x: put(b.x, b.w, W), y: put(b.y, b.h, H) };
  };
  const size = (): void => { const d = Math.min(window.devicePixelRatio || 1, 3); W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); fit(); draw(); };
  const thick = (): number => Math.max(5, Math.min(9, Math.min(W, H) / 62));
  const path = (p: Line, part = 1): void => {
    const n = Math.max(1, Math.ceil(p.length * part)); g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    if (n < 3) { for (let i = 1; i < n; i++) g.lineTo(p[i][0], p[i][1]); if (n === 1) g.lineTo(p[0][0] + 0.1, p[0][1]); }
    else { for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[n - 1][0], p[n - 1][1]); }
    g.stroke();
  };
  const redraw = (): void => { if (!raf && !over) raf = requestAnimationFrame(draw); };
  function draw(): void {
    raf = 0; const now = performance.now(), since = (at: number, long: number) => (calm.matches ? 1 : Math.max(0, Math.min(1, (now - at) / long))); let more = false; g.clearRect(0, 0, W, H);
    const row = Math.max(64, Math.min(110 * call.k, H / 4)); g.strokeStyle = RULE; g.lineWidth = 2; for (let y = row; y < H - 12; y += row) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const tv = from ? since(from.t, 650) : 1, m = (a: number, b: number) => a + (b - a) * glide(tv), v = from && tv < 1 ? { k: m(from.k, view.k), x: m(from.x, view.x), y: m(from.y, view.y) } : view; if (tv < 1) more = true; else from = null;
    g.save(); g.translate(v.x, v.y); g.scale(v.k, v.k); g.lineCap = g.lineJoin = 'round'; g.lineWidth = thick(); g.strokeStyle = INK;
    const a = ans, mine = new Set(a ? res.mine.flatMap(t => t.ids) : []), paint = (id: number) => (lit.has(id) ? LIT : a?.verdict && mine.has(id) ? (a.verdict === 'ok' ? OK : NO) : INK);
    // (it. 1175, Julian) the wrong answer: once the right one is written, it slides away to the left and is gone, the right one slides into its place
    const sw = a?.swap && a.shown !== null ? since(a.shown + a.pause, SWAP) : 0, gone = a?.swap && sw > 0 ? { x: a.swap.off * glide(sw), alpha: Math.max(0, 1 - sw * 1.75) } : null; if (a?.swap && a.shown !== null && sw < 1) more = true;
    for (const s of strokes) {
      const own = paint(s.id); g.strokeStyle = own; g.lineWidth = thick() * (lit.has(s.id) ? 1.35 : 1);
      const z = a?.neat[s.id]; if (!a || !z) { path(s.p); continue; }
      const go = a.go[z.way]; if (go === null) { path(s.p); continue; }
      const t = since(go + z.at, z.to ? SLIDE : 420), e = z.to ? glide(t) : ease(t); if (t < 1) more = true;
      g.strokeStyle = t > 0 && t < 1 ? BLUE : own; if (gone && mine.has(s.id)) g.globalAlpha = gone.alpha;
      const x = gone && mine.has(s.id) ? gone.x : 0; if (gone && mine.has(s.id) && !gone.alpha) { g.globalAlpha = 1; continue; }
      if (z.from && z.to) { const { to } = z; path(z.from.map((q, i) => [q[0] + (to[i][0] - q[0]) * e - x, q[1] + (to[i][1] - q[1]) * e])); } else { g.globalAlpha = 1 - e; path(s.p); }
      g.globalAlpha = 1;
    }
    g.strokeStyle = INK; g.lineWidth = thick();
    if (a) for (const l of a.fresh) {
      const go = a.go[l.way]; if (go === null) continue;
      const t = since(go + l.at, l.for), out = gone && mine.has(l.id) ? gone : null; if (t < 1) more = true; if (t <= 0 || out?.alpha === 0) continue;
      g.strokeStyle = t < 1 ? BLUE : paint(l.id); g.lineWidth = thick() * (lit.has(l.id) ? 1.35 : 1); g.globalAlpha = out?.alpha ?? 1; path(out ? l.p.map(q => [q[0] - out.x, q[1]]) : l.p, t); g.globalAlpha = 1;
    }
    g.strokeStyle = INK; g.lineWidth = thick();
    if (pen) path(pen.p);
    // the circle round the sign asked about, drawn as by a pencil
    if (quiz) {
      const b = boxOf(quiz.t.strokes), rx = Math.max(26, (b.w / 2) * view.k + 15) / view.k, ry = Math.max(26, (b.h / 2) * view.k + 15) / view.k, t = since(quiz.t0, 650), n = Math.max(2, Math.round(52 * ease(t))); if (t < 1) more = true;
      g.strokeStyle = AMBER; g.lineWidth = Math.max(4, thick() * 0.72) / view.k; g.beginPath();
      for (let i = 0; i <= n; i++) { const an = -1.9 + (i / 52) * 6.75, w = 1 + 0.05 * (i / 52), x = b.cx + Math.cos(an) * rx * w, y = b.cy + Math.sin(an) * ry * w; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke(); g.lineWidth = thick();
    }
    // the wrong answer crossed, softly; the right one written by the board
    if (a?.verdict === 'no' && res.mine.length) { const b = boxOf(res.mine.flatMap(t => t.strokes)), x = gone?.x ?? 0; g.globalAlpha = gone?.alpha ?? 1; g.strokeStyle = NO; g.lineWidth = thick() * 0.8; path([[b.x - 8 - x, b.cy + 6], [b.r + 8 - x, b.cy - 6]]); g.lineWidth = thick(); g.globalAlpha = 1; }
    if (dots.length) { g.strokeStyle = LIT; g.globalAlpha = calm.matches ? 0.75 : 0.5 + 0.35 * Math.sin(now / 260); g.setLineDash([1, thick() * 2]); dots.forEach(p => path(p)); g.setLineDash([]); g.globalAlpha = 1; more = !calm.matches; }
    if (a && a.shown !== null) { const from = a.shown; g.save(); if (a.swap && sw > 0) g.translate(a.swap.dx * glide(sw), a.swap.dy * glide(sw)); g.strokeStyle = OK; for (const l of a.lines) { const t = since(from + l.at, l.for); if (t < 1) more = true; if (t > 0) path(l.p, t); } g.restore(); }
    g.restore();
    bits = bits.filter(b => now - b.t < b.life);
    for (const b of bits) { const t = (now - b.t) / 1000; g.save(); g.globalAlpha = Math.min(1, (b.life / 1000 - t) * 2); g.translate(b.x + b.vx * t, b.y + b.vy * t + 330 * t * t); g.rotate(b.a + b.w * t); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.5); g.restore(); }
    if (more || bits.length) redraw();
  }

  // ——— what is read ———
  const doubt = (): Sign | undefined => (res.items.length > 2 ? res.items.find(t => !t.sure) : undefined);
  const now = (): Star => (ans ? 'next' : res.state !== 'ok' || !res.eq ? (doubt() && res.eq ? 'tell' : 'wait') : res.given !== null ? 'check' : 'tell');
  const tell = (): void => {
    const mine = new Set(ans?.verdict ? res.mine : []);
    call.ui({ chips: res.rows.flatMap((l, r) => l.map((t, i) => ({ s: t.s, sure: t.sure, key: keyOf(t), under: r > 0 && !i, like: t.alts.slice(0, 3), verdict: mine.has(t) ? ans!.verdict : null }))), state: res.state, eq: res.eq, column: res.rows.length > 1, any: strokes.length > 0, star: now(), swapped: !!ans?.swapped, ans: ans && ans.shown !== null && !ans.right ? ans.txt : null, quiz: quiz && quiz.near });
  };
  const look = (): void => {
    window.clearTimeout(timer); res = readSum(strokes, fixed); dots = [];
    if (demo?.odd && !fixed[demo.odd]) { const t = res.items.find(x => keyOf(x) === demo!.odd); if (t) { t.s = '7'; t.near = ['7', '1']; t.sure = false; } }
    tell();
  };
  const away = (): void => { drop(); bits = []; ans = null; lit = new Set(); dots = []; };
  const leave = (): void => { if (!quiz) return; quiz = null; call.quiet(); tell(); redraw(); };
  const question = (t: Sign, near = t.near): void => { quiz = { t, near, t0: performance.now() }; tell(); redraw(); call.ask(near); };
  const go = (): void => { if (res.state !== 'ok' && !doubt()) { call.missing(); return; } if (!res.eq) { call.missing(); return; } const t = res.items.find(x => !x.sure); if (t) question(t); else if (res.state === 'ok') answer(); else call.missing(); };

  const cheer = (): void => {
    if (calm.matches) return;
    const b: Box = boxOf(ans?.lines.length ? ans.lines.map(l => l.p) : strokes.map(s => s.p)), x = (b.cx + (ans?.swap?.dx ?? 0)) * view.k + view.x, y = (b.cy + (ans?.swap?.dy ?? 0)) * view.k + view.y, now = performance.now();
    for (let i = 0; i < 34; i++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 210; bits.push({ t: now, life: 900 + Math.random() * 500, x: x + Math.cos(a) * (b.w * view.k * 0.6 + 26), y: y + Math.sin(a) * (b.h * view.k * 0.6 + 26), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, a, w: 8 * (Math.random() - 0.5), s: 7 + Math.random() * 6, c: BITS[i % 5] }); }
    redraw();
  };
  const digits = (l: Sign[]): Box => boxOf(l.filter(t => /\d/.test(t.s)).flatMap(t => t.strokes));
  // (a column: what is under its line is the child's answer)
  const above = (): Sign[][] => { const { rule } = res; return rule ? res.rows.filter(l => l.some(t => t.b.cy < rule.cy)) : res.rows; };
  // everything is read: the answer is made ready, and the board (WriteBoard.tsx) says the sum: `glow`, `judge`, `reveal` at its words
  function answer(): void {
    if (res.sum === null) return;
    const txt = String(res.sum).replace('-', '−'), S = Math.max(38, res.S), nice = tidy(res, t => asked.has(keyOf(t))), given = res.given === null ? null : String(res.given).replace('-', '−'), right = given !== null && res.given === res.sum;
    // (the line of a column is put right too)
    const { rule } = res, bar = rule && strokes.find(s => { const b = boxOf([s.p]); return b.x === rule.x && b.y === rule.y && b.r === rule.r; });
    if (rule && bar) { const from = even(bar.p), y = rule.cy, way = from[0][0] < from[from.length - 1][0] ? 1 : -1, n = from.length - 1; nice.neat[bar.id] = { way: 'better', at: 0, from, to: from.map((_, i) => [way > 0 ? rule.x + (rule.w * i) / n : rule.r - (rule.w * i) / n, y]) }; nice.long.better = Math.max(nice.long.better, SLIDE); if (rule.h > 0.12 * S && !nice.seen.better) nice.seen.better = 1; }
    let w: { lines: Drawn[]; end: number };
    if (right) { // a tick after the child's own answer
      const b = boxOf(res.mine.flatMap(t => t.strokes)), x = b.r + S * 0.45, y = b.cy - S * 0.3, p = [[x, y + S * 0.34], [x + S * 0.24, y + S * 0.6], [x + S * 0.72, y]]; w = { lines: [{ p: cloud([p], 40), at: 60, for: 420 }], end: 480 };
    } else if (res.rule && !res.mine.length) { // in a column: its last digit under the last ones
      w = written(txt, Math.max(...above().map(digits).map(b => b.r)), res.rule.b + S * 0.26, S, true, 100);
    } else {
      const b = res.rule ? digits(res.mine) : digits(res.rows[res.rows.length - 1]); w = written(txt, Math.max(...(res.rule ? res.mine : res.items).map(i => i.b.r)) + S * (given === null ? 0.32 : 0.55), b.cy - S / 2, S, false, 100);
    }
    let swap = null as { dx: number; dy: number; off: number } | null;
    if (given !== null && !right && w.lines.length) { const m = boxOf(res.mine.flatMap(t => t.strokes)), n = boxOf(w.lines.map(l => l.p)); swap = { dx: res.rule ? Math.max(...above().map(digits).map(b => b.r)) - n.r : m.x - n.x, dy: 0, off: S * 0.85 + m.w * 0.4 }; }
    ans = { ...nice, lines: w.lines, pause: w.end + 700, end: w.end + (swap ? 700 + SWAP : 0), go: { better: null, other: null }, swap, swapped: false, txt, shown: null, verdict: null, right }; const old = view; fit(); if (old.k !== view.k || old.x !== view.x || old.y !== view.y) from = { ...old, t: performance.now() }; tell(); redraw();
    const n = res.toks.flatMap(k => (k.n !== undefined ? [Number(k.n)] : [])), plus = res.toks[1].o === '+';
    call.told({ says: res.toks.map(k => (k.n !== undefined ? k.n.replace(/^0+(?=\d)/, '') : k.o === '+' ? 'plus' : 'minus')), total: txt, given, right, small: n.length === 2 && n[0] <= 10 && n[1] <= 10 && n[0] + n[1] > 0 && (plus || n[1] <= n[0]) ? { a: n[0], b: n[1], plus } : null, seen: nice.seen });
  }

  // ——— the hand: one finger, one pen ———
  const at = (e: PointerEvent): number[] => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.x) / view.k, (e.clientY - r.top - view.y) / view.k]; };
  const down = (e: PointerEvent): void => {
    if (pen || demo || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault();
    if (quiz) { const q = at(e), b = quiz.t.b, m = 26 / view.k; if (q[0] > b.x - m && q[0] < b.r + m && q[1] > b.y - m && q[1] < b.b + m) call.redo(); else leave(); return; }
    call.quiet(); dots = []; if (ans) { away(); look(); }
    window.clearTimeout(timer); try { cv.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
    pen = { id: uid++, by: e.pointerId, p: [at(e)] }; redraw();
  };
  const move = (e: PointerEvent): void => { if (!pen || e.pointerId !== pen.by) return; const l = e.getCoalescedEvents?.() ?? []; for (const q of l.length ? l : [e]) { const p = at(q), z = pen.p[pen.p.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 1.6) pen.p.push(p); } redraw(); };
  const up = (e: PointerEvent): void => { if (!pen || e.pointerId !== pen.by) return; if (e.type === 'pointerup' && pen.p.length > 1 && lenOf(pen.p) > 6) strokes.push({ id: pen.id, p: pen.p }); pen = null; redraw(); if (strokes.length) { window.clearTimeout(timer); timer = window.setTimeout(look, 260); } };
  const still = (e: Event): void => e.preventDefault();
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchstart', still, { passive: false }); cv.addEventListener('touchmove', still, { passive: false });
  const ro = new ResizeObserver(size); ro.observe(cv); size(); tell();

  const clear = (): void => { away(); quiz = null; strokes = []; fixed = {}; asked.clear(); call.quiet(); fit(); look(); redraw(); };
  const pick = (s: string): void => { if (!quiz) return; const { t } = quiz, k = keyOf(t); fixed[k] = s; asked.add(k); if (!demo) teach(s, t.strokes); quiz = null; call.quiet(); look(); go(); };
  return {
    clear, pick, leave,
    undo: () => { if (ans) away(); else strokes.pop(); call.quiet(); fit(); look(); redraw(); },
    star: () => { if (ans) clear(); else { look(); go(); } },
    glow: n => { const l = n === null ? [] : n < res.toks.length ? res.toks[n].by : n === res.toks.length ? res.same : res.mine; lit = new Set(l.flatMap(t => t.ids)); redraw(); },
    neaten: way => { if (!ans || ans.go[way] !== null) return; ans.go[way] = performance.now(); redraw(); },
    settled: () => !ans || calm.matches || (['better', 'other'] as const).every(w => ans!.go[w] === null || performance.now() - ans!.go[w]! >= ans!.long[w]),
    reveal: () => {
      if (!ans || ans.shown !== null) return; const a = ans; a.shown = performance.now(); after(calm.matches ? 0 : a.end, cheer);
      if (a.swap) after(calm.matches ? 0 : a.pause, () => { a.swapped = true; tell(); });
      tell(); redraw();
    },
    judge: v => { if (!ans) return; ans.verdict = v; lit = new Set(); tell(); redraw(); },
    hint: () => {
      if (ans || quiz || pen || !res.items.length || res.eq) return; const S = Math.max(38, res.S), b = digits(res.rows[res.rows.length - 1]);
      if (res.rows.length > 1) { const all = boxOf(res.items.flatMap(t => t.strokes)); dots = [cloud([[[all.x - 4, all.b + S * 0.24], [all.r + 8, all.b + S * 0.24]]], 60)]; }
      else dots = written('=', Math.max(...res.items.map(t => t.b.r)) + S * 0.32, b.cy - S / 2, S, false, 0).lines.map(l => l.p);
      const m = boxOf(dots); if (m.r * view.k + view.x > W - 6) dots = []; redraw();
    },
    name: (key, s) => { const t = res.items.find(x => keyOf(x) === key); if (!t) return; fixed[key] = s; teach(s, t.strokes); look(); },
    again: ink => {
      if (!quiz || !ink.length) return;
      // the new drawing takes the place of the old one, as big as its neighbours
      const { t } = quiz, big = ink.map(p => ({ id: uid++, p })), r = readSum(big), one = r.items.length === 1 ? r.items[0] : null, a = boxOf(ink), S = Math.max(res.S, 30), k = one && /[+−=]/.test(one.s) ? (S * 0.62) / Math.max(a.w, a.h) : Math.min(S / a.h, S / a.w);
      const put: Stroke[] = big.map(s => ({ id: s.id, p: s.p.map(q => [t.b.cx + (q[0] - a.cx) * k, t.b.cy + (q[1] - a.cy) * k]) })), i = strokes.findIndex(s => s.id === t.ids[0]);
      strokes = strokes.filter(s => !t.ids.includes(s.id)); strokes.splice(Math.max(0, i), 0, ...put); quiz = null; call.quiet();
      if (one?.sure) { fixed[keyOf({ ids: put.map(s => s.id) })] = one.s; fixed[keyOf({ ids: put.map(s => s.id).reverse() })] = one.s; look(); go(); redraw(); return; }
      look(); const near = signs(ink, '0123456789+=').slice(0, 3).map(x => x.s), ls = put.map(s => s.p);
      question({ s: near[0], near, alts: near, d: 1, sure: false, ids: put.map(s => s.id), strokes: ls, b: boxOf(ls) }, near);
    },
    sum: () => { const [a, o, b] = res.toks; return ans?.shown && res.toks.length === 3 && a.n && b.n && res.sum !== null && res.sum >= BigInt(0) ? { op: o.o === '+' ? '+' : '−', a: a.n, b: b.n } : null; },
    begin: () => { if (demo) return; demo = { was: strokes, said: fixed, odd: '' }; away(); quiz = null; strokes = []; fixed = {}; asked.clear(); fit(); look(); redraw(); },
    // (the demonstration writes, a stroke after the other, as big as the paper lets it)
    write: async what => {
      if (!demo) return; const me = ++writing, off = () => !demo || over || me !== writing; // (another part of the demonstration began: this hand stops)
      const first = call.minus() ? 72 : 4, wide = first + 364, low = H < 360 * call.k, k = Math.min((W - 44 * call.k) / wide, low ? (H * 0.29) / 118 : (H - 40) / 118, 1.15 * call.k), sum = [[call.minus() ? SHOW[3] : SHOW[1], 0], [what === 'bent' ? (call.minus() ? SHOW.bentMinus : SHOW.bent) : call.minus() ? SHOW['−'] : SHOW['+'], first + 22], [what === 'odd' ? SHOW.seven : what === 'bent' ? SHOW.bentOne : SHOW.one, first + 118], [what === 'bent' ? SHOW.bentEq : SHOW['='], first + 192]] as [string[], number][];
      if (what === 'answer') { away(); look(); redraw(); } else { away(); quiz = null; strokes = []; fixed = {}; asked.clear(); demo.odd = ''; fit(); look(); box0 = { x: Math.max(24 * call.k, (W - wide * k) / 2), y: low ? 20 * call.k : Math.max(24, Math.min(H * 0.2, H - 112 * k)), k }; } // (a low paper: small and high up, the words under it)
      const o = box0, pace = calm.matches || what === 'ready' ? 0 : what === 'wrong' ? 7 : 15, list = what === 'answer' ? [[SHOW[2], first + 282] as [string[], number]] : what === 'wrong' ? [...sum, [SHOW[3], first + 282] as [string[], number]] : sum;
      for (const [n, [strokesOf, dx]] of list.entries()) for (const d of strokesOf) {
        const p = cloud([line(d)], 26).map(q => [o.x + (q[0] + dx) * o.k, o.y + q[1] * o.k]), id = uid++; if (what === 'odd' && n === 2) demo.odd = String(id);
        const held = { id, by: -1, p: [p[0]] }; pen = held;
        for (const q of p.slice(1)) { if (off()) return; held.p.push([q[0], q[1]]); if (pace) { redraw(); await new Promise(r => setTimeout(r, pace)); } }
        if (off()) return; strokes.push({ id, p: held.p }); pen = null; if (pace) await new Promise(r => setTimeout(r, pace * 9));
      }
      if (off()) return; look(); redraw();
    },
    ended: () => !!ans && ans.shown !== null && performance.now() - ans.shown > ans.end + 1300,
    back: () => { if (!demo) return; const { was, said } = demo; demo = null; writing++; pen = null; away(); quiz = null; asked.clear(); strokes = was; fixed = said; fit(); look(); redraw(); },
    end: () => { over = true; drop(); window.clearTimeout(timer); cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); cv.removeEventListener('touchstart', still); cv.removeEventListener('touchmove', still); },
  };
}
