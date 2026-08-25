# Mitmachen

## Übersetzungen und Icons

`labels.js` ist die **einzige** Quelle für deutsche Bezeichnungen und Emoji-Icons —
für die Web- *und* die Android-App. Nach jeder Änderung:

```bash
node tools/gen_labels.js
```

Das schreibt `android/app/src/main/java/de/osm/inspector/Labels.kt` neu.
`Labels.kt` niemals von Hand bearbeiten; die CI prüft, dass beide Dateien zusammenpassen.

## Web-App entwickeln

```bash
./start.sh          # http://localhost:8000
```

Kein Build-Schritt, keine Abhängigkeiten außer Leaflet vom CDN.
Vor dem Commit: `node --check app.js && node --check labels.js`.

## Android-App entwickeln

```bash
cd android && ./gradlew assembleDebug
```

Braucht das Android SDK (compileSdk 36). Das JDK wählt Gradle selbst über
`android/gradle/gradle-daemon-jvm.properties` (Version 21) — AGP 8.13 verträgt
kein JDK 25+, ein neueres System-JDK stört dadurch nicht.

## Overpass schonen

Die öffentliche Overpass-Instanz erlaubt nur **zwei gleichzeitige Abfragen pro IP**.
Beim Testen nicht in Schleifen abfragen. Beide Apps halten deshalb 700 ms Mindestabstand
ein, cachen Ergebnisse und warten bei HTTP 429 ab, statt sofort erneut zu senden —
diese Logik bitte nicht umgehen.

## Stil

- Deutsche Kommentare und UI-Texte, englische Bezeichner im Code.
- Kommentare erklären das *Warum*, nicht das *Was*.
- Keine neuen Laufzeit-Abhängigkeiten ohne guten Grund.
