# math-explorer — history, iterations 302–334 (2–3 Dec 2026)

Moved out of NOTES-CLAUDE.md on 3 Dec 2026 (it. 340), unchanged.

### Iterația 302 — telefon portrait: butoanele mai late cu 3px pe fiecare parte
- Explain/New/Stop și Pause/Prev/Next: +0.375rem lățime fiecare, centrele păstrate (rândul mutat -0.1875rem, gap-ul micșorat la 0.9375rem; banda `phone:portrait:min-w-[calc(100%+0.375rem)]` + `-translate-x-[0.1875rem]`).
- FitScale pad 12 pe etichetele din ActionButtons (6px de aer de fiecare parte a textului).
- Măsurat: 536 → 10.6/156, 187.2/156, 363.8/156 pe ambele rânduri; 495 → 10.6/142.3 …; textul are 7px față de margine; landscape neschimbat.

### Iterația 303 — testul de scădere (pasul 1 din 2; Julian: scădere, apoi înmulțire, împărțire, fracții, una câte una)
- Julian a ales: una câte una; nivelele propuse (aceleași grupe ca la adunare, „no borrow / with borrow”); Integer ȘI Float
  acum; la fracții: același numitor întâi (adunare/scădere), numitori diferiți la nivelele mari, răspuns num/numitor.
- Același cod ca adunarea, parametrizat: `Question.op?: 'sub'` (Op = 'add' | 'sub' în additionModel.ts);
  `resultOf(q)`; `carriesOf` dă împrumuturile la scădere (box k deasupra coloanei k+1, cea din care se împrumută);
  `carryBoxes` = coloane − 1 la scădere (fără cutie dincolo de numere), `dropsCarry` false, fără căsuța blocată.
- Întrebări: a > b, rezultatul ≥ 0; 1 cifră cu împrumut = 11–18 minus o cifră (13 − 7); fără împrumut construit direct
  (cifra de sus ≥ cea de jos); float fără împrumut: aceleași zecimale. Variante greșite: `smallFromBig` (mic din mare),
  `borrowKept` (împrumutat, dar coloana nu scade cu 1), ±1/±10/…
- UI: semnul − (signOf), „Borrow” și cifrele împrumutului în roșu BORROW #ff6b6b (markColor), „Your borrow”, „N subtractions”.
  Show me how ascuns la scădere până la pasul 2.
- MathExplorer: două hook-uri (addTest, subTest = useAdditionTest(float, 'sub')); `test` = cel al tabului; testul
  neterminat se oferă din hook-ul operației lui (Continue merge pe tabul ei).
- Istoric: o listă comună, fiecare rezultat cu `op` (lipsă = adunare); testStore păstrează 40, câte 10 pe operație.
- Verificat: generatorul pe toate nivelele/int/float/choice (a > b, împrumut corect, 4 variante distincte ≥ 0); în Chrome
  desktop: 65 − 17 cu împrumut 1 → 48, Check, Finish, review (Borrow ✓, 48 ✓), setup cu lista și Last results.
- Pasul 2 (urmează): Show me how pentru scădere (demoSteps cu împrumut).

### Iterația 304 — alt tab în timpul unei explicații: întrebat întâi (Julian)
- În Learning, cu o explicație în curs (sau pe pauză), celelalte taburi rămân active (OperationTabs `askWhileBusy`; tabul
  curent rămâne dezactivat; în tur nu). Click → TestDialog (exportat din AdditionTest.tsx) „Leave the {Op} learning
  session?”, text contextual (explicația {Op} se oprește, mergi la {Alt op}); Yes (verde) / No (roșu) / X / Esc.
- Yes: `x.stopComputation()` apoi `goAfterStop` — selectOp abia după ce isAnimating a devenit false (selectOp refuză în timpul animației).
- Verificat desktop: Explain to Me pe Addition → click Subtraction → dialogul → Yes → Subtraction, explicația oprită.
- (it. 304, după întrebarea lui Julian) Verificat și pe tabletă 1056×1408, telefon 495×1100 și landscape 1160×536: tabul e activ, dialogul e în ecran, Yes → Subtraction cu explicația oprită; No (landscape) → rămâne pe Addition, explicația continuă.

### Iterația 305 — telefon (portrait + landscape): Explain/New/Stop deasupra, Pause/Prev/Next dedesubt (Julian)
- Rândurile și-au schimbat locul, aceleași mărimi. Tableta și desktopul (desk) neschimbate — părerea mea, aprobată implicit.
- Cum: ControlsColumn randează `band` de două ori, doar CSS: în grila switch-urilor, chiar înainte de rândul Pause, într-o
  celulă `hidden phone:block col-span-2 w-0 -mt-[0.5px]` cu un div `w-[var(--col-w)]` (100%-urile benzii = lățimea
  coloanei, ca înainte); la final `contents phone:hidden`. Rândul Pause are din nou mt-1. (phone:order nu mergea: rândul
  Pause e în grila interioară, banda în coloana exterioară.) ActionButtons n-are ref-uri/stare: dublura e sigură; turul
  găsește copia vizibilă prin seen().
- Măsurat: rândurile exact inversate (495: Explain y 323, Pause y 381.3 — exact pozițiile vechi inversate; x/lățimi
  identice; la fel 536×1160, 1160×536, 917×516); 0 suprapuneri; tableta 1056×1408 neschimbată.
- Observat (NU schimbat, era și înainte): împărțire în landscape 1160×536 — rândul REMAINDER / DECIMALS cade sub bara de pași.

### Iterația 306 — împărțire în landscape: metodele pe un singur rând; turul verificat pe telefon (Julian)
- Land (1160×536): CLASSIC · EQUAL DECIMALS · REMAINDER · DECIMALS pe UN rând (`land:grid-cols-[repeat(4,max-content)]
  land:gap-1.5`, REMAINDER/DECIMALS `land:mt-0`). Măsurat: rândul 438–475, bara de pași începe la 506; dreapta 576,
  cifrele tablei încep la 674. 917×516 nu e `land` (48rem = 1056px la 22px root): acolo pagina se derulează, neschimbat.
- How to use după inversarea rândurilor (it. 305), măsurat ce e în fereastra luminată la fiecare oprire (tourLit: butoanele
  cu centrul în `[data-panel] > div.pointer-events-none.rounded-xl.border-2`), telefon 495×1100 și 1160×536:
  Explain stop → [Explain to Me]; Pause/Prev/Next → [Pause, Prev, Next]; Stop → [Explain to Me, New Numbers, Stop]
  (stopStop luminează intenționat Explain + Stop); taburi, switch-uri, voce, Learning/Testing corecte. Turul găsește
  butoanele prin seen(), deci copia vizibilă a benzii.
