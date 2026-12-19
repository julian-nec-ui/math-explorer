"use client";

// (it. 950, Julian — mock-up "Volume board", 1466ad8a) Volume of cylinders, cones and spheres, grade 8 (8.G.9). N1 is a
// seed (New Numbers: new shapes every time). Explain to Me goes through four examples (Julian: 3–4, random): 1. the whole
// story — the cylinder (the base, then filled layer by layer), the cone poured into it (a third), the sphere in a cylinder
// 2r high (two thirds); 2. another cylinder; 3. another cone; 4. another sphere. Three 3D tabs (Cylinder, Cone, Sphere)
// over the shape, the formulas beside it (under it on a phone held upright), line by line
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isTall, useBoardWidth } from '../grade4/boardSize';
import { rngOf } from '../../testing/probModel';
import { VO_CO, VO_CY, VO_SP, VolFig, about, coneV, cylV, piText, sphV, type VolT } from './volGeo';

type Ex = { r: number; h: number };
export const examplesOf = (seed: number): Ex[] => {
  const g = rngOf(Math.max(1, Math.round(seed)) * 7919);
  const a = { r: g.int(2, 4), h: g.int(3, 7) };
  let b = { r: g.int(2, 5), h: g.int(2, 8) };
  while (b.r === a.r && b.h === a.h) b = { r: g.int(2, 5), h: g.int(2, 8) };
  return [a, b, { r: g.int(2, 5), h: g.pick([3, 6, 9]) }, { r: g.int(2, 5), h: 0 }];
};
type St = { ex: number; t: VolT; fill: number; disk: boolean; cyl: boolean; pour: number; f: number };
const TABS: [string, string][] = [['Cylinder', VO_CY], ['Cone', VO_CO], ['Sphere', VO_SP]];
const C = ({ c, children }: { c: string; children: string }) => <span className="not-italic font-black" style={{ color: c, fontFamily: 'Inter, system-ui, sans-serif' }}>{children}</span>;

// the formula lines of an example; the big ones are the formulas themselves
function linesOf(ex: number, { r, h }: Ex): { l: ReactElement | string; big?: boolean }[] {
  const vc = cylV(r, h), cyl = [{ l: <C c={VO_CY}>Cylinder</C> }, { l: `base = πr² = ${r * r}π ≈ ${about(Math.PI * r * r)}` }, { l: 'V = πr²h', big: true }, { l: `= ${r * r}π · ${h} = ${piText(vc)} ≈ ${about(Math.PI * vc)}` }];
  const cone = [{ l: <C c={VO_CO}>Cone = ⅓ of the cylinder</C> }, { l: 'V = ⅓πr²h', big: true }, { l: `= ⅓ · ${piText(vc)} = ${piText(vc, 3)} ≈ ${about(Math.PI * coneV(r, h))}` }];
  const sph = [{ l: <C c={VO_SP}>Sphere = ⅔ of a cylinder 2r high</C> }, { l: 'V = 4/3 πr³', big: true }, { l: `= 4/3 · π · ${r}³ = ${piText(4 * r ** 3, 3)} ≈ ${about(Math.PI * sphV(r))}` }];
  return ex === 0 ? [...cyl, ...cone, ...sph] : ex === 1 ? cyl : ex === 2 ? cone : sph;
}

