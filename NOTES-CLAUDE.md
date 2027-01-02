# Notes for Claude: math-explorer

Read this file first in a new conversation. It replaces the long history of the earlier ones.

## >>> START HERE — current state, all rules, how to resume (updated 2 Jan 2027, after iteration 1256) <<<
This file is the truth. If notes/reference.md or notes/history-*.md contradict it, this file wins (§8 says what is
where). The newest entries are in the Journal at the very bottom.

### 0. Resuming after an interruption — do this first
1. Read START HERE (§0–§8) and **`notes/layout-standards.md`** (the room on every screen, the keys, the distances, the motions, in numbers), then the section of what is under way: **nothing is — the REFACTOR PLAN below is finished (27 Dec 2026, A–G, last commit 37a3fb5)**; its rules, its map (§2) and its tools stay in use. What may come next: Open items (first of all the data on a server, his to decide). The rest is looked up when needed: Repere (big changes, hard bugs), the Journal (last 15 iterations), notes/index.md (one line per older iteration).
2. The project is on Julian's Mac: device_bash, `$HOME/mnt/math-explorer`. His dev server runs already (`pnpm dev`, port 3000): never stop it. `git status`, `git log -5`, then `timeout 150 node_modules/.bin/tsc --noEmit -p .` once.
3. To see the app: the BUILT-IN browser pane (mcp__remote-devices__Claude_Browser__*), http://localhost:3000, one tab, closed when done. /explorer and /roadmap need someone signed in: a made-up account in that browser's localStorage (see claude-tools/refactor/run.cjs), never a real password; afterwards localStorage `math-explorer*`, `mx-*` and sessionStorage are cleaned. In Julian's own Chrome he signs in himself; nothing of his is touched.
4. To know that nothing changed: `claude-tools/refactor/README.md` (made again in a new session: the cloud workspace is LOST between sessions, the project's folder is not).
5. Git: `-c user.name=julian-nec-ui -c user.email=julian.neacsu@gmail.com`; Julian pushes. Deleting is blocked in the folder: a lock left by git (.git/*.lock) is moved aside (`mv`), a file is deleted only after device_request_delete_permission. Never committed: `package.json` (his). **No mock-ups in the project (Julian, 31 Dec 2026: "keep only what is current"): they are shown in the chat; the 17 old `public/mock-*.html` are deleted. What was left to carry files over (`.next/x`, `.git/stale-*`) is deleted after each commit, with his permission for deleting.**
6. The next request = the last iteration + 1 (line 5).
7. Subjects all built, up to Square Roots (R26), Flat Shapes (grade 6) and Sine & Cosine (grade 11, R28); Volume and Areas = R27; Draw it on nine subjects = R28; the window and the proportions of the boards = R29; Testing's levels on a drum = R30; Write it (a sum by hand, grade 1; a multiplication, grades 3 and 4) = R31. To try on a real phone / tablet: Draw it with a finger and with the real voice (it. 1144–1149), the strip beside the figure (it. 1114), Testing's drum and the swipe for the questions under a finger and the keys on its card (it. 1151–1153), Write it with a child's finger and the real voice (it. 1172, 1175: is "Let's draw this better" said too often? the limit is 0.04 in `tidy`, `neat.ts`), the voice on "r′", "B′".

### 0a. ⚠ STANDARDELE AȘEZĂRII (Julian, 29 Dec 2026) — permanente
**`notes/layout-standards.md`**: ce loc rămâne pe fiecare ecran, unde stau straturile de butoane, marginile, distanțele, mărimile, formele, mișcările, gesturile, pașii pentru o pagină nouă. Nucleul aplicației: NU se șterge, NU se mută în history. Orice pagină, fereastră sau buton nou PORNEȘTE de acolo, nu de la calcule noi; apoi se verifică doar ce e nou. O regulă de așezare nouă sau o cifră schimbată în cod se scrie acolo în același commit. Se măsoară din nou cu `claude-tools/measure-layout.js`.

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

### 2. Where things are — the map ("I want to change X → these files")
Paths from `components/`. Kept up by every step of the refactor. The older, longer description: notes/reference.md, "Moved out of START HERE".
Stack: Next.js 15 (app router), React 19, Tailwind CSS 4, TypeScript strict, pnpm. The app is at the ROOT, http://localhost:3000/ (`/math-explorer` is GitHub Pages' path: a 404 here is not a bug).

| I want to change … | Files |
|---|---|
| **The page of a subject** (what is where, modes, leaving) | MathExplorer.tsx; explorer/usePageModes.ts, usePagePlaces.ts (where the parts stand), usePageTour.ts, useLogoutCtx.ts, pageSets.ts, pageMotion.ts, usePageBoard.tsx (which board, with what), useModeChange.ts (Learning ↔ Lessons ↔ Testing), modeWay.ts (how one goes and the other comes), useLayoutMeasures.ts, useHeaderLayout.ts; the subject opened from the Roadmap: useRoadmapEntry.ts |
| which subjects exist, their board, colour, name | operations/registry.tsx; for which grade: roadmap/grades.ts |
| the numbers of an exercise, New Numbers | explorer/useProblem.ts, problem.ts, useGradeNumbers.ts; math/numbers.ts |
| **Explain to Me**: steps, pause, Back / Next | explorer/useExplanation.ts; math/explain.ts (what a board says), math/timing.ts (pauses); PauseNav.tsx, PlayerBar.tsx, ResumeHold.tsx |
| the balloon | explorer/ExplainBalloon.tsx (what is drawn); its hooks: useBalloonGlide.ts (it moves), useBalloonFit.ts (width, place), useBalloonVoice.ts, useBalloonMenu.ts; balloonPlace.ts, balloonHold.ts, AddStrip.tsx |
| **Write it**, a sum written by hand (R31) | write/: WriteBoard.tsx (the window; its pieces WriteParts.tsx, its place useWritePlace.ts, « ? » useWriteShow.ts), pad.ts (the paper: its state, the hand; padKinds.ts its types, paintPaper.ts its drawing, paperBar.ts the rod on its edge, ownSigns.ts the child's own signs, showStrokes.ts), reader.ts + sums.ts (what is read), neat.ts, eqRead.ts + eqSolve.ts + eqWords.ts (equations, R35), say.ts (all its words), demo.ts (« ? » and How to use); its stop: explorer/tours/writeStop.ts |
| **Write it, a division** (R47) | write/divRead.ts (reads it: ÷, the long one, R), `longLaid` in neat.ts (its places), `answer` and `sky` in pad.ts, `share` in say.ts; claude-tools/refactor/div-bench.cjs, signs-div.json |
| **Draw it**, the drawing board | draw/ (R28): DrawBoard.tsx, pad.ts, subjects.ts, one file a subject; its stop in How to use: explorer/tours/drawStop.ts |
| the explanation's window on a computer, its size (R29) | operations/grade8/fullWindow.ts, boardShell.tsx; explorer/css/volume.css, app/css/keys-rows.css (`--k-solids-*`) |
| a graph's points, how thick its lines are | operations/grade8/graphPoint.tsx (`GraphPoint`, `MEET`), fnGeo.tsx (`thin`); the drawing board: draw/pad.ts (`dot`, `THIN`) |
| the same line twice, its legend | operations/grade8/twice.tsx; a file's lines: operations/lines/linesUploadStore.ts |
| the voice, its box and menu; word → action | explorer/voice.ts, VoiceControls.tsx, VoiceDock.tsx; wordCues.ts, wandWords.ts |
| the pointing hand | explorer/WandPointer.tsx |
| the keys beside / over the board | explorer/ControlsColumn.tsx (useColumnPlace.ts: where it stands; columnParts.ts), ControlsRows.tsx, columnLayout.ts, ActionButtons.tsx, alignToBand.ts, BoardBack.tsx |
| the look of all keys, their icons | ui/keys.css, ui/KeyIcon.tsx; a board's big keys: operations/grade8/bigKey.tsx |
| Learning · Lessons · Testing, the subject tabs | explorer/ModeToggle.tsx, OperationTabs.tsx, ui/snakeTabs.tsx |
| the header: title, breadcrumb, avatar, Log out | explorer/Title.tsx, GradePath.tsx, RoadmapButton.tsx, UserBadge.tsx, LogoutButton.tsx, evenSpacing.ts, logoutGuard.ts |
| **small shared helpers** (look here before writing one) | math/num.ts (gcd, cl, ease, easeCubic), math/nowrap.tsx (nw), math/media.ts (the breakpoints, onMedia), math/timing.ts `waiter`, explorer/wordCues.ts `all`, explorer/tourHelpers.ts (what a tour points at), testing/model/askUi.tsx (Ok, hlOf), operations/grade8/solidParts.ts |
| the drums and digits | math/Drum.tsx, OperandDrum.tsx, Digit.tsx, SevenSeg.tsx, chips.tsx |
| **How to use** (the tour) | explorer/HowToUse.tsx (its engine), tourHelpers.ts, tourStops.ts, tours/<xx>Stops.ts — most only words, given to boardTour.ts (one board) or caseTour.ts (cases on cards / tabs); for Lessons: lessonStops.ts; for Custom's workshop: customStops.ts |
| **+ −** / **×** / **÷** board | operations/basic/AddSubBoard, MultiplicationBoard, DivisionBoard .tsx; what is said and done: addsub/, multiplication/, division/ script.ts; the times table: explorer/TimesTable.tsx, its two places: explorer/TimesSeat.tsx (R32) |
| Fractions board | operations/fractions/ (FractionBoard, script, scriptMulDiv, FractionLcm, FractionMixed, useFractionFit) |
| Place Value · Money & Time · Probability · Slope & Lines | operations/placevalue, moneytime, probability, lines: LinesBoard.tsx, linesScript.tsx (Explain to Me), linesGraph.tsx (the drawing), linesFit.ts (sizes), linesGeo, linesFx, LinesUpload |
| Equal Fractions, Tenths · Ratios · Proportions | operations/grade4, grade6, grade7 |
| **Volume, Areas of Solids** | operations/grade8/VolumeBoard.tsx (the board), volScript.ts (Explain to Me), volExamples.ts (the numbers), volLines.tsx + volWords.tsx (the worked lines), areaWork.tsx (Areas' lines), volEnter.ts (how a solid comes in), volState.ts; VolSpin.tsx (the solid in 3D: volSolid.tsx draws it, useSolidTurn.ts turns it), VolSpinControls.tsx, CalcWindow.tsx (a phone, a tablet: the window of the sums), volSpace.ts (turns, sizes, colours); volPlay.tsx (how it is built: the player), volWays.ts, volDraw.ts, volPrint.ts, volPieces.ts; volGeo.tsx, solNets.ts + NetCtrl.tsx (nets), areaLines.tsx + areaStory.ts, TriFly.tsx, frTurn.ts, LinesScroll.tsx, ShapeCarousel.tsx, PyrCarousel.tsx, pyrBases.ts; « Take it apart »: SolidTree.tsx (the window) + solidTree.css, solidPieces.tsx (what each solid is made of, worked out and said), FlatPiece.tsx (a piece laid flat), usePieceWay.ts (the ways a piece comes in) |
| **Simplify Expressions (7)** (R37) | operations/grade7/: SimplifyBoard.tsx (tabs, steps, on grade8/eqBoard.tsx), sxGeo.tsx (numbers, how it is written, tiles, bar), sxStory.ts, sx.css; testing/EqMoves.tsx (TileMove, BarMove), model/sxModel.tsx, lessons/lessonsSimplify.tsx; explorer/tours/sxStops.ts |
| **Circles (7)** (R38) | operations/grade7/: CirclesBoard.tsx (tabs, steps, on grade8/eqBoard.tsx), ciGeo.tsx (numbers, colours, the figures), ciStory.ts; testing/EqMoves.tsx (DrawMove), model/ciModel.tsx, lessons/lessonsCircles.tsx; explorer/tours/ciStops.ts |
| **Boxes (6), Prisms (7)** (R39) | operations/grade6/bxGeo.tsx (the bodies, the camera, the figures of both), BoxesBoard.tsx, bxStory.ts; operations/grade7/PrismsBoard.tsx, prStory.ts; testing/model/bxModel.tsx, prModel.tsx; lessons/lessonsBoxes.tsx, lessonsPrisms.tsx; explorer/tours/bxStops.ts (both) |
| **Percents (6), Percent Change (7)** (R40) | operations/grade6/pcGeo.tsx (the pictures of both, colours, words in colour), PercentsBoard.tsx, pcStory.ts; operations/grade7/ChangeBoard.tsx, chStory.ts; testing/model/pcModel.tsx, chModel.tsx; lessons/lessonsPercents.tsx, lessonsChange.tsx; explorer/tours/pcStops.ts (both) |
| **Number Line, Coordinate Plane (6)** (R41) | operations/grade6/nlGeo.tsx (the pictures of both: AxisFig, SeaFig, PlaneFig; colours, words in colour), NumberLineBoard.tsx, nlStory.ts, PlaneBoard.tsx, plStory.ts; testing/model/nlModel.tsx, plModel.tsx; lessons/lessonsNumberLine.tsx, lessonsPlane.tsx; explorer/tours/nlStops.ts (both) |
| **Angles (7), Parallel Lines (8)** (R42) | operations/grade7/anGeo.tsx (the pictures of both: RaysFig, CrossFig, SidesFig, ParaFig, TriFig, SameFig), AnglesBoard.tsx, anStory.ts; operations/grade8/ParallelsBoard.tsx, paStory.ts; testing/model/anModel.tsx, paModel.tsx; lessons/lessonsAngles.tsx, lessonsParallels.tsx; explorer/tours/anStops.ts (both) |
| **Scale Drawings (7), Transformations (8)** (R43) | operations/grade7/sdGeo.tsx (RectsFig, MapFig, BarsFig), ScaleBoard.tsx, sdStory.ts; operations/grade8/mvGeo.tsx (MoveFig, `moved`), MovesBoard.tsx, mvStory.ts; testing/model/sdModel.tsx, moModel.tsx; lessons/lessonsScale.tsx, lessonsMoves.tsx; explorer/tours/sdStops.ts (both) |
| **Powers (6), Scientific Notation (8)** (R44) | math/power.ts (`pw`, POWER), math/inlineFrac.tsx (InlinePower), explorer/voice.ts; operations/grade6/poGeo.tsx (TilesFig, SquareFig, TensFig, StepsFig, DuelFig, `PT`, `pm2`), PowersBoard.tsx, poStory.ts; operations/grade8/snGeo.tsx (JoinFig, CutFig, LadderFig, PointFig, CalcFig), ScientificBoard.tsx, snStory.ts; testing/model/poModel.tsx, snModel.tsx; lessons/lessonsPowers.tsx, lessonsScientific.tsx; explorer/tours/poStops.ts (both) |
| **Data (6), Samples (7), Scatter Plots (8)** (R45) | operations/grade6/dtGeo.tsx (DotsFig, RowFig, TowersFig, FarFig, BoxFig, HistFig, `Scale`, `medOf`, `madOf`, `fiveOf`, `pct`), DataBoard.tsx, dtStory.ts; operations/grade7/smGeo.tsx (CrowdFig, ShareFig, PairFig, TwinFig), SamplesBoard.tsx, smStory.ts; operations/grade8/spGeo.tsx (PlotFig, GridFig), ScatterBoard.tsx, spStory.ts; testing/model/dtModel.tsx, smModel.tsx, spModel.tsx; lessons/lessonsData.tsx, lessonsSamples.tsx, lessonsScatter.tsx; explorer/tours/dtStops.ts (all three) |
| **GCF & LCM (6)** (R46) | operations/grade6/glGeo.tsx (RowsFig, ListsFig, JumpsFig, TreeFig, RingsFig, PullFig; `gcfOf`, `lcmOf`, `primesOf`, `pows`), FactorsBoard.tsx, glStory.ts; testing/model/glModel.tsx; lessons/lessonsFactors.tsx; explorer/tours/glStops.ts |
| **Equations (8), the Pro test** (R46) | testing/model/eqHard.tsx (`makeHard`, PlansFig), called by eqModel.tsx |
| **Two-Step Inequalities (7)** (R36) | operations/grade7/: TwoIneqBoard.tsx (tabs, steps, on grade8/eqBoard.tsx), tiGeo.tsx (numbers, `useGlide`, the line, balance and line, money), tiStory.ts, ti.css (the sign turns); the line itself grade8/ivGeo.tsx, the jump grade8/iqGeo.tsx; testing/EqMoves.tsx (LeanMove, RayMove, LeapMove, CashMove, WordsMove), model/tiModel.tsx, lessons/lessonsTwoIneq.tsx; explorer/tours/tiStops.ts |
| **Equations (8), Two-Step Equations (7), One-Step Equations (6)** (R33, R34) | operations/grade8/eqBoard.tsx (the board of both: tabs, steps, Explain to Me), eqBoth.tsx, eqPart.tsx, eqGeo.tsx (balances), eqStory.ts; operations/grade7/: TwoStepBoard.tsx, twoGeo.ts, chain.tsx (the road), twoStory.ts; operations/grade6/: OneStepBoard.tsx, oneGeo.tsx (numbers, the line), oneStory.ts; testing/EqMoves.tsx, model/eqModel.tsx, twoModel.tsx, oneModel.tsx, lessons/lessonsEquations.tsx, lessonsTwoStep.tsx, lessonsOneStep.tsx |
| a grade 8 subject on the common board | operations/grade8/boardShell.tsx + `<Name>Board.tsx`, `<xx>Geo.tsx` (the figure), `<xx>Story.ts` (Explain to Me); the case picked, the figure that builds itself: cases.ts; the cards: CardCarousel.tsx, carouselMove.ts (`useCardRow`, the dragging, PyrCarousel's too). **xx**: af Algebraic Fractions, fc Factoring, fm Short Formulas, iq Inequalities, iv Intervals, lt Like Terms, qd Quadratic, rd Square Roots, un Union. On the older board: eq Equations, fn Functions, py Pythagoras, sys Systems |
| **Lessons**: the list, a lesson, its words | testing/Lessons.tsx, LearnPages.tsx, LessonDock.tsx, lessonHold.ts, useLessons.tsx; a subject's lessons: testing/lessons/lessons<Subject>.tsx (the five of Algebra: lessonsG8.tsx); pictures: testing/pics/, picFit.ts |
| Try it | testing/TryIt.tsx, tryDivFrac.tsx, tryMul2.tsx; question subjects: probTry.tsx |
| Show me how | testing/TestDemo.tsx, demoSteps.tsx; demo/: a subject's steps, useDemoPlay.tsx (it plays), useDemoHint.ts (Press Play), demoMoves.ts, demoParts.tsx, demoControls.tsx |
| **Tests: the levels on the drum** (what comes before a test, every subject) | testing/reel/: LevelReel.tsx (the page's part, with the real numbers and keys, `.dk`), drum.ts (the engine: the state, the motion, the gestures), drumMeasure.ts (the room, the size of the letters), drumFace.ts (a card's html), drumShape.ts (the bend, the light), drumKinds.ts, drumParts.ts, useCountSlide.ts (10 / 15 / 20 by a swipe), onePush.ts (a trackpad push = one step), reel.css, dock.css (the foot of the card: choices, questions, timer, keys), useSwitch.ts, timeBits.tsx (also RunClock, the clock of a test under way), clockOf.ts, turnCard.ts, aboutTest.ts (the words on the card's back), edgeBar.ts (its scroll bar), reelWords.ts (each subject's shields), basicWords.ts (the five operations'), reelIcons.ts, ReelOption.tsx; from one window of Testing to another (a start, a stop, the results): explorer/windowSwap.ts; who may have 15 / 20 questions: roadmap/grades.ts `manyQuestions` |
| **Practice what you missed**, after a test (R49) | testing/model/practice.ts (`hasPractice`: where it exists; `practiceOf`, `likeIt`), `drill`, `oneWay`, `practise` in useAdditionTest.ts, `DrillSaid` in TestRunning.tsx, the key in TestDone.tsx |
| **Tests: Custom, a test made by a parent** (R48) | testing/custom/: CustomShop.tsx (the workshop, My tests), useTiles.ts (what is dragged), HandPad.tsx (handwriting into print), customRules.ts (what each operation says: sign, answer, which numbers go, points, kinds; `hasCustom`: where the level exists), customModel.ts (a test, points, time), customShield.ts (the shield's words, its back), shop.css; `CUSTOM`, `levelOf`, `find`, `pts` in model/additionModel.ts; `FindLine` in testUi.tsx; kept by lib/testStore.ts |
| **Tests**: set-up, running, results | testing/TestSetup.tsx, TestRunning.tsx + runningBoxes.tsx (the boxes of the answer), TestDone.tsx, ProbDone.tsx, DoneParts.tsx, ResultChart.tsx, testEnding.ts, testing/ui/dialogs.tsx, useAdditionTest.ts; question subjects: probTry.tsx |
| the questions | testing/model/: columns additionModel, make, choices, tests; a subject <xx>Model.tsx (ar ef eq fn iq iv line mt pp prob pv py ra sy th un vo; Algebra's g8Model) |
| **Exported PDF** | testing/pdf/: the windows ExportPdf (lessons), TestPdf (tests); what they do and show alike: useExportRun, ExportParts; the pages: LessonPages, TestPages, pdfPage (A4, tools); PdfContents, PdfIcon, PdfHead, PdfStamp, PdfCount + PdfProgress (the waiting), Fixed, pdfName; lib/pdfWrite.ts, lib/exportStamp.ts |
| **Home**: Sign in, tabs, background | app/(site)/, site/SiteShell.tsx, SiteTabs.tsx, TabIcon.tsx, MathLogo.tsx, TitleArc.tsx, fields.tsx, signInGate.ts; css: site/css/ (frame, fields, tabs, pages, windows, emblem, title, ring, carousels) |
| Learn · Explain · Explore | site/GradeChips.tsx, chipsTurn.ts (one window turns into the next), chipsParts.tsx (their words, times), TabMetal.tsx, PlayCut.tsx (⚠ R14, R1 first) |
| The emblem behind the site's pages (ring, formulas, solids) | site/MathLogo.tsx, SiteShell.tsx, css/ring.css; a phone, a tablet: useEmblemPicture.ts (⚠ R14 first) |
| Explore math's carousels · How it works | site/GradeCarousel.tsx, CardScroll.tsx (the bar of a turned card), guideHand.ts · site/tour/ |
| **Roadmap** | roadmap/GradesRoadmap.tsx, roadmapScript.ts, units.ts, roadmap.css |
| animations and css of the app's page | explorer/css/: lessons, coming-in (a mode, a subject comes in), balloon-test, windows, volume, voice |
| css of the whole app | app/globals.css: only Tailwind and the sizes `desk` / `land` / `phone` / `up` / `side`; the rules in app/css/: keys-rows (`--k-…`), page, close-x, lines-switches, header, small-parts, header-round, pdf, test-clock, back-key. **In every css/ folder the order of the files (globals.css, index.ts) decides who wins.** Older notes that say globals.css, site.css or PageStyles.css: grep the class in these folders |
| accounts · what is kept in the browser | lib/accounts.ts · lib/testStore.ts, testing/useLessons.tsx |

`claude-tools/` (not part of the app): `refactor/` — compares the app before and after (README there; FIRST CHOICE for "did anything change?"); `layout-tests.js` — checks in the browser (object `T`, §3); `chrome-helpers.js` — `mxOverlaps`, `mxAuditFor`; `addop.py` — a new subject; `make_index.py` — notes/index.md; `split.py`, `perf.py`, `shot.py`, `phone-tiles.cjs`, `build.js` + `build_changes.py` (the old changes page).

**Sizes to check** (Julian, 8 Dec, and since): phone 390×844, 360×800, 844×390, 667×375 at 16px; his Chrome 2056×1203 with the root at 22px and nothing written under 18px; 1456×828; a tablet upright 820×1180. Hover can't be seen on a tablet: say so when it matters.
**Lessons are loaded lazily:** after editing them RELOAD the page (the old piece stays otherwise).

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
- ⚠ **GENERAL RULE (Julian, 31 Dec 2026): the picture follows the voice.** A motion never comes before its word: it begins at the word that names it, or 1–3 words after it, on the boards, in lessons and in tests. On a board: `tell(text, [[word, act]])`,
  the word being the one said once the thing is named; in a lesson: `work: [{ l, at }]` and the figures of `testing/EqMoves.tsx` (R33). Measured, not guessed: print the word that is being said when each move starts.
- ⚠ **GENERAL RULE (Julian, 28 Dec 2026): everything always in proportion.** No card, plate, dot or line bigger than its words and its
  picture need; each label, word and field in the best free place, never on a line, an axis or an edge; the page easy to use, practical
  and good looking, on a computer, a tablet and a phone. How it is done on the boards: R29.
- **Top right (it. 1242, Julian): at rest full colour, in Lessons and Testing too; under the pointer the user, Log out and Roadmap go 20 % DARKER, each by itself; only Take a tour lights up, a little (110 %).**
- Hover = buttons darken. Use an overlay ::before (DIALOG_HOVER), not brightness, which dims white text; the small
  balloon Play uses brightness 0.82.
- If a class's transition is overridden by another class (PUSH has its own transition), set
  transitionProperty / transitionDuration inline.
- Play / Pause keep ONE width (Steady with both labels), so their neighbours never move.

### 7. The last iteration
Its number: the START HERE header (line 5). The report of an iteration = the chat + this file. (The changes page of the old days is no longer made; how it was: notes/reference.md.)

### 8. Where the rest of the notes are
- **This file**: rules, map, what is under way, Repere, decisions, open items, the last 15 iterations. Aim: START HERE on two or three screens; what is no longer needed every day goes to reference.md, word for word.
- `notes/layout-standards.md` — **permanent**: the room, the keys, the distances and the motions on every screen, in numbers (§0a).
- `notes/reference.md` — how things work, by topic (Testing, Show me how, saving tests, boards, drums, Prev / Next, phone layouts, the older parts of this file). Grep it.
- `notes/index.md` — one line per iteration, newest first; the full text in `notes/history-*.md`. To debug: Repere first, then grep the index, then the iteration.
- `notes/inventory-plan.md` — the inventory and harmonisation of the explanation windows: read it when Julian says "continue the inventory / the optimisation".
- **Rotation** (Julian, 19 Dec 2026): a new entry goes at the TOP of the Journal; the Journal keeps **15**. One that leaves: (1) if it changed structure, fixed a hard bug or added a real feature, a Repere entry is written / extended; (2) it is moved word for word to the top of the newest history file (now notes/history-1054-.md); (3) `python3 claude-tools/make_index.py`. Nothing is ever deleted.

## >>> REFACTOR PLAN (Julian, 26 Dec 2026, 21:00) — APPROVED (26 Dec, 22:35: "hai să urmăm planul tău"); FINISHED (27 Dec, A–G) <<<
**What he asked:** smaller files, shared code in one place, consistent code, notes easier to use — and "nu schimbăm absolut nimic
din aplicație … se comportă identic, atomic". Mistakes met on the way ARE to be corrected, but apart. All of it is in
(4088886 … 37a3fb5). It stays here for its rules: they hold for any later cutting of files.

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
- **Nobody used**: a list of 23 names, gone on 27 Dec (step G).
  volPlay's `waysOld` is NOT dead in spite of its name (line 90 uses it).
- **Notes:** the Journal should hold 15 iterations and holds 80, in two orders; NOTES-CLAUDE.md 200 KB; notes/index.md stops at 1068.

### The steps (tick here, with the commit, as each is in)
- [x] **A1. The net for Learning** — claude-tools/refactor/ (its README). The app untouched. The same app played twice: all 28 subjects identical at 1440×900
      (about 35 minutes; 3 needed the pulsing circles, SVG <animate>, put on our clock too, then repeated: identical); one subject each at 412×860 and at 2056×1203 with 22px: identical.
- [x] **A2. The net for the rest** (monkey.cjs, pdf.cjs; done 27 Dec): every kind of lesson page and a test clicked through to its result, Home (Learn / Explain / Explore), Roadmap,
      Sign in's pages, the exported PDF's pages, Pause / Back / Next / Stop, How to use. The html built by build.cjs has all of them; only the clicks are to be written.
- [x] **B. The notes** — no app code. (Done 26 Dec; every line of the old file checked to be still somewhere.) B1 Journal: the newest 15, newest first; the other 65 moved word for word to notes/history-1054-.md. B2 index made again (its
      script reads only 3 digits of a number: 1054 is taken for 105 — repaired). B3 a map "I want to change X → these files" in §2, kept up by every step below. B4 START HERE down to one page; what goes out of it goes to notes/reference.md, nothing deleted; Repere stay.
- [x] **C. Small helpers in one place** (done 27 Dec; left apart on purpose: gcd of VolumeBoard, volGeo, Ratios, raModel — no Math.abs — and of fractions/model; the `**` eases of tabSnake, guideHand, scenes; probTry's mmss — seconds) — only the identical ones, one family a step: C1 `Ok` `Hl` (testing/model) · C2 `gcd` · C3 `ease` / `clamp` · C4 `wait` · C5 the tours' finders (`ln`, `fig`, `card`, `bar`) · C6 `all` (*Story) · C7 `drawnWidth` `mmss` subscribe* · C8 `sq` `sqf` `pts`.
- [x] **D. Twins** (27 Dec, 15f6212; left apart on purpose: D4 ivGeo / unGeo — two different drawings —, D5 the demo steps — each with its own words) — D1 PDF: the export window and its run shared by ExportPdf and TestPdf · D2 the carousel's dragging as one hook, two drawings · D3 a `useCases` hook for the grade 8 boards (roll / go / pick), each with its own times · D4 ivGeo / unGeo · D5 demo steps · D6 the tours' identical stops.
- [x] **E. The giants, by moving** (27 Dec: all done; MathExplorer 705 → 450 lines, TestDemo 554 → 286, VolSpin 1,1k → 231, ControlsColumn 452 → 322. ControlsColumn ↔ ControlsRows stay two: one is a column beside the board, the other rows over it, almost no common line) — in this order, the pure parts first, the hooks last:
      E1 VolumeBoard: numbers and examples (lines 35–96) → volExamples · signs and words (99–147) → volWords · the worked lines (150–439) → volLines · then SolidsBoard's effects as hooks (window's place, fresh pictures, opening the net), in order. Aim: no file over ~400 lines.
      E2 VolSpin (projection, solids, labels) · E3 volPlay (one file a family of ways; `waysOld` gets an honest name) · E4 LinesBoard (graphEl, params, equation → components; the story of lines 102–352 → its own file, as the others' *Story).
      E5 ControlsColumn ↔ ControlsRows · E6 TestRunning, TestDemo · E7 GradeChips (⚠ R14, R1 first) · E8 ExplainBalloon (glide, fit, voice → hooks) · E9 MathExplorer last: everything goes through it.
- [x] **F. CSS** (27 Dec) — globals.css → app/css/ (10 files), site.css → site/css/ (9), PageStyles.css → explorer/css/ (6), with refactor/splitcss.cjs; the rules one after another = the old ones, letter by letter, also in what the dev server gives. Only globals.css uses @import: any other css file with @import would go through Tailwind, which rewrites it; so those folders have an index.ts. roadmap.css (299 lines, one subject) stays whole.
- [x] **G. Nobody uses** (27 Dec, Julian: "ștergem exact ce trebuie și nimic mai mult") — gone: lib/cn.ts, the old explanation window (StepsWindow; the file keeps only `RESULT_GRADIENT`, `noStepsWindow`), the 18 small exports, the css nobody named. **KEPT ON PURPOSE: lib/api.ts, axios and server/** — for saving on a server with a database (SQL or not: not decided yet); don't offer to delete them again. Trap: `gradeClose0–2` looked unused but its name is put together in GradeChips (`gradeClose${open}`): before deleting css, search the beginnings of names followed by `${`. `.steps-scroll` is the board's own area, not the old window's.
Good places to stop: after any letter. B, C and D are the low risk part; E gives the most ease and asks the most care.

### Found on the way (apart from the steps; each its own commit)
- make_index.py took 1054 for 105 (repaired in B2).
- Nothing wrong found in the app itself so far.
- What was compared before D–E went in (27 Dec): play ×28 at 1440, 3 at 2056 / 22px, 4 at 412 (Volume there: every picture identical, a few timers in another order, as the old app against itself); site ×3, lessons ×4, testing ×4, learning ×4, pdf ×2, tour ×4. The last cut of E (MathExplorer, TestDemo, VolSpin, ControlsColumn): play ×28 at 1440, addition / lines / volume at 412, lessons ×4, testing ×4, learning ×3, all identical.
- G, against the commit before it (27 Dec): play ×28 at 1440, 3 at 412; lessons ×5, testing ×5, tour ×2, pdf ×2, Home (1440, 412), Explore math: identical. Lessons of Fractions: two pictures 1 of 255 apart once, identical when played again.
  Roadmap: one moment of its motion differs, no picture does; the old app differs from itself there too. The committed files = the tested ones (built again, same print).
- **Never compared: 844×390, 820×1180, a real phone, the real voice.** Asked of Julian: Home (Learn / Explain / Explore) and the Roadmap on his phone.
- **Time (Julian, 27 Dec, 04:20: "ai zis că durează 30 de minute, ești la 90"):** both versions new, everything = ~95 minutes (site ×3 12, lessons ×5 10, testing ×5 5, play ×28 40, phone 6, pdf 2, tour 3; what differs is played again).
  Say that number, or offer the short one (~25 minutes: the subjects touched + one of each kind); late = tell him at once.

## >>> REFACTOR 2 (Julian, 29 Dec 2026, 17:08) — FINISHED (it. 1181): only what was written after 27 Dec <<<
"Totul identic: cum arată, logica, comportamentul, proporțiile pe toate dispozitivele." The rules of the plan above hold, word for word. Before = commit 4219c0a.
Measured (516 files, 4.9 MB): what was cut on 27 Dec is still in order; VolumeBoard, LinesBoard, MathExplorer, roadmapScript stay whole on purpose (cut then as far
as it was safe; their hooks hang on one another). Heavy now, and new: `testing/reel/drum.ts` (one function of 33 KB), `write/pad.ts` (one of 21 KB), `write/WriteBoard.tsx` (35 hooks),
`write/write.css` (many rules on a line). Draw it is already in 15 files: left alone.
- [x] **H1. write/pad.ts** → padKinds.ts (its types), ownSigns.ts (the child's own signs, kept), showStrokes.ts (the demonstration's strokes), paintPaper.ts (the drawing). pad.ts keeps the state and re-exports the types.
- [x] **H2. write/WriteBoard.tsx** → useWritePlace.ts, useWriteShow.ts (« ? »), WriteParts.tsx (the signs read, the cards, the keys, the choice of a sign). Hooks in the same order, no new wrapper.
- [x] **H3. testing/reel/drum.ts** → drumKinds.ts, drumParts.ts (small pieces, icons), drumFace.ts (a card's html, its back), drumMeasure.ts (the room, the size of the letters), drumShape.ts (the bend, the light).
- [x] **H4. write.css** one rule a line, nothing else changed (compared after minifying).
- [x] **H5. Small twins**, the same letter by letter, in one place: testing/pics/rows.tsx (rows, `fadeIn`), testing/digitAt.ts, grade8/signs.tsx (`Eq`, `serif`), `SysCards` in sysGeo, `segDist` in draw/engine.
Sizes: drum.ts 393 lines / 38 KB → 281 / 25; pad.ts 234 / 27 → 156 / 17; WriteBoard.tsx 197 / 19 → 137 / 13; write.css 97 → 253 lines, one rule each.
Compared with 4219c0a, all identical: snap 6058 prints; Testing at 1440 (5 subjects), 412, 844, 820, 2056 / 22px (2 each); lessons ×6; play ×8 at 1440, ×3 at 412; How to use; Write it (new: refactor/write.cjs, 96 moments with the
paper's own drawing) at 1440, 2056, 412, 844, 820, 1180, 320 and Subtraction at 412, 1440. Not seen by the net: a real phone, the real voice. About 2 hours, most of it the machine's.
**Left whole on purpose, don't offer again:** VolumeBoard, LinesBoard, MathExplorer, roadmapScript (their hooks hang on one another: more risk than ease), Draw it (15 small files already).
The net repaired: snap.cjs (g8MakeById is in askMakers.ts now), build.cjs (also with npm's flat node_modules).

## >>> CENTRAL RULE (its numbers, screen by screen: notes/layout-standards.md) — HOW THE KEYS ARE LAID OUT (Julian, 24 Dec 2026, 04:57–05:27) <<<
The keys drive the app: they are its input. Their place on the page is a central piece, not a detail. Colours and shapes stay as agreed (it. 1070–1072).
1. LAYERS, always in this order, on every subject and every screen: (a) where we are — Learning · Lessons · Testing + How to use, one row, always there; (b) what runs the explanation — Explain to Me, New Numbers, Stop, Step delay, Back; (c) the subject's own choices — Whole | Decimal, Natural | + / −, Classic | Equal decimals, Money | Time, the kinds of Probability …; (d) the exercise — the numbers, coins, question, board. What starts, stops or paces the app stands on ONE row, in line, told apart from the rest.
2. DISTANCES — variables in ONE place (app/globals.css, `--k-…`; since 27 Dec app/css/keys-rows.css), never by hand on a row. Between keys of a layer, across and down, the same: 12px on a tablet / desktop, 8px on a phone. Between two layers 4px more: 16 / 12. Before the exercise: 24 / 20. Inside a group (keys of one family in one frame): 3px, close but never touching.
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

### R40 — ⚠ PERCENTS, grade 6, and PERCENT CHANGE, grade 7: one set of pictures (it. 1222, 1223, 31 Dec 2026)
- Op `percents` (6.RP.3c), after Ratios. Tabs: A hundred (squares; percent, fraction, decimal), A fraction (equal groups of the hundred), A part (10% first, then count), What percent?, The whole, More than all (over 100%). Op `pchange` (7.RP.3), after Proportions. Tabs: Discount, Tip and tax, More or less?, Before the sale, Interest (simple), How far off? (percent error). Simplify Expressions keeps its own Percents tab (p + 20% = 1.2p).
- **One colour for the same thing everywhere** (picture, sentence, lines): the whole blue, the part green, one equal piece gold, what goes away rose, what comes orange. In a text for `PcEl`: [whole], <part>, {one piece}, ~away~, ^more^; inside a sentence that is said, `PcEl({ t, raw: true })`, else the voice leaves its fractions out.
- Figures (pcGeo.tsx): `HundredFig` (`k` equal groups), `PartFig` (percents over the bar, amounts under it; the piece and the part each on a row of its own, so they never meet; `hp`, `hv`, `hw`: not known yet), `ChangeFig` (the old over the new; `fit`: how often the piece fits into the old one), `YearsFig` (to scale), `RowsFig`. All glide by `useGlide`.
- Always said: a percent of what? The change over the OLD number; the discount belongs to the OLD price.
- 12 + 12 lessons (`pc1`–`pc12`, `ch1`–`ch12`), 15 + 16 kinds of questions. Tip and tax are both of the food.
- Every board: a head line that ends with « ? » has no colon after it (`boardShell`). `eqEl`: x and y in colour only when they are letters of their own, not in words (« you pay »).

### R41 — ⚠ NUMBER LINE and COORDINATE PLANE, grade 6: one set of pictures (it. 1224, 1225, 31 Dec 2026)
- **Number Line** (op `numline`, tests `nl`; 6.NS.5–7), six tabs: Below zero, Opposites, How far from zero?, Which is greater?, In between, Over and under. **Coordinate Plane** (op `plane`, tests `pl`; 6.NS.6, 6.NS.8, 6.G.3), six tabs: Find a point, Quadrants, A mirror, How far?, A rectangle, The last corner. In the grade 6 list both stand after Percents.
- **Colours, the same in the picture, the sentence and the lines: below zero blue, above zero warm, zero gold, a distance lilac, the answer green.** Words in colour: `NlEl` with [below], <above>, {zero}, ~a distance~, ^the answer^; `mk(v)` puts a number in the colour of its side.
- The numbers of an axis: every one when a step is wide enough, every second one when it is not (never one touching the next, never under 10.5 px). They lie over the lines, a name stands beside its point, away from the axes.
- **The child moves the point itself** (Find a point, Quadrants, A mirror: `EqCase.free`, `onPoint`): it is dragged with a finger or a mouse, or put anywhere with a tap; the sentence and the note under the key follow it. A finger ON the point moves the point, beside it the page scrolls (`touchstart`, not passive, only on `data-drag`: Chrome does not read `touch-action` on a part of an svg).
- **The hand with the wand**: "negative 5" is looked for as −5, both words (`wanted` in wandWords.ts, for every board); the numbers of an axis are never pointed at (`data-wand-skip`), only the ones we talk about; "negative 4, 2" is looked for as that point, not as any 2 (`pairOf`).
- The tests' keypad has a minus on every question (`belowZero`), so that it says nothing about the answer. Corners of a rectangle never lie at 0 or 1 from the y-axis: their names would lie over its numbers.

### R42 — ⚠ ANGLES, grade 7, and PARALLEL LINES, grade 8: one set of pictures (it. 1226, 1227, 31 Dec 2026)
- **Angles** (op `angles`, tests `an`; 7.G.2, 7.G.5), six tabs: A turn, Right angle, Straight line, Across, Find x, Three sides. After Two-Step Inequalities in the grade 7 list. **Parallel Lines** (op `parallels`, tests `pa`; 8.G.5), six tabs: Slide it, All eight, The Z, In a triangle, Outside, Same shape. After Systems in the grade 8 list; an American subject, the Romanian ones stay as they are.
- **Colours, the same in the picture, the sentence and the lines: the first angle blue, the second warm, the third lilac, all together gold (90°, 180°), the answer green.** Words in colour: `NlEl` (R41).
- **What is said is seen as a motion**: an arm turns away; the angle turns half around the crossing onto the one across; the upper angle slides down to the lower crossing; a triangle's lower corners turn up to the top, each around the middle of its side; the two far ones move into the angle outside; the small triangle moves into the big one's corner and grows until it covers it; two sides fall until they meet, lie flat, or leave a gap.
- **The child moves it itself**: the arm, the crossing line, the line across (steps of 5°), the triangle's top (whole degrees). The gold dot is what can be taken (`useGrab`, `Knob`; the finger as in R41).
- A size stands in its angle where there is room for it (`Wedge` works out how far from the corner); a small triangle's sizes stand around it; "180°" keeps away from the arms. A flat triangle is drawn wider (`baseOf`).
- Vertical, complementary, supplementary, corresponding, alternate interior, similar: the American words, each said once, after what it means.

### R43 — ⚠ SCALE DRAWINGS, grade 7, and TRANSFORMATIONS, grade 8 (it. 1228, 1229, 31 Dec 2026)
- **Scale Drawings** (op `scaledraw`, tests `sd`; 7.G.1), six tabs: A plan, Onto paper, The factor, The area, Another scale, A map. After Percent Change in the grade 7 list. **Transformations** (op `moves`, tests `mo`; 8.G.1–8.G.4), six tabs: Slide, Mirror, Turn, Grow, Two moves, Same shape. After Parallel Lines in the grade 8 list.
- **Colours**: the drawing, or the first shape, blue; the real thing, or the image, warm; the scale, the mirror and the center gold; an area, the way and the shape in between lilac; the answer green. Words in colour: `NlEl` (R41).
- **Nothing written lies over anything else** (Julian): at a shape's corners only letters (A, A′), away from the shape; their coordinates are in the sentence; an axis leaves out the number where a letter stands; a map's names keep away from the length between them. In the questions an image never lies over its first shape, and no corner A stands next to its mirror.
- A move is said by the school's word once, after what it does: translation, reflection, rotation, dilation; congruent, similar; counterclockwise.
- The child moves it: the image (Slide), the first shape (Mirror), around the origin (Turn, steps of 90°), along its line (Grow, halves), the big rectangle's corner (The factor, halves).
- **A lesson's line of working comes at its word also when that word begins a sentence** (`useWritten` in LearnPages.tsx: a sentence said to its end counted the next one's first word; all lessons). Measured in the app: 130–290 ms after the word, never before.

### R44 — ⚠ POWERS, grade 6, and SCIENTIFIC NOTATION, grade 8 (it. 1230, 1231, 31 Dec 2026)
- **Powers** (op `powers`, tests `po`; 6.EE.1, 6.EE.2c), six tabs: A power, Squared, Cubed, Tens, What first?, Compare. After Division in the grade 6 list. **Scientific Notation** (op `scinot`, tests `sn`; 8.EE.1, 8.EE.3, 8.EE.4), six tabs: Times, Divided, Below zero, Big numbers, Small numbers, Calculate. After Transformations in the grade 8 list.
- **A power in a text is written with `pw(base, exponent)`** (math/power.ts), never typed: `fracNodes` draws its exponent as one clear small number, a picture draws it with `PT` (poGeo.tsx), the voice says "2 to the power of 4", "10 to the power of negative 3". `'?'` is an exponent too. The old ² and ³ typed in other subjects stay and sound as they were.
- **Colours**: the base, or the first number, blue; how many times (the exponent), the hops and the zeros gold; a second number warm; what comes out green. Words in colour: `NlEl` (R41), `pm2(b, e)`.
- An exponent is said as "how many times", counted on the tiles before the word exponent comes. Products come one by one, each at its own "is".
- What comes first: the part worked out next has a gold frame, and its result is the next line under it (`StepsFig`; the part stands between ‹ and ›).
- The child moves it: the square's corner (Squared), the point (Big numbers, Small numbers: any place is right, only one is scientific notation, and the line under the key says so); a slider for the exponent.

### R45 — ⚠ DATA, grade 6, SAMPLES, grade 7, and SCATTER PLOTS, grade 8: one set of pictures (it. 1234–1236, 1 Jan 2027)
- **Data** (op `data`, tests `dt`; 6.SP.1–5), six tabs: Dot plot, The middle, The mean, Spread, Box plot, Histogram. After Coordinate Plane in the grade 6 list. **Samples** (op `samples`, tests `sm`; 7.SP.1–4; 7.SP.5–8 is Probability), six tabs: A sample, Fair or not?, For everyone, Many samples, Two groups, Two box plots. After Percent Change in the grade 7 list. **Scatter Plots** (op `scatter`, tests `sp`; 8.SP.1–4), six tabs: Points, Up or down?, Far away, A line, Predict, Two questions. After Scientific Notation in the grade 8 list.
- **Colours**: what was counted blue; a second group, the mean, those who say yes warm; the median, the truth and the line gold; how far apart lilac; the answer green. Words in colour: `NlEl` (R41).
- **What is said is seen as a motion**: the cards go in order, then one off at each end; the blocks of the high towers go onto the low ones; the 20 we ask come down out of the crowd; one cloud turns into another one.
- The child moves it: the last tower (The mean), the frame over the crowd (Fair or not?), both ends of the line (A line: how far off it is, on average); a slider for the rest.
- The numbers are made, not free: a mean, a median and a mean distance are always whole (`UNEVEN`, `DEVS`, `AROUND`), one number comes most often (`COUNTS`), the five numbers of a box never touch (`eleven`), the good line is clearly the best of the three.
- A percent is worked out with `pct(k, n)`, never `k / n * 100` (55.00000000000001).

### R56 — ⚠ CUSTOM IN GRADE 7: all seventeen subjects (it. 1256, 2 Jan 2027)
- All of R48, R50 to R55 holds: three tabs, columns, keys, stars, metals. Negative Numbers (+ − × ÷), Fractions with a minus, and twelve subjects.
- **Files.** The twelve: `custom/seven/` (one file each, `SEVEN` in index.ts), on the engine of grade 6 (`custom/six/subject.tsx`). Negatives: `custom/negRules.ts` (`negRule(op)`, only where the topic is `negatives`). Fractions: `custom/frac7Rules.tsx` (`frac7`).
- **The two sides:** Two-Step Equations (Two steps | Parentheses), Two-Step Inequalities (Greater than | At most), Simplify (Open it | Factor it), Angles (The other part | The third one), Circles (Around it | Inside it), Prisms (Base and height | A triangle), Percent Change (Less | More), Scale Drawings (A drawing | A map), Samples (In the sample | For everyone), Proportions (y = k · x | For one), Probability (A jar | How often), Slope & Lines (A line | Find y). Negatives: Work it out | What is missing. Fractions: Plus | Minus | Times | Divide.
- **New in the workshop** (`Rule`, all optional): `three` may depend on the side, `signs3` (the sign before the third box), `most3`, `tail`, `solo(side)` (one box only: Circles), `Tour.od` (the third box of the other side). An x between two boxes is written as in an equation (`withX`).
- **⚠ The sign of an answer, one way everywhere:** a round key before the box, green + or red −, as in Fractions; the box holds only the digits, and a − typed on a keyboard turns the key. Never the sign twice.
- **⚠ The second number below zero is in parentheses everywhere:** 4 − (−7), also in the list and in « Saved ».
- **⚠ Nothing alone on a last row:** the words of a question are balanced over their lines (`text-wrap: balance`, probTry.tsx), and four answers to pick from stand four in a row or two and two, never three and one (`Answer`, a layout effect).
- **⚠ What a picture says must be what the question says.** Prisms, « the base has an area of 12 »: the picture had the sides of another triangle. Now it has only its height, and B under the base (`only`, `under`).
- **Wide texts in an angle** ((2x + 15)°) go as far out between the arms as they need, or past their ends (`Wedge`, `room`).
- Answers to pick from are never below zero where things are measured or counted (`PLUS`, subject.tsx).
- **On a phone** the empty list is as high as the list with its first question, so the keys under it don't jump (end of shop.css).
- **The checks live in `claude-tools/custom/`** (a cloud computer is thrown away between sessions): `al7` (layout: out, over, touching, one word alone, moved, cut), `full7` and `sums7` (whole tests, right and wrong, the exact score), `tour7` (How to use to its last stop, a pretend voice), `ang` (texts on no arm), `layers` (memory of the painted layers), `g7.test.tsx.txt` (every answer worked out again). (`shoploop.cjs`, `loop.sh`, `full6.cjs` of R55 were lost with the cloud computer.) They want the built site on port 3210, and RequireSignIn.tsx open in the copy only.

### R55 — ⚠ CUSTOM IN GRADE 6: all twelve subjects, one engine, new metals (it. 1255, 2 Jan 2027)
- All of R48, R50 to R54 holds: the same three tabs, columns, keys, stars.
- **⚠ The new metals (Julian: "complementary, fine, new metallic colours, smooth"; from middle school up, so from grade 6).** `data-tone` on `.cs` (`grade > 5`), all in one place in shop.css: the digits steel (#5b6c80 to #364252), the ? and the signs copper (#b87854 to #7f4d35; signs #dda27c), 0 and the way back graphite. What is chosen stays turquoise: copper is its opposite on the wheel. Grades 1 to 5 as they were.
- **The engine: `custom/six/subject.tsx`, `subjectOf({...})`.** A subject says only its own: `sides`, twelve kinds (six on each side), `own` (the kind that the boxes hold, on each side), `told`, `near` (the usual mistakes), `shown` (in the list), `no` (why not), `tour` (How to use). It gives back a whole `ProbCustom`. All of them in `six/index.ts` (`SIX`), which Lessons.tsx gives to ProbTest. **Grades 7 and 8: the same way, a file each.**
- **⚠ How a question comes from typed numbers, with no second maker:** the subject's own maker (poModel, glModel …) asks its `Rng` for numbers; `told(vals, r)` answers with the grown-up's, in the order in which the maker asks, then goes on at random. So the pictures, the steps and the voice are those of the ordinary test. **If a maker changes the order in which it draws its numbers, `told` in that subject's file must follow** (`/home/claude/w/g6.test.tsx` found every slip: it works each answer out again for everything that the boxes can hold). What a maker would refuse must be refused first by `no`, or it goes on drawing at random.
- What the boxes don't hold is made from a seed (`a`, its level `b`, as Money in grade 2), with a few words for the list (`few`).
- **The subjects and their two sides:** Powers (A power | In a sum), GCF & LCM (GCF | LCM), Ratios (Equal ratios | Rates), Percents (A part | To a percent), Number Line (On the line | Compare), Coordinate Plane (A point | In the plane), Data (The middle | The mean), Flat Shapes (Area | Around), Boxes (What fits in | The outside), One-Step Equations (Plus, minus | Times, divide). Ratios got three kinds of question only for Custom: `speed`, `many`, `better` (raModel.tsx). makeDtQ takes a given list.
- **Fractions**: `frac6` (frac5Rules.tsx), four sides, Plus | Minus | Times | Divide. **Decimals**: `decRule(op, 6)`, up to three digits after the point and five in all (`places`, `most`).
- **New in the workshop** (`Rule`, all optional): `pow` (the second box is an exponent, a little higher), `neg` (the keypad has a minus: 0 and − share a place, as 0 and the point), `three` (three numbers, the answer is said in the words under them: Boxes), `coins.kinds` (numbers 0 to 10 in place of coins, on both sides: Data).
- **Options, the third setting is Results**: told after each question, or only at the end (`late` in ProbCustom).
- The line under the boxes has up to 28 letters (R54).
- **⚠ A whole answer in every test of this kind (probTry.tsx) has up to 7 digits.** It was 4: 10⁶ could not be answered. `.whole-box` (keys.css) keeps its width, the digits get smaller, so the keys never move; from 5 digits on they are in threes (1,000,000). If an answer can be longer than 7, the limit must grow.
- **⚠ A maker that draws again until two numbers differ must have two to choose from.** Simplify Expressions, `frac`, with halves at the first levels: only 1/2 and 1/2, the loop never ended and the page froze (sxModel.tsx, mended). After a new maker: every kind at levels 0, 1 and 2, with a clock on it.
- By hand: the words on the empty paper go away at the first stroke, and the hand of How to use writes above the paper's foot (the Clear key), on every height.
- **⚠ R14 again, measured for the opening of Custom (phone short of memory).** Kept: `.explorer-in` (page.css) and the tiles and numbers of the workshop (`cs-pop`) with « backwards », so the whole page and each tile hold no layer once they are in. **But the five `.animate-test-*` (lessons.css) keep « forwards »:** the window then has its picture ready when it comes in again; with « backwards » 12 frames with holes in 10 openings and closings, with « forwards » none. So: measure each one by itself, the rule « never both / forwards » is not for a window that comes in again and again.
- **⚠ How to read the trace:** of the frames with `missing tiles`, only those with `draw_result` 1 are seen; 2 = Chrome gave that frame up and kept the last one on the screen. **On its side the phone is not simulated at 1× with 21 MB:** a tile is at least 256 px high, so a low window seems to need more memory than it does. Use 2.5× with 131 MB and waits three times as long (`/home/claude/w/shoploop.cjs`, `loop.sh`: DSF=2.5 SLOW=3). Upright: 1× with 21 MB is right. A tablet on its side (1180×820): 1.25× with 100 MB (at 1× with 64 MB one small piece was missing 2 times in 6, at the right scale 0 in 6); a tablet upright: 1× with 64 MB.
- **How a whole test is checked: `/home/claude/w/full6.cjs OP WxH:out`** reads the right answer from the page, answers all twelve (`BAD=2,7` these two wrong, `PICK=1`, `LATE=1`) and the score must be exactly that. It looks for keys only in `[data-try-keypad]` (the answer's own box can show the same digit).

### R54 — ⚠ CUSTOM IN GRADE 5: Fractions, and Decimals in + − × ÷ (it. 1254, 2 Jan 2027)
- All of R48, R50 to R53 holds: the same three tabs, columns, keys, colours.
- **Files**: `decRules.ts` (the four rules of Decimals, `decRule(op)`; `hintOf`, `places`), `frac5Rules.tsx` (`frac5`). `sumRule(op, 5)` gives the decimals; AdditionTest.tsx gives `frac5` in grade 5. `hasCustom`: the sums of grade 5 have Custom only when the topic is Decimals (`savedTopic()`, roadmap/grades.ts).
- **Decimals: how the numbers are kept.** In ten-thousandths, whole (`DEC4`, `dec4`: 2.5 is 25000), in the test that is kept, in the question and in the answer. Nothing is ever lost to floating point. In a question: `dl` (on one line), `hint` (« Think: 25 × 14 = 350 »). In a column (+ and −) they go as the ordinary test has them: whole numbers on one footing, `da`, `db`; the 0 that is missing is written by the student.
- **Decimals: how they are typed.** `dec` in the rule. The keypad keeps its three columns: 0 and the point share the first one of the last row. One point, up to two digits after it, up to four in all. In its box the point is only a dot, with no tile. The keyboard: . or ,
- **By hand, with a point**: HandPad finds the small dots, takes them out, reads the rest with the same reader as before, and puts each point between its digits (`points`, `pointed`). In ÷ the two dots of the sign are told apart (over or under its line). A 0 in front of a point is not asked about.
- Six kinds each. +: Tenths, With a carry, Hundredths, Missing number, Different lengths, A whole number. −: the same with borrowing, From a whole one. ×: By 10 and 100, By a whole number, Less than one, Missing number, Two decimals, With hundredths. ÷: By 10 and 100, By a whole number, By tenths, Missing number, A decimal comes out, By hundredths.
- + and − stand in a column to begin with; × and ÷ on a line, with a hint that can be shown (Options, Hint).
- Why two numbers can't go together is said: « This division never ends. » (1 ÷ 3), « Give one a point, like 2.5. ». **These lines have up to 28 letters**: on 340 px a longer one takes two rows and moves the keys.
- **Fractions**, three sides on the three columns of the tabs: Add | Take away | Multiply. Two fractions, each with its own bottom, 1 to 12. **A bottom of 1 is a whole number**: 3 over 1 is shown as 3 (box kind `whole`). The answer is shown in its simplest form, any fraction equal to it is right; where it is a whole number the student may leave the bottom empty (in the ordinary test, too).
  - Add, Take away: One bottom fits, Different bottoms, Harder bottoms, Missing top, A whole number (From a whole), Then simplify. Multiply: A part of a part, Two fractions, Over a whole, Missing top, A whole number, Then simplify.
  - The line under the boxes says why it is hard: « One bottom for both: 6 ».
  - Option Picture: two bars, each cut into its own parts (2 is two bars); × has a square cut both ways, the part where the two meet is the answer.
- Pick one, decimals: the point one place off; the digits added as if the points did not count (2.5 + 1.25 = 1.5); one step too many or too few. After a wrong one: « The digits are right, the point is not: your answer is 10 times too big. »
- `Rule.sides` and `signs` may be three now (`.cs-pen.is-3`).
- How to use: `FRAC5` and `DEC2` in customStops.ts; the hand writes 3.5 + 5 (`INK5`).

### R53 — ⚠ CUSTOM IN GRADE 4: Multiplication, Division, Equal fractions, Tenths & hundredths (it. 1253, 2 Jan 2027)
- All of R48, R50, R51, R52 holds: the same three tabs, columns, keys, colours. Nothing new to learn for the grown-up.
- **Files**: `mul4`, `div4` in customRules.ts (`sumRule(op, 4)`); `equalRules.tsx` + `equalTest.ts`; `tenthsRules.tsx` + `tenthsTest.ts`; the questions from given numbers: `efOf` (efModel.tsx), `thOf` (thModel.tsx). In efModel each question has become a function of its own (`missQ`, `divideQ`, `simplifyQ`, `equalQ`, `halfQ`, `cmpQ`): `makeEf` draws the numbers, `efOf` gets them; one text for both.
- **Multiplication**: Two by one, Three by one, Four by one, Times tens, Two by two, Missing number. Up to 4 digits × 1, or 3 × 2. **Shown in a column to begin with** (here two rows are the lesson); on a line is the other way. 47 × 30 is always on a line: its first row would be a 0.
- **Division**: Two, Three, Four digits, Some left over, A 0 in the answer (618 ÷ 6 = 103), Missing number. **The long way to begin with.**
- A subject's first way to be shown is the first of its `look.of` (`emptyTest(…, view)`); the words under the list name only the other one.
- **Equal fractions**, two sides:
  - Equal, 2/3 = ?/12: three numbers are typed, **the fourth is worked out** (`solve`) and is the one the student finds. The ? stands on the second fraction's top or bottom (`spots`); moved, the number that it covered is written in. Down, too: 6/8 = ?/4. The third box says × 4 or ÷ 2.
  - Compare, 2/3 or 3/4: the student finds the sign.
  - Made for you, six on each side: Missing top, Missing bottom, Make it simpler, Simplest form, Equal or not, Bigger numbers | The same bottom, The same top, One bottom fits, Any two, One half, Near a whole.
  - Each fraction has a bottom of its own: `four`, boxes a over d, b over e.
- **Tenths & hundredths**, two sides:
  - Read it, 0.47 from its two digits, the tenths teal and the hundredths violet, as on the board; the ? on the decimal (read from the coloured square), on its tenths or on its hundredths.
  - Use it, 0.5 or 0.45: two decimals as they are written. Kept with a 1 in front (`pack`: 0.05 is 105, 0.50 is 150), so no 0 is lost.
  - Six on each side: Tenths, Hundredths, The digits, On the line, To a fraction, From a fraction | Which is bigger, Longer not bigger, Equal or not, Close ones, Put together (3/10 + 4/100), Of a dollar.
  - Option: Squares, hidden or shown; where the square is what is read, it always shows.
- **What a rule can say for each of its sides** (new in `Rule`, all optional): `order` (the boxes as they are filled), `box` (what one holds: one digit, a bottom 2–12, two digits: how the next one is lit), `solve`, `ask` / `spots` / `spotNo` (where the ? stands), `named`, `third`, `after`, `pre` (« 0. » in a box), `pack` / `open`. Changing side empties the boxes where `ask` is there.
- A number half-way typed is not scolded: with `solve`, why it can't be is said softly until two digits are there.
- Pick one: the usual mistakes (as much added to the top as to the bottom; 3/10 + 4/100 = 7/100; 47/10).

### R52 — ⚠ CUSTOM IN GRADE 3: Multiplication, Division, First fractions (it. 1252, 2 Jan 2027)
- All of R48, R50, R51 holds: the same three tabs, columns, keys. Multiplication and Division are in `sumRule` (customRules.ts), the fractions in `fracRules.tsx` (AdditionTest.tsx chooses).
- **Multiplication**: Times 2, 5, 10 / 3 and 4 / 6 to 9, Missing number, Times tens, Two digits. Up to three digits by two, the answer up to 9,999. In a column the longer number goes on top.
- **Division**: By 2, 5, 10 / 3 and 4 / 6 to 9, Missing number, Some left over, Two digits. Not by 0, the bigger number first; with something left over only the answer can be asked; what is left over has one digit (one box in the test). Its second way to be shown is **Long way** (`long`, `LongDiv` in testUi.tsx): the number under its line, each digit of the answer over its own, r beside them.
- **First fractions: two tops and ONE bottom**, typed once, standing under both (`under`, box `d`, 2 to 12; tops 1 to 9, never over the bottom). Two sides, Add | Take away (`sides`, `signs`, `sideOf`), where the others have Digits | By hand; no paper. A digit goes on by itself: top, bottom, top (after a 1 in the bottom it waits: 10, 11, 12). The ? on the answer or on a top, never on the bottom. Six kinds on each side. Option: Bars, hidden or shown (`bars`).
- **The answer keeps the bottom it was asked with** (`same`): 1/8 + 3/8 = 4/8, and 1/2 is right, too. The ordinary test still shows it made simpler.
- A question without `find` goes to the ordinary boxes of its subject (the digits of a division, the two boxes of a fraction); with `find` it is one box on a line. ⚠ `isMul2` is false on a line: 6 × 40 = ? has no rows.
- By hand: × with `readSum(…, true)`, ÷ with `readDiv`; there the dots of ÷ are kept, however short.
- Everywhere in the tests now: fractions with a lying line in the answers to pick from, in « Saved », in the results; ÷, never « : ».
- The shield on a phone: where the other shields have one choice fewer (Multiplication) the last line of Custom's foot goes, or its keys stood out of the card.

### R51 — ⚠ CUSTOM IN GRADE 2: Addition, Subtraction, Money & Time (it. 1251, 2 Jan 2027)
- All of R48 and R50 holds: the same three tabs, columns, keys. What differs is the rule (`Rule` in custom/customRules.ts).
- **A rule for each grade**: `sumRule(op, grade)` for + and −; the other subjects bring theirs with their test (`rule` in placeTest.ts, moneyTest.ts), so TestSetup and the guide don't load coins and boards. `READY` says which subject has Custom in which grade. The workshop gets the rule from its host (`t.rule`), the guide from `shopTour.rule`, `shopTour.grade`. The draft is kept for each grade apart.
- **Addition, Subtraction**: Tens and ones, With a carry / borrowing, Past 100 / From past 100, Missing number (two digits), Three digits, Three with a carry / borrowing. Never over 1,000, never below zero.
- **Money & Time: two sides**, Money | Clocks (`sides`), under Made for you and under Write your own, in the place of Digits | By hand. (« Clocks », not « Time »: that word stays out of Custom.) Nine kinds on each side: all nineteen of mtModel (AM or PM holds noon and midnight, too).
  - Money: coins dragged or tapped into one box, as wide as two columns; a tap on a coin takes it out. Up to 12, one dollar bill, and a coin beside it. Kept as one number (`code`: how many of each).
  - Clocks: hour : minutes = the clock. The hour goes on by itself (2–12), the minutes by fives; the ? on the whole, on the minutes, on the hour (only when the minutes are 0). Typed half-way, nothing is said (`wait`).
  - The rest (change, later, AM or PM …) comes from a seed (`a`, its level `b`) and a few words for the list (`say`): `mtOf` in mtModel.tsx makes the same question again. **This way any subject can have a Custom, even one that no boxes can hold**: tapped in the list, another one like it comes.
  - Options: Coins, In order or Mixed up. The coins in the list are as big as the row lets them (`--n`).
- How to use: each subject and grade with its own numbers (`SHOW`: add2, sub2, money); Money & Time has four stops of its own (coins, the money, the clock, the ?).

### R50 — ⚠ CUSTOM FOR PLACE VALUE, grade 1, and for EVERY QUESTION TEST (probTry.tsx) after it (it. 1250, 1 Jan 2027)
- Grade 1 has Custom on all its subjects now. Place Value's test is not the five operations' (useAdditionTest.ts) but ProbTest (testing/probTry.tsx), as is nearly every other subject up to grade 8: what was built here serves them all.
- **The workshop is the same** (R48), nothing in it but words: `place` in custom/placeRules.tsx. Boxes: tens (blue), ones (orange), the number. The ? on the number, on the tens, on the ones. One digit for the tens: the next digit goes on by itself to the ones. Ones up to 19 (3 tens 14 ones), then only the number can be asked. By hand: 47.
- **Nine kinds** in Made for you, an item says which (`k`, pvModel's kinds). Two numbers to compare and « 10 more » don't fit two boxes: tapped in the list, another one like it comes in their place. The others open in the boxes and keep their kind as long as their numbers still make one (`kindOf`).
- **Options**: Blocks, Shown or Hidden, in the place of Line / Column (`look`; `view: 'bare'`). Count the blocks always shows them.
- **The questions** are made by the subject's own maker from the numbers given (`placeOf` in pvModel.tsx: the maker draws them in its usual order): same words, pictures, explanations as in the levels. Pick one: the usual mistakes (74, 11, 314).
- **ProbTest `custom`**: the fifth level (`OWN`), its card and foot, the workshop (`phase: 'make'`, told to the page as `probRun.make`), the run: no time, all of it, or each question (then one after the other, told only at the end, `lost`), points, name, PDF, and a test left half-way goes on. Without a clock for each question the answer is told right away, with why, as in this subject's levels.
- **The next subject**: a rule in customRules.ts (kinds, `shown`, and boxes if it has any), its words in customShield.ts and customStops.ts, a `…Test.ts` like placeTest.ts, `custom={…}` in Lessons.tsx (ProbTestFrame).
- The shield's foot: where the levels have no choices of their own (grades 1–5 here), only the two keys, or they stood out of the card. The line over the drum keeps the height of the others' words: on a tablet the drum went up 12–23 px at Custom (on Addition, too; mended).

### R49 — PRACTICE WHAT YOU MISSED: after a test, a short one made of the mistakes; Addition and Subtraction, grade 1 (it. 1247, 1 Jan 2027)
- A key in the results, before New test, only when something was missed: the wrong ones, and the ones the time ran out on; not the ones left by stopping early.
- **What it asks** (`practiceOf`): each missed question again, and others like it (as many digits, with a carry or a borrow or without, the same number missing, as big), or only the answer seen in the results would be remembered. Others first, the missed ones in the middle. One missed → 5 questions, two → 6, three to six → twice as many, more → at least 12, at most 20.
- **It is not a test**: no clock (« No clock. Take your time. » in its place), one question after the other, and each answer is said at once in that same place: « ✓ Right. » or « ✗ Not yet. 60 − 45 = 15, not 25. »; the squares go green or red. No points, and not among the results kept (`drill`).
- At its end: « Practice 5 / 6 », and the key again for what is still missed; with nothing missed, « All of it is right now. » Closed in the middle, it is offered again, as a test.
- **On another subject or grade**: `hasPractice`; for an operation also how « like it » is made (`likeIt`). The subjects with their own tests (probTry.tsx, ProbDone.tsx) don't have it yet.

### R48 — ⚠ TESTING: a fifth level, CUSTOM, a test made by a parent or a tutor; Addition and Subtraction, grade 1 (it. 1241, 1246, 1249, 1 Jan 2027)
- Julian: a fifth shield, above Pro, the same behaviour and motion, a relaxing colour of its own; in it an adult makes the test: drags numbers, or writes them by hand and they turn into print; the time (a short one, too), how much each question is worth. **The example for all the other subjects.**
- **The shield**: `CUSTOM`, quiet turquoise #58b7b0 (Julian chose it out of four, it. 1242; the first, a rose, was too pink); every other shade of it is mixed from this one (`--p`, `.is-ask`). The drum takes any number of levels; the levels are five only where `byHand` (TestSetup.tsx) says so, the rest keep four. Its foot has words and keys of its own (`own` in LevelReel.tsx; `rest` in drumKinds.ts): Build a test, My tests; as high as the others' (`--fh`), so nothing moves as the drum stops. Two kinds of foot are measured and drawn apart (`baseOf`, `ownBase` in drum.ts).
- **The workshop, simpler (it. 1249; Julian: "are we too complicated?")**: three tabs over the left window, and only what the tab is for under it. **Made for you** (opens first, and after New test): six kinds, how many, one key. **Write your own**: [a] + [b] = [?], with **Digits** (dragged or tapped, or the keyboard: 7 + 5 Enter) or **By hand** (Write it's reader; an unclear sign is asked about). **Options**: the clock, Answers, Shown, Order; « You can leave these as they are. » Under both windows only Start test, Save, New test, Exit. The answer is always worked out by the app. **The ? is a tile, too**: on a number it makes 7 + ? = 12; after Add it goes back to the answer. Up to 3 digits a number, 40 questions. A question tapped in the list opens Write your own.
- **How it is laid**: the three sheets (`.cs-pan`) lie in one place, as high as the highest, so nothing moves from tab to tab; all that stands on them stands on the tabs' own three columns (`.cs-3`, `--w3`): kinds, − 5 +, the clock's three choices, − 00:20 +, and the settings (the word under the first tab, the two keys under the other two; all six as wide as each other). Measured 0 px apart on 12 screens, both subjects.
- **The list**: dragged into another order, tapped to change, stars = points (1–3, given by how hard it is, tapped to change), × takes it out.
- **The time**: none, for the whole test, or for each question (5 s – 3 min; the clock of the question; when it runs out the next one comes, no going back). Answers: written or picked. On a line or in a column. In this order or mixed.
- **The result**: points made; « Overall score » goes by the points, not by the number of questions (`points` in ResultChart.tsx, the PDF too); time that ran out on a question is said so (`lost` in testEnding.ts), never « Ended early by the user ».
- **Words (Julian): « student », not « child »**, in Custom and on the back of every shield (« Helping a student »): tutors read it, too, and the older grades.
- **How to use, beside My tests** (it. 1243): the same guide as in Learning and Lessons (HowToUse.tsx, `custom`), ten stops in explorer/customStops.ts, in the order of the tabs (it. 1249: first Made for you, then Write your own, the list, Options). Its hand really does it: drags through useTiles (`fire`, `carry`), writes 3 + 5 on the paper. Each stop puts the workshop where it needs it (`shopTour.set`, custom/shopTour.ts), and at the end, or at Exit, the parent's own test is back as it was; no draft is kept meanwhile. It says, too: tap a question to change it, New test, the points come at the end, the tests stay on this device (it. 1244). On a phone on its side the high parts stand on the guide's bar (`bring`, `high`), the words over them. 384 px high or less (a Galaxy is 360; an iPhone with Safari's bar about 340): the words wide and low, two lines, their signs in a row (the end of shop.css). Always try a height of 340–360, too, not only 390. On 340–384 px the left window is 193 px high, so the words stand over it and the bar under it: any text of a stop there has to fit two lines.
- Kept in this browser only (`math-explorer-custom-tests`; what is begun: `-draft`). A child elsewhere doesn't see it: that waits for the server (Open items).
- **A tablet, a laptop, a desktop (it. 1244, 1249)**: two windows, as wide and as high as each other, down to the bottom; the last row of keys 13 px from the frame. In the frame's first row, beside « Back to Testing »: Build a test, My tests, How to use, the name (a portal into `data-frame-row`, TestWindow.tsx). The four keys: as wide as the left window; under 80 rem wide, as both. **Never the word « Time », on any screen** (Julian, it. 1245): No time, Whole test, Each question say it themselves. By hand: the paper fills its window (`contain: size`, or the canvas made it grow). At the foot of the test's window, what was chosen in Options (20 seconds each · written) and how many questions and points.
- **The keypad is a phone's** (Julian): 1 2 3 / 4 5 6 / 7 8 9 / 0 ? ⌫. The three tabs, the three boxes and the keypad share one width and three columns (`--w3`); + and = halfway between the boxes. A number of two or three digits makes its digits narrower: nothing moves. Too low for four rows (a phone on its side): three rows of four; the guide on a laptop keeps four rows of three.
- **Exit, « Back to Testing », New test** with a test that is not saved (`unsaved`) ask first, in the app's own window (TestDialog): Yes loses it, No stays. Learning, Lessons, Log out don't ask: what is begun is kept as a draft. Delete in My tests: the same window.
- **Add to the test and Clear** (it. 1245) stand under the digits, from edge to edge of them, a half each; in a low window (a laptop, a tablet on its side) under the first two columns, the words under the third.
- **A phone upright**: the window of the three tabs, the list, the four keys two by two, Exit the last. **A phone on its side**: the window in two halves: the tabs, the boxes or the clock on the left, the digits, the kinds or the settings on the right, so a digit is never dragged from out of sight; then the list, the four keys in a row.
- **Subtraction** (it. 1246): the same workshop. Never below zero: 5 − 8 says « The bigger number goes first. » and can't be added; 5 − 5 can. Kinds: Up to 10, Past 10 (13 − 5), Missing number (12 − ? = 5), Up to 20, Tens and ones, With borrowing. A column has the boxes for what is borrowed. On the paper only −. Picked answers: the usual mistakes (42 − 17: 35). Each operation keeps its own draft and its own tests.
- **On a subject that is not an operation: R50.** On another operation or grade: an entry in customRules.ts (`RULES`, `hasCustom`), its words in customShield.ts (`SAY`) and in explorer/customStops.ts (`SHOW`, `INK`); in the test, `lineOf` and `nearChoices` must know its sign. The workshop, the list, time, points, My tests stay as they are. On a subject that is not an operation: a model of its own question, too (what the boxes are).

### R47 — ⚠ „Write it” in grade 2 (+ and −) and for DIVISION, grades 3 and 4 (it. 1239, 1240, 1 Jan 2027)
- All of R31 holds. Grade 2: the same window (`WRITES` in `ctl.ts`); « Step by step » shows the regrouping on the big board. Explain to Me has its words there (voice only is grade 1's).
- **Two ways to write a division** (`divRead.ts`): a row, 12 ÷ 3 = 4; or the American long one, 3, an arc and a line over 12, the answer over the line. What is left over after a big R: 13 ÷ 4 = 3 R 1 (a small r is read, too). Up to 4 digits by up to 2; by 0: „We cannot divide by 0.”
- **Read**: the sign first, then each number by itself (`number`: only digits stand there). ÷ = a short line with a point over or under it; a line with no points is asked about: ÷ or −. The arc and the line may be one stroke; a lying line goes with the digit it touches (roof of a 5, tail of a 2); lines under the number (the child's own work) and an = after a long one are left out of it, and move along.
- **Put right**: each digit of the answer stands over the digit that it ends with (`longLaid`); the board writes its answer there.
- **3, and nothing about what is left: „Almost. Something is left over.”** The child's 3 stays, green; only R 1 is put beside it (`almost`).
- After each answer the multiplication that shows it: „3 times 4 makes 12, and 1 is left over.”
- Over a long division there is always room for its answer: the writing becomes a little smaller for it (`sky`, `roomy`).
- Models: Julian's R (6), his arcs, 20 digits more (signs-div.json; the squares 2-01, 2-02, 3-01 hold 1s). Root, <, >, ≤, ≥ are kept there for later.
- Measured on made-up crooked handwriting: 83–97 % read at once, the rest asked about, about 1 in 100 wrong without a question; sums as before (98.6 %). Not measured: a finger on a phone, a child.

### R46 — ⚠ GCF & LCM, grade 6, and the harder Pro test of Equations, grade 8 (it. 1237, 1238, 1 Jan 2027)
- **GCF & LCM** (op `gcflcm`, tests `gl`; 6.NS.4), six tabs: Factors, GCF, LCM, Prime factors, Two circles, Pull it out. After Powers in the grade 6 list. The voice says "greatest common factor", "least common multiple"; the short names once, letter by letter.
- **Colours**: the first number blue, the second one warm, what both have gold, the answer green.
- **What is said is seen as a motion**: the squares go into other rows, what is left over stands aside in warm; the factors two numbers share are joined by a line; two jump along a line and land together; a tree splits down to the primes; what both have slides into the middle of two circles; two rectangles of the same height are pushed together.
- **Equations, Pro** (8.EE.7b, 8.EE.8c): 3(2x − 1) − 2(x + 4) = 5; parentheses on both sides; 1/2 x + 1/3 x = 10, taken LCM times; decimals on both sides; two plans, and where their lines meet; find the mistake. Answers are whole and above zero. What was in Pro before (a decimal, a story) is in Advanced now. Lessons 13–16 teach them.
- **A question's fraction is one string**: {`${a}/${b}`}, never {a}/{b}: in pieces it is not drawn with its lying line. `Say` (twoModel) draws them, too.

### R39 — ⚠ BOXES, grade 6, and PRISMS, grade 7: one engine (it. 1220, 1221, 31 Dec 2026)
- Op `boxes` (6.G.2, 6.G.4), icon ▣, after Flat Shapes. Tabs: Fill it (a row, a layer, all of it), Half cubes (whole ones leave a gap; 8 small ones make one), Open a box, A tent, A pyramid (their nets), How high? (water in a tank). Op `prisms` (7.G.3, 7.G.6), icon ◭, the last of grade 7. Tabs: Any base (it lies, stands up, is filled), Two parts (a house), Around it (the sides unrolled: P · h + 2 · B), Cut it (flat, upright; a prism beside a pyramid), Back to h. Grade 8's Volume and Areas of Solids are not touched.
- **The engine (bxGeo.tsx):** a `Body` is its base (a polygon on the floor, counterclockwise) and its height (or `apex`: a pyramid). Every point is in space; `cam(yaw, pitch)` shows it; `fit` puts it in its room at every moment, sizes and names too, so nothing is ever cut off. A closed body shows only the faces turned to us (`Faces`): with all of them, thin prisms were drawn wrong.
- Figures: `FillFig` (cubes; `half`), `BodyFig` (`lie`, `f` filled up to, `glass`, `water`, `bs` its base), `NetFig` (`t` 0 … 1; it falls open, or `roll`: unrolled; `on`: one colour of faces lit; `ar`: the areas), `PairFig` (two bodies, `ap` apart), `CutFig` (`c` how high, `st` upright, `up` the part taken off). All glide by `useGlide`, the same in the board, Explain to Me, the lessons and the tests. On the net tabs the slider opens and closes the net by hand.
- Colours: l blue, w green, h violet, B gold, V orange, SA rose; faces of the same size have the same colour. A size stands on its edge, in the edge's colour, outside the body.
- « SA » for the surface area (S was mixed up with s, the slanted side). Fractions with their line lying, in pictures too (`T`); said « 2 and a half » (`said`), never written as 2 1/2 in what is said.
- 12 + 12 lessons (`bx1`–`bx12`, `pr1`–`pr12`), 17 + 15 kinds of questions. Tents and slanted prisms have whole sides (3-4-5).

### R38 — ⚠ CIRCLES, grade 7 (it. 1219, 31 Dec 2026)
- Op `circles` (7.G.4), icon ◯, the last in the grade's list. π = 3.14 everywhere. Tabs: Radius, diameter (r turns like a compass; d = 2 · r), Pi (a wheel rolls once: 3 diameters and a bit), Around it (the edge opens into a line; C = π · d), Inside it (slices in a row become a rectangle; A = π · r²), Back to r (from C or A), Half a circle (the curve and the straight side).
- **Colours, the same in the picture, the lines and the voice's words** (ciGeo.tsx): r blue, d gold, the edge (C) orange, the inside (A) green, π violet.
- **The figures** glide by `useGlide`, so the board, Explain to Me, the lessons and the tests show the same picture. `EdgeFig`: `hid` = the circle is not known yet (Back to r), only what is known stands there; `big` = it stays a circle, as big as there is room; the brackets of the diameters wait until the edge is a line.
- Radius, diameter goes from r = 3 to 5: below that the two sizes do not fit in the circle on a phone on its side.
- Written « Pi », never π, in names of tabs and lessons: in capitals it became Π.
- A formula in a lesson is `{CiEl({ t })}`, not `<CiEl t>`: the voice does not read a component.
- 12 lessons (`ci1`–`ci12`), 19 kinds of questions (ciModel.tsx). Pro: a ring, what is left of a square, a wheel's turns, r twice as big (A four times), which pizza is worth more, find the mistake.
- **Grade 6's Flat Shapes keeps its Circle tab, as an extra (Julian: not taken out, but said).** It says so everywhere it comes: a line on the board and the voice (« An extra: step by step in grade 7, Circles »), lesson 6, the Pro test (its card and its two questions), the Roadmap card. Any subject shown before its grade is said the same way.

### R37 — ⚠ SIMPLIFY EXPRESSIONS, grade 7, on tiles (it. 1218, 31 Dec 2026)
- Op `simplify` (7.EE.1–2), blue #60a5fa, icon 3x; before Two-Step Equations in the grade's list. This is "Like Terms in 7": another subject than grade 8's Like Terms (`liketerms`, with x · x), which is not touched. No x · x, no y here. Tabs: Like terms (3x + 2 + 2x + 4), With a minus (red tiles; a tile and a red one make zero), Parentheses (3 rows of x + 2), Minus outside (every tile in the parentheses turns over), Factoring (equal rows; the slider tries 2–5 rows, and says how many tiles are left), Percents (p + 20% = 1.2p; the slider goes from −50% to +50%).
- **The tiles (`TileFig`, sxGeo.tsx):** `sceneOf(e, look)` says where every tile stands at stage `st`; the tiles glide there by CSS (`sx.css`), so the board, Explain to Me, the lessons and the tests show the same picture. One size of tile for all the stages; violet x, gold 1, rose = with a minus (its sign is written on it too).
- **`useMoved`:** the tiles glide only after a step. A lesson fits its picture into its room with `zoom`, and with a transition on px they wobbled as the page came in. Any new picture moved by CSS transitions in a lesson needs the same.
- `EqBoard`'s `tries.name(x)`: what stands before the slider when it is not x ("3 rows", "+20%").
- **The voice (`spokenBag`, voice.ts), every subject:** 3(x + 2) was read "3 x plus 2"; now "3 times the quantity x plus 2", as an American teacher says it.
- 12 lessons (`sx1`–`sx12`), 18 kinds of questions (sxModel.tsx): wrong answers are what goes wrong most often, never one that says the same as the right one. Pro: a price up and then down, the way around a shape, two parentheses.
- `Rect` (twoModel.tsx): a long name (x + 3) gets its room beside the rectangle.

### R36 — ⚠ TWO-STEP INEQUALITIES, grade 7, on the same board (it. 1217, 31 Dec 2026)
- Op `twoineq` (its name in full, so that it is not taken for grade 8's Inequalities, `inequal`), 7.EE.4b, rose #fb7185, icon ≥. No brackets, no ∞ sign: they come in grade 8. Tabs: One step (x + 3 > 7), Two steps (2x + 3 ≤ 11), Why it turns (2 < 5 → −2 > −5: two numbers jump over zero), With a minus (−2x + 5 > 11, the sign turns), With money (rides at a fair: only whole ones count).
- **The balance leans, and stays leaning the same way** when the same is taken off both sides: that is why the sign stays. Then it gives way to the number line (`PanLineFig`: `ln`): the ring (empty: not in; full: the sign says equal too), then everything that works, in colour.
- **`useGlide` (tiGeo.tsx):** every number of a picture's state goes to its place by itself (ring, colour, jump, blocks of money), the same in the board's own steps, in Explain to Me, in the lessons; a picture only says where it should be.
- The slider follows the steps: a step's `s.xv` is the x that stands there (`TwoIneqBoard`), so the marble, the slider and the plate always say the same.
- The line is drawn at the size it is seen, 11 numbers at most (0 to 10, −5 to 5), so that it stays big on a phone. `IvLine` (ivGeo.tsx) got `dots` (whole numbers as big dots) and an end between two whole numbers (3.5) with its number over it; `JumpFig` got `bare`.
- Money: at most = round down (4.8 rides → 4), at least = round up (3.5 boxes → 4): not a rule, ask what the story needs. The money never comes out exactly.
- 12 lessons (`ti1`–`ti12`), 16 kinds of questions (tiModel.tsx). Answers: picked (the four signs; the sign not turned; the number with the other sign) or a whole number. Pro: the inequality has to be found (an average of tests, money that goes down), a minus before the parentheses.
- **The cards of the tests: a fraction in an example has its line lying, in every subject** (`lying` in reel/drumFace.ts).

### R35 — ⚠ „Write it” FOR EQUATIONS, grades 6, 7, 8 (One-Step, Two-Step, Equations, Systems; it. 1211–1216, 31 Dec 2026)
- The same window as R31 (`op: 'x'` in `ctl.ts`; everything there still holds: one place, Stop, « ? », cards, sheet). The child writes 2x + 3 = 11; the star: it is put in line and solved, a line for every step, the voice first, the line written from its first word on; the `=` one under the other. Or the child goes on alone, line by line, or only x = 4: each line is looked at (does it keep the same x?), good ones green, the first wrong one pink and crossed, gone, and done together from the last good one; at the end x is put back in („both sides make 11”).
- **Reading**, `eqRead.ts` (on `units`, `group` of `sums.ts`): each row is an equation; one that ends with a sign, or whose next row begins with = or +, goes on there. Two crossing lines: standing = +, leaning = x (`dev`, 24° between them, both near it = asked); never ×. The letters are compared only when they are asked for (`withLetters`, `signs(ss, only)`): sums read exactly as before (400 random ones, the same letter by letter).
- `NEAT_XY`, `HAND_XY` in `reader.ts` = the letters, Julian's 10 x and 10 y among them (two lines, two arcs, a bar across; y in one stroke or two). x is two thirds of a digit high, y goes under the line (`FORMS`, `eqLaid` in `neat.ts`).
- **Solving**, `eqSolve.ts` (`solve`: alike together, the letters where there are more of them, the number away, divide; fractions, below zero, no x, every x: 3 = 5 in pink). At most 4 digits a number; x and y together: „let’s use just one letter”.
- `eqTold` in `say.ts` = what is said; `solved`, `mark`, `step`, `finish` in `pad.ts`; the demonstration: `demoEq` in `demo.ts`, `writeEq` in `pad.ts`; How to use: `writes: true` in `boardTour`.
- **Parentheses (it. 1212):** 3(x + 2) = 12, −2(x − 3) = 10, 5 + 2(x + 1) = 3x + 4; no parentheses inside others. One stroke that bends one way = `paren` in `sums.ts` (only for equations); its bend tells it from a 1. Its pair decides (`cut` in `eqRead.ts`): a 1 that bends a little is asked about only where a pair makes sense; a `(` alone stays `(` and the voice says „And close the parentheses.” (`state: 'close'`).
- Solving them: alone on their side and the number divides = **divide first** („Divide both sides by 3.” x + 2 = 4); else **open them** („The 3 multiplies everything inside.”), then alike together. Said: „3 times the quantity x plus 2, equals 12”. While it is said, the number before and both parentheses are lit (`of: 'p'`).
- Neat: a parenthesis is 1.22 of a digit high, closer to what is inside (`between`; next to a 1 more room). **The signs slide in line without going over one another**: those that go right begin with the last one, those that go left with the first (`when` in `tidy`).
- **⚠ Fractions (it. 1213): ALWAYS with the line lying, never „/” (Julian: "1, a horizontal line, 2"), on the paper, among the signs read, in the answer.** ½x + 3 = 7, x/3, (x + 2)/3, ½(x + 2), x + ½ = ¾, x/2 + x/3 = 5 (written lying). In the code a fraction is `{1|2}` (`rawText`, `qText` in `eqSolve.ts`); `said` makes its words („one half”, „3 fourths”, „x over 3”, „x plus 2, all over 3”; over 10: „9 over 12”).
- Reading them: `fractions` in `eqRead.ts`, before the rows: a lying line with something close over it and close under it; no minus between two rows, no roof of a 5, no line of an =. Top and bottom are read by themselves (`cut` with `bare`), the whole is one sign of its row; its signs carry `fr`, `part`. Nothing under the line: „And what is under the line?” (`state: 'under'`).
- Solving them: one letter only = the last thing done is undone first, then times the number under the line („Multiply both sides by 2.”); more fractions = every part times one number („No fraction is left.”); x + ½ = ¾: first x = ¾ − ½, then „3 fourths minus 2 fourths”, x = ¼. All sums are exact (`Q`).
- Neat: its numbers are 0.7 of the row's (`SMALL`), a row with a fraction is taller (`half` in `eqLaid`), more room by the line when the pen is thick for so small a writing (`LEAN`). `eqWords.ts` = the words of a row, and what each step is about (moved out of `pad.ts`).
- Fractions measured: 1100 equations (400 of them in rows close together), 93 % read at once, 5 % with a question, the rest read wrong but asked about, 2 wrong without a question; without fractions the same as before.
- **⚠ Decimals (it. 1214): the answer in the way the child writes (Julian).** Decimals on the page and no fraction = every line and the answer in decimals (`inDecimals`, `dec` in `solve`); fractions stay fractions; both together: first „Let’s write every number as a fraction.”; one that never ends (0.3x = 1) or has more than 4 places: a fraction, and why. Inside, a decimal is an exact fraction (`Term.dec`), nothing is rounded.
- 0.5x = 4: „Multiply both sides by 10. No decimals are left.” 5x = 40, x = 8 (by 100 for 0.25x). Said digit by digit: „0 point 2 5” (`decWords`).
- The point (`pointed` in `eqRead.ts`): a touch of the finger or a very small line, low, between two digits or before one (.5). A touch anywhere else goes by itself (`stray`); 0. waits for its digit; a sign after a point that is no digit is asked about. In `pad.ts` a touch counts only for equations (`tiny`).
- Decimals measured: 1100 equations, 92 % read at once, 8 % with a question, 2 wrong without one; the rest as before.
- **÷ (it. 1215):** x ÷ 3 = 4, (x + 2) ÷ 3, 0.5x ÷ 2; the lines keep the child's ÷ (`Term.over: 'div'`, `txt` and `src` with decimals); „Multiply both sides by 3.”; numbers alone first („12 divided by 3 is 4.”). Read: a short lying line with a point over and under it, one of them is enough (`divides`). A point in the air waits 1.6 s before it goes (the first point of a ÷ comes before its line).
- **⚠ Two equations with x and y (it. 1216), GRADE 8 ONLY** (`pairs` in `WriteBoard`: 'may' = Equations, 'must' = Systems; in grades 6 and 7 still „let’s use just one letter”). `eqPair.ts`: a letter that stands alone is put in its place in the other one; else the easiest letter goes (add, or take one from the other; first times a number); then the other letter from the easier equation; both checked. Never true: „the two lines never meet”; always: „the same line twice”. One equation only: „Two letters need two equations.” (`state: 'second'`). The first two rows are the equations, the child's own come after them (`holds`).
- While a step is said, the rows that it is about light up (`Step.rows`, `light`). **On a wide paper the second letter stands in a column of its own, on the right, when all is larger so** (`cut`, `fit` in `eqLaid`). A brace drawn before the two rows is no sign and is put right too (`braceOf`, `braceTo`).
- **Systems has BOTH keys, Draw it and Write it** (`data-two-keys`, draw.css): narrow and upright they are „Draw”, „Write”, and under 24 rem and at 48–56 rem the words „Step delay” go, so that Back stays on the row (320 … 1440 measured).
- A sign is asked about only among those that can stand there (no + before another sign, before the =, at the end): a quarter fewer questions (it. 1216).
- Measured (it. 1216): ÷ 700 equations, 91 % at once, 1 wrong without a question; systems 800, 90 % at once, 8 % asked, 5 wrong without; the others: 93–95 % at once.
- Choosing a sign: 18 keys, 6 on a row, 9 on a phone on its side (`.is-x`): full rows.
- Parentheses measured: 600 equations, 90 % read at once, 10 % with a question, 0 wrong without a question; sums as before (400 of 400).
- Measured on handwriting made crooked by the computer from Julian's signs: 1000 equations, 90 % read at once, 9–10 % with a question, 1 wrong without a question; twice as crooked: 98 %, 3 wrong in 400. Not measured: a finger, a child.

### R34 — ⚠ ONE-STEP EQUATIONS, grade 6, on the same board (it. 1210, 31 Dec 2026)
- Op `onestep`, grade 6 (6.EE.5–8). Tabs: Try a number (x is put in the box, the balance tips or is level; a slider), Plus, Minus (balloons), Times (3x means 3 times x), Divide (x ÷ 3, also written x over 3: one slice of a box, made whole), Fractions (3/4 x = 6; also 6 ÷ 3/4 = 6 · 4/3), More or less (x > 4 on the line from 0 to 10: an empty ring, what works in colour; no brackets, they come in grade 8).
- `EqBoard`'s `tries` (eqBoard.tsx): a slider for any case: `look(x)` = how the picture stands, `plate(x)` = what is said of it, `start`, `lo`, `hi`, `step`. `PartEx.div` = x ÷ q; `b: 0` = no weights beside it.
- **The number line is drawn at the size it is seen** (`LineFig`, `lineRoom` in oneGeo.tsx: 440 × 260, on a phone 350 × 216), never stretched: sharp, and its numbers stay big on a phone. `LineMove` (EqMoves.tsx) moves it by the words.
- Check: x is put back in the box and what was taken off comes back, so the child sees both sides level.
- The numbers tried are never the ones in the equation (`makeTry`).
- **Stories as bars** (`Tapes` in oneModel.tsx): a row for each child, as long as its number, x violet, numbers gold, what is missing dashed. Pro: "5 fewer than Mia" (who has more?), x then y, decimals, who is right? (sometimes neither), more than / less than in a story. Answers whole and above zero: no minus on the keypad.

### R33 — ⚠ TWO-STEP EQUATIONS, grade 7, and the ONE equations board (it. 1209, 31 Dec 2026)
- Op `twostep`, grade 7 (7.EE.4a, 7.EE.3). Tabs: Two steps (2x + 3 = 11), With a minus (2x − 3 = 7: red balloons pull up as much as a weight pushes down; weights are added, balloon and weight go away two by two), Parentheses (3(x + 2) = 12: bags, share FIRST), Below zero (no balance: a road x → times → plus → the number, walked back with the opposite moves), Fractions, Decimals.
- **`eqBoard.tsx` = the engine of every equations board**: `EqBoard({ cases })`; a case (`EqCase`) gives its numbers, its lines, its big key at each step, its story, its figure. A new equations subject (grade 6: one step) = its cases only, nothing copied. `EquationsBoard.tsx` and `TwoStepBoard.tsx` do only that.
- `eqBoth.tsx`: `less` (balloons), `bag` (bags, shared or opened), `cols()` = how groups stand on a pan so that nothing falls off it.
- **Lessons' figures move with the voice** (`EqMoves.tsx`): `EqMove`, `PartMove`, `RoadMove` (each state at its word), `SheetMove` (a sheet written line by line, the wrong line marked at its word), `Swap` (one drawing turns into the next). The words are looked for one after another; a word that is missing is an error to be found by a check, not by eye.
- Test: Medium one step and two steps; Advanced also parentheses, fractions, below zero, like terms, several steps, a story, find the mistake; Pro: 12 − 4(x + 5) = −40, a taxi ($2.50 a mile), a rectangle's perimeter, numbers one after another, decimals, find the mistake (or No mistake). Numbers up to 13 or so for x, below 0 too.
- **⚠ The answer's keypad has a minus** where a subject's answers can be below zero (`belowZero(q)` in probModel.tsx → `signed`): on EVERY question of that subject, so that it gives nothing away; pressed at any time, once more = away; a keyboard's "-" too. Two-Step Equations (Advanced, Pro), Systems, Functions. Until it. 1209 those answers couldn't be typed at all.

### R32 — ⚠ TABLA ÎNMULȚIRII în Learning are DOUĂ LOCURI (`explorer/TimesSeat.tsx`; it. 1187, 30 Dec 2026)
Cerut de Julian; calculator, laptop, tabletă culcată și în picioare (`desk`). **Telefonul rămâne cum era** (tasta « × Table », cea mică).
- **Acasă** (la deschidere, după New Numbers, după Stop, când se schimbă o cifră): la 30 px sub linia de sub numere (`UNDER`), marginea stângă pe Learning și pe tambure, lată cât Learning · Lessons · Testing (la deget până la capătul lui How to use; nu mai mult decât dincolo) și încă 13 % (`BIGGER`, cerut de Julian după probă), cât lasă înălțimea.
- **Alături** (de la Explain to Me până se șterge tabla: și după ce s-a terminat, și la încă un Explain to Me): pătrat 11 × 11, de la marginea lui Step delay până la marginea din dreapta a lui Back, sus la nivelul numerelor. Unde nu încape pe înălțime (tableta culcată) rămâne pătrat, din stânga. Se măsoară pe `[data-step-delay]` și `[data-back-slot]`.
- **Nu alunecă dintr-un loc în altul**: se întoarce până e cu muchia spre noi, iar dincolo aceeași întoarcere continuă până la capăt (0,82 s + 1,28 s; 0,48 + 0,76 era prea repede: Julian). Primele cuvinte ale explicației așteaptă până pleacă (`explainHold`). Pe rând în jurul axei Y și în jurul lui X; înapoi, aceeași axă în sens invers.
- `--tt-room` (pe panou) = locul pe care îl ia la dreapta, ACELAȘI în ambele stări, ca numerele să nu sară. Bula explicației nu trece peste ea (`tableRoom` în `balloonPlace.ts`).
- **⚠ Numerele lungi** (`boardReach` în `pageMotion.ts`): la 4 × 4 cifre rândurile se scriu mai la stânga decât numerele și ieșeau din zonă (62,632,415 se vedea ,632,415, din it. 1073). Acum tabla alunecă la dreapta exact cât trebuie, la începutul explicației, iar pe o tabletă îngustă rândurile de sub linie se micșorează cât să încapă (`widest` în `MultiplicationBoard.tsx`). Și pe telefonul culcat (it. 1188: + dintre rânduri ieșea în stânga); telefonul în picioare o desenează mai mică, acolo nu e nevoie. Pe un telefon scund ținut în picioare, după un rezultat lung, tasta « × Table » stă în stânga (`LONG_ANSWER` în `MathExplorer.tsx`): în dreapta acoperea ultima cifră.
- **⚠ Explicația înmulțirii: primul rând pe larg, restul pe scurt** (it. 1190, cerut de Julian; `brief`, `hurry` în `multiplication/script.ts`): de la al doilea rând aceiași pași în puține cuvinte („7 × 5 = 35. + 3 = 38. Write 8. Keep 3.”), fără „Let's look in the table”, iar liniile tablei alunecă de la un produs la altul (`look`), fără să se șteargă. La adunare, la fel de la a treia coloană. Numărul pașilor (Back / Next) e același.
- Pe calculator și tabletă, după explicație, bara Pause · Back · Next se dă la dreapta dacă rezultatul ajunge sub ea (`useAside` în `PlayerBar.tsx`).

### R31 — ⚠ „Write it”: ADUNAREA ȘI SCĂDEREA SCRISE DE MÂNĂ, clasa 1 (`components/write/`; it. 1172–1186, 29–30 Dec 2026)
Copilul scrie cu degetul, pe un rând sau în coloană, câți digiți încap; tabla citește, spune și corectează. **Fără AI**: geometrie. Doar la clasa 1, Addition și Subtraction (`writes` în `MathExplorer.tsx`); cheia stă exact unde e „Draw it” la celelalte.
- **Citirea**, `reader.ts`: fiecare semn e o listă de modele (drumuri SVG); `apart` = cât de departe e forma, `walk` = cum merge mâna pe linie (de unde pleacă, unde se întoarce): asta deosebește un 8 subțire de 1, un 2 colțuros de 4. `HAND` = cele 59 de cifre desenate de Julian (toate sunt și în pagina lui „Catalog de semne”). `edge`: 1 sau 7 = cât de lungă și cât de urcată e liniuța de sus; 0, 6 sau 9 = cât din semn e cercul.
- **Foaia**, `sums.ts`: două linii care se taie = +; două linii una sub alta care NU se taie = `=`, la orice unghi, drepte sau curbate, niciodată cifre (Julian); două cercuri unul pe altul = 8. Rândurile, linia coloanei, apoi cea mai bună tăiere în semne (număr, semn, număr). Ce e după = sau sub linie e răspunsul copilului (`given`).
- **⚠ Semnele taie suma, nu rândurile** (it. 1182, regula lui Julian): toate cifrele până la + sunt primul număr, cele dintre + și = al doilea, ce e după = e răspunsul copilului, pe orice rând ar sta (și un număr pe două rânduri). `sums.ts`: `cut` citește tot șirul o dată (`step`), în două ordini: pe rânduri și în ordinea în care s-a scris (`byHand`); a doua câștigă când mâna nu s-a întors (`forward`). Doar o coloană CU linie își păstrează regula (fiecare rând un număr). Două = într-o sumă: se citește iar cu ele despărțite. Ce nu se leagă (niciun +, un semn în plus, un număr care începe cu 0) se ÎNTREABĂ, nu se ghicește. Un + cu liniile neunite e tot +. Răspunsul tablei se scrie lângă =, la înălțimea lui (`endOf` în `pad.ts`). Se măsoară cu `claude-tools/refactor/write-bench.cjs`.
- **⚠ Și la MULTIPLICATION, clasele 3 și 4** (it. 1184, cerut de Julian; `WRITES` în `ctl.ts` spune ce clase scriu): aceeași fereastră, `op: '+' | '−' | '×'`. Două linii care se taie = × acolo, la orice unghi, și un + (`CROSS` în `sums.ts`); un singur ×, două numere de cel mult 4 cifre (`MOST` în `pad.ts`), doar pozitive; ce trece de atât = `Halt` (`halted` în `say.ts`), ca la 1 − 2. O înmulțire lucrată în coloană, cu rândurile ei și a doua linie: se citește doar răspunsul (`finished`).
- **⚠ La înmulțire întâi REZULTATUL, apoi, la cerere, animația** (it. 1185, cerut de Julian; schimbă regula din it. 1184): semnele se îndreaptă, tabla scrie rezultatul și îl spune; cheia albastră spune « Step by step » (`.wr-why`, pulsează) și abia ea trimite cifrele în zbor la locul lor pe tablă (`fly.ts`; locurile: `[data-operand]` în `MultiplicationBoard.tsx`), fereastra se stinge și pornește Explain to Me cu numerele copilului (`toBoard` în `WriteBoard.tsx`, `onExplain` în `MathExplorer.tsx`). La fel după un răspuns greșit sau corect. Nimic nu pornește singur.
- **« Step by step » la TOATE trei operațiile** (it. 1193, cerut de Julian: adunarea și scăderea „exact ca la înmulțire”): după rezultat, bun, greșit sau spus de tablă, cifrele scrise zboară pe tabla mare (`[data-operand]` și în `AddSubBoard.tsx`) și pornește Explain to Me cu numerele copilului. Bilele se numără în continuare pe foaie, înainte. Tasta e una din tastele de metal ale ferestrei (`.wr-metal.is-cobalt.wr-why`), cât Undo și cât săgețile de înaltă, pe toate ecranele; a înlocuit tasta albastră cu semn („Explain it”).
- **Cât arată « ? », mâna pe foaie nu oprește nimic** (it. 1194, Julian): clic, tras sau scroll pe suprafața de desenat (`.wr-cv, .ebar, .wr-sheet`) nu face nimic; în afara ei (tastele, capul ferestrei) oprește, ca înainte. Tasta « Step by step » își păstrează textul la toate clasele, și la clasa 1 (confirmat de Julian).
- **Semnele de pe tastele de metal: alb curat și clare** (it. 1195, ales de Julian după mostră): `.wr-metal` text #fff, umbra tăiată drept (0 1px 0), linia iconițelor 4.4 din 48 (= 2px la 22px), stins 0.62. Culoarea metalului neschimbată.
- **⚠ Virgula miilor în rezultat** (it. 1186, cerut de Julian): tabla scrie 9,337,456, pe foaie și sus (`withCommas`, `comma` în `neat.ts`), de la 1,000 în sus, la toate trei operațiile. Copilul nu e obligat s-o pună: răspunsul lui bun fără virgulă primește una de la noi (cifrele se depărtează puțin, apoi virgula, apoi ✓), iar una pusă greșit trece la locul ei. Numerele din sumă rămân cum le-a scris. O virgulă scrisă de copil NU e semn: `commas` în `sums.ts` o desprinde înainte de citit (mică, la piciorul unei cifre, puțin la dreapta) și o ține pe cifra ei (`Sign.commas`). În coloană cifrele nu se mișcă de la locul lor. Vocea spune numărul întreg, ca înainte.
- **⚠ Mai mult de două semne nesigure = nu ghicim** (it. 1185, cerut de Julian: „noi nu suntem o aplicație de corect writing”; `dim` și `halt` în `pad.ts`, `unread`): „I cannot read this. Can you please write it again?”, apoi pulsează guma. Unul sau două = cartonașele, ca înainte. La fel un șir din care nu iese o sumă, deși fiecare semn pare clar. La toate cele trei operații.
- **Cifrele cu coada ruptă** (it. 1185): 2 cu liniuța de jos separată, 3 cu cel de sus separat au modelele lor (`reader.ts`); la × un minus nu există, deci o linie culcată lipită de o cifră e a cifrei (`loose` în `sums.ts`).
- **⚠ Foaia se micșorează treptat, apoi se derulează** (it. 1185, cerut de Julian; `roomy`, `fit` în `pad.ts`): când scrisul ajunge aproape de marginea dreaptă, tot ce e scris se face lin puțin mai mic (cel mult până la `LEAST` = 0,28); pe înălțime până la 0,62, apoi foaia urcă și apare o tijă pe marginea ei (`paperBar.ts`, `.wr .ebar`): aceeași cu a cardurilor din Testing (R30), în culoarea materiei; tijă, rotiță, trackpad. **Cât e loc, nimic nu se mișcă sub mână.** Pentru toate cele trei operații.
- **⚠ Ce e scris pe mai multe rânduri vine pe ACELAȘI rând** (it. 1205, cerut de Julian; înlocuiește `level` din it. 1185; `inLine`, `WORTH`, `apartFrom` în `neat.ts`, `room` / `inLine` în `pad.ts`): numere, semn, egal și rezultat, oriunde ar fi scrise, alunecă pe o linie, la mijlocul foii, cu distanțe egale. Întâi « Let’s bring them all in line. », apoi rezultatul. Se alege câte rânduri lasă cifrele cele mai mari: tot pe unul; rezultatul pe rândul următor, sfârșit sub sfârșitul sumei; `=` și rezultatul; cel mult 4. Un rând face cât două cu cifre de 1,5 ori mai mari. La fel și un rând deja scris, dacă un semn stă mai sus sau mai jos (peste 0,17 din cifră) ori distanțele sunt inegale. O coloană CU linie rămâne coloană. Undo aduce scrisul copilului înapoi, neatins.
- **⚠ Cât se explică, merg doar Stop, ✕ și vocea** (it. 1206, cerut de Julian; `held`, `hold`, `cut` în `WriteBoard.tsx`): Undo, guma, « ? » și foaia sunt stinse. **Steluța însăși devine Stop (`.is-ruby`), apoi săgețile verzi**: aceeași tastă, același colț, pe toate ecranele. Stop (sau Escape) = vocea tace, semnele se îndreaptă și rezultatul se scrie, fără vorbă (`mute`). Tastele revin când rezultatul e scris tot (`written` în `pad.ts`); « Step by step » apare abia atunci, când vocea vorbește despre el (`free` în `say.ts`). O a doua apăsare în 0,6 s nu face nimic (steluță → Stop, Stop → foaie nouă). În demonstrație și în How to use nu se blochează nimic.
- **⚠ După explicație, prima linie scrisă = o sumă nouă** (it. 1206, cerut de Julian; `fresh`, `prev`, `ghost` în `pad.ts`): foaia veche se stinge în 0,42 s, linia copilului rămâne unde a făcut-o și e prima din suma nouă; « Let’s write a new one. », netăiată de linia următoare. O atingere (sub 12 px) nu șterge nimic. Undo imediat după prima linie aduce suma dinainte înapoi. Săgețile verzi rămân, pentru o foaie goală.
- **Semnul scris mai jos, între numere, se citește corect** (it. 1205; `forward` în `sums.ts`): după un semn, mâna poate urca iar la numărul următor. 23 + 45 = se citea 23 + 4 = 5. Pe bancă („op low”, „op, = low”, „stairs” în `write-bench.cjs`): de la 37–73 % la 98 %, restul neschimbat.
- **⚠ Fără numere negative** (it. 1183, cerut de Julian: „2 minus 1, nu 1 minus 2”): dacă se scade mai mult decât este, tabla nu dă răspuns și nu verifică; vocea spune de ce („We cannot take 5 away from 2”, „The first number must be the bigger one: 5 minus 2”), numerele se aprind pe foaie, apoi pulsează guma. La steluță, la difuzor sau singură, când copilul așteaptă. `less` în `pad.ts`, `tooFew` în `say.ts`, `warn` în `WriteBoard.tsx`. Egale (2 − 2 = 0) e bine. La fel și dacă scrie minus la Addition. Regula e spusă și în „?” / How to use la Subtraction (partea 1).
- **Sub 95 % sigur, ÎNTREABĂ** (`SURE`): semnul e încercuit pe foaie, vocea spune „Did you mean 7, or 1?”, 2–3 cartonașe mari, fiecare cu culoarea lui, se aprind când sunt numite, apoi creionul (niciunul: îl scrie din nou pe o foaie curată, `AgainSheet.tsx`). Ce răspunde se ține minte pe dispozitiv (`math-explorer-write-signs`). Semnele prea strâmbe se îndreaptă puțin (`neat.ts`), cel întrebat se scrie din nou.
- **⚠ Toate semnele se îndreaptă până la capăt** (it. 1175, cerut de Julian: „fiecare cifră și semn, așa cum ar trebui să se facă”; `tidy` în `neat.ts`, `neaten` / `settled` în `pad.ts`): pe rând, albastru cât se mișcă. `better` = liniile copilului alunecă în forma corectă („Let’s draw this better”); `other` = forma nu e bună sau semnul a fost întrebat: dispare și se scrie din nou („Let’s draw this in a different way”). Abia se mișcă (sub 0,04 din înălțime) = se îndreaptă fără vorbă. Și linia coloanei.
- **Răspunsul greșit pleacă, cel bun îi ia locul** (it. 1175, cerut de Julian; `swap`, `SWAP` în `pad.ts`): tăiat cu roz, cel bun se scrie în dreapta lui (și în coloană), apoi greșitul alunecă la stânga și se stinge, iar cel bun alunecă în locul lui; la fel și cartonașul de sus (`is-gone`).
- **Explain to Me la clasa 1, Addition și Subtraction: DOAR VOCE** (it. 1175, cerut de Julian: „acolo copilul nu citește”; `heard` în `ExplainBalloon.tsx`, dat din MathExplorer): fără cuvinte, fără Summary, fără Aa și fără oprit vocea; vocea merge oricum a fost lăsat 🔊; doar semne (pauză, încă o dată, alegerea vocii). How to use, lecțiile, testele și celelalte clase: ca înainte.
- **Tonul vocii** (it. 1175, Julian): „noi”, împreună („Let’s draw it better”, „let’s see it step by step”), nu „I show you”; niciodată „crooked” sau alt cuvânt care critică scrisul copilului.
- **Steaua are trei înțelesuri** (`Star` în `pad.ts`): lipsește ceva (fără = nu dă răspunsul: „Now write equals”, un = punctat pe foaie); `= ?` spune cât face; ✓ verifică răspunsul copilului. Corect, greșit sau spus de tablă: până la 10 + 10 se numără cu bile, cu voce; la numere mai mari un răspuns greșit trimite la cheia albastră (« Step by step », mai sus).
- **FĂRĂ TEXT în fereastră (Julian: „e clasă prea mică, nu o să citească”)**: cifre, semne, iconițe și vocea; toate cuvintele sunt în `say.ts`. Vorbește mereu, și cu 🔊 oprit în rest; lângă difuzor se alege doar vocea (`VoiceControls` `menuOnly`), fără Aa. `story` = ce se spune și ce se întâmplă la fiecare cuvânt (`Cue`); o voce care nu vine niciodată nu blochează nimic (limita din `tell`).
- **Explicația ei, buton cu buton** (it. 1173): `demo.ts`, o singură dată, în PATRU părți: o adunare și răspunsul ei; răspunsul copilului, bun și greșit; semnul neclar (cartonașele, creionul, foaia curată, guma ei, OK); toate cheile (înapoi, guma, semnele citite sus și corectarea lor, cheia albastră, săgețile verzi, difuzorul, alegerea vocii, „?”, ✕). La Subtraction se arată cu 3 − 1. Orice cheie NOUĂ în fereastră intră și aici. O joacă „?” din fereastră (numerele 1–4 de sus duc la o parte, o atingere în afara foii oprește; prima dată vocea spune de „?”) și How to use (`writeStop.ts`, câte o oprire de parte: 12 la clasa 1), prin `ctl.ts`. Totul se face cu adevărat; foaia copilului se pune deoparte și revine. În How to use fereastra tace, iar bara turului urcă deasupra cheilor (`mx-tour-lift`).
- **Foaia începe la 33 px (28 pe telefon) sub semne** (it. 1179, jumătate din cât era); bulinele numărate umplu locul acela.
- **Relieful tastelor de metal** (it. 1178): ca `.mxk`, dar buza de 4 px e ÎNĂUNTRU (`--lip`), fiindcă tasta stă pe marginea ferestrei; apăsată, conținutul coboară 2 px; sub mouse 0,76 (0,87 al aplicației nu se vedea pe ele). Până nu e scris ceva sunt stinse, fără hover.
- **Pe tot ecranul fereastra merge până la marginea lui** (it. 1177; la fel Draw it pe telefon): 1 px (sau zona sigură), curba 15 px = a paginii, linia paginii stinsă, așa că ✕ stă încastrat chiar în colț.
- **Tastele sunt cât ale aplicației** (it. 1176, Julian: erau „enorme”): `--foot` 2,5rem pe calculator, 2,75rem la deget; forma, locul în colț și hoverul au rămas. Undo are și cuvântul „Undo” (nu „Back”: e deja unul sus, se confundă; it. 1178; sub 23,4rem lățime doar semnul). Cartonașele: 6,5 × 5,75rem. Fereastra de pe calculator începe MEREU sub rândul de butoane al paginii (`[data-rows]`), nu-l acoperă.
- **Fereastra**: telefon și tabletă (deget) = tot ecranul; calculator = locul exercițiului, ca R28. ✕ în colțul de sus, steaua (la rescris, OK) în colțul de jos de sub el; metal periat: tungsten, cobalt, verde închis; steaua (`icons.tsx` `Star`): albă, mată, brațele în două fețe, umbră dedesubt, marginea subțire puțin gălbuie, FĂRĂ lumină în jur (Julian: în jurul ei se vede doar metalul cheii). Rândul bilelor își ține mereu locul: foaia nu se mișcă sub mână.
- **Măsurat**: pe scris foarte strâmb făcut de calculator, 96–100 % din adunări; pe semnele lui Julian, fiecare citit fără să fie printre modele, 76 din 78. Cu degetul unui copil NU s-a măsurat încă.

### R30 — ⚠ TESTING: cele patru niveluri pe un TAMBUR ca la păcănele, la toate materiile; 10 / 15 / 20 de întrebări; culorile ca la jocuri; totul pe cardul nivelului (it. 1151–1171, 28–29 Dec 2026)
Cerut de Julian, ales pe mostre. Unde: `components/testing/reel/` (harta, §2). Un singur tambur pentru toate: `probTry.tsx` (materiile) și `TestSetup.tsx` (cele cinci operații).
- **Tamburul** (`drum.ts`, fără React): se rotește de sus în jos; **la intrare vine rotindu-se ODATĂ CU FEREASTRA** (it. 1152: aceleași 1,5 s și aceeași curbă ca `animate-test-from-…` din css/lessons.css, `WINDOW`, `easeIn`; stau amândouă în aceeași clipă, fără legănat la sfârșit) și se oprește pe Beginner; trec două scuturi (`TURN`), destul de încet ca să se citească: mai multe = iar „viteză de păcănele”. Se schimbă durata ferestrei → se schimbă și `WINDOW`. Atins cât se rotește, se așază imediat (`settle`); se vede mereu că mai e unul deasupra. Un gest = un nivel (deget, mouse, trackpad, săgeți, scara cu iconițe). La întoarcerea din test sau din Show me how nu se mai rotește, rămâne nivelul.
- **Totul e pe card** (it. 1153): numele, „Find your way · 10 questions”, 10 · 15 · 20, alegerile testului, Start test, Show me how. Cele adevărate sunt UNA singură, din React: `.dk.live`. Cât se rotește tamburul stau nevăzute peste el (se pot apăsa cu o clipă înainte); când se oprește, `house` le mută CHIAR ÎN cardul oprit, o singură piesă cu el (it. 1156). Cardurile care se rotesc poartă o poză a lor (`picture`, `paint`; fâșiile sunt `inert`), refăcută la fiecare schimbare (`sync`). Deci în teste și în cod butoanele se caută cu `.dk.live`, nu primul din pagină.
- **Oprirea fără clipit** (it. 1156): cardul oprit (`.solid`) vine lin, 0,2 s, peste cel din fâșii, care rămâne dedesubt; amândouă pe pixeli întregi (`G.b`, `G.top`), cu aceeași margine, fără halou. Nimic de pe card nu are animație CSS care pornește la apariție: `.solid` trece prin `display: none`, iar o clasă cu animație rămasă pe el ar porni iar la fiecare întoarcere (așa se „rescria” 10); numărul se animă o dată, din cod (`tell`). Nimic nu se stinge separat de card. 
- **Scara cu cele 4 niveluri**, în dreapta (it. 1157): apăsare = nivelul acela; **trasă cu degetul sau cu mouse-ul, lumina stă sub deget** și tamburul se rotește cu ea, oricâte niveluri dintr-o dată; un swipe scurt = unul singur (`Hand.rail` în drum.ts). Sensul: pe scară în sus = mai greu (ții lumina), pe card în jos = mai greu (învârți tamburul); spus lui Julian, l-a lăsat așa. Trackpad-ul merge pe `wheel`, degetul pe `pointerdown`: un gest nou se încearcă pe amândouă drumurile, și pe card, și pe scară.
- **Lumina** (`link`; it. 1163, cerut de Julian): merge pe ACEEAȘI roată cu cardul (`lag = pos`), deci ajung în aceeași clipă; roata ei proprie, mai lentă, a fost scoasă. Peste mai mult de un nivel (`from` → `to`): pălește cum pleacă, trece ca o umbră peste cele din mijloc, se aprinde pe drum spre ultimul. Doar după o intrare întreruptă are de recuperat ceva (`apart`). La capete nu iese din scară: tamburul trece un pic de crestătură, lumina nu, altfel clipește.
- **Culorile nivelurilor**, aceleași peste tot (scut, test, rezultate, PDF): verde #4ade80, albastru #38bdf8, violet #a78bfa, auriu #fbbf24. Roșul rămâne pentru greșit.
- **Întrebările**: până la clasa a 5-a mereu 10; de la clasa a 6-a 10, 15 sau 20 (`manyQuestions`: clasa aleasă, altfel prima clasă a materiei). Alt nivel = iar 10, oricum ajungi la el. **Cardul care pleacă își păstrează numărul** (it. 1153, `tell`, `forget`): în sus iese așa cum e și se întoarce pe 10; în jos piciorul lui rămâne la vedere deasupra, acolo lumina alunecă la 10 când tamburul se așază. **Swipe stânga-dreapta ORIUNDE în fereastră** (it. 1152): un deget sau două pe trackpad, un swipe = un număr, spre dreapta cel mai mare; pe numere lumina stă sub deget. Sus-jos pe tambur = nivelul; axa se alege la primii 5 px. Un swipe început pe un buton nu-l apasă. Pe trackpad se merge după sensul derulării (deltaX), pentru că Chrome nu spune dacă pe Mac e „Natural scrolling”; Safari spune. Cele cinci operații aveau 18: acum aceeași regulă, `sharesOf` împarte grupele, fiecare tip apare. `makeRound` nu mai repetă aceeași întrebare cât timp nivelul mai are altele (Formulas, Proportions, Waves la Beginner nu au 20).
- **Cuvintele** de pe scuturi spun ce întreabă nivelul (`kinds` din model): titlu ≤ 18 litere, explicația ≤ 29, exemplul ≤ 30. Schimbi întrebările → schimbi și scutul. **O materie nouă fără intrare în `REEL_WORDS` cade la Testing.**
- **Așezarea** (`build`): cardul e lat cât 67% din fereastră pe calculator și pe tableta culcată (cel puțin 49,5 rem, cu ~20% mai lat decât în 1152), 3 lucruri unul lângă altul dacă încap (`wide`), altfel unul sub altul (`rows`). Când nu e loc pe înălțime pleacă pe rând: o parte din cardul de deasupra (`thin`), exemplele, propoziția, explicațiile mici (`s1`–`s6`); numai pe cele mai mici telefoane rândurile din picior mai strânse (`s7`) și, la urmă, fără numele lucrurilor (`s8`), ca butoanele să rămână pe ecran. Piciorul cardului (`dock.css`, it. 1163), pe calculator și tabletă: în stânga Answers, Numbers / Result, Questions, una sub alta; la mijloc timerul; în dreapta Start test peste Show me how. Nu încap: cuvinte scurte (`brief`), apoi butoanele dedesubt (`fold`). Pe telefon: alegerile pe un rând (una singură, `one`, cu numele ei), sub ele minutele peste comutator și « Questions » peste numere; mai strâns dacă iese din card (`slim`, apoi `xs`: 320–344 px). Pe telefonul culcat alegerile și timerul stau în colțul liber de sus al cardului (`--up`). Încape sau nu: `out()`, după marginea dreaptă a fiecărei piese. Pe card nu se derulează cu degetul (`touch-action: none`): totul trebuie să încapă. Mouse-ul: degetul peste carduri, mâna strânsă doar cât apeși.
- **⚠ Timer / No time nu schimbă nimic din card** (it. 1159, 1163, cerut de Julian): minutele stau MEREU deasupra comutatorului, cât el de late, stinse; Timer le aprinde pe loc, No time le stinge și le dă valoarea de la început (`FIRST_MINUTES`; la materii un minut pe întrebare). Fără alunecări și apariții: butoanele rămân sub mouse. „Too little time” și „your own pace” stau în propoziția de deasupra tamburului (`note`), nu pe card.
- **⚠ Alegerile sunt ale nivelului din FAȚĂ** (it. 1166, cerut de Julian: „se resetează când copilul trece la alt nivel”): alt nivel = toate de la început (răspunsuri, rezultat, numere, timer, minute, întrebări), oricum ajungi la el; nivelul lăsat e și el ca la început când te întorci. Rămân doar cât ești pe card (tras și lăsat înapoi). **Întors din test, din rezultate sau din Show me how: același nivel, dar toate ca la început** (it. 1168, cerut de Julian; `home` în `probTry.tsx`; `newTest`, `cancel`, `endDemo` în `useAdditionTest.ts`). « Back to Testing » e acum la TOATE materiile cât ține testul, rezultatul sau Show me how (`inTest`, `probRun.setup` în MathExplorer); la materii era « Back to Learning ». Valorile de început: `FIRST_PICKS` + `freshPicks` (`useAdditionTest.ts`), la materii în `onLevel` din `probTry.tsx`. **O alegere nouă se pune în amândouă: la resetare și în `plain`** (LevelReel: aceleași alegeri, neatinse; din ele desenează tamburul cardurile celorlalte niveluri). Cardul care pleacă le păstrează până iese din vedere (`gone`, `forget`, `dress`). Cuvintele care se schimbă cu alegerea (zecimale, semne) sunt doar pe cardul din față; `also` = celelalte cuvinte, măsurate de la început, deci cardul nu-și schimbă mărimea.
- **Culoarea timerului** (it. 1166, cerut de Julian): a nivelului, `--tc` (`clockOf` în `drum.ts`: la Advanced și Pro puțin mai intensă). Stinse, cifrele sunt gri (`--dig` în `dock.css`); la Timer / No time O SINGURĂ trecere, gri ↔ culoarea nivelului, 0,35 s, numai `fill`: fără filtru, transparență sau halou animate peste ea (it. 1167). „Too little time” se spune doar în propoziția de deasupra, NU prin culoare. **Ceasul din timpul testului e la fel** (it. 1168, cerut de Julian: „exact cum e când îl setăm”; `RunClock` în `timeBits.tsx`, la toate materiile): aceleași cifre, minute și secunde, **în culoarea nivelului mereu**: timpul rămas și cel trecut, de la început până la sfârșit (it. 1171, cerut de Julian). Fără gri, fără roșu la final: că se termină timpul o spun bulele (2:00, 1:00, 0:00).
- **Alegerile sunt un COMUTATOR** (it. 1161, cerut de Julian: „exact ca Learning · Lessons · Testing”; `ReelOption.tsx`, `useSwitch.ts`, `.sw`): o singură șină, butonul alunecă (`--v`, 0–1). Click, tras cu mouse-ul sau cu degetul, două degete stânga-dreapta pe trackpad; sus-jos peste el rotește tamburul. Se văd mereu AMÂNDOUĂ cuvintele, și pe telefon (it. 1160: „copilul nu știe că e ceva acolo”; un singur cuvânt cu săgeți ⇄ = NU). Pe telefon alegerile stau una lângă alta, una singură își păstrează numele; doar unde cuvintele nu încap pe lățime (`sg`) sunt semne, cu cuvântul celui ales dedesubt. O alegere nouă are nevoie de semnul ei (`sign`). Un ecran îngust ținut în picioare e telefon în picioare oricât de scund (`PHONE`, orientation: portrait).
- **Timer și „At the end” la toate materiile, de la clasa a 6-a** (it. 1161, `probTry.tsx`, `useProbClock.ts`, `reel/timeBits.tsx`): aceleași reguli ca la operații (bule la 2:00, 1:00, 0:00; ceasul stă cât se văd). Minutele = câte unul pe întrebare până le schimbă copilul. „At the end”: Check devine Next, nu se spune nimic până la sfârșit; ce e ales se poate schimba până la Next. Testul lăsat ține minte `limitMs` și `late`. Sub clasa a 6-a nu apar.
- **Cardul se întoarce** (it. 1161, 1164, „More” / „Back”, la TOATE clasele; `turnCard.ts`, `turn` și `backOf` în `drum.ts`): 3D, gros, muchia din `ui/rim.ts`, aceeași cu Explore. **Opt feluri, la întâmplare, niciodată același de două ori la rând** (it. 1165, cerut de Julian; `WAYS`): pe lungime, în jurul lui Y, exact ca în it. 1161, în ambele sensuri; peste cap, în jurul lui X, de sus sau de jos; tot peste cap, dar cu un colț înainte (puțin Z). Doar pe Z s-ar învârti ca o roată, fără să-și arate spatele. Fața, spatele și muchia sunt O SINGURĂ piesă; se dă în spate numai cât să nu iasă din locul lui (`backBy`). **În repaus nu există nimic 3D**: fața sau spatele stau plate, la locul lor, altfel se strică oprirea fără clipit. Cât e întors, fâșiile cardului sunt ascunse.
- **Spatele: „About this test · For parents and tutors too”** (it. 1164, cerut de Julian; `aboutTest.ts`): pentru un părinte sau un profesor: nivelurile, cum se răspunde, timpul, oprit sau lăsat la jumătate, rezultate și PDF, ultimele teste, cum ajuți copilul. **Numai ce face aplicația cu adevărat: se schimbă testul → se schimbă și acolo.** Nimic de ales pe spate. Textul are mărimea lui normală și se derulează (`.facts`), pe orice ecran.
- **⚠ Cât e întors, orice derulare e a textului** (it. 1164, cerut de Julian): roata, trackpad-ul, degetul, săgețile, Page Up / Down, oriunde e mâna pe tablă; la capăt se oprește, nu trece la alt nivel. După More mouse-ul rămâne exact pe Back: de acolo se încearcă întâi. Se întoarce numai cu Back, Escape sau alt nivel ales pe scară. O apăsare pe text nu-l întoarce.
- **Bara de derulare** (`edgeBar.ts`, `.ebar`): pe marginea dreaptă a cardului, în culoarea nivelului, ca o tijă rotundă: o dungă albă în lungul ei, topită spre margini și spre capete (`::after`), un pic ridicată; în jur un contur întreg, luminos, la fel peste tot (it. 1165, „să nu avem pixeli pe margine”), cu umbre moi în afara lui: o linie tare de 1 px sau o lumină doar sus face trepte la capetele rotunde. Se oprește pe pixeli întregi. Comutatoarele au doar o urmă de lumină (`.sw .kn` în `dock.css`): mai mult = NU, Julian a redus-o.
- **De la o fereastră la alta în Testing** (it. 1154, `components/explorer/windowSwap.ts`): cea veche se stinge și se retrage puțin (320 ms), apoi se schimbă conținutul nevăzut (`flushSync`) și intră cea nouă, 1,5 s, din dreapta, din stânga sau de jos, niciodată la fel de două ori; de sus NU, trece peste numele materiei. `swapWindow(then)`: Stop, Cancel, Finish, New test, Back to Testing, timpul expirat, înapoi din Show me how. `swapWindow(then, 0)`: Show me how doar apare pe loc (mâna arată locuri măsurate pe pagină). `swapToTest(then)`: Start și Again; **pe ecran tactil se schimbă chiar în apăsare**, altfel iPhone-ul nu mai deschide tastatura. Orice schimbare nouă de fereastră în Testing trece pe aici, nu direct prin `setPhase`; tot ce ține de testul lăsat (`discard`, `saveResult`) stă înăuntrul lui `then`, altfel salvarea de la 3 s îl aduce înapoi.
- **Stop test** (it. 1158, `testing/StopTest.tsx`): la TOATE materiile, numai cât ține testul, în capul paginii, pe rândul Learning · Lessons · Testing, puțin mai la dreapta (`[data-stop-slot]`, MathExplorer). Testul îl desenează acolo printr-un portal, deci apare și dispare odată cu el, iar stingerea ferestrei îl ia cu ea (`windowSwap`, `modeWay`). Cu răspunsuri → rezultatele; fără → nivelurile. Cele cinci operații îl au în locul lui Cancel test (scos); Finish test a rămas lângă Check, întreabă de cele fără răspuns. Unde rândul de sus nu se vede: la cele cinci pe telefon (testul acoperă ecranul) stă lângă « Back to Testing » (`[data-stop-back]`); la celelalte, pe un telefon îngust ținut culcat, lângă ceas (`[data-stop-here]`).
- **Testul lăsat la jumătate** (it. 1162, `lib/testStore.ts`): `STORES` = memoria fiecărei materii, după operație. **O materie nouă fără intrare în `STORES` își scrie testele peste Probability și nu mai e oferită înapoi.** La deschiderea paginii `lastUnfinished` dă ultimul test lăsat, de la orice materie; Continue se întoarce și la clasa lui (`grade`). Pagina închisă = păstrat; ieșit prin alegere (« Yes » la întrebarea de ieșire, Log out, Roadmap) = șters (`STORES[op].discard`, `dropTest`), pentru că mesajele spun că nu se salvează nimic.
- **⚠ Rotirea ecranului în timpul unui test** (it. 1158, `explorer/TestWindow.tsx`): peste 768 px rama se mută în altă parte a paginii, iar React refăcea tot ce era în ea: testul se pierdea. Acum conținutul stă într-o cutie făcută o singură dată (`host`), mutată dintr-o ramă în alta. Orice verificare pe telefon se face și ROTIND ecranul în mijlocul lucrului, nu doar deschis pe rând în fiecare poziție.
- **Întrebarea pe un telefon îngust culcat** (sub 768 px; `picFit.ts` `low`): poza lângă taste, ca pe telefoanele late.
- **Capcane**: măsurarea se face într-o copie pusă pe pagină (`lab`), pentru că fereastra vine cu animație și e strâmbă atunci; umbra de pe tambur e un singur strat (`shade`), nu una pe fâșie (se redesena totul la fiecare cadru); Georgia de pe Mac e mai lată decât fontul din testele din cloud, deci exemplul se micșorează singur lângă titlu (`--f2`).

### R29 — ⚠ FEREASTRA EXPLICAȚIEI pe calculator și PROPORȚIILE tablelor (it. 1146, 28 Dec 2026)
Cerut de Julian; valabil pentru toate materiile de pe tabla comună (`boardShell.tsx`), Volume și Areas.
- **Fereastra**: pe calculator 5 px la stânga, la dreapta și jos (jos socotit de sub muchia 3D); sus rămâne. Un singur loc: `grade8/fullWindow.ts` (`EDGE`, `STEPS_3D`, `roomW`, `cardRoom`, `isRoomy`, `useSettles`) + marginile din `volume.css` (`[data-vo-full]`) + `--k-solids-up`, `--k-solids-foot` din `keys-rows.css`. Telefonul și tableta rămân cum erau.
- **Așezarea**: figura și sub ea controalele la stânga, rândurile la dreapta (cu aer între ele când e loc: `airy`), cutia vocii jos în dreapta. În timpul explicației nu se mută nimic.
- **Plăcile** (f(x), Line 1 / Line 2, rezultatul, [a, b], A ∩ B): cât textul lor, în rem. În lecții și teste nu mai cresc cât camera: `data-plate` pe placă, limita în `picFit.ts` (`most`).
- **Liniile graficelor**: `thin(k)` din `fnGeo.tsx` (−30%); tabla de desen: `THIN` în `pad.ts`. Punctele (it. 1147): `graphPoint.tsx`, miez alb într-un inel colorat; unde se întâlnesc linii, `beat` (DOAR la Systems, it. 1150: mic și lent, 4,8 s, inelul +9%; în rest punctul stă nemișcat; miezul rămâne alb și de aceeași mărime, iar la fiecare puls trece peste el unda neagră metalică, `WAVE`: din centru până la marginea punctului, nu mai departe; un inel mare care iese din punct NU: Julian l-a scos). Culoarea întâlnirii: `MEET`.
- **Aceeași linie de două ori** (it. 1148–1149): `twice.tsx`, albastru lat, cu portocaliu punctat pe mijloc, și o legendă în colțul liber; la Systems, pe tabla de desen, la Slope & Lines (din fișier: de 3 ori = ne oprim și avertizăm).
- **Etichete**: `beside()` din `sysGeo.tsx` pune coordonatele în colțul liber dintre cele două drepte; la Union numele A, B se dau la o parte din calea liniei lui x, și pe telefon.
- **Capcane**: `availableWidth` e camera fără 16 px (`roomW` îi pune la loc); o literă în rem nu se mai înmulțește cu R (la 22 px iese dublu); `(pointer: fine)` e fals în Chrome fără ecran → `not (pointer: coarse)`. Se măsoară cu rădăcina de 22 px și litera minimă de 18 px, altfel numerele nu sunt cele de pe ecranul lui.

### R28 — ⚠ „Draw it”: TABLA DE DESEN (`components/draw/`); două materii noi, Flat Shapes și Sine & Cosine (it. 1144, 27–28 Dec 2026)
Copilul desenează cu mâna, linia tremurată devine cea exactă. Fără AI: geometrie simplă (cele mai mici pătrate).
- **Straturile**: `engine.ts` (forme: linie, cerc, oval, colțuri), `curves.ts` (nivel, dreaptă, parabolă, val; numerele „curate” = toate variantele din jur măsurate, cea mai simplă dintre cele apropiate; `Scale` = câți px are o unitate, ca „aproape” să fie ce vede ochiul), `pad.ts` (canvasul: mâna, timpul oprit la pauză, `tell` = cuvinte + cue-uri prin `runCues`, `place` = textul caută loc liber; fără loc liber NU se scrie), `axes.ts` (numerele axelor stau mereu în AFARA grilei), `figures.ts` + `model.ts` (figura cu litere, valori schimbabile; cele imposibile așteaptă și spun de ce), `DrawBoard.tsx` + `draw.css` (telefon: tot ecranul, `data-way` up / side; tabletă, desktop: right / under, peste `[data-draw-here]`), `NumPad.tsx`, `subjects.ts` (ce are fiecare materie), `asked.ts` (`DRAWN`; tabla paginii spune ce arată: `useAsks`).
- **Un `Kind`** pe materie: `lines.ts`, `graph.ts` (Functions, Quadratic, Sine & Cosine), `systems.ts`, `pyth.ts`, `volume.ts` (8 corpuri, pas cu pas), `unfold.ts` (Areas: cilindrul), `nets.ts` + `slice.ts` (Areas: conul, sfera, cubul, piramida; it. 1145), `flat.ts`.
- **`nets.ts`**: un `Plan` pe corp — bucățile desfășurate (`pieces`: colțuri în spațiu, `roll` 0 = deschis, 1 = închis, `flip` = vin singure de sub prima), literele, privirea (`see`). Nimic nu se întinde: se îndoaie sau se rostogolește. Numerele lui sunt r și s la con, a și s la piramidă (ce se vede pe hârtia desfășurată), nu h.
- **„Explain it” la toate cinci cu „Any” (it. 1145)**: `asked.ts` — tabla de desen spune ce a citit (`handDrew`), Explain it îl dă paginii (`giveDrawn`), tabla paginii îl ia cu `useYours(op, mem, n)` ca un caz în plus, „Yours”, după cele n ale ei; New Numbers îl uită (`forgetDrawn` în `regenerate`). Cazul poate avea orice numere: `drawnRule`, `drawnQd` (k 5: formula, și fără răspuns), `drawnSys` (`near` = rotunjit, atunci „≈”, „about”), Pitagora cu c neîntreg (`pour`: pătrățelele nu încap întregi, c² se umple). Slope & Lines scrie ca înainte m și b în pagină; Sine & Cosine nu are cheia.
- **⚠ Graficul cuprinde mereu ce se desenează, și punctul de plecare se vede** (it. 1198, cerut de Julian: la −x − 1 și −x − 6 axa începea de la −4): `upDown` + `lineNeeds` din `axes.ts` = axa y cuprinde unde începe fiecare dreaptă și punctele ei următoare. Punctul de plecare (x = 0; la parabolă, vârful) stă pe grafic cu coordonatele lui, „(0, −6)”, și cât desenează copilul: `start` / `begin` / `home`. Valoarea lui e scrisă pe axa y în culoarea dreptei, și dacă e −0,5 (`marks`); numerele axei merg din 1 în 1 cât încap (18 px). La Systems, la „Go”: un pas la dreapta și panta. „Any two” care se întâlnesc în afara foii: graficul se micșorează până se vede punctul (`far`). Un grafic nou trece prin aceleași funcții. Și graficul din pagină (`SGraph`, paralele și aceeași dreaptă) coboară cât trebuie.
- **Stop / Play lângă cuvinte** (it. 1198, cerut de Julian; `data-draw-hold`, `.dw-hold`): pătrat, metalul lui ✕, pătratul alb = oprește vocea ȘI desenul pe loc; ținut, e verde mat cu triunghi alb și merge mai departe de la cuvântul dinainte (`hold` în `pad.ts`: `pauseAll(true)` + `goOnHeld` din `voice.ts`). Se vede doar cât se vorbește sau se desenează; o linie nouă, Clear, Show me îl eliberează singure; în How to use lipsește (turul are Pause-ul lui).
- **⚠ Difuzorul se mișcă DOAR cât se aude ceva** (it. 1199, cerut de Julian): `useVoiceSound` din `voice.ts` (la vocea naturală: unde e sunet în înregistrare, fără pauzele ei; la vocea dispozitivului: cât ține fiecare cuvânt), nu după textul care curge; tace în pauze și după ultimul cuvânt, și când dispozitivul anunță târziu sfârșitul. Orice se mișcă odată cu vocea trece prin el (și arcele din Explain to Me, și Write it).
- **Difuzorul are unde cât vorbește** (it. 1198; `.mx-spk` în `app/css/small-parts.css`, `VoiceControls.tsx`): inele care pleacă și cresc, ca la Write it; oriunde e folosit `VoiceControls` (Draw it, lecții, Try it, Show me, Volume). Oprit sau ținut: stă.
- **Fereastra ei** (it. 1155): are rama ei ca Testing (`DrawBoard.tsx` `place`: 3 px de marginile paginii, conținutul cu ~1 rem mai înăuntru; pe telefon, tot ecranul, rama e `::before`, `--ft/--fr/--fb/--fl` țin cont de decupajul ecranului) și ✕-ul în colțul ramei. **✕-ul ORICĂREI ferestre stă în colțul ei, lipit de margine, pe curba ei, niciodată înăuntru** (`ui/CloseX.tsx`, `app/css/close-x.css`): `corner` + `radius` = raza ferestrei pentru o fereastră; fără `corner`, placa mică a unui balon sau a unui avertisment, tot în colț. O fereastră nouă are nevoie deci de ramă, `position` și de rază.
- **Capcane**: timpul unui cadru poate fi cu puțin înaintea lui `wake` → `dt` negativ, rază negativă, eroare în desen și tabla se oprea (it. 1198: `clamp(…, 0, 50)`); textul care își schimbă înălțimea mișca canvasul sub deget → `.dw-say` are înălțime fixă; o atingere scurtă nu șterge nimic, abia o linie nouă; lățimea unei figuri se măsoară din tot ce e în SVG, și din ce are opacitatea 0 (`picFit`): ce nu se vede nu se desenează deloc. How to use: `tours/drawStop.ts` prin `ctl.ts`; balonul nu stă peste canvas (`balloonPlace.ts`).
- **Materii noi**: `shapes` (clasa 6, `grade6/ShapesBoard`, `shGeo`), `waves` (clasa 11, `grade11/WavesBoard`, `waveGeo`), pe `BoardShell`. Lecțiile (6 și 5) și testele lor (4 niveluri), PDF-urile (it. 1145): `testing/model/geoModel.tsx`, `testing/lessons/lessonsGeo.tsx`; legate în `testing/model/askMakers.ts` (materia și id-ul lecției → cine face întrebările), aici intră orice materie nouă de felul acesta.

### R27 — ⚠ Volume: cum arată și cum se poartă figurile și fereastra (starea de acum; it. 1103–1114, 26 Dec 2026)
Aprobat de Julian. Se schimbă doar dacă cere el.
- **⚠ „Take it apart”: divide and conquer** (it. 1201, cerut de Julian; numai la Volume): apăsată figura sau tasta ei, o fereastră peste tablă (`useWritePlace`, ca Write it) arată corpul ÎNTREG, cu toate liniile, apoi îl desface ca un copac în bucăți: fiecare = același corp cu UN triunghi dreptunghic, o arie sau volumul. „Put it back together” le strânge.
  - Bucățile: o listă pe corp în `solidPieces.tsx` (`show` = liniile, `lit` = fețele aprinse, `need` = ce trebuie știut întâi, `tri` / `flat` = desenul plat, `rows` = calculul, `say` = o propoziție sau două pentru FIECARE rând, `v` = pe cartonaș). Corp nou = o listă nouă. Cartonașul arată „?” până e lucrată, apoi rezultatul; fără ce îi trebuie: „First we need…”, dusă acolo și înapoi („Now: …”).
  - **Aici secțiunea stă pe CONTUR** (`edge` în VolSpin, `eA` în volSolid; ideea lui Julian): la con și trunchi panta ESTE marginea desenată, razele merg drept la ea; h e linie plină. Pe tablă rămâne ca înainte (18° mai în spate).
  - Vocea aplicației, pornită / oprită ca peste tot; rândul vine când începe propoziția lui (`whenSaying`), fără voce la 0,45 s. Explain to Me, New Numbers și Draw it închid fereastra.
  - **⚠ Locul tastei** (it. 1202, cerut de Julian: „e sub săgeată, pe calculator nu se vede”): albastră, prima dintre tastele care rotesc corpul (`lead` în `VolSpinControls`); unde nu sunt pe un singur rând (telefon, tabletă culcată): pe rândul ei, chiar sub figură. NICIODATĂ peste figură, peste taburi sau lângă baze. Cât se explică stă la locul ei, stinsă.
  - **⚠ Nimic nu apare brusc** (it. 1202, cerut de Julian; `FLY`, `STEP`, `HOME` în SolidTree): corpul alunecă la locul lui (1,1 s) și bucățile ies din el pe rând (1,1 s, la 130 ms); înapoi întâi se strâng (0,85 s), apoi corpul vine la mijloc; de la o bucată la alta (`swap`) cea veche se stinge 0,28 s, cea nouă vine 0,56 s, din partea lui « sau »; fereastra se deschide 0,5 s și se închide 0,34 s.
  - **⚠ „Put it back together” / „All pieces”** (it. 1204, cerut de Julian: „prea aproape de ✕”; `.sv-key`, `--tx` în `solidTree.css`): cu bucățile la dreapta (calculator, tabletă și telefon culcate) se termină exact unde începe primul cartonaș, sus; tableta în picioare: sus la mijloc; telefonul în picioare: jos la mijloc, sub deget. Corpul nu ajunge niciodată sub el: în fereastra asta, rotit, rămâne în cadrul lui pe orice ecran (`edge` în VolSpin, `OVER` −6 px).
  - **⚠ O bucată vine în 3–4 feluri, la întâmplare** (it. 1203, cerut de Julian; `WAYS` în `usePieceWay.ts`), toate despre bucata însăși: o lungime = triunghiul iese din corp și se așază plat (`out`), liniile pe rând (`draw`), corpul se rotește (`spin`), zboară din cartonaș (`card`); aria laterală = se desfășoară (`unroll`), se colorează de jur împrejur (`paint`), `spin`, `card`; o bază = văzută de sus (`look`), `paint`, `card`, `flip`; tot = `paint`, `spin`, `card`, `flip`; volumul = se umple de jos în sus (`fill`), `spin`, `card`, `flip`. Fiecare o dată până se repetă vreuna. « Once more » = încă un fel. Rotit cu mâna în timpul unei rotiri, aceasta se oprește. Un corp rotund se dă peste cap (în jurul axei lui nu s-ar vedea).
  - Așezarea: `data-way` (up, side, tab, desk) și `data-lay` (cols = corpul la stânga; rows = sus). Pe telefon bucata ia locul celorlalte (‹ ›, All pieces). Figurile mici își țin doar literele (`mini`).
- **Muchiile corpurilor +14 %, capetele galbene mai mici (0,45), capetele lui h mov** (it. 1201, cerut de Julian; `CRISP` în VolSpin, `END_S`, `H_END` în volGeo): peste tot unde e VolSpin.
- **CULORILE** — un singur loc, `colOf(cuvânt)` în `VolSpin.tsx`; linia, litera ei, triunghiul scos și rândul din text au aceeași culoare, pe orice corp:
  h (și linia lăsată drept în jos, cât h) mov `#c4a5ff` · R, R′ portocaliu `#ff9a3d` · r, r′, a/2 verde `#4ff07f` · s, g albastru `#38d6ff` · e (muchia) și d al cubului galben
  `#ffe14d` · l, D roz `#ff86d3` · laturile a, b alb. O linie nouă: întâi în `LINE_C`. Punctatele: 1,9 px, 6–4; muchiile ascunse 0,88.
- **⚠ Trunchiurile: panta se vede și se calculează MEREU** (it. 1200, cerut de Julian): lângă D sau l (con: g, din h și R − r) și lângă e sau l (piramidă: s, din mijlocul unei laturi de sus în mijlocul celei de jos, perpendiculară pe amândouă, din h și r − r′), în text (`side`, `rootShort` în `volLines.tsx`), pe figură (`FR_DEF`) și în Explain to Me (`slantPart`, `trap`). La D se coboară din două puncte opuse ale cercului mic, unite prin centru.
- **⚠ Nicio linie lipită de alta, nici pe loc, nici rotită** (it. 1200, cerut de Julian): cele două triunghiuri stau de o parte și de alta a lui h (conul cu l: g pe partea cealaltă; piramida: `frTurn.ts` alege latura cea mai opusă colțului și cântărește amândouă triunghiurile); liniile conului trunchiat stau cu 18° mai în spate, ca g să nu meargă pe contur; rotită, o înălțime sau o linie ajunsă peste alta se stinge (`clearOf`: 3–11 px). Sub 190 px înălțime (telefon culcat) razele piramidei își țin doar litera.
- **⚠ Razele aceluiași cerc au aceeași culoare** (it. 1200, cerut de Julian): și cea punctată până la contur, care era albă: verde (r) la cilindru, con, sferă; portocalie (R) la trunchi.
- **„Top view” și „Side view”** (it. 1192, cerut de Julian; erau „From the top / side”, neclare pentru un copil; `goTo`, `see` în `VolSpinControls.tsx`): se aleg, deci rotunde, aprinse cât figura e văzută așa; apăsate încă o dată, figura se întoarce la început, ca la „Back to the start”. De la una la alta direct. Orice altă rotire (deget, cursor, Spin slowly) le stinge. Figura alunecă acolo și înapoi (0,35–0,75 s), nu sare.
- **Conturul unui corp rotund se calculează, nu se ia de la cea mai apropiată fâșie** (it. 1191; `limb`, `A0` în `VolSpin.tsx`): cilindrul, conul și trunchiul au 56 de fâșii plate; conturul sărea de la o muchie la alta cât se rotea (Julian: marginile clipeau). Acum fâșiile încep chiar la contur, deci stau pe loc cât se rotește corpul. Raza punctată până la contur (`level`) la fel, fin, nu din grad în grad.
- **„Spin slowly / Stop” e teșit, ca vecinii lui** (it. 1191, cerut de Julian): pornește și oprește, ca o tastă Play; rotunde rămân doar cele care se aleg (axele, felurile de construit). Axa după care se rotește se aprinde singură. Un singur loc, la Volume și Areas: `VolSpinControls.tsx`.
- **„3D Print” (era „Print”) numește felia după BAZĂ** (it. 1189, cerut de Julian; `one`, `many`, `first` în `volPrint.ts`): *coin* doar la ce e rotund (cilindru, con, trunchi de con, sferă); *square* la cub; la piramidă și trunchiul ei *square, rectangle, rhombus, triangle, pentagon, hexagon*, după bază; la paralelogram *slice* (cuvântul nu încape pe felie). Vocea începe cu „Hexagon slices…”. Piramida e o treime din *box* doar la pătrat și dreptunghi, altfel din *prism*. O bază nouă în `pyrBases.ts` intră și aici.
- **ROTITĂ, FIGURA IESE CEL MULT 12 PX din locul ei** (it. 1170, cerut de Julian: „puțin e în regulă, mult mai puțin ca acum”; telefon în ambele feluri, tabletă în picioare; Volume și Areas): `VolSpin.tsx` `OVER`, `tame`, `back`, `keep`. La început umple locul ca înainte; rotită, se trage înapoi doar cât trebuie și revine. Pe calculator neschimbat. La măsurat, umbra (`fill="#000"`) nu se pune la socoteală.
- **LITERELE** — `put` + `boxTo`: litera stă lângă linia ei, nu pe altă linie și nu mai aproape de alta decât de a ei; liniile gri ale bazei (`faint`) contează mai puțin decât o muchie. Cilindrul (it. 1170): linia albă de sus și cele două cercuri se ocolesc și ele; pe unul foarte îngust „D” stă în afară.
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
- **⚠ Equations e la nivelul clasei a 8-a americane** (it. 1207, cerut de Julian: 2x + 3 = 11 e la ei clasa a 7-a; 8.EE.7): taburile Both sides (5x + 2 = 3x + 10), Parentheses (a(x + b): saci întrerupți care se deschid), No solution, Every x. `eqBoth.tsx` = numerele (`makeEqEx`, din sămânța lui New Numbers), propoziția la fiecare pas (`EqAt`), balanța cu cutii pe ambele talere (`EqPans`: fiecare cutie și greutate are locul ei și alunecă); `eqStory.ts` = Explain to Me; `Beam` în `eqGeo.tsx` = cântarul singur, și sub `Balance` (lecțiile ușoare, Inequalities). La ultimele două, un cursor încearcă orice x. Lecții 12 (noi: Parentheses; A fraction of x; Decimals; No solution, or every x), testul: `paren`, `count`, `frac`, `dec`, nivelurile urcate; un pas și doi pași au rămas doar la încălzire. Cuvântul american e „parentheses”, nu „brackets”.
- **Equations, o parte din x** (it. 1208, cerut de Julian; `eqPart.tsx`, `partStory`): taburile Fractions (½x + 3 = 7, ⅔x + 2 = 10) și Decimals (0.5x, 1.5x, 0.25x, 0.75x: tot felii, 1.5 = 3 jumătăți). Cutia are doar câteva felii din q, conturul punctat arată restul: greutățile jos, feliile despărțite, una păstrată, apoi « Make the box whole » (× q pe ambele părți). Cel mult 14 greutăți pe taler, 12 la sfârșit. În test, zecimalele au numere mai grele (0.4x + 1.5 = 4.3), fără balanță.
- **⚠ O ecuație într-o propoziție de lecție sau de test se scrie cu `eqEl(cuvinte)`** (it. 1208; `eqGeo.tsx`; cuvintele: `eqW`, `eqWords`, `partWords`), nu cu `<EqText>`, `<EqAt>`, `<PartAt>`: vocea ia doar textul din `children` (`nodeText`, `said.tsx`) și sărea peste ele. Componentele rămân pentru desene (`pic`).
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
- **(it. 1142–1143, 27 dec, la cererea lui Julian — schimbă ce e mai jos)** cu DEGETUL nu se mai oprește la prima mișcare: derulările adună puncte (scurtă 1, lungă 1,5; la 3 se oprește), numai dacă vin repede una după alta (sub 1,2 s; 2 s după una lungă); după 2,5 s de liniște, la orice pauză și la orice Resume, de la 0. Rotița, tastele și mouse-ul pe bara noastră opresc pe loc, ca înainte. Butonul: fix în mijlocul ecranului, calculat o singură dată; nu urmărește nimic, nu se ferește, nu se trage.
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
- NU da înapoi: lățimea 12 px (`WIDE`; 6 px în repaus); înălțimea FIXĂ, aceeași pe toate paginile (it. 1019): 125 px (`TALL`), cel mult 15,4% din ecran (`TALL_SHARE`; 208 și 25,6% până la it. 1168, scurtată de Julian). `HINT_STRIP` (20 px) e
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
- ⚠ (it. 1248, 1 Ian 2027) ÎNAPOI, pe toate taburile și la orice atingere (Julian: „orice apeși, flicăre”). Patru cauze, toate reparate:
  1. regula telefonului din `css/ring.css` mergea doar vertical: acum și pe telefonul culcat și pe orice tabletă (`hover: none` + `pointer: coarse`);
  2. animațiile de intrare cu `both` țineau câte un strat pentru totdeauna: acum `backwards`. REGULĂ: niciodată `both` / `forwards` la o intrare;
  3. inelul era desenat într-o cutie cât emblema: acum în cutia lui (`RING`, MathLogo.tsx);
  4. cea mai grea: emblema fixă, un SVG de peste 40 MB la 3,5×. Pe telefon și tabletă, ea și inelul sunt desenate O DATĂ în câte o imagine (canvas, `useEmblemPicture.ts`),
     care nu intră în cei 256 MB. Pe calculator rămâne SVG-ul; dacă desenarea nu reușește, rămâne și pe telefon.
  Încercat și fără folos: o fereastră cât ecranul peste emblemă (overflow: hidden) — dalele se numără la fel.
- TEST la orice schimbare pe site: claude-tools/site-tiles.cjs (taburi, câmpuri, Learn, Explore). it. 1248: 0 lipsuri la 412×860 și 915×380 (QHD+), 820×1180, 1180×820;
  înainte, pe telefonul vertical, lipsuri la fiecare tab (7/11, 12/15, 10/14, 9/14).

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
- probTry.tsx e generalizat (make, levels, store) — testele noilor subiecte îl refolosesc (it. 704). ⚠ Din it. 1151 materia are nevoie și de scuturile ei: `testing/reel/reelWords.ts` (R30).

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
- **⚠ Întors din aplicație: totul e deja acolo, fără nicio mișcare** (it. 1196, cerut de Julian; schimbă it. 734–735): clasa din breadcrumb, tasta Back și Back-ul browserului deschid Roadmap direct pe școala și clasa de unde ai plecat (la clasa a 8-a, pe capitol), derulat unde era (`mx-road-y`, `landOn`; `atOnce` în `roadmapScript.ts`). „Roadmap” din breadcrumb deschide pagina de început, cele trei școli (`askRoadmap('road')`, `mx-road-to`). Animațiile rămân doar când alegi pe Roadmap.
- **⚠ Nimic nu dispare și nu sare brusc** (it. 1197, cerut de Julian: „totul smooth”): ce e pe ecran pleacă întâi (`leave`, 0,3 s), apoi vine ce urmează; pagina își ține înălțimea și alunecă la locul ei (`glide`, 0,75 s, o atingere o oprește). Orice schimbare nouă pe Roadmap trece prin `leave`, nu prin `innerHTML = ''`. Pagina intră și iese doar prin opacitate, fără blur (blur-ul lega formulele din fundal de înălțimea paginii și săreau). Drumul urmează cardurile până se opresc de tot (`moveSchools`), nu după ceas.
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
- Layout: the keys stand in layers over the exercise, on every screen (it. 1073): the CENTRAL RULE above and notes/layout-standards.md. (The controls column at the left, of the first weeks, is gone from Learning.)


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
- **What is missing, in the order proposed to Julian (1 Jan 2027, he asked "what else?"):** 1. real accounts on a server (everything else waits for it); 2. « What now? »: which level or subject comes next; 3. the mistakes used: done right after a test (R49), not yet kept and given again days later; 4. a page for the parent; then word problems in the lower grades, ten quiet minutes a day, the question read aloud in tests. Also proposed: a test sent by a link. He has not decided on these. (A simpler Custom: done, it. 1249.)
- **Custom tests (R48) go on (Julian, 1 Jan 2027: "putem să începem cu prima lecție de la clasa 1 și de acolo să urmăm un exemplu").** Done: all of grades 1 to 7 (R48, R50 to R56). **Next, after he has looked at it:** grade 8, the American one, never the Romanian one (the same engine, `custom/six/subject.tsx`, a folder `custom/eight/`), then grade by grade; proposed to him: Cloudflare first. Not tried: a real finger.
- **Hosting: off GitHub Pages, soon (Julian, 1 Jan 2027: "in curând"; not begun).** Why: free Pages needs the repository public; he wants the source hidden. Proposed: Cloudflare Pages (free, private repositories, publishes on every push). Order: Cloudflare up and seen working, THEN the repository private (that takes the Pages site down). He makes the account and the link to GitHub; here: the static export's settings (today only in `.github/workflows/nextjs.yml`; no base path there). Before real users: the test accounts' password (lib/accounts.ts).
- **(Julian, 29 Dec 2026, "maybe, in the future")** no texts to read in grades 1 and 2 anywhere, only the voice; reading from grade 3 on. Not decided for the rest; today: Write it, and Explain to Me in grade 1's Addition and Subtraction (it. 1175, `heard`).
- **⚠ The American curriculum, grades 6–8 (31 Dec 2026; Common Core; proposed to Julian, he begins with what he picks).** Step 1, what we have, at the right grade: **Two-Step Equations in grade 7: done (it. 1209, R33); One-Step Equations in grade 6: done (it. 1210, R34); Two-Step Inequalities in grade 7: done (it. 1217, R36); Like Terms in grade 7, as Simplify Expressions: done (it. 1218, R37); Circles in grade 7: done (it. 1219, R38; grade 6's Flat Shapes keeps its circle, said to be an extra); Volume and Areas of boxes and prisms, as Boxes (6) and Prisms (7): done (it. 1220, 1221, R39). Step 1 is done. Step 2: Percents (6) and Percent Change (7): done (it. 1222, 1223, R40); Number Line and Coordinate Plane (6): done (it. 1224, 1225, R41); Angles (7) and Parallel Lines (8): done (it. 1226, 1227, R42); Scale Drawings (7) and Transformations (8): done (it. 1228, 1229, R43); Powers (6) and Scientific Notation (8): done (it. 1230, 1231, R44). Data (6), Samples (7) and Scatter Plots (8): done (it. 1234–1236, R45). GCF & LCM (6): done (it. 1237, R46). Step 2 is done.** Step 2, new boards, in this order: Percents (6, 7), Number Line & Coordinate Plane (6), Angles (7, 8), Transformations with scale drawings (7, 8), Powers & Scientific Notation (6, 8), Data (6, 7), Scatter Plots (8), GCF & LCM (6). Quadratics, algebraic fractions, factoring and geometry in space are high school there: also to be shown in 9–10. Grade 8's Equations: done (it. 1207, 1208); its Pro test is harder now: done (it. 1238, R46). **The whole plan is done; Julian says what comes next.** After step 1: Write it for equations (first x with every left and right side, number or expression, then parentheses and fractions, then systems; about 10 x and 10 y drawn by Julian). The Romanian grade 8 subjects and lessons stay as they are.
- **Write it for equations: all that Julian asked for is done (it. 1211–1216, R35): one letter, parentheses, fractions, decimals, ÷, systems with x and y (grade 8).** Left for him: a finger on a real phone, the real voice. His signs: https://claude.ai/artifact/PxrH7owkDB214aZ1xDW3nG (`claude-tools/refactor/signs-xy.json`; leave out `open-04`). The American curriculum above is done, too.
- **Write it goes on (Julian, 1 Jan 2027: "hai să continuăm cu write it").** Done: + and − in grade 2, Division in grades 3 and 4 (it. 1239, 1240, R47). **Next:** decimals, fractions, numbers below zero with + − × ÷ (grades 5–7; the reader has the point, the lying line and the minus from R35); then inequalities, powers, square roots (his signs: claude-tools/refactor/signs-div.json; the page he wrote them on: https://claude.ai/artifact/1ebFjwJvVqKEYuLKwgvVQM).
- **Write it, the next steps (Julian, 29 Dec 2026), only when he asks:** more grades; ×, ÷; then equations (degree 1 and 2, systems with 2 or 3 unknowns, functions), letters in print and cursive. The reader takes a new sign as a few models (`reader.ts` `M`).
- **The data on a server, with a database (Julian, 27 Dec 2026): planned, not begun; SQL or not is NOT decided.** Kept for it: lib/api.ts, axios, server/index.ts (port 4000). Only lib/testStore.ts would change (notes/reference.md, 6c: the
  browser's copy stays as the offline buffer). To decide with him first: SQL or not, whose results (accounts are only in the browser today: lib/accounts.ts), where the server runs (GitHub Pages can't).
- `clsx` and `tailwind-merge` in package.json have no user since 27 Dec; told Julian (`pnpm remove clsx tailwind-merge`), his to do.
- **(12 Dec 2026, after it. 698) State:** branch `main` only (+ `main-backup`); `grade-topics` merged and deleted; all committed (1b7e7b4 = it. 698), NOT pushed yet (Julian pushes).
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

## Journal — the last 15 iterations, newest first (older ones: notes/history-*.md)

### 1256 — Custom in grade 7: all seventeen subjects
- Julian: "let's finish grade 7, flawless: drawings, motion, keys well placed, nothing over anything, no line with one word alone, on phone, tablet, laptop and desktop, both ways; good hard tests". R56.
- Checked: 561,000 questions, each answer worked out again, one right among those to pick from. The workshop of all seventeen on 412 × 860, 360 × 740, 340 × 740, 740 × 340, 915 × 412, 768 × 1024, 1180 × 820, 1280 × 720, 1440 × 900, several on 844 × 390, 820 × 1180 and 1920 × 1080: nothing out, over or touching, no list cut, no key that moves. Whole tests, every kind, right and wrong by turns, written and picked, told at once and at the end, the score exact each time. How to use of all seventeen to the last stop.
- The painted layers take as much as in grade 6 (measured clean there), so no new frames were traced.
- Found and mended, also in the ordinary tests: Prisms with the sides of another triangle; the total over the percent in Samples; (x + 30)° on an arm in Angles; three answers in a row and one alone under them; −61° to pick from; the minus written twice. In grade 6, Number Line: −4 < −1 < 6 was shown as −4 −1 < <6 (the < taken for a colour mark, `NlEl`, `PcEl`: a < with a space after it is « less than »), and two numbers a step apart were written into one another (the middle one stands a row higher now).
- To check by Julian: a real phone.

### 1255 — Custom in grade 6: twelve subjects, one engine, new metals
- Julian: "in the same pattern; new metallic colours, complementary, smooth; excellent on desktop, tablet, laptop, phone, both ways; no overlapping". And: a sample after each. R55.
- Checked: 194,000 questions of the ten new subjects and 352,000 of Fractions and Decimals: each answer worked out again, one right among those to pick from, everything that the boxes can hold; grades 4 and 5 again. Columns, keys and words: nothing moving, nothing over anything: every subject on 412 × 860, and most of them on 340 × 740, 740 × 340, 915 × 412, 768 × 1024, 820 × 1180, 1180 × 820, 1280 × 720, 1440 × 900. In a test (every kind of question opened, answered by a script, not each one rightly): eight of the ten to the last question; in Number Line and Ratios the script stopped half-way, on a question with only two answers. Fractions, Multiplication and Division of Decimals written whole. How to use, its own four stops: the ten new subjects on a phone, upright or on its side; not watched: Fractions and Decimals of grade 6. Missing pieces of the picture (R14, MEM 21): 0 on the tabs, while scrolling and in the test (Boxes, Data)
- Found and mended: words between the boxes (% of, out of, + x =) touched them on a phone; the list on a very narrow phone hid « = ? » of these questions; digits stayed in the boxes when the side changed; two points one step apart wrote their numbers over each other on the line (« A little farther apart »)
- To check by Julian: a real phone; the new metals.
- Julian: "we don't do half measures here", so everything that was left open: the ten subjects taken to the end in three ways each (written with two wrong, picked, told at the end), 30 of 30 with the exact score; Decimals and Fractions written and picked; How to use of Fractions and of the four of Decimals; frames on a phone with little memory: none with holes on the tabs, the scroll and in the test; now none at the opening and closing either (all fifteen, on a phone and on a tablet, both ways). Everywhere else the site is the same: no box moved, nothing else on top (five pages, phone and laptop).
- Found and mended on the way: answers over 4 digits, the loop in Simplify Expressions, How to use of Fractions (it said Divide and listed 3 × 2/7), ink over the words and under the Clear key on a phone on its side.

### 1254 — Custom in grade 5: Fractions, Decimals
- Julian: "on the same pattern: keys, arrangement, animation, voice, How to use included; everything flawless, attractive, interactive, a high academic level". R54.
- Checked: 300,000 questions, each answer worked out again, exactly one right among those to pick from, every pair of fractions that the boxes can hold; grade 4 again, 72,000. Whole tests in all five: written in all; picked in all but Subtraction; with and without column, hint and picture; also all wrong, and the PDF window (Division). Written by hand: 13 sums with points, in all four signs, drawn by a script, read right. Columns and keys nothing moving: Fractions and Addition on 340 × 740, 412 × 860, 740 × 340, 768 × 1024, 1180 × 820; the other three on most of these, and on 915 × 412, 820 × 1180, 1280 × 720. How to use: Addition on a phone whole, Fractions on a phone on its side and Multiplication on a phone their own stops; Subtraction and Division not watched. Missing pieces of the picture (R14, MEM 21): 0 on the tabs, while scrolling and in the test; 2 frames as a window opens
- Found and mended: the answer of a decimal stood as 35000 in the results and where it is picked; a 0 among the tops to pick from; « » » went off a phone's edge after « different denominators · addition · 2 p » (now without « addition »: the sign is there); on a low laptop (1280 × 720) Start test was cut by 10 px, in grades 3 and 4, too (the six kinds a little lower)
- To check by Julian: a real finger writing a decimal; dragging the point.

### 1253 — Custom in grade 4: Multiplication, Division, Equal fractions, Tenths & hundredths
- Julian: "on the same principle, the same workshop, the same pattern; the keys arranged, no overlap, no flicker; desktop, tablet, phone; the colours matched, discreet". R53.
- Checked: 72,000 questions made, each answer worked out again, exactly one right among those to pick from; every pair of numbers that the boxes of Equal can hold; whole tests in all four, written and picked, with and without bars and squares; the keyboard, the ? by key and by dragging, a question opened and changed, another one like it. Columns and keys nothing moving on 340 × 740, 412 × 860, 740 × 340, 915 × 412, 768 × 1024, 820 × 1180, 1180 × 820, 1280 × 720. How to use on a phone both ways (Equal fractions, Tenths & hundredths). Grades 2 and 3 as before. Missing pieces of the picture (R14, MEM 21): 0 on the tabs, while scrolling and in the test; only as a window opens, up to 3 frames
- Found and mended: two decimals of two digits filled their columns, so « or » lay over them (narrower digits; no « or » on a phone or a tablet, where their words say which is which); « 0.47 hundredths » under the stars on a narrow screen; the marker under what is asked went through the bottom number of a fraction (every question test); the rows of the list a little off the middle; an old word stayed over the new one. « Color », « colored », « Gray » everywhere on the screen and in the voice (American): the lessons and the board of Equal fractions, Tenths, Probability, Percents, Areas, the PDF windows. Only names in the code keep the old spelling (the class `k-colour`)
- To check by Julian: a real finger (dragging the digits, the ? from a top to a bottom).

### 1252 — Custom in grade 3: Multiplication, Division, First fractions
- Julian: "on the same template, the same workshop; on the phone, the tablet, everything excellent; no flicker". R52.
- Checked: 95,808 questions made, each answer worked out again, exactly one right among the four to pick from; whole tests written and picked in all three, both ways of showing them; the PDF window; the columns 0 px off and nothing moving on 340 × 740, 412 × 860, 740 × 340, 915 × 412, 744 × 1133, 820 × 1180, 768 × 1024, 1180 × 820, 1280 × 720, 1920 × 1080; How to use on a phone both ways; × and ÷ written by hand; grades 1 and 2 as before. Missing pieces of the picture (R14, MEM 21): 0 at rest, on the three tabs, while scrolling and in the test; one to three frames as a window opens (about 0.05 s), the same in Addition, committed before
- Found and mended: 6 × 40 on a line was marked wrong (it waited for rows that are not there); Custom's keys out of its card in Multiplication on a phone; 9,022 too wide for its box; on a tablet the lines of the fractions touched the + and the =; « it is 5 fourths » on two lines moved the keys on a narrow phone; on a phone on its side, 412 px high, the guide's words lay over the keys (now wide and low there, too, in every subject).
- On a low laptop (1280 × 720) the kinds and the fractions are lower, so Start test and its three keys are in sight.
- To check by Julian: a real finger (dragging, writing × and ÷).

### 1251 — Custom in grade 2: Addition, Subtraction, Money & Time
- Julian: "you know now how to do them; the right colours, the keys arranged, on the phone and the tablet". R51.
- Checked: 24,000 sums made, each of its kind and within its limits; 22,500 money and clock questions, the coins' and the clocks' answers worked out again, the answers to pick from all different; every kind of Money & Time in one test, 20 of 20; the columns 0 px off and nothing moving on five screens (Addition, Subtraction on three); How to use on a phone both ways and a laptop; grade 1 as before.
- Found and mended: the guide's words over the keys at 340 px; the coins under the stars on a phone and a tablet; a warning while the minutes were still being typed; 13 for an hour.
- To check by Julian: a real finger on the coins.

### 1250 — Custom for Place Value, grade 1: tens, ones, the number; nine kinds made for you
- Julian: "the pattern and the plan we have, all we learnt: phone, tablet, desktop, the keys in line and apart". R50.
- Checked: 18,000 questions made and worked out, each answer right, the four to pick from all different; the columns 0 px off on six screens; nothing moves; the test run to its end typed, picked, with a clock for each question and for all of it, left half-way and taken up again; the PDF's window; How to use whole on a phone both ways and a laptop; Addition, Subtraction, Money & Time, Probability as before.
- Found on the way, mended: after a tab or a digit was pressed, Enter pressed that key again and did not add the question; the drum's 12–23 px on a tablet.
- To check by Julian: a real finger.

### 1249 — Custom, simpler: three tabs, Made for you first (Addition and Subtraction, grade 1)
- Julian, on the sketch: "hai să-i dăm drumul"; "we learnt from the mistakes, we don't repeat them". Made for you, Write your own, Options; under them only Start test, Save, New test, Exit (R48).
- Checked against what he had corrected before: no word Time, columns in line, keys as wide as each other, nothing moves from tab to tab, Exit and New test ask first, heights of 340–360, tablets both ways, Subtraction the same as Addition.
- How to use: in the new order, run whole on a phone upright and on its side, a tablet, a laptop. Its words covered the keys at 340–360 px: shorter words, a lower window there.
- To check by Julian: a real finger.

### 1248 — The picture behind the site no longer flickers, on a phone and on a tablet
- Julian: on his phone the sphere, the ring and its edge flickered on every page of the site, at any tap, on entering the password and on leaving it; "test on a tablet too".
- Why: the page went over the picture memory Chrome gives it, and frames were drawn with pieces missing. What was done: R14 (four causes, the rules, the new test).
- Looks the same: compared with the picture before, upright, sideways and on a tablet. The pages open as they did; a computer keeps the drawing it had.
- To check on Julian's phone: the test stands for it, it is not it.

### 1247 — Practice what you missed: after a test, the mistakes again, and others like them (Addition and Subtraction, grade 1)
Julian: "what else are we missing?"; of the list, this one first. The rules: R49.
- Found on the way: in the results of a column test with numbers of two digits at most, « Correct: 11 » broke in two rows.
- Seen: 2,240 practices made, none wrong; a test with two mistakes, its practice with one, the next with none, at 412, 820, 915 × 412, 1280, in Beginner and in Custom, written, in a column and picked; closed in the middle and taken up again. Not tried: a real finger.

### 1246 — Custom for Subtraction, grade 1
Julian: "the same as the model at addition; precision, keys, places, everything". The rules: R48.
- What belongs to an operation is now in one file (customRules.ts); the workshop, the guide and the shield read it from there.
- Found on the way: there was one draft for all operations (a test begun in Subtraction would have pushed out the one of Addition). « Up to 20, a number is missing » had no room on a laptop: now « A number is missing ».
- Seen: 20,000 questions of each kind, none below zero; the shield and its back, the workshop at 320, 412, 820, 915 × 412, 1024, 1280, 1440; tests on a line, in a column, picked, with one wrong answer (5 of 6, 12 of 15 points); 5 − 3 by hand; How to use to its end at 915 × 412 and 1280; 5 seconds for each question (the next one comes by itself) and half a minute for the whole test. Addition again: on a line, in a column, the guide.

### 1245 — Custom on a phone on its side: Exit under the minus, no word Time, the six choices as wide as each other
- Julian, on his Galaxy S26 Ultra held sideways: Add to the test stood in the middle, not under the 9; the word Time was still there on phones; Exit alone at the right; Write it, Pick one… each of another width. Now the rows of a tablet, on every screen: R48.
- Seen at 320, 390, 412, 744, 820, 1024, 1180, 1280, 1366, 1440, 740 × 360, 844 × 390, 915 × 412; How to use to its end at 915 × 412 and 390.

### 1244 — Custom's workshop uses the whole window; Exit asks first; Yes and No in the corner
- The digits as on a phone, 0 ? ⌫ last, exactly as wide as Digits · By hand · Made for you above them; + and = in the middle; 3 px more under the last keys. A digit being dragged is a small square under the finger, not the wide key (useTiles.ts).
- R48: two equal windows down to the bottom, the time and the keys on the same columns, Answers · Shown · Order on one row under the test, a bigger paper for By hand.
- Every dialog: Yes / No as far from the right edge as from the lower one (they were 5 px further in).
- The list at 320 px: the stars lay over the question. Measured at 1180, 1280, 1366, 1440, 2056, 768, 820, 1024: the rows end within 1 px of the windows above them. Seen: the three questions, Yes and No; How to use to its end at 1280, 390, 844 × 390. On low phones on their side too, 844 × 340 and 740 × 360.

### 1243 — A phone held upright: the frame of Lessons and Testing whole again; Custom: How to use, room under the last keys
- **The frame's upper edge and its round corners were cut off, on every subject** (since it. 1077): it was lifted 12 px out of the area that holds it (`viewRef`), which clips. Now the area itself is lifted (`up:-mt-[0.9375rem]`, MathExplorer.tsx), the frame stands 12 px under Learning · Lessons · Testing, and « Back to … » 12 px under its edge.
- Start test, Save, New test touched the frame's lower edge: the workshop (`.cs`) gave its height away in the column and the frame's padding was lost; `flex: none`, and no `min-height` (it scrolled for nothing on an iPad mini). 12 px under them now.
- How to use in the workshop: R48. Seen to its end at 390, 844 × 390, 1280; the button at 320, 744, 820. The frame: also 600, 744 (an iPad mini upright counts as a phone, it was cut, too), 768, 820 (never cut).

### 1242 — The top right: the user and Log out go darker each by itself, never dimmed at rest; Custom turquoise
Julian: in Lessons and Testing they looked as if already hovered over, turned round, and both together. Cause: the whole row of the subjects' tabs, with the user and Log out in it, was at 45 % until the pointer came over any of it (`dim` in OperationTabs.tsx); now only the tabs (`.mx-tabs-dim`, header.css). Log out went darker while the user lit up: now both go 20 % darker; the tour still lights up, less than before.
- Custom's two keys: their pictures one under the other.
- « Build a test », not « Make a test » (Julian).
- Custom is turquoise, #58b7b0 (shown: copper, sand, silver, turquoise).