- Capcane: aria-hidden e pe „gaura” luminată — nu o filtra cu closest('[aria-hidden=true]'); un apel JS > 45 s îngheață
  CDP: pornește runner-ul cu .then(r => window.TL = r) și citește apoi.

### Iterația 307 — Show me how pentru scădere (pasul 2; Julian: pașii 2, 3, 4 cu oprire după fiecare — 3 = înmulțire, 4 = împărțire)
- `demoStepsSub(q, ctx)` (AdditionTest.tsx), ales din `demoSteps` când q.op === 'sub'. `subCols(q)`: pe coloană t, u,
  `lent` (a dat 1 coloanei din dreapta), `need` (împrumută), d, `lead` (0 în față — nu se scrie; lungimea minimă dec+1).
  `subExpr`: „12 − 7”, „5 − 1 − 3” (− 1 = ce a împrumutat), „10 − 1 − 4”.
- Pași: intro (prima: no borrow; prima cu împrumut: regula — top mai mic → 1 în căsuța roșie de deasupra coloanei din
  stânga, cifra primește +10); 0-uri la zecimale; pe coloană: împrumut (2 pași: „X is smaller than Y. Borrow 1 from…”,
  bula roșie urcă în căsuță: „now 10 more: 12 − 7 = 5”), scrie cifra; coloana care a dat: „(the − 1: it lent 1 …)”;
  0 în față: un pas „… = 0. A 0 in front is not written.” Final: „A − B = R ✓ … every borrow was marked / no borrow”.
- Greșeala (primul exemplu cu împrumut, întreg și zecimal, unde smallFromBig ≠ rezultat): „mic din mare”, Check ✗, apoi
  coloană cu coloană: împrumutul pus, cifra reparată (verde), coloanele care au dat.
- Demo: bula care urcă are placă roșie la scădere, culoarea finală markColor; cifrele din căsuțe roșii; „Borrow” la
  CarryRow labelAtLine; recap în Step by step: „↳ This column lent 1 to the units: 12 − 7 = 5.”; carryUsed strălucește
  în currentColor (verde la adunare, roșu la scădere). Fără căsuța blocată / coborâre la scădere.
- makeDemo(level, op): la scădere cu împrumut — greșeala „mic din mare” dă alt rezultat; float — împrumut peste virgulă;
  fără împrumut — prima cifră de sus > cea de jos (fără 0 în față).
- Verificat: Step by step pe Beginner, desktop, citind balonul, căsuțele și răspunsul la fiecare pas (vezi răspunsul către Julian).
- Capcană: o salvare de fișier în timpul unei rulări reîncarcă iframe-ul (Fast Refresh) — nu edita cât rulează un test lung.

### Iterația 308 — testul de înmulțire, întregi (pasul 3a; urmează 3b zecimale, 3c Show me how)
- Julian a ales: Beginner 1/2/3 cifre × 1 cifră, Medium 4/5/6 × 1, Advanced 2 × 2, Pro 3 × 2; câte 3 fără / 3 cu
  transport (Advanced/Pro: 9 + 9, `Group.n`, `groupSize`); la 2 cifre: rândurile parțiale + suma, toate punctate.
- Model (additionModel.ts): Op 'mul'; `Group.bd` (cifrele înmulțitorului); MUL_GROUPS, `groupsOf(level, float, op)`;
  `resultOf` a·b; `carriesOf` la ×1 cifră = zecile fiecărui produs (pot fi 1–8); căsuța din afara numerelor coboară
  ca la adunare (dropsCarry); `hasMulCarry` (orice transport în rânduri, la 2 cifre și la adunarea rândurilor);
  `mulPair` construiește direct perechi fără transport; primul număr fără 0 la coadă; înmulțitor 2–9 / 11–99 fără 0.
  `isMul2`, `partialsOf` ([a·u, a·z·10]), `mul2Widths` (p1 la+1, p2 la+2, sumă la+2); rândurile se țin în `carries[i]`
  ([p1, p2] ca text), `carryBoxes` = 2, `markBoxes` = 0 (nu se desenează căsuțe), `carryRight` le compară.
  Variante greșite: `mulNoCarry`, a·(b±1), ±10…; la 2 cifre al doilea rând nemutat la stânga.
- UI: semnul ×, `opWord`; `Mul2Column` (numerele, linie, rândul 1, „+” rândul 2 cu 0-ul gata pus, linie, suma);
  `rowBox(r)(k)` — dreapta→stânga, la capătul rândului trece la următorul, apoi la sumă; ↓ sare la rândul următor.
  `work` = [rândul 1, rândul 2] înlocuiește `carry` la submit/changed. Done: rândurile și suma corecte (verde),
  „Your rows: 170 + 2380 ✓”. Setup: „18 multiplications”, „3 × 2 digits × 1 digit · with carry”; Show me how ascuns la
  înmulțire; FLOAT ignorat deocamdată (întregi).
- MathExplorer: al treilea hook (mulTest); testul neterminat oferit și pentru înmulțire.
- Verificat desktop: 86 × 4 cu transport 2 și 3 (coboară) → 344; Advanced 34 × 75: rândurile 170 și 2380, suma 2550,
  Check, Finish → 1/18, review corect; telefon 495×1100 Pro (104 × 22) încape.

### Iterația 309 — testul de împărțire (pasul 4a; urmează 4b Show me how cu explicații; 3b/3c înmulțire rămân de făcut)
- Julian: în „Write it” copilul scrie câtul și restul (pașii pe hârtie; Show me how arată tot calculul); un comutator
  **Remainder | Decimals** în setup (Decimals: rezultatul după virgulă, cel mult 3 zecimale, tăiat ca în Learning).
  Nivelele mele: Beginner tabla înapoi (cât 2–9), Medium 2 cifre : 1, Advanced 3 : 1, Pro 4 : 1; câte 9 exacte + 9 cu
  rest/zecimale (DIV_GROUPS, `table`).
- Model: Op 'div', `dm` pe întrebare; răspunsul e UN număr: rest → cât·1000 + rest; zecimale → miimi
  (`resultOf`, `DIV_SCALE`); `answerText(q, v)` („8 r 3”, „8.428”, „3.5”, celelalte operații = showNum) — folosit
  pentru pastile, Saved, Your answer, log; `carryBoxes` = 0 la împărțire. Variante greșite: ±1 dată, restul uitat,
  rest ≥ împărțitor, 0 sărit din cât; la zecimale ±1 întreg, virgula mutată, ±0.1 / ±0.001.
- UI: `DivLine` (59 : 7 = …) pe un rând; căsuțele câtului stânga→dreapta (exact câte cifre are câtul), „r” (portocaliu)
  + căsuța restului, sau punctul + 3 căsuțe de zecimale (cele de la coadă pot rămâne goale). `divBox`, `divValue`.
  Choice: DivLine cu „?”/valoarea aleasă + pastile. Done: DivLine cu răspunsul corect verde. Show me how ascuns la
  împărțire (vine la 4b); FLOAT ignorat (întregi). Hook: `divResult`/`setDivResult`; rezultatul în istoric cu `dm`.
