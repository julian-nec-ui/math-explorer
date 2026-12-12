

### Iterația 646 — animația Draw line ⇄ Read graph și pe desktop (Julian)
- Efectul de la it. 645 rulează acum pe orice ecran. Pe desktop se animă coloana m / b / ecuație (`colRef`; WAAPI transform, separat de `translate`-ul slideX), graficul și Bigger numbers de sub butoane (în MathExplorer, găsit cu `.mx-lines-desk-only .mx-big`). Spre Draw line vin din stânga, spre Read graph de jos.
- Verificat pe desktop 1440×900: spre Draw, opacitatea graficului 0 → 1 și coloana animată; spre Read, graficul coboară de la 190 la 142px cu opacitate 0 → 1, iar Bigger numbers e animat și el.
- tsc 0, eslint 0 erori. Nu e comis.
