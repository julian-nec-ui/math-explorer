"use client";

// (it. 1144, Julian) "Draw it": a line drawn by hand becomes the exact one. A phone: the board has the whole screen, the page stands still under
// it — upright the board between the question and the keys, sideways the board at the left, the words at the right. A tablet, a
// computer: the board where the exercise is, the words and the keys in the empty room beside it (or under it, when there is none beside)
import './draw.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { markSaid, saidMarker } from '../testing/demo/said';
import { savedVoiceOn, useVoiceOn, useVoiceOnly, useVoiceProg, voiceHush, voiceResume, voiceSay } from '../explorer/voice';
import { VoiceControls } from '../explorer/VoiceControls';
import { FitScale, SlideToggle } from '../explorer/ModeToggle';
import { DESK_QUERY, onMedia } from '../math/media';
import { remK } from '../math/remK';
import { CloseX } from '../ui/CloseX';
import { KeyIcon } from '../ui/KeyIcon';
import { drawCtl } from './ctl';
import { NumPad, Steppers } from './NumPad';
import { createPad, num, type Pad, type Ui } from './pad';
import type { MathOp } from '../math/types';
import type { Problem } from '../explorer/useProblem';
import type { Asked } from './asked';
import { drawSubject, type DrawSubject } from './subjects';

/** an equation never breaks at the end of a row */
const whole = (t: string) => t.replace(/ ([=≈+−·]) (?=\S)/g, '\u00a0$1\u00a0');
const onDesk = onMedia(DESK_QUERY);
type Place = { l: number; t: number; w: number; h: number; way: 'up' | 'side' | 'right' | 'under' };
const NONE: Ui = { head: [], say: { kind: '', b: '', s: '', key: 0 }, vals: [], chips: [], drawn: false, table: null };

type Props = {
  panelRef: RefObject<HTMLDivElement | null>; viewRef: RefObject<HTMLDivElement | null>;
  /** How to use speaks: the board is quiet */
  silent: boolean;
  onNew: () => void; onExplain: () => void; onClose: () => void;
};
export function DrawBoard({ op, problem, asked, ...rest }: Props & { op: MathOp; problem: Problem; asked: Asked | null }): ReactElement | null {
  const subject = drawSubject(op, problem, asked);
  return subject && <Board subject={subject} {...rest} />;
}