- MathExplorer: al 4-lea hook (divTest); testOp = orice în afară de fracții; testul neterminat — găsit cu .find.
- Verificat desktop: Medium rest 58 : 7 = 8 r 2 → Saved corect; Decimals 27 : 2 = 13.5 → Score 1/18, review ✓;
  telefon 495×1100 Pro Decimals Multiple choice (7071 : 9: 785.666 + 3 greșite) încape.
- Capcană test: scoaterea unui iframe cu un test în curs declanșează pagehide → saveProgress → următorul iframe
  arată „Continue your unfinished test?”. Șterge cheia DUPĂ ce scoți iframe-ul.

### Iterația 310 — împărțirea verificată pe tabletă / telefon (Julian a întrebat)
- divCheck(w, h, level, dec, choice): tabletă 1056×1408, telefon 495×1100, 1160×536, 917×516 × (Remainder write, Decimals
  write, Decimals choice), Pro: nimic în afara ecranului, 0 suprapuneri, formularul în ecran.
- Reparat: în landscape (1160×536) la Multiple choices rândul „6617 : 8 = ?” stătea jos, lângă pastile → învelit în
  `basis-full` (întâi întrebarea, pastilele dedesubt); pastilele aveau virgule de mii (1,932.6) iar întrebarea nu →
  `answerText` nu mai pune virgule la împărțire.

### Iterația 311 — testul de fracții (Julian: „hai să terminăm cu fracțiile”, excelent pe telefon și tabletă)
- Nivele (fk): Beginner același numitor, Medium un numitor multiplu al celuilalt, Advanced numitori prime între ei,
  Pro un factor comun (numitorul comun < produs); 9 adunări + 9 scăderi (`carry` = scădere). Fracții proprii, fiecare
  în forma cea mai simplă, rezultatul niciodată negativ și niciodată întreg.
- Model: Op 'frac', `Question.fr` [n1, d1, n2, d2]; valoarea = numărător·1000 + numitor (`fracVal`, `fracOf`);
  `resultOf` = rezultatul simplificat; `answerRight` acceptă orice fracție egală (10/12 pentru 5/6) — folosit de
  isRight și de Done; `exprText(q)` pentru log / Saved; variante greșite: numărători + numărători și numitori +
  numitori (1/2 + 1/3 = 2/5), o fracție neamplificată, ±1 sus, toate simplificate, niciuna egală cu cea corectă.
- UI: `Frac` (sus, bară, jos) și `FracLine` (fracție, semn, fracție, =, răspuns); scris: două căsuțe (sus/jos, până
  la 3 cifre), ↓/↑ între ele, Backspace în cea de jos goală urcă; Choice: FracLine cu „?” / fracția aleasă + pastile;
  Done: răspunsul corect simplificat, verde; „Your answer: 2/16 ✓ = 1/8 simplified”. Setup: „18 fractions”.
  Show me how doar la adunare și scădere (restul vin după).
- MathExplorer: al 5-lea hook (fracTest); testOp = true (toate operațiile au test).
- Verificat: desktop Medium 1/4 − 1/8, scris 2/16 → Saved, Score 1/18, „✓ = 1/8 simplified”; opCheck Pro scris și
  choice pe 1056×1408, 495×1100, 1160×536, 917×516: nimic în afara ecranului, 0 suprapuneri, cursorul în căsuța de sus.
- `opCheck(op, w, h, level, choice, qi)` — runner general pentru teste (vezi conversație), de refolosit.

### Iterația 312 — Show me how pentru înmulțire, împărțire, fracții (Julian: detaliat, fără suprapuneri pe telefon/tabletă)
- makeDemo(level, op, dm) → `makeDemoMore`: câte un exemplu pe grupă (× 1 cifră cu transport: transport în ultima
  coloană și unul înainte; × 2 cifre cu transport: transport la adunarea rândurilor; împărțire: cât de ≥ 2 cifre de la
  Medium; fracții: adunarea cu rezultat care se simplifică). Împărțirea urmează comutatorul Remainder | Decimals.
- × 1 cifră (`demoStepsMul1`): pe coloană, ca adunarea — banda, „7 × 3 + 2 = 23”, transportul (orice cifră) urcă în
  căsuță cu bula (bula și coborârea arată acum valoarea transportului, nu „1”), ultimul coboară; greșeala „transportul
  uitat” (`mulNoCarry`) la primul exemplu unde schimbă rezultatul; recap Step by step: „↳ The 3 came from the units:
  6 × 4 = 24”. `mulCol(q, k)`.
- Panoul (`DemoStep.pane`, target 'pane', `focus` = selector; pointerul balonului sub el): `paneStep`, `DemoPane`, `demoBox`.
  - × 2 cifre (`demoStepsMul2`): rândul 1 cifră cu cifră („9 × 3 = 27: write 7, keep 2 in mind”), 0-ul rândului 2 („the
    row moves one place to the left”), rândul 2, adunarea rândurilor coloană cu coloană, Check, final.
  - Împărțire (`demoStepsDiv`): ca la școală, monospațiat sub deîmpărțit (rânduri `DivRow {t, col, line, minus}`,
    col(i) sare peste punct): „5 is smaller than 9 … take 59”, „How many times does 9 fit in 59? 9 × 6 = 54, 9 × 7 = 63
    is too much. So 6.”, produsul scris dedesubt cu −, linia, restul, „Bring down the next digit”, 0 în cât când nu
    încape; Remainder: restul în căsuța r; Decimals: punctul, „.0” la deîmpărțit, 0-uri coborâte, max 3 zecimale;
    final cu proba (cât × împărțitor + rest = deîmpărțit).
  - Fracții (`demoStepsFrac`): același numitor — doar numărătorii; altfel multiplii („10s: 10, 20, 30, 40 · 8s: …
    → 40”), fiecare fracție amplificată (7/10 = 7×4/10×4 = 28/40), operația, „Never add the bottom numbers … is not
    14/18!” la primul exemplu, scrierea sus/jos, simplificarea (÷ g) sau „can’t be made simpler”, Check, final.
- Verificat desktop pas cu pas (demoRun: textul balonului + tabla la fiecare pas, balon peste tablă / în afara ecranului):
  înmulțire Beginner (6 exemple, cu greșeala la 58 × 7) și Pro (101 × 22, 629 × 83), împărțire Advanced rest (594 : 9,
  878 : 3) și Medium Decimals (98 : 7, 77 : 2 = 38.5), fracții Pro (7/10 + 7/8, 3/8 − 3/10): 0 probleme. Telefon/tabletă:
  vezi răspunsul către Julian.
