// (it. 1013, Julian: "the animation in step with the voice, one word behind at most") what a board does, tied to the words
// of its sentence: each cue waits until the voice reaches its word — not a number of milliseconds. The voice off: the
// words go by at the reading hand's pace (WandPointer). Held while paused; at once while « / » seeks
import { explainVoiceOn } from '../math/explain';
import { pauseState, seek } from '../math/timing';
import { getSaid, playing, sentences } from './voice';

/** the word to wait for (looked for after the cue before it), and what happens then */
export type Cue = [word: string, act: () => void];
/** (WandPointer) a word's time with the voice off */
export const READ_MS = 380;
const bare = (w: string) => w.replace(/^[("“]+|[).,;:!?…"”]+$/g, '');
const norm = (t: string) => t.replace(/\s+/g, ' ').trim();

/** (`voiced`: whether these words are read aloud; the drawing board says its own, it. 1144) */
export async function runCues(text: string, cues: Cue[], alive: () => boolean, voiced: () => boolean = explainVoiceOn): Promise<void> {
  const S = sentences(text).map(norm);
  const all = S.flatMap((t, s) => t.split(' ').map((w, i) => ({ s, i, w: bare(w) })));
  const now = () => performance.now();
  let from = 0, last = now(), spent = 0, silent = 0;
  const reached = (g: number): boolean => {
    const t = now(), dt = t - last;
    last = t;
    if (pauseState.paused) return false;
    spent += dt;
    if (!voiced()) return spent >= g * READ_MS;
    const { text: said, prog } = getSaid(), at = prog ? S.indexOf(norm(said)) : -1, c = all[g];
    if (prog && at >= 0) { silent = 0; return at > c.s || (at === c.s && prog.w >= c.i); }
    // (the voice stopped, or never came: nothing stays waiting)
    silent = playing ? 0 : silent + dt;
    return silent > 1500 || spent > 40000;
  };
  for (const [word, act] of cues) {
    let g = all.findIndex((x, i) => i >= from && (word.length > 1 ? x.w.toLowerCase() === word.toLowerCase() : x.w === word));
    if (g < 0) g = Math.min(from, all.length - 1); else from = g + 1;
    while (alive() && !seek.active && !reached(g)) await new Promise<void>(r => { window.setTimeout(r, 30); });
    if (!alive()) return;
    act();
  }
}

/** several things at the same word */
export const all = (...f: (() => void)[]) => () => f.forEach(x => x());
