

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

### Iterația 670 — șarpele tab-urilor mai rapid (branch `grades-roadmap`)
- Julian: un pic mai rapid. `runTabSnake(…, ms)`: tab-urile aplicației 650 ms (erau 900), nuanța tab-ului nou tot 650 ms; pagina de start rămâne la 900 (SNAKE_MS). Măsurat în Chrome: ~0,7 s cu eliberarea conturului.

### Iterația 671 — de pe Roadmap: calea în loc de tab-uri; clasele 1–4 fără DECIMAL (branch `grades-roadmap`)
- Julian: „suntem deja pe Addition” — de pe Roadmap tema e aleasă: OperationTabs nu mai arată tab-uri (`path`), ci calea „GRADE 1 › ADDITION” (clasa în culoarea școlii, `gradeColor`, tema în culoarea ei), la dreapta; nav-ul rămâne (ține `lead`-ul de pe desktop). Altă temă: butonul Roadmap. Take a Tour: tot toate tab-urile. Fără grad: cele 7 tab-uri ca înainte. Swipe-ul: nimic de schimbat de pe Roadmap.
- ControlsColumn: clasele 1–4 → fără WHOLE | DECIMAL (`invisible desk:hidden`, ca la Fractions), o alegere DECIMAL de dinainte revine la Whole.
- Propunerea 2 (variante în interiorul unei teme ca tab-uri) — mai târziu, cu machetă.
- Verificat: Chrome desktop (Grade 1 › Addition), telefon 390×844 (Grade 3 › Multiplication), explorer fără grad: 7 tab-uri.

### Iterația 672 — șarpele tab-urilor de pe pagina de start cu ~30% mai rapid (branch `grades-roadmap`, necomis)
- `SNAKE_MS` 900 → 630 (site/tabSnake.ts). Măsurat: ~0,7 s până la eliberarea conturului (Home → What we do). Julian: fără commit deocamdată (face teste).

### Iterația 673 — butonul înapoi la clasă: „‹ 1st Grade” (branch `grades-roadmap`, necomis)
- Macheta 1230033e (varianta C, ajustată de Julian): cu o clasă aleasă, RoadmapButton e `.mx-grade-back`: „‹ 1st Grade” în culoarea școlii (is-el / is-mi / is-hi), stânga rotundă cu marginea metalică luminată, dreapta dreaptă (colțuri 3 px) cu luciu abia vizibil, lumină sus, apăsat 2 px; săgeata stroke 5, 3 px spre dreapta. 28 px desktop / tabletă, 24 px pe telefon; telefon vertical „‹ 1st” (cuvântul Grade = data-roadmap-label). Fără clasă: plăcuța Roadmap de dinainte.
- `gradeSuffix()` în grades.ts; calea din locul tab-urilor: „1ST GRADE › ADDITION”.
- Verificat: Chrome desktop (1st Grade), telefon 390×844 („‹ 7th”, rubin).
- „st” ieșea din buton în Chrome-ul lui Julian: Chrome are o mărime minimă a fontului (≈18 px), deci `font-size: 0.6em` pe <sup> era ignorat. Acum <sup> e micșorat cu `transform: translateY(-0.2em) scale(0.58)` (origin left bottom), cu `margin-right: -0.38em` pentru spațiul pe care nu-l mai ocupă. Verificat în Chrome: „st” stă în buton, aliniat cu vârful lui 1.
- Mostra 4 (Julian): 36 px înălțime pe desktop / tabletă (puțin peste discul cu J și inelul lui), 30 px pe telefon; scrisul 1rem (22 px la Julian), săgeata 18 px; st / nd / rd / th: `translateY(-0.68em) scale(0.68)` → ~1,5 px sub marginea de sus; `position: static; top: auto` (preflight-ul Tailwind punea `top: -0.5em` pe <sup>); o idee de luciu și în dreapta. Verificat în Chrome (1st Grade) și pe telefon 390×844 („‹ 2nd”).

