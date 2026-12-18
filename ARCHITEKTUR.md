# GYM INTELLIGENCE – Architektur

## Grundprinzip

Local First. Keine Pflicht-API. Nur der optionale Freundesbereich verwendet einen konfigurierten Supabase-Server samt Authentifizierung. React/TypeScript rendert die mobile Oberfläche. IndexedDB/Dexie speichert sämtliche privaten Verlaufsdaten. Vite erzeugt statische Dateien. Der durch vite-plugin-pwa erzeugte Service Worker speichert beim ersten Online-Aufruf statische Programmdateien zwischen; danach ist Offlinebetrieb vorgesehen. Die App funktioniert ohne React-Server.

## Projektstruktur

- `src/App.tsx`: Navigation, Dashboard, Trainingstag-Editor, Satzlogger, Timer, Übungsbibliothek, lokale Trainingshistorie, Backup-Dialog.
- `src/data/library.ts`: 154 beschriebene Standardübungen. Die Rohdaten stehen zusätzlich unter `src/data/catalog.txt`.
- `src/lib/db.ts`: Dexie v2 mit additiver Migration, Ersteinrichtung, Planänderungen.
- `src/lib/stats.ts`: Rechenfunktionen (warmup ausgeschlossen beim Volumen).
- `src/lib/backup.ts`: Versionierte JSON-Sicherung, transaktionaler Import mit Validierung, CSV-Ausgabe.
- `src/features/`: Ernährung, Körperwerte und Freundesbereich.
- `supabase/migrations/`: serverseitige Regeln und Tabellen ausschließlich für den optionalen Freundesbereich.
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
- App-Hosting auf GitHub Pages erhält keine Nutzerdaten. Supabase erhält nur Freundesprofil und freigegebene Bestleistungen. Open Food Facts erhält bei einer Online-Suche nur die eingegebene Suchanfrage.
- JSON-Backup enthält **alle lokalen** Daten, einschließlich optionaler Fotos, aber keine Kontodaten oder Online-Freigaben, wird lokal als Datei heruntergeladen und muss außerhalb des App-Speichers abgelegt werden.
- Import validiert Format und Datentypen, ID-Eindeutigkeit sowie Referenzen. Er ersetzt den lokalen Datenbestand atomar in einer Dexie-Transaktion. Ein eigenes Backup vor dem Import wird empfohlen.
- Schema 2 fügt neue Tabellen hinzu und verändert keine Tabellen aus Schema 1. Legacy-Import ersetzt nur die Trainingstabellen.
- Fremde Texte werden als React-Text gerendert, nicht als HTML injiziert.
- Fortschrittsbilder werden lokal als verkleinerte JPEGs ohne Original-Metadaten gespeichert. Barcode-Kamera ist optional und geräteabhängig. Keine KI-Schnittstelle.

## Grenzen

- Kein automatischer Import fotografierter Trainingspläne; eigene Pläne werden manuell angelegt.
- Keine geräteübergreifende Synchronisation privater Daten; Sicherung/Übertragung über JSON-Datei.
- Der Timer hat die persistente Endzeit, aber iOS kann Hintergrund-Timer pausieren. Nach erneutem Öffnen wird die verbleibende Zeit neu berechnet; keine garantierten Push-Mitteilungen.
- Workout-Snapshots speichern bisher die einzelnen Sätze, nicht eine eingefrorene Kopie des gesamten Plans. Wer während der Einheit den Plan ändert, verändert die sichtbare Tagesliste.
- Satzarten unterstützt: Arbeit, Warm-up, Drop. Komplexe Dropsatzketten, Supersatzgruppen und Rest-Pause-Modelle noch nicht.

## Kostenprüfung

- Pflichterweiterungen sind kostenlos und Open Source.
- Für Windows-Entwicklung benötigt man Node.js und npm; npm installiert freie Entwicklungsbibliotheken.
- GitHub Pages kann statische Dateien aus einem öffentlich sichtbaren Repository kostenlos veröffentlichen (vor Nutzung aktuelle GitHub-Bedingungen prüfen).
- Apple-Developer-Account und kommerzielle APIs sind nicht nötig. Für Freunde ist eine kostenlose Supabase-Konfiguration erforderlich.
