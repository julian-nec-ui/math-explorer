"use client";

import { useRef, useEffect, useId, type ReactElement } from 'react';

// How to use (Julian, it. 269): the button that starts the tour (the tour itself — HowToUse.tsx — is loaded only when
// it is needed, it. 333)
// (it. 400, Julian: "o iconiță frumoasă") its icon: a pointing hand — the tour's own hand — in a cyan disc
export function HowToUseButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }): ReactElement {
  return (
    <button type="button" data-howto onClick={onClick} disabled={disabled} title="How this part works, with an example"
      className="group shrink-0 flex items-center gap-1.5 h-[2.1rem] pl-1 pr-3 max-[23.75rem]:pr-2 max-[23.75rem]:gap-1 max-[20.5rem]:pr-1.5 max-[20.5rem]:gap-0.5 max-[20.5rem]:text-[0.64rem] max-[20.5rem]:tracking-normal! rounded-full border border-cyan-500/50 bg-zinc-900/80 text-[0.7rem] font-black uppercase tracking-wider max-[23.75rem]:tracking-wide text-cyan-300 whitespace-nowrap cursor-pointer transition-[filter,translate] hover:brightness-125 hover:-translate-y-px active:translate-y-px disabled:opacity-40 disabled:cursor-default disabled:hover:translate-y-0">
      <span aria-hidden="true" className="w-[1.55rem] h-[1.55rem] rounded-full bg-linear-[180deg,#5eead4_0%,#06b6d4_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_1px_2px_rgba(0,0,0,0.5)] text-zinc-950 flex items-center justify-center">
        {/* (it. 411, Julian: "click în jos, o mică animație faină") under the pointer the finger taps — down, a ring spreading
            from its tip, back up — again and again */}
        {/* (it. 439, Julian: the hand bigger, the long finger as long as before) drawn 1.17× bigger, the finger 1.17× shorter in the drawing */}
        <svg viewBox="0 0 24 24" className="w-[1.16rem] h-[1.16rem] overflow-visible">
          <circle cx="10.6" cy="4.5" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.4" className="opacity-0 origin-center [transform-box:fill-box] group-hover:animate-[tapRing_0.8s_ease-out_infinite] group-disabled:animate-none!" />
          <g className="origin-[50%_90%] [transform-box:fill-box] group-hover:animate-[handTap_0.8s_cubic-bezier(0.34,1.5,0.5,1)_infinite] group-disabled:animate-none!"><path d="M9 4.45a1.6 1.6 0 0 1 3.2 0V10l.1-.05a1.6 1.6 0 0 1 2.2.9 1.6 1.6 0 0 1 2.3 1 1.6 1.6 0 0 1 2.4 1.3v3.6c0 3-2.2 5.25-5.3 5.25h-1.2c-1.7 0-3-.7-4-2L4.6 15.5a1.55 1.55 0 0 1 2.3-2.1L9 15.2z" fill="currentColor" /></g></svg>
      </span>
      {/* (it. 1168) the narrowest phones (320px): « How to », or it went on a row of its own, under the box of the keys */}
      <span>How to<span className="max-[22rem]:hidden"> use</span></span>
    </button>
  );
}

