// (it. 1181, moved out of pad.ts) one picture of Write it's paper: the lines, the child's strokes on their way to their neat form, the circle round a sign,
// the answer that writes itself, the confetti. It only draws what it is given: the state is pad.ts's
import { boxOf, type Line } from './reader';
import { inkOf, type readSum, type Sign, type Stroke } from './sums';
import { SLIDE, type Drawn, type Tidy, type Way } from './neat';
import type { Verdict } from './padKinds';

const INK = '#ffffff', LIT = '#ffd45e', NO = '#ff86ac', OK = '#46e08a', BLUE = '#45d0ff', RULE = '#1d2938', AMBER = '#ffc24d';
export const BITS = [OK, BLUE, '#ffa552', '#ffc93c', '#ff86ac'];
const ease = (t: number): number => 1 - (1 - t) ** 3;
const glide = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const SWAP = 1000, FADE = 420;

export type View = { k: number; x: number; y: number };
/** the answer: `shown`: from when it is being written; `verdict`: the child's own answer */
export type Answer = Tidy & { lines: Drawn[]; txt: string; pause: number; shown: number | null; verdict: Verdict; right: boolean; end: number; go: Record<Way, number | null>; /** a wrong answer slides away to the left, the right one into its place: how far this one goes */ swap: { dx: number; dy: number; off: number } | null; swapped: boolean; /** (it. 1211) an equation: the lines that the board writes, each from its moment on; the rows looked at, by their strokes */ more?: { lines: Drawn[]; end: number; shown: number | null; /** never true: 3 = 5 */ no?: boolean; /** (it. 1216) spoken of now */ lit?: boolean }[]; /** (it. 1216) no number works, or every one; how many rows of the child's stay */ flat?: boolean; base?: number; marks?: Map<number, Verdict> };
export type Asked = { t: Sign; near: string[]; t0: number };
export type Bit = { t: number; life: number; x: number; y: number; vx: number; vy: number; a: number; w: number; s: number; c: string };
export type Paper = {
  W: number; H: number; /** px per rem / 16 */ rem: number; /** how far down the paper is drawn up (px) */ scroll: number; calm: MediaQueryList; view: View; /** the paper as it was before it became smaller: it gets there softly */ from: (View & { t: number }) | null;
  strokes: Stroke[]; pen: Stroke | null; res: ReturnType<typeof readSum>; ans: Answer | null; quiz: Asked | null; lit: Set<number>; dots: Line[]; bits: Bit[]; /** (it. 1206) the page before this one, going out */ ghost: { cv: HTMLCanvasElement; t: number } | null;
};

