"use client";

// (it. 1201, Julian: "from the whole, complicated figure the child presses it and it splits, like a tree, into its pieces … I press one and see its working; put it
// back together — divide and conquer") the window « Take it apart »: the solid as it is on the board; its pieces (solidPieces.tsx) come out of it, each the
// same solid with one right triangle, one area or the volume; a piece pressed is worked out, and its card keeps what it comes to
import './solidTree.css';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type RefObject } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { DESK_QUERY, onMedia } from '../../math/media';
import { useWritePlace } from '../../write/useWritePlace';
import { CloseX } from '../../ui/CloseX';
import { KeyIcon } from '../../ui/KeyIcon';
import { VoiceControls } from '../../explorer/VoiceControls';
import { sayParts, useVoiceOn, voiceAllowed, voiceHush, voiceResume, voiceSay, whenSaying } from '../../explorer/voice';
import { VolSpin } from './VolSpin';
import { type VolT } from './volGeo';
import { type Ex } from './volExamples';
import { type PyrBase } from './pyrBases';
import { TABS } from './volLines';
import { VO_COL, turnStart, type TriAnchors, type Turn } from './volSpace';
import { FlatPiece } from './FlatPiece';
import { glideFrom, soft01, spotOf, usePieceWay } from './usePieceWay';
import { lettersOf, piecesOf } from './solidPieces';

const FINGER = '(pointer: coarse)', onDesk = onMedia(DESK_QUERY), onFinger = onMedia(FINGER);
// the whole solid: every line of it
const FULL: Record<VolT, string[]> = { 0: ['h', 'r', 'D'], 1: ['h', 'r', 'D'], 2: ['h', 'r', 'D'], 3: ['a', 'd', 'D'], 4: ['h', 'a', 'r', 's', 'R', 'e'], 5: ['h', 'R', 'r', 'hg', 'g', 'hD', 'd', 'D', 'l'], 6: ['h', 'a', 'b', 'rb', 'rt', 'hg', 'g', 'Rb', 'Rt', 'hD', 'D', 'l'] };
const all = (keys: string[]): Record<string, number> => Object.fromEntries(keys.flatMap(k => [[k, 1], [`@${k}`, 3]]));
let sayN = 0;
// a piece's way out of the solid, the next one after it, the way home (solidTree.css has the same)
const FLY = 1100, STEP = 130, HOME = 850, calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
type Props = { panelRef: RefObject<HTMLDivElement | null>; viewRef: RefObject<HTMLDivElement | null>; t: VolT; e: Ex; pb: PyrBase; spin: { r: number; h: number; a: number; b: number }; onClose: () => void };

