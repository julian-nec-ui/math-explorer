# History — iterations 365–394 (rotated out of NOTES-CLAUDE.md)

### Iterația 365 — fără „bottom/top” la fracții; Voice only și în Explain to Me (Julian)
- operations/fractions/script.ts: textele simple (kid) din Explain to Me spun numerator / denominator („Same denominators!
  Just add the numerators.”, „Numerator: 9 × 6 = 54. Denominator: …”). tourStops: „the one above / under the line”;
  regex-ul turului actualizat. f1: „The number under the line is the denominator… above the line is the numerator”.
- ExplainBalloon: buton Aa (Voice only) înaintea difuzorului, aceeași setare ca în lecții; cu el, balonul arată VoiceOnly
  (difuzor + Say it again). Pornirea lui Aa pornește și vocea. Pe desktop pr 6.2rem.
- Verificat: desktop (Aa → Say it again, înapoi la text), telefon 390×844 (încape, textele noi).

### Iterația 366 — Pause în Voice only; felia luată colorată abia după numărare (Julian)
- `VoiceOnly` (VoiceControls.tsx): lângă Say it again, buton Pause / Play (chihlimbar / verde) — oprește vocea pe loc
  (voicePause/voiceResume; Autoplay din Learn așteaptă vocea). Mereu vizibil, estompat când vocea a terminat (0.9s fără
  vorbire). Prop `pause` = Pause-ul ferestrei: în Show me (Autoplay) e același cu Play/Pause-ul demo-ului.
  Rândul se rupe pe două linii unde nu încape (balonul Explain to Me pe telefon). Peste tot unde e Voice only.
- lessonCount: `useCountPast(g)` — numărătoarea s-a terminat (vocea a trecut la propoziția următoare / timpul ei + 0.7s).
  `Pie cAll`: felia luată se colorează abia atunci („We take one”), nu la ultimul număr. Măsurat: 1, 2, 3 apar pe cuvintele
  „1, 2, 3.”, felia la „We”.
- Verificat: desktop (f1 p1 sincron; fp: Pause → Play → Pause, estompat la final), telefon 390×844 (Learn, Explain to Me).

### Iterația 367 — tabul Probability (clasa a 7-a SUA) + 9 lecții Learn (Julian)
- MathOp `probability` (types, registry fără board, useProblem, tourStops: TOURS Partial). Taburile: grid-cols-6 sub lg.
  MathExplorer: board lipsă → mesaj „coming soon” + Open the Lessons; testOp fals → „The Probability test is coming soon”.
- testing/lessonsProb.tsx: p1 ce e probabilitatea (2 bile, extragere animată), p2 mai multe bile (numărate toate, apoi
  verzile), p3 scala 0–1, p4 „not green” (1 − P), p5 zarul / sample space; Advanced: p6 OR (adunare), p7 două monede
  (tabel, AND = înmulțire), p8 arbore (monedă + bilă), p9 experimental (10 aruncări numărate, 100 / 1000 în bare).
  Numărarea cu useCount / useCountPast, ca la fracții. PageStyles: keyframe ballShake. Lessons: textul de sus fără Show me.
- Verificat: telefon 390×844 (toate desenele), landscape 844×390 și tabletă 820×1180 fără overflow, desktop.

### Iterația 368 — Probability: Show me, Try it și testul (Julian: „continuă cu toate până la sfârșit”)
- probPics.tsx: desenele mutate din lessonsProb (exportate). probModel.tsx: makeProb(kind, rng, lv) pentru one / scale /
  not / die / or / and / tree / exp / predict — întrebare, desen, răspuns (fracție, alegere sau număr), pașii lucrați;
  rngOf(seed) ca aceeași problemă să revină (pentru tabla din Learning). fracRight: 3/6 e la fel de corect ca 1/2.
- probTry.tsx: Balloon (voce, Voice only), Answer (două căsuțe numărător / numitor + tastatură, și de la tastatură;
  alegeri; număr „about”), ProbAsk (Right! / Not quite + ultimul pas ca explicație), ProbTry (3 pe rundă, „3 more”),
  ProbTest (4 niveluri, 10 întrebări, cronometru, rezultate cu răspunsurile corecte, Show me how cu „« Back to the test”).
- LessonDef `prob` / `plv` (lecțiile au `examples: []` ca să aibă Show me / Try it); Lessons: Show me = Learn cu pagini
  probShowPages, Try it = ProbTry; ProbTestFrame în Testing (MathExplorer, lazy).
