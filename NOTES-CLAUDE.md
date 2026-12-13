# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 12 Dec 2026, after iteration 698) <<<
This file is the truth. If notes/reference.md or notes/history-*.md contradict it, this file wins (§8 says what is
where). The newest entries are in the Journal at the very bottom.

### 0. Resuming after an interruption — do this first
1. Read this whole file (it is short on purpose). The Journal at the bottom has the last 5 iterations.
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
8. Rebuilding the cloud copy (done 10 Dec, it. 571): stage ALL of components/, app/, lib/, claude-tools/, NOTES and
   next.config.ts (4 calls of ≤ 50 files; ~165 files), keep node_modules in uploads, copy claude-tools/build.js →
   /home/claude/appbuild/ and build_changes.py + shot.py → /home/claude/mxiter/, build once, then `prev` = this copy.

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
  Learn from the history (notes/history-*.md): the same kinds of slips came back (balloon under the tour bar,
  caption over a list, balloon sliding across the screen with old words, bar resizing on Pause/Resume, stale anchors
  after the board was made anew).
- Julian writes in Romanian, often dictated, so expect typos ("query" = carry, "chevron/șevron" = « », "pop-up balloon",
  etc.). **Always answer in Romanian, briefly.** No long lists of changes in chat (the changes page shows them).
  **Git** (Julian, 10 Dec 2026, after it. 603): Claude commits and pushes to GitHub (origin, julian-nec-ui/math-explorer) ONLY when Julian says so ("check in the code", "commit", "push"…); otherwise he does git himself. Before committing: tsc + eslint clean, `git status` shown, a clear message. git in the connected folder needs delete permission (its .lock files) — ask for it once (device_request_delete_permission). Never force-push, never rewrite history. Found 10 Dec (commit 87a39996): device_bash's git has no identity (use `-c user.name=julian-nec-ui -c user.email=julian.neacsu@gmail.com`, as his commits) and CAN'T push (GitHub through the sandbox proxy → HTTP 403) — Claude commits, Julian pushes. (Julian, 10 Dec) After every commit, tell him the commit message (title + lines), in English as his own.
- One request = one iteration: change → tsc + eslint → verify in Chrome (all sizes that matter) → update this file →
  build + publish the changes page → a short report in Romanian.
- When he asks "ce părere ai? / sincer", give an honest opinion, with reasons, no flattery. Then do it, unless a real
  question remains. When something he asks has a catch (e.g. "Running first step" when it isn't the first step), say
  so and do the sensible variant.
- "revert" = restore exactly the previous version. `prev/` in the cloud pipeline is the previous iteration. Copies of
  changed files are also kept in /tmp/bk170/ on the device before risky edits (temporary).
- Ask at most one question, and only when the request is truly ambiguous.

### 1b. How we build new things now (Julian, 8 Dec 2026 — keep this way of working)
1. **Mock-up first, in the chat** (Visualizer widget, inline HTML): look, colours, animation and logic are tuned there in
   1–2 min per change, until Julian says it's right. No files, no checks, no publish in this phase.
   - Rebuild the WHOLE mock-up each time (same structure, one change), so what he sees is always complete.
   - The chat's widget styles `<button>` its own way (they came out black): in mock-ups use `<div role="button">`.
   - Say plainly what was interpreted when his words allow two readings, and ask one short question at the end.
2. **Then one iteration in the app**: find the real place on the page (measure it in Chrome on his window first —
   ~2056×1169 CSS px, root 22px), write the component, wire it, tsc + eslint, check sizes, NOTES, changes page.
   Things that only show in the app (rem, his big font, desk / land / phone layouts) are tuned there.
3. **Big features in stages**, each its own iteration, published and reported: e.g. the times table — 1) desktop place +
   band glide (it. 477–478), 2) the explanation uses it (voice / words / mute like everywhere), 3) phone (3 × 3 table,
   portrait and landscape). Give the plan with estimates first; choose sensible defaults for open questions, say them.
4. Measuring before an animation (FLIP): take the element's own running transform off (DOMMatrix of its computed
   transform), and when a layout switch may settle over two frames, hold the old place for one frame and start the
   glide in requestAnimationFrame — otherwise the glide jumps or feeds back on itself.
