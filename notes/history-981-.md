# Journal, iterations 981– (moved from NOTES-CLAUDE.md as they leave the last 15 — unchanged)

### 981 — Learn/Explain/Explore: după ce panoul s-a așezat, derulare lentă până la butonul Start + un puls
- `GradeChips.tsx` `revealStart(panel)`: apelat când jumătățile pleacă (panoul întreg). Așteaptă 300 ms, apoi derulează lin (1,4 s, ease in-out) zona care se derulează din panou (`.overflow-y-auto`) și, dacă trebuie, pagina, până când butonul Start (`.site-start` fără tabindex −1) se vede întreg (12 px sub el în panou, 20 px față de ecran). La final butonul pulsează o dată (`site.css` `.site-start-pulse`: scale 1.08 + aură în culoarea lui, 0,9 s).
- Nimic dacă butonul se vede deja (desktop: nicio derulare, niciun puls). O atingere / rotiță / tastă / click în timpul așteptării sau al derulării oprește tot (control predat utilizatorului).
- Verificat 375×812: Learn derulează până la buton (jos la 783 din 812) și pulsează; întrerupt cu rotița în mijlocul derulării → se oprește, fără puls; desktop: nimic.

### 982 — Fundalul ferestrei Learning/Lessons/Testing: Aurora sus + ocean adânc difuz jos-dreapta; fix rândul 2 al taburilor Volume
- Machetă aleasă de Julian: „C+D — mai difuz, mai închis”. `app/globals.css` `.explorer-panel-bg` pe `[data-panel]` din `MathExplorer.tsx` (fereastra care ține tot, toate modurile; înlocuiește `bg-linear-to-br from-[#191a23]…`): teal sus-stânga (0.09), violet sus-dreapta (0.08), ocean `rgba(9,32,62,.5)` din colțul jos-dreapta (elipsă 120%×95%, difuz), peste gradientul vechi 135° #191a23→#111219. Fără `background-attachment: fixed` (telefoanele repictează la derulare). Tablele/figurile/textele stau pe cardurile lor, neatinse.
- Fix 980: pe telefon, când și Cube cade pe rândul 2 (cutia încă îngustă la încărcare), eticheta „Ex. n of 6” îl acoperea — acum tot rândul 2 (`row2`, măsurat) coboară când eticheta cade peste oricare tab din el. Verificat 375×812: niciun tab sub eticheta tabului ales, la toate 5.

### 983 — Butonul Start: fără flash înainte de puls; puls ~12% lin înainte și înapoi, aură mai discretă
- Cauza probabilă a flash-ului (Julian, telefon): la pornirea pulsului butonul devenea strat nou (scale) și `box-shadow` animat îl repicta la fiecare cadru — telefonul îl desena din nou exact atunci.
- `site.css`: aura e acum un `::after` separat cu umbra fixă (10px, 45%), care doar își schimbă opacitatea; butonul crește 1 → 1.12 → 1 (ease in-out, 1,2 s, înapoi la fel). `.site-start-prep` (will-change pe buton și pe aură) se pune la începutul derulării, deci straturile există înainte de puls; se scoate la final sau la întrerupere (`GradeChips.tsx` `revealStart`).
- Verificat 375×812: prep în timpul derulării, puls 1,2 s, apoi curat; la jumătate butonul e cu 12% mai mare, cu o aură moale.

### 984 — Pulsul butonului Start: ~10%, aceeași creștere în pixeli la toate trei
- Julian: flash-ul a dispărut (983 bun), creșterea prea mare. `site.css` `siteStartPulse` scale → `var(--pulse-s, 1.1)`; `GradeChips.tsx` `revealStart` setează `--pulse-s` pe buton = 1 + 10% din lățimea medie a celor trei butoane Start / lățimea lui → Start learning / explaining / exploring cresc toate cu același număr de pixeli. Aura neschimbată.
- Verificat 375×812: learning 113 px → ×1.1074, explaining 129 px → ×1.0941, exploring 122 px → ×1.0995 — toate +12,1 px.

### 985 — Volume pe telefon: sliderele X/Y/Z distanțate egal, ținte mai mari pentru deget
- `VolSpin.tsx` (`VolSpinControls`, nu și pe cardul lat): fiecare slider are 32 px zonă de atingere (`h-8`; bara și bulina arată la fel), `gap-y-0.5` între rânduri, `gap-[10px]` sub ele; `VolumeBoard.tsx`: învelișul controalelor pe telefon `marginTop: -10`.
- Rezultat măsurat 375×812 (Cylinder și Pyramid): text → X 18 px, X → Y 18, Y → Z 18, Z → butoane 18 (înainte: 24 / 4 / 4 / 8); un rând nou la fiecare 34 px (era 20).

### 986 — Learning: butonul All steps și fereastra „Ready to explain…” scoase
- Decizia lui Julian (de acord): balonul cu voce/text + « » spun și reiau fiecare pas; fereastra nu mai aducea nimic, iar pe telefon/tabletă verticală nici nu exista.
- `MathExplorer.tsx`: fără `AllStepsButton` (prop `extra` al ActionButtons) și fără `<StepsWindow>` în Learning; scoase și starea `tourSteps` (evenimentul `mx-tour-steps`). `useStepsWindow` rămâne (fereastra mereu închisă → aceeași așezare a tablei ca înainte). `components/explorer/AllStepsButton.tsx` șters; `PageStyles.css`: toate regulile `.mx-allsteps` + `@keyframes allStepsGlow` scoase. Testing (TestWindow / StepsWindow în cadrul testului) neatins.
- Efect vizibil: pe desktop, fără All steps, Explain / New Numbers / Stop încap pe rândul titlului (nu mai cad în coloana din stânga). Verificat: Volume și Equations, explicație completă fără erori noi.
- Urmează (it. 987, după machetă): buton „Summary” în ultimul balon („Done!…”).

### 987 — Learning: butonul Summary în ultimul balon („Done!…”)
- Machetă aprobată (butonul cel mai stins: cyan închis, margini estompate). Doar în Learning; nu în Testing; fără copiere/export (fără tablă, textul n-ar avea context).
- `ExplainBalloon.tsx`: prop `steps` (din `MathExplorer`, `x.steps`; nu în tur); când balonul spune „Done…” → componenta `Summary`: buton `.mx-summary-btn` + listă `.mx-summary` (pași numerotați, „Step N:” scos, rezultatul cu ✓ auriu), se deschide lin (grid-rows 0fr→1fr), max `min(14rem, 40vh)` cu derulare; deschis, balonul se lărgește (`:has(.mx-summary.is-open)` width auto, max 26rem). Stiluri în `PageStyles.css`.
- Ca butonul să poată fi apăsat, balonul „Done!” NU mai dispare la finalul explicației în Learning: `explain.ts` `explainKeepDone` / `explainHoldsDone`, `useExplanation` `end()` nu mai apelează `explainFadeAway` când îl ține; turul îl lasă să plece ca înainte (`MathExplorer`: `explainKeepDone(!tour)`). Îl închid New Numbers / Stop / Explain / alt tab (`explainClear` din `resetResult`).
- Verificat desktop (Equations): balonul rămâne cu Summary, lista are toți cei 7 pași, se lărgește la 416 px; New Numbers îl închide. Netestat pe telefon (explicație lungă, ~85 s fără voce).

### 988 — Roadmap: click pe școala aleasă, cu o clasă deschisă → înapoi la toate clasele școlii
- `roadmapScript.ts`: cardul școlii alese răspunde la click când e deschisă una din clasele ei (`school !== s.id || grade` → `pickSchool(s.id)`, aceeași funcție și aceeași animație ca „‹ All grades”); fără clasă deschisă, click-ul pe școala curentă tot nu face nimic. Breadcrumb-ul neschimbat. `renderCrumbs` pune `.rm-graded` pe rădăcină; `roadmap.css`: atunci cardul ales are cursor de mână, mai luminos sub pointer, mai închis apăsat.
- Verificat desktop (Elementary → 4th → click pe Elementary: 4 lecții → 0, breadcrumb „Roadmap / Elementary School”, al doilea click nu face nimic), telefon 375×812 (Elementary/4th) și tabletă 768×1024 (Middle/7th): la fel, fără overflow.