- Capcană: rezultatul unui javascript_tool care conține multe „=” / „/” poate fi blocat („Cookie/query string data”) —
  înlocuiește-le în textul întors.
- (it. 312) Telefon/tabletă (demoRun, primele 13 pași): × Pro, : Pro Decimals, fracții Pro pe 495×1100 și 1160×536,
  × Pro pe 1056×1408, : Pro Decimals pe 917×516, × Medium pe 495×1100 — 0 probleme. Reparat: căsuțele goale ale
  răspunsului la fracții erau linii (lipsea --sq: pus pe `data-demo-fracs`); în land calculul împărțirii mai mic și mai
  strâns (`[--dfs:1.9rem] land:[--dfs:1.3rem]`, `land:leading-[1.04]`) — 7726 : 2 cu 8 rânduri + balonul încap în 536px.
- Julian (21:10): vrea să VADĂ că lucrez — listă de pași (TaskCreate/TaskUpdate) + un mesaj scurt după fiecare pas, mai
  ales la rulări lungi de verificare. Spune dinainte cât durează.

### Iterația 313 — fracții: × și :, și semne + / − în test și Show me how (Julian)
- Grupe pe nivel: 5 adunări, 5 scăderi, 4 înmulțiri, 4 împărțiri (`Group.fop`, `fopOf`; carry rămâne = scădere).
  × / :: numitori 2…5 / 7 / 9 / 12 după nivel (DMAX pe fk). Rezultat niciodată întreg sau 0.
- Setup fracții: **Numbers: Positive | + / −** (`fracSigns` în hook; makeTest/makeDemo/makeQuestion primesc `sg`);
  cu + / −: `Question.fs` [±1, ±1], cel puțin una negativă; fără semne scăderea rămâne ≥ 0. Rezultat în istoric `sg`.
- Model: `fracCalc(fr, fop, fs)` (simplificat, semnul pe numărător); `fracOf`/`fracVal` cu semn (−5/6 → −5006);
  answerText „−5/6”; exprText „(+1/2) : (−3/5)”; fracChoices pe fop: × — în cruce, numitorii păstrați, sus adunat; : —
  fără întoarcere, prima întoarsă; cu semne întâi „semnul greșit”.
- UI: `Signed` (paranteze, + verde / − roșu), `SFrac` (fracție cu semn dintr-un număr), FracLine cu semne (font /11);
  răspunsul scris are în față un buton ± (`fneg`, aria-pressed) când întrebarea are semne.
- Show me how fracții rescris (`demoStepsFrac`): rândurile de lucru vin gata în pas (`pane.wr`, `pane.asg` = semnul
  răspunsului); × — „Signs first” (aceleași → +, diferite → −), „top × top, bottom × bottom” (fără numitor comun);
  : — „turn it upside down and multiply” (rândul 2/3 : 4/5 = 2/3 × 5/4); + / − cu semne — „(+3) − (−6) = (+9). Taking
  away (−6) is the same as adding (+6)”, „A + and a −: take the smaller from the bigger, keep the sign of the bigger”.
- Verificat: desktop Show me how Medium cu semne, 4 exemple pas cu pas (0 probleme); testul Pro cu semne, scris și
  choice pe 1456×828, 495×1100, 1160×536, 1056×1408, 917×516 (0 suprapuneri, nimic în afara ecranului); pe telefon:
  (−3/7) : (−5/12) scris 36/35, butonul ± comută − / +, Saved, Score 1/18 ✓; Show me how Pro cu semne pe 495, 1160,
  1056 (primii 13 pași): 0 probleme.

### Iterația 314 — „Back to Testing” în test / rezultat / Show me how (Julian)
- TestWindow `backLabel`; MathExplorer `inTest` = testOp && (phase !== 'setup' || demo) → „← Back to Testing”, altfel
  „← Back to Learning” (ca înainte). `backFromFrame`: setup → Learning; test în curs sau Show me how → LeaveTestDialog cu
  `toTesting` („If you go back to Testing now…”), Yes → cancel / endDemo și rămâne în Testing (setup); rezultatul
  (done) → direct la setup (newTest), fără întrebare. Comutatorul Learning/Testing de sus și taburile — neschimbate.
- Verificat (backFlow) desktop și 495×1100: setup→Learning, running→Testing (dialog, Yes → setup în Testing), demo →
  Testing (No rămâne, Yes → setup), done → setup direct, setup → Learning mode.
- (it. 314, verificare cerută de Julian) backVis pe 495×1100, 536×1160, 1160×536, 917×516, 1056×1408: în setup, test,
  dialog, Show me how (+ dialog), rezultat — butonul în ecran, dialogul în ecran, butoanele dialogului separate, balonul
  în ecran. „Suprapunerile” raportate erau controalele Learning de SUB cadrul testului (elementFromPoint în mijlocul
  butonului = butonul; doar colțurile rotunjite dau părintele). Observat, NEschimbat (era și înainte, it. 277): în
  landscape 1160×536 cadrul testului urcă peste rândul taburilor estompate, iar numele lor se văd ușor prin capul
  cadrului, în spatele „Back to Testing”.

### Iterația 315 — Show me how vorbește (Julian)
- ExplainBalloon exportă `voiceSay(text,key) → {ready, done}`, `voiceHush/Pause/Resume`, `sayParts`, `useVoiceProg`,
  `setVoiceOn` / `useVoiceOn` (aceeași cheie `math-explorer-voice` ca Learning: difuzorul e comun), `VoiceControls`
  (difuzor + meniul ▾ al vocilor; meniul e în portal pe body, fixed, z-300, se întoarce în sus când nu are loc,
  se închide la scroll/resize — pe telefon îl acopereau Close/Autoplay).
- Demo (AdditionTest): hintul „Press Play to start the demo.” e citit, cuvintele se fac verzi cumulativ, Play e
  luminat ca la hover cât se spune „Play”; fiecare pas citit cu cuvinte verzi (`markSaid`, index pe poziția
  caracterelor); Autoplay așteaptă vocea (+600 ms) când e pornită; Pause/Play pun vocea pe pauză / o reiau; « »
  recitesc pasul; Close pune pe pauză (Stay reia); ieșirea o oprește. `spokenText`: „:” = divided by, „ r ” =
  remainder, „→·” pauze, fără paranteze.
- Balonul: difuzorul sus-dreapta (sm+) / jos-dreapta (telefon). Landscape: balonul apărea cu animație și era măsurat
  mic → rămânea sub marginea cadrului (1160×536, 917×516); acum `scrollIntoView` încă o dată la 520 ms.
- Verificat (vLayout, voce stub) adunare (beginner), împărțire și fracții (pro) pe 495×1100, 536×1160, 1160×536,
  917×516, 1056×1408, 1456×828: hintul și difuzorul în ecran, balonul în ecran la 8 pași, difuzorul nu acoperă
  cuvintele, balonul nu acoperă tabla, meniul vocilor în ecran și deasupra. Vocea reală (Kokoro) NU a fost ascultată
  în testele automate.


