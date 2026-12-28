// (it. 1144) Areas of Solids on the drawing board: a cylinder drawn opened out — the rectangle that goes round it, then one of its circles — and rolled up. Then
// its r and h can be changed: it opens, gets the new sizes, and closes again
import { boxOf, even, fitOval, neat, P, readShape, type Neat, type Pt } from './engine';
import { LET } from './figures';
import { oval } from './model';
import { clamp, COL, ease, mix, num, type Cue, type Kind, type Pad, type Tag, type Val } from './pad';
import { roundFrom } from './pyth';

const PI = Math.PI, C2 = '#ffa552';
type Net = { r: number; h: number; k: number; wrap: number; top: number; bot: number; roll: number };
export const unfoldKind = (pad: Pad, { touch }: { touch: boolean }): Kind => {
  let net: Net | null = null, step = 0, done = false, keep = false, guide: { p: Pt[]; t: number } | null = null, hot: string | null = null, want: { r: number; h: number } | null = null;
  const size = (r: number, h: number) => Math.min((pad.W * 0.86) / (2 * PI * r), (pad.H * 0.9) / (h + 4 * r));
  const fit = () => { if (net) net.k = size(net.r, net.h); label(); };
  const area = (r: number, h: number): [string, string] => { const w = 2 * 3.14 * r; return [`Area ≈ ${num(w * h + 2 * 3.14 * r * r)}`, `The rectangle, ${num(w)} · ${num(h)}, and two circles of 3.14 · ${num(r)}².`]; };
  const vals = (): Val[] => (['r', 'h'] as const).map(n => ({ n, v: want?.[n] ?? null, c: LET[n], lo: 1, hi: 40, fine: 0.1 }));
  const show = () => pad.out({ verb: 'Cylinder', head: done && net ? [{ t: area(net.r, net.h)[0] }] : [{ t: `${step + 1} of 2` }], vals: vals() });
  const wipe = () => { guide = null; if (keep && net && !done) { keep = false; net.wrap = 1; label(); } else { net = null; want = null; step = 0; done = false; pad.tags = []; } show(); };

  // ——— the wrap round it: flat at roll 0, closed at 1 ———
  const sheet = (n: Net) => {
    // (closed it takes less room: it comes nearer as it rolls up)
    const k = mix(n.k, Math.max(n.k, Math.min((pad.W * 0.5) / (2 * n.r), (pad.H * 0.62) / (n.h + 0.75 * n.r))), n.roll), r = n.r * k, h = n.h * k, T = 0.36 * n.roll, sT = Math.sin(T), cT = Math.cos(T), cx = pad.W / 2, cy = pad.H / 2;
    const at = (x: number, y: number, z: number) => P(cx + x, cy - y * cT - (z - r * n.roll) * sT), wrap = (s: number): [number, number] => { if (n.roll < 0.004) return [s, 0]; const R = r / n.roll, a = s / R; return [R * Math.sin(a), R * (1 - Math.cos(a))]; };
    return { r, h, cx, cy, at, wrap, rim: (y: number) => Array.from({ length: 49 }, (_, i) => { const [x, z] = wrap(-PI * r + (2 * PI * r * i) / 48); return at(x, y, z); }), disc: (up: boolean) => { const th = (n.roll * PI) / 2, m = up ? 1 : -1; return Array.from({ length: 61 }, (_, i) => { const a = (2 * PI * i) / 60, rho = r + r * Math.sin(a); return at(r * Math.cos(a), m * (h / 2 + rho * Math.cos(th)), rho * Math.sin(th)); }); } };
  };
  const paint = () => {
    const { g, W, H, k } = pad, u = Math.min(W, H) / 13; g.fillStyle = '#26364a'; for (let x = (W / 2) % u; x < W; x += u) for (let y = (H / 2) % u; y < H; y += u) g.fillRect(x - k, y - k, 2 * k, 2 * k);
    if (guide) pad.line(guide.p.slice(0, Math.max(2, Math.round(guide.p.length * guide.t))), '#ffffff66', 2.4, false, [8, 8]);
    const n = net; if (!n) return;
    const s = sheet(n), disc = (up: boolean, on: number) => { if (on <= 0) return; const p = s.disc(up); g.globalAlpha = on; pad.path(p, true); g.fillStyle = `${C2}55`; g.fill(); pad.line(p, C2, hot === 'r' ? 5 : 3.4, true); g.globalAlpha = 1; };
    disc(false, n.bot);
    if (n.wrap) {
      const half = Math.min(PI * s.r, n.roll ? (PI * s.r) / 2 / n.roll : 1e9), part = (a: number, b: number, c: string) => { if (b - a < 0.5) return; const e = Array.from({ length: 33 }, (_, i) => s.wrap(mix(a, b, i / 32))); pad.path([...e.map(([x, z]) => s.at(x, -s.h / 2, z)), ...e.reverse().map(([x, z]) => s.at(x, s.h / 2, z))], true); g.fillStyle = c; g.fill(); };
      part(-PI * s.r, -half, 'rgba(24,84,112,.75)'); part(half, PI * s.r, 'rgba(24,84,112,.75)'); part(-half, half, 'rgba(60,185,240,.5)');
      pad.line(s.rim(s.h / 2), COL.yours, 3.4); pad.line(s.rim(-s.h / 2), COL.yours, 3.4);
      for (const e of [-1, 1]) { const [x, z] = s.wrap(e * PI * s.r); if (n.roll < 0.97) pad.line([s.at(x, -s.h / 2, z), s.at(x, s.h / 2, z)], COL.yours, 3.4); else pad.line([s.at(e * s.r, -s.h / 2, s.r), s.at(e * s.r, s.h / 2, s.r)], COL.yours, 3.4); }
    }
    disc(true, n.top);
  };
  const label = () => {
    const n = net; if (!n || !n.wrap || (n.roll > 0 && n.roll < 1)) { pad.tags = []; return; }
    const s = sheet(n), flat = n.roll === 0, box = { x: 3, y: 3, w: pad.W - 6, h: pad.H - 6 }, t: Tag[] = [], lines: Pt[][] = [];
    if (flat) {
      // (inside the rectangle: only its own empty middle; the circle's in the circle)
      t.push({ at: P(s.cx, s.cy), t: `2 · 3.14 · ${num(n.r)} ≈ ${num(6.28 * n.r)}`, c: COL.yours, px: 16, to: [0, 0] }, { at: P(s.cx - PI * s.r, s.cy), t: `h = ${num(n.h)}`, c: LET.h, px: 16, to: [1, 0] }); if (n.top) t.push({ at: P(s.cx, s.cy - s.h / 2 - s.r), t: `r = ${num(n.r)}`, c: LET.r, px: 16, to: [0, 0] });
      lines.push([P(s.cx - PI * s.r, s.cy - s.h / 2), P(s.cx + PI * s.r, s.cy - s.h / 2), P(s.cx + PI * s.r, s.cy + s.h / 2), P(s.cx - PI * s.r, s.cy + s.h / 2), P(s.cx - PI * s.r, s.cy - s.h / 2)]);
    } else { const rim = [...s.rim(-s.h / 2), ...s.disc(false)], b = boxOf(rim), a = boxOf([...rim, ...s.disc(true), ...s.rim(s.h / 2)]); t.push({ at: P(b.x + b.w / 2, b.y + b.h), t: `r = ${num(n.r)}`, c: LET.r, px: 17, to: [0, 1] }, { at: P(a.x, a.y + a.h / 2), t: `h = ${num(n.h)}`, c: LET.h, px: 17, to: [-1, 0] }); lines.push([P(a.x, a.y), P(a.x + a.w, a.y), P(a.x + a.w, a.y + a.h), P(a.x, a.y + a.h), P(a.x, a.y)]); }
    pad.place(t, lines, box);
  };
  const job = (): Pt[] => { if (step === 0 || !net) { const w = pad.W * 0.72, h = Math.min(pad.H * 0.3, w * 0.42), x = pad.W / 2, y = pad.H / 2; return [P(x - w / 2, y - h / 2), P(x + w / 2, y - h / 2), P(x + w / 2, y + h / 2), P(x - w / 2, y + h / 2), P(x - w / 2, y - h / 2)]; } const s = sheet(net); return oval(s.cx, s.cy - s.h / 2 - s.r, s.r, s.r, -1.9, 4.3); };
  const hint = () => { guide = { p: even(job(), 90), t: 0 }; void pad.tween(900, t => { if (guide) guide.t = t; }); };
  const roll = (ms = 2200) => { pad.tags = []; return pad.tween(ms, t => { if (net) net.roll = ease(t); }).then(() => { if (net) net.roll = 1; label(); }); };
  const named = (n: Neat | null) => (n ? `That is ${n.name}` : 'Too wavy to read');
  const read = async (raw: Pt[]) => {
    const r = readShape(raw), n = r.ok ? neat(r) : null;
    if (step === 0) {
      if (n?.name !== 'a rectangle' && n?.name !== 'a square') return pad.nope(raw, named(n), 'Around a cylinder, opened out, there is a rectangle.');
      // (the whole r and h whose rectangle is nearest to the drawn one)
      const b = boxOf(n.pts), q = b.w / b.h; let best = { r: 2, h: 4, d: 1e9 }; for (const R of [1, 2, 3]) for (let h = 2; h <= 9; h++) { const d = Math.abs(Math.log((6.283 * R) / h / q)) + (R === 2 ? 0 : 0.04); if (d < best.d) best = { r: R, h, d }; }
      net = { r: best.r, h: best.h, k: size(best.r, best.h), wrap: 0, top: 0, bot: 0, roll: 0 }; want = { r: best.r, h: best.h }; step = 1; show(); const s = sheet(net), x = PI * s.r, y = s.h / 2;
      return pad.tell('ok', 'The rectangle around it', `As long as the circle around it, ${num(6.28 * best.r)}, and ${best.h} high. Now one circle, over it or under it.`, [['The', () => { guide = null; void pad.slide(raw, roundFrom(raw, [P(s.cx - x, s.cy - y), P(s.cx + x, s.cy - y), P(s.cx + x, s.cy + y), P(s.cx - x, s.cy + y)]), COL.yours).then(() => { if (net) net.wrap = 1; label(); }); }], ['Now', hint]]);
    }
    const o = r.oval && r.ok ? r.oval : fitOval(even(raw, 96), false), m = net!, s = sheet(m); if (!o || o.round < 230 || o.off > 0.058) return pad.nope(raw, named(n), 'The top and the bottom of a cylinder are circles.');
    const up = o.cy < s.cy; if (Math.abs(o.cy - s.cy) < s.h * 0.35) return pad.nope(raw, 'Outside the rectangle', 'The circle sits over it or under it.');
    const y = s.cy + (up ? -1 : 1) * (s.h / 2 + s.r); let put = false;
    await pad.tell('ok', 'The other circle is the same', '', [['The', () => { guide = null; void pad.slide(raw, roundFrom(raw, oval(s.cx, y, s.r, s.r).slice(0, -1)), C2).then(() => { m[up ? 'top' : 'bot'] = 1; return pad.tween(500, t => { m[up ? 'bot' : 'top'] = t; }); }).then(() => { label(); put = true; }); }]]);
    while (!put) await pad.rest(60);
    await pad.rest(500);
    let closed = false; await pad.tell('ok', 'Now it rolls up', '', [['rolls', () => { void roll().then(() => { closed = true; }); }]]); while (!closed) await pad.rest(60);
    end();
  };
  const heat = (): Cue[] => [['rectangle,', () => { hot = 'h'; pad.wake(); }], ['circles', () => { hot = 'r'; void pad.rest(1200).then(() => { hot = null; }); }]];
  const end = () => { done = true; show(); pad.out({ drawn: true }); const [b, t] = area(net!.r, net!.h); void pad.tell('ok', b, t, heat()); };
  return {
    fit, paint, wipe, read,
    open: () => { show(); void pad.tell('', touch ? 'Draw a rectangle with your finger' : 'Draw a rectangle', 'It goes around the cylinder: the side of it, opened out.', [['goes', hint]]); },
    keeps: () => { keep = !!net && !done; return keep; },
    set: (n, v) => {
      if (!net || !want || !done) return; const m = net, a = { r: m.r, h: m.h, k: m.k }, b = { ...want, [n]: clamp(v, 1, 40) }, kb = size(b.r, b.h); want = b; pad.stop(); pad.tags = [];
      pad.out({ vals: vals(), drawn: true, head: [] }); void pad.tell('', `${n} = ${num(b[n as 'r' | 'h'])}`);
      void pad.tween(650, t => { m.roll = 1 - ease(t); }).then(() => pad.tween(450, t => { const e = ease(t); m.r = mix(a.r, b.r, e); m.h = mix(a.h, b.h, e); m.k = mix(a.k, kb, e); })).then(() => { m.r = b.r; m.h = b.h; m.k = kb; label(); return pad.rest(500); }).then(() => roll(1100)).then(end);
    },
    show: async how => {
      if (how === 'bad') return read(await pad.byHand(even(job(), 200).map((p, i) => P(p.x + 26 * pad.k * Math.sin(i / 4), p.y + 36 * pad.k * Math.cos(i / 5))), 4));
      let hand: Promise<Pt[]> | null = null; const go = () => { guide = null; hand = pad.byHand(job(), Math.min(pad.W, pad.H) * 0.009); };
      if (how) go(); else await pad.tell('', 'Watch', 'I draw the rectangle that goes around the cylinder.', [['rectangle', go]]);
      await read(await hand!); await pad.rest(400); go(); await read(await hand!);
    },
  };
};
