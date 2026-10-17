# GYM INTELLIGENCE v0.1

Eine **lokal speichernde Fitness-PWA für iPhone und PC**. Phase 1 (Architektur) und der erste nutzbare Stand von Phase 2 (Workout Tracker) sind implementiert. Bewusst keine als echt ausgegebene KI in dieser Version.

## Funktionen in Version 0.1

- Dashboard und fünf Bereiche in deutscher Sprache
- Trainingspläne und Trainingstage anlegen, umbenennen, löschen und ändern
- Übungen aus 154 beschriebenen Einträgen zuordnen und ihre Reihenfolge ändern
- Eigene Übungen hinzufügen; Satzanzahl, Wiederholungsziele und Pausen einstellen
- Training starten, Gewichte, Wiederholungen, RIR und Satzart erfassen
- Jeder bestätigte Satz wird **sofort** in IndexedDB gespeichert
- Einzelne Sätze auch nach Trainingsende bearbeiten/löschen, laufende Einheiten fortsetzen, Trainingsnotizen
- Satzpausentimer mit lokal gespeicherter Endzeit
- Trainingshistorie mit Zeiten, Volumen und Sätzen
- JSON-Backup, JSON-Import mit Prüfung, CSV-Export, Sicherungserinnerung
- Mobile PWA mit App-Icon und Offline-Precache

Noch **nicht umgesetzt**: KI-Videotechnik, Diagramme, automatische Coaching-Berichte, Bilder-/PDF-Planimport, Supersatzlogik, echte Synchronisierung. Sie sind in der ursprünglichen Roadmap für spätere Phasen gedacht.

## 1. Start auf deinem Windows-PC

1. [Node.js (LTS)](https://nodejs.org/) installieren (empfohlen: Node.js **22**, mindestens kompatibel mit Vite 7).
2. Die ZIP entpacken, Ordner `gym-intelligence` öffnen.
3. In diesem Ordner eine PowerShell öffnen.
4. Folgende Befehle eingeben:

```powershell
npm install
npm run dev
```

5. Im Browser die angezeigte Adresse öffnen, normalerweise `http://localhost:5173/`.
6. Nach Änderungen: `npm run build` und `npm test`.

`npm install` benötigt **einmalig Internet**, um kostenlose Pakete herunterzuladen. Danach kann die Entwicklung überwiegend offline stattfinden. Der Entwicklungsserver muss während der PC-Vorschau geöffnet bleiben.

## 2. Auf iPhone 15 installieren (kostenlos, ohne Apple-Developer-Account)

**Empfohlen: GitHub Pages.** Ein HTTP-Link aus deinem Windows-Heimnetz reicht auf dem iPhone nicht für eine reguläre PWA-Installation mit Service Worker. HTTPS ist nötig (localhost zählt nur auf dem jeweiligen Gerät als sichere Ausnahme).

1. Einen kostenlosen GitHub-Account erstellen/anmelden.
2. Neues **öffentliches** GitHub-Repository namens `gym-intelligence` erstellen. Dabei **keine privaten Trainingsdaten hochladen**.
3. Den Inhalt des entpackten Projektordners ins Repository auf Branch `main` hochladen (Web-Oberfläche oder Git). Die Datei `.github/workflows/pages.yml` unbedingt mit hochladen. `node_modules` und `dist` **nicht** hochladen.
4. Im Repository `Settings > Pages > Build and deployment > Source` auf **GitHub Actions** stellen.
5. Unter `Actions` den Workflow **GYM INTELLIGENCE – GitHub Pages** prüfen. Er führt Tests und Build aus und veröffentlicht die `dist`-Dateien.
6. Danach über die in `Settings > Pages` angegebene HTTPS-Adresse öffnen, üblicherweise `https://DEIN-NAME.github.io/gym-intelligence/`.
7. Auf dem **iPhone in Safari** öffnen, `Teilen > Zum Home-Bildschirm` wählen und die neue App vom Home-Bildschirm starten.
8. **Einmal online starten, danach Flugmodus testen.** App-Dateien sollten gecacht sein.

### Git von PowerShell aus (optional)

Im Projektordner:

```powershell
git init
git add .
git commit -m "GYM INTELLIGENCE Version 0.1"
git branch -M main
git remote add origin https://github.com/DEIN-NAME/gym-intelligence.git
git push -u origin main
```

Erstelle das GitHub-Repository zuerst. Git und eine Anmeldung bei GitHub sind für die gezeigten Git-Befehle erforderlich.

### Wenn der iPhone-Offlinebetrieb nicht klappt

- Prüfe, ob der erste Online-Aufruf vollständig geladen ist und der GitHub-Actions-Build erfolgreich war.
- Öffne die App **von ihrem Home-Bildschirm-Icon**, nicht aus einer privaten Safari-Sitzung.
- iOS kann Cache/Browserdaten bei Speicherdruck entfernen. Deshalb **regelmäßig JSON-Backups sichern**.
- Beim Ausführen auf `http://192.168...` auf dem iPhone kann der Service Worker nicht korrekt installiert werden, da HTTPS fehlt.

## 3. Erster Trainingsplan

Beim allerersten Start wird ein leerer Plan „Mein Trainingsplan“ und ein leerer Tag „Training A“ erstellt. **Es wurden absichtlich keine Gewichte oder Sätze erfunden.** Öffne `Training > Pläne`, lege deine Tage an und wähle Übungen aus der Bibliothek. Erst danach kannst du den Trainingstag starten.

## 4. Datenschutz und Datensicherung

Die App verwendet kein Backend. Trainingsdaten werden in der IndexedDB des jeweiligen Browser-Ursprungs abgelegt. Nutze `Einstellungen > Komplettes JSON-Backup`, und speichere diese Datei über das Teilen-/Dateien-System separat. Die PWA synchronisiert iPhone und Windows **nicht** automatisch; beide führen unabhängige Datenbanken. Um zu übertragen, exportiere/importiere JSON. Import **überschreibt** den bisherigen lokalen Bestand.

**Wichtig:** Falls du die App von einer anderen URL/Subdomain öffnest oder auf GitHub Pages später umbenennst, kann der Browser einen **neuen lokalen Datenspeicher** anlegen. Vorher sichern!

## 5. Tests, Qualität und weitere Entwicklung

```powershell
npm test
npm run build
npm run preview
```

Die Statistik- und Importvalidierung werden mit Vitest getestet. Vor echter Nutzung zusätzlich manuell prüfen: Start, Sätze schreiben, Schließen, Wiederöffnen, Restore, Flugmodus und die Home-Screen-PWA auf dem iPhone.

Für Struktur, Datenmodell, Grenzen und Sicherungsstrategie siehe [`ARCHITEKTUR.md`](./ARCHITEKTUR.md).

**Status der ZIP-Version:** Quellcode und TypeScript-Syntax wurden erstellt/geprüft. Ein vollständiger npm-Build in der Erstellungsumgebung war wegen fehlendem Zugang zur npm-Registry nicht möglich. Der mitgelieferte GitHub-Actions-Workflow führt Build und Tests beim Deployment aus. Eventuelle Fehler sind daher auf dem Zielsystem bzw. im CI-Log zu beheben, bevor von einer getesteten Produktionsversion gesprochen werden kann.
