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

## AndyNope: Race in Bubblegum Land

Musikvideo im Anime-Stil zum Song „Race in Bubblegum Land“ (2:40 Minuten,
1920 × 1080, 60 fps). AndyNope entdeckt den Hauptpreis des Bubblegum Grand Prix –
ein nagelneues Raumschiff – und tritt mit ihrem geflickten Flitzer und Roboter Bolt
gegen den fünffachen Champion Baron Vex an. Der sabotiert sie nach Kräften:
Kaugummi im Triebwerk, Gum-Raketen, ein Stromausfall, Minen und am Ende ein
abgerissener Flügel. Bolt wird kurzerhand zum Ersatzflügel, AndyNope holt sich mit
einem Gravitationsmanöver den Schwung zurück, gewinnt das Rennen – und Bolt jubelt.
Erzählt wird mit englischen Sprechblasen.

```powershell
npm run dev          # Komposition RaceFilm in Remotion Studio auswählen
npm run render:race  # Export nach out/andynope-race-in-bubblegum-land.mp4
npm run sheets:race  # Übersichtsbögen nach out/race-sheets/ (ein Bild pro Beat)
```

| Ort | Inhalt |
| --- | --- |
| `src/race/RaceFilm.tsx` | Schnittfolge: alle Einstellungen mit ihrer Länge in Beats |
| `src/race/shots/` | die 52 Einstellungen, in elf Akten |
| `src/race/andy.tsx` | AndyNope: Kopf mit Drehung, Mimik und wehendem Haar, Oberkörper |
| `src/race/cast.tsx` | Bolt, Baron Vex und AndyNope als ganze Figur |
| `src/race/ships.tsx` | die Raumschiffe von der Seite, von hinten und von vorn |
| `src/race/world.tsx`, `sets.tsx` | Himmel, Kulissen, Effekte, Verfolgerkamera, Cockpit |
| `src/race/kit.tsx`, `time.ts` | Bühne, Kamera, Sprechblasen, Taktraster und Bewegungskurven |
| `public/race/race-in-bubblegum-land.mp3` | der Song |

Der Song läuft mit 155 BPM; der erste Schlag liegt 58 ms nach dem Dateianfang.
Jede Einstellung ist in Beats bemessen (vier Beats sind ein Takt) und bekommt ihre
Position als Sekunden `t` und Beats `b` übergeben, sodass Schnitte und Treffer auf
der Musik liegen: Der Start fällt auf Takt 16, der Boost auf den ersten Refrain
(Takt 32), der Zieleinlauf auf Takt 86. In den beiden Refrains pumpt das ganze Bild
leicht im Takt. Alles ist als Vektorgrafik gezeichnet und
wird für jedes der 60 Bilder pro Sekunde neu berechnet – es gibt keine Einzelbilder,
die gehalten werden. Die Komposition `RaceLab` zeigt Figuren, Schiffe und Kulissen
auf einen Blick; `RaceSheet` lässt sich über die Eingaben `step` (Abstand in Beats)
und `from` (erster Beat) auf einzelne Stellen richten.

## AndyNope: Girls Wanna Have Fun

Anime-Musikvideo zur Fortsetzung des Rennens (2:56 Minuten, 1920 × 1080, 60 fps):
AndyNope und Bolt fliegen im gewonnenen Raumschiff zu Lumi. Nach dem Wiedersehen
feiern sie im Starlight Club, tanzen durch den Weltraum und stürzen schliesslich auf
einem unbekannten Dschungelplaneten ab. Dort wartet ein fremdes Wesen auf sie –
**To be continued**.

```powershell
npm run dev           # Komposition GirlsFilm in Remotion Studio auswählen
npm run render:girls  # Export nach out/andynope-girls-wanna-have-fun.mp4
npm run sheets:girls  # Kontaktbögen nach out/girls-sheets/
```

| Ort | Inhalt |
| --- | --- |
| `src/girls/GirlsFilm.tsx` | Schnittfolge, Musik, Taktpuls und Kontaktbogen |
| `src/girls/shots/` | Reise zu Lumi, Wiedersehen, Party, Weltraumflug und Cliffhanger |
| `src/girls/cast.tsx` | Lumi im Anime-Stil, Party-Alien, Andy-Nope-Porträt und Cockpit |
| `src/girls/world.tsx` | Luminiszierender Planet, Club und unbekannter Dschungel |
| `public/girls/girls-wanna-have-fun.mp3` | der Song |

Die Einstellungen liegen auf einem 139,5-BPM-Raster und werden vollständig animiert
als Vektorgrafik gerendert. `GirlsSheet` erstellt einen Übersichtsbogen alle acht
Beats; die MP4-Datei wird lokal nach `out/` exportiert.