### Iterația 316 — Lessons (Julian): adunarea predată de la zero
- Plan (Julian, 2 Dec 2026): al treilea mod **Lessons** (Learning · Lessons · Testing). Adunarea întâi; când e gata și
  bună, celelalte operații la fel. Lecții progresive: Basic 1 Units and tens · 2 Adding 1 digit (<10) · 3 Making 10 and
  more · 4 2 digits no carry · 5 2 digits with carry · 6 3 digits · 7 Big numbers (până la 12) ; Advanced 8 Decimal
  numbers · 9 Numbers with a minus (it. 321, gata) · 10 Decimals with plus and minus (it. 321, gata). Fiecare lecție: **Learn**
  (imagini + balon cu voce, cuvinte verzi) → **Show me** (3–4 exemple random = Demo din AdditionTest; More examples) →
  **Try it** (copilul face pașii, cu corectare: it. 322, gata) ; **How to use** pentru Lessons: it. 323, gata.
- Cod: `components/testing/Lessons.tsx` (LESSONS, pagini cu numere random, PlaceNum / Blocks / Dots / MiniColumn,
  useLessons — progres în localStorage `math-explorer-lessons` {id: {learn, show}}, LessonsView, Learn, Lesson,
  LeaveLessonDialog). `additionModel.makeExamples`. `Demo` exportat, cu `lesson` (titlu, culoare, More examples, Next
  lesson, onDone; fără inelul de scor; greșeala comună abia de la al doilea exemplu). SlideToggle acceptă N opțiuni
  (`knobs` = culorile butonului); ModeToggle 3 părți, 14rem, Lessons = violet. MathExplorer: `framed` (Lessons sau
  Testing: aspectul cu cadru) vs `testing` (doar testul); ControlsColumn `lessons` = coloana ascunsă; TestWindow `kind`
  („Addition · Lessons”), înapoi: „Back to Lessons” din lecție (întrebare dacă rulează Show me), „Back to Learning” din
  listă. Tabul altei operații în Lessons → Learning acolo (ca în Testing); altă operație cu Lessons deschis → mesaj
  „coming soon” + Addition lessons. HowToUse: ultima oprire pomenește Lessons, apasă la 0.84 (Testing).
- ATENȚIE la teste: `.click()` (detail 0) pe comutator trece acum la URMĂTOAREA parte (learning → lessons); pentru
  Testing clic real pe treimea dreaptă.
- Verificat (it. 316, lCheck: iframe, voce fără clic real = nu vorbește): lecțiile 1 (+2), 5, 8 pe 495×1100, 536×1160,
  1160×536, 917×516, 1056×1408, 1456×828 — balonul, « Back / Next în ecran, nimic suprapus, desenul nu iese din cutie;
  Show me: Play în ecran, balonul demo în ecran la 6 pași; Show me până la capăt (lecția 2): More examples / Next lesson,
  bifa ✓ Show me salvată. Comutatorul: Learning → Testing → Lessons → lecție → Testing → Learning. Landscape: « Back /
  Next ieșeau sub margine la lecția 1 → se aduce în ecran balonul + butoanele, desenul ×0.8 în `land`.
  NEVERIFICAT: vocea reală (Kokoro) în Learn.

### Iterația 317 — taburile operațiilor animate (Julian; cerut în 10 minute)
- OperationTabs: la schimbarea tabului, tab VECIN → un strat (`slideRef`, absolut în nav) alunecă din tabul vechi în
  cel nou (560ms, ease-in-out), nuanța trecând din culoarea veche în cea nouă (WAAPI); nuanța tabului nou apare la
  final. Tab mai DEPARTE → nuanța noului tab „urcă din fundal” (scale 0.72→1 + fade, ușor overshoot). U-ul colorat al
  liniei apare după. Textul își schimbă culoarea în 300ms. prefers-reduced-motion: fără animație.
- Verificat (tabTest, poziția stratului la fiecare 100ms): 1456×828, 495×1100, 917×516 — alunecă lin, rămâne în rândul
  taburilor, nuanța finală vizibilă. NEVERIFICAT: 536×1160, 1160×536, 1056×1408 (cerut rapid).

### Iterația 318 — numele operației animat, în pas cu tabla (Julian)
- Title: `key={label}` + `animate-title-in` (PageStyles titleIn: scris de la stânga la dreapta cu clip-path, coboară
  0.5rem, fade; 0.8s, aceeași curbă ca opBoardIn). Nu la deschiderea paginii (`first` ref). Merge și în Testing / Lessons.
- Verificat (tt): 1456×828 și 495×1100 — opacitatea titlului = a tablei la fiecare 180ms (în pas), la final fără clip,
  la încărcare fără animație; captură la 200ms: se scrie de la stânga. NEVERIFICAT pe celelalte 4 ecrane (aceeași CSS).

### Iterația 319 — numele operației alunecă dintr-o parte (Julian: it. 318 „prea searbădă”)
- Title: prop `index` (poziția tabului); noul nume vine din STÂNGA dacă tabul nou e la stânga celui vechi, din DREAPTA
  dacă e la dreapta (4rem + fade, 0.8s, aceeași curbă ca tabla). PageStyles titleFromLeft / titleFromRight (titleIn
  scos). Verificat (tt) 1456×828 și 495×1100: direcția corectă, opacitatea titlului = a tablei la fiecare 160ms.

### Iterația 320 — numele: modelul B (Julian) + Addition animat și el
- Title: numele vechi IESE într-o parte (copie absolută aria-hidden, titleToLeft / titleToRight, 0.6s, fade) cât cel
  nou INTRĂ din cealaltă (0.8s, ca tabla). Bug it. 319: „Addition” nu se anima (comparam cu primul nume) → acum
  contor `n` al schimbărilor. Verificat (tt) 1456×828 și 495×1100: Add→Div, Div→Add, Add→Mul, Mul→Add — direcțiile
  bune, copia veche dispare la final.

### Iterația 321 — Lessons 9 (numere cu minus) și 10 (zecimale cu +/−) (Julian)
- Question: `sx` (adunarea scrisă cu semne), `sr` (răspunsul cu semn), `sn` ('a' / 'b' / 'ab'), `sneg` (numărul mai
  mare are minus); a, b = numerele FĂRĂ semn, `op` = calculul în coloană (ambele cu minus → add; semne diferite → sub,
  mare − mic). AdditionTest `demoStepsSigned`: regula semnelor (2–3 pași), apoi pașii obișnuiți de adunare / scădere
  (fără ultimul „well done”), apoi „So −74 + 61 = −13 ✓”; în Demo un rând `data-demo-signed` deasupra coloanei
  („−74 + 61 = ?”, la final răspunsul, roz dacă e negativ). DemoStep `signedDone`.
