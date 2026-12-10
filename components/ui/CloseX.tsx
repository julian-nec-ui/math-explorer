// (it. 524, Julian) The one close button of every window and balloon: a small red metallic plate, 7px in from the
// window's top and right edges (it. 526); its top-right corner follows the window's corner (the window's radius − 7px), so the
// two curves run side by side. (it. 525) 28×26px around a 13px X; darker on hover, pressed down 2px when clicked.
// Styles: .mx-close in app/globals.css. `radius` = the window's corner radius (a CSS length)
import type { CSSProperties, ReactElement } from 'react';

// (it. 593) `corner`: set into the window's corner (.mx-corner), the X a little bigger and bolder
export function CloseX({ onClick, label = 'Close', radius = '1rem', className = '', corner = false }: { onClick: () => void; label?: string; radius?: string; className?: string; corner?: boolean }): ReactElement {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`mx-close ${corner ? 'mx-corner' : ''} ${className}`} style={{ '--win-r': radius } as CSSProperties}>
      <svg viewBox="0 0 12 12" width={corner ? 15 : 13} height={corner ? 15 : 13} aria-hidden="true"><path d="M2.3 2.3l7.4 7.4M9.7 2.3l-7.4 7.4" stroke="currentColor" strokeWidth={corner ? 2.3 : 1.9} strokeLinecap="round" /></svg>
    </button>
  );
}
