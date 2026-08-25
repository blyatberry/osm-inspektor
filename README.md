# OSM-Inspektor

Tippe auf eine Stelle in der Karte und sieh **alles**, was OpenStreetMap dort weiß:
Gebäude mit Stockwerken, Höhe, Baujahr, Material, Dachform und Adresse, dazu Straßen,
Flächen, POIs, Grenzen und das PLZ-Gebiet – jeweils mit sämtlichen Rohtags.

Zwei Apps aus einer Codebasis: eine Web-App ohne Build-Schritt und eine native Android-App.

![Android-App: Tap auf den Pariser Platz, 111 Objekte gefunden, Fläche hervorgehoben](docs/screenshot-android.png)

## Was drin steckt

- **Umschließende Flächen zuerst** – Gebäude → Grundstück → Stadtteil → Bezirk → PLZ → Land,
  über `is_in` sauber ermittelt statt geraten
- **Kernfakten lesbar aufbereitet**: `5 oberirdisch, 1 im Dach, 1 unterirdisch = 7 gesamt`
  statt `building:levels=5`
- **Berechnet**: Grundfläche, geschätzte Bruttogeschossfläche, Länge bei Linien,
  Entfernung zum angetippten Punkt
- **Alle Rohtags** aufklappbar, jeder Key verlinkt ins OSM-Wiki, dazu Links auf die
  OSM-Seite und den iD-Editor
- **Deutsche Beschriftungen** für ~190 Keys und ~250 Werte, unbekannte Tags bleiben roh
- Ortssuche (Nominatim), eigener Standort, Radius 6–120 m, Fadenkreuz-Modus fürs
  präzise Zielen am Handy, Hell/Dunkel automatisch

## Web-App starten

```bash
./start.sh          # -> http://localhost:8000
```

Kein Build, keine Abhängigkeiten außer Leaflet vom CDN. Eine Internetverbindung wird
gebraucht (Kartenkacheln, Overpass-API). Handy im gleichen WLAN: `http://<IP-des-Rechners>:8000/`.

Die Kartenposition steht in der URL (`#zoom/lat/lon`) und lässt sich teilen.

## Android-App bauen

```bash
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Braucht das Android SDK (compileSdk 36). Das passende JDK sucht Gradle sich selbst.
Details in [`android/README.md`](android/README.md).

## Bedienung

| Aktion | Wirkung |
|---|---|
| Tap/Klick auf die Karte | Objekte an dieser Stelle abfragen |
| 🎯 | Fadenkreuz-Modus – Karte verschieben, dann „Mitte abfragen“ |
| 📍 | Eigener Standort |
| Suchfeld | Ortssuche über Nominatim |
| Radius | Umkreis der Suche (6–120 m) |
| Eintrag in der Liste antippen | Objekt auf der Karte hervorheben, Details aufklappen |
| „Alle N Tags anzeigen“ | rohe Tag-Tabelle mit Wiki-Links |

## Wie die Abfrage funktioniert

Eine einzige Overpass-Query erledigt alles (`buildQuery()` in `app.js` bzw. `Overpass.kt`):

1. `is_in(lat,lon)` + `wr(pivot.a)` → alle Flächen, die den Punkt **umschließen**.
   Sie werden zuerst als reine ID-Liste ausgegeben (`out ids`, also ohne `tags`) und dienen
   nur als Marker „umschließt Punkt“ – daran erkennt der Parser sie später wieder.
2. `nwr(around:R,lat,lon)[~"."~"."]` → alles **Getaggte im Umkreis**.
3. Grenzen und Routen werden ohne Geometrie ausgegeben, die Geometrie von Relationen wird
   serverseitig auf eine kleine Bbox um den Punkt beschnitten (`out geom(bbox)`). Ohne das
   liefert ein Tap in einen großen Wald das komplette Multipolygon mit zehntausenden Punkten.

Sortierung: umschließende Objekte zuerst (kleinste Fläche zuerst, 3D-Detailteile und Grenzen
zuletzt), danach alles übrige nach Entfernung. Fläche, Länge und Abstand rechnet der Client
aus der Geometrie (lokale metrische Projektion) – die Grundfläche ist also „ca.“.

### Rücksicht auf Overpass

Der öffentliche Dienst erlaubt nur **zwei gleichzeitige Abfragen pro IP**. Beide Apps halten
deshalb 700 ms Mindestabstand ein, cachen die letzten 30 Ergebnisse und warten bei HTTP 429
(Anfragelimit) oder 504 (überlastet) 2,5 s bzw. 6 s, um **denselben** Server erneut zu fragen,
statt sofort auf einen oft toten Mirror zu wechseln. Schlägt alles fehl, zeigt die App jede
einzelne Serverantwort plus „Erneut versuchen“.

## Projektstruktur

```
index.html            Layout und Styles der Web-App (hell/dunkel automatisch)
app.js                Karte, Overpass-Abfrage, Geometrie, Rendering
labels.js             deutsche Beschriftungen + Icons  <- einzige Quelle
tools/gen_labels.js   erzeugt daraus Labels.kt für Android
android/              native App (Kotlin + osmdroid), siehe android/README.md
```

`labels.js` ist die einzige Quelle für Bezeichnungen. Nach Änderungen
`node tools/gen_labels.js` laufen lassen – die CI prüft, dass `Labels.kt` dazu passt.
Mehr dazu in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Grenzen

- Bei Radius 120 m in der Innenstadt kann die Antwort mehrere hundert KB groß sein.
- Unbekannte Tags werden roh angezeigt – Übersetzungen einfach in `labels.js` ergänzen.
- Die Web-App braucht einen HTTP-Server (nicht `file://`), sonst blockiert der Browser
  die Anfragen an Overpass.

## Lizenz

Code: [MIT](LICENSE).
Kartendaten und Kacheln: © OpenStreetMap-Mitwirkende, [ODbL](https://www.openstreetmap.org/copyright).
Geokodierung über [Nominatim](https://nominatim.org/), Kacheln über die
[OSM-Tile-Server](https://operations.osmfoundation.org/policies/tiles/) – bitte die jeweiligen
Nutzungsrichtlinien beachten.
