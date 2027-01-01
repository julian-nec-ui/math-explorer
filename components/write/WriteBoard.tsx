"use client";

// (it. 1172, Julian) "Write it", grade 1's Addition and Subtraction: the child writes 1 + 1 = with a finger, on a row or in a column, presses the star, and the
// answer is said and written; the child may write it too, and the star checks it. No words in the window: a child of six listens (say.ts). No AI (reader.ts, sums.ts). A sign that is not clear is circled and asked about aloud, its cards big and coloured; a crooked one is
// pulled towards its neat form under the child's eyes. A phone, a tablet: the whole screen; a computer: where the exercise is (as Draw it, R28)
import './write.css';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { DESK_QUERY, onMedia } from '../math/media';
import { remK } from '../math/remK';
import { VoiceControls } from '../explorer/VoiceControls';
import { useVoiceSound } from '../explorer/voice';
import { CloseX } from '../ui/CloseX';
import { KeyIcon } from '../ui/KeyIcon';
import { AgainSheet, type SheetCtl } from './AgainSheet';
import { Balls, type Count } from './Balls';
import { paperBar } from './paperBar';
import { writeCtl, type WriteOp } from './ctl';
import { demo } from './demo';
import { Horn } from './icons';
import { createWritePad, type Chip, type Flying, type Halt, type Pad, type Told, type Ui } from './pad';
import { AGAIN, FRESH, hello, missing, OTHER, PRESS, SHOWS, halted, question, READY as READY_SUM, READY_X, READY_XY, story, useTeller, WHICH, type Cue } from './say';
import type { Line } from './reader';
import { useWritePlace } from './useWritePlace';
import { useWriteShow, type Show } from './useWriteShow';
import { WriteCards, WriteFoot, WritePick, WriteRead } from './WriteParts';

// (« ? » is spoken of once, the first time the window opens)
let greeted = false;
const NONE: Ui = { chips: [], state: 'empty', eq: false, column: false, any: false, star: 'wait', ans: null, swapped: false, quiz: null, halt: null };
const onDesk = onMedia(DESK_QUERY), FINGER = '(pointer: coarse)', onFinger = onMedia(FINGER);

