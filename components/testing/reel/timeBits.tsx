'use client';
// (it. 1161) the timer on a level's card, the same for the five operations (TestSetup.tsx) and the subjects of middle and high school (probTry.tsx): its
// switch, its minutes, and what there is to say about the time (LevelReel.tsx puts it in the sentence above the drum)
import type { ReactElement, ReactNode } from 'react';
import SevenSeg from '../../math/SevenSeg';
import { gradeSuffix } from '../../roadmap/grades';
import { MAX_MINUTES, MIN_MINUTES } from '../useAdditionTest';
import { Stepper } from '../testUi';
import { ReelOption, SIGN } from './ReelOption';

const mmss = (sec: number) => `${Math.floor(sec / 60)} min${sec % 60 ? ` ${Math.round(sec % 60)} s` : ''}`;
export const timeWords = (on: boolean, minutes: number) => (on ? `${minutes} minute${minutes === 1 ? '' : 's'}` : 'No time limit');
export const TimerSwitch = ({ on, set }: { on: boolean; set: (on: boolean) => void }): ReactElement => <ReelOption name="Timer" value={on} set={set} of={[{ v: false, label: 'No time', sign: SIGN.free }, { v: true, label: 'Timer', sign: SIGN.clock }]} />;
// (it. 1166, Julian: "the timer has the level's colour") its card's own, `--tc`, or grey while the timer is off: `--dig` (dock.css); too little time is said in the sentence above, not by the colour
export const Minutes = ({ on, n, set }: { on: boolean; n: number; set: (n: number) => void }): ReactElement => (
  <div className="mins" inert={!on}>
    <Stepper label="One minute less" onClick={() => set(n - 1)} disabled={n <= MIN_MINUTES}>−</Stepper>
    <SevenSeg text={`${String(n).padStart(2, '0')}:00`} color="var(--dig)" label={`Time for the test: ${n} minute${n === 1 ? '' : 's'}`} />
    <Stepper label="One minute more" onClick={() => set(n + 1)} disabled={n >= MAX_MINUTES}>+</Stepper>
  </div>
);
// (it. 895) too little time (it can still be started); or the child's own pace: `avg`, the seconds the last tests of this level without a timer took
export const timeNote = ({ on, short, perQ, count, grade, avg }: { on: boolean; short: boolean; perQ: number; count: number; grade: number | null; avg: number | null }): ReactNode => (short
  ? <><b className="text-amber-300">Too little time.</b> Give it at least <b className="text-amber-300">{mmss(Math.round(count * perQ))}</b><span className="more"> for {count} questions{grade ? ` in ${grade}${gradeSuffix(grade)} Grade` : ''}, about {Math.round(perQ)} seconds each. You can still start</span>.</>
  : on && avg !== null ? <>Your own pace: about <b className="text-sky-300">{mmss(Math.max(1, Math.round(avg)))}</b>.<span className="more"> Try <b className="text-sky-300">{Math.ceil(avg / 60)} minute{Math.ceil(avg / 60) === 1 ? '' : 's'}</b>, then a little less each time.</span></> : undefined);
