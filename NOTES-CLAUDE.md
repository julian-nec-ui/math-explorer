# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 21 Dec 2026, after iteration 998) <<<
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

### 1c. ⚠ IMPORTANT (21 Dec 2026, it. 996–998) — explaining with the pointing hand (Volume now; the model for the other lessons)
- Instead of the balloon that moved around: a small hand with a wand points at the word being said, and the voice box
  (`VoiceDock`) stays in a corner — draggable, foldable to the speaker. A board opts in with `data-say-wand` and
  `data-wand-zone`. Other subjects get it only after Julian approves Volume.
- Motion rule (Julian): the hand never trembles — the whole move is smooth, with a smooth stop. One spring, moved every
  frame (`WandPointer.tsx`); no CSS transition on its position, no 'tap' or bounce on arrival.
- Only one thing scrolls the page at a time (balloon code never on the dock's box; the wand waits while a triangle
  flies). Check for up/down shaking where the page can scroll: a phone upright and sideways.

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
- `notes/history-to-301.md`, `notes/history-302-334.md`, `notes/history-335-364.md`, `notes/history-365-394.md`, then `notes/history-395-424.md`, `notes/history-701-918.md`, `notes/history-919-980.md`, `notes/history-981-.md` — the old journal, unchanged.
  Open only to find why something was decided.
- **Rotation (Julian, 19 Dec 2026, it. 956):** the new entry goes at the TOP of the Journal; the Journal keeps the last
  **15** iterations. When one leaves it: (1) if it changed structure, fixed a hard bug or added a real feature, write /
  extend a Repere entry (cause + fix + where in code); (2) move it unchanged to the current `notes/history-*.md`
  (newest file: notes/history-981-.md, filling up); (3) add its line to `notes/index.md`
  (`python3 claude-tools/make_index.py` rebuilds the index from all history files). Nothing is ever deleted.
  To debug: Repere first, then grep notes/index.md, then open the iteration in history.
- Learning mode (Explain to Me) and the Testing / Show me how specs that were §6 / §8 are in notes/reference.md.

## Repere (permanente — NU se șterg, NU se mută în notes/history-*; Julian, 17 Dec 2026)
Aici intră numai schimbările mari, la care ne putem întoarce când depanăm ceva asemănător: un tab / o pagină / o fereastră
nouă, o animație nouă sau schimbată, o arhitectură schimbată, un bug greu de găsit (cauză + soluție). NU intră retușurile
(o culoare, câțiva pixeli, un text). Fiecare reper: data, iterațiile, ce s-a schimbat / ce era greșit, soluția, ce să nu
mai facem, unde e în cod. Cele mai noi sus.

### R13 — Volume (clasa a 8-a): tabla 3D, How it is built, piramidele pe 7 baze, triunghiurile Pitagora (it. 950–995)
- Fișiere: `components/operations/grade8/` — `VolumeBoard.tsx` (tabla: taburi, formule `linesOf`, Explain to Me), `volGeo.tsx`
  (`VolFig`: desenul 2D din explicație la cilindru/con/sferă — apa, conul turnat; lecții/teste/PDF), `VolSpin.tsx` (corpul 3D
  care se rotește: `turnStart`, `dims`, umbra după formă, `show` = ce linie e desenată cât, `anchors` pentru TriFly),
  `volPlay.tsx` (How it is built: pașii, vocea întâi — desenul la LEAD după ce vocea SE AUDE), `pyrBases.ts` (cele 7 baze,
  `view` per bază = unghiul/proporțiile alese de Julian în machete, `pyrRad`), `PyrCarousel.tsx` (caruselul bazelor, ca
  Explore math), `TriFly.tsx` (triunghiul care iese la linia lui de formulă și se întoarce).
- Reguli Julian: figura 85% din cutie, „contain” (977); în Explain tabla păstrează mărimile din repaus (960, `mem`); fiecare
  linie desenată după ce vocea o numește (962); piramida apare rotită ca liniile h, R, e, r, s să nu se suprapună, linii
  subțiri, etichete care își caută locul (993); la orice calcul Pitagora triunghiul iese lent (1,5 s) la rândul lui, stă cât
  vorbește vocea, revine (993–994); pe telefon vertical cardul până la margini (972), în landscape la Explain figura stânga
  (sticky), formulele dreapta (995). Fără `pb` (lecții/teste) piramida e desenată ca înainte (pătrat).
- Capcane: `turnStart(t, pb)` peste tot unde se pornește/revine (animateIn primește baza nouă explicit); `dims(…, pb)` și în
  volPlay, altfel Build it sare; un balon ținut pe ecran acoperea rândul țintă pe telefon → `roomUnder` urcă pagina întâi.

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
- Revenit în it. 967–976 (Learn/Explore, doar telefon VERTICAL, niciodată Explain/landscape): încercări fără efect sau mai
  rele — opacity 0.001 + hold (967, înrăutățit), „încălzirea” jumătăților (970), 3 părți (971), clamp pe dx (975, oprea
  jumătățile). Ce a rămas: cadrul jumătăților doar cât panoul ±40% (969, nu înălțimea paginii) și, pe telefon vertical,
  jumătatea ținută mai înclinată cât timp i-ar ieși marginea din ecran (976, `GradeChips.tsx`, `upright`); cadrul apare
  în 300 ms (979). Julian: „a rezolvat”.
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

