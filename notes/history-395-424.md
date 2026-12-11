

### Iterația 628 — ✕ uniform pe ecrane tactile (telefon, tabletă); Contact: verde discret după trimitere (Julian, macheta ✕ „propus”, artifact 48da43be)
- globals.css `@media (hover: none) and (pointer: coarse)`: orice `.mx-close` (și .mx-corner, .mx-corner-grade) — în colțul ferestrei, lipit de margini (top/right −1px, colțul exterior = curba ferestrei `--win-r`, bordura #7f1d1d), 30×28, X 13px (stroke 1.9), apăsat: mai închis, scufundat. Desktopul rămâne cum era.
- CardClose: clasa `.mx-card-close` (în loc de clasele Tailwind !): trasă din padding-ul cardului (1.25rem, 1.5rem de la sm), și pe tactil (−1px − padding).
- Contact: după „Send message” `--c` al cardului `SENT_C = '#6fa58a'` (verde metalic discret) — highlight-ul nu mai e roșu-portocaliu.
- Verificat 390×844 (tactil emulat): ✕ de la Contact (thank-you) și de la fereastra Grade 1 în colț, mici. tsc 0, eslint 0 erori.
