// (it. 1181, moved out of WriteBoard.tsx) « ? »: Write it shows itself (what it does and says: demo.ts), the child's page put aside meanwhile
import { useCallback, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { writeCtl, type WriteOp } from './ctl';
import { demo } from './demo';
import type { useTeller } from './say';

/** the part, where the hand is, whether it presses */
export type Show = { part: number; hand: [number, number] | null; down: boolean };
type With = { playing: RefObject<number>; setShow: Dispatch<SetStateAction<Show | null>>; setLit: (n: number | null) => void; root: RefObject<HTMLElement | null>; op: WriteOp; /** (it. 1216) */ pairs: boolean } & Pick<ReturnType<typeof useTeller>, 'tell' | 'stop'>;
export function useWriteShow({ playing, setShow, setLit, root, op, pairs, tell, stop }: With): { endShow: () => void; play: (part?: number) => Promise<void> } {
  const endShow = useCallback(() => { if (!playing.current) return; playing.current = 0; setShow(null); setLit(null); stop(); writeCtl.now?.end(); }, [playing, setShow, setLit, stop]);
  const play = async (part = 0) => {
    endShow(); const c = writeCtl.now, el = root.current, all = demo(op); if (!c || !el || !all[part]) return;
    const me = Date.now(), on = () => playing.current === me; playing.current = me; stop(); setLit(null); c.begin();
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
    for (let n = part; n < all.length; n++) {
    setShow({ part: n, hand: null, down: false }); if (n > part) { c.end(); c.begin(); setLit(null); }
    await all[n].first?.(c);
    for (const s of all[n].steps.filter(s => !s.pairs || pairs)) {
      if (!on()) return;
      const here = new Map(s.at.map(a => { let go = () => {}; const at = new Promise<void>(r => { go = r; }); return [a, { at, go }] as const; }));
      const said = tell(s.say, s.at.map(a => [a.word, () => here.get(a)!.go()]));
      for (const a of s.at) {
        await here.get(a)!.at; if (!on()) return;
        const box = el.getBoundingClientRect(), r = el.querySelector(a.el)?.getBoundingClientRect(); if (!r) continue;
        setShow({ part: n, hand: [r.left - box.left + r.width * (a.fx ?? 0.5), r.top - box.top + r.height * (a.fy ?? 0.55)], down: false });
        await wait(620); if (!on()) return;
        if (a.light !== undefined) setLit(a.light);
        if (a.tap) { setShow(o => o && { ...o, down: true }); await wait(230); if (!on()) return; setShow(o => o && { ...o, down: false }); }
        a.does?.(c);
      }
      // (with nothing to point at, it is done while it is said)
      if (s.at.length) await said; if (!on()) return; const done = Promise.resolve(s.act?.(c));
      await said; await done; if (!on()) return; setShow(o => o && { ...o, hand: null });
      for (let i = 0; s.until && !s.until(c) && i < 60; i++) { await wait(150); if (!on()) return; }
      await wait(350);
    }
    await wait(500); if (!on()) return;
    }
    endShow();
  };
  return { endShow, play };
}