### 989 — ⚠ VERY IMPORTANT (reper R12) — PDF-uri exportate (lecții și teste): ștampila contului pe fiecare pagină + cod de export + QR
- Decizia lui Julian (marketing/copyright): descurajare, nu lacăt. Pe fiecare pagină, jos: „Math Explorer · Prepared for <Nume> · e-mail mascat”, „Exported 21 Dec 2026, 17:22:08 CST · Export MX-XXXX-XXXX”, „© … for the personal use of this account only · Page n of N”, și un cod QR „Please visit us” spre site.
- E-mail mascat: doar prima și ultima literă din nume; domeniul furnizorilor mari rămâne (gmail.com, outlook.com…, listă `BIG`), un domeniu propriu e ascuns, rămâne doar terminația (`j•••n@•••.ro`). Ora în 24h cu secunde, fusul dispozitivului (Intl, `timeZoneName: 'short'` → CST/CDT, EST, PST…; în afara SUA de obicei GMT+2).
- `lib/exportStamp.ts` (nou): `maskEmail`, `makeStamp` (codul: FNV din cont+moment + 32 biți aleatori, litere fără confuzii), `logExport` — DEOCAMDATĂ în localStorage (`math-explorer-exports`, ultimele 500): nu există server (GitHub Pages); la mutarea conturilor pe un serviciu real se schimbă doar interiorul lui `logExport`. `SITE_URL` = https://julian-nec-ui.github.io/math-explorer/ (de schimbat odată cu domeniul). `siteQr()` → path SVG.
- `lib/vendor/qrcode.js` (+ `.d.ts`): qrcode-generator 1.4.4 (Kazuhiko Arase, MIT) inclus direct — `pnpm add` din VM dă eroare (pnpm-workspace) și n-am vrut să ating lockfile-ul.
- `components/testing/pdf/PdfStamp.tsx` (nou) `PdfStampFoot` înlocuiește subsolul în `ExportPdf.tsx` (lecții) și `TestPdf.tsx` (teste); `FOOT` = `STAMP_FOOT` 66 (era 28; paginile au 38 px mai puțin conținut). Ștampila se face la apăsarea Export PDF (paginile re-randate cu ea), apoi `logExport`. `lib/accounts.ts`: `accountOf`.
- Verificat (descărcarea oprită în test): export „Volume · All lessons” pe desktop (36 pag.), telefon 375×812 (36 pag., fereastra încape) și tabletă 768×1024 (34 pag.) — pe toate paginile ștampila, un singur cod per export, QR; fără overflow. Exportul testelor: același cod (PdfStampFoot), netestat cap-coadă (cere un test parcurs).

### 990 — Export PDF (lecții și teste): în timpul exportului doar Cancel e activ, și întreabă „Do you really want to cancel this export?”
- `ExportPdf.tsx` / `TestPdf.tsx`: Colour/Grey și Export PDF erau deja dezactivate în timpul exportului; acum se și văd stinse (`globals.css` `.mx-cg-key:disabled` opacity .45 + grayscale). Cancel, ✕, Esc și click în afară, în timpul exportului → `tryClose` → `TestDialog` standard (`cancel-export`, Yes/No, „The PDF is not saved yet: the pages made so far will be lost.”). Yes: `stop.current = true` + închide; No: exportul continuă. Fără export: se închid direct, ca înainte.
- Dacă exportul se termină cât timp întrebarea e deschisă, fișierul NU se salvează până la răspuns (`while (askRef.current)` înainte de descărcare): Yes → nimic salvat, No → salvat.
- Verificat (descărcarea interceptată): desktop — butoane [Colour off, Grey off, Cancel on, Exporting… off], Cancel și Esc deschid întrebarea, No continuă, Yes închide fără fișier; exportul terminat în timpul întrebării: 0 fișiere până la răspuns, Yes → 0, No → 1 + „Done”. Telefon 375×812: întrebarea încape (337 px).

### 991 — PDF: subsol refăcut, fără suprapuneri, „Its area is ?π” pe un rând, bara de progres cu „glonț”
- `PdfStamp.tsx`: linie proprie deasupra subsolului (1.5 px, 3 px mai lată decât conținutul pe fiecare parte, `STAMP_LINE` 14), nu mai trece prin QR; trei rânduri: „Math Explorer · Prepared for … · e-mail”, „Exported on … · Export ID: MX-…”, „Copyright © Math Explorer <an> — for the personal use of this account only.”; dreapta: „Please visit us” (7.5 px) deasupra QR-ului (51 px, +15%), „Page n of N” sub QR. `FOOT` = `STAMP_FOOT` 84 + `STAMP_LINE`.
- Suprapuneri (Julian, telefon: ultimul card intra peste subsol): `SLACK` 16 px rezervă la paginare + verificare după desenare (`pageOver` în `ExportPdf.tsx`, folosit și în `TestPdf.tsx`): dacă un card trece de subsol, rezerva crește cu cât a depășit + 8 și paginile se refac. Măsurat 375×812: cel puțin 34 px între ultimul card și linia subsolului (înainte 0).
- `pdfDemo.tsx` `TryProbCard`: partea evidențiată a întrebării (`[data-ask]`) nu se mai rupe („Its area is ?π”), iar „Answer: [casetă]” vine în continuarea textului, pe același rând când are loc.
- `PdfProgress.tsx` (nou, machetă aprobată — prima variantă): la fiecare pagină gata, un glonț luminos pleacă din stânga până la noul capăt (380 ms), flash unde aterizează, bara colorată până acolo, apoi liniște; dacă pagina următoare vine înainte să aterizeze, culoarea precedentă e pusă imediat. Scoase sclipirea și pulsul infinite (`globals.css` `.mx-pdf-fill`, `.mx-pdf-bullet`, `.mx-pdf-flash`). Netestat vizual (panoul de browser e ascuns, animațiile nu rulează acolo).

### 992 — Volume / baze piramidă: caruselul se poartă ca cel de la Explore math
- Julian: același comportament ca Explore math (pe care NU îl atingem — readus imediat după o schimbare din neînțelegere): ‹ baza anterioară (cardurile se mută spre dreapta), › următoarea; rândul are două capete (fără rotire la infinit), la fiecare capăt săgeata e gri; arcul, tragerea cardurilor cu degetul/mouse-ul și glisarea cu două degete pe trackpad rămân.
- `PyrCarousel.tsx`: săgețile (roșii, stilul Volume) mutate SUB carduri, ca la Explore: ◀ bulinuțe ▶; bulinuțele (aurie + lungă = baza aleasă) se apasă sau se trag (degetul/mouse-ul peste ele alege baza de sub el); `go` limitat la 0…n−1, offset fără înfășurare, tragerea cardurilor cu „elastic” de 0,3 card la capete; setPointerCapture în try/catch.
- Verificat: desktop — la Square ‹ gri, › → Rectangle (cardurile spre stânga), trasul peste bulinuțe până la capăt → Hexagon cu › gri; telefon 375×812 — rândul ◀ ●●▬●●●● ▶ sub carduri, fără overflow.

