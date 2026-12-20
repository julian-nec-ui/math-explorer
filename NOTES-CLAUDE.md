# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 19 Dec 2026, after iteration 955) <<<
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

### 0b. Repere (Julian, 17 Dec 2026)
Secțiunea „Repere” (înainte de Decisions) e permanentă: nu se șterge și nu se mută în history. După orice schimbare
mare (tab / pagină / fereastră nouă, animație nouă sau schimbată, arhitectură, bug greu — cauză + soluție) adaugă acolo
un reper Rn; retușurile mărunte merg doar în Journal. Când depanezi ceva, caută întâi în Repere.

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
- **(12 Dec 2026) Last iteration: 698.** The changes page was NOT updated for 676–698 (the device pipeline $HOME/mxw is gone, the cloud one stale) — rebuild it before the next publish if Julian wants it.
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

## Repere (permanente — NU se șterg, NU se mută în notes/history-*; Julian, 17 Dec 2026)
Aici intră numai schimbările mari, la care ne putem întoarce când depanăm ceva asemănător: un tab / o pagină / o fereastră
nouă, o animație nouă sau schimbată, o arhitectură schimbată, un bug greu de găsit (cauză + soluție). NU intră retușurile
(o culoare, câțiva pixeli, un text). Fiecare reper: data, iterațiile, ce s-a schimbat / ce era greșit, soluția, ce să nu
mai facem, unde e în cod. Cele mai noi sus.

### R4 — Site-ul de start: numele pe toate taburile + Explore math pe carusele 3D (it. 916–918, 17 Dec 2026)
**Ce s-a schimbat**
- Numele aplicației pe What we do / Explore math / Contact us (Home rămâne cu titlul mare). `components/site/SiteMark.tsx`, pus în SiteShell în rândul tagline-ului: când `full` (tab > 0) SiteMark ia locul LEARN • EXPLAIN • EXPLORE; butonul tururului (▶ HOW IT WORKS) rămâne după el. Efectul `taglineRef` (scurtează "How it works" → "How to") depinde acum de `[full]`.
  - md+: "Math Explorer" text, `.site-mark-word` (gradientul titlului din .site-title-in, 1.85rem, 3 drop-shadow-uri de muchie). Barele roșii (it. 919: ca pe Home, TitleArc CAP_H 4px/80px = 0.05em, de la piciorul literei în jos) = `::after` pe `.site-mark-h` / `.site-mark-p` într-o COPIE a cuvântului (`.site-mark-ov`, fără filter / fond) pusă peste el — altfel drop-shadow-urile de muchie se pun și sub bară. Poziții MĂSURATE cu canvas pe fontul real (h: piciorul DREPT 0.39–0.575em, top 0.965em = linia de bază; p: tija 0.04–0.225em, top 1.152em = capătul cozii). Gradient (it. 919, varianta B): #d8f4f6 → #9fdfe6 25% → #5cc3cf 55% → #2a9fae 80% → #1f8a97, fără „orizontul” de la mijloc. Dacă se schimbă fontul / grosimea, se remăsoară (scriptul: fillText la 200px, rând de pixeli, run-uri de cerneală).
  - < md (telefon): monograma ME în SVG (viewBox 92×48): M fără piciorul stâng + rect roșu rotunjit (rx 3.5) în locul lui; E fără bara de jos + rect roșu; verdele/metalul intră 1px sub roșu („sudat”), fără contur negru, fără metal sub roșu. Gradient = STOPS ale titlului (teal), roșu #ff4d8d→#d1004f→#8a0036.
  - Clic: Home prin leavePage (aceeași tranziție ca tab-urile).
- Explore math (`app/(site)/explore-math/page.tsx`) = PageHead + `<GradeCarousels />` (`components/site/GradeCarousel.tsx`, CSS `.site-car-*` la finalul site.css). Vechile 3 plăci Grade 1–3 au dispărut.
  - Datele SCHOOLS (Elementary 1–5 #ef964e, Middle 6–8 #f43f5e, High 9–12 #38bdf8) și ABOUT (o propoziție pe subiect) sunt SCRISE DE MÂNĂ. Lecțiile: numărul de `part: '` din components/testing/lessons*.tsx; 0 = subiectul folosește lecțiile operațiilor (afișat „+” la total și „the operations' lessons” pe spate). Clasele fără topics = „Coming soon”, nu se întorc. **Când apare un subiect / lecții noi sau o clasă se deschide: actualizează SCHOOLS** (și roadmapScript, grades.ts — ca până acum).
**Cum funcționează caruselul**
- Stare: `pos` (float, poziția caruselului), `flip` (indexul cardului întors), `anim` (tranziție on/off: off cât degetul / trackpad-ul mișcă, on la snap). `go(i)` = snap + anulează flip.
- (it. 921: înlocuit de tambur — vezi iterația 921; mai jos varianta veche) Geometrie per card: o = i − pos, a = |o|; `translateX(o·step) translateZ(−a·190) rotateX(−4°) (it. 920; era −12°) rotateY(−o·(wide?34:42) + flip?180)`. step = w·(wide?1:0.62), w = min(330, 84vw) (it. 920); wide = innerWidth ≥ 900 (arc larg, până la 3 carduri pe o parte, lim 3.5; altfel 2.5). Înălțime card: 390px (440 sub 360px lățime, it. 920); ecran scund (innerHeight < 500, telefon landscape) 240px + clasa `.site-car-short` (tipografie strânsă, fără hint). Stage = h + 50, perspective 900px.
- Grosimea (domino): fețele la translateZ(±13px) (spatele rotateY(180) translateZ(13px)); muchia = `rimSlabs(W,H)`: conturul dreptunghiului rotunjit (R 18) tăiat în plăci — laturile întregi, fiecare colț 8 bucăți — fiecare placă `translate(...) rotateZ(θ) rotateX(90deg)`, T 26px, luminată după direcție (`--lit` = 0.62 + 0.4·cosθ + 0.12·sinθ: sus luminos, jos închis). Așa muchia urmează colțurile la rotire (cu 4 plăci drepte rămâneau goluri / muchie dreaptă — it. 917).
- **Tamburul (it. 921)**: transform-urile cardurilor / benzilor / plăcilor le scrie `paint()` direct (React randează doar structura, fără transform în JSX — altfel un re-render le-ar suprascrie). Fața din față e de 9 ori în DOM (benzi): la un card nou, schimbi conținutul într-un singur loc (funcția front).
- **NU pune opacity / filter pe .site-car-card** — turtesc preserve-3d (cardul devine plat). Opacitatea (`--op`) și luminozitatea (`--br`) sunt variabile pe card, aplicate pe .site-car-face și .site-car-rim.
- Întoarcerea: 0.95s cubic-bezier(.45,.05,.25,1) — lentă la mijloc, ca să se vadă profilul gros.
- Intrări: drag cu pointer (prag 6px, apoi setPointerCapture în try — evenimentele sintetice n-au pointer activ; la ridicare snap ±1 dacă |Δ| > 0.15); trackpad = `wheel` cu deltaX > deltaY, listener NE-pasiv (preventDefault, altfel browserul face back/forward), snap după 140ms; ← → pe stage; clic pe card lateral = go(i); clic pe cardul din față = flip. `moved.current` blochează clicul de după un drag. Stage-ul are `data-no-swipe` — altfel useSwipeTabs schimbă tabul la o glisare pe carusel.
- Butoanele (it. 918): SUB carusel în `.site-car-nav` (◀ buline ▶), pe toate ecranele — pe carduri stricau animația. Rotunde 50px (44 sub 40rem), turcoaz radial în relief, bază #04363c, chevron gros (stroke 9) cu gradientul `#site-car-chev` (teal-negru, definit o dată în GradeCarousels). Push: translateY(4px) + umbre strânse; hover discret (−1px, scale 1.03, brightness 1.1, săgeata 1px în direcția ei) — Julian: FĂRĂ glow, hover mic.
**Verificat**: desktop 1456×828, tabletă 768×1024, telefon 375×812 și 844×390 — nicio față cu overflow (măsurat scrollHeight > clientHeight pe toate .site-car-face), excepție: spatele clasei a 7-a pe landscape (~11px, se derulează).
**Atenție la teste**: după o schimbare în GradeCarousel, HMR păstrează starea (h/w vechi) — mergi pe alt tab și înapoi (refresh pe un tab ≠ Home duce la Home). Emularea de viewport nu trimite mereu `resize`: `dispatchEvent(new Event('resize'))`. Machetele: artifact f8ed0a5a (ultima versiune = ce e în cod, plus panoul de culori A–D pentru săgeți).

**Iterații 926–940 (19 Dec 2026) — Explore math + Roadmap:**
- Explore math: `useFocusedSchool` (GradeCarousel.tsx) — pătratul școlii aflate sub header pulsează (`.site-car-sw-on`, `siteSwPulse` 3.75s); padding jos calculat ca titlul High să ajungă la gradațiile 3–4 ale echerului din fundal (efect, nu prop în JSX — un re-render îl ștergea). Sign in: hint/eroare mai jos și mai mare pe desktop, glow `.site-btn` mai slab.
- Roadmap: clasa aleasă `.gr.on` „tungsten” cu aură mică; rândul brand `.brand/.bw/.bd` ca pe Home; „Choose a grade.” (`.hint.gh`, setHint) deasupra claselor.
- Fundal (SVG data-URL în `.rm::before`, viewBox 1200×900): formule noi (cos², (a+b)², ∫eˣdx, formula de gradul 2 cu radical desenat cu overline, C=2πr, ∫₀¹x²dx=⅓ cu limitele pe axa lui ∫, lim(1+1/n)ⁿ=e); plusul din dreapta jos → piramidă cu axe x/y/z (muchii ascunse punctate, perpendiculara din piciorul înălțimii pe latura din dreapta + apotema). Editează-l decodând URL-ul cu python (urllib.parse), nu de mână.
- `.rm-deco` (roadmapScript, drawRoad + placeCards): A=½·b·h, 2³=8, π≈3.14159, e≈2.71828 poziționate față de cardul din mijloc (π și e simetrice); dispar la alegerea școlii (`.rm-picked`); ascunse sub 1100px (pe tabletă se suprapuneau cu fundalul).
- Elementary: cercul plat de reveal a fost înlocuit — clasele coboară 3D pe rând, „balama” sus (rotateX −95°, 140 ms între ele; plat pe telefon).
- Carusel (it. 941–942): hint-ul „Tap the card to turn it over” / „tap to turn back” — iconița și cuvintele într-un `.site-car-hk` nowrap (textul cădea sub iconiță); sub 360px font 10.5px, iconiță 20×16. Glitch-ul de text la așezarea cardului: `bendP` folosea translateZ(−W/φ)…translateZ(W/φ) — la φ→0 raza de zeci de mii de px dădea erori de float și un salt la φ<0.004. Acum formă exactă `translate3d(x,0,z) rotateY(θ)` (θ=uφ/W, cu sinθ/θ și (1−cosθ)/θ), continuă până la 0. Easing-ul tamburului a rămas cel vechi (încercat mai lent la început — Julian a cerut revenirea).

### R3 — Aspectul butoanelor și al ferestrelor (it. 885–889, 17 Dec 2026)
- Ferestre (Upload, Export PDF, confirmări): butonul principal DIALOG_YES_SOFT (verde, dungi laterale stinse), renunțarea DIALOG_CANCEL zmeuriu #6e3142 (testUi); rândul de butoane la ~36–40 px de ce e deasupra; Export: comutatorul + butoanele la 11 px de dreapta și de jos.
- Butoanele de acțiune (Explain to Me, New Numbers, Stop, All steps): PageStyles.css .mx-act / .mx-allsteps — culoare închisă + gradient + luciu, text alb metalic gravat; All steps cât Explain to Me în casetă.
- Lecție: mostrele de butoane în vizualizator ies fără culoare (el își pune stilul pe <button>) — probele se fac pe ecranul aplicației (stiluri puse din JS pentru captură, apoi reîncărcare) sau în cod.

### R2 — Controalele aliniate la caseta Explain to Me (it. 880, 17 Dec 2026)
- Regula (Julian): controalele de sub / lângă caseta cu Explain to Me · New Numbers · Stop au marginile ei — stânga la stânga, dreapta la dreapta — pe telefon vertical în toate operațiile, și în coloana din stânga pe tabletă / desktop.
- Unde: components/explorer/alignToBand.ts (useAlignToBand / BandWide — după caseta [data-band-col]); ControlsColumn: grila `phone:portrait:w-[calc(100%+0.375rem)]! -ml-[0.1875rem]`, caseta `phone:portrait:min-w-[calc(100%+0.375rem)]` (fără translate); MathExplorer .steps-scroll `phone:portrait:-ml/pl-[0.3125rem]`; LinesBoard: rândul compact (bandRowRef) doar pe telefon vertical.
- Capcane găsite: getBoundingClientRect în timpul alunecării (data-enter) — scade translate-urile; părinte display: contents — măsoară poziția proprie fără margini; roțile m / b sunt desenate peste locuri (overlay scalat, mai lat cu ~5 px) — măsurate față de locul lor; o margine care dă lățime proprie face bucla de lățire (graficul +3 px, scroll 1 px).

### R1 — Sclipirea panourilor Learn / Explain / Explore pe telefon (it. 842–877, 17 Dec 2026)
- Simptomul: pe pagina de start, la apăsarea Learn / Explain / Explore, cardul vine animat din două jumătăți; pe
  telefonul lui Julian (Samsung S26 Ultra, Chrome, ținut VERTICAL) apărea o sclipire scurtă — emblema din fundal (√, ∞,
  ∫, graficul, parabola, cercul mare) desenată peste card un cadru, mai ales la baza cardului; uneori taburile clipeau.
  În emulator (Claude) nu s-a văzut NICIODATĂ; pe telefonul culcat, tabletă, desktop nu apărea.
- Cauza: stratul emblemei (.site-logo-full, fix pe tot ecranul) cu `filter: drop-shadow(24px)` (glow-ul) + mask +
  will-change. Chrome pe Android ține asta ca strat scump în placa grafică; orice strat creat / scos (copiile jumătăților
  din animație) îl făcea să recompună ecranul și, un cadru, emblema ieșea peste card. Agravant: emblema la z-index negativ
  (−10) în .site-bg (relative isolate) — problemă cunoscută la Chrome.
- Soluția: (1) fără glow pe telefonul vertical — site.css: `@media (width < 48rem) and (orientation: portrait)
  { .site-logo-full… { filter: none } }` (it. 875; diferența vizuală aproape zero, emblema e la 20%); (2) emblema la
  z-0 și conținutul la `relative z-[1]` în SiteShell.tsx, fără z-index negativ (it. 873).
- Animațiile finale (GradeChips.tsx, useLayoutEffect cu `parts`): Learn — jumătăți stânga/dreapta de la margini spre
  centru; Explain — din centru spre margini (sus +25%, jos −25%) (876); Explore — pe telefon două jumătăți DREPTE pe 45°
  (dreapta din dreapta-sus, stânga din stânga-jos); pe tabletă / desktop tăietura pe diagonală cu ferestre rotite. Pe
  telefon ferestrele rotite (diagonala adevărată) sclipesc la baza cardului (877) — NU le folosi pe telefon. La
  întâlnire: 25 ms → panoul real întreg sub ele → 75 ms → jumătățile scoase.
- (it. 897) Același tip de sclipire la ieșirea din Sign in: filter: blur pe .site-bg și backdrop-blur pe Working — scoase.
- (it. 898–901, confirmat de Julian pe telefon) Sign in și Log out fără sclipire. Rețeta pentru orice trecere între pagini: un văl opac în <body> (supraviețuiește schimbării de pagină) acoperă tot; pagina veche NU se stinge ea însăși (fără opacity/filter pe straturi grele); după ce pagina nouă există, animațiile ei de intrare sunt terminate (`finish()`, nu cele infinite), 2 cadre + 250 ms ca straturile grele să fie desenate, abia apoi vălul se ridică. Fără backdrop-filter pe văl. Atenție la keyframes: prima valoare trebuie să fie exact starea curentă (0.85 vs 0.9 a dat o luminare).
- Testarea pe telefon: serverul local la http://<IP Mac>:3000 (allowedDevOrigins în next.config.ts; PBKDF2 în JS când lipsește crypto.subtle). Altfel telefonul vede site-ul publicat, adică ultimul push.
- Ce NU a ajutat (nu repeta): oprirea / pauza animației din fundal (848, 850, 863, 868, 870), fade pe tot cadrul (843 —
  taburile clipeau), panoul într-o bucată (845), buffer / card negru dedesubt (855 — mai rău), wipe (853 — mai rău),
  jumătăți invizibile păstrate (866 — taburile clipeau tare), oprirea la 95% / 1.5 px / 0.5 px (856–861), opacitate pe
  tot drumul (871), animație inversă (872).
- Cum am găsit-o: teste de izolare ?gc=… pe adresă, rulate de Julian pe telefon (nofilter și nomask au vindecat) +
  căutare pe net („Chrome Android fixed layer filter flicker”, z-index negativ). Lecția: pentru o sclipire care apare
  doar pe telefonul real, izolează straturile scumpe (filter, mask, backdrop, will-change, z-index negativ) cu
  parametri de test, înainte de a umbla la animație; caută pe net devreme.

## Decisions (still valid — don't change without being asked)
- (17 Dec 2026, Julian) Comutatoare (Colour | Grey etc.): fără hover pe opțiunea deja aleasă — hover doar pe cea care se poate alege.
- (12 Dec 2026, it. 676–698) Site: Sign in / Sign up fields with realistic icons (FieldIcon: cyan user, gold horizontal key), hover 0.325 s, icon rises 8% and darkens ×0.77. Site tabs with icons (TabIcon: house / bulb / compass / envelope; silver when not chosen, the tab's palette when chosen; text of the chosen tab in the icon's gradient). Tab colours: Home #00cccc, What we do #b30047, Explore math #009900, Contact us #66b2ff. Title "Math Explorer" in cyan chrome (.site-title-in), "h" and "p" with gently arced strokes and a #b30047 3D foot (TitleArc). Tagline 0.93rem silver-cyan with bead dots. Phone drums grow 30%; every count drum turns with a finger. Roadmap stations: "1st Grade" + "Explore".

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
- **(12 Dec 2026, after it. 698) State:** branch `main` only (+ `main-backup`); `grade-topics` merged and deleted; all committed (1b7e7b4 = it. 698), NOT pushed yet (Julian pushes).
- **To fix (offered, Julian didn't answer yet):** the home title's h1 textContent reads "MathExplorerhhhhhhpppppp" — TitleArc's SVG <text> copies (portal into the h1). Move the SVGs out of the h1 (portal to its parent, positioned the same) or draw the copies as paths, so the h1 text stays "Math Explorer". Nothing visible changes.
- Decimal places (N1 / N2 Decimals) are − / + buttons, not drums; Julian asked about "drums for decimals" (it. 697) — offered to make them drums, no answer yet.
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

### 955 — Volume's badge: a drawn sphere
- Julian (mock-ups in chat): the Volume sign (◉ looked like a thick black dot, differs per device font) → an SVG sphere tilted 30°: outline + equator + meridian, front solid, back dotted thin, no fill, in the badge's ink (black on grade 8's red, like x △ f ∩).
- Kept '⬡' as the data key (roadmapScript T[8], GradeCarousel SCHOOLS, registry); drawn as SVG by `SPHERE` + frac() in roadmapScript (centerSign skips `.sph`) and `Sign` in GradeCarousel (chips + back of the card). registry's icon isn't shown anywhere.
- Checked: Explore math carousel, 8th grade card (chip). Carousel checked 375×812, 768×1024, 844×390, 1440×900 (sign inside its chip, no overflow). Roadmap not checked (signed out in the pane).

### 952 — Volume: cube & pyramid, build animations, radicals
- Volume now has 5 tabs: Cylinder, Cone, Sphere, Cube (#a78bfa), Pyramid (#e6b85c, square base). Ex. n/6 (5 = cube, 6 = pyramid).
- VolSpin draws polyhedra for t 3–4 (faces, hidden edges dashed, green #70DB70 Pythagoras triangle). Cube start turn X24° Y34° (`turnStart`); "Back to the start" goes there.
- volPlay.tsx `VolBuild`: "How it is built" ways per shape, ▶ Build it / Stop, Voice + words / Words only / Voice only; every spoken word is highlighted (onboundary + timer fallback); the next step waits for both the animation and the voice.
- volBuild.tsx `BuildStrip`: 3 static frames per shape, used on the first lesson page of each shape (lessons PDF).
- Radicals step by step (`rootLines`): √72 = √(36·2) = √36·√2 = √(6²)·√2 = 6·√2 ≈ 6·1.414 ≈ 8.49; "No square inside n" when nothing to pull out.
- Lessons: vo9 The cube, vo10 The pyramid (10 lessons, PDF 35 pages, 0 outside). Tests: kinds cube, pyramid, slant.
- Board 40% bigger on desktop/tablet; new spin/top/side icons; PDF label sizes (`lr`), h on the left for flat shapes.
- Checked: 320, 375, 844×390, 768×1024, 1024×768, 1440×900 — all 5 tabs, 0 overflow, gap ≥13px (9 in landscape).
- Pyramid start turn X8.92° Y-30.26° — read exactly (React state) from Julian's turn in the app; "Back to the start" goes there.
- `radText` (pyGeo): plain answer strings (Pythagoras test answers, PDF answer pages) draw √25 / √(9 + 16) with `Rad`. Balloon prose keeps words ("the square root of 25") — Rad inside markSaid text breaks the voice.
- Volume tabs (it. 953, mock-volume-tabs.html): the picked one comes forward on a soft arc (`voTabArc` in PageStyles.css, 1.2 s), rounder (1.1rem), flat tint of its colour (no bright top), stepped shadows with little blur; the others stay tilted.
- The Volume line's box (`box3`): taller and wider, raised 3D in the shape's colour, sharp shadows.
- Phone / tablet portrait (VolSpinControls `!wide`): the four view buttons in 2 equal columns, bigger; "Spin around:" on its own line, then Y / X / Z in 3 equal columns ("Z (to you)" on a phone, X bigger); "How it is built:" on its own line.
- Home Learn / Explain / Explore panels (GradeChips, mock-home-biscuit.html): each part is a biscuit slab — a window + a thick edge (rotateX 90 strip along the cut) in a preserve-3d slab hinged on the cut. Keyframes sampled (25, linear): slide eased in-out, the second part on an arc (its cross share eases out sooner), tilt 62° → 0 by 80% (flat before they touch), the edge fades out by 80%. Duration ms × 1.3. Phone Explore keeps straight halves. Checked 375 px: no page widening, clean finish.
- Fix (Julian: flicker / background back on phones after the biscuit 3D): as in it. 783–788 — each layer its own from the start (will-change, backface hidden); no fade on the windows (a see-through layer inside the moving one); the slab ends FLAT (2D translate from 80%, transform none at the end) so the swap with the real panel has no resampling flash; on a phone (onPhone) the slab is flat (no preserve-3d), its edge a flat strip on the far side of the cut whose scaleY = |sin tilt|. Desktop keeps the real 3D edge. To be checked on a real phone by Julian.
- Fix 2 (still flickering on his phone — Chrome / Firefox): on a phone NOTHING 3D any more — no perspective on the stage, no rotate3d: the tilt drawn in 2D (rotate(cut) scaleY(cos tilt) rotate(−cut), about the hinge), the edge a flat strip. Only 2D moves, like the version that never flickered. Desktop keeps the real 3D. Julian tests on Chrome / Firefox (not Safari).
- Fix 2 confirmed by Julian (no flicker). Then more 3D: tilt 74° (was 62), phone adds skewX along the cut = side·18°·sin(tilt) (still 2D), edge thicker (×1.6 phone, ×1.2 desktop).
- The stronger tilt brought the phone flicker back (skew / 74° squeeze, both still 2D) — the phone is back exactly at 1cda249 (62°, no skew, edge ×1); desktop keeps 74° and edge ×1.2. Any more phone 3D: one change at a time, Julian checks each.
- Explain's halves now come TOWARD each other (Julian: the middle-out way looked odd): the top half from above (from [0, −30]), tipped, coming down; the bottom half from below ([0, 30]), tipped the other way, coming up — like Learn's, up and down. Learn and Explore unchanged; phones still 2D only.
- Explain and Explore come from 60% less far (from ±12 instead of ±30; Learn unchanged).
- Fix 3 (a random glitch again on Learn / Explore on his phone): not a bigger z (it. 874: the size of z-index doesn't matter) — too many layers: each part had 3 on a phone (a panel-sized slab + the window + the edge). Now a phone has ONE layer per part again: the window itself moves and tips about the hinge, the edge a plain child inside it on the part along the cut. Checked 375 px: 2 layers in the frame, 0 3D, clean finish. The emblem's no-glow (portrait) and no negative z (it. 873–875) are still in place.
- Fix 4 (glitch only on Learn and Explore — the halves coming SIDEWAYS; Explain fine): on a phone a half never goes past the screen's side — its dx is limited to the room beside the panel + what the tilt pulls its outer edge in (w·(1−cos)). Checked frame by frame at 375: halves within 1…374 px. Phone side moves shorter; desktop unchanged (cf. it. 855).
- Fix 3 and 4 ROLLED BACK (Julian: the glitch on Learn / Explore came with them and stayed): GradeChips is again the code of 40c3684 (confirmed no flicker: slab + window + edge, 2D on a phone), only with Explain from ±12 (toward each other) and Explore from ±12. Lesson: on his phone, 40c3684's structure works — don't change the layers.
- Volume board bigger on a computer: figH min(806, w·0.64) (was 620 / 0.48), grid 1.7fr / 1fr, figure column up to 990 — the shape ~30% bigger at 1280 / 1440 / 1024×768 (tablet portrait: limited by its width). Formulas break at "=".
- VolSpin drag about the SCREEN's axes (`screenTurn`: Rz(dZ)·Rx(dX)·Ry(dY)·M, read back to X/Y/Z; checked numerically): any position reachable, dragging back undoes. Two fingers: twist (Z) + pinch zoom 1…1.15 (viewBox / zoom).
- Phone (`phoneSel`): under the picture its description (L[0]), then sliders, buttons, How it is built + voice; the formulas after. Tablet / desktop order unchanged.
- Checked: 320 / 375 / 844×390 / 768×1024 / 1024×768 / 1280×800 / 1440×900 — Cylinder and Pyramid: 0 overflow.
- Volume, it. 953 cont.: formulas one line each on desk/tablet (grid 1.1fr / 1fr, fonts 1.1 / 1.3rem, 1 / 1.15 at w<1150, 0.95 / 1 at w<1000; radical chain split in two short lines; the green labels drawn with `radText`); figure height measured to fit the scrolling area (`figMax`: clientHeight − the rest of the board, rest = board − the picture/formula row), board 12 px under the Explain to Me band (desk:pt-[26px]) — no scroll at 1920/1440/1280 (1366×768 Cube 30 px; 1024×768 stacked, scrolls).
- Tabs smaller (active scale 1.04, desk 0.85rem); wide buttons py 4.75px, icons 21; MathExplorer header z-20 (the board went over the band); GROUP_BOX opaque #1f2026.
- Tab change animation: shape spin (half a turn, 1.5 s, ease in-out) / rise / page-turn (1.3 s), picked at random; formula lines like a carousel — voLineIn (x, rotate, scale) + voLineUp (y) on different easings = one smooth curve, no overshoot, 0.13 s apart; build chips voChipIn from above. Phone: 2D only. Formula room keeps the tallest height seen (tall / low / stacked only).
- Formula lines, final: all as one block (the last two later, `lineDelay`), 1.4 s, soft start; three ways at random — round the right corner (38 px in, squeezed, vaulting up), its mirror from the left, or down from the top edge (30 px, no higher than the tabs) — the formula panel clipped on that side; `pickFresh`: never the same way as this tab last time nor the one just played (figure ways too).
- Checked 320 / 375 / 844×390 / 768×1024 / 1024×768 / 1280×800 / 1440×900 / 1920×1080, all 5 tabs: 0 overflow, no NaN, page width OK; no scroll from 1280×800 up (768×1024 and 1024×768 scroll, stacked).
- "Example n of 6" (which Explain to Me example) moved from the right of the tab row to right UNDER the picked tab, as a child of the tab (absolute, top-full) — it comes exactly with the tab's arc, no fade of its own; "Ex. n of 6" on phone / low. Tab row gap-y-5 pb-4 for it.
- Phone 4-button grid: nowrap, 0.64rem under 350 px (Back to the start no longer wraps at 320).
- Checked 320 / 360 / 375 / 414 / 844×390 / 768×1024 / 1024×768 / 1280×800 / 1440×900, all 5 tabs: 0 overflow, the label over no other button, no control buttons overlapping, page width OK.
- Refactor it. 954 (Julian: everything must look and work exactly as before): (1) claude-tools/.prev out of git (kept on disk, .gitignore); (2) the boards fetched on demand — registry `B` + React.lazy for every board but AddSub / Multiplication / Division (they stay in the page: the page opens on them and FitBoard measures them as they mount); the opening topic's board fetched at once at module load (`preloadBoard`, from ?op= / mx-grade-op), all the rest on idle with the tests / lessons / tour (`preloadBoards` in MathExplorer `preload`); the board wrapped in <Suspense fallback={null}>. Dev explorer/page.js 8.5 MB → 4.75 MB. Checked: 14 lazy topics + division at 1440 and 375, board position / width identical to before (heights differ only with the random numbers). A production build can't run in this sandbox (no Linux SWC).
- Refactor it. 954, steps 3–4: (3) Slope & Lines' geometry, scales, label placer, plans and small text pieces moved as they were to `operations/lines/linesGeo.tsx` (NX / NY stay live: setScale lives there; lastMode / lastBig / lastDec stay in LinesBoard, which assigns them) — LinesBoard 1,258 → 1,109 lines; (4) components/testing regrouped: `lessons/` (lessons*, lessonExamples, lessonCount), `model/` (the topic *Model files, beside make / choices / tests), `pics/` (*Pics, lessonPics, linePics), `pdf/` (ExportPdf, TestPdf, pdfDemo); every import rewritten by a script (relative and @/ paths), git mv (history kept). Lint 21 → 19 warnings.
- Final check after the refactor: all 18 topics at 768×1024, 1024×768, 844×390 (plus 1440 / 375 for the lazy ones before) — boards load and lay out as before, page never wider; Lessons + PDF (Equations 13 pages, Volume 33 pages, pictures drawn, no NaN), Testing opens.
- mock-tagline-biscuit.html: a header-words biscuit idea Julian liked — kept as a mock only.
- Roadmap (after login) on a phone / narrow tablet: the stacked school cards 22.5 px apart (their 18 px 3D edge + 4.5 px clear; 12 px let the edge sit on the next card).
- Roadmap, a grade picked on a phone: the page goes up until the grade card's lower part shows under the sticky crumbs bar (its bottom 40 px below the bar as measured before the header shrinks — ~80 px in practice), the first topic right under it, whole; the school card off the top. Desk keeps scrollIntoView nearest.
- Home Learn / Explain / Explore chips on a phone (`phone:` variant): the outer two moved out 5.5 units (`GAP`, names with `GAP_NAME`), the blurred seam hidden — measured 3.1 px clear between the borders (2.5 was eaten by the 2.6 borders); desk keeps them joined.
- `Rad` (pyGeo): the √ hook is a stretched wrapper with the SVG filling it (non-scaling stroke) — it covers the whole height of what is under it (√(4²), √(16·2)), everywhere.
- VolBuild uses the app's voice: VoiceControls (🔊, Aa, ▾ voices), voiceSay + useVoiceProg for the green word; no own select.
- X/Y/Z degrees sit ~6px from their slider (text-left, -ml-0.5), wider columns between the groups.

### Iterația 701 — Roadmap: aceeași regulă la clase; „‹ All grades”; rândul cu calea fix sus (commit bb7d2ad)
- pickGrade: clasele nealese `.away`. Telefon: se estompează / încețoșează / micșorează (380 ms), apoi `.gone`, iar clasa aleasă alunecă la locul nou (FLIP 420 ms), temele intră sub ea. Desktop / tabletă lată: rămân, estompate (filter opacity .35 blur 1px grayscale, scale .95), apăsabile.
- Butonul din rândul cu calea: „‹ All grades” când e aleasă o clasă (→ pickSchool(school), toate clasele înapoi), „‹ All schools” când e aleasă doar școala (→ reset).
- Rândul cu calea (.crumbs) e sticky sus (fundal estompat), ca butonul de întoarcere să fie mereu la vedere când telefonul derulează la teme; .rm overflow-x: clip (era hidden — făcea din .rm un container de derulare și sticky nu mergea). Calea pe un rând (.path, ellipsis); pe ≤480px „Roadmap ›” ascuns după ce e aleasă o școală.
- Reparat: clasa aleasă nu mai primea `.on` din it. 698 (comparația cu textul „3” — acum e „3rd Grade”); acum după `data-g`.
- Temele sunt ultimul nivel (o temă deschide aplicația), deci nimic de retras acolo.

### Iterația 702 — butoanele din antet de aceeași mărime (commit bb7d2ad)
- globals.css (la final): discul de la admin (cu inelul de 1,5px socotit), plăcuța Log out și plăcuța Roadmap = înălțimea butonului „‹ 1st Grade”: 36px desktop / tabletă (disc 33 + inel), 30px telefon (disc 27 + inel); iconițe 21 / 17px, inițiala 1.05 / 0.9rem. .mx-logout / .mx-roadmap fără padding propriu → aceleași distanțe (gap-ul containerului: 16px în aplicație, 12px pe Roadmap; telefon 8px). Telefon în portret: doar iconițele (și numele userului ascuns). Măsurat: desktop aplicație și Roadmap, 375×812, 740×360 — toate centrate pe aceeași linie, fără derulare orizontală.

### Iterația 703 — Slope & Lines: Lessons, etapa 1 (Learn la toate cele 15 lecții) (commit bb7d2ad)
- Plan aprobat de Julian (12 Dec): Lessons (Learn + Show me + Try it), Testing, How to use pentru Lessons / Testing — pe etape: 1) Learn ✔, 2) Show me + Try it, 3) Testing, 4) turul How to use.
- components/testing/linePics.tsx (nou): LineGraph (axe, grilă, linii care se desenează singure, puncte care apar, b, scara „1 la dreapta, m în sus”, run / rise, ghidaje punctate; etichetele puse prin placer — nu stau niciodată peste linii, puncte, numerele axelor sau alte etichete; ce nu încape e trecut în data-miss), XYTable, Eq (y = mx + b colorat), Mb / Bb / Rb, culorile LC (ca pe tablă).
- components/testing/lessonsLines.tsx (nou): LINE_LESSONS — Basic: l1 graficul și punctul (x, y), l2 b, l3 m (scara), l4 desenezi y = mx + b (4 trepte), l5 citești m și b (rise ÷ run), l6 pante mai abrupte, l7 prin 0 (y = mx, proporțional), l8 din tabel, l9 taxiul (m și b în viața reală), l10 e punctul pe linie?; Advanced: l11 panta fracție (1/2), l12 y pentru orice x, l13 panta din două puncte, l14 panta 0 (și linia verticală), l15 panta negativă. Doar Learn (fără `examples`: Show me / Try it în etapa 2).
- Lessons.tsx: lessonsOf('lines'), textul de intro, lessonsTour.advanced. MathExplorer: comutatorul de moduri nu mai e blocat pe Slope & Lines; Testing ignorat încă pentru lines (changeMode); LessonsView fără „coming soon” pentru lines.
- Verificat în panou: toate cele 15 lecții, fiecare pagină — nicio etichetă peste alta / peste un punct / în afara graficului.

### Iterația 704 — Slope & Lines: Show me, Try it, Testing, How to use (etapele 2–4) (commit bb7d2ad)
- components/testing/lineModel.tsx (nou): makeLine(kind, rng, lv) → întrebări de forma ProbQ (ask cu [data-ask], pic, ans num / frac / choice, answer, steps, answerStep). Tipuri: point, b, m, draw, steep (A / B), origin, table, taxi, onLine (Yes / No), frac (m ca fracție), yAt, two, flat, neg. LINE_LEVELS: Beginner / Medium / Advanced / Pro.
- probTry.tsx generalizat (Maker, Level, TestStore): makeRound / probShowPages / ProbTry / ProbTest primesc `make`, `levels`, `store` (implicit cele ale probabilităților, neschimbate). Answer: „about” doar când ans.about (predicția de la probabilități). testStore: LINE_STORE (chei proprii math-explorer-lines-*; testul neterminat se salvează, dar nu e oferit la redeschidere ca la probabilități).
- Lecțiile lines: `examples: [], line: [...]` → Show me (exemple rezolvate ca pagini Learn) și Try it (3 exerciții), prin ramura def.prob || def.line din Lesson. ProbTestFrame({ op }) — pentru 'lines' cu makeLine / LINE_LEVELS / LINE_STORE. MathExplorer: testOp exclude 'lines'; scoase restricțiile vechi ale lui lines (changeMode, fromTest, fromLessons).
- How to use: linesStops — oprirea Read graph arată și comutatorul Decimal (pornit / oprit). Turul Lessons e cel general (lessonStops): tryAt 4 (lecția 5), tryWord 'box' pentru lines.
- ProbTest primește `hint` (textul de sub „A test of 10 questions”); lines: „Type each answer as a number: a whole number, or a fraction (top over bottom) when it needs one.”
- Verificat în pane: toate 15 lecțiile (Learn, Show me, Try it) fără etichete pierdute / suprapuneri; Testing Pro rulat cap-coadă (fracții, Yes / No, rezultate, Last results); telefon 375×812 fără scroll orizontal. tsc curat, eslint 0 erori.

