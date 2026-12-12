

### Iterația 642 — Yes / No din ferestre: jad și granat închis, „luciu pe margini” (Julian, macheta 1585631d)
- testUi.tsx: noile constante `DIALOG_YES` (jad #254c3b, margini #14251e, luciu #79a591) și `DIALOG_NO` (granat #79161f, margini #42090f, luciu #c5656a). Gradientul orizontal are reflexiile la 9% și la 91%, mijlocul uniform, ca textul să nu fie deschis de nicio dungă. Peste el, un gradient vertical: lumină sus, umbră jos. Același `PUSH`: 3D, apăsare, hover.
- dialogs.tsx `TestDialog`: butoanele ok / close folosesc acum DIALOG_YES / DIALOG_NO. Asta schimbă toate ferestrele cu Yes / No: Log out, ieșirea din test / lecție / demo, Cancel test, Start again, oprirea explicației.
- Neschimbate: START_TEST / CLOSE folosite în alte locuri (Start test, Finish, Cancel din test) și ✕-ul roșu din colț. Le putem trece și pe ele la aceleași culori, dacă Julian vrea.
- Verificat în browser: fereastra „Log out now?” (pornită în timpul unei explicații) afișează noile gradiente. tsc 0, eslint 0 erori. Nu e comis.
