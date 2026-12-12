// (it. 610, Julian) The start site's tabs: going to another tab, the chosen tab's coloured outline moves like a snake
// along the tabs' (hidden) line — the track that runs along the bottom of the 1st, 3rd… tab and the top of the 2nd, 4th…
// — from the tab we leave to the new one: its head runs ahead over the new tab in the new tab's colour, its tail leaves
// the old tab (in the old colour) a little later, until only the new tab's outline is left. Meanwhile the words cross-
// fade: the old tab's from its colour to the metallic white (from about a quarter of the way: half-way they are half
// coloured, white at the end), the new tab's from the white to its colour. Both directions, any distance (passing over
// the tabs between). The real outline (data-u) is hidden meanwhile (nav[data-snaking], site.css)
// (it. 672, Julian: about 30% faster) 630 ms (was 900)
export const SNAKE_MS = 630;

type Pt = [number, number];
const R = 7;
const rounded = (p: Pt[], r: number): string => {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = p[i - 1], [x, y] = p[i], [nx, ny] = p[i + 1];
    const lin = Math.hypot(x - px, y - py) || 0.001, lout = Math.hypot(nx - x, ny - y) || 0.001;
    const k = Math.min(r, lin / 2, lout / 2);
    d += ` L${x - ((x - px) / lin) * k} ${y - ((y - py) / lin) * k} Q${x} ${y} ${x + ((nx - x) / lout) * k} ${y + ((ny - y) / lout) * k}`;
  }
  return `${d} L${p[p.length - 1][0]} ${p[p.length - 1][1]}`;
};
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

let running: (() => void) | null = null;

