# History — iterations 395–424 (rotated out of NOTES-CLAUDE.md)

### Iterația 395 — How to use, oprirea „my voice” spusă pe bucăți, fiecare arătată imediat (Julian: „nu e sincronizat”)
- tourHelpers.ts / HowToUse.tsx: `Act.say(text)` (cuvinte noi în balonul turului, citite) și `Act.heard()` (până sunt spuse; fără voce — timpul de citire); `at()` caută acum în cuvintele curente.
- tourStops.ts, oprirea vocii: „Next, my voice. Tap the speaker, and you see a red cross: my voice is off.” → tap: vocea oprită (crucea roșie, „Voice off”) → tap: pornită („Voice on”) → „Tap it again, and my voice is back on.” → mâna la săgeată, „Next, the little arrow. It opens a list of voices…” — lista se deschide la „opens” („Pick a voice”), se închide după cuvinte → pe calculator (dacă lista nu s-a deschis deja în sus): „On a phone, the list opens upwards.” — deschisă în sus la „upwards”. Fără voce de la început: doar tap-urile și etichetele.
- tsc 0, eslint 0/22; urmărit în browser: cuvinte → Voice off 8.5s → Voice on 10.7s → „Tap it again…” → listă 21.6s → închisă 25.9s.

### Iterația 396 — How to use, oprirea vocii: balonul nu mai fuge jos (Julian: „absolut interzis”)
- HowToUse.tsx: `Act.say()` ancora balonul pe ținte (la oprirea vocii — butoanele balonului însuși), așa că pe desktop balonul cobora jos la „Tap it again…” / săgeată. Acum `sayAt` = ancorele cu care au venit cuvintele opririi (la opririle `self`: cele de dinainte), deci balonul rămâne pe loc pe toată oprirea.
- tsc 0, eslint 0/22; urmărit pe desktop: balonul la (187, 601–607) de la primele cuvinte până la închiderea listei (doar ±6px din schimbarea înălțimii).

### Iterația 397 — How to use, Stop: spus, apoi arătat — explicația pornește fără voce (Julian: „numai animație, fără voce, după care zici acum apăsăm stop”)
- tourStops.ts, stopStop: „And the red Stop button stops everything at once.” → „Look: I press Explain to Me.” → tap → vocea oprită (mx-voice), explicația merge 2 pași în tăcere (al doilea 2.5s pe ecran) → următorul pas ținut (explainHold) → vocea pornită → „Now I press Stop, and everything stops at once.” → tap Stop la „Stop” → explicația oprită. Vocea pusă înapoi ca înainte la ieșire.
- tsc 0, eslint 0/22; urmărit în browser (cu 3 pași): cuvintele 0.7s → „Look…” 6s → explicația fără voce 9.5s → „Now I press Stop…” → oprită (idle) 36.5s; acum cu 2 pași, mai scurt.

### Iterația 398 — How to use, Stop: exemplul fără voce de ~2 ori mai repede (Julian: „pierdem timp și nu se spune nimic”)
- timing.ts: `pace.read` (implicit 1) — cât din timpul de citire primește un pas; explain.ts: explainSay adaugă readMs·pace.read. tourStops.ts, stopStop: pace.read = 0.4 cât merge exemplul în tăcere, înapoi la 1 la Stop și la ieșire (onLeave).
- tsc 0, eslint 0/22; urmărit: partea fără voce 9.6s → 20.0s (înainte ~23s și mai mult).

### Iterația 399 — How to use pentru Probabilities (Julian: „folosești adunarea … să facem how to use pentru probabilități”)
- tourStops.ts: TOURS.probability (nu exista — se lua turul de la Addition): tab-urile („Now we are in Probabilities…”), tastele de tip (mâna trece pe ONE COLOUR / A DIE / TREE după cuvinte, apasă A DIE, „Now a die problem is on the board. And back to One colour.”, înapoi), întrebarea (partea evidențiată luminată), step delay, Explain to Me pe One colour până la prima fracție („out of all the balls”), Pause/Prev/Next, Stop, vocea, New Numbers. 9 opriri.
- `balloonText()` din tururi citește și ultimul rând „Step N: …” (cu Voice only balonul n-are cuvinte — explainStop aștepta degeaba 90s).
- ProbabilityBoard.tsx: data-prob-ask pe întrebare. ControlsColumn.tsx: N1/N2 DECIMALS ascunse la Probabilities.
- tsc 0, eslint 0/22; tot turul urmărit pe desktop (213s, 9/9); telefon portrait (opririle 2–3) și landscape (oprirea 2): balonul nu acoperă tastele.

### Iterația 400 — Take a Tour (părțile comune, o dată) + How to use scurt pe fiecare parte (Julian: „să nu ne repetăm”)
- HowToUseButton.tsx: `TakeTourButton` — cheie realistă #24a8a8 (gradient, lumină sus, umbră, ridicare la hover, apăsare), iconiță busolă; pe telefon portrait doar iconița. How to use: iconiță nouă (mâna care arată, într-un disc cyan); pe telefon portrait eticheta pe 2 rânduri, ca să încapă amândouă lângă Learning/Lessons/Testing.
- MathExplorer.tsx: Take a Tour trece pe tabla Addition (are toate controalele), tab-urile apar neselectate (OperationTabs `none`), la final revine pe partea de dinainte. HowToUse.tsx: prop `general` → GENERAL_STOPS.
- tourStops.ts: GENERAL_STOPS (14): tab-urile (câte o frază pentru fiecare, mâna pe fiecare), roțile (+ numărător/numitor la Fractions), cifrele, zecimale, semn, step delay, Explain to Me (doar arătat), Pause/Prev/Next, Stop (exemplul rapid), New Numbers, „ce au în plus” Fractions / Division / Probabilities, vocea, Learning/Lessons/Testing, How to use. How to use pe fiecare parte: fraze de acțiune („Let's press the green arrow…”, „Now let's tap the three dots…”, „Let's switch to numbers with a decimal point…”, „Let's give each step a little more time.”), fără Pause/Prev/Next, Stop, voce, moduri (sunt în Take a Tour); Addition are acum și ea tab-urile + fraze scurte.
- Istoria nouă: notes/history-395-424.md (aici a intrat 395).
- tsc 0, eslint 0/22; Take a Tour urmărit tot pe desktop (14/14, ~5 min, pornit de pe Fractions — revine pe Fractions); telefon: butoanele încap (Take a Tour 341–373 din 390), oprirea 1 ok.

### Iterația 401 — roțile: cuvintele încep când mâna ajunge, trecerea peste roți în timpul lor (Julian)
- tourStops.ts: oprirea roților (STOPS[1], folosită de Take a Tour și de How to use) și cea a roților de la Fractions nu mai au `intro` (mâna trecea N1 → N2 → N1 înainte de cuvinte, apoi tăcere, apoi vorbea); acum cuvintele pornesc imediat, iar mâna trece peste cele două roți la începutul `act`, cât se spun primele cuvinte, apoi verde / roșu / slide ca înainte.
- tsc 0, eslint 0/22; urmărit pe Addition: primul cuvânt la 2.0s după Next (înainte ~4.5s), „green” 3.1s.

### Iterația 402 — Take a Tour în ton cu How to use: fără fundal colorat (Julian)
- HowToUseButton.tsx, TakeTourButton: fundalul gradient scos — întunecat ca How to use (bg-zinc-900/80); #24a8a8 rămâne în margine, umbră (cu strălucire teal), text (#5fdcdc) și discul iconiței (gradient teal, busola închisă la culoare, acul roșu). Hover (ridicare, strălucire) și apăsare la fel.
- tsc 0, eslint 0/22; văzut pe desktop lângă How to use.

### Iterația 403 — busola din Take a Tour se mișcă la hover (Julian: „să dăm impresia de a merge”)
- HowToUseButton.tsx: butonul e `group`; sub cursor apar 12 striații pe marginea cercului (cele de la 12/3/6/9 mai lungi) care se rotesc (spin 2.4s), iar acul oscilează ca și cum ar căuta drumul (keyframe needleSwing 1.8s, în PageStyles). La ieșire: striațiile dispar (0.3s), acul revine drept.
- tsc 0, eslint 0/22; verificat pe desktop: la hover striațiile au opacitate 1 și se rotesc, acul oscilează (needleSwing); la ieșire opacitate 0 și acul drept.

### Iterația 404 — marginea busolei ca un profil de anvelopă (Julian: „ca un fel de tire grooves”)
- HowToUseButton.tsx: striațiile de pe margine (vizibile și rotindu-se la hover) sunt acum 18 blocuri groase cu colțuri rotunjite, înclinate alternativ ±30° (profil în V, ca la anvelopă), în loc de 12 linii subțiri.
- tsc 0, eslint 0/22; văzut mărit pe pagină (o copie de 180px, apoi scoasă): blocurile alternante se văd ca un profil.

### Iterația 405 — acul busolei se învârte la hover (Julian: „să animăm și busola din centru”)
- HowToUseButton.tsx / PageStyles.tsx: la hover acul face două ture, trece de nord, revine și se oprește pe nord, apoi iar (needleSpin 2.6s, în locul oscilației needleSwing, scoasă); punctul din centru pulsează (pinPulse 1.3s, ×1.6). Profilul de anvelopă rămâne, rotindu-se.
- tsc 0, eslint 0/22; verificat la hover: acul 240° → 518° → 716° → 739° → 706° → 717° (se așază pe 720°), punctul 1 → 1.58 → 1.

### Iterația 406 — profilul de anvelopă mai accentuat (Julian)
- HowToUseButton.tsx: 16 blocuri mai mari (2.2×3.9, intră mai adânc spre centru), mai închise (#021c1b), înclinate ±36°; la hover și cercul busolei se îngroașă (1.8 → 2.6).
- tsc 0, eslint 0/22; văzut mărit pe pagină (copie temporară, scoasă).

### Iterația 407 — busola: cercul închis mai mare, acul de ~2 ori (Julian)
- HowToUseButton.tsx: cercul închis la culoare r 9.2 → 10.6, grosime 1.8 → 2.4 (3 la hover); profilul de anvelopă mutat în afara lui (blocurile la r ≈ 9.5–13.6); acul ×1.85 (aproape până la cerc), punctul din centru r 1.1 → 1.7. Animațiile la fel.
- tsc 0, eslint 0/22; văzut mărit pe pagină (în repaus și cu profilul arătat; copii temporare, scoase).

### Iterația 408 — busola: punctul alb de 2 ori, acul cu baza lată, roșu și albastru clare (Julian)
- HowToUseButton.tsx: cercul alb din centru r 1.7 → 3.4 (diametru ×2, cu contur închis); acul păstrează lungimea, baza lărgită cât cercul alb (colțurile laterale la ±1.35 în loc de ±1.2, ×1.85); jumătățile: roșu #ef2b2b și albastru #1d4ed8 (în loc de roșu închis / verde-închis), cu contur fin închis, ca să se vadă pe discul teal.
- tsc 0, eslint 0/22; văzut mărit pe pagină (copie temporară, scoasă).

### Iterația 409 — busola: baza acului mai lată, inelul #ffffeb (Julian)
- HowToUseButton.tsx: colțurile laterale ale acului la ±1.9 (înainte ±1.35) — triunghiurile roșu și albastru ies bine în afara punctului alb; inelul din jurul discului (cel închis) are acum culoarea #ffffeb.
- tsc 0, eslint 0/22; văzut mărit pe pagină, în repaus și cu profilul (copii temporare, scoase).

### Iterația 410 — busola în negru metalic (Julian: „un negru frumos, metalic”)
- HowToUseButton.tsx: discul — negru metalic (gradient radial luminat din stânga-sus, umbră interioară, contur fin teal); inelul — metalic (gradient #b9c0c6 → #1b1d20), mutat spre margine (r 11.1), cu loc între el și vârfurile acului; acul — roșu deschis #ff5757 și negru #121417, cu contur fin deschis; punctul din centru mai mare (r 4.2), #ffffeb; profilul de anvelopă (la hover) gri metalic, în afara inelului.
- tsc 0, eslint 0/22; văzut mărit pe pagină (copii temporare, scoase).

### Iterația 411 — How to use: degetul apasă la hover (Julian: „click în jos, o mică animație faină”)
- HowToUseButton.tsx: butonul How to use e `group`; sub cursor mâna coboară și se micșorează puțin (apasă), stă o clipă, revine (handTap 1.2s), iar din vârful degetului pornește un inel care se lărgește și dispare (tapRing); repetat cât stă cursorul. Keyframes în PageStyles.
- tsc 0, eslint 0/22; verificat la hover: mâna 0 → 1.4px jos → înapoi, inelul 0 → 0.7 opacitate, scale 0.46 → 0.97.

### Iterația 412 — Take a Tour separat de How to use (Julian: „turul întregii aplicații versus How to use pe o parte”)
- MathExplorer.tsx: Take a Tour nu mai stă lângă How to use. Desktop (lg+): pe rândul tab-urilor, imediat înaintea lor (ml-auto, aceeași ordine ca tab-urile) — rămâne lipit de ele oricare ar fi titlul. Telefon / tabletă (tab-urile pe rândul lor): în colțul din dreapta-sus, lângă titlu (absolute right-0) — pe telefon portrait doar iconița rotundă, pe tabletă cu eticheta. Landscape: tab-urile sunt pe rândul lor, deci tot în dreapta-sus, cu eticheta.
- HowToUseButton.tsx: TakeTourButton `compact` (doar iconița sub md); How to use are iar eticheta întreagă pe un rând și pe telefon.
- tsc 0, eslint 0/22; măsurat: desktop — butonul 828–958, tab-urile de la 970 (Probabilities); telefon — 345–377, titlul până la 298 (Multiplication); landscape și tabletă — 676/708–837/805 sus-dreapta.

### Iterația 413 — Take a Tour la nivelul scrisului, fără margine (Julian)
- MathExplorer.tsx: pe telefon, tabletă și landscape butonul (sus-dreapta) are mijlocul măsurat pe mijlocul titlului (ResizeObserver pe titlu și antet); în landscape tot varianta din dreapta-sus (land:flex!), nu cea de lângă tab-uri. Desktop: rămâne înaintea tab-urilor, la nivelul scrisului lor.
- HowToUseButton.tsx: fără margine (border-transparent), fără umbră în repaus; la hover se ridică și îi apare umbra de dedesubt cu strălucire teal; la apăsare coboară.
- tsc 0, eslint 0/22; mijloacele măsurate: telefon 32/32, tabletă 48/48, landscape 34/34 (buton/titlu); desktop 36/36 (buton/tab-ul Addition).

### Iterația 414 — Take a Tour pe baza tab-urilor, pe desktop (Julian: „aliniată către o bază”)
- La 1024px (fereastra lui Julian) tab-urile coborau pe rândul 2 (butonul în flux le lua locul) și butonul plutea singur sus-dreapta. Acum: OperationTabs primește `lead` — Take a Tour, absolut în stânga tab-urilor (right-full, bottom-0, mr-3): baza lui pe marginea de jos a tab-urilor. Locul (9.25rem) se ține la stânga tab-urilor doar când banda Explain/New Numbers/Stop e pe același rând (bandInline), iar useHeaderBand îl adună mereu la măsurare (fără oscilație).
- Cu baza celor trei butoane nu se poate alinia în același timp (altă înălțime / alt loc) — spus lui Julian.
- tsc 0, eslint 0/22; măsurat: 1024 — buton 398–528, tab-urile de la 542, jos 50/50 (rândul 1); 1180 — 554–683 / 697, 50/50; 1456 — 828–958 / 972, banda 467–779 (fără suprapunere), 50/50; telefon neschimbat (iconița sus-dreapta).

### Iterația 415 — banda Explain/New Numbers/Stop coboară pe rândul Learning·Lessons·Testing + How to use (Julian)
- MathExplorer.tsx: pe desktop, când banda e în antet (bandInline), îi pun margin-top măsurat ca mijlocul ei să fie pe mijlocul lui How to use (același rând cu comutatorul Learning/Lessons/Testing). Sus rămân doar ale aplicației: titlul, Take a Tour, tab-urile. Când banda e în coloana de control (<~1300px, tabletă, telefon) — nimic schimbat (margin-top șters).
- tsc 0, eslint 0/22; măsurat la 1456: mijloacele bandă / How to use / comutator = 116 / 116 / 116; Take a Tour și tab-urile sus (35); la 1024 banda în coloană, fără margin.

### Iterația 416 — Take a Tour pe telefon: cu 25% mai mare, eticheta în stânga busolei (Julian)
- HowToUseButton.tsx (compact, varianta `phone:` = telefon portrait și landscape): înălțime 1.875 → 2.35rem, discul 1.375 → 1.72rem, busola 1.05 → 1.31rem, textul 11 → 13.5px; eticheta în STÂNGA busolei (flex-row-reverse) — pe două rânduri „TAKE A / TOUR” în portrait, pe un rând în landscape. Tableta (desk) neschimbată.
- MathExplorer.tsx: eticheta se ascunde când n-ar lăsa 10px după titlu (Multiplication, Probabilities, Fractions? — măsurat: ascunsă la Multiplication 298 și Probabilities 272, arătată la Addition, Subtraction, Division, Fractions); se remăsoară după ce titlul a intrat (animationend + 1.1s).
- tsc 0, eslint 0/22; măsurat pe telefon (butonul 269–377 cu eticheta, 331–377 fără) și landscape (679–833, mijloc 34 = titlul).

### Iterația 417 — Take a Tour pe telefon: eticheta cu 20% mai mică, pe un rând (Julian)
- HowToUseButton.tsx: eticheta pe telefon 13.5 → 10.8px, mereu pe un rând („TAKE A TOUR”, în stânga busolei), și în portrait.
- Pe un rând e mai lată: în portrait se vede la Addition, Division, Fractions; la Subtraction (titlul până la 259, butonul ar începe la 241), Multiplication, Probabilities se ascunde automat (doar busola). Landscape: se vede peste tot (697–833).
- tsc 0, eslint 0/22; măsurat pe telefon și landscape.

### Iterația 418 — Take a Tour nu mai acoperă Probabilities la ferestrele late și joase (Julian)
- Bug: la o fereastră lată dar joasă (land cu lățime ≥1024, ex. 1024×560) tab-urile urcă pe rândul titlului, iar varianta din dreapta-sus a lui Take a Tour stătea peste Probabilities (877–1013 vs 916–1011).
- MathExplorer.tsx / OperationTabs.tsx: alegerea variantei e acum măsurată, nu pe clase: dacă tab-urile sunt pe rândul titlului (≥768px și nav.top < titlu.bottom) → butonul înaintea tab-urilor (data-tour-lead, absolut în stânga lor, baza pe baza lor); altfel → cheia din dreapta-sus. ResizeObserver și pe tab-uri.
- tsc 0, eslint 0/22; verificat (fără suprapuneri cu titlul, tab-urile, How to use, comutatorul, banda; fără scroll orizontal) la 1024×560, 1180×540, 1456×580, 1456×828, 1024×768, 900×480, 844×390, 820×1180, 390×844, 700×360.

### Iterația 419 — tab-urile nu mai ies din panou în Chrome-ul lui Julian (font mai mare)
- Văzut în Chrome-ul lui Julian (computer use, doar citire): panoul 1964px, banda Explain în antet, tab-urile ieșeau în dreapta. Chrome-ul lui are textul butoanelor ~1.6× mai mare (zoom ~70% + font minim / mărime font), deci butonul și tab-urile mai late decât spațiul fix rezervat (148px).
- useLayoutMeasures.ts: locul pentru Take a Tour = lățimea reală a butonului (data-tour-lead) + 12; plus o siguranță: dacă pe un rând tab-urile tot trec de marginea antetului, se ține minte lipsa și banda coboară în coloană. OperationTabs: lead-ul e mereu așezat (invisible când nu e arătat) ca să poată fi măsurat; MathExplorer pune margin-left-ul tab-urilor = lățimea reală + 12 când banda e în antet.
- tsc 0, eslint 0/22; simulat cu textul butoanelor la 17px la 2014×776: tab-urile se termină la marginea antetului (1993), fără suprapuneri; verificat și 1456×828, 1330×750, 1024×768, 1024×560, 844×390, 820×1180, 390×844.

### Iterația 420 — în tururi, pe telefon, balonul stă lângă ce explică, cu săgeată (Julian: „jos de tot nu e intuitiv”)
- ExplainBalloon.tsx: scos andocarea de pe telefon (it. 289: balonul sus/jos pe toată lățimea, fără săgeată); acum și pe telefon se alege locul ca pe desktop (sub / lângă / deasupra, unde acoperă cel mai puțin), cu săgeata spre țintă. În plus, peste tot: un loc se acceptă doar dacă săgeata poate sta chiar în dreptul țintei (sub/deasupra: centrul țintei în lățimea balonului, minus 16px; lateral: în înălțimea lui).
- tsc 0, eslint 0/22; văzut pe telefon: Explain to Me (balonul în dreapta, săgeata spre buton), New Numbers (dedesubt, săgeata în sus), tab-urile (dedesubt); landscape: Pause/Prev/Next (în dreapta, săgeata spre ele).

### Iterația 421 — degetul de la How to use apasă mai repede și mai jucăuș (Julian)
- HowToUseButton.tsx / PageStyles.tsx: handTap 1.2s → 0.8s cu revenire elastică (cubic-bezier 0.34,1.5,…), mâna se înclină puțin (−6° → 0 la apăsare → +7° la revenire → −3°) și sare puțin (scale 0.86 → 1.06); inelul din vârf 0.8s, puțin mai mare (2.1×). Pivot jos, la încheietură.
- tsc 0, eslint 0/22; verificat la hover: 0.8s, rotația −6…+7°, scale 0.85…1.07.

### Iterația 422 — discul busolei cu 15% mai mare, umbre mai bogate (Julian)
- HowToUseButton.tsx: discul 1.375 → 1.58rem (telefon 1.72 → 1.98rem), busola 1.05 → 1.21rem (telefon 1.31 → 1.51rem); umbră: lumină sus, umbră interioară mai adâncă, două umbre dedesubt (aproape + difuză) și o strălucire teal fină, mai puternică la hover; inelul teal 60%.
- tsc 0, eslint 0/22; desktop: discul 25px, butonul tot pe baza tab-urilor (50/50); telefon: discul 32px, butonul 237–377 în cadru.

### Iterația 423 — în Take a Tour, butonul cu busola rămâne luminat și se învârte tot timpul (Julian: „pentru efect”)
- HowToUseButton.tsx: TakeTourButton `touring` — z-[36] (peste umbra turului, z-35), opacitate întreagă deși e dezactivat, strălucire teal; profilul se rotește, acul se învârte, punctul pulsează continuu (aceleași animații ca la hover). MathExplorer.tsx: `touring={general && tour}` pe ambele variante; cheia din dreapta-sus urcă la z-[36] cât ține turul.
- tsc 0, eslint 0/22; verificat: desktop și telefon — elementFromPoint pe buton = butonul (deasupra umbrei), animațiile spin + needleSpin pornite.

### Iterația 424 — în Take a Tour textul „Take a tour” intră în cerc (rămâne doar rotița), la ieșire iese invers (Julian)
- HowToUseButton.tsx (TakeTourButton touring): eticheta într-un grid 1fr→0fr + opacitate + translate spre cerc (−75%, pe telefon +75% fiindcă e inversat), padding/fundal se strâng în 700ms; la final totul revine invers și animațiile se opresc. Butonul nu arată „activ”.
- Stabilitate: lățimea maximă a lead-ului ținută în data-w (MathExplorer margin-left + useHeaderBand reserve), ca tab-urile să nu sară când butonul se strânge.
- tsc 0, eslint 0/22; verificat 1456×828 (133px → 34px disc, tab-urile pe loc, revine la 133) și 390×844 (140 → 40, revine).

### Iterația 425 — Take a Tour nu mai intră peste Addition (bug din 424, Julian)
- Cauză: în 424 eticheta devenise micșorabilă (grid 1fr + min-w-0), iar lead-ul e `absolute right-full` → lățimea lui „shrink-to-fit” a căzut la min-content (doar discul), deci butonul ieșea spre dreapta peste Addition (908–1041 vs tab-uri de la 970), iar data-w măsura greșit.
- OperationTabs.tsx: lead-ul primește `w-max`. Acum butonul stă la 825–958, 12px înainte de tab-uri; în tur se strânge spre dreapta (924–958) și revine.
- tsc 0, eslint 0/22; verificat fără suprapuneri (tab-uri/titlu) și fără scroll orizontal la 1456×828, 1024×560, 844×390.

### Iterația 426 — în tur busola nu se mai mișcă deloc; doar textul intră în ea și iese înapoi (Julian)
- HowToUseButton.tsx: butonul își păstrează lățimea și padding-ul (nu mai se strânge grid-ul/padding-ul); doar fundalul se stinge (700ms), iar eticheta alunecă -100% spre busolă (desktop/tabletă: dreapta→stânga; telefon portret/landscape, unde e în stânga busolei: stânga→dreapta), tăiată de wrapper-ul overflow-hidden la marginea busolei, cu fade; la ieșire invers. Transition-urile combinate într-unul singur (înainte cel de 150ms îl anula pe cel de fundal).
- tsc 0, eslint 0/22; măsurat poziția busolei înainte/în timpul/după tur: neschimbată la 1456×828 (833), 820×1180 (680), 844×390 (800), 390×844 (344).

### Iterația 427 — după apăsare, Take a Tour stă fix: fără hover, fără mișcare, fără marginea butonului; doar puțin luminat (Julian)
- HowToUseButton.tsx: scoase ridicarea la hover (-translate-y-px) și apăsarea în jos (active:translate-y/inset shadow) — butonul nu mai sare nici înainte, nici după click. Hover-ul (umbră + brightness) doar în starea normală, activă. În tur: fundalul dispare în 150ms (nu se mai vede pastila), brightness 1.1 fix, discul are mereu umbra „luminată” (cu !), inelul mereu 2.3.
- tsc 0, eslint 0/22; verificat cu click real și mouse-ul rămas deasupra: translate none, shadow none, fundal transparent, poziție neschimbată.

### Iterația 428 — How to use: vocea nu mai e tăiată la schimbarea tab-ului, animația rămâne sincronizată (Julian)
- Cauză: la „Now we are in Addition…” turul apasă alt tab (selectOp); efectul din MathExplorer care închide lecția la schimbarea operației chema ls.close() → voiceHush() → vocea se oprea la jumătatea propoziției, iar a.at()/heard() mergeau pe timp, deci mâna o lua înainte.
- MathExplorer.tsx: închide lecția (și oprește vocea) doar dacă e chiar o lecție deschisă (lsOpenRef).
- tsc 0, eslint 0/22; în pane, cu speechSynthesis.cancel interceptat: în primul pas nu mai e niciun cancel la schimbarea tab-urilor (înainte 2, din useLessons.close), doar la trecerea între pași.

### Iterația 429 — pe telefon NEW NUMBERS și EXPLAIN TO ME la mărime întreagă (12px); STOP mai îngust (Julian)
- ActionButtons.tsx: pe telefon (portret și landscape) cele trei nu mai sunt câte o treime: Stop = 3.5rem, iar Explain to Me / New Numbers împart restul (Explain +0.25rem, are cuvinte mai lungi). Înainte FitScale le micșora (Explain 85%, New Numbers 88%; landscape Explain 96%). Desktop/tabletă neschimbate (toate 10px).
- Diagnostic (de reparat în iterația următoare, după acordul lui Julian): pe telefon, după Back, vocea naturală (Kokoro) generează propozițiile într-un singur lanț (genChain) care NU e anulat la hush — se termină întâi propozițiile vechi, abia apoi cele noi (de unde întârzierea și desincronizarea); și nu se păstrează sunetul deja făcut (Back îl generează din nou). Generarea rulează pe firul principal (WebGPU + fonemizare JS), deci pe telefon încetinește animația (sacadat).
- tsc 0, eslint 0/22; măsurat fără micșorare la 390×844 și 844×390.

### Iterația 430 — ramă de grup pentru Explain/New Numbers/Stop și Pause/Prev/Next, peste tot; scris 12px și pe desktop (Julian)
- ActionButtons.tsx: GROUP_BOX (bg-zinc-800/50, margine teal închis #2f6574/80, lumină fină sus, umbră) — folosit de banda din antet, banda din coloană și rândul Pause/Prev/Next. Scrisul celor trei 12px și de la sm în sus (era 10px); Stop cu px-3 ca banda să nu se lărgească; în coloana de tabletă New Numbers | Stop = grid 1fr | auto. Pe telefon spațiile dintre butoane 0.5rem (formula 100%-1rem-3.5rem).
- MathExplorer.tsx: banda pe telefon nu mai e fără ramă (phone:px-2 py-1.5 rounded-xl).
- ControlsColumn.tsx: rândul Pause/Prev/Next în ramă (nu în Testing); pe telefon aceeași lățime/deplasare ca rama benzii, cele trei flex-1 cu gap 0.5rem; învelit într-o celulă phone:w-0 ca să nu lărgească grila (altfel STEP DELAY sărea peste tablă în landscape).
- tsc 0, eslint 0/22; verificat 390×844, 844×390, 820×1180, 1456×828 (fără micșorare FitScale, fără scroll orizontal).

### Iterația 431 — grupurile inversate: Pause/Prev/Next ↔ Explain to Me/New Numbers/Stop (Julian, desktop și mobil)
- Desktop lat (bandInline): în antet stă acum Pause/Prev/Next (PauseNav header, în GROUP_BOX), iar Explain/New Numbers/Stop coboară în coloană (band se dă mereu, nu doar când nu încape; ControlsColumn pauseInHeader ascunde rândul Pause de acolo). Copia invizibilă din antet (pentru măsurare) e acum grupul Pause.
- Tabletă (coloană, md+): Explain/New Numbers/Stop deasupra, Pause/Prev/Next dedesubt. Telefon (portret, landscape și land, ex. 1024×560): Pause/Prev/Next sus, Explain/New Numbers/Stop dedesubt.
- ControlsColumn.tsx: butoanele Pause/Prev/Next mutate în componenta exportată PauseNav (header: cele trei pe un rând). MathExplorer.tsx: banda din coloană col-span-2 și md:min-w-[calc(100%+6px)] (cât rândul Pause, care iese 6px — EDGE_3).
- tsc 0, eslint 0/22; verificat 1456×828, 820×1180, 390×844, 844×390, 1024×560. De urmărit: la 1024×560 tamburii N1/N2 încep la 359px, sub marginea coloanei (363) — ramele ating tamburii; probabil existent și înainte (butoanele ajungeau tot la 368).

### Iterația 432 — vocea naturală pe telefon: Back răspunde imediat, animația nu mai e sacadată (Julian)
- voice.ts makeAudio: cache de propoziții deja făcute (ultimele 80, cheie voce|text rostit) → Back le spune imediat; o propoziție a cărei rând vine după hush / pas nou (sayGen schimbat) e sărită — înainte lanțul genChain făcea întâi toate propozițiile vechi.
- voice.ts loadKokoro: Kokoro rulează într-un Worker (cod inline, blob, type module, import din CDN, WebGPU), prin aceeași formă KTts (generate → toBlob); fiecare propoziție are 15 s, altfel vocea browserului. Dacă Worker-ul nu pornește / nu încarcă → ca înainte, pe pagină.
- tsc 0, eslint 0/22; în pane: Worker-ul încarcă modelul (1.1 s din cache) și face o propoziție în 0.54 s; pagina nu mai descarcă nimic de la HF (deci calea Worker); cu click real, Explain cântă blob-uri; Pause + Prev: sunetul pornește în ~270 ms (din cache).

### Iterația 433 — restructurare, etapa 1: Pause/Back/Next devin bară de player jos; Explain înapoi în antet; New Question la Probabilities (Julian)
- Plan aprobat (în 3 etape): 1) reparația + bara de player; 2) desktop/tabletă: tabla urcă imediat sub antet și se apropie de margine, coloana doar setări; 3) telefon: Explain sub tab-uri, setările pe un rând.
- PlayerBar.tsx (nou): Pause / Prev / Next (PauseNav header) fix jos, la mijloc, în GROUP_BOX; apare cât rulează explicația sau se poate parcurge (isAnimating || canPrev || canNext) și în tururi (lift: deasupra barei turului, bottom 4.75rem; pe telefon deasupra barei de pași, 2.75rem / 6.5rem).
- ControlsColumn: rândul Pause/Prev/Next scos (props-urile nefolosite scoase din destructurare). MathExplorer: antetul are din nou Explain/New Numbers/Stop (actions(false)), banda din coloană doar când nu încape în antet (ca înainte de 431) — repară Stop ieșit din ramă la Probabilities și grupul peste tamburi la Fractions.
- ActionButtons newLabel; la Probabilities „New Question”; tourStops găsește /^New (Numbers|Question)$/.
- tsc 0, eslint 0/22; verificat 1456×828 (Addition/Fractions/Probabilities, bara apare la Explain, în How to use stă deasupra barei turului 697–741 vs 768–816), 820×1180 (Stop în ramă, fără atingere de tamburi la toate trei), 390×844, 844×390.

