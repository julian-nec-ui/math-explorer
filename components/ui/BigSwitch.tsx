// (it. 633, Julian) Slope & Lines, Read graph: the "Bigger numbers" switch — a 3D key (light on top, shade below, a
// depth under it) with a track inside, its round knob sliding across, and an LED; brighter under the pointer, pressed 3px
// down like a real key; on: the track violet, the LED lit. Styles: .mx-big in app/globals.css
// (it. 638, Julian) the key bigger but only under Draw line (the left half), the words beside it, a little bigger, under
// Read graph: grey while off, violet (the track's colour) when on; the knob can be slid with a finger (or the mouse) as
// well as tapped
import { useRef, useState, type ReactElement } from 'react';

// (it. 699) `label` / `title`: the same switch for Read graph's Decimal (fraction slopes)
export function BigSwitch({ on, onChange, disabled = false, className = '', label = 'Bigger numbers', title }: { on: boolean; onChange: (on: boolean) => void; disabled?: boolean; className?: string; label?: string; title?: string }): ReactElement {
  const trkRef = useRef<HTMLSpanElement>(null);
  const grab = useRef<{ id: number; x: number; base: number; max: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [drag, setDrag] = useState<number | null>(null);
  // how far the knob travels (the track's inner width less the knob)
  const travel = () => {
    const t = trkRef.current, k = t?.firstElementChild as HTMLElement | null;
    return t && k ? Math.max(0, t.clientWidth - k.offsetWidth - 4) : 0;
  };
  return (
    <button type="button" aria-pressed={on} disabled={disabled} className={`mx-big ${className}`}
      title={title ?? (on ? 'Bigger numbers: on — slopes 10x … 20x, b 20 … 40' : 'Bigger numbers: off — slopes up to 10x, b up to 30')}
      onPointerDown={e => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const max = travel();
        grab.current = { id: e.pointerId, x: e.clientX, base: on ? max : 0, max, moved: false };
      }}
      onPointerMove={e => {
        const g = grab.current;
        if (!g || g.id !== e.pointerId) return;
        const dx = e.clientX - g.x;
        if (!g.moved && Math.abs(dx) < 5) return;
        if (!g.moved) { g.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        setDrag(Math.min(g.max, Math.max(0, g.base + dx)));
      }}
      onPointerUp={e => {
        const g = grab.current;
        grab.current = null;
        if (!g || !g.moved) return;
        // slid: it settles on the side it is nearer (the click that follows is ignored)
        dragged.current = true;
        window.setTimeout(() => { dragged.current = false; }, 0);
        const now = Math.min(g.max, Math.max(0, g.base + e.clientX - g.x)) > g.max / 2;
        setDrag(null);
        if (now !== on) onChange(now);
      }}
      onPointerCancel={() => { grab.current = null; setDrag(null); }}
      onClick={() => { if (!dragged.current) onChange(!on); }}>
      <span className="mx-big-key" aria-hidden="true">
        <span ref={trkRef} className="mx-big-trk">
          <span className="mx-big-knob" style={drag !== null ? { left: 2 + drag, transition: 'none' } : undefined} />
          <span className="mx-big-led" />
        </span>
      </span>
      <span className="mx-big-txt">{label}</span>
    </button>
  );
}
