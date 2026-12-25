// (it. 1080, Julian: "this is a gate into the app") Sign in pressed with the right words: the arrow draws back a little, then goes
// forwards, faster and faster, behind the words (they turn a little see-through while it passes), and a little further it melts into the
// key and sends out a radar's "ping": round waves, the same in all directions; the key's walls light up where a wave strikes them and send
// a weak echo back (not the far one). The light gathers in the key's edge, leaves it and closes into the
// ring of "Signing you in…" (`ring`). Wrong words: the arrow, drawn back, just springs home
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
// (a page in the background stops its animations: never waited for longer than they last)
const over = (a: Animation, ms: number) => Promise.race([a.finished.then(() => {}, () => {}), wait(ms + 60)]);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

// (Julian: "let it be seen that it went back")
const BACK = 12;
// the pings: when each leaves (ms), how strong it is, how long the light it drags behind it (px)
const PINGS = [{ at: 0, a: 1, tail: 30 }, { at: 170, a: 0.62, tail: 22 }, { at: 340, a: 0.38, tail: 16 }];
// (a ping crosses the key in CROSS. The first one lights up the far wall and the signing in begins at once: no echo from there, the pings
// behind it fade in REST)
const CROSS = 880, REST = 180, ECHO = 0.34;

// (Julian: "it morphs into that ring"; 300 ms, then 100 slower. site.css .site-gate-in keeps the same time)
const MORPH = 400;

export interface Gate { home: () => Promise<void>; through: () => Promise<void>; ring: (working: HTMLElement | null) => Promise<void> }

/** The arrow draws back; then `through` or `home`. null: no such key on the page, or a device that asks for less motion */
export async function openGate(btn: HTMLElement | null): Promise<Gate | null> {
  const arrow = btn?.querySelector<SVGElement>('svg'), word = btn?.querySelector<HTMLElement>('[data-gate-word]');
  if (!btn || !arrow || !word || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  // (sent from a phone's keyboard: it closes, and the key comes back in sight)
  if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
  const b0 = btn.getBoundingClientRect(), vh = window.visualViewport?.height ?? window.innerHeight;
  if (b0.bottom > vh - 8 || b0.top < 60) { btn.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(420); }
  let lake: HTMLCanvasElement | null = null;
  const squeezed = `translateX(-${BACK}px) scaleX(0.92)`;
  await over(arrow.animate([{ transform: 'none' }, { transform: squeezed }], { duration: 300, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'forwards' }), 300);
  return {
    home: async () => {
      const a = arrow.animate([{ transform: squeezed }, { transform: 'translateX(4px)', offset: 0.5 }, { transform: 'translateX(-1.5px)', offset: 0.78 }, { transform: 'none' }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      await over(a, 380);
      arrow.getAnimations().forEach(x => x.cancel());
    },
    through: async () => {
      const br = btn.getBoundingClientRect(), ar = arrow.getBoundingClientRect(), wr = word.getBoundingClientRect();
      const from = ar.left + ar.width / 2 + BACK, stop = Math.min(wr.right + ar.width * 1.9, br.right - ar.width * 1.2), way = stop - from;
      await wait(70);
      // the run: a crescendo, not too much of it
      const RUN = 640;
      const run = arrow.animate([{ transform: squeezed }, { transform: `translateX(${way}px) scaleX(1.08)` }], { duration: RUN, easing: 'cubic-bezier(.45,.02,.8,.62)', fill: 'forwards' });
      // the words, while it is behind them (it is slow at first: it reaches them late and leaves them near the end)
      word.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0.72, offset: 0.45 }, { opacity: 0.72, offset: 0.8 }, { opacity: 1 }], { duration: RUN + 160, easing: 'linear' });
      await over(run, RUN);
      // it melts where it stops, still sliding a little
      arrow.animate([{ transform: `translateX(${way}px) scaleX(1.08)`, opacity: 1, filter: 'blur(0)' }, { transform: `translateX(${way + 5}px) scale(0.25)`, opacity: 0, filter: 'blur(3px)' }], { duration: 190, easing: 'ease-out', fill: 'forwards' });
      lake = await water(btn, stop - br.left, word);
    },
    // (the water stays on the key until the ring's first frame is drawn over it: nothing blinks between them)
    ring: async working => {
      const last = working ? intoRing(btn, working) : Promise.resolve();
      lake?.remove();
      await last;
    },
  };
}

