// (it. 651, Julian, machete 929f7d80) Slope & Lines, Draw line: the general formula of a line, a small plate under the
// Draw line | Read graph switch (as wide as it), on every screen. Explain to Me lights it first (.mx-formula-lit,
// app/globals.css; LinesBoard toggles it on every [data-formula-chip])
import type { ReactElement } from 'react';

const V = ({ c, children }: { c?: string; children: string }) => <i style={{ fontFamily: 'Georgia, serif', color: c }}>{children}</i>;

export function FormulaChip({ className = '' }: { className?: string }): ReactElement {
  return (
    <div data-formula-chip className={`mx-formula ${className}`} aria-label="The formula of a line: y = m x + b">
      <span className="mx-formula-tag">Formula</span>
      <span className="mx-formula-eq"><V>y</V> = <V c="#22d3ee">m</V><V>x</V> + <V c="#f472b6">b</V></span>
    </div>
  );
}
