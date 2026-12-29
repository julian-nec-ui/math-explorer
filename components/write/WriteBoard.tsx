"use client";

// (it. 1172, Julian) "Write it", grade 1's Addition and Subtraction: the child writes 1 + 1 = with a finger, on a row or in a column, presses the star, and the
// answer is said and written; the child may write it too, and the star checks it. No words in the window: a child of six listens (say.ts). No AI (reader.ts, sums.ts). A sign that is not clear is circled and asked about aloud, its cards big and coloured; a crooked one is
// pulled towards its neat form under the child's eyes. A phone, a tablet: the whole screen; a computer: where the exercise is (as Draw it, R28)
import './write.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { DESK_QUERY, onMedia } from '../math/media';
import { remK } from '../math/remK';
import { VoiceControls } from '../explorer/VoiceControls';
import { CloseX } from '../ui/CloseX';
import { KeyIcon } from '../ui/KeyIcon';
import { AgainSheet, type SheetCtl } from './AgainSheet';
import { Balls, type Count } from './Balls';
import { writeCtl } from './ctl';
import { demo } from './demo';
import { Horn, Rubber, Star, Undo } from './icons';
import { glyph } from './neat';
import { createWritePad, type Chip, type Pad, type Told, type Ui } from './pad';
import { AGAIN, HELLO, missing, OTHER, PRESS, SHOWS, question, READY, spoken, story, useTeller, WHICH, type Cue } from './say';
import type { Line } from './reader';

// (« ? » is spoken of once, the first time the window opens)
let greeted = false;
type Place = { l: number; t: number; w: number; h: number; way: 'up' | 'side' | 'tab' | 'desk' };
const NONE: Ui = { chips: [], state: 'empty', eq: false, column: false, any: false, star: 'wait', ans: null, swapped: false, quiz: null };
const TONES = [['#5b95e6', '#2a63b8', '#183f7d'], ['#f2ab45', '#d57f18', '#9c540b'], ['#df6a9f', '#b43a74', '#7a214e']];
const onDesk = onMedia(DESK_QUERY), FINGER = '(pointer: coarse)', onFinger = onMedia(FINGER);

