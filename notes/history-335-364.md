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

### Iterația 342 — cardurile din Lessons mai înalte, mai aerisite (Julian; toate operațiile)
- Lessons.tsx `Card`: lățimea neschimbată; sus cercul + titlul (neatinse) și subtitlul cu 3px mai jos (gap 0.4rem);
  etichetele (Learn / Show me / Try it / Start here) pe rândul lor, jos (mt-auto, pt-3.5), de la marginea stângă a
  cercului; PILL: 0.7rem (era 0.62), px 0.45rem, py 0.18rem, colț 0.3rem (era rotunjit complet), gap 4px.
- Aceeași înălțime: grila are auto-rows-fr (pe secțiune), iar unde două coloane sunt înguste (`@container`, grila sub
  32rem, de la sm: tabletă portrait, telefon landscape) min-h 9.8rem, ca Basic și Advanced să fie la fel.
- Măsurat la toate 5 operațiile: 1456×828 și 1180×820 toate 99px; 390×844 toate 99px (lățime 325); 820×1180 și 844×390
  toate 157px (acolo titlul și etichetele trec pe două rânduri — lățimea nu s-a schimbat). (Înălțimile s-au schimbat în it. 343.) Turul găsește la fel „Start
  here” (.bg-violet-500).

### Iterația 343 — Learn / Show me / Try it pe card sunt butoane (Julian: „copilul e tentat să apese pe ele”)
- Lessons.tsx `Card`: cardul e un div role="button" (un buton nu poate conține butoane), tot el deschide lecția la Learn
  (click, Enter, Space). Learn / Show me / Try it sunt `<button data-lesson-go="learn|show|try">` → ls.openLesson(i, at),
  direct la partea aceea (stopPropagation).
- Aspect: PILL 0.74rem, px 0.6rem, py 0.32rem, colț 0.3rem; fond în gradient închis, umbră dedesubt (0 2px 0) și umbră
  moale; hover: marginea violet (nefăcut) sau verde deschis (făcut) + strălucire, brightness 1.25; apăsat: coboară 2px,
  umbra devine interioară.
- Start here nu mai e în rând: o etichetă pe marginea de sus a cardului, dreapta (absolute, -top 0.5rem), ca cele trei
  butoane să încapă pe un rând; grila are gap-y-3 (era 2) ca eticheta să nu atingă cardul de deasupra.
- Înălțimi (toate 5 operațiile): 1456×828, 1180×820, 390×844 toate 104px; 820×1180 și 844×390 toate 170px (min-h
  10.6rem acolo; butoanele trec pe două rânduri). Nimic nu iese din card.
- Turul How to use (oprirea cu etichetele): textul spune acum că sunt butoane care duc direct la partea respectivă (la
  toate operațiile). Back to Lessons din Show me / Try it întreabă „Leave this lesson?” — ca înainte.
- Verificat: Try it pe lecția 3 (scădere, click real) → Try it deschis; Show me pe lecția 5 → Show me; cardul lecției 2 →
  Learn; hover: marginea violet + brightness 1.25.

### Iterația 344 — „Voice only”: cuvintele din balon ascunse, doar vocea (Julian: copiii de clasa 1 citesc greu)
- Implicit ca înainte: voce + text. Butonul nou **Aa** lângă 🔊 ▾ în balon („Voice only” / „Show the words”) ascunde
  cuvintele; setarea e una pentru toată aplicația, ținută minte (localStorage `math-explorer-voice-only`). Apăsat cu
  vocea oprită, pornește și vocea. Cu vocea oprită, cuvintele revin mereu (copilul nu rămâne fără explicație).
- În locul cuvintelor (VoiceOnly, VoiceControls.tsx): un difuzor ale cărui unde pulsează și un inel care se lărgește cât
  vorbește (useVoiceProg: cheia balonului, w < Infinity), și butonul **Say it again** (spune din nou textul balonului).
  În Try it, la răspuns, apare și ✗ roșu / ✓ verde lângă difuzor; tabla, căsuța luminată și scuturatul rămân.
