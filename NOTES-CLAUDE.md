# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 21 Dec 2026, after iteration 995) <<<
This file is the truth. If notes/reference.md or notes/history-*.md contradict it, this file wins (§8 says what is
where). The newest entries are in the Journal at the very bottom.

### 0. Resuming after an interruption — do this first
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
- **Last iteration: see the START HERE header (line 5).** The changes page has not been rebuilt since it. 675 — the iteration report is the chat + this file; rebuild it only if Julian asks.
- (10 Dec 2026, after it. 577, new session) PC7xy… is NOT found from this session → new page: https://claude.ai/artifact/As8e1RKbPeVDiuaMhuLr4W (slug 4fe224c0-479c-4d11-a792-ef4bf17a7367), version 1796962096-ff64 = it. 616 (uncommitted changes vs HEAD df52f20d). Built on the device: `git archive HEAD components app lib` → $HOME/mxw/prev, build.js + build_changes.py run there, page copied to .mxbase/changes/ (gitignored) to stage it. Use THIS slug next.
- (it. 477) published again to the OLD slug 4a8cc00b-3744-4fe8-9bee-f9c599011a4d (https://claude.ai/artifact/ACw4xhBL7HTGmsyQRApazQ) — the one Julian has open; PC7xy… could not be found from this session. Last version after iteration 570: 1796890317-987c. Try get_artifact on both; use the one that answers.
- (it. 571) the session of 10 Dec publishes to https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (= the page Julian has open, claude.ai/code/artifact/b3b6863c-993b-40a2-9ca6-726347039868; ACw4… can't be read from that session); last version after iteration 577: 1796919355-32f1
- https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (since it. 335: the old slug 4a8cc00b… / ACw4… can't be read from new
  sessions; publish with the Artifact tool to this URL; last version after iteration 476: 1796738737-92e0)
- Left: a tree of the files changed in this iteration. Right: a GitHub-style diff against the previous iteration,
  and the real app below. The older slugs in notes/history-*.md are no longer used.


### 8. Where the rest of the notes are (since it. 340)
- **This file** stays short (aim: ~600 lines): rules, map, pipeline, current state, decisions, open items, and the
  journal of the LAST 5 iterations only.
- `notes/reference.md` — how things work, by topic (Testing mode, Show me how, saving tests, Learning boards, drums,
  steps window, Prev/Next, phone layouts, …). Grep it when you work on one of these parts.
- `notes/history-to-301.md`, `notes/history-302-334.md`, `notes/history-335-364.md`, `notes/history-365-394.md`, then `notes/history-395-424.md` (filling up) — the old journal, unchanged.
  Open only to find why something was decided.
- **Rotation (Julian, 19 Dec 2026, it. 956):** the new entry goes at the TOP of the Journal; the Journal keeps the last
  **15** iterations. When one leaves it: (1) if it changed structure, fixed a hard bug or added a real feature, write /
  extend a Repere entry (cause + fix + where in code); (2) move it unchanged to the current `notes/history-*.md`
  (newest file: notes/history-701-918.md, then start history-919-…); (3) add its line to `notes/index.md`
  (`python3 claude-tools/make_index.py` rebuilds the index from all history files). Nothing is ever deleted.
  To debug: Repere first, then grep notes/index.md, then open the iteration in history.
- Learning mode (Explain to Me) and the Testing / Show me how specs that were §6 / §8 are in notes/reference.md.

## Repere (permanente — NU se șterg, NU se mută în notes/history-*; Julian, 17 Dec 2026)
Aici intră numai schimbările mari, la care ne putem întoarce când depanăm ceva asemănător: un tab / o pagină / o fereastră
nouă, o animație nouă sau schimbată, o arhitectură schimbată, un bug greu de găsit (cauză + soluție). NU intră retușurile
(o culoare, câțiva pixeli, un text). Fiecare reper: data, iterațiile, ce s-a schimbat / ce era greșit, soluția, ce să nu
mai facem, unde e în cod. Cele mai noi sus.

### R12 — ⚠ VERY IMPORTANT CHANGE: ștampila contului pe fiecare pagină PDF exportată (it. 989, 21 Dec 2026)
- De ce (Julian, decizie de business): exportul PDF (lecții + teste) e util clientului, dar e o scurgere de venit (PDF-urile se copiază și se dau mai departe). Nu există lacăt pentru PDF (o parolă se dă și ea mai departe) → descurajare: fiecare pagină spune al cui e.
- Ce: jos pe fiecare pagină — „Prepared for <Nume> · e-mail mascat” (prima + ultima literă; domeniu mare păstrat, domeniu propriu ascuns → `j•••n@•••.ro`), „Exported <zi Lun an, HH:MM:SS fus>” (24h, fusul dispozitivului), „Export MX-XXXX-XXXX” (unic per export), „© … personal use of this account only · Page n of N”, QR „Please visit us” → SITE_URL.
- Unde: lib/exportStamp.ts (maskEmail, makeStamp, logExport, siteQr, SITE_URL), components/testing/pdf/PdfStamp.tsx (PdfStampFoot, STAMP_FOOT 66), ExportPdf.tsx + TestPdf.tsx (ștampila făcută la apăsarea Export PDF, paginile re-randate cu ea, apoi logExport), lib/vendor/qrcode.js (qrcode-generator, MIT, inclus — nu prin pnpm).
- De făcut mai târziu: `logExport` scrie DEOCAMDATĂ în localStorage (nu e server) → la mutarea conturilor pe un serviciu real, codurile trebuie trimise în baza de date (doar interiorul lui logExport). SITE_URL de schimbat cu domeniul. Restricții pe plan (export în masă doar pentru planul plătit) — discutate, nefăcute.
- Nu mai face: nu scoate ștampila de pe vreun tip de export nou; orice PDF nou trebuie să folosească PdfStampFoot.

### R11 — iPhone: pagina albă / reîncărcată la vocea naturală (it. 963, 20 Dec 2026)
- Simptom: pe iPhone (Safari; orice browser pe iOS e WebKit) la Explain to Me / schimbarea vocii ecranul se albea cu adresa, apoi pagina își revenea — în buclă. Cauza: modelul Kokoro fp32 pe WebGPU (~300 MB în memorie) → iOS închide pagina (limită de memorie) și o reîncarcă.
- Soluția: pe iOS vocea dispozitivului e implicită; Heart doar din meniu, q8 pe CPU; garda din localStorage oprește bucla. Unde: components/explorer/voice.ts (isIOS, kokoroDefault, kokoroOpts, GUARD_KEY / BLOCK_KEY), VoiceControls.tsx (VoiceLoadingNote).
- Nu mai face: nu încărca automat modele mari pe iOS; testează pe iPhone real (emulatorul nu are limita de memorie).

### R10 — Un subiect nou (clasa 1–8): rețeta folosită de la Place value la Volume (it. 822–835, 902–913, 943–952)
- Pașii, fiecare o iterație: (1) machetă în chat → (2) tabla `operations/.../XxxBoard.tsx` cu Explain to Me (voce, cuvinte verzi, Pause / « »), înregistrată în `operations/registry.tsx` (lazy prin `B`) → (3) lecțiile `testing/lessons/lessonsXxx.tsx` (Learn / Show me / Try it) + pozele `testing/pics/xxPics.tsx` → (4) testele: `testing/model/xxModel.tsx` (Maker, niveluri Beginner…Pro, la Advanced / Pro poza nu arată răspunsul — it. 905) + store propriu în lib/testStore.ts → (5) How to use (`explorer/tours/xxStops.ts`) → (6) verificare pe toate ecranele + PDF. Apoi: grades.ts, roadmapScript T[g] (OPEN), GradeCarousel SCHOOLS (numărul lecțiilor).
- Tablele cu card (Place Value … Volume) au pe desk `desk:pt-[52px]` și ControlsColumn `CARD_UP` (it. 951) — un subiect nou cu card face la fel.
- probTry.tsx e generalizat (make, levels, store) — testele noilor subiecte îl refolosesc (it. 704).

### R9 — Export PDF (it. 839–841, 879, 888–892, 947–948)
- `testing/pdf/ExportPdf.tsx` (fereastra, PdfIcon, Colour | Grey), `TestPdf.tsx` (rezultatele testului), `pdfDemo.tsx` (Show me pas cu pas pe hârtie). Lecții: una sau toate, text selectabil; Try it pe hârtie cu răspunsurile la final. La un subiect nou: pozele trebuie să se deseneze fără animație (verifică „nimic în afara paginii”, fără NaN).
- Comutatorul Colour | Grey (.mx-cg-tray / .mx-cg-key): o pastilă, fără hover pe jumătatea aleasă (Decisions).

### R8 — Turul „How it works” de pe pagina de start (it. 759–799)
- `components/site/tour/`: TourHost (eveniment 'mx-tour-open', încărcat dinamic, importă tour.css — altfel HMR scoate CSS-ul), HowItWorks (ceasul scenelor, Words, Pause / Repeat jos, capitolele, CTA Create an account), scenes.tsx (SCENES, CHAPTERS).
- Sincronizarea cu vocea: fiecare scenă are mărci; imaginea așteaptă cuvântul vocii; plasa de siguranță 2,5 s (it. 770). Vocea schimbată → reia de la cuvântul următor celui atins (778), Kokoro încărcat la deschidere, „getting the voice ready…”, renunță după 6 s (777). Cu vocea oprită cuvintele se fac verzi la WORD_MS 380 (767).
- Bug: pornea cu „that move” în loc de „Numbers that move” (791) — primul cuvânt sărit la resume.

### R7 — Fundalul paginii de start: emblema, inelul cu formule, sfera (it. 746–755, 779–780, 797, 805, 809–821)
- Inelul cu formule se rotește (desktop ~104 s, telefon 96 s); sfera de sticlă cu linii 3D (rAF ~30 fps, oprită cu tour-open și reduced-motion); corpurile (cub, sferă, piramidă) ca strat separat al MathLogo. Poziția emblemei în lvh (nu dvh — bara de adrese o mișca).
- Pâlpâiri pe telefon la derulare / random (805, 809): aceeași familie ca R1 — straturi fixe cu filter / mask / will-change. Rețeta: fără blur / backdrop / clip-path animate pe telefon, doar translate / scale / opacity pe straturi proprii.

### R6 — Roadmap (it. 701–741, 884, 909, 925–940)
- `components/roadmap/roadmapScript.ts` (DOM imperativ, nu React) + roadmap.css. Școli → clase → subiecte; breadcrumb sticky (.rm overflow-x: clip, NU hidden — hidden strică sticky). Back = pasul anterior din breadcrumb; pe pagina operației întreabă doar dacă rulează ceva (707).
- Bug strict mode (731): în development React montează Roadmap de 2 ori → ascultătorii breadcrumb-ului se dublau, un clic făcea 2 pași înapoi și ieșea din pagină. Soluția: ascultători numiți, scoși la curățare, `alive`.
- Bug de timp (734): la întoarcere pickGrade rula înainte să existe clasele (pe telefon vin după 860 ms) → acum clasa aleasă e dată lui showGrades(s, gv, chosen).
- Bug (884): pe telefon, pagina mai scurtă decât derularea → browserul o urca forțat; body.minHeight ținut cât se strâng școlile.
- Telefon (< 768) ascunde școlile / clasele nealese; tableta verticală are drumul ca desktopul (740).

### R5 — Slope & Lines (it. 703–704, 717, 722–730, 742–745, 801–802, 837–838; refactor 954)
- `operations/lines/LinesBoard.tsx` + `linesGeo.tsx` (scale, NX / NY, placer de etichete, planuri). Moduri: Read graph, Draw line (axe după linie: drawScale, YD; lupa pe telefon), demonstrația pantei; Upload m & b dintr-un fișier (limita 100 KB).
- Etichetele trec prin placer: niciodată peste linii, puncte, numere sau alte etichete. Pe telefon cutia cu vocea stă în grafic, ocolind linia punctată a verificării.
- Atenție la teste: presetul „tablet” al pane-ului (768) e fereastră cu mouse; o tabletă reală (touch) = 767×1024 în pane (it. 717).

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

## Journal — the last 15 iterations (older ones: notes/history-*.md)

### 995 — Volume pe telefon landscape, Explain to Me: figura în stânga (rămâne pe ecran), formulele în dreapta
- Julian (propunerea mea din 994): ecranul scund nu încăpea figura + linia + balonul; acum `side = low && run`: grila pe două coloane (0.8fr / 1.2fr, items-start), coloana figurii `position: sticky; top: 8px` — la derularea paginii spre o linie de jos figura rămâne în vedere și triunghiul se vede plecând din ea.
- Verificat: 844×390, Explain la cub — cubul în stânga, triunghiul a – a – d ajunge la „Bottom diagonal” din dreapta, balonul sub linie; restul layout-urilor neschimbate.

### 994 — Volume: triunghiul care „iese” la formula lui și la cilindru, con, sferă, cub
- Julian: „la fel pentru toate”. Cilindru și con: h – r – D (unghiul drept în centrul bazei); sferă: r – r – D; cub: a – a – d (jos), apoi a – d – D (în picioare). Fiecare linie Pythagoras are iconița ei cu triunghiul; apăsată (de mână) → triunghiul vine la ea și se întoarce.
- Explain to Me: după volum, la cilindru/con/sferă figura 3D revine (`St.py`, VolSpin în loc de VolFig, cu „rise”), D desenat când e numit, apoi triunghiul la formulă cât spune vocea; la cub d, apoi D. Liniile triunghiurilor din VolSpin ascultă acum de `show` (h, r, D).
- `TriFly.tsx`: general — `TriSpec` (kind, catetele reale, nume și culori pe laturi); `TriAnchors.tris` (fiecare figură își dă triunghiurile); `roomUnder`: pe telefon, înainte de zbor, pagina urcă dacă linia ar fi sub balon (balonul e ținut pe ecran și ar fi acoperit-o); balonul ancorat de linia respectivă.
- Verificat: desktop (cilindru, cub d și D), telefon 375×812 (Explain cilindru: linia deasupra balonului, triunghiul la ea), landscape 844×390 (Explain cub: triunghiul la linie; figura însă iese din ecran — ecranul e prea scund pentru figură + linie + balon; de discutat un aranjament pe două coloane în Explain pe landscape), tabletă (by-hand); tsc + eslint curate.

### 993 — Volume / piramide: liniile din interior (h, R, e, r, s) pe toate cele 7 baze + triunghiul care „iese” la formula lui
- Julian (machete v1…v6 în chat, alese de el bază cu bază): fiecare piramidă apare întâi rotită astfel încât liniile să nu se suprapună; h (violet) punctată, R (portocaliu, O → colț) și muchia e peste el, r (verde, O ⟂ latură, piciorul M) și apotema s peste el; e și s pline pe o față văzută, punctate în spate; unghiuri drepte în O și M; linii mai subțiri (muchii 1.4, e 1.7, s 1.5, punctate 1.4, diagonale 1); diagonalele/razele bazei gri: pătrat/dreptunghi/romb ambele diagonale, paralelogram niciuna, pentagon niciuna, triunghi fără raza spre unghiul cel mai ascuțit, hexagon fără jumătatea de diagonală spre stânga; etichetele își caută singure locul cel mai liber lângă linia lor (numerele bazei primele, suprapunerea a două cuvinte penalizată de 3×).
- `pyrBases.ts`: `view` per bază (ax/ay din machete, rho = înălțimea desenată / raza bazei, fi = latura lui M, vi = colțul lui R, extra), `pyrRad` (V, M, R², r² reale), `pyrSide`; pentagon/hexagon: latura se cheamă acum „a” (s = apotema).
- `VolSpin.tsx`: `turnStart(t, pb)` (vederea bazei), `dims(…, pb)` (înălțimea după rho; și volPlay o folosește), baza desenată mereu în forma de la a = 6 (pe care s-au ales vederile), crescută la a-ul exemplului (numerele rămân cele reale); ramură nouă de desen pentru piramida cu bază (fără pb — testele — rămâne desenul vechi); `anchors` = unde sunt T, O, V, M pe ecran.
- `TriFly.tsx` (nou): triunghiul (h, R, e) / (h, r, s) zboară lent (1,5 s) din piramidă la linia lui de formulă (o iconiță cu triunghiul la începutul liniei, aterizează puțin mai mare), linia se luminează cât vorbește vocea, apoi se întoarce (1,5 s); stă pe loc la Pauză, sare la « / »; desenat fixed peste pagină, recitește capetele la fiecare cadru (pagina se poate derula, piramida se poate roti).
- `VolumeBoard.tsx`: liniile Pythagoras pentru toate bazele (R / r: Pitagora în bază când e exact, „≈” altfel; hexagon R = latura, r² = a² − (a/2)²; e² = h² + R², s² = h² + r², apoi rădăcina); apăsat pe o linie cu triunghi (de mână) → zborul; Explain to Me la piramidă, după volum: R, e (triunghiul iese la formulă), r, s (la fel), apoi Done.
- Verificat: desktop (toate 7 baze, zborul la „Edge e”), telefon 375×812 (Explain: triunghiul ajunge la linia lui, ține pe Pauză), landscape 844×390 (etichetele nu se mai suprapun), tabletă 768×1024; tsc + eslint curate. De văzut pe telefon real: zborul în landscape și cu vocea Heart.

### 992 — Volume / baze piramidă: caruselul se poartă ca cel de la Explore math
- Julian: același comportament ca Explore math (pe care NU îl atingem — readus imediat după o schimbare din neînțelegere): ‹ baza anterioară (cardurile se mută spre dreapta), › următoarea; rândul are două capete (fără rotire la infinit), la fiecare capăt săgeata e gri; arcul, tragerea cardurilor cu degetul/mouse-ul și glisarea cu două degete pe trackpad rămân.
- `PyrCarousel.tsx`: săgețile (roșii, stilul Volume) mutate SUB carduri, ca la Explore: ◀ bulinuțe ▶; bulinuțele (aurie + lungă = baza aleasă) se apasă sau se trag (degetul/mouse-ul peste ele alege baza de sub el); `go` limitat la 0…n−1, offset fără înfășurare, tragerea cardurilor cu „elastic” de 0,3 card la capete; setPointerCapture în try/catch.
- Verificat: desktop — la Square ‹ gri, › → Rectangle (cardurile spre stânga), trasul peste bulinuțe până la capăt → Hexagon cu › gri; telefon 375×812 — rândul ◀ ●●▬●●●● ▶ sub carduri, fără overflow.

### 991 — PDF: subsol refăcut, fără suprapuneri, „Its area is ?π” pe un rând, bara de progres cu „glonț”
- `PdfStamp.tsx`: linie proprie deasupra subsolului (1.5 px, 3 px mai lată decât conținutul pe fiecare parte, `STAMP_LINE` 14), nu mai trece prin QR; trei rânduri: „Math Explorer · Prepared for … · e-mail”, „Exported on … · Export ID: MX-…”, „Copyright © Math Explorer <an> — for the personal use of this account only.”; dreapta: „Please visit us” (7.5 px) deasupra QR-ului (51 px, +15%), „Page n of N” sub QR. `FOOT` = `STAMP_FOOT` 84 + `STAMP_LINE`.
- Suprapuneri (Julian, telefon: ultimul card intra peste subsol): `SLACK` 16 px rezervă la paginare + verificare după desenare (`pageOver` în `ExportPdf.tsx`, folosit și în `TestPdf.tsx`): dacă un card trece de subsol, rezerva crește cu cât a depășit + 8 și paginile se refac. Măsurat 375×812: cel puțin 34 px între ultimul card și linia subsolului (înainte 0).
- `pdfDemo.tsx` `TryProbCard`: partea evidențiată a întrebării (`[data-ask]`) nu se mai rupe („Its area is ?π”), iar „Answer: [casetă]” vine în continuarea textului, pe același rând când are loc.
- `PdfProgress.tsx` (nou, machetă aprobată — prima variantă): la fiecare pagină gata, un glonț luminos pleacă din stânga până la noul capăt (380 ms), flash unde aterizează, bara colorată până acolo, apoi liniște; dacă pagina următoare vine înainte să aterizeze, culoarea precedentă e pusă imediat. Scoase sclipirea și pulsul infinite (`globals.css` `.mx-pdf-fill`, `.mx-pdf-bullet`, `.mx-pdf-flash`). Netestat vizual (panoul de browser e ascuns, animațiile nu rulează acolo).

### 990 — Export PDF (lecții și teste): în timpul exportului doar Cancel e activ, și întreabă „Do you really want to cancel this export?”
- `ExportPdf.tsx` / `TestPdf.tsx`: Colour/Grey și Export PDF erau deja dezactivate în timpul exportului; acum se și văd stinse (`globals.css` `.mx-cg-key:disabled` opacity .45 + grayscale). Cancel, ✕, Esc și click în afară, în timpul exportului → `tryClose` → `TestDialog` standard (`cancel-export`, Yes/No, „The PDF is not saved yet: the pages made so far will be lost.”). Yes: `stop.current = true` + închide; No: exportul continuă. Fără export: se închid direct, ca înainte.
- Dacă exportul se termină cât timp întrebarea e deschisă, fișierul NU se salvează până la răspuns (`while (askRef.current)` înainte de descărcare): Yes → nimic salvat, No → salvat.
- Verificat (descărcarea interceptată): desktop — butoane [Colour off, Grey off, Cancel on, Exporting… off], Cancel și Esc deschid întrebarea, No continuă, Yes închide fără fișier; exportul terminat în timpul întrebării: 0 fișiere până la răspuns, Yes → 0, No → 1 + „Done”. Telefon 375×812: întrebarea încape (337 px).

### 989 — ⚠ VERY IMPORTANT (reper R12) — PDF-uri exportate (lecții și teste): ștampila contului pe fiecare pagină + cod de export + QR
- Decizia lui Julian (marketing/copyright): descurajare, nu lacăt. Pe fiecare pagină, jos: „Math Explorer · Prepared for <Nume> · e-mail mascat”, „Exported 21 Dec 2026, 17:22:08 CST · Export MX-XXXX-XXXX”, „© … for the personal use of this account only · Page n of N”, și un cod QR „Please visit us” spre site.
- E-mail mascat: doar prima și ultima literă din nume; domeniul furnizorilor mari rămâne (gmail.com, outlook.com…, listă `BIG`), un domeniu propriu e ascuns, rămâne doar terminația (`j•••n@•••.ro`). Ora în 24h cu secunde, fusul dispozitivului (Intl, `timeZoneName: 'short'` → CST/CDT, EST, PST…; în afara SUA de obicei GMT+2).
- `lib/exportStamp.ts` (nou): `maskEmail`, `makeStamp` (codul: FNV din cont+moment + 32 biți aleatori, litere fără confuzii), `logExport` — DEOCAMDATĂ în localStorage (`math-explorer-exports`, ultimele 500): nu există server (GitHub Pages); la mutarea conturilor pe un serviciu real se schimbă doar interiorul lui `logExport`. `SITE_URL` = https://julian-nec-ui.github.io/math-explorer/ (de schimbat odată cu domeniul). `siteQr()` → path SVG.
- `lib/vendor/qrcode.js` (+ `.d.ts`): qrcode-generator 1.4.4 (Kazuhiko Arase, MIT) inclus direct — `pnpm add` din VM dă eroare (pnpm-workspace) și n-am vrut să ating lockfile-ul.
- `components/testing/pdf/PdfStamp.tsx` (nou) `PdfStampFoot` înlocuiește subsolul în `ExportPdf.tsx` (lecții) și `TestPdf.tsx` (teste); `FOOT` = `STAMP_FOOT` 66 (era 28; paginile au 38 px mai puțin conținut). Ștampila se face la apăsarea Export PDF (paginile re-randate cu ea), apoi `logExport`. `lib/accounts.ts`: `accountOf`.
- Verificat (descărcarea oprită în test): export „Volume · All lessons” pe desktop (36 pag.), telefon 375×812 (36 pag., fereastra încape) și tabletă 768×1024 (34 pag.) — pe toate paginile ștampila, un singur cod per export, QR; fără overflow. Exportul testelor: același cod (PdfStampFoot), netestat cap-coadă (cere un test parcurs).

### 988 — Roadmap: click pe școala aleasă, cu o clasă deschisă → înapoi la toate clasele școlii
- `roadmapScript.ts`: cardul școlii alese răspunde la click când e deschisă una din clasele ei (`school !== s.id || grade` → `pickSchool(s.id)`, aceeași funcție și aceeași animație ca „‹ All grades”); fără clasă deschisă, click-ul pe școala curentă tot nu face nimic. Breadcrumb-ul neschimbat. `renderCrumbs` pune `.rm-graded` pe rădăcină; `roadmap.css`: atunci cardul ales are cursor de mână, mai luminos sub pointer, mai închis apăsat.
- Verificat desktop (Elementary → 4th → click pe Elementary: 4 lecții → 0, breadcrumb „Roadmap / Elementary School”, al doilea click nu face nimic), telefon 375×812 (Elementary/4th) și tabletă 768×1024 (Middle/7th): la fel, fără overflow.

### 987 — Learning: butonul Summary în ultimul balon („Done!…”)
- Machetă aprobată (butonul cel mai stins: cyan închis, margini estompate). Doar în Learning; nu în Testing; fără copiere/export (fără tablă, textul n-ar avea context).
- `ExplainBalloon.tsx`: prop `steps` (din `MathExplorer`, `x.steps`; nu în tur); când balonul spune „Done…” → componenta `Summary`: buton `.mx-summary-btn` + listă `.mx-summary` (pași numerotați, „Step N:” scos, rezultatul cu ✓ auriu), se deschide lin (grid-rows 0fr→1fr), max `min(14rem, 40vh)` cu derulare; deschis, balonul se lărgește (`:has(.mx-summary.is-open)` width auto, max 26rem). Stiluri în `PageStyles.css`.
- Ca butonul să poată fi apăsat, balonul „Done!” NU mai dispare la finalul explicației în Learning: `explain.ts` `explainKeepDone` / `explainHoldsDone`, `useExplanation` `end()` nu mai apelează `explainFadeAway` când îl ține; turul îl lasă să plece ca înainte (`MathExplorer`: `explainKeepDone(!tour)`). Îl închid New Numbers / Stop / Explain / alt tab (`explainClear` din `resetResult`).
- Verificat desktop (Equations): balonul rămâne cu Summary, lista are toți cei 7 pași, se lărgește la 416 px; New Numbers îl închide. Netestat pe telefon (explicație lungă, ~85 s fără voce).

### 986 — Learning: butonul All steps și fereastra „Ready to explain…” scoase
- Decizia lui Julian (de acord): balonul cu voce/text + « » spun și reiau fiecare pas; fereastra nu mai aducea nimic, iar pe telefon/tabletă verticală nici nu exista.
- `MathExplorer.tsx`: fără `AllStepsButton` (prop `extra` al ActionButtons) și fără `<StepsWindow>` în Learning; scoase și starea `tourSteps` (evenimentul `mx-tour-steps`). `useStepsWindow` rămâne (fereastra mereu închisă → aceeași așezare a tablei ca înainte). `components/explorer/AllStepsButton.tsx` șters; `PageStyles.css`: toate regulile `.mx-allsteps` + `@keyframes allStepsGlow` scoase. Testing (TestWindow / StepsWindow în cadrul testului) neatins.
- Efect vizibil: pe desktop, fără All steps, Explain / New Numbers / Stop încap pe rândul titlului (nu mai cad în coloana din stânga). Verificat: Volume și Equations, explicație completă fără erori noi.
- Urmează (it. 987, după machetă): buton „Summary” în ultimul balon („Done!…”).

### 985 — Volume pe telefon: sliderele X/Y/Z distanțate egal, ținte mai mari pentru deget
- `VolSpin.tsx` (`VolSpinControls`, nu și pe cardul lat): fiecare slider are 32 px zonă de atingere (`h-8`; bara și bulina arată la fel), `gap-y-0.5` între rânduri, `gap-[10px]` sub ele; `VolumeBoard.tsx`: învelișul controalelor pe telefon `marginTop: -10`.
- Rezultat măsurat 375×812 (Cylinder și Pyramid): text → X 18 px, X → Y 18, Y → Z 18, Z → butoane 18 (înainte: 24 / 4 / 4 / 8); un rând nou la fiecare 34 px (era 20).

### 984 — Pulsul butonului Start: ~10%, aceeași creștere în pixeli la toate trei
- Julian: flash-ul a dispărut (983 bun), creșterea prea mare. `site.css` `siteStartPulse` scale → `var(--pulse-s, 1.1)`; `GradeChips.tsx` `revealStart` setează `--pulse-s` pe buton = 1 + 10% din lățimea medie a celor trei butoane Start / lățimea lui → Start learning / explaining / exploring cresc toate cu același număr de pixeli. Aura neschimbată.
- Verificat 375×812: learning 113 px → ×1.1074, explaining 129 px → ×1.0941, exploring 122 px → ×1.0995 — toate +12,1 px.

### 983 — Butonul Start: fără flash înainte de puls; puls ~12% lin înainte și înapoi, aură mai discretă
- Cauza probabilă a flash-ului (Julian, telefon): la pornirea pulsului butonul devenea strat nou (scale) și `box-shadow` animat îl repicta la fiecare cadru — telefonul îl desena din nou exact atunci.
- `site.css`: aura e acum un `::after` separat cu umbra fixă (10px, 45%), care doar își schimbă opacitatea; butonul crește 1 → 1.12 → 1 (ease in-out, 1,2 s, înapoi la fel). `.site-start-prep` (will-change pe buton și pe aură) se pune la începutul derulării, deci straturile există înainte de puls; se scoate la final sau la întrerupere (`GradeChips.tsx` `revealStart`).
- Verificat 375×812: prep în timpul derulării, puls 1,2 s, apoi curat; la jumătate butonul e cu 12% mai mare, cu o aură moale.

### 982 — Fundalul ferestrei Learning/Lessons/Testing: Aurora sus + ocean adânc difuz jos-dreapta; fix rândul 2 al taburilor Volume
- Machetă aleasă de Julian: „C+D — mai difuz, mai închis”. `app/globals.css` `.explorer-panel-bg` pe `[data-panel]` din `MathExplorer.tsx` (fereastra care ține tot, toate modurile; înlocuiește `bg-linear-to-br from-[#191a23]…`): teal sus-stânga (0.09), violet sus-dreapta (0.08), ocean `rgba(9,32,62,.5)` din colțul jos-dreapta (elipsă 120%×95%, difuz), peste gradientul vechi 135° #191a23→#111219. Fără `background-attachment: fixed` (telefoanele repictează la derulare). Tablele/figurile/textele stau pe cardurile lor, neatinse.
- Fix 980: pe telefon, când și Cube cade pe rândul 2 (cutia încă îngustă la încărcare), eticheta „Ex. n of 6” îl acoperea — acum tot rândul 2 (`row2`, măsurat) coboară când eticheta cade peste oricare tab din el. Verificat 375×812: niciun tab sub eticheta tabului ales, la toate 5.

### 981 — Learn/Explain/Explore: după ce panoul s-a așezat, derulare lentă până la butonul Start + un puls
- `GradeChips.tsx` `revealStart(panel)`: apelat când jumătățile pleacă (panoul întreg). Așteaptă 300 ms, apoi derulează lin (1,4 s, ease in-out) zona care se derulează din panou (`.overflow-y-auto`) și, dacă trebuie, pagina, până când butonul Start (`.site-start` fără tabindex −1) se vede întreg (12 px sub el în panou, 20 px față de ecran). La final butonul pulsează o dată (`site.css` `.site-start-pulse`: scale 1.08 + aură în culoarea lui, 0,9 s).
- Nimic dacă butonul se vede deja (desktop: nicio derulare, niciun puls). O atingere / rotiță / tastă / click în timpul așteptării sau al derulării oprește tot (control predat utilizatorului).
- Verificat 375×812: Learn derulează până la buton (jos la 783 din 812) și pulsează; întrerupt cu rotița în mijlocul derulării → se oprește, fără puls; desktop: nimic.

### 980 — Volume pe telefon vertical: Pyramid mai sus sub celelalte taburi, coboară doar când îi stă eticheta în cale; cutia 4 px mai sus
- `VolumeBoard.tsx`: pe telefon rândurile de taburi au distanța verticală cât cea orizontală (`gap-y-1.5`, era `gap-y-5`). Un efect (`tabsRef`, `data-vo-tab`) măsoară dacă eticheta „Ex. n of 6” a tabului ales (±30 px în jurul centrului) cade peste Pyramid (rândul 2) → `pyrDown` → Pyramid coboară animat 14 px (margin-top .6s). Cone/Sphere: coboară; Cylinder/Cube: rămâne sus; Pyramid ales: sus.
- Cutia cu tot conținutul: `pt-3` pe telefon (era `pt-4`) → 4 px mai sus, 12 px sub Step delay.
- Verificat 375×812: cone/sphere distanță 23 px (eticheta 280, Pyramid 284 — fără suprapunere), cube/cylinder 9–11 px, pyramid 4 px; desktop neatins (taburile pe un rând).

### 979 — Panourile Learn/Explain/Explore pe telefon: apar lin; Explore vertical pe arce ca un carusel
- `GradeChips.tsx`: pe telefon (vertical și culcat) tot grupul jumătăților (`frame`) se estompează 0→1 în 300 ms (o singură opacitate, pe stratul lui), apoi mișcarea continuă ca înainte.
- Explore pe telefon vertical: ambele jumătăți pe arc (`easeArc` și pentru prima) — întâi se așază pe verticală, apoi alunecă lateral spre centru, simetric, ca două roți care se rotesc una spre alta. Learn/Explain neschimbate.
- Verificat 375×812: Explore 59,−58 → 55,−16 → 0,0 (arc, ambele simetric), în ecran 2–373; Learn/Explain ca înainte; opacitatea 0 → 0.74 → 1 în primele ~300 ms.

### 978 — How it works: Play / Pause / Repeat / Exit în metalul ✕-ului, cu 2 px mai jos; buton Exit nou
- Machetă aprobată de Julian. `tour.css`: `.tour-play` verde, `.tour-again` cyan, `.tour-pause` chihlimbar, `.tour-exit` garnetul ✕-ului (`.mx-close`): margini închise, câte o bandă verticală luminată pe fiecare parte (9% / 91%), culoarea la mijloc, lumină sus; `.tour-metal` hover mai închis (0.82), apăsat cu umbră interioară; rândul `.tour-trans > .tour-btn` coborât 2 px.
- `HowItWorks.tsx`: buton Exit (✕ + „Exit”) după Repeat, `onClick={close}` (ca ✕-ul din colț). Verificat 375×812: Play/Repeat/Exit pe un rând, Exit închide fereastra.

### 977 — Volume: toate cele 5 figuri ocupă 85% din cutia lor (proporții păstrate)
- Julian: figura la 85% din înălțime și lățime; am convenit „contain”: dimensiunea mai mare a figurii = 85% din cutie, cealaltă proporțional (nu se deformează), recalculat la numere noi / altă figură, fix la rotire.
- `VolSpin.tsx`: viewBox nu mai e pătrat din raza sferei care o cuprinde; măsoară cutia svg-ului (ResizeObserver, `box`), proiectează vârfurile figurii la poziția de start (`turnStart`, `rotAt`, perspectivă `DIST`) → bbox → `fitS` = min(0.85·W/bw, 0.85·H/bh); centrat orizontal, vertical la 47% (loc pentru umbră); `k = 1/sc` (grosimi/etichete constante pe ecran); `floorY` sub bbox. Factorii ×0.8/×0.9 din 974 scoși (înălțimea mărită din `dims` rămâne). Build cu `reach` (Raise the sides): `sc = fitS · min(1, NORM/reach)` → revine lin la mărimea finală (măsurat: 380 → 646 → 380, fără salt la final).
- Măsurat: telefon 375×812 (cutie 321×295) toate 5 la 85% pe înălțime; desktop (694×806) fiecare la 85% pe dimensiunea care limitează, și după New Numbers. Fără overflow. La rotire figura poate depăși puțin cutia (overflow vizibil, ca înainte).

### 976 — Learn/Explore pe telefon portret: fără oprire; landscape înapoi la animația veche
- Julian: 975 a rezolvat pâlpâirea în portret, dar (1) schimbase și landscape-ul, (2) jumătățile se opreau la margine, iar la Explore cea din dreapta „se clătina” (dx blocat, dy mergea mai departe).
- `GradeChips.tsx`: clamp-ul pe `dx` scos; traseul și timpii sunt cei originali. Doar pe telefon ținut vertical (`upright` = onPhone && innerHeight > innerWidth) jumătatea rămâne mai înclinată (strânsă spre tăietură) cât timp mai are drum, exact cât să nu-i iasă marginea din ecran: `tl = max(tl, acos(1 − (|dx| − room)/latura))`.
- Verificat 375×812: traseul translației identic cu cel vechi (−96 → 0 lin, Explore 45° + arcul celei de-a doua), ferestrele între 2 și 373 px. 844×390: ca înainte (ies din ecran −61 px, cum era, fără pâlpâire acolo).

### 975 — Pâlpâirea Learn/Explore pe telefon portret: jumătățile nu mai trec de marginea ecranului
- Indiciu Julian: apare doar pe telefon ținut VERTICAL, doar la Learn/Explore (jumătăți din lateral), niciodată la Explain (sus/jos) și niciodată în landscape (acolo panoul e mult mai îngust decât ecranul). Singurul lucru comun: în portret panoul e aproape cât ecranul, deci jumătățile porneau DINCOLO de marginea stânga/dreapta a ecranului (minL −85 px).
- `GradeChips.tsx`: varianta în 3 părți din 971 scoasă (2 jumătăți ca înainte). În fiecare cadru `dx` e limitat (clamp) ca marginea exterioară a jumătății (îngustată de înclinare, `cosT`) să stea la 2 px în ecran (`scrW` = clientWidth). Verificat 375×812: Learn/Explore min 2, max 373 (în ecran), Explain neschimbat. Efect vizual: jumătățile se „desfac” de la marginile ecranului spre mijloc, în loc să intre din afara lui. Desktop/tabletă: loc destul, nimic schimbat.
- Glitch-ul „la plecare” (închidere): gradeClose0/2 nu ies din ecran (scale .9 compensează translate ±1.25rem) — de urmărit dacă persistă.

### 974 — Bara de derulare: la intrare la mijlocul ecranului, apoi lată la derulare; piramida și conul mai înalte, ~80% din cutie
- `PageScrollHint.tsx`: la intrare (după 400 ms) bara subțire (6 px) apare centrată vertical pe ecran ~1,8 s, apoi se stinge; la derulare / atingere în bandă / tragere devine lată (`HINT_STRIP-5`=15 px, la 3 px de margine → ~2 px de muchia roșie a cutiei) și urmărește poziția paginii.
- `VolSpin.tsx` `dims`: piramida desenată cel puțin 1,25× cât latura bazei, conul cel puțin 2,5×r (numerele rămân cele reale); `ext` ×0,8 (piramidă) / ×0,9 (con), dar nu când un frame are `reach` (Raise the sides). Măsurat 375×812: piramida ocupă 79% din înălțimea cutiei (era 64%), conul 78% (era 70%); desktop fără overflow.

### 973 — iPhone/iPad: nimic nu pornește înaintea vocii; spinner „Getting the voice ready…”
- `voice.ts`: așteptarea vocii auzite (it. 972) are un store `waiting` (`useVoiceWaiting`); pe iOS se așteaptă până la 15 s (`HEARD_MAX_IOS_MS`), pe celelalte 6 s, apoi animația merge fără voce (să nu rămână blocată).
- `VoiceControls.tsx` `VoiceWaitNote` (montat în MathExplorer lângă VoiceLoadingNote): pastilă sus-centru cu inel care se rotește + punct pulsând, apare doar dacă așteptarea trece de 350 ms.
- Verificat pe desktop cu sunet întârziat artificial 2,5 s (click real pe Explain to Me): spinnerul apare ~2,2 s, desenul așteaptă, apoi pornesc vocea și animația. Setările vocii restaurate ('1','1', kokoro:af_heart). Pe iPhone/S26 de testat de Julian.

### 972 — Volume pe telefon portret: fereastra până aproape de margini + bară de derulare; vocea iPhone sincronizată
- `VolumeBoard.tsx`: pe telefon (`phone`) cardul `data-vo-board` primește margini negative măsurate (`reach`): stânga la 8 px (linia lui „Step delay”), dreapta la `HINT_STRIP`=20 px de margine; lățimea tablei/FitBoard neschimbată; figura folosește lățimea nouă (max 330). Verificat 375×812: L8 R20 W347 (era L21 R49 W305), fără overflow; desktop neschimbat.
- `explorer/PageScrollHint.tsx` (nou, portal): pe telefon, o atingere în banda din dreapta sau derularea paginii arată o bară verticală (6 px, la 6 px de margine), care se poate trage; dispare după 1,3 s.
- `voice.ts`: `speak()`/`voiceSay().ready` = momentul în care prima propoziție chiar SE AUDE (`u.onstart` / `audio.play()`), nu „sunet gata”; vocea telefonului nu are sunet de făcut, deci pe iPhone `ready` venea imediat și animația pornea înaintea vocii. Dacă vocea nu pornește deloc, după `HEARD_MAX_MS`=6 s animația merge oricum (nu rămâne blocată); `hush` / un nou `speak` rezolvă promisiunea veche.

### 971 — Learn/Explore pe telefon în 3 părți; caruselul bazelor: glisare cu degetul/trackpad, arc mai pronunțat, „BASE”
- `GradeChips.tsx`: încălzirea din 970 scoasă (n-a ajutat). Pe telefon Learn și Explore au 3 părți: stânga/dreapta doar sus 70% (`footY`), jos o bucată lată (30%) care vine de jos, ca jumătatea de jos de la Explain (care nu pâlpâie niciodată). Tăietura verticală are lungimea `footY`. Desktop/tabletă neschimbat. Verificat 375×812: 3 părți, se întâlnesc, cadrul dispare.
- `PyrCarousel.tsx`: cardurile urmăresc degetul/mouse-ul la tragere (pas = lățimea unui card la eliberare, `touch-action: pan-y`, captură pointer, click blocat după tragere), trackpad: swipe lateral (wheel deltaX, un card per swipe, pauză 450 ms); arc: rotateY 40°, translateZ −110·a, coboară a²·4px, rotateZ 3°/card; „BASE” auriu sub cardul ales. Butoanele ‹ › au `data-nav`. Verificat 375×812 (wheel → Rectangle, drag → următorul) și desktop (fără overflow).

### 970 — Pâlpâirea la baza ecranului: jumătățile se „încălzesc” (desenate complet) înainte să intre
- Indiciu Julian: apare la Learn și Explore, niciodată la Explain. Diferența: Learn/Explore pornesc jumătățile din AFARA ecranului (telefonul nu le-a desenat; dalele de jos vin târziu și se vede ce e dedesubt), Explain le pornește deasupra panoului (deja desenate).
- `GradeChips.tsx`: animațiile (+ `hold`) sunt puse pe pauză la capăt; cadrul stă la opacity 0.01 (0 nu se desenează) cu jumătățile în locul final, 2 frame-uri + 60 ms, apoi `currentTime=0` și pornesc. Întârziere ≈ 100 ms; `dead` la cleanup.
- Verificat 375×812: warm-up 0.01 → animă → cadrul dispare, panou opac, toate 3 + repetat. Test real: S26.

### 969 — Pâlpâirea la baza ecranului (Learn/Explain/Explore): cadrul jumătăților nu mai are înălțimea paginii
- It. 967 a înrăutățit (Julian, S26) → anulată în `GradeChips.tsx` (opacity 0.001 și întârzierea de 250 ms scoase).
- Cauză nouă probabilă: `frame` (care ține jumătățile) era `inset:0` în `.site-bg` = înălțimea întregii pagini (1354 px pe 375×812), un strat uriaș pe care telefonul îl desenează în dale; dalele de jos vin târziu → fundalul „sare în față” în ~25–30% de jos, aleatoriu.
- Acum cadrul e doar panoul + 40% din latura lungă sus/jos (722 px pe 375×812), tăiat la marginile paginii; `stage` repoziționat relativ la el. Verificat: panoul în cadru, cadrul dispare, panou opacity 1, toate 3.
- De testat de Julian pe S26.

### 968 — Start (Learn/Explain/Explore) înainte de login: mâna mai lentă, bula mai târzie, titlul Sign in vizibil
- `guideHand.ts`: mâna spre câmp 1200 ms (era 1100; −100 ms pe telefon/tabletă ca toate), bula „You have to log in first” după încă 75 ms, `FIELD_TOP` 150 (era 96) → pagina coboară mai puțin și cuvintele „Sign in” se văd deasupra câmpului.
- tsc/eslint curate. Netestat vizual: sesiunea e logată ca admin (Start duce la roadmap); de verificat de Julian deslogat, pe S26 (bula poate acoperi parțial titlul dacă e îngust).

### 967 — Panourile Learn/Explain/Explore: pâlpâire la baza panoului pe Samsung
- Cauză probabilă: panoul real stătea la opacity 0 sub jumătăți → Chrome Android nu-l raster-iza; la arătare îl desena pe benzi (lățime ecran × ~¼ înălțime), iar jumătățile plecau după 100 ms → ultima bandă lipsea o clipă (fundalul se vedea).
- `GradeChips.tsx`: `hold` la opacity 0.001 (invizibil, dar desenat tot timpul); după întâlnire, jumătățile mai stau 2 frame-uri + 250 ms.
- tsc/eslint curate; verificat 375×812: toate trei se deschid, frame-ul dispare, panoul opacity 1. Test real: Julian pe S26.

### 966 — Build it / Stop: același buton, aceeași lățime; Stop = tastă neagră ridicată pe muchie roșie
- `volPlay.tsx` (`data-vo-build-go`): ambele etichete în aceeași celulă de grid (`gridArea 1/1`, cea nefolosită `invisible`) → lățime identică (81 px verificat), vecinii nu se mută.
- Build it = metal mat închis (neschimbat). Stop = negru ridicat la jumătate (`-translate-y-[2px]`, muchie roșie `#9b3a4c/#6c2637`, pătrat alb). Apăsat (`active:`) = muchia roșie dispare, totul negru, apăsat 2px; la release oprește build-ul și revine la Build it. Hover brightness .88.
- tsc + eslint curate; verificat în browser (lățime egală, Stop↔Build it).

### 965 — Raise the sides: piramida mică cu fețele întinse, crește pe măsură ce se ridică fiecare față
- Julian: cât fețele stau întinse piramida e mai mică; cu fiecare față ridicată (pe rând, în cerc) se mărește lin, până la mărimea ei — nu mai mică de atât.
- volPlay `reachAt(x)`: camera = NORM (piramida) + (top − NORM)·(1 − media ridicării fețelor), top = min(1,7 × NORM, cât ajung fețele întinse), cel puțin cât ajunge cea mai departe față încă întinsă / 1,8 (poate trece în locul lăsat de formule — svg overflow visible). Pasul 1: camera se deschide treptat de la NORM la top (fără salt la apăsare). Coloana figurii doar se mută la mijloc (fără scale, it. 964 avea până la 1,7×).
- Măsurat (pentagon): viewBox 292 → 499 (pasul 1, treptat) → 482, 455, 428 … 294 pe măsură ce se ridică fețele → 294 la final; fără erori.

### 964 — Volume: piramida pe orice bază (carusel), Raise the sides pe rând și cu loc, umbra după formă, butoanele Build it / Stop închise
- Machete în chat (2 versiuni, aprobate). `grade8/pyrBases.ts`: PYR_BASES (pătrat, dreptunghi a × (a−2), romb d₁ = a+2 / d₂ = a, paralelogram, triunghi, pentagon / hexagon regulat cu latura a/2+1), area / how / rule / say / edges, pyrVol = 1/3·B·h (o zecimală), baza aleasă ținută în modul (pyrBaseIx). `PyrCarousel.tsx`: cardurile pe tambur (ca Explore math), ‹ › roșu stins cu gradient rotund, săgeată mare, apăsare + hover; swipe; data-no-swipe. Apare doar la tabul Pyramid, în repaus.
- VolSpin: `pb` (pyrPts: colțurile la scara pătratului, micșorate dacă bat mai departe), fețele / muchiile pe n laturi; la alte baze: h + etichetele bazei (rombul: diagonalele). Umbra (`hull` peste toate colțurile rotite, văzute de sus, turtite pe podea, blur) — rotundă la cilindru / con / sferă, cu colțuri la cub / piramidă, se rotește cu corpul.
- volPlay (piramida generalizată): Raise the sides (primul), Carve it out of a box (prismă cu aceeași bază, n bucăți), Lift a shrinking base, Stack thinner layers. Raise: fețele se ridică PE RÂND, în ordinea dreapta → spate → stânga → față după rotirea de la apăsare (`view` = turn, `ORDER`); la final muchiile din spate desenate punctat, treptat. Frame `wide` + `reach` → VolSpin își mărește cutia, VolumeBoard mută figura la mijlocul tablei și o mărește (wideT, măsurat), formulele alunecă la dreapta (wideNum), grila overflow-x: clip.
- Build it: metal închis mat; Stop: negru cu pătrat alb. Explain to Me pe bază ≠ pătrat: „Its base is … Its area: B = … = …” (desenează etichetele bazei), h, 1/3 · B · h. Lecțiile / testele / PDF rămân pe pătrat.

### 963 — iPhone / iPad: vocea dispozitivului implicit; Heart mic la cerere; protecție anti-buclă; „Loading the voice…”
- Julian (soția, iPhone 18 Pro, Safari): la Explain to Me ecran alb cu adresa, apoi își revine; la schimbarea vocii iar. Cauza: Kokoro fp32 pe WebGPU (~300 MB în lucru) → Safari închide pagina pentru memorie și o reîncarcă. Pe iPhone TOATE browserele sunt Safari (WebKit), deci și Chrome.
- voice.ts: `isIOS()`; `kokoroDefault()` (Heart de la sine doar cu WebGPU, nu pe iOS, nu după un crash); pe iOS Heart doar ales din meniu, varianta mică `kokoroOpts()` = q8 pe CPU (wasm), în Worker și pe pagină; gardă `math-explorer-kokoro-loading` (doar pe iOS) pusă cât se încarcă — găsită la pornire = pagina a murit → `math-explorer-kokoro-blocked`, `kokoroCrashed`; aleasă din nou din meniu → `unblockKokoro()`.
- VoiceControls `VoiceLoadingNote` (montat în MathExplorer): sus pe ecran „Loading the voice… the device's voice speaks meanwhile” dacă vocea aleasă se încarcă mai mult de 1,5 s (internet slab, iPhone); o dată după crash: „The natural voice is too big for this device — using the device's own voice.”
- Verificat pe desktop: Heart rămâne implicit, nota nu apare când vine din cache; garda simulată → blocat + nota, vocea dispozitivului; curățat după. Pe iPhone real nu se poate verifica de aici (Julian).

### 962 — Volume, Explain to Me: fiecare linie desenată imediat după ce e numită
- Julian: liniile (h, r, …) apăreau toate de la început / după explicație, fără legătură cu vocea. Acum în explicație nimic nu e desenat la început; propozițiile care numesc o linie sunt separate („Its height is h = 6: …”, „Its radius is r = 4: …”), iar linia se desenează animat (de sus în jos / din centru spre margine, 0,9 s) la LEAD 1 s după ce propoziția începe (onShow + pausableTimeout — nu după ce se termină: fără voce citirea e lentă), eticheta apare când linia e întreagă.
- VolFig (volGeo) prop `show` (h, r, d — diagonala / diametrul, ch / cr — cilindrul de lângă con) prin `dg` (linie punctată crescătoare) și `labO`; VolSpin prop `show` în modul still (cub: a, d, D; piramidă: h, s, a). Fără `show` (lecții, PDF, tabul ales) totul apare ca înainte. VolumeBoard: `reveal` + drawIn (instant când « » caută — seek.active; oprit pe Pause — pauseState).
- Ce numește fiecare: cilindru h, r; con h, r, apoi cilindrul alăturat (ch, cr); sferă r, apoi h = 2r cu cilindrul; cub a; piramidă a, h. Diagonala / D / s nu sunt spuse în explicație, deci nu se desenează acolo.
- Verificat (vocea oprită, desktop): la toate 5, eticheta liniei apare la ~2 s după ce începe propoziția care o numește (ex. con: „Its height” 12,9 s → h 14,9 s; „Its radius” 27,5 → 29,3), fără erori.

### 961 — Volume, How it is built: vocea întâi, apoi desenul; nimic brusc; piramida din cutie / fețe ridicate; Arhimede
- Cauza nesincronizării: desenul pornea odată cu cererea către voce; Heart are nevoie de o clipă (ready) → desenul o lua înainte. volPlay play(): `drawAt` = momentul în care vocea chiar se aude (voiceSay(...).ready) + LEAD 900 ms; fără voce: după 900 ms de cuvinte; pasul următor doar când desenul (+350 ms) și propoziția s-au terminat (`si === i` pe promisiuni — unei propoziții vechi nu-i mai e permis să schimbe pasul nou).
- Nimic brusc: helperii `part` / `dr` (o linie desenată treptat pe lungimea ei; închisă doar întreagă), `fd` (fețe care apar / dispar), `sub` (o bucată din 0…1); VolSpin: `o` pe linii / figura plată, `dotO` pe puncte, `nn` pe linii (normalele fețelor pe care le unește → punctată când ambele sunt în spate). Fiecare pas pornește exact de unde s-a oprit cel dinainte.
- Noi: piramidă „Raise the sides” (pătratul, cele 4 triunghiuri basculate pe laturi — `flap`, unghi PHI = atan2(H, −A) — până se întâlnesc în vârf), „Carve it out of a box” (cutia cu aceeași bază și înălțime, liniile din mijlocul capacului la colțuri, cele 4 bucăți — `piece`, câte 5 fețe — ies în afară: 2/3; rămâne piramida 1/3); sferă „Cylinder less two cones” (Arhimede: cilindrul 2r, două conuri cu vârful la mijloc ies — 2/3·πr³ —, ce rămâne = 4/3·πr³, se transformă în sferă). Bazele hexagon etc. = punctul 3 (caruselul de baze), încă de făcut.

### 960 — Volume: tabla la fel de mare în Explain; tab-urile pleacă / revin; Stop activ după Done
- Julian: la Explain to Me fereastra se strângea (alt layout, figura mai mică, fără comenzi). Acum: `lay` = layout-ul de repaus și în explicație; figura (mem.fig) și cardul (minHeight = mem.card) păstrează mărimile măsurate în repaus la aceeași lățime; numMin (spațiul formulelor) ținut peste refacerea tablei (mem.num; resetat doar când se schimbă lățimea — înainte efectul [w] îl reseta și la montare).
- Tab-urile (tabGo): în explicație celelalte se strâng la 0 spre partea lor (max-width / padding / margin −gap / opacity, translateX ±60 + rotateY), cel ales rămâne singur la mijloc; la tabla refăcută în repaus după o explicație (`fromRun`, setat la montarea celei care explică — noua tablă e făcută ÎNAINTE ca vechea să dispară) revin în 1,2 s. Tabla refăcută (New Numbers, Stop) → `animateIn(lastTab)`: una din cele 6 intrări, fără să apese tabul. `back` / `wasSeen` citite o dată în useState (în development efectul rulează de 2 ori).
- După „Done!” totul rămâne (un tab la mijloc) până la Stop: `explorer/boardHold.ts` (setBoardHold / useBoardHold); ActionButtons `stopOn`; MathExplorer onStop: ținut și fără explicație → resetResult() (tabla refăcută în repaus). Tabla demontată → hold false.
- Verificat (vocea oprită): desktop (card 1007 = 1007, tabul ales centrat), 375×812, 768×1024, 844×390 — cardul aceeași înălțime în repaus / explicație / după Stop, tab-urile 0 în explicație și înapoi după Stop, tabul ales păstrat, New Numbers păstrează tabul și schimbă numerele, Stop activ după Done, fără scroll orizontal, fără erori.

### 959 — Volume: Explain to Me și New Numbers rămân pe corpul ales
- Bug (Julian): pe Cone / Sphere / Cube / Pyramid, Explain to Me și New Numbers săreau pe Cylinder (butonul apăsat) și explicau de la cilindru. Cauza: tabla e făcută din nou (key boardKey) la Explain, New Numbers, Stop, « » — starea pornea mereu de la t 0; iar scriptul explica toate cele 6 exemple, începând cu cilindrul.
- Soluția (VolumeBoard.tsx): `lastTab` la nivel de modul (ca lastMode la Lines) + `tabState(t)`; starea și rotirea (turnStart) pornesc din el; pick() îl setează. Explain to Me explică DOAR corpul de pe tablă, cu numerele pe care le arată (exs[0] pentru cilindru / con / sferă, exs[4] cub, exs[5] piramidă): cilindru (cercul, stivuit), con (cilindrul alături, turnat 1/3, 3 conuri), sferă (în cilindrul 2r, 2/3 → 4/3πr³), cub, piramidă; fiecare se termină cu „Done! …”. `St.one` → liniile doar ale corpului (linesOf(t + 1)).
- Turul (voStops): „It explains the shape that is on the board, step by step.”

### 958 — Volume: trei animații noi la schimbarea tabului
- Julian: pe lângă cele trei de acum (½ tură, ridicare, pagina întoarsă), încă trei, la întâmplare, fără să se repete tabul precedent: 3 = o rotire într-o parte și înapoi (±52°, sin(2πe)), 4 = aceeași în cealaltă parte, 5 = înclinare ~35° în spațiu și înapoi (ax, plus puțin ay / az), 1,9–1,7 s. Figura: 6 moduri (pickFresh(…, 6)); liniile rămân 3.
- VolumeBoard.tsx: enter.v e acum număr; animația CSS (voFigRise / voFigFlip) doar pentru v 1 și 2. Pentru 0 și 3–5 figura se mișcă prin setTurn (ca rotirea de la 0).
- Verificat: Desktop (1456-ish), 375×812, 768×1024: toate cele cinci tab-uri, forțat 3 / 4 / 5 (Math.random), X/Y/Z urmează și revin la start; overflow orizontal nu; zero erori. Apoi: telefon culcat 844×390, clicuri rapide pe tab-uri în timpul animației (ultimul tab ajunge exact la startul lui), Explain to Me pornește fără erori. Nu s-a verificat cu vocea pornită.

### 957 — Refactor pas C: LinesBoard și MathExplorer mai mici, nimic schimbat în comportament
- `operations/lines/linesFx.ts` (nou, mutat ca atare din LinesBoard): flyValue (valoarea zboară din plachetă în ecuație), useViewBoxGlide (lupa: vb, zoomRef, zoomTo), aroundView(k, x1, y0, y1). LinesBoard 1109 → 1051.
- `explorer/useRoadmapEntry.ts` (nou, din MathExplorer): ?op / grade / topic → presetTopic; partea care nu e a clasei → prima a clasei. MathExplorer 684 → 657.
- Ce a rămas în cele două e legat strâns de starea lor — de tăiat mai departe doar cu un motiv (risc mare, câștig mic).
- Verificat: tsc, eslint 0; Slope & Lines deschis din adresă (?op=lines&grade=7), Draw line pe telefon (lupa urmează pașii, demonstrația pantei), Read graph (b = 27 ajuns în ecuație, lupa), fără erori; Roadmap › Middle › 8th: sfera pe insigna Volume.

### 956 — Curățenie după refactor; NOTES: 15 iterații + Repere + index
- Din git (rămân pe disc, în .gitignore): public/__claude-tests.js (ajungea pe site-ul publicat), claude-tools/.served-copy.js, tsconfig.tsbuildinfo. pnpm-workplace.yaml (nume greșit, necitit de pnpm) unit în pnpm-workspace.yaml și scos. lib/api.ts + server/ lăsate (Julian).
- NOTES: jurnalul avea 232 de intrări → ultimele 15; celelalte 217 mutate neschimbate în notes/history-701-918.md; Repere noi R5–R10 (Slope & Lines, Roadmap, fundalul, turul How it works, Export PDF, rețeta unui subiect nou); notes/index.md (375 de iterații, un rând fiecare, făcut de claude-tools/make_index.py); regula de rotație nouă în §8; harta §2 cu folderele de după refactor; §7 fără „Last iteration: 698”.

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

