# STANDARDELE AȘEZĂRII — spațiul, butoanele, mișcările, pe fiecare ecran

**PERMANENT (Julian, 29 Dec 2026): nucleul aplicației. NU se șterge, NU se mută în history.** Se citește ÎNAINTE de orice pagină, fereastră sau buton nou: cifrele de aici sunt
măsurate în aplicație și alese de Julian, nu se mai caută de la zero.
Cum se folosește: se pornește de aici, se construiește direct pe aceste valori, apoi se verifică DOAR ce e nou (încape? se suprapune? se rotește?). Standardele scutesc căutarea, nu verificarea.
**Codul e adevărul.** Dacă o cifră de aici nu se mai potrivește cu codul, se corectează aici în același commit. O regulă nouă de așezare a lui Julian intră aici, nu doar în Journal.
Cum se măsoară din nou: `claude-tools/measure-layout.js`, lipit în consola paginii (Learning, Lessons sau Testing, în repaus). Măsurat la it. 1168; toate cifrele sunt px CSS.

## 1. Ecranele: cinci feluri, atât
| Fel | Când (`app/globals.css`) | Mărimi de probă | Ce are special |
|---|---|---|---|
| Telefon în picioare | `up`: sub 48rem lățime, portret | 320×568, **375×553 (iPhone SE)**, 360×640, 390×664, 412×780, 430×800 | cuvinte fără iconițe pe Explain / New / Stop; pagina derulează |
| Telefon culcat | `side`; `land` de la 48rem lățime; `low` de la 35rem (doar lecțiile și Show me how) | 568×320, 667×375, 844×390, 932×430 | totul pe cel mult două rânduri; iconițe + cuvinte |
| Tabletă în picioare | `desk`, mai înaltă decât lată | 768×1024, 820×1180 (744×1133 = telefon în picioare!) | figura pe toată lățimea, rândurile sub ea |
| Tabletă culcată | `desk` | 1024×768, 1180×820 | de la ~1180 rândul de butoane urcă lângă comutator |
| Calculator | `desk` | 1280×720, 1440×810, 1920×970, **al lui Julian: 2056×1203, rădăcina 22 px, literă minimă 18 px** | înălțimea e fixă, derulează tabla |
- Un telefon ținut în picioare e telefon în picioare ORICÂT de scund (it. 1170; la fel în Testing, R30): se judecă după cum e ținut, nu după înălțimea care rămâne pentru tablă.
- `phone` = tot ce nu e `desk` (sub 48rem lățime SAU sub 37,5rem înălțime). În cod: `components/math/media.ts`. Praguri noi NU se inventează.
- Înălțimile de probă sunt cu barele browserului scăzute: pe un telefon adevărat ai mai puțin decât scrie în fișa lui.
- Distanțele se scriu în rem (la Julian 1 px de-al nostru = 1,375 px). Fiecare ecran se verifică și ROTIT în mijlocul lucrului.

## 2. Distanțele: un singur loc, `app/css/keys-rows.css`
| Variabila | Ce e | Telefon | Tabletă, calculator | La Julian (22 px) |
|---|---|---|---|---|
| `--k-gap` | între două butoane din același rând, pe orizontală și pe verticală | 8 | 12 | 16,5 |
| `--k-layer` | între două rânduri (straturi) | 12 | 16 | 22 |
| `--k-exercise` | înainte de exercițiu | 20 | 24 | 33 |
| `--k-group` | între butoanele aceleiași familii, în rama lor | 3 | 3 | 3 |
| `--k-label` | un cuvânt și câmpul lui | 8 | 8 | 11 |
| `--k-pick` | înălțimea alegerilor materiei, cu rama | 38 | 38 | 52 |
Nu încape? Se schimbă AȘEZAREA, niciodată distanța: întâi pleacă iconița de lângă cuvânt, apoi rămâne doar semnul cunoscut (stop, pauză, înapoi), apoi butonul trece pe rândul următor. Explain to Me și New Numbers își păstrează mereu cuvintele.

