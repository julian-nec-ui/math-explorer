// (it. 524, Julian) The one close button of every window and balloon: a small red metallic plate set into the window's top-right corner,
// flush with its edges, its outer corner the window's own curve (it. 593; it. 1155: every one of them, none stands inside the window any more);
// darker on hover, sunk in when pressed. Styles: .mx-close in app/css/close-x.css. `radius` = the window's corner radius (a CSS length)
import type { CSSProperties, ReactElement } from 'react';

// `corner`: a window's (.mx-corner), the plate and the X bigger and bolder; without it: a balloon's, a warning's
export function CloseX({ onClick, label = 'Close', radius = '1rem', className = '', corner = false }: { onClick: () => void; label?: string; radius?: string; className?: string; corner?: boolean }): ReactElement {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={`mx-close ${corner ? 'mx-corner' : ''} ${className}`} style={{ '--win-r': radius } as CSSProperties}>
      <svg viewBox="0 0 12 12" width={corner ? 15 : 13} height={corner ? 15 : 13} aria-hidden="true"><path d="M2.3 2.3l7.4 7.4M9.7 2.3l-7.4 7.4" stroke="currentColor" strokeWidth={corner ? 2.3 : 1.9} strokeLinecap="round" /></svg>
    </button>
  );
}
