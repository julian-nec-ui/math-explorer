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