export default function VolumeBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const exs = useMemo(() => examplesOf(numberValue(num1)), [num1]);
  const tall = isTall(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — a smaller shape, small words)
  const low = !tall && (availableWidth ?? 640) < 520;
  const w = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  const [S, setS] = useState<St>({ ex: 0, t: 0, fill: 1, disk: false, cyl: false, pour: 0, f: 3 });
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
      await say(`Volume is how much a shape holds. Example 1: a cylinder, a circle on the bottom, the same circle on top. Here r = ${a.r} and h = ${a.h}.`);
      if (!alive || !(await wait(1400))) return;
      await say(`The bottom is a circle: its area is π times r squared, ${a.r * a.r}π, about ${about(Math.PI * a.r * a.r)}.`, false, () => set({ disk: true, f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Fill it up, layer by layer, ${a.h} high: V = πr²h = ${piText(cylV(a.r, a.h))}, about ${about(Math.PI * cylV(a.r, a.h))}.`, false, () => set({ disk: false, fill: 1, f: 3 }));
      if (!alive || !(await wait(1600))) return;
      await say('Now a cone with the same circle and the same height. How much does it hold?', false, () => setS({ ex: 0, t: 1, ...off, f: 4 }));
      if (!alive || !(await wait(1400))) return;
      await say('Pour one full cone into the cylinder… it fills only a third.', false, () => set({ cyl: true, pour: -70, fill: 1 / 3 }));
      if (!alive || !(await wait(1600))) return;
      await say(`Three cones fill the cylinder. So the cone is one third: V = ⅓πr²h = ${piText(cylV(a.r, a.h), 3)}.`, false, () => set({ pour: 0, fill: 1, f: 6 }));
      if (!alive || !(await wait(1600))) return;
      await say(`A sphere with radius ${a.r}. It fits in a cylinder ${2 * a.r} high: h is 2r.`, false, () => setS({ ex: 0, t: 2, ...off, cyl: true, f: 7 }));
      if (!alive || !(await wait(1500))) return;
      await say(`The sphere takes two thirds of that cylinder: V = 4/3 πr³ = ${piText(4 * a.r ** 3, 3)}, about ${about(Math.PI * sphV(a.r))}.`, false, () => set({ f: 9 }));
      if (!alive || !(await wait(1800))) return;
      // ——— example 2: a cylinder ———
      setS({ ex: 1, t: 0, ...off, f: 0 });
      await say(`Example 2: a cylinder with r = ${b.r} and h = ${b.h}. The base: ${b.r * b.r}π.`, false, () => set({ disk: true, f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Times the height ${b.h}: V = ${piText(cylV(b.r, b.h))}, about ${about(Math.PI * cylV(b.r, b.h))}.`, false, () => set({ disk: false, fill: 1, f: 3 }));
      if (!alive || !(await wait(1700))) return;
      // ——— example 3: a cone ———
      setS({ ex: 2, t: 1, ...off, f: 0 });
      await say(`Example 3: a cone with r = ${c.r} and h = ${c.h}. The cylinder around it holds ${piText(cylV(c.r, c.h))}.`, false, () => set({ f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`The cone is a third of that: V = ${piText(cylV(c.r, c.h), 3)}, about ${about(Math.PI * coneV(c.r, c.h))}.`, false, () => set({ f: 2 }));
      if (!alive || !(await wait(1700))) return;
      // ——— example 4: a sphere ———
      setS({ ex: 3, t: 2, ...off, f: 0 });
      await say(`Example 4: a sphere with r = ${d.r}. V = 4/3 πr³.`, false, () => set({ f: 1 }));
      if (!alive || !(await wait(1500))) return;
      await say(`${d.r} cubed is ${d.r ** 3}. 4/3 of it, times π: ${piText(4 * d.r ** 3, 3)}, about ${about(Math.PI * sphV(d.r))}.`, false, () => set({ f: 2 }));
      if (!alive || !(await wait(1800))) return;
      await say('Done! Cylinder: πr²h. Cone: a third of it. Sphere: 4/3 πr³.', true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const e = exs[S.ex], r = e.r, h = S.t === 2 ? 2 * e.r : e.h;
  const L = linesOf(S.ex, e);
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-4 pb-28" style={{ width: w }}>
      <div data-vo-board data-tour-avoid className={`w-full rounded-[1.3rem] border border-[#2a1c22] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] shadow-[0_2px_0_#3a1c26,0_4px_0_#2a121a,0_6px_0_#1c0c12,0_18px_34px_rgba(0,0,0,0.5)] ${low ? 'p-2' : 'p-3'}`}>
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2" style={{ perspective: 600 }}>
          {TABS.map(([t, c], i) => {
            const on = S.t === i;
            return <span key={t} className={`rounded-[0.6rem] border px-2.5 py-1 font-black uppercase tracking-[0.1em] transition-all duration-300 ${low ? 'text-[0.55rem]' : 'text-[0.66rem]'} ${on ? 'text-white' : 'text-slate-400 border-slate-700'}`}
              style={on ? { borderColor: c, transform: 'translateY(3px)', background: `linear-gradient(180deg, color-mix(in srgb, ${c} 45%, #1b2330), #141a22)`, boxShadow: `0 1px 0 ${c}, 0 3px 0 rgba(0,0,0,.5), 0 6px 10px rgba(0,0,0,.4)` } : { transform: 'rotateX(28deg)', background: 'linear-gradient(180deg,#273241,#161d27)', boxShadow: '0 4px 0 #0a0e13, 0 6px 10px rgba(0,0,0,.4)' }}>{t}</span>;
          })}
          <span className={`ml-1 whitespace-nowrap rounded-full border border-[#38bdf8]/40 px-2.5 py-0.5 font-black uppercase tracking-[0.12em] text-[#bae6fd] ${low ? 'text-[0.5rem]' : 'text-[0.6rem]'}`}>Ex. {S.ex + 1}/4</span>
        </div>
        <div className={`grid items-center gap-3 ${tall ? 'grid-cols-1' : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'}`}>
          <div className="min-w-0 mx-auto w-full" style={{ maxWidth: tall ? 300 : low ? 230 : 340, height: tall ? 250 : low ? 170 : 270 }}>
            <VolFig t={S.t} r={r} h={h} id="vob" fill={S.fill} disk={S.disk} cyl={S.cyl} pour={S.pour} narrow={tall || low} px={tall ? 220 : low ? 150 : 250} fit />
          </div>
          <div ref={numRef} data-vo-num aria-live="polite" className={`flex flex-col gap-1 font-bold italic text-zinc-300 min-h-[6rem] ${tall ? 'items-center text-center text-[0.88rem]' : low ? 'text-[0.66rem]' : 'text-[0.92rem]'}`} style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
            {L.map((x, i) => (
              <span key={`${S.ex}-${i}`} className={`transition-all duration-500 ${x.big ? `${tall ? 'self-center' : 'self-start'} rounded-lg border border-white/10 bg-[#0b0f14] px-2 py-0.5 shadow-[0_3px_0_#05070a] ${low ? 'text-[0.75rem]' : 'text-[1.05rem]'} text-white` : ''}`}
                style={{ opacity: i <= S.f ? 1 : 0.12, transform: i <= S.f ? 'none' : 'translateY(4px)' }}>{x.l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
