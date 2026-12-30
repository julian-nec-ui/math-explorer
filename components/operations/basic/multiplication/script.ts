import type { Dispatch, RefObject, SetStateAction } from 'react';
import { timesApi } from '../../../explorer/TimesTable';
import { seek, waiter } from '../../../math/timing';
import { explainStrip, explainVoiceOn, stripMs } from '../../../math/explain';
import { whenSaying } from '../../../explorer/voice';
import { nav, columnIntro, explainAdd, explainGate, explainSay, explainWhenShown, explainSpoken, pausableTimeout, HOP_MS, doneMessage, formatNumber, CARRY_CHIP } from '../../../math/shared';
import type { NumberData } from '../../../math/shared';
import { type Cell, type Chip } from './model';

// What the explanation works with: the board's props, state setters, refs and measurements
export interface MultiplicationScript {
  run: boolean;
  layout: RefObject<{ x: (col: number) => number; yP: (i: number) => number; ySum: number; cell: number; chipX: (col: number, side: "left" | "right") => number; chipY: { top: (row: number) => number; above: (row: number) => number; }; yLine2: number; }>;
  setChips: Dispatch<SetStateAction<Chip[]>>;
  setPop: Dispatch<SetStateAction<{ x: number; y: number; text: string; lead: number; splitting: boolean; extra?: string; key?: string; } | null>>;
  setHop: Dispatch<SetStateAction<{ x0: number; y0: number; x1: number; y1: number; value: number; key: string; duration?: number; } | null>>;
  num1: NumberData;
  num2: NumberData;
  m: number;
  n: number;
  setPartials: Dispatch<SetStateAction<Record<number, Cell>[]>>;
  onStatus: (text: string) => void;
  multi: boolean;
  setHl2: Dispatch<SetStateAction<number>>;
  setSweep2: Dispatch<SetStateAction<Set<number>>>;
  setDone1: Dispatch<SetStateAction<Set<number>>>;
  setHl1: Dispatch<SetStateAction<number>>;
  setSweep1: Dispatch<SetStateAction<Set<number>>>;
  setMulExpr: Dispatch<SetStateAction<{ row: number; col: number; text: string; result: string; key: string; slot?: boolean; tail?: boolean; } | null>>;
  slotRef: RefObject<HTMLSpanElement | null>;
  setDone2: Dispatch<SetStateAction<Set<number>>>;
  setSumCol: Dispatch<SetStateAction<number>>;
  setColAdd: Dispatch<SetStateAction<{ col: number; top: number; bottom: number; plus: number[]; label: string | null; } | null>>;
  setZeroFlash: Dispatch<SetStateAction<{ col: number; rows: number[]; key: string; } | null>>;
  setSum: Dispatch<SetStateAction<Record<number, Cell>>>;
  setFading: Dispatch<SetStateAction<Set<number>>>;
  setResultDec: Dispatch<SetStateAction<number>>;
  setResultSign: Dispatch<SetStateAction<1 | -1 | null>>;
  onDone: () => void;
  setAddRows: Dispatch<SetStateAction<boolean>>;
}

