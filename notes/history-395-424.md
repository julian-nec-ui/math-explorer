

### Iterația 637 — Read graph: plăcuța din colțul graficului, b și m „zboară” în formulă; punctele colorate (Julian, macheta 18fd7170)
- LinesBoard (Read graph, Explain to Me): după ce se găsește b, în colțul din dreapta-jos al graficului apare lin o plăcuță „b = N” (roz); „Let’s replace b in the formula.” → numărul zboară (arc WAAPI, `fly`) în locul lui b din ecuație, care „sare” (`pop`); plăcuța dispare. Ecuația și căsuța b se completează abia la aterizare (`landed`).
- Pentru m, plăcuța arată rând cu rând, fiecare odată cu propoziția lui: x₁ = …, y₁ = … / x₂ = …, y₂ = … / m = (y₂ − y₁) ÷ (x₂ − x₁) / m = (… − …) ÷ (… − …) = valoarea; apoi „Let’s replace m in the formula.” și valoarea (cyan) zboară în locul lui m. Fiecare calcul pe un singur rând (fără fracții etajate), rânduri aerisite.
- Culori: primul punct verde (#4ade80, C.p1), al doilea portocaliu (#fb923c, C.p2) — pe grafic (punct + etichetă), în plăcuță și în formulă (y₂/x₂ și numerele lor portocalii, y₁/x₁ verzi).
- Mărimea plăcuței urmează graficul: `pfs` = 13…22px (desktop 22, telefon ~16, landscape ~15). Lupa pentru m lasă colțul din dreapta-jos liber (punctele sus-stânga).
- `fly` se termină și cu un timer (1,5 s), ca explicația să nu se oprească dacă animația nu rulează (pagină în fundal).
- Verificat în browser: desktop 1440×900 (tot fluxul), telefon 390×844, landscape 844×390 (plăcuța încape). Tableta reală neverificată.
- tsc 0, eslint 0 erori (17 avertismente, ca înainte). Nu e comis.