type Props = { panelRef: RefObject<HTMLDivElement | null>; viewRef: RefObject<HTMLDivElement | null>; /** the subject's colour */ color: string; /** the subject's sign */ op: WriteOp; /** (it. 1216) two equations with x and y (grade 8); `must`: the subject is Systems */ pairs?: false | 'may' | 'must'; /** How to use speaks: the board is quiet */ silent: boolean; /** `from`: its digits fly to the big board; the page closes the window as they land */ onExplain: (op: WriteOp, a: string, b: string, from: Flying[]) => void; onClose: () => void };
export function WriteBoard({ panelRef, viewRef, color, op, pairs = false, silent, onExplain, onClose }: Props): ReactElement | null {
  const desk = useSyncExternalStore(onDesk, () => window.matchMedia(DESK_QUERY).matches, () => true), finger = useSyncExternalStore(onFinger, () => window.matchMedia(FINGER).matches, () => false);
  
  const cv = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLDivElement>(null), pad = useRef<Pad | null>(null), root = useRef<HTMLElement>(null);
  const [ui, setUi] = useState<Ui>(NONE), [lit, setLit] = useState<number | null>(null), [sheet, setSheet] = useState(false), [pick, setPick] = useState<Chip | null>(null), [out, setOut] = useState(false);
  const [show, setShow] = useState<Show | null>(null), [balls, setBalls] = useState<Count | null>(null), playing = useRef(0), swallow = useRef(false), sheetCtl = useRef<SheetCtl | null>(null);
  const teller = useTeller(silent), { tell, stop } = teller, talking = useVoiceSound() && teller.talking, live = useRef({ silent, teller, ui, op, pairs });
  live.current = { silent, teller, ui, op, pairs };
  const READY = op !== 'x' ? READY_SUM : ui.two ? READY_XY : READY_X;
  const close = useCallback(() => { setOut(true); stop(); window.setTimeout(onClose, 200); }, [onClose, stop]);

  const at = useWritePlace(panelRef, viewRef, desk, finger);

  // ——— the paper ———
  const ready = !!at;
  const ask = useCallback((near: string[]) => {
    const { t, at: words } = question(near); setLit(null);
    // (its cards light up as they are named, then the pencil: none of them)
    const long = `${t} ${PRESS}`.split(' ').length;
    void live.current.teller.tell(`${t} ${PRESS} ${OTHER}`, [...words.map((w, i): Cue => [w, () => setLit(i)]), [long - 7, () => setLit(null)], [long + 3, () => setLit(near.length)]]).then(ok => { if (ok) setLit(null); });
  }, []);
  // its numbers go to the big board, to be explained there; Multiplication's digits fly to it
  const toBoard = () => { const s = pad.current?.sum(); if (!s) return; const from = pad.current?.digits() ?? []; stop(); setOut(true); onExplain(s.op, s.a, s.b, from); };
  // a sum is said, and shown at its words. In the demonstration, and while How to use speaks, only shown
  const turn = useRef(0);
  const told = useRef<Told | null>(null), last = useRef<Told | null>(null);
  // (it. 1206, Julian: "while it explains, nothing takes the child out of it") held: only Stop, where the star was, ✕ and the voice. (a second press, meant for the key
  // that was there before, does nothing)
  const [telling, setTelling] = useState(false), holds = useRef(false), since = useRef(-9999);
  const hold = useCallback((v: boolean) => { if (holds.current === v) return; holds.current = v; since.current = performance.now(); setTelling(v); }, []);
  /** its signs put right, its answer written: without a word */
  const mute = useCallback(async (o: Told, on: () => boolean, slow = true) => {
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms)), still = async () => { for (let i = 0; i < 80 && on() && !pad.current?.settled(); i++) await wait(90); };
    pad.current?.neaten(o.laid ? 'better' : 'other'); await still(); if (!on()) return; pad.current?.neaten(o.laid ? 'other' : 'better'); await still(); await wait(300); if (!on()) return; if (o.eq) { o.eq.rows.forEach((r, i) => { if (i >= (o.eq!.pair ? 2 : 1) && (r.ok || !o.eq!.rows.slice(0, i).some(z => !z.ok))) pad.current?.mark(i, r.ok); }); await wait(500); if (on()) pad.current?.finish(slow); return; } if (o.given !== null) pad.current?.judge(o.right || o.share?.almost ? 'ok' : 'no'); pad.current?.reveal();
  }, []);
  const cut = () => { const o = last.current, me = ++turn.current; stop(); setBalls(null); hold(false); pad.current?.glow(null); if (o) void mute(o, () => me === turn.current, false); };
  const say = useCallback(async (o: Told) => {
    told.current = { ...o, seen: { better: 0, other: 0 }, laid: false };
    const me = ++turn.current, on = () => me === turn.current, wait = (ms: number) => new Promise(r => setTimeout(r, ms)), { small } = o; setBalls(null);
    const still = async () => { for (let i = 0; i < 80 && on() && !pad.current?.settled(); i++) await wait(90); };
    const put = (f: (c: Count) => Count) => setBalls(c => c && f(c));
    if (playing.current || live.current.silent) return mute(o, on);
    last.current = o; hold(true);
    if (!o.eq && !o.seen.better && !o.laid) pad.current?.neaten('better'); // (almost right already: without a word)
    const lines = story(o, { neaten: w => pad.current?.neaten(w), glow: n => pad.current?.glow(n), light: l => pad.current?.light(l), judge: ok => pad.current?.judge(ok ? 'ok' : 'no'), mark: (r, ok) => pad.current?.mark(r, ok), step: n => pad.current?.step(n), reveal: () => pad.current?.reveal(), balls: () => { if (small) setBalls({ ...small, moved: false, n: 0 }); }, move: () => put(c => ({ ...c, moved: true })), count: n => put(c => ({ ...c, n })) });
    for (const l of lines) { if (l.free) { for (let i = 0; i < 60 && on() && !pad.current?.written(); i++) await wait(90); if (!on()) return; hold(false); } if (!(await live.current.teller.tell(l.t, l.cues)) || !on()) { if (on()) hold(false); return; } await still(); if (!on()) return; await wait(l === lines[lines.length - 1] ? 0 : 260); if (!on()) return; }
    pad.current?.glow(null); hold(false);
  }, [hold, mute]);
  // (it. 1183) 1 − 2: no answer, a word about it; the rubber shows itself
  const [rub, setRub] = useState(false), warned = useRef(0);
  const warn = useCallback(async (h: Halt) => {
    if (playing.current || live.current.silent) return; const me = ++turn.current, on = () => me === turn.current; warned.current = me; setRub(false);
    for (const z of halted(h, { glow: n => pad.current?.glow(n), rubber: () => setRub(true) })) { if (!(await live.current.teller.tell(z.t, z.cues)) || !on()) return; await new Promise(r => setTimeout(r, 200)); if (!on()) return; }
    window.setTimeout(() => { if (on()) setRub(false); }, 2600);
  }, []);
  useEffect(() => {
    if (!ready || !cv.current) return;
    let greets = 0; // (« Let's write a new one » isn't cut by the next line)
    const quiet = () => { turn.current++; hold(false); setRub(false); setLit(null); setBalls(null); if (!playing.current && performance.now() > greets) live.current.teller.stop(); };
    const rod = bar.current && paperBar(bar.current, cv.current, top => p.scroll(top)), seen = new ResizeObserver(() => rod?.place()); seen.observe(cv.current);
    const p: Pad = createWritePad(cv.current, { page: q => rod?.show(q), k: remK(), op: () => live.current.op, pairs: () => !!live.current.pairs, ui: setUi, ask: near => { if (!playing.current && !live.current.silent) ask(near); }, told: o => { greets = 0; void say(o); }, quiet, busy: () => holds.current && !playing.current && !live.current.silent,
      fresh: () => { if (playing.current || live.current.silent) return; greets = performance.now() + 4000; void live.current.teller.tell(FRESH).then(() => { greets = 0; }); }, missing: () => { p.hint(); void live.current.teller.tell(missing(live.current.ui, live.current.op, live.current.pairs === 'must')); }, halt: h => void warn(h), redo: () => setSheet(true) });
    pad.current = p;
    const voices = (open: boolean) => { const b = root.current?.querySelector<HTMLButtonElement>('.wr-voice button'); if (b && (b.getAttribute('aria-expanded') === 'true') !== open) b.click(); };
    writeCtl.now = {
      begin: p.begin, end: () => { setSheet(false); setPick(null); voices(false); p.back(); }, write: p.write, star: p.star, undo: p.undo, clear: p.clear, light: setLit, done: p.ended,
      sheet: setSheet, ink: async () => { await sheetCtl.current?.write(); }, ok: () => sheetCtl.current?.ok(), signs: open => setPick(open ? live.current.ui.chips[0] ?? null : null), voices, close,
    };
    return () => { seen.disconnect(); writeCtl.now = null; p.end(); pad.current = null; };
  }, [ready, ask, say, warn, close, hold]);
  // (the first time: that « ? » shows it all)
  const [asks, setAsks] = useState(false);
  useEffect(() => { if (live.current.silent) return; const h = hello(live.current.op, live.current.pairs === 'must'), n = h.split(' ').length; void live.current.teller.tell(greeted ? h : `${h} ${SHOWS}`, greeted ? [] : [[n + 2, () => setAsks(true)]]).then(() => setAsks(false)); greeted = true; }, []);
  // ——— the child waits: what comes next is said, the missing = dotted on the paper ———
  const heard = useRef<Record<string, number>>({}), wrote = ui.chips.map(c => c.s).join(''), idle = !show && !silent && !sheet && !pick && !ui.quiz && ui.star !== 'next' && ui.state !== 'empty';
  useEffect(() => {
    if (!idle) return;
    const no = ui.halt, t = no ? `${no.why} ${no.at} ${wrote}` : ui.star === 'tell' ? READY.tell : ui.star === 'check' ? READY.check : missing(ui, op, pairs === 'must'), equals = !no && ui.state === 'ok' && !ui.eq;
    // (each is said twice at most in a window, so it never nags; the = as often as it is missing)
    if (!equals && (heard.current[t] ?? 0) > 1) return;
    const id = window.setTimeout(() => { heard.current[t] = (heard.current[t] ?? 0) + 1; if (no) { if (warned.current !== turn.current) void warn(no); return; } // (not while the star has it said)
      if (equals) pad.current?.hint(); void live.current.teller.tell(t); }, equals ? 1300 : ui.state === 'ok' && no?.why !== 'unread' ? 1500 : 3500);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- what was written decides
  }, [idle, wrote, ui.star, ui.eq, ui.state, op, warn]);
  const leaveSheet = (ink?: Line[]) => { setSheet(false); if (ink) pad.current?.again(ink); else if (ui.quiz) ask(ui.quiz); };
  useEffect(() => { if (sheet && !playing.current) void live.current.teller.tell(AGAIN); }, [sheet]);
  useEffect(() => { if (pick && !playing.current) void live.current.teller.tell(WHICH); }, [pick]);

  const { endShow, play } = useWriteShow({ playing, setShow, setLit, root, op, pairs: !!pairs, tell, stop });

  const held = telling && ui.star === 'next' && !show && !silent, onStar = () => { if (performance.now() - since.current < 600) return; if (held) cut(); else pad.current?.star(); };
  const go = useRef({ endShow, close, leaveSheet, sheet, pick, ui, held, onStar, cut });
  go.current = { endShow, close, leaveSheet, sheet, pick, ui, held, onStar, cut };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const n = go.current;
      if (e.key === 'Escape') { e.preventDefault(); if (playing.current) n.endShow(); else if (n.pick) setPick(null); else if (n.sheet) n.leaveSheet(); else if (n.ui.quiz) pad.current?.leave(); else if (n.held) n.cut(); else n.close(); return; }
      if (playing.current || n.sheet || n.pick || n.ui.quiz) return;
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && n.ui.any && !n.held) n.onStar();
      if (e.key === 'z' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!n.held) pad.current?.undo(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const host = panelRef.current; if (!at || !host) return null;
  const { ans, quiz, chips, star } = ui, busy = !!show, sum = ans || chips.some(c => c.verdict) ? pad.current?.sum() ?? null : null, wants = ui.state === 'ok' && !ui.eq && !ui.halt;
  // (the speaker: what was said last, once more)
  const horn = () => { if (busy) return; if (quiz) ask(quiz); else if (ui.halt) void warn(ui.halt); else if (star === 'next') { const o = told.current; if (o) void say(o.eq ? { ...o, eq: { ...o.eq, again: ui.swapped } } : ui.swapped ? { ...o, given: null } : o); } else void tell(star === 'tell' ? READY.tell : star === 'check' ? READY.check : missing(ui, op, pairs === 'must')); };
  return createPortal(
    <section ref={root} data-write-board data-way={at.way} aria-label="Write it" className={`wr ${out ? 'is-out' : ''} ${quiz ? 'asks' : ''} ${show ? 'shows' : ''}`} style={{ left: at.l, top: at.t, width: at.w, height: at.h, '--sc': color } as CSSProperties} onPointerDownCapture={e => { swallow.current = false; if (busy && !(e.target as Element).closest('[data-wr-help], [data-wr-nav]')) { swallow.current = true; e.preventDefault(); e.stopPropagation(); if (!(e.target as Element).closest('.wr-cv, .ebar, .wr-sheet')) endShow(); /* (it. 1194: a hand on the paper doesn't stop what is shown) */ } }} onClickCapture={e => { if (swallow.current) { swallow.current = false; e.preventDefault(); e.stopPropagation(); } }}>
      <div className="wr-win">
        <div className="wr-head">{!quiz && <Horn talking={talking} onClick={horn} />}<VoiceControls on menuOnly onPicked={horn} className="wr-voice" />{!show && <h2>Write it</h2>}
          <button type="button" data-wr-help className={`wr-help ${busy ? 'is-on' : ''} ${asks ? 'is-asked' : ''}`} aria-label={busy ? 'Stop showing' : 'Show me how to use it'} title={busy ? 'Stop' : 'How to use it'} disabled={held} onClick={() => (busy ? endShow() : void play())}>{busy ? <KeyIcon n="stop" /> : '?'}</button>{show && <span className="wr-nav" data-wr-nav role="group" aria-label="The parts of the explanation">{demo(op).map((_, i) => <button key={i} type="button" aria-label={`Part ${i + 1}`} aria-current={i === show.part} onClick={() => void play(i)}>{i + 1}</button>)}</span>}</div>
        <div className="wr-top">{quiz ? <Horn big talking={talking || busy} onClick={horn} /> : <>
          {/* (nothing written yet: the places of a sum, empty) */}
          <WriteRead ui={ui} op={op} wants={wants} onPick={setPick} />
          <div className="wr-say" role="status" aria-label={ans ?? ''}>{balls && <Balls {...balls} />}</div>
        </>}</div>
        <canvas ref={cv} className="wr-cv" role="img" aria-label="The paper: write a sum here with a finger, a pen or the mouse" />
        <div ref={bar} className="ebar" aria-hidden="true"><span /></div>
        {quiz ? <WriteCards quiz={quiz} lit={lit} pad={pad} onAgain={() => setSheet(true)} /> : <WriteFoot op={op} two={ui.two} any={ui.any} held={held} onStar={onStar} rub={rub} star={star} sum={sum} pad={pad} onExplain={toBoard} />}
        <CloseX corner radius="var(--r)" onClick={close} label="Close" className="wr-x" />
      </div>
      {/* (How to use's words stand under this) */}
      <i data-wr-mid className="wr-mid" />
      {sheet && <AgainSheet ctl={sheetCtl} talking={talking} onSay={() => void tell(AGAIN)} onOk={leaveSheet} onClose={() => leaveSheet()} />}
      {show?.hand && <span className={`wr-hand ${show.down ? 'is-down' : ''}`} aria-hidden="true" style={{ left: show.hand[0], top: show.hand[1] }}>👆</span>}
      {pick && <WritePick pick={pick} op={op} pad={pad} onDone={() => setPick(null)} />}
    </section>, host);
}