## 3. Learning: straturile, mereu în ordinea asta
(a) numele, sus în dreapta clasa · utilizatorul · Log out · busola — (b) Learning · Lessons · Testing + How to use — (c) Explain to Me · New Numbers · Stop în rama lor, Step delay, Back — (d) alegerile materiei — (e) exercițiul.
**Marginile.** Stânga: 11 px pe telefon, 15–21 pe tabletă și calculator (25 la Julian); numele, comutatorul, rama și Step delay încep toate acolo. Dreapta, telefon în picioare: **O SINGURĂ LINIE, la 11 px de marginea ecranului** (it. 1168): clasa / Log out / busola, How to use, rama Explain · New · Stop și Back se termină toate pe ea. Telefon culcat și tabletă: cele de sus se termină unde se termină Back; How to use rămâne lângă comutator. Cod: `useHeaderLayout.ts` (`align`), `ControlsRows.tsx`, R2.
| Ecran | (b) comutator y · h | (c) rama y · h | Step delay y | Back | Exercițiul începe la y | Lățimea zonei lui |
|---|---|---|---|---|---|---|
| Telefon în picioare | 43–52 · 34 | 89–98 · 44, cât ecranul − 22 | 141–150 | pe rândul lui Step delay, la dreapta, 87×32 | ~190–200 | ecranul − 18 |
| Telefon culcat 667 | 21 (nume lung: 63) · 34 | 67 (109) · 48, lată 340 | pe rândul ramei | același rând, la dreapta | ~127 (201) | 638 |
| Telefon culcat 844, 932 | 13 · 34 | 59 · 48, lată 340 | același rând | același rând | ~111–119 | ecranul − 19 |
| Tabletă în picioare | 101 · 34 | 150 · 52, lată 432 | același rând | același rând, la margine, 97×36 | ~174–195 (cu Draw it, Back trece jos: 239) | ecranul − 30 |
| Tabletă 1024 | 101 · 34 | 150 · 52 | același rând | același rând, la margine | ~174–195 | 992 |
| De la 1180–1280 | 101 · 34 | **91, lângă comutator** · 52 | același rând | lângă Step delay | ~116–136 | ecranul − 35, cu card − 15 |
| Al lui Julian | 114 · 46 | 101 · 71, lată 592 | același rând | 133×48 | ~153–172 | 2006–2033 |
- Tabla înmulțirii (Multiplication; calculator, tabletă; it. 1187, R32): acasă la 30 px sub linia de sub numere, pe marginea stângă, lată cât comutatorul + 13 %; la Explain to Me un pătrat de la marginea lui Step delay la marginea lui Back, la nivelul numerelor.
- „Draw it” / „Write it” (clasa 1): același loc, pe rândul lui Step delay, înaintea lui Back. Systems le are pe AMÂNDOUĂ (it. 1216, `data-two-keys`): 8 px între ele; în picioare, sub 56 rem, sunt „Draw”, „Write” (5–6 px între ele), iar sub 24 rem și la 48–56 rem dispare și cuvântul „Step delay”: Back rămâne mereu pe rând (măsurat 320 … 1440).
- **Butoanele nu se micșorează când apare ceva lângă ele (Julian, it. 1232).** N1 / N2 Decimals (la Decimal): telefon în picioare pe rândul LOR, sub Whole | Decimal și Natural | +/− (jumătate și jumătate, 38 + 8 px, se deschide în 0,6 s); în rest pe rândul comutatoarelor. Sub 22 rem „Draw it” e doar „Draw” și pe rând sunt 5 px între butoane: Back rămâne pe rând.
- Nume foarte lung pe telefon în picioare (ar rămâne sub 68 % din mărimea lui): lângă el rămâne doar clasa (`data-tight`).
- Balonul, sub 22 rem: Pause 4,3 rem, Say it again 6,1, Stop 4. Autoplay | Step by step: 12,5 rem, culcat 12.
- „Take it apart” (Volume, it. 1202): albastră, prima pe rândul cu „Back to the start”; pe telefon și pe tableta culcată singură pe rândul ei, chiar sub figură. Nu stă peste figură, taburi sau baze.
- „Put it back together” (it. 1204): nu lângă ✕; marginea lui dreaptă = marginea stângă a primului cartonaș; pe telefon în picioare jos la mijloc (0,65rem de la margine).
Deci rămân pentru exercițiu, fără derulare: ~345–365 px din 568 la cel mai mic telefon, ~460–475 din 664 la 390, ~580–590 din 780 la 412; culcat ~270–280 din 390; tabletă în picioare 750–815 (768) și 950–970 (820); tabletă culcată 530–660; laptop 1280×720 ~565; la Julian ~990–1015.
Lățimi care încap la limită: rama cu cei trei cere 298 px doar cu cuvinte și ~340 cu iconițe; la 320 px How to use scrie doar „How to”.

