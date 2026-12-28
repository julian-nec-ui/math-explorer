"use client";

// (it. 916, Julian — mock-up f8ed0a5a) Explore math: one 3D carousel per school (Elementary 1–5, Middle 6–8, High 9–12).
// The grade in front, the others turned away to the sides. Two fingers on a trackpad, a finger on a phone or a mouse
// drag: the cards follow, then settle on the nearest grade; the arrows, the dots, a click on a side card, the ← → keys
// too. A tap on the card in front turns it over: what each topic teaches and how many lessons it has.
// The lesson counts are the app's (components/testing/lessons*.tsx); 0: the topic uses the operations' own lessons
import { KeyIcon } from '../ui/KeyIcon';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { CardScroll } from './CardScroll';
import { easeCubic as ease } from '../math/num';

type Topic = [sign: string, name: string, lessons: number];
type Grade = { g: number; text: string; topics: Topic[] | null };
type School = { name: string; span: string; c: string; grades: Grade[] };

const ABOUT: Record<string, string> = {
  'Addition': 'Putting numbers together, carrying when a column goes over 9.',
  'Subtraction': 'Taking away, borrowing from the next column.',
  'Place value': 'Tens and ones: what each digit is worth.',
  'Money & time': 'Coins, dollars and reading clocks.',
  'Multiplication': 'Times tables and equal groups, then two rows.',
  'Division': 'Sharing into equal groups, long division, remainders.',
  'First fractions': 'Parts of a whole with the same denominator.',
  'Equal fractions': 'The same amount written with other numbers.',
  'Tenths & hundredths': 'What decimals mean, on a grid.',
  'Fractions': 'Adding, subtracting, multiplying and dividing fractions.',
  'Decimals': '+ − × ÷ with decimals.',
  'Ratios': 'Rates and ratios with marbles and tables.',
  'Probability': 'Chance, experiments and outcomes.',
  'Negative numbers': '+ − × ÷ below zero.',
  'Slope & Lines': 'y = mx + b: draw a line, read a graph.',
  'Proportions': 'y = kx: a line through 0.',
  'Pythagoras': 'Right triangles: the squares on the sides, a² + b² = c².',
  'Equations': 'Solving for x on a balance: the same to both sides.',
  'Functions': 'A machine with a rule: tables, graphs, linear or not.',
  'Systems of Equations': 'Two lines and the point on both: graph, substitution, elimination.',
  Volume: 'How much cylinders, cones, spheres, cubes and pyramids hold — turn them in 3D, see how they are built.',
};

