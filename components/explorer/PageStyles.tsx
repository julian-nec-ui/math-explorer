"use client";

import type { ReactElement } from 'react';
import { RESULT_GRADIENT } from './StepsWindow';

// The page's own CSS (keyframes of the boards' animations, the steps window's scrollbar) and the SVG gradients the
// arrows use
export function PageStyles(): ReactElement {
  return (
    <>
      <style>{`
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.3); }
          70% { opacity: 1; transform: scale(1.1); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeOut {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(0.5); }
        }
        @keyframes carryFlight {
          0% { transform: translate(0, 0) scale(1); animation-timing-function: ease-in-out; }
          40% { transform: translate(var(--tx), 0) scale(1); animation-timing-function: linear; }
          100% { transform: translate(var(--tx), var(--ty)) scale(1.4); }
        }
        @keyframes rollUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes rollDown {
          from { transform: translateY(-100%); }
          to { transform: translateY(0); }
        }
        .animate-roll-up { animation: rollUp 0.16s cubic-bezier(0.2, 0.8, 0.3, 1.2); }
        .animate-roll-down { animation: rollDown 0.16s cubic-bezier(0.2, 0.8, 0.3, 1.2); }
        .animate-pop-in { animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        /* The test frame (Julian): the same pop as popIn, but slower and softer — it grows out gently, overshoots only a
           little and settles calmly */
        @keyframes testIn {
          0% { opacity: 0; transform: scale(0.3); animation-timing-function: cubic-bezier(0.42, 0, 0.3, 1); }
          72% { opacity: 1; transform: scale(1.025); animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
          100% { opacity: 1; transform: scale(1); }
        }
        /* (it. 341, Julian: Lessons / Testing came in too suddenly) it starts slowly (ease-in-out, was ease-out: half of the
           growth in the first ~150ms), 1.8s (was 1.5s); the small overshoot and the settling as before */
        .animate-test-in { animation: testIn 1.8s forwards; }
        /* (it. 556, Julian) Testing comes in from the right, sliding left (Lessons keeps growing out, testIn) */
        @keyframes testFromRight { from { opacity: 0; transform: translateX(45%); } 60% { opacity: 1; } to { opacity: 1; transform: none; } }
        .animate-test-from-right { animation: testFromRight 1.5s cubic-bezier(0.45, 0, 0.25, 1) forwards; }
        /* (it. 344) Voice only: the speaker's waves while it speaks */
        @keyframes voiceWave { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
        /* (it. 348) a thing just counted in a lesson's picture: a short pulse */
        @keyframes countPulse { 0% { scale: 1; } 40% { scale: 1.18; } 100% { scale: 1; } }
        /* (it. 350) the balloon's new content after Aa, while the balloon glides to its new size */
        @keyframes fadeSlow { from { opacity: 0; } to { opacity: 1; } }
        /* (it. 367) Probability: the balls shaken in the bag before one is picked */
        /* (it. 372) Probabilities' board: another problem comes in gently */
        /* (it. 392) One colour: the fraction's place opening beside the bag, and a fraction sliding in from the bag */
        @keyframes slotOpen { from { grid-template-columns: 0fr; } to { grid-template-columns: 1fr; } }
        /* (it. 411) How to use's finger tapping, and the ring from its tip; it. 421: quicker, with a little wiggle */
        @keyframes handTap { 0%, 100% { translate: 0 -1.6px; scale: 1; rotate: -6deg; } 28% { translate: 0 1.6px; scale: 0.86; rotate: 0deg; } 40% { translate: 0 1.6px; scale: 0.86; rotate: 0deg; } 65% { translate: 0 -2px; scale: 1.06; rotate: 7deg; } 82% { translate: 0 -1.2px; scale: 1; rotate: -3deg; } }
        @keyframes tapRing { 0%, 26% { opacity: 0; scale: 0.3; } 32% { opacity: 0.95; scale: 0.5; } 100% { opacity: 0; scale: 2.1; } }
        /* (it. 405) …spinning round, overshooting, settling on north; its pin pulsing */
        @keyframes needleSpin { 0% { rotate: 0deg; } 38% { rotate: 600deg; } 55% { rotate: 750deg; } 68% { rotate: 705deg; } 80% { rotate: 730deg; } 90% { rotate: 716deg; } 100% { rotate: 720deg; } }
        @keyframes needleDrift { 0%, 12% { rotate: 0deg; } 62%, 100% { rotate: 360deg; } }
        @keyframes pinPulse { 0%, 100% { scale: 1; } 50% { scale: 1.1; } }
        @keyframes ansGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,239,143,0); } 50% { box-shadow: 0 0 0 3px rgba(239,239,143,0.55), 0 0 18px rgba(239,239,143,0.35); } }
        @keyframes fracSlide { from { opacity: 0; translate: -1.8rem 0; } to { opacity: 1; translate: 0 0; } }
        @keyframes probIn { from { opacity: 0; translate: 0 0.6rem; } to { opacity: 1; translate: 0 0; } }
        @keyframes ballShake { 0%, 100% { translate: 0 0; } 25% { translate: -2px -3px; } 50% { translate: 1px -1px; } 75% { translate: 2px 1px; } }
        /* (it. 382) Voice only's equalizer: a bar going up and down */
        @keyframes voiceBtnRing { 0%, 100% { box-shadow: 0 0 0 0 rgba(34,211,238,0); } 50% { box-shadow: 0 0 0 4px rgba(34,211,238,0.4), 0 0 12px rgba(34,211,238,0.35); } }
        @keyframes awayPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(74,222,128,0); } 50% { box-shadow: 0 0 0 5px rgba(74,222,128,0.45), 0 0 14px rgba(74,222,128,0.4); } }
        html[data-away] button[title="Go on from here"], html[data-away] [role="group"][aria-label="How to use"] button[aria-label="Resume"], html[data-away] [data-demo-play] { animation: awayPulse 1.4s ease-in-out infinite; }
        @keyframes eqBar { 0% { transform: scaleY(0.18); } 35% { transform: scaleY(0.75); } 60% { transform: scaleY(0.4); } 100% { transform: scaleY(1); } }
        @keyframes voiceRing { from { opacity: 0.8; transform: scale(1); } to { opacity: 0; transform: scale(1.45); } }
        /* (it. 329) another operation in Lessons / Testing: the frame slides in from the side of the tab chosen, in step
           with the title and the board (0.8s, the same curve) */
        /* (it. 334) from a little visible (0.15), not from nothing: the old frame is gone at once, so the page doesn't
           flash empty */
        @keyframes frameFromLeft { from { opacity: 0.15; translate: -2.5rem 0; } }
        @keyframes frameFromRight { from { opacity: 0.15; translate: 2.5rem 0; } }
        /* (it. 336, Julian: it started too suddenly) eased in AND out: it starts slowly, glides, and settles; 1.5s */
        .animate-frame-from-left { animation: frameFromLeft 1.5s cubic-bezier(0.45, 0, 0.25, 1) backwards; }
        .animate-frame-from-right { animation: frameFromRight 1.5s cubic-bezier(0.45, 0, 0.25, 1) backwards; }
        /* (it. 334, Julian: "a bit abrupt") slower — 1.2s — and a gentler start (ease-out cubic, not quint), the title with it */
        /* …and back to learning (Julian): it closes from the left towards the right (its left edge slides over to the
           right one; clipped, so the text isn't squeezed) while it fades out */
        @keyframes testOut {
          from { opacity: 1; clip-path: inset(0 0 0 0 round var(--test-r)); }
          to { opacity: 0; clip-path: inset(0 0 0 100% round var(--test-r)); }
        }
        /* Learning coming back (Julian; see MathExplorer \`entering\`): once the test frame is half closed, each part slides in
           slowly from its side and fades in. Only \`from\`: they end on their own look (Pause stays dimmed when disabled) */
        @keyframes enterFromLeft { from { opacity: 0; transform: translateX(-2.5rem); } }
        @keyframes enterFromRight { from { opacity: 0; transform: translateX(2.5rem); } }
        [data-entering] [data-enter-dir="l"] { animation: enterFromLeft 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.75s both; }
        [data-entering] [data-enter-dir="r"] { animation: enterFromRight 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.75s both; }
        @keyframes enterFade { from { opacity: 0; } }
        /* (Julian, it. 291) the balloon's words turn green as they are said — the whole word, one plain metallic green, no
           underline, no gradient — and stay green (cumulative) */
        .say-w { transition: color 0.2s ease-out; }
        .say-w.said, .say-w.saying { color: #4ade80; }
        /* (Julian, it. 280) Another operation tab chosen (see MathExplorer opEnter: data-op-enter on the panel for 1.6s):
           the board comes down from above and fades in, its numbers drop in after it with a small bounce (N1, then N2),
           the operation sign spins in and settles, and in division CLASSIC, EQUAL DECIMALS, then REMAINDER / DECIMALS
           slide down one after the other. Only \`from\` / \`backwards\`: each part ends on its own look. \`translate\`,
           \`scale\`, \`rotate\`: not \`transform\`, which the boards use for their own scale */
        @keyframes opBoardIn { from { opacity: 0; translate: 0 -1.5rem; } }
        /* (it. 319) the operation's name, in step with the board: slides in from the side of the tab chosen, fading in */
        /* (it. 321, Lessons) a number line's move: the arrow grows from where it starts */
        /* (it. 322, Try it) a wrong digit: its box shakes */
        @keyframes shakeX { 0%, 100% { translate: 0 0; } 20% { translate: -0.25rem 0; } 40% { translate: 0.25rem 0; } 60% { translate: -0.18rem 0; } 80% { translate: 0.12rem 0; } }
        @keyframes growX { from { scale: 0 1; opacity: 0.3; } }
        .animate-grow-x { animation: growX 0.9s cubic-bezier(0.65, 0, 0.35, 1) 0.25s backwards; }
        @keyframes titleFromLeft { from { opacity: 0; translate: -4rem 0; } }
        @keyframes titleFromRight { from { opacity: 0; translate: 4rem 0; } }
        .animate-title-from-left { animation: titleFromLeft 0.8s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        .animate-title-from-right { animation: titleFromRight 0.8s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        /* (it. 334) in Lessons / Testing the title goes as slowly as the frame */
        [data-framed] .animate-title-from-left, [data-framed] .animate-title-from-right { animation-duration: 1.5s; animation-timing-function: cubic-bezier(0.45, 0, 0.25, 1); }
        [data-framed] .animate-title-to-left, [data-framed] .animate-title-to-right { animation-duration: 0.9s; }
        /* (it. 320) …while the old name leaves to the other side, fading out */
        @keyframes titleToLeft { to { opacity: 0; translate: -4rem 0; } }
        @keyframes titleToRight { to { opacity: 0; translate: 4rem 0; } }
        .animate-title-to-left { animation: titleToLeft 0.6s cubic-bezier(0.45, 0, 0.55, 1) forwards; }
        .animate-title-to-right { animation: titleToRight 0.6s cubic-bezier(0.45, 0, 0.55, 1) forwards; }
        @keyframes opDigitIn { 0% { opacity: 0; translate: 0 -1.75rem; scale: 0.7; } 60% { opacity: 1; translate: 0 0.2rem; scale: 1.06; } 80% { translate: 0 -0.06rem; scale: 0.98; } 100% { opacity: 1; translate: 0 0; scale: 1; } }
        /* (Julian, it. 282) each operation's sign comes in its own way, calmly (no overshoot), fading in all the way to its
           place: + a quarter turn; − from the left; × from above; ÷ from below; fractions' + grows out of its middle */
        @keyframes opSignTurn { from { opacity: 0; rotate: -90deg; scale: 0.7; } }
        @keyframes opSignLeft { from { opacity: 0; translate: -1.75rem 0; } }
        @keyframes opSignTop { from { opacity: 0; translate: 0 -1.75rem; } }
        @keyframes opSignBottom { from { opacity: 0; translate: 0 1.75rem; } }
        @keyframes opSignGrow { from { opacity: 0; scale: 0.25; } }
        @keyframes opFadeIn { from { opacity: 0; } }
        @keyframes opDropIn { from { opacity: 0; translate: 0 -1.25rem; clip-path: inset(0 0 100% 0 round 0.5rem); } to { opacity: 1; translate: 0 0; clip-path: inset(0 0 0 0 round 0.5rem); } }
        [data-op-enter] [data-op-board] { animation: opBoardIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        /* (it. 542, Julian: always the same way was monotonous) each operation's board comes its own way, same 0.8s, eased
           in: Addition from the left, Subtraction from above, Multiplication from the right, Division down the diagonal
           from the top-left, Fractions from the top-right, Probabilities from below */
        @keyframes opBoardL { from { opacity: 0; translate: -6rem 0; } }
        @keyframes opBoardT { from { opacity: 0; translate: 0 -3.5rem; } }
        @keyframes opBoardR { from { opacity: 0; translate: 6rem 0; } }
        @keyframes opBoardTL { from { opacity: 0; translate: -4.5rem -3rem; } }
        @keyframes opBoardTR { from { opacity: 0; translate: 4.5rem -3rem; } }
        @keyframes opBoardB { from { opacity: 0; translate: 0 3.5rem; } }
        [data-op-enter] [data-op-board] { animation-timing-function: cubic-bezier(0.5, 0, 0.25, 1); }
        [data-op-enter][data-op-now="addition"] [data-op-board] { animation-name: opBoardL; }
        [data-op-enter][data-op-now="subtraction"] [data-op-board] { animation-name: opBoardT; }
        [data-op-enter][data-op-now="multiplication"] [data-op-board] { animation-name: opBoardR; }
        [data-op-enter][data-op-now="division"] [data-op-board] { animation-name: opBoardTL; }
        [data-op-enter][data-op-now="fractions"] [data-op-board] { animation-name: opBoardTR; }
        [data-op-enter][data-op-now="probability"] [data-op-board] { animation-name: opBoardB; }
        [data-op-enter] [data-op-digit] { animation: opDigitIn 0.75s cubic-bezier(0.33, 0, 0.2, 1) 0.2s backwards; }
        [data-op-enter] [data-op-digit="2"] { animation-delay: 0.38s; }
        [data-op-enter] [data-op-icon] { animation: opSignTurn 1s cubic-bezier(0.4, 0, 0.2, 1) 0.5s backwards; }
        [data-op-enter] [data-op-icon="subtraction"] { animation-name: opSignLeft; }
        [data-op-enter] [data-op-icon="multiplication"] { animation-name: opSignTop; }
        [data-op-enter] [data-op-icon="division"] { animation-name: opSignBottom; }
        [data-op-enter] [data-op-icon="fractions"] { animation-name: opSignGrow; }
        [data-op-enter] [data-drum-real] { animation: opFadeIn 0.8s ease-out backwards; }
        [data-op-enter] [data-op-drop] { animation: opDropIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) calc(0.3s + var(--d, 0) * 0.18s) backwards; }
        /* (Julian) the elapsed time and the switches after Learning ↔ Testing: one after the other (see ControlsColumn cascade) */
        /* (Julian) the explanation balloon in Learning: it grows slowly out of its pointer (see ExplainBalloon) */
        @keyframes sayIn { from { opacity: 0; scale: 0.35; } 60% { opacity: 1; } to { opacity: 1; scale: 1; } }
        .animate-say-in { animation: sayIn 1.1s cubic-bezier(0.34, 1.25, 0.5, 1) both; }
        /* (it. 482, Julian: "it comes down too fast") the first balloon of an explanation comes with the band's glide and the
           times table's rise: the same 0.9s and easing, a little later, sliding down into its place */
        @keyframes sayGlide { from { opacity: 0; translate: 0 -1.5rem; scale: 0.85; } to { opacity: 1; translate: 0 0; scale: 1; } }
        html[data-explain-start] .animate-say-in { animation: sayGlide 0.9s cubic-bezier(0.65, 0, 0.35, 1) 0.3s both; }
        .animate-cascade-in { animation: enterFromLeft 0.75s cubic-bezier(0.22, 1, 0.36, 1) both; }
        /* the test's answer boxes: their own blinking cursor (Julian: 90% of the box's height) */
        @keyframes caretBlink { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }
        .animate-caret { animation: caretBlink 1.06s infinite; }
        /* (Julian, float tests) the 0s the shorter number can get: their dashed boxes come in, glow while empty, a 0 written pops in */
        @keyframes zeroIn { 0% { opacity: 0; transform: scale(0.4); } 60% { opacity: 1; transform: scale(1.18); } 100% { opacity: 1; transform: scale(1); } }
        .animate-zero-in { animation: zeroIn 0.6s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
        @keyframes zeroGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(203, 225, 231, 0); } 50% { box-shadow: 0 0 0.3em 0.03em rgba(203, 225, 231, 0.5); } }
        .animate-zero-glow { animation: zeroGlow 1.6s ease-in-out infinite; }
        @keyframes zeroPop { 0% { transform: scale(1.5); color: #fcd34d; } 100% { transform: scale(1); } }
        .animate-zero-pop { animation: zeroPop 0.45s cubic-bezier(0.3, 1.4, 0.5, 1); }
        /* (Julian) the test's dialogs: the backdrop fades in, the window rises and grows a little into place */
        @keyframes backdropIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-backdrop-in { animation: backdropIn 0.2s ease-out both; }
        @keyframes dialogIn { from { opacity: 0; transform: translateY(0.75rem) scale(0.94); } to { opacity: 1; transform: none; } }
        .animate-dialog-in { animation: dialogIn 0.28s cubic-bezier(0.2, 1.1, 0.4, 1) both; }
        /* (Julian, Show me how's end) the result pops in: small, a bounce past its size, then in place */
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.3); } 60% { opacity: 1; transform: scale(1.12); } 80% { transform: scale(0.96); } 100% { opacity: 1; transform: scale(1); } }
        .animate-pop-in { animation: popIn 0.7s cubic-bezier(0.3, 1.3, 0.5, 1) both; }
        /* (Julian) a number's decimal places changed: the cells after the point slide into place */
        @keyframes decIn { from { opacity: 0; translate: -0.9rem 0; } to { opacity: 1; translate: 0 0; } }
        @keyframes decBack { from { opacity: 0; translate: 0.9rem 0; } to { opacity: 1; translate: 0 0; } }
        .animate-dec-in { animation: decIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-dec-back { animation: decBack 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
        /* (Julian, Show me how) a digit written: it grows slowly out of the middle of its box, a little past its size, then settles */
        @keyframes growIn { 0% { opacity: 0; transform: scale(0); } 25% { opacity: 1; } 70% { transform: scale(1.14); } 85% { transform: scale(0.97); } 100% { opacity: 1; transform: scale(1); } }
        .animate-grow-in { animation: growIn 1.3s cubic-bezier(0.33, 1, 0.5, 1) both; }
        /* …on a #0033cc tile that then fades away, leaving the white digit on the black box (Julian) */
        @keyframes tileFade { 0%, 55% { background-color: #0033cc; box-shadow: 0 0 10px rgba(0,51,204,0.6); } 100% { background-color: transparent; box-shadow: 0 0 0 rgba(0,51,204,0); } }
        /* (Show me how) the lit column fades in where it first appears */
        @keyframes bandIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-band-in { animation: bandIn 0.6s ease-out both; }
        /* (Julian) the digits being added: brick red, a little lighter, slowly — once the lit column has settled over them (--hd);
           when it moves on, half way to the next column, they turn slowly back */
        @keyframes digitHi { from { color: #cbe1e7; } to { color: #ff297e; text-shadow: 0 0 10px rgba(255,41,126,0.5); } }
        .animate-digit-hi { animation: digitHi 1.2s ease-in-out var(--hd, 1.4s) both; }
        @keyframes digitOut { from { color: #ff297e; text-shadow: 0 0 10px rgba(255,41,126,0.5); } to { color: #cbe1e7; text-shadow: none; } }
        .animate-digit-out { animation: digitOut 1.2s ease-in-out 0s both; } /* (at once: the band waits for them, it. 222) */
        /* Show me how, Step by step (Julian): "Now running…" in a corner — it comes towards us (fades in, grows from
           afar, out of a blur), stays, and fades away; 1.7s (Julian), the dots slower */
        @keyframes runBadge { 0% { opacity: 0; transform: scale(0.6); filter: blur(4px); } 22% { opacity: 1; transform: scale(1.06); filter: blur(0); } 32% { transform: scale(1); } 78% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.04); } }
        /* « » in Step by step (Julian): "Processing step N…" — 0.4s coming in, 1.6s there, 0.4s going (2.4s) */
        @keyframes procBadge { 0% { opacity: 0; transform: scale(0.75); filter: blur(3px); } 16.7% { opacity: 1; transform: scale(1); filter: blur(0); } 83.3% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.03); } }
        .animate-proc-badge { animation: procBadge 2.4s ease-in-out both; }
        .animate-run-badge { animation: runBadge 1.7s cubic-bezier(0.3, 1, 0.5, 1) both; }
        @keyframes runDot { 0%, 100% { opacity: 0.2; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-0.12em); } }
        .animate-run-dot { animation: runDot 0.95s ease-in-out infinite; }
        /* the carry used by the lit column (where it came from): it swells and glows green once the column is lit */
        @keyframes carryUsed { 0%, 100% { transform: scale(1); text-shadow: none; } 45% { transform: scale(1.6); text-shadow: 0 0 0.35em currentColor; } }
        .animate-carry-used { animation: carryUsed 1.3s ease-in-out var(--cu, 1.6s) both; }
        /* Show me how opening (Julian): it comes in from both sides and meets in the middle (1s) — two curtains, the left
           one from the left edge, the right one from the right edge (one polygon: the two strips joined by a line at
           the bottom), each half sliding a little in from its side; no fill after: its buttons' shadows aren't cut */
        @keyframes demoIn {
          0% { clip-path: polygon(0 0, 0 0, 0 100%, 100% 100%, 100% 0, 100% 0, 100% 100%, 0 100%); opacity: 0.4; }
          100% { clip-path: polygon(0 0, 50% 0, 50% 100%, 50% 100%, 50% 0, 100% 0, 100% 100%, 0 100%); opacity: 1; }
        }
        /* Back to the test's set-up (Julian; after Close, Cancel test, New test): it comes in from the left, wiped over to the
           right, sliding a little in; 1s like the others, no fill after */
        @keyframes wipeIn {
          0% { clip-path: inset(0 100% 0 0); opacity: 0.4; transform: translateX(-1.2rem); }
          100% { clip-path: inset(0 0 0 0); opacity: 1; transform: none; }
        }
        .animate-wipe-in { animation: wipeIn 1s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        /* Show me how waits for Play (Julian): Play glows green around, softly, until it is pressed */
        /* (it. 188) 3px, a lighter green — near the light band in the middle of Play */
        @keyframes playHint { 0%, 100% { outline-color: rgba(134, 239, 163, 0); outline-offset: 1px; } 50% { outline-color: rgba(134, 239, 163, 0.95); outline-offset: 4px; } }
        .animate-play-hint { outline: 3px solid transparent; animation: playHint 1.4s ease-in-out infinite; }
        /* …and coming (Julian): from behind, a little forward and down */
        @keyframes hintIn { from { opacity: 0; transform: translateY(-0.5rem) scale(0.82); filter: blur(3px); } to { opacity: 1; transform: none; filter: blur(0); } }
        .animate-hint-in { animation: hintIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        /* its triangle, in the ring's beat (same 1.4s; started at the ring's start time in Demo): dimmer when the ring is
           faint, full and a little up towards Play when the ring is bright */
        @keyframes triPulse { 0%, 100% { opacity: 0.45; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-2px); } }
        .animate-tri-pulse { animation: triPulse 1.4s ease-in-out infinite; }
        /* the "Press Play" balloon going away (Julian): it fades, a little smaller, in 0.6s */
        @keyframes hintOut { from { opacity: 1; filter: blur(0); } to { opacity: 0; filter: blur(3px); transform: scale(0.92); } }
        .animate-hint-out { animation: hintOut 0.6s ease-in forwards; }
        /* Show me how's balloon: its new words fade in while it slides over (Julian) */
        @keyframes textIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-text-in { animation: textIn 0.45s ease-out both; }
        @keyframes stripIn { from { opacity: 0; transform: translateY(0.5rem) scale(0.8); } to { opacity: 1; transform: none; } }
        .animate-strip-in { animation: stripIn 0.5s cubic-bezier(0.34, 1.4, 0.64, 1) both; }
        /* the test's last carry, landed in the answer (Julian): it keeps the carry's green a moment, then turns to the
           answer's amber — no vanishing, no jump */
        @keyframes carryLanded { 0%, 25% { color: #6be83f; } 100% { color: #fde68a; } }
        .animate-carry-landed { animation: carryLanded 1.2s ease-out both; }
        /* Check with empty answer boxes (Julian): the empty ones flash red twice */
        @keyframes missingFlash { 0%, 50%, 100% { border-color: rgb(82 82 91); box-shadow: none; } 25%, 75% { border-color: #ff5c93; box-shadow: 0 0 10px rgba(255,92,147,0.6); } }
        .animate-missing { animation: missingFlash 1.2s ease-in-out both; }
        @keyframes missingFlashB { 0%, 50%, 100% { border-color: rgb(82 82 91); box-shadow: none; } 25%, 75% { border-color: #ff5c93; box-shadow: 0 0 10px rgba(255,92,147,0.6); } }
        .animate-missing-b { animation: missingFlashB 1.2s ease-in-out both; } /* (the same, so a second Check flashes again) */
        /* a carry landed in its box (Julian): from the small size the flying 1 arrived at, it pops up to its real size (0.38s) */
        @keyframes carrySettle { 0% { transform: scale(0.58); } 65% { transform: scale(1.15); } 100% { transform: scale(1); } }
        .animate-carry-settle { animation: carrySettle 0.38s cubic-bezier(0.3, 1.3, 0.5, 1) both; }
        .animate-demo-in { animation: demoIn 1s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        .animate-grow-in-fade { animation: growIn 1.3s cubic-bezier(0.33, 1, 0.5, 1) both, tileFade 2.5s ease-in both; }
        [data-entering] [data-enter-dir="f"] { animation: enterFade 0.75s cubic-bezier(0.33, 0, 0.2, 1) 0.75s both; }
        [data-entering] { overflow-x: clip; }
        .animate-test-out { animation: testOut 1.5s cubic-bezier(0.65, 0, 0.35, 1) forwards; pointer-events: none; }
        /* Steps window scrollbar: 8px, no track, a rounded #456175 thumb, always shown once the steps overflow. The track keeps
           16px clear at the top and bottom, so it stops where the window's rounded corners begin */
        .steps-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
        .steps-scroll::-webkit-scrollbar-corner { background: transparent; }
        .steps-scroll::-webkit-scrollbar-track { background: transparent; margin: 16px 0; }
        .steps-scroll::-webkit-scrollbar-thumb { background: #456175; border-radius: 9999px; }
        @supports (-moz-appearance: none) {
          .steps-scroll { scrollbar-width: thin; scrollbar-color: #456175 transparent; }
        }
        .animate-fade-out { animation: fadeOut 1s ease-out forwards; }
        .animate-carry-flight { animation: carryFlight 1.4s forwards; }
        @media (prefers-reduced-motion: reduce) {
          .animate-pop-in, .animate-fade-out, .animate-carry-flight, .animate-roll-up, .animate-roll-down { animation-duration: 1ms; }
        }
      `}</style>
      
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="upArrowGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#ecfccb" /><stop offset="30%" stopColor="#86efac" /><stop offset="60%" stopColor="#22c55e" /><stop offset="100%" stopColor="#14532d" /></linearGradient>
          <linearGradient id="stepArrowGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#d9653f" /><stop offset="100%" stopColor="#fdbca6" /></linearGradient>
          <linearGradient id="resultArrowGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={RESULT_GRADIENT[0]} /><stop offset="100%" stopColor={RESULT_GRADIENT[1]} /></linearGradient>
          <linearGradient id="downArrowGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fee2e2" /><stop offset="30%" stopColor="#fca5a5" /><stop offset="60%" stopColor="#ef4444" /><stop offset="100%" stopColor="#7f1d1d" /></linearGradient>
        </defs>
      </svg>
    </>
  );
}
