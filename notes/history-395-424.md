

### Iterația 651 — Draw line: plăcuța „Formula y = mx + b”, m / b deasupra coeficienților, lupa pe telefon (Julian, macheta 929f7d80)
- components/ui/FormulaChip.tsx (nou) + `.mx-formula*` (globals.css): o plăcuță „FORMULA y = mx + b” (m cyan, b roz), de 30px înălțime, la fel de lată ca Draw line | Read graph, așezată sub el doar în Draw line. Pe desktop e în MathExplorer (`.mx-lines-desk-only`, unde stă Bigger numbers în Read); pe ecranele compacte e în LinesBoard, sub comutator.
- Ecuația: componenta `Tag` scrie mic *m* deasupra pantei și *b* deasupra lui b, în culoarea fiecăruia, de îndată ce numerele apar (Draw: mereu; Read: după ce sunt găsite). Ecuația a coborât de la mt-3 la mt-5, ca să încapă literele.
- Explain to Me în Draw line pornește acum cu formula: „Every straight line has the formula y = mx + b.”, cu plăcuța aprinsă (`.mx-formula-lit` pe toate [data-formula-chip]). Urmează „Here m = … and b = …: we draw y = …”, apoi b, m și pașii, ca înainte.
- Lupa în Draw line apare doar pe telefon, în picioare sau orizontal: `zoomable = read || (compact && phoneNow)`, cu phoneNow = (max-width: 47.99rem), (max-height: 37.49rem). Tableta rămâne fără lupă. Traseul lupei: b pe axa y, fiecare pas (`stepBox(k)`), apoi tot graficul pentru dreaptă, verificare și final.
- Animația de schimbare a modului include și plăcuța Formula în Draw (sau Bigger numbers în Read).
- Verificat: desktop 1440×900 (plăcuța sub comutator, m / b deasupra numerelor); telefon 390×844 (lupa urmează pașii: viewBox -43,425,273,266 → … → tot graficul la verificare). tsc 0, eslint 0 erori.
