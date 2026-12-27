"use client";

// (refactor step E2, moved from VolSpin.tsx as it was) A solid turned by hand: a finger or the mouse turns it, two fingers bring it nearer, the arrow keys
import { useEffect, useRef, useState, type RefObject } from 'react';
import { type Turn, type BFrame, screenTurn } from './volSpace';

export type UseSolidTurnIn = {
  turn: Turn;
  onTurn: ((t: Turn) => void) | undefined;
  frame: BFrame | null | undefined;
  ref: RefObject<SVGSVGElement | null>;
  still: boolean;
};

export function useSolidTurn({ turn, onTurn, frame, ref, still }: UseSolidTurnIn) {
  // (it. 1050, Julian: "while it is being built, the shape cannot be moved, turned, twisted") a frame of How it is built on: the
  // finger and the mouse leave it alone (the page still scrolls)
  const live = useRef({ turn, onTurn, busy: !!frame });
  live.current = { turn, onTurn, busy: !!frame };
  const [, setTick] = useState(0);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const P = new Map<number, [number, number]>();
    let last: [number, number, number] | null = null, twist: number | null = null, spread: number | null = null, vx = 0, vy = 0, raf = 0;
    const glide = () => { if (P.size || live.current.busy || (Math.abs(vx) < 1e-4 && Math.abs(vy) < 1e-4)) return; live.current.onTurn?.(screenTurn(live.current.turn, vx, vy)); vx *= 0.94; vy *= 0.94; raf = requestAnimationFrame(glide); };
    const down = (e: PointerEvent) => { if (live.current.busy) return; el.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY, performance.now()]; vx = vy = 0; cancelAnimationFrame(raf); };
    const move = (e: PointerEvent) => {
      if (!P.has(e.pointerId) || !last) return;
      P.set(e.pointerId, [e.clientX, e.clientY]);
      const c = live.current.turn;
      // (two fingers: twisting turns it about the axis that points at you; spreading / pinching zooms it, 1 to 1.15 —
      // it. 953, Julian: a little, never out of its frame)
      if (P.size === 2) {
        const [a, b] = [...P.values()], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (twist !== null) live.current.onTurn?.(screenTurn(c, 0, 0, ang - twist));
        const sp = spread; if (sp) setZoom(z => Math.max(1, Math.min(1.15, z * (d / sp))));
        twist = ang; spread = d; return;
      }
      const dx = e.clientX - last[0], dy = e.clientY - last[1], dt = Math.max(1, performance.now() - last[2]);
      last = [e.clientX, e.clientY, performance.now()];
      if (e.shiftKey) live.current.onTurn?.(screenTurn(c, 0, 0, dx * 0.01));
      else { live.current.onTurn?.(screenTurn(c, dy * 0.01, dx * 0.01)); vy = ((dx * 0.01) / dt) * 16; vx = ((dy * 0.01) / dt) * 16; }
    };
    const up = (e: PointerEvent) => { P.delete(e.pointerId); twist = null; spread = null; if (P.size === 1) { const [q] = [...P.values()]; last = [q[0], q[1], performance.now()]; } if (!P.size) raf = requestAnimationFrame(glide); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    setTick(1);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [still]); // eslint-disable-line react-hooks/exhaustive-deps
  return { zoom };
}