### 998 — the pointing hand moves smoothly
Julian: the hand trembled; wants smooth motion and a smooth stop. Causes in `WandPointer`: the 'tap' replayed at every small shift, a CSS transition restarted by every new spot, a lost text node sent it to the line's start. Now one rAF critically damped spring (behind a sliding aim) moves hand and light, follows the board's scrolling at once, the tap is gone, a lost word is found again by its text, mirroring has a margin.

### 997 — Volume: mâna cu bagheta care arată cuvântul rostit; cutia vocii pliabilă și mutabilă (în locul balonului care umbla); fracții
- Doar pe table care cer asta (`data-say-wand` pe rădăcină, `data-wand-zone="lines"|"figure"`) — azi numai Volume. Celelalte lecții: balonul ca înainte. Balonul turului How to use (`say.free`) rămâne lângă buton.
- `explorer/WandPointer.tsx` (mâna SVG: baghetă neagră metalizată cu caneluri drepte, vârf argintiu + punct alb; lumina sub cuvânt) + `explorer/wandWords.ts` (cuvântul rostit → token scris; recăutat la 0,3 s până apare eticheta). Culorile vârfului au sens fix: argintiu explică, violet figura, turcoaz Pitagora, auriu rezultatul (`data-wand-result` = `Ok`). După rezultat mâna se retrage (2,5 s), lumina rămâne.
- `explorer/VoiceDock.tsx`: fix în colțul dreapta-jos (telefon culcat: stânga-jos, sub butoane), tras cu degetul / mouse-ul (> 6 px = tras, nu click), ține minte locul (`math-explorer-voice-dock`); pe telefon pagina primește loc dedesubt. Rândul 1 Pause (chihlimbar mai deschis) + Say it again; rândul 2 Summary (stins până la „Done!”) + difuzor, Aa, voci. Pliată: doar difuzorul, triunghiul pe colț.
- `TriFly.tsx`: locul triunghiului din rând crește la 92 × 66 când aterizează (nu mai acoperă formulele).
- Fracții: B la romb / triunghi (`over`), Summary (`fracLine` în `math/inlineFrac.tsx`).
- `tours/voStops.ts` carusel = `[data-vo-bases]`; `balloonText` citește și `[data-said-text]` (cutia cu cuvintele ascunse).
- Verificat: tsc, eslint (doar avertismente vechi); desktop, tabletă, telefon în ambele poziții; How to use cap-coadă pe desktop. Neverificat: PDF-ul (descarcă un fișier).
Flicker fix (Julian: the window shook up and down): the dock had the balloon's `boxRef`, so the balloon's page-scrolling acted on a fixed box, against the wand's — it has its own `dockBox`. And the wand does not scroll while a triangle is out / about to fly (`data-tri-fly`, `body[data-page-held]`). Measured: 375×812 only downward; 844×390 one move down for the landed triangle, back once after it leaves.

### 996 — Voce: „Getting the voice ready” pe un rând; butoanele balonului teșite; balonul pliabil; triunghiuri mai mari; subsol PDF; Build it de la start cu numerele bazei; How to use Volume detaliat
- `VoiceControls.tsx` `VoiceWaitNote`: fără cutie (doar spinner + text, halou închis), un rând (`whitespace-nowrap`), 1rem. `VoiceOnly`: Pause / Resume / Say it again = `.mx-vbtn` (PageStyles.css: metalul lui Summary — margini închise, benzi luminate pe laterale, lumină sus; 2rem, 0.92rem; Pause chihlimbar, Resume verde, Say it again violet cu săgeată rotundă „again”); `.mx-summary-btn` aceeași înălțime/mărime.
- `ExplainBalloon.tsx`: buton de pliere (triunghi în inel) pe colțul stânga-sus al balonului, jumătate în afară (peste niciun cuvânt); pliat = cip mic: difuzorul care se mișcă cu vocea + triunghiul care îl redeschide; ținut minte (`math-explorer-balloon-mini`); niciodată pliat când balonul trebuie să spună ceva (away / voce+text oprite).
- `TriFly.tsx`: triunghiul aterizează mare (~92 × 66 px), spre stânga liniei; etichete 14 px.
- `PdfStamp.tsx`: „Visit at” deasupra QR; „Page n of N” lângă QR la jumătatea înălțimii (nu sub el, lângă marginea paginii); numărul paginii singur, la mijloc, sub linie.
- `volPlay.tsx`: Build it întâi aduce corpul la poziția de start (`onHome` din VolumeBoard, 0,7 s) și construiește văzut de acolo; pasul cu baza desenează numerele când vocea le spune (cuvântul vocii `w`, sau ghicit din timp): rombul — diagonala d₁ apoi d₂ cu valorile pe figură; celelalte baze — latura numită (a = …, b = …) îngroșată + valoarea; `BFrame.labels` (VolSpin le desenează).
- `tours/voStops.ts`: How to use la Volume refăcut pas cu pas, fiecare control apăsat când e numit: cele 5 taburi (Cone, apoi Pyramid), caruselul bazelor (săgeți, buline, Rectangle → Rhombus → înapoi), trasul corpului, sliderele X / Y / Z mișcate, From the top / From the side / Back to the start / Spin slowly + Stop / Spin around X, formulele și linia cu triunghi apăsată (triunghiul iese), How it is built (Raise the sides → Build it, până la capăt), Step delay, Explain to Me (piramida, cu triunghiurile; până la 5 min), New Numbers.
- Verificat: tsc + eslint curate. În browser: verificat în it. 997 (How to use: toate 10 opririle).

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