// the pings: true circles round the place where the arrow struck, seen through the key's face. An echo is a circle too, round that place's
// mirror image behind the wall
function water(btn: HTMLElement, x: number, word: HTMLElement): Promise<HTMLCanvasElement | null> {
  const W = btn.clientWidth, H = btn.clientHeight, R = parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 12, dpr = Math.min(3, window.devicePixelRatio || 1);
  const c = document.createElement('canvas');
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  c.setAttribute('aria-hidden', 'true');
  c.className = 'site-gate-water';
  btn.append(c);
  const g = c.getContext('2d');
  if (!g) { c.remove(); return Promise.resolve(null); }
  g.scale(dpr, dpr);
  const y = H / 2, far = Math.max(x, W - x), speed = far / CROSS;
  const face = new Path2D();
  face.moveTo(R, 0); face.arcTo(W, 0, W, H, R); face.arcTo(W, H, 0, H, R); face.arcTo(0, H, 0, 0, R); face.arcTo(0, 0, W, 0, R); face.closePath();
  // one wave: a sharp bright front, its light trailing off behind it
  const wave = (cx: number, cy: number, r: number, tail: number, a: number) => {
    if (r < 1 || a < 0.01) return;
    const r0 = Math.max(0, r - tail), l = g.createRadialGradient(cx, cy, r0, cx, cy, r);
    l.addColorStop(0, 'rgba(150,240,235,0)'); l.addColorStop(1, `rgba(190,252,247,${0.3 * a})`);
    g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.moveTo(cx + r0, cy); g.arc(cx, cy, r0, 0, 2 * Math.PI); g.fillStyle = l; g.fill('evenodd');
    g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.lineWidth = 1.7; g.strokeStyle = `rgba(222,255,252,${0.9 * a})`; g.stroke();
  };
  // a wall lit where a wave strikes it
  const lit = (px: number, py: number, size: number, a: number) => {
    if (a < 0.01) return;
    const l = g.createRadialGradient(px, py, 0, px, py, size);
    l.addColorStop(0, `rgba(235,255,253,${a})`); l.addColorStop(1, 'rgba(160,240,235,0)');
    g.fillStyle = l; g.fillRect(px - size, py - size, 2 * size, 2 * size);
  };
  // (the words ride the first wave)
  const reach = Math.max(0, (x - word.offsetLeft - word.offsetWidth) / speed);
  word.animate([{ transform: 'none' }, { transform: 'translateX(-1.4px)', offset: 0.3 }, { transform: 'translateX(0.7px)', offset: 0.65 }, { transform: 'none' }], { duration: 420, delay: reach, easing: 'ease-in-out' });
  const total = CROSS + REST, t0 = performance.now();
  return new Promise(res => {
    let done = false;
    const end = () => { if (done) return; done = true; res(c); };
    window.setTimeout(end, total + 400);
    const draw = (now: number) => {
      if (done) return;
      const t = now - t0, out = 1 - smooth((t - total + REST) / REST);
      g.clearRect(0, 0, W, H);
      g.save(); g.clip(face);
      // the flash of the blow
      const f = clamp(t / 300);
      if (f < 1) lit(x, y, 8 + 26 * f, 0.85 * (1 - f));
      for (const { at, a, tail } of PINGS) {
        if (t <= at) continue;
        const r = 2 + (t - at) * speed, s = a * out, tired = 1 - 0.45 * clamp(r / far);
        wave(x, y, r, tail, s * tired);
        // top and bottom: struck first, their echo soon spent; two glints run along each, with the front
        if (r > y) {
          const hit = r - y, e = s * ECHO * 0.6 * (1 - clamp(hit / 70));
          wave(x, -y, r, tail * 0.5, e); wave(x, H + y, r, tail * 0.5, e);
          const d = Math.sqrt(r * r - y * y), glint = s * 0.7 * tired;
          for (const px of [x - d, x + d]) { lit(px, 0, 13, glint); lit(px, H, 13, glint); }
        }
        // the right wall, then the left one: the whole wall lights up; the right one, near, sends the wave back
        for (const [dist, wall] of [[W - x, W], [x, 0]]) {
          if (r <= dist) continue;
          const hit = r - dist, glow = s * 0.75 * (1 - clamp(hit / (190 * speed)));
          if (glow > 0) for (const py of [H * 0.2, H * 0.5, H * 0.8]) lit(wall, py, 20, glow * 0.6);
          if (wall) wave(2 * W - x, y, r, tail * 0.7, s * ECHO * (1 - clamp(hit / (W * 0.7))));
        }
      }
      g.restore();
      // the last of the light gathers in the key's edge: from there it becomes the ring
      frame(g, W / 2, H / 2, W - 2, H - 2, R - 1); g.lineWidth = 2; g.strokeStyle = `rgba(${PALE},${1 - out})`; g.stroke();
      if (t < total) requestAnimationFrame(draw); else end();
    };
    requestAnimationFrame(draw);
  });
}