### Iterația 434 — restructurare, etapa 2 (desktop/tabletă): tabla urcă sub antet, setările stau sus lângă ea (Julian)
- ControlsColumn: followLine = false peste tot — coloana (acum doar setări) stă sus, lângă tablă, în toate operațiile (cum era la fractions), nu sub linia operanzilor; tamburii rămân la 10px după coloană (leftRoom).
- MathExplorer: desk:lg:mt-[2.875rem] (loc pentru comutatorul de sub titlu) doar când banda NU e în antet; cu banda în antet antetul e deja destul de înalt.
- La 1456×828: tamburii N1 de la 236 → 190px, coloana de la 407 → 199px (How to use se termină la 131).
- tsc 0, eslint 0/22; fără suprapuneri coloană/tablă la toate operațiile la 1456×828, 1024×768, 820×1180, 1024×560; tastele de la Probabilities nu mai intră sub How to use (1024×768: 143 vs 131).

### Iterația 435 — restructurare, etapa 3 (telefon): Explain/New Numbers/Stop imediat sub tab-uri (Julian)
- ControlsColumn: pe telefon în portret banda e prima în grilă (phone:portrait:order-first, mb-1), setările dedesubt; în landscape rămâne după comutatoare (STEP DELAY e așezat lângă primul rând acolo — cu banda prima intra peste ea).
- tsc 0, eslint 0/22; verificat 390×844 (Addition, Division, Probabilities), 844×390. De urmărit: la Probabilities pe telefon rămâne un gol deasupra STEP DELAY (rândul comutatoarelor ascuns) — probabil existent dinainte.

### Iterația 436 — tamburii mai departe de setări, cifrele mai aproape de tamburi, setările centrate pe tamburi, totul mai sus (Julian)
- OperandDrum.tsx: DRUM_GAP = 5 (între tambur și eticheta N1/N2, era 15) în DRUM_REACH; AddSub/Multiplication/Division: gap-[0.3125rem] în cutia tambur+etichetă (cifrele vin 10px mai aproape de tamburi, și pe telefon).
- useLayoutMeasures usePageRoom: tamburii încep la 20px după butoanele coloanei (era 10), etichetele la 61 după începutul tamburilor (5 + 56) — cifrele rămân pe loc, tamburii +10px spre dreapta.
- ControlsColumn: coloana se așază cu mijlocul perechii WHOLE|DECIMAL + NATURAL|± pe mijlocul tamburilor (primul top – ultimul bottom, [data-drum]); fractions și probability: locul implicit. SevenSeg zoom 0.85 legat direct de fractions.
- MathExplorer: zona tablei urcă încă 24px (md:-mt-[2.0625rem], era 0.5625rem), nu la Probabilities. Banda din coloană md:w-max (cu scrisul de 12px era mai lată decât coloana și intra peste tamburii de la Fractions pe tabletă).
- La 1456×828: tamburii N1 de la 190 → 164px, la 25px de coloană (era 15); mijlocul setărilor = mijlocul tamburilor (223).
- tsc 0, eslint 0/22; fără suprapuneri la toate operațiile la 1456×828, 1024×768, 820×1180, 844×390; 390×844 văzut.

### Iterația 437 — tamburii încep sub marginea stângă a lui How to use (Julian: „o distincție clară”)
- useLayoutMeasures usePageRoom: începutul tamburilor = max(butoanele coloanei + 20, marginea stângă a [data-howto]).
- FractionBoard: marginLeft cu leftRoom + 81 (era 71: compensează cei 10px mutați din gap-ul celorlalte table), deci și fracțiile încep la How to use.
- tsc 0, eslint 0/22; tamburii = How to use la Addition/Multiplication/Division/Fractions: 1456×828 (255), 1024×768 (253), 820×1180 (252). În landscape / 1024×560 coloana (22rem) e mai lată decât până la How to use: tamburii rămân după ea (366–398), fără suprapuneri.

### Iterația 438 — coloana nu mai sare la schimbarea tab-ului; WHOLE/NATURAL/STEP DELAY aliniate fiecare; tablă 10px mai jos, tamburii 5px la stânga de How to use (Julian)
- Bug: la schimbarea tab-ului coloana urca și cobora (top 2.875rem → 0 → 0.97rem): era măsurată pe tablă cât tabla încă intra animat; apoi revenea la locul implicit cât tamburii lipseau. Acum: dacă un strămoș al tamburului are o animație în curs → re-măsurare după 120 ms; fără tamburi → rămâne pe loc; poziții luate relativ la zona tablei + offsetTop (fără alunecarea ei).
- ControlsColumn: WHOLE pe mijlocul primului tambur (top-ul coloanei), NATURAL pe mijlocul ultimului (marginTop în plus, rowGaps.s), STEP DELAY pe linia de sub numere ([data-opline], rowGaps.d), doar în jos (max 0). Probabilities scoasă din followLine (locul implicit).
- useLayoutMeasures: tamburii încep la How to use − 5px. MathExplorer: zona tablei md:-mt-[1.4375rem] (10px mai jos decât în 436).
- La 1456×828: whole 194 = d1 194, natural 272 = d2 272, step delay 319 ≈ linia 317; coloana fixă (171) între Addition/Subtraction/Multiplication/Division; la Fractions/Probabilities sare direct la locul lor (199), fără sus-jos. Cu DECIMAL, rândurile N1/N2 DECIMALS împing NATURAL mai jos (fără spațiu în plus).
- tsc 0, eslint 0/22; fără suprapuneri la 1456×828, 1024×768, 820×1180.

### Iterația 439 — trecerea între operații lină (setările intră animat), Fractions mai jos și aliniat, mâna din How to use mai mare, pinul busolei pulsează 10% (Julian)
- ControlsColumn: la schimbarea operației grila setărilor apare cu fade + 0.75rem din stânga (650 ms, după 120 ms; nu la prima afișare) — mutarea coloanei la noul loc se face cât e invizibilă. Măsurarea nu mai așteaptă tabla: scade translate-ul animației opBoardIn ([data-op-board]) și ia locul final imediat.
- Fractions: în followLine — NATURAL cu marginea de sus pe marginea de sus a primului tambur, STEP DELAY pe a celui de-al doilea; zona tablei 10px mai jos (md:-mt-[0.8125rem]).
- HowToUseButton: svg 1.05rem (era 0.9), degetul scurtat în desen (top 4.45 în loc de 3.5) ca să rămână la fel de lung; cercul de tap mutat la vârf. PageStyles pinPulse scale 1.1 (era 1.6).
- Tabla, tamburii și semnele aveau deja animația opBoardIn/opFadeIn (măsurat în pane: tamburii de la Fractions apar în 0.8 s).
- tsc 0, eslint 0/22; 1456×828: Fractions natural 175 = tambur 175, step delay 227 = tambur 227; coloana sare o singură dată (ascunsă de fade); fără suprapuneri la 1456×828, 1024×768, 820×1180.

### Iterația 440 — tamburii nu mai ating N1 / N2: 10px între tambur și etichetă (Julian)
- OperandDrum DRUM_GAP = 10 (436 îl făcuse 5: „aproape se intersectează”); AddSub/Multiplication/Division gap-[0.625rem]; usePageRoom −66 (10 + 56); FractionBoard leftRoom + 86 — tamburii rămân la How to use − 5px peste tot (1456×828: 250 vs 255), cifrele vin 5px mai la dreapta decât în 439.
- tsc 0, eslint 0/22; gap măsurat 10px pe desktop și telefon (390×844); fără suprapuneri la 820×1180.

### Iterația 441 — STEP DELAY: topul rotiței pe topul liniei orizontale de sub numere (Julian)
- ControlsColumn measure: rowGaps.d așază marginea de sus a rotiței step delay (.rounded-md din grupul Step delay) pe marginea de sus a [data-opline] (Addition, Subtraction, Multiplication); Division (opline = semnul ÷, „center”) — mijloacele ca înainte; Fractions — topul celui de-al doilea tambur (439).
- tsc 0, eslint 0/22; 1456×828: rotița 315 = linia 315 la Addition/Subtraction/Multiplication; în Chrome-ul lui Julian (computer use, doar citire) la fel.

### Iterația 442 — la schimbarea tab-ului setările intră din stânga, mai încet, rând cu rând, odată cu cifrele (Julian)
- ControlsColumn: fiecare rând vizibil al grilei (WHOLE | DECIMAL, NATURAL, STEP DELAY, Explain to Me / New Numbers / Stop când e în coloană; display: contents → copiii lui; rândurile mai mici de 12px — slotul DECIMALS închis — sărite) intră cu opacity 0 → 1 și translate −2.5rem → 0, 950 ms, cubic-bezier(0.33,0,0.2,1) ca opDigitIn, întârziere 200 + i·180 ms (N1 cade la 200, N2 la 380).
- tsc 0, eslint 0/22; verificat în pane (820×1180) întârzierile: Subtraction 200/380/560/740, Fractions 200/380/560, Probabilities 200/380.

### Iterația 443 — setările intră toate odată din stânga, în același ritm cu cifrele (Julian: nu în cascadă)
- ControlsColumn: în loc de rând cu rând (442), toată grila (WHOLE, NATURAL, STEP DELAY, Explain… când e în coloană) alunecă odată: opacity 0 → 1, translate −2.5rem → 0, 750 ms după 200 ms, cubic-bezier(0.33,0,0.2,1) — exact ca opDigitIn (N1).
- tsc 0, eslint 0/22; o singură animație pe grilă (d200 dur750) verificată în pane.

### Iterația 444 — verificare completă voce + Pause / Back / Next (Julian), o protecție în plus la Pause
- Test automat în pane (vocea naturală pornită, voice-only oprit pe durata testului, apoi pus la loc): pentru fiecare operație Explain → 2 baloane → Pause (2 s) → Back → Back → Next → (Resume separat). Urmărit: textul balonului, cuvântul rostit în balonul curent (.say-w.saying — vocea pe același pas), sunetul, cadrele > 50 ms.
- Rezultate 1456×828, toate 6 operațiile: Pause oprește sunetul și ține balonul și pasul; după Back / Next balonul se schimbă în ~50 ms, vocea pornește în ~205 ms și e pe balonul afișat. Resume: „Resuming the current step from the beginning.” apoi pasul de la început, cu voce. Back apăsat de 4 ori rapid: vocea pe pasul afișat. După Back/Next explicația merge mai departe singură (așa e regula din it. 263). 390×844 (Multiplication, Fractions): la fel; o dată la Multiplication sunetul a continuat după Pause — nereprodus în 14 încercări.
- voice.ts speakMore: cuvintele care vin cât explicația e pe pauză nu mai pornesc vocea (Resume spune pasul din nou).
- How to use (Addition, primii 3 pași): vocea pe balonul afișat la fiecare oprire.
- Cadre > 50 ms: ~4% (dev mode). Nu e testat pe telefon real.
- tsc 0, eslint 0/22.

### Iterația 445 — balonul nu mai stă sub barele de jos; Pause/«/» în banda lui Explain cât rulează; adunarea cu semne nu mai iese din ecran pe telefon (Julian)
- ActionButtons `player`: cât rulează explicația, Explain to Me și New Numbers (oricum oprite) sunt înlocuite de PauseNav header compact (Pause, «, » — săgețile fără text, aria-label păstrat) — Stop rămâne; banda din antet își păstrează locul. PlayerBar (jos) doar când explicația s-a terminat (Back prin ea) și în tururi când nu rulează nimic.
- ExplainBalloon barsTop(): bara turului ȘI bara de player (când e arătată) — locul balonului (floor, yMax, cost, clamp final, meniul vocii) le evită pe amândouă; HowToUse la fel (barTop, avoid). După ce își găsește locul, dacă pagina se derulează (telefon culcat) și balonul e sub ecran / sub bare, pagina se derulează cât să-l arate.
- addsub/useFit: pe telefon, în forma rescrisă a unei sume cu semne („9 − 5”, fără tamburi), dl = cel mai din stânga lucru desenat (semnul operației, linia, svg/span), nu prima cifră — înainte minusul și liniile ieșeau din ecran la stânga (tabla la −208px).
- Verificare automată (Next pas cu pas, la fiecare pas: ceva din tablă tăiat stânga/dreapta, balon sub bara de player, balon în afara ecranului) — Addition ±, Subtraction ±, Addition, Multiplication, Division, Fractions, Probabilities la 390×844, 844×390, 820×1180, 1456×828: OK; rămase doar treceri scurte (Fractions la sfârșit depășește dreapta cât se micșorează animat; în landscape balonul la primul pas, înainte de derulare).
- tsc 0, eslint 0/22.

### Iterația 446 — balonul explicației: difuzorul animat e butonul de voce (✕ roșu când e oprit); butoanele unul sub altul (Julian)
- VoiceControls: useVoiceLit(k, paused) (arcele aprinse după cuvintele rostite) și SpeakerToggle — difuzorul cu cele 5 arce, apăsat oprește vocea și arată un cerculeț roșu cu ✕ deasupra (dreapta-sus), apăsat din nou o pornește; aria-label / Tip ca înainte („Read aloud” / „Stop reading aloud”, turul îl găsește la fel). VoiceOnly `noSpeaker`.
- ExplainBalloon: scos difuzorul vechi de lângă ▾; în dreapta balonului, de sus în jos: SpeakerToggle, ▾ (vocile), Aa (doar voce / text) — pe toate mărimile (pe telefon nu mai e rândul de jos). Balonul: pr 2.7rem (telefon 2.4rem), min-h 5.6rem; în modul doar-voce Pause / Say it again centrate pe verticală.
- tsc 0, eslint 0/22; văzut 1456×828 (text, doar voce, ✕ roșu, meniul vocilor se deschide sub ▾) și 390×844.

### Iterația 447 — Take a Tour, oprirea „vocea mea” potrivită cu noile butoane din balon (Julian)
- tourStops (oprirea vocii, GENERAL_STOPS): „This speaker moves when I talk. Tap it, and a red cross comes on it: my voice is off.”; „Under it, the little arrow. It opens a list of voices beside it…”; scos „On a phone, the list opens upwards”; nou la final: Aa — „Tap it, and the words hide: you only hear me. Tap it again, and the words come back.” — chiar ascunde cuvintele (setVoiceOnly) și le aduce înapoi (onLeave pune setarea la loc), mâna și luminarea urmează butonul după ce balonul își schimbă mărimea (wait 1 s + a.light).
- ExplainBalloon: lista vocilor se deschide în stânga coloanei, de la săgeată în jos (în sus când nu e loc) — pe toate mărimile; lățimea ei pe telefon = până la marginea din stânga a coloanei. Balonul nu mai iese din ecran în lateral (clamp final, săgeata rămâne peste țintă) — pe telefon un text mai lung îl împingea afară cu tot cu butoane.
- tsc 0, eslint 0/22; Take a Tour rulat până la oprirea vocii la 1456×828 și 390×844: difuzorul cu ✕ roșu, lista lângă săgeată, Aa ascunde / aduce cuvintele; setarea doar-voce pusă la loc.

### Iterația 448 — Take a Tour, oprirea „vocea mea” rulată și pe tabletă și pe telefon culcat (Julian)
- Balonul ținut pe loc cât Aa ascunde/arată cuvintele: `balloonHold(on)` în ExplainBalloon (lock-ul ține și balonul liber al turului, fără mutare în jos); eliberat abia când vin cuvintele opririi următoare (HowToUse, înainte de `explainTour` și în cleanup) — altfel sărea jos-sus în pauza AFTER_MS.
- Meniul vocilor pe ecran scund (844×390): nici sub, nici deasupra nu încăpea (ieșea pe sus) → se deschide pe partea cu mai mult loc, cu `maxHeight` cât locul (scroll).
- Telefon culcat: STEP DELAY stătea peste Explain / New Numbers (marginTop din aliniere aplicat și când grupul e absolut lângă comutatoare) → `d = 0` când step delay e `position: absolute`.
- Verificat: tabletă 820×1180 și 844×390 — ✕ roșu, meniul lângă săgeată în ecran, Aa ascunde/arată (vo 1 → 0), balonul nu mai sare.

### Iterația 449 — vocea și scrisul independente în balonul explicației; amândouă oprite = pauză (Julian)
- Difuzorul doar oprește/pornește vocea, Aa doar ascunde/arată scrisul (nu se mai trag unul pe altul; `hideWords = only`).
- Amândouă oprite (`silent`): balonul arată „Paused. To resume, click the speaker or Aa.” (sau, fără explicație în curs, „My voice and the words are off…”) și trimite 'mx-silent'; useExplanation pune pauză (togglePause) și răspunde cu 'mx-silent-paused'. Oricare pornit la loc: Resume — „Resuming the current step from the beginning.”, pasul de la început (vocea sincronă).
- Trecerea lină și la difuzor (`keepSize()` înainte de schimbare, glide pe [hideWords, silent]). `pauseAll` nu mai îngheață animațiile din `[data-no-pause]` (glide-ul balonului și textul „Paused”), altfel balonul sărea la final.
- Lecțiile (VoiceControls) au rămas cu legătura veche Aa → pornește vocea.

### Iterația 450 — difuzorul și Aa în cerculețe; în mesajul de pauză apar desenate și merg apăsate; peste tot (Julian)
- VoiceControls: `ROUND` (margine cyan subțire + fundal) pe difuzor și Aa, mereu; `WordsToggle` (Aa comun pentru balon și lecții); `SilentNote` — „Paused. To resume, click [🔊] or [Aa].” / „My voice and the words are off. Click [🔊] or [Aa].”, desenele (difuzor activ, Aa fără tăietură) sunt butoane („Turn on the voice” / „Turn on the words”).
- Cât sunt ambele oprite, butoanele reale pulsează (`voiceBtnRing` — atenție: `voiceRing` exista deja în PageStyles, cu opacitate → butoanele dispăreau).
- Lessons / Try it / Show me (TestDemo): vocea și scrisul independente și acolo (Aa nu mai pornește vocea). Ambele oprite: Lessons nu mai trece singur la pagina următoare (Autoplay așteaptă; reluat — pagina de la început); Show me pe Autoplay pune pauză și la reluare repetă pasul (nonce).
- Turul, oprirea vocii: o propoziție nouă la final — „Turn both off, and I wait for you: tap one of them to go on.”
- Verificat: desktop (explicație — pauză, desenul difuzorului apăsat reia), lecția 1 Learn (mesaj, Aa din mesaj), telefon drept.

### Iterația 451 — numele culorilor scrise în culoarea lor, peste tot (Julian: „P (blue)” era alb)
- probPics: `tint(node)` — orice nume de culoare (green, white, red, blue, yellow, purple, orange) din cuvinte devine `<K>` (lasă K-urile deja puse). `colorOf(word)`.
- probModel: `makeProb` = `makeProbRaw` + tint pe întrebare și pe pași (tabla Learning, Show me, Try it, testul). lessonsProb: `PROB_LESSONS` = paginile cu tint.
- ExplainBalloon: un cuvânt care e nume de culoare — în culoarea lui, bold (explicațiile probabilităților; și turul: „the green arrow”, „the red Stop button”, „a red cross”).
- Verificat: Probabilities → One colour: întrebarea „P (purple)” și balonul pasului 1 colorate.