- Lessons: `NumberLine` (−10…10 sau −5…5 cu jumătăți; 0 alb, minus roz, plus verde; punct de start cyan, săgeată
  animată `animate-grow-x`, punct de sosire amber), `signedExample` ('nb' −A + B, 'pb' A + (−B), 'nn' −A + (−B)),
  `MiniColumn sign`. L9: 5 pagini (sub zero, + pozitiv → dreapta, + negativ → stânga, aceleași semne, semne diferite);
  exemple 2 cifre. L10: 4 pagini cu zecimale (dreapta cu jumătăți, regulile, −A + B cu 0 scris, rezultat); exemple cu
  zecimale (beginner / medium).
- Verificat (lCheck) L9 și L10 pe 495×1100, 536×1160, 1160×536, 917×516, 1056×1408, 1456×828: paginile Learn (balon,
  « Back / Next în ecran, nimic suprapus, desenul în cutie), Show me (Play, balonul și rândul cu semne în ecran, rândul
  nu acoperă balonul) la 8 momente. Dreapta numerelor era prea lată pe telefon portrait (425 > 400) → 16.5rem sub sm.
  Exemplul −74 + 61: pașii semnelor, scăderea 74 − 61, „So −74 + 61 = −13 ✓”, răspunsul roz sus. NEVERIFICAT: vocea reală.

### Iterația 322 — Try it (Julian: copilul face singur pașii)
- `components/testing/TryIt.tsx`: `plan(q)` → pașii de cerut: cifra răspunsului pe coloană (adunare: cu transportul
  intrat; scădere: cu împrumutul, explicat în întrebare), transportul 1 în căsuța verde (sau în față la ultima coloană),
  la lecțiile cu minus întâi „Same / Different signs”, „Add / Subtract”, la final semnul răspunsului. `Board` (căsuțe ca
  în test, coloana întrebată luminată, 0-urile de aliniere punctate, punctul între unități și zecimi), tastatură 0–9
  (și tastatura fizică), butoane pentru alegeri. Greșit: balon roșu cu de ce + „Try again”, căsuța tremură (shakeX);
  a doua greșeală: „I'll write it for you” și se scrie singur. 3 exerciții noi random pe rundă, „Next exercise”, la
  final „Try more” / Next lesson; bifă ✓ Try it (progress.try), „Start here” cere și Try it. Totul citit cu voce,
  cuvinte verzi (cheie 800_000+). `data-expect` pe tastatură = răspunsul (pentru teste).
- Lessons: tabul 3 Try it activ; Show me → „Try it »”; Back to Lessons întreabă și din Try it.
- Verificat (solve: rezolvă singur, o greșeală intenționată la primul pas, măsoară la fiecare pas): lecțiile 3, 5, 8,
  9, 10 pe 495×1100, 536×1160, 1160×536, 917×516, 1056×1408, 1456×828 — balonul, tastatura, Next / Finish în ecran,
  tabla nu acoperă balonul, nu iese din cutie, mesajul „Not quite” apare, finalul „All done”. Găsit și reparat: punctul
  zecimal era după zecimi (58. în loc de 5.8). NEVERIFICAT: vocea reală.

### Iterația 323 — How to use pentru Lessons (Julian)
- HowToUse `LESSON_STOPS` (10 opriri, aceeași mână / balon / voce / cuvinte verzi): comutatorul, cardurile (Start here),
  bifele, Advanced, deschide lecția 2 (Learn: imaginea, Next apăsat de mână), difuzorul, cele 3 părți (Try it apăsat),
  Try it pe lecția 5 (mâna apasă tasta corectă), Back to Lessons. Fiecare oprire își pune singură lecțiile cum îi
  trebuie (`intro`: toList / toLesson) → Back / Next din bara turului merg din orice punct. La final: lista.
- `components/testing/lessonsTour.ts`: `lessonsTour` {on, open, close, now} — umplut de useLessons; `on` cât merge turul:
  Learn și Try it nu-și mai spun singure textul (vorbește turul). MathExplorer: butonul How to use și în Lessons (doar
  Addition; închide lecția deschisă), ExplainBalloon randat și în Lessons cât merge turul, HowToUseTour `lessons`.
  Chei distincte (frame-lessons / frame-test / tour-lessons): două `lessons` dădeau eroare de chei duplicate.
- Verificat: turul cu Next pe 6 ecrane (balonul în ecran, nu sub bara turului; la final bara dispare, lista e acolo);
  917×516 oprirea 5: balonul ieșea jos → cardul centrat (scrollIntoView center). Rulat natural pe 495×1100: opririle
  vin la rând, lecția se deschide, Next schimbă imaginea, Try it: mâna apasă cifra corectă (5 scris). NEVERIFICAT:
  vocea reală a turului în Lessons.

### Iterația 324 — Lessons pentru scădere (Julian: „la fel”)
- Lessons.tsx `SUB_LESSONS` (op: 'sub'): Basic s1 Taking away (AwayDots: buline tăiate) · s2 2 digits no borrowing ·
  s3 2 digits with borrowing (MiniColumn `fix`: cifra tăiată roșu + noua valoare deasupra) · s4 3 digits (împrumut
  peste 0: 0 → 9) · s5 Big numbers ; Advanced s6 Decimals · s7 Numbers with a minus (dreapta numerelor; „scăderea =
  adunarea opusului”) · s8 Decimals with + / −. `subExamples` (împrumut care contează), `signedSubExample` ('sb' mic −
  mare, 'nn' negativ − pozitiv, 'mn' minus un negativ) cu `sv` = adunarea opusului. `lessonsOf(op)`; LessonsView `op`;
  Lesson primește lista; TryIt `word` („subtractions”). Progres pe id-uri (s1…).
- Demo `demoStepsSigned`: cu `sv` întâi pasul „A trick: subtracting… = adding its opposite”. TryIt: cu `sv` întâi
  alegerea adunării corecte (sv vs. semnul neschimbat), apoi regulile ca la adunare.
- MathExplorer: în Lessons tabul altei operații rămâne în Lessons (`fromLessons`; tabul propriu → Learning); lecția
  deschisă se închide la schimbarea operației; How to use mutat în rândul cadrului (TestWindow `extra`) — sub titlu
  acoperea „Back to Lessons” pe desktop (greșeală din it. 323). Turul: carduri după poziție (nu după id), Try it pe
  `lessonsTour.tryAt` (adunare 4, scădere 2).
- Verificat: Try it rezolvat automat (cu o greșeală) s3, s7 pe 6 ecrane, s1 / s6 / s8 pe 495×1100 și 1456×828; Learn +
  Show me s1, s4, s7 pe 6 ecrane (+ s8 pe 1056×1408); turul pe 1456×828, 495×1100, 917×516. Dreapta numerelor prea lată
  pe tabletă (577 > 559) → 17.5rem. NEVERIFICAT: s2, s5 separat; vocea reală.

