# diary

diary ist ein privates Tagebuch mit Kalender und verknüpften Markdown-Notizen.
Der Browser bearbeitet und verschlüsselt die Inhalte. Der Server verwaltet
Konten und Sitzungen und speichert verschlüsselte Tresore und Anhänge.

Die App besteht aus einem PHP-Backend mit Symfony und SQLite sowie einem
Preact-Frontend aus TypeScript, CSS und WebAssembly. Node und npm bauen das
Frontend. Composer installiert die PHP-Pakete und startet den gemeinsamen
Build. Auf dem Webserver läuft PHP. Das gebaute Frontend läuft im Browser.

## Projektstruktur

| Pfad                             | Inhalt                                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/`                           | PHP-Backend mit HTTP-Controllern, Konsolenbefehlen und SQLite-Zugriff.                                                                     |
| `frontend/`                      | Einstieg über `main.tsx` und `Workspace.tsx`, gemeinsame Module, CSS und Assets.                                                           |
| `frontend/editor/`               | Visueller Editor, Milkdown, Tabellen und gemeinsame Werkzeuge für Markdown und Visuell.                                                    |
| `frontend/journal/`              | Kalender, Tagesrückblick und Eingabefelder.                                                                                                |
| `frontend/notes/`                | Notizliste, Leseansicht und Markdown-Editor für Notizen.                                                                                   |
| `templates/`                     | HTML-Einstieg, Boot-Skript, Manifest und App-Symbole.                                                                                      |
| `public/`                        | Webroot für die lokale Vorschau. Enthält den PHP-Einstieg und die fertigen Browser-Dateien unter `assets/`.                                |
| `dist/apache/`                   | Fertiges Serverpaket mit `httpdocs/diary/` und privatem App-Ordner daneben.                                                                |
| `npm-packages/`, `php-packages/` | Eingecheckte Paketarchive für die Offline-Installation.                                                                                    |
| `node_modules/`, `vendor/`       | Lokal installierte npm- bzw. Composer-Abhängigkeiten.                                                                                      |
| `bin/`                           | `console` für die App-Verwaltung, `build.mjs` für das Paket, `deploy.mjs` für den Upload. `deploy-config.mjs` liest die Zieleinstellungen. |
| `var/`                           | Private Daten, Sitzungen und Logs der lokalen App.                                                                                         |
| `tests/`                         | Tests für Browser, Backend und Serverpaket.                                                                                                |

## Build

Auf dem Entwicklungsrechner brauchst du PHP ab 8.2 mit PDO SQLite und
Sessions, Composer sowie Node 24 mit npm. Die Archive liegen im Repository.
Die Befehle im Projektordner ausführen.

```sh
npm ci --offline --no-audit
COMPOSER_DISABLE_NETWORK=1 composer install
COMPOSER_DISABLE_NETWORK=1 composer build
```

Der Build prüft TypeScript, aktualisiert `public/assets/` und erstellt
`dist/apache/` samt PHP-Produktionsabhängigkeiten. Die Dateien werden
lokal erzeugt. Zum Server gelangen sie erst beim Deployment.

## Lokaler Betrieb

```sh
chmod 700 var
php bin/console user:add deinname
npm run serve
```

Öffne [diary auf localhost](http://127.0.0.1:8080/). Beim ersten Login
legst du ein separates Tresor-Passwort fest oder importierst eine Sicherung.
Für Änderungen am Frontend kann parallel `npm run dev` laufen.

## Deployment

Für Apache mit HTTPS und SSH-Zugang `.env.example` nach `.env` kopieren.
`DEPLOYMENT_URL` eintragen. SSH-Alias und Zielpfad nur bei abweichenden
Vorgaben setzen. `composer deploy` baut lokal und überträgt das Paket.
Für die Erstinstallation gibt es einen eigenen Aufruf.

```sh
composer deploy -- --check-target --initialize
composer deploy -- --initialize
```

Für spätere Updates genügt `composer deploy`. Die Schritte vom Zielpfad
über die PHP-Rechte bis zum ersten Login stehen in der [Deployment-Anleitung](DEPLOYMENT.md).

## Handbuch

Im [Handbuch](MANUAL.md) stehen Kalender, Notizen, Markdown, der visuelle
Editor, Bilder, Tabellen sowie Backup und Wiederherstellung.

## Entwicklung

`npm run lint` prüft das Frontend, `composer analyse` das PHP-Backend.
`npm test` startet die verfügbaren Tests mit gebauten Assets und Chrome.
Weitere Prüfungen stehen in [VALIDATION.md](VALIDATION.md).

### Formatierung

Nach dem Klonen aktivieren `npm ci` und `npm install` den Pre-Commit-Hook
automatisch über `prepare`. Ein bereits konfigurierter `core.hooksPath`
bleibt erhalten. Bei Installation mit `--ignore-scripts` oder zum bewussten
Wechsel auf `.githooks` den Befehl `npm run hooks:install` ausführen.

Der Hook formatiert die vorgemerkten Änderungen mit Prettier und
PHP-CS-Fixer. Bei teilweise vorgemerkten Dateien bleibt die Arbeitskopie
unverändert. Erst wenn beide Werkzeuge erfolgreich waren, übernimmt Git
die formatierten Inhalte in den Index.

| Bereich                             | Formatieren       | Nur prüfen              |
| ----------------------------------- | ----------------- | ----------------------- |
| Frontend, Skripte und Dokumentation | `npm run format`  | `npm run format:check`  |
| PHP einschließlich `bin/console`    | `composer format` | `composer format:check` |

Prettier liest `.prettierrc.json` und `.prettierignore`. Für PHP gilt
`@PSR12` aus `.php-cs-fixer.dist.php`. Das Entwicklungspaket
`php-cs-fixer/shim` enthält den Formatter samt eigenen Abhängigkeiten
in einem Archiv. Es wird mit `composer install` lokal installiert.

Der Formatter bevorzugt `php8.5` im Suchpfad oder Homebrews `php@8.5`
und verwendet sonst `php`. PHP-CS-Fixer 3.95.33 unterstützt Syntax bis
PHP 8.5. Für den PHP-8.2-Code von diary lässt die Konfiguration zusätzlich
den Lauf mit PHP 8.6 zu. Dabei gibt der Formatter eine Warnung aus.

### npm-Abhängigkeiten aktualisieren

Mit Node 24, npm und `tar` eine oder mehrere bestehende direkte
Abhängigkeiten auf eine exakte Zielversion setzen.

```sh
npm run deps:update -- --dry-run preact@10.29.8 typescript@5.9.3
npm run deps:update -- preact@10.29.8 typescript@5.9.3
npm run deps:check
```

Der Update-Befehl braucht Netz für die npm-Registry. Er übernimmt Manifest,
Lockfile, Archive und Lizenzhinweise nach einer erfolgreichen
Offline-Installation mit leerem Cache. `--dry-run` lässt den Checkout
unverändert. `deps:check` prüft alle npm-Archive und ihre Lizenzhinweise.

Die Lockfiles verwenden lokale Archive. Composer behält die ursprünglichen
Quelladressen als Metadaten. Die [Pakettests](tests/vendor.test.mjs) prüfen
die lokalen Archivpfade und Prüfsummen für beide Paketmanager.

## Lizenz

Der Anwendungscode steht unter [AGPL-3.0-only](LICENSE).
Die [Drittanbieterhinweise](THIRD_PARTY_NOTICES.md) enthalten die zugehörigen
Lizenztexte. Wer eine geänderte Version als Webdienst betreibt, stellt den
Nutzern den zugehörigen Quellcode bereit. Bei Forks den Quellcode-Link in
`frontend/common.tsx` anpassen.
