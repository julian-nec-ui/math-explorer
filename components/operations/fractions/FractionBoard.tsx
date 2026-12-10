"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { CarryHop, Digit, OpIcon, OperandDrum, REM_PX, SIGN_MS, SIGN_EASE, commaAfter, drumScaleFor, numberValue, revealBand, type DigitVariant, type FracPart } from '../../math/shared';
import { Bracket, Crossable, FracComma, Eq, FR_HOP_END, FR_HOP_MS, FR_LAND_MS, type Frac, FracView, type FractionBoardProps, type Hop, type Mark, Num, SignMark, Times, WarningIcon, gcd, lcm, primeFactors } from './model';
import { runFractions } from './script';
import { runFracMulDiv, type MulDivState } from './scriptMulDiv';
import { CloseX } from '@/components/ui/CloseX';
import { useFractionFit, FIT_MS } from './useFractionFit';
import { mixedSteps, type MixState } from './FractionMixed';
import { primeFactorRows, multiplesRows, type FactState, type MultiplesState } from './FractionLcm';
export { hasZeroDenominator } from './model';

export default function FractionBoard({ num1, num2, run, onStatus, onDone, renderSign, signs = true, hoverEdit = false, availableWidth, availableHeight, leftRoom = 0, fraction, fracOp = 'add', onCycleFractionDigit }: FractionBoardProps): ReactElement {
  const f1: Frac = { n: numberValue(fraction.n1), d: numberValue(fraction.d1), s: num1.sign };
  const f2: Frac = { n: numberValue(fraction.n2), d: numberValue(fraction.d2), s: num2.sign };
  const ready = (['n1', 'd1', 'n2', 'd2'] as const).every(k => fraction[k].digits.length > 0);

  // The numbers of the whole explanation (valid only when both denominators are > 0)
  const valid = f1.d > 0 && f2.d > 0;
  const D = valid ? lcm(f1.d, f2.d) : 1;
  const k1 = D / (f1.d || 1);
  const k2 = D / (f2.d || 1);
  const a1 = f1.s * f1.n * k1; // amplified numerators, with their signs
  const a2 = f2.s * f2.n * k2;
  const N = a1 + a2;
  const g = gcd(Math.abs(N), D) || 1;
  const rn = Math.abs(N) / g;
  const rd = D / g;
  const sN: 1 | -1 = N < 0 ? -1 : 1;
  const whole = Math.floor(rn / rd);
  const rem = rn % rd;

  const [hl, setHl] = useState('');
  // (it. 472) × and ÷: ÷ turns the second fraction upside down; then straight across, simplified, maybe a mixed number
  const mulDiv = fracOp !== 'add';
  const second: Frac = fracOp === 'div' ? { n: f2.d, d: f2.n, s: f2.s } : f2;
  const ms: 1 | -1 = (f1.s * f2.s) as 1 | -1;
  const pn = f1.n * second.n, pd = f1.d * second.d;
  const g2 = gcd(pn, pd) || 1;
  const mn = pn / g2, mdn = pd / g2;
  const whole2 = mdn ? Math.floor(mn / mdn) : 0, rem2 = mdn ? mn % mdn : 0;
  const [md, setMd] = useState<MulDivState | null>(null);
  // The lists of multiples; null = "…" (the multiples of 1 are shortened: 1 … 5)
  // The LCM is found (Julian): the page (or the board's frame) goes back up to the fractions, which are amplified next,
  // and the lists / factors under them no longer pull the view down (data-follow-done, see useScrollFollow)
  const [pastLcm, setPastLcm] = useState(false);
  // (`id`: the fraction being amplified, 1 or 2: it is brought fully into view — from its numerator to its denominator —
  // and the view stays on it (`followHold`: useScrollFollow doesn't pull it down to the lowest text meanwhile); '' = done)
  const [followHold, setFollowHold] = useState(false);
  // Held sideways (Julian): from the first amplifying on, the board shrinks so both fractions fit on the screen at once
  const [compact, setCompact] = useState(false);
  const showFractions = (id: string) => {
    setFollowHold(!!id);
    if (!id) return;
    setPastLcm(true);
    const shrink = !compact && window.matchMedia('(orientation: landscape) and (max-height: 37.49rem)').matches;
    if (shrink) setCompact(true);
    const go = () => {
      const n = refs.current[`n${id}`], d = refs.current[`d${id}`];
      const el = contentRef.current;
      if (!n || !d || !el) return;
      // (shrunk: both fractions, the whole row, with what is written above / below them)
      const row = compact || shrink ? el.querySelector<HTMLElement>('[data-expr]') : null;
      const parts = [row ?? n, row ?? d, refs.current[`n${id}x`], refs.current[`d${id}x`]].filter((x): x is HTMLElement => !!x).map(x => x.getBoundingClientRect());
      revealBand(el, Math.min(...parts.map(r => r.top)) - 12, Math.max(...parts.map(r => r.bottom)) + 12);
    };
    // (two frames: the new numerator / denominator written above / below it are drawn first; shrinking: once the new
    // scale is reached, FIT_MS)
    if (shrink) window.setTimeout(go, FIT_MS + 80);
    else requestAnimationFrame(() => requestAnimationFrame(go));
  };
  const [multiples, setMultiples] = useState<MultiplesState | null>(null);
  const [amp1, setAmp1] = useState<Mark | null>(null);
  const [amp2, setAmp2] = useState<Mark | null>(null);
  const [line2, setLine2] = useState<{ t1: boolean; t2: boolean; den: boolean } | null>(null);
  const [line3, setLine3] = useState<{ num: boolean; den: boolean; simp: Mark | null } | null>(null);
  const [extra, setExtra] = useState<'whole' | 'mixed' | null>(null);
  const [clean, setClean] = useState(false);
  // The mixed number explained, e.g. 15/8: 1 = (8 + 7)/8, 2 = 8/8 + 7/8, 3 = 1 + 7/8, then the mixed number 1 7/8.
  // parts / den / wholes / fw: what has already appeared (the jumps land on hidden places that then show up)
  // (adding: the wholes' 1s flash while they are added; sum: the line with their sum, see the script)
  const [mix, setMix] = useState<MixState | null>(null);
  const [hop, setHop] = useState<Hop | null>(null);

  // The LCM by prime factorization (when a list of multiples would be longer than MAX_MULTIPLES): each denominator as
  // a product of primes (8 = 2 × 2 × 2), then with powers (= 2³), then every prime once with its biggest power (green),
  // which jump into the LCM row: 2³ × 3² = 8 × 9 = 72
  const fRows = [f1.d, f2.d].map(d => {
    const pf = primeFactors(d);
    return { d, pf, flat: pf.flatMap(({ p, e }) => Array<number>(e).fill(p)), hasPower: pf.some(x => x.e > 1) };
  });
  const lcmPicks = (() => {
    const best = new Map<number, { e: number; row: number }>();
    fRows.forEach((r, row) => r.pf.forEach(({ p, e }) => {
      const cur = best.get(p);
      if (!cur || e > cur.e) best.set(p, { e, row });
    }));
    return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([p, { e, row }]) => ({ p, e, row }));
  })();
  const picked = (row: number, p: number) => lcmPicks.some(k => k.row === row && k.p === p);
  const [fact, setFact] = useState<FactState | null>(null);

  // The division-by-zero warning can be closed (its X, or a click anywhere outside it). Explain to Me and Redo stay
  // disabled while a denominator is 0; when a denominator becomes 0 again (or the other one does too), it comes back
  const zeroKey = `${f1.d === 0}-${f2.d === 0}`;
  const [closedFor, setClosedFor] = useState<string | null>(null);
  const [lastZeroKey, setLastZeroKey] = useState(zeroKey);
  if (lastZeroKey !== zeroKey) {
    setLastZeroKey(zeroKey);
    setClosedFor(null);
  }
  const alertRef = useRef<HTMLDivElement>(null);
  const alertOpen = (f1.d === 0 || f2.d === 0) && closedFor !== zeroKey;
  useEffect(() => {
    if (!alertOpen) return;
    const onDown = (e: PointerEvent) => {
      if (alertRef.current && !alertRef.current.contains(e.target as Node)) setClosedFor(zeroKey);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [alertOpen, zeroKey]);

  // Elements the jumps start from and land on, by name
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const reg = (k: string) => (el: HTMLElement | null) => { refs.current[k] = el; };

  useEffect(() => (mulDiv
    ? runFracMulDiv({ run, ready: ready && valid && (fracOp !== 'div' || f2.n > 0), op: fracOp, f1, f2, second, s: ms, pn, pd, g: g2, mn, md: mdn, whole: whole2, rem: rem2, onStatus, onDone, setHl, setMd })
    : runFractions({ run, ready, refs, setHop, valid, onStatus, onDone, f2, f1, setHl, D, k1, k2, setFact, fRows, lcmPicks, setMultiples, setAmp1, setAmp2, setLine2, a1, a2, setLine3, N, setExtra, setClean, g, rn, rd, sN, whole, setMix, rem, showFractions })), [run]);

  // (it. 559) the fit (the board's zoom, glided to a new one): useFractionFit.ts
  const { contentRef, fit, mdUp, deskRoom, deskNudge, edge } = useFractionFit({ availableWidth, availableHeight, compact });
  // The drums' own zoom: back to their normal size (as in the other operations, they shrink only a little, late)
  const drumZoom = drumScaleFor(fit, !mdUp) / fit;
  // Tablet / desktop (Julian): the drums 5px further right (on screen, at any zoom: this box is drawn fit × drumZoom)
  const drumShift = { '--fd': `${5 / REM_PX / (fit * drumZoom)}rem` } as CSSProperties;

  if (!ready) return <div />;
  const editable = hoverEdit && !run;
  const variantOf = (key: string, part: 'n' | 'd'): DigitVariant => (hl === key || (hl === 'd' && part === 'd') ? 'highlight' : 'input');

  // A denominator of 0 can be chosen, but it is circled in red and the board warns under the problem
  const zero1 = f1.d === 0;
  const zero2 = f2.d === 0;
  const zeroWhere = zero1 && zero2 ? 'both fractions' : zero1 ? 'the first fraction' : 'the second fraction';

  // A numerator or denominator of the problem (1 to 6 digits), each digit turned with its steel drum while nothing runs
  const operand = (which: 'n1' | 'n2', part: 'n' | 'd', value: number) => {
    const key: FracPart = `${part}${which === 'n1' ? '1' : '2'}` as FracPart;
    return (
      // While the explanation runs (the digits can't be changed) the input digits are 15% bigger
      // (zoom, not scale: the brackets, the line, the chips and the sign make room for the bigger digits)
      <div ref={reg(key)} className={`flex gap-2.5 ${run ? '[zoom:1.15]' : ''} ${part === 'd' && value === 0 ? 'rounded-md ring-2 ring-red-500 ring-offset-2 ring-offset-zinc-950 shadow-[0_0_14px_rgba(239,68,68,0.75)] transition-shadow' : ''}`}>
        {fraction[key].digits.map((dg, i, all) => (
          <Fragment key={i}>
          <Digit
            digit={dg}
            variant={variantOf(which === 'n1' ? 'f1' : 'f2', part)}
            isNum1={which === 'n1'}
            operand
            hoverEditable={editable}
            onIncrement={() => onCycleFractionDigit(key, i, 1)}
            onDecrement={() => onCycleFractionDigit(key, i, -1)}
          />
          {/* Thousands separator (Julian): a comma after every third digit from the right */}
          {commaAfter(i, all.length) && <FracComma />}
          </Fragment>
        ))}
      </div>
    );
  };

  const problemFrac = (which: 'n1' | 'n2', f: Frac, amp: Mark | null) => {
    const id = which === 'n1' ? '1' : '2';
    return (
      <FracView
        roomForChip={!!amp}
        chip={amp ? { text: `×${amp.k}`, kind: 'times' } : undefined}
        top={<Crossable crossed={!!amp?.crossed} value={amp?.n ?? 0} refFn={reg(`n${id}x`)}><div data-frac-part={`n${id}`} className="flex">{operand(which, 'n', f.n)}</div></Crossable>}
        bottom={<Crossable crossed={!!amp?.crossed} value={amp?.d ?? 0} below refFn={reg(`d${id}x`)}><div data-frac-part={`d${id}`} className="flex">{operand(which, 'd', f.d)}</div></Crossable>}
      />
    );
  };

  const simp = line3?.simp ?? null;
  const sign = sN;

  // NATURAL numbers (Julian): the sign button's room closes (the fraction slides left inside its brackets) while the
  // button fades out; with + / − it opens again and the button slides in from the left
  const signSlot = (node: ReactNode) => (
    <span className="flex shrink-0 justify-end" style={{ width: signs ? '2rem' : 0, marginRight: signs ? 0 : '-0.5rem', transition: `width ${SIGN_MS}ms ${SIGN_EASE}, margin-right ${SIGN_MS}ms ${SIGN_EASE}` }}>{node}</span>
  );

  return (
    // The jumping square stays outside the zoomed part (it is placed in screen pixels)
    <div className="flex flex-col items-start">
    {/* Zoomed to fit (see `fit`), and at most as wide as the board area, so the rows wrap (the second fraction under
        the first) instead of scrolling */}
    <div ref={contentRef} data-follow-hold={followHold || undefined} className="flex flex-col items-start" style={{ zoom: fit, marginLeft: mdUp ? `${((leftRoom !== 0 ? -(leftRoom + 86) - 3.5 : 97) - deskNudge) / 16 / fit}rem` : `${-(edge + 4) / 16 / fit}rem`, maxWidth: mdUp ? (deskRoom ? deskRoom / fit : undefined) : availableWidth ? Math.max(320, availableWidth - 16) / fit : undefined }}>
      <div data-expr className="flex flex-wrap items-center justify-start gap-x-5 gap-y-4">
        {/* The problem (Julian): the second fraction under the first, both starting at the same place, each with its
            sign in round brackets and its digit-count drums on its left (half as far from the bracket as before); the
            + between them on the right, outside the brackets, centred on the right bracket (of the wider fraction) */}
        <div className="grid grid-cols-[auto_auto] items-center">
          <div className="flex items-stretch gap-2">
            {/* How many digits its numerator and denominator have (see OperandDrum) */}
            <div data-fracdrums className="relative right-[0.28125rem] desk:translate-x-(--fd) flex flex-col justify-center gap-3 mr-1" style={{ zoom: drumZoom, ...drumShift }}><OperandDrum part="n1" /><OperandDrum part="d1" /></div>
            <Bracket side="left" />
            <div className="flex items-center gap-2">{signSlot(renderSign('n1', num1.sign))}{problemFrac('n1', f1, amp1)}</div>
            <Bracket side="right" />
          </div>
          <span />
          <span />
          <span className="text-cyan-500 -ml-[1.1875rem]"><OpIcon op={fracOp === 'mul' ? 'multiplication' : fracOp === 'div' ? 'division' : 'addition'} enter="fractions" /></span>
          <div className="flex items-stretch gap-2">
            {/* How many digits its numerator and denominator have (see OperandDrum) */}
            <div data-fracdrums className="relative right-[0.28125rem] desk:translate-x-(--fd) flex flex-col justify-center gap-3 mr-1" style={{ zoom: drumZoom, ...drumShift }}><OperandDrum part="n2" /><OperandDrum part="d2" /></div>
            <Bracket side="left" />
            <div className="flex items-center gap-2">{signSlot(renderSign('n2', num2.sign))}{problemFrac('n2', f2, amp2)}</div>
            <Bracket side="right" />
          </div>
          <span />
        </div>
        {/* (it. 501, Julian: on an iPad the long row ran off the screen) the calculations after the problem, in a box of
            their own: from md up it takes the rest of the row and wraps onto a second row under the first "=" (a phone:
            `contents` — as before, they wrap in the row itself) */}
        <div data-chain className="max-md:contents md:flex md:flex-1 md:min-w-0 md:flex-wrap md:items-center md:gap-x-5 md:gap-y-4">

        {/* (it. 472) ÷: the first fraction times the second one upside down */}
        {mulDiv && md?.flip && (
          <div className="flex items-center gap-4 animate-pop-in">
            <Eq />
            {f1.s < 0 && <SignMark s={-1} />}
            <FracView top={<Num value={f1.n} variant="computed" />} bottom={<Num value={f1.d} variant="computed" />} />
            <Times />
            {f2.s < 0 && <SignMark s={-1} />}
            <div className="rounded-md ring-2 ring-green-400/80 shadow-[0_0_10px_rgba(74,222,128,0.45)] px-1 [&_.frac-col]:py-1">
              <FracView top={<Num value={second.n} variant="highlight" />} bottom={<Num value={second.d} variant="highlight" />} />
            </div>
          </div>
        )}
        {/* × straight across: the numerators multiplied over the denominators multiplied */}
        {mulDiv && md && (md.top || md.bot) && (
          <div className="flex items-center gap-4 animate-pop-in">
            <Eq />
            {ms < 0 && pn !== 0 && <SignMark s={-1} />}
            <FracView
              top={<div className={`flex items-center gap-1.5 transition-opacity duration-500 ${md.top ? 'opacity-100' : 'opacity-0'}`}><Num value={f1.n} variant="computed" /><Times /><Num value={second.n} variant="computed" /></div>}
              bottom={<div className={`flex items-center gap-1.5 transition-opacity duration-500 ${md.bot ? 'opacity-100' : 'opacity-0'}`}><Num value={f1.d} variant="computed" /><Times /><Num value={second.d} variant="computed" /></div>}
            />
          </div>
        )}
        {/* the product (then simplified) */}
        {mulDiv && md?.res && (
          <div className="flex items-center gap-4 animate-pop-in">
            <Eq />
            {ms < 0 && pn !== 0 && <SignMark s={-1} />}
            <FracView
              roomForChip={!!md.simp}
              chip={md.simp ? { text: `÷${md.simp.k}`, kind: 'divide' } : undefined}
              top={<Crossable crossed={!!md.simp?.crossed} value={md.simp?.n ?? 0}><Num value={pn} variant="result" /></Crossable>}
              bottom={<Crossable crossed={!!md.simp?.crossed} value={md.simp?.d ?? 0} below><Num value={pd} variant="result" /></Crossable>}
            />
          </div>
        )}
        {/* (it. 473) the simplified fraction, clean */}
        {mulDiv && md?.clean && (
          <div className="flex items-center gap-4 animate-pop-in">
            <Eq />
            {ms < 0 && pn !== 0 && <SignMark s={-1} />}
            <FracView top={<Num value={mn} variant="result" />} bottom={<Num value={mdn} variant="result" />} />
          </div>
        )}
        {/* a whole number, or a mixed number */}
        {mulDiv && md?.final && (
          <div className="flex items-center gap-4 animate-pop-in">
            <Eq />
            <div className="flex items-center gap-2">
              {ms < 0 && pn !== 0 && <SignMark s={-1} />}
              {mdn === 1 ? <Num value={mn} variant="result" /> : (
                <>
                  <Num value={whole2} variant="result" />
                  <FracView top={<Num value={rem2} variant="result" />} bottom={<Num value={mdn} variant="result" />} />
                </>
              )}
            </div>
          </div>
        )}

        {/* One fraction, one long line under the numerators and their signs */}
        {line2 && (
          <div className="flex items-center gap-4">
            <Eq />
            <FracView
              topRef={reg('top2')}
              top={(
                <>
                  {a1 < 0 && <SignMark s={-1} hidden={!line2.t1} />}
                  <Num value={a1} variant="computed" refFn={reg('t1')} hidden={!line2.t1} />
                  <SignMark s={a2 < 0 ? -1 : 1} hidden={!line2.t2} />
                  <Num value={a2} variant="computed" refFn={reg('t2')} hidden={!line2.t2} />
                </>
              )}
              bottom={<Num value={D} variant="computed" refFn={reg('den')} hidden={!line2.den} />}
            />
          </div>
        )}

        {/* The sum of the numerators over the common denominator (then simplified) */}
        {line3 && (
          <div className="flex items-center gap-4">
            <Eq />
            <FracView
              roomForChip={!!simp}
              chip={simp ? { text: `÷${simp.k}`, kind: 'divide' } : undefined}
              top={(
                <>
                  {sign < 0 && <SignMark s={-1} hidden={!line3.num} />}
                  <Crossable crossed={!!simp?.crossed} value={simp?.n ?? 0} refFn={reg('rnx')}><Num value={N} variant="result" refFn={reg('rn')} hidden={!line3.num} /></Crossable>
                </>
              )}
              bottom={<Crossable crossed={!!simp?.crossed} value={simp?.d ?? 0} below refFn={reg('rdx')}><Num value={D} variant="result" refFn={reg('rd')} hidden={!line3.den} /></Crossable>}
            />
          </div>
        )}

        {/* (it. 473) the simplified fraction, clean */}
        {clean && (
          <div className="flex items-center gap-4 animate-pop-in">
            <Eq />
            {sign < 0 && <SignMark s={-1} />}
            <FracView top={<Num value={rn} variant="result" refFn={reg('cn')} />} bottom={<Num value={rd} variant="result" refFn={reg('cd')} />} />
          </div>
        )}
        {/* A whole number, or a mixed number */}
        {extra === 'whole' && (
          <div className="flex items-center gap-4">
            <Eq />
            {sign < 0 && N !== 0 && <SignMark s={-1} />}
            <Num value={N === 0 ? 0 : rn} variant="result" />
          </div>
        )}
        {/* The mixed number explained: (8 + 7)/8 = 8/8 + 7/8 = 1 + 7/8 (wholes ringed in green) */}
        {mix && mixedSteps({ mix, whole, rem, rd, sign, reg })}
        {extra === 'mixed' && (
          <div className="flex items-center gap-4">
            <Eq />
            <div className="flex items-center gap-2">
              {sign < 0 && <SignMark s={-1} hidden={!mix?.fw} />}
              <Num value={whole} variant="result" refFn={reg('fw')} hidden={!mix?.fw} />
              <FracView top={<Num value={rem} variant="result" />} bottom={<Num value={rd} variant="result" />} />
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Division by zero: the warning stays until the red denominator is changed. Red plate (#e73131), light text
          (#f2f2f2), and a warning triangle in its top-left corner: the triangle in the text's colour, the "!" in the
          plate's colour, with a soft shadow */}
      {alertOpen && (
        <div ref={alertRef} role="alert" className="relative mt-2 max-w-md rounded-xl border border-[#ff7a7a]/50 bg-[#e73131] py-2.5 pl-12 pr-9 text-center text-[#f2f2f2] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(231,49,49,0.45)] animate-pop-in">
          <WarningIcon />
          {/* (it. 524, Julian) the red ✕ of every window, 6px in from the corner */}
          <CloseX label="Close the warning" radius="0.75rem" onClick={() => setClosedFor(zeroKey)} />
          <div className="text-sm font-black">We can&apos;t divide by zero!</div>
          <div className="text-[13px] font-semibold">The denominator (the bottom number) can&apos;t be 0. Choose a different number, from 1 to 9, for {zeroWhere}.</div>
        </div>
      )}

      {/* The LCM by prime factorization: "Prime factors of 8:  2 × 2 × 2 = 2³", one row per denominator, then
          "LCM:  2³ × 3² = 8 × 9 = 72". Same grid as the multiples (labels on the left, stacked on phones) */}
      {fact && primeFactorRows({ fact, fRows, lcmPicks, picked, pastLcm, reg, D })}

      {/* Looking for the common denominator: a grid of two columns. The labels ("Multiples of 6:") start on the left,
          one under the other, colons aligned, never wrapping; the numbers are aligned to the right, so the common
          multiple (green) is in the same column on every row. On narrow screens (under 640px) each label goes on its own
          line, above its numbers, and the cells get smaller, so 9 multiples still fit on a phone */}
      {multiples && multiplesRows({ multiples, d1: f1.d, d2: f2.d, pastLcm })}

    </div>
      {hop && <CarryHop key={hop.key} fixed duration={FR_HOP_MS} endScale={FR_HOP_END} fadeOutMs={FR_LAND_MS} wide x0={hop.x0} y0={hop.y0} x1={hop.x1} y1={hop.y1} value={hop.value} />}
    </div>
  );
}