### 993 — Volume / piramide: liniile din interior (h, R, e, r, s) pe toate cele 7 baze + triunghiul care „iese” la formula lui
- Julian (machete v1…v6 în chat, alese de el bază cu bază): fiecare piramidă apare întâi rotită astfel încât liniile să nu se suprapună; h (violet) punctată, R (portocaliu, O → colț) și muchia e peste el, r (verde, O ⟂ latură, piciorul M) și apotema s peste el; e și s pline pe o față văzută, punctate în spate; unghiuri drepte în O și M; linii mai subțiri (muchii 1.4, e 1.7, s 1.5, punctate 1.4, diagonale 1); diagonalele/razele bazei gri: pătrat/dreptunghi/romb ambele diagonale, paralelogram niciuna, pentagon niciuna, triunghi fără raza spre unghiul cel mai ascuțit, hexagon fără jumătatea de diagonală spre stânga; etichetele își caută singure locul cel mai liber lângă linia lor (numerele bazei primele, suprapunerea a două cuvinte penalizată de 3×).
- `pyrBases.ts`: `view` per bază (ax/ay din machete, rho = înălțimea desenată / raza bazei, fi = latura lui M, vi = colțul lui R, extra), `pyrRad` (V, M, R², r² reale), `pyrSide`; pentagon/hexagon: latura se cheamă acum „a” (s = apotema).
- `VolSpin.tsx`: `turnStart(t, pb)` (vederea bazei), `dims(…, pb)` (înălțimea după rho; și volPlay o folosește), baza desenată mereu în forma de la a = 6 (pe care s-au ales vederile), crescută la a-ul exemplului (numerele rămân cele reale); ramură nouă de desen pentru piramida cu bază (fără pb — testele — rămâne desenul vechi); `anchors` = unde sunt T, O, V, M pe ecran.
- `TriFly.tsx` (nou): triunghiul (h, R, e) / (h, r, s) zboară lent (1,5 s) din piramidă la linia lui de formulă (o iconiță cu triunghiul la începutul liniei, aterizează puțin mai mare), linia se luminează cât vorbește vocea, apoi se întoarce (1,5 s); stă pe loc la Pauză, sare la « / »; desenat fixed peste pagină, recitește capetele la fiecare cadru (pagina se poate derula, piramida se poate roti).
- `VolumeBoard.tsx`: liniile Pythagoras pentru toate bazele (R / r: Pitagora în bază când e exact, „≈” altfel; hexagon R = latura, r² = a² − (a/2)²; e² = h² + R², s² = h² + r², apoi rădăcina); apăsat pe o linie cu triunghi (de mână) → zborul; Explain to Me la piramidă, după volum: R, e (triunghiul iese la formulă), r, s (la fel), apoi Done.
- Verificat: desktop (toate 7 baze, zborul la „Edge e”), telefon 375×812 (Explain: triunghiul ajunge la linia lui, ține pe Pauză), landscape 844×390 (etichetele nu se mai suprapun), tabletă 768×1024; tsc + eslint curate. De văzut pe telefon real: zborul în landscape și cu vocea Heart.

### 994 — Volume: triunghiul care „iese” la formula lui și la cilindru, con, sferă, cub
- Julian: „la fel pentru toate”. Cilindru și con: h – r – D (unghiul drept în centrul bazei); sferă: r – r – D; cub: a – a – d (jos), apoi a – d – D (în picioare). Fiecare linie Pythagoras are iconița ei cu triunghiul; apăsată (de mână) → triunghiul vine la ea și se întoarce.
- Explain to Me: după volum, la cilindru/con/sferă figura 3D revine (`St.py`, VolSpin în loc de VolFig, cu „rise”), D desenat când e numit, apoi triunghiul la formulă cât spune vocea; la cub d, apoi D. Liniile triunghiurilor din VolSpin ascultă acum de `show` (h, r, D).
- `TriFly.tsx`: general — `TriSpec` (kind, catetele reale, nume și culori pe laturi); `TriAnchors.tris` (fiecare figură își dă triunghiurile); `roomUnder`: pe telefon, înainte de zbor, pagina urcă dacă linia ar fi sub balon (balonul e ținut pe ecran și ar fi acoperit-o); balonul ancorat de linia respectivă.
- Verificat: desktop (cilindru, cub d și D), telefon 375×812 (Explain cilindru: linia deasupra balonului, triunghiul la ea), landscape 844×390 (Explain cub: triunghiul la linie; figura însă iese din ecran — ecranul e prea scund pentru figură + linie + balon; de discutat un aranjament pe două coloane în Explain pe landscape), tabletă (by-hand); tsc + eslint curate.

### 995 — Volume pe telefon landscape, Explain to Me: figura în stânga (rămâne pe ecran), formulele în dreapta
- Julian (propunerea mea din 994): ecranul scund nu încăpea figura + linia + balonul; acum `side = low && run`: grila pe două coloane (0.8fr / 1.2fr, items-start), coloana figurii `position: sticky; top: 8px` — la derularea paginii spre o linie de jos figura rămâne în vedere și triunghiul se vede plecând din ea.
- Verificat: 844×390, Explain la cub — cubul în stânga, triunghiul a – a – d ajunge la „Bottom diagonal” din dreapta, balonul sub linie; restul layout-urilor neschimbate.

### 996 — Voce: „Getting the voice ready” pe un rând; butoanele balonului teșite; balonul pliabil; triunghiuri mai mari; subsol PDF; Build it de la start cu numerele bazei; How to use Volume detaliat
- `VoiceControls.tsx` `VoiceWaitNote`: fără cutie (doar spinner + text, halou închis), un rând (`whitespace-nowrap`), 1rem. `VoiceOnly`: Pause / Resume / Say it again = `.mx-vbtn` (PageStyles.css: metalul lui Summary — margini închise, benzi luminate pe laterale, lumină sus; 2rem, 0.92rem; Pause chihlimbar, Resume verde, Say it again violet cu săgeată rotundă „again”); `.mx-summary-btn` aceeași înălțime/mărime.
- `ExplainBalloon.tsx`: buton de pliere (triunghi în inel) pe colțul stânga-sus al balonului, jumătate în afară (peste niciun cuvânt); pliat = cip mic: difuzorul care se mișcă cu vocea + triunghiul care îl redeschide; ținut minte (`math-explorer-balloon-mini`); niciodată pliat când balonul trebuie să spună ceva (away / voce+text oprite).
- `TriFly.tsx`: triunghiul aterizează mare (~92 × 66 px), spre stânga liniei; etichete 14 px.
- `PdfStamp.tsx`: „Visit at” deasupra QR; „Page n of N” lângă QR la jumătatea înălțimii (nu sub el, lângă marginea paginii); numărul paginii singur, la mijloc, sub linie.
- `volPlay.tsx`: Build it întâi aduce corpul la poziția de start (`onHome` din VolumeBoard, 0,7 s) și construiește văzut de acolo; pasul cu baza desenează numerele când vocea le spune (cuvântul vocii `w`, sau ghicit din timp): rombul — diagonala d₁ apoi d₂ cu valorile pe figură; celelalte baze — latura numită (a = …, b = …) îngroșată + valoarea; `BFrame.labels` (VolSpin le desenează).
- `tours/voStops.ts`: How to use la Volume refăcut pas cu pas, fiecare control apăsat când e numit: cele 5 taburi (Cone, apoi Pyramid), caruselul bazelor (săgeți, buline, Rectangle → Rhombus → înapoi), trasul corpului, sliderele X / Y / Z mișcate, From the top / From the side / Back to the start / Spin slowly + Stop / Spin around X, formulele și linia cu triunghi apăsată (triunghiul iese), How it is built (Raise the sides → Build it, până la capăt), Step delay, Explain to Me (piramida, cu triunghiurile; până la 5 min), New Numbers.
- Verificat: tsc + eslint curate. În browser: verificat în it. 997 (How to use: toate 10 opririle).

