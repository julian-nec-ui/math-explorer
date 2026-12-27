# The safety net of the refactor (26 Dec 2026)

Nothing here is part of the app. It answers one question: does the app after a step behave exactly as before it?
"Before" is always a git commit, so nothing has to be kept: it is built again whenever it is needed.

1. On the Mac (device_bash), from the project's root — the copy "before" (REV = the commit before the step) and "after":
   `R=claude-tools/refactor; mkdir -p /tmp/old && git archive REV app components lib tsconfig.json package.json | tar x -C /tmp/old && ln -sfn $PWD/node_modules /tmp/old/node_modules`
   - logic, questions, lessons, boards at rest (~30 s each, no browser):
     `ROOT=/tmp/old node $R/snap.cjs /tmp/a.json; node $R/snap.cjs /tmp/b.json; node $R/snapcmp.cjs /tmp/a.json /tmp/b.json`  → must say IDENTIC
   - the two apps, one html file each (~5 s): `node $R/build.cjs /tmp/old /tmp/before.html $PWD; node $R/build.cjs . /tmp/after.html`
     `tar czf .mx-src.tgz -C /tmp before.html after.html` (that name is in .gitignore), then device_stage_files.
2. In the cloud workspace (Playwright is there; no dev server, nothing touches Julian's browser), with this folder's
   clock.js run.cjs play.cjs cmp.cjs all.cjs beside the two html files:
   `NODE_PATH=$(npm root -g) node all.cjs before.html after.html out 1440 900 0 16 [addition,volume,…]`  → ALL … IDENTICAL
   (width height touch font). Every subject: New Numbers, Explain to Me to its end, on a clock moved by hand. Compared: every
   change of the page (DOM), every pause asked for and its length, every animation, the spoken words, and at 5–10 moments
   the place and the computed look of every element and the picture itself, pixel by pixel.
   Sizes: 1440 900 0 16 · 2056 1203 0 22 (Julian's) · 412 860 1 16 · 844 390 1 16 · 820 1180 1 16.
   det.cjs: opens one page many times — says if the net itself is steady.
3. an.cjs / clone.cjs / dead.cjs: sizes, copies between files, exports nobody uses (the numbers of the analysis).

Proved on 26 Dec with deliberate mistakes in a copy: one word, one pixel of an icon, a pause of 1400 → 1401 ms, a CSS transition
of 1.4 → 1.41 s: all found. The app against itself: identical on all 28 subjects (a difference there = the net's fault, see det.cjs). What it does NOT see: the real voice, a real phone's drawing (flashes, memory), Safari, React's
development mode, dragging and swiping, tests / lessons clicked through — those are listed in the plan (NOTES-CLAUDE.md).