- Unde: Learn (Lessons.tsx), Show me (TestDemo.tsx — deci și Show me how din Testing; fără rândul „↳ The 1 came from”),
  Try it (TryIt.tsx). Baloanele au sm:pr-[6.4rem] (era 4.6) pentru cele trei butoane. PageStyles: voiceWave, voiceRing.
- Încă NU: balonul din Learning (Explain to Me) și turul How to use — pasul următor.
- Verificat: click real pe Aa → balonul arată difuzorul + Say it again; Say it again → inelul apare cât vorbește, apoi
  dispare; Show me merge mai departe singur (pașii avansează); Try it greșit → ✗ + Say it again; 🔊 oprit → textul revine,
  pornit → iar doar voce. Capturi: 1456×828, 390×844, 844×390 (totul la vedere), 820×1180.

### Iterația 345 — meniul vocilor se poate derula; vocile care nu merg nu mai apar (Julian)
- VoiceControls: meniul se închidea la orice „scroll” (ascultător pe window, în captură) — și la derularea lui însuși.
  Acum un scroll din interiorul meniului nu-l mai închide (derularea paginii, resize, click în afară îl închid ca înainte).
- Vocile dispozitivului: la alegere, vocea e încercată întâi, în tăcere („.”, volum 0, onstart în 3 s). Dacă nu pornește,
  e scoasă din listă pentru totdeauna (localStorage `math-explorer-voice-bad`), apare 3.5 s „… isn't available on this
  device”, iar vocea rămâne cea de dinainte. Vocile naturale (Kokoro) nu mai apar deloc dacă încărcarea lor a eșuat (înainte:
  „— could not load” și lista întreagă).
- Verificat (1456×828 și 390×844): meniul deschis, derulat cu rotița (Sandy… Rishi) — rămâne deschis; Daniel ales → încercat,
  merge, meniul se închide. O voce care chiar nu merge n-am avut de unde încerca (pe Mac-ul lui Julian toate pornesc).
  Vocea lui Julian pusă înapoi pe Michael (kokoro:am_michael) după test.

