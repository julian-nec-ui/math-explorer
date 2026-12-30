# The safety net of the refactor (26 Dec 2026)

Nothing here is part of the app. It answers one question: does the app after a step behave exactly as before it?
"Before" is always a git commit, so nothing has to be kept: it is built again whenever it is needed.

1. On the Mac (device_bash), from the project's root — the copy "before" (REV = the commit before the step) and "after":
   `R=claude-tools/refactor; mkdir -p /tmp/old && git archive REV app components lib tsconfig.json package.json | tar x -C /tmp/old && ln -sfn $PWD/node_modules /tmp/old/node_modules`
   - logic, questions, lessons, boards at rest (~30 s each, no browser):
     `ROOT=/tmp/old node $R/snap.cjs /tmp/a.json; node $R/snap.cjs /tmp/b.json; node $R/snapcmp.cjs /tmp/a.json /tmp/b.json`  → must say IDENTIC
   - the two apps, one html file each (~5 s): `node $R/build.cjs /tmp/old /tmp/before.html $PWD; node $R/build.cjs . /tmp/after.html`
     `tar czf .mx-src.tgz -C /tmp before.html after.html` (that name is in .gitignore), then device_stage_files.
2. In the cloud workspace (Playwright is there; no dev server, nothing touches Julian's browser), with this folder's .js / .cjs beside the two html files:
   `NODE_PATH=$(npm root -g) node all.cjs before.html after.html [w h touch font] [all | addition,volume,…] [script]`  → ALL … IDENTICAL. The scripts:
   - `play` (default): New Numbers, Explain to Me to its end (28 subjects, a new version ~19 minutes);
   - `lessons` `testing` `learning`: a child who presses everything, always the same way (monkey.cjs); `tour`: How to use to its end; `site`: home, explore-math, roadmap …;
   - `pdf`: a lesson's and a test's PDF, saved and compared byte by byte.
   Compared: every change of the page (DOM), every pause asked for and its length, every animation, the spoken words, and at some moments the place and the
   computed look of every element and the picture, pixel by pixel. What was played is kept in cache/ (a version is never played twice in a session).
   Sizes: 1440 900 0 16 · 2056 1203 0 22 (Julian's) · 412 860 1 16 · 844 390 1 16 · 820 1180 1 16.
   A difference: first the OLD app against itself (it is played again by itself, up to 4 times). Known tremble of the net: the Roadmap's scroll bar, Volume under
   `learning` in the middle of a transition (hundredths of a pixel), and on a phone the order of a few timers while the page scrolls — the pictures there are identical.
   How long: say it to Julian before, and write to him after every group (27 Dec 2026: he waited an hour and a half without a word, and was right to be angry).
3. The tools that move code (from the project's root; each says what it does in its first lines): cut.cjs (top-level things to a new file), lift.cjs (an effect's
   body or a drawn piece out of a component), range.cjs (neighbouring hooks of a component into one hook, their order kept), useShared.cjs (identical one-liners from
   one place), repoint.cjs, dropImports.cjs, calmDeps.cjs. Work in a copy (/tmp/d), put it in the project only when identical.
- `splitcss.cjs <file.css> <folder> name:firstLine …` — a css file in parts, the same order; says no inside a rule. Then compare the css text of the two html files, and .next/static/css before / after.
- `cssfmt.cjs <file.css>` — one css rule a line; says no if the rules are not the same afterwards.
- `write.cjs <app.html> <out.json> w h touch font [subtraction]` (29 Dec) — Write it, which the monkey cannot press (a canvas): written, asked, answered, a wrong answer, the sheet, the four parts of « ? »,
  Explain it; 96 moments, the page + the paper + the picture. Two files alike = identical. A lone difference in 'look' or 'picture': play both again (the net's tremble; the second play is identical).
4. an.cjs / clone.cjs / dead.cjs: sizes, copies between files, exports nobody uses (the numbers of the analysis).

Proved on 26 Dec with deliberate mistakes in a copy: one word, one pixel of an icon, a pause of 1400 → 1401 ms, a CSS transition
of 1.4 → 1.41 s: all found. The app against itself: identical on all 28 subjects. What it does NOT see: the real voice, a real phone's drawing (flashes, memory), Safari, React's
development mode, a finger's swipe — those stay for Julian's phone.
