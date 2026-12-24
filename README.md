# Thai-skrift – den indiska kartan

En mobilapp (PWA) för att lära sig thai-skriften med den indiska skriftkartan som nyckel,
inspirerad av Stuart Jay Rajs metod: lär dig **var** en bokstav sitter i kartan,
så följer uttal, **konsonantklass**, **slutljud** och **ton** av sig själv.

## Innehåll

- **Lära** – 12 lektioner: idén, de fem raderna (velar → labial), kolumnerna = klasserna,
  thailändska tillägg, halvvokaler & väsljud, slutljud, vokalpar och toner.
- **Kartan** – hela konsonantkartan med klassfärger och slutljud. Tryck för att lyssna.
- **Öva** – ljud, lyssna, klass, placera i kartan, slutljud, vokaler och toner. Repetition med Leitner-lådor.
- **Toner** – räkna ut tonen steg för steg och träna på stavelser.

Uppläsningen använder appens egen datorgenererade röst: `audio/`, skapad med `tools/make-voice.py`
(MakHamTTS Paradee från PyThaiTTS, Apache 2.0) där varje enskild stavelse får rätt tonkurva.
Telefonens thailändska röst går att välja under Öva.
Framstegen sparas lokalt på telefonen.

## Installera på telefonen

1. Öppna appens adress (GitHub Pages) i Safari (iPhone) eller Chrome (Android).
2. iPhone: Dela → *Lägg till på hemskärmen*. Android: menyn ⋮ → *Installera app*.

## Publicering

Varje push till `main` publiceras automatiskt till GitHub Pages via `.github/workflows/deploy.yml`.
Första gången: *Settings → Pages → Source: GitHub Actions*.

## Utveckling

Ingen byggprocess – ren HTML, CSS och JavaScript-moduler.

```sh
python3 -m http.server 8000   # öppna http://localhost:8000
```

Bokstavsdata och lektioner finns i `js/data.js`, tonreglerna i `js/tones.js`.
