"use client";

// (it. 1145) the questions of Flat Shapes (grade 6) and Sine & Cosine (grade 11), for Show me, Try it and the test, made as those of grade 8 (g8Model.tsx): the
// wrong answers are the usual slips — the slanted side for the height, no half, 2πr for πr², sine for cosine, π for 2π. The pictures are the boards' own
import { useId, type ReactElement } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { f2, makeSh, SH_TABS, ShapeFig, shText, type ShEx } from '../../operations/grade6/shGeo';
import { LONG, makeWv, n2, PI_X, WaveFig, wvAt, wvEq, type WvEx } from '../../operations/grade11/waveGeo';
import { choice, Grow } from './g8Model';
import { Ok, hlOf } from './askUi';

const HlS = hlOf('bg-[#5fd0a5]/[0.2] shadow-[inset_0_-0.14em_0_rgba(95,208,165,0.8)]'), HlW = hlOf('bg-[#c3a8ff]/[0.2] shadow-[inset_0_-0.14em_0_rgba(195,168,255,0.8)]');
const N = ({ s }: { s: string }): ReactElement => <span className="whitespace-nowrap">{s}</span>;
type Lv = { id: string; label: string; color: string; lv: number; what: string };
const LEVEL: Pick<Lv, 'id' | 'label' | 'color' | 'lv'>[] = [{ id: 'beginner', label: 'Beginner', color: '#4ade80', lv: 0 }, { id: 'medium', label: 'Medium', color: '#38bdf8', lv: 1 }, { id: 'advanced', label: 'Advanced', color: '#a78bfa', lv: 2 }, { id: 'pro', label: 'Pro', color: '#fbbf24', lv: 3 }];

