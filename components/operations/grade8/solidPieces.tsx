"use client";

// (it. 1201, Julian: "a complicated figure, taken apart into its pieces: divide and conquer") what each solid is made of, for « Take it apart »
// (SolidTree.tsx): one length, one area or the volume at a time — which lines of the solid it needs, its right triangle or its side laid flat, and its
// own few lines of work. `need`: the pieces that must be known first
import { type ReactNode } from 'react';
import { type TriSpec } from './TriFly';
import { type VolT, pn } from './volGeo';
import { type Ex } from './volExamples';
import { type PyrBase } from './pyrBases';
import { baseRows, frPyr, isMany, pyrLens } from './volLines';
import { colOf } from './volSpace';
import { AP, D, Fr, M, Ok, Q, lab, over } from './volWords';
import { Rad } from './pyGeo';

/** a side laid flat: a rectangle; a slice of a circle; a ring's slice; one face, `top` its shorter side (0: a triangle) */
export type Flat = { kind: 'rect' | 'fan' | 'ring' | 'face'; a: string; b?: string; s: string; w: number; w2?: number; h: number; times?: number };
export type Piece = {
  id: string; name: string; c: string; need?: string[];
  /** the solid's lines it is made of (VolSpin's `show`) */
  show: Record<string, number>;
  /** which faces are lit */
  lit?: 'side' | 'base' | 'top' | 'whole';
  tri?: TriSpec; flat?: Flat; rows: ReactNode[];
  /** what it comes to, on its card */
  v: string;
  /** said aloud, a sentence or two for each of its rows (a row comes as its sentence begins) */
  say: string[];
};
const r2 = (x: number) => Math.round(x * 100 + 1e-6) / 100, two = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const f = (x: number) => (two(x) ? String(r2(x)) : x.toFixed(2)), E = ({ x }: { x: number }) => (two(x) ? <Q /> : <AP />), eq = (x: number) => `${two(x) ? '=' : '≈'} ${f(x)}`;
const Pn = (x: number) => (two(x) && Number.isInteger(x) ? pn(x) : `${f(x)}π`), pi = (x: number): ReactNode[] => [<AP key="a" />, ' ', <Ok key="v">{(x * 3.14).toFixed(2)}</Ok>];
const third = (n: number): ReactNode => (n % 3 ? <Fr a={n} b={3} /> : n / 3);

/** a length from its right triangle: h (or another leg) and `leg` (`b2`: its square, where that is a whole number and the leg is not) */
const pyth = (id: string, name: string, legs: [string, number, string, number], show: Record<string, number>, need?: string[], b2 = legs[3] ** 2): Piece => {
  const [n1, a, n2, b] = legs, v2 = a * a + b2, v = Math.sqrt(v2), q = /[−+]/.test(n2) ? `(${n2})²` : `${n2}²`;
  return { id, name, c: colOf(id), need, show, tri: { kind: id, hh: a, bb: b, ...lab([n1, n2, id]) }, v: eq(v),
    rows: [<M key="1">{id}² <Q /> {n1}² + {q}</M>, <M key="2">{id}² <Q /> {f(a * a)} + {f(b2)} <E x={v2} /> {f(v2)}</M>, <M key="3">{id} <Q /> <Rad>{f(v2)}</Rad> <E x={v} /> <Ok>{f(v)}</Ok></M>],
    say: [`A right triangle, so Pythagoras: ${id}² = ${n1}² + ${/[−+]/.test(n2) ? `${n2}, all squared` : q}.`, `That is ${f(a * a)} + ${f(b2)}${two(v2) ? ' =' : ', about'} ${f(v2)}.`, two(v) ? `So ${id} = ${f(v)}.` : `So ${id} is about ${f(v)}.`] };
};
const S = '#38d6ff', W = '#ffb45e', V = '#8ff0a4', B = '#c9b6ff';

