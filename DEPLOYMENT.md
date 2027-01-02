# Deployment

`composer deploy` erstellt auf deinem Rechner das Apache-Paket und überträgt
es per SSH und SCP. `composer build` erstellt dasselbe Paket in
`dist/apache/` für eine lokale Vorschau oder Prüfung.

## Voraussetzungen

- Lokal den [Build einrichten](README.md#build). Der SSH-Alias muss auf dem Entwicklungsrechner funktionieren.
- Auf dem Server Apache 2.4 mit HTTPS und PHP ab 8.2 mit PDO SQLite und Sessions bereitstellen. Die Apache-Regeln unter `httpdocs/diary/` brauchen die passenden Overrides für Rewrite, Header, MIME und Zugriffsregeln.
- Für diary einen eigenen Hostnamen verwenden. Andere Anwendungen auf demselben Ursprung teilen die Browser-Sicherheitsgrenze, auch wenn sie in einem anderen URL-Pfad liegen.
- HTTP bereits am öffentlichen Server zu HTTPS umleiten. Bei TLS-Terminierung am Proxy den Backend-Zugang auf den Proxy beschränken und HSTS dort setzen.
- Bei öffentlichem Betrieb Request- und Verbindungslimits am HTTP-Einstieg einrichten. Insbesondere `/diary/api/login` und allgemeine PHP-Last überwachen. Die App drosselt Passwortprüfungen, während Apache oder der vorgeschaltete Proxy die Anfragen und Verbindungen begrenzen.
- Der SSH-Benutzer schreibt die Programmdateien. Web-PHP liest den privaten App-Ordner und schreibt in dessen `var/`. Der App-Ordner bleibt außerhalb des Webroots.
- Bei aktivem `open_basedir` beide Pfade aus Sicht von Web-PHP freigeben. Ein Beispiel ist `/srv/diary.example.org/httpdocs:/srv/diary.example.org/diary-app-data`.

```text
diary.example.org/                DEPLOYMENT_PATH
├── httpdocs/                     Document Root
│   └── diary/                    PHP-Einstieg, Apache-Regeln und Assets
└── diary-app-data/               PHP-Code, Vorlagen und vendor/
    └── var/                      SQLite, Sitzungen und verschlüsselte Anhänge
```

Auf einem Linux-Webspace mit Chroot gilt für `DEPLOYMENT_PATH` der Pfad
aus Sicht der SSH-Shell. Der Pfad für `open_basedir` richtet sich nach
der Sicht von Web-PHP. Beide können voneinander abweichen. Build und
Formatierung laufen auf dem Entwicklungsrechner unter macOS oder Linux.

## Ziel konfigurieren

`.env.example` nach `.env` kopieren. Die Datei bleibt lokal.
Bereits gesetzte Umgebungsvariablen haben Vorrang.

| Variable              | Bedeutung                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `DEPLOYMENT_URL`      | HTTPS-Adresse der Domain, optional mit `/diary/`. Der Hostname liefert die Standardwerte für SSH-Host und Zielpfad. |
| `DEPLOYMENT_SSH_HOST` | SSH-Alias. Benutzer und Port gehören in die lokale SSH-Konfiguration.                                               |
| `DEPLOYMENT_PATH`     | Absoluter SSH-Pfad zum Verzeichnis über `httpdocs/`. Standard ist `/<Hostname>`.                                    |

## Erstinstallation

```sh
composer deploy -- --check-target --initialize
composer deploy -- --initialize
```

Die Zielprüfung liest per SSH Pfade und Rechte. `--initialize` ist für ein
leeres Datenverzeichnis vorgesehen. Nach dem Upload die App unter
`https://diary.example.org/diary/` öffnen. Im privaten App-Ordner per SSH
das Login anlegen. Im Beispiel ist `DEPLOYMENT_PATH` gleich
`/diary.example.org`. Setze im `cd`-Befehl deinen eigenen Zielpfad ein.

```sh
cd /diary.example.org/diary-app-data
php bin/console user:add deinname
```

Beim ersten Login einen Tresor anlegen oder „Backup importieren“ wählen.

## Updates

Beim ersten Wechsel auf `__Host-diary_sub_session` ist eine erneute Anmeldung
nötig. Die App ignoriert das bisherige Cookie `diary_sub_session`. Die
Umbenennung löscht keine serverseitigen Sitzungsdateien. PHP-FPM muss
`session.cookie_path=/` und eine leere `session.cookie_domain` zulassen.
Das Cookie gilt für alle HTTPS-Pfade des eigenen Diary-Hosts.

Vor dem Update synchronisieren, offene Tabs schließen und ein aktuelles
Tresor-Backup aufbewahren. Danach den Upload lokal starten.

```sh
composer deploy
```

Der Build installiert die Composer-Pakete mit `--no-dev`. Das Skript
`scripts/trim-vendor.sh` entfernt im Build und beim Update die dort einzeln
aufgeführten Symfony-Hilfsprogramme, die Windows-Eingabehilfe und
Entwicklungsmetadaten aus `vendor/`. So gehen auch nach einem Update
dieselben Dateien in den Release-Prüfwert ein.

Der Upload aktualisiert die Programmdateien und erhält `var/` und
`config.php`. Ein vorhandenes Konto benötigt keine erneute Einrichtung.
Mit `composer deploy -- --dry-run` lässt sich der Build samt Dateiliste
lokal prüfen. Ein erneuter Aufruf von `--check-target` prüft das Ziel
ohne Schreibzugriff. Den [Quellcode-Link der ausgelieferten Version](README.md#lizenz)
vor dem Upload prüfen.

## Betrieb und Fehlerprüfung

Die App liest diese Umgebungsvariablen mit `getenv()`. Bei PHP-FPM müssen
sie dem Web-Worker zur Verfügung stehen, etwa über `env[NAME]` im Pool.
Die lokale `.env` konfiguriert den Upload und die beiden Sperrzeiten beim Build.

Setze `DIARY_VAULT_IDLE_SECONDS` und `DIARY_LOGIN_MAX_SECONDS` in der lokalen
`.env` oder in der Build-Umgebung. Prozessvariablen haben Vorrang. Der Build
akzeptiert ganze Sekunden von 1 bis 2592000 und verwendet sonst bei fehlender
Angabe die Vorgaben aus `src/timeouts.php`. Er schreibt die beiden Werte in
die Apache-`.htaccess` und die private PHP-Konfiguration des Pakets. So gelten
sie auch für die CLI-Bereinigung und für PHP-FPM ohne `mod_env`. Die lokale
`.env` bleibt auf dem Entwicklungsrechner. Nach Änderungen erneut bauen und
deployen. Für den lokalen PHP-Testserver die Variablen in der Shell setzen.

PHP übergibt die Tresorfrist beim Seitenaufruf an den Browser. Eine bereits
gesetzte `DIARY_LOGIN_IDLE_SECONDS` kann die Login-Dauer zusätzlich verkürzen.
Abweichende Laufzeitvariablen für PHP und den Wartungsjob vermeiden.

| Umgebungsvariable          | Bedeutung                                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DIARY_DATA_DIR`           | Optionaler absoluter Pfad zum privaten Datenverzeichnis. Standard ist `diary-app-data/var/`.                                                                                                      |
| `DIARY_LOGIN_IDLE_SECONDS` | Login läuft nach so vielen inaktiven Sekunden ab. Standard wie DIARY_LOGIN_MAX_SECONDS.                                                                                                           |
| `DIARY_LOGIN_MAX_SECONDS`  | Maximale Login-Dauer ab Anmeldung. Standard 604800 (7 Tage).                                                                                                                                      |
| `DIARY_VAULT_IDLE_SECONDS` | Inaktivität bis zur Sperre des Tresors im Browser. Standard 3600 (60 Minuten).                                                                                                                    |
| `DIARY_SECURE_COOKIE=1`    | Für einen vertrauenswürdigen TLS-Proxy, wenn PHP das öffentliche HTTPS nicht direkt erkennt. Erlaubt die Anfrage an PHP und erzwingt Secure-Cookies. Der Proxy muss HTTPS öffentlich durchsetzen. |

- `php bin/console system:check` prüft den Datenpfad aus SSH-Sicht. Die App über HTTPS öffnen, um zusätzlich Web-PHP zu prüfen.
- Bei D110 `open_basedir` und Leserechte prüfen. Bei D204 die Schreibrechte des PHP-FPM-Benutzers prüfen. Der Datenordner hat Modus `0700`, die SQLite-Datei `0600`. Fehlermeldungen stehen in `var/diary.log` oder im PHP-Fehlerlog der Domain.
- Bei HTTP 413 zuerst den geöffneten Tresor exportieren und danach die Limits in Proxy und Webserver prüfen. Für Tresore müssen PUT und PATCH bis 33 MiB (34.603.008 Bytes) durch Proxy, Apache und PHP gelangen. Die mitgelieferte Apache-Regel setzt diese Grenze. Für den lokalen PHP-Testserver verwenden wir `post_max_size=34M`. SQLite bleibt auf 32 MiB begrenzt.
- Vor dem Update offene Tabs synchronisieren und anschließend neu laden. Vorhandene DIARY001-Tresore bleiben lesbar. Die API akzeptiert für neue Uploads nur DIARY002. Bei einer abgewiesenen Speicherung im alten Tab zuerst eine Rettungskopie exportieren.
- Optionales HTTP Basic Auth deckt den ganzen Pfad `/diary/` einschließlich Assets und Manifest ab. Mit aktivem Schutz sollte ein Aufruf ohne Zugangsdaten HTTP 401 mit Basic-Challenge liefern.
- Die Konsolenbefehle für Sicherung und Pflege stehen im [Handbuch](docs/MANUAL.md#server-warten). Beispiele für die Serverkonfiguration liegen unter [Apache](examples/apache.conf) und [PHP-FPM](examples/fpm.conf).
- Die [Sicherheitsprüfung](concepts-archive/SECURITY-AUDIT.md#abnahme-vor-öffentlicher-freigabe) nennt die zusätzlichen Prüfungen am tatsächlichen Hostingziel.
