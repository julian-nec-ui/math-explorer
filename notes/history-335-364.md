# math-explorer — history, iterations 335–364 (from 3 Dec 2026)

Entries rotated out of the Journal in NOTES-CLAUDE.md (the oldest first).

### Iterația 335 — refactorizare: ExplainBalloon și HowToUse împărțite, fără nicio schimbare de comportament (Julian)
- ExplainBalloon.tsx (909) → voice.ts (vocea, 336), VoiceControls.tsx (🔊 ▾ + Tip, 90), ExplainBalloon.tsx (balonul, 500).
- HowToUse.tsx (1022) → tourHelpers.ts (51), tourStops.ts (474), lessonStops.ts (96), HowToUse.tsx (motorul, 419).
- Cod mutat, nu rescris: verificat linie cu linie (aceleași linii, doar `export` și importuri noi). tsc curat, eslint 0 erori.
- Verificat în browser: turul How to use (opririle 1–2), Explain to Me cu balonul, Lessons + meniul de voci, schimbarea
  modurilor — fără erori. (O eroare voiceHush apărută în timpul editării era din codul vechi încărcat la jumătate; după
  reîncărcare nu mai apare.)

### Iterația 336 — ferestrele Lessons / Testing pornesc lin (Julian: „prea brusc”)
- PageStyles: frameFromLeft / Right 1.5s (era 1.2s), cubic-bezier(0.45, 0, 0.25, 1) — ease-in-out: pornește încet, alunecă,
  se așază (înainte ease-out: 42% din drum în primele 100ms). Titlul în Lessons / Testing la fel (1.5s, aceeași curbă).
- Măsurat în browser (Lessons Fractions → Subtraction, Testing Fractions → Division): 100 / 200 / 300 / 400 ms → 0 / 1 / 2 / 5 px
  din 40 (înainte 23 / 31 / 37 / 42), opacitatea 0.15 → 0.16 → 0.20 → 0.26 (înainte 0.32 / 0.48 / 0.62).

### Iterația 337 — Lessons pentru înmulțire (Julian: „în același spirit ca adunarea și scăderea”)
- lessonsMul.tsx, 9 lecții. Basic: m1 Equal groups (grupuri egale, adunare repetată, ordinea nu contează), m2 The times
  table (rândul tablei, ×1, ×10), m3 2 cifre × 1 fără transport, m4 cu transport (carry-ul se adună la cifra următoare;
  greșeala „uitat carry-ul”), m5 3–4 cifre × 1. Advanced: m6 2 × 2 cifre (două rânduri, 0 la al doilea, suma), m7 3 × 2
  cifre (`noTry`: Learn + Show me), m8 zecimale și m9 numere cu minus (doar Learn: testul nu are încă astfel de exemple).
