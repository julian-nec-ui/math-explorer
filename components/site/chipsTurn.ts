"use client";

// (refactor step E7, moved from GradeChips.tsx as it was) Learn · Explain · Explore: the open window turns into the next one, or closes — two 3D halves (⚠ Repere R14, R1 first)
import type { RefObject, Dispatch, SetStateAction } from 'react';
import { onPhone, quick } from './guideHand';
import { revealStart, SLOW, SOFT, eased, AWAY, dress } from './chipsParts';

export type ChipsTurn = {
  panelRef: RefObject<HTMLDivElement | null>;
  open: number | null;
  go: boolean;
  face: number;
  setFace: Dispatch<SetStateAction<number>>;
  hurry: RefObject<(() => void) | null>;
  busy: RefObject<boolean>;
  next: RefObject<number | "close" | null>;
  hideRef: RefObject<() => void>;
  swapRef: RefObject<(i: number) => void>;
};

export function chipsTurn({ panelRef, open, go, face, setFace, hurry, busy, next, hideRef, swapRef }: ChipsTurn) {
  const p = panelRef.current;
  if (open === null || !go || !p) return;
  // (it. 842, Julian: on a phone, as the two halves met, the background showed for a moment along the cut) the halves'
  // own size is the panel's exact one (not rounded: they ended up to half a pixel off it), and each half reaches OV px
  // past the cut, under the other: where they meet, a moving edge is softened against the page's background — now
  // against the other half
  const r = p.getBoundingClientRect(), W = r.width, H = r.height, OV = 0;
  if (!W || !H) return;
  const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
  // each part: the window it is seen through (x, y, w, h, or a diagonal cut) and where it comes from (% of the panel)
  // (`diag`: Explore's two triangles, cut along the diagonal top-left → bottom-right)
  type Part = { x: number; y: number; w: number; h: number; diag?: 'up' | 'down'; from: [number, number] };
  const parts: Part[] = open === 0
    ? [{ x: 0, y: 0, w: hw + OV, h: H, from: [-27.5, 0] }, { x: hw - OV, y: 0, w: W - hw + OV, h: H, from: [27.5, 0] }]
    : open === 1
      // (it. 876, Julian: Explain the other way — from the middle out: each half starts over the middle line (its top half
      // a quarter of the panel lower, its bottom half as much higher) and opens out to its place; everywhere)
      // (it. 953, Julian) like Learn's, up and down: the top half from above, tipped, coming down; the bottom half from
      // below, tipped the other way, coming up; they meet in the middle
      ? [{ x: 0, y: 0, w: W, h: hh + OV, from: [0, -12] }, { x: 0, y: hh - OV, w: W, h: H - hh + OV, from: [0, 12] }]
      // (it. 877, Julian: the true diagonal of it. 876 flashed on his phone at the panel's foot (the big circle showing) —
      // a phone keeps Explore's two straight halves coming at 45° (it. 787, 842), a tablet / desktop the cut along the
      // diagonal (it. 786))
      : onPhone()
        ? [{ x: hw - OV, y: 0, w: W - hw + OV, h: H, from: [12, -12] }, { x: 0, y: 0, w: hw + OV, h: H, from: [-12, 12] }]
        : [{ x: 0, y: 0, w: W, h: H, diag: 'up', from: [12, -12] }, { x: 0, y: 0, w: W, h: H, diag: 'down', from: [-12, 12] }];
  // (it. 786, Julian: Explore flickered on a phone held upright — the background too) its triangles were cut with a
  // clip-path, which a phone draws again for every frame of the move; now each is a window turned along the diagonal
  // (angle a, as long as it, L) that clips by its own edges — the copy inside turned back — so the move only shifts it
  const scrW = document.documentElement.clientWidth;
  const upright = onPhone() && window.innerHeight > window.innerWidth;
  const a = Math.atan2(H, W), L = Math.ceil(Math.hypot(W, H)) + 2, deg = (a * 180) / Math.PI;
  const ms = quick(onPhone() ? 1000 : 1100), dur0 = Math.round(ms * 1.3);
  // (it. 1119) another window on show: it is this same one, with its words (`face`)
  const swap = face !== open;
  // (it. 785, Julian: on a phone held upright the page jerked up and down as the panel came) the halves start outside the
  // panel — off the screen's side on a phone: placed in the page they made it wider than the screen for a moment, and
  // the phone re-fitted the page (it jumped). They are in a screen-sized frame now that clips them, fixed: nothing of the
  // page's size changes
  // (it. 846, Julian: keep the halves — but on his phone the background flashed as they met) the frame was fixed to the
  // screen: after the page glides down, the phone's address bar slides away and moves the page — the panel with it, the
  // halves not — so they no longer lay on the panel when it took their place. Now the frame is in the page itself (the
  // whole page's size, clipping, in .site-bg), so the halves move with the page and the panel, whatever moves it; and
  // nothing of the page's size changes (it is clipped)
  const host = (p.closest('.site-bg') as HTMLElement | null) ?? document.body;
  const hr = host.getBoundingClientRect();
  const frame = document.createElement('div');
  frame.setAttribute('aria-hidden', 'true');
  // (it. 969, Julian: the foot of the screen flashed, now and then, on a Samsung) the frame was as tall as the WHOLE page, a
  // huge layer a phone draws in tiles — the lowest tiles late, the background showing there. Now it is only a little
  // taller than the panel (the halves' reach), cut at the page's top and foot
  const padY = Math.ceil(Math.max(W, H) * 0.4), pageTop = r.top - hr.top;
  const ft = Math.max(0, pageTop - padY), fb = Math.min(hr.height, pageTop + H + padY);
  Object.assign(frame.style, { position: 'absolute', left: '0', right: '0', top: `${ft}px`, height: `${fb - ft}px`, // (it. 855: sideways nothing is cut — Learn's and Explore's halves crossed that cut as they came in from off the
    // screen, and only those flashed; .site-bg's own overflow-x-clip still keeps the page from widening. Up and down
    // they are cut at the page's foot, so the page never grows longer for a moment)
    overflowX: 'visible', overflowY: 'clip', pointerEvents: 'none', zIndex: '40' });
  const stage = document.createElement('div');
  // (it. 953 fix 2) a phone: NO perspective at all — Safari sorts 3D layers in depth across the page (a tilted half's far
  // side, behind z = 0, went behind the background's own layers: the flicker and the background showing through)
  Object.assign(stage.style, { position: 'absolute', left: `${r.left - hr.left}px`, top: `${pageTop - ft}px`, width: `${W}px`, height: `${H}px`, ...(onPhone() ? {} : { perspective: `${Math.round(Math.max(W, H) * 1.6)}px` }) });
  frame.appendChild(stage);
  const anims: Animation[] = [];
  for (const pt of parts) {
    const win = document.createElement('div');
    // (it. 783: each part on a layer of its own from the start to the end — none is drawn anew as it moves or stops)
    Object.assign(win.style, { position: 'absolute', left: `${pt.x}px`, top: `${pt.y}px`, width: `${pt.diag ? L : pt.w}px`, height: `${pt.diag ? L : pt.h}px`, overflow: 'hidden', willChange: 'translate, opacity', backfaceVisibility: 'hidden' });
    const copy = p.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    copy.removeAttribute('role');
    dress(copy, open);
    Object.assign(copy.style, { position: 'absolute', left: `${-pt.x}px`, top: `${-pt.y}px`, width: `${W}px`, height: `${H}px`, margin: '0', opacity: '1', animation: 'none', visibility: 'visible' });
    if (pt.diag) {
      // the window: turned by a about the panel's top-left corner, lying above the diagonal ('up') or below it ('down');
      // the copy: the window's turn undone, so it sits exactly on the panel (1 px of overlap along the cut)
      const lift = pt.diag === 'up' ? -L : 0;
      win.style.transformOrigin = '0 0';
      win.style.transform = `rotate(${deg.toFixed(4)}deg) translateY(${lift}px)`;
      copy.style.left = '0';
      copy.style.top = '0';
      copy.style.transformOrigin = '0 0';
      copy.style.transform = `translateY(${-lift}px) rotate(${(-deg).toFixed(4)}deg)`;
    }
    win.appendChild(copy);
    // (it. 953, Julian — mock-home-biscuit.html) each part a biscuit's slab: it holds the window and a thick edge standing
    // out toward you along the cut; the slab turns on the cut (its hinge) and moves — the window itself only fades in
    const slab = document.createElement('div');
    // (it. 953 fix, Julian: the flicker and the background were back on phones) a phone: the slab flat (no preserve-3d — no
    // sorting in depth each frame), its edge a flat strip that shrinks as it lies down; a computer: the real 3D edge.
    // Every layer its own from the start to the end, never drawn anew (as in it. 783)
    const flat3d = onPhone();
    Object.assign(slab.style, { position: 'absolute', left: '0', top: '0', width: `${W}px`, height: `${H}px`, transformStyle: flat3d ? 'flat' : 'preserve-3d', willChange: 'transform', backfaceVisibility: 'hidden', pointerEvents: 'none' });
    // the cut: a line from (x0, y0) at angle ang, len long; its middle is the hinge
    const cut = pt.diag ? { x0: 0, y0: 0, ang: deg, len: Math.hypot(W, H) }
      : open === 1 ? { x0: 0, y0: hh, ang: 0, len: W }
      : { x0: hw, y0: 0, ang: 90, len: H };
    const ux = Math.cos((cut.ang * Math.PI) / 180), uy = Math.sin((cut.ang * Math.PI) / 180);
    const hx = cut.x0 + (ux * cut.len) / 2, hy = cut.y0 + (uy * cut.len) / 2;
    slab.style.transformOrigin = `${hx.toFixed(1)}px ${hy.toFixed(1)}px`;
    // the part's middle, from the hinge: its far side tips away from you (the turn's sign from u × c)
    const cx = (pt.diag ? (pt.diag === 'up' ? W * 0.66 : W * 0.33) : pt.x + pt.w / 2) - hx, cy = (pt.diag ? (pt.diag === 'up' ? H * 0.33 : H * 0.66) : pt.y + pt.h / 2) - hy;
    // (it. 953, Julian: more 3D — 74° on a computer; a phone stays at 62°, the setting he saw without flicker)
    const tilt = -Math.sign(ux * cy - uy * cx || 1) * (onPhone() ? 62 : 74);
    const edge = document.createElement('div');
    const T = Math.round(Math.max(10, Math.min(18, Math.min(W, H) * 0.035)) * (onPhone() ? 1 : 1.2));
    // (a phone: the strip lies in the page, on the far side of the cut from its part, and only its height changes)
    const side = Math.sign(-uy * cx + ux * cy) || 1;
    Object.assign(edge.style, { position: 'absolute', left: `${cut.x0}px`, top: `${cut.y0}px`, width: `${cut.len.toFixed(1)}px`, height: `${T}px`, transformOrigin: '0 0',
      transform: flat3d ? `rotate(${cut.ang.toFixed(4)}deg)${side > 0 ? ' translateY(-100%)' : ''}` : `rotate(${cut.ang.toFixed(4)}deg) rotateX(90deg)`,
      background: 'linear-gradient(180deg, #4a8aa0, #22414e)', border: '1px solid #67a8bd', boxSizing: 'border-box', willChange: 'transform, opacity', backfaceVisibility: 'hidden' });
    Object.assign(pt, { side, flat3d, T });
    slab.appendChild(win);
    slab.appendChild(edge);
    stage.appendChild(slab);
    (pt as Part & { slab?: HTMLElement; edge?: HTMLElement; tilt?: number; u?: [number, number] }).slab = slab;
    Object.assign(pt, { edge, tilt, u: [ux, uy] });
    // (the distance as a share of the whole panel, whatever the part's size)
    // (it. 842, Julian: on a phone Explore's halves didn't come at 45°) its two straight halves: as far across as down —
    // the same share of the panel's longer side for both, so the path is a true 45° diagonal whatever the panel's shape
    const d45 = open === 2 && !pt.diag ? (Math.abs(pt.from[0]) / 100) * Math.max(W, H) : 0;
    const fx = `${(d45 ? Math.sign(pt.from[0]) * d45 : (pt.from[0] / 100) * W).toFixed(1)}px`, fy = `${(d45 ? Math.sign(pt.from[1]) * d45 : (pt.from[1] / 100) * H).toFixed(1)}px`;
    // (it. 875, Julian: the old animation back — fully there from 45% of the way, as before it. 871)
    // (it. 953, Julian) one smooth move each, no stop: the slide over the whole time (the second part on an arc: its
    // sideways share eases out sooner); the tilt ends at 80% — flat before they touch, no glitch; the thick edge fades
    // as the part lies flat. All sampled on a plain timeline (linear), so the curves are exactly these
    const q = pt as Part & { slab: HTMLElement; edge: HTMLElement; tilt: number; u: [number, number]; side: number; flat3d: boolean };
    const second = parts.indexOf(pt) === 1;
    const ease = (x: number) => 1 - Math.pow(1 - x, 3), easeArc = (x: number) => 1 - Math.pow(1 - x, 4.5), io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const fxN = parseFloat(fx), fyN = parseFloat(fy);
    // (the arc: across the slide, the share of the move that is NOT the main direction eases out sooner)
    const mainX = Math.abs(fxN) >= Math.abs(fyN);
    const frames: Keyframe[] = [], edgeFrames: Keyframe[] = [], K = 30, dur = dur0 + SLOW / 2;
    const rot = q.edge.style.transform.split(' ')[0];
    for (let k = 0; k <= K; k++) {
      const at = k / K, x = k === K ? 1 : Math.min(1, eased(at * dur) / dur0), m = io(x), arc = second || (open === 2 && upright) ? easeArc(x) : m; // (it. 979, Julian) Explore upright: both on arcs, turning toward each other like a carousel
      let tl = q.tilt * (1 - ease(Math.min(1, x / 0.8)));
      const dx = fxN * (1 - (mainX ? m : arc)), dy = fyN * (1 - (mainX ? arc : m));
      // (it. 975–976, Julian: the flash shows only on a phone held UPRIGHT, only for Learn and Explore — halves from the
      // sides —, never for Explain nor sideways) upright, the panel is nearly as wide as the screen and the halves started
      // past the screen's side. Pinning them at the edge (975) made them stop and Explore's wobble; now the path and the
      // timing are untouched — a half only stays tilted a little longer (squeezed toward its cut) while it still has
      // ground to cover, just enough that its outer edge never leaves the screen. Sideways / tablet / desktop: as before
      if (upright && !pt.diag && open !== 1) {
        const left = pt.x < hw, room = left ? r.left - 2 : scrW - 2 - r.left - W, side = left ? hw : W - hw;
        const need = Math.abs(dx) - room;
        if (need > 0) tl = Math.sign(q.tilt) * Math.max(Math.abs(tl), (Math.acos(Math.max(-1, 1 - need / side)) * 180) / Math.PI);
      }
      // (it. 953 fix) flat from 80% on: a plain 2D move, and nothing at all at the end — the same picture as the real
      // panel when they swap, no resampling flash
      // (a phone: the tilt drawn in 2D only — the half squeezed toward its cut by cos(tilt), across the cut — a plain 2D
      // matrix, nothing in depth: what a phone showed without flicker before the 3D)
      const cutA = (Math.atan2(q.u[1], q.u[0]) * 180) / Math.PI;
      const tilt2d = `rotate(${cutA.toFixed(3)}deg) scaleY(${Math.cos((tl * Math.PI) / 180).toFixed(4)}) rotate(${(-cutA).toFixed(3)}deg)`;
      frames.push({ offset: at, transform: k === K ? 'none' : x >= 0.8 ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` : q.flat3d ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) ${tilt2d}` : `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate3d(${q.u[0].toFixed(4)}, ${q.u[1].toFixed(4)}, 0, ${tl.toFixed(2)}deg)` });
      if (q.flat3d) edgeFrames.push({ offset: at, transform: `${rot} scaleY(${Math.abs(Math.sin((tl * Math.PI) / 180)).toFixed(3)})${q.side > 0 ? ' translateY(-100%)' : ''}`, opacity: x >= 0.8 ? 0 : 1 });
      else edgeFrames.push({ offset: at, opacity: x < 0.5 ? 1 : Math.max(0, 1 - (x - 0.5) / 0.3) });
    }
    anims.push(q.slab.animate(frames, { duration: dur, easing: 'linear', fill: 'backwards' }));
    // (no fade on the window: a see-through layer inside the moving one made a phone redraw it every frame — they come
    // from off their place, tilted, as in the mock)
    anims.push(q.edge.animate(edgeFrames, { duration: dur, easing: 'linear', fill: 'both' }));
  }
  host.appendChild(frame);
  // (it. 979, Julian: on a phone the halves popped up at their start) the whole group fades in over 300 ms, once, on its
  // own layer — not each half (a see-through half made a phone redraw it every frame)
  // (it. 1121) everywhere now, over SOFT ms
  frame.style.willChange = 'opacity';
  const seen = frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SOFT, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' });
  // (it. 852, kept: the real panel a layer of its own from the start — will-change, never taken away — see-through
  // while the halves come)
  p.style.willChange = 'opacity';
  // (it. 1120, Julian: "the one behind stays too long: the 3D of those coming is lost") the window on show goes first, softly but at once
  // (AWAY ms, only see-through: nothing is drawn again), and the halves come in as they always did, against the page; unseen, it takes
  // the new words, drawn by the time the halves meet
  const hold = p.animate(swap ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0 }], { duration: swap ? AWAY : dur0, easing: 'ease-out', fill: 'both' });
  const turn = () => { p.querySelector('[data-gp-scroll]')?.scrollTo(0, 0); setFace(open); };
  if (swap) void hold.finished.then(turn, () => {});
  hurry.current = () => { for (const a of [...anims, seen]) a.updatePlaybackRate(2.2); };
  const settle = () => {
    busy.current = false;
    hurry.current = null;
    const n = next.current;
    next.current = null;
    if (n === 'close') hideRef.current(); else if (n !== null && n !== open) swapRef.current(n); else return false;
    return true;
  };
  let done = false;
  let gone = 0;
  const remove = () => { window.clearTimeout(gone); frame.remove(); };
  const end = (now = false) => {
    if (now) { stop(); remove(); hold.cancel(); }
    if (done) return;
    done = true;
    if (now) return;
    // (when they meet: 25 ms, the real panel made whole under them, then the halves go — 75 ms, it. 858–862; it. 1120: 260 — a phone may
    // draw its last piece that late, and it has to be under them. The same picture: nothing is seen)
    gone = window.setTimeout(() => {
      hold.cancel();
      gone = window.setTimeout(() => { stop(); remove(); if (!settle()) revealStart(p); }, 260);
    }, 25);
  };
  for (const a of anims) a.effect?.updateTiming({ fill: 'both' });
  // (it. 784) the panel's size changes meanwhile (a phone turned, the browser's bars): the halves no longer fit it — they go
  // at once and the panel shows as it is now
  const ro = new ResizeObserver(() => { const q = p.getBoundingClientRect(); if (Math.abs(q.width - W) > 1 || Math.abs(q.height - H) > 1) { anims.forEach(a => a.cancel()); if (done) return; end(true); if (swap) turn(); settle(); } });
  ro.observe(p);
  // (it. 788: the page settling meanwhile — now nothing to follow: the halves are in the page, with the panel)
  const stop = () => { ro.disconnect(); };
  void Promise.all(anims.map(a => a.finished)).then(() => end(), () => end(true));
  return () => end(true);
}
