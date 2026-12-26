"use client";

// (it. 993, Julian — mock-up "the triangle comes to its line": "when we work out e or s, take that triangle out of the
// pyramid, put it next to its line, work Pythagoras on it, then glue it back") A right triangle of the pyramid — h, R, e
// or h, r, s — lifted off the picture: its three sides glide (slowly, 1.5 s) from where they are in the pyramid to a flat
// right triangle at the start of its formula line, the line lights up while the voice works it out, then the sides glide
// back into the pyramid. Drawn over the page (fixed), its two ends read again at every frame — the page may scroll, the
// pyramid may turn. Held while paused; at once while « / » seeks
// (it. 994, Julian: "the same for every shape") any right triangle of a shape: the cylinder's and the cone's h – r – D,
// the sphere's r – r – D, the cube's a – a – d and a – d – D. A triangle is named by `kind` (the shape's picture tells
// where its corners are: TriAnchors); its first two sides are the legs (the first one standing up), the third the long side
import { stuckBottom } from '../../explorer/stickFig';
import { BIG } from '../../testing/picFit';
import { type ReactElement } from 'react';
import { pauseState, seek } from '../../math/timing';
import { type TriAnchors } from './VolSpin';
import { RIGHT, soft } from './volGeo';

// what a triangle is: its name, its two legs' real lengths (its shape), its three sides' names and colours
export type TriSpec = { kind: string; hh: number; bb: number; labels: [string, string, string]; cols: [string, string, string] };
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const OUT_MS = 1350; // (it. 1013: landed as the voice says "Pythagoras"; 1500 before)
const BACK_MS = 1500, MIN_HOLD_MS = 900;
const NS = 'http://www.w3.org/2000/svg';
// the flat triangle in a box: the right angle at the bottom left, h going up, the base along the bottom, in its real
// proportions (h, and R or r)
// (it. 1025: h = 1, r = 25 — a triangle that thin is only a line: drawn less thin)
function flat(x: number, y: number, w: number, hg: number, h0: number, bb: number): number[][] {
  const hh = bb * soft(h0 / bb, 0.9);
  const sc = Math.min(w / Math.max(bb, 0.01), hg / Math.max(hh, 0.01)), W = bb * sc, H = hh * sc, x0 = x + (w - W) / 2, y0 = y + (hg + H) / 2;
  return [[x0, y0 - H], [x0, y0], [x0 + W, y0]];
}

