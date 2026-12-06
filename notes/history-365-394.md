# History — iterations 365–394 (rotated out of NOTES-CLAUDE.md)

### Iterația 365 — fără „bottom/top” la fracții; Voice only și în Explain to Me (Julian)
- operations/fractions/script.ts: textele simple (kid) din Explain to Me spun numerator / denominator („Same denominators!
  Just add the numerators.”, „Numerator: 9 × 6 = 54. Denominator: …”). tourStops: „the one above / under the line”;
  regex-ul turului actualizat. f1: „The number under the line is the denominator… above the line is the numerator”.
- ExplainBalloon: buton Aa (Voice only) înaintea difuzorului, aceeași setare ca în lecții; cu el, balonul arată VoiceOnly
  (difuzor + Say it again). Pornirea lui Aa pornește și vocea. Pe desktop pr 6.2rem.
- Verificat: desktop (Aa → Say it again, înapoi la text), telefon 390×844 (încape, textele noi).

### Iterația 366 — Pause în Voice only; felia luată colorată abia după numărare (Julian)
- `VoiceOnly` (VoiceControls.tsx): lângă Say it again, buton Pause / Play (chihlimbar / verde) — oprește vocea pe loc
  (voicePause/voiceResume; Autoplay din Learn așteaptă vocea). Mereu vizibil, estompat când vocea a terminat (0.9s fără
  vorbire). Prop `pause` = Pause-ul ferestrei: în Show me (Autoplay) e același cu Play/Pause-ul demo-ului.
  Rândul se rupe pe două linii unde nu încape (balonul Explain to Me pe telefon). Peste tot unde e Voice only.
- lessonCount: `useCountPast(g)` — numărătoarea s-a terminat (vocea a trecut la propoziția următoare / timpul ei + 0.7s).
  `Pie cAll`: felia luată se colorează abia atunci („We take one”), nu la ultimul număr. Măsurat: 1, 2, 3 apar pe cuvintele
  „1, 2, 3.”, felia la „We”.
- Verificat: desktop (f1 p1 sincron; fp: Pause → Play → Pause, estompat la final), telefon 390×844 (Learn, Explain to Me).

### Iterația 367 — tabul Probability (clasa a 7-a SUA) + 9 lecții Learn (Julian)
- MathOp `probability` (types, registry fără board, useProblem, tourStops: TOURS Partial). Taburile: grid-cols-6 sub lg.
  MathExplorer: board lipsă → mesaj „coming soon” + Open the Lessons; testOp fals → „The Probability test is coming soon”.
- testing/lessonsProb.tsx: p1 ce e probabilitatea (2 bile, extragere animată), p2 mai multe bile (numărate toate, apoi
  verzile), p3 scala 0–1, p4 „not green” (1 − P), p5 zarul / sample space; Advanced: p6 OR (adunare), p7 două monede
  (tabel, AND = înmulțire), p8 arbore (monedă + bilă), p9 experimental (10 aruncări numărate, 100 / 1000 în bare).
  Numărarea cu useCount / useCountPast, ca la fracții. PageStyles: keyframe ballShake. Lessons: textul de sus fără Show me.
- Verificat: telefon 390×844 (toate desenele), landscape 844×390 și tabletă 820×1180 fără overflow, desktop.

### Iterația 368 — Probability: Show me, Try it și testul (Julian: „continuă cu toate până la sfârșit”)
- probPics.tsx: desenele mutate din lessonsProb (exportate). probModel.tsx: makeProb(kind, rng, lv) pentru one / scale /
  not / die / or / and / tree / exp / predict — întrebare, desen, răspuns (fracție, alegere sau număr), pașii lucrați;
  rngOf(seed) ca aceeași problemă să revină (pentru tabla din Learning). fracRight: 3/6 e la fel de corect ca 1/2.
- probTry.tsx: Balloon (voce, Voice only), Answer (două căsuțe numărător / numitor + tastatură, și de la tastatură;
  alegeri; număr „about”), ProbAsk (Right! / Not quite + ultimul pas ca explicație), ProbTry (3 pe rundă, „3 more”),
  ProbTest (4 niveluri, 10 întrebări, cronometru, rezultate cu răspunsurile corecte, Show me how cu „« Back to the test”).
- LessonDef `prob` / `plv` (lecțiile au `examples: []` ca să aibă Show me / Try it); Lessons: Show me = Learn cu pagini
  probShowPages, Try it = ProbTry; ProbTestFrame în Testing (MathExplorer, lazy).
