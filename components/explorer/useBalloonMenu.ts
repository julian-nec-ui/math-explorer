"use client";

// (refactor step E8, moved from ExplainBalloon.tsx as it was) The balloon's voice menu: how wide, up or down, where it stands; its hold; and the docked box
import { useEffect, useLayoutEffect, useRef, useState, type RefObject, type Dispatch, type SetStateAction } from 'react';
import { englishVoices, hush, useVoiceOnly } from './voice';
import { barsTop } from './balloonPlace';

export type UseBalloonMenuIn = {
  menu: boolean;
  setMenu: Dispatch<SetStateAction<boolean>>;
  menuHold: RefObject<(() => void) | null>;
  holdFor: (ms: number) => () => void;
  setVoice: Dispatch<SetStateAction<boolean>>;
  setVoices: Dispatch<SetStateAction<SpeechSynthesisVoice[]>>;
  boxRef: RefObject<HTMLDivElement | null>;
};

export function useBalloonMenu({ menu, setMenu, menuHold, holdFor, setVoice, setVoices, boxRef }: UseBalloonMenuIn) {
  // (Julian, it. 259) a click anywhere outside the menu (and its buttons) closes it, the voice as it was
  const menuBox = useRef<HTMLDivElement>(null);
  // (on a phone the menu opens upwards, right-aligned to its buttons: no wider than the room on their left)
  const [menuMaxW, setMenuMaxW] = useState(300);
  // (How to use, it. 281: the tour shows the menu opening upwards, as on a phone, on a bigger screen too)
  const [menuUp, setMenuUp] = useState(false);
  // (it. 288) no room under it — off the screen or under the tour bar: the menu opens upwards, on any screen
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuFlip, setMenuFlip] = useState(false);
  const [menuMaxH, setMenuMaxH] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!menu) { setMenuFlip(false); setMenuMaxH(null); return; }
    const el = menuRef.current;
    if (!el || menuFlip || menuUp) return;
    // (its full height, not as drawn now: it pops in, scaled down at first)
    const from = menuBox.current?.getBoundingClientRect().bottom ?? el.getBoundingClientRect().top;
    // (+12%: it pops in a little bigger than it ends)
    const bottom = from + 0.4 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) + el.offsetHeight * 1.12;
    const floor = Math.min(window.innerHeight, barsTop()) - 6;
    if (bottom <= floor) { setMenuMaxH(null); return; }
    // (it. 448) a short screen (phone landscape): no room above either — it opens on the side with more room,
    // as tall as that room (it scrolls)
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const top0 = menuBox.current?.getBoundingClientRect().top ?? 0;
    const roomUp = top0 + 3.4 * rem - 6, roomDown = floor - from - 0.4 * rem;
    if (el.offsetHeight * 1.12 <= roomUp || roomUp >= roomDown) { setMenuFlip(true); setMenuMaxH(el.offsetHeight * 1.12 <= roomUp ? null : Math.floor(roomUp / 1.12)); }
    else setMenuMaxH(Math.floor(roomDown / 1.12));
  }, [menu, menuFlip, menuUp]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!menuBox.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps
  // (the voice menu open holds the explanation until it closes)
  useEffect(() => {
    if (!menu) { menuHold.current?.(); menuHold.current = null; return; }
    menuHold.current = holdFor(Infinity);
  }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps
  // (nothing left over from an earlier page or explanation; silent when the page is hidden or left)
  useEffect(() => {
    hush();
    const onHide = () => { if (document.visibilityState === 'hidden') hush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', hush);
    return () => { hush(); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', hush); };
  }, []);
  // (How to use, it. 281) the tour really turns the voice off and on (the balloon's words aren't read again when it
  // comes back on) and opens / closes the voice menu; nothing is saved, the tour puts the voice back as it was
  useEffect(() => {
    const onVoice = (e: Event) => { const on = !!(e as CustomEvent<{ on: boolean }>).detail?.on; keepSize(); setVoice(on); if (!on) hush(); };
    const onMenu = (e: Event) => {
      const d = (e as CustomEvent<{ open: boolean; up?: boolean }>).detail;
      if (d?.open) { setVoices(englishVoices()); setMenuMaxW(Math.max(160, (menuBox.current?.getBoundingClientRect().left ?? 300) - 12)); }
      setMenuUp(!!d?.up);
      setMenu(!!d?.open);
    };
    window.addEventListener('mx-voice', onVoice);
    window.addEventListener('mx-voice-menu', onMenu);
    return () => { window.removeEventListener('mx-voice', onVoice); window.removeEventListener('mx-voice-menu', onMenu); };
  });
  const only = useVoiceOnly();
  const dockRef = useRef<HTMLDivElement>(null);
  // (the dock's own box: never `boxRef` — the balloon's placing, fitting and page-scrolling work on that one, and on a
  // fixed box they scrolled the page at every step while the wand scrolled it back)
  const dockBox = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<{ w: number; h: number } | null>(null);
  // (the size it has when the speaker or Aa changes what it shows: where the glide starts from)
  const keepSize = () => { const b = boxRef.current; sizeRef.current = b ? { w: b.offsetWidth, h: b.offsetHeight } : null; };
  return { keepSize, only, sizeRef, dockRef, dockBox, menuBox, setMenuMaxW, setMenuUp, menuRef, menuMaxW, menuMaxH, menuUp, menuFlip };
}
