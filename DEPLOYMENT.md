# diary mit Apache bereitstellen

## Lokale Einstellungen

Lokal PHP ab 8.2, Composer und Node 24 bereitstellen. Im Projektordner
`npm ci` ausführen. Falls noch keine `.env` existiert, mit
`cp -n .env.example .env` die Vorlage kopieren und anpassen.

| Variable | Bedeutung |
| --- | --- |
| `DEPLOYMENT_URL` | HTTPS-Adresse der Domain, z. B. `https://diary.example.org`. Optional mit `/diary/`. Für die Übertragung erforderlich. |
| `DEPLOYMENT_SSH_HOST` | SSH-Alias aus der lokalen SSH-Konfiguration. Standard ist der Hostname der URL. Benutzer und Port im Alias konfigurieren. |
| `DEPLOYMENT_PATH` | Absoluter SSH-Pfad zum Ordner **über** `httpdocs`. Standard im Beispiel ist `/diary.example.org`. |
| `DEPLOYMENT_LAYOUT` | `outside` (Standard) oder `protected`. Bei bestehender Installation den bisherigen Pfad beibehalten. |
| `HTTP_BASIC_AUTH_USERNAME` | Optionaler Benutzername, falls die Sperrprüfung bei `protected` durch Basic Auth geschützt ist. Leer oder weggelassen für Betrieb ohne Basic Auth. |

Die Node-Skripte lesen die lokale `.env` als Daten. Bereits gesetzte
Umgebungsvariablen haben Vorrang, auch ein explizit leerer Basic-Auth-Name.
Die Datei bleibt lokal, wird von Git ignoriert und gehört nie ins Webroot.
Kein Passwort eintragen. curl fragt es bei Bedarf verdeckt ab.
Auf dem Server sind weder diese Variablen noch Node oder Composer nötig.

Für das Web-PHP kannst du die Zeitlimits in Sekunden als Umgebungsvariablen setzen.

| Variable | Standard |
| --- | ---: |
| `DIARY_LOGIN_IDLE_SECONDS` | 7200 |
| `DIARY_LOGIN_MAX_SECONDS` | 86400 |
| `DIARY_VAULT_IDLE_SECONDS` | 600 |

Gültig sind ganze Zahlen von 1 bis 2592000. Der Tresor sperrt nach Inaktivität im Browser. Die Login-Sitzung läuft unabhängig davon serverseitig ab.

## Einmal einrichten

1. Eine eigene Domain mit HTTPS und Document Root `httpdocs/` einrichten. Die mitgelieferten Apache-Regeln ersetzen die bisherigen Domainregeln. Keine fremden Anwendungen unter dieser Origin betreiben.
2. Layout und PHP-Zugriff wie unten beschrieben prüfen. Alle Tabs synchronisieren und schließen, das verschlüsselte .diary-Backup aufbewahren.
3. SSH-Zugang einrichten. Zuerst mit `composer deploy -- --dry-run` Ziel und Dateiliste prüfen. Danach mit `composer deploy` übertragen.

Anschließend die eigene Domain unter `/diary/` öffnen. Auf dem Handy im Browser anmelden und bei Bedarf zum Home-Bildschirm hinzufügen. Der erste Aufruf auf einem neuen Gerät hat keinen Versionsvergleich. Zum Öffnen ist eine Verbindung erforderlich.

### Updates auf dem Home-Bildschirm

Eine bereits laufende Web-App kann beim Öffnen die bisherige Ansicht fortsetzen. Beim Zurückkehren in den Vordergrund prüft diary mit einer ungecachten HEAD-Anfrage an den App-Startpfad den Header `X-Diary-Release`. Bei einem Unterschied erscheint „Update verfügbar“. „Neu laden“ wartet bei offenem Tresor nach Bestätigung auf erfolgreiche Synchronisation. Offene Formularentwürfe vorher abschließen. Beim Neustart die Versionsänderung prüfen. Skripte und Stylesheet verwenden die Versionskennung in der URL.

Für den ersten Wechsel von einer Version ohne diesen Hinweis zuerst synchronisieren, die Web-App vollständig schließen und wieder öffnen. Website-Daten und lokale Sicherungen behalten.

## Dateistruktur und PHP-Zugriff

**Standard mit `DEPLOYMENT_LAYOUT=outside`**

```text
/diary.example.org/
├── diary-app-data/           src/, bin/, templates/, php-vendor/, var/
└── httpdocs/                 Document Root mit .htaccess
    └── diary/                index.php, Assets und Routing
```