// ════════════════════ Flat Shapes ════════════════════
export type ShKind = 'around' | 'rect' | 'side' | 'para' | 'tri' | 'trap' | 'circ' | 'disc' | 'twin';
/** (its own id: many of them on a PDF's page) the board's picture: the outline and its letters are there, then these parts, one after the other. `q`: a question's, nothing more */
export const ShPic = ({ e, keys = ['m', 'q'], done = [], open, q }: { e: ShEx; keys?: string[]; done?: string[]; open?: boolean; q?: boolean }): ReactElement => { const id = useId().replace(/\W/g, ''); return <Grow keys={q ? [] : keys} open={open} h={200}>{(p, w, h) => <ShapeFig e={e} p={{ g: 1, s: 1, ...Object.fromEntries(done.map(k => [k, 1])), ...p }} w={w} h={h} id={`sh${id}`} room={!q && [...keys, ...done].includes('m')} />}</Grow>; };
const name = (e: ShEx) => SH_TABS[e.k].toLowerCase();
export function makeShQ(kind: ShKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const big = lv > 0 ? 1 : 0;
  if (kind === 'around') {
    const e = makeSh(r, r.pick(lv === 0 ? [0, 0, 2] : [0, 1, 2, 3]), big), { k, v } = e, T = shText(e), all = Number(T.round.split('= ')[1]);
    return { kind, ask: <>A {name(e)}: <N s={k === 3 ? `B = ${v.B}, b = ${v.b}, each slanted side ${v.l}` : k === 2 ? `a = ${v.a}, b = ${v.b}, c = ${v.c}` : `a = ${v.a}, b = ${v.b}`} />. <HlS>How far is it all the way around?</HlS></>, pic: <ShPic e={e} q />, ans: { t: 'num', v: all }, answer: `${all}`,
      steps: [{ text: <>Go all the way around and add its sides. {k === 2 ? <>Three sides</> : k === 3 ? <>The two bases, and the two slanted sides, {v.l} each</> : <>Each side is there twice</>}: <Ok>{all}</Ok>.</>, pic: <ShPic e={e} keys={['t']} open />, work: [{ l: <N s={T.round.replace(/ = .*/, '')} />, at: k === 2 ? 'Three' : k === 3 ? 'bases' : 'twice' }, { s: `= [${all}]`, big: true, at: `${all}` }] }] };
  }
  if (kind === 'side') {
    const e = makeSh(r, 0, big), { a, b } = e.v, area = a * b;
    return { kind, ask: <>A rectangle has the area {area}, and one side is {a}. <HlS>How long is the other side?</HlS></>, pic: <span className="text-[2rem] font-bold whitespace-nowrap">{a} · ? = {area}</span>, ans: { t: 'num', v: b }, answer: `${b}`,
      steps: [{ text: <>The area is one side times the other. So divide the area by the side we know: {area} ÷ {a} = <Ok>{b}</Ok>.</>, pic: <ShPic e={e} keys={['q']} open />, work: [{ l: <N s={`${a} · ? = ${area}`} />, at: 'times' }, { s: `${area} ÷ ${a} = [${b}]`, big: true, at: 'divide' }] }] };
  }
  if (kind === 'twin') {
    const e = makeSh(r, lv < 2 ? 2 : r.pick([2, 3]), 1), tri = e.k === 2, right = tri ? 'c · h ÷ 2' : '(B + b) · h ÷ 2';
    return { kind, ask: <><HlS>How do we find the area of this {name(e)}?</HlS></>, pic: <ShPic e={e} q />, ...choice(r, right, tri ? ['c · h', 'a · b', 'a + b + c'] : ['B · b · h', '(B + b) · h', 'B · h ÷ 2']),
      steps: [{ text: <>Turn a twin upside down beside it. Together they make {tri ? <>c times h</> : <>B plus b, times h</>}. One of them is half of that: <Ok><N s={right} /></Ok>.</>, pic: <ShPic e={e} open />, work: [{ l: <N s={tri ? 'both: c · h' : 'both: (B + b) · h'} />, at: 'Together' }, { l: <N s={`one: ${right}`} />, big: true, at: 'half' }] }] };
  }
  if (kind === 'circ' || kind === 'disc') {
    const e = makeSh(r, 4, big), R = e.v.r, around = f2(6.28 * R), area = f2(3.14 * R * R), circ = kind === 'circ', right = circ ? around : area;
    return { kind, ask: <>An extra: a circle, r = {R}. <HlS>{circ ? 'About how far is it around?' : 'About how much is its area?'}</HlS></>, pic: <ShPic e={e} q />, ...choice(r, right, circ ? [area, f2(3.14 * R), f2(12.56 * R), f2(6.28 * (R + 1))] : [around, f2(6.28 * R * R), f2(3.14 * R), f2(3.14 * (R + 1) ** 2)]),
      steps: [circ ? { text: <>Around a circle it is 2 times pi times r. Pi is about 3.14: 2 times 3.14 times {R} is about <Ok>{around}</Ok>.</>, pic: <ShPic e={e} keys={['t']} open />, work: [{ l: <N s="2 · π · r" />, at: 'pi' }, { l: <N s={`2 · 3.14 · ${R} ≈ ${around}`} />, big: true, at: 'about' }] }
        : { text: <>Its slices in a row make almost a rectangle: half the way around long, and r high. That is pi times r squared: 3.14 times {R * R} is about <Ok>{area}</Ok>.</>, pic: <ShPic e={e} keys={['m']} open />, work: [{ l: <N s="π · r²" />, at: 'pi' }, { l: <N s={`3.14 · ${R}² ≈ ${area}`} />, big: true, at: 'about' }] }] };
  }
  const k = { rect: 0, para: 1, tri: 2, trap: 3 }[kind], e = makeSh(r, k, big), { v } = e, T = shText(e), area = Number(T.ans.split('= ')[1]);
  const why = [<>Fill it with little squares: {v.b} rows, {v.a} in each. {v.a} times {v.b} is <Ok>{area}</Ok>.</>, <>Move the corner to the other side: a rectangle, {v.a} long and {v.h} high. Use the height, not the slanted side. {v.a} times {v.h} is <Ok>{area}</Ok>.</>,
    <>With its twin it makes {v.c} times {v.h}, that is {v.c * v.h}. The triangle is half of it: <Ok>{area}</Ok>.</>, <>With its twin it is {v.B} plus {v.b} long, {(v.B ?? 0) + v.b}, and {v.h} high. The trapezoid is half of that: <Ok>{area}</Ok>.</>][k];
  const say = [`a = ${v.a}, b = ${v.b}`, `a = ${v.a}, b = ${v.b}, h = ${v.h}`, `c = ${v.c}, h = ${v.h}`, `B = ${v.B}, b = ${v.b}, h = ${v.h}`][k];
  return { kind, ask: <>A {name(e)}: <N s={say} />. <HlS>What is its area?</HlS></>, pic: <ShPic e={e} q />, ans: { t: 'num', v: area }, answer: `${area}`,
    steps: [{ text: why, pic: <ShPic e={e} keys={k === 0 ? ['q'] : ['m', 'q']} open />, work: [{ l: <N s={`Area = ${T.rule}`} />, at: ['rows', 'rectangle', 'twin', 'twin'][k] }, { s: `${T.ans.replace(/= .*/, '')}= [${area}]`, big: true, at: ['times', 'Use', 'half', 'half'][k] }] }] };
}
const SHK: [ShKind[], string][] = [[['rect', 'around', 'side'], 'around it, and little squares inside'], [['para', 'tri', 'around', 'rect'], 'the parallelogram and the triangle'], [['trap', 'tri', 'twin', 'side'], 'the trapezoid, and twins'], [['circ', 'disc', 'trap', 'para'], 'all of them, and the circle as an extra']];
export const SH_LEVELS = LEVEL.map((l, i) => ({ ...l, kinds: SHK[i][0], what: SHK[i][1] }));