// (it. 955, Julian) Volume's sign: a sphere tilted 30°, equator + meridian (front solid, back dotted)
function Sign({ s }: { s: string }) {
  if (s !== '⬡') return <>{s}</>;
  return (
    <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-0.2em' }}>
      <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <g transform="rotate(-30 12 12)" fill="none" stroke="currentColor">
        <path d="M2.4 12 A9.6 3.5 0 0 1 21.6 12" strokeWidth=".8" strokeDasharray="1.3 1.3" />
        <path d="M2.4 12 A9.6 3.5 0 0 0 21.6 12" strokeWidth="1.4" />
        <path d="M12 2.4 A3.5 9.6 0 0 0 12 21.6" strokeWidth=".8" strokeDasharray="1.3 1.3" />
        <path d="M12 2.4 A3.5 9.6 0 0 1 12 21.6" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

const SCHOOLS: School[] = [
  { name: 'Elementary School', span: '1–5', c: '#ef964e', grades: [
    { g: 1, text: 'Numbers to 100, adding and taking away.', topics: [['+', 'Addition', 10], ['−', 'Subtraction', 8], ['#', 'Place value', 8]] },
    { g: 2, text: 'Bigger numbers, carrying and borrowing, money and clocks.', topics: [['+', 'Addition', 10], ['−', 'Subtraction', 8], ['$', 'Money & time', 12]] },
    { g: 3, text: 'Times tables, sharing, first fractions.', topics: [['×', 'Multiplication', 9], ['÷', 'Division', 8], ['½', 'First fractions', 10]] },
    { g: 4, text: 'Two-digit multiplying, long division, equal fractions, decimals.', topics: [['×', 'Multiplication', 9], ['÷', 'Division', 8], ['=', 'Equal fractions', 8], ['.', 'Tenths & hundredths', 8]] },
    { g: 5, text: 'Fractions with any denominator, decimals with all four operations.', topics: [['/', 'Fractions', 10], ['.', 'Decimals', 0]] },
  ] },
  { name: 'Middle School', span: '6–8', c: '#f43f5e', grades: [
    { g: 6, text: 'Dividing fractions, longer decimals, ratios and rates.', topics: [['/', 'Fractions', 10], ['.', 'Decimals', 0], [':', 'Ratios', 8]] },
    { g: 7, text: 'Negative numbers, probability, slopes and proportions.', topics: [['/', 'Fractions', 10], ['P', 'Probability', 9], ['±', 'Negative numbers', 0], ['y', 'Slope & Lines', 15], ['∝', 'Proportions', 8]] },
    { g: 8, text: 'Equations, Pythagoras, functions.', topics: [['x', 'Equations', 8], ['△', 'Pythagoras', 8], ['f', 'Functions', 8], ['∩', 'Systems of Equations', 8], ['⬡', 'Volume', 8]] },
  ] },
  { name: 'High School', span: '9–12', c: '#38bdf8', grades: [
    { g: 9, text: 'Functions and inequalities.', topics: null },
    { g: 10, text: 'Geometry and proofs.', topics: null },
    { g: 11, text: 'Quadratics and exponentials.', topics: null },
    { g: 12, text: 'Statistics and trigonometry.', topics: null },
  ] },
];

// (it. 917, Julian) the cards are thick, like dominoes: the faces T/2 in front of / behind the middle, and the rim — the
// rounded rectangle's outline cut into short slabs (each side whole, each corner K pieces), every slab square to the
// faces and lit by where it faces (top bright, bottom dark) — so the rim follows the corners as a card turns
const RIM_T = 26, RIM_R = 18, RIM_K = 8;
type Slab = { x: number; y: number; l: number; th: number; lit: number; xc: number };
function rimSlabs(W: number, H: number): Slab[] {
  const R = RIM_R, K = RIM_K, segs: [number, number, number, number][] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let k = 0; k < K; k++) {
      const a = a0 + (k * Math.PI) / 2 / K, b = a + Math.PI / 2 / K;
      segs.push([cx + R * Math.cos(a), cy + R * Math.sin(a), cx + R * Math.cos(b), cy + R * Math.sin(b)]);
    }
  };
  // (it. 921) the top and bottom in 10 pieces each, so they can bend with the card
  const side = (x1: number, y1: number, x2: number, y2: number, n = 1) => {
    for (let k = 0; k < n; k++) segs.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n, x1 + ((x2 - x1) * (k + 1)) / n, y1 + ((y2 - y1) * (k + 1)) / n]);
  };
  side(R, 0, W - R, 0, 10); arc(W - R, R, -Math.PI / 2);
  side(W, R, W, H - R); arc(W - R, H - R, 0);
  side(W - R, H, R, H, 10); arc(R, H - R, Math.PI / 2);
  side(0, H - R, 0, R); arc(R, R, Math.PI);
  return segs.map(([x1, y1, x2, y2]) => {
    const l = Math.hypot(x2 - x1, y2 - y1) + 1.2, th = Math.atan2(y2 - y1, x2 - x1);
    // (it. 921, Julian: the left card's edge was brighter than the right one's) lit from above only: top bright, bottom dark,
    // both sides alike
    return { x: (x1 + x2) / 2 - l / 2, y: (y1 + y2) / 2 - RIM_T / 2, l, th, lit: 0.72 + 0.34 * Math.cos(th), xc: (x1 + x2) / 2 };
  });
}

