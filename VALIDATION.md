# Prüfstand

Mit Node 24, PHP ab 8.2 mit PDO SQLite, Composer, Python 3 und Chrome im Projektordner ausführen.

```sh
npm ci
COMPOSER_DISABLE_NETWORK=1 composer install
npm run format:check
composer format:check
composer analyse
composer build
node tests/deployment.mjs
node tests/ssh-session.mjs
python3 tests/password.py
php -l bin/console
php -l .php-cs-fixer.dist.php
find src public bin examples tests -name '*.php' -exec php -l {} \;
npm test
```

`tests/format-staged.test.mjs` führt einen gemischten Commit in einem
temporären Repository aus. Der Test prüft die Hook-Aktivierung, teilweise
vorgemerkte Dateien, Ausführungsrechte von `bin/console` und den Abbruch
ohne Indexänderung bei fehlerhaftem PHP oder TypeScript.

Der Deployment-Test arbeitet mit temporären Daten. Er prüft DOCROOT, den privaten Datenpfad, Rechte, Protokollierung, Backups, den Composer-Autoloader und den Schutz vor Rückspielen eines Altstands. Der CLI-Test prüft Eingabeaufforderungen, Abbruch, abweichende Bestätigung und Passwortwechsel mit deaktiviertem exec und FFI. Playwright nutzt einen lokalen PHP-Server und eigene Konten. Die UI-Tests prüfen die Wiederherstellung beider älteren SQLite-Schemata und den direkten Import bei der Ersteinrichtung. Dabei werden eine beschädigte Datei, ein falsches Passwort, Abbruch, ein konkurrierender Tab sowie erneutes Entsperren geprüft.

`node tests/deployment.mjs` baut das Apache-Layout in temporären Ordnern auf und prüft PHP-Pfadfreigaben, Startfehler, Dateirechte, Datenbankerhalt und Backups. `node tests/ssh-session.mjs` nutzt einen lokalen SSH-Ersatz.

Der Build erzeugt ein Apache-Paket mit dem privaten App-Ordner neben dem
Webroot. Die Paketprüfung deckt auch einen auf den Webroot beschränkten
`open_basedir`, die Ersteinrichtung und den Schutz einer fehlenden
Zieldatenbank bei Updates ab. Sie simuliert außerdem alte Composer-Hilfsdateien
und prüft, dass der Release-Wert nach der Bereinigung wieder stimmt und
Symlinks zum Abbruch führen.

Symfony 7.4 wurde im Apache-Paket mit PHP-FPM und einem auf Webroot und
privaten Ordner beschränkten `open_basedir` lokal geprüft. Auf dem Zielserver
bestätigte die HTTPS-Abnahme den Release-Wert, die CSP-Nonce, die öffentliche
Sitzungsroute und das Manifest. Web-PHP legte die leere SQLite-Datenbank im
privaten Ordner an. Die Wiederherstellung des Nutzer-Backups erfolgt getrennt.

## Tooltips und Zielnotizen

Am 29.12.2026 mit isolierten Konten in Chrome geprüft. Der lokale Scan mit
axe-core 4.7.0 aus dem npm-Cache lief bei 1400 × 820 und 375 × 820 Pixeln.
Geprüft wurden Login, Tresoreinrichtung, visuelle Tagesnotizen, Lesen,
Markdown-Notiz, Verschiebedialog, visuelle Notiz und Profil. Die Regeln
für WCAG 2.0 und 2.1 A/AA sowie Best Practices meldeten zunächst eine
fehlende Hauptüberschrift beim Login, eine übersprungene Ebene in der
Notizliste und einen scrollbaren Bereich ohne erkannten Tastaturzugang.
Nach Korrektur der Überschriften und explizitem Tabulatorzugang zum Text
meldete der erneute Scan in diesen Ansichten keine Verstöße. Das Prüfwerkzeug
ist keine Projektabhängigkeit.

Sichtprüfung anhand der Desktop- und Mobilansichten mit Standardfarben.
Beschriftungen und Fokusrahmen bei Login und Verschieben sind sichtbar.
Die mobilen Werkzeugbuttons haben laut CSS 42 × 42 Pixel. Die schmalen
14-Pixel-Griffe zum Ändern der Größe erscheinen nur bei großem Fenster und
feinem Zeiger. Sie sind auch per Pfeiltasten bedienbar. Der Scan ersetzt
weder eine vollständige WCAG-Prüfung noch Tests mit Screenreader, echten
Bildschirmtastaturen und den nativen Auswahlmenüs auf iOS und Android.

Build, TypeScript, ESLint, Prettier und 19 Node-Tests bestanden. In mehreren
Läufen bestanden 19 ausgewählte Playwright-Fälle einschließlich Desktop und
Mobilansicht, CSP/WASM, Login, CSRF, Nutzertrennung, Synchronisation,
Konflikten und Restore. Die alte Prüfung des nativen `title` bei den
Notizmetadaten wurde nach dem ersten Lauf auf den sichtbaren Hinweis und
das Fehlen eines doppelten Hinweises umgestellt und erneut ausgeführt.

