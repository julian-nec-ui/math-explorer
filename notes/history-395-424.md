

### Iterația 645 — telefon: Draw ⇄ Read animat, tamburii m / b mai puțin mărite și cu glisare (Julian)
- LinesBoard, pe ecran compact: la schimbarea Draw line ⇄ Read graph intră animat ce se schimbă: m / b / ecuația (`paramsRef`), graficul (`graphWrapRef`) și Bigger numbers (`bigRef`). Spre Draw line vin din stânga (translateX -56px → 0), spre Read graph de jos (translateY 48px → 0), cu fade, 650ms, cubic-bezier(0.22,1,0.36,1), câte 70ms decalaj între ele. Modul anterior e ținut în `lastMode` (variabilă de modul), deci merge și când tabla e montată din nou; o rulare nouă în același mod nu animă.
- OperandDrum / DigitDrumsValue: câmpuri noi `swipe` și `grow`. Pentru Slope & Lines, MathExplorer dă `swipe: true, grow: 1.1`.
- Tamburii m / b ating pe telefon în picioare cresc doar 10% (era 50%). Ținut orizontal (usePhoneSide) rămâne 135%.
- CountDrum primește `swipe`: un deget care alunecă peste număr îl rotește (un pas la 24px), iar pagina nu se mișcă (touch-action: none pe zona cifrei). Săgețile funcționează ca înainte.
- Verificat pe telefon 390×844: graficul vine de jos (top 377 → 352, opacitate 0,47 → 1) și din stânga (left 10 → 21). Tamburul crește 66,4 → 73,1px (×1,100). Glisare în sus: m 4 → 5, în jos: 5 → 4.
- tsc 0, eslint 0 erori.
