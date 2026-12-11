

### Iterația 629 — Slope & Lines pe telefon / tabletă: blocul de parametri sub butoane, graficul mai sus și mai mare (Julian)
- Era: alinierile și mărimea graficului scrise doar pentru desktop (pe telefon totul unul sub altul, m nealiniat; landscape: Step delay peste butoane, graficul tăiat; tabletă: grafic foarte mic).
- `COMPACT = (hover: none) and (pointer: coarse), (max-width: 47.99rem), (max-height: 37.49rem)` (ecran tactil sau fereastră îngustă / joasă = varianta `phone`). Pe COMPACT LinesBoard desenează: în stânga Step delay (propriul CountDrum, BoardContext `stepDelay` / `setStepDelay`) peste Draw line | Read graph (aceeași lățime, 10.5rem), în dreapta m (pe linia lui Step delay), b, ecuația; la 10px sub grupul Explain to Me (când e deasupra plăcii; în landscape, unde butoanele stau în stânga, primul rând la nivelul lor). Graficul sub bloc sau lângă el — unde iese mai mare (kSide / kBelow după locul real, și înălțimea).
- Coloana: `.mx-lines-desk-only` (globals.css, același media query) ascunde Step delay-ul ei și comutatorul de sub butoane pe COMPACT; rândurile invizibile Whole / Natural sunt `hidden!` pe 'lines' (nu mai țin loc pe telefon).
- Verificat: 390×844 (rândul Step delay la 10px sub butoane, m pe linia lui), 844×390, 767×1024 (grafic mare sub bloc), 1440×900 neschimbat. tsc 0, eslint 0 erori. Nu e comis.