## 4. Lessons și Testing: rama
| Ecran | Rama x,y · lățime × înălțime | « Back to … » y · h | Cardul nivelului | Start test |
|---|---|---|---|---|
| 320×568 | 11,89 · 305×475 | 101 · 32 | 223×375 | 80×44 |
| 390×664 | 11,98 · 375×562 | 111 · 32 | 293×368 | 111×44 |
| 430×800 | 11,89 · 415×707 | 102 · 32 | 333×494 | 131×44 |
| 667×375 (Testing) | 19,124 · 644×247 | 137 · 32 | 525×137 | 93×36 |
| 667×375 (Lessons, it. 1233) | 4,67 · 659×304 | 80 · 32 | — | — |
| 844×390 | 4,59 · 836×327 | 72 · 32 | 733×193 | 118×40 |
| 768×1024 | 8,150 · 752×860 | 171 · 32 | 620×522 | 286×46 |
| 1024×768 | 9,150 · 1006×604 | 171 · 32 | 770×348 | 180×42 |
| 1280×720 | 10,150 · 1259×556 | 171 · 32 | 793×307 | 180×42 |
| 1920×970 | 14,161 · 1893×795 | 182 · 32 | 1218×441 | 180×42 |
| 2056×1203 (Julian) | 15,182 · 2025×1002 | 210 · 44 | 1288×605 | 247×57 |
- **Rama se vede întreagă, cu marginea de sus și colțurile rotunde** (it. 1243): 12 px sub Learning · Lessons · Testing, iar primul rând din ea la 12 px sub margine. Se ridică zona care o ține (`viewRef`), niciodată rama: zona taie ce iese din ea. Sub ultimele taste din ramă rămân cel puțin 80 % din distanța dintre taste (12 px pe telefon, 20 pe calculator).
- Rama: pe telefon 11 px la stânga, 4 la dreapta; pe tabletă și calculator 8–15 px de jur împrejur. Aceeași la toate materiile (`TestWindow.tsx`). Pe telefon, la cele cinci operații, testul acoperă tot ecranul, ca să fie loc de tastatură.
- **Lecția pe telefon culcat (`low`, it. 1233): figura sau calculul la stânga, cuvintele și tastele la dreapta; balonul nu stă niciodată peste figură și nici sub calcul.** Figura are 45 % din lățime (42 % sub 600 px). La Show me (+ − × ÷, Fractions) balonul are un singur vârf, spre stânga, la înălțimea lucrului despre care vorbește; Check și tabla înmulțirii sub el.
- Cardul: 67% din lățime pe calculator (cel puțin 49,5rem), `drum.ts` `build`; scara nivelurilor la dreapta lui: 38 px lată pe telefon, 45 pe tabletă și calculator. Totul despre el: R30.
- Testul Custom (it. 1244, 1249, R48): trei taburi (Made for you, Write your own, Options), fiecare cu foaia lui, toate trei în același loc și la fel de înalte: nimic nu se mișcă de la un tab la altul. Tot ce stă pe o foaie stă pe cele TREI coloane ale taburilor, exact cât tabul de deasupra. Cele șase butoane de la Answers, Shown, Order sunt la fel de late, pe orice ecran, iar cuvântul « Time » nu se scrie nicăieri (it. 1245). Pe tabletă, laptop și desktop două ferestre egale, până jos; sub ele un singur rând: Start test, Save, New test, Exit, la 13 px de marginea ramei (15 pe telefon), cât fereastra din stânga (sub 1280 px lățime, cât amândouă). Pe telefon ferestrele stau una sub alta, butoanele două câte două; pe telefonul culcat, fereastra are două jumătăți. Piciorul scutului Custom e cât al celorlalte (`--fh`); la materiile fără opțiuni pe scut are doar cele două butoane (it. 1250). Cu mai mult de șase feluri de întrebări: trei rânduri, mai scunde, pe aceleași trei coloane. La Money & Time (it. 1251) stau două butoane, Money | Clocks, unde sunt la celelalte Digits | By hand; monedele au trei taste pe rând, pe aceleași coloane, iar cutia lor e cât două coloane. La fracții (it. 1252) stau acolo Add | Take away, iar fiecare fracție (cifra de sus, linia, cifra de jos) stă pe coloana ei. La clasa a 4-a (it. 1253) la fel: Equal | Compare la Equal fractions, Read it | Use it la Tenths & hundredths. Semnele (=, or, +) nu ating niciodată cutiile sau liniile: cel puțin 6 px (la zecimale, cu patru semne într-o cutie, cel puțin 3,5 px). La clasa a 5-a (it. 1254): trei părți pe cele trei coloane, Add | Take away | Multiply; la zecimale tasta 0 și punctul împart prima coloană a ultimului rând, iar punctul din cutie e doar un punct, fără plăcuță. De la clasa a 6-a în sus (it. 1255) atelierul are metale noi: cifrele de oțel, ? și semnele de cupru, tasta de ștergere de grafit; ce e ales rămâne turcoaz. Cuvintele dintre cutii (% of, out of, and) sunt mai mici decât semnele și nu ating cutiile. Patru părți (Plus | Minus | Times | Divide) împart lățimea taburilor în patru. Rândul de sub cutii are cel mult 28 de litere.
- **Nimic singur pe ultimul rând** (it. 1256, Julian: „textele să nu fie pe două rânduri, numai cu un singur cuvânt pe celălalt”): cuvintele unei întrebări se împart egal pe rândurile lor (`text-wrap: balance`); patru răspunsuri de ales stau patru pe un rând sau două câte două, niciodată trei și unul. Pe telefon lista goală e la fel de înaltă ca lista cu o întrebare (9,4rem în picioare, 8,4 culcat): tastele de sub ea nu sar.
- **Ferestrele de dialog** (it. 1244): Yes / No (și Cancel / Export PDF) stau în colțul din dreapta jos, la aceeași distanță de dreapta și de jos: 24 px pe tabletă și calculator, 16 pe telefonul în picioare.
- Stop test stă sus, lângă Learning · Lessons · Testing. « Back to Testing » / « Back to Lessons » e mereu primul lucru din ramă, stânga sus.