Nach dem Build lassen sich die gezielten Bedienprüfungen wiederholen.

```sh
npx --no-install playwright test tests/ui.spec.ts -g 'icon hints|move three|visual diary tools|touch links|mobile note editor|mobile editor gestures|mobile visual editor'
```

- Passwortsymbol mit der Maus und per Tab erreichen. Hinweis mit Escape
  schließen, Fokus und Aktivierung per Enter prüfen. Im mobilen Editor muss
  der erste Tap auf die Hilfe den Dialog ohne zusätzlichen Hinweis öffnen.
- Im Markdown-Editor mindestens drei Zeilen markieren. Nach Abbruch oder
  abgewiesenem Titel den unveränderten Text prüfen. Neue Notiz anlegen und
  anschließend eine bestehende als Ziel wählen. Zielinhalt, Absatzabstand,
  Link und Quelle nach erneutem Entsperren prüfen.
- Beim visuellen Link den langen Kontakt mit synthetischen Pointer-Ereignissen
  prüfen. Nur der kurze Tap soll das Aktionsmenü öffnen. Für die Abnahme auf
  Geräten gilt weiterhin der Abschnitt [Visueller Reiter](#visueller-reiter).

## Sicherheitsaudit

Nach dem Build aus dem Projektordner ausführen. Die folgenden Tests nutzen
temporäre Daten. Der Playwright-Filter wählt acht Browserfälle und einen
API-Fall aus. Für den vollständigen Lauf gilt weiterhin `npm test`.

```sh
node tests/deployment.mjs
node tests/ssh-session.mjs
python3 tests/password.py
php tests/login-limits.php
node --test tests/vendor.test.mjs
python3 tests/apache.py
npx --no-install playwright test tests/ui.spec.ts tests/zz-api.spec.ts -g 'visual defaults|password changes|delayed upload|failed upload|logout in another tab|restore only after|external links omit|session, CSRF'
```

Der Deployment-Test setzt die HTTPS-Variable im PHP-CLI-Prozess.
`tests/apache.py` baut zusätzlich mit `assemble` aus den aktuellen Quellen,
Assets und dem gebauten Produktions-Vendor-Verzeichnis ein temporäres Paket
unter `/tmp`. Als normaler Benutzer ohne sudo starten. Benötigt werden
Python ab 3.10, OpenSSL mit `req -addext`, PHP-FPM im PATH und Apache 2.4
mit den in `configure()` aufgeführten dynamischen Modulen. Die Vorgaben
für `HTTPD`, `APACHE_MODULES` und `APACHE_MIME` sind `httpd`,
`/usr/libexec/apache2` und `/etc/apache2/mime.types` (macOS).
Der Test startet drei FPM-Pools an Unix-Sockets und Apache auf vier freien
Loopback-Ports. Er prüft das `__Host-`-Sitzungscookie bei Login,
Passwortwechsel und Logout sowie die Ablehnung des alten Namens. Zwei
Pools erzwingen separat eine fremde Cookie-Domain und den alten Pfad
`/diary/`. Beide müssen den Login ablehnen. Er prüft das temporäre Zertifikat mit einem auf TLS 1.2
begrenzten Client. HTTP erreicht absichtlich die Anwendung. Die öffentliche
Umleitung, TLS 1.3 und ein vorgeschalteter Proxy bleiben separat zu prüfen.

Für den aktuellen Advisory-Stand werden die Paketlisten online abgefragt.

```sh
date -u
git rev-parse HEAD
shasum -a 256 package-lock.json composer.lock
npm --version
npm audit --json
composer --version
composer audit --locked --format=json
```

Zeitpunkt, Anwendungsstand, Versionen, Prüfsummen, Befehle und vollständige
JSON-Ausgaben zusammen unter `tests/evidence/` mit neuem Datum ablegen.
Bei fehlender Verbindung die Prüfung als offen vermerken. Die lokale
Archivprüfung bleibt unabhängig davon möglich. Der [Auditbericht](SECURITY-AUDIT.md)
beschreibt den Umfang und die offenen Prüfungen am Hostingziel.

## Ordner, Passwörter und Offline-Build

- Die Browserprüfungen benennen einen übergeordneten Ordner bei offenem Editor um, schreiben anschließend weiter und prüfen beide Pins nach erneutem Entsperren. Der Test für Notizlinks prüft auch den aktuellen Titel in den Tagesnotizen.
- Die Datumstests prüfen die Grenze zwischen `1.1` und `1.1.`, die Position des visuellen Editors und die Auswahl der zweiten Variante im Markdown-Editor. Bei zwei identischen Kalenderlinks wird mit emuliertem Touch nur das zweite Ziel geändert. Die Textauswahl legt der Test programmatisch an.
- Die Touch-Tests prüfen das Linkmenü auch bei unterdrücktem `click` auf dem Textlink sowie die Datumsaktion bei einer rückwärts markierten zweiten Datumsangabe weit unten im Text. Sie messen den Leistenrand während des Scrollens, den Seitenwechsel, Ausblenden und Wiedererscheinen sowie den DOM-Treffer vor einem Tap per Bildschirmkoordinaten. Zusätzlich werden internes Scrollen des Markdown-Textfelds und der Seitenwechsel am visuellen Cursor geprüft.
- Der Test verändert Höhe und Versatz des Visual Viewport in Chrome mit Touch-Emulation, teilweise ohne Ereignis. Die native Tastaturanimation und eine Überdeckung durch das Kopiermenü bleiben auf iPhone und Android zu prüfen. [Geräteprüfung und Quellen](MOBILE-VORSCHLAEGE.md#abnahme-auf-physischen-geräten)
- Die Linktests in Chrome und Playwright-WebKit prüfen einen Tap ohne nachfolgenden Klick, eine programmatisch veränderte Auswahl während des Taps und eine Teilauswahl im zweiten von zwei gleichen Weblinks nach dem Scrollen. Ein Kalenderlink mit spitzen Klammern im Markdown bleibt auch in der geschützten Vorschau bearbeitbar. Die native Textauswahl und das Kopiermenü in Safari auf einem iPhone stehen zur Geräteprüfung aus.
- Die Positionierung verwendet Browser-APIs und lokale Berechnungen. Der npm-Paketbestand ist unverändert. `npm run deps:check` und eine isolierte Installation mit leerem Cache über `npm ci --offline --ignore-scripts --no-audit` prüfen die lokalen Archive.
- „workspace history“ prüft bei 390 Pixeln eine Kette aus Notiz, Tagesnotizen und Rückverweis. Sie prüft den Abstand der Zurück-Schaltfläche in beiden Details, Wechsel über die Modulleiste, Browser-Zurück und -Vorwärts, einen direkten Kalender-Hash und den Verlauf nach erneutem Entsperren.
- Die Editorprüfung kontrolliert die Tab-Reihenfolge, die Altersgrenze von zwei lokalen Kalendertagen und die gespeicherten Profileinstellungen nach einem Reload.
- Der Linktest kontrolliert ausgehende Browseranfragen aus der Lese- und visuellen Ansicht auf einen fehlenden Referer, prüft blockierte Fremdbilder und ruft das lokal ausgelieferte Favicon ab.
- Der Passworttest prüft ein falsches Tresor-Passwort, beide Wechsel, die erneute Anmeldung und die erhaltenen Tagesnotizen. Die Testseite überwacht Anfragen auf das Tresor-Passwort. Der API-Test prüft CSRF und die Mindestlänge beim Login-Passwortwechsel.
- Der Testserver setzt 481 Sekunden für den Tresor. `python3 tests/password.py` prüft abweichende Login-Zeitlimits, den Abbruch vor dem Löschen, die Entfernung von Profil, Tresor und Bildordner sowie die Vergabe einer neuen Konto-ID.
- Der Offline-Build mit leerem npm-Cache und leerem Composer-Verzeichnis erzeugte auf macOS mit Node 24 dieselben Assets. `tests/vendor.test.mjs` verifiziert alle Archive einschließlich der optionalen Plattformpakete. Andere Betriebssysteme wurden nicht ausgeführt.

## Markdown-Editor

Der Playwright-Test „Markdown editor“ prüft in Chrome Überschrift und
Fließtext, Autosave, Leseansicht, Fokus, Undo/Redo und Cursorposition. Er prüft
auch Wikilinks, Folgetag, Einrückung, Aufgaben, Datumsauswahl in Tabellen,
Tab-Navigation, Zeilen und Spalten sowie beide Tab-Modi und die gespeicherte
Auswahl nach erneutem Entsperren. Screenshots
entstehen bei 1400 und 390 Pixeln Breite. Das ersetzt keinen Test der
Bildschirmtastatur auf iOS. Die Datumstests lassen sich zusätzlich mit
`TZ=Europe/Berlin node --test tests/dates.test.mjs` ausführen.

Beim Verschieben einer Auswahl prüfen die Tests die Mindestzahl markierter
Zeilen, die Vorschau, Abbrechen mit erhaltener Markierung, doppelte Titel,
Ordnerübernahme und den Ausgangstext nach einem Reload. Die Testdatei
enthält Windows-Zeilenumbrüche und ein Emoji.

## Bilder und verschachtelte Listen

Der Chrome-Test für die Bild-Zwischenablage prüft das Einfügen am Cursor
in „Visuell“ und „MD bearbeiten“ sowie den Bild-Button in „Visuell“.
Beim nativen Ausschneiden liest er PNG und Markdown-Verweis aus der
Zwischenablage. Bei einem abgelehnten Schreibvorgang bleibt das Bild in der
Notiz. Der Test kopiert in eine zweite Notiz, fügt separat ein PNG ohne
Verweis ein und prüft nach dem Neuladen Alternativtext und Anzeigegröße.
Desktop-Ziehen und Rückgängig werden mit dem Browser-Zeigegerät geprüft.
Ein gültiger Verweis ohne Anhang erscheint als Platzhalter.

```sh
npx --no-install playwright test tests/ui.spec.ts -g 'note images insert|visual diary tools'
```

Die Playwright-Tests verwenden erzeugte JPEG-Daten und das lokale PNG-Icon.
Sie prüfen Dateidialog, Ablehnung eines falsch benannten SVG, Drag & Drop,
verschlüsselte Übertragung, Upload-Abbruch, Rettungsexport, erneutes Öffnen
eines lokalen Stands und paralleles Schreiben bei verzögerter Bildbestätigung.
Der Desktop-Test zieht eine PNG-Datei über die freie Editorfläche, prüft das
Bild nach einem Reload und macht einen zweiten Drop in der Leseansicht rückgängig.
Eine zweite Browsersitzung öffnet die Leseansicht bei 390 Pixeln Breite.
Der Importtest verwirft abgeschnittene und veränderte DIARY003-Dateien und
prüft die Wiederherstellung auf einem leeren und auf einem bestehenden Konto.
Die API-Tests prüfen die Sitzung, CSRF, Nutzertrennung, Größenlimit und
wiederholte sowie widersprüchliche Uploads. Der Deployment-Test prüft die
Begleitdateien des CLI-Backups. Reale Kameradialoge und die Speichergrenze
eines Mobilgeräts sind damit nicht getestet.

Die Tests `lockedtimer` und `lockedresume` sperren den Tresor per
Browseruhr und entfernen danach die Cookies. Sie prüfen die Reihenfolge
von Anmeldung und einmaligem Entsperren im sichtbaren Desktop-Tab und
bei simulierter Rückkehr in der Mobilansicht. `tests/password.py` prüft
mit künstlich gealterten PHP-Sitzungen die Restzeit und beide Login-Grenzen.

Die Editor-Tests prüfen außerdem Datumsvorschläge beim Wechsel zwischen
Listenebenen, das Ausrücken leerer Unterpunkte und die Ordnerfilter.
Die Datumsprüfung umfasst Wochentage, Schaltjahre, Jahreswechsel und
Zeitumstellung. Im Browser werden die Schreibhilfe, die mobile Notizliste,
ein Tipp auf einen Vorschlag in der zweiten Tabellenspalte, das Füllen
eines Zeitraums, das Ablehnen belegter Zellen und Undo geprüft.

## Upload-Zeitpunkt und Größenlimits

Playwright prüft zwei Sekunden Schreibpause, die Frist von zehn Sekunden,
ein blockiertes Verschlüsseln, überlappende Eingaben, einen verzögerten
Upload, eine verlorene Bestätigung, zwei Tabs und das Sperren vor Ablauf
des Timers. Die lokale Sicherung wird weiterhin nach 250 ms angestoßen.

Bei der früheren Grenze von 32 MiB ergaben sich mit PHP 8.6.1 und 256M memory_limit zwei
verschiedene Ergebnisse.

- PHP-FPM las mit post_max_size=8M über einen privaten FastCGI-Socket
  per PUT und PATCH jeweils exakt 33.554.432 Bytes aus php://input.
  Länge und SHA-256 stimmten. Dieser Test enthält keinen vorgeschalteten Proxy.
- Der integrierte PHP-Server lehnte mit 8M einen fast 32 MiB großen PUT
  mit HTTP 413 ab. Mit 32M bestanden die API-Tests für einen PUT mit
  8136 Seiten und einen PATCH mit 8127 geänderten Seiten. Der danach
  heruntergeladene Stand wird byteweise geprüft.

Mit der neuen Containergrenze von 33 MiB und `post_max_size=34M` bestand
der API-Test am lokalen PHP-Server mit 8192 Seiten per PUT und 8183
geänderten Seiten per PATCH. Der Download stimmt byteweise überein.
Neue DIARY001-Uploads, 8193 Seiten und mehr als 33 MiB wurden abgewiesen.
Der Apache- und Proxy-Pfad beim Hoster ist separat zu prüfen.

Der UI-Test erzeugt aus einem echten Testexport einen DIARY001-Tresor mit 8191
SQLite-Seiten, simuliert HTTP 413 und versucht eine zu große Eingabe.
Er exportiert die letzte gültige Fassung über die Fehlermeldung, prüft
Entschlüsselung, SQLite-Integrität und Inhalt, wiederholt den Upload und
spielt die DIARY002-Rettungsdatei über die UI wieder ein. Nach Reload
und Entsperren benötigt eine gleich lange Änderung 4184 Bytes per PATCH.
Ein weiterer PATCH erweitert die Datei auf 8192 Seiten. Bei 390 Pixel Breite
bleibt eine abgewiesene Eingabe kopierbar. Nach erneutem Laden ist der
letzte gültige Text vorhanden.

## Größenvergleich für Tagesnotizen

`node --test tests/entry.test.mjs tests/crypto.test.mjs` prüft mit
synthetischen SQLite-Daten unter Node 24 die Containergrenzen, UTF-8,
leere und identische Eingaben, Überlaufseiten und PATCH-Größen.
Bei 8136, 8137, 8191 und 8192 Seiten ergibt eine geänderte Seite jeweils
4184 Bytes. Die Messung verwendet die echte Verschlüsselung ohne HTTP.

Der Vergleich verwendet 30 Einträge und zwölf Änderungen am selben Tag.
Abwechselnd werden zwei ASCII-Zeichen durch ein gleich langes UTF-8-Zeichen
ersetzt und ein Zeichen angehängt. Jeder Stand gilt sofort als bestätigt.

| Zeichen je Eintrag zu Beginn | Vorher in Bytes | Jetzt in Bytes |
| ---------------------------: | --------------: | -------------: |
|                          100 |          99.744 |         74.976 |
|                       50.000 |         624.000 |        376.320 |

Die Werte hängen von der Seitenbelegung und den Eingaben ab. Die zusätzliche
SQL-Abfrage kostet Rechenzeit. Diese Messung belegt keine Beschleunigung
auf Mobilgeräten und keine Verringerung des Energieverbrauchs.

## Frühere Messung der Synchronisation

`npm run bench` verwendet den letzten Produktionsbuild.

Je Größe drei einzelne Zeichenwechsel in denselben Tagesnotizen. Zusätzliche
synthetische Markdown-Dateien vergrößern die Datenbank. Die Spalten zeigen
die vollständige Dateigröße mit beiden Formaten, den neuen Request-Body ohne
HTTP-Header und die Medianzeiten des neuen Verfahrens. Die lokale Zeit beginnt
mit der Eingabe und umfasst die Wartezeit von rund 250 ms. Die Gesamtzeit
enthält die Bündelung von rund 1,1 s. Die Uploadzeit stammt aus Resource Timing.

| SQLite-Seiten | DIARY001 in Bytes | DIARY002 in Bytes | PATCH in Bytes |  Lokal | PATCH |   Gesamt |
| ------------: | ----------------: | ----------------: | -------------: | -----: | ----: | -------: |
|             8 |            32.820 |            33.044 |          8.312 | 258 ms |  6 ms | 1.111 ms |
|           264 |         1.081.396 |         1.088.788 |          8.312 | 265 ms |  7 ms | 1.117 ms |
|         1.034 |         4.235.316 |         4.264.268 |          8.312 | 277 ms | 10 ms | 1.132 ms |
|         2.572 |        10.534.964 |        10.606.980 |          8.312 | 300 ms | 18 ms | 1.159 ms |

Beim größten Beispiel änderten sich zwei SQLite-Seiten. Beim alten
Gesamtexport unterschieden sich 99,61 % der verschlüsselten Bytes. Der
vollständige Upload dauerte lokal im Median 77 ms. Der erste große Testlauf
blieb mit den PHP-Standardlimits im Zustand „Lokal verschlüsselt“. Nach
Setzen von post_max_size=34M und memory_limit=256M liefen beide Messreihen
durch. Die konkrete Grenze wurde dabei nicht einzeln isoliert.

Die Ergebnisse gelten für Loopback und diesen Bearbeitungsfall. Eine große
Änderung kann viele Seiten betreffen. Der Client exportiert und vergleicht
weiterhin die ganze Datenbank und schreibt einen vollständigen verschlüsselten
Stand in IndexedDB. PHP ersetzt das gesamte BLOB in einer Transaktion. Beim
Entsperren lädt der Browser den gesamten Tresor. Die Tests messen weder
schwache Mobilgeräte noch eine reale Internetverbindung.

## Profil und Farben

Der Playwright-Test „profile artwork“ prüft die Motivauswahl, Abbruch,
Foto-Upload, automatische und manuelle Farbwahl, Neuladen und Kontowechsel.
Er prüft die wichtigsten Textkontraste für alle zehn Paletten, blockierte
Kalendertasten im Dialog, CSRF, veraltete Revisionen und ungültige Bilder.
Die Desktop- und Mobilansicht werden in Chrome mit Testkonten geprüft.

Der Test „gradient, typography“ prüft den Farbtausch, den Winkel und die
Schriftwahl nach dem Neuladen. Er wählt alle elf Schriften aus und prüft
über die Font Loading API, dass passende lokale Schriften bereitstehen.
Bei Caveat stehen zwei aufrechte Schnitte zur Verfügung. Kursiv kann der
Browser daraus erzeugen. Für jede Schrift prüft der Test Fett, Kursiv,
Durchstreichen, Zitate, Inline-Code und Codeblöcke im visuellen Editor
und in der Leseansicht sowie den unveränderten Markdown-Quelltext.
Er prüft die getrennten Einstellungen für App- und Textüberschriften
nach einem Reload und misst alle drei Abstände für alle sechs Ebenen in
einer Notiz auf Desktop und Mobilgröße.

Der Test „visual defaults“ prüft den Start ohne Tastaturfokus, das Umschalten
der Großansicht bei Tagesnotizen und Notizen, die Größenänderung mit
Pfeiltasten und die Maße nach dem Neuladen. Er prüft das zweispaltige
Profil und bei 400 Pixeln Fensterhöhe die Position der Werkzeugleisten. Er speichert eine eigene Hintergrundfarbe und eine zusätzliche
Palette und öffnet anschließend die zuletzt geschriebene Notiz im visuellen
Editor. „idle timeout“ prüft nach dem Entsperren Tag, sichtbaren Monat,
Großansicht und Editor-Modus sowie die unabhängige Ansicht im zweiten Tab.
„missing note“ prüft ein inzwischen gelöschtes Ziel mit wiederverwendeter
Datenbank-ID, Abmeldung und Kontowechsel. Die letzte Ansicht bleibt nur für
dieselbe Anmeldung im offenen Tab im Arbeitsspeicher.

## Anzeigemaße beim Einfügen

„Markdown image dimensions“ hält nach dem Neuladen die Bildanfrage an
und vergleicht die Maße der reservierten Rahmen vor und nach dem Laden.
Ohne Größenangaben gilt nur vorübergehend ein Platzhalter im Format 4:3.
Beim Einfügen eines Hochformats mit 800 × 1600 Pixeln auf einem schmalen
Bildschirm entstehen 450 × 900 im Markdown. Nach dem Wechsel von 360 auf
1400 Pixel Fensterbreite kann der Rahmen diese Maße voll nutzen.
„encrypted pictures“ prüft bei 2500 × 500 Pixeln die gespeicherte Bildbreite
von 2048 Pixeln und die Markdown-Anzeigegröße von 900 × 180 Pixeln.

## Bildbereinigung

`node --test tests/image-cleanup.test.mjs` arbeitet mit temporärem
DIARY_DATA_DIR. Es prüft Frist und erneuten Upload, Entfernung älterer Bilder,
Probelauf, Kontogrenzen, falsche Argumente, unbekannte Dateien, Hardlinks,
Symlinks, geänderte Bytes, Versionsabweichungen, Backup-Sperre und das
Fünferlimit. Die Testdaten altern nur in der isolierten Testdatenbank.

Der Browserfall „image retention respects Undo“ löscht einen Bildverweis,
synchronisiert, nimmt die Änderung zurück und entfernt den Verweis erneut.
Bei langsamer Prüfung testet er Einklappen und Abbruch auf Mobilgröße.
Ein paralleler Browser öffnet den Tresor ohne Bildabrufe und erhält einen
lokalen Entwurf. Nach dem Entfernen prüft der Test den Exportfehler bei
fehlender Datei, den Revisionskonflikt und die Vorschau mit und ohne Bild.

„session expiry“ entfernt die Cookies beim Ändern des Willkommensbilds
und beim Schreiben. Er prüft die Rückkehr zur Anmeldung und das Öffnen
des lokal gesicherten Entwurfs nach erneuter Anmeldung.

## Visuelle Tabellen

Die Playwright-Tests „visual table“ verwenden den Wochenplan aus concepts-archive/WYSIWYG.md
und zwei identische Tabellen. Sie vergleichen den Markdown-Export nach
Textänderung, Zeileneinfügung, Folgetag, drei Undo- und Redo-Schritten,
Verlassen der Tabelle und Reload. Geprüft werden Tab-Navigation, Ausrichtung,
Löschen mit Bestätigung und Undo, Pipe-Eingabe, Paste mit HTML, unterbrochener
Modulabruf und Wechsel zum passenden Quelltext. Die Deployment-Tests prüfen
das Apache-Layout auf die nachgeladenen Dateien und Rückimporte von app.js.

Die Tests für Tabellenlinks ändern einzelne gleichlautende Ziele und prüfen
Web-, Tages- und Notizlinks. Weitere Fälle prüfen optionale Köpfe, Fett und
Kursiv per Tastenkürzel, Listenpunkte und Zitate sowie unveränderte Codebeispiele.
Der Bildtest fügt einen Anhang in eine leere Zelle ein und prüft die begrenzte
Anzeigegröße und den Alternativtext in Notizen und Tagesnotizen. Der Touch-Test
scrollt bis zur vierten Spalte und verkleinert die Ansicht von 390 × 844 auf
390 × 430 Pixel. Er prüft Fokus, Hinzufügen, Löschen und Rückgängig.

Die visuelle Bearbeitung ist auf eigenständige Tabellen mit höchstens 1.000
Zeilen einschließlich Kopfzeile, 64 Spalten, 8.192 Zellen und 256.000
UTF-16-Codeeinheiten begrenzt. Bei CRLF-Importen, komplexen Mischungen in
einer Zelle oder abweichender Interpretation der Parser bleibt der Markdown-Modus verfügbar.
Auf echten iOS- und Android-Geräten insbesondere die Bildschirmtastatur,
Auswahl und Komposition noch prüfen.

`npm run bench -- -g "visual table"` misst auf dem lokalen Testserver 100
Eingaben bei 366 Datenzeilen mit Autosave. Vom Beginn der Eingabe bis zum
zweiten Animationsframe inklusive Playwright-Laufzeit lag das 95. Perzentil
auf dem Apple M1 Pro in Chrome bei 49 ms. Zielwert unter 100 ms.

## Visueller Reiter

Die Chrome-Tests mit isolierten Konten prüfen eine Aufzählung aus
eingerücktem Klartext bei 390 × 844 Pixeln. Sie prüfen das Entfernen der
Einrückung beim Umwandeln, das schrittweise Ausrücken, Rückgängig und den
gespeicherten Stand nach dem Neuladen. Bei einer Teilmarkierung mit weichen
und harten Markdown-Zeilenumbrüchen bleiben die umliegenden Zeilen außerhalb
der Liste und Fettformatierung bleibt erhalten.

Für die Listenkürzel sind Aufzählung, Nummerierung, Fortsetzen und Beenden
mit Enter sowie Rückgängig abgedeckt. Bei 375 × 820 Pixeln prüft der Test
Link, Zahnrad und Hilfe, die Fokusrückgabe und den im Profil gespeicherten
Schalter. Der bestehende Werkzeugtest deckt Linkdialog und Datumsauswahl ab.
Die Mobilgrößen sind in Chrome simuliert.

```sh
npx --no-install playwright test tests/ui.spec.ts -g 'visual list|visual diary tools|editor preferences persist'
```

```sh
composer build
npx --no-install playwright test -g 'visual note edits|visual diary tools|visual table|calendar Markdown modes|mobile visual editor|empty visual'
```

Der Browserlauf prüft den unveränderten Export nach Moduswechseln,
direkte Eingabe mehrerer Absätze, Leerzeichen, Alttexte ohne Leerzeile nach einer Überschrift, Formatierung, verschachtelte Aufgaben, unveränderte Sonderblöcke und Undo im
gemeinsamen Verlauf. Mobilgröße und Texteingabe werden in Chrome geprüft.

Der zusätzliche Test „visual diary tools“ prüft Linkauswahl und Umbenennen,
Kalenderlinks, den Wochenplan und den Notizauszug. Er prüft außerdem Picker,
Drop, Größenangaben, Undo und Redo sowie verschlüsseltes Backup und Restore.
Der Reiter ist im regulären Build verfügbar. Die Prüfung auf physischen Mobilgeräten erfolgt nach dem Deployment.

Der Editor lädt Milkdown bei Bedarf mit 137,74 kB gzip. Bei 366 Tabellenzeilen ergab der erneute Benchmark
48,9 ms im 95. Perzentil. Vom Klick bis zum ersten Fokus im visuellen Texteditor vergingen lokal in Chrome 77 ms. Der Sperrtest hält die Bildverarbeitung bis zum Sperren an und prüft nach erneutem Entsperren den unveränderten Notiztext. Lokale Bild-URLs werden anhand ihres Ursprungs
geprüft. Zur Kontrolle der Bildmaße scrollt der Test das Bild in den
sichtbaren Bereich, damit der Browser es lädt.

„mobile visual editor“ prüft in Chrome mit Touch-Emulation bei 390 Pixeln Breite
eine verschachtelte Aufgabe, die Korrektur von markiertem Text und das Einfügen
einer lokalen PNG-Datei mit Undo und Redo nach dem Moduswechsel. Der Test
setzt die Auswahl per DOM und simuliert die Textkomposition über das Chrome
DevTools Protocol. „empty visual“ prüft den Fokus beim Klick unter die erste
Zeile in den Tagesnotizen und in einer leeren Notiz.

Auf iOS und Android mit der jeweiligen Bildschirmtastatur
Text korrigieren, eine Auswahl verschieben, verschachtelte Aufgaben
bearbeiten, ein Foto einfügen und nach einem Moduswechsel Undo prüfen.
In Notizen und Tagesnotizen zwischen „Visuell“ und „MD bearbeiten“
wechseln und ohne weiteren Tipp in den Text weiterschreiben. Bei einem
schnellen Wechsel in ein anderes Feld muss der Fokus dort bleiben.

„mobile focus recovery“ simuliert in Chrome mit Touch-Emulation einen
Fokuswechsel und das Zurücksetzen des Cursors an den Textanfang. Der Test
prüft, dass der Editor die Cursorposition wiederherstellt, die Seite an der
Leseposition bleibt und der Editor beim Wechsel zu Notizen noch vor dem
Entfernen aus dem DOM den Fokus abgibt.

Auf einem iPhone in Safari zusätzlich lange Tagesnotizen und eine
Notiz abwechselnd visuell bearbeiten. Nach einem Fokuswechsel bei offener
Tastatur hochscrollen und loslassen. Die Seite soll nach dem Ausrollen
stehen bleiben. Mehrmals mit aktiver Textauswahl zwischen beiden Ansichten
wechseln und prüfen, ob eine leere iOS-Leiste mit Haken zurückbleibt.

## Kalenderauszüge und Notizlinks

Nach dem Build prüft `npx --no-install playwright test -g 'inline note creation'`
beide Editormodi im Tagebuch und in Notizen. Die Tests legen Notizen mit
Inhalt an, prüfen Ordnerauswahl, doppelte Titel und Abbruch und öffnen
den Tresor nach dem Neuladen erneut. In Monatskacheln, Woche, Liste und
Tagesdetail prüfen sie den Notizverweis. Im Tagesdetail vergleichen sie
außerdem den Text nach einer Umbenennung samt eigenem Linktext, Zeilenumbrüchen,
Leerzeilen, Weblink und Inline-Code. Der Schalter „Vorschau“ gilt nur für
Monatskacheln. Die Tests verwenden Chrome mit Desktop- und Mobilgröße.

## Tagesnotizen, Bilder und Einfügen

Am 31.12.2026 mit isolierten Konten in Chrome geprüft. „desktop“ und
„mobile“ prüfen „Offen“ heute und morgen, die Umstellung pro Feld,
erneutes Entsperren und frühere Antworten. „year day routes“ prüft den
Unterstrich für heute mit und ohne Auswahl, ISO-Wochen am Jahreswechsel,
Tag 366 sowie Rückverweise zwischen Notiz, Tagesnotizen und Kalender.
„workspace history“ prüft Browsernavigation und Sperren. Die URL kann
Modul, Notiz-UUID oder Jahr und Tagesnummer im Browserverlauf hinterlassen.

„paste choice“ prüft die erste Auswahl, HTML-Struktur, ausbleibende
Fremdabrufe, Klartext und den Wechsel über das Zahnrad. „empty table alone“
prüft Löschen, Rückgängig und erneutes Löschen mit anschließendem Neuladen.
„gallery pages“ öffnet 21 lokale Testbilder auf zwei Seiten und folgt bei
375 Pixeln Breite dem Link zur Quellnotiz.

Die Mobilprüfungen verwenden Chrome mit verkleinertem Fenster oder
Touch-Emulation. Die Abnahme auf physischen Geräten steht aus.

„visual list shortcuts“ prüft bei 375 Pixeln Breite Klicks im Dialog,
Außenklick und Escape, verworfene Einstellungen und den Fokus im Editor.
Der Ersatz für Browser ohne natives `closedby` wurde nicht auf Altgeräten geprüft.

## Kalender, Notiztitel und Zeilenumbrüche

Am 31.12.2026 mit isolierten Konten in Chrome geprüft. Im abschließenden Lauf von
`npm test` bestanden alle 24 Node-Tests und 83 Playwright-Tests. Der Produktionsbuild,
ESLint, Prettier, PHPStan, PHP-Formatierung, PHP-Syntax und die lokalen Prüfungen für
Apache-Paket, SSH-Sitzungen und CLI waren erfolgreich. Die zusätzlichen
Playwright-Fälle in `tests/ui.spec.ts` erzeugen Screenshots unter `test-results/`.

- „field markers“ prüft die Checkbox mit 375 und 1400 Pixeln Fensterbreite, den Punkt neben dem heutigen Datum mit Tagesnotiz und die Kalenderliste ohne Unterstreichung. „desktop“ und „mobile“ prüfen die Voreinstellung bis heute und das Zuschalten künftiger Tage nach erneutem Entsperren.
- „preserve verse line breaks“ verwendet eine simulierte Zwischenablage mit CRLF, Unicode-Zeilenwechsel, HTML-`br` und `white-space: pre-wrap`. Beide Modi speichern zwei Zeilen je Absatz und eine Leerzeile zwischen den Absätzen. Der Test vergleicht den Markdown-Quelltext und prüft nach dem Neuladen die Absatzstruktur. Ein direkter Transfer aus Apple Notizen steht aus.
- „heading on an empty first line“ und „Shift+Enter“ decken den Anfang und das Ende eines Absatzes ab. Der Editor hält einen abschließenden Umbruch bis zur Eingabe von Folgetext in der aktuellen Ansicht.
- „inline title“ prüft Speichern, Escape, doppelte Titel und einen 160 Zeichen langen Titel bei 375 Pixeln. „search nested folders“ verwendet 22 Ordnerebenen und prüft das Zurücksetzen der Vorbelegung beim Verlassen der Notizen.
- „image drop at start“ verschiebt ein Bild vor den ersten Buchstaben einer Überschrift, zieht die Breite von 120 auf 180 Pixel und lädt die Notiz erneut. Der zweite Fall setzt einen 200 × 200 Pixel großen Rahmen zwischen zwei Buchstaben der Überschrift. Geprüft werden Zeilenhöhe und Bildbreite sowie ein langer Rückverweis in der Galerie.
- „large directory“ importiert 85 Notizen und prüft den Seitenwechsel im Importbericht und in der Notizliste. Die Tastaturauswahl geht über die ersten 40 Vorschläge hinaus. Die verfeinerte Suche wird anschließend über das gespeicherte Linkziel geprüft.
