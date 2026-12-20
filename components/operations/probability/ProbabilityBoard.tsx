"use client";

// (it. 369, Julian) Probability's Learning board: a problem (its kind chosen on the chips above it, its numbers from New
// Numbers), and Explain to Me works it out step by step — each step's words in the balloon and the steps window, read
// aloud, its picture on the board (the balls, dice, table or tree counted one by one), Pause / Prev / Next as on every
// board (the same explain timing). The problem comes from the page's numbers (a seed): the board is made anew for every
// run, and it keeps its problem
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { explainGate, explainSay, explainWhenShown, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { PROB_KINDS, type ProbKind, makeProb, rngOf } from '../../testing/model/probModel';
import { CountCtx, countTotalMs } from '../../testing/lessons/lessonCount';
import { nodeText } from '../../testing/TestDemo';

// the kind chosen last (the board is remade for each run and each new problem: it stays)
let lastKind: ProbKind = 'one';
let seedKey = '', seedVal = 0;
const seedFor = (key: string): number => { if (key !== seedKey) { seedKey = key; seedVal = Math.floor(Math.random() * 2 ** 30); } return seedVal; };

export default function ProbabilityBoard({ num1, num2, run, onStatus, onDone, availableWidth }: BoardProps): ReactElement {
  const [kind, setKind] = useState<ProbKind>(lastKind);
  // (it. 376, Julian: "mai randomizat") a fresh random seed for every new pair of numbers (New Numbers) — the numbers
  // have few digits, so they alone gave few different problems; the same numbers keep it (the board is remade for each run)
  const numsKey = `${num1.sign}${num1.digits.join('')}.${num1.decimalCount}|${num2.sign}${num2.digits.join('')}.${num2.decimalCount}`;
  const seed = useMemo(() => seedFor(numsKey), [numsKey]);
  const q = useMemo(() => makeProb(kind, rngOf(seed * 13 + PROB_KINDS.findIndex(k => k.k === kind) + 1), 2), [kind, seed]);
  // which step's picture is on the board (-1: the problem's own)
  const [stage, setStage] = useState(-1);
  // (explaining now: the kinds wait; once it is done another kind can be chosen — Explain to Me runs it)
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    // (it. 393, Julian: no "Done" heard) `kid`: what the balloon shows and the voice says, when not the steps window's line
    const say = async (text: string, last = false, onShow?: () => void, kid?: string) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(kid ?? text, 'aside', last, onShow); await explainWhenShown(); };
    (async () => {
      // (strict mode's throwaway run ends here, before its first step)
      await Promise.resolve();
      if (!alive) return;
      setBusy(true);
      for (let i = 0; i < q.steps.length; i++) {
        await say(nodeText(q.steps[i].text), false, () => setStage(i));
        if (!alive) return;
        // (a step with counting: time for its count, one every 0.65s)
        if (!(await wait(Math.max(2600, countTotalMs(nodeText(q.steps[i].text)) + 1200)))) return;
      }
      await say(`Done! ${q.answer}`, true, undefined, q.answer);
      setBusy(false);
      onDone();
    })();
    return () => { alive = false; };
  // The board is remounted (new key) for every new run, so it only depends on `run`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // (it. 372, Julian) the board keeps one width — it never shrinks to its picture (a die is narrower than a bag: the keys
  // jumped from 5 a row to 3) — and from md up everything starts where How to use starts (its left edge), under it
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; tx: number; md: boolean; land: boolean } | null>(null);
  const txRef = useRef(0);
  // (a phone: the room the page gives the board, as before)
  const availRef = useRef(availableWidth ?? 0);
  availRef.current = availableWidth ?? 0;
  useLayoutEffect(() => {
    const root = rootRef.current, area = root?.parentElement?.parentElement;
    if (!root || !area) return;
    const place = () => {
      // (tablet / desktop only — `desk`: a phone held sideways has the controls beside the board, centred is better there)
      const md = window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches;
      const a = area.getBoundingClientRect(), btn = document.querySelector<HTMLElement>('[data-howto]')?.getBoundingClientRect();
      const d = md && btn ? Math.max(0, btn.left - a.left) : 0;
      // (as wide as leaves the same room on its right; moved — a transform, nothing else moves — so that its left edge is
      // How to use's: measured where it stands without the move)
      const w = Math.max(280, Math.floor(md ? a.width - 16 - 2 * d : (availRef.current ? availRef.current - 16 : a.width - 16)));
      const natural = root.getBoundingClientRect().left - txRef.current;
      const tx = md && btn ? Math.round(btn.left - natural) : 0;
      txRef.current = tx;
      const land = window.matchMedia('(min-width: 48rem) and (max-height: 37.49rem)').matches;
      setBox(b => (b && b.w === w && b.tx === tx && b.md === md && b.land === land ? b : { w, tx, md, land }));
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(area);
    ro.observe(root);
    window.addEventListener('resize', place);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); };
  }, []);
  const left = !!box?.md;
  const fold = busy && !!box && !box.md;
  // the keys' width: the widest name's (measured once, with its 4px on each side), and how many a row (5 where they fit)
  const wrapRef = useRef<HTMLDivElement>(null);
  const [keyW, setKeyW] = useState(0);
  const [cols, setCols] = useState(3);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const fit = () => {
      let w = keyW;
      if (!w) {
        const keys = [...wrap.querySelectorAll<HTMLElement>('[data-prob-key]')];
        w = Math.ceil(Math.max(...keys.map(k => k.scrollWidth))) + 2;
        if (w > 2) setKeyW(w);
      }
      if (w > 2) setCols(wrap.clientWidth >= w * 5 ? 5 : 3);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [keyW]);
  const step = stage >= 0 ? q.steps[stage] : null;
  const plain = step ? nodeText(step.text) : '';
  return (
    // (one width, see box; on a phone centred, the words and the keys wrapping)
    <div ref={rootRef} className={`flex flex-col ${left ? 'items-start' : 'items-center'} gap-4 py-3`} style={{ width: box ? box.w : availableWidth ? Math.max(280, availableWidth - 16) : undefined, transform: box?.tx ? `translateX(${box.tx}px)` : undefined }}>
      {/* the kinds of problem */}
      {/* (it. 379, Julian: on a phone nothing may cover the picture) while it explains on a phone (portrait or sideways) the
          keys and the question fold away, gently — the keys are off then, the question is said in the first step — so the
          picture stays up and the balloon has room under it; they come back when it is done */}
      <div className="grid w-full transition-[grid-template-rows,opacity,margin] duration-700 ease-in-out" style={{ gridTemplateRows: fold ? '0fr' : '1fr', opacity: fold ? 0 : 1, marginBottom: fold ? '-1rem' : 0 }} aria-hidden={fold || undefined}>
      <div className={`min-h-0 overflow-hidden flex flex-col ${left ? 'items-start' : 'items-center'} gap-4`}>
      {/* (it. 370–371, Julian: "ca la butoanele radio") the keys side by side, touching like a radio's band keys, all as
          wide as the widest name (+4px each side, measured): 3 a row on a phone (3 rows), 5 where the board has room
          (2 rows), the rows from How to use's edge (centred on a phone). They stand out; the chosen one stays pushed in (1px lower, shadow inside, the tab's tint) */}
      <div ref={wrapRef} className={`w-full flex ${left ? 'justify-start' : 'justify-center'}`}>
        {/* (it. 373, Julian) row by row; a shorter row (the 4 under the 5) moved half a key in, so it sits in the middle
            — the keys keep their width */}
        <div className="flex flex-col pl-px pt-px" style={{ width: keyW ? keyW * cols - (cols - 1) + 1 : undefined }} role="radiogroup" aria-label="Kind of problem">
          {Array.from({ length: Math.ceil(PROB_KINDS.length / cols) }, (_, r) => PROB_KINDS.slice(r * cols, r * cols + cols)).map((row, r) => (
          <div key={r} className="flex" style={{ paddingLeft: keyW && row.length < cols ? ((cols - row.length) * (keyW - 1)) / 2 : undefined }}>
          {row.map(x => {
            const on = x.k === kind;
            return (
              <button key={x.k} type="button" role="radio" disabled={busy} aria-checked={on} onClick={() => { lastKind = x.k; setKind(x.k); setStage(-1); }}
                data-prob-key style={{ width: keyW || undefined }}
                className={`-ml-px -mt-px h-9 land:h-8 px-1 rounded-[0.2rem] border whitespace-nowrap text-[0.68rem] font-black uppercase tracking-wide leading-none cursor-pointer transition-[translate,box-shadow,background-color,color,border-color,filter] duration-150 disabled:cursor-default ${on
                  ? 'relative z-[1] translate-y-px border-[#efef8f]/80 text-[#efef8f] bg-linear-[180deg,#2b2b1e_0%,#3a3a22_100%] shadow-[inset_0_2px_5px_rgba(0,0,0,0.7),inset_0_0_0_1px_rgba(239,239,143,0.15)]'
                  : 'border-zinc-600 text-zinc-300 bg-linear-[180deg,#2c303a_0%,#1a1c22_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_0_rgba(0,0,0,0.65)] hover:brightness-125 hover:text-white active:translate-y-[2px] active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)] disabled:opacity-40 disabled:hover:brightness-100'}`}>{x.label}</button>
            );
          })}
          </div>
          ))}
        </div>
      </div>
      {/* the problem */}
      {/* (another kind or other numbers: the words and the picture come in gently) */}
      <p key={`q-${kind}-${seed}`} data-prob-ask className={`max-w-[36rem] ${left ? 'text-left' : 'text-center'} text-[1.05rem] sm:text-[1.25rem] font-semibold leading-snug text-zinc-100 [&_b]:font-black animate-[probIn_1.2s_cubic-bezier(0.22,1,0.36,1)_both]`}>{q.ask}</p>
      </div></div>
      {/* its picture: the problem's, then each step's (counted as on the lessons' pages, at their own pace) */}
      {/* (it. 392) One colour: the same picture from step to step once the run starts (the bag stays, its balls regroup, the
          fractions slide in beside it); the other kinds: each step's picture comes in anew */}
      <div key={kind === 'one' && stage >= 0 ? `p-${kind}-${seed}-run` : `p-${kind}-${seed}-${stage}`} data-prob-board-pic data-say data-say-narrow={fold && box?.land ? '' : undefined} style={fold && box?.land ? { width: 'fit-content', alignSelf: 'flex-start', paddingInline: '0.75rem' } : undefined} className={`${stage < 0 ? 'animate-[probIn_1.4s_cubic-bezier(0.22,1,0.36,1)_0.15s_both]' : 'animate-dialog-in'} flex justify-center items-center min-h-[8rem] w-full max-w-[40rem] py-3 rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-x-auto`}>
        <div className="desk:[zoom:1.3] max-md:[zoom:0.85] land:[zoom:0.7]" style={fold && box?.land ? { zoom: 0.55 } : undefined}>
          <CountCtx.Provider value={{ key: 900_000 + stage, plain, voice: false, heard: false }}>{step ? step.pic : q.pic}</CountCtx.Provider>
        </div>
      </div>
    </div>
  );
}
