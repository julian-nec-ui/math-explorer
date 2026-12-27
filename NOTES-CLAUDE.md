# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 26 Dec 2026, after iteration 1133) <<<
This file is the truth. If notes/reference.md or notes/history-*.md contradict it, this file wins (§8 says what is
where). The newest entries are in the Journal at the very bottom.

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
- ⚠ **IMPORTANT (Julian, 26 Dec 2026): work the user waits for is always SEEN — at least about a second of a calm animation, then a clear end — even when it is done at once.** The numbers for PDF: R9.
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

## >>> REFACTOR PLAN (Julian, 26 Dec 2026, 21:00) — APPROVED (26 Dec, 22:35: "hai să urmăm planul tău"); under way <<<
**What he asked:** smaller files, shared code in one place, consistent code, notes easier to use — and "nu schimbăm absolut nimic
din aplicație … se comportă identic, atomic". Mistakes met on the way ARE to be corrected, but apart. If the session breaks: read
this section, the first unticked step below is where we are; `git log` says which steps are in.

### The rules of every step
1. One small step = one kind of change = one commit (with his yes). Code is MOVED as it is, not rewritten; no renames, no "better" wording,
   no changed number, class, text, order of hooks, timer or listener in the same step.
2. What only LOOKS alike stays apart. Two copies become one only if they are the same letter by letter, or if every
   difference becomes a named parameter with the value it has today. (Seen: Factoring rests 900 ms a part, Formulas 850; CardCarousel and
   PyrCarousel differ in sizes, colours, words' size, room — they can share only the dragging, not the drawing.)
3. Before → after compared with `claude-tools/refactor/` (its README has the commands). A step is done only when ALL say identical: tsc 0;
   eslint 0 errors, 22 warnings or fewer; snap (5712 prints: every lesson, the generated questions, 27 boards at rest); all.cjs on the subjects touched, on
   the 5 sizes; all 28 subjects at the end of each letter below. One difference = the step is put back, not explained away.
4. By hand, for what the net does not see, on the files touched: drag / swipe, Pause · Back · Next, New Numbers in the middle,
   a lesson and a test clicked through, Stop, leaving the page, How to use; after each letter Julian tries his Chrome and his phone.
5. Hooks: a hook's body moved into a custom hook keeps its place in the order (effects run in that order). A component cut out of a big one
   gets no new wrapper element and no new state; `key`s stay (or it is mounted again and its animation starts over).
   Module memory (`mem`, `lastFig`, `lastLine`, shellMem) stays ONE per module: a copy made twice forgets.
6. A bug found = a line under "Found on the way", its own step and commit, shown to Julian first if it can be seen.
7. Old paths keep re-exporting until the letter is finished, so nothing else has to change in the same step.

### What the analysis found (commit da763ff; 368 files, 52,910 lines, 4.1 MB)
- **Hard to work with** (lines / KB / times changed in the last 200 commits): VolumeBoard 1256/121/49 (SolidsBoard alone 814 lines, 62 hooks) ·
  VolSpin 758/75/42 · LinesBoard 1072/83 (one function of 1038) · volPlay 638/66/22 · MathExplorer 705/60/27 (74 hooks) · ExplainBalloon 760/55
  (79 hooks) · ControlsColumn 452/43/19 · GradeChips 566/44/28 · TestDemo 554/46 (66 hooks) · TestRunning 537/41 · ExportPdf 603/43/28 ·
  roadmapScript 664/53/21 · globals.css 656/62/19, site.css 619/54/19, PageStyles.css 433/39/27. The lines are long too (85–98 characters on average there).
- **Same letter by letter in many files:** `Ok` ×16 (testing/model), `all` ×14 (grade8 *Story), `wait` ×12, `ln` ×7 (tours), `gcd` ×12 in 4 forms, `nw` ×8,
  `ease` / `clamp` groups, `say` ×6, `tick` ×4, `roll` / `go` / `pick` in 9 grade 8 boards, `sqf` / `sq` / `pts` (volPlay, volBuild, VolSpin), `drawnWidth` ×2, `mmss`, subscribeWide / Land / Md / Desk ×2 each.
- **Big blocks twice:** ExportPdf ↔ TestPdf (window, run; ~1100 tokens) · CardCarousel ↔ PyrCarousel (~1060) · ivGeo ↔ unGeo (~620) · Factoring / Formulas / Quadratic /
  LikeTerms / AlgFrac / Radicals boards (300–600 a pair) · tours *Stops (200–350 a pair) · testing/demo mul, sub ↔ demoSteps (~550) · VolumeBoard ↔ boardShell · ControlsColumn ↔ ControlsRows.
- **Nobody uses** (check each again before it goes): lib/api `fetchProblem` `checkHealth`; lib/cn.ts; StepsWindow's component and `NO_STEPS_QUERY` (its other exports ARE used); `CATEGORIES`; `scrollSettled`; `PyStack`; `TAB_INSET` `tabMask`;
  `fracResult`; `decodePy/Eq/Fn`; `NET_ALL`; `Lb`; `NB`; `gradeColor`; `about` `VO_W`; `RETAKE`; `MIN_FIT`; `COMMA_W` `GAP`. 299 more exports are used only in their own file.
  volPlay's `waysOld` is NOT dead in spite of its name (line 90 uses it).
- **Notes:** the Journal should hold 15 iterations and holds 80, in two orders; NOTES-CLAUDE.md 200 KB; notes/index.md stops at 1068.

### The steps (tick here, with the commit, as each is in)
- [x] **A1. The net for Learning** — claude-tools/refactor/ (its README). The app untouched. The same app played twice: all 28 subjects identical at 1440×900
      (about 35 minutes; 3 needed the pulsing circles, SVG <animate>, put on our clock too, then repeated: identical); one subject each at 412×860 and at 2056×1203 with 22px: identical.
- [ ] **A2. The net for the rest** — before the first step that touches them: every kind of lesson page and a test clicked through to its result, Home (Learn / Explain / Explore), Roadmap,
      Sign in's pages, the exported PDF's pages, Pause / Back / Next / Stop, How to use. The html built by build.cjs has all of them; only the clicks are to be written.
- [ ] **B. The notes** — no app code. B1 Journal: the newest 15, newest first; the other 65 moved word for word to notes/history-1054-.md. B2 index made again (its
      script reads only 3 digits of a number: 1054 is taken for 105 — repaired). B3 a map "I want to change X → these files" in §2, kept up by every step below. B4 START HERE down to one page; what goes out of it goes to notes/reference.md, nothing deleted; Repere stay.
- [ ] **C. Small helpers in one place** — only the identical ones, one family a step: C1 `Ok` `Hl` (testing/model) · C2 `gcd` · C3 `ease` / `clamp` · C4 `wait` · C5 the tours' finders (`ln`, `fig`, `card`, `bar`) · C6 `all` (*Story) · C7 `drawnWidth` `mmss` subscribe* · C8 `sq` `sqf` `pts`.
- [ ] **D. Twins** — D1 PDF: the export window and its run shared by ExportPdf and TestPdf · D2 the carousel's dragging as one hook, two drawings · D3 a `useCases` hook for the grade 8 boards (roll / go / pick), each with its own times · D4 ivGeo / unGeo · D5 demo steps · D6 the tours' identical stops.
- [ ] **E. The giants, by moving** — in this order, the pure parts first, the hooks last:
      E1 VolumeBoard: numbers and examples (lines 35–96) → volExamples · signs and words (99–147) → volWords · the worked lines (150–439) → volLines · then SolidsBoard's effects as hooks (window's place, fresh pictures, opening the net), in order. Aim: no file over ~400 lines.
      E2 VolSpin (projection, solids, labels) · E3 volPlay (one file a family of ways; `waysOld` gets an honest name) · E4 LinesBoard (graphEl, params, equation → components; the story of lines 102–352 → its own file, as the others' *Story).
      E5 ControlsColumn ↔ ControlsRows · E6 TestRunning, TestDemo · E7 GradeChips (⚠ R14, R1 first) · E8 ExplainBalloon (glide, fit, voice → hooks) · E9 MathExplorer last: everything goes through it.
- [ ] **F. CSS** — globals / site / PageStyles / roadmap cut by subject, the rules in the same order (the order decides who wins): the css made before and after must be the same text.
- [ ] **G. Nobody uses** — the list above, checked one by one; Julian says yes to the list first (package.json is his: axios, clsx, tailwind-merge would then have no user).
Good places to stop: after any letter. B, C and D are the low risk part; E gives the most ease and asks the most care.

### Found on the way (apart from the steps; each its own commit)
- make_index.py takes 1054 for 105 (in B2).
- Nothing wrong found in the app itself so far.

## >>> CENTRAL RULE — HOW THE KEYS ARE LAID OUT (Julian, 24 Dec 2026, 04:57–05:27) <<<
The keys drive the app: they are its input. Their place on the page is a central piece, not a detail. Colours and shapes stay as agreed (it. 1070–1072).
1. LAYERS, always in this order, on every subject and every screen: (a) where we are — Learning · Lessons · Testing + How to use, one row, always there; (b) what runs the explanation — Explain to Me, New Numbers, Stop, Step delay, Back; (c) the subject's own choices — Whole | Decimal, Natural | + / −, Classic | Equal decimals, Money | Time, the kinds of Probability …; (d) the exercise — the numbers, coins, question, board. What starts, stops or paces the app stands on ONE row, in line, told apart from the rest.
2. DISTANCES — variables in ONE place (app/globals.css, `--k-…`), never by hand on a row. Between keys of a layer, across and down, the same: 12px on a tablet / desktop, 8px on a phone. Between two layers 4px more: 16 / 12. Before the exercise: 24 / 20. Inside a group (keys of one family in one frame): 3px, close but never touching.
3. A label and its input are one piece: 8px between them, whatever the input is (key, drum, field). In line at the middle; with a field of several lines, at its top. Step delay: the drum right after its words.
4. Every row is centred on its tallest piece. A key alone beside a framed group is in line with the KEYS of the group (centre to centre), not with the frame.
5. No empty room left by keys that are hidden.
6. The exercise is anchored at the left edge, under the first layer's edge, with nothing on its left: the numbers grow to the right.
7. When it does not fit: change the arrangement, never the distance: first the icon beside words goes, then a known sign alone (stop, pause, back, next, plus, minus), then a key moves to the next row. Explain to Me and New Numbers always keep their words (no icon says it). A phone upright and one on its side each have their own arrangement.
Steps: [x] Division, Probabilities, Money & Time (it. 1073) · [x] the other subjects' rows, the same component (it. 1073) · [x] phone on its side (it. 1074; Julian 24 Dec 06:07: go with the proposal, and the picks a little taller) · [x] inside the boards · [x] lessons, tests (it. 1075) · [x] Home, Explore math, the How it works tour, Roadmap (it. 1077). Pictures before / after each time.

## THE BUTTONS OF THE WHOLE APP — DONE, it. 1069–1077; the rules stay (agreed with Julian, 24 Dec 2026, 02:22–02:24) <<<
Order: (1) a mock-up in the chat, tuned until Julian says it is right; (2) the list of buttons; (3) the change, over the whole app, in one or two commits.
What he asked:
1. The shape says what a key does, the same everywhere, so the app itself teaches the child. A key that DOES something (Check, Start, Stop, Explain to Me, Next, Close, Yes / No, an answer) = bevelled. A key that PICKS or switches and stays (tabs, levels, switches, cases) = rounded, raised, NOT bevelled; the chosen one lit and pressed. (He confirmed: variant A.) The Back key (`BoardBack`) stays as it is.
2. The words and the icon in proportion with the key, height and width; a key that must be wide gets bigger words.
3. Every key has an icon and words (play, pause, a square for stop, the way out …); on a phone, where there is no room, the icon alone. Not on the answers of a question and the keypad's digits.
4. The glow very fine and discreet; the depth, the shadow and the press stay.
5. Colours of the same low tone, one brightness and one strength for all, complementary; the keys step back, the eye goes to the explanation, the animation, the voice.
6. Right on desktop, tablet, phone.
DECIDED after the mock-ups (04:01): Julian likes the new keys ("consistent, complementary").
- The core keys keep the colours they have now (mx-act, mx-vbtn, testUi), only calmer: colour mixed ~10% with #39424e, the side light = colour + 17% white (4 px, ends at 10 px), a dark edge instead of the lit one, gloss 10%, a 3 px lip under it. 36 px tall, words 40% of the height, sentence case, icon 1.18x the words. The recipe: `new()` in the mock-up (mix q/u/l/d).
- One colour of the lesson at a time (the chosen case's): the lesson's one main key = light metal with dark words (as Radicals' Show it again; Volume's Build it), its helpers dark, tinted 17% with it. Volume's Draw / Print … pick, so they become rounded.
- PHONE (measured 360–412): with icons the bar Explain to Me / New Numbers / Stop needs 357 px and has 322–352 -> a second row: NOT allowed. Upright phone: words only, no icons, the same rows and heights as now (30 px, words 13 px); while explaining the four signs alone; the voice box and Volume's four view keys keep the icons they already have.
- In the chat's widgets a real <button> comes out BLACK: use <span role="button"> or send a PNG.
Steps: [x] mock-up · [x] list · [x] shared keys (it. 1070: components/ui/keys.css `.mxk` + KeyIcon.tsx) · [x] Learning (band, player, voice box, Resume explanation), Julian OK 04:17 · [x] Lessons and Testing (it. 1071) · [x] dialogs, PDF windows (they share testUi's constants) · [x] the tour's bar (HowToUse, it. 1072) · [x] boards (it. 1072) · [ ] Home and Roadmap · [ ] checks on every size, notes, commit
RULE (Julian, 24 Dec 04:30–04:32) — every new feature or change of looks is SHOWN to him in the chat, as PNGs of the real app, so that he need not go through everything again at the end: on a phone the whole way (the page at rest, explaining, the end; the lesson, Try it, the test), one or two each on a phone on its side, a tablet and a desktop, and my doubts written beside them. A change of something shared is opened on every subject. After the buttons he goes through the whole app himself (colours; on his phone the motion and the voice).
Also decided (24 Dec, 04:08): Back and Next always the same blue, arrows left / right (the lessons' Next is green today: change it; the last page's "Show me" / "Try it" blue too); green = start / go on. A phone held upright: Explain to Me / New Numbers / Stop words only (with icons they need 357px of 322–374), while explaining the four signs only; everything else keeps icon + words. A phone on its side: icons + words fit on one row (measured at 844×390, 12px words).

## RADICALS (Square Roots), grade 8 · Algebra — DONE (it. 1068, 24 Dec 2026; the plan's details: R26 in Repere, git history of this file)
Commits: A the board (f7c1cf1), B lessons + tests (e753e6e), C the last checks (Julian, 24 Dec 02:01: nothing to change on the phone). Julian's rules for it, good for every new subject:
- written straight on the Mac (no cloud copy to lose), small steps ticked in this file ([~] in work, [x] done), few commits.
- COLOURS duller, METALLIC, harmonious (steel, sage, bronze, pewter, teal, dusty rose, copper) — not bright ones.
- KEYS: the text in proportion with the key's height, icons with their text, no text near or over a key, keys lined up.
- `package.json` is Julian's: never edit it.

### R-8. How we worked in the last sessions (the "bench") — rebuild it in a new session
- The Mac is reached with device_bash (`$HOME/mnt/math-explorer`); a cloud copy for building and screenshots:
  tar the project on the Mac (without node_modules/.next) → device_stage_files → /home/claude/hold_new, `pnpm install`
  (or npm), `npx next build && npx next start -p 3311`, puppeteer-core with /usr/bin/google-chrome for screenshots at
  the sizes above (localStorage `math-explorer-voice`=0, sessionStorage `mx-grade`=8; URL `/explorer?op=radicals&grade=8`).
  The bench needs Sign-in skipped: patch components/RequireSignIn.tsx THERE ONLY — never copy it back to the Mac.
- Or test in the built-in browser pane on Julian's dev server (§0 7b), localhost:3000.
- (25 Dec, Julian: "too many tabs pile up at the right, I always have to close them") One browser tab only: use the one that is open again; any other
  opened for a test is closed at once. Pictures for him: one a reply, always the same file name (`preview.png`), so its tab is used again.
- Back to the Mac: `tar czf` the changed files → device_commit_files to the project root → on the Mac `tar xzf`, rm the
  tgz, `npx tsc --noEmit -p .`, eslint `NODE_PATH=$(cd node_modules/.pnpm/eslint-config-next@*/node_modules && pwd) npx eslint <files>`.
- After the radicals, the next idea (Julian to choose): the button rule over the whole app; then trigonometry in the right
  triangle; then geometry in space (grade 8).

## Repere (permanente — NU se șterg, NU se mută în notes/history-*; Julian, 17 Dec 2026)
Aici intră numai schimbările mari, la care ne putem întoarce când depanăm ceva asemănător: un tab / o pagină / o fereastră
nouă, o animație nouă sau schimbată, o arhitectură schimbată, un bug greu de găsit (cauză + soluție). NU intră retușurile
(o culoare, câțiva pixeli, un text). Fiecare reper: data, iterațiile, ce s-a schimbat / ce era greșit, soluția, ce să nu
mai facem, unde e în cod. Cele mai noi sus.

### R27 — ⚠ Volume: cum arată și cum se poartă figurile și fereastra (starea de acum; it. 1103–1114, 26 Dec 2026)
Aprobat de Julian. Se schimbă doar dacă cere el.
- **CULORILE** — un singur loc, `colOf(cuvânt)` în `VolSpin.tsx`; linia, litera ei, triunghiul scos și rândul din text au aceeași culoare, pe orice corp:
  h (și linia lăsată drept în jos, cât h) mov `#c4a5ff` · R, R′ portocaliu `#ff9a3d` · r, r′, a/2 verde `#4ff07f` · s, g albastru `#38d6ff` · e (muchia) și d al cubului galben
  `#ffe14d` · l, D roz `#ff86d3` · laturile a, b alb. O linie nouă: întâi în `LINE_C`. Punctatele: 1,9 px, 6–4; muchiile ascunse 0,88.
- **LITERELE** — `put` + `boxTo`: litera stă lângă linia ei, nu pe altă linie și nu mai aproape de alta decât de a ei; liniile gri ale bazei (`faint`) contează mai puțin decât o muchie.
- **POZIȚIILE DE START** (X, Y în grade; fi = latura spre care merge r, vi = colțul spre care merge R) — `pyrBases.ts`: `view` piramida, `fr` trunchiul (`frView`):
  | Baza | Pyramid | Cut Pyramid |
  |---|---|---|
  | Square | 27, 60 | 28, −153 |
  | Rectangle | 29, −168 | 31, 34 |
  | Rhombus | 18, −162 | 31, 22 |
  | Parallelogram | 26, 21 | — |
  | Triangle | 21, −94 | 28, 132 |
  | Pentagon | 17, −135 | 29, −133 |
  | Hexagon | 30, −139 | 22, −110 |
  Cut Pyramid: numerele din tabel sunt punctul de plecare; `frTurn.ts` (it. 1109) mută figura puțin (cel mult 34° / 8°) după numerele exemplului, ca NICIUN punct (centrele, capetele
  razelor, piciorul perpendicularei) să nu cadă pe o muchie. Se cheamă prin `turnStart(6, baza, { a, b, h, py })` / `frAt`; în tablă prin `home(t, p)`.
  Regula lui: nicio muchie din spate lipită de una din față, nicio față văzută aproape din muchie, h / l / s / e / muchiile depărtate între ele. Counterclockwise (văzut de sus) = Y crește.
  Dacă schimbi fi / vi: latura / colțul nou trebuie să aibă aceeași lungime din centru, altfel se schimbă numerele din text.
- **TRUNCHIURILE** — desenate fără perspectivă (`FR_DIST` 1e6; celelalte corpuri 1400): ce e paralel rămâne exact paralel, oricum le rotești; partea de sus între 1/3 și 0,72 din bază (`topOk`, volGeo; Learning, lecții, teste); sus se desenează mereu raza mică (r′ sau R′), paralelă cu cea mare, spre
  aceeași latură / același colț; la `l` are rândul ei și un pas în Explain to Me.
- **APUCATUL** — figura se apucă din orice punct; cadrul rândului cu bazele stă peste ea, deci NU ia mouse-ul (`lift` → `pointer-events-none`), doar cartonașele și săgețile. La fel la
  taburi: cadrul nu ia click, doar butonul (un buton înclinat are jumătatea de sus în spatele cadrului).
- **FEREASTRA** — se derulează DOAR textul de sub săgețile bazelor (`LinesScroll`), cu bara metalică cărămizie, vizibilă cât are ce derula (hover: degetul și mai închis; apăsat: mâna).
  Bazele, titlul, Volume, desenul, X/Y/Z și butoanele stau pe loc. Tableta dreaptă: `stack` (sub 880 px desenul în stânga, bazele în dreapta: `liftS`). Telefon: `cell` (drept: textul sub
  desen, 27% din ecran; culcat: lângă desen). „V” stă mereu pe rândul lui „=” (`.vo-a`).
- **DE FĂCUT, a spus Julian că revenim:** Areas of Solids — toate formele, pe tabletă și telefon (fereastra, culorile, literele). De privit și: desenele din Lessons și Testing cu culorile noi.
- **De unde vine fiecare număr (it. 1112).** `baseRows(pb,a)` în `VolumeBoard.tsx` = rândurile lui r, R, c și ale bazei, la orice bază. Pentagon, hexagon: întâi r, apoi un triunghi (a·r/2), apoi baza (n triunghiuri, cu ≈). Pentagonul: r e dat (ar cere trigonometrie). Romb, paralelogram, triunghi: întâi latura c, apoi r. Trunchi: rândul „On top" (jumătate), baza mică = ½·½·B. Sumele merg din numerele rotunjite scrise pe ecran.
- **Valorile pe figură.** `valsOf` → `VolSpin vals`: „r ≈ 6.93" lângă linie. În Explain to Me apare întâi litera, valoarea după calcul (`show['=r']`, pusă de `val('r')`). În lecții și teste: `FrFig val="r ≈ 6.93|s = 5"`, valorile apar după ce s-a citit pagina; întrebarea testului nu le are.
- **Derularea lângă figură (it. 1114).** Telefon și tabletă pe verticală: `FigStrip` (24 px, nevăzut, `PageScrollHint.tsx`) peste marginea din dreapta a figurii mută pagina; în rest figura se rotește. Nu-l lăți fără să întrebi: ia din locul de rotit.
- **Lecții și teste = ca pe tablă (it. 1113).** `voModel.tsx`: `regWork` / `regSay` (pentagon, hexagon), `baseWork`, `frWork`, `inside`, `pi314`; `SH_*` = ce linii arată figura (doar cele despre care se vorbește). `regNums` (`pyrBases.ts`) = r și aria unui triunghi, un singur loc pentru tablă, lecții, teste. `WorkText`: „12 · 10 / 2” = fracție, „√(…)” = radical cu bară. Aria mică a trunchiului = **B′** (era b, ca latura).

### R26 — Clasa a 8-a, Algebra cap. 1 „Real Numbers”: RADICALII (`radicals`, Square Roots) — tablă + lecții + teste; culori metalice (it. 1068, 24 Dec 2026)
- **Tabla** (`grade8/`): `rdGeo.tsx` (date `RdEx {k,a,b,c,d,v}`, `makeRd`, `rdExamples` — fiecare caz cu tragerea lui; `rdText`, `rdCheck`, `RdSeg`, `RdFig`, `RdIcon`), `rdStory.ts`, `RadicalsBoard.tsx`; tur `tours/rdStops.ts`. 7 cazuri: latura pătratului (cursor „Try √x” 1–100), scoate factorul, bagă factorul (compară arii), radicali asemenea, înmulțit / împărțit, fără radical jos, conjugata. Cazurile 4 și 5 au câte două feluri (`v`, taste rotunde `Way`, cu numerele lor).
- **Metal** (`Metal` în `rdGeo`): plăci din dreptunghiuri suprapuse, FĂRĂ gradient cu id și fără `color-mix` în SVG (culori amestecate în JS, `mix`) — așa ies la fel și în PDF. Plăcile înalte au 7 trepte de lumină, nu o linie la mijloc.
- **Radicalul în SVG**: `SvT` (fiecare caracter la locul lui, `CW`, bara cât tot ce e sub ea). În HTML: `LtT` / `radText`. Pe Roadmap: `RAD` în `roadmapScript.ts` (`frac`).
- **Teste**: `g8Model` `RdKind` (11 feluri), `RdPic` (`q` = desenul întrebării, fără loc gol dedesubt; `keys` / `done` = ce crește pe pagina asta de lecție / ce e deja făcut). Opțiunile, „you said …” și PDF-ul testului trec prin `radText`.
- **Verificat automat** (de refăcut la nevoie: transpile cu `typescript` în node): cuvintele din `tell(…)` și `at:` există în propoziție, răspunsurile întregi, variantele diferite ca valoare.
- **Antet**: `Title.tsx` `crumbStop` ține cont și de insigna utilizatorului (`.mx-user`) — în Lessons / Testing, pe tabletă în picioare, firimiturile stăteau peste ea; se măsoară din nou și după rotire.

### R25 — ⚠ Clasa a 8-a, Algebra cap. 2–3: CINCI MATERII NOI (tablă + lecții + teste); radicalul cu bara peste tot; BigKey teșit; zoom pe parabolă (it. 1060–1065, 23 Dec 2026)
- **Materiile** (ops adăugate cu `claude-tools/addop.py`, o dată pe op): `liketerms` (Like Terms, `ltGeo` dale x / y / 1 / x², 7 cazuri pe `CardCarousel`), `formulas` (Short Formulas, `fmGeo.AreaFig` pătrate / dreptunghiuri, piese care se rotesc în jurul mijlocului), `factoring` (`fcGeo`, refolosește `TileFig` și `AreaFig` invers), `algfrac` (`afGeo` jetoane / bare / semne care se simplifică, `FracFig`, `AfSeg`), `quadratic` (`qdGeo.ParaFig`, rădăcinile „cad” pe axă, „One or none” ridică parabola). Toate pe `BoardShell` + `useStory`; povestea în `xxStory.ts`; turul în `tours/xxStops.ts`.
- **Carusel**: `CardCarousel.tsx` (cazuri pe cărți 3D, cerc, puncte, săgeți, swipe); `BoardShell` pe telefon / ecran jos cu ≥ 4 taburi → `ShapeCarousel` (`tabCar`).
- **Lecții + teste**: `testing/model/g8Model.tsx` (întrebările celor 5 — tipurile, nivelurile Beginner…Pro, variantele greșite = greșelile tipice `opts4`; `Grow` crește desenul tablei parte cu parte cât citește vocea; `q` = desenul întrebării arată doar prima parte, să nu dea răspunsul), `testing/lessons/lessonsG8.tsx` (7 + 5 + 5 + 5 + 5 lecții, câmpul `g8` pe `LessonDef`), `Lessons.tsx` (`G8_MAKE[op]`, `g8MakeById(def.id)`, `G8W`), `lib/testStore.ts` (`probStore(op)`, `G8_STORES`), `ExportPdf` (maker după id-ul lecției). O materie nouă de acest fel: adaugi în aceste hărți, nu încă un lanț `def.xx ?? …`.
- **Radicalul** (Julian: „brațul cât toată expresia de sub radical”): `pyGeo.radText` (regex `RX`: paranteză, număr, Δ, litere) — trece prin el orice cheie din `BoardShell`; `ltGeo.LtT` face `√…` → `<Rad>`. Vocea (`voice.ts`): √ „the square root of”, Δ „delta”, ± „plus or minus”.
- **`BigKey`** (Show it again etc.): margini teșite (sus / stânga luminate, jos / dreapta umbrite, inel interior) și text 1 / 1.2 rem cu `leading-[1.25]` — înălțimea la fel.
- **Zoom pe parabolă** (`ParaFig`): + / − / ↺ (`zk`), pinch cu două degete, pinch pe trackpad (ctrl + wheel), tras când e mărit (`touch-action` pan-y la 1×, none mărit); zoom în jurul rădăcinilor; axele rămân la marginea ferestrei; la explicație `zf` (intră pe rădăcini) / `zb` (iese). Nu: nu pune zoom-ul pe `svg` fără `clipPath` — curba ieșea peste etichete.
- `probTry`: opțiunile cu x, ², √, / nu se mai fac MAJUSCULE (era „5(X + 3)”).

### R24 — ⚠ Volume: taburile pe CARUSEL; TRUNCHIURILE (con, piramidă pe orice bază); triunghiul Pitagora mare și subțire (it. 1057–1059, 23 Dec 2026)
- **Carusel** `ShapeCarousel.tsx` (folosit de `SolidsBoard`): taburi măsurate, așezate în cerc în jurul celui ales (`TAB_ORDER` 0, 1, 5, 2, 3, 4, 6 — fiecare trunchi după corpul din care e tăiat); `show` 5 (computer / tabletă), 3 (telefon / telefon culcat); marginile cu mască (se estompează); tras cu degetul / mouse-ul (trecut de jumătate spre vecin → acela e mijlocul), flick 26 px, swipe trackpad = unul; săgeți ‹ › `data-vo-arrow`. `gone` (explicare): celelalte ies lateral. `fixed` când toate încap (Areas, 5 taburi). Un item care trece de la un capăt la altul sare FĂRĂ tranziție (`jump`). Translate rotunjit la pixel (altfel textul e încețoșat). FloatStop se poziționează după săgeți (`data-vo-arrow`), nu după taburi.
- **Trunchiuri**: `VolT` 5 (con, `VO_COL[5]`), 6 (piramidă, `VO_COL[6]`); `Ex.b` (raza / latura mică), `Ex.py` 'g' | 'D' | 'inv' | 'o' (seed % 4, `frustaOf` cu `TRIPLES` — numere întregi). Con: `frSums` / `frLegs` / `frLines`. Piramidă: `FR_BASES` (fără paralelogram) pe `PyrCarousel list`, `frPyr(pb, e)` (pătratul cu a, b date; altă bază: a par, k = 1/2), `frPyrLines`: B, b = k²B, √(Bb) = kB, V = 1/3 · h · sumă; Pitagora DIN CENTRE: r, r′ (trapezul) → s; R, R′ → muchia e; l din O′ la un colț. `VolSpin`: blocul t 5, t 6 general în ramura poliedrelor (fețe [bază, vârf, laterale]; `pb.view.fi / vi`); cheile liniilor h, R, r, g, hg, D, hD, d, l, rb, rt, Rb, Rt; `FR_DEF` = liniile arătate la alegerea de mână după `pyK`. `volPlay`: `printWay` (b), `frDraw`, `frOld` („Cut the top off …”, „Lift a shrinking …”), `polyFr`.
- **Triunghiul Pitagora** (`TriFly` `TriBig`): ×2.2 pe tabletă / computer (cât permite coloana), ×1.3 pe telefon; laturi 1.7 px văzute (`bands(P, 1.7 / sc)`), cuvinte ~24 / 20 px; și în zbor la aterizare 1.7 (era 3 — de aici „groase”). `voTriRoomBig` 28rem.
- Figura pe computer poate fi cât rândurile de lângă ea (`figMax` ≥ înălțimea rândurilor) — altfel cu caruselul de baze figura ieșea ~190 px.
- Nu: nu lărgi `VolT` fără să verifici `arModel` (Areas folosește doar 0–4); nu pune `translateX` pe butonul tabului (are animația `voTabArc` pe transform) — pe un wrapper.

### R23 — ⚠ TABLELE MARI pe toate ecranele; Functions / Systems / Pythagoras / Equations pe tabla comună; Inequalities (it. 1030–1031, 22 Dec 2026)
- Julian: „fereastra mai mare pe desktop-uri și tablete… și pentru telefoane… pe portrait explicația și totul să slide in sub figura geometrică”.
- **Fără coloana din stânga** la materiile pe card (`WIDE_CARDS` în `MathExplorer.tsx`; NU moneytime, care are comutatoarele acolo, și NU lines): `ControlsColumn` primește `row`: `corner` (computer: Step delay sus-dreapta, −52 px) sau `row` (tabletă: butoanele + Step delay pe un rând peste tablă; de la 1024 px în dreapta taburilor). Telefonul neschimbat.
- `boardSize.ts`: `useBoardWidth` până la 1400; `isUpright` (telefon SAU tabletă portret, `window` < 1000 și mai înaltă decât lată) înlocuiește `isTall` peste tot: figura pe toată lățimea, rândurile sub ea.
- `boardShell`: telefon = figura până în marginile cardului (`-mx-2.5`), cel mult 46% din ecran; tabletă portret = cel mult 50% din zonă, 760 px; computer = card până la 1880, figura până la 820. Tabletă portret: rândul abia scris urcă de sub cutia vocii (efect pe `f`, `paddingBottom: 200`).
- **`VoiceDock`**: când rândurile ajung la cutie, întâi coboară la marginea ferestrei (`foot`), abia apoi trece în stânga (`left`) — la stânga acoperea figura mare.
- Functions, Systems, Pythagoras, Equations RESCRISE pe `BoardShell` + `useStory` (baghetă, cutia vocii, figura fixă). Taburi: regulile / 4 cazuri / tripletele / ecuațiile; New Numbers alege tabul. Copilul: cursorul x (Functions, Systems), „Move the squares into c²”, „Take 3 off both sides” pas cu pas. Butoane comune: `bigKey.tsx` (`BigKey`, `TryBar`, `Plate`). `FGraph`/`SGraph` primesc W, H, fs și părțile 0…1; `Balance` are `near` (telefon) și `low` (picior scurt).
- **Inequalities** (op `inequal`, 1031): `iqGeo.tsx` (semne, `makeIq`, `JumpFig`), `iqStory.ts`, `InequalBoard.tsx`, `iqModel.tsx` (`makeIqQ`), `lessonsInequal.tsx`, `iqStops.ts`, `IQ_STORE`. Taburi: At least / More than / At most / Less than / Minus x. Balanța se înclină după x-ul din cursor; pe axă răspunsul ca interval (`IvLine flat`); la minus, două numere sar peste zero și semnul se întoarce.
- În `work` (WorkText) un `[ ]` NU poate cuprinde un semn = < > (rândul se taie la ele): `12 < 15:\u00a0[yes]`. Semnele < > se citesc doar cu spațiu în jur.
- PDF, Try it: 4 variante scurte pe un rând, altfel 2 × 2; o întrebare lungă (poveste) se rupe pe rânduri (ieșea din pagină, și la Intervals / Unions).

### R22 — ⚠ Capitolele de la Algebra / Geometry sunt SLIDE-uri; Union & Intersection (it. 1029, 22 Dec 2026)
- CERUT de Julian: să meargă stânga-dreapta cu degetul pe telefon și cu trackpad-ul; săgețile ‹ › și butoanele rămân. Pentru toate materiile cu capitole (UNITS).
- `roadmapScript.ts` `buildSlides`: toate capitolele stau alături pe o pistă (`.u-track`) derulată cu adevărat. DEGETUL: o mută browserul (scroll-snap, câte unul).
  TRACKPAD-ul / rotița laterală: un `wheel` al nostru (scroll-snap singur o arunca înapoi la pași mici): slide-ul urmează degetele, cel mult un capitol la o glisare, iar
  inerția de după nu e o glisare nouă. Merge și peste titlu și peste butoane. `showChapter` = alunecarea (butoane, săgeți), `setChapter` = titlul și butonul aprins.
- Pista e înaltă cât cel mai înalt capitol: pagina nu urcă și nu coboară. Slide-urile ascunse sunt `inert`. `data-no-swipe` pe toate.
- Caruselele Explore math și bazele piramidei aveau deja degetul și trackpad-ul: neatinse.
- UNION & INTERSECTION (op `unions`), pe `boardShell`: `unGeo.tsx` (`inter`, `union`, `relOf`, `UnLine`), `unStory.ts`, `UnionBoard.tsx`. A și B pe rafturile lor, partea comună cade ca o
  rază pe axă; ∪ = amândouă topite într-una. Tabul = cum stau una față de alta (`relOf`): mutat un capăt, se schimbă și tabul. Atins un capăt: in / out.
- În `boardShell`, rândurile de lângă figură încep de sus: sub ele încape cutia vocii.

### R21 — ⚠ Intervals și TABLA COMUNĂ pentru materiile noi: `boardShell.tsx` (it. 1028, 22 Dec 2026)
- PRIMUL subcapitol nou din Algebra › Intervals & Inequalities (op `intervals`): închis, deschis, semideschis, infinit.
- `boardShell.tsx` = scoica pentru orice materie nouă care nu e un corp 3D: `BoardShell` (taburi teșite, figura mare care rămâne pe ecran, rândurile, butoanele,
  aceleași mărimi ca Volume pe fiecare ecran) + `useStory` (say / tell cu cuvinte-cheie, `dr` mișcă o parte 0 → 1, `put`, `line`; Pause, hold, « » merg singure).
  O materie nouă dă doar: figura (desenată din `p`), rândurile, povestea, butoanele. Union & intersection și Inequalities se fac pe ea. Volume / Areas rămân pe a lor.
- `ivGeo.tsx`: `IvLine` (șina, tubul, bilele pline / inelele goale, parantezele, plăcuța cu numele, bilele încercate) — tot din `p`. `ivText`, `ruleText`, `has`, `wholes`.
- CULORI: IV_COL = [tubul, capetele + parantezele], complementare, una pe tab. Butonul in / out mută intervalul în tabul felului lui.
- DEGETUL pe un svg: `touch-action` nu e ascultat pe elementele din svg (browserul lua gestul după 16 px): touchstart / touchmove cu preventDefault pe `[data-iv-grab]`.
- VOCEA: `spokenRule` în voice.ts: „≤” = less than or equal to, „[−2, 5)” = minus 2, 5, „∞” = infinity. BAGHETA: „−2” e altceva decât „2” (wandWords `minus`).
- `work.tsx`: cuvintele alăturate dintr-un rând își pierdeau spațiul („itisin”) — reparat pentru toate lecțiile. [ ] într-un `s` înseamnă verde: numele unui interval se dă cu `l` (`IvName`).

### R20 — ⚠ Areas of Solids: tabla Volume cu DESFĂȘURAREA corpurilor (it. 1027, 22 Dec 2026)
- PRIMUL subcapitol nou din Geometry › Areas & Volumes (op `areas`). Modelul pentru următoarele corpuri: Frustums, sfera.
- O SINGURĂ tablă: `VolumeBoard.tsx` exportă `SolidsBoard({ area })`; Volume = fără `area`, Areas = `AreasBoard.tsx`. Taburi, figură, rotire, sticky, baghetă,
  hold / Resume, triunghiurile Pitagora sunt aceleași: o reparație la Volume ajunge și aici. NU se face o copie a tablei.
- `solNets.ts`: `netOf(t, r, h, a, pb)(p) → BFrame`, `p` = cât s-a mișcat fiecare parte (lid, roll, d0–d3 …; w, h, side, base = vorbele). Formele sunt adevărate în
  fiecare clipă (cilindrul se derulează cu cercul tot mai mare, conul devine sector, nimic nu se întinde). `netAt(t, u)` = același lucru dintr-un singur număr.
- `BFrame.look` (VolSpin): vederea se întoarce și se dă înapoi cât să încapă desfășurarea; în fiecare clipă desenul e măsurat, nimic nu iese din cadru.
- DOUĂ CULORI: NET_COL = [fața laterală, bazele], aceleași pe figură și în formule (`Sd`, `Bs` din `areaLines.tsx`).
- `areaStory.ts` = ce se spune și ce se întâmplă la fiecare cuvânt. BAGHETA pe figură: etichete `ghost` (nume nescrise, transparente) + `data-wand-first` cât timp
  propoziția e despre figură; un rând ascuns după figură nu mai e arătat (wandWords `seen`). Răspunsul luminat la „Done!”: rândul cu `data-wand-answer`.
- Numere: con și piramidă doar din triplete Pitagora (`TRIPLES`), deci s e mereu întreg. Lecții: `lessonsAreas.tsx` (9), întrebări `arModel.tsx` (cheia `ar`), turul `arStops.ts`.

### R19 — Clasa a 8-a: Algebra și Geometry, materii mari cu CAPITOLE și SUBCAPITOLE pe Roadmap (it. 1026, 22 Dec 2026)
- CERUT de Julian: încă două taburi la clasa a 8-a, altfel decât celelalte: cu subcapitole prin care se navighează. Celelalte 5 au rămas.
- DATELE: `roadmap/units.ts` — `UNITS`: capitole → subcapitole [semn, nume, vorbe, exemplu, op?]. Cu `op`: OPEN, duce în partea aplicației care
  există; fără: SOON. Un subcapitol gata = i se scrie `op` aici (și op-ul în GRADE_OPS[8], grades.ts). Numărătoarea („4 of 16 open”) se face singură.
- Programa urmată: cea românească, OMEN 3393/2017 (clasa a VIII-a); trigonometria e la ei în a VII-a, dar intră la Evaluarea Națională.
- ECRANUL: roadmapScript.ts `openUnit` / `showChapter` / `closeUnit`; un topic cu `t[7]` = id-ul din UNITS. Al 4-lea pas în cale (pe telefon
  „Roadmap” dispare din ea: `rm-unit`); Back = un pas înapoi (`depth()` 3). Întors din aplicație: același capitol (sessionStorage `mx-unit`).

### R18 — ⚠ Volume cu numere 1–25; LECȚIILE ca Learning: figura mare, rândurile sub ea, cutia vocii jos, hold / Resume (it. 1025, 22 Dec 2026)
- CERUT de Julian: New Numbers de la 1 la 25, variat (h = 1, r = 3 / h = 3, r = 1), dar poza să încapă; la fel în lecții; lecțiile (toate
  materiile) ca Learning — figura mare, explicația sub ea, fereastra de jos care se strânge / se deschide, derulare = stop, Resume;
  literele aerisite; pozele din lecții și teste mari ca în Learning.
- NUMERELE: `examplesOf` (VolumeBoard) — 4 feluri după sămânță (plat, înalt, cam cât lat, orice); useProblem nu dă același fel de două ori la
  rând. Lecții / Try it / teste: `pairOf` (voModel), r²·h plafonat pe nivel (300 / 900 / 2500 / 6000: tastatura are 4 cifre).
- DESENUL NU E LA SCARĂ, intenționat: `soft` / `drawnH` (volGeo) — plat rămâne plat, înalt rămâne înalt, dar niciodată o linie; numerele de pe
  el sunt cele reale. Îl folosesc VolSpin `dims`, VolFig, triunghiul mare (TriFly `flat`).
- LITERELE: un singur loc care le așază, `put` / `beside` / `away` în VolSpin (toate corpurile): încearcă locuri de-a lungul liniei lor și îl
  alege pe cel mai departe de celelalte linii și cuvinte; numără și liniile care încă nu s-au desenat, deci un cuvânt nu sare.
- LECȚIILE: `testing/LearnPages.tsx` (Learn, scos din Lessons.tsx), `LessonDock.tsx` (cutia = VoiceDock `lesson`, locul ei separat),
  `lessonHold.ts` (hold / Resume, cu ResumeHold), `picFit.ts` (`useRoom`: cât loc are poza; `usePicFit`: o mărește), `lessons/work.tsx`
  (rândurile). O pagină: `work: [{ k, s, at }]` — rândul apare când vocea ajunge la cuvântul `at`; fără `pic` rămâne figura; `keep`, `fresh`.
- Cadrul lecțiilor și al testelor cu ceasul lor (TestWindow) ia toată lățimea pe orice ecran lat; pe tabletă dreaptă era o fâșie de 6 rem.
  El derulează singur pe ORICE ecran: `frameArea()` / `ownScroll()` în stickFig.ts (ResumeHold, bara noastră).
- BUG VECHI găsit: în pauza dintre două propoziții tot textul se colora ca spus (`saidMarker`, demo/said.tsx: `w = Infinity`).
- În turul How to use cutia stă în pagină (`inline`), nu plutește.

### R17 — ⚠ Volume, Explain to Me: FIGURA RĂMÂNE PE ECRAN (sticky), explicația curge pe sub ea (it. 1023, 22 Dec 2026)
- CERUT de Julian: corpul urcă cu pagina doar până la marginea de sus și stă acolo, întreg; formulele trec pe sub el; oprirea la
  derulare, Resume și caseta vocii rămân. La toate cele 5 corpuri, până la Stop (și după „Done!”).
- UNDE: VolumeBoard — `under` (telefon / tabletă drepte: figura deasupra, `data-stick-fig`; rândul e `flex-col`, NU grid: într-un
  grid celula e cât figura și nu are unde sta), `side` (telefon culcat), `beside` (computer, dacă încape în fereastră).
- CAPCANA: `.steps-scroll` are `overflow: auto` chiar când pagina derulează (sub `desk`) → sticky NU merge; VolumeBoard îl face
  `visible` cât explică. (La telefonul culcat, it. 995 credea că merge; nu mergea.)
- `explorer/stickFig.ts`: `stuckBottom()`, `stuckArea()`, `linesRoof()` — orice mută pagina (WandPointer, useScrollFollow, TriFly
  `roomUnder`, VoiceDock) întreabă acolo. Cu figura fixă pagina merge doar în JOS, nu mai sare la figură (`showFig` nu face nimic).
- UNDE STĂ PAGINA (it. 1024): `linesPlace(from)` — ultimul rând scris deasupra cutiei vocii, rândul baghetei niciodată sub figură
  (dacă nu încap amândouă, câștigă bagheta). Îl folosesc Resume (ResumeHold, încă o dată când pornește) și „Done!”
  (WandPointer: aduce înapoi rezultatul luminat). La „Done!” pagina NU mai coboară până la capăt (VoiceDock, it. 1010): acoperea
  explicația; bara Prev / Next se vede derulând puțin în jos.
- `under` nu ține `minHeight`-ul tablei: la „Done!” pagina cobora într-un gol și figura ieșea.

### R16 — ⚠ Copilul derulează = explicația se OPREȘTE pe loc; butonul verde „Resume explanation” (TOATE subiectele; it. 1015–1021, 22 Dec 2026)
- CERUT de Julian, regulă generală pentru toate subiectele: când
  copilul derulează în timpul explicației, se opresc vocea, textul, bagheta și desenul, exact unde sunt. Derularea făcută de
  explicație NU oprește nimic.
- RELUAREA: pagina revine unde era, butonul se topește (450 ms), 250 ms liniște, vocea spune „Let's resume our explanation.” (it. 1017), apoi continuă cu UN CUVÂNT în urmă (nu pasul de la
  început, ca la celelalte subiecte). Pause din casetă, Pause de sus, derularea și butonul verde = același comutator
  (`mx-say-pause` → `togglePause` din useExplanation.ts).
- UNDE: `explorer/ResumeHold.tsx` (cine oprește + butonul), `math/timing.ts` (`pauseAll(true)`, `holdHooks`), `explorer/voice.ts`
  (`resumeHeld`, `cur.hold / again`). Pauza veche (`pauseHooks` → `hush`) pierde locul din propoziție: nu o folosi aici.
- NU SE OPREA mereu (it. 1020), cauzele: (1) cât se spunea „Let's resume …” (~3 s) derularea era ignorată — acum `mx-say-hold`
  taie vocea și ține iar; (2) limitele de timp (15 s vorbit, 3,5 s caseta, 6 / 15 s vocea) curgeau și în pauză: explicația mergea
  singură mai departe sau se credea terminată — acum `atLatest` (timing.ts) numără doar timpul nepauzat; orice limită nouă
  a explicației trece prin el. Degetul: `pointercancel` (browserul îl ia pentru derulare), `touchmove`, `touchend`, în `capture`.
- BUTONUL: loc FIX, pe mijloc, la 58% din înălțime (ajunge degetul mare al copilului); nu se mișcă la derulare, poate sta
  peste text; se trage și ține minte locul (`math-explorer-resume-place`); apare și dispare animat.
- FIGURA NU SE MICȘOREAZĂ niciodată: la „Done!” toată tabla cădea de la 340 la 200 px pe telefon (bara de jos lua din înălțime);
  VolumeBoard păstrează lățimea și figura (`held`, `kept`, `mem.aw`). Nu da înapoi.
- PE TOATE SUBIECTELE (it. 1021): `<ResumeHold />` e O SINGURĂ DATĂ, în MathExplorer (cât rulează explicația, nu în turul „How to
  use”) — nu o mai pune în table; ea spune `explaining.on` (timing.ts). Un subiect nou o are automat, CU CONDIȚIA: pauzele
  prin `pausableTimeout`, animațiile desenate cadru cu cadru prin `runClock()`, limitele prin `atLatest()` — nu `setTimeout` /
  `performance.now()` simple (nu stau pe loc în pauză).
- CÂND SE REIA PASUL DE LA ÎNCEPUT (ca înainte): ecranul stins / altă aplicație, vocea oprită-pornită în pauză, vocea ȘI textul
  oprite — locul din propoziție s-a pierdut (`voiceKept()`). Cu vocea oprită: merge mai departe, fără anunț.
- BUTONUL nemutat: nu stă peste caseta vocii și nici peste textul balonului (sub el; deasupra dacă nu încape).
- DE VERIFICAT pe telefon real: reluarea cu vocea naturală, derularea cu degetul, iPhone.

### R15 — ⚠ Bara browserului e ASCUNSĂ pe TOATE paginile; singura bară de scroll e a noastră (it. 1014, 1018, 21–22 Dec 2026)
- CERUT de Julian: o singură bară, perforată, oțel închis, 12 px lată, peste tot: Home, About, Explore, Contact, conturi,
  Roadmap, toate subiectele. Derularea (deget, rotiță, trackpad) rămâne cea normală; bara o urmează și poate fi trasă.
- UNDE: `components/explorer/PageScrollHint.tsx`, pusă O SINGURĂ DATĂ în `app/layout.tsx` (nu o mai pune în table: ar fi două);
  `<html data-ownscroll>` tot acolo; regulile care ascund bara browserului sunt în `app/globals.css`.
- CE DERULEAZĂ: fereastra tablei dacă are ce derula, altfel pagina (`scroller()`). Nu presupune că e mereu `window`.
- NU da înapoi: lățimea 12 px (`WIDE`; 6 px în repaus); înălțimea FIXĂ, aceeași pe toate paginile (it. 1019): 208 px (`TALL`), cel mult 25,6% din ecran (`TALL_SHARE`). `HINT_STRIP` (20 px) e
  altceva: locul liber din dreapta tablei Volume, pentru deget.
- RĂMÂN cu bara lor subțire: ferestrele mici (lista de pași); o tablă lată își păstrează bara de jos (orizontală).
- Pagini cu `overflow: hidden` pe html (How it works): fără bară cât sunt ținute pe loc.
- DE VERIFICAT pe telefon real: iPhone Safari poate să-și arate totuși bara.

### R14 — ⚠ Banda neagră / sclipirea pe telefon = pagina rămâne fără memorie pentru straturi (it. 1012, 21 Dec 2026)
- SIMPTOM: pe S26 Ultra (Chrome, portrait), când jumătățile de la Learn / Explore se unesc, jos apare o clipă o bandă închisă;
  la întâmplare. Citește asta ÎNAINTE de a atinge animația panourilor (GradeChips): ea NU e de vină (R1: ~25 de încercări).
- CAUZA (măsurată): Chrome pe Android dă unei pagini 256 MB pentru dalele straturilor, oricât de puternic e telefonul. La
  QHD+ (3,5×) un strat cât ecranul = ~17 MB. Emblema avea 5 astfel de straturi; cu jumătățile + panoul real se trecea de
  limită, iar Chrome desena cadrul fără dalele de jos (se vedea fundalul).
- FIX (nu-l da înapoi): MathLogo.tsx — părțile 'cube', 'sphere', 'pyramid', 'rad' în svg-uri tăiate la cutia lor (CROP,
  `--fade`), nu într-un svg cât emblema; SiteShell.tsx — `.site-logo-flat` și `.site-ring-layer` ca <div>; site.css, telefon
  vertical — masca pe fiecare strat, NU pe `.site-logo-full` (o mască peste inelul care se învârte cere încă un strat).
- REGULA pentru orice pagină: un strat (will-change, position fixed, animație transform / opacity, mască peste ceva animat)
  nu e mai mare decât ce desenează; nu pune un desen mic într-un strat cât ecranul; nu adăuga straturi „ca să fie lin”.
- TEST după orice schimbare la emblemă, fundal, panourile de start sau straturi noi: claude-tools/phone-tiles.cjs (cum se
  rulează: la începutul lui). Bun = missFrames 0, oom 0. Înainte: 12/12 rulări cu dale lipsă; după: 0/12. Marja e ~10%.
- STARE: verificat în Chrome cu limita telefonului; Julian, 21 Dec 2026, 22:37: „glitch-ul se pare că a dispărut”. Banda era
  la întâmplare (~50%), deci dacă revine: întreabă rezoluția ecranului (QHD+ / FHD+, încă neștiută; la FHD+ testul nu arăta
  dale lipsă nici înainte), rulează testul, micșorează straturile.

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
- Unde: lib/exportStamp.ts (maskEmail, makeStamp, logExport, siteQr, SITE_URL), components/testing/pdf/PdfStamp.tsx (PdfStampFoot, STAMP_FOOT; măsurile de azi: it. 1089), ExportPdf.tsx + TestPdf.tsx (ștampila făcută la apăsarea Export PDF, paginile re-randate cu ea, apoi logExport), lib/vendor/qrcode.js (qrcode-generator, MIT, inclus — nu prin pnpm).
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

### R9 — Export PDF (it. 839–841, 879, 888–892, 947–948; ⚠ schimbări mari 1116–1126)
- ⚠⚠ **IMPORTANT (Julian, 26 Dec 2026) — NIMIC NU SE TERMINĂ PREA REPEDE CA SĂ FIE VĂZUT.** Când aplicația lucrează la ceva (numără pagini, exportă), omul trebuie să vadă că se lucrează și apoi că s-a terminat, **chiar dacă sunt doar 3–4 pagini și treaba e gata pe loc**. O animație care clipește și dispare e ca și cum nu s-ar fi întâmplat nimic. Minimele de acum, **de păstrat la orice export, și la unul nou**:
  - „Working on pages” (numărarea): cel puțin **1,3 s** (`COUNT_MS`, PdfCount) — se așază două foi;
  - bara de export, cel mult 4 pagini: **un singur puls liniștit** până la capăt, **1,3 s** cu oprirea lui (`barReady`, `flight`, `SETTLE`, PdfProgress), abia apoi se salvează fișierul și apare „Done”;
  - **procentul și bara merg mână în mână** (it. 1131): numărul e scris de bară, 100% apare exact când ajunge la capăt, apoi „Saving…”;
  - mai multe pagini: pulsuri rare, câte unul, pornite după primele 2 pagini (și 8% din bară), niciodată unul peste altul.
  Nici invers: un export mic nu așteaptă mult degeaba (două pulsuri = 2,4 s a fost prea mult). Animațiile merg și cât browserul e ocupat (doar opacity / transform).
- **Orice export PDF, de orice fel (și unul nou), are (Julian, 26 Dec 2026):** (1) prima pagină = `PdfContents`: bannerul Math Explorer (h și p cu piciorul roșu), școala, „8th grade · Volume · Lessons”, cuprinsul (ce, câte pagini, la ce pagină), numerele luate din paginile așezate (`contentsOf`), niciodată scrise de mână; (2) rândurile cuprinsului sar la pagină (`data-pdf-to` → `pageLinks` → `PdfPage.links` → `lib/pdfWrite.ts`); (3) `PdfHead` sus și `PdfStampFoot` jos pe fiecare pagină (numărul din mijloc ȘI „Page n of N” rămân); (4) numele fișierului din `pdfName.ts`; (5) în fereastră, cât se numără paginile: `PdfCount` („Working on pages”, foile care zboară pe teanc, cel puțin o secundă), apoi „Total pages” vine de sus.
- Cuprinsul e pagina 1: prima lecție începe la pagina 2; „Total pages” îl numără.
- **Literele mici din PDF** (antet, banner, subsol) se scriu în `pdf/Fixed.tsx` (`px()`): Chrome-ul lui Julian nu lasă niciun text sub 18 px, așa că un text mic scris normal îi iese mare în PDF. Orice schimbare la PDF se verifică și cu literele de 18 px (it. 1127, 1129–1130). Subsolul: textul 9 px, QR 63, numărul din mijloc 14,2 (alese de Julian dintre trei mostre). Tot subsolul se mută dintr-un singur număr (`DOWN`, PdfStamp). Cuprinsul: titlurile 18 px, cuvintele gri 15.
- Paginile se fac câteva odată (`upto`, `BUSY_MS`, it. 1122), nu toate deodată: altfel browserul stă blocat secunde întregi (60 de pagini la Volume), fără animație și fără Cancel.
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
- (it. 1012) CAUZA MĂSURATĂ: memoria. Pe Android, Chrome dă unei pagini 256 MB pentru dalele straturilor (fix, oricât RAM ar
  avea telefonul); la QHD+ (3,5×) un strat cât ecranul = ~17 MB vizibil, iar pagina de start era la limită doar cu emblema.
  Peste limită, dalele de jos lipsesc un cadru = banda. Explică tot istoricul (glow, mască, 3 straturi / parte, cadrul cât
  pagina: toate cer memorie). REPRODUCERE fără telefon: Chrome cu fereastră (Xvfb) `--use-gl=angle --use-angle=swiftshader
  --enable-gpu-rasterization --force-gpu-mem-available-mb=21` la 412×860, 1× (= 256 MB la 3,5×), trace „cc”, câmpul
  „missing tiles” din LayerTreeHostImpl::CalculateRenderPasses. Vechi: 12/12 rulări cu dale lipsă după unire; nou: 0/12.
  Regula: niciun strat (will-change, fixed, mask peste ceva care se mișcă) mai mare decât ce desenează.
- Ce NU a ajutat (nu repeta): oprirea / pauza animației din fundal (848, 850, 863, 868, 870), fade pe tot cadrul (843 —
  taburile clipeau), panoul într-o bucată (845), buffer / card negru dedesubt (855 — mai rău), wipe (853 — mai rău),
  jumătăți invizibile păstrate (866 — taburile clipeau tare), oprirea la 95% / 1.5 px / 0.5 px (856–861), opacitate pe
  tot drumul (871), animație inversă (872).
- Cum am găsit-o: teste de izolare ?gc=… pe adresă, rulate de Julian pe telefon (nofilter și nomask au vindecat) +
  căutare pe net („Chrome Android fixed layer filter flicker”, z-index negativ). Lecția: pentru o sclipire care apare
  doar pe telefonul real, izolează straturile scumpe (filter, mask, backdrop, will-change, z-index negativ) cu
  parametri de test, înainte de a umbla la animație; caută pe net devreme.

## Decisions (still valid — don't change without being asked)
- ⚠ REGULĂ BUTOANE (Julian, 23 Dec 2026, „de aici înainte”): butoanele care FAC ceva — răspund la o întrebare, Check, Close, Yes / No / Cancel, Start, Next — sunt TEȘITE pe margini, cu umbră, ca Explain to Me (familia `PUSH` din `testUi.tsx`: SHOW_ME, START_TEST, CANCEL, DIALOG_*, CLOSE; `BigKey`). Butoanele care SELECTEAZĂ ceva și rămân pe ecran (taburi, niveluri, comutatoare, cazuri) sunt ROTUNJITE, cu efect 3D (ridicate, umbră), cel ales aprins și apăsat. Orice buton nou urmează regula asta.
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
- (it. 1012) A flash / dark band only on a real phone: count the layers' memory first (R14, claude-tools/phone-tiles.cjs), don't touch the animation.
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

### 1094 — Volume, Areas of Solids: the window from the end of Learning, down to 5px from the edge, all in it without scrolling (25 Dec)
- Julian: it begins where the button Learning ends, the same room at the right; higher, its 3D steps 5px from the page's edge; the words placed anew so that everything is seen without scrolling. (Instead of it. 1093's width.)
- Width `sideW`: measured from the mode switch and `[data-panel]`, used from 1700px on (screens from about 1900); narrower screens keep all the width there is.
- Height: root `data-vo-full` (a computer, a tablet sideways) → PageStyles.css takes the scrolling area over the panel's padding; `cardT` = the card's height, `rowT` = what is left for the picture and the lines; the same for every shape, so nothing grows any more there.
- Lines: `KS`, the sizes tried, the biggest that fits (up to 1.3 on a wide screen); from `PAIR` on short lines stand side by side. With the bases shown the lines start beside them: all of them (`beBase`, a wide screen) or the first ones (`split`, `ft.up`). Measured by `offsetTop`, never by getBoundingClientRect: the lines are moving in.
- Seen: every shape on every base at 2560×1300, 2056×1200, 1728×1000, 1440×900, 1180×820: no scrolling, 5px (+1 the panel's border). Smallest words: 15.5px on 1440×900, but 11.5px on 1180×820 (a tablet sideways). Upright tablets and phones scroll as before. Explain to Me scrolls when its big triangles come, as before; the picture stays where it was when it starts.
- Phones and upright tablets keep their own layout (`data-vo-full` is not set there). What they did get from it. 1092–1093: the rows with two ends and the bounce, the bases' cards picked by a tap, the few px over the cards, the board and the shape coming smoothly. Looked at again: 390×844, 844×390, 820×1180, 768×1024 — every shape, nothing over anything else, nothing out of the window.

### 1093 — Volume, Areas of Solids: a wider board, the pyramid higher, nothing comes in all of a sudden (25 Dec)
- Julian: the board wider, its margins half of what they were, equal; the pyramids' picture higher, beside the row of bases, as big as the other shapes'; the lines fill their row before they go down; a click on a base's card; 3–4 px of room over the cards; the board grows smoothly, its sliders and buttons with it; a new shape slides in.
- Width: above 1896px it stopped at 1880; now `(innerWidth + 1880) / 2` (2560 → 2220: 170 px a side, was 340). Narrower screens: already full. Two equal columns from 1100px (`grid-cols-2`, also while explaining: the picture does not move when it starts).
- `lift`: with the bases shown on a computer the figure's column starts `pyrRowH + 8` higher (negative margin); the row of bases (`over`) then takes the mouse only on its cards, arrows and dots, the empty places beside them are the figure's; while a build needs the middle of the board the bases fade (`away`). `figMax`: never bigger than what is seen.
- Lines at rest beside the picture (`fill`, `data-vo-fill`): no more even halves; `Line.on` (the roots' lines) go on in the row of the line before while there is room.
- ⚠ The cards' and tabs' row wrapper of it. 1092 (`preserve-3d`) lay in front of the cards that lean back and took their clicks: `pointer-events-none` on it, `auto` on them.
- Smooth: `cardRef` animates its height from the shown one to `cardH()` (the inner box's own height; never read `offsetHeight` of the card for measuring), the controls glide with it and come up from 0.15; `leave()` leaves a copy of the old picture that slides away while the new one comes (`voFigSlide`, from the side it stands on).
- Seen at 2560×1300 (all shapes the same height, 1027), 1728×1000, 1440×900, 1180×820, 820×1180, 390×844, 844×390; Build it, Explain to Me. On a laptop (1728×1000) the pyramids still need a little scrolling: their lines are long.

### 1092 — Volume, Areas of Solids: the shapes stand in a row with two ends; one swipe, one shape (25 Dec)
- Julian: the carousel turned non-stop, a child no longer knew where he was; on a Mac two fingers to the right went to the page before; a strong swipe jumped 2–3 shapes. Wanted (as Explore math): the last one stops in the middle; one shape a swipe, however hard; quick swipes one after another each count; past the last the row goes a little and swings back, calmly — and NO bounce when a shape just comes to the middle.
- `ShapeCarousel` no longer goes round (it. 1057's ring is gone): first Cylinder, last Cut pyramid, each in the middle, the arrow there grey. `PyrCarousel` (bases: had its two ends) moves the same way. Both from the new `carouselMove.ts`: `useSideSwipe` (trackpad: a step at once, the momentum after it ignored; a new push = it slowed down, then grew twice; a pause right after a step may be only the page busy drawing — Sphere was skipped so), `rubber` (38px at most), `bounce` (Web Animations on the row).
- A finger / the mouse: the row follows to the neighbour and hardly further; let go past 22px = one on.
- The page before: `html:has([data-vo-carousel], …) { overscroll-behavior-x: none }` in globals.css, and the first tiny wheel events are kept too (let through, Chrome takes the whole swipe).
- ShapeCarousel is also the phone's tabs of grade 8's boards with four or more tabs: they have two ends now too. `CardCarousel` (Like Terms, Algebraic Fractions, Square Roots: the cases on cards) still goes round — Julian to say.
- Seen: 1280×860, 1180×820, 820×1180, 390×844, 844×390 — every shape in order both ways, the bounce only at the ends, scrolling down over the cards still moves the page; swipes imitated (no real trackpad here).

### 1091 — ⚠ Laptop: Learning · Lessons · Testing and How to use couldn't be clicked (25 Dec)
- Julian, urgent. In every subject, on a laptop and on a wide tablet held sideways (1180×820): the box of the band (`.mxr`, ControlsRows) is as wide as the page; raised beside the title (`top`, it. 1070–1077) it lay over the header's tabs (z 21 over 20) and took their clicks. Upright tablets and phones: not raised, not touched by it.
- Mended in globals.css: `.mxr` takes no clicks (`pointer-events: none`), only what is in it does (the rows' pieces, the times table at the right); folded choices none.
- Checked: all 30 subjects at 1280×800, 1440×900, 1920×1080, 1024×768, 1180×820, 820×1180, 390×844, 844×390 (what lies over each button of Learning); real clicks on a laptop, both tablets, a phone.
- How it stayed unseen: tests pressed the tabs with `el.click()`, which goes through anything lying over them. RULE: after any change of layout look for what lies over each button — `document.elementFromPoint` at its middle, on every screen size — or press it with a real mouse click.

### 1090 — "This one has no carry" said of an addition with carry (25 Dec)
- Seen in the PDF of lesson 5 of Addition (98 + 54): the first example of a lesson always said "This one has no carry" (lessons 3 and 5; the same words in Show me). Now the first example says it only when it is so (`ctx.first && !q.carry`, demoSteps.tsx, demo/sub.tsx — "no borrow"; mul.tsx had it already); with carry / borrow it gets the words that explain it ("This one has carry: when a column makes, say, 13 …").
- Seen in the pages of Addition's PDF, all the lessons; Subtraction by the same line, not looked at.

### 1089 — Exported PDFs: the foot of the page (25 Dec)
- Julian: the QR code bigger, "Page n of N" higher, all of it further from the page's bottom edge and in harmony with the words at the left. `testing/pdf/PdfStamp.tsx` (lessons and tests both).
- The QR code, 74.24px (was 51; 19.6 mm, exactly 8 printed dots a module at 300 dpi), in the right corner; over it "Visit us at:", under it "Page n of N", the same letters (11px, bold, zinc-700). On that last row, in the page's middle, the page's number between two dashes ("— 12 —").
- The three lines at the left start on the row of "Visit us at:", a quarter of the way to the last row between them, so the number in the middle stands clear (first they went from the QR code's top to its bottom: the Copyright line sat right on the number). 33px (8.6 mm) to the page's edge — first 50, then Julian: 35% less, the line and all under it lower, more of the page used —; the sides 44. The foot takes 115px, was 98 (its last 8 stand in the page's bottom padding, `DROP`: a whole number, or the line comes out thinner).
- Seen in files really exported: all the lessons of Addition (37 pages; 38 with the foot higher), a test's results, a long name; no card over the foot. The QR code read back from a picture.

### 1088 — Learn / Explain / Explore: brushed, pierced nickel (25 Dec)
- Julian: "they are out of place on the sign in page"; his rule: **what is pressed is opaque — see-through only for text and decoration.** After many mock-ups (thin edges, glass, plain metal, polished, matte): brushed nickel with the scroll bar's holes, smaller and round, each button its own bevelled piece. Colours he gave: Learn #57afdb, Explain #339966, Explore #cc2900 (after #7326bf and #8a2887, "out of touch": darker and twice as vivid as the other two), "variant C" = a little nickel grey in them, darker (`metal` in TABS: #4e8dae, #317d5b, #b44d2f). The three must stand at one level: lightness 46–56 and chroma 26–55 in Lab; the red at full strength looks painted.
- TabMetal.tsx (`TabMetalDefs`, `TabMetal`); the brushing = brushed.webp (672 × 80, white / black lines by strength, 16 KB, made with numpy), not an SVG filter. Coarser lines beat against the rows of holes. The chosen piece STAYS PRESSED (Julian: raised again while its window was open was counter-intuitive): 1.7 units down, onto its lip, with the shade of its bed along its top (`tab-sunk`), from the press until its window starts to close (`aim` in GradeChips, not `open`, which changes only after the window before has faded). Under the mouse the others go 13% darker and come up a hair: 0.8, only 0.5 while one is held (first 2.2: "prea mare săltatul"). The word moves with its piece (`tabRise`, `.site-tab-move`). The band of light across it: 0.15 white at its middle (Julian: 5–7% darker than the first 0.24).
- The window's title and Start's key take the same colours (`color` lighter, `dark`). Phone: the outer two moved 2.5 units, not 5.5.

### 1087 — Every key goes darker under the mouse, by 13% (25 Dec)
- keys.css: `.mxk`, `.mxb`, `.mxq` `:hover` = `brightness(0.87)`, one rule (they went lighter: 1.08 / 1.07 / 1.1); Home's Start keys had it first, their own rule is gone. Julian's choice after an inventory with all 21 kinds side by side; "only the face darker, the words white" looked too dark to him.
- Lightness at rest (0–100, the page 7): the boards' light key 71, Pause 46, Sign in 41, Explain / New Numbers / Check / Resume / Show me how 34–37, most others 27–31, Reset 22, `mxq` 17: on the last two the hover hardly shows.
- Still lighter under the mouse, not decided: the tests' digit keys, the test's choices, Bigger numbers, How to use, the carousels' arrows, the board's Back, the subjects' tabs, the breadcrumb, the Roadmap's chapters, the start page's tabs.

### 1086 — Home: any click outside the Learn / Explain / Explore window closes it (24 Dec)
- GradeChips `out`: outside = all but the window (`panelRef`) and the three words; it was the whole row round them, wider than the window, so a click at its right did nothing. Listens in the capture phase; the page's own scroll bar doesn't count. Tried with the mouse at 1280: right (near, far), above, left, the title, the sign in card (the field takes the caret at once); inside: stays.

### 1085 — Home's background: 1 + 1 and an abacus, for the first grades (24 Dec)
- Julian: "we have nothing for grade 1; 1 + 1 on the axis that comes down from the infinity's crossing, level with the y arrow; under 3 x 4 something else for the small ones", colours in the tone of the rest. MathLogo part 'first' (box in CROP) in a layer of its own, `.site-logo-first`: no glow (the solids' layer has one), opacity 0.31, 0.16 on the other tabs (it stood behind their words), none on phones (only a piece showed beside the card). First too big, too bright, yellow to red: Julian had them made smaller (the plus most of all), with little shade, in metallic jade (seen beside lilac and copper), 1 + 1 then 5% smaller. Not chosen: apple + apple, a number line.

### 1084 — Home's background: the cube and the pyramid as real solids, sharper sphere, thinner formulas (24 Dec)
- MathLogo: the cube's hidden lines ended half-way up its side edges (wrong since it was first drawn; seen whole since it. 1069 took the fade away). `seen()` = a light perspective (yaw, pitch, distance), CUBE and PYR are worked out from their corners: hidden edges dashed and clear, to the far left / far right corners; the pyramid's lines go on dotted behind, as the sphere's. The cube is turned 33 degrees, not 45: at 45 the hidden corner falls on the front edge.
- Thinner: edges 0.2 (were 0.47 / 0.35), meridians 0.27 and brighter, pi r squared, root 9, parabola, 3 x 4, the graph and its words, infinity (`inf(0.6)`); the integral sign 6.4 beside 4.4. The font (sans-serif, Georgia) has only two weights: 400 + a hair of stroke, 600 is drawn bold.

### 1083 — Start learning / explaining / exploring: the play sign engraved, darker under the mouse (24 Dec)
- PlayCut.tsx (plain shapes, no filter: the panel is one layer on a phone). Hover: `brightness(0.87)` on `.mxk.site-start` only; since it. 1087 the same for every key (keys.css).

### 1080–1082 — Sign in is a gate into the app: the arrow, the ping, the ring (24 Dec)
- signInGate.ts `openGate(key)`: the arrow (GateArrow.tsx, a metal dart with two faces) goes back 12 px in 300 ms while the words are checked; then `through` (right: behind the see-through words, speeds up, strikes; three round pings, the walls light up, a weak echo from the right wall only; ends when the first ping lights the left wall; the light gathers in the key's edge) and `ring` (400 ms, MORPH = `.site-gate-in` in site.css: that edge becomes the ring of "Signing you in…"), or `home` (wrong: springs back, then the red line). null with reduced motion (not tried on a device).
- Julian on the time: signing in is rare and is the way in, so it may take its 4 seconds; don't shorten it.
- To see it: a hidden pane runs at 1 frame a second. Film it with the iframe's own clock (its performance.now, setTimeout, requestAnimationFrame replaced, getAnimations paused and set), copying the key at each step.

### 1079 — The sign in card: sizes (24 Dec)
- Sign in key: words and arrow +20% (`Btn big`), same height. Every card's title 1.5px bigger than those words and 7px higher (as far from the top as the Privacy icon from the bottom), by a `before:` table: a margin of its own took the card's close button with it. Labels +1px, "Don't have an account?" and the links +1px, the password with its label 1px lower.

### 1078 — A phone on its side: the balloon covers nothing on fractions; the answer in sight at the end; Next during "Done!" (24 Dec)
- balloonPlace: a phone on its side (not `free`): when the usual place covers a digit, a chip, a multiple or a key, the screen is searched for the place that covers least, the nearest one (`cost`; +12px at its left and top for the fold button); no arrow when it no longer stands under what it speaks of. ExplainBalloon: a held balloon moves there only if something written meanwhile came under it.
- PlayerBar: the explanation over, on a phone, the page goes up by itself once the choices are back (0.9 and 1.9 s): on its side just enough to show the answer, upright to its end when a card's last line is under the balloon.
- Ratios on a phone: the four equal ratios on one line, the line under them smaller.
- FIXED, old bug (useExplanation): Next pressed while "Done!" was still being said waited for a step that never came: a still copy of the board (`.mx-cover-clone`) stayed on the screen and Pause / Back / Next were gone. `endNow` ends the explanation at once.
- To test sideways: iframes only of ONE grade at a time (they share sessionStorage `mx-grade`: another grade changes the subject in all of them).

### 1077 — Home, Explore math, the How it works tour and the Roadmap get the app's keys; every subject checked (24 Dec)
- `fields.tsx` Btn = `mxk mxk-ho` (calm teal, new in keys.css) with an `icon`; Cancel = `mxk-no`. `.mxk.site-start` takes --m / --t from its panel's colours, ▶ before the words (the pulse as it was). Explore's arrows and the Roadmap's = `mxk-nv`, « ». Tour: `mxk-pa / re / ag / cl`, Create an account `mxk-ck`. Roadmap's chapters: keys that pick (roadmap.css `.u-chap`). KeyIcon: go, user, send.
- FIXED on the way: the start pages' tabs were cut ("Ho…") at 820 px (the row's gaps; SiteTabs' fit counts a cut word too); quadratic's long line cut on a small phone (it breaks after its comma); "1x = 5" in the Equations test; the icons over How to use beside a long name on an upright phone (Title: the row keeps its height; useHeaderLayout: the header's top read again after the name shrinks — a scrolled page moves).
- PlayerBar (Pause / Back / Next once an explanation is over): a phone sideways: in <body> (in the panel `fixed` counts from the panel's end — it was off the screen), at the right, or at the left (`left`) with a wide card; a phone upright: `bottom-3`. The × Table key stands over it.
- Phone sideways, wide cards: `cardAside` keeps the balloon's room while the last balloon stays too; the balloon is narrow there (`data-say-left`); 20.75rem on a small phone with the voice's box. VoiceDock at the window's foot: above the bar when they would meet (820). The last balloon is never narrower than Summary + the round buttons.
- CHECKED, automatically + looked at (an iframe per size, a script that clicks and lists: page overflow, keys over keys, keys off the screen, cut words, console errors): all 28 subjects — Explain to Me from start to end at 1440×900, 390×844, 360×740, 820×1180, 844×390, 667×375; every lesson's Learn / Show me / Try it, a whole test with its results page, How to use to its end at 390×844, 844×390, 820×1180. No errors.
- (the two small things left open here: mended in it. 1078)

### 1076 — The clock's words and the second hand's tip (24 Dec)
- The clock's words: "the long orange hand" everywhere (board, lessons, tests); the second hand's tip a brighter, metallic red.

### 1075 — The clock's second hand; the keys' distances in the boards, lessons and tests (24 Dec)
- `SecondHand` (MoneyTimeBoard.tsx): metallic blue, a sharp red tip, thin, the longest hand. It ticks while the board is at rest (`ticking`); while the clock is read, and in the pictures of the lessons and tests, it stands still between two numbers, far from the other two. Words changed with it: "three hands … the thin one counts the seconds" (board, lesson 4).
- Fractions: the rows Multiples of / Prime factors / LCM are `data-keep-clear`: the balloon goes under them.
- Slope & Lines sideways: the whole graph under the keys (min 200px), m and b at its left on every phone sideways (`isCompact` leaves out landscape too).
- Wide cards sideways: the balloon's room beside them on a small phone too (18.5rem).
- Rows of keys in the boards, lessons, tests and dialogs take `gap-(--k-gap)`; the lessons' / tests' frame stands `--k-layer` under the mode switch; How to use is `--k-gap` from the switch (was 13 / 23px).
- Tests of + − × ÷ and fractions: the frame has the whole width on every screen (`landFull` always in Testing); the clock is in the frame (TestRunning). It was a narrow strip at the right on an upright tablet, since the long names came. ControlsColumn is now hidden everywhere: it can be taken out in a clean-up.
- To audit: list every container with two keys in it and its gaps (in an iframe per state), as in the check of it. 1073.

### 1074 — Phone on its side; the choices one height, taller; folded while explaining (24 Dec)
- `--k-pick: 2.375rem` (app/globals.css): the subject's choices, frame included, one height for all — Classic | Equal, Remainder | Decimals, Whole | Decimal, Natural | ±, Money | Time, Formula, Probability's kinds, and the tests' set-up (`.mxp` takes its height from it).
- Rows on EVERY screen in Learning now (`rows = !framed`; ROWS_MQ is gone); ControlsColumn serves only Testing's clock. Variants: `up` = phone upright, `side` = phone sideways.
- Sideways: Learning · Lessons · Testing · How to use on the title's row (Title `under`), the words of Log out / name / tour away, the road folded to the grade; useHeaderLayout makes a long name smaller, and under 18px (`data-below`) puts them on the next row.
- A phone, while it explains: the choices fold away (`.mxr-fold`), not in the tour, not on Slope & Lines (its formula is used). The page starts from its top, not from the board's (useScrollFollow), so Pause / Back / Next / Stop stay in sight; the balloon's scroll waits for the fold.
- Sideways, wide cards: `isLowBoard` (boardSize.ts) = also a screen under 600px; while explaining the card leaves 20rem at its left for the balloon.
- useBoardNudge does nothing with the rows (it would have pushed a scrolled long division by the whole width). Clock: an upright phone's height − 560px; sideways height − 180px.
- CHECK: 26 subjects x 360, 390, 667×375, 844×390, 820, 1180, 1440: gaps equal.
- (the three things left open here: mended in it. 1075)

### 1073 — The keys' layout: rows over the exercise (24 Dec)
- `components/explorer/ControlsRows.tsx`: Learning on a tablet, a desktop and a phone upright (`rows` = ROWS_MQ in MathExplorer). Row 1: Explain to Me's frame, Step delay (words + drum), Back; on a window ≥ 64rem it stands beside the mode switch, in line. Row 2: the subject's choices. The distances only from `--k-gap / --k-layer / --k-exercise / --k-group / --k-label` (app/globals.css). (it. 1074: a phone on its side too.)
- `useExerciseTop`: the first thing drawn on the board stands `--k-exercise` under the rows (a board of its own kind: put `data-first` on it).
- While explaining the frame keeps its width, so Step delay does not move. Back (BackKey `inline`) is on row 1 on every subject; BoardBack / StepBack only without rows.
- Slope & Lines: a tablet, touch too, has the desktop's layout; a phone upright has the rows, then m and b on one row, the equation and Upload under them (`isCompact()` / `rowsOver()` in linesGeo). On a phone it has a Back key now.
- Money & Time: one row of switches, 30px like the others; the coins and the clock from the left edge. Probability on a phone: as wide as the rows, words from the left.
- Breadcrumb beside a long title on an upright tablet: shorter forms, then only the grade, then nothing — never under the title (it touched the mode switch).
- CHECK used (repeat after any change here): a page of the app's origin with one iframe per size, `/explorer?op=…`, measuring the gaps: 26 subjects x 360, 390, 820, 1180, 1440 — all equal. A project edit reloads that page: don't edit during a run.
- Open, for Julian: phone on its side; the picture boards (Ratios, Proportions, Tenths, Equal Fractions, Place Value) are still centred; on a phone Division's choices keep their three rows while it explains; the clock's explanation scrolls the keys off a phone's screen.

### 1072 — The keys: the tour's bar, the boards; Division on a tablet no longer falls (24 Dec)
- `keys.css`: `mxb` the board's one main key (light metal, dark words), `mxh` its helpers (dark, 17% of the lesson's colour), `mxq` a key that picks or switches and stays (round, `is-on` lit and pressed); all take `--c` = `calm(colour)` (bigKey.tsx: same hue, ≤ 40% strong, 60–66% light — Square Roots' tone). `BigKey icon=…`, `PickKey`.
- Volume / Areas: Back to the start, From the top / side = helpers; Spin slowly, Spin around X / Y / Z, Draw / Print / … = picks; Build it, Unfold it = main key; Stop red as everywhere; sliders and letters in the shape's colour (`c`). Union's ∩ / ∪ and Intervals' ends = picks. Lines' Upload m and b, its arrows, ✕; Money | Time; Probability's kinds; Division's CLASSIC / EQUAL DECIMALS …
- The tour's bar: the page's own keys; on a phone held upright signs only for Pause, Back, Next, Exit keeps its word. The JS push animation is gone (`mxk` presses by itself).
- FIXED, old bugs found on the way (tablet / desktop, grades 5–7): (1) Division fell with "Maximum update depth": `useColumnLine` gave the step delay a gap that was never put on it while it stood moved (`free`), so the gap grew without end; now no gap when its position is relative / absolute. (2) The step delay lay over Whole | Decimal (since it. 1032): with a switch of its own in the column it keeps its place under them. (3) Probability's board could be measured during the page's slide, 40 px too far left, under Explain to Me's frame: measured again at 0.9 and 2 s and after each transition.
- Explain to Me's frame beside the drums: 12.1rem inside, keys 12 px.

### 1071 — The keys: Lessons, Testing, windows, PDF (24 Dec)
- `testing/testUi.tsx`: the constants (START_TEST, CHECK, NEXT, SHOW_ME, AGAIN, RETAKE, NEW_TEST, CANCEL, RESUME, PAUSE, CLOSE, DIALOG_YES, DIALOG_CANCEL, NAV) are now only names of `mxk` keys (ui/keys.css); PRIMARY, TIGHT, DIALOG_HOVER, DIALOG_YES_SOFT, PlayPauseIcon, Chevrons, PICKED_SEG are gone. Words + icon: `<KeyWords n="check" t="Check" />` (ui/KeyIcon.tsx; a « or » in the words becomes the arrow, on that side).
- Colours: Back / Next / Next lesson / See results / Finish test = the one blue (`mxk-nv`); Start test, Check, More examples, 3 more, Try more = green (the test's Check was amber); Watch again = the violet of Say it again; Show me how and the answers = the lighter blue. Export PDF's round violet key = `mxk-lp`; a lesson's Learn / Show me / Try it and Reset = `mxk-mini mxk-dk`.
- Keys that pick, in the test's set-up: `.mxp-tray` / `.mxp` (round corners, raised, the chosen one lit and pressed).
- Beside the drums (tablet, small desktop) the band's keys are smaller (`mxk-col`) and its frame keeps one width (13.2rem) at rest and while explaining: at 36 px tall it ran over the N2 drum.
- Seen at 1440, 820×1180, 390, 360, 844×390 (Square Roots, Addition); not opened: the other subjects.

### 1070 — The keys: shared file, Learning (24 Dec)
- NEW `ui/keys.css` (`.mxk`), `ui/KeyIcon.tsx`; ActionButtons, PauseNav (Prev → Back), VoiceControls, ExplainBalloon, ResumeHold use them; the old looks (`.mx-act`, `.mx-vbtn` colours) removed from PageStyles.css.

### 1069 — Home: the cube and the pyramid shown whole (Julian, 24 Dec: "I don't want that blur, show the whole cube")
- The fade was there since it. 779 (15 Dec): the solids' layer had the emblem's fading edge, and they stand on it. `site.css` `.site-logo-solids`: no mask; only the sphere keeps it (`--fade`) on a phone and an upright tablet, where it lies behind the tabs' words.
- `next build` while `next dev` runs spoils the dev server (both write `.next`: 500s, pages with no style). Stop dev first; mended with `rm -rf .next && pnpm dev`.

### 1068 — Square Roots (radicals): a new subject in grade 8 Algebra, chapter 1 Real Numbers — board, lessons, tests
- Everything is in R26. Seen on 320, 390×844, 844×390, 820×1180, 1180×820, 1440×900; Explain to Me to "Done!" on all nine ways; a whole test on Beginner, Medium and Advanced, Pro's questions; the test's PDF.
- Found by the last checks and mended: (1) How to use, the stop "Explain to Me", showed the Inequalities board in Square Roots and in the five subjects of it. 1060–1065 — `voStops(op)` needs the subject's OWN op (type MathOp); (2) the tour's stop on the lines: `workLines` + `bringLines` (voStops) light all the lines and bring them to the middle, clear of the bar; (3) the lessons' PDF, Try it: a question's picture had no light colour (`text-zinc-100`), so its roots were black on black; four options with roots or long ones ran off the page (`len`, one under the other over 13 letters); their circles were squashed; (4) `ExportPdf` `PicWork`: the working under the picture or beside it, whichever comes out bigger.
- Not checked: with the voice on, in Safari and Firefox, a production build.
- On a low wide board (`h < 340`) the equation over the picture is smaller, so the picture keeps its size.

### 1067 — Volume: the pyramid on a pentagon / hexagon and the frustum on any base, in the lessons and the tests (answers to one decimal)
- `voModel.tsx`: `PB_REG` (penta, hexa), `FB_OTHER` (every base but the parallelogram and the square), `vOpts` (the right volume and the usual mistakes — no 1/3, ÷ 2, the square's area — as picks: the keypad has no decimal point). Kinds `pbase2` (V = 1/3 · B · h, B ≈ `pb.area`, `pyrVol`) and `frbase` (the top half as big every way: b = B/4, √(B · b) = B/2, V = h · 1.75 B / 3; `FrFig t={6} b={a / 2} pb`). Advanced + pbase2; Pro + pbase2, frbase.
- `lessonsVolume.tsx`: vo14 "Any base, any frustum" (plv 3). `voice.ts`: ≈ said "about".

### 1066 — Volume: lessons and tests for the frustums and the pyramids on other bases; the keys' rule (answer = bevelled, pick = rounded 3D)
- `voModel.tsx`: `FrFig` (Learning's `VolSpin` for t 4 with `pb`, t 5 cone frustum R / b = r, t 6 square pyramid frustum a / b; `show` = which lines — a question's picture leaves out the one asked), `PB_WHOLE` (square, rectangle, rhombus, triangle: whole areas), kinds `frcone` (π · h · (R² + Rr + r²) / 3, the number in front of π), `frslant` (g² = h² + (R − r)²), `frpyr` (h · (a² + ab + b²) / 3), `frpslant` (s² = h² + (a/2 − b/2)²), `pbase` (1/3 · B · h, B from `pb.how`). Triples whose floor leg is not much longer than h (`FR_BIG`), h ≥ R/2, a/2 — a flat frustum hid its lines. VO_LEVELS: Advanced + pbase, frcone, frpyr; Pro + all five.
- `lessonsVolume.tsx`: vo11 Pyramids on other bases (plv 2), vo12 The cone frustum (plv 2), vo13 The pyramid frustum (plv 3). `Lessons.tsx`: the tour's words for Volume.
- RULE (Julian, 23 Dec): keys that DO something — answer a question, Check, Close, Yes / No / Cancel — are bevelled push keys (`testUi` PUSH family: SHOW_ME, START_TEST, CANCEL, DIALOG_*; BigKey); keys that PICK something and stay on screen (tabs, levels, toggles) are rounded with a 3D raise, the chosen one lit and pressed. `probTry`: the answer options are now SHOW_ME (right → START_TEST, a wrong pick → CANCEL, `disabled:opacity-100!` on those two), CHECK_BTN bevelled like Start test, the test's levels raised and rounded (the chosen one glows in its colour, pressed 1 px).

### 1065 — The five new subjects: lessons and tests; the radical's bar; bevelled keys; Quadratic's graph zooms; more examples
- Julian: "the radical's arm as long as all that is under it". `pyGeo.radText` now takes √ of a bracket, a number, Δ or letters (RX); `boardShell` keys go through it; `ltGeo.LtT` turns `√…` into `<Rad>` (bar over all of it). Quadratic: x² = c gets the step "x = ±√c = ±p"; the formula's Δ and √Δ are two lines (`√D = s`), the story reveals s1, s2, s3.
- `bigKey.tsx` (Show it again and the other big keys): bevelled edges (lit top/left, dark bottom/right, a thin inner ring) and the words bigger (1rem small / 1.2rem large, leading 1.25) — the key no taller.
- `qdGeo.ParaFig`: zoom like Slope & Lines — keys + / − / ↺ (bevelled, top right; `zk={false}` hides them), two fingers pinch, a trackpad's pinch (ctrl + wheel), one finger / the mouse drags when zoomed (touch-action pan-y at 1×, none zoomed). It zooms about the answers on the axis (they stay put); the axes stay at the window's edge; the curve, answers and ball clipped. Explaining, it glides in on the answers (`zf`, as they are dropped) and back out with the answer (`zb`). Ticks: ½ only when there is room (st·sx ≥ 3.6·fsz).
- More examples: answers can be negative (Two numbers, x in both, the formula, one or none: `xm` writes x + 2, `sn` says "minus 2", `sayEq` says the equation); the formula's answers at least 1½ apart and Δ ≥ 9.
- Lessons and tests (`SOON_TESTS` now empty): `testing/model/g8Model.tsx` — the questions of all five (LT/FM/FC/AF/QD kinds and LEVELS, Beginner…Pro; wrong options = the usual mistakes, `opts4`), `Grow` (a board's figure growing part by part as the page is read; `q`: the question's picture shows only its first part, the answer not given away), `G8_MAKE`, `G8_LEVELS`, `g8MakeById`. `testing/lessons/lessonsG8.tsx` — Like terms 7 lessons, Short formulas 5, Factoring 5, Algebraic fractions 5, Quadratic 5 (`g8` kinds on LessonDef). `Lessons.tsx`: lessonsOf, Show me / Try it by `def.g8`, ProbTestFrame by `G8_MAKE[op]`, words for the list and the tour (`G8W`). `lib/testStore.ts`: `probStore(op)`, `G8_STORES`. `ExportPdf`: the maker by the lesson's id. `voice.ts`: √ "the square root of", Δ "delta", ± "plus or minus". `probTry`: choice options with x, ², √, / not upper-cased.

### 1064 — Algebra › Equations: Quadratic Equations (op `quadratic`) on the curve — chapters 2 and 3's Learning boards complete
- `qdGeo.tsx`: 5 tabs — x² = c (±s), Two numbers ((x − p)(x − q) = 0), x in both (x(x − b) = 0), The formula (2x² + bx + c, Δ a perfect square: roots r and m/2), One or none ((x − b)² = 0 touches the axis; lifted by `up`: Δ < 0, no answer) —; `qdText` (steps, answer, what the voice says), `fAt`, `fv` (halves as n/2); `ParaFig`: the axes with their numbers, the curve drawn (`g`), the answers dropped onto the axis one after the other (`r`; two close ones: the second word higher), lifted clear (`u`) with "no answer"; at rest a ball rides the curve at the slider's x (green where the left side is 0). `qdStory.ts`, `QuadraticBoard.tsx` (at rest "One or none" stays touching — the lift is the story's), tour `qdStops`.

### 1063 — Algebra › Working with Letters: Algebraic Fractions (op `algfrac`) as chips that cancel
- `afGeo.tsx`: 6 cases on the card carousel — Simplify ((x² − b²)/(x − b)), Common factor ((ax + ab)/(cx + cb)), Add (a/x + b/x), Add other bottoms (a/x + b/(cx), b and c coprime), Multiply ((x + b)/(x − b) · (x − b)/x), Divide (a/x ÷ b/x², a and b coprime) —; `afText` (fractions as Seg [top, bottom] / op), `afAt` (null where a bottom is 0), `AfSeg` / `AfW` (fractions in the lines). `afItems`: chips (factors), bars, signs — each with a path at the story's parts (f: as products, c: the same chip top and bottom struck out, r: what is left closes up, s: the same bottom — tops over one bar, k / m: the first one times c and its numbers made one, v: the second turned over, ÷ → ·); `FracFig`. `afStory.ts`, `AlgFracBoard.tsx` (the slider says when a bottom is 0), tour `afStops`.

### 1062 — Algebra › Working with Letters: Factoring (op `factoring`); a phone's tabs on a carousel when they would wrap
- `fcGeo.ts`: 5 tabs — Common number (ax + ab), Common x (x² + bx), Two squares (x² − b²), Perfect square (x² + 2bx + b²), Two numbers (x² + (p + q)x + pq, `pairsOf`) —, `fcText`, `fcAt`; the figures are the earlier ones played the other way (`FactoringBoard` maps the story's parts): Like terms' Brackets tiles (h 1 → 0: the groups become a rows of (x + b)), Short formulas' areas — AreaFig kind 4 new (x² and b bars come together: x by x + b), kind 2 as it is, kinds 0 / 3 from apart (o = 1, m = 1) back into one square / rectangle. `fcStory.ts` (what they share, or the pairs tried, the voice placing the pieces), tour `fcStops`.
- BoardShell: on a phone (upright or sideways) four or more tabs go on the round carousel (ShapeCarousel, 3 seen) — Inequalities, Factoring … no more two or three rows of tabs. `tabBtn(i, inCar)`.

### 1061 — Algebra › Working with Letters: Short Formulas (op `formulas`) as areas
- The second Learning board of chapter 2 (Julian: "go on, and do it well"). `fmGeo.tsx`: 4 tabs — (a + b)², (a − b)², (a − b)(a + b), (x + p)(x + q) —, `fmExamples`, `fmText` (start, pieces, answer, the rule in letters, what the voice says), `fmAt` (both sides at x); `AreaFig`: x drawn as a length of its own (L ≥ 5, longer than any number), the numbers in units. (x + b)² / (x + p)(x + q): the square (rectangle) drawn (`g`), cut where x ends (`h`), the four pieces as the voice names them (`p` ×¼), parted (`o`) and the bottom strip turned up beside the other (`m`: 2bx / (p + q)x) — a piece turns about its middle (`tx`, `ty`, `m`). (x − b)²: x², a red strip off the top and one off the side, the corner given back (green), (x − b)² lit. (x − b)(x + b): the corner b² slides off, the bottom piece turned and set at the side: x + b by x − b. The room counts the words left and on top.
- `fmStory.ts` (each piece named as it comes, the rule read out, a check at x = 2), `FormulasBoard.tsx` (tabs — four fit —, builds itself once at rest, "Show it again", a slider tries x 1 … 9), tour `fmStops`. BoardShell: a tab with a bracket keeps its letters' case. `claude-tools/addop.py` rewritten: anchored on 'inequal' with regexes (it broke on the second op).

### 1060 — Algebra › Working with Letters: Like Terms (op `liketerms`) on algebra tiles; the case card carousel on the shell
- Julian: "grade 8 Algebra, chapters 2 and 3 (Working with Letters, Equations): calibrated on every device, bevelled keys, a carousel where the cases are too many — like Explore's, with its dots —, the animation in step with the voice, the drawing room used well; do it as you think best". Plan (Claude's, Julian agreed): the Learning boards first, one subject at a time — Like terms, Short formulas, Factoring, Algebraic fractions, Quadratic equations —, the lessons and tests after.
- `ltGeo.tsx`: 7 cases (Add, Take away, x and numbers, Two letters, Times, x times x, Brackets), `ltExamples(seed)`, `ltText` (start / middle / answer, and what the voice says), `ltAt` (both at x), `LtT` (the words in colour), `ltTiles(e, line)` — every tile a path: a start, a move at each part (`g`, `h`), coming in (`ap`), vanishing (`vz`, a red one on a plain one), its count (`cnt`); `TileFig` picks rows or side by side, whichever gives bigger tiles (cap 90 px). `ltStory.ts`: counting WITH the voice (each number a cue), Times by rows (b, 2b …), a check at x = 2 (y = 3). `LikeTermsBoard.tsx`: at rest the tiles do it once by themselves (REST order), "Show it again", a slider tries x (both give the same number).
- `CardCarousel.tsx` (new, shared): the cases on 3D cards that go round, ‹ › bevelled keys, the dots (picked, or drawn by a finger / the mouse), the word "case n of N"; `BoardShell` `cards` = it instead of tabs (explaining: the picked case alone, raised). Tour `ltStops`. Testing: `SOON_TESTS` in Lessons.tsx ("coming soon", not the probability test) for the five new ops. `claude-tools/addop.py`: adds a new op to every list (types, MathExplorer, useProblem, ControlsColumn, tours' NAMES, registry, grades, units).

### 1059 — The pyramid frustum on every base, from the centres; the cone frustum's line from the top centre; Pythagoras' triangle big and thin
- Julian: "Pythagoras' triangle (all shapes) bigger on tablet and desktop, the phone in proportion, thin sides — do it". TriFly TriBig: 2.2× on a tablet or computer (column-capped), 1.3× on a phone; sides 1.7 px; words ~24 / 20 px (fz); voTriRoomBig 28rem; the flight's landing bands 1.7 (were 3).
- "The pyramid frustum on triangle, rectangle, square, rhombus, pentagon, hexagon — the top similar, parallel, right above; from the centres: h joins them, O to the middle of a side, O′ to the top's (the right trapezoid's bases), then Pythagoras; the cone frustum: from the centres to the big circle's edge, Pythagoras with h, R and that line". FR_BASES (PYR_BASES without the parallelogram) on PyrCarousel (`list`), frIx / frBaseIx; frPyr: the square as given (a, b), any other base a made even and k = 1/2; V = 1/3 · h · (B + b + √(B·b)); py rotation g / D / inv / o (n % 4): s over r − r′ (rb, rt, hg, g), the edge e over R − R′ (Rb, Rt, hD, D), l from O′ to a corner over R (o; the cone: l from the top centre to the big circle's edge). VolSpin t 6 general (pyrPts, top ×k, faces, pb.view's fi / vi), dims(…, pb) for 6; volPlay Print / Draw / old ways on any base (polyFr). The figure may be as tall as the formulas beside it (figMax ≥ the lines' height). Explain run through (hexagon, o), Print and the cut way on a pentagon and hexagon, phone views.

### 1058 — Volume: the cone frustum and the square pyramid frustum, as the other shapes
- Julian: "do for the cone frustum and the pyramid frustum what you did for the cylinder, cone, pyramid: the small radius, the big one, how it is built, the radii worked out with the diagonal …; both ways — the slant and the diagonal — are separate cases, show them". VolT 5 (cone frustum, colour VO_COL[5] teal), 6 (pyramid frustum, VO_COL[6] red); tabs "Cut cone", "Cut pyramid"; examples 7 and 8 (NEX = 8); Ex gets `b` (small radius / side) and `py`: 'g' the slant (g² = h² + (R − r)²; the pyramid's s with (a − b)/2), 'D' the diagonal (D² = h² + (R + r)²; the pyramid's from a top corner to the opposite bottom one, h² + (a + b)²/2), 'inv' the slant given, back to r (b) first — by New Numbers in turn (seed % 3); whole-number triangles (TRIPLES).
- VolumeBoard: frLines (three circles / squares R² + R·r + r², V = 1/3 · π · h · sum; the Pythagoras lines with their triangle), the Explain story (h, R, r — a, b —, volume, then the slant or diagonal with the drop from the top edge and the floor's piece, the triangle taken out; inv: the slant first, r from it). VolSpin: dims(…, b) → B; a frustum block (t 5) and t 6 in the polyhedral branch; lines h, R, r, g + hg (drop), D + hD + d (floor); by hand only its own Pythagoras' lines (FR_DEF by `pyK`). volPlay: Print (coins from R to r, a to b), frDraw (base, sides leaning in, small top), frOld ("Cut the top off a cone/pyramid", "Lift a shrinking circle/square" that stops). arModel: its pick typed 0 | 1 | 3 | 4. Explain run through on a computer (both), Print and Draw seen, the phone and tablet views.

### 1057 — Volume: the shape tabs on a round carousel
- Julian: "the shapes on the buttons are many — a carousel, a nice arrow left and right, sliding with the finger and the mouse; computer, laptop, tablet (upright, sideways) 5 at a time, a phone 3, smaller; the picked one to the middle". ShapeCarousel.tsx: the tabs measured, laid out round the picked one (the row goes round: TAB_ORDER 0, 1, 5, 2, 3, 4, 6), the track as wide as the widest group of `show` (5; 3 on a phone or sideways phone), its edges masked (fading), slides 0.7 s; drawn by a finger / the mouse (past halfway to a neighbour that one is the middle — on and on), let go: the nearest picked (a flick of 26 px: one); a trackpad's swipe one; round bevelled ‹ › keys beside it; explaining (`gone`): the others out to their sides, the arrows fade. Areas of solids (5 tabs, all seen): the row stands still (`fixed`), the picked one to the middle only while explaining. The phone's wrapped-row logic (pyrDown, row2, tabGo) gone. FloatStop: a tablet or wider, the card's left corner before the left arrow; a phone, under the right arrow.

### 1056 — Pythagoras' triangle brought down: thin lines, and bigger on the phone
- Julian: "when the triangle comes down (Pythagoras, volumes) — thin lines, yours are too thick; and big enough, on the phone too, and on desktop". TriFly.tsx TriBig: sides as bands 1.7 px as seen (`bands(P, 1.7 / sc)`, 3 units before), the right-angle mark 1.2 px; size `sc` 1.6× on a tablet or computer (as before), 1.3× on a phone (1× before; there it fills the column); room animation voTriRoomBig for both. The flight lines thinner too (1.4 dashed, 1.8 the hypotenuse). The span `relative z-10`: on the phone the figure's floor shadow hid its tip.

### 1055 — Print: each landed coin keeps its number; the floating Stop in the corner left of Cylinder on a tablet or wider
- Julian: "leave each coin that came down with its number — 1, 2, 3 … — and when all melts into one, the numbers go; everywhere in layers". volPlay.tsx printWay `nums(k, o)`: the landed coins' numbers (`count(…, num = true)`: only "k", the same place rule with narrower words); the falling one still "coin k of N"; the end: the numbers fade out (first 45% of it) while the coins melt.
- "On a computer, laptop, tablet (upright and sideways) not under Pyramid — in the corner left of Cylinder, in the way of nothing; the phone keeps it where it is". FloatStop: DESK and room before the first tab → the card's left corner (10 px in), centred on the tabs' row. Checked 768×1024, 1024×768, 1366×768, 1440×900; the phone unchanged.

### 1054 — Print: "coin k of N" rides on the coin; the Stop clear of "Ex. k of 6" and kept on the screen
- Julian: "the words go down with the coin — on its edge if there is room, else beside it, never out of the frame". volPlay.tsx printWay `count(k, o, y, m0, m1)` (printWay gets the view now): on the coin's side facing you (round: the angle most towards you; square: the middle of the side most towards you), half way up it, if the coin is thick (≥ 1.15 × the words' height) and wide enough (85% of it ≥ the words' width) — the words' size taken as 4.5% / 28% of the picture's larger side; else beside it to the right as seen, if within 1.15 × the shape's width; else just above it. The falling coin passes its y and widths (`falling` returns y, m0, m1); the last step: on the top coin. Checked on all five shapes, 1440×900, 390×844, 844×390.
- FloatStop: under anything of the tabs where it would stand (the "Ex. 5 of 6" under Cube in use, upright phone) — 5 px under it; the tabs scrolled up out of sight (a phone sideways): it waits at the screen's top (8 px), by the card's right edge.

### 1095 — Volume, Areas of Solids: words of a tablet not at the limit (25 Dec)
Julian: 11.5px words on a sideways tablet are too small; "not at the limit with the pixels", sideways and upright; a little scrolling is fine.
- VolumeBoard: `MIN_PX = 14.9` — the lines are shrunk to fit the window only down to 15px (`kEnd` = last step of KS that keeps it); past that the page
  scrolls. Computers (1440×900, 1728×1000, 2560×1300): still no scrolling.
- The small words, off phones: tabs 13.1px, "Example n of 8" 12.5, bases' names 12.5 and "base" 12 (PyrCarousel's big size on an upright tablet too),
  X Y Z and degrees 13.1, "How it is built" 12.8. Phones as they were.
- ShapeCarousel: when every shape is in sight (Areas of Solids, 5 of 5) no fading at the edges — it took the end of "Example 5 of 5".
- Where the lines still do not fit: 1096.

### 1096 — Volume: on a small tablet held sideways only the lines move (25 Dec)
Julian: "only the text to move, on the small iPads, down to the last row; practical and convenient, not an inconvenience".
- `LinesScroll.tsx` (new): the lines in their own room, from under the tabs down to the sliders; the shape, tabs, sliders and keys stay. They fade at
  the edge past which there is more; a thumb of our own at the right (an iPad hides its own). Other numbers / shape / base = from the top.
  The bases' row (`baseRef`) stands over the first lines and goes up with them, cut at the same edge (transform + clip-path, no re-render).
- VolumeBoard `ft.more`: at `kEnd` and still too high: 1 = the lines closer together, 2 = LinesScroll (`rolls`). The page itself never scrolls on
  1024×768, 1080×810, 1133×744, 1180×820 (all shapes and bases). `rowT` is taken as low as 1px when the bases are over it (row + lift > 180).
- `[data-vo-tight]` (PageStyles.css; board narrower than 1090): the keys under the picture closer, "How it is built:" not shown, so each group is on
  one row = 45–90px more for the lines.
- 1180×820 and wider: keys as before; computers: everything fits, no LinesScroll. Upright tablet and phones: unchanged.

### 1097 — Volume, Areas of Solids: the window as wide as from the Learning key's left edge, 3px higher, the lines on the whole width (25 Dec)
Julian: "raise the window 3px; widen it until it lines up with the Learning button, the same room at the right; the text balanced again so that no
scrolling is needed; computers, laptops, tablets; upright if it can be". (Before, 1094: from the END of Learning on big screens, 34px in on laptops.)
- VolumeBoard `sideW` = panel's width less twice the switch's left edge; `out` = how far the board goes past its frame (negative margins). Computers,
  tablets sideways and upright; phones as they were. `.steps-scroll:has([data-vo-full])` has no scrolling sideways (a part of a px showed a bar).
- 3px: `--k-solids-up` (globals.css), used by useExerciseTop — not by the board's padding (that is measured away).
- `figCol`: with two lines on a row (`pair`) the picture's column is as wide as the picture needs, the lines have the rest (at most .4 for the
  picture); kept while explaining (`mem.col`). `CARDS` 188 (was 236): the lines beside the bases start closer, on small tablets too.
- `more`: 1 two on a row + low triangles ([data-vo-snug]); 2 closer; 3 LinesScroll. `minPx`: 14.9 a finger's screen; 14.3 a computer; 13.5 its
  window under 760px high.
- Measured, all shapes and bases: 1440×780, 1512×830–850, 1728×970, 2560×1290 no scrolling; 1440×720 up to 40px at some pyramids; 1180×820 one
  case 50; 1080×810 / 1024×768 / 1133×744 pyramids still 10–210 (1096's own room). Areas: none.

### 1098 — Volume, Areas of Solids: Julian's Chrome writes at 22px, not 16 (25 Dec)
Seen in his own Chrome (Claude in Chrome): window 2056×1203, root font 22px (Chrome's font size setting). `availableWidth` is counted at 16px, the board's
width in px: it came out 1427px of 2006 — "you narrowed it again". ALWAYS test at 22px too (his real screen), not only at 16.
- `remK.ts` (components/math since 1102): root font / 16. VolumeBoard `R` (1 on phones), `wn` = width at 16px (all the thresholds); `own0`, the row of bases (PyrCarousel `k`), the tabs'
  row (ShapeCarousel `k`: "Example n of 8" was cut at its foot), `CARDS`, `figCol`, `minPx`, the shape's letters (VolSpin) grow by R.
- The picture follows its room to 1px on a computer (was 3: the page could move by 3px after a load).
- In his Chrome: from Learning's left edge, 25px at both sides, no scrolling on any shape or base, words 22.7–24.2px; Areas too.
- Not fixed, seen: /explorer?op=volume opened with no grade in the tab: the row of subjects lies under the keys.

### 1099 — Volume, Areas of Solids: New Numbers no longer makes the window jump (25 Dec)
- After New Numbers the window was drawn ~400px too high and glided down in under a second (the page could be scrolled meanwhile): on a computer and a
  tablet sideways its height is always its room, so the glide is only for upright screens now (`shownH`, `full && fill`).
- Checked with many sets of numbers (New Numbers × every shape × every base): Julian's Chrome 2056×1147 at 22px (12 sets), 1512×850, 1728×970,
  2560×1290 (6–7 sets each): no scrolling at all. Tablets sideways: only the lines, 1180×820 some pyramids up to 159px, 1080×810 cube and all
  pyramids 29–245. Upright tablets: the page scrolls on every shape (picture over the lines), as designed. `minPx` 13.5 under 830px of height.

### 1100 — Volume, Areas of Solids: the whole window 3px higher, nothing in it changed (25 Dec)
Julian: "move all of it up 2.5–3px, there is too little room under it; no change inside; every device but the phone".
- `--k-solids-foot: 3px` (globals.css, 0 on phones; read by `rawPx`, remK.ts): taken from the window's top (useExerciseTop) and kept under it (`T` in
  VolumeBoard, the padding in PageStyles.css). Julian's Chrome: top 200 → 197, height 968 as before, under the 3D steps 6.25 → 9.25px.
- Other sizes: 18px left under the keys, about 9px under the 3D steps, no scrolling. Upright tablets: the top 3px higher too.
- 1099's numbers for upright tablets were taken while the window glided: at rest Cylinder 329px, Pyramid (square) about 760.

### 1101 — Like Terms, Algebraic Fractions, Square Roots: the cards have two ends (25 Dec)
Julian: "no infinite scroll, as we mended it at Volume: at the end it slides a little, shows this is the last, and bounces back".
- `CardCarousel` moves as PyrCarousel now (carouselMove: useSideSwipe, rubber, bounce): first and last stop in the middle, the arrow there grey, one
  swipe / drag = one card however hard, past an end 26px (a finger: up to 38) and back. Dots and side cards are pressed as before.
- `k` = remK off small screens: at 22px the names fit their cards and the icons grow too.
- Checked with the real mouse in Julian's Chrome, all three subjects; phone (touch events), tablets.
- Seen, not touched: BoardShell (these subjects and grade 8's others) takes `availableWidth` for px too — at 22px its window is 1427px of 2006, as
  Volume's was before 1098.

### 1102 — every subject at 22px (Julian's Chrome), and the tabs that lay under the keys (25 Dec)
Julian: "mend what you said must be mended with the pixels and the fonts, and the ones before". 26 of the 28 subjects (not Subtraction, Division) looked at in his Chrome (2056×1203/1147).
- The rule: `availableWidth / availableHeight` are counted at 16px; a board that lays itself out in px multiplies them by `remK()` (components/math/remK.ts).
- `useBoardWidth` (Equal Fractions, Tenths, Ratios, Proportions), PlaceValueBoard, MoneyTimeBoard: in real px now — 1.375 times bigger there, as big a part
  of the page as at 16px. ProbabilityBoard: 16px of side room → rem (a scroll bar lay along its foot).
- BoardShell (grade 8, 13 subjects): `R`, `wn` as Volume's; `look.r` for what a figure counts in px (equation's row, cards, graph letters); the letters'
  upper limits in qdGeo, fmGeo, ivGeo, unGeo, afGeo, rdGeo × remK(). Addition … Fractions, Slope & Lines were right (rem, or measured).
- No grade in the tab (/explorer?op=… opened by hand): every subject's tab stood on a row under the mode switch and the keys, at every font size.
  useRowsPlace moves the switch under the tabs (margin-top on [data-mode-row]), the keys follow; under 87rem wide the 28 tabs do not fit: not shown.
- Volume: counts its height again while the page settles (`again`), for a subject changed by its tab.
- At 16px nothing changed with a grade. Lessons and Testing were not looked at at 22px.

### 1103 — Volume: only the text under the bases' arrows moves, with a bar that stays (25 Dec)
- Asked by Julian (23:52): Pyramid / Cut Pyramid: the bases, the words at the top right, the picture, X/Y/Z and the buttons never move; only what is under the two arrows does. Its bar is always there while there is more: 28px, metal, matt, small holes (`FINE`), the colour of the 3D border; it can be drawn with the mouse.
- `VolumeBoard`: `rise` = the lines beside the bases start in line with "Example n of 8" (`34.5R - 16.8`, fitted at 16px and 22px); "Example" 2px lower (`mt-[9px]`, ShapeCarousel 11 + 24k); these lines 1.5px closer; every line up to the first triangle may stand there ("Their sum" too). `ft.swap`: when the lines must move, Volume goes up right after what the shape is, so it stays still.
- `LinesScroll`: no `c` / `head` any more; the block beside the bases (`data-vo-up`) is outside it.
- Measured: his Chrome 2056x1203 at 22px (Cut Pyramid 6 bases, Pyramid 7) nothing moves; 1440x780 Hexagon frustum and Square pyramid neither; 1180x820 only the Hexagon frustum, 39px.

### 1104 — Volume: V never alone on its row, the bar's hand, tablets held upright (26 Dec)
- `M`: what is before the first "=" goes down with it (`.vo-a`: nowrap in `[data-vo-fill]`, `contents` elsewhere); the lines beside the picture balanced (not the first, which is prose). The first line 1.5px lower.
- The bar: the 3D border's own shades (#9b3a4c ... #3d1520), finer round holes; hover = pointer + darker, held = grabbing + darker still (PageStyles `[data-vo-pipe]`).
- `stack` = a tablet held upright whose window scrolls by itself (OWN_SCROLL): counts as `full`; picture over the lines (two on a row), sliders and keys under them; `figLeast` / `spare` / `textH` decide the picture's height; under 880px (`liftS`) the pyramids' picture stands at the left, the bases at its right. While explaining: as before.
- Measured upright, all 18 shapes/bases: 1032x1280, 924x1366, 820x1180 nothing moves; 768x1024 only the lines, 4–150px. Areas of Solids looked at (Cylinder).
- Bug found (old, every device): a tab that leans back (ShapeCarousel) took no clicks on its upper half: its frame lay in front. Now the frame takes none, only the tab.

### 1105 — Volume on a phone: the lines in a small window with the same bar (26 Dec)
- `cell` (phone upright or sideways, a shape picked, not explaining): the lines in `LinesScroll max={cellH}` (`max`: as high as they are, up to that; at its end the finger moves the page on). Upright: under the picture and its description, 27% of the screen; sideways: at the picture's right, as high as it (two columns). The sliders and the keys under them (`ctrls` stand in one place now for every screen). `[data-vo-cell] .vo-a` keeps "V =" together.
- Explaining: as before (looked at upright, Hexagon frustum). Measured 390x760, 375x640, 360x640, 844x340: nothing wider than its window. Not tried on a real phone.
- Open: a finger on a real phone (does the page go on once the lines are at their end); Areas of Solids on a phone and upright seen only at Cylinder.

### 1106 — Volume: frustums with a top that can be read, every solid held from any point, first positions (26 Dec)
- Asked by Julian (00:36). **To come back to, he said: check Areas of Solids, every shape, on tablets and phones.**
- `topOk` (volGeo): a frustum's top is 1/3 to 0.72 of its base — Learning (`topOf` in `frustaOf`), lessons, tests. 20000 seeds: none outside, biggest 25, 282 cones, 978 pyramids.
- The arrow instead of the hand: the picture stands up behind the row of bases and that row's frame (z-3, full width) took the mouse. With `lift` it takes none; the cards, the arrows and the dots still do. Swept every 9px over all 13 pictures: only what lies under a card or an arrow is not the picture's.
- First positions: `fr` in pyrBases (`frView`) = the frustum's own turn and lines, on every base; other turns too for the parallelogram, pentagon and hexagon pyramids (square, rectangle, rhombus, triangle as he picked them in it. 993). Found by a search: the nearest two edges, faces, lines as far apart as can be, for flat and tall ones; s and e on a face we see.
- `shapePts` of a frustum: its real corners (a square's before): its size, place and shadow are its own.

### 1107 — Volume: every line its colour, the small radius on every frustum, turns again (26 Dec)
- `colOf(word)` (VolSpin): h and the drop as long as it purple, R/R′ orange, r/r′/a-half green, slants s, g blue, edge e and the cube's d yellow, l and D pink; sides white. The same for the line, its word, its right triangle (`lab([...])`) and its row of the sums, on every solid (Areas of Solids, the lessons and the tests draw with it too). Dashed lines thicker (1.9) and brighter; hidden edges 0.88.
- A pyramid frustum by its `l`: R′ drawn on top, parallel to R, towards the same corner; its row, and a step in Explain to Me. (The other kinds had r′ / R′.) Words keep off the solid's edges (`segs`).
- `fr` turned again: h, l, s and the edges beside them apart (rectangle clockwise, pentagon, triangle, the rest a little). Parallelogram pyramid: X 26, Y 13, its front edge almost level; R to the right corner.

### 1108 — Volume: the hexagons and the parallelogram turned a little counter-clockwise, each word by its own line (26 Dec)
- Hexagon frustum X 22, Y -110 (l was 1.6 degrees off a base edge, now 14); hexagon pyramid X 30, Y -139 (h 7 degrees off the front edge, 3.7 before); parallelogram pyramid Y 21. The rest as it was (Julian).
- `put` (VolSpin): a word on another line, or nearer to another line than to its own, hardly ever wins; a thin grey line of the base (`faint`) counts less than an edge; more places along the line.

### 1109 — Volume, Cut Pyramid: no point falls on an edge, for any New Numbers (26 Dec)
- Julian: the foot of the first height (the drop from M′, not the one between the centres) stood on an edge, and it was not clear which line it was on. Measured: with the kind r − r′ it fell exactly on an edge on five of the six bases for some numbers.
- `frTurn.ts`: `frScore` = the worst of all distances (every point to every line it is not on, the inside lines and the edges between them, slivers of faces), 1 = clear; `frTurn` = the nearest turn to the one picked for the base (`fr`) that is clear, and which of the equal sides / corners the lines go to — on a face we see. Kept by numbers (`kept`), 12 ms the first time.
- All 4374 shapes New Numbers can give: worst 0.85 (a foot at least 4% of the picture from an edge); on the board at 1440x900, 24 of them: 24 px at least. The six kinds of pyramid (not cut): O and M are 5.7% or more away, left as they were.
- Lessons and tests too (`FrFig` gives its numbers).

### 1110 — Volume, frustums: the two heights look parallel (26 Dec)
- Julian: the second height (the drop) seemed to lean towards the centre; "check by calculation". Right: perspective. In his Chrome, Hexagon: 7 px in 307; 1.2 to 2.4 degrees over all bases.
- `FR_DIST = 9000` (frTurn.ts, used by VolSpin for t 5 and 6; the other solids keep 1400): 0.2 to 0.4 degrees, 0.5 to 2.2 px measured on all bases and on the cone frustum. Every point stays where it belongs (the foot was not moved by hand).
- `frScore`: with R − R′ the two heights farther apart (0.12), R longer (0.32): the hexagon went to its front corner for some numbers. All 4374 shapes again: worst 0.79 (rhombus, 9 shapes), the rest 0.88 and up.

### 1111 — Volume, frustums: exactly parallel (26 Dec)
- Julian still saw them not parallel. `FR_DIST = 1e6`: no perspective at all on the frustums; the two heights are 0.002 degrees apart at most in his Chrome (six bases, the cone), and stay parallel when turned by hand. 4374 shapes again: worst 0.79.

### 1112 — Volume: where every number comes from, and its value on the picture (26 Dec)
Julian: "6 · 27.7 — where does 27.7 come from? The small base's side, the distances from the centre are not shown; write them on the figure once worked out; across the board."
- Rows (`baseRows`, `topSay` in VolumeBoard.tsx): r, R, c, one triangle, the top's sides, the quarter; cone, sphere, box: their numbers written out. "≈" where rounded; sums and the volume follow the rounded numbers shown.
- Picture (VolSpin `vals`): values by r, r′, R, R′, s, e, l, D, d, g, c; the top's side (a′, b′); one triangle lit on a pentagon / hexagon; the rhombus frustum shows its diagonals (before: "a = 14" on a side, wrong).
- Explain to Me: draw the line, work it out, then its value appears (all 18 shapes run to the end).
- Scroll measured: none at 2056×1203 (22px), 1440×900, 1440×780, 820×1180; 1180×820 only the text at the pentagon / hexagon frustum (79–90 px); 768×1024 only the text (up to 248 px); phone: text window as before.
- Not checked: a phone held sideways, a real phone or tablet; Explain to Me was run with the sound off.
- Left as is: r′ sometimes stands a little above the top (else it would lie on an edge); the pentagon's r is given.

### 1113 — Volume: Lessons and Testing as the board (26 Dec)
Julian: "go on with that, and make sure it is uniform and right everywhere."
- All 14 lessons (Learn, Show me) and the test's kinds: every number has its row — the regular base from one triangle, r and r′, R − r, the squares inside a frustum's bracket, 3 · V for a cone's height, r³; "V = 1/3 · …" as on the board (before: "… / 3"); π put in as 3.14.
- Pictures: only the lines the page speaks of (before: R, e, d, D with no word about them); the values come once the page is said; the PDF has them too.
- The frustum's small area is B′ on the board, in the lessons and the tests: "b" was also the side of a rectangle or a triangle.
- `frbase`: the answer now follows the rounded sum that is written (two decimals), the question says "to one decimal".
- voice.ts: "′" is said "prime".
- Seen: every page at 1440×900; the longest ones also at 2056×1203 (22px), 820×1180, 390×760, 844×390; Try it, a Pro test, the PDF's pages. Not listened to with the voice on.

### 1114 — Volume, Areas of Solids, phone and tablet upright: the page moves from the figure's right edge (26 Dec)
Julian: the finger slips off the metal bar onto the figure, it turns and the page stops; "a layer twice as wide as the bar, not seen".
- `FigStrip` (PageScrollHint.tsx): 24 px (`FIG_STRIP`), unseen, over the figure's right edge, as high as it, `touch-action: pan-y`, only on a finger's screen (`pointer-coarse`). In VolumeBoard's figure box when `tall && !liftS` (not where the bases stand at the figure's right). A turn begun beside it and ended over it goes on.
- Measured from the screen's right edge: phone 390 px 33 → 57 px, tablet 820 px 28 → 52 px. Phone sideways, tablet sideways, computer: no strip, nothing changed. Lessons: 49–55 px free already, left as they were.
- Areas of Solids: the yellow end dots came 0.6 s behind a shape turned by hand → they go with it (`marksOf(…, !show || !still)`).
- To feel on a real phone: the page's move under the finger (here only what lies under each point, and the turning, were tried).

### 1115 — Areas of Solids: as Volume, on every size; its lessons and tests too (26 Dec)
Julian: "go on with Areas of Solids, and be sure it comes out well on all devices."
- Board: s with its value on the solid; every row with its numbers (2 · π · 6, π · 6², h² + r² = 15² + 20²); the pyramid: a/2 in its own row.
- Net: each piece says what it comes to under its formula (`v`, `m` on a label: solNets.ts; drawn in VolSpin only with `vals`): two lines, one line on a low rectangle, only the formula where there is no room. "h = 10" no longer touches the rectangle (`end`).
- Explain to Me: the value of s, of each piece, once worked out (the 5 shapes run to the end, sound off).
- Lessons, Show me, tests: a row for every number, fractions drawn, π = 3.14; `ArFig known` = values once the page is said. WorkText: "{a · s / 2}" a fraction among other terms.
- Tests of Volume and Areas: once answered, the working of EVERY step is written (`ProbQ.allWork`), before only the last ("65π + 25π" out of nowhere). The net opens in the answer (it stayed closed: the picture kept the question's state).
- Seen: 390×760, 820×1180, 768×1024, 1180×820, 844×390, 1440×900, 1440×780, his Chrome 2056×1203 (22px). No scroll but on a phone (upright: page and text window; sideways: page, text up to 63 px).
- To look at again, Julian will say: on a phone, the net of a tall thin pyramid — "a·s/2" is as wide as its triangle and touches the edges.

### 1116 — every test ends as Addition's, with the ring; the PDF says how it went (26 Dec)
Julian: the end of every test as at Addition (green / red squares, a click shows the question, the answer, the right one, the ring), with Volume's keys (New test, Again, Export PDF); in the PDF every question with its picture, ✓ / ✗, why, and how the test ended.
- Before: only the 5 column tests had the ring; the other 23 subjects had a line of words and a list.
- `ProbDone.tsx` (all question tests): score, `QSquares`, the picture, the words, `DoneKeys`, `ResultChart`. From 1024px wide: picture, keys, ring in one column (34rem), the words beside them (nothing moves, the ring always seen); narrower: one under the other. `Fits` = a long line made smaller, never cut. The solved picture only when it is the same drawing (`sameKind`), else the question's.
- `DoneParts.tsx`: `QSquares`, `DoneKeys` — TestDone uses them too: Retake is now Again (green), after New test; it still repeats the same questions; at the question tests Again makes new ones (as before).
- No answer = its own mark: a dashed red square, a dark red slice (`blank`), "No answer".
- `ResultChart`: turned metal (brushed rings, two soft lights, a groove between slices, numbers sunk in); one colour only → no number on it. `pdf` = sizes in px.
- `testEnding.ts` `endingOf`: Test completed normally / Ended early by the user / The time ran out — on the results, in each PDF page's head and in its first band.
- `TestPdf.tsx`: one card a question (asked, picture, answer, right one, why with its working); "How to solve the ones you missed" is gone (each why is in its card). Column tests: which digit is wrong, by how much, a check for division, the common denominator (`whyOff`, TestDone).
- `drawn.tsx`: an answer's roots and fractions drawn ("(√5 + 1)/4", "7/2x"), also on the test's keys (they had a slash).
- The question on the screen, answered but « Next » not pressed, now counts at Stop test; a test picked up again keeps the answers given (`givens`).
- Seen: 23 subjects × 4 levels at 1440×900, Medium and Pro at 390×844; Volume also 820×1180, 1180×820, 844×390, 2056×1203 (22px); the PDF pages of 27 subjects laid out (not Subtraction); one PDF really made (Functions).

### 1117 — every exported PDF has our brand at its head (26 Dec)
Julian: "Math Explorer", metal, 3D, with its red feet, on one line; then Middle School, 8th grade, Volume, Test, Beginner, each in its colour; on the right Test results, the test's type, how it ended. On ALL the exports.
- `PdfHead.tsx` on each page of the lessons' PDF (one, all, Answers) and of a test's results: a dark plate (74 px + 12), because on white the app's light colours can't be read. `Brand` = SiteMark's metal, its styles inline (site.css isn't loaded in the app). `crumbsOf` = school, grade, subject (OPERATIONS' colour), then Test › level, or Lessons. Any new export must use it.
- `HEAD` lives in PdfHead now (was 40, now 86): a page has 46 px less for its cards.
- PdfStampFoot is as it was: "— 1 —" in the page's middle AND "Page 1 of 5" under the QR code. Claude had taken the middle one out by mistake (Julian had spoken of a "1/4" in the corner): it stays, it is how he finds a page.
- Seen: tests of Volume and Union & Intersection; all the lessons of Systems, Tenths, Quadratic, Union & Intersection; one PDF really made (Volume).
- The "2/4" Julian saw in the bottom right corner of a PDF on his phone is not in the file (checked: the pages' pictures and words): most likely his phone's PDF reader writes it over the page. Nothing to change here.
- To try, Julian: a new test PDF and a lesson PDF made on his phone.

### 1118 — the exported files' names: MathExplorer first, the subject in short, the second a test ended (26 Dec)
Julian: the name begins with MathExplorer (one word), then the grade and the subject shortened; the same test taken twice gives two files, to compare them: the date (the month a number) and the time it ended, 24 hours, with the seconds.
- `pdf/pdfName.ts` makes them all: `MathExplorer-G8-Vol-Test-Beginner-12-26-26_13-58-07.pdf`, `MathExplorer-G8-Vol-Lesson-03-<Title>.pdf`, `MathExplorer-G8-Vol-All-Lessons.pdf`. A new subject: add its short name to `SHORT` (else its whole name is used).
- month-day-year (Julian's order; sorted by name they are in order within a year). The end of the test, not of the export: the same test exported again has the same name (the browser adds "(1)").

### 1119 — Home, Learn · Explain · Explore: the open window turns into the next one (26 Dec)
Julian: on his phone, going from one word to another flashed; on a computer the window on show vanished at once, then the animation came. It must turn into the next one, with the same animation.
- Cause: the open window faded away (with a blur), was taken out, and a new one was built: for about half a second only the emblem behind showed, bright, between the halves — the flash. Made again without his phone (Home bundled in Claude's workspace, Chrome with the phone's memory, frames recorded): the card's ground missing on 55% of it; now never.
- GradeChips: ONE window all along (`gen` = its key; `open` = the word asked, `face` = the words in it). Going to another word (`swapTo`) it stays opaque; the new one's halves (copies `dress`ed with the new words) close over it; covered, it takes the new words (`turn`, flushSync), then the halves go. From 768 px its words fade meanwhile; not on a phone (a layer more).
- Memory (R14): the copies don't scroll any more (`dress`: overflow clip, no mask) — each was two layers as big as the window. Without that, the opaque window ran past the phone's limit (out of memory 1–4 times a press); with it 0, as before the change.
- Pressed while one is coming: kept (`next`), the one under way hurried (`hurry`), then done; a click outside the same. Before, the halves vanished.
- The first opening (none open) and the closing: as they were.
- Test: a press with another window open must be tried too, not only the first one (claude-tools/phone-tiles.cjs presses once).
- Seen: phone 412×860 and 844×390, tablet 820×1180, computer 1440×900. At the start, while the new halves are still almost see-through, the test still finds a few small pieces drawn late (not to be seen in the recorded frames).
- TO CONFIRM by Julian on his phone (upright; also pressing fast). If it still flashes: read R14 and R1 first, then lighten the first 0.3 s.

### 1120 — Home, Learn · Explain · Explore: the open window goes in 125 ms, the 3D halves are seen again (26 Dec)
Julian, after 1119: on a computer the open window went too slowly and hid the 3D of the halves; on his phone it still flashed — he thought it was the shade the pressed button gets. He was right about it.
- This replaces, in 1119, "stays opaque" and "covered, it takes the new words": the window on show now fades (opacity only) in 125 ms (`AWAY`), takes the new words unseen (`turn`), and the halves come over the background, as at the first opening. They start with the press (their slow start: 1121), so there is no empty moment between the two (waiting for the window to be gone made one: the emblem alone, bright — looked like a flash itself).
- Cause found on the phone (Home in Claude's workspace, layers counted after a press): the pressed button's shade and move (transitions) broke the chips + window layer into about 10, then built it again 0.35 s later, just as the halves came. Now: the chips' row has its own small layer (will-change: transform), and below 48rem / 37.5rem high the press shows at once (site.css: `.site-tab-move`, `.site-grade-f`: no transition).
- The halves stay 260 ms (were 75) over the finished window: the last piece a phone draws late falls under them. Measured with the phone's memory: out of memory 0; the late pieces (0–2 a press) come before the halves go, apart from one at the very start.
- Seen: phone 412×860 and 844×390, tablet 820×1180, computer 1440×900; three fast presses (the last one wins); a click outside half-way (closes).
- TO CONFIRM by Julian on his phone.

### 1121 — Home, Learn · Explain · Explore: the halves start slowly, then go on at their speed (26 Dec)
Julian first asked for a pause before the halves (tried: 250 ms, the background alone meanwhile), then instead: no pause, but a slower start — they appear smoothly, then go on with their animation.
- GradeChips: no delay any more (1120's 50 ms gone too). `eased(t)`: over `SLOW` = 500 ms the halves gather their usual speed from standing still, then the movement is exactly the one before; the whole takes 250 ms longer. The group shows softly over `SOFT` = 350 ms, everywhere and at the first opening too (before: 150 / 300, and at once on a computer's first opening). The computer's edge is sampled with the same frames now.
- From one window to another the halves show while the old one goes: no empty moment.
- Fast presses: the fade is hurried with the halves. Phone's memory: out of memory 0; one small piece late at the very start or under the halves at the end, as in 1120.

### 1122 — Export PDF: something moves while the pages are counted (26 Dec)
Julian: Export PDF off and a still "…" for about 4 s (Volume, all 14 lessons, 59 pages): nobody knows what is happening. Dots like ping-pong, a short one for a few pages too; the number and the key when the pages are ready.
- `pdf/PdfCount.tsx`, in both windows (lessons, test results): "Working on pages" over five small dots close together; a metallic white light goes through them, one to the next (each glows, 7% bigger, then goes out), and bounces back and forth (globals.css `.mx-pdf-dots`, `--step` 0.12 s, `mxPdfLight`; opacity and transform only). Ready: "Total pages", the number, "Format A4" come softly from above one after another (`mxPdfFall`), Export PDF lights up. The two lie one over the other, so nothing in the window moves. `usePagesShown`: one way of the light at least (`COUNT_MS` 480 = 4 steps) — one lesson takes about that anyway. (Tried first: three dots growing small → biggest, there and back: Julian wanted this instead.)
- The still "…" was not all: PdfDoc made every card, then every page, in one go, and the browser stood still 1.8 + 1.4 + 1.3 s (no animation, no Cancel). Now a few at a time (`upto`, `go`, about `BUSY_MS` = 40 ms a go; ItemView and PageView are `memo`): the longest stop is 0.25–0.4 s, all of it 3.6–4.4 s instead of 5 (Julian's dev server), Cancel answers meanwhile. The count is told only once the last page is drawn and none runs over its foot.
- Measuring in the built-in browser while its pane is hidden: requestAnimationFrame comes once a second (false "gaps" of 1000 ms); use a MessageChannel beat.
- Seen: Volume, all lessons and one lesson (exported to the end, the file not saved), a test's results, All / Missed; 1440×900, 844×390, 390, 380, 360 and 320 wide (under 380: "Working / on pages" on two lines, clear of Cancel).

### 1123 — Learning · Lessons · Testing: a hover (26 Dec)
Julian: the switch had none; the colour a little darker under the mouse, also as it moves.
- `SlideToggle` (ModeToggle.tsx) takes `hovers`, one very dark colour a part; only `ModeToggle` gives them. ui/keys.css `.mx-seg`: over the chosen part its knob is 20% darker (a shade over it, not a filter), at once as another part is pressed, so also while it slides over; over another part, a box of its own colour, very dark, its word a little lighter so it reads. Not on a touch screen.
- This goes, for this switch, over "no hover on the option already chosen" (17 Dec), which stays for Colour | Grey. The other switches (Autoplay | Step by step …) have no hover still: not asked.

### 1124 — Export PDF, "Working on pages": sheets flying onto a pile, instead of the five dots (26 Dec)
Julian: a small page, detailed (its corner folded, written on), a little turned in 3D, goes from left to right in an arc as it grows; there the pages gather without growing, one or two seen only by their edge as in a book, then they go out to the right. For every PDF export (lessons, tests): one component.
- `pdf/PdfCount.tsx` `Sheet` (SVG in a span), `Pages`; globals.css `.mx-pdf-fly`: `--beat` 0.62 s from one landing to the next (0.5 at first; Julian: 12% slower, then 10% more), `--go`, `--edge`, `--out`. (Julian, then: fluid, no jerk, no stop, as quick; the next one starts as this one lands, a little cushioned on the pile.) A flight = 1.5 beats, one damped spring written out in 48 small steps (`mxPdfArc`); two sheets take turns. The pile = three sheets in a fixed order; in each beat each glides to the next one's place while the new one comes, and starts again as that one becomes the top (`mxPdfPile`, `mxPdfOut`). 1.5 beats and not more: the flying one must be of the pile before the next is over it, or that one passes under it. Opacity and transform only.
- `COUNT_MS` 1300 (two sheets land): a second at least, for 3–5 pages too (Julian: else it is over before it is seen).
- The words go out (0.14 s) before "Total pages" comes, so the two are never read one over the other.
- Seen (frames stopped, not in motion): 1440×900, 844×390, 390 and 320 wide; all lessons, one lesson, a test. The bar while the file itself is made ("Exporting page 3 of 6…") is as it was.

### 1125 — Every exported PDF begins with a page of contents (26 Dec)
Julian: on every export our brand as a banner (the h and the p with their red foot), what it is (8th grade, Volume, Lessons), then a table of contents: what is in it, how many pages each, at which page.
- `pdf/PdfContents.tsx`, page 1 of all of them: the plate (`Brand size={66}` — PdfHead's own, now with a size), school, "8th grade · Volume · Lessons", the lesson's name or "Test results", then the rows; the foot as on the other pages. The rows share the room: always one page (15 lessons at most today).
- The rows come from the pages as laid out (`contentsOf` in ExportPdf and in TestPdf), so the numbers are always the real ones: all lessons = each lesson (Basic / Advanced) and Answers; one lesson = Learn, Show me, Try it, Answers (two parts can share a page: their page counts can add up to one more); a test = the result, every question (right / not right / no answer), the last results.
- Everything after it is one page further: "Total pages", "Page n of N" and the bar count it. The window's list says "A first page with the contents".
- A new kind of export must begin with it too.
- Seen, the pictures inside the PDF itself: Volume lesson 1, a test of Union & Intersection; laid out: all of Volume (60 pages, every number checked against the pages).

### 1126 — In the PDF, a click on a row of the contents jumps to its page (26 Dec)
Julian: in the finished PDF the hand shows over a row and a click goes to that page.
- A row has `data-pdf-to` (the page's number); `pageLinks` (ExportPdf) reads their boxes, `PdfPage.links`; `lib/pdfWrite.ts` writes them as PDF links (/Annot /Link, /Dest the page's top, the reader's zoom kept). The whole row is the link. Anything on any page with `data-pdf-to` becomes one.
- Checked: the boxes and pages in a PDF really made (Volume, lesson 1); pdfWrite's file with qpdf and pypdf, and clicked in pdf.js (Firefox's reader). TO CONFIRM by Julian: Preview / Chrome, his phone's reader (some small readers inside other apps don't follow links).

### 1127 — PDF: the foot, calmer pulses, links as actions (26 Dec)
Julian: the grey line 3–4 px higher ("Visit us at:" too near it), the text over the middle of the QR code, the line a few px longer; the pulses of the export too quick at first; on his phone (opened with Google) a row of the contents doesn't jump.
- `PdfStamp.tsx`: at 11 px it WAS centred; his Chrome's minimum font (18 px) made the two texts wider than the QR code and they grew to the left only. Now centred at any size; the line 4 px higher (`LIFT`), its ends as far as the widest text needs (3 px, up to `OUT` 10), and the QR code moves in from the corner by the rest. Check any change of the PDF at 11 AND at 18 px (a <style> with `font-size: 18px !important` on `.mx-pdf [class*="text-[11px]"]`).
- `PdfProgress.tsx`: one bullet at a time; the first once two pages are made and the bar is at 8% at least; 0.6–1 s each (`flight`, by the way it goes), a rest between; the next takes all the pages made meanwhile. The bar reaches its end, then the file is saved (`onFull`, `FULL_MS` at most). An export of 4 pages at most (`barReady`): one pulse only, straight to the end once they are made, 1.3 s with its landing — Julian wanted a short one noticed (he said 600–700 ms at least); with two pulses it was 2.4 s.
- `pdfWrite.ts`: a link is `/A << /S /GoTo >>` now (was `/Dest`): the same for the readers that worked, a chance more for the others. Google's own viewers (Drive's preview, its apps on Android and iOS) are known not to follow links inside a document (pdfa.org, "Google's PDF Preview fails"): nothing in the file can force them. TO CONFIRM by Julian: the new PDF on his phone, in Google's viewer and in Adobe Acrobat Reader.
- The pages of answers said "Exporting lesson 9 of 14…": "Exporting the answers…" now.

### 1128 — PDF: room around the grey line of the foot (26 Dec)
Julian: on the contents the line under "Answers" lay right on the foot's grey line; about 5 px clear above and under it, on every page of every export.
- `PdfStamp.tsx` `AIR` = 6 px clear above the line; `FOOT_ROOM` (it and the line's lift) is kept by `pageOver` (every page) and by `PdfContents`. Under the line: 13 px at 11 px letters, 6.5 at his 18 px.
- A fraction in a row of the contents is scaled to fit between the row's lines (his big minimum font).
- "Exported on 26 Dec 2026, 18:39:12 …" is on the foot of every page since it. 989: he asked, saw it is there, fine.
- The line under the last row of the contents stays (offered to take it out; Julian: good enough).

### 1129 — PDF: the words of the foot much smaller (26 Dec)
Julian: the foot's words were as big as the lesson's own explanation; the page's room stays as it is. Three samples shown (−40 / −50 / −60%); chosen: the middle one.
- `PdfStamp.tsx` `SIZE`: the words, "Visit us at:" and "Page n of N" 9 px (he saw 18), the QR code 63 (−15%), the page's number in the middle 14.2 with its dashes (−25% of the samples' first size). The foot's height (115) is unchanged.
- They were 11 px in the code, 18 in his PDF: his Chrome's minimum font size. The foot is laid out `K` = 4 times bigger and drawn at 1/4 (`pdf/Fixed.tsx`: every size inside goes through `px()`), so a minimum font size can't reach it and it is the same from every browser. The way to do it for any small text of the PDF that must keep its size.

### 1130 — PDF: the head of the pages and the banner, the same repair (26 Dec)
The same minimum font size had swollen the head's words: at the right "Lesson 1 · What volume is" broke on more lines and touched the plate's edges; on the first page "7 pages" was nearly on the banner's edge.
- `PdfHead` and the banner of `PdfContents` are in `Fixed` now (`Brand` takes `size` and `k`). Their sizes are those written in the code: 9.5 px free over and under the words of every head.
- Left as they are at his 18 px: the words of the lessons, the rows of the contents (they read well, the cards are measured with them).
- Seen with 18 px letters: all 9 lessons and a test of Union & Intersection (the longest name), the pictures inside the PDF.

### 1131 — PDF: the foot 4 px lower; the bar and its percent together (26 Dec)
Julian: the grey line, "Visit us at:", the QR code and the words 4 px lower, all together; and "100%" was there before the bar was at its end — the two in sync, on every export.
- `PdfStamp.tsx`: `LIFT` 0 (was 4), `TOP` 13 (was 9): everything of the foot moved by the same 4 px; `AIR` over the line stays.
- `PdfProgress.tsx`: the number is written by the bar itself, frame by frame, from where its colour ends (before: from the pages made, which the calm bullets follow later); the colour grows with the bullet's head. The words under it ("Exporting page 3 of 6…") are still the page being made; "Saving…" only once the bar is full.
- Measured every 8 ms: the number and the bar never more than 0.5% apart (the rounding), 100 in the same moment; a lesson and a test.

### 1132 — PDF: the foot 4 px lower still (26 Dec)
Julian: the grey line and everything under it, the page's number too, 4 px more. `PdfStamp.tsx` `DOWN` = 4 (it was `LIFT`): one number moves the whole foot; the foot's height (115) and the cards' room are unchanged. Then the number in the middle alone ("— 2 —") 3 px lower than "Page 2 of 7" (shown both ways, he chose this one).

### 1133 — PDF, the contents: the grey words of the rows a little smaller (26 Dec)
Julian: only what is not highlighted ("How much a shape holds", "5 pages") a little smaller; the rows, the names and the page as they are.
- `PdfContents.tsx`: the table is in `Fixed` too now. `NAME` 18 (the names, the pages' numbers, the groups: as big as he saw them, now from every browser), `ABOUT` 15 for the grey words (13.5 shown too; Julian chose 15, to try). The rows' height doesn't depend on them (37.5 px at Volume, all lessons, before and after).