// (it. 616, Julian) `wrap`: round the end — 1: from the last tab on to the first (a swipe to the next past Contact us):
// the old outline goes on to the right and runs off the line's end, while the new one comes in from the line's start
// and grows into the first tab; −1: the other way round (before Home, back to the last tab)
// (it. 669, Julian) also the app's operation tabs: `sel` — its tabs; `chosenAttr` — how the new tab shows it is chosen
export function runTabSnake(nav: HTMLElement, from: number, to: number, colors: string[], wrap = 0, sel = 'a[data-tab]', chosenAttr: [string, string] = ['aria-current', 'page'], ms = SNAKE_MS): void {
  running?.();
  const svg = nav.querySelector('svg');
  const tabEls = Array.from(nav.querySelectorAll<HTMLElement>(sel));
  if (!svg || tabEls.length < 2 || from < 0 || to < 0 || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // the track, measured as useSnake does
  const box = nav.getBoundingClientRect();
  const tabs = tabEls.map(b => b.getBoundingClientRect());
  const half = 0.75;
  const top = Math.min(...tabs.map(t => t.top)) - box.top + half, bottom = Math.max(...tabs.map(t => t.bottom)) - box.top - half;
  const gap = tabs[1].left - tabs[0].right;
  const xs = [tabs[0].left - box.left - gap / 2];
  for (let i = 0; i < tabs.length - 1; i++) xs.push((tabs[i].right + tabs[i + 1].left) / 2 - box.left);
  xs.push(tabs[tabs.length - 1].right - box.left + gap / 2);
  // (a phone: 4 columns in a grid, the same track)
  const edge = (i: number) => (i % 2 === 0 ? bottom : top), other = (i: number) => (i % 2 === 0 ? top : bottom);
  const pts: Pt[] = [[xs[0], other(0)]];
  tabs.forEach((_, i) => { pts.push([xs[i], edge(i)], [xs[i + 1], edge(i)]); });
  pts.push([xs[tabs.length], other(tabs.length - 1)]);
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (c: string) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', rounded(pts, R));
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', c); p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    p.style.filter = 'drop-shadow(0 0 4px rgba(255,255,255,0.25))';
    p.style.opacity = '0';
    svg.append(p);
    return p;
  };
  const pOld = mk(colors[from]), pNew = mk(colors[to]);
  // where each tab's outline starts and ends along the track (its turns onto the neighbours included)
  const L = pOld.getTotalLength(), N = 600;
  const samp: Pt[] = [];
  for (let i = 0; i <= N; i++) { const q = pOld.getPointAtLength((L * i) / N); samp.push([q.x, q.y]); }
  const sAt = (x: number, y: number) => { let best = 0, bd = Infinity; samp.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = i; } }); return (L * best) / N; };
  const last = tabs.length - 1;
  const span = (k: number): [number, number] => [k > 0 ? sAt(xs[k] - R, other(k)) : 0, k < last ? sAt(xs[k + 1] + R, other(k)) : L];
  const [o0, o1] = span(from), [n0, n1] = span(to);
  const right = to > from;
  // the colours meet where the new tab's own side starts (past the old tab's turn)
  const B = right ? Math.max(o1, sAt(xs[to], other(to))) : Math.min(o0, sAt(xs[to + 1], other(to)));
  const show = (p: SVGPathElement, s0: number, s1: number) => {
    const len = Math.max(0, s1 - s0);
    p.style.strokeDasharray = `${len} ${L * 2}`;
    p.style.strokeDashoffset = `${-s0}`;
    p.style.opacity = len > 0.5 ? '1' : '0';
  };
  // (for looking at it slowly in the browser's console: window.__mxSlow = 10)
  const MS = ms * ((window as unknown as { __mxSlow?: number }).__mxSlow ?? 1);
  nav.dataset.snaking = '';
  // the words: two layers each (data-metal / data-color, SiteTabs), cross-faded
  const layers = (el: HTMLElement, sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
  const anims: Animation[] = [];
  const fade = (el: HTMLElement, sel: string, frames: Keyframe[]) => layers(el, sel).forEach(x => anims.push(x.animate(frames, { duration: MS, fill: 'forwards' })));
  fade(tabEls[from], '[data-color]', [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }]);
  fade(tabEls[from], '[data-metal]', [{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }]);
  fade(tabEls[to], '[data-color]', [{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 1 }]);
  fade(tabEls[to], '[data-metal]', [{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }]);
  let raf = 0, done = false;
  const t0 = performance.now();
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    pOld.remove(); pNew.remove();
    running = null;
    // the words' layers keep their end until the page has really changed (the new tab chosen), then CSS takes over
    const chosen = () => tabEls[to].getAttribute(chosenAttr[0]) === chosenAttr[1];
    // (the real outline too: shown again only once it is on the new tab)
    const release = (n: number) => { if (chosen() || n > 180) { anims.forEach(a => a.cancel()); delete nav.dataset.snaking; } else requestAnimationFrame(() => release(n + 1)); };
    release(0);
  };
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / MS);
    // the head leads, the tail follows a little later
    const kh = ease(Math.min(1, t / 0.8)), kt = ease(Math.max(0, (t - 0.2) / 0.8));
    if (wrap) {
      // the old one runs off its end of the line (head first, the tail after it); the new one grows in from the other
      // end (its far side first), a little later
      const ko = ease(Math.min(1, t / 0.7)), kn = ease(Math.max(0, (t - 0.25) / 0.75));
      const len = o1 - o0, nl = n1 - n0;
      if (wrap > 0) {
        show(pOld, Math.min(L, o0 + (L - o0) * ko), Math.min(L, o1 + (L - o1 + len) * ko));
        show(pNew, 0, n0 + nl * kn);
      } else {
        show(pOld, Math.max(0, o0 - (o0 + len) * ko), Math.max(0, o1 - o1 * ko));
        show(pNew, n1 - nl * kn, L);
      }
    } else {
      const head = right ? o1 + (n1 - o1) * kh : o0 + (n0 - o0) * kh;
      const tail = right ? o0 + (n0 - o0) * kt : o1 + (n1 - o1) * kt;
      const s0 = Math.min(head, tail), s1 = Math.max(head, tail);
      if (right) { show(pOld, s0, Math.min(s1, B)); show(pNew, Math.max(s0, B), s1); } else { show(pNew, s0, Math.min(s1, B)); show(pOld, Math.max(s0, B), s1); }
    }
    if (t < 1) raf = requestAnimationFrame(step); else finish();
  };
  raf = requestAnimationFrame(step);
  running = finish;
}
