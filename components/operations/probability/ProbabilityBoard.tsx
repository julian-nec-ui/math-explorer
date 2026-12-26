"use client";

// (it. 369, Julian) Probability's Learning board: a problem (its kind chosen on the chips above it, its numbers from New
// Numbers), and Explain to Me works it out step by step — each step's words in the balloon and the steps window, read
// aloud, its picture on the board (the balls, dice, table or tree counted one by one), Pause / Prev / Next as on every
// board (the same explain timing). The problem comes from the page's numbers (a seed): the board is made anew for every
// run, and it keeps its problem
import { remK } from '../../math/remK';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement } from 'react';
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
  const [box, setBox] = useState<{ w: number; tx: number; md: boolean; land: boolean; rows: boolean } | null>(null);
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
      // (it. 1073: with the controls in rows over it, at the rows' left edge)
      // — and on a phone held upright as wide as they are
      const a = area.getBoundingClientRect(), over = document.querySelector<HTMLElement>('[data-rows]')?.getBoundingClientRect(), btn = over ?? document.querySelector<HTMLElement>('[data-howto]')?.getBoundingClientRect();
      const land = window.matchMedia(over ? '(orientation: landscape) and (max-height: 37.49rem)' : '(min-width: 48rem) and (max-height: 37.49rem)').matches, rows = !!over && !md && !land, beside = md || (land && !!over);
      const d = beside && btn ? Math.max(0, btn.left - a.left) : 0;
      // (as wide as leaves the same room on its right; moved — a transform, nothing else moves — so that its left edge is
      // How to use's: measured where it stands without the move)
      const w = rows ? Math.round(over.width) : Math.max(280, Math.floor(beside ? a.width - 16 * remK() - 2 * d : (availRef.current ? availRef.current - 16 : a.width - 16)));
      const natural = root.getBoundingClientRect().left - txRef.current;
      const tx = (beside || rows) && btn ? Math.round(btn.left - natural) : 0;
      txRef.current = tx;
      setBox(b => (b && b.w === w && b.tx === tx && b.md === md && b.land === land && b.rows === rows ? b : { w, tx, md, land, rows }));
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(area);
    ro.observe(root);
    window.addEventListener('resize', place);
    // (it. 1072: once more when the page's slides end — measured while the area still moved, it could stand 40px too far left, its words
    // under Explain to Me's frame)
    const later = [900, 2000].map(ms => window.setTimeout(place, ms));
    document.addEventListener('transitionend', place, true);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); document.removeEventListener('transitionend', place, true); later.forEach(window.clearTimeout); };
  }, []);
  const left = !!box?.md || !!box?.land, side = left || !!box?.rows; // (`side`: at the left edge — of the rows of keys, on a phone too)
  const fold = busy && !!box && !box.md;
  const step = stage >= 0 ? q.steps[stage] : null;
  const plain = step ? nodeText(step.text) : '';
  return (
    // (one width, see box; on a phone centred, the words and the keys wrapping)
    <div ref={rootRef} className={`flex flex-col ${side ? 'items-start' : 'items-center'} gap-4 py-3`} style={{ width: box ? box.w : availableWidth ? Math.max(280, availableWidth - 16) : undefined, marginRight: box?.rows ? -24 : box?.land ? -8 : undefined, transform: box?.tx ? `translateX(${box.tx}px)` : undefined }}>
      {/* the kinds of problem */}
      {/* (it. 379, Julian: on a phone nothing may cover the picture) while it explains on a phone (portrait or sideways) the
          keys and the question fold away, gently — the keys are off then, the question is said in the first step — so the
          picture stays up and the balloon has room under it; they come back when it is done */}
      <div className="grid w-full transition-[grid-template-rows,opacity,margin] duration-700 ease-in-out" style={{ gridTemplateRows: fold ? '0fr' : '1fr', opacity: fold ? 0 : 1, marginBottom: fold ? '-1rem' : 0 }} aria-hidden={fold || undefined}>
      <div className={`min-h-0 overflow-hidden flex flex-col ${side ? 'items-start' : 'items-center'}`} style={{ gap: 'var(--k-exercise)' }}>
      {/* (it. 1073, Julian: "they are packed together; a little air, and one family") the nine kinds in one frame, `--k-group` apart: each
          as wide as its name, on one row; on a phone three by three, the frame as wide as the rows over it */}
      <div className="mxp-tray max-w-full" style={left ? { flexWrap: 'wrap', gap: 'var(--k-group)' } : { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--k-group)', width: '100%' }} role="radiogroup" aria-label="Kind of problem">
          {PROB_KINDS.map(x => (
            <button key={x.k} type="button" role="radio" disabled={busy} aria-checked={x.k === kind} onClick={() => { lastKind = x.k; setKind(x.k); setStage(-1); }}
              data-prob-key className={`mxp px-2.5! phone:px-1! text-[0.78rem]! uppercase disabled:cursor-default ${x.k === kind ? 'is-on' : 'disabled:opacity-40'}`} style={{ '--p': '#5d5a2c' } as CSSProperties}>{x.label}</button>
          ))}
      </div>
      {/* the problem */}
      {/* (another kind or other numbers: the words and the picture come in gently) */}
      <p key={`q-${kind}-${seed}`} data-prob-ask className={`max-w-[36rem] ${side ? 'text-left' : 'text-center'} text-[1.05rem] sm:text-[1.25rem] font-semibold leading-snug text-zinc-100 [&_b]:font-black animate-[probIn_1.2s_cubic-bezier(0.22,1,0.36,1)_both]`}>{q.ask}</p>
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