Der Webserver darf den privaten Ordner über keinen Alias veröffentlichen.
Bei aktivem `open_basedir` muss der PHP-Pool beide Verzeichnisse erreichen.
Auf einem Linux-Host kann die Einstellung beispielsweise so aussehen.

```ini
open_basedir=/srv/diary.example.org/httpdocs:/srv/diary.example.org/diary-app-data
```

Die realen Pfade aus Sicht von Web-PHP einsetzen. Ein SSH-Zugang kann in
einer anderen Verzeichnisansicht starten. Nur `{DOCROOT}` reicht hier nicht.
Eine Sperre beim Laden des PHP-Codes führt zu D110.

**Gemeinsamer Document Root mit `DEPLOYMENT_LAYOUT=protected`**

```text
/diary.example.org/
└── httpdocs/                 Document Root mit .htaccess
    ├── diary/                index.php, Assets und Routing
    └── diary-app-data/       eigene .htaccess mit Require all denied
        ├── bin/, src/, templates/, php-vendor/
        └── var/              server.sqlite, sessions/, attachments/, diary.log
```

Diese Variante eignet sich für Hosting mit festem `open_basedir={DOCROOT}`.
Apache muss die Sperre im Webroot und die im privaten Ordner auch für
statische Dateien auswerten. Bei nginx den Apache-Proxymodus aktivieren,
direkte und intelligente statische Auslieferung abschalten. Der PHP-Start
prüft die Sperrdateien. Ein vorgeschalteter Proxy kann sie trotzdem umgehen.

**Für beide Varianten** werden Apache 2.4 mit mod_rewrite, mod_mime,
mod_headers, mod_dir und passenden Overrides einschließlich AuthConfig sowie
PHP ab 8.2 mit PDO SQLite und Dateisitzungen benötigt. Web-PHP muss den Code
lesen und `diary-app-data/var/` betreten und beschreiben können. Modus 0700
für private Datenordner und 0600 für SQLite verwenden. CLI-PHP und Web-PHP
können unterschiedliche Benutzer und Pfadfreigaben haben.

**Kein automatischer Umzug.** Ein zusätzlicher Ordner am anderen Ort bleibt
bei Updates unberührt. Das Deployment bricht ab, wenn dort eine zweite
SQLite-Datenbank oder `config.php` liegt, der Pfad nicht sicher prüfbar ist
oder am gewählten Ziel die Datenbank fehlt. Bei einem geplanten Wechsel zuerst
Zugriff und Sperren einrichten, die Anwendung anhalten und den gesamten
privaten Ordner einschließlich `var/` und lokaler Konfiguration gesichert
umziehen. Beim Wechsel nach innen vorab beide Apache-Sperren prüfen.
Die Markierung `.diary-database-initialized` oberhalb von `httpdocs/` behalten.

Bei TLS am Proxy muss HTTPS für Apache und PHP korrekt signalisiert werden. Für große Tresore bei Apache und allen vorgeschalteten Proxys mindestens 32 MiB pro Request erlauben. Die App begrenzt den Tresor einschließlich Verschlüsselung auf 32 MiB. Für PHP sind 256M memory_limit vorgesehen.

Die App sendet Tresore per PUT oder PATCH als Binärdaten. Mit PHP-FPM war keine Erhöhung von post_max_size auf 34M nötig. Beim lokalen Testserver mit `php -S` setzt das Startskript 32M, weil dieser Server auch PUT begrenzen kann. Bei einem Wechsel des Hostings einen großen Testtresor über den tatsächlichen HTTPS-Zugang speichern, neu laden und entsperren. Die PHP-Einstellungen der Kommandozeile können von denen des Webservers abweichen.

## Was beim Deployment passiert

Für ein Update genügt lokal `composer deploy`. Die in `composer.json` definierten Befehle rufen die Node-Skripte in `bin/` auf. Auf dem Server werden weder Node noch Composer benötigt.

| Befehl | Ablauf |
| --- | --- |
| `composer build` | `bin/build.mjs` erzeugt das Paket unter `dist/web-toplevel/`. |
| `composer deploy -- --dry-run` | `bin/deploy.mjs` führt denselben Build aus und zeigt die Dateiliste ohne Serververbindung. |
| `composer deploy -- --check-target` | Prüft über SSH den Zielpfad, das Layout, Verzeichnisrechte und den Datenbankpfad. Kein Build, Upload oder Schreibzugriff auf dem Server. |
| `composer deploy` | `bin/deploy.mjs` baut, prüft bei `protected` die Apache-Sperren und überträgt das Paket per SCP. |

