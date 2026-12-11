// (it. 633, Julian) Slope & Lines, Read graph: the "Bigger numbers" switch — a 3D key (light on top, shade below, a
// depth under it) with a small track inside, its round knob sliding across, and an LED; brighter under the pointer,
// pressed 3px down like a real key; on: the track violet, the LED lit. Styles: .mx-big in app/globals.css
import type { ReactElement } from 'react';

export function BigSwitch({ on, onChange, disabled = false, className = '' }: { on: boolean; onChange: (on: boolean) => void; disabled?: boolean; className?: string }): ReactElement {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={() => onChange(!on)} className={`mx-big ${className}`}
      title={on ? 'Bigger numbers: on — slopes 10x … 20x, b 20 … 40' : 'Bigger numbers: off — slopes up to 10x, b up to 30'}>
      <span className="mx-big-trk" aria-hidden="true"><span className="mx-big-knob" /><span className="mx-big-led" /></span>
      Bigger numbers
    </button>
  );
}
