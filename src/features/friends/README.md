# Freunde: Einrichtung und Datenschutz

Die App bleibt ohne Backend für Training, Ernährung und Körperwerte nutzbar.
Der Freundesbereich benötigt ein eigenes Supabase-Projekt (Free Plan genügt)
oder lokal die Supabase-CLI mit Docker. Die App richtet keinen Dienst ein und
benötigt für den Build keinen kostenpflichtigen Zugang.

1. Im eigenen Supabase-Projekt die Migration aus
   `supabase/migrations/` anwenden, zum Beispiel per Supabase-CLI. Für Tests
   `supabase start` und `supabase db reset` nur gegen eine lokale Instanz nutzen.
2. `VITE_SUPABASE_URL` und `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`
   für die lokale Vorschau setzen bzw. als GitHub Actions-Variablen für den
   Build konfigurieren. Nur den öffentlichen Publishable/anon-Schlüssel
   verwenden. Den Secret-/Service-Role-Schlüssel nie als VITE-Variable oder im
   Repository ablegen. Vite-Variablen sind für den Browser öffentlich.
3. In Supabase Auth die veröffentlichte App-URL (einschließlich Unterpfad
   `/gym-intelligence/`) als Site URL eintragen und die Rückkehr-URL
   `https://<dein-host>/gym-intelligence/?bereich=freunde` erlauben. Für lokale
   Entwicklung die entsprechende localhost-URL zusätzlich freigeben. Die
   Standard-Mailfunktion von Supabase versendet nur an Teammitglieder. Für
   Bestätigung und Passwort-Reset beliebiger Freundeskonten einen eigenen
   kostenlosen SMTP-Dienst mit passendem Kontingent einrichten; dessen Zugang
   nur im Supabase-Dashboard hinterlegen. Für einen privaten Test kann der
   Betreiber stattdessen Testkonten selbst in Supabase Auth anlegen und
   bestätigen; das ersetzt keinen Passwort-Reset für Freunde.
4. App mit konfigurierten Variablen neu bauen. Zwei bestätigte Testkonten in
   zwei Browserprofilen verwenden; Freundschaftsanfrage, Annahme, Widerruf
   der Freigabe und Blockierung prüfen. App-seitige Anfragehinweise erscheinen
   beim nächsten Abruf in der geöffneten App; keine OS-Push-Dienste nötig.

## Was wird übertragen?

Registrierung und Anmeldung laufen über Supabase Auth. Das Freundesprofil
enthält Nutzer-ID, eindeutigen Benutzernamen und optional ein verkleinertes
Profilbild. Nur angemeldete Personen mit Profil können nach einem exakt
bekannten Namen oder einer exakten ID suchen; eine öffentliche Suche oder die
Suche nach E-Mail-Adressen gibt es nicht. Profilbilder und PRs bleiben
bestätigten, nicht blockierten Freunden vorbehalten.

Bei ausdrücklicher Freigabe je Übung veröffentlicht das Gerät höchstens zwei
Tagesbestleistungen (höchstes Gewicht und bestes geschätztes 1RM) pro Tag für
die neuesten 249 Tage mit Aufzeichnungen, zusätzlich höchstens zwei ältere
Allzeitbestleistungen. Es wird nur das Datum, nicht die Trainingsuhrzeit,
übertragen. Allzeitbestwerte bleiben so auch bei langen Trainingsverläufen
korrekt; ältere Zeitschnitte enthalten nicht alle jemals erfassten Werte.
Eine Übung wird nur bei übereinstimmender Identität, Ausführung/Gerät,
Gewichtsbasis und kg verglichen. 0 kg sind als Zusatzlast möglich, dann werden gleiche Lasten nach Wiederholungen verglichen und kein absolutes 1RM behauptet. Das Backend kann von Nutzern eingetragene
Gewichte oder die tatsächliche Technik nicht unabhängig verifizieren.

Eine Freigabe kann durch erneutes ausdrückliches Freigeben auf ein anderes
Gerät übertragen werden. Es trifft keine zwei Trainingsverläufe zusammen.
Ein Freigabewiderruf löscht die veröffentlichten PRs; bereits von Freunden
gesehene oder kopierte Werte lassen sich nicht zurückholen. Körperdaten,
private Fortschrittsbilder, Ernährung, Trainingspläne und Satzprotokolle
verbleiben ausschließlich lokal. Das Profilbild ist davon getrennt.

Die Migration sperrt Tabellen direkt für Browserrollen; nur fest begrenzte
RPCs mit verifizierter `auth.uid()` und serverseitiger Freundes-/Blockprüfung
geben Daten frei. Die RLS ist zusätzlich im privaten Schema aktiv.
Die SQL-Tests führen die echten Migrationen in einem PostgreSQL-kompatiblen
PGlite-Prozess aus; Authentifizierung und Netzwerkverkehr können zusätzlich
mit zwei realen lokalen Supabase-Testkonten geprüft werden.
