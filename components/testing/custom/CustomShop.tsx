"use client";

// (it. 1241, Julian: "when we go into Custom: how do we let the parent or the tutor make that test? Drag and drop … and write the number by hand, then turn it into print")
// the workshop: one question at a time above, the test that grows beside it, the time, the points, the tests kept. What a test is: customModel.ts
import './shop.css';
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { KeyWords } from '../../ui/KeyIcon';
import SevenSeg from '../../math/SevenSeg';
import { useGrade } from '../../roadmap/grades';
import { dropCustom, loadCustom, loadDraft, saveCustom, saveDraft } from '../../../lib/testStore';
import { CUSTOM, behind, below } from '../model/additionModel';
import { CHECK, NEXT, SHOW_ME, START_TEST, Stepper } from '../testUi';
import { TestDialog } from '../ui/dialogs';
import { clock, EACH, emptyTest, fill, MOST_DIGITS, MOST_ITEMS, newId, pointsOf, timeSay, WHOLE, type COp, type CustomItem, type CustomTest, type Points } from './customModel';
import type { Look, Rule, Spot } from './customRules';
import { HowToUseButton } from '../../explorer/HowToUseButton';
import { shopTour } from './shopTour';
import { HandPad } from './HandPad';
import { useTiles } from './useTiles';
import { fracNodes } from '../../math/inlineFrac';

type Box = 'a' | 'b' | /** (it. 1252) the bottom of both fractions */ 'd' | /** (it. 1253) the second one's own */ 'e';
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const Star = ({ on }: { on: boolean }): ReactElement => <svg viewBox="0 0 24 24" aria-hidden="true" className={on ? 'on' : ''}><path d="M12 2.900l2.800 5.900 6.400.8-4.700 4.400 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400-4.700-4.400 6.400-.8z" /></svg>;
/** (it. 1256) « x + » between two boxes: the x as in an equation */
const withX = (t: string): ReactNode => (/\bx\b/.test(t) ? <span>{t.split(/\b(x)\b/).map((p, i) => (p === 'x' ? <i key={i} className="cs-x">x</i> : p))}</span> : t);
/** two or three things to choose from, one of them lit */
function Pick<T extends string>({ name, label = name, value, of, set }: { name: string; label?: string; value: T; of: readonly (readonly [T, ReactNode, string?])[]; set: (v: T) => void }): ReactElement {
  return <div className="cs-pick"><span>{name}</span><div className="mxp-tray" role="radiogroup" aria-label={label}>{of.map(([v, say, title]) => <button key={v} type="button" role="radio" aria-checked={v === value} title={title} className={`mxp ${v === value ? 'is-on' : ''}`} onClick={() => set(v)}>{say}</button>)}</div></div>;
}
/** 7 + [?] = 12, as it stands in the list */
const Shown = ({ i, R }: { i: CustomItem; R: Rule }): ReactElement => { const own = R.shown; if (own) return <>{own(i)}</>; const n = (w: Spot, v: number) => (i.find === w ? <i className="cs-q">?</i> : <b>{w === 'sum' ? R.total?.(i.a, i.b) ?? R.of(i.a, i.b) : R.dec ? R.open!(v, 0) : R.neg ? (w === 'b' ? behind : below)(v) : v}</b>); return <span className={`cs-shown ${R.dec ? 'is-dec' : R.neg ? 'is-ng' : ''}`} style={R.dec ? ({ '--n': ([i.a, i.b].reduce((l, v) => l + R.open!(v, 0).length, 0) + (i.find === 'sum' ? 1 : String(R.total?.(i.a, i.b)).length)) * 0.58 + 3.4 } as CSSProperties) : R.neg ? ({ '--n': ([['a', below(i.a)], ['b', behind(i.b)], ['sum', String(R.total?.(i.a, i.b))]] as const).reduce((l, [w, t]) => l + (w === i.find ? 0 : t.length), 0) * 0.57 + 3.8 } as CSSProperties) : undefined}>{n('a', i.a)}<em>{R.sign}</em>{n('b', i.b)}<em>=</em>{n('sum', 0)}</span>; };