function Board({ panelRef, viewRef, subject, silent, onNew, onExplain, onClose }: Props & { subject: DrawSubject }): ReactElement | null {
  const desk = useSyncExternalStore(onDesk, () => window.matchMedia(DESK_QUERY).matches, () => true);
  const cv = useRef<HTMLCanvasElement>(null), pad = useRef<Pad | null>(null);
  const [at, setAt] = useState<Place | null>(null), [ui, setUi] = useState<Ui>(NONE), [any, setAny] = useState(false), [pick, setPick] = useState(subject.picks?.first ?? 0), [out, setOut] = useState(false);
  const [typing, setTyping] = useState<{ n: string; t: string } | null>(null);
  const live = useRef({ subject, silent, any });
  live.current = { subject, silent, any };
  const close = useCallback(() => { setOut(true); pad.current?.stop(); window.setTimeout(onClose, 200); }, [onClose]);

  // ——— where it stands ———
  useLayoutEffect(() => {
    const place = () => {
      const p = panelRef.current; if (!p) return;
      const pr = p.getBoundingClientRect(), x0 = pr.left + p.clientLeft, y0 = pr.top + p.clientTop, W = window.innerWidth, H = window.innerHeight;
      let to: Place;
      if (!desk) to = { l: -x0, t: -y0, w: W, h: H, way: W > H ? 'side' : 'up' };
      else {
        const k = remK() * 16, a = (viewRef.current?.querySelector('[data-draw-here]') ?? viewRef.current)?.getBoundingClientRect();
        if (!a) return;
        // (it. 1155) the board has its own frame, as Testing's: 3 px from the panel's sides and its bottom, what is in it 1 rem further in
        const gap = 0.1875 * k, left = Math.max(pr.left + gap, a.left - k), top = a.top - 0.5 * k, w = Math.min(pr.right, W) - gap - left, h = Math.max(22 * k, Math.min(pr.bottom, H) - gap - top);
        to = { l: left - x0, t: top - y0, w, h, way: w >= 48 * k && w > h * 0.95 ? 'right' : 'under' };
      }
      setAt(o => (o && o.way === to.way && Math.abs(o.l - to.l) + Math.abs(o.t - to.t) + Math.abs(o.w - to.w) + Math.abs(o.h - to.h) < 2 ? o : to));
    };
    place();
    const later = [120, 700].map(ms => window.setTimeout(place, ms));
    window.addEventListener('resize', place); window.addEventListener('scroll', place);
    return () => { window.removeEventListener('scroll', place); later.forEach(window.clearTimeout); window.removeEventListener('resize', place); };
  }, [desk, panelRef, viewRef]);
  // (a phone: the page under it stands still, and is found where it was; a computer: the exercise's own picture is away meanwhile)
  useEffect(() => {
    const root = document.documentElement, was = root.style.overflow;
    root.dataset.drawing = '1';
    if (!desk) root.style.overflow = 'hidden';
    return () => { delete root.dataset.drawing; root.style.overflow = was; };
  }, [desk]);

  // ——— the board ———
  const ready = !!at;
  useEffect(() => {
    if (!ready || !cv.current) return;
    const p = createPad(cv.current, u => setUi(o => ({ ...o, ...u })), { voiced: () => !live.current.silent && savedVoiceOn(), k: desk ? remK() : 1, onHit: n => setTyping({ n, t: '' }) });
    pad.current = p;
    return () => { p.end(); pad.current = null; };
  }, [ready, desk]);
  // (what is asked is another one: from the beginning. The hand's own line turns the page's numbers: that is no new question)
  const asked = any ? 'any' : `${subject.ask}/${pick}`;
  useEffect(() => {
    if (!ready) return;
    setTyping(null);
    pad.current?.use(live.current.subject.make(pad.current, any, window.matchMedia('(pointer: coarse)').matches, pick));
  }, [ready, desk, asked, any, pick]);
  useEffect(() => {
    drawCtl.now = { show: how => pad.current?.show(how) ?? Promise.resolve(), any: setAny, close };
    return () => { drawCtl.now = null; };
  }, [close]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [close]);

  // ——— the words, green as they are said ———
  const voiceOn = useVoiceOn(), only = useVoiceOnly() && voiceOn && !silent, pg = useVoiceProg(), { say } = ui;
  const first = `${say.b}${/[.!?:]$/.test(say.b) ? '' : '.'}`, plain = `${first} ${say.s}`.trim(), mark = saidMarker(plain, pg, say.key, voiceOn && !silent), n0 = first.split(/\s+/).length;
  const again = () => { pad.current?.hold(false); voiceHush(); voiceResume(); void voiceSay(plain, say.key); };

  const host = panelRef.current, n = subject.picks?.names.length ?? 1;
  if (!at || !host) return null;
  const q = typing && ui.vals.find(v => v.n === typing.n), touch = !desk;
  return createPortal(
    <section data-draw-board data-way={at.way} data-room={subject.room ? '' : undefined} aria-label="Draw it" className={`dw ${out ? 'is-out' : ''}`} style={{ left: at.l, top: at.t, width: at.w, height: at.h, '--sc': subject.color } as CSSProperties}>
      <canvas ref={cv} className="dw-cv" role="img" aria-label="The drawing board: draw here with a finger, a pen or the mouse" />
      <div className="dw-ask">
        <h2 aria-live="polite"><span className="dw-verb">{ui.verb ?? (any ? 'Yours' : 'Draw')}</span><span className={`dw-eq ${ui.head.reduce((n, p) => n + p.t.length, 0) > 17 ? 'is-long' : ''}`}>{ui.head.map((p, i) => <span key={`${i}${p.t}`} className={`${p.i ? 'dw-it' : ''} ${p.c ? 'dw-roll' : ''}`} style={p.c ? { color: p.c } : undefined}>{p.t}</span>)}</span></h2>
        <div className="dw-row">
          {subject.modes && <SlideToggle<'this' | 'any'> value={any ? 'any' : 'this'} options={['this', 'any']} labels={subject.modes.map(m => <FitScale key={m}>{m}</FitScale>)} onChange={v => setAny(v === 'any')} ariaLabel="Draw the one asked, or any you like" className="dw-modes" labelClass="text-[11px] tracking-wider" />}
          {subject.picks && <div className="dw-pick" role="group" aria-label="What to draw">
            <button type="button" aria-label="The one before" onClick={() => setPick(i => (i + n - 1) % n)}>‹</button><b key={pick} aria-live="polite">{subject.picks.names[pick]}</b><button type="button" aria-label="The next one" onClick={() => setPick(i => (i + 1) % n)}>›</button>
          </div>}
          <VoiceControls words on={voiceOn} onPicked={again} className="ml-auto" />
        </div>
      </div>
      {/* (it. 1155, Julian) set into the corner of the board's own frame, as in every window */}
      <CloseX corner radius="var(--r)" onClick={close} label="Close the drawing board" className="dw-x" />
      <div className="dw-rest">
        {/* (it. 1198, Julian) Stop, as the window's ✕ but square: the voice and the drawing wait; Play, green: they go on from there */}
        {!silent && <button type="button" data-draw-hold className={`mx-close dw-hold ${ui.held ? 'is-held' : ''} ${ui.going || ui.held ? '' : 'is-idle'}`} disabled={!ui.going && !ui.held} aria-label={ui.held ? 'Play: go on' : 'Stop'} title={ui.held ? 'Play' : 'Stop'} onClick={() => pad.current?.hold(!ui.held)}>
          <svg viewBox="0 0 12 12" aria-hidden="true">{ui.held ? <path d="M3.4 2.1v7.8L10 6z" /> : <rect x="2.4" y="2.4" width="7.2" height="7.2" rx="0.9" />}</svg>
        </button>}
        <div className={`dw-say ${say.kind}`} role="status" aria-live="polite" key={say.key}>
          <b>{markSaid(whole(say.b), whole(say.b), mark)}</b>
          {!only && <span>{markSaid(whole(say.s), whole(say.s), w => mark(w < 0 ? w : w + n0))}</span>}
        </div>
        {ui.table && <table className="dw-tab"><tbody><tr><th>x</th>{ui.table.x.map((x, i) => <td key={i}>{num(x)}</td>)}</tr><tr><th>f(x)</th>{ui.table.y.map((y, i) => <td key={i}>{i < ui.table!.upTo ? <b>{y}</b> : ''}</td>)}</tr></tbody></table>}
        <Steppers vals={ui.vals} typing={typing} onType={n => setTyping(n ? { n, t: '' } : null)} onSet={(n, v) => { setTyping(null); pad.current?.kindSet(n, v); }} />
        <div className="dw-keys">
          <button type="button" data-draw-show className="mxk mxk-sm" onClick={() => void pad.current?.show()}><KeyIcon n="eye" />Show me</button>
          <button type="button" className="mxk mxk-dk" onClick={() => pad.current?.start()}><KeyIcon n="again" />Clear</button>
          {any && subject.explains ? <button type="button" className="mxk mxk-ex" disabled={!ui.drawn} onClick={onExplain}><KeyIcon n="explain" />Explain it</button>
            : subject.fresh && !any ? <button type="button" className="mxk mxk-nw" onClick={onNew}><KeyIcon n="dice" />New Numbers</button> : null}
        </div>
        <div className="dw-foot">{ui.chips.length ? <><span>Or<em> did you mean</em></span>{ui.chips.map(c => <button key={c.t} type="button" className="mxq is-row" style={{ '--c': '#ffa552' } as CSSProperties} onClick={c.pick}>{c.t}</button>)}</> : <small>{subject.note}</small>}</div>
        {q && typing && <NumPad key={q.n} q={q} t={typing.t} setT={t => setTyping({ n: q.n, t })} onOk={v => { setTyping(null); pad.current?.kindSet(q.n, v); }} onClose={() => setTyping(null)} />}
      </div>
      {touch && <span className="dw-floor" aria-hidden="true" />}
    </section>, host);
}
