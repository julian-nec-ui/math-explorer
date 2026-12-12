

### Iterația 647 — animația Draw ⇄ Read: mai lentă, mai lină, fără smucitură spre Draw (Julian)
- Mai lentă și mai moale: 1100ms (înainte 650), easing cubic-bezier(0.33, 0, 0.15, 1), 90ms decalaj între elemente.
- Smucitura spre Draw line: `fit` calcula deplasarea coloanei (slideX) din poziția ei pe ecran, inclusiv alunecarea animației, și o împingea înapoi. Acum transform-ul animației (DOMMatrix m41) e scăzut din măsurătoare.
- Tamburii reali m / b (desenați peste tablă) apar acum cu fade, odată cu coloana. Înainte apăreau dintr-odată, cu opacitate plină, înaintea ei.
- Verificat pe desktop: spre Draw, coloana merge lin de la 209 la 265px, iar opacitatea tamburilor crește lin de la 0 la 1, totul în ~1,1 s. tsc 0, eslint 0 erori. Nu e comis.