/** how thick a line is on a paper this big */
export const thickOf = (W: number, H: number): number => Math.max(5, Math.min(9, Math.min(W, H) / 62));
/** `more`: something still moves; `from`, `bits`: what is left of them */
export function paintPaper(g: CanvasRenderingContext2D, { W, H, rem, scroll, calm, view, from, strokes, pen, res, ans, quiz, lit, dots, bits, ghost }: Paper): { more: boolean; from: Paper['from']; bits: Bit[] } {
  const thick = (): number => Math.max(thickOf(W, H), 4 / view.k); // (never thinner than 4px, however small the writing has become)
  const path = (p: Line, part = 1): void => {
    const n = Math.max(1, Math.ceil(p.length * part)); g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    if (n < 3) { for (let i = 1; i < n; i++) g.lineTo(p[i][0], p[i][1]); if (n === 1) g.lineTo(p[0][0] + 0.1, p[0][1]); }
    else { for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[n - 1][0], p[n - 1][1]); }
    g.stroke();
  };
  const now = performance.now(), since = (at: number, long: number) => (calm.matches ? 1 : Math.max(0, Math.min(1, (now - at) / long))); let more = false; g.clearRect(0, 0, W, H);
  const row = Math.max(64, Math.min(110 * rem, H / 4)); g.strokeStyle = RULE; g.lineWidth = 2; for (let y = row - (scroll % row); y < H - 12; y += row) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const tv = from ? since(from.t, 650) : 1, m = (a: number, b: number) => a + (b - a) * glide(tv), v = from && tv < 1 ? { k: m(from.k, view.k), x: m(from.x, view.x), y: m(from.y, view.y) } : view; if (tv < 1) more = true; else from = null;
  g.save(); g.translate(v.x, v.y); g.scale(v.k, v.k); g.lineCap = g.lineJoin = 'round'; g.lineWidth = thick(); g.strokeStyle = INK;
  const a = ans, mine = new Set(a ? res.mine.flatMap(inkOf) : []), paint = (id: number) => (lit.has(id) ? LIT : a?.marks?.has(id) ? (a.marks.get(id) === 'ok' ? OK : NO) : a?.verdict && mine.has(id) ? (a.verdict === 'ok' ? OK : NO) : INK);
  // (it. 1175, Julian) the wrong answer: once the right one is written, it slides away to the left and is gone, the right one slides into its place
  const sw = a?.swap && a.shown !== null ? since(a.shown + a.pause, SWAP) : 0, gone = a?.swap && sw > 0 ? { x: a.swap.off * glide(sw), alpha: Math.max(0, 1 - sw * 1.75) } : null; if (a?.swap && a.shown !== null && sw < 1) more = true;
  for (const s of strokes) {
    const own = paint(s.id); g.strokeStyle = own; g.lineWidth = thick() * (lit.has(s.id) ? 1.35 : 1);
    const z = a?.neat[s.id]; if (!a || !z) { path(s.p); continue; }
    // (it. 1205: on its way to its place in the line, as the child made it)
    const t0 = z.via && a.go.better !== null ? since(a.go.better + (z.on ?? 0), SLIDE) : 0, p0 = t0 > 0 ? z.from!.map((q, i) => { const e = glide(t0), v = z.via![i]; return [q[0] + (v[0] - q[0]) * e, q[1] + (v[1] - q[1]) * e]; }) : s.p; if (t0 > 0 && t0 < 1) { more = true; g.strokeStyle = BLUE; }
    const go = a.go[z.way]; if (go === null) { path(p0); continue; }
    const t = since(go + z.at, z.to ? SLIDE : 420), e = z.to ? glide(t) : ease(t); if (t < 1) more = true;
    g.strokeStyle = t > 0 && t < 1 ? BLUE : own; if (gone && mine.has(s.id)) g.globalAlpha = gone.alpha;
    const x = gone && mine.has(s.id) ? gone.x : 0; if (gone && mine.has(s.id) && !gone.alpha) { g.globalAlpha = 1; continue; }
    if (z.from && z.to) { const { to } = z; path(z.from.map((q, i) => [q[0] + (to[i][0] - q[0]) * e - x, q[1] + (to[i][1] - q[1]) * e])); } else { g.globalAlpha = 1 - e; path(p0); }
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
  if (a?.verdict === 'no' && res.mine.length) { const b = a.own ?? boxOf(res.mine.flatMap(t => t.strokes)), x = gone?.x ?? 0; g.globalAlpha = gone?.alpha ?? 1; g.strokeStyle = NO; g.lineWidth = thick() * 0.8; path([[b.x - 8 - x, b.cy + 6], [b.r + 8 - x, b.cy - 6]]); g.lineWidth = thick(); g.globalAlpha = 1; }
  if (dots.length) { g.strokeStyle = LIT; g.globalAlpha = calm.matches ? 0.75 : 0.5 + 0.35 * Math.sin(now / 260); g.setLineDash([1, thick() * 2]); dots.forEach(p => path(p)); g.setLineDash([]); g.globalAlpha = 1; more = !calm.matches; }
  if (a && a.shown !== null) { const from = a.shown; g.save(); if (a.swap && sw > 0) g.translate(a.swap.dx * glide(sw), a.swap.dy * glide(sw)); g.strokeStyle = OK; for (const l of a.lines) { const t = since(from + l.at, l.for); if (t < 1) more = true; if (t > 0) path(l.p, t); } g.restore(); }
  if (a?.more) { g.lineWidth = thick(); for (const m of a.more) if (m.shown !== null) { const lit1 = m.lit && now - m.shown > m.end; g.strokeStyle = lit1 ? LIT : m.no ? NO : OK; g.lineWidth = thick() * (lit1 ? 1.25 : 1); if (m.lit && !lit1) more = true; for (const l of m.lines) { const t = since(m.shown + l.at, l.for); if (t < 1) more = true; if (t > 0) path(l.p, t); } } }
  g.restore();
  if (ghost) { const t = since(ghost.t, FADE); if (t < 1) { more = true; g.save(); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = (1 - t) ** 1.6; g.drawImage(ghost.cv, 0, 0, W, H); g.restore(); } }
  bits = bits.filter(b => now - b.t < b.life);
  for (const b of bits) { const t = (now - b.t) / 1000; g.save(); g.globalAlpha = Math.min(1, (b.life / 1000 - t) * 2); g.translate(b.x + b.vx * t, b.y + b.vy * t + 330 * t * t); g.rotate(b.a + b.w * t); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.5); g.restore(); }
  return { more: more || bits.length > 0, from, bits };
}