### 997 — Volume: mâna cu bagheta care arată cuvântul rostit; cutia vocii pliabilă și mutabilă (în locul balonului care umbla); fracții
- Doar pe table care cer asta (`data-say-wand` pe rădăcină, `data-wand-zone="lines"|"figure"`) — azi numai Volume. Celelalte lecții: balonul ca înainte. Balonul turului How to use (`say.free`) rămâne lângă buton.
- `explorer/WandPointer.tsx` (mâna SVG: baghetă neagră metalizată cu caneluri drepte, vârf argintiu + punct alb; lumina sub cuvânt) + `explorer/wandWords.ts` (cuvântul rostit → token scris; recăutat la 0,3 s până apare eticheta). Culorile vârfului au sens fix: argintiu explică, violet figura, turcoaz Pitagora, auriu rezultatul (`data-wand-result` = `Ok`). După rezultat mâna se retrage (2,5 s), lumina rămâne.
- `explorer/VoiceDock.tsx`: fix în colțul dreapta-jos (telefon culcat: stânga-jos, sub butoane), tras cu degetul / mouse-ul (> 6 px = tras, nu click), ține minte locul (`math-explorer-voice-dock`); pe telefon pagina primește loc dedesubt. Rândul 1 Pause (chihlimbar mai deschis) + Say it again; rândul 2 Summary (stins până la „Done!”) + difuzor, Aa, voci. Pliată: doar difuzorul, triunghiul pe colț.
- `TriFly.tsx`: locul triunghiului din rând crește la 92 × 66 când aterizează (nu mai acoperă formulele).
- Fracții: B la romb / triunghi (`over`), Summary (`fracLine` în `math/inlineFrac.tsx`).
- `tours/voStops.ts` carusel = `[data-vo-bases]`; `balloonText` citește și `[data-said-text]` (cutia cu cuvintele ascunse).
- Verificat: tsc, eslint (doar avertismente vechi); desktop, tabletă, telefon în ambele poziții; How to use cap-coadă pe desktop. Neverificat: PDF-ul (descarcă un fișier).
Flicker fix (Julian: the window shook up and down): the dock had the balloon's `boxRef`, so the balloon's page-scrolling acted on a fixed box, against the wand's — it has its own `dockBox`. And the wand does not scroll while a triangle is out / about to fly (`data-tri-fly`, `body[data-page-held]`). Measured: 375×812 only downward; 844×390 one move down for the landed triangle, back once after it leaves.

### 998 — the pointing hand moves smoothly
Julian: the hand trembled; wants smooth motion and a smooth stop. Causes in `WandPointer`: the 'tap' replayed at every small shift, a CSS transition restarted by every new spot, a lost text node sent it to the line's start. Now one rAF critically damped spring (behind a sliding aim) moves hand and light, follows the board's scrolling at once, the tap is gone, a lost word is found again by its text, mirroring has a margin.

### 999 — Sign in on a phone held upright: no jump when the keyboard comes or goes
`components/site/useSmoothKeyboard.ts` (SiteShell, every `.site-card` field): a tap focuses the field itself — for that instant moved 2000px up, so the browser finds nothing to jump to —, then the page glides (0.52 s) the card up under the tabs; leaving, it glides back. Body padding gives the room. Emulated 375×812 only (no keyboard there): to confirm on the real phone.

### 1000 — Say it again: Summary is away until it has been said
Julian: pressing Say it again, Summary disappears and comes back when the replay ends (`voiceDone` in voice.ts; `Summary away` in ExplainBalloon — invisible, its place kept, the list closed).

### 1001 — Sign in, phone upright: no flash when a field is tapped; the group glides to the middle and stays
- Cause of the flash: `interactiveWidget: resizes-content` (app/layout.tsx, needed by the tests) shrank the page under the keyboard — the emblem is sized in vh, so it shrank at once, and the low page could count as landscape. `app/(site)/layout.tsx` has its own viewport: `resizes-visual`. Do not put it back.
- `useSmoothKeyboard.ts` rewritten: glide first, focus after (Android; iOS focuses inside the tap), so the browser never scrolls by itself. Title + fields + button centred between the tabs and the keyboard (45% of the screen until measured), same place from any scroll and for either field; no move between fields; back when the keyboard goes. Late frames slow the glide, never a jump. Room = padding on `.site-bg` with its background size held.
- 999's faults: the target differed for the password, room was on <body> (black strip). Checked 375×812 emulated (no keyboard there); real phone to confirm.

### 1002 — Voice: formulas said properly
"pi times r squared times h", a third power "to the power of 3" (`spokenMath` in voice.ts; `·` between terms = "times"); Volume's cylinder / cone lines write r² instead of r · r.
Agreed in chat mock-ups, NOT yet in the app (waiting for his go): center points highlighted, then h / r drawn; Say it again restarts the whole explanation with the same numbers; the Pythagoras triangle flies down large beside its line and stays; voice box narrower, buttons left (Pause, Say it again, Stop; Summary, speaker, Aa, voices); Explain turns voice AND text on (Aa closes the text); box folded + text on → captions above it.

### 1003 — Volume explanation: the package agreed in the mock-ups
- Explain to Me (every lesson, useExplanation `begin`): voice on AND words on; Aa hides the words. Say it again in the wand's voice box restarts the whole explanation, same numbers (`mx-say-restart`: voice on, words as left); Stop there too (`mx-say-stop`).
- Voice box: narrower; Pause, Say it again, Stop on the left; Summary (place kept), speaker, Aa, voices under them; wide screen: inside the board's bottom-right corner. Said word: gold + underline. Folded with words on: the sentence being said stands above it (`data-caption`).
- Before each line is drawn its two ends light up in gold, centres with crossing diameters (`marksOf`, `show['@h']`).
- Pythagoras: the triangle lights up on the shape, leaves a teal dashed outline, flies to its line and stays big with its values (`TriBig`, `flyTri(stay)`); h blue, r yellow, D green (pyramids keep their colours).
- Traps: flyTri hides the slot while flying — reset its opacity also when it stays; `data-wand-skip` keeps the wand off the big triangle's words.
- Checked in the built-in pane: desktop, tablet, phone upright and sideways. Not heard: the audio. Not tried: a real phone.

### 1004 — Voice box: yellow marker on the said words; no text when folded
Said words get a yellow background that stays, an orange line only under the current one. Folded: voice only, the small speaker chip as before — the floating sentence above it (1003) is removed.

### 1005 — Voice box: engraved letters, no background
Not yet said grey, said gold (stays), the word being said white-grey metal; no marker, no underline.

### 1006 — Voice box: the current word is cyan
Replaces the white-grey metal of 1005 (its dark band read as a line). Said words stay gold, the rest grey.

### 1007 — Voice box on a portrait phone keeps its width (Julian's decision, no code change)
Open, it already drags: up and down freely, sideways only ~26 px at 375 px wide (321 px box). Julian saw a 240 px
mock-up and keeps the wider one: shorter and more useful. Folded, it is small and goes anywhere.

### 1008 — Portrait scroll bar: dark steel, fine square holes, 40% shorter
PageScrollHint: darker metal gradient, chequered 2 px square holes (only on the wide bar), thumb = 0.6 of the page's
true share (min 32 px).

### 1009 — Voice box drag on a portrait phone: not stuck, the page stays put
The stuck box: after "Done" a Step controls bar below the screen made `floor` negative / huge. Now a box placed by
hand goes anywhere (floor 6), over the bars; only on-screen bars count otherwise. While carried: no padding change,
no wand scroll, touchmove prevented; a placed box never makes the page scroll. z 61, above the scroll bar.
Sideways stays ~26 px at 375 px (width kept, see 1007).

### 1010 — Volume on a portrait phone: nothing hidden while it is explained
Found by recording all 5 shapes at 375 px. Fixed: new lines stood under the voice box (useScrollFollow counts the box as
the screen's foot, never pushing the figure's top out); the triangle left the screen at take-off (it glows first, then
the page moves in step with it: roomUnder `ms` / glidePage, `lift`); a second line (cube D, pyramid r, s) was drawn with
the figure off the screen (`showFig` in drawSoon, page held by body.dataset.pageHeld until its triangle flies); at the
end the box climbed over the last lines (upright: it stays down, the page goes to its end when Prev / Next come); a label
cut at the figure's edge (`inX` in VolSpin); the flying triangle's words flashed in the screen's corner.