// ════════════════════ Sine & Cosine ════════════════════
export type WvKind = 'high' | 'low' | 'which' | 'value' | 'long' | 'many' | 'eq' | 'mid';
const WAY = ['x1', 'x2', 'x3', 'x4'];
/** the board's picture. `q`: a question's — the whole wave, nothing marked on it */
export const WvPic = ({ e, keys = [...WAY, 'h', 'w'], done = [], open, q, at }: { e: WvEx; keys?: string[]; done?: string[]; open?: boolean; q?: boolean; at?: number }): ReactElement => <Grow keys={q ? [] : keys} open={open} w={350} h={190}>{(p, w, h) => <WaveFig e={e} p={{ ...Object.fromEntries((q ? WAY : done).map(k => [k, 1])), ...p }} w={w} h={h} at={at} id={`wv${e.k}`} />}</Grow>;
const Big = ({ s }: { s: string }): ReactElement => <span className="inline-block whitespace-nowrap px-[0.8em] py-[0.5em] text-[2rem] font-bold" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{s}</span>;
export function makeWvQ(kind: WvKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const pick = (ks: number[]) => makeWv(r, r.pick(ks), lv);
  switch (kind) {
    case 'high': case 'low': {
      const e = pick(lv < 2 ? [0, 1] : [0, 1, 2, 3]), hi = kind === 'high', v = hi ? e.up + e.A : e.up - e.A;
      const steps = [{ text: <>The number in front is {e.A}{e.A === 1 ? ', not written' : ''}: it goes {e.A} up and {e.A} down{e.up ? <> from its middle, {e.up}</> : null}. So its {hi ? 'highest' : 'lowest'} point is at <Ok>{n2(v)}</Ok>.</>, pic: <WvPic e={e} keys={['h']} done={WAY} open />, work: [{ l: <N s={wvEq(e)} />, at: 'front' }, { l: <N s={hi ? `${e.up ? `${e.up} + ${e.A} = ` : ''}${n2(v)}` : `${e.up} − ${e.A} = ${n2(v)}`} />, big: true, at: 'So' }] }];
      const base = { kind, ask: <><N s={wvEq(e)} />. <HlW>What is the {hi ? 'highest' : 'lowest'} y it gets to?</HlW></>, pic: <Big s={wvEq(e)} />, steps };
      return hi ? { ...base, ans: { t: 'num', v }, answer: `${v}` } : { ...base, ...choice(r, n2(v), [n2(e.A + e.up), '0', n2(-e.A - e.up - 1), n2(v + 1), n2(v - 1), n2(-e.w - 3)].filter(w => w !== n2(v))) };
    }
    case 'which': {
      const e = pick(lv < 2 ? [0, 1] : [0, 1, 2]), v = e.cos ? 'Cosine' : 'Sine';
      return { kind, ask: <><HlW>Is this wave a sine or a cosine?</HlW></>, pic: <WvPic e={e} q />, ans: { t: 'choice', v, opts: ['Sine', 'Cosine'] }, answer: v,
        steps: [{ text: <>Look at x = 0. {e.cos ? <>It starts from its top: that is the <Ok>cosine</Ok>.</> : <>It starts from the middle, going up: that is the <Ok>sine</Ok>.</>}</>, pic: <WvPic e={e} at={0} />, work: [{ l: <N s={`x = 0:  y = ${n2(wvAt(e, 0))}`} />, at: 'Look' }, { l: <N s={wvEq(e)} />, big: true, at: 'that' }] }] };
    }
    case 'value': {
      const e = pick(lv < 2 ? [0, 1] : [0, 1, 3]), i = r.int(0, 3), v = n2(wvAt(e, (i * Math.PI) / 2)), at = PI_X(i * 3), where = ['at the start', 'a quarter of the way around', 'half way around', 'three quarters of the way around'][i];
      return { kind, ask: <><N s={wvEq(e)} />. <HlW>What is y when x = {at}?</HlW></>, pic: <Big s={wvEq(e)} />, ...choice(r, v, [n2(e.up + e.A), n2(e.up), n2(e.up - e.A), n2(e.up + e.A + 1), n2(e.up - e.A - 1)].filter(w => w !== v)),
        steps: [{ text: <>x = {at} is {where} the circle. There the {e.cos ? 'cosine' : 'sine'} is {n2(e.cos ? Math.cos((i * Math.PI) / 2) : Math.sin((i * Math.PI) / 2))}{e.A > 1 ? <>, times {e.A}</> : null}{e.up ? <>, plus {e.up}</> : null}. So y is <Ok>{v}</Ok>.</>, pic: <WvPic e={e} at={(i * Math.PI) / 2} />, work: [{ l: <N s={`${e.cos ? 'cos' : 'sin'} ${at} = ${n2(e.cos ? Math.cos((i * Math.PI) / 2) : Math.sin((i * Math.PI) / 2))}`} />, at: 'There' }, { l: <N s={`y = ${v}`} />, big: true, at: 'So' }] }] };
    }
    case 'long': case 'many': {
      const e = { ...makeWv(r, 2, lv), w: kind === 'many' ? r.int(2, 3) : r.int(1, 3) }, L = LONG(e.w);
      if (kind === 'many') return { kind, ask: <><N s={wvEq(e)} />. <HlW>How many whole waves are there from 0 to 2π?</HlW></>, pic: <Big s={wvEq(e)} />, ans: { t: 'num', v: e.w }, answer: `${e.w}`,
        steps: [{ text: <>The number beside x says how many waves stand from 0 to 2π. Here it is <Ok>{e.w}</Ok>.</>, pic: <WvPic e={e} keys={WAY} open />, work: [{ l: <N s={wvEq(e)} />, at: 'beside' }, { l: <N s={`${e.w} waves`} />, big: true, at: 'Here' }] }] };
      return { kind, ask: <><N s={wvEq(e)} />. <HlW>How long is one whole wave?</HlW></>, pic: <Big s={wvEq(e)} />, ...choice(r, L, ['2π', 'π', '2π/3', '4π', '3π', 'π/2'].filter(w => w !== L)),
        steps: [{ text: <>Without a number beside x, one wave is 2π long. {e.w === 1 ? <>Here there is none, so it is</> : <>Here there are {e.w} waves in the same room: 2π divided by {e.w} is</>} <Ok>{L}</Ok>.</>, pic: <WvPic e={e} keys={['w']} done={WAY} open />, work: [{ l: <N s={wvEq(e)} />, at: 'beside' }, { l: <N s={e.w === 1 ? '2π' : `2π ÷ ${e.w} = ${L}`} />, big: true, at: 'Here' }] }] };
    }
    case 'mid': {
      const e = makeWv(r, 3, lv);
      return { kind, ask: <><N s={wvEq(e)} />. <HlW>At which height is its middle?</HlW></>, pic: <WvPic e={e} q />, ans: { t: 'num', v: e.up }, answer: `${e.up}`,
        steps: [{ text: <>The number added at the end lifts the whole wave. Its middle is at <Ok>{e.up}</Ok>, not at 0.</>, pic: <WvPic e={e} keys={['h']} done={WAY} open />, work: [{ l: <N s={wvEq(e)} />, at: 'end' }, { s: `y = [${e.up}]`, big: true, at: 'middle' }] }] };
    }
    default: {
      const e = pick(lv < 2 ? [0, 1] : [0, 1, 2, 3]), right = wvEq(e), alt = (o: Partial<WvEx>) => wvEq({ ...e, ...o });
      return { kind, ask: <><HlW>Which equation is this wave?</HlW></>, pic: <WvPic e={e} q />, ...choice(r, right, [alt({ cos: !e.cos }), e.w > 1 ? alt({ w: 1 }) : alt({ A: e.A + 1 }), e.up ? alt({ up: 0 }) : alt({ w: e.w + 1 }), alt({ A: e.A + 2 }), alt({ up: e.up + 1 })]),
        steps: [{ text: <>It starts {e.cos ? 'from its top: a cosine' : 'from its middle, going up: a sine'}. It goes {e.A} up and {e.A} down{e.w > 1 ? <>, with {e.w} waves from 0 to 2π</> : null}{e.up ? <>, and its middle is at {e.up}</> : null}. So <Ok><N s={right} /></Ok>.</>, pic: <WvPic e={e} keys={['h', 'w']} done={WAY} open />, work: [{ l: <N s={`x = 0:  y = ${n2(wvAt(e, 0))}`} />, at: 'starts' }, { l: <N s={`${e.A} up, ${e.A} down`} />, at: 'goes' }, { l: <N s={right} />, big: true, at: 'So' }] }] };
    }
  }
}
const WVK: [WvKind[], string][] = [[['which', 'high', 'eq'], 'sine or cosine, how high'], [['value', 'eq', 'low', 'many'], 'its values, how many waves'], [['long', 'many', 'value', 'eq'], 'how long one wave is'], [['mid', 'eq', 'low', 'long'], 'waves moved up, all of them']];
export const WV_LEVELS = LEVEL.map((l, i) => ({ ...l, kinds: WVK[i][0], what: WVK[i][1] }));
