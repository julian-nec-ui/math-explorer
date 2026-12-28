# math-explorer — reference (how things work, by topic)

Moved out of NOTES-CLAUDE.md on 3 Dec 2026 (it. 340), unchanged. Detailed behaviour and layout decisions, by topic.
NOTES-CLAUDE.md wins if anything here contradicts it. Search here (grep) when working on one of these parts.

### 6. What the app is now (Testing mode — addition)
- Levels (since it. 1151, every subject): green #4ade80, blue #38bdf8, violet #a78bfa, gold #fbbf24, on a drum (Repere R30); tests of 10 questions, from grade 6 also 15 or 20.
  Integer / Float (`useAdditionTest(problem.numberTypes.addition === 'float')`).
- Float: decimals increase; from Medium the operands have different numbers of decimals; the point comes pre-placed.
  Dashed ghost 0s fill missing decimals.
- **Scoring: only the final result counts.** Helper 0s aren't penalized; the carry is scored.
- Retake = begin(questions), which starts directly.
- Write-mode test, the LAST carry (the box above the column past the numbers, `drops`) (it. 204, Julian): as soon as the
  child writes it, after 350ms it comes down by itself into the locked leftmost answer box. It does NOT wait for
  Check.
  - The flight: it grows in its box, flies down, arrives 30% smaller than its place, then grows slowly to its size
    (1.7s).
  - Landed, the answer's digit takes over in the carry's green, turning amber (`animate-carry-landed`), so nothing
    vanishes and reappears. Check is then on, and the answer is kept only by Check.
  - Changed or cleared: what came down is removed (and comes down again if there is a new digit).
  - Check pressed before it came down: it comes down, then it is kept (`commitAfter`).
- Check in the write-mode test (it. 206, Julian): ON as soon as anything is written (`anyWritten`: an answer digit or a
  carry), and it stays on, also while the last carry comes down. Pressed during the drop, the answer is kept right after
  it lands. OFF only with nothing written, or when a kept answer is unchanged.
  - Pressed with empty boxes in the answer (e.g. only a carry written): nothing is kept. The empty boxes flash red
    twice (animate-missing / -b, alternating so each press flashes again), and the first empty box takes the cursor.
- Colours:
  - CARRY #6be83f (text and digits); carry box borders #b3e0ff/85.
  - Question digits #cbe1e7; highlighted input digits #ff297e.
  - Result tile #0033cc (it. 219; before #32460c, #264c73): it grows, then fades.
  - Mistakes: red tiles, corrected ones #009933.
  - Balloon bold #00ccff; in the mistake block ERR_BOLD (red text gradient).
- The digit 1 without the foot everywhere in tests: `footless()` puts the sans "1" in an inline-flex
  justify-center box 1ch of the MONO font wide. Not inline-block + text-center: that put it ~3px off.