### 1011 — Volume on a desktop: the box off the last lines; the pyramid no longer shakes
VoiceDock `left`: once a written line reaches the box in the board's right corner, it goes to the left corner, once, and
stays. The pyramid's board flipped 934 / 689 px at every frame: its scroll bar changed the width, so mem's height no longer
applied; `sameW` (VolumeBoard) allows 20 px. Label clamp of 1010 only under 768 px.

### 1012 — Home, phone upright: the dark band as Learn's / Explore's halves met — the page ran out of picture memory
MEASURED at last (see R1's addition). Chrome on Android gives a page 256 MB for its layers' tiles, whatever the phone; the
emblem alone took five screen-sized layers. Now: rad, cube, sphere, pyramid each an svg cut to its own box (MathLogo CROP,
`--fade`), and on an upright phone the fading edge is inside each layer (`.site-logo-flat`, `.site-ring-layer > svg`), not
over the turning ring (that needed one more layer). Visible tiles 154 → 118 MB (at 3.5×). Looks the same; the panels'
animation (GradeChips) untouched. Julian, same evening: the glitch seems gone.

### 1013 — Volume, Explain to Me: word by word with the voice; π's value; ends, right angle, clean dashes; the box
- `explorer/wordCues.ts` (new): `runCues(text, [[word, act], …])` — a board acts when the voice reaches the WORD, never after
  milliseconds; VolumeBoard `tell(text, cues)` / `draw(line, start, go, end)`. Sentences say where a line starts, goes, ends.
  voice.ts: words weighed as spoken ("24π", "r²", "75.36"), pinned to the sound's real start, end and pauses (`soundOf`).
  "d₁" is said "d 1" (the natural voice failed on it and the browser's took over). Measured: 0–1 word behind.
- First the shape's own line is read, the wand on every word (`aloud` in wandWords); then the explanation.
- π: 24π ≈ 24 · 3.14 = 75.36 (`piEnd`, `piSay`), two decimals; computed WITH 3.14, so the child gets the same number.
- Wand's light on the whole term (`termOf`: 24π, r², fraction + π, root; a shape's whole label). `data-wand-op` / `-unit`.
- Figure: ends stay as small gold dots (`marksOf` 3; `dots` at rest), right angle bigger and coral (`RIGHT`), nothing behind a
  dashed line (butt caps, no second outline, no edge under it). Pythagoras triangle: sharp bands (`bands`), no glow.
- Box: words on the full width, height grows softly (`DockWords`), round buttons equidistant, last one under Stop's end.
  Phone upright: Pause / Prev / Next half-way between the red edge and the page's end (PlayerBar `useUnderCard`).

### 1014 — ⚠ (R15) Volume: our scroll bar is the only one, on every screen; its thumb 15% shorter
- `PageScrollHint` now on computer too: it follows the board's window (`.steps-scroll[data-enter="f"]`) or the page,
  whichever scrolls; shows on scroll, touch or mouse near the right edge; stays under a resting mouse.
- The browser's own bar is hidden while it is mounted (`html[data-ownscroll]`, PageStyles.css). Width unchanged.
- To check on real phones: iPhone Safari may not obey the hiding.

### 1015 — ⚠ (R16) Volume: a scroll by hand HOLDS the explanation; green Resume button; one word back; the board never shrinks
- HOLD (boards with `data-say-wand`): `pauseAll(true)` (timing.ts, `holdHooks` instead of `hush`) + voice.ts keeps the
  sentence; `resumeHeld` says "Resuming explanation." then goes on from the word before. The box's Pause, the bar's
  Pause, the scroll and the green button are one switch (`mx-say-pause` → useExplanation `togglePause`).
- `explorer/ResumeHold.tsx`: wheel / finger (12 px) / keys / our bar (never the page's own scrolling) hold; the button
  stands in an empty place; `mx-resuming` takes the page back to where it was.
- The shrink: after "Done!" the whole board fell from 340 to 200 px on a phone — width and figure are kept (`held`, `kept`).
- Box buttons longer, Pause / Say it again words +1.5 px, their icons like Stop's square.
- To check by ear on a real device: the NATURAL voice's resume (only the browser's voice could be tested here).

### 1016 — ⚠ (R16) Resume explanation: one fixed place at 58% of the screen, draggable, pops in softly
- `ResumeHold.tsx`: middle, 58% down (Julian: between half and 2/3 — a child's thumb reaches it); never moves with the
  scroll, may stand over text; dragged (8 px) it stays there, remembered as a share of the screen
  (`math-explorer-resume-place`), always whole on the screen; never dragged, it avoids the voice's box.
- `mxResumeIn` / `mxResumeOut` (PageStyles.css). The "empty place" search of 1015 is gone.

### 1017 — Resume: the button dissolves (450 ms), 250 ms of quiet, then "Let's resume our explanation."
- voice.ts `RESUME_WAIT_MS` 700 (the natural voice's sound is made meanwhile); `mxResumeOut` in PageStyles.css.

### 1018 — ⚠ (R15) Our scroll bar on every page, 12 px wide, once in app/layout.tsx
- Taken out of VolumeBoard; hiding rules moved from PageStyles.css to globals.css; it measures itself again on another
  page and when the page's height changes (ResizeObserver).

### 1019 — ⚠ (R15) The scroll bar's height the same on every page: 208 px, at most 25.6% of the screen
- Before, it followed the page's length (a short page: a very tall bar). 208 = the roadmap's 8th Grade on a phone, −10%.

### 1020 — ⚠ (R16) The hold that sometimes did not hold: while "Let's resume …" is said; time limits running while held
- See R16. Tested with a real touch pipeline (Chrome, phone emulation, a made-up voice) at ~100 moments over the five shapes,
  two of them on a phone held sideways too: before, every scroll during "Let's resume" was missed; now 0 missed.

### 1021 — ⚠ (R16) The hold on every subject: scroll = everything stops; Resume from a word back
- ResumeHold moved from VolumeBoard to MathExplorer; Pause is a hold everywhere (« » and the tour as before).
- Fixed on the way: a hold in the pause between two sentences said the last one again; "Let's resume" was said with the voice
  off; a one-word sentence ("Done!") went on being "said"; the page / balloon scrolled itself while held; lines' tweens.
- Tested (real touch / wheel, a made-up voice): all 18 subjects, phone upright and sideways (Equations only sideways),
  9 of them on a computer too: held, nothing moves, goes on, reaches the end. Where all fits on the screen: by the Pause button.

### 1022 — Two more built-in test accounts: adi, vlad
- `lib/accounts.ts`, made like the others (salt + PBKDF2 fingerprint); lower case, typed in any case.

### 1023 — ⚠ (R17) Volume: the shape stays on the screen while explaining, the lines go on under it
- See R17. Tested over the five shapes on phones upright (360–412 wide) and sideways, a tablet upright, a computer (560 and 720
  high): the shape never leaves the screen; the hold and Resume as before. A made-up voice; no real phone yet.

### 1024 — ⚠ (R17) Volume: Resume and "Done!" bring back what the wand was on, between the shape and the box
- `linesPlace`, `wandAt` in stickFig.ts; a page glide under way stops when held; the wand hides by where it goes.

### 1025 — ⚠ (R18) Volume: numbers from 1 to 25; the lessons laid out as Learning, on every subject
- See R18. Tested with a made-up voice. Phone 384 × 760: the lessons (Learn, Show me) of 17 subjects (all but Pythagoras) — nothing over anything, pictures whole, the
  end reached (subtraction, division, place value: a few each). Volume sideways (844 × 390); a few lessons of 3 subjects on a tablet, 2 on a
  computer. New Numbers × 6 on every shape on 4 screens. The hold in the lessons: Volume, phone upright and sideways. The PDF of all Volume lessons; the tour in the lessons.
- Where everything fits on the screen (a computer) nothing scrolls, so a wheel holds nothing there: the Pause button does.
- r = 1: "π", not "1π" (`pn`, volGeo). Not checked: a real phone, a natural voice.

### 1026 — (R19) 8th grade: Algebra and Geometry on the Roadmap, with chapters and subchapters
- See R19. 5 + 6 chapters, 38 subchapters, 6 open (Equations, Systems, Functions, Slope & Lines; Pythagoras, Volume), the rest SOON.
- Tested at 360, 384, 844 × 390, 768, 1280: every chapter, Back, the path, into Volume and back to its chapter. The Explore page's carousel is unchanged.

### 1027 — ⚠ (R20) Areas of Solids: a new subject in 8th grade, the solids opened flat
- See R20. The board (5 solids, Unfold it / Fold it up, slider), Explain to Me, 9 lessons with Show me and Try it, the test on 4 levels, the tour, the PDF.
- Shared with every board: at "Done!" the last line is brought clear of the voice's box for a few seconds more (WandPointer); a tablet upright: the room under the
  board counts the box's place over the bars (VoiceDock); a low computer window: the box moves further left when it stood over the shape.
- Tested with a made-up voice (not the natural one, not a real phone). Unfolding: 5 solids at 384 × 760, 844 × 390, 768 × 1024, 1280 × 720. Explain to
  Me: all five on the phone, the pyramid sideways, the cone on a tablet, the cylinder on a computer. The hold in it 9 of 9 (cylinder, phone). All 9 lessons on the
  phone (Learn, Show me), lessons 2, 5, 6 sideways; Try it and the test only looked at. 7200 questions: whole answers, 3750 at most. Tour, phone, to its end.

### 1028 — ⚠ (R21) Intervals: the first new subject of Algebra, on a shared board for the subjects to come
- See R21. The board (4 kinds; ends and marble dragged; in / out buttons; a number tried), Explain to Me, 9 lessons with Show me and Try it, the test on 4 levels,
  the tour, the PDF. A lesson's questions use only what it and the ones before it taught (kinds inside, readC, endC, readO, endO).
- Tested with a made-up voice (not the natural one, not a real phone). At rest: 360, 384, 412 upright, 844 × 390, 768, 820 upright, 1024 × 768, 1180, 1280, 1366, 1920:
  numbers apart, nothing out, no scrolling on a computer. Explain to Me: closed (phone, 1024, 1440), open (768), half-open (phone, 1920), infinite (844 × 390, 1280). The
  hold 9 of 9 on the phone. Lessons 1–9 on the phone, 6, 8, 9 on a tablet. 9500 questions checked. Tour on the phone, to its end. The PDF looked at.

### 1029 — ⚠ (R22) The chapters of Algebra and Geometry are slides; Union & intersection
- See R22. The board (5 cases, ∩ / ∪), Explain to Me, 9 lessons with Show me and Try it, the test on 4 levels, the tour, the PDF.
- Slides tested with made-up gestures (not a real finger, not a real trackpad): 384 and 768 with a finger, 1280 with a wheel: on the cards, the title, the buttons; up and down still
  scrolls the page; into Volume and back to its chapter.
- Union & intersection, with a made-up voice: at rest 360, 384, 768, 844 × 390, 1024, 1366, 1920. Explain to Me: 3 cases on the phone, one on a tablet, one at 1366. The hold 9 of 9. The 9 lessons on
  the phone. ∩ and ∪ checked number by number on 15 000 pairs; 9500 questions. The test looked at only on its first question.

### 1030 — ⚠ (R23) Bigger boards on every screen; Functions, Systems, Pythagoras, Equations on the shared board
- See R23. 1440 × 900: card 1350 wide (was 1110; Equations 715); tablet upright 692 (was 452); phone: the figure to the card's edges.
- Checked: at rest 8 sizes; Explain on phone, 768, 1024, 1366, 1440; hold / Resume 9 of 9 on the four; the tour of Systems. Equal Fractions, Tenths, Ratios, Proportions bigger too. Not changed: Slope & Lines, Money & Time, the column operations.

### 1031 — ⚠ (R23) Inequalities: solved on a balance that leans, the answer an interval on the line
- See R23. The board (4 signs and a minus before the x), Explain to Me, 9 lessons with Show me and Try it, the test on 4 levels, the tour, the PDF.
- Checked: Explain on phone (2 cases), tablet upright, 1366; hold / Resume 9 of 9; the 9 lessons on phone; 6000 questions with 0 errors; the tour up to the last part of Explain; the PDF page by page. Not checked: the natural voice, a real phone / tablet.
- PDF: a long question no longer runs off the page, four choices no longer cut.

### 1032 — (R23) Tablet / laptop / desktop: the breadcrumb beside the title, Step delay back on the left, a Back key under the board
- (after commit 826ae26) RULE (Julian): on a tablet / desktop, in Learning, on EVERY subject, Step delay's words 17 px under Learning · Lessons · Testing, the words and the drum left-aligned with the Learning key. Wide cards: placed in the column (`side`); the column subjects (addition … fractions, lines, money & time): moved there with `translate`, its old slot kept so nothing under it moves (`free`). Phone untouched. Back under the older boards (grades 1–7, no single card): under all that is drawn on them.
- Julian: Roadmap › 8th Grade › Functions beside the title, on its row (Title.tsx `CrumbBeside`, globals.css .mx-crumbs-beside): it shortens itself instead of wrapping (lv 0 all; 1 "8th"; 2 the road's picture; 3 without the topic; 4 under the title). The Roadmap crumb on the right is gone there (`contents desk:hidden`). Phone untouched.
- Step delay on the left again (ControlsColumn `side`): the drum and the words LEFT-aligned with the Learning key (measured in `[data-mode-row]`), the words' top 7 px under the card's top, 5 px between words and drum (Julian, after the commit), their top on the board card's top; the area `desk:pl-[5.75rem]`. A tablet upright: Explain to Me / New Numbers / Stop over the card, their left edge on its.
- Back (BoardBack.tsx, .mx-board-back): under the card, its right edge on the card's, 30 px below; dark brushed steel, only "BACK", presses down 3 px; away while explaining and in Lessons / Testing. The area keeps `desk:pb-[4.6rem]` for it (boardShell / VolumeBoard subtract that padding).
- Sample shown to Julian: artifact 2af07ae5 (Mostra Step delay și Back).

### 1033 — Volume: "Draw", the shape drawn by an unseen hand; the inventory of the explanation windows
- Julian: "a common one for all … drawn as if by a hand you don't see … the hidden edges dotted … the text sharp, a little edged, no glow". volPlay.tsx `drawWay`, the FIRST way of every shape (waysOf = { Draw, ...waysOld }): the base drawn line by line (circle / outline / square / the pyramid's base), then the sides growing together (cylinder: its two outlines, found from the turn — `sil`; cone: up to the tip; cube: the four uprights, then the top; pyramid: every edge up to the apex), the back edges dotted by VolSpin from their faces' normals, the glass filling in last; r, h, a written as they are drawn. The words on the shapes (VolSpin `word` and the build labels): dark edge 2.2·k instead of 4·k.
- The inventory (notes/inventory-plan.md, report artifact D8ZjWXXRa6jw5Vh6Xf8TVi): see there. Sample of Draw: artifact 7EN2YdSjsBFcqFEpmjJU9w.

### 1034 — The inventory's fixes 1–5: bigger pictures, a bigger balance, the wand always seen, no tiny letters, a bigger triangle
- Julian: "continue with the next points". All only for a tablet / laptop / desktop (`BIG()` in picFit.ts: width ≥ 768 and height ≥ 600) — the phone, upright or sideways, is as it was.
- 1. picFit.ts: a lesson's picture zoomed up to 4.4× (2.1 before), to 92% of its room; the room up to 760 high (560) stacked, 900 (640) beside the lines. Sample: artifact Dqpnv1soULrHRP1SJE7Wq5.
- 2. eqGeo.tsx `Balance big`: boxes 50, weights 27 (34, 18), pans 236 wide (180), hung at 18.5%; used by lessonsEquations and eqModel (Show me, tests). Measured again (12 subjects, tablet upright): the pictures fill ~90% of their room.
- 3. WandPointer.tsx: (a) a tablet or computer scrolls the board's own area (`ownArea`, exported from stickFig.ts) — it scrolled `window` before, which does not move there; (b) the answer under the voice box with nothing more to scroll: padding is added under the lines zone (removed when the pointer goes); (c) a look that was not let scroll is tried again every 0.7 s while the word is under the box; (d) a word behind the figure that stays: the hand goes to that figure, only the light is put out (it was hidden). End states checked: Functions, Areas, Pythagoras, Systems, Equations, Intervals, Volume — the answer above the box.
- 4. The tiny letters (Fractions L1 p2, Probability L8 Show p2) are 16 px+ now, from 1.; unGeo.tsx: a lane's name moved beside the plumb line of the number tried, never over it or its "x = …".
- 5. TriFly.tsx: the triangle taken out (Volume, Areas) 1.6× bigger (max 384 wide), the room around it scaled so it lands where drawn; PageStyles.css `voTriRoomBig` (20rem).

### 1035 — Step delay: its words' top on the top edge of the board card
- Julian: "Step delay lower: the text's top on the same line as the explanation window's frame, on all of them (desktop, tablets); check the phone". ControlsColumn.tsx look(): with a board card (`[data-vo-board]`: Pythagoras, Functions, Equations, Systems, Volume, Areas, Intervals, Union, Inequalities) the goal is the card's top (+ the area's scrollTop, as if not scrolled) instead of the mode switch + 17 px. Measured at 1440×900, 768×1024, 1024×768, 1920×1080: label top − card top = −0.2…+0.3 px on all nine. The subjects without a framed window (the classic operations, Fractions, Probability, Lines; Place Value, Money & Time, Equal Fractions, Tenths, Ratios, Proportions) keep 17 px under the switch. The phone: untouched (the code returns before, as it was).

### 1036 — Volume: the radius level on the screen, out to where the side starts
- Julian: "the radius of the base circle is a little slanting; from one side across, square to the sides of the cylinder / cone" — he chose the radius (not the diameter), the same everywhere; the cube needs nothing. volPlay.tsx drawWay: `qR`, the angle of the circle's rightmost point as seen (`tr`), the gold radius and "r = …" (now just above it) go there — cylinder, cone, sphere (equator). VolSpin.tsx (Explain to Me, the frames): `level(y)` the same with the perspective `pr`; the radius E, the white half the other way, the diameter variant (lessons) and the cylinder's top diameter all at that angle — the triangle h – r – D (TriFly) follows E.

### 1037 — The right-angle mark on the radius; the little triangle before "Pythagoras" bigger; Back on the left
- VolSpin.tsx `corner(c, s, d)`: the right-angle square along the radius (cylinder, cone, sphere: d = the radius's direction since it. 1036) — it stood on x, outside the dotted radius.
- TriFly.tsx `ICON_W / ICON_H` = 3.4em × 2.65em (2.2 × 1.7em): the triangle at the start of a Pythagoras line 1.55× taller, in proportion, on every device (phone too: Julian asked for every device).
- BoardBack.tsx: the Back key under the board, same line, its LEFT edge on the card's (it was on the right; the voice box stands bottom-right).

### 1038 — The Back key's arrow: 7% bigger, longer on hover
- Julian: "the back arrow a little longer on hover, and 7% bigger". BoardBack.tsx: the svg 18.2 px (17), its round button 1.82rem (1.7rem); the shaft and the head are two paths (`mx-bb-shaft`, `mx-bb-head`). globals.css: on hover the shaft grows 1.38× to the left from its tail and the head moves with its tip (0.28 s), instead of the old nudge (mxBackNudge, removed).

### 1039 — Volume: "Print", the shape built of coins falling from above
- Julian: "a kind of 3D printing … the layers come from above, like a stack of coins let fall; a coin through a ball grows to the middle, then shrinks before it lands; the cone the same". With Claude's two additions he agreed to: the shape drawn faintly while they fall, and a little bounce on landing. volPlay.tsx `printWay`, the second way (Draw · Print · …): 10 coins (the cube: a of them, 4…10), the same thickness; a falling coin is, at each height, as wide as the shape there (`size(y)`; above the top as at the top, never under 8%), eased like a weight for 82% of its time, then one bounce; the landed coins alternate 100% / 80% shade, a thin white edge on each; a faint glass ghost of the shape (14%) and its base outline meanwhile, gone at the end; "coin k of N" beside the stack. Sample: artifact PWymugEavrcaGhbajagK3h (the first, printer-like version: FVGwLb7JoFPeKdSvQCt7Dp).

### 1040 — Volume: the section turns with the shape (30°), steady edge names, the words' box animated, Print in real slices that melt into the shape
- Julian: "Spin slowly: the cylinder does not seem to turn — the section inside must turn with it (sphere, cone, pyramid); the Pythagoras triangle at 30°, a third of quadrant 1, counter-clockwise; dotted; r = 6 above it" — Draw keeps its level radius (it. 1036). VolSpin.tsx: `SEC30 = 0.35 − π/6`, fixed in the shape (at the start view right and 30° back, seen from above): E (the triangle h – r – D, its r label, the right-angle mark, the lessons' diameter) there, turning with the shape; the level radius of it. 1036 stays as a white dotted line; the ball: two more meridians (60°, 120°, fixed in it). The pyramid's lines were already fixed in it.
- "The edge names flicker and jerk (pentagon, hexagon pyramids)": VolSpin `put` keeps each word's candidate place (bonus 6·k) unless another is clearly better, welded to its line; a change of place (or its side of the line turning over, > 20·k at once) glides 0.6 s (`wordMem`, a re-render each frame while gliding). Measured on the hexagon pyramid spinning: steps ≤ 1 px, the one change 10 px at most per frame.
- "Build it: the box must not just appear": volPlay.tsx — the row opens (grid-template-rows 0fr → 1fr, 0.45 s), then the box comes up (PageStyles.css `voCapIn`: opacity, scale .92 → 1, 0.3 s late); Stop / the end close it the same way, the last words kept meanwhile (`lastCap`); built again: the old box closes first (520 ms), then opens with the new words. The card, and the Back key under it, follow.
- Print: every coin is the shape's own slice (`coin(m0, m1, …)`, `real(y)`): the cone's and the pyramid's last one their tip, the ball's slices curved in; slower — 5 s for the first, 1.3 s for each next, the same for all; the end (3.6 s): the stripes and seams fade while the whole shape comes up through them.

### 1041 — Spin slowly / Stop: the same width
- Julian: "pressed, Spin slowly shrinks to Stop and moves the other keys — it must keep its width". VolSpin.tsx VolSpinControls: both words stacked in one grid cell, the one not in use `invisible` (as Build it / Stop in volPlay). Measured at 1440×900, 768×1024, 390×844: no key moves or changes width.

### 1042 — The Back key 4 px higher
- Julian: "Back 3–4 px higher, only that; when it comes down with the box of Build it it touched the bottom". BoardBack.tsx: 26 px under the card (30) — the same distance kept everywhere, so it follows the card's growing box 4 px higher too.

### 1043 — Volume: the section fades in after a way is built; the pyramid's words at different levels
- Julian: "after Lift a circle (or any way), the section — circles, the triangle inside — comes all at once: bring it in smoothly, the opacity growing to 100%". VolSpin.tsx: `appear` (0.9 s, smoothstep) from the moment the frames of How it is built end (`hadFrame`); `secStart()` marks where what is drawn inside begins (round shapes: from the level radius; cube / pyramid: after the edges) and that part, words included, is put in a `<g opacity>` while it fades in.
- "On pyramids with more sides the words crowd: put each at another level — h at one, the next lower …". `beside(…, pf)`: where along its line a word would rather stand (penalty 24·k per unit off it, 8·k for the plain middle): from the top h 0.3, s 0.5, e 0.72; on the base r 0.42 (from O), R 0.68. Checked on the square, pentagon and hexagon pyramids.

### 1044 — A Back key on every subject: under the framed board where there is one, under Step delay elsewhere
- Julian: "a Back like the 8th grade's on every subject — grades 1–2 don't read the breadcrumb; where a framed board holds everything it stays under it, bottom-left; where there is none (addition, multiplication …) under Step delay, 5–7 px; the phone too". BoardBack.tsx: `BoardBack` only where there is a `[data-vo-board]` card (the older boards' "drawn content" fallback removed); new `StepBack` (portal on body — an ancestor that slides carried the fixed key) on every subject without a card, Learning only, away while explaining: 6 px under the Step delay drum, its left edge on the words'; something of the page in its way (the + − × ÷ switch, Money | Time, Draw line | Read graph, the formula box, a drawn box with an edge or a background, a word) → the first free place under it (9 px after); a phone held upright: on Step delay's row, at its right end, scale .9 (not sideways); read 4×/s (a phone: every frame, the page scrolls). The key itself shared (`BackKey`). Checked at 1440×900, 768×1024, 1024×768, 390×844 on addition, multiplication, fractions, money & time, lines, probability, place value, ratios.

### 1045–1046 — StepBack 10 px lower
- Julian: "Back 5 px lower under the Step delay drum, on every subject without a frame — it was a little too close", then "5 px more". BoardBack.tsx StepBack: 16 px under the drum (6); under something else in its way still 9 px; the phone (on the row) unchanged.

### 1047 — The Back key comes in from the left
- Julian: "animate Back nicely in both places — with a card and under Step delay — let it come from the left". BoardBack.tsx `COME_IN`: each time the key shows (BoardBack and StepBack), globals.css `mxBackIn` 0.75 s — from 46 px to the left, fading up, 5 px past its place and back; fill `backwards` only, so the key's press (translate) still works after.

### 1048 — The page comes in by groups from its sides; Back goes with its group (its own slide gone); a refresh shows only the current title
- Julian: "I don't like Back's animation — the page comes all at once: let the groups (the switch, Step delay, Explain to Me …) come in from their sides". MathExplorer.tsx: opened in Learning the page `entering` at once (`enterFirst`: panel data-entering="first"), the same slides as back from a test (usePageModes useEnterAnimations, PageStyles enterFromLeft / Right / Fade) but sooner: the switch row (now data-enter="l") 0.05 s, the left 0.18 s, the right 0.28 s, the board 0.3 s, 0.8 s each; the band made after the slides were given out ([data-band-col]) from the left 0.24 s. BoardBack.tsx: `mxBackIn` removed; the key comes with its group while the page comes in (`withGroup`: under Step delay enterFromLeft with it, under a card enterFade with the board), its place measured with the group's slide taken away (`slid`); otherwise it only fades; StepBack waits 350 ms (the board — maybe a card — still being made).
- "On a refresh, other subjects move behind the title — only the current title's animation": Title.tsx — a name changed in the page's first 1.5 s is the page settling, not another subject: the old one does not slide out over it; the name the page opens on comes in from the right, alone. And the band head waiting off the title's row (hidden) showed its buttons there (they are `visible` themselves): `opacity-0` added to its hidden state; usePageModes: hidden elements are not given a slide; PageStyles: `.invisible[data-enter-dir]` never slides. useLayoutMeasures (useHeaderBand): the "tabs past the header" check waits while the page comes in (the tabs sliding in from the right made the band leave the title's row for good).

### 1049 — A phone: the shape brought into view, gliding, before a view, a spin or a way starts
- Julian: "on phones only, upright and sideways: pressing a view, a spin, Build it / Print … with the shape scrolled out of sight — bring it into the frame first, animated, gently, not abruptly; then start". New bringFig.ts `bringFigure()`: a phone only (not DESK); the shape less than 90% on the screen → the page (or the area it scrolls in) glides, eased in-out, 0.45–0.9 s by the distance, to show it all (10 px under the top, a little centred if it fits); resolves there. Used by Back to the start, From the top / the side, Spin slowly and the spin axes (VolSpin controls) and Build it (volPlay go, with the closing box and the turn home). Checked 390×844 and 844×390: the shape from above the screen back to it in ~0.6 s.
- Asked next: how a finger on the shape can scroll the page without turning it — Julian then chose to keep turning as it was (1050).

### 1050 — Volume: the shape locked while it is built; a floating Stop by the shape tabs
- Julian: "keep turning as it was, but while a shape is built (Draw, Print …) lock it — it cannot be moved, turned, twisted; a Stop that appears gently, animated: on a phone under Cube (there is room), sideways in line with Pyramid, to the right; bevelled like our keys". VolSpin.tsx: `live.current.busy` (a frame of How it is built on) — the pointer leaves the shape alone, the glide stops; VolSpinControls `busy` (VolumeBoard: `!!frame`): sliders and keys dimmed (0.45) and not to be pressed. volPlay.tsx `FloatStop` (portal, read every frame): under the last tab of the shape tabs' first row (upright phone: Cube; one row: Pyramid), its right edge on that tab's, 7 px under; red bevelled key with a stop square; PageStyles `voStopIn` (fade, a slight drop and scale, 0.15 s late); it stops the build. Checked 390×844, 844×390, 1440×900: placed so, the shape does not turn under a drag, Stop ends the build.

### 1051 — A phone: the glide to the shape slower before a build
- Julian: "for Print and whatever builds the shape, the scroll a little slower". bringFig.ts `bringFigure(slow)`: 0.8–1.5 s (1.5 ms a px) — used by Build it (volPlay go); the views and the spins keep 0.45–0.9 s. Checked on a phone (390×844, 844×390): Build it reaches the shape in ~0.85 s, From the top in ~0.5 s.

### 1052 — Print: "coin k of N" under the stack; the screen kept on while a shape is built
- Julian: "coin 1 of 10 — the 10 runs out of the frame; whatever Print writes must be seen". volPlay.tsx printWay `count`: under the stack, in the middle, clear of its base as seen from above (round: R/2 under the base, more for the base's front corner: A·1.05) — checked on the cylinder, cone, sphere, cube, pyramid at 1440×900, 390×844, 844×390.
- "While it explains, the phone / tablet must not dim and go to standby". The Screen Wake Lock was already held (wakeLock.ts, it. 470) by an explanation (useExplanation: isAnimating), the tour, Show me / the test demo and the lessons' Autoplay; added: VolBuild holds it while a shape is built (`wakeHold('build', playing)`). It works only over HTTPS (or localhost): over http://192.168… on the LAN the browser has no wake lock.

### 1053 — The floating Stop 20% smaller, at the tab box's right
- Julian: "Stop not touching Cube — more to the right, about Cube's size, 20% smaller". volPlay.tsx FloatStop: 0.64rem, px-2.5 py-1, the square 0.52rem (0.78rem, px-3 py-1.5, 0.62rem); its right edge on the shape tabs' frame (4 px in), never left of the last tab; 8 px under the first row. 390×844: right of Pyramid, clear of Cube; 844×390: under Pyramid's right end.

