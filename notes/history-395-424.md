

### Iterația 644 — desktop: smucitura la deschiderea tabului Slope & Lines (Julian)
- Prima cauză: tabla intră cu animația opBoardIn ([data-op-board]: alunecă 1,5rem în jos, 0,8 s). `fit` (o dată la 100ms, timp de 2 s) măsura poziția în timpul alunecării și corecta lift / tip împotriva ei. Rezultatul: m, b, ecuația și graficul se mișcau în trepte, iar marginTop scădea 48 → 24px. Reparat: `animY()` citește translate-ul curent al [data-op-board] și îl scade din măsurători (top0). Acum lift și tip rămân constante pe toată animația.
- A doua cauză: coloana m / b sărea pe orizontală (-46px, apoi -23px). Două măsurători făcute înainte ca React să deseneze prima calculau deplasarea de două ori. Reparat: „natural” se calculează din translate-ul pe care coloana îl are efectiv (col.style.translate), nu din slideRef.
- Măsurat în browser pe desktop 1440×900, la fiecare 100ms după click pe tab: coloana stă la 265px tot timpul, marginTop 24px și tip 26,96px constante (doar primul cadru are 26px, când tabla e încă invizibilă).
- tsc 0, eslint 0 erori. Nu e comis.