Bei einem SSH-Fehler zeigt das Skript den fehlgeschlagenen Schritt und den Exit-Code an. Mit `composer deploy -- --check-target` lässt sich die Zielprüfung separat wiederholen. Die lokale SSH-Verbindung allein bestätigt noch keine Befehlsausführung auf dem Server. Das Skript erwartet von der entfernten Shell eine Startmeldung, eine Bestätigung des Verzeichniswechsels und eine Abschlussmeldung. Bleibt die Startmeldung aus, folgt genau ein einfacher `echo`-Test. Der fehlgeschlagene Schritt wird nicht automatisch wiederholt. Die Zielprüfung prüft die Rechte des SSH-Benutzers. Apache-Sperrtest und tatsächlicher Dateitransfer erfolgen erst beim Deployment.

Bei einem lokalen Layoutwechsel bleibt der bisherige Build unter `dist/outside/` oder `dist/protected/` erhalten. Nur `dist/web-toplevel/` enthält das aktuelle Paket.

Das Paket enthält öffentliche Assets und Einstiegspunkte, Apache-Regeln sowie den privaten PHP-Code, Vorlagen und Wartungsskripte. `THIRD_PARTY_NOTICES.md` mit den Lizenztexten ist die einzige Markdown-Datei im Paket. `var/` im privaten App-Ordner und die optionale lokale Konfiguration werden beim Upload nicht überschrieben. Bereits übertragene Dokumentation bleibt bis zur manuellen Entfernung auf dem Server.

**Öffentlicher Quellcode.** Vor dem Deployment prüfen, dass der Link in `frontend/common.tsx` den Quellcode der ausgelieferten Version öffentlich zugänglich macht. PHP liefert `/diary/license` und `/diary/notices` vor dem App-Login aus.

Der Build installiert die PHP-Produktionsabhängigkeiten aus `composer.lock` und erzeugt den Autoloader unter `php-vendor/`. Das Verzeichnis liegt auf dem Server neben `src/` im gesperrten App-Verzeichnis. `vendor/` im Quellrepo bleibt für npm-Archive reserviert. Auf dem Server genügt PHP mit PDO SQLite und Sessions.

Pro Deployment baut OpenSSH eine gemeinsame Verbindung zum konfigurierten SSH-Host auf. Bei einem passphrasegeschützten Schlüssel genügt normalerweise eine Eingabe. Das Skript liest und speichert die Passphrase nicht. Es ändert weder die SSH-Konfiguration noch die Keychain. Der temporäre Kontrollsocket liegt in einem eigenen Ordner mit Modus 0700. Prozesse desselben lokalen Benutzers können die Verbindung während dieser Zeit mitbenutzen.

Nach Erfolg oder Fehler schließt das Skript die Verbindung. Bei einem harten Abbruch beendet OpenSSH die Verbindung nach 120 Sekunden Leerlauf. Wenn sie während eines Deployments abreißt, brechen die Folgeaufrufe ohne weitere Passphrase-Abfrage ab. Das separate HTTP-Basic-Auth-Passwort für den Sperrtest kann weiterhin abgefragt werden.

Das Skript installiert zuerst die Sperren in `httpdocs/` und `diary-app-data/`.
Nur bei `protected` müssen zwei temporäre Testdateien mit den Endungen
.css und .sqlite per HTTPS jeweils 403 liefern. Bei unerwartetem 401 ohne
konfigurierten Benutzernamen bricht die Übertragung ab. Mit Benutzernamen
genügt eine Passworteingabe für beide Dateien. Bei abgewiesener Anmeldung
sind drei Versuche möglich. Bei Fehlern bleiben die Sperren bestehen.
Bei `outside` liegt der Ordner außerhalb der URL-Struktur.

Das Deployment verwendet auf dem Server SSH, SCP und Shell-Befehle. Es prüft `var/` im privaten App-Ordner und legt den Ordner bei der Ersteinrichtung mit Modus 0700 an. Bei einer eingerichteten Installation mit fehlender Zieldatenbank bricht es ab. Die PHP-Version und die Erweiterungen für Webanfragen werden beim Start der App geprüft.

**Weitere Deployments** ersetzen Programmdateien einschließlich der drei .htaccess-Dateien. Nach erfolgreichem Upload gleicht das Skript ausschließlich `httpdocs/diary/` mit dem Build ab und entfernt dort Einträge, die im Build fehlen. Eigene Dateien außerhalb dieses Webroots ablegen. Im privaten Verzeichnis entfernt das Skript nur die temporären Prüfdateien und Kopien der Sperrregeln aus dem aktuellen Lauf, solange SSH erreichbar ist. Fehlt bei vorhandener Statusdatei die Zieldatenbank, bricht das Deployment ab. Die Statusdatei behalten. Der Upload ist kein atomarer Versionswechsel.

