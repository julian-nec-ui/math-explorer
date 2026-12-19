"use client";

// (it. 950, Julian — mock-up "Volume board", 1466ad8a) Volume of cylinders, cones and spheres, grade 8 (8.G.9). N1 is a
// seed (New Numbers: new shapes every time). Explain to Me goes through four examples (Julian: 3–4, random): 1. the whole
// story — the cylinder (the base, then filled layer by layer), the cone poured into it (a third), the sphere in a cylinder
// 2r high (two thirds); 2. another cylinder; 3. another cone; 4. another sphere. Three 3D tabs (Cylinder, Cone, Sphere)
// over the shape, the formulas beside it (under it on a phone held upright), line by line
import { Children, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isTall, useBoardWidth } from '../grade4/boardSize';
import { rngOf } from '../../testing/probModel';
import { VO_CO, VO_CY, VO_SP, VolFig, about, coneV, cylV, piText, sphV, type VolT } from './volGeo';
import { TURN0, VO_TRI, VolSpin, VolSpinControls, type Turn } from './VolSpin';
import { Rad } from './pyGeo';

type Ex = { r: number; h: number };
export const examplesOf = (seed: number): Ex[] => {
  const g = rngOf(Math.max(1, Math.round(seed)) * 7919);
  const a = { r: g.int(2, 4), h: g.int(3, 7) };
  let b = { r: g.int(2, 5), h: g.int(2, 8) };
  while (b.r === a.r && b.h === a.h) b = { r: g.int(2, 5), h: g.int(2, 8) };
  return [a, b, { r: g.int(2, 5), h: g.pick([3, 6, 9]) }, { r: g.int(2, 5), h: 0 }];
};
// (sel: a tab picked by hand — that shape alone, with its formulas)
type St = { ex: number; t: VolT; fill: number; disk: boolean; cyl: boolean; pour: number; f: number; sel?: boolean };
const TABS: [string, string][] = [['Cylinder', VO_CY], ['Cone', VO_CO], ['Sphere', VO_SP]];