// (it. 921, Julian — mock-up f8ed0a5a) the cards ride a drum, like horses on a carousel: card i stands at angle (i − pos)·D
// round a vertical axis Rr behind the front (a gap between cards: Rr is 14% more than they need to touch). Off the front
// they bend outward like a piece of the drum (BEND at a full step away), and straighten as they reach the front. The
// bend: the front face is drawn NS times, each copy clipped to one vertical strip and turned onto the curve; the rim's
// slabs follow the same curve. Moved frame by frame (requestAnimationFrame), not by CSS transitions — a transition can't
// bend; the turn-over is still CSS, on the inner .site-car-flip
const DOT_PITCH = 28; // (a dot 24px + the 4px gap: dragging the current dot one pitch = one card)
const NS = 9, BEND = (34 * Math.PI) / 180, FACE_Z = 13;
// a piece whose centre is u from the card's middle, ax = (the card's middle − the piece's own transform origin), laid on
// the bend's arc (radius W/φ): moved to the middle, pushed out to the radius, turned by its angle, pulled back
// (it. 942, Julian: the text glitched now and then as a card settled in front) was translateZ(−W/φ) rotateY translateZ(+W/φ):
// near the front φ → 0, so the radius ran to tens of thousands of px and the float error shook the strips apart, then
// it snapped to no transform at φ < 0.004. Now the same placement written out exactly — one translate3d + rotateY,
// continuous all the way to 0 (no jump, no huge numbers)
const bendP = (ax: number, u: number, phi: number, W: number): string => {
  const th = (u * phi) / W, q = ax + u;
  const s = Math.abs(th) < 1e-6 ? 1 : Math.sin(th) / th, c = Math.abs(th) < 1e-6 ? th / 2 : (1 - Math.cos(th)) / th;
  const x = ax + u * s - q * Math.cos(th), z = q * Math.sin(th) - u * c;
  return `translate3d(${x.toFixed(3)}px,0,${z.toFixed(3)}px) rotateY(${th.toFixed(5)}rad) `;
};

