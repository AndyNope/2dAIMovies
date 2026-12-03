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
  wie sie klingen sollen (z. B. `Junik` für „UNIQ“, `drann` für „dran“,
  `Schopp` für „Shop“).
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

## Schweizerdeutsche Fassung

Die separate Fassung verwendet den Text in `src/waas/narration-ch.json` und
[Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign).
Das Modell unterstützt Deutsch; Schweizerdeutsch ist nicht ausdrücklich als
Sprache ausgewiesen. Aussprache und Stimmkonsistenz sollten deshalb angehört
werden. Die eingeblendeten Beschriftungen bleiben auf Hochdeutsch.

Für eine Neueinrichtung wird natives Windows-Python 3.12 benötigt. Modell und
Abhängigkeiten müssen einmalig heruntergeladen werden; das Modell benötigt
etwa 4,5 GB. Die folgenden Befehle setzen den Python Launcher `py` voraus:

```powershell
py -3.12 -m venv tools\qwen-tts-native
.\tools\qwen-tts-native\Scripts\python.exe -m pip install qwen-tts==0.1.1
.\tools\qwen-tts-native\Scripts\python.exe -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', local_dir=r'tools\qwen-models\voice-design-1.7b')"
```

Danach läuft die Sprachgenerierung lokal ohne Cloud-Anfrage. Auf einer CPU
kann sie einige Minuten dauern:

```powershell
npm run audio:ch   # Sprache, Timing und Musik der Schweizer Fassung
npm run dev:ch     # Vorschau
npm run render:ch  # out/uniq-waas-schweizerdeutsch.mp4
```

Die hochdeutsche Fassung und ihre Dateien bleiben unverändert. Unveränderte
Schweizer Sprachaufnahmen werden unter `tools/takes-ch/` zwischengespeichert.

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
- Schweizer Fassung: Qwen3-TTS VoiceDesign (Apache 2.0).
- Musik und Soundeffekte werden von `scripts/build-music.mjs` selbst erzeugt.
- Remotion ist für Unternehmen ab vier Mitarbeitenden lizenzpflichtig, siehe
  <https://www.remotion.dev/license>.

Die früheren Fassungen des Films liegen unter `archive/v1/`.
