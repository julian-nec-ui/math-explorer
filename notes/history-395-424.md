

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
