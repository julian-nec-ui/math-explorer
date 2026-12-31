"use client";

// (it. 950, Julian — mock-up "Volume board", 1466ad8a) Volume of cylinders, cones and spheres, grade 8 (8.G.9). N1 is a
// seed (New Numbers: new shapes every time). Explain to Me goes through four examples (Julian: 3–4, random): 1. the whole
// story — the cylinder (the base, then filled layer by layer), the cone poured into it (a third), the sphere in a cylinder
// 2r high (two thirds); 2. another cylinder; 3. another cone; 4. another sphere; (it. 951) 5. a cube; 6. a square pyramid.
// Five 3D tabs over the shape (a tab picked by hand: the shape to turn, its controls, "How it is built" animated with
// voice), the formulas beside it (under it on a phone held upright), line by line
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { isLowBoard, isUpright, useBoardWidth } from '../grade4/boardSize';
import { VolFig, type VolT } from './volGeo';
import { setBoardHold } from '../../explorer/boardHold';
import { PYR_BASES, pyrBaseIx, setPyrBaseIx, type PyrBase } from './pyrBases';
import { PyrCarousel, pyrRowH } from './PyrCarousel';
import { ShapeCarousel } from './ShapeCarousel';
import { LinesScroll } from './LinesScroll';
import { CalcWindow, VOICE_ROOM, isHand, useCloseCalc } from './CalcWindow';
import { remK } from '../../math/remK';
import { cardRoom, isRoomy, roomW, useSettles } from './fullWindow';
import { VolSpin } from './VolSpin';
import { VO_COL, turnStart, type BFrame, type TriAnchors, type Turn } from './volSpace';
import { VolSpinControls } from './VolSpinControls';
import { TriIcon, TriBig, flyTri, type TriSpec } from './TriFly';
import { VolBuild } from './volPlay';
import { OWN_SCROLL } from '../../explorer/stickFig';
import { FigStrip, HINT_STRIP, slidIn } from '../../explorer/PageScrollHint';
import { radText } from './pyGeo';
import { areaExamples } from './areaLines';
import { NET_COL, mixTurn, netAt, netOf } from './solNets';
import { NetCtrl } from './NetCtrl';
import { useAsks } from '../../draw/asked';
import { type Ex, examplesOf } from './volExamples';
import { type Line } from './volWords';
import { TABS, valsOf, FR_BASES, frPyr, linesOf } from './volLines';
import { areaLinesOf, AREA_SHOW } from './areaWork';
import { type St, tabState } from './volState';
import { explainVolume } from './volScript';
import { SolidTree } from './SolidTree';
import { KeyIcon } from '../../ui/KeyIcon';
import { comeIn, pickFresh, slideAway } from './volEnter';
// (it. 953, Julian) the Volume line in a raised 3D box, tinted in the shape's colour, sharp (little blur)
const box3 = (c: string) => ({ borderColor: `color-mix(in srgb, ${c} 45%, #3b4a5c)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 16%, #222c39), color-mix(in srgb, ${c} 8%, #131a23))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.08), 0 4px 0 color-mix(in srgb, ${c} 40%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` });
// (it. 953, Julian: a shape picked, the board 5–6 px under the Explain to Me band and all on the screen, no scrolling)
const NEX = 8;
// (it. 1094) the sizes the lines are tried at, the biggest that fits; from PAIR on, the short ones also stand side by side
const KS = [1.3, 1.23, 1.16, 1.08, 1, 0.94, 1, 0.94, 0.88, 0.82, 0.77, 0.72], PAIR = 6;
// (it. 1057) the order the carousel shows them in: each frustum right after the shape it is cut from
const TAB_ORDER = [0, 1, 5, 2, 3, 4, 6];

// (it. 959, Julian) the shape picked last: the board is made again for Explain to Me, New Numbers, Stop and « » — it
// stays on that shape (it used to go back to the cylinder every time)
let lastTab: VolT = 0;
let frBaseIx = 0;
// (it. 960, Julian) the board keeps its size while explaining: the picture's height and the card's height seen at rest
// (at this width) are kept for the explanation; `seen`: a board was shown before (New Numbers / Stop make it again —
// the shape then comes in with one of its ways); `fromRun`: the last one was explaining (the tabs come back)
const mem = { w: 0, aw: 0, fig: 0, card: 0, col: 0, numW: 0, num: 0, hand: 0, keys: 0 };
// (it. 1011) the same width but for a scroll bar's: else the bar came, the width no longer matched, the board grew short,
// the bar went, it matched again… — the pyramid shook, up and down, at every frame
const sameW = (a: number, b: number) => Math.abs(a - b) <= 20;
let seen = false, fromRun = false;
// (it. 953) never the same way twice in a row — kept across the board being made again
const lastFig = { tab: [-1, -1, -1, -1, -1], prev: -1 };

const lastLine = { tab: [-1, -1, -1, -1, -1], prev: -1 };

