# diary

**Kopierfertig für Apache unter /diary/** – siehe [Installationsanleitung](DEPLOYMENT.md). Mit `composer build` die Serverstruktur in `dist/apache/` erzeugen und mit `node tests/deployment.mjs` prüfen. Nur den Inhalt von `dist/apache/` in das Domain-Verzeichnis übertragen.

Privates Tagebuch und verknüpfte Markdown-Notizen. PHP verwaltet Konten,
Sitzungen und pro Konto einen verschlüsselten Tresor. Preact und sql.js
öffnen die zweite SQLite-Datenbank im Arbeitsspeicher des Browsers.

## Lizenz

Copyright © 2026 diary contributors. Der eigene Anwendungscode steht unter der
[GNU Affero General Public License, Version 3](LICENSE) (`AGPL-3.0-only`).
Du darfst ihn unter den Lizenzbedingungen verwenden, ändern und weitergeben.
Die Software wird im gesetzlich zulässigen Umfang ohne Gewähr bereitgestellt.
Für Bibliotheken, Schrift und Unicode-Daten gelten die jeweiligen
[Drittanbieterlizenzen](THIRD_PARTY_NOTICES.md).

Wer eine geänderte Version als Webdienst betreibt, muss den Nutzern gemäß
Abschnitt 13 den zugehörigen Quellcode kostenlos zum Download anbieten.
Dafür gibt es auf dem Anmeldebildschirm und unter „Sicherung“ den Link
„Quellcode auf GitHub“. Vor dem Deployment prüfen, dass der verlinkte Stand öffentlich verfügbar ist und dem ausgelieferten Code entspricht. Bei Forks den Link in `frontend/common.tsx` anpassen.
Private Einstellungen gehören ausschließlich in lokale Konfigurationsdateien.

## Deployment und Verzeichniswahl

Für eine neue Installation `.env.example` nach `.env` kopieren, die eigene
`DEPLOYMENT_URL` eintragen und die [Installationsanleitung](DEPLOYMENT.md)
lesen. Die lokale `.env` bleibt aus Git und dem Upload ausgeschlossen.
Umgebungsvariablen haben Vorrang. Mit `composer deploy -- --dry-run` lassen
sich Ziel und Paket ohne Serververbindung prüfen.

Der öffentliche Einstieg liegt immer in `httpdocs/diary/`. Der private
App-Ordner `diary-app-data/` enthält PHP-Code, Composer-Abhängigkeiten und
unter `var/` die Datenbank, Sitzungen und verschlüsselten Bilder.

Der private Ordner liegt neben `httpdocs/` und darf über keinen Webserver-Alias
erreichbar sein. Bei aktivem `open_basedir` muss Web-PHP beide Ordner erreichen
und im privaten `var/` schreiben können.

## Lokal starten

Die gebauten Dateien liegen in `public/assets/`. Benötigt werden PHP ab 8.2
mit PDO SQLite und Sessions sowie ein aktueller Browser mit Web Crypto,
WebAssembly und möglichst IndexedDB. Die Pfade sind für macOS und Linux
ausgelegt. Im Projektordner ausführen.

```sh
chmod 700 var
npm ci --offline --no-audit
COMPOSER_DISABLE_NETWORK=1 composer install
composer build
php bin/console user:add deinname
php -d post_max_size=32M -d memory_limit=256M -S 127.0.0.1:8080 -t public public/router.php
```

[diary öffnen](http://127.0.0.1:8080/). Der integrierte Server ist für
lokale Tests. Es gibt keine vorkonfigurierten Konten. Benutzername mit
3–64 Zeichen aus A–Z, a–z, 0–9, Punkt, Unterstrich und Bindestrich wählen.
Das CLI fragt zweimal nach dem Login-Passwort (12–72 UTF-8-Bytes).
Die interaktive Eingabe ist verdeckt. Für Skripte liest `--stdin` zwei Zeilen ohne Eingabeaufforderung.

Beim ersten Login ein separates langes Tresor-Passwort wählen und sicher
aufbewahren. **Bei Verlust sind die verschlüsselten Inhalte unzugänglich.**
`php bin/console user:password deinname` ändert nur den Server-Login und macht
bestehende Sitzungen bei der nächsten API-Anfrage ungültig. Ein bereits
entsperrtes Fenster auf einem anderen Gerät kann weiterhin Klartext zeigen.

Unter „Sicherung“ lassen sich Login- und Tresor-Passwort getrennt ändern.
Jeweils das bisherige Passwort eingeben, das neue zweimal eintragen und
bestätigen. Der Wechsel des Tresor-Passworts betrifft den geöffneten Tresor.
Vorher alle anderen Tabs synchronisieren und schließen. Alte Backups und
lokale Entwürfe behalten ihr bisheriges Passwort. Bei unterbrochenem Upload
beide Passwörter aufbewahren und den lokalen Stand exportieren.

## Profil und Farben

Nach dem Login über den Stift am Willkommensbild oder in der App über die
Avatar beim Benutzernamen öffnen. Auf Touchscreens ist der Stift immer
sichtbar. Zur Wahl stehen acht Motive, ein eigenes Bild oder eine eigene
Hintergrundfarbe mit leichtem Verlauf. Der Browser schlägt ein passendes
Farbschema vor. Über „…“ erscheinen fünf weitere Paletten. Eine manuelle Auswahl bleibt
bei einem Bildwechsel erhalten. Erst „Speichern“ übernimmt die Änderungen.

**Das Willkommensbild ist außerhalb des Tresors sichtbar.** Wähle dafür
ein unempfindliches Bild. Der Browser verkleinert ein JPEG oder PNG (bis
16 MiB, 32 Megapixel) auf höchstens 1200 Pixel Kantenlänge und kodiert es
als JPEG neu. Der Server speichert diese Kopie unverschlüsselt im Konto.
Ein Standardmotiv oder eine Farbe auswählen und speichern entfernt das eigene Bild aus
dem aktiven Profil. Das .diary-Backup enthält ausschließlich den Tresor
und dessen Anhänge. Das Serverbackup umfasst auch die Profile.

## Bedienung

Nach dem Entsperren öffnet sich der heutige Tagesrückblick im visuellen
Editor. Das Symbol neben den Tagespfeilen vergrößert die Schreibfläche.
Auf dem Desktop lässt sich die Breite des Kalenders und der Notizliste
sowie die Höhe des Tagesrückblicks am Griff ändern. Ziehen oder Pfeiltasten
ändern die Größe, Doppelklick oder Enter setzen sie zurück. Der Browser
speichert nur die Maße lokal für alle Konten auf diesem Gerät.

- Im „Tagebuch“ blätterst du mit den Pfeilen am Tagesformular von Tag zu Tag.
  Im kleinen Monatskalender bleibt beim Blättern der ausgewählte Tag erhalten.
  Der Rahmen markiert heute, die ausgefüllte Kachel die Auswahl.
  „Kalenderzeichen“ erklärt die eigenen Symbole.
- Unter „Kalender“ kannst du den Monat, eine Woche oder eine Liste der Tage
  mit Einträgen ansehen. Wähle einen Tag für die Vorschau und wechsle mit
  „Im Tagebuch öffnen“ direkt zum Tagesformular.
- Unter „Felder“ die sechs Startfelder anpassen, sortieren, ergänzen oder
  archivieren. „Falls leer“ zeigt bei unbeantworteten aktiven Ja/Nein-Fragen das gewählte Zeichen, auch an Tagen ohne Eintrag. Es wird keine Antwort angelegt. Unter „Alle Emojis“ stehen die lokalen Unicode-18-Daten mit Suche und Kategorien bereit. Die Darstellung hängt von den installierten Schriften ab. „Offen“ entfernt die Antwort, „Nein“ ist eine eigene Antwort.
  Zeichen drücken die eigene Konfiguration aus. Es gibt keine Gesundheitswertung.
  Archivierte Antworten bleiben am ursprünglichen Tag sichtbar. Umbenennen und
  Symboländerungen gelten rückwirkend. Für Typwechsel ein neues Feld anlegen.
- „Notizen“ durchsucht Titel und Inhalte lokal. Beim Anlegen und Umbenennen
  lässt sich ein bestehender oder ein neuer Ordner auswählen. Notizlinks
  behalten ihr Ziel bei einer Umbenennung. Rückverweise erscheinen unter der
  Notiz. Die Ordnerauswahl kann auch gezielt Notizen ohne Ordner anzeigen.
  Die Auswahl eines Treffers behält die Filter bei. Rohes HTML erscheint als
  Text, externe Bilder als Beschreibung.
  Externe HTTP(S)-Links werden erst beim Anklicken geöffnet.
- Import je UTF-8-Markdown-Datei bis 4 MiB. Der Markdown-Download der aktuellen
  Notiz enthält **Klartext**. Für den kompletten Tresor „Sicherung“ verwenden.
- Außerhalb von Eingabefeldern wechseln ← und → den Tag, mit Umschalt den
  Monat. ↑ und ↓ springen um eine Woche. H springt zu heute. Strg+K bzw. ⌘K öffnet die Notizsuche.
- „Sperren“ benachrichtigt andere aktive Tabs derselben Origin. Nach zehn Minuten Inaktivität sperrt sich der jeweilige Tab automatisch. „Abmelden“ beendet zusätzlich
  die Serversitzung. Auf geteilten Rechnern alle entsperrten Tabs schließen.

Notizen sind nach Titel sortiert. Wähle einen Ordner im Filter, um ihn über
das Stiftsymbol umzubenennen. Alle darin enthaltenen Notizen ziehen gemeinsam
um. Ein Ordner „Archiv“ kann wie jeder Ordner gezielt angezeigt werden.
Ein Pfad wie `Archiv/2026/Reisen` legt Unterordner an. Der Filter zeigt
auch die darunterliegenden Notizen. Beim Umbenennen zieht der gesamte
Teilbaum mit. Die Reißzwecke neben dem Ordnerfilter oder dem Notiztitel
heftet einen Eintrag oben in der jeweiligen Liste an. Die erste solche
Änderung aktiviert Schema 6 im Tresor. Ältere App-Versionen können diese
Dateien anschließend nicht mehr öffnen.

### Schreiben in Notizen

Das Fragezeichen rechts an der Werkzeugleiste öffnet die Schreibhilfe.
Beim ersten Öffnen der Notizen nach dem Entsperren startet die zuletzt
bearbeitete Notiz in „Visuell“. Die Auswahl einer anderen Notiz öffnet
„Lesen“, neue Notizen starten in „MD bearbeiten“. Die App merkt sich die
Notiz-ID ab der nächsten Bearbeitung im verschlüsselten Tresor (Schema 7).
Vorherige App-Versionen können diesen Stand nicht mehr öffnen.
„Visuell“ (Beta) zeigt Notizen in einer durchgehenden Schreibfläche.
Der Tagesrückblick im Tagebuch bietet ebenfalls „Lesen“, „MD bearbeiten“
und „Visuell“. Die App speichert weiterhin Markdown im vorhandenen Eintrag.
Auf dem Handy klappt die Liste nach der Auswahl ein. Mit „Liste“ oder
Strg/⌘ + K kommst du zurück zur Suche.

Tab fügt standardmäßig einen Tabulator am Cursor ein. Über die
Editor-Einstellungen neben der Hilfe kannst du für dein Konto stattdessen
die ganze Zeile einrücken lassen. Die Wahl liegt im Profil und gilt auch
auf anderen Geräten nach dem erneuten Laden.

- Markiere mindestens drei Markdown-Zeilen und wähle „In neue Notiz“.
  Der Dialog zeigt den Textanfang und übernimmt den bisherigen Ordner.
  „Link zur neuen Notiz hinterlassen“ ist standardmäßig aus. Aktivierst du
  die Option, ersetzt ein stabiler Notizlink die Auswahl in der Ausgangsnotiz.
  Erst beim Speichern verschiebt die App die genaue Auswahl. Der Vorgang
  nutzt keine Zwischenablage. Abbrechen erhält die Markierung im Editor.
- Öffne die Linkauswahl über das Linksymbol oder tippe `[[` und einen Teil des
  Titels. Wähle eine Notiz aus oder lege sie direkt aus der Auswahl an.
  Neue Notizlinks speichern die Ziel-ID als `[[…]]`. Die Vorschau zeigt den aktuellen Titel.
  Setze den Cursor in einen Link und öffne die Auswahl erneut, um den Titel zu
  aktualisieren oder das Ziel zu wechseln. Alte `[[Titel]]` bleiben lesbar.
- Bestätigte Datumsvorschläge verlinken auf den passenden Tag im Tagebuch.
  Das Ziel enthält immer das Jahr, auch wenn der sichtbare Text es auslässt.
  Markiere ein Datum, um es beim Verlinken zu übernehmen. Ohne Bestätigung
  bleibt der eingegebene Text unverändert.
- Auch `heute`, `gestern`, `morgen` und `übermorgen` zeigen Vorschläge.
  Bei ausgeschriebenen Wochentagen im Fließtext steht der letzte Termin
  vor dem kommenden. Eingaben mit `@` bleiben normaler Text.
- Im Markdown-Editor und unter „Visuell“ zeigt `24.12.` zuerst das Datum
  mit Jahreszahl und danach eine Variante mit Wochentag. `1.1` bleibt
  ohne Vorschlag. Bei einem vorangehenden Datum auf derselben Listenebene
  oder in derselben Tabellenspalte übernimmt der Vorschlag dessen Format.
- Schon bei `Montag` oder `Mo,` erscheint der nächste passende Wochentag
  nach dem vorherigen Datum, wenn es einen solchen Bezugspunkt gibt. Bei `Montag, 21.`
  oder `Mo, 21.` zählt das nächstgelegene passende Datum.
  In Listen und Tabellen dient das vorherige Datum auf derselben Ebene bzw.
  in derselben Spalte als Bezugspunkt. Nach dem 20. genügt dort auch `21.`.
  Tab oder ein Tipp übernimmt die Auswahl, die Pfeiltasten wechseln sie.
  Esc schließt die Liste und gibt Tab wieder frei. Pfeil runter zeigt die
  Liste am passenden Datum erneut. Im visuellen Editor lässt sich Text mit
  Kalenderlinks direkt weiterbearbeiten. In „Lesen“ öffnet der Link den Tag.
- Eine Liste mit MO, MI, FR schlägt wieder MO vor. Auch wiederholte
  Wochenmuster werden auf derselben Listenebene erkannt. Tab übernimmt den
  Vorschlag. Enter lässt ihn aus.
- Markiere 2 bis 366 Zeilen mit aufsteigenden Daten für „Zeitraum kopieren“.
  Die Kopie enthält die vollständigen Zeilen. „Gleiche Wochentage“ setzt
  um ganze Wochen fort, „Täglich fortsetzen“ ab dem nächsten Tag ohne Lücken.
  Ein eigenes Startdatum erhält die Abstände. Nach normalem Einfügen passt
  „Eingefügte Daten anpassen“ nur den eingefügten Block an. Prüfe die Vorschau,
  besonders bei fehlendem Jahr. Die Erkennung beschränkt sich auf deutsche
  Daten mit Punkten oder ISO-Daten am Zeilen- bzw. Listeneintragsanfang
  oder in einer einzelnen Tabellenspalte, bis 64.000 Zeichen.
- Über das Kalendersymbol kannst du ein Datum oder alle Tage eines Zeitraums
  mit „Mit Tagebuch verlinken“ einfügen. In „Lesen“ öffnet ein Klick den
  jeweiligen Kalendertag, auch wenn er noch leer ist. Über „Notizen“ kommst
  du zur Ausgangsnotiz zurück. Alternativ tippe `[[gestern`, `[[21.12.`
  (laufendes Jahr) oder `[[2026-12-21` und bestätige den Vorschlag „Tagebuch“.
  Das Ziel bleibt fest. Eigene Linktexte sind möglich, etwa
  `[Ausflug](diary-day:2026-12-24)`. Ohne Häkchen bleiben Daten normaler Text.
- Kalendersymbol → „Zeitraum“ legt eine Tabelle mit Datum und Notiz an.
  Anfang und Ende zählen mit, maximal 366 Tage. In einer leeren Tabellenzelle
  füllt „Spalte füllen“ die Spalte nach unten und hängt bei Bedarf Zeilen an.
  Belegte Zellen führen zum Abbruch. Strg/⌘ + Z nimmt die gesamte Änderung zurück.
- Nach `- Mi, 23.12.: Suppe` erzeugt Enter einen neuen Listenpunkt.
  Tab oder ein Tipp auf den Vorschlag ergänzt `Do, 24.12.: `. Schreib direkt
  weiter, um das Datum wegzulassen. Ohne Jahreszahl wird das nächstgelegene
  passende Datum angenommen. Bei Schaltjahren am besten das Jahr angeben.
- Enter führt auch nummerierte Listen, Aufgaben und Zitate fort. Ein weiterer
  Druck auf Enter beendet den leeren Punkt. Bei leeren Listenpunkten oder markierten
  Zeilen ändern Tab und Umschalt+Tab die Einrückung. Folgetage beziehen sich auf die jeweilige Listenebene.
  Bei offenem Datumsvorschlag mit „Einrücken“ oder Strg/⌘ + ] einen
  Unterpunkt beginnen. Enter auf einem leeren Unterpunkt führt eine Ebene
  zurück. Esc gefolgt von Tab verlässt den Editor.
- Die Werkzeugleiste lässt sich auf dem Handy seitlich scrollen. In Tabellen
  mit führenden `|` wechseln Tab und Umschalt+Tab die Zelle. Du kannst die
  Tabelle ausrichten und Zeilen oder Spalten ergänzen. Auch hier funktioniert
  die Datumsauswahl.
- ⌘B und ⌘I formatieren Text. ⌘Z und ⇧⌘Z machen Änderungen rückgängig und
  wiederholen sie. Unter Windows verwende Strg+B, Strg+I, Strg+Z und Strg+Y.
  Der Verlauf bleibt beim Wechsel zwischen Markdown und Lesen erhalten.
  Er liegt nur im offenen Editor und endet etwa beim Wechsel der Notiz,
  Sperren oder Neuladen.

### Tabellen direkt bearbeiten

Wähle in „Visuell“ oder „Lesen“ über einer Tabelle **Tabelle bearbeiten**. In „Visuell“ öffnet **Tabelle einfügen** zusätzlich eine neue Tabelle unter dem aktuellen Absatz. Klicke oder tippe
in eine Zelle. Mit Tab und Umschalt+Tab wechselst du zwischen Zellen. Esc und
danach Tab verlässt das Raster. „+ Zeile“ fügt unterhalb der aktuellen Zeile
eine neue ein, „+ Spalte“ rechts daneben. Zum Löschen ist eine Bestätigung
nötig. Die Ausrichtung gilt für die gesamte Spalte. Unter einem erkannten
Datum erscheint der Folgetag als Vorschlag in der Werkzeugleiste.

Die App speichert laufend. **Fertig** schließt den Editor. **Abbrechen** stellt
den Inhalt vom Öffnen der Tabelle wieder her. Zwischenstände können bereits
synchronisiert sein. Über „MD bearbeiten“ kannst du einzelne Schritte mit
Strg/⌘ + Z zurücknehmen, solange dieselbe Notiz geöffnet bleibt.

Der Editor unterstützt rechteckige Tabellen mit führenden `|`, Kopfzeile und
mindestens einer Datenzeile. Gestrichelte Zellen enthalten zum Beispiel Links
oder Code und sind vor direkter Eingabe geschützt. Eine bestätigte Löschung
der zugehörigen Zeile oder Spalte entfernt auch diese Zellen. Für Bilder,
Markdown-Formatierung, mehrzeilige Eingaben und komplexere Tabellen nutze
„MD bearbeiten“. Beim Einfügen in Zellen übernimmt die App nur Klartext.

Der visuelle Editor und die Tabellen teilen sich ein Modul, das beim ersten
visuellen Bearbeiten geladen wird. Fehlt es etwa offline,
bleibt der Quelltext nutzbar. Es gibt keine Änderung am Backupformat.

### Bilder in Notizen

Mit „Bild einfügen“ den Systemdialog öffnen. Je nach Gerät bietet dieser auch
die Kamera an. Am Desktop ein Bild an die gewünschte Stelle im Markdown ziehen.
In der Leseansicht fügt die App es am Ende ein und öffnet den Editor. Jeweils ein
JPEG oder PNG bis 16 MiB, 32 Megapixel und 16.384 Pixel Kantenlänge auswählen.
Der Browser kodiert das Bild ohne die ursprünglichen Metadaten neu und
verkleinert es auf höchstens 2048 Pixel Kantenlänge. Die Originaldatei selbst
wird nicht gesichert. In `![Bild](diary-image:UUID)` lässt sich „Bild“ durch
eine Beschreibung ersetzen. Der Markdown-Export enthält nur den Verweis.

Im visuellen Editor bleiben verschlüsselte Bilder im Absatz. Text vor und nach einem Bild lässt sich direkt bearbeiten. Das Symbol am Bild öffnet Alternativtext und Anzeigegröße. Im Markdown bestimmst du sie beispielsweise mit `![Bild](diary-image:UUID){width=320}`.
Auch `{height=180}` und `{width=320 height=180}` sind möglich. Beide Maße
zusammen geben den Rahmen vor. Das Seitenverhältnis bleibt erhalten, die
verfügbare Breite begrenzt die Anzeige. Erlaubt sind ganze Pixelwerte von
1 bis 4096. Diese Erweiterung ändert weder Bilddatei noch Anhangs-ID.
Die Schreibhilfe am Fragezeichen enthält eine Kurzreferenz und einen Link
zur ausführlichen Anleitung im neuen Tab.

Beim Entsperren werden keine Bildanhänge abgerufen. Vorschau und Backup
laden die benötigten Bilder bei Bedarf. Neu eingefügte Bilder sind bereits
vor dem Upload lokal sichtbar und werden mit dem Entwurf verschlüsselt
gesichert. Für ältere Bilder braucht die Vorschau eine Verbindung. Fehlt
ein Bild, erscheint ein Platzhalter. Ein unvollständiges Backup lädt die App
nicht herunter. Das gilt auch für die Sicherung vor einem Restore.
Pro Konto gelten 128 MiB und 1024 Dateien, pro verschlüsseltem Bild 4 MiB.

### Bilder entfernen

Solange der Editor geöffnet ist, lässt sich ein gelöschter Bildverweis mit
Undo wiederherstellen. Der nächste reguläre Start aus dem synchronisierten
Tresor prüft die Bild-IDs in allen Notizen und weiteren Textfeldern. Auch
eine kopierte ID genügt, damit das Bild erhalten bleibt. Beim Öffnen eines
lokalen Entwurfs und beim Import findet diese Prüfung nicht statt.
Bei längeren Prüfungen zeigt eine einklappbare Meldung den Fortschritt.
„Abbrechen“ oder eine Änderung am Tresor beendet die laufende Prüfung ohne
Teilergebnis. Beim nächsten regulären Entsperren beginnt sie von vorn.

Nicht mehr verwendete Bilder entfernt die App aus dem Bildkatalog. **Danach
sind sie auch in neuen .diary-Backups nicht mehr enthalten.** Bei Bedarf vor
dem Sperren ein Backup exportieren. Die 30 Tage auf dem Server sind eine
Sicherheitsfrist für verschlüsselte Dateien, kein Papierkorb mit Schlüsseln.
Erst der bestätigte Katalogwechsel startet die Frist für entfernte Bilder.
Bei Uploads ohne nachfolgende Bestätigung zählt der Uploadzeitpunkt.
Ein Restore stellt die Bilder vor der neuen Tresorversion bereit.

Nach erfolgreichem Speichern räumt PHP bis zu fünf fällige Dateien dieses
Kontos auf. Ein optionaler CLI-Lauf prüft alle fälligen Bilder. Für ältere
Offline-Entwürfe können Bilder fehlen, wenn sie auf einem anderen Gerät
entfernt wurden und die Frist abgelaufen ist.
Siehe [Betrieb und Umstellung](DEPLOYMENT.md#bildbereinigung).

## Speichern und Wiederherstellen

„Änderungen offen“ bedeutet, dass der letzte Stand möglicherweise nur im
Arbeitsspeicher liegt. Nach etwa 250 ms exportiert der Browser SQLite und
schreibt einen verschlüsselten Stand in IndexedDB. „Lokal verschlüsselt“
bestätigt diesen Schritt. Nach zwei Sekunden Schreibpause fordert die App den Upload an. Bei fortlaufender
Eingabe geschieht das spätestens nach zehn Sekunden, sofern der Browser die
Timer ausführt. Ein laufender Upload oder die lokale Verschlüsselung kann den
Start verzögern. Beim Wechsel in den Hintergrund versucht die App sofort zu speichern.
„Synchronisiert“ erscheint nach Bestätigung der aktuellen Änderung durch den
Server. Sperren und Abmelden warten auf ausstehende Arbeiten. Beim Verlassen
der Seite kann der Browser laufende Arbeiten abbrechen. Auch lokaler Speicher
kann gesperrt oder gelöscht werden.

Bei einem Fehler zuerst den lokalen Stand über „Backup exportieren“ sichern.
Auch wenn der Server den Upload mit HTTP 413 abweist, wird das verschlüsselte
Backup direkt im Browser erzeugt. Wenn SQLite bei 8191 Seiten keinen Platz
mehr findet, enthält der Export den letzten gültigen Stand einschließlich
lokaler, noch nicht hochgeladener Änderungen. Eine ausdrücklich abgewiesene
Eingabe fehlt darin. Bei vollem Tresor vor dem Löschen von Notizen den Download prüfen.
Gelöschte Daten geben Platz innerhalb von SQLite frei. Die Datei selbst kann groß bleiben.

Nach Neuladen und Anmeldung ist eine lokale Sicherung am Zeitstempel wählbar.
Dazu denselben Browser, dasselbe Profil, dieselbe Origin (inklusive Port) und
dasselbe Konto verwenden. Ein Serverkontakt ist zum Anmelden und Öffnen nötig.
Erkennt die App beim nächsten Serverkontakt eine abgelaufene Sitzung,
kehrt sie zur Anmeldung zurück. Bei offenem Tresor sichert sie zuerst
ausstehende Änderungen. Schlägt das fehl, den Tab geöffnet lassen. Ein anderer Tab kann noch aktiv sein.

Bei einem Versionskonflikt zuerst das lokale Backup herunterladen, dann
„Serverstand laden“ wählen, bestätigen und den Serverstand entsperren. Es gibt
keine automatische Zusammenführung. Benötigte Notizen vor dem Wechsel als
Markdown exportieren, einzelne Tageswerte manuell übertragen. Veraltete lokale
Sicherungen erst nach Prüfung löschen. Bei einer fehlenden Upload-Antwort
akzeptiert der Client einen später gemeldeten Konflikt nur dann als Erfolg,
wenn die Bytes auf dem Server mit dem gesendeten Stand übereinstimmen.

Regelmäßig unter „Sicherung“ ein vollständiges verschlüsseltes Backup
herunterladen. Bei einem Konto ohne Tresor auf „Tresor anlegen“ direkt
„Backup importieren“ wählen, die .diary-Datei auswählen, ihr Passwort eingeben
und nach der Prüfung bestätigen. Das Backup-Passwort bleibt das Tresor-Passwort.
Warte auf „Synchronisiert“, bevor du den Tab schließt.

Für einen bestehenden Tresor unter „Sicherung“ die Datei wählen und das Passwort
**dieser Datei** eingeben. Nach Prüfung von Authentizität, Schema und
SQLite-Integrität das Ersetzen bestätigen. Die App startet dann
einen Download des alten Stands und verschlüsselt die importierten Daten
unter dem aktuellen Tresor-Passwort. Vorher eine eigene Sicherung prüfen,
da der Browser Downloads blockieren kann. Eine Wiederherstellung ersetzt
alle Einträge, Felder und Notizen.

## Technik und Vertrauensgrenzen

- PHP verwendet PDO, Sessions, bcrypt (Kostenfaktor 12) und einen zufälligen
  CSRF-Token. Kein öffentliches Registrieren, keine PHP-Pakete erforderlich.
  Maximal 15 Fehlversuche je Konto und Quell-IP im 15-Minuten-Fenster.
  Proxys können dadurch mehrere Nutzer gemeinsam betreffen. Die Sitzung läuft
  nach zwei Stunden ohne authentifizierte Tresor-, Anhang- oder Profilanfrage oder spätestens 24 Stunden nach dem Login ab, ggf. früher
  durch serverseitige Bereinigung. Cookies sind HttpOnly und SameSite=Strict.
- `GET /api/session` liefert Login-Status und Token. `POST /api/login` wechselt
  Sitzungs-ID und Token. `POST /api/logout` beendet die Sitzung. Alle Anfragen
  außer der Session-Abfrage brauchen `X-CSRF-Token`. `HEAD /api/vault` liefert
  nur Metadaten, `GET` den gesamten Tresor, bei leerem Konto 204. Revision in
  `X-Vault-Revision`. `PUT` ersetzt den Stand, `PATCH` aktualisiert verschlüsselte
  Seiten. Beide erfordern `If-Match` mit der numerischen Revision (anfangs 0).
  Prüfung und Speicherung laufen unter `BEGIN IMMEDIATE`. Bei Abweichung HTTP 409.
  Der Header `X-Diary-Images` enthält `unchanged` oder die SHA-256-Prüfsumme
  der zuvor mit `POST /api/image-changes` übermittelten Änderungen. Jeder
  Eintrag enthält `add` oder `remove`, UUID und SHA-256 des verschlüsselten
  Bilds. Die Sitzung hält höchstens einen vorbereiteten Änderungssatz.
  Die Datenbank speichert nur Löschkandidaten. Der Server sieht die
  Änderungen, kann die Verweise im verschlüsselten Inhalt aber nicht prüfen.
- `GET /api/profile` und `PUT /api/profile` arbeiten nur für das angemeldete
  Konto mit CSRF-Token. Eine veraltete Profilrevision ergibt HTTP 409.
- Bei einer vorgelagerten HTTP-413-Antwort versucht der Browser mit einem
  leeren `POST /api/upload-limit` einen festen Hinweis im App-Log zu hinterlegen.
  Die Anfrage erfordert eine gültige Sitzung und den CSRF-Token.
- `frontend/database.ts` migriert in Transaktionen über `PRAGMA user_version`.
  Version 1 legt entries, fields, answers und notes an. Version 2 ergänzt den
  Notizordner, Version 3 das optionale Zeichen für offene Fragen und Version 4
  stabile Notiz-IDs. Beim Öffnen werden ältere Sicherungen bis Version 4 migriert.
  Weitere Versionen kommen bei Bedarf hinzu. Version 5 speichert den Bildkatalog,
  Version 6 die Pins und Version 7 die zuletzt bearbeitete Notiz-ID.
  Die Datenbank lebt in sql.js/WASM, die persistente Datei
  `server.sqlite` enthält Konten, unverschlüsselte Profile, Login-Limits, Metadaten und verschlüsselte
  Tresore. IndexedDB enthält verschlüsselte Dateien, Zuordnungs- und
  Versionsdaten sowie IDs, Größen und Prüfsummen der verschlüsselten Bilder. Die App persistiert keine Entschlüsselungsschlüssel.
  JavaScript kann eine vollständige RAM-Löschung nicht garantieren.
- DIARY001 und DIARY002 verwenden PBKDF2-HMAC-SHA-256 mit festen 600.000
  Iterationen, zufälligem Salz (16 Bytes), UTF-8-Passwort und einem nicht
  exportierbaren AES-256-GCM-Schlüssel. Jede Verschlüsselung erhält eine
  neue zufällige 12-Byte-IV und ein 16-Byte-Tag. Siehe
  [OWASP zur Passwortableitung](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
  und [Web Crypto zu AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams).
- Ab dem ersten Bild ergänzt Schema 5 die Tabelle `images`. Pro Bild liegen
  darin eine zufällige UUID, Länge, SHA-256 des verschlüsselten Anhangs und
  ein separater zufälliger AES-256-Schlüssel. Die verschlüsselte Datei enthält
  `DIMG0001`, eine zufällige 12-Byte-IV und AES-GCM-Geheimtext mit 16-Byte-Tag.
  Header einschließlich IV und die ASCII-UUID bilden die Zusatzdaten.
  `GET/PUT api/attachments/UUID` erfordern Sitzung und CSRF-Token. Der Server
  sieht IDs, Größen und Zugriffe. Ein Restore kann dieselben Bilddateien
  wiederverwenden. Kopien sind dadurch über Konten hinweg zuordenbar.
- `DIARY003` bündelt bei Bildern den verschlüsselten Tresor und die separaten
  verschlüsselten Dateien. Nach der Kennung folgt die Tresorlänge (uint32
  Big Endian), dann der Tresor, dann alle Bilder nach ID sortiert. Der
  authentifizierte Katalog in SQLite bestimmt Reihenfolge, Länge und Prüfsumme.
  Der Import prüft jedes Bild vor der Bestätigung. Anschließend werden alle
  Dateien vor dem Tresor bereitgestellt. Alte Clients können Schema 5 und
  Bildbackups nicht lesen.
- `DIARY001` ist das vollständige Backup ohne Bilder. 8 ASCII-Bytes, Salz, IV, danach
  die verschlüsselte SQLite-Datei samt Tag. Die ersten 36 Bytes sind
  authentifizierte Zusatzdaten. Maximal 32 MiB inklusive Hülle.
- `DIARY002` ist das Synchronisationsformat. 8 ASCII-Bytes, Salz, IV und
  ein Tag über eine leere Nachricht mit den ersten 36 Bytes und der geordneten
  Folge aller Seiten-IVs und -Tags als Zusatzdaten. Danach je Seite 12 Bytes
  IV, 4096 Bytes Geheimtext und 16 Bytes Tag. Jede Seite bindet Format, Salz
  und Seitenindex (uint32, Big Endian, ab 0) als Zusatzdaten ein. Unveränderte
  Seiten werden unverändert übernommen. Vor Entschlüsselung der Seiten prüft
  der Client die authentifizierte Liste. Ein lokaler Rettungsexport in diesem
  Format kann ebenfalls eingespielt werden.
- PATCH überträgt den neuen 52-Byte-Kopf, die neue Seitenzahl und sortierte
  Paare aus Index und verschlüsseltem Seitensatz. Zahlen sind uint32 Big Endian.
  Die Basis ist der letzte bestätigte Serverstand. Erstübertragung, Restore und
  ungünstige Deltas verwenden PUT. Über 8136 Seiten bleibt bis zur 32-MiB-Grenze
  nur das vollständige Format möglich. PHP kann nur die äußere Struktur prüfen.
  Die verwendete Kryptografie und das Protokoll wurden nicht unabhängig auditiert.
- Der Server sieht Konto, Zeit, Dateigröße und welche Seiten sich ändern.
  Die App verhindert keine Rückgabe eines kompletten alten, gültigen Tresors
  durch einen böswilligen Server. Ein aktiv manipulierter Server kann zudem
  JavaScript austauschen und damit Klartext oder Passwort abgreifen. HTTPS und
  optionale separate HTTP Basic Auth lösen dieses Vertrauensproblem nicht.
  Auch Browsererweiterungen, Eingabehilfen, Passwortmanager und das Endgerät
  liegen außerhalb der Kontrolle der App.

## Entwicklung und Betrieb

Der Notizeditor verwendet CodeMirror 6 mit Lezer für Markdown, Verlauf und
Vorschläge. @susisu/mte-kernel bearbeitet Tabellen im Quelltext. Für die
direkte Bearbeitung verwendet die App die Tabellenschemata und Befehle von
Milkdown und ProseMirror. Sie erhalten ausschließlich eine Tabellenstruktur
mit Textknoten. Der gespeicherte Notiztext bleibt Markdown. Die zugehörigen
npm-Archive samt transitiven Paketen liegen in `vendor/`. Das Lockfile verweist
auf die Dateien und enthält die Integritätswerte. Der Update-Befehl pflegt
die Archive, das Lockfile und die npm-Lizenzhinweise gemeinsam.

Lokal Composer, PHP ab 8.2 und Node 24 verwenden. Für die Browserprüfungen Chrome installieren.
Mit diesen Voraussetzungen funktioniert die Installation auch ohne Netz.

```sh
npm ci --offline --no-audit
COMPOSER_DISABLE_NETWORK=1 composer install
COMPOSER_DISABLE_NETWORK=1 composer build
```

Alle npm-Archive einschließlich plattformspezifischer Pakete liegen in
`vendor/`. Die Versionsnummern stehen in `package.json`, die lokalen
Pfade in `package-lock.json`. `node --test tests/vendor.test.mjs` prüft
die Vollständigkeit und Integrität. Symfony 7.4 LTS stellt HTTP-Routing und
Konsolenbefehle bereit. Die Composer-Archive liegen in `php-packages/`.
### npm-Abhängigkeiten aktualisieren

Mit Node 24, npm und `tar` eine oder mehrere bestehende direkte Abhängigkeiten
auf eine exakte Zielversion setzen. Scoped-Paketnamen und Entwicklungsabhängigkeiten
werden unterstützt.

```sh
npm run deps:update -- --dry-run preact@10.29.8 typescript@5.9.3
npm run deps:update -- preact@10.29.8 typescript@5.9.3
npm run deps:check
```

Die Beispielversionen durch die gewünschten Zielversionen ersetzen. Der Update-Schritt
braucht Netz für die npm-Registry. Er übernimmt die vorhandenen lokalen Archive,
lädt neue Archive, prüft deren Integrität und erzeugt die npm-Lizenzhinweise
in `THIRD_PARTY_NOTICES.md`. Nach einer erfolgreichen Offline-Installation mit
leerem Cache übernimmt er die Änderungen und entfernt ersetzte Archive.
`--dry-run` führt dieselben Prüfungen in einem temporären Verzeichnis aus.
`deps:check` prüft die Archive und die Lizenzhinweise im aktuellen Checkout
ohne Netz. Die vier Bestandteile gemeinsam committen, wenn sich die Version ändert.

Mit nvm im Projektordner `nvm use` ausführen, falls die Shell die Version
aus `.nvmrc` beim Verzeichniswechsel nicht automatisch aktiviert.
Prettier und ESLint gehören zu den devDependencies. Der Build übernimmt
nur die gebündelten Assets und die in `bin/build.mjs` ausgewählten Dateien.
`npm run lint` prüft das Frontend, `composer analyse` startet PHPStan.
Mit `npm run format:check -- <Datei>` und `npm run format -- <Datei>`
lässt sich Prettier gezielt auf bearbeitete Dateien anwenden.

Nach `npm ci` erzeugt `composer build` über `bin/build.mjs` den Produktionsbuild inklusive PHP-Autoloading und Typprüfung. Für das Deployment genügt `composer deploy`. Composer startet lokal `bin/deploy.mjs`, das den Build selbst ausführt. [Ablauf und lokale Vorschau](DEPLOYMENT.md#was-beim-deployment-passiert)
`npm run dev` baut bei Änderungen neu. Parallel `npm run serve` starten und die
PHP-Seite neu laden. `npm test` und `npm run bench` verwenden den zuletzt
gebauten Stand. Details und Messwerte in [VALIDATION.md](VALIDATION.md).

Für Apache gilt die [Deployment-Anleitung](DEPLOYMENT.md). Die Beispiele für
[Apache](examples/apache.conf) und [PHP-FPM](examples/fpm.conf) verwenden das
gebaute Paket mit privatem App-Ordner neben `httpdocs/`.
