'use client';
// (it. 1151, Julian) Testing, before the test: the four levels on a drum that turns like a slot machine, from above (drum.ts). (it. 1153,
// Julian) everything on the level's own card: how many questions (10, 15, 20, from middle school up), the test's choices and the two keys
// (`.dk.live`: these are the real ones, in the card that stands in front; the cards that turn carry a picture of them, drawn by drum.ts)
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { KeyIcon, KeyWords } from '../../ui/KeyIcon';
import { SHOW_ME, START_TEST } from '../testUi';
import { makeDrum, type Drum, type DrumLevel } from './drum';
import { useCountSlide } from './useCountSlide';
import { REEL_WORDS, type ReelShield } from './reelWords';
import './reel.css';

export const COUNTS = [10, 15, 20] as const;
const TAGS = ['First steps', 'Find your way', 'Full speed', 'The top of it'], ICONS = ['sprout', 'compass', 'rocket', 'crown'];
export const shieldsFrom = (w: readonly ReelShield[], levels: readonly { label: string; color: string }[]): DrumLevel[] => levels.map((l, i) => ({ label: l.label, color: l.color, icon: ICONS[i], tag: TAGS[i], say: w[i].say, k: w[i].k }));
/** The shields of a subject */
export const shieldsOf = (op: string, levels: readonly { label: string; color: string }[]): DrumLevel[] => shieldsFrom(REEL_WORDS[op], levels);

type Props = {
  shields: DrumLevel[]; level: number; onLevel: (n: number) => void; count: number; onCount: (n: number) => void;
  /** more than 10 questions can be picked (from middle school up) */
  more: boolean; time?: string; hint: string; spin: boolean; onStart: () => void; onShow: () => void; last?: readonly { at: number; body: ReactNode }[];
  /** the test's own choices, above the keys; `fitKey`: changes when they take more room, or less */
  options?: ReactNode; fitKey?: string;
  /** the timer: its two keys (drawn with the class they are given), the minutes; `note`: what there is to say about the time, in the sentence above */
  timer?: { on: boolean; tray: (className: string) => ReactNode; control: ReactNode }; note?: ReactNode;
};
export function LevelReel({ shields, level, onLevel, count, onCount, more, time = 'No time limit', hint, spin, onStart, onShow, last = [], options, fitKey = '', timer, note }: Props): ReactElement {
  const root = useRef<HTMLDivElement>(null), dock = useRef<HTMLDivElement>(null), drum = useRef<Drum | null>(null);
  // (what the drum tells, and the numbers it starts with: read when it needs them)
  const now = useRef({ onLevel, count, level, spin });
  useEffect(() => { now.current = { onLevel, count, level, spin }; });
  const [moved, setMoved] = useState(false);
  // (it turns round on coming in, not when a choice of the test changes the shields)
  const came = useRef(shields);
  useLayoutEffect(() => {
    if (!root.current || !dock.current) return;
    const d = drum.current = makeDrum({ root: root.current, dock: dock.current, levels: shields, at: now.current.level, count: now.current.count, elem: !more, time, intro: now.current.spin && came.current === shields, onLevel: n => now.current.onLevel(n) });
    return () => { d.stop(); drum.current = null; };
  }, [shields, more]); // eslint-disable-line react-hooks/exhaustive-deps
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
  return (
    <div ref={root} className="mxdr" data-level-reel>
      <p className="lead">{note ? <span key="note" className="says">{note}</span> : <span key="lead" className="says"><span className="more">A test of <b><span key={count} className={`qn ${moved ? 'roll' : ''}`}>{count}</span> questions</b>. </span>Choose a level, then press <b className="g">Start&nbsp;test</b>.<span className="more"> {hint}</span></span>}</p>
      <div className="stage">
        <div className="machine" tabIndex={0} role="group" aria-label="Level: the arrows up and down turn it">
          <div className="well">
            <div className="reel" /><div className="shade" />
            <div ref={dock} className="dk live">
              {options && <div className="opts">{options}{timer?.tray('chip')}</div>}
              {(more || timer) && <div className={`qs ${timer?.on ? 'timed' : ''}`}>
                {/* (a phone: the minutes come in the place of the word, which goes) */}
                <span className="lab"><span className="ql"><KeyIcon n="list" />{more ? 'Questions' : `${count} questions`}</span>{timer?.control}</span>
                {more && <div ref={seg} className="seg" role="radiogroup" aria-label="How many questions"
                  onKeyDown={e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const k = Math.max(0, Math.min(2, at + d)); pick(COUNTS[k]); (e.currentTarget.querySelectorAll('button')[k] as HTMLElement).focus(); }}>
                  <i className="th" aria-hidden="true"><span className="on">{COUNTS.map(n => <span key={n}>{n}</span>)}</span></i>
                  {COUNTS.map(n => <button key={n} type="button" role="radio" aria-checked={n === count} tabIndex={n === count ? 0 : -1} onClick={() => pick(n)}>{n}</button>)}
                </div>}
                {/* (elsewhere: the timer's two keys go to the left, and the minutes come in at their right) */}
                {timer && <div className="tmr">{timer.tray('')}<span className="room">{timer.control}</span></div>}
              </div>}
              <div className="keys">
                <button type="button" className={START_TEST} onClick={onStart}><KeyWords n="play" t="Start test" /></button>
                <button type="button" className={SHOW_ME} onClick={onShow}><KeyWords n="eye" t="Show me how" /></button>
              </div>
            </div>
          </div>
          <div className="rail" />
        </div>
        <p className="sr-only" aria-live="polite">{shields[level]?.label}. {shields[level]?.tag}. {count} questions</p>
        {last.length > 0 && <div className="hist" data-prob-history><span>Last results</span>{last.slice(0, 3).map(h => <div key={h.at}>{h.body}</div>)}</div>}
      </div>
    </div>
  );
}
