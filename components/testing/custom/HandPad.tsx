"use client";

// (it. 1241, Julian: "let us write the number, then turn it into print") the workshop's paper: 7 + 5, or only one number, written with a finger, a pen or the mouse. When the hand
// rests it is read (../../write/: the same reader as « Write it »), the ink goes and the print comes into the boxes above. A sign that is not clear is asked about
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { KeyWords } from '../../ui/KeyIcon';
import { boxOf, lenOf, type Line } from '../../write/reader';
import { readSum, type Said, type Sign, type Stroke } from '../../write/sums';
import { readDiv } from '../../write/divRead';
import { remember, teach } from '../../write/ownSigns';
import { MOST_DIGITS } from './customModel';

/** (it. 1254) the small dots on the paper. In a division two of them may be the sign's own, over and under its line (`of`) */
const points = (ink: Stroke[]): { ink: Stroke[]; dots: { id: number; p: Line; x: number; of: boolean }[] } => {
  const b = ink.map(s => boxOf([s.p])), S = Math.max(...b.map(k => k.h), 20), small = ink.map((s, i) => s.p.length < 3 || (Math.max(b[i].w, b[i].h) < 0.16 * S && lenOf(s.p) < 0.6 * S));
  const bars = b.filter((k, i) => !small[i] && k.w > 2.2 * k.h && k.w > 0.2 * S);
  return { ink: ink.filter((_, i) => !small[i]), dots: ink.flatMap((s, i) => (small[i] ? [{ id: s.id, p: s.p, x: b[i].cx, of: bars.some(k => b[i].cx > k.x - 0.06 * S && b[i].cx < k.r + 0.06 * S && Math.abs(b[i].cy - k.cy) < 0.6 * S) }] : [])) };
};
/** the point goes between its digits: after those that stand to the left of it */
const pointed = (by: readonly { s: string; b: { cx: number; x: number; r: number } }[], dots: readonly { x: number; of: boolean }[]): string => {
  const l = [...by].sort((u, v) => u.b.cx - v.b.cx), n = l.map(t => t.s).join(''), gap = (l[l.length - 1].b.r - l[0].b.x) / l.length, dot = dots.find(p => !p.of && p.x > l[0].b.x - 0.9 * gap && p.x < l[l.length - 1].b.cx);
  if (!dot) return String(Number(n)); const k = l.filter(t => t.b.cx < dot.x).length; return String(Number(`${n.slice(0, k) || '0'}.${n.slice(k)}`));
};
export function HandPad({ on, sign, most = MOST_DIGITS, eg, start, dec, onNumbers }: { /** (it. 1254) decimals: a dot is their point */ dec?: number; /** it is the one in sight */ on: boolean; /** the workshop's operation */ sign: '+' | '−' | '×' | '÷'; /** the most digits of a number */ most?: number; /** 7 + 5, as it is written here */ eg: string; /** its first words, if others */ start?: string; onNumbers: (a: string, b: string | null) => void }): ReactElement {
  const START = start ?? `Write ${eg} here, or just one number.`, cv = useRef<HTMLCanvasElement>(null), ink = useRef<Stroke[]>([]), pen = useRef<(Stroke & { by: number }) | null>(null), fixed = useRef<Said>({}), uid = useRef(1), timer = useRef(0);
  const [say, setSay] = useState(START), [ask, setAsk] = useState<Sign | null>(null), [any, setAny] = useState(false), give = useRef(onNumbers);
  useEffect(() => { give.current = onNumbers; });
  const draw = useCallback(() => {
    const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return; const d = Math.min(window.devicePixelRatio || 1, 3), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(4, Math.min(7, h / 24)); const asked = new Set(ask?.ids);
    for (const s of pen.current ? [...ink.current, pen.current] : ink.current) { g.strokeStyle = asked.has(s.id) ? '#ffc24d' : '#fff'; g.beginPath(); s.p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (s.p.length === 1) g.lineTo(s.p[0][0] + 0.1, s.p[0][1]); g.stroke(); }
  }, [ask]);
  const wipe = useCallback((words = START) => { window.clearTimeout(timer.current); ink.current = []; fixed.current = {}; pen.current = null; setAsk(null); setAny(false); setSay(words); }, [START]);
  // (the ink goes softly, the print is there)
  const into = useCallback((a: string, b: string | null) => {
    give.current(a, b); const c = cv.current, out = c?.animate?.([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px) scale(.96)' }], { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320, easing: 'ease-in' });
    const end = () => wipe('Got it. The next one?'); if (out) out.finished.then(end, end); else end();
  }, [wipe]);
  const read = useCallback((late: boolean) => {
    if (!ink.current.length) return; const { ink: lines, dots } = dec ? points(ink.current) : { ink: ink.current, dots: [] }; if (!lines.length) return; const r = sign === '÷' ? readDiv([...lines, ...dots.filter(p => p.of)], fixed.current) : readSum(lines, fixed.current, sign === '×'), /* (0.5: a 0 in front is a 0, its point comes after it) */ front = new Set(r.toks.flatMap(t => (t.by.length > 1 && t.by[0].s === '0' && pointed(t.by, dots).startsWith('0.') ? [t.by[0]] : []))), unclear = r.items.filter(t => !t.sure && !front.has(t));
    if (unclear.length > 2 || r.state === 'odd') { setSay('I can’t read this. Write it again, a little bigger.'); return; }
    if (unclear.length) { setAsk(unclear[0]); setSay('Which one is it?'); return; }
    if (r.toks.some(t => t.o !== undefined && t.o !== '=' && t.o !== sign)) { setSay(`Only ${sign} here. Write it again.`); return; }
    const n = r.toks.flatMap(t => (t.n !== undefined ? [dec ? pointed(t.by, dots) : String(Number(t.n))] : [])); if (n.some(x => x.replace('.', '').length > most || (!!dec && (x.split('.')[1]?.length ?? 0) > dec))) { setSay(`Numbers with up to ${most} digits, please.`); return; }
    if (n.length > 2) { setSay('Just two numbers, please.'); return; }
    if (n.length === 2 && r.state !== 'op') { into(n[0], n[1]); return; }
    // (one number: there may be more to come, a longer moment)
    if (n.length === 1 && r.toks.length === 1) { if (late) into(n[0], null); else timer.current = window.setTimeout(() => read(true), 900); return; }
    setSay('And one more number.');
  }, [into, sign, most, dec]);
  useEffect(() => { remember(); return () => window.clearTimeout(timer.current); }, []);
  useEffect(() => { draw(); }, [draw, any, on, say]);
  useEffect(() => { const c = cv.current; if (!c) return; const ro = new ResizeObserver(draw); ro.observe(c); return () => ro.disconnect(); }, [draw]);
  const at = (e: React.PointerEvent): number[] => { const r = cv.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: React.PointerEvent) => { if (pen.current || (e.pointerType === 'mouse' && e.button) || ask) return; e.preventDefault(); window.clearTimeout(timer.current); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* (the guide's hand is not a real pointer) */ } pen.current = { id: uid.current++, by: e.pointerId, p: [at(e)] }; setAny(true); draw(); };
  const move = (e: React.PointerEvent) => { const p = pen.current; if (!p || p.by !== e.pointerId) return; const r = cv.current!.getBoundingClientRect(), l = e.nativeEvent.getCoalescedEvents?.() ?? []; for (const q of l.length ? l : [e.nativeEvent]) { const z = p.p[p.p.length - 1], x = q.clientX - r.left, y = q.clientY - r.top; if (Math.hypot(x - z[0], y - z[1]) > 1.6) p.p.push([x, y]); } draw(); };
  const up = (e: React.PointerEvent) => { const p = pen.current; if (!p || p.by !== e.pointerId) return; pen.current = null; if (p.p.length > 2 || sign === '÷' || !!dec) ink.current.push({ id: p.id, p: p.p as Line }); setAny(ink.current.length > 0); draw(); timer.current = window.setTimeout(() => read(false), 700); };
  const pick = (s: string) => { if (!ask) return; fixed.current[ask.ids.join('.')] = s; teach(s, ask.strokes); setAsk(null); setSay(START); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => read(true), 60); };
  return (
    <div className="cs-pad">
      <canvas ref={cv} aria-label={`The paper: write ${eg} here with a finger, a pen or the mouse`} role="img" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div className="cs-pad-foot">{/* (the words of an empty paper go away at the first stroke: the writing never crosses them) */}<span role="status" className={any && say === START ? 'is-gone' : undefined}>{say}</span>{ask && ask.near.slice(0, 3).map(s => <button key={s} type="button" className="mxq is-row" onClick={() => pick(s)}>{s}</button>)}<button type="button" className="mxk mxk-mini mxk-dk" disabled={!any} onClick={() => wipe()}><KeyWords n="again" t="Clear" /></button></div>
    </div>
  );
}