5. A component that draws on its first measurement: make its imperative setup (refs, lines) depend on that measurement
   (it. 477: the table's lines were never made at the default size → clicks did nothing).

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
  - Counting in Learn pictures (it. 348): lessonCount.tsx — CountCtx (Learn gives key, words, voice, heard), useCount(g, n)
    (how far the g-th „Let's count: 1, 2, 3.” sentence has got), countWords(n). Blocks has h (hundreds) and cH / cTen / cTens / cUnits; Dots cA / cB / cAll; AwayDots cAll / cLeft; Groups cGroups / cAll;
    Share cAll / cEach / cRest; PlaceNum cPlaces (from the right). Dots counted: red ring + number inside (DotNum).
  - Lessons (it. 316–331, 337): Lessons.tsx (list, lesson, Learn), lessonPics.tsx (pictures; it. 337 adds Groups,
    TableRow, MulColumn, TIMES), lessonExamples.tsx (random examples, LessonDef — `op: 'sub' | 'mul'`, `noTry`; mulExamples,
    gm), lessonsAdd.tsx (a1–a10), lessonsSub.tsx (s1–s8), lessonsMul.tsx (m1–m9, it. 337), lessonsDiv.tsx (d1–d8) and lessonsFrac.tsx (f1–f8, it. 338; pics Share, DivLine, Frac, Pie, Bar; examples opExamples / gd / gf), useLessons.tsx (open lesson, progress in
    localStorage `math-explorer-lessons`), TryIt.tsx (Try it: plan(q) → asks; division / fractions: tryDivFrac.tsx — planDiv / planFrac, DivBoard / FracBoard, 'num' asks), lessonsTour.ts (the tour's handle).
    A new operation's lessons (recipe, as done for multiplication in it. 337):
    1. `lessonsXxx.tsx` with LessonDef[] (id, part basic/advanced, op, title, sub, examples, pages: () => Page[] — text JSX
       read aloud, pic a picture from lessonPics); `noTry: true` when Try it can't do that kind; no `examples` = Learn only.
    2. lessonExamples.tsx: an `xxxExamples(list)` built on additionModel's makeQuestion(g, used, …, op) (as the test makes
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
  LeaveLesson dialogs); testing/additionModel.ts → testing/model/{make,choices,tests}.ts; explorer/ControlsColumn.tsx →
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

### 3. Mandatory checks before reporting
1. `npx tsc --noEmit -p .` → no output.
2. `NODE_PATH=$(cd node_modules/.pnpm/eslint-config-next@*/node_modules && pwd) npx eslint components app` → **0 errors**
   (~18 old warnings are fine).
3. Check on disk that the change is really there (grep / md5).
4. (it. 330, FIRST CHOICE) `claude-tools/layout-tests.js` → `T`. Load: `mkdir -p public && cp claude-tools/layout-tests.js
   public/__claude-tests.js`; in Julian's tab `fetch('/__claude-tests.js').then(r=>r.text()).then(s=>{sessionStorage.mxT=s;
   eval(s)})`; then `mv public/__claude-tests.js claude-tools/.served-copy.js`. After a reload: `eval(sessionStorage.mxT)`.
   `T.save()` before, `T.restore()` after (voice, history, lessons progress). Jobs: `T.run([() => T.frames(w,h), …])`,
   `await T.poll(42000, from)` (each call < 45 s). Checks: frames (Lessons = Testing, overlaps), anim (frame slide),
   lesson(w,h,id) (Learn + Show me), solve(w,h,id) (Try it with one wrong answer), tour(w,h,op), snap(). T.SIZES = the
   9 sizes (495×1100, 536×1160, 917×516, 1160×536, 1280×800, 1280×900, 1056×1408, 1456×828, 1920×1080). Real voice:
   only after a REAL click (computer left_click at screenshot px = CSS px × 1456 / innerWidth).
   Speed (it. 333): /home/claude/mxiter/perf.py (playwright on app.html, CPU ×4).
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
3. Publish with the Artifact tool: file_path /home/claude/mxiter/site/index.html, url = the changes page (§7), label
   "Iterația N".
4. ONLY AFTER publishing: `cd /home/claude/mxiter && rm -rf prev && cp -r /mnt/user-data/uploads/math-explorer prev`.
   If you copy it before the build, the diff comes out empty.
5. Write the new version into §7 (sed on the device), add the entry to the Journal, rotate (§8).

### 7. Changes page and the last iteration
- (10 Dec 2026, after it. 577, new session) PC7xy… is NOT found from this session → new page: https://claude.ai/artifact/As8e1RKbPeVDiuaMhuLr4W (slug 4fe224c0-479c-4d11-a792-ef4bf17a7367), version 1796962096-ff64 = it. 616 (uncommitted changes vs HEAD df52f20d). Built on the device: `git archive HEAD components app lib` → $HOME/mxw/prev, build.js + build_changes.py run there, page copied to .mxbase/changes/ (gitignored) to stage it. Use THIS slug next.
- (it. 477) published again to the OLD slug 4a8cc00b-3744-4fe8-9bee-f9c599011a4d (https://claude.ai/artifact/ACw4xhBL7HTGmsyQRApazQ) — the one Julian has open; PC7xy… could not be found from this session. Last version after iteration 570: 1796890317-987c. Try get_artifact on both; use the one that answers.
- (it. 571) the session of 10 Dec publishes to https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (= the page Julian has open, claude.ai/code/artifact/b3b6863c-993b-40a2-9ca6-726347039868; ACw4… can't be read from that session); last version after iteration 577: 1796919355-32f1
- https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (since it. 335: the old slug 4a8cc00b… / ACw4… can't be read from new
  sessions; publish with the Artifact tool to this URL; last version after iteration 476: 1796738737-92e0)
- Left: a tree of the files changed in this iteration. Right: a GitHub-style diff against the previous iteration,
  and the real app below. The older slugs in notes/history-*.md are no longer used.


### 8. Where the rest of the notes are (since it. 340)
- **This file** stays short (aim: under ~400 lines): rules, map, pipeline, current state, decisions, open items, and the
  journal of the LAST 5 iterations only.
- `notes/reference.md` — how things work, by topic (Testing mode, Show me how, saving tests, Learning boards, drums,
  steps window, Prev/Next, phone layouts, …). Grep it when you work on one of these parts.
- `notes/history-to-301.md`, `notes/history-302-334.md`, `notes/history-335-364.md`, `notes/history-365-394.md`, then `notes/history-395-424.md` (filling up) — the old journal, unchanged.
  Open only to find why something was decided.
- **Rotation, at every iteration:** add the new entry at the bottom of the Journal (5–8 lines); when the Journal has
  more than 5 entries, move the oldest to the current `notes/history-*.md` (start a new file every ~30 iterations).
  Before moving it, copy what still counts into the map (§2), the Decisions or notes/reference.md.
- Learning mode (Explain to Me) and the Testing / Show me how specs that were §6 / §8 are in notes/reference.md.

## Decisions (still valid — don't change without being asked)

- (it. 361, Julian) Small numbers → the rows of multiples; big ones (a denominator > 10 or the common denominator > 30,
  `primesNeeded` in lessonPics) → prime factors (each prime as many times as it is in one of them the most). The
  amplifying is always shown as × k/k ("k/k is one whole: the same amount, in smaller slices").
- (it. 359, Julian) The common denominator = the **smallest number both denominators go into exactly** (no remainder, no
  decimals); the rows of the times tables are only the way to find it.
- (it. 356, 365, Julian) Fractions are taught with **numerator / denominator**, never top / bottom — anywhere (lessons,
  Explain to Me's kid texts in operations/fractions/script.ts, the tour). Position, when needed: "above / under the line".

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

## Open items
- **(11 Dec, Julian: „marchează acest punct, ne vom reîntoarce”) REORGANIZAREA PE CLASE — Grades Roadmap.** Problema: 7 operații pe un rând de tab-uri și un How to use prea lung — copilul se pierde. Plan discutat: după Sign in, o pagină „Grades Roadmap” — drum animat cu 3 școli (Elementary 1–6, Middle 6–8, High 9–12) → apeși o școală: apar doar clasele ei (stații) → apeși o clasă: temele ei (carduri; gata / SOON) → aplicația se deschide pe tema aleasă, cu tab-uri doar pentru temele clasei; turul How to use scurt, pe clasă. Pagina de login va fi rafinată și ea. Machetă: https://claude.ai/artifact/Wmd78jUyhmcdz95pWBnWVj (slug f113ff7b-67ef-4df7-89d1-87aa9081fc1e, fișier /home/claude/roadmap-mock/index.html). Întrebări deschise: clasa 6 și la Elementary și la Middle (în SUA de obicei K–5 / 6–8)? Liceul 9–12 împreună sau 9–10 / 11–12? Nimic implementat încă.
- **Probability** (it. 367, Julian: a temporary tab, grade 7 US, 7.SP.5–8; colour #efef8f; to be moved elsewhere later).
  Done: the tab (no board: Learning shows "Explain to Me … coming soon" + Open the Lessons; Testing says coming soon)
  and 9 Learn-only lessons (testing/lessonsProb.tsx, own pictures: Bag/Ball, Scale, Dice, Coin/Flips/Bars, Table, Tree).
  It. 368: Show me + Try it (probModel: problems of 9 kinds, probTry: ProbAsk / ProbTry / ProbTest) and the test.
  It. 369: the Learning board (operations/probability/ProbabilityBoard.tsx). All 4 stages done. How to use: Learning's
  own tour since it. 399 (TOURS.probability); Lessons' How to use since it. 491. Test history + resume since it. 492 (own keys, see journal).
- Numărarea (it. 348–349) e în desenele de bază (vezi it. 349). Unde mai poate intra: rândul tablei înmulțirii, linia
  numerelor, zecimalele (zecimi), fracțiile (felii de plăcintă).
- Voice only (it. 344) is in Lessons (Learn, Show me, Try it), Testing's Show me how and (it. 365) Learning's Explain to
  Me balloon (ExplainBalloon: its own Aa button). The tours use the same ExplainBalloon (explainTour), so they have it
  too — checked 8 Dec 2026 (after it. 489): Learning How to use, Lessons How to use, Take a Tour all show Say it again +
  Aa with the words hidden. (Phone: « after the end brings back the step; at "Let's look in the multiplication table" the
  pop-up opens again — checked 390×844, no change needed.)

- (rezolvat it. 490) Learning la 1456×828 / 1280×900: pagina nu mai derulează — la 1456×828 nu mai derula deja; la
  1280×900 (Multiplication) tabla înmulțirii împingea fereastra pașilor sub ecran (36px): acum tabla ține cont de ecran.
- Lecțiile au Learn + Show me + Try it la toate cele 5 operații (Try it pentru împărțire / fracții în it. 339), și How to
  use. Try it pentru × 2 cifre (m6, m7) făcut în it. 486 (testing/tryMul2.tsx). Show me + Try it pentru m8 (zecimale) și m9 (minus) făcute în it. 487 — toate lecțiile
  de înmulțire au acum Learn + Show me + Try it. În landscape pe telefon, la fracții rândurile de lucru (numitorul comun, amplificările)
  stau sub ecuație și se derulează în cadru (căsuța de răspuns și tastatura rămân la vedere).
- Tabelul de referință cu dimensiunile pe cele 9 ecrane (T.snap) — început în it. 330, nefinalizat (Julian a cerut
  viteză); azi T.frames / T.anim acoperă același lucru.
- Unelte copiate în proiect (cloud-ul se pierde între sesiuni): claude-tools/split.py (împărțirea automată a unui
  fișier mare: `python3 split.py <fișier> <dir> <assign.json>`), claude-tools/perf.py (viteză), claude-tools/build.js
  (acceptă și importurile lazy, it. 333).

## Journal — the last 5 iterations (older ones: notes/history-*.md)

### Iterația 670 — șarpele tab-urilor mai rapid (branch `grades-roadmap`)
- Julian: un pic mai rapid. `runTabSnake(…, ms)`: tab-urile aplicației 650 ms (erau 900), nuanța tab-ului nou tot 650 ms; pagina de start rămâne la 900 (SNAKE_MS). Măsurat în Chrome: ~0,7 s cu eliberarea conturului.

### Iterația 671 — de pe Roadmap: calea în loc de tab-uri; clasele 1–4 fără DECIMAL (branch `grades-roadmap`)
- Julian: „suntem deja pe Addition” — de pe Roadmap tema e aleasă: OperationTabs nu mai arată tab-uri (`path`), ci calea „GRADE 1 › ADDITION” (clasa în culoarea școlii, `gradeColor`, tema în culoarea ei), la dreapta; nav-ul rămâne (ține `lead`-ul de pe desktop). Altă temă: butonul Roadmap. Take a Tour: tot toate tab-urile. Fără grad: cele 7 tab-uri ca înainte. Swipe-ul: nimic de schimbat de pe Roadmap.
- ControlsColumn: clasele 1–4 → fără WHOLE | DECIMAL (`invisible desk:hidden`, ca la Fractions), o alegere DECIMAL de dinainte revine la Whole.
- Propunerea 2 (variante în interiorul unei teme ca tab-uri) — mai târziu, cu machetă.
- Verificat: Chrome desktop (Grade 1 › Addition), telefon 390×844 (Grade 3 › Multiplication), explorer fără grad: 7 tab-uri.

### Iterația 672 — șarpele tab-urilor de pe pagina de start cu ~30% mai rapid (branch `grades-roadmap`, necomis)
- `SNAKE_MS` 900 → 630 (site/tabSnake.ts). Măsurat: ~0,7 s până la eliberarea conturului (Home → What we do). Julian: fără commit deocamdată (face teste).

### Iterația 673 — butonul înapoi la clasă: „‹ 1st Grade” (branch `grades-roadmap`, necomis)
- Macheta 1230033e (varianta C, ajustată de Julian): cu o clasă aleasă, RoadmapButton e `.mx-grade-back`: „‹ 1st Grade” în culoarea școlii (is-el / is-mi / is-hi), stânga rotundă cu marginea metalică luminată, dreapta dreaptă (colțuri 3 px) cu luciu abia vizibil, lumină sus, apăsat 2 px; săgeata stroke 5, 3 px spre dreapta. 28 px desktop / tabletă, 24 px pe telefon; telefon vertical „‹ 1st” (cuvântul Grade = data-roadmap-label). Fără clasă: plăcuța Roadmap de dinainte.
- `gradeSuffix()` în grades.ts; calea din locul tab-urilor: „1ST GRADE › ADDITION”.
- Verificat: Chrome desktop (1st Grade), telefon 390×844 („‹ 7th”, rubin).
- „st” ieșea din buton în Chrome-ul lui Julian: Chrome are o mărime minimă a fontului (≈18 px), deci `font-size: 0.6em` pe <sup> era ignorat. Acum <sup> e micșorat cu `transform: translateY(-0.2em) scale(0.58)` (origin left bottom), cu `margin-right: -0.38em` pentru spațiul pe care nu-l mai ocupă. Verificat în Chrome: „st” stă în buton, aliniat cu vârful lui 1.
- Mostra 4 (Julian): 36 px înălțime pe desktop / tabletă (puțin peste discul cu J și inelul lui), 30 px pe telefon; scrisul 1rem (22 px la Julian), săgeata 18 px; st / nd / rd / th: `translateY(-0.68em) scale(0.68)` → ~1,5 px sub marginea de sus; `position: static; top: auto` (preflight-ul Tailwind punea `top: -0.5em` pe <sup>); o idee de luciu și în dreapta. Verificat în Chrome (1st Grade) și pe telefon 390×844 („‹ 2nd”).

### Iterația 674 — zecimale, fracții și numere negative pe clase (branch `grade-topics`, necomis)
- Julian (macheta 43575169): tot ce exista (WHOLE | DECIMAL, NATURAL | + / −, fracții cu semne), pus pe clasele programei. `main` = fostul `grades-roadmap` (Julian a unit și a făcut push; `main-backup` = d959cff). Branch nou `grade-topics` din `main`.
- Roadmap: clasa 4 + „Tenths & hundredths” SOON; clasa 5 „Decimals” OPEN (2.5 + 1.25); clasa 6 „Decimals” OPEN (numere mai lungi), „Negative numbers” scos de la 6; clasa 7 „Negative numbers” OPEN. `t[6]` = topic (decimals / negatives) → `onOpen(op, grade, topic)`, URL `&topic=`, `setTopic` (sessionStorage `mx-topic`), LAST după topic. Sign in șterge și `mx-topic`.
- grades.ts: GRADE_OPS 5–7 cu cele 4 operații; `Topic`, `TOPIC_OPS`, `useTopic`, `setTopic`, `allowedOps`.
- useProblem `presetTopic()`: tipurile, cifrele, zecimalele pentru operațiile temei, semnele, `randomSigns` (cel puțin un număr negativ). MathExplorer, la intrare (după primul timeout al useProblem): Decimals 5 → float, cifre 3/2, zecimale 2/1; Decimals 6 → 4/3, 3/2; Negative numbers 7 → ± cu semne aleatoare, cifre 2/2, WHOLE | DECIMAL la alegere; Fractions 7 → ± cu semne aleatoare; restul → natural.
- OperationTabs: temă cu mai multe operații → cele 4 tab-uri (șarpe, swipe), fără cale. ControlsColumn: NATURAL | + / − ascuns sub clasa 7 (forțat natural); clasele 1–4 la + − × ÷: ambele comutatoare `hidden!` (fără rând gol pe telefon).
- Verificat: Chrome desktop (5th › Decimals: 7.59 + 1.5, Multiplication 9.23 × 8.4; 7th › Negative numbers: 64 + (−47)), telefon (1st Grade fără rând gol; 7th › Fractions: −2/7 + 4/2).

### Iterația 675 — 0-urile adăugate: roșu mat punctat, 0 alb metalic (branch `grade-topics`, necomis)
- Macheta 08923abe, varianta B1: Digit `ghost` = margine punctată #b04a55, umbră difuză roșie, fundal transparent, `mx-zero-metal` (0 alb metalic închis, gradient + drop-shadow, globals.css). `ghostHighlight`: margine galbenă, mărit, 0 tot metalic. `placeholder` (înmulțire) = același ca `ghost`.
- Testing / Show me how: zeroShown (testUi), TestDemo (0 scris), TestRunning (0 tastat) — margine roșu mat + umbră, 0 metalic (`mx-zero-text`; în input culoarea #c3c9cf); căsuțele goale care așteaptă un 0 rămân cum erau (gri, pulsând).
- Verificat în Chrome: 4.08 + 1.6 → 0-ul lui N2 roșu mat; în explicație, coloana lui: margine galbenă, 0 metalic.

### Iterația 676 — Sign in / Sign up: iconițe realiste în câmpuri (branch `grade-topics`, necomis)
- Machete (fișiere PNG în chat): metalice → 4 stiluri → ca la linkuri (pastilă) → fără pastilă, 6 culori → bibliotecile Lucide / Heroicons / Phosphor / Tabler / Iconoir (npm pack) → Julian: cheia de la „Forgot your password?” și silueta, foarte realiste, cheia orizontală, −15%, fără pastilă; la hover silueta doar mai luminoasă (fără strălucire), cheia mai luminoasă cu o strălucire aurie.
- Nou `components/site/FieldIcon.tsx` (`user` | `key`, gradienți cu useId); fields.tsx: `icon` la Field și PasswordField (`.site-has-ic` → padding-left 2.85rem, punctele parolei mutate); site.css `.site-ic*` (umbră mică, brightness .9; :hover / :focus-within). Sign in: Username or email = user, Password = key; Sign up: Username = user, Password / Retype = key (Email fără iconiță).
- Verificat (panoul browserului; Chrome nu era conectat): iconițe centrate pe verticală (0 px), stânga 10–11 px, filtrele la hover / focus corecte, 1456 și 390 pe Sign in și Sign up, fără derulare laterală. Capturile paginii cu câmp de parolă sunt ascunse de browser — aspectul e cel din machetă.

### Iterația 677 — silueta din câmp: la hover doar mai închisă, clară (branch `grade-topics`, necomis)
- Julian: strălucirea la hover făcea silueta să pară blurată. site.css: `.site-ic-user` doar umbra de 1 px (fără brightness .9); la :hover / :focus-within `brightness(0.77)` (machetă: 85 / 72 / 60 → Julian 77%). Cheia neschimbată (mai luminoasă + strălucire aurie) — întrebat dacă o vrea la fel.
- Verificat (panoul browserului): filtrul normal / la focus corect.

### Iterația 678 — Sign in: „?” pe cheia de la Forgot your password; placeholder-e gri-cyan (branch `grade-topics`, necomis)
- LinkIcon `key`: același semn de întrebare ca `user` (sus-dreapta). Sign in: placeholder „Type your username…” / „Enter your password…” (PasswordField are acum `placeholder`).
- site.css `.site-input::placeholder`: #7fa3b3 (macheta: 6 culori → Julian F „gri-cyan rece”), drept (era italic #7d8a96), la focus #5f8191; `.site-pw-hidden::placeholder` cu fontul și spațierea normale (nu cele ale pătrățelelor). Se aplică tuturor câmpurilor din paginile de start (Sign up, Contact, Forgot… au aceeași culoare).
- Verificat (panoul browserului): textele, culoarea, fontul normal în câmpul parolei, „?” pe cheie. tsc + eslint 0 erori.

### Iterația 679 — Sign in: trecerea la hover gradată; spațiu înainte de „…” (branch `grade-topics`, necomis)
- Placeholder-e: „Type your username …”, „Enter your password …” (spațiu cerut de Julian).
- site.css: `.site-input` border / umbră / fundal în 0,6 s cubic-bezier(.4,0,.2,1) (era 0,25 s); `.site-ic` filtrul în 0,6 s (era 0,25 s) — silueta se închide și cheia se luminează treptat. Mostră: video mp4 (machetă) în chat.

### Iterația 680 — Sign in: hover „iese din spate / din asfalt” (necomis, de verificat de Julian)
- site.css: tranziții 1,2 s cubic-bezier(.45,0,.2,1). Sub pointer / la focus icoana crește 8% și urcă 1 px, umbra se lungește (user 0 3px 2.5px, cheie 0 3.5px 2.5px); câmpurile `.site-blue` primesc o lumină interioară (inset 0 0 18px / 22px) care crește din spate.
- Dacă Julian nu vrea: copia de dinainte e `$HOME/site.css.bak-679` (doar în sesiunea device_bash), altfel se revine manual la 0,6 s fără scale/translate/inset.

### Iterația 681 — hover-ul din 680 mai rapid; cheia nu mai sare
- Tranzițiile câmpurilor și icoanelor: 0,25 s cubic-bezier(.4,0,.2,1) (erau 1,2 s); efectul „iese din spate” rămâne.
- Cheia se aprindea instant: filtrul în repaus și cel la hover aveau liste diferite (nu se pot interpola). Acum `.site-ic-key` în repaus are aceeași listă: drop-shadow, drop-shadow transparent, brightness(.9), saturate(1).

### Iterația 682 — hover-ul câmpurilor cu 75 ms mai lent
- Tranzițiile câmpurilor și icoanelor de pe Sign in / Sign up: 0,325 s (erau 0,25 s).

### Iterația 683 — cheița în sync cu silueta
- În repaus mai deschisă: brightness(1.15) saturate(1.1), aceeași umbră. Sub pointer / la tastare se închide la brightness(.885) (= ×0.77, ca silueta), fără strălucirea aurie; umbra lungă și ridicarea rămân.

### Iterația 684 — iconițe pe taburile site-ului; Contact us în azur (necomis)
- components/site/TabIcon.tsx (nou): casă / bec (mijloc galben difuz) / busolă / plic, realiste ca FieldIcon. Argintiu (SILVER) pe taburile nealese, paleta tabului pe cel ales; SiteTabs le desenează în două straturi data-metal / data-color (tabSnake le face cross-fade ca pe cuvinte).
- Textul tabului ales: gradientul paletei iconiței (hi→l→m→l) clip pe litere, nu culoare plină.
- Contact us: culoarea tabului #66b2ff (azur deschis; era #ff3300). Plicul cu linia de lumină mai puternică.
- Distanță iconiță–text: 4 px pe desktop, 6 px pe telefon; taburile egale, conținut centrat. SiteTabs măsoară: dacă cel mai lung tab nu încape iconiță + gap + text + 2 px pe fiecare parte → nav[data-noic], iconițele dispar peste tot (390 px încap, 320 px nu).
- Pagina Contact: C = #66b2ff (titlu, hover-ul tile-urilor și al „Send us a message”, deja pe --c); plăcuțele celor 4 tile-uri în azurul lucios al plicului (.site-icon-gloss, simbol albastru închis); valorile în gri metalic deschis (.site-contact-val, era text-orange-300). Ecranul „Thank you” neschimbat.

### Iterația 685 — What we do mai blând
- Culoarea tabului și a paginii: #ec4f86 (era #ff0066); paleta becului și a textului ales huePal(338, 72) (era huePal(336)). Conturul U, titlul, marginea și fundalul cardurilor la hover urmează, prin --c / SITE_TABS. Subtraction din Explore math și GradeChips rămân #ff0066.

### Iterația 686 — What we do: #b30047 (cerut de Julian)
- SITE_TABS și C din what-we-do/page.tsx: #b30047. Paleta becului / textului ales: hi #ffd9e8, l #e8679b, m #b30047, d #6b002b, st #30000f.

### Iterația 687 — Home: titlul în cyan, tagline-ul mai mare
- .site-title: același metal lustruit, în cyan-ul tabului Home, varianta „încă o idee mai închis” (gradient #d9f4f7 #82d6df #11b0c1 | #085c67 #0896a6 #0c4550, umbre în cyan închis, glow rgba(0,204,204,.26)); era verde.
- Tagline (SiteShell): 0,93 rem semibold (era 0,8), cuvintele în gradient argintiu-cyan (.site-tagline-w), punctele = bilute lucioase de 7,5 px (.site-tagline-dot, 2,5×).

### Iterația 688 — „Math” din titlu un pic mai închis
- Jumătatea de sus a gradientului .site-title: #b6e5ea 0%, #6cc5cf 22%, #0e9cac 48% (era #d9f4f7 #82d6df #11b0c1); „Explorer” neschimbat.

### Iterația 689 — coada lui „p” din titlu mai lungă (~35%)
- components/site/TitleP.tsx (nou): „Ex<TitleP />lorer” în SiteShell. Măsoară fontul real (canvas: tija lui p și coborârea; un marker pentru linia de bază) și pune variabile --p-*; .site-title-p::after (site.css) = o bară pe tijă, suprapusă pe jumătatea ei de jos, +0,085em sub ea, cu gradientul titlului întins ×1,3 și aliniat cu al lui (spre capăt o idee mai închis). Umbrele le dă filtrul h1.

### Iterația 690 — coada lui „p” doar ~20% mai lungă
- .site-title-p::after: +0,05em sub coborâre (era 0,085em).
- Fix: coada nu se vedea — caseta h1 (line-height .95) se termina deasupra coborârilor și tăia coada lui p. .site-title: padding-bottom .3em / margin-bottom -.3em, background-size 100% calc(100% - .3em) no-repeat, background-color #0b414b (sub gradient). TitleP: --p-hh = înălțimea minus padding (și --p-oy era pierdut după un comentariu pe aceeași linie — reparat).

### Iterația 691 — coada lui „p” cu 10% mai scurtă
- .site-title-p::after: +0,028em (era 0,05em) — coada întreagă sub linia de bază ~10% mai scurtă.

### Iterația 692 — coada lui „p” încă 10% mai scurtă
- .site-title-p::after: +0,008em (era 0,028em). Aproape de coada naturală, care acum se vede întreagă (fix-ul din 690).

### Iterația 693 — „h” și „p” din titlu cu bara arcuită ușor, bară #0c9892 la bază
- components/site/TitleArc.tsx (nou): `Mat<TitleArc ch="h" arc={0.05} />` și `Ex<TitleArc ch="p" arc={0.08} ext={0.008} />lorer` în SiteShell. Litera ascunsă (păstrează spațierea) + un SVG peste ea: glifa fontului real cu partea din stânga a barei mascată, o bandă în arc ca „)” (capetele pe loc, mijlocul spre interior cu arc×lățimea barei), în gradientul titlului aliniat cu al h1 (×1,3, userSpaceOnUse); la baza barei o bară #0c9892 (sus estompată). Măsurat pe canvas pentru fontul real; umbrele vin din filtrul h1.
- Coada mai lungă a lui p (689–692) e acum în banda din SVG (ext 0.008em); regulile .site-title-p::after scoase din site.css. components/site/TitleP.tsx nu se mai folosește (n-am putut să-l șterg — ștergerea e blocată pe Mac; Julian îl poate șterge).

### Iterația 694 — bara de la baza lui „h” și „p”: #ff0066
- TitleArc CAP = #ff0066 (era #0c9892).
- (it. 694) bara plină (doar sus o idee estompată: .55 → 1 în primele 30%), ca să se vadă culoarea.

### Iterația 695 — roșul #ff0066 ca muchie 3D sub barele arcuite (nu în literă)
- Titlul: `<h1 class="site-title">` (doar position: relative) > `<span class="site-title-in">` cu metalul (gradient, clip, padding-fix, filtrul cu muchia 3D și umbrele).
- TitleArc: SVG-ul e pus prin portal în h1 (în afara filtrului lui .site-title-in), la poziția literei ascunse. Își desenează singur muchia 3D: litera de 5 ori, câte 1 px mai jos, în culorile muchiei (#0a8795 #096d78 #0b545e #0b414a #03252a), iar sub piciorul barei arcuite un dreptunghi #ff0066 de 5 px; deasupra, litera în gradient. Filtrul SVG-ului: doar haloul și umbrele moi. Bara roz din interiorul literei (693–694) scoasă.

### Iterația 696 — muchia de sub barele arcuite: #b30047, cu gradient, 4 px
- TitleArc: dreptunghiul de sub piciorul barei = 4 px (era 5; dedesubt rămâne pixelul cel mai închis al muchiei, #03252a), gradient sus→jos #ff5c93 (linia de lumină) → #e0306f → #b30047 → #5c0024.

### Iterația 697 — rotițele pe telefon: cresc 30% (nu 50%), toate se rotesc cu degetul
- DrumLayer (OperandDrum.tsx): rotița atinsă pe telefon crește la 130% (era 150%; culcat 117%, era 135%); Slope & Lines rămâne la 117% (Math.min cu `grow`).
- CountDrum: `swipe` implicit true — toate rotițele de numărat (cifrele N1/N2, fracțiile, step delay) se rotesc trăgând degetul sus/jos pe număr (înainte doar m și b la Slope & Lines).
- CountDrum `grow`: step delay (ControlsColumn și LinesBoard, grow={1.3}) crește și el 30% la atingere pe telefon, 3 s / atingere în afară, cu blocarea butoanelor (setGrown); originea la dreapta.
- Zecimalele (N1/N2 Decimals) sunt butoane − / +, nu rotițe: neschimbate. Netestat în browser (pagina cere sign-in) — Julian verifică pe telefon.

### Iterația 698 — Grades Roadmap: „1st Grade” în locul cifrei, „Explore” dedesubt
- roadmapScript.ts: stația clasei arată `${g}<sup>st/nd/rd/th</sup> Grade` (ordSuffix, gradeName) cu gradientul cifrei (.n.t 24px, sup .55em ridicat), iar eticheta de sub ea „Explore” (era „Grade N”); aria-label și calea de sus („Roadmap › School › 1st Grade”) cu numele clasei. Pe stații înguste (telefon) textul se micșorează până încape (până la 12px).
