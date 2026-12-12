"use client";

// A digit cell in its colours (variants), and the editable operand digit that opens a steel drum

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactElement } from 'react';
import type { DigitVariant } from './types';
import { CELL } from './layout';
import { RollingDigit } from './RollingDigit';
import { DigitDrum } from './Drum';
import { usePhone, setGrown } from './OperandDrum';

const VARIANT: Record<DigitVariant, string> = {
  highlight: 'bg-linear-to-br from-yellow-400 to-orange-500 text-zinc-900 border-yellow-300 scale-110 shadow-[0_0_20px_rgba(250,204,21,0.6)] z-30',
  result: 'bg-linear-to-br from-cyan-400 to-blue-500 text-zinc-900 border-cyan-300 scale-105 shadow-[0_0_15px_rgba(34,211,238,0.5)]',
  computed: 'bg-linear-to-br from-slate-600 to-slate-800 text-slate-200 border-slate-500 shadow-inner',
  // (it. 675, Julian, macheta 08923abe — B1) the 0s added as places (a number with fewer digits / decimals, division's
  // moved point or digits brought down): a matte red dashed border with a diffuse glow, the page's background inside,
  // the 0 in a dark metallic white (the text: .mx-zero-metal, globals.css)
  ghost: 'bg-transparent border-dashed border-[#b04a55] shadow-[0_0_12px_rgba(176,74,85,0.28)] mx-zero-metal',
  // A placeholder 0 (added when a row moves left, or brought down after the last digit) in a highlighted column (Julian):
  // it stays a dashed placeholder, only its border takes the highlight's yellow
  // (it. 675) its column worked on: the highlight's yellow border, a little bigger, the 0 still metallic
  ghostHighlight: 'bg-transparent border-dashed border-yellow-400 scale-110 z-30 mx-zero-metal',
  // (it. 502, Julian) multiplication's placeholder 0s (a row that starts further left): a metallic red dashed border with
  // a little glow and a white 0 (it. 505), so they are seen — not the grey of the other placeholders
  // (it. 675, Julian) now the same as every other added 0 (B1), so they look alike everywhere
  placeholder: 'bg-transparent border-dashed border-[#b04a55] shadow-[0_0_12px_rgba(176,74,85,0.28)] mx-zero-metal',
  idle: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  // The operands' digits (N1, N2) before they are used: a blue gradient made like the result's (light at the top left,
  // darker at the bottom right), from #004d80 to #002e4d. Over it, so the whole button looks slightly domed (curved on
  // every side, not only one like the drum): a soft light at the top left and edges that darken all the way round
  input: 'bg-[image:radial-gradient(ellipse_75%_60%_at_35%_22%,rgba(255,255,255,0.28),transparent_70%),radial-gradient(ellipse_at_center,transparent_48%,rgba(0,0,0,0.42)_100%),linear-gradient(to_bottom_right,#004d80,#002e4d)] text-zinc-200 border-[#0a5d94]',
};

export const pickVariant = (s: { highlighted: boolean; computed: boolean; ghost: boolean }): DigitVariant =>
  s.highlighted ? (s.ghost ? 'ghostHighlight' : 'highlight') : s.ghost ? 'ghost' : s.computed ? 'computed' : 'input';

// (it. 514, Julian) a touch screen (phone held either way, tablet): the whole digit opens the drum, not only its dots
const COARSE = '(pointer: coarse)';
const subscribeCoarse = (cb: () => void) => { const q = window.matchMedia(COARSE); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb); };
const useTouch = (): boolean => useSyncExternalStore(subscribeCoarse, () => window.matchMedia(COARSE).matches, () => false);

interface DigitProps {
  digit: number;
  variant: DigitVariant;
  isNum1?: boolean;
  onIncrement?: () => void;
  onDecrement?: () => void;
  hoverEditable?: boolean;
  operand?: boolean;
  // A smaller cell (36px everywhere) with a bigger digit (24px; 26px for a result), so the digit fills its square
  // better (fractions' calculations)
  compact?: boolean;
  // (it. 510, Julian) multiplication's partial rows: their digits 10% bigger in the same cell (18 → 19.8px, 20 → 22px)
  big?: boolean;
}