## 5. Tablele cu figură (materiile noi)
Se fac pe `boardShell.tsx`, niciodată de la zero (R21, R23). Fereastra pe calculator: 5 px la stânga, la dreapta și jos (`fullWindow.ts` `EDGE`, R29). Figura: telefon în picioare până în marginile cardului, cel mult 46% din ecran; tabletă în picioare cel mult 50% din zonă, 760 px; calculator cel mult 820 px, cu rândurile la dreapta ei. Pe telefon și pe tableta în picioare rândurile stau SUB figură, iar figura rămâne pe ecran când se derulează (R17). O figură care se rotește iese cel mult 12 px din locul ei (R27).

**O fereastră peste exercițiu (Write it, Draw it, « Take it apart ») nu acoperă niciodată rândul de butoane al paginii pe calculator:** începe la 10–11 px sub `[data-rows]` (it. 1176). Pe telefon, și Write it pe tabletă, ocupă tot ecranul. Atunci merge până la marginea ecranului (1 px sau zona sigură), cu curba paginii (15 px) și fără rama paginii în jur, ca ✕ să stea încastrat în colț (it. 1177).

## 6. Butoanele: forma spune ce face
| Fel | Formă | Înălțime | Unde |
|---|---|---|---|
| FACE ceva (Check, Start, Explain, Next, Yes) | teșit, umbră, se apasă 2 px | 36 (`--kh` 2,25rem); rama Explain: 34, pe telefon 30 | `ui/keys.css` `.mxk` |
| ALEGE și rămâne (tab, nivel, caz) | rotunjit, ridicat; cel ales aprins și apăsat | 34 (`.mxq`) | `ui/keys.css` |
| ALEGERE din două | un comutator pe o șină, butonul alunecă, AMÂNDOUĂ cuvintele se văd | 34–38 | `reel/ReelOption.tsx`, `ModeToggle.tsx` |
| Închide o fereastră | ✕ în colțul ei, pe curba ei, niciodată înăuntru | colțul | `ui/CloseX.tsx` |
| Cheia mare a unei ferestre pentru cei mici (steaua, OK din Write it) | placă de metal periat în colțul de jos, pe curba ferestrei, sub ✕; în relief: buza de 4 px înăuntru, apăsată 2 px, sub mouse 0,76 (it. 1178); toate tastele de jos au aceeași înălțime, și « Step by step » (it. 1193); semnele alb curat, linia 2 px (it. 1195); cât se explică, steluța e Stop, roșie, la aceeași mărime (it. 1206) | 40 calculator (22 px: 55), 44 la deget; culcat 48, pe coloana din dreapta (it. 1176) | `write/write.css` `.wr-metal` |
| O sumă adusă pe o linie (Write it) | la mijlocul foii, cifrele cât de mari încap, cel puțin 56 px (sau 0,27 din înălțimea foii), cel mult 118 px (sau 0,42); dacă nu încape, rezultatul pe rândul următor, aliniat la dreapta (it. 1205) | 56–118 px | `write/pad.ts` `room`, `write/neat.ts` `inLine` |
| Bara unei foi pe care se scrie (Write it) | aceeași tijă ca pe cardurile din Testing, pe marginea foii, în culoarea materiei; apare doar când scrisul e mai lung decât foaia (it. 1185) | 60 lungime, 1rem față de colțuri | `write/paperBar.ts` |
| Cartonașe de ales (o cifră) | mari, câte o culoare mată fiecare, se aprind când sunt spuse | cel mult 104 × 92 și 16% din ecran (it. 1176) | `.wr-card` |
| Back | ca o plăcuță metalică, săgeată + cuvânt | 32 telefon, 36 rest | `BoardBack.tsx` |
- Start / înainte = verde; Back, Next, Show me how = albastru; Stop = roșu; roșul pentru greșit. Nivelurile: #4ade80, #38bdf8, #a78bfa, #fbbf24.
- Cuvintele: 40% din înălțimea butonului; iconița 1,18 × cuvintele. Un buton care nu are ce face e STINS (opacitate 0,42), nu ascuns, dacă dispariția lui ar muta vecinii.
- Nimic nu se mută sub mouse la o apăsare; un buton care își schimbă cuvântul își păstrează lățimea (`Steady`).
- Pentru deget: ținta de 30 px înălțime e cea mai mică folosită, doar în rama de pe telefon; orice buton nou, de la 32 în sus.

