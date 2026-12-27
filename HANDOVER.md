# Nächste Aufgaben

Die bisherige HANDOVER liegt im [Konzeptarchiv](concepts-archive/HANDOVER-editor-und-redesign.md).
Ziel ist eine vollständige Umstellung des PHP-Backends auf Symfony 7.4 LTS in einem Release. Die Prüfung erfolgt mit isolierten Daten im einzigen Apache-Layout. Der private App-Ordner liegt neben dem Webroot. Die Zielinstallation startet leer. Der Nutzer stellt seine Daten später aus einem Tresor-Backup wieder her.

## PHPStan und Projektstruktur

- [x] PHPStan als Entwicklungsabhängigkeit einrichten und über `composer analyse` starten. Ein geeignetes Anfangsniveau festlegen und Befunde im betroffenen Code bereinigen.
- [x] Das JS-Skript für `php -l` und den separaten Ordner `tooling/` ablösen. Eine Syntaxprüfung bei Bedarf als Composer-Befehl führen.
- [x] PHP 8.2 als Mindestversion beibehalten. Composer-Archive für Installation und Build aus einem frischen Clone ohne Netz vorhalten. Das Serverpaket enthält die Produktionsabhängigkeiten.

## Symfony 7.4

- [x] Symfony-Routing, HTTP-Kernel und Konsolenbefehle einrichten. Controller und CLI-Befehle in eigene Verzeichnisse legen.
- [x] Die gesamte API, den Einstiegspunkt und alle Benutzer- und Wartungsbefehle auf Symfony überführen. Den bisherigen Datenvertrag für Sitzung, Tresor und Anhänge beibehalten.
- [x] Die bisherige Layoutauswahl entfernen. Das Apache-Paket mit PHP-FPM und einem auf Webroot und privaten Ordner begrenzten `open_basedir` lokal prüfen.
- [x] Die Neuinstallation über SSH schreibgeschützt prüfen. Einen ausdrücklichen Ersteinrichtungsmodus vorsehen, der bestehende Daten schützt.
- [x] Die vollständige Umsetzung unter `/diary/` neu installiert. HTTPS, Release-Wert, CSP, Sitzung, Manifest und die Dateitrennung geprüft. Web-PHP hat die leere Datenbank im privaten App-Ordner angelegt. Die überholte Domain-Regel für den alten App-Ordner ist entfernt.

## npm-Vendoring

- [x] Gezielte Updates laufen über `npm run deps:update -- paket@VERSION`. Der Befehl aktualisiert Manifest, Lockfile, lokale Archive und npm-Lizenzhinweise gemeinsam. `--dry-run` prüft die Vorschau.
- [x] `npm run deps:check` prüft alle Archive und die npm-Lizenzhinweise. Der Update-Befehl verlangt erfolgreiches `npm ci --offline --no-audit` mit leerem Cache, bevor er Änderungen übernimmt.

## Visueller Editor

- [x] Bestehende verschlüsselte Bilder direkt im visuellen Text bearbeiten können. Freistehende Bilder und Bilder mitten im Absatz laden. Alternativtext, Anzeigegröße und Entfernen im Editor unterstützen.
- [x] Notizlinks im visuellen Absatz als Inline-Elemente darstellen, damit Eingabe, Pfeiltasten und Backspace am Link normal funktionieren.
- [x] Beim Markieren eines Datums im visuellen Editor einen Vorschlag zum Verlinken auf den passenden Tagebucheintrag anzeigen.
- [ ] Nach dem Bild-Commit den Tabelleneditor in „Visuell“ integrieren. Bestehende Markdown-Tabellen bearbeiten und neue Tabellen einfügen können.

## Weitere offene Punkte

- [ ] GitHub-Remote `origin` ist eingerichtet. Ersten Push separat durchführen.
- [ ] Visuellen Editor auf physischen iOS- und Android-Geräten prüfen.
- [ ] Niedrigste Priorität. Prüfen, ob ein Tagfilter zusätzlich zu Ordnern einen Nutzen bringt. Tags gegebenenfalls separat pflegen, ohne sie aus Text oder Markdown-Überschriften abzuleiten.