### Iterația 325 — fereastra Lessons: aceeași lățime, nu mai acoperă comutatorul (Julian)
- Cauze: (1) marginea stângă a cadrului se măsura din zona tablei — în Lessons fără coloana de control → alt loc;
  (2) se măsura titlul cu getBoundingClientRect în timp ce alunecă (it. 319/320) → 4rem greșit; (3) comutatorul are
  14rem din it. 316. TestWindow: `fixed` (Lessons) = marginea stângă la 0.6rem (FIXED_GAP) după cel mai lat titlu
  (MULTIPLICATION) sau după comutator, oricare e mai la dreapta → aceeași lățime la toate operațiile (1456×828: 1039px,
  Fractions avea 1019 → +20px, cum a cerut Julian). Testing: marginea niciodată peste comutator. Titlul măsurat din
  layout (`h1Left`: offsetLeft), nu din desenul animat.
- Verificat (meas / measT): Lessons la toate 5 operațiile pe 1456×828, 1920×1080, 1280×800, 1160×536, 1056×1408 —
  lățime egală, fără suprapunere; Testing pe 1456×828, 1056×1408 — fără suprapunere.
- GĂSIT, NEREPARAT (exista dinainte, de verificat cu Julian): Learning la 1456×828 — banda Explain to Me / New
  Numbers / Stop nu încape în antet (useHeaderBand), coboară în coloană și iese sub panou (Explain la 802–846, panoul
  se termină la 814; pagina derulează 929px).

### Iterația 326 — Lessons cu 20px mai lată la stânga; tabletă: comutatorul nu mai stă peste taburi (Julian)
- TestWindow `fixed`: marginea = după cel mai lat titlu + 0.6rem − 20/22rem (MORE_LESSONS), dar niciodată peste
  comutator. Fiindcă ajunge sub ultimele litere din MULTIPLICATION, cadrul Lessons începe sub caseta titlului (+0.15rem)
  la toate operațiile (1456×828: L 385, W 1059, T 89). Unde e limitat de comutator (land: 1160×536, 1280×800) nu se
  poate mai la stânga.
- GĂSIT pe tabletă (1056×1408) și desktop 1280×900 (desk, sub lg): taburile au rândul lor sub titlu, iar comutatorul
  (desk:absolute) stătea PESTE ele; cadrul pornea de sus, peste taburi (și în Testing). Title: comutatorul e
  absolut doar `desk:lg`, altfel în flux între titlu și taburi; MathExplorer `desk:lg:mt-[2.875rem]`; TestWindow:
  cadrul sub taburi și când taburile se întind sub el (`nav.right > x`); Lessons sub titlu + comutator + taburi →
  toată lățimea panoului (GAP).
- Verificat (chk: comutator/taburi/titlu/cadru fără suprapuneri, în Learning, Lessons, Testing): 1056×1408, 1280×900,
  1456×828, 1920×1080, 1160×536, 1280×800, 495×1100, 917×516. Rămâne (dinainte): Learning derulează la 1456×828
  (929px), 1280×900 (1045px), 1160×536 — banda Explain to Me coboară în coloană.

### Iterația 327 — Testing și Lessons: aceeași fereastră peste tot (Julian)
- TestWindow: o singură regulă pentru ambele moduri (prop `fixed` nu mai e folosit): marginea stângă = max(regula
  zonei tablei — loc pentru coloana de control, aceeași și când e ascunsă —, cel mai lat titlu + 0.6rem − 20/22rem,
  comutatorul + 0.6rem); fără regula „titlul propriu” (varia pe operații); sus sub caseta titlului; sub titlu +
  comutator + taburi → doar regula coloanei. MathExplorer: zona tablei are -mr pe telefon și în Lessons (`framed`) →
  aceeași lățime ca Testing. ControlsColumn: rândul CLASSIC / EQUAL DECIMALS / REMAINDER / DECIMALS ascuns în Testing
  (testul are Remainder / Decimals al lui; în land rândul intra sub fereastră).
- Verificat (cmp: Testing vs Lessons la fiecare operație): IDENTICE (poziție + mărime) pe 1456×828, 1920×1080,
  1280×800, 1160×536, 1056×1408, 1280×900; fără suprapuneri (comutator, taburi, titlu, controale). Telefon (495×1100,
  536×1160, 917×516): aceeași lățime; înălțimea diferă — în Testing deasupra sunt Time elapsed + Whole / Decimal,
  în Lessons nu (de întrebat pe Julian).

### Iterația 328 — Whole / Decimal în set-up-ul testului; telefonul fără coloană în Testing (Julian: varianta 1)
- AdditionTest Setup: rândul **Numbers** (Whole / Decimal), stilul lui Answers, doar la adunare și scădere (singurele
  teste cu zecimale), nu la Retake. useAdditionTest(float, op, setFloat) → `t.setFloat`; MathExplorer: setFloat =
  problem.chooseType (aceeași setare ca în Learning). ControlsColumn: Whole / Decimal ascuns în Testing (toate
  ecranele); pe telefon (max-md) toată coloana ascunsă în Testing (testul are ceasul lui în fereastră).
- Verificat (cmp): Testing = Lessons (poziție + mărime) pe 495×1100, 536×1160, 1456×828, 1160×536, 1056×1408; 917×516:
  aceeași poziție și lățime (înălțimea = conținutul, pagina derulează). Numbers apare la adunare, nu la împărțire;
  Decimal → „18 additions · 1 decimal”.

### Iterația 329 — ferestrele Lessons / Testing animate la schimbarea operației (Julian)
- MathExplorer `opMove` (ref): altă operație cu fereastra deschisă → `frameEnter` 'l' / 'r' (tabul nou la stânga /
  dreapta celui vechi); cheia ferestrei = mod + operație. TestWindow `enter` → animate-frame-from-left / -right
  (PageStyles frameFromLeft / frameFromRight: 3rem + fade, 0.8s, ca titlul și tabla). Intrarea în mod: tot
  animate-test-in. Testing: alt tab rămâne în Testing, la testul acelei operații (întrebare dacă rulează testul / Show
  me how — LeaveTestDialog, Yes → anulează și selectOp); tabul propriu → Learning (ca înainte).
- Verificat (anim: translate / opacity la 170ms): 1456×828, 495×1100, 917×516 — intrare Lessons / Testing (test-in),
  Lessons → Sub / Frac (din dreapta), → Add (din stânga), Testing → Div (dreapta), → Sub (stânga); fără derulare
  orizontală. 1056×1408: test pornit → tab Subtraction → „Leave the Addition test and go to Subtraction?” → Yes →
  Subtraction · Test (set-up).

