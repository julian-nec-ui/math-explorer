// (it. 494, refactor) where the explanation balloon goes: what it points at, under it / beside it / (How to use) the
// place that covers least — moved out of ExplainBalloon.tsx unchanged. The balloon keeps the parts that depend on time
// (held under the pointer, settled after SETTLE_MS, the bars at the bottom)
import type { Say } from '../math/explain';

// `side`: no room under them — the balloon stands to their right, its pointer to the left at height `py`
// (`up`, it. 288: above what it speaks of, its pointer at the bottom, pointing down — the tour, when there is no room under)
// (`dock`, it. 289: the tour on a phone — right above the tour bar, as wide as the screen, no pointer)
// (`nop`, it. 717: inside a graph, where it covers least — no pointer)
export interface Pos { left: number; top: number; px: number; side: boolean; py: number; up?: boolean; dock?: boolean; nop?: boolean }
/** (it. 1187) the room that the times table takes at the board area's right while an explanation runs (px; TimesSeat.tsx) */
export const tableRoom = (): number => (document.querySelector('[data-times-seat][data-away]') ? parseFloat(document.querySelector<HTMLElement>('[data-panel]')?.style.getPropertyValue('--tt-room') ?? '') || 0 : 0);

// (it. 445, Julian: the balloon fell under the bars at the bottom) the top of the lowest bars it must stay above: How to
// use's bar and the Pause / Prev / Next player bar (when shown); Infinity when neither is there
export const barsTop = (): number => Math.min(Infinity, ...[...document.querySelectorAll('[role="group"][aria-label="How to use"], [role="group"][aria-label="Step controls"]:not([aria-hidden])')].map(e => e.getBoundingClientRect()).filter(r => r.height > 0).map(r => r.top));

