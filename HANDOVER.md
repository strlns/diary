# Nächste Aufgaben

Die bisherige HANDOVER liegt im [Konzeptarchiv](concepts-archive/HANDOVER-editor-und-redesign.md).
Ziel ist eine vollständige Umstellung des PHP-Backends auf Symfony 7.4 LTS in einem Release. Die Prüfung erfolgt mit isolierten Daten im einzigen Apache-Layout. Der private App-Ordner liegt neben dem Webroot. Die Zielinstallation startet leer. Der Nutzer stellt seine Daten später aus einem Tresor-Backup wieder her.

## Aktuelle Aufgaben

- [x] PHPStan von Stufe 2 auf 8 erhöht und den lokalen PHP-Router aufgenommen. Verbleibende Fälle für fehlende HTTP-Header, Datei- und Datenbankzugriffe sowie die Typen der API geklärt. `composer analyse -- --debug`, Paketprüfung, CLI-/Timeout-Tests und Node-Tests sind durchgelaufen.
- [x] [Sicherheitsprüfung für öffentlichen Betrieb auf Apache/PHP-FPM](SECURITY-AUDIT.md). Schwerpunkt sind Bots und unbekannte Nutzer. Anonyme Anfragen legen vor einem erfolgreichen Login keine PHP-Sitzung an. Der Build legt Release-Metadaten für öffentliche HTTP-Abfragen ab. Anmeldung, Drosselung, CSRF, Nutzertrennung, HTTP-Grenzen, private Pfade, Browser, Tresor-Datenflüsse und Abhängigkeiten geprüft.
- [ ] Vor öffentlicher Freigabe den tatsächlichen Webserver abnehmen. Insbesondere HTTP-Weiterleitung und TLS, öffentliche Request- und Verbindungslimits, effektive FPM-Einstellungen, Dateirechte sowie Backup und Wiederherstellung prüfen. [Abnahme im Audit](SECURITY-AUDIT.md#abnahme-vor-öffentlicher-freigabe)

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
- [x] Nach dem Bild-Commit den Tabelleneditor in „Visuell“ integrieren. Bestehende Markdown-Tabellen bearbeiten und neue Tabellen einfügen können.

## Mobiler Editor

- [x] Auf iOS `maximum-scale=1` im Viewport ergänzen, um den automatischen Zoom beim Fokussieren eines Eingabefelds zu begrenzen.
- [x] Datumsvorschläge in den Editoren am Cursor ausrichten und beim Öffnen der Bildschirmtastatur mitbewegen.
- [x] Im visuellen Editor beim einfachen Klick oder Tippen auf einen Link „Link öffnen“ und „Link bearbeiten“ anbieten.
- [x] Nach iPhone-Rückmeldung überarbeitet. Das Linkmenü reagiert auf kurze Taps. Datumsvorschläge lesen die native Auswahl und werden nach Layoutänderungen neu positioniert.
  - Safari behandelt langes Drücken als native Textauswahl mit eigenem Menü. Die Folge emulierter Mausereignisse hängt vom Ziel und von der Geste ab. WebKit dokumentiert auch zwischenzeitliche Auswahländerungen. Die App wertet daher die DOM-Auswahl aus, lässt lange Gesten beim Browser und erkennt kurze Link-Taps über Pointer Events. [Apple zu Touch-Gesten](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/HandlingEvents/HandlingEvents.html) · [WebKit zur Textauswahl](https://bugs.webkit.org/show_bug.cgi?id=246029)
  - Beim Schreiben steht der Vorschlag am aktuellen Caret. Bei nativer Touch-Auswahl steht die Aktion mit Abstand zum Systemmenü am sichtbaren Viewport-Rand. Die Chrome-Touch-Tests prüfen die Platzierung und das Antippen des Menüs auch ohne nachfolgendes `click`-Ereignis. Auf echtem iOS bleibt die Abnahme offen.

## Zurück-Navigation

- [x] Browser-Zurück und -Vorwärts sowie eine sichtbare Zurück-Schaltfläche für Ansichtswechsel und interne Links. Die Ziele liegen im Arbeitsspeicher des entsperrten Tresors. Der Browserverlauf enthält einen zufälligen Marker und einen Index. Der Test prüft Notiz → Tagebuch → dieselbe Notiz im vorherigen Modus und die Trennung nach erneutem Entsperren.

## Weitere offene Punkte

- [x] Details der Projektstruktur machen mich immer noch nachdenklich. Dateinamen und Ordnerstruktur sollten gängigen Konventionen folgen und möglichst selbsterklärend sein:
  - Warum gibt es z.B. ein Skript `deploy.mjs` und ein `deployment.mjs`? Ich kann mir natürlich den Inhalt anschauen, aber das ist sehr verwirrend. Die separate `DEPLOYMENT.md` ist über 200 Zeilen lang. Trotzdem werden z.B. die Bedeutungen der env Vars nicht erklärt. Bitte fokussiere dich darauf, die Komplexität der Dokumentation zu reduzieren. Abgrenzung zwischen Build und Deployment bleibt in der Datei auch unklar.
  - Die Rollen der Verzeichnisse `vendor` (warum nicht `vendor-js`??), `php-vendor` (warum nicht `vendor-php`??), `frontend` (schlechter Name, warum nicht `src-fe`?), `dist`, `public` (wo wird der Unterschied zwischen `dist` und `public` für neue Nutzer erklärt?) und `src` (Name OK, wenn wir es primär PHP-Projekt sehen) werden nicht leicht verständlich: Die README sollte nach der Einleitung (siehe nächster Punkt) mit einem Abschnitt "Projektstruktur" beginnen. Dann "Build". Dann "Lokaler Betrieb". Dann "Deployment". Dann kommt das Handbuch, ggf. ausgelagert in eine MANUAL.md (kein Muss).
  - Anderer Vorschlag: warum nicht von vornherein Backend und Frontend in der Ordnerstruktur trennen? Momentan ist das alles ziemlich durcheinander. Aber selbst, wenn die Mischung bleibt (composer baut ja auch das FE, usw.): die Rolle von PHP, JS, Node und composer sollte in der README ziemlich direkt erklärt werden. Sonst kann man nicht mal auf einen Blick erkennen, was für den Server, und was für den Client ist.
  - Die oben genannten Abschnitte sollten in ihrer Sprache deutlich klarer werden und sich an eine gewöhnliche README für ein Softwareprojekt anlehnen: in der Einleitung wird beantwortet, was das Projekt kann und welche Komponenten es enthält. Dann folgen die o.g. Abschnitte zur Installation. Dann erst das Handbuch, ggf. mit Verweis auf ausgelagerte Datei. Auch DEPLOYMENT.md darf ausgelagert bleiben, aber es sollte einen nicht direkt mit millionen Details erschlagen, sondenr einen klaren Leitfaden bieten. Es ist momentan schwer möglich, sich einen schnellen Überblick über die Schritte zu verschaffen, es wimmelt von Details und Caveats, nicht mal der Befehl `composer deploy` und seine Voraussetzungen werden genannt. Das wäre aber ein guter Einstieg...
  - Enthält die `composer.lock` nur lokale Pakete? Das (und das gleiche bei der `package-lock` sollte durch Tests abgesichert werden)
  - Nach Umsetzung aller Punkte hier **nochmal** einen Vereinfachungs- und Strukturierungsdurchgang machen. Nicht von Konventionen abweichen, wo es überflüssig ist. Zeig vielleicht mal einem readonly Luna-Agent das Projekt und stell Fragen: kann man das halbwegs schnell durchdringen? Als Mensch, nicht nur als KI. Installationsanleitungen sollten normalerweise keine "Verzweigungen" und tausend Möglichkeiten haben, sondern so eindeutig wie möglich sein.
  - Ergebnis. Composer verwendet `vendor/`. npm- und Composer-Archive liegen in `npm-packages/` und `php-packages/`. `deploy-config.mjs` liest die Zieleinstellungen. README, Handbuch und Apache-Leitfaden sind getrennt. Der schreibgeschützte Einstiegstest mit Luna führte zu einem sichtbaren Hinweis auf die `.env`-Vorlage, die Zielprüfung und den eigenen SSH-Pfad.
- [ ] GitHub-Remote `origin` ist eingerichtet. Ersten Push separat durchführen.
- [ ] Visuellen Editor auf physischen iOS- und Android-Geräten prüfen.
- [ ] Niedrigste Priorität. Prüfen, ob ein Tagfilter zusätzlich zu Ordnern einen Nutzen bringt. Tags gegebenenfalls separat pflegen, ohne sie aus Text oder Markdown-Überschriften abzuleiten.
