# UNIQ Video Studio

Lokales [Remotion](https://www.remotion.dev)-Projekt für animierte Erklärfilme.
Enthalten ist der Film **„Workplace as a Service“** (ca. 47 Sekunden, 1080p):
Bestellung im UNIQ-Shop, Lieferung, Einrichtung mit Autopilot und laufender
Betrieb durch UNIQ.

Bild, Sprecherstimme, Musik und Soundeffekte entstehen vollständig auf diesem
Rechner. Es werden keine Cloud-Dienste und keine Zugangsdaten verwendet.

## Schnellstart

Voraussetzung: Windows und Node.js 20 oder neuer.

```powershell
npm install
npm run dev      # Vorschau im Browser (Remotion Studio)
npm run render   # Film exportieren nach out/uniq-waas.mp4
```

## So entsteht der Film

| Schritt | Befehl | Ergebnis |
| --- | --- | --- |
| Stimme einrichten (einmalig, ca. 135 MB) | `npm run voice:setup` | `tools/` |
| Sprechertext sprechen und Szenen takten | `npm run voice` | `public/waas/vo/`, `src/waas/timing.json` |
| Musik und Soundeffekte erzeugen | `npm run music` | `public/waas/music.wav`, `public/waas/sfx/` |
| Film rendern | `npm run render` | `out/uniq-waas.mp4` |

`npm run audio` führt die Schritte „Stimme“ und „Musik“ nacheinander aus.

Die Reihenfolge ist wichtig: Die Länge jeder Szene ergibt sich aus der Länge
des gesprochenen Satzes, und die Musik wird passend zur Filmlänge komponiert,
sodass der Schlussakkord genau auf das Logo fällt.

## Text und Stimme ändern

Der Sprechertext steht in `src/waas/narration.json`, ein Eintrag pro Szene:

- `speak` – der gesprochene Satz. Fremdwörter und Namen werden so geschrieben,
  wie sie klingen sollen (z. B. `Junique` für „UNIQ“, `Schopp` für „Shop“).
  Mit `npm run voice:probe -- "Wort"` lässt sich die Lautschrift prüfen.
- `lead` / `tail` – Bilder vor und nach dem Satz, `minFrames` – Mindestlänge
  der Szene (30 Bilder = 1 Sekunde).
- `lengthScale` (oben in der Datei) – Sprechtempo; grössere Werte sind
  langsamer.

Nach einer Änderung `npm run audio` und danach `npm run render` ausführen.
Unveränderte Sätze werden nicht neu gesprochen (`npm run voice -- --fresh`
erzwingt eine neue Aufnahme aller Sätze).

Die Stimme ist „Thorsten“ für [Piper](https://github.com/rhasspy/piper), ein
neuronales Sprachmodell, das offline läuft. Eine eigene Sprecheraufnahme kann
stattdessen als WAV-Datei (16 Bit) unter `tools/takes/<szene>.wav` abgelegt
werden; `npm run voice` übernimmt sie, solange der Text in `narration.json`
unverändert bleibt.

## Bild ändern

| Ort | Inhalt |
| --- | --- |
| `src/waas/scenes/` | die sieben Szenen des Films |
| `src/waas/parts/` | Bausteine: Figuren, Laptop, Lieferwagen, Logo, Icons, Übergänge |
| `src/waas/beats.ts` | Zeitpunkte, an denen Bild und Soundeffekte auf die Stimme reagieren |
| `src/waas/theme.ts` | Farben, Schrift und Bewegungskurven |
| `public/brand/` | Logo-Dateien |

`npm run sheets` rendert Übersichtsbögen des ganzen Films nach `out/sheets/`
(ein Bild alle 12 Frames), um Änderungen schnell zu kontrollieren.

## Lizenzen

- Schrift: Manrope (SIL Open Font License, siehe `public/fonts/`).
- Stimme: Piper (MIT) mit dem Modell „Thorsten“ (Datensatz unter CC0).
- Musik und Soundeffekte werden von `scripts/build-music.mjs` selbst erzeugt.
- Remotion ist für Unternehmen ab vier Mitarbeitenden lizenzpflichtig, siehe
  <https://www.remotion.dev/license>.

Die früheren Fassungen des Films liegen unter `archive/v1/`.

## AndyNope: A Little Journey

Pixel-Art-Musikvideo zum Song „Little Journey“ (4:19 Minuten, 1920 × 1080, 30 fps).
AndyNope findet einen gefallenen Stern und bringt ihn zum Star Gate zurück – quer
durch Wüste, Schrottplatz und Wolkenmeer, mit neuen Freunden und gegen die
Schrott-Drohnen und ihren Wächter. Erzählt wird mit englischen Sprechblasen.

```powershell
npm run dev             # Komposition AndyJourney in Remotion Studio auswählen
npm run render:journey  # Export nach out/andynope-little-journey.mp4
npm run sheets:journey  # Übersichtsbögen nach out/journey-sheets/ (ein Bild pro Beat)
```

| Ort | Inhalt |
| --- | --- |
| `src/andynope/AndyJourney.tsx` | Schnittfolge: alle Einstellungen mit ihrer Länge in Takten |
| `src/andynope/shots/` | die Einstellungen, in fünf Akten |
| `src/andynope/sprites.tsx` | Figuren: AndyNope, Lumi (Stern), Bolt (Roboter), Nimbus (Himmelswal), Drohnen, Warden |
| `src/andynope/world.tsx`, `sets.tsx` | Himmel, Kulissen und Effekte |
| `src/andynope/engine.tsx` | Pixel-Leinwand, Pixelschrift, Sprechblasen, Kamera |
| `public/andynope/little-journey.mp3` | der Song |

Der Song läuft mit genau 90 BPM: ein Beat sind 20 Bilder, ein Takt 80. Alle
Einstellungen sind in Takten bemessen (`ACT1` … `ACT5`), damit Schnitte, Schüsse und
Explosionen auf der Musik liegen. Gezeichnet wird auf einer Leinwand von
480 × 270 Pixeln, die vierfach vergrössert ausgegeben wird. Die Komposition
`AndySpriteSheet` zeigt alle Figuren und Gesichtsausdrücke auf einen Blick.