### Iterația 674 — zecimale, fracții și numere negative pe clase (branch `grade-topics`, necomis)
- Julian (macheta 43575169): tot ce exista (WHOLE | DECIMAL, NATURAL | + / −, fracții cu semne), pus pe clasele programei. `main` = fostul `grades-roadmap` (Julian a unit și a făcut push; `main-backup` = d959cff). Branch nou `grade-topics` din `main`.
- Roadmap: clasa 4 + „Tenths & hundredths” SOON; clasa 5 „Decimals” OPEN (2.5 + 1.25); clasa 6 „Decimals” OPEN (numere mai lungi), „Negative numbers” scos de la 6; clasa 7 „Negative numbers” OPEN. `t[6]` = topic (decimals / negatives) → `onOpen(op, grade, topic)`, URL `&topic=`, `setTopic` (sessionStorage `mx-topic`), LAST după topic. Sign in șterge și `mx-topic`.
- grades.ts: GRADE_OPS 5–7 cu cele 4 operații; `Topic`, `TOPIC_OPS`, `useTopic`, `setTopic`, `allowedOps`.
- useProblem `presetTopic()`: tipurile, cifrele, zecimalele pentru operațiile temei, semnele, `randomSigns` (cel puțin un număr negativ). MathExplorer, la intrare (după primul timeout al useProblem): Decimals 5 → float, cifre 3/2, zecimale 2/1; Decimals 6 → 4/3, 3/2; Negative numbers 7 → ± cu semne aleatoare, cifre 2/2, WHOLE | DECIMAL la alegere; Fractions 7 → ± cu semne aleatoare; restul → natural.
- OperationTabs: temă cu mai multe operații → cele 4 tab-uri (șarpe, swipe), fără cale. ControlsColumn: NATURAL | + / − ascuns sub clasa 7 (forțat natural); clasele 1–4 la + − × ÷: ambele comutatoare `hidden!` (fără rând gol pe telefon).
- Verificat: Chrome desktop (5th › Decimals: 7.59 + 1.5, Multiplication 9.23 × 8.4; 7th › Negative numbers: 64 + (−47)), telefon (1st Grade fără rând gol; 7th › Fractions: −2/7 + 4/2).