/** the test it is made for: the five operations' (useAdditionTest.ts), or a question test's (probTry.tsx) */
export type ShopHost = { op: string; /** its subject's, in this grade */ rule: Rule; making: false | 'new' | 'list'; startCustom: (t: CustomTest) => void; newTest: () => void };
export function CustomShop({ t }: { t: ShopHost }): ReactElement {
  const grade = useGrade(), op = t.op as COp, R = t.rule, [mine, setMine] = useState<CustomTest[]>(() => loadCustom(op, grade)), [page, setPage] = useState<'make' | 'list'>(t.making === 'list' ? 'list' : 'make');
  const blank = () => emptyTest(op, grade, '', R.look.of[0][0]), [test, setTest] = useState<CustomTest>(() => loadDraft(op, grade) ?? blank());
  // ——— the question being made: its two numbers as they are written, which one the child finds, which box the digits go to ———
  const [a, setA] = useState(''), [b, setB] = useState(''), [d, setD] = useState(''), [e, setE] = useState(''), [find, setFind] = useState<Spot>(R.ask?.(0) ?? 'sum'), [on, setOn] = useState<Box>('a'), [edit, setEdit] = useState<string | null>(null), [was, setWas] = useState<string | undefined>(); // (`was`: the kind of the one being changed)
  const [way, setWay] = useState<'tiles' | 'hand' | 'made' | 'opts'>('made'), [kind, setKind] = useState<string>(R.kinds[0].id), [many, setMany] = useState(5), [word, setWord] = useState(''), [fresh, setFresh] = useState<string[]>([]), [ask, setAsk] = useState<string | null>(null);
  // (it. 1251) a subject with two sides (Money, Clocks): which one is in front, in both tabs; the coins in the box
  const [side, setSide] = useState(0), [purse, setPurse] = useState<string[]>([]), C = R.sides && (side === 0 || R.coins?.kinds) ? R.coins : undefined, minus = (v: string) => Number(v.replace('−', '-'));
  const T3 = typeof R.three === 'function' ? R.three(side) : !!R.three, solo = !!R.solo?.(side); // (it. 1256: three boxes, or only one, on this side)
  const k2 = R.signs && R.kindOf?.(0, 0, 'sum', '', side), sign = R.signs?.[side] ?? R.sign, line: readonly Box[] = solo ? ['a'] : R.order?.(side, find) ?? (R.under ? ['a', 'd', 'b'] : T3 ? ['a', 'b', 'd'] : ['a', 'b']), next = (k: Box): Box => line[Math.min(line.length - 1, line.indexOf(k) + 1)]; // (fractions: the sign of this side, the boxes as they are filled)
  const turn = (s: number) => { setSide(s); if (R.ask && s !== side) { clean(s); } const k = R.kinds.find(x => x.side === s); if (k) setKind(k.id); };
  const tab = way === 'made' || way === 'opts' ? way : 'own'; // (the three tabs; on « Write your own » the digits or the paper)
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null), { items } = test, val = { a, b, d, e }, room = (k: Box) => R.box?.(k, side) ?? (k === 'd' && !T3 ? 'low' : undefined), both = line.every(k => val[k] !== ''), wait = !C && (!!R.wait?.(b) || (!!R.dec && (a.endsWith('.') || b.endsWith('.'))) || (!!R.neg && (a === '−' || b === '−')) || line.some(k => room(k) === 'low' && val[k] === '1')),
    num = (k: Box): number => R.pack?.(val[k], side) ?? minus(val[k]), typed = { a: num('a'), b: num('b'), d: num('d'), e: num('e') }, no = C ? C.no(purse, side) : both && !wait ? R.no(typed.a, typed.b, find, typed.d, k2, typed.e) : '', /* (one digit of a longer number: said softly, there may be more to come) */ soft = (!!C?.kinds && purse.length < 3) || (!!R.tour && !C && val[line[line.length - 1]].replace('−', '').length < 2) || !!R.solve && room(line[line.length - 1]) === 'two' && val[line[line.length - 1]].length < 2,
    full4 = both && !no && !wait && !C ? R.solve?.(typed, find, side) ?? typed : typed, ready = C ? purse.length > 0 && !no : both && !no && !wait, full = items.length >= MOST_ITEMS;
  const put = (f: (x: CustomTest) => Partial<CustomTest>) => setTest(x => ({ ...x, ...f(x) }));
  // (kept as it is made: left and opened again, it is still there)
  useEffect(() => { if (items.length && !shopTour.on) saveDraft(op, grade, test); }, [op, grade, test, items.length]);
  useEffect(() => { if (!word) return; const id = window.setTimeout(() => setWord(''), 2600); return () => window.clearTimeout(id); }, [word]);

  const setOf = { a: setA, b: setB, d: setD, e: setE }, size = (k: Box, i: number) => (room(k) === 'one' ? 1 : room(k) ? 2 : R.most?.[i] ?? MOST_DIGITS), most = { a: size('a', 0), b: size('b', 1), d: T3 && !R.box ? R.most3 ?? 2 : 2, e: 2 };
  const type = (d: string, to: Box = on) => {
    // (it. 1254, a decimal: one point, up to two digits after it, four in all; a 0 before the point comes by itself)
    if (R.dec) { setWord(''); const v = val[to]; if (d === '.') { if (v.includes('.')) setWord('One point is enough.'); else setOf[to](v ? `${v}.` : '0.'); } else if ((v.split('.')[1]?.length ?? 0) >= (R.places ?? 2)) setWord(R.places ? 'Three digits after the point.' : 'Two digits after the point.'); else if (v.replace('.', '').length >= (R.most?.[0] ?? 4)) setWord(`Up to ${R.most?.[0] ?? 4} digits here.`); else setOf[to](v === '0' ? d : v + d); setOn(to); return; }
    // (it. 1255, below zero: the minus goes in front, and away again)
    // (it. 1256, fractions: on a bottom it is the sign of the top; a digit keeps the sign that stands there)
    if (R.neg && room(to)) { const top: Box = to === 'd' ? 'a' : to === 'e' ? 'b' : to, v = val[top]; if (d === '−') { setWord(''); setOf[top](v.startsWith('−') ? v.slice(1) : `−${v}`); if (v === '') setOn(top); return; } if (top === to) { setWord(''); setOf[to](`${v.startsWith('−') ? '−' : ''}${d}`); setOn(next(to)); return; } }
    if (R.neg && !room(to)) { setWord(''); const v = val[to], n = v.replace('−', ''), less = v.startsWith('−'); if (d === '−') setOf[to](less ? n : `−${v}`); else if (n.length >= most[to] && n !== '0') setWord(`Up to ${most[to]} digits here.`); else setOf[to](`${less ? '−' : ''}${n === '0' ? d : n + d}`); setOn(to); return; }
    // (the bottom, 2 to 12: after a 1 one more digit can come; any other fills it)
    setWord(''); if (!line.includes(to)) to = line[line.length - 1]; // (the one that is worked out is not typed)
    if (room(to) === 'low') { const n = val[to] === '1' && '012'.includes(d) ? `1${d}` : d; if (n === '0') return; setOf[to](n); setOn(n === '1' ? to : next(to)); return; }
    // (the bottom, 1 to 12: after a 1, a 0, 1 or 2 makes it longer; any other digit is the next top's: 3 1 5 is 3 × 5 over …)
    if (room(to) === 'whole') { const v = val[to]; if (v === '1' && '012'.includes(d)) { setOf[to](`1${d}`); setOn(next(to)); return; } if (v === '1' && next(to) !== to) { type(d, next(to)); return; } if (d === '0') return; setOf[to](d); setOn(d === '1' ? to : next(to)); return; }
    // (a box for one digit: the new one takes its place, and the next box is lit)
    if (most[to] === 1) { setOf[to](d); setOn(next(to)); return; }
    if (C) return;
    const v = val[to], n = v === '0' && !R.jump && !R.pack ? d : v + d; if (to === 'a' && v && R.top && Number(n) > R.top) { setB(d); setOn('b'); return; } if (n.length > most[to]) { setWord(`Up to ${most[to]} digits ${R.boxes ? 'here' : 'in a number'}.`); return; } setOf[to](n); setOn(to === 'a' && R.jump && (n.length === most.a || R.jump(n)) ? 'b' : room(to) === 'two' && n.length === 2 ? next(to) : to); };
  const coin = (c: string) => { if (!C) return; if (purse.length >= C.most) { setWord(`Up to ${C.most} ${C.kinds ? 'numbers' : 'coins'}.`); return; } setPurse(l => [...l, c]); };
  const back = () => { if (C) { setPurse(l => l.slice(0, -1)); return; } const k: Box = val[on] ? on : [...line].reverse().find(x => line.indexOf(x) < line.indexOf(on) && val[x]) ?? on; setOf[k](val[k].slice(0, -1)); setOn(k); };
  const clean = (s = side) => { setA(''); setB(''); setD(''); setE(''); setFind(R.ask?.(s) ?? 'sum'); setOn('a'); setEdit(null); setWas(undefined); setPurse([]); };
  // (it. 1253) the ? goes to another place, if it can stand there. Where the number under it is worked out, it is written into the place it leaves
  const askAt = (p: Spot): boolean => {
    const can = R.spots?.(side) ?? (['sum', 'b', 'a'] as const); if (!can.includes(p)) { setWord(R.spotNo ?? 'The ? goes on a top, or on the answer.'); return false; } setWord(''); if (p === find) return true;
    if (R.solve && find !== 'sum' && ready) setOf[find](String(full4[find])); setFind(p); if (R.solve && on === p) setOn(find === 'sum' ? line[0] : find); return true;
  };
  const turnAsk = () => { const can = R.spots?.(side) ?? (['sum', 'b', 'a'] as const), to = can[(can.indexOf(find) + 1) % can.length]; if (to !== find) askAt(to); };
  const item: Omit<CustomItem, 'id' | 'pts'> | null = C ? (ready ? { a: C.code(purse), b: 0, find: 'sum', k: C.kinds?.[side] ?? C.kind } : null) : ready ? { a: full4.a, b: full4.b, find, ...(R.kindOf ? { k: R.kindOf(full4.a, full4.b, find, was, side) } : {}), ...(R.under || T3 ? { d: full4.d } : {}), ...(R.four ? { e: full4.e } : {}) } : null, hard = item && R.hard(item);
  const add = () => {
    if (!item || !hard) return;
    if (edit) { put(x => ({ items: x.items.map(i => (i.id === edit ? { ...i, ...item, pts: i.a === item.a && i.b === item.b && i.find === item.find && i.k === item.k && i.d === item.d && i.e === item.e ? i.pts : hard.pts } : i)) })); setFresh([edit]); clean(); return; }
    if (full) { setWord(`That is ${MOST_ITEMS} questions, the most a test can have.`); return; }
    const id = newId(); put(x => ({ items: [...x.items, { id, ...item, pts: hard.pts }] })); setFresh([id]); clean();
  };
  const addMade = () => { const l = fill(R, kind, Math.min(many, MOST_ITEMS - items.length), items); if (!l.length) { setWord(`That is ${MOST_ITEMS} questions, the most a test can have.`); return; } put(x => ({ items: [...x.items, ...l] })); setFresh(l.map(i => i.id)); };
  // (the new ones are brought into sight)
  useEffect(() => { if (!fresh.length) return; const el = list.current, row = el?.querySelector<HTMLElement>(`[data-row="${fresh[fresh.length - 1]}"]`); if (el && row) el.scrollTo({ top: row.offsetTop - el.clientHeight + row.offsetHeight + 8, behavior: 'smooth' }); const id = window.setTimeout(() => setFresh([]), 1100); return () => window.clearTimeout(id); }, [fresh]);
  const open = (i: CustomItem) => {
    // (two numbers to compare, 10 more: not for the two boxes. Another one like it comes in its place)
    if (i.k && R.coins && (i.k === R.coins.kind || R.coins.kinds?.includes(i.k))) { clean(); setSide(Math.max(0, R.coins.kinds?.indexOf(i.k) ?? 0)); setPurse(R.coins.open(i.a)); setEdit(i.id); if (tab !== 'own') setWay('tiles'); return; }
    if (i.k && R.boxed && !R.boxed(i.k, i)) { const [n] = fill(R, i.k, 1, items); if (n) { put(x => ({ items: x.items.map(z => (z.id === i.id ? { ...n, id: i.id } : z)) })); setFresh([i.id]); setWord('Here is another one like it.'); } return; }
    if (R.sides) { setSide(R.sideOf?.(i.k ?? '') ?? 1); setPurse([]); } setE(i.e ? String(i.e) : '');
    setWas(i.k); const s = R.sideOf?.(i.k ?? '') ?? side, text = (n: number) => R.open?.(n, s) ?? (n < 0 ? `−${-n}` : String(n)); setA(text(i.a)); setB(R.solo?.(s) ? '' : text(i.b)); setD(i.d !== undefined ? (R.under ? String(i.d) : text(i.d)) : ''); setFind(i.find); setEdit(i.id); setOn('a'); if (tab !== 'own') setWay('tiles'); };
  const drop1 = (id: string) => { put(x => ({ items: x.items.filter(i => i.id !== id) })); if (edit === id) clean(); };

  // (How to use: explorer/customStops.ts)
  useEffect(() => {
    shopTour.rule = R; shopTour.grade = grade;
    shopTour.now = () => ({ page, way, side, purse, a, b, d, e, find, on, edit, kind, many, test });
    shopTour.set = s => { if (s.page) setPage(s.page); if (s.way) setWay(s.way); if (s.side !== undefined) setSide(s.side); if (s.purse) setPurse(s.purse); if (s.a !== undefined) setA(s.a); if (s.b !== undefined) setB(s.b); if (s.d !== undefined) setD(s.d); if (s.e !== undefined) setE(s.e); if (s.find) setFind(s.find); if (s.on) setOn(s.on); if (s.edit !== undefined) setEdit(s.edit); if (s.kind) setKind(s.kind); if (s.many) setMany(s.many); if (s.test) setTest({ ...s.test, grade: test.grade }); setWord(''); };
  });
  useEffect(() => () => { shopTour.now = shopTour.set = shopTour.leave = shopTour.rule = undefined; }, []);

  useTiles(root, {
    drop: (tile, place) => {
      const [what, x, y] = tile.split(':');
      if (place === 'purse') { if (what !== 'c') return false; coin(x); return true; }
      if (what === 'q') return askAt(place as Spot);
      if (place === 'sum' && R.solve) { setWord('This one is worked out for you.'); return false; }
      if (place === 'sum') { setWord(`${R.boxes ? 'The number' : 'The answer'} is worked out for you. Only the ? can go there.`); return false; }
      const to = place as Box; if (what === 'd') { type(x, to); return true; }
      if (what === 'in') { const from = x as Box, d = val[from][Number(y)]; if (from === to) return false; if (R.dec || R.neg) { setOf[from](val[from].slice(0, Number(y)) + val[from].slice(Number(y) + 1)); type(d, to); return true; } if (val[to].length >= most[to]) return false; setOf[from](val[from].slice(0, Number(y)) + val[from].slice(Number(y) + 1)); setOf[to](val[to] + d); setOn(to); return true; }
      return false;
    },
    out: tile => { const [, x, y] = tile.split(':'), from = x as Box; if (x === 'purse') { setPurse(l => l.filter((_, i) => i !== Number(y))); return; } setOf[from](val[from].slice(0, Number(y)) + val[from].slice(Number(y) + 1)); setOn(from); },
    over: (tile, row, after) => { const id = tile.slice(4); if (id === row) return; put(x => { const me = x.items.find(i => i.id === id); if (!me) return {}; const l = x.items.filter(i => i.id !== id), k = l.findIndex(i => i.id === row) + (after ? 1 : 0), n = [...l.slice(0, k), me, ...l.slice(k)]; return n.every((i, j) => i === x.items[j]) ? {} : { items: n }; }); },
  });

  // ——— the keyboard: 7 + 5 (7 - 5), Enter ———
  const onward = () => setOn(T3 && on === 'b' ? 'd' : 'b');
  const keys = useRef({ type, back, add, setOn, onward, turnAsk, page, way, sign: R.key, under: R.under, dec: R.dec, neg: R.neg });
  useEffect(() => { keys.current = { type, back, add, setOn, onward, turnAsk, page, way, sign: R.key, under: R.under, dec: R.dec, neg: R.neg }; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = keys.current; if (k.page !== 'make' || k.way === 'made' || k.way === 'opts' || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, [role="dialog"]')) return;
      if (/^\d$/.test(e.key)) k.type(e.key); else if (k.neg && (e.key === '-' || e.key === '−')) k.type('−'); else if (k.dec && (e.key === '.' || e.key === ',')) k.type('.'); else if (k.under && e.key === '/') k.setOn('d'); else if (e.key.length === 1 && k.sign.includes(e.key)) k.onward(); else if (e.key === 'Backspace') k.back(); else if (e.key === '?') k.turnAsk(); else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement && !e.target.matches('.cs .mxp, .cs-tile'))) k.add(); /* (the tab or the digit just pressed still has the focus: Enter adds) */ else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, []);

  // ——— the test: kept, started ———
  const named = (): CustomTest => ({ ...test, at: Date.now(), name: test.name.trim() || `Test ${mine.filter(m => m.id !== test.id).length + 1}` });
  const [kept, setKept] = useState(false);
  useEffect(() => { setKept(false); }, [test]);
  const save = (): CustomTest => { const n = named(); if (!saveCustom(n)) setWord('This browser keeps nothing: the test can only be started.'); setMine(loadCustom(op, grade)); saveDraft(op, grade, null); return n; };
  const keep = () => { const n = save(); setTest(n); window.setTimeout(() => setKept(true), 0); };
  const start = (c: CustomTest) => { saveDraft(op, grade, null); t.startCustom(c); };
  const anew = () => { saveDraft(op, grade, null); setTest(blank()); clean(); setWay('made'); setPage('make'); };
  const change = (c: CustomTest) => { setTest(c); clean(); setPage('make'); };
  const { time } = test, span = time.how === 'all' ? WHOLE : EACH;
  const setHow = (how: CustomTest['time']['how']) => put(x => ({ time: how === 'all' ? { how, secs: Math.max(60, Math.ceil((x.items.length * EACH.first) / 30) * 30) } : { how, secs: EACH.first } }));
  const points = useMemo(() => pointsOf(test), [test]);

  // ——— Exit: a test that is not kept is asked about ———
  const same = mine.find(m => m.id === test.id), unsaved = a !== '' || b !== '' || d !== '' || e !== '' || purse.length > 0 || (items.length > 0 && (!same || JSON.stringify([same.items, same.time, same.answer, same.view, same.mix, same.name]) !== JSON.stringify([items, test.time, test.answer, test.view, test.mix, test.name])));
  const [quit, setQuit] = useState<false | 'exit' | 'new'>(false), out = () => { saveDraft(op, grade, null); t.newTest(); }, leave = () => { if (unsaved) setQuit('exit'); else out(); }, again = () => { if (unsaved) setQuit('new'); else anew(); };
  useEffect(() => { shopTour.leave = leave; });
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => { const q = window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)'), f = () => setSlot(q.matches ? document.querySelector<HTMLElement>('[data-frame-row]') : null); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);

  const gone = mine.find(m => m.id === ask);
  const names = R.named?.(side) ?? R.boxes, seen = (k: Box): string => (R.solve && find === k ? (ready ? String(full4[k]) : '') : val[k]), words = (k: Box) => <small>{find === k ? (seen(k) ? `it is ${seen(k)}` : R.solve ? 'to find' : 'type its number') : k === 'a' ? names?.[0] ?? 'first number' : k === 'd' && T3 ? (names as readonly string[])[2] : names?.[1] ?? 'second number'}</small>;
  const number = (k: Box) => {
    const v = seen(k), hid = find === k, pre = R.pre?.(side);
    return (
      <div className={`cs-box ${on === k ? 'is-on' : ''} ${hid ? 'is-hid' : ''}`} data-drop={k} role="button" tabIndex={0} aria-label={`${R.boxes ? `The ${names![k === 'a' ? 0 : 1]}` : k === 'a' ? 'The first number' : 'The second number'}: ${v || 'empty'}${hid ? ', the student finds it' : ''}`} onClick={() => setOn(k)} onKeyDown={e => { if (e.key === ' ') { e.preventDefault(); setOn(k); } }}>
        <div className="cs-in">{pre && <i className="cs-pre0">{pre}</i>}{hid ? <span className="cs-tile is-ask">?</span> : v ? [...v].map((d, i) => <span key={`${i}${d}`} data-tile={`in:${k}:${i}`} className={`cs-tile is-in ${d === '.' ? 'is-dot' : d === '−' ? 'is-neg' : ''}`}>{d}</span>) : <span className="cs-tile is-empty" />}</div>
        {!R.under && words(k)}
      </div>
    );
  };
  // (it. 1252) two fractions: under each top its line and the bottom, one and the same in both; typed once
  const bottom = (k: 'a' | 'b') => { const to: Box = R.four && k === 'b' ? 'e' : 'd', v = seen(to), hid = find === to; return <div className={`cs-box is-low ${on === to ? 'is-on' : ''} ${hid ? 'is-hid' : ''}`} data-drop={to} role="button" tabIndex={k === 'a' || R.four ? 0 : -1} aria-label={`${R.under}${R.four ? '' : ', the same in both'}: ${v || 'empty'}${hid ? ', the student finds it' : ''}`} onClick={() => setOn(to)} onKeyDown={x => { if (x.key === ' ') { x.preventDefault(); setOn(to); } }}><div className="cs-in">{hid ? <span className="cs-tile is-ask">?</span> : v ? [...v].map((x, i) => <span key={`${i}${x}`} data-tile={`in:${to}:${i}`} className="cs-tile is-in">{x}</span>) : <span className="cs-tile is-empty" />}</div></div>; };
  const fraction = (k: 'a' | 'b') => <div className="cs-fr">{number(k)}<i className="cs-bar" aria-hidden="true" />{bottom(k)}<div className={`cs-box is-word ${find === k || (k === 'b' && find === 'e') ? 'is-hid' : ''}`} onClick={() => setOn(k)}>{words(k === 'b' && find === 'e' ? 'e' : k)}</div></div>;
  const sum = C ? (purse.length && !no ? C.sum(purse, side) : null) : ready ? R.total?.(full4.a, full4.b, full4.d, k2, full4.e) ?? R.of(full4.a, full4.b) : null, told = ready && R.said ? R.said(full4.a, full4.b, full4.d, k2, full4.e) : sum, third = C ? C.third?.(side) ?? 'how much' : R.third?.(side) ?? R.boxes?.[2] ?? 'the answer';
  const sides = R.sides && <div className={`cs-pen ${R.sides.length > 2 ? `is-${R.sides.length}` : ''}`}><Pick name="" label={R.sides.join(' or ')} value={String(side)} set={v => turn(Number(v))} of={R.sides.map((s, i) => [String(i), s] as const)} /></div>;
  const total = <p className="cs-total" aria-live="polite"><b>{items.length}</b> question{items.length === 1 ? '' : 's'} · <b>{points}</b> point{points === 1 ? '' : 's'}</p>;
  const vars = { '--c': CUSTOM.color, '--p': `color-mix(in srgb, ${CUSTOM.color} 42%, #1f242e)` } as CSSProperties;
  const top = (
      <div className="cs-top" style={vars}>
        <div className="mxp-tray" role="tablist" aria-label="Custom tests">
          <button type="button" role="tab" aria-selected={page === 'make'} className={`mxp ${page === 'make' ? 'is-on' : ''}`} onClick={() => setPage('make')}>Build a test</button>
          <button type="button" role="tab" aria-selected={page === 'list'} className={`mxp ${page === 'list' ? 'is-on' : ''}`} onClick={() => { setMine(loadCustom(op, grade)); setPage('list'); }}>My tests{mine.length ? ` (${mine.length})` : ''}</button>
        </div>
        <HowToUseButton onClick={() => shopTour.start?.()} disabled={false} />
        {page === 'make' && <label className="cs-name"><span>Name</span><input value={test.name} maxLength={28} placeholder="Ana, Monday" autoComplete="off" onChange={e => { const v = e.target.value; put(() => ({ name: v })); }} /></label>}
        {page === 'make' && total}
      </div>
  );
  const foot = (
    <div className="cs-foot">
      <button type="button" data-start-custom className={START_TEST} disabled={!items.length} onClick={() => start(save())}><KeyWords n="play" t="Start test" /></button>
      <button type="button" data-save className={SHOW_ME} disabled={!items.length || kept} onClick={keep}><KeyWords n="check" t={kept ? 'Saved' : 'Save'} /></button>
      <button type="button" data-new className={NEXT} disabled={!items.length} onClick={again}><KeyWords n="pencil" t="New test" /></button>
      <button type="button" data-exit className="mxk mxk-push mxk-cl" onClick={leave}><KeyWords n="exit" t="Exit" /></button>
    </div>
  );
  return (
    <div ref={root} className="cs animate-demo-in" data-tone={(grade ?? 0) > 5 ? 'new' : undefined} data-custom-shop style={vars}>
      {slot ? createPortal(top, slot) : top}

      {page === 'list' ? (
        mine.length ? <ul className="cs-tests">{mine.map(m => (
          <li key={m.id}>
            <div><h4>{m.name}</h4><p>{m.items.length} question{m.items.length === 1 ? '' : 's'} · {pointsOf(m)} points · {timeSay(m.time)}</p><p className="cs-few">{m.items.slice(0, 3).map(i => <Shown key={i.id} i={i} R={R} />)}{m.items.length > 3 && <span>…</span>}</p></div>
            <div className="cs-row"><button type="button" data-start-mine className="mxk mxk-mini mxk-ck" onClick={() => start(m)}><KeyWords n="play" t="Start" /></button><button type="button" className="mxk mxk-mini mxk-nv" onClick={() => change(m)}><KeyWords n="pencil" t="Change" /></button><button type="button" className="mxk mxk-mini mxk-dk" onClick={() => setAsk(m.id)}><KeyWords n="close" t="Delete" /></button></div>
          </li>))}</ul>
          : <p className="cs-none">No tests kept yet. Build the first one.</p>
      ) : (<>
        <div className="cs-main">
          <section className="cs-bench" aria-label="Make a question">
            <Pick name="" label="The way to make a question" value={tab} set={v => setWay(v === 'own' ? 'tiles' : v)} of={[['made', 'Made for you'], ['own', 'Write your own'], ['opts', 'Options']]} />
            {/* (it. 1249) three sheets in one place, as high as the highest: nothing moves as we go from one to another */}
            <div className={`cs-pan cs-pre ${tab === 'made' ? '' : 'is-off'}`} inert={tab !== 'made'}>
              <p className="cs-say" role="status">{word ? <b>{word}</b> : 'Choose a kind, and how many.'}</p>
              {sides}
              <div className="cs-3 cs-made" role="radiogroup" aria-label="What kind of questions">{R.kinds.filter(k => !R.sides || k.side === side).map(k => <button key={k.id} type="button" role="radio" aria-checked={k.id === kind} className={`mxq is-row ${k.id === kind ? 'is-on' : ''}`} onClick={() => setKind(k.id)}><span>{k.say}</span><em>{typeof k.eg === 'string' ? fracNodes(k.eg) : k.eg}</em></button>)}</div>
              <div className="cs-3 cs-row"><div className="cs-many"><Stepper label="One less" onClick={() => setMany(n => n - 1)} disabled={many <= 1}>−</Stepper><b>{many}</b><Stepper label="One more" onClick={() => setMany(n => n + 1)} disabled={many >= 20}>+</Stepper></div><button type="button" data-made className={CHECK} disabled={full} onClick={addMade}><KeyWords n="plus" t={`Add ${many} of these`} /></button></div>
            </div>
            <div className={`cs-pan cs-own ${tab === 'own' ? '' : 'is-off'}`} inert={tab !== 'own'}>
              <div className="cs-eq" data-op={op} data-fr={R.under ? '' : undefined} data-dec={R.pre?.(side) ? '' : undefined} data-pt={R.dec ? '' : undefined} data-pow={R.pow?.(side) ? '' : undefined} data-six={R.tour ? '' : undefined} data-solo={solo ? '' : undefined} data-t3={T3 && R.most3 ? '' : undefined}>{C ? <div className="cs-box cs-purse is-on" data-drop="purse"><div className="cs-in">{purse.length ? purse.map((c, i) => <button key={`${i}${c}`} type="button" data-tile={`in:purse:${i}`} className="cs-coin" aria-label={`Take out a ${C.name(c)}`} onClick={() => setPurse(l => l.filter((_, j) => j !== i))}>{C.pic(c)}</button>) : <span className="cs-tile is-empty" />}</div><small>{C.word ?? 'the coins'}</small></div> : <>{R.under ? fraction('a') : number('a')}{!solo && <span className={`cs-op ${sign.length > 1 ? 'is-w' : ''}`}>{withX(sign)}</span>}{R.under ? fraction('b') : !solo && number('b')}</>}{T3 ? <><span className={`cs-op ${(R.signs3?.[side] ?? sign).length > 1 ? 'is-w' : ''}`}>{withX(R.signs3?.[side] ?? sign)}</span>{number('d')}{R.tail?.[side] && <span className="cs-op is-tail">{R.tail[side]}</span>}</> : <><span className="cs-op">{R.after?.[side] ?? '='}</span>
                <div className={`cs-box is-sum ${find === 'sum' ? 'is-hid' : ''}`} data-drop="sum"><div className="cs-in">{find === 'sum' ? <span className="cs-tile is-ask">?</span> : <span className="cs-tile is-given">{sum ?? ''}</span>}</div><small>{find === 'sum' ? (sum === null || !told ? third : `it is ${told}`) : third}</small></div></>}
              </div>
              <p className="cs-say" role="status">{word || (no && !soft) ? <b>{word || no}</b> : no ? no : hard ? <>{/^[a-z] /.test(hard.say) && !/^a /.test(hard.say) ? hard.say : hard.say[0].toUpperCase() + hard.say.slice(1)}<span className="cs-stars">{[1, 2, 3].map(n => <Star key={n} on={n <= hard.pts} />)}</span></> : C ? C.hint ?? 'Drag or tap the coins.' : way === 'hand' ? (R.boxes ? 'Write a number on the paper.' : 'Write a question on the paper.') : 'Drag or tap the digits.'}</p>
              {sides || <div className="cs-pen"><Pick name="" label="Digits or by hand" value={way === 'hand' ? 'hand' : 'tiles'} set={setWay} of={[['tiles', 'Digits'], ['hand', 'By hand']]} /></div>}
              <div className="cs-ways">
                {R.coins && <div className={`cs-tray is-coins ${R.coins.kinds ? 'is-nums' : ''} ${C ? '' : 'is-off'}`} inert={!C}>
                  {R.coins.all.map(c => <button key={c} type="button" data-tile={`c:${c}`} className="cs-tile is-coin" aria-label={`A ${R.coins!.name(c)}`} onClick={() => coin(c)}>{R.coins!.pic(c, true)}</button>)}
                  <button type="button" className="cs-tile is-key" aria-label="Take back the last coin" onClick={back} disabled={!purse.length}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6.500-7zM12 9.500l5 5M17 9.500l-5 5" /></svg></button>
                </div>}
                <div className={`cs-tray ${way === 'hand' || C ? 'is-off' : ''}`} inert={way === 'hand' || !!C}>
                  {DIGITS.map(d => { const key = <button key={d} type="button" data-tile={`d:${d}`} className="cs-tile" onClick={() => type(d)}>{d}</button>; return R.neg && d === '0' ? <span key={d} className="cs-two">{key}<button type="button" data-tile="d:−" className="cs-tile" aria-label="The minus: below zero" onClick={() => type('−')}>−</button></span> : R.dec && d === '0' ? <span key={d} className="cs-two">{key}<button type="button" data-tile="d:." className="cs-tile is-dot" aria-label="The decimal point" onClick={() => type('.')}>.</button></span> : key; })}
                  <button type="button" data-tile="q:" className="cs-tile is-ask" title="What the student has to find: drag it to a number" aria-label="The question mark: what the student has to find" onClick={turnAsk}>?</button>
                  <button type="button" className="cs-tile is-key" aria-label="Take back the last digit" onClick={back} disabled={!a && !b && !d}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6.500-7zM12 9.500l5 5M17 9.500l-5 5" /></svg></button>
                </div>
                {!R.sides && <div className={way === 'hand' ? '' : 'is-off'} inert={way !== 'hand'}><HandPad on={way === 'hand'} sign={R.sign as '+' | '−' | '×' | '÷'} most={Math.max(...(R.most ?? [MOST_DIGITS]))} eg={R.eg} start={R.start} dec={R.dec ? R.places ?? 2 : 0} onNumbers={(x, y) => { const got = R.hand?.(x, y) ?? null; if (typeof got === 'string') { setWord(got); return; } if (!got && !y && x.replace('.', '').length > most[on === 'b' || (a && !b) ? 'b' : 'a']) { setWord(`Up to ${most.b} digits there.`); return; } if (got) { setA(got[0]); setB(got[1]); setOn('b'); } else if (y !== null) { setA(x); setB(y); setOn('b'); } else if (on === 'b' || (a && !b)) { setB(x); setOn('b'); } else { setA(x); setOn('b'); } }} /></div>}
              </div>
              <div className="cs-row"><button type="button" data-add className={CHECK} disabled={!ready} onClick={add}><KeyWords n={edit ? 'check' : 'plus'} t={edit ? 'Change it' : 'Add to the test'} /></button><button type="button" className={NEXT} disabled={!a && !b && !d && !edit && !purse.length} onClick={() => clean()}><KeyWords n="again" t={edit ? 'Leave it' : 'Clear'} /></button></div>
            </div>
            {/* (Julian: never the word « Time »: No time, Whole test, Each question say it themselves) */}
            <div className={`cs-pan cs-o ${tab === 'opts' ? '' : 'is-off'}`} inert={tab !== 'opts'}>
              <p className="cs-say">You can leave these as they are.</p>
              <div className={`cs-3 cs-time ${time.how === 'none' ? 'is-free' : ''}`}><Pick name="" label="Time" value={time.how} set={setHow} of={[['none', 'No time'], ['all', 'Whole test'], ['each', 'Each question']]} />
                <div className="cs-mins" inert={time.how === 'none'}><Stepper label="Less time" disabled={time.secs <= span.min} onClick={() => put(x => ({ time: { ...x.time, secs: Math.max(span.min, x.time.secs - span.by) } }))}>−</Stepper><SevenSeg text={clock(time.how === 'none' ? 0 : time.secs).padStart(5, '0')} color={time.how === 'none' ? '#54575e' : CUSTOM.color} label={timeSay(time)} /><Stepper label="More time" disabled={time.secs >= span.max} onClick={() => put(x => ({ time: { ...x.time, secs: Math.min(span.max, x.time.secs + span.by) } }))}>+</Stepper></div></div>
              <div className="cs-3 cs-set">
                <Pick name="Answers" value={test.answer} set={v => put(() => ({ answer: v }))} of={[['write', 'Write it'], ['choice', 'Pick one']]} />
                <Pick<Look> name={R.look.name} value={test.view} set={v => put(() => ({ view: v }))} of={R.look.of} />
                <Pick name="Order" value={test.mix ? 'mix' : 'as'} set={v => put(() => ({ mix: v === 'mix' }))} of={[['as', 'As here'], ['mix', 'Mixed', 'In another order every time']]} />
              </div>
            </div>
          </section>
          <section className="cs-list" aria-label="The test">
            {items.length ? <ol ref={list} data-roll>{items.map((i, n) => (
              <li key={i.id} data-row={i.id} data-whole className={`${fresh.includes(i.id) ? 'is-new' : ''} ${edit === i.id ? 'is-open' : ''}`}>
                <span data-tile={`row:${i.id}`} className="cs-grip" title="Drag it to another place" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2.500 3h.01M7.500 3h.01M2.500 8h.01M7.500 8h.01M2.500 13h.01M7.500 13h.01" /></svg>{n + 1}</span>
                <button type="button" className="cs-it" aria-label={`Question ${n + 1}: ${i.k && i.k !== R.coins?.kind && R.boxed && !R.boxed(i.k, i) ? 'another one like it' : 'change it'}`} onClick={() => open(i)}><Shown i={i} R={R} /></button>
                <button type="button" className="cs-stars" aria-label={`${i.pts} point${i.pts > 1 ? 's' : ''}: change`} title="How many points it is worth" onClick={() => put(x => ({ items: x.items.map(z => (z.id === i.id ? { ...z, pts: (z.pts % 3 + 1) as Points } : z)) }))}>{[1, 2, 3].map(s => <Star key={s} on={s <= i.pts} />)}</button>
                <button type="button" className="cs-off" aria-label={`Take question ${n + 1} out`} title="Take it out" onClick={() => drop1(i.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
              </li>))}</ol>
              : <div className="cs-empty"><b>The test is empty</b><span>Choose a kind, and add some. Or write your own.</span></div>}
            <div className="cs-sum"><span className="cs-how">{[time.how === 'none' ? 'No time' : timeSay(time), test.answer === 'write' ? 'written' : 'picked', ...(test.view !== R.look.of[0][0] ? [R.look.say] : []), ...(test.mix ? ['mixed'] : [])].join(' · ')}</span>{total}</div>
          </section>
          {foot}
        </div>
      </>)}
      {/* (Julian: "the same window, with the red button in its corner, Yes and No in their colours") */}
      {quit && <TestDialog id="leave-shop" title={quit === 'new' ? 'Start a new test without saving?' : 'Exit without saving?'} oneLine onClose={() => setQuit(false)} ok={() => { const how = quit; setQuit(false); if (how === 'new') anew(); else out(); }} okLabel="Yes" closeLabel="No">
        <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-balance text-zinc-300">This test is not saved. If you {quit === 'new' ? 'start a new one' : 'exit'} now, you lose {items.length ? <>its <b className="text-white">{items.length}</b> question{items.length === 1 ? '' : 's'}</> : 'the question you began'}.</p>
      </TestDialog>}
      {gone && <TestDialog id="drop-test" title={`Delete ${gone.name}?`} oneLine onClose={() => setAsk(null)} ok={() => { dropCustom(gone.id); setMine(loadCustom(op, grade)); setAsk(null); if (test.id === gone.id) anew(); setPage('list'); }} okLabel="Yes" closeLabel="No">
        <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-balance text-zinc-300">Its <b className="text-white">{gone.items.length}</b> question{gone.items.length === 1 ? '' : 's'} will be deleted. You can’t get them back.</p>
      </TestDialog>}
    </div>
  );
}