## SSH und Wiederherstellung

```sh
ssh diary.example.org
cd /diary.example.org/diary-app-data  # protected: /diary.example.org/httpdocs/diary-app-data
./bin/check.php
```

- Für die SSH-Wartungsskripte bei Bedarf das neuere PHP ausdrücklich aufrufen, etwa `/usr/local/php82/bin/php bin/check.php`.
- Nur ohne vorhandenes Konto mit `./bin/user.php add NAME` eines anlegen. Mit `./bin/user.php password NAME` das Login-Passwort ändern. **Die Eingabe ist im Terminal sichtbar.** Das Skript benötigt weder `stty` noch `exec` oder FFI. Mit `--stdin` erwartet es das Passwort zweimal auf getrennten Zeilen. Das Tresor-Passwort bleibt unverändert.
- Zum Löschen zuerst Backup prüfen und Zugriffe auf die App unterbrechen.
  `./bin/user.php delete NAME` fragt den Kontonamen zur Bestätigung ab.
  Entfernt werden Konto, Profil, Tresor und Bildanhänge auf dem Server.
  Alte Backups und lokale Entwürfe bleiben bestehen. Die Konto-ID bleibt
  gesperrt. Bei einem Dateifehler den gemeldeten Bildordner prüfen.
- Ohne Tresor direkt „Backup importieren“ wählen. Datei und bisheriges Tresor-Passwort angeben, prüfen und bestätigen. Bei bestehendem Tresor ersetzt eine Wiederherstellung unter „Sicherung“ den aktuellen Inhalt.
- `./bin/maintenance.php` regelmäßig als PHP-Benutzer ausführen. `./bin/backup.php ZIELORDNER` erstellt eine geprüfte SQLite-Kopie in einem privaten Ordner außerhalb von httpdocs (0700). Sie enthält Konten und Passwort-Hashes. Falls Bilder vorhanden sind, entsteht daneben `<Dateiname>.sqlite.attachments/`. Beide Teile zusammen aufbewahren. Beim Rückspielen auf eine leere Installation bei gestoppter App die Datei als `var/server.sqlite` und den Begleitordner als `var/attachments/` wiederherstellen (Ordner 0700, Dateien 0600, PHP-Benutzer). Eine isolierte SQLite-Kopie enthält keine Bilder. Zusätzlich verschlüsselt extern sichern.
- D104 bedeutet fehlende Sperren oder falsche Ordnerstruktur. Bei D110 Upload und PHP-Fehlerlog der Domain prüfen. Das App-Log steht im privaten Ordner unter `var/diary.log` (UTC, 0600, Neustart bei 1 MiB). Vor erfolgreicher Validierung des Datenpfads protokolliert PHP im Fehlerlog der Domain. SSH-PHP und Web-PHP können unterschiedliche Einstellungen haben.
- `./bin/release.php` berechnet den Versionswert. Für den lokalen Vergleich vor dem Entsperren das Skript aus dem passenden Build verwenden, etwa `php dist/web-toplevel/httpdocs/diary-app-data/bin/release.php` für `protected`. Die Einstiegspunkte der beiden Layouts haben unterschiedliche Prüfsummen. Ein manipulierter Server kann auch den Warnhinweis austauschen.

## Basic Auth, HSTS und iPhone

Wenn Basic Auth gewünscht ist, im WCP den gesamten Pfad /diary/ einschließlich
API, Manifest und statischer Dateien vor PHP schützen. Die PHP-Sitzung ersetzt
diese Prüfung nicht. Ein abgelaufenes App-Login liefert einen eigenen
401-Fehler ohne Basic-Challenge. Eine zweite Abfrage in PHP würde beide
Anmeldungen vermischen.

Nach dem Deployment mit aktivierter Basic Auth ohne Zugangsdaten prüfen.

```sh
for path in '' manifest.webmanifest boot.js assets/app.js api/session api/vault
do
  curl -q -sS -D - -o /dev/null "https://diary.example.org/diary/$path" |
    grep -Ei '^(HTTP/|WWW-Authenticate:|Strict-Transport-Security:)'
done
```

Jede Antwort sollte HTTP 401 mit [WWW-Authenticate](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/WWW-Authenticate)
und einem Basic-Realm enthalten. Im HTTPS-vHost ist
[HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security)
für ein Jahr vorgesehen. Fehlt der Header, auch den vorgeschalteten Proxy
prüfen. Die beiden 403-Sperrtests prüfen ausschließlich den Datenordner.