### Iterația 705 — Roadmap: un clic pe școala / clasa deja aleasă nu face nimic
- roadmapScript.ts: onclick pe .school → doar dacă school !== s.id; pe .gr → doar dacă grade !== g. Înapoi se merge numai cu „‹ All schools” / „‹ All grades” (și breadcrumb-ul, neschimbat).
- roadmap.css: .school.on / .gr.on cursor:default; hover-ul (ridicarea) doar pe :not(.on).

### Iterația 706 — Log out / alt mod / altă operație: întreabă și la Show me how de la Probability și Slope & Lines
- ProbTest raportează prin onRun și `show` (phase === 'show'). MathExplorer: probShow = testing && !testOp && probRun.show → LogoutCtx { kind: 'demo' } („Show me how will stop…”, totul pe pauză), guardLeave / guardBack, backFromFrame, changeMode, fromTest întreabă. LeaveTestDialog primește `demo` (fereastra „Do you want to exit this window?”).
- Verificat în pane (Probability): Log out → „Log out now? PAUSED Show me how will stop…”, Autoplay stă pe loc; No → continuă; Back to Learning și comutatorul de mod întreabă; Yes → Learning.
- Situațiile acoperite acum de Log out: explicație, test (toate operațiile), Show me how (toate), lecție deschisă, tur How to use.

### Iterația 707 — Back (browser / telefon) urcă pe breadcrumb; întreabă numai pe pagina operației
- Regula (Julian): Back = pasul anterior din breadcrumb. Pagina operației (Learning / Lessons / Testing) → clasa ei pe Roadmap; Roadmap: clasă → școală → toate școlile; acolo Back e al browserului. Se întreabă numai pe pagina operației, numai dacă rulează ceva (logoutCtx: explicație, test, Show me how, lecție, tur) — fereastra „Back to the Roadmap?”; „Yes” → clasa pe Roadmap. Pe Roadmap nu se întreabă nimic.
- explorer/roadmapBack.tsx (nou): RoadmapBack (o singură dată în MathExplorer) — o intrare în plus în istoric (mxGuard); popstate → întreabă / pleacă. askRoadmap(): butonul „‹ 7th Grade” / Roadmap (RoadmapButton) trece prin același loc. Deschisă din Roadmap (sessionStorage mx-from-roadmap, preluat o dată în state-ul intrării: mxFrom) → history.go(−1 / −2) înapoi pe intrarea Roadmap-ului; altfel intrarea aplicației devine /roadmap (router.replace).
- roadmapScript.ts: rmGuard — o intrare în plus cât e aleasă o școală / clasă; popstate urcă un nivel; „‹ All schools” la nivelul 0 o ia înapoi. onOpen(…, replace): din intrarea rmGuard aplicația o înlocuiește (router.replace).
- MathExplorer: useLeaveGuards(guardLeave, false) — vechiul Back din test (LeaveTestDialog) scos; guardBack scos. logoutText(c, doing): „If you go back to the Roadmap now, this test stops…”.
- Verificat în pane: Roadmap clasă → școală → toate; explicație / test / lecție + Back → întreabă, No rămâne (rulează), Yes → Roadmap pe clasă; nimic pornit → direct; butonul Roadmap; după reload; adresă tastată → /roadmap.

### Iterația 708 — cheia din câmpul Password cu 17% mai mică
- site.css .site-ic-key: 1.72×0.86rem → 1.43×0.71rem, left 0.62 → 0.77rem (centrul rămâne sub cel al persoanei din Username). Se aplică peste tot unde e câmp de parolă (Sign in, Create an account). Verificat: cheia 22.9×11.4 px, centrul la 0.3 px de cel al persoanei.

