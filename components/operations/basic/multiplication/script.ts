import type { Dispatch, RefObject, SetStateAction } from 'react';
import { timesApi } from '../../../explorer/TimesTable';
import { seek } from '../../../math/timing';
import { explainStrip, stripMs } from '../../../math/explain';
import { columnIntro, explainAdd, explainGate, explainSay, explainWhenShown, explainSpoken, pace, paced, pausableTimeout, HOP_MS, doneMessage, formatNumber, CARRY_CHIP } from '../../../math/shared';
import type { NumberData } from '../../../math/shared';
import { type Cell, type Chip } from './model';

// What the explanation works with: the board's props, state setters, refs and measurements
export interface MultiplicationScript {
  run: boolean;
  layout: RefObject<{ x: (col: number) => number; yP: (i: number) => number; ySum: number; cell: number; chipX: (col: number, side: "left" | "right") => number; chipY: { top: (row: number) => number; }; yLine2: number; }>;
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
}

// The explanation, started when `run` turns true
export function runMultiplication({ run, layout, setChips, setPop, setHop, num1, num2, m, n, setPartials, onStatus, multi, setHl2, setSweep2, setDone1, setHl1, setSweep1, setMulExpr, slotRef, setDone2, setSumCol, setColAdd, setZeroFlash, setSum, setFading, setResultDec, setResultSign, onDone }: MultiplicationScript) {
  if (!run) return;
  let alive = true;
  // (it. 479, Julian) the multiplication table under the band shows each product too; it starts clean
  timesApi.current?.reset(false);
  let looked = false;
  const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
  // (a pause that leaves the step delay and the reading time to the next `wait`)
  const rawWait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), ms));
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
      { id, area, col, side: 'left', x: L.chipX(col, 'left'), y: L.chipY.top(row), value, kind: 'carry', fading: false },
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
      return { ...c, col, side: 'right', x: L.chipX(col, 'right'), ...(row !== undefined ? { y: L.chipY.top(row) } : {}) };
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
  const settle = async (): Promise<boolean> => {
    const heard = await explainSpoken();
    if (!alive) return false;
    return wait(heard ? 300 : 1300);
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
    const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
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
      await say(`${tA} × ${tB} = ${tA} added ${tB} time${count > 1 ? 's' : ''}.`, `Let's take our example: ${tA} × ${tB} means ${tA} added ${tB} time${count > 1 ? 's' : ''}.`, () => explainStrip(strip));
      if (!(await rawWait(stripMs(strip)))) return;
      if (!(await settle())) return;
      if (!(await wait(1400))) return;
    }
    // (it. 489, Julian) the top number lit with its words, then the bottom one with its own
    const allTop = new Set(Array.from({ length: m }, (_, j) => j)), allBottom = new Set(Array.from({ length: n }, (_, j) => j));
    await say('N1 is on top, N2 below.', 'We have a top number', () => setSweep1(allTop));
    if (!(await settle())) return;
    explainAdd(multi ? 'and a bottom number.' : 'and a bottom digit.');
    setSweep2(allBottom);
    if (!(await settle())) return;
    if (!(await wait(900))) return;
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
    // (the lights start with the words, not after them)
    let sweep: Promise<boolean> = Promise.resolve(true);
    await say(multi ? 'We multiply each digit of N2 by all the digits of N1, one after the other, then add the rows.' : 'We multiply the digit of N2 by all the digits of N1, one after the other.',
      multi ? 'We multiply each digit on the bottom by all the digits above it, one after the other.' : 'We multiply the digit on the bottom by all the digits above it, one after the other.',
      () => { sweep = rawWait(700).then(ok => ok && sweepTop(0)); });
    if (!(await sweep) || !(await settle())) return;
    if (multi) {
      await say('The same with every digit of N2.', 'We do the same with every digit on the bottom. Then we add the rows.', () => {
        sweep = (async () => { if (!(await rawWait(700))) return false; for (let i = 1; i < n; i++) if (!(await sweepTop(i))) return false; return true; })();
      });
      if (!(await sweep) || !(await settle())) return;
    }
    if (!(await wait(1200))) return;

    for (let i = 0; i < n; i++) {
      // (Julian, it. 259) the next row only once the voice has finished with the last one
      if (i > 0) { await explainGate(); if (!alive) return; }
      const d = b(i);
      const row: Record<number, Cell> = {};
      // (Julian, it. 258) the placeholder zeros come only after the words saying why, one by one (below)
      parts.push(row);
      pushParts();
      setDone1(new Set());
      // (Julian, it. 264) nothing lit yet: the bottom digit lights only once its words have been said (below)
      await say(i === 0
        ? `Multiply N1 by ${d}.`
        : `Multiply N1 by ${d}. This row starts ${i} place${i > 1 ? 's' : ''} to the left, so the empty place${i > 1 ? 's get' : ' gets'} a 0.`,
        i === 0 ? `Start with the ${d}. We multiply it by every top digit.`
          : `Now the ${d}. It is in the ${PLACES[i] ?? `${i + 1}th`} place, so it means ${d}${'0'.repeat(i)}. That is why we write ${i === 1 ? 'a 0' : `${i} zeros`} first.`);
      // (Julian) which digits it is multiplied by: N1's digits light up one after the other, right to left ("bang, bang,
      // bang"), stay lit together for a moment, then go out; then the first one
      // (Julian, it. 245) once the words have been said, 200 ms later; 300 ms between the digits, then a moment with
      // them all lit. The time the voice took counts as reading time (without the voice: at once, the reading time is
      // taken by the moment they stay lit)
      const t0 = performance.now();
      if (!(await rawWait(600))) return;
      const heard = await explainSpoken();
      if (!alive) return;
      // (heard: only the step delay is left; not heard — no voice —: what is left of the reading time)
      pace.owed = heard ? Math.min(pace.owed, pace.stepMs) : Math.max(0, pace.owed - (performance.now() - t0));
      if (!(await rawWait(200))) return;
      // (Julian, it. 264) the words said: now the bottom digit lights, then (its zeros, then) the top digits one by one
      setHl2(i);
      if (!(await rawWait(500))) return;
      for (let g = 0; g < i; g++) {
        row[g] = { value: 0, id: `p${i}-${g}`, ghost: true };
        pushParts();
        if (!(await rawWait(550))) return;
      }
      if (i > 0 && !(await rawWait(400))) return;
      const lit = new Set<number>();
      for (let j = 0; j < m; j++) {
        lit.add(j);
        setSweep1(new Set(lit));
        // (it. 258: 450 ms between the digits, was 300)
        if (!(await rawWait(450))) return;
      }
      if (!(await wait(800))) return;
      setSweep1(new Set());
      if (!(await wait(400))) return;
      await say(`We start with the first top digit, ${a(0)}.`, `Let's start with the first top digit: ${a(0)}.`, () => setHl1(0));
      if (!(await wait(700))) return;

      let carry = 0;
      for (let j = 0; j < m; j++) {
        // A 0 in either digit (Julian): the same steps, at half the time (the carry's jump too)
        const zero = a(j) === 0 || d === 0;
        const quick = (ms: number) => wait(zero ? ms / 2 : ms);
        // (Julian, it. 259) the next digit only once the voice has finished with the last one; then the light moves to
        // it and its balloon comes with its words, together
        if (j > 0) { await explainGate(); if (!alive) return; }
        const pr = a(j) * d;
        const p = pr + carry;
        const digit = p % 10;
        const next = Math.floor(p / 10);
        // (it. 479, Julian) the product in the multiplication table too: N2's digit on top (it stays pressed while N1's
        // digits change), N1's digit on the left. The first time it is said and the answer awaited; after that the table
        // works along with the words. A 0: no table — anything times 0 is 0
        const tab = timesApi.current;
        let along = false;
        // (the first one is a step of its own, also when Prev / Next go through — so the steps keep their numbers)
        if (tab && !zero) {
          if (!looked) {
            looked = true;
            let ms = 0;
            await say(`Let's look in the multiplication table: ${a(j)} × ${d}.`, `Let's look in the multiplication table: ${a(j)} × ${d}.`, () => { setHl1(j); if (seek.active) tab.jump(d, a(j)); else ms = tab.look(d, a(j)); });
            if (!seek.active && !(await rawWait(ms))) return;
          } else if (seek.active) tab.jump(d, a(j));
          // (on a phone the table only pops up for the first product: there is no free place to keep it open)
          else along = !tab.popup;
        }
        await say(`${a(j)} × ${d}${carry ? ` + ${carry}` : ''} = ${p} → write ${digit}${next ? `, carry ${next}` : ''}`,
          (j > 0 ? `Now the next top digit, ${a(j)}. ${a(j)} × ${d} = ${pr}.` : `${a(j)} × ${d} = ${pr}.`) + (zero && looked && !seek.active ? ' Anything times 0 is 0.' : ''),
          () => { setHl1(j); moveIncoming('top', i + j); if (along) tab?.look(d, a(j)); });
        if (!(await quick(1000))) return;
        // (Julian: words, picture and voice together) what is done next is said when it is shown
        const writeWords = () => explainAdd(next ? `Write ${digit}. Keep ${next} for the next digit.` : `Write ${digit}.`);
        const writeDigit = () => { row[i + j] = { value: digit, id: `p${i}-${i + j}` }; pushParts(); };
        // The product on the board where its result is written (N1's digit × N2's digit: the one that stays put on
        // the right); from there it goes on as before
        setMulExpr({ row: i, col: i + j, text: `${a(j)} × ${d} =`, result: String(pr), key: `mx${seq++}` });
        if (!(await quick(1300))) return;
        if (carry) {
          // With a carry (Julian): on the same line, the product plus the carry — "42 +", and the green carry chip itself
          // moves from its corner into the line; then "= 45" with the total in the cell; the chip goes (used up), and
          // the total is written and split as before (units stay, tens jump to the corner as the new carry)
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
          if (!(await quick(900))) return;
          explainAdd(`Add the ${carry} we kept: ${p}.`);
          setMulExpr({ row: i, col: i + j, text: `${pr} +`, result: String(p), key: mk, slot: true, tail: true });
          if (!(await quick(1300))) return;
          setChips(prev => prev.map(c => (c.area === 'free' && !c.fading ? { ...c, fading: true } : c)));
          dropFaded();
        }
        setMulExpr(null);
        if (carry) {
          const L = lay();
          const cx = L.x(i + j) + L.cell / 2, cy = L.yP(i) + L.cell / 2;
          const total = String(p);
          setPop({ x: cx, y: cy, text: total, lead: next ? total.length - 1 : 0, splitting: false, key: `pt${seq++}` });
          if (next) {
            writeWords();
            if (!(await settle())) return;
            if (!(await showAndHop(cx, cy, p, next, L.chipX(i + j, 'left'), L.chipY.top(i), writeDigit, true))) return;
            setDone1(prev => new Set(prev).add(j));
            carry = next;
            addChip('top', i + j, carry, i);
            if (!(await quick(600))) return;
          } else {
            if (!(await quick(800))) return;
            setPop(prev => (prev ? { ...prev, splitting: true } : prev));
            writeWords();
            writeDigit();
            if (!(await quick(500))) return;
            setPop(null);
            setDone1(prev => new Set(prev).add(j));
            carry = 0;
            if (!(await quick(400))) return;
          }
        } else if (next) {
          // (it. 268) the product on its cell becomes the coloured number in the same moment (no blink), stays while
          // "Write 6. Keep 3…" is said, then splits
          const L = lay();
          const cx = L.x(i + j) + L.cell / 2, cy = L.yP(i) + L.cell / 2;
          setPop({ x: cx, y: cy, text: String(p), lead: String(p).length - 1, splitting: false, key: `pt${seq++}` });
          writeWords();
          if (!(await settle())) return;
          if (!(await showAndHop(cx, cy, p, next, L.chipX(i + j, 'left'), L.chipY.top(i), writeDigit, true))) return;
          setDone1(prev => new Set(prev).add(j));
          carry = next;
          addChip('top', i + j, carry, i);
          if (!(await quick(600))) return;
        } else {
          writeWords();
          writeDigit();
          if (!(await quick(900))) return;
          setDone1(prev => new Set(prev).add(j));
          carry = next;
        }
      }
      await explainGate();
      if (!alive) return;
      setHl1(-1);

      // The row's last carry: slides left, then drops down and becomes the first digit of the partial product
      if (carry) {
        const L = lay();
        const target = i + m;
        await say(`The last carry, ${carry}, is written in front.`, `No more digits on top. The ${carry} we kept goes in front.`);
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
      await say('Now we add the partial products, column by column.', `${n === 2 ? 'Both rows are' : 'All the rows are'} ready. Now we add them, column by column.`);
      if (!(await wait(1500))) return;
      const maxCol = Math.max(...parts.flatMap(r => Object.keys(r).map(Number)));
      const s: Record<number, Cell> = {};
      let carry = 0;
      // While adding, a carry sits at the height of the topmost row that has a digit in its column (Julian),
      // in that digit's corner, like while multiplying; past the last digits it stays on the bottom row
      const topRow = (col: number) => { const i = parts.findIndex(r => r[col]); return i < 0 ? n - 1 : i; };
      for (let col = 0; col <= maxCol || carry > 0; col++) {
        // (Julian, it. 259) the next column only once the voice has finished with this one
        if (col > 0) { await explainGate(); if (!alive) return; }
        // (Julian) the column named by its place the first time it is spoken of: "Let's take the first column: …"
        let named = false;
        const colName = () => { if (named) return ''; named = true; return `${columnIntro(col)}: `; };
        // (it. 265) the column lights with its first words (below); a column with nothing to add step by step: now
        let entered = false;
        const enterCol = () => { if (entered) return; entered = true; setSumCol(col); moveIncoming('sum', col, topRow(col)); };
        const terms = parts.filter(r => r[col]).map(r => r[col].value);
        const total = terms.reduce((acc, v) => acc + v, 0) + carry;
        const digit = total % 10;
        const next = Math.floor(total / 10);
        const expr = [...terms.map(String), ...(carry ? [String(carry)] : [])].join(' + ');
        // Step by step (Julian): the column's own digits (not the placeholder zeros) from the top, two at a time, then
        // the carry. A single digit with no carry goes straight down
        const real = parts.map((r, i) => (r[col] && !r[col].ghost ? i : -1)).filter(i => i >= 0);
        const stepwise = real.length >= 2 || (real.length === 1 && carry > 0);
        if (stepwise) {
          const v = (i: number) => parts[i][col].value;
          let acc = v(real[0]);
          const frame = { col, top: real[0], bottom: real[0], plus: [] as number[], label: null as string | null };
          const show = () => setColAdd({ ...frame, plus: [...frame.plus] });
          if (real.length >= 2) {
            // Down the column, a digit at a time; two or more 0s in a row are taken in one go (Julian: the frame goes down
            // to where the 0s end, and it is "+ 0" once), then on as before
            let first = true;
            for (let p = 1; p < real.length;) {
              let q = p;
              if (v(real[p]) === 0) while (q + 1 < real.length && v(real[q + 1]) === 0) q++;
              const group = real.slice(p, q + 1);
              const zeros = group.length > 1;
              const add = group.reduce((t, r) => t + v(r), 0);
              const terms = group.map(r => String(v(r))).join(' + ');
              frame.bottom = real[q];
              frame.plus.push(...group);
              if (zeros) setZeroFlash({ col, rows: group, key: `zf${seq++}` });
              // (it. 265) the frame and its words come together, then the time to look at it
              if (first) {
                { const nm = colName(); await say(`${nm}${v(real[0])} + ${terms} = ${acc + add}`, `${nm}${v(real[0])} + ${terms} = ${acc + add}.`, () => { enterCol(); show(); }); }
                if (!(await wait(zeros ? 1700 : 800))) return;
              } else {
                // the running sum moves under the frame and the digit (or the 0s, as one 0) is added to it
                frame.label = `${acc} + ${zeros ? 0 : v(real[p])}`;
                await say(`${acc} + ${terms} = ${acc + add}`, `${acc} + ${terms} = ${acc + add}.`, show);
                if (!(await wait(zeros ? 1700 : 1000))) return;
              }
              setZeroFlash(null);
              acc += add;
              frame.label = `= ${acc}`;
              show();
              if (!(await wait(1200))) return;
              first = false;
              p = q + 1;
            }
          } else {
            enterCol();
            if (!(await wait(1000))) return;
            show();
            if (!(await wait(700))) return;
          }
          if (carry > 0) {
            // The carry, last (Julian): it comes down from its corner to the sum under the frame, and is added to it
            // there (so it is used up: no fading out later, and the new carry goes up from the column as before)
            const L = lay();
            const gap = frame.bottom < n - 1 ? L.yP(frame.bottom + 1) - L.yP(frame.bottom) - L.cell : L.yLine2 - L.yP(frame.bottom) - L.cell;
            const ly = L.yP(frame.bottom) + L.cell + gap / 2;
            setChips(prev => prev.map(c => (c.area === 'sum' && c.side === 'right' && !c.fading
              ? { ...c, x: L.x(col) + L.cell / 2 - CARRY_CHIP / 2, y: ly - CARRY_CHIP / 2 } : c)));
            if (!(await wait(750))) return;
            setChips(prev => prev.filter(c => !(c.area === 'sum' && c.side === 'right' && !c.fading)));
            frame.label = `${acc} + ${carry}`;
            { const nm = colName(); await say(`${nm}${acc} + ${carry} (the carry) = ${acc + carry}`, `${nm}Add the ${carry} we kept: ${acc} + ${carry} = ${acc + carry}.`, () => { enterCol(); show(); }); }
            if (!(await wait(1000))) return;
            acc += carry;
            frame.label = `= ${acc}`;
            show();
            if (!(await wait(1200))) return;
          }
          setColAdd(null);
        }
        { const nm = colName(); await say(stepwise
          ? `${nm}The column gives ${total} → write ${digit}${next ? `, carry ${next}` : ''}`
          : `${nm}${expr} = ${total} → write ${digit}${next ? `, carry ${next}` : ''}`,
          `${nm}${stepwise ? `The column makes ${total}` : `${expr} = ${total}`}. Write ${digit}${next ? `. Keep ${next} for the next column` : ''}.`,
          () => { enterCol(); if (next) { const L = lay(); setPop({ x: L.x(col) + L.cell / 2, y: L.ySum + L.cell / 2, text: String(total), lead: String(total).length - 1, splitting: false, key: `pt${seq++}` }); } }); }
        const writeDigit = () => { s[col] = { value: digit, id: `s${col}` }; setSum({ ...s }); };
        if (next) {
          const L = lay();
          // (it. 268) the column's total is on its cell already (with its words): split once they are over
          if (!(await settle())) return;
          if (!(await showAndHop(L.x(col) + L.cell / 2, L.ySum + L.cell / 2, total, next, L.chipX(col, 'left'), L.chipY.top(topRow(col)), writeDigit, true))) return;
          carry = next;
          addChip('sum', col, carry, topRow(col));
          if (!(await wait(600))) return;
        } else {
          writeDigit();
          if (!(await wait(900))) return;
          carry = next;
        }
      }
      setSumCol(-1);
      fadeArea('sum');
      final = s;
    }

    const writeFinal = () => (multi ? setSum({ ...final }) : pushParts());

    // Decimal point: the product has as many decimal places as both factors together
    const dec = num1.decimalCount + num2.decimalCount;
    let topCol = Math.max(...Object.keys(final).map(Number));
    if (topCol < dec) {
      for (let c = topCol + 1; c <= dec; c++) final[c] = { value: 0, id: `z${c}` };
      writeFinal();
      topCol = dec;
      if (!(await wait(700))) return;
    }

    // Leading zeros disappear (the integer part keeps at least one digit)
    const fadeCols = new Set<number>();
    for (let c = topCol; c > dec; c--) {
      if (final[c].value === 0) fadeCols.add(c); else break;
    }
    if (fadeCols.size > 0) {
      await say('Leading zeros are removed.', 'Zeros in front mean nothing. We take them away.');
      setFading(fadeCols);
      if (!(await wait(1000))) return;
      fadeCols.forEach(c => { delete final[c]; });
      writeFinal();
      setFading(new Set());
    }

    const allZero = Object.values(final).every(c => c.value === 0);
    setResultDec(dec);
    setResultSign(allZero ? 1 : ((num1.sign * num2.sign) as 1 | -1));
    const productDigits = Object.keys(final).map(Number).sort((p, q) => q - p).map(c => final[c].value).join('');
    const productSign = (allZero ? 1 : num1.sign * num2.sign) as 1 | -1;
    // (Julian) the decimal places, and the sign rule, each its own step for a child
    if (dec) {
      await say(`The factors have ${dec} decimal place${dec > 1 ? 's' : ''} together, so the result has ${dec} too.`,
        `Count the digits after the point: ${num1.decimalCount} + ${num2.decimalCount} = ${dec}. The answer has ${dec} digit${dec > 1 ? 's' : ''} after the point.`);
      if (!(await wait(1200))) return;
    }
    if (!allZero && (num1.sign < 0 || num2.sign < 0)) {
      const same = num1.sign === num2.sign;
      await say(`Signs: ${num1.sign < 0 ? '−' : '+'} × ${num2.sign < 0 ? '−' : '+'} gives ${same ? '+' : '−'} (${same ? 'the same signs give a plus' : 'different signs give a minus'}).`,
        same ? 'Same signs make a plus. The answer is positive.' : 'Different signs make a minus. The answer gets a minus.');
      if (!(await wait(1200))) return;
    }
    const answer = formatNumber(productDigits, dec, productSign);
    await say(doneMessage(
      answer,
      dec ? ` (the factors have ${dec} decimal place${dec > 1 ? 's' : ''} together, so the result has ${dec} too)` : '',
    ), `${tA} × ${tB} = ${answer}. Well done!`);
    onDone();
  })();

  return () => { alive = false; setPop(null); setHop(null); };
  // The board runs once, on mount; a reset remounts it (through `key`)
  // eslint-disable-next-line react-hooks/exhaustive-deps
}
