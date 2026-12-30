// (it. 1144) Functions, Quadratic Equations and Sine & Cosine on the drawing board: a curve asked, or the hand's own, on a graph with all four parts.
// Read as a level line, a line, a parabola or a wave (curves.ts); each subject says which of them it takes, what it shows, and its words
import { along, axes, inGrid, lineNeeds, paper, plane, upDown, type Axes } from './axes';
import { linear, neatCurves, offTo, others, parabola, plus, readGraph, times, wave, type Curve, type Good, type Scale } from './curves';
import { even, P, type Pt } from './engine';
import { COL, clamp, ease, int, mix, num, type Kind, type Pad, type Part, type Tag, type Val, THIN } from './pad';

const PI = Math.PI, X_C = '#f2b84b', Y_C = '#c3a8ff';
export type Quad = Curve & { q: [number, number, number]; roots: number[]; zero: string };
/** ax² + bx + c, as Quadratic Equations writes it, and where it meets the x axis */
export const quad = (a: number, b: number, c: number): Quad => {
  const h = -b / 2 / a, k = c - (b * b) / 4 / a, D = b * b - 4 * a * c, s = `${times(a, 'x²')}${b ? plus(b, 'x') : ''}${plus(c)}`;
  return { ...parabola(a, h, k), eq: `y = ${s}`, q: [a, b, c], zero: `${s} = 0`, roots: D < -1e-9 ? [] : D > 1e-9 ? [(-b - Math.sqrt(D)) / 2 / a, (-b + Math.sqrt(D)) / 2 / a].sort((x, y) => x - y) : [h] };
};
export type GraphAsk = { sort: 'functions' | 'quadratic' | 'waves'; T: Curve | Quad; any: boolean; touch: boolean; /** the hand's own one was read, or changed */ drew?: (n: Curve) => void };
type Shown = { n: Curve; from: number; to: number; c: string };
type Dot = { at: Pt; c: string; r: number; tag?: string; to?: [number, number] };
const isQuad = (n: Curve): n is Quad => 'roots' in n;
const NAME: Record<string, string> = { constant: 'a level line', linear: 'a straight line', parabola: 'a parabola', wave: 'a wave', sine: 'a sine wave', cosine: 'a cosine wave' };
const eqParts = (eq: string): Part[] => eq.split(/(y|x²|x|sin|cos)/).filter(Boolean).map(t => (t === 'y' ? { t, i: true } : t === 'x' ? { t, i: true, c: X_C } : t === 'x²' ? { t: 'x²', i: true, c: X_C } : { t }));
const pairs = (p: Pt[]) => p.map(q => `(${num(q.x)}, ${num(q.y)})`);
const list = (p: string[]) => (p.length > 1 ? `${p.slice(0, -1).join(', ')} and ${p[p.length - 1]}` : p[0] ?? '');
const WAVE_X = (v: number) => { const i = Math.round(v / (PI / 2)); return ({ 0: '0', 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π', 5: '5π/2', 6: '3π', [-1]: '−π/2', [-2]: '−π', [-3]: '−3π/2', [-4]: '−2π', [-5]: '−5π/2', [-6]: '−3π' } as Record<number, string>)[i] ?? ''; };

export const graphKind = (pad: Pad, ask: GraphAsk): Kind => {
  const { any, sort } = ask, isWave = sort === 'waves', quads = sort === 'quadratic';
  let T = ask.T, now: Curve | null = null, a: Axes, curve: Shown | null = null, ghost: Shown | null = null, trace: Pt[] | null = null, dots: Dot[] = [];

  // (it. 1198, Julian: "a starting point, else one guesses") where it starts — a line, a wave: at x = 0; a parabola: its lowest or highest point — is
  // always on the graph with its two numbers, while the hand draws too
  let home: Dot | null = null;
  const homeOf = (n: Curve): Dot => { const at = n.kind === 'parabola' ? P(n.h, n.k) : P(0, n.f(0)); return { at: P(at.x, Math.round(at.y * 1e6) / 1e6), c: n.kind === 'linear' || n.kind === 'constant' ? COL.b : X_C, r: 5, tag: `(${num(at.x)}, ${num(at.y)})` }; };
  const marks = () => (any ? [] : [homeOf(T)].map(d => ({ v: d.at.y, c: d.c })));
  // ——— how much of the graph ———
  const range = (n: Curve): [[number, number], [number, number]] => {
    if (isQuad(n)) { const xs = [...n.roots, n.h, 0], x0 = Math.floor(Math.min(...xs) - 2), x1 = Math.ceil(Math.max(...xs) + 2), up = n.a > 0, far = Math.max(Math.abs(n.f(x0)), Math.abs(n.f(x1)), 4) * 0.8; return [[x0, x1], up ? [Math.floor(Math.min(-2, n.k - 1)), Math.ceil(Math.min(Math.max(4, far), Math.max(6, 1.4 * Math.abs(n.k))))] : [Math.floor(-Math.min(Math.max(4, far), Math.max(6, 1.4 * Math.abs(n.k)))), Math.ceil(Math.max(2, n.k + 1))]]; }
    return [[-4, 5], upDown(n.kind === 'parabola' ? [n.k, n.f(n.h + 1)] : lineNeeds(n.a, n.b), [-4, 8])];
  };
  const fit = () => {
    if (isWave) { const tall = (n: Curve | null) => (n ? Math.abs(n.A) + Math.abs(n.up) : 0), A = Math.max(2, Math.ceil(Math.max(any ? 1.6 : tall(T), tall(now)) + 0.4)); a = axes(pad, [-PI, (pad.W > pad.H * 1.2 ? 3 : 2) * PI], [-A, A], WAVE_X, PI / 2, marks()); }
    else { const n = any ? now : T; a = any && !n ? plane(pad, quads ? [-4, 5] : [-4, 5], quads ? [-5, 6] : [-4, 7]) : plane(pad, ...range(n!), marks()); }
    label();
  };
  const s = (): Scale => ({ x: a.ux / 34 / pad.k, y: a.uy / 34 / pad.k });
  const line = (c: Shown) => along(a, c.n.f, c.from, c.to, 240);
  const label = () => {
    const O = P(clamp(0, a.x[0], a.x[1]), clamp(0, a.y[0], a.y[1])), whole = (c: Shown) => along(a, c.n.f, a.x[0], a.x[1], 240);
    pad.place([...dots.filter(d => d.tag), ...(home && !dots.some(d => d.tag && Math.hypot(d.at.x - home!.at.x, d.at.y - home!.at.y) < 0.01) ? [home] : [])].map((d): Tag => ({ at: a.toS(d.at), t: d.tag!, c: d.c, px: 15, to: d.to })), [...(curve ? [whole(curve)] : []), ...(ghost ? [whole(ghost)] : []), ...(!curve && !any ? [along(a, T.f, a.x[0], a.x[1], 240)] : []), ...(trace ? [trace.map(a.toS)] : []), ...dots.map(d => { const q = a.toS(d.at); return [P(q.x - 5, q.y), P(q.x + 5, q.y)]; }), [a.toS(P(a.x[0], O.y)), a.toS(P(a.x[1], O.y))], [a.toS(P(O.x, a.y[0])), a.toS(P(O.x, a.y[1]))]], { x: a.l + 3, y: a.t + 2, w: a.r - a.l - 6, h: a.b - a.t - 4 });
  };
  const paint = () => {
    paper(pad, a);
    inGrid(pad, a, () => {
      if (ghost) pad.line(line(ghost), ghost.c, 2, false, [9, 8]);
      if (trace) pad.line(trace.map(a.toS), '#ffffff99', 2, false, [1, 7]);
      if (curve) pad.line(line(curve), curve.c, THIN);
    });
    for (const d of [...(home ? [home] : []), ...dots]) if (d.r > 0 && d.at.y >= a.y[0] - 0.01 && d.at.y <= a.y[1] + 0.01 && d.at.x >= a.x[0] - 0.01 && d.at.x <= a.x[1] + 0.01) pad.dot(a.toS(d.at), d.c, d.r);
  };
  const vals = (n: Curve | null): Val[] => {
    const v = (k: string, x: number | null, c: string, lo: number, hi: number, by = 1): Val => ({ n: k, v: n ? x : null, c, lo, hi, by });
    if (isWave) return [v('height', n && Math.abs(n.A), COL.m, 0.5, 5, 0.5), v('waves', n && n.w, COL.b, 0.5, 4, 0.5)];
    if (quads) { const q = n && isQuad(n) ? n.q : null; return [v('a', q && q[0], COL.m, -3, 3), v('b', q && q[1], COL.b, -12, 12), v('c', q && q[2], COL.right, -50, 50)]; }
    if (!any) return [];
    return n?.kind === 'parabola' ? [v('a', n.a, COL.m, -5, 5, 0.5), v('h', n.h, COL.b, -4, 4, 0.5), v('k', n.k, COL.right, -6, 8, 0.5)] : [v('m', n && n.a, COL.m, -6, 6, 0.5), v('b', n && n.b, COL.b, -6, 8, 0.5)];
  };
  const mark = (n: Curve): Pt[] => (isQuad(n) ? n.roots.map(x => P(x, 0)) : isWave ? [-1, -0.5, 0, 0.5, 1, 1.5, 2].map(k => P(k * PI, n.f(k * PI))) : (n.kind === 'parabola' ? [-2, -1, 0, 1, 2].map(d => n.h + d) : [0, 1, 2, 3]).map(x => P(x, n.f(x)))).map(q => P(q.x, Math.round(q.y * 1e6) / 1e6));
  const table = (n: Curve | null, upTo = 0) => pad.out({ table: sort === 'functions' ? (n ? { x: mark(n).map(q => q.x), y: mark(n).map(q => num(q.y)), upTo } : { x: [0, 1, 2, 3], y: ['', '', '', ''], upTo: 0 }) : null });
  const show = (n: Curve | null) => pad.out({ head: n ? eqParts(n.eq) : quads ? eqParts('y = ax² + bx + c') : isWave ? eqParts('y = ? sin ?x') : eqParts('y = ?'), vals: vals(n) });
  const wipe = () => { curve = ghost = trace = null; dots = []; home = any ? null : homeOf(T); if (any) { now = null; show(null); } table(any ? null : T); };

  // ——— what happens at a word ———
  const pop = (d: Dot[], each = 240) => () => { const all = d.length > 1; dots = d.map(q => ({ ...q, r: 0 })); label(); d.forEach((q, i) => { void pad.rest(i * each + 1).then(() => { if (all) table(now ?? T, i + 1); return pad.tween(380, t => { if (dots[i]) dots[i].r = q.r * (t < 0.7 ? (1.25 * t) / 0.7 : 1.25 - (0.25 * (t - 0.7)) / 0.3); }); }); }); };
  const points = (n: Curve): Dot[] => mark(n).map(at => ({ at, c: COL.right, r: 4.6, ...(isQuad(n) ? { c: COL.b, r: 5, tag: `x = ${num(at.x)}` } : {}) }));
  const dashed = () => { ghost = { n: T, from: a.x[0], to: a.x[0], c: COL.right }; label(); void pad.tween(1000, t => { if (ghost) ghost.to = mix(a.x[0], a.x[1], ease(t)); }); };
  const lay = async (raw: Pt[], q: Pt[], n: Curve, c: string) => {
    const p = even(q, 120), xs = p.map(v => v.x);
    await pad.slide(raw, p.map(v => a.toS(P(v.x, n.f(v.x)))), c);
    trace = q; curve = { n, from: Math.min(...xs), to: Math.max(...xs), c };
    const { from, to } = curve;
    await pad.tween(600, t => { if (curve) { curve.from = mix(from, a.x[0], ease(t)); curve.to = mix(to, a.x[1], ease(t)); } });
  };

  // ——— the words ———
  const answers = (n: Quad): [string, string] => (n.roots.length === 2 ? [`It meets the x axis at ${num(n.roots[0])} and ${num(n.roots[1])}: the two answers of ${n.zero}.`, 'meets'] : n.roots.length ? [`It touches the x axis only at ${num(n.roots[0])}: one answer.`, 'touches'] : ['It never meets the x axis: no answer.', 'never']);
  const LONG: Record<number, string> = { 0.5: '4π', 1: '2π', 1.5: '4π/3', 2: 'π', 2.5: '4π/5', 3: '2π/3', 3.5: '4π/7', 4: 'π/2' };
  const about = (n: Curve): [string, string] => (isQuad(n) ? answers(n) : isWave ? [`It goes ${num(Math.abs(n.A))} up and ${num(Math.abs(n.A))} down${n.up ? ` from ${num(n.up)}` : ''}. One whole wave is ${LONG[n.w] ?? num((2 * PI) / n.w)} long.`, 'goes'] : any ? [n.kind === 'parabola' ? 'A curve through these points: the function is not linear.' : 'All its points on a straight line: the function is linear.', 'points'] : [`It goes through ${list(pairs(mark(n)))}.`, 'through']);
  const how = (): [string, [string, () => void][]] => {
    if (isQuad(T)) { const q = T, low: Dot = { at: P(q.h, q.k), c: X_C, r: 5, tag: `(${num(q.h)}, ${num(q.k)})` }, at = points(q), side = q.a > 0 ? 'lowest' : 'highest'; return q.roots.length === 2 ? [`It meets the x axis at ${num(q.roots[0])} and ${num(q.roots[1])}. Its ${side} point is halfway between them, at (${num(q.h)}, ${num(q.k)}).`, [['meets', pop(at)], [side, () => { dots = [...at, low]; label(); }]]] : q.roots.length ? [`Its ${side} point is on the x axis, at ${num(q.h)}.`, [[side, pop(at)]]] : [`Its ${side} point is at (${num(q.h)}, ${num(q.k)}). It never meets the x axis.`, [[side, pop([low])]]]; }
    if (isWave) { const p = mark(T).map((at): Dot => ({ at, c: COL.right, r: 4.6 })), A = num(Math.abs(T.A)); return [`At 0 it is ${num(T.f(0))}. It goes up to ${A} and down to −${A}. One whole wave is ${LONG[T.w]} long.`, [['0', pop([p[2]])], ['goes', pop(p)]]]; }
    const p = mark(T).map((at): Dot => ({ at, c: COL.right, r: 4.6 })); return T.kind === 'parabola' ? ['Its lowest point is at (0, 0). Then through (1, 1) and (2, 4), and the same on the left.', [['lowest', pop([p[2]])], ['through', pop(p)]]] : [`Start at ${num(T.b)} on the y axis. Go ${num(Math.abs(T.a))} ${T.a < 0 ? 'down' : 'up'} for each 1 to the right.`, [['Start', pop([p[0]])], ['Go', pop(p)]]];
  };
  const why = (n: Curve): string => {
    const w = T;
    if (w.kind !== n.kind) { if (w.kind === 'sine' && n.kind === 'cosine') return 'Yours is at its top or bottom at 0. Sine starts from the middle, going up.'; if (w.kind === 'cosine' && n.kind === 'sine') return 'Yours is in the middle at 0. Cosine starts from the top.'; return `That is ${NAME[n.kind]}. This one is ${NAME[w.kind]}.`; }
    if (w.kind === 'linear') return n.a !== w.a ? `Your slope is ${num(n.a)}. It should be ${num(w.a)}.` : `The slope is right. It crosses the y axis at ${num(n.b)}, not at ${num(w.b)}.`;
    if (w.kind === 'parabola') return n.a * w.a < 0 ? 'It opens the other way.' : Math.abs(n.h - w.h) > 0.3 || Math.abs(n.k - w.k) > 0.3 * Math.max(1, 1 / s().y) ? `Its ${w.a > 0 ? 'lowest' : 'highest'} point is at (${num(n.h)}, ${num(n.k)}), not at (${num(w.h)}, ${num(w.k)}).` : Math.abs(n.a) < Math.abs(w.a) ? 'It is too wide.' : 'It is too narrow.';
    return n.up !== w.up ? `Its middle is at ${num(n.up)}. It should be at ${num(w.up)}.` : n.A * w.A < 0 ? 'It starts the other way: down instead of up.' : n.w !== w.w ? `Yours has ${num(n.w)} ${n.w === 1 ? 'wave' : 'waves'} in 2π. It should have ${num(w.w)}.` : `Its height is ${num(Math.abs(n.A))}. It should be ${num(w.A)}.`;
  };

  // ——— reading ———
  // the parabola with whole a, b, c nearest to the drawn one; one with whole answers first
  const wholeQuad = (r: Good): Quad[] => {
    const [a0, b0, c0] = r.c, h = -b0 / 2 / a0, k = c0 - (b0 * b0) / 4 / a0, sc = s(), out: Quad[] = [], reach = Math.max(3, Math.ceil(0.4 / sc.y));
    for (const A of [1, 2, 3, -1, -2, -3]) if (A * a0 > 0 && A / a0 > 0.5 && A / a0 < 2.1) for (let i = -2; i <= 2; i++) for (let j = -reach; j <= reach; j++) { const B = Math.round(-2 * A * h) + i, C = Math.round(A * h * h + k) + j; if (Math.abs(B) > 12 || Math.abs(C) > 50) continue; const n = quad(A, B, C), whole = n.roots.length > 0 && n.roots.every(x => Math.abs(x - Math.round(x)) < 1e-9); out.push({ ...n, off: offTo(r.p, n.f, n.d, sc), cost: (whole ? 0 : 0.035) + (Math.abs(A) === 1 ? 0 : 0.03) }); }
    return out.sort((x, y) => x.off + x.cost - y.off - y.cost);
  };
  // (none with whole numbers lies near, it is too wide: the neat one, written the same way)
  const asQuad = (n: Curve): Curve => (n.kind === 'parabola' ? { ...quad(n.a, -2 * n.a * n.h, Math.round((n.a * n.h * n.h + n.k) * 4) / 4), off: n.off, cost: n.cost } : n);
  const read = async (raw: Pt[]) => {
    const q = raw.map(a.toG), sc = s(), r = readGraph(q, sc);
    if (!r.ok) return r.why === 'back' ? pad.nope(raw, 'It turns back', 'One x would have two values of y. Go from left to right only once.') : r.why === 'steep' ? pad.nope(raw, 'Too short or too steep', 'Go from left to right, over more of the board.') : pad.nope(raw, 'Too wavy to read', 'Try again, a little slower, in one go.');
    let g: Good = r;
    if (any && quads && g.kind !== 'parabola') return pad.nope(raw, `That is ${NAME[g.kind]}`, 'Here we draw parabolas: down and up again, or up and down.');
    if (any && isWave && g.kind !== 'wave') return pad.nope(raw, `That is ${NAME[g.kind]}`, 'Draw at least one whole wave: up, down, and back to the middle.');
    if (any && sort === 'functions' && g.kind === 'wave') { const p = g.tried.find(t => t.kind === 'parabola'); if (!p || p.off > 0.42) return pad.nope(raw, 'That is a wave', 'Here we draw lines and parabolas.'); g = { ...g, ...p }; }
    const wholes = quads && g.kind === 'parabola' ? wholeQuad(g) : null, near: Curve[] = wholes?.length ? wholes : quads ? neatCurves(g, g, sc).map(asQuad) : neatCurves(g, g, sc), n = near[0], off = offTo(even(q, 120), T.f, T.d, sc);
    if (!n) return pad.nope(raw, 'Too steep to read', 'Draw it a little wider.');
    pad.out({ drawn: true });
    if (any) {
      now = n; ask.drew?.(n);
      const more = (wholes ? wholes.slice(1).filter(m => m.off < n.off + 0.14) : others(g, near, sc).filter(m => !isWave || /sin|cos/.test(m.eq))).slice(0, 2), [t, at] = about(n);
      await pad.tell('ok', `Yours: ${n.eq}`, t, [['Yours', () => { void lay(raw, q, n, COL.yours).then(() => show(n)); }], [at, pop(points(n))]]);
      pad.out({ chips: more.map(m => ({ t: m.eq, pick: () => turnTo(m) })) });
      return;
    }
    const right = n.eq === T.eq || (off < g.off * 1.7 + 0.13 && (off < 0.24 || (n.kind === T.kind && off < (isWave ? 0.33 : 0.42))));
    if (right) { const [t, at] = about(T); await pad.tell('ok', `Yes, ${T.eq}`, t, [['Yes', () => { void lay(raw, q, T, COL.ok); }], [at, pop(points(T))]]); }
    else await pad.tell('no', `You drew ${n.eq}`, `${why(n)} The dashed line is the right one.`, [['drew', () => { void lay(raw, q, n, COL.yours); }], ['dashed', dashed]]);
  };
  /** the curve bends to this one */
  const turnTo = (n: Curve) => {
    const c = curve; if (!c) return;
    pad.stop(); trace = null; ghost = null; dots = []; pad.tags = []; now = n; ask.drew?.(n); show(n); table(n); pad.out({ chips: [], drawn: true });
    const was = c.n, b0 = a; fit(); const b1 = a; a = b0;
    const same = b0.x[0] === b1.x[0] && b0.x[1] === b1.x[1] && b0.y[0] === b1.y[0] && b0.y[1] === b1.y[1];
    c.from = Math.min(b0.x[0], b1.x[0]); c.to = Math.max(b0.x[1], b1.x[1]); c.n = { ...n };
    const [t, at] = about(n);
    void pad.tween(480, e => { const k = ease(e); if (!same) a = axes(pad, [mix(b0.x[0], b1.x[0], k), mix(b0.x[1], b1.x[1], k)], [mix(b0.y[0], b1.y[0], k), mix(b0.y[1], b1.y[1], k)], b1.fx, b1.gx); c.n.f = x => mix(was.f(x), n.f(x), k); }).then(() => { a = b1; c.n = n; c.from = a.x[0]; c.to = a.x[1]; pad.wake(); void pad.tell('ok', `Now: ${n.eq}`, t, [[at, pop(points(n))]]); });
  };
  const set = (k: string, v: number) => {
    const o = any ? now : T; if (!o) return;
    let n: Curve;
    if (isQuad(o)) { const [A, B, C] = o.q; if (k === 'a' && !v) v = A > 0 ? -1 : 1; n = quad(k === 'a' ? v : A, k === 'b' ? v : B, k === 'c' ? v : C); }
    else if (isWave) n = wave(k === 'height' ? v : Math.abs(o.A), k === 'waves' ? v : o.w, (o.kind === 'cosine' ? 1 : 0) + (o.A < 0 ? 2 : 0), o.up);
    else if (o.kind === 'parabola') { if (k === 'a' && !v) v = o.a > 0 ? -0.5 : 0.5; n = parabola(k === 'a' ? v : o.a, k === 'h' ? v : o.h, k === 'k' ? v : o.k); }
    else n = linear(k === 'm' ? v : o.a, k === 'b' ? v : o.b);
    if (any) turnTo(n); else { T = n; fit(); pad.start(); }
  };
  const hint = ask.touch ? ' with your finger' : ' on the graph';
  return {
    fit, paint, wipe: () => { wipe(); label(); }, read, set,
    open: () => {
      fit();
      if (any) { show(null); void pad.tell('', `Draw ${quads ? 'a parabola' : isWave ? 'a wave' : 'a line or a parabola'}`, quads ? 'Down and up again, or up and down. I read its equation and its answers.' : isWave ? 'From left to right, at least one whole wave. I read its height and its length.' : 'From left to right, in one go. I read its rule and its table.'); return; }
      show(T); const [t, cues] = how();
      void pad.tell('', `Draw it${hint}`, t, cues);
    },
    show: async mode => {
      const n: Curve = !any ? T : quads ? [quad(1, -2, -3), quad(1, 0, -4), quad(-1, 2, 3), quad(1, -4, 3)][int(0, 3)] : isWave ? wave(int(1, 2), int(1, 2), int(0, 1), 0) : [linear(2, 1), parabola(1, 0, -1), linear(-1, 3), parabola(1, 1, -2)][int(0, 3)];
      let from = a.x[0] + 0.2, to = a.x[1] - 0.2; if (isWave) { from = -PI * 0.95; to = 2 * PI * 0.98; } if (n.kind === 'linear') to = Math.min(to, 5);
      const inside = (x: number) => n.f(x) > a.y[0] + 0.15 && n.f(x) < a.y[1] - 0.15;
      while (from < to && !inside(from)) from += 0.05; while (to > from && !inside(to)) to -= 0.05;
      const by = () => pad.byHand(along(a, n.f, from, to, 200), Math.min(pad.W, pad.H) * 0.011);
      // (a wave can be wavy: there the hand goes back on itself)
      if (mode === 'bad' && isWave) return read(await pad.byHand(even(along(a, n.f, from, to, 200), 200).map((p, i) => P(p.x + 46 * pad.k * Math.sin(i / 7), p.y))));
      if (mode === 'bad') return read(await pad.byHand(along(a, x => n.f(x) * 0.5 + Math.sin(x * 5) * (a.y[1] - a.y[0]) * 0.2, -2.6, 3.4, 200)));
      if (mode === 'quick') return read(await by());
      let hand: Promise<Pt[]> | null = null;
      const go = () => { hand = by(); }, [t, cues] = any ? ['Now I draw one, from left to right.', []] as [string, [string, () => void][]] : how();
      await pad.tell('', 'Watch', `${t}${any ? '' : ' Then draw it in one go.'}`, [...cues, ['draw', go]]);
      const raw = await hand!;
      dots = []; pad.tags = [];
      return read(raw);
    },
  };
};
export { Y_C, X_C };
