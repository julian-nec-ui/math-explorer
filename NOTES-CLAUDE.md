# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 3 Dec 2026, after iteration 324) <<<
This section is the truth. If anything lower down in the file contradicts it, this section wins. The sections lower
down are history, in chronological order. The newest one-line entries are at the very bottom of the file.

### 0. Resuming after an interruption — do this first
1. Read this whole section. Then read the last ~30 lines of the file (the newest changes, one per iteration).
2. The project is on Julian's Mac. Reach it with the device tools (mcp__remote-devices__*): device_bash in
   `$HOME/mnt/math-explorer`. Chrome is reached with Claude in Chrome: Julian's tab on http://localhost:3000; the dev
   server is already running (`pnpm dev`; port 3000).
3. Run `npx tsc --noEmit -p .` once to see that the project is clean.
4. The cloud pipeline (/home/claude/...) is LOST in a new session. Rebuild it as in §5 before the first publish.
5. Get the changes page's live version: get_artifact on slug 4a8cc00b-3744-4fe8-9bee-f9c599011a4d. That gives the
   base_version for the next publish. If this session can't republish that slug, create a new artifact and write the
   new slug here.
6. Iteration number: the last one is written in §7. The next request is +1.

### 1. Julian and how to talk to him
- **(Julian, 2 Dec 2026 — he was unhappy, and rightly: each small slip costs HIM time.) Think before handing over, not
  after he finds it.** For every change that shows, moves or animates anything, ask yourself — and answer by measuring,
  in code, not by hoping:
  1. Does it cover anything — a button, a group of buttons, a digit, a sign, a bar, a balloon, a menu, the lit area — at
     any moment of its animation, not only at the end? (run `mxOverlaps` / `mxAuditFor`, §3.6)
  2. Is it fully on the screen, not under the tour bar, not cut by an edge, on every size (desktop, tablet, phone)?
  3. Is it where the child is looking (near the hand / the thing explained), not travelling across the page?
  4. Is the motion calm — not too fast, not jerky, no two animations fighting, no jump at its start or end?
  5. Does anything around it move or resize because of it (labels changing width, bars growing)?
  6. Do the words, the hand, the balloon and the voice happen at the same moment?
  7. Does it still work with the voice ON (things wait for the voice — what is on the screen meanwhile?) and OFF?
  If one of these fails, fix it before reporting. If something in the request is unclear, ask BEFORE doing it (one
  short question). If it is clear, do it, then say plainly whether you are satisfied and what you could not check.
- **(Julian, 2 Dec 2026, 02:17 — an hour lost) Time and talking:** before any long check (a full How-to-use audit is
  ~3 min per run and size) say how long it will take and ask; check only the stops / parts that changed; send a short
  status every few minutes; when a fix grows beyond the request, stop and ask. Aim to finish a normal request in
  10–15 min. Test traps that cost time: a REAL click in a test iframe is needed before anything is spoken
  (userActivation); move the real mouse to a corner (hover 1450,820) — over a balloon it holds it; Next.js needs ~2–3 s
  after a save before a new iframe gets the new code.
  Learn from the history at the bottom of this file: the same kinds of slips came back (balloon under the tour bar,
  caption over a list, balloon sliding across the screen with old words, bar resizing on Pause/Resume, stale anchors
  after the board was made anew).
- Julian writes in Romanian, often dictated, so expect typos ("query" = carry, "chevron/șevron" = « », "pop-up balloon",
  etc.). **Always answer in Romanian, briefly.** No long lists of changes in chat (the changes page shows them).
  **No git commands in chat** — he does git himself.
- One request = one iteration: change → tsc + eslint → verify in Chrome (all sizes that matter) → update this file →
  build + publish the changes page → a short report in Romanian.
- When he asks "ce părere ai? / sincer", give an honest opinion, with reasons, no flattery. Then do it, unless a real
  question remains. When something he asks has a catch (e.g. "Running first step" when it isn't the first step), say
  so and do the sensible variant.
- "revert" = restore exactly the previous version. `prev/` in the cloud pipeline is the previous iteration. Copies of
  changed files are also kept in /tmp/bk170/ on the device before risky edits (temporary).
- Ask at most one question, and only when the request is truly ambiguous.

### 2. Where things are
- Project: `/Users/julian/react/nextjs/math-explorer`. In device_bash: `$HOME/mnt/math-explorer`. Stack: Next.js 15
  (app router), React 19, Tailwind CSS 4, TypeScript strict (`noUnusedLocals`/`noUnusedParameters`), pnpm.
- The app runs at the ROOT: http://localhost:3000/ — there is no basePath. Requests to /math-explorer give a 404 locally;
  that is the GitHub Pages path, and it's not a bug.
- Deleting files on the device needs device_request_delete_permission (granted per session for the project folder).
- `claude-tools/` (in the project) holds:
  - `build.js` — builds the real app into one HTML file;
  - `build_changes.py` — the changes page;
  - `shot.py` — a playwright screenshot plus page errors;
  - `chrome-helpers.js` — openStep / check for the Chrome tests.
- Main files:
  - `components/MathExplorer.tsx` — the page, the modes, LeaveTestDialog on going to Learning.
  - `components/explorer/` — ModeToggle.tsx (SlideToggle + ModeToggle), PageStyles.tsx (ALL keyframes / animation
    classes), OperationTabs, ActionButtons, TestWindow, …
  - `components/testing/` — AdditionTest.tsx (~124KB: Setup, Running, Done, Demo = Show me how, the dialogs),
    additionModel.ts, useAdditionTest.ts, ResultChart.tsx.
  - `components/math/` — the Learning boards, SevenSeg, shared.tsx, …

### 3. Mandatory checks before reporting
1. `npx tsc --noEmit -p .` → no output.
2. `NODE_PATH=$(cd node_modules/.pnpm/eslint-config-next@*/node_modules && pwd) npx eslint components app` → **0 errors**
   (~18 old warnings are fine).
3. Check on disk that the change is really there (grep / md5).
4. Chrome, in Julian's tab on localhost:3000. Paste the helpers from `claude-tools/chrome-helpers.js`; keep their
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
5. Digit alignment: the digits of a column must sit exactly under each other (measured glyph centres, ~0 px).
6. **Overlap / visibility audit (Julian, 2 Dec 2026 — mandatory for anything that shows, moves or animates):** paste
   `mxOverlaps` and `mxAuditFor` from `claude-tools/chrome-helpers.js`. `mxOverlaps(W)` lists every floating thing
   (balloon, tour bar, menu, caption, dialog) that covers a control / digit / sign / drum / another floating thing /
   the tour's lit area, and every one off the screen or under the tour bar. `await mxAuditFor(W, ms)` samples it every
   150 ms and returns the distinct findings with their time — run it through the whole animation or tour stop, on the
   desktop and phone sizes at least. Report the result (clean, or what remains and why it is acceptable).
   Remember the voice: with it on, a board's balloon waits for its voice — what is shown in the meantime counts too.

### 4. General rules for look and code
- Distances in **rem**: Julian's root font is 22px, so 1px ≈ 0.045rem. "N px" from him = N × 0.045rem.
- Julian's Chrome has a big **minimum font size**: tiny text doesn't get smaller. To fit text into a box, use the `Fit`
  component (zoom), not a smaller font size.
- The Learning↔Testing page animations don't change. Never use `cursor-not-allowed`.
- Hover = buttons darken. Use an overlay ::before (DIALOG_HOVER), not brightness, which dims white text; the small
  balloon Play uses brightness 0.82.
- If a class's transition is overridden by another class (PUSH has its own transition), set
  transitionProperty / transitionDuration inline.
- Play / Pause keep ONE width (Steady with both labels), so their neighbours never move.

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
3. Publish with publish_files: slug 4a8cc00b-3744-4fe8-9bee-f9c599011a4d, files [{as: index.html, path:
   /home/claude/mxiter/site/index.html}], base_version = the last version, label "Iterația N".
4. ONLY AFTER publishing: `cd /home/claude/mxiter && rm -rf prev && cp -r /mnt/user-data/uploads/math-explorer prev`.
   If you copy it before the build, the diff comes out empty.
5. Write the new version into §7 (sed on the device), and add a one-line entry at the bottom of this file.

### 6. What the app is now (Testing mode — addition)
- Levels: Beginner #dbaf57, Medium #b3e798, Advanced #67c936, Pro #0091bd (radio keys; unpressed keep their colour).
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
    (server/index.ts, port 4000, `pnpm dev` starts it), then to a database (SQLite → Postgres/Supabase), with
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

### 7. Changes page and the last iteration
- https://claude.ai/artifact/ACw4xhBL7HTGmsyQRApazQ (slug 4a8cc00b-3744-4fe8-9bee-f9c599011a4d; last version after iteration 314: 1796290290-e4b4)
- Left: a tree of the files changed in this iteration. Right: a GitHub-style diff against the previous iteration,
  and the real app below. The older slugs lower down in the file are no longer used.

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

## Look and behaviour already decided (don't change without being asked)
- Tab colours: addition #00cccc, subtraction #ff0066, multiplication #009900, division #5feded, fractions #cc0052.
  The 3D title uses the active tab's colour (light tint → colour, left to right).
- Tabs: no background; a grey "snake" outline with rounded S turns that also closes each tab; the active tab's
  stretch and its name are in its colour.
- Input digits (N1, N2): blue gradient #004d80 → #002e4d (top-left to bottom-right) with a slight dome (light at
  the top left, darker edges). Result digits: cyan → blue gradient (unchanged).
- The steel drum (click the 3 dots of a digit; see "The steel drum" below): green arrow #00e600 up, red arrow #ff0f6f down. While counting, only
  the arrow of that direction is shown and it moves at most 8° so it stays in the frame; the cursor is a copy of the
  macOS up/down cursor with the active triangle filled metallic white.
- Carries jump visibly: the sum (e.g. 16) appears where the digit goes, 6 stays, 1 jumps in an arc to the next
  column (addition, multiplication rows and final sum). Borrows: the ten (red "10") jumps from the digit on the left;
  in subtraction the changed top digit is crossed out in red with its new value written small above it (9 → 8,
  3 → 13); the marks fade when the result is done. Division's subtractions have the jump but not the crossing yet.
- Negative numbers in addition/subtraction are rewritten first (e.g. 3 − 8 = −(8 − 3), with brackets and a pink
  minus); at the end the board goes back to the problem as entered.
- Timing: the rewrite steps at the start are 30% shorter than they used to be; a start without a rewrite is 30%
  longer (add/sub 780 ms + first column 1300 ms; multiplication 2080 + 1300; division 2080 + 2080).
- Layout: on wide desktops (≈1280px+) title, control band (Explain to Me, New Numbers, Stop) and tabs share one
  row; otherwise the band moves into the controls column under the sliders and INTEGER / FLOAT / Redo. The N1/N2
  digit sliders sit in their own box centred on the first operand's digits.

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

## Lessons learned (don't repeat)
- Julian, 2026-11-20: "try not to make mistakes". Before reporting a change done: look at what else depends on what
  changed (sizes, widths, alignment, other operations) and check it too; compare before / after in his Chrome for
  everything visible, not just the thing asked; say so if anything else looks different.
- CountDrum's size and text size come from the longest text of ALL its values (min … max), not just min and max:
  adding 2 s to the step delay (max text "2") once made it fall back to the narrow drum with big digits.
- UNITS: availableWidth, leftRoom, viewWidth are NOMINAL px (at a 16px root font size). Julian's browser has a bigger
  root font size (22px measured in his Chrome; ~18px guessed before: everything rem-based is ~1.16× bigger), so a board measured in real px (offsetWidth) must
  be converted (× 16 / root px) before comparing, and sizes set back in rem (toRem). Mixing them made the add/sub
  board shrink with empty room on the right — the "it still shrinks" bug of 2026-11-20. Test with
  `html{font-size:18px}` too (t2r.py, ROOTPX=18). FractionBoard's fit still compares real px with availableWidth.
- An absolutely positioned `<svg>` does NOT stretch between left/right/top/bottom like a div: give it an explicit
  width and height (otherwise its height comes from the viewBox ratio and lines run across the board).
- The explorer page's board copy can hide such bugs (it was written with explicit sizes): when a visual detail
  depends on CSS behaviour, test that exact CSS in a small standalone page in Chrome too.
- A size transition on an element that is being dragged makes it lag behind the pointer: switch it off while dragging.
- Julian prefers the system cursors (a custom double-size resize cursor was reverted).

