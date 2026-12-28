// (it. 1144) Pythagoras on the drawing board: a right triangle drawn by hand, the squares grow on its sides, the two small ones make the big one.
// "This triangle": the page's legs, counted on the dots; "Any": the hand's own. The legs can be changed after
import { dist, even, neat, P, readShape, type Pt } from './engine';
import { COL, clamp, ease, int, mix, num, type Kind, type Pad, type Part, type Tag, type Val } from './pad';

export type PythAsk = { a: number; b: number; any: boolean; touch: boolean; drew?: (v: { a: number; b: number }) => void };
const A_C = '#f2b84b', B_C = '#3cc4b4', C_C = '#ef7d6d';
type Tri = { p: [Pt, Pt, Pt]; a: number; b: number; k: number; kc: number; ink: number };

/** the points of a closed shape, from the one nearest to where the hand began, the way the hand went */
export const roundFrom = (raw: Pt[], pts: Pt[], n = 120): Pt[] => {
  const L = even([...pts, pts[0]], 400), turn = (p: Pt[]) => p.reduce((m, q, i) => m + q.x * p[(i + 1) % p.length].y - p[(i + 1) % p.length].x * q.y, 0), d = Math.sign(turn(raw)) === Math.sign(turn(pts)) ? 1 : -1;
  let at = 0; L.forEach((q, i) => { if (dist(q, raw[0]) < dist(L[at], raw[0])) at = i; });
  return Array.from({ length: n }, (_, i) => L[(((at + d * Math.round((399 * i) / (n - 1))) % 399) + 399) % 399]);
};

