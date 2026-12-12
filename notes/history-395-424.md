

### Iterația 640 — Read graph: x / y mai mari, plăcuța scrisă direct pe grafic, sub dreaptă, formula cu fracții (Julian)
- Literele x / y de la capetele axelor au acum mărimea cifrelor, puțin mai mari (`axisFs` = 17px pe ecran; în modul fără lupă 17/k). x stă deasupra capătului săgeții, y lângă vârful ei, ca să nu mai fie tăiate.
- Plăcuța nu mai are cadru: textul e scris direct pe grafic, cu un fundal abia vizibil (0,62) și umbră pentru lizibilitate, strâns pe conținut, mai mic (13…20px).
- Locul plăcuței e calculat la fiecare cadru al lupei:
  - A: în dreapta, imediat sub dreaptă, măsurat la marginea ei stângă. Dacă ajunge peste run / rise, coboară sub ele. Rămâne mereu deasupra cifrelor axei x și a bulei cu explicația (64px).
  - B: dacă la A nu e loc, merge sus-stânga, deasupra dreptei.
  - Mărimea plăcuței (pw / ph) e măsurată cu useLayoutEffect.
- Calculul pentru m are 3 rânduri: x₁, y₁ / x₂, y₂ / m = fracție = fracție cu numere = rezultat. Pe ultimul rând, formula, numerele și rezultatul apar pe rând (segmentele `rows: ReactNode[][]`, `n` le numără). Fracțiile sunt etajate, fără ÷.
- Lupa pentru m: mai puțin loc jos (2,2 diviziuni în loc de 2,8), puțin mai mult spre dreapta.
- Verificat pe desktop 1440×900 și pe telefon 390×844, tot fluxul: plăcuța nu acoperă punctele, run / rise sau bula. tsc 0, eslint 0 erori. Nu e comis.
- (după, Julian) Plăcuța fără niciun fundal: doar textul, direct pe grafic, cu o umbră fină de 1px sub litere.
- (după, Julian) Dacă nici A, nici B nu au loc (grafic foarte mic), plăcuța rămâne sub dreaptă / sub run–rise și se micșorează (transform scale, până la 55%) până încape. Nu mai stă peste nimic.