export function piecesOf(t: VolT, e: Ex, pb: PyrBase): Piece[] {
  const { r, h } = e;
  if (t === 0) return [
    { id: 'B', name: 'One circle', c: B, show: { r: 1 }, lit: 'base', v: `= ${pn(r * r)}`, rows: [<M key="1">B <Q /> π <D /> r²</M>, <M key="2">B <Q /> π <D /> {r}² <Q /> <Ok>{pn(r * r)}</Ok></M>], say: ['A circle is π · r².', `So one circle is ${r} squared, ${r * r}, times π.`] },
    { id: 'S', name: 'Side area', c: S, show: { r: 1, h: 1 }, lit: 'side', flat: { kind: 'rect', a: '2π · r', s: 'h', w: 2 * Math.PI * r, h }, v: `= ${pn(2 * r * h)}`, rows: [<M key="1">A <Q /> 2 <D /> π <D /> r <D /> h</M>, <M key="2">A <Q /> 2 <D /> π <D /> {r} <D /> {h} <Q /> <Ok>{pn(2 * r * h)}</Ok></M>], say: ['Unrolled, the side is a rectangle: as long as the circle’s edge, 2 · π · r, and h high.', `So it is 2 · ${r} · ${h} = ${2 * r * h}, times π.`] },
    whole(['S', 'B'], 2 * r * h + 2 * r * r, 'side + 2 circles', `${pn(2 * r * h)} + 2 · ${pn(r * r)}`, { r: 1, h: 1 }),
    vol(['B'], r * r * h, <M key="1">V <Q /> B <D /> h</M>, <M key="2">V <Q /> {pn(r * r)} <D /> {h}</M>, { r: 1, h: 1 }, ['The circle at the bottom, lifted all the way up: B · h.', `So ${r * r} · ${h}, times π.`]),
    pyth('D', 'Diagonal D', ['h', h, 'r', r], { h: 1, r: 1, D: 1 }),
  ];
  if (t === 1) { const ok = two(Math.hypot(h, r)), EQ = ok ? <Q /> : <AP />, s = r2(Math.hypot(h, r)), sd = r2(r * s); return [
    pyth('s', 'Slant s', ['h', h, 'r', r], { h: 1, r: 1, D: 1 }),
    { id: 'B', name: 'The circle', c: B, show: { r: 1 }, lit: 'base', v: `= ${pn(r * r)}`, rows: [<M key="1">B <Q /> π <D /> r²</M>, <M key="2">B <Q /> π <D /> {r}² <Q /> <Ok>{pn(r * r)}</Ok></M>], say: ['A circle is π · r².', `So it is ${r} squared, ${r * r}, times π.`] },
    { id: 'S', name: 'Side area', c: S, need: ['s'], show: { r: 1, D: 1 }, lit: 'side', flat: { kind: 'fan', a: '2π · r', s: `s ${ok ? '=' : '≈'} ${f(s)}`, w: r, h: s }, v: `${ok ? '=' : '≈'} ${Pn(sd)}`, rows: [<M key="1">A <Q /> π <D /> r <D /> s</M>, <M key="2">A {EQ} π <D /> {r} <D /> {f(s)} {EQ} <Ok>{Pn(sd)}</Ok></M>, <M key="3">A {pi(sd)}</M>], say: ['Unrolled, the side is a slice of a bigger circle, with the slant s as its radius. Its area is π · r · s.', `So ${r} · ${f(s)} is ${ok ? '' : 'about '}${f(sd)}, times π.`, `That is about ${(sd * 3.14).toFixed(2)}.`] },
    whole(['S', 'B'], sd + r * r, 'side + circle', `${Pn(sd)} + ${pn(r * r)}`, { r: 1, D: 1 }, ok),
    vol(['B'], (r * r * h) / 3, <M key="1">V <Q /> <Fr a={1} b={3} /> <D /> B <D /> h</M>, <M key="2">V <Q /> <Fr a={1} b={3} /> <D /> {pn(r * r)} <D /> {h}</M>, { r: 1, h: 1 }, ['A cone is a third of the cylinder around it: a third of B · h.', `So a third of ${r * r} · ${h}, times π.`], r * r * h),
  ]; }
  if (t === 2) return [
    { id: 'B', name: 'Its big circle', c: B, show: { r: 1 }, lit: 'base', v: `= ${pn(r * r)}`, rows: [<M key="1">B <Q /> π <D /> r²</M>, <M key="2">B <Q /> π <D /> {r}² <Q /> <Ok>{pn(r * r)}</Ok></M>], say: ['Cut through the middle, a sphere shows its big circle, π · r².', `So it is ${r} squared, ${r * r}, times π.`] },
    { id: 'W', name: 'Whole area', c: W, need: ['B'], show: { r: 1 }, lit: 'whole', v: `= ${pn(4 * r * r)}`, rows: [<M key="1">A <Q /> 4 <D /> π <D /> r²</M>, <M key="2">A <Q /> 4 <D /> {pn(r * r)} <Q /> <Ok>{pn(4 * r * r)}</Ok></M>, <M key="3">A {pi(4 * r * r)}</M>], say: ['The skin of a sphere is as much as four of its big circles.', `So 4 · ${r * r} = ${4 * r * r}, times π.`, `That is about ${(4 * r * r * 3.14).toFixed(2)}.`] },
    vol(['B'], (4 * r ** 3) / 3, <M key="1">V <Q /> <Fr a={4} b={3} /> <D /> π <D /> r³</M>, <M key="2">V <Q /> <Fr a={4} b={3} /> <D /> π <D /> {r ** 3}</M>, { r: 1 }, ['The volume of a sphere is four thirds of π · r³.', `And r³ is ${r ** 3}.`], 4 * r ** 3),
    pyth('D', 'From top to middle D', ['h', r, 'r', r], { h: 1, r: 1, D: 1 }),
  ];
  if (t === 3) { const a = e.a, d = Math.SQRT2 * a; return [
    pyth('d', 'Diagonal of a face d', ['a', a, 'a', a], { a: 1, d: 1 }),
    { ...pyth('D', 'Diagonal through it D', ['a', a, 'd', d], { a: 1, d: 1, D: 1 }, ['d'], 2 * a * a) },
    { id: 'B', name: 'One face', c: B, show: { a: 1 }, lit: 'base', v: `= ${a * a}`, rows: [<M key="1">B <Q /> a <D /> a</M>, <M key="2">B <Q /> {a} <D /> {a} <Q /> <Ok>{a * a}</Ok></M>], say: ['One face is a square, a · a.', `So ${a} · ${a} = ${a * a}.`] },
    { id: 'W', name: 'Whole area', c: W, need: ['B'], show: { a: 1 }, lit: 'whole', v: `= ${6 * a * a}`, rows: [<M key="1">A <Q /> 6 faces <Q /> 6 <D /> a²</M>, <M key="2">A <Q /> 6 <D /> {a * a} <Q /> <Ok>{6 * a * a}</Ok></M>], say: ['A cube has 6 equal faces.', `So 6 · ${a * a} = ${6 * a * a}.`] },
    { id: 'V', name: 'Volume', c: V, need: ['B'], show: { a: 1 }, lit: 'whole', v: `= ${a ** 3}`, rows: [<M key="1">V <Q /> B <D /> a <Q /> a³</M>, <M key="2">V <Q /> {a * a} <D /> {a} <Q /> <Ok>{a ** 3}</Ok></M>], say: ['Lift one face as high as it is wide, and we have the whole cube.', `So ${a * a} · ${a} = ${a ** 3}.`] },
  ]; }
  if (t === 5) { const R = r, q = e.b ?? 1, ok = two(Math.hypot(h, R - q)), EQ = ok ? <Q /> : <AP />, g = r2(Math.hypot(h, R - q)), sd = r2((R + q) * g), sum = R * R + R * q + q * q; return [
    pyth('g', 'Slant g', ['h', h, 'R − r', R - q], { r: 1, hg: 1, g: 1, R: 1 }),
    { id: 'S', name: 'Side area', c: S, need: ['g'], show: { r: 1, g: 1, R: 1 }, lit: 'side', flat: { kind: 'ring', a: '2π · R', b: '2π · r', s: `g ${ok ? '=' : '≈'} ${f(g)}`, w: R, w2: q, h: g }, v: `${ok ? '=' : '≈'} ${Pn(sd)}`, rows: [<M key="1">A <Q /> π <D /> (R + r) <D /> g</M>, <M key="2">A {EQ} π <D /> ({R} + {q}) <D /> {f(g)} {EQ} <Ok>{Pn(sd)}</Ok></M>, <M key="3">A {pi(sd)}</M>], say: ['From the edge of the small circle, the slant g goes down to the edge of the big one. Unrolled, the side is a slice of a ring: π times R + r together, times g.', `So ${R} + ${q} = ${R + q}, times ${f(g)}, is ${ok ? '' : 'about '}${f(sd)}, times π.`, `That is about ${(sd * 3.14).toFixed(2)}.`] },
    whole(['S'], sd + R * R + q * q, 'side + big circle + small circle', `${Pn(sd)} + ${pn(R * R)} + ${pn(q * q)}`, { r: 1, g: 1, R: 1 }, ok),
    vol([], (h * sum) / 3, <M key="1">V <Q /> <Fr a={1} b={3} /> <D /> π <D /> h <D /> (R² + R <D /> r + r²)</M>, <M key="2">V <Q /> <Fr a={1} b={3} /> <D /> π <D /> {h} <D /> ({R * R} + {R * q} + {q * q})</M>, { h: 1, R: 1, r: 1 }, ['It needs three circles: the big one, the small one, and one in between, R · r.', `Their sum is ${R * R} + ${R * q} + ${q * q} = ${sum}. Times h, and a third of it.`], h * sum),
    pyth('D', 'Diagonal D', ['h', h, 'R + r', R + q], { hD: 1, d: 1, D: 1, R: 1 }),
    pyth('l', 'Centre to edge l', ['h', h, 'R', R], { h: 1, R: 1, l: 1 }),
  ]; }
  // ——— a pyramid, whole or with its top cut off, on any base ———
  const cut = t === 6, F = cut ? frPyr(pb, e) : null, a = F ? F.a : e.a, k = F ? F.k : 0, { R2, r2: q2 } = pyrLens(pb, a), rs = Math.sqrt(q2), Rs = Math.sqrt(R2), rows = baseRows(pb, a);
  const lines: Record<'r' | 'R' | 's' | 'e', Record<string, number>> = cut ? { r: { rb: 1, rt: 1 }, R: { Rb: 1, Rt: 1 }, s: { g: 1, hg: 1 }, e: { D: 1, hD: 1 } } : { r: { r: 1 }, R: { R: 1 }, s: { s: 1 }, e: { e: 1 } };
  const rl = rs * (1 - k), Rl = Rs * (1 - k), rn = cut ? 'r − r′' : 'r', Rn = cut ? 'R − R′' : 'R', a1: Record<string, number> = F?.sq ? { a: 1, b: 1 } : { a: 1, ...(cut ? { b: 1 } : {}) };
  // the sides of the base, equal ones together: how long, how far from the centre O — each kind of face has its own slanted height
  const P = pb.pts(a), n = P.length, kinds: { c: number; d: number; n: number }[] = [];
  P.forEach((p, i) => { const q = P[(i + 1) % n], c = r2(Math.hypot(q[0] - p[0], q[1] - p[1])), d0 = Math.abs(p[0] * q[1] - p[1] * q[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), d = Math.abs(d0 - rs) < 0.03 ? rs : d0, o = kinds.find(x => Math.abs(x.c - c) < 0.02 && Math.abs(x.d - d) < 0.02); if (o) o.n++; else kinds.push({ c, d, n: 1 }); });
  const faces = kinds.map(q => { const s = r2(Math.hypot(h, q.d * (1 - k))), top = r2(q.c * k), all: number = r2(((q.c + top) * s * q.n) / 2); return { ...q, s, top, all }; }), side = r2(faces.reduce((z, x) => z + x.all, 0)), base = r2(pb.area(a)), topB = r2(base * k * k), all = r2(side + base + topB);
  const exact = kinds.every(q => two(Math.hypot(h, q.d * (1 - k)))) && !isMany(pb) && two(base), AE = exact ? <Q key="ae" /> : <AP key="ae" />, ae = (x: number) => `${exact ? '=' : '≈'} ${f(x)}`;
  const okB = !isMany(pb) && two(base), eB = (x: number) => (okB && two(x) ? `= ${f(x)}` : `≈ ${f(x)}`), ab = (x: number) => (okB && two(x) ? '' : 'about '), QB = (x: number) => (okB && two(x) ? <Q /> : <AP />);
  const word = cut ? 'trapezoid' : 'triangle', one = faces.length === 1, f0 = faces[0];
  const sideRows = one ? [<M key="0">{f0.n} equal {word}s:</M>, <M key="1">A <Q /> {f0.n} <D /> {cut ? <Fr a="c + c′" b={2} /> : <Fr a="c" b={2} />} <D /> s</M>, <M key="2">A {AE} {f0.n} <D /> {cut ? <Fr a={`${f(f0.c)} + ${f(f0.top)}`} b={2} /> : <Fr a={f(f0.c)} b={2} />} <D /> {f(f0.s)}</M>, <M key="3">A {AE} <Ok>{f(side)}</Ok></M>]
    : [...faces.flatMap((x, i) => [<M key={`s${i}`}>s{'₁₂₃₄'[i]} <Q /> <Rad>{h}² + {f(r2(x.d * (1 - k)))}²</Rad> <E x={Math.hypot(h, x.d * (1 - k))} /> {f(x.s)}</M>, <M key={`f${i}`}>{x.n > 1 ? <>{x.n} <D /> </> : null}{cut ? <Fr a={`${f(x.c)} + ${f(x.top)}`} b={2} /> : <Fr a={f(x.c)} b={2} />} <D /> {f(x.s)} <AP /> {f(x.all)}</M>]), <M key="z">A <AP /> {faces.map(x => f(x.all)).join(' + ')} <Q /> <Ok>{f(side)}</Ok></M>];
  const legSay = (n: 'r' | 'R', v: number): string[] => [...(n === 'r' && rows.r.length > 1 ? [`The slanted side of the base first: c is ${two(rows.c) ? '' : 'about '}${f(rows.c)}.`] : []), `From the centre O to a ${n === 'r' ? 'side' : 'corner'} of the base, ${n} is ${two(v) ? '' : 'about '}${f(v)}.`, ...(cut ? [`On top it is shorter, ${n}′ is ${two(k * v) ? '' : 'about '}${f(k * v)}. So on the floor ${f(v * (1 - k))} is left.`] : [])];
  const bases: Piece[] = [{ id: 'B', name: cut ? 'Big base' : 'The base', c: B, show: { ...a1, ...(isMany(pb) ? { ...lines.r, tri1: 1 } : {}) }, lit: 'base', v: eB(base), rows: isMany(pb) ? [...rows.r.map((x, i) => <span key={`r${i}`}>{x.l}</span>), ...rows.tri1.map((x, i) => <span key={`t${i}`}>{x.l}</span>), <span key="B">{rows.B.l}</span>] : [<M key="1">B <Q /> {over(pb.rule)}</M>, <M key="2">B <Q /> {over(pb.how(a))} <Q /> <Ok>{f(base)}</Ok></M>], say: isMany(pb) ? [...legSay('r', rs).slice(0, 1), `The base is ${n} equal triangles. Let’s take one of them.`, ...rows.tri1.slice(1).map(() => ''), `So the base is about ${f(base)}.`] : [`The base is ${pb.say(a).replace(/, .*$/, '')}.`, `So its area is ${two(base) ? '' : 'about '}${f(base)}.`] },
    ...(cut ? [{ id: 'T', name: 'Small base', c: B, need: ['B'], show: a1, lit: 'top' as const, v: eB(base * k * k), rows: F!.sq ? [<M key="1">B′ <Q /> b <D /> b</M>, <M key="2">B′ <Q /> {F!.b} <D /> {F!.b} <Q /> <Ok>{f(topB)}</Ok></M>] : [<M key="1">B′ <Q /> <Fr a={1} b={2} /> <D /> <Fr a={1} b={2} /> <D /> B</M>, <M key="2">B′ <Q /> <Fr a={f(base)} b={4} /> {QB(base / 4)} <Ok>{f(topB)}</Ok></M>], say: [F!.sq ? 'The small base is a square too, b · b.' : 'Each side on top is half as long, so its area is a half of a half: a quarter of B.', `So it is ${ab(base * k * k)}${f(topB)}.`] }] : [])];
  const mid = F ? r2(F.mid) : 0, vsum = r2(base + topB + mid), vol3 = cut ? (h * vsum) / 3 : (base * h) / 3;
  // (the leg on the floor first: from the centre to a side, to a corner — on top as much of it as the top is of the base)
  const leg = (n: string, v: number, id: 'r' | 'R'): ReactNode[] => [...(id === 'r' ? rows.r : [rows.R]).map((x, i) => <span key={`l${i}`}>{x.l}</span>), ...(cut ? [<M key="t">{n}′ <E x={k * v} /> {f(k * v)}, {n} − {n}′ <E x={v * (1 - k)} /> {f(v * (1 - k))}</M>] : [])];
  const L1 = pyth('l', 'Top centre to corner l', ['h', h, 'R', Rs], { h: 1, Rb: 1, l: 1 }, undefined, R2);
  const S1 = pyth('s', 'Slanted height s', ['h', h, rn, rl], { h: 1, ...lines.r, ...lines.s }, undefined, q2 * (1 - k) ** 2), E1 = pyth('e', 'Edge e', ['h', h, Rn, Rl], { h: 1, ...lines.R, ...lines.e }, undefined, R2 * (1 - k) ** 2);
  return [
    { ...S1, c: S, rows: [...leg('r', rs, 'r'), ...S1.rows], say: [...legSay('r', rs), ...S1.say] },
    { ...E1, rows: [...leg('R', Rs, 'R'), ...E1.rows], say: [...legSay('R', Rs), ...E1.say] },
    ...bases,
    { id: 'S', name: 'Side area', c: S, need: ['s'], show: { ...a1, ...lines.r, [cut ? 'g' : 's']: 1 }, lit: 'side', flat: { kind: 'face', a: f(f0.c), b: cut ? f(f0.top) : undefined, s: `s${one ? '' : '₁'}`, w: f0.c, w2: f0.top, h: f0.s, times: f0.n }, v: ae(side), rows: sideRows, say: one ? [`Around it there are ${f0.n} equal ${word}s.`, cut ? 'Each one is its two sides added, half of that, times s.' : 'Each one is half of its side, times s.', `Here ${cut ? `${f(f0.c)} + ${f(f0.top)}, half of it,` : `half of ${f(f0.c)},`} times ${f(f0.s)}, and ${f0.n} of them.`, `So the side is ${exact ? '' : 'about '}${f(side)}.`] : [...faces.flatMap((x, i) => [`${i ? 'The other faces have' : `The ${word}s are not all the same. The first has`} a slanted height of ${two(x.s) && exact ? '' : 'about '}${f(x.s)}.`, x.n > 1 ? `And there are ${x.n} of them, about ${f(x.all)}.` : `So it is about ${f(x.all)}.`]), `All together, the side is about ${f(side)}.`] },
    { id: 'W', name: 'Whole area', c: W, need: ['S', cut ? 'T' : 'B'], show: a1, lit: 'whole', v: ae(all), rows: [<M key="1">A <Q /> side + {cut ? 'big base + small base' : 'base'}</M>, <M key="2">A {AE} {f(side)} + {f(base)}{cut ? ` + ${f(topB)}` : ''}</M>, <M key="3">A {AE} <Ok>{f(all)}</Ok></M>], say: [`Let’s put them together: the side, and ${cut ? 'the two bases' : 'the base'}.`, `So ${f(side)} + ${f(base)}${cut ? ` + ${f(topB)}` : ''}.`, `The whole area is ${exact ? '' : 'about '}${f(all)}.`] },
    { id: 'V', name: 'Volume', c: V, need: [cut ? 'T' : 'B'], show: { h: 1, ...a1 }, lit: 'whole', v: eB(vol3), rows: cut ? [<M key="1">V <Q /> <Fr a={1} b={3} /> <D /> h <D /> (B + B′ + <Rad>B <D /> B′</Rad>)</M>, <M key="2">V <Q /> <Fr a={1} b={3} /> <D /> {h} <D /> ({f(base)} + {f(topB)} + {f(mid)})</M>, <M key="3">V {QB(vol3)} <Ok>{f(vol3)}</Ok></M>] : [<M key="1">V <Q /> <Fr a={1} b={3} /> <D /> B <D /> h</M>, <M key="2">V <Q /> <Fr a={1} b={3} /> <D /> {f(base)} <D /> {h} {QB(vol3)} <Ok>{f(vol3)}</Ok></M>], say: cut ? ['It needs both bases, and one in between: the square root of B times B′.', `Their sum is ${ab(vsum)}${f(vsum)}. Times h, and a third of it.`, `So the volume is ${ab(vol3)}${f(vol3)}.`] : ['A pyramid is a third of the box around it: a third of B · h.', `So a third of ${f(base)} · ${h} is ${ab(vol3)}${f(vol3)}.`] },
    ...(cut ? [{ ...L1, rows: [...leg('R', Rs, 'R').slice(0, 1), ...L1.rows], say: [...legSay('R', Rs).slice(0, 1), ...L1.say] }] : []),
  ];
}
const whole = (need: string[], n: number, words: string, sum: string, show: Record<string, number>, ok = true): Piece => ({ id: 'W', name: 'Whole area', c: W, need, show, lit: 'whole', v: `${ok ? '=' : '≈'} ${Pn(n)}`, rows: [<M key="1">A <Q /> {words}</M>, <M key="2">A {ok ? <Q /> : <AP />} {sum} {ok ? <Q /> : <AP />} <Ok>{Pn(n)}</Ok></M>, <M key="3">A {pi(n)}</M>], say: [`Let’s put them together: ${words.replace(/ \+(?=.*\+)/g, ',').replace('+', 'and').replace(/^side/, 'the side').replace(/ (big|small|2|(?<!2 |big |small )circle$)/g, ' the $1')}.`, `All of it is ${ok ? '' : 'about '}${f(n)}, times π.`, `That is about ${(n * 3.14).toFixed(2)}.`] });
// (`by3`: three times the volume, whole — a third of it may not be)
const vol = (need: string[], n: number, l1: ReactNode, l2: ReactNode, show: Record<string, number>, say: [string, string], by3?: number): Piece => { const w = Number.isInteger(n) || Math.abs(n - Math.round(n)) < 1e-9; return { id: 'V', name: 'Volume', c: V, need, show, lit: 'whole', v: w ? `= ${pn(Math.round(n))}` : `≈ ${(n * 3.14).toFixed(2)}`, rows: [l1, l2, <M key="3">V <Q /> <Ok>{w ? pn(Math.round(n)) : <>{third(by3 ?? n)} π</>}</Ok> {pi(n)}</M>], say: [...say, `So the volume is ${w ? `${Math.round(n)} times π, ` : ''}about ${(n * 3.14).toFixed(2)}.`] }; };
/** what the pieces known so far write on the solid's lines */
export const lettersOf = (t: VolT, e: Ex, pb: PyrBase): Record<string, string> => { const F = t === 6 ? frPyr(pb, e) : null; if (t < 4 || t === 5) return {}; const a = F ? F.a : e.a, { R2, r2: q2 } = pyrLens(pb, a), k = F?.k ?? 0; return { r: eq(Math.sqrt(q2)), R: eq(Math.sqrt(R2)), ...(F ? { 'r′': eq(k * Math.sqrt(q2)), 'R′': eq(k * Math.sqrt(R2)) } : {}) }; };