- Verificat pe telefon 390×844: Show me, Try it (corect, greșit, alegere), testul Beginner până la rezultate, Pro (număr).

### Iterația 369 — Probability: tabla din Learning cu Explain to Me (ultima etapă)
- ProbabilityBoard: butoane cu tipul problemei (One colour … Predict; ultimul ales rămâne), întrebarea, desenul;
  problema vine din N1 / N2 (rngOf(seed)), deci New Numbers dă alta și rămâne aceeași la remontare. Explain to Me:
  pașii din probModel cu say/wait (explainGate, explainSay 'aside', pausableTimeout) → balon, fereastra de pași, voce,
  Pause / Prev / Next ca la celelalte table; numărarea în desen prin CountCtx (voice: false, ritmul ei).
  Balonul ancorat sub desen (`data-say`). Lățimea limitată la availableWidth (pe telefon se rup rândurile).
  ControlsColumn: Whole / Decimal și Natural ascunse la Probability.
- Verificat: desktop 1180×820 (One colour până la Done), telefon 390×844 (Tree: Pause, Next, numărarea), landscape fără overflow.

### Iterația 370 — tipurile de problemă din Learning ca taste radio (Julian: „unul lângă altul … ca la butoanele radio”)
- ProbabilityBoard: cele 9 butoane într-o grilă egală (3 × 3; 9 pe un rând doar unde tabla are ≥ 48rem — container
  query), role radiogroup / radio. În relief (gradient, umbră dedesubt, push la apăsare); cel ales apăsat: 1px mai jos,
  umbră înăuntru, nuanța tabului (#efef8f).
- Verificat: telefon 390×844, landscape 844×390, tabletă 820×1180, desktop 1456×828 — niciun nume tăiat, fără overflow.

### Iterația 371 — tabul se numește „Probabilities”; tastele de tip lipite, de aceeași lățime (Julian)
- registry / tourStops: label „Probabilities” (titlul paginii și tabul).
- ProbabilityBoard: tastele măsurate o dată — lățimea celui mai lat nume + 4px stânga/dreapta (px-1) — toate la fel,
  lipite (-ml-px / -mt-px, colțuri 0.2rem), rânduri centrate: 3 pe rând (telefon, landscape, tabletă), 5 unde tabla are
  loc (desktop: 2 rânduri, 5 + 4; ResizeObserver). Cea aleasă rămâne apăsată (deasupra vecinelor, z-1).
- Verificat: telefon 390×844 (3 × 89px), desktop 1456×828 (5 + 4), tabletă 820×1180, landscape 844×390, fără overflow.

### Iterația 372 — tabla Probabilities: o singură lățime, aliniată cu How to use, intrare lină (Julian)
- Bug: tabla își lua lățimea după desen (zarul e mai îngust decât punga) → tastele săreau din 5 pe rând în 3. Acum
  lățimea e fixă: pe desk (tabletă / desktop) cât lasă loc egal în dreapta, iar tot conținutul (taste, întrebare, desen)
  pornește de la marginea stângă a lui How to use (translateX măsurat, data-howto pe buton); pe telefon / landscape
  centrat, cu availableWidth ca înainte. How to use cu 5px mai departe de comutator (MathExplorer).
- Altă problemă (alt tip sau New Numbers): întrebarea și desenul intră lin (keyframe probIn: opacitate + 0.6rem de jos).
- Verificat: desktop 1456×828 (taste 5 + 4 la x = How to use, stabile la „A die”, balonul lângă desen), tabletă 820×1180,
  landscape 844×390 (centrat, fără suprapunere peste comenzi), telefon 390×844 — fără overflow.

### Iterația 373 — tabla Probabilities: intrare mai lentă; rândul de 4 la jumătate sub cel de 5 (Julian)
- probIn: întrebarea 1.2s (era 0.7s), desenul 1.4s după 0.15s (era 0.8s după 0.08s).
- Tastele rând cu rând; un rând mai scurt (4 sub 5, pe desktop) mutat cu (5 − 4) / 2 taste — jumătate de tastă — ca un
  zid de cărămizi, lățimea tastelor aceeași. Pe telefon / tabletă / landscape rândurile sunt pline (3 × 3), nimic mutat.
- Verificat: desktop 1456×828 (rândul 2 la +44px = jumătate din 89), telefon, landscape, tabletă — fără overflow.

### Iterația 374 — „P (…)” cu spațiu după P (Julian: „P este foarte aproape de paranteză”)
- probModel, lessonsProb, probPics (P din desene): „P(green)” → „P (green)” peste tot (întrebări, pași, răspunsuri,
  rezultatele testului, lecții). Doar textul; codul neatins (perl \bP\( pe liniile care nu sunt comentarii).
- Verificat: tabla din Learning („What is P (a number smaller than 3)?”), tsc, eslint.

### Iterația 375 — întrebările spun acțiunea, apoi notația (Julian: „What is P (blue)? … de ce nu mai explicit?”)
- probModel: „What is the probability of picking a blue ball? We write it P (blue).” — la fel pentru not („that it is
  not red”), die („of rolling …”), or („a red or a yellow ball”), and („getting heads and rolling …”), tree (`say` nou:
  „tails and a ball that is not red”), predict („The probability of rolling a 6 is 1/6: P (6) = 1/6.”).
- Verificat: telefon 390×844, toate tipurile de pe tablă (textul se rupe bine).

### Iterația 376 — problemele de probabilitate mai variate (Julian: „mai randomizat, să nu se repete”)
- ProbabilityBoard: sămânța nu mai vine din N1 / N2 (1 cifră → doar 100 de probleme): la fiecare pereche nouă de numere
  (New Numbers) o sămânță aleatoare nouă (seedFor), păstrată cât rămân aceleași numere (remontarea la fiecare run).
- probModel: 6 culori (plus mov, portocaliu — COL / TXT în probPics); pungi cu 2–4 culori și până la 6 bile de o culoare
  (lv 2); niciodată toate culorile egale; „a” / „an” (an orange); zarul cu 6 evenimente noi (multiplu de 3, prim, cel
  puțin 5, orice în afară de 6, de la 2 la 5, un 1); arborele cu 3 sau 4 bile de culori diferite (6 sau 8 capete).
  Bag: peste 14 bile pe 3 rânduri (încape pe telefon).
- Verificat: 8 × New Numbers pe One colour / Or / Tree — toate diferite; telefon cu 14 și 18 bile, fără overflow.

### Iterația 377 — bilele se grupează pe rânduri când se numără o culoare (Julian: „una sub alta, nu spread random”)
- probPics Bag: cu `cOf` bilele apar amestecate, după 0.9s alunecă (FLIP, 1s) în rânduri — fiecare culoare pe rândul ei,
  culorile cerute primele — și se numără de-a lungul rândului (ofIdx în ordinea rândurilor). Cu `hl` (pașii următori)
  sunt deja pe rânduri. Nu la cAll / pick / o singură culoare; `group={false}` le lasă amestecate (lecția 1, 2 bile).
  Peste tot: tabla din Learning, Show me, Try it (explicația), lecțiile p2 / p3 / p4 / p6.
- Verificat: telefon 390×844, tabla One colour pas 3 (verzile 1, 2, 3… pe primul rând, apoi portocaliu, galben).

### Iterația 378 — One colour: toate culorile, apoi suma = 1 (Julian)
- probModel 'one': după P (culoarea cerută), un pas pentru fiecare altă culoare („And the red ones? Let's count them:
  1, 2, 3. P (red) = 3/4.”, rândul ei numărat, celelalte estompate) și un pas final: „All the colours together:
  1/4 + 3/4 = 4/4 = 1 … together the probabilities always make 1”. ProbQ.answerStep = 3 (motivul din Try it).
- Bag: `order` (rândurile fixe de la un pas la altul) și `settled` (numărat direct pe rânduri, fără regrupare).
- Verificat: telefon 390×844, tabla One colour până la „Done!” (pasul cu roșiile, suma = 1).

### Iterația 379 — Probabilities pe telefon: nimic suprapus (Julian: „portrait și landscape, să nu se suprapună”)
- Verificare cu un script (suprapuneri între desen / balon / butoane, overflow orizontal) pe 390×844 și 844×390: tabla
  (9 tipuri), toate cele 38 de pagini Learn, Try it (înainte și după răspuns), testul până la rezultate — curat.
- Problema găsită: în timpul Explain to Me balonul acoperea desenul. Acum, pe telefon (portrait / landscape), cât explică,
  tastele și întrebarea se strâng lin (grid-rows 0fr, 0.7s) și revin la final; în landscape desenul se micșorează (zoom
  0.55), stă în stânga, iar balonul — îngust datorită `data-say-narrow` (ExplainBalloon: phone și pe landscape când tabla
  o cere) — stă lângă el. Try it în landscape: tastatura și căsuțele mai mici (două coloane încercate: fereastra lecției e
  prea îngustă, balonul devenea o coloană subțire — renunțat).
- Rămas: în Testing la Probabilities ceasul din stânga („Time elapsed”) rămâne 0 — testul își are ceasul lui în fereastră.

### Iterația 380 — Check și Next la fel, Next albastru #236bb3, chevroane duble (Julian)
- probTry: WIDE_KEY comun — cât tastatura (col-span-4, 13.5rem / 11.5rem în landscape), aceeași înălțime, umbre și dungă
  luminoasă (gradientul butoanelor verzi); CHECK_BTN verde, NEXT_BTN albastru #236bb3. Next stă chiar sub Check, în
  coloana tastaturii (prop `next` pe Answer); la alegeri, sub ele, aceeași lățime. „»” de 2 ori mai mare (nextWords).
  Peste tot unde e ProbAsk: testul și Try it.
- Verificat: telefon 390×844 (fracție: Check și Next la x 131, 216 × 40; alegere: Next lat), landscape fără overflow.

### Iterația 381 — cerința evidențiată în întrebare (Julian: „highlight un pic cerința”)
- probModel: `Hl` — ce se cere („rolling a multiple of 3”, „picking a red or a blue ball”, „that it is not green”,
  „how many heads”…) ca un marker discret în culoarea tabului (fundal #efef8f 22%, o linie sub el, data-ask), la toate
  cele 9 tipuri. Apare în test, Try it, pe tablă și în Show me; vocea și markSaid neschimbate (cloneElement păstrează).
- Verificat: telefon 390×844, testul (zarul).

### Iterația 382 — Voice only: un egalizator în locul difuzorului cu unde (Julian: „graphic equalizer, volumetru”)
- VoiceControls VoiceOnly: dreptunghi (data-voice-eq) cu un difuzor mic în stânga și 7 bare (EQ: ritm, întârziere,
  înălțime în liniște) care urcă și coboară cât vorbește vocea (keyframe eqBar în PageStyles, fiecare bară în ritmul ei,
  alternate); în liniște / pe Pause stau jos, estompate. Peste tot unde e Voice only (lecții, Show me, Try it, Explain to Me).
- Verificat: telefon 390×844, Learn lecția 2 — liniște (bare jos), Say it again (bare în mișcare).

### Iterația 383 — egalizatorul mai mic, barele după voce (Julian: „semnalele după voce … mai mic, peste tot”)
- VoiceOnly: barele nu mai dansează singure — urmează cuvântul rostit (useVoiceProg: s, w): la un cuvânt nou sar (mai
  sus în primele 2 bătăi), cât ține cuvântul tremură puțin (o bătaie la 150ms), între propoziții / în liniște / pe Pause
  stau jos. Barele din mijloc urcă mai sus (EQ[j][3]), ca frecvențele unei voci. Vocea browserului nu dă acces la sunet —
  de aceea după cuvinte, nu după amplitudine.
- Mai mic: 28px înălțime (era 36), bare 2.5px, difuzorul 0.85rem. Peste tot unde e Voice only (o singură componentă).
- Verificat: telefon 390×844, Learn lecția 2 — Say it again: liniște ~1s, apoi barele se schimbă la fiecare cuvânt.

### Iterația 384 — egalizatorul: 5 bare, mai mic, dispare în liniște (Julian)
- VoiceOnly: 5 bare (erau 7), 2px late, 0.75rem înalte, cutia 24px; când nu e voce barele dispar (scaleY 0, opacitate 0),
  rămâne doar difuzorul. Verificat: telefon 390×844 — liniște: invizibile; Say it again: în mișcare după cuvinte.

### Iterația 385 — fără chenar în jurul egalizatorului (Julian: „granița … I don't think we need it, s-o eliminăm de peste tot”)
- VoiceControls.tsx, VoiceOnly: span-ul [data-voice-eq] a pierdut rounded-md, border cyan, fundalul gradient, umbra inset și padding-ul — rămân doar difuzorul și cele 5 bare, direct pe fundalul balonului. VoiceOnly e singurul loc, deci e „peste tot”.
- tsc 0, eslint 0 erori / 22 avertismente; verificat pe telefon (border 0, bg none, shadow none).

### Iterația 386 — egalizatorul devine VU-metru digital (Julian: „ca un V-metru digital, liniile să apară una după alta, 5 sau 6”)
- VoiceControls.tsx, VoiceOnly: în loc de 5 bare care se scalează, 6 segmente fixe cu înălțimi crescătoare (30%→100%), aprinse de la stânga până la nivelul vocii (primele 4 cyan, al 5-lea chihlimbar, al 6-lea roșu; 18ms întârziere între ele când urcă). Nivelul `lit`: la un cuvânt nou 4–6, apoi 2–4 cu pâlpâire (beat 150ms); 0 în liniște/pauză. Tabelul EQ a fost înlocuit cu VU.
- Vocea browserului nu dă amplitudinea reală — nivelul urmează cuvintele (useVoiceProg).
- tsc 0, eslint 0/22; verificat pe telefon: nivelurile variază 2–6 în vorbire, 0 între propoziții.

### Iterația 387 — VU-metrul lipit de difuzor, cutia Voice only compactă și animată (Julian)
- VoiceControls.tsx: segmentele au toate aceeași înălțime (0.45rem ≈ 7px, puțin sub difuzor ≈ 10px), la 1.5px unul de altul și 1.5px de difuzor (svg-ul difuzorului tăiat pe glifă: viewBox 2.5 3 6 10); culori 4× verde #4ade80, galben #facc15, roșu #f87171. VoiceOnly e acum inline-grid: [metru | Say it again] / [ — | Pause] — aceeași mărime compactă peste tot (telefon, landscape, tabletă, desktop).
- ExplainBalloon.tsx: fitWidth nu mai lasă lățimea de la textul anterior în Voice only (width ''), și nu o șterge cât timp cutia alunecă; la Aa cutia alunecă 0.9s de la mărimea de la apăsare (măsurată în toggleWords) la cea nouă, în ambele sensuri.
- tsc 0, eslint 0/22; verificat: telefon 181×130, desktop/landscape 268×103; metrul la 1.5px de difuzor.

### Iterația 388 — arce de sunet din difuzor; Voice only pe un rând pe tabletă/desktop (Julian: „cercuri din ce în ce mai mari … A, e mai natural”)
- VoiceControls.tsx: în loc de liniuțe, un SVG 19×18 (h 1.15rem): difuzorul + 5 arce concentrice (r 3.2→13, ±40°, centru 8,9; stroke 1.5) — verde, verde, verde, galben, roșu — aprinse unul după altul după nivelul vocii (`lit`, 1–5; 0 în liniște). VoiceOnly: md:flex — pe ≥48rem (tabletă, desktop, landscape) totul pe un rând; pe telefon grila 2 coloane (Pause sub Say it again).
- ExplainBalloon.tsx: cu Voice only, pe non-telefon, grupul Aa / 🔊 / ▾ e centrat vertical (top-1/2 -translate-y-1/2) — pe același rând cu Say it again și Pause.
- tsc 0, eslint 0/22; măsurat: desktop, tabletă 820×1180, landscape 844×390 — toate centrele la aceeași înălțime; telefon 174×130.

### Iterația 389 — Pause înaintea lui Say it again (Julian: „mi se pare mai logic”)
- VoiceControls.tsx, VoiceOnly: ordinea e acum difuzor · Pause · Say it again (pe telefon Say it again sub Pause, col-start-2 mutat pe el). Peste tot unde e Voice only.
- tsc 0, eslint 0/22; măsurat pe telefon (Pause sus, Say it again dedesubt, aceeași lățime) și desktop (un rând, centre la aceeași înălțime cu Aa).

### Iterația 390 — simplificarea spusă: „3/6 → simplified by 3: 1/2” (Julian: „4/10 = 2/5 e confuzant, să arătăm simplificarea cu 2”)
- `simpler(n, d)` din lessonsFrac.tsx și probPics.tsx dădea „ = 2/5”; acum dă „ → simplified by k: 2/5” (sau un număr întreg). Se aplică în toate cele 25 de locuri: lecțiile de fracții, toate problemele de probabilități (Learning, Lessons, Try it, test, Done). Vocea citește „→” ca pauză.
- Show me (demoSteps) și Learning-ul de fracții (script.ts) arătau deja „:g” / „divided by g” — neatinse.
- tsc 0, eslint 0/22; verificat: Probabilities › A die › „Step 4: P (a number smaller than 4) = 3/6 → simplified by 3: 1/2.”

### Iterația 391 — One colour fără simplificare (Julian: „le lăsăm așa cum sunt, că tot acolo ajungem”)
- probModel.tsx, kind 'one': scos `simpler()` din răspuns și din pașii fiecărei culori — fracțiile rămân peste toate bilele (4/6, 2/6), exact cum se adună la final (4/6 + 2/6 = 6/6 = 1). Celelalte probleme păstrează „→ simplified by k”.
- Întrebat Julian ce înseamnă exact „Say it again să zică pasul acela din nou” (sayAgain citește deja say.text al pasului curent; după Stop balonul dispare).
- tsc 0, eslint 0/22.

### Iterația 392 — One colour animat: sacul rămâne, fracțiile alunecă lângă el (Julian: „slide către dreapta, pui fracția … smooth și nice”)
- ProbabilityBoard.tsx: la kind 'one', imaginea nu se mai remontează la fiecare pas după start (key fără stage) — sacul rămâne, bilele se regrupează pe loc.
- probModel.tsx: `besideBag(bag, slide?)` (aceeași structură la toți pașii) și `Slide` — locul fracției se deschide o dată lângă sac (grid 0fr→1fr, sacul alunecă spre stânga), fiecare fracție intră alunecând din partea sacului (fracSlide 0.9s), după numărarea bilelor (wait = k·650+700ms; prima 350ms, suma 250ms); o fracție mai lată/îngustă: locul își schimbă lățimea lin (0.8s) înainte. Keyframes slotOpen, fracSlide în PageStyles.
- Pe telefon, suma finală trece sub sac (flex-wrap); nimic nu iese din cadru.
- tsc 0, eslint 0/22; măsurat pe desktop (sacul 481→366 lin, opacitatea fracției 0→1) și telefon.

### Iterația 393 — One colour: înapoi la întrebare; fără „Done” la Say it again; „a jar” în loc de „a bag” (Julian)
- probModel.tsx, 'one': un pas nou la final, după „toate fac 1”: „So, back to our question: P (c) = g/n. g of the n balls are c.” — bilele culorii luminate în borcan, fracția intră alunecând (Slide k="ans") și strălucește de 2 ori (keyframe ansGlow în PageStyles).
- ProbabilityBoard.tsx: ultimul mesaj — fereastra pașilor păstrează „Done! …”, balonul și vocea spun doar răspunsul. ExplainBalloon.tsx: Say it again citește textul fără „Done!” în față (toate tablele).
- Textele de probabilități (probModel, lessonsProb): „A bag / a bag / This bag” → „A jar / a jar / This jar” (doar textele, nu numele din cod: Bag, makeBag, bagWords rămân).
- tsc 0, eslint 0/22; verificat: „Step 9: So, back to our question: P (yellow) = 5/14. 5 of the 14 balls are yellow.”

### Iterația 394 — How to use: mâna arată fiecare lucru când vocea îl spune (Julian: „animația nu corespunde cu vocea … peste tot la toate”)
- tourHelpers.ts: `Act.at(re)` — așteaptă până vocea ajunge la locul din cuvintele opririi pe care îl prinde `re` (propoziția și cuvântul din getProg, doar pentru cheia balonului curent — explainCurrentKey; w: Infinity = propoziție terminată); fără voce: timpul de citire până acolo (readMs·0.85, ×1.25 dacă vocea e pornită dar n-a pornit încă). Implementat în HowToUse.tsx (heardFrom = când apar cuvintele).
- tourStops.ts: a.at() înaintea fiecărei demonstrații — tab-uri (take away / Now we are), roți (green / red / slide), cifre (dots / turns), zecimale (decimal point / how many digits), semn (minus), step delay (longer / more time), Pause-Prev-Next (holds / back / step on), Learning→Testing, New Numbers (new problem), împărțire (CLASSIC / EQUAL DECIMALS / DECIMALS), fracții (numerator, dots, turns). lessonStops.ts: carduri (number one / harder / Start here), Next / Back, Learn / Show me / Try it, tasta din Try it.
- Explain to Me / Stop / vocea au rămas cum erau (ele așteaptă deja vocea).
- tsc 0, eslint 0/22; măsurat la roți: „green” 22.3s → tap 23.0s; „red” → 28.5s; „slide” → 35.3s (înainte tap-urile veneau înaintea cuvintelor).
