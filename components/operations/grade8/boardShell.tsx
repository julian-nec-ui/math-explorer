"use client";

// (it. 1028) the board every new subject of Algebra / Geometry stands on, as Volume's (VolumeBoard, which keeps its own):
// the raised tabs, a big figure that stays on the screen while it is explained, the working beside it (under it on a phone
// or a tablet held upright), line by line, the controls. And the kit of Explain to Me: a sentence with what happens at its
// words, parts moved in step with the voice, held while paused, at once while « / » seeks
import { remK } from '../../math/remK';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from 'react';
import { explainGate, explainSay, explainWhenShown, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { pauseState, seek } from '../../math/timing';
import { isLowBoard, isUpright, useBoardWidth } from '../grade4/boardSize';
import { cardRoom, isRoomy, roomW, useSettles } from './fullWindow';
import { setBoardHold } from '../../explorer/boardHold';
import { runCues, type Cue } from '../../explorer/wordCues';
import { OWN_SCROLL, stuckBottom } from '../../explorer/stickFig';
import { HINT_STRIP, slidIn } from '../../explorer/PageScrollHint';
import { glidePage } from './TriFly';
import { CardCarousel, type Card } from './CardCarousel';
import { ShapeCarousel } from './ShapeCarousel';
import { radText } from './pyGeo';

export type ShLine = { id?: string; k?: string; kc?: string; l: ReactNode; big?: boolean; head?: string; c?: string; answer?: boolean };
/** what a board keeps while it is made again (New Numbers, Explain to Me, Stop): its sizes, its tab, which ways it came in */
export type ShellMem = { w: number; aw: number; fig: number; card: number; numW: number; num: number; /** (it. 1146) the row of the picture and the lines, on a computer */ row: number; seen: boolean; fromRun: boolean; tab: number; line: number };
export const shellMem = (): ShellMem => ({ w: 0, aw: 0, fig: 0, card: 0, numW: 0, num: 0, row: 0, seen: false, fromRun: false, tab: 0, line: -1 });
// (the same width but for a scroll bar's)
const sameW = (a: number, b: number) => Math.abs(a - b) <= 20;
export type ShellLook = { tall: boolean; low: boolean; phone: boolean; w: number; small: boolean; /** the browser's letters bigger than 16px: what a figure counts in px, times this (1 on a small screen) */ r: number };

// ——— Explain to Me ———
export type Reveal = Record<string, number>;
export type StoryKit = {
  say: (text: string, last?: boolean) => Promise<void>;
  /** a sentence, and what happens at its words; `fig`: it is about the figure (the wand looks there first) */
  tell: (text: string, cues: Cue[], o?: { fig?: boolean; first?: () => void }) => Promise<void>;
  /** a part of the figure moved from 0 to 1 */
  dr: (k: string, ms?: number) => () => void;
  /** a part set at once */
  put: (k: string, v: number) => () => void;
  next: (ms?: number) => Promise<boolean>;
  /** the working written as far as this line */
  line: (id: string) => () => void;
};
export function useStory(run: unknown, { onStatus, onDone, numRef, lines, story }: { onStatus: BoardProps['onStatus']; onDone: BoardProps['onDone']; numRef: RefObject<HTMLDivElement | null>; lines: ShLine[]; story: (k: StoryKit) => Promise<boolean | void> }): { p: Reveal; f: number } {
  const [p, setP] = useState<Reveal>({});
  const [f, setF] = useState(0);
  useEffect(() => {
    if (!run) return;
    let alive = true, drawing: Promise<unknown> = Promise.resolve();
    const moves: Promise<void>[] = [];
    const move = (k: string, ms: number) => new Promise<void>(done => {
      if (seek.active) { setP(o => ({ ...o, [k]: 1 })); done(); return; }
      let t = 0, last = performance.now();
      const step = () => {
        if (!alive) { done(); return; }
        const now = performance.now();
        // (a frame that came late does not make it jump)
        if (!pauseState.paused) t += Math.min(50, now - last);
        last = now;
        const x = seek.active ? 1 : Math.min(1, t / ms), e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
        setP(o => ({ ...o, [k]: x >= 1 ? 1 : e }));
        if (x < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    const showFig = () => {
      const top = document.querySelector('[data-say-wand] [data-wand-zone="figure"]')?.getBoundingClientRect().top ?? 0;
      if (seek.active || top >= 0 || stuckBottom() || document.documentElement.scrollHeight <= window.innerHeight + 2) return;
      document.body.dataset.pageHeld = String(performance.now() + 3000);
      glidePage(top - 8, 800);
    };
    const say = async (text: string, last = false, onShow?: () => void) => { await drawing; await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    const kit: StoryKit = {
      say: (text, last) => say(text, last),
      tell: (text, cues, o = {}) => say(text, false, () => {
        o.first?.();
        if (o.fig) showFig();
        document.querySelector('[data-say-wand] [data-wand-zone="figure"]')?.toggleAttribute('data-wand-first', !!o.fig);
        drawing = runCues(text, cues, () => alive).then(() => Promise.all(moves.splice(0)));
      }),
      dr: (k, ms = 800) => () => { moves.push(move(k, ms)); },
      put: (k, v) => () => setP(o => ({ ...o, [k]: v })),
      next: async (ms = 700) => { if (!alive) return false; await new Promise<void>(r => pausableTimeout(() => r(), paced(ms))); return alive; },
      line: id => () => setF(x => Math.max(x, lines.findIndex(l => l.id === id))),
    };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      if ((await story(kit)) === false || !alive) return;
      setBoardHold(true);
      onDone();
    })();
    return () => { alive = false; delete document.body.dataset.pageHeld; };
  // (the board is made again for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);
  return { p, f };
}

// ——— the board ———
const box3 = (c: string): CSSProperties => ({ borderColor: `color-mix(in srgb, ${c} 45%, #3b4a5c)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 16%, #222c39), color-mix(in srgb, ${c} 8%, #131a23))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.08), 0 4px 0 color-mix(in srgb, ${c} 30%, #0a0e13), 0 7px 5px rgba(0,0,0,.45)` });
const TAB_T = 'transform 1100ms cubic-bezier(.2,.8,.2,1), box-shadow 1100ms, background 1100ms, color 1100ms, border-color 1100ms, border-radius 1100ms, max-width 1200ms cubic-bezier(.45,0,.25,1), padding 1200ms cubic-bezier(.45,0,.25,1), margin 1200ms cubic-bezier(.45,0,.25,1), margin-top .6s cubic-bezier(.3,.7,.3,1), border-width 1200ms, opacity 900ms ease';
export function BoardShell({ mem, tabs = [], cards, c: c0 = '#38bdf8', top, tab = 0, onPick, run, lines, f, figure, ctrls, numRef, enter, ratio, availableWidth, availableHeight }: {
  mem: ShellMem;
  /** none: a board without them (`c`: its colour, `top`: what stands over the figure) */
  tabs?: (readonly [name: string, color: string])[];
  /** (it. 1060) the cases on a card carousel instead of tabs (too many for a row) */
  cards?: Card[]; c?: string; top?: ReactNode; tab?: number; onPick?: (t: number) => void; run: boolean; lines: ShLine[]; f: number;
  figure: (w: number, h: number, look: ShellLook) => ReactNode; ctrls: (look: ShellLook) => ReactNode; numRef: RefObject<HTMLDivElement | null>;
  /** a tab picked, new numbers: the lines (and the figure) come in anew */
  enter: number;
  /** the figure's height for its width: a computer / tablet, a phone upright, a phone sideways (px) */
  ratio: { wide: number; phone: number; low: number };
  availableWidth?: number; availableHeight?: number;
}): ReactElement {
  const tall = isUpright(availableWidth, availableHeight), low = isLowBoard(tall, availableWidth);
  const w0 = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  const phone = tall && (availableWidth ?? 0) < 420;
  const [reach, setReach] = useState<[number, number]>([0, 0]);
  // (it. 1102, as Volume's in 1098) `R`: how much bigger than 16px the browser's letters are; `available…` are counted at 16px; `wn`: the width at 16px
  const R = low || phone ? 1 : remK();
  // (it. 1146) `full`: a computer — the window takes all the page's room, its picture what the tabs and the controls leave
  const full = !tall && !low && isRoomy();
  const wNow = low ? Math.max(w0, (availableWidth ?? 640) - 16) : !tall ? Math.max(w0, full ? roomW(availableWidth ?? 1000, R) : Math.min(1880 * R, (availableWidth ?? 1000) * R - 16)) : phone ? w0 : Math.max(w0, (availableWidth ?? 480) * R - 16);
  // (what was on the board at rest keeps its size while explaining and after "Done!")
  const w = run && mem.w && sameW(mem.aw, availableWidth ?? 0) ? mem.w : wNow, c = cards?.[tab]?.c ?? tabs[tab]?.[1] ?? c0, look: ShellLook = { tall, low, phone, w, small: tall || low, r: R }, wn = w / R;
  const rootRef = useRef<HTMLDivElement>(null), cardRef = useRef<HTMLDivElement>(null), figRef = useRef<HTMLDivElement>(null), rowRef = useRef<HTMLDivElement>(null), ctrlRef = useRef<HTMLDivElement>(null);
  const avH = availableHeight ?? 800, one = tall || wn < 640; // (a tablet held sideways: beside each other too)
  const [figMax, setFigMax] = useState(9999), [figW, setFigW] = useState(0);
  // (`cardT`, `rowT`: how high the window is, and what is left in it for the picture and the lines; the controls stand under the picture)
  const [cardT, setCardT] = useState(0), [rowT, setRowT] = useState(0);
  useSettles(full && !run, cardRef);
  const colW = one ? w + reach[0] + reach[1] - (phone ? 6 : 24) : full ? w * 0.555 : w * 0.52, winH = typeof window === 'undefined' ? 800 : window.innerHeight;
  // (a phone: as big as the width gives, but no more than leaves the lines and the voice's box their room under it)
  const figH0 = Math.round(low ? ratio.low : phone ? Math.min(colW * ratio.phone, winH * 0.46) : tall ? Math.min(760 * R, colW * ratio.wide, avH * R * 0.5) : Math.max(full ? 180 : 210, Math.min(820 * R, colW * (full ? 0.9 : ratio.wide), run ? 9999 : figMax)));
  const figH = run && sameW(mem.w, w) && mem.fig ? mem.fig : figH0;
  useLayoutEffect(() => {
    const el = figRef.current; if (!el) return;
    const see = () => setFigW(x => (Math.abs(x - el.clientWidth) > 1 ? el.clientWidth : x));
    see();
    const ro = new ResizeObserver(see); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // (a computer, at rest: the picture as tall as leaves the whole board on the screen); looked at after every drawing: it settles at once (3 px)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = rootRef.current, sc = el?.closest('.steps-scroll') as HTMLElement | null;
    if (!el || !sc || run || tall || low) { if (figMax !== 9999) setFigMax(9999); return; }
    const card = cardRef.current, grid = rowRef.current, T = full && card ? cardRoom(card) : null;
    if (full && card && grid && T) {
      if (Math.abs(T - cardT) > 1 && T > 300) { setCardT(T); return; }
      const cs = getComputedStyle(card), kids = [...card.children] as HTMLElement[], end = kids[kids.length - 1], rest = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) + end.offsetTop + end.offsetHeight - kids[0].offsetTop - grid.offsetHeight;
      const row = Math.floor(T - rest), fig = row - (ctrlRef.current ? ctrlRef.current.offsetHeight + Math.ceil(8 * R) : 0);
      if (Math.abs(row - rowT) > 1 && row > 200) setRowT(row);
      if (Math.abs(fig - figMax) > 1 && fig > 180) setFigMax(fig);
      return;
    }
    const row = (numRef.current?.parentElement as HTMLElement | null)?.offsetHeight ?? figH, room = Math.floor((sc.clientHeight - parseFloat(getComputedStyle(sc).paddingBottom || '0')) - (el.offsetHeight - row) - 24);
    if (Math.abs(room - figMax) > 3 && room > 180) setFigMax(room);
  });
  // (a phone upright: the card reaches out to the screen's sides, as Volume's)
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!phone || !el) { setReach(r => (r[0] || r[1] ? [0, 0] : r)); return; }
    const fit = () => {
      const r = el.getBoundingClientRect(), k = el.offsetWidth ? r.width / el.offsetWidth : 1;
      const x = slidIn(el); // (it. 1139: the board may still be coming in from a side)
      const L = Math.max(0, Math.round((r.left - x - 8) / k)), R = Math.max(0, Math.round((window.innerWidth - HINT_STRIP - r.right + x) / k));
      setReach(p => (p[0] === L && p[1] === R ? p : [L, R]));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [phone, w]);
  useLayoutEffect(() => { if (!run && cardRef.current) { mem.aw = availableWidth ?? 0; mem.w = w; mem.fig = figH; mem.card = cardRef.current.offsetHeight; mem.row = rowT; } });
  // (the lines' room: as tall as the tallest tab's, so the controls under them never jump)
  const [numMin, setNumMin] = useState(() => (mem.numW === w ? mem.num : 0));
  const numW = useRef(w);
  useEffect(() => { if (numW.current !== w) { numW.current = w; setNumMin(0); mem.num = 0; } }, [w, mem]);
  useLayoutEffect(() => { const hh = numRef.current?.scrollHeight ?? 0; if (!run && hh > numMin) { setNumMin(hh); mem.numW = w; mem.num = hh; } }, [tab, run, numMin, w, enter, mem, numRef]);
  // the other tabs slide out while explaining, and back after
  const [gone, setGone] = useState(() => !run && mem.fromRun), [back] = useState(() => !run && mem.fromRun);
  useEffect(() => {
    let a = 0, b = 0;
    if (run) { mem.fromRun = true; a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGone(true)); }); }
    else { if (back) a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGone(false)); }); mem.fromRun = false; }
    mem.seen = true;
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); setBoardHold(false); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const tabGo = (i: number, on: boolean): CSSProperties => (gone && !on
    ? { transition: TAB_T, maxWidth: 0, paddingLeft: 0, paddingRight: 0, borderWidth: 0, marginLeft: '-0.375rem', opacity: 0, overflow: 'hidden', whiteSpace: 'nowrap', transform: `translateX(${i < tab ? -60 : 60}px) rotateY(${i < tab ? 60 : -60}deg)`, pointerEvents: 'none' }
    : { transition: TAB_T, maxWidth: '14rem' });
  // (a phone upright, a tab wrapped to a second row: it moves down while the picked tab's "Ex. n of 4" would sit over it)
  const tabsRef = useRef<HTMLDivElement>(null);
  const [row2, setRow2] = useState<{ ix: number[]; down: boolean }>({ ix: [], down: false });
  useLayoutEffect(() => {
    const box = tabsRef.current, cur = box?.querySelector<HTMLElement>(`[data-vo-tab="${tab}"]`);
    if (!phone || !box || !cur) { setRow2(o => (o.ix.length ? { ix: [], down: false } : o)); return; }
    const q = cur.getBoundingClientRect(), mid = (q.left + q.right) / 2;
    const r2 = [...box.querySelectorAll<HTMLElement>('[data-vo-tab]')].filter(el => el.getBoundingClientRect().top - parseFloat(el.style.marginTop || '0') > q.top + 6);
    setRow2({ ix: r2.map(el => Number(el.dataset.voTab)), down: r2.some(el => { const z = el.getBoundingClientRect(); return mid + 30 > z.left - 2 && mid - 30 < z.right + 2; }) });
  }, [phone, tab, w, reach]);
  // while explaining, and after "Done!", the figure goes up with the page only as far as the screen's top and stays there
  const screenH = typeof window === 'undefined' ? 800 : window.innerHeight;
  const own = typeof window !== 'undefined' && window.matchMedia(OWN_SCROLL).matches;
  const under = run && one && screenH - figH >= (low ? 190 : 240), beside = run && !one && figH + 24 < (own ? avH * R : screenH);
  useLayoutEffect(() => {
    const sc = under || beside ? rootRef.current?.closest<HTMLElement>('.steps-scroll') : null;
    if (!sc || own) return;
    sc.style.overflow = 'visible';
    return () => { sc.style.overflow = ''; };
  }, [under, beside, own]);
  // (it. 1031) a tablet held upright: the voice's box stands in the corner over the last lines — a line just written comes up from behind it
  useEffect(() => {
    if (!under || phone || low) return;
    const id = window.setTimeout(() => {
      const box = document.querySelector('[data-explain-box]')?.getBoundingClientRect(), l = [...(numRef.current?.children ?? [])][Math.min(f, lines.length - 1)]?.getBoundingClientRect(), sc = rootRef.current?.closest('.steps-scroll');
      if (!box || !l || l.bottom < box.top - 8 || l.right < box.left - 8) return;
      document.body.dataset.pageHeld = String(performance.now() + 2500);
      (own && sc ? sc : window).scrollBy({ top: l.bottom - box.top + 14, behavior: 'smooth' });
    }, 650);
    return () => window.clearTimeout(id);
  }, [f, under, phone, low, own, lines.length, numRef]);
  // (the lines come in one of three ways, never the same twice in a row)
  const [way, setWay] = useState(0);
  useLayoutEffect(() => { if (!enter) return; const x = [0, 1, 2].filter(v => v !== mem.line), v = x[Math.floor(Math.random() * x.length)]; mem.line = v; setWay(v); }, [enter, mem]);
  const tabCar = (phone || low) && tabs.length >= 4;
  // (it. 1062) a tab: in the row, or on the carousel (a phone, four or more: they would wrap)
  const tabBtn = (i: number, inCar = false) => {
    const [t, tc] = tabs[i];
    const on = tab === i;
            return <button key={t} type="button" data-vo-tab={i} onClick={() => { if (!run) onPick?.(i); }} disabled={run} aria-pressed={on} className={`relative ${inCar ? 'min-w-[3.4rem]' : ''} ${run ? '' : 'cursor-pointer hover:text-white'} rounded-[0.6rem] border px-2.5 py-1 font-black ${/\d|²|\(/.test(t) ? 'tracking-[0.03em]' : 'uppercase tracking-[0.1em]'} ${low ? 'text-[0.7rem]' : tall ? 'text-[0.7rem]' : wn > 1000 ? 'text-[0.85rem] px-4 py-1.5' : 'text-[0.75rem] px-3 py-1'} ${on ? 'text-white' : 'text-slate-400 border-slate-700'}`}
              style={{ ...(on ? { borderColor: tc, borderRadius: '1.1rem', transform: 'translateY(-3px) rotateX(0deg) scale(1.04)', animation: 'voTabArc 1.2s cubic-bezier(.3,.7,.3,1) both', background: `linear-gradient(180deg, color-mix(in srgb, ${tc} 42%, #1b2330), color-mix(in srgb, ${tc} 22%, #141a22))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.12), 0 4px 0 color-mix(in srgb, ${tc} 55%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` } : { transform: 'rotateX(28deg)', background: 'linear-gradient(180deg,#273241,#161d27)', boxShadow: '0 4px 0 #0a0e13, 0 6px 3px rgba(0,0,0,.4)' }), ...(inCar ? { transition: TAB_T } : tabGo(i, on)), ...(row2.ix.includes(i) ? { marginTop: row2.down ? 14 : 0 } : {}) }}>{t}{on && (
              <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-full mt-[7px] -translate-x-1/2 whitespace-nowrap font-black normal-case tracking-[0.06em] ${low || phone ? 'text-[0.55rem]' : 'text-[0.62rem]'}`} style={{ color: `color-mix(in srgb, ${tc} 75%, white)` }}>{low || phone ? 'Ex.' : 'Example'} {i + 1} of {tabs.length}</span>
            )}</button>;
  };
  // (it. 1146) a computer: the lines a little further apart when the window is high, the room of the voice's box left under them
  const roomRow = run ? mem.row : rowT, airy = `${Math.max(avH < 760 ? 0.25 : 0.5, Math.min(1.05, (roomRow / R / 16 - 12 - lines.length * 2.15) / lines.length)).toFixed(2)}rem`;
  const phoneRest = phone && !run, shown = run ? f : 99;
  const line = (x: ShLine, i: number) => (
    <span key={`${tab}-${x.id ?? i}-${enter}`} data-vo-line={x.id} data-wand-answer={x.answer ? '' : undefined}
      className={`text-balance max-w-full transition-all duration-500 ${x.big ? `${one ? 'self-center' : 'self-start'} my-1 rounded-[14px] border ${low ? 'px-2.5 py-0.5 text-[0.86rem]' : phone ? 'px-3 py-1 text-[0.98rem]' : 'px-4 py-1.5'} ${!low && !phone ? (one ? 'text-[1.2rem]' : wn < 800 ? 'text-[0.95rem] px-3!' : wn < 1000 ? 'text-[1.02rem]' : wn < 1150 ? 'text-[1.08rem]' : wn < 1300 ? 'text-[1.2rem]' : 'text-[1.4rem]') : ''} font-bold text-white` : ''}`}
      style={{ opacity: i <= shown ? 1 : 0, transform: i <= shown ? 'none' : 'translateY(6px) perspective(500px) rotateX(-40deg)', ...(x.big ? box3(c) : {}), ...(!run && enter ? { animation: `${['voLineIn', 'voLineInL', 'voLineInT'][way]} 1.4s ${(0.15 + i * 0.09).toFixed(2)}s cubic-bezier(.5,.05,.3,1) both` } : {}) }}>
      {x.head ? <><span className="font-black" style={{ color: x.c }}>{x.head}{/\?$/.test(`${x.head}`) ? '' : ':'}</span> <span className="text-zinc-300">{x.l}</span></>
        : <>{x.k && <span className="font-extrabold mr-[0.45em] text-[0.9em] whitespace-nowrap" style={{ color: x.kc ?? '#bae6fd' }}>{radText(x.k)}:</span>}{x.l}</>}
    </span>
  );
  return (
    <div ref={rootRef} data-vo-full={full ? '' : undefined} data-say-left data-say-wand className={`flex flex-col items-center gap-2 pb-4 ${phone ? 'pt-3' : 'pt-4'} desk:pt-[26px] desk:pb-3`} style={{ width: w, ...(full ? { marginInline: -Math.max(0, (w - (availableWidth ?? 1000) * R + 16) / 2) } : {}), paddingBottom: under && !phone && !low ? 200 : undefined }}>
      <div ref={cardRef} data-vo-board data-draw-here data-tour-avoid style={{ minHeight: run && !under && sameW(mem.w, w) && mem.card ? mem.card : full && !run && cardT ? cardT : undefined, ...(reach[0] || reach[1] ? { marginLeft: -reach[0], marginRight: -reach[1], width: 'auto', alignSelf: 'stretch' } : {}) }}
        className={`${reach[0] || reach[1] ? '' : 'w-full'} rounded-[1.3rem] border border-[#5a2a36] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] shadow-[0_3px_0_#9b3a4c,0_6px_0_#843042,0_9px_0_#6c2637,0_12px_0_#541d2b,0_15px_0_#3d1520,0_30px_48px_rgba(0,0,0,0.55)] ${low ? 'p-2' : 'p-3'}`}>
        {top}
        {cards && !run && <CardCarousel items={cards} ix={tab} onPick={i => onPick?.(i)} small={tall || low} />}
        {/* (explaining: the picked case alone, raised, in the middle) */}
        {cards && run && <div className="flex justify-center mb-3 pb-1"><span data-sh-case className={`rounded-[1.1rem] border px-4 py-1.5 font-black uppercase tracking-[0.1em] text-white ${low ? 'text-[0.62rem]' : tall ? 'text-[0.72rem]' : 'text-[0.85rem]'}`} style={{ borderColor: c, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 42%, #1b2330), color-mix(in srgb, ${c} 22%, #141a22))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.12), 0 4px 0 color-mix(in srgb, ${c} 55%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` }}>{cards[tab]?.name}</span></div>}
        {tabs.length > 0 && !tabCar && <div ref={tabsRef} data-vo-tabs className={`flex flex-wrap items-center justify-center gap-1.5 ${phone ? 'gap-y-1.5' : 'gap-y-5'} mb-2 pb-4`} style={{ perspective: 600 }}>
          {tabs.map((_, i) => tabBtn(i))}
        </div>}
        {tabCar && <ShapeCarousel order={tabs.map((_, i) => i)} cur={tab} onPick={i => { if (!run) onPick?.(i); }} render={(i) => tabBtn(i, true)} show={3} gone={gone} locked={run} small gap={6} sizeKey={`${low}-${phone}-${tabs.length}`} />}
        <div ref={rowRef} style={{ overflowX: 'clip', minHeight: full ? (run ? (sameW(mem.w, w) ? mem.row : 0) : rowT) || undefined : undefined }} className={`${phone ? '-mx-2.5 px-2.5' : ''} ${under ? 'flex flex-col' : 'grid'} ${full ? 'items-start' : 'items-center'} gap-3 ${one ? 'grid-cols-1' : full ? 'grid-cols-[minmax(0,1.27fr)_minmax(0,1fr)] gap-x-6!' : 'grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]'}`}>
          <div data-stick-fig={under ? '' : undefined} className="min-w-0 mx-auto w-full flex flex-col items-center gap-2" style={{ position: under || beside ? 'sticky' : 'relative', top: beside ? 8 : under ? 0 : undefined, bottom: beside ? 8 : undefined, zIndex: 2 }}>
            {/* (the lines pass behind it) */}
            {under && <i aria-hidden="true" className="absolute inset-x-0 top-0 -bottom-3 -z-10" style={{ background: 'linear-gradient(180deg, #10151c calc(100% - 14px), transparent)' }} />}
            <div ref={figRef} data-wand-zone="figure" className={phone ? 'self-stretch -mx-2.5' : 'w-full'} style={{ height: figH }}>{figW > 0 && figure(figW, figH, look)}</div>
            {phoneRest && <div className="w-full">{ctrls(look)}</div>}
            {/* (it. 1146) a computer: the controls under the picture they move, the lines have their own column to its foot */}
            {full && !run && <div ref={ctrlRef} className="w-full flex justify-center">{ctrls(look)}</div>}
          </div>
          {/* (beside the figure: from the top — what is left under the lines is the voice box's place) */}
          <div ref={numRef} data-vo-num data-wand-zone="lines" aria-live="polite" className={`px-2 max-w-full flex flex-col font-semibold text-zinc-200 min-h-[6rem] tabular-nums ${one ? `items-center text-center gap-1.5 ${low ? 'text-[0.8rem]' : phone ? 'text-[0.92rem]' : 'text-[1.3rem] gap-2.5'}` : `self-start ${wn < 800 ? 'text-[0.86rem]' : wn < 1000 ? 'text-[0.95rem]' : wn < 1150 ? 'text-[1rem]' : wn < 1300 ? 'text-[1.12rem]' : 'text-[1.36rem]'} ${avH < 760 ? 'gap-1' : 'gap-2.5'}`}`}
            style={{ fontFamily: 'Inter, system-ui, sans-serif', ...(full ? { rowGap: airy } : {}), ...(!run && numMin && one ? { minHeight: numMin } : {}) }}>
            {lines.map(line)}
          </div>
        </div>
        {!run && !phoneRest && !full && <div className="mt-2">{ctrls(look)}</div>}
      </div>
    </div>
  );
}
