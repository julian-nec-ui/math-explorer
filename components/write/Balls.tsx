"use client";

// (it. 1172) Write it, up to ten: the balls of the two numbers come together (or some of them leave), and each one lights as it is counted
import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';

export type Count = { a: number; b: number; plus: boolean; /** together, or gone */ moved: boolean; /** how many are counted */ n: number };
export function Balls({ a, b, plus, moved, n }: Count): ReactElement {
  const box = useRef<HTMLSpanElement>(null), [w, setW] = useState<[number, number] | null>(null), total = plus ? a + b : a, keep = plus ? total : a - b;
  useLayoutEffect(() => { const el = box.current; if (!el) return; const on = () => setW([el.clientWidth, el.clientHeight]); on(); const ro = new ResizeObserver(on); ro.observe(el); return () => ro.disconnect(); }, []);
  const [ww, hh] = w ?? [0, 0], d = Math.min(hh * 0.72, (ww - 24) / (total + 1.6)), step = d * 1.14;
  return <span ref={box} className="wr-balls" aria-hidden="true">{w && Array.from({ length: total }, (_, i) => {
    const two = i >= a, apart = plus && a > 0 && b > 0 && !moved ? (two ? 0.8 : -0.8) * d : 0, gone = !plus && moved && i >= keep;
    return <i key={i} className={`${gone ? 'is-gone' : ''} ${n === i + 1 ? 'is-now' : ''}`} style={{ width: d, height: d, left: ww / 2 - ((total - 1) * step) / 2 + i * step + apart, background: n > i ? '#46e08a' : plus && two ? '#ffa552' : '#45d0ff' }} />;
  })}</span>;
}
