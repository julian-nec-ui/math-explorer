"use client";

// (it. 1181, moved out of WriteBoard.tsx) the pieces of Write it's window: the signs that were read, the cards of a question, the keys under the paper, the
// choice of the right sign. They only draw; the board decides (WriteBoard.tsx)
import type { CSSProperties, ReactElement, RefObject } from 'react';
import { CloseX } from '../ui/CloseX';
import { KeyIcon } from '../ui/KeyIcon';
import { Rubber, Star, Undo } from './icons';
import { glyph } from './neat';
import type { WriteOp } from './ctl';
import type { Chip, Pad, Ui } from './pad';
import { spoken } from './say';

type PadRef = RefObject<Pad | null>;
const TONES = [['#5b95e6', '#2a63b8', '#183f7d'], ['#f2ab45', '#d57f18', '#9c540b'], ['#df6a9f', '#b43a74', '#7a214e']];

/** (it. 1213) x = 7/2, its fraction with a lying line */
const Ans = ({ t }: { t: string }): ReactElement => <>{t.split(/(\{[^{}]*\})/).map((p, i) => { const f = p.match(/^\{(.*)\|(.*)\}$/); return f ? <span key={i} className="wr-q" aria-label={`${f[1]} over ${f[2]}`}><i>{f[1]}</i><i>{f[2]}</i></span> : p; })}</>;

export function WriteRead({ ui, op, wants, onPick }: { ui: Ui; op: WriteOp; /** its = is missing */ wants: boolean; onPick: (c: Chip) => void }): ReactElement {
  const { ans, chips, star } = ui, key = (c: Chip): ReactElement => <button key={c.key} type="button" className={`wr-chip ${/\d/.test(c.s) ? '' : c.s === '.' ? 'is-dot' : /[xy]/.test(c.s) ? 'is-letter' : 'is-op'} ${c.sure ? '' : 'is-unsure'} ${c.under ? 'is-under' : ''}${c.comma ? ' is-comma' : ''} ${c.verdict ? `is-${c.verdict}` : ''} ${ui.swapped && c.verdict === 'no' ? 'is-gone' : ''}`} aria-label={`I read ${spoken(c.s)}. Change it`} disabled={star === 'next'} onClick={() => onPick(c)}>{c.s}</button>;
  // (it. 1213) a fraction is one box: its top, its line, its bottom
  const own = (fr: number, part: string): Chip[] => chips.filter(c => c.fr === fr && c.part === part), wide = chips.reduce((n, c) => n + (c.fr === undefined ? (c.s === '.' ? 0.4 : 1) : c.part === 'bar' ? Math.max(1, Math.max(own(c.fr, 'up').length, own(c.fr, 'down').length) * 0.75) : 0), 0);
  return <div className={`wr-read${wide + (ui.eq ? 1 : 0) > 6 ? ' is-many' : ''}`} aria-label="What I read">{chips.length ? chips.map(c => (c.fr === undefined ? key(c) : c.part !== 'bar' ? null : <span key={c.key} className="wr-fr"><span>{own(c.fr, 'up').map(key)}</span><span>{own(c.fr, 'down').map(key)}</span></span>)) : (op === 'x' ? ['', 'x', '+', '', '=', ''] : ['', op, '', '=']).map((s, i) => <span key={i} className={`wr-chip is-empty ${s === 'x' ? 'is-letter' : s ? 'is-op' : ''}`} aria-hidden="true">{s}</span>)}{wants && !ui.column && <span className="wr-chip is-empty is-op is-wanted" aria-hidden="true">=</span>}{ans && <span className={`wr-chip is-ans ${ui.never ? 'is-never' : ''}`}><Ans t={ans} /></span>}</div>;
}