### Iterația 346 — „interzis” în roșu pe butoanele balonului (Julian)
- Aa (Voice only pornit): linia care taie e roșie (#ff4d4d, 1.8px; era culoarea butonului), litere gri deschis (înainte
  galben). 🔊 oprit: X-ul e roșu (#ff4d4d, 1.7px) — în VoiceControls și în balonul din Learning (ExplainBalloon).
- Verificat (390×844, captură mărită): Aa tăiat cu roșu cu Voice only; difuzor cu X roșu cu vocea oprită.

### Iterația 347 — balonul crește lin când apeși Aa (Julian: „se deschide brusc”)
- useOnlyGrow(only) în VoiceControls.tsx: când Voice only se schimbă (pornit sau oprit), balonul primește o cheie nouă
  (e desenat din nou) și clasa animate-balloon-grow — nu la prima desenare (după valoarea de dinainte, nu „primul efect”:
  în dezvoltare React rulează efectele de două ori; și nu în primele 800ms, cât se citesc setările salvate).
- PageStyles balloonGrow 0.65s: din 0.72 și opacitate 0.15, trece puțin de mărime (1.03 la 60%), apoi se așază.
- Folosit în baloanele din Learn, Try it și Show me (TestDemo: în locul lui animate-dialog-in, doar după Aa).
- Măsurat (1456×828, click real pe Aa): scale 0.72 → 0.81 / 0.96 / 1.02 / 1.03 / 1.01 / 1.00 la 0 / 100 / 200 / 300 /
  400 / 500 / 600ms, opacitatea 0.15 → 1 în ~300ms. La fel la întoarcere (text) și în Try it; la deschiderea lecției nu.

### Iterația 348 — numărarea la „Units and tens”, Autoplay în Learn, pătrățele mai rare (Julian)
- Numărarea: textul paginii are propoziții „Let's count: 1, 2, 3.” (citite de voce, cuvintele se fac verzi ca peste tot);
  desenul aprinde în roșu (#ff4d6d, COUNTED, cu puls countPulse) câte a numărat vocea, cu numărul deasupra. lessonCount.tsx:
  cu vocea pornită — după locul vocii în cuvinte (useVoiceProg: propoziția și cuvântul); cu vocea oprită, în tur sau înainte
  de primul click real (voiceAllowed) — numără singur, 650ms pe număr, de la 1.2s, numărătorile una după alta.
- „Units and tens”: pagina unităților numără unitățile; pagina zecilor numără întâi cele 10 pătrățele ale primei zeci, de sus
  în jos (numărul lângă pătrățelul numărat), apoi zecile de la stânga la dreapta (1, 2, 3… deasupra barelor).
- Blocks: spațiu mai mare — pătrățelele 0.2rem (era 0.08), zecile 0.6rem (era 0.35), chenarul zecii 0.15rem.
- Autoplay | Step by step în Learn (SlideToggle, ținut minte: `math-explorer-lessons-autoplay`, implicit Step): pe Autoplay
  pagina trece singură la 1.4s după ce vocea a terminat (vocea oprită: max(3s, 1.2s + 60ms pe literă, numărarea + 1.5s));
  ultima pagină așteaptă (Next / Show me). Cu vocea oprită, „heard” (Next strălucește) așteaptă și numărarea.
- Telefon landscape: comutatorul stă pe același rând cu « Back / Next (9.5rem), trece pe rând separat doar când nu încape
  (ultima pagină, „Next lesson »”).
- Verificat: cu vocea (click real) numărarea ține pasul cu cuvintele („3,” → 2–3 aprinse, „8,” → 7, apoi zecile 4, 5, 6);
  fără voce 1 → 10 în ~6.5s, apoi barele; Autoplay: pag. 3 → 4 → 5 → 6 singur, se oprește la 6; capturi 1456×828,
  844×390, 390×844. Cu vocea naturală, aprinderea vine cu o fracțiune după cuvânt (locul cuvântului e estimat).

### Iterația 349 — numărarea peste tot în desenele de bază + balonul la Aa mai lent (Julian)
- „Units and tens”: pagina sutelor numără sutele (Blocks h: pătrate de 10 × 10, mov), apoi zecile, apoi unitățile (m are
  1–3 sute, 1–4 zeci, 1–6 unități ca să încapă); „1 ten / 1 unit” la singular (pl()).
- Numere mari (a? „Big numbers”): „Let's count the places, from the right: 1 … 6” — fiecare cifră se aprinde (chenar roșu)
  cu numărul locului deasupra (PlaceNum cPlaces).
- Adunare a2: albastrele numărate, apoi galbenele, apoi toate împreună; a3: toate (până la 18). Scădere s1: toate, apoi
  ce a rămas. Înmulțire m1: grupurile (chenar roșu + număr deasupra), apoi toate bulinele, grup după grup. Împărțire d1:
  toate, apoi bulinele unui prieten; d3: ce rămâne.
- Bulinele numărate: inel roșu + numărul înăuntru (DotNum), culoarea lor rămâne (albastru / galben se disting).
- Balonul la Aa: balloonGrow 1.1s (era 0.65), cubic-bezier(0.45, 0, 0.25, 1), din 0.75 / opacitate 0.1. Măsurat (390×844):
  0.75 / 0.79 / 0.88 / 0.96 / 1.00 / 1.02 la 100 / 200 / 300 / 400 / 500 / 600ms, așezat la ~1s.
- Verificat: cu vocea (a1 sute: aprinderea vine la „1,” din propoziția sutelor, apoi zecile, apoi unitățile); fără voce, rulat
  automat: a2 (3 + 6, apoi 7), s1 (9, apoi 6 rămase), m1 (4 grupuri, apoi 12), d1 (6, apoi 3), d3 (2) — numerele corecte;
  capturi 390×844 (a1 sute, m1).

### Iterația 350 — balonul la Aa se strânge / se lărgește lin, nu mai dispare și reapare (Julian)
- useOnlyGrow (cheie nouă + creștere din 0.75) scos, cu balloonGrow din PageStyles. În loc: useOnlyMorph(only) în
  VoiceControls.tsx — ține minte mărimea balonului la fiecare desenare; când Voice only se schimbă, pune lățimea și
  înălțimea vechi, apoi le lasă să alunece la cele noi (0.9s, cubic-bezier(0.45, 0, 0.25, 1), overflow ascuns), apoi le
  șterge. Conținutul nou apare treptat (fadeSlow 0.9s în Learn și la VoiceOnly; animate-text-in în Try it / Show me).
- Folosit în Learn, Try it, Show me (TestDemo păstrează animate-dialog-in la fiecare pas).
- Măsurat (1456×828): cu text → doar voce 576×95 → 575 / 569 / 552 / 520 / 497 … → 278×60; înapoi 281 → 302 / 358 /
  441 / 504 / 540 / 565 / 574 → 576×95 la 100–800ms. Prima apăsare imediat după deschiderea lecției, cât vocea naturală
  își pregătește sunetul, alunecarea a pornit mai târziu (pagina ocupată), apoi a mers.

### Iterația 351 — pe Autoplay, « Back și Next » sunt oprite (Julian)
- Learn: cu Autoplay, « Back și Next » disabled (estompate, ca în Show me); Step by step e pauza și le repornește. Pe
  ultima pagină butonul ei (Show me » / Next lesson ») rămâne activ și strălucește când vocea a terminat. În turul How to
  use (lessonsTour.on) rămân active, ca turul să le poată arăta.
- Verificat: a2 pe Autoplay — pagina 1: ambele oprite; trece singur până la 4 / 4: Back oprit, „Show me »” activ.

### Iterația 352 — un buton oprit nu mai reacționează deloc (Julian)
- testUi PUSH (baza tuturor butoanelor 3D: RESUME, SHOW_ME, Start, Close…): `disabled:pointer-events-none` — oprit, nu mai
  are mână, nici strălucire la hover, nici apăsare (înainte doar estompat, dar se „apăsa”). Activ: mâna, ca înainte.
- Se aplică peste tot unde un astfel de buton e oprit (Back pe prima pagină, Back / Next pe Autoplay, « » din Show me…).
- Verificat (a2, Autoplay): Next și Back disabled → pointer-events none, cursor default; pe Step: Next activ, cursor pointer.

### Iterația 353 — « Back / Next » din Learn au hover când sunt active (Julian)
- Lessons.tsx NAV_HOVER: brightness 1.25, urcă 2px, umbra de bază + strălucire în culoarea lor (Back albastru
  rgba(106,168,224,0.7), Next verde rgba(79,191,111,0.75)). Oprite: nimic (PUSH: pointer-events none, it. 352).
- Verificat (hover real): Back și Next → brightness(1.25), translate 0 −2px, strălucirea lor.

### Iterația 354 — Reset progress în lista de lecții (Julian)
- Lista unei operații: jos în dreapta „Reset progress” (doar când există vreo bifă la lecțiile ei; buton mic, gri, hover cu
  marginea roșie). Întreabă întâi (TestDialog „Start again?”, Yes, reset / No); șterge bifele doar ale lecțiilor acelei
  operații (useLessons.reset(ids)), celelalte rămân. „Start here” revine la lecția 1.
- De ce văzuse Julian „Learn ✓” la a4: bifa Learn se pune când treci de ultima pagină a lui Learn; progresul e în
  localStorage `math-explorer-lessons` al browserului (în panoul meu de test a4 n-avea nimic).
- Curățat: bifele lăsate de testele mele automate în browserul din aplicație (d*, f*, m4, m6, m8) — șterse.
- Verificat: Division → Reset progress → dialog → Yes: bifele d* dispar, f* / m* rămân, butonul dispare.

### Iterația 355 — Reset progress pe rândul cu How to use (Julian: „jos nu se vede”)
- Mutat din josul listei în rândul ferestrei, la stânga lui How to use: testing/LessonsReset.tsx (buton-pastilă ca How to use,
  gri, hover cu marginea roșie; pe telefon „Reset”, de la sm „Reset progress”), cu dialogul „Start again?” în el. Doar pe
  listă și doar când există bife la operația deschisă (ids după literă: a / s / m / d / f — fără să încarce lecțiile).
- Verificat (cu o bifă pusă de test la a1): 390×844 — Reset + How to use pe același rând (sub titlu, ca How to use și
  înainte); 844×390, 820×1180 — pe rândul al doilea, aliniate dreapta; 1180×820, 1456×828 — pe rândul titlului. Click →
  dialog → Yes: bifa ștearsă, butonul dispare. Bifa de test ștearsă.