- Dialogs (TestDialog: metal window, X, Esc, outside click, green ok / red close, optional `icon`, optional
  `closeLabel`): UnansweredDialog, CancelDialog, LeaveTestDialog (when going to Learning during a test or demo, and on
  the demo's Close). The "?" help windows use the same dialog.
- View changes are all animated, 1s:
  - Show me how, Start test / Retake and the result after Finish come in from both sides, meeting in the middle
    (`animate-demo-in`: a clip-path polygon, fill backwards).
  - Back to the set-up (Close of the demo, Cancel test, New Test) wipes in from the left (`animate-wipe-in`).
    AdditionTestView remembers the last view; the first opening of Testing has no extra animation.
- Learning/Testing switch (ModeToggle → SlideToggle): the knob slides in 1.5s, as long as the page change,
  ease-out cubic-bezier(0.16,1,0.3,1).

### 6b. Show me how (Demo in AdditionTest.tsx) — exact current behaviour
- Steps: `demoSteps(q, ctx)` → DemoStep {text, dur, target, band?, zeros, cells, carry, pop?, press?, wrong?, drop?,
  carryUp?, marks, err?}.
  - All durations ×1.6.
  - makeDemo(level) gives one example per group (integers, then decimals; 12 at Pro).
  - The first carry example (integer and decimal) shows the mistake "forgetting the carry", explained step by step.
- (it. 210, Julian: 6–7-year-olds need time to follow) ALL content animations are 0.3s slower than they were:
  - band and balloon slides 1.4s (transition duration-[1400ms]);
  - band flash 1.2s (delay 1.4s);
  - digits lighting digitHi / digitOut 1.2s, with --hd 1.5s (2.4s after a move);
  - answer digit growIn 1.3s, tileFade 2.5s;
  - carry bubble up to 2.7s;
  - demo last-carry drop 2.1s; test last-carry drop 2.0s;
  - carry-used pulse 1.3s (--cu 1.6s / 2.5s).
  Every Show me how step is 0.3s longer (dur·1.6 + 300); busy ≤ 3.1s. The controls (switch, Pause wipe, dialogs,
  badges) keep their pace. The figures below are the older ones +0.3s.
- Per step:
  - the column band slides in 1.1s and flashes;
  - the column's digits turn #ff297e;
  - the answer digit grows on a #264c73 tile;
  - the carry flies up in a green bubble;
  - the last carry drops into place;
  - the carry used by the lit column swells green (`animate-carry-used`).
- The explanation balloon (it. 200, Julian) is ONE element that stays (no key per step). It slides with the band —
  margin-left and its pointer's left both transition 1.1s ease-in-out, like the band's `right` — and its words change
  as it goes: the inner span is keyed by step, animate-text-in 0.45s.
  - Where the pointer points: a band step → the middle of that column's ANSWER CELL (`[data-demo-cell=k]`). Measuring
    the band itself was the bug: it is still sliding when measured, so the pointer stayed on the old column.
  - A whole-addition step (target 'column': "let's add…", "Well done") → the middle of all the digit cells (< columnsOf).
  - Others (0, point, Check) → that element.
  - (it. 207, Julian) The pointer is an SVG arrow only (14×8px, fill like the balloon, cyan outline on its two upper
    sides). The square turned 45° is gone: its lower half showed as a background, and it was 16.5px wide (w-3 =
    0.75rem at 22px) but placed for 12px, so it sat ~3px right. Its middle is now exactly at arrow.x (left = x − 7).
  - (it. 208, Julian) A whole-addition step (target 'column') with more than one answer box gets a pointer under EACH
    answer box, the last carry's box included (state arrow = {xs, left, size, minW}).
    - Size: twice as big (28px) where there is room; between close boxes (10 digits on a phone) as big as fits
      (gap − 4px, at least 8px), so they never overlap.
    - The balloon gets a min-width covering them all. Its ResizeObserver also watches the balloon itself.
    - Column steps keep one 14px pointer.
  - The pointer and band effects also depend on `nonce`. A step played again from the start rebuilds the frame (new
    key) without changing i, and the effect kept measuring the old, detached frame, so the pointer jumped to the left.
  - To check where it points, use its DESTINATION: wrap.left + balloon marginLeft + svg left + 7. Don't use its
    on-screen rect. Chrome doesn't run transitions while the window isn't in front (even with visibilityState
    'visible'), so rects can be frozen mid-way.
  - (Measuring in a hidden/background tab: transitions don't advance there — don't trust those numbers.)
- Texts say where the carry came from. In Step by step the balloon has a recap line: "↳ The 1 came from the units:
  9 + 6 = 15".
- Opening state: Autoplay is selected and it **waits for Play**. The explanation balloon is hidden until it really plays (`textOn`), then fades in 0.6s.
  While it waits, the page scrolls so that Play (`data-demo-play`) is centred in view — not to the hidden explanation
  (on 667×375 Play had gone out of sight above); once it plays it scrolls to the explanation (block nearest).
  - Play glows: a 3px ring rgba(134,239,163), and Play is scale 0.9 while it glows.
  - « » are off until the first Play.
  - After 3 s without Play, the **Press-Play balloon** appears under Play:
    - Look: metal, border #a7f3be, green triangle #86efa3 under Play's middle, text "PRESS [mini PLAY] TO START THE
      DEMO" in white metal, X in the corner (glossy red, circle border #d6fbe1). It comes in with animate-hint-in.
    - Size and placement: 1rem left of Play's centre; kept inside the frame by a measured shift (hintDx); 2 lines
      and 12rem wide on phones.
    - Pressing either Play makes it fade out in 0.6s, then the demo plays. Its X closes it for good.
    - Its triangle pulses in the ring's beat (animate-tri-pulse 1.4s: opacity 0.45→1, 2px up; its animation's
      startTime set to the ring's — exactly in phase).
- Autoplay controls: « (only while paused, after a step), » ALWAYS off, Play/Pause, Close. Play continues from where
  « left it (video-player model).
- **"?"** sits exactly halfway between the switch and «. It is contextual (Autoplay help or Step help), with SVG
  signs: ▶ green, ⏸ amber, « » white and thick. It is disabled while Autoplay plays.
- **Step by step:**
  - The switch slides in 850ms (SWITCH_MS). Pause is wiped out left→right at the same time, and Close slides left.
  - The first time, the help window opens (localStorage `math-explorer-step-help-seen`).
  - 500ms after the switch stops, the badge "Running first step…" / "Running step N…" appears (1.7s, slow dots).
    The step starts when the badge is fully in (+375ms).
  - Pressing « or » shows the same badge saying "Processing step N…" (animate-proc-badge: 0.4s in, 1.6s there,
    0.4s out; `badgeKind` 'proc' / 'run'; restarts on every press).
  - « » go one step back or on, play that step from its start (render the step before it, then the step after 40ms),
    and are off while it animates (`busy`).
  - The subtitle shows "step X of Y".
  - Back to Autoplay: it continues from the current step.
- (it. 211, Julian) The demo's answer digits leave ~2px between the digit and the box's top and bottom.
  - They are sized by a measured `zoom` on `[data-digit]`: (cell height − 2×0.09rem) / (0.753 × font size), plus
    translate-y 0.019em because the font sets digits high. A smaller font-size can't do it: Julian's minimum font
    size holds it up in the tiny 10-digit boxes on a phone.
  - The answer boxes' edges are lighter: #8fa9bf (they were zinc-600).
  - Measured, per digit 0–9: 1.9–2.8px on desktop, and 1.9–2.5px on a phone at Pro.
- Close while running → LeaveTestDialog ("Do you want to exit this window?"). The end screen shows Well done N/N,
  Start test / Watch again (which plays at once) and the ResultChart.

### 6c. Saving tests and closing the page (it. 226, Julian)
- `lib/testStore.ts` is THE storage layer: loadHistory / saveHistory, saveProgress / loadUnfinished / discardUnfinished.
  Components and hooks never touch localStorage directly.
  - Now: localStorage keys `math-explorer-test-history` and `math-explorer-test-unfinished`.
  - Later (agreed with Julian): the same functions go through axios (lib/api.ts) to the Express server
    (server/index.ts, port 4000, `pnpm dev` starts it), then to a database (SQLite → Postgres/Supabase was the first idea; 27 Dec 2026, Julian: SQL or not is still open), with
    localStorage kept as the offline buffer.
  - Before a DB: decide child profiles / login (whose results?) and hosting (GitHub Pages can't run Express).
- While a test runs (useAdditionTest), the snapshot is saved on every answer, every 3 s, and on pagehide.
  - A `beforeunload` listener asks the browser's own "Leave site?" question. NO page can show its own window when
    the tab or window closes; the words and buttons are the browser's.
  - Finish and Cancel discard the snapshot.
- On opening, if an unfinished test exists: ResumeTestDialog (TestDialog, focus on Continue).
  - Continue (green) goes to Addition / Testing; MathExplorer's `resumeNow` runs test.resume() after the reset effect.
    Answers, carries, index and clock resume; the time away is not counted.
  - Discard (red) drops it. X / Esc / outside hides it for now; it is offered again on the next load.
- Answers typed but not yet Checked are not saved (only kept answers).
- In Chrome tests: an unfinished test left in localStorage shows the dialog in Julian's tab. Remove
  `math-explorer-test-unfinished` after testing.

### 8. Learning mode (Explain to Me)
See the sections lower down: boards, drums, steps window, Prev/Next, phone layouts. OperationTabs keep the original
"snake" line; the active tab only has a pressed effect. ModeToggle: a click picks the half that was clicked.
TestWindow: MORE_LEFT 55/22rem.

## Project
- Path on Julian's Mac: `/Users/julian/react/nextjs/math-explorer`
- Next.js 15 (app router), React 19, Tailwind CSS 4, TypeScript strict (`noUnusedLocals`, `noUnusedParameters`), pnpm.
- An animated, step-by-step explainer for written arithmetic ("Explain to Me"), for children.
- Julian writes in Romanian; answer in Romanian.

## How Julian wants to work
- Julian's app runs at http://localhost:3000 (dev server, his Chrome; earlier notes said 3001). With Claude in Chrome connected, check
  layout changes there (his font size, window and saved steps width), not only in the headless build.
- **Write every changed file directly into the project on disk.** Then run `npx tsc --noEmit -p .` in the project
  (device shell) and fix any error before saying it's done.
  After writing, **check that the file on disk really has the new content** (md5sum or grep): once a file copied to the
  Mac kept its old content, tsc still passed, and Julian saw the old version in the app.
- **Show only the files changed in THIS iteration** in the explorer page (an artifact) — see "Pagina de modificări pe
  iterații" below. A file that didn't change since the previous iteration is not shown (it is simply on disk).
- The explorer page looks like VS Code: a narrow left column with the folder tree of the changed files only (folder
  icon on every folder, file icon on every file, changed files in red with N = new / M = modified, and a "double
  square" copy button beside each file that turns green once clicked). Clicking a file shows its code on the right,
  top half (changed lines marked green, the Romanian notes above the code, scrolled to the first change); the bottom
  half is a working copy of the app's board (plain HTML/JS, same steps and timings) so the change can be tried there.
  A draggable bar splits code and app. Republish the same artifact (slug 6629d7ad-6f05-4fdb-8095-e2a9aaef32fd,
  "math-explorer — Fractions") instead of making a new one.
- **The explorer page's bottom pane runs the REAL app** (`app.html`, a second file of the same artifact, shown in an
  iframe as a 1600 × 950 screen scaled to the pane, with a link to open it alone). Built in the cloud workspace, not in
  the project: stage the 7 component files + `app/globals.css` + React 19 / react-dom / scheduler production CJS files +
  `tailwindcss/dist/lib.js` and its CSS files + `typescript/lib/typescript.js` from node_modules; transpile the TSX with
  `ts.transpileModule` (CommonJS, react-jsx), bundle them with a tiny `require()` map, generate the CSS with Tailwind's
  `compile(globals.css).build(candidates)` (candidates = the tokens of the sources), render `<MathExplorer />`. Check it
  with headless Chrome (sliders: set the input's value with the native setter + an `input` event) before publishing.
- The device shell can't run the Next.js app (no `next` in node_modules there, no network for eslint). Visual checks
  are done on the board copy in the explorer page, with a headless browser in the cloud workspace.
- Before changing something visual, check it with a screenshot (yourself), not by asking him.
- If a change isn't liked, he says "revert": restore the previous version exactly (keep a copy before every change).
- When a request is ambiguous (which element?), ask, or ask for a screenshot. One question, not several.

## Structure
```
app/page.tsx, app/layout.tsx, app/globals.css   (globals.css defines the `desk` variant: ≥48rem wide and ≥37.5rem tall)
components/
  MathExplorer.tsx            the page "frame": 3D title, tabs (snake outline), controls column, control band,
                              steps window; it knows the operations only through the registry
  operations/
    registry.tsx              CATEGORIES (basic, fractions) and OPERATIONS: id, label, icon, colour, category, board
    basic/AddSubBoard.tsx     addition AND subtraction (one board, `op` prop)
    basic/MultiplicationBoard.tsx
    basic/DivisionBoard.tsx
    fractions/FractionBoard.tsx   fractions (addition / subtraction of two fractions, see below)
  math/shared.tsx             shared pieces: number data, Digit (with the steel drum to change a digit), CarryChip,
                              CarryHop + SumPop (carries/borrows that jump in an arc), OpIcon, ResultSign, helpers
```

## Adding an operation (e.g. fractions)
1. Write `components/operations/<category>/<Name>Board.tsx`, taking `BoardProps` (from `math/shared.tsx`):
   `num1, num2, run, onStatus, onDone, renderSign, onCycleDigit, hoverEdit, availableWidth`.
   The board starts its animation when `run` turns true, calls `onStatus(text)` for each step and
   `onStatus(doneMessage(result))` + `onDone()` at the end. The page clears it by remounting it (new key).
2. Add `board: c => <NameBoard key={`name-${c.boardKey}`} {...props(c)} />` to its entry in `registry.tsx`.
   Use `framed: true` to have it drawn inside the padded frame, like multiplication and division.
3. To move an operation to another category, change its `category` in the registry.
   (The categories are not shown in the UI yet: all tabs are in one row.)

## Fractions (done: adding two fractions; a negative one makes it a subtraction)
- One tab, "Fractions" (#cc0052, category `fractions`, `framed: true`), board `operations/fractions/FractionBoard.tsx`.
- **Numbers**: each numerator and denominator is its own number of **1 to 6 digits**, one slider each on the Fractions
  tab (Numerator 1, Denominator 1 in cyan; Numerator 2, Denominator 2 in pink; default 1 digit). Types `FracPart`,
  `FractionParts`, `FRAC_PARTS` in `math/shared.tsx`; state `fracParts` / `fracCounts` in MathExplorer, passed through
  `BoardContext.fraction` + `onCycleFractionDigit`. Every digit has its own steel drum. The signs of the two fractions
  are N1's and N2's signs (the ± buttons). New numbers are never 0 (no denominator 0, no numerator 0). On Explain to Me
  leading zeros left by the drums go (007 → 7) and the sliders follow. INTEGER / FLOAT are disabled on Fractions.
- **Problem layout**: `( ±a/b ) + ( ±c/d )`: each fraction with its sign button inside tall round brackets (SVG), the
  + between them. When they don't fit side by side, the second goes under the first, the + stays after the first
  (flex-wrap, the board knows `availableWidth`).
- **Steps** (texts in English): denominators different → the LCM. If each list of multiples has at most 7 cells
  (`MAX_MULTIPLES`), lists of multiples ("Multiples of 6:" labels left-aligned with the colons in a column, the
  numbers right-aligned so the common one, green, is in one column; a denominator 1 shows `1 … 5`); otherwise **prime
  factorization**: "Prime factors of 8: 2 × 2 × 2 = 2³" (the multiplication first, then the power, with the status
  explaining "2 multiplied by itself 3 times"), the biggest powers turn green and jump into "LCM: 2³ × 3² = 8 × 9 = 72".
  Then amplification (×k chips beside top and bottom, old values crossed out in red with an SVG line from the
  bottom-left to the top-right corner of the number, new values written small 6px above / below), ONE fraction with a
  **long fraction line under all the numerators and their signs**, the sum, simplification (÷gcd, red chips), then a
  whole number or a **mixed number explained**: 15/8 = (8 + 7)/8 = 8/8 + 7/8 = 1 + 7/8 = 1 7/8 (wholes ringed in green;
  more than 3 wholes as a product: (9 × 8 + 8)/9 = 72/9 + 8/9 = 8 + 8/9; negatives in brackets −(…)).
- **Jumps** (`CarryHop` options used only here): 1.7 s each (`FR_HOP_MS`) + 0.4 s pause, land at 80% of their start
  size (`endScale` 1.28), the square widens with its text (`wide`), and a **crossfade** on landing: the number appears
  blurred → sharp 300 ms before the end while the square fades out (`FR_LAND_MS`, `fadeOutMs`) — never an empty moment.
- **Sizes**: ×k / ÷k chips 28px tall, 9px side padding, text 18.4px; reserved room after them (an invisible copy), so a
  bracket comes after the chips. Rings: 4px padding all round. Input digits 15% bigger while explaining (CSS `zoom`, so
  the layout makes room; no smooth transition), 10px between digits. Calculation digits use `Digit compact` (36px cells,
  24px digits, 26px results). The fraction line sticks out 6px past the wider number.
- **Fit**: when the row of calculations is wider than the board area, the whole board shrinks evenly (CSS zoom, 2% to
  spare) down to 75% (`MIN_FIT`); below that the rows wrap. The jumping square sits outside the zoomed part.
- **Denominator 0**: can be chosen with the drum; the number gets a red ring, a warning plate under the problem
  (#e73131 background, #f2f2f2 text, a 3D warning triangle top-left, an X top-right that gets bolder on hover; it closes
  with the X or a click outside and comes back when a denominator becomes 0 again). Explain to Me and Redo stay
  disabled (`blocked` in the registry, tooltip with the reason) until it changes.

## Addition / subtraction board (AddSubBoard.tsx)
- **Size and place rule (Julian, 2026-11-20 — keep it)**. Desktop (64rem+): normal size while the board fits in
  the board area, a little left of the centre: 0px with 1 digit … 20px with 12 (`ADD_SHIFT_MAX`; with room: `shift =
  min(base, room − need/2)`, tight: `min(room, max(base, need))`).
  From 11 digits on, more digits grow the board ONLY to the left (Julian): the right end stays where it was with 11
  (`right11` = where the board ended with 11 digits, computed from the remembered width at 11 the same way, centring
  clamped at the area's left edge included; past 11: `shift = left-centring + W − right11`; if `room` can't give
  that, the board shrinks a hair instead (`fit ≤ (right11 + room) / W`) so the right end still doesn't move).
  The last digit stops ~3px (nominal; 4.2 real px in Julian's Chrome) from the steps window, not 2: `viewW` is the
  area's width minus ADD_EDGE_GAP = 1 (the area itself ends 2px from the window).
  Checked IN JULIAN'S CHROME (localhost:3001, root font 22px, window 2056px, steps window dragged to 595px):
  11 → 12 digits, right edge 1392 → 1392.
  The board is also measured in a layout effect after every render (before paint), so a new digit never shows one
  frame at the old width. Checked frame by frame (frames.py): 11 → 12 digits, the last digit's right edge doesn't move. Too long (more digits, or the steps window widened): FIRST it moves left, into the
  free room up to 15px from the controls column (`leftRoom`, measured in MathExplorer: the area's left padding
  md:pl-60 minus the column, minus 15), just enough that its right end stays at the area's edge (2px from the window);
  ONLY when that room is used up does it shrink, smoothly, down to 50%; then the window comes over the digits and the
  board scrolls. Room again: normal size and centre come back. Code: `fit = max(0.5, min(1, (viewW + leftRoom) /
  naturalWidth))`, `shift = min(leftRoom, max(0, W·fit − viewW))`; the outer box is `shift` narrower, centred as if
  full width (`margin-left: max(0, (100% − W) / 2)`), the board `margin-left: −shift` (NOT a transform: Chrome still
  counted the old place and showed a scrollbar). The board has no right padding (except `pr-2` in −( … )).
  Checked, 12 digits, default window: 1920/1512/1470/1440 = 100%, no scrollbar (1440: moved left, 71px still free on
  the left); 1280 = 87%, 16px from the column, 2px from the window. Widening at 1512: moves left first (100%),
  then 96% … 66% … 50% + scroll.
  Tablet / phone (< 64rem): shrink to fit the screen, down to 45%, then scroll.
  Rejected before: shrinking because the numbers are long while there is room, growing past the normal size, letting
  the window cover half a digit before shrinking, jumping to a smaller size at once, never shrinking at all (tried).
- The board area ends 2px from the steps window (`desk:lg:gap-0.5` in MathExplorer), so its horizontal scrollbar
  reaches right up to the window's edge (Julian: "la 2 pixeli de fereastră").
- The 0 for a missing digit (Julian, 2026-11-20): while explaining, in every column where one number has no digit, a
  BIG 0 chip (40px, 20px digit: twice a carry chip; green in addition, red in subtraction) sits in that number's
  empty cell, centred. ONE chip: it pops in at the first such column, then hops (an arc, 700ms, Web Animations) one
  column left each time the work moves on, and fades out at the end. No corner "carry 0" badges (tried, rejected).
  A red crossed-out value above a top digit moves a little right (left-[66%]) while a chip sits in that column's
  top-left corner, so the chip doesn't cover it.
- 6px between cells (was 11), 12px thousands commas (was 20). A free column on the left is always kept for a final
  carry (the 13th digit of a 12-digit sum).
- The sign buttons (32px) sit 13px before the first digit (was 32px, then 16; Julian), the N1 / N2 tags moved
  with them (`signLeft = slotLeft − 32 − 13`, also used for the result's sign).
- "N1 ▶" / "N2 ▶" (9px label + the steps window's triangle, in the number's colour) sit on the left of each sign
  button, 8px from it; no label column on the right any more. The sign buttons draw + and − as SVG lines (centred).

## Multiplication / division size and layout (components/math/FitBoard.tsx)
- Layout like addition (Julian, 2026-11-20): sign buttons 13px before the leftmost operand digit, "N1 ▶" / "N2 ▶"
  (`OperandTag`, now in shared.tsx) 8px before them, the × / ":" "=" 50px before the buttons, between the rows. In
  multiplication the partial products' + and the lines start at the × or before the first digit of a wider row.
- Spacing like addition (Julian): 6px between digits, 12px thousands-comma slots (local GAP / COMMA_W in both
  boards; the 20px comma glyph drawn 4px before its slot). Checked in his Chrome: 24 6 6 24 6 6 in all three.
- Multiplication with a carry (Julian, 2026-11-20): the product alone appears big where the digit goes (8 × 2 = 16),
  the carry waiting in the corner jumps into it, "+ 5" shows above the number (green, SumPop `extra`), the number
  becomes the total (21), then as before: the units are written, the tens jump to the corner as the new carry. Under
  10 (2 × 3 + 1 = 7): the same, without a new carry. ~2.5s more per digit with a carry. No carry: unchanged.
- Division, at the end (whole numbers only): "REMAINDER ▶" (OperandTag, amber) on the left of the remainder row,
  13px before its first digit, centred on the row (Julian). Not with decimals (the division goes on after the point).
- Division result (Julian, 2026-11-20): two buttons under CLASSIC / EQUAL DECIMALS, REMAINDER | DECIMALS
  (`divisionResult` in MathExplorer → registry → DivisionBoard `result`, part of the board's key). DECIMALS: the
  division goes on after the point with brought-down zeros (ghost cells), at most MAX_QUOTIENT_DECIMALS = 3 decimal
  places in the quotient, or until exact ("we stop after 3 decimal places"). FLOAT numbers always get decimals
  (REMAINDER disabled). Julian wants to try 3, then maybe 2.
- Decimal points, ALL operations (Julian, decided 2026-11-20): the same 6px cyan dot, 3px from the digit on each
  side (2px tried first; 3px kept). Multiplication: DOT_ROOM = 6 at every place where N1, N2 or the product has its
  point, in all rows (columns stay lined up). Division: DOT_ROOM = 6 between place 0 and −1. Addition /
  subtraction: `-mx-0.75` against the rows' 6px gaps, DOT_OUTER = 0 in slotLeft. Checked in his Chrome: 3px / 3px. Whole numbers with DECIMALS: N1 shows NO decimal point and no
  row of zeros (Julian); a zero shows in N1's row only for the moment it is brought down; the quotient has the point. Decimal points in mult / div boards: z-20, brighter
  (with 6px gaps the glowing cells hid them).
- Same size and place rule as add/sub, in a wrapper (`FitBoard`) MathExplorer puts around these two boards. What
  must fit = what is DRAWN: from the leftmost digit cell or `data-fit` element (tags, signs, operation signs) to the
  board's right edge. The empty room these boards keep on the left for the rows to come doesn't count, so the typed
  numbers keep their normal size like in addition; during an explanation, as wider rows appear, the board shrinks
  smoothly (Julian's choice "A"). Normal size + a little left of centre while it fits; then moved left up to 15px
  from the drums; then shrunk to 50% (tablet / phone: fit, 45%); collapsed steps window = centred on the page.
  No "grow only to the left from 11 digits". These boards don't measure the DOM, so scaling them is safe.
  Checked in Julian's Chrome: 12×12 idle = 100% (15px from the drums), 12×3 explained = shrinks to 86% while the
  partial products appear, still 15px from the drums and ~6px from the window.

## Step delay (all operations)
- Julian, 2026-11-20: under Redo, "STEP DELAY" (label left-aligned with Redo) and a drum like the digit counts
  (`CountDrum` with `format`: 0 / 0.5 / 1 / 1.5 / 2 — 2 s added by Julian, `STEP_DELAYS_MS` in shared.tsx), its right edge aligned with
  FLOAT / Redo, label and drum centred on one line; ALL its values (0, 0.5, 1, 1.5) at one size, 25px (decided by
  the longest text: `textSize`; 17px first, then +50% by Julian), drum w-16: "1.5" ends 7px before the first dot,
  15px between the label and the drum in his Chrome (w-18 put it too close to the label).
  Exception (Julian): the 2 alone is 7% bigger (26.75px, CountDrum `textStyle`), because at the same size as 0.5 /
  1.5 it looked smaller. The N1 / N2 drums' digits (text-2xl, 33px in his Chrome) are unchanged. Remembered in localStorage `math-explorer-step-delay`. (A slider was
  tried first; rejected.)
- Count drums (all of them): at the lowest value the red (down) arrow is pale (opacity 0.45: 0.22 was too faint), at the highest the green one (Julian
  asked for the step delay at 0; done for every count drum).
- Drum arrows, ALL drums (Julian, 2026-11-20): one more dot at each arrow's head (HOLE_STEP 13°, so rows ±6 are on
  the front), the rows reach 39.5% from the middle (last dot ~4.6px from the top / bottom edge in his Chrome), spaced
  half by the drum's curve and half evenly (so the rows near the edges don't crowd), dots 0.2rem wide.
- Arrow heads, ALL drums (Julian, 2026-11-20): no longer dots: a V of two straight lines (like the steps window's
  open / close chevron), from the outer columns at row ±4 to the tip at row ±6, round joins and ends; drawn as a
  dark 3.6px edge, the colour at 2.2px and a thin light line (sharper, like a lit tube), glow 1px (HEAD_COLOR); it
  moves with the drum (`rowTop`). The shafts are 4 rows of 2 dots at rows 1.21 / 2.09 / 2.98 / 3.86 (SHAFT_ROWS;
  the two shafts one dot further apart in the middle: 6.3px between them in his Chrome, Julian),
  right up to the V: the 4th stops a HAIR before the V's outer dark edge (0.4–0.5px, measured at right angles to
  the line; 0px sharing a border was one step before — Julian wanted "a very, very small space"), never under it (Julian: half under = too much, fully clear = too far, touching only the coloured line =
  still under the dark edge). Measure with the dark edge (3.6px wide), not the coloured line.
  Dots 0.18 × 0.15rem, tighter glow. The faded / hidden layers include the V.
- Count drums are 40px tall (h-10; 44 was tried while the shaft was lower); DRUM_BOX_H in MathExplorer follows.
- How: `announce` (each new step line, not "Done") sets `pace.owed = pace.stepMs`; every board's `wait` uses
  `paced(ms)`, so the first pause after a step is longer by that much. The animations keep their speed; only the
  time a step stays on screen grows. Works while explaining (Julian), from the next step; a reset clears `owed`. Checked in his Chrome: +1s → each step ~1000ms longer (2007 → 3035ms …). If a new board is added, its
  `wait` must use `paced`.

## While an explanation runs; Pause / Resume
- Julian, 2026-11-20: while explaining EVERYTHING is locked (drums, INTEGER / FLOAT, Redo, division buttons,
  decimals, tabs, New Numbers, sign buttons, board digits) except Stop, Pause, STEP DELAY (Julian: it works while
  explaining — the step under way finishes as it was, the next ones take the new delay; checked: changed during
  step 2 → step 3 lasted +1.5s) and the steps window's open / close arrow. Redo was not locked before: `disabled={isAnimating || …}`.
- PAUSE / RESUME button under Step delay (only enabled while explaining): amber with a pause icon → "Pause", green
  with a play icon → "Resume"; darker tones, a metallic gradient from LEFT TO RIGHT (Julian; vertical and lighter
  first), light top edge, 3px bottom "depth" shadow; pressed: sinks 2px,
  scales to 97%, shadow shrinks, springs back.
- How: every board's `wait` uses `pausableTimeout` (shared.tsx); `pauseAll` clears those timers (keeping each one's
  remaining time) and pauses every running animation on the page (`document.getAnimations()`: CSS animations,
  transitions, the hops' Web Animations); `resumeAll` re-arms them and plays the frozen animations. Stop / any reset
  calls `resumeAll` and clears `paused`. Checked in his Chrome: paused 5s → no new step, resumed → goes on. A new
  board's `wait` must use `paced` + `pausableTimeout`.

## Board area and steps window (MathExplorer.tsx)
- Steps window collapsed (Julian): its arrow is 7px further in than at first (beside: right-[13px]; under:
  right-[15px]), and the add/sub NUMBERS (first digit to last) are centred on the middle of the PAGE (`pageMidX`,
  measured in MathExplorer), as far as the room allows (not past 15px after the controls column / the area's left
  edge on a phone, not past the area's right edge). Checked in his Chrome: 1 … 12 digits, digits' middle = page
  middle ±1px. Tablet / phone: as close as the room allows.
- The resize grip mark (the 80px bar shown on hover / drag) beside the board sits 2px right of the window's edge
  (`left-[calc(50%+2px)]`); the edge and the resizing are unchanged (Julian).
- Default width beside the board (Julian): the window's left edge lines up with the left edge of the Addition tab
  (`stepsDefaultW` = row right − tab left, measured on resize; ignored if < 200px or > half the row, then the old
  30% / 16–28rem default). A dragged width (localStorage) wins; double click on the resize edge = back to the default.
  With it, 12 digits keep 100% from ~1512px wide screens up (1440: 94%, 1280: 74%).
- While an explanation runs, the board area scrolls down smoothly when the calculations grow past its bottom.
- The board area's scrollbars look like the steps window's (`steps-scroll`: 8px, #456175).
- The steps window can be **closed** (a 30px strip with its arrow) and **resized** by dragging its edge. Beside the
  board (desk + lg): width 200px–70%, handle on its left edge. Under the board (tablet, phone): height 80px–70%,
  handle on its top edge. The arrow is a drawn chevron (arms 120° apart, 2.6px, the border's green) pointing where the
  window will go: beside the board `<` when closed (3px from the green border) and `>` when open; under it `˄` closed,
  `˅` open. The resize edge keeps the system cursor; its grip mark (80px, #456175) appears at once and is centred on
  the pointer (moved directly, no re-render). While dragging, the size is set directly on the window with no transition
  (the 0.3s transition is only for opening / closing), so the edge never lags behind the pointer. Remembered in localStorage
  (`math-explorer-steps`).

## The steel drum (math/shared.tsx, all operations)
- It opens **only with a click (or tap) on the three dots**; hovering the digit or the dots does nothing. Mouse click
  area: the dots plus 1 px around them (15×5 px); on touch screens (`pointer-coarse`) 24×20 px. Once open it stays
  open until the pointer leaves the whole digit (touch: until a tap outside it).
- While open, the **up/down cursor is shown over the whole drum** (the digit part too), not only over the holes; the
  triangle of the direction being counted is filled metallic white while pressing, dragging or scrolling, and stays
  white 450 ms after the last wheel / keyboard step (NUDGE_HOLD_MS).
- **Mouse wheel and two-finger trackpad scroll** turn it (one `wheel` handler, non-passive, page doesn't scroll):
  - only while open, and only for a gesture that began ≥ 300 ms after it opened (a gesture = wheel events < 220 ms
    apart, trackpad inertia included), so a page scroll passing over a digit stays the page's;
  - trackpad: one step per 40 px (the first movement counts at once); mouse wheel: one step per notch; at most one
    step per 70 ms; pinch-zoom (ctrl + wheel) and sideways swipes are ignored;
  - direction: **Mac: scroll up = count up, down = count down** (trackpad and mouse; Safari's
    webkitDirectionInvertedFromDevice turns it round when natural scrolling is off). Windows / Linux: fingers up on a
    touchpad and the wheel rolled away count up. Chrome can't tell a reversed system setting.

## Digit-count drums (MathExplorer.tsx + CountDrum in math/shared.tsx)
- The N1 / N2 Digits sliders are gone (Julian, 2026-11-20): every operation has a steel drum per number instead
  (`CountDrum`), the same drum as a digit but always open (no three dots), in the open digit's frame (cyan / pink
  border, dark background). One under the other, N1 first, each label on one line on its drum's row. 1 to 12 (w-14,
  room for two digits); fractions: four rows, Numerator 1 / Denominator 1 (cyan), Numerator 2 / Denominator 2 (pink),
  1 to 6 (w-11). Arrows, holding, wheel / trackpad and keyboard work as on a digit; disabled (40%) while explaining.
- The drums' box: p-3 and gap-3, so the space between the drums = the space from the drums to the box's edges (12px,
  Julian; checked in his Chrome). The whole box (118px) is centred on the board's two numbers (Julian): `top = 60 +
  (2·cell + 34 − 118) / 2` (in his Chrome: box 231–392, digits 229–397, same centre).
- Every number starts with 1 digit, in every operation.
- Controls column: as wide as the drums' box (Julian): INTEGER | FLOAT (px-2) under it, Redo under them as wide as
  both, then in division CLASSIC and EQUAL DECIMALS each on its own full-width row (the invisible EQUAL DECIMALS
  spacer is gone).
- The test scripts that set `#n1-digits` / `#n2-digits` no longer work: focus the spinbutton
  `[aria-label^="N1 Digits"]` and press ArrowUp instead.

## Semnul operației între perechea evidențiată (AddSubBoard, `opMark`)
- În timpul calculului pe coloane, un `+` (adunare) sau `−` (scădere efectivă, `subtract`) stă între cele două cifre ale coloanei evidențiate cu galben, centrat pe golul dintre rânduri (top = −31/2 − 12 + 2 nominal, relativ la rândul 2), cu `left: slotLeft[col]`, `width: cell`.
- Se mută cu `transition-[left] 500ms` la fiecare coloană, inclusiv pe coloanele cu chip-ul 0 (cifră lipsă), și dispare după ultima coloană (`setOpMark(null)` odată cu `setCurrentColumn(-1)`).
- Culoare: amber-400 (galbenul evidențierii), fără umbră/strălucire — Julian l-a vrut „sharp”, fără niciun efect.
- Desenat din două bare plate (nu glifă de font): OP_MARK = 15 × 15 nominal, bară OP_BAR = 3.5 (întâi 18/4, Julian: „un pic cam mare”). Cu glifa, chiar la 36px, „+”-ul ieșea mic (~13px real) și Julian nu vedea diferența; barele dau ~21px real, încap în golul de ~31 nominal dintre rânduri.

## Strict mode: primul pas apărea de două ori
- `reactStrictMode: true` (dev) montează, curăță și remontează efectele. Tablele au `key={boardKey}`, deci la fiecare Explain efectul de rulare pornește pe o montare nouă; dacă primul `onStatus` e sincron (ex. scădere cu interschimbare, 6 − 7), rularea aruncată apuca să-l anunțe → „Step 1” și „Step 2” identice.
- Reparat în toate cele 4 table (AddSub, Multiplication, Division, Fraction): primul lucru în IIFE e `await Promise.resolve(); if (!alive) return;`. În producție nu schimbă nimic.

## Înmulțire: carry-ul la adunarea produselor parțiale (MultiplicationBoard)
- Julian: carry-ul nu mai stă sus, deasupra primului rând, ci la nivelul celui mai de sus rând care are cifră în coloana curentă (în colțul acelei cifre, ca la înmulțire).
- `topRow(col) = parts.findIndex(r => r[col])` (zerourile de completare contează ca cifre); dacă nicio cifră (carry dincolo de ultima coloană) → ultimul rând (n − 1).
- `addChip('sum', col, carry, topRow(col))`, `moveIncoming('sum', col, topRow(col))` mută chip-ul și pe verticală; ținta saltului din `showAndHop` e tot `chipY.top(topRow(col))`. `chipY.sum` a fost scos.
- Verificat în Chrome: 293 × 308, coloana 4 (doar rândul 3 are cifră, 8): carry-ul 1 stă în colțul lui 8.

## Derularea zonei tablei în timpul explicației (MathExplorer, viewRef)
- Bug (Julian): la înmulțire cu multe rânduri, zona tablei sărea la fund (scrollHeight) chiar de la Step 1, ascunzând N1 deși rândurile de jos erau încă goale. Cauza: tablele își rezervă de la început înălțimea pentru toate rândurile, iar ResizeObserver-ul derula la fund la orice redimensionare.
- Acum: la orice schimbare (ResizeObserver + MutationObserver, o dată pe frame) se caută cel mai de jos text vizibil (frunze cu text, opacitate ≥ 0.05 pe tot lanțul) și se derulează (smooth) doar cât trebuie ca el să fie la 16px deasupra marginii de jos. Nimic sub margine → nicio derulare.
- Verificat: înmulțire 3×6 (nu mai derulează la start; derulează ~61px doar când apare rândul sumei), împărțire 8÷1 (urmărește rândurile pe măsură ce apar, restul final vizibil), fracții (nicio derulare). Adunarea/scăderea nu depășesc pe verticală.

## Tabla urcată cu 25px (toate operațiile) — BOARD_LIFT
- Julian: N1/N2 și coloana din stânga (tamburi, INTEGER/FLOAT, Redo, Step delay, Pause) cu 25px mai sus, la toate operațiile, aliniate ca înainte.
- Realizat: tablele și-au pierdut padding-ul de sus de 16px (AddSub root `pb-4` în loc de `py-4`; cadrul înmulțirii/împărțirii `w-max pb-4`; cadrul `framed` (fracții) `pb-4`) + zona tablei (viewRef) urcă 9px de la md în sus (`md:-mt-[0.5625rem]`, în golul de sub antet: rămâne sub titlu/butoane). colRef: `top: 60 - BOARD_LIFT + …`.
- De ce nu totul din padding: etichetele roșii de deasupra numărătorilor la fracții (×k, valori) ajung la ~16px de sus; cu 25px din padding ar fi fost tăiate. Măsurat după: 0.2px de sus (ok); carry-urile adunării la 18px.

## Micșorarea a ce e sub linie (înmulțire, împărțire) — lowerScale / lowerStyle (shared.tsx)
- Julian: ca să nu mai fie nevoie de scroll, ce e sub prima linie se desenează mai mic, doar cât trebuie, cel mult 30% (MIN_LOWER_SCALE = 0.7); peste asta rămâne la 70% și zona derulează (regula de derulare de mai sus).
- Mărimea se calculează DIN ÎNĂLȚIMEA FINALĂ, de la început (cifrele au aceeași mărime toată explicația): înmulțire — fullHeight = yFinal + cell + 12 (cunoscut din n); împărțire — câte cifre ≠ 0 are câtul (qcols din planDivision cu metoda reală) × (2·cell + 35) sub yWork, + 16.
- `availableHeight` = înălțimea zonei tablei (viewRef, nominal) → BoardProps → registry props. s = (avail − 16 − top) / (bottom − top), rotunjit în jos la 0.01, între 0.7 și 1.
- Desen: un strat `absolute inset-0 pointer-events-none` cu transform scale(s), origin = colțul dreapta-sus al părții de jos (dreapta tablei, top) → unitățile rămân sub unități, restul coloanelor vin mai strâns (Julian a fost de acord). Cutia tablei ia înălțimea desenată (top + (H − top)·s), ca să nu apară scrollbar degeaba.
- Înmulțire: în strat — rândurile parțiale, virgulele lor, + , a doua linie, suma, semnul și punctul rezultatului, carry-urile, pop, hop (toate sunt pe rândurile de jos). Prima linie și N1/N2 rămân afară.
- Împărțire: stratul începe la yWork (sub cât; câtul rămâne mărime normală). Carry-urile/pop/hop se împart după y (pe N1 → afară, în zona de lucru → în strat) — `renderBorrows(low)`. Cifra coborâtă (mover) e afară și își calculează singură ținta micșorată (lowX/lowY) + `scale` cu tranziție, ca să aterizeze exact peste cifra din strat.
- Verificat în Chrome: înmulțire 3×6 → 0.93, 6×7 → 0.82, fără scroll; împărțire 5÷1 → 0.88, 8÷1 → 0.71, fără scroll; 8÷1 cu zecimale → 0.70 și derulează urmărind rândurile.
- Adunarea/scăderea nu au nevoie (nu depășesc pe verticală), n-au strat.

## Pasul curent în fereastra de explicații
- Julian: linia curentă (ultimul pas din listă) și săgeata ei în #58c7fe, culoare plină (fără gradient). CURRENT_STEP / CURRENT_STEP_TEXT; `StepArrow current`. Când apare pasul următor, cel vechi revine la gradientul portocaliu. Linia de rezultat („Done! Result = …”, detectată ca în announce: `startsWith('Done')`) are gradient stânga→dreapta în trei nuanțe: #1e958b (închis, la început) → #2ad4c6 (deschis, la mijloc) → #27c4b7 (puțin mai închis la sfârșit: un sfert înapoi spre #1e958b) (RESULT_GRADIENT; săgeata #resultArrowGrad: #1e958b → #2ad4c6). Istoric: #2ad4c6 plin → #26bfb2 plin → gradient pe #36e2d4 → #1e958b→#2ad4c6 → trei nuanțe → acum cu un luciu alb la mijloc: 0% #1e958b, 35% #2ad4c6, 50% #b4f2ec (RESULT_SHINE, #2ad4c6 cu 65% spre alb), 65% #2ad4c6, 100% #27c4b7, text bold și 1.25em (RESULT_STEP_SIZE, pe <li>, ca săgeata — în em — să crească odată cu el).
- Atenție: în Chrome-ul lui Julian textul pașilor iese 18px deși e setat 17px (probabil o mărime minimă de font în setări), așa că 1.15em (19.55px) abia se vedea; 1.25em → 21.25px, cu ~18% peste ceilalți pași.

## Înmulțire: adunarea unei coloane pas cu pas (colAdd)
- Julian: la adunarea rândurilor parțiale, în fiecare coloană: dreptunghi în jurul primelor două cifre reale de sus, + între ele (în golul dintre rânduri), „= s” în golul de sub dreptunghi; dreptunghiul crește în jos cu câte o cifră: eticheta devine „s + d” (coboară sub noua cifră), apoi „= s'”; carry-ul venit de la coloana anterioară se adună LA SFÂRȘIT (chip-ul din colț se aprinde: scale-110 + brightness + glow verde; „s + c” → „= s+c”). Apoi animația de dinainte NESCHIMBATĂ (pop total, scrie cifra, carry sare).
- Zerourile de completare (ghost) nu se adună și nu intră în dreptunghi. Coloană cu o singură cifră reală și fără carry → direct jos, fără dreptunghi (textul vechi „a + 0 + 0 = a → write a”). O cifră + carry → dreptunghi pe ea și „d + c”.
- Pași în fereastră: „a + b = s”, „s + d = s'”, „s + c (the carry) = …”, apoi „The column gives T → write d, carry c” (în loc de expresia lungă, când a fost pas cu pas).
- Culori provizorii: #58c7fe (albastrul pasului curent) pentru chenar, + (bare ca la adunare, OP_MARK 15 / OP_BAR 3.5) și etichetă (20px, font-black) — Julian urmează să dea culorile. Toate în stratul care se micșorează (lowerStyle).
- Verificat în Chrome: 230×477 și 477×436 (= 207,972, corect); dreptunghiul crește, eticheta coboară, carry-ul se aprinde.
- Rămas vechi (neatins): coloana finală care are doar carry scrie „1 = 1 → write 1”.

## Înmulțire: pașii cu 0 la jumătate de timp
- Julian: când una din cele două cifre înmulțite e 0 (din N1 sau din N2), aceleași animații, dar la jumătate din timp. Doar pașii de înmulțire cifră × cifră (bucla j); intro-ul rândului („Multiply N1 by 0…”), carry-ul final al rândului și adunarea coloanelor rămân la fel.
- `quick(ms)` = wait(ms/2) când `zero` (a(j) === 0 || d === 0); saltul carry-ului are și el durata înjumătățită (hop.duration → CarryHop duration). showAndHop nu se folosește în cazul cu 0 (0·d + carry < 10).
- Măsurat în Chrome (step delay 0): „0 × 5 = 0” → 450ms după status (față de 900), highlight-ul înainte 500ms (față de 1000).

## Înmulțire: produsul celor două cifre scris pe tablă (mulExpr)
- Julian: la fiecare pas cifră × cifră, produsul apare EXACT unde se scrie rezultatul: rezultatul în celula din rândul parțial (rândul i, coloana i + j), iar „a × d =” imediat în stânga ei (marginea dreaptă la 6px de celulă), peste celulele încă goale ale rândului (rândul se scrie de la dreapta la stânga). Ordinea: cifra din N1 × cifra din N2 (cea fixă, în dreapta), ca în fereastra de pași.
- 1300ms (jumătate când e un 0), apoi dispare și continuă animația de dinainte (pop în aceeași celulă, carry adunat „35 + 2”, carry care sare). Fără carry în expresie.
- Desenat în stratul care se micșorează (coordonate de tablă). 22px, font-black, #58c7fe provizoriu.
- Istoric: prima variantă era sub prima linie, sub cifra din N1, cu rezultatul care cobora pe rând; Julian a vrut-o direct în dreptul cifrei finale.

## Adunarea coloanei: chenarul în #ff005c (Julian; înainte #b30047). Plusurile și eticheta rămân albastre (#58c7fe) până dă alte culori.
- Chenarul: 5px (border-[5px]; 2px → 4px dublu → +1px, Julian; poate trece puțin peste cifre).
- Carry-ul la adunarea coloanei (Julian): carry-ul venit stă în colțul cifrei de sus cât se adună cifrele; la sfârșit COBOARĂ animat (chip-ul: x = centrul coloanei − 10, y = mijlocul golului de sub chenar − 10; tranziția chip-ului 650ms) până la suma de sub chenar, dispare acolo, eticheta „s + c” → „= s+c”. Nu mai se estompează când apare carry-ul nou; carry-ul nou sare din coloană ca înainte. (Înlocuiește aprinderea chip-ului.)

## Înmulțire: N1 și N2 mai apropiate (doar la înmulțire)
- Julian: N1 cu 3px mai jos (yN1 = 44 + 3, mai departe de butoanele de sus) și distanța N1–N2 cu 40% mai mică (31 → 19px: yN2 = yN1 + cell + 19). Totul de dedesubt urcă odată cu N2 (câștig 9px). Adunarea/scăderea/împărțirea rămân cu 31px.
- Măsurat: centrul lui N1 la 80.2 (era 77.2), al lui N2 la 142.2 (era 151.2) de sub butoane.

## Înălțimea: după 70% jos, se micșorează și operanzii (FitBoard, MIN_FIT_HEIGHT = 0.85)
- Julian (a acceptat propunerea): 1) doar partea de jos până la 70% (lowerScale); 2) dacă tot nu încape, toată tabla (și N1/N2, semnele) se micșorează cât trebuie, până la 85%, păstrând proporția (jos ajunge ~0.7 × 0.85 ≈ 60%); 3) abia apoi scroll. Înmulțire și împărțire (FitBoard).
- FitBoard: fitH = clamp((availableHeight − 4) / natural.h, 0.85, 1), rotunjit în jos la 0.01; fit = min(fitW, fitH). natural.h e înălțimea finală (cutia tablei își rezervă locul rândurilor viitoare), deci mărimea e știută de la început.
- Împărțirea: cutia are acum de la început înălțimea finală (finalBottom = yWork + pași·(2·cell + 35)), ca la înmulțire.
- Consecință: înainte de Explain, la calcule foarte lungi, cifrele de intrare apar deja ușor mai mici (ex. 89%).
- Verificat în Chrome (împărțire cu zecimale): 0.89 + jos 0.7 → încape fără scroll; cazurile extreme ajung la 0.85 + 0.7 și derulează.

## Carry-ul verde cu 50% mai mare (CARRY_CHIP = 30, shared.tsx)
- Julian: chip-urile verzi de carry 30px (erau 20); cifra din ele 24px (15px, apoi +60% la cererea lui; text-[24px] leading-none). Chip-ul micșorat (scale-80, în colțul drept) o micșorează odată cu el. Cele roșii de împrumut (borrow) rămân 20/10. `chipSize(kind)` dă clasele; folosit în CarryChip, în CarryHop (salt; „wide” de la fracții neschimbat) și în insignele adunării + zborul ultimului carry.
- Poziții: înmulțire — chipY.top = yP − 22 (tot 8px peste cifră; între rânduri rămân 6px liberi), colțul drept x + cell − 31, centrul pentru salturi + 15, chip-ul „free” centrat (cell − 30)/2, coborârea la sumă − 15. Adunare — colțul drept cell − 31 (borrow: cell − 21); ținta saltului/zborului calculată cu factorul de font (px pe ecran): stânga + 16·k, jos + (9 − 15)·k.
- CarryHop: jumătatea de mărime se calculează acum în unitatea traseului (pe tablă: px nominali = offsetWidth / k), lărgime și înălțime separat (înainte înălțimea era fixă 10).
- Verificat în Chrome: adunare (chip-ul din colț), înmulțire 530 × 23 (chip-ul 30px în colțul lui 5, la 8px peste cifră, liber față de linie).

## Înmulțire: carry-ul venit se adună pe aceeași linie (fără salt)
- Julian: pe linia rândului apare „a × d = pr”, apoi „pr + [c] = total”: chip-ul VERDE al carry-ului însuși se mută animat din colț în linie (în locul [c], la mărime întreagă), apoi apar „=” și totalul în celulă; chip-ul se estompează (consumat). Apoi ca înainte: totalul apare (pop), se scrie cifra unităților, zecile sar în colț ca noul carry.
- Implementare: mulExpr.slot = un span gol cât un chip (CARRY_CHIP) între „pr +” și „=”; „=” e mereu acolo dar ascuns până la `tail`, ca linia (aliniată la dreapta) să nu se miște. Poziția slotului se calculează din dimensiuni de layout (offsetLeft/offsetWidth ÷ k), NU din getBoundingClientRect: linia e încă în animația pop-in (scalată) când se măsoară. Chip-ul devine area 'free' (scale-100) și ajunge cu centrul în slot (900ms, jumătate la 0).
- Timp: 1300ms pentru fiecare linie (jumătate când e un 0).
- Verificat în Chrome: 736 × 9 = 6,624; 639 × 75 („15 + [4] = 19”, chip-ul exact în slot).

## Fereastra de pași: deschidere/închidere animată cu „bump”
- Julian: la collapse/expand fereastra alunecă lin (600ms, ease cubic-bezier(0.22,1,0.36,1), pe width lângă tablă / height sub ea), iar când ajunge dă o mică vibrație, ca și cum s-ar opri de margine.
- `toggleSteps` setează bumpRef; `onTransitionEnd` (doar pe cutie, doar width/height, doar după toggle — nu după resize prin tragere) rulează o animație Web: translate [0, 6, −4, 3, −1.5, 0.5, 0]px în 420ms; primul pas în direcția alunecării (închidere: dreapta/jos; deschidere: stânga/sus). Fără vibrație la prefers-reduced-motion.
- Verificat în Chrome: închidere 1438→2001 în ~600ms, apoi +6…0; deschidere înapoi la 595px lățime, apoi −…0. Fereastra lăsată deschisă.

## Cifrele când fereastra de pași se deschide/închide (lângă tablă)
- Julian: animația ferestrei rămâne; cifrele:
  - fereastra la lățimea implicită sau mai îngustă (stepsUi.w null sau ≤ stepsDefaultW): cifrele NU se mișcă deloc — tablele primesc lățimea de dinainte (`frozenViewW` = lățimea zonei cu fereastra deschisă) cât alunecă și cât stă închisă; și nu se mai centrează pe pagină la închidere (stepsClosed = închis && lată);
  - fereastra mai lată decât implicit (`stepsWide`): la închidere cifrele cresc/se mută spre locul final, la deschidere invers — tablele primesc de la început lățimea finală (zonă ± (lățimea ferestrei − 30px)) și alunecă acolo în 600ms (`smoothFit` → AddSub: tranziție pe transform/margin-left a rădăcinii și margin-left/width a cutiei; FitBoard: transform/margin-left), aceeași curbă ca fereastra.
- Două buguri găsite la test:
  1. AddSub centra tabla cu `calc((100% − W)/2)` — 100% = lățimea VIE a zonei, care se schimbă la fiecare frame cât alunecă fereastra → acum `(availableWidth + 16)rem`.
  2. Rădăcina AddSub / FitBoard punea `transform` + `transformOrigin: top left` doar când fit ≠ 1; la trecerea la fit = 1 originea sărea la centru (salt de ~84px în primul frame) → acum mereu `scale(fit)` + `top left` (overlay-urile fixed ale adunării sunt în portal, deci transformul permanent nu le strică).
- Atenție: un comentariu `//` pus în interiorul JSX devine TEXT în pagină (a apărut ca un nod text de 146px înaintea tablei). În JSX doar `{/* … */}`.
- Verificat în Chrome (adunare 12+12 cifre, înmulțire 9×3): implicit → cifrele stau pe loc (aceeași poziție în fiecare frame), la deschidere și la închidere; lată (w = 800) → alunecă monoton, fără salturi. localStorage-ul lui Julian restaurat ({"open":false,"w":698}).
- Corecție (Julian): chiar dacă fereastra e mai lată decât implicit, cifrele se mișcă DOAR dacă lățimea ei le afectează, adică tabla nu încape lângă fereastra deschisă la mărime întreagă. Tablele raportează lățimea de care au nevoie la mărime întreagă (`onNaturalWidth`: AddSub natural.w, FitBoard Wn); `affected = stepsWide && naturalW > lățimea zonei cu fereastra deschisă − 1`. Neafectat → ca la implicit (stau pe loc, fără centrare la închidere); afectat → alunecă (smoothFit) și, cât e închisă, se centrează pe pagină (`closedCentred`, setat la toggle).
- Verificat: fereastra la 800px — adunare 3+3 cifre: aceeași poziție în toate frame-urile; 12+12: alunecă monoton (485 → 591 și înapoi).
- Uniform la toate operațiile (Julian): înmulțirea/împărțirea raportează lățimea tablei FINALE (FitBoard natural.w — tablele își rezervă locul rândurilor viitoare), nu doar ce e desenat până acum; fracțiile au acum `FramedBoard` (MathExplorer): centrate în lățimea de lucru (boardViewW, nu `mx-auto` pe lățimea vie), alunecă cu smoothFit și își raportează lățimea.
- Verificat în Chrome (rAF, toate frame-urile): fereastra 800px — adunare/scădere 2+2, înmulțire 2×2, împărțire 2÷1, fracții: stau pe loc; scădere 12+12, înmulțire 9×7, împărțire 10÷3: alunecă monoton în ambele sensuri. Fereastra implicită — adunare 12+12, înmulțire 9×7, împărțire 10÷3, fracții: stau pe loc. localStorage restaurat ({"open":true,"w":653}).

## Titlul și coloana de comenzi la 10px de marginea panoului (întâi 5px; Julian: „prea la stânga”, +5px)
- Julian: titlul operației și coloana din stânga (tamburii N1/N2, INTEGER/FLOAT, Redo, Step delay, Pause; la împărțire și CLASSIC / EQUAL DECIMALS / REMAINDER / DECIMALS; la fracții cei 4 tamburi) aliniate la stânga, la 5px de marginea interioară a panoului, la toate operațiile.
- `EDGE_5` (MathExplorer): margin-left negativ = padding-ul stâng al panoului − 5px pe fiecare breakpoint (p-3 / sm:p-5 / md:p-6 / lg:p-8 → acum −2 / −10 / −14 / −22px nominali, pentru 10px; numele constantei a rămas EDGE_5), pe <h1> și pe colRef. Tabla, butoanele de sus și fereastra de pași nu se mișcă. leftRoom (spațiul în care tabla se poate muta spre stânga) crește automat cu coloana mutată.
- Verificat în Chrome: la toate cele 5 operații titlul și cel mai din stânga element al coloanei sunt la exact 10.0px de marginea panoului.

## Adunare/scădere: calculul coloanei coboară pe rândul rezultatului (expr, AddSubBoard)
- Julian (ca la înmulțire): cu cele două cifre evidențiate și semnul între ele, copii ale celor două cifre și ale semnului coboară animat (650ms) pe rândul rezultatului și formează „a + b =” / „a − b =” imediat în stânga celulei rezultatului (6px·fit), rezultatul apare în celulă (1100ms). Adunare cu carry venit: „s + [ ] =” — chip-ul verde zboară din colțul lui (dreapta-sus, la 80%) în gol (800ms), apoi „= total” (1300ms); chip-ul din colț e consumat (fading). Apoi animația de dinainte NESCHIMBATĂ (suma în celulă, se scrie cifra, carry-ul nou sare în colț).
- Scădere: împrumutul („−1” la vecina care a dat, 10 roșu, cifra tăiată → 14) se face ÎNTÂI sus, ca înainte; abia apoi coboară calculul cu cifra împrumutată: „14 − 9 = 5”. Fără împrumut: „(t − ce a dat) − b”.
- Coloana cu 0 pentru cifra lipsă: 0-ul (chip-ul mare) coboară și el („7 + 0 =”, „8 − 0 =”).
- Tehnic: overlay fixed în portal (coordonate de ecran, ca chip-urile adunării); linia se randează întâi invizibilă ca să se măsoare unde ajung părțile (refs), apoi copiile zboară cu tranziție left/top; font 22px·fit (ca eticheta înmulțirii). Rândurile N2 au acum și ele refs (bottomRefs); opMark are ref.
- Verificat în Chrome: 381 + 52 („1 + 2 = 3”, „3 + [1] = 4” cu chip-ul în gol, rezultat 433); 947 − 97 („14 − 9 = 5” după împrumut, „8 − 0 = 8”, rezultat 850).

## Înmulțire: linia de sub operanzi nu se mai lungește
- Julian: linia de sub N1/N2 se întindea spre stânga cât rândurile parțiale deveneau mai late (intra în numere). Acum prima linie are lungimea operanzilor (left = opLeft) tot timpul; doar „+”-ul produselor parțiale și a doua linie (sub ele) urmează rândurile late (lineLeft).
- Verificat la celelalte: adunarea/scăderea — linia e un element flex cu lățimea fixă a rândurilor (aceeași și când apare carry-ul final: 778..1128 tot timpul); împărțirea nu are linie sub operanzi (doar liniile scăderilor); fracțiile au liniile de fracție fixe.
- Măsurat la înmulțire 3×3: lungimea primei linii constantă (326px); tabla întreagă se mută puțin când apar rândurile late (regula FitBoard de dinainte), linia odată cu ea.
- 0-urile la adunarea coloanei (Julian): când în jos urmează DOUĂ sau mai multe 0-uri reale la rând, chenarul coboară dintr-odată până unde se termină 0-urile, eticheta e „s + 0” (un singur 0), apoi „= s”; un pas în fereastră („3 + 0 + 0 = 3”). Un singur 0 → pas normal. Dacă primele de sub cifra de sus sunt 0-uri, primul pas le cuprinde direct („a + 0 + 0 = a”). Apoi se continuă ca înainte (carry-ul la sfârșit etc.).
- Verificat în Chrome: 205 × 2,168 — coloana 1, 2, 0, 0: „1 + 2 = 3”, „3 + 0 + 0 = 3” (chenarul peste ambele 0-uri dintr-odată), apoi „3 + 1 (the carry) = 4”; rezultat 444,440.
- Clipitul 0-urilor (Julian): cât chenarul coboară peste șirul de 0-uri, celulele lor clipesc într-un galben mai închis (un strat #c27c00 cu mix-blend-multiply peste highlight, opacitate 0 → 1 → 0.25 → 1 → 0 în 1600ms — întâi 950ms, Julian: „un pic mai lent”; pasul cu 0-uri așteaptă 1700ms, Web Animation), apoi revin la galbenul obișnuit. `zeroFlash` {col, rows}.
- Verificat în Chrome: 80 × 9,252, coloana 1, 0, 0: cele două 0-uri clipesc mai închis, chenarul le cuprinde dintr-odată; rezultat 740,160.

## Zerourile de completare (punctate) într-o coloană evidențiată: doar marginea galbenă
- Julian: 0-urile adăugate când un rând se mută la stânga (înmulțire) sau aduse jos după ultima cifră (împărțire) rămân punctate și transparente când coloana lor e evidențiată; doar marginea (punctată) ia galbenul evidențierii. Variantă nouă `ghostHighlight` în Digit (border-dashed border-yellow-400, scale-110, z-30); pickVariant o dă pentru highlighted && ghost (deci și la împărțire); înmulțirea o folosește la adunarea coloanelor.
- Verificat în Chrome: 58 × 577, coloana unităților la adunare — 6 galben plin, cele două 0-uri punctate cu margine galbenă.

## Cronometrul (elapsed time) — components/math/SevenSeg.tsx
- Julian: între titlu și cutia tamburilor, la jumătate pe verticală, aliniat la dreapta cu coloana; format „00:00:00:0” (ore:minute:secunde:zecimi), cifre de tip ceas cu 7 segmente foarte apropiate (vârfurile hexagoanelor ajung la colțuri, gol G = 0.35), 6 cu bara de sus, 9 cu bara de jos. Culoare #58c7fe (segmentele stinse abia vizibile, 9%), cu glow ușor. Doar de la md în sus.
- Pornește la Explain to Me (de la 0); Pause îl oprește, Resume îl continuă; la sfârșitul explicației (onDone) rămâne pe timpul final; Stop (și orice resetResult: alte numere, altă operație) îl pune la 0.
- Implementare în MathExplorer: timer ref {acc, start}, interval 50ms cât `timing`; poziția: copil absolut al coloanei (right-0, bottom = 100% + golul/2, translate-y-1/2), golul titlu → coloană măsurat (titleRef, colRef, ResizeObserver).
- build.js (artifact): SevenSeg.tsx adăugat în SOURCES.
- Verificat în Chrome: centrul la 160.98 față de 160.88 dorit, marginea dreaptă = a coloanei; după 2s 00:00:01:9; în pauză nu crește; după Resume +1s; Stop → 00:00:00:0; la final rămâne (00:00:27:4).

- Cifrele cronometrului refăcute după schița lui Julian (digits_preview, aprobat în 3 iterații): bare drepte de aceeași grosime (grilă 180 × 240, bare 40 → 3 lat × 4 înalt, jumătăți egale, bara din mijloc a lui 3 pornește de la T), 1 = o bară centrată, 6 cu bara de sus, 9 cu bara de jos, 0/4/5 în același stil; TOATE colțurile de 90° (exterioare și interioare) ușor rotunjite — filtru SVG `seg-round`: feGaussianBlur stdDeviation 2.5 + prag alfa (feColorMatrix 24/−12), ca blur + threshold din preview. Fără segmente stinse. Separatorul: două pătrate de grosimea barelor la 30% / 70% din înălțime.
- Spații: 3px între cifre și 3px între o cifră și separator (Julian). Cifra: 22px înălțime.
- Verificat în Chrome: toate spațiile 3.0px, înălțime 22, centrat între titlu și coloană, aliniat la dreapta; mărit ×6 — cifrele cu golurile corecte, colțuri foarte ușor rotunjite.

## Cum îi arăt lui Julian schimbările
După fiecare schimbare: pagina IDE ca UN SINGUR fișier (math-explorer.html: explorator stânga, cod dreapta, aplicația jos, iframe srcdoc cu app.html), trimis cu SendUserFile display=render, ca să se deschidă în panoul de lângă chat. NU app.html singur.

## Cronometru și coloana din stânga
- SevenSeg: conturul cifrelor e calculat ca o singură formă (fără filtru), colțuri ROUND = 2% din înălțime; 0 are un dreptunghiuleț în mijloc (dot0).
- COL_DROP = 3: coloana (tamburi, butoane) și cronometrul sunt cu 3px mai jos, în toate tab-urile.

## Harta fișierelor (după refactorizarea din 21 noiembrie)
Totul arată și se comportă exact ca înainte (verificat: HTML-ul paginii identic în toate cele 5 operații, înainte și după explicație).

- `components/MathExplorer.tsx` — doar pagina, care leagă bucățile de mai jos.
- `components/explorer/`
  - `useProblem.ts` — problema: operația, numerele, fracțiile, cifre/zecimale, integer/float, opțiunile împărțirii și tot ce le schimbă.
  - `useExplanation.ts` (+ `useElapsedTimer.ts`) — explicația în curs: pașii, statusul, rulare/pauză, cheia board-ului, cronometrul.
  - `useStepDelay.ts` — step delay (cu localStorage).
  - `useStepsWindow.ts` + `StepsWindow.tsx` — fereastra de pași (deschis/închis, mărime, trasul marginii, alunecarea + vibrația, efectul asupra board-urilor) și desenul ei.
  - `useLayoutMeasures.ts` — măsurătorile: banda pe rândul titlului, mărimea zonei board-ului, distanța cronometrului, leftRoom/pageMidX, colBottom, scroll-follow.
  - `Title.tsx`, `OperationTabs.tsx` (șarpele), `ActionButtons.tsx`, `SignButton.tsx`, `ControlsColumn.tsx` (cronometru, tamburi, INTEGER/FLOAT, Redo, Step delay, Pause, opțiunile împărțirii, zecimale), `BoardView.tsx` (FitBoard / FramedBoard), `PageStyles.tsx` (keyframes, gradienți SVG), `constants.ts` (EDGE_5, COL_DROP, BOARD_LIFT, DRUM_BOX_H), `problem.ts` (fracții noi, etichete).
- `components/math/` — `shared.tsx` e doar index (re-export) pentru: `types.ts`, `timing.ts` (pace, timeri cu pauză), `layout.ts` (CELL, REM_PX, toRem, lowerScale, useCellSize), `numbers.ts`, `Digit.tsx`, `Drum.tsx` (DigitDrum, CountDrum), `RollingDigit.tsx`, `chips.tsx` (CarryChip, CarryHop, SumPop), `marks.tsx` (OperandTag, OpIcon, ThousandsComma, ResultSign). Plus `FitBoard.tsx`, `SevenSeg.tsx`.
- `components/operations/basic/` — fiecare board are lângă el un folder: `model` (tipuri, constante, helperi, componente mici), `script.ts` (explicația pas cu pas, `runAddSub` / `runMultiplication` / `runDivision`, apelată din useEffect cu tot ce-i trebuie), iar adunarea și `useFit.ts` (regula de mărime/poziție). `geometry.ts`: GAP, COMMA_W, COMMA_NUDGE, DOT_ROOM, OP_MARK, OP_BAR comune.
- `components/operations/fractions/` — `FractionBoard.tsx`, `model.tsx`, `script.ts` (`runFractions`).
- Re-exporturi păstrate pentru compatibilitate: `DivisionBoard` exportă tipurile DivisionMethod/DivisionResult, `FractionBoard` exportă hasZeroDenominator.
- `.refactor-backup/` (în .gitignore): copia de dinainte de refactorizare + uneltele de analiză; se poate șterge.

## Pagina de modificări pe iterații (Julian, 24 nov 2026) — REGULĂ
- Artifactul: https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK („math-explorer changes”). Se republică același, după
  fiecare iterație, apoi se deschide.
- Din 25 nov (altă sesiune, artifactul vechi nu se mai poate republica de aici): https://claude.ai/artifact/ACw4xhBL7HTGmsyQRApazQ
  („math-explorer changes”, nou, iterațiile încep de la 1). Builder: /home/claude/mxiter/build_changes.py (prev/ = instantaneul).
- **O iterație = o cerere a lui Julian** (cu toate încercările mele pentru ea). Stânga: arborele DOAR cu fișierele care
  s-au schimbat față de iterația anterioară (roșu = modificat, verde = nou), cu buton de copiere. Dreapta sus: diff în stil GitHub
  față de iterația anterioară (nu față de un commit): doar liniile schimbate, cu 3 linii de context, golurile strânse în
  antete „@@ -vechi +nou @@”, două coloane de numere (înainte / după), scoase = roșu cu −, adăugate = verde cu +; butonul
  „Tot fișierul” arată tot fișierul cu aceleași marcaje. Dreapta jos: aplicația reală (iframe srcDoc).
- Un fișier neschimbat în iterația curentă NU apare pe pagină; e scris pe disc și rămâne acolo.
- Fișierele se scriu direct în proiect pe disc (device shell), apoi `npx tsc --noEmit -p .`, apoi se verifică pe disc.
- Cum se construiește (în workspace-ul din cloud, nu în proiect): toate sursele se aduc cu device_stage_files;
  `/tmp/claude-0/mxiter/prev/` = instantaneul iterației anterioare. `build.sh "titlu"` compară sursele curente cu
  instantaneul → lista de fișiere schimbate + bazele pentru diff, construiește pagina; după publicare
  `build.sh commit` salvează instantaneul nou și crește numărul iterației. Dacă workspace-ul s-a pierdut: instantaneul
  se reface din sursele curente (iterația începe de la zero).
- NU afișa comenzi git și NU lista schimbările în chat (Julian face git singur; pagina arată schimbările). Site-ul de pe
  GitHub Pages se actualizează doar după push-ul lui.

## Rotițele de cifre lângă N1 / N2 (OperandDrum.tsx, 24 nov 2026)
- Tamburii N1 / N2 Digits stau pe tablă, în stânga etichetelor N1 / N2 (fracții: o coloană numărător/numitor în
  stânga fiecărei fracții). Cutia din coloana din stânga a dispărut.
- Tabla e ținută de etichetele N1 / N2 (`data-tag`): ele stau la 66 px de tablă (−1px) după marginea dreaptă a unei
  coloane de 8rem (aceeași în toate operațiile), oricâte cifre, cu fereastra de pași deschisă sau nu (md în sus).
  Tamburii atârnă în stânga etichetelor (gap 15 px de tablă = 0.9375rem, DRUM_REACH): mutarea lor NU mută nimic altceva.
- Când tabla se micșorează, tamburii se micșorează mult mai puțin (drumScaleFor: 100% până la 75%, apoi spre max. 80%).
- Linia orizontală de sub operanzi pornește de la marginea stângă a tamburilor (adunare, scădere, înmulțire).
- Coloana de butoane coboară sub operanzi: marginea de sus a INTEGER/FLOAT la 25 px sub linia orizontală (împărțire:
  sub mijlocul lui „=”); fracțiile au rămas cum erau. Cronometrul e sub Pause, la 25 px, centrat.

## Lecție: px vs rem (24 nov 2026)
- Root font-ul lui Julian e 22px: tot ce e pe tablă e în px de tablă = rem (toRem, × 22/16). O distanță scrisă în px
  CSS ficși (ex. `gap-[15px]`) NU crește odată cu tabla: „mută 5px” a devenit ~1px la el. Pe tablă: rem
  (`gap-[0.9375rem]`) sau toRem. Verifică mereu în Chrome-ul lui (localhost:3000), după reîncărcare: o parte din poziții
  se măsoară doar la încărcare, iar actualizarea automată (HMR) nu le reface.


## Fracții: 2 rânduri, 12 cifre, virgule (24 nov 2026)
- Fracția a doua sub prima (grilă), aceeași aliniere; + în dreapta, între ele, centrat pe paranteza din dreapta a
  fracției mai late, fără paranteze. Rotițele lipite de paranteză (16.5 px de tablă). De la md în sus FramedBoard nu mai
  centrează (`anchored`): conținutul pornește la 6.0625rem de marginea zonei, deci totul stă fix când se schimbă cifrele.
- Numărătorii / numitorii: 1–12 cifre (FRACTION_MAX_DIGITS), cu virgulă la fiecare 3 cifre (FracComma), și la
  rezultate (Num). ATENȚIE: calculele fracțiilor sunt în Number; peste ~15–16 cifre (LCM, produse) devin inexacte —
  de trecut pe BigInt dacă Julian folosește numere mari.
- Pagina de modificări: build.js (Tailwind) extrage candidații și cu virgule, altfel clasele arbitrare cu virgule
  (COMMA_STYLE etc.) lipseau din CSS-ul paginii.

## Telefon: fereastra de explicații lipită de marginea de jos (24 nov 2026)
- Zona din mijloc are flex-1 și panoul nu are padding jos pe `phone` (variantă nouă în globals.css = tot ce nu e
  `desk`): fereastra stă pe marginea de jos a ecranului, deschisă sau strânsă, și se deschide doar în sus.

## Rotițele de cifre: locul pe tablă, rotița reală în DrumLayer (24 nov 2026)
- Tabla se reface la fiecare problemă nouă (boardKey), deci și la fiecare schimbare a numărului de cifre. O rotiță
  desenată în tablă se refăcea și ea și pierdea ce făcea: săgeata albă a cursorului, gestul de rotiță/trackpad,
  tragerea, focusul tastaturii (Julian: „săgețile nu mai merg”).
- Acum tabla are doar locul rotiței (`OperandDrum`: div gol w-14 × h-10, `data-drumpart`, mutat și scalat ca înainte),
  iar rotițele reale sunt în `DrumLayer` (MathExplorer, în viewRef, făcute o singură dată), puse peste locul lor la
  fiecare cadru (poziție + scară citite din loc). Ascunse cât locul lipsește (ex. adunarea cu problema rescrisă).

## Telefon: tabla nu intră sub fereastra de explicații; Redo scos; start după 150 ms (24 nov 2026)
- Pe telefon (useViewSize) înălțimea zonei = de la vârful ei până la vârful ferestrei de explicații (verificată la
  fiecare cadru). Adunare/scădere (useAddSubFit) și fracții se micșorează pe înălțime până la 40%; înmulțirea și
  împărțirea (FitBoard) se potrivesc după ce e DESENAT acum (hd), nu după rândurile rezervate, și scara doar scade cât
  trăiește tabla (altfel bucla hd ↔ scară dădea React #185); repornește când se schimbă spațiul (fereastra deschisă /
  închisă).
- Redo a dispărut cu totul (buton + logică): Explain to Me pornește oricum de la început.
- Explain to Me: tabla se curăță și cronometrul trece la 0 imediat; explicația și cronometrul pornesc după 150 ms
  - Actualizat: dacă TIME ELAPSED e deja 0, pornește imediat; altfel 0 → 1000 ms (START_DELAY_MS, pe toate ecranele, toate operațiile) → pornește
  (START_DELAY_MS în useExplanation), cu o tablă nouă făcută cu run = true (unele table citesc `run` doar la creare).


## Lecție: comparații exacte cu numere măsurate (24 nov 2026)
- `prev.tl === tl` în FitBoard / useAddSubFit: `tl` e măsurat (rect / scară) și variază cu zecimale la fiecare
  randare când scara se schimbă (tragerea ferestrei de pași) → setState la fiecare randare → React #185 (Maximum update
  depth exceeded) și aplicația dispărea. Orice valoare măsurată se compară cu toleranță, niciodată cu ===.

## Prev / Next (25 nov 2026)
- Sub Pause: două butoane la fel ca Pause (3D, umbre, push), fundal #104070 cu gradient metalic #40668c, text alb, șevroane duble.
- Active când e pauză (în timpul explicației) sau când explicația s-a terminat.
- Prev = rulează din nou explicația de la început fără așteptare (seek în timing.ts: timerele pe MessageChannel, `html.mx-seek` face tranzițiile 0s) până la începutul pasului anterior, apoi pauză. Next = la fel, dar continuă din locul curent până la pasul următor.
- Oprirea: fiecare pas se arată ÎNTREG — oprire când se creează ultima pauză (wait) a pasului (`nav` în timing.ts: `perStep` = câte pauze are fiecare pas, învățat în timpul rulării; un loc = {step, fired}). Pentru pasul cel mai îndepărtat, nefinalizat: locul unde s-a pus pauza (`frontier.live`). Contorul își păstrează valoarea (timerSet).
- Un pas nou în script = un `onStatus(...)` înaintea modificărilor lui; tot ce face pasul trebuie să fie înainte de ultima lui pauză.
- Orice timer nou din scripturi trebuie să treacă prin `pausableTimeout`, altfel nu e accelerat la Prev/Next.
- Prev de la Pasul 1 duce la început (`atStart`): tabla ca înainte de Explain to Me, fără evidențieri, încă pe pauză. De acolo Next merge la Pasul 1, iar Resume pornește normal.
- Prev e activ pe pauză (nu la început) sau la final. Next e activ numai pe pauză și numai dacă înainte sunt pași deja văzuți: `frontier` ține minte până unde a ajuns explicația și dacă s-a terminat. La frontieră, Next e dezactivat.
- Adunare / scădere: fiecare parte a unei coloane e un pas separat (deci și o oprire pentru Prev / Next): coloana evidențiată cu semnul, calculul care coboară, adunarea carry-ului, borrow-ul, scrierea cifrei (cu carry).
- Next merge la viteză normală până la locul următor. Prev joacă pasul înapoi încet:
  - Scriptul înregistrează `nav.undo[k]`: mișcările inverse (cifrele zboară înapoi în coloană, carry-ul înapoi în colț, borrow-ul înapoi la stânga, cifra scrisă se stinge), apoi revine la starea de la sfârșitul pasului k-1 cu tranziții.
  - Starea e ținută în `shadow` prin setterii împachetați cu `track`; `ends[k]` e luat la ultima pauză a fiecărui pas.
  - După animație, tabla e refăcută rapid (seek) sub o copie statică (`makeCover`, `html.mx-covered`), ca să nu se vadă nimic.
  - Unde nu există undo (pauză în mijlocul unui pas, înmulțire / împărțire / fracții deocamdată), copia se estompează spre pasul anterior.
- `navReset` aruncă timerele tablei vechi: scriptul vechi nu mai continuă.
- Overlays din AddSubBoard sunt în `<div data-mx-overlays>`, ca să fie copiate și ascunse.

## Telefon: rotițe mai mari, tabla mai sus (25 nov 2026)
- `drumScaleFor(fit, phone)`: pe telefon rotițele pornesc de la 125% și rămân așa cât timp tabla e la 80% sau mai mult. Apoi scad blând până la curba normală (minimum 80%). `drumExtra` și `solveFit` primesc și ele `phone`.
- Adunare/scădere pe telefon: rândul de carry e cu 8px mai aproape de N1 (`max-md:-mb-2`), deci numerele sunt mai aproape de Explain to Me.
- Pe telefon: 4px între step delay, Pause, Prev/Next și banda Explain to Me.
- Pe telefon, minimum 2px între două rotițe una sub alta (DrumLayer): când s-ar atinge, se desenează mai mici, față de mijlocul lor, iar marginea dreaptă rămâne pe loc.
- Pe telefon, o rotiță atinsă crește la 150% din mărimea ei curentă.
- Pe telefon, Pause, Prev și Next stau pe un singur rând (coloana nu se lățește: `max-md:w-0`). Step delay stă pe rândul cu INTEGER / FLOAT, la 1rem după FLOAT, centrat pe rând (absolut, în afara grilei). Pause e la 4px sub rotița de step delay.
- Pe telefon, rotița de step delay se termină exact sub ultima cifră a cronometrului (zecimile). Poziția e măsurată pe pagină (`sdShift`), iar tot grupul se mută cu ea.
- Pe telefon, Prev / Next sunt mutate spre dreapta (`navShift`, măsurat), ca Next să se termine sub rotița de step delay și sub zecimile cronometrului. Pause rămâne în stânga.
- Pe telefon, Explain to Me / New Numbers / Stop nu mai au cutia din jur. Stau pe același rând, cu Explain to Me sub Pause și Stop terminându-se sub tabul Fractions, la distanțe egale. Butoanele au aceeași lățime ca înainte, iar textul e cu 30% mai mare (14.3px).
- Ceasul la Prev / Next: arată timpul la care a început pasul (`nav.timeAt`, învățat în rulare). La locul unde s-a pus pauza arată timpul pauzei, iar la final timpul final. Resume continuă de la pasul afișat, cu ceasul de acolo.
- Pe telefon, cât timp o rotiță sau o cifră e mărită (`setGrown` / `useGrownLock` în OperandDrum), Explain to Me / New Numbers / Stop sunt dezactivate. Revin la 400ms după ce se micșorează, ca atingerea din afară să nu le apese.

## Telefon în landscape (`land`: ≥48rem lățime, <37.5rem înălțime) (25 nov 2026)
- Varianta `land` e definită în globals.css; `useLand()` și `LAND_FIT` (1.4) sunt în OperandDrum.
- Coloana de butoane stă sus în stânga (top 4), lată de 22rem, cu aranjamentul compact de telefon. Clasele „de telefon” sunt acum `phone:` (nu `max-md:`), iar cele de desktop sunt `desk:` (nu `md:`), ca să se aplice și în landscape.
- Tabla e în dreapta (`land:pl-[23.5rem]`). Poate crește până la 1.4× (FitBoard, useFit), limitată de înălțimea dintre tab-uri și bara de explicații. Rotițele cresc odată cu tabla.
- În landscape, alinierile la cronometru (`sdShift` / `navShift`) sunt oprite.
- Titlul e mai mic (34px), tab-urile stau pe același rând cu titlul, padding de sus mai mic.
- Împărțire: CLASSIC / EQUAL DECIMALS și REMAINDER / DECIMALS stau câte două pe rând.
- Fracții: se potrivesc și pe înălțime.
- `useViewSize` măsoară înălțimea ca pe telefon oriunde nu e `desk`.

## Telefon culcat, mai îngust decât md (25 nov 2026)
- `usePhoneSide()` (OperandDrum.tsx): `(max-width: 47.99rem) and (orientation: landscape)` — telefon ținut culcat, dar
  sub md (ex. DevTools 932×430 cu fontul de 22px): coloana de butoane rămâne deasupra tablei, ca în portrait.
- Acolo tabla poate fi mai mare decât în portrait (până la LAND_FIT 1.4): `useViewSize` dă ca înălțime tot ecranul de
  deasupra ferestrei de explicații (nu doar ce rămâne sub butoane), fracțiile au minimum 115%. Zona nu se mai derulează
  singură (`max-md:landscape:overflow-visible min-h-fit pb-5`): se derulează pagina, iar useScrollFollow urmărește
  pagina când zona are overflow visible.
- Rotițele N1 / N2 tăiate pe jumătate (Julian): stăteau la marginea stângă a lui INTEGER / Pause / Explain to Me, dar zona
  tablei (care derulează, deci taie) începea mai la dreapta cu EDGE_5. Pe telefon (`max-md`) zona se întinde acum la stânga
  cu EDGE_5 (`-ml` + `pl` egale, conținutul nu se mută): rotițele se văd întregi, aliniate cu cele 3 butoane.
- Rotița atinsă (mărită) pe telefonul culcat sub md: 135% în loc de 150% (Julian: cu 10% mai mică); mărimea statică neschimbată.
- Tot acolo (Julian: „să nu mai micșorăm atât de mult”): înălțimea nu mai micșorează tabla sub mărimea normală (fit ≥ 1 în useAddSubFit și FitBoard, inclusiv cât apar rândurile la înmulțire / împărțire); doar lățimea o mai poate micșora. Pagina se derulează după tablă.
- Fracții, după ce s-a găsit LCM-ul (Julian): pagina (sau cadrul tablei pe desk) urcă înapoi la fracția care se amplifică (`showFractions(id)` din script, după fiecare schimbare a ei), cu tot cu numărătorul / numitorul nou scris deasupra / dedesubt. Cât ține amplificarea, `data-follow-hold` oprește useScrollFollow să tragă pagina în jos; listele / factorii LCM primesc `data-follow-done` și nu mai contează pentru urmărire. `showFractions('')` la final redă urmărirea.
- Fracții pe telefonul culcat (Julian): în timpul LCM-ului pagina coboară până se văd listele întregi — useScrollFollow (pagina) ține acum cont de fereastra de explicații lipită jos (ce e sub ea nu se vede); apoi, la prima amplificare, tabla se micșorează (`compact`: rândul fracțiilor cât spațiul dintre vârful ecranului și fereastra de explicații, FIT_MS) și pagina urcă așa încât ambele fracții să fie pe același ecran.
- Fracții, numărul mixt (Julian, toate ecranele): după „= 1 + 1 + r/d”, un pas nou „1 + 1 = 2: 2 wholes.”: cifrele 1 clipesc (highlight de două ori), apoi apare „= 2 + r/d” cu 2 evidențiat (`mix.adding`, `mix.sum`, ref `m4w`), iar de acolo sare 2 în rezultatul final. Doar când sunt 2–3 întregi (few și whole > 1).
- Împărțire, la final (Julian: „nu mai avem rezultatul final”): pagina (sau cadrul tablei) urcă la începutul tablei, ca să se vadă N1 : N2 = câtul (albastru) și cât încape din lucru (`showQuotient` în DivisionBoard, chemat de script înainte de onDone). Helper comun `revealBand(el, top, bottom)` în math/layout.ts (folosit și de fracții).
- Fracții (Julian): INTEGER / FLOAT ascunse. Pe desk dispar de tot (`desk:hidden`, restul coloanei urcă); pe telefon (portrait, culcat, land) rămân doar ca loc gol (`invisible`), ca rotița de step delay să-și păstreze locul pe rândul lor, sub cronometru.
- Fracții, tabletă / desktop (`desk`, Julian): rotițele (data-fracdrums) cu 5px mai la dreapta, pe ecran la orice zoom (`--fd` = 5px / (fit × drumZoom), `desk:translate-x-(--fd)`); pe telefon neschimbat.
- Apoi (Julian): toată tabla fracțiilor (rotițe + fracții) cu 5px mai la stânga pe tabletă / desktop (`deskNudge` în marginLeft-ul conținutului). Net: rotițele sunt unde erau inițial, fracțiile cu 5px mai la stânga.
- Corectat (Julian: „am greșit eu”): toată tabla fracțiilor cu 20px mai la dreapta față de pasul de mai sus, adică 15px mai la dreapta decât inițial (`deskNudge` = −15), pe tabletă / desktop.

> **(Înlocuită de it. 1139, 27 dec 2026, la cererea lui Julian: fereastra se stinge în 240 ms, apoi vine cealaltă, în 4 feluri — `explorer/modeWay.ts`; testOut / `leaving` nu mai există.)**
> **REGULĂ (Julian, 26 nov 2026): animațiile Learning ↔ Testing NU se mai schimbă.** Intrarea ramei (testIn), închiderea ei (testOut), intrarea Learning din stânga / dreapta cu fade (enterFromLeft / enterFromRight / enterFade, `entering`, `data-enter`), duratele și ordinea rămân exact cum sunt. Orice modificare din jur (conținutul testului, layout) trebuie verificată că nu le atinge.

## Learning mode / Testing mode (25 nov 2026)
- `explorer/ModeToggle.tsx`: comutator sub numele operației, la 20px (1.25rem), aliniat la stânga cu titlul (EDGE_5).
  Jumătăți „Learning” / „Testing” (un cuvânt fiecare: fontul minim de 18px al lui Julian nu lăsa „Learning mode” să
  încapă), butonul glisant cyan → amber. Pe telefon e în flux (sub titlu); de la desk în sus atârnă sub rândul
  titlului (absolute), iar zona din mijloc coboară cu `desk:mt-[2.875rem]` ca să nu se suprapună nimic.
- `mode` în MathExplorer (pornește pe learning; schimbarea curăță explicația: resetResult). Testing: tab-urile
  operațiilor invizibile (`invisible`, locul și lățimea rămân, fereastra de pași se aliniază la ele), banda Explain to
  Me / New Numbers / Stop ascunsă, tabla cu numerele înlocuită de `TestWindow` (deocamdată goală: „{op} · Test”),
  fereastra de pași la fel (doar „Ready to test...”), coloana rămâne: cronometru, INTEGER / FLOAT,
  Prev / Next (dezactivate în testing; de activat după ce se termină testul).
- Testing mode: ControlsColumn primește `testing` și ascunde grupul Step delay și butonul Pause (`hidden!`). Măsurarea sdShift are gardă `!g.offsetParent` (altfel, cu grupul ascuns, lățimea 0 producea buclă de update — React #185 pe telefon).
- Testing mode: fereastra de explicare stă în rama testului (TestWindow `children`, StepsWindow `inFrame`): la 0.1875rem (3px nominal) de sus, dreapta și jos lângă board (desk + lg, rama devine flex-row), de stânga, dreapta și jos sub board; în Learning rămâne în rândul ei. useStepsWindow primește `inFrame` în deps-urile măsurătorilor (elementul și părintele se schimbă). Rama: cu 10px mai la stânga (`-ml-[0.125rem]` în loc de m-2 pe stânga), pe desk se întinde pe toată înălțimea (`desk:self-stretch`), fără max-w.
- Rama testului umple toată zona tablei (Julian): 0.1875rem (3px nominal) sus, dreapta, jos; stânga −0.125rem pe telefon (padding-ul zonei e doar 2px, mai mult s-ar tăia), −0.4375rem de la md în sus (încă 5px spre stânga). flex-1 min-w-0 self-stretch, fără w-full (cu marginile ar fi dat scroll orizontal). În testing zona nu mai are pb-5 pe telefonul ținut culcat (`max-md:landscape:pb-0!`).
- Corecție (Julian: „full screen”): de la md în sus rama testului e raportată la PANOU, nu la zona tablei: 0.1875rem de sus, dreapta și jos ale panoului (în interiorul bordurii), colțuri 1.3125rem (concentrice cu rounded-3xl). Desenată prin portal în panou (`data-panel`, acum `relative`), absolute, pentru că zona tablei are overflow-auto și ar tăia-o. Marginea stângă se măsoară (ResizeObserver) din zona tablei: conținutul ei − 0.4375rem, în rem. Pe telefon (sub md, coloana deasupra) rama rămâne în zona tablei, 3px sus/dreapta/jos.
- Rama testului (Julian): intră cu propria animație `animate-test-in` (testIn în PageStyles: același pop ca popIn, dar 1.2s în loc de 0.6s, depășire doar până la 1.025, ease-out lin apoi așezare calmă); popIn a rămas neschimbat pentru restul. Marginea stângă (de la md în sus) e aceeași la toate operațiile: cel puțin titlul cel mai lat (MULTIPLICATION, măsurat cu o copie ascunsă a h1-ului pentru fiecare nume din OPERATIONS → `labels`) + 1.25rem. `data-test-frame` pe ramă, pentru verificări.
- Testing → Learning (Julian): rama nu dispare brusc. MathExplorer ține `testLeaving` și randează încă o TestWindow `leaving` (fără fereastra de explicare, care e deja înapoi în rândul ei) peste tabla care a revenit; animația `testOut` (PageStyles, 1s, cubic-bezier(0.65,0,0.35,1)): clip-path inset de la stânga spre dreapta (marginea stângă alunecă spre dreapta, textul nu e strivit; colțurile prin `--test-r`) + opacity → 0; la animationend (sau după 1.3s) `onLeft` o scoate. Pe desktop / tabletă e în panou (portal) ca înainte. Pe telefon zona tablei coboară când revin Explain / New / Stop, deci rama care se închide e pusă în panou exact unde era (`phoneBox`, ținut de rama afișată; măsurat cu offsetWidth/Height + centru, ca să nu prindă scalarea animației de intrare). Revenirea în Testing în timpul închiderii o anulează.
- Corecție Testing → Learning (Julian: nu totul afișat direct în spate): Learning nu se vede la început. `entering` în MathExplorer pune `data-entering` pe panou 1.6s; elementele doar-Learning au `data-enter` (zona tablei = "l", fereastra de pași = "r", restul — band-ul inline și cel din coloană, tab-urile, Step delay, Pause — după centrul lor față de mijlocul panoului, egal → dreapta) și primesc `data-enter-dir` într-un useLayoutEffect. CSS (PageStyles): enterFromLeft / enterFromRight, doar `from` (opacity 0, translateX ∓2.5rem), 1s ease-out, delay 0.5s (= jumătatea închiderii ramei, care se stinge în același timp); panoul are overflow-x: clip cât intră. La final un `resize` sintetic, ca măsurătorile care au văzut cutiile mișcate să se refacă (verificat: pozițiile după = înainte).
- Corecție (Julian: numerele veneau din dreapta și apoi alunecau spre stânga): tabla își pune cifrele / tamburii după poziții măsurate pe pagină, deci zona tablei mutată cu transform le decala, iar la `resize`-ul de la final săreau înapoi. Zona tablei are acum `data-enter="f"`: doar fade în locul final (enterFade, 1s, delay 0.5s), fără mișcare. Și măsurarea sdShift (Step delay pe telefon) scade transform-ul de intrare al grupului (DOMMatrix m41), altfel aduna alunecarea în shift. Verificat: pozițiile (fără transform-ul de intrare) nu se schimbă deloc pe tot parcursul, pe desktop, tabletă, telefon vertical și culcat.
- Telefon vertical în Testing (Julian: „Ready to test...” sub ecran, pagina avea scroll): `PHONE_TEST_FIT` în MathExplorer — panoul `max-md:portrait:h-dvh overflow-hidden`, zona din mijloc `max-md:portrait:min-h-0`, fără minHeight-ul colBottom în testing, rama fără min-h (`max-md:portrait:min-h-0`). Rama umple exact ce rămâne sub controale, banda închisă „Ready to test...” e mereu pe ecran, nimic nu face scroll (verificat 390×844, 390×560, 360×640). Telefonul ținut culcat rămâne cu scroll (sub controale ar rămâne prea puțin loc pentru ramă).
- Telefon în Testing, a doua corecție (Julian: „ridic-o”, fără scroll): golul de sub comutator era bara de tab-uri ascunsă doar cu `invisible` (ocupa ~2.5rem). Pe telefon tab-urile sunt acum `max-md:hidden` în testing (desk: tot invisible, ca să nu se miște header-ul), deci cronometrul, butoanele și rama urcă (~60px). Zona tablei are `overflow-hidden!` în testing (fără scrollbar de la fracțiuni de pixel). Panoul: colțuri `rounded-2xl` (1rem) în loc de rounded-3xl (Julian: mai puțin rotunjit); rama testului concentrică: 0.8125rem (`--test-r` la fel).
- Sub md în Testing (Julian, Galaxy S23 Ultra 384×824; și tabletă): rama se oprea la padding-ul din dreapta al panoului (~20px nefolosiți). Zona tablei trece peste el în testing (`max-md:-mr-3 sm:max-md:-mr-5`, = p-3 / sm:p-5 ale panoului), deci rama e la 3px de marginea din dreapta și de jos, ca pe desktop. Verificat 384×824, 900×1280, 824×384: dreapta/jos 0.1875rem, fără scroll orizontal.
- Golul negru de sus pe telefonul real (screenshot Julian, Galaxy S23 Ultra, Chrome): rădăcina avea `min-h-screen` (100vh = înălțimea cu bara de adresă ascunsă, mai mare decât ce se vede) și main `justify-center`, deci panoul (min-h-dvh) era centrat în ea, cu gol sus (și jos). Acum rădăcina e `min-h-dvh` și main `justify-start desk:justify-center`. În emularea DevTools nu se vede (acolo vh = dvh) — de verificat pe telefon. Desktop neschimbat (panoul la aceeași poziție).

## Testul de adunare (26 nov 2026)
- `components/testing/`: `additionModel.ts` (nivelurile; Beginner = 18 adunări, 6 grupe × 3 în ordinea lui Julian: 1 cifră fără transport, 2 fără, 1 cu, 2 cu, 3 fără, 3 cu; „cu transport” = cel puțin o coloană; numere la întâmplare, unice în test, prima cifră ≠ 0; Medium / Advanced / Pro afișate „soon”, nedefinite), `useAdditionTest.ts` (setup → running → done; timer: No time / Timer în minute întregi 1–60, numărătoare inversă, la zero testul se termină și ce lipsește e greșit; Retake = aceleași numere, New test = altele; după test Prev / Next din coloană trec prin întrebări (`review`); istoricul ultimelor 10 rezultate în localStorage `math-explorer-test-history`), `AdditionTest.tsx` (UI-ul din ramă). NU numi un fișier `AdditionTest.tsx` și altul `additionTest.ts`: pe macOS sunt același fișier (de aceea `additionModel.ts`).
- MathExplorer: `useAdditionTest`, resetat la intrarea în Testing și la schimbarea operației; în Testing TIME ELAPSED = timpul testului, Prev / Next = review, fereastra de pași (în ramă) = jurnalul testului („4. 23 + 45 = 68 ✓”, „Done! Score …”). TestWindow are prop `content` (zona derulabilă `steps-scroll`); celelalte operații: încă „The test will appear here.”
- Verificat în Chrome (desktop și 384×824): 18 întrebări, scor, greșelile marcate, Prev / Next, Retake cu aceleași numere, timer de 1 minut → „Time's up”, fără erori; generatorul verificat pe 2000 de teste (cifre, transport, ordine, fără dubluri). Istoricul de test șters din localStorage după verificare.
- Butoane 3D în test (Julian): `PUSH` în AdditionTest.tsx = stilul lui Pause (gradient stânga→dreapta cu banda de lumină puțin la dreapta mijlocului, muchie sus luminoasă, jos întunecată, umbră; apăsat coboară 2px și umbra se strânge). Start test #00994c, Cancel test #c70050 (nou: în timpul testului, lângă Check; înapoi la setup, nimic notat sau salvat, jurnal „Test cancelled.”), Check / Retake în amber-ul lui Pause. Pe telefon px-3 și gap-2, ca Check + Cancel să încapă pe un rând.
- Intrarea ramei (testIn) la cererea lui Julian: 1.5s în loc de 1.2s (doar puțin mai lent; forma animației neschimbată).
- Aceeași durată în ambele sensuri (Julian): intrarea ramei 1.5s; ieșirea ramei (testOut) 1.5s; Learning intră de la jumătatea ei (delay 0.75s) în 0.75s, deci totul se termină tot la 1.5s. Plase de siguranță: onLeft la 1.8s, `entering` scos la 1.7s.
- Fără cursorul „interzis” (Julian, estetic): niciun `cursor-not-allowed` în proiect; un buton dezactivat are cursorul obișnuit (`disabled:cursor-default`), se vede oricum că e inactiv.
- Culori greșit / corect în test (Julian): pătrățelele întrebărilor greșite au fundal #c80453 (text alb, margine #8f0339); răspunsul greșit e scris în #c80453, rezultatul corect în #00994c (în review: rezultatul din coloană e mereu cel corect, verde; „Your answer” roșu sau verde); fără ✗ nicăieri (feedback: „1 + 1 = 2, not 3”; jurnal: „(correct: 2)”). ✓ rămâne la răspunsurile corecte.
- Testul, poziții fixe (Julian): coloana cu numere are lățimea celui mai lung rezultat din tot testul (`widestResult`, `numbersWidth`: cols × (1ch + 0.15em) + 0.75rem), aliniată la dreapta; numerele, câmpul de răspuns, Check / Cancel și textul de review stau în același loc la toate cele 18 întrebări (verificat: aceleași x la toate). Cifrele aliniate cu cifrele din câmp (`NUM`: pr = 0.25rem + 1px). Textul de review dublat (pe telefon 1.25rem / 1rem, ca să nu se rupă pe multe rânduri), ✗ roșu (#c80453) după răspunsul greșit, pătrățelele întrebărilor +20% (2.4rem, text 0.9rem).
- La verificări: rezultatele salvate ale lui Julian (`math-explorer-test-history`) se pun înapoi; un reload al paginii (HMR) pierde variabilele din window, deci intrările mele (teste de ~2.5s) se scot după durată.
- ✓ verde (#00994c) după răspunsul corect în review (Julian); în feedback-ul din timpul testului era deja verde.
- **Deploy-ul pe GitHub Pages a picat de la commit-ul de 00:17 (26 nov):** `next build` rulează ESLint și se oprește la erori; în AdditionTest.tsx era `Time's up` ca text JSX (react/no-unescaped-entities). Reparat cu `{"Time's up"}`. De acum, înainte de raport, rulez și ESLint (nu doar tsc). Local, pluginurile nu se găsesc din cauza pnpm; merge așa:
  `NODE_PATH=$(cd node_modules/.pnpm/eslint-config-next@*/node_modules && pwd) npx eslint components app` → trebuie 0 errors (avertismentele exhaustive-deps sunt vechi și nu opresc build-ul).
- Testul pe telefon, cu tastatura deschisă (Julian: nu se vedeau câmpul, Check, Cancel test): `app/layout.tsx` are `viewport.interactiveWidget = "resizes-content"` (tastatura micșorează pagina, deci h-dvh = partea rămasă vizibilă). Cât rulează testul (`cover`), pe telefon vertical rama acoperă tot panoul (3px înăuntru, `fixed` — containing block e panoul, care are backdrop-filter —, z-40, fundal opac #17181f), peste titlu și controale: întrebarea, progresul, câmpul, Check / Cancel test și banda „Ready to test...” încap deasupra tastaturii (verificat la 384×400). E același element (doar clase), deci animația de intrare nu se reia; la Cancel / final revine în locul ei. Formularul e adus în vedere (scrollIntoView nearest) la fiecare întrebare.
- Telefon (sub md): comutatorul Learning / Testing la 0.5rem sub titlu (`max-md:mt-2` în Title, în loc de 1.25rem), Julian: ~10–15px; tot ce e dedesubt urcă ~16px (verificat 384×824, fără scroll).
- Telefon: comutatorul încă ~4px mai sus (`max-md:mt-[0.3125rem]`, ~7px sub titlu). Setup-ul testului pe telefon: Level → Timer → Start test (lista celor 18 adunări și Last results după el, `max-md:order-1/2`), gap-4; pe S23 (384×824) Start test e la 600–648, vizibil fără scroll.
- Testul pe telefon, compact (Julian, S23): câmpul de răspuns 10px mai lat spre stânga (`max-md:-ml-[0.625rem]`); în timpul testului: întrebarea și grupa pe două rânduri scurte cu timpul rămas lângă ele (fără eticheta „Time left”, zoom 0.8); coloana 1.75rem cu leading-none, butoane py-1.5, spații mai mici, „Addition · Test” mai sus (pt-3). `cover` nu mai depinde de orientare: cu tastatura deschisă un telefon ținut vertical e „landscape” pentru media queries, deci rama acoperă panoul la orice `max-md`, iar panoul e `h-dvh` cât rulează testul. La redimensionare (tastatura) formularul e adus din nou în vedere. Verificat 384×824 / 380 / 360: titlul ramei, întrebarea, timpul, câmpul, Check, Cancel test și banda de jos se văd toate.
- **Corecție (Julian, supărat pe bună dreptate):** cu rama peste controale, pe telefon dispăruse TIME ELAPSED în timpul testului. Acum în ramă, sub „Question N / 18 · grupa” (pe un rând), pe telefon (`md:hidden`): „TIME ELAPSED” + cifrele (zoom 0.7, aliniate la dreapta) și, cu timer, „TIME LEFT” pe rândul următor. Desktop: neschimbat (TIME ELAPSED în coloană, Time left în rândul întrebării). Atenție: fontul minim al lui Julian (18px) face etichetele mici mult mai late — nu le pune lângă alte lucruri pe același rând pe telefon. Verificat 384×824 / 360, cu și fără timer: ceasurile întregi, fără depășire orizontală.
- Răspunsul se scrie de la dreapta la stânga, ca la adunarea pe coloană (Julian; peste tot): cursorul stă mereu în stânga cifrelor (`keepCaretLeft` la fiecare schimbare, focus și select), deci cifra nouă intră în fața celor scrise (unitățile întâi); Backspace (beforeinput `deleteContentBackward`, merge și pe tastatura de telefon) scoate ultima scrisă (cea din stânga); peste limita de cifre (cifre + 1) apăsările se ignoră. Verificat cu taste reale în Chrome: 5, 8 → „85”; Backspace → „5”; 1, 7, 9 → „15”.
- Corecție la scriere (Julian): ultima coloană (cea din stânga) se scrie cum se citește, poate avea două cifre (8 + 3 + transport → „1”, „2”). Cursorul: `caretAt(v) = max(0, v.length − (cifre − 1))` — în stânga cât timp se scriu celelalte coloane, apoi după cifrele ultimei coloane; Backspace scoate cifra de dinaintea cursorului (ultima scrisă). La o singură cifră totul se scrie normal. Verificat cu taste reale: 8 + 5 → „1”, „3” = 13; 792 + 702 → „4”, „9”, „1”, „4” = 1494; Backspace → 194.
- Coloanele pentru scriere = cifrele numărului mai lung (`columns = max(len a, len b)`), nu `q.digits` (Julian: numerele pot avea lungimi diferite; ultima coloană e cea din stânga a numărului mai lung, cu tot cu transport, ex. 952 + 48 → 0, 0, „10” = 1000; 95 + 9 → 4, „10” = 104). Limita de cifre: columns + 1. Simulat pe 20 000 de perechi de lungimi diferite (0 greșeli) și verificat cu taste reale (786 + 924 → 0, 1, 17 = 1710).
- Cursorul stă MEREU la stânga tuturor cifrelor (Julian), și la ultima coloană. Locul cifrei noi nu mai depinde de cursor: `beforeinput` `insertText` e oprit și cifra e pusă de cod la `slot(v, cols) = max(0, v.length − (cols − 1))`; Backspace scoate cifra de la slot − 1 (ultima scrisă). Verificat cu taste reale: 686 + 592 → 8, 7, 1, 2 = 1278, cursorul la 0 după fiecare; Backspace → 178.
- Corecturi în rezultat (Julian): cursorul se poate pune oriunde (click, atingere, săgeți) — nu mai e forțat la stânga la focus / select; doar după o cifră tastată sare la stânga (`snapLeft`). Cu cursorul în altă parte: Backspace / Delete le face browserul (cifra de lângă cursor), iar cifra tastată intră la cursor (sau înlocuiește selecția). Cu cursorul la stânga: cifra merge după regula coloanelor (`slot`), Backspace scoate ultima scrisă. Verificat cu taste reale: 1147 → →→→ Backspace → 117 (cursor 2) → 9 → 1197, cursorul la 0.
- Graficul rezultatului (Julian): `components/testing/ResultChart.tsx`, sub Retake / New test / Change level — un inel 3D în SVG (elipsă înclinată: fețele de sus, peretele exterior al jumătății din față, peretele interior al jumătății din spate văzut prin gaură, umbră pe „podea”), verde (#00994c, gradient 3D) = corecte, roșu (#c80453) = greșite (și cele fără răspuns), scorul în mijloc, legendă „Correct answers / Wrong answers” cu număr și procent. Gradientele `userSpaceOnUse` pe tot inelul (altfel fiecare bucată de sfert avea gradientul ei și se vedeau dungi). Pe telefon legenda pe un rând (nowrap, text-sm).
- Atenție la `device_commit_files`: poate scrie o copie veche din outputs dacă fișierul tocmai a fost schimbat; verific cu md5sum după commit.
- Telefon (Julian): legenda graficului întâi, la 0.25rem (4px nominal) sub butoane și aliniată cu Retake, inelul la 0.3125rem (5px) sub ea (`max-md:flex-col`, legenda `max-md:order-first`, `max-md:-mt-[0.75rem]` față de gap-4). Verificat 384×824.

## Moved out of START HERE (26 Dec 2026, refactor step B) — word for word; where it contradicts NOTES-CLAUDE.md, that one wins

### 2. Where things are
- (it. 956) Since the refactor of it. 954: components/testing/ has `lessons/` (lessons*.tsx, lessonExamples, lessonCount, lessonsTour), `model/` (*Model, make / choices / tests), `pics/` (*Pics, lessonPics, linePics), `pdf/` (ExportPdf, TestPdf, pdfDemo); boards are React.lazy in operations/registry.tsx (`B`, preloadBoard / preloadBoards) except AddSub / Multiplication / Division; Slope & Lines geometry in operations/lines/linesGeo.tsx.
- Project: `/Users/julian/react/nextjs/math-explorer`. In device_bash: `$HOME/mnt/math-explorer`. Stack: Next.js 15
  (app router), React 19, Tailwind CSS 4, TypeScript strict (`noUnusedLocals`/`noUnusedParameters`), pnpm.
- The app runs at the ROOT: http://localhost:3000/ — there is no basePath. Requests to /math-explorer give a 404 locally;
  that is the GitHub Pages path, and it's not a bug.
- Deleting files on the device needs device_request_delete_permission (granted per session for the project folder).
- `claude-tools/` (in the project) holds:
  - `build.js` — builds the real app into one HTML file;
  - `build_changes.py` — the changes page;
  - `shot.py` — a playwright screenshot plus page errors;
  - `chrome-helpers.js` — openStep / check for the Chrome tests (old; prefer layout-tests.js).
  - `layout-tests.js` (it. 330) — the saved checks, object `T` (see §3, point 4).
- Main files (state after it. 334):
  - `components/MathExplorer.tsx` — the page; mode logic (Learning · Lessons · Testing: changeMode, backFromFrame,
    fromLearning / fromLessons / fromTest, the Leave dialogs); `framed` = Lessons or Testing (frame look), `testing` =
    the test only, `lessonsOn`. Tests, lessons and the tour are React.lazy (loaded on idle, it. 333).
  - `components/explorer/usePageModes.ts` — useTests (the 5 tests), useLeaveGuards, useFrameEnter, useEnterAnimations.
  - `components/explorer/` — ModeToggle.tsx (SlideToggle, N parts; ModeToggle 3 parts, 14rem), PageStyles.tsx (ALL
    keyframes / animation classes), OperationTabs (sliding tint, it. 317), Title (name slides in / out, it. 319–320),
    TestWindow (the frame of Lessons AND Testing: one placement rule, it. 325–327; `enter` slide, it. 329), HowToUse
    (the tour's engine; it. 335: its stops are in tourStops.ts — Learning, STOPS + TOURS — and lessonStops.ts — Lessons;
    the finders, Act / Stop and TOUR_SPOKEN_MS in tourHelpers.ts) + HowToUseButton, ControlsColumn, ExplainBalloon (only
    the balloon since it. 335; the voice — voiceSay, useVoiceProg, Kokoro, on / off — is in voice.ts, 🔊 ▾ and Tip in
    VoiceControls.tsx; Lessons / TryIt / TestDemo import from there), …
  - `components/testing/` — the tests, split (it. 330): AdditionTest.tsx (entry + re-exports), testUi.tsx (buttons,
    colours, Column / Num / Frac, TestDialog, Leave / Resume / LeaveLesson dialogs), TestSetup, TestRunning, TestDone,
    demoSteps.tsx (Show me how's steps, all operations, demoStepsSigned), TestDemo.tsx (Demo; markSaid / saidMarker /
    nodeText), additionModel.ts (questions, makeExamples, Question.sx / sr / sn / sneg / sv for signs),
    useAdditionTest.ts, ResultChart.tsx.
  - Reset progress (it. 355): testing/LessonsReset.tsx (LessonsResetButton, lessonIdsDone — ids by letter a/s/m/d/f, light:
    MathExplorer loads it at once), in TestWindow's `extra` left of How to use; useLessons.reset(ids).
  - Voice only (it. 344): voice.ts useVoiceOnly / setVoiceOnly (localStorage `math-explorer-voice-only`), VoiceControls
    `words` (the Aa button) and VoiceOnly (speaker + Say it again) — used by the balloons of Learn, Show me (TestDemo, also
    in Testing) and Try it.
  - Counting in Learn pictures (it. 348): testing/lessons/lessonCount.tsx — CountCtx (Learn gives key, words, voice, heard), useCount(g, n)
    (how far the g-th „Let's count: 1, 2, 3.” sentence has got), countWords(n). Blocks has h (hundreds) and cH / cTen / cTens / cUnits; Dots cA / cB / cAll; AwayDots cAll / cLeft; Groups cGroups / cAll;
    Share cAll / cEach / cRest; PlaceNum cPlaces (from the right). Dots counted: red ring + number inside (DotNum).
  - Lessons (it. 316–331, 337): Lessons.tsx (list, lesson, Learn), testing/pics/lessonPics.tsx (pictures; it. 337 adds Groups,
    TableRow, MulColumn, TIMES), testing/lessons/lessonExamples.tsx (random examples, LessonDef — `op: 'sub' | 'mul'`, `noTry`; mulExamples,
    gm), testing/lessons/lessonsAdd.tsx (a1–a10), testing/lessons/lessonsSub.tsx (s1–s8), testing/lessons/lessonsMul.tsx (m1–m9, it. 337), testing/lessons/lessonsDiv.tsx (d1–d8) and testing/lessons/lessonsFrac.tsx (f1–f8, it. 338; pics Share, DivLine, Frac, Pie, Bar; examples opExamples / gd / gf), useLessons.tsx (open lesson, progress in
    localStorage `math-explorer-lessons`), TryIt.tsx (Try it: plan(q) → asks; division / fractions: tryDivFrac.tsx — planDiv / planFrac, DivBoard / FracBoard, 'num' asks), testing/lessons/lessonsTour.ts (the tour's handle).
    A new operation's lessons (recipe, as done for multiplication in it. 337):
    1. `lessonsXxx.tsx` with LessonDef[] (id, part basic/advanced, op, title, sub, examples, pages: () => Page[] — text JSX
       read aloud, pic a picture from lessonPics); `noTry: true` when Try it can't do that kind; no `examples` = Learn only.
    2. testing/lessons/lessonExamples.tsx: an `xxxExamples(list)` built on additionModel's makeQuestion(g, used, …, op) (as the test makes
       them), and the `op` value in LessonDef.
    3. Lessons.tsx: `lessonsOf`, the intro verb (Learn to …), `makeQs` (op → xxxExamples), the TryIt `word`, `tryAt`
       (the lesson the Lessons tour opens for Try it — one with a carry / borrow, that has Try it).
    4. MathExplorer.tsx: add the op to `onAddition={…}` (else "coming soon") and to the HowToUseButton `extra` condition.
    5. TryIt.tsx: a branch in plan(q) for the op (asks: digit / carry / choice), the Board's sign and the "✓ Correct!" text.
       Show me needs nothing: it is the Testing demo (demoSteps has every op).
    6. Check: list, every Learn page (pic fits: scrollWidth = clientWidth), Show me plays, Try it solved with one wrong
       answer (data-try-keypad data-expect), the Lessons tour — on 1456×828, 390×844, 844×390, 820×1180, 1180×820.
       Lessons are lazy-loaded: after editing them, RELOAD the page (HMR keeps the old chunk).
  - Times table (it. 477): explorer/TimesTable.tsx — Multiplication / Learning, under Explain to Me's band in the controls
    column (ControlsColumn `under`, not on a phone yet). 11 × 11 (1–10 keys, radio), or 3 × 3 (the number ± 1, re-centres)
    when the column has no room (key < 20px). (it. 478) Exactly as wide as the band's frame ([data-band-col]), keys a
    fraction of a pixel if needed. Lines (#ccffff / #222b2b) on the chosen column's / row's edges; the answer
    green. `timesApi`: pick / reset / look(c, r) (animated, returns ms until the answer shows) / jump(c, r) (at once,
    for Prev / Next). (it. 479) multiplication/script.ts uses it for every digit product (stage 2 done).
    (it. 480) Phone (not desk): `compact` — a pop-up in <body> (portal: the panel's backdrop blur breaks `fixed`), bottom
    right over the steps strip, z-42: opens only at the explanation's first product (look) for ms + 1.5 s, or by its
    "× Table" key when nothing runs (`popup: true` → the script doesn't use it for the other products). The small table
    has dot strips (⋯ / ⋮) where numbers are left out. (it. 483) Tours: tourStops `timesStop` (How to use, Multiplication)
    and in Take a Tour's "Some parts…" stop (after Fractions): showTimesTable — the hand presses 4 on top, 6 on the left,
    each when the words say it (a.at), 24. `timesApi.open(on)` opens the phone's table for them; `[data-times]` is the
    table's box (find). (it. 484) Show me (TestDemo — Lessons and Testing): `sizeRem` (size from outside) and
    `apiRef` (its own remote); DemoStep `tt` (c on top, r on the left; `look`: the step that says so) in demoStepsMul1 /
    Mul2; TestDemo follows the steps (going on: look, else jump). `useDeskLayout()` exported from TimesTable.
    (it. 485) Lesson m2, a new 3rd Learn page: `TablePic` (TimesTable.tsx) presses c on top and r on the left
    by itself 1.6 s after the page shows. The times-table plan is done; next: the old open items (Try it m6–m9 done it. 486–487; Voice only
    in the tours, Learning's band at 1456×828). Lines: edges #ff0066 (it. 481; were #f1fefe), core white (it. 499; was #222b2b). Second number (it. 499): its line runs out while the first one's part past the answer slides back, together (`syncMs`); no fading tail any more. Its CSS is in the file (`.tt-*`). Disabled while an
    explanation runs; rises (FLIP) when the band leaves the column. Band glide: MathExplorer `bandWas` ([data-band-head] /
    [data-band-col]) — the band switches column ↔ title row when Pause/«/» fit there (useHeaderBand), now animated.
    Plan agreed with Julian: 2) the explanation presses the table for each digit product ("Let's look in the table" only
    the first time; 0 without the table; old answers vanish), voice modes as everywhere; 3) phone: the 3 × 3 table in a
    free corner, portrait and landscape.
    Julian's way of working (8 Dec): look and behaviour are tuned first in an inline mock-up in the chat (fast), then put
    in the app in one iteration. Note: Julian's real Chrome window is ~2056×1169 CSS px (root 22px); 1180×820, 1280×800
    and 820×1180 count as `phone` there (not desk).
  - `components/math/` — the Learning boards, SevenSeg, shared.tsx, …

- (it. 494, refactor — split files, nothing changed in behaviour; the old files re-export, so imports elsewhere stay):
  testing/demoSteps.tsx → testing/demo/{core,sub,mul,div,frac,signed,pane,said}.tsx (demoSteps.tsx keeps the dispatcher
  and the addition steps); explorer/tourStops.ts → explorer/tours/{addStops,shared,probStops,generalStops}.ts
  (tourStops.ts keeps TOURS); testing/testUi.tsx → testing/ui/dialogs.tsx (TestDialog, Leave / Resume / ProbResume /
  LeaveLesson dialogs); testing/model/additionModel.ts → testing/model/{make,choices,tests}.ts; explorer/ControlsColumn.tsx →
  explorer/PauseNav.tsx; explorer/ExplainBalloon.tsx → explorer/AddStrip.tsx.
  (it. 497, part 2 — hooks taken out of the big components, unchanged inside): ExplainBalloon → explorer/balloonPlace.ts
  (`placeBalloon(say, view, box, panel)`, `Pos`, `barsTop`); ControlsColumn → explorer/columnLayout.ts (`useColumnLine`,
  `usePhoneFit`); TestDemo → testing/demo/useDemoArrow.ts (the pointers, Play / balloon into view) and
  testing/demo/useDemoMotion.ts (carry down / up, band flash, digits fitted); MathExplorer → explorer/pageMotion.ts
  (`useFrameScroll`, `useBandGlide`, `useBoardNudge`); TestRunning → its two dialogs in testing/ui/dialogs.tsx. Biggest
  files now ~44 KB (MathExplorer, TestDemo), the Running / Demo components themselves still one piece each.

- **(Julian, 8 Dec 2026 — the sizes to check from now on; this replaces the older lists of 9 / 17 sizes below)**
  Tablets of 10–13 inch (iPad, Galaxy Tab) get the desktop layout at a real tablet's 16px font, so they are not checked
  one by one. Check only:
  1. phone, at a real phone's font (`T.root16 = true` — it. 500: opens a w·22/16 × h·22/16 window, because media queries
     use the BROWSER's font, not the page's; setting the page's font to 16px — as before it. 500 — was wrong): portrait
     390×844 and 360×800, landscape 844×390 and 667×375;
  2. desktop: 2056×1169 (Julian's) and 1456×828;
  3. one tablet: iPad held upright, 820×1180 (16px) — the narrow desktop (steps window under the board); covers the
     Galaxy tabs too.
  Hover (balloon hold, button names) can't be seen on a tablet: say so when it matters.

- (it. 516) Start page: `app/(site)/` (sign in `/`, signup, forgot-*, privacy, what-we-do, explore-math, contact) with
  `components/site/` (SiteShell, SiteTabs, fields, ForgotForm, site.css); shared tabs `components/ui/snakeTabs.tsx`;
  accounts `lib/accounts.ts` (hard-coded, PBKDF2 fingerprints; passwords never written in the project); the app at
  `app/explorer/page.tsx`. Details: notes/history-395-424.md, it. 516–518.

### 3 (part of point 4)
   Older: Chrome, in Julian's tab on localhost:3000. Paste the helpers from `claude-tools/chrome-helpers.js`; keep their
   source in sessionStorage, because the tab reloads on every file save. They test inside an iframe of a given size.
   - Sizes always: desktop **1456×828**, tablet **820×1180** and **1180×820**, phone **384×824** and **824×384**.
   - **The full device list (Julian, 30 Nov: "every phone, Apple and Android, every desktop") — 17 sizes:**
     - phones portrait: iPhone SE 375×667, iPhone 390×844, Pro Max 430×932, Android 360×800, Pixel 412×915, 384×824;
     - phones sideways: 667×375, 824×384, 932×430;
     - tablets: iPad mini 768×1024, 820×1180, 1180×820;
     - desktops: 1280×720, 1366×768, 1456×828 (his), 1920×1080, 2560×1440.
   - Scripted checks in `claude-tools/chrome-helpers.js` (paste, keep the source in sessionStorage, eval again after each
     reload):
     - `check2(W,H)` — Show me how: layout (balloon, X, buttons, ? dialog, switch, badge) and the Play/explanation logic;
     - `check3(W,H)` — the write-mode test: types an answer and the last carry, which must come down by itself; Check
       on, boxes inside the frame, no overlap, no overflow.
     Run BOTH on all 17 sizes after any change in Testing (each call < 45 s: one or two sizes per call). Then LOOK at
     screenshots of at least the smallest phone (360×800), the short sideways phone (667×375) and one desktop.
   - When done, `location.reload()` the tab: it is Julian's own app and must not be left on a test iframe.
   - Last full run: 30 Nov 2026, iteration 206 — all 17 sizes OK for check3 (check2 at it. 205).
   - Look at screenshots (zoom on the region). Screenshot coordinates are in a 1456-wide frame.
   - To look at a moment of an animation, freeze it (see chrome-helpers.js).
   - **Test history:** before a run that finishes a test, save `localStorage['math-explorer-test-history']` in
     sessionStorage.savedHist, and put it back afterwards.
   - Each javascript_tool call must finish in under 45 s. Split long runs, or run them in the background and read
     window.LOG later. Timers in a hidden tab are throttled: odd timings there aren't bugs.
   - Real phones can't be driven from here; sizes are emulated. Say so when asked about devices.

### 5. The iteration pipeline (cloud workspace) — and rebuilding it from scratch
Layout:
- `/home/claude/appbuild/build.js` (a copy of claude-tools/build.js);
- `/home/claude/mxiter/`, containing build_changes.py, shot.py, `iteration` (the number), `site/` (app.html +
  index.html), and `prev/` (snapshot of the last published iteration).

Rebuild:
1. Stage into `/mnt/user-data/uploads/math-explorer/` with device_stage_files (max 50 files per call, so several
   calls):
   - all of `components/**` (~51 files), `app/globals.css`, `app/layout.tsx`, `lib/testStore.ts` + `lib/api.ts` (build.js bundles
     lib/testStore.ts since it. 226; build_changes.py also diffs lib/), NOTES-CLAUDE.md, claude-tools/*;
   - these 11 node_modules files (paths under node_modules/.pnpm/, versions as in build.js):
     - react@19.3.1 …/react/cjs/react.production.js and react-jsx-runtime.production.js
     - react-dom@19.3.1_react@19.3.1 …/react-dom/cjs/react-dom.production.js and react-dom-client.production.js
     - scheduler@0.28.0 …/scheduler/cjs/scheduler.production.js
     - typescript@5.9.3 …/typescript/lib/typescript.js
     - tailwindcss@4.3.4 …/tailwindcss/dist/lib.js, index.css, theme.css, preflight.css, utilities.css
   - If the versions changed (pnpm update), fix the paths in build.js.
2. `mkdir -p /home/claude/appbuild /home/claude/mxiter/site`, then copy the scripts into place.
3. `cp -r /mnt/user-data/uploads/math-explorer /home/claude/mxiter/prev`. The first diff will then be empty; that's fine.
   Playwright with chromium is needed by shot.py; if it is missing, skip shot.py.

Each iteration (N = the next number):
1. device_stage_files of the changed files (plus NOTES-CLAUDE.md).
2. Run:
   `sleep 2; cd /home/claude/mxiter && grep -c "<something new>" /mnt/user-data/uploads/math-explorer/<file> && echo N > iteration && node /home/claude/appbuild/build.js /mnt/user-data/uploads/math-explorer site/app.html && python3 build_changes.py prev /mnt/user-data/uploads/math-explorer site/app.html site/index.html "Iterația N — <titlu scurt>" && python3 shot.py`
   (shot.py must print `[]`, meaning no page errors).
3. Publish with the Artifact tool: file_path /home/claude/mxiter/site/index.html, url = the changes page (§7), label
   "Iterația N".
4. ONLY AFTER publishing: `cd /home/claude/mxiter && rm -rf prev && cp -r /mnt/user-data/uploads/math-explorer prev`.
   If you copy it before the build, the diff comes out empty.
5. Write the new version into §7 (sed on the device), add the entry to the Journal, rotate (§8).

### 7. Changes page and the last iteration
- **Last iteration: see the START HERE header (line 5).** The changes page has not been rebuilt since it. 675 — the iteration report is the chat + this file; rebuild it only if Julian asks.
- (10 Dec 2026, after it. 577, new session) PC7xy… is NOT found from this session → new page: https://claude.ai/artifact/As8e1RKbPeVDiuaMhuLr4W (slug 4fe224c0-479c-4d11-a792-ef4bf17a7367), version 1796962096-ff64 = it. 616 (uncommitted changes vs HEAD df52f20d). Built on the device: `git archive HEAD components app lib` → $HOME/mxw/prev, build.js + build_changes.py run there, page copied to .mxbase/changes/ (gitignored) to stage it. Use THIS slug next.
- (it. 477) published again to the OLD slug 4a8cc00b-3744-4fe8-9bee-f9c599011a4d (https://claude.ai/artifact/ACw4xhBL7HTGmsyQRApazQ) — the one Julian has open; PC7xy… could not be found from this session. Last version after iteration 570: 1796890317-987c. Try get_artifact on both; use the one that answers.
- (it. 571) the session of 10 Dec publishes to https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (= the page Julian has open, claude.ai/code/artifact/b3b6863c-993b-40a2-9ca6-726347039868; ACw4… can't be read from that session); last version after iteration 577: 1796919355-32f1
- https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (since it. 335: the old slug 4a8cc00b… / ACw4… can't be read from new
  sessions; publish with the Artifact tool to this URL; last version after iteration 476: 1796738737-92e0)
- Left: a tree of the files changed in this iteration. Right: a GitHub-style diff against the previous iteration,
  and the real app below. The older slugs in notes/history-*.md are no longer used.

### 0. Resuming after an interruption — do this first
000. (26 Dec 2026, 21:00) **UNDER WAY: the refactor.** Section „REFACTOR PLAN” below: rules, steps with ticks, the net (`claude-tools/refactor/README.md`). Julian said yes to the plan (26 Dec, 22:35), a commit for each step included.
00. (26 Dec 2026) Volume and Areas of Solids: how their pictures and window are now = R27 in Repere. Both are done on every size (it. 1112–1115); to try on a real phone / tablet: the strip beside the figure (it. 1114), the voice on "r′", "B′".
0. (24 Dec 2026) Square Roots (`radicals`) is built: board, lessons, tests (it. 1068, Repere R26). Julian saw it on the phone: nothing to change. The buttons of the whole app, their layout and the check of every subject are DONE too (it. 1069–1077; the rules: CENTRAL RULE and THE BUTTONS below). Later, his to choose: trigonometry, geometry in space.
1. Read this whole file (it is short on purpose). The Journal at the bottom has the last 15 iterations; big changes / hard bugs are in Repere; every older iteration is one line in notes/index.md.
2. The project is on Julian's Mac. Reach it with the device tools (mcp__remote-devices__*): device_bash in
   `$HOME/mnt/math-explorer`. Chrome is reached with Claude in Chrome: Julian's tab on http://localhost:3000; the dev
   server is already running (`pnpm dev`; port 3000).
3. Run `npx tsc --noEmit -p .` once to see that the project is clean.
4. The cloud pipeline (/home/claude/...) is LOST in a new session. Rebuild it as in §5 before the first publish.
5. Get the changes page's live version: Artifact read on https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (§7). That gives the
   base_version for the next publish. If this session can't republish that slug, create a new artifact and write the
   new slug here.
6. Iteration number: the last one is written in §7. The next request is +1.
7. (10 Dec 2026, it. 571) Claude in Chrome: if `list_connected_browsers` is empty, Julian reconnects the extension; then
   `tabs_context_mcp {createIfEmpty: true}` and work in a NEW tab of the session's group (localhost:3000). The app is at
   /explorer behind Sign in: Julian signs in himself (Claude never types passwords). Phone sizes in his Chrome: a hidden
   iframe of w·22/16 × h·22/16 (his root font is 22px), measured from the parent page.
7b. (12 Dec 2026, after it. 698) Use the BUILT-IN browser pane of the Claude desktop app (tools
   mcp__remote-devices__Claude_Browser__*), tab on http://localhost:3000. Julian signed in there himself (user "admin"),
   so Claude can open /explorer and /roadmap and test alone (phone: resize_window preset mobile, then back to desktop).
   Accounts live only in that browser's localStorage. Pages with a password field come out grey in screenshots: check
   them by computed styles / DOM. Claude in Chrome often disconnects — the pane is the default now.
7c. Git on the Mac (device_bash): rm is blocked until Julian allows deleting in the folder
   (device_request_delete_permission), and git needs it for its .lock files — ask once per session before git commands.
   Commit as `-c user.name=julian-nec-ui -c user.email=julian.neacsu@gmail.com`; Claude can't push (Julian does).
8. Rebuilding the cloud copy (done 10 Dec, it. 571): stage ALL of components/, app/, lib/, claude-tools/, NOTES and
   next.config.ts (4 calls of ≤ 50 files; ~165 files), keep node_modules in uploads, copy claude-tools/build.js →
   /home/claude/appbuild/ and build_changes.py + shot.py → /home/claude/mxiter/, build once, then `prev` = this copy.

### 8. Where the rest of the notes are (since it. 340)
- ⚠ (it. 1033, 22 Dec 2026) **notes/inventory-plan.md** — the big inventory and harmonisation of the explanation windows (lessons, Explain to Me) on every subject and screen: the strategy, the steps, the tools and the status. READ IT FIRST when Julian says "continue the inventory / the optimisation".
- **This file** stays short (aim: ~600 lines): rules, map, pipeline, current state, decisions, open items, and the
  journal of the LAST 5 iterations only.
- `notes/reference.md` — how things work, by topic (Testing mode, Show me how, saving tests, Learning boards, drums,
  steps window, Prev/Next, phone layouts, …). Grep it when you work on one of these parts.
- `notes/history-to-301.md`, `notes/history-302-334.md`, `notes/history-335-364.md`, `notes/history-365-394.md`, then `notes/history-395-424.md`, `notes/history-701-918.md`, `notes/history-919-980.md`, `notes/history-981-.md` — the old journal, unchanged.
  Open only to find why something was decided.
- **Rotation (Julian, 19 Dec 2026, it. 956):** the new entry goes at the TOP of the Journal; the Journal keeps the last
  **15** iterations. When one leaves it: (1) if it changed structure, fixed a hard bug or added a real feature, write /
  extend a Repere entry (cause + fix + where in code); (2) move it unchanged to the current `notes/history-*.md`
  (newest file: notes/history-981-.md, filling up); (3) add its line to `notes/index.md`
  (`python3 claude-tools/make_index.py` rebuilds the index from all history files). Nothing is ever deleted.
  To debug: Repere first, then grep notes/index.md, then open the iteration in history.
- Learning mode (Explain to Me) and the Testing / Show me how specs that were §6 / §8 are in notes/reference.md.
