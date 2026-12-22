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