export function WriteCards({ quiz, lit, pad, onAgain }: { quiz: string[]; lit: number | null; pad: PadRef; onAgain: () => void }): ReactElement {
  return (
    <div className="wr-cards" role="group" aria-label="Which one did you mean?">
      {quiz.map((s, i) => <button key={s} type="button" data-wr-card={s} aria-label={spoken(s)} className={`wr-card ${lit === i ? 'is-said' : ''}`} style={{ '--c1': TONES[i % 3][0], '--c2': TONES[i % 3][1], '--c3': TONES[i % 3][2] } as CSSProperties} onClick={() => pad.current?.pick(s)}><svg viewBox="-8 -8 116 116" aria-hidden="true"><path d={glyph(s)} /></svg></button>)}
      <button type="button" data-wr-pencil className={`wr-card is-new ${lit === quiz.length ? 'is-said' : ''}`} aria-label="Another sign: write it again" onClick={onAgain}><KeyIcon n="write" /></button>
    </div>
  );
}

export function WriteFoot({ op, any, held, rub, star, sum, pad, onExplain, onStar, two }: { /** (it. 1216) x and y */ two?: boolean; op: WriteOp; any: boolean; /** (it. 1206) it explains: only Stop works, where the star was */ held: boolean; onStar: () => void; /** the rubber shows itself */ rub: boolean; star: Ui['star']; sum: ReturnType<Pad['sum']>; pad: PadRef; onExplain: () => void }): ReactElement {
  return (
    <div className="wr-foot">
      <div className="wr-left"><button type="button" className="wr-metal" aria-label="Undo: take away the last thing written" title="Take away the last thing written" disabled={!any || held} onClick={() => pad.current?.undo()}><Undo /><b className="wr-w">Undo</b></button><button type="button" className={`wr-metal${rub ? ' is-asked' : ''}`} aria-label="Clear" title="Clear" disabled={!any || held} onClick={() => pad.current?.clear()}><Rubber /></button></div>
      {sum && !held && <button type="button" className="wr-metal is-cobalt wr-why" onClick={onExplain} aria-label="Step by step: explain it" title="Explain it"><KeyIcon n="explain" /><b>Step by step</b></button>}
      <button type="button" data-wr-star className={`wr-metal wr-star ${held ? 'is-ruby' : star === 'next' ? 'is-moss' : 'is-cobalt'} ${star === 'tell' || star === 'check' ? 'is-ready' : star === 'wait' ? 'is-asleep' : ''}`} aria-label={held ? 'Stop the explanation' : star === 'next' ? (op === 'x' ? 'A new equation' : 'A new sum') : star === 'check' ? 'Is it right?' : op === 'x' ? (two ? 'What are x and y?' : 'What is x?') : 'How much is it?'} disabled={!any} onClick={onStar}>{held ? <><KeyIcon n="stop" /><b>Stop</b></> : star === 'next' ? <KeyIcon n="next" /> : <><Star />{star === 'check' ? <KeyIcon n="check" /> : <b className={op === 'x' ? 'is-x' : ''}>{op === 'x' && two ? <><i>x</i>, <i>y</i> = ?</> : op === 'x' ? <><i>x</i> = ?</> : '= ?'}</b>}</>}</button>
    </div>
  );
}

export function WritePick({ pick, op, pad, onDone }: { pick: Chip; op: WriteOp; pad: PadRef; onDone: () => void }): ReactElement {
  return <div className="wr-pick" role="dialog" aria-label="Which one is it?" onClick={e => { if (e.target === e.currentTarget) onDone(); }}><div className={op === 'x' ? 'is-x' : ''}><div>{[...(op === 'x' ? '0123456789.xy()+−=' : op === '÷' ? '0123456789÷=R' : op === '×' ? '0123456789×=' : '0123456789+−=')].map(s => <button key={s} type="button" className={`${pick.like.includes(s) ? 'is-like' : ''} ${/[xy]/.test(s) ? 'is-letter' : ''}`} aria-label={spoken(s)} onClick={() => { pad.current?.name(pick.key, s); onDone(); }}>{s}</button>)}</div><CloseX corner radius="var(--r)" onClick={onDone} /></div></div>;
}
