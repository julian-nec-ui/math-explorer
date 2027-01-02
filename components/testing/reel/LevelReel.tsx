'use client';
// (it. 1151, Julian) Testing, before the test: the four levels on a drum that turns like a slot machine, from above (drum.ts). (it. 1153,
// Julian) everything on the level's own card: how many questions (10, 15, 20, from middle school up), the test's choices and the two keys
// (`.dk.live`: these are the real ones, in the card that stands in front; the cards that turn carry a picture of them, drawn by drum.ts)
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { KeyWords } from '../../ui/KeyIcon';
import { SHOW_ME, START_TEST } from '../testUi';
import { makeDrum, type Drum, type DrumLevel } from './drum';
import type { Fact } from './aboutTest';
import { useCountSlide } from './useCountSlide';
import { REEL_WORDS, type ReelShield } from './reelWords';
import './reel.css';
import './dock.css';

export const COUNTS = [10, 15, 20] as const;
const TAGS = ['First steps', 'Find your way', 'Full speed', 'The top of it'], ICONS = ['sprout', 'compass', 'rocket', 'crown'], NO_OWN = { words: '', keys: null };
export const shieldsFrom = (w: readonly ReelShield[], levels: readonly { label: string; color: string }[]): DrumLevel[] => levels.map((l, i) => ({ label: l.label, color: l.color, icon: ICONS[i], tag: TAGS[i], say: w[i].say, k: w[i].k }));
/** The shields of a subject */
export const shieldsOf = (op: string, levels: readonly { label: string; color: string }[]): DrumLevel[] => shieldsFrom(REEL_WORDS[op], levels);