// The explanation, started when `run` turns true
export function runMultiplication({ run, layout, setChips, setPop, setHop, num1, num2, m, n, setPartials, onStatus, multi, setHl2, setSweep2, setDone1, setHl1, setSweep1, setMulExpr, slotRef, setDone2, setSumCol, setColAdd, setZeroFlash, setSum, setFading, setResultDec, setResultSign, onDone, setAddRows }: MultiplicationScript) {
  if (!run) return;
  let alive = true;
  // (it. 479, Julian) the multiplication table under the band shows each product too; it starts clean
  timesApi.current?.reset(false);
  // (it. 507: and a phone's closed — Prev / Next / Resume start the explanation again: nothing left open from before)
  timesApi.current?.open(false);
  delete document.documentElement.dataset.ttDodge;
  // (it. 502) how many products were looked up in the table: the first two say it in full
  let looks = 0;
  const tab0 = () => timesApi.current;
  // (it. 507) a phone: the balloon keeps clear of the times table while it is open (ExplainBalloon reads the flag)
  const dodgeBalloon = (on: boolean) => {
    const h = document.documentElement;
    if (on) h.dataset.ttDodge = ''; else delete h.dataset.ttDodge;
    window.dispatchEvent(new Event('mx-balloon-measure'));
  };
  // (it. 507) Prev / Next / Resume start the explanation again without a new board: this run then stops at its next
  // wait — before, a wait already under way let it open the phone's table over the new run's
  const myGen = nav.gen;
  const live = () => { if (nav.gen !== myGen) alive = false; return alive; };
  const wait = waiter(live);
  // (a pause that leaves the step delay and the reading time to the next `wait`)
  const rawWait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(live()), ms));
  // A step: its line in the steps window, and (Julian, it. 234) the same in a few easy words for a child of 6–7 in the
  // balloon under the board, pointing at the lit digits
  // (with the voice on, a step waits for the voice to finish first: explainGate)
  // (it. 265) `onShow`: what the board shows for the step, done when its balloon appears (picture, words, voice together)
  const say = async (text: string, kid?: string, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(kid ?? text, 'auto', text.startsWith('Done'), onShow); await explainWhenShown(); };
  const lay = () => layout.current;
  let seq = 0;

  const dropFaded = () => window.setTimeout(() => { if (alive) setChips(prev => prev.filter(c => !c.fading)); }, 900);
  // New carry in the top-left corner; the used one (top-right) fades out
  const addChip = (area: 'top' | 'sum', col: number, value: number, row = 0) => {
    const L = lay();
    const id = `c${seq++}`;
    setChips(prev => [
      ...prev.map(c => (c.area === area && c.side === 'right' ? { ...c, fading: true } : c)),
      { id, area, col, side: 'left', x: L.chipX(col, 'left'), y: area === 'sum' ? L.chipY.above(row) : L.chipY.top(row), value, kind: 'carry', fading: false },
    ]);
    dropFaded();
  };
  // The carry from the previous column slides into the top-right corner of the current column
  // (`row`: when adding, the chip also moves up or down to the top row of the new column)
  const moveIncoming = (area: 'top' | 'sum', col: number, row?: number) => {
    const L = lay();
    setChips(prev => prev.map(c => {
      if (c.fading || c.area !== area) return c;
      if (c.side === 'right') return { ...c, fading: true };
      return { ...c, col, side: 'right', x: L.chipX(col, 'right'), ...(row !== undefined ? { y: area === 'sum' ? L.chipY.above(row) : L.chipY.top(row) } : {}) };
    }));
    dropFaded();
  };
  const fadeArea = (area: 'top' | 'sum') => {
    setChips(prev => prev.map(c => (c.area === area ? { ...c, fading: true } : c)));
    dropFaded();
  };
  // The whole number (e.g. 56) where the digit goes, then: the units are written (`write`) and the tens jump to
  // the carry corner, where they become the usual chip
  // `shown`: the number is already on the board (multiplication with a carry), go straight to the split
  // (Julian, it. 268) a two-digit result stays on its cell while its words are said ("Write 6. Keep 3…"); it splits
  // only once they are over (without the voice: time to read them)
  // (it. 1190) `hurry`: the rows said in few words
  let hurry = false;
  const settle = async (): Promise<boolean> => {
    const heard = await explainSpoken();
    if (!alive) return false;
    return wait(hurry ? (heard ? 100 : 800) : heard ? 300 : 1300);
  };
  const showAndHop = async (cx: number, cy: number, total: number, carry: number, chipX: number, chipY: number, write: () => void, shown = false) => {
    const text = String(total);
    const lead = text.length - 1;
    if (!shown) {
      setPop({ x: cx, y: cy, text, lead, splitting: false });
      if (!(await wait(900))) return false;
    }
    setPop(prev => (prev ? { ...prev, splitting: true } : prev));
    write();
    setHop({ x0: cx - 0.3 * lay().cell, y0: cy, x1: chipX + CARRY_CHIP / 2, y1: chipY + CARRY_CHIP / 2, value: carry, key: `h${seq++}` });
    if (!(await wait(HOP_MS))) return false;
    setPop(null);
    setHop(null);
    return true;
  };

  (async () => {

    // React's strict mode (dev) mounts, cleans up and mounts again: let the throwaway run end here,

    // before it announces its first step (otherwise that step shows twice)

    await Promise.resolve();

    if (!alive) return;
    const A = num1.digits;
    const B = num2.digits;
    const a = (col: number) => A[m - 1 - col];
    const b = (col: number) => B[n - 1 - col];
    // (the kid's words, Julian: the problem with its numbers; a row's digit by its place — "it means 40")
    // (Julian, it. 256) with the thousands separators, as on the board: 7,362 — read as a number, not digit by digit
    const numText = (x: NumberData) => formatNumber(x.digits.join(''), x.decimalCount);
    const tA = numText(num1), tB = numText(num2);
    const parts: Record<number, Cell>[] = [];
    const pushParts = () => setPartials(parts.map(r => ({ ...r })));

    // (Julian, it. 259 / 489) first what multiplying means, in a child's words — no example of its own: our numbers. Beside
    // the balloon, the repeated addition with them: tA + tA + … (each with its count under it, yellow) = the result (blue)
    await say(`Multiplication: ${tA} × ${tB}.`, 'Multiplying means adding the same number a certain number of times.');
    if (!(await wait(1200))) return;
    const count = Number(num2.digits.join('')) / 10 ** num2.decimalCount;
    const whole = Number.isInteger(count) && count >= 1;
    if (whole) {
      const prod = (BigInt(num1.digits.join('') || '0') * BigInt(num2.digits.join('') || '0')).toString();
      const strip = { term: tA, count, result: formatNumber(prod, num1.decimalCount + num2.decimalCount) };
      // (it. 507, Julian: words first, then what they show) the repeated addition once its words are said
      // (it. 915, Julian: clearer for a child) groups first, then the adding
      await say(`${tA} × ${tB}: ${tB} group${count > 1 ? 's' : ''} of ${tA}, that is ${tA} added ${tB} time${count > 1 ? 's' : ''}.`, `Let's take our example: ${tA} × ${tB} means ${tA} added ${tB} time${count > 1 ? 's' : ''}.`);
      if (!(await settle())) return;
      explainStrip(strip);
      if (!(await rawWait(stripMs(strip)))) return;
      if (!(await wait(1400))) return;
    }
    // (it. 489, Julian) the top number lit with its words, then the bottom one with its own
    const allTop = new Set(Array.from({ length: m }, (_, j) => j)), allBottom = new Set(Array.from({ length: n }, (_, j) => j));
    // (it. 507) each lit once its words are said
    await say('N1 is on top, N2 below.', 'We have a top number');
    if (!(await settle())) return;
    setSweep1(allTop);
    if (!(await wait(700))) return;
    explainAdd(multi ? 'and a bottom number.' : 'and a bottom digit.');
    if (!(await settle())) return;
    setSweep2(allBottom);
    if (!(await wait(1200))) return;
    setSweep1(new Set()); setSweep2(new Set());
    if (!(await wait(500))) return;
    // (it. 489, Julian) the rule, shown at once: a bottom digit lit, then the top digits one by one, right to left
    const sweepTop = async (i: number): Promise<boolean> => {
      setHl2(i);
      if (!(await rawWait(500))) return false;
      const lit = new Set<number>();
      for (let j = 0; j < m; j++) { lit.add(j); setSweep1(new Set(lit)); if (!(await rawWait(450))) return false; }
      if (!(await rawWait(800))) return false;
      setSweep1(new Set()); setHl2(-1);
      return rawWait(400);
    };
    // (it. 507, Julian: the lights started 0.7 s into the words — now only once they are said)
    await say(multi ? 'We multiply each digit of N2 by all the digits of N1, one after the other, then add the rows.' : 'We multiply the digit of N2 by all the digits of N1, one after the other.',
      multi ? 'We multiply each digit on the bottom by all the digits above it, one after the other.' : 'We multiply the digit on the bottom by all the digits above it, one after the other.');
    if (!(await settle()) || !(await sweepTop(0))) return;
    if (multi) {
      await say('The same with every digit of N2.', 'We do the same with every digit on the bottom. Then we add the rows.');
      if (!(await settle())) return;
      // (it. 1190: in one go each)
      for (let i = 1; i < n; i++) { setHl2(i); setSweep1(allTop); if (!(await rawWait(750))) return; setSweep1(new Set()); setHl2(-1); if (!(await rawWait(250))) return; }
    }
    if (!(await wait(1200))) return;

    for (let i = 0; i < n; i++) {
      // (Julian, it. 259) the next row only once the voice has finished with the last one
      if (i > 0) { await explainGate(); if (!alive) return; }
      const d = b(i);
      // (it. 1190, Julian: 4 × 4 digits took far too long) the first row says everything; from the second one on the same steps in few words: « 7 × 5 = 35. + 3 = 38.
      // Write 8. Keep 3. », the table's lines slide from one product to the next
      const brief = i > 0;
      hurry = brief;
      const row: Record<number, Cell> = {};
      // (Julian, it. 258) the placeholder zeros come only after the words saying why, one by one (below)
      parts.push(row);
      pushParts();
      setDone1(new Set());
      // (it. 502, Julian) short pieces, each with what it shows: the bottom digit lights with its first words; its
      // placeholder 0s come with "we write a 0"; the top digits light one by one with "every top digit"
      const sweepRow = async (): Promise<boolean> => {
        const lit = new Set<number>();
        for (let j = 0; j < m; j++) { lit.add(j); setSweep1(new Set(lit)); if (!(await rawWait(450))) return false; }
        if (!(await rawWait(800))) return false;
        setSweep1(new Set());
        return rawWait(300);
      };
      await say(i === 0 ? `Multiply N1 by ${d}.` : `Multiply N1 by ${d}. This row starts ${i} place${i > 1 ? 's' : ''} to the left, so the empty place${i > 1 ? 's get' : ' gets'} a 0.`,
        i === 0 ? `Start with the ${d}.` : `Now the ${d}. It means ${d}${'0'.repeat(i)}.`, () => setHl2(i));
      if (!(await settle())) return;
      if (i > 0) {
        explainAdd(i === 1 ? 'So we write a 0 first.' : `So we write ${i} zeros first.`);
        for (let g = 0; g < i; g++) {
          row[g] = { value: 0, id: `p${i}-${g}`, ghost: true };
          pushParts();
          if (!(await rawWait(550))) return;
        }
        if (!(await settle())) return;
      }
      if (!brief) {
        explainAdd('We multiply it by every top digit.');
        if (!(await settle()) || !(await sweepRow())) return;
      }

      let carry = 0;
      for (let j = 0; j < m; j++) {
        // A 0 in either digit (Julian): the same steps, at half the time (the carry's jump too)
        const zero = a(j) === 0 || d === 0;
        const quick = (ms: number) => wait(zero || brief ? ms / 2 : ms);
        // (Julian, it. 259) the next digit only once the voice has finished with the last one
        if (j > 0) { await explainGate(); if (!alive) return; }
        const pr = a(j) * d;
        const p = pr + carry;
        const digit = p % 10;
        const next = Math.floor(p / 10);
        const L0 = lay();
        const cx = L0.x(i + j) + L0.cell / 2, cy = L0.yP(i) + L0.cell / 2;
        // (it. 502, Julian) every product, on every screen: "Now 7 × 5." (lit) → "Let's look in the multiplication
        // table." (the table finds it; on a phone it pops up each time) → "7 × 5 = 35." (35 on its cell) → with a carry:
        // "Plus the 3 we kept." (35 moves left, "35 +", the carry chip comes into the line) → "35 + 3 = 38." → write
        // the units, the tens jump up as the new carry. A 0: no table — anything times 0 is 0
        // (it. 507, Julian) the bottom digit first, as it is worked: 8 × 9 (28 under 29), not 9 × 8
        // (and the table cleared, gently, before each product — also when a paused step starts again: it is shown
        // anew with its words, never already found)
        if (!brief || zero) tab0()?.reset(true);
        tab0()?.open(false);
        const words = `${d} × ${a(j)}`;
        await say(`${d} × ${a(j)}${carry ? ` + ${carry}` : ''} = ${p}: write ${digit}${next ? `, carry ${next}` : ''}`,
          brief ? words : `Now ${d} × ${a(j)}.`, () => { setHl1(j); moveIncoming('top', i + j); });
        if (!brief && !(await settle())) return;
        // (it. 506, Julian: words first, then what they show — never the other way round) the table: its words said
        // first; only then it comes in (a phone's pops up from behind) and finds the product; it stays while the product
        // is said and written, and goes (a phone's) only then — the explanation closes it, not a timer
        const tab = timesApi.current;
        const useTab = !!tab && !zero;
        if (useTab && brief) {
          if (seek.active) tab.jump(a(j), d);
          else {
            await whenSaying(words, 2, explainVoiceOn() ? 6000 : 700);
            if (tab.popup) { dodgeBalloon(true); if (!(await rawWait(400))) return; }
            if (!(await rawWait(0))) return;
            const ms = tab.look(a(j), d);
            if (!(await rawWait(Math.max(600, ms - 1700)))) return;
          }
        } else if (useTab) {
          explainAdd(looks < 2 ? "Let's look in the multiplication table." : "Let's look in the table.");
          looks++;
          if (!(await settle())) return;
          if (seek.active) tab.jump(a(j), d);
          else if (tab.popup) {
            // (it. 507, Julian) a phone: the balloon first slides left, out of the table's way; then the table comes in
            // (gently, from below, see TimesTable .tt-pop)
            dodgeBalloon(true);
            if (!(await rawWait(700))) return;
            tab.open(true);
            if (!(await rawWait(500))) return;
          }
        }
        if (brief) {
          if (!(await settle())) return;
          explainAdd(`= ${pr}.`);
        } else if (useTab && !seek.active) {
          // (it. 507, Julian) the table works with the words: "8 × 9" — the 8 pressed, its row's line runs out; then
          // the 9, its column's line comes down to it, 72 where they meet — then "= 72."
          // (it. 508, Julian: with the voice, the 7 was pressed before "7" was said) each key on its own word
          explainAdd(words);
          await whenSaying(words, 0, explainVoiceOn() ? 6000 : 0);
          // (a pausable moment: paused meanwhile, nothing is pressed until it runs again)
          if (!(await rawWait(0))) return;
          tab.pick('r', d);
          await whenSaying(words, 2, explainVoiceOn() ? 6000 : 1200);
          if (!(await rawWait(0))) return;
          tab.pick('c', a(j));
          // (pick() on a phone may set no timer, but the table stays open either way: the explanation closes it)
          if (!(await rawWait(1900))) return;
          if (!(await settle())) return;
          explainAdd(`= ${pr}.`);
        } else explainAdd(`${d} × ${a(j)} = ${pr}.` + (zero ? ' Anything times 0 is 0.' : ''));
        if (!(await settle())) return;
        // said: now it is written on its cell, the table still showing it
        const prText = String(pr);
        setPop({ x: cx, y: cy, text: prText, lead: carry ? 0 : prText.length - 1, splitting: false, key: `pt${seq++}` });
        if (!(await quick(900))) return;
        if (useTab && tab.popup && !seek.active) { tab.open(false); if (!(await rawWait(500))) return; dodgeBalloon(false); }
        // (Julian: words, picture and voice together) what is done next is said when it is shown
        const writeWords = () => explainAdd(next ? `Write ${digit}. Keep ${next}${brief ? '' : ' for the next digit'}.` : `Write ${digit}.`);
        const writeDigit = () => { row[i + j] = { value: digit, id: `p${i}-${i + j}` }; pushParts(); };
        if (carry) {
          // said first; then the product moves to the left of its cell — "35 +" — and the green carry chip itself moves
          // from its corner into the line; "35 + 3 = 38." said, then the total in the cell; the chip goes (used up)
          explainAdd(brief ? `+ ${carry} = ${p}.` : `Plus the ${carry} we kept.`);
          if (!brief && !(await settle())) return;
          setPop(null);
          const mk = `mx${seq++}`;
          setMulExpr({ row: i, col: i + j, text: `${pr} +`, result: '', key: mk, slot: true });
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const L = lay();
          const slot = slotRef.current, label = slot?.parentElement;
          if (slot && label) {
            // The slot's centre in board px, from layout sizes (not from the screen: the line is still popping in, scaled).
            // The line ends 6px before the result's cell (it is drawn right-aligned there) and is centred on the row
            const k = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
            const sx = L.x(i + j) - 6 - label.offsetWidth / k + (slot.offsetLeft + slot.offsetWidth / 2) / k;
            const sy = L.yP(i) + L.cell / 2;
            setChips(prev => prev.map(c => (c.area === 'top' && c.side === 'right' && !c.fading
              ? { ...c, area: 'free', side: 'left', x: sx - CARRY_CHIP / 2, y: sy - CARRY_CHIP / 2 } : c)));
          }
          if (!(await quick(1000))) return;
          if (!brief) explainAdd(`${pr} + ${carry} = ${p}.`);
          if (!(await settle())) return;
          setMulExpr({ row: i, col: i + j, text: `${pr} +`, result: String(p), key: mk, slot: true, tail: true });
          if (!(await quick(1300))) return;
          setChips(prev => prev.map(c => (c.area === 'free' && !c.fading ? { ...c, fading: true } : c)));
          dropFaded();
          setMulExpr(null);
          const total = String(p);
          setPop({ x: cx, y: cy, text: total, lead: next ? total.length - 1 : 0, splitting: false, key: `pt${seq++}` });
        }
        if (next) {
          // the number on its cell stays while "Write 8. Keep 3…" is said, then splits
          writeWords();
          if (!(await settle())) return;
          if (!(await showAndHop(cx, cy, p, next, L0.chipX(i + j, 'left'), L0.chipY.top(i), writeDigit, true))) return;
          setDone1(prev => new Set(prev).add(j));
          carry = next;
          addChip('top', i + j, carry, i);
          if (!(await quick(600))) return;
        } else {
          // "Write 5." said, then written
          writeWords();
          if (!(await settle())) return;
          setPop(prev => (prev ? { ...prev, splitting: true } : prev));
          writeDigit();
          if (!(await quick(500))) return;
          setPop(null);
          setDone1(prev => new Set(prev).add(j));
          carry = 0;
          if (!(await quick(400))) return;
        }
      }
      await explainGate();
      if (!alive) return;
      setHl1(-1);

      // The row's last carry: slides left, then drops down and becomes the first digit of the partial product
      if (carry) {
        const L = lay();
        const target = i + m;
        await say(`The last carry, ${carry}, is written in front.`, `${brief ? '' : 'No more digits on top. '}The ${carry} we kept goes in front.`);
        // (it. 506) said first, then it moves
        if (!(await settle())) return;
        setChips(prev => prev.map(c => {
          if (c.area === 'top' && c.side === 'right') return { ...c, fading: true };
          if (c.area === 'top' && c.side === 'left' && !c.fading) return { ...c, area: 'free', x: L.x(target) + (L.cell - CARRY_CHIP) / 2 };
          return c;
        }));
        dropFaded();
        if (!(await wait(650))) return;
        setChips(prev => prev.map(c => (c.area === 'free' ? { ...c, y: L.yP(i) + (L.cell - CARRY_CHIP) / 2 } : c)));
        if (!(await wait(650))) return;
        setChips(prev => prev.filter(c => c.area !== 'free'));
        row[target] = { value: carry, id: `p${i}-${target}` };
        pushParts();
        if (!(await wait(700))) return;
      }
      fadeArea('top');
      setDone2(prev => new Set(prev).add(i));
      setHl2(-1);
      if (!(await wait(700))) return;
    }

    // Adding the partial products (only when N2 has more than one digit)
    let final: Record<number, Cell>;
    if (!multi) {
      final = parts[0];
    } else {
      hurry = false;
      await say('Now we add the partial products, column by column.', `${n === 2 ? 'Both rows are' : 'All the rows are'} ready. Now we add them, column by column.`);
      // (it. 506, Julian) said first: then the + between the rows and the line under them come in
      if (!(await settle())) return;
      // (it. 509) the table's last product goes: adding has nothing to look up
      tab0()?.reset(true);
      tab0()?.open(false);
      setAddRows(true);
      if (!(await wait(1000))) return;
      const maxCol = Math.max(...parts.flatMap(r => Object.keys(r).map(Number)));
      const s: Record<number, Cell> = {};
      let carry = 0;
      // While adding, a carry sits at the height of the topmost row that has a digit in its column (Julian),
      // in that digit's corner, like while multiplying; past the last digits it stays on the bottom row
      const topRow = (col: number) => { const i = parts.findIndex(r => r[col]); return i < 0 ? n - 1 : i; };
      // (it. 604) how many columns the sum has (its last carry included): the last one is called "the last column", as in
      // addition ("Now we move to the third column" was said for the last of three)
      let nCols = 0;
      for (let c = 0, cc = 0; c <= maxCol || cc > 0; c++) { cc = Math.floor((parts.reduce((t, r) => t + (r[c]?.value ?? 0), 0) + cc) / 10); nCols = c + 1; }
      for (let col = 0; col <= maxCol || carry > 0; col++) {
        // (it. 1190) from the third column on, in few words
        const brief = col > 1;
        hurry = brief;
        // (Julian, it. 259) the next column only once the voice has finished with this one
        if (col > 0) { await explainGate(); if (!alive) return; }
        // (it. 505, Julian — the macheta) words first, then what they show, in short pieces: "Now we move to the third
        // column." (the column lit, the red frame on its first digit) → "6 + 3" (the frame goes down, a + between the
        // digits) → "+ 4" … → on the sum row, left of the sum's cell: "6 + 3 + 4 =", then 13 in the cell → with a carry:
        // "Plus the 1 we kept." (13 moves left, "13 +", the chip comes into the line) → "13 + 1 = 14." → "Write 4. Keep 1…"
        let entered = false;
        const enterCol = () => { if (entered) return; entered = true; setSumCol(col); moveIncoming('sum', col, topRow(col)); };
        const terms = parts.filter(r => r[col]).map(r => r[col].value);
        const total = terms.reduce((acc, v) => acc + v, 0) + carry;
        const digit = total % 10;
        const next = Math.floor(total / 10);
        const expr = [...terms.map(String), ...(carry ? [String(carry)] : [])].join(' + ');
        // the column's own digits (not the placeholder zeros), from the top; two or more 0s in a row are taken in one go
        // (Julian: the frame goes down to where the 0s end, and it is "+ 0" once)
        const real = parts.map((r, i) => (r[col] && !r[col].ghost ? i : -1)).filter(i => i >= 0);
        const v = (i: number) => parts[i][col].value;
        const L0 = lay();
        const cx = L0.x(col) + L0.cell / 2, cy = L0.ySum + L0.cell / 2;
        await say(`${columnIntro(col, nCols)}: ${expr || '0'} = ${total}: write ${digit}${next ? `, carry ${next}` : ''}`, brief ? (col === nCols - 1 ? 'The last column.' : 'The next column.') : `${columnIntro(col, nCols)}.`, () => {
          enterCol();
          if (real.length) setColAdd({ col, top: real[0], bottom: real[0], plus: [], label: null });
        });
        if (!(await settle())) return;
        let acc = real.length ? v(real[0]) : 0;
        const said: string[] = real.length ? [String(acc)] : [];
        if (real.length >= 2) {
          const frame = { col, top: real[0], bottom: real[0], plus: [] as number[], label: null as string | null };
          for (let p = 1; p < real.length;) {
            let q = p;
            if (v(real[p]) === 0) while (q + 1 < real.length && v(real[q + 1]) === 0) q++;
            const group = real.slice(p, q + 1);
            const add = group.reduce((t, r) => t + v(r), 0);
            frame.bottom = real[q];
            frame.plus.push(...group);
            if (group.length > 1) setZeroFlash({ col, rows: group, key: `zf${seq++}` });
            // (it. 509, Julian: the frame went down while "8" was still being said) the frame goes down on the "+"
            const part = said.length === 1 ? `${said[0]} + ${add}` : `+ ${add}`;
            explainAdd(part);
            await whenSaying(part, said.length === 1 ? 1 : 0, explainVoiceOn() ? 6000 : 0);
            if (!(await rawWait(0))) return;
            said.push(String(add));
            setColAdd({ ...frame, plus: [...frame.plus] });
            if (!(await wait(group.length > 1 ? 1300 : 700)) || !(await settle())) return;
            setZeroFlash(null);
            acc += add;
            p = q + 1;
          }
          // on the sum row, left of its cell: the whole column's sum, then its result in the cell
          // (it. 506) the sum written out with "=" as it is said; its result only once said
          explainAdd(`= ${acc}.`);
          const mk = `sx${seq++}`;
          setMulExpr({ row: -1, col, text: `${said.join(' + ')} =`, result: '', key: mk });
          if (!(await settle())) return;
          setMulExpr({ row: -1, col, text: `${said.join(' + ')} =`, result: String(acc), key: mk });
          if (!(await wait(900))) return;
        } else if (real.length === 1 && carry) {
          // one digit and the carry: the digit comes down to the sum row first
          explainAdd(`${acc} comes down.`);
          if (!(await settle())) return;
          setMulExpr({ row: -1, col, text: '', result: String(acc), key: `sx${seq++}` });
          if (!(await wait(900))) return;
        }
        if (carry) {
          // the sum moves left of the cell — "13 +" — and the green carry chip itself comes into the line; then "= 14"
          const inOne = brief && (acc > 0 || real.length > 0);
          explainAdd(inOne ? `+ ${carry} = ${total}.` : acc || real.length ? `Plus the ${carry} we kept.` : `The ${carry} we kept comes down.`);
          if (!inOne && !(await settle())) return;
          const mk = `sx${seq++}`;
          if (acc || real.length) {
            setMulExpr({ row: -1, col, text: `${acc} +`, result: '', key: mk, slot: true });
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const L = lay();
            const slot = slotRef.current, label = slot?.parentElement;
            if (slot && label) {
              const k = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
              const sx = L.x(col) - 6 - label.offsetWidth / k + (slot.offsetLeft + slot.offsetWidth / 2) / k;
              setChips(prev => prev.map(c => (c.area === 'sum' && c.side === 'right' && !c.fading
                ? { ...c, area: 'free', side: 'left', x: sx - CARRY_CHIP / 2, y: cy - CARRY_CHIP / 2 } : c)));
            }
            if (!(await wait(1000))) return;
            if (!inOne) explainAdd(`${acc} + ${carry} = ${total}.`);
            if (!(await settle())) return;
            setMulExpr({ row: -1, col, text: `${acc} +`, result: String(total), key: mk, slot: true, tail: true });
            if (!(await wait(1300))) return;
          } else {
            // past the last digits: only the carry, it goes down to the sum's cell
            setChips(prev => prev.map(c => (c.area === 'sum' && c.side === 'right' && !c.fading
              ? { ...c, area: 'free', side: 'left', x: cx - CARRY_CHIP / 2, y: cy - CARRY_CHIP / 2 } : c)));
            if (!(await wait(900))) return;
          }
          setChips(prev => prev.map(c => (c.area === 'free' && !c.fading ? { ...c, fading: true } : c)));
          dropFaded();
        } else if (real.length <= 1) {
          // one digit, nothing to add to it: it comes straight down (shown once said)
          explainAdd(terms.length > 1 ? `${expr} = ${total}.` : `${total} comes down.`);
          if (!(await settle())) return;
        }
        setMulExpr(null);
        setPop({ x: cx, y: cy, text: String(total), lead: next ? String(total).length - 1 : 0, splitting: false, key: `pt${seq++}` });
        const writeDigit = () => { s[col] = { value: digit, id: `s${col}` }; setSum({ ...s }); };
        explainAdd(next ? `Write ${digit}. Keep ${next}${brief ? '' : ' for the next column'}.` : `Write ${digit}.`);
        if (next) {
          if (!(await settle())) return;
          if (!(await showAndHop(cx, cy, total, next, L0.chipX(col, 'left'), L0.chipY.above(topRow(col)), writeDigit, true))) return;
          setColAdd(null);
          carry = next;
          addChip('sum', col, carry, topRow(col));
          if (!(await wait(600))) return;
        } else {
          // "Write 4." said, then written
          if (!(await settle())) return;
          setPop(prev => (prev ? { ...prev, splitting: true } : prev));
          writeDigit();
          if (!(await wait(500))) return;
          setPop(null);
          setColAdd(null);
          carry = 0;
          if (!(await wait(600))) return;
        }
      }
      setSumCol(-1);
      fadeArea('sum');
      final = s;
    }

    const writeFinal = () => (multi ? setSum({ ...final }) : pushParts());

    // (it. 506, Julian: words first, then what they show) each change to the result comes after its words
    const dec = num1.decimalCount + num2.decimalCount;
    const topCol = Math.max(...Object.keys(final).map(Number));
    // Leading zeros disappear (the integer part keeps at least one digit)
    const fadeCols = new Set<number>();
    for (let c = topCol; c > dec; c--) {
      if (final[c].value === 0) fadeCols.add(c); else break;
    }
    if (fadeCols.size > 0) {
      await say('Leading zeros are removed.', 'Zeros in front mean nothing. We take them away.');
      if (!(await settle())) return;
      setFading(fadeCols);
      if (!(await wait(1000))) return;
      fadeCols.forEach(c => { delete final[c]; });
      writeFinal();
      setFading(new Set());
    }
    const allZero = Object.values(final).every(c => c.value === 0);
    const productSign = (allZero ? 1 : num1.sign * num2.sign) as 1 | -1;
    // (Julian) the decimal places, and the sign rule, each its own step for a child
    if (dec) {
      await say(`The factors have ${dec} decimal place${dec > 1 ? 's' : ''} together, so the result has ${dec} too.`,
        `Count the digits after the point: ${num1.decimalCount} + ${num2.decimalCount} = ${dec}. The answer has ${dec} digit${dec > 1 ? 's' : ''} after the point.`);
      if (!(await settle())) return;
      // (the product shorter than its decimal places: 0s in front first — 0.2 × 0.3 = 0.06)
      if (topCol < dec) {
        for (let c = topCol + 1; c <= dec; c++) final[c] = { value: 0, id: `z${c}` };
        writeFinal();
        if (!(await wait(700))) return;
      }
      setResultDec(dec);
      if (!(await wait(1200))) return;
    } else setResultDec(0);
    const productDigits = Object.keys(final).map(Number).sort((p, q) => q - p).map(c => final[c].value).join('');
    if (!allZero && (num1.sign < 0 || num2.sign < 0)) {
      const same = num1.sign === num2.sign;
      await say(`Signs: ${num1.sign < 0 ? '−' : '+'} × ${num2.sign < 0 ? '−' : '+'} gives ${same ? '+' : '−'} (${same ? 'the same signs give a plus' : 'different signs give a minus'}).`,
        same ? 'Same signs make a plus. The answer is positive.' : 'Different signs make a minus. The answer gets a minus.');
      if (!(await settle())) return;
      setResultSign(productSign);
      if (!(await wait(1200))) return;
    } else setResultSign(productSign);
    const answer = formatNumber(productDigits, dec, productSign);
    await say(doneMessage(
      answer,
      dec ? ` (the factors have ${dec} decimal place${dec > 1 ? 's' : ''} together, so the result has ${dec} too)` : '',
    ), `${tA} × ${tB} = ${answer}. Well done!`);
    onDone();
  })();

  return () => { alive = false; setPop(null); setHop(null); delete document.documentElement.dataset.ttDodge; };
  // The board runs once, on mount; a reset remounts it (through `key`)
}
