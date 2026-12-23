# Inventory and harmonisation of the explanation windows (started 22 Dec 2026, it. 1033)

Julian (22 Dec 2026, 22:47): "go into every lesson page and see what is explained … optimise the explanation windows, the graphs,
their size, the size of the shapes … use the whole screen, balanced, never overflowing, flexible with the width … tablets above all
(children spend most time there), laptops and desktops (up to a 27″ monitor), the phone only looked at, NOT changed … letters and
lines SHARP (not thick, not running into the lines), on the phone especially … Volume: the triangle cut out of the pyramid brought
down, big … sometimes the explanation skips a step or some words: check the animation, the words and everything … harmonise:
no subject using less room than another."

## The order of work (do not skip a step)
1. **Inventory only** (nothing changed): every subject × every lesson, measured, with screenshots. Result: a report page (artifact)
   with a table per subject and the list of problems by severity. Julian picks what is fixed first.
2. **Fixes in groups**, each with a sample (mostra) shown to Julian BEFORE it goes into the project (as in it. 1032):
   - A. grades 1–4: addition, subtraction, multiplication, division, Place Value, Money & Time, Equal Fractions, Tenths
   - B. grades 5–7: fractions, probability, Ratios, Proportions, Slope & Lines
   - C. grade 8: Volume (the pyramid's sections, the triangle brought down big), Areas, Pythagoras, Functions, Equations,
     Systems, Intervals, Union & Intersection, Inequalities
3. After each group: the checks of NOTES §3, NOTES journal entry, commit only when Julian says so.

## The 22 subjects (op : grade used for the test)
addition:3 subtraction:3 multiplication:3 division:4 fractions:5 probability:7 lines:8 placevalue:1 moneytime:2 equalfrac:4
tenths:4 ratios:6 proportions:7 pythagoras:8 functions:8 equations:8 systems:8 volume:8 areas:8 intervals:8 unions:8 inequal:8

## Screens
- tablet (most important): 768×1024 and 820×1180 upright, 1024×768 and 1180×820 sideways (deviceScaleFactor 2)
- laptop: 1280×800, 1366×768, 1440×900; desktop: 1920×1080; 27″ monitor: 2560×1440
- phone: 390×844 (Samsung S26 Ultra class, DPR 3) — only looked at, nothing changed there

## What is measured (cloud test bench, scripts in /home/claude, see below)
- Lessons (Learn and Show me, each page): the picture's drawn size against its room and against the area (fill %), the picture
  past its box / cut by the area / under the voice box, a line of working too wide, the page wider than the screen, words of the
  picture on top of each other, the smallest letters (px on screen), letters with a thick dark edge (halo stroke ≥ 0.3 of the
  letter size = blurred), all pages reached.
- Voice and animation (simulated voice, word by word): every sentence shown was said, nothing said that was not shown, a page /
  step not left before its sentence ended, the end reached. Volume first (Julian saw skipped steps there).
- Learning, Explain to Me (each subject, each tab): the same voice checks; the figure on the screen all the time; the board's fill at rest.
- Phone: the same, only reported.

## Tools (cloud workspace /home/claude; rebuild them if the workspace was reset — they are puppeteer scripts)
- `hold_new/` = the project copy (never copy its components/RequireSignIn.tsx or app/zz to the Mac); `bash bld.sh` builds and serves
  on port 3311 (restart: `cd hold_new; (setsid npx next start -p 3311 >/tmp/srv.log 2>&1 &)`).
- `inv.cjs op:grade WxH` — the lessons inventory (one JSON line per page into inv/*.jsonl); `invx.cjs` — Explain to Me inventory;
  `invrep.py` — makes the report page from inv/*.jsonl.
- older ones: lall.cjs (lessons walk), stick.cjs (Explain, sticky figure), big.cjs (board fill at rest), les.cjs (screenshots).
- Commands longer than ~115 s: run detached (setsid) and poll.

## Status
- [x] 1. inventory — done 23 Dec 2026 (it. 1033). Report (artifact, private to Julian): https://claude.ai/artifact/D8ZjWXXRa6jw5Vh6Xf8TVi
  - data: notes/inventory/data/*.jsonl (tabP 768×1024 and tabL 1024×768: every lesson, Learn + Show me; lap 1366×768, desk 1920×1080,
    big 2560×1440, phone 390×844: lessons 1,3,5,7,9, Learn; exp: Explain to Me at 768×1024, every tab of grade 8; lesv: lessons
    autoplay voice check). Summary in Romanian: notes/inventory/summary.html. Tools: notes/inventory/tools (copy to /home/claude to rerun).
  - findings: nothing overflows or blocks; simulated voice: 0 cut sentences, 0 skipped pages (54 Explain runs, 48 lessons). The BIG
    one: lesson pictures are small — median width used: tablet upright 23–78% (Equations 23% w / 10% h, column operations ~35%),
    tablet sideways 17–51%, laptop 21–48%, desktop 15–46%, 27″ 11–34%. Tablet upright: the picture's frame is fixed at 50% of the
    height for every lesson (LearnPages `useRoom`); pictures grow at most 2.1× (picFit MOST) and the room is capped at 640 px.
    Volume Explain: the wand is hidden under the voice box / behind the figure at some sentences (may be the "skipping" Julian saw).
    Tiny letters: Fractions L1 p2 (7.7 px), Probability L8 Show me p2 (6.6 px). Union & Intersection: "A = [4, 8)" over "x = 5.5".
  - proposed order: 1. flexible picture frame + growth for all subjects (picFit / useRoom), 2. the smallest pictures first
    (Equations balance, column operations, fraction bars, Ratios, Proportions, Functions), 3. wand always visible (Volume, Equations),
    4. tiny letters and the overlap, 5. Volume: the pyramid's section triangle cut out and brought down big, then Areas. Each with a sample first.
- [ ] 2A  - [ ] 2B  - [ ] 2C
- (it. 1034, 23 Dec 2026) **fixes 1–5 DONE and committed** (tablet / laptop / desktop only, `BIG()` in picFit.ts; the phone unchanged): 1. pictures up to 4.4× to 92% of a taller room; 2. the Equations balance bigger (`Balance big`); 3. the wand always seen (WandPointer scrolls the board's own area, room made under the last line, retried every 0.7 s; behind the figure that stays the hand goes to the figure); 4. tiny letters gone (16 px+), Union names beside the plumb line; 5. the cut-out triangle (Volume, Areas) 1.6× bigger. Details: NOTES journal 1034. Still to do: check on Julian's own screens (localhost:3000, tablet, laptop), Draw on a tablet and with the voice; open: Fractions Step delay cramped by the +/×/÷ switch, Slope & Lines tablet Step delay.
