/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck — (the mock's script, as it is: plain DOM)
// (it. 662, Julian, macheta f113ff7b) The Grades Roadmap: the road with the three schools (Elementary, Middle, High), a ball
// travelling it, the grades of the school chosen, the topics of the grade chosen. Drawn into `root` (its markup in
// GradesRoadmap.tsx); a ready topic calls onOpen(operation, grade). Returns its clean-up.
// (it. 664) `start`: the grade chosen before (back from the app) — the page is there already open on it, with no motion, where it
// was left (it. 1196, Julian); `first`: its first page instead, the three schools; `lastOp`: the topic opened from it, marked
import { UNITS, openIn, subsIn } from './units';

export function mountRoadmap(root: HTMLElement, onOpen: (op: string, grade: number, topic: string | null, replace: boolean) => void, start: number | null = null, lastOp: string | null = null, first = false): () => void {
let alive = true;
const timers = [];

const SCHOOLS = [
  { id: 'el', name: 'Elementary School', grades: [1, 2, 3, 4, 5], c: '#f5c542', ico: '🎒', text: 'Numbers, adding and taking away, times tables, sharing, first fractions.' },
  { id: 'mi', name: 'Middle School', grades: [6, 7, 8], c: '#f43f5e', ico: '🧭', text: 'Fractions and ratios, chance, slopes and lines, first equations.' },
  { id: 'hi', name: 'High School', grades: [9, 10, 11, 12], c: '#38bdf8', ico: '🎓', text: 'Algebra, functions, geometry, statistics — coming step by step.' },
];
// what each grade explores: [symbol, name, words, ready]
const T = {
  // [symbol, name, words, ready, example]
  1: [['+', 'Addition', 'Putting numbers together.', 1, '7 + 5 = 12', 'addition'], ['−', 'Subtraction', 'Taking away.', 1, '12 − 5 = 7', 'subtraction'], ['#', 'Place value', 'Tens and ones.', 1, '23 = 2 tens + 3 ones', 'placevalue']],
  2: [['+', 'Addition', 'Bigger numbers, with carrying.', 1, '48 + 37 = 85', 'addition'], ['−', 'Subtraction', 'Bigger numbers, with borrowing.', 1, '72 − 38 = 34', 'subtraction'], ['$', 'Money & time', 'Coins, dollars, clocks.', 1, '$1.25 + $0.50 = $1.75', 'moneytime']],
  3: [['×', 'Multiplication', 'Times tables, equal groups.', 1, '6 × 7 = 42', 'multiplication'], ['÷', 'Division', 'Sharing into equal groups.', 1, '42 ÷ 6 = 7', 'division'], ['½', 'First fractions', 'Parts of a whole, the same denominator.', 1, '1/4 + 2/4 = 3/4', 'fractions']],
  4: [['×', 'Multiplication', 'Two-digit numbers, two rows.', 1, '23 × 14 = 322', 'multiplication'], ['÷', 'Division', 'Long division, remainders.', 1, '157 ÷ 6 = 26 r 1', 'division'], ['=', 'Equal fractions', 'Same amount, other numbers.', 1, '2/4 = 1/2', 'equalfrac'], ['.', 'Tenths & hundredths', 'What decimals mean.', 1, '0.7 = 7/10', 'tenths']],
  5: [['/', 'Fractions', 'Adding, subtracting, multiplying.', 1, '1/2 + 1/3 = 5/6', 'fractions'], ['.', 'Decimals', '+ − × ÷ with tenths and hundredths.', 1, '2.5 + 1.25 = 3.75', 'addition', 'decimals']],
  6: [['/', 'Fractions', 'Dividing fractions too.', 1, '3/4 ÷ 1/2 = 3/2', 'fractions'], ['.', 'Decimals', '+ − × ÷ with longer decimals.', 1, '12.75 + 8.125 = 20.875', 'addition', 'decimals'], ['x²', 'Powers', 'Again and again, squares, cubes, tens.', 1, '2⁵ = 32', 'powers'], ['⋂', 'GCF & LCM', 'What two numbers have in common.', 1, 'GCF(12, 18) = 6, LCM(4, 6) = 12', 'gcflcm'], [':', 'Ratios', 'Rates and ratios.', 1, '3 : 4 = 6 : 8', 'ratios'], ['%', 'Percents', 'Out of 100: parts of a number, and back.', 1, '30% of 40 = 12', 'percents'], ['↔', 'Number Line', 'Below zero, opposites, absolute value.', 1, '−7 < −3, |−7| = 7', 'numline'], ['✛', 'Coordinate Plane', 'Points, quadrants, and how far.', 1, '(−3, 2)', 'plane'], ['∴', 'Data', 'Dots, the middle, the mean, a box plot.', 1, '3, 5, 8, 9, 12: the median is 8', 'data'], ['▱', 'Flat shapes', 'Around them and inside. The circle is an extra.', 1, 'Area = a · b', 'shapes'], ['▣', 'Boxes', 'How much fits in, and their nets.', 1, 'V = l · w · h', 'boxes'], ['x', 'One-Step Equations', 'What is x? One move finds it, on a balance.', 1, 'x + 5 = 12 → x = 7', 'onestep']],
  // (it. 666, Julian) Slope & Lines in grade 7, with the fractions
  7: [['/', 'Fractions', 'All four operations, signs too.', 1, '−3/4 + 1/2 = −1/4', 'fractions'], ['P', 'Probability', 'Chance, experiments, outcomes.', 1, 'P(6 on a die) = 1/6', 'probability'], ['±', 'Negative numbers', '+ − × ÷ below zero, whole or decimal.', 1, '−7 + 12 = 5', 'addition', 'negatives'], ['y', 'Slope & Lines', 'y = mx + b: draw a line, read a graph.', 1, 'y = 2x + 3', 'lines'], ['∝', 'Proportions', 'y = kx: a line through 0.', 1, 'y = 3x', 'proportions'], ['%', 'Percent Change', 'Sales, tips and tax, interest.', 1, '$40 − 25% = $30', 'pchange'], ['◔', 'Samples', 'Ask a few, and learn about everyone.', 1, '7 of 20 = 35%, of 400: 140', 'samples'], ['⤢', 'Scale Drawings', 'Plans and maps, and what an area does.', 1, '4 in · 5 = 20 ft', 'scaledraw'], ['3x', 'Simplify Expressions', 'Like terms and parentheses, on tiles.', 1, '3x + 2 + 2x + 4 = 5x + 6', 'simplify'], ['x', 'Two-Step Equations', 'Undo two steps: a balance, and stories.', 1, '2x + 3 = 11 → x = 4', 'twostep'], ['≥', 'Two-Step Inequalities', 'Many answers, shown on the number line.', 1, '2x + 3 ≤ 11 → x ≤ 4', 'twoineq'], ['∠', 'Angles', 'What they make together, and an x in them.', 1, '35° + 55° = 90°', 'angles'], ['◯', 'Circles', 'What is pi? Around a circle, and inside it.', 1, 'C = π · d, A = π · r²', 'circles'], ['◭', 'Prisms', 'Volume, surface area, and what a cut shows.', 1, 'V = B · h', 'prisms']],
  8: [['x', 'Equations', 'x on both sides, like a balance.', 1, '5x + 2 = 3x + 10 → x = 4', 'equations'], ['△', 'Pythagoras', 'Right triangles: a² + b² = c².', 1, '3² + 4² = 5²', 'pythagoras'], ['f', 'Functions', 'Input, output, graphs.', 1, 'f(x) = x² → f(3) = 9', 'functions'], ['∩', 'Systems of Equations', 'Two lines, one point on both.', 1, 'y = 2x + 1, y = −x + 7 → (2, 5)', 'systems'], ['∥', 'Parallel Lines', 'Their angles, and the angles in a triangle.', 1, '50° + 60° + 70° = 180°', 'parallels'], ['⟲', 'Transformations', 'Slide, mirror, turn and grow.', 1, '(2, 1) → (−2, 1)', 'moves'], ['10ⁿ', 'Scientific Notation', 'Exponents, very big and very small numbers.', 1, '340,000 = 3.4 · 10⁵', 'scinot'], ['⋰', 'Scatter Plots', 'A cloud of points, and a line through it.', 1, 'y = 7x + 25', 'scatter'], ['⬡', 'Volume', 'Cylinders, cones, spheres, cubes and pyramids: how much they hold.', 1, 'V = πr²h', 'volume'],
    // (it. 1026, Julian) two big subjects, with chapters inside: t[7] names them (units.ts)
    ['x²', 'Algebra', 'Intervals, letters, equations, functions, statistics.', 1, '', null, null, 'algebra'], ['∠', 'Geometry', 'Trigonometry, lines and planes, solids, areas and volumes.', 1, '', null, null, 'geometry']],
  9: [['f', 'Functions', 'What a function is, its graph.', 0, 'f(x) = 2x − 1'], ['≤', 'Inequalities', 'More than, less than.', 0, '2x + 1 > 7']],
  10: [['∠', 'Geometry', 'Angles, triangles, circles.', 0, 'Area of a circle = πr²'], ['≅', 'Proofs', 'Why it must be so.', 0, 'Two triangles, same sides']],
  11: [['x²', 'Quadratics', 'Parabolas and their roots.', 0, 'x² − 5x + 6 = 0'], ['e', 'Exponentials', 'Growing fast.', 0, '2¹⁰ = 1024'], ['∿', 'Sine & Cosine', 'Waves: how high, how long, how fast.', 1, 'y = 2 sin x', 'waves']],
  12: [['σ', 'Statistics', 'Mean, spread, data.', 0, 'mean of 2, 4, 9 = 5'], ['sin', 'Trigonometry', 'Angles and waves.', 0, 'sin 30° = ½']],
};
const road = root.querySelector('#road'), gradesEl = root.querySelector('#grades'), topicsEl = root.querySelector('#topics'), crumbs = root.querySelector('#crumbs');
// (it. 931, Julian) "Choose a grade." above the grades (it was under them, where the topics come)
const gradeHint = document.createElement('div'); gradeHint.className = 'hint gh'; gradeHint.hidden = true; gradesEl.before(gradeHint);
const setHint = on => { gradeHint.hidden = !on; gradeHint.textContent = on ? 'Choose a grade.' : ''; if (on) gradeHint.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); };
let school = null, grade = null;
// (it. 1026) the big subject open (Algebra, Geometry) and its chapter; kept for the way back from the app
let unit = null, chap = 0;
const UKEY = 'mx-unit';
const keepUnit = v => { try { if (v) sessionStorage.setItem(UKEY, v); else sessionStorage.removeItem(UKEY); } catch { /* (no storage) */ } };
let backTo = first ? null : (() => { try { const [g, u, c] = (sessionStorage.getItem(UKEY) ?? '').split(':'); return UNITS[u] && Number(g) === start ? { u, c: Number(c) || 0 } : null; } catch { return null; } })();
// (it. 707, Julian) Back — the browser's or the phone's — steps up the breadcrumb as "‹ All grades" / "‹ All schools"
// do: a grade → its school → all the schools; there Back is the browser's own again. While a school or a grade is
// chosen one extra history entry (rmGuard) sits over the page's own: Back takes it away, that is caught here
let onGuard = !!window.history.state?.rmGuard, skipPop = false;
// (it. 1196) back from the app: everything is put at its end at once — nothing comes in, nothing glides
let atOnce = false;
const depth = () => (unit ? 3 : grade ? 2 : school ? 1 : 0);
function guard() { if (alive && depth() > 0 && !onGuard) { window.history.pushState({ rmGuard: true }, ''); onGuard = true; } }
function unguard() { if (alive && onGuard && depth() === 0) { onGuard = false; skipPop = true; window.history.back(); } }
const onPop = () => {
  if (skipPop) { skipPop = false; return; }
  if (window.history.state?.rmGuard) { onGuard = true; if (depth() === 0) unguard(); return; }
  if (!onGuard) return;
  onGuard = false;
  if (unit) closeUnit(); else if (grade && school) pickSchool(school); else if (school) reset();
};
window.addEventListener('popstate', onPop);
// (it. 665) the cards work from the keyboard too: Tab to them, Enter or Space to choose
const key = (el, label) => { el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } }; };
// (it. 737, Julian) the school chosen goes down to the middle place on the road (Middle School's, at the bottom), right
// above its grades; the other two keep their order — the younger one on the left, the older on the right (Elementary is
// never on the right, High never on the left). Nothing chosen (or Middle): as they are. A computer / a tablet; on a
// phone (≤ 820px: the schools one under the other) the chosen one goes last in the column, just above its grades
// order[place] = the school (its index) in that place: 0 top left, 1 bottom middle, 2 top right
const orderFor = id => {
  const c = SCHOOLS.findIndex(x => x.id === id);
  if (c < 0) return [0, 1, 2];
  const rest = [0, 1, 2].filter(i => i !== c);
  return [rest[0], c, rest[1]];
};
let order = [0, 1, 2];
const POS = [[0.02, 0.0], [0.4, 0.52], [0.71, 0.0]];
const RIM = 18, GAP = 120, HALF = 13, CLEAR = 17; // the cards' 3D edge, the room for the road, the road's half width, the least gap to a card
const stacked = () => window.innerWidth < 768;
let cardEls = [];
// where each card goes (its place in `order`), the road's height, and the road through the cards' corners
function placeCards() {
  const W = road.clientWidth;
  // (it. 740, Julian: the road on an upright tablet too) a narrow road (< 900px): the three cards narrower, side by side
  // with room between them (left edge, middle, right edge), so the road passes between them and over none
  const narrow = !stacked() && W < 1060, cw = narrow ? Math.min(340, Math.floor((W - 40) / 3)) : 340;
  order.forEach((si, place) => { const el = cardEls[si]; if (!el) return; el.style.width = stacked() ? '' : `${cw}px`; el.style.left = `${narrow ? [0, (W - cw) / 2, W - cw][place] : Math.min(POS[place][0] * W, W - cw - 2)}px`; el.style.top = '0px'; el.style.order = String(stacked() ? (place === 1 && school && !window.matchMedia(PHONE).matches ? 3 : si) : place); });
  // (it. 925, Julian — mock-up 36a407c3) the middle place under the road: the top two cards' bottom (with their 3D edge,
  // RIM 18px) + room for the road to swing between them (GAP)
  if (!stacked()) {
    const topH = Math.max(...[0, 2].map(pl => cardEls[order[pl]]?.offsetHeight ?? 0));
    const mid = cardEls[order[1]];
    if (mid) mid.style.top = `${topH + RIM + GAP}px`;
  }
  // (it. 932, Julian) three faint formulas round the middle place (left, right, and a little under on the left) — they fade
  // away once a school is chosen (its grades come there)
  if (!stacked()) {
    const mid = cardEls[order[1]];
    if (mid) {
      const mx = mid.offsetLeft, my = parseFloat(mid.style.top) || 0, mw = mid.offsetWidth, mh = mid.offsetHeight;
      const marks = road.querySelectorAll('.rm-deco');
      const at = [[mx - 280, my + mh * 0.58], [mx + mw + 50, my + mh * 0.3], [mx - 170, my + mh + 52], [mx + mw + 170 - (marks[3]?.offsetWidth || 0), my + mh + 52]];
      marks.forEach((m, i) => { if (at[i]) { m.style.left = `${Math.max(4, at[i][0])}px`; m.style.top = `${at[i][1]}px`; } });
    }
  }
  // (one under the other: always Elementary, Middle, High — it. 739, Julian: a phone never reorders them, nothing chosen
  // neither; an upright tablet: the chosen one last, above its grades, the others in their order)
}
function roadPath() {
  const svg = road.querySelector('svg');
  if (!svg || stacked()) { if (stacked()) road.style.height = ''; return; }
  const W = road.clientWidth;
  // the cards by their place (their corners shape the road)
  const cards = order.map(si => { const el = cardEls[si]; return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; });
  // (it. 668, Julian: the grades came over Middle School) a narrower window wraps the cards' words, so a card grows
  // taller than the road's 372px: the road grows with it (its card's bottom + room for its ring and the road)
  const H = Math.ceil(Math.max(...cards.map(c => c.y + c.h)) + RIM + 34);
  road.style.height = `${H}px`;
  // (it. 925, Julian — mock-up 36a407c3) the road's shape, worked out from the cards so it fits any width: in from the left
  // in a straight climb, a smooth rise to just under the left card's right corner, down to just over the middle card (its
  // right half), up again to just under the right card, and a gentle curve down at the end. At its highs / low it is
  // level, CLEAR px from the cards (their 3D edge counted), so it never comes nearer than that
  const [E, M, Hc] = cards;
  const yTop = E.y + E.h + RIM + HALF + CLEAR, yDip = M.y - HALF - CLEAR, yUp = Hc.y + Hc.h + RIM + HALF + CLEAR + 3;
  const P = [
    { p: [-30, Math.min(H - 16, yDip + 150)], t: null },
    { p: [E.x + E.w * 0.42, (yTop + Math.min(H - 16, yDip + 150)) / 2 + 22], t: [0.8, -0.6] },
    { p: [E.x + E.w + 24, yTop], t: [1, 0] },
    { p: [M.x + M.w * 0.72, yDip], t: [1, 0] },
    { p: [Math.max(M.x + M.w + 40, Hc.x + Hc.w * 0.42), yUp], t: [1, 0] },
    { p: [W + 30, yUp + 20], t: null },
  ];
  // a smooth line through them (cubic Hermite as Bézier curves; at the ends the direction comes from the neighbour)
  const dirOf = i => { const q = P[i].t; if (q) return q; const a = P[Math.max(0, i - 1)].p, c = P[Math.min(P.length - 1, i + 1)].p; const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  let d = `M ${P[0].p[0]} ${P[0].p[1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i].p, c = P[i + 1].p, L = Math.hypot(c[0] - a[0], c[1] - a[1]) / 3, ta = dirOf(i), tc = dirOf(i + 1);
    d += ` C ${a[0] + ta[0] * L} ${a[1] + ta[1] * L}, ${c[0] - tc[0] * L} ${c[1] - tc[1] * L}, ${c[0]} ${c[1]}`;
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.querySelectorAll('path').forEach(pa => pa.setAttribute('d', d));
  // the road's colours in the order of the schools along it
  svg.querySelectorAll('stop').forEach((st, i) => st.setAttribute('stop-color', SCHOOLS[order[i]].c));
}
function drawRoad() {
  road.innerHTML = '';
  order = orderFor(school);
  road.insertAdjacentHTML('afterbegin', `<svg><defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0"/><stop offset=".5"/><stop offset="1"/></linearGradient></defs>
    <path class="base"/><path class="lane"/><path class="glow" stroke="url(#gl)"/></svg>`);
  cardEls = SCHOOLS.map((s, i) => {
    const el = document.createElement('div');
    // (it. 700) a school chosen: the other two back in the background (a phone: gone)
    el.className = 'school' + (school === s.id ? ' on' : school ? ' away gone' : ''); el.style.cssText = `--c:${s.c};--from:${['translate(-48px, 10px)', 'translateY(46px) scale(.94)', 'translate(48px, 10px)'][order.indexOf(i)]};animation-delay:${0.5 + order.indexOf(i) * 0.25}s`;
    el.innerHTML = `<div class="ico">${s.ico}</div><h3>${s.name}</h3><div class="g">Grades ${s.grades[0]}–${s.grades[s.grades.length - 1]}</div><p>${s.text}</p>`;
    // (it. 705, Julian) the school already chosen: a click does nothing (only "‹ All schools" goes back). (it. 988, Julian)
    // but with one of its grades open, a click on it shows all its grades again — as "‹ All grades" does, the same animation
    el.onclick = () => { if (school !== s.id || grade) pickSchool(s.id); }; key(el, s.name);
    road.appendChild(el);
    return el;
  });
  placeCards();
  roadPath();
  road.insertAdjacentHTML('beforeend', ['A = ½ · b · h', '2³ = 8', 'π ≈ 3.14159', 'e ≈ 2.71828'].map(f => `<span class="rm-deco" aria-hidden="true">${f}</span>`).join(''));
  placeCards();
  // the three big balls: they travel the road (see travel)
  road.insertAdjacentHTML('beforeend', `<div class="ball" data-i="0"></div>`);
}
// (it. 737) the schools glide to their new places (1.2 s), the road following them; the grades come after. Returns the
// time it takes (0: nothing moves)
const MOVE_MS = 1200;
let moveRaf = 0;
function moveSchools(id) {
  const next = orderFor(id);
  if (next.every((v, i) => v === order[i])) return 0;
  if (stacked()) {
    // one under the other: FLIP — from where each card is to its new place in the column
    const before = cardEls.map(e => e.getBoundingClientRect());
    order = next; placeCards();
    cardEls.forEach((e, i) => {
      if (getComputedStyle(e).display === 'none') return;
      const a = e.getBoundingClientRect(), dy = before[i].top - a.top;
      if (dy) e.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: MOVE_MS, easing: 'cubic-bezier(.45,0,.25,1)' });
    });
    return MOVE_MS;
  }
  const was = order.slice();
  order = next;
  road.classList.add('moving');
  placeCards();
  // (it. 925, Julian) the cards that change place turn as they go — one of four turns, at random (back to straight)
  const TURNS = ['rotateY(-55deg)', 'rotateX(40deg)', 'rotateY(50deg) rotateZ(4deg)', 'rotateX(-35deg) rotateY(-20deg)'];
  const turnT = TURNS[Math.floor(Math.random() * 4)];
  cardEls.forEach((e, i) => { if (was.indexOf(i) !== next.indexOf(i)) e.animate([{ transform: 'perspective(1000px)' }, { transform: `perspective(1000px) ${turnT} scale(.94)`, offset: 0.5 }, { transform: 'perspective(1000px)' }], { duration: MOVE_MS, easing: 'cubic-bezier(.37,0,.63,1)' }); });
  const t0 = performance.now();
  cancelAnimationFrame(moveRaf);
  // (it. 1197: until the cards have really stopped, not by the clock alone — on a busy computer they set off later, the road stopped
  // short of them and the chosen school stood over its grades)
  const going = now => now - t0 < MOVE_MS + 80 || (now - t0 < 4000 && cardEls.some(e => e.getAnimations().some(a => a.playState === 'running')));
  const step = now => { if (!alive) return; roadPath(); if (going(now)) moveRaf = requestAnimationFrame(step); else { road.classList.remove('moving'); roadPath(); } };
  moveRaf = requestAnimationFrame(step);
  return MOVE_MS;
}
function renderCrumbs() {
  // (it. 988) a grade open: the chosen school's card can be pressed (back to its grades) — roadmap.css .rm-graded
  root.classList.toggle('rm-graded', !!(school && grade));
  root.classList.toggle('rm-unit', !!unit); // (it. 1026: four steps — on a phone "Roadmap" is left out)
  const s = SCHOOLS.find(x => x.id === school);
  // (it. 701) the path on one line (on a phone "Roadmap ›" is left out once a school is chosen: the button goes back)
  // (it. 718, Julian) arrow-shaped steps fitted into each other, lit, with a shadow: the steps before are buttons (bright,
  // in their colour) that go back there; the last one is where we are (dark, its words in its colour) — pressed, nothing
  const seg = (label, c, act, first, cur) => cur
    ? `<span class="cr cur${first ? ' first' : ''}" aria-current="page" style="--c:${c}">${label}</span>`
    : `<b class="cr${first ? ' first' : ''}" data-act="${act}" role="button" tabindex="0" style="--c:${c}">${label}</b>`;
  // (it. 719, Julian) nothing chosen: only the word "Roadmap" (no arrow, not a button — we are there); "‹ All schools /
  // All grades" are gone: the step before the current one does the same
  crumbs.innerHTML = `<span class="path">${s ? `<span class="root">${seg('Roadmap', '#38bdf8', 'reset', true, false)}</span>${seg(s.name, s.c, s.id, false, !grade)}${grade ? `${seg(gradeName(grade), s.c, 'grade', false, !unit)}${unit ? seg(unit.name, s.c, '', false, true) : ''}` : ''}` : '<span class="cr-title" aria-current="page">Roadmap</span>'}</span>`;
}
// (it. 662, Julian) grades and topics come in a different way each time — from the left, the right, above, below, a
// diagonal, growing or shrinking — in turn, so it never feels the same
// (it. 925, Julian) four ways in, one picked at random each time: dealt from above, slid in from the right horizon, risen
// from below, swung in from the left — in 3D on a computer / a tablet, gentler (flat, smaller) on a phone
const IN3D = ['perspective(700px) translateY(-40px) rotateX(-35deg) rotateZ(5deg)', 'perspective(700px) translateX(90px) rotateY(-50deg) translateZ(-60px)', 'perspective(700px) translateY(50px) rotateX(40deg) rotateZ(-6deg)', 'perspective(700px) translateX(-90px) rotateY(55deg) rotateZ(-4deg)'];
const INFLAT = ['translateY(-20px) rotate(3deg)', 'translateX(40px)', 'translateY(24px)', 'translateX(-40px) rotate(-3deg)'];
const pickIn = () => (window.matchMedia('(max-width: 767.98px)').matches ? INFLAT : IN3D)[Math.floor(Math.random() * 4)];
// (it. 732, Julian) the grades of a school and the topics of a grade come in slower and smoother: longer, more spaced
// out, no overshoot (was 560 ms, 70–80 ms apart, cubic-bezier(.2,1.05,.35,1))
const SMOOTH = 'cubic-bezier(.37,0,.63,1)';
const enter = (el, i, from, step = 90, duration = 1100, easing = SMOOTH) => {
  from = from || pickIn();
  // a "SOON" topic (dim) ends a little faded — it comes in like the others instead of being there from the start
  const o = el.classList.contains('dim') ? 0.72 : 1;
  el.style.animation = 'none'; el.style.opacity = String(o); el.style.transform = 'none';
  if (atOnce) return;
  el.animate([{ transform: from, opacity: 0 }, { transform: 'none', opacity: o }], { duration, delay: i * step, easing, fill: 'backwards' });
};
// (it. 1197, Julian: "all of it smooth") what is there goes out before the next comes in: it fades (OUT_MS), then `then` puts the
// new things. The page keeps its height meanwhile, and glides to where it must be (`want`, or as far down as the new
// height lets it) instead of jumping there
const OUT_MS = 300, HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
let turn = 0;
function leave(els, then, want = null) {
  const me = ++turn, there = els.filter(e => e.childElementCount);
  if (!there.length) { then(); return; }
  there.forEach(e => { e.style.pointerEvents = 'none'; e.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 8px' }], { duration: OUT_MS, easing: 'ease-in-out', fill: 'forwards' }); });
  timers.push(window.setTimeout(() => {
    if (!alive || me !== turn) return;
    const from = window.scrollY;
    root.style.minHeight = `${document.documentElement.scrollHeight}px`;
    there.forEach(e => { e.getAnimations().forEach(a => a.cancel()); e.style.pointerEvents = ''; e.innerHTML = ''; });
    then();
    glide(from, want);
  }, OUT_MS + 30));
}
let glideRaf = 0;
const stopGlide = () => { cancelAnimationFrame(glideRaf); root.style.minHeight = ''; HANDS.forEach(n => window.removeEventListener(n, stopGlide)); };
function glide(from, want) {
  const high = parseFloat(root.style.minHeight);
  stopGlide();
  const tall = document.documentElement.scrollHeight, max = Math.max(0, tall - window.innerHeight), to = Math.max(0, Math.min(max, want ? want() : from));
  if (Math.abs(from - to) < 2 && high - tall < 2) return;
  root.style.minHeight = `${high}px`;
  window.scrollTo({ top: from, behavior: 'instant' });
  HANDS.forEach(n => window.addEventListener(n, stopGlide, { passive: true }));
  const t0 = performance.now(), ms = 750;
  // (the page's height goes with it: its glow is as tall as the page)
  const step = () => {
    if (!alive) return;
    const k = Math.min(1, (performance.now() - t0) / ms), e = 0.5 - Math.cos(Math.PI * k) / 2;
    root.style.minHeight = `${high + (Math.min(high, tall) - high) * e}px`;
    if (Math.abs(from - to) >= 2) window.scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
    if (k < 1) glideRaf = requestAnimationFrame(step); else stopGlide();
  };
  glideRaf = requestAnimationFrame(step);
}
// (it. 698, Julian) a grade by its name: 1st, 2nd, 3rd, 4th … 11th, 12th (11–13 take "th")
const ordSuffix = g => (g % 100 >= 11 && g % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][g % 10] || 'th');
const gradeName = g => `${g}${ordSuffix(g)} Grade`;
// (it. 700, Julian) a school chosen: the other two go back into the background — on a phone they fade, blur and fold
// away (no scrolling past them), the chosen one stays on top and its grades come in under it; on a computer or a
// tablet they stay where they are, faint and a little smaller, still there to be chosen. "‹ All schools" brings
// the three back. Each school's grades come in their own way
// (it. 717, Julian) each school's grades from their own side, clearly: Elementary from the left, Middle down the diagonal
// from the top right, High up the diagonal from the bottom right (Middle's mirror), twice as far as before, a little smaller
// (it. 731, Julian) a phone only (was ≤ 820px, a tablet held upright too): the other schools / grades fold away
const PHONE = '(max-width: 767.98px)';
const backBtn = document.createElement('button');
backBtn.type = 'button'; backBtn.className = 'rm-back'; backBtn.innerHTML = '<span aria-hidden="true">‹</span> All schools';
backBtn.onclick = () => { if (grade && school) pickSchool(school); else reset(); };
function pickSchool(id) {
  [gradesEl, topicsEl].forEach(e => e.getAnimations().forEach(x => x.cancel())); // (a reset's fade still going, it. 741)
  const gv = pickIn(), up = school === id && !!grade;
  school = id; grade = null; unit = null;
  const phone = window.matchMedia(PHONE).matches;
  let folding = false;
  // (it. 884, Julian: a phone held upright, the page scrolled down — the chosen card went down, then jumped up) the schools
  // under it folding away made the page shorter than where it was scrolled to: the browser moved it up by force, pushing
  // everything down. Now while they fold the page keeps its height, and it is scrolled back by as much as the schools
  // above have folded: the chosen card stays where it is, or goes up — never down
  const mineEl = root.querySelectorAll('.school')[SCHOOLS.findIndex(x => x.id === id)];
  const s0 = window.scrollY;
  const keep = phone && s0 > 0 && mineEl && [...root.querySelectorAll('.school')].some(e => e !== mineEl && !e.classList.contains('gone'));
  if (keep) {
    const top0 = mineEl.getBoundingClientRect().top + s0, body = root, t0 = performance.now();
    body.style.minHeight = `${document.documentElement.scrollHeight}px`;
    const follow = () => {
      if (!alive) { body.style.minHeight = ''; return; }
      const moved = top0 - (mineEl.getBoundingClientRect().top + window.scrollY);
      window.scrollTo({ top: Math.max(0, s0 - Math.max(0, moved)), behavior: 'instant' });
      if (performance.now() - t0 < 1000) { requestAnimationFrame(follow); return; }
      // (the fold done: if the page, its own height again, can't stay scrolled this far — Elementary chosen, nothing
      // above it folded — it glides there, 450 ms, instead of jumping; then the height is let go)
      // (where it is now read first: letting the height go moves it at once)
      const hold = body.style.minHeight, from = window.scrollY;
      body.style.minHeight = '';
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (from <= max + 1) return;
      body.style.minHeight = hold;
      window.scrollTo({ top: from, behavior: 'instant' });
      const g0 = performance.now();
      const glide = () => {
        if (!alive) { body.style.minHeight = ''; return; }
        const k = Math.min(1, (performance.now() - g0) / 450), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        window.scrollTo({ top: from + (max - from) * e, behavior: 'instant' });
        if (k < 1) requestAnimationFrame(glide); else body.style.minHeight = '';
      };
      requestAnimationFrame(glide);
    };
    requestAnimationFrame(follow);
  }
  root.querySelectorAll('.school').forEach((e, i) => {
    const mine = SCHOOLS[i].id === id;
    e.classList.toggle('on', mine);
    e.classList.toggle('away', !mine);
    if (mine) { e.classList.remove('gone'); return; }
    if (!phone || e.classList.contains('gone')) return;
    // (a phone) faded, blurred and folded away, the gap under it too, then gone
    folding = true;
    const h = e.offsetHeight;
    e.animate([
      { opacity: 1, filter: 'blur(0)', transform: 'none', height: `${h}px`, marginBottom: '0px', paddingTop: '16px', paddingBottom: '14px' },
      { opacity: 0, filter: 'blur(6px)', transform: 'scale(.94)', height: `${h}px`, marginBottom: '0px', offset: 0.45 },
      { opacity: 0, filter: 'blur(8px)', transform: 'scale(.9)', height: '0px', marginBottom: '-12px', paddingTop: '0px', paddingBottom: '0px' },
    ], { duration: 950, easing: 'cubic-bezier(.45,0,.25,1)' }).onfinish = () => { if (e.classList.contains('away')) e.classList.add('gone'); };
  });
  root.classList.toggle('rm-picked', true);
  root.classList.remove('rm-grade');
  const s = SCHOOLS.find(x => x.id === id);
  slideOff(); setHint(false);
  renderCrumbs();
  // (on a phone the grades come once the other schools have folded away; elsewhere once the schools have moved, it. 737)
  const moved = folding ? 0 : moveSchools(id);
  const show = () => { if (alive && school === id && !grade) showGrades(s, gv, null, up); };
  // (it. 1197) one of its grades was open: it and its topics go out, then the grades come in, the school just above them
  if (up) {
    leave([gradesEl, topicsEl], show, () => Math.min(window.scrollY, mineEl.getBoundingClientRect().top + window.scrollY - (crumbs.getBoundingClientRect().height + 14)));
    guard(); return;
  }
  leave([gradesEl, topicsEl], () => {});
  if (folding) timers.push(window.setTimeout(show, 860)); else if (moved) timers.push(window.setTimeout(show, moved)); else show();
  guard();
}
// (it. 735, Julian) back from the app (`chosen`): straight to how it ends — the grade already chosen (a phone: it alone, the
// whole width; a computer / a tablet: the others there, not chosen) and its topics, all at once (it. 1196)
function showGrades(s, gv, chosen = null, up = false) {
  const opens = s.id === 'el';
  const phone = window.matchMedia(PHONE).matches;
  if (chosen && !s.grades.includes(chosen)) chosen = null;
  let k = 0;
  s.grades.forEach((g, i) => {
    const ready = T[g].filter(t => t[3]).length;
    const el = document.createElement('div'); el.className = 'gr'; el.dataset.g = String(g); el.style.cssText = `--c:${s.c};animation-delay:${i * 0.07}s`;
    // (it. 698, Julian) "1st Grade" (its st / nd / rd / th small and raised) where the big number was, in the same
    // gradient; "Explore" where "Grade 1" was
    el.innerHTML = `<div class="n t">${g}<sup>${ordSuffix(g)}</sup> Grade</div><div class="l">Explore</div><div class="dots">${T[g].map(t => `<span class="${t[3] ? 'ok' : ''}"></span>`).join('')}</div>`;
    el.title = `${ready} of ${T[g].length} topics ready`;
    el.onclick = () => { if (grade !== g) pickGrade(g); else if (unit) closeUnit(); }; key(el, gradeName(g));
    if (chosen) el.classList.add(g === chosen ? 'on' : 'away', ...(g !== chosen && phone ? ['gone'] : []));
    gradesEl.appendChild(el);
    if (el.classList.contains('gone')) { el.style.animation = 'none'; el.style.opacity = '1'; el.style.transform = 'none'; }
    // (it. 933, Julian) Elementary: no more flat circle reveal — its grades fold down out of the school card one after the
    // other, hinged at the top like cards dealt onto the table (flat on a phone)
    else if (opens) { el.style.transformOrigin = '50% 0'; enter(el, k++, phone ? 'translateY(-24px) scale(.96)' : 'perspective(900px) translateY(-30px) rotateX(-95deg) translateZ(20px)', 140, 1150); }
    else enter(el, k++, gv);
  });
  // (it. 733, Julian) Elementary's grades open out of its card: a circle from under the school's middle spreads over them
  // all, in 1.6 s (about as long as the others take, one after the other); Middle and High come as before
  if (chosen) {
    setHint(false);
    grade = chosen;
    root.classList.add('rm-grade');
    renderCrumbs();
    guard();
    showTopics(chosen, s, null);
  } else setHint(true);
  // a narrow station (a phone): the name a little smaller, so it stays inside
  const fit = () => gradesEl.querySelectorAll('.n.t').forEach(n => {
    const room = n.parentElement.clientWidth - 28;
    for (let f = 28; n.scrollWidth > room && f > 12; f--) n.style.fontSize = `${f - 1}px`;
  });
  if (atOnce) { fit(); return; }
  requestAnimationFrame(fit);
  if (!up) gradesEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
// (it. 701, Julian) the same one level down: a grade chosen, the other grades go back — on a phone they fade, blur and
// shrink away and the chosen one glides to its new place (wider, first), its topics coming under it; on a computer or
// a tablet they stay, faint, still there to be chosen. "‹ All grades" brings them back
function pickGrade(g) {
  setHint(false);
  const tv = pickIn();
  grade = g; unit = null;
  const s = SCHOOLS.find(x => x.id === school);
  const phone = window.matchMedia(PHONE).matches;
  const cards = [...root.querySelectorAll('.gr')];
  const mine = cards.find(e => e.dataset.g === String(g));
  let before = mine?.getBoundingClientRect();
  const leaving = phone ? cards.filter(e => e !== mine && !e.classList.contains('gone')) : [];
  cards.forEach(e => { e.classList.toggle('on', e === mine); e.classList.toggle('away', e !== mine); if (e === mine) e.classList.remove('gone'); });
  root.classList.add('rm-grade');
  slideOff();
  renderCrumbs();
  guard();
  const show = () => { if (alive && grade === g && !unit) showTopics(g, s, tv); };
  if (!leaving.length) { leave([topicsEl], show); return; }
  leaving.forEach(e => e.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(6px)', transform: 'scale(.88)' }],
    { duration: 600, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }));
  timers.push(window.setTimeout(() => {
    if (!alive || grade !== g) return;
    // (it. 735: measured again now — the page may have scrolled since the click, and the chosen one jumped down first)
    before = mine?.getBoundingClientRect() ?? before;
    leaving.forEach(e => { e.getAnimations().forEach(a => a.cancel()); e.classList.add('gone'); });
    // the chosen one from where it was to where it is now (FLIP)
    const after = mine?.getBoundingClientRect();
    if (mine && before && after) mine.animate([
      { transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width}, ${before.height / after.height})`, transformOrigin: 'top left' },
      { transform: 'none', transformOrigin: 'top left' },
    ], { duration: 750, easing: SMOOTH });
    show();
  }, 600));
}
// (it. 751, Julian) fractions with a horizontal bar, never a slash: 1/4, ½, the Fractions badge's "/" — the numerator over
// the denominator (roadmap.css .fr); the words for a screen reader stay as they were (aria-label on the card)
// (it. 955, Julian) Volume's badge: a sphere tilted 30°, equator + meridian (front solid, back dotted), in the badge's ink
const SPHERE = '<svg class="sph" viewBox="0 0 24 24" width="1.25em" height="1.25em" aria-hidden="true" style="display:block"><circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" stroke-width="2"/><g transform="rotate(-30 12 12)" fill="none" stroke="currentColor"><path d="M2.4 12 A9.6 3.5 0 0 1 21.6 12" stroke-width=".8" stroke-dasharray="1.3 1.3"/><path d="M2.4 12 A9.6 3.5 0 0 0 21.6 12" stroke-width="1.4"/><path d="M12 2.4 A3.5 9.6 0 0 0 12 21.6" stroke-width=".8" stroke-dasharray="1.3 1.3"/><path d="M12 2.4 A3.5 9.6 0 0 1 12 21.6" stroke-width="1.4"/></g></svg>';
// (it. 1068) √12 with its bar over the number, as on the boards (Rad)
const RAD = '<span style="display:inline-flex;align-items:stretch;vertical-align:-.12em;white-space:nowrap" role="img" aria-label="square root of $1"><span style="position:relative;width:.62em"><svg viewBox="0 0 62 120" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M2 70 L14 62 L30 112 L58 3.5 L64 3.5" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:.09em"/></svg></span><span style="border-top:.09em solid;padding:.1em .12em 0 .06em;line-height:1">$1</span></span>';
const frac = str => str === '⬡' ? SPHERE : str === '/' ? '<span class="fr" aria-hidden="true"><i>a</i><i>b</i></span>'
  : str.replace(/½/g, '1/2').replace(/(\d+)\/(\d+)/g, '<span class="fr"><i>$1</i><i>$2</i></span>').replace(/√(\d+)/g, RAD);