// A digit cell. An editable operand digit turns into a steel drum: with a mouse when the pointer is over it,
// on a phone or tablet when it is tapped (another tap outside it closes the drum)
export function Digit({ digit, variant, isNum1 = true, onIncrement, onDecrement, hoverEditable = false, operand = false, compact = false, big = false }: DigitProps): ReactElement {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const closeTimer = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const clearClose = () => { window.clearTimeout(closeTimer.current); closeTimer.current = 0; };
  useEffect(() => () => clearClose(), []);
  const show = () => { clearClose(); setLeaving(false); setOpen(true); };
  const hide = () => { clearClose(); setLeaving(true); closeTimer.current = window.setTimeout(() => setOpen(false), 750); };

  const visible = open && !leaving;
  // (How to use, it. 281: the tour opens a digit's drum through its dots, like a child would, and closes it again with
  // this event — no pointer of its own leaves the digit)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const close = () => hide();
    el.addEventListener('mx-digit-close', close);
    return () => el.removeEventListener('mx-digit-close', close);
  });
  // A phone (Julian): a tap on the digit (or its dots) opens the drum and the digit grows to twice its size, over its
  // neighbours (they don't move), so it is easy to turn; it goes back 3 s after the last touch, or at once on a tap
  // outside it
  const phone = usePhone();
  const touch = useTouch();
  // The grown digit keeps its size on the screen even when the board is drawn smaller (many digits): always twice the
  // normal size, however small the board (Julian: not smaller with many digits), and moved in if it would go past the
  // board area's edges (4px)
  const [grow, setGrow] = useState('scale(2)');
  // (while grown, the Explain to Me / New Numbers / Stop buttons are off: see setGrown)
  const growKey = useRef(`digit-${Math.random().toString(36).slice(2)}`);
  useEffect(() => {
    const k = growKey.current;
    setGrown(k, phone && visible);
    return () => setGrown(k, false);
  }, [phone, visible]);
  const openPhone = () => {
    const el = rootRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      const css = parseFloat(getComputedStyle(el).width) || r.width;
      const s = r.width / css || 1;
      const target = 2;
      const k = target / s;
      const half = (css * target) / 2;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      // kept whole inside the board area (it clips what sticks out) and the screen, 4px in
      const area = el.closest('.steps-scroll')?.getBoundingClientRect();
      const L = Math.max(4, (area?.left ?? 0) + 4), R = Math.min(window.innerWidth, area?.right ?? window.innerWidth) - 4;
      const T = Math.max(4, (area?.top ?? 0) + 4), B = window.innerHeight - 4;
      const dx = cx - half < L ? L - (cx - half) : cx + half > R ? R - (cx + half) : 0;
      const dy = cy - half < T ? T - (cy - half) : cy + half > B ? B - (cy + half) : 0;
      setGrow(`translate(${dx / s}px, ${dy / s}px) scale(${k})`);
    }
    show();
  };
  const idleTimer = useRef(0);
  const arm = () => { window.clearTimeout(idleTimer.current); idleTimer.current = window.setTimeout(() => hide(), 3000); };
  useEffect(() => {
    if (!visible || !phone) return;
    arm();
    return () => window.clearTimeout(idleTimer.current);
  }, [visible, phone]);
  // Touch: a tap anywhere outside the open drum closes it
  useEffect(() => {
    if (!visible || !hoverEditable) return;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && rootRef.current && !rootRef.current.contains(e.target as Node)) hide();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [visible, hoverEditable]);

  // Only a click (or a tap) on the three dots opens the drum; hovering does nothing. Once open, it stays open until
  // the pointer leaves the whole digit (or, on touch, until a tap outside it)
  const handlers = hoverEditable
    ? { onPointerLeave: (e: ReactPointerEvent<HTMLDivElement>) => { if (e.pointerType === 'mouse') hide(); } }
    : {};
  const dotHandlers = {
    onClick: (e: { stopPropagation: () => void }) => { if (visible) return; if (phone) { e.stopPropagation(); openPhone(); } else show(); },
  };
  const step = (dir: 1 | -1) => { if (phone) arm(); if (dir === 1) onIncrement?.(); else onDecrement?.(); };

  if (hoverEditable) {
    const frame = visible ? `${isNum1 ? 'border-cyan-500' : 'border-pink-500'} bg-zinc-900` : VARIANT[variant];
    const fade: CSSProperties = { transitionDuration: '750ms' };
    return (
      <div
        ref={rootRef}
        data-variant={variant}
        data-op-digit={isNum1 ? '1' : '2'}
        {...handlers}
        onClick={!visible && phone ? openPhone : !visible && touch ? show : undefined}
        onPointerDown={phone && visible ? arm : undefined}
        className={`${CELL} shrink-0 relative rounded-md border-2 overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.5)] transition-[border-color,background-color,transform] ease-in-out ${frame} ${phone && visible ? 'z-50' : ''}`}
        style={{ ...fade, ...(phone ? { transform: visible ? grow : 'none', transitionDuration: visible ? '250ms' : '750ms' } : {}) }}
      >
        <div className="absolute inset-0 rounded-sm overflow-hidden flex items-center justify-center font-extrabold text-[26px] md:text-[30px] desk:text-[39px] transition-opacity ease-in-out" style={{ opacity: visible ? 0 : 1, ...fade }}>
          <span className="translate-y-1.75 pointer-coarse:translate-y-[0.45rem] desk:translate-y-[calc(0.4375rem-3.7px)]"><RollingDigit value={digit} /></span>
          {/* (it. 512, Julian) on a desktop the digit 30% bigger (30 → 39px; while explained, 25 → 32.5px), its baseline where
              it was — it grows upward (the translate takes back the 3.7px it would go down) */}
          {/* Three small steel dots: click them to change this digit. (it. 511, Julian) 4px each (were 3): with a mouse they
              sit 4px from the top, 5px from the right, and react in 22×10 px around them (were 15×5: hard to hit); on a touch
              screen 3px from the top, 3.5px from the right (1px higher, 0.5px further right — clear of the digit, not on the
              border), in 28×24 px; the digit itself 0.2px lower there; it. 513: there the dots 20% smaller, 3.2px */}
          <div aria-hidden="true" data-digit-dots {...dotHandlers} className="absolute top-[1px] right-[2px] w-[22px] h-[10px] flex justify-center items-center gap-0.5 cursor-pointer pointer-coarse:top-0 pointer-coarse:right-0 pointer-coarse:w-7 pointer-coarse:h-6 pointer-coarse:pt-[3px] pointer-coarse:pr-[3.5px] pointer-coarse:justify-end pointer-coarse:items-start">
            {[0, 1, 2].map(i => (
              <span key={i} className="block size-[4px] pointer-coarse:size-[3.2px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#f4f7fa,#cfdae3_45%,#9aa9b5_85%,#6b7b88)] shadow-[0_0_1px_rgba(0,0,0,0.6)]" />
            ))}
          </div>
        </div>
        <div className={`absolute inset-0 rounded-sm overflow-hidden transition-opacity ease-in-out ${visible ? '' : 'pointer-events-none'}`} style={{ opacity: visible ? 1 : 0, ...fade }} inert={!visible}>
          <DigitDrum value={digit} onStep={step} open={visible} swipe />
        </div>
      </div>
    );
  }

  return (
    <div {...handlers} className="shrink-0">
      <div data-variant={variant} className={`${compact ? 'w-9 h-9' : CELL} shrink-0 flex items-center justify-center rounded-md border-2 font-extrabold ${compact ? (variant === 'result' ? 'text-[26px]' : 'text-[24px]') : variant === 'result' ? 'text-[28px] md:text-[32px]' : operand ? 'text-[22px] md:text-[25px] desk:text-[32.5px] desk:[&>span]:-translate-y-[3.1px]' : big ? 'text-[1.2375rem] md:text-[1.375rem]' : 'text-lg md:text-xl'} transition-all duration-700 relative ${VARIANT[variant]}`}>
        <RollingDigit value={digit} />
      </div>
    </div>
  );
}