## 7. Mișcările
| Ce | Cât | Cum | Unde |
|---|---|---|---|
| Learning ↔ Lessons ↔ Testing, cea veche pleacă | 240 ms | se stinge | `modeWay.ts` |
| Learning intră | 1,1 s | părțile din laturile lor, 2,5rem | `coming-in.css` |
| Rama Lessons / Testing intră | 1,8 / 1,5 s | crește / din dreapta, stânga, sus, jos, la întâmplare | `lessons.css` |
| De la o fereastră la alta ÎN Testing | 320 ms + 1,5 s (Start: 1 s; pe tactil pe loc) | se retrage, apoi din dreapta, stânga sau jos | `windowSwap.ts` |
| Altă materie | 1,6 s | tabla de sus, numele din lateral | `coming-in.css` |
| Cardul întors | 0,95 s | opt feluri, la întâmplare | `turnCard.ts` |
| Comutatorul | 0,5 s | butonul alunecă | `dock.css` |
| Culoarea cifrelor timerului | 0,35 s | o singură trecere | `dock.css` |
- Curbe: `cubic-bezier(0.45, 0, 0.25, 1)` pentru ferestre și alunecări lungi, `cubic-bezier(0.22, 1, 0.36, 1)` pentru ce intră și se așază.
- Întâi pleacă ce e, apoi intră ce vine; niciodată două mișcări care se bat. La întâmplare, dar niciodată la fel de două ori la rând.
- Animate doar `transform`, `translate`, `opacity`, `fill`. Fără filtre, blur sau clip-path animate (R1, R14: sclipiri pe telefon). `prefers-reduced-motion` = pe loc.

## 8. Gesturile, la fel peste tot
Tot ce se trage cu mouse-ul merge și cu degetul, și cu două degete pe trackpad (`onePush.ts`: un gest = un pas). Axa se alege la primii 5 px. O derulare e a lucrului care are ce derula sub ea; la capăt se oprește, nu pornește altceva (R30, spatele cardului). Bara de derulare a paginii: una singură, 12 px lată, 125 px lungă, cel mult 15,4% din ecran (`PageScrollHint.tsx`, R15).

## 9. O pagină sau o fereastră nouă: pașii
1. Ecranul din §1, locul din §3 sau §4: ce rămâne pentru exercițiu e deja scris acolo. Se desenează de la telefonul de 320 px în sus.
2. Piesele gata făcute: `ControlsRows`, `BoardShell`, `TestWindow`, `.mxk` / `.mxq`, `ReelOption`, `CloseX`, `swapWindow`. Distanțele numai din `--k-…`.
3. Se verifică pe 320, 375×553, 390, 430, 667 culcat, 844 culcat, 768, 1024, 1280 și ecranul lui Julian; rotit în mijlocul lucrului; cu vocea pornită și oprită.
4. Se arată lui Julian ca poză înainte de commit. O cifră nouă care devine regulă se scrie aici.