export const pythKind = (pad: Pad, { a: a0, b: b0, any, touch, drew }: PythAsk): Kind => {
  let T = { a: a0, b: b0 }, u = 30, tri: Tri | null = null, guide = 0, now: { a: number; b: number } | null = null;
  // one square = the room between two dots
  const fit = () => { u = any ? Math.min(pad.W, pad.H) / 11 : Math.min(pad.W / (Math.max(T.a, 6) + 3), pad.H / (Math.max(T.b, 6) + 3), 60 * pad.k); if (tri) settle(); label(); };
  const paint = () => {
    const { g, W, H } = pad;
    if (!tri || tri.ink < 1) { g.globalAlpha = tri ? 1 - tri.ink : 1; g.fillStyle = '#3a4c60'; const r = Math.min(1.6, u / 12) * pad.k; for (let x = (W / 2) % u; x < W; x += u) for (let y = (H / 2) % u; y < H; y += u) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (guide > 0 && !tri) { const [o, x, y] = spot(); g.globalAlpha = 1; pad.line([o, P(mix(o.x, x.x, clamp(guide, 0, 1)), o.y)], A_C, 2.6, false, [8, 8]); if (guide > 1) pad.line([o, P(o.x, mix(o.y, y.y, guide - 1))], B_C, 2.6, false, [8, 8]); }
    if (tri) drawTri(tri);
  };
  // where the asked one stands, on the dots
  const spot = (): [Pt, Pt, Pt] => { const { W, H } = pad, sx = (W / 2) % u, sy = (H / 2) % u, x = sx + u * Math.round(((W - T.a * u) / 2 - sx) / u), y = sy + u * Math.round(((H + T.b * u) / 2 - sy) / u); return [P(x, y), P(x + T.a * u, y), P(x, y - T.b * u)]; };
  // the size and the place at which the triangle and its three squares fit
  const big = (a: number, b: number): [Pt, Pt, Pt] => { const k = Math.min(pad.W / (a + 2 * b), pad.H / (2 * a + b)) * 0.93, x = (pad.W - (a + 2 * b) * k) / 2 + b * k, y = (pad.H - (2 * a + b) * k) / 2 + (a + b) * k; return [P(x, y), P(x + a * k, y), P(x, y - b * k)]; };
  const settle = () => { if (tri) tri.p = big(tri.a, tri.b); };
  const sq = (p: Pt, q: Pt, s: number, k: number): Pt[] => { const dx = (q.x - p.x) * k, dy = (q.y - p.y) * k; return [p, q, P(q.x + s * dy, q.y - s * dx), P(p.x + s * dy, p.y - s * dx)]; };
  const mid = (p: Pt[]) => P(p.reduce((m, q) => m + q.x, 0) / p.length, p.reduce((m, q) => m + q.y, 0) / p.length);
  const drawTri = (t: Tri) => {
    const { g, k } = pad, [o, a, b] = t.p, unit = dist(o, a) / t.a;
    const square = (p: Pt[], c: string, n: number) => {
      pad.path(p, true); g.fillStyle = `${c}2b`; g.fill();
      if (n && unit > 7 * k) { const [A, B, C, D] = p; for (let i = 1; i < n; i++) { const m = i / n; pad.line([P(mix(A.x, B.x, m), mix(A.y, B.y, m)), P(mix(D.x, C.x, m), mix(D.y, C.y, m))], `${c}55`, 1); pad.line([P(mix(A.x, D.x, m), mix(A.y, D.y, m)), P(mix(B.x, C.x, m), mix(B.y, C.y, m))], `${c}55`, 1); } }
      pad.line(p, c, 3.2, true);
    };
    if (t.k > 0) { square(sq(o, a, -1, t.k), A_C, t.k >= 1 ? t.a : 0); square(sq(o, b, 1, t.k), B_C, t.k >= 1 ? t.b : 0); }
    if (t.kc > 0) square(sq(a, b, -1, t.kc), C_C, 0);
    pad.path([o, a, b], true); g.fillStyle = '#ffffff18'; g.fill(); pad.line([o, a, b], '#fff', 3.9, true);
    const s = Math.min(13 * k, dist(o, a) / 3, dist(o, b) / 3); pad.line([P(o.x + s, o.y), P(o.x + s, o.y - s), P(o.x, o.y - s)], COL.b, 2);
  };
  // the words in the middle of the squares, or by the legs before the squares are there; each on its own plate
  const label = () => {
    if (!tri) { const t: Tag[] = []; if (guide >= 1) { const [o, x, y] = spot(); t.push({ at: mid([o, x]), t: String(T.a), c: A_C, to: [0, 1] }); if (guide >= 2) t.push({ at: mid([o, y]), t: String(T.b), c: B_C, to: [-1, 0] }); pad.place(t, [[o, x], [o, y]], { x: 3, y: 3, w: pad.W - 6, h: pad.H - 6 }); } else pad.tags = []; return; }
    const [o, a, b] = tri.p, put = (t: string, c: string, at: Pt, room: number): Tag => { const px = clamp((room / pad.k) * 0.2, 13, 19), w = t.length * px * 0.6 * pad.k + 8 * pad.k, h = (px + 5) * pad.k; return { at, t, c, px, box: { x: at.x - w / 2, y: at.y - h / 2, w, h } }; }, L: Tag[] = [];
    if (tri.k >= 1) L.push(put(`${tri.a}² = ${tri.a ** 2}`, A_C, mid(sq(o, a, -1, 1)), dist(o, a)), put(`${tri.b}² = ${tri.b ** 2}`, B_C, mid(sq(o, b, 1, 1)), dist(o, b)));
    else { pad.place([{ at: mid([o, a]), t: String(tri.a), c: A_C, to: [0, 1] }, { at: mid([o, b]), t: String(tri.b), c: B_C, to: [-1, 0] }], [[o, a], [o, b], [a, b]], { x: 3, y: 3, w: pad.W - 6, h: pad.H - 6 }); return; }
    if (tri.kc >= 1) L.push(put(`c² = ${tri.a ** 2 + tri.b ** 2}`, C_C, mid(sq(a, b, -1, 1)), dist(a, b)));
    pad.tags = L;
  };
  const head = (v: { a: number; b: number } | null, c = '?'): Part[] => [{ t: v ? String(v.a) : 'a', c: A_C, i: !v }, { t: '² + ' }, { t: v ? String(v.b) : 'b', c: B_C, i: !v }, { t: '² = ' }, { t: v && c !== '?' ? c : 'c', c: C_C, i: c === '?' }, { t: '²' }];
  const vals = (v: { a: number; b: number } | null, c: string | null = null): Val[] => [{ n: 'a', v: v?.a ?? null, c: A_C, lo: 1, hi: 15 }, { n: 'b', v: v?.b ?? null, c: B_C, lo: 1, hi: 15 }, { n: 'c', v: null, c: C_C, lo: 0, hi: 0, still: c ?? '?' }];
  const root = (a: number, b: number) => { const c = Math.hypot(a, b); return Number.isInteger(c) ? String(c) : `≈ ${num(c)}`; };
  const wipe = () => { tri = null; guide = 0; now = null; pad.out({ head: head(any ? null : T), vals: vals(any ? null : T), table: null }); };
  // the squares, one word at a time
  const squares = async (first: string) => {
    const t = tri!, { a, b } = t, from = t.p, c = Math.hypot(a, b), to = big(a, b);
    if (any) drew?.({ a, b });
    pad.out({ drawn: true, head: head({ a, b }), vals: vals({ a, b }) });
    await pad.tell('ok', first, 'Build a square on each leg.', [['square', () => { void pad.tween(700, x => { const e = ease(x); t.p = from.map((v, i) => P(mix(v.x, to[i].x, e), mix(v.y, to[i].y, e))) as Tri['p']; t.ink = e; pad.tags = []; }).then(() => pad.tween(700, x => { t.k = ease(x); })).then(() => { t.k = 1; label(); }); }]]);
    while (t.k < 1) await pad.rest(60);
    await pad.tell('ok', `${a * a} + ${b * b} = ${a * a + b * b}`, 'Together, the two make the square on the long side.', [['Together', () => { void pad.tween(800, x => { t.kc = ease(x); }).then(() => { t.kc = 1; label(); }); }]]);
    const r = root(a, b); pad.out({ vals: vals({ a, b }, r.replace('≈ ', '')), head: head({ a, b }, Number.isInteger(c) ? r : '?') });
    await pad.tell('ok', `c ${Number.isInteger(c) ? '=' : '≈'} ${r.replace('≈ ', '')}`, `The square root of ${a * a + b * b}${Number.isInteger(c) ? '' : ', rounded'}: the long side.`);
  };
  const read = async (raw: Pt[]) => {
    const r = readShape(raw), n = r.ok ? neat(r) : null;
    if (n?.name !== 'a triangle') return pad.nope(raw, n ? `That is ${n.name}` : 'Too wavy to read', n ? 'Draw a triangle with one right angle.' : 'Try again, a little slower, and end where you began.');
    if (n.right < 0) return pad.nope(raw, 'No right angle here', 'One corner has to be square, like the corner of a page.');
    const o = n.pts[n.right], [p, q] = [n.pts[(n.right + 1) % 3], n.pts[(n.right + 2) % 3]], up = Math.abs(p.x - o.x) < Math.abs(q.x - o.x) ? p : q, side = up === p ? q : p, da = dist(side, o) / u, db = dist(up, o) / u, a = clamp(Math.round(da), 1, 15), b = clamp(Math.round(db), 1, 15), slack = Math.max(0.95, (15 * pad.k) / u);
    if (!any && (Math.abs(da - T.a) > slack || Math.abs(db - T.b) > slack)) { await pad.tell('no', `Your legs are ${a} and ${b}`, `They should be ${T.a} across and ${T.b} up. Count the dots.`, [['across', guideTo]]); return; }
    const L = any ? { a, b } : T, sx = Math.sign(side.x - o.x) || 1, sy = Math.sign(up.y - o.y) || -1, at: Pt[] = [o, P(o.x + sx * L.a * u, o.y), P(o.x, o.y + sy * L.b * u)];
    now = L;
    let laid = false;
    await pad.tell('ok', any ? `Your legs: ${L.a} and ${L.b}` : `Yes, legs ${L.a} and ${L.b}`, 'With one right angle.', [[any ? 'Your' : 'Yes', () => { void pad.slide(raw, roundFrom(raw, at), COL.ink).then(() => { tri = { p: at as Tri['p'], a: L.a, b: L.b, k: 0, kc: 0, ink: 0 }; laid = true; label(); pad.out({ vals: vals(L), head: head(L) }); }); }]]);
    while (!laid) await pad.rest(60);
    await squares('Now the squares');
  };
  const guideTo = () => { guide = 0.001; void pad.tween(1500, t => { const was = guide; guide = 0.001 + 2 * ease(t); if ((was < 1 && guide >= 1) || (was < 2 && guide >= 2)) label(); }).then(() => { guide = 2; label(); }); };
  const path = (L: { a: number; b: number }): Pt[] => { const x = (pad.W - L.a * u) / 2, y = (pad.H + L.b * u) / 2, c = any ? [P(x, y), P(x, y - L.b * u), P(x + L.a * u, y)] : (([o, p, q]) => [o, q, p])(spot()); const p = even([...c, c[0]], 160); return p.slice(0, 157); };
  return {
    fit, paint, wipe, read,
    open: () => { fit(); if (any) void pad.tell('', `Draw a right triangle${touch ? ' with your finger' : ''}`, 'In one go, one corner square. I measure its legs.'); else void pad.tell('', `Draw a right triangle: legs ${T.a} and ${T.b}`, `Go ${T.a} across and ${T.b} up. One is the room between two dots.`, [['across', guideTo]]); },
    set: (k, v) => {
      const o = any ? now : T; if (!o) return;
      const L = { a: k === 'a' ? v : o.a, b: k === 'b' ? v : o.b };
      if (!any && !tri) { T = L; fit(); pad.start(); return; }
      if (!any) T = L;
      // (the triangle and its squares are made again with the new legs)
      pad.stop(); now = L; if (any) drew?.(L); tri = { p: big(L.a, L.b), a: L.a, b: L.b, k: 1, kc: 1, ink: 1 }; label(); const c = root(L.a, L.b), whole = !c.startsWith('≈');
      pad.out({ drawn: true, vals: vals(L, c.replace('≈ ', '')), head: head(L, whole ? c : '?') }); pad.wake();
      void pad.tell('ok', `${L.a ** 2} + ${L.b ** 2} = ${L.a ** 2 + L.b ** 2}`, `So c ${whole ? '=' : '≈'} ${c.replace('≈ ', '')}.`);
    },
    show: async how => {
      const L = any ? { a: int(3, 6), b: int(3, 6) } : T;
      if (how === 'bad') return read(await pad.byHand(path(L).map((p, i) => P(p.x + 34 * pad.k * Math.sin(i / 5), p.y + 34 * pad.k * Math.cos(i / 4))), 4));
      const by = () => pad.byHand(path(L), Math.min(pad.W, pad.H) * 0.009);
      if (how === 'quick') return read(await by());
      let hand: Promise<Pt[]> | null = null; const go = () => { hand = by(); };
      await pad.tell('', 'Watch', any ? 'I draw a triangle with one right angle.' : `Go ${L.a} across and ${L.b} up. Then draw all three sides in one go.`, [...(any ? [] : [['across', guideTo] as [string, () => void]]), ['draw', go]]);
      const raw = await hand!; guide = 0; label();
      return read(raw);
    },
  };
};
