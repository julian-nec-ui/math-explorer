"use client";

// (it. 1241, Julian: "when we go into Custom: how do we let the parent or the tutor make that test? Drag and drop … and write the number by hand, then turn it into print")
// the workshop: one question at a time above, the test that grows beside it, the time, the points, the tests kept. What a test is: customModel.ts
import './shop.css';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { KeyWords } from '../../ui/KeyIcon';
import SevenSeg from '../../math/SevenSeg';
import { useGrade } from '../../roadmap/grades';
import { dropCustom, loadCustom, loadDraft, saveCustom, saveDraft } from '../../../lib/testStore';
import { CUSTOM, type Find } from '../model/additionModel';
import { CHECK, NEXT, SHOW_ME, START_TEST, Stepper } from '../testUi';
import type { AdditionTest } from '../useAdditionTest';
import { clock, EACH, emptyTest, fill, KINDS, levelOfItem, MOST_DIGITS, MOST_ITEMS, newId, pointsOf, timeSay, WHOLE, type CustomItem, type CustomTest, type Kind, type Points } from './customModel';
import { HandPad } from './HandPad';
import { useTiles } from './useTiles';

type Box = 'a' | 'b';
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const Star = ({ on }: { on: boolean }): ReactElement => <svg viewBox="0 0 24 24" aria-hidden="true" className={on ? 'on' : ''}><path d="M12 2.900l2.800 5.900 6.400.8-4.700 4.400 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400-4.700-4.400 6.400-.8z" /></svg>;
/** two or three things to choose from, one of them lit */
function Pick<T extends string>({ name, value, of, set }: { name: string; value: T; of: readonly (readonly [T, ReactNode, string?])[]; set: (v: T) => void }): ReactElement {
  return <div className="cs-pick"><span>{name}</span><div className="mxp-tray" role="radiogroup" aria-label={name}>{of.map(([v, say, title]) => <button key={v} type="button" role="radio" aria-checked={v === value} title={title} className={`mxp ${v === value ? 'is-on' : ''}`} onClick={() => set(v)}>{say}</button>)}</div></div>;
}
/** 7 + [?] = 12, as it stands in the list */
const Shown = ({ i }: { i: CustomItem }): ReactElement => { const n = (w: Find, v: number) => (i.find === w ? <i className="cs-q">?</i> : <b>{v}</b>); return <span className="cs-shown">{n('a', i.a)}<em>+</em>{n('b', i.b)}<em>=</em>{n('sum', i.a + i.b)}</span>; };