### Iterația 675 — 0-urile adăugate: roșu mat punctat, 0 alb metalic (branch `grade-topics`, necomis)
- Macheta 08923abe, varianta B1: Digit `ghost` = margine punctată #b04a55, umbră difuză roșie, fundal transparent, `mx-zero-metal` (0 alb metalic închis, gradient + drop-shadow, globals.css). `ghostHighlight`: margine galbenă, mărit, 0 tot metalic. `placeholder` (înmulțire) = același ca `ghost`.
- Testing / Show me how: zeroShown (testUi), TestDemo (0 scris), TestRunning (0 tastat) — margine roșu mat + umbră, 0 metalic (`mx-zero-text`; în input culoarea #c3c9cf); căsuțele goale care așteaptă un 0 rămân cum erau (gri, pulsând).
- Verificat în Chrome: 4.08 + 1.6 → 0-ul lui N2 roșu mat; în explicație, coloana lui: margine galbenă, 0 metalic.

### Iterația 676 — Sign in / Sign up: iconițe realiste în câmpuri (branch `grade-topics`, necomis)
- Machete (fișiere PNG în chat): metalice → 4 stiluri → ca la linkuri (pastilă) → fără pastilă, 6 culori → bibliotecile Lucide / Heroicons / Phosphor / Tabler / Iconoir (npm pack) → Julian: cheia de la „Forgot your password?” și silueta, foarte realiste, cheia orizontală, −15%, fără pastilă; la hover silueta doar mai luminoasă (fără strălucire), cheia mai luminoasă cu o strălucire aurie.
- Nou `components/site/FieldIcon.tsx` (`user` | `key`, gradienți cu useId); fields.tsx: `icon` la Field și PasswordField (`.site-has-ic` → padding-left 2.85rem, punctele parolei mutate); site.css `.site-ic*` (umbră mică, brightness .9; :hover / :focus-within). Sign in: Username or email = user, Password = key; Sign up: Username = user, Password / Retype = key (Email fără iconiță).
- Verificat (panoul browserului; Chrome nu era conectat): iconițe centrate pe verticală (0 px), stânga 10–11 px, filtrele la hover / focus corecte, 1456 și 390 pe Sign in și Sign up, fără derulare laterală. Capturile paginii cu câmp de parolă sunt ascunse de browser — aspectul e cel din machetă.

### Iterația 677 — silueta din câmp: la hover doar mai închisă, clară (branch `grade-topics`, necomis)
- Julian: strălucirea la hover făcea silueta să pară blurată. site.css: `.site-ic-user` doar umbra de 1 px (fără brightness .9); la :hover / :focus-within `brightness(0.77)` (machetă: 85 / 72 / 60 → Julian 77%). Cheia neschimbată (mai luminoasă + strălucire aurie) — întrebat dacă o vrea la fel.
- Verificat (panoul browserului): filtrul normal / la focus corect.

### Iterația 678 — Sign in: „?” pe cheia de la Forgot your password; placeholder-e gri-cyan (branch `grade-topics`, necomis)
- LinkIcon `key`: același semn de întrebare ca `user` (sus-dreapta). Sign in: placeholder „Type your username…” / „Enter your password…” (PasswordField are acum `placeholder`).
- site.css `.site-input::placeholder`: #7fa3b3 (macheta: 6 culori → Julian F „gri-cyan rece”), drept (era italic #7d8a96), la focus #5f8191; `.site-pw-hidden::placeholder` cu fontul și spațierea normale (nu cele ale pătrățelelor). Se aplică tuturor câmpurilor din paginile de start (Sign up, Contact, Forgot… au aceeași culoare).
- Verificat (panoul browserului): textele, culoarea, fontul normal în câmpul parolei, „?” pe cheie. tsc + eslint 0 erori.

### Iterația 679 — Sign in: trecerea la hover gradată; spațiu înainte de „…” (branch `grade-topics`, necomis)
- Placeholder-e: „Type your username …”, „Enter your password …” (spațiu cerut de Julian).
- site.css: `.site-input` border / umbră / fundal în 0,6 s cubic-bezier(.4,0,.2,1) (era 0,25 s); `.site-ic` filtrul în 0,6 s (era 0,25 s) — silueta se închide și cheia se luminează treptat. Mostră: video mp4 (machetă) în chat.

### Iterația 680 — Sign in: hover „iese din spate / din asfalt” (necomis, de verificat de Julian)
- site.css: tranziții 1,2 s cubic-bezier(.45,0,.2,1). Sub pointer / la focus icoana crește 8% și urcă 1 px, umbra se lungește (user 0 3px 2.5px, cheie 0 3.5px 2.5px); câmpurile `.site-blue` primesc o lumină interioară (inset 0 0 18px / 22px) care crește din spate.
- Dacă Julian nu vrea: copia de dinainte e `$HOME/site.css.bak-679` (doar în sesiunea device_bash), altfel se revine manual la 0,6 s fără scale/translate/inset.

### Iterația 681 — hover-ul din 680 mai rapid; cheia nu mai sare
- Tranzițiile câmpurilor și icoanelor: 0,25 s cubic-bezier(.4,0,.2,1) (erau 1,2 s); efectul „iese din spate” rămâne.
- Cheia se aprindea instant: filtrul în repaus și cel la hover aveau liste diferite (nu se pot interpola). Acum `.site-ic-key` în repaus are aceeași listă: drop-shadow, drop-shadow transparent, brightness(.9), saturate(1).

### Iterația 682 — hover-ul câmpurilor cu 75 ms mai lent
- Tranzițiile câmpurilor și icoanelor de pe Sign in / Sign up: 0,325 s (erau 0,25 s).

### Iterația 683 — cheița în sync cu silueta
- În repaus mai deschisă: brightness(1.15) saturate(1.1), aceeași umbră. Sub pointer / la tastare se închide la brightness(.885) (= ×0.77, ca silueta), fără strălucirea aurie; umbra lungă și ridicarea rămân.

### Iterația 684 — iconițe pe taburile site-ului; Contact us în azur (necomis)
- components/site/TabIcon.tsx (nou): casă / bec (mijloc galben difuz) / busolă / plic, realiste ca FieldIcon. Argintiu (SILVER) pe taburile nealese, paleta tabului pe cel ales; SiteTabs le desenează în două straturi data-metal / data-color (tabSnake le face cross-fade ca pe cuvinte).
- Textul tabului ales: gradientul paletei iconiței (hi→l→m→l) clip pe litere, nu culoare plină.
- Contact us: culoarea tabului #66b2ff (azur deschis; era #ff3300). Plicul cu linia de lumină mai puternică.
- Distanță iconiță–text: 4 px pe desktop, 6 px pe telefon; taburile egale, conținut centrat. SiteTabs măsoară: dacă cel mai lung tab nu încape iconiță + gap + text + 2 px pe fiecare parte → nav[data-noic], iconițele dispar peste tot (390 px încap, 320 px nu).
- Pagina Contact: C = #66b2ff (titlu, hover-ul tile-urilor și al „Send us a message”, deja pe --c); plăcuțele celor 4 tile-uri în azurul lucios al plicului (.site-icon-gloss, simbol albastru închis); valorile în gri metalic deschis (.site-contact-val, era text-orange-300). Ecranul „Thank you” neschimbat.

### Iterația 685 — What we do mai blând
- Culoarea tabului și a paginii: #ec4f86 (era #ff0066); paleta becului și a textului ales huePal(338, 72) (era huePal(336)). Conturul U, titlul, marginea și fundalul cardurilor la hover urmează, prin --c / SITE_TABS. Subtraction din Explore math și GradeChips rămân #ff0066.

### Iterația 686 — What we do: #b30047 (cerut de Julian)
- SITE_TABS și C din what-we-do/page.tsx: #b30047. Paleta becului / textului ales: hi #ffd9e8, l #e8679b, m #b30047, d #6b002b, st #30000f.

### Iterația 687 — Home: titlul în cyan, tagline-ul mai mare
- .site-title: același metal lustruit, în cyan-ul tabului Home, varianta „încă o idee mai închis” (gradient #d9f4f7 #82d6df #11b0c1 | #085c67 #0896a6 #0c4550, umbre în cyan închis, glow rgba(0,204,204,.26)); era verde.
- Tagline (SiteShell): 0,93 rem semibold (era 0,8), cuvintele în gradient argintiu-cyan (.site-tagline-w), punctele = bilute lucioase de 7,5 px (.site-tagline-dot, 2,5×).

### Iterația 688 — „Math” din titlu un pic mai închis
- Jumătatea de sus a gradientului .site-title: #b6e5ea 0%, #6cc5cf 22%, #0e9cac 48% (era #d9f4f7 #82d6df #11b0c1); „Explorer” neschimbat.

### Iterația 689 — coada lui „p” din titlu mai lungă (~35%)
- components/site/TitleP.tsx (nou): „Ex<TitleP />lorer” în SiteShell. Măsoară fontul real (canvas: tija lui p și coborârea; un marker pentru linia de bază) și pune variabile --p-*; .site-title-p::after (site.css) = o bară pe tijă, suprapusă pe jumătatea ei de jos, +0,085em sub ea, cu gradientul titlului întins ×1,3 și aliniat cu al lui (spre capăt o idee mai închis). Umbrele le dă filtrul h1.

### Iterația 690 — coada lui „p” doar ~20% mai lungă
- .site-title-p::after: +0,05em sub coborâre (era 0,085em).
- Fix: coada nu se vedea — caseta h1 (line-height .95) se termina deasupra coborârilor și tăia coada lui p. .site-title: padding-bottom .3em / margin-bottom -.3em, background-size 100% calc(100% - .3em) no-repeat, background-color #0b414b (sub gradient). TitleP: --p-hh = înălțimea minus padding (și --p-oy era pierdut după un comentariu pe aceeași linie — reparat).

### Iterația 691 — coada lui „p” cu 10% mai scurtă
- .site-title-p::after: +0,028em (era 0,05em) — coada întreagă sub linia de bază ~10% mai scurtă.

### Iterația 692 — coada lui „p” încă 10% mai scurtă
- .site-title-p::after: +0,008em (era 0,028em). Aproape de coada naturală, care acum se vede întreagă (fix-ul din 690).

### Iterația 693 — „h” și „p” din titlu cu bara arcuită ușor, bară #0c9892 la bază
- components/site/TitleArc.tsx (nou): `Mat<TitleArc ch="h" arc={0.05} />` și `Ex<TitleArc ch="p" arc={0.08} ext={0.008} />lorer` în SiteShell. Litera ascunsă (păstrează spațierea) + un SVG peste ea: glifa fontului real cu partea din stânga a barei mascată, o bandă în arc ca „)” (capetele pe loc, mijlocul spre interior cu arc×lățimea barei), în gradientul titlului aliniat cu al h1 (×1,3, userSpaceOnUse); la baza barei o bară #0c9892 (sus estompată). Măsurat pe canvas pentru fontul real; umbrele vin din filtrul h1.
- Coada mai lungă a lui p (689–692) e acum în banda din SVG (ext 0.008em); regulile .site-title-p::after scoase din site.css. components/site/TitleP.tsx nu se mai folosește (n-am putut să-l șterg — ștergerea e blocată pe Mac; Julian îl poate șterge).

### Iterația 694 — bara de la baza lui „h” și „p”: #ff0066
- TitleArc CAP = #ff0066 (era #0c9892).
- (it. 694) bara plină (doar sus o idee estompată: .55 → 1 în primele 30%), ca să se vadă culoarea.

### Iterația 695 — roșul #ff0066 ca muchie 3D sub barele arcuite (nu în literă)
- Titlul: `<h1 class="site-title">` (doar position: relative) > `<span class="site-title-in">` cu metalul (gradient, clip, padding-fix, filtrul cu muchia 3D și umbrele).
- TitleArc: SVG-ul e pus prin portal în h1 (în afara filtrului lui .site-title-in), la poziția literei ascunse. Își desenează singur muchia 3D: litera de 5 ori, câte 1 px mai jos, în culorile muchiei (#0a8795 #096d78 #0b545e #0b414a #03252a), iar sub piciorul barei arcuite un dreptunghi #ff0066 de 5 px; deasupra, litera în gradient. Filtrul SVG-ului: doar haloul și umbrele moi. Bara roz din interiorul literei (693–694) scoasă.

### Iterația 696 — muchia de sub barele arcuite: #b30047, cu gradient, 4 px
- TitleArc: dreptunghiul de sub piciorul barei = 4 px (era 5; dedesubt rămâne pixelul cel mai închis al muchiei, #03252a), gradient sus→jos #ff5c93 (linia de lumină) → #e0306f → #b30047 → #5c0024.

### Iterația 697 — rotițele pe telefon: cresc 30% (nu 50%), toate se rotesc cu degetul
- DrumLayer (OperandDrum.tsx): rotița atinsă pe telefon crește la 130% (era 150%; culcat 117%, era 135%); Slope & Lines rămâne la 117% (Math.min cu `grow`).
- CountDrum: `swipe` implicit true — toate rotițele de numărat (cifrele N1/N2, fracțiile, step delay) se rotesc trăgând degetul sus/jos pe număr (înainte doar m și b la Slope & Lines).
- CountDrum `grow`: step delay (ControlsColumn și LinesBoard, grow={1.3}) crește și el 30% la atingere pe telefon, 3 s / atingere în afară, cu blocarea butoanelor (setGrown); originea la dreapta.
- Zecimalele (N1/N2 Decimals) sunt butoane − / +, nu rotițe: neschimbate. Netestat în browser (pagina cere sign-in) — Julian verifică pe telefon.

### Iterația 698 — Grades Roadmap: „1st Grade” în locul cifrei, „Explore” dedesubt
- roadmapScript.ts: stația clasei arată `${g}<sup>st/nd/rd/th</sup> Grade` (ordSuffix, gradeName) cu gradientul cifrei (.n.t 24px, sup .55em ridicat), iar eticheta de sub ea „Explore” (era „Grade N”); aria-label și calea de sus („Roadmap › School › 1st Grade”) cu numele clasei. Pe stații înguste (telefon) textul se micșorează până încape (până la 12px).

### Iterația 699 — fără fereastra de explicații pe telefon / tabletă verticală; Slope & Lines: etichete, pante, Decimal, 4 puncte (necomis)
- StepsWindow: clasa `mx-steps-learn` (doar Learning, nu în cadrul de test) ascunsă prin PageStyles.css pe `(pointer: coarse) and (max-width: 1023.98px), (pointer: coarse) and (orientation: portrait)` (NO_STEPS_QUERY / noStepsWindow în StepsWindow.tsx). Măsurătorile care citeau fereastra (useLayoutMeasures, balloonPlace, TimesTable, LinesBoard, useFractionFit) primesc 0 → tabla ia locul. HowToUse scoate `stepsStop` din tur pe aceste ecrane. Verificat: 375×812 tactil — ascunsă; desktop — rămâne.
- LinesBoard, Read graph mărit (zoomable: Read și telefon): etichetele (coordonatele, run, rise, punctul de verificare) nu mai stau orbește la locuri fixe — `zPos`: fiecare încearcă locul ei, apoi deasupra punctului, apoi dedesubt, apoi la stânga; ocolesc punctele și numerele axelor; calculate toate odată (nu sar când apare următoarea).
- Demonstrația pantei: liniile rămân (m1, apoi m1+m2, apoi toate trei), fiecare crește din b (growIn, 900 ms), nuanțe #0891b2 → #22d3ee → #a5f3fc (mai deschis = mai abruptă), eticheta „m = N” exactă (fără numerele intermediare de la rotire — glitch-ul), dispar toate la final. Verificat în panou (m = 6, 12, 18).
- Read graph: pantele implicit doar întregi (READ_SLOPES); comutator nou „Decimal” sub Bigger numbers (BigSwitch cu `label`) → READ_SLOPES_FRAC (1/4 1/3 1/2 2/3 3/4 3/2 5/2), afișate ca fracții. useProblem fracSlopes / chooseFracSlopes, registry fracSlopes / onFracSlopes, LinesBoard dec / onDec (linia nouă desenată ca la Bigger numbers).
- Draw line: scara are până la 4 trepte (era 3).

### Iterația 700 — Roadmap: școala aleasă rămâne, celelalte în fundal; „‹ All schools” (necomis)
- roadmapScript.ts pickSchool: școlile nealese primesc `.away`. Telefon (≤820px, școlile una sub alta): se estompează, se încețoșează și se strâng (WAAPI 620 ms: opacitate → 0, blur, apoi înălțimea și golul spre 0), apoi `.gone` (display none); clasele intră după 560 ms, direct sub școala aleasă, fără derulare. Desktop / tabletă lată: `.away` = filter opacity(.32) blur(1.5px) grayscale, scale .94, rămân pe loc și apăsabile (hover le readuce).
- Butonul „‹ All schools” (.rm-back) la începutul rândului cu calea (crumbs.prepend în renderCrumbs), vizibil doar cu o școală aleasă (.rm.rm-picked); reset() aduce înapoi cele trei (intrarea lor) și redesenează drumul. Clasele fiecărei școli intră în felul ei (SCHOOL_ENTER: el din stânga, mi de jos, hi din dreapta).
- .crumbs min-height 32px (butonul nu mișcă pagina). Verificat: desktop (Middle aleasă), 375×812 (Middle, apoi înapoi, apoi High: clasele la 22px sub școală, scrollY 0, fără derulare orizontală).