- Desene noi în lessonPics: Groups (n grupuri de k buline, cu suma / produsul), TableRow (rândul tablei, pe coloane:
  1–5 stânga, 6–10 dreapta), MulColumn (a × b cu rândurile parțiale, 0 punctat, suma; mai scund în landscape), TIMES
  (#f472b6, culoarea semnului ×). SignRule e local în lessonsMul.
- Show me = demo-ul din Testing (demoStepsMul1 / Mul2). Try it: plan(q) are ramură pentru 'mul' (× 1 cifră): fiecare
  cifră × b (+ carry), cifra din urmă, carry-ul 1–8 în căsuța verde (Ask carry: `expect: number`), la ultima cifră
  produsul se scrie întreg (zecile în față). Semnul × roz pe tablă.
- TryIt în landscape (`land`): coloana stă lângă balon și tastatură (înainte, tabla ieșea sus din cadru).
- MathExplorer: înmulțirea are Lessons (nu „coming soon”) și How to use; lessonsTour.tryAt = 3 (m4).
- Verificat în browser: lista, toate paginile Learn (desenul încape pe 390×844), Show me (m6) pe desktop și 1180×820, Try
  it (m4: 3 exerciții, o greșeală la carry → explicația corectă), turul Lessons pentru înmulțire (10 opriri), dimensiunile
  1456×828 / 390×844 / 844×390 / 820×1180 / 1180×820. În landscape desenele înalte (MulColumn) derulează în cadru, ca la
  adunare / scădere. Vocea reală nu am ascultat-o (pagina de test nu are click real); textele trec prin spokenText
  (× → „times”).

### Iterația 338 — Lessons pentru împărțire și fracții, împreună (Julian: „problemele comune le rezolvăm o dată”)
- lessonsDiv.tsx, 8 lecții. Basic: d1 Sharing equally (buline împărțite în cutii), d2 tabla înmulțirii invers, d3 restul
  (r, mai mic decât împărțitorul, verificarea), d4 2 cifre : 1 de la stânga, d5 „Bring down the next digit” (rest înăuntru),
  d6 rest la sfârșit. Advanced: d7 3 cifre : 1 (prima cifră prea mică → două cifre), d8 după virgulă (0 coborât, 3 zecimale).
  longDiv(a, b, decs) local dă pașii; DivWork arată împărțirea + pașii (ultimul aprins, `bring`: „1 and 6 → 16”).
- lessonsFrac.tsx, 8 lecții. Basic: f1 ce e o fracție (plăcinta), f2 același numitor, f3 un numitor multiplu (amplificare),
  f4 nimic comun (produsul numitorilor). Advanced: f5 factor comun (cel mai mic numitor comun), f6 înmulțire, f7 împărțire
  (a doua răsturnată), f8 fracții cu semn. Răspunsurile simplificate („= 1/2”) cu gcd.
- Toate `noTry` (Learn + Show me): Show me e demo-ul din Testing (demoStepsDiv / Frac). How to use rămâne ascuns la
  împărțire / fracții până au Try it. Textul listei nu mai pomenește Try it când nicio lecție nu-l are.
- lessonPics: Share, DivLine, Frac, Pie, Bar, DIVIDE (#fbbf24), REM (#ffb84d). lessonExamples: LessonDef.op += 'div' |
  'frac', examples cu `dm` / `sg`; opExamples(list, op), gd(digits, carry, table), gf(fk, fop).
- Verificat: tsc, eslint 0 erori; toate cele 16 lecții deschise, toate paginile Learn parcurse automat pe 390×844, 844×390,
  820×1180, 1180×820 — nimic nu iese din cadru; desktop 1456×828 capturi (d5, f4); Show me f4 pornit (pașii merg).

### Iterația 339 — Try it pentru împărțire și fracții, plus How to use pentru ele (Julian: „pasul următor”)
- tryDivFrac.tsx (nou): un nou fel de întrebare, `num` (un număr întreg în căsuța lui, lată cât cifrele; tastatura o
  umple cifră cu cifră și se verifică când e plină; greșit → arată numărul, explică, golește; a doua greșeală → îl scrie).
  Alegerile pot avea `id` (valoarea se păstrează: semnul, „care se răstoarnă”, adunăm / scădem).
- Împărțire (planDiv / DivBoard): de la stânga, pas cu pas (prima cifră prea mică → două cifre); la fiecare pas „de câte
  ori intră b în X” (cifra răspunsului) și „ce rămâne” (doar dacă rămâne ceva și mai urmează cifre); la sfârșit restul (r)
  sau, cu zecimale, punctul și 0 coborât, până la 3 cifre (ca în Learning: 43 : 6 = 7.166). Sus ecuația cu căsuțele
  răspunsului (r + căsuța restului), dedesubt pașii („1 and 6 → 16 : 4 = [4]”, „left [x]”).
- Fracții (planFrac / FracBoard): același numitor → doar numărătorii; altfel numitorul comun (cel mai mic: multiplu / produs
  / numărat din n în n — explicat la greșeală), fiecare numărător amplificat (doar unde trebuie), suma / diferența; × → top ×
  top, bottom × bottom; : → întâi alegerea „care se răstoarnă” (a doua), apoi la fel; cu semne: adunăm sau scădem
  numărătorii, apoi semnul (la × / : regula semnelor la început); la sfârșit simplificarea (împărțit la gcd: sus, jos).
- TryIt.tsx: plan(q) trimite div / frac la tryDivFrac; stare `vals` (după id) și `typed`; mesajul „✓ Correct!” cu
  divAnswer / fracAnswer. Lecțiile div / frac nu mai au `noTry`.
- Exemple: opExamples(list, op) cu `inner: 'clean' | 'left'` (împărțiri în doi pași: d4 fără rest la zeci, d5 cu rest la
  zeci — „bring down” chiar apare).
- How to use: butonul apare și la împărțire / fracții; lessonsTour.tryAt = 4 (d5) / 2 (f3); lessonsTour.advanced (ce are
  Advanced, spus de tur) și tryWord („box” / „column”); lessonStops folosește getter-e pentru textele astea și apasă prima
  cifră din data-expect (numerele de două cifre).
- Verificat: tsc, eslint 0 erori; Try it rezolvat automat la d1, d3, d5, d6, d7, d8 și f1–f8 (toate răspunsurile corecte
  matematic: 43 : 6 = 7.166, 55 : 2 = 27.5, 11/12 − 7/10 = 13/60, 2/7 : 7/8 = 16/49, −2/3 − (−1/3) = −1/3…), greșeli → „Not
  quite!” cu explicația; turul How to use la împărțire până la capăt (1180×820, Try it cu „lit box”); capturi pe 1456×828,
  390×844, 844×390, 820×1180.

### Iterația 340 — NOTES reorganizat (Julian: „devine prea mare”)
- NOTES-CLAUDE.md: 1994 → ~360 rânduri. Rămân regulile, harta, verificările, pipeline-ul, §7, Decizii (din „Look and
  behaviour already decided”, „Lessons learned”, „Ideas”), Open items și Jurnalul cu ultimele 5 iterații.
- Mutate neschimbate: notes/reference.md (fostele §6 / §6b / §6c / §8 și secțiunile pe teme: table, rotițe, Prev / Next,
  telefon…), notes/history-to-301.md, notes/history-302-334.md, notes/history-335-364.md (de aici încolo, rotația).
- Verificat cu un script: fiecare rând vechi se regăsește într-unul din fișierele noi (doar 10 rânduri rescrise intenționat:
  trimiterile „mai jos în fișier” și pasul de publicare, actualizat la Artifact). Regula de rotație e în §8. Cod neatins.
- build_changes.py (cloud) arată doar cod; cu `WITH_NOTES=1` arată și NOTES / notes/ (folosit la it. 340). Pipeline-ul se
  pierde între sesiuni: la refacere, opțiunea e de adăugat din nou (sau ignorată).

### Iterația 341 — intrarea în Lessons / Testing pornește lent (Julian: „la început e prea brusc”)
- PageStyles `testIn` (fereastra care crește din 0.3 când treci din Learning în Lessons / Testing, toate operațiile, toate
  ecranele): prima parte (0 → 72%) cu cubic-bezier(0.42, 0, 0.3, 1) — pornește încet (înainte ease-out: jumătate din
  creștere în primele ~150ms); durata 1.8s (era 1.5s). Depășirea mică (1.025) și așezarea rămân.
- (Alunecarea la schimbarea operației, frameFromLeft / Right, e cea din it. 336 — neschimbată.)
- Măsurat (1456×828 Learning → Lessons; 390×844 Fractions → Testing): scale la 100 / 200 / 400 / 900ms = 0.31 / 0.33 /
  0.48 / 0.95, opacitatea 0.01 / 0.04 / 0.25 / 0.90. Sfârșitul animației e prins cu onAnimationEnd, nu cu timere.
