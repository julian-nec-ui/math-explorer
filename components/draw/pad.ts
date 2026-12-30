// (it. 1144) The drawing board: a canvas, a hand on it, what it draws, and the words said meanwhile. It knows nothing of a subject: a `Kind`
// (lines.ts …) says what is asked, reads the stroke and paints. Rules (Julian): every line sharp; a word never lies on a line, an axis or
// an edge (`tag` looks for the free place); the picture comes at the word that names it, or with it, never seconds before or after
import { WAVE } from '../operations/grade8/graphPoint';
import { all, runCues, type Cue } from '../explorer/wordCues';
import { goOnHeld, voiceAllowed, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { atLatest, pauseAll, pauseState, resumeAll } from '../math/timing';
import { dist, even, lengthOf, P, type Pt } from './engine';

export { all, type Cue };
/** a number as it is written: at most two places, a real minus */
export const num = (v: number): string => { const r = Math.round(v * 100) / 100; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−'); };
export const COL = { ink: '#ffffff', yours: '#45d0ff', ok: '#46e08a', right: '#ffa552', no: '#ff86ac', m: '#22d3ee', b: '#f472b6', bg: '#0c1219' };
export type Say = { kind: '' | 'ok' | 'no'; b: string; s: string; key: number };
export type Part = { t: string; c?: string; i?: boolean };
/** a number of the figure, with − and + (`by`: how much; `still`: only shown); `v` null: not known yet */
export type Val = { n: string; v: number | null; c: string; lo: number; hi: number; by?: number; still?: string; /** typed, it may be as fine as this */ fine?: number; /** not possible with the others: the figure waits */ off?: boolean };
/** a function's pairs */
export type Table = { x: number[]; y: string[]; upTo: number };
export type Chip = { t: string; pick: () => void };
export type Ui = { head: Part[]; say: Say; vals: Val[]; chips: Chip[]; drawn: boolean; table: Table | null; /** the board speaks or draws; it is held */ going?: boolean; held?: boolean; /** the word before the question, when it is not Draw / Yours */ verb?: string };
export type Kind = {
  /** the board has a new size: its scale again */
  fit: () => void;
  paint: () => void;
  /** what is asked, and said */
  open: () => void;
  /** a stroke is finished */
  read: (raw: Pt[]) => Promise<void>;
  /** Show me: a shaky hand does it. `quick`, `bad`: for How to use, no words first; far too shaky */
  show: (how?: 'quick' | 'bad') => Promise<void>;
  /** − / + or a typed number */
  set: (n: string, v: number) => void;
  /** all that was drawn goes */
  wipe: () => void;
  /** before a new stroke: is what was drawn part of it? (the first of two lines) */
  keeps?: () => boolean;
  /** a letter of the figure tapped: its number is typed */
  hit?: (p: Pt) => string | null;
};
export type Tag = { at: Pt; t: string; c: string; px?: number; a?: number; /** the side it would rather stand on */ to?: [number, number]; box?: { x: number; y: number; w: number; h: number } };

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const ease = (t: number): number => t * t * (3 - 2 * t);
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const int = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
// right, right and down, down … : sixteen ways
const ROUND = [0, 45, 90, 180, -90, 135, -45, -135, 22, 67, 112, 157, -22, -67, -112, -157].map(d => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)].map(v => (Math.abs(v) > 0.7 ? Math.sign(v) : v)));
/** (it. 1146) how thick a graph's line is */
export const THIN = 2.8;
const FONT = 'Inter, system-ui, sans-serif';
let keyN = 5_000_000;

