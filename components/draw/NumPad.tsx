// (it. 1144) A number of a figure: − and +, or tapped and typed on our own keypad (never the phone's keyboard: it would cover the drawing)
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { KeyIcon } from '../ui/KeyIcon';
import { num, type Val } from './pad';

export function Steppers({ vals, typing, onSet, onType }: { vals: Val[]; typing: { n: string; t: string } | null; onSet: (n: string, v: number) => void; onType: (n: string | null) => void }): ReactElement {
  return (
    <div className={`dw-vals ${vals.length > 2 ? 'is-three' : vals.some(v => v.n.length > 1) ? 'is-three is-two' : ''}`} role="group" aria-label="The numbers">
      {vals.map(q => {
        const on = typing?.n === q.n, off = q.v === null, by = q.by ?? 1;
        if (q.still !== undefined) return <span key={q.n} className={`dw-val is-still ${q.still === '?' ? 'is-off' : ''}`} style={{ '--v': q.c } as React.CSSProperties}><i>{q.n}</i><span><b key={q.still}>{q.still}</b></span></span>;
        return (
          <span key={q.n} className={`dw-val ${on ? 'is-on' : ''} ${off ? 'is-off' : ''} ${q.off ? 'is-waiting' : ''}`} style={{ '--v': q.c } as React.CSSProperties}>
            <i>{q.n}</i>
            <span>
              <button type="button" aria-label={`${q.n}: one less`} disabled={off || q.v! <= q.lo} onClick={() => onSet(q.n, Math.max(q.lo, q.v! - by))}>−</button>
              <button type="button" className={`dw-num ${q.v !== null && num(q.v).length > 2 ? 'is-long' : ''}`} aria-label={`${q.n} is ${q.v ?? 'not known yet'}. Type another`} disabled={off} onClick={() => onType(on ? null : q.n)}><b key={on ? 'typing' : q.v}>{on ? typing.t || <span className="dw-caret" /> : q.v === null ? '?' : num(q.v)}</b></button>
              <button type="button" aria-label={`${q.n}: one more`} disabled={off || q.v! >= q.hi} onClick={() => onSet(q.n, Math.min(q.hi, q.v! + by))}>+</button>
            </span>
          </span>
        );
      })}
    </div>
  );
}

const WHOLE = ['7', '8', '9', '⌫', '4', '5', '6', '0', '1', '2', '3', 'ok'], SIGNED = ['7', '8', '9', '0', '⌫', '4', '5', '6', '−', '.', '1', '2', '3', 'ok'];
export function NumPad({ q, t, setT, onOk, onClose }: { q: Val; t: string; setT: (t: string) => void; onOk: (v: number) => void; onClose: () => void }): ReactElement {
  const [bad, setBad] = useState(0), ref = useRef<HTMLDivElement>(null), by = q.fine ?? q.by ?? 1, wide = q.lo < 0 || by < 1;
  const hit = (k: string) => {
    if (k === '⌫') { setT(t.slice(0, -1)); return; }
    if (k === '−') { if (q.lo < 0) setT(t.startsWith('−') ? t.slice(1) : `−${t}`); return; }
    if (k === '.') { if (by < 1 && !t.includes('.')) setT(`${t || '0'}.`); return; }
    if (k !== 'ok') { setT((/^−?0$/.test(t) ? t.slice(0, -1) : t) + (t.replace(/\D/g, '').length < 3 ? k : '')); return; }
    const v = Math.round(Math.round(Number(t.replace('−', '-')) / by) * by * 100) / 100;
    if (/\d/.test(t) && v >= q.lo && v <= q.hi) onOk(v); else setBad(b => b + 1);
  };
  const live = useRef({ hit, onClose });
  useEffect(() => { live.current = { hit, onClose }; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const k = e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? '⌫' : e.key === '-' ? '−' : e.key; if (k === 'Escape') { e.stopPropagation(); live.current.onClose(); return; } if (SIGNED.includes(k)) { e.preventDefault(); e.stopPropagation(); live.current.hit(k); } };
    const out = (e: PointerEvent) => { const el = e.target as Element; if (!ref.current?.contains(el) && !el.closest('.dw-vals')) live.current.onClose(); };
    window.addEventListener('keydown', key, true); window.addEventListener('pointerdown', out);
    return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', out); };
  }, []);
  return (
    <div ref={ref} className={`dw-pad ${wide ? 'is-wide' : ''}`} role="group" aria-label={`Type ${q.n}`}>
      <p key={bad} className={bad ? 'is-bad' : ''}><span><i style={{ color: q.c }}>{q.n}</i> = <b aria-live="polite">{t}</b><span className="dw-caret" /></span><small>from {num(q.lo)} to {num(q.hi)}</small></p>
      {(wide ? SIGNED : WHOLE).map(k => <button key={k} type="button" disabled={(k === '.' && by >= 1) || (k === '−' && q.lo >= 0)} className={`mxk ${k === 'ok' ? 'mxk-ck' : 'mxk-dk'}`} aria-label={k === 'ok' ? 'Done' : k === '⌫' ? 'Take the last digit away' : k} onClick={() => hit(k)}>{k === 'ok' ? <KeyIcon n="check" /> : k}</button>)}
    </div>
  );
}
