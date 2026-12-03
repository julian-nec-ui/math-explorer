# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 3 Dec 2026, after iteration 346) <<<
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
  - Voice only (it. 344): voice.ts useVoiceOnly / setVoiceOnly (localStorage `math-explorer-voice-only`), VoiceControls
    `words` (the Aa button) and VoiceOnly (speaker + Say it again) — used by the balloons of Learn, Show me (TestDemo, also
    in Testing) and Try it.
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
  - `components/math/` — the Learning boards, SevenSeg, shared.tsx, …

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
- https://claude.ai/artifact/PC7xyUKBvgMZVzLvdQwmYK (since it. 335: the old slug 4a8cc00b… / ACw4… can't be read from new
  sessions; publish with the Artifact tool to this URL; last version after iteration 346: 1796317568-384f)
- Left: a tree of the files changed in this iteration. Right: a GitHub-style diff against the previous iteration,
  and the real app below. The older slugs in notes/history-*.md are no longer used.


### 8. Where the rest of the notes are (since it. 340)
- **This file** stays short (aim: under ~400 lines): rules, map, pipeline, current state, decisions, open items, and the
  journal of the LAST 5 iterations only.
- `notes/reference.md` — how things work, by topic (Testing mode, Show me how, saving tests, Learning boards, drums,
  steps window, Prev/Next, phone layouts, …). Grep it when you work on one of these parts.
- `notes/history-to-301.md`, `notes/history-302-334.md`, then `notes/history-335-364.md` (filling up) — the old journal, unchanged.
  Open only to find why something was decided.
- **Rotation, at every iteration:** add the new entry at the bottom of the Journal (5–8 lines); when the Journal has
  more than 5 entries, move the oldest to the current `notes/history-*.md` (start a new file every ~30 iterations).
  Before moving it, copy what still counts into the map (§2), the Decisions or notes/reference.md.
- Learning mode (Explain to Me) and the Testing / Show me how specs that were §6 / §8 are in notes/reference.md.

## Decisions (still valid — don't change without being asked)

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
- Numărarea animată (Julian, 3 Dec, propusă și acceptată în principiu): la „Units and tens” zecile aprinse pe rând în
  roșu cu 1, 2, 3… deasupra (prima bară: cele 10 pătrățele unul câte unul, în pas cu „one ten is 10 units”), unitățile la
  fel, cifra din număr aprinsă la sfârșit; apoi la fel la bulinele de la adunare / scădere, grupurile de la înmulțire,
  cutiile de la împărțire. Întrebat: întâi doar „Units and tens”, ca să aprobe ritmul? (fără răspuns încă)
- Voice only (it. 344) is in Lessons (Learn, Show me, Try it) and Testing's Show me how; NOT yet in Learning's Explain to
  Me balloon (ExplainBalloon) and the How to use tours — the next step (Julian agreed: Lessons first, then the rest).

- Learning la 1456×828 și 1280×900: banda Explain to Me / New Numbers / Stop nu încape în antet, coboară în coloană și
  iese puțin sub panou (pagina derulează ~100px). Exista dinainte; Julian n-a răspuns încă dacă s-o reparăm.
- Lecțiile au Learn + Show me + Try it la toate cele 5 operații (Try it pentru împărțire / fracții în it. 339), și How to
  use. Rămase: Try it pentru × 2 cifre (m6, m7) și Show me / Try it pentru zecimale și minus la înmulțire (m8, m9: doar
  Learn) — testul nu le are încă. În landscape pe telefon, la fracții rândurile de lucru (numitorul comun, amplificările)
  stau sub ecuație și se derulează în cadru (căsuța de răspuns și tastatura rămân la vedere).
- Tabelul de referință cu dimensiunile pe cele 9 ecrane (T.snap) — început în it. 330, nefinalizat (Julian a cerut
  viteză); azi T.frames / T.anim acoperă același lucru.
- Unelte copiate în proiect (cloud-ul se pierde între sesiuni): claude-tools/split.py (împărțirea automată a unui
  fișier mare: `python3 split.py <fișier> <dir> <assign.json>`), claude-tools/perf.py (viteză), claude-tools/build.js
  (acceptă și importurile lazy, it. 333).

## Journal — the last 5 iterations (older ones: notes/history-*.md)

### Iterația 342 — cardurile din Lessons mai înalte, mai aerisite (Julian; toate operațiile)
- Lessons.tsx `Card`: lățimea neschimbată; sus cercul + titlul (neatinse) și subtitlul cu 3px mai jos (gap 0.4rem);
  etichetele (Learn / Show me / Try it / Start here) pe rândul lor, jos (mt-auto, pt-3.5), de la marginea stângă a
  cercului; PILL: 0.7rem (era 0.62), px 0.45rem, py 0.18rem, colț 0.3rem (era rotunjit complet), gap 4px.
- Aceeași înălțime: grila are auto-rows-fr (pe secțiune), iar unde două coloane sunt înguste (`@container`, grila sub
  32rem, de la sm: tabletă portrait, telefon landscape) min-h 9.8rem, ca Basic și Advanced să fie la fel.
- Măsurat la toate 5 operațiile: 1456×828 și 1180×820 toate 99px; 390×844 toate 99px (lățime 325); 820×1180 și 844×390
  toate 157px (acolo titlul și etichetele trec pe două rânduri — lățimea nu s-a schimbat). (Înălțimile s-au schimbat în it. 343.) Turul găsește la fel „Start
  here” (.bg-violet-500).

