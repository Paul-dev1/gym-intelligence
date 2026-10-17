# GYM INTELLIGENCE – Architektur (Phase 1)

## Grundprinzip

Local First. Keine Pflicht-API, kein Backend, keine Benutzerregistrierung, kein Geld für Server. React/TypeScript rendert die mobile Oberfläche. IndexedDB/Dexie ist die einzige persistente Laufzeit-Datenbank. Vite erzeugt statische Dateien. Der durch vite-plugin-pwa erzeugte Service Worker speichert beim ersten Online-Aufruf statische Programmdateien zwischen; danach ist Offlinebetrieb vorgesehen. Die App funktioniert ohne React-Server.

## Projektstruktur

- `src/App.tsx`: Navigation, Dashboard, Trainingstag-Editor, Satzlogger, Timer, Übungsbibliothek, lokale Trainingshistorie, Backup-Dialog.
- `src/data/library.ts`: 154 beschriebene Standardübungen. Die Rohdaten stehen zusätzlich unter `src/data/catalog.txt`.
- `src/lib/db.ts`: Dexie-Datenbank Version 1, Ersteinrichtung, Planänderungen.
- `src/lib/stats.ts`: Rechenfunktionen (warmup ausgeschlossen beim Volumen).
- `src/lib/backup.ts`: Versionierte JSON-Sicherung, transaktionaler Import mit Validierung, CSV-Ausgabe.
- `src/types.ts`: Typen / Objektmodell.
- `vite.config.ts`: Relative Assets, PWA-Manifest, Service Worker, Offline-Precache.
- `.github/workflows/pages.yml`: Tests, Build, kostenlose Bereitstellung via GitHub Pages.

## Objektmodell

- `Exercise`: Übungen mit Muskelgruppe, Equipment, konkreten Technikhinweisen und Alternativen. Standardübungen werden nur bei Erstinitialisierung eingefügt.
- `Plan`: Trainingsplan und darin eingebettete Trainingstage (`PlanDay`) und deren Übungskonfigurationen (`PlanExercise`).
- `Session`: laufende oder abgeschlossene Trainingseinheit; `endedAt` fehlt solange aktiv.
- `WorkoutSet`: einzelnen abgeschlossenen Satz sofort speichern, eindeutige Zuordnung zu Session, Übung und Planübung.
- `Preference`: Sicherungsdatum und Rest-Timer-Endzeit.

## Datensicherheit

- Daten liegen im Origin-basierten Browser-Speicher des iPhones. Andere Browser/Privatmodus oder andere Geräte sehen sie nicht automatisch.
- App enthält keine externe Daten-API. Trainingsdaten werden nicht auf GitHub Pages hochgeladen.
- JSON-Backup enthält **alle** Daten, wird lokal als Datei heruntergeladen und muss außerhalb des App-Speichers abgelegt werden.
- Import validiert Format und Datentypen, ID-Eindeutigkeit sowie Referenzen. Er ersetzt den lokalen Datenbestand atomar in einer Dexie-Transaktion. Ein eigenes Backup vor dem Import wird empfohlen.
- Bei Datenbankschemaänderungen `db.version(2)` und eine getestete Migrationsfunktion ergänzen. Hier existiert Schema 1.
- Fremde Texte werden als React-Text gerendert, nicht als HTML injiziert.
- Keine Fotos, Videos, Kamerazugriffe oder externe KI in Phase 1/2.

## Grenzen von Version 0.1

- Keine echte generative KI und keine Videoanalyse; diese Funktionen sind offen als spätere Phasen ausgewiesen.
- Kein automatischer Import fotografierter Trainingspläne; eigene Pläne werden manuell angelegt.
- Keine geräteübergreifende Synchronisation; Sicherung/Übertragung über JSON-Datei.
- Der Timer hat die persistente Endzeit, aber iOS kann Hintergrund-Timer pausieren. Nach erneutem Öffnen wird die verbleibende Zeit neu berechnet; keine garantierten Push-Mitteilungen.
- Workout-Snapshots speichern bisher die einzelnen Sätze, nicht eine eingefrorene Kopie des gesamten Plans. Wer während der Einheit den Plan ändert, verändert die sichtbare Tagesliste.
- Satzarten unterstützt: Arbeit, Warm-up, Drop. Komplexe Dropsatzketten, Supersatzgruppen und Rest-Pause-Modelle noch nicht.
- PR-Trends, Diagramme, AI Coach und Reports bleiben für Phase 3–6 vorgesehen.

## Kostenprüfung

- Pflichterweiterungen sind kostenlos und Open Source.
- Für Windows-Entwicklung benötigt man Node.js und npm; npm installiert freie Entwicklungsbibliotheken.
- GitHub Pages kann statische Dateien aus einem öffentlich sichtbaren Repository kostenlos veröffentlichen (vor Nutzung aktuelle GitHub-Bedingungen prüfen).
- Apple-Developer-Account, Server, kommerzielle API, Cloud-Datenbank nicht nötig.
