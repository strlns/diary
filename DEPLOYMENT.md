# diary bei Apache

## Lokale Einstellungen

In der ignorierten `.env` im Projektordner oder als Umgebungsvariablen setzen.
`DEPLOYMENT_URL=https://diary.example.org` bestimmt die Domain.
Optional überschreiben `DEPLOYMENT_SSH_HOST` und `DEPLOYMENT_PATH` den
SSH-Host und das Zielverzeichnis (sonst Domain und /Domain).
`HTTP_BASIC_AUTH_USERNAME` nur bei vorgeschalteter Basic Auth setzen.

## Einmal einrichten

1. Im WCP für diary.example.org HTTPS, Apache-Proxymodus und PHP ab 8.2 mit PDO SQLite und Dateisitzungen aktivieren. Bei nginx „Statische Dateien direkt durch nginx bedienen“ und „Intelligente Bearbeitung statischer Dateien“ ausschalten. Basic Auth kann aktiv bleiben. Für `open_basedir` genügt die Option `{DOCROOT}`. Web-PHP braucht Schreibrechte für den geschützten Datenordner.
2. Die Domain ist für diary reserviert. Eigene .htaccess-Regeln vorher sichern. Alle Tabs synchronisieren und schließen, das verschlüsselte .diary-Backup aufbewahren.
3. Lokal PHP ab 8.2, Composer und Node 24 bereitstellen und einmal `npm ci` ausführen. Mit eingerichtetem SSH-Alias diary.example.org im Projektordner starten.

```sh
composer deploy
```