export function CustomShop({ t }: { t: AdditionTest }): ReactElement {
  const grade = useGrade(), [mine, setMine] = useState<CustomTest[]>(() => loadCustom('add', grade)), [page, setPage] = useState<'make' | 'list'>(t.making === 'list' ? 'list' : 'make');
  const [test, setTest] = useState<CustomTest>(() => loadDraft('add', grade) ?? emptyTest(grade));
  // ——— the question being made: its two numbers as they are written, which one the child finds, which box the digits go to ———
  const [a, setA] = useState(''), [b, setB] = useState(''), [find, setFind] = useState<Find>('sum'), [on, setOn] = useState<Box>('a'), [edit, setEdit] = useState<string | null>(null);
  const [way, setWay] = useState<'tiles' | 'hand' | 'made'>('tiles'), [kind, setKind] = useState<Kind>('ten'), [many, setMany] = useState(5), [word, setWord] = useState(''), [fresh, setFresh] = useState<string[]>([]), [ask, setAsk] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null), { items } = test, ready = a !== '' && b !== '' && Number(a) + Number(b) > 0, full = items.length >= MOST_ITEMS;
  const put = (f: (x: CustomTest) => Partial<CustomTest>) => setTest(x => ({ ...x, ...f(x) }));
  // (kept as it is made: left and opened again, it is still there)
  useEffect(() => { if (items.length) saveDraft(test); }, [test, items.length]);
  useEffect(() => { if (!word) return; const id = window.setTimeout(() => setWord(''), 2600); return () => window.clearTimeout(id); }, [word]);

  const val = { a, b }, setOf = { a: setA, b: setB };
  const type = (d: string, to: Box = on) => { const v = val[to], n = v === '0' ? d : v + d; if (n.length > MOST_DIGITS) { setWord(`Up to ${MOST_DIGITS} digits in a number.`); return; } setOf[to](n); setOn(to); };
  const back = () => { const k: Box = val[on] ? on : on === 'b' && a ? 'a' : on; setOf[k](val[k].slice(0, -1)); setOn(k); };
  const clean = () => { setA(''); setB(''); setFind('sum'); setOn('a'); setEdit(null); };
  const item = ready ? { a: Number(a), b: Number(b), find } : null, hard = item && levelOfItem(item);
  const add = () => {
    if (!item || !hard) return;
    if (edit) { put(x => ({ items: x.items.map(i => (i.id === edit ? { ...i, ...item, pts: i.a === item.a && i.b === item.b && i.find === item.find ? i.pts : hard.pts } : i)) })); setFresh([edit]); clean(); return; }
    if (full) { setWord(`That is ${MOST_ITEMS} questions, the most a test can have.`); return; }
    const id = newId(); put(x => ({ items: [...x.items, { id, ...item, pts: hard.pts }] })); setFresh([id]); clean();
  };
  const addMade = () => { const l = fill(kind, Math.min(many, MOST_ITEMS - items.length), items); if (!l.length) { setWord(`That is ${MOST_ITEMS} questions, the most a test can have.`); return; } put(x => ({ items: [...x.items, ...l] })); setFresh(l.map(i => i.id)); };
  // (the new ones are brought into sight)
  useEffect(() => { if (!fresh.length) return; const el = list.current, row = el?.querySelector<HTMLElement>(`[data-row="${fresh[fresh.length - 1]}"]`); if (el && row) el.scrollTo({ top: row.offsetTop - el.clientHeight + row.offsetHeight + 8, behavior: 'smooth' }); const id = window.setTimeout(() => setFresh([]), 1100); return () => window.clearTimeout(id); }, [fresh]);
  const open = (i: CustomItem) => { setA(String(i.a)); setB(String(i.b)); setFind(i.find); setEdit(i.id); setOn('a'); if (way === 'made') setWay('tiles'); };
  const drop1 = (id: string) => { put(x => ({ items: x.items.filter(i => i.id !== id) })); if (edit === id) clean(); };

  useTiles(root, {
    drop: (tile, place) => {
      const [what, x, y] = tile.split(':');
      if (what === 'q') { setFind(place as Find); return true; }
      if (place === 'sum') { setWord('The answer is worked out for you. Only the ? can go there.'); return false; }
      const to = place as Box; if (what === 'd') { type(x, to); return true; }
      if (what === 'in') { const from = x as Box, d = val[from][Number(y)]; if (from === to) return false; if (val[to].length >= MOST_DIGITS) return false; setOf[from](val[from].slice(0, Number(y)) + val[from].slice(Number(y) + 1)); setOf[to](val[to] + d); setOn(to); return true; }
      return false;
    },
    out: tile => { const [, x, y] = tile.split(':'), from = x as Box; setOf[from](val[from].slice(0, Number(y)) + val[from].slice(Number(y) + 1)); setOn(from); },
    over: (tile, row, after) => { const id = tile.slice(4); if (id === row) return; put(x => { const me = x.items.find(i => i.id === id); if (!me) return {}; const l = x.items.filter(i => i.id !== id), k = l.findIndex(i => i.id === row) + (after ? 1 : 0), n = [...l.slice(0, k), me, ...l.slice(k)]; return n.every((i, j) => i === x.items[j]) ? {} : { items: n }; }); },
  });

  // ——— the keyboard: 7 + 5, Enter ———
  const keys = useRef({ type, back, add, setOn, setFind, find, page, way });
  useEffect(() => { keys.current = { type, back, add, setOn, setFind, find, page, way }; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = keys.current; if (k.page !== 'make' || k.way === 'made' || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, [role="dialog"]')) return;
      if (/^\d$/.test(e.key)) k.type(e.key); else if (e.key === '+') k.setOn('b'); else if (e.key === 'Backspace') k.back(); else if (e.key === '?') k.setFind(k.find === 'sum' ? 'b' : k.find === 'b' ? 'a' : 'sum'); else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) k.add(); else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, []);

  // ——— the test: kept, started ———
  const named = (): CustomTest => ({ ...test, at: Date.now(), name: test.name.trim() || `Test ${mine.filter(m => m.id !== test.id).length + 1}` });
  const [kept, setKept] = useState(false);
  useEffect(() => { setKept(false); }, [test]);
  const save = (): CustomTest => { const n = named(); if (!saveCustom(n)) setWord('This browser keeps nothing: the test can only be started.'); setMine(loadCustom('add', grade)); saveDraft(null); return n; };
  const keep = () => { const n = save(); setTest(n); window.setTimeout(() => setKept(true), 0); };
  const start = (c: CustomTest) => { saveDraft(null); t.startCustom(c); };
  const anew = () => { saveDraft(null); setTest(emptyTest(grade)); clean(); setPage('make'); };
  const change = (c: CustomTest) => { setTest(c); clean(); setPage('make'); };
  const { time } = test, span = time.how === 'all' ? WHOLE : EACH;
  const setHow = (how: CustomTest['time']['how']) => put(x => ({ time: how === 'all' ? { how, secs: Math.max(60, Math.ceil((x.items.length * EACH.first) / 30) * 30) } : { how, secs: EACH.first } }));
  const points = useMemo(() => pointsOf(test), [test]);

  const number = (k: Box) => {
    const v = val[k], hid = find === k;
    return (
      <div className={`cs-box ${on === k ? 'is-on' : ''} ${hid ? 'is-hid' : ''}`} data-drop={k} role="button" tabIndex={0} aria-label={`${k === 'a' ? 'The first' : 'The second'} number: ${v || 'empty'}${hid ? ', the student finds it' : ''}`} onClick={() => setOn(k)} onKeyDown={e => { if (e.key === ' ') { e.preventDefault(); setOn(k); } }}>
        <div className="cs-in">{hid ? <span className="cs-tile is-ask">?</span> : v ? [...v].map((d, i) => <span key={`${i}${d}`} data-tile={`in:${k}:${i}`} className="cs-tile is-in">{d}</span>) : <span className="cs-tile is-empty" />}</div>
        <small>{hid ? (v ? `it is ${v}` : 'type its number') : k === 'a' ? 'first number' : 'second number'}</small>
      </div>
    );
  };
  const sum = ready ? Number(a) + Number(b) : null;
  return (
    <div ref={root} className="cs animate-demo-in" data-custom-shop style={{ '--c': CUSTOM.color, '--p': `color-mix(in srgb, ${CUSTOM.color} 42%, #1f242e)` } as CSSProperties}>
      <div className="cs-top">
        <div className="mxp-tray" role="tablist" aria-label="Custom tests">
          <button type="button" role="tab" aria-selected={page === 'make'} className={`mxp ${page === 'make' ? 'is-on' : ''}`} onClick={() => setPage('make')}>Build a test</button>
          <button type="button" role="tab" aria-selected={page === 'list'} className={`mxp ${page === 'list' ? 'is-on' : ''}`} onClick={() => { setMine(loadCustom('add', grade)); setPage('list'); }}>My tests{mine.length ? ` (${mine.length})` : ''}</button>
        </div>
        {page === 'make' && <label className="cs-name"><span>Name</span><input value={test.name} maxLength={28} placeholder="Ana, Monday" autoComplete="off" onChange={e => { const v = e.target.value; put(() => ({ name: v })); }} /></label>}
        {page === 'make' && <p className="cs-total" aria-live="polite"><b>{items.length}</b> question{items.length === 1 ? '' : 's'} · <b>{points}</b> point{points === 1 ? '' : 's'}</p>}
      </div>

      {page === 'list' ? (
        mine.length ? <ul className="cs-tests">{mine.map(m => (
          <li key={m.id}>
            <div><h4>{m.name}</h4><p>{m.items.length} question{m.items.length === 1 ? '' : 's'} · {pointsOf(m)} points · {timeSay(m.time)}</p><p className="cs-few">{m.items.slice(0, 3).map(i => <Shown key={i.id} i={i} />)}{m.items.length > 3 && <span>…</span>}</p></div>
            {ask === m.id ? <div className="cs-row"><span>Delete it?</span><button type="button" className="mxk mxk-mini mxk-cl" onClick={() => { dropCustom(m.id); setMine(loadCustom('add', grade)); setAsk(null); if (test.id === m.id) anew(); setPage('list'); }}>Yes, delete</button><button type="button" className="mxk mxk-mini mxk-dk" onClick={() => setAsk(null)}>No</button></div>
              : <div className="cs-row"><button type="button" data-start-mine className="mxk mxk-mini mxk-ck" onClick={() => start(m)}><KeyWords n="play" t="Start" /></button><button type="button" className="mxk mxk-mini mxk-nv" onClick={() => change(m)}><KeyWords n="pencil" t="Change" /></button><button type="button" className="mxk mxk-mini mxk-dk" onClick={() => setAsk(m.id)}><KeyWords n="close" t="Delete" /></button></div>}
          </li>))}</ul>
          : <p className="cs-none">No tests kept yet. Build the first one.</p>
      ) : (<>
        <div className="cs-main">
          <section className="cs-bench" aria-label="Make a question">
            <div className="cs-eq">{number('a')}<span className="cs-op">+</span>{number('b')}<span className="cs-op">=</span>
              <div className={`cs-box is-sum ${find === 'sum' ? 'is-hid' : ''}`} data-drop="sum"><div className="cs-in">{find === 'sum' ? <span className="cs-tile is-ask">?</span> : <span className="cs-tile is-given">{sum ?? ''}</span>}</div><small>{find === 'sum' ? (sum === null ? 'the answer' : `it is ${sum}`) : 'the answer'}</small></div>
            </div>
            <p className="cs-say" role="status">{word ? <b>{word}</b> : hard ? <>{hard.say[0].toUpperCase() + hard.say.slice(1)}<span className="cs-stars">{[1, 2, 3].map(n => <Star key={n} on={n <= hard.pts} />)}</span></> : 'Drag the digits into the boxes, or tap them.'}</p>
            <Pick name="" value={way} set={setWay} of={[['tiles', 'Digits'], ['hand', 'By hand'], ['made', 'Made for you']]} />
            <div className="cs-ways">
              <div className={`cs-tray ${way === 'tiles' ? '' : 'is-off'}`} inert={way !== 'tiles'}>
                {DIGITS.map(d => <button key={d} type="button" data-tile={`d:${d}`} className="cs-tile" onClick={() => type(d)}>{d}</button>)}
                <button type="button" data-tile="q:" className="cs-tile is-ask" title="What the student has to find: drag it to a number" aria-label="The question mark: what the student has to find" onClick={() => setFind(find === 'sum' ? 'b' : find === 'b' ? 'a' : 'sum')}>?</button>
                <button type="button" className="cs-tile is-key" aria-label="Take back the last digit" onClick={back} disabled={!a && !b}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6.500-7zM12 9.500l5 5M17 9.500l-5 5" /></svg></button>
              </div>
              <div className={way === 'hand' ? '' : 'is-off'} inert={way !== 'hand'}><HandPad on={way === 'hand'} onNumbers={(x, y) => { if (y !== null) { setA(x); setB(y); setOn('b'); } else if (on === 'b' || (a && !b)) { setB(x); setOn('b'); } else { setA(x); setOn('b'); } }} /></div>
              <div className={`cs-made ${way === 'made' ? '' : 'is-off'}`} inert={way !== 'made'}>
                <div role="radiogroup" aria-label="What kind of questions">{KINDS.map(k => <button key={k.id} type="button" role="radio" aria-checked={k.id === kind} className={`mxq is-row ${k.id === kind ? 'is-on' : ''}`} onClick={() => setKind(k.id)}><span>{k.say}</span><em>{k.eg}</em></button>)}</div>
              </div>
            </div>
            {way === 'made' ? <div className="cs-row"><div className="cs-many"><Stepper label="One less" onClick={() => setMany(n => n - 1)} disabled={many <= 1}>−</Stepper><b>{many}</b><Stepper label="One more" onClick={() => setMany(n => n + 1)} disabled={many >= 20}>+</Stepper></div><button type="button" data-made className={CHECK} disabled={full} onClick={addMade}><KeyWords n="plus" t={`Add ${many} of these`} /></button></div>
              : <div className="cs-row"><button type="button" data-add className={CHECK} disabled={!ready} onClick={add}><KeyWords n={edit ? 'check' : 'plus'} t={edit ? 'Change it' : 'Add to the test'} /></button><button type="button" className={NEXT} disabled={!a && !b && !edit} onClick={clean}><KeyWords n="again" t={edit ? 'Leave it' : 'Clear'} /></button></div>}
          </section>
          <section className="cs-list" aria-label="The test">
            {items.length ? <ol ref={list} data-roll>{items.map((i, n) => (
              <li key={i.id} data-row={i.id} data-whole className={`${fresh.includes(i.id) ? 'is-new' : ''} ${edit === i.id ? 'is-open' : ''}`}>
                <span data-tile={`row:${i.id}`} className="cs-grip" title="Drag it to another place" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M2.500 3h.01M7.500 3h.01M2.500 8h.01M7.500 8h.01M2.500 13h.01M7.500 13h.01" /></svg>{n + 1}</span>
                <button type="button" className="cs-it" aria-label={`Question ${n + 1}: change it`} onClick={() => open(i)}><Shown i={i} /></button>
                <button type="button" className="cs-stars" aria-label={`${i.pts} point${i.pts > 1 ? 's' : ''}: change`} title="How many points it is worth" onClick={() => put(x => ({ items: x.items.map(z => (z.id === i.id ? { ...z, pts: (z.pts % 3 + 1) as Points } : z)) }))}>{[1, 2, 3].map(s => <Star key={s} on={s <= i.pts} />)}</button>
                <button type="button" className="cs-off" aria-label={`Take question ${n + 1} out`} title="Take it out" onClick={() => drop1(i.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
              </li>))}</ol>
              : <div className="cs-empty"><b>The test is empty</b><span>Make a question, then add it. Or let us make some for you.</span></div>}
          </section>
          <div className={`cs-time ${time.how === 'none' ? 'is-free' : ''}`}><Pick name="Time" value={time.how} set={setHow} of={[['none', 'No time'], ['all', 'Whole test'], ['each', 'Each question']]} />
            <div className="cs-mins" inert={time.how === 'none'}><Stepper label="Less time" disabled={time.secs <= span.min} onClick={() => put(x => ({ time: { ...x.time, secs: Math.max(span.min, x.time.secs - span.by) } }))}>−</Stepper><SevenSeg text={clock(time.how === 'none' ? 0 : time.secs).padStart(5, '0')} color={time.how === 'none' ? '#54575e' : CUSTOM.color} label={timeSay(time)} /><Stepper label="More time" disabled={time.secs >= span.max} onClick={() => put(x => ({ time: { ...x.time, secs: Math.min(span.max, x.time.secs + span.by) } }))}>+</Stepper></div></div>
          <div className="cs-set">
          <Pick name="Answers" value={test.answer} set={v => put(() => ({ answer: v }))} of={[['write', 'Write it'], ['choice', 'Pick one']]} />
          <Pick name="Shown" value={test.view} set={v => put(() => ({ view: v }))} of={[['line', 'On a line', '7 + 5 ='], ['column', 'In a column', 'One number under the other, with the carries. Only where the answer is asked']]} />
          <Pick name="Order" value={test.mix ? 'mix' : 'as'} set={v => put(() => ({ mix: v === 'mix' }))} of={[['as', 'As here'], ['mix', 'Mixed', 'In another order every time']]} />
        </div>
        <div className="cs-foot">
          <button type="button" data-start-custom className={START_TEST} disabled={!items.length} onClick={() => start(save())}><KeyWords n="play" t="Start test" /></button>
          <button type="button" data-save className={SHOW_ME} disabled={!items.length || kept} onClick={keep}><KeyWords n="check" t={kept ? 'Saved' : 'Save'} /></button>
          <button type="button" className={NEXT} disabled={!items.length} onClick={anew}><KeyWords n="pencil" t="New test" /></button>
        </div>
        </div>
      </>)}
    </div>
  );
}
