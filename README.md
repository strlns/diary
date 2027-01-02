# diary

diary ist ein privates Tagebuch mit Kalender und verknüpften Markdown-Notizen.
Der Browser bearbeitet und verschlüsselt die Inhalte. Der Server verwaltet
Konten und Sitzungen und speichert verschlüsselte Tresore und Anhänge.

Die App besteht aus einem PHP-Backend mit Symfony und SQLite sowie einem
Preact-Frontend aus TypeScript, CSS und WebAssembly. Node und npm bauen das
Frontend. Composer installiert die PHP-Pakete und startet den gemeinsamen
Build. Auf dem Webserver läuft PHP. Das gebaute Frontend läuft im Browser.

Die Oberfläche startet auf Englisch. Über „Language“ bei der Anmeldung oder
im Profil wechselst du auf [Deutsch](docs/MANUAL.md#sprache).

## Screenshots

Die Aufnahmen zeigen ein temporäres Tagebuch mit fiktiven Einträgen. Ein Klick öffnet das PNG in Originalgröße.

<table>
  <tr>
    <td align="center">
      <strong>Tagebuch</strong><br>
      <a href="docs/assets/01-tagebuch.png">
        <img src="docs/assets/01-tagebuch.png" alt="Tagesnotizen mit Monatsleiste und eigenen Feldern" width="420">
      </a>
    </td>
    <td align="center">
      <strong>Notizen</strong><br>
      <a href="docs/assets/03-notizen.png">
        <img src="docs/assets/03-notizen.png" alt="Verknüpfte Notiz mit Ordnern und Rückverweisen" width="420">
      </a>
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Monatskalender</strong><br>
      <a href="docs/assets/02-kalender.png">
        <img src="docs/assets/02-kalender.png" alt="Monatskalender mit Textvorschauen und Tagesdetails" width="420">
      </a>
    </td>
    <td align="center">
      <strong>Kalender auf dem Smartphone</strong><br>
      <a href="docs/assets/05-kalender-mobil.png">
        <img src="docs/assets/05-kalender-mobil.png" alt="Mobiler Kalender mit Tagesdetails" width="80" height="310">
      </a>
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Visueller Texteditor</strong><br>
      <a href="docs/assets/12-visueller-texteditor.png">
        <img src="docs/assets/12-visueller-texteditor.png" alt="Eine Notiz mit Fließtext im Reiter Visuell" width="420">
      </a>
    </td>
    <td align="center">
      <strong>Eigene Felder</strong><br>
      <a href="docs/assets/07-felder.png">
        <img src="docs/assets/07-felder.png" alt="Felder verwalten und Kalenderzeichen zuweisen" width="420">
      </a>
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Tabelle in „Lesen“ bearbeiten</strong><br>
      <a href="docs/assets/11-tabelleneditor-lesen.png">
        <img src="docs/assets/11-tabelleneditor-lesen.png" alt="Geöffnete Tabellenbearbeitung im Reiter Lesen" width="420">
      </a>
    </td>
    <td align="center">
      <strong>Tabelle in „Visuell“ bearbeiten</strong><br>
      <a href="docs/assets/04-tabelleneditor.png">
        <img src="docs/assets/04-tabelleneditor.png" alt="Geöffnete Tabellenbearbeitung im Reiter Visuell" width="420">
      </a>
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Profil und Farben</strong><br>
      <a href="docs/assets/06-profil-und-farben.png">
        <img src="docs/assets/06-profil-und-farben.png" alt="Profileinstellungen für Willkommensbild, Farben und Schrift" width="420">
      </a>
    </td>
    <td align="center">
      <strong>Sicherung</strong><br>
      <a href="docs/assets/10-sicherung.png">
        <img src="docs/assets/10-sicherung.png" alt="Verschlüsseltes Backup und Wiederherstellung" width="420">
      </a>
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Anmeldung</strong><br>
      <a href="docs/assets/08-login.png">
        <img src="docs/assets/08-login.png" alt="Login mit Benutzername und Login-Passwort" width="420">
      </a>
    </td>
    <td align="center">
      <strong>Tresor entsperren</strong><br>
      <a href="docs/assets/09-tresor.png">
        <img src="docs/assets/09-tresor.png" alt="Separates Entsperren des Tresors mit Willkommensbild" width="420">
      </a>
    </td>
  </tr>
</table>

## Projektstruktur

| Pfad                             | Inhalt                                                                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/`                           | PHP-Backend mit HTTP-Controllern, Konsolenbefehlen und SQLite-Zugriff.                                                                     |
| `frontend/`                      | Einstieg über `main.tsx` und `Workspace.tsx`, gemeinsame Module, CSS und Assets.                                                           |
| `frontend/editor/`               | Visueller Editor, Milkdown, Tabellen und gemeinsame Werkzeuge für Markdown und Visuell.                                                    |
| `frontend/journal/`              | Kalender, Tagesnotizen und Eingabefelder.                                                                                                  |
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

Im [Handbuch](docs/MANUAL.md) stehen Kalender, Notizen, Markdown, der visuelle
Editor, Bilder, Tabellen sowie Backup und Wiederherstellung.

## Entwicklung

`npm run lint` prüft das Frontend, `composer analyse` das PHP-Backend.
`npm test` startet die verfügbaren Tests mit gebauten Assets und Chrome.
Weitere Prüfungen stehen in [VALIDATION.md](VALIDATION.md).

### Übersetzungen

`frontend/i18n.ts` stellt `l()` bereit. Der englische Wortlaut ist Schlüssel
und Fallback. Deutsche Übersetzungen stehen in `frontend/de.ts`. Beispiel
für einen Feldnamen mit frei positionierbarem Platzhalter ist
`l('Edit {name}', { name: field.name })`. Nur Anwendungstexte als Schlüssel
verwenden. Benutzereingaben bleiben Werte. Texte beim Rendern übersetzen,
damit ein Sprachwechsel offene Editoren erhält. URLs und gespeicherte
Kennungen sind sprachunabhängig.

Die Sprachwahl wird als `diary.language` lokal im Browser abgelegt.
Die Versionsfreigabe in `templates/boot.js` läuft vor dem Laden des
App-Bundles und enthält deshalb ihre eigenen kurzen Übersetzungen.
Die englischen Emoji-Bezeichnungen in `frontend/emoji-en.tsv` basieren auf
Unicode-Zeichennamen (Unicode 17). Flaggen nutzen die englischen
Regionsnamen des Browsers.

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