### Iterația 330 — refactorizare: AdditionTest.tsx împărțit + testele salvate (Julian: „mai repede, aceeași calitate”)
- AdditionTest.tsx (2.660 linii) → împărțit AUTOMAT (script /home/claude/refac/split.py: blocuri de nivel 0 → fișiere,
  importurile calculate): `testUi.tsx` (butoane / culori / Column / Num / Frac / DivLine / TestDialog / LeaveTestDialog /
  ResumeTestDialog), `TestSetup.tsx`, `TestRunning.tsx`, `TestDone.tsx`, `demoSteps.tsx` (pașii Show me how, toate
  operațiile, DemoPane, demoCell), `TestDemo.tsx` (Demo, nodeText / markSaid / saidMarker). `AdditionTest.tsx` = intrarea
  (AdditionTestView) + re-exporturi (restul aplicației importă tot de acolo). Codul neschimbat, doar mutat.
- TESTE SALVATE: `claude-tools/layout-tests.js` → obiectul `T` (open, mode, tab, snap, frames, anim, lesson, solve, tour,
  run / poll, save / restore). Încărcare: `mkdir -p public && cp claude-tools/layout-tests.js public/__claude-tests.js`,
  în tab `fetch('/__claude-tests.js').then(r=>r.text()).then(s=>{sessionStorage.mxT=s; eval(s)})`, apoi
  `mv public/__claude-tests.js claude-tools/.served-copy.js` (nu rămâne în public). După reload: `eval(sessionStorage.mxT)`.
- Verificat după împărțire: tsc, eslint 0 erori; Show me how (balonul vorbește), test pornit → Cancel → set-up, test
  → Finish anyway → rezultatul (Score 0 / 18), lecția a5 Learn + Show me (495×1100), Try it s3 (495×1100),
  ferestrele Testing = Lessons (1456×828).

### Iterația 331 — refactorizare: Lessons.tsx împărțit; vocea pe useSyncExternalStore
- Lessons.tsx (~650 linii) → `lessonPics.tsx` (desenele: PlaceNum, Blocks, AwayDots, Dots, MiniColumn, NumberLine,
  culorile), `lessonExamples.tsx` (numere random, exemplele, tipurile LessonDef / Page), `lessonsAdd.tsx` (LESSONS),
  `lessonsSub.tsx` (SUB_LESSONS), `useLessons.tsx` (lecția deschisă, progresul); `Lessons.tsx` = lista, o lecție, Learn
  (+ re-export useLessons). Același script (split.py: acum ia și comentariile de sus și `import type {…}`).
- ExplainBalloon: `useVoiceProg` și balonul din Learning citesc locul vocii cu useSyncExternalStore (subscribeProg /
  getProg) în loc de useState + useEffect.
- Verificat: tsc, eslint 0 erori; VOCEA REALĂ (clic real pe Next în lecția 2): cuvintele se fac verzi 2/13 → 13/13 în 6 s;
  T.lesson a9 (1456×828), s3 (495×1100), T.solve s7 (917×516), a8 (1056×1408), T.tour scădere (495×1100) — toate ok.
- MathExplorer: făcut în it. 332.

### Iterația 332 — refactorizare: MathExplorer mai ușor (components/explorer/usePageModes.ts)
- `useTests(problem)` → {test (al operației), all: [[hook, op]…]} — cele 5 teste + setFloat; `useLeaveGuards(leave,
  back, onBack)` — „Leave site?” + butonul Back al telefonului; `useFrameEnter(activeOp, mode)` — 'l' / 'r' / null;
  `useEnterAnimations(panelRef, entering, done, activeOp, framed, OP_ENTER_MS)` — intrarea înapoi în Learning + tabla
  altei operații. Logica modurilor (changeMode, backFromFrame, fromLearning / fromLessons / fromTest, dialogurile) a
  rămas în MathExplorer (legată de prea multe stări; de mutat doar dacă mai crește). MathExplorer: 488 → 452 linii.
- Verificat: tsc, eslint 0 erori; T.anim 1456×828 (Lessons / Testing intrare + alunecare); tabla altei operații
  (data-op-enter); înapoi în Learning (8 elemente cu data-enter-dir, apoi curățate); Back al „telefonului” în test →
  „Do you really want to leave this test?”; comutatorul în test → aceeași întrebare; test lăsat → la redeschidere
  „Continue your unfinished test?” → Continue → testul; T.frames 495×1100 (Testing = Lessons).

### Iterația 333 — preventiv pentru telefoane lente: încărcare la nevoie (Julian)
- Măsurat înainte (perf.py în /home/claude/mxiter, playwright pe app.html, CPU ×4): pornire ~0.8s, o pauză de
  50–140ms la tab / Show me how; Chrome-ul lui Julian 100–120fps. Nicio problemă reală — făcut preventiv.
- MathExplorer: testele (AdditionTest…), lecțiile (Lessons…) și turul (HowToUse) cu React.lazy + Suspense; încărcate
  oricum când pagina e liberă (requestIdleCallback, `preload`), ca Testing / Lessons să nu aștepte. Ca să nu tragă
  modulele mari la pornire: HowToUseButton în fișierul lui (explorer/HowToUseButton.tsx), LeaveLessonDialog în testUi,
  MathExplorer importă dialogurile din testUi și useLessons din useLessons.
- ExplainBalloon: vocea naturală (Kokoro, ~24 MB prima dată) pornește la încărcare abia când pagina e liberă
  (`loadKokoroSoon`), nu în timpul pornirii; până e gata vorbește vocea browserului (ca înainte).
- Verificat (Chrome, dev): la pornire doar page.js; AdditionTest / Lessons / HowToUse la ~770ms (idle); Kokoro la ~770ms
  (înainte 612ms). Testing / Lessons / turul se deschid; Try it a5 ok; ferestrele la fel; VOCEA REALĂ: 13/13 cuvinte
  verzi. În build-ul single-file al paginii de schimbări câștigul nu se vede (tot codul e într-un fișier).

### Iterația 334 — alunecarea ferestrei mai lentă și mai lină (Julian: „un pic cam bruscă”)
- PageStyles: frameFromLeft / Right 1.2s (era 0.8s), ease-out cubic (0.33, 1, 0.68, 1) în loc de quint, de la 2.5rem și
  opacitate 0.15 (nu 0: fereastra veche dispare imediat, pagina nu mai clipește goală). Titlul, în Lessons / Testing
  (panoul are `data-framed`), la fel de lent (1.2s; ieșirea celui vechi 0.9s); în Learning titlul rămâne 0.8s, cu tabla.
- Verificat (T.anim, translate / opacitate la 170ms): 1456×828, 495×1100, 917×516, 1056×1408 — Lessons → Sub / Add,
  Testing → Div: 35 → 21 → 11 → 5 px (înainte 21 → 4 → 1), fără derulare laterală; titlul în Testing 49 → 23 → 8 → 2 px.