- Verificat pe telefon 390×844: Show me, Try it (corect, greșit, alegere), testul Beginner până la rezultate, Pro (număr).

### Iterația 369 — Probability: tabla din Learning cu Explain to Me (ultima etapă)
- ProbabilityBoard: butoane cu tipul problemei (One colour … Predict; ultimul ales rămâne), întrebarea, desenul;
  problema vine din N1 / N2 (rngOf(seed)), deci New Numbers dă alta și rămâne aceeași la remontare. Explain to Me:
  pașii din probModel cu say/wait (explainGate, explainSay 'aside', pausableTimeout) → balon, fereastra de pași, voce,
  Pause / Prev / Next ca la celelalte table; numărarea în desen prin CountCtx (voice: false, ritmul ei).
  Balonul ancorat sub desen (`data-say`). Lățimea limitată la availableWidth (pe telefon se rup rândurile).
  ControlsColumn: Whole / Decimal și Natural ascunse la Probability.
- Verificat: desktop 1180×820 (One colour până la Done), telefon 390×844 (Tree: Pause, Next, numărarea), landscape fără overflow.

### Iterația 370 — tipurile de problemă din Learning ca taste radio (Julian: „unul lângă altul … ca la butoanele radio”)
- ProbabilityBoard: cele 9 butoane într-o grilă egală (3 × 3; 9 pe un rând doar unde tabla are ≥ 48rem — container
  query), role radiogroup / radio. În relief (gradient, umbră dedesubt, push la apăsare); cel ales apăsat: 1px mai jos,
  umbră înăuntru, nuanța tabului (#efef8f).
- Verificat: telefon 390×844, landscape 844×390, tabletă 820×1180, desktop 1456×828 — niciun nume tăiat, fără overflow.

### Iterația 371 — tabul se numește „Probabilities”; tastele de tip lipite, de aceeași lățime (Julian)
- registry / tourStops: label „Probabilities” (titlul paginii și tabul).
- ProbabilityBoard: tastele măsurate o dată — lățimea celui mai lat nume + 4px stânga/dreapta (px-1) — toate la fel,
  lipite (-ml-px / -mt-px, colțuri 0.2rem), rânduri centrate: 3 pe rând (telefon, landscape, tabletă), 5 unde tabla are
  loc (desktop: 2 rânduri, 5 + 4; ResizeObserver). Cea aleasă rămâne apăsată (deasupra vecinelor, z-1).
- Verificat: telefon 390×844 (3 × 89px), desktop 1456×828 (5 + 4), tabletă 820×1180, landscape 844×390, fără overflow.

### Iterația 372 — tabla Probabilities: o singură lățime, aliniată cu How to use, intrare lină (Julian)
- Bug: tabla își lua lățimea după desen (zarul e mai îngust decât punga) → tastele săreau din 5 pe rând în 3. Acum
  lățimea e fixă: pe desk (tabletă / desktop) cât lasă loc egal în dreapta, iar tot conținutul (taste, întrebare, desen)
  pornește de la marginea stângă a lui How to use (translateX măsurat, data-howto pe buton); pe telefon / landscape
  centrat, cu availableWidth ca înainte. How to use cu 5px mai departe de comutator (MathExplorer).
- Altă problemă (alt tip sau New Numbers): întrebarea și desenul intră lin (keyframe probIn: opacitate + 0.6rem de jos).
- Verificat: desktop 1456×828 (taste 5 + 4 la x = How to use, stabile la „A die”, balonul lângă desen), tabletă 820×1180,
  landscape 844×390 (centrat, fără suprapunere peste comenzi), telefon 390×844 — fără overflow.

### Iterația 373 — tabla Probabilities: intrare mai lentă; rândul de 4 la jumătate sub cel de 5 (Julian)
- probIn: întrebarea 1.2s (era 0.7s), desenul 1.4s după 0.15s (era 0.8s după 0.08s).
- Tastele rând cu rând; un rând mai scurt (4 sub 5, pe desktop) mutat cu (5 − 4) / 2 taste — jumătate de tastă — ca un
  zid de cărămizi, lățimea tastelor aceeași. Pe telefon / tabletă / landscape rândurile sunt pline (3 × 3), nimic mutat.
- Verificat: desktop 1456×828 (rândul 2 la +44px = jumătate din 89), telefon, landscape, tabletă — fără overflow.