### Iterația 709 — pagina de Sign in: Grade 1 · 2 · 3 → Learn · Explain · Explore
- GradeChips.tsx: aceleași trei butoane (culori, animații, ✕, clic în afară, butonul de jos), alt conținut: TABS (rows, tagsLabel / tags, exampleLabel / example, start). Learn: lecțiile (Learn / Show me / Try it, Basic / Advanced), etichete toate operațiile (+ Slope & Lines #a78bfa); Explain: Explain to Me; Explore: Roadmap (școlile în culorile lor) + Testing. Butoane: Start learning / explaining / exploring (logat → Roadmap; nu → mâna spre Sign in).
- Spațiul de deasupra butonului 0.75 → 1.5rem (h-6). Butonul pe aceeași linie în toate trei (419.4 px de sus); titlul și ✕ în afara zonei care se derulează (din it. 601).
- Rămas: textul de sub titlu spune încă „for grades 1 to 3” (propus: „from 1st grade to high school”, neaprobat încă).

### Iterația 710 — butoanele Start learning / explaining / exploring: același spațiu stânga-dreapta
- site.css .site-start: lățimea fixă 7rem (Start explaining nu mai încăpea) → lățimea după text, padding 0 1.1rem; înălțimea 1.875rem; textul centrat. Măsurat pe desktop, telefon 375×812 și tabletă 768×1024: toate trei 17.6 px stânga = dreapta, 30 px înălțime, 3.6 px sus = jos; fără scroll orizontal.

### Iterația 711 — butoanele Start …: spațiul stânga / dreapta la jumătate
- site.css .site-start padding 0 1.1rem → 0 0.55rem: 8.8 px stânga = dreapta la toate trei (lățimi 119 / 135 / 128 px), înălțimea 30 px. Aceeași regulă CSS pe desktop, tabletă, telefon.

### Iterația 712 — butoanele Start …: același spațiu pe toate cele 4 laturi
- site.css .site-start: height auto, padding 0.55rem (toate laturile); span line-height 1. Măsurat pe desktop, telefon 375×812, tabletă 768×1024: toate trei 8.8 px stânga = dreapta = sus = jos, înălțimea 32.8 px (era 30), lățimi 119 / 135 / 128 px; fără scroll orizontal.

### Iterația 713 — butoanele Start …: spațiul pe toate laturile la jumătate (de probă)
- site.css .site-start padding 0.55 → 0.275rem: 4.4 px pe toate laturile, înălțimea 24 px, lățimi 110 / 126 / 119 px. Julian: de văzut; probabil stânga-dreapta puțin mai mare decât sus-jos.

### Iterația 714 — butoanele Start …: +1.5 px stânga și dreapta
- site.css .site-start padding 0.275rem 0.369rem: 5.9 px stânga = dreapta, 4.4 px sus = jos, înălțimea 24 px, lățimi 113 / 129 / 122 px.

### Iterația 715 — coada lui „g” din Start learning / explaining / exploring era tăiată
- Cauza: textul e pictat cu gradient (background-clip: text) pe o cutie de 1 rând (line-height 1, 15.2 px); coada lui g ajungea la 16.5 px → ultimii ~1.3 px nepictați. Fix: span padding-block 0.2em + margin-block −0.2em (cutia gradientului 21.3 px, butonul neschimbat: 24 px, aceleași lățimi). Măsurat: coada se termină la 19.5 px în cutie (întreagă), la 3.1 px deasupra marginii de jos a butonului, la toate trei.

### Iterația 716 — panoul Learn / Explain / Explore pe telefon: la capătul lui se derulează pagina
- GradeChips.tsx: scos overscroll-contain de pe zona care se derulează în panou (telefon: max 60dvh) → la capăt, derularea trece la pagină (butonul Start … vine în ecran). Titlul și ✕ rămân fixe. Verificat 375×812: panoul 0 → 24 / 24, apoi pagina 300 → 504, butonul jos la 755 / 812 px. Desktop / tabletă: panoul nu se derulează, nimic schimbat.

### Iterația 717 — Roadmap: fiecare școală din direcția ei; Lines: comutatoare la stânga, balonul în grafic, întâi spus apoi arătat
- roadmapScript SCHOOL_ENTER: Elementary din stânga (−90px), Middle pe diagonală din dreapta sus (80, −70), High pe diagonală din dreapta jos (80, 70), scale .94 / .9.
- globals.css .mx-big: justify-content flex-start, textul la stânga (Bigger numbers și Decimal încep la fel, 6 px după comutator).
- balloonPlace: SVG cu data-plot (LinesBoard: marginile PL/PT/PR/PB ca fracții) → balonul în interiorul plotului, unde acoperă cel mai puțin (text / cercuri / [data-keep-clear] = plachetă, puncte de pe [data-curve] = linia și liniile demo), întâi dreapta jos; Pos.nop = fără săgeată. Plot prea mic → plasarea veche. Desktop verificat: 0 suprapuneri pe tot parcursul (doar o clipă cât balonul se lățește la text nou).
- slopeDemo: m = 2 / m = 3 și introducerea: întâi spus (heard), apoi linia crește.
- Tabletă: presetul „tablet” al pane-ului (768×1024) e o fereastră cu mouse, nu o tabletă (pointer fine) → arăta graficul mic lângă butoane. O tabletă reală (touch) merge pe ramura COMPACT: graficul deja sub butoane, 731 px lat. Pentru verificări de tabletă: resize 767×1024 (sub 768 pane-ul emulează touch) + reload. Verificat așa: balonul în plot, nimic acoperit; placheta în ecran. (Pe pane, în modul voice-only cu UA Android, explicația se oprea la un pas — vocea; nu e de la noi.)

### Iterația 718 — Roadmap: breadcrumb în trepte-săgeată; pasul curent nu mai face nimic
- roadmapScript renderCrumbs: seg(label, culoare, act, first, cur). Pașii anteriori = butoane (b.cr, data-act) în culoarea lor (Roadmap #38bdf8, școala / clasa în culoarea școlii), luminați de sus; pasul curent = span.cr.cur (aria-current, întunecat, textul în culoarea lui), fără data-act → apăsat nu face nimic. Fără separatorii „›”.
- roadmap.css: .cr clip-path săgeată spre dreapta, −5px suprapuse, gradient + luciu, umbra pe .path (drop-shadow); .first fără crestătură; hover / active; telefon (≤480px): padding și font mai mici, ca „Elementary School › 5th Grade” să încapă lângă „‹ All grades”. Scoase regulile vechi .crumbs b (culoare, subliniere).
- Verificat: clic pe pasul curent (clasă / școală / Roadmap) → 0 schimbări; clic pe un pas anterior → acolo. Telefon 375: nimic tăiat, fără scroll orizontal.

### Iterația 719 — Roadmap: fără „‹ All schools / All grades”; la început doar cuvântul „Roadmap”
- Julian: butonul de înapoi dubla pasul de dinaintea celui curent. renderCrumbs: nimic ales → span.cr-title „Roadmap” (fără săgeată, nu e buton); școală aleasă → „Roadmap” devine săgeată-buton + școala (curentă); clasă → + clasa (curentă). backBtn nu mai e pus în breadcrumb (rămas doar în cod: pickSchool / cleanup). Pe telefon „Roadmap” nu mai e ascuns (are loc). Back-ul browserului merge tot un pas înapoi (rmGuard).

### Iterația 720 — „șarpele” de pe tab-urile operațiilor cu 30% mai rapid
- OperationTabs: runTabSnake 650 → 455 ms și nuanța tab-ului ales tot 455 ms. Singurele alte tab-uri cu șarpe sunt cele ale paginii de start (SiteTabs, SNAKE_MS 630) — neschimbate, la cererea lui Julian. (useTabSlide din ui/snakeTabs e doar rezerva când nu rulează șarpele — neschimbat.) Verificat: animațiile din bara de tab-uri 455 ms.

### Iterația 721 — antetul pe telefon: spații egale când avatarul e ascuns; titlul lung nu mai intră sub butoane
- Cauza (telefon vertical, titlu lung: SLOPE & LINES, PROBABILITIES): avatarul se ascunde (useHeaderLayout), iar „Take a tour” își ascunde cuvintele, dar cutia lor (grid) rămânea → încă 8px gap înaintea busolei: ‹ 7th → Log out 8px, Log out → busolă 17px. Fix: data-tour-words pe cutie + CSS [data-tour-words]:has([data-tour-label][style*="display: none"]) { display: none }; evenSpacing: fără avatar, golul de referință e ‹ 7th → Log out (scoate și 1px de la bordura transparentă). Butoanele ‹ 7th și Log out s-au mutat 9px spre dreapta. Acum 8 / 8 px.
- Titlul intra sub „‹ 7th” (SLOPE & LINE…): useHeaderLayout îl micșorează doar cât să se termine cu 10px înaintea butoanelor (de două ori, pentru partea fixă din letter-spacing); resetat la fiecare măsurare. SLOPE & LINES 23.7px, PROBABILITIES 22.2px pe 375px; desktop neschimbat (50px).
- Verificat: telefon vertical (Lines, Probability), desktop 16 / 16 px neschimbat.

### Iterația 722 — Slope & Lines: vârfurile săgeților axelor de două ori mai mari
- LinesBoard: vârfurile (polygon) 24 × 24 unități (erau 12), vârful în același loc (X(NX)+56, Y(NY)−56). Telefon / tabletă (zoomable): de două ori, dar minim 12px pe ecran (fs(12)); pe telefon vârful mai spre margine (până la PR−2 / PT−2), ca baza să nu atingă „40” de la capătul axelor. Mărit (lupa) → vârfurile ascunse. x / y mutate puțin, să nu atingă vârfurile.
- Măsurat: desktop 23.4px (era ~11.7), tabletă 767×1024 15px (era ~7.4), telefon orizontal 14.4px, telefon vertical 12px (era ~3.5); nicio suprapunere cu textele, în interiorul graficului; mărit → 0 vârfuri.

### Iterația 723 — demonstrația pantei: „m = 3” (cea mai abruptă) în stânga liniei ei
- Julian avea dreptate pe telefon / tabletă: etichetele (dreapta-jos de linie) sunt mari față de grafic acolo, iar linia m = 2 trecea prin „m = 3” (ex. b = 11). LinesBoard slopeDemo: a treia linie (i ≥ 2) are eticheta la stânga ei, deasupra punctului (textAnchor end), urcată pe linie până are loc la dreapta numerelor axei y; m = 1 și m = 2 rămân în dreapta (nu-și schimbă locul când apare următoarea).
- Verificat în timpul explicației, cu toate trei liniile: telefon 375, tabletă 767×1024, desktop — nicio linie prin vreo etichetă, nicio etichetă peste alta sau peste numerele axelor. (Pentru test: vocea oprită pe telefonul emulat — se bloca așteptând vocea; setările lui Julian puse la loc: voce pornită, doar voce.)

### Iterația 724 — Draw line: linia desenată încet, roșie; punctul de verificare altul decât cele 4, desenat animat
- LinesBoard: C.drawn #f43f5e (roșul lui 7th Grade / Middle School) pentru linia din Draw line, groasă 3.5; LINE_MS 2600 (era 900, cât DRAW_MS); scriptul așteaptă LINE_MS + 700. (Read graph își păstrează linia C.line.)
- planDraw: xc nu mai e 1 sau 2 (peste punctele treptelor): primul întreg după trepte, ~3/5 din drumul până unde linia iese din grafic, cel puțin cu 2 după ultima treaptă (ex. m=2 b=11 → (8, 27); m=5 b=1 → (6, 31)); niciunul dacă linia iese din grafic la ultima treaptă. Eticheta „(x, y)” a lui, galbenă, prin placer (fără suprapuneri).
- Verificarea desenată: întâi spus, apoi linia punctată urcă de la x pe axa x până la linie (1.1 s), apoi merge la stânga până la axa y (1 s), apoi punctul și „(x, y)” (stare chk {v, h}).
- Verificat desktop și telefon: linia ~2.6 s, punctul diferit de (1…4, …), eticheta în grafic, nicio suprapunere. Setările de voce ale lui Julian puse la loc după test.

### Iterația 725 — Draw line pe desktop / tabletă: axele alese după linie, desenul umple graficul
- LinesBoard: phoneNow mutat sus; scaled = Draw line și nu telefon → drawScale(m, b): x 0…10, y = cel mai mic din YD [10,15,20,25,30,40,50,60,80,100,150,200,300] ≥ b + 8m (ex. y = x + 10 → 0…20; y = 4x + 6 → 0…40; numere mari → axe mai mari). Desenat cu ramura „zoomable” (gradații frumoase, ca Read graph), dar fără lupă: zoomRef = read || telefon (zoomTo nu face nimic aici). Numerele axelor 14px (tf). planDraw folosește NX / NY (trepte, capătul liniei, punctul de verificare în axele alese).
- Etichetele (1, m, punctele, verificarea): planDraw(m, b, s) cu s = 1 / max(0.55, k) când graficul e desenat mai mic (dl), ca să rămână lizibile.
- Telefon: neschimbat (lupa, 40 × 40). Verificat: desktop (y = x + 10: 0…10 × 0…20, (6, 16)), 1024×768 (y = 4x + 6: 0…10 × 0…40, (6, 30), etichete 11.5px), 768×1024 cu mouse (fereastră îngustă: graficul lângă butoane — o tabletă reală, touch, îl pune dedesubt, pe toată lățimea). Fără suprapuneri (doar „b” mic deasupra valorii lui b, ca de obicei).

### Iterația 726 — Draw line: numerele alese de aplicație nu mai sunt extreme
- useProblem (lines, draw): era m 1…5, b 0…20 (ex. y = 5x + 20: treptele ating marginea, fără punct de verificare, axe până la 60). Acum m 1…4 și b ≤ min(20, 40 − 8m) → pe desktop / tabletă axele cel mult 0…40, pe telefon (40 × 40) treptele și punctul de verificare (x 6…12) încap mereu; niciodată aceeași linie de două ori. Numerele alese pe rotițe de copil: neschimbate (graficul se adaptează).
- Verificat: 40 × New Numbers → 30 linii diferite, toate în limite.

### Iterația 727 — Draw line pe telefon: axele se adaptează și ele; numere mari arătate frumos peste tot
- LinesBoard: drawScale pe toate ecranele în Draw line (telefonul nu mai e fix 40 × 40); lupa telefonului rămâne, pe axele noi. Cadrele lupei (b, demonstrația, treptele, întoarcerea) aveau margini pentru 0…40: acum proporționale cu axa y (uy = NY / 40), limitate la NX / NY; întoarcerea include punctul de verificare.
- Demonstrația pantei: pantele proporționale cu axa y — v1 = max(1, round(NY / 40)) → 1, 2, 3 până la 0…40; 4, 8, 12 pe 0…150 (altfel liniile erau aproape una peste alta, etichetele suprapuse).
- Etichetele punctelor dimensionate după ecran și pe telefon (dl, s = 1 / max(0.45, k)): pe axele adaptate desenul e adesea întreg, nemărit.
- Numerele axei x desenate o singură dată când e afișată linia fixată de jos (pinX) — erau două rânduri aproape suprapuse.
- Verificat cu y = 10x + 35 (axe 0…10 × 0…150): telefon și desktop, explicația întreagă — treptele (1, 45)…(4, 75), demonstrația m = 4 / 8 / 12, verificarea (6, 95), fără suprapuneri. Setările de voce ale lui Julian puse la loc; rotițele readuse la numere obișnuite (New Numbers).

### Iterația 728 — Lines: comutatoarele echilibrate, gri când nu se pot folosi; reapărute pe desktopul lat
- globals.css .mx-big-key: muchia și umbra de dedesubt mai subțiri (1.5px + 2…5px, erau 3px + 5…10px) — butonul părea mai jos decât textul; apăsat 1.5px. Măsurat: mijlocul butonului = mijlocul textului (0.0px) pe toate ecranele.
- Dezactivat (explicație pornită): .mx-big:disabled opacity 0.4 + grayscale(0.75), LED-ul fără strălucire; SlideToggle (ModeToggle.tsx) la fel: disabled:opacity-40 disabled:grayscale-[0.75]. LinesBoard (telefon / tabletă): Draw line | Read graph, Bigger numbers și Decimal primesc disabled={run} — înainte se puteau apăsa în timpul explicației (schimbau numerele). La Stop revin.
- MathExplorer: band={framed || (bandInline && op ≠ lines) ? null : …}: pe un desktop lat (Explain to Me pe rândul titlului) Draw line | Read graph, formula, Bigger numbers și Decimal dispăreau din coloană; acum rămân (doar caseta cu butoanele lipsește, fiind sus).
- Verificat: desktop lat, 1280×800, 1024×768, 768×1024, 767×1024 (touch), 375×812 — înainte normale, în explicație gri și blocate (Decimal apăsat nu se schimbă), după Stop normale; fără scroll orizontal; Addition neafectat.

### Iterația 729 — telefon vertical (Read graph): balonul sub grafic, placheta cu coordonatele într-un loc liber
- Julian: pe telefon vertical caseta (Pause / Say it again / textul) acoperea placheta (x₁, y₁ / x₂, y₂ …) și era lângă rise. balloonPlace: SVG cu data-plot + (max-width 47.99rem, portrait) → balonul imediat sub grafic (sub numerele axei x, 4px), centrat pe plot; restul ecranelor neschimbate (în plot, unde acoperă cel mai puțin).
- LinesBoard (Read, telefon vertical): pMax doar deasupra numerelor axei x (balonul nu mai e în grafic); placheta deasupra liniei, sus-stânga (B), când încape; altfel jos-dreapta, chiar deasupra numerelor axei x, mereu în mărimea ei (fără micșorare) — înainte o regulă o împingea sub run / rise și o micșora la 55%.
- Verificat 375×812, două linii (y = 2x + 3, y = 5x + 10): balonul la 4–5px sub grafic pe tot parcursul, nimic acoperit; placheta 14px, fără texte sau linii sub ea până la ultimul rând (m = 5/1 = 5). Setările de voce ale lui Julian puse la loc.

### Iterația 730 — Draw line pe telefon: lupa se apropie mult și se depărtează puțin; New Numbers b ≤ 15; punctul de verificare la 2–3 după trepte
- Julian (telefon, y = x + 20): lupa se depărta tot mai mult, linia ajungea mică. around(): originea păstrată doar când partea pornește aproape de axa x (y0 ≤ 35% din înălțimea ei) sau când se arată aproape tot graficul (z < 1.3 — atunci z coborât cât să încapă și vârful, și axa x cu numerele); altfel privirea urcă la linie (axa x fixată jos, cu numerele). b: around(0, 2.5, …) (era 6); treptele: x până la k + 0.7 (era până la 2.2·k — la a 4-a trepta tot graficul).
- y = x + 20: b 3.3×, prima treaptă 4.9×, apoi 3.1 / 2.3 / 1.8× la a 4-a; la final tot graficul cu axa x și numerele ei. y = 4x + 1: 4.2× … 1.7×, final întreg, verificarea (7, 29).
- planDraw: xc = treptele + 2 sau + 3 (după m și b, fix pentru linie). bLeft al plachetei +34px (nu mai atinge litera y a axei).
- useProblem: New Numbers (Draw line) b ≤ min(15, 40 − 8m), m 1…4. Rotițele: neschimbate (până la 40).
- Desktop / tabletă: fără lupă (axele alese după linie, it. 725); o linie care pornește sus (b = 20, aleasă pe rotițe) stă în treimea de sus — axele încep de la 0.

> Money & Time (clasa 2), plan în 6 pași: 1 mock-up ✓, 2 tabla ✓ (830), 3 lecții + pasul 24h ✓ (831), 4 teste ✓ (832), 5 How to use ✓ (833), 6 verificări complete ✓ (834). 830–835 comise.

### Iterația 925 — Roadmap refăcut (macheta 36a407c3) + Explore math: arc mai mare, litere gravate (924)
- Explore math (924): GradeCarousel D 27° pe ecran lat (era 36), lim 4.2; literele cardurilor gravate fin (drop-shadow / text-shadow subțiri), culorile neschimbate.
- Roadmap (925): fundal B static (gradient + SVG cu formule „cu cretă” în .rm::before, data URL); „Roadmap” titlu mare + „Choose your school, then your grade”, gradient alb→albastru-oțel, gravate (tăietură închisă sus, buză luminoasă jos). Breadcrumb mare, cuvinte (nu săgeți): Roadmap în metal, școala / clasa în culoarea ei, „›” între; pe telefon 16px pe bandă închisă (sticky). Elementary galben #f5c542 (doar în roadmapScript SCHOOLS).
- Cardurile școlilor 340px, muchie 3D 18px în culoarea lor; hover translate −5.5px + brightness .88 (translate, nu transform — transform-ul e al animațiilor). La mutare se rotesc (4 rotiri la întâmplare, Web Animations). Clasele / subiectele: aceeași muchie 3D, hover −4.5px; intră cu una din 4 animații la întâmplare (pickIn: IN3D pe ecran mare, INFLAT pe telefon), 1.1 s, 90 ms între ele.
- Drumul calculat din carduri (roadPath): din stânga drept, urcă lin până sub colțul din dreapta al cardului stâng (yTop), coboară peste cardul din mijloc la 72% (yDip), urcă sub cardul drept (yUp), coboară ușor la capăt; la extreme e orizontal, la CLEAR 17px de carduri (cu muchia RIM 18 și jumătatea drumului 13). Cardul din mijloc stă la înălțimea cardurilor de sus + RIM + GAP 120. Verificat 17–21px la 1724 și 768, în toate ordinile. Bila 22px, aceeași călătorie lentă cu cercuri.

### Iterația 923 — Explore math pe telefon portrait: primul carusel mai sus
- site.css @media (width < 40rem) and (orientation: portrait), pe `.site-explore` (clasa din explore-math/page.tsx): main mt 0.85rem (`[data-site-main]:has(.site-explore)`), header mb 1rem, lede mai aproape, cardurile la top 10px, stage-ul ch + 26 (GradeCarousel, `narrow`). Săgețile primului carusel la ~638–682px (erau 710–754) la 375×812 — se văd fără scroll. Celelalte pagini / ecrane neschimbate.

### Iterația 922 — caruselul pe telefon portrait: carduri înguste, înălțime pe măsură
- GradeCarousel: telefon portrait (lățime < 640, înălțime ≥ 500): cardurile 68vw (se văd vecinii pe tambur; --cw pe stage dă lățimea în CSS), tipografie strânsă (.site-car-narrow), înălțimea fiecărei școli = fața / spatele cel mai plin (suma rândurilor cu offsetHeight, netransformat, + 10px), minim 300 — acum Elementary 371, Middle 409, High 300. Desktop / tabletă / landscape neschimbate. paint() rulează după fiecare render.

### Iterația 921 — caruselul ca un carusel adevărat (tambur), carduri care se îndoaie
- GradeCarousel: cardurile pe un tambur (rotateX −4°, translateZ(−Rr) rotateY(o·D) translateZ(Rr); D 36° lat / 44°; Rr = (w/2)/tan(D/2)·1.14 — spațiu între ele). În afara centrului se îndoaie spre exterior (BEND 34° la un pas): fața din față desenată de NS=9 ori, fiecare copie decupată (clip-path) la o bandă verticală și pusă pe arc (bendP); plăcile muchiei la fel (sus/jos tăiate în 10). Mișcarea: requestAnimationFrame (paint scrie direct pe elemente; React nu mai pune transform), ease-in-out 0.75–1.3 s; întoarcerea rămâne CSS pe .site-car-flip. Cardurile laterale mai luminoase (--br 0.06/pas, --op 0.09/0.12, --sh 0.28); muchiile stânga/dreapta la fel de luminoase (--lit = 0.72 + 0.34·cosθ, fără termenul lateral).
- Verificat: 1696, 768×1024, 844×390, 375×812, 320×640 — fără overflow, fără suprapuneri, fără scroll lateral; drag + flip pe telefon.

### Iterația 920 — tablele caruselului aproape drepte și mai mari
- GradeCarousel: rotateX −4° (era −12°: trapez, fața părea că iese din muchie); carduri min(330px, 84vw) × 390px (440 sub 360px lățime, 240 pe ecran scund) — toate fețele și spatele încap (măsurat la 1536, 1024×768, 768×1024, 844×390, 375×812, 320×640). Hint-ul: iconița FlipIcon (un card care se întoarce, 28×22) în loc de ↻ (părea reload), 12.5px; spatele: „· tap to turn back”. Pătratul școlii 15px, gradient + umbră.
- Bug găsit: pe telefon apăreau și „Math Explorer” și ME — `.site-mark-stack { display: inline-block }` din site.css bătea `max-md:hidden`; acum ascuns printr-un @media în site.css.

### Iterația 919 — titlul mic: bare ca pe Home, metal mai fin
- SiteMark: barele roșii subțiri (0.05em), fix la piciorul h-ului / capătul p-ului, pe o copie fără filtru a cuvântului (nimic sub ele); gradientul B, luminos și uniform (fără dunga de la mijloc). Macheta: artifact 3347481b.

### Iterația 918 — butoanele caruselului sub el, arc mai larg
- GradeCarousel: săgețile ies de pe carduri, în .site-car-nav sub carusel (◀ buline ▶), pe toate ecranele (și telefon). Butoane rotunde 50px (44 pe telefon), turcoaz lucios în relief, chevron gros teal-negru gravat (#site-car-chev), push la apăsare, hover discret (−1px, 3%, fără glow).
- ≥ 900px lățime: arc mai larg (pas w·1, rotateY 34°, până la 3 carduri pe o parte). Cardurile au 350px (spatele clasei a 7-a cu 5 subiecte încape); ecran scund: 240px + .site-car-short (tipografie strânsă, fără hint) — spatele clasei a 7-a se derulează ~11px acolo.

### Iterația 917 — cardurile caruselului groase, ca piese de domino
- GradeCarousel: fețele la translateZ(13px), muchia = conturul dreptunghiului rotunjit tăiat în plăci (laturi întregi + 8 bucăți pe colț, R 18, T 26), fiecare rotateX(90) și luminată după direcție (--lit) — urmează colțurile la rotire. Opacity / brightness pe fețe și plăci (pe card ar turti 3D-ul). rotateX(-12) rotateY(−o·42), translateZ −a·190, perspective 900; întoarcerea 0.95 s cubic-bezier(.45,.05,.25,1). Ecran scund (<500px, telefon landscape): carduri de 240px.

### Iterația 916 — numele aplicației pe toate taburile, Explore math pe carusele
- components/site/SiteMark.tsx: pe What we do / Explore math / Contact us, în locul LEARN • EXPLAIN • EXPLORE (butonul tururului rămâne). md+: "Math Explorer" mic în metalul titlului, barele roșii la piciorul h (dreapta) și p (măsurate cu canvas: h stem 0.39–0.575em, p 0.04–0.225em); telefon: monograma ME (SVG), piciorul stâng al M-ului și bara de jos a E-ului roșii, rotunjite, fără verde sub ele. Clic: Home (leavePage).
- components/site/GradeCarousel.tsx + site.css .site-car-*: trei carusele 3D (Elementary 1–5, Middle 6–8, High 9–12). Trackpad (wheel deltaX, se așază după 140 ms), drag cu degetul / mouse-ul (live, apoi snap), săgeți (ascunse sub 40rem), buline, ← →. Tap pe cardul din față: se întoarce (spate: subiecte, lecții, ce înveți). data-no-swipe pe stage (altfel useSwipeTabs schimba tabul). Numărul de lecții e scris de mână din lessons*.tsx — de actualizat când apar lecții noi.

### Iterația 951 — Volume: cilindru de sticlă gol; tab-urile apăsabile; tablele cu card aliniate cu Step delay
- Julian: cilindrul arăta ca un corp solid (tabla pornea plină de apă opacă). Acum: tabla pornește cu cilindrul gol; apa transparentă (opacity .45, suprafața .35 cu margine), muchiile din față redesenate peste apă, baza colorată .55 — sticlă, ca la con (sage) și sferă (rose). Macheta actualizată la fel (1466ad8a).
- Formulele încă neexplicate nu se mai văd deloc (erau estompate la .12 — „text umbrit”, confuz).
- Tab-urile Cylinder / Cone / Sphere sunt butoane: când nu rulează Explain, arată corpul ales singur, cu formulele lui (`sel`).
- Tabla mai mare (Julian): figura cât încape — desktop până la 440px (w·0.44), tabletă 300–320, telefon orizontal 210 (cardul ia toată lățimea de lângă butoane), telefon vertical 300 când alegi un tab (pagina poate face scroll), în Explain după înălțime (loc pentru balon). Umbra 3D de sub card: 5 trepte, roșu mai deschis (#9b3a4c → #3d1520), marginea #5a2a36. „Ex. 1/4” fără chenar.
- Formulele (machetă „Volume: the formulas, clearer”, e0a7f748): litere drepte (Inter, nu Georgia italic), fracții 1 supra 3 (`Fr`), punct albastru între factori (`D`), „=” gri, rezultatul verde, `text-balance` (un rând lung se rupe în două jumătăți, niciodată un cuvânt singur). Fiecare corp: ce e (head), legătura cu cilindrul (⅓ / ⅔), formula mare în casetă, „So:” cu numerele.
- `grade8/VolSpin.tsx` (machetă „Volume: turn the shapes”, efa5fa87): corpul în 3D adevărat, apucat și rotit — tragere stânga/dreapta = în jurul axei lui (de sus, ca o roată), sus/jos = X, două degete / Shift = Z; inerție. Fețe de sticlă sortate spate→față, fără contur (contururile făceau o „pată” văzute din profil; fețele din profil mai transparente). Muchii / margini: pline văzute, punctate ascunse, recalculate la fiecare rotire. Triunghiul h – r – D în **#70DB70** (Julian: doar culoarea, subțire 1.5, fără linie închisă dedesubt), unghiul drept marcat; diametrul alb doar până în centru (nu sub raza verde); cilindrul: diametrul de sus și de jos, D de la vârful lui h la capătul lui r; conul: D = latura (plină când se vede); sfera: h = r în sus, D vârf → lateral. Etichetele în afara triunghiului (`away`), ascunse când linia lor e prea scurtă. Apare când alegi un tab (nu în Explain, unde rămâne VolFig cu apa / turnarea).
- Explicațiile (Julian: simple, intuitive): Explain spune „like a can”, „like an ice-cream cone”, „stack that circle up”, „it takes 3 cones”, „the ball fills 2/3”; formulele cu „·” (π · r · r), fără ⅓. Lecții / Show me: în imagini fracția 1 supra 3 (`Fr` din volGeo — copiii ei rămân textul „1/3”, ca vocea să-l citească); în balon (text) rămâne „1/3” scris simplu — `markSaid` taie textul în cuvinte colorate și un `Fr` acolo apărea gol („-”). Casetele W: Inter drept, nu Georgia italic.
- `VolSpinControls` (sub corp, doar la tab ales, nu în Explain): glisoare X / Y / Z (grade), ↺ Back to the start, ⟳ Spin slowly / ❚❚ Stop (0.004 rad pe cadru), ⊙ From the top, ▭ From the side, Spin around: Y / X / Z. Verificat 375, 320, 844×390, 768×1024, 1440×900: fără depășiri laterale (pe telefon pagina face scroll vertical).
- Formulele (Julian): o ecuație se rupe DOAR la „=” (`M` grupează bucățile dintre „=” în span-uri nowrap). Desktop / tabletă / orizontal: fiecare explicație pe un rând (nowrap); unde nu încap lângă figură (card < 800px, telefon orizontal, tablet orizontal 1024×768) formulele trec sub figură, pe toată lățimea. Font 0.9rem / caseta 1.05rem când cardul < 1000px.
- Comenzile pe card întins (desktop): X, Y, Z alături, apoi butoanele pe un rând — Back / Spin / Top / Side | Spin around Y X Z; tabletă și telefon: glisoare unul sub altul, butoane grupate pe două rânduri. Comenzile sub tot cardul (nu doar sub figură).
- Pitagora pentru D (doar la tab ales): „Pythagoras: D² = h² + r² = …”, „So: D = √… ≈ …” (sfera: √18 = 3√2), radicalul desenat (`Rad` din pyGeo).
- Desktop / tabletă (desk), toate subiectele cu card (Place Value, Money & Time, Equal Fractions, Tenths, Ratios, Proportions, Pythagoras, Functions, Equations, Systems, Volume): cardul coboară (`desk:pt-[52px]` pe rădăcina fiecărei table) și Step delay urcă (ControlsColumn `CARD_UP` = 29 din colTop, nu la Testing / Lessons) — amândouă la y = 180 (era card 136–164 lipit de bara How to use, Step delay 209). Măsurat pe toate 11. Telefonul (vertical / orizontal) neschimbat.

### Iterația 950 — Clasa a 8-a: Volume (cilindru, con, sferă — tabla, Lessons, Testing, How to use, PDF)
- Machete: artifact „Volume board mock-up” (1466ad8a; copie public/mock-volume.html) și „Volume: cone and sphere colours” (ec939a8a; public/mock-volume-colours.html) — necomise. Culori (Julian): cilindrul sticlă albastră #38BDF8 (neschimbat, „cel mai bun”), conul **sage glass** #6FBF8E (marginea #BFE8CD), sfera **rose glass** #F472B6 (marginea #FBCFE8), apa turnată din con #3CC4B4. Corpuri transparente (fill-opacity ~.3), umbră sub ele, fără strălucire.
- Reguli de desen (Julian): punctate DOAR muchiile ascunse — jumătatea din spate a cercurilor, axa (înălțimea), raza, diametrul, diagonala cilindrului; muchiile din față pline. Eticheta h lângă axă, la jumătatea dintre încrucișarea diagonalei cu axa și muchia din spate a bazei (nu pe încrucișare); r deasupra mijlocului unei raze (linia razei punctată, albă), la aceeași distanță de linie ca h. Sfera: raza punctată, „h = 2r = …” sus. Pe tablă: h urcă deasupra suprafeței apei dacă ar sta pe ea; h ținut deasupra lui r la corpuri scunde.
- `grade8/volGeo.tsx`: `VolFig` (t 0 cilindru / 1 con / 2 sferă; fill = apa, disk = baza colorată, cyl = conul lângă cilindru / sfera în cilindrul 2r, pour = conul înclinat −70°, narrow = conul deasupra cilindrului, dia = diametrul, rl / hl = alte etichete, px = lățimea afișată → mărimea literelor, fit = umple o cutie de înălțime fixă). viewBox calculat (ca getBBox din machetă). piText / cylV / coneV / sphV.
- `VolumeBoard.tsx` (op `volume`, „Vol.”, ◉, #38bdf8): N1 = seed 1–999. Taburi 3D Cylinder / Cone / Sphere + „Ex. n/4”; figura într-o cutie de înălțime fixă (270 / înalt 250 / jos 170 — nu sare tabla când apare conul); formulele rând cu rând (cele nedezvăluite estompate), V = … în casete. Explain (4 exemple): 1. cilindrul (baza, umplut), conul turnat (o treime), sfera în cilindrul 2r (două treimi); 2. alt cilindru; 3. alt con (h ∈ 3, 6, 9); 4. altă sferă.
- `voModel` (base, cyl, diam, third, cone, sphere, findH, compare, story — răspunsul = numărul din fața lui π, întreg), `lessonsVolume` (8 lecții, 3–4 exemple), LessonDef.vo, VO_STORE, tours/voStops, MAKERS ['vo', makeVo]; grades 8, roadmap (◉ Volume OPEN), carusel.
- Verificat: tsc, lint (baseline 21 warnings), 6000 de întrebări (0 probleme: răspuns întreg > 0, fără NaN), 999 seed-uri; tabla pe desktop (Explain: cilindru, con turnat, sferă), 375, 320 (rândul de taburi se împachetează), 844×390; lecția 4 Learn și test Pro pe telefon. Verificat apoi (950b): tableta 768×1024, turul How to use până la capăt (4 opriri, Explain cu 4 exemple), PDF lecții (26 p., nimic în afara paginii) și PDF rezultate test oprit (7 p.); textul turului „Beside it” → „With it” (pe telefon / tabletă formulele sunt dedesubt).
- Rămas din plan: Exponents & Scientific Notation, Roots & Irrational Numbers, Transformations, Angles, Scatter Plots, Functions partea 2.

### Iterația 949 — Clasa a 8-a: Systems of Equations (tabla, Lessons, Testing, How to use, PDF)
- Machetă: artifact „Systems of Equations board mock-up” (8500b80b; copie public/mock-systems.html, necomisă). Culori: linia 1 #F2B84B, linia 2 #3CC4B4, punctul / soluția #F472B6.
- `grade8/sysGeo.tsx` (makeSys(r, 'one' | 'none' | 'many'): soluție întreagă pe grafic, pante diferite −3…3; paralele; aceeași dreaptă scrisă ×k), `SysCard` (card 3D, `small` / `tiny`), `SGraph` (dreptele desenate, bila care pulsează). `SystemsBoard.tsx` (op `systems`, „Syst.”, ∩, #f472b6): N1 = seed 1–999 (useProblem: valori noi la fiecare New Numbers). Explain to Me (Julian: 3–4 exemple, random): 1. o soluție în trei feluri (Graph, Substitution, Elimination — pastilele se aprind), 2. încă una (graf + verificare), 3. paralele (none), 4. aceeași dreaptă (infinitely many). Forme: lată, înaltă (VH 420), joasă (telefon orizontal: carduri `tiny`).
- `syModel` (read, check, count, countEq, substX, substY, elim, story), `lessonsSystems` (8 lecții, 3–4 exemple fiecare), LessonDef.sy, SY_STORE, tours/syStops, MAKERS (ExportPdf) ['sy', makeSy]; grades 8, roadmap, carusel.
- Verificat: Explain complet (4 exemple), 6000 de întrebări + 1000 de seturi pentru tablă (calcule corecte), desktop / tabletă / 375 / 320 / 844×390 fără depășiri, PDF lecții (20 p.) și test (6 p., nimic în afara paginii).
- Plan clasa a 8-a (Julian, unul câte unul, ca acesta): Volume, Exponents & Scientific Notation, Roots & Irrational Numbers, Transformations, Angles, Scatter Plots, Functions partea 2 (comparare, rata și startul dintr-o poveste, descrierea graficelor).

### Iterațiile 947–948 — Exporturi PDF la toate subiectele: lecții și rezultatele testelor
- 947, lecții: `ExportPdf.sectionsOf` folosește tabela `MAKERS` (line, pv, mt, ef, th, ra, pp, py, fn, eq, prob) — Equal Fractions, Tenths, Ratios, Proportions, Pythagoras, Functions, Equations își pun acum Show me / Try it din modelul lor (înainte cădeau pe exemplele în coloană). Verificat pe toate cele 18 subiecte: Learn + Show me + Try it + răspunsuri. Când adaugi un subiect nou cu `LessonDef.xx`, adaugă-l și în MAKERS.
- 948, teste: `components/testing/TestPdf.tsx` (machetă 4fc1beb2): `TestPdfButton` + fereastra (All / Missed, Colour / Grey, paginile numărate) + paginile A4 (card cu scorul, nivel, timp, dată, elev; fiecare întrebare cu desenul, răspunsul dat ✓ / tăiat / „Not answered” și cel corect; „How to solve the ones you missed”; istoricul nivelului). Refolosește din ExportPdf (exportate acum): PW/PH/…, Pic, pageWords, freezeSvgs, toGrey, PdfIcon, slug, schoolOf.
- ProbTest (probTry): butonul **Stop test** (cu 0 răspunsuri: înapoi la set-up, nimic păstrat; altfel salvează rezultatul și arată rezultatele „Stopped after N”); `ProbAsk.onNext(ok, given)` păstrează răspunsurile date (`givens`); exportul doar cu ≥ 1 răspuns. `opLabel` vine din MathExplorer → ProbTestFrame → ProbTest.
- Testele în coloană (TestDone): butonul lângă Retake / New test când `t.answered > 0` (Finish test = oprirea); rândurile din `exprText` / `answerText(resultOf)`; la rezultat corect dar transport greșit, explicația o spune.
- Verificat automat (iframe, un răspuns, Stop / Finish, fereastra, paginile, nimic în afara paginii): toate cele 16 teste. Istoricul de probă șters după.

### Iterațiile 945–946 — Clasa a 8-a: Functions și Equations (tabla, Lessons, Testing, How to use)
- Machete: artifact „Functions board mock-up” (27d5769c) și „Equations board mock-up” (570a6b3d); copii în public/mock-functions.html, public/mock-equations.html (necomise).
- Functions (`grade8/fnGeo.tsx`, `FunctionsBoard.tsx`; op `functions`, „Func.”, f, #3cc4b4): N1 = regula (0–3: 2x + 1, 3x − 2, −x + 4, x²). Mașina = placă 3D turcoaz cu regula; bila aurie x intră (fnIn), bila mov f(x) iese (fnOut); tabelul (FTable), graficul (FGraph, clipPath, linia / parabola), „linear / nonlinear”. Culori: x #F2B84B, f(x) #A78BFA, regula #3CC4B4. Forme: lată (2 coloane), înaltă (o coloană), joasă (telefon orizontal: mașină ×0.6, tabel `small`; la x² tabelul trece sub ambele coloane).
- Equations (`grade8/eqGeo.tsx` `Balance`, `EquationsBoard.tsx`; op `equations`, „Equ.”, x, #a78bfa): N1 = ecuația (0–3: 2x+3=11, 3x+2=14, 4x+1=13, 2x+5=13). Balanța: cutii x mov, greutăți aurii; −b doar stânga → se înclină (tilt 1 = stânga sus), −b și dreapta → echilibru; grupuri punctate; o cutie: x; verificarea. Scalată după lățime (scale = (w − 24)/640).
- Modele: fnModel (evaluate, table, isFunc, graph, linear, slope, yint, rule), eqModel (balance, addOne, mulOne, twoStep, minus, check, both, story); câte 8 lecții; `LessonDef.fn/eq`, FN_STORE / EQ_STORE, tours fnStops / eqStops; grades.ts 8: equations, pythagoras, functions; roadmap și carusel: toate trei OPEN.
- Verificat: ambele table pe desktop, tabletă, telefon 375 / 320, orizontal 844×390 (0 elemente în afara tablei, fără scroll orizontal); Explain to Me pornit pe Functions (bilele trec prin mașină); Show me la Functions lecția 5. Neverificat: turul How to use, testele, Explain to Me complet la Equations.

### Iterația 944 — Explore math: banda dintre săgeți se poate glisa
- `.site-car-nav` are `data-no-swipe` (nu mai schimbă tabul site-ului) și handler-e de pointer: deget / creion — mișcă tamburul ca pe carduri (pos = p0 − dx/step, aceeași rotunjire); mouse — tragi punctul curent (pos = p0 + dx/DOT_PITCH, 28px = un card), la eliberare merge la cel mai apropiat. Click-ul de după o tragere e ignorat (navMoved). CSS: touch-action pan-y, user-select none, cursor grab pe punctul curent.

### Iterația 943 — Clasa a 8-a: Pythagoras (tabla, Lessons, Testing, How to use)
- Machetă: artifact „Pythagoras board mock-up” (19b5b3da; copie în public/mock-pythagoras.html, necomisă). Culori: a #F2B84B, b #3CC4B4, c #EF7D6D (PY_A / PY_B / PY_C). Radicalul desenat (componenta `Rad` din pyGeo: SVG + bară) — √ din font în Georgia italic arăta ca un checkmark (Julian). Folosește-l peste tot unde apare un radical.
- `components/operations/grade8/pyGeo.tsx` (`PyFigure`: triunghiul cu pătratele pe laturi ca plăci 3D; stage 1–7; pătrățelele lui a² și b² zboară în c²; etichetele a/b ascunse cât timp pătratele lor sunt pline), `PythagorasBoard.tsx` (op `pythagoras`, tab „Pythagoras”, short „Pyth.”, △, #ef7d6d, algebra): N1 = indexul tripletului (0–3: 3·4·5, 6·8·10, 5·12·13, 8·15·17). Două forme: lată (calculul în dreapta) și înaltă (telefon vertical / tabletă: calculul dedesubt, formula mare pe rând propriu).
- `pyPics.tsx` (PyFig, PyTri, PyLadder, PyGrid, PySquare), `pyModel.tsx` (square, root, sumSq, findC, findLeg, isRight, ladder, distance; PY_LEVELS), `lessonsPythagoras.tsx` (8 lecții), `LessonDef.py`, `PY_STORE`, `tours/pyStops.ts`; grades.ts (8: ['pythagoras']), roadmapScript (Pythagoras OPEN), GradeCarousel (clasa a 8-a: Pythagoras, 8 lecții).
- Verificat: desktop (Explain to Me complet, lecția 4 Learn + Show me), tabletă, telefon 375 / 320, orizontal 844×390 — fără depășiri. Urmează: Functions, apoi Equations (macheta întâi).

### Iterația 915 — Explain to Me pe tablele mari: frazele pentru copii
- Addition / Subtraction: transportul cu motivul („12 is 10 or more: we write the 2 here and carry 1 ten to the next column”); un singur termen, „borrow” („We borrowed 1 ten from this 6…”, „…we can’t take 7 away. So we borrow 1 ten from the left”) în loc de „lent 1 to the column on the right” și săgeți; „Write 2 under the line”.
- Multiplication: „4 × 3: 3 groups of 4, that is 4 added 3 times”; „: write” în loc de „→ write”.
- Division: „one digit at a time, from left to right” (era „taking the digits of N1”), „we work out 12 − 8 on the side”, „We borrowed 1 from…”.
- Fractions: „So we can put them together in one fraction: the numerators on top, the same 12 at the bottom.”
- Doar textele; neverificat în browser (explicația se oprește când panoul nu e la vedere).

### Iterația 914 — Verificarea explicațiilor pentru copii: corecturi în lecții
- Julian: o verificare a tot ce explicăm copilului. Corectat: (1) „Multiplying by a fraction smaller than 1 makes a number smaller” (era fără „smaller than 1” — fals pentru 3/2); (2) „units” → „ones” în tot ce vede copilul (lecții Add/Sub/Mul/Div, Show me, Try it, numele locurilor, REMAINDER, aria-label) — ca în Place Value și în școala americană; (3) „:” → „÷” la împărțire (lecții Division / Fractions, titluri, imagini, Try it, Show me, testele); rapoartele și orele păstrează „:”; vocea citește ÷ „divided by”; (4) negativele: „the sign of the number farther from 0” (în loc de „the bigger one”, ambiguu la −7 + 3); (5) împărțirea fracțiilor: o pagină „how many halves fit in 3 pies? 6” înaintea regulii; (6) fraze greoaie rescrise (Equal Fractions, Fractions).

### Iterația 913 — Clasa a 7-a: Proportions (tabla, Lessons, Testing, How to use)
- Machetă: artifact „Proportions board mock-up” (e8f59de0). Culori: x #F2B84B, y #EF7D6D, k / linia #3CC4B4 (PP_X / PP_Y / PP_K). Originea 0 în afara graficului (colțul stânga-jos), nu pe linie. Cuvintele din balon: doar verzi, fără subliniere (Julian — confirmat în cod, it. 291).
- `components/operations/grade7/ProportionsBoard.tsx` (op `proportions`, tab „Proportions”, short „Prop.”, categoria algebra): N1 = k·10 + poveste (k 2–9; dolari/pound, mile/oră, pagini/zi). Tabel x / y / y ÷ x, puncte pe grafic, linia prin 0, y = kx. Trei forme: WIDE, TALL (telefon vertical, fs 13, eticheta 86), LOW (telefon orizontal: „x” / „y”, cifre mari, fără coordonate lângă puncte).
- `ppPics.tsx`, `ppModel.tsx` (findK, missY, missX, isProp, graphK, equation, solve, unitRate; PP_LEVELS), `lessonsProportions.tsx` (8 lecții), `LessonDef.pp`, `PP_STORE`, `tours/ppStops.ts`; grades.ts (clasa 7), roadmapScript (gata).
- Verificat cu măsurători (suprapuneri de text, text în afara tablei): desktop, tabletă, telefon vertical și orizontal — 0 suprapuneri. Lecția 4 și test Medium pe telefon. Retușuri (Julian): orizontal — mai puțin loc păstrat sub tablă (VH × 0.7 în calcul; balonul în stânga): 280 → 359px, textul ~9 → ~11px; tabletă — pt-5, 8px între taburi și tabel.

### Iterația 912 — Log out mai rapid (~4,2 s → ~2,5 s)
- Mostră: artifact „Log out: a faster animation” (52bc0af7). Vălul 225→180 ms; „Logging you out…” 825+1350 → 500+600 ms; întunecarea 500→300; pauza sub văl 112→80 + 2 cadre + 250→150; ieșirea 675→420. Pauza (anti-sclipire R1) păstrată, scurtată.
- Verificat cadru cu cadru pe telefon 375×812, tabletă 768×1024, desktop 1456×828: ~2,5–2,6 s, vălul nu coboară și nu revine niciodată (0 „dips”), pagina de Sign in sub el. Sesiunea admin refăcută după fiecare test.

### Iterația 911 — GitHub Actions: avertismentul Node 20
- Avertismentul „Node.js 20 is deprecated … actions/upload-artifact@v4” venea din `actions/upload-pages-artifact@v3` (folosește upload-artifact v4). nextjs.yml: `upload-pages-artifact@v5` (upload-artifact v7, Node 24). Build-ul folosea deja Node 22; package.json `engines` nu are legătură.

### Iterația 910 — Clasa a 6-a: Ratios (tabla, Lessons, Testing, How to use)
- Machetă: artifact „Ratios board mock-up” (6568b0ae). Culori Julian: bilele #005EEB (metal), stelele #35A111, textul / cifrele / axa albastră #5C9DFF, ×k nisipiu #E6D6A0 (RA_BLUE / RA_GREEN / RA_K în RatiosBoard.tsx).
- `components/operations/grade6/RatiosBoard.tsx` (op `ratios`, tab „Ratios”, culoare #5c9dff): N1 = a·10 + b (1–9, a ≠ b); grupurile (4 lat / 2 telefon vertical), tabelul ×1…×4, axa dublă, forma simplă, partea din întreg, rata pe unitate. VH micșorat (262 / 384) ca tabla să fie mai mare.
- `raPics.tsx`, `raModel.tsx` (read, scaleMiss, table, equalQ, simplify, part, unitRate, total; RA_LEVELS), `lessonsRatios.tsx` (8 lecții), `LessonDef.ra`, `RA_STORE`, `tours/raStops.ts`; grades.ts (clasa 6), roadmapScript (gata).
- Verificat: desktop (tabla, începutul explicației), telefon vertical (tabla, lecția 5, test Pro). Neverificat: explicația completă, turul, tableta / orizontal.

### Iterația 909 — Roadmap: titlul lângă pătrățel, OPEN în rândul lui, HERE pe margine, Elementary mai blând
- Machetă: artifact „Roadmap topic cards: title beside the badge” (0719cc95), varianta B.
- `.head` (flex): pătrățel · titlu (alb metalic gravat, 10px de pătrățel, flex:1) · OPEN/SOON (`.tags`, 15% mai mic). Titlul se rupe pe rânduri, nu mai poate intra sub OPEN (pastila stătea absolut în colț — se suprapunea la unele lățimi).
- Fostul LAST → `.lastp` „HERE” (7,5px; Julian a ales după CURRENT / NOW): pe marginea de jos, dreapta, pe jumătate peste linie, culoarea inelului. `.topics` minmax(240px), gap 18px pe verticală; `.gr` min-width 150px.
- Elementary: #fb923c → #ef964e (roadmapScript, grades.ts gradeColor, GradePath, GradeChips).
- Verificat cu script (suprapuneri titlu/OPEN, HERE/exemplu/card vecin) la 1322px și pe telefon 375×812.

### Iterația 908 — Roadmap: cardurile de subiect (LAST, fracții, OPEN, apăsare, semne centrate)
- Machetă: artifact „Roadmap topic cards” (bc96a33f). LAST pe marginea de sus (era jos, peste exemplu); `.ex:has(.fr)` padding 5px, fără margin negativ — fracția încape în căsuță; hover: OPEN se luminează; click: `.press` (cardul coboară 3px, 160 ms), apoi onOpen — același click al cardului.
- `centerSign` (roadmapScript): semnul din pătrățel măsurat cu canvas (actualBoundingBox) și mutat în centru (punctul de la Decimals era 5,4px jos; y, ∠, σ… și operatorii ~1,6px). `.s{vertical-align:top}` — cardurile cu fracție în pătrățel aveau textul 3px mai jos.

### Iterația 907 — Roadmap: st / nd / rd / th vizibile la grade
- Julian: terminațiile nu se vedeau. `.rm .gr .n` are culoarea ca fundal decupat pe text (background-clip:text, line-height:1); `<sup>` ridicat ieșea din cutia rândului, fără fundal → transparent. roadmap.css: `sup`-ul are propriul gradient clip-text. Toate gradele 1–12; verificat la Middle School.

### Iterația 906 — Butoanele teșite: teșitura fixă, textul departe de margini; PDF mai mare; Retake prună
- Machetă: artifact „Bevelled buttons: room for the words” (019e3041). Teșitura era în procente (9% / 22%) — creștea cu butonul și textul / iconița PDF ajungeau pe ea (px-2 / TIGHT 0.3rem pe telefon).
- testUi.tsx: toate cele 12 butoane (START_TEST, CANCEL, PRIMARY, RETAKE, NEW_TEST, RESUME, SHOW_ME, CLOSE, DIALOG_YES/NO/YES_SOFT, NAV) cu teșitură fixă: d 0, l 5px, m 12px … calc(100% - 12px), calc(100% - 5px); DIALOG_CANCEL 10px. PUSH px-[13px] (sm:px-4), TIGHT max-sm:px-[13px] — textul la ≥13px de margine (1px liber după teșitură). Măsurat: 14–15px pe telefon.
- globals.css `.mx-grade-back`: aceeași teșitură fixă, padding 13px.
- ExportPdf PdfIcon: 27px (era 22), -my-[2px] (butonul doar ~1px mai înalt), 4 rânduri de text + un cuvânt albastru.
- RETAKE: prună (#3d1238 / #c681b6 / #7a2a6c) — Julian: roșul părea „cancel”.

### Iterația 905 — Testele de clasa 4: la Advanced / Pro poza nu mai arată răspunsul
- Julian: la Advanced și Pro copilul rezolvă singur. Tenths & Hundredths: toFrac / fromFrac (lv ≥ 2) arată doar numărul sau fracția, nu pătratul colorat. Equal Fractions: „half” (lv ≥ 2) doar fracția, fără bară. Pașii (Show me, explicația după răspuns) păstrează pozele. Beginner / Medium neschimbate.

### Iterația 904 — Tenths & Hundredths: Lessons, Testing, How to use
- Julian: fără machetă, „în spiritul de până acum”, feature complet.
- `components/testing/thPics.tsx` (Grid 10×10, PlaceChart, NumLine, Dec, TenthC, HundC), `thModel.tsx` (makeTh, TH_LEVELS; readTenths, readHund, digits, toFrac, fromFrac, line, addFrac, compare, money), `lessonsTenths.tsx` (8 lecții: 5 Basic, 3 Advanced), `LessonDef.th`, `TH_STORE`; Lessons.tsx / ProbTestFrame legate; MathExplorer: ambele subiecte de clasa 4 au acum testele lor (mesajul „coming soon” scos).
- Tur How to use: `tours/thStops.ts` (Explain to Me pe 0.47).
- Verificat pe telefon: lecția 4 (Learn), test Advanced (fracție); storage curățat.

### Iterația 903 — Equal Fractions: Lessons, Testing, How to use
- Machetă: artifact „Equal Fractions lessons and tests mock-up” (c4026763), aprobată de Julian.
- `components/testing/efPics.tsx` (FracBar, Fr, PartC, CutC, EfRow, EfStack), `efModel.tsx` (makeEf, EF_LEVELS; tipuri missNum, missDen, equalQ, divide, simplify, compareSame, compareDiff, half), `lessonsEqualFrac.tsx` (8 lecții: 5 Basic, 3 Advanced), `LessonDef.ef`, `EF_STORE` (lib/testStore.ts), Lessons.tsx / ProbTestFrame legate ca Money & Time; MathExplorer: Equal Fractions folosește ProbTestFrame (Tenths & Hundredths rămâne „coming soon”).
- `Ans.frac.exact` + `fracRight`: la „simplest form” doar fracția exactă e corectă (înainte 15/20 ar fi trecut ca egală).
- Tur How to use: `tours/efStops.ts` (tabs, tabla, step delay, Explain to Me pe 2/3 ×4, New Numbers).
- New Numbers la Equal Fractions: fracția de start e simplificată (nu 3/6).
- OperationTabs: cu peste 9 taburi (Take a Tour: 11), numele scurte până la 2xl (1536px) — pe 1456px butoanele din header acopereau titlul.
- Verificat: listă lecții, Learn, Show me (telefon), test Pro (alegere + fracție) pe desktop și telefon; storage curățat după test.

### Iterația 902 — Clasa a 4-a: Equal Fractions și Tenths & Hundredths (Explore)
- Machetă: artifact „Grade 4 boards mock-up” (5be135be), culori mai blânde (Julian): portocaliu #ec683c (la jumătate), cyan #7fbfcc, teal #5fb3a6, lavandă #9a8cc8, ghidaj #e6d6a0 — în `components/operations/grade4/boardSize.ts` (G4_*), plus `useBoardWidth` / `isTall` (ca la Place Value).
- `EqualFractionsBoard.tsx` (op `equalfrac`, tab „Equal Fractions”, short „Equal”, culoare #ec683c, categoria fractions): N1 = a·100 + b·10 + k (b 2…6, k 2…5); bara a/b, aceeași bară tăiată în k (linii cyan), numărarea bucăților, linia punctată „just as long”, ecuația cu fracții puse una peste alta (a×k / b×k). Numere nevalide → 2/3, ×4.
- `TenthsBoard.tsx` (op `tenths`, „Tenths & Hundredths”, short „Tenths”, #5fb3a6): N1 = sutimile 1…99 (0.01–0.99, decis implicit — Julian n-a răspuns la întrebare); pătrat 10×10 (coloane = zecimi teal, pătrățele = sutimi lavandă), tabel Ones · Tenths · Hundredths, axa 0…1 cu marcaj, „t/10 + h/100 = v/100”. Forma lată e joasă (VH 268: tabelul și axa lângă pătrat) ca pe telefonul orizontal să fie mai mare; etichetele axei doar 0 / 0.5 / 1 sub 520px.
- Legat în: types.ts, registry, grades.ts (clasa 4), roadmapScript (gata), useProblem (generare), ControlsColumn (fără comutatoare / drumuri), tours/shared NAMES, MathExplorer (Testing: „coming soon”; Lessons: mesajul general „coming soon”). Keyframes efCutIn / thFillIn în PageStyles.css.
- Verificat: desktop 1456×828, tabletă 768×1024, telefon 375×812, orizontal 844×390 (în repaus și în timpul explicației; pane-ul ascuns pune explicația pe pauză, așa că finalul nu a fost văzut integral).

### Iterația 901 — Log out: fără luminare la final pe telefon (confirmat de Julian pe telefon)
- Julian: înainte de pagina de start, Roadmap-ul se lumina puțin, apoi dispărea. Cauza: întunecarea finală pornea de la 0.85, dar vălul era la 0.9 (it. 899) → un pas mai luminos. Acum 0.9 → 1 în 500 ms; aplicația nu se mai stinge separat sub văl.
- Sub văl, după ce pagina de start e gata: 2 cadre + 250 ms ca straturile grele ale emblemei (R1) să fie desenate înainte ca vălul să se ridice.

### Iterația 900 — Log out cu un singur text; serverul de dev deschis de pe telefon
- Log out: un singur text, „Logging you out…”, de la început până la sfârșit (Julian a ales din două variante).
- `next.config.ts`: `allowedDevOrigins` (192.168.*.*, 10.*.*.*, 172.16.*.*, *.local) — `pnpm dev` deschis de pe telefon la http://<IP Mac>:3000. Doar pentru dev; după schimbare, serverul se repornește.
- `lib/pbkdf2.ts` (nou): PBKDF2-HMAC-SHA256 în JS simplu. Pe http://<IP> (pagină nesigură) `crypto.subtle` lipsește → Sign in cădea la `importKey`. `fingerprint()` folosește varianta JS doar când nu există Web Crypto; verificat identic cu Node `pbkdf2Sync` (3 cazuri), ~0,25 s pe Mac.
- Atenție: telefonul deschide de obicei site-ul publicat (GitHub Actions), nu serverul local — schimbările necomise/neîmpinse nu apar acolo.

### Iterația 899 — Log out: fără clipire, cu 25% mai scurt
- Julian: textul „You've been logged out” apărea/dispărea, iar spre final fundalul sclipea. Textul nu mai pulsează; cel nou se încrucișează peste cel vechi (fără gol). Fereastra fără backdrop-filter, aplicația se stinge doar prin opacitate. Sub văl, intrarea paginii de Sign in e terminată imediat (`an.finish()` pe animațiile finite, nu pe inelul care se rotește) — vălul se stinge peste o pagină liniștită. Toate duratele ×0,75 (rotația cercurilor neschimbată).

### Iterația 898 — Sign in pe telefon: un văl peste schimbarea paginii 
- Julian: după 897 tot clipea pe telefonul vertical (fereastra Working dispare, apoi o sclipire, apoi Roadmap). Acum pagina de start nu se mai stinge ea însăși: un văl închis (#0b0e13, fixed, z maxim, în <body> — ca la Log out) vine peste tot în 550 ms, rămâne peste schimbarea paginii, se retrage în 500 ms abia când `.rm` (Roadmap) există (+120 ms). Orice cadru intermediar e sub văl.

### Iterația 897 — Sign in pe telefon: fără sclipire între „Signing you in…” și Roadmap 
- Julian: pe telefon (vertical și orizontal), după Sign in, fereastra Working clipește o dată înainte de Roadmap. Cauze probabile (ca în R1): `.site-bg` primea `filter: blur(3px)` la ieșire — un filtru peste toată pagina, cu masca și glow-ul emblemei înăuntru, forțează Chrome Android să recompună straturile; Working avea `backdrop-blur`, pe care Chrome îl abandonează brusc când un strămoș devine translucid. Acum: doar opacitate la ieșire (app/(site)/page.tsx), Working fără backdrop-blur, fond /90 (fields.tsx).
- Nu se poate reproduce în emulator (ca R1) — de verificat pe telefonul lui Julian.

### Iterația 896 — Explain to Me · New Numbers · Stop · All steps teșite ca Yes / No
- Macheta 8856e861 (aprobată). PageStyles.css .mx-act / .mx-allsteps (+ is-open): gradient orizontal cu muchie închisă (--d), dungă luminoasă la 5 px (--l), culoarea de la 12 px, mai luminos la mijloc — dungile cu lățime fixă; padding-inline ≥ 0.875rem. ActionButtons (telefon): FitScale pad 28 (14 px de fiecare parte), Stop w-16 (era 14), tracking 0.6px pe telefon (era 1.5) ca textul să nu scadă mult.
- Verificat (textul față de margini, L/R): desktop 1322 și 1456×828 (inclusiv rândul de sus în explicație) 15 px; telefon 375×812 15 px, text scalat 0.92–0.97 (~11 px); 844×390 15 px. tsc 0, eslint 0 erori.

### Iterația 895 — test cronometrat (culori, baloane, minim pe clasă, sugestie); ceasul 00:00:00; butoanele teșite, mai închise
- Macheta de386fd5. SevenSeg: `formatElapsed` fără zecimi implicit (00:00:00 peste tot); `color` + `timerColor(left, limit)` (verde ≥ ½, galben ¼, roșu 0, lin). Timpul rămas rotunjit în sus la secundă.
- useAdditionTest: `bubble` (120 / 60 / 0), `closeBubble`, `limit`; balon la 2:00 (doar dacă limita > 2 min), 1:00, 0:00 — 5 s sau clic; ceasul oprit cât stă balonul + 2 s după; cel de la 0:00 termină testul când se închide. `TestResult.timed`.
- components/testing/TimerBubble.tsx + .mx-tbubble (globals.css): roșu metalic, dungi înguste, text alb gravat; `align` start/end/center (săgeata pe mijlocul ceasului, --ax măsurat), `below` (coloana din stânga: sub ceas, ca să nu acopere Learning · Lessons · Testing).
- TestSetup: avertisment „Too little time” — întrebări × s/întrebare (clasa 1: 20, 2: 15, 3: 12, ≥4: 12, fără clasă 15) × nivel (1 / 1.5 / 2 / 2.5); sugestie din ultimele ≤3 teste fără timer ale nivelului („Try N minutes, then a little less”).
- ControlsColumn: în Testing ceasul așezat prin măsurare (timerBox): eticheta la 18 px sub comutator, sau sub rândul de tab-uri pe tabletă — înainte depindea de drum (Learning 18 px, Lessons 46 px: lineTop nemăsurat).
- testUi: toate butoanele PUSH (Start test, Show me how, Cancel, Retake, New test, Resume, Close, Primary) și NAV în rețeta Export PDF (lumină verticală + gradient orizontal cu margini închise și dungi înguste), culori mai închise pe aceleași nuanțe, text #eef1f3 gravat.
- Verificat: desktop (1 min: balon 0:00 sub ceas, ceas roșu, rezultatele), telefon 375×812 (setup cu avertisment, ceas verde, balon la dreapta, testul se termină), 844×390, 768×1024 (eticheta la 18 px sub tab-uri). tsc 0, eslint 0 erori.

### Iterația 894 — ceasul din Testing: 18 px sub comutator, colțuri mai rotunjite, fără zecimi pe telefon
- Julian (macheta ad1cfbed, varianta A): SevenSeg ROUND 0.045 → 0.09 (~2 px, toate ceasurile); desktop / tabletă: „TIME ELAPSED” la 18 px sub Learning · Lessons · Testing (ControlsColumn, -top-[7.5px] pe eticheta absolută; linia coloanei neschimbată), format complet 00:00:00:0; telefon (ControlsColumn md:hidden, TestRunning md:hidden): `formatElapsed(ms, false)` → 00:00:00.
- Verificat: desktop 1322 — 130.5 → 148.5 (18 px). tsc 0, eslint 0 erori.

### Iterația 893 — ✕-ul din colț la fel în toate ferestrele aplicației
- Julian: ✕-ul ferestrei Export PDF era mai mic; toate uniforme (recomandarea mea, aleasă). Scoase clasele mx-corner-sm (Upload, 40 × 36, it. 837) și mx-corner-xs (Export PDF, 32 × 29, it. 839) din LinesUpload.tsx, ExportPdf.tsx și globals.css → toate ferestrele din aplicație au ✕-ul de bază 44 × 40 pe desktop (dialogurile de confirmare, „You're logged out”, Upload, Export PDF); pe ecran tactil toate rămân 30 × 28. Site-ul (Grade, How it works) neatins: 43 × 39.
- Verificat în cod (nicio altă regulă pentru aceste ferestre); în browser nu — panoul era delogat, Chrome deconectat. tsc 0, eslint 0 erori.

### Iterația 892 — iconița PDF detaliată, în relief, pe toate butoanele de export
- Julian: o iconiță PDF foarte detaliată, în relief, vizibilă, peste tot unde e PDF. ExportPdf.tsx PdfIcon (ICON = <PdfIcon />, 22 px, era 15 px de contur): foaie albă (gradient, margine stângă luminată, umbră jos), colțul îndoit cu umbră, trei rânduri gri, panglică roșie (capătul stâng îndoit în spate, dungă de lumină sus, „PDF” alb cu contur roșu închis — paint-order stroke), insignă verde rotundă cu luciu și săgeată albă în jos, drop-shadow. Gradientele cu id-uri unice (useId) — aceleași id-uri pe două iconițe se strică dacă una e ascunsă. Original, nu logo-ul Adobe.
- Unde: toate butoanele PDF folosesc ICON — „Export PDF · All N lessons”, „Export PDF · This lesson” (fiecare lecție, toate operațiile), Export PDF din fereastră. Testele nu au încă export (pasul din plan).
- Verificat: Division → Lessons (lista și lecția 1), fereastra Export; iconița mărită 200 / 64 / 32 / 22 px (captură trimisă). tsc 0, eslint 0 erori.

### Iterația 890–891 — Export PDF: Colour | Grey unit, cu efect de apăsare; se schimbă și trăgând
- 890 (Julian: prea plat, nu știi care e apăsat; după o probă cu taste separate — „vreau împreună"): globals.css .mx-cg-tray / .mx-cg-key — o singură pastilă (rounded-full, overflow hidden), jumătatea neapăsată în relief (lumină sus, umbră jos, stinsă: saturate .45 brightness .72; hover .7 / .9), cea apăsată împinsă înăuntru (umbră adâncă sus în interior, textul 1 px mai jos, culori pline, bold); granița dintre ele 0.5 px rgba(0,0,0,.35) (Julian: mai discretă).
- 891 (Julian): se poate trage — degetul (telefon, tabletă) sau mouse-ul ținut apăsat (desktop): spre dreapta Grey, spre stânga Colour, după 14 px (pointer events pe radiogroup, setPointerCapture, touch-pan-y; clicul de după o tragere e oprit — onClickCapture); clicul simplu ca înainte.
- Verificat (700×900): tras dreapta → Grey (clicul de la final ignorat), tras stânga (touch) → Colour, clic Grey / Colour. tsc 0, eslint 0 erori.
- (după 891, încercat și anulat — Julian) FĂRĂ hover pe jumătatea aleasă: ar sugera o acțiune, iar un clic pe ea nu face nimic; hover doar pe jumătatea care se poate alege.

### Iterația 889 — butoanele Explain to Me · New Numbers · Stop · All steps; comutatorul de moduri; Export: Total pages, Format A4
- Explain to Me / New Numbers / Stop (după probe pe ecran): PageStyles.css .mx-act (+ -ex / -new / -stop) — fiecare culoare mai închisă, gradient pe orizontală (mai luminos la mijloc) sub un luciu (jumătatea de sus luminoasă, cea de jos umbrită), text alb metalic gravat (text-shadow sus închis / jos lumină); Stop mai roșu (#e24a4a margine, #a82a2a → #4c0c0c). Hover: puțin mai închis + strălucire; apăsat: 1 px în jos; Explain dezactivat: gri ca înainte; New Numbers 60%, Stop 40%. --mx-gloss în :root.
- All steps: aceleași colțuri (0.75rem = rounded-xl), aceeași rețetă de gradient (verde-petrol), textul alb-argintiu cu gradient (background-clip: text) și gravat; în caseta de sub controale ([data-band-col]) pe un rând întreg, cât Explain to Me (28–191 la 820 px); conținut centrat, 41.5 px stânga = 41.5 px dreapta (varianta A a lui Julian); în rândul titlului marginile ca Stop (12 px) — ActionButtons: și Explain / New Numbers au acolo px-3 (erau px-5 / px-4).
- Comutatorul Learning · Lessons · Testing: SlideToggle `square` — caseta rounded-[0.6rem], butonul care alunecă rounded-[0.42rem] (nu mai e pastilă); centrarea măsurată: textele exact pe mijlocul jumătăților.
- Export PDF: glitch-ul „butoanele ies din fereastră, apoi revin” (reprodus pe telefon: „Counting the pages…”, lung și nowrap, împingea coloana din dreapta +23 px) — acum „…” cât se numără; Total pages în stânga (eticheta mică, numărul 1.5rem alb metalic gravat — cu 25% mai mic, „Format A4” dedesubt); Colour | Grey + butoanele în colțul din dreapta-jos, 11 px de marginea dreaptă = 11 px de cea de jos (măsurat desktop și telefon); fereastra 27rem.
- Verificat: 820×640 (caseta în coloană, în timpul explicației), 1719 (rândul titlului: toate 12 px), 375×812 (butoanele, fereastra Export). tsc 0, eslint 0 erori.

### Iterația 888 — Export PDF: rândul paginilor și Colour | Grey reașezate; Colour în RGB stins, Grey gri metalic
- Julian: „52 pages · A4" la stânga, sub ✓ (fără indentare, pe un rând); Colour | Grey în dreapta, exact cât Cancel · Export PDF dedesubt (o grilă cu 2 coloane: coloana din dreapta comună), marginea stângă a comutatorului deasupra lui Cancel, cele două jumătăți egale; 24 px de la ultimul rând (Try it answers…) la comutator și 24 px de la comutator la butoane (măsurat). Rândul Done · Saved as: mt-6, sub ele. Pe telefon încape.
- Comutatorul (după probe: violet, magenta→violet→cer, curcubeu, pastel, RGB vivid): fiecare jumătate arată ce înseamnă — Colour: RGB stins (#9e3d4a → #3f7d5c → #3d5f9c) cu luciu (jumătatea de sus mai luminoasă), text alb cu umbră; Grey: gri metalic închis (#5f656c → #3e4349 → #2c3035), lumină sus, umbră înăuntru, litere alb-argintii. Aleasă: plină, text îngroșat; cealaltă: opacity 45%, saturate 50%, hover 75%.
- Verificat în aplicație (700×900, 375×812), capturi trimise. tsc 0, eslint 0 erori.

### Iterația 887 — butoanele ferestrelor mai departe de ce e deasupra (+20 px) și 5 px mai la stânga
- Julian: Cancel / Export PDF prea aproape de Colour | Grey — în toate ferestrele. Export PDF: rândul de butoane și rândul Done · Saved as mt-4 → mt-9 (16 → 36 px), mr-[5px]; Upload: mt-4 → mt-9, mr-[5px]; dialogurile de confirmare (dialogs.tsx — testul, Log out, Back): mt-5 → mt-10 (20 → 40 px), mr-[5px].
- Ferestre cu role="dialog" în proiect: doar acestea trei + turul (HowItWorks, fără butoane de acțiune de acest fel).
- Verificat (700×900): Export PDF — 36 px sub Colour | Grey, 26 px de la marginea dreaptă (era 21); Upload — 36 px sub ultima regulă; dialogul „Do you really want to leave this test?” (test pornit, apoi Yes) — 40 px sub text, 30 px de la dreapta. tsc 0, eslint 0 erori.

### Iterația 886 — butoanele ferestrelor: principalul verde stins, renunțarea zmeuriu #6e3142
- Julian (după probe în aplicație: #839696, #6b7a7a, #535f5f, #475252, #873131, #703131, #8a3d53 → #6e3142, aceeași nuanță ca #8a3d53, mai închisă, ca verdele să conducă): testUi — DIALOG_YES_SOFT (dungile laterale #79a591 → #557a69) pentru butonul principal; DIALOG_CANCEL (fost DIALOG_GREY) #6e3142, capetele #2c111b, pentru Cancel / No / Close-ul de după Done.
- Unde: Upload (Choose file, Draw, Cancel); Export PDF (Export PDF, Cancel, Close după Done — Close rămâne Close: exportul e făcut, nimic de anulat); dialogurile de confirmare (dialogs.tsx: OK / Yes și No — folosite de test, Log out, Roadmap back). DIALOG_YES / DIALOG_NO rămân definite, nefolosite. Neatinse: Close roșu din Show me how (oprește o demonstrație), Cancel test (roșu, gravă).
- Verificat: Upload și Export PDF în aplicație (capturi trimise); dialogurile — doar în cod (o apăsare de verificare pe Log out a delogat panoul: Log out din Lessons nu cere confirmare — Julian trebuie să se logheze din nou în panou). tsc 0, eslint 0 erori.
- Roadmap (884, comis ce5a9b9): neschimbat, încă în cod.

### Iterația 885 — fereastra Upload: Cancel gri #839696, Choose file ca Export PDF
- Julian (după mostre): Choose file / Choose another exact ca butonul Export PDF (DIALOG_YES + TIGHT + DIALOG_HOVER) cu semnul de încărcare; Cancel gri #839696, teșit la fel (testUi: DIALOG_GREY — margini #4f5c5c, aceeași lumină sus / umbră jos ca DIALOG_YES).
- Lecție: mostrele din vizualizator cu <button> ies FĂRĂ culoare (vizualizatorul își pune stilul pe butoane) — pentru mostre de butoane: <span> cu stil inline, sau captură din aplicație.
- Verificat pe desktop (captură trimisă lui Julian). tsc 0, eslint 0 erori.

### Iterația 884 — Upload: Cancel în loc de Close; Roadmap pe telefon: cardul ales nu mai coboară apoi urcă
- Upload (Slope & Lines): „Cancel” în stilul butonului Cancel din fereastra Export PDF (SHOW_ME), în locul lui Close roșu (883).
- Roadmap, telefon vertical, pagina derulată: pickSchool — cât se strâng celelalte școli, body.style.minHeight ține înălțimea paginii (nimic nu e mutat forțat) și derularea scade, cadru cu cadru, exact cât a urcat cardul ales din cauza celor de deasupra (s0 − mutarea), timp de 1 s; apoi înălțimea e lăsată — dacă pagina nu mai poate sta atât de jos (Elementary: nimic deasupra), alunecă acolo în 450 ms în loc să sară.
- Verificat (375×812, derulat 122 px): Middle — stă, apoi urcă 324 → 239, în jos total 2 px (rotunjiri); High — 526 → 239, 0 px în jos; Elementary — stă în timpul strângerii, apoi coboară lin 83 px (pași ≤ 12 px; înainte: salt de 83 px într-un cadru). Pagina sus (nederulată): neschimbat. tsc 0, eslint 0 erori.

### Iterația 883 — fereastra Upload (Slope & Lines): butonul Close lângă Choose file
- Julian: un Close lângă Choose file, ca la celelalte ferestre. Butonul roșu al ferestrei de test (CLOSE + TIGHT + DIALOG_HOVER — se întunecă la hover), în stânga lui Choose file; închide ca ✕-ul din colț. Verificat pe desktop și telefon (încape pe un rând cu Choose file; după alegere, Close · Choose another · Draw — flex-wrap). tsc 0, eslint 0 erori.
- Găsit (reparat în 884): Roadmap pe telefon vertical, derulat în jos, Middle / High School — cardul ales coboară (324 → 379 px), apoi urcă (→ 244). Cauza: pickSchool strânge pe telefon și școlile de DEDESUBT; pagina devine mai scurtă decât derularea, browserul o mută forțat în sus (scrollY 117 → 0) și împinge conținutul în jos; apoi strângerea celor de deasupra îl urcă. Propunere: pe durata strângerii, pagina își păstrează înălțimea (min-height) și derularea scade cât s-au strâns cardurile de deasupra — cardul stă sau urcă, niciodată în jos.

### Iterația 882 — Money & Time: comutatoarele în coloană, sub caseta Explain to Me, unul sub altul
- Julian: Money | Time și Read clock | Read digital aliniate sub Explain to Me pe desktop, tabletă și telefon, unul sub altul, fără să schimbăm funcționarea și aspectul.
- Comutatoarele mutate din tablă în components/operations/moneytime/MtSwitches.tsx (MtSwitch which="kind" | "clock"; același aspect; `fill`: cât lățimea dată, tastele după lungimea cuvântului, litere ca pe telefon — 0.66rem, px-1, tracking-wide — ca „Read digital" să încapă). MathExplorer: două sloturi BandWide (hidden md:block, w-[11.45rem]) sub casetă, ca la Slope & Lines; coloana arătată și când caseta e pe rândul titlului (bandInline) pentru moneytime. Tabla le păstrează doar sub md (telefon vertical, pe un rând la marginile casetei — 881).
- Verificat: 1280×800 — ambele 17.4–206.8 = caseta, fără depășire; Money: doar primul; 768×1024 — 14.8–204.2 = caseta; 812×375 — 11–368 = caseta; 375×812 — pe tablă, 8 / 362; desktop lat — sub Step delay, 11.45rem ca Slope & Lines. tsc 0, eslint 0 erori.

### Iterația 881 — verificările rămase: Place value, Money & Time
- Place value (1st, deschis din Roadmap): pe telefon vertical doar Step delay, la marginea stângă a casetei (8 px) — în regulă.
- Money & Time (2nd): comutatoarele de pe tablă (Money | Time, Read clock | Read digital) erau centrate, 10–349 px; acum useAlignToBand pe telefon vertical + justify-between: Money | Time de la marginea stângă (8), Read clock | Read digital până la cea dreaptă (362 — marginea zonei care taie tabla); doar Money: la stânga. Fără scroll orizontal. tsc 0, eslint 0 erori.
- Rămas neatins: tastele Probabilities (centrate, în tabla mai îngustă decât caseta — ar trebui lărgită tabla).

### Iterația 880 — controalele aliniate la marginile casetei Explain to Me / New Numbers / Stop
- Julian (mostra aprobată): pe telefon, controalele de sub casetă la marginile ei — coloana stângă la marginea stângă, roțile din dreapta la marginea dreaptă; m și b mai mici (1.9 → 1.6rem), b lângă „=" ca m (justify-end gap-1.5).
- Mecanism nou: components/explorer/alignToBand.ts — useAlignToBand(ref, on, when?): elementul ia lățimea casetei ([data-band-col] vizibil) și stă exact sub ea; marginile îl lasă fără lățime proprie în pagină (nimic nu se lățește); scade alunecările (translate) strămoșilor; se oprește la marginile a ceea ce taie board-ul; desenele puse peste locurile lui (roțile m / b, scalate) ținute înăuntru (măsurate față de locul lor — nu oscilează). BandWide.tsx: învelitoare cu hook-ul.
- Slope & Lines: telefon vertical — rândul de controale (LinesBoard compact) aliniat (8 → 363 px la 375); culcat: ca înainte. Desktop / tabletă (coloana din stânga): Draw line | Read graph, Formula, Bigger numbers / Decimal în BandWide — exact cât caseta (erau 6 px mai înguste).
- Toate operațiile, telefon vertical: grila comutatoarelor (ControlsColumn) cât caseta — Whole/Decimal de la marginea stângă, Natural/± până la cea dreaptă; Step delay, Classic, Equal decimals, Remainder/Decimals la fel. .steps-scroll pe telefon vertical cu 3 px mai la stânga (pl compensat), lățimea graficului Lines fără padding-ul lui (fără scroll de 1 px).
- Neatinse: tastele de tip de la Probabilities (parte din tablă, centrate); Place value / Money & Time au doar Step delay (deja la margine).
- Verificat (emulat): 375×812 Lines (stânga 8 = caseta, roțile până la 362/363), Addition, Multiplication, Division, Fractions, Probabilities; 812×375 Lines ca înainte; 768×1024 și 1280×800: comutatoarele = caseta (14.8–204.2 / 17.4–206.8); desktop lat: neschimbat; fără scroll orizontal. tsc 0, eslint 0 erori.

### Iterația 879 — grades 1 to 12; Upload m and b; exemplul 4 + limita 100 KB; Export PDF Colour / Grey
- Pagina de start: „…fractions, probabilities and more — … for grades 1 to 12.”; What we do: „Made for grades 1–12”. (Explore math: „Six operations, three grades” — neschimbat încă.)
- Slope & Lines: butonul „Upload m and b” cu litere mici, m cyan (#22d3ee), b roz (#f472b6), ca în ecuație. Fereastra Upload: exemplul 4 „Many on a row, no first row” (2,1,5,3 / 1,6,4,2 — 4 lines), exemplele pe 2 coloane; regula „Files up to 100 KB. A bigger file is not read.” (UP_KB = 100 în linesUploadStore; eroarea spune limita).
- Export PDF: Colour / Grey (radiogroup lângă „N pages · A4 ·”); Grey = fiecare pagină trecută în gri (toGrey, Rec. 601) înainte de JPEG.
- Verificat: fereastra Upload (4 exemple 2×2, regula 100 KB), butonul; PDF Grey cu toate cele 15 lecții (52 pagini) — toate imaginile cu R = G = B. tsc 0, eslint 0 erori.

### Iterația 878 — NOTES: secțiunea permanentă „Repere” + R1 (sclipirea panourilor)
- Julian: o secțiune de repere care nu se șterge niciodată, doar pentru schimbări mari / buguri grele (nu retușuri), ca să putem da backtrace la depanare. Adăugat „## Repere” înainte de Decisions, regula în §0b, primul reper R1: sclipirea Learn / Explain / Explore pe telefon — simptom, cauză (glow-ul emblemei + z-index negativ), soluție, animațiile finale, ce nu a ajutat, cum am găsit-o.

### Iterația 877 — Explore pe telefon: înapoi la jumătățile drepte pe 45°
- Julian (S26 Ultra): Learn și Explain din 876 perfecte, nimic de schimbat; Explore B (diagonala adevărată, ferestre rotite) sclipea jos, unde se vede cercul mare al emblemei. Pe telefon (onPhone) Explore revine la varianta A: două jumătăți drepte (dreapta din dreapta-sus, stânga din stânga-jos, drum la 45°, it. 787/842). Tabletă / desktop: tăietura pe diagonală, neschimbat.
- Verificat (emulat 375×812): Explore — jumătățile drepte (pornesc la [321,−146] / [−146,146]), panoul opac la final, fără erori. tsc 0, eslint 0 erori.

### Iterația 876 — Explain din centru spre margini; Explore pe diagonala adevărată și pe telefon
- Julian (după mostra cu Learn / Explain / Explore A-B-C): Learn rămâne (de la margini spre centru); Explain invers — fiecare jumătate pornește peste linia din mijloc (sus +25%, jos −25%) și se deschide spre locul ei; Explore varianta B (aleasă de Claude, aprobată): tăietura colț la colț, cele două triunghiuri din colțurile lor — ca pe tabletă / desktop (786). Toate pe toate ecranele.
- Pe telefon Explore folosea jumătăți drepte (787) din cauza sclipirii — care era glow-ul emblemei (875), acum scos pe telefon vertical; deci ferestrele rotite ale diagonalei și pe telefon.
- Verificat (emulat): 375×812, 812×375, desktop — Learn de la margini, Explain ambele jumătăți pornesc din mijloc, Explore triunghiurile din dreapta-sus / stânga-jos; pagina nu se lățește (scrollWidth = lățimea ecranului tot timpul), panoul opac la final, fără erori. tsc 0, eslint 0 erori.

### Iterația 875 — Sclipirea Learn / Explain / Explore GĂSITĂ: glow-ul emblemei; animațiile vechi înapoi, testele scoase
- Testele lui Julian (874, Samsung S26 Ultra, Chrome): fără sclipire cu ?gc=nofilter (emblema fără drop-shadow) și ?gc=nomask. Ales (Julian): fără glow, doar pe telefonul ținut vertical (site.css: @media (width < 48rem) and (orientation: portrait) — cele trei straturi ale emblemei filter: none); telefon culcat, tabletă, desktop: cu glow, ca înainte (pe telefonul culcat n-a sclipit niciodată). Diferența de aspect pe telefon: aproape nevăzută (emblema la 20%).
- Animațiile de dinainte înapoi (Julian): Learn din stânga și dreapta spre mijloc, Explain de sus și de jos, Explore pe diagonală (pe telefon jumătăți drepte, 45°) — inversul din 872 scos; opacitatea plină de la 45% din drum (871 scos). Rămân din încercări (nevăzute, inofensive): jumătățile în pagină (846), fără tăietură laterală (855), panoul transparent sub ele cu strat propriu, la întâlnire 25 ms → panoul întreg → 75 ms → jumătățile scoase (858–862), emblema la z 0 sub conținut la z 1 (873). Scoase: toate variantele ?gc (gcTest, html[data-gc], gcNeg), site-calm (870), site-glide (868 — alunecarea noastră oprește din nou fundalul, ca la orice scroll), site-hold.
- Verificat (emulat): 375×812 — filtrele emblemei none ×3, toate trei panourile intră de la margini spre mijloc, panoul opac, fără erori; 812×375 și 768×1024 — cu drop-shadow, animațiile la fel. tsc 0, eslint 0 erori.

### Iterația 874 — TEST: părțile scumpe ale emblemei, pe rând (?gc=nowc / nofilter / nomask / promo)
- Julian (873, z-index pozitiv: tot apare; întreabă dacă să mărim z-index-ul): mărimea nu contează, doar ordinea și semnul. Din aceleași surse (prea multe straturi ținute de placa video → evacuate și redesenate = pâlpâire; will-change, mask, filtre suprapuse): ?gc=nowc — fără will-change / backface pe straturile emblemei; ?gc=nofilter — fără glow (drop-shadow); ?gc=nomask — fără marginea estompată; ?gc=promo — conținutul paginii strat stabil, contain: layout paint + will-change: transform (fixul propus în issue-ul jadwal). Implicit: 873. Pe telefon: Julian.

### Iterația 873 — Emblema din fundal fără z-index negativ (găsit pe net, la cererea lui Julian)
- Julian: să căutăm pe net. Găsite: un site al cărui fundal pâlpâia / dispărea pe Chrome pentru Android avea straturi cu z-index −1 într-un container isolate (+ overflow, + will-change și mask suprapuse) — github.com/ji2v111/jadwal/issues/18; altul a scăpat de pâlpâire ținând un z-index negativ departe de grupul „negativ” al rădăcinii, pe care Chrome îl compune ca un singur strat cât tot documentul, redesenat la orice schimbare (și mai puține straturi will-change) — github.com/n1khil69/n1khil69.github.io/pull/37. La noi: cele trei straturi ale emblemei — fixed -z-10 în .site-bg (relative isolate overflow-x-clip), cu will-change, mask, drop-shadow — exact acest tipar.
- Acum (SiteShell): straturile emblemei la z-index 0 (nu −10), conținutul paginii (div-ul mx-auto) relative z-[1] — aceeași ordine pe ecran, fără strat negativ. ?gc=negz: ca înainte (state citit după montare). Jumătățile (z 40 în .site-bg) rămân deasupra conținutului.
- Verificat (emulat, 375×812): emblema z 0 ×3, conținutul z 1 relative; pagina arată la fel; atingerile în panou ajung la el. Pe telefon: Julian.

### Iterația 872 — Learn / Explain / Explore: invers — jumătățile pornesc din mijloc și merg spre margini
- Julian: reversul — din centru către extremități. Fiecare jumătate pornește din partea opusă locului ei, spre mijloc (cele două una peste alta acolo), și se duce la locul ei: Learn — stânga din dreapta, dreapta din stânga; Explain — sus de jos, jos de sus; Explore — pe aceeași diagonală, invers. Opacitatea 0 → 1 pe tot drumul (871), restul ca în 870. ?gc=inward: ca înainte (de la margini spre mijloc). Julian: doar pe telefon — și cum pe telefonul culcat nu a sclipit niciodată, doar pe telefonul ținut vertical; culcat, tabletă, desktop: ca înainte. Pe telefon: Julian.

### Iterația 871 — Learn / Explain / Explore: opacitatea jumătăților crește pe tot drumul, 1 abia la întâlnire
- Julian: transparența crește odată cu animația, 100% când se împreunează (era 100% de la 45% din drum). Cadrele-cheie: (deplasat, 0) → (pe loc, 1), aceeași ușurare. Restul ca în 870. Pe telefon: Julian.

### Iterația 870 — Learn / Explain / Explore: sfera nu se redesenează cât se deschide panoul (cercul se învârte mai departe)
- Julian (869: la fel; sclipirea exact când cardul devine întreg, la întâmplare): poate redesenarea fundalului cade pe același cadru. Cercul cu formule e rotit de placa video (nimic redesenat), dar sfera e redesenată de pagină ~15 ori pe secundă (MathLogo), cu straturile ei mari cu glow. Acum de la apăsare până la 400 ms după ce jumătățile pleacă: html.site-calm — sfera nu se redesenează (stă pe loc o clipă, apoi merge mai departe de unde era); nimic oprit și repornit, cercul se învârte. ?gc=nocalm: fără.
- Verificat (emulat, 375×812): toate trei — nicio redesenare a sferei până la ~400 ms după jumătăți, apoi la fiecare ~66 ms ca înainte; cercul niciun cadru în pauză. Pe telefon: Julian.

### Iterația 869 — Learn / Explain / Explore: jumătățile merg până la capăt (GAP 0)
- Julian: pe codul din 868, fără oprire la 0.5 px — animația de la cap la coadă; restul neschimbat (fără suprapunere, pauză 25 ms, panoul întreg sub ele, jumătățile scoase la 75 ms; fundalul se învârte neîntrerupt). Pe telefon: Julian.

### Iterația 868 — Learn / Explain / Explore: animația fundalului nu mai e oprită / repornită în timpul deschiderii
- Julian: sclipirea de la partea de jos a cardului apare în clipa în care animația fundalului pornește din nou. Fundalul (cercul cu formule, sfera) se oprea: de 863 (site-hold, până la 400 ms după jumătăți — de aceea s300 / s600 / s1000 mutau sclipirea mai târziu) și, din it. 805, la orice scroll (html.site-moving), inclusiv alunecarea noastră — repornea la 300 ms după ea, în mijlocul intrării panoului. Acum: site-hold (863) scos; alunecarea noastră (guideHand glideScroll) pune html.site-glide, pe care SiteShell îl lasă în pace — fundalul se învârte neîntrerupt cât se deschide panoul; scroll-ul făcut cu degetul îl oprește în continuare.
- Verificat (emulat, 375×812): toate trei — pagina alunecă 0 → 512, niciun cadru cu site-moving; un scroll de mână îl pune ca înainte. Pe telefon: Julian.

### Iterația 867 — 866 anulat (jumătățile invizibile lăsate în pagină: taburile pâlpâiau tare, panoul tot sclipea)
- Julian (telefon): 866 nu a rezolvat, iar taburile au început să pâlpâie puternic. GradeChips readus la 865: oprire la 0.5 px, pauză 25 ms, panoul întreg sub jumătăți, jumătățile scoase la 75 ms; fundalul oprit cât se deschide (863); testele s300 / s600 / s1000 rămân. Cea mai bună stare de până acum (862–863): taburile fără sclipire, panoul — rar, slab, partea de jos.

### Iterația 866 — Learn / Explain / Explore: jumătățile nu mai sunt scoase din pagină la final — doar invizibile, scoase la închidere
- Testele lui Julian (865): s300 / s600 / s1000 — sclipirea vine mai târziu, exact când jumătățile sunt scoase, oricât de târziu. În stop95 au fost scoase cât panoul de sub ele era încă transparent — fără sclipire; în 857 și 858–865 erau scoase peste un panou opac — sclipire (emblema desenată un cadru peste partea de jos a cardului). Acum, la SHOW (75 ms după ce panoul e întreg): jumătățile primesc opacitate 0 (pe straturile lor — fără reconstrucție), rămân în pagină (pointer-events none) până la curățarea efectului: panoul se închide (după animația de închidere) sau se deschide altul (după fade-ul celui vechi). ResizeObserver oprit atunci; site-hold eliberat la 400 ms.
- Verificat (emulat, 375×812): toate trei — după deschidere un singur cadru de jumătăți, opacitate 0, panoul opac; schimbând între ele rămâne mereu unul; la închidere scos după animație; butoanele panoului (Close, Start learning) primesc atingerile. Pe telefon: Julian.

### Iterația 865 — TEST ?gc=s300 / s600 / s1000: jumătățile stau mai mult peste panoul întreg (room scos)
- Julian (864: room nu ajută, chiar puțin mai rău — scos): prin partea de jos a cardului se văd √, ∞, graficul, integrala, parabola — stratul de bază al emblemei (20%, drop-shadow 24 px, mask, will-change). Deci nu panoul e „sub”: partea lui de jos nu e încă desenată de telefon când jumătățile pleacă (75 ms după ce e întreg) — pătrățelele de jos sunt desenate ultimele. În experimentul stop95 jumătățile au stat 1.5 s și nu a sclipit. Variante: SHOW 300 / 600 / 1000 ms (pauza 25 ms rămâne). Implicit: 75. Pe telefon: Julian.

### Iterația 864 — TEST ?gc=room: mai mult loc sub card după alunecare (80 px în loc de 16)
- Julian (863: tot la partea de jos, chiar cu fundalul oprit; el: fundalul nu se poate vedea dacă opacitatea nu scade). Opacitățile nu scad (verificat cadru cu cadru); dar un strat poate lipsi un cadru fără opacitate: pătrățelele (tiles) încă nedesenate — Chrome pe Android arată atunci ce e dedesubt; partea de jos a cardului, lângă marginea de jos a ecranului / sub bara browserului, e desenată ultima. ?gc=room: pagina alunecă astfel încât sub card rămân 80 px (pagina primește 96 px în plus la capăt, ca să poată aluneca atât; vârful cardului tot la ≥ 12 px de sus). Verificat (emulat, 375×812): implicit 16 px sub card, room 80 px. Pe telefon: Julian.

### Iterația 863 — Learn / Explain / Explore: și fundalul stă pe loc cât se deschide panoul (cu jumătățile oprite scurt)
- Julian (862: mult mai bine, sclipirea rară doar la partea de jos a cardului — unde emblema din spate se mișcă; două straturi animate unul peste altul): păstrăm jumătățile (0.5 px, 25 ms, 75 ms) și oprim animația fundalului. html.site-hold (ca în 848 / 850): de la apăsare (show și efectul de deschidere), prin alunecare și jumătăți, până la 400 ms după ce pleacă (cel mult 5 s) — cercul cu formule (CSS) și sfera (MathLogo) în pauză.
- Verificat (emulat, 375×812): toate trei — site-hold de la ~10–30 ms după apăsare, cercul în pauză în toate cadrele cu jumătăți, eliberat după. Pe telefon: Julian.

### Iterația 862 — Learn / Explain / Explore: jumătățile pleacă la 75 ms după ce panoul e întreg (era 100)
- Julian: SHOW 100 → 75 ms. Acum: oprire la 0.5 px, pauză 25 ms, panoul întreg sub ele, 75 ms, jumătățile pleacă.

### Iterația 861 — Learn / Explain / Explore: pauza 25 ms
- Julian: 50 → 25 ms. ?gc=p50 (860) și ?gc=p100 (858–859) pentru comparație.

### Iterația 860 — Learn / Explain / Explore: pauza de după oprire 50 ms (era 100)
- Julian: pauza 100 → 50 ms (cu jumătățile la 0.5 px). ?gc=p100 — cea de dinainte, pentru comparație; p150 / p300 rămân. (Notă: în 858 ?gc=p50, cu 1.5 px, adusese sclipirea — de verificat pe telefon.)

### Iterația 859 — Learn / Explain / Explore: jumătățile se opresc la 0.5 px una de alta
- Julian (telefon, 858): cea mai bună de până acum e cea implicită (oprire la 1.5 px, pauză 100 ms, panoul sub, jumătățile pleacă) — taburile nu mai sclipesc deloc, panoul doar foarte rar, slab, după multe încercări; p50 / p150 / p300 au adus sclipirea înapoi. Acum GAP 0.5 px (fiecare jumătate la 0.25 px de locul ei), restul la fel. Pe telefon: Julian.

### Iterația 858 — Learn / Explain / Explore: câte un lucru pe rând — oprire, pauză, panoul întreg sub jumătăți, apoi jumătățile pleacă
- Julian (857: oprite la 1.5 px, tot sclipește — la trecerea încrucișată din clipa opririi). În experimentul fără sclipire (stop95) lucrurile erau despărțite în timp; acum la fel, dar scurt: jumătățile se opresc la 1.5 px; PAUSE 100 ms nimic; panoul devine întreg dintr-odată, sub ele (nevăzut); SHOW 100 ms; jumătățile pleacă. Trecerea încrucișată (857) scoasă. TEST: ?gc=p50 / p150 / p300 — alte pauze.
- Verificat (emulat, 375×812): implicit — panoul întreg la +100 ms după oprire, jumătățile duse la +100 ms după; p300 — +300 / +100. Pe telefon: Julian.

### Iterația 857 — Learn / Explain / Explore: jumătățile nu se mai ating — se opresc la 1.5 px, apoi trecere încrucișată cu panoul
- Experimentul lui Julian (?gc=stop95): oprite înainte de atingere — fără sclipire, nici la oprire, nici la plecare. Deci sclipirea era chiar atingerea (două copii ale panoului lipite / suprapuse pe tăietură — OV 2 px — peste emblemă). Propunerea lui: oprire la 1–1.5 px, apoi trecerea mea.
- Acum: fără suprapunere (OV 0; ferestrele întoarse de pe desktop fără 1 px peste); fiecare jumătate se oprește la GAP / 2 = 0.75 px de locul ei, înapoi pe drumul ei (tăietură dreaptă: peste ea; Explore pe telefon: 0.75 în lateral și 0.75 vertical, 45°; ferestrele întoarse: pe drumul lor, pătrat pe tăietură) — între ele 1.5 px. În clipa opririi: jumătățile se sting și panoul adevărat se aprinde pe locul lor, 200 ms; apoi jumătățile pleacă. Panoul: strat propriu de la început (will-change), transparent cât vin jumătățile. Tamponul (855) și stop95 scoase.
- Verificat (emulat): 375×812 — Learn oprit la (−0.75, 0) / (175.75, 0) (cusătura la 175), Explain (0, −0.75) / (0, 243.75), Explore (175.75, −0.75) / (−0.75, 0.75); trecerea 0.99/0.01 → 0.37/0.63 → 0/1; jumătățile duse ~215 ms după oprire; desktop — toate trei fără erori. Pe telefon: Julian.

### Iterația 856 — TEST ?gc=stop95 (experimentul lui Julian): jumătățile se opresc la 95%, fără să se atingă
- Julian (855: tamponul a făcut-o mai pronunțată; probabil renunțăm la jumătăți și revenim la intrarea veche — Learn diagonal stânga-sus, Explain de sus, Explore diagonal dreapta-sus, gradeIn0/1/2, it. 527–533). Înainte, experimentul: ?gc=stop95 — jumătățile ajung la 95% din drum (5–7 px între ele), rămân 1.5 s, fără tampon, panoul transparent; apoi pleacă și panoul se aprinde singur (300 ms). Sclipire la oprire → sfârșitul animației; la plecare → scoaterea lor; deloc → atingerea.
- Verificat (emulat, 375×812): Learn oprit la (−5, 0) / (178, 0) față de panou, Explain (0, −7) / (0, 248), Explore (180, −7) / (−7, 7); pleacă la ~1.6 s după oprire; panoul transparent cât sunt ele. Pe telefon: Julian.

### Iterația 855 — Learn / Explain / Explore: cardul „tampon” sub jumătăți (ideea lui Julian) + fără tăietură laterală
- Julian (teste 854): noclip și vert cele mai bune; Explore: sclipire doar foarte jos, aproape imperceptibilă. Ideea lui (schița „tampon”, aprobată): sub jumătăți, pe locul panoului, un card închis, de culoarea și colțurile panoului (copiate din stilul lui), apare întâi (120 ms); jumătățile vin peste el — ce greșește telefonul la întâlnire cade pe el, nu pe emblemă; pleacă odată cu jumătățile (150 ms după atingere, panoul întreg sub el). ?gc=nobuffer: fără.
- Implicit acum: cadrul jumătăților nu taie pe orizontală (overflow-x: visible — ca noclip; .site-bg overflow-x-clip ține pagina de lățit), dar taie jos (overflow-y: clip — cu visible pagina creștea cât timp jumătatea de jos era sub ea: 1347 → 1441 px). ?gc=clip: ca înainte.
- Verificat (emulat): 375×812 — toate trei, tamponul rgb(15, 29, 34) / 16 px, scrollWidth 375, înălțimea paginii neschimbată în animație; desktop — toate trei, fără erori. Pe telefon: Julian.

### Iterația 854 — TEST: de ce Explain nu sclipește și Learn / Explore da (wipe scos)
- Julian (telefon, 852): Explain fără sclipire, Learn și Explore cu; taburile nu mai dispar (progres). ?gc=wipe (853): mult mai rău (masca redesenată la fiecare cadru) — scos.
- Diferența: jumătățile lui Learn și Explore vin din lateral, de dincolo de marginile ecranului (trec granița tăieturii: cadrul overflow hidden, .site-bg overflow-x-clip); ale lui Explain vin de sus și de jos, pe toată lățimea, fără să iasă din ecran pe orizontală. Variante: ?gc=vert — jumătățile lui Learn și Explore vin de sus și de jos (stânga de sus, dreapta de jos); ?gc=noclip — cadrul jumătăților nu taie; ?gc=round — poziții în pixeli întregi. Fără ?gc: 852.
- Verificat (emulat, 375×812): vert — Learn pornește (0, −134) / (173, +134), Explore (173, −134) / (0, +134), toate se termină pe panou; noclip și round ca 852 (round: −97 în loc de −96.5). Pe telefon: Julian.

### Iterația 853 — TEST ?gc=wipe (ideea lui Julian), lângă 852: panoul pe loc, o mască care se retrage de la margini spre mijloc
- Julian: în loc să unim bucăți, panoul întreg stă de la început pe locul lui, transparent, iar opacitatea vine de la margini spre centru, „ca două suluri”. ?gc=wipe (GradeChips): fără jumătăți; mask-image liniară cu margine moale (6%), mișcată din JS pe fiecare cadru (aceeași ușurare ca jumătățile, 1 s pe telefon): Learn din stânga și dreapta, Explain de sus și de jos, Explore din colțurile dreapta-sus și stânga-jos (to bottom left, 45°). La final masca rămâne pusă, complet opacă (linear-gradient(#000, #000)) cât e deschis — nimic nu se schimbă la capăt. Panoul cu will-change: opacity. Fără ?gc: 852.
- Verificat (emulat, 375×812): Learn oprit la ~16% — margini vizibile stânga / dreapta, mijlocul transparent; la final masca plină. Riscul: masca se redesenează la fiecare cadru (doar panoul, pe stratul lui). Julian compară pe telefon 852 cu ?gc=wipe.

### Iterația 852 — Learn / Explain / Explore: la atingerea jumătăților nu se mai întâmplă nimic (panoul deja acolo)
- Julian + Claude: orice se făcea panoului exact la atingere (arătat dintr-odată 783, mai târziu 843, transparent 844, aprins 851) făcea placa video să recompună straturile paginii peste emblemă — un cadru greșit. Acum: panoul e de la început un strat al lui (will-change: opacity, păstrat cât e deschis — nu se mai ia), transparent; în ultimele 12% ale mișcării jumătăților se aprinde sub ele (animație proprie, liniară), așa că la atingere e deja întreg; jumătățile pleacă după 150 ms, iar aprinderea e lăsată atunci (rămâne 1 — nicio schimbare; închiderea / schimbul își fac fade-ul lor). data-halves (844) scos.
- Verificat (emulat, 375×812): toate trei — opacitatea panoului 0 … 0, apoi ~0.38 și 1 la atingere; după: opac, fără animații rămase; închiderea se stinge ca înainte. Pe telefon: Julian. Dacă tot sclipește: pe telefon fără jumătăți (ca ?gc=nohalves).

### Iterația 851 — Learn / Explain / Explore: panoul se aprinde (160 ms) sub jumătăți, nu dintr-odată; 849 și 850 scoase
- Julian: 850 (fundalul oprit) nu a rezolvat; sclipirea e exact în clipa în care jumătățile se ating. Ce știm: fără jumătăți (?gc=nohalves) nu sclipește — acolo panoul se aprinde treptat (tranziția lui de 0.3 s); cu jumătăți, la atingere panoul devenea opac dintr-odată (într-un singur cadru, redesenat în straturile paginii, peste emblemă). Acum la atingere panoul se aprinde treptat, 160 ms (animație pe stratul lui), sub jumătăți, care pleacă la 320 ms.
- 849 (conținutul paginii un strat, will-change) și 850 / 848 (fundalul oprit) nu au ajutat — scoase, ca pagina să fie ca în nohalves (fundalul se mișcă, conținut fără strat propriu). Variantele ?gc= rămân deocamdată.
- Verificat (emulat, 375×812): toate trei — opacitatea panoului sub jumătăți 0 → 0.46 → 0.81 → 1, jumătățile duse ~330 ms după atingere. Pe telefon: Julian. Dacă nu ajută: pe telefon fără jumătăți (cum e nohalves, verificat curat de Julian) sau panoul dintr-o bucată.

### Iterația 850 — Learn / Explain / Explore: fundalul oprit complet cât se deschide panoul (848 readus, propunerea lui Julian)
- Julian (849 nu a rezolvat): oprim animația din fundal cât se deschide panoul, jumătățile rămân. 848 readus — scos din greșeală în 849: testul ?gc=nosphere oprea doar sfera, cercul cu formule (stratul rotit, it. 809, tot din 16 Dec) se învârtea mai departe; doar ?gc=nobg (tot fundalul oprit) nu sclipea. Acum de la apăsare (și când întâi se stinge panoul deschis — show) până la 400 ms după jumătăți (cel mult 5 s): html.site-hold — cercul (CSS, animation-play-state) și sfera (MathLogo) stau. Stratul stabil al conținutului (849) rămâne.
- Verificat (emulat, 375×812): toate trei — site-hold de la ~10 ms după apăsare până la ~400 ms după jumătăți; cercul în pauză în toate cadrele cu jumătăți. Pe telefon: Julian.

### Iterația 849 — Learn / Explain / Explore: conținutul paginii un singur strat, stabil (sclipirea pe telefon)
- Testele lui Julian (Samsung S26 Ultra, Chrome): fără sclipire la ?gc=nobg (fără emblemă) și ?gc=nohalves (fără jumătăți); cu sclipire la ?gc=norad și ?gc=nosphere — deci nu sfera, nu stratul triunghiului, ci jumătățile peste emblemă. 848 (emblema pe loc) scos.
- Cauza: straturile emblemei sunt ținute separat de placa video, așa că tot ce e în pagină deasupra lor e pus în straturi grupate după cum crede browserul; venirea / plecarea jumătăților (și panoul devenit opac, cu will-change scos — 844) îl făcea să le regrupeze: cuvintele și cardurile redesenate, iar un cadru se vedea emblema prin ele (uneori și taburile). Acum conținutul paginii (SiteShell: .site-content) e tot timpul un strat al lui (will-change: opacity — nu devine bloc conținător pentru ce e fixed în el); panoul nu mai primește / pierde will-change (data-halves: doar opacitate 0).
- Verificat (emulat, 375×812): toate trei, jumătățile exact pe panou, panoul opac la final, antetul lipit sus ca înainte. Variantele ?gc= rămân până confirmă Julian. Pe telefon: Julian.

### Iterația 848 — Learn / Explain / Explore: emblema stă pe loc cât se deschide un panou
- Julian (Samsung S26 Ultra, Chrome): sclipirea a apărut odată cu stratul nou, cu glow, al triunghiului sferei (it. 817, 16 Dec); el crede că panoul compus din două jumătăți și sfera învârtită în același timp se desenează „în antiteză”. Sfera se redesenează ~15 ori pe secundă, iar cu ea straturile mari cu glow ale emblemei — chiar când jumătățile se pun împreună deasupra lor.
- Acum, de la apăsare (alunecarea paginii, jumătățile) până la 400 ms după ce jumătățile se duc (cel mult 5 s), emblema stă pe loc: cercul cu formule și sfera în pauză (html.site-hold — GradeChips holdBg; site.css și MathLogo îl tratează ca site-moving). Variantele ?gc= (847) rămân deocamdată, pentru comparație.
- Verificat (emulat, 375×812): site-hold pornit la apăsare, cercul în pauză cât sunt jumătățile, oprit la ~400 ms după ele. Pe telefon: Julian.

### Iterația 847 — TEST (de scos): variante prin adresă, ca Julian să găsească pe telefon de unde vine sclipirea
- Julian: după 846 nicio schimbare pe telefon. În emulator sclipirea nu se vede, deci trei variante alese prin adresa paginii de start (GradeChips, gcTest): ?gc=nohalves — panoul fără intrare (doar apare); ?gc=onepiece — panoul vine dintr-o bucată (ca în 845); ?gc=nojump — pagina sare jos dintr-odată în loc să alunece (jumătățile rămân). Plus fundalul (Samsung S26 Ultra, Chrome; Julian: „ca și cum fundalul e redesenat deasupra cardului și a titlului”, apărut de curând — bănuiala: straturile emblemei, mai ales cel nou al triunghiului sferei, it. 817, cu glow, redesenate la fiecare pas al sferei): ?gc=nobg — fără emblemă; ?gc=norad — fără stratul triunghiului; ?gc=nosphere — sfera nu se mai învârte (html[data-gc], SiteShell / MathLogo / site.css). Fără ?gc: ca în 846. După răspunsul lui Julian: reparația adevărată și scoaterea testului.

### Iterația 846 — Learn / Explain / Explore: înapoi la jumătăți (Julian le vrea), dar în pagină, nu fixate pe ecran
- Julian: păstrăm animația de dinainte (jumătățile). 845 (panoul dintr-o bucată pe telefon) scos. Cauza sclipirii (845): stratul jumătăților era fixat pe ecran; după alunecarea paginii, bara de adresă a telefonului mută pagina, panoul cu ea, jumătățile nu. Acum stratul e în pagină (absolute, cât toată pagina, overflow hidden, în .site-bg — care are deja overflow-x-clip): jumătățile se mișcă odată cu pagina și cu panoul; urmărirea scroll-ului (it. 788) nu mai trebuie. Rămân: suprapunerea de 2 px (842), 45° pe telefon (842), panoul transparent dar desenat sub ele și jumătățile scoase la 100 ms (844).
- Verificat (emulat): 375×812 (cu un scroll de 40 px în mijlocul animației — jumătățile rămân exact pe panou: decalaj 0,0), 812×375, 768×1024, desktop — toate trei, decalaj 0,0 la final, pagina nu se lățește. Pe telefon: Julian.

### Iterația 845 — Learn / Explain / Explore pe telefon: panoul vine dintr-o bucată (fără jumătăți)
- Julian (telefon, după 844: sclipirea tot acolo; bănuiala lui — două animații care nu se înțeleg: pagina coboară și jumătățile se compun). Cauza cea mai probabilă: jumătățile sunt într-un strat fix pe ecran, iar după ce pagina alunecă în jos bara de adresă a telefonului se strânge și mută pagina sub ele — nu mai stau pe panou când acesta le ia locul (în emulator nu e bară, nu se vede).
- Pe telefon (onPhone: tot ce nu e desktop / tabletă mare, vertical și culcat) fără jumătăți și fără strat fix: panoul adevărat vine el însuși, în pagină (se mișcă odată cu ea): Learn se deschide în lateral din mijloc (scale 0.55 → 1 pe x), Explain în sus și în jos din mijloc (pe y), Explore pe diagonala de 45° din dreapta-sus (30% din latura lungă); 1 s, se aprinde până la 45%. Tabletă / desktop: jumătățile, ca în 844.
- Verificat (emulat): 375×812 și 812×375 — toate trei, niciun strat de jumătăți, pagina nu se lățește (scrollWidth = ecranul), panoul opac la final. Pe telefon: Julian.

### Iterația 844 — Learn / Explain / Explore: panoul adevărat desenat dinainte (transparent), fără stingerea unui strat cât ecranul
- Julian (telefon, după 843): sclipirea a rămas, iar taburile Learn / Explain / Explore dispăreau și apăreau la întâmplare (mai ales la Explore). 843 stingea (opacity) cadrul jumătăților — un strat fix cât tot ecranul — pe un telefon asta făcea taburile să pâlpâie: scos. Jumătățile se scot acum la 100 ms după, fără stingere.
- Panoul adevărat nu mai e ascuns (visibility: hidden — nedesenat, apoi desenat târziu) cât vin jumătățile: e transparent (data-halves: opacity 0 !important, will-change: opacity — un telefon îl desenează și îl ține gata); la întâlnire devine opac pe loc (tranziția lui de 0.3 s oprită două cadre), sub jumătăți.
- Verificat (emulat, 375×812): toate trei — transparent cât vin jumătățile, opac la întâlnire, jumătățile duse ~115 ms după; taburile opace. Pe telefon: Julian.

### Iterația 843 — Learn / Explain / Explore: predarea de la jumătăți la panou, fără gol
- Julian (după 842, pe telefon): sclipirea era la fel. Cauza mai probabilă: panoul adevărat stă ascuns (visibility: hidden) cât vin jumătățile, deci telefonul nu l-a desenat niciodată; la întâlnire era arătat și jumătățile luate după 2 cadre — un telefon îl poate desena mai târziu, iar câteva cadre locul rămânea gol (se vedea fundalul). Acum jumătățile (aceeași imagine, exact peste panou) mai stau 250 ms peste panoul arătat, apoi se sting în 150 ms; până se duc, urmează panoul la scroll. Oprit pe loc (end(true)): panoul arătat, jumătățile scoase imediat. Suprapunerea de 2 px și diagonala de 45° (842) rămân.
- Verificat (emulat): 375×812 — panoul arătat la ~1.2 s (Learn ~1.6 s), jumătățile duse ~420 ms după; 768×1024 — apăsări rapide pe toate trei: niciun rest de jumătăți, ultimul panou vizibil. Pe telefon: Julian.

### Iterația 842 — Pagina de start, Learn / Explain / Explore: fără sclipire când jumătățile se întâlnesc; Explore la 45° pe telefon
- Julian (telefon): la panourile Learn / Explain / Explore (GradeChips), în clipa în care cele două jumătăți se ating, fundalul se vedea câteva milisecunde. Cauza probabilă: jumătățile se întâlneau cap la cap, cu marginile netezite (antialias) pe fundalul paginii la poziții fracționare, și aveau mărimea panoului rotunjită (până la 0.5 px pe lângă el). Acum: mărimea exactă a panoului (fără rotunjire) și fiecare jumătate trece 2 px dincolo de tăietură, sub cealaltă — la întâlnire marginea moale cade pe cealaltă jumătate, nu pe fundal.
- Explore pe telefon: cele două jumătăți vin pe o diagonală adevărată de 45° (aceeași distanță pe orizontală și pe verticală: 30% din latura mai lungă a panoului); înainte 30% din lățime și 30% din înălțime — panoul fiind mai înalt decât lat, unghiul ieșea ~49°.
- Verificat (emulat): 375×812 — Explore pornește la (+146.2, −146.2) px / (−146.2, +146.2) px, toate trei se termină exact pe panou, suprapunere 4 px la tăietură; 768×1024 — toate trei se deschid, fără erori. Sclipirea în sine nu se vede în emulator: Julian verifică pe telefon (comis doar GradeChips, ca să-l poată încerca).

### Iterația 841 — Export PDF: Try it pe hârtie, răspunsurile la final
- Julian (planul din 16 Dec: PDF-ul lecțiilor complet; apoi teste unice cu cod, testul gol, rezultatele). Fiecare lecție cu Try it primește partea TRY IT: operațiile pe coloană — 3 exerciții unul lângă altul, fiecare coloana / tabla goală, cum începe (primul pas al demo-ului: căsuțe goale pentru răspuns și transport); celelalte (Probability, Slope & Lines, Place value, Money & Time) — 3 întrebări (makeRound) cu desenul lor și locul răspunsului (o căsuță; fracție: două căsuțe cu linie; alegere: opțiunile cu un cerc).
- Răspunsurile: la sfârșitul fișierului, de la o pagină nouă („Answers”, antetul spune Answers), lecție cu lecție: „Exercise 1: 47 + 38 = 85” (exprText = answerText(resultOf); cu semn: q.sx = q.sr; celelalte: q.answer). Fereastra: „Learn, Show me and Try it” și „Try it answers on the last page(s)”.
- Desenul se micșorează și după locul lui (trei exerciții pe un rând: lățimea celulei), nu doar 400 × 240. JPEG 0.92 (era 0.86; Julian: imagini bune) — Slope & Lines toate: 52 pagini, ~18 MB.
- Verificat: Fractions clasa 3 (31 pagini), Slope & Lines (52), pagini privite (exerciții, căsuțe, răspunsuri); Try it și Show me din aplicație merg ca înainte; telefon 375×812: fereastra încape. tsc 0, eslint 0 erori.

### Iterația 840 — Export PDF: Show me pas cu pas la adunare, scădere, înmulțire, împărțire, fracții
- pdfDemo.tsx: pașii lui Show me how (demoItemsOf — scos din Demo, același calcul: prima dată, greșeala de după primul exemplu) pe carduri de câte ≤ 6 pași, egale (7 = 4 + 3), numerotați în exemplu; lângă fiecare card coloana / tabla cum o lasă ultimul lui pas (DemoBoard: Column / DemoPane fără mișcare, nimic aprins); „Example n of N” pe primul card. Pașii „Press Check” lăsați afară. Loc în dreapta pentru eticheta „Carry” a rândului de transport (pr-14).
- lessonQuestions(def) (lessonExamples): exemplele unei lecții, scoase din Lesson — aceleași pentru lecție, Try it și PDF.
- Verificat: Addition (29 pagini; greșeala cu transportul uitat, în roșu), Multiplication clasa 3 (cu semn, tabla), Division (tabla împărțirii), Fractions (numitorul comun). Show me din aplicație merge ca înainte.

### Iterația 839 — Lessons: Export PDF (o lecție sau toate), cu text selectabil
- Julian (machete): niciodată „print” — exportăm un fișier. Iconița: o filă cu săgeată în afară (Tabler file-export), peste tot. Lista de lecții: „Export PDF · All N lessons” în rândul de sus al ramei (MathExplorer `extra`, LessonsExportButton din Lessons, lazy). Lecția deschisă: „Export PDF · This lesson” lângă titlul lecției (cele trei părți rămân pe un rând pe telefon). Telefon / telefon culcat: doar iconița și „PDF”.
- Fereastra (ExportPdf.tsx, stilul ferestrei Upload): titlul, breadcrumb-ul (Middle School › 7th grade › Slope & Lines, după clasa aleasă), ce intră (toate lecțiile / Lesson n · titlul; Learn [and Show me]), numărul exact de pagini (paginile se așază la deschidere). Export PDF → bara care pulsează, cu o lumină care trece, „Exporting lesson 4 of 15…” și procentul; la final bara verde, ✓ Done · Saved as <nume> și Close (fără Export again — fereastra se redeschide). Cancel oprește. ✕ 32 × 29 (.mx-corner-xs, doar pe ecrane fără touch; Julian: doar aici deocamdată, celelalte ferestre analizate mai târziu).
- Numele: grade7-slope-and-lines-all-lessons.pdf / grade7-slope-and-lines-lesson-03-m-the-slope.pdf (fără clasă aleasă: fără „gradeN-”). Folderul nu-l spunem (îl alege browserul).
- Paginile: A4 (794 × 1123 px), hârtie albă, fiecare desen cu cuvintele lui pe un card închis (ca în lecție), desenul ≤ 400 × 240 px (trei carduri pe pagină); antet (școala › clasa › operația, Lesson n · titlul), subsol (Math Explorer, Page n of N); fiecare lecție de la o pagină nouă; numele unei părți (LEARN / SHOW ME) ținut cu primul ei card. Conținut acum: Learn la toate operațiile; Show me unde exemplele sunt pagini (Probability, Slope & Lines, Place value, Money & Time). Urmează: Show me pas cu pas (adunare … fracții), apoi Try it cu răspunsurile la final.
- Cum: paginile așezate în afara ecranului (.mx-pdf: mișcările sărite la capăt), fiecare desenată la 300 dpi cu html-to-image (dependință nouă, instalată de Julian pe Mac — shell-ul meu e Linux, nu instalez în node_modules), JPEG 0.86; lib/pdfWrite.ts scrie PDF-ul singur (fără bibliotecă). Text selectabil (Julian): peste imagine, cuvintele paginii ca text invizibil (Tr 3, Helvetica WinAnsi), fiecare la locul lui, întins (Tz) cât cuvântul desenat — se selectează, se copiază, se caută; − → -, y₂ → y2, ✓ ✗ lăsate afară; spațiu doar unde e în text („m, the slope”).
- Capcană găsită: html-to-image copiază un <svg> întreg, cu <style>-ul lui — animațiile (lp-pop, lp-fade) porneau din nou în copie și punctele / ghidajele ieșeau invizibile. freezeSvgs: înainte de desen, aspectul fiecărei părți din SVG scris pe ea, animațiile oprite, <style>-urile scoase.
- Verificat: Slope & Lines toate (36 pagini, ~10 MB, câteva secunde), o lecție (3 pagini, 0.8 MB), Addition clasa 1 (11 pagini); imaginile paginilor privite (puncte, trepte, triunghiul rise/run, fracții, coloane); structura PDF (xref, lungimi) și pdfinfo / pdftotext pe un PDF scris de pdfWrite: titlul și textul corecte. Telefon 375×812, 812×375, desktop: butoanele fără suprapuneri, fără scroll orizontal. tsc 0, eslint 0 erori (21 avertismente).

### Iterația 838 — Upload m & b: două puncte pe dreapta activă
- Julian (varianta A): pe dreapta aleasă (cea groasă) două puncte, cu linii punctate până la ambele axe în culoarea dreptei, valorile x și y colorate pe axe și eticheta „(x, y)” fără fundal, care nu calcă pe nicio dreaptă, linie punctată sau pe cealaltă etichetă. Varianta B (același x pentru toate dreptele) — mai târziu.
- LinesBoard: upPts — perechea de x din [2,6], [2,5], [2,4], [1,4], [1,3], [1,2], [1] care încape (x ≤ 85% din axa x, y ≤ 90% din axa y); doar când nu rulează explicația. Numerele proprii ale axelor prea aproape de cele ale punctelor: ascunse (nearUpX / nearUpY).
- Eticheta: 8 locuri lângă punct, apoi un inel la 24 / 36 / 50 / 64 în 8 direcții; costul = afară din grafic 100 + drepte tăiate × 10 + locuri ocupate (ghidaje, puncte, prima etichetă) × 5 + distanța; se ia cel mai mic. Cutia textului: de deasupra cifrelor (0.8·font) până la coada parantezelor (0.24·font) — cu cutia veche (doar până la linia de bază) parantezele atingeau dreapta (ex. (2, 25) pe y = 3x + 19).
- Verificat (geometric, cu cerneala textului): 375×812 — 35 de cazuri aleatoare (m 1…40 / b 0…40 și m 1…6 / b 0…19), 812×375 — 25, desktop — 25: nicio etichetă tăiată. Explain to Me: punctele dispar, la Stop revin. tsc 0, eslint 0 erori (21 avertismente, ca înainte).

### Iterația 837 — Slope & Lines, Draw line: Upload m & b (drepte dintr-un fișier)
- Julian (mock-ups aprobate): un fișier .csv / .txt cu m și b — numere întregi, m 1…40, b 0…40 (ca tamburele; graficul e doar primul cadran, pante pozitive — 4 cadrane: clasa a 8-a, mai târziu). Primul rând "m,b" opțional (un rând doar cu cuvinte = numele coloanelor); fără el primul număr e m; mai multe perechi pe un rând (m,b,m,b); un număr rămas singur la capăt nu e folosit; virgulă / ; / spațiu / tab; maxim 5 drepte (Julian: 8 era prea mult — întâi 8, apoi 5).
- components/operations/lines/linesUploadStore.ts: readLinesFile (verde / galben: ce s-a lăsat deoparte și de ce, pe rând / roșu: un cuvânt în loc de număr → nimic desenat; fișier gol, altă extensie, > 100 KB), UP_COLORS (5 culori), store-ul (sesiunea paginii, nu supraviețuiește reîncărcării). NB: numele cu litera mică — pe Mac (fișiere fără diferență de majuscule) linesUpload.ts se bătea cu LinesUpload.tsx.
- LinesUpload.tsx: fereastra (stilul ferestrelor TestDialog, CloseX corner + .mx-corner-sm 40×36 — globals.css, nu pe ecrane tactile, acolo rămâne placa mică), 3 exemple colorate (m cyan, b roz), regulile, raportul după Choose file, Draw N lines; controalele: desktop sub ecuație (buton, ‹ n/N › ✕, lista dreptelor clicabilă); compact (telefon / tabletă) în coloana din stânga sub Formula — cu fișier încărcat un singur rând: iconița ⬆, ‹ n/N ›, ✕ (graficul nu coboară).
- LinesBoard: dreptele fișierului pe grafic (clipPath pe zona graficului), cea de pe tamburi groasă 0.95, celelalte 0.45, în timpul explicației doar celelalte, 0.18; axa y destul de înaltă pentru toate (max b + 8m); m și b puse pe tamburi prin DigitDrums.set (ca rotite de mână). New Numbers / tamburi: dreptele rămân, „– / N”. Read graph: nimic din toate astea.
- Julian: b = 0 rămâne permis (dreapta prin origine, y = 2x — proporționalitate); spus în fereastră. Zecimale cu virgulă: în SUA se scrie 2.5, virgula e pentru mii — riscul „2,5” practic nu există.
- Verificat: parser (11 cazuri, node), desktop (fereastra, ✕ 40×36 lipit, raport galben / roșu, Draw, legenda, Next, Explain to Me cu dreptele estompate), 375×812 și 812×375 (un rând de control, graficul la locul lui, fără scroll orizontal, explicația cu lupa). Găsit, vechi, nereparat: o fereastră de desktop îngustă (768 px, mouse) — graficul Slope & Lines iese ~70 px în dreapta (k minim 0.3); o tabletă adevărată (tactil) folosește layoutul compact și e bine. Încercat COMPACT până la 64rem — mai rău, revenit.

### Iterația 836 — Pagina de start: panoul Learn / Explain / Explore pleacă blând când alegi altul
- Julian: "imaginea curentă dispare brusc" când apeși alt tab dintre Learn, Explain, Explore. GradeChips.tsx: show(i) cu un panou deschis → `swapping`: panoul curent se estompează 380 ms (quick(); pe telefon mai scurt) — opacitate la 0, blur 2px, scale 0.98, ease-in-out — apoi open1(i) deschide noul panou cu animația lui de dinainte. (Prima variantă apela show() din timeout cu starea veche → bucla; acum open1.)
- Verificat: desktop Learn → Explain (opacitate 1 → 0 în ~400 ms, apoi Explain intră), telefon Explain → Explore; tsc + eslint 0 erori.

### Iterația 835 — Verificarea celorlalte operații după schimbările comune din 832–834
- Place value (cl. 1), Probabilities și Slope & Lines (cl. 7), pe desktop, 375×812, 812×375, 768×1024: grila nivelurilor (2 coloane pe telefon / tabletă, 4 pe desktop / landscape, nimic ieșit din cutii), un test întreg (Advanced / Pro, răspunsuri date, inclusiv fracții la Probabilities), Show me how, Try it la 2–3 lecții — curat.
- Găsit și reparat (vechi, nu din 832–834): pe tabletă portrait, graficul Slope & Lines (testul, Try it, Show me how și lecțiile) era mai lat decât coloana — ieșea din cadru în ambele părți. probTry (poza întrebării) și Lessons Learn (data-lesson-pic): poza micșorată cât să încapă (zoom = baza desk 1.2 / 1.35 · loc / lățime), măsurată cu tot cu cuvintele care ies din SVG (drawnWidth: numele axei, "notebooks", "miles") — și pe telefon "notebooks" era tăiat, acum se vede. Lecțiile Slope & Lines 1–15 trecute pe tabletă: nimic în afară.

### Iterația 834 — Money & Time: pasul 6, verificarea completă
- Tabla (Money, Read clock, Read digital) din nou pe desktop, 375×812, 812×375, 768×1024. Reparat: comutatorul Money | Time / Read clock | Read digital apăsat după o explicație lăsa balonul vechi ("Done! $0.97") ~2 s peste ceasul nou → Pills: explainClear(true) înainte de setMtMode. Apoi 0 suprapuneri (2 eșantioane tranzitorii la start în landscape).
- Breadcrumbs: "ROADMAP › 2nd" fără suprapunere cu titlul; "2nd" deschide Roadmap pe clasa a 2-a cu Money & time marcat.
- Lecții pe tabletă: Show me + Try it la 4, 7, 8, 12 — nimic ieșit din panou (telefon și landscape verificate complet la 831).
- balloonPlace (comun): încercările "mai jos" (dy 56/90/130) acceptate DOAR unde nu acoperă nimic (`far`, cost 0) — altfel Place value pe telefon ajungea cu "Now the big button" 6px peste ultimul rând de cuburi. Comparat cu fișierul vechi (backup $HOME/balloonPlace.ts.832): Place value telefon, Step delay stătea și înainte peste butoanele estompate (aceeași poziție 98,63); New Numbers acum peste header estompat în loc de peste cuburi (mai bine). Tururile Money & Time desktop + telefon refăcute: neschimbate.
- Addition tur desktop: curat. Testele altor operații: aceeași componentă (grid nivele, fără repetări) verificată pe Money & Time.

### Iterația 833 — Money & Time: pasul 5, How to use
- components/explorer/tours/mtStops.ts (nou), înregistrat în tourStops TOURS.moneytime. Opriri: tab-uri (skip când nu e tab-ul Money & Time), comutatorul Money | Time, monedele + răspunsul, Step delay, Explain to Me pe 41¢ până la Done (exemplul 813 = 41¢ și 7:45 PM; setExample cu N2 [0]), Time: ceasul + Read digital apăsat de mână, New Numbers.
- Locul balonului: comutatorul vorbește și de monede (balonul în dreapta lor, nu peste butoane); pasul Time e ales în prep, exemplul pus în `intro`, ținta de la început = Read digital + afișajul (balonul stă o dată, sub afișaje); pe telefon pagina urcă la comutator (pb-64 al plăcii); pe telefon ținut drept Step delay și Explain to Me vorbesc și de răspuns ([data-mt-answer], nou pe plăcă) → balonul sub răspuns.
- balloonPlace (comun, turul): h1 intră în ce evită balonul (k 1); după încercările din dreapta, încă încercări sub țintă mai jos (dy 56/90/130), înainte de "deasupra".
- Verificat, tur complet cu monitor: desktop, 768×1024 — doar tranzitorii (≤2 s); 812×375 — tranzitorii (≤2 s); 375×812 — New Numbers stă peste comutatorul estompat (ca la Place value, regula it. 288) și "Now the big button" ~2,5 s peste header la început.

### Iterația 832 — Money & Time: pasul 4, testele
- lib/testStore.ts: MT_STORE (math-explorer-moneytime-history / -unfinished), ca PV_STORE. ProbTestFrame (Lessons.tsx): op moneytime → makeMt, MT_LEVELS, MT_STORE, hint "Type each answer as a number, or pick the right one." MathExplorer: scos "Tests … coming soon" (testOp exclude deja moneytime → landFull).
- probTry makeRound (comun tuturor testelor / Try it): fără aceeași întrebare de două ori într-o rundă (cheie kind|answer, refăcută de max 6 ori, deterministă cu seed). Beginner dădea "a penny is 1¢" de două ori la rând.
- probTry, alegerea nivelului (comun): grid auto-fit minmax(8.75rem) în loc de grid-cols-2 sm:grid-cols-4 — pe tabletă portrait (coloana testului îngustă) numele ieșeau din cutii; acum 2 coloane acolo și pe telefon, 4 pe desktop și landscape.
- mtPics MtRow `big` (rânduri doar cu text/numere: 29¢ = $0.29) — în landscape "29¢" era minuscul.
- Verificat: Beginner / Medium / Advanced / Pro rulate cap-coadă (răspunsuri date, inclusiv greșite), rezultate + Last results + Show me how, pe desktop, 375×812, 812×375, 768×1024 — nimic ieșit din ecran. Testul neterminat se salvează; reluarea automată există doar la Probability (la fel ca Place value / Lines).

### Iterația 831 — Money & Time: pasul 3, lecțiile + pasul 24h pe tablă
- Tabla: după AM/PM, un pas final violet (MIL_C #c4b5fd) cu ora în 24h (Military, data-mt-military) și cum se spune ("sixteen hundred hours", "zero seven zero five hours"); milRule: PM +12, 12 PM rămâne 12, 12 AM → 00, ora AM cu un 0 în față. Done din clock/digital adaugă "In 24-hour time: … hours."
- Fișiere noi: components/testing/mtPics.tsx (CoinRow, ClockPic, DigiPic, MilPic, MtRow, text colorat), mtModel.tsx (makeMt, 19 tipuri, MT_LEVELS beginner→pro), lessonsMoneyTime.tsx (MT_LESSONS mt1–mt12; mt12 = 24-hour time, plv 3).
- Lessons.tsx: op moneytime → MT_LESSONS, flag mt (tryAt 2, tryWord box, intro "about money and time"), def.mt cu makeMt la Show me / Try it. LessonDef are câmpul mt. MathExplorer: moneytime fără onAddition.
- Verificat: tsc + eslint 0 erori (21 warnings); generator 19 tipuri × 4 niveluri × 300 rulări fără răspuns invalid / opțiuni duplicate (compilat cu tsc și rulat cu node, tsx nu merge în VM).
- Reparat la verificare: (1) telefon portrait, pasul 24h — balonul acoperea afișajul 24h (nu avea loc sub el): locul afișajului e păstrat de la început (doar opacitate), pagina urcă înainte de pas (scrollBy), pb-64 pe telefon în modul Time; (2) MtRow: rândul de imagini rămâne pe o linie și se micșorează cu `zoom` după cea mai îngustă cutie din jur (cutia lecției e și ea zoom 1.35 pe desk); ceasuri / afișaje digitale ieșeau din panou pe tabletă; (3) eticheta "N minutes" din ceas trece deasupra centrului când acele arată în jos (nu mai e tăiată de ace), cu contur; (4) moreMoney: 7 nickels = 35¢ = quarter+dime (egal!) → doar 6 sau 8; (5) dollarForm capcana "$1.0" → "$1.3"; ampm 12:15 "just after noon"; (6) o singură monedă / 2–3 monede mai mari în lecții.
- Verificat: tabla (Money, Read clock, Read digital) cu monitor de suprapunere: desktop, 375×812, 812×375, 768×1024 — 0 suprapuneri (3 eșantioane tranzitorii la start în landscape). Lecțiile: toate 12 × Learn / Show me / Try it (răspuns dat, inclusiv greșit) pe 375×812 și 812×375; Learn pe 768×1024; 4 lecții pe desktop — nimic ieșit din panou.

### Iterația 830 — Money & Time, clasa 2: pasul 2, tabla cu Explain to Me
- Plan (machete în chat, Julian: „hai să-i dăm drumul”): un subiect, Money & Time, cu comutator pe tablă Money | Time, iar Time: Read clock | Read digital (Julian: și ceasuri digitale — copiii le citesc azi). Pași: 1 machete ✓, 2 tabla ✓, 3 lecții, 4 teste, 5 How to use, 6 verificări.
- components/operations/moneytime/mtMode.ts (nou): modul (money / clock / digital) în sessionStorage `mx-mt-mode`, useMtMode (useSyncExternalStore).
- components/operations/moneytime/MoneyTimeBoard.tsx (nou): N1 (1–9998) → moneyOf (11¢–$1.99) și timeOf (din 5 în 5 minute, AM/PM). Money: monede desenate (dime cel mai mic, penny aramiu, bancnota $1), numărate de la cea mai mare, totalul parțial sub fiecare, apoi „N¢” și $N.NN. Read clock: acul scurt (oră, albastru), acul lung numărat din 5 în 5 (cifrele aprinse portocaliu, „N minutes” pe cadran), AM/PM din partea zilei (chip „in the afternoon”), ecranul digital se umple. Read digital: ecranul arată ora, acele se rotesc (scurtul la oră, lungul din 5 în 5, apoi scurtul puțin după oră). Citirea: „seven oh five”, „one forty-five”, „three o'clock”. Exportă CoinShape, ClockFace, Digital, coinsFor, timeOf, timeWords… pentru lecții.
- Comutatorul pe tablă (pills, radiogroup), blocat cât rulează explicația; compact sub 560px (un rând). Balonul sub răspuns (pb-28), data-say-left; ceasul și monedele data-keep-clear și data-tour-avoid; loc pentru bara turului (barsTop), ca la Place value.
- Integrare: MathOp 'moneytime'; useProblem (Records, regenerate fără repetare, fără semne); NAMES; registry (icon $, #e7c35a, framed); ControlsColumn (comutatoarele ascunse, noSwitchRow); MathExplorer (testOp, Testing „coming soon” deocamdată); GRADE_OPS[2]; roadmapScript clasa 2 „Money & time” flag 1 → moneytime. Breadcrumb „Roadmap › 2nd”.
- Verificat cu monitor (balonul față de monede, sume, ceas, ecran digital, butoane, la 250 ms, 2 explicații întregi pe mod): 1719×1313, 768×1024, 375×812 — curat (doar 1–5 eșantioane cât se așază / derulează); 812×375 — după compact (cifrele rupte pe verticală, comutatorul pe 2 rânduri, ceasul sub ecran) — curat, la fel doar tranziții scurte.
- Lessons: încă fallback-ul general; How to use: încă pașii Addition (pasul 5). Backup $HOME/*.829.

### Iterația 829 — Telefon culcat: Step delay nu mai stă peste Explain to Me / New Numbers
- Cauza: în land rândul Step delay e absolut, pe rândul primului comutator (WHOLE | DECIMAL), la dreapta lui; când comutatoarele sunt ascunse (Place value; bothOff — ambele oprite, ca la clasa 1, Addition / Subtraction) rândul lipsea, iar Step delay ajungea pe rândul butoanelor (vechi, toate operațiile de clasa 1).
- ControlsColumn: `noSwitchRow = activeOp === 'placevalue' || bothOff` → în land Step delay rămâne în flux, pe rândul lui, deasupra butoanelor (land:h-[1.875rem]); altfel neschimbat. Slope are Step delay pe tablă (mx-lines-desk-only) — neatins.
- Verificat la 812×375 (Step delay față de orice buton / comutator / rotiță vizibilă): clasa 1 Addition, Subtraction, Place value — 0 (rotița la 11,121, butoanele sub ea); clasa 7 Fractions, Probabilities, Multiplication, Division, Subtraction — 0, rotița tot lângă comutatoare (125,121); Slope — pe tablă. Clasa în sesiune pusă la loc pe 1 / Place value. Turul Place value pe 812×375 rerulat: nimic persistent (un 5 px raportat era containerul paginii, nu balonul).
- Backup $HOME/ControlsColumn.tsx.828.

### Iterația 828 — Place value: pasul 6, turul How to use
- Roadmap: Place value era deja la clasa 1 (it. 823, flag 1 → op placevalue). How to use cădea pe pașii Addition (rotițe și comutatoare care nu există aici) → tur propriu.
- components/explorer/tours/pvStops.ts (nou), în TOURS (tourStops.ts): tab-urile (sărit când tab-ul „Place Value” nu se vede — pe vederea de clasă), tabla (mâna pe cuburi / TENS / ONES, text scurt), Step delay, Explain to Me pe 47 până la „Done!” (pas propriu: tabla e framed, fără bara Pause « » pe care o așteaptă fullExplainStop; N2 = [0], cu [] Explain nu pornea; balonul lângă buton, nu centrat pe toată zona), New Numbers (text scurt, pagina dusă sus întâi — explicația o derulase pe telefon).
- Stop.skip (tourHelpers) + filtrul în HowToUse: un pas se poate lăsa afară la pornirea turului.
- balloonPlace: (1) turul ocolește și [data-tour-avoid] (k 10) — Place value marchează cuburile, barele, coloanele, numărul; (2) ultima variantă de loc a turului: în stânga celui arătat, fără săgeată; (3) explicația: o tablă cu [data-say-left] (Place value), când balonul ar fi împins peste ce explică (bara turului jos, telefon culcat) → în stânga tablei, dacă locul e liber.
- PlaceValueBoard: data-pv-board / data-pv-col / data-pv-num pentru tur; cu bara turului lasă loc ei (barsTop, verificat la 0,5 s) și poate coborî la 200px lățime (altfel 280) — pe telefon culcat numărul stătea sub bară. Fără tur: neschimbat.
- Verificat cu monitor (la 200 ms, tot turul, balonul față de cuburi / număr / butoane / bara turului): desktop și 812×375 — doar clipiri de 1 cadru cât se mută balonul; 375×812 — pașii New Numbers / Now the big button stau peste butoanele de sus estompate (regula it. 288: pe telefon, un control estompat mai degrabă decât ce se explică) și rândul de sus de cuburi atins 12px ~3–4 s la doi pași. Turul ~95 s, tabla revine la numărul de dinainte.
- Rămas (vechi, toate operațiile): la 812×375 fără touch rotița Step delay stă peste Explain to Me / New Numbers.
- Step delay pus la loc pe 0 (un tur întrerupt de reîncărcări îl lăsase pe 1). Backup $HOME/{PlaceValueBoard.tsx,tourStops.ts,balloonPlace.ts,tourHelpers.ts,HowToUse.tsx}.827.

### Iterația 827 — Place value: pasul 5, testele
- lib/testStore.ts: PV_STORE (chei math-explorer-placevalue-history / -unfinished), ca LINE_STORE. Lessons.tsx ProbTestFrame: op 'placevalue' → makePlace, PLACE_LEVELS, PV_STORE, hint „Type each answer as a number, or pick the right one.” MathExplorer: testContent fără „coming soon”. Testul: 10 întrebări, Beginner / Medium / Advanced / Pro, Show me how, rezultatul cu ✓/✗, istoricul pe ecranul de alegere. (Dialogul „Continue?” la test neterminat există doar la Probabilities — nici Slope nu-l are; progresul se salvează totuși.)
- Telefon culcat, testele cu ceas propriu (Place value, Probabilities, Slope — `landFull` = !testOp): TestWindow pe toată lățimea sub comutator (ca Lessons); ControlsColumn land:hidden (ceasul „Time elapsed” stătea pe 0 la aceste teste); eticheta „X · TEST” ascunsă în land; în ProbTest nivelul + bara de progres + ceasul urcă în rândul cu « Back to Learning » (land:-mt-[2.5rem] ml-[12.75rem]). Addition & co. (testOp) neatinse — verificat: cadrul îngust și ceasul lor rămân.
- ProbAsk în land: 3 coloane — imaginea | balonul | tastatura (graficul Slope e înalt: balonul ieșea complet sub ecran); imaginea se micșorează singură în land cât să încapă (useLayoutEffect → zoom ≤ 0.65, minim 0.4) — graficul cu rise/run după răspuns ieșea jos.
- Verificat cu script (teste întregi, 3 greșite din 10, înainte și după fiecare răspuns): Place value 4 niveluri × 1719×1313, 768×1024, 375×812, 812×375 — 0 suprapuneri, nimic tăiat, scor 7/10 corect; Slope 4 niveluri pe 812×375 — curat după reparații (fracții incluse); Try it din lecțiile Place value pe 812×375 — 24/24 curat. tsc + eslint 0 erori.
- Backup $HOME/{testStore.ts,Lessons.tsx,MathExplorer.tsx,ControlsColumn.tsx,TestWindow.tsx}.826 (probTry: .825).

### Iterația 826 — Lecțiile pe telefon culcat: pe toată lățimea, pe două coloane
- Julian: „hai să facem propunerea ta” (macheta de la 825: imaginea stânga, cardul + tastatura dreapta).
- TestWindow.tsx: Lessons + land (LAND = min-width 48rem și max-height 37.4375rem) → cadrul pe toată lățimea (x = GAP), sub comutatorul Learning·Lessons·Testing (stânga era goală în Lessons). Body land:p-3 land:gap-2. Cu o lecție deschisă, în land: „PLACE VALUE · LESSONS” și extra (Reset / How to use) ascunse — rândul îl iau titlul lecției și părțile; pe listă rămân.
- Lessons.tsx: rândul titlu + Learn/Show me/Try it urcă lângă „Back to Lessons” în land (-mt-[2.5rem] ml-[12rem], nowrap, titlul truncate, fără cerculețele cu număr); paginile Learn/Show me: grid 2 coloane (imaginea | balonul + Autoplay + Back/Next); balonul cu butoanele vocii jos în land (textul are toată lățimea).
- probTry.tsx (ProbAsk, și Probabilities / Slope): land grid [1fr auto] — imaginea + balonul stânga, tastatura dreapta; „Exercise 1 of 3” mic în colțul imaginii în land; NumBox și tastatura puțin mai înguste; după răspuns « Next » adus în ecran (scrollIntoView nearest) — pe portret ieșea sub ecran la 3 lecții (imaginea rezolvată e mai înaltă).
- pvPics PvStack: land:flex-row (tabelul lângă bare).
- Verificat cu scriptul (8 lecții × Learn / Show me / Try it + răspuns dat) pe 812×375, 375×812, 768×1024, 1719×1313: 0 suprapuneri ale balonului, nimic tăiat (balon, imagine, tastatură, Next). Addition în land: Learn / Try it și lista arată bine (Reset/How to use ascunse doar cu lecția deschisă).
- Backup $HOME/{Lessons,probTry,TestWindow}.tsx.825.

### Iterația 825 — Place value: verificarea cardului cu vocea în lecții, pe toate dispozitivele
- Julian: cardul cu vocea / textul să nu se suprapună peste nimic, mai ales pe telefon portret și landscape.
- Verificat cu un script (la 700–800 ms, toate 8 lecțiile, Learn / Show me / Try it) pe 1719×1313, 768×1024, 375×812, 812×375: 0 suprapuneri peste imagine, butoane, text. În lecții cardul stă în pagină (nu plutește), sub imagine. Pe tablă (Explain) — plutitor, verificat la it. 823.
- Landscape 812×375: cardul ieșea sub marginea cadrului (Learn la 4/8 lecții, Show me și Try it la toate), tastatura din Try it sub ecran. Cauza la Learn: scroll-ul automat (bottomRef.scrollIntoView) rula doar la schimbarea paginii, nu și după anunțul lecției. Reparat: Lessons.tsx deps [p, introOn] → balonul vizibil în toate 8 (0 tăieri); la imaginile înalte vârful lor iese puțin sus.
- Încercat și în ProbAsk (Try it) un scroll la tastatură: textul + tastele intrau, dar se tăia imaginea (barele de numărat) → anulat. Soluția reală: landscape pe 2 coloane (imaginea stânga, cardul + tastatura dreapta; acum stânga ecranului e goală) — machetă propusă lui Julian.
- Backup $HOME/Lessons.tsx.824, $HOME/probTry.tsx.824 (probTry readus la el).

### Iterația 824 — Place value: pașii 3–4 (lecțiile, cu Learn / Show me / Try it)
- Julian: pasul 3, Show me / Try it. În aplicație ele stau în lecții (Learn → Show me → Try it), deci s-au făcut împreună cu lecțiile.
- components/testing/pvPics.tsx (nou): Blocks (bare de zece + cuburi, culorile tablei; `hundred`), Chart (TENS | ONES), PvNum (cifrele colorate), TensC/OnesC.
- components/testing/pvModel.tsx (nou): makePlace(kind, rng, lv) → ProbQ (ca makeLine): count, tens, ones, build, order (capcana „6 ones and 5 tens”), expanded (40 + ? / ? + 7), digit (cât valorează cifra), compare (de la lv 2: aceleași zeci sau cifre inversate 68/86), tenMore (±10), regroup (3 tens 14 ones), hundred. PLACE_LEVELS (Beginner … Pro) pregătite pentru teste.
- components/testing/lessonsPlace.tsx (nou): 8 lecții — Basic: Ten ones make a ten, Tens and ones, The tens digit first, Forty and seven, What is a digit worth?; Advanced: 10 more 10 less, Trade ones for a ten, One hundred.
- lessonExamples LessonDef `pv?: string[]`; Lessons.tsx: lessonsOf + texte (place), Show me = probShowPages(…, makePlace), Try it = ProbTry make=makePlace. MathExplorer: Lessons nu mai e „coming soon”. PageStyles.css @keyframes pvPicIn.
- Verificat: lista celor 8 lecții (desktop), Show me lecția 3 („Example 1 of 3”, tabel + număr), Try it lecția 3: 97 introdus → „Right!”; Try it pe 375×812 arată curat. Testing: încă „coming soon” (pasul 5 — PLACE_LEVELS + un PV_STORE în ProbTestFrame).
- Backup $HOME/{Lessons,lessonExamples,MathExplorer}.tsx.823, $HOME/PageStyles.css.823.

### Iterația 823 — Place value: responsive pe toate ecranele
- Julian: verifică pe toate dispozitivele.
- PlaceValueBoard.tsx: mărimea după zona tablei — lățimea și înălțimea (rămâne loc sub număr pentru balon), max 1000px. Două forme: WIDE (600×440) și TALL pentru telefon vertical (360×480: 12 cuburi pe rând, cuburi 18, bare 14 lățime, pas 18) — pe telefon cuburile erau puncte. Un ecran jos (telefon orizontal) păstrează forma lată. Balonul ancorat sub număr (explainSay cu [numRef]; pb-28 sub număr) — pe telefon acoperea cuburile.
- Verificat (măsurat + capturi): 1719×1313 (1000 lat), 1440×900, 1024×768, 768×1024 (fără suprapuneri cu coloana de control sau banda, fără scroll), 375×812 (TALL; balonul sub număr, cuburile libere), 812×375 (încape, dar mic).
- Verificat cu un monitor (la 250ms, toată explicația, 53 / 47): caseta vocii (doar voce și cu cuvinte, Pause / Say it again / difuzor / Aa) nu atinge niciun cub, bară, cifră sau forma desfăcută — 375×812 în ambele moduri, 1440×900; la final bara Pause/Prev/Next jos, liberă.
- PREEXISTENT (văzut și la Addition): fereastră 812×375 cu mouse — tamburul Step delay peste banda Explain to Me. Telefonul real (touch) nu se poate emula aici la lățimea asta.
- Backup $HOME/PlaceValueBoard.822.tsx.

### Iterația 822 — Place value, clasa 1: pasul 2 (tabla + Explain to Me)
- Julian: Place value pentru clasa 1 — animație lentă, clară, armonioasă; până la 99 (100 = 10 zeci ca încheiere, mai târziu); varianta A din machetă (zeci albastru #56b8e8, unități portocaliu #f2a24a, bare cu margine clară și despărțituri gri închis #3a4550). Plan pe etape: 2 tabla+Explain ✓, 3 Show me/Try it, 4 Lessons, 5 teste (dificile: capcane de ordine, regrupare 3 tens 14 ones, valoarea cifrei, comparări apropiate, ±10), 6 Roadmap+How to use.
- components/operations/placevalue/PlaceValueBoard.tsx (nou): un SVG 600×440 (se scalează, nimic nu se suprapune): grămada de cuburi sus, coloanele TENS | ONES; Explain: cuburile apar unul câte unul, câte 10 urcă în bară (130ms/cub) și se sudează (pvRodIn), unitățile trec în ONES, cifrele urcă în culorile coloanelor, apoi „4 tens + 7 ones = 40 + 7”. Pași cu say() ca ProbabilityBoard (explainGate/explainSay 'aside'/paced/pausableTimeout). În repaus: grămada și numărul.
- Integrare: MathOp 'placevalue'; useProblem (N1 10–99, niciodată același de două ori); NAMES; registry (ultimul, culoare #56b8e8, icon #); ControlsColumn ca probability/lines (fără comutatoare); MathExplorer: testOp fără el, Testing → „coming soon”; Lessons → „coming soon” (implicit); GRADE_OPS[1] + Roadmap deschis (flag 1, 'placevalue'); PageStyles.css @keyframes pvRodIn.
- Verificat pe o pagină de test temporară (/pvtest, ștearsă): 47 de la cap la „Done!”, ~12s pe zece (redus apoi: 1000+900ms). NEVERIFICAT în aplicație: panoul e delogat. How to use pentru Place value: încă nu (cade pe turul implicit).
- Backup $HOME/*.821 (types.ts, useProblem.ts, shared.ts, registry.tsx, ControlsColumn.tsx, MathExplorer.tsx, grades.ts, roadmapScript.ts, PageStyles.css).

### Iterația 821 — triunghiul din sferă #66d9ff
- Gradient `sRad` #c2efff / #66d9ff / #4fc8f0 / #99e6ff; haloul .site-logo-rad în #66d9ff. Backup $HOME/MathLogo.820.tsx, $HOME/site.820.css.

### Iterația 820 — triunghiul din sferă încă 15% mai subțire
- MathLogo.tsx: liniile 0.39 → 0.33, umbra 0.42 → 0.36. Backup $HOME/MathLogo.819.tsx.

### Iterația 819 — triunghiul din sferă încă 15% mai subțire
- MathLogo.tsx: liniile 0.46 → 0.39, umbra 0.49 → 0.42. Backup $HOME/MathLogo.818.tsx.

### Iterația 818 — triunghiul din sferă: 30% mai subțire, #ffffcc
- MathLogo.tsx: liniile 0.66 → 0.46, umbra 0.7 → 0.49; gradient `sRad` #ffffee / #ffffcc / #f0f0b8 / #ffffdd. site.css: haloul .site-logo-rad în #ffffcc. Backup $HOME/MathLogo.817.tsx, $HOME/site.817.css.

### Iterația 817 — triunghiul din sferă scos în evidență (strat propriu + halou)
- Julian: linia punctată pierde strălucirea sub opacitatea stratului solidelor (0.62) și sub masca emblemei. Variantele 1+2 acceptate.
- MathLogo.tsx: `radii` (umbra + liniile) scos din `sphere`; în 'all' rămâne în sferă, în 'solids' nu mai e; part 'rad' = doar triunghiul, în același `<g className="site-sphere"><svg …>` ca sfera, cu cercul r10 și umbra eliptică „goale” (fill none) ca grupul să aibă aceeași cutie (transform-box: fill-box pe telefon). Tick-ul rulează și când există doar sphRad.
- SiteShell.tsx: al 4-lea strat `.site-logo-full.site-logo-rad`. site.css: opacitate 1, fără mască, halou galben (drop-shadow 1.5px .9 + 5px .45); regulile de telefon pentru .site-sphere aplicate și lui .site-logo-rad.
- Verificat: desktop și 375×812 — cercul sferei identic în ambele straturi (797/28/193; 222.2/34.1/89), triunghiul se mișcă; pe telefon galben aprins, cu halou. Backup $HOME/{MathLogo,SiteShell}.tsx.816, $HOME/site.css.816.

### Iterația 816 — triunghiul din sferă #ffff80
- Julian a dat culoarea #ffff80. Gradient `sRad`: #ffffbf / #ffff80 / #f0f070 / #ffff99 (culoarea lui, cu un luciu abia vizibil). Backup $HOME/MathLogo.815.tsx.

### Iterația 815 — triunghiul din sferă portocaliu aprins
- Julian: bright orange. Gradient `sRad`: #ffd7a8 / #ff9a2e / #ff7a00 / #ffc078. Backup $HOME/MathLogo.814.tsx.

### Iterația 814 — triunghiul din sferă în culoarea M-ului din „Math”
- Julian: culoarea M-ului de la Math. Metalul cyan al jumătății de sus a titlului (site.css .site-title-in: #b6e5ea → #6cc5cf → #0e9cac): gradient `sRad` #b6e5ea / #6cc5cf / #0e9cac / #b6e5ea. Backup $HOME/MathLogo.813.tsx.

### Iterația 813 — triunghiul din sferă galben
- Julian: linia punctată galbenă. MathLogo.tsx gradient `sRad`: #fef9c3 / #fde047 / #eab308 / #fef08a (aur deschis, metalic); umbra rămâne. Verificat: stopurile aplicate. Backup $HOME/MathLogo.812.tsx.

### Iterația 812 — triunghiul din sferă mai alb
- Julian: liniile punctate mai albe, mai deschise. MathLogo.tsx gradient `sRad`: #fff / #fff / #e6edf2 / #fff (era #fff / #e8eef3 / #a9b6bf / #f2f6f8). Verificat: stopurile aplicate. Backup $HOME/MathLogo.811.tsx.

### Iterația 811 — triunghiul din sferă: puncte mai scurte, mai deschise, fără estompare, în relief
- Julian: liniuțele prea lungi — mai scurte, golurile mai mari; mai deschise; să nu se estompeze în spate; mai în relief.
- MathLogo.tsx: dash .45/1.05 (era 1/.7), grosime 0.66, opacitate mereu 1 (scos radOpacity); dedesubt o copie închisă (#0b1220, 0.75, +.18/.22) actualizată în același tick (`sphRadSh`) — relieful.
- Verificat 375×812: triunghiul punctat se vede clar, cu umbră. Backup $HOME/MathLogo.810.tsx.

### Iterația 810 — sfera: două raze perpendiculare și coarda dintre ele
- Julian: în sfera care se învârte, două raze la 90° din centru (una spre vârf, una orizontală) și o dreaptă care le unește capetele; punctate, alb metalizat, se rotesc cu sfera. (Am confirmat: coardă, nu tangentă.)
- MathLogo.tsx: `sphereRadii(th)` — raza spre pol (pe axă, stă pe loc) și raza pe ecuator (pornește orizontal la dreapta, lon 90° + th) + coarda; un singur path (`sphRad`), actualizat în același tick ca liniile sferei; opacitatea după cât e în față (0.6 în spate … 1 în față). Gradient `sRad` (userSpaceOnUse — o linie verticală n-are lățime pentru objectBoundingBox): alb → argintiu → alb. Punctat 1/0.7, grosime 0.62 (unități de sferă, raza 10).
- Verificat 375×812: liniile punctate se văd, se rotesc. Backup $HOME/MathLogo.809.tsx.

### Iterația 809 — fundalul de pe pagina de login pâlpâia pe telefon (random)
- Julian: pe telefon, pe login, imaginea din fundal (roata cu formule, sfera) pâlpâie aleator, fără să miști pagina.
- Cauză (din cod): inelul cu formule se rotea ÎN svg-ul mare al emblemei (CSS rotate pe un <g> SVG — nu se compune pe GPU), deci la fiecare cadru se redesena tot stratul de ~900px (×3 pe un iPhone), cu drop-shadow 24px și mască radială; plus sfera (path d) de 30×/s în stratul solidelor (drop-shadow 10px). Pe telefon = textură uriașă refăcută continuu → pâlpâiri/tile-uri pierdute.
- MathLogo.tsx: part 'ring' (doar cercul punctat + formulele, fără clasa site-ring-spin); 'rest' fără inel (cercul mare r=40 rămâne în rest). SiteShell.tsx: al treilea svg `site-ring-layer` (absolute inset-0) peste rest. site.css: `.site-ring-layer` rotit ca element (siteRingTurn, 104.3s / 96s pe telefon, will-change: rotate) — GPU-ul îl rotește, nimic redesenat; oprit la site-moving, reduced-motion; turul îl oprește (tour.css .site-logo-full *). Sfera: pe touch 15×/s (era 30).
- Verificat: desktop/telefon arată la fel; animația rulează pe stratul inelului (rotate 13–20°), restul nu mai are textPath; telefon: 14 actualizări d/s. Fără backdrop-filter pe pagină. CONFIRMAT de Julian pe telefon („Bingo!”).
- Backup $HOME/{MathLogo,SiteShell}.tsx.808, $HOME/site.css.808.

### Iterația 808 — ✕-ul din colț acoperă marginea ferestrei și pe verticală
- Julian (poză, desktop, ✕ de 44×40): sus ✕-ul vine în linie cu marginea, dar pe dreapta se vedea o fâșie din marginea ferestrei lângă el; a propus o jumătate de pixel pe diagonală / orizontală.
- Măsurat (gpanel, turul, Privacy): geometric 0px diferență — fâșia vine din rotunjirea pe pixeli a ferestrelor centrate la .5px (ex. 307.5 / 723.5). globals.css: toate ✕-urile din colț (mx-corner, mx-card-close pe desktop, toate pe touch) cu 0.5px mai în afară pe diagonală: top/right −1px → −1.5px (cardurile: calc(−1.5px − padding)). Acum ✕ iese 0.5px peste marginea exterioară (verificat dTop/dRight = −0.5).
- Julian: tot se vedea la How it works; doar la dreapta. CAUZA REALĂ acolo: `.tour-win` avea overflow: hidden — tăia ✕-ul la interiorul marginii de 1px, deci marginea rămânea vizibilă lângă el (sus se pierdea în luciul alb al ✕-ului). tour.css: `@supports (overflow-clip-margin: 1px) { .tour-win { overflow: clip; overflow-clip-margin: 1px } }` — tăietura ajunge la exteriorul marginii. globals.css: sus înapoi la −1px, doar dreapta −1.5px (toate ✕-urile din colț).
- NEVERIFICAT vizual la nivel de pixel (capturile panoului sunt prea mici) — Julian confirmă pe ecranul lui. Safari fără overflow-clip-margin rămâne ca înainte.
- ATENȚIE: în timpul testelor am apăsat Log out în explorer (nu întreabă când nu rulează nimic) — Julian a fost delogat din panou.
- Backup $HOME/globals.807.css, $HOME/globals.808.css, $HOME/tour.807.css.

### Iterația 807 — ✕-ul roșu din colț: fereastra turului tăiată rotund; roșul puțin mai deschis
- Julian: pe telefon, în How it works („How to” pe telefon), ✕-ul roșu din dreapta sus are colțul rotund, dar fereastra (pe tot ecranul, border-radius 0) avea colțul drept — se vedea colțișorul de după curbă. Și ✕-ul roșu peste tot puțin mai deschis la culoare.
- tour.css: pe telefon (vertical și orizontal) `.tour-win { border-radius: 0 1.1rem 0 0 }` — colțul tăiat ca al ✕-ului (17.6px, același). globals.css `.mx-close`: #42090f/#c5656a/#79161f → #520d14/#d27479/#8c1c26, luciul de sus 0.12→0.14 (toate ✕-urile: colț, carduri, baloane).
- Verificat 375×812: fereastra 17.6px = ✕ 17.6px; gradientul nou aplicat. Backup $HOME/globals.805.css, $HOME/tour.806.css.

### Iterația 806 — „Aa” alb metalic în linia „Voice only — press Aa…”
- Julian: în How it works, „Aa” din „press Aa to see the words” alb metalizat, cu gradient.
- HowItWorks.tsx: ambele linii (sub butoane și cea din coloana din dreapta pe telefon orizontal) au `<b className="tour-aa">Aa</b>`. tour.css `.tour-aa`: gradient alb → argintiu → alb (text clip), 800, umbră fină dedesubt.
- Verificat în panou: gradientul aplicat (text transparent, background-clip text), „Aa” se vede alb strălucitor lângă textul gri. Backup $HOME/HowItWorks.805.tsx, $HOME/tour.805.css.

### Iterația 805 — pâlpâire pe paginile site-ului (telefon, la mișcare)
- Julian: pe telefon portrait, la Contact us, pâlpâie când mișc pagina; inițial și random; de verificat peste tot.
- Găsit (măsurat în panou, 375×812): (1) fundalul mare `.site-logo-full` (≈900px, fixed, rotit, cu drop-shadow 24px și mask radial) se repictează la FIECARE cadru: inelul se rotește continuu (siteRingSpin) și sfera își schimbă `d` de ~30×/s → sub o pagină derulată, pe telefon = pâlpâire/tile-uri goale; (2) banda header-ului (`data-stuck`, cu backdrop blur) se aprindea/stingea la pragul de 4px — la bounce-ul telefonului de sus și pe pagini care se derulează puțin (Contact: 36–277px) a comutat de 16 ori într-o derulare scurtă.
- SiteShell.tsx: histerezis (aprinsă >12px, stinsă ≤2px); `html.site-moving` pe scroll/touchmove, scos la 300ms după ultima mișcare. site.css: `.site-moving .site-ring-spin { animation-play-state: paused }`; `.site-logo-full { will-change: transform; backface-visibility: hidden }` (strat propriu). MathLogo.tsx: sfera nu se actualizează cu html.site-moving.
- Verificat: în timpul derulării 2 actualizări `d` (înainte ~44), inelul „paused”, 0 comutări ale benzii la oscilații 0–12px; după 300ms totul repornește. Explorer: nimic animat continuu; Roadmap: doar animațiile de intrare. Fără erori de hidratare. NEVERIFICAT pe telefon real (panoul e Chrome de desktop). Atenție: în dev, Fast Refresh/compilarea poate da și ea „flash-uri” — de comparat cu `pnpm build && pnpm start`.
- Backup $HOME/{SiteShell,MathLogo}.tsx.804, $HOME/site.css.804.

### Iterația 804 — firimitura sus în dreapta, în locul „‹ 7th Grade”
- Julian: redundanță între firimitură și „‹ 7th Grade”; sub titlu părea înghesuită. Propus și acceptat (mostră în chat): în locul butonului, lângă cont; butonul dispare.
- RoadmapButton.tsx: cu o clasă aleasă randează `.mx-crumbs-top` > GradePath (here/color din MathExplorer; ascuns în turul general); fără clasă: butonul Roadmap ca înainte. Title nu mai primește `crumb` (prop-ul și .mx-crumbs-slot rămân, nefolosite).
- globals.css: sus se arată doar drumul înapoi „Roadmap › 7th” (subiectul e titlul; „Grade” ascuns) — cu drumul întreg rândul de sus creștea atât încât banda Explain to Me trecea în coloana din stânga la 1440 (useHeaderBand: slot 384 + bandă 446 cu All steps + lead). Linie subțire după firimitură. Telefon vertical: pictograma drumului în loc de „Roadmap” (cu cuvântul titlul scădea la 13px; acum 20px).
- useHeaderLayout.ts: pe ecran jos fără tab-uri grupul stă sus lângă titlu (k), nu pe rândul tab-urilor (coborâse un rând).
- PageStyles.css: All steps ascuns și în layout-ul de telefon pe calculator (max-width 47.99rem / max-height 37.49rem) — la 812×375 cu mouse ieșea din bandă peste Step delay.
- Verificat: 1440×900 (banda pe rândul titlului), 768×1024, 375×812, 812×375. Backup $HOME/{RoadmapButton,GradePath,MathExplorer}.tsx.803, $HOME/globals.css.803, $HOME/useHeaderLayout.803.ts.

### Iterația 803 — Learning: fereastra de pași doar la cerere („All steps”)
- Julian (după machetă și propunerea mea): fereastra „Ready to explain…” nu mai stă deschisă în Learning (desktop, tabletă orizontal); se deschide doar din butonul „All steps”, nu singură la final.
- AllStepsButton.tsx (nou): pastilă teal după Stop (ActionButtons `extra`), cu numărul de pași spuși (fără linia Done); estompată la 0; la final (linia „Done…”) strălucește de 2 ori (`key`=lungimea listei, .is-done); aria-expanded; apăsare = sw.toggleSteps.
- StepsWindow: prop `shut` → `.mx-steps-shut` (display none) cât e închisă — fără banda subțire; `noStepsWindow()` = true mereu (turul general nu mai arată fereastra). MathExplorer: la deschiderea paginii fereastra se închide o dată (saveSteps open:false).
- PageStyles.css: stilul pastilei; ascunsă unde fereastra n-a existat (telefon, tabletă verticală — aceeași interogare ca it. 699). Testing (inFrame) neatins.
- Verificat 1440×900: 0 → 1, 2, 3 … 20 pe parcurs; deschis: lista + graficul se strânge; › o închide, graficul revine (724 lat); la final glow, fereastra rămâne închisă; New Numbers → 0. 1024×768: pastila pe rândul ei sub New Numbers, graficul mai mare (fără fereastră). 375×812: fără pastilă, fără fereastră. Addition desktop OK.
- Backup $HOME/{StepsWindow,ActionButtons,MathExplorer}.tsx.802, $HOME/PageStyles.css.802.

### Iterația 802 — Slope & Lines: graficul mai jos de butoanele Explain to Me 
- Julian: graficul se confunda cu banda Explain to Me — mai jos, pe desktop și tabletă.
- LinesBoard.tsx: `GAP_UNDER_BAND = 24` — desktop: vârful svg-ului la 24px sub bandă (era 8 în it. 801); compact (tabletă touch, graficul sub bandă): 24px de la ≥48rem lățime (telefonul păstrează 10).
- Verificat 1440×900: banda jos 141, svg sus 165, săgeata y la 169; graficul 724×688 (tot mai mare decât 704×670 de la început). Tableta touch: neemulabilă în panou. Backup $HOME/LinesBoard.801.tsx.

### Iterația 801 — Slope & Lines: graficul mai mare pe desktop (parțial, necomis)
- Julian: pe desktop graficul mai mare — mai sus, mai jos, mai spre dreapta; de văzut și tableta.
- LinesBoard.tsx (fit, desk): vârful graficului urcă până la 8px sub banda Explain to Me când banda stă deasupra lui (`topAt`), baza la 4px de fundul zonei (era 22); k până la 1.4 (era 1). 1440×900: 704×670 → 740×704 (+5%).
- LIMITA: graficul e PĂTRAT și limitat de înălțime → în dreapta rămân liberi ~150px (1440×900) / ~450px (1920×1080). Mai mare cu adevărat = grilă dreptunghiulară (celule mai late, W după loc) — propus lui Julian, neîncepută.
- Tabletă: un iPad real (touch) folosește layout-ul compact (graficul sub/lângă controale, după loc) — nu pot emula touch ≥768px în panou. O fereastră desktop 768×1024 (mouse) taie graficul în dreapta (k minim 0.3) — PREEXISTENT, verificat cu backup-ul.
- Backup $HOME/LinesBoard.800.tsx.

### Iterația 800 — calea clasei devine firimitură (breadcrumb) în stânga, sub titlu 
- Julian: „7th Grade › Slopes and lines” stătea în dreapta (în locul tab-urilor) — o firimitură stă în stânga. Machete în chat; ales stilul 1 (text metalic, fără pastile), „Roadmap” peste tot.
- components/explorer/GradePath.tsx (nou): Roadmap › 7th Grade › Slope & Lines (sau numele topicului: Decimals, Negative numbers). Roadmap argintiu, clasa în culoarea școlii, subiectul în culoarea lui (pagina curentă, nu link). Roadmap și clasa → askRoadmap() (ca „‹ 7th Grade”; ceva în curs întreabă întâi). Hover: mai luminos, urcă 1 px, strălucire, linie care crește de la stânga.
- Title.tsx: prop `crumb`, sub nume (`.mx-crumbs-slot`): desk+lg absolut în golul de deasupra comutatorului, altfel în flux. MathExplorer.tsx îl dă (ascuns în turul general). OperationTabs.tsx: scoasă calea din dreapta.
- globals.css `.mx-crumbs`: telefon 10.5px; sub 40rem „Grade” dispare („7th”); subiectul lung se taie cu „…”.
- Verificat: desktop 1719, tabletă 768×1024, telefon 375×812 și 812×375; Decimals arată „Decimals”. Butonul „‹ 7th Grade” din dreapta sus PĂSTRAT (Julian n-a răspuns dacă-l scoatem). (Observat, neatins: /explorer?grade=5&topic=… nu schimbă clasa din sesiune — roadmap-ul o setează înainte.)
- GREȘEALĂ prinsă de Julian: pe desktop (lg) butoanele din dreapta sus (`lead` în OperationTabs: absolute right-full bottom-0 față de nav) stau pe rândul căii; fără cale nav-ul avea 0 px și ele urcau 15 px peste cadru. Reparat: un span gol, invizibil, `hidden lg:block land:block w-0`, cu înălțimea vechii căi (nav 21–50, butoanele 14–50 ca înainte, acum lipite de marginea din dreapta).
- Backup $HOME/{Title,OperationTabs,MathExplorer}.799.tsx, $HOME/globals.799.css.

### Iterația 799 — „Happy learning!” în culoarea apusului 
- Julian a ales varianta B din mostrele din chat: gradient orizontal #fbbf24 → #fb923c → #f472b6 (`tourHappy` în Defs, scenes.tsx); restul titlurilor turului rămân argintii (`tourTitle`).
- Verificat în panou (finalul turului). Backup $HOME/scenes.798.tsx.

### Iterația 798 — turul: Aa (voice only) animat 
- Julian (după macheta din chat): ca pe telefon portrait, și pe desktop și tabletă (portrait și landscape); animația cu ~0,1 s mai lentă decât în machetă (0,5 → 0,6 s).
- HowItWorks.tsx: panoul cu cuvinte e mereu randat, într-un `.tour-fold` (grid 1fr ↔ 0fr, `.tour-fold-in` cu overflow hidden); stage-ul în `.tour-pic` cu `.tour-hint` deasupra („Voice only — press Aa…”, la dreapta, sub butoanele de sus). `.tour-off` pe .tour-main când cuvintele sunt ascunse.
- tour.css: ascundere — panoul coboară și se estompează (0,6 s), imaginea crește în jos, apoi (0,5 s) linia se deschide și urcă de jos (tourHintIn). Arătare — linia urcă și dispare (tourHintOut), imaginea urcă, apoi (0,3 s) panoul se deschide și cuvintele urcă de jos. Gap-ul de lângă un fold închis e luat înapoi cu margin (var --tg). Telefon landscape: linia în coloana din dreapta (`.tour-hint-side`), în locul cuvintelor. reduced-motion: fără tranziții.
- Verificat (măsurători la 100 ms + capturi): desktop, 375×812, 768×1024, 812×375. Backup $HOME/HowItWorks.797.tsx, $HOME/tour.797.css.

### Iterația 797 — sfera și roata pe telefon 
- Julian: pe telefon portrait sfera prea mare — 20% mai mică, puțin mai jos, sub How it works, să rămână loc pentru subtitlu. Pe landscape sfera dispărea (ieșea din ecran deasupra): roata mai mică, ~90–95% din ea în ecran, sfera vizibilă și mai mică.
- MathLogo.tsx: sfera din stratul „solids" într-un `<g className="site-sphere">`. site.css: mutată în unitățile emblemei (rotită −16°, deci urmează mărimea ei). Portrait (<48rem): translate −0.56 1.94, scale 0.8 (375×812: sfera 222–314 × 34–133, sub How it works, deasupra subtitlului la 194). Landscape jos (height <36rem): emblema 160vh (inelul mare 106.7vh → ~94% vizibil), top 50lvh, left min(50%, 25.375rem); sfera translate −20.65 12.83, scale 0.65 — sus, între How it works și tab-uri (812×375: 348–403 × 14–73; 915×412 la fel).
- Verificat în panou: 375×812, 812×375, 915×412. Desktop/tabletă neatinse. Backup $HOME/MathLogo.796.tsx, $HOME/site.796.css.

### Iterația 796 — finalul turului: invitație + „Happy learning!”
- Julian: „Show it to your mom or dad” nu e o invitație cum se face în industrie; nici „See you inside!”. Ales: varianta A + „Happy learning!”.
- scenes.tsx (Account): vocea „Like it? Share it with a friend. Sign up with a username or an email — younger students, ask a grown-up to help. Every grade has its own How to use, with examples. Happy learning!”; sync 'See' → 'Happy' (8550); titlul „Happy learning!”; rândul „SHARE IT WITH A FRIEND · SIGN UP IN A MINUTE” (16 → 14 px, să încapă: 41–439 din 480).
- Verificat în panou (desktop). Backup $HOME/scenes.795.tsx.

### Iterația 795 — fără etichete de nume în bara turului 
- Julian: după it. 793 eticheta (tooltip) de sub Aa / difuzor era ascunsă de panoul cu explicații, dar tot acolo; de ce nu e eliminată — pe tabletă și telefon.
- tour.css: `.tour-top [role="tooltip"] { display: none !important; }` — nicio etichetă în bara turului, pe nicio mărime (butoanele au aria-label). Restul aplicației păstrează etichetele.
- Verificat în it. 796: cele 3 etichete din `.tour-top` au display none. (Atenție: device_bash NU ajunge la localhost-ul lui Julian — curl dă 000 chiar cu serverul pornit; verifică doar din panou.) Backup $HOME/tour.794.css.

### Iterația 794 — dungile roz din h și p: aceeași viteză, aceeași sosire 
- Julian: cele două dungi să coboare cu aceeași viteză și să ajungă la bază în același timp, chiar dacă una are drum mai scurt. Înainte: h pornea la 1.25 s, p la 1.45 s, ambele 1.2 s (p ajungea cu 0.2 s mai târziu).
- TitleArc.tsx `capTiming(drop, fs)`: durata = drumul / viteză (0.7 font-size în 1.2 s, aceeași curbă din site.css), delay = 2.45 s − durata → ambele aterizează la 2.45 s, cea mai scurtă pornește puțin mai târziu.
- Verificat (80 px): h 56.1 px / 1.202 s, p 56.8 px / 1.217 s, ambele 46.7 px/s, sfârșit 2.45 s; la aceeași clipă aveau același rest (−0.045 px). Backup $HOME/TitleArc.793.tsx.

### Iterația 793 — tooltip-urile din bara turului + meniul de voce pe telefon 
- Julian: în How it works, sus-dreapta (Aa / difuzor) se vedea marginea unui „card" ascuns peste chenar. Era tooltip-ul butonului (Tip, deasupra butonului), tăiat de `.tour-win` (overflow hidden) — se vedeau doar ultimii ~6px. tour.css: `.tour-top [role="tooltip"]` se deschide DEDESUBT.
- Julian: meniul de voce pe telefon să se deschidă unde are loc. VoiceControls: spațiul se măsoară pe ecranul văzut (visualViewport); înălțimea cerută 256. Se deschide pe partea lui (`up` = sus) dacă încape acolo, altfel pe cealaltă dacă încape, altfel unde e mai mult loc (cu maxHeight + scroll).
- Verificat în panou (wrapper-ul mutat cu translateY): 375×812 — jos → sus (486–742), mijloc/sus → jos; 812×375 — mereu în ecran, pe partea mai largă. ExplainBalloon avea deja logica proprie (flip după loc). /explorer n-a putut fi testat: panoul nu mai e logat.
- Backup: $HOME/tour.792.css, $HOME/VoiceControls.792.tsx.

### Iterația 792 — Barele roz de la „h” și „p” se așază lin la bază 
- Julian: coborârea să se amortizeze la bază, nu să vină brusc.
- site.css siteCapDrop: o singură coborâre 0 → 100% cu cubic-bezier(0.45, 0, 0.15, 1) (ia viteză, apoi încetinește mult la final), 1,2 s (era 1,1 s, accelerând până la bază la 72% + ricoșeu 1,5 px); grosimea 3 → 1 tot pe drum; întârzierile neschimbate (h 1,25 s, p 1,45 s).
- Verificat (panoul browser, animația oprită și măsurată): 56 px → la 40% −21, 60% −6,3, 80% −1,2, 95% −0,07, 100% 0; fără ricoșeu.

### Iterația 791 — How it works pornea cu „that move” în loc de „Numbers that move” 
- Cauza (măsurat cu un log temporar): la deschidere `on` (useVoiceOn) e întâi false, apoi true după ce se citește setarea. În prima clipă turul „citea în tăcere” (ceasul: cuvântul 0 atins imediat), apoi, cu vocea pornită, relua de la cuvântul atins + 1 (regula it. 778) → „Numbers” sărit.
- HowItWorks: +1 doar când înainte vorbea vocea (`wasVoice`: altă voce, vocea naturală gata — it. 778 rămâne); din citirea în tăcere vocea pornește CU cuvântul atins (era doar citit, nu spus).
- Verificat (panoul browser, voce pornită): „getting the voice ready…” ~1,8 s, apoi Numbers → that → move. → A voice… Setarea vocii din panou readusă (oprită). tsc curat, eslint 0 erori (21 avertismente).

### Iterația 790 — Barele roz pornesc de trei ori mai groase 
- Julian: la coborâre, barele de sub „h” și „p” să pornească triple ca grosime și să ajungă la grosimea normală odată cu animația.
- site.css siteCapDrop: scale 1 3 la început → 1 1 la 72% (când ajunge la bază), odată cu coborârea; transform-box fill-box, transform-origin sus (se subțiază spre muchia de sus — ajunge exact unde stă).

### Iterația 789 — Barele roz de la baza lui „h” și „p” coboară pe tijă
- Julian: liniile roșii de la baza lui P și H (titlul, pe Home) să coboare animat de sus până la locul lor.
- TitleArc: bara (CAP, #b30047) desenată acum peste literă (înainte sub ea — n-ar fi văzut-o coborând), cu --drop = înălțimea tijei; site.css .site-title-cap / siteCapDrop: pornește de sus (vârful tijei), transparentă, coboară accelerând, ajunge la bază la 72%, un mic rebound (1,5 px în jos și înapoi), 1,1 s; după ce titlul a intrat: „h” la 1,25 s, „p” la 1,45 s. Oprită pentru „reduce motion”. În repaus arată exact ca înainte.
- Verificat (Mac): două animații (h, p), pornesc după intrarea titlului.

### Iterația 788 — Telefon vertical: închiderea panourilor fără pâlpâit; jumătățile urmăresc panoul
- Julian: pe telefon vertical, Explore uneori smucește când jumătățile se întâlnesc (aleator); iar la o nouă apăsare (închidere) — la Learn, Explain, Explore — pâlpâie tot până dispare panoul.
- Închiderea: animațiile gradeClose0/1/2 (și gradeOut) aveau filter: blur — un telefon îl redesenează la fiecare cadru, cu tot ce e sub el → pâlpâit. Scos blur-ul (doar mișcare, micșorare, estompare) și panoul pe stratul lui cât se închide (will-change).
- Smucitura aleatoare: după alunecarea noastră, telefonul mai poate muta pagina cu câțiva pixeli în timpul intrării; până acum orice astfel de mișcare oprea brusc jumătățile și panoul apărea dintr-odată (smucitura). Acum jumătățile urmăresc panoul (cadrul se mută odată cu el la scroll).
- Verificat (Mac, 375×812): Explore și Learn — deschis, apoi închis: fără filtru pe tot parcursul, pagina revine lin (512 → 36). Pe telefonul real — de verificat de Julian.

### Iterația 787 — Telefon: Explore cu două jumătăți drepte pe diagonală (fără ferestre întoarse)
- Julian: pe telefon (vertical / orizontal) Explore tot „flash” la plecarea jumătăților și după ce se unesc, și fundalul; Learn și Explain fără.
- Cauza probabilă: ferestrele întoarse (it. 786) au margini oblice — un telefon le redesenează (și ce e sub ele) când apar, se mișcă și dispar; Learn și Explain au doar margini drepte.
- GradeChips: pe telefon (onPhone) Explore = jumătatea dreaptă vine din dreapta-sus (+30%, −30%), cea stângă din stânga-jos (−30%, +30%) — aceleași diagonale, tăietură dreaptă, ca Learn; tabletă / desktop: tăietura pe diagonală (it. 786).
- Verificat (Mac, 375×812): la jumătatea intrării — dreapta sus-dreapta, stânga jos-stânga (captură); apoi panoul real, cadrul scos. Pe telefonul real — de verificat de Julian.

### Iterația 786 — Telefon vertical: Explore fără pâlpâit (fără clip-path)
- Julian: după it. 785 Learn și Explain sunt line pe telefonul vertical, dar la Explore pâlpâie (și fundalul).
- Cauza: doar Explore își tăia jumătățile cu clip-path (triunghiuri) — un telefon îl redesenează la fiecare cadru al mișcării (ca în it. 775).
- GradeChips: triunghiurile lui Explore sunt acum ferestre întoarse de-a lungul diagonalei (unghiul a = atan2(H, W), lungimea L = diagonala + 2 px), care taie cu propriile margini (overflow hidden), cu copia panoului întoarsă înapoi înăuntru — exact peste panou (1 px suprapunere pe tăietură); mișcarea doar le deplasează. Direcțiile la fel: de sus-dreapta și de jos-stânga.
- Verificat (Mac): 375×812 și desktop — la jumătatea intrării cele două triunghiuri vin pe diagonală (capturi), apoi panoul real; lățimea paginii 375.

### Iterația 785 — Telefon vertical: pagina nu mai sare sus-jos la deschiderea panourilor
- Julian: pe telefon vertical, la Learn / Explain / Explore pagina „smucea” sus-jos înainte să vină panoul, iar intrarea era uneori smucită; pe orizontal era bine.
- Găsit (măsurat cadru cu cadru, 375×812): pagina aluneca la 512 px, apoi sărea la 353 px exact când porneau jumătățile. Cauza: jumătățile pornesc din afara panoului — pe telefonul vertical, dincolo de marginea ecranului; puse în pagină (absolute, pe body), o făceau o clipă mai lată decât ecranul și telefonul re-așeza pagina (săritura). Fără ele, săritura dispărea.
- GradeChips: jumătățile într-un cadru fix, cât ecranul, care le taie (overflow hidden) — mărimea paginii nu se mai schimbă; dacă pagina e derulată în timpul intrării, jumătățile dispar imediat și panoul apare. Alunecarea paginii până la panou: cu pașii noștri (glideScroll, ease-in-out, 750 ms; 650 pe telefon), nu scroll-ul „smooth” al browserului (care, cu bara de adresă ascunzându-se, putea depăși și reveni).
- Verificat (Mac): 375×812 — Learn, Explain, Explore: pagina doar coboară (până la 512), fără întoarcere; jumătățile exact peste panou (0 px); lățimea paginii 375; desktop — Explore la fel, aliniat.

### Iterația 784 — Telefon: panoul nu-și mai schimbă înălțimea sub intrare; inelul pe telefon 96 s
- Julian: pe mobil tot „se ajustează”: fereastra vine, urcă, coboară; și roata mare pe telefon (vertical și orizontal) cu 5% mai încet.
- Cauza probabilă: panoul avea pe telefon max-h 60dvh — când pagina alunecă în jos, bara de adresă se ascunde, dvh crește, panoul își schimba înălțimea chiar în timpul intrării (copiile aveau înălțimea veche) → panoul „se ajusta” și sărea.
- GradeChips: phone:max-h-[60svh] (înălțimea mică a ecranului — nu se schimbă cu barele); în timpul intrării un ResizeObserver: dacă panoul își schimbă totuși mărimea, jumătățile dispar imediat și panoul apare așa cum e.
- site.css: inelul pe telefon 96 s pe tură (era 91,4; desktop rămâne 104,3).
- Verificat (Mac, 375×812): max-height 487 px (60svh), părțile 797 → 1747 ms, apoi panoul; inel 96 s. Pe un telefon real — de verificat de Julian.

### Iterația 783 — Telefon: fără smucitura emblemei și fără flash la întâlnirea jumătăților
- Julian: pe telefon vertical imaginea „sare” puțin în sus, apoi un flash când jumătățile se întâlnesc (Learn); pe orizontal un fel de „coliziune” când se ating pe diagonală.
- Cauze probabile (nu se văd în emulare): (1) la Learn pagina alunecă în jos pe telefon → bara de adresă a browserului se ascunde → înălțimea ecranului se schimbă → emblema (top în % din ecran) sărea; (2) la final copiile dispăreau în același cadru în care apărea panoul real — pe telefon un cadru gol / redesenat = flash; (3) părțile erau puse pe straturi proprii doar cât se mișcau.
- site.css: .site-logo-full top în lvh (înălțimea mare a ecranului, fără bare) — 52lvh / 54lvh / 57lvh (cu % ca rezervă). GradeChips: fiecare parte pe stratul ei de la început (will-change, backface-visibility), animațiile cu fill both; la final panoul real apare sub părți, iar ele dispar abia după două cadre.
- Verificat (Mac, 375×812): părțile 785 ms → 1751 ms, panoul real vizibil, copiile scoase 33 ms după; emblema top 422 px (52lvh). Pe un telefon real — de verificat de Julian.

### Iterația 782 — Explain și Explore intră și ele din două jumătăți care se întâlnesc
- Julian: Explain ca Learn, dar pe verticală (de sus și de jos); Explore pe diagonală — partea de sus-dreapta din dreapta-sus (de unde venea), cealaltă din partea opusă; aceeași viteză.
- GradeChips: efectul din it. 781 pentru toate trei, cu părți diferite: Learn — jumătățile stânga / dreapta (de la ∓27,5% din lățime, ca înainte); Explain — sus / jos (∓27,5% din înălțime); Explore — tăiat pe diagonala stânga-sus → dreapta-jos (clip-path fix pe fereastra fiecărei părți, nu animat): triunghiul de sus-dreapta de la (+30%, −30%), cel de jos-stânga de la (−30%, +30%). Aceeași durată (1,1 s; 1 s pe telefon / tabletă) și aceeași curbă. site.css: .site-gpanel-1 / -2 fără animațiile lor (gradeIn1/2 nefolosite).
- Verificat (Mac): desktop — Explain și Explore la jumătatea intrării (capturi), apoi panoul real, copiile dispar; 375×812 — amândouă: copiile exact peste panou (0 px), apoi panoul real.

### Iterația 781 — Panoul Learn vine din ambele părți și se întâlnește la mijloc
- Julian: la Learn, fereastra animată din stânga și din dreapta, întâlnindu-se la mijloc.
- GradeChips: la intrare (go, open 0) două copii ale panoului, fiecare văzută printr-o fereastră cât jumătate (overflow hidden), pe body, peste panou: jumătatea stângă vine din stânga (−55%), cea dreaptă din dreapta (+55%), cu fade în prima jumătate, 1,1 s (1 s pe telefon / tabletă), ease-in-out; panoul real ascuns până se întâlnesc, apoi copiile dispar. Doar mutate (translate), nu redesenate — fără pâlpâit pe telefon (it. 775). --gx și gradeOpen scoase (nu mai trebuie). Explain și Explore: ca înainte.
- Verificat (Mac): desktop — cele două jumătăți −44% → 0 / +44% → 0, întâlnite la ~1,1 s; panoul real apare, copiile dispar; 375×812 — după ce pagina coboară, copiile exact peste panou (0 px), apoi panoul real.

### Iterația 780 — Sfera de sticlă se rotește (liniile din spate punctate); inelul cu formule 5% mai repede
- Julian (machete sphere-spin.html, login-sfera.html, login-sfera-2.html — varianta B, 33 s): la sferă liniile din spate punctate, cele din față continue, și sfera se rotește încet; apoi inelul cu 5% mai repede, sfera la noua viteză.
- MathLogo: în emblema mare, paralelele (±50°, ±25°, ecuatorul) și 6 meridiane calculate pe o sferă reală (raza 10, axa înclinată 15° spre noi și rotită −18° în imagine, ca liniile de dinainte); două căi: în spate punctată (.55 .55, opacitate 0.3, 0.3), în față continuă (0.6, 0.36) — o linie care vine în față devine continuă. Se rotește în jurul axei: o tură în 33 s (SPHERE_S), redesenată ~30 / s (requestAnimationFrame), oprită cât e deschis turul (html.tour-open) și deloc pentru „reduce motion”. Emblema simplă: neschimbată.
- site.css: inelul cu formule 104,3 s pe tură (era 109,5), pe telefon 91,4 s (era 96) — +5%.
- Verificat (Mac): desktop și 375×812 — sfera se rotește (căile se schimbă), inelul 104,3 s / 91,4 s.
- Hover-ul pe LEARN • EXPLAIN • EXPLORE (macheta tagline-hover.html, varianta B) nu e pus încă — de confirmat.

### Iterația 779 — Emblema: corpurile de sticlă mai în evidență, la aceeași distanță de cerc; emblema mai jos și spre stânga
- Julian (machete B2–B5, făcute direct pe pagină): cubul, piramida și sfera mai în evidență, toate la aceeași distanță de cercul mare (referință: piramida); sfera mai mică și scoasă de sub cardul de Sign in; cubul mai aproape (apoi 2–3 px înapoi pe diagonală); fețele umbrite mai luminoase, cubul și sfera mai detaliate; emblema coborâtă și puțin spre stânga.
- MathLogo: part 'solids' (doar cele trei corpuri) — 'rest' nu le mai cuprinde; cubul x 85.06, y 84.98; sfera 14.5 × 15.71 (era 24 × 26) la x 76.26, y 9.19 (pe cerc, la −62°, la distanța piramidei); fețe 1.7× (cub, sferă 0.34, piramidă 0.68); muchiile / grila cubului și meridianele sferei mai clare (opacitate ×1.7, grosime ×1.35). Doar emblema mare (nu cea simplă).
- SiteShell: un al treilea strat .site-logo-solids cu cele trei corpuri; site.css: opacitate 0.62 (0.47 pe celelalte taburi; emblema rămâne 0.2 / 0.15), o lumină albastru-deschis (drop-shadow 10px). Desktop / tabletă ținută orizontal: emblema top 57%, left 44% (era 54%, 50%); tableta ținută vertical și telefoanele: ca înainte (acolo emblema e mult mai lată decât ecranul — mutată, piramida ar ieși din el).
- Verificat (Mac): 1725×1319 ca macheta B5; 1280×800 — sfera sus, între titlu și card; 1024×768 — sfera sus, puțin sub taburi; 768×1024 — ca înainte; 375×812 — sfera sus-dreapta, lângă taburi; 812×375 — ca înainte.

### Iterația 778 — Turul: vocea nouă continuă cu cuvântul următor (nu-l repetă pe ultimul)
- Julian: la schimbarea vocii, vocea nouă repeta ultimul cuvânt.
- HowItWorks: la o reluare în aceeași scenă (voce aleasă, vocea pornită / oprită, vocea naturală gata) narr.from = cuvântul atins + 1 (era cuvântul atins). Cuvintele deja verzi rămân verzi.
- Verificat (Mac, Buttons): fără voce verde până la 10 → vocea pornită: rămâne 10, apoi 12, 13, 15… (înainte: coboară la 10 din 11 și repetă). Setările de voce readuse la 1 / 1.

### Iterația 777 — Turul pornește direct cu Heart (fără altă voce la început, fără cuvânt repetat)
- Julian: la How it works vorbea 2–3 s altă voce, apoi Heart, care repeta ultimul cuvânt.
- Cauza (it. 776): până era gata vocea naturală vorbea vocea dispozitivului; când devenea gata, turul relua de la cuvântul atins — de aici vocea schimbată și cuvântul spus de două ori.
- HowItWorks: vocea naturală aleasă, dar încă negata → nu se spune nimic, imaginea stă (narr.waiting: ceasul nu merge, nu se numără nici plasa de siguranță), în colțul imaginii „· getting the voice ready…” (pulsând); când e gata (kokoroListeners) cuvintele încep în ea, de la primul. Peste 6 s (conexiune lentă) sau dacă nu se poate încărca: vocea dispozitivului (narr.giveUp, pentru restul turului).
- Verificat (Mac): ~1,8 s „getting the voice ready…”, apoi Heart de la primul cuvânt (0 → 1 → 2 → 3…), fără reluare. Setările de voce readuse la 1 / 1.

### Iterația 776 — Turul: vocea aleasă se aude imediat; Heart de cum e gata
- Julian: Heart e implicită, dar vorbea altă voce; o voce aleasă din meniu se auzea abia „la următorul ciclu”.
- Cauze: (1) VoiceControls în tur fără onPicked — propoziția curentă mergea cu vocea veche, cea nouă abia la scena următoare; (2) Heart (vocea naturală) se încarcă prima dată câteva secunde — până atunci vorbește vocea dispozitivului, iar turul nu trecea la Heart când devenea gată.
- HowItWorks: `vrev` în dependențele narațiunii — o voce aleasă (onPicked) reia imediat, de la cuvântul atins, cu vocea nouă; narr.natural ține minte dacă vocea naturală era gata la pornire; la deschidere loadKokoro(), iar la „ready” (kokoroListeners) narațiunea pornită fără ea reia de la cuvântul atins, cu Heart.
- Verificat (Mac): Bella aleasă în mijlocul scenei 1 → reia de la al 3-lea cuvânt cu Bella (cât îi ia vocii naturale să facă prima propoziție, ~1–2 s), apoi merge până la capăt (27/27). Setările de voce readuse (1 / 1, Heart).

### Iterația 775 — Telefon: panoul Learn crește din cuvântul Learn (fără clip-path) — fără pâlpâit
- Julian: pâlpâitul la Learn pe telefon (vertical și orizontal) era tot acolo, chiar mai tare.
- Cauza: doar Learn se deschidea cu un cerc făcut din clip-path (it. 733) — schimbat la fiecare cadru, telefoanele redesenează tot panoul (cu masca părții care se derulează) la fiecare cadru → pâlpâit; Explain și Explore (scale / translate) nu aveau problema.
- site.css: gradeOpen = opacity 0 → 1 (în primele 35%) și scale 0,12 → 1, din punctul de sub cuvântul Learn (transform-origin: var(--gx) 0) — ecranul doar mută stratul, nu-l redesenează; will-change: transform, opacity pe toate trei panourile.
- GradeChips: --gx măsurat înainte să înceapă intrarea (cu panoul scalat, cutia lui măsura greșit: 7,8 px în loc de 65,4 px).
- Verificat (Mac, 375×812): originea 65,4 px (mijlocul cuvântului Learn), opacitate și scală lin 0 → 1, fără salturi; panoul ajunge întreg.

### Iterația 774 — Telefon: butonul Learn nu mai pâlpâie la deschidere
- Julian: pe telefon, la click pe Learn, „se aprinde, se stinge” cât pagina coboară.
- Găsit: pe ecran tactil, la apăsare butonul se aprindea (down/hover), la ridicarea degetului pointerul pleacă imediat (hover și down șterse) → butonul revenea stins (0,14) cât pagina alunecă în jos (~0,7 s), apoi se aprindea iar (0,38) abia când panoul apărea (sel = shown ? open : null). Panoul însuși (opacitate / clip-path) era curat — verificat cadru cu cadru.
- GradeChips: sel = open — butonul ales rămâne aprins de la atingere (apăsat 0,57 → lin 0,38, fără să mai coboare la 0,14). Explain și Explore la fel.
- Verificat (Mac, 375×812, atingere simulată): opacitatea umplerii 0,14 → 0,57 → 0,40 → 0,38 și rămâne.

### Iterația 773 — Turul: Pause lângă Repeat, jos, pe toate ecranele
- Julian: și pe desktop / tabletă Pause jos, lângă Repeat (e loc).
- HowItWorks: Pause-ul de sus scos de tot; cel de jos (fost .tour-pause-bottom) e singurul, pe toate ecranele. tour.css: regulile pentru Pause-ul de sus scoase; vocea împinsă la dreapta în bara de sus pe toate ecranele. Sus: titlul, vocea, ✕; jos: Pause, Repeat, capitolele (pe telefon vertical capitolele pe rândul următor).
- Verificat (Mac): desktop — Pause, Repeat, capitolele pe un rând; 812×375 — în coloana din dreapta, Pause și Repeat deasupra capitolelor. Setările de voce readuse la 1 / 1.

### Iterația 772 — Turul pe telefon vertical: Pause și Repeat jos, deasupra capitolelor
- Julian (după discuție — degetul mare ajunge jos, nu sus): Pause și Repeat împreună, pe un rând chiar deasupra capitolelor; sus doar titlul, vocea și ✕.
- HowItWorks: un Pause și în banda de jos (.tour-pause-bottom, vizibil doar pe telefon vertical); Repeat-ul de sus și separatorul din it. 771 scoase. tour.css (portrait): Pause-ul de sus ascuns, vocea împinsă la dreapta; jos Pause și Repeat (2,4rem), capitolele pe rândul următor, pe toată lățimea. Telefon orizontal, tabletă, desktop: neschimbate (Pause sus, Repeat jos).
- Verificat (Mac): 375×812 — sus titlul și vocea (237–325) cu ✕; jos Pause, Repeat, apoi capitolele; desktop — Pause sus, cel de jos ascuns. Setările de voce readuse la 1 / 1.

### Iterația 771 — Turul pe telefon vertical: Repeat lângă Pause, sus, mai mici
- Julian: pe telefon (portrait) Repeat lângă Play, amândouă mai mici; pe tabletă / desktop e loc — rămân cum erau.
- HowItWorks: în bara de sus încă un Repeat (.tour-again-top) și un separator (.tour-break), ascunse în afara telefonului vertical. tour.css (portrait): bara de sus pe două rânduri — titlul și vocea (+ ✕); apoi Pause și Repeat (2rem înălțime, 0.84rem, iconițe 0.75rem); Repeat de jos ascuns — jos rămân doar capitolele, pe toată lățimea.
- Verificat (Mac): 375×812 — rândul 1: titlul 11–111, vocea 237–325; rândul 2: Pause 11–92, Repeat 98–186; capitolele 10–365 jos; desktop — Repeat sus ascuns, jos vizibil. Setările de voce readuse la 1 / 1.

### Iterația 770 — Turul: plasa de siguranță a vocii 2,5 s (era 4 s)
- Julian: 4 s prea mult. Cu vocea pornită, dacă vocea nu înaintează 2,5 s, imaginea merge singură; de îndată ce vocea înaintează din nou, imaginea o urmează iar (narr.free se anulează la orice cuvânt nou). Cu vocea oprită: cuvintele verzi de la primul, imediat (neschimbat).

### Iterația 769 — Turul: imaginea merge în pasul vocii
- Găsit în browser (it. 768): imaginea o lua înaintea vocii — ceasul scenei fix, vocea pornește cu o mică întârziere și vorbește mai rar (pentru copii).
- scenes.tsx: fiecare scenă are `sync`: [cuvânt din text, moment al imaginii] (căutate pe rând); syncMarks → indicii cuvintelor. Start: Numbers 0, Pictures 4,3 s, why 8,1 s, this 11,3 s; Grades: First 0, Elementary 3,2, high 5,6, Then 6,4, fractions 8,7; Buttons: Every 0, Learn 1,45, Show 3,85, Try 6,25, Test 8,75, Roadmap 12,05, Log 13,65; Explain: Every 0, Pause 3,95, back 5,15, forward 6,35, You 7,55, hear 9,55; Voice: The 0, Pick 2,25, Press 5,95, again 8,35, speaker 9,75; Account: Like 0, username 1,3, Every 5,95, See 8,55.
- HowItWorks: cu vocea, ceasul scenei nu trece de momentul primului semn al cărui cuvânt n-a fost încă atins (așteaptă acolo) — deci nici nu pornește înainte de primul cuvânt. Dacă vocea nu înaintează 4 s (nu pornește pe un dispozitiv), imaginea merge singură (narr.free). Plasa de siguranță pentru sfârșitul vocii după timpul real (narr.wall), nu după ceasul scenei. Fără voce: ca înainte.
- Verificat (Mac, vocea pornită, Buttons): Learn se aprinde la „Learn”, Show me la „Show me”, Try it la „Try”. Setările de voce readuse la 1 / 1.

### Iterația 768 — Turul: Pause sus lângă titlu, cu cuvânt; controalele vocii sus-dreapta; fără pâlpâit
- Julian: pe telefon Pause nu avea cuvânt; meniul vocilor ieșea pe jumătate din ecran; un buton de pauză sus, la titlu; pâlpâia fereastra (butonul ✕, Grades) — poate de la textul colorat.
- HowItWorks: Pause / Play (cu cuvânt) mutat din banda de jos în bara de sus, după „How it works”; VoiceControls (Aa, 🔊, ▾) tot acolo, la dreapta (meniul se deschide în jos, aliniat la dreapta — întreg pe ecran: 86–325 px pe un telefon de 375). Jos rămân Repeat (cu cuvânt) și capitolele. Banda de text: doar cuvintele.
- Pâlpâitul: (1) fundalul ferestrei avea blur (backdrop-filter) — refăcut la fiecare cadru al imaginii și al inelului care se rotește dedesubt → scos, fundal mai opac (0,86); (2) inelul emblemei oprit cât e fereastra deschisă (html.tour-open: animation-play-state paused); (3) cuvintele verzi: fără gradient în litere și fără filtru pe fiecare cuvânt — un verde #4ade80 (ca în aplicație) cu o umbră de text ușoară, schimbat lin (0,3 s); cel spus acum #86efac cu o strălucire; (4) imaginea pe stratul ei (will-change), scena izolată (contain: paint), ca redesenarea ei să nu atingă restul ferestrei.
- Telefon vertical: iconița de lângă titlu ascunsă (loc pentru titlu întreg, Pause și voce); butoanele cu cuvintele lor (Pause, Repeat) și pe telefon.
- Verificat (Mac): 375×812 — titlul întreg, Pause, vocea, ✕ pe un rând; meniul vocilor întreg sub ele; 812×375 și desktop — la fel, sus. Setările de voce readuse la 1 / 1.

### Iterația 767 — Turul: cuvintele se fac verzi și cu vocea oprită; vocea pornită reia de la cuvântul atins
- Julian: cu difuzorul oprit, cuvintele tot verzi, urmărind explicația „mută”; vocea pornită din nou reia de la ultimul cuvânt atins.
- HowItWorks: `upto` = cuvântul atins (index în cuvintele scenei). Cu vocea: din progresul vocii (useVoiceProg: propoziția și cuvântul), numărat de la cuvântul de unde i s-a dat textul (narr.from + lungimile propozițiilor, narr.lens). Fără voce: un cuvânt la 0,38 s (WORD_MS) pe ceasul scenei (deci se oprește și el la Pause). Niciodată înapoi (narr.best: oprirea vocii îi șterge imediat progresul — nu se pierde nimic). Vocea pornită: i se dă textul de la cuvântul atins (rest = words.slice(from)); oprită: verdele merge mai departe de unde era vocea. O scenă nouă / Repeat / un capitol: de la început. Sfârșitul scenei: după cuvintele rămase (fără voce: rămase × 0,38 s + 1,5 s; cu voce: când termină, cu plasa de siguranță).
- Words primește `upto` (verde ≤ upto, cel de acum puțin mai luminos).
- Verificat (Mac): vocea oprită — 3, 6, 8, 11, 14 cuvinte verzi la fiecare secundă; Buttons: fără voce 11 → pornită, reia de la al 11-lea (10, 11, 13, 15…19) → oprită, merge mai departe (20, 22, 23, 25); scena 1 terminată → trece la Grades. Setările de voce readuse la 1 / 1.

### Iterația 766 — Telefon îngust: „How to” în loc de „How it works”
- Julian: unde rândul nu încape, doar iconița și „How to”.
- SiteShell: rândul măsurat (ResizeObserver pe bara de sus, < 768 px): dacă e mai lat decât locul, data-short → butonul spune „How to” (aria-label rămâne „How it works — a short tour”), literele puțin mai apropiate (0.1em). Mărimea de 0.6rem (< 360 px) scoasă — 0.66rem peste tot pe telefon.
- Verificat (Mac): 320 px — „HOW TO”, rândul 12–286 (din 308); 360 și 375 — „HOW IT WORKS” întreg; desktopul neschimbat.

### Iterația 765 — „How it works” o singură dată (rândul de sus și pe telefon); cuvintele rostite verzi, ca în aplicație
- Julian: butonul era în două locuri — scos cel de pe telefon de sub textul de lângă titlu (deasupra Learn · Explain · Explore); varianta 1: rândul LEARN • EXPLAIN • EXPLORE • ▶ HOW IT WORKS vizibil și pe telefon, mai mic, pe un rând (deasupra taburilor).
- SiteShell: .site-tagline nu mai e `hidden md:inline-flex`: inline-flex, un rând, 0.6rem (< 360 px), 0.66rem, 0.72rem (≥ 400 px), 0.93rem pe md+; tracking 0.14em pe telefon; max-md:self-start. Cuvintele butonului ascunse doar pe tabletă (md:max-lg:sr-only). site.css: pe telefon butonul ia mărimea rândului, punctele 6px.
- Turul: cuvintele spuse nu mai sunt subliniate — devin verzi și rămân verzi, ca în balonul aplicației, aici verde metalic (gradient #c6f6d5 → #5eea94 → #4ade80 → #22c55e în litere, o umbră fină; cuvântul de acum puțin mai luminos, cu o strălucire verde). Scena Voice: la fel (tourSaid în SVG).
- Verificat (Mac): 375 și 360 lățime — rândul încape (12–344,5), fără scroll orizontal; turul se deschide din el; cu vocea pornită cuvintele se fac verzi pe rând; desktopul neschimbat (rândul centrat cu taburile). Setările de voce readuse la 1 / 1.

### Iterația 764 — Turul „How it works”: toate scenele; butonul Create an account la final
- Julian: restul pașilor, apoi commit.
- scenes.tsx: piese comune — Defs (gradiente, strălucire, umbră, desenate o dată), Pointer (o mână-săgeată care merge din loc în loc și „apasă”: un cerc care se lărgește, se stinge la 1 s după ultima mișcare), Pill (buton / chip / card). Scenele (vorbite pentru un copil de ~13 ani):
  2 Grades (~10,5 s): cele trei școli (Elementary 1–5 · + − × ÷, Middle 6–8 · ax + b = 0, High 9–12 · a² + b² = c²) pe un drum; mâna alege Elementary, apar clasele 1–5, alege 3, apar temele (Addition, Subtraction, Multiplication, Fractions).
  3 Buttons (~17 s): tabul operației, apoi Learn / Show me / Try it / Test aprinse pe rând, cu câte o propoziție; apoi ‹ Roadmap („Back to your grades”) și Log out, care întreabă întâi („Log out now?” Stay / Log out, cu fundalul estompat).
  4 Explain (~11,5 s): 63 − 28 pas cu pas (împrumutul: 6 tăiat → 5, 1 lângă 3), Back / Pause / Next / Again apăsate pe rând — un pas înapoi și iar înainte, „Paused”.
  5 Voice (~11,5 s): balonul cu Aa, difuzorul și ▾; cuvintele subliniate pe rând; meniul de voci (Heart → Bella); Aa → doar voce (difuzorul cu arcuri); iar Aa → cuvintele înapoi; difuzorul → vocea oprită.
  6 Account (~10,5 s): Create account completat (username sau email), ✓ Ready!, apoi How to use (busola) „in every grade, with examples”, la final „See you inside! · SHOW IT TO A PARENT · SIGN UP TOGETHER”.
- HowItWorks: la final un buton verde „Create an account” peste imagine → închide turul și duce la /signup.
- tour.css importat din TourHost (nu din fereastra încărcată la cerere: la o reîncărcare stilurile ei se pierdeau); imaginea sub numele capitolului (nu se mai suprapune pe orizontală).
- Verificat (Mac, vocea oprită): fiecare scenă pe desktop; Buttons pe 375×812 și 812×375; finalul → Create an account → /signup. Setările de voce readuse la 1 / 1.

### Iterația 763 — Turul „How it works”, pasul 1: fereastra, controalele, capitolele, scena de deschidere
- Julian: întâi fereastra și controalele, gândit întâi pentru telefon (linkurile se trimit prin mesaj), apoi tabletă și desktop.
- components/site/tour/: TourHost.tsx (ascultă „mx-tour-open”; HowItWorks încărcat doar la prima deschidere — next/dynamic, ssr false — sau la hover pe buton: pagina de start rămâne la fel de ușoară), HowItWorks.tsx (fereastra), scenes.tsx (scenele: SVG 480×360 desenat după ceasul scenei + textul vocii), tour.css.
- Fereastra: vocea aplicației (VoiceControls cu Aa: 🔊, meniul de voci, doar voce), cuvintele subliniate verde metalic pe măsură ce sunt spuse (useVoiceProg, cheia 9100 + scena); Pause/Play (oprește ceasul și vocea; un Play mare peste imagine), Repeat (de la început; pulsează la final), capitolele ca părți ale barei de progres (Start · Grades · Buttons · Explain · Voice · Account; cele nefăcute estompate). O scenă ține minMs sau până termină vocea (fără voce: ~0,38 s/cuvânt + 1,5 s; cu voce, plasă de siguranță 2× + 4 s). Pagina ascunsă → pauză; Esc / ✕ / click în afară închid; pagina de dedesubt nu se derulează.
- Telefon vertical: tot ecranul (safe areas), imaginea sus, banda cu textul sub ea (niciodată peste imagine), butoanele jos (doar desenele); orizontal (înălțime ≤ 500): imaginea în stânga, textul și butoanele în dreapta; tabletă / desktop: fereastră 52rem × 44rem în mijloc.
- Scena 1 (Start, ~13,5 s): 47 + 38 cu transportul care sare → dreapta y = 2x + 1 desenată pe grafic → sferturi ¾ + ¼ = 1 → „Math Explorer · GRADES 1 TO 12 · STEP BY STEP · WITH A VOICE”. Vocea: „Numbers that move. A voice that explains every step. Pictures that show you why. From grade 1 all the way to grade 12, this is Math Explorer.”
- Telefon: butonul „HOW IT WORKS” sub textul de lângă titlu (deasupra cardului de Sign in; rândul de sus e ascuns pe telefon).
- Verificat (Mac): desktop, 375×812, 812×375, 768×1024 — se deschide, rulează, se termină; Pause oprește bara, Play o pornește; ✕ închide și pagina se poate derula din nou. Testat cu vocea oprită (noaptea); setările de voce readuse la 1 / 1.

### Iterația 762 — „How it works”: fără pâlpâit la hover; turul ca un trailer
- Julian: pâlpâie fundalul discului de Play la hover, aleator.
- Cauza: butonul însuși urca 1px la hover — la marginea lui de jos cursorul ieșea, butonul cobora, cursorul era iar pe el… (hover care pornește și se oprește întruna); plus discul scalat fără strat propriu.
- site.css: butonul nu se mai mișcă; se mișcă discul și cuvintele din el (.site-how > * translate), discul pe stratul lui (will-change: scale, translate; backface-visibility: hidden).
- Turul (Julian, de acord): ca un trailer — întâi ce e spectaculos (~10 s), apoi cum se folosește, pe capitole (Clasele · Butoanele · Explicația · Vocea · Contul), ~60 s de bază; vorbit pentru un copil de ~13 ani („tu”, propoziții scurte); contul la final („arată-le părinților”); gândit întâi pentru telefon.

### Iterația 761 — „How it works”: discul cu 17% mai mic, metal mai închis
- Julian: Play prea mare — disc și săgeată −17%, mai închis, „dark metalic”.
- site.css .site-how-ic: 1.785em (era 2.15; săgeata rămâne 58% din disc), gradient #e9eef2→#343f47 (era #fff→#4f5f6a), săgeata #0b151b, luminile mai slabe.
- Conținutul turului (Julian): fără Sign up / Forgot și fără taburile site-ului (se înțeleg singure); ce oferă aplicația: clasele 1–12 și ce e în fiecare, navigarea (Roadmap, înapoi, Logout cu avertisment), vocea (alegerea vocii, text + voce sau doar voce), Learn / Explain / Practice / Test, controalele explicației (pauză, înainte, înapoi, de la capăt).

### Iterația 760 — „How it works” fără fundal; discul de Play mai mare
- Julian: fără pastila din spate — doar cercul și scrisul, cu hover și efect de apăsare; săgeata Play prea mică.
- site.css .site-how: fără fundal, margine sau umbră; discul 2.15em (era 1.6), argintiu lucios (lumină sus, umbră interioară jos, umbră dedesubt); săgeata un triunghi cu colțuri rotunjite, 58% din disc, cu o linie de lumină. Hover: urcă 1px, discul 1.06× cu strălucire, scrisul mai luminos; apăsat: coboară 1px, discul 0.95× și „împins” (umbră interioară sus), mai închis.
- Verificat (Mac): desktop — un singur rând, aceeași înălțime ca taburile; 768 — doar discul (322–349), taburile 375–744 neschimbate.

### Iterația 759 — Butonul „How it works” după LEARN • EXPLAIN • EXPLORE
- Julian (după macheta tour.html): butonul turului imediat după Explore, cu încă un punct ca între celelalte; culoare mai închisă, metalică, umbre, hover.
- SiteShell: în .site-tagline, după Explore: site-tagline-dot + <button class="site-how"> (disc de Play lucios + „How it works”). Încă nu deschide nimic — turul vine în iterațiile următoare.
- site.css .site-how: pastilă gunmetal (gradient #3a4651→#161d24, margine #4a5a66, lumină sus, umbră jos), litere mari 0.78rem, tracking 0.14em, text metalic; hover: urcă 1px, margine mai deschisă, discul strălucește; active: coboară. Sub lg (< 1024): doar discul (cuvintele sr-only), ca taburile să-și păstreze locul.
- Verificat (Mac): 1725 — butonul 609–750, taburile de la 999; 1024 — până la 483, taburile de la 554; 768 — doar discul (322–351), taburile 375–744 ca înainte. Telefon: sloganul e ascuns, deci și butonul — locul lui pe telefon rămâne de stabilit.

### Iterația 758 — Contact us: coloane egale; What we do, Explore math, Contact us până la capătul taburilor
- Julian: Send us a message prea lat — coloane egale (cardurile din stânga mai late, formularul mai îngust); conținutul celor trei pagini mai lat, până la capătul din dreapta al tabului Contact us (simetrie, consecvență).
- contact/page.tsx: lg:grid-cols-2 (era [1fr_1.2fr]).
- SiteShell: fit() (it. 756) pune și --site-tabs-shift pe containerul paginii; <main> al paginilor întregi: md:mr-[calc(-1*var(--site-tabs-shift,0px))] — marginea stângă rămâne, dreapta ajunge cu taburile.
- Verificat (Mac, 1725): taburile se termină la 1461; Contact — 4 carduri 311–874, formularul 898–1461 (câte 563 px); What we do și Explore math — ultima coloană se termină la 1461; fără scroll orizontal.

### Iterația 757 — Sign in: „Enter your username …” (era „Type your username …”)
- Julian: consecvent cu „Enter your password …” — „Enter” la amândouă. Doar placeholder-ul din app/(site)/page.tsx.

### Iterația 756 — Pagina de start: cardul de Sign in mai lat și mai sus, taburile mai mici, centrate deasupra lui
- Julian (după machetă): cardul nu se mută spre stânga — se lățește cu 15 px spre dreapta, conținutul lui se așază pe noua lățime; cardul urcă 10 px; taburile ~8% mai mici, centrate deasupra cardului.
- SiteShell: cardul `md:w-[calc(100%+15px)] md:-mt-[10px]` (marginea stângă rămâne; 384 → 399 px). Taburile: un layout effect le mută spre dreapta (margin-right negativ) cu jumătate din lățimea lor minus (12rem − 7,5px) — mijlocul cardului față de marginea dreaptă a coloanei; limitat la spațiul până la marginea ecranului − 8 px; doar ≥ 768 px; recalculat la resize / fonturi. Formula nu depinde de card, deci taburile stau la fel și pe What we do / Explore / Contact.
- SiteTabs: md: font 14,75px (era 16), px 7, gap 3; site.css: iconițele 1,2rem pe ≥ 48rem.
- Verificat (Mac): 1725 lățime — card 1030,5–1429,5 (sus 88), taburi 999–1461, mijlocul 1230,1 față de 1230 al cardului; 1024 — taburile doar până la 8 px de margine (nu au loc pentru centrare completă), fără scroll orizontal; 768 — nu se mută, nu ating sloganul.

### Iterația 755 — Inelul: a² + b² = c² (Pitagora); inelul se închide corect
- Julian: Pitagora în golul dintre π ≈ 3.1416 și ax + b.
- MathLogo: după π ≈ 3.1416 • — a² + b² = c² •.
- Găsit: golul de la închiderea inelului venea din măsurare — getComputedTextLength nu scade pașii înapoi ai fracțiilor (~3 × 3,4), deci textul se termina cu ~17° înainte de început. ringFs: întâi după lungimea textului (sigur încape), apoi mărit după unde se termină de fapt ultima literă pe cerc (getEndPositionOfChar, unghiul de la vârf), până la L = 2π·34,5 − 1,2 (un spațiu), cu revenire dacă trece de început.
- Rezultat (Mac): ringFs 3,20 (cu Pitagora; fără corecție ar fi fost 3,06), textul se termină la −92,6°, începe la −88,3° — „c² • ax + b” cu un spațiu normal; fracțiile la locul lor (numitorul ~34,4, numărătorul ~36,6).

### Iterația 754 — Inelul: punctele dintre formule de 2× mai mari
- Julian: punctul de separare dintre formule mai distinct, chiar de 2× mai mare; și o formulă în golul dintre π ≈ 3.1416 și ax + b (de propus).
- MathLogo D(str, k): fiecare „·” din textul inelului → <tspan fontSize="0.7em">•</tspan> (bulina rotundă, ~2× punctul). ringFs 3,45, lungimea 214,3 din 216,8.
- Propus pentru gol: a² + b² = c² (Pitagora) — ar micșora scrisul cu ~8%.

### Iterația 753 — Inelul: fracțiile mai mari; 4 pe 3 mai aproape de =
- Julian: 4/3 de la volumul sferei prea mic și lipit de π — mai mare, spre semnul =; la fel ¾ + ¼ = 1 — prea mici.
- MathLogo F: 0.7em (era 0.44em) — numărător dy −0.571em, numitor dx −0.73em dy 0.939em, bara dx −0.8em dy −0.531em (em-ul propriu); după fracție dy 0.114em. Volumul: „V =” lipit de fracție (fără spațiu subțire după =), π cu dx 0.16em; la ¾ + ¼ dx 0.03em după fiecare fracție.
- Măsurat (Mac, ringFs 3,43): numărător / numitor / bară la același unghi (±0,2°); numitorul de la ~33,7 (cercul punctat ≤ 33,45), numărătorul până la ~37,6 (cercul mare de la 38,7); 4/3: de la „=” 3,9°, până la π 4,7°.

### Iterația 752 — Fracțiile cu bară orizontală (etapa 2: lecții, explicații, tur, teste)
- Julian: etapa 2, fără să stric nimic (fără suprapuneri, fără schimbări la ce se spune).
- components/math/inlineFrac.tsx: InlineFrac (numărător peste numitor, bară border-top, 0.8em, my −0.5em — rândul nu crește; sr-only „1/2” pentru cititoarele de ecran) și fracNodes(node) — înlocuiește doar la afișare „n/d” din texte (stringuri și elementele din jur: <b>, cuvintele marcate ca spuse). Textul rămâne „1/2” pentru voce (plain = nodeText(text) — neschimbat) și pentru marcarea cuvintelor spuse (fracția intră în span-ul say-w al cuvântului).
- Aplicat: Lessons (textul paginii + subtitlul cardului de lecție), TryIt, probTry, TestDemo, ExplainBalloon (fiecare cuvânt — explicațiile tuturor operațiilor, turul), StepsWindow (lista pașilor + banda de pe telefon).
- probPics: Scale (etichete) prin fracNodes; Tree — BranchP: probabilitatea ramurii ca fracție SVG (numărător, linie, numitor), baza unde era linia textului; nivelul 2 (ramuri apropiate) cifre 0.78 (fără suprapuneri între etichete).
- linePics: eticheta „m = 1/2” — fracSvg (tspan-uri: sus, înapoi și jos, bara –) — centrele la același x, fracția centrată pe „=”.
- Verificat (desktop, cuvintele afișate): Fractions 7/8 + 9/5 (pași, balon), Probabilities lecția 1 (½ = 0.5 = 50%, și cu vocea pornită — fracția în say-w), lecția 8 (arborele), Slope & Lines lecția 11 (graficul și textul, subtitlul cardului). Setările de voce ale lui Julian puse la loc.

### Iterația 751 — Fracțiile cu bară orizontală (etapa 1: ce se vede, fără voce)
- Julian: nicio fracție cu bară oblică (¾, 1/4, ½) — peste tot numărătorul deasupra numitorului, cu bară orizontală. Pe etape (recomandarea mea): 1) inelul, Roadmap, Explore math, tooltip; 2) lecții, tur, teste (citite cu voce — atenție la ce spune vocea). Fără să stric nimic.
- Inelul (MathLogo): F(n, d) — fracția pe textPath (tspan-uri 0.44em, aceleași mutări ca 4/3); ¾ + ¼ = 1 → F('3','4') + F('1','4') = 1; 4/3 tot prin F. Măsurat: numărător / numitor / bară la același unghi; numitorii la 33,75 de centru (cercul punctat 33 ± 0,45). ringFs 3,50.
- Roadmap (roadmapScript frac() + roadmap.css .fr): exemplele (1/4 + 2/4 = 3/4, 1/2 + 1/3 = 5/6, 3/4 ÷ 1/2 = 3/2, −3/4 + 1/2 = −1/4, P(6 on a die) = 1/6, sin 30° = ½) și iconițele (½ → 1 peste 2; „/” de la Fractions → a peste b, italic); în exemple margin-block −0.45em — cutia exemplului rămâne 25px.
- Explore math: semnul de la Fractions ½ → 1 peste 2 (chip-ul tot 30px).
- Tooltip Decimal (LinesBoard, MathExplorer): „slopes like 1/2, 1/4, 3/2” → „slopes like a half, a quarter, one and a half” (title nu poate avea fracție cu bară).
- Găsit pe drum (it. 737–740): pe telefon (școlile una sub alta) drumul nu se desenează, iar travel() apela getPointAtLength pe path gol — eroare la fiecare încărcare (overlay-ul „1 issue” al Next). travel: doar dacă path-ul are d.
- Verificat: inel (desktop, luminat), Roadmap 7th Grade desktop și 3rd Grade telefon, Explore math; fără eroarea nouă.

### Iterația 750 — Inelul cu formule: 3³ = 27, ln e = 1, e ≈ 2.718, π ≈ 3.1416; rotirea desktop / tabletă 109,5 s
- Julian (schița ring-formulas.html, după variante: log₁₀ 10 → înapoi la ln e; „cu logaritmul, pi și toate astea” → varianta C): după πr³ — 3³ = 27 · ln e = 1 · e ≈ 2.718 · π ≈ 3.1416; spațiul dintre litere −30%; 4 pe 3 mai mic și mai sus (3 nu mai atinge cercul punctat); rotirea pe desktop / tabletă „+75” → 1,825 min = 109,5 s (telefonul rămâne 96 s).
- MathLogo: letterSpacing 0.091em (0.455 la 5); totul în em (V 0.8em; fracția 0.44em cu dy −0.95 / dx −0.818 dy 1.068 / dx −0.909 dy −0.523 în em-ul propriu; după ea dy 0.178em); ringFs — măsurat la montare: scrisul cât de mare permite inelul (lungimea ≤ 2π·34,5 − 2,5); radicalul lui √9 scalat cu ringFs / 5 și măsurat după.
- Pe Mac (Georgia reală) ringFs = 3,49 (70% din 5; în Chromium-ul din container 3,65). Fracția: 4 / – / 3 la același unghi (106,8–106,9°), 3 la 33,8 de centru (cercul punctat la 33 ± 0,45).
- site.css: 109.5s (desktop / tabletă), 96s telefon.

### Iterația 749 — Inelul cu formule: V mai mic, 4 pe 3 cu bară, spații subțiri la =
- Julian: V prea mare — mai mic și mai centrat între cercul punctat și cercul mare; spațiul din jurul lui = mai mic la toate formulele; ⁴⁄₃ ca 4 deasupra lui 3 cu liniuță orizontală, πr³ mai aproape; apoi poate mai adăugăm formule celebre.
- MathLogo: T = spațiu subțire (U+2009) în jurul lui =, +, ×, ÷ în toate formulele de pe inel; V fontSize 4 (centrul ~35,9 de la centru, față de 36,3 restul); fracția din tspan-uri pe textPath: 4 (2.6, dy −1.9), 3 (dx −2.1, dy 2.8), – (dx −2.3, dy −1.35) — măsurate: aceleași unghiuri (±0,5°), razele 37,3 / 35,9 / 34,5; πr³ dx −0.3.
- Lungimea textului 202,6 din 216,8 → ~14 unități libere (loc pentru o formulă scurtă).

### Iterația 748 — Fundalul: volumul sferei pe inelul cu formule
- Julian: în golul de pe inel dintre „12 ÷ 3 = 4” și „ax + b = 0” — o formulă nouă, de exemplu volumul sferei.
- MathLogo: textul de pe inel + „ V = ⁴⁄₃ πr³ ·”; letterSpacing 1 → 0.65 ca să încapă (lungime 211,5 din 216,8 — cercul se închide, un mic gol înainte de ax + b = 0). Radicalul lui √9 se măsoară singur (useLayoutEffect).
- Verificat (emblema la opacitate 1, rotirea oprită): „· V = 4/3 πr³ ·” se citește, ⁴⁄₃ ca fracție mică.

### Iterația 747 — Fundalul: inelul mai încet (desktop / tabletă 105 s, telefon 96 s)
- Julian: „1750 / 1600” față de „1 minut jumate” (1500) = 1,75 min și 1,6 min pe tură — desktop și tabletă 105 s, telefon 96 s.
- site.css .site-ring-spin: 105s; @media telefon (max-width 47.99rem sau max-height 37.49rem): 96s.

### Iterația 746 — Fundalul site-ului: inelul cu formule se rotește încet
- Julian: pe pagina principală, What we do, Explore math, Contact, emblema din fundal — să se rotească în sensul acelor de ceas doar linia punctată și formulele de pe ea (ax + b = 0 · ¾ + ¼ = 1 · √9 = 3 …), nu cercul mare. O tură în 90 s.
- MathLogo: cercul punctat (r 33), textul de pe cerc și radicalul desenat al lui √9 într-un <g className="site-ring-spin">; în varianta `simple` doar cercul punctat (acolo nu sunt formule).
- site.css: @keyframes siteRingSpin (rotate 360deg), .site-ring-spin { transform-box: view-box; transform-origin: 60px 60px; 90s linear infinite }; oprit la prefers-reduced-motion.
- Verificat (desktop): 4°/s, centrul inelului rămâne pe centrul cercului mare (862, 712 — același).

### Iterația 745 — Slope & Lines, telefon: cutia cu vocea mai mică; ținut orizontal în dreapta graficului
- Julian: (1) ținut orizontal, Pause / Say it again pe grafic — e loc în dreapta: la jumătatea dintre capătul axei x și marginea telefonului; (2) butoanele mai mici, mai ales pe telefon vertical (și cele 3 rotunde: difuzorul, ▾, Aa); (3) la punctul final cutia stătea peste el.
- PageStyles.css (@media telefon: max-width 47.99rem sau max-height 37.49rem): cutia voice-only ([data-explain-box]:has([data-voice-only])) — padding mai mic, fără min-height, butoanele 0.8rem / padding 0.22rem 0.5rem, cele rotunde 1.45rem: 168×103 → 136×74. ExplainBalloon: data-explain-box pe cutie. VoiceControls VoiceOnly: md:flex → desk:flex (telefonul ținut orizontal păstrează Say it again sub Pause — îngustă). Desktop / tabletă: neschimbat (276×92 pe un rând).
- balloonPlace, telefon orizontal: întâi în dreapta graficului (xEnd = marginea svg − 4; la jumătate între xEnd și marginea ecranului; deasupra axei x), dacă nu încape — în stânga graficului (pentru lățimea cea mai mare), abia apoi în grafic.
- (3): cu ghost-ul verificării (it. 743–744) și cercul punctului ca obstacol cutia nu mai cade pe punct — verificat pas cu pas (dotHit: false până la Done).
- Verificat: 932×430 — cutia 136×74 în dreapta (791–927), graficul 401–788; 390×664 — cutia mică în grafic, departe de punctul final și de linia punctată; desktop neschimbat.

### Iterația 744 — Slope & Lines, telefon: verificarea — x și y pe axe; cutia ocolește linia punctată și pe telefoane mai scunde
- Julian (telefonul lui, vertical): cutia cu vocea tot stătea peste linia punctată a verificării. Dacă nu se poate ascunde, măcar ridicată, axa x vizibilă, linia punctată dedesubt; și valoarea x pe axa x, y pe axa y (spuse în text / voce, dar nu erau pe grafic).
- Găsit (390×664, ca un iPhone cu barele browserului): sub grafic nu era loc (ecranul mai scund) → it. 742 o împingea înapoi în sus, peste linie.
- balloonPlace: underFits — sub grafic doar dacă încape întreagă în ecran; altfel locul din grafic care acoperă cel mai puțin. data-curve="key" (drumul verificării) cântărește 4000 pe punct (celelalte linii 400); numerele axei x (sub plot) 3000 — ocolite înainte de orice altceva.
- LinesBoard: path-ul nevăzut al verificării → data-curve="key"; x-ul punctului pe axa x (cât urcă linia punctată, chk.v > 0) și y-ul pe axa y (când linia ajunge la ea, chk.h ≥ 1), galben (C.chk), bold, cu contur închis peste numerele axei.
- Verificat 390×664: cutia voice-only (168×103) la stânga liniei punctate, deasupra axei x; la final 6 pe axa x și 14 pe axa y, galbene. Cu cuvintele afișate (balon 227 lat) pe un grafic atât de mic nu există loc fără să atingă linia — atunci acoperă cât mai puțin din ea.

### Iterația 743 — Slope & Lines, telefon: cutia cu vocea nu mai stă peste linia punctată a verificării
- Julian (telefon vertical, Draw line, la final): cutia cu vocea / textul acoperea linia punctată care urcă (verificarea). A propus: mută cutia unde nu intersectează nimic, sau linia desenată peste cutie.
- Ales: mutarea (linia peste cutie ar fi stricat cititul și apăsatul butoanelor). Cauza: balonul se pune la începutul pasului, iar linia verificării se desenează după (animată) — nu era încă acolo ca obstacol.
- LinesBoard: de la stage 20 (linia trasă) un path nevăzut cu data-curve pe tot drumul verificării (sus din axa x la punct, apoi la axa y) + la stage 20 eticheta (x, y) a punctului, nevăzută (opacity 0) — balloonPlace le ocolește. Pe telefon vertical, când nu rămâne loc curat în grafic, cutia merge sub grafic (în ecran, it. 742).
- Verificat 375×812, y = 3x + 12: la pasul verificării cutia sub grafic (y 700–784), linia punctată (x = 7, y 431–676) liberă.

### Iterația 742 — Slope & Lines pe telefon: cutia cu vocea în grafic; ținut orizontal tot graficul în ecran
- Julian (telefon): la Draw line, cutia „voice only” (Pause / Say it again / vocea / limba) stătea sub axa x, parțial în afara ecranului — nu se putea apăsa; trebuie deasupra axei, fără să acopere scris. Ținut orizontal, graficul se mărea atât de mult încât se vedeau ~2 unități.
- Găsit: (1) balloonPlace, telefon vertical (it. 729): mereu sub grafic (g.bottom + 4), fără limită jos. (2) LinesBoard fit, telefon orizontal: graficul lat cât ecranul (772×734 pe 812×375) + lupa (până la 8×) → un colț de grafic. (3) useLayoutMeasures urmărea „cel mai de jos text” — etichetele graficului mărit, decupate dar cu cutii mult sub grafic → pagina derula sub grafic, vârful lui ieșea din ecran.
- balloonPlace: telefon vertical — în grafic, unde nu acoperă nimic (marja dreaptă a graficului inclusă, margini 5px); doar dacă nu există loc curat (balon cu cuvinte), sub grafic dar niciodată sub marginea ecranului / barele de jos. Telefon orizontal, balonul prea mare pentru grafic — lângă grafic (stânga, altfel dreapta), în ecran.
- LinesBoard: ținut orizontal graficul nu e mai înalt decât ecranul minus banda pașilor de jos (cutia ei sticky) — (decizia „lângă / sub controale” rămâne cu vechea măsură); lupa ținut orizontal (telefon) cel mult 3×.
- useLayoutMeasures: textele din svg contează doar cât sunt în cutia svg-ului.
- Verificat: 375×812 — cutia în grafic, dreapta jos, peste axa x, fără scris acoperit, în ecran; 812×375 — grafic 329×313 vizibil întreg deasupra benzii, pagina nu mai derulează sub el, lupa 1–3×, ~3–4 unități vizibile; cutia lângă grafic.
- Apoi: „Welcome back!” (mai lat, apare mai târziu, balonul rămâne unde a fost pus) ieșea peste marginea stângă a graficului ținut orizontal → la stânga balonul e pus pentru lățimea lui cea mai mare (360px): left = max(6, graficul − 12 − 360). Verificat 812×375: „Welcome back!” se termină înaintea graficului.

### Iterația 741 — Roadmap: înapoi la „Roadmap” fără intrare nouă — școlile alunecă la locurile lor
- Julian (varianta propusă de mine): pe desktop / tabletă, la „Roadmap” (crumb, „‹ All schools”, Back) nu mai reapar școlile cu animația de intrare.
- roadmapScript reset(): (nu în coloană) clasele și subiectele se estompează 400 ms, apoi se golesc; chenarul școlii alese se stinge; după 300 ms moveSchools(null) — alunecă înapoi în 1,2 s, drumul le urmează, bila merge mai departe (nimic redesenat). Middle aleasă: nimic de mutat. Telefonul: ca înainte (drawRoad). pickSchool oprește un fade de reset încă în curs.
- Verificat 1725: Elementary aleasă → Roadmap: clasele dispar, Middle urcă / Elementary coboară… înapoi E / M / H, aceeași bilă; apoi High → E / High* / M, clasele vizibile.

### Iterația 740 — Roadmap: drumul, bila și mutarea școlilor și pe tableta verticală
- Julian: se poate avea pe tableta verticală același roadmap (drum, bilă, animația școlilor) ca pe tableta orizontală / desktop?
- Da: pragul „una sub alta” 820px → < 768px (roadmap.css: cele două @media; roadmapScript stacked()). Doar telefonul mai are coloana.
- La 768px cardurile de 250px (stânga 0,02W, mijloc 0,4W, dreapta 0,71W) se suprapuneau pe orizontală → drumul trecea prin cardul din mijloc. placeCards: drum îngust (< 900px) → cardurile min(250, (W − 40) / 3) lățime, la marginea stângă, la mijloc și la marginea dreaptă — drumul trece printre ele.
- Verificat: 768×1024 (lățime drum 732, carduri 230) și 905×1100 (869, carduri 250): fără suprapuneri, drumul nu intră în niciun card, clasele sub drum, ordinea la Elementary / Middle / High corectă, bila pe drum; 375×812 — coloana ca înainte.

### Iterația 739 — Roadmap pe telefon: ordinea școlilor mereu Elementary / Middle / High
- Julian: pe telefon, la intrarea pe Roadmap, ordinea era schimbată — greșit, trebuie mereu Elementary, Middle, High.
- Cauza (it. 737): placeCards punea în coloană style.order = [0, 2, 1][loc] chiar fără școală aleasă → Elementary / High / Middle, pe orice ecran ≤ 820px.
- roadmapScript placeCards: în coloană ordinea e cea naturală (index); doar pe tableta verticală (768–820px) și doar cu o școală aleasă, ea trece ultima (order 3). Telefonul nu reordonează niciodată.
- Verificat: 375×812 — la intrare E / M / H, High aleasă (singură), înapoi E / M / H; 768×1024 — la intrare E / M / H, aleasă ultima, înapoi E / M / H.

### Iterația 738 — Roadmap: „Choose a grade.” alb metalic
- Julian: textul „Choose a grade.” (era gri #64748b) alb metalic, cu puțin gradient.
- roadmap.css .hint: gradient argintiu vertical (#fff → #e2e8f0 → #94a3b8 → #cbd5e1) prin background-clip:text, bold, umbră fină; width:max-content (gradientul doar pe text).
- Atenție: serverul de dezvoltare nu a prins modificarea CSS-ului din folderul montat până la `touch roadmap.css` — dacă o schimbare de CSS nu apare, atinge fișierul.

### Iterația 737 — Roadmap: școala aleasă coboară în locul din mijloc, deasupra claselor ei; ordinea păstrată
- Julian (schița school-order.html): școala aleasă vine jos, în locul lui Middle (deasupra claselor); celelalte două își păstrează ordinea — cea mai mică stânga, cea mai mare dreapta (Elementary niciodată în dreapta, High niciodată în stânga). Doar desktop / tabletă. Cardurile să nu calce pe drum sau pe clase.
- roadmapScript: orderFor(id) → [stânga, mijloc-jos, dreapta]; drawRoad împărțit în placeCards (locurile, POS) + roadPath (drumul prin colțurile cardurilor după loc, înălțimea drumului = cel mai de jos card + 30, culorile drumului și ale bilei în ordinea de pe drum); moveSchools(id): .moving (left / top 1,2 s) și drumul recalculat la fiecare cadru; clasele vin după mutare. Școala aleasă z-index 2 (trece prin fața celei care urcă).
- ≤ 820px (tabletă verticală, școlile una sub alta): cea aleasă ultima în coloană, chiar deasupra claselor (style.order), FLIP 1,2 s. Telefon (< 768): neschimbat (celelalte se pliază).
- Verificat: 1725, 1280×800, 1024×768 — ordinea corectă la Elementary / Middle / High, cardurile nu se suprapun, drumul nu intră în niciun card, drumul se termină sub carduri, clasele sub drum; 768×1024 — coloana Middle / High / Elementary* etc., clasele imediat sub; 375×812 — ca înainte.

### Iterația 736 — Roadmap: clasa aleasă cu chenar alb-argintiu (varianta C)
- Julian: B (clasa plină cu culoarea școlii) arăta bine, dar nu vrea fundalul clasei în culoarea chenarului școlii → varianta C din grade-colors.html.
- roadmap.css: .gr.on → chenar + inel #e5edf5 cu strălucire ușoară, fundal neutru (#1d2531 → #121820), la fel la toate școlile; numele și punctele clasei rămân în culoarea școlii (stilurile B pentru .n / .l / .dots scoase).
- Verificat pe desktop: 1st Grade cu inel alb-argintiu, Elementary cu chenarul ei portocaliu.

### Iterația 735 — Roadmap: înapoi direct în starea finală; clasa aleasă plină cu culoarea școlii
- Julian (telefon): la întoarcere din Addition (1st Grade) se deschideau toate cele 5 clase pe 2 coloane, apoi celelalte dispăreau și 1st Grade se lățea (+ sărea întâi în jos) — „deschide, închide, iar deschide”. Pe desktop / tabletă nu.
- roadmapScript: pickSchool(id, chosen) → showGrades(s, gv, chosen): clasa vine deja aleasă (telefon: celelalte create direct „away gone”, ea singură pe toată lățimea; desktop / tabletă: celelalte acolo, nealese), grade setat, crumbs, guard, subiectele după 500 ms. thenGrade (it. 734) scos.
- pickGrade (clic de mână, telefon): `before` măsurat din nou chiar înainte de FLIP (pagina putea fi derulată de la clic) → nu mai sare în jos.
- Culori (schița grade-colors.html, varianta B): .gr.on plină cu culoarea școlii (gradient --c → 72% spre negru), numele alb, „Explore” și punctele închise; școala aleasă rămâne doar cu chenar.
- Verificat cu clic real pe „‹ 1st”: telefon 375×812 — o singură stare (1st Grade aleasă, lată, subiectele); tabletă 768×1024 — 1st aleasă din prima, apoi subiectele; telefon, clic de mână pe 2nd Grade — urcă lin, fără săritură; desktop — culorile.

### Iterația 734 — Roadmap pe telefon: înapoi din aplicație fără „glitch” la clase
- Julian: pe telefon, Roadmap → Elementary → 1st Grade → Addition, apoi înapoi: școala se aprinde, apare ceva și dispare, apoi clasele vin animate.
- Găsit (log pe telefon): la întoarcere pickSchool la 1150 ms, pickGrade la 1650 ms fix — dar pe telefon clasele vin abia după ce celelalte școli se pliază (860 ms din it. 732) → pickGrade rula ÎNAINTE să existe clasele: subiectele (3) apăreau o clipă, apoi showGrades le înlocuia cu „Choose a grade” și clasele intrau fără niciuna aleasă.
- roadmapScript: thenGrade — clasa se alege din showGrades, la 500 ms după ce clasele școlii sunt acolo (pe orice ecran); reset() o uită; altă școală aleasă între timp: nu se alege nimic.
- Verificat: telefon 375×812 și tabletă 768×1024, clic real pe „‹ 1st” din Addition → școala, clasele, apoi 1st Grade aleasă și subiectele ei, fără nimic între. (Un salt la „/” văzut doar cu clicuri din script: Chrome sare intrările din istoric puse fără gest real; cu clic real merge.)

### Iterația 733 — „Se deschide din buton”: Learn, What we do, Addition, Elementary
- Julian (după schițe chips-learn2 / open-from-tab): unde mai multe lucruri intră fiecare din altă parte, primul se deschide din butonul lui — un cerc (clip-path circle) pornit de sub buton care se întinde peste tot, opacitate .3 → 1, cubic-bezier(.45,0,.25,1); celelalte vin ca înainte; toate cu aceeași durată, 1,6 s.
- Pagina de start, Learn / Explain / Explore (GradeChips + site.css): .site-gpanel-0 → gradeOpen din --gx (GradeChips îl măsoară: mijlocul cuvântului Learn față de panou); toate trei quick(1600) (era 1000; quick = −100 ms pe telefon / tabletă).
- Paginile site-ului (SiteShell + site.css): What we do → siteOpen din --tx (SiteShell măsoară mijlocul tabului față de pagină, 0–100%); Explore math / Contact us 1,6 s (erau ~1,1).
- Explorer (PageStyles + usePageModes + MathExplorer): Addition → opBoardOpen din --ox (px) cu raza --or (până la colțul cel mai depărtat al conținutului; boardul de adunare poate avea cutia 0 lată, cifrele în afara ei), măsurate 12 cadre la rând; toate boardurile 1,6 s (era 0,8); OP_ENTER_MS 1800 (era 1600). Tabii celor 6 operații apar doar fără clasă aleasă (sau în Tour).
- Roadmap (roadmapScript showGrades): Elementary → clasele nu mai intră una câte una, tot rândul se deschide din cardul școlii (1,6 s); Middle / High ca înainte.
- Verificat pe desktop, tabletă 768×1024 și telefon 375×812: animațiile, originea cercului sub buton, duratele; tsc ok.

### Iterația 732 — Roadmap: clasele unei școli și subiectele unei clase intră mai încet și mai lin
- Julian: animația subiectelor (operațiilor) când apeși pe o clasă era prea rapidă; felul în care vin e bun, doar mai încet și mai smooth.
- roadmapScript: enter() primește durata și easing-ul; showTopics → 1200 ms (era 560), pas 180 ms între carduri (era 80), easing cubic-bezier(.35,.1,.25,1) fără depășire (era .2,1.05,.35,1). Clasele (gradele) rămân ca înainte.
- Găsit pe drum: cardurile „SOON” (dim) aveau opacity:.72!important în CSS → nu se animau, apăreau dinainte. Acum !important scos, iar enter() le duce de la 0 la .72.
- Apoi Julian: la fel la școli. enter() are acum implicit 1200 ms / 180 ms / SMOOTH → și clasele unei școli intră așa. Pe telefon: școlile celelalte se pliază în 950 ms (era 620), clasele vin după 860 ms (era 560); clasele celelalte pleacă în 600 ms (era 380), cea aleasă alunecă la loc în 750 ms cu SMOOTH (era 420, cu depășire), subiectele vin după 600 ms (era 380).
- Verificat pe desktop, tabletă 768×1024, 767×1024 (touch) și telefon 375×812: școală → clase pe rând în ~1,2 s, clasă → subiecte la fel, cel SOON la fel; rămâne pe /roadmap, crumbs corecte.

### Iterația 731 — Roadmap: școlile și clasele neselectate arată normal (fără blur / estompare)
- Julian: neselectatele cu blur „par că nu e nimic acolo”; nici gri, nici diluate (schița cu 3 variante respinsă). roadmap.css: .school.away și .gr.away fără filter / scale — doar cea aleasă are marginea luminată (.on). Pe telefon (≤820px) celelalte tot dispar (gone), neschimbat.
- Verificat desktop: Middle School › 7th Grade — celelalte școli și clase opacity 1, fără filtru.
- (Julian: „Okay” la recomandare) Doar telefonul (≤ 767.98px, era ≤ 820px) ascunde celelalte școli / clase (gone + PHONE în roadmapScript); tableta verticală le păstrează ca desktopul. Verificat: 1024×768 și 768×1024 — toate vizibile, cea aleasă cu margine; 375×812 — doar cele alese.
- Saltul la /explorer găsit și reparat: după un reload al Roadmap-ului cu o clasă aleasă, React (strict mode, în development) monta Roadmap-ul de două ori, iar ascultătorii de clic ai breadcrumb-ului din prima montare rămâneau → un clic pe „Roadmap” făcea doi pași înapoi (log: două BACK din unguard), al doilea ieșind din pagină. roadmapScript: ascultătorii breadcrumb-ului numiți și scoși la curățare; guard / unguard nu mai fac nimic după curățare (alive). Verificat: reload → Roadmap → școală → clasă rămâne pe /roadmap (un singur BACK); Back-ul browserului urcă tot pas cu pas.