// (it. 1003, Julian) the triangle's big copy, which stays by its line: the same places while it flies and once landed
const BW = 240, BH = 184;
// (it. 1034: drawn bigger on a tablet or a computer — the room around it grows with it, so it lands where it is drawn)
const flatIn = (x: number, y: number, w: number, hh: number, bb: number) => { const k = w / BW; return flat(x + 62 * k, y + 8 * k, w - 96 * k, (w * BH) / BW - 34 * k, hh, bb); };
const places = ([a, b, c]: number[][]) => {
  const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L;
  if (nx * (b[0] - mx) + ny * (b[1] - my) > 0) { nx = -nx; ny = -ny; }
  return { h: [(a[0] + b[0]) / 2 - 7, (a[1] + b[1]) / 2], b: [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 14], c: [mx + nx * 14, my + ny * 14] };
};
// (it. 1013, Julian: "sharp lines, edged, no glow") the triangle's three sides as bands w wide that meet in sharp points: each
// side a quad between the triangle a hair bigger and a hair smaller
const bands = (P: number[][], w: number): string[] => {
  const g = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  const off = (d: number) => {
    const L = P.map((p, i) => { const q = P[(i + 1) % 3], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * (g[0] - p[0]) + ny * (g[1] - p[1]) > 0) { nx = -nx; ny = -ny; } return { x: p[0] + nx * d, y: p[1] + ny * d, dx, dy }; });
    return L.map((m, i) => { const n = L[(i + 2) % 3], det = n.dx * m.dy - n.dy * m.dx; if (Math.abs(det) < 1e-6) return [m.x, m.y]; const u = ((m.x - n.x) * m.dy - (m.y - n.y) * m.dx) / det; return [n.x + n.dx * u, n.y + n.dy * u]; });
  };
  const O = off(w / 2), I = off(-w / 2);
  return [0, 1, 2].map(i => [O[i], O[(i + 1) % 3], I[(i + 1) % 3], I[i]].map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' '));
};
const val = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)}` : v.toFixed(2));
const about = (v: number) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? '=' : '≈');
const words = ({ labels: [n0, n1, n2], hh, bb }: TriSpec) => [`${n0} ${about(hh)} ${val(hh)}`, `${n1} ${about(bb)} ${val(bb)}`, n2];
const INK = { paintOrder: 'stroke', stroke: '#0b0f14', strokeWidth: 3.5, fontFamily: 'Inter, system-ui, sans-serif' } as const;
export function TriBig({ spec, landed }: { spec: TriSpec; landed: boolean }): ReactElement {
  // (it. 1056, Julian: "the triangle brought down: thin lines, and big — on the phone too") 1.6× on a tablet or computer, 1.3× on a
  // phone (1× before); its sides about 1.7 px wide as seen, whatever its size (3 units before: 3–5 px)
  // (it. 1059, Julian: "bigger — there is room on a tablet and a computer —, the phone's in proportion; thin sides") 2.2× on a
  // tablet or computer (as far as its column allows), 1.3× on a phone (it fills the column); the words ~24 / 20 px whatever the size
  const sc = BIG() ? 2.2 : 1.3, fz = (BIG() ? 24 : 20) / sc, ink = { ...INK, strokeWidth: 3.5 * (fz / 16) };
  const P = flatIn(0, 0, BW, spec.hh, spec.bb), b = P[1], at = places(P), [c0, c1, c2] = spec.cols, [w0, w1, w2] = words(spec), z = 14, side = bands(P, 1.7 / sc);
  return (
    <span data-vo-tri={spec.kind} data-wand-skip aria-hidden="true" className="relative z-10 block mx-auto my-1 w-full overflow-hidden" style={{ maxWidth: BW * sc, animation: 'voTriRoomBig .8s cubic-bezier(.45,0,.25,1) both' }}>
      <svg viewBox={`0 0 ${BW} ${BH}`} className="block w-full h-auto overflow-visible" style={{ opacity: landed ? 1 : 0 }}>
        <polygon points={P.map(p => p.join(',')).join(' ')} fill="#5eead4" fillOpacity={0.1} />
        <polygon points={`${b[0]},${b[1]} ${b[0]},${b[1] - z} ${b[0] + z},${b[1] - z} ${b[0] + z},${b[1]}`} fill={RIGHT} fillOpacity={0.22} />
        <polyline points={`${b[0]},${b[1] - z} ${b[0] + z},${b[1] - z} ${b[0] + z},${b[1]}`} fill="none" stroke={RIGHT} strokeWidth={1.2 / sc} />
        {[c0, c1, c2].map((col, i) => <polygon key={i} points={side[i]} fill={col} />)}
        <text x={at.h[0]} y={at.h[1]} fill={c0} fontSize={fz} fontWeight={800} textAnchor="end" dominantBaseline="middle" style={ink}>{w0}</text>
        <text x={at.b[0]} y={at.b[1]} fill={c1} fontSize={fz} fontWeight={800} textAnchor="middle" dominantBaseline="middle" style={ink}>{w1}</text>
        <text x={at.c[0]} y={at.c[1]} fill={c2} fontSize={fz} fontWeight={800} textAnchor="start" dominantBaseline="middle" style={ink}>{w2}</text>
      </svg>
    </span>
  );
}

// the little triangle at the start of its line (where the real one comes to)
// (it. 1037, Julian: "the triangle left of Pythagoras is small — taller, in proportion, on every device") 1.55× (2.2 × 1.7em before)
const ICON_W = '3.4em', ICON_H = '2.65em';
export function TriIcon({ spec }: { spec: TriSpec }): ReactElement {
  const W = 36, H = 28, [a, b, c] = flat(4, 3, W - 8, H - 6, spec.hh, spec.bb), z = 4, [c0, c1, c2] = spec.cols;
  return (
    <span data-vo-tri={spec.kind} aria-hidden="true" className="inline-block align-middle mr-[0.45em] transition-opacity duration-300" style={{ width: ICON_W, height: ICON_H }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-full overflow-visible">
        <polygon points={[a, b, c].map(p => p.join(',')).join(' ')} fill={c2} fillOpacity={0.16} />
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c0} strokeWidth={1.6} strokeDasharray="3 2.5" />
        <line x1={b[0]} y1={b[1]} x2={c[0]} y2={c[1]} stroke={c1} strokeWidth={1.6} strokeDasharray="3 2.5" />
        <line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={c2} strokeWidth={2} strokeLinecap="round" />
        <polyline points={`${b[0]},${b[1] - z} ${b[0] + z},${b[1] - z} ${b[0] + z},${b[1]}`} fill="none" stroke={c0} strokeWidth={1} />
      </svg>
    </span>
  );
}

// (it. 994) a phone held upright: its line low on the screen, the balloon (kept on the screen) would come over it — the
// page goes up first, so the line stands with room under it for the balloon
// the page (or the area that scrolls) moved by `by` px in `ms`, eased; held while paused
export function glidePage(by: number, ms: number, area?: Element | null): void {
  const box = area ?? document.scrollingElement ?? document.documentElement;
  let t = 0, was = 0, last = performance.now();
  const step = (now: number) => {
    if (pauseState.paused) return; // (it. 1024: held — Resume puts the page where it has to be)
    t += now - last;
    last = now;
    const y = Math.round(by * ease(Math.min(1, t / ms)));
    if (y !== was) box.scrollBy({ top: y - was, behavior: 'instant' }); // (held: the finger's own scrolling is left alone)
    was = y;
    if (t < ms) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// (`ms`, it. 1010: the page moves in step with the flight — same time, same easing —, so the triangle never leaves it)
export function roomUnder(el: Element | null | undefined, room: number, ms = 0): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect(), need = r.bottom + room - window.innerHeight;
  if (need <= 0) return false;
  let p = el.parentElement;
  while (p && !(/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight)) p = p.parentElement;
  const by = Math.min(need, Math.max(0, r.top - Math.max(80, stuckBottom() + 10)));
  if (by < 4) return false;
  document.body.dataset.pageHeld = String(performance.now() + 2500); // (the triangle comes a moment later: see WandPointer)
  if (ms) { glidePage(by, ms, p); return true; }
  (p ?? window).scrollBy({ top: by, behavior: 'smooth' });
  return true;
}

let busy = false;
// (`hold`: when it may go back — the voice has said its line; `alive`: false once the board is gone)
export function flyTri(o: { spec: TriSpec; anchors: () => TriAnchors | null; slot: () => HTMLElement | null; hold: Promise<unknown>; alive: () => boolean; stay?: boolean; lift?: () => void }): Promise<void> {
  return new Promise<void>(done => {
    if (busy || seek.active || typeof document === 'undefined') { done(); return; }
    busy = true;
    const { kind, hh, bb, labels: [n0, n1, n2], cols: [c0, c1, c] } = o.spec;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-tri-fly', ''); // (while it is out, the page is its to scroll: see WandPointer)
    svg.setAttribute('style', 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:58;overflow:visible;visibility:hidden');
    const mk = <K extends keyof SVGElementTagNameMap>(tag: K, at: Record<string, string | number>): SVGElementTagNameMap[K] => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, String(v))); svg.appendChild(e); return e; };
    const glow = mk('polygon', { fill: c, 'fill-opacity': 0.18 });
    const lh = mk('line', { stroke: c0, 'stroke-width': 1.4, 'stroke-dasharray': '5 4', 'stroke-linecap': 'round' });
    const lb = mk('line', { stroke: c1, 'stroke-width': 1.4, 'stroke-dasharray': '5 4', 'stroke-linecap': 'round' });
    const sides = o.stay ? [c0, c1, c].map(col => mk('polygon', { fill: col })) : [];
    const lc = mk('line', { stroke: c, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    const ra = mk('polyline', { fill: 'none', stroke: o.stay ? RIGHT : c0, 'stroke-width': o.stay ? 1.8 : 1.2 });
    const txt = (s: string, fill: string) => { const e = mk('text', { fill, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle', 'dominant-baseline': 'middle', style: 'paint-order:stroke;stroke:#0b0f14;stroke-width:3.5px;font-family:Inter,system-ui,sans-serif' }); e.textContent = s; return e; };
    const W = o.stay ? words(o.spec) : [n0, n1, n2];
    const th = txt(W[0], o.stay ? c0 : '#fff'), tb = txt(W[1], o.stay ? c1 : '#fff'), tc = txt(W[2], o.stay ? c : '#fff');
    if (o.stay) { th.setAttribute('text-anchor', 'end'); tc.setAttribute('text-anchor', 'start'); }
    document.body.appendChild(svg);
    const slot0 = o.slot(), row = slot0?.closest<HTMLElement>('[data-vo-line]') ?? null;
    if (slot0) {
      slot0.style.opacity = '0';
      // (its line out of sight — a phone held upright: the page brings it in)
      const r = slot0.getBoundingClientRect();
      if (!o.stay && (r.bottom > window.innerHeight - 8 || r.top < 0)) slot0.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    if (row) { row.style.transition = 'background-color .4s'; row.style.borderRadius = '10px'; }
    let held = false;
    void o.hold.then(() => { held = true; });
    const src = (): number[][] | null => {
      const a = o.anchors(), m = a?.svg?.getScreenCTM();
      if (!a || !m) return null;
      const P = a?.tris[kind];
      if (!P) return null;
      return P.map(p => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f]);
    };
    // (it. 996, Julian: "bigger while it stays there"; it. 997: and over no word) it lands big — about 92 × 66 px —: the
    // little one's place in the line grows to that size, the words making room, and grows back as it leaves
    const room = (on: boolean) => { if (!slot0) return; slot0.style.width = on ? '92px' : ICON_W; slot0.style.height = on ? '66px' : ICON_H; };
    const tgt = (): number[][] | null => {
      const s = o.slot(); if (!s) return null;
      const r = s.getBoundingClientRect();
      if (o.stay) return flatIn(r.left, r.top, r.width, hh, bb);
      return flat(r.left + 2, r.top + 4, r.width - 8, r.height - 22, hh, bb);
    };
    if (slot0 && !o.stay) { slot0.style.transition = 'width .8s cubic-bezier(.45,0,.25,1), height .8s cubic-bezier(.45,0,.25,1), opacity .3s'; room(true); }
    const finish = () => { svg.remove(); if (slot0) slot0.style.opacity = ''; if (slot0 && !o.stay) { slot0.style.width = ICON_W; slot0.style.height = ICON_H; } if (row) row.style.backgroundColor = ''; busy = false; done(); };
    let phase = o.stay ? -1 : 0, t = 0, last = performance.now();
    const step = (now: number) => {
      if (!o.alive() || seek.active) { finish(); return; }
      if (!pauseState.paused) t += now - last;
      last = now;
      let u: number;
      if (phase === -1) { u = 0; glow.setAttribute('fill', '#5eead4'); glow.setAttribute('fill-opacity', String(0.2 + 0.3 * Math.abs(Math.sin(t / 160)))); if (t >= 650) { phase = 0; t = 0; o.lift?.(); glow.setAttribute('fill', c); glow.setAttribute('fill-opacity', '0.18'); } }
      else if (phase === 0) { u = ease(Math.min(1, t / OUT_MS)); if (t >= OUT_MS) { if (o.stay) { finish(); return; } phase = 1; t = 0; } }
      else if (phase === 1) { u = 1; if (held && t >= MIN_HOLD_MS) { phase = 2; t = 0; room(false); } }
      else { u = 1 - ease(Math.min(1, t / BACK_MS)); if (t >= BACK_MS) { finish(); return; } }
      const G = tgt(), S = src() ?? G;
      if (G && S) {
        const P = S.map((p, i) => [p[0] + (G[i][0] - p[0]) * u, p[1] + (G[i][1] - p[1]) * u]), [a, b, cc] = P;
        const seg = (l: SVGLineElement, p: number[], q: number[]) => { l.setAttribute('x1', String(p[0])); l.setAttribute('y1', String(p[1])); l.setAttribute('x2', String(q[0])); l.setAttribute('y2', String(q[1])); };
        if (o.stay) { [lh, lb, lc].forEach(l => l.setAttribute('opacity', '0')); bands(P, 1.7).forEach((q, i) => sides[i].setAttribute('points', q)); }
        seg(lh, a, b); seg(lb, b, cc); seg(lc, a, cc);
        svg.style.visibility = 'visible'; // (placed: until now its words stood in the screen's corner)
        glow.setAttribute('points', P.map(p => p.join(',')).join(' '));
        const z = o.stay ? 6 + 8 * u : 6;
        ra.setAttribute('points', `${b[0]},${b[1] - z} ${b[0] + z},${b[1] - z} ${b[0] + z},${b[1]}`);
        ra.setAttribute('opacity', u > 0.97 ? '1' : '0');
        // the words beside their sides: h on the left, R / r under, e / s outside the long side
        const at = (e: SVGTextElement, x: number, y: number) => { e.setAttribute('x', String(x)); e.setAttribute('y', String(y)); };
        if (o.stay) { const q = places(P), k = 14 + 2 * u; at(th, q.h[0], q.h[1]); at(tb, q.b[0], q.b[1]); at(tc, q.c[0], q.c[1]); [th, tb, tc].forEach(e => e.setAttribute('font-size', String(k))); }
        else {
          at(th, (a[0] + b[0]) / 2 - 9, (a[1] + b[1]) / 2);
          at(tb, (b[0] + cc[0]) / 2, (b[1] + cc[1]) / 2 + 10);
          const mx = (a[0] + cc[0]) / 2, my = (a[1] + cc[1]) / 2, dx = cc[0] - a[0], dy = cc[1] - a[1], L = Math.hypot(dx, dy) || 1;
          let nx = -dy / L, ny = dx / L;
          if (nx * (b[0] - mx) + ny * (b[1] - my) > 0) { nx = -nx; ny = -ny; }
          at(tc, mx + nx * 10, my + ny * 10);
        }
      }
      if (row) row.style.backgroundColor = `color-mix(in srgb, ${c} ${Math.round(18 * u)}%, transparent)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