export function SolidTree({ panelRef, viewRef, t, e, pb, spin: spin0, onClose }: Props): ReactElement | null {
  // (a cut pyramid as it is best seen with its slanted height and its edge both; a cut cone's slant on the right-hand outline)
  const { r, h, a, b } = spin0, spin = useMemo(() => ({ r, h, a, b, pyK: t === 6 ? 'D' as const : 'g' as const }), [t, r, h, a, b]);
  const desk = useSyncExternalStore(onDesk, () => window.matchMedia(DESK_QUERY).matches, () => true), finger = useSyncExternalStore(onFinger, () => window.matchMedia(FINGER).matches, () => false);
  const at = useWritePlace(panelRef, viewRef, desk, finger);
  const P = useMemo(() => piecesOf(t, e, pb), [t, e, pb]);
  const first = useMemo(() => turnStart(t, pb, { a: spin.a, b: spin.b, h: spin.h, py: spin.pyK }), [t, pb, spin]);
  const greeted = useRef(false), close = useRef(onClose);
  const [turn, setTurn] = useState<Turn>(first), [apart, setApart] = useState(false), [back, setBack] = useState(false), [on, setOn] = useState<string | null>(null), [known, setKnown] = useState<string[]>([]), [want, setWant] = useState<string | null>(null), [row, setRow] = useState(0), [again, setAgain] = useState(0);
  // (Draw it opens its own window)
  useEffect(() => { const f = (ev: MouseEvent) => { if ((ev.target as Element | null)?.closest?.('[data-draw-key]')) close.current(); }; window.addEventListener('click', f, true); return () => window.removeEventListener('click', f, true); }, []);
  // the whole solid is seen first, then it comes apart
  // (it. 1202, Julian: "slower, both ways; and nothing appears all at once") the solid glides to its place while the pieces come out of it, one after another;
  // back together: they go home, then it glides to the middle
  const root = useRef<HTMLElement>(null), was = useRef<ReturnType<typeof spotOf>>(null), ghost = useRef<SVGSVGElement>(null), anchors = useRef<TriAnchors | null>(null), { fx, start, stop } = usePieceWay(root, anchors, ghost), later = useRef<number[]>([]), [fly, setFly] = useState(false), [aim, setAim] = useState<string | null | undefined>(undefined), [shut, setShut] = useState(false);
  const after = (ms: number, f: () => void) => { later.current.push(window.setTimeout(f, calm() ? 0 : ms)); }, figure = () => root.current?.querySelector<HTMLElement>('.sv-fig') ?? null;
  const split = () => { was.current = spotOf(figure()); setFly(true); setApart(true); after(FLY + P.length * STEP + 250, () => setFly(false)); };
  const together = () => { if (back || fly) return; if (on || going.current) swap(() => { setOn(null); setAim(undefined); }); setBack(true); after(HOME + P.length * 45, () => { was.current = spotOf(figure()); setApart(false); setBack(false); }); };
  const splitNow = useRef(split); splitNow.current = split;
  useEffect(() => { const L = later.current, id = window.setTimeout(() => splitNow.current(), 1000); return () => { clearTimeout(id); L.forEach(window.clearTimeout); }; }, []);
  useLayoutEffect(() => {
    const el = figure(), a = was.current; was.current = null; if (!el || !a || calm()) return;
    return glideFrom(el, a, 1100);
  }, [apart]);
  // one piece for another: what is there goes out softly, then the next comes in (from the side it lies on, with « and »); pressed again meanwhile: the last one counts
  const going = useRef<(() => void) | null>(null), coming = useRef<(() => boolean) | undefined>(undefined);
  // (`enter`: how the new one comes in, once it is there; true = the figure has its own way, only the rest comes softly)
  const swap = (then: () => void, dir = 0, whole = false, enter?: () => boolean) => {
    const el = root.current?.querySelector<HTMLElement>(whole ? '.sv-body' : '.sv-main'), busy = !!going.current; if (!el || calm()) { then(); return; }
    going.current = then; coming.current = enter; if (busy) return;
    stop();
    const out = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 1.6}rem)` }], { duration: 280, easing: 'ease-in', fill: 'forwards' });
    void out.finished.then(() => { const f = going.current; going.current = null; if (f) flushSync(f); out.cancel(); const own = coming.current?.(); (own ? [...el.querySelectorAll<HTMLElement>('.sv-work, .sv-tag')] : [el]).forEach(x => x.animate([{ opacity: 0, transform: `translateX(${dir * 1.6}rem)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.7,.3,1)' })); }, () => { going.current = null; });
  };
  const leave = () => { setShut(true); after(340, () => onClose()); };
  useEffect(() => { const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.stopPropagation(); close.current(); } }; window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true); }, []);
  close.current = leave;
  const p = P.find(x => x.id === on) ?? null, miss = p?.need?.map(n => P.find(x => x.id === n)!).find(x => !known.includes(x.id));
  const know = (id: string) => setKnown(k => (k.includes(id) ? k : [...k, id]));
  // (gone from a piece before its end: it is known all the same)
  const pick = (id: string | null, dir = 0) => {
    if (id === on || back) return;
    const phone = at?.way === 'up' || at?.way === 'side'; setAim(id);
    const to = P.find(x => x.id === id), from = dir ? null : spotOf(root.current?.querySelector(`[data-piece="${id}"] .sv-pic`)), first = !!to?.need?.some(n => !known.includes(n) && !(p && !miss && n === p.id));
    swap(() => { if (p && !miss) know(p.id); setRow(0); setOn(id); setAim(undefined); }, dir, phone && !id !== !on, to && (() => start(to, first, from)));
  };
  // ——— said aloud (the app's own voice, on or off as everywhere): each row comes as its sentence begins; without the voice, one after the other ———
  const voiceOn = useVoiceOn(), told = p ? (miss ? [`First we need the ${miss.name.toLowerCase().replace(/^(the|one|its) /, '').replace(/ [a-z]$/, '')}.`] : p.say) : null, tell = useRef(told); tell.current = told;
  const end = p && !miss ? p.rows.length : 0, now = `${on} ${miss?.id ?? ''}`, hello = `Here is the whole ${TABS[t][0].toLowerCase()}. Let’s take it apart. Press a piece, and let’s work it out.`;
  useEffect(() => {
    const L = tell.current, voiced = voiceOn && voiceAllowed(); let alive = true; const timers: number[] = [];
    const upTo = (n: number) => { if (!alive) return; setRow(o => Math.max(o, n)); if (end && n >= end) setKnown(k => (k.includes(on!) ? k : [...k, on!])); };
    if (!voiced) { for (let i = 1; i <= end; i++) timers.push(window.setTimeout(() => upTo(i), 900 + (i - 1) * 600)); }
    else timers.push(window.setTimeout(() => {
      if (!alive) return;
      voiceHush(); voiceResume();
      const text = L ? L.filter(Boolean).join(' ') : greeted.current ? '' : hello; if (!text) return; greeted.current = true;
      const { ready, done } = voiceSay(text, 91000 + ++sayN); let before = 0;
      if (L && end) { L.forEach((q, i) => { if (!q) return; const to = (n => (n < 0 ? end : n))(L.findIndex((x, j) => j > i && !!x)); if (!i) void ready.then(() => upTo(Math.max(1, to))); else void whenSaying(sayParts(q)[0], 0, 9000 + before * 95).then(() => upTo(to)); before += q.length; }); void done.then(() => upTo(end)); }
    }, 60));
    return () => { alive = false; timers.forEach(window.clearTimeout); if (voiced) voiceHush(); };
  }, [now, end, voiceOn, again, on, hello]);
  // what the pieces found so far write on the solid's lines
  const legs = lettersOf(t, e, pb), vals = { ...legs, ...Object.fromEntries(P.filter(x => x.tri && known.includes(x.id)).map(x => [x.id, x.v])) };
  const lay = !at ? 'cols' : at.way === 'up' || (at.way === 'tab' && at.h > at.w) ? 'rows' : 'cols';
  const one = !!p && (at?.way === 'up' || at?.way === 'side'), n = at?.way === 'up' ? 2 : lay === 'cols' && (at?.w ?? 1200) < 900 ? 2 : lay === 'rows' && P.length > 6 ? 4 : 3;

  // ——— the branches: from the solid to each row of cards (on a phone the trunk stands between the two columns) ———
  const tree = useRef<HTMLDivElement>(null), [path, setPath] = useState('');
  useLayoutEffect(() => {
    const el = tree.current; if (!el || !apart) return;
    const go = () => {
      const c = [...el.querySelectorAll<HTMLElement>('.sv-card')]; if (!c.length) return;
      const box = c.map(q => ({ x: q.offsetLeft, y: q.offsetTop, w: q.offsetWidth, h: q.offsetHeight })), rows = [...new Set(box.map(q => q.y))].map(y => box.filter(q => q.y === y));
      let d = '';
      if (lay === 'cols') { const x = box[0].x / 2, m = (r: typeof box) => r[0].y + r[0].h / 2; d = `M-6 ${(m(rows[0]) + m(rows[rows.length - 1])) / 2}H${x}M${x} ${m(rows[0])}V${m(rows[rows.length - 1])}`; rows.forEach(r => { d += r.map((q, i) => `M${i ? r[i - 1].x + r[i - 1].w : x} ${m(r)}H${q.x}`).join(''); }); }
      else if (n === 2) { const x = box[0].x + box[0].w + (box[1].x - box[0].x - box[0].w) / 2, last = rows[rows.length - 1][0]; d = `M${x} 0V${last.y + last.h / 2}`; rows.forEach(r => { const y = r[0].y + r[0].h / 2; d += `M${r[0].x + r[0].w} ${y}H${r[1]?.x ?? x}`; }); }
      else { const y = box[0].y / 2, cx = (q: (typeof box)[0]) => q.x + q.w / 2, r0 = rows[0]; d = `M${el.offsetWidth / 2} 0V${y}M${cx(r0[0])} ${y}H${cx(r0[r0.length - 1])}`; r0.forEach(q => { d += `M${cx(q)} ${y}V${q.y}`; }); rows.slice(1).forEach((r, i) => r.forEach((q, j) => { const up = rows[i][j]; if (up) d += `M${cx(q)} ${up.y + up.h}V${q.y}`; })); }
      setPath(d);
      const o = el.getBoundingClientRect(), hx = lay === 'cols' ? -o.width * 0.35 : o.width / 2, hy = lay === 'cols' ? o.height / 2 : -90;
      c.forEach((q, i) => { q.style.setProperty('--fx', `${hx - box[i].x - box[i].w / 2}px`); q.style.setProperty('--fy', `${hy - box[i].y - box[i].h / 2}px`); });
    };
    go(); const ro = new ResizeObserver(go); ro.observe(el); return () => ro.disconnect();
  }, [apart, lay, n, one, at?.w, at?.h]);
  // (each card's own small figure: drawn once, still)
  const small = useMemo(() => P.map(x => <VolSpin key={x.id} t={t} {...spin} turn={first} still mini edge px={150} pb={pb} show={x.show} lit={x.lit && { on: x.lit, c: x.c }} dl={t === 1 ? 's' : undefined} />), [P, t, pb, first, spin]);
  if (!at || !panelRef.current) return null;
  const [name, col] = [TABS[t][0], VO_COL[t][0]], ix = p ? P.indexOf(p) : -1, step = (d: number) => pick(P[(ix + d + P.length) % P.length].id, d);
  const nums = t === 5 ? `R = ${e.r} · r = ${e.b} · h = ${e.h}` : t === 2 ? `r = ${e.r}` : t === 3 ? `a = ${e.a}` : t < 2 ? `r = ${e.r} · h = ${e.h}` : `${pb.name} · h = ${e.h}`;
  const show = p ? { ...p.show, ...Object.fromEntries(Object.keys(p.show).flatMap(k => [[`@${k}`, 3], [`=${k}`, 1]])), ...Object.fromEntries(Object.keys(vals).map(k => [`=${k}`, 1])) } : { ...all(FULL[t]), ...Object.fromEntries(Object.keys(vals).map(k => [`=${k}`, 1])) };
  // ——— the way the piece comes in (usePieceWay.ts), as far as it is now ———
  const w = fx?.way, k = fx?.k ?? 1, ek = soft01(k), tip = w === 'look' ? soft01(k / 0.38) - soft01((k - 0.6) / 0.4) : 0;
  // (a round solid turned about its own axis looks the same: it goes head over heels)
  const round = t < 3 || t === 5, turned = 2 * Math.PI * (1 - ek);
  const seenAs: Turn = w === 'spin' ? (round ? { ...turn, ax: turn.ax - turned } : { ...turn, ay: turn.ay - turned }) : w === 'unroll' && !round ? { ...turn, ay: turn.ay - turned } : tip ? { ...turn, ax: turn.ax + (1.42 - turn.ax) * tip } : turn;
  const lines = w === 'draw' && p ? Object.keys(p.show) : null, grown = (q: string): number => (lines ? soft01(k * (lines.length + 0.4) - lines.indexOf(q)) : 1);
  const shown = lines ? Object.fromEntries(Object.entries(show).map(([q, v]) => { const l = q.replace(/^[@=]/, ''), g = grown(l); return [q, !lines.includes(l) ? v : q === l ? g * v : g > 0.98 ? v : 0]; })) : show;
  const lit = p?.lit && { on: p.lit, c: p.c, ...(w === 'paint' ? { k: ek, by: 'round' as const } : w === 'unroll' ? { k: k < 0.75 ? 1 - soft01(k / 0.75) : soft01((k - 0.8) / 0.2), by: 'round' as const } // (its colour goes with it, and comes back)
    : w === 'fill' ? { k: ek, by: 'up' as const } : {}) };
  return createPortal(
    <section ref={root} data-solid-tree data-fx={w} data-way={at.way} data-lay={lay} data-open={apart ? 1 : 0} data-one={one || undefined} aria-label={`${name}, taken apart`} className={`sv ${back ? 'is-back' : ''} ${fly ? 'is-fly' : ''} ${shut ? 'is-shut' : ''}`} style={{ left: at.l, top: at.t, width: at.w, height: at.h, '--sc': col, '--n': n } as CSSProperties}>
      <div className="sv-win">
        <header className="sv-head">
          <div><h2>{name}</h2><span className="sv-nums">{nums}</span></div>
          <button type="button" className="sv-key mxk mxk-sm" onClick={() => (one ? pick(null) : apart ? together() : split())}><KeyIcon n={one ? 'back' : 'box'} />{one ? 'All pieces' : apart ? 'Put it back together' : 'Take it apart'}</button>
        </header>
        <CloseX corner radius="var(--r)" onClick={leave} label="Close" />
        <div className="sv-body">
          <div className={`sv-main ${p ? 'is-picked' : ''}`}>
            <div className="sv-fig">
              {p && <span className="sv-tag" style={{ color: p.c }}>{p.name}</span>}
              <div className="sv-solid"><VolSpin t={t} {...spin} turn={seenAs} onTurn={v => { if (w === 'spin' || w === 'unroll' || w === 'look') stop(); setTurn(v); }} anchors={anchors} edge px={at.way === 'up' || at.way === 'side' ? 300 : 460} pb={pb} vals={vals} show={shown} lit={lit} dl={t === 1 ? 's' : undefined} /></div>
            </div>
            {p && (
              <div key={p.id + (miss ? '?' : '')} className={`sv-work ${miss ? 'is-first' : ''} ${(p.tri || p.flat) && !miss ? '' : 'is-lone'}`}>
                {miss ? <div className="sv-rows"><div>First we need: <b style={{ color: miss.c }}>{miss.name}</b></div><button type="button" className="mxk mxk-nv" onClick={() => { setWant(p.id); pick(miss.id); }}>Go to {miss.name}</button></div>
                  : <>{(p.tri || p.flat) && <FlatPiece tri={p.tri} flat={p.flat} c={p.c} u={w === 'unroll' ? ek : 1} out={w === 'out'} />}
                    <div className="sv-rows">{p.rows.map((x, i) => <div key={i} className={i < row ? 'is-in' : ''}>{x}</div>)}</div></>}
                <div className="sv-nav">
                  {one && <><button type="button" className="mxk mxk-nv" aria-label="The piece before" onClick={() => step(-1)}><KeyIcon n="back" /></button><button type="button" className="mxk mxk-nv" aria-label="The next piece" onClick={() => step(1)}><KeyIcon n="next" /></button></>}
                  {want && want !== p.id && !miss && known.includes(p.id) && <button type="button" className="mxk mxk-re" onClick={() => { const w = want; setWant(null); pick(w); }}>Now: {P.find(x => x.id === want)?.name}</button>}
                  <span className="sv-say">{!miss && <button type="button" className="mxk mxk-ag" aria-label="Once more" title="Once more" onClick={() => swap(() => { setRow(0); setAgain(n => n + 1); }, 0, false, () => start(p, false, null))}><KeyIcon n="again" /></button>}<VoiceControls on={voiceOn} up onPicked={() => setAgain(n => n + 1)} /></span>
                </div>
              </div>
            )}
          </div>
          {apart && !one && <div className="sv-side"><div ref={tree} className="sv-tree" style={{ '--rows': Math.ceil(P.length / n), '--of': P.length } as CSSProperties}>
            <svg className="sv-line" aria-hidden="true"><path d={path} /></svg>
            {P.map((x, i) => (
              <button key={x.id} type="button" data-piece={x.id} aria-pressed={on === x.id} className={`sv-card ${(aim === undefined ? on : aim) === x.id ? 'is-on' : ''}`} style={{ '--c': x.c, '--i': i } as CSSProperties} onClick={() => { setWant(null); pick(on === x.id ? null : x.id); }}>
                <b>{x.name}</b><div className="sv-pic">{small[i]}</div>{known.includes(x.id) ? <span>{x.v}</span> : <span className="is-q">?</span>}
              </button>
            ))}
          </div></div>}
        </div>
        <svg ref={ghost} className="sv-ghost" aria-hidden="true"><path fill="#5eead4" fillOpacity={0.22} /><path strokeWidth={2.6} /><path strokeWidth={2.6} /><path strokeWidth={2.6} /></svg>
      </div>
    </section>, panelRef.current);
}
