# STRIVN

Früher Gym Intelligence. Die bestehende App-Adresse, lokale Datenbank und Backup-Formate bleiben beim Namenswechsel unverändert.

Eine **lokal speichernde Fitness-PWA für iPhone und PC**. Training, Ernährung und Körperwerte werden lokal gespeichert. Das optionale Freundessystem teilt nur selbst gewählte Bestleistungen.

## Funktionen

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

- **Mehr → Ernährung:** Mahlzeiten, Lebensmittel und Rezepte, Kalorien und Makros, freiwilliges Ziel und Verlaufsübersichten. Manuelle Einträge funktionieren ohne Internet.
- **Mehr → Körperwerte:** freiwillige Messungen, eigene Kategorien, Diagramme und optionale private Fotos.
- **Mehr → Freunde:** optionale Online-Anmeldung, private Profile, Freigaben pro Übung, Vergleiche und Bestenlisten unter bestätigten Freunden. Der bisherige Coach-Platzhalter ist entfernt.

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

## 4. Freundesbereich einrichten (optional)

Training, Ernährung und Körperwerte benötigen kein Konto. Für geräteübergreifende Freundschaften braucht die App eine eigene Supabase-Instanz; GitHub Pages hostet nur das Frontend.

1. Ein eigenes Supabase-Projekt im kostenlosen Tarif wählen. Keine kostenpflichtigen Add-ons aktivieren.
2. Die SQL-Migration unter `supabase/migrations/` in der Projekt-Datenbank anwenden. E-Mail-Anmeldung und die Bestätigungs-E-Mail aktivieren und die produktive HTTPS-App-Adresse in den Auth-URL-Einstellungen eintragen. Projekt und Rechte zuerst mit Testkonten prüfen; Für Bestätigungs- und Reset-Mails an Freunde ist eigener SMTP-Versand erforderlich: [Die Standardzustellung sendet nur ans Projektteam](https://supabase.com/docs/guides/auth/auth-smtp). Nutze dafür einen bereits vorhandenen oder kostenlosen SMTP-Dienst; aktiviere keinen kostenpflichtigen Tarif.
3. Für lokale Entwicklung `.env.example` nach `.env.local` kopieren. Für GitHub Pages in den Repository-Einstellungen unter **Secrets and variables → Actions → Variables** die Variablen `VITE_SUPABASE_URL` und `VITE_SUPABASE_PUBLISHABLE_KEY` setzen. Nur Projekt-URL und öffentlichen Publishable Key verwenden, **nie** einen Secret- oder Service-Role-Key. Das Frontend bündelt diese Werte.
4. App neu bauen. Im Freundesbereich registrieren, Benutzernamen auswählen und mit einem zweiten eigenen Testkonto eine Freundschaft bestätigen. Sichtbarkeit und Blockieren prüfen, bevor echte Daten geteilt werden.

Kein Online-Konto ist vorab eingerichtet. Ohne Konfiguration bleibt der Freundesbereich deaktiviert; die lokalen Bereiche funktionieren weiterhin. Anfragen-Hinweise erscheinen in der App, nicht als Push-Nachrichten. Eine geteilte Bestleistung ist keine automatische Gerätesicherung. Geteilte Daten können beim Freundesvergleich angezeigt werden, solange die Freigabe und Freundschaft bestehen. Private Daten wie Körperwerte, Ernährung, Fotos und komplette Trainingspläne gelangen nicht an den Freundeserver.

## 5. Datenschutz und Datensicherung

Private Trainings-, Ernährungs- und Körperdaten liegen in der IndexedDB des jeweiligen Browser-Ursprungs. Online-Lebensmittelsuche sendet den Suchbegriff oder Barcode an Open Food Facts, nicht dein Ernährungstagebuch. Nutze `Einstellungen > Komplettes JSON-Backup`, und speichere diese Datei über das Teilen-/Dateien-System separat. Die PWA synchronisiert iPhone und Windows **nicht** automatisch; beide führen unabhängige Datenbanken. Um zu übertragen, exportiere/importiere JSON. Import **überschreibt** die in der Datei enthaltenen Bereiche. Ein altes Schema-1-Backup lässt neue Ernährungs- und Körperdaten unangetastet. Komplettsicherungen können private Bilder enthalten und sind nicht verschlüsselt: Nur privat speichern. Das Freundeskonto und serverseitig geteilte Rekorde sind nicht Teil der Datei.

**Wichtig:** Falls du die App von einer anderen URL/Subdomain öffnest oder auf GitHub Pages später umbenennst, kann der Browser einen **neuen lokalen Datenspeicher** anlegen. Vorher sichern!

### Wiederherstellung vor einer Rückkehr zu Version 0.1

Der Code-Sicherungspunkt vor dem Update ist [`ffa2be9`](https://github.com/Paul-dev1/gym-intelligence/commit/ffa2be96c597a283ae06ef4eba3834bf53ef03e8). Die aktualisierte App kann ältere Backups einlesen; die alte App kann neue Komplett-Backups nicht zurücklesen. Wenn du zur alten App zurückwillst, sichere vorher aus der aktualisierten App **beide** Dateien: das komplette JSON-Backup für die neuen Daten und „Trainings-Backup für Version 0.1“ für die alte App. Überprüfe beide Dateien. Teste die alte App und den Import zunächst in einem separaten Browserprofil; lösche den bisherigen Browserspeicher nicht, solange deine Sicherung nicht verifiziert ist.

## 6. Tests, Qualität und weitere Entwicklung

```powershell
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest prüft Rechenfunktionen, lokales Datenbankschema und Backup. Playwright prüft die gebaute App einschließlich Offlinebetrieb in Chromium mit Desktop- und Smartphone-Layout. Teste zusätzlich auf deinem iPhone in Safari, besonders Kamera, Fotoimport und Installation als PWA.

Weitere Details stehen in [ARCHITEKTUR.md](./ARCHITEKTUR.md). Die Lebensmitteldaten stammen bei Online-Treffern von [Open Food Facts](https://world.openfoodfacts.org/terms-of-use); fehlende Werte bleiben unbekannt. Barcode-Kamera setzt die Geräteunterstützung voraus, Nummerneingabe bleibt möglich.