### Iterația 343 — Learn / Show me / Try it pe card sunt butoane (Julian: „copilul e tentat să apese pe ele”)
- Lessons.tsx `Card`: cardul e un div role="button" (un buton nu poate conține butoane), tot el deschide lecția la Learn
  (click, Enter, Space). Learn / Show me / Try it sunt `<button data-lesson-go="learn|show|try">` → ls.openLesson(i, at),
  direct la partea aceea (stopPropagation).
- Aspect: PILL 0.74rem, px 0.6rem, py 0.32rem, colț 0.3rem; fond în gradient închis, umbră dedesubt (0 2px 0) și umbră
  moale; hover: marginea violet (nefăcut) sau verde deschis (făcut) + strălucire, brightness 1.25; apăsat: coboară 2px,
  umbra devine interioară.
- Start here nu mai e în rând: o etichetă pe marginea de sus a cardului, dreapta (absolute, -top 0.5rem), ca cele trei
  butoane să încapă pe un rând; grila are gap-y-3 (era 2) ca eticheta să nu atingă cardul de deasupra.
- Înălțimi (toate 5 operațiile): 1456×828, 1180×820, 390×844 toate 104px; 820×1180 și 844×390 toate 170px (min-h
  10.6rem acolo; butoanele trec pe două rânduri). Nimic nu iese din card.
- Turul How to use (oprirea cu etichetele): textul spune acum că sunt butoane care duc direct la partea respectivă (la
  toate operațiile). Back to Lessons din Show me / Try it întreabă „Leave this lesson?” — ca înainte.
- Verificat: Try it pe lecția 3 (scădere, click real) → Try it deschis; Show me pe lecția 5 → Show me; cardul lecției 2 →
  Learn; hover: marginea violet + brightness 1.25.

### Iterația 344 — „Voice only”: cuvintele din balon ascunse, doar vocea (Julian: copiii de clasa 1 citesc greu)
- Implicit ca înainte: voce + text. Butonul nou **Aa** lângă 🔊 ▾ în balon („Voice only” / „Show the words”) ascunde
  cuvintele; setarea e una pentru toată aplicația, ținută minte (localStorage `math-explorer-voice-only`). Apăsat cu
  vocea oprită, pornește și vocea. Cu vocea oprită, cuvintele revin mereu (copilul nu rămâne fără explicație).
- În locul cuvintelor (VoiceOnly, VoiceControls.tsx): un difuzor ale cărui unde pulsează și un inel care se lărgește cât
  vorbește (useVoiceProg: cheia balonului, w < Infinity), și butonul **Say it again** (spune din nou textul balonului).
  În Try it, la răspuns, apare și ✗ roșu / ✓ verde lângă difuzor; tabla, căsuța luminată și scuturatul rămân.
- Unde: Learn (Lessons.tsx), Show me (TestDemo.tsx — deci și Show me how din Testing; fără rândul „↳ The 1 came from”),
  Try it (TryIt.tsx). Baloanele au sm:pr-[6.4rem] (era 4.6) pentru cele trei butoane. PageStyles: voiceWave, voiceRing.
- Încă NU: balonul din Learning (Explain to Me) și turul How to use — pasul următor.
- Verificat: click real pe Aa → balonul arată difuzorul + Say it again; Say it again → inelul apare cât vorbește, apoi
  dispare; Show me merge mai departe singur (pașii avansează); Try it greșit → ✗ + Say it again; 🔊 oprit → textul revine,
  pornit → iar doar voce. Capturi: 1456×828, 390×844, 844×390 (totul la vedere), 820×1180.

### Iterația 345 — meniul vocilor se poate derula; vocile care nu merg nu mai apar (Julian)
- VoiceControls: meniul se închidea la orice „scroll” (ascultător pe window, în captură) — și la derularea lui însuși.
  Acum un scroll din interiorul meniului nu-l mai închide (derularea paginii, resize, click în afară îl închid ca înainte).
- Vocile dispozitivului: la alegere, vocea e încercată întâi, în tăcere („.”, volum 0, onstart în 3 s). Dacă nu pornește,
  e scoasă din listă pentru totdeauna (localStorage `math-explorer-voice-bad`), apare 3.5 s „… isn't available on this
  device”, iar vocea rămâne cea de dinainte. Vocile naturale (Kokoro) nu mai apar deloc dacă încărcarea lor a eșuat (înainte:
  „— could not load” și lista întreagă).
- Verificat (1456×828 și 390×844): meniul deschis, derulat cu rotița (Sandy… Rishi) — rămâne deschis; Daniel ales → încercat,
  merge, meniul se închide. O voce care chiar nu merge n-am avut de unde încerca (pe Mac-ul lui Julian toate pornesc).
  Vocea lui Julian pusă înapoi pe Michael (kokoro:am_michael) după test.

### Iterația 346 — „interzis” în roșu pe butoanele balonului (Julian)
- Aa (Voice only pornit): linia care taie e roșie (#ff4d4d, 1.8px; era culoarea butonului), litere gri deschis (înainte
  galben). 🔊 oprit: X-ul e roșu (#ff4d4d, 1.7px) — în VoiceControls și în balonul din Learning (ExplainBalloon).
- Verificat (390×844, captură mărită): Aa tăiat cu roșu cu Voice only; difuzor cu X roșu cu vocea oprită.

