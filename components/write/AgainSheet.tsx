"use client";

// (it. 1172) Write it, another sign: a clean page as big as the window, the child writes the sign once more, big, then OK
import { useCallback, useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import { CloseX } from '../ui/CloseX';
import { cloud, line, type Line } from './reader';
import { Horn, Rubber } from './icons';

export type SheetCtl = { write: () => Promise<void>; ok: () => void };
export function AgainSheet({ ctl, talking, onSay, onOk, onClose }: { ctl: RefObject<SheetCtl | null>; talking: boolean; onSay: () => void; onOk: (ink: Line[]) => void; onClose: () => void }): ReactElement {
  const cv = useRef<HTMLCanvasElement>(null), ink = useRef<Line[]>([]), pen = useRef<{ by: number; p: Line } | null>(null), [any, setAny] = useState(false);
  // (kept from the page's middle, in parts of its shorter side: turned, the sign stays whole)
  const draw = useCallback(() => {
    const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return;
    const d = Math.min(window.devicePixelRatio || 1, 3), w = c.clientWidth, h = c.clientHeight, m = Math.min(w, h);
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = Math.max(9, m / 34);
    for (const p of [...ink.current, ...(pen.current ? [pen.current.p] : [])]) { g.beginPath(); p.forEach((q, i) => { const x = q[0] * m + w / 2, y = q[1] * m + h / 2; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
  }, []);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const at = (e: PointerEvent): number[] => { const r = c.getBoundingClientRect(), m = Math.min(r.width, r.height); return [(e.clientX - r.left - r.width / 2) / m, (e.clientY - r.top - r.height / 2) / m]; };
    const down = (e: PointerEvent) => { if (pen.current || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ } pen.current = { by: e.pointerId, p: [at(e)] }; draw(); };
    const move = (e: PointerEvent) => { const n = pen.current; if (n?.by !== e.pointerId) return; const l = e.getCoalescedEvents?.() ?? []; for (const q of l.length ? l : [e]) { const p = at(q), z = n.p[n.p.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 0.005) n.p.push(p); } draw(); };
    const up = (e: PointerEvent) => { const n = pen.current; if (n?.by !== e.pointerId) return; if (e.type === 'pointerup' && n.p.length > 1) { ink.current.push(n.p); setAny(true); } pen.current = null; draw(); };
    const still = (e: Event) => e.preventDefault();
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('touchstart', still, { passive: false }); c.addEventListener('touchmove', still, { passive: false });
    const ro = new ResizeObserver(draw); ro.observe(c);
    return () => { ro.disconnect(); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); c.removeEventListener('touchstart', still); c.removeEventListener('touchmove', still); };
  }, [draw]);
  const give = () => onOk(ink.current.map(p => p.map(q => [q[0] * 300, q[1] * 300]))), okRef = useRef(give);
  okRef.current = give;
  useEffect(() => {
    let here = true;
    ctl.current = {
      ok: () => okRef.current(),
      write: async () => { const p = cloud([line('M0 28 L27 0 L25 102')], 34).map(q => [(q[0] - 14) / 190, (q[1] - 72) / 190]); ink.current = []; const n = { by: -1, p: [p[0]] }; pen.current = n; for (const q of p.slice(1)) { if (!here) return; n.p.push(q); draw(); await new Promise(r => setTimeout(r, 22)); } ink.current.push(n.p); pen.current = null; setAny(true); draw(); },
    };
    return () => { here = false; ctl.current = null; };
  }, [ctl, draw]);
  return (
    <div className="wr-again" role="dialog" aria-label="Write the sign again">
      <canvas ref={cv} className="wr-sheet" role="img" aria-label="A clean page: write the sign here, big" />
      <Horn talking={talking} onClick={onSay} />
      <CloseX corner radius="0.8125rem" onClick={onClose} label="Close the page" />
      <button type="button" className="wr-metal wr-wipe" aria-label="Clear" disabled={!any} onClick={() => { ink.current = []; setAny(false); draw(); }}><Rubber /></button>
      <button type="button" className="wr-metal wr-ok" disabled={!any} onClick={give}><b>OK</b></button>
    </div>
  );
}