Danach [diary öffnen](https://diary.example.org/diary/). Auf dem Handy im Browser anmelden und bei Bedarf zum Home-Bildschirm hinzufügen. Der erste Aufruf auf einem neuen Gerät hat keinen Versionsvergleich. Zum Öffnen ist eine Verbindung erforderlich.

### Updates auf dem Home-Bildschirm

Eine bereits laufende Web-App kann beim Öffnen die bisherige Ansicht fortsetzen. Beim Zurückkehren in den Vordergrund prüft diary mit einer ungecachten HEAD-Anfrage an den App-Startpfad den Header `X-Diary-Release`. Bei einem Unterschied erscheint „Update verfügbar“. „Neu laden“ wartet bei offenem Tresor nach Bestätigung auf erfolgreiche Synchronisation. Offene Formularentwürfe vorher abschließen. Beim Neustart die Versionsänderung prüfen. Skripte und Stylesheet verwenden die Versionskennung in der URL.

Für den ersten Wechsel von einer Version ohne diesen Hinweis zuerst synchronisieren, die Web-App vollständig schließen und wieder öffnen. Website-Daten und lokale Sicherungen behalten.

## Dateistruktur und Schutz

```text
/diary.example.org/
├── .diary-database-initialized   Markierung für eingerichtete Datenbank
└── httpdocs/
    ├── .htaccess                 Domainregeln, HTTPS, HSTS, Weiterleitung
    ├── diary/                    index.php, Assets und Routing per .htaccess
    └── diary-app-data/           per .htaccess gesperrt
        ├── .htaccess             Require all denied
        ├── bin/, src/, templates/, php-vendor/
        └── var/                  0700, server.sqlite 0600, sessions/, attachments/, diary.log
```

Daten, privater PHP-Code und Composer-Dateien liegen unter `httpdocs/diary-app-data/`. Der Zugriff per HTTP ist durch die .htaccess im Webroot und die zweite Sperre im App-Verzeichnis untersagt. Apache muss diese Regeln auch für statische Dateien auswerten. Das setzt Apache 2.4 mit mod_rewrite, mod_mime, mod_headers, mod_dir und den passenden Overrides einschließlich AuthConfig voraus. Ein Proxy, der Apache umgeht, kann Dateien offenlegen. Das PHP-Startprogramm prüft die Sperrdateien, kann direkte Dateiabrufe aber nicht verhindern. Keine fremden Anwendungen unter dieser Origin betreiben. PHP braucht Schreibrechte für `httpdocs/diary-app-data/var/`. Bei TLS am Proxy muss HTTPS für Apache und PHP korrekt signalisiert werden. Für große Tresore bei Apache und allen vorgeschalteten Proxys mindestens 32 MiB pro Request erlauben. Die App begrenzt den Tresor einschließlich Verschlüsselung auf 32 MiB. Für PHP sind 256M memory_limit vorgesehen.

Die App sendet Tresore per PUT oder PATCH als Binärdaten. Mit PHP-FPM war keine Erhöhung von post_max_size auf 34M nötig. Beim lokalen Testserver mit `php -S` setzt das Startskript 32M, weil dieser Server auch PUT begrenzen kann. Bei einem Wechsel des Hostings einen großen Testtresor über den tatsächlichen HTTPS-Zugang speichern, neu laden und entsperren. Die PHP-Einstellungen der Kommandozeile können von denen des Webservers abweichen.

## Was beim Deployment passiert

`composer build` erzeugt das Paket lokal unter `dist/web-toplevel/httpdocs/`. `composer deploy -- --dry-run` baut und zeigt die Dateiliste. `composer deploy` baut und überträgt das Paket per SCP.

Das Paket enthält öffentliche Assets und Einstiegspunkte, Apache-Regeln sowie den privaten PHP-Code, Vorlagen und Wartungsskripte. `THIRD_PARTY_NOTICES.md` mit den Lizenztexten ist die einzige Markdown-Datei im Paket. Dokumentation, Entwicklungsdateien und Konfigurationsbeispiele bleiben im Quellrepo. `httpdocs/diary-app-data/var/` und die optionale lokale Konfiguration werden beim Upload nicht überschrieben. Bereits übertragene Dokumentation bleibt bis zur manuellen Entfernung auf dem Server.

Der Build installiert die PHP-Produktionsabhängigkeiten aus `composer.lock` und erzeugt den Autoloader unter `php-vendor/`. Das Verzeichnis liegt auf dem Server neben `src/` im gesperrten App-Verzeichnis. `vendor/` im Quellrepo bleibt für npm-Archive reserviert. Auf dem Server genügt PHP mit PDO SQLite und Sessions.

Pro Deployment baut OpenSSH eine gemeinsame Verbindung zu `diary.example.org` auf. Bei einem passphrasegeschützten Schlüssel genügt normalerweise eine Eingabe. Das Skript liest und speichert die Passphrase nicht. Es ändert weder die SSH-Konfiguration noch die Keychain. Der temporäre Kontrollsocket liegt in einem eigenen Ordner mit Modus 0700. Prozesse desselben lokalen Benutzers können die Verbindung während dieser Zeit mitbenutzen.

Nach Erfolg oder Fehler schließt das Skript die Verbindung. Bei einem harten Abbruch beendet OpenSSH die Verbindung nach 120 Sekunden Leerlauf. Wenn sie während eines Deployments abreißt, brechen die Folgeaufrufe ohne weitere Passphrase-Abfrage ab. Das separate HTTP-Basic-Auth-Passwort für den Sperrtest kann weiterhin abgefragt werden.

Das Skript installiert zuerst die Sperren in httpdocs/ und diary-app-data/. Zwei harmlose Testdateien mit den Endungen .css und .sqlite müssen per HTTPS jeweils 403 liefern. Bei einem Fehler bleiben die installierten Sperren bestehen. Keine Datenbank manuell hochladen. Bei HTTP 401 benötigt das Skript HTTP_BASIC_AUTH_USERNAME. Eine Passworteingabe am curl-Prompt genügt für beide Dateien. Bei abgewiesener Anmeldung sind insgesamt drei Versuche in derselben SSH-Sitzung möglich. Einen anderen Benutzernamen für einen Lauf so festlegen.

```sh
HTTP_BASIC_AUTH_USERNAME='dein-name' composer deploy
```

Das Deployment verwendet auf dem Server SSH, SCP und Shell-Befehle. Es prüft `httpdocs/diary-app-data/var/` und legt den Ordner bei der Ersteinrichtung mit Modus 0700 an. Bei einer eingerichteten Installation mit fehlender Zieldatenbank bricht es ab. Die PHP-Version und die Erweiterungen für Webanfragen werden beim Start der App geprüft.

**Weitere Deployments** ersetzen Programmdateien einschließlich der drei .htaccess-Dateien. Nach erfolgreichem Upload gleicht das Skript ausschließlich `httpdocs/diary/` mit dem Build ab und entfernt dort Einträge, die im Build fehlen. Eigene Dateien außerhalb dieses Webroots ablegen. Im privaten Verzeichnis entfernt das Skript nur die temporären Prüfdateien und Kopien der Sperrregeln aus dem aktuellen Lauf, solange SSH erreichbar ist. Fehlt bei vorhandener Statusdatei die Zieldatenbank, bricht das Deployment ab. Die Statusdatei behalten. Der Upload ist kein atomarer Versionswechsel.

## SSH und Wiederherstellung

```sh
ssh diary.example.org
cd /diary.example.org/httpdocs/diary-app-data
./bin/check.php
```

- Für die SSH-Wartungsskripte bei Bedarf das neuere PHP ausdrücklich aufrufen, etwa `/usr/local/php82/bin/php bin/check.php`.
- Nur ohne vorhandenes Konto mit `./bin/user.php add NAME` eines anlegen. Mit `./bin/user.php password NAME` das Login-Passwort ändern. Ohne verdeckte Eingabe bricht das Skript ab. Das Tresor-Passwort bleibt unverändert.
- Ohne Tresor direkt „Backup importieren“ wählen. Datei und bisheriges Tresor-Passwort angeben, prüfen und bestätigen. Bei bestehendem Tresor ersetzt eine Wiederherstellung unter „Sicherung“ den aktuellen Inhalt.
- `./bin/maintenance.php` regelmäßig als PHP-Benutzer ausführen. `./bin/backup.php ZIELORDNER` erstellt eine geprüfte SQLite-Kopie in einem privaten Ordner außerhalb von httpdocs (0700). Sie enthält Konten und Passwort-Hashes. Falls Bilder vorhanden sind, entsteht daneben `<Dateiname>.sqlite.attachments/`. Beide Teile zusammen aufbewahren. Beim Rückspielen auf eine leere Installation bei gestoppter App die Datei als `var/server.sqlite` und den Begleitordner als `var/attachments/` wiederherstellen (Ordner 0700, Dateien 0600, PHP-Benutzer). Eine isolierte SQLite-Kopie enthält keine Bilder. Zusätzlich verschlüsselt extern sichern.
- D104 bedeutet fehlende Sperren oder falsche Ordnerstruktur. Bei D110 Upload und PHP-Fehlerlog der Domain prüfen. Das App-Log steht in httpdocs/diary-app-data/var/diary.log (UTC, 0600, Neustart bei 1 MiB). Vor erfolgreicher Validierung des Datenpfads protokolliert PHP im Fehlerlog der Domain. SSH-PHP und Web-PHP können unterschiedliche Einstellungen haben.
- `./bin/release.php` berechnet den Versionswert. Bei Änderungen vor dem Entsperren mit einem vertrauenswürdigen Build vergleichen. Ein manipulierter Server kann auch den Warnhinweis austauschen.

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