export default function VolumeBoard(p: BoardProps): ReactElement { return <SolidsBoard {...p} />; }
// (it. 1027) one board for Volume and for Areas of solids (`area`): the same tabs, figure, controls, wand and hold
export function SolidsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight, area = false }: BoardProps & { area?: boolean }): ReactElement {
  const exs = useMemo(() => (area ? areaExamples : examplesOf)(numberValue(num1)), [num1, area]);
  const tall = isUpright(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — a smaller shape, small words)
  const low = isLowBoard(tall, availableWidth);
  const w0 = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  // (a phone held sideways: all the width there is beside the buttons — the page may scroll down a little)
  // (Julian, it. 951: the board 40% bigger on desktop and tablet, the phone as it is) a wide screen / a tablet held
  // upright: all the width there is (up to 1500px on desktop); a phone: as before
  const phone = tall && (availableWidth ?? 0) < 420;
  // (it. 1137) a finger's screen: the keys right by the shape, the sums only while it explains and after (CalcWindow)
  const hand = isHand();
  // (it. 972) the card's reach to the screen's edges on a phone (see below)
  const [reach, setReach] = useState<[number, number]>([0, 0]);
  const [sideW, setSideW] = useState(0);
  useLayoutEffect(() => {
    const fit = () => {
      const m = document.querySelector('[role="switch"][aria-label*="mode ("]')?.getBoundingClientRect(), p = document.querySelector('[data-panel]')?.getBoundingClientRect();
      if (m && p && m.width) setSideW(Math.floor(p.width - 2 * (m.left - p.left)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [availableWidth]);
  // (it. 1097, Julian: "widen it until it lines up with the Learning button, the same room at the right") `sideW`: from the left edge of the
  // Learning key's row to as far from the right edge of the panel, measured — a computer and a tablet, on any width. The board is wider than its
  // frame then (`out` on each side, taken back by its margins)
  // (it. 1098: Julian's Chrome writes at 22px, not 16 — the window came out 1427px of 2006 there) `R`: how much bigger the browser's letters are.
  // `availableWidth` is counted at 16px; the board's own px (the row of bases, the picture's column …) grow by it, and `wn` is the width at 16px
  const R = low || phone ? 1 : remK();
  const roomy = !tall && !low && isRoomy(), own0 = (availableWidth ?? 1000) * R - 16, lined = !low && !phone && sideW > own0 && sideW - own0 < 60 * R;
  const wNow = low ? Math.max(w0, (availableWidth ?? 640) - 16) : phone ? w0 : roomy ? roomW(availableWidth ?? 1000, R) : lined ? sideW : Math.max(w0, own0);
  // (it. 1015) the board keeps the width it had while explaining and after "Done!": the bar coming at the end left less
  // height, and on a phone the whole board fell from 340 to 200 px (a turned screen changes `availableWidth`: then anew)
  const held = useRef(false);
  const w = held.current && mem.w && sameW(mem.aw, availableWidth ?? 0) ? mem.w : wNow;
  const wn = w / R;
  const out = !low && !phone && w > own0 ? (w - own0) / 2 : 0;
  // (it. 951, Julian) a tab picked by hand: the shape in real 3D, to grab and turn
  // (it. 1109) where each solid starts: a frustum's by its numbers too, so no point of it stands on an edge
  const home = (t: VolT, p: PyrBase): Turn => { if (t !== 6) return turnStart(t, p); const x = exs[7], F = frPyr(p, x); return turnStart(6, p, { a: F.a, b: F.b, h: x.h, py: F.py }); };
  const [turn, setTurn] = useState<Turn>(() => home(lastTab, lastTab === 6 ? FR_BASES[frBaseIx] : PYR_BASES[area ? 0 : pyrBaseIx()]));
  // (it. 993) where the pyramid's right triangles are on the screen (TriFly)
  const anchors = useRef<TriAnchors | null>(null);
  // (it. 951) "How it is built": the frame being drawn (null: the shape itself)
  const [frame, setFrame] = useState<BFrame | null>(null);
  const [S, setS] = useState<St>(() => tabState(lastTab, area));
  // (it. 1027) how far the solid is open, by hand
  const [net, setNet] = useState(0);
  // (it. 964) the pyramid's base (kept when the board is made again)
  const [pbIx, setPbIx] = useState(pyrBaseIx);
  // (it. 1059) the pyramid frustum's base, on its own carousel (kept when the board is made again)
  const [frIx, setFrIx] = useState(() => frBaseIx);
  const baseFor = (t: VolT): PyrBase => (t === 6 ? FR_BASES[frIx] : PYR_BASES[area ? 0 : pbIx]);
  const pb = baseFor(S.t);
  const numRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<St>) => setS(s => ({ ...s, ...p }));

  // (it. 962, Julian) Explain to Me: each line drawn (from its top / its centre outwards) right after the voice names it
  const [reveal, setReveal] = useState<Record<string, number>>({});
  // (it. 1003, Julian) the right triangles taken out to their formulas, big, and staying there (false: still flying)
  const [tris, setTris] = useState<Record<string, boolean>>({});
  const picked = () => lastTab; // (read when the explanation starts, not when it is asked for)
  // (it. 1137) `over`: explained to the end — on a finger's screen the shape and its keys work again then, the sums staying
  const [over, setOver] = useState(false), [netBy, setNetBy] = useState(false);
  const lookNow = useRef<Turn | null>(null);
  useEffect(() => explainVolume({ run, setReveal, cardRef, onStatus, numRef, area, picked, exs, setS, set, setTris, flyTo, pb, onDone: () => { if (hand) { if (lookNow.current) setTurn(lookNow.current); setOver(true); } onDone(); } }), [run]); // eslint-disable-line react-hooks/exhaustive-deps -- (remounted for every run)

  useAsks(area ? 'areas' : 'volume', S.t);
  const e: Ex = exs[S.ex], r = e.r, h = S.t === 2 ? 2 * e.r : e.h;
  // (it. 1059) the pyramid frustum's own numbers on its base
  const f6 = !area && S.t === 6 ? frPyr(pb, e) : null, A6 = f6 ? f6.a : e.a, B6 = f6 ? f6.b : e.b, K6 = f6 ? f6.py : e.py;
  // (Julian) as big as it fits: the shape's box from the board's width (and, sideways, the screen's height)
  const avH = availableHeight ?? 800;
  // (it. 1093, Julian: "the pyramid is pointed: it can go up, beside the bases; it is fine if it passes behind an arrow") a computer, the row of
  // bases shown: the picture starts as high as that row, so it is as big as the other shapes' and the board as high as theirs
  // (it. 1104, Julian: "only the text moves; the rest stays") a tablet held upright (its window scrolls by itself): the whole board on the screen, the
  // picture over the lines, two on a row under it, then the sliders and the keys; the lines move where they do not fit
  const stack = tall && !phone && typeof window !== 'undefined' && window.matchMedia(OWN_SCROLL).matches;
  const lift = !area && (S.t === 4 || S.t === 6) && S.sel && !run && !tall && !low && wn >= 800 ? Math.round(pyrRowH(false) * R) + 8 : 0;
  // (a smaller one: the picture at the left, the bases at its right — the lines have the room of that row too)
  const liftS = stack && wn < 880 && !area && (S.t === 4 || S.t === 6) && S.sel && !run ? Math.round(pyrRowH(false) * R) + 8 : 0;
  // (the lines beside the picture: each starts at the left and fills its row before it goes down to the next)
  const fill = !hand && !!S.sel && !run && !low && (stack || (!tall && wn >= 800));
  // (it. 1094, Julian: "the window down to 5px from the edge, its 3D steps too, and everything in it, no scrolling") a computer: `cardT`, how high
  // the card is then; `rowT`, what is left in it for the picture and the lines. The lines as big as they fit (`KS`), and with the bases shown
  // they start up beside them: all of them at the right of the cards where that is wide enough (`beBase`), else the first ones there (`up`)
  const full = (!tall && !low) || stack, kept = !!run || !S.sel;
  const [cardT, setCardT] = useState(0), [rowT, setRowT] = useState(0);
  const inner = w - 2 - 24 * R, CARDS = 188 * R, right = inner / 2 - CARDS, beBase = lift > 0 && right >= 868 * R;
  const split = lift > 0 && !beBase && right >= 280 * R;
  const fitKey = `${w}|${S.t}|${S.ex}|${pb.id}|${num1}|${cardT}|${area}`, k0 = stack ? PAIR : Math.max(0, KS.findIndex(k => k <= (wn >= 2200 ? 1.3 : wn >= 1900 ? 1.16 : wn >= 1600 ? 1.08 : 1)));
  const [fitS, setFitS] = useState<{ key: string; k: number; up: number; more?: 1 | 2 | 3; swap?: boolean }>({ key: '', k: 0, up: -1 });
  const ft = fitS.key === fitKey ? fitS : { key: fitKey, k: k0, up: -1 }, tk = fill ? KS[ft.k] : 1, pair = fill && (stack || ft.k >= PAIR);
  // (it. 1097, Julian: "use the width again, so that no scrolling is needed") two lines on a row: the picture takes the width it needs (its
  // height decides it), the lines have all the rest. `figCol`: that width (0: half and half); kept while explaining. `upL`: where the lines
  // beside the bases start, from the left of their own column
  const figCol = stack ? 0 : pair && rowT ? Math.round(Math.min(inner / 2 - 6 * R, ft.more ? inner * 0.4 : inner, Math.max(320 * R, (rowT + lift) * 1.3))) : kept && sameW(mem.w, w) ? mem.col : 0;
  const upL = Math.max(0, Math.round(inner / 2 + CARDS - (figCol ? figCol + 12 * R : inner / 2 + 6 * R)));
  // (it. 1103, Julian) `rise`: the lines beside the bases start that much over them, the first in line with "Example n of 8" under the tab — more
  // of them stand there, where nothing moves
  const rise = split ? Math.round(34.5 * R - 16.8 + 0.75 * (wn < 1000 ? 0.95 : wn < 1150 ? 1 : 1.1) * tk * 16 * R) : 0;
  // (the rest of the words of a tablet too — the tabs, "Example", the bases' names, the degrees —: 12px and more, sizes of their own; a phone's as
  // they were)
  // (it. 1095, Julian: "not at the limit") never under `minPx` (a finger's screen: 15px; a computer: 14.4, its window under 830px high: 13.5). (it. 1096, Julian: "only the text to move") past it, `more` = 2: the lines closer
  // together; 3: they move in their own room (LinesScroll), from under the tabs down to the sliders; the page itself stays still. (1: two on a
  // row, their little triangles lower)
  const minPx = wn < 1200 || (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) ? 14.9 : typeof window !== 'undefined' && window.innerHeight < 830 * R ? 13.5 : 14.3;
  const baseRem = stack ? 1.12 : wn < 1000 ? 0.95 : wn < 1150 ? 1 : 1.1, kEnd = KS.reduce((m, k, i) => (k * baseRem * 16 * R >= minPx ? i : m), 0);
  const textRef = useRef<HTMLDivElement>(null), upRef = useRef<HTMLDivElement>(null), rolls = fill && ft.more === 3 && rowT > 0;
  // (a phone held upright, a shape picked by hand: as big as the width allows — the page may scroll a little; while
  // explaining, it keeps to the screen's height, for the balloon under it)
  // (the picture's most on a computer, a shape picked: what the scrolling area leaves once the rest of the board is counted —
  // measured, so it fits whatever the screen)
  const rootRef = useRef<HTMLDivElement>(null);
  const cardH = (): number => { const c = cardRef.current, i = innerRef.current; if (!c || !i) return 0; const q = getComputedStyle(c); return i.offsetHeight + parseFloat(q.paddingTop) + parseFloat(q.paddingBottom) + parseFloat(q.borderTopWidth) + parseFloat(q.borderBottomWidth); };
  const [figMax, setFigMax] = useState(9999);
  // (it. 1104) upright: the picture takes what the lines leave (`textH`), never under `figLeast`
  const [textH, setTextH] = useState(0), figLeast = Math.round((typeof window === 'undefined' ? 1000 : window.innerHeight) * (!area && (S.t === 4 || S.t === 6) ? 0.225 : 0.27)), under0 = 12 * R - liftS, spare = 24 * R; // (`spare`: a little less than that rather than a bar for a few px)
  const figH0 = Math.round(stack && fill && rowT ? rolls ? figLeast : Math.max(figLeast - spare, Math.min(760 * R, liftS ? w * 0.39 : w * 0.95, rowT - under0 - 8 * R - textH)) : tall && !phone ? Math.min(760, w * 0.95, avH * 0.52) : tall ? (S.sel && !run ? Math.min((w + reach[0] + reach[1]) * 0.98, (typeof window === 'undefined' ? 760 : window.innerHeight) * 0.46) : Math.max(160, Math.min(350, w, avH - 380))) : low ? (S.sel && !run ? 210 : Math.max(150, Math.min(230, avH - 70))) : Math.max(S.sel && !run ? 180 : 260, Math.min(full ? 1100 * R : 806, w * 0.64, S.sel && !run ? figMax : 9999))); // (it. 953, Julian: the shape 30% bigger on a computer — was 620 / 0.48)
  // (it. 1137) by hand: what the screen has left once the tabs and the keys are counted (`handH`, measured), never too small
  const [handH, setHandH] = useState(() => mem.hand);
  // (it. 1015, Julian: "the shape never shrinks") the size it had stays — while explaining and after "Done!" (not only
  // while running: at the end it fell to 160 px on a phone, then jumped back)
  held.current = kept;
  // (upright, explaining: its own size, as before — not the one that made room for the lines at rest)
  const figH = kept && (!stack || hand) && sameW(mem.w, w) && mem.fig ? mem.fig : hand && handH ? handH : figH0;
  // (it. 960) the layout of the board at rest, kept while explaining
  const lay = (S.sel && !run) || !!run;
  useLayoutEffect(() => {
    const el = rootRef.current, sc = el?.closest('.steps-scroll') as HTMLElement | null;
    if (!el || !sc || !S.sel || run || tall || low || hand) { if (figMax !== 9999) setFigMax(9999); return; }
    // (the rest of the board = all but the row of the picture and the formulas — the taller of the two sets that row)
    const row = (numRef.current?.parentElement as HTMLElement | null)?.offsetHeight ?? figH;
    const rest = el.offsetHeight - (cardRef.current?.offsetHeight ?? 0) + cardH() - row, room = Math.floor((sc.clientHeight - parseFloat(getComputedStyle(sc).paddingBottom || '0')) - rest - 16);
    // (it. 1059: the formulas beside it taller than that — a frustum on a picked base —: the picture may be as tall as they are,
    // nothing grows)
    const want = full ? (rowT ? Math.min(rowT + lift, figCol ? Math.round(figCol / 1.25) : 9999) : figMax) : Math.max(room, Math.min(806, numRef.current?.scrollHeight ?? 0));
    if (Math.abs(want - figMax) > (full ? 1 : 3) && want > 180) setFigMax(want);
  }, [S.sel, run, tall, low, figH, figMax, w, avH, S.t, lift, full, rowT, figCol]);
  // (after every drawing: each step measures what the one before made; it stops when all fits)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const c = cardRef.current, g = gridRef.current, T = c && cardRoom(c);
    if (!full || !fill || !c || !g || !T) return;
    if (Math.abs(T - cardT) > 1 && T > 300) { setCardT(T); return; }
    // (which lines fit beside the bases: counted once, with all that could be there)
    if (split && ft.up < 0 && upRef.current) {
      // (by their places in the layout: they may be on their way in, moved and squeezed)
      const kids = [...upRef.current.children] as HTMLElement[], top = kids[0]?.offsetTop ?? 0;
      const n = kids.findIndex(x => x.offsetTop + x.offsetHeight - top > lift + rise - 4);
      const up = n < 0 ? kids.length : n;
      // (the lines are to move: the big formula — Volume — must not: it goes up, right after what the shape is)
      if (ft.more === 3 && !ft.swap && bigAt >= up) { setFitS({ ...ft, swap: true }); return; }
      setFitS({ ...ft, up }); return;
    }
    const row = Math.floor(T - (cardH() - g.offsetHeight)), lines = textRef.current?.offsetHeight ?? 0, need = lines + (stack ? figLeast - spare + under0 + 8 * R : 0);
    if (stack && Math.abs(lines - textH) > 1) setTextH(lines);
    if (need > (beBase ? row + lift : row) && ft.k < kEnd) { setFitS({ key: fitKey, k: ft.k + 1, up: -1, more: ft.k + 1 >= PAIR ? 1 : undefined }); return; }
    if (need > (beBase ? row + lift : row) && (ft.more ?? 1) < 3) { setFitS({ ...ft, up: -1, more: (ft.more ?? 1) < 2 ? 2 : 3 }); return; }
    if (Math.abs(row - rowT) > 1 && row > 0 && row + lift > 180) setRowT(row);
  });
  const L = area ? areaLinesOf(S.t, e) : S.sel ? linesOf(S.t >= 3 ? S.ex : S.t + 1, e, true, S.t, pb) : linesOf(S.one && S.t < 3 ? S.t + 1 : S.ex, e, true, S.t, pb);
  const bigAt = L.findIndex(x => x.big); // (the big formula's place)
  // (Julian) the tabs work by hand too, when nothing is being explained
  // (it. 953, Julian: a tab change was too sudden) the new shape comes in one of three ways, picked at random — it spins
  // half a turn into its start, rises from below growing, or turns in like a page (all drawn in 2D / SVG: nothing 3D
  // for a phone); its lines come one after the other
  // (it. 958, Julian) the figure has 6 ways now: 0 half a turn in, 1 rise, 2 page-turn (as before), 3 a swing one way
  // and back, 4 the other way and back, 5 a tilt of about 35° in space and back; the lines keep their 3
  const [enter, setEnter] = useState<{ n: number; v: number; lv: 0 | 1 | 2 }>({ n: 0, v: 1, lv: 0 });
  const spinIn = useRef(0);
  // (it. 1093, Julian: "the shape must not be there all of a sudden") the one before slides away and fades as the new one slides in, from the
  // side it stands on in the row: a copy of its picture, for a moment, where it was
  const tap = useRef([0, 0, 0]);
  const [apart, setApart] = useState(false), panelOf = useRef<HTMLDivElement | null>(null), viewOf = useRef<HTMLDivElement | null>(null); // (it. 1201) « Take it apart »
  const figBox = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null), side0 = useRef(1);
  const leave = (dir: number) => {
    side0.current = dir;
    slideAway(figBox.current, ghost.current, dir);
  };
  const pick = (t: VolT) => {
    if (run) return;
    if (t !== S.t) leave(area ? Math.sign(t - S.t) : Math.sign(TAB_ORDER.indexOf(t) - TAB_ORDER.indexOf(S.t)));
    lastTab = t;
    setFrame(null); setNet(0); setS(tabState(t, area));
    animateIn(t, baseFor(t));
  };
  // the shape comes in one of its ways (a tab picked, or the board made again by New Numbers / Stop)
  const animateIn = (t: VolT, p: PyrBase = pb) => {
    const v = pickFresh(lastFig, t, 6), st = home(t, p), lv = pickFresh(lastLine, t) as 0 | 1 | 2;
    // (the lines too, at random: round the right corner, the left one, or down from the top edge)
    setEnter(o => ({ n: o.n + 1, v, lv }));
    comeIn(v, st, setTurn, spinIn);
  };
  useEffect(() => () => cancelAnimationFrame(spinIn.current), []);
  // (it. 960, Julian) explaining: the other tabs slide out to their sides, the picked one alone in the middle; made again
  // at rest after an explanation: they slide back in. The board made again (New Numbers, Stop): the shape comes in anew
  const [gone, setGone] = useState(() => !run && fromRun);
  // (read once, as the board is made: React may run the effect below twice in development)
  const [back] = useState(() => !run && fromRun), [wasSeen] = useState(() => seen);
  useEffect(() => {
    let a = 0, b = 0;
    // (fromRun is set here, not when this board goes: the next board reads it as it is made, before this one is gone)
    if (run) { fromRun = true; a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGone(true)); }); }
    else {
      if (back) a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setGone(false)); });
      if (wasSeen) animateIn(lastTab, pb);
    }
    seen = true;
    if (!run) fromRun = false;
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); setBoardHold(false); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // (it. 960) a tab while explaining: gone to its side (narrowed to nothing, faded), the picked one left in the middle
  const TAB_T = 'transform 1100ms cubic-bezier(.2,.8,.2,1), box-shadow 1100ms, background 1100ms, color 1100ms, border-color 1100ms, border-radius 1100ms, max-width 1200ms cubic-bezier(.45,0,.25,1), padding 1200ms cubic-bezier(.45,0,.25,1), margin 1200ms cubic-bezier(.45,0,.25,1), border-width 1200ms, opacity 900ms ease';
  // (it. 1057: the tabs going out to their sides is ShapeCarousel's `gone` now)
  // (it. 964, Julian) while a build needs room (the pyramid's sides lying flat, the pieces taken out of the box): the
  // formulas slide out to the right, the picture moves to the middle of the board
  // (it. 1027) the net: opened by hand (`net`), or by Explain to Me part by part (`reveal`)
  const netFn = useMemo(() => (area ? netOf(S.t, r, h, e.a, S.t === 4 ? pb : undefined) : null), [area, S.t, r, h, e.a, pb]);
  const opened = netFn && ((S.sel && !run) || (over && hand && netBy) ? (net > 0.001 ? netFn(netAt(S.t, net)) : null)
    : (reveal.lid ?? 0) > 0 || (reveal.roll ?? 0) > 0 || (reveal.d0 ?? 0) > 0 ? netFn({ ...reveal, h: reveal.h2 ?? 0 }) : null);
  const openTo = (u: number) => {
    const u0 = over && !netBy ? (opened ? 1 : 0) : net;
    const at = netFn?.(netAt(S.t, u))?.look, was = netFn?.(netAt(S.t, u0))?.look, st = home(S.t, pb);
    setNet(u); setNetBy(true);
    // (it turns to be seen best as it opens, and back as it closes; turned by hand meanwhile, it goes on from there)
    if (at) { const d = at.k - (was?.k ?? 0), to = d > 0 ? at.turn : st, left = d > 0 ? 1 - (was?.k ?? 0) : was?.k ?? 0, q = left > 0.001 ? Math.min(1, Math.abs(d) / left) : 1; setTurn(o => mixTurn(o, to, q)); }
  };
  lookNow.current = area && opened?.look ? mixTurn(home(S.t, pb), opened.look.turn, opened.look.k) : home(S.t, pb);
  const wide = !!frame?.wide;
  const gridRef = useRef<HTMLDivElement>(null), figColRef = useRef<HTMLDivElement>(null);
  const [wideT, setWideT] = useState('none');
  useLayoutEffect(() => {
    const g = gridRef.current, f = figColRef.current;
    if (!wide || !g || !f) { setWideT('none'); return; }
    const gr = g.getBoundingClientRect(), fr = f.getBoundingClientRect();
    const cur = new DOMMatrix(getComputedStyle(f).transform === 'none' ? undefined : getComputedStyle(f).transform);
    const fx = fr.left - cur.e, fw = fr.width / (cur.a || 1);
    // (it. 965: no growing here — the picture itself zooms back in as the sides rise; only moved to the middle)
    const dx = gr.left + gr.width / 2 - (fx + fw / 2), sc = 1;
    setWideT(Math.abs(dx) < 2 && sc < 1.02 ? 'none' : `translateX(${dx.toFixed(0)}px) scale(${sc.toFixed(3)})`);
  }, [wide, w]);
  const wideNum: CSSProperties = { transition: 'transform 1s cubic-bezier(.45,0,.25,1), opacity .7s', ...(wide && !tall ? { transform: 'translateX(70%)', opacity: 0, pointerEvents: 'none' } : {}) };
  // (it. 960) the sizes at rest, for the explanation
  const cardRef = useRef<HTMLDivElement>(null), innerRef = useRef<HTMLDivElement>(null), ctrlRef = useRef<HTMLDivElement>(null);
  useSettles(full, cardRef);
  // (it. 1093, Julian: "the window must grow smoothly, the sliders and the buttons under it too") how high the card is by what is in it; when
  // another shape makes it higher or lower it glides there, and what stands at its foot with it
  const shownH = useRef(0), grow = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const c = cardRef.current, H = cardH(), was = shownH.current;
    // (it. 1099) a computer: the window is always as high as its room (`cardT`) — nothing to glide; made again by New Numbers it first drew itself
    // without that room, and glided down from 400px too high
    if (!c || !S.sel || run || (full && fill)) { shownH.current = 0; grow.current?.cancel(); return; }
    shownH.current = H;
    if (!was || Math.abs(H - was) < 2) return;
    const from = grow.current?.playState === 'running' ? c.offsetHeight : was, T = { duration: 800, easing: 'cubic-bezier(.45,0,.25,1)' };
    grow.current?.cancel();
    grow.current = c.animate([{ height: `${from}px` }, { height: `${H}px` }], T);
    ctrlRef.current?.animate([{ translate: `0 ${from - H}px` }, { translate: '0 0' }], T);
  });
  // (the sliders and the buttons of the new shape come up out of the background)
  useEffect(() => { if (enter.n && !run) ctrlRef.current?.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 900, easing: 'ease' }); }, [enter.n, run]);
  // (it. 980, Julian) a phone held upright: Pyramid wraps under the other tabs — the rows as close as the tabs are side by
  // side, and Pyramid moves down a little (animated) only while the picked tab's "Ex. n of 6" would sit over it (Cone,
  // Sphere); for Cylinder / Cube it stays up, closer
  const tabsRef = useRef<HTMLDivElement>(null);
  // (it. 1057: one row now — a carousel —, nothing wraps under it any more)
  // (it. 972, Julian) a phone held upright: the card reaches out to the screen — its left edge on the line where "Step
  // delay" starts (8 px), its right edge HINT_STRIP px from the screen's edge (a finger can still move the page there, and
  // a scroll bar shows). Negative margins on the card only: the board's own width (and its fit) stays as it was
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
  useLayoutEffect(() => { if (S.sel && !run && cardRef.current) { mem.aw = availableWidth ?? 0; mem.w = w; mem.col = figCol; mem.fig = figH; mem.card = cardH(); } });
  // (the formulas' room keeps the height of the longest shape seen at this width: nothing under it jumps)
  // (it. 960: kept across the board being made again at the same width — Stop / New Numbers don't shrink it)
  const [numMin, setNumMin] = useState(() => (mem.numW === w ? mem.num : 0));
  const numW = useRef(w);
  useEffect(() => { if (numW.current !== w) { numW.current = w; setNumMin(0); mem.num = 0; } }, [w]);
  useLayoutEffect(() => { const hh = numRef.current?.scrollHeight ?? 0; if (S.sel && !run && hh > numMin) { setNumMin(hh); mem.numW = w; mem.num = hh; } }, [S.t, S.ex, S.sel, run, numMin, w, enter.n]);
  // (it. 996, Julian) Build it starts from the shape's start turn (as Back to the start): the turn glides there (0.7 s,
  // at once if it is there already), then the build begins, seen from it
  const turnLive = useRef(turn);
  turnLive.current = turn;
  const goHome = () => new Promise<Turn>(res => {
    const st = home(S.t, pb), from = turnLive.current;
    const far = Math.max(Math.abs(from.ax - st.ax), Math.abs(from.ay - st.ay), Math.abs(from.az - st.az));
    cancelAnimationFrame(spinIn.current);
    if (far < 0.01) { setTurn(st); res(st); return; }
    const t0 = performance.now(), D = 700, ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const step = () => { const x = Math.min(1, (performance.now() - t0) / D), k = ease(x); setTurn({ ax: from.ax + (st.ax - from.ax) * k, ay: from.ay + (st.ay - from.ay) * k, az: from.az + (st.az - from.az) * k }); if (x < 1) spinIn.current = requestAnimationFrame(step); else res(st); };
    spinIn.current = requestAnimationFrame(step);
  });
  const phoneSel = phone && !!S.sel && !run;
  // (it. 1105, Julian: "on the phone too, both ways") a phone, a shape picked: the lines in a small window of their own, their bar always there —
  // upright right under the picture (the bases, the picture and the lines together fill one screen), sideways at the picture's right, as high as it;
  // the sliders and the keys under them. The page still moves, for the rest
  const cell = !hand && (phone || low) && !!S.sel && !run, cellH = low ? figH : Math.round((typeof window === 'undefined' ? 760 : window.innerHeight) * 0.27);
  // (it. 995, Julian) a phone held sideways, explaining: the shape on the left (it stays on the screen while the page
  // scrolls), the formulas on the right — a triangle going to its line is seen leaving the shape
  const side = low && !!run;
  // (it. 1023, Julian) while explaining — and after "Done!" — the shape goes up with the page only as far as the screen's
  // top and stays there, whole; the lines go on under it. One above the other (a phone, a tablet held upright): `under`,
  // the row made a plain column (a grid row is only as tall as the shape: it had nowhere to stay). Beside the lines (a
  // computer): `beside`, when it fits in the window
  const screenH = typeof window === 'undefined' ? 800 : window.innerHeight;
  const under = !!run && tall && screenH - figH >= 240;
  const own = typeof window !== 'undefined' && window.matchMedia(OWN_SCROLL).matches; // (the board's area scrolls itself)
  const beside = !!run && !tall && !low && figH + 24 < (own ? avH * R : screenH);
  useLayoutEffect(() => {
    // (a phone, upright or sideways, a low window: the board's area does not scroll itself, the page does — as `auto` it
    // kept the shape from staying; sideways it never had stayed, whatever it. 995 said)
    const sc = under || side || beside ? rootRef.current?.closest<HTMLElement>('.steps-scroll') : null;
    if (!sc || own) return;
    sc.style.overflow = 'visible';
    return () => { sc.style.overflow = ''; };
  }, [under, side, beside, own]);
  // (it. 1137) while it explains they rest, dimmed, under the window
  const busyKeys = !!run && !over;
  // (it. 1201, Julian: "the child presses the figure and it splits into its pieces") « Take it apart »: a tap on the figure, or its key. (it. 1202, Julian: "it lies
  // under the arrow, and on a computer I can't see it") the key stands with the ones that turn the shape, first of them, never over the figure or the bases
  const splits = !area && !!S.sel && !run && !frame && !gone, takeApart = () => { const el = rootRef.current; panelOf.current = el?.closest<HTMLDivElement>('[data-panel]') ?? null; viewOf.current = el?.closest<HTMLDivElement>('.steps-scroll') ?? null; if (panelOf.current) setApart(true); };
  const apartKey = area ? undefined : <button type="button" data-vo-apart className="mxk mxh" style={{ '--m': '#1d4f7d', '--t': '#286497' } as CSSProperties} disabled={!splits} title="The solid comes apart into its pieces" onClick={takeApart}><KeyIcon n="box" />Take it apart</button>;
  const ctrls = <div ref={ctrlRef} data-vo-ctrls={full ? '' : undefined} data-vo-tight={full && (stack || wn >= 800) && wn < 1122 ? '' : undefined} inert={hand && busyKeys} className={hand ? `${stack ? 'mt-3 gap-3' : 'gap-2'} flex flex-col transition-opacity duration-500 ${busyKeys ? 'opacity-40' : ''}` : 'mt-3 flex flex-col gap-3'}>{area && <NetCtrl u={over && !netBy ? (opened ? 1 : 0) : net} onU={openTo} c={NET_COL[S.t][0]} small={tall || low} />}<VolSpinControls lead={apartKey} c={area ? NET_COL[S.t][0] : VO_COL[S.t][0]} turn={turn} onTurn={setTurn} small={phone || low} wide={hand ? stack : (!tall && !low) || stack} touch={hand && !stack} low={low} start={home(S.t, pb)} busy={!!frame} />{!area && <VolBuild key={`${S.t}-${r}-${h}-${A6}-${B6}-${pbIx}-${frIx}`} t={S.t} r={r} h={h} a={A6} b={B6 ?? 0} onFrame={setFrame} small={tall || low} pb={S.t === 4 || S.t === 6 ? pb : undefined} turn={turn} onHome={goHome} c={VO_COL[S.t][0]} />}</div>;
  // (it. 1137) the window: what is left of the screen under the shape (beside it: the shape's own height, the keys still in sight on a tablet)
  const [opens] = useState(() => !!run && !fromRun);
  const [winH] = useState(() => { const H = typeof window === 'undefined' ? 800 : window.innerHeight, a = own ? avH * R : H; return Math.round(low ? Math.min(300, H * 0.7) : tall ? Math.max(a * 0.3, Math.min(a * 0.5, a - figH - VOICE_ROOM - 24)) : Math.max(240, Math.min(figH, a - 120 - (mem.keys || 220)))); });
  useCloseCalc(hand && !run, cardRef, ctrlRef, tall);
  // (the shape at rest: as high as leaves the keys on the screen; measured after every drawing, it settles at once)
  useLayoutEffect(() => {
    const f = figBox.current, k = ctrlRef.current;
    if (!hand || !S.sel || run || low || !f || !k) return;
    const H = window.innerHeight, sc = own ? rootRef.current?.closest<HTMLElement>('.steps-scroll') : null, c = cardRef.current!, r0 = c.getBoundingClientRect();
    // (by its place in the layout: it may be on its way in, moved and squeezed)
    let y = 0; for (let e: HTMLElement | null = f; e && e !== c; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
    const top = y + (sc ? r0.top - sc.getBoundingClientRect().top + sc.scrollTop : r0.top + window.scrollY), room = sc ? sc.clientHeight : H;
    mem.keys = k.offsetHeight;
    const want = Math.round(tall ? Math.max(room * (!area && (S.t === 4 || S.t === 6) ? 0.27 : 0.32), Math.min(room * (phone ? 0.46 : 0.5), w * 0.95, room - top - k.offsetHeight - (phone ? 66 : 84))) : Math.max(260, Math.min(f.offsetWidth * 0.95, room - top - 74)));
    if (Math.abs(want - figH) > 2) { mem.hand = want; setHandH(want); }
  });
  // (it. 953, Julian) the lines come together, as one block, like a carousel; only the last two a little later
  // (a soft start, gathering pace, then settling — 1.5 s)
  // (it. 993, Julian) a Pythagoras line tapped (a shape picked by hand): its right triangle comes out of the pyramid to it,
  // stays a moment, and goes back
  const boardAlive = useRef(true);
  useEffect(() => { boardAlive.current = true; return () => { boardAlive.current = false; }; }, []);
  const flyTo = (spec: TriSpec, hold: Promise<unknown>, stay = false, lift?: () => void) => flyTri({ spec, hold, stay, lift, anchors: () => anchors.current, slot: () => numRef.current?.querySelector<HTMLElement>(`[data-vo-tri="${spec.kind}"]`) ?? null, alive: () => boardAlive.current });
  const triOut = (x: Line) => { if (x.tri && tris[x.tri.kind] === undefined) void flyTo(x.tri, new Promise(res => window.setTimeout(res, 2600))); };
  const lineDelay = (i: number) => (i < L.length - 2 ? 0.2 : i === L.length - 2 ? 0.7 : 1.15).toFixed(2);
  const line = (x: (typeof L)[number], i: number) => (
              <span key={`${S.ex}-${i}-${enter.n}`} data-vo-line={x.tri?.kind} data-wand-answer={area && x.id === 'so' ? '' : undefined} onClick={x.tri && !run ? () => triOut(x) : undefined} title={x.tri && !run ? 'Show its right triangle' : undefined} className={`${fill && x.head ? '' : 'text-balance'} max-w-full transition-all duration-500 ${x.tri && !run ? 'cursor-pointer' : ''} ${x.head ? 'mt-1 first:mt-0' : ''} ${x.big ? `${tall || cell || hand ? 'self-center' : 'self-start'} my-1 rounded-[14px] border ${low ? 'px-3 py-1' : phone ? 'px-4 py-1.5' : 'px-6 py-2.5'} ${low ? 'text-[0.8rem]' : tall ? (!phone ? 'text-[1.25rem]' : 'text-[0.95rem]') : fill ? '' : wn < 1000 ? 'text-[1rem]' : wn < 1150 ? 'text-[1.15rem]' : 'text-[1.3rem]'} font-bold text-white` : ''}`}
                style={{ opacity: i <= S.f ? 1 : 0, transform: i <= S.f ? 'none' : 'translateY(6px) perspective(500px) rotateX(-40deg)', ...(hand && run ? { animation: 'voCalcIn .8s cubic-bezier(.3,.6,.2,1) both' } : {}), ...(x.big ? box3(TABS[S.t][1]) : {}), ...(x.big && fill ? { fontSize: '1.08em', padding: '0.3em 0.8em' } : {}), ...(S.sel && !run && enter.n ? { animation: `${['voLineIn', 'voLineInL', 'voLineInT'][enter.lv]} 1.4s ${lineDelay(i)}s cubic-bezier(.5,.05,.3,1) both, ${enter.lv === 2 ? 'voLineSide' : 'voLineUp'} 1.4s ${lineDelay(i)}s cubic-bezier(.55,0,.35,1) both` } : {}) }}>
                {x.head ? <><span className="font-black" style={{ color: x.c }}>{x.head}:</span> <span className="text-zinc-400">{x.l}</span></>
                  : <>{x.tri && tris[x.tri.kind] === undefined && <TriIcon spec={x.tri} />}{x.k && <span className="vo-k font-extrabold mr-[0.4em] text-[0.9em] whitespace-nowrap" style={{ color: x.kc ?? '#bae6fd' }}>{radText(x.k)}:</span>}{x.l}{x.tri && tris[x.tri.kind] !== undefined && <TriBig spec={x.tri} landed={tris[x.tri.kind]} />}</>}
              </span>
  );
  const lines = (
          <div ref={numRef} data-vo-num data-vo-fill={fill ? '' : undefined} data-vo-cell={cell ? '' : undefined} data-vo-snug={fill && ft.more ? '' : undefined} data-wand-zone="lines" aria-live="polite" className={`${hand ? 'w-full' : 'px-2'} flex flex-col gap-1.5 font-semibold text-zinc-200 ${rolls || cell || hand ? '' : 'min-h-[6rem]'} tabular-nums ${!(stack && fill) && (tall || (!low && wn < 800 && S.sel && !run)) ? `items-center text-center ${!phone ? 'text-[1.12rem]' : 'text-[0.84rem]'}` : low ? (S.sel && !run ? 'items-center text-center text-[0.78rem] gap-1' : 'text-[0.66rem] gap-1') : wn < 1000 ? 'text-[0.95rem] gap-2' : wn < 1150 ? `text-[1rem] ${avH < 760 ? 'gap-1' : 'gap-2'}` : `text-[1.1rem] ${avH < 760 ? 'gap-1' : 'gap-2.5'}`}`} style={{ ...wideNum, fontFamily: 'Inter, system-ui, sans-serif', ...(fill ? { fontSize: `${baseRem * tk}rem`, gap: 0 } : {}), ...(beBase ? { marginTop: -lift, alignSelf: 'stretch', justifyContent: 'center' } : split ? { marginTop: -lift - rise, alignSelf: 'start' } : {}), ...(S.sel && !run && !fill && !cell && numMin && (tall || low || wn < 800) ? { minHeight: numMin, justifyContent: 'flex-start' } : {}), ...(S.sel && !run ? { clipPath: ['inset(-60px 0 -60px -2000px)', 'inset(-60px -2000px -60px 0)', 'inset(0 -2000px -60px -2000px)'][enter.lv] } : {}) }}>
            {hand ? <CalcWindow h={winH} glide={opens} mark={`${S.f}|${Object.keys(tris).join()}`} at="calc"><div className={`flex flex-col items-center text-center ${low ? 'gap-1' : 'gap-1.5'}`}>{L.map((x, i) => (i <= S.f ? line(x, i) : null))}</div></CalcWindow>
              : cell ? <LinesScroll max={cellH} at={`${S.t}|${S.ex}|${pb.id}|${num1}|${enter.n}`}><div className={`flex flex-col items-center ${low ? 'gap-1' : 'gap-1.5'}`}>{L.map((x, i) => (phoneSel && i === 0 ? null : line(x, i)))}</div></LinesScroll>
              : !fill ? L.map((x, i) => line(x, i)) : (() => {
              // (a line and those that go on from it: on one row while there is room)
              const rows = L.flatMap((x, i) => (x.on && i ? [] : [i])).map(i => { let to = i + 1; while (L[to]?.on) to++; return [i, to]; });
              // (beside the bases, one under the other, up to the first triangle: as many as have room)
              const gap = `${(ft.more === 2 ? 0.2 : ft.more === 1 ? 0.42 : avH < 760 ? 0.3 : 0.55) * tk}em`;
              const draw = ([i, to]: number[]) => (to - i === 1 ? line(L[i], i) : <div key={`g${i}-${enter.n}`} className="flex flex-wrap items-center gap-x-[1.5em] gap-y-[0.3em]">{L.slice(i, to).map((x, j) => line(x, i + j))}</div>);
              const tri = L.findIndex(x => x.tri), can = split ? (tri < 0 ? L.length : tri) : 0, up = split ? (ft.up < 0 ? can : Math.min(ft.up, can)) : 0;
              const top = L.map((_, i) => i).slice(0, can), order = ft.swap && bigAt > 0 ? [0, bigAt, ...top.filter(i => i && i !== bigAt)] : top, fixed = order.slice(0, up), rest = L.map((_, i) => i).filter(i => !fixed.includes(i));
              return <>
                {split && <div ref={upRef} data-vo-up className="flex flex-col items-start" style={{ height: lift + rise, marginLeft: upL, gap: `max(0px, calc(${gap} - 1.5px))` }}>{fixed.map(i => line(L[i], i))}</div>}
                <LinesScroll h={rolls ? (stack ? rowT - figLeast - under0 : rowT + (beBase ? lift : 0)) : undefined} at={`${fitKey}|${enter.n}`}>
                  <div ref={textRef} className={pair ? 'flex flex-wrap items-center' : 'flex flex-col items-start'} style={{ gap: pair ? `${gap} 1.6em` : gap, marginLeft: beBase ? upL : undefined }}>
                    {pair ? rest.map(i => line(L[i], i)) : rows.map(([a, b]) => [Math.max(a, rest.find(i => i >= a) ?? b), b]).filter(([a, b]) => a < b && rest.includes(a)).map(draw)}
                  </div>
                </LinesScroll>
              </>;
            })()}
          </div>
  );
  return (
    <div ref={rootRef} data-vo-full={full ? '' : undefined} data-say-left data-say-wand className={`flex flex-col items-center gap-2 ${phone ? 'pt-3' : 'pt-4'} ${lay ? 'desk:pt-[26px] desk:pb-3' : 'desk:pt-[52px]'} ${lay ? 'pb-4' : 'pb-28'}`} style={{ width: w, ...(out ? { marginLeft: -out, marginRight: -out } : {}) }}>
      <div ref={cardRef} style={{ minHeight: kept && !under && sameW(mem.w, w) && mem.card ? mem.card : full && fill && cardT ? cardT : undefined, ...(reach[0] || reach[1] ? { marginLeft: -reach[0], marginRight: -reach[1], width: 'auto', alignSelf: 'stretch' } : {}) }} data-vo-board data-draw-here data-tour-avoid className={`${reach[0] || reach[1] ? '' : 'w-full'} rounded-[1.3rem] border border-[#5a2a36] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] shadow-[0_3px_0_#9b3a4c,0_6px_0_#843042,0_9px_0_#6c2637,0_12px_0_#541d2b,0_15px_0_#3d1520,0_30px_48px_rgba(0,0,0,0.55)] ${low ? 'p-2' : 'p-3'}`}>
        <div ref={innerRef} className="relative flow-root">
        {/* (it. 1057, Julian) the shape tabs on a round carousel (ShapeCarousel): 5 seen at a time, 3 on a phone */}
        <div ref={tabsRef}>
          <ShapeCarousel order={area ? [0, 1, 2, 3, 4] : TAB_ORDER} cur={S.t} onPick={i => pick(i as VolT)} show={phone || low ? 3 : 5} gone={gone} locked={!!run} small={phone || low} gap={phone || low ? 6 : 9 * R} k={R}
            sizeKey={`${low}-${tall}-${wn > 1000}-${phone}`} render={(i, on) => {
              const [t, c] = TABS[i];
              return <button key={t} type="button" data-vo-tab={i} onClick={() => pick(i as VolT)} disabled={!!run} aria-pressed={on} className={`relative ${run ? '' : 'cursor-pointer hover:text-white'} rounded-[0.6rem] border px-2.5 py-1 font-black uppercase tracking-[0.1em] transition-[transform,box-shadow,background,color,border-color,border-radius] duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] ${low ? 'text-[0.6rem]' : phone ? 'text-[0.7rem]' : wn > 1000 ? 'text-[0.85rem] px-4 py-1.5' : 'text-[0.82rem] px-3 py-1'} ${on ? 'text-white' : 'text-slate-400 border-slate-700'}`}
              style={{ ...(on ? { borderColor: c, borderRadius: '1.1rem', transform: 'translateY(-3px) rotateX(0deg) scale(1.04)', animation: 'voTabArc 1.2s cubic-bezier(.3,.7,.3,1) both', background: `linear-gradient(180deg, color-mix(in srgb, ${c} 42%, #1b2330), color-mix(in srgb, ${c} 22%, #141a22))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.12), 0 4px 0 color-mix(in srgb, ${c} 55%, #0a0e13), 0 7px 0 #06080c, 0 9px 4px rgba(0,0,0,.45)` } : { transform: 'rotateX(28deg)', background: 'linear-gradient(180deg,#273241,#161d27)', boxShadow: '0 4px 0 #0a0e13, 0 6px 3px rgba(0,0,0,.4)' }), transition: TAB_T }}>{t}{on && (
              // (it. 953, Julian) which Explain to Me example this is, right under the picked tab — a child of the tab, so it
              // comes exactly as the tab comes (the same arc, the same moment) — no fade of its own: it is there with the tab from the start
              <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap font-black normal-case ${low || phone ? 'mt-[7px] text-[0.55rem] tracking-[0.06em]' : 'mt-[9px] text-[0.78rem] tracking-[0.03em]'}`}
                style={{ color: `color-mix(in srgb, ${c} 75%, white)` }}>{low || phone ? 'Ex.' : 'Example'} {area ? S.t + 1 : S.ex + 1} of {area ? 5 : NEX}</span>
            )}</button>;
            }} />
        </div>
        {/* (it. 964, Julian) the pyramid's base, on a carousel (only with the Pyramid tab picked, not while explaining) */}
        {/* (it. 1106, Julian: "to be held from any point of it, as the cube") the picture goes up behind this row: only the cards and the arrows take the mouse */}
        <div className={`relative z-[3] ${lift ? 'pointer-events-none' : ''}`} style={liftS ? { width: '50%', marginLeft: 'auto' } : undefined}>
        {!area && S.t === 6 && S.sel && !run && <PyrCarousel k={R} list={FR_BASES} ix={frIx} small={phone || low} over={lift > 0} away={lift > 0 && wide} onPick={i => { if (i === frIx) return; leave(Math.sign(i - frIx)); frBaseIx = i; setFrIx(i); setFrame(null); animateIn(6, FR_BASES[i]); }} />}
        {!area && S.t === 4 && S.sel && !run && <PyrCarousel k={R} ix={pbIx} small={phone || low} over={lift > 0} away={lift > 0 && wide} onPick={i => { if (i === pbIx) return; leave(Math.sign(i - pbIx)); setPyrBaseIx(i); setPbIx(i); setFrame(null); animateIn(4, PYR_BASES[i]); }} />}
        </div>
        <div ref={gridRef} style={{ overflowX: 'clip', minHeight: full && fill && rowT ? rowT : undefined, ...(figCol && full ? { gridTemplateColumns: `${figCol}px minmax(0,1fr)` } : {}) }} className={`${under ? 'flex flex-col' : 'grid'} ${side || (hand && run) ? 'items-start' : 'items-center'} gap-3 ${tall || (!low && wn < 800 && lay) ? 'grid-cols-1' : low ? 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]' : lay && wn >= 1100 ? 'grid-cols-2' : 'grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]'}`}>
          <div ref={figColRef} data-stick-fig={under ? '' : undefined} className="min-w-0 mx-auto w-full flex flex-col items-center gap-2" style={{ maxWidth: tall ? w + reach[0] + reach[1] : low ? 300 : Math.max(990, figH), position: side || under || beside ? 'sticky' : 'relative', top: side || beside || (under && hand) ? 8 : under ? 0 : undefined, bottom: beside ? 8 : undefined, zIndex: 2, ...(lift ? { marginTop: -lift, alignSelf: 'start' } : liftS ? { marginTop: -liftS, alignSelf: 'start', width: '50%', marginLeft: 0 } : {}), transform: wideT, transition: 'transform 1s cubic-bezier(.45,0,.25,1)' }}>
          {/* (the lines pass behind it) */}
          {under && <i aria-hidden="true" className={`absolute inset-x-0 ${hand ? '-top-2' : 'top-0'} -bottom-3 -z-10`} style={{ background: 'linear-gradient(180deg, #10151c calc(100% - 14px), transparent)' }} />}
          <div ref={figBox} onPointerDownCapture={ev => { tap.current = [ev.clientX, ev.clientY, ev.timeStamp]; }} onClick={ev => { const [x, y, at] = tap.current; if (splits && ev.target instanceof SVGElement && ev.target.closest('[data-vo-spin]') && Math.hypot(ev.clientX - x, ev.clientY - y) < 6 && ev.timeStamp - at < 350) takeApart(); }} key={S.sel && !run ? `fig-${enter.n}` : S.py ? 'fig-py' : 'fig'} data-wand-zone="figure" className="relative w-full" style={{ height: figH, '--from': `${side0.current * 90}px`, animation: S.sel && !run && enter.n ? (enter.v === 1 || enter.v === 2 ? `${enter.v === 1 ? 'voFigRise' : 'voFigFlip'} 1.3s cubic-bezier(.45,0,.25,1) both` : 'voFigSlide .95s cubic-bezier(.25,.7,.3,1) both') : undefined } as CSSProperties}>
            {area ? (S.sel && !run
              ? <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={turn} onTurn={setTurn} frame={opened} pb={pb} anchors={anchors} show={AREA_SHOW[S.t]} dl="s" vals={valsOf(S.t, e, pb)} rl={S.t === 4 ? `a/2 = ${e.a / 2}` : undefined} />
              : <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={over && hand ? turn : opened?.look ? mixTurn(home(S.t, pb), opened.look.turn, opened.look.k) : home(S.t, pb)} still={!over || !hand} onTurn={over && hand ? setTurn : undefined} show={reveal} frame={opened} pb={pb} anchors={anchors} cut={Object.keys(tris)} dl="s" vals={valsOf(S.t, e, pb)} rl={S.t === 4 ? `a/2 = ${e.a / 2}` : undefined} />)
              : S.sel && !run ? <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={turn} onTurn={setTurn} frame={frame} pb={pb} anchors={anchors} vals={valsOf(S.t, e, pb)} dots />
              : S.t >= 3 || S.py ? <VolSpin t={S.t} r={r} h={h} a={A6} b={B6} pyK={K6} px={figH} turn={over && hand ? turn : home(S.t, pb)} still={!over || !hand} onTurn={over && hand ? setTurn : undefined} frame={over && hand ? frame : undefined} show={reveal} pb={pb} anchors={anchors} vals={valsOf(S.t, e, pb)} cut={Object.keys(tris)} />
              : <VolFig t={S.t} r={r} h={h} id="vob" fill={S.fill} disk={S.disk} cyl={S.cyl} pour={S.pour} narrow={tall || low} px={Math.round(figH * 0.85)} fit show={reveal} />}
            {/* (it. 1114) an upright phone or tablet: the figure is almost as wide as the screen — its right edge moves the page (not where the bases stand at its right) */}
            {tall && !liftS && <FigStrip />}
          </div>
          {/* (it. 953, Julian) a phone: right under the picture its description, then the turning controls, the build and
              the voice — the picture first; the formulas below, to scroll to */}
          {(hand ? !!S.sel && !run : phoneSel) && L[0] && <div className={`w-full flex flex-col items-center text-center ${hand && !phone && !low ? 'text-[1.05rem]' : 'text-[0.84rem]'} font-semibold text-zinc-200 px-2`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{line(L[0], 0)}</div>}
          </div>
          {hand ? <div data-vo-side className="min-w-0 w-full">{!!run && lines}{ctrls}{/* (explained: the voice's box stays at the foot — room, so the keys can be brought up over it) */}{over && own && <div aria-hidden="true" style={{ height: VOICE_ROOM + 50 }} />}</div> : lines}
        </div>
        {!hand && S.sel && !run && ctrls}
        {apart && S.sel && !run && <SolidTree key={`${S.t} ${S.ex} ${pb.id} ${e.r} ${e.a} ${e.h} ${e.b}`} panelRef={panelOf} viewRef={viewOf} t={S.t} e={e} pb={pb} spin={{ r, h, a: A6, b: B6 ?? 0 }} onClose={() => setApart(false)} />}
        <div ref={ghost} aria-hidden="true" className="absolute pointer-events-none" style={{ zIndex: 1 }} />
        </div>
      </div>
    </div>
  );
}
