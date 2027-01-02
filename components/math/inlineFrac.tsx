// (it. 752, Julian) a fraction written in words or a balloon — "1/2", "3/4", "26/7" — shown as the numerator over the
// denominator with a horizontal bar, never a slash. Only how it looks: the text stays "1/2" everywhere else (what the
// voice says, the words it marks as said, what a screen reader reads), so nothing said changes
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { POWER, plainPower } from './power';

// a fraction in a text: digits / digits, not part of a longer run (a date, a path, 1/2/3); (it. 1256) its bottom may be asked: 15/?
const RE = /(?<![\d/.])(\d+)\/(\d+|\?)(?![\d/])/g;

export function InlineFrac({ n, d, className }: { n: string; d: string; className?: string }): ReactElement {
  return (
    <span className={`inline-flex flex-col items-center align-middle leading-none text-[0.8em] tracking-normal mx-[0.06em] my-[-0.5em] ${className ?? ''}`}>
      <span className="sr-only">{`${n}/${d}`}</span>
      <span aria-hidden="true" className="px-[0.12em]">{n}</span>
      <span aria-hidden="true" className="px-[0.12em] border-t-[1.5px] border-current pt-[0.06em] mt-[0.05em]">{d}</span>
    </span>
  );
}

/** (it. 1230) an exponent: small, up beside its base */
export const InlinePower = ({ t }: { t: string }): ReactElement => <span data-wand-unit className="relative top-[-0.46em] text-[0.66em] leading-none ml-[0.05em] not-italic"><span className="sr-only">{t}</span><span aria-hidden="true">{plainPower(t)}</span></span>;

// a string with its fractions and its powers drawn (the rest as it is)
const fracString = (str: string, key: { k: number }): ReactNode => (POWER.test(str) ? str.split(POWER).map((p, i) => (i % 2 ? <InlinePower key={`p${key.k++}`} t={p} /> : p ? fracOnly(p, key) : p)) : fracOnly(str, key));
const fracOnly = (str: string, key: { k: number }): ReactNode => {
  RE.lastIndex = 0;
  if (!RE.test(str)) return str;
  RE.lastIndex = 0;
  const out: ReactNode[] = [];
  let at = 0;
  for (let mt = RE.exec(str); mt; mt = RE.exec(str)) {
    if (mt.index > at) out.push(str.slice(at, mt.index));
    out.push(<InlineFrac key={`f${key.k++}`} n={mt[1]} d={mt[2]} />);
    at = mt.index + mt[0].length;
  }
  if (at < str.length) out.push(str.slice(at));
  return out;
};

// (it. 997) a whole line of a summary: also "6 · 4 / 2" (the product over 2)
export function fracLine(line: string): ReactNode {
  const parts = line.split(/((?:[\w₁₂]+ · )?[\w₁₂]+ \/ \d+)/);
  return fracNodes(parts.map((t, i) => { const m = i % 2 ? t.match(/^(.+) \/ (\d+)$/) : null; return m ? <InlineFrac key={`l${i}`} n={m[1]} d={m[2]} /> : t; }));
}

// every fraction in a piece of text (strings and the elements around them — <b>, the words' said-marks …) drawn
export function fracNodes(node: ReactNode): ReactNode {
  const key = { k: 0 };
  const walk = (n: ReactNode): ReactNode => {
    if (typeof n === 'string') return fracString(n, key);
    if (Array.isArray(n)) return n.map(walk);
    if (isValidElement(n)) {
      if (n.type === InlineFrac || n.type === InlinePower) return n;
      const kids = (n.props as { children?: ReactNode }).children;
      if (kids === undefined) return n;
      const walked = walk(kids);
      if (walked === kids) return n;
      return cloneElement(n, { key: n.key ?? `fe${key.k++}` } as never, ...(Array.isArray(walked) ? walked : [walked]));
    }
    return n;
  };
  return walk(node);
}