export type Pad = ReturnType<typeof createPad>;
export function createPad(cv: HTMLCanvasElement, out: (u: Partial<Ui>) => void, opt: { voiced: () => boolean; k: number; onHit?: (n: string) => void }) {
  const g = cv.getContext('2d')!, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let kind: Kind | null = null, W = 0, H = 0, run = 0, raf = 0, last = 0, dead = false;
  let ink: Pt[] | null = null, inkA = 1, inkCol = COL.ink, morph: { p: Pt[]; c: string } | null = null, finger: Pt | null = null, down = false, busy = false;
  let tags: Tag[] = [];
  const live = new Set<(dt: number) => void>();

  // ——— held by its own key (it. 1198): the voice, the hand and the pictures wait where they are, and go on from there ———
  let held = false, telling = false, went = false;
  const hold = (on: boolean) => { if (on === held) return; held = on; if (on) pauseAll(true); else { resumeAll(); goOnHeld(); } out({ held: on }); };
  const going = () => { const on = busy || telling; if (on !== went) { went = on; out({ going: on }); } };

  // ——— time: held while the page is paused ———
  const loop = (now: number) => {
    raf = 0;
    const dt = pauseState.paused ? 0 : clamp(now - last, 0, 50); // (a frame's time can be a little before `wake`'s: never backwards)
    last = now;
    for (const a of [...live]) a(dt);
    draw();
    if (live.size) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  /** f from 0 to 1 in `ms`; when something else begins it just never ends */
  const tween = (ms: number, f: (t: number) => void) => new Promise<void>(res => {
    const my = run;
    let t = 0;
    const a = (dt: number) => {
      if (my !== run) { live.delete(a); return; }
      t += dt;
      const x = calm ? 1 : Math.min(1, t / ms);
      f(x);
      if (x >= 1) { live.delete(a); res(); }
    };
    live.add(a); wake();
  });
  const rest = (ms: number) => new Promise<void>(res => { const my = run; let t = 0; const a = (dt: number) => { if (my !== run) { live.delete(a); return; } t += dt; if (t >= ms) { live.delete(a); res(); } }; live.add(a); wake(); });

  // ——— drawing ———
  const path = (p: Pt[], close = false) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); if (close) g.closePath(); };
  const line = (p: Pt[], c: string | CanvasGradient, w = 3.9, close = false, dash: number[] = []) => { if (p.length < 2) return; path(p, close); g.setLineDash(dash); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w * opt.k; g.stroke(); g.setLineDash([]); };
  // (it. 1147: a white heart in its ring, as the graphs' `GraphPoint`; `glow` 0 … 1: the small soft light around it)
  const dot = (q: Pt, c: string, r = 5.5, glow = 0, wave = 0) => { if (glow > 0) { const R = r * opt.k * (1.8 + 0.6 * glow), l = g.createRadialGradient(q.x, q.y, R * 0.45, q.x, q.y, R); l.addColorStop(0, `${c}bf`); l.addColorStop(1, `${c}00`); g.globalAlpha = glow; g.beginPath(); g.arc(q.x, q.y, R, 0, 7); g.fillStyle = l; g.fill(); g.globalAlpha = 1; } g.beginPath(); g.arc(q.x, q.y, r * opt.k + 2, 0, 7); g.fillStyle = COL.bg; g.fill(); g.beginPath(); g.arc(q.x, q.y, r * opt.k * (1 + 0.2 * glow), 0, 7); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(q.x, q.y, r * opt.k * 0.72, 0, 7); g.fillStyle = '#fff'; g.fill();
    // (a beat's black metal wave, from the centre to the edge: the same as `GraphPoint`'s)
    const i = WAVE.at.findIndex((t, n) => n > 0 && wave <= t), u = (wave - WAVE.at[i - 1]) / (WAVE.at[i] - WAVE.at[i - 1]), v = (l: readonly number[]) => mix(l[i - 1], l[i], u), R = r * opt.k * 0.85;
    if (wave > 0 && wave < 0.6) { const m = g.createLinearGradient(q.x - R, q.y - R, q.x + R, q.y + R); WAVE.metal.forEach((k, n) => m.addColorStop(n / 4, k)); g.globalAlpha = v(WAVE.o); g.beginPath(); g.arc(q.x, q.y, v(WAVE.far) * R, 0, 7); g.setLineDash([]); g.lineWidth = v(WAVE.wide) * R; g.strokeStyle = m; g.stroke(); g.globalAlpha = 1; }
  };
  const word = (t: string, x: number, y: number, c: string, px = 14, at: CanvasTextAlign = 'center', serif = false) => { g.font = serif ? `italic 700 ${px * opt.k}px Georgia, serif` : `700 ${px * opt.k}px ${FONT}`; g.textAlign = at; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
  // a word on the board: on a small plate of the board's own colour, so not even a grid line runs through it
  const drawTag = (t: Tag) => { const b = t.box; if (!b || (t.a ?? 1) <= 0) return; g.globalAlpha = t.a ?? 1; g.fillStyle = COL.bg; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 5); g.fill(); word(t.t, b.x + b.w / 2, b.y + b.h / 2 + 1, t.c, t.px ?? 16); g.globalAlpha = 1; };
  /** each word gets the nearest free place round its point: clear of every line in `lines`, of the points, of the words before it, inside `inside` */
  const place = (list: Tag[], lines: Pt[][], inside: { x: number; y: number; w: number; h: number }) => {
    const pts = lines.flatMap(l => l.slice(1).flatMap((q, i) => { const p = l[i], n = Math.max(1, Math.ceil(dist(p, q) / 5)); return Array.from({ length: n + 1 }, (_, j) => P(mix(p.x, q.x, j / n), mix(p.y, q.y, j / n))); }));
    const put: { x: number; y: number; w: number; h: number }[] = [];
    for (const t of list) {
      const px = t.px ?? 16; g.font = `700 ${px * opt.k}px ${FONT}`;
      const w = g.measureText(t.t).width + 8 * opt.k, h = (px + 5) * opt.k;
      // (where it would rather stand, then all round it, a little further each time; no free place: no word — never one over a line)
      let best: Tag['box'];
      for (let ring = 0; ring < 8 && !best; ring++) for (const [i, j] of [...(t.to ? [t.to] : []), ...ROUND]) {
        const d = (9 + ring * 7) * opt.k, x = t.at.x + i * (d + w / 2) - w / 2, y = t.at.y + j * (d + h / 2) - h / 2, m = 3 * opt.k;
        if (x < inside.x || y < inside.y || x + w > inside.x + inside.w || y + h > inside.y + inside.h) continue;
        if (pts.some(p => p.x > x - m && p.x < x + w + m && p.y > y - m && p.y < y + h + m) || put.some(b => x < b.x + b.w + m && b.x < x + w + m && y < b.y + b.h + m && b.y < y + h + m)) continue;
        best = { x, y, w, h }; break;
      }
      t.box = best; if (best) put.push(best);
    }
    tags = list;
  };
  const strokeInk = (p: Pt[]) => { // (through the middles: round, as a pen draws)
    g.beginPath(); g.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
    g.lineTo(p[p.length - 1].x, p[p.length - 1].y);
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = inkCol; g.lineWidth = 3.4 * opt.k; g.stroke();
  };
  const draw = () => {
    if (!W || !kind) return;
    g.clearRect(0, 0, W, H);
    kind.paint();
    tags.forEach(drawTag);
    if (morph) line(morph.p, morph.c, 3.2);
    if (ink?.length) { g.globalAlpha = inkA; strokeInk(ink); g.globalAlpha = 1; }
    if (finger) { g.beginPath(); g.arc(finger.x, finger.y, 15 * opt.k, 0, 7); g.fillStyle = '#ffffff33'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffffffaa'; g.stroke(); }
  };

  // ——— words ———
  /** the words on the board, said if the voice is on, and what happens at each of them. Done when the words are over and the cues have run */
  const tell = async (k: Say['kind'], b: string, s = '', cues: Cue[] = []): Promise<void> => {
    const my = run, key = ++keyN, text = `${b}${/[.!?:]$/.test(b) ? '' : '.'} ${s}`.trim(), aloud = opt.voiced() && voiceAllowed();
    out({ say: { kind: k, b, s, key } }); telling = true; going(); wake();
    let done: Promise<void> = Promise.resolve();
    if (aloud) { voiceHush(); voiceResume(); done = voiceSay(text, key).done; }
    // (the first picture never waits long for a voice that is slow to start)
    let i = 0;
    const acts = cues.map(([w, f]) => { let was = false; return [w, () => { if (!was) { was = true; i++; f(); } }] as Cue; });
    if (aloud && acts.length) atLatest(() => { if (my === run && !i) acts[0][1](); }, 1500);
    await runCues(text, acts, () => my === run && !dead, () => aloud);
    if (aloud) await done; else await rest(Math.max(600, text.split(' ').length * 130));
    if (my !== run) await new Promise(() => {});
    telling = false; going();
  };

  // ——— the stroke goes over to the exact line, point by point ———
  const slide = async (raw: Pt[], to: Pt[], c: string) => {
    const a = even(raw, to.length);
    ink = null; morph = { p: a, c: COL.ink };
    await rest(90);
    await tween(700, t => { const k = 1 - (1 - ease(t)) ** 1.6; morph = { p: a.map((p, i) => P(mix(p.x, to[i].x, k), mix(p.y, to[i].y, k))), c: t > 0.35 ? c : COL.ink }; });
    morph = null;
  };
  /** not understood: the stroke shakes its head, the words say why, it fades */
  const nope = async (raw: Pt[], b: string, s: string) => {
    ink = raw; inkCol = COL.no;
    const told = tell('no', b, s);
    await tween(420, t => { const d = Math.sin(t * Math.PI * 5) * 7 * (1 - t); ink = raw.map(p => P(p.x + d, p.y)); });
    ink = raw;
    await told;
    await tween(450, t => { inkA = 1 - t; });
    ink = null; inkA = 1; inkCol = COL.ink;
  };
  const shaky = (pts: Pt[], amp: number): Pt[] => { const w = [1, 2, 3].map(k => [(amp * (0.4 + Math.random() * 0.6)) / k * (Math.random() < 0.5 ? -1 : 1), k * (0.8 + Math.random() * 0.7), Math.random() * 7, Math.random() * 7]); return pts.map((p, i) => { const t = (i / pts.length) * 6.28; let { x, y } = p; for (const [a, f, s, q] of w) { x += a * Math.sin(f * t + s); y += a * Math.sin(f * t + q); } return P(clamp(x, 3, W - 3), clamp(y, 3, H - 3)); }); };
  /** a shaky hand draws these points: the stroke it leaves */
  const byHand = async (pts: Pt[], amp = Math.min(W, H) * 0.013): Promise<Pt[]> => {
    const p = shaky(even(pts, 150), amp);
    await tween(500 + lengthOf(p) * 2.3, t => { const k = Math.max(1, Math.round((ease(t) * 0.35 + t * 0.65) * p.length)); ink = p.slice(0, k); finger = p[k - 1]; });
    finger = null;
    return p;
  };

  // ——— the hand ———
  const fresh = () => { run++; live.clear(); voiced(); hold(false); ink = morph = finger = null; inkA = 1; inkCol = COL.ink; tags = []; down = busy = telling = false; going(); };
  const voiced = () => { if (opt.voiced()) voiceHush(); };
  /** everything stops and goes; the kind asks again */
  const start = () => { fresh(); kind?.wipe(); out({ chips: [], drawn: false }); kind?.open(); wake(); };
  const read = async (raw: Pt[]) => { const my = run; busy = true; going(); await kind!.read(raw); if (my === run) { busy = false; going(); wake(); } };
  const show = async (how?: 'quick' | 'bad') => { fresh(); kind!.wipe(); out({ chips: [], drawn: false }); busy = true; going(); const my = run; wake(); await kind!.show(how); if (my === run) { busy = false; going(); } };
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return P(((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height); };
  // (a tap alone takes nothing away: what was drawn goes only when a new stroke really begins)
  let first: Pt | null = null;
  const onDown = (e: PointerEvent) => { if (e.button || !e.isPrimary || !kind) return; e.preventDefault(); const p = at(e), n = kind.hit?.(p); if (n) { opt.onHit?.(n); return; } first = p; cv.setPointerCapture(e.pointerId); };
  const begin = (p: Pt) => { kind!.keeps?.(); fresh(); kind!.wipe(); out({ chips: [], drawn: false }); down = true; ink = [p]; first = null; wake(); };
  const onMove = (e: PointerEvent) => {
    if (!e.isPrimary) return;
    if (first && dist(first, at(e)) > 5) begin(first);
    if (!down || !ink) return;
    for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(x); if (dist(p, ink[ink.length - 1]) > 1.5) ink.push(p); }
    wake();
  };
  const onUp = (e: PointerEvent) => { if (!e.isPrimary) return; first = null; if (!down) return; down = false; const raw = ink ?? []; if (raw.length < 4 || lengthOf(raw) < 24) { kind?.keeps?.(); start(); return; } void read(raw); };
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = clamp(window.devicePixelRatio || 1, 1, 3);
    if (!w || !h || !kind || (Math.abs(w - W) < 0.5 && Math.abs(h - H) < 0.5)) return;
    const first = !W, was = (busy || down) && (Math.abs(w - W) > 24 || Math.abs(h - H) > 120);
    W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
    kind.fit();
    // (the phone turned while a hand draws or a line slides: from the beginning)
    if (first || was) start(); else draw();
  };
  const ro = new ResizeObserver(size); ro.observe(cv);

  return {
    g, line, dot, word, place, path, tween, rest, tell, slide, nope, byHand, wake, out, start, show, k: opt.k, get W() { return W; }, get H() { return H; }, get run() { return run; }, get busy() { return busy; }, set busy(b: boolean) { busy = b; }, get tags() { return tags; }, set tags(t: Tag[]) { tags = t; },
    /** a pixel row or column a line 1 px wide lies exactly on */
    crisp: (v: number) => { const d = cv.width / W; return (Math.floor(v * d) + 0.5) / d; },
    hair: () => W / cv.width,
    use: (k: Kind) => { kind = k; if (W) { kind.fit(); start(); } else size(); },
    kindSet: (n: string, v: number) => kind?.set(n, v),
    stop: fresh, hold,
    end: () => { dead = true; fresh(); cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); },
  };
}