// (it. 918) the arrows' chevron: thick, deep teal-black, etched into the button (the gradient is defined once, below)
// (it. 920, Julian: the ↻ looked like a reload) a card turning over: one face, the other, an arrow going round
const FlipIcon = () => (
  <svg className="site-car-fi" viewBox="0 0 20 16" aria-hidden="true">
    <rect x="1.5" y="3" width="7" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <rect x="11.5" y="3" width="7" height="10" rx="1.5" fill="currentColor" opacity=".55" />
    <path d="M5 1.6 C8 0 12 0 15 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M13.4 0.4 L15.3 1.7 L13.6 3.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ord = (g: number) => (g % 100 >= 11 && g % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][g % 10] ?? 'th');

// `lead`: this school's height (a phone upright) is told, `as`: … and taken by the others; `least`: what the fullest front of all takes (a browser with big
// letters — Julian's, 18px —: "Tap the card to turn it over" was cut at the foot)
function Carousel({ s, focus, lead, as, least }: { s: School; focus: boolean; lead?: (h: number) => void; as?: number; least: number }): ReactElement {
  const n = s.grades.length;
  const [pos, setPos] = useState(0);
  const [flip, setFlip] = useState(-1);
  const [w, setW] = useState(330);
  // (it. 917) a phone sideways (short screen): 240px cards, so one fits under the tabs. (it. 920, Julian) 330 × 390 (84vw on a
  // phone; 440 under 360px wide): every front and back fits, the hint at the foot included
  const [h, setH] = useState(390);
  // (it. 918) a wide screen (≥ 900px: a computer, a tablet sideways): a narrower angle between cards, more of them seen
  const [wide, setWide] = useState(false);
  const posRef = useRef(0);
  posRef.current = pos;
  const vis = useRef(0); // where the drum is drawn now (moves toward pos)
  const raf = useRef(0);
  const live = useRef(false); // a finger / trackpad is moving it: drawn straight at pos, no easing
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; p0: number; id: number } | null>(null);
  const moved = useRef(false);
  const wheelT = useRef(0);
  const navDrag = useRef<{ x: number; p0: number; id: number; mouse: boolean } | null>(null);
  const navMoved = useRef(false);
  const clamp = (v: number) => Math.max(-0.35, Math.min(n - 1 + 0.35, v));
  const D = wide ? 27 : 44, lim = wide ? 4.2 : 2.6; // (it. 924, Julian) a wide screen: a bigger ring (27° a card), more of it seen
  const Rr = (w / 2) / Math.tan((D * Math.PI) / 360) * 1.14;
  const step = w * (wide ? 1 : 0.62); // px of finger travel for one card
  const flipRef = useRef(flip);
  flipRef.current = flip;
  // every card's place on the drum, its bend, light and opacity — written straight to the elements
  const paint = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const v = vis.current;
    el.querySelectorAll<HTMLElement>('.site-car-card').forEach((card, i) => {
      const o = i - v, a = Math.abs(o), off = a > lim;
      card.style.transform = `rotateX(-4deg) translateZ(${(-Rr).toFixed(1)}px) rotateY(${(o * D).toFixed(3)}deg) translateZ(${Rr.toFixed(1)}px)`;
      card.style.setProperty('--op', off ? '0' : Math.max(0, 1 - a * (wide ? 0.09 : 0.12)).toFixed(3));
      card.style.setProperty('--br', (1 - Math.min(a, 3) * 0.06).toFixed(3));
      card.style.zIndex = String(100 - Math.round(a * 10));
      card.style.pointerEvents = off ? 'none' : 'auto';
      card.style.visibility = a > lim + 0.5 ? 'hidden' : 'visible';
      const phi = BEND * Math.min(1, a);
      card.querySelectorAll<HTMLElement>('[data-u]').forEach(f => {
        const u = Number(f.dataset.u);
        f.style.transform = `${bendP(0, u, phi, w)}translateZ(${FACE_Z}px)`;
        f.style.setProperty('--sh', (1 - 0.28 * Math.abs(u / w) * (phi / BEND)).toFixed(3));
      });
      card.querySelectorAll<HTMLElement>('[data-xc]').forEach(r => {
        r.style.transform = bendP(w / 2 - Number(r.dataset.l) / 2, Number(r.dataset.xc) - w / 2, phi, w) + (r.dataset.base ?? '');
      });
    });
  }, [D, Rr, lim, w, wide]);
  // the drum eases to pos (an ease-in-out, 0.75–1.3 s by how far)
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    if (live.current) { vis.current = pos; paint(); return; }
    const a = vis.current, b = pos, t0 = performance.now(), dur = Math.min(1300, 750 + 250 * Math.abs(b - a));
    const f = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      vis.current = a + (b - a) * ease(t);
      paint();
      if (t < 1) raf.current = requestAnimationFrame(f);
    };
    raf.current = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf.current);
  }, [pos, paint]);
  useLayoutEffect(() => { paint(); });
  // (it. 922, Julian: not so tall on a phone upright) there the cards are as tall as its fullest face needs
  // (the sum of a face's rows, measured untransformed) — at least 300px
  const [fitH, setFitH] = useState(0);
  const narrow = w < 300 && h >= 300;
  useLayoutEffect(() => {
    const el = stage.current;
    // (it. 1138, Julian: "all three as high as Elementary's") only the first school measures; a back with more words than that scrolls (CardScroll)
    if (!el || !narrow || !lead) { setFitH(0); return; }
    const measure = () => {
      let mx = 0;
      el.querySelectorAll<HTMLElement>('.site-car-face').forEach(f => {
        const cs = getComputedStyle(f);
        let used = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + (f.children.length - 1) * (parseFloat(cs.rowGap) || 0) + 10;
        for (const ch of Array.from(f.children)) used += (ch as HTMLElement).offsetHeight;
        mx = Math.max(mx, used);
      });
      setFitH(Math.max(300, Math.ceil(mx))); lead(Math.max(300, Math.ceil(mx)));
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [narrow, w, lead]);
  const own = lead ? fitH : as, ch = narrow && own ? own : h < 300 ? h : Math.max(h, least);
  const slabs = rimSlabs(w, ch);
  const go = useCallback((i: number) => { live.current = false; setFlip(-1); setPos(Math.max(0, Math.min(n - 1, i))); }, [n]);
  useEffect(() => {
    const fit = () => {
      const iw = window.innerWidth, ih = window.innerHeight;
      // (it. 922, Julian) a phone upright: narrower cards (68vw) so the next ones show at the sides — taller to hold the text
      const phone = iw < 640 && ih >= 500;
      setW(phone ? iw * 0.68 : Math.min(330, iw * 0.84));
      setH(ih < 500 ? 240 : phone ? (iw < 360 ? 470 : 420) : 390);
      setWide(iw >= 900);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  // the trackpad: a sideways two-finger swipe moves the cards with it, they settle 140ms after it stops (a vertical one
  // scrolls the page as usual). Not passive: a sideways swipe mustn't also take the browser back / forward
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // (it. 1135, Julian: "I scroll 2–3 times and the card turns back by itself") on a turned card a gesture is one thing from its beginning to its end
    // (180 ms with nothing): it reads the words, up and down, or it goes to another card; fingers going down slip a little sideways, that is no swipe
    const way = { x: 0, y: 0, at: 0, is: '' };
    const wheel = (e: WheelEvent) => {
      const side = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (e.timeStamp - way.at > 180) { way.x = 0; way.y = 0; way.is = ''; }
      way.at = e.timeStamp;
      if (way.is !== 'side' && (way.is || (flipRef.current >= 0 && (e.target as Element).closest('.site-car-back')))) {
        way.x += e.deltaX; way.y += e.deltaY;
        if (!way.is && Math.max(Math.abs(way.x), Math.abs(way.y)) >= 14) way.is = Math.abs(way.x) > 1.5 * Math.abs(way.y) ? 'side' : 'read';
        if (way.is !== 'side') { if (side) e.preventDefault(); return; } // (nor the browser's page before)
      }
      if (!side) return;
      e.preventDefault();
      live.current = true; setFlip(-1);
      setPos(p => clamp(p + e.deltaX / step));
      window.clearTimeout(wheelT.current);
      wheelT.current = window.setTimeout(() => go(Math.round(posRef.current)), 140);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('wheel', wheel); window.clearTimeout(wheelT.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, go]);
  const k = Math.round(pos);
  
  return (
    <section className="site-car" style={{ '--c': s.c } as CSSProperties}>
      <h2 className="site-car-h"><span className={`site-car-sw${focus ? ' site-car-sw-on' : ''}`} aria-hidden="true" />{s.name}<small>Grades {s.span}</small></h2>
      <div ref={stage} className={`site-car-stage${h < 300 ? ' site-car-short' : ''}${w < 300 && h >= 300 ? ' site-car-narrow' : ''}`} style={{ height: ch + (narrow ? 26 : 50), '--cw': `${w}px` } as CSSProperties} data-no-swipe tabIndex={0} role="group" aria-roledescription="carousel" aria-label={`${s.name} grades`}
        onKeyDown={e => { if (e.key === 'ArrowLeft') go(k - 1); if (e.key === 'ArrowRight') go(k + 1); }}
        onPointerDown={e => {
          if ((e.target as Element).closest('button')) return;
          drag.current = { x: e.clientX, y: e.clientY, p0: posRef.current, id: e.pointerId };
          moved.current = false;
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          // (it. 1135) a turned card, its words scrolled by a finger a little aslant: only a clear move sideways goes to another card
          if (!moved.current && Math.abs(dx) > (flipRef.current >= 0 ? Math.max(14, (e.pointerType === 'mouse' ? 1.5 : 1) * Math.abs(e.clientY - d.y)) : 6)) {
            moved.current = true; live.current = true; setFlip(-1);
            try { stage.current?.setPointerCapture(e.pointerId); } catch { /* the pointer already gone */ }
          }
          if (moved.current) setPos(clamp(d.p0 - dx / step));
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          if (!d || !moved.current) return;
          const v = posRef.current - d.p0;
          go(Math.abs(v) > 0.15 ? Math.round(d.p0 + Math.sign(v) * Math.max(1, Math.round(Math.abs(v)))) : Math.round(d.p0));
        }}
        onPointerCancel={() => { if (drag.current && moved.current) go(Math.round(posRef.current)); drag.current = null; }}>
        {s.grades.map((g, i) => {
          const lessons = g.topics?.reduce((t, x) => t + x[2], 0) ?? 0;
          const more = g.topics?.some(x => !x[2]);
          const front = (j: number) => (
            <div key={j} className="site-car-face site-car-strip" data-u={((j + 0.5) * w / NS - w / 2).toFixed(2)} aria-hidden={j > 0 || undefined}
              style={{ clipPath: `inset(0 calc(${((NS - 1 - j) * 100) / NS}% - 0.6px) 0 calc(${(j * 100) / NS}% - 0.6px))` }}>
              <p className="site-car-lv">{s.name.split(' ')[0]} · Level {i + 1}</p>
              <p className="site-car-g">{g.g}<sup>{ord(g.g)}</sup> Grade</p>
              <p className="site-car-t">{g.text}</p>
              {g.topics ? (
                <>
                  <ul className="site-car-chips">{g.topics.map(t => <li key={t[1]}><Sign s={t[0]} /> {t[1]}</li>)}</ul>
                  <div className="site-car-stat"><span><b>{g.topics.length}</b>topics</span><span><b>{lessons}{more ? '+' : ''}</b>lessons</span><span><b>4</b>test levels</span></div>
                  <p className="site-car-hint"><span className="site-car-hk"><FlipIcon />Tap the card to turn it over</span></p>
                </>
              ) : <span className="site-car-soon">Coming soon</span>}
            </div>
          );
          return (
            <div key={g.g} className="site-car-card" style={{ height: ch }} aria-hidden={i !== k || undefined}
              onClick={() => { if (moved.current) return; if (i !== k) { go(i); return; } if (g.topics) setFlip(f => (f === i ? -1 : i)); }}>
              <div className="site-car-flip" style={{ transform: `rotateY(${flip === i ? 180 : 0}deg)` }}>
                {slabs.map((b, j) => (
                  <i key={j} className="site-car-rim" data-xc={b.xc.toFixed(2)} data-l={b.l.toFixed(2)}
                    data-base={`translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotateZ(${b.th.toFixed(4)}rad) rotateX(90deg)`}
                    style={{ width: b.l, height: RIM_T, '--lit': b.lit.toFixed(3) } as CSSProperties} />
                ))}
                {Array.from({ length: NS }, (_, j) => front(j))}
                {g.topics && (
                  <div className="site-car-face site-car-back">
                    <p className="site-car-lv">{g.g}{ord(g.g)} grade · what you&apos;ll learn</p>
                    <ul className="site-car-list">
                      {g.topics.map(t => (
                        <li key={t[1]}><span className="site-car-sg"><Sign s={t[0]} /></span><span><b>{t[1]}</b>{t[2] ? ` · ${t[2]} lessons` : ' · the operations’ lessons'}<br /><small>{ABOUT[t[1]]}</small></span></li>
                      ))}
                    </ul>
                    <p className="site-car-hint">Every topic: Explain to me · Lessons · Tests (Beginner → Pro) · <span className="site-car-hk"><FlipIcon />tap to turn back</span></p>
                  </div>
                )}
                {g.topics && <CardScroll on={flip === i} />}
              </div>
            </div>
          );
        })}
      </div>
      {/* (it. 918, Julian) the arrows under the carousel, either side of the dots — never over the cards; on a phone too */}
      {/* (it. 944, Julian) the strip between the arrows swipes too: on a phone / tablet a finger moves the cards as on the
          cards themselves (data-no-swipe: it no longer turns the site's page); with a mouse the current dot can be dragged
          to another dot. Dots still go where they are clicked */}
      <div className="site-car-nav" data-no-swipe
        onPointerDown={e => {
          if ((e.target as Element).closest('.site-car-arr')) return;
          navDrag.current = { x: e.clientX, p0: posRef.current, id: e.pointerId, mouse: e.pointerType === 'mouse' };
          navMoved.current = false;
        }}
        onPointerMove={e => {
          const d = navDrag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          if (!navMoved.current && Math.abs(dx) > 6) {
            navMoved.current = true; live.current = true; setFlip(-1);
            try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* the pointer already gone */ }
          }
          if (navMoved.current) setPos(clamp(d.mouse ? d.p0 + dx / DOT_PITCH : d.p0 - dx / step));
        }}
        onPointerUp={() => {
          const d = navDrag.current;
          navDrag.current = null;
          if (!d || !navMoved.current) return;
          const v = posRef.current - d.p0;
          go(d.mouse ? Math.round(posRef.current) : Math.abs(v) > 0.15 ? Math.round(d.p0 + Math.sign(v) * Math.max(1, Math.round(Math.abs(v)))) : Math.round(d.p0));
          window.setTimeout(() => { navMoved.current = false; }, 0);
        }}
        onPointerCancel={() => { const d = navDrag.current; navDrag.current = null; if (d && navMoved.current) go(Math.round(posRef.current)); navMoved.current = false; }}>
        <button type="button" className="mxk mxk-nv site-car-arr" data-dir="prev" aria-label="Previous grade" disabled={k === 0} onClick={() => go(k - 1)}><KeyIcon n="back" /></button>
        <div className="site-car-dots">
          {s.grades.map((g, i) => <button key={g.g} type="button" aria-label={`Grade ${g.g}`} aria-current={i === k || undefined} onClick={() => { if (!navMoved.current) go(i); }} />)}
        </div>
        <button type="button" className="mxk mxk-nv site-car-arr" data-dir="next" aria-label="Next grade" disabled={k === n - 1} onClick={() => go(k + 1)}><KeyIcon n="next" /></button>
      </div>
    </section>
  );
}

// (it. 927, Julian) the school whose carousel is in focus: its square pulses softly from within. Elementary first; once a
// carousel has scrolled up under the tabs, the next one's turn; at the very bottom of the page, the last
function useFocusedSchool(n: number): [number, React.RefObject<HTMLDivElement | null>] {
  const [on, setOn] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pick = () => {
      const el = box.current;
      if (!el) return;
      const head = document.querySelector<HTMLElement>('[data-site-header]')?.getBoundingClientRect().bottom ?? 0;
      const stages = [...el.querySelectorAll<HTMLElement>('.site-car-stage')];
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let i = stages.findIndex(st => st.getBoundingClientRect().top + st.offsetHeight * 0.5 > head);
      if (i < 0 || atEnd) i = n - 1;
      setOn(i);
    };
    pick();
    // (the page slides in when it opens: measured again once it has settled)
    const t1 = window.setTimeout(pick, 700), t2 = window.setTimeout(pick, 1800);
    window.addEventListener('scroll', pick, { passive: true });
    window.addEventListener('resize', pick);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.removeEventListener('scroll', pick); window.removeEventListener('resize', pick); };
  }, [n]);
  // (it. 928, Julian) room under the last carousel, so High School's title can scroll up to the background set square's
  // middle — between its 3 and its 4 (found in the emblem: the topmost "3" and "4" side by side); 22% down as a fallback
  useEffect(() => {
    const fit = () => {
      const el = box.current, h2 = el?.querySelectorAll<HTMLElement>('.site-car-h')[n - 1];
      if (!el || !h2) return;
      const nums = [...document.querySelectorAll<SVGTextElement>('.site-logo-full text')].map(t => ({ c: t.textContent?.trim(), r: t.getBoundingClientRect() }));
      let target = window.innerHeight * 0.22;
      for (const a of nums) if (a.c === '3') { const b = nums.find(x => x.c === '4' && Math.abs(x.r.top - a.r.top) < 24 && x.r.left > a.r.left && x.r.left - a.r.left < 160); if (b) { const y = (a.r.top + a.r.bottom + b.r.top + b.r.bottom) / 4; if (y < target * 2 && y > 40) { target = y; break; } } }
      el.style.paddingBottom = '0px';
      const docH = document.documentElement.scrollHeight, top = h2.getBoundingClientRect().top + window.scrollY;
      const need = top + h2.offsetHeight / 2 + window.innerHeight - target - docH; // (the title's middle on the line)
      el.style.paddingBottom = `${Math.max(40, Math.ceil(need))}px`;
    };
    // (the page slides in when it opens: measured once it has settled)
    const t = window.setTimeout(fit, 900), t2 = window.setTimeout(fit, 2000);
    window.addEventListener('resize', fit);
    return () => { window.clearTimeout(t); window.clearTimeout(t2); window.removeEventListener('resize', fit); };
  }, [n]);
  return [on, box];
}

export function GradeCarousels(): ReactElement {
  const [on, box] = useFocusedSchool(SCHOOLS.length), [cardH, setCardH] = useState(0), [least, setLeast] = useState(0);
  // (it. 1138) the fullest front, measured untransformed, again when the width or the letters change
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      let mx = 0;
      el.querySelectorAll<HTMLElement>('.site-car-strip:not([aria-hidden])').forEach(f => {
        const cs = getComputedStyle(f), rows = ([...f.children] as HTMLElement[]).filter(x => x.offsetHeight);
        mx = Math.max(mx, parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + (rows.length - 1) * (parseFloat(cs.rowGap) || 0) + rows.reduce((a, x) => a + x.offsetHeight, 0) + 2);
      });
      setLeast(Math.ceil(mx));
    };
    measure();
    void document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    el.querySelectorAll('.site-car-strip:not([aria-hidden]) > ul').forEach(x => ro.observe(x));
    return () => ro.disconnect();
  }, [box]);
  return (
    <div ref={box} className="flex flex-col gap-6 pb-10">
      {SCHOOLS.map((s, i) => <Carousel key={s.name} s={s} focus={i === on} lead={i ? undefined : setCardH} as={cardH} least={least} />)}
    </div>
  );
}
