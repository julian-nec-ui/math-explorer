

### Iterația 635 — Read graph: comutatorul 3D „Bigger numbers”, scări separate pe x / y, lupa peste tot (Julian, machetele f9dd5e65 + f4cf0149)
- useProblem: `bigNumbers` / `chooseBigNumbers` (regenerează linia Read); oprit: pante 1/4 … 3/4, 1, 2, 3, 4, 5, 6, 8, 10, b 1–30; pornit: 10, 12, 15, 20, b 20–40; niciodată aceeași linie de două ori la rând. BoardContext `bigNumbers` / `onBigNumbers` → LinesBoard `big` / `onBig`.
- `components/ui/BigSwitch.tsx` + `.mx-big…` (globals.css): tastă 3D cu pistă, buton rotund care alunecă (recul), LED; hover mai luminos, apăsat −3px; pornit violet. Desktop: în coloană sub Draw line | Read graph (mx-lines-desk-only, doar Read); COMPACT: în blocul plăcii, sub comutator (`mx-big-compact`).
- LinesBoard: `NX` / `NY` + `setScale` (X/Y pe același pătrat, fiecare axă scara ei); `readScale(m, b)`: x 10 (m ≥ 4) / 20 (m ≥ 1) / 40, y cel mai mic din 40, 60, 80, 100, 150, 200, 300 ≥ b + 0.8·m·x. planRead: run ≈ NX/10 (multiplu de q), xq în NX. Draw line: tot 40 × 40.
- Lupa pe toate ecranele la Read (zoomable = read); grila și numerele pe fiecare axă cu pas „nice” după px pe ecran (grilă ≥ 6px, numere ≥ ~2.2× fontul; la 100 și 50); axa x lipită jos (riglă) cât lupa e sus (z > 1.15); casetele lupei în unități de scară (NX/10, NY/10).
- Verificat 1440×900 (Bigger numbers ON: x 0…3 mărit, b = 26, rigla x jos) și 390×844 (comutatorul sub Read graph; x 0…20, y 0…60). tsc 0, eslint 0 erori.