export type ReelTimer = { on: boolean; tray: ReactNode; control: ReactNode };
const NONE: readonly DrumLevel[] = [];
type Props = {
  shields: DrumLevel[]; level: number; onLevel: (n: number) => void; count: number; onCount: (n: number) => void;
  /** more than 10 questions can be picked (from middle school up) */
  more: boolean; time?: string; hint: string; spin: boolean; onStart: () => void; onShow: () => void; last?: readonly { at: number; body: ReactNode }[];
  /** the test's own choices, above the keys; `fitKey`: changes when they take more room, or less */
  options?: ReactNode; fitKey?: string;
  /** (it. 1166) the same choices and timer, untouched: what the other levels' cards show, and what a level comes back to. `also`: the shields' other words */
  plain?: { options?: ReactNode; timer?: ReelTimer }; also?: readonly DrumLevel[];
  /** (it. 1161) what stands on the back of each level's card (aboutTest.ts): « More » turns it over */
  about: (level: number) => readonly Fact[];
  /** the timer: its switch, the minutes; `note`: what there is to say about the time, in the sentence above */
  timer?: ReelTimer; note?: ReactNode;
  /** (it. 1241) the level whose test is made by hand (Custom): its foot has words and keys of its own */
  own?: { words: ReactNode; keys: ReactNode };
};
export function LevelReel({ shields, level, onLevel, count, onCount, more, time = 'No time limit', hint, spin, onStart, onShow, last = [], options, fitKey = '', timer, note, about, plain, also = NONE, own = NO_OWN }: Props): ReactElement {
  const root = useRef<HTMLDivElement>(null), dock = useRef<HTMLDivElement>(null), rest = useRef<HTMLDivElement>(null), hand = useRef<HTMLDivElement>(null), drum = useRef<Drum | null>(null);
  // (what the drum tells, and the numbers it starts with: read when it needs them)
  const now = useRef({ onLevel, count, level, spin, about });
  useEffect(() => { now.current = { onLevel, count, level, spin, about }; });
  const [moved, setMoved] = useState(false);
  useLayoutEffect(() => {
    if (!root.current || !dock.current || !rest.current || !hand.current) return;
    const d = drum.current = makeDrum({ root: root.current, dock: dock.current, plain: rest.current, own: hand.current, also, levels: shields, at: now.current.level, count: now.current.count, elem: !more, time, intro: now.current.spin, onLevel: n => now.current.onLevel(n), about: n => now.current.about(n) });
    return () => { d.stop(); drum.current = null; };
  }, [more, also]); // eslint-disable-line react-hooks/exhaustive-deps
  // (a choice that changes what a level asks)
  useLayoutEffect(() => { drum.current?.words(shields); }, [shields]);
  useEffect(() => { drum.current?.count(count); }, [count]);
  useEffect(() => { drum.current?.to(level); }, [level]);
  useEffect(() => { drum.current?.time(time); }, [time]);
  // (the last results come in a moment later: measured again with them)
  useLayoutEffect(() => { if (last.length) drum.current?.fit(); }, [last.length]);
  const fitted = useRef(fitKey);
  useLayoutEffect(() => { if (fitted.current !== fitKey) { fitted.current = fitKey; drum.current?.fit(); } }, [fitKey]);
  // (the cards that turn: the same keys as the real ones, whatever was picked)
  useEffect(() => { drum.current?.sync(); });
  const at = Math.max(0, (COUNTS as readonly number[]).indexOf(count));
  const pick = (n: number) => { setMoved(true); onCount(n); };
  const seg = useRef<HTMLDivElement>(null);
  useCountSlide(seg, more, at, COUNTS.length - 1, k => pick(COUNTS[k]));
  const seen = (opts: ReactNode, tm: ReelTimer | undefined, qs: ReactNode) => <>
    {opts && <div className="opts">{opts}</div>}
    {opts && <div className="qs"><span className="ql">{more ? 'Questions' : `${count} questions`}</span>{qs}</div>}
    {/* (it. 1163, Julian) the minutes stand over the switch all the time, dim until the timer is on */}
    {tm && <div className={`tmr ${tm.on ? 'timed' : ''}`}>{tm.control}{tm.tray}</div>}
  </>;
  const ownFoot = <><div className="own">{own.words}</div><div className="keys">{own.keys}</div></>, isOwn = !!shields[level]?.rest;
  const keys = (start?: () => void, show?: () => void) => <div className="keys">
    <button type="button" className={START_TEST} onClick={start}><KeyWords n="play" t="Start test" /></button>
    <button type="button" className={SHOW_ME} onClick={show}><KeyWords n="eye" t="Show me how" /></button>
  </div>;
  const thumb = <i className="th" aria-hidden="true"><span className="on">{COUNTS.map(n => <span key={n}>{n}</span>)}</span></i>;
  const say = <span key="lead" className="says"><span className="more">A test of <b><span key={count} className={`qn ${moved ? 'roll' : ''}`}>{count}</span> questions</b>. </span>Choose a level, then press <b className="g">Start&nbsp;test</b>.<span className="more"> {hint}</span></span>;
  return (
    <div ref={root} className="mxdr" data-level-reel>
      {/* (it. 1250) Custom's words are shorter: on a tablet one line in place of two, and the drum went up. The others' stand under them, unseen: the same height */}
      <p className={`lead ${isOwn ? 'two' : ''}`}>{isOwn && <span className="contents" aria-hidden="true" inert>{say}</span>}{isOwn ? <span key="own" className="says">A test of <b>your own</b>, for one student.<span className="more"> You choose the questions, the points and the time.</span></span> : note ? <span key="note" className="says">{note}</span> : say}</p>
      <div className="stage">
        <div className="machine" tabIndex={0} role="group" aria-label="Level: the arrows up and down turn it">
          <div className="well">
            <div className="reel" /><div className="shade" />
            <div ref={dock} className="dk live">
              {isOwn ? ownFoot : <>{seen(options, timer, more && <div ref={seg} className="seg" role="radiogroup" aria-label="How many questions"
                onKeyDown={e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const k = Math.max(0, Math.min(2, at + d)); pick(COUNTS[k]); (e.currentTarget.querySelectorAll('button')[k] as HTMLElement).focus(); }}>
                {thumb}
                {COUNTS.map(n => <button key={n} type="button" role="radio" aria-checked={n === count} tabIndex={n === count ? 0 : -1} onClick={() => pick(n)}>{n}</button>)}
              </div>)}
              {keys(onStart, onShow)}</>}
            </div>
          </div>
          <div className="rail" />
        </div>
        {/* (never seen itself: the drum draws the other cards from it) */}
        <div ref={rest} hidden inert>{seen(plain?.options, plain?.timer, more && <div className="seg" style={{ '--at': 0 } as CSSProperties}>{thumb}{COUNTS.map((n, k) => <button key={n} type="button" role="radio" aria-checked={!k} tabIndex={-1}>{n}</button>)}</div>)}{keys()}</div>
        <div ref={hand} hidden inert>{ownFoot}</div>
        <p className="sr-only" aria-live="polite">{shields[level]?.label}. {shields[level]?.tag}. {shields[level]?.rest ?? `${count} questions`}</p>
        {last.length > 0 && <div className="hist" data-prob-history><span>Last results</span>{last.slice(0, 3).map(h => <div key={h.at}>{h.body}</div>)}</div>}
      </div>
    </div>
  );
}