### Iterația 452 — „P (purple)” nu se mai rupe pe două rânduri (Julian)
- probPics `keepP(s)`: „P (” cu spațiu nedespărțitor; un P (…) scurt (≤ 24 litere) cu spații nedespărțitoare înăuntru. Aplicat în `tint` (întrebare, pași, lecții) și în balonul explicației înainte de împărțirea în cuvinte (vocea și sublinierea împart tot după \s, deci rămân sincrone).
- Verificat pe telefon 390×844, One colour: „P” și „(purple).” pe același rând în toți pașii.

### Iterația 453 — turul: o singură bară jos; Pause/Prev/Next arătate unde stau de fapt; bara turului cu numele ei (Julian: „complet confuz”)
- MathExplorer: PlayerBar nu mai apare cât merge turul (`show={!tour && !isAnimating && (canPrev || canNext)}`).
- Stop `prep` (tourHelpers/HowToUse): pregătit înainte de find, cu undo. Oprirea „Pause, Prev and Next” trimite 'mx-tour-player' → MathExplorer `tourPlayer` → PauseNav (activ, fără efect) în banda lui Explain to me, doar pe oprirea aceea.
- Bara turului: margine/umbră teal (#24a8a8), în stânga busola (Take a tour) + „TOUR” sau mâna + „GUIDE” (How to use); numele ascuns sub sm.
- Verificat la oprirea 8/14 pe 390×844, 844×390, 820×1180, 1456×828 și desktop: butoanele în bandă, balonul nu atinge bara, Step controls ascuns.

### Iterația 454 — bara turului: Skip → Exit, buton metalic vișiniu cu săgeată în sus (Julian: Skip părea dezactivat)
- HowToUse: Exit (`aria-label="Exit the tour"`) ca celelalte — `label press3d raised`, gradient 90° #5e0f1d → #c24a5e → #55101c, margine #4a0b16; săgeată în sus dintr-o linie (svg 16, stroke 2.2, mărimea `chev` a lui Back/Next).
- Verificat: desktop, 390×844 (bara 8–382, încape), 844×390, 820×1180; Exit închide turul.

### Iterația 455 — Exit: săgeata în sus din cutie (varianta B aleasă de Julian), mai mare și mai groasă
- HowToUse Exit: svg 16 — săgeată + cutie deschisă, stroke 2.6, w-3.5 / sm:1.125rem; pe telefon px-1.5 și gap-0.5 (bara de 374px încăpea cu 2px prea puțin).
- Verificat: desktop, 390×844 (scrollWidth = clientWidth), 844×390; Exit închide turul.

### Iterația 456 — Take a tour: tabul pe care e mâna se aprinde ca selectat (Julian)
- OperationTabs: `peek` din evenimentul 'mx-tour-tab' {op}; `activeOp = peek ?? realOp`, `none = noneProp && !peek` (turul general nu arată niciun tab ales) — linia-șarpe, nuanța, numele colorat și alunecarea dintre taburi, fără să schimbe pagina.
- tourStops: `peekTab(name)` după fiecare `point(tab(...))` în prima oprire și în „Some parts have something extra”; `onLeave` → null.
- Verificat desktop și 390×844: addition → … → probability în pas cu vocea; la ieșire niciun tab rămas aprins.

### Iterația 457 — butonul Take a tour: rotița și busola mai încet, fără rotiri bruște (Julian: „să nu atragem atenția prea mult”)
- HowToUseButton: banda rotiței `spin 8s` (era 2.4s); acul `needleDrift 9s ease-in-out` (PageStyles: stă pe nord, se rotește lin o tură, stă — fără depășire; needleSpin a rămas definit, nefolosit); pinul `pinPulse 3s` (era 1.3s). Și la hover, și cât merge turul.
- Verificat: acul ~100°/s cel mult, apoi stă ~4 s pe nord.

### Iterația 458 — turul, oprirea Stop: doar 2 pași, repede, fără voce, apoi spus ce a fost (Julian)
- stopStop: „Look: I press Explain to Me. Two quick steps, without my voice.”; `pace.read = 0.2` (era 0.4); hold imediat ce începe pasul 2, 1.6 s, apoi „That was Explain to Me. Now I press Stop, and everything stops at once.”
- Bug găsit: `busy()` căuta butonul „Processing…”, care nu mai există din it. 445 (în bandă sunt Pause/«/») → `until(busy, 8000)` aștepta 8 s degeaba și explicația ajungea la pasul 3; în fullExplainStop (How to use) explicația s-ar fi oprit prea devreme. Acum `busy` = Pause/Resume din bandă vizibil.
- Verificat: pașii 1 și 2, hold la 0.1 s după pasul 2, apoi cuvintele turului.

### Iterația 459 — busola: nemișcată după tur, nord–sud, roșu intens + turcoaz; „Some parts have something extra” deschide tabul (Julian)
- HowToUseButton: acul și pinul se mișcă doar cât merge turul (fără animație la hover); acul rotit −45° → arată nord–sud; roșu #ff2e2e sus, cealaltă jumătate #22b8d6 (turcoazul din dreapta lui Explain to Me). La fel TourBadge din bara turului.
- tourStops (GENERAL „Some parts…”): `open(name, op)` — mâna pe tab, apăsat, `selectOp`, `peekTab`; Fractions → tabla, Division → REMAINDER / DECIMALS, Probabilities → tastele „Kind of problem”; la ieșire înapoi la operațiunea de dinainte.
- Verificat desktop: Fractions → Division (REMAINDER vizibil) → Probabilities (tastele) → înapoi Addition; după Exit busola fără nicio animație.

### Iterația 460 — busola: jumătatea de jos alb argintiu (varianta A aleasă de Julian)
- HowToUseButton și TourBadge (HowToUse): #22b8d6 → #f4f6f8 (turcoazul se pierdea lângă inelul teal); roșul #ff2e2e rămâne sus.

### Iterația 461 — busola: pivotul din mijloc auriu (varianta 1 aleasă de Julian)
- HowToUseButton (`#ttPivot`) și TourBadge (`#tbPivot`): radialGradient #ffe9a3 → #d4a017 → #7a5600 în locul lui #ffffeb, ca să se vadă pe lângă roșu și alb.
- Verificat pe 390×844: pivot auriu, roșu sus, alb jos.

### Iterația 462 — pivotul auriu chiar se vede (Julian: „e roșu cu alb”)
- Cauza: butonul Take a tour e desenat de două ori (copia `data-tour-lead` e `display:none` pe unele lățimi); `url(#ttPivot)` / `url(#ttRing)` arătau spre gradientul din copia ascunsă → pivotul transparent (se vedea acul prin el), inelul la fel.
- Pivot: culori simple (#d4a017 + un cerc de lumină #ffe9a3), fără id; inelul: id unic cu `useId()`. La fel în TourBadge.
- Regulă: în componente desenate de mai multe ori, gradiente SVG doar cu id unic (useId).

### Iterația 463 — turul, „Some parts…”: Fractions arată numitorul comun în ~3 s (Julian: „foarte rapid, maxim 6 secunde”)
- Oprirea împărțită: „… Fractions find a common denominator first. Look:” → 1/2 + 1/3, Explain to Me, fără voce (voice only pus deoparte), `seekStart` cu `nav.target = { step: 3, fired: -1 }` — pașii sar instant până la „6 is in both lists. It is our common denominator.”, acolo hold 2.6 s, stop, hold eliberat după 0.5 s (altfel apărea o clipă pasul următor). Apoi `say` Division (REMAINDER/DECIMALS) și `say` Probabilities (tastele).
- Verificat desktop: de la primul pas până la oprire ~3 s, listele de multipli cu 6 verde pe tablă; apoi Division, Probabilities, înapoi Addition.

### Iterația 464 — turul: după exemplele fără voce, vocea și scrisul revin (Julian: „nu mai aud nimic, textul nu se vede”)
- Cauza: în „Some parts…” setarea vocii era citită de pe butonul din balon (`one('[aria-label="Stop reading aloud"]')`) — negăsit în acel moment → vocea rămânea oprită după demo; cu Aa activ, și scrisul ascuns → „silent” → explicația/turul fără nimic. În oprirea Stop, voice only nu era pus deoparte deloc.
- voice.ts: `savedVoiceOnly` exportat. tourStops: ambele demo-uri citesc `savedVoiceOn()` / `savedVoiceOnly()`; voice only oprit pe durata pașilor fără voce și pus la loc după (și în onLeave).
- Verificat cu voce reală și Aa activ: Stop — pașii cu scris, apoi difuzor pornit și voice only la loc; Fractions — la fel, apoi Division/Probabilities cu vocea.

### Iterația 465 — Take a tour: oprirea nouă despre fereastra explicației (Julian)
- MathExplorer: `tourSteps` ('mx-tour-steps'); `StepsWindow veiled` (opacity 0, fără click) cât merge turul general până la oprirea ei. HowToUse: bara turului urcă lin ('mx-tour-lift' px → `bottom`, 700 ms).
- tourStops `stepsStop` (după stopStop, turul are acum 15 opriri): unde e (dreapta pe computer; jos pe telefon / tabletă, bara turului urcă deasupra ei), săgeata o deschide (click real pe buton), marginea o mărește și o micșorează (animat pe stilul ferestrei, 1.1 s, apoi stilul pus la loc), săgeata o închide; lumina și bara urmăresc fereastra (`track`); la ieșire fereastra rămâne cum era.
- `stepsBox` cu document.querySelector (jurnalul e `hidden` cât e închisă — `one()` nu-l găsea).
- Verificat: desktop (lățire spre stânga, lumina după fereastră), 390×844, 844×390, 820×1180 (bara turului urcă/coboară cu fereastra).

### Iterația 466 — Take a tour, oprirea „wheels”: rotițele fracțiilor arătate pe o fracție (Julian)
- GENERAL_STOPS[1]: după demo-ul rotițelor N1, la „In Fractions” mâna apasă tabul Fractions (`selectOp`, `peekTab`), apoi săgeata verde a rotiței Numerator 1 („Numerator”, +1 cifră) și a rotiței Denominator 1 („Denominator”, +1 cifră); la ieșire numerele fracției puse la loc și înapoi la operațiunea de dinainte.
- Verificat desktop: Numerator 1: 1→2, Denominator 1: 1→2, apoi Addition.

### Iterația 467 — ecranul stins / altă aplicație: pauză automată, Resume reia pasul (Julian)
- Înainte: la `visibilitychange` doar vocea era oprită (hush); animația mergea mai departe → desincronizare.
- timing.ts `setAway(on)`: `html[data-away]` (PageStyles: Resume pulsează — `awayPulse`) + 'mx-away' (ExplainBalloon: „Paused while you were away. Press Resume.”).
- useExplanation: pagina ascunsă cât rulează (fără tur) → togglePause; Resume (cel obișnuit) reia pasul de la început; nota dispare la apăsare.
- HowToUse: pagina ascunsă → pauza turului; Resume după „away” → oprirea curentă de la început (`rerun` în dependențele efectului; resumeAll dacă rula o explicație).
- TestDemo (Show me, Autoplay): pauză; Play după „away” → pasul din nou (`setNonce`). Lessons: vocea oprită; la întoarcere pagina spusă din nou (`backN`).
- Verificat desktop cu `visibilityState` simulat: explicația — pauză, notă, Resume pulsează, „Resuming…” apoi pasul; turul — pauză, notă, Resume → oprirea 1 de la început.

### Iterația 468 — pe pauză, difuzorul nu mai pulsează (Julian)
- voice.ts: `useVoiceHeld()` (vPaused, anunțat la voiceCtl.pause/resume). VoiceControls: `useVoiceLit` și VoiceOnly nu mai aprind arcele cât vocea e ținută sau `pauseState.paused`.
- Verificat: turul — vorbind arcele 2–3, pe pauză 0, la Resume din nou; explicația pe Pause — 0.

### Iterația 469 — turul: paginile operațiilor chiar se deschid; pașii rapizi fără ✕ pe difuzor; „Welcome back” spus (Julian)
- Prima oprire: la fiecare nume, `selectOp(op)` + `peekTab` — pagina operației se vede în pas cu vocea; la ieșire înapoi la operațiunea de dinainte.
- Cauza „mute + text” (9/15 Stop, 12/15 Fractions): pașii fără voce opreau vocea prin difuzor ('mx-voice') → ✕ roșu. Acum 'mx-voice-quiet': ExplainBalloon `quiet` → `talk = voice && !quiet` (explainVoice, voiceRef, sublinierea), difuzorul rămâne neatins. Setările salvate nu se stricau (verificat tot turul: ls 1/0 de la început la sfârșit).
- Away: `AWAY_TEXT` „Welcome back! Press Resume, and we go on from where we stopped.” afișat și, la întoarcere, spus (voiceResume + speak cu cheia balonului); TestDemo: „… Press Play …” cu voiceSay.
- Verificat: paginile ADDITION→…→PROBABILITIES în pas cu cuvintele; 9/15 și 12/15 difuzorul „on” tot timpul; away în tur — nota, vocea vorbește (arcele se aprind), Resume reia oprirea.

### Iterația 470 — ecranul ținut aprins cât rulează ceva (Screen Wake Lock) (Julian)
- explorer/wakeLock.ts: `wakeHold(name, on)` — set de deținători; cât există unul și pagina e vizibilă, `navigator.wakeLock.request('screen')`; altfel eliberat; cerut din nou la `visibilitychange`. Refuz (baterie, politici) → nimic.
- Deținători: 'explain' (isAnimating && !paused), 'tour' (!paused), 'demo' (Show me pe Autoplay, pornit, nepus pe pauză), 'lessons' (Autoplay, nu pe ultima pagină).
- Verificat: cererea pleacă la pornirea explicației; panoul aplicației o refuză (NotAllowedError) fără efecte. Atenție: în artifact (iframe pe claude.ai) poate fi blocată de politica iframe-ului; pe site-ul propriu (https) ar trebui să meargă.

### Iterația 471 — turul, „Some parts…”: Division își luminează butoanele, Probabilities tastele (Julian)
- Lumina tablei de la Fractions rămânea peste Division (dreptunghiul peste CLASSIC / REMAINDER). Acum: REMAINDER + DECIMALS luminate (după `until` — butoanele apar cu animație), apoi o propoziție nouă „And CLASSIC or EQUAL DECIMALS: two ways to move the decimal point before we divide.” cu CLASSIC + EQUAL DECIMALS luminate; Probabilities: tastele luminate.
- Testare: panoul browserului ascuns trimite `visibilitychange` → pauza „away” pornea în teste; în teste: `visibilityState` forțat 'visible' și evenimentul oprit în captură.
- Fracții × / ÷: pagina Learning de la Fractions face doar + și − (cu semne); înmulțirea și împărțirea există doar în lecții (f6, f7). Întrebat pe Julian dacă le adăugăm pe tablă.

### Iterația 472 — Fractions în Learning: înmulțire și împărțire (Julian)
- model.tsx `FracOp = 'add' | 'mul' | 'div'`; useProblem `fracOp` / `chooseFracOp` (și în snapshot/restore); registry: `fracOp` în BoardContext, cheia tablei îl include, `blocked` pentru ÷ cu a doua fracție 0.
- ControlsColumn: la Fractions, în locul lui WHOLE | DECIMAL, comutatorul cu 3 poziții „+ / − · × · ÷” (SlideToggle, iconițe svg).
- FractionBoard: semnul dintre fracții după operație; pentru × / ÷ rândurile: (÷) prima × a doua întoarsă (încercuită verde), numărătorii × peste numitorii ×, produsul cu ÷g și tăiat, apoi întreg / număr mixt. scriptMulDiv.ts: pașii cu voce (semnele, simplificarea, numărul mixt, „All done!”).
- Verificat desktop: 5/5 × 9/3 → 45/15 → 3; 5/5 ÷ 9/3 → 5/5 × 3/9 → 15/45 → 1/3; telefon 390×844: tabla încape (rândurile se împart).

### Iterația 473 — balonul nu mai acoperă cifrele lucrate; „= rezultatul simplificat” la fracții (Julian)
- ExplainBalloon: obstacolele includ `[data-keep-clear]`; poziția „alături” (aside) trece și de ele la înălțimea balonului și e refuzată dacă tot ar acoperi ceva (rămâne dedesubt).
- Marcate `data-keep-clear`: OpChip (÷6 / ×2), valoarea nouă mică din Crossable, cifrele noi ale tăieturilor din AddSub și Division, chip-urile de împrumut/transport din AddSub, Multiplication, Division.
- Fracții (+/− și × / ÷): după simplificare (dacă numitorul nu devine 1) un rând nou „= 5/4” curat, cu pas „So the simplified fraction is …”; numărul mixt (la +/−) sare acum din rândul curat (refs cn / cd).
- Verificat: desktop 5/6 + 6/4 → 28/12 ÷4 → = 7/3 → mixt; 5/6 × 6/4 → 30/24 ÷6 → = 5/4 = 1 1/4, balonul nu acoperă ÷6 și nici 5/4; telefon 390×844 la fel.

### Iterația 474 — turul: rama cyan peste butoanele balonului, nu sub el (Julian)
- HowToUse: rama „hole” (z-35, cu umbrirea paginii) rămâne; în plus aceeași ramă fără umbrire la z-41, deasupra balonului (z-40), sub mână (z-45). La oprirea vocii (🔊, ▾, Aa luminate) rama era sub balon, în spatele butoanelor; acum se vede în față.
- Verificat desktop: rama în jurul difuzorului, apoi a celor trei butoane la Aa.

### Iterația 475 — How to use la Fractions: + / −, × și ÷ explicate corect (Julian)
- Problema: cu × ales, oprirea „big button” zicea „1/2 + 1/3” și apoi explica 1/2 × 1/3 (și aștepta degeaba „common denominator”).
- tourHelpers: `tourCtx.p` (problema curentă, setată de HowToUse). tourStops: `FRAC_EX` pe operație (add 1/2 + 1/3 până la numitorul comun; mul 2/3 × 3/4 și div 1/2 ÷ 1/4 până la „That gives …”); `fracExplainStop` cu `get kid()` după `fracOp`.
- Oprire nouă după cifre: comutatorul „what the fractions do” — mâna apasă + / −, ×, ÷ pe rând, apoi revine la ce era ales. Prima oprire: „Fractions: parts of a whole” (nu „adding”).
- Turul general, „Some parts…”: `chooseFracOp('add')` înainte de exemplul 1/2 + 1/3 (la final restore pune înapoi operația).
- Verificat desktop: ghidul cu × (2/3 × 3/4 → 6/12) și cu ÷ (1/2 × 4/1 → 4/2); turul general cu ÷ ales → „We add the fractions 1/2 + 1/3”, iar după ieșire ÷ e la loc.

### Iterația 476 — Fractions: degetul pe numărător și pe numitor când sunt numite (Julian)
- FractionBoard: numărătorul / numitorul fiecărei fracții au `data-frac-part` (n1, d1, n2, d2). tourStops: `fracPart(k)`.
- Ghidul How to use la Fractions, oprirea „the wheels”: la „above the line” degetul pe numărătorul de pe tablă + eticheta „Numerator”; la „under the line” pe numitor + „Denominator”; nu mai stă pe rotiță și nu mai adaugă o cifră. Oprirea e aceeași pentru + / −, × și ÷.
- Take a Tour, oprirea rotițelor cu „In Fractions”: fracția luminată cu rotițele; degetul întâi pe număr (cu eticheta), apoi pe rotița lui (o cifră în plus, ca înainte).
- Verificat desktop: ghidul — Numerator pe numărător, Denominator pe numitor; turul — Fractions deschis, Numerator apoi rotița.

### Iterația 477 — tabla înmulțirii sub Explain to Me; banda alunecă la Explain (Julian)
- Aspectul și comportamentul alese în macheta din chat (taste galbene, intrări albastre / #ff0066 apăsate, linii #ccffff+#222b2b pe marginile coloanei / rândului, partea de după rezultat se stinge difuz, rezultat verde lent, reset roșu, celălalt număr rămâne apăsat la o schimbare).
- explorer/TimesTable.tsx (nou); ControlsColumn `under`; MathExplorer: tabla la Multiplication / Learning; alunecarea benzii între coloană și rândul titlului (FLIP, butoanele intră pe rând), tabla urcă / coboare odată cu ea.
- 3 × 3 restrâns unde nu e loc (1456×828: taste 41px); 11 × 11 la 1920×1080 / 2056×1169 (taste 22px). Pe telefon (inclusiv 1180×820, 820×1180 la font 22px) ascunsă — etapa 3.
- Verificat: 7 × 8 = 56 și 5 × 6 = 30 (3 × 3, re-centrare); banda 25,471 → 649,101 lin la Explain și înapoi la Stop; tabla 622 → 490 → 622; fără suprapuneri la 1920×1080, 1456×828. tsc 0, eslint 0/22.

### Iterația 478 — tabla înmulțirii exact cât rama benzii Explain to Me (Julian)
- TimesTable: lățimea măsurată din [data-band-col] (rama cu cele 3 butoane), tastele cu fracțiuni de pixel: s = (lățime − 12·2px) / 11 (3 × 3: (lățime − 5·2px) / 4); MIN_FULL 20px; cifrele 58% din tastă.
- Verificat la 2056×1169 (fereastra lui Julian): rama 25.03 → 309.38, tabla 25.03 → 309.34, taste 23.7px; 6 × 7 = 42.

### Iterația 479 — explicația înmulțirii folosește tabla (etapa 2, Julian)
- multiplication/script.ts: la fiecare produs de cifre tabla apasă cifra lui N2 sus (rămâne apăsată cât se schimbă cifrele lui N1) și cifra lui N1 în stânga. Primul produs e un pas al lui: „Let's look in the multiplication table: a × d.” — se așteaptă rezultatul (look() dă ms); următoarele merg odată cu cuvintele lor (onShow). Cu 0: fără tablă, „Anything times 0 is 0.”
- Prev / Next (seek.active): jump() — tabla în starea pasului, fără animație; pasul „Let's look…” există și la seek, ca pașii să-și păstreze numerele.
- TimesTable: look / jump (timere proprii, neșterse de pickIndex), SHOW_MS 1850; o diferență de mărime sub 0,5px nu mai golește tabla (la sfârșitul explicației rezultatul rămâne).
- Vocea / scrisul / mut: prin say → explainSay, ca toți pașii (neverificat cu vocea reală — fără click real).
- Verificat 2056×1169: 26 × 55 — 6 × 5 = 30, 2 × 5 = 10, rândul al doilea la fel; « → tabla 5 × 2 = 10 corect. tsc 0, eslint 0/22.

### Iterația 480 — tabla pe telefon (pop-up) + puncte în tabla restrânsă + liniile #f1fefe (Julian)
- Tabla restrânsă: o fâșie îngustă de puncte înainte și după cele 3 numere (⋯ sus, ⋮ în stânga), doar unde mai sunt numere ascunse; geometria liniilor ține cont de fâșii (L(i), full).
- Telefon (și tabletele la fontul lui Julian, adică tot ce nu e `desk`): pe telefon nu există un colț liber cât rulează explicația (tabla acoperea rândul de rezultat, balonul urca peste cifre) — Julian a ales pop-up: tabla apare jos-dreapta, peste bara de pași și peste balon, doar la „Let's look in the multiplication table” și se închide singură; cât nu rulează nimic, butonul „× Table” o deschide / închide. Portal în <body> (altfel, la telefon culcat, ieșea sub ecran).
- Liniile: marginile #f1fefe (cerut de Julian), miezul #222b2b, verdele rezultatului neschimbat.
- Verificat: 844×390 — „× Table”, 5 × 6 = 30 vizibil (139–266 din 390); 390×844 — la pasul 6 se deschide, 6 × 6 = 36; 2056×1169 — liniile noi, 4 × 6 = 24. Verificat apoi și închiderea: 390×844, 39 × 46 — se deschide la pasul 6, 54 la 12 s, se închide la 15,5 s (în pasul 7), nu se mai deschide la celelalte produse; „× Table” ascuns cât rulează, înapoi după Stop. Rămâne: pe telefon culcat, deschisă de mână, tabla acoperă tab-ul Probabilities cât e deschisă.

### Iterația 481 — liniile tablei cu marginile #ff0066 (Julian)
- TimesTable .tt-v / .tt-h: marginile #ff0066 (capetele #a3003f, trecerea #7a2f4a), miezul #222b2b păstrat, strălucirea roz; verdele rezultatului neschimbat.
- Verificat 2056×1169: 4 × 6 = 24. tsc 0.

### Iterația 482 — primul balon al explicației vine odată cu alunecarea benzii (Julian: „coboară prea repede”)
- MathExplorer: cât pornește o explicație (isAnimating devine true, nu în Lessons / Testing), `html[data-explain-start]` 1,6 s; la sfârșit animația balonului de atunci e oprită (style.animation = none), ca să nu pornească din nou pop-in-ul obișnuit.
- PageStyles: `sayGlide` — 0,9 s, cubic-bezier(0.65, 0, 0.35, 1) (ca banda și tabla), întârziere 0,3 s, coboară 1,5rem cu fade și 85% → 100%.
- Verificat 2056×1169: balonul apare de la ~0,4 s, coboară până la ~1,3 s (tabla urcă 0,3–0,9 s), apoi rămâne pe loc, fără al doilea pop-in. tsc 0, eslint 0.

### Iterația 483 — tabla înmulțirii în How to use (Multiplication) și în Take a Tour (Julian)
- tourStops: `timesStop` după STEP DELAY în turul Multiplication — „Next, the multiplication table. Press a number on top, 4 … on the left, 6 … 4 × 6 = 24!”; mâna apasă Column 4 la „on top”, Row 6 la „on the left”, tabla luminată (balonul lângă ea, nu peste), apoi rezultatul arătat; la sfârșit liniile se retrag animat (reset(true)) și pe telefon tabla se închide (prep → undo).
- Take a Tour, „Some parts have something extra”: după Fractions — „Multiplication has a times table…”, se deschide Multiplication, aceeași demonstrație, apoi Division.
- TimesTable: `open(on)` în API (tabla de pe telefon); se măsoară o dată și când apare în timpul unui tur / al unei explicații (altfel nu se desena deloc); `[data-times]`. Pe telefon, în tur, tabla stă deasupra barei turului (bottom 4.5rem, lin).
- Verificat: 2056×1169 How to use — 7/9, Column 4 la 8 s, Row 6 la 19 s, 24 la 20 s, balonul sub tablă; Take a Tour — Fractions → Multiplication (4 × 6 = 24) → Division; 390×844 How to use — tabla se deschide, 24, 26px deasupra barei turului. tsc 0, eslint 0. Neverificat cu vocea reală (fără click real).

### Iterația 484 — tabla înmulțirii în Show me how (Lessons și Testing) (Julian, etapa 2)
- Refactorizare mică în TimesTable: `sizeRem` (mărimea dată din afară, nimic măsurat) și `apiRef` (telecomanda proprie, nu `timesApi` al paginii); `useDeskLayout()`.
- demoSteps: DemoStep `tt`; × 1 cifră (normal, nu la exemplul cu greșeala) și × 2 cifre: la primul produs un pas „Let's look in the multiplication table: x × y. The y on top, the x on the left — where the lines meet: …”, apoi la fiecare produs tabla merge odată cu pasul lui; 0: fără tablă.
- TestDemo: tabla în dreapta lui Check (desktop: 11 × 11, taste 1.15rem; telefon: 3 × 3, 1.25rem, sub coloană); urmează pașii — înainte (Play / ») apasă tastele animat, altfel (« , sărituri, alt exemplu) direct în starea pasului; la un exemplu fără produs încă se golește animat.
- Verificat: 1512×794 Testing → Show me how — 2 × 4: 4 sus, 2 în stânga, 8; 390×844 Lessons → Show me — 7 × 7 = 49 în tabla mică, balonul dedesubt. tsc 0, eslint 0. Neverificat: vocea reală; « / » în Show me cu tabla (logica: jump).

### Iterația 485 — lecția „The times table” (m2): pagina cu tabla înmulțirii (Julian, etapa 3)
- lessonsMul m2: pagină nouă (a 3-a din 5) — „All the rows together make the multiplication table. Press m on top … r on the left … r × m = p.” cu `TablePic` (TimesTable.tsx): tabla apasă singură numerele la 1,6 s după ce apare pagina (desktop: 11 × 11, taste 1.1rem; altfel 3 × 3, 1.4rem).
- Verificat: 1456×826 Lessons → lecția 2 → pagina 3: 3 sus, 5 în stânga, 15; 390×844: tabla mică în desen, fără depășire (scrollWidth). Neverificat: vocea reală (tabla pornește după 1,6 s, nu după un anumit cuvânt).

### Iterația 486 — Try it pentru înmulțirea cu 2 cifre (lecțiile m6, m7) (Julian)
- testing/tryMul2.tsx (nou, ca tryDivFrac): `planMul2` — primul rând (× unitățile, de la dreapta; ce se ține minte doar spus, ultimul transport scris în față), al doilea rând (întâi 0 sub unități, apoi × zecile), apoi suma pe coloane; `Mul2Board` — cele două numere (cifrele înmulțite luminate), cele două rânduri, linia, suma; căsuțe NumBox.
- TryIt: `isMul2Try(q)` → planMul2 / Mul2Board (prin calea „num”, ca împărțirea); lessonsMul m6, m7 fără `noTry`.
- Verificat: 1456×826 m6 — 3 exerciții rezolvate (o greșeală la primul), tabla arată 21 × 22: 42, 420, suma; 390×844 m7 — 301 × 13 încape (262px din 390), fără depășire. tsc 0, eslint 0.

### Iterația 487 — Show me și Try it pentru lecțiile m8 (zecimale) și m9 (minus) (Julian)
- Question `pt?: [da, db]` (cifrele după virgulă ale fiecărui număr scris). lessonExamples `mulSpecialExamples(kinds)` / `MulKind`: 'd1' 1,2 × 3 fără transport, 'd1c' cu transport, 'd2' 0,u × 0,v; 'na' −a × b, 'nb' a × (−b), 'nn' −a × (−b). Coloana arată numerele simple (fără virgulă / semne); întrebarea scrisă stă în `sx`, răspunsul în `sr` (antetul „sx = ?” deja existent în TestDemo / TryIt). LessonDef `mulX`; m8 `examples: [], mulX: ['d1','d1c','d2']`, m9 `mulX: ['na','nn','nb']`; Lessons makeQs → mulSpecialExamples.
- demoSteps `demoStepsMulX` (din demoStepsSigned când op = 'mul'): m8 — „înmulțim ca și cum n-ar fi virgulă”, pașii obișnuiți × 1 cifră (cu tabla înmulțirii), apoi numărăm cifrele după virgulă, apoi unde vine virgula (0 în față când lipsesc cifre); m9 — semnele (aceleași / diferite), înmulțim fără semne, regula semnului, răspunsul cu semn.
- TryIt (ramura mul): m9 — alegere „Same / Different signs” la început, la sfârșit „+ / −”; m8 — la sfârșit „câte cifre după virgulă în total?” (1/2/3) și „unde vine virgula?” (ex. 3.6 / 0.36 / 36); primul pas de cifră spune „first as if there were no point: 12 × 3” / „Now without the signs”.
- claude-tools/layout-tests.js: T.lesson / T.solve aleg tab-ul după litera lecției (m → Multiplication, d, f).
- Verificat: T.solve 1456×828 și 390×844 pentru m8 și m9 — câte 3 exerciții, 14 pași, terminate; T.lesson m8 desktop, m9 telefon — paginile ok; Show me m9 pe 390×844: −42 × 2 → 42 × 2 = 84 → „different signs give a minus” → −84, apoi −95 × (−6) cu tabla 3 × 3. tsc 0, eslint 0. Neverificat: vocea reală; „no wrong msg” din T.solve apare și la m3 (era pe Voice only — cuvintele ascunse), nu e de la schimbare.

### Iterația 488 — sfârșitul explicației: balonul dispare difuzat; la înmulțire numerele de o cifră nu mai sunt 0 (Julian)
- useExplanation `finish`: după ultimul balon („… Well done!”) așteaptă vocea (explainSpoken + explainGate), apoi 0,5 s (fără voce 2,6 s, timp de citit); abia apoi isAnimating = false (butoanele se întorc, FLIP) și `explainFadeAway()` — balonul (difuzor, text, Say it again, Pause) se dizolvă pe loc în 0,9 s, aceeași curbă ca banda. Un reset între timp anulează (`endGen`). Next trecut de capăt: imediat.
- explain.ts `explainFadeAway` / `explainTakeFade` (steag luat o dată); ExplainBalloon: dizolvarea de la tur (free) folosită și aici, 900 ms, cubic-bezier(0.65,0,0.35,1), blur 3px.
- MathExplorer: când isAnimating devine false, tabla de pe telefon (pop-up) se închide dacă e deschisă (timesApi.open(false)).
- useProblem `noZero`: la înmulțire un număr de o cifră (sus sau jos) nu e 0; și la pornirea paginii primele două numere nu sunt 0.
- Macheta pentru noul început al explicației la înmulțire (3 + 3 + 3 + 3 cu bulinele galbene 1–4, = 12 albastru, în afara balonului; sus / jos luminate odată cu vorbirea; „each digit on the bottom by all the digits above it”, cifrele de sus aprinse de la dreapta la stânga; „the same with every digit on the bottom”) — trimisă lui Julian; răspuns: fără exemplu fix, numerele curente; banda lângă balon (făcut în it. 489).
- Verificat: 20 × New Numbers la 1 × 1 cifre — niciun 0; 1456×828: explicația 9 × 5 se termină, balonul dispare la ~3,5 s după „Well done!” (fantoma 900 ms), Prev după sfârșit readuce pasul cu balonul, apoi iar dispare; 390×844: 6 × 7, fantoma 900 ms la locul balonului (40,712), pop-up-ul tablei închis. tsc 0, eslint 0. Neverificat: cu vocea reală (așteptarea după voce).

### Iterația 489 — începutul explicației la înmulțire: adunarea repetată cu numerele noastre, sus / jos luminate, regula arătată (Julian)
- multiplication/script.ts, începutul nou: „Multiplying means adding the same number a certain number of times.” (fără exemplul 3 × 4) → „Let's take our example: tA × tB means tA added tB times.” cu banda `AddStrip` → „We have a top number” (N1 aprins tot, setSweep1) + explainAdd „and a bottom number / digit.” (N2 aprins tot, `setSweep2` nou în MultiplicationBoard) → „We multiply each digit on the bottom by all the digits above it, one after the other.” (cifra de jos aprinsă, apoi cele de sus de la dreapta la stânga, pornite odată cu cuvintele) → (2+ cifre jos) „We do the same with every digit on the bottom. Then we add the rows.” (la fel pentru fiecare cifră de jos) → apoi pașii ca înainte („Start with the d…”).
- explain.ts: `Say.strip`, `explainStrip(strip)` (din onShow-ul pasului), `stripMs`, `STRIP_STEP_MS` 650. ExplainBalloon `AddStrip`: sub balon, în afara lui (în același înveliș — se mișcă și dispare cu el): termenii unul câte unul cu bulina galbenă #ffcc00 (1, 2, 3…), apoi „= rezultat” albastru #4aa8ff; peste 6 termeni: primii 3, „…”, ultimul (bulina = numărul). Animația `animate-strip-in` (PageStyles). Poziția balonului ține cont de înălțimea benzii (floor), ca să nu iasă din ecran pe telefon. Banda doar când N2 e întreg ≥ 1 (la N2 zecimal: doar fraza generală).
- Verificat: 1456×828 — 1 × 3: „1 + 1 + 1 = 3” sub balon; 60 × 45: ordinea pașilor, sus aprins (2), apoi și jos (4), măturarea pornește la 0,8 s după cuvinte, apoi pentru a doua cifră de jos; 390×844 — banda 20,721 346×119, în ecran (844); sfârșitul se dizolvă (fantoma) și cu vocea pornită + Voice only. tsc 0, eslint 0. Neverificat: vocea reală (sincronizarea „and a bottom number” cu vocea), tabletă.
- Notă: o pagină cu explain.ts schimbat prin HMR (fără reload) poate păstra balonul la sfârșit — artefact de dev; după reload e bine.

### Iterația 490 — Learning: pagina nu mai derulează la 1280×900 din cauza tablei înmulțirii (Julian, punctul vechi 3)
- Măsurat (fără / cu explicație): 1456×828 — scroll 0 deja (banda în coloană, tabla până la 796 din 814); 1280×900 Multiplication — scroll 36: tabla de sub bandă împingea fereastra pașilor (sub tablă, sub lg) sub ecran; Addition 0.
- TimesTable `measure`: pe lângă lățimea benzii și fundul panoului, și locul până la fundul ecranului, păstrând fereastra pașilor când stă sub tablă (`[data-steps-box]` nou în StepsWindow; `below` = panou.bottom − pași.top, constant cât crește panoul). Fără loc pentru 11 × 11 → tabla mică 3 × 3 (ca înainte, MIN_FULL).
- Verificat (Multiplication, în repaus și în explicație): 1280×900 scroll 0 (tabla mică, pașii la vedere), 1456×828 0, 1366×1024 0, 1920×1080 0 (11 × 11), 2056×1169 0 (tabla urcă la 490 în explicație). tsc 0, eslint 0.
- Verificat și (fără schimbare de cod): Voice only merge deja în tururi (How to use Learning / Lessons, Take a Tour); pe telefon « după sfârșit redeschide tabla la pasul „Let's look in the multiplication table”.

### Iterația 491 — How to use în Lessons pentru Probabilities (Julian, punctul 4)
- Learning avea deja turul lui (it. 399); în Lessons → Probabilities lipseau butoanele How to use și Reset progress. MathExplorer: `extra` (LessonsResetButton + HowToUseButton) și pentru 'probability'.
- Turul Lessons (LESSON_STOPS) merge și aici: Lessons.tsx `tryAt` 1 (lecția 2, „More balls”), `tryWord` 'box'. probTry.tsx: `data-try-board` pe desenul întrebării, `data-try-keypad` / `data-try-choices` cu `data-expect` (numărătorul / numărul / indexul alegerii corecte) — ca oprirea Try it să găsească tasta bună.
- Verificat 1456×828: turul întreg, 10 opriri (Lessons → cardurile → Learn / Show me / Try it → Advanced „two things at once…” → Learn cu Next / Back → difuzorul → cele trei părți → Try it, tasta apăsată → Back to Lessons), apoi se închide. tsc 0, eslint 0. Neverificat: telefonul, vocea reală.

### Iterația 492 — testul de la Probabilities: ultimele rezultate și reluarea unui test neterminat (Julian)
- lib/testStore.ts (singurul loc cu localStorage): chei separate `math-explorer-prob-history` (ultimele 10: at, level, score, total, ms) și `math-explorer-prob-unfinished` (level, label, color, seed, index, marks, total, elapsedMs); `probResume.want`.
- probTry.tsx: `makeRound(kinds, k, lv, seed?)` — cu seed aceleași întrebări (rngOf(seed) pentru ordine, rngOf(seed + 7919·(j+1)) pentru fiecare); ProbTest ține `seed` (nou la Start test), salvează testul la fiecare răspuns, la 3 s și la pagehide / visibilitychange; la sfârșit șterge testul neterminat și scrie rezultatul; New test îl șterge; setup arată „Last results” (5, ca la celelalte, `data-prob-history`). Reluarea: efectul de la montare citește `probResume.want` (steagul luat în timer — strict mode montează de două ori în dev).
- testUi `ProbResumeDialog` (ca ResumeTestDialog: nivelul colorat, „x of 10 answered”, timpul, Continue / Discard); MathExplorer îl arată la deschidere când nu e oferit alt test; Continue → Probabilities / Testing, `probKey` remontează ProbTestFrame.
- claude-tools/layout-tests.js: KEYS cu voice-only și cheile prob (T.save / T.restore).
- Verificat 1456×828: 3 răspunsuri, pagina deschisă din nou → dialogul („3 of 10 answered”, 10 s), Continue → „Question 4 of 10”, aceeași întrebare, ceasul continuă (0:14); terminat → 1 / 10, testul neterminat șters, „Last results: Dec 8 · Beginner · 1 / 10 · 0:26”; 390×844: dialogul în ecran, Discard îl șterge. tsc 0, eslint 0. (Întrebarea „Leave?” adăugată în it. 493.)

### Iterația 493 — Probabilities: întrebarea „Leave?” când părăsești un test început (Julian)
- ProbTest `onRun({ on, answered })` (prin ProbTestFrame) → MathExplorer `probRun` / `probLive` (Testing, Probabilities, test în desfășurare). Aceleași căi ca la celelalte teste: alt tab (fromTest), Learning / Lessons (changeMode), ← Back (backFromFrame), Back pe telefon (guardBack) și „Leave site?” al browserului (guardLeave).
- LeaveTestDialog: `count` opțional (răspunsurile / totalul testului de Probabilities); Yes → `discardProbUnfinished()` (nu test.cancel, care ar șterge testul altei operații), apoi pleacă.
- Verificat 1456×828: un răspuns, tabul Addition → „Leave the Probabilities test and go to Addition? … answered 1 of 10” → No: rămâne la Question 2; Learning → „Do you really want to leave this test?” → Yes: testul neterminat șters, Learning. tsc 0, eslint 0. Neverificat: Back pe telefon, „Leave site?” (cer click real).

### Verificarea completă (8 Dec 2026, după it. 493) — lista de reparat (Julian: verificare → refactor → reparații)
Unealtă nouă: `T.learn(w, h, op)` în claude-tools/layout-tests.js (explicația din Learning cu Next, la fiecare pas: balonul în ecran, nu peste cifre / căsuțe / linie / tablă, nu sub bara de jos, fără derulare laterală). Rulat: 6 operații × 11 mărimi; T.solve (a5 s4 m4 d3 f3) pe 360×800, 667×375, 844×390, 1456×828; T.tour Lessons 360×800, 667×375; T.frames 360×800, 667×375, 1456×828.
- OK: tabletă (820×1180, 1180×820 — o singură excepție mică la × pe 1180×820), desktop (1456×828, 1920×1080, 2056×1169) toate operațiile; Try it a5/s4/m4/d3 pe toate; turul Lessons pe telefon (10/10); frames portrait și desktop SAME.
1. Telefon landscape (667×375, 844×390, 932×430), toate operațiile: primul balon („Adding means…”, „Dividing means…”) acoperă N1 / N2 (cifrele și rotițele); nu e loc dedesubt, iar așezarea în dreapta e oprită pe ecrane înguste (max-width 47.99rem). Idee: în landscape, balonul în dreapta cifrelor.
2. Telefon portrait (360–430), ×, ÷, fracții, probabilități: balonul urcă peste N2 / linia de sub numere când jos nu mai e loc (de ex. „Dividing means…”, la × pasul cu banda 2 + 2 + …).
3. Telefon portrait ×: banda 2 + 2 + … = 16 cade peste bara „Step N” de jos (barsTop nu ține cont de fereastra pașilor închisă).
4. Telefon landscape probabilități / fracții: balonul iese din ecran (înalt cât ecranul; ex. 667×375 „A jar has…”, 308×282 într-un ecran de 375).
5. (lămurit după it. 496 — nu e o greșeală) f3 Try it: tastatura e sub marginea cadrului doar cât derulează cadrul (smooth, după 350 ms), după ~0,7 s e la vedere; „ERR … click” din T.solve: unealta caută o tastă cu tot numărul (de ex. 12), nu prima cifră.
6. Landscape: cadrul Lessons e mult mai înalt decât cel Testing (pagina derulează) — poate e voit; de întrebat.
7. Împărțirea: N1 de o cifră poate fi 0 („0 ÷ 4”) — regula „fără 0” e doar la înmulțire.

### Iterația 494 — refactorizare, partea 1: fișierele mari împărțite, fără schimbare de comportament (Julian)
- Mutate neschimbate (vezi §2): demoSteps → demo/* (8 fișiere), tourStops → tours/* (4), testUi → ui/dialogs, additionModel → model/{make,choices,tests}, PauseNav, AddStrip; fișierele vechi re-exportă. Cel mai mare fișier: 54 KB (era 61 KB); demoSteps 61 → 9 KB, tourStops 56 → 10 KB, additionModel 45 → 16 KB, testUi 48 → 37 KB.
- Verificat (rapid, cum a cerut Julian — testele mari la final): tsc 0, eslint 0; Show me a5 s4 m4 m6 m8 m9 d3 (primul pas al fiecăruia); turul How to use × / fracții / probabilități și Take a Tour (primele 6–7 opriri); 1456×828 și 390×844: test cu alegeri pornit (10 alegeri), banda 3 + 3 la ×, Pause, „Leave?” la probabilități.

### Iterația 495 — reparații din verificare: balonul pe telefon (Julian)
- **Important:** Chrome-ul lui Julian are fontul de bază 22px; un telefon real are 16px. La 22px, un ecran de 390px are doar ~18rem și totul e mai mare decât pe telefon — multe „suprapuneri pe telefon” din verificare erau de aici. `T.root16 = true` (layout-tests.js) pune 16px pe telefoane și pe iPad vertical (lățime < 1000 sau înălțime < 500); la 16px portrait (390×844) toate operațiile sunt OK, iar landscape aproape tot.
- ExplainBalloon: așezarea în dreapta a ce luminează e permisă și pe ecranele joase (max-height 37.49rem: telefonul în landscape), și când, împins de jos înapoi, ar acoperi ceva (`stillHits`) — nu doar când n-are loc dedesubt. Cu banda 2 + 2 + …: balonul stă și deasupra ferestrei pașilor de jos (`[data-steps-box]`).
- useProblem: la împărțire numărul de împărțit de o cifră nu mai e 0.
- Verificat: T.learn la 16px — 390×844 ×, fracții OK; 667×375 / 844×390 adunare, scădere, împărțire, probabilități OK (× și fracții câte o atingere mică la un pas); 1456×828 și 1180×820 toate operațiile OK (1180×820 × : o atingere la un pas — tabla mică închisă numărată, de verificat); banda la 390×844 / 360×800 nu mai cade peste bara pașilor (16px și 22px). tsc 0, eslint 0.
- Rămase: la 22px pe ecrane de telefon (emulare în Chrome-ul lui Julian) balonul tot acoperă N2 la unii pași — n-are loc; landscape: cadrul Lessons mai înalt decât Testing — Julian a ales (it. 496): crește cu conținutul, pagina coboară la cadru.

### Iterația 496 — telefonul în landscape: pagina coboară singură la cadru când se deschide o lecție / un test (Julian)
- Decizie (Julian, propunerea mea): în landscape cadrul Lessons crește cu conținutul (nu aceeași înălțime cu Testing — n-ar rămâne decât ~190px); când se deschide o lecție, o parte (Learn / Show me / Try it) sau pornește un test, pagina alunecă (smooth) până la marginea de sus a cadrului; titlul și taburile ies din ecran, înapoi cu derularea.
- MathExplorer: efect pe [lessonsOn, ls.open, ls.part, testing, frameRun] doar la max-height 37.49rem, după 450 ms (`[data-test-frame]`). Learn își are deja scrollIntoView pe balon / Next (Lessons.tsx) — acolo câștigă acela când conținutul e mai înalt decât ecranul (e corect: balonul și Next la vedere).
- Verificat: 844×390 (22px) și 667×375 (16px): Try it — cadrul la 6px de sus; Learn / Show me — balonul și butoanele la vedere (cadrul mai înalt decât ecranul); testul (cover pe telefon) neschimbat; 1456×828 neatins. tsc 0, eslint 0.

### Iterația 497 — regula nouă a mărimilor de verificat; refactorizare, partea 2 (Julian)
- §3: de acum se verifică doar telefonul (390×844, 360×800, 844×390, 667×375, la 16px — `T.root16`), desktop 2056×1169 și 1456×828, și iPad vertical 820×1180 (16px); tabletele de 10–13" au aranjarea de desktop. `T.root16` pune 16px când lățimea < 1000 sau înălțimea < 500.
- Refactor, partea 2 (vezi §2): balloonPlace.ts, columnLayout.ts, demo/useDemoArrow.ts, demo/useDemoMotion.ts, pageMotion.ts, dialogurile din TestRunning în ui/dialogs.tsx; nimic schimbat înăuntru (doar `wrap` / `viewRef` adăugate în dependențe — refs, aceleași).
- Testele mari (o dată, la final): T.learn 6 operații × 7 mărimi — toate OK la adunare, scădere, împărțire, probabilități, tabletă și desktop; câte o atingere mică la × pe telefon portrait (pasul „We multiply the digit on the bottom…”, 1–2 elemente) și la fracții în landscape (un pas). Try it a5 / m4 (390×844), d3 (1456×828) OK; Show me m4 (390×844), a5 (1456×828), s4 (844×390): balonul în ecran, săgeata la fiecare pas; turul Lessons 390×844 10/10. tsc 0, eslint 0.

### Iterația 498 — cele două atingeri de pe telefon lămurite (Julian)
- × pe telefon portrait („We multiply the digit on the bottom…”): balonul atingea doar tabla mică ÎNCHISĂ (invizibilă) din colț — nu e o greșeală; T.learn nu mai numără tabla închisă (`.tt-pop` fără `.tt-open`).
- Fracții în landscape: reală — balonul acoperea cipul „×4” / un numitor. balloonPlace: când, pus jos, tot acoperă ceva și nici în dreapta nu încape, caută pe același rând, cel mai aproape, un loc care nu acoperă nimic, cu săgeata tot deasupra a ce arată (pași de 8px).
- Verificat (16px): 844×390 fracții de 3 ori OK; 390×844 × de 2 ori OK; 1456×828 și 820×1180 fracții OK. Rămâne: 667×375 (cel mai mic landscape, iPhone SE), fracții, pasul „Now both have the denominator…” — tabla umple tot ecranul, nu există niciun loc liber nici jos, nici în dreapta (semnele + = acolo): balonul acoperă numitorul celei de-a doua fracții. tsc 0, eslint 0.
- Decizie (Julian, 8 Dec 2026): limită cunoscută, NU se repară acum — caz rar (iPhone SE landscape, un pas de câteva secunde, numitorul e și în textul balonului); un balon mai mic ar micșora scrisul pe toate telefoanele în landscape. De reluat doar dacă Julian îl vede deranjant pe un telefon real.

### Iterația 499 — tabla înmulțirii: a doua linie și retragerea primei, în același timp; dunga din mijloc albă (Julian)
- Machetă în chat (două variante: retragere / difuzare; Julian: „Bingo!” pe retragere, cu 6 rămas pe loc la 6 × 3, 6 × 4, 6 × 5 — cum era deja în aplicație).
- TimesTable `syncMs(bn, an)`: întinderea liniei a doua = max(500, bn·170) × 1,2 ms; retragerea surplusului primei linii (până la răspuns) pornește odată cu ea, durata = max(600, întinderea) — ajung împreună; fără surplus (rândul / coloana 10): nimic de retras. Rezultatul la max(...) + 150 ms. `fadeBeyond` scos (coada care se difuza). `lookAnim` (explicația) folosește aceeași durată.
- CSS `.tt-v` / `.tt-h`: miezul alb (#ffffff, trecerile #ffb3cc), marginile #ff0066 neschimbate.
- După un răspuns, alt număr pe aceeași latură doar mută linia (neschimbat).
- Verificat: 1920×1080 — Column 3, Row 2: verticala 284 → 81 și orizontala 0 → 107 în același timp (~0,7 s), 6 apare; Row 4: doar rândul se mută (12); explicația 7 × 4 — răspunsul în tablă la 2,6 s; 390×844 (16px) — tabla mică se deschide, 4 × 4 la 3,4 s. tsc 0, eslint 0.

### Iterația 500 — „100” încape în pătratul lui; tabla mică de pe telefon ~20% mai mare (Julian)
- TimesTable: rezultatul de trei cifre (10 × 10) `span.tt-3` cu `zoom:.66` și litere mai strânse — NU font-size (Chrome-ul lui Julian are un minim de font: 18px, font-size mai mic nu se aplica). Nimic altceva nu se mută (tabla, banda, coloana).
- Tabla mică (pop-up, telefon): taste 1.55rem (erau 1.3), pe ecrane joase 1.25rem (erau 1.05).
- **Unealta de test corectată:** T.root16 punea fontul paginii la 16px, dar media queries (desk / land / phone) se iau după fontul BROWSERULUI (22px la Julian) — deci aranjarea rămânea cea de la 22px (iPad 820×1180 ieșea „telefon”). Acum T.open deschide fereastra mărită cu 22/16 (390×844 → 536×1160), ca înainte de it. 495 (vechile T.SIZES erau tocmai așa). Rezultatele „la 16px” din it. 495–499 erau aproximative.
- Verificat „100”: 2056×1169 (24 / 21px), 1456×828, iPad 820×1180 (tabla mare acum, corect), 390×844, 844×390, 667×375 — încape peste tot. T.learn 6 operații × 7 mărimi, cu emularea corectă: desktop și iPad OK în afară de: **iPad 820×1180 fracții — pagina derulează lateral 16–30px la unii pași (nou găsit)**; telefon: × 360×800 (1–2 atingeri), × 844×390 (pașii de început, banda), ÷ 844×390 (1–2), fracții 667×375 (limita cunoscută). De lămurit în iterațiile următoare. tsc 0, eslint 0.

### Iterația 501 — iPad: șirul fracțiilor trece pe al doilea rând; tooltip-ul invizibil nu mai derulează pagina (Julian)
- Machetă în chat (varianta 1 din 3; Julian: „da”, apoi „hai să facem”).
- FractionBoard: calculele de după grila problemei stau în `[data-chain]` (`max-md:contents` — pe telefon ca înainte; de la md: flex-wrap, gap-x-5 / gap-y-4). Zoom-ul de la md nu mai scade sub 0.6 (telefonul: 0.4); când nu mai încape, șirul continuă dedesubt. `deskRoom` (locul pe ecran până la fereastra pașilor, `noteRoom` — doar la ≥1px diferență) dă maxWidth = deskRoom / fit. Pe ecranele joase (max-height 37.49rem: telefonul în landscape) podeaua rămâne 0.4 — acolo nu e loc pentru un al doilea rând.
- VoiceControls `Tip`: `hidden group-hover:block` + `starting:opacity-0` (era doar opacity-0 — „Choose the voice”, invizibil, ieșea 15px peste marginea dreaptă și pagina derula lateral pe iPad).
- Verificat (16px, T.learn fracții): 820×1180 de 3 ori OK (fără derulare laterală), 390×844 OK, 1456×828 OK, 2056×1169 OK; 844×390: o dată OK, o dată o atingere mică la un pas („7 × 4 = 28…”) — de același fel ca cele cunoscute din landscape. Captura cu rândul al doilea pe iPad NU a fost făcută (doar măsurători). tsc 0, eslint 0 erori (22 avertismente, ca înainte).

### Iterația 502 — înmulțirea, Explain to Me: bucăți scurte cu ce arată; tabla la fiecare produs; 0-urile roșii (Julian)
- Regulă nouă (Julian, 8 Dec 2026, pentru toate explicațiile): cel mult ~4–5 s de vorbire fără ceva nou pe ecran; frazele lungi se împart în bucăți scurte (explainAdd), fiecare cu ce aprinde / arată chiar când începe. De verificat și la celelalte operații (următorul pas propus: o unealtă care listează frazele și secundele până la primul highlight).
- Machetă în chat (27 × 45, animată; Julian: „e bine așa, îmi place”).
- multiplication/script.ts, rândul: „Start with the 5.” / „Now the 4. It means 40.” aprind cifra de jos odată cu fraza; „So we write a 0 first.” aduce 0-urile; „We multiply it by every top digit.” aprinde cifrele de sus una câte una. Scos pasul „Let's start with the first top digit”.
- Fiecare produs, pe toate ecranele: „Now 7 × 5.” (aprins) → „Let's look in the multiplication table.” (tabla caută; pe telefon pop-up-ul se deschide de fiecare dată — `along` / `looked` scoase; după primele 2: „Let's look in the table.”) → „7 × 5 = 35.” (35 pe locul lui) → cu carry: „Plus the 3 we kept.” (35 se mută la stânga, „35 +”, cipul intră în linie) → „35 + 3 = 38.” → „Write 8. Keep 3…” (unitățile rămân, zecile sar sus). Fiecare bucată așteaptă vocea (settle). Un 0: fără tablă.
- Digit.tsx: varianta nouă `placeholder` (roșu metalic, chenar punctat #ff3b5c, strălucire) pentru 0-urile de umplere ale înmulțirii (MultiplicationBoard); celelalte operații păstrează `ghost` gri.
- Verificat: 1456×828 cu vocea, 99 × 57 — ritmul: bucăți de 3–5 s, „63 + [6] = 69” în linie, 0-ul roșu; 390×844 (16px) 72 × 40 — tabla se deschide la fiecare produs; T.learn 1 cifră: 390×844, 820×1180, 1456×828 OK; 360×800 / 844×390 atingerile mici cunoscute; 2 cifre (20 pași, Next): 390×844 / 360×800 o atingere la intro, 844×390 atingeri la adunarea rândurilor (cunoscute).
- **Găsit, NEreparat (nu vine din schimbarea asta):** la 2 cifre × 2 cifre, pe 1456×828 și iPad 820×1180, de la primul pas pagina derulează lateral 39–73px (până la 132): useBoardNudge (pageMotion.ts) mută tot `.steps-scroll` cu `translate` (187px) ca tabla să nu atingă coloana de controale, iar marginea lui dreaptă iese din pagină. Tot acolo, la 1456×828, balonul atinge cifre la adunarea rândurilor. De discutat cu Julian.
- tsc 0, eslint 0 erori (22 avertismente).

### Iterația 503 — înmulțirea 2 × 2 cifre: pagina nu mai derulează lateral pe desktop / iPad (Julian: „hai să facem asta”)
- Cauza (găsită în it. 502): useBoardNudge mută `.steps-scroll` cu `translate` (aici 94–187px) ca tabla să nu atingă coloana de controale; partea lui dreaptă, goală, ieșea din pagină → derulare laterală 39–132px.
- Încercat și scos: `marginRight = nudge` (cutia mai îngustă) — tabla se muta în cutie, useBoardNudge cerea tot mai mult (buclă: translate 1150px).
- Reparat: `<main>` are `md:overflow-x-clip` — de la md în sus nimic nu mai derulează lateral (clip, nu hidden: nu face cutie de derulare, sticky merge). Pe telefon portret neschimbat.
- **Atenție la teste:** de la md în sus, `scrollWidth` nu mai arată ce iese din pagină — „sideways” din T.learn / T.frames nu mai prinde nimic acolo; ce contează rămâne prins de `balloon out` (T.inView) și de capturi.
- Verificat (16px, T.learn × cu 2 cifre): 1456×828 fără derulare (rămân atingerile balonului la adunarea rândurilor, de dinainte), 820×1180 OK, 2056×1169 OK; captura 1456×828: tabla și fereastra pașilor întregi. Fracții 844×390 și 820×1180, adunare 844×390 OK. tsc 0, eslint 0 erori (22 avertismente).

### Iterația 504 — balonul la adunarea rândurilor (×); regula „cel mult ~5 s fără ceva nou” verificată la toate operațiile (Julian: „le facem pe amândouă”)
- balloonPlace: când nu e loc sub ce arată și chiar în dreapta stau cifre deja scrise, încearcă în dreapta TUTUROR celor desenate la acea înălțime (săgeata tot spre rând). La × 2 cifre, 1456×828: balonul stă în dreapta rândului sumei, nu mai acoperă cifrele. Comparat vechi / nou la fracții 844×390 (2 + 2 rulări): fără regres.
- Unealtă nouă **T.pace(w, h, op, { digits, limit = 5000, maxMs })** (layout-tests.js): rulează explicația cu vocea oprită (aplicația așteaptă ~420 ms / cuvânt, cam ritmul vocii) și raportează bucățile de text după care nu se schimbă nimic pe ecran mai mult de `limit` ms. Schimbare = mutație DOM în afara balonului / ferestrei pașilor / barei de pași, sau o animație finită care rulează (getAnimations). Ignoră `data-w` (un span ascuns rescris ~40 / s în timpul explicației — efectul fără dependențe din MathExplorer care așază Take a Tour; de reținut, nu e o greșeală vizibilă).
- Găsit (1456×828): adunare și scădere „We add / take away column by column, from right to left.” ~10–11 s; împărțire „72 ÷ 34. How many times does 34 fit? We start from the left.” 13 s; fracții „Break each denominator into prime factors.” 7,3 s, „Take each small piece once…” 5,3 s; înmulțirea (după it. 502) fără nimic.
- Reparat: addsub — coloanele se aprind una câte una, de la dreapta, în timp ce se spune (balonul rămâne la linie); division — trei bucăți: „72 ÷ 34.” (ambele numere aprinse) → „How many times does 34 fit?” (34) → „We start from the left.” (prima cifră); fracții — primul rând de factori vine după 700 ms (era 2200), alegerea LCM ține 1500 ms (era 2200).
- Verificat: T.pace din nou — adunare, scădere, împărțire, fracții OK (problemele sunt aleatoare: la fracții nu a ieșit din nou ramura cu factori primi); T.learn 390×844 adunare / împărțire, 844×390 scădere OK. tsc 0, eslint 0 erori (22 avertismente).

### Iterația 505 — înmulțirea, adunarea rândurilor: cuvintele întâi, calculul pe rândul sumei; carry deasupra cadrului; 0-ul alb (Julian)
- Regulă (Julian, 9 Dec 2026, pentru toate explicațiile): întâi cuvintele, apoi ce arată ele — ce privim (aprins, cadrul) odată cu începutul frazei; răspunsul (= 9, cipul care se mișcă) abia după ce a fost spus; nicio animație înaintea frazei ei. Plus regula de 5 s (it. 502).
- Machetă în chat (2698 + 1350 + 4400, coloana a treia; Julian: „îmi place”, cu două observații: + la mijloc între cifre — în aplicație era deja așa, doar macheta greșea; carry-ul complet deasupra cadrului roșu).
- multiplication/script.ts, fiecare coloană (un singur pas în fereastra pașilor): „Now we move to the third column.” (coloana aprinsă, cadrul pe prima cifră) → „6 + 3” / „+ 4” (cadrul coboară, + între cifre) → „= 13.” + pe rândul sumei, în stânga căsuței, „6 + 3 + 4 =”, apoi 13 în căsuță (`mulExpr` cu `row: -1` = rândul sumei) → cu carry: „Plus the 1 we kept.” („13 +”, cipul intră în linie) → „13 + 1 = 14.” → „Write 4. Keep 1…”. O cifră cu carry: „5 comes down.” întâi; o cifră singură: „5 comes down.”; doar carry: „The 1 we kept comes down.” Scos: cipul care cobora înainte de „Add the 1 we kept”, eticheta de sub cadru (`colAdd.label` nu se mai folosește).
- MultiplicationBoard: `CARRY_BAND` 16 (era 12); `chipY.above(row)` — cipurile din adunare stau cu 2px deasupra cadrului (bordura 5px). Digit `placeholder`: 0-ul alb.
- Verificat (16px): 1456×828 — 41 × 83: cadrul cu + la mijloc, „10” în căsuță, carry 1 deasupra cadrului coloanei următoare; 66 × 95: „5 + [1]” pe rândul sumei; 390×844 — 28 × 27: „9 + 6 = 15” în stânga căsuței, fără suprapuneri. T.learn × 2 cifre: 820×1180 și 1456×828 OK; 390×844 / 360×800 / 844×390 doar atingerea știută la intro (la 844×390 atingerile de la adunarea rândurilor au dispărut). Notă: T.learn vede doar începutul fiecărui pas; pe telefon, textul balonului e lipit (parts fără spațiu în textContent).
- tsc 0, eslint 0 erori (22 avertismente).

### Iterația 506 — înmulțirea: tabla înmulțirii DUPĂ cuvintele ei și deschisă până se scrie produsul; „+” și linia a doua doar la adunarea rândurilor; tot scriptul: cuvintele întâi (Julian)
- Găsit în cod (Julian avea dreptate): `tab.look()` pornea odată cu „Let's look in the multiplication table.”; pe telefon pop-up-ul se închidea singur la ms + 1500 (TimesTable `closeT`) — înainte ca vocea să spună „6 × 3 = 18”. „+” dintre rânduri și linia a doua se desenau mereu când N2 are 2+ cifre.
- Acum, la fiecare produs: „Let's look in the multiplication table.” → după voce (settle) pop-up-ul se deschide (telefon, 400 ms) și tabla caută (`tab.open(true)` după `look` anulează închiderea automată) → „6 × 3 = 18.” spus cu tabla deschisă → 18 scris pe căsuță → abia apoi `tab.open(false)` (telefon). Desktop: tabla e mereu deschisă, aceeași ordine.
- MultiplicationBoard `addRows`: „+” și linia a doua au opacity-0 până la „Now we add them, column by column.” (după ce s-a spus) — rămân în DOM, ca măsurătorile (nudge, fit, balonul) să nu se schimbe.
- Tot scriptul înmulțirii trecut prin regula „cuvintele întâi”: „Plus the 3 we kept.” spus → apoi „35 +” și cipul; „35 + 3 = 38.” spus → apoi 38; „Write 5.” spus → apoi scris; „The 4 we kept goes in front.” spus → apoi cipul coboară; la adunare: „= 13.” cu „6 + 3 + 4 =”, 13 după ce s-a spus; zerourile din față, virgula (setResultDec) și semnul (setResultSign) doar după fraza lor (înainte apăreau înainte de ea). Rămân CU cuvintele (nu după): ce aprindem / cadrul / cifrele de sus pe rând — macheta aprobată.
- Observat, NEschimbat: 0-ul de umplere din coloana aprinsă la adunare e `ghostHighlight` (chenar galben, 0 gri) — comun cu celelalte operații.
- Verificat (16px): 390×844 — „Let's look…” 14,8 s → tabla deschisă 18,6 s → „9 × 5 = 45.” 23,3 s (deschisă) → închisă 26,8 s → „Write 5…”; cu carry: „40 + 4 = 44.” după „Plus the 4 we kept.”. 1456×828: „+” și linia invizibile la început și în intro, apar ~1 s după „…add them, column by column.”. T.learn × 2 cifre: 820×1180, 1456×828, 2056×1169 OK; 390×844 / 360×800 / 844×390 tot câte o atingere la intro (nu vine de la „+”). T.pace × 2 cifre 1456×828: 278 s, 45 texte, nicio bucată peste 5 s. (O rulare T.pace anterioară s-a oprit în pauză la început — cauză neclară, nu s-a repetat; probabil de la teste.) tsc 0, eslint 0 erori (22 avertismente).

### Iterația 507 — înmulțirea: tabla legată de vorbe (8 × 9, jos × sus); balonul se dă la o parte pe telefon; adunarea repetată sub linie; intro după vorbe; Resume curăță tabla; rândurile +10% (Julian)
- Ordinea: cifra de JOS × cifra de SUS („Now 8 × 9.” la 29 × 28 — 28 jos). Tabla: întâi rândul (tasta 8, linia orizontală), apoi coloana (tasta 9, linia coboară), 72 la întâlnire: `tab.pick('r', d)` cu „8 × 9” → după 1,2 s `tab.pick('c', a)` → după voce „= 72.” → 72 scris → tabla se închide (telefon). Seek: `tab.jump(a, d)`. Înainte de fiecare produs tabla se golește (`reset(true)`) și pop-up-ul se închide.
- Telefon: la „Let's look…” (după voce) balonul alunecă la stânga (flag `html[data-tt-dodge]` + eveniment `mx-balloon-measure`; ExplainBalloon îl mută la stânga pop-up-ului, glisare 650 ms; 80px rezervă pentru creșterea textului), apoi pop-up-ul intră lin de jos (CSS `.tt-pop`: translateY 1.5rem → 0, opacitate, fără scale / overshoot).
- Pauză → Resume: useExplanation golește tabla (lin) și închide pop-up-ul imediat; scriptul o mai face și la start. Scriptul se oprește la prima așteptare dacă `nav.gen` s-a schimbat (Prev / Next / Resume) — un run vechi putea deschide pop-up-ul peste cel nou.
- Telefon: adunarea repetată (AddStrip `under`) stă sub linia operanzilor (`[data-opline]`), balonul sub ea (`placeBalloon(…, minTop)`); apare după ce s-a spus fraza. Pe desktop / landscape rămâne sub balon.
- Intro: „We have a top number” / „and a bottom number” / „We multiply each digit on the bottom…” / „We do the same…” / „We multiply it by every top digit.” — aprinderile și baleiajele doar după voce (înainte porneau la 0,7 s).
- MultiplicationBoard: rândurile de sub linie ×1.1 (`LOWER_BOOST`; `lowerStyle` acceptă și s > 1), mai puțin unde înălțimea nu ajunge. Măsurat: 1456×828 rânduri 65px vs operanzi 59 (+10%); 390×844 54 vs 50 (+8%); 844×390 39 vs 50 (limitat de înălțime).
- T.learn: ignoră și învelișul `[data-times]` al pop-up-ului închis (dădea „covers” fals).
- Verificat (16px): 390×844 — adunarea repetată sub linie, balonul sub ea; „9 × 8” rândul 9 apoi coloana 8, 72, balonul la stânga tablei fără suprapunere; Resume: tabla golită și închisă, reluată cu vorbele. T.learn × 2 cifre: 667×375, 820×1180, 1456×828, 2056×1169 OK; 390×844 „covers” la „Now the 8” = pop-up-ul închis (fals, unealta corectată după); 360×800 / 844×390 atingerea știută la intro. Fără derulare laterală. tsc 0, eslint 0 erori (22 avertismente). NEverificat: ritmul complet cu T.pace după aceste schimbări; vocea reală.

### Iterația 508 — vocea pe telefon, verificată; tastele tablei pe cuvântul spus (Julian: „poți să verifici vocea pe telefon?”)
- Cum se verifică vocea (de reținut): un click REAL (computer left_click) pe Explain to Me în fereastra de test dă voie vocii; apoi se urmărește `.say-w.saying` (cuvântul subliniat ca spus — estimat de voice.ts după timp / audio, nu sunetul însuși) împreună cu ce apare pe ecran.
- 390×844 cu vocea: intro OK — luminile vin la ~0,3 s după ultimul cuvânt („number” 24,9 s → sus aprins 25,2; „other.” 39,0 → baleiaj 39,3), adunarea repetată după „times.”. Găsit: la tablă, tasta coloanei se apăsa după 1,2 s fix — înainte ca vocea să spună cifra („6” 97,3 s, coloana 7 la 98,9, „7” abia la 99,9; 42 apărea înainte de „= 42”).
- voice.ts `whenSaying(text, n, fallbackMs)`: așteaptă până se spune cuvântul n al propoziției `text` (`progT` = propoziția spusă acum); explain.ts `explainVoiceOn()`. Scriptul: rândul la cuvântul 0, coloana la cuvântul 2 („8 × 9”: 8, ×, 9); fără voce: 0 / 1200 ms ca înainte; un `rawWait(0)` după fiecare, ca o pauză să oprească apăsarea.
- Reverificat cu vocea: „1” 17,2 s → rândul 1 17,7; „3” 18,9 → coloana 3 19,3; răspunsul 20,2; „= 3.” 22,1; tabla închisă după „Write”. tsc 0, eslint 0 erori (22 avertismente). Neverificat cu vocea: adunarea rândurilor, telefon în landscape, desktop.

### Iterația 509 — vocea verificată la adunarea rândurilor, telefon în landscape și desktop (Julian)
- 390×844, adunarea rândurilor cu vocea: „= 11.” scrie „8 + 3 =”, 11 după ce s-a spus; „Plus the 1 we kept.” → apoi „9 +” și cipul; „Write 1. Keep 1…” → apoi scris. Găsit: cadrul cobora la a doua cifră când vocea zicea „8” (cu ~1 s înainte de „+ 3”); tabla rămânea cu ultimul produs pe tot parcursul adunării.
- Reparat: cadrul coboară pe „+” (`whenSaying(part, 1 / 0)`); la „Now we add them…” tabla se golește și se închide.
- 844×390 cu vocea: „1” → rândul 1 (0,5 s), „7” → coloana 7, răspunsul, „= 7.”, scris, tabla închisă; balonul stă lângă tablă (dreapta 990 / tabla de la 997), fără suprapunere.
- 1456×828 cu vocea: „6” → rândul 6 (0,4 s), „5” → coloana 5, răspunsul la 0,7 s; adunarea: tabla goală după „column by column.”, cadrul coboară la „+” (24,7 s).
- (Unealta: mai multe T.run de logare rămân pornite în paralel și scriu în același VL — de filtrat după timp.) tsc 0, eslint 0 erori (22 avertismente).

### Iterația 510 — înmulțirea: cifrele rândurilor intermediare cu 10% mai mari (Julian)
- Julian: rândurile construite la fiecare cifră de jos (nu suma finală — aceea e varianta `result`, 28/32px, deja mare) aveau scrisul mic (text-lg / md:text-xl). Digit: prop `big` → 1.2375rem / md:1.375rem (+10%), în aceeași căsuță (nu se schimbă aranjarea). MultiplicationBoard: `big` pe cifrele rândurilor. Cipurile de carry neschimbate (Julian: „lași căsuța carry-ului la fel”).
- Peste asta rămâne `LOWER_BOOST` 1.1 (it. 507) pe tot ce e sub linie.
- Verificat (la fontul de 22px al Chrome-ului lui Julian, ferestre ×22/16): 1456×828 — cifrele rândurilor 30,25px în căsuțe de 65px (operanzii 25px / 59px); 390×844 și 844×390 fără derulare laterală. tsc 0, eslint 0 erori (22 avertismente).

### Iterația 511 — cele 3 puncte de pe cifrele operanzilor: mai groase, mai ușor de nimerit (Julian)
- Digit.tsx `[data-digit-dots]`: punctele 4px (erau 3, +33%). Mouse: zona care răspunde 22×10px (era 15×5), punctele la 4px de sus și ~4px de dreapta în interiorul chenarului (coborâte / mutate la stânga cât să încapă). Touch (`pointer-coarse`): zona 28×24px, `pt-[3px] pr-[3.5px]` (1px mai sus, 0,5px mai la dreapta decât înainte — mai departe de cifră, fără să atingă chenarul); cifra `pointer-coarse:translate-y-[0.45rem]` (~0,2px mai jos).
- Verificat 1456×828: puncte 4px, sus 6px / dreapta 6,3px de marginea exterioară (chenarul 2px inclus), click pe zona punctelor deschide tamburul. NEverificat: telefonul (stilurile `pointer-coarse` nu se pot vedea în Chrome-ul de desktop). tsc 0, eslint 0 erori (22 avertismente).

### Iterația 512 — cifrele de intrare (operanzii) cu 30% mai mari pe desktop / tabletă, crescute în sus (Julian)
- Julian: pe desktop operanzii păreau mai mici (it. 511 nu le-a schimbat mărimea — 30px editabil, 25px în timpul explicației — dar rândurile au acum 30px, deci operanzii păreau mici).
- Digit.tsx, doar `desk:` (≥48rem lățime și ≥37.5rem înălțime — desktop, iPad): editabil `desk:text-[39px]` (30 → 39) cu `desk:translate-y-[calc(0.4375rem-3.7px)]` — linia de bază rămâne la 50,2px de sus (măsurată înainte / după), cifra crește în sus; în explicație (`operand`) `desk:text-[32.5px]` (25 → 32,5) cu `desk:[&>span]:-translate-y-[3.1px]`. Telefonul neschimbat. Căsuța aceeași (59px).
- Verificat 1456×828: font 39px, linia de bază 50,2 (ca înainte), captură; T.learn: adunare, ×, ÷ 1456×828, scădere 820×1180, × 2056×1169 OK. tsc 0, eslint 0 erori (22 avertismente).

### Iterația 513 — pe telefon, punctele de pe cifre cu 20% mai mici (Julian)
- Digit.tsx: punctele `pointer-coarse:size-[3.2px]` (4 → 3,2px) doar pe ecranele tactile (telefon portret / landscape); poziția și zona de atins (28×24) neschimbate; desktopul rămâne 4px.
- Verificat: regula `@media (pointer: coarse) { .pointer-coarse\:size-[3.2px] }` există în CSS-ul paginii; vizual NEverificat (Chrome-ul de desktop nu e tactil). tsc 0, eslint 0 erori (22 avertismente).

### Iterația 514 — pe ecranele tactile (telefon în ambele poziții, tabletă) o atingere oriunde pe cifră deschide tamburul (Julian)
- Până acum: „telefon” = lățime sub md (usePhone) — doar telefonul portret deschidea tamburul la atingerea cifrei (și o mărea de 2 ori); landscape și tableta aveau doar cele 3 puncte.
- Digit.tsx: `useTouch()` (`(pointer: coarse)`); pe cifră `onClick`: telefon portret → `openPhone` (ca înainte, mărită ×2); alt ecran tactil → `show` (tamburul, fără mărire); mouse → nimic (doar punctele). Închiderea la atingerea în afară — ca înainte (pointerType ≠ mouse).
- Verificat desktop (mouse): click pe cifră nu deschide nimic, click pe puncte deschide tamburul — neschimbat. NEverificat: telefon landscape / tabletă (Chrome-ul de desktop nu e tactil). tsc 0, eslint 0 erori (22 avertismente).

### Iterația 515 — pe telefon / tabletă, glisarea degetului pe cifră (tamburul deschis) o crește / scade (Julian)
- Drum.tsx `DigitDrum` prop `swipe` (doar operanzii — Digit; tamburii de numărare a cifrelor nu, ca pagina să se poată derula sub deget): peste fața cifrei (stânga 62%) un strat `touch-none` care, la un deget (`pointerType !== 'mouse'`), numără un pas la fiecare 24px de glisare (sus +, jos −), fiecare cu rotirea mică a tamburului (`nudge`). Găurile din dreapta merg ca înainte. Mouse: nimic nou. `setPointerCapture` în try (un pointer deja dispărut).
- Verificat (evenimente de atingere simulate, 1456×828): 3 → în jos 30px → 2 → în jos 54px → 0 → în sus 54px → 2; aceeași glisare cu mouse-ul: neschimbat. NEverificat pe un telefon / o tabletă reale. tsc 0, eslint 0 erori (22 avertismente).

### Iterația 516 — pagina de start (sign in, sign up, forgot, what we do, explore math, contact, privacy); aplicația la /explorer (Julian)
- Machete în chat aprobate (pagina + Sign up roșu / verde; tab-urile ca la operații). Hotărâri (Julian, 9 Dec 2026): GitHub Pages (static, fără server); conturi deocamdată scrise în cod; sign up / forgot doar simulate; aplicația nu cere login deocamdată; la sign up username + email + parolă de 2 ori; login cu username sau email. Pasul următor: Supabase / Firebase — doar `lib/accounts.ts` se schimbă.
- Adrese: `/` = sign in; `/signup`, `/forgot-username`, `/forgot-password`, `/privacy`, `/what-we-do`, `/explore-math`, `/contact` — în `app/(site)/` cu layout comun (`components/site/SiteShell.tsx`, păstrat între pagini). Aplicația: `app/explorer/page.tsx` (fostul `app/page.tsx`, mutat).
- Tab-uri: `components/ui/snakeTabs.tsx` — șarpele și alunecarea scoase din OperationTabs neschimbate (`useSnake`, `useTabSlide`, `SnakeLines`, `tabTint`, `TAB_INSET`, `tabMask`); `SiteTabs.tsx`: Home (cyan), What we do (magenta), Explore math (verde), Contact us (portocaliu); pe telefon îngust: Home / About / Explore / Contact.
- Câmpuri și butoane (`components/site/fields.tsx`, `site.css`): parola = câmp cu litere transparente (monospace, 14px pe caracter) și pătrățele rotunjite luminoase dedesubt (9px, pas 14px); ochi; parole egale → verde metalic, diferite → roșu + „Passwords don’t match”; butoane care se apasă; „Working”: inel conic rotitor.
- Conturi (`lib/accounts.ts`): 3 conturi de test (julian, ana, teacher; emailuri <nume>@mathexplorer.com), parolele doar ca amprentă PBKDF2-SHA256 (150 000 runde, sare 16 B); parolele nu sunt scrise în proiect (le are Julian — date în chat, it. 516). Sesiunea: localStorage `math-explorer-user`.
- GitHub Pages: publicarea e deja făcută de Julian (fișierul lui de deployment în GitHub). Configurația mea (`GITHUB_PAGES`, `.next-pages`) scoasă în it. 517 — `next.config.ts` și `.gitignore` ca înainte. Nu adăuga configurație de deployment.
- Unealta de test: `T.open(w, h, page = '/explorer')`.
- Verificat (1456×828, 390×844): pagina, tab-urile, fără derulare laterală; sign in greșit → mesaj, corect → /explorer; sign up: roșu + mesaj / verde fără mesaj; pătrățelele măsurate (capturile nu arată câmpurile de parolă — extensia Chrome le acoperă). Tab-urile de operații: U-ul și alunecarea neschimbate. eslint 0 erori (22 avertismente).

### Iterația 518 — What we do, Explore math, Contact us: pagini întregi; Sign in fără roșu, câmpuri albastru metalizat, butonul estompat până e completat (Julian)
- SiteShell: pe Home (sign in, sign up, forgot, privacy) titlul + cardul; pe What we do / Explore math / Contact us (`tab > 0`) pagina pe toată lățimea, fără titlul Math Explorer și fără card.
- `PageHead` (fields.tsx): titlu mare în culoarea tab-ului (`.site-page-title`, `--c`). `.site-tile`: carduri care intră unul după altul (animation-delay) și se ridică 4px la hover cu strălucire în culoarea paginii; `.site-icon`.
- What we do (magenta): 6 carduri (Step by step, With a voice, Learn / Show me / Try it, Tests and scores, A living board, Made for grades 1–3) cu iconițe SVG. Explore math (verde): Grade 1 / 2 / 3, operațiile ca jetoane în culorile lor din aplicație, buton „Open Math Explorer”. Contact us (portocaliu): 4 carduri de contact (inventate) + formular (nume, email, mesaj — `Field multiline`) simulat, buton estompat până e completat.
- Sign in: câmpurile `state="blue"` (`.site-blue`: chenar #3d7fd1, luciu sus, umbră albastră; hover #60a5fa, focus #93c5fd); niciun roșu; butonul `disabled` până sunt completate ambele (`.site-btn:disabled`: gri estompat, plat, cursor normal, nimic la hover) cu „Enter your username and password” dedesubt; parolă greșită: un rând albastru deschis sub buton.
- Verificat (1456×828 și 390×844): butonul gri + mesajul, apoi activ; parolă greșită → mesaj, chenare albastre (fără .site-bad); clic pe tab-uri → /what-we-do (U magenta), /explore-math (U verde), /contact (formular, buton dezactivat); fără derulare laterală. eslint 0 erori (22 avertismente).

### Iterația 519 — contul `admin` în lib/accounts.ts (Julian)
- Al patrulea cont de test: `admin` / admin@mathexplorer.com, parola aleasă de Julian (scurtă — doar pentru teste; parola NU e scrisă în proiect, doar amprenta PBKDF2, ca la celelalte). De schimbat înainte de conturi reale (Supabase / Firebase).
- Verificat 1456×828: admin → „Welcome, admin!” → /explorer; sesiunea ștearsă apoi.

### Iterația 520 — pătrățelele parolei de două ori mai mari (Julian)
- site.css: `.site-dot` 18px (era 9), colțuri 5px, strălucire 10px, o umbră jos înăuntru; `.site-pw-hidden` `letter-spacing: calc(23px - 1ch)` (23px pe caracter: 18 + 5 distanță) — cursorul tot între pătrățele. Toate câmpurile de parolă (sign in, sign up × 2).
- Notă: o parolă mai lungă decât încape (≈12 caractere pe un telefon, mai mult pe desktop) — pătrățelele de după margine nu se văd (câmpul se derulează, ele nu). Julian a cerut deja reguli de parolă pentru conturile reale (lungime, majuscule, cifre, caractere speciale) — de pus atunci.
- Verificat 1456×828 și 390×844 (sign up, 12 caractere): 18px, pas 23px, centrate vertical, începutul aliniat cu textul, 12/12 vizibile; parole egale → verde. eslint 0 erori.

### Iterația 521 — titlul Math Explorer: partea de sus puțin mai închisă; mesajul de sign in greșit în roșul de la Contact us (Julian)
- site.css `.site-title`: culoarea de sus a gradientului #a7f3d0 → #93d9b6 (puțin mai închisă, mai puțin saturată); mijlocul și jos neschimbate.
- Sign in: „That username and password don’t match an account. Try again.” în #ff3300 (culoarea tab-ului Contact us); câmpurile rămân albastre.
- Verificat 1456×828: gradientul începe cu rgb(147, 217, 182); mesajul rgb(255, 51, 0); captură.

### Iterația 522 — după login: „Welcome, …!” mai lung, apoi trecerea lină în aplicație (Julian)
- Sign in (`app/(site)/page.tsx`): „Welcome, …!” 1 s (era 0,7), apoi `.site-bg` se stinge (opacitate + blur, 0,6 s), apoi `router.push('/explorer')`; `/explorer` e preîncărcat (`router.prefetch`) la intrarea pe pagină.
- `app/explorer/page.tsx`: aplicația într-un `.explorer-in` (globals.css: opacitate 0 → 1 și blur 4px → 0, 0,9 s) — peste animațiile ei de intrare.
- Verificat 1456×828 (admin): Welcome 1,4 → 2,4 s, stingerea 2,4 → 3,0 s, /explorer 3,3 s, aplicația ajunge la opacitate 1 la 4,2 s.

### Iterația 523 — butoanele doar cu totul completat corect; email validat; Privacy cu ✕ roșu și clic afară (Julian)
- Regulă (Julian): orice buton de trimitere stă estompat până toate câmpurile sunt completate corect (parolele egale).
- `lib/accounts.ts` `checkEmail(v)` → `{ ok, message }`: gol → fără mesaj; doar spații → „You entered only spaces — that’s not a valid email.”; altfel regex (fără spații, ?, ! etc., fără `..`) → „Please fill in a valid email address.”.
- `Field` (fields.tsx): `placeholder` (gri metalic `#7d8a96`, italic) și `note` (roșu `#ff3300`). `type="email"` se randează ca `text` + `inputMode="email"` — altfel browserul taie spațiile și „doar spații” nu se poate recunoaște.
- Forgot username/password: „Send email” doar cu email valid; Cancel la fel. Sign up: Create doar cu username, email valid, parole egale. Contact: același validator.
- Privacy: `.site-close` (✕ roșu metalic, hover `brightness(0.86)`) sus-dreapta în card → `/`; clic în afara `.site-card` (pointerdown pe document, fără header/nav/link/buton) → `/`; „Back to sign in” rămâne.
- Verificat (390×844, 1456×828): stările butoanelor pentru gol / spații / 7 emailuri greșite / corect; sign up (email greșit, parole diferite, ok); privacy: ✕, clic afară → /, clic în card rămâne. tsc + eslint 0 erori.
- Macheta chevronurilor (v2: plate, fără cilindri, semicercuri, 1,5px între chenare, îmbinări accentuate) arătată în chat — de implementat după aprobare.

### Iterația 524 — chevronurile Grade 1·2·3 cu panoul lor; un singur ✕ roșu pentru toate ferestrele (Julian)
- `components/site/GradeChips.tsx` (în SiteShell, sub text): 3 chip-uri într-un SVG 352×40 (aspect fix, max 20rem), graniță comună = arc puțin bombat (săgeată 8, r 26.6) desenat de două ori (culoarea din stânga −1.4px, a celui din dreapta +1.4px) cu blur 0.7 → trecere difuză; Grade 1 rotund în stânga, Grade 3 rotund în dreapta (r 19). Etichete HTML (nu text SVG: Chrome-ul lui Julian are font minim 18px), butoane transparente peste zone (31.8% / 63.1%).
- Hover: fill .26; ales: fill .38 + chenar .9 (fără subliniere — Julian). Panou: vârste, dificultate, ready when, what we learn, operații în culorile din registry (copiate, nu importate), exemplu, „Start Grade N” (`.site-start`: 3D, text gri metalizat închis cu gradient + luciu). Start: logat → /explorer; altfel focus pe primul câmp din cardul de sign in (pe alte pagini → /).
- Închidere: ✕, clic în afară (pointerdown), Escape; fade 0.3s. Pe telefon (`phone:`) panoul are max 60dvh și derulează.
- `components/ui/CloseX.tsx` + `.mx-close` în `app/globals.css`: 22×20px, X 13px, la 6px de sus/dreapta (de la marginea interioară a chenarului), colțul dreapta-sus = raza ferestrei − 6px (`radius` prop, implicit 1rem), stânga-jos 6px, celelalte drepte; roșu metalic, hover brightness .86, apăsat −2px; zonă de atingere mărită (::before). Folosit în: Privacy, panoul cu grade, TestDialog (toate dialogurile de test), bula „Press Play” din TestDemo (acum înăuntru, padding dreapta mărit), avertismentul de împărțire la zero (fracții). `.site-close` scos.
- Verificat: 1456×828, 820×1180, 390×844, 844×390 (root16): fără derulare laterală, ✕ la 6px (7 cu chenarul), deschide/schimbă/închide cu fade, Start → focus. Nevăzute pe ecran: dialogurile de test, bula Play, avertismentul de la fracții (același component). tsc + eslint 0 erori.

### Iterația 525 — ✕-ul: plăcuța roșie +3px de jur împrejur, la 6px de margini; pe Privacy la colțul cardului (Julian)
- `.mx-close` (app/globals.css): 28×26px (era 22×20), același X de 13px; top/right 6px (de la marginea interioară a chenarului); colțuri `0 (raza − 6px) 0 9px`. Julian a ales 6px din machetele cu 5 și 6px.
- Privacy: `.site-swap` păstrează `translate: 0px` (animația `both`) și devine cadrul ✕-ului, așa că acesta stătea în padding-ul cardului; acum e tras înapoi cu `top/right-[calc(6px-1.25rem)]!` (sm: 1.5rem). `!` e necesar: `.mx-close` nu e într-un @layer și bate utilitarele Tailwind.
- Verificat: 1456×828 și 390×844 — Privacy și panoul cu grade: 6px / 6px, 28×26, colț 16px (rădăcina de 22px) — identice. tsc + eslint 0 erori.

### Iterația 526 — ✕-ul la 7px; Grade 1 începe cu curba spre interior (Julian)
- `.mx-close`: top/right 7px, colțul dreapta-sus = raza ferestrei − 7px; Privacy: `calc(7px-1.25rem)` / sm `1.5rem`.
- GradeChips: Grade 1 în stânga = același arc concav ca granițele (r 26.6, chenar obișnuit, neaccentuat) → toate trei încep concav și se termină convex = progres; Grade 3 rămâne rotund în dreapta.
- Verificat 1456×828 și 390×844: Privacy și panoul cu grade 7px / 7px, colț 15px (rădăcina 22px); chip-urile pe ecran. tsc + eslint 0 erori.

### Iterația 527 — hover mai pronunțat, panoul de grade de aceeași mărime și cu intrare pe diagonală, animații diferite pe tab-uri (Julian)
- GradeChips: hover = culoarea închisă a grade-ului (`dark`) la .55, apăsat .75, chenar .9. Panoul: cele trei texte stivuite în aceeași celulă de grid (celelalte `invisible`) → aceeași mărime pentru toate; intră din colțul stânga-sus pe diagonală (`gradeIn`: −1.75rem −1.25rem, scale .82, 0.55s, `backwards` ca să meargă fade-ul de închidere).
- `.site-start` mai mic (0.3rem 0.85rem, 0.85rem); hover brightness .84.
- Butoane: `.site-btn:hover` acum mai închis (brightness .82, saturate 1.2; înainte 1.1 — Julian: mai pronunțat), `.site-btn-2:hover` .78.
- Tab-uri (SiteShell, paginile întregi): What we do `siteInTL` (din stânga-sus), Explore math `siteInBR` (din dreapta-jos, rotit 1.5°), Contact us `siteInBlur` (din blur, crescând); Home păstrează animațiile lui.
- Verificat: 1456×828, 390×844, 844×390, 820×1180 — panoul are aceeași mărime pentru toate trei grade-urile, Start 157×41 (rădăcina 22px), fără derulare laterală; hover-ul văzut pe ecran; animațiile pornesc (gradeIn, siteInTL/BR/Blur). tsc + eslint 0 erori.

### Iterația 528 — panoul de grade intră animat la fiecare schimbare de grade (Julian)
- GradeChips: panoul are `key={open}` → trecând de la un grade la altul se remontează și rulează din nou `gradeIn` (din colțul stânga-sus pe diagonală); închiderea rămâne fade.
- Verificat (1456×828): 1 → 2 → 3 → 1 de fiecare dată `gradeIn`; clic afară → fade, apoi dispare. tsc + eslint 0 erori.

### Iterația 529 — panoul de grade intră din partea grade-ului, mai încet; tab-urile cu intrări mult diferite (Julian)
- GradeChips: clasa `site-gpanel-${open}`: Grade 1 `gradeIn0` (diagonală din stânga-sus), Grade 2 `gradeIn1` (drept în jos), Grade 3 `gradeIn2` (diagonală din dreapta-sus, spre stânga); 0.85s (era 0.55s).
- Tab-uri (Julian: arătau la fel): What we do `siteInLeft` (−45vw, se așază cu un mic recul), Explore math `siteInTop` (cade de sus, −55vh), Contact us `siteInRight` (din dreapta, puțin de sus, rotit −2°); 0.85–0.9s, curbă cu mic overshoot. Home neschimbat.
- Verificat (1456×828): la 120–200ms pozițiile intermediare sunt cele așteptate pentru fiecare. tsc + eslint 0 erori.

### Iterația 530 — schimbările de pagină de la tab-uri cu 125ms mai lente (Julian)
- site.css: +125ms la `.site-from-left` (1.025s), `.site-from-right` (1.125s), `.site-grow` (0.925s), `.site-swap` (0.575s), `.site-in-1/2` (0.975s), `.site-in-3` (1.025s). Întârzierile rămân aceleași.
- Verificat: duratele animațiilor în Chrome. eslint 0 erori (doar CSS).

### Iterația 531 — schimbările de pagină încă 100ms mai lente (Julian)
- site.css: from-left 1.125s, from-right 1.225s, grow 1.025s, swap 0.675s, site-in-1/2 1.075s, site-in-3 1.125s (întârzierile neschimbate). Am luat „întârziere” ca durată mai lungă, ca la 530.

### Iterația 532 — panoul de grade intră cu 150ms mai încet (Julian)
- site.css: `gradeIn0/1/2` 1s (era 0.85s). Închiderea (fade 0.3s) neschimbată.

### Iterația 533 — panoul de grade pornește lin (Julian: prea brusc la început)
- site.css: `gradeIn0/1/2` curba `cubic-bezier(0.5, 0, 0.25, 1)` (pornește încet, accelerează, se așază) în loc de `(0.22, 1, 0.36, 1)` (foarte rapidă la început). Durata rămâne 1s.

### Iterația 534 — toate intrările de pagină pornesc lin, ca panoul de grade (Julian)
- site.css: from-left, from-right, grow, swap, tile → `cubic-bezier(0.5, 0, 0.25, 1)`; site-in-1 `(0.5, 0, 0.25, 1.15)`, site-in-2/3 `(…, 1.12)` (păstrează un mic recul la final). Duratele neschimbate.

### Iterația 535 — pătrățelele parolei cu 15% mai mici pe telefon (Julian)
- site.css: pe telefon (media = varianta `phone`, portrait și landscape) `.site-dot` 15.3px (rază 4.25px), distanța `.site-dots` 4.25px, pasul literelor `calc(19.55px - 1ch)` ca să rămână cursorul între pătrățele. Desktop și iPad vertical: neschimbate (18px, 5px). `gap-[5px]` din fields.tsx → clasa `.site-dots`.

### Iterația 536 — Log out în aplicație, pe toate operațiile (Julian)
- `components/explorer/LogoutButton.tsx` + `.mx-logout` / `.mx-logout-plate` în app/globals.css: fără fundal — plăcuța roșie metalică 22px cu iconița „ieșire” + „Log out”; hover brightness .8, apăsat −2px (umbra plăcuței se strânge). Pe telefon (`phone:`) doar plăcuța. Click: `signOut()`, `.explorer-in` dispare (0.5s, blur), apoi `/`. Tooltip: „Log out (signed in as …)”.
- Locul: în MathExplorer, înaintea lui Take a Tour, în ambele copii: lead-ul tab-urilor (desktop, tab-urile pe rândul titlului) și cheia din dreapta-sus (telefon, tabletă, landscape). Acum ambele există și în teste/lecții (`framed`), cu Log out singur.
- Titluri lungi: în `place()`, dacă lead-ul ar intra în titlu, întâi dispare cuvântul „Log out” (`data-logout-label`), apoi „Take a tour”; în cheie, după eticheta turului, și cuvântul Log out.
- build.js (cloud + claude-tools): stand-ins pentru `next/navigation` și `lib/accounts` (previzualizarea nu are sign in).
- Verificat: 1456×828, 2056×1169, 1280×800, 1100×800, 820×1180, 390×844, 360×800, 844×390, 667×375 × toate operațiile (și learning / testing / lessons la 1456, 1280, 667): niciodată peste titlu, fără derulare laterală; pe ecran la 1456 și 390; click → deconectat și `/`. tsc + eslint 0 erori.

### Iterația 537 — clic în afara ferestrei → înapoi la Sign in, pe toate ferestrele deschise din Sign in (Julian)
- `components/site/useOutsideBack.ts` (`useOutsideBack(paused)`): pointerdown pe document în afara `.site-card` (și nu pe header, nav, link, buton sau `[data-site-keep]`) → `router.push('/')`; oprit cât se trimite ceva (`busy`).
- Folosit în: Forgot username / password (ForgotForm), Sign up, Privacy (înlocuiește codul lui de la it. 523). GradeChips are `data-site-keep` (chip-urile și panoul lor nu închid fereastra).
- Verificat (1200×800): pe toate patru, clic în card și pe chip-uri → rămâne; clic afară → `/`; pe `/` nimic. tsc + eslint 0 erori.

### Iterația 538 — ✕-ul roșu și pe Sign up, Forgot username / password (Julian)
- `components/site/CardClose.tsx`: CloseX la colțul cardului (offsets `calc(7px-1.25rem)` / sm `1.5rem`, `!`) → `/`. Folosit în Privacy (înlocuiește codul de acolo), Sign up (formular + „Your account is ready”), ForgotForm (formular + „Check your email”).
- Verificat 1456×828, 390×844, 360×800, 844×390: pe toate patru ✕ la 7px / 7px, titlul nu ajunge la ✕. tsc + eslint 0 erori.

### Iterația 539 — iconița de Log out întoarsă 90° (săgeata în sus) și mai groasă (Julian)
- LogoutButton: svg `rotate-90`, `strokeWidth` 2.9 (era 2.2).

### Iterația 540 — Log out: iconița și mai groasă, cuvintele pe marginea de jos a plăcuței (Julian)
- LogoutButton: `strokeWidth` 3.5. `.mx-logout` `align-items: flex-end` + padding jos 4px; `.mx-logout-word` `line-height: 1; translate: 0 0.15em` → linia de bază a literelor la 0.1px de marginea de jos a plăcuței (măsurat la 1456×828).
- „Log out” rămâne în două cuvinte (verbul; „logout” e substantivul) — Julian a fost de acord.

### Iterația 541 — Log out: cuvintele iar la mijloc; mai mare pe desktop/tabletă, mai mic pe telefon (Julian)
- globals.css: `.mx-logout` iar `align-items: center` (alinierea jos de la 540 nu arăta bine), `.mx-logout-word` scos. Desk (≥48rem × ≥37.5rem): font 0.9rem, plăcuța 26px (rază 7), iconița 16px. Telefon: plăcuța 19px (rază 5), iconița 12px. (Era 22px / 14px peste tot.) Iconița rămâne 3.5 grosime, întoarsă.

### Iterația 542 — tab-urile de operații: placa vine din altă parte la fiecare operație (Julian: monoton)
- PageStyles: `[data-op-enter][data-op-now=…] [data-op-board]` → Addition `opBoardL` (−6rem), Subtraction `opBoardT` (de sus), Multiplication `opBoardR` (+6rem), Division `opBoardTL` (diagonală stânga-sus), Fractions `opBoardTR`, Probabilities `opBoardB` (de jos); 0.8s, curba lină `(0.5, 0, 0.25, 1)`. Panoul are `data-op-now={activeOp}` (MathExplorer). Restul (cifrele, semnul, titlul) neschimbat.
- Verificat 1456×828 și 390×844: animația potrivită pentru fiecare operație, fără derulare laterală nici în timpul ei. tsc + eslint 0 erori.

### Iterația 543 — reparat: înmulțirea / împărțirea își măsurau cifrele în timpul alunecării laterale (Julian)
- Problema (de la 542): la Multiplication cifrele peste WHOLE / NATURAL și linia sub rotița de delay; Division puțin la dreapta. FitBoard își măsoară copiii (tag-uri, celule, ce e desenat) cu getBoundingClientRect, iar `[data-op-board]` e ÎNĂUNTRUL lui — cu noua alunecare de ±6rem măsurătoarea ieșea mutată și rămânea așa.
- `components/math/FitBoard.tsx`: măsoară „unde va ajunge”: scade `translate`-ul lui `[data-op-board]` (× scala) din fiecare dreptunghi (`at(c)`). (columnLayout scădea deja doar `ty`.)
- Lecție: orice animație nouă pe `[data-op-board]` — măsurătorile (FitBoard, columnLayout) trebuie să o scadă.
- Verificat: 1456×828, 2056×1169, 820×1180, 390×844, 844×390 — după schimbarea operației, pozițiile = cele după un resize (recalcul de la zero); pe desktop/tabletă tamburii la 5px stânga de How to use pentru Multiplication, Division, Fractions, Subtraction, Addition; pe ecran la 1456 Multiplication și Division. tsc + eslint 0 erori.

### Iterația 544 — după Sign in: „Welcome, …!” în aplicație, alunecă și devine avatarul de lângă Log out (Julian)
- Sign in (`app/(site)/page.tsx`): fără „Welcome” și fără pauză; pune `sessionStorage['mx-welcome'] = user`, pagina dispare, /explorer.
- `components/explorer/UserBadge.tsx` (+ `.mx-user…` în globals.css): disc metalic închis cu inițiala în verde-metalic, inel turcoaz, numele (verde metalic 3D mic); doar hover (mai luminos, inelul strălucește), fără click; telefon: doar discul. Mărimi: desk inel 32px, nume 0.9rem; telefon inel 24px; altfel 28px. Pus înaintea lui Log out în ambele copii (lead și cheie).
- `components/explorer/WelcomeGlide.tsx` (în MathExplorer, portal): citește flag-ul o dată; după 350ms „Welcome,” „<nume>” „!” (`.mx-metal-3d`, `clamp(1.6rem, 6.5vw, 3rem)`, mai mic la înălțime ≤30rem) urcă în centru (42% din înălțime) cu o umbră difuză în spate (`.mx-welcome-shade`), stă 300ms, apoi 1.1s o singură mișcare: numele ajunge exact pe numele din insignă (sau se topește în disc pe telefon), „Welcome,” și „!” se topesc, discul crește; `html[data-welcome]` ascunde insigna cât timp zboară. Fără animație la `prefers-reduced-motion`.
- Titluri lungi / loc puțin: întâi dispare cuvântul Log out, apoi numele din insignă, apoi „Take a tour” (place()).
- Verificat: 1456×828, 2056×1169, 820×1180, 390×844, 360×800, 844×390, 667×375 — textul încape în lățime, la final overlay-ul dispare și insigna e vizibilă, fără derulare laterală; aterizarea măsurată la capătul animației: Δ 0px (1456, 820); telefon: centrul pe disc (±1.6px). tsc + eslint 0 erori.

### Iterația 545 — scos „Open Math Explorer” de pe Explore math (Julian: ocolea login-ul)
- `app/(site)/explore-math/page.tsx`: butonul scos (și importul `Btn`). Spre /explorer duc acum doar Sign in și „Start Grade N” (doar logat).
- Rămas deschis: /explorer se poate deschide și direct, după adresă, fără login — propus lui Julian un redirect spre `/` când nu e nimeni logat.
- Rămas deschis (de la 544): Julian alege între avatar cu nume + Log out doar iconiță (acum) și avatar doar disc + „Log out” cu cuvânt când e loc puțin.

### Iterația 546 — titlul și Sign in cu 20px mai sus și aliniate; Start Grade N nelogat: mâna arată drumul spre Username (Julian)
- SiteShell (grupul Home): `main` `mt-[calc(2rem-20px)] md:mt-[calc(4rem-20px)]`; `h1.site-title` `md:-mt-[0.15em]` → literele lui „Math” încep la nivelul marginii de sus a cardului (139 / 139 la 1456 și 820).
- GradeChips `start` nelogat pe `/`: panoul dispare (`gradeOut` 0.65s: opacitate, scale .92, blur 3px), apoi `components/site/guideHand.ts` `guideToField(from, field, text)`: mâna galbenă (Tabler hand-finger, `#fde68a`, umbră) apare la buton, așteaptă 700ms (pe telefon cardul urcă când dispare panoul; dacă e în afara ecranului, pagina alunecă la el), alunecă 1.1s la câmp, „apasă”, focus, bula „You have to log in first” deasupra; după 1.6s ele dispar, cursorul rămâne. Pe alte pagini: tot la `/`. Logat: direct /explorer.
- Verificat: 1456×828, 820×1180, 390×844, 844×390, 667×375 — mâna la ~10px de colțul câmpului, bula 9–10px deasupra și în ecran, câmpul vizibil și cu focus, totul curățat la final, fără derulare laterală; pe ecran la 1456. tsc + eslint 0 erori.

### Iterația 547 — securitate: pagini doar pentru cine e logat, CSP, anti-clickjacking, limită la încercări (Julian)
- `components/RequireSignIn.tsx`: /explorer și /flow — fără login → `router.replace('/')`, nimic desenat înainte de verificare.
- `lib/accounts.ts`: `signedIn()` acceptă doar un nume din ACCOUNTS (orice altceva pus în storage e ignorat și nu e afișat); `signOut()` șterge și `mx-welcome`; `lockedFor()` / `noteSignIn(ok)`: după 5 greșeli la rând, 30 s de așteptare (localStorage `math-explorer-lock`). Sign in: buton dezactivat + „Too many tries. Please wait N s and try again.” (roșu, numărătoare).
- `app/layout.tsx`: `<meta http-equiv="Content-Security-Policy">` — default/scripts doar 'self' + jsdelivr (Kokoro) + blob: + 'wasm-unsafe-eval'; connect: 'self', API (`NEXT_PUBLIC_API_URL`), jsdelivr, huggingface.co, *.huggingface.co, *.hf.co; worker blob:; object-src 'none'; base-uri / form-action 'self'. 'unsafe-inline' la scripturi (Next static, fără nonce), 'unsafe-eval' + ws: doar în dev. `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- `components/FrameGuard.tsx`: într-un iframe de ALT origin pagina se ascunde și încearcă să ia toată fereastra (antet X-Frame-Options imposibil pe GitHub Pages); același origin (testele noastre) — permis.
- Mermaid: `securityLevel: "strict"`.
- Audit XSS: React escapează tot textul; singurele HTML brute: Mermaid (diagrame scrise de noi, acum strict) și mâna din guideHand.ts (SVG constant; bula cu `textContent`). Nu există eval / new Function / document.write în codul nostru.
- Limite (spuse lui Julian): site static — login-ul și sesiunea sunt în browser, cine știe programare le poate ocoli (localStorage); protecție reală = server. CSRF / SQL injection nu se aplică (nu există server cu date; API-ul local are doar CORS pe localhost:3000).
- Verificat (dev, CSP activ): /explorer fără login → `/`; cu login → aplicația; importul Kokoro din jsdelivr, config + model + voce de pe Hugging Face (redirect us.aws.cdn.hf.co), Worker din blob — permise, zero încălcări; fetch spre alt site → blocat (connect-src); /flow desenează diagrama; 5 parole greșite → buton blocat + mesaj 30 s. tsc + eslint 0 erori.

### Iterația 548 — avatar / Log out / Take a Tour: aceeași mărime, distanțe egale; pe telefon vertical doar iconițele (Julian)
- Mărimi (globals.css): discul avatarului = plăcuța Log out — desk 28px (iconița 17px), telefon 22px (iconița 13px).
- `.mx-word-wide` (numele din insignă, cuvântul Log out): ascuns doar pe telefon ținut vertical (`orientation: portrait` și nu desk); pe orizontal și pe desk se văd.
- `components/explorer/evenSpacing.ts` `evenSpacing(box)`: măsoară distanța avatar→plăcuța Log out și Log out→primul lucru desenat din Take a Tour și pune diferența ca margin-right pe Log out; chemat în place() (lead și cheie) înainte și după ascunderea cuvintelor.
- Verificat (Addition și Multiplication): 844×390 / 667×375 15 / 15px; 390×844 / 360×800 15 / 15px (doar iconițe); 820×1180 20.5 / 20.5; 1456×828 și 2056×1169 26 / 26; niciodată peste titlu, fără derulare laterală; pe ecran la 844×390 și 390×844. (La 1456 pe MULTIPLICATION, loc puțin: numele și cuvintele se ascund ca înainte.)

### Iterația 549 — telefon vertical: Sign in înaintea chip-urilor de grade (Julian)
- SiteShell (grupul Home): `main` `flex flex-col md:grid`; secțiunea titlului `max-md:contents` (+ `.site-hero` → animația de intrare trece pe h1, site.css); cardul `max-md:order-3 max-md:mt-8`; GradeChips `max-md:order-4 max-md:mt-8` (aceeași distanță ca înainte între ele, 2rem). De la md (tabletă, telefon orizontal, desktop) neschimbat.
- Astfel, Start Grade N nelogat: mâna urcă din panoul de grade spre câmpul Username (pagina alunecă la card dacă trebuie).
- Verificat: 390×844 și 360×800 — ordinea titlu, text, card, chip-uri; mâna pornește de la buton, urcă, ajunge la câmp (10,12), bula în ecran, focus, curat; 844×390, 820×1180, 1456×828 neschimbate și fluxul merge; fără derulare laterală. tsc + eslint 0 erori.

### Iterația 550 — telefon: întâi derularea, apoi animația (Julian)
- Doar pe telefon (vertical și orizontal: `onPhone()` = nu desk), în `GradeChips`: la un chip, panoul se montează ascuns (`go` = false, fără clasa de intrare), pagina coboară lin cât să se vadă tot panoul (`scrollBy` smooth + `scrollSettled()`), abia apoi intră (`site-gpanel-N`). La Start nelogat: panoul dispare încet 0.9s (pe desktop 0.65s), abia după aceea `guideToField(..., after = true)`: pagina urcă la card, mâna apare jos (unde era panoul, ținută în ecran), merge la câmp, bula, focus.
- guideHand.ts: `onPhone()`, `scrollSettled()` (pagina oprită 150ms sau 1.5s), parametrul `after`.
- Tabletă și desktop: neschimbate.
- Verificat: 390×844, 360×800, 844×390, 667×375 — intrarea panoului începe după ultima mișcare a paginii (ex. 576 → 740ms), panoul încape în ecran; mâna apare după ce panoul a dispărut și pagina s-a oprit, ajunge la câmp (~10,12), focus, curat; 820×1180 și 1456×828 ca înainte; fără derulare laterală. tsc + eslint 0 erori.

### Iterația 551 — telefon, după Start: urcarea spre Sign in lină, fără salt (Julian)
- Cauza saltului: panoul (sub card) era scos imediat ce dispărea → pagina devenea mai scurtă și browserul sărea sus dintr-odată (590px într-un pas la 390×844).
- `guideHand.ts`: `glideScroll(top, ms)` — derulare proprie cu rAF, ease-in-out cubic, `behavior: 'instant'` pe pași; folosită pentru urcarea la card (1.2s). `guideToField(..., after, scrolled)`: `scrolled()` după derulare.
- `GradeChips`: pe telefon panoul șters (opacitate 0) își păstrează locul până termină derularea (`gone` trimis ca `scrolled`); desktop: ca înainte.
- Lecție: nu scoate din pagină ceva de sub ecran cât timp pagina e derulată până jos — scurtarea paginii o face să sară.
- Verificat: 390×844, 360×800, 844×390, 667×375 — urcare ~1.07s, pas maxim 58–64px/40ms (era un salt de 590px), mâna după ce s-a oprit pagina, focus, curat, panoul scos; 1456×828 neschimbat. tsc + eslint 0 erori.

### Iterația 552 — numele operației pe telefon: 26px cu relief 3D mai subțire (Julian, varianta C)
- Title.tsx: `text-[26px] desk:text-[43px] desk:2xl:text-[50px]` + clasa `mx-title` (înainte 32 / sm 39 / md 43 / 2xl 50, land 34). globals.css: pe telefon (nu desk) `.mx-title` filtru mai subțire — 3 straturi de margine în loc de 8, umbră 1px 5px 5px — `!important` peste filtrul inline.
- Verificat: 390×844, 360×800, 844×390, 667×375 — 26px (literele ≈19px), Addition / Multiplication / Probabilities, nimic peste titlu, fără derulare laterală; 820×1180 și 1456×828: 43px ca înainte; pe ecran la 390×844. tsc + eslint 0 erori.

### Iterația 553 — telefon vertical: și numele, și „Log out” (cât încap); busola lui Take a Tour aliniată cu How to use (Julian)
- globals.css: scoasă regula de la 548 care ascundea cuvintele pe telefon vertical; place() le ascunde când ar atinge titlul (întâi „Take a tour”, apoi „Log out”, apoi numele). La 390 și 360 rămân numele și „Log out”, fără textul Take a tour (doar busola).
- evenSpacing: cu textul lui Take a Tour ascuns, butonul fără padding stânga (era spațiu gol → „t”-ul din Log out sub busolă).
- MathExplorer place(): cheia din dreapta-sus mutată (`right` negativ) ca marginea dreaptă a busolei = marginea dreaptă a lui How to use — doar dacă diferența ≤ 32px (How to use sub ea) și niciodată la mai puțin de 8px de marginea panoului.
- Problemă veche găsită (nereparată): la 360×800 How to use iese cu ~33px din panou (rândul Learning / Lessons / Testing + How to use prea lat) și e tăiat.
- Verificat: 390×844 și 360×800 — distanțe 15 / 15, busola = How to use la 390 (la 360 limitată de margine); 844×390, 667×375 — 15 / 15 cu textul Take a tour; tabletă / desktop neschimbate; nimic peste titlu, fără derulare laterală. tsc + eslint 0 erori.

### Iterația 554 — telefon vertical: fără cuvântul „Log out”; rândul Learning / How to use încape; busola aliniată (Julian)
- globals.css: pe telefon vertical `.mx-logout [data-logout-label]` ascuns mereu (doar plăcuța); numele de lângă avatar rămâne.
- Rândul de sub titlu (MathExplorer `under`): `flex flex-wrap w-max max-md:max-w-[calc(100vw-0.75rem)]` — la 320px How to use trece pe rândul următor (înainte ieșea ~49px din panou). Sub 23.75rem lățime: comutatorul `w-[12.75rem]` (14rem) + `tracking-normal`, How to use `pr-2 gap-1 tracking-wide` (ModeToggle.tsx, HowToUseButton.tsx).
- place(): busola la marginea dreaptă a lui How to use, limita acum 4px de marginea panoului (era 8); distanța minimă cheie–titlu 18px (era 10) → la 360/375 dispare textul Take a tour, la 390+ rămâne.
- Verificat: 320 (How to use pe rândul 2), 360 / 375 (admin + busolă, Δ0), 390 / 414 (admin + Take a tour, Δ0), 844×390 și 667×375 neschimbate (toate cuvintele), tabletă / desktop neschimbate; fără derulare laterală; pe ecran la 360 și 320. tsc + eslint 0 erori.

### Iterația 555 — Take a Tour: sub mouse, acul busolei rătăcește stânga–dreapta (Julian)
- HowToUseButton.tsx `TakeTourButton`: ref pe grupul acului; `hoverIn` (doar `(hover: hover) and (pointer: fine)`, nu în tur, nu dezactivat, nu reduced-motion) pornește `wander()`: rotiri WAAPI (`rotate`) la ±8–36°, 380–900ms, pauze 60–280ms, la întâmplare; `hoverOut` (pointerleave + mouseleave) anulează toate animațiile acului și îl aduce lin la nord (700ms, mic recul). Inelul cu crestături se rotește ca înainte.
- Lecție: la o animație repornită în buclă, la ieșire `el.getAnimations().forEach(cancel)` — o singură referință (`w.a`) a scăpat o animație ținută (fill: forwards) și acul rămânea strâmb.
- Verificat (desktop 2056, mouse real): acul își schimbă unghiul la întâmplare sub mouse; la ieșire revine la nord (rotate none, 0 animații). tsc + eslint 0 erori.

### Iterația 556 — Testing intră din dreapta; Lessons crește ca înainte (Julian)
- TestWindow.tsx: din Learning (fără `enter`), `kind === 'Lessons'` → `animate-test-in` (crește, ca înainte); altfel (Testing) → `animate-test-from-right`. PageStyles: `testFromRight` (translateX 45% → 0, opacitate 0 → 1 la 60%), 1.5s, `cubic-bezier(0.45, 0, 0.25, 1)`. Learning neschimbat.
- Verificat (desktop 2056, click-uri reale pe comutator): Testing → testFromRight (la 350ms încă la +637px), Lessons → testIn (scale 0.52 la 400ms); fără derulare laterală. (Clicurile sintetice pe SlideToggle nu sunt de încredere — pointerdown/up/click îl comută de două ori: folosește click-uri reale.) tsc + eslint 0 erori.

### Iterația 557 — refactorizare pasul 1: aranjarea antetului mutată din MathExplorer.tsx (fără schimbare vizibilă)
- Nou `components/explorer/useHeaderLayout.ts` (96 linii): același `useLayoutEffect` cu `place()` (cuvinte ascunse + evenSpacing, cheia la nivelul titlului, busola aliniată cu How to use, marginTop-ul benzii), ResizeObserver, timeout 1100ms, animationend — copiat identic (verificat automat: identic după redenumirea ref-urilor). MathExplorer.tsx: 617 → 546 linii, apelează `useHeaderLayout({...refs}, bandInline)` în același loc (ordinea hook-urilor neschimbată).
- Verificat A/B (original vs nou, aceleași teste): 320, 360, 390, 844×390, 667×375, 820×1180, 1456×828, 2056×1169 × Addition / Multiplication / Probabilities — cuvinte, distanțe, alinierea busolei, nivelul cheii, fără suprapuneri, fără derulare laterală: identice. Măsurat și în timp (600 / 1500 / 3000ms după schimbarea operației, 360 și 390): identice. tsc + eslint 0 erori.
- Lecție: măsurătorile la ~1.2s după schimbarea operației prind tranziția titlului (numele încă ascuns) — pentru comparații folosește ≥1.5s.
- Următorul pas aprobat: CSS-ul din PageStyles.tsx într-un fișier .css (fără schimbare vizibilă).

### Iterația 558 — refactorizare pasul 2: CSS-ul paginii din PageStyles.tsx în PageStyles.css (fără schimbare vizibilă)
- Nou `components/explorer/PageStyles.css` (276 linii): textul din `<style>{`…`}</style>` evaluat exact (cu \` din comentarii) și scris ca fișier — nimic rescris de mână. PageStyles.tsx (298 → 22 linii): `import './PageStyles.css'` + doar SVG-ul cu gradienții săgeților.
- Verificat în browser: cele 163 de reguli CSS identice text cu text (înainte vs după), foaia vine tot după globals.css (a treia foaie are doar @font-face); animațiile pornesc (titleToLeft / FromRight, opBoardL / R / TR, opDigitIn, opSign…). Clasele nu sunt folosite pe paginile site-ului (CSS-ul rămâne încărcat după ieșirea din aplicație — inofensiv). tsc + eslint 0 erori (22 avertismente, ca înainte).
- build.js (cloud + claude-tools): un `.css` importat de o componentă → modul gol + `<style>` după CSS-ul Tailwind (ca în Next).
- Nota: `@keyframes popIn` apare de 2 ori (ca înainte; câștigă al doilea, ordinea păstrată). Neverificat: `next build` de producție (ar fi atins .next al serverului dev).
- Următorul pas (doar când le atingem): împărțirea TestDemo, ExplainBalloon, FractionBoard.

### Iterația 559 — refactorizare pasul 3a: FractionBoard.tsx împărțit (fără schimbare vizibilă)
- FractionBoard.tsx 633 → 384 linii. Noi, în `components/operations/fractions/`: `useFractionFit.ts` (zoom-ul tablei + alunecarea lui, `FIT_MS`, `lastFit`, mdUp / deskRoom / deskNudge / edge — același bloc de hook-uri, în aceeași ordine), `FractionMixed.tsx` (`mixedSteps`, `MixState`), `FractionLcm.tsx` (`primeFactorRows`, `multiplesRows`, tipurile). Desenele sunt funcții simple, nu componente — arborele React rămâne identic. Blocurile tăiate automat (script), nu rescrise; verificat: fiecare linie a originalului există în fișierele noi.
- Verificat A/B (original vs nou, `Math.random` cu aceeași sămânță în iframe; `visibilitychange` blocat în iframe — altfel explicația se oprește cu „Welcome back”): explicații complete 7/3+7/8 (multipli + număr mixt, de 2 ori), 2/5+8/6, 8/66+6/77 (factori primi), 844×390 — succesiunea stărilor tablei (MutationObserver, fără style) identică (72 / 58 / 53 / 72). Zoom static cu 1 / 4 / 7 cifre la 390, 360, 844×390, 820×1180, 1456×828: identic.
- Lecție: Chrome încetinește temporizatoarele când fereastra nu e în față → explicații de 2× mai lungi și zoom măsurat în timpul alunecării; la 844×390 o măsurătoare poate prinde tabla în animație (ml ~16–42rem) — apare la fel în ambele variante. Pentru A/B: aceeași așteptare în ambele, ≥2.5s.
- Rămase din pasul 3: TestDemo, ExplainBalloon.

### Iterația 560 — Start Grade N pe GitHub Pages: mâna lipsea (bug); Contact us: ✕ și clic în afară pe „Thank you” (Julian)
- Bug (văzut de Julian pe Samsung Galaxy S26 Ultra, site-ul publicat): GradeChips `start` compara `location.pathname === '/'` — pe GitHub Pages adresa începe cu numele repo-ului (basePath din workflow), deci niciodată '/': panoul se închidea brusc și se mergea la card, fără mână. Acum `usePathname()` (fără basePath). Pe localhost mergea, de aceea pe desktop părea în regulă. Alte locuri: doar linkuri next/link (bune).
- Contact us: după trimitere, „Thank you” are ✕-ul roșu al ferestrelor (CardClose, acum cu `onClick` opțional — implicit tot înapoi la Sign in) și se închide și la clic în afara cardului (nu pe header / nav / linkuri / butoane / grade): alunecă spre dreapta și se estompează (site.css `.site-sent-out`, 0.6s), apoi formularul revine (`.site-swap`), cu numele și emailul păstrate și mesajul golit (Send iar gri până la un mesaj nou).
- Verificat: Start Grade 1 nelogat la 390×844, 844×390, 1456×828 — mână, „You have to log in first”, cursor în câmp, curat. Contact la 390 / 844×390 / 1456: ✕ la 8px de colț (ca celelalte), ✕ și clic în afară → alunecare (la 250ms ≈32px, opacitate .5), formularul revine, fără derulare laterală. tsc + eslint 0 erori. Neverificat: basePath real (doar pe site-ul publicat, după deploy) — `usePathname` îl scoate prin definiție.
- Lecție: când fereastra Chrome nu e în față, animațiile CSS stau pe loc → măsurători din mijlocul unei intrări; repetă și compară mai multe rulări.

### Iterația 561 — ✕-ul roșu al panoului Grade, înainte de Sign in: ca Start (Julian)
- GradeChips: logica mâinii din `start` mutată în `guide(from, field)` (neschimbată); nou `closeX`: nelogat, pe pagina Sign in → `guide` pornind din ✕ (panoul se estompează 0.65s / telefon 0.9s, apoi mâna, „You have to log in first”, cursorul în câmp); logat sau în altă parte → `hide()` ca înainte. Apăsat din nou cât pleacă: ignorat. Clicul în afara panoului: neschimbat (doar se închide).
- Verificat: nelogat ✕ la 390×844, 844×390, 667×375, 1456×828 — estompare, mână, mesaj, cursor în câmp, curat; logat 1456 — doar se închide; Start (390) și clic în afară (1456) ca înainte. tsc + eslint 0 erori.

### Iterația 562 — Contact: bifa verde metalic, câmpurile golite; Log out: „You are being logged out…” cu inelele (Julian)
- Contact „Thank you”: cercul mai închis (`bg-[#0a1210]` + umbră înăuntru; chenarul și strălucirea portocalii păstrate); ✓ SVG verde plin `#34a85f` (fără gradient), relief discret: umbră `drop-shadow(0 1.5px 0)` + o linie deschisă (#c6f6d5, .35) pe muchia de sus a V-ului. La închidere (✕ / clic în afară) formularul revine GOL (nume, email, mesaj).
- LogoutButton: un văl desenat direct în <body> (stiluri inline — pagina aplicației nu încarcă site.css), închis + blur, cele două inele (exterior 1s, interior invers 1.6s) și „You are being logged out…” pulsând; apare 0.3s, stă 1s, aplicația se estompează sub el (0.5s) cât vălul se închide complet, apoi `/`; când există `.site-card`, vălul se estompează în 0.9s peste intrarea paginii Sign in, apoi e scos. Apăsat de 2 ori: ignorat.
- Verificat: 1456×828 și 390×844 — văl 0.3s, ~1.1s pe ecran, aplicația 0.5s, Sign in, văl scos la ~3s, utilizatorul delogat, fără derulare laterală; captură: inelele + text. Contact 1456: bifa (captură), ✕ → câmpuri goale, Send gri. tsc + eslint 0 erori.

### Iterația 563 — telefon: Take a Tour nu mai intră peste Log out; fără fundal / 3D la atingere (Julian)
- Măsurat înainte: pe telefon, cu „TAKE A TOUR” vizibil (390 / 414 Addition, 844×390, 667×375) fundalul butonului (phone:pl-3) intra 1.8px peste Log out; doar cu busola începea la 2.2px de el, iar umbra / luminozitatea de la atingere treceau peste. Tabletă (10px) și desktop (20–25px) curate.
- TakeTourButton compact, pe telefon: `phone:pl-0`, fără fundal (`phone:bg-transparent!`), fără brightness / umbră la hover, textul mai închis (#3fa8a8) la atingere, busola se învârte (ca înainte); discul fără umbra 3D în plus. Tabletă / desktop: neschimbate.
- evenSpacing: unde butonul își desenează fundalul (tabletă / desktop), cel puțin 4px liberi față de Log out (gardă — acum nu intră în acțiune nicăieri).
- Verificat: 320–414, 844×390, 667×375 — distanțe egale 10.9 / 10.9 (16px), ca înainte; caseta la 10.2px de Log out cu text (era −1.8), fără fundal; 820×1180, 1456, 2056 — neschimbate (cu fundal). Captură la 414 cu mouse-ul pe buton: text mai închis, busola se învârte, nimic peste Log out. tsc + eslint 0 erori.

### Iterația 564 — telefon: după Start / ✕ la Grade, câmpurile și Sign in rămân deasupra tastaturii (Julian)
- Cauza: pe telefon mâna aducea câmpul utilizatorului în MIJLOCUL ecranului; la apăsare tastatura (~40–45% jos) acoperea parola și Sign in. În plus pagina era prea scurtă ca să urce mai mult.
- guideHand (ramura telefon): pagina alunecă până când câmpul e la 96px de sus (`FIELD_TOP`, loc pentru „You have to log in first”). Loc sub pagină (`holdRoom` / `makeRoom`): <main> își păstrează înălțimea (min-height — nici panoul Grade care pleacă nu o mai scurtează) + padding jos cât trebuie. La coborârea tastaturii (visualViewport resize) pagina alunecă înapoi 0.5s și locul e scos (`releaseRoom`; măsurarea „fără loc” pune imediat poziția înapoi — altfel browserul sărea). `keyboardFit` la final (telefon și tabletă): dacă tastatura a apărut și Sign in e tot ascuns, pagina urcă exact cât trebuie (fără să ascundă primul câmp).
- Verificat cu tastatură simulată (visualViewport mai mic): 390×844 Start și ✕, 360×800 — câmp la 70px, Sign in la 265 < 464–490 (vizibil), urcare lină (≤20px/cadru); tastatura jos → alunecare înapoi ≤15px/cadru, stilurile scoase. 820×1180 (tastatură 35%): totul vizibil deja, nimic mișcat. 1456: neschimbat. 844×390: ecranul e prea scund (175px peste tastatură) — rămâne câmpul sus, restul se derulează. Neverificat: tastatura reală (Samsung / iPad). Fără tastatură (ex. iOS la focus programatic): locul rămâne (spațiu gol jos) până la plecarea de pe pagină.
- tsc + eslint 0 erori.

### Iterația 565 — eslint: 22 → 17 avertismente, doar cele fără risc (Julian)
- Scoase 4 comentarii `eslint-disable-next-line react-hooks/exhaustive-deps` rămase fără efect (efectele s-au mutat demult în board-uri): addsub/script.ts, division/script.ts, multiplication/script.ts, fractions/script.ts.
- testUi.tsx `numFont(_q)`: parametrul nu mai e citit, dar toți apelanții îl trimit — păstrat, cu un comentariu și `eslint-disable-next-line @typescript-eslint/no-unused-vars`.
- Doar comentarii: codul care rulează e identic (fără test în browser). tsc curat; eslint 0 erori, 17 avertismente = noua bază (toate `exhaustive-deps` intenționate: explicațiile pornesc doar la Explain to Me etc. — NU le „repara” adăugând dependențe; vezi lista din it. 565 în istoric dacă e nevoie).

### Iterația 566 — ✕-urile roșii: hover mai închis (Julian, varianta din mijloc)
- globals.css `.mx-close:hover`: `brightness(0.72) saturate(1.15)` (era 0.86 / 1.1) — o singură regulă, toate ferestrele (Grade, Contact, Sign up, Forgot, Privacy, Testing, avertismentul de la fracții, indiciul din TestDemo). Apăsarea (2px) neschimbată.
- Verificat: 1456, panoul Grade, mouse real pe ✕ — filtrul aplicat, capturi înainte / sub mouse.

### Iterația 567 — Start Grade N: textul puțin mai mare, butonul la fel (Julian)
- site.css `.site-start`: mărimea fixată la cât o dădea padding-ul (7 × 1.875rem; `inline-grid`, centrat, padding 0); `.site-start > span` 0.95rem (era 0.85rem, ~+12%), `nowrap`. Textul are 5.8–5.95rem din 7.
- Verificat (offsetWidth, nu în timpul intrării panoului): 1456, 390×844, 844×390 — Grade 1 / 2 / 3: buton 7rem × 41px (ca înainte), text 0.95rem centrat; captură 1456 (Start Grade 2).

### Iterația 568 — telefon vertical: Sign in mai strâns — 10 · 16 · 16px (Julian)
- Doar telefon vertical (`max-md:portrait:`): titlu → text `mt-2.5` (era 20px), text → cardul Sign in `mt-4` (era 32), card → Grade 1·2·3 `mt-4` (era 32) — SiteShell.tsx (p, card), GradeChips.tsx (rădăcina). Telefon culcat, iPad, desktop: neschimbate.
- Butoanele Grade neatinse: aceeași formă / mărime (320 × 36.4px pe telefon), panoul la aceeași distanță sub ele (12.4px), aceeași intrare (gradeIn0…), Start → mână + cursor în câmp.
- Verificat (cu animațiile oprite pentru măsurare): 320, 360, 390, 414 vertical — 10 / 16 / 16; 844×390, 667×375, 820×1180, 1456 — ca înainte. tsc + eslint 0 erori (17 avertismente).

### Iterația 569 — emblema Math Explorer în fundalul paginii Sign in (Julian, varianta „sticlă limpede”)
- Nou `components/site/MathLogo.tsx` (SVG original, aria-hidden, id-uri unice cu useId): cerc + cerc punctat cu formule pe el (ax + b = 0 · ¾ + ¼ = 1 · √9 = 3 · 3 × 4 = 12 · 12 ÷ 3 = 4), πr² (π verde metalic, r și ² roșii), √9, 3 × 4, ∞ bleumarin metalizat (straturi, fără filtru), graficul y = ax + b, semnele în afara cercului (+ #3b82f6, − #ff1a75, × #4ade80, ÷ #5feded, subțiri), riglă aurie + echer #ff661a cu gradații negre în V, cub și sferă de „sticlă limpede” (cub bleu, sferă lavandă) sus. `simple` (telefon): fără formulele de pe cerc, fără grile / eticheta graficului, totul mai gros și mai mare.
- SiteShell (paginile din Home: Sign in, Sign up, Forgot…, Privacy): `<main relative isolate>`, emblema `absolute -z-10`, fără clicuri, nu ocupă loc; telefon (< md): simplă, 14rem, în spatele titlului; md: 30rem, lg: 34rem, în spatele coloanei din stânga. site.css `.site-logo-bg`: opacitate .16, blur 1px + strălucire cyan + umbră (telefon: blur .5px), intră cu siteLogoIn 1.6s (după .35s).
- Verificat: 390×844 (simplă), 844×390 / 820×1180 / 1456 / 2056 (detaliată) — afișată, clicurile trec prin ea, fără derulare laterală; capturi desktop, telefon. tsc + eslint 0 erori (17).
- Machetele (it. 569, chat): busola fără ace → cerc cu semne colorate → π + riglă + echer → πr² + √9 + 3 × 4 + grafic + cub / sferă → sticlă limpede + ∞ + versiune pentru telefon.

### Iterația 570 — Grade 1·2·3 mai late, pereți mai groși, text +55%; rigla și echerul din emblemă mai vizibile (Julian)
- GradeChips: `max-w-[23rem]` (era 20), pereții 2.6 (era 1.5, opacitate în repaus .7, era .5), separările 4 (era 2.6), la ±2.1 (era ±1.4), blur 1.2 (era .7 — trec mai difuz în culoarea următoare); etichetele `text-[1.24rem]` (era 0.8rem). Forma, comportamentul, panoul și animațiile: neschimbate.
- MathLogo `part` ('all' | 'tools' | 'rest'); SiteShell desenează 'tools' dedesubt și 'rest' deasupra (relative, ordinea din DOM). site.css: `.site-logo-bg` fără opacitate (doar filtrul și intrarea), `.site-logo-rest` .16, `.site-logo-tools` .32.
- Verificat (animații oprite): 320 / 360 / 390 / 414 / 844×390 / 820×1180 / 1456 — textul încape în fiecare buton (ex. 320: 69px în 94px), straturi .32 / .16, fără derulare laterală; captură 1456; 390: panoul Grade 3 se deschide, Start → mână + cursor. tsc + eslint 0 erori (17).

### Iterația 571 — Sign in: textul de sub titlu alb, mai gros, cu halou închis (Julian, varianta C)
- SiteShell: paragraful „Addition, subtraction, …” are clasa `site-lead` (era `text-zinc-400`); site.css `.site-lead`: #fff, font-weight 500, text-shadow 0 0 10px / 0 0 4px rgb(5 15 25) + 0 1px 2px #000 — se citește clar peste emblemă.
- Machetă întâi în Chrome-ul lui Julian (acum, A alb, B alb-cyan, C alb gros + halou; telefon acum vs C), apoi C în cod.
- Verificat (Chrome, iframe cu font 16px echivalent): 1670 desktop, 390×844, 360×800, 844×390, 667×375, 820×1180 — alb, 500, tot 3 rânduri (107px), fără derulare laterală. tsc + eslint 0 erori (17).

### Iterația 572 — emblema din fundalul Sign in mai vizibilă și mai luminoasă (Julian, varianta B)
- site.css: `.site-logo-rest` .16 → .30, `.site-logo-tools` (rigla, echerul) .32 → .55; `.site-logo-bg` blur 1 → .6px, brightness 1.1, strălucirea cyan .5 → .6 / 18px; telefon: blur .5 → .4px, brightness 1.1, strălucire 12px.
- Machetă întâi în Chrome (acum, A, B, C; telefon acum · B · C); Julian: „pe ce ai zis tu” → B.
- Verificat (Chrome, iframe-uri cu font echivalent 16px): desktop 1670, 390×844, 360×800, 844×390, 820×1180 — valorile aplicate, fără derulare laterală; textul alb (it. 571) rămâne lizibil.

### Iterația 573 — emblema din fundalul Sign in mutată de sub text (Julian, varianta „mutată”)
- Părerea cerută: emblema era prea încărcată sub titlu / text / Grade; machete în Chrome — „mutată” și „estompată sub text” (mască); Julian: mutată.
- SiteShell, `.site-logo-bg`: md+ `right-[calc(24rem+1.5rem)]`, `top-[19.5rem]` (sub rândul Grade), lățimea `clamp(11rem, 100dvh − 27rem, 18rem)` (md) / `…23rem` (lg) — cât lasă înălțimea ecranului, ca să nu facă pagina să deruleze; telefon (< md): 7.5rem în colțul dreapta-sus, lângă titlu (`-right-2 -top-3`).
- Verificat (Chrome, iframe-uri; telefon / iPad la font echivalent 16px): 2056×1169, 1456×828, 820×1180, 390×844, 360×800, 844×390, 667×375 — emblema nu acoperă titlul, textul, Grade 1·2·3 sau cardul (suprapunere 0 măsurată pe literele / butoanele reale) și nu adaugă derulare (scrollHeight cu / fără ea egal); capturi desktop + telefon.

### Iterația 574 — telefon: emblema 14px mai jos, rigla până la rândul cu „division” (Julian)
- SiteShell, `.site-logo-bg` sub md: `top-[calc(14px-0.75rem)]` (era `-top-3`). Machetă în Chrome: acum · +14px · +30px; Julian: „din centru” → +14px.
- Verificat: 390×844, 360×800, 667×375 (font echivalent 16px) — 14px mai jos, nu acoperă titlul, fără derulare în plus / laterală. Desktop neschimbat.

### Iterația 575 — Sign in: emblema e fundalul întregii pagini; textul de deasupra mai contrastant (Julian)
- Machete în Chrome (emblema lângă titlu → fundal mare: centrat / foarte mare / pe diagonală; 11% → 16%; textul mai contrastant; telefon vertical + culcat); Julian: fundalul mare peste tot + textul.
- SiteShell: rădăcina `.site-bg` e `relative isolate`; doar pe paginile cu card (`!full`) un `div.site-logo-full fixed -z-10` cu MathLogo detaliat (tools + rest, întregi); emblema mică (it. 569–574, `.site-logo-bg`, `.site-logo-rest/-tools`) scoasă. site.css `.site-logo-full`: centrat (left 50%, top 52%), −16°, opacitate .16, blur .6px + strălucire cyan, mască radială (marginile se sting), intrare siteLogoIn; lățimea max(110vh, 95vw), iar la ≥ 48rem și înălțime ≥ 36rem 118vh (top 54%).
- Contrast: `.site-tagline` (Learn · Explain · Explore: #d4dde6 + halou), `.site-title` + halou închis (drop-shadow, strălucirea verde păstrată), Grade 1·2·3 `.site-grade-name` (halou) + bold, etichetele din card (fields.tsx) zinc-200, „Enter your username and password” zinc-400.
- Verificat (Chrome, iframe-uri; telefon / iPad la font echivalent 16px): 2056×1169, 1456×828, 820×1180, 390×844, 360×800, 844×390, 667×375 — emblema nu adaugă derulare (scroll cu / fără egal), titlul e deasupra ei, etichetele / Grade aplicate; capturi desktop, telefon vertical + culcat, iPad. tsc + eslint 0 erori (17).

### Iterația 576 — fundalul cu emblema pe toate taburile (Julian)
- Machete în Chrome: What we do acum · 12% · 16%; Explore math, Contact us la 12%; telefon toate trei la 12%. Julian: ca propunerea — Home 16%, celelalte 12%.
- SiteShell: `.site-logo-full` mereu (nu doar `!full`), cu `site-logo-soft` pe What we do / Explore math / Contact us; site.css `.site-logo-full.site-logo-soft { opacity: .12 }`. Emblema e în ramă, deci rămâne la schimbarea tabului (nu se reface).
- Verificat (Chrome): clic pe taburi — 0.12 / 0.12 / 0.12 / înapoi 0.16 pe Home, fără derulare laterală; 390×844 și 844×390 pe cele trei pagini — clasa aplicată, fără derulare în plus. tsc + eslint 0 erori (17).

### Iterația 577 — telefon / tabletă, nelogat: glisare între taburi, în buclă (Julian)
- Machetă: fișier swipe-macheta.html (gestul), apoi glisarea pusă temporar pe pagina reală din Chrome (mouse); Julian: „nice, în aplicație”.
- Nou `components/site/useSwipeTabs.ts` (folosit în SiteShell): touchstart / touchend pe document (pasive; touch, deci nu cu mouse-ul); dreapta → stânga = tabul următor, stânga → dreapta = cel anterior, în buclă (Contact → Home, Home → Contact); `router.push` la href-ul tabului (aceleași tranziții ca la apăsare). Doar glisări clare: ≥ 60px, |dx| ≥ 1.5·|dy|, < 0.9 s; nu de la 20px de margini (gestul „înapoi” al browserului); nu în input / textarea / select / contenteditable / [data-no-swipe]; nimic dacă `signedIn()`.
- Verificat (Chrome, TouchEvent-uri în iframe 390×844 cu font echivalent 16px): / → stânga → /what-we-do; → dreapta → /; → dreapta → /contact; → stânga → /; de la margine, pe verticală, în câmpul Username: nimic. tsc + eslint 0 erori (17). Pe un telefon real nu s-a putut încerca de aici.

### Iterația 578 — conturi noi păstrate în browser; avertisment „aplicație de test” (Julian)
- lib/accounts.ts: Create an account salvează contul în localStorage (`math-explorer-accounts`: username, email, salt, hash PBKDF2 — niciodată parola); signIn / signedIn caută în conturile fixe + cele locale; signUp refuză nume / email deja folosite, nume cu alte caractere decât a-z 0-9 . _ -, și spune dacă browserul nu lasă salvarea (private mode).
- Avertismentul (formularea lui Julian): pe formularul Create an account, sub butoane (înainte de creare); pe „Your account is ready”; în vălul de logout (LogoutButton: nota apare treptat, pauza 2300 ms, cerută de Julian — logout-ul întreg ~3 s cu fade-urile).
- Verificat: tsc + eslint 0 erori; /signup în browserul integrat la 1456×828, 820×1180 (fără derulare), 390×844, 360×800, 844×390 (derulau și înainte; textul adaugă ~87px); captură desktop. Logout-ul nu a fost încercat (trebuie Julian logat). Pagina de modificări: §7 (slug 4fe224c0…).

### Iterația 579 — Sign in vine completat cu ultimul username; parola rămâne la password manager (Julian)
- Julian: „dacă sesiunea nu s-a pierdut, să reținem username-ul și parola”. Sesiunea se păstra deja (localStorage până la Logout). Parola NU o ține aplicația (localStorage = text clar) — o salvează / completează password manager-ul browserului (câmpurile au autocomplete username / current-password / new-password). Spus lui Julian.
- lib/accounts.ts: `math-explorer-last-user` scris la sign in și la Create an account; `lastUser()` îl dă doar dacă contul mai există în browser. app/(site)/page.tsx: câmpul Username completat după primul render (nu suprascrie ce s-a scris).
- Verificat (browserul integrat, iframe pe /): ana → completat; nume inexistent / lipsă → gol; cont local → completat; după ștergerea conturilor locale → gol; localStorage restaurat. tsc + eslint 0 erori.
- (după it. 579, Julian: „se poate loga la loc cu aceeași parolă, fără bază de date?”) Da — verificat cap-coadă în browserul integrat: Create an account (testkid579) → în localStorage doar salt + hash (parola nu); Sign in vine completat; parolă greșită → „don’t match”; parola bună → /explorer. Contul de test și cheile (accounts, last-user, user, lock) șterse după. Limita: doar același browser / dispozitiv, până la ștergerea datelor.

### Iterația 580 — Forgot username / password: „Under construction” (Julian)
- Julian: aplicația nu cere card, nume etc. — doar urmează flow-ul de login; Forgot… păstrează funcționarea de acum, dar spune că nu e disponibil.
- components/site/ForgotForm.tsx: `UnderConstruction` (casetă chihlimbar, role=note) sub titlu: „this isn’t available yet: no email will be sent.” Cardul de după Send email: titlul „Not available yet” (nu mai „Check your email”) + „no email was sent to … If you can’t sign in, you can create a new account at any time.”
- Verificat (browserul integrat): ambele pagini; capturi formular + card final; derulare cu / fără casetă: 1456×828, 390×844, 360×800 fără derulare; 844×390 derula și înainte (+70px). tsc + eslint 0 erori.

### Iterația 581 — glisarea între taburi pe telefonul real (Julian: pe GitHub Pages nu mergea)
- Pe site-ul publicat (julian-nec-ui.github.io/math-explorer, deploy 11:22) glisarea simulată mergea → cauze pe telefonul real: 1) `if (signedIn()) return` — o sesiune rămasă de la un login (până la Logout) oprea glisarea pe paginile site-ului, fără semn; scos (hook-ul e doar în SiteShell); 2) browserul real poate prelua gestul (touchcancel, nu touchend) — acum touchmove ține ultimul punct, touchcancel e judecat la fel; un al doilea deget anulează.
- Verificat (browserul integrat, iframe 390×844, touchstart → 5 × touchmove → touchend): bucla în ambele sensuri (8 pași), touchcancel stânga / dreapta, logat (ana) → merge, glisare verticală → nimic. tsc + eslint 0 erori. Pe un telefon real nu s-a putut încerca de aici.
- Pagina de modificări: diff față de HEAD 4978d778 (Julian a comis 578–580).

### Iterația 582 — glisarea: mai sensibilă, marginile ale noastre, fără „înapoi” în afara site-ului (Julian)
- Julian (pe telefon): trebuia glisat de la un capăt la altul; uneori ieșea pe pagina dinaintea site-ului; Contact → Home ia mai mult (Home își reface intrarea: titlul, cardul — păstrată, ca la apăsarea tabului).
- useSwipeTabs (rescris): 30px, |dx| ≥ 1.2·|dy|, ≤ 1 s (sau oricât, dacă e ≥ ¼ din ecran), ori o mișcare rapidă (20px, ≥ 0.4 px/ms). Marginile (24px) sunt ale noastre: glisarea de acolo schimbă tabul, iar touchstart-ul e anulat (nu pe a / button / label / câmpuri) — listener-ul touchstart e non-passive. Toate taburile prefetch. site.css: `html:has(.site-bg)` overscroll-behavior-x: none (Chrome / Android: fără înapoi / înainte prin glisare pe paginile site-ului; și pe Mac cu trackpad-ul în Chrome, pe aceste pagini).
- Limite spuse lui Julian: pe iPhone Safari gestul lui de la margine poate câștiga totuși; o derulare verticală pornită în cei 24px de la margine nu derulează.
- Verificat (iframe 390×844, atingeri simulate): 35px → următorul; flick 22px → anteriorul; înclinat 60/45 → da; 15px, vertical, lent 40px → nimic; lent dar ¼ ecran → da; de la marginea stângă / dreaptă → tabul + touchstart anulat; atingere la mijloc → neanulată; touchcancel → da; overscroll-behavior-x none. tsc + eslint 0 erori.

### Iterația 583 — glisarea merge și peste câmpurile de text (Julian)
- Julian: câmpurile ocupă jumătate din card; glisarea pe ele nu făcea nimic. useSwipeTabs: un câmp (input / textarea / select / contenteditable) nu mai oprește glisarea, DOAR dacă e câmpul activ (focus = se scrie în el: glisarea e a lui — cursor, selecție, text lung). Pe câmpuri touchstart-ul nu e anulat nici la margini (atingerea îl deschide în continuare). `data-no-swipe` rămâne.
- De știut (spus lui Julian): glisarea pleacă de pe pagină → ce era scris în formular (ex. mesajul din Contact) se pierde, ca la apăsarea tabului.
- Verificat (iframe 390×844, atingeri simulate): Username neactiv, dreapta → /contact; textarea neactivă, stânga → /; Username activ → rămâne; după blur → /what-we-do. tsc + eslint 0 erori.

### Iterația 584 — Contact us: cele 4 casete cât formularul (Julian, varianta B)
- Machetă pe pagina reală (CSS injectat temporar, 1456×828), imagine trimisă în chat: acum · A (doar înălțimea) · B (+ iconiță și text mai mari). Julian: „tu ce propui?” → B (la A casetele păreau goale).
- app/(site)/contact/page.tsx, doar lg+ (2 coloane: desktop, tabletă culcată): ul `lg:content-stretch lg:auto-rows-fr` (rândurile egale, se termină cu formularul; cresc și cu el, ex. nota de email); li `lg:px-5 lg:gap-5`; iconița 3.25rem (svg 25px); eticheta 0.78rem, valoarea 1.12rem. Sub lg neschimbat.
- Verificat (iframe-uri): 1456×828, 1920×1080, 1180×820, 1024×768 — sus / jos egale cu formularul (230 / 683), casete 104px, fără depășire, fără derulare; 820×1180, 390×844 neschimbate (76px). Captură desktop = macheta B. tsc + eslint 0 erori.

### Iterația 585 — Logout: fereastra „You’re logged out” cu ✕ roșu (Julian, varianta C)
- Machete în chat (A inele → fereastră, B fereastra de la început, C ca A + casetă chihlimbar „Test application”); Julian: C, fără rândul „închide cu ✕ sau clic în afară” (Claude: ✕ e evident; clicul în afară rămâne scurtătură).
- LogoutButton.tsx: loggingOut() → { veil, showCard }: inelele + „You are being logged out…” ~1,1 s, apoi fereastra (role=dialog, aria-modal; aspectul cardului de start, inline): ✓ verde într-un disc, „You’re logged out”, nota în caseta chihlimbar (ca Under construction), ✕ = `.mx-close` (globals.css, --win-r 1rem), cu focus. Se închide DOAR cu ✕, clic în afara ferestrei (pointerdown pe văl) sau Escape (Tab ține focusul pe ✕); apoi ca înainte: aplicația se estompează, Sign in, vălul dispare. Pauza de 2,3 s (it. 578) scoasă.
- Verificat (browserul integrat, cont „ana” pus temporar în localStorage, apoi restaurat): 1456×828 ✕ → /; 390×844 clic în afară → / (fereastra 343px, centrată); 844×390 Escape → / (fereastra 74–316px, în ecran); fereastra rămâne deschisă și după 4 s; ✕ are focusul; captură desktop = macheta C. tsc + eslint 0 erori.

### Iterația 586 — mesajul „test application” unificat; emblema: ∫ x dx, matrice 3×3, formulele de pe cerc, radical adevărat (Julian)
- Mesaj (logout + Sign up formular + „Your account is ready”): „…We don’t store your credentials: they’re saved only in this browser, on this device.” Julian voia „session-bound” — Claude: incorect (localStorage rămâne după închiderea browserului); a acceptat „this browser, on this device”.
- MathLogo.tsx (doar varianta detaliată — `simple` nu mai e folosită nicăieri): ∫ x dx galben sub √9 (axe mici + parabola x²/2, vârful în origine; Julian a cerut parabolă, nu aria sub y = x), între √9 și riglă; √9 urcat 1.5; πr² la x 55.57 y 46 (era 60/49), ² 5.8 cu dx −0.2 dy −7.2; matrice 3×3 alb-argintie (gradient `silv`) la x 70.05–80.75, y 42.5–50.25; formulele de pe cerc pe r 34.5 (era 33), font 5, letter-spacing 1 — între cercul gros și cel punctat; √ din font ascuns (arăta ca ✓) → radical desenat (path) cu bara peste 9 (9 urcat 0.13), poziționat în browser cu getStartPositionOfChar/getRotationOfChar (useLayoutEffect; implicit valorile Georgia: translate(82.71 86.07) rotate(142.7)).
- Machete: toate pe emblema reală în browserul integrat (clone ale SVG-urilor, viewBox decupat; CSS rotate ca să se citească drept). ATENȚIE la pixeli: Julian vede imaginile mici în panou — „N px” = la mărimea imaginii întregi (700px/120 unități ≈ 5.8 px/unitate), nu la decupaj; mutările prea mici l-au enervat.
- Fundal: emblema e vectorială (claritate maximă); neclaritatea vine din opacitate 16% (blur 0.6px aproape fără efect). Propus: fără blur + ~20%; NEDECIS.
- Verificat: tsc + eslint 0 erori; pagina reală = macheta v3 (captură); radicalul măsurat în browser = valorile implicite.

### Iterația 587 — emblema: piramidă de sticlă (tetraedru), rigla alunecată (Julian)
- Machete pe emblema reală (browserul integrat): rigla alunecată de-a lungul axei ei, în jos-stânga, 10 px la 700px (= 1.71 unități → translate(-1.51 0.8)); tetraedru (A apex, B, C față, D spate — muchia B–D punctată, caroiaj 1/3 și 2/3, pată de lumină, umbră) ca sfera / cubul. Culori încercate: roz, smarald; Julian: „între cele două” (cyanul cubului și violetul sferei) → indigo (gradiente `pF` #eef2ff→#a5b4fc, `pR` #a5b4fc→#4f46e5, muchii #e0e7ff); poziția: nu sub riglă, ci între × și riglă, la mijloc, înclinată (rotate −14).
- MathLogo.tsx (varianta detaliată): `pyramid` lângă `cube` / `sphere`; `<svg x=2 y=68 21×21 viewBox −13 −13 26 28 overflow=visible><g rotate(−14)>`; rigla (tools) `translate(-1.51 0.8) rotate(-28 34 92)`.
- Verificat: tsc + eslint 0 erori; pagina reală = macheta (captură emblemă întreagă).

### Iterația 588 — fundalul cu emblema mai clar (Julian: „mai puțin blur”)
- Mostre pe pagina reală de Sign in (800×720, decupaj 1:1): blur 0.6 / 0.2 / fără — practic identice (emblema e vectorială); fără blur + 20% — clar mai vizibilă. Spus sincer lui Julian; a ales propunerea.
- site.css `.site-logo-full`: fără blur (rămâne drop-shadow-ul cyan), opacity .2 (era .16); `.site-logo-soft` (What we do / Explore math / Contact us) .15 (era .12).
- Verificat: valorile calculate pe /, /what-we-do, /contact; fără derulare laterală; captură What we do la 1456×828 — cardurile se citesc.

### Iterația 589 — titlul „Math Explorer” turnat în metal (Julian, varianta D)
- Mostre pe pagina reală (acum · B relief ~3px · C + metal lustruit · D relief ~5px + metal lustruit); Julian: D.
- site.css `.site-title`: gradient „crom” (#ecfdf5 0 → #a7f3d0 22% → #4ade80 48% │ #15803d 50% → #22c55e 72% → #166534); filter: 5 × drop-shadow(0 1px 0) în verzi tot mai închise (#16a34a → #052e16 = ~5px adâncime), apoi haloul închis (it. 575), umbră 0 6px 8px și strălucire verde.
- Verificat: 390×844 și 1456×828 (capturi) — relieful se vede, titlul rămâne curat.

### Iterația 590 — logout fără fereastră pentru conturile fixe (Julian)
- Conturile din cod (ACCOUNTS: admin, julian, ana, teacher) nu se pot pierde → fără nota „Test application”: inelele + „You are being logged out…” ~1,1 s, apoi „You’ve been logged out” (inelele se învârt în continuare) 2 s, apoi Home (ca înainte). Conturile create în browser: fereastra din it. 585 neschimbată.
- lib/accounts.ts `isBuiltIn(username)`; LogoutButton: `builtIn` aflat ÎNAINTE de signOut; loggingOut() întoarce și `loggedOut()` (schimbă textul).
- Verificat (browserul integrat, chei localStorage restaurate după): „ana” → cele două texte, fără dialog, ajunge pe /; cont local → fereastra cu nota, ✕ → /. (Timpii măsurați în panoul ascuns sunt mai lungi — timere încetinite.) tsc + eslint 0 erori.

### Iterația 591 — lecțiile pornesc singure: Autoplay din oficiu, anunț, Show me fără Play (Julian)
- Găsit: Learn pornea pe Step by step (Autoplay doar dacă fusese ales — ținut minte în `math-explorer-lessons-autoplay`); Show me pornea pe Autoplay dar aștepta Play (decizie veche: „copilul să știe că el a pornit”); niciun anunț. Julian: toate trei (copilul a apăsat deja Start here / Show me).
- Lessons.tsx `Learn`: `auto` = true la fiecare lecție (nu se mai ține minte; cheia AUTO_KEY scoasă); prop `intro` {head, title, say}: înaintea primei imagini — 1,2 s liniște, apoi „Lesson N: <titlu>. Let's start!” spus (cheia LEARN_KEY−1) și arătat (`data-lesson-intro`: numărul + titlul în locul imaginii, cuvintele în balon), +0,5 s → prima imagine; voce oprită: 2,2 s. Nu în turul How to use (lessonsTour.on). Probabilitate, Show me (pagini Learn): „Let's watch some examples.”
- TestDemo.tsx `Demo` (Show me în lecții ȘI Show me how din Testing): după 1,2 s „Let's watch some examples.” (Testing: „Let's see how it's done.”), apoi startPlay() — Autoplay; balonul „Press Play” nu mai apare cât timp merge anunțul (`introOn`); Play apăsat / Step by step ales între timp câștigă; nu în turul lecțiilor.
- Verificat (browserul integrat, „ana” pus temporar): lecția 1 — anunț ~4 s, apoi Picture 1 → 2 → 3 singure, mod Autoplay; lecția 2 Show me — pornește singur la ~3 s, fără „Press Play”. tsc 0 erori, eslint 0 erori (1 avertisment vechi, linia items).

### Iterația 592 — „hundreds” peste „tens”, Resume în loc de Play, audit suprapuneri (Julian)
- lessonPics.tsx `PlaceNum`: eticheta locului (HUNDREDS, THOUSANDS…) ieșea din coloana cifrei (max-w 3.2rem, un cuvânt nu se rupe) și intra peste TENS. Acum coloana are min-w 2.3rem și crește după etichetă (max-w 4.4rem, leading 1.05) — nimic nu mai iese.
- Pauză → „Resume” peste tot: VoiceControls (balonul Learn / Show me / Explain to Me / tururi: butonul Pause/Resume, aria-label idem); TestDemo (Show me / Show me how): „Play” doar înainte de start, după o pauză „Resume” (Steady include și Resume, lățime fixă); ajutorul („Press Resume and it goes on from there”) și vocea de revenire („Welcome back! Press Resume…”). HowToUse, PauseNav aveau deja Resume.
- Audit automat (Playwright pe app.html construit din cod, în cloud, /home/claude/audit/audit.py): toate lecțiile (a, s, m, d, f, p), toate paginile Learn în Step by step, la 1456×828, 390×844, 844×390; detectează textele vizibile din cadru ale căror dreptunghiuri se suprapun (>2×3 px). Rezultat: 0 suprapuneri pe desktop și portret; în peisaj telefon doar m6/m7 (rândurile coloanei de înmulțire se ating cu 5 px de line-box, cifrele nu se ating — vizual OK, lăsat).
- Verificat: tsc + eslint 0 erori; captură a1 la 390×844: HUNDREDS / TENS / UNITS separate.

### Iterația 593 — Log out întreabă când rulează ceva; ✕ încastrat în colț (Julian, macheta X1 + F1)
- `components/explorer/logoutGuard.ts`: `setLogoutCtx` (MathExplorer spune ce rulează: tour › test (prob / test) › Show me how › lecție deschisă › explicație), `logoutCtx()`, `hold(on)` / `onHold(fn)` (evenimentul `mx-hold`).
- LogoutButton: nimic nu rulează → log out direct, ca înainte (F1). Altfel `hold(true)` + voicePause, apoi TestDialog „Log out now?” cu pastila ⏸ PAUSED și textul după context (explicație / test cu „answered X of N… your answers won’t be saved” / Show me how / „Addition · Lesson N will stop here…” / tour), mereu „You can always come back and …”. No / ✕ / Esc / click în afară → voiceResume + `hold(false)`, totul continuă; Yes → voiceHush + log out-ul de până acum.
- Ascultă `onHold`: useExplanation (togglePause; reluarea trece prin „Resuming…”), HowToUse (togglePause), TestDemo (ca Pause), useAdditionTest și probTry (ceasul stă; timpul întrebării nu se numără), Lessons Learn (Autoplay așteaptă).
- ✕ încastrat: `.mx-close.mx-corner` (globals.css) — lipit de marginile ferestrei (−1px), colțul exterior = raza ferestrei (`--win-r`), interior .9rem, 44×40, X 15px / traseu 2.3; apăsat: brightness .6 + umbră interioară (3D „înfundat”), X-ul coboară 1px. `CloseX corner` — folosit în TestDialog (toate dialogurile de test/leave) și în fereastra „You’re logged out”; header-ul TestDialog pr-11. Baloanele și cardurile site-ului păstrează ✕-ul vechi.
- Verificat (browser integrat, cont încorporat): explicație → Log out → PAUSED + Resume; Esc → reia (Pause după „Resuming…”); lecția a5 → textul de lecție; Yes → deconectat, pagina de start. tsc + eslint 0 erori.

### Iterația 594 — parola conturilor încorporate: 123 (Julian)
- Julian nu mai avea parola contului julian (era doar amprenta). La cererea lui, toate cele 4 conturi din `lib/accounts.ts` (admin, julian, ana, teacher) au acum parola **123**: sare nouă de 16 B + PBKDF2-SHA256 150 000 runde (făcute cu Node), verificat și cu Web Crypto din browser (aceeași amprentă). Comentariul din fișier spune parola. Doar pentru teste — de schimbat înainte de folosire reală. Sign in nu cere lungime minimă (doar Sign up: 6).

### Iterația 595 — ✕ încastrat și la fereastra Grade 1 / 2 / 3 (Julian)
- GradeChips: `<CloseX corner className="mx-corner-grade" />` — lipit în colțul panoului (−1px), colțul exterior = raza panoului (1rem), interior .95rem. Mărime (Julian, după 2 machete live în browser): 43×39 (cu 7% sub 46×42), X 17px, traseu 2.7. Hover și apăsare ca la `.mx-corner` (mai închis; apăsat: umbră înăuntru, X-ul coboară). CSS: `.mx-corner-grade` în app/globals.css. Închide ca înainte (verificat).
- Macheta: https://claude.ai/artifact/R4cXBUpjY75hnsJ4P9kXV7 (prima variantă, 46×42).

### Iterația 596 — „Start Grade N” la aceeași distanță de marginea de jos (Julian)
- GradeChips: textele celor 3 clase stau în aceeași celulă de grid (panoul are mărimea celui mai lung); fiecare e acum `flex flex-col` (se întinde pe toată înălțimea), un spațiu fix de 0.75rem sub text și butonul `mt-auto self-start` → butonul stă jos, la aceeași distanță de margine pentru toate trei, oricât text are clasa. Măsurat: 17px de la marginea de jos la toate trei, pe desktop (1024×768) și pe telefon (390×844).

### Iterația 597 — ✕-ul ferestrei Grade mai mic pe telefon (Julian)
- app/globals.css: pe telefon (aceeași condiție ca varianta `phone`: lățime < 48rem sau înălțime < 37.5rem — portret și peisaj) `.mx-corner-grade` are 38×34 (cu 12% sub 43×39), curba interioară .84rem; X-ul rămâne 17px; hover / apăsare la fel. Desktop / tabletă: neschimbat (43×39). Verificat: 390×844 → 38×34 lipit în colț; 1024×768 → 43×39.

### Iterația 598 — ✕-ul ferestrei Grade doar închide (Julian: „n-are sens”)
- GradeChips `closeX`: doar `hide()` — mereu. Mâna care arată spre câmpul de Sign in („You have to log in first”) vine numai după Start Grade N (it. 561 o punea și după ✕). Verificat nelogat pe `/`: ✕ → fereastra se închide, nicio mână; Start Grade 2 → mâna apare și cursorul ajunge în câmp.

### Iterația 599 — închiderea ferestrei Grade animată (Julian: „prea brusc”)
- GradeChips: `hide()` (✕, Esc, click în afară, chip-ul apăsat din nou) pune `closing` → animația `gradeClose0/1/2` (site.css): jumătate din drum înapoi spre clasa ei (Grade 1 sus-stânga, 2 în sus, 3 sus-dreapta), scale .9 / .92, opacitate 0, blur 2px; 550 ms (telefon 700 ms), ease-in-out; fără clicuri în timpul ei; apoi panoul dispare. Înainte: doar opacitate 0.3 s. `closingRef` (nu se închide de două ori), `hideRef` (efectul Esc / click-afară folosește ultimul hide). Alt chip apăsat în timpul închiderii → se deschide normal (show anulează închiderea).
- Măsurat (100 ms): opacitate .97 → .82 → .53 → .22 → .03 → gata, la toate trei; Esc la fel. tsc + eslint 0.

### Iterația 600 — după închiderea ferestrei Grade, pagina coboară lin (Julian: telefon / tabletă, „vine brusc”)
- Cauza: pe telefon panoul e sub card și lungește pagina; când dispărea, pagina devenea mai scurtă și browserul sărea scroll-ul (ex. 390×844: 376 → 0 dintr-o dată).
- GradeChips `glideBack(id)`: după estompare (550 / 700 ms) pagina alunecă singură (rAF, ease-in-out cubic, 900 ms telefon / 750 ms altfel) până unde va trebui să fie, cu locul panoului încă acolo (gol); abia apoi panoul se scoate. Nimic de făcut când nu e nevoie (desktop, tabletă în picioare). `closeId`: o clasă deschisă în timpul închiderii oprește alunecarea și închiderea (show crește closeId).
- Măsurat (100 ms): 390×844 376 → … 362, 325, 252, 141, 60, 18, 0; 844×390 239 → … 17; 820×1180 nimic nu se mișcă; Grade 3 deschis în timpul alunecării → rămâne deschis, pagina coboară la el. tsc + eslint 0.

### Iterația 601 — titlul „Grade N” și ✕ fixe în fereastra Grade (Julian: „sticky”, pe toate ecranele)
- GradeChips: panoul e acum `flex flex-col` (fără overflow pe el); titlul (`g.title`, culoarea clasei) e un antet fix (`shrink-0 px-4 pt-4 pr-12`), sub el o zonă care se derulează (`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pr-9 pt-1`, mască de 0.45rem sus ca textul să se stingă sub titlu); ✕ rămâne pe panou (absolut), deci nu se mai mișcă. Telefon: panoul tot max 60dvh. Titlul a ieșit din grila celor 3 texte suprapuse.
- Verificat 844×390 (zona derulează 396 / 191): după derulare ✕ și titlul la aceeași poziție (139 / 140); desktop 1024×768: nimic de derulat, aspect ca înainte, Start la 17px de jos. tsc + eslint 0.

### Iterația 602 — pe telefon, butoanele Grade exact cât fereastra (Julian)
- GradeChips: viewBox tăiat la desenul butoanelor (`VB = '2.7 0 329.6 40'`, cu tot cu contur) — înainte desenul (x 4…331) nu umplea cutia de 352, deci rândul era mai scurt decât cutia. Cutia: `aspect-[329.6/40]`, `max-w-[21.55rem]` (desktop: același desen, aceeași mărime ca înainte, 23rem × 329.6/352) și `phone:max-w-[26rem]` (= panoul, deci pe telefon toată lățimea coloanei). CUTS 0 / 33.16 / 66.54 / 100 % (cusăturile la 112 și 222), LABEL_X 18.62 / 51.4 / 82.27 %: cele 3 zone de click aproape egale (121.4 / 122.2 / 122.5 px la 390).
- Verificat: 390×844 butoane 12–378 = fereastra 12–378 = cardul Sign in 12–378; 844×390 butoane 24–396 = fereastra 24–396; desktop 1024×768 neschimbat (butoanele 342 px, fereastra 416 px — Julian n-a cerut pe desktop).
- Sign in cu 30% mai mic (macheta din același mesaj): NEFĂCUT încă — întrebat dacă îl vrea (doar telefon).

### Iterația 603 — fereastra Grade: animațiile cu 100 ms mai scurte pe telefon / tabletă (Julian)
- guideHand.ts: `compact()` = telefon (`onPhone`) sau lățime < 75rem (1200px) sau ecran tactil (`pointer: coarse`); `quick(ms)` = ms − 100 când e compact.
- GradeChips: intrarea panoului `animationDuration: quick(1000)` (0.9s); închiderea `closeMs = quick(700 telefon / 550)` (0.6s / 0.45s); alunecarea paginii după închidere `quick(900 / 750)`; Start (fără cont): estomparea `gradeOut` și `fade` din `guide` `quick(900 / 650)`; în guideToField alunecarea spre card `quick(1200)` și mâna `quick(1100)`.
- Verificat: 390×844 intrare 0.9s, închidere 0.6s, până dispare (estompare + alunecare) ≈1.4s; 820×1180 0.9s / 0.45s; 1440×900 neschimbat (1s / 0.55s). Notă: o fereastră de desktop mai îngustă de 1200px e tratată ca tabletă.

### Iterația 604 — Explain to Me: voce / cuvinte subliniate / animație; balonul alunecă lin (Julian)
- Audit în browserul integrat (vocea naturală, sunetul oprit): pentru fiecare balon, câte cuvinte au fost subliniate („said”) înainte să se schimbe textul. Rulate: adunare 3+3 cifre, scădere 3−3 (cu împrumut), înmulțire 2×2 și 3×2 (cu „we kept”), împărțire 3÷1, fracții 1/6 + 7/8. Toate pașii spuși întregi, rezultatele finale spuse.
- Găsit și reparat — împărțirea: „How many times does 3 fit into 7?” era tăiată la al 3-lea cuvânt de „2 times! Write 2 in the answer.” și cifra scrisă (răspunsul înaintea întrebării). division/script.ts: răspunsul vine abia după ce întrebarea a fost auzită (explainSpoken + 500 ms; fără voce 1800 ms ca înainte). Verificat: întrebarea 8/8 cuvinte, apoi răspunsul.
- Întărit (cauza posibilă a „spune adunarea, nu mai spune rezultatul”): explain.ts `addPending` — cuvintele adăugate cu explainAdd, încă nepredate vocii (efectul React al balonului vine puțin mai târziu), nu mai pot fi „uitate”: sfârșitul propoziției spuse chiar atunci nu mai anunță „totul spus” (explainSpeaking(false) ignorat cât timp addPending), deci pasul următor nu le mai poate tăia. ExplainBalloon cheamă `explainAddTaken()` când le preia; explainSay / explainClear / vocea oprită șterg semnul.
- Înmulțirea, adunarea rândurilor: ultima coloană se numește „And now the last column” (ca la adunare; era „Now we move to the third column” la ultima din trei) — `nCols` calculat înainte (cu ultimul transport).
- Balonul: nu mai are tranziție CSS pe left/top (1600 ms ease, care la fiecare nouă măsurătoare — 0 / 350 / 1200 ms, la 700 ms — pornea din nou de la viteză zero: „pornește, se oprește, apoi pleacă”). Acum `slide` (useLayoutEffect pe pos): arc amortizat critic (SmoothDamp, ~0.3 s; 0.16 s când fuge din calea tablei înmulțirii), cadru cu cadru, ține viteza când ținta se schimbă pe drum; săgeata alunecă la fel (arrowRef). Balon nou / doc (tur pe telefon) → pus direct. Măsurat: mișcări monotone, fără opriri la mijloc.

### Iterația 605 — swipe între tab-uri: pagina curentă se stinge întâi (Julian: telefon / tabletă, „dispare instantaneu”)
- useSwipeTabs: după un swipe valid, `leave(href, dir)`: `<main data-site-main>` (SiteShell, ambele forme — Home și paginile pline) se stinge în LEAVE_MS = 320 ms (opacitate 0, 1.5rem spre unde a mers degetul, ease-in, Web Animations), apoi router.push; animația e anulată abia când adresa s-a schimbat (+1 cadru) — pagina nouă își face intrarea ei de până acum (site-in-N / site-swap). Un swipe în timpul stingerii e ignorat. Compară adresa cu cea de dinainte (merge și cu numele repo-ului în față pe GitHub Pages).
- Verificat (touch sintetic): 390×844 Home → What we do, What we do → Explore math: 1 → 0 în ~0.32 s, apoi noua pagină 0 → 1; 844×390 spre stânga (Explore math → What we do → Home): la fel, ieșirea spre dreapta (24px). tsc + eslint 0.

### Iterația 606 — și click-ul pe un tab: pagina curentă se stinge întâi (Julian, desktop și peste tot)
- Nou `components/site/leavePage.ts`: `leavePage(router, href, dir)` (scos din useSwipeTabs, it. 605): `<main data-site-main>` se stinge (LEAVE_MS 320 ms, 1.5rem în lateral), router.push, animația anulată când adresa s-a schimbat; o a doua cerere în timpul ieșirii e ignorată.
- SiteTabs: click pe alt tab → `preventDefault` + `leavePage(router, href, i > activ ? −1 : +1)`; tab-ul curent, Ctrl / ⌘ / Shift / Alt sau alt buton al mouse-ului → ca înainte (browserul). useSwipeTabs folosește aceeași funcție.
- Verificat 1024×768 (click): Home → What we do, → Contact us (spre stânga), Contact us → Home (spre dreapta): pagina veche 1 → 0 în ~0.32 s, apoi noua cu intrarea ei. tsc + eslint 0.

### Iterația 607 — tab-urile site-ului fără margini (Julian, după macheta live)
- ui/snakeTabs.tsx `SnakeLines` are `bare`: fără linia gri (snake.base / snake.close, #353641) — rămâne doar U-ul colorat al tab-ului ales (și alunecarea lui, tinta, hover-ul). SiteTabs: `<SnakeLines bare …/>`. Tab-urile operațiilor (aplicația) neschimbate.
- Verificat după reîncărcare: în nav „Pages” un singur traseu, cel colorat (#ff0066 pe What we do). tsc + eslint 0.

### Iterația 608 — tab-urile site-ului fără fundal (Julian, după macheta cu cadre încetinite)
- Era: la schimbarea tab-ului o casetă închisă (umbră interioară + nuanța culorii) aluneca de pe tab-ul vechi pe cel nou și rămânea ca fundal (data-tab-tint) în spatele tab-ului ales.
- Acum (doar site-ul): SiteTabs nu mai desenează nuanța; `useTabSlide(…, plain = true)`: nicio alunecare de casetă / nuanță, doar U-ul tab-ului nou apare (0 → 1, 560 ms, ușor întârziat); `SnakeLines bare` nu mai pune nici caseta care alunecă. Rămân: culoarea textului, hover-ul, U-ul colorat, stingerea paginii. Tab-urile operațiilor din aplicație neschimbate.
- Verificat: după reîncărcare, Contact us → Home: niciun data-tab-tint, primul copil al nav-ului e svg-ul, U-ul #00cccc vizibil. tsc + eslint 0.

### Iterația 609 — tab-urile site-ului: text alb metalic, mai mare, mai apropiate (Julian)
- SiteTabs: 16px (telefon 13px; erau 13 / 11), `sm:px-2` (era px-3: tab-urile mai aproape, la distanțe egale); tab-urile nealese au `site-tab-metal` (fără text-zinc-400 / hover:text-zinc-200).
- site.css: `.site-tab-metal > span` — text cu gradient argintiu (alb → gri deschis → alb, background-clip: text) și două drop-shadow mici (ușor în relief); `:hover` — gradient mai închis, gri metalic; strălucirea la hover (brightness 1.25) rămâne doar pe tab-ul ales.
- Verificat: 1024×768 tab-urile 606–998 px (încap, distanțe de 4px între ele); 390×844 grila de 4 × 88px, textele întregi (Home / About / Explore / Contact). tsc + eslint 0.
- Animația conturului care alunecă de la tab la tab (macheta din același mesaj): încă nefăcută — Julian a cerut întâi textul.

### Iterația 610 — tab-urile site-ului: conturul se mută ca un șarpe, cuvintele se schimbă lin (Julian, după 2 machete)
- Nou `components/site/tabSnake.ts` `runTabSnake(nav, from, to, colors)`: pe traseul ascuns al liniei (jos la tab-urile 1, 3…, sus la 2, 4…, ca useSnake) două trasee temporare cu stroke-dasharray: capul merge înainte peste tab-ul nou în culoarea lui, coada pleacă de pe cel vechi (culoarea veche) puțin mai târziu (cap 0–80 %, coadă 20–100 %, ease-in-out); culorile se întâlnesc unde începe latura tab-ului nou. SNAKE_MS 900 (`window.__mxSlow` îl încetinește, pentru verificat). Ambele direcții, orice distanță.
- Cuvintele: fiecare etichetă are două straturi suprapuse (SiteTabs): `data-metal` (.site-tab-metal-text, albul metalic) și `data-color` (culoarea tab-ului); tab-ul ales arată culoarea. La plecare (WAAPI, fill forwards): vechiul — culoarea stă până la 25 %, apoi se stinge lin spre alb (la jumătate pe jumătate colorat, alb la sfârșit); noul — din alb spre culoare între 20 % și 85 %. Animațiile sunt anulate abia când noul tab e ales (aria-current), apoi CSS-ul.
- Pornire: leavePage trimite `mx-site-leave` {href} înainte de stingerea paginii → SiteTabs rulează șarpele (și la swipe). `nav[data-snaking]` ascunde U-ul real (path[data-u]) până când e pe tab-ul nou; useTabSlide(plain) nu mai adaugă nimic dacă a rulat șarpele (data-snaked).
- Toate tab-urile `font-bold` (cele două straturi au aceeași lățime; era bold doar cel ales).
- Verificat (încetinit 40×, What we do → Explore math): la ~55 % What we do pe jumătate roșu, la ~90 % alb; Explore math verde de la ~20 %; la sfârșit U-ul real verde, data-snaking șters. tsc + eslint 0.

### Iterația 611 — iconițe rotunde în fața linkurilor de sub Sign in (Julian: varianta B, inelul aproape invizibil)
- Nou `components/site/LinkIcon.tsx` `<LinkIcon kind="user" | "key" | "shield" />`: buton rotund 22px, închis, bombat (gradient radial, lumină sus-stânga, umbră dedesubt), inel 0.5px în culoarea lui la 22 % (aproape invizibil), simbolul SVG colorat cu o strălucire mică: Forgot your username? (omuleț cu „?”, cyan), Forgot your password? (cheie, chihlimbar), Privacy note (scut cu bifă, verde). Desenate de noi (nicio bibliotecă).
- app/(site)/page.tsx: pus în cele 3 SiteLink. site.css: `.site-link:has(> [data-link-icon])` — inline-flex, sublinierea de la hover doar sub cuvinte (de la 30px).
- Verificat 390×844: cele 3 iconițe aliniate cu textul. tsc + eslint 0.

### Iterația 612 — iconițele linkurilor fără inel (Julian)
- LinkIcon.tsx: scos inelul (border 0.5px) — rămân doar butonul rotund bombat, lumina, umbra și simbolul colorat. Verificat 390×844 (border 0px).

### Iterația 613 — linkurile cu iconiță: text mai mare, iconițe +15 %, legate de mărimea textului (Julian)
- site.css: `.site-link:has(> [data-link-icon])` font-size 0.9rem (era 0.8rem); sublinierea de la 2.3em. LinkIcon.tsx în em: butonul 1.75em (25.2px, era 22 → +15 %), simbolul 1.1em (15.8px, era 14), distanța 0.55em — cresc / scad cu textul. „Don’t have an account? Click here” neschimbat.
- Verificat 390×844: font 14.4px, iconița 25.2px, simbolul 15.8px. tsc + eslint 0.

### Iterația 614 — „Don’t have an account? Click here” cât linkurile de sub el (Julian)
- app/(site)/page.tsx: rândul la 0.9rem (era 0.8rem), „?” la 0.22em de „account”, „Click here” la 0.4em în plus după „?”. fields.tsx: SiteLink primește `className` (aici `ml-[0.4em] text-[0.9rem]!`).
- Verificat 390×844: 14.4px rândul și linkul, marginea 5.76px. tsc + eslint 0.

### Iterația 615 — reîncărcată pe un tab al site-ului, pagina pornește de la Home (Julian)
- SiteShell: la prima afișare a cadrului site-ului în document (`openedOnce`, la nivel de modul), dacă pagina e What we do / Explore math / Contact us și chiar ea e adresa cu care s-a încărcat documentul (PerformanceNavigationTiming.name — refresh sau deschisă direct) → `<main>` ascuns și `router.replace('/')`. Mutările din site (tab, swipe) și venirea din aplicație nu sunt atinse. Sign up / Forgot / Privacy rămân unde sunt (nu sunt tab-uri).
- Verificat: /contact deschis → „/”; apoi click Explore math → rămâne; refresh pe /explore-math (type reload) → „/”. tsc + eslint 0.

### Iterația 616 — swipe peste capăt (Contact → Home, Home → Contact): șarpele iese pe un capăt și intră pe celălalt (Julian)
- Era: de la Contact „înainte” la Home șarpele mergea înapoi peste toate tab-urile, ca un click.
- tabSnake `runTabSnake(…, wrap)`: 1 = de la ultimul la primul (swipe spre stânga, înainte): conturul vechi se retrage spre capătul din dreapta al liniei și dispare, cel nou crește din capătul din stânga peste Home (vechiul 0–70 %, noul 25–100 %); −1 invers (Home → Contact, swipe spre dreapta). Cuvintele ca înainte.
- leavePage trimite și `dir` în `mx-site-leave`; SiteTabs: wrap = dir < 0 (înainte) și to < from → 1; dir > 0 și to > from → −1; click pe tab: niciodată wrap.
- Verificat pe 390×844, încetinit 30× (cadre). tsc + eslint 0.

### Iterația 617 — paginile What we do / Explore math / Contact us: iconițe opace, texte puțin metalice, formularul ca un card (Julian, după machetă)
- site.css `.site-icon`: plăcuță plină în culoarea paginii (gradient radial pe #0c1318, 58 % → 24 %), lumină sus, umbră jos, simbolul mai deschis (35 % culoare + alb) cu umbră mică. Se vede pe What we do și Contact us.
- `.site-tile-text` (nou): textele din carduri cu gradient metalic deschis (#e3e8ec → #c3cad1 → #d6dce1) și umbră fină — What we do și Explore math (înlocuiește text-zinc-400). Subtitlurile paginilor neschimbate (întrebat).
- Contact us: formularul `site-card site-form-tile` + `--c`: fără bordura portocalie, aspectul cardurilor din stânga (.site-tile), iar la hover aceeași ridicare / margine / strălucire.
- Verificat după reîncărcare pe cele 3 pagini (stilurile aplicate, macheta scoasă). tsc + eslint 0.

### Iterația 618 — după refresh pe un tab, Home apărea gol (Julian, desktop și telefon)
- Cauza (it. 615): la încărcarea pe What we do / Explore math / Contact us, `<main data-site-main>` era ascuns (opacity 0) înainte de router.replace('/'). Cele două `<main>` din SiteShell (pagină plină / Home) sunt pentru React același element (același loc, același tag) → rămânea ascuns și pe Home; al doilea refresh nu mai trecea prin redirect, de aceea apărea. Nu era cache.
- SiteShell: `hidAt` ține elementul ascuns; un useLayoutEffect pe `tab` îl face din nou vizibil când Home e acolo.
- Verificat: refresh pe /contact → „/”, main opacity 1, cardul Sign in vizibil. tsc + eslint 0.

### Iterația 619 — operația nouă „Slope & Lines” (y = mx + b, clasa a 7-a), în spiritul celorlalte (Julian, 23:26 / 23:35)
- `MathOp` + 'lines'; registry: categoria nouă 'algebra', `{ id: 'lines', label: 'Slope & Lines', icon: 'y', color: '#a78bfa', framed }`, `blocked` dacă m = 0; Records din useProblem (digitCounts/decimalCounts/numberTypes), tours NAMES.
- N1 = panta m, N2 = b: aceleași Digit (rotițe, hover ±) și OperandDrum ca la înmulțire; tamburii până la 2 cifre (MathExplorer drums `max: activeOp === 'lines' ? 2 : 12`, etichete „m Digits” / „b Digits”); m de o cifră nu e niciodată 0 (useProblem regenerate).
- Nou `components/operations/lines/LinesBoard.tsx`: m, b, ecuația colorată; grafic 20 × 20 (pasul lui y „frumos” 1/2/5/10… ca să încapă b + 3m), săgeți la capetele axelor, x / y dincolo de săgeți (nu peste gradații); linii drepte, ușor gravate (o linie neagră 0.8 px dedesubt), fără umbră/glow; „b = …” pe axa y (gradațiile din jur se ascund).
- Explain to Me: ecuația → b (punctul pe axa y) → m (1 la dreapta, m în sus) → 3 trepte → dreapta prin trepte → verificare la x = 2 → „Done!”.
- ActionButtons: prop `violet` — Explain to Me violet (#a78bfa → #6d28d9) în Slope & Lines.
- Fără Lessons/Testing deocamdată: ModeToggle dezactivat pe 'lines'; din Testing/Lessons tab-ul Lines duce la Learning. Decimal / Natural ± ascunse (ControlsColumn).
- Verificat în browser: 4x + 3 și 33x + 19 (pas y 10), până la capăt; telefon 390×844. tsc 0, eslint 0 erori (17 avertismente vechi). Nu e comis.

### Iterația 620 — Slope & Lines: tamburii sunt m și b, graficul 30 × 30 (Julian, după macheta 2 — artifact 45c5f4d9)
- Fără plăcuțele de cifre: m și b se pun direct pe tamburii adevărați (CountDrum prin DrumLayer), „m =” / „b =” în față (aceeași lățime, tamburii unul sub altul). `DigitDrumsValue.range?` (OperandDrum): m 1 … 30, b 0 … 30; useProblem `setLineValue`, `LINE_RANGE`, `asNumber`; regenerate pe 'lines': m 1 … 5, b 0 … 15. MathExplorer drums: value = numberValue(num1/num2), set = setLineValue pe 'lines'.
- Rândul m coboară pe linia lui Step delay (sub How to use): LinesBoard măsoară `[aria-label^="Step delay:"]` → `lift` (marginTop), vârful săgeții y la nivelul tamburului m (doar md+; pe telefon graficul sub).
- Graficul: 30 × 30, numere la fiecare linie (1 … 30), albe 14px bold; celulă 25.2px la mărime plină (scalat cu k = 0.45 … 1 după loc); axele continuă de 2× mai mult după 30 până la săgeți, x / y 24px după săgeți; linii crisp (shape-rendering crispEdges pe grilă/axe), fără umbră/gravură; punctate „5 4”.
- Etichetele (1, m, coordonatele) — `plan(m, b)`: tot ce se va desena e obstacol (axele + numerele lor, segmente, puncte, alte etichete) → fiecare etichetă își alege primul loc liber din 18 poziții. „b = …” în locul numărului de pe axa y (vecinii la 25%).
- Verificat: 1024×768 — tamburul m pe linia Step delay, vârful y la nivelul lui; 5x + 13 până la verificare, etichetele libere. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 621 — Slope & Lines: tamburi +3px, Explain to Me albastru ca peste tot, ecuația cu cifre și litere egale, 40 × 40 (Julian)
- Tamburii m / b cu 3px mai lați (cifra din stânga a unui număr de 2 cifre nu mai atinge marginea): `CountDrum extraW`, `DigitDrumsValue.extraW` (OperandDrum: și locul lui e mai lat); MathExplorer îl dă doar pe 'lines'.
- Telefon / tabletă: același DrumLayer ca la adunare — tamburul atins crește la 150%, atingerea în afară îl readuce, Explain to Me se reactivează (verificat 390×844).
- Explain to Me: înapoi la albastrul comun (scos `violet` / EXPLAIN_VIOLET din ActionButtons și MathExplorer).
- Ecuația: font sans cu cifre „lining” (Georgia are cifre old-style: 3 și 4 coboară, 1 e mic), y și x în serif italic la 1.42em (`Var`), cât cifrele; „b = …” din grafic tot sans.
- Graficul 40 × 40 (numere 1 … 40), m 1 … 40, b 0 … 40 (LINE_RANGE); New Numbers: m 1 … 5, b 0 … 20. Scara k = 0.25 … 1, locul limitat și la lățimea ecranului (pe telefon zona plăcii e mai lată decât ecranul).
- tsc 0, eslint 0 erori. Nu e comis.

### Iterația 622 — Slope & Lines: graficul fix pe desktop, desenul după cuvinte, tamburi +5px la stânga, ecuația cât m / b (Julian)
- Desktop (hover + pointer fin, md+): mărimea graficului o dă fereastra (`k = (innerWidth − 860) / W`, `(innerHeight − 190) / H`, 0.35 … 1; loc ținut pentru fereastra de pași deschisă), nu mai crește / scade când se deschide / închide fereastra de pași (verificat: aceeași poziție și lățime). Telefon / tabletă: după loc, ca înainte.
- Explicația: fiecare propoziție întâi spusă (explainSpoken, fără voce 1.6 s de citit) + 350 ms, apoi desenul ei (DRAW_MS 900 + 600 ms pauză). Treapta 1 în trei: „Right 1.” → linia galbenă, „Up m.” → urcarea + punctul, „We are at (1, y).”; treptele 2–3: „Again: right 1, up m.” → ambele pe rând.
- Tamburii m / b: 5px mai lați (extraW 5), spațiul în stânga cifrei: `DigitDrum textShift` mută zona numărului la dreapta cu atât (CountDrum îl dă din extraW).
- Ecuația: 1.34rem (literele y / x 1.42em = 1.9rem, cât „m” și „b”).
- tsc 0, eslint 0 erori. Nu e comis.

### Iterația 623 — Slope & Lines: 37 × 37, fără scroll pe desktop (Julian: „nu e loc”, zona plăcii derula)
- N = 37 (numere 1 … 37), LINE_RANGE m 1 … 37, b 0 … 37.
- Desktop: k ține cont și de înălțime — locul de sub rândul m până la fundul `.steps-scroll` (minus lift, padding) — deci zona plăcii nu mai derulează (verificat 1024×768: scrollHeight = clientHeight 610, scrollWidth = clientWidth). Lățimea: tot (innerWidth − 860) / W, minim 0.3. Lift calculat înainte de k.
- tsc 0, eslint 0 erori. Nu e comis.

### Iterația 624 — Slope & Lines: zona plăcii nu mai derulează deloc pe desktop, b mai jos (Julian)
- LinesBoard pune `overflow: hidden` pe `.steps-scroll` cât e montat pe desktop (scos la demontare / pe telefon); graficul e oricum dimensionat să încapă (it. 623).
- Rândul b `mt-2`: distanța dintre tamburii m și b dublată (8 → 16px); ecuația coboară cu el.
- Verificat 1440×900: înainte și în timpul explicației scrollHeight = clientHeight (742), scrollWidth = clientWidth; graficul nu se mișcă la deschiderea ferestrei de pași. Problemă deschisă: fereastra de pași deschisă (~570px la 1440) acoperă / taie partea dreaptă a graficului — întrebat Julian ce preferă.
- tsc 0, eslint 0 erori. Nu e comis.

### Iterația 625 — Slope & Lines: 40 × 40 din nou, totul 20px mai sus, etichete +10%, Pause / Prev / Next sus (Julian)
- N = 40, m 1 … 40, b 0 … 40. Etichetele: coordonatele 12.5 → 13.75px, „1” / m 13 → 14.3px (tot cu locul liber din plan()).
- ControlsColumn: pe 'lines' (nu land) coloana e cu `LINES_UP = 20`px mai sus (Step delay + butoanele); m / b și graficul o urmează (lift măsurat după Step delay). Fără scroll (1440×900: 742 = 742).
- PlayerBar `top` (doar 'lines', md+): după explicație Pause / Prev / Next sus — centrat sub [data-user] (julian), mijlocul pe mijlocul lui How to use ([data-howto]); poziția măsurată la montare, după 600 ms și la resize. Celelalte operații: tot jos.
- Verificat 1440×900 până la „Done!”: bara sus sub „julian”, pe linia lui How to use. tsc 0, eslint 0 erori. Nu e comis.

### Iterația 626 — Slope & Lines: aliniere exactă, Pause / Prev / Next sub J, modul „Read graph” (Julian)
- Aliniere: mijlocul tamburului m pe mijlocul tamburului Step delay (cutia lui exterioară; tamburul real e desenat mai mare decât locul de 40px — corectat cu `grow`), vârful săgeții y pe marginea de sus a tamburului Step delay (`tip`). Re-măsurat la 100 ms timp de 2 s (coloana încă intră). Verificat 1440×900: mijloace 184.5 / 184.3, vârf 164.5 = 164.5.
- PlayerBar `top`: marginea stângă pe cercul J ([data-user-ring]), mijlocul pe mijlocul lui How to use; bara fixă stă într-un panou mutat → decalajul citit din locul desenat și scăzut; re-măsurat la 300 ms. Verificat: 516.2 / 516, 116 / 115.5.
- Mod nou: comutator „Draw line | Read graph” sub ecuație (useProblem `lineMode` / `chooseLineMode`; BoardContext `lineMode`, `onLineMode`; cheia plăcii include modul; în Read tamburii nu se arată — DigitDrums parts [] — m și b sunt cutii cu „?”). planRead: b la intersecția cu axa y, două puncte pe colțuri (x1 = 1 dacă se poate, run 4 … 1), run (galben) și rise (cyan) cu etichete, m = rise ÷ run, ecuația, apoi y pentru un x (x2 + 4 … ) citit pe grafic (punctat). Fiecare propoziție întâi spusă, apoi desenul ei.
- tsc 0, eslint 0 erori. Nu e comis.