// (Julian, it. 951 — mock-up "Volume: the formulas, clearer", e0a7f748) the lines of an example: what the shape is,
// then each step with its name in front; plain letters (no handwriting); fractions 1 over 3; a dot between the things
// we multiply, with room around them; a long line breaks into two even halves (text-balance), never one word alone
const Fr = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span className="inline-flex flex-col items-center align-middle leading-none text-[0.8em] mx-[0.08em]"><span className="border-b-2 border-current px-[0.2em] pb-[2px]">{a}</span><span className="px-[0.2em] pt-[2px]">{b}</span></span>;
const D = () => <span className="text-[#7dd3fc] font-black">·</span>;
const Q = () => <span className="text-zinc-500">=</span>;
const Ok = ({ children }: { children: ReactNode }) => <span className="text-[#86efac]">{children}</span>;
// (Julian) an equation breaks only at "=": each piece from one "=" to the next stays on one line
const M = ({ children }: { children: ReactNode }) => {
  const parts: ReactNode[][] = [[]];
  Children.toArray(children).forEach(c => { if (isValidElement(c) && c.type === Q && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(c); });
  return <span className="inline-flex flex-wrap items-center justify-center gap-x-[0.4em] gap-y-1 align-middle">{parts.map((p, i) => <span key={i} className="inline-flex items-center gap-x-[0.4em] whitespace-nowrap">{p}</span>)}</span>;
};
// "112π", "112/3 π" as 112 over 3
const Pi = ({ n, d = 1 }: { n: number; d?: number }) => { const g = gcd(n, d), a = n / g, b = d / g; return b === 1 ? <>{a}π</> : <><Fr a={a} b={b} /> π</>; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
type Line = { k?: string; l: ReactNode; big?: boolean; head?: string; c?: string; kc?: string };
function linesOf(ex: number, { r, h }: Ex, withPy = false, t: VolT = 0): Line[] {
  const vc = cylV(r, h);
  const cyl: Line[] = [
    { head: 'Cylinder', c: VO_CY, l: 'two equal circles, straight sides' },
    { k: 'Base area', l: <M>B <Q /> π <D /> r² <Q /> π <D /> {r}² <Q /> {r * r}π <span className="text-zinc-500">≈</span> {about(Math.PI * r * r)}</M> },
    { k: 'Volume', l: <M>V <Q /> base area <D /> height <Q /> π <D /> r² <D /> h</M>, big: true },
    { k: 'So', l: <M>V <Q /> {r * r}π <D /> {h} <Q /> <Ok>{vc}π</Ok> <span className="text-zinc-500">≈</span> {about(Math.PI * vc)}</M> },
  ];
  const cone: Line[] = [
    { head: 'Cone', c: VO_CO, l: 'a circle at the bottom, a point on top' },
    { k: 'Same base and height', l: <M><Fr a={1} b={3} /> of the cylinder ({vc}π)</M> },
    { k: 'Volume', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> cylinder <Q /> <Fr a={1} b={3} /> <D /> π <D /> r² <D /> h</M>, big: true },
    { k: 'So', l: <M>V <Q /> <Fr a={1} b={3} /> <D /> {vc}π <Q /> <Ok><Pi n={vc} d={3} /></Ok> <span className="text-zinc-500">≈</span> {about(Math.PI * coneV(r, h))}</M> },
  ];
  const sph: Line[] = [
    { head: 'Sphere', c: VO_SP, l: `a ball: every point r = ${r} from the centre` },
    { k: 'In a cylinder 2r high', l: <M><Fr a={2} b={3} /> of it ({2 * r ** 3}π)</M> },
    { k: 'Volume', l: <M>V <Q /> <Fr a={2} b={3} /> <D /> π <D /> r² <D /> 2r <Q /> <Fr a={4} b={3} /> <D /> π <D /> r³</M>, big: true },
    { k: 'So', l: <M>V <Q /> <Fr a={4} b={3} /> <D /> π <D /> {r}³ <Q /> <Ok><Pi n={4 * r ** 3} d={3} /></Ok> <span className="text-zinc-500">≈</span> {about(Math.PI * sphV(r))}</M> },
  ];
  const L = ex === 0 ? [...cyl, ...cone, ...sph] : ex === 1 ? cyl : ex === 2 ? cone : sph;
  if (!withPy) return L;
  // (Julian) Pythagoras for D, the line from the top of h to the end of r: h, r and D make a right triangle
  const hh = t === 2 ? r : h, sq = hh * hh + r * r, root = Math.sqrt(sq), whole = Number.isInteger(root);
  return [...L, { k: 'Pythagoras', kc: VO_TRI, l: <M>D² <Q /> h² + r² <Q /> {hh}² + {r}² <Q /> {sq}</M> },
    { k: 'So', kc: VO_TRI, l: <M>D <Q /> <Rad>{sq}</Rad> {whole ? <><Q /> <Ok>{root}</Ok></> : t === 2 ? <><Q /> {r}<Rad>2</Rad> <span className="text-zinc-500">≈</span> <Ok>{root.toFixed(2)}</Ok></> : <><span className="text-zinc-500">≈</span> <Ok>{root.toFixed(2)}</Ok></>}</M> }];
}

export default function VolumeBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const exs = useMemo(() => examplesOf(numberValue(num1)), [num1]);
  const tall = isTall(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — a smaller shape, small words)
  const low = !tall && (availableWidth ?? 640) < 520;
  const w0 = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  // (a phone held sideways: all the width there is beside the buttons — the page may scroll down a little)
  const w = low ? Math.max(w0, (availableWidth ?? 640) - 16) : w0;
  // (it. 951, Julian) a tab picked by hand: the shape in real 3D, to grab and turn
  const [turn, setTurn] = useState<Turn>(TURN0);
  const [S, setS] = useState<St>({ ex: 0, t: 0, fill: 0, disk: false, cyl: false, pour: 0, f: 99, sel: true });
  const numRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<St>) => setS(s => ({ ...s, ...p }));

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      const [a, b, c, d] = exs;
      const off = { fill: 0, disk: false, cyl: false, pour: 0 };
      // ——— example 1: the cylinder, the cone, the sphere ———
      setS({ ex: 0, t: 0, ...off, f: 0 });
      await say(`Volume tells how much a shape can hold. Example 1: a cylinder, like a can. Its radius is r = ${a.r} and its height is h = ${a.h}.`);
      if (!alive || !(await wait(1400))) return;
      await say(`Start with the circle at the bottom. Its area is π · r · r = ${a.r * a.r}π, about ${about(Math.PI * a.r * a.r)}.`, false, () => set({ disk: true, f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Now stack that circle up, ${a.h} layers high. Volume = base area · height = ${piText(cylV(a.r, a.h))}, about ${about(Math.PI * cylV(a.r, a.h))}.`, false, () => set({ disk: false, fill: 1, f: 3 }));
      if (!alive || !(await wait(1600))) return;
      await say('Now a cone, like an ice-cream cone: the same circle at the bottom and the same height. How much water fits in it?', false, () => setS({ ex: 0, t: 1, ...off, f: 4 }));
      if (!alive || !(await wait(1400))) return;
      await say('Pour one full cone into the cylinder… it fills only one third of it.', false, () => set({ cyl: true, pour: -70, fill: 1 / 3, f: 5 }));
      if (!alive || !(await wait(1600))) return;
      await say(`It takes 3 cones to fill the cylinder. So a cone holds 1/3 of the cylinder: ${piText(cylV(a.r, a.h), 3)}.`, false, () => set({ pour: 0, fill: 1, f: 7 }));
      if (!alive || !(await wait(1600))) return;
      await say(`Now a sphere, a ball. Every point on it is ${a.r} from the centre. It fits exactly in a cylinder ${2 * a.r} high, that is 2r.`, false, () => setS({ ex: 0, t: 2, ...off, cyl: true, f: 9 }));
      if (!alive || !(await wait(1500))) return;
      await say(`The ball fills 2/3 of that cylinder. That gives V = 4/3 · π · r³ = ${piText(4 * a.r ** 3, 3)}, about ${about(Math.PI * sphV(a.r))}.`, false, () => set({ f: 11 }));
      if (!alive || !(await wait(1800))) return;
      // ——— example 2: a cylinder ———
      setS({ ex: 1, t: 0, ...off, f: 0 });
      await say(`Example 2: another cylinder, r = ${b.r} and h = ${b.h}. The circle at the bottom: ${b.r * b.r}π.`, false, () => set({ disk: true, f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Stack it ${b.h} high: ${b.r * b.r}π · ${b.h} = ${piText(cylV(b.r, b.h))}, about ${about(Math.PI * cylV(b.r, b.h))}.`, false, () => set({ disk: false, fill: 1, f: 3 }));
      if (!alive || !(await wait(1700))) return;
      // ——— example 3: a cone ———
      setS({ ex: 2, t: 1, ...off, f: 0 });
      await say(`Example 3: a cone with r = ${c.r} and h = ${c.h}. A cylinder with the same circle and height would hold ${piText(cylV(c.r, c.h))}.`, false, () => set({ f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`The cone holds 1/3 of that: ${piText(cylV(c.r, c.h), 3)}, about ${about(Math.PI * coneV(c.r, c.h))}.`, false, () => set({ f: 3 }));
      if (!alive || !(await wait(1700))) return;
      // ——— example 4: a sphere ———
      setS({ ex: 3, t: 2, ...off, f: 0 });
      await say(`Example 4: a ball with r = ${d.r}. It fills 2/3 of a cylinder ${2 * d.r} high, so V = 4/3 · π · r³.`, false, () => set({ f: 2 }));
      if (!alive || !(await wait(1500))) return;
      await say(`r³ = ${d.r} · ${d.r} · ${d.r} = ${d.r ** 3}. Then 4/3 · ${d.r ** 3} · π = ${piText(4 * d.r ** 3, 3)}, about ${about(Math.PI * sphV(d.r))}.`, false, () => set({ f: 3 }));
      if (!alive || !(await wait(1800))) return;
      await say('Done! Cylinder: base area · height. Cone: 1/3 of the cylinder. Sphere: 4/3 · π · r³.', true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const e = exs[S.ex], r = e.r, h = S.t === 2 ? 2 * e.r : e.h;
  // (Julian) as big as it fits: the shape's box from the board's width (and, sideways, the screen's height)
  const avH = availableHeight ?? 800;
  // (a phone held upright, a shape picked by hand: as big as the width allows — the page may scroll a little; while
  // explaining, it keeps to the screen's height, for the balloon under it)
  const figH = Math.round(tall ? (S.sel && !run ? Math.min(300, w * 0.85) : Math.max(160, Math.min(320, w * 0.9, avH - 380))) : low ? (S.sel && !run ? 210 : Math.max(150, Math.min(230, avH - 70))) : Math.max(220, Math.min(440, w * 0.44, avH - 260)));
  const L = S.sel ? linesOf(S.t + 1, e, true, S.t) : linesOf(S.ex, e);
  // (Julian) the tabs work by hand too, when nothing is being explained
  const pick = (t: VolT) => { if (!run) { setS({ ex: 0, t, fill: 0, disk: false, cyl: t === 2, pour: 0, f: 99, sel: true }); setTurn(TURN0); } };
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-4 desk:pt-[52px] pb-28" style={{ width: w }}>
      <div data-vo-board data-tour-avoid className={`w-full rounded-[1.3rem] border border-[#5a2a36] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] shadow-[0_3px_0_#9b3a4c,0_6px_0_#843042,0_9px_0_#6c2637,0_12px_0_#541d2b,0_15px_0_#3d1520,0_30px_48px_rgba(0,0,0,0.55)] ${low ? 'p-2' : 'p-3'}`}>
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2" style={{ perspective: 600 }}>
          {TABS.map(([t, c], i) => {
            const on = S.t === i;
            return <button key={t} type="button" onClick={() => pick(i as VolT)} disabled={!!run} aria-pressed={on} className={`${run ? '' : 'cursor-pointer hover:text-white'} rounded-[0.6rem] border px-2.5 py-1 font-black uppercase tracking-[0.1em] transition-all duration-300 ${low ? 'text-[0.6rem]' : tall ? 'text-[0.7rem]' : 'text-[0.8rem] px-3.5 py-1.5'} ${on ? 'text-white' : 'text-slate-400 border-slate-700'}`}
              style={on ? { borderColor: c, transform: 'translateY(3px)', background: `linear-gradient(180deg, color-mix(in srgb, ${c} 45%, #1b2330), #141a22)`, boxShadow: `0 1px 0 ${c}, 0 3px 0 rgba(0,0,0,.5), 0 6px 10px rgba(0,0,0,.4)` } : { transform: 'rotateX(28deg)', background: 'linear-gradient(180deg,#273241,#161d27)', boxShadow: '0 4px 0 #0a0e13, 0 6px 10px rgba(0,0,0,.4)' }}>{t}</button>;
          })}
          <span className={`ml-1 whitespace-nowrap px-1 font-black uppercase tracking-[0.12em] text-[#bae6fd] ${low ? 'text-[0.5rem]' : 'text-[0.6rem]'}`}>Ex. {S.ex + 1}/4</span>
        </div>
        <div className={`grid items-center gap-3 ${tall || (low && S.sel && !run) || (!low && w < 800 && S.sel && !run) ? 'grid-cols-1' : low ? 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]' : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'}`}>
          <div className="min-w-0 mx-auto w-full flex flex-col items-center gap-2" style={{ maxWidth: tall ? w : low ? 300 : 520 }}>
          <div className="w-full" style={{ height: figH }}>
            {S.sel && !run ? <VolSpin t={S.t} r={r} h={h} px={figH} turn={turn} onTurn={setTurn} />
              : <VolFig t={S.t} r={r} h={h} id="vob" fill={S.fill} disk={S.disk} cyl={S.cyl} pour={S.pour} narrow={tall || low} px={Math.round(figH * 0.85)} fit />}
          </div>
          </div>
          <div ref={numRef} data-vo-num aria-live="polite" className={`flex flex-col gap-1.5 font-semibold text-zinc-200 min-h-[6rem] tabular-nums ${tall || (!low && w < 800 && S.sel && !run) ? `items-center text-center ${w > 420 ? 'text-[1.02rem]' : 'text-[0.84rem]'}` : low ? (S.sel && !run ? 'items-center text-center text-[0.78rem] gap-1' : 'text-[0.66rem] gap-1') : w < 1000 ? 'text-[0.9rem] gap-2' : 'text-[1.05rem] gap-2'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            {L.map((x, i) => (
              <span key={`${S.ex}-${i}`} className={`${tall && w < 420 ? 'text-balance' : 'whitespace-nowrap'} transition-all duration-500 ${x.head ? 'mt-1 first:mt-0' : ''} ${x.big ? `${tall ? 'self-center' : 'self-start'} rounded-lg border border-white/10 bg-[#0b0f14] px-2 py-0.5 shadow-[0_3px_0_#05070a] ${low ? 'text-[0.8rem]' : tall ? (w > 420 ? 'text-[1.15rem]' : 'text-[0.95rem]') : w < 1000 ? 'text-[1.05rem]' : 'text-[1.25rem]'} font-bold text-white` : ''}`}
                style={{ opacity: i <= S.f ? 1 : 0, transform: i <= S.f ? 'none' : 'translateY(6px) perspective(500px) rotateX(-40deg)' }}>
                {x.head ? <><span className="font-black" style={{ color: x.c }}>{x.head}:</span> <span className="text-zinc-400">{x.l}</span></>
                  : <>{x.k && <span className="font-extrabold mr-[0.4em] text-[0.9em]" style={{ color: x.kc ?? '#bae6fd' }}>{x.k}:</span>}{x.l}</>}
              </span>
            ))}
          </div>
        </div>
        {S.sel && !run && <div className="mt-3"><VolSpinControls turn={turn} onTurn={setTurn} small={tall || low} wide={!tall && !low} /></div>}
      </div>
    </div>
  );
}
