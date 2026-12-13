

### Iterația 651 — Draw line: plăcuța „Formula y = mx + b”, m / b deasupra coeficienților, lupa pe telefon (Julian, macheta 929f7d80)
- components/ui/FormulaChip.tsx (nou) + `.mx-formula*` (globals.css): o plăcuță „FORMULA y = mx + b” (m cyan, b roz), de 30px înălțime, la fel de lată ca Draw line | Read graph, așezată sub el doar în Draw line. Pe desktop e în MathExplorer (`.mx-lines-desk-only`, unde stă Bigger numbers în Read); pe ecranele compacte e în LinesBoard, sub comutator.
- Ecuația: componenta `Tag` scrie mic *m* deasupra pantei și *b* deasupra lui b, în culoarea fiecăruia, de îndată ce numerele apar (Draw: mereu; Read: după ce sunt găsite). Ecuația a coborât de la mt-3 la mt-5, ca să încapă literele.
- Explain to Me în Draw line pornește acum cu formula: „Every straight line has the formula y = mx + b.”, cu plăcuța aprinsă (`.mx-formula-lit` pe toate [data-formula-chip]). Urmează „Here m = … and b = …: we draw y = …”, apoi b, m și pașii, ca înainte.
- Lupa în Draw line apare doar pe telefon, în picioare sau orizontal: `zoomable = read || (compact && phoneNow)`, cu phoneNow = (max-width: 47.99rem), (max-height: 37.49rem). Tableta rămâne fără lupă. Traseul lupei: b pe axa y, fiecare pas (`stepBox(k)`), apoi tot graficul pentru dreaptă, verificare și final.
- Animația de schimbare a modului include și plăcuța Formula în Draw (sau Bigger numbers în Read).
- Verificat: desktop 1440×900 (plăcuța sub comutator, m / b deasupra numerelor); telefon 390×844 (lupa urmează pașii: viewBox -43,425,273,266 → … → tot graficul la verificare). tsc 0, eslint 0 erori.

### Iterația 652 — Draw line: calculul fiecărui punct pe grafic; pe telefon linia e trasă sub lupă, apoi lupa se retrage (Julian)
- Pe toate ecranele, plăcuța (aceeași ca la Read graph, fără cadru) arată calculul fiecărui punct, câte un rând odată cu punctul: „x = 0 → y = m × 0 + b = b”, apoi x = 1, 2, 3. m e cyan, b roz, iar y violet (pentru x = 0, roz). Rândurile sunt montate după propoziția „Here m = …”; plăcuța dispare la „Done”.
- Pe telefon (cu lupă) se vede un singur rând, cel al punctului curent, care intră cu animația `.mx-row-in`; pe desktop / tabletă se văd toate rândurile. Reparat și spațiile: segmentele sunt înfășurate în `whitespace-pre` (spațiile se pierdeau în inline-flex).
- Locul plăcuței în Draw line: o listă de poziții încercate pe rând — dreapta-sus, stânga-sus, sub linie în dreapta, sub scară (dreapta / stânga), cel mai jos permis. Fiecare trebuie să evite cutia scării desenate până acum (cu b și etichetele ei) și, după ce linia e trasă, linia însăși. Pe compact, rezerva pentru bulă e acum 44px (era 64). Cazul fără loc deloc nu mai pune plăcuța sub grafic (top limitat).
- Pe telefon, lupa pentru pași lasă loc în dreapta pentru calcule: pașii stau în ~45% din stânga (`stepBox`; b: x până la 6).
- Pe telefon linia e trasă cu lupa încă pe pași; apoi „This is the line y = …” și lupa se retrage lin (1700ms) la tot graficul; urmează verificarea.
- Verificat pe telefon 390×844: rândul „x = 2 → y = 1 × 2 + 15 = 17” sus-dreapta, deasupra pașilor; linia trasă sub lupă cu calculul jos-dreapta, sub ea; retragerea la tot graficul. Desktop: lista de 4 rânduri sus-dreapta. tsc 0, eslint 0 erori.

