

### Iterația 638 — comutatorul „Bigger numbers” refăcut (Julian)
- BigSwitch (components/ui/BigSwitch.tsx) + .mx-big* (app/globals.css): butonul e acum o grilă pe două coloane, ca Draw line | Read graph. Tasta 3D (`.mx-big-key`), mai mare (pista 54×28, butonul rotund 24px), stă doar în jumătatea stângă, sub Draw line. Textul „Bigger numbers” (`.mx-big-txt`, 11,5px; 11px pe compact, pe două rânduri) e în dreapta, cu marginea stângă exact sub „Read graph” (măsurat: 115,8 față de 116 pe desktop).
- Oprit: textul gri (#6b7280). Pornit: textul violet #8b5cf6, culoarea pistei (pista e acum #5b21b6 → #8b5cf6), cu o strălucire discretă.
- Pe mobil (și cu mouse-ul) butonul rotund se poate glisa: urmărește degetul și, la eliberare, se așază pe partea mai apropiată. O atingere îl comută ca înainte; click-ul de după glisare e ignorat. `touch-action: pan-y`.
- Verificat: telefon 390×844 (glisare pornit, atingere oprit, aliniere) și desktop 1440×900 (aliniere). tsc 0. Nu e comis.