## Ideas mentioned for later
- Fractions stage 2: multiplication and division of fractions (division = multiply by the inverse).
- Possibly hide INTEGER / FLOAT on the Fractions tab (now only disabled, so Redo doesn't move).
- Possibly 0.5 px tolerance around the three dots on Retina screens (now 1 px).
- The crossed-out digits for the subtractions inside division too.
- The same "blocked" rule for division (divisor 0) as for fractions.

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

## Testul: istoric în timpul testului + Finish (26 nov 2026)
- Răspunsurile se pot schimba până la **Finish** (Julian): Check doar păstrează răspunsul și duce la următoarea întrebare fără răspuns (după aceasta, apoi de la început); testul nu se mai termină singur după ultima întrebare, doar la Finish (nou, verde #00994c, între Check și Cancel test) sau când expiră timpul; la Finish întrebările fără răspuns sunt greșite.
- Navigare: ‹ › lângă „Question N / 18” (și pe telefon), Prev / Next din coloană (desktop), iar de la md în sus un rând cu cele 18 întrebări (chihlimbar = cu răspuns, inel = cea curentă), click → acolo. La întoarcere răspunsul dat e iar în câmp, de schimbat. Bara de progres = câte au răspuns.
- Ce e corect se spune abia la Finish (altfel s-ar putea corecta după ce vezi răspunsul): feedback-ul din timpul testului e „Saved: 4. 23 + 45 = 68”, jurnalul arată doar răspunsurile; la Finish jurnalul devine lista completă cu ✓ / (correct: …).
- Telefon: butoanele Check / Finish / Cancel pe un rând (px-2, tracking 1px, gap-1.5; „Cancel test” → „Cancel” sub sm). Verificat 384×824 și 384×360.
- Linia de sub operație (în test) cu 2px mai sus (Julian, peste tot): mt-[0.125rem] mb-[0.375rem] în loc de my-1, câmpul de răspuns rămâne la locul lui.
- Navigarea în test (Julian): Prev / Next din coloană sunt ascunse în Testing (`hidden!` pe navRef); în locul ‹ › de lângă „Question N / 18” sunt butoane `NavButton` — aceleași ca Prev / Next (push 3D, șevroane duble), fără text, într-un albastru mai deschis (#1a5a96 → #6aa8e0). Și în rezultat, lângă „Question N · grupa” (textul „Prev / Next go through the questions” scos). Learning: Prev / Next neschimbate.
- Timer în setup: timpul se vede mereu (implicit 5 minute); cu No time e estompat (opacity 40%) și − / + inactive, cu Timer se schimbă din minut în minut.
- Antetul întrebării în test (Julian): „Question N / 18” 1.05rem (+20%: 19.25 → 23.1px la 22px), grupa 0.98rem (+20% față de cei 18px văzuți — fontul minim — → 21.6px), «» la 0.6875rem de text (+3px), și în rezultat.
- „Overall score” (Julian) deasupra Correct / Wrong answers, aliniat cu ele: procentul mare (2.25rem), 3D (gradient de sus în jos + drop-shadow-uri), culoarea după scor: <65% roșu (#c80453), 65–80% galben (#f0bd3a), 80–90% verde deschis (#7ed957), 90–100% verde (#00994c) — `BANDS` în ResultChart. Verificat 100 / 83 / 67 / 50%.
- Overall score (Julian): eticheta +15% (1.15rem / sm 1.29rem), cifrele procentului −5% (2.1375rem), semnul % −10% (2.025rem, span separat; gradientul 3D îl cuprinde și pe el).
- Semnul % (Julian): +5% (2.12625rem) și 2px mai la dreapta (ml-[0.125rem]).
- Semnul % încă −10% (1.9136rem), Julian.
- **Verificări și istoricul lui Julian:** filtrarea după durată nu ajunge — un test de-al meu de ~46s (3/18, 26 nov 17:54) rămăsese în listă, iar testele mele adăugate când lista era aproape plină (max 10) au putut împinge afară rezultatele lui cele mai vechi. De acum: salvez TOT `math-explorer-test-history` înainte și îl pun înapoi exact (setItem cu valoarea salvată, sau removeItem dacă era null) la sfârșit, în același tab (nu după un reload).
- Rezultat, review (Julian): „Your answer” −20% (1rem / sm 1.4rem), răspunsul și ✓ / ✗ −10% (`ANS` 1.125rem / sm 1.575rem), „Question N · grupa” dintre «» −10% (0.9rem / sm 1.35rem).
- „Question N / 18” din timpul testului încă −5% (0.9975rem), Julian.
- Overall score: cifrele −20% (1.71rem), semnul % −5% (1.8179rem), Julian.
- Overall score: semnul % încă −10% (1.6361rem), Julian.
- Carry în test (Julian): căsuțe mici deasupra primului număr, câte una peste fiecare coloană în care intră carry (zeci, sute…), doar la grupele with carry; rândul există mereu (operația nu se mișcă). Fără salt automat: click/tap sau ↑ din răspuns duce în căsuță, cifra scrisă acolo întoarce cursorul în răspuns (↓ la fel). Se punctează: corect = rezultat corect ȘI toate carry-urile (căsuță goală = fără carry). La 1 cifră nu există căsuțe (carry-ul intră direct în rezultat). Review: coloana arată carry-urile corecte (verde), plus rândul „Your carry: 1 –” cu ✓/✗. Model: carriesOf, carryBoxes, carryRight, isRight în additionModel.ts.
- 1 cifră with carry (Julian): căsuță și deasupra zecilor (dropsCarry). La Check, dacă e scrisă și răspunsul are doar unitățile, carry-ul se face verde, crește puțin, apoi coboară (Web Animations, 1s) în răspuns ca prima cifră; după 0.45s răspunsul (ex. 13) e salvat. Cât durează, nimic nu se poate scrie/verifica (drop: cifra → '' aterizat → null).
- Căsuțele de carry +20% (1.2ch × 0.864em, cifra 0.66em, rândul 0.96em), margini verzui #3fae7a cu umbră ușoară, și la review; aceleași proporții pe telefon/tabletă (em), Julian.
- Multiple choice (Julian): în setup „Answers: Write it / Multiple choice”. 4 răspunsuri (1 corect, 3 greșite ca greșelile copiilor: carry uitat — fiecare coloană doar unitățile, ultima întreagă —, ±10, ±1, ±2, cifre inversate, ±100; la 1 cifră fără carry doar ±1..3), amestecate, ținute în Question.choice (Retake le păstrează). Fără căsuțe de carry; se punctează doar rezultatul. Pastile rotunde (rounded-full) cu un mic „toggle” în ele (doar aspect; sunt radio), alese: cyan ca semnul +, butonul alunecă și strălucește. 2×2 pe telefon/tabletă, 4 pe rând de la xl; ←→↑↓ mută, Enter verifică. Review: cele 4 cu cel corect verde, cel ales greșit roșu. Istoric: „· choice”.
- Multiple choice: răspunsul corect niciodată primul (2, 3 sau 4); pastilele −15% (tot: text, toggle, padding, lățimi), Julian.
- Testing (Julian): fără fereastra de explicații (nici în dreapta, nici jos) — explicațiile vin la review. Un singur timp: cu Timer doar TIME LEFT (în coloana de control pe md+, rândul de sus pe telefon), fără timer TIME ELAPSED de la 0. Scos „Time left” din antetul întrebării. ControlsColumn: prop timeLabel.
- Retake / New test (Julian): ambele duc la setup. Retake păstrează aceleași adunări (retakeOf): bandă „Retake · the same 18 additions” + „New numbers instead”, nivelul blocat, Answers și Timer se pot schimba (la MC păstrează variantele avute sau le face acum). New test: setup liber, numere noi la Start. „Change level” scos. Pe telefon „Multiple choice” → „Choice”.
- Retake (Julian, corectat): fără bandă și fără „New numbers instead”; setup-ul la retake arată DOAR Answers, Timer și Start test (fără Level, lista adunărilor, Last results). Aceleași adunări.
- Multiple choice pe telefon (Julian): una sub alta (4 pe un rând nu încap nici la jumătate — fontul minim al browserului 18px). Pastilele w-max, locul numărului = cele mai multe cifre din variantele testului; de la sm câte încap pe rând. Corectul tot niciodată primul.
- Multiple choice: regula „corectul niciodată primul” SCOASĂ (Julian) — oriunde, amestecare Fisher–Yates cu crypto.getRandomValues (fără bias).
- Multiple choice fără carry (Julian): variantele greșite au tot atâtea cifre cât răspunsul corect (3 + 2 → doar 1–9; 2 cifre fără carry → doar numere de 2 cifre).
- Setup (Julian): alegerea (Level, Answers, Timer) în #ed7e5f — text, fundal ușor, margine (PICKED / PICKED_SEG). „Multiple choices” peste tot (și pe telefon, litere mai strânse acolo).
- Setup: culoarea alegerii schimbată #ed7e5f → #c1f1f1 (Julian).
- Setup: culoarea alegerii acum #118888 (Julian, după #c1f1f1).
- Setup: textul alegerii #cce6e6, marginea și fundalul rămân #118888 (Julian).
- Setup: alegerea acum fundal și margine #005c80 (plin), text #eef4f7 (Julian).
- Setup: alegerea acum fundal și margine #b30047, text alb (Julian).
- Setup: alegerea acum #99003d, text alb (Julian).
- Start test (Julian): gradientul de dinainte refăcut din #1f7a1f (START_TEST: #165516 → #1f7a1f → #5e9f5e → #1c6e1c → #134a13, margine #114311). Finish rămâne #00994c.
- Finish (Julian): același buton ca Start test (START_TEST, #1f7a1f).
- Retake (Julian): gradientul și 3D-ul păstrate, culoarea principală #e62e00 (RETAKE: #bd2600 → #e62e00 → #f06a45 → #d62b00 → #9f2000, margine #831a00). Check rămâne amber.
- New test (Julian): același buton ca Retake (gradient, 3D, mărime, text alb), din #1a9976 (NEW_TEST: #157d61 → #1a9976 → #5fb89f → #188e6e → #126a51, margine #0f5743).
- New test: culoarea acum #168365 (#126b53 → #168365 → #5ca893 → #147a5e → #0f5a46, margine #0d4b3a), Julian.
- New test: culoarea acum #18a070 (#14835c → #18a070 → #5dbd9b → #169568 → #116e4d, margine #0e5b40), Julian.
- New test: culoarea acum #179c6d (#138059 → #179c6d → #5dba99 → #159165 → #106c4b, margine #0d593e), Julian.
- Inelul de rezultat (Julian): scorul „N/18” coborât (y = CY + 21) ca să stea complet în negrul găurii; pe fiecare bucată numărul ei — pe verde câte corecte, pe roșu câte greșite (la mijlocul feliei, între gaură și margine, alb cu contur închis).
- Inel: scorul la jumătatea negrului găurii (centrat vertical, y = CY + DEPTH/2), Julian.
- Review (Julian): rândul „Your carry” e păstrat invizibil la întrebările fără carry (când testul are carry-uri), ca blocul « Question / Your answer / Your carry » să aibă mereu aceeași înălțime și butoanele să nu se miște.
- Carry corectat (Julian, 83 + 65 fără răspuns arăta „Your carry: – ✓”): la TOATE grupele cu carry există și căsuța pentru carry-ul care iese din coloana din stânga (peste coloana de după numere) — se punctează (83 + 65 → 1 acolo) și coboară în rezultat la Check ca la 1 cifră (dropsCarry pentru toate). Fără răspuns, carry-ul nu mai e niciodată ✓.
- Carry (Julian): un 0 scris în căsuța din stânga coboară la Check și dispare (fade), fără 0 în fața răspunsului. La review „Your carry:” arată căsuțe mici ca deasupra numerelor (margine verzuie, umbră), doar cu 1-urile; căsuța greșită are margine roșie; apoi ✓/✗.
- Carry (Julian): eticheta „Carry” în stânga căsuțelor de deasupra numerelor, la jumătatea lor, verde #3fae7a, 0.8625rem (ca numerele întrebărilor). Numerele întrebărilor de sub bara de progres (md+) +15%: text-xs → 0.8625rem.
- Write it (Julian): în loc de un singur câmp, o căsuță pentru fiecare cifră, sub fiecare coloană, cât cifrele de sus, cifra amber (AnswerRow / cells). Cu carry mereu o căsuță în plus în stânga (pentru carry-ul care iese; poate rămâne goală). Cursorul pornește la unități și sare spre stânga după fiecare cifră; Backspace în căsuță goală → înapoi la dreapta și o șterge; ← → ↑. Valoarea = căsuțele fără gol între ele; 0 în față cade. Carry-ul coboară în căsuța din stânga. Review: „Your answer/Your carry” −7%, căsuțele de la Your carry mai mici (0.95em × 1.08em, cifra 0.85em).
- Căsuțe pătrate (Julian): răspunsul în pătrate SQ = 1.05em (cifra la fel de mare ca sus, egal distanțată de margini), carry în pătrate CQ = 0.86em, „Your carry” la review în pătrate 1.05em. Pentru loc, coloanele s-au rărit: tracking 0.55em (PITCH = 1ch + 0.55em); totul centrat pe coloană cu colCentre(k).
- Cursorul din căsuțele răspunsului (Julian): 90% din înălțimea pătratului, la mijloc — cursorul browserului ascuns (caret-transparent), unul propriu care clipește (.animate-caret în PageStyles), doar în căsuța goală focusată.
- Cursorul: acum 85% din înălțime și mai gros (0.09em ≈ 4px), Julian.
- Varianta A (Julian, test pentru clasa 1): la grupele cu carry, după fiecare cifră scrisă cursorul urcă MEREU în căsuța de carry de deasupra coloanei următoare (nu dezvăluie dacă e carry); cu o cifră acolo sau ↓ coboară la coloana următoare; după căsuța din stânga → butonul Check. Căsuța din stânga a răspunsului e blocată (margine punctată), o umple doar carry-ul care coboară. Cursor propriu și în căsuțele de carry: 80% din înălțime, gros.
- Coloana (Julian): „+” cu 20px mai la dreapta (0.909rem) și ridicat 0.1em ca să fie la mijlocul cifrelor; căsuțele răspunsului 5px mai jos (mt 0.227rem), butoanele Check/Finish/Cancel coboară cu ele (items-end).
- Write (Julian): locul numerelor doar cât cel mai lung număr al testului (widestOperand, 3 la Beginner) → linia mai scurtă, totul mai la stânga; căsuța carry-ului care iese și a 4-a cifră a rezultatului stau sub „+”. „+” ridicat la jumătatea distanței dintre cele două numere (−0.6em / sm −0.725em), poziția orizontală păstrată. „Carry” în dreapta căsuțelor (deasupra unităților), fiindcă în stânga nu mai e loc. Multiple choice neschimbat.
- Check (Julian): activ doar când e ceva nou de păstrat — răspuns nepăstrat sau schimbat (cifre sau carry) față de cel salvat; la o întrebare deja verificată, neschimbată, e dezactivat (la final rămân doar Finish și Cancel). Când toate întrebările au răspuns: „QUESTIONS COMPLETED” mare, cyan ca „+”, sub butoane (răspunsurile se pot schimba până la Finish).
- „QUESTIONS COMPLETED” −30% (0.91rem / sm 1.12rem), Julian.
- Butonul Finish → „Finish test” (Julian).
- Pe telefon Check / Finish test / Cancel mai strânse (TIGHT: padding 0.3rem, fără letter-spacing, 4px între ele) ca să încapă pe un rând cu „Finish test”.
- Review write (Julian): „Correct:” în stânga rezultatului corect, pe rândul lui (coloana are pl 4.4rem / sm 5.4rem pentru el); „Your answer” mutat ultimul, sub „Your carry”, aliniat cu rândul rezultatului (pe telefon blocul de text e sub coloană). Multiple choice neschimbat.
- Steady (Julian): textul dintre « » are lățimea celui mai lat posibil (Question 88 / 18; la review Question 88 · cel mai lung grup), cifre tabulare — șevroanele nu se mai mișcă.
- Review pe telefon: între « » „Question N” și grupa pe două rânduri (altfel » ieșea din ecran).
- Telefon (Julian): tastatura rămâne deschisă — după ultima căsuță de carry cursorul rămâne acolo (nu mai sare pe Check), tasta Go a tastaturii (enterKeyHint="go") verifică; la Check căsuța unităților (există la orice întrebare) primește focusul imediat (keepKeyboard), deci tastatura nu se închide între întrebări.
- Rezultate (Julian): pătrățelele întrebărilor în rânduri egale — câte rânduri cere lățimea, apoi împărțite egal (18 pe telefon: 3 × 6), centrate pe telefon (grid, ResizeObserver). Cifrele din ele +30% (1.17rem), pătrățelele la fel de mari.
- Rânduri egale prin qRows (primele rânduri cu unul în plus dacă nu se împarte). Pe telefon pătrățelele 2.1rem și 0.15rem între ele (shrink-0) ca să încapă 6 pe rând (18 → 3 × 6 la 384px).
- Review pe telefon (Julian): textul dintre « » pe un rând — « » mai înguste (w-7), 0.3rem lângă ele, „Q16” în loc de „Question 16” (pe desktop rămâne Question). Căsuțele „Your carry” +10% (1.155em), cifra centrată cu loc sus și jos.
- Corectat: la 274 + 805 cu 0 la sute („079”) carry-ul nu cobora (0-ul din față era scos înainte) → acum se verifică după cifrele scrise (cellsRaw), carry-ul coboară în fața lor → 1079.
- Medium / Advanced / Pro (Julian): 18 întrebări fiecare, 3 fără carry + 3 cu carry pentru 4/5/6, 7/8/9, 10/11/12 cifre. Fără carry generat direct pe coloane (cifre cu suma ≤ 9). Culori niveluri: Beginner #dbaf57, Medium #b3e798, Advanced #67c936, Pro #3f7876 (ales: plin cu culoarea; altfel numele în culoarea lui). Coloana se micșorează ca să încapă (font min(1.75/2rem, (100cqw − 1.6rem − pad)/(cols·1.15 + 1.1)), @container pe Running/Done). „Your carry” se poate rupe pe rânduri.
- La review „Carry” din nou în stânga căsuțelor (acolo e loc, în spațiul lui „Correct:”); în timpul testului rămâne în dreapta.
- În timpul testului write coloana lasă 1.6rem pentru „Carry” din dreapta (pad), la fel la toate întrebările, ca să nu iasă din chenar pe telefon la Pro.
- TestWindow: corpul ramei overflow-x-hidden (pe telefon apărea o bară de scroll orizontală jos, deși nimic nu ieșea în afară).
- Pro: culoarea #687e7d (Julian, în loc de #3f7876).
- Pro: culoarea #728d8d (Julian).
- Pro: culoarea #1188d4 (Julian).
- Medium–Pro (Julian): cifrele cu 40% mai apropiate (--tr 0.33em în loc de 0.55em; căsuțe --sq 0.87em, carry --cq 0.76em), virgule de mii puse peste, la jumătatea distanței dintre cifre (Num), și virgule în text (Your answer, Saved, variantele de la multiple choice). Beginner neschimbat.
- Virgulele de mii −10% (scale 0.9, la aceeași linie de bază), Julian.
- Learning/Testing: click-ul alege jumătatea de sub el; click pe jumătatea activă nu mai comută (Julian). Tastatura comută ca înainte.
- Cifrele întrebării (numerele adunate) în #a3c2c2 în loc de alb (Julian).
- Cifrele întrebării acum #cbe1e7 (Julian).
- Butoanele de nivel (Beginner…Pro) au aceeași lățime (cea mai lată): pe un rând unde încap (@container ≥30rem), altfel 2×2 (Julian).
- Pro: culoarea #0091bd (Julian).
- Fereastra testului mai lată cu 25px spre stânga de la md în sus (MORE_LEFT = 25/22rem; TITLE_GAP 20px → 2.75px, ca să nu treacă peste MULTIPLICATION). Pe telefon / tabletă în picioare ocupă deja toată lățimea (Julian).
- Fereastra testului încă 30px spre stânga (MORE_LEFT = 55/22rem). Se oprește la 20px de titlul operației curente (nu de cel mai lung), deci la MULTIPLICATION stă mai la dreapta (Julian a ales).
- Teste cu zecimale (FLOAT în Testing, Julian): aceleași niveluri/grupuri, 1 cifră → 2; zecimale Beginner 1, Medium 1–2, Advanced 2–3, Pro 2–4; de la Medium cele două numere pot avea zecimale diferite (locurile lipsă rămân goale). Intern a, b sunt întregi aduși la aceleași zecimale (decOf), punctul desenat peste coloane; în răspuns punctul e deja pus între căsuțe. Varianta greșită la multiple choice: virgula nealiniată. N1/N2 decimals ascunse în Testing. Istoric: „· float”.
- Review pe telefon: coloana prea lungă (Pro, peste fontul minim de 18px) se micșorează cu zoom (Fit), ca să nu fie tăiată (și la Pro întreg era tăiată puțin).
- Float, zecimale diferite (Julian): locurile lipsă ale numărului mai scurt au căsuțe punctate (ca în Learning) care apar animat și strălucesc cât sunt goale; cursorul pornește acolo, se primește doar 0 (care intră cu un pop), apoi coboară la unitățile rezultatului. Nu contează la scor: contează doar rezultatul. La multiple choice și în review 0-urile apar gata puse, gri, punctate.
- REGULĂ (Julian): la teste scorul ține doar de rezultatul final al adunării. Ajutoarele (0-urile de completat la zecimale) nu se depunctează: dacă rezultatul e corect, întrebarea e corectă, fie că a pus 0-urile, fie că nu. (Carry-ul rămâne punctat ca până acum.)
- Float (Julian): căsuțele răspunsului mai mari (lățimea coloanei − ~2px, deci ~2px între ele); la punct coloanele se deschid cu --pg (punct --pd 0.18em + ~2px de fiecare parte), cifrele de sus la fel. Cifra 1 fără codiță: 1-ul din fontul sans pus într-o căsuță de exact o coloană mono (nu tot numărul în sans: ch-ul fontului sans nu se potrivește cu cifrele lui și virgulele ieșeau strâmb). Și în căsuțele de răspuns/carry un 1 scris e sans. Testul în curs pe telefon: Fit (zoom) dacă nu încape, cu tot cu „Carry”.
- Retake (Julian): pornește direct același test (aceleași adunări, același mod de răspuns, aceleași variante, același timer), fără setup. (retakeOf a rămas în cod, dar nu mai e setat.)
- Finish test cu întrebări fără răspuns (Julian): dialog modal (UnansweredDialog, portal în body) — fereastră metalică închisă cu gradient, fundal întunecat și blur; „You have unanswered questions”, câte a răspuns, lista întrebărilor (click → întrebarea), X sus-dreapta, Close roșu cu gradient (CLOSE), Finish anyway (verde); se închide și cu Esc sau click în afară. Animații backdropIn / dialogIn în PageStyles.
- Dialogul cu întrebări fără răspuns: Finish anyway și Close se închid la culoare la hover (un strat negru 25% peste culoare, sub text — nu filter, care întuneca și textul alb), Julian.
- Cancel test (Julian): întâi un dialog la fel ca cel de la Finish (TestDialog comun): „Do you really want to cancel this test?”, Yes verde (anulează), No roșu (înapoi la test; are focusul), X / Esc / click în afară = No; același hover (se închid la culoare).
- Verificare responsive (Julian): telefon 384×824 și culcat 824×384, tabletă 820×1180 și 1180×820, 1366×1024, desktop — setup, Pro Write it / Multiple choices (întregi și float), review, cele două dialoguri: nimic nu iese din fereastra testului. Reparat: variantele lungi de la Multiple choices pe telefon (Fit), dialogul mai înalt decât ecranul pe telefonul culcat (se derulează, m-auto în loc de items-center).
- Cancel test: titlul „Do you really want to cancel this test?” pe un singur rând (Julian) — fereastră mai lată (36rem), pe telefon titlul sub semnul „!”, pe toată lățimea, și micșorat cu Fit (zoom) dacă tot nu încape.
- Setup: lista adunărilor (titlul „18 additions”, „3 × …”, tot textul) în culoarea nivelului ales, puțin mai mare (titlu 12px, listă 0.95rem), Julian.
- Butoanele de nivel ca clapele de bandă ale unui radio vechi (Julian): un bloc, clapele lipite, fără margini; neapăsate: închise, ridicate (lumină sus, umbră jos), numele în culoarea nivelului; apăsată: intră 2px, umbră înăuntru, fundal în culoarea nivelului (gradient mai închis sus), numele alb.
- Clapele de nivel: colțuri rotunjite ~1px (0.045rem); clapa apăsată are fundal cu gradient radial, mai închis spre centru (sub textul alb), spre culoarea nivelului la margini (Julian).
- Clapele de nivel: colțuri 2px (0.09rem) în loc de 1px (Julian).
- Show me how (Julian): buton albastru lângă Start test; demo animat pentru nivelul ales (și Float): 2 adunări (fără / cu carry, cele mai scurte numere ale nivelului; float de la Medium cu zecimale diferite; carry cu carry și din ultima coloană). Pași: coloana luminată (band), cifra scrisă (pop), carry în căsuța verde, 0-urile și punctul la float, carry-ul care coboară, Check apăsat, rezultat. Balon de explicație sub operație, cu vârful sub ținta pasului. Merge singur; Pause/Play, Next, Close; la final Start test / Watch again / Close. Primele 3 coloane explicate pe larg, restul mai repede.
- Show me how: butoanele în ordinea « (pasul înapoi), » (pasul următor), Pause/Play, Close (Julian). « merge și de pe ecranul final, la ultimul pas.
- Setup: Show me how în stânga, Start test în dreapta (Julian).
- Show me how, la final (Julian): „Well done! 2 / 2” verde și inelul 3D al rezultatului (ResultChart, 100%), amândouă cu o animație pop (popIn în PageStyles), apoi „Now it's your turn!” și butoanele.
  (ordinea: Well done → Now it's your turn → Start test / Watch again → inelul; Close rămâne doar sus, în bară.)
- Show me how: « » dezactivate cât rulează animația; active doar pe Pause sau la final (Julian).
- Show me how, extins (Julian): câte un exemplu din fiecare grup al nivelului, întâi cu numere întregi, apoi aceleași grupuri cu zecimale (12 exemple, indiferent de INTEGER/FLOAT). La primul exemplu cu carry (întregi) și la primul cu carry (zecimale): o greșeală — scris fără carry, Check, „✗ Wrong!” (cifre roșii) și de ce, apoi rezolvat corect. La zecimale carry-ul trece și peste punct. Explicațiile lungi doar prima dată; coloanele de după a 3-a, câte un pas scurt.
- Show me how: carry-ul din ultima coloană (fără nimic sub el) — căsuța lui și locul din rezultat se luminează (amber), apoi o copie verde a lui 1 coboară animat (crește puțin, zboară, se face cât cifrele rezultatului) în locul lui; pasul următor: e prima cifră a rezultatului. La toate nivelurile și exemplele cu carry (Julian).
- Pause / Play cu iconițe peste tot (Julian): explicațiile (toate operațiile) aveau deja ⏸ / ▶ la Pause / Resume; Show me how are acum și el ⏸ Pause (amber) / ▶ Play (verde, ca Resume).
- Show me how, greșeala explicată pas cu pas (Julian): după „✗ Wrong!” se trece coloană cu coloană de la dreapta: ce e corect (verde), unde trebuia urcat carry-ul (intră în căsuța lui), unde a fost uitat (cifra corectată, verde, „not X”), carry-ul din față (coboară animat dacă lipsea); apoi „Now it's right … every column that should have got a carry came out 1 too small”, Check din nou, ✓. Înlocuiește rezolvarea obișnuită la acel exemplu.
- New Numbers (Learning): fundal #00cca3 cu gradient radial mai închis spre centru (ca la clapele de nivel), margine #007a62, hover puțin mai luminos + strălucire verde-turcoaz; restul la fel (Julian).
- New Numbers: culoarea #0ba790 în loc de #00cca3 (același gradient radial, umbră, margine #066856), Julian.
- New Numbers: culoarea #31b5a1 (margine #1d6e62); același gradient radial, umbră, hover (Julian).
- Explain to Me / New Numbers / Stop: la hover culoarea se închide puțin (gradientele mai închise), nu se deschide; mărirea și strălucirea rămân (Julian).
- Clapele de nivel: cea apăsată coboară mai puțin (1px / 0.045rem în loc de 2px) și umbra dinăuntru e mai mică (2px 4px, 0.45) — mai discret (Julian).
- Tab-urile operațiilor (Addition…Fractions) ca clapele radio, discret (Julian): un bloc, clapele lipite, neapăsate închise cu numele gri; apăsată intră 1px, umbră mică dinăuntru, fundal în culoarea operației (gradient radial mai închis spre centru), numele alb. Linia „snake” din jurul tab-urilor a fost scoasă.
- Tab-urile operațiilor: înapoi la linia „snake” de la început (Julian); doar tab-ul activ are în plus efectul de apăsare: 1px mai jos, umbră dinăuntru sus și pe laturi, o nuanță slabă a culorii lui, mai închisă spre centru. (Clapele-bloc de la iterația 140 au fost scoase.)
- Show me how, carry-ul care urcă (Julian): după ce se scrie cifra, deasupra ei apare un balon verde rotunjit cu 1 alb (fade-in), crește puțin, se stabilizează, apoi zboară în căsuța de carry de peste coloana următoare și devine 1-ul ei (abia atunci apare acolo, cu pop). Carry-ul fără nimic sub el coboară animat, ca înainte.
- Show me how, cifrele rezultatului (Julian): fiecare cifră scrisă e albă pe o plăcuță metalică deschisă (albastru-cer; verde când e găsită corectă, roșu când e greșită), care crește încet din mijlocul căsuței, trece puțin peste mărime, apoi se așază și rămâne (growIn, 1s).
- Show me how: cifra rezultatului crește pe o plăcuță #2288aa, apoi plăcuța dispare treptat și rămâne cifra albă pe căsuța neagră (Julian). La greșeală plăcuțele roșii/verzi rămân. La explicarea greșelii, carry-ul din față coboară mereu animat (și când răspunsul greșit avea deja 1 acolo).
- Show me how, corecturi (Julian): coloanele cu 2px mai depărtate (roomy: --tr + 0.14rem, 3px; marginea dreptunghiului e pe dinăuntru); dreptunghiul coloanei doar cât o cifră + 1px de fiecare parte (nu mai acoperă virgule/puncte), alunecă încet (1.1s) la coloana următoare și acolo face un mic flash (se ridică, strălucește) și revine; „Carry” mutat la dreapta, de unde se termină linia de sub numere; cifrele de carry #00ffcc (nu galben); plăcuța cifrei din rezultat #0099ff (apoi dispare); toți pașii de 1.6 ori mai lenți, animațiile de carry mai lente.
- Show me how: dreptunghiul coloanei din nou lat cât era înainte (căsuța + 0.16em, contur 2px în afară), cu alunecarea și flash-ul păstrate; plăcuța cifrei care crește: #50a0c8 (Julian).
- Show me how: plăcuța cifrei care crește: #3a7592 (Julian).
- Cifra 1 fără codiță PESTE TOT în teste (Julian): numerele din coloană (footless), căsuțele de răspuns și de carry, carry-ul care coboară, review (carry, Your carry), variantele de la multiple choice (font-sans), Show me how (plăcuțe, carry, balon). Learning folosea deja fontul sans (1 fără codiță).
- Show me how: dreptunghiul coloanei doar cât e conținutul ei — de la căsuța de carry de deasupra (dacă are) sau de la primul număr, până la căsuța din rezultat, cu aceeași margine sus și jos; căsuțele rezultatului cu 1px mai mari pe fiecare parte; plăcuța cifrei care crește #24495b (Julian).
- Carry: textul „Carry” și toate cifrele de carry (căsuțele din test, carry-ul care coboară, review, Your carry corect, Show me how) în #79ff4d (CARRY), Julian. Carry greșit din review rămâne roșu.
- Show me how: plăcuța cifrei care crește: #1b024d (Julian).
- Learning apăsat cu un test în curs sau cu Show me how pornit (Julian): întâi dialogul (LeaveTestDialog, același TestDialog ca la Cancel, titlul pe un rând): test — „Do you really want to leave this test?” (câte a răspuns, nimic nu se salvează); demo — „Do you want to stop Show me how?”. Yes verde = pleacă (testul anulat / demo oprit), No roșu / X / Esc / click afară = rămâne.
- Carry (text și cifre): puțin mai închis, #6be83f în loc de #79ff4d (Julian).
- Show me how: balonul de explicație doar cât textul (w-fit), ~15px (0.68rem) stânga/dreapta, se rupe pe rânduri la lățimea ferestrei (telefon) / 34rem (tabletă, desktop), text mai mare de la sm (1.15rem). Dialogurile: „!” cu 1px mai la stânga și mai gros (Julian).
- Căsuțele de carry (test, review, Your carry, Show me how): conturul #b3e0ff în loc de verde (Julian). Balonul verde care duce carry-ul sus rămâne verde.
- Show me how: plăcuța cifrei care crește: #264c73 (Julian).
- Show me how: cifrele de intrare din coloana care se adună (sub dreptunghi) devin #ff5252, cu fade-in și o strălucire (copie suprapusă în Num, `hi`); carry-ul rămâne în culoarea lui (Julian).
- Dialogul de plecare din Show me how: text scurtat — „Show me how will stop. You can watch it again anytime.” (Julian).
- Dialogurile de plecare în Learning: textul centrat; la test „…the current test stops here and nothing gets saved.”; la Show me how, „Show me how” în #66ffff (Julian).
- Show me how, ordinea pe coloană (Julian): dreptunghiul alunecă, face flash-ul, se așază; apoi cifrele de intrare din coloană trec încet în roșu-cărămiziu deschis #e8674f (digitHi, întârziere --hd: 1.2s la prima coloană, 2.1s după o mutare); când dreptunghiul pleacă, la jumătatea drumului (0.55s) cifrele vechi revin încet la #cbe1e7 (digitOut).
- Show me how: cifrele de intrare evidențiate în #ff6600 (în loc de #e8674f), Julian.
- Show me how, greșeala: cuvintele bold din balon în roșul cu gradient al lui Close (text cu gradient, ERR_BOLD); cele deja colorate (✗ Wrong!, cifra corectă verde) își păstrează culoarea (Julian).
- Show me how: în explicațiile obișnuite cuvintele bold din balon sunt #00ccff; la greșeală rămân în roșul cu gradient (Julian).
- Show me how: cifrele de intrare evidențiate în #ff2e2e (în loc de #ff6600), Julian.
- Show me how, greșeala: tot ce e corect / ce trebuia făcut (calculul corect, cifra corectă, carry-ul care trebuia urcat/coborât, rezultatul corect, ✓) în verdele carry-ului #6be83f; plăcuțele cifrelor corectate tot în verdele acesta (Julian).
- Show me how: cifrele de intrare evidențiate în #ff3333 (Julian).
- Show me how: cifrele de intrare evidențiate în #ff297e (Julian).
- Show me how, greșeala: plăcuțele cifrelor corectate în #009933 (gradient #33c266 → #009933 → #006b24), nu verdele carry-ului (Julian).
- Show me how (Julian): Close în timpul demonstrației deschide același dialog ca Learning („Do you want to exit Show me how?”, Yes/No; demo-ul stă cât e deschis, No îl reia ca înainte); la final Close iese direct. « / » pun pauza: arată pasul și se opresc acolo, merge mai departe doar cu Play (și după « de pe ecranul final).
- Dialogul de ieșire din Show me how (Learning și Close): titlul „Do you want to exit this window?”, textul „Show me how window will stop. You can watch it again anytime.” („Show me how” în #66ffff), Julian.

- 29 Nov 2026 (iteration 169): the "1" in the test columns centred exactly (outer inline-flex justify-center w-[1ch] mono box); measured 0 px misalignment at 1456, 1180, 820, 824, 384 (Show me how at every step + test). Added the "START HERE" section at the top and claude-tools/.
- 30 Nov 2026 (iteration 170): Show me how Autoplay | Step by step (see START HERE); Learning/Testing knob 1.5s.
- 30 Nov 2026 (iteration 171): Learning/Testing knob ease-out (fast start, gentle settle), both directions.
- 30 Nov 2026 (iteration 172): Show me how — Pause wiped out / Close slides left with the switch (850ms); Now running after the motion, 1.25s, slower dots.
- 30 Nov 2026 (iteration 173): Show me how opening animation from both sides to the middle (1s).
- 30 Nov 2026 (iteration 174): Start test opens with the same both-sides animation.
- 30 Nov 2026 (iteration 175): "Now running…" shown 1.7s.
- 30 Nov 2026 (iteration 176): Done animated (both sides); the set-up wipes in from the left when coming back to it.
- 30 Nov 2026 (iteration 177): Show me how waits for Play (glowing); contextual ? (off while playing); carry recap line in Step by step.
- 30 Nov 2026 (iteration 178): « » off on Autoplay before the first Play; Play ring no longer cut (smaller while glowing).
- 30 Nov 2026 (iteration 179): Play / Pause button keeps one width in every state.
- 30 Nov 2026 (iteration 180): on Autoplay » always off; « only while paused after a step.
- 30 Nov 2026 (iteration 181): the badge says "Running first step…" (or "Running step N…", N = step in its example, when Step by step starts further on) instead of "Now running…" (`badgeStep`).
- 30 Nov 2026 (iteration 182): going to Step by step — the badge comes 500ms after the switch has stopped (≈1.35s after the click), the step starts once the badge is fully in (+BADGE_IN_MS 375ms, ≈1.75s); « » off meanwhile (busy).
- 30 Nov 2026 (iteration 183): the ? help windows use SVG signs (HelpSign): ▶ green #3ecf6b, ⏸ amber #f0bd3a (no emoji background), « » bigger and thicker, white; "While it is paused…" on its own line under Pause.
- 30 Nov 2026 (iteration 184): the help windows' « » 13% smaller (1em instead of 1.15em), stroke 3.2 so they stay as thick.
- 30 Nov 2026 (iteration 185): the help windows' « » 1px bigger (calc(1em + 0.045rem)).
- 30 Nov 2026 (iteration 186): help « » back to 1em (it. 185 undone); instead their two arrows 1px further apart (paths offset 6.5 instead of 5.5).
- 30 Nov 2026 (iteration 187): Autoplay help — "Press Play again" in the same #66ffff as the Play line above.
- 30 Nov 2026 (iteration 188): Play ring 3px lighter; "Press Play to start the demo" balloon after 3s.
- 30 Nov 2026 (iteration 189): ? centred between the switch and «; Press-Play balloon: triangle pointer, left 1rem, lower, red X, animated in, hover.
- 30 Nov 2026 (iteration 190): Press-Play balloon 1px lower (top 100%+0.835rem), its triangle 1px bigger, plus a 2px green base line along its edge (twice the triangle's base, w-1.77rem); its X lighter and glossy (SVG gradient #ff8a8f→#e8434c→#c4202a + soft red glow).
- 30 Nov 2026 (iteration 191): the balloon's green base line longer (2.4rem) and 3px thick (down from the edge).
- 30 Nov 2026 (iteration 192): under the balloon's green base line a second step, half as long (1.2rem), 2px, joined, rounded bottom corners.
- 30 Nov 2026 (iteration 193): second step removed; the green base line now lies right on top of the balloon's edge (bottom-full), the triangle stands on it (bottom 100%+3px).
- 30 Nov 2026 (iteration 194): the base line removed; the balloon 3px lower (top 100%+0.97rem); its green triangle bigger (half-base 0.62rem, height 0.815rem), its tip where it was.
- 30 Nov 2026 (iteration 195): Press-Play balloon border light green #a7f3be (shadow kept), its X circle border lighter still #d6fbe1; triangle stays #86efa3.
- 30 Nov 2026 (iteration 196): Press-Play balloon kept inside the test frame (measured shift hintDx; its pointer stays under Play) — a tablet sideways had it 16px out; all phone/tablet sizes checked.
- 30 Nov 2026 (iteration 197): START HERE rewritten in full (resume steps, pipeline rebuild, all current behaviour); claude-tools/chrome-helpers.js added.
- 30 Nov 2026 (iteration 198): « » in Step by step show "Processing step N…" (0.4s in / 1.6s / 0.4s out).
- 30 Nov 2026 (iteration 199): the balloon's triangle pulses in phase with Play's ring (same 1.4s, startTime synced).
- 30 Nov 2026 (iteration 200): Show me how balloon slides with the band (1.1s) to the column it speaks of, its text changing as it goes; whole-addition steps point at the middle of the digits.
- 30 Nov 2026 (iteration 201): Autoplay — the very first step (i = 0) lasts 70% of its time after Play (it was read while waiting for Play).
- 30 Nov 2026 (iteration 202): before the first Play the explanation balloon is hidden (`textOn`; on a wrapper div — the balloon's own dialogIn animation holds its opacity; layout kept). It fades in 0.6s when it really starts playing (after the Press-Play balloon has faded, if it was there); Step by step / Autoplay switch / Watch again turn it on. First step's time = 600 + 0.7·dur.
- 30 Nov 2026 (iteration 203): all 13 sizes re-checked with check2 (layout + Play/explanation logic). Fixed: on a short landscape phone the page scrolled to the hidden explanation and Play went out of sight — while waiting it now scrolls Play into view.
- 30 Nov 2026 (iteration 204): test — the last carry comes down into the answer by itself once written (smooth landing: 30% smaller, grows, green→amber); Check then on.
- 30 Nov 2026 (iteration 205): everything re-checked on 17 sizes (phones Apple/Android portrait+sideways, tablets, desktops up to 2560×1440) with check2 + check3 — all OK; check3 added to chrome-helpers.js; NOTES §3 has the full list and the procedure.
- 30 Nov 2026 (iteration 206): test Check on as soon as anything is written and through the carry drop (pressed then: kept after landing); with empty boxes it flashes them red instead of keeping.
- 30 Nov 2026 (iteration 207): Show me how balloon pointer — an SVG arrow only (no diamond background), exactly centred (was ~3px right); effects depend on nonce (a step replayed from its start pointed far left).
- 30 Nov 2026 (iteration 208): whole-addition steps of Show me how: a pointer under each answer box (carry box too), twice as big where there is room, smaller between close boxes.
- 30 Nov 2026 (iteration 209): after Play the explanation balloon comes in slower, popping: 1s opacity + scale 0.92→1 (soft overshoot) on its wrapper; first step = 1000 + 0.7·dur.
- 30 Nov 2026 (iteration 210): every content animation of Show me how and the test 0.3s slower; each demo step +0.3s.
- 30 Nov 2026 (iteration 211): Show me how answer digits ~2px from the box top/bottom (zoomed, measured), answer box edges #8fa9bf.
- 30 Nov 2026 (iteration 212): the explanation balloon's pointers 1px taller (h = w·4/7 + 1) and outlined in a lighter cyan rgba(165,243,252,0.9) than the balloon's edge.
- 30 Nov 2026 (iteration 213): Show me how carry going up no longer vanishes: in its box the bubble's tile fades (child span), its 1 turns green and shrinks to 0.72; then the box's 1 pops 0.58→1.15→1 in 0.38s (animate-carry-settle).
- 30 Nov 2026 (iteration 214): demo answer digits 1.5px smaller in all (gap = 2×0.09rem + 1.5px; ~0.75px more above and below).
- 30 Nov 2026 (iteration 215): demo texts say "no carry" on every column without one, and the last step says "Well done! The result is correct and there is no carry." (or "…, and every carry was added.").
- 30 Nov 2026 (iteration 216): "no carry" in the demo texts bold in #ff0066 (NO_CARRY).
- 30 Nov 2026 (iteration 217): no "9 or less" in the demo texts (confusing, Julian): "Write 8 under the units, and there is no carry." / first example "This one has no carry." ("10 or more" kept where it explains a carry).
- 30 Nov 2026 (iteration 218): the demo answer digit's growing tile #32460c (was #264c73; PageStyles tileFade).
- 30 Nov 2026 (iteration 219): the demo answer digit's tile #0033cc (was #32460c).
- 30 Nov 2026 (iteration 220): the demo answer digit (growing on its tile, and after) in #33ffff; red/green mistake tiles keep white digits.
- 30 Nov 2026 (iteration 221): digits on the green (ok) tiles of the mistake explanation 0.5px more room above and below (data-digit="ok", gap +1px).
- 30 Nov 2026 (iteration 222): band moving to another column — old digits turn back first (digit-out 1.2s, no delay), 200ms pause, then band + balloon slide (transition-delay BAND_WAIT 1.4s), new digits light 100ms after it arrives (--hd 2.9s); such steps last MOVE_EXTRA 1.5s longer (movesBand()).
- 30 Nov 2026 (iteration 223): new column digits light 200ms (was 100ms) after the band arrives (--hd 3.0s when moved).
- 30 Nov 2026 (iteration 224): no "10 or more" either (Julian: explicit, not a rule): "13: write 3, and carry 1 up to the tens." / intro "when a column makes, say, 13, write 3 and carry 1…".
- 30 Nov 2026 (iteration 225): Firefox check (Julian's Firefox, read-only screenshots — he clicks). "STEP BY STEP" was tiny there (Fit/zoom over-shrank): the switch labels now use FitScale (transform scale, no layout feedback). Firefox can only be SEEN by computer use (tier read): ask Julian to navigate.
- 30 Nov 2026 (iteration 226): lib/testStore.ts storage layer; running test saved as it goes; browser "Leave site?" during a test; ResumeTestDialog (Continue / Discard) on reopening.
- 30 Nov 2026 (iteration 227): browser "Leave site?" also while Show me how is open and while a Learning explanation runs (MathExplorer guardLeave). Note: in the tab driven by Claude in Chrome the browser auto-accepts it — test closing in a normal tab, after a real click.
- 30 Nov 2026 (iteration 228): ResumeTestDialog text regrouped (no orphan "s"): a line, two pills (answered · time), Continue / Discard lines; nowrap groups + text-wrap balance.
- 1 Dec 2026 (iteration 229) — signs plan, STAGE 1 of 4 (Julian agreed: 1 toggles + natural logic; 2 sign bubbles for add/sub; 3 mul/div; 4 fractions; tests stay natural-only). INTEGER/FLOAT → SlideToggle WHOLE | DECIMAL (same switch as Learning/Testing, click picks the half; ms 900, ease cubic-bezier(0.16,1,0.3,1); labels in FitScale, now exported from ModeToggle.tsx). New SlideToggle NATURAL | + / − (useProblem: signMode 'natural' | 'integer', chooseSignMode; natural = signs reset to +, SignButtons `invisible` (room kept), subtraction's first number ≥ second: swapped in regenerate, chooseSignMode and cleanOperands at Explain). Hidden in testing. Upright phone: the two switches share row 1 (grid width measured = up to the timer's last digit, gridW), step delay gets its own row under them (drum under the timer's end); held sideways / md+: step delay as before. navShift (Prev/Next) measured on its own now (needs nav.offsetParent — in testing it's hidden and measuring looped: "Maximum update depth"). chrome-helpers.js: the Show-me-how switch is now `[data-test-frame] button[role=switch]` (index [1] would hit WHOLE | DECIMAL). Julian's Chrome has a minimum font size (~18px computed for 10–14px text) — overflowing labels in the iframe checks there are that, not bugs.
- 1 Dec 2026 (iteration 230) — animations for NATURAL ↔ + / − and for WHOLE / DECIMAL (Julian). Signs: layout.ts SIGN_ROOM 33 (53 → 20px from the N1 ▶ tag to the first digit), SIGN_MS 700, SIGN_EASE, signShift(); BoardProps.signs (registry → boards). The tags stay put, the numbers slide, the sign buttons slide in from the left / fade out (SignButton `hidden`: opacity 0 + translate −1.5rem, no pointer events). AddSub: root padding-left −33 / padding-right +33 (same width: no rescale/move) and tags, sign wrappers, operation sign, line's margin-left +33. Mul/Div: board div `translate` −33 and tags, signs, ×, ":", "=" and Mul's first line (also width −33) moved back by margin-left; Mul's second line starts at min(opLeft+33, …). Fractions: the sign's slot closes (width 2rem → 0). No result sign (+) with natural numbers. Decimals: the Decimal places block is always laid out (invisible with WHOLE) and never wider than the column (w-0 min-w-full; label in FitScale left) — the board doesn't move when switching (held sideways: w-max as before); useDecSlide(dec) + animate-dec-in / -back (PageStyles): the cells after the point and the point slide into place; regenerate(…, keep=true) for chooseType / changeDecimals so the board stays mounted and can animate. Held sideways ("land" — in Julian's Chrome also 1180×820, 1280×720, 1366×768, because his default font is 22px and media-query rem follows it) the two switches are one under the other (6.5rem), the step delay on the first one's row.
- 1 Dec 2026 (iteration 231): Learning ↔ Testing — the elapsed time, WHOLE | DECIMAL, NATURAL | + / − and the decimal places now slide in from the left one after the other (ControlsColumn `cascade(i)`: animate-cascade-in = enterFromLeft 0.75s, delay 0.75s + i·0.15s; keyed by mode so it replays; only after a switch, not on page load; a resize is dispatched at 1.9s so gridW / navShift re-measure). The md timer is animated on its inner absolute div, not on data-colanchor (measured for lineTop).
- 1 Dec 2026 — PLAN AGREED WITH JULIAN (after it. 231), do it in this order:
  STEP 2 (now, replaces the old "sign bubbles for add/sub"): explanation BALLOONS in Learning, for ALL operations, every
  number mode (whole/decimal, natural/+−). The Show-me-how balloon look (same colours, shadows, glow, SVG pointer to the
  active column/digits). One balloon at a time; it grows slowly out of the active column (from the pointer tip) while the
  digits move, stays after the digit animation ends, fades when the next step starts. Text in ENGLISH (other languages
  later), grade-1 level, ≤ 6–8 words ("7 + 5 = 12. Write 2, carry 1."). Reading time from word count (~1.5 s/word, min 4 s)
  + step delay; the next step waits for it. Autoplay | Step by step switch in Learning too (Next when done reading).
  Optional 🔊 in the balloon (Web Speech API, reads the text). Phone: narrower/taller, under the board, pointer up;
  tablet/desktop: under the digits like Show me how. Steps window stays as the history. Sign rules / brackets / row swap
  are just more balloon texts. Order: addition → subtraction → multiplication → division → fractions (one iteration each).
  THEN back to the original plan: STEP 3 (mul/div sign bubbles: same signs → +, different → −) and STEP 4 (fractions),
  folded into the balloon system where already covered.
- 1 Dec 2026 (iteration 232) — STEP 2, part 1: explanation balloon in Learning, ADDITION / SUBTRACTION (AddSub). components/math/explain.ts: explainSay(text, anchors, last) / explainClear / explainSubscribe; readMs = max(3000, words × 1100) added to pace.owed (after the page's announce set the step delay), so the next pause waits for reading. components/explorer/ExplainBalloon.tsx: portal into [data-panel], under the lowest anchor (+16px), pointer under the anchors' middle, clamped inside the board area horizontally and clear of the controls column ([data-controls]) when beside it, never below the panel's bottom (on a phone it then reaches over the steps bar); grows out of the pointer (animate-say-in 1.1s), slides (left/top 1.1s) and its text fades in (animate-text-in) at each step; 🔊 toggle (Web Speech API, en-US, rate 0.85, remembered in localStorage math-explorer-voice). useExplanation.resetResult → explainClear. addsub/script.ts: say(text, kid?, at?) — kid texts for every step (sign rewrites: "Minus a minus is a plus. So we add!", "Both numbers have a minus. Add them, keep the minus.", "… is bigger. Swap them! The answer gets a minus."), anchors = the column's top + result cells (atCol) or the line / result cells. Not yet: Step by step in Learning (Pause / Next serve meanwhile), mul / div / fractions balloons. Note: in the ctl iframe the iframe document scrolls during an explanation — that was so before (not the balloon).
- 1 Dec 2026 (iteration 233): 🔊 less synthetic (Julian) — ExplainBalloon picks the best English voice: Premium / Natural / Neural > Enhanced > "Google US English" (Chrome, online) > Samantha / Ava / … > other en; novelty voices never (NOVELTY list). Julian's Chrome (Mac) has no Premium voice installed → Google US English. Better on a Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → English → Ava/Zoe (Premium). A truly human voice would need a cloud TTS (OpenAI / ElevenLabs / Google Cloud) through the Express server — key + cost; only if Julian wants it.
- 1 Dec 2026 (iteration 234) — STEP 2 finished + STEPS 3 and 4 (Julian: "finish them all"): balloons in MULTIPLICATION, DIVISION, FRACTIONS. Each script has `say(text, kid?)` → onStatus + explainSay(kid, 'auto' | 'aside'). 'auto': the balloon points at the lit digits (Digit now carries data-variant; the lowest group of them only), and sits under everything drawn incl. the boards' reserved room ([data-say-room] on the Mul / Div board box: it never covers a row about to be written); no room under them on a wide screen → to their RIGHT, pointer turned to the left (Pos.side / py). 'aside' (fractions): always to the right of everything drawn (desktop / tablet). Never below the panel or the screen (floor). Re-measured every 700 ms while shown. STEP 3: mul / div add a step "Same signs make a plus. / Different signs make a minus." (+ the status line "Signs: − × + gives −") before Done when a factor is negative; mul also "Count the decimals: a + b = c. The answer gets c." STEP 4 (fractions): "Adding a minus means taking away." on the first step; all fraction steps have kid texts (top / bottom words). Phone: the board area keeps 3.5rem at its bottom in Learning (phone:pb-[3.5rem]!, subtracted from viewHeight) so the balloon has room above the steps bar — the boards are a little smaller there. Speech: "a/b" read "a over b", × "times", ÷ "divided by". NOT done: Step by step in Learning (Pause / Next serve). While testing in the ctl iframe stub speech: D.defaultView.speechSynthesis.speak = () => {} (Julian's 🔊 is on).
- 1 Dec 2026 (iteration 235): columns named by their place (Julian: "Let's take the first column… then we move to the second…"), balloon, voice and steps window. explain.ts columnWord / columnIntro: "Let's take the first column", "Now we move to the second column", "And now the last column" (last only when there are ≥ 3 and the total is known). AddSub: every column (total = len). Mul (adding the rows) and Div (each subtraction): the first line spoken in a column gets the intro (colName() once per column; mul has no "last", a final carry may add a column).
- 1 Dec 2026 (iteration 236): no lone word on a balloon's last line (Julian). ExplainBalloon fitWidth: once per text / screen size / max-width, the box is made as narrow as possible without adding a line (binary search on its width, inline style), + text-wrap: balance on the text ([data-say-text]). Show me how's balloon text: text-wrap: pretty.
- 1 Dec 2026 (iteration 237): 🔊 spoke old steps when Julian only hovered Explain to Me after a test. Causes: (1) Chrome keeps speech asked before any user activation and plays it at the first interaction — also my scripted runs in his tab queued speech; (2) a remounted balloon (back from Testing) read the step it found. Fixes: speak() only if navigator.userActivation.hasBeenActive; only a NEW step key is read (spoken ref starts at explainCurrentKey()); turning 🔊 on reads the current one; cancel on mount, unmount, page hidden, pagehide. TESTING NOTE: always stub speech in the ctl iframe (speechSynthesis.speak = …), and run speechSynthesis.cancel() in the tab after.
- 1 Dec 2026 (iteration 238): multiplication balloon next to the digit being computed (Julian: it sat at the bottom of the board). MultiplicationBoard draws an invisible [data-say] marker on the cell being written (row hl2, column hl2 + hl1 while multiplying; the sum cell at sumCol while adding the rows), in the scaled lower layer. ExplainBalloon: when a [data-say] marker exists, the balloon goes right under it (no "under everything drawn", no data-say-room); still to the right of it if there is no room below.
- 1 Dec 2026 (iteration 239) (Julian, looking at his own Chrome window — I can see it read-only: computer use, Google Chrome granted at tier read, computer_app_screenshot window "Math Explorer"): (1) shorter balloons: each sentence on its own line (sentences(): split at . ! ? + space + capital letter, never inside 2.5); (2) mul: a new row's first step ("Now by 6. Move one place left: put a 0.") points at that row's placeholder 0s (marker when hl2 ≥ 0 and hl1 < 0); (3) the voice a little behind the picture: each sentence said separately, the first 450 ms after the balloon, the next 1300 ms after the previous ends (SAY_START_MS / SAY_GAP_MS; hush() bumps sayGen to stop the chain).
- 1 Dec 2026 (iteration 240): sentence-per-line only on a phone (narrow, tall); tablet / desktop: the sentences follow each other, on one line when they fit ("8 × 9 = 72. Write 2, carry 7." = 1 line, 389px), max 26rem, then balanced lines (fitWidth).
- 1 Dec 2026 (iteration 241) (Julian, his window): the first balloon sat at the bottom and broke one line in two. (1) No more "under everything / data-say-room": nothing lit and no marker → under the lowest digits actually written (operands at the start, the result at the end). Division uses 'beside': to the right of the lit digits (its work grows down under them). (2) fitWidth starts from the max width SET explicitly (fit-content + text-wrap:balance broke a text that fits), runs once per element too (the first balloon is re-keyed right after its first fit — fitEl), refits when a font finishes loading; desktop max 30rem (26.4px text in Julian's 22px-root Chrome), so "Multiply by each bottom digit. Then add the rows." is one line.
- 1 Dec 2026 (iteration 242) (Julian approved my text proposal, for mul AND div; and: words, picture and voice in sync; the balloon covered the + between the rows):
  - explain.ts explainAdd(text): more words for the step under way, at the moment the board shows them (Say.parts); +max(900, words × 420) ms owed. ExplainBalloon: speech queue — speak() (new step: cancels, sentences 450 ms after, 1300 ms between) and speakMore() (added parts: right after what is being said, 200 ms gap); added parts fade in. READ_MS_PER_WORD 1100 → 850.
  - mul texts: "19 × 70. First we multiply 19 by 0, then by 7. At the end, we add the rows." / "Start with the 0. We multiply it by every top digit." / "Now the 7. It is in the tens place, so it means 70. That is why we write a 0 first." / step "9 × 7 = 63." then (when shown) "Add the 1 we kept: 64." and "Write 4. Keep 6 for the next digit." / "No more digits on top. The 6 we kept goes in front." / "Both rows are ready. Now we add them, column by column." / columns "…Write 3. Keep 1 for the next column." / "Count the digits after the point: 1 + 2 = 3. The answer has 3 digits after the point." / "19 × 70 = 1330. Well done!"
  - div: "76 ÷ 8. How many times does 8 fit? We start from the left." / "Take the first digit: 7." / "7 is too small for 8. Take one more digit: 76." / "How many times does 8 fit into 76?" then, when the quotient digit is written, "9 times! Write 9 in the answer." / "76 − 72 = 4. 4 is left."
  - ExplainBalloon: below-mode collision check — lowered past any digit, [data-fit] sign or line it would cover (4 passes), then the floor.
- 1 Dec 2026 (iteration 243) (Julian): mul intro is general: "We multiply each bottom digit by every top digit. Then we add the rows." (one bottom digit: "…by every top digit, from right to left."). At each row: the bottom digit lit with its words, then N1's digits light up one after the other right to left (setSweep1, 450 ms each, rawWait = not paced), held lit together while the words are read (the paced wait takes the reading time), go out, then the first top digit lights with "Let's start with the first top digit: 1." (own step), then the digit steps as before.
- 1 Dec 2026 (iteration 244) (Julian): Prev / Next active WHILE the explanation runs (not only paused / finished). useExplanation `running`: Next → nextRunning: seek without waiting to the next step's announcement (target { step: numbered+1, fired: -1 }), then on at normal speed, not paused. Prev → prevRunning: board made again under a still copy, seek to the announcement of the step under way (pressed again within PREV_AGAIN_MS 1500: the step before), then on, not paused; clock set to nav.timeAt[target]. Taps closer than TAP_MS 450 count once. Paused behaviour unchanged (Prev/Next stay paused; Next only over steps already seen). Speed adaptation from Next/Prev: NOT now (Julian agreed) — later, with data from the database.
- 1 Dec 2026 (iteration 245) (Julian): mul row start — the top digits light up only AFTER the row's words have been said: 200 ms after the voice ends, 300 ms between digits, ~0.8 s all lit, then on. explain.ts explainSpeaking(on) (set by ExplainBalloon's speech queue) / explainSpoken(): Promise<boolean> (true = the voice was speaking and has finished; false at once without voice or while seeking; max 15 s). When heard, the step's reading time is dropped (pace.owed = min(owed, stepMs)); without voice the sweep starts at once and the reading time is the lit moment.
- 1 Dec 2026 (iteration 246) (Julian): with 🔊 on, the VOICE sets the pace — the next step starts GATE_MS 250 ms (pausable) after the voice has finished. explain.ts explainVoice(on) (from ExplainBalloon's voice state), explainGate(); explainSay / explainAdd mark `speaking` at once and add no reading time while the voice is on (the balloon clears `speaking` when its queue drains, or right away when it won't speak). Every board's `say` is now async and awaits explainGate() first; ALL call sites are `await say(…)` (addsub, mul, div, fractions). Without the voice: reading time as before (checked: same timings).
- 1 Dec 2026 (iteration 247) (Julian: the voice sounds metallic; starts too abruptly): voice menu in the balloon (▾ left of 🔊) listing every English voice of the device (online ones marked), choice remembered in localStorage math-explorer-voice-name (pickVoice uses it, else the ranking). Before: Google US English (online) was picked since it. 233 (Samantha before). The voice starts SAY_START_MS 250 ms after the balloon (was 450). Mul starts gently: a first step "Let's multiply! We have a top number and a bottom number." (no big numbers, Julian), then the rule.
- 1 Dec 2026 (iteration 248) (Julian): balloon controls = 🔊 then ▾ to its RIGHT (4px gap), ▾ twice as big (w-5), the speaker's colour (green when on), both grow (scale 115%) and turn cyan under the pointer; ▾ turns up while the menu is open; the menu opens to the right from the arrow (pop-in). Names as a quick tooltip (Tip: 0.3 s after hover) instead of the slow native title. Phone: the controls have their own row at the bottom (pb 2.3rem), desktop/tablet: top-right (pr 4.4rem).
- 1 Dec 2026 (iteration 249): the ▾ 30% smaller (Julian): w-5 → w-3.5 (1.25 → 0.875rem); the rest unchanged.
- 1 Dec 2026 (iteration 250) — NATURAL VOICE (Julian chose option A, cloud). Provider: Azure AI Speech, free tier F0 (0.5M neural characters / month; F0 just stops at the quota — no surprise bill; Google Chirp 3 HD was the alternative but needs billing on). server/index.ts: loads .env.local / .env (process.loadEnvFile), GET /api/tts/status { available, voices }, POST /api/tts { text, voice } → mp3 from https://{AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1 (SSML, prosody rate -8%, audio-24khz-48kbitrate-mono-mp3), cached in server/tts-cache/<sha1>.mp3 (paid once per sentence). Voices: ava (default), andrew, emma, brian, jenny, ana (a child). CORS now also :3001. .gitignore: .env, .env*.local, server/tts-cache/. .env.example: AZURE_SPEECH_KEY / AZURE_SPEECH_REGION. ExplainBalloon: askCloud() on mount; each queued sentence's mp3 is fetched at once (lib/api axios, blob, 6 s), played with an Audio element; no server / no key / error → the browser voice says it (checked: works as before without the server). Voice menu: "Natural voices" (cloud:ava …, stored in math-explorer-voice-name) above "This device's voices". The API server must run (`pnpm dev` runs web + api; dev:web alone doesn't). GitHub Pages has no server → the browser voice there until the API is hosted. Setup for Julian: Azure account → create "Speech" resource, tier Free F0, region e.g. eastus → Keys and Endpoint → put KEY 1 and the region in .env.local → restart `pnpm dev`.
- 1 Dec 2026 (iteration 251): REVERTED it. 250 (Julian: no paid / account services for now — he'd use up a free quota just testing). server/index.ts back as before (no /api/tts); ExplainBalloon: no cloud voice, the browser voices + menu as in it. 249. Kept: .gitignore ignores .env / .env*.local. build.js keeps a harmless lib/api stand-in. Next idea offered: a free neural voice running IN the browser (Kokoro-82M via kokoro-js, or Piper) — no account, no settings; big first download.
- 1 Dec 2026 (iteration 252) — FREE NATURAL VOICE IN THE BROWSER: Kokoro-82M (kokoro-js 1.2.0, imported at run time from https://cdn.jsdelivr.net/npm/kokoro-js@1.2.0/+esm with webpackIgnore — the device shell can't npm install: registry not on its allow list), model onnx-community/Kokoro-82M-v1.0-ONNX, WebGPU + fp32 ONLY (measured in Julian's Chrome: load 8 s, a sentence ~0.6 s; WASM q8 took 6–8 s a sentence — too slow, so no WebGPU → not offered). Warm-up generate("Hello.") after load. Default voice when nothing chosen and WebGPU exists: af_heart; loaded once 🔊 is on. Voice menu: "Natural voices" (Heart, Bella, Nicole, Michael, Emma (British)) stored as kokoro:<id>, then the device voices. Speech queue: each sentence's audio generated in order as soon as queued (genChain), played with an Audio element at playbackRate 0.95; until ready / on failure the browser voice says it. Checked (audio stubbed): every sentence played by Kokoro, 0.3–0.6 s after the balloon.
- 1 Dec 2026 (iteration 253) (Julian likes the Kokoro voices; he chose Nicole): (1) no onnxruntime warnings in the console — quietOnnx() (once, before loading Kokoro) drops console.warn/log/error messages matching onnxruntime / VerifyEachNodeIsAssignedToAnEp / execution providers; everything else still shows (checked). (2) Multiplication with wide rows: the partial products' + and line reached over the controls. FitBoard measures `gl` (the tags' group start) and, anchored, starts the drawn part there — anything further left moves the whole board right. MultiplicationBoard draws an invisible data-fit marker at finalLineLeft (where that + will finally be: widest partial product / sum, computed with BigInt), so the board sits right from the start instead of jumping mid-explanation. Checked 4×4 digits at 1456: leftmost drawn 259 > controls' right 242.
- 1 Dec 2026 (iteration 254) (Julian didn't like 253's static shift: digits/drums must stay put, adding digits must not move the board): reverted 253's FitBoard `gl` change and the invisible marker (finalLeftCol/finalLineLeft removed). Instead MathExplorer keeps a `nudge` (px): while Explain runs (x.boardRun, not testing, ≥48rem), every 200ms it measures the board's lines and signs ([data-opline], [data-fit], .h-1.rounded-full; drums/tags excluded) that share rows with [data-controls]; if one would start closer than 6px to the controls' right edge, the board view slides right just enough (translate, 700ms ease-out). Never slides back during the run; resets to 0 on reset/new numbers (boardRun false) or testing. Checked: multiplication 4,113 × 861 at 1456 — no slide until the third partial row appears, then 89px, line 6px right of the controls; small problems never move.
- 1 Dec 2026 (iteration 255) (Julian: 254 moved digits and window too abruptly mid-explanation — confusing for a child; the explanation/voice also too fast): (1) the slide happens ONCE, at the start of Explain: MultiplicationBoard again draws the invisible data-will marker at finalLineLeft (widest partial product / sum, BigInt), the nudge check measures it too, and the first check calls explainHold(SLIDE_MS + 150) — explainGate now awaits that hold, so no balloon and no step until the board has settled. Slide: 1000ms ease-in-out (cubic-bezier(0.45,0,0.25,1)). The check reads the current translate from getComputedStyle (mid-transition value) — using the target value made it feed back (608px). The 200ms check stays as a fallback (same slow slide). (2) Slower voice: Kokoro generate speed 0.85 (KOKORO_SPEED), browser voices rate 0.8 / 0.82 (Google), gap between sentences SAY_GAP_MS 1700 (was 1300). Checked 1,285 × 976 at 1456: 178px slide in the first second, balloon at ~1.25s, no other move to the end; leftmost line 248 vs controls 242.
- 1 Dec 2026 (iteration 256) (Julian: Next/Prev must stop the voice at once, finish the step's animation fast and go on normally; numbers in the balloons with thousands separators): (1) timing.ts has seekStartHooks, called by seekStart; ExplainBalloon registers hush there — so Next / Prev (running or paused) cancel the browser voice and the Kokoro audio and drop the queue at once; hush → explainSpeaking(false) wakes any explainGate / explainSpoken waiting for the voice, so the seek no longer waits for the sentence to end. Checked (iframe, speech stubbed): Next mid-step → next step announced in ~50ms, 3 times in a row, cancel called each time. (Voice can't be heard in test iframes: no user activation.) (2) numText (multiplication), fmt + dividendText + divText (division), fmt (add/sub) now use formatNumber → 7,362 × 3,635 = 26,760,870. spokenText drops the separators (7,362 → 7362) so every voice reads the number as seven thousand three hundred sixty-two.
- 1 Dec 2026 (iteration 257) (Julian: on every page load / reload the voice must be Heart): ExplainBalloon, at module load, sets localStorage math-explorer-voice-name = 'kokoro:af_heart' (WebGPU) or removes it (no WebGPU → best browser voice) and picks again; a voice chosen in the menu lasts only until the next load. The voice on/off switch is still remembered.
- 1 Dec 2026 (iteration 258) (Julian: the start moves too much, too fast; the balloon should come with the voice; the balloon mustn't run away from the pointer): (1) SLIDE_MS 1600 (was 1000), first step held SLIDE_MS + 500. (2) ExplainBalloon keeps `incoming` (from explainSubscribe) apart from `say` (shown): with the voice on, a new step is shown only when speak() says its first sentence's sound is ready (Kokoro made it; at most READY_MAX_MS 3000), and the voice starts SAY_START_MS 200 after — balloon and voice together. Words added during the step (explainAdd) as before. (3) Holds (explain.ts): explainHold(ms = Infinity) returns a release; explainGate waits while any hold is on (plain timers, not pausableTimeout, so Prev/Next step counts don't change; seekStart releases all). The 255 slide hold uses it too. Balloon: pointer enters → hold 1.5 s (then it goes on even if the pointer stays); over 🔊 / ▾ → hold 2 s or until clicked; voice menu open → hold until closed. While held, measure() doesn't move the balloon. window.__mxHolds for checking. (4) Multiplication: a new row's placeholder zeros come after the words saying why, one by one (550 ms apart, then 400 ms), and the top digits light 450 ms apart (was 300). Checked: slide 0→178px over 1.6 s, first balloon at 2.15 s; holds 1 → 0 after 1.5 s (balloon) / 2 s (speaker); menu holds until closed.
- 1 Dec 2026 (iteration 259) (Julian: say first what the operation means; the balloon must move with the words, not run ahead; phone voice menu unusable; menu should close on an outside click): (1) intros — add/sub: 'Adding means putting numbers together…' / 'Subtracting means taking away…', then 'column by column, from right to left'; multiplication: 'Multiplying means adding the same number many times. 3 × 4 is 4 + 4 + 4.' before 'Let's multiply!'; division: 'Dividing means sharing into equal groups. 12 ÷ 3 asks: how many 3s fit in 12? Four!' (fractions already had one). (2) the boards wait for the voice (explainGate) before moving on: add/sub before each next column, multiplication before each next top digit (then the light moves and its balloon/words — 'Now the next top digit, 5. 5 × 9 = 45.' — come together), before a row's end and each next row, before each next column of the partial-products sum; division before each next step. (3) ExplainBalloon lock: a step's balloon finds its place in the first SETTLE_MS 1300, then stays (only moves down if a row written during the step would be under it; carried along by the board area's scroll; a resize frees it). (4) phone: the voice menu opens upwards, right-aligned, max width = room on the left of its buttons (names truncated). (5) all sizes: pointerdown outside the menu and its buttons closes it (voice unchanged). Also speakMore with no user activation no longer leaves `speaking` on (a 15 s stall in test iframes). Checked: intros of all 4; 854 × 99 balloon stays under the cell being worked, moves only with the next digit's words; phone 390: menu above the buttons, on screen; outside click closes.
- 1 Dec 2026 (iteration 260) (Julian: the + between the digits being added sat a little low; the balloon's slide a bit slower): AddSubBoard renderOpMark top −31/2 − 12 (the +2 removed) → measured at 1456: mark centre 171.86 = midway between the two lit digits 171.86, x = the column's centre. MultiplicationBoard's + between partial rows was already exact (269.17 = 269.17). Balloon's move (left/top and its pointer) 1600 ms (was 1100).
- 1 Dec 2026 (iteration 261) (Julian: no elapsed time in Learning; the browser's 'Leave site?' box 'prevent this page from creating additional dialogs' can't be disabled by a page — agreed: our own question wherever we can): (1) ControlsColumn renders the timer only when `testing` (phone row and the desktop data-colanchor's content); in Learning the anchor is h-0 -mb-2, so WHOLE / DECIMAL is 32px under the line and the rest moves up. Phone: Prev/Next (navShift) end at the switches' right end (gridRef) when there is no timer. (2) MathExplorer guardBack (testing + addition + test running or Show me how): pushState({mxGuard}) and on popstate (phone/browser Back) push again and open LeaveTestDialog — every time, no box; leaving/ending takes the extra entry away (history.back with the listener off). In-app exits were already asked (LeaveTestDialog on Learning; the tabs are hidden in Testing). Closing the tab / reload: still the browser's own dialog (test saved anyway, Continue on reopen). Checked: desktop Learning no timer, Testing has it; phone (536px ≈ a 390px phone at 16px) Learning fits, Next/step drum end with the switches; Show me how + Back → our dialog, No → stays, Back again → dialog again, Yes → Learning, guard entry gone.
- 1 Dec 2026 (iteration 262) (Julian, addition: 'Write 6, carry 1' was said while the board had already moved on / the digit wasn't there in time): since it. 258 the balloon (voice on) waits for its sound to be ready, but the boards went on right after explainSay — the picture ran ahead of the words. explain.ts: explainWhenShown() (await it after explainSay: resolves when the balloon reports that step shown — explainShown(key), from ExplainBalloon's effect on `say` — at most SHOWN_MAX_MS 3500; at once with no balloon mounted (explainBalloonMounted), while seeking, or already shown). The say of all four scripts (add/sub, multiplication, division, fractions) awaits it, so what the step does on the board starts with its balloon, the voice SAY_START_MS 200 after. Checked (no voice): 8 + 9 → 'Write 7. Carry the 1…' and the 7 in its cell in the same 50 ms tick.
- 1 Dec 2026 (iteration 263) (Julian: one rule for Pause / Resume / Prev / Next — a step always starts from its beginning; no fast rewinds or catch-ups on screen; shorter gap between a balloon's sentences): (1) SAY_GAP_MS 1100 (1700 was too long). (2) Pause: pauseAll + timing.pauseHooks → the balloon's hush (voice cut at once); explainGate waits while paused (whenResumed) and a board made again meanwhile (nav.gen changed) leaves the old script hanging for good. (3) Resume: explainSay('Resuming the current step from the beginning.', shown and said), waits for the voice (or RESUME_READ_MS 1800), then playFrom(current step). (4) playFrom(target) (was prevRunning): still copy of the board (makeCover), board made again unseen up to step target's words (seek, nav.target fired −1), uncover, then on normally. Prev = playFrom(numbered − 1) (finished: the last step); off before step 2 — no 'replay this step' any more (that is Pause → Resume). Next = the rest of this step unseen under the copy, to the next step's words, then normally (paused: it runs again). finish() also uncovers. Old paused-mode seekTo / frontier limits / atStart / PREV_AGAIN_MS gone. Checked (iframe, no voice): Pause at step 4 → nothing for 3 s; Resume → the message, then step 4 again; Prev → step 3; Next → step 5; finished → Prev plays the last step; Prev off at the start.
- 1 Dec 2026 (iteration 264) (Julian: in multiplication the bottom digit (e.g. 5) was lit while the words before were still being said, long before anything was said about it): setHl2(i) was set at the row's start, before its say (whose gate waits for the previous voice) — so it lit during the previous sentence. Now nothing is lit at the row's start; after 'Start with the 5. We multiply it by every top digit.' has been said (+200 ms) the bottom digit lights, 500 ms later (the row's zeros, then) the top digits light one by one. Checked (no voice): balloon 4851 → bottom digit 5651 → top sweep from 6152.
- 1 Dec 2026 (iteration 265) (Julian: sync everything everywhere — what a step lights comes with its words): explainSay(text, anchors, last, onShow?) — `onShow` (once) is what the board shows for the step; the balloon calls it right before it shows the step (same render, so the balloon is placed with it lit), at once without a balloon / while seeking, on explainWhenShown's timeout, and at seekStart. Each script's say takes it: add/sub — the column, its sign, the incoming badge, a missing digit's 0 (lightCol); multiplication — the top digit and its incoming (each pair), the first top digit, the partial-products column (enterCol) with its frame / '+ carry' frame (each then followed by its look-at time, instead of before the words); division — the digits taken first and each 'How many times…' (the subtraction's next column now waits for the voice first); fractions — the denominators ('d'), each fraction being amplified. Intended exceptions: multiplication's bottom digit lights after its words, then the top sweep (it. 264). Checked (no voice): add, sub, division — every highlight change in the same 50 ms tick as its balloon; all five operations run to the end.
- 1 Dec 2026 (iteration 266) (Julian, phone upright and sideways): (1) STEP DELAY label 11px (was 8.8) and its drum 10px after it (justify-start gap 10px; desk keeps justify-between). (2) Prev / Next on their own row under Pause (wrapper flex-col, phone:items-start; nav phone:w-max, buttons phone:min-w-[6.75rem]); navShift removed (it pushed Prev into Pause — and without its translate it looped: max update depth). Sideways (land) Pause sits beside NATURAL | + / − (absolute, left calc(100%+1rem), top 2.625rem), like the step delay beside WHOLE | DECIMAL, so no row is lost. (3) Operation tabs text 10.5px upright (was 9.5), 13px sideways (sm 11px otherwise). (4) N1 / N2 DECIMALS: phone label 9.5px (was 8px), not stretched: a 4-column grid (max-content) so − 0 + start 20px after the longer label, both rows aligned; rows 4px apart (was 6). WHOLE | DECIMAL unchanged. Note on checking: Julian's Chrome has a 22px default / 18px minimum font, so a phone (16px) can't be emulated exactly; checked with iframes 536×1160 and 1160×536 (≈ 390×844 and 844×390 × 22/16) — px-sized text is relatively smaller there than on the phone. Desktop unchanged (checked 1456).
- 1 Dec 2026 (iteration 267) (Julian): (1) N1 / N2 DECIMALS right under WHOLE | DECIMAL — desk/tablet: decSlot('max-md:hidden!') after the WHOLE row (NATURAL and the rest slide down); upright phone: decSlot('md:hidden!') after the NATURAL row (they share a row; STEP DELAY and the rest slide down). The slot opens with grid-template-rows 0fr→1fr (500 ms, ease-in-out; −mt-2 when closed cancels the grid gap) and its rows slide in from above (translate −100%→0, opacity); WHOLE: the reverse; inert when closed. Sideways (land): still at the bottom with its room kept (the column is full), now fading/sliding in from 12px above. The board on an upright phone moves down with the column (accepted). (2) SlideToggle (Learning/Testing, Whole/Decimal, Natural/+−, the test's switch): the knob can be dragged (pointer events, 5px threshold, pointer capture, touch-pan-y); let go it settles on the nearer half; the click ending a drag is ignored; taps/clicks pick a half as before. Checked: desktop drag WHOLE→DECIMAL works, rows appear under it, NATURAL moved down, back on WHOLE collapses; upright phone and sideways views as described.
- 1 Dec 2026 (iteration 268) (Julian, 9 + 8: the 17 came down too fast, vanished, then came back to be split): add/sub — the digits fly down slower (1 s transition, 1050 ms wait, were 650 / 700); the calculation and its result no longer vanish after showCalc: (a) carry: one step 'N has two digits. We write D and carry the 1 to the top.' whose onShow swaps the expression for the coloured sum chip on the same spot, then explainGate (the words over) + 500 ms, then the split / hop (the separate 'Write D. Carry…' step is gone); (b) 'Write D' (plain and after a borrow): its onShow clears the expression and writes the digit in the same moment; the expression is cleared at the end too. Multiplication — the product on its cell becomes the coloured pop in the same tick as setMulExpr(null) with 'Write 6. Keep 3…', stays until the voice is over (settle(): explainSpoken + 300 ms, or 1300 ms without the voice), then showAndHop(…, shown); same with an incoming carry and in the partial-products sum (the total pops with the column's words, splits after settle). Division has no such sum (its borrow pop is unchanged); fractions have no carries. Checked (no voice): 2 + 8 → '2+8=10' → the coloured 10 with its words (no gap) → split; 2 × 8 → 16 stays from its words until the split.
- 1 Dec 2026 (iteration 269) (Julian: a 'how to use' animation, addition first): new components/explorer/HowToUse.tsx — HowToUseButton ('? How to use', beside Learning | Testing in the title's `under`, Learning + addition only, off while explaining) and HowToUseTour (MathExplorer `tour` state, rendered beside ExplainBalloon): 10 stops (tabs, the N1/N2 drums, a digit, WHOLE|DECIMAL, NATURAL|+/−, step delay, Explain to Me, Pause+Prev/Next, the balloon's 🔊 ▾, Learning|Testing), each found on the page (visible element by aria-label / text / data-drumbox). In the panel: a click-blocking cover (z-34), a spotlight hole (z-35, box-shadow 200vmax dim, 700 ms moves), a 👆 hand (z-45, 900 ms moves, a tap animation); the words through the explanation balloon with explainTour(text, anchors) — a Say with `free: true`, which ExplainBalloon places right under its anchors anywhere on the panel (no board-area clamp, no obstacle push, no side mode); voice as for steps. It goes on by itself (words over + 1.2 s; without voice 60% of the reading time + 1.2 s); a bar at the bottom of the screen (portal to body): Back, n / 10, Next (Done), Skip; Esc ends; explainClear at the end. Checked desktop and an upright phone view (balloon under WHOLE | DECIMAL, spotlight around the drums incl. their bigger wheels).
- 1 Dec 2026 (iteration 270) (Julian): the Fractions tab's highlighted edge is #ff3300 — OperationConfig.tabEdge (optional; the active tab's edge in OperationTabs, else its colour); the tab's name, tint and the title keep #cc0052.
- 1 Dec 2026 (iteration 271) (Julian): Fractions' colour is #ff3300 everywhere it is used (tab name, tint, edge, title) — `color: '#ff3300'`, no tabEdge any more (the field stays, unused).
- 1 Dec 2026 (iteration 272) (Julian): the active tab has no grey line on its open side (top of Addition/Multiplication/Fractions, bottom of Subtraction/Division) — OperationTabs' `close` path skips the active tab; its coloured U stays as it was. Checked Addition and Subtraction.
- 1 Dec 2026 (iteration 273) (Julian): the active tab's tint and inner shadow now sit in their own layer (absolute span) masked with a linear gradient that fades them out towards the tab's open side (top for the 1st/3rd/5th tab, bottom for the 2nd/4th: #000 35% → transparent), so that side melts into the page's background, no edge. The name stays in the tab's colour on top.
- 1 Dec 2026 (iteration 274) (Julian: the tour must SHOW how, like a person beside the child; and a Pause in it): HowToUse stops now have an `act` — the hand really uses the page through the Problem API (MathExplorer passes problemRef, stepDelay/setStepDelay): tabs — slides Addition → Fractions → Addition, opens Subtraction, back to Addition; drums — N1 up twice (green, upper half of the wheel's right part) then down once (red); digit — the top number's last digit +1 twice (cycleDigit); WHOLE|DECIMAL — DECIMAL, N1 decimals + (the light and the balloon move to the rows: explainRetarget), back to WHOLE; NATURAL|+/− — +/−, N1's sign button (toggleSign), back to NATURAL; step delay, Explain, Pause/Prev/Next, the balloon's 🔊 ▾, Learning|Testing: pointed / tapped only. useProblem got snapshot()/restore(): taken when the tour starts; every stop starts from it (a stop left half-way leaves nothing) and it is put back at the end (Skip, Esc, Done) with the step delay. explainClear(force) — the page's own clears leave the tour's (free) balloon alone; the tour's end forces it. The free balloon isn't locked (follows explainRetarget). Tour bar: Back, Pause/Resume (amber/green), n / 10, Next/Done, Skip — Pause holds the stop's waits, the hand's tap animation and the voice where they are (voiceCtl in explain.ts, set by ExplainBalloon: audio pause/play or speechSynthesis pause/resume; the next sentence waits; hush clears it), Resume goes on from there. Checked desktop (tabs switch, digits 1→2→3→2, digit 7→8→9, DECIMAL with N1 +1 → 5.1, pause holds 3 s then resumes) and an upright phone view (WHOLE stop: rows, hand on +, balloon under them, bar fits).
- 1 Dec 2026 (iteration 275) (Julian): the tour's Explain to Me stop really starts an explanation (MathExplorer passes explain={{ start: startAnimation, stop: () => x.resetResult() }}): the hand taps it and hides, the light covers the board area (.steps-scroll), the first steps play with their own balloons and voice; once nav.step reaches 3 the next step is held (explainHold) until the third's words are over (+700 ms; no voice: 2.5 s), then it is stopped (resetResult) and the tour goes on (`said`: no reading time after it). The tour's Pause also pauses that explanation (pauseAll / resumeAll); leaving the stop stops it. Checked: steps 1–3 shown ('Adding means…', 'We add column by column…', 'Let's take the first column: 3 + 7.'), stopped, tour on to 8 / 10.
- 1 Dec 2026 (iteration 276) (Julian): tour bar order Pause/Resume (first, min width so it doesn't jump), Back, Next side by side, n / 10, Skip; smaller padding on a phone, w-max ≤ 100vw − 1rem (checked: fits an upright phone view). Stops can have an `intro` (the hand's show before the words): the drums stop — the hand goes over N1's drum, N2's, back to N1, then the balloon comes and the act (green up ×2, red down ×1) follows. Each stop's words now begin with what comes now ('First, the tabs on top.', 'Next, the wheels.', 'Next, the digits.', 'Next, this switch:', 'And this one:', 'Next, the step delay.', 'Now the big button.', 'Next, Pause, Prev and Next.', 'Next, my voice.', 'Last, Learning and Testing.').
- 1 Dec 2026 (iteration 277) (Julian: getting back from Testing wasn't obvious): (1) TestWindow `onBack`: a '← Back to Learning' pill top-left of the test frame (operation colour, bigger arrow that moves left on hover, glow) → changeMode('learning') (LeaveTestDialog when a test or Show me how would stop, else straight back). (2) In Testing the operation tabs stay visible, dimmed (opacity-45, full on hover/focus; OperationTabs `dim`); on desktop the test frame now starts 0.5rem under them (TestWindow measures the nav). A tab in Testing → fromTest(op): its own operation = Back to Learning; another one = Learning there — asked first if a test / Show me how is running (`leaveTo`): LeaveTestDialog got toLabel / fromLabel → 'Leave the Addition test and go to Subtraction?' / 'Stop Show me how and go to Subtraction?' with the answered count; nothing running: no question. Checked desktop (Show me how → Subtraction tab → question → Yes → Learning Subtraction; Back to Learning) and an upright phone view (tabs, Back button).
- 2 Dec 2026 (iteration 278) (Julian: the whole app higher, more room; title, control band and tabs in line near the top; a bigger test window): tablet/desktop — main py 0.625rem (was 1.5vh), the panel h calc(100dvh − 1.25rem) (was 97vh), its padding-top 0.625rem (desk:pt-[0.625rem]!, was 2rem at lg); the header row items-start on desk (title, Explain band and tabs' tops in line, ~0.7rem under the panel's top). The test window gains the height (checked at 1456×828: frame 83 → 809). Measured at Julian's 2056×1169: panel top 18 → 14 px, title/band/tabs 61/63/75 → 22/29/29. Phones unchanged.
- 2 Dec 2026 (iteration 279) (Julian): the test window (tablet/desktop) 1.25rem (20px) wider, its left edge further left (TestWindow WIDER, subtracted after the title rule). Checked at 1456: frame left 364 → 336 px, the controls column ends at 208.
- 2 Dec 2026 (iteration 280) (Julian): another operation tab chosen in Learning (from any tab) → its board comes in animated. MathExplorer `opEnter` (useLayoutEffect on activeOp; skipped at the start, in Testing and on the way back from Testing): the panel gets `data-op-enter` for OP_ENTER_MS 1600 (taken off + offsetWidth + put back, so quick switches replay). CSS in PageStyles: `[data-op-board]` (AddSubBoard root, FitBoard child in BoardView — FitBoard keyed by activeOp, FramedBoard) opBoardIn (fade + down 1.5rem, 0.8s); `[data-op-digit]` (editable Digit root, "1"/"2") opDigitIn bounce at 0.2s / 0.38s; `[data-op-icon]` (OpIcon svg, division's ÷ svg) opSignIn spin+pop at 0.55s; division's = `[data-op-eq]` at 0.7s; `[data-drum-real]` (DrumLayer) fade; division's CLASSIC / EQUAL DECIMALS / REMAINDER+DECIMALS `[data-op-drop]` with --d 0/1/2 slide down at 0.3s + d·0.18s. Uses translate/scale/rotate properties and `backwards` fill only (no clash with the boards' transform or hover translate). Checked by sampling computed styles for all 5 tabs.
- 2 Dec 2026 (iteration 281) (Julian): How to use + the + / − switch.
  - Drums stop: words add "On a phone or a tablet, you can also slide your finger up or down on a wheel. With a mouse, you can scroll on it."; after the arrows the hand swipes up (count +1) and down (−1) with the finger held (`press`) and a caption "Slide up / Slide down".
  - Digits stop: done as a child does it — the hand goes to the three dots (`[data-digit-dots]`, really clicked: the digit's wheel opens, on a phone grown), taps the green half twice, swipes up once, then the wheel is closed with the `mx-digit-close` event (Digit listens on its root). Words: "Tap the three little dots on a digit: a wheel opens, and it turns just like the wheels before."
  - Voice stop: the words first (voice on: until spoken; off: half the reading time of the first sentence), then the speaker really off and on again (window event `mx-voice` {on}, not saved, the voice not re-read; captions "Voice off / Voice on", order from the current state), then the list: opened downwards ("Pick a voice") and closed, then "On a phone" and opened upwards (`mx-voice-menu` {open, up}; ExplainBalloon `menuUp`); on a phone only upwards. Caption `side` (left of the hand) so it doesn't cover the upward list.
  - Act got press / caption / onLeave (undo run when a stop is left half-way or ends: voice back, menu closed, digit wheel closed).
  - Tour bar: Pause/Resume as the page's Pause (amber/green metallic, ⏸ / ▶ icons, 3D, push); Back | Next as one pair in the Prev/Next blue, 1px gap of shade, outer ends cut to arrow points (clip-path, TIP 0.8rem, shadow via drop-shadow on the pair), « / » icons; every bar button gets a short push animation on click (WAAPI translate/scale) plus :active. Phone 536 emulated: bar 514 wide, fits.
  - NATURAL | + / −: `PlusMinus` in ControlsColumn — + and − drawn as SVG, same bar length (1.25→10.75 of 12) and stroke 2, size 1.25 × the label's computed font size (px, read in a layout effect: Chrome's minimum font size enlarges the words but not `em`; Julian's Chrome: 22.5px icons beside the 18px NATURAL).
- 2 Dec 2026 (iteration 282) (Julian): the tab-change sign animation is no longer the same spin for all: OpIcon `data-op-icon={enter ?? op}` (FractionBoard passes enter="fractions", division's ÷ svg "division"); PageStyles opSignTurn (+: quarter turn −90°, from 0.7), opSignLeft (−: from the left, 1.75rem), opSignTop (×: from above), opSignBottom (÷: from below), opSignGrow (fractions' +: from 0.25 scale); all 1s cubic-bezier(0.4,0,0.2,1) at 0.5s, opacity rising all the way, no overshoot. Division / fractions variants were my proposal. Checked by sampling (opacity 0.01 → 0.38 → 0.85 → 1 along the way, for all 5).
- 2 Dec 2026 (iteration 283) (Julian): How to use always starts with the voice ON and in Heart. ExplainBalloon `prepareTourVoice(maxMs 15000)`: Heart chosen (kokoroSupported), pickVoice, `mx-voice` {on:true} (not saved), then waits for loadKokoro (or the time limit); HowToUseTour `voiceReady` gates the stops (the bar shows a pulsing "🔊 …" instead of "1 / 10" meanwhile). On unmount (Skip, Done, Esc) the voice goes back to what 🔊 saved (`savedVoiceOn`). Checked in an iframe (audio stubbed: HTMLMediaElement.play and speechSynthesis.speak): saved off → speaker on at the start, Heart ready after ~1.6s (cached), "1 / 10" then; after Skip the saved state is still off.
  - Test hygiene addition: the tour now forces Heart, so in test iframes also stub `W.HTMLMediaElement.prototype.play` (Kokoro plays through an Audio element), not only speechSynthesis.
- 2 Dec 2026 (iteration 284) (Julian): the How to use bar keeps its size and the push is smooth.
  - `Both` (module-level in HowToUse): two labels in one grid cell, the other `invisible` → Pause/Resume, Next/Done and the counter ("🔊 …" / "n / 10", plus a hidden "10 / 10") are always as wide as their widest; measured: desk bar 603.3 wide at 426.4 through Pause → Resume → Pause → last stop (Done); phone 514 unchanged.
  - Push: no CSS :active transform any more and no click animation; `push` handlers — pointerdown: WAAPI down (translate 0 2px, scale 0.95, 110ms, fill); pointerup/leave/cancel: back (220ms, slight spring), started only after the down has finished (a 30ms tap still shows it whole), then the animations are cancelled. Sampled: tap 0.69→1.7→0.35→0px; hold 2px, release back to none.
  - Phone (below sm): label 10px / tracking 0.8px, buttons h-7, px-2, icons smaller, --tip 0.6rem (clip-path uses var(--tip)), bar gap-1 px-1.5 py-1.5.
  - Re-check of it. 279–283 in iframes (desk 1456×828, tablet 1056×1408, phone 536×1160): test frame left 336 (desk) / 334 (tablet), 28px clear of the Learning|Testing switch, phone full width as before; tab entrance running (× from above at 0.7s: opacity 0.09, −35px; division buttons one after another); +/− 23px icons beside the 18px words on all three.
- 2 Dec 2026 (iteration 285) (Julian): division's = no longer shown with the problem (unique among the operations): opacity 0 (aria-hidden) until the quotient's first digit is written (`quot.length`), then it fades in (700ms). It stays in the DOM: ControlsColumn aligns on it (`data-opline="center"`). Its tab-change animation (data-op-eq) removed; only the dots (÷, from below) animate. Checked: on the tab 0 at 0.6s and settled; during Explain to Me 1 when the first quotient digit appears (step 4).
- 2 Dec 2026 (iteration 286) (Julian): How to use — a stop's balloon no longer slides to the next stop's place (it stayed ~3.4s with the old words while the hand went over the drums, then slid 1.6s).
  - HowToUse step effect: explainClear(true) right at the stop's start (as the hand leaves). ExplainBalloon: when a free (tour) say goes to null, its element (kept in `lastEl`, already taken out by React) is put back in the panel without animate-say-in, aria-hidden, pointer-events none, and faded out where it is (550ms: opacity 0, 0.4rem up, blur 2px), then removed. The next stop's balloon mounts anew (round++) right under its target with the usual sayIn growth.
  - Bug found on the way (old, hidden by the sliding): the stop's restore() remakes the board after find() ran, so its anchors were disconnected elements → the new balloon had no place (left 0, hidden). Fixed: targets found again just before explainTour; and HowToUse measure() re-finds the current stop's targets (curStop) when all of them are disconnected, with explainRetarget.
  - Checked (iframe 1456): old balloon fades in place 1 → 0.30 in 0.5s at 892,89; nothing for ~3.1s while the hand shows both drums; new balloon at 390 under the drums, growing in (0.46 → 1).
- 2 Dec 2026 (iteration 287) (Julian): How to use, the Explain to Me stop — the balloon went down under the tour bar: `light(.steps-scroll)` retargeted the free balloon under the whole board area (it reaches below the screen), and with the voice on the explanation's first balloon waits for its voice, so that showed. Now `light(targets, centre)`: `centreBalloon(area)` puts an invisible 1px mark (panel child, removed by the stop's undo) at the middle of the area's visible part (above the bar), the balloon's height taken into account, and retargets to it. Order: hand on the button → button + area lit, balloon slides to the middle (wait 1300) → tap → explanation starts (area lit, centre again) → its balloons go on from there. Checked: area visible 154–738 (mid 446, x 727) → balloon mid 451, x 728; then "Adding means…" from there.
- 2 Dec 2026 (iteration 288) (Julian, unhappy about slips he had to find): the overlap rule (§1 checklist, §3.6) and the audit
  tool `mxOverlaps` / `mxAuditFor` in claude-tools/chrome-helpers.js (it measures the VISIBLE part of things: items scrolled
  out of a menu don't count). Run on the whole tour (desktop 1456×828, ~170 s per run) it found my own slips, now fixed:
  - Tour balloon (free say) placement in ExplainBalloon: places tried — under what it speaks of (and under the line/sign
    right under it: `under`), centred then shifted right/left in 40px steps, also 14/28px lower; to its right (shifted
    down/up); above it (`Pos.up`: pointer at the bottom, rotated 180°, fill #14232c). Cost = overlap area with controls ×1,
    with what it speaks of ×30, with the tour bar ×60; first zero wins, else the least; kept within the screen and above
    the tour bar. Before: it covered the very buttons it spoke of (Pause/Prev/Next, the decimal ± the hand presses), sat
    under the tour bar (switches, step delay) and over the next controls.
  - Voice menu: opens upwards on any screen when there is no room under it (its full height ×1.12 for the pop, measured
    from its buttons — it pops in scaled); transform-origin at the side next to its buttons (it grew over them). The tour's
    "On a phone" demo is skipped when the list already opened upwards.
  - Captions beside the hand: placed by `placeCaption` among ~11 places around the hand, avoiding the balloon, menus, the
    bar and controls, judged at FULL size ×1.12 + 4px (they pop in small — measuring then fooled it), kept while still
    free, re-checked every 150ms; set 450ms after a menu opens.
  - Result, desktop: clean except a 2×3px touch of a caption and a digit while the hand moves.
  - Test trap: the real mouse pointer over the balloon in a test iframe holds it (hover hold) — move the pointer to a
    corner (computer hover 1450,820) before auditing.
  - Phone (495×1100 emulated): much better, but the screen is too full for a 15rem balloon to touch nothing: it still
    covers dimmed controls, and at the decimals stop the lit ± buttons on the smallest phones. Asked Julian how he wants
    the phone tour balloon (open question).
- 2 Dec 2026, 02:17 — STOPPED by Julian, very angry (rightly). What happened after iteration 288 was published:
  - He chose, for the tour on a phone, "the balloon fixed right above the tour bar, full width, no pointer".
  - I wrote it (ExplainBalloon: Pos.dock, max-w calc(100vw-2rem) when docked, no transition when docked, left = xMin,
    lit test ignoring the balloon's own 🔊/▾; HowToUse: caption places above/under the balloon, wait 750ms after the menu
    opens) but it is NOT verified and NOT published: the audit showed the docked balloon OFF-SCREEN at every stop on the
    495×1100 phone frame, cause not found yet.
  - THE FILES ON DISK (components/explorer/ExplainBalloon.tsx, HowToUse.tsx) STILL CONTAIN THAT UNFINISHED PHONE CODE.
    The published iteration 288 versions are in the cloud pipeline's prev/ (lost with the session). Restoring them was
    refused by the permission check without Julian's explicit OK — ask him first (or let him restore with git).
  - **Lesson (Julian): I spent about an hour without telling him how long it would take or asking whether to go on.**
    From now on: before any long verification (a full tour audit is ~3 min per run per size) say how long it will take
    and ask; check only the steps that changed, not the whole tour again and again; give him a short status every few
    minutes; when a fix grows beyond the request, stop and ask instead of going on alone.
- 2 Dec 2026 (iteration 289) (Julian: "fix the phone variant") — the tour balloon on a phone, finished:
  - Docked (Pos.dock): from the left edge (xMin), max-w calc(100vw-2rem) from the first render (`phone && say.free`,
    not after the first measure — the first measure then saw the narrow width, a taller box, and chose the top, then
    jumped), no pointer, no gliding (transition none), sayIn from its middle (transformOrigin 50% 50%; with px −100 it
    grew in off the left edge).
  - Top or bottom: at the top only when what it speaks of (not counting its own 🔊/▾) ends in the lower half of the
    space above the tour bar; else right above the bar. Decided by where that thing is, not by the balloon's height.
  - Voice stop on a phone: no caption for the list (the open list takes nearly the whole width; the balloon says it).
  - Checked (495×1100, only the stops concerned, ~1.5 min): stops 2, 4, 9 — no off-screen, nothing under the bar, nothing
    over the lit area, no caption over the list; screenshot of stop 4 looked at. Desktop untouched by these changes.
  - (The 02:17 entry above is resolved by this: the files now hold the finished phone code.)
- 2 Dec 2026 (iteration 290) (Julian): the balloon's words underlined in metallic green as they are said — cumulative
  (karaoke): said words keep a thin line, the word being said a thicker, brighter one. Only while the voice speaks.
  - ExplainBalloon: module store `prog` {key, s, w} + `progSubs`; speak(text, key) resets it (progKey, progS = -1);
    playNext: each sentence item ++progS; browser voice → `onboundary` (word charIndex in the spoken text, mapped to the
    written words in proportion); Kokoro → rAF while the audio plays: currentTime / duration against the words weighed
    by length + 2 (estimated, per sentence, so no drift beyond a sentence); end of a sentence → w = Infinity; hush → null.
  - Render: every word of every sentence a `.say-w` span (spaces left as text, widths unchanged — fitWidth unaffected);
    class `said` / `saying` from pg (sentence index n in the step's order = the spoken order).
  - CSS (PageStyles): background-image gradient line at the bottom, size 0 → 100% × 0.12em (drawn left to right,
    0.28s); saying: 0.2em, lighter gradient. No filter (it would glow the letters too).
  - Checked: desktop with a simulated browser voice (boundary events) and a simulated Heart (fake currentTime): words
    underlined in order, kept; screenshot looked at. Phone 495×1100: a whole Explain to Me (6 steps) — every step's
    words all underlined (14/14, 9/9, 8/8, 5/5, 5/5, 6/6), balloon on screen. Test needs a REAL click in the iframe
    first (userActivation), else nothing is spoken.
- 2 Dec 2026 (iteration 291) (Julian): no underline — the said words change their TEXT colour to one plain metallic green
  (#4ade80, no gradient), cumulative, 0.2s colour transition (PageStyles `.say-w.said, .say-w.saying`). Phones whose voice
  sends no word boundaries: the words follow a time estimate (11.5 letters/s) from onstart until real boundary events
  come; Kokoro without a known duration: the same estimate. Julian checked on his phone: it works (a little slow, fine).
- 2 Dec 2026 (iteration 292) (Julian): How to use cut the wheels' words ("…you can also slide your finger") and went on:
  explainSpoken() gave up after SPOKEN_MAX_MS 15 s and that text takes ~25 s read slowly. explainSpoken(maxMs) now takes
  a limit; HowToUse uses TOUR_SPOKEN_MS 60000 everywhere. Checked (simulated Heart, 3.5 s per sentence): stop 2 left at
  27.4 s, after all 44 words had turned green. Same code on phone / desktop (no size-dependent path).
- 2 Dec 2026 (iteration 293) (Julian): How to use for subtraction, multiplication, division and fractions (the button on every
  operation). HowToUse `TOURS[op]` (addition = STOPS unchanged): shared stops reuse addition's acts with shorter words;
  `tabsStop` (visits another tab and comes back), `explainStop(kid, example, done)` (puts a chosen example with
  `problem.setExample` — 52 − 17, 23 × 14, 47 ÷ 3, 1/2 + 1/3 — then runs Explain to Me until the balloon text matches
  `done`: /^Now \d+ − \d+ = /, the first product, /Put it under/, /is in both lists|…common bottom…/), division's CLASSIC /
  EQUAL DECIMALS and REMAINDER / DECIMALS stops (really pressed, then put back), fractions' own wheels (numerator /
  denominator, "never 0") and digits (cycleFractionDigit) stops, no WHOLE|DECIMAL stop in fractions, and a last
  New Numbers stop instead of Learning/Testing (tests are addition's only). useProblem: snapshot/restore also keep
  fracCounts, fracParts, divisionMethod, divisionResult; `setExample(op, a, b, frac?)`.
  - Bug fixed on the way: the tour started the explanation with the Explain-to-Me function of the stop's first render
    (old numbers) → `explainRef` (always the latest).
  - Checked: desktop 1456×828, the explain stops of all 4 (the example on the board, the explanation reaches its special
    moment, the tour goes on). With the voice OFF one more step may start before the stop (the hold only bites at the
    voice gate); with the voice on (the tour always turns it on) it is held. Phone 495×1100: division's method stop,
    + see the line below for the other new stops.
  - Julian (08:36): "don't spend infinite time — but finish the job": check stop by stop, only what is new.
  - Phone 495×1100, the new stops one by one: division REMAINDER/DECIMALS clean; fractions digits clean; New Numbers
    clean. Fractions wheels: the balloon never showed — fractions have no [data-drumbox] and the drums themselves are
    left out as anchors → anchored to the first fraction's two digits; then clean on phone and desktop.
  - Not run: the full tours start to end per operation (each stop of them was checked once, desktop or phone).
- 2 Dec 2026 (iteration 294) (Julian): How to use — a complete simple example and the Stop button, in every operation.
  - `fullExplainStop(kid, example)`: a two-digit example with no carry / borrow / remainder, explained from start to end
    (waits for "Processing…" to appear and go, then the last words): addition 23 + 14, subtraction 48 − 23,
    multiplication 12 × 3, division 48 ÷ 2 (addition's tour too: its old partial stop replaced). Fractions keep 1/2 + 1/3.
  - `stopStop` (after the explanation, every operation): words first, then the hand presses Explain to Me, after ~4.5 s
    presses Stop (caption "Stop!") and the explanation ends.
  - ExplainBalloon: the explanation's own balloons never under the tour bar (floor and a final clamp), and leaving the
    docked place on a phone they jump instead of gliding (`wasDock`): they slid under the bar while growing.
  - Checked: desktop, all 4 operations — the example to its result (37, 25, 36, 24) and the Stop demo, no overlap.
    Phone 495×1100: subtraction's explain + Stop stops and fractions' Stop stop — clean after the two fixes above.
- 2 Dec 2026 (iteration 295) (Julian, my proposal): How to use — the Stop stop moved right after Pause / Prev / Next in every
  tour (the four controls of an explanation under way); the closing stop (New Numbers / Learning-Testing) stays last.
  Pause's words: "Pause holds everything for a moment" (it said "stops everything", clashing with Stop). Published
  without a browser run (Julian: go) — only the order of stops changed; tsc + eslint clean.
- 2 Dec 2026 (iteration 296) (Julian): How to use, the step delay stop (every operation): the hand really turns it — up twice
  (0 → 0.5 → 1 s) with a caption "0.5 seconds" / "1 second", then down back to where it was (so the explanation later in
  the tour keeps its pace; also put back on leaving the stop). Words: "…The time is in seconds." Act got `delay`
  {get, set} (refs to the page's stepDelay). Checked on desktop: 0 → 0.5 → 1 → 0.5 → 0, captions, no overlap.
- 2 Dec 2026 (iteration 297) (Julian):
  - How to use lit the WRONG control on a phone ("Now the big button" circled the tabs): Explain to Me exists twice (the
    header band, visibility hidden on a phone but with a size, and the controls column); `visible()` took the first with
    a size. Now `seen()`: a size AND not visibility:hidden / display:none / opacity 0 / inside aria-hidden. The
    Pause/Prev/Next stop lights the three buttons themselves (Prev/Next's box is display:contents on a phone now).
    Checked, multiplication tour, every stop's lit controls: phone 495×1100, tablet 1056×1408, desktop 1456×828, phone
    sideways 1160×536 — each stop lights exactly what it speaks of.
  - Phone (upright and sideways, `phone:` = not desk): Pause · Prev · Next on ONE row, exactly as wide as the Explain to
    Me · New Numbers · Stop band under them, each button as wide as the one under it (calc((var(--col-w) − 2.625rem)/3),
    gaps 1.3125rem; --col-w = the controls column's width, measured with a ResizeObserver, in rem); the row itself is
    w-0 (it must not widen the switches' grid — it did, and sideways the step delay, placed after that grid, jumped onto
    the board); Prev/Next shrink-0 (they shrank). Both rows h-[1.9rem]. Band text 14.3px → 10px (−30%). Pause no longer
    beside NATURAL sideways. Measured on 4 phone sizes: left/width identical per column, no text overflow, step delay
    in place. Desktop/tablet untouched (desktop's New Numbers already overflowed 8px before — not this change).
  - Not done: Julian's "60% of the screen" sideways — there the board stands beside the column; the rows take the
    column's width instead (said so).
- 2 Dec 2026 (iteration 298) (Julian), phone only (upright and sideways):
  - Explain to Me / New Numbers / Stop: the text exactly as Pause / Prev / Next's (12px, font-black, upper case,
    tracking 1.5px) and the same corners (rounded-lg); same size of button as before; px-1; colours and press as before.
    The labels sit in a FitScale (pad 8): upper case "EXPLAIN TO ME" / "NEW NUMBERS" are drawn smaller only when they
    don't fit (Julian's 18px minimum font: 0.77–0.96; a real 390px phone ≈ 1). In the desktop column FitScale also
    stops New Numbers overflowing its button (it ran 8px over before).
  - Sideways: both rows at most 60% of the screen wide — the buttons narrower, the text the same:
    `phone:landscape:w-[calc((min(var(--col-w),60vw)-2.625rem)/3)]` on Pause/Prev/Next, and the band's box
    `phone:landscape:w-[min(var(--col-w),60vw)]`; --col-w now set on the column root (both rows use it).
  - Measured (4 phone sizes + desktop): both rows identical per column (e.g. 917×516: 164 each, 60% of the screen),
    identical computed font / weight / case / spacing / radius, no label outside its button; screenshot looked at.
- 2 Dec 2026 (iteration 299) (Julian), phone held sideways only: the 6 buttons each 5px (0.3125rem) wider to the right,
  their left edges where they were (gap 1rem; the band's box min(col,60vw)+0.3125rem with justify-between gives the same
  lefts), 2px (0.125rem) more padding each side (px-[0.375rem]), and the labels' FitScale pad 12 (was 8) when sideways.
  Measured 917×516 and 1160×536: lefts unchanged, widths +5px, both rows aligned, ~7px of air each side of the text.
  Seen, not touched (old): sideways the steps bar at the bottom covers the lower half of Explain/New/Stop until the page
  is scrolled — told Julian.
- 2 Dec 2026 (iteration 300) (Julian: fix it): phone held sideways (`land`: ≥48rem wide, <37.5rem tall), the steps bar
  (sticky, bottom) covered Explain/New/Stop until the page was scrolled: the decimal places' kept room sat between Pause
  and them. The decimals block gets `land:order-last` → the three right under Pause/Prev/Next (1160×536: 386–427, the
  bar at 506). With DECIMAL on, the N2 DECIMALS row is half under the bar until scrolled (it is where the three were) —
  asked Julian. 917×516 (not `land`) unchanged and clear.
- 2 Dec 2026 (iteration 301) (Julian, option 1): phone held sideways (`land`), N1 and N2 DECIMALS side by side on ONE row
  (grid of 8 columns), compact there: the label on two short lines ("N1" over "DECIMALS"), − / + w-6 h-6, value w-5,
  gaps 1.5, N2 group ml-3. Measured 1160×536 / 1300×560 with DECIMAL on: the row 445–487, ending under Stop's right edge
  (506), above the steps bar (506 / 530); screenshot looked at.

### Iterația 302 — telefon portrait: butoanele mai late cu 3px pe fiecare parte
- Explain/New/Stop și Pause/Prev/Next: +0.375rem lățime fiecare, centrele păstrate (rândul mutat -0.1875rem, gap-ul micșorat la 0.9375rem; banda `phone:portrait:min-w-[calc(100%+0.375rem)]` + `-translate-x-[0.1875rem]`).
- FitScale pad 12 pe etichetele din ActionButtons (6px de aer de fiecare parte a textului).
- Măsurat: 536 → 10.6/156, 187.2/156, 363.8/156 pe ambele rânduri; 495 → 10.6/142.3 …; textul are 7px față de margine; landscape neschimbat.

### Iterația 303 — testul de scădere (pasul 1 din 2; Julian: scădere, apoi înmulțire, împărțire, fracții, una câte una)
- Julian a ales: una câte una; nivelele propuse (aceleași grupe ca la adunare, „no borrow / with borrow”); Integer ȘI Float
  acum; la fracții: același numitor întâi (adunare/scădere), numitori diferiți la nivelele mari, răspuns num/numitor.
- Același cod ca adunarea, parametrizat: `Question.op?: 'sub'` (Op = 'add' | 'sub' în additionModel.ts);
  `resultOf(q)`; `carriesOf` dă împrumuturile la scădere (box k deasupra coloanei k+1, cea din care se împrumută);
  `carryBoxes` = coloane − 1 la scădere (fără cutie dincolo de numere), `dropsCarry` false, fără căsuța blocată.
- Întrebări: a > b, rezultatul ≥ 0; 1 cifră cu împrumut = 11–18 minus o cifră (13 − 7); fără împrumut construit direct
  (cifra de sus ≥ cea de jos); float fără împrumut: aceleași zecimale. Variante greșite: `smallFromBig` (mic din mare),
  `borrowKept` (împrumutat, dar coloana nu scade cu 1), ±1/±10/…
- UI: semnul − (signOf), „Borrow” și cifrele împrumutului în roșu BORROW #ff6b6b (markColor), „Your borrow”, „N subtractions”.
  Show me how ascuns la scădere până la pasul 2.
- MathExplorer: două hook-uri (addTest, subTest = useAdditionTest(float, 'sub')); `test` = cel al tabului; testul
  neterminat se oferă din hook-ul operației lui (Continue merge pe tabul ei).
- Istoric: o listă comună, fiecare rezultat cu `op` (lipsă = adunare); testStore păstrează 40, câte 10 pe operație.
- Verificat: generatorul pe toate nivelele/int/float/choice (a > b, împrumut corect, 4 variante distincte ≥ 0); în Chrome
  desktop: 65 − 17 cu împrumut 1 → 48, Check, Finish, review (Borrow ✓, 48 ✓), setup cu lista și Last results.
- Pasul 2 (urmează): Show me how pentru scădere (demoSteps cu împrumut).

### Iterația 304 — alt tab în timpul unei explicații: întrebat întâi (Julian)
- În Learning, cu o explicație în curs (sau pe pauză), celelalte taburi rămân active (OperationTabs `askWhileBusy`; tabul
  curent rămâne dezactivat; în tur nu). Click → TestDialog (exportat din AdditionTest.tsx) „Leave the {Op} learning
  session?”, text contextual (explicația {Op} se oprește, mergi la {Alt op}); Yes (verde) / No (roșu) / X / Esc.
- Yes: `x.stopComputation()` apoi `goAfterStop` — selectOp abia după ce isAnimating a devenit false (selectOp refuză în timpul animației).
- Verificat desktop: Explain to Me pe Addition → click Subtraction → dialogul → Yes → Subtraction, explicația oprită.
- (it. 304, după întrebarea lui Julian) Verificat și pe tabletă 1056×1408, telefon 495×1100 și landscape 1160×536: tabul e activ, dialogul e în ecran, Yes → Subtraction cu explicația oprită; No (landscape) → rămâne pe Addition, explicația continuă.

### Iterația 305 — telefon (portrait + landscape): Explain/New/Stop deasupra, Pause/Prev/Next dedesubt (Julian)
- Rândurile și-au schimbat locul, aceleași mărimi. Tableta și desktopul (desk) neschimbate — părerea mea, aprobată implicit.
- Cum: ControlsColumn randează `band` de două ori, doar CSS: în grila switch-urilor, chiar înainte de rândul Pause, într-o
  celulă `hidden phone:block col-span-2 w-0 -mt-[0.5px]` cu un div `w-[var(--col-w)]` (100%-urile benzii = lățimea
  coloanei, ca înainte); la final `contents phone:hidden`. Rândul Pause are din nou mt-1. (phone:order nu mergea: rândul
  Pause e în grila interioară, banda în coloana exterioară.) ActionButtons n-are ref-uri/stare: dublura e sigură; turul
  găsește copia vizibilă prin seen().
- Măsurat: rândurile exact inversate (495: Explain y 323, Pause y 381.3 — exact pozițiile vechi inversate; x/lățimi
  identice; la fel 536×1160, 1160×536, 917×516); 0 suprapuneri; tableta 1056×1408 neschimbată.
- Observat (NU schimbat, era și înainte): împărțire în landscape 1160×536 — rândul REMAINDER / DECIMALS cade sub bara de pași.

### Iterația 306 — împărțire în landscape: metodele pe un singur rând; turul verificat pe telefon (Julian)
- Land (1160×536): CLASSIC · EQUAL DECIMALS · REMAINDER · DECIMALS pe UN rând (`land:grid-cols-[repeat(4,max-content)]
  land:gap-1.5`, REMAINDER/DECIMALS `land:mt-0`). Măsurat: rândul 438–475, bara de pași începe la 506; dreapta 576,
  cifrele tablei încep la 674. 917×516 nu e `land` (48rem = 1056px la 22px root): acolo pagina se derulează, neschimbat.
- How to use după inversarea rândurilor (it. 305), măsurat ce e în fereastra luminată la fiecare oprire (tourLit: butoanele
  cu centrul în `[data-panel] > div.pointer-events-none.rounded-xl.border-2`), telefon 495×1100 și 1160×536:
  Explain stop → [Explain to Me]; Pause/Prev/Next → [Pause, Prev, Next]; Stop → [Explain to Me, New Numbers, Stop]
  (stopStop luminează intenționat Explain + Stop); taburi, switch-uri, voce, Learning/Testing corecte. Turul găsește
  butoanele prin seen(), deci copia vizibilă a benzii.
- Capcane: aria-hidden e pe „gaura” luminată — nu o filtra cu closest('[aria-hidden=true]'); un apel JS > 45 s îngheață
  CDP: pornește runner-ul cu .then(r => window.TL = r) și citește apoi.

### Iterația 307 — Show me how pentru scădere (pasul 2; Julian: pașii 2, 3, 4 cu oprire după fiecare — 3 = înmulțire, 4 = împărțire)
- `demoStepsSub(q, ctx)` (AdditionTest.tsx), ales din `demoSteps` când q.op === 'sub'. `subCols(q)`: pe coloană t, u,
  `lent` (a dat 1 coloanei din dreapta), `need` (împrumută), d, `lead` (0 în față — nu se scrie; lungimea minimă dec+1).
  `subExpr`: „12 − 7”, „5 − 1 − 3” (− 1 = ce a împrumutat), „10 − 1 − 4”.
- Pași: intro (prima: no borrow; prima cu împrumut: regula — top mai mic → 1 în căsuța roșie de deasupra coloanei din
  stânga, cifra primește +10); 0-uri la zecimale; pe coloană: împrumut (2 pași: „X is smaller than Y. Borrow 1 from…”,
  bula roșie urcă în căsuță: „now 10 more: 12 − 7 = 5”), scrie cifra; coloana care a dat: „(the − 1: it lent 1 …)”;
  0 în față: un pas „… = 0. A 0 in front is not written.” Final: „A − B = R ✓ … every borrow was marked / no borrow”.
- Greșeala (primul exemplu cu împrumut, întreg și zecimal, unde smallFromBig ≠ rezultat): „mic din mare”, Check ✗, apoi
  coloană cu coloană: împrumutul pus, cifra reparată (verde), coloanele care au dat.
- Demo: bula care urcă are placă roșie la scădere, culoarea finală markColor; cifrele din căsuțe roșii; „Borrow” la
  CarryRow labelAtLine; recap în Step by step: „↳ This column lent 1 to the units: 12 − 7 = 5.”; carryUsed strălucește
  în currentColor (verde la adunare, roșu la scădere). Fără căsuța blocată / coborâre la scădere.
- makeDemo(level, op): la scădere cu împrumut — greșeala „mic din mare” dă alt rezultat; float — împrumut peste virgulă;
  fără împrumut — prima cifră de sus > cea de jos (fără 0 în față).
- Verificat: Step by step pe Beginner, desktop, citind balonul, căsuțele și răspunsul la fiecare pas (vezi răspunsul către Julian).
- Capcană: o salvare de fișier în timpul unei rulări reîncarcă iframe-ul (Fast Refresh) — nu edita cât rulează un test lung.

### Iterația 308 — testul de înmulțire, întregi (pasul 3a; urmează 3b zecimale, 3c Show me how)
- Julian a ales: Beginner 1/2/3 cifre × 1 cifră, Medium 4/5/6 × 1, Advanced 2 × 2, Pro 3 × 2; câte 3 fără / 3 cu
  transport (Advanced/Pro: 9 + 9, `Group.n`, `groupSize`); la 2 cifre: rândurile parțiale + suma, toate punctate.
- Model (additionModel.ts): Op 'mul'; `Group.bd` (cifrele înmulțitorului); MUL_GROUPS, `groupsOf(level, float, op)`;
  `resultOf` a·b; `carriesOf` la ×1 cifră = zecile fiecărui produs (pot fi 1–8); căsuța din afara numerelor coboară
  ca la adunare (dropsCarry); `hasMulCarry` (orice transport în rânduri, la 2 cifre și la adunarea rândurilor);
  `mulPair` construiește direct perechi fără transport; primul număr fără 0 la coadă; înmulțitor 2–9 / 11–99 fără 0.
  `isMul2`, `partialsOf` ([a·u, a·z·10]), `mul2Widths` (p1 la+1, p2 la+2, sumă la+2); rândurile se țin în `carries[i]`
  ([p1, p2] ca text), `carryBoxes` = 2, `markBoxes` = 0 (nu se desenează căsuțe), `carryRight` le compară.
  Variante greșite: `mulNoCarry`, a·(b±1), ±10…; la 2 cifre al doilea rând nemutat la stânga.
- UI: semnul ×, `opWord`; `Mul2Column` (numerele, linie, rândul 1, „+” rândul 2 cu 0-ul gata pus, linie, suma);
  `rowBox(r)(k)` — dreapta→stânga, la capătul rândului trece la următorul, apoi la sumă; ↓ sare la rândul următor.
  `work` = [rândul 1, rândul 2] înlocuiește `carry` la submit/changed. Done: rândurile și suma corecte (verde),
  „Your rows: 170 + 2380 ✓”. Setup: „18 multiplications”, „3 × 2 digits × 1 digit · with carry”; Show me how ascuns la
  înmulțire; FLOAT ignorat deocamdată (întregi).
- MathExplorer: al treilea hook (mulTest); testul neterminat oferit și pentru înmulțire.
- Verificat desktop: 86 × 4 cu transport 2 și 3 (coboară) → 344; Advanced 34 × 75: rândurile 170 și 2380, suma 2550,
  Check, Finish → 1/18, review corect; telefon 495×1100 Pro (104 × 22) încape.

### Iterația 309 — testul de împărțire (pasul 4a; urmează 4b Show me how cu explicații; 3b/3c înmulțire rămân de făcut)
- Julian: în „Write it” copilul scrie câtul și restul (pașii pe hârtie; Show me how arată tot calculul); un comutator
  **Remainder | Decimals** în setup (Decimals: rezultatul după virgulă, cel mult 3 zecimale, tăiat ca în Learning).
  Nivelele mele: Beginner tabla înapoi (cât 2–9), Medium 2 cifre : 1, Advanced 3 : 1, Pro 4 : 1; câte 9 exacte + 9 cu
  rest/zecimale (DIV_GROUPS, `table`).
- Model: Op 'div', `dm` pe întrebare; răspunsul e UN număr: rest → cât·1000 + rest; zecimale → miimi
  (`resultOf`, `DIV_SCALE`); `answerText(q, v)` („8 r 3”, „8.428”, „3.5”, celelalte operații = showNum) — folosit
  pentru pastile, Saved, Your answer, log; `carryBoxes` = 0 la împărțire. Variante greșite: ±1 dată, restul uitat,
  rest ≥ împărțitor, 0 sărit din cât; la zecimale ±1 întreg, virgula mutată, ±0.1 / ±0.001.
- UI: `DivLine` (59 : 7 = …) pe un rând; căsuțele câtului stânga→dreapta (exact câte cifre are câtul), „r” (portocaliu)
  + căsuța restului, sau punctul + 3 căsuțe de zecimale (cele de la coadă pot rămâne goale). `divBox`, `divValue`.
  Choice: DivLine cu „?”/valoarea aleasă + pastile. Done: DivLine cu răspunsul corect verde. Show me how ascuns la
  împărțire (vine la 4b); FLOAT ignorat (întregi). Hook: `divResult`/`setDivResult`; rezultatul în istoric cu `dm`.
- MathExplorer: al 4-lea hook (divTest); testOp = orice în afară de fracții; testul neterminat — găsit cu .find.
- Verificat desktop: Medium rest 58 : 7 = 8 r 2 → Saved corect; Decimals 27 : 2 = 13.5 → Score 1/18, review ✓;
  telefon 495×1100 Pro Decimals Multiple choice (7071 : 9: 785.666 + 3 greșite) încape.
- Capcană test: scoaterea unui iframe cu un test în curs declanșează pagehide → saveProgress → următorul iframe
  arată „Continue your unfinished test?”. Șterge cheia DUPĂ ce scoți iframe-ul.

### Iterația 310 — împărțirea verificată pe tabletă / telefon (Julian a întrebat)
- divCheck(w, h, level, dec, choice): tabletă 1056×1408, telefon 495×1100, 1160×536, 917×516 × (Remainder write, Decimals
  write, Decimals choice), Pro: nimic în afara ecranului, 0 suprapuneri, formularul în ecran.
- Reparat: în landscape (1160×536) la Multiple choices rândul „6617 : 8 = ?” stătea jos, lângă pastile → învelit în
  `basis-full` (întâi întrebarea, pastilele dedesubt); pastilele aveau virgule de mii (1,932.6) iar întrebarea nu →
  `answerText` nu mai pune virgule la împărțire.

### Iterația 311 — testul de fracții (Julian: „hai să terminăm cu fracțiile”, excelent pe telefon și tabletă)
- Nivele (fk): Beginner același numitor, Medium un numitor multiplu al celuilalt, Advanced numitori prime între ei,
  Pro un factor comun (numitorul comun < produs); 9 adunări + 9 scăderi (`carry` = scădere). Fracții proprii, fiecare
  în forma cea mai simplă, rezultatul niciodată negativ și niciodată întreg.
- Model: Op 'frac', `Question.fr` [n1, d1, n2, d2]; valoarea = numărător·1000 + numitor (`fracVal`, `fracOf`);
  `resultOf` = rezultatul simplificat; `answerRight` acceptă orice fracție egală (10/12 pentru 5/6) — folosit de
  isRight și de Done; `exprText(q)` pentru log / Saved; variante greșite: numărători + numărători și numitori +
  numitori (1/2 + 1/3 = 2/5), o fracție neamplificată, ±1 sus, toate simplificate, niciuna egală cu cea corectă.
- UI: `Frac` (sus, bară, jos) și `FracLine` (fracție, semn, fracție, =, răspuns); scris: două căsuțe (sus/jos, până
  la 3 cifre), ↓/↑ între ele, Backspace în cea de jos goală urcă; Choice: FracLine cu „?” / fracția aleasă + pastile;
  Done: răspunsul corect simplificat, verde; „Your answer: 2/16 ✓ = 1/8 simplified”. Setup: „18 fractions”.
  Show me how doar la adunare și scădere (restul vin după).
- MathExplorer: al 5-lea hook (fracTest); testOp = true (toate operațiile au test).
- Verificat: desktop Medium 1/4 − 1/8, scris 2/16 → Saved, Score 1/18, „✓ = 1/8 simplified”; opCheck Pro scris și
  choice pe 1056×1408, 495×1100, 1160×536, 917×516: nimic în afara ecranului, 0 suprapuneri, cursorul în căsuța de sus.
- `opCheck(op, w, h, level, choice, qi)` — runner general pentru teste (vezi conversație), de refolosit.

### Iterația 312 — Show me how pentru înmulțire, împărțire, fracții (Julian: detaliat, fără suprapuneri pe telefon/tabletă)
- makeDemo(level, op, dm) → `makeDemoMore`: câte un exemplu pe grupă (× 1 cifră cu transport: transport în ultima
  coloană și unul înainte; × 2 cifre cu transport: transport la adunarea rândurilor; împărțire: cât de ≥ 2 cifre de la
  Medium; fracții: adunarea cu rezultat care se simplifică). Împărțirea urmează comutatorul Remainder | Decimals.
- × 1 cifră (`demoStepsMul1`): pe coloană, ca adunarea — banda, „7 × 3 + 2 = 23”, transportul (orice cifră) urcă în
  căsuță cu bula (bula și coborârea arată acum valoarea transportului, nu „1”), ultimul coboară; greșeala „transportul
  uitat” (`mulNoCarry`) la primul exemplu unde schimbă rezultatul; recap Step by step: „↳ The 3 came from the units:
  6 × 4 = 24”. `mulCol(q, k)`.
- Panoul (`DemoStep.pane`, target 'pane', `focus` = selector; pointerul balonului sub el): `paneStep`, `DemoPane`, `demoBox`.
  - × 2 cifre (`demoStepsMul2`): rândul 1 cifră cu cifră („9 × 3 = 27: write 7, keep 2 in mind”), 0-ul rândului 2 („the
    row moves one place to the left”), rândul 2, adunarea rândurilor coloană cu coloană, Check, final.
  - Împărțire (`demoStepsDiv`): ca la școală, monospațiat sub deîmpărțit (rânduri `DivRow {t, col, line, minus}`,
    col(i) sare peste punct): „5 is smaller than 9 … take 59”, „How many times does 9 fit in 59? 9 × 6 = 54, 9 × 7 = 63
    is too much. So 6.”, produsul scris dedesubt cu −, linia, restul, „Bring down the next digit”, 0 în cât când nu
    încape; Remainder: restul în căsuța r; Decimals: punctul, „.0” la deîmpărțit, 0-uri coborâte, max 3 zecimale;
    final cu proba (cât × împărțitor + rest = deîmpărțit).
  - Fracții (`demoStepsFrac`): același numitor — doar numărătorii; altfel multiplii („10s: 10, 20, 30, 40 · 8s: …
    → 40”), fiecare fracție amplificată (7/10 = 7×4/10×4 = 28/40), operația, „Never add the bottom numbers … is not
    14/18!” la primul exemplu, scrierea sus/jos, simplificarea (÷ g) sau „can’t be made simpler”, Check, final.
- Verificat desktop pas cu pas (demoRun: textul balonului + tabla la fiecare pas, balon peste tablă / în afara ecranului):
  înmulțire Beginner (6 exemple, cu greșeala la 58 × 7) și Pro (101 × 22, 629 × 83), împărțire Advanced rest (594 : 9,
  878 : 3) și Medium Decimals (98 : 7, 77 : 2 = 38.5), fracții Pro (7/10 + 7/8, 3/8 − 3/10): 0 probleme. Telefon/tabletă:
  vezi răspunsul către Julian.
- Capcană: rezultatul unui javascript_tool care conține multe „=” / „/” poate fi blocat („Cookie/query string data”) —
  înlocuiește-le în textul întors.
- (it. 312) Telefon/tabletă (demoRun, primele 13 pași): × Pro, : Pro Decimals, fracții Pro pe 495×1100 și 1160×536,
  × Pro pe 1056×1408, : Pro Decimals pe 917×516, × Medium pe 495×1100 — 0 probleme. Reparat: căsuțele goale ale
  răspunsului la fracții erau linii (lipsea --sq: pus pe `data-demo-fracs`); în land calculul împărțirii mai mic și mai
  strâns (`[--dfs:1.9rem] land:[--dfs:1.3rem]`, `land:leading-[1.04]`) — 7726 : 2 cu 8 rânduri + balonul încap în 536px.
- Julian (21:10): vrea să VADĂ că lucrez — listă de pași (TaskCreate/TaskUpdate) + un mesaj scurt după fiecare pas, mai
  ales la rulări lungi de verificare. Spune dinainte cât durează.

### Iterația 313 — fracții: × și :, și semne + / − în test și Show me how (Julian)
- Grupe pe nivel: 5 adunări, 5 scăderi, 4 înmulțiri, 4 împărțiri (`Group.fop`, `fopOf`; carry rămâne = scădere).
  × / :: numitori 2…5 / 7 / 9 / 12 după nivel (DMAX pe fk). Rezultat niciodată întreg sau 0.
- Setup fracții: **Numbers: Positive | + / −** (`fracSigns` în hook; makeTest/makeDemo/makeQuestion primesc `sg`);
  cu + / −: `Question.fs` [±1, ±1], cel puțin una negativă; fără semne scăderea rămâne ≥ 0. Rezultat în istoric `sg`.
- Model: `fracCalc(fr, fop, fs)` (simplificat, semnul pe numărător); `fracOf`/`fracVal` cu semn (−5/6 → −5006);
  answerText „−5/6”; exprText „(+1/2) : (−3/5)”; fracChoices pe fop: × — în cruce, numitorii păstrați, sus adunat; : —
  fără întoarcere, prima întoarsă; cu semne întâi „semnul greșit”.
- UI: `Signed` (paranteze, + verde / − roșu), `SFrac` (fracție cu semn dintr-un număr), FracLine cu semne (font /11);
  răspunsul scris are în față un buton ± (`fneg`, aria-pressed) când întrebarea are semne.
- Show me how fracții rescris (`demoStepsFrac`): rândurile de lucru vin gata în pas (`pane.wr`, `pane.asg` = semnul
  răspunsului); × — „Signs first” (aceleași → +, diferite → −), „top × top, bottom × bottom” (fără numitor comun);
  : — „turn it upside down and multiply” (rândul 2/3 : 4/5 = 2/3 × 5/4); + / − cu semne — „(+3) − (−6) = (+9). Taking
  away (−6) is the same as adding (+6)”, „A + and a −: take the smaller from the bigger, keep the sign of the bigger”.
- Verificat: desktop Show me how Medium cu semne, 4 exemple pas cu pas (0 probleme); testul Pro cu semne, scris și
  choice pe 1456×828, 495×1100, 1160×536, 1056×1408, 917×516 (0 suprapuneri, nimic în afara ecranului); pe telefon:
  (−3/7) : (−5/12) scris 36/35, butonul ± comută − / +, Saved, Score 1/18 ✓; Show me how Pro cu semne pe 495, 1160,
  1056 (primii 13 pași): 0 probleme.

### Iterația 314 — „Back to Testing” în test / rezultat / Show me how (Julian)
- TestWindow `backLabel`; MathExplorer `inTest` = testOp && (phase !== 'setup' || demo) → „← Back to Testing”, altfel
  „← Back to Learning” (ca înainte). `backFromFrame`: setup → Learning; test în curs sau Show me how → LeaveTestDialog cu
  `toTesting` („If you go back to Testing now…”), Yes → cancel / endDemo și rămâne în Testing (setup); rezultatul
  (done) → direct la setup (newTest), fără întrebare. Comutatorul Learning/Testing de sus și taburile — neschimbate.
- Verificat (backFlow) desktop și 495×1100: setup→Learning, running→Testing (dialog, Yes → setup în Testing), demo →
  Testing (No rămâne, Yes → setup), done → setup direct, setup → Learning mode.
- (it. 314, verificare cerută de Julian) backVis pe 495×1100, 536×1160, 1160×536, 917×516, 1056×1408: în setup, test,
  dialog, Show me how (+ dialog), rezultat — butonul în ecran, dialogul în ecran, butoanele dialogului separate, balonul
  în ecran. „Suprapunerile” raportate erau controalele Learning de SUB cadrul testului (elementFromPoint în mijlocul
  butonului = butonul; doar colțurile rotunjite dau părintele). Observat, NEschimbat (era și înainte, it. 277): în
  landscape 1160×536 cadrul testului urcă peste rândul taburilor estompate, iar numele lor se văd ușor prin capul
  cadrului, în spatele „Back to Testing”.

### Iterația 315 — Show me how vorbește (Julian)
- ExplainBalloon exportă `voiceSay(text,key) → {ready, done}`, `voiceHush/Pause/Resume`, `sayParts`, `useVoiceProg`,
  `setVoiceOn` / `useVoiceOn` (aceeași cheie `math-explorer-voice` ca Learning: difuzorul e comun), `VoiceControls`
  (difuzor + meniul ▾ al vocilor; meniul e în portal pe body, fixed, z-300, se întoarce în sus când nu are loc,
  se închide la scroll/resize — pe telefon îl acopereau Close/Autoplay).
- Demo (AdditionTest): hintul „Press Play to start the demo.” e citit, cuvintele se fac verzi cumulativ, Play e
  luminat ca la hover cât se spune „Play”; fiecare pas citit cu cuvinte verzi (`markSaid`, index pe poziția
  caracterelor); Autoplay așteaptă vocea (+600 ms) când e pornită; Pause/Play pun vocea pe pauză / o reiau; « »
  recitesc pasul; Close pune pe pauză (Stay reia); ieșirea o oprește. `spokenText`: „:” = divided by, „ r ” =
  remainder, „→·” pauze, fără paranteze.
- Balonul: difuzorul sus-dreapta (sm+) / jos-dreapta (telefon). Landscape: balonul apărea cu animație și era măsurat
  mic → rămânea sub marginea cadrului (1160×536, 917×516); acum `scrollIntoView` încă o dată la 520 ms.
- Verificat (vLayout, voce stub) adunare (beginner), împărțire și fracții (pro) pe 495×1100, 536×1160, 1160×536,
  917×516, 1056×1408, 1456×828: hintul și difuzorul în ecran, balonul în ecran la 8 pași, difuzorul nu acoperă
  cuvintele, balonul nu acoperă tabla, meniul vocilor în ecran și deasupra. Vocea reală (Kokoro) NU a fost ascultată
  în testele automate.


### Iterația 316 — Lessons (Julian): adunarea predată de la zero
- Plan (Julian, 2 Dec 2026): al treilea mod **Lessons** (Learning · Lessons · Testing). Adunarea întâi; când e gata și
  bună, celelalte operații la fel. Lecții progresive: Basic 1 Units and tens · 2 Adding 1 digit (<10) · 3 Making 10 and
  more · 4 2 digits no carry · 5 2 digits with carry · 6 3 digits · 7 Big numbers (până la 12) ; Advanced 8 Decimal
  numbers · 9 Numbers with a minus (it. 321, gata) · 10 Decimals with plus and minus (it. 321, gata). Fiecare lecție: **Learn**
  (imagini + balon cu voce, cuvinte verzi) → **Show me** (3–4 exemple random = Demo din AdditionTest; More examples) →
  **Try it** (copilul face pașii, cu corectare: it. 322, gata) ; **How to use** pentru Lessons: it. 323, gata.
- Cod: `components/testing/Lessons.tsx` (LESSONS, pagini cu numere random, PlaceNum / Blocks / Dots / MiniColumn,
  useLessons — progres în localStorage `math-explorer-lessons` {id: {learn, show}}, LessonsView, Learn, Lesson,
  LeaveLessonDialog). `additionModel.makeExamples`. `Demo` exportat, cu `lesson` (titlu, culoare, More examples, Next
  lesson, onDone; fără inelul de scor; greșeala comună abia de la al doilea exemplu). SlideToggle acceptă N opțiuni
  (`knobs` = culorile butonului); ModeToggle 3 părți, 14rem, Lessons = violet. MathExplorer: `framed` (Lessons sau
  Testing: aspectul cu cadru) vs `testing` (doar testul); ControlsColumn `lessons` = coloana ascunsă; TestWindow `kind`
  („Addition · Lessons”), înapoi: „Back to Lessons” din lecție (întrebare dacă rulează Show me), „Back to Learning” din
  listă. Tabul altei operații în Lessons → Learning acolo (ca în Testing); altă operație cu Lessons deschis → mesaj
  „coming soon” + Addition lessons. HowToUse: ultima oprire pomenește Lessons, apasă la 0.84 (Testing).
- ATENȚIE la teste: `.click()` (detail 0) pe comutator trece acum la URMĂTOAREA parte (learning → lessons); pentru
  Testing clic real pe treimea dreaptă.
- Verificat (it. 316, lCheck: iframe, voce fără clic real = nu vorbește): lecțiile 1 (+2), 5, 8 pe 495×1100, 536×1160,
  1160×536, 917×516, 1056×1408, 1456×828 — balonul, « Back / Next în ecran, nimic suprapus, desenul nu iese din cutie;
  Show me: Play în ecran, balonul demo în ecran la 6 pași; Show me până la capăt (lecția 2): More examples / Next lesson,
  bifa ✓ Show me salvată. Comutatorul: Learning → Testing → Lessons → lecție → Testing → Learning. Landscape: « Back /
  Next ieșeau sub margine la lecția 1 → se aduce în ecran balonul + butoanele, desenul ×0.8 în `land`.
  NEVERIFICAT: vocea reală (Kokoro) în Learn.

### Iterația 317 — taburile operațiilor animate (Julian; cerut în 10 minute)
- OperationTabs: la schimbarea tabului, tab VECIN → un strat (`slideRef`, absolut în nav) alunecă din tabul vechi în
  cel nou (560ms, ease-in-out), nuanța trecând din culoarea veche în cea nouă (WAAPI); nuanța tabului nou apare la
  final. Tab mai DEPARTE → nuanța noului tab „urcă din fundal” (scale 0.72→1 + fade, ușor overshoot). U-ul colorat al
  liniei apare după. Textul își schimbă culoarea în 300ms. prefers-reduced-motion: fără animație.
- Verificat (tabTest, poziția stratului la fiecare 100ms): 1456×828, 495×1100, 917×516 — alunecă lin, rămâne în rândul
  taburilor, nuanța finală vizibilă. NEVERIFICAT: 536×1160, 1160×536, 1056×1408 (cerut rapid).

### Iterația 318 — numele operației animat, în pas cu tabla (Julian)
- Title: `key={label}` + `animate-title-in` (PageStyles titleIn: scris de la stânga la dreapta cu clip-path, coboară
  0.5rem, fade; 0.8s, aceeași curbă ca opBoardIn). Nu la deschiderea paginii (`first` ref). Merge și în Testing / Lessons.
- Verificat (tt): 1456×828 și 495×1100 — opacitatea titlului = a tablei la fiecare 180ms (în pas), la final fără clip,
  la încărcare fără animație; captură la 200ms: se scrie de la stânga. NEVERIFICAT pe celelalte 4 ecrane (aceeași CSS).

### Iterația 319 — numele operației alunecă dintr-o parte (Julian: it. 318 „prea searbădă”)
- Title: prop `index` (poziția tabului); noul nume vine din STÂNGA dacă tabul nou e la stânga celui vechi, din DREAPTA
  dacă e la dreapta (4rem + fade, 0.8s, aceeași curbă ca tabla). PageStyles titleFromLeft / titleFromRight (titleIn
  scos). Verificat (tt) 1456×828 și 495×1100: direcția corectă, opacitatea titlului = a tablei la fiecare 160ms.

### Iterația 320 — numele: modelul B (Julian) + Addition animat și el
- Title: numele vechi IESE într-o parte (copie absolută aria-hidden, titleToLeft / titleToRight, 0.6s, fade) cât cel
  nou INTRĂ din cealaltă (0.8s, ca tabla). Bug it. 319: „Addition” nu se anima (comparam cu primul nume) → acum
  contor `n` al schimbărilor. Verificat (tt) 1456×828 și 495×1100: Add→Div, Div→Add, Add→Mul, Mul→Add — direcțiile
  bune, copia veche dispare la final.

### Iterația 321 — Lessons 9 (numere cu minus) și 10 (zecimale cu +/−) (Julian)
- Question: `sx` (adunarea scrisă cu semne), `sr` (răspunsul cu semn), `sn` ('a' / 'b' / 'ab'), `sneg` (numărul mai
  mare are minus); a, b = numerele FĂRĂ semn, `op` = calculul în coloană (ambele cu minus → add; semne diferite → sub,
  mare − mic). AdditionTest `demoStepsSigned`: regula semnelor (2–3 pași), apoi pașii obișnuiți de adunare / scădere
  (fără ultimul „well done”), apoi „So −74 + 61 = −13 ✓”; în Demo un rând `data-demo-signed` deasupra coloanei
  („−74 + 61 = ?”, la final răspunsul, roz dacă e negativ). DemoStep `signedDone`.
- Lessons: `NumberLine` (−10…10 sau −5…5 cu jumătăți; 0 alb, minus roz, plus verde; punct de start cyan, săgeată
  animată `animate-grow-x`, punct de sosire amber), `signedExample` ('nb' −A + B, 'pb' A + (−B), 'nn' −A + (−B)),
  `MiniColumn sign`. L9: 5 pagini (sub zero, + pozitiv → dreapta, + negativ → stânga, aceleași semne, semne diferite);
  exemple 2 cifre. L10: 4 pagini cu zecimale (dreapta cu jumătăți, regulile, −A + B cu 0 scris, rezultat); exemple cu
  zecimale (beginner / medium).
- Verificat (lCheck) L9 și L10 pe 495×1100, 536×1160, 1160×536, 917×516, 1056×1408, 1456×828: paginile Learn (balon,
  « Back / Next în ecran, nimic suprapus, desenul în cutie), Show me (Play, balonul și rândul cu semne în ecran, rândul
  nu acoperă balonul) la 8 momente. Dreapta numerelor era prea lată pe telefon portrait (425 > 400) → 16.5rem sub sm.
  Exemplul −74 + 61: pașii semnelor, scăderea 74 − 61, „So −74 + 61 = −13 ✓”, răspunsul roz sus. NEVERIFICAT: vocea reală.

### Iterația 322 — Try it (Julian: copilul face singur pașii)
- `components/testing/TryIt.tsx`: `plan(q)` → pașii de cerut: cifra răspunsului pe coloană (adunare: cu transportul
  intrat; scădere: cu împrumutul, explicat în întrebare), transportul 1 în căsuța verde (sau în față la ultima coloană),
  la lecțiile cu minus întâi „Same / Different signs”, „Add / Subtract”, la final semnul răspunsului. `Board` (căsuțe ca
  în test, coloana întrebată luminată, 0-urile de aliniere punctate, punctul între unități și zecimi), tastatură 0–9
  (și tastatura fizică), butoane pentru alegeri. Greșit: balon roșu cu de ce + „Try again”, căsuța tremură (shakeX);
  a doua greșeală: „I'll write it for you” și se scrie singur. 3 exerciții noi random pe rundă, „Next exercise”, la
  final „Try more” / Next lesson; bifă ✓ Try it (progress.try), „Start here” cere și Try it. Totul citit cu voce,
  cuvinte verzi (cheie 800_000+). `data-expect` pe tastatură = răspunsul (pentru teste).
- Lessons: tabul 3 Try it activ; Show me → „Try it »”; Back to Lessons întreabă și din Try it.
- Verificat (solve: rezolvă singur, o greșeală intenționată la primul pas, măsoară la fiecare pas): lecțiile 3, 5, 8,
  9, 10 pe 495×1100, 536×1160, 1160×536, 917×516, 1056×1408, 1456×828 — balonul, tastatura, Next / Finish în ecran,
  tabla nu acoperă balonul, nu iese din cutie, mesajul „Not quite” apare, finalul „All done”. Găsit și reparat: punctul
  zecimal era după zecimi (58. în loc de 5.8). NEVERIFICAT: vocea reală.

### Iterația 323 — How to use pentru Lessons (Julian)
- HowToUse `LESSON_STOPS` (10 opriri, aceeași mână / balon / voce / cuvinte verzi): comutatorul, cardurile (Start here),
  bifele, Advanced, deschide lecția 2 (Learn: imaginea, Next apăsat de mână), difuzorul, cele 3 părți (Try it apăsat),
  Try it pe lecția 5 (mâna apasă tasta corectă), Back to Lessons. Fiecare oprire își pune singură lecțiile cum îi
  trebuie (`intro`: toList / toLesson) → Back / Next din bara turului merg din orice punct. La final: lista.
- `components/testing/lessonsTour.ts`: `lessonsTour` {on, open, close, now} — umplut de useLessons; `on` cât merge turul:
  Learn și Try it nu-și mai spun singure textul (vorbește turul). MathExplorer: butonul How to use și în Lessons (doar
  Addition; închide lecția deschisă), ExplainBalloon randat și în Lessons cât merge turul, HowToUseTour `lessons`.
  Chei distincte (frame-lessons / frame-test / tour-lessons): două `lessons` dădeau eroare de chei duplicate.
- Verificat: turul cu Next pe 6 ecrane (balonul în ecran, nu sub bara turului; la final bara dispare, lista e acolo);
  917×516 oprirea 5: balonul ieșea jos → cardul centrat (scrollIntoView center). Rulat natural pe 495×1100: opririle
  vin la rând, lecția se deschide, Next schimbă imaginea, Try it: mâna apasă cifra corectă (5 scris). NEVERIFICAT:
  vocea reală a turului în Lessons.

### Iterația 324 — Lessons pentru scădere (Julian: „la fel”)
- Lessons.tsx `SUB_LESSONS` (op: 'sub'): Basic s1 Taking away (AwayDots: buline tăiate) · s2 2 digits no borrowing ·
  s3 2 digits with borrowing (MiniColumn `fix`: cifra tăiată roșu + noua valoare deasupra) · s4 3 digits (împrumut
  peste 0: 0 → 9) · s5 Big numbers ; Advanced s6 Decimals · s7 Numbers with a minus (dreapta numerelor; „scăderea =
  adunarea opusului”) · s8 Decimals with + / −. `subExamples` (împrumut care contează), `signedSubExample` ('sb' mic −
  mare, 'nn' negativ − pozitiv, 'mn' minus un negativ) cu `sv` = adunarea opusului. `lessonsOf(op)`; LessonsView `op`;
  Lesson primește lista; TryIt `word` („subtractions”). Progres pe id-uri (s1…).
- Demo `demoStepsSigned`: cu `sv` întâi pasul „A trick: subtracting… = adding its opposite”. TryIt: cu `sv` întâi
  alegerea adunării corecte (sv vs. semnul neschimbat), apoi regulile ca la adunare.
- MathExplorer: în Lessons tabul altei operații rămâne în Lessons (`fromLessons`; tabul propriu → Learning); lecția
  deschisă se închide la schimbarea operației; How to use mutat în rândul cadrului (TestWindow `extra`) — sub titlu
  acoperea „Back to Lessons” pe desktop (greșeală din it. 323). Turul: carduri după poziție (nu după id), Try it pe
  `lessonsTour.tryAt` (adunare 4, scădere 2).
- Verificat: Try it rezolvat automat (cu o greșeală) s3, s7 pe 6 ecrane, s1 / s6 / s8 pe 495×1100 și 1456×828; Learn +
  Show me s1, s4, s7 pe 6 ecrane (+ s8 pe 1056×1408); turul pe 1456×828, 495×1100, 917×516. Dreapta numerelor prea lată
  pe tabletă (577 > 559) → 17.5rem. NEVERIFICAT: s2, s5 separat; vocea reală.