type Props = { panelRef: RefObject<HTMLDivElement | null>; viewRef: RefObject<HTMLDivElement | null>; /** the subject's colour */ color: string; /** Subtraction's */ minus: boolean; /** How to use speaks: the board is quiet */ silent: boolean; onExplain: (op: '+' | '−', a: string, b: string) => void; onClose: () => void };
export function WriteBoard({ panelRef, viewRef, color, minus, silent, onExplain, onClose }: Props): ReactElement | null {
  const desk = useSyncExternalStore(onDesk, () => window.matchMedia(DESK_QUERY).matches, () => true), finger = useSyncExternalStore(onFinger, () => window.matchMedia(FINGER).matches, () => false);
  const cv = useRef<HTMLCanvasElement>(null), pad = useRef<Pad | null>(null), root = useRef<HTMLElement>(null);
  const [at, setAt] = useState<Place | null>(null), [ui, setUi] = useState<Ui>(NONE), [lit, setLit] = useState<number | null>(null), [sheet, setSheet] = useState(false), [pick, setPick] = useState<Chip | null>(null), [out, setOut] = useState(false);
  const [show, setShow] = useState<{ part: number; hand: [number, number] | null; down: boolean } | null>(null), [balls, setBalls] = useState<Count | null>(null), playing = useRef(0), swallow = useRef(false), sheetCtl = useRef<SheetCtl | null>(null);
  const teller = useTeller(silent), { talking, tell, stop } = teller, live = useRef({ silent, teller, ui, minus });
  live.current = { silent, teller, ui, minus };
  const close = useCallback(() => { setOut(true); stop(); window.setTimeout(onClose, 200); }, [onClose, stop]);

  // ——— where it stands ———
  const whole = !desk || finger;
  useLayoutEffect(() => {
    const place = () => {
      const p = panelRef.current; if (!p) return;
      const pr = p.getBoundingClientRect(), x0 = pr.left + p.clientLeft, y0 = pr.top + p.clientTop, W = window.innerWidth, H = window.innerHeight; let to: Place;
      if (whole) to = { l: -x0, t: -y0, w: W, h: H, way: desk ? 'tab' : W > H ? 'side' : 'up' };
      else {
        const k = remK() * 16, a = viewRef.current?.getBoundingClientRect(); if (!a) return;
        // (it. 1176, Julian: "it covers the keys above: unacceptable") always under the page's rows of keys, whole
        const rows = p.querySelector('[data-rows]')?.getBoundingClientRect().bottom ?? 0;
        const gap = 0.1875 * k, left = Math.max(pr.left + gap, a.left - k), top = Math.max(a.top - 0.5 * k, rows + 0.625 * k);
        to = { l: left - x0, t: top - y0, w: Math.min(pr.right, W) - gap - left, h: Math.max(22 * k, Math.min(pr.bottom, H) - gap - top), way: 'desk' };
      }
      setAt(o => (o && o.way === to.way && Math.abs(o.l - to.l) + Math.abs(o.t - to.t) + Math.abs(o.w - to.w) + Math.abs(o.h - to.h) < 2 ? o : to));
    };
    place();
    const later = [120, 700].map(ms => window.setTimeout(place, ms));
    window.addEventListener('resize', place); window.addEventListener('scroll', place);
    return () => { later.forEach(window.clearTimeout); window.removeEventListener('resize', place); window.removeEventListener('scroll', place); };
  }, [desk, whole, panelRef, viewRef]);
  // (the page under it stands still, and is found where it was)
  useEffect(() => { if (!whole) return; const r = document.documentElement, was = r.style.overflow; r.style.overflow = 'hidden'; return () => { r.style.overflow = was; }; }, [whole]);

  // ——— the paper ———
  const ready = !!at;
  const ask = useCallback((near: string[]) => {
    const { t, at: words } = question(near); setLit(null);
    // (its cards light up as they are named, then the pencil: none of them)
    const long = `${t} ${PRESS}`.split(' ').length;
    void live.current.teller.tell(`${t} ${PRESS} ${OTHER}`, [...words.map((w, i): Cue => [w, () => setLit(i)]), [long - 7, () => setLit(null)], [long + 3, () => setLit(near.length)]]).then(ok => { if (ok) setLit(null); });
  }, []);
  // a sum is said, and shown at its words. In the demonstration, and while How to use speaks, only shown
  const turn = useRef(0);
  const told = useRef<Told | null>(null);
  const say = useCallback(async (o: Told) => {
    told.current = { ...o, seen: { better: 0, other: 0 } };
    const me = ++turn.current, on = () => me === turn.current, wait = (ms: number) => new Promise(r => setTimeout(r, ms)), { small } = o; setBalls(null);
    const still = async () => { for (let i = 0; i < 80 && on() && !pad.current?.settled(); i++) await wait(90); };
    const put = (f: (c: Count) => Count) => setBalls(c => c && f(c));
    if (playing.current || live.current.silent) {
      pad.current?.neaten('other'); await still(); if (!on()) return; pad.current?.neaten('better'); await still(); await wait(300); if (!on()) return; if (o.given !== null) pad.current?.judge(o.right ? 'ok' : 'no'); pad.current?.reveal(); return;
    }
    if (!o.seen.better) pad.current?.neaten('better'); // (almost right already: without a word)
    const lines = story(o, { neaten: w => pad.current?.neaten(w), glow: n => pad.current?.glow(n), judge: ok => pad.current?.judge(ok ? 'ok' : 'no'), reveal: () => pad.current?.reveal(), balls: () => { if (small) setBalls({ ...small, moved: false, n: 0 }); }, move: () => put(c => ({ ...c, moved: true })), count: n => put(c => ({ ...c, n })) });
    for (const l of lines) { if (!(await live.current.teller.tell(l.t, l.cues)) || !on()) return; await still(); if (!on()) return; await wait(l === lines[lines.length - 1] ? 0 : 260); if (!on()) return; }
    pad.current?.glow(null);
  }, []);
  useEffect(() => {
    if (!ready || !cv.current) return;
    const quiet = () => { turn.current++; setLit(null); setBalls(null); if (!playing.current) live.current.teller.stop(); };
    const p = createWritePad(cv.current, { k: remK(), minus: () => live.current.minus, ui: setUi, ask: near => { if (!playing.current && !live.current.silent) ask(near); }, told: o => void say(o), quiet, missing: () => { p.hint(); void live.current.teller.tell(missing(live.current.ui, live.current.minus)); }, redo: () => setSheet(true) });
    pad.current = p;
    const voices = (open: boolean) => { const b = root.current?.querySelector<HTMLButtonElement>('.wr-voice button'); if (b && (b.getAttribute('aria-expanded') === 'true') !== open) b.click(); };
    writeCtl.now = {
      begin: p.begin, end: () => { setSheet(false); setPick(null); voices(false); p.back(); }, write: p.write, star: p.star, undo: p.undo, clear: p.clear, light: setLit, done: p.ended,
      sheet: setSheet, ink: async () => { await sheetCtl.current?.write(); }, ok: () => sheetCtl.current?.ok(), signs: open => setPick(open ? live.current.ui.chips[0] ?? null : null), voices, close,
    };
    return () => { writeCtl.now = null; p.end(); pad.current = null; };
  }, [ready, ask, say, close]);
  // (the first time: that « ? » shows it all)
  const [asks, setAsks] = useState(false);
  useEffect(() => { if (live.current.silent) return; const n = HELLO.split(' ').length; void live.current.teller.tell(greeted ? HELLO : `${HELLO} ${SHOWS}`, greeted ? [] : [[n + 2, () => setAsks(true)]]).then(() => setAsks(false)); greeted = true; }, []);
  // ——— the child waits: what comes next is said, the missing = dotted on the paper ———
  const heard = useRef<Record<string, number>>({}), wrote = ui.chips.map(c => c.s).join(''), idle = !show && !silent && !sheet && !pick && !ui.quiz && ui.star !== 'next' && ui.state !== 'empty';
  useEffect(() => {
    if (!idle) return;
    const t = ui.star === 'tell' ? READY.tell : ui.star === 'check' ? READY.check : missing(ui, minus), equals = ui.state === 'ok' && !ui.eq;
    // (each is said twice at most in a window, so it never nags; the = as often as it is missing)
    if (!equals && (heard.current[t] ?? 0) > 1) return;
    const id = window.setTimeout(() => { heard.current[t] = (heard.current[t] ?? 0) + 1; if (equals) pad.current?.hint(); void live.current.teller.tell(t); }, equals ? 1300 : ui.state === 'ok' ? 1500 : 3500);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- what was written decides
  }, [idle, wrote, ui.star, ui.eq, ui.state, minus]);
  const leaveSheet = (ink?: Line[]) => { setSheet(false); if (ink) pad.current?.again(ink); else if (ui.quiz) ask(ui.quiz); };
  useEffect(() => { if (sheet && !playing.current) void live.current.teller.tell(AGAIN); }, [sheet]);
  useEffect(() => { if (pick && !playing.current) void live.current.teller.tell(WHICH); }, [pick]);

  // ——— « ? »: the demonstration, the child's page put aside ———
  const endShow = useCallback(() => { if (!playing.current) return; playing.current = 0; setShow(null); setLit(null); stop(); writeCtl.now?.end(); }, [stop]);
  const play = async (part = 0) => {
    endShow(); const c = writeCtl.now, el = root.current, all = demo(minus); if (!c || !el || !all[part]) return;
    const me = Date.now(), on = () => playing.current === me; playing.current = me; stop(); setLit(null); c.begin();
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
    for (let n = part; n < all.length; n++) {
    setShow({ part: n, hand: null, down: false }); if (n > part) { c.end(); c.begin(); setLit(null); }
    await all[n].first?.(c);
    for (const s of all[n].steps) {
      if (!on()) return;
      const here = new Map(s.at.map(a => { let go = () => {}; const at = new Promise<void>(r => { go = r; }); return [a, { at, go }] as const; }));
      const said = tell(s.say, s.at.map(a => [a.word, () => here.get(a)!.go()]));
      for (const a of s.at) {
        await here.get(a)!.at; if (!on()) return;
        const box = el.getBoundingClientRect(), r = el.querySelector(a.el)?.getBoundingClientRect(); if (!r) continue;
        setShow({ part: n, hand: [r.left - box.left + r.width * (a.fx ?? 0.5), r.top - box.top + r.height * (a.fy ?? 0.55)], down: false });
        await wait(620); if (!on()) return;
        if (a.light !== undefined) setLit(a.light);
        if (a.tap) { setShow(o => o && { ...o, down: true }); await wait(230); if (!on()) return; setShow(o => o && { ...o, down: false }); }
        a.does?.(c);
      }
      // (with nothing to point at, it is done while it is said)
      if (s.at.length) await said; if (!on()) return; const done = Promise.resolve(s.act?.(c));
      await said; await done; if (!on()) return; setShow(o => o && { ...o, hand: null });
      for (let i = 0; s.until && !s.until(c) && i < 60; i++) { await wait(150); if (!on()) return; }
      await wait(350);
    }
    await wait(500); if (!on()) return;
    }
    endShow();
  };

  const go = useRef({ endShow, close, leaveSheet, sheet, pick, ui });
  go.current = { endShow, close, leaveSheet, sheet, pick, ui };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const n = go.current;
      if (e.key === 'Escape') { e.preventDefault(); if (playing.current) n.endShow(); else if (n.pick) setPick(null); else if (n.sheet) n.leaveSheet(); else if (n.ui.quiz) pad.current?.leave(); else n.close(); return; }
      if (playing.current || n.sheet || n.pick || n.ui.quiz) return;
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && n.ui.any) pad.current?.star();
      if (e.key === 'z' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); pad.current?.undo(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const host = panelRef.current; if (!at || !host) return null;
  const { ans, quiz, chips, star } = ui, busy = !!show, sum = ans || chips.some(c => c.verdict) ? pad.current?.sum() ?? null : null, wants = ui.state === 'ok' && !ui.eq;
  // (the speaker: what was said last, once more)
  const horn = () => { if (busy) return; if (quiz) ask(quiz); else if (star === 'next') { const o = told.current; if (o) void say(ui.swapped ? { ...o, given: null } : o); } else void tell(star === 'tell' ? READY.tell : star === 'check' ? READY.check : missing(ui, minus)); };
  return createPortal(
    <section ref={root} data-write-board data-way={at.way} aria-label="Write it" className={`wr ${out ? 'is-out' : ''} ${quiz ? 'asks' : ''} ${show ? 'shows' : ''}`} style={{ left: at.l, top: at.t, width: at.w, height: at.h, '--sc': color } as CSSProperties} onPointerDownCapture={e => { swallow.current = false; if (busy && !(e.target as Element).closest('[data-wr-help], [data-wr-nav]')) { swallow.current = true; e.preventDefault(); e.stopPropagation(); endShow(); } }} onClickCapture={e => { if (swallow.current) { swallow.current = false; e.preventDefault(); e.stopPropagation(); } }}>
      <div className="wr-win">
        <div className="wr-head">{!quiz && <Horn talking={talking} onClick={horn} />}<VoiceControls on menuOnly onPicked={horn} className="wr-voice" />{!show && <h2>Write it</h2>}
          <button type="button" data-wr-help className={`wr-help ${busy ? 'is-on' : ''} ${asks ? 'is-asked' : ''}`} aria-label={busy ? 'Stop showing' : 'Show me how to use it'} title={busy ? 'Stop' : 'How to use it'} onClick={() => (busy ? endShow() : void play())}>{busy ? <KeyIcon n="stop" /> : '?'}</button>{show && <span className="wr-nav" data-wr-nav role="group" aria-label="The parts of the explanation">{demo(minus).map((_, i) => <button key={i} type="button" aria-label={`Part ${i + 1}`} aria-current={i === show.part} onClick={() => void play(i)}>{i + 1}</button>)}</span>}</div>
        <div className="wr-top">{quiz ? <Horn big talking={talking || busy} onClick={horn} /> : <>
          {/* (nothing written yet: the places of a sum, empty) */}
          <div className="wr-read" aria-label="What I read">{chips.length ? chips.map(c => <button key={c.key} type="button" className={`wr-chip ${/\d/.test(c.s) ? '' : 'is-op'} ${c.sure ? '' : 'is-unsure'} ${c.under ? 'is-under' : ''} ${c.verdict ? `is-${c.verdict}` : ''} ${ui.swapped && c.verdict === 'no' ? 'is-gone' : ''}`} aria-label={`I read ${spoken(c.s)}. Change it`} disabled={star === 'next'} onClick={() => setPick(c)}>{c.s}</button>) : ['', minus ? '−' : '+', '', '='].map((s, i) => <span key={i} className={`wr-chip is-empty ${s ? 'is-op' : ''}`} aria-hidden="true">{s}</span>)}{wants && !ui.column && <span className="wr-chip is-empty is-op is-wanted" aria-hidden="true">=</span>}{ans && <span className="wr-chip is-ans">{ans}</span>}</div>
          <div className="wr-say" role="status" aria-label={ans ?? ''}>{balls && <Balls {...balls} />}</div>
        </>}</div>
        <canvas ref={cv} className="wr-cv" role="img" aria-label="The paper: write a sum here with a finger, a pen or the mouse" />
        {quiz ? <div className="wr-cards" role="group" aria-label="Which one did you mean?">
          {quiz.map((s, i) => <button key={s} type="button" data-wr-card={s} aria-label={spoken(s)} className={`wr-card ${lit === i ? 'is-said' : ''}`} style={{ '--c1': TONES[i % 3][0], '--c2': TONES[i % 3][1], '--c3': TONES[i % 3][2] } as CSSProperties} onClick={() => pad.current?.pick(s)}><svg viewBox="-8 -8 116 116" aria-hidden="true"><path d={glyph(s)} /></svg></button>)}
          <button type="button" data-wr-pencil className={`wr-card is-new ${lit === quiz.length ? 'is-said' : ''}`} aria-label="Another sign: write it again" onClick={() => setSheet(true)}><KeyIcon n="write" /></button>
        </div> : <div className="wr-foot">
          <div className="wr-left"><button type="button" className="wr-metal" aria-label="Undo: take away the last thing written" title="Take away the last thing written" disabled={!ui.any} onClick={() => pad.current?.undo()}><Undo /><b className="wr-w">Undo</b></button><button type="button" className="wr-metal" aria-label="Clear" title="Clear" disabled={!ui.any} onClick={() => pad.current?.clear()}><Rubber /></button></div>
          {sum && <button type="button" className="mxk mxk-ex wr-why" onClick={() => onExplain(sum.op, sum.a, sum.b)} aria-label="Explain it" title="Explain it"><KeyIcon n="explain" /></button>}
          <button type="button" data-wr-star className={`wr-metal wr-star ${star === 'next' ? 'is-moss' : 'is-cobalt'} ${star === 'tell' || star === 'check' ? 'is-ready' : star === 'wait' ? 'is-asleep' : ''}`} aria-label={star === 'next' ? 'A new sum' : star === 'check' ? 'Is it right?' : 'How much is it?'} disabled={!ui.any} onClick={() => pad.current?.star()}>{star === 'next' ? <KeyIcon n="next" /> : <><Star />{star === 'check' ? <KeyIcon n="check" /> : <b>= ?</b>}</>}</button>
        </div>}
        <CloseX corner radius="var(--r)" onClick={close} label="Close" className="wr-x" />
      </div>
      {/* (How to use's words stand under this) */}
      <i data-wr-mid className="wr-mid" />
      {sheet && <AgainSheet ctl={sheetCtl} talking={talking} onSay={() => void tell(AGAIN)} onOk={leaveSheet} onClose={() => leaveSheet()} />}
      {show?.hand && <span className={`wr-hand ${show.down ? 'is-down' : ''}`} aria-hidden="true" style={{ left: show.hand[0], top: show.hand[1] }}>👆</span>}
      {pick && <div className="wr-pick" role="dialog" aria-label="Which one is it?" onClick={e => { if (e.target === e.currentTarget) setPick(null); }}><div><div>{[...'0123456789+−='].map(s => <button key={s} type="button" className={pick.like.includes(s) ? 'is-like' : ''} aria-label={spoken(s)} onClick={() => { pad.current?.name(pick.key, s); setPick(null); }}>{s}</button>)}</div><CloseX corner radius="var(--r)" onClick={() => setPick(null)} /></div></div>}
    </section>, host);
}