const PALE = '214,255,251';
function frame(g: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, r: number): void {
  const l = cx - w / 2, t = cy - h / 2, k = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(l + k, t); g.arcTo(l + w, t, l + w, t + h, k); g.arcTo(l + w, t + h, l, t + h, k); g.arcTo(l, t + h, l, t, k); g.arcTo(l, t, l + w, t, k); g.closePath();
}

// the key's lit edge draws together, rises and is the ring that turns over "Signing you in…" (site.css .site-ring: its colours, its
// thickness, its pace), while the dark plate comes in under it. Then the real ring takes its place, turned as far as the drawn one
function intoRing(btn: HTMLElement, working: HTMLElement): Promise<void> {
  const ring = working.querySelector<HTMLElement>('.site-ring'), host = working.offsetParent;
  const show = () => { ring?.getAnimations().forEach(a => { a.currentTime = 0; }); working.dataset.ring = ''; };
  const c = document.createElement('canvas'), g = c.getContext('2d');
  if (!ring || !host || !g) { show(); return Promise.resolve(); }
  const o = host.getBoundingClientRect(), k = btn.getBoundingClientRect(), q = ring.getBoundingClientRect(), D = ring.offsetWidth;
  // (the ring's band goes from 0.834 of its radius — its mask, 59% of the way to its corner — to its edge)
  const band = D * 0.083, from = { x: k.left + k.width / 2, y: k.top + k.height / 2 }, to = { x: q.left + q.width / 2, y: q.top + q.height / 2 };
  const PAD = 24, left = Math.min(k.left, to.x - D / 2) - PAD, top = Math.min(k.top, to.y - D / 2) - PAD;
  const W = Math.max(k.right, to.x + D / 2) + PAD - left, H = Math.max(k.bottom, to.y + D / 2) + PAD - top, dpr = Math.min(3, window.devicePixelRatio || 1);
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = `position:absolute;max-width:none;z-index:11;pointer-events:none;left:${left - o.left - host.clientLeft}px;top:${top - o.top - host.clientTop}px;width:${W}px;height:${H}px`;
  host.append(c);
  g.scale(dpr, dpr);
  const R = parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 12, mix = (a: number, b: number, e: number) => a + (b - a) * e;
  const draw = (p: number) => {
    // (it draws together first, then rises)
    const e = smooth(p / 0.9), up = smooth((p - 0.1) / 0.9), tint = smooth((p - 0.25) / 0.75);
    const x = mix(from.x, to.x, up) - left, y = mix(from.y, to.y, up) - top, d = D - band;
    g.clearRect(0, 0, W, H);
    frame(g, x, y, mix(k.width - 2, d, e), mix(k.height - 2, d, e), mix(R - 1, d / 2, e));
    g.lineWidth = mix(2, band, e);
    g.shadowColor = `rgba(34,211,238,${0.6 * tint})`; g.shadowBlur = 8 * dpr;
    if (tint < 1) { g.strokeStyle = `rgba(${PALE},${1 - tint})`; g.stroke(); }
    if (tint > 0 && 'createConicGradient' in g) {
      const l = g.createConicGradient(-Math.PI / 2 - (1 - p) * MORPH / 1000 * 2 * Math.PI, x, y);
      ([[0, '34,211,238', 0], [1 / 3, '34,211,238', 1], [11 / 18, '167,139,250', 1], [8 / 9, '52,211,153', 1], [1, '52,211,153', 0]] as const).forEach(([at, rgb, a]) => l.addColorStop(at, `rgba(${rgb},${a * tint})`));
      g.strokeStyle = l; g.stroke();
    }
  };
  draw(0);
  const t0 = performance.now();
  return new Promise(res => {
    let done = false;
    const end = () => { if (done) return; done = true; show(); c.remove(); res(); };
    window.setTimeout(end, MORPH + 200);
    const step = (now: number) => {
      if (done) return;
      const p = clamp((now - t0) / MORPH);
      draw(p);
      if (p < 1) requestAnimationFrame(step); else end();
    };
    requestAnimationFrame(step);
  });
}