// (it. 908, Julian: the decimal's dot sat at the bottom of its square) a sign drawn at the middle of its badge: its
// drawn shape measured (canvas), the text moved by the difference — a dot, y, ∠, σ … all centred
function centerSign(b) {
  if (!b || b.querySelector('.fr, .sph')) return;
  const txt = b.textContent;
  b.innerHTML = `<span class="g">${txt}</span>`;
  const gEl = b.firstChild, cs = getComputedStyle(b), c = document.createElement('canvas').getContext('2d');
  if (!c) return;
  c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m = c.measureText(txt), r = b.getBoundingClientRect(), t = gEl.getBoundingClientRect();
  const base = t.top + (t.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  const dy = (base - m.actualBoundingBoxAscent + base + m.actualBoundingBoxDescent) / 2 - (r.top + r.height / 2);
  const dx = (t.left + (t.width - m.width) / 2 + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) - (r.left + r.width / 2);
  if (Math.abs(dy) > 0.4 || Math.abs(dx) > 0.4) gEl.style.translate = `${-dx.toFixed(1)}px ${-dy.toFixed(1)}px`;
}
function showTopics(g, s, tv) {
  topicsEl.classList.remove('unit');
  // (back from the app, opened from a chapter: that chapter)
  if (backTo) { const b = backTo; backTo = null; openUnit(b.u, b.c, true); return; }
  T[g].forEach((t, i) => {
    const el = document.createElement('div'); el.className = 'tp' + (t[3] ? '' : ' dim'); el.style.cssText = `--c:${s.c};animation-delay:${i * 0.08}s`;
    // (it. 909, Julian) OPEN in the title's row (badge · title · OPEN: never over each other); LAST on the card's bottom edge
    const isLast = !!lastOp && (t[6] ?? t[5]) === lastOp && g === start, big = UNITS[t[7]];
    el.innerHTML = `${isLast ? '<span class="lastp">HERE</span>' : ''}<div class="head"><span class="s">${frac(t[0])}</span><h4>${t[1]}</h4><span class="tags">${t[3] ? '<span class="ready">OPEN</span>' : '<span class="soon">SOON</span>'}</span></div><p>${t[2]}</p><div class="ex${big ? ' big' : ''}">${big ? `${big.chapters.length} chapters · ${openIn(big)} of ${subsIn(big)} open <b aria-hidden="true">›</b>` : frac(t[4])}</div>`;
    // (it. 674) t[6]: a topic of several operations (decimals, negatives) — its tabs inside it
    // (it. 908, Julian) the card dips like a pressed button first, then the topic opens
    el.onclick = big ? () => { if (el.classList.contains('press')) return; el.classList.add('press'); window.setTimeout(() => { if (alive && grade === g && !unit) openUnit(big.id, 0); }, 160); } : () => { if (!(t[3] && t[5]) || el.classList.contains('press')) return; el.classList.add('press'); window.setTimeout(() => { el.classList.remove('press'); keepUnit(null); keepPlace(); onOpen(t[5], g, t[6] ?? null, onGuard); }, 160); };
    if (isLast) el.classList.add('last');
    if (t[3]) key(el, `${t[1]}, open`); else el.setAttribute('aria-disabled', 'true');
    topicsEl.appendChild(el);
    centerSign(el.querySelector('.s'));
    enter(el, i, tv);
  });
  toTopics();
}
function toTopics() {
  if (atOnce) return; // (its place: landOn)
  // (it. 953, Julian) on a phone: the page goes up until only the grade card's lower 40 px show under the sticky bar
  // (Roadmap › school › grade), the first topic right under it, whole; the school card goes off the top
  const mine = root.querySelector('.gr.on');
  if (window.matchMedia(PHONE).matches && mine) {
    const bar = root.querySelector('.crumbs')?.getBoundingClientRect().bottom ?? 0;
    const up = mine.getBoundingClientRect().bottom - 40 - bar;
    if (up > 0) window.scrollBy({ top: up, behavior: 'smooth' });
  } else topicsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
// (it. 1026, Julian) a big subject: its chapters as buttons (numbered; the chosen one lit), under them the chosen chapter's
// subchapters as cards like the topics; ‹ › to the chapter before / after. The way back: the grade in the path, Back
function openUnit(id, c = 0, quiet = false) {
  const s = SCHOOLS.find(x => x.id === school);
  if (!s || !grade) return;
  unit = UNITS[id]; chap = Math.min(c, unit.chapters.length - 1);
  renderCrumbs(); guard();
  const build = () => {
    if (!alive || unit?.id !== id) return;
    topicsEl.getAnimations().forEach(a => a.cancel());
    topicsEl.classList.add('unit');
    topicsEl.style.setProperty('--c', s.c);
    topicsEl.innerHTML = `<div class="u-top"><span class="u-name">${unit.name}</span><span class="u-count">${unit.chapters.length} chapters · ${openIn(unit)} of ${subsIn(unit)} open</span></div><div class="u-chaps" role="tablist" aria-label="${unit.name}: chapters"></div><div class="u-row"><button type="button" class="mxk mxk-nv u-arr" aria-label="Previous chapter"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l-7 7 7 7M20 5l-7 7 7 7"/></svg></button><h3 class="u-title" aria-live="polite"></h3><button type="button" class="mxk mxk-nv u-arr" aria-label="Next chapter"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l7 7-7 7M4 5l7 7-7 7"/></svg></button></div><div class="u-track" data-no-swipe></div>`;
    const tabs = topicsEl.querySelector('.u-chaps');
    unit.chapters.forEach((ch, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'u-chap'; b.setAttribute('role', 'tab');
      b.innerHTML = `<i>${i + 1}</i><span>${ch.name}</span>${ch.subs.some(x => x[4]) ? '<em title="Something open here"></em>' : ''}`;
      b.onclick = () => { if (i !== chap) showChapter(i, i > chap ? 1 : -1); };
      tabs.appendChild(b);
    });
    const [prev, next] = topicsEl.querySelectorAll('.u-arr');
    prev.onclick = () => showChapter(chap - 1, -1); next.onclick = () => showChapter(chap + 1, 1);
    if (!quiet) topicsEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    buildSlides();
    toTopics();
    if (!atOnce && window.matchMedia(PHONE).matches) timers.push(window.setTimeout(() => { if (alive && unit?.id === id) toTopics(); }, 700));
  };
  if (quiet) build(); else leave([topicsEl], build);
}
// (it. 1029, Julian: "I want them to be slides — with the trackpad, and with a finger on the phone") the chapters side by side on
// a track that is really scrolled sideways: it follows the finger / the two fingers on a trackpad and settles on a chapter
// (scroll-snap, one at a time); the buttons and ‹ › glide it there. The title and the lit button follow where it is.
// The track is as tall as its tallest chapter: the page never moves up or down as they pass
let slideOff = () => {}, slideRaf = 0;
function showChapter(i, dir) {
  const track = topicsEl.querySelector('.u-track');
  if (!unit || !track || i < 0 || i >= unit.chapters.length) return;
  const to = track.children[i].offsetLeft - track.children[0].offsetLeft, from = track.scrollLeft;
  cancelAnimationFrame(slideRaf);
  if (!dir || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { track.style.scrollSnapType = ''; track.scrollTo({ left: to, behavior: 'instant' }); setChapter(i); return; }
  // (its own glide: starts at the speed the hand left it, settles softly; the snapping waits)
  track.style.scrollSnapType = 'none';
  const t0 = performance.now(), ms = Math.min(720, 380 + Math.abs(to - from) * 0.16);
  const step = now => {
    if (!alive || !track.isConnected) return;
    const x = Math.min(1, Math.max(0, now - t0) / ms);
    track.scrollLeft = from + (to - from) * (1 - Math.pow(1 - x, 3));
    if (x < 1) slideRaf = requestAnimationFrame(step); else track.style.scrollSnapType = '';
  };
  slideRaf = requestAnimationFrame(step);
}
// the chapter the track is at: its button lit, its title, the arrows
function setChapter(i, from = 0) {
  chap = i;
  topicsEl.querySelectorAll('.u-chap').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
  const title = topicsEl.querySelector('.u-title');
  title.textContent = `${i + 1}. ${unit.chapters[i].name}`;
  if (from) title.animate([{ opacity: 0, transform: `translateX(${from * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,.8,.3,1)' });
  const [prev, next] = topicsEl.querySelectorAll('.u-arr');
  prev.disabled = i === 0; next.disabled = i === unit.chapters.length - 1;
  // (only the cards on the screen are reached with Tab)
  topicsEl.querySelectorAll('.u-subs').forEach((p, k) => { p.inert = k !== i; });
}
function buildSlides() {
  const track = topicsEl.querySelector('.u-track'), u = unit;
  slideOff();
  u.chapters.forEach((_, i) => {
    const page = document.createElement('div');
    page.className = 'u-subs'; page.setAttribute('role', 'tabpanel'); page.setAttribute('aria-label', u.chapters[i].name);
    track.appendChild(page);
    fillChapter(page, i, i === chap);
  });
  const pages = [...track.children], left = i => pages[i].offsetLeft - pages[0].offsetLeft;
  // where it is: 1.3 = 30% of the way from the second chapter to the third
  const at = () => { const step = pages.length > 1 ? left(1) : 1; return Math.max(0, Math.min(pages.length - 1, track.scrollLeft / Math.max(1, step))); };
  const follow = () => {
    if (unit !== u) return;
    const near = Math.round(at());
    if (near !== chap) setChapter(near, near > chap ? 1 : -1);
  };
  showChapter(chap, 0); follow();
  track.addEventListener('scroll', follow, { passive: true });
  // (the page made narrower, or turned: still at the same chapter)
  let was = track.clientWidth;
  const ro = new ResizeObserver(() => { if (track.clientWidth !== was) { was = track.clientWidth; showChapter(chap, 0); } });
  ro.observe(track);
  // a trackpad (two fingers sideways) or a sideways wheel, anywhere on the subject: the slides follow it, at most one chapter a
  // swipe; the fingers lifted — or slowing down — they glide to the chapter beside, or back if it was only a touch. What the
  // trackpad still sends after that (its momentum) is not a new swipe
  let base = 0, pos = 0, last = 0, was1 = 0, peak = 0, spent = 0, rise = 0, idle = 0;
  const settle = () => { const moved = pos - left(base); spent = performance.now(); rise = 0; showChapter(Math.max(0, Math.min(pages.length - 1, base + (moved > 60 ? 1 : moved < -60 ? -1 : 0))), 1); };
  const wheel = e => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now(), d = e.deltaX * (e.deltaMode === 1 ? 30 : 1), size = Math.abs(d);
    // (a new push while the old one still runs out: growing again, twice in a row — one bigger step alone is two joined in one)
    rise = size > was1 * 1.15 + 3 ? rise + 1 : 0;
    const fresh = now - last > 180 || (spent > 0 && now - spent > 260 && rise > 1);
    last = now; was1 = size;
    if (fresh) { cancelAnimationFrame(slideRaf); base = chap; pos = track.scrollLeft; peak = 0; spent = 0; }
    if (spent) return;
    peak = Math.max(peak, size);
    track.style.scrollSnapType = 'none';
    pos = Math.max(left(Math.max(0, base - 1)), Math.min(left(Math.min(pages.length - 1, base + 1)), pos + d));
    track.scrollLeft = pos;
    window.clearTimeout(idle);
    if (Math.abs(pos - left(base)) > 110 && size < peak * 0.6) settle(); else idle = window.setTimeout(settle, 110);
  };
  topicsEl.addEventListener('wheel', wheel, { passive: false });
  // a finger on the slides themselves: the browser moves them (a glide under way lets go)
  track.addEventListener('touchstart', () => { cancelAnimationFrame(slideRaf); track.style.scrollSnapType = ''; }, { passive: true });
  // a finger swiped over the title or over the buttons goes to the chapter beside too
  let touch = null;
  const down = e => { touch = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; };
  const up = e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 34 && Math.abs(dx) > 1.3 * Math.abs(dy)) showChapter(chap + (dx < 0 ? 1 : -1), 1);
  };
  [topicsEl.querySelector('.u-row'), topicsEl.querySelector('.u-chaps')].forEach(z => { z.setAttribute('data-no-swipe', ''); z.addEventListener('touchstart', down, { passive: true }); z.addEventListener('touchend', up, { passive: true }); });
  slideOff = () => { ro.disconnect(); window.clearTimeout(idle); cancelAnimationFrame(slideRaf); topicsEl.removeEventListener('wheel', wheel); slideOff = () => {}; };
}
function fillChapter(box, i, shown) {
  const ch = unit.chapters[i], g = grade, s = SCHOOLS.find(x => x.id === school), u = unit;
  ch.subs.forEach((t, k) => {
    const el = document.createElement('div'), here = !!lastOp && t[4] === lastOp && g === start;
    el.className = 'tp' + (t[4] ? '' : ' dim') + (here ? ' last' : ''); el.style.cssText = `--c:${s.c}`;
    el.innerHTML = `${here ? '<span class="lastp">HERE</span>' : ''}<div class="head"><span class="s${t[0].length > 2 ? ' w' : ''}">${frac(t[0])}</span><h4>${t[1]}</h4><span class="tags">${t[4] ? '<span class="ready">OPEN</span>' : '<span class="soon">SOON</span>'}</span></div><p>${t[2]}</p><div class="ex">${frac(t[3])}</div>`;
    if (t[4]) {
      el.onclick = () => { if (el.classList.contains('press')) return; el.classList.add('press'); keepUnit(`${g}:${u.id}:${i}`); window.setTimeout(() => { el.classList.remove('press'); keepPlace(); onOpen(t[4], g, null, onGuard); }, 160); };
      key(el, `${t[1]}, open`);
    } else el.setAttribute('aria-disabled', 'true');
    box.appendChild(el);
    centerSign(el.querySelector('.s'));
    if (shown) enter(el, k, 'translateY(22px)', 70, 620, 'cubic-bezier(.22,.8,.3,1)');
    else { el.style.animation = 'none'; el.style.opacity = t[4] ? '1' : '0.72'; el.style.transform = 'none'; }
  });
}
function closeUnit() {
  unit = null; slideOff();
  renderCrumbs(); guard();
  const g = grade;
  leave([topicsEl], () => { if (grade === g && !unit) showTopics(g, SCHOOLS.find(x => x.id === school), 'translateY(18px)'); });
}
// (it. 700) back to the three schools: they come in again (their own entrance), the road drawn again
function reset() {
  setHint(false);
  school = null; grade = null; unit = null;
  root.classList.remove('rm-picked', 'rm-grade');
  // (it. 741, Julian) a computer / a tablet: no new entrance — the grades and topics fade out, the chosen school's ring
  // goes out and the schools glide back to their places (as they left, 1.2 s, the road following, the ball going on)
  // (it. 1197: a phone — what is there goes out first; the page glides up to its beginning)
  slideOff();
  if (!stacked() && cardEls.length) {
    cardEls.forEach(e => e.classList.remove('on', 'away', 'gone'));
    leave([gradesEl, topicsEl], () => { if (school === null) moveSchools(null); }, () => 0);
  } else leave([road, gradesEl, topicsEl], () => { if (school === null) { road.classList.remove('still'); drawRoad(); } }, () => 0);
  renderCrumbs(); unguard();
}
const onResize = () => { road.classList.add('still'); drawRoad(); };

window.addEventListener('resize', onResize);
// (it. 731) named, so the clean-up takes them away: a Roadmap mounted twice (React's strict mode, in development) kept
// the first one's listeners — one click on "Roadmap" stepped back twice, the second time out of the page
const onCrumbKey = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-act]')) { e.preventDefault(); e.target.closest('[data-act]').click(); } };
const onCrumbClick = e => { if (!alive) return; const a = e.target.closest('[data-act]')?.dataset.act; if (a === 'reset') reset(); else if (a === 'grade') closeUnit(); else if (a) pickSchool(a); };
crumbs.addEventListener('keydown', onCrumbKey);
crumbs.addEventListener('click', onCrumbClick);
// (it. 1196) how far the page was scrolled when a lesson was opened: the same place on the way back. The browser puts it
// somewhere itself a moment later, so it is held there until then — or until a hand moves it
const YKEY = 'mx-road-y';
function keepPlace() { try { sessionStorage.setItem(YKEY, `${grade}:${Math.round(window.scrollY)}`); } catch { /* (no storage) */ } }
let holding = false;
const letGo = () => { holding = false; HANDS.forEach(n => window.removeEventListener(n, letGo)); };
function landOn(y) {
  holding = true; HANDS.forEach(n => window.addEventListener(n, letGo, { passive: true }));
  const t0 = performance.now();
  const stay = () => {
    if (!alive || !holding) return;
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' });
    if (performance.now() - t0 < 900) requestAnimationFrame(stay); else letGo();
  };
  stay();
}
// (it. 1196, Julian: "going back there is no point in a step more") back from the app: the school in its place, the grade chosen,
// its topics — all there from the first moment, nothing comes in. `first`: the three schools, as the page opens
const back = start && !first ? SCHOOLS.find(x => x.grades.includes(start)) : null;
if (back) {
  school = back.id;
  road.classList.add('still'); root.classList.add('rm-picked');
  drawRoad();
  gradesEl.innerHTML = ''; topicsEl.innerHTML = ''; // (React's strict mode mounts twice)
  atOnce = true; showGrades(back, null, start); atOnce = false;
  let y = null;
  try { const [g, at] = (sessionStorage.getItem(YKEY) ?? '').split(':'); if (Number(g) === start) y = Number(at); } catch { /* (no storage) */ }
  if (y === null) toTopics(); else landOn(y);
} else {
  drawRoad(); renderCrumbs(); unguard(); // (a reload on the extra entry, nothing chosen: it is taken away)
  if (first) landOn(0);
}
// (Julian) one ball travels the road, very slowly (28 … 34 s a trip, each its own), from the start to the end, taking
// the road's colour where it is (the schools' colours blending): a little 3D (lit from the top left), with a soft,
// diffuse glow and rings around it like a drop in water. After each trip a rest of 3 … 5 s (at random), then again
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixA = (a, b, t) => { const A = hex(a), B = hex(b); return A.map((v, i) => Math.round(v + (B[i] - v) * t)); };
const rgbAt = f => { const [a, b, c] = order.map(i => SCHOOLS[i].c); return f < 0.5 ? mixA(a, b, f / 0.5) : mixA(b, c, (f - 0.5) / 0.5); };
const trip = { t0: 0, dur: 0, next: performance.now() + 1500 };
function travel(now) {
  const path = road.querySelector('path.glow'), el = road.querySelector('.ball[data-i="0"]');
  // (it. 751: on a phone the schools stand one under the other — no road is drawn, the path is empty: nothing to travel;
  // getPointAtLength on it threw, every page load)
  if (path && el && path.getAttribute('d')) {
    if (!trip.dur && now >= trip.next) { trip.t0 = now; trip.dur = 28000 + Math.random() * 6000; }
    if (!trip.dur) el.style.opacity = 0;
    else {
      const p = (now - trip.t0) / trip.dur;
      if (p >= 1) { trip.dur = 0; trip.next = now + 3000 + Math.random() * 2000; el.style.opacity = 0; }
      else {
        const e = 0.5 - Math.cos(Math.PI * p) / 2, len = path.getTotalLength(), W = road.clientWidth;
        const pt = path.getPointAtLength(e * len), [r, g, b] = rgbAt(Math.max(0, Math.min(1, pt.x / W)));
        const c = `rgb(${r},${g},${b})`, light = `rgb(${[r, g, b].map(v => Math.round(v + (255 - v) * 0.6)).join(',')})`, dark = `rgb(${[r, g, b].map(v => Math.round(v * 0.45)).join(',')})`;
        el.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
        el.style.color = c;
        el.style.background = `radial-gradient(circle at 34% 30%, ${light} 0%, ${c} 45%, ${dark} 100%)`;
        el.style.boxShadow = `0 0 10px 3px rgba(${r},${g},${b},0.55), 0 0 26px 8px rgba(${r},${g},${b},0.25), inset 0 -2px 3px rgba(0,0,0,0.35)`;
        el.style.opacity = Math.min(1, p * 16, (1 - p) * 16);
      }
    }
  }
  if (alive) raf = requestAnimationFrame(travel);
}
let raf = requestAnimationFrame(travel);

return () => { letGo(); stopGlide(); slideOff(); gradeHint.remove(); crumbs.removeEventListener('keydown', onCrumbKey); crumbs.removeEventListener('click', onCrumbClick); window.removeEventListener('popstate', onPop); backBtn.remove(); alive = false; timers.forEach(t => clearTimeout(t)); cancelAnimationFrame(raf); cancelAnimationFrame(moveRaf); window.removeEventListener('resize', onResize); };
}