// the balloon's place on the panel (null: nothing to point at yet), with the panel's box and the balloon's height
// (`minTop`, it. 507: the balloon's top not above this — a phone's repeated addition stands under the operands' line)
export function placeBalloon(say: Say, view: HTMLElement, box: HTMLElement, panel: HTMLElement, minTop?: number): { pos: Pos; pr: DOMRect; bh: number; cost?: (left: number, top: number) => number } | null {
  const shown = (els: Element[]) => els.filter(a => a.isConnected && !a.closest('[data-drum]')).map(a => a.getBoundingClientRect()).filter(r => r.width && r.height);
  // 'auto' (multiplication, division, fractions): the lit digits, under everything drawn
  // (a board that keeps the room for its rows still to come marks it data-say-room: the balloon goes under that room,
  // so it never covers a row about to be written)
  // (a board that marks the cell being written, data-say — multiplication, Julian: the balloon right under that cell,
  // close to what is computed, not under the whole board)
  const marked = say.anchors ? [] : shown([...view.querySelectorAll('[data-say]')]);
  // (Julian: next to what is computed, never down at the bottom of the board: nothing lit → under the lowest digits
  // actually written, e.g. the operands at the start, the result at the end)
  const cells = say.anchors || marked.length ? [] : shown([...view.querySelectorAll('.rounded-md.border-2, [data-opline]')]);
  const drawn = say.aside ? cells : [];
  let rs = say.anchors ? shown(say.anchors) : marked.length ? marked : shown([...view.querySelectorAll('[data-variant="highlight"], [data-variant="ghostHighlight"]')]);
  if (!rs.length) rs = cells;
  if (!rs.length) return null;
  // (lit digits far apart — the quotient at the top and the work under it: the lowest ones, where the work is)
  if (!say.anchors) {
    const low = Math.max(...rs.map(r => r.bottom)), cellH = Math.max(...rs.map(r => r.height));
    rs = rs.filter(r => r.bottom >= low - 2.2 * cellH);
  }
  // (it. 717, Julian) a graph that marks its plot (data-plot: Slope & Lines): the balloon inside the plot, never over the
  // numbers on the axes, the line, its points or the plaque — where it covers least, the bottom right first (there is
  // the most room under a line that climbs); a plot too small for it: placed as before
  const plot = say.anchors?.find(a => a instanceof SVGSVGElement && a.hasAttribute('data-plot')) as SVGSVGElement | undefined;
  if (plot && !say.free) {
    const g = plot.getBoundingClientRect(), [fl, ft, fr, fb] = (plot.getAttribute('data-plot') ?? '').split(',').map(Number);
    const upright = window.matchMedia('(max-width: 47.99rem) and (orientation: portrait)').matches;
    // (it. 742: a phone held upright — its small graph: the plot's right margin too, where only the x-axis' arrow and
    // its letter are, and closer to the edges)
    const P = { l: g.left + g.width * fl, t: g.top + g.height * ft, r: upright ? g.right - 4 : g.right - g.width * fr, b: g.bottom - g.height * fb };
    const w = box.offsetWidth, bh = box.offsetHeight, m = upright ? 5 : 10, pr0 = panel.getBoundingClientRect();
    // (it. 729 → 742, Julian) a phone held upright: inside the plot too, above the x-axis, where it covers nothing (the
    // small voice-only box always finds such a place); only when nothing clean is left (a balloon with its words, too big
    // for the small graph) right under the graph — and then never past the bottom of the screen or under the bars there
    // (it was: always under the graph, partly off the screen — Say it again and the voice buttons out of reach)
    // (it. 744, Julian: on a shorter phone the room under the graph is cut by the screen's bottom — pushed back up, the
    // box sat over the check's dashed line: then the place in the graph that covers least is taken instead)
    const underFits = g.bottom + 4 + bh <= Math.min(window.innerHeight, barsTop()) - 8;
    const under = () => {
      const left = Math.max(pr0.left + 6, Math.min(window.innerWidth - 6 - w, (P.l + P.r) / 2 - w / 2));
      const top = Math.min(g.bottom + 4, Math.min(window.innerHeight, barsTop()) - 8 - bh);
      return { pos: { left: Math.round(left - pr0.left), top: Math.round(top - pr0.top), px: Math.round(w / 2), side: false, py: 0, nop: true }, pr: pr0, bh };
    };
    const floorY = Math.min(P.b, window.innerHeight, barsTop()) - m;
    // (it. 745, Julian) a phone held sideways: first in the room on the right of the graph — half-way between the x-axis'
    // end and the screen's edge, level with the graph's lower half, off the graph altogether
    const sideways = window.matchMedia('(max-height: 37.49rem)').matches && window.innerWidth > window.innerHeight;
    // (the x-axis' end: its arrow, a little inside the svg's right edge — the edge itself is empty margin)
    const xEnd = g.right - 4;
    if (sideways && xEnd + 4 + w <= window.innerWidth - 4) {
      const x = Math.max(xEnd + 4, Math.min(window.innerWidth - 4 - w, (xEnd + window.innerWidth) / 2 - w / 2));
      const top = Math.max(8, Math.min(Math.min(window.innerHeight, barsTop()) - 8 - bh, P.b - bh - 20));
      return { pos: { left: Math.round(x - pr0.left), top: Math.round(top - pr0.top), px: Math.round(w / 2), side: false, py: 0, nop: true }, pr: pr0, bh };
    }
    // (no room on the right: on the left of the graph, placed for its widest — see below)
    if (sideways && g.left - 12 - w >= 6) {
      const x = Math.max(6, g.left - 12 - Math.max(w, 360));
      const top = Math.max(8, Math.min(Math.min(window.innerHeight, barsTop()) - 8 - bh, P.b - bh - 20));
      return { pos: { left: Math.round(x - pr0.left), top: Math.round(top - pr0.top), px: Math.round(w / 2), side: false, py: 0, nop: true }, pr: pr0, bh };
    }
    if (w + 2 * m <= P.r - P.l && P.t + m + bh <= floorY) {
      const obs = shown([...plot.querySelectorAll('text, circle'), ...(plot.parentElement?.querySelectorAll('[data-keep-clear]') ?? [])]);
      // the lines drawn (not the grid): points along them, on the screen
      // (it. 744: data-curve="key" — what the step is about, e.g. the check's dashed lines: weighs far more — when no place
      // is clean, the balloon covers anything else first)
      const pts: { x: number; y: number; k: number }[] = [];
      plot.querySelectorAll<SVGGeometryElement>('[data-curve]').forEach(el => {
        const ctm = el.getScreenCTM(); if (!ctm || !el.isConnected) return;
        let len = 0; try { len = el.getTotalLength(); } catch { return; }
        const k = el.getAttribute('data-curve') === 'key' ? 4000 : 400;
        for (let i = 0; i <= 40; i++) { const q = el.getPointAtLength(len * i / 40); pts.push({ x: ctm.a * q.x + ctm.c * q.y + ctm.e, y: ctm.b * q.x + ctm.d * q.y + ctm.f, k }); }
      });
      // (and the x-axis' numbers under the plot: in sight whatever happens)
      const axisNums = shown([...plot.querySelectorAll('text')]).filter(r => r.top >= P.b - 2);
      let best = { l: P.r - m - w, t: floorY - bh, score: Infinity };
      for (let t = floorY - bh; t >= P.t + m - 0.5; t -= 18) {
        for (let l = P.r - m - w; l >= P.l + m - 0.5; l -= 18) {
          let sc = 0;
          for (const o of obs) { const ox = Math.min(l + w, o.right) - Math.max(l, o.left), oy = Math.min(t + bh, o.bottom) - Math.max(t, o.top); if (ox > 0 && oy > 0) sc += ox * oy + 500; }
          for (const q of pts) if (q.x > l - 8 && q.x < l + w + 8 && q.y > t - 8 && q.y < t + bh + 8) sc += q.k;
          for (const o of axisNums) if (o.left < l + w && o.right > l && o.top < t + bh && o.bottom > t) sc += 3000;
          // (a little for being far from the bottom right: of two places as good, the one nearer it)
          sc += ((P.r - m - w - l) + (floorY - bh - t)) * 0.05;
          if (sc < best.score) best = { l, t, score: sc };
        }
      }
      if (upright && best.score >= 400 && underFits) return under();
      return { pos: { left: Math.round(best.l - pr0.left), top: Math.round(best.t - pr0.top), px: Math.round(w / 2), side: false, py: 0, nop: true }, pr: pr0, bh };
    }
    if (upright) return under();
    // (it. 742, Julian) a phone held sideways, the balloon too big for the plot: beside the graph (left of it, else right),
    // inside the screen — not under it, where the page had to scroll and the graph's top went out of sight
    if (window.matchMedia('(max-height: 37.49rem)').matches && window.innerWidth > window.innerHeight) {
      // (on the left: placed for its widest — 360px — so that growing later, e.g. into "Welcome back! Press Resume…" when
      // one comes back to the app, it still ends before the graph: it stays where it was put while it is said)
      const wMax = Math.max(w, 360);
      const lx = Math.max(6, g.left - 12 - wMax), rx = g.right + 12;
      const x = lx + w <= g.left - 12 ? lx : rx + w <= window.innerWidth - 6 ? rx : null;
      if (x !== null) {
        const top = Math.max(8, Math.min(Math.min(window.innerHeight, barsTop()) - 8 - bh, Math.max(g.top, 8)));
        return { pos: { left: Math.round(x - pr0.left), top: Math.round(top - pr0.top), px: Math.round(w / 2), side: false, py: 0, nop: true }, pr: pr0, bh };
      }
    }
  }
  const pr = panel.getBoundingClientRect(), vr = view.getBoundingClientRect();
  const x = (Math.min(...rs.map(r => r.left)) + Math.max(...rs.map(r => r.right))) / 2 - pr.left;
  // (under them; but never past the panel's bottom — then it covers what is under it)
  const want = Math.max(Math.max(...rs.map(r => r.bottom), ...drawn.map(r => r.bottom)) - pr.top + 16, minTop ?? -Infinity);
  // (nor past the bottom of the screen: on a phone the page itself is taller than the screen)
  // (it. 294: nor under the How-to-use bar, for the explanation's own balloons during the tour too)
  // (it. 489: the repeated addition under it needs its room too)
  const stripH = box.parentElement?.querySelector<HTMLElement>('[data-add-strip]')?.offsetHeight;
  // (and, with the band, above the explanation window's strip at the bottom of a phone's screen — it. 495)
  const stepsR = stripH ? document.querySelector('[data-steps-box]')?.getBoundingClientRect() : undefined;
  const stepsTop = stepsR && stepsR.height && stepsR.top > vr.top + 40 ? stepsR.top - pr.top : Infinity;
  const floor = Math.min(pr.height, window.innerHeight - pr.top, barsTop() - pr.top, stepsTop) - box.offsetHeight - 8 - (stripH ? stripH + 8 : 0);
  // (How to use, it. 269 — `free`: right under the control spoken of, anywhere on the panel, nothing pushed)
  const free = !!say.free;
  const top = free ? Math.min(want, floor) : Math.max(vr.top - pr.top + 4, Math.min(want, floor));
  const w = box.offsetWidth;
  // (from the board area's left edge — the board may reach into its padding — but clear of the controls column when
  // that stands beside the balloon's height)
  const bh = box.offsetHeight;
  const col = document.querySelector('[data-controls]')?.getBoundingClientRect();
  const colClear = col && col.width && col.top < pr.top + top + bh && col.bottom > pr.top + top ? col.right - pr.left + 12 : -Infinity;
  // (it. 1187) … and of the times table under Step delay
  const table = tableRoom();
  const lo = free ? 8 : Math.max(vr.left - pr.left + 4, colClear), hi = free ? pr.width - w - 8 : vr.right - table - pr.left - w - 8;
  let left = Math.round(Math.max(lo, Math.min(hi, x - w / 2)));
  let px = Math.round(Math.max(18, Math.min(w - 18, x - left)));
  let tp = top, side = false, py = 0, up = false;
  const dock = false;
  // (Julian: it covered the + between the rows) nothing drawn on the board under it: lower, past what it would cover
  // — a digit, an operation sign, a line
  // (it. 473, Julian: never over the digits worked with — the small new values of a simplification, the ÷6 chip, a
  // crossed digit's new value — marked data-keep-clear by the boards)
  const keep = shown([...view.querySelectorAll('[data-keep-clear]')]);
  const obstacles = [...shown([...view.querySelectorAll('[data-fit], .rounded-md.border-2, [data-opline]')]), ...keep].filter(o => !rs.some(r => r.left === o.left && r.top === o.top));
  for (let pass = 0; pass < (free ? 0 : 4); pass++) {
    const t0 = pr.top + tp, l0 = pr.left + left;
    const hit = obstacles.filter(o => o.left < l0 + w - 2 && o.right > l0 + 2 && o.top < t0 + bh - 2 && o.bottom > t0 + 2);
    if (!hit.length) break;
    tp = Math.max(...hit.map(o => o.bottom)) - pr.top + 10;
  }
  tp = Math.min(tp, floor);
  // (it. 828) a board that allows it (data-say-left: Place value) — pushed up over what it speaks of by the bottom of the
  // screen or a bar there: on the board's left instead, if the room there is empty; no arrow then
  const leftOk = !free ? view.querySelector<HTMLElement>('[data-say-left]') : null;
  if (leftOk) {
    const aT = Math.min(...rs.map(r => r.top)), aB = Math.max(...rs.map(r => r.bottom));
    if (pr.top + tp < aB - 2 && pr.top + tp + bh > aT + 2) {
      const br = leftOk.getBoundingClientRect();
      const ll = br.left - 12 - w;
      const lt = Math.max(vr.top - pr.top + 4, Math.min((aT + aB) / 2 - pr.top - bh / 2, floor));
      const busyThere = shown([...panel.querySelectorAll('button, [role="switch"], [role="spinbutton"], [data-drumbox]')].filter(e => !box.contains(e))).some(o => o.left < ll + w && o.right > ll && o.top < pr.top + lt + bh && o.bottom > pr.top + lt);
      if (ll >= 6 && !busyThere) return { pos: { left: Math.round(ll - pr.left), top: Math.round(lt), px: Math.round(w / 2), side: false, py: 0, nop: true }, pr, bh };
    }
  }
  // (it. 495) pushed back up by the bottom of the screen onto what it should not cover: try beside it too
  const stillHits = obstacles.some(o => o.left < pr.left + left + w - 2 && o.right > pr.left + left + 2 && o.top < pr.top + tp + bh - 2 && o.bottom > pr.top + tp + 2);
  // (no room under them on a wide screen — it would cover digits: to their right instead, if it fits there)
  const cy = (Math.min(...rs.map(r => r.top)) + Math.max(...rs.map(r => r.bottom))) / 2 - pr.top;
  const sTop = Math.max(vr.top - pr.top + 4, Math.min(cy - bh / 2, floor));
  // (and right of what must stay clear at that height too — the ÷6 chip beside the result)
  const nearKeep = keep.filter(o => o.top < pr.top + sTop + bh && o.bottom > pr.top + sTop);
  let sideLeft = Math.max(...(say.aside ? [...rs, ...drawn, ...nearKeep] : [...rs, ...nearKeep]).map(r => r.right)) - pr.left + 18;
  const hitsSide = (l: number) => obstacles.some(o => o.left < pr.left + l + w - 2 && o.right > pr.left + l + 2 && o.top < pr.top + sTop + bh - 2 && o.bottom > pr.top + sTop + 2);
  let sideHits = hitsSide(sideLeft);
  // (it. 504: multiplication's sum row at 1456×828 — no room under it, and right beside the column being added stand the
  // digits already written: past everything drawn at that height, the pointer still at the row)
  if (sideHits) {
    const past = Math.max(...obstacles.filter(o => o.top < pr.top + sTop + bh - 2 && o.bottom > pr.top + sTop + 2 && o.right > pr.left + sideLeft).map(o => o.right)) - pr.left + 18;
    if (Number.isFinite(past) && !hitsSide(past)) { sideLeft = past; sideHits = false; }
  }
  if (!free && (want > top + 2 || stillHits || say.aside || say.beside) && sideLeft <= hi && !sideHits && (!window.matchMedia('(max-width: 47.99rem)').matches || window.matchMedia('(max-height: 37.49rem)').matches)) {
    // (it. 495, Julian: on a phone held sideways it covered N1 / N2 — there is room to their right, not under them)
    side = true;
    left = Math.round(sideLeft);
    tp = sTop;
    py = Math.round(Math.max(14, Math.min(bh - 14, cy - tp)));
    px = 0;
  } else if (!free && stillHits) {
    // (it. 498: a phone held sideways, fractions — no room beside it either: along the same row, the nearest place that
    // covers nothing, its pointer still over what it speaks of)
    const hitsAt = (l: number) => obstacles.some(o => o.left < pr.left + l + w - 2 && o.right > pr.left + l + 2 && o.top < pr.top + tp + bh - 2 && o.bottom > pr.top + tp + 2);
    let bestL: number | null = null;
    for (let d = 8; d <= w && bestL === null; d += 8) {
      for (const l of [left + d, left - d]) {
        if (l < lo || l > hi || x - l < 16 || x - l > w - 16) continue;
        if (!hitsAt(l)) { bestL = Math.round(l); break; }
      }
    }
    if (bestL !== null) { left = bestL; px = Math.round(Math.max(16, Math.min(w - 16, x - left))); }
  }
  // (it. 1078, Julian) a phone on its side, fractions above all: no room under, no room beside, and it lay over the second fraction or
  // the multiples: the place on the screen where it covers least (nothing, nearly always), the nearest one; its arrow only when it still
  // points at what it speaks of
  let cost: ((l: number, t: number) => number) | undefined;
  if (!free && window.matchMedia('(max-height: 37.49rem)').matches && window.innerWidth > window.innerHeight) {
    const all = [...obstacles, ...rs, ...shown([...view.querySelectorAll('.rounded-md.border-2, [data-variant]')].filter(e => !box.contains(e))), ...shown([...document.querySelectorAll('[data-rows] button, [data-step-delay], .tt-pop')])];
    cost = (l, tt) => all.reduce((s, o) => {
      // (12px more at its left and top: the round fold button stands out of that corner)
      const ox = Math.min(pr.left + l + w, o.right) - Math.max(pr.left + l - 12, o.left), oy = Math.min(pr.top + tt + bh, o.bottom) - Math.max(pr.top + tt - 12, o.top);
      return ox > 2 && oy > 2 ? s + ox * oy + 200 : s;
    }, 0);
    if (cost(left, tp) > 0) {
      const l1 = Math.max(vr.left - pr.left + 4, 6 - pr.left), l2 = Math.max(l1, Math.min(hi, window.innerWidth - 6 - w - pr.left)), t1 = Math.max(vr.top, 6) - pr.top, t2 = Math.max(t1, floor);
      const ax = x, ay = Math.max(...rs.map(r => r.bottom)) - pr.top;
      let best = { l: left, t: tp, s: cost(left, tp) };
      for (let l = l1; l <= l2 + 0.5; l += Math.max(8, (l2 - l1) / 60)) for (let tt = t1; tt <= t2 + 0.5; tt += 8) {
        const s = cost(l, tt) + 0.4 * (Math.max(0, l - ax, ax - l - w) + Math.max(0, tt - ay, ay - tt - bh));
        if (s < best.s) best = { l, t: tt, s };
      }
      left = Math.round(best.l); tp = Math.round(best.t);
      side = false; py = 0; px = Math.round(Math.max(16, Math.min(w - 16, x - left)));
      const points = tp >= ay - 2 && x > left + 14 && x < left + w - 14;
      if (!points) return { pos: { left, top: tp, px: Math.round(w / 2), side: false, py: 0, nop: true }, pr, bh, cost };
    }
  }
  // (Julian, it. 288) How to use: the balloon must never cover anything — not what it speaks of, not the controls
  // around it, not the tour bar — and must stay on the screen. Places are tried in order: under what it speaks of
  // (centred, then moved right, then left), then to its right (centred on it, then moved down / up); the first that
  // covers nothing wins, else the one that covers least
  if (free) {
    const yMax = Math.min(window.innerHeight, pr.bottom, barsTop()) - 8 - bh;
    const yMin = Math.max(4, pr.top + 4);
    const xMin = pr.left + 8, xMax = pr.right - 8 - w;
    const ar = { l: Math.min(...rs.map(r => r.left)), r: Math.max(...rs.map(r => r.right)), t: Math.min(...rs.map(r => r.top)), b: Math.max(...rs.map(r => r.bottom)) };
    // (what it speaks of and the tour bar weigh most: on a phone there may be no place that covers nothing at all —
    // then it covers a dimmed control rather than the thing explained)
    const avoid: { r: DOMRect | { left: number; right: number; top: number; bottom: number }; k: number }[] = shown([...panel.querySelectorAll('button, [role="switch"], [role="spinbutton"], [data-variant], [data-op-icon], [data-opline], [data-drumbox], nav[aria-label="Operations"]')].filter(e => !box.contains(e))).map(r => ({ r, k: 1 }));
    // (it. 833) nor the page's title (Money & Time's tour: the switch's balloon went over "MONEY & TIME")
    avoid.push(...shown([...document.querySelectorAll('h1')]).map(r => ({ r, k: 1 })));
    avoid.push(...rs.map(r => ({ r, k: 30 })));
    // (it. 828) what a board asks the tour not to cover — Place value's cubes and columns (data-tour-avoid)
    avoid.push(...shown([...panel.querySelectorAll('[data-tour-avoid]')].filter(e => !box.contains(e))).map(r => ({ r, k: 10 })));
    document.querySelectorAll('[role="group"][aria-label="How to use"], [role="group"][aria-label="Step controls"]:not([aria-hidden])').forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0) avoid.push({ r, k: 60 }); });
    // (it. 1144) the drawing board open: what lies under it does not count, its canvas weighs most, then its ✕
    const draws = panel.querySelector('[data-draw-board]');
    if (draws) { const own = shown([...draws.querySelectorAll('.dw-cv')]), x = shown([...draws.querySelectorAll('.dw-x')]); avoid.splice(0, avoid.length, ...avoid.filter(q => q.k === 60), ...shown([...draws.querySelectorAll('button')]).map(r => ({ r, k: 1 })), ...x.map(r => ({ r, k: 8 })), ...own.map(r => ({ r, k: 40 }))); }
    const cost = (l: number, t: number) => avoid.reduce((s, { r: o, k }) => s + k * Math.max(0, Math.min(l + w, o.right) - Math.max(l, o.left)) * Math.max(0, Math.min(t + bh, o.bottom) - Math.max(t, o.top)), 0);
    const cx = (ar.l + ar.r) / 2;
    const tries: { l: number; t: number; side: boolean; up: boolean; left?: boolean; far?: boolean }[] = [];
    const shifts = [0, 1, 2, 3, 4, 6, 8, 10, 14, 18, -1, -2, -3, -4, -6];
    // (under what lies right under it too — the board's line under the numbers: it grows when digits are added, and
    // must not run in under the balloon then)
    const under = avoid.filter(a => a.k === 1 && a.r.top >= ar.b - 2 && a.r.top < ar.b + 40 && a.r.left < ar.r && a.r.right > ar.l).map(a => a.r.bottom);
    const below = Math.max(ar.b, ...under) + 16, above = ar.t - 16 - bh;
    // (a little lower too: a line or a sign just under what it speaks of)
    for (const dy of [0, 14, 28]) for (const d of shifts) tries.push({ l: cx - w / 2 + d * 40, t: below + dy, side: false, up: false });
    const rightL = ar.r + 18, cy = (ar.t + ar.b) / 2;
    for (const d of [0, 1, 2, 3, 4, -1, -2, -3, -4]) tries.push({ l: rightL, t: cy - bh / 2 + d * 40, side: true, up: false });
    // (it. 833) still under it, a little further down — after the right, before above it: Money & Time's step delay,
    // the coins beside it and the answer under them, the room under the drum empty a bit lower
    // (only where it covers nothing at all: elsewhere — Place value on a phone — the old places stay)
    for (const dy of [56, 90, 130]) for (const d of shifts) tries.push({ l: cx - w / 2 + d * 40, t: below + dy, side: false, up: false, far: true });
    for (const d of shifts) tries.push({ l: cx - w / 2 + d * 40, t: above, side: false, up: true });
    // (it. 828) last, to its left — no arrow then: only where everything else covers something (a phone held sideways,
    // Place value: the board on the right, the room on its left empty)
    const leftL = ar.l - 18 - w;
    for (const d of [0, 1, 2, -1, -2, 3, -3]) tries.push({ l: leftL, t: cy - bh / 2 + d * 40, side: false, up: false, left: true });
    let best: { l: number; t: number; side: boolean; up: boolean; c: number; left?: boolean } | null = null;
    for (const c0 of tries) {
      const l = Math.max(xMin, Math.min(xMax, c0.l)), t = Math.max(yMin, Math.min(yMax, c0.t));
      // (each kind only where it really is: to the right of it, under it, above it — clamping must not move it over)
      if (c0.side && l < ar.r + 6) continue;
      if (c0.left) {
        if (l + w > ar.l - 6) continue;
        const c = cost(l, t);
        if (!best || c < best.c) best = { l, t, side: false, up: false, c, left: true };
        if (c === 0) break;
        continue;
      }
      if (!c0.side && !c0.up && t < ar.b + 4) continue;
      if (c0.up && t + bh > ar.t - 4) continue;
      // (it. 420, Julian: its arrow must point at it — under or above, the arrow's place has to be over what it speaks of)
      if (!c0.side && (cx < l + 16 || cx > l + w - 16)) continue;
      if (c0.side && (cy < t + 12 || cy > t + bh - 12)) continue;
      const c = cost(l, t);
      if (c0.far && c > 0) continue;
      if (!best || c < best.c) best = { l, t, side: c0.side, up: c0.up, c };
      if (c === 0) break;
    }
    // (nowhere clean or not: under it, clamped, as before — better than nothing)
    best ??= { l: Math.max(xMin, Math.min(xMax, cx - w / 2)), t: Math.max(yMin, Math.min(yMax, below)), side: false, up: false, c: 0 };
    left = Math.round(best.l - pr.left);
    tp = best.t - pr.top;
    side = best.side;
    up = best.up;
    if (side) { px = 0; py = Math.round(Math.max(14, Math.min(bh - 14, cy - best.t))); }
    else { px = Math.round(Math.max(18, Math.min(w - 18, cx - best.l))); py = 0; }
    if (best.left) return { pos: { left, top: Math.round(tp), px: Math.round(w / 2), side: false, py: 0, up: false, dock, nop: true }, pr, bh };
    // (Julian, it. 289 → it. 420) on a phone too it stands by what it speaks of, its arrow pointing at it — under,
    // beside or above, wherever it covers least — no longer docked at the top or bottom of the screen
  }
  return { pos: { left, top: Math.round(tp), px, side, py, up, dock }, pr, bh, cost };
}