### Iterația 653 — graficul cât mai mare pe toate ecranele; se strânge / crește odată cu fereastra explicației (Julian)
- PL 66 → 96: pe un grafic mic, numerele de trei cifre de pe axa y (100, 150, 200, 300) se văd acum întregi (înainte „00”).
- Desktop / tabletă: k = de la marginea stângă a graficului până la marginea dreaptă a zonei tablei (steps-scroll), citite la fiecare `fit`. Pe desktop e limitat și de înălțimea zonei (fără scroll). Înainte era fix (innerWidth − 860). La 1440×900, cu fereastra închisă: 732×696 (era 580).
- `fit` rulează și la orice schimbare de mărime a ferestrei explicației (ResizeObserver pe [data-steps-box]). Cât fereastra alunecă, graficul o urmează cadru cu cadru: se micșorează când se deschide (marginea lui dreaptă rămâne mereu înaintea ferestrei) și crește la loc când se închide.
- Telefon / tabletă compactă: sub controale, graficul e la fel de lat ca zona tablei (clientWidth − 4), cu marginInline −8 ca să iasă din padding-ul px-2; pagina poate face scroll. Ținut orizontal (alături de controale): înălțimea ecranului − 24.
- Telefon: când fereastra explicației de jos se deschide, graficul se micșorează (cadru cu cadru) ca să se termine cu 10px deasupra ei, apoi crește la loc când se închide. Pe telefon în picioare pagina nu are ce derula, așa că micșorarea e singura soluție.
- Verificat: telefon 390×844 — 362×344 (era 340×332), „200” întreg cu Bigger numbers; fereastra deschisă → 330×314, cu marginea de jos la 674 (fereastra începe la 684); închisă → 362×344. Desktop: deschiderea → 732 → 353px lățime, mereu înaintea ferestrei; închiderea → înapoi la 732. Tableta neverificată. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 654 — 0 la origine mereu, fără banda neagră pe rigla x, demonstrația pantei m = 1 → 2 → 3 (Julian)
- Rigla axei x fixată jos în timpul lupei: nu mai are fundal (dreptunghiul #101317 care se vedea ca o bandă neagră). Primește „0” la origine (stânga axei y) cât timp originea e în cadru. Fără lupă, 0 era deja desenat.
- Demonstrația pantei, pe toate ecranele: o linie cyan întreruptă prin (0, b), cu eticheta „m = …”, care se rotește animat la m = 1, apoi 2, apoi 3 (750ms între ele, cu pauze), apoi dispare. Starea e `demo` {m, on}, iar funcția `slopeDemo(v1)` rulează în efectul explicației. Cât rulează, plăcuța cu calcule se ascunde și revine după (`plqOn`).
  - Draw line: înainte de „m = …: 1 to the right…” vine propoziția „m is the slope: a bigger m, a steeper line.” Pe telefon lupa cuprinde x 0…6, y b−2…b+18 pentru demonstrație, apoi revine la b.
  - Read graph: înainte de „Now m, the slope…”. Valorile se adaptează scării axelor (v1 = round(ny / nx): de exemplu 20, 40, 60 cu Bigger numbers), ca liniile să fie la fel de înclinate pe ecran.
- Verificat: desktop 1440×900 (linia m = 2 prin b = 14) și telefon 390×844 (m = 3 sub lupă, „0” la origine, rigla fără bandă neagră). tsc 0, eslint 0 erori. Nu e comis.

### Iterația 655 — lupa cu axele ținute pe loc; mesajul de login greșit (Julian)
- `around` rescris: axa y rămâne pe ecran la locul ei (vx = X(0) − PL/z), iar zoom-ul z vine din cât trebuie să încapă (x de la 0 la x1, y de la y0 la y1), cu margini în px ecran (sus 34, jos 30, dreapta 70; max ×8). Originea stă în colțul ei când partea cerută încape așa; altfel imaginea urcă (sus, partea cerută la 34px de margine), iar rigla axei x e desenată exact la locul axei de dinainte de zoom (`axisAt` = vBottom − PB·vb[2]/W). Deoarece ambele constrângeri sunt liniare, în timpul alunecării lupei axele stau pe loc. `kRef` ține k pentru calculul marginilor.
- Rigla: liniuțele și numerele sunt la `axisAt`; numerele axei y se opresc deasupra ei.
- Login (app/(site)/page.tsx): mesajul pentru date greșite e acum „Invalid username or password. Please try again.” (înainte „That username and password don’t match an account. Try again.”).
- Verificat pe telefon 390×844, Draw line: axa y rămâne la 30px pe tot parcursul (z 1 → 1,71 → 3,16 → 3,80), iar când imaginea urcă, originea iese jos și rigla rămâne la locul axei. tsc 0, eslint 0 erori.

### Iterația 656 — b pe axa y: numărul la locul cifrelor, cu un *b* mic deasupra (Julian)
- În locul lui „b = N” scris lângă axa y (pe telefon nu mai încăpea, axa fiind aproape de margine), numărul lui b apare la locul cifrelor axei: roz, îngroșat, puțin mai mare. Deasupra lui scrie un *b* mic, italic, roz, la fel ca *m* / *b* deasupra coeficienților din ecuație. Pe toate ecranele, cu lupă și fără.
- Cifrele vecine: cu lupă, cele la mai puțin de 0,6 pași de b și cele de deasupra la mai puțin de 2,4 tf sunt ascunse; fără lupă, b și b + 1 sunt ascunse, iar b − 1 e estompat (0,4).
- Verificat pe telefon 390×844 (b = 6: „b” deasupra lui 6, fără cifra 8 suprapusă). tsc 0, eslint 0 erori.

### Iterația 657 — demonstrația pantei: cuvintele odată cu imaginea (Julian)
- `slopeDemo(v1, zoom)` își spune acum singură propozițiile, fiecare legată de ce apare pe ecran:
  1. „m is the slope. Let’s look at m = 1, 2 and 3.”: linia apare (și lupa se mută) odată cu propoziția;
  2. „m = 1.”;
  3. rotire la 2 (900ms), apoi „m = 2: steeper.”;
  4. rotire la 3, apoi „m = 3: steeper still.”;
  5. „The bigger m is, the steeper the line.”: linia dispare.
- Fiecare rotire pornește abia după ce propoziția dinainte s-a auzit, plus o pauză (500 / 700 / 700 / 800ms). În Read graph, valorile se potrivesc scării (v1 = round(ny / nx)).
- Verificat pe desktop 1440×900: propozițiile și eticheta liniei se succed m = 1 → 2 → 3, fiecare cu propoziția ei, apoi concluzia și fade. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 658 — Draw line pe telefon: lupa ține în cadru toate punctele; retragerea nu mai merge până la tot graficul (Julian)
- `stepBox(k)` pornea de la y = b + m(k − 1) − 3, așa că la al treilea pas primul punct (și b) ieșeau din cadru. Acum pornește de la b − 2: se văd b și toate punctele de până atunci, iar linia e trasă cu toate trei în cadru.
- După linie, lupa nu mai iese la tot graficul 40 × 40 (prea mic pe telefon), ci la `backBox`: pașii plus 2,5 unități de linie după ei. E puțin mai departe decât vederea pașilor; așa rămâne și la verificare și la „Done”.
- Verificat pe telefon 390×844 (m = 4, b = 2): la „We are at (3, 14)” se văd b și punctele (1, 6), (2, 10), (3, 14). Retragerea la backBox (z ≈ 1,4, față de 2 la pași) e calculată, dar n-am văzut-o rulând după ultima modificare. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 659 — vocea citea „4: 6” ca „4 divided by 6” (Julian)
- Textul explicației e corect peste tot (× pe ecran, „times” la voce). Problema era în components/explorer/voice.ts `spokenText`: regula /(\d)\s*:\s*(?=[\d(])/ transforma orice „număr: număr” în „divided by”. Așa, „For x = 4: 6 times 4, plus 11…” se auzea „For x equals 4 divided by 6 times 4…”, la fel „m = 4: 1 to the right” sau „b = 20: …”.
- Acum două puncte se citesc „divided by” doar lipite între numere (48:2). Testat cu node: „For x = 4: 6 times 4…” → „For x equals 4: 6 times 4…”, iar „48:2 = 24” → „48 divided by 2 equals 24”. tsc 0. Nu e comis.

### Iterația 660 — Read graph: y pentru un x, calculat pas cu pas pe grafic (Julian)
- La final, în loc de o singură propoziție, plăcuța (fără cadru) arată trei rânduri, fiecare apărând cu propoziția lui:
  1. „x = 4: y = 8 × 4 + 17”;
  2. „8 × 4 = 32”;
  3. „32 + 17 = 49”.
  Abia apoi: „On the graph: up from 4 to the line, across to 49.” și liniile întrerupte (stage 7). Culori: m cyan, b roz, x și y în galbenul verificării. Pauze 500 / 600 / 600ms după fiecare propoziție. Plăcuța dispare la „Done”.
- Lupa pentru acest pas lasă loc în dreapta lui x (x până la 2·xq + nx/10), ca rândurile să stea la dreapta liniei întrerupte verticale.
- Verificat pe desktop 1440×900 (y = 8x + 17, x = 4): cele trei rânduri în dreapta, sub linie, fără să acopere x = 4. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 661 — Read graph: panta m cu pasul intermediar (rise / run) (Julian)
- Rândul pantei din plăcuță are acum un segment în plus: m = (y₂ − y₁)/(x₂ − x₁) = (32 − 30)/(4 − 2) = **2/2** = 1. Fiecare segment apare cu propoziția lui:
  1. numerele înlocuite;
  2. „32 − 30 = 2, 4 − 2 = 2: 2/2.”;
  3. „2 ÷ 2 = 1. So m = 1.”
  Pauze 500 / 600 / 900ms.
- Fracția intermediară lipsește doar când e deja m așa cum se scrie (o pantă-fracție ireductibilă, de exemplu 2/3). Pentru 8/1 apare „8/1 = 8”. Condiția: `mid = !(Q !== 1 && rise === P && run === Q)`.
- Verificat pe desktop 1440×900 (y = 1x + 28): rândul arată „= 32−30 / 4−2 = 2/2”, apoi „= 1”. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 662 — Grades Roadmap (branch `grades-roadmap`)
- Pagina nouă `/roadmap` (app/roadmap/page.tsx, RequireSignIn + explorer-in): `components/roadmap/GradesRoadmap.tsx` (antet cu UserBadge + LogoutButton, WelcomeGlide), `roadmapScript.ts` (scriptul machetei f113ff7b, DOM în root, curăță rAF/resize la unmount), `roadmap.css` (stilurile machetei sub `.rm`, keyframes `rm-*`).
- Sign in → `/roadmap` (prefetch); GradeChips → `/roadmap`. O temă OPEN: fade + blur 0.5 s, `sessionStorage mx-grade`, apoi `/explorer?op=…&grade=…`; MathExplorer alege op-ul din URL la montare.
- Animații variate: școlile intră din stânga / de jos / din dreapta (`--from`); clasele și temele intră pe rând dintr-o variantă din 8 (stânga, jos, dreapta, zoom-in, diagonală, sus, zoom-out, diagonală) — `VARIANTS`, `enter()` cu WAAPI.
- Telefon: fără bilă (drumul nu se desenează sub 820 px), antetul pe un rând.
- Încă de făcut (faza 2): tab-urile filtrate pe clasă, turul fără tab-urile ascunse, buton înapoi la Roadmap.

### Iterația 663 — tab-urile clasei, buton Roadmap (branch `grades-roadmap`)
- `components/roadmap/grades.ts`: GRADE_OPS (1–2 add/sub, 3–4 mult/div, 5–6 fractions, 7 probability, 8 lines), `useGrade()` (sessionStorage `mx-grade`, useSyncExternalStore), `setGrade()`.
- OperationTabs: doar tab-urile clasei (`ops`); snake/slide/tint pe indicii din `ops`; ≤3 tab-uri: nume întregi. `useSnake(…, count)`: re-măsoară la alt număr de tab-uri, merge și cu un singur tab.
- Take a Tour (general): `all` — toate cele 7 tab-uri cât rulează turul. MathExplorer: o parte care nu e a clasei (după tur / fără ?op) → op-ul din URL dacă e al clasei, altfel primul.
- `RoadmapButton` (plăcuță albastru-cer ca Log out, `.mx-roadmap`), înaintea avatarului, în ambele locuri din antet; întreabă dacă rulează ceva (logoutCtx, logoutText exportat). useHeaderLayout: cuvântul Roadmap se ascunde primul; pe telefon cu titlu lung (MULTIPLICATION) dispare și discul avatarului.
- Verificat: desktop 1440×900, tabletă 768×1024, telefon 390×844 și 844×390.

### Iterația 664 — înapoi pe Roadmap: alegerea de dinainte (branch `grades-roadmap`)
- `setGrade(g, op)` ține și tema (`mx-grade-op`); `savedChoice()`. `mountRoadmap(root, onOpen, start, lastOp)`: după intrarea școlilor (1150 ms) se alege școala, apoi clasa (1650 ms), cu animațiile lor; tema deschisă ultima are inel și eticheta LAST (`.tp.last`). Timere curățate la unmount.
- Sign in nou: șterge `mx-grade` / `mx-grade-op` (Roadmap întreg).
- WelcomeGlide pe Roadmap verificat: „Welcome, julian!” zboară în avatar. Verificat desktop 1440×900 și telefon 390×844.

### Iterația 665 — tab-uri puține la dreapta, Roadmap din tastatură (branch `grades-roadmap`)
- OperationTabs: sub 3 tab-uri, coloane de cel mult 13rem, aliniate la dreapta (un singur tab nu mai e o bară pe toată lățimea; pe telefon 2 tab-uri tot umplu rândul).
- roadmapScript: școlile, clasele, temele OPEN și firimiturile sunt butoane (role, tabIndex, aria-label, Enter / Space); temele SOON `aria-disabled`; contur `:focus-visible` în culoarea școlii.

### Iterația 666 — Slope & Lines la clasa 7 (branch `grades-roadmap`)
- Julian: Lines la clasa 7, împreună cu fracțiile. Clasa 7: Fractions (OPEN, toate operațiile, cu semne), Probability, Slope & Lines (OPEN), Proportions (SOON). Clasa 8: Equations, Pythagoras, Functions — toate SOON. GRADE_OPS 7 = fractions, probability, lines; 8 scos.

### Iterația 667 — First fractions la clasa 3 (branch `grades-roadmap`)
- Roadmap: „First fractions” OPEN la clasa 3 (1/4 + 2/4 = 3/4) → tab-ul Fractions; GRADE_OPS 3 = multiplication, division, fractions.
- `newFirstFraction()` (problem.ts): numitor comun 2…9, numărători de o cifră cu suma ≤ numitorul; useProblem îl folosește când `useGrade() === 3` (prima fracție și New Numbers). Explicația existentă: „Same denominators! Just add the numerators.” Verificat desktop și telefon.

### Iterația 668 — clasele nu mai intră peste Middle School (branch `grades-roadmap`)
- Julian: la o fereastră mai îngustă, cardurile claselor veneau peste Middle School. Cauza: textul cardurilor se rupe pe mai multe rânduri, Middle School ajungea mai jos de 372 px (la 1000 px lățime: 383). `drawRoad()`: înălțimea drumului = max(372, cel mai de jos card + 30) peste 820 px; High School ținut în drum (left ≤ W − 252). Verificat 1000×800 și 860×700. Același fix în macheta f113ff7b (v. 1797061880-a70c).

### Iterația 669 — tab-urile aplicației: conturul-șarpe și swipe în cerc (branch `grades-roadmap`)
- Julian: la schimbarea tab-ului doar marginea se mută ca un șarpe pe tab-ul nou și își schimbă culoarea, fără fundal care alunecă; pe telefon / tabletă swipe în cerc.
- OperationTabs: `runTabSnake` (site/tabSnake.ts, acum cu `sel` și `chosenAttr`) la fiecare schimbare de op (din ops-ul afișat, culorile tabEdge); `useTabSlide(…, plain)` — fără cutia care alunecă; nuanța tab-ului nou apare la sosirea conturului. `snakeWrap` pentru ocolirea capetelor. globals.css: `nav[data-snaking] path[data-u]` ascuns (ca în site.css).
- `useSwipeOps` (pointer: coarse): swipe stânga / dreapta → tab-ul următor / anterior, în cerc, doar tab-urile afișate; nu pe tamburi, grafic (svg), câmpuri, fereastra explicației, dialoguri, nici cât rulează o explicație sau un tur.
- Verificat: Chrome desktop (șarpele la mijlocul drumului), telefon 390×844 (Division → Fractions → Multiplication → Fractions).