// (it. 400, Julian) Take a Tour: the whole app's common parts, once (tabs, wheels, digits, switches, step delay, the
// buttons, the voice, the modes) — How to use then shows each part with its example. A realistic key in #24a8a8: a
// gradient, light along its top, a shade under it; it lifts under the pointer and sinks in when pressed. Its icon: a
// compass
// (`compact`: by the title, where the tabs fill their own row — phone, tablet, held sideways. it. 416, Julian: on a phone
// (upright or sideways) a quarter bigger, its words on the LEFT of the compass; it. 417: the words a fifth smaller, on one
// line; the page hides them when a long title leaves no room)
// (it. 423, Julian: "să se vadă luminat și animat cât rulează turul") `touring`: during Take a Tour it stays lit above the
// dimmed page, its compass turning all the time — the treads rolling, the needle spinning, its glow on
export function TakeTourButton({ onClick, disabled, compact = false, touring = false }: { onClick: () => void; disabled: boolean; compact?: boolean; touring?: boolean }): ReactElement {
  const on = (hover: string, always: string) => (touring ? always : hover);
  // (it. 462) its own gradient id: the button is drawn twice (one copy hidden) — a shared id pointed at the hidden one
  const ringId = `ttRing${useId().replace(/:/g, '')}`;
  // (it. 555, Julian) under the mouse (a desktop: a pointer that can hover) the needle wanders left and right at random,
  // like a compass looking for its way — new angles (8–36°) and pauses each time; away from it, it swings back to north
  const needle = useRef<SVGGElement>(null);
  const wob = useRef<{ on: boolean; ang: number; a: Animation | null; t: number }>({ on: false, ang: 0, a: null, t: 0 });
  const wander = () => {
    const w = wob.current, el = needle.current;
    if (!w.on || !el) return;
    const next = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 28);
    w.a = el.animate([{ rotate: `${w.ang}deg` }, { rotate: `${next}deg` }], { duration: 380 + Math.random() * 520, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' });
    w.ang = next;
    w.a.onfinish = () => { w.t = window.setTimeout(wander, 60 + Math.random() * 220); };
  };
  const hoverIn = () => {
    if (wob.current.on || touring || disabled || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    wob.current.on = true;
    wander();
  };
  const hoverOut = () => {
    const w = wob.current, el = needle.current;
    if (!w.on) return;
    w.on = false;
    window.clearTimeout(w.t);
    el?.getAnimations().forEach(x => x.cancel()); // (every wander still running or held at its angle)
    el?.animate([{ rotate: `${w.ang}deg` }, { rotate: '8deg', offset: 0.6 }, { rotate: '0deg' }], { duration: 700, easing: 'cubic-bezier(0.34, 1.3, 0.5, 1)' });
    w.ang = 0;
  };
  useEffect(() => () => { window.clearTimeout(wob.current.t); }, []);
  useEffect(() => { if (touring) hoverOut(); });
  return (
    <button type="button" data-take-tour onClick={onClick} disabled={disabled} onPointerEnter={hoverIn} onPointerLeave={hoverOut} onMouseLeave={hoverOut} title="A tour of the whole app" aria-label="Take a tour"
      className={`group shrink-0 flex items-center h-[1.875rem] gap-1.5 pl-1 ${compact ? 'pr-3 phone:pl-0 phone:pr-1 phone:gap-2 phone:flex-row-reverse phone:h-[2.35rem] phone:text-[10.8px] phone:bg-transparent! phone:hover:brightness-100! phone:hover:shadow-none! phone:hover:text-[#3fa8a8]' : 'pr-3'} ${touring ? 'bg-transparent brightness-110 relative z-[36] disabled:opacity-100! disabled:cursor-default [transition:filter_150ms,box-shadow_150ms,background-color_150ms]' : 'bg-zinc-900/80 cursor-pointer hover:brightness-125 hover:shadow-[0_3px_0_rgba(0,0,0,0.6),0_5px_12px_rgba(36,168,168,0.45)] disabled:opacity-40 disabled:cursor-default disabled:hover:shadow-none disabled:hover:brightness-100 [transition:filter_150ms,box-shadow_150ms,background-color_700ms_ease-in-out]'} rounded-full border border-transparent text-[11px] font-black uppercase tracking-wider text-[#5fdcdc] whitespace-nowrap`}>
      {/* (it. 563, Julian) a phone (compact): no background of its own, no lift and no 3D shade under the finger — only its
          words a little darker and the compass turning; nothing of it can reach Log out */}
      {/* (it. 427, Julian) once pressed for the tour it stays put: no lift, no press-down, no hover shade or pill edge — only lit a little. (it. 413) no edge line; its shade (under it, teal glow) comes as it lifts under the pointer */}
      {/* (it. 402, Julian: "în ton cu How to use … fără background") dark like How to use, the #24a8a8 only in its edge,
          its shade, its words and its disc */}
      {/* (it. 410, Julian: "un negru frumos, metalic") the disc: metallic black, lit from above; it. 422: 15% bigger, a
          deeper shade under it and a teal glow (stronger under the pointer) */}
      <span aria-hidden="true" className={`${compact ? 'phone:w-[1.98rem] phone:h-[1.98rem]' : ''} w-[1.58rem] h-[1.58rem] -my-0.5 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#6a7077_0%,#2c2f34_45%,#0b0c0e_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-2px_3px_rgba(0,0,0,0.85),0_2px_3px_rgba(0,0,0,0.7),0_4px_10px_rgba(0,0,0,0.45),0_0_8px_rgba(36,168,168,0.35)] ring-1 ring-[#24a8a8]/60 transition-[box-shadow] duration-200 ${touring ? 'shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_3px_rgba(0,0,0,0.85),0_3px_4px_rgba(0,0,0,0.7),0_6px_14px_rgba(0,0,0,0.5),0_0_12px_rgba(36,168,168,0.6)]!' : `group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-2px_3px_rgba(0,0,0,0.85),0_3px_4px_rgba(0,0,0,0.7),0_6px_14px_rgba(0,0,0,0.5),0_0_12px_rgba(36,168,168,0.6)] ${compact ? 'phone:group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-2px_3px_rgba(0,0,0,0.85),0_2px_3px_rgba(0,0,0,0.7),0_4px_10px_rgba(0,0,0,0.45),0_0_8px_rgba(36,168,168,0.35)]!' : ''}`} flex items-center justify-center`}>
        {/* (it. 403, Julian: "să dăm impresia de a merge") under the pointer: tread marks round its rim, turning, and the needle
            swinging as if it looked for the way; away from it: back to still (the marks fade out) */}
        <svg viewBox="0 0 24 24" className={`w-[1.21rem] h-[1.21rem] ${compact ? 'phone:w-[1.51rem] phone:h-[1.51rem]' : ''} overflow-visible`}>
          {/* (it. 407, Julian) the dark ring bigger and bolder, the needle twice as big */}
          <defs>
            <linearGradient id={ringId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9c0c6" /><stop offset="0.45" stopColor="#4b5056" /><stop offset="1" stopColor="#1b1d20" /></linearGradient>
          </defs>
          {/* (it. 410) the ring: metallic, out near the rim — room between it and the needle's tips */}
          <circle cx="12" cy="12" r="11.1" fill="none" stroke={`url(#${ringId})`} strokeWidth="1.8" className={`transition-[stroke-width] duration-300 ${touring ? '[stroke-width:2.3]' : 'group-hover:[stroke-width:2.3]'}`} />
          <g className={`transition-opacity duration-300 origin-center [transform-box:view-box] ${on('opacity-0 group-hover:opacity-100 group-disabled:opacity-0! group-hover:animate-[spin_8s_linear_infinite]', 'opacity-100 animate-[spin_8s_linear_infinite]')}`}>
            {/* (it. 404, Julian: "ca un fel de tire grooves") the rim's marks like a tyre's tread: 18 chunky blocks, every other
                one leaning the other way — a V tread, rolling */}
            {/* (it. 406, Julian: "mai accentuate") bigger and deeper: 16 blocks reaching further in, darker, leaning ±36° */}
            {Array.from({ length: 16 }, (_, i) => <rect key={i} x="10.9" y="-2.6" width="2.2" height="2.9" rx="0.5" fill="#8d959c" transform={`rotate(${i * 22.5} 12 12) translate(12 -1.15) skewX(${i % 2 ? 36 : -36}) translate(-12 1.15)`} />)}
          </g>
          <g ref={needle} className={`origin-center [transform-box:view-box] ${touring ? 'animate-[needleDrift_9s_ease-in-out_infinite]' : ''}`}>
            {/* (it. 459, Julian) still, it points north–south: red up, the other half silver white (it. 460: the turquoise was lost by the teal ring); the needle
                and the pin move only while the tour runs (after it, nothing moves) */}
            <g transform="translate(12 12) scale(1.85) rotate(-45) translate(-12 -12)">
              {/* (it. 408, Julian) the same length, a wider base; a clear red and blue on the teal. (it. 409) the base wider still —
                  reaching out past the white pin — and the ring round it #ffffeb */}
              <path d="M15.6 8.4 13.9 13.9 8.4 15.6 10.1 10.1z" fill="#f4f6f8" stroke="#c9ced3" strokeWidth="0.3" strokeLinejoin="round" />
              <path d="M15.6 8.4 13.9 13.9 10.1 10.1z" fill="#ff2e2e" stroke="#c9ced3" strokeWidth="0.3" strokeLinejoin="round" />
            </g>
          </g>
          {/* (it. 457, Julian: "să nu atragem atenția prea mult") all of it slower and calm: the tread turns once in 8 s, the
              needle turns slowly round and settles on north, no sudden spins (needleDrift, 9 s), the pin breathes every 3 s */}
          {/* (it. 405, Julian: "să animăm și busola din centru") the needle spins round, overshoots and settles on north, again
              and again; its pin pulses */}
          <circle cx="12" cy="12" r="4.2" fill="#d4a017" stroke="#1b1d20" strokeWidth="0.6" className={`origin-center [transform-box:fill-box] ${touring ? 'animate-[pinPulse_3s_ease-in-out_infinite]' : ''}`} /> {/* (it. 462: plain colours, no gradient id — a gradient referenced by id failed where the other copy of the button is hidden, and the pivot showed see-through) */}
          <circle cx="10.9" cy="10.8" r="1.6" fill="#ffe9a3" opacity="0.85" pointerEvents="none" />
        </svg>
      </span>
      {/* (it. 424, Julian) during the tour its words slide into the compass — towards it, narrowing to nothing — and only
          the turning compass is left; afterwards they slide back out. (it. 426) The button keeps its width, so the compass never
          moves: the words slide into it (right→left; on phone, where they sit left of it, left→right) and back out */}
      <span data-tour-words className="grid transition-opacity duration-700 ease-in-out" style={{ opacity: touring ? 0 : 1 }}>
        <span className="min-w-0 overflow-hidden">
          <span data-tour-label className={`${compact ? 'flex gap-[0.3em] leading-none' : 'block'} w-max transition-transform duration-700 ease-in-out ${touring ? `-translate-x-full ${compact ? 'phone:translate-x-full' : ''}` : ''}`}>{compact ? <><span>Take a</span><span>tour</span></> : 'Take a tour'}</span>
        </span>
      </span>
    </button>
  );
}