Das [Manifest verwendet Zugangsdaten](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/crossorigin#web_manifest_with_credentials)
der gleichen Origin. Auf dem iPhone sowohl Safari als auch die Web-App vom
Home-Bildschirm nach vollständigem Schließen öffnen. Prüfen, ob der Dialog
zeitnah und nur einmal erscheint, auch bei bestehender App-Sitzung. Bei
Problemen zuerst in Safari öffnen. Der erste HTTP-Dialog liegt vor dem Start
des App-Codes. Keine Passwörter in URLs oder im Manifest hinterlegen.

## Upload und Wiederherstellung bei Fehlern

- Bei „Tresor voll“ oder HTTP 413 zuerst im geöffneten Tab „Backup exportieren“ wählen und den Download prüfen. Das funktioniert auch ohne bestätigten Upload. Eine von SQLite abgewiesene Eingabe ist nicht im Backup enthalten.
- Bei HTTP 413 die Größenlimits von Proxy, Webserver und PHP prüfen. Anschließend im selben Tab „Erneut versuchen“ wählen. Vor einem Restore auf einem bestehenden Konto den aktuellen Stand synchronisieren.
- PHP protokolliert zu große oder unvollständige Uploads im geprüften Datenordner in `diary.log`. Lehnt bereits ein Proxy den Upload ab, meldet der Browser HTTP 413 nach Möglichkeit per leerem POST an `api/upload-limit`. Der Endpunkt verlangt Login und CSRF-Token. Er schreibt höchstens einen festen Hinweis pro Sitzung und fünf Minuten. Eine Browsermeldung ist kein Nachweis der Ursache. Bei Verbindungsabbruch kann der Hinweis fehlen.
- Bei Startfehlern vor erfolgreicher Pfadprüfung das Log im geschützten Standardordner und das PHP-Fehlerlog der Domain prüfen. D204 bedeutet fehlende Schreib- oder Zugriffsrechte auf den Datenordner, D212 und D222 betreffen Sitzungen und SQLite. Maßgeblich ist der Benutzer des PHP-FPM-Pools. Auch das Verzeichnis muss beschreibbar sein, damit SQLite sein Journal anlegen kann. Verzeichnisse 0700 und Dateien 0600 beibehalten.

## Bildbereinigung

Vor dem Update alte Tabs auf allen Geräten synchronisieren und schließen.
Verbliebene lokale Entwürfe als vollständiges .diary-Backup sichern. Nach
dem Update die neue Version laden. Alte Clients ohne das neue Änderungsprotokoll
können nicht mehr schreiben. Die Backupformate bleiben lesbar.

Der Browser prüft nach regulärem Entsperren lokal die Bildverweise.
Entfernte IDs werden mit der bestätigten Tresorrevision vorgemerkt.
Für neue, noch unbestätigte Uploads läuft die 30-Tage-Frist ab Upload.
Ein bestätigter Import hebt die Vormerkung für seine Bilder wieder auf.
Es gibt keine separate Freigabe für Altbestände. Dateien ohne Zuordnung
zu einem Upload oder einer bestätigten Entfernung bleiben unberührt.

Im jeweiligen privaten App-Ordner `diary-app-data/` mit PHP ab 8.2 ausführen. Als
Kontonamen den App-Login einsetzen. Ohne `--user` werden alle Konten geprüft.

```sh
php bin/cleanup-images.php --dry-run --user 'kontoname'
php bin/cleanup-images.php --user 'kontoname'
php bin/cleanup-images.php --dry-run
php bin/cleanup-images.php
```

Der Probelauf löscht keine Dateien. Der normale Lauf
prüft bis zu 1024 registrierte Dateien je Konto. Unbekannte Dateien, Dateien
ohne bestätigte Zuordnung zu einem Konto und Profilbilder werden nicht
aufgesammelt. Ein Fehler stoppt den Lauf. Bereits entfernte Dateien werden
nicht zurückgerollt. Ein erneuter Lauf kann nach einer Unterbrechung aufräumen.
Exit-Code 0 bedeutet Erfolg, 2 einen Aufruffehler oder unbekannten Benutzer,
1 einen Fehler bei der Bereinigung.

Optional täglich als geplante PHP-Aufgabe unter demselben Systembenutzer
`bin/cleanup-images.php` im privaten App-Ordner
auswählen, ohne Argumente. Den Pfad über den Dateiauswahldialog prüfen.
Keine URL freigeben. Bei aktiver Serversicherung kann die Bereinigung
aussetzen. Ein späterer Lauf holt die Arbeit nach. Ohne Zeitplan werden
pro bestätigter Tresoränderung höchstens fünf fällige Dateien des aktiven
Kontos geprüft. Ohne neue Schreibvorgänge gibt es keinen automatischen Lauf.
