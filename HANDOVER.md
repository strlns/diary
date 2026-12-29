# Nächste Aufgaben

Die bisherige HANDOVER liegt im [Konzeptarchiv](concepts-archive/HANDOVER-editor-und-redesign.md).

## Übergabe vom 29.12.2026

### Vorarbeiten

- Seitentitel und Meta-Beschreibung in `templates/app.html` sowie weitere Textstellen im Frontend gesichtet. Die Fundstellen stehen unten.
- Icon-Buttons stichprobenartig geprüft. Viele haben bereits ein `aria-label`, einige zusätzlich ein `title`. Die Tresorhilfe in `frontend/main.tsx` hat einen eigenen Tooltip mit Touch-Bedienung.
- In einer separaten Arbeitskopie einen axe-core-Test vorbereitet und den lokalen Testserver mit isolierten Konten gestartet. Chrome konnte in der Sandbox nicht starten. Der erneute Versuch wurde vor der Freigabe abgebrochen. Zu diesem Zeitpunkt lagen noch keine Prüfergebnisse vor.

### Umsetzung und Prüfung

- [x] **Texte gekürzt.** Seitentitel und Beschreibung sind sachlich. Die leere Notizliste zeigt „Noch keine Notizen“. Die Schreibaufforderungen im Markdown-Editor und im Tagesrückblick entfallen.
- [x] **Tooltips für Icon-Buttons.** Die Beschriftung erscheint bei Maus-Hover und Tastaturfokus. Escape schließt den Hinweis. Die Tresorhilfe bleibt separat per Touch aufrufbar.
- [x] **Barrierefreiheit geprüft.** Überschriften und Tastaturzugang zum scrollbaren Text korrigiert. Der erneute axe-Scan lief in acht Ansichten auf Desktop und Mobilgröße ohne gemeldeten Verstoß. [Umfang und Grenzen](VALIDATION.md#tooltips-und-zielnotizen)
- [x] **Touch-Verhalten im Browser geprüft.** Der Test für die Editorhilfe prüft den ersten Tap. Die Geräteabnahme bleibt unten offen.
- [x] **Zielnotiz im selben Dialog wählen oder anlegen.** „Auswahl verschieben“ hängt den Text an eine bestehende Notiz an oder legt eine neue an. Speichern aktualisiert beide Notizen in einer Transaktion. Abbruch, ungültiger Titel, Rücklink und erneutes Entsperren sind getestet.

## Visuelle Tabellen – umgesetzt

- [x] **Direkt bearbeiten.** Klick und Tastaturfokus aktivieren die gewählte Zelle im visuellen Editor. Escape oder ein Wechsel aus der Tabelle und ihren Werkzeugen beendet die Bearbeitung.
- [x] **Werkzeugleiste.** Auf dem Desktop dockt sie bei genügend Platz unter den Editorwerkzeugen an. Sonst schwebt sie in der Nähe der Tabelle. Zeilen, Spalten, Ausrichtung, Rückgängig und Wiederholen sind horizontal erreichbar. Der Papierkorb bleibt rechts sichtbar.
- [x] **Optionaler Tabellenkopf.** Leere Köpfe bleiben in der Vorschau verborgen. Die Tabellenleiste bietet Bearbeiten und Leeren an.
- [x] **Autosave.** Änderungen bleiben beim Verlassen erhalten. Das Löschen der ganzen Tabelle lässt sich rückgängig machen. Editorhilfe angepasst.
- [x] **Links und Formatierung.** Der Linkdialog bearbeitet Notiz-, Tages- und Weblinks. Einfache Zellen unterstützen Fett, Kursiv, Durchstreichen und Inline-Code. Für einen einzelnen Listenpunkt oder ein Zitat pro Zelle gibt es eine [diary-Erweiterung](docs/MANUAL.md). Komplexe Mischungen bleiben in „MD bearbeiten“ zugänglich.
- [x] **Bilder.** Leere Zellen nehmen ein Bild mit Alternativtext auf. Während der Umrechnung erscheint ein Platzhalter. Darstellung und Größenwahl sind auf 144 × 144 Pixel begrenzt.
- [x] **Leere Kopfzellen.** Gewöhnliche Tabellen starten in beiden Editoren mit leeren Köpfen. Zeitraumtabellen behalten „Datum“ und „Notiz“.
- [x] **Mobilansicht.** Die kompakte Werkzeugleiste lässt sich horizontal scrollen. Fokus, verkleinerter Bildschirmausschnitt, Löschen und Rückgängig sind [in Chrome geprüft](VALIDATION.md#visuelle-tabellen). Die Geräteabnahme bleibt offen.

## Weitere Änderungen – umgesetzt

- [x] **Markdown-Überschriften.** Alle sechs Ebenen sind in „Visuell“ und „Lesen“ abgestuft. In Chrome bei 375 und 1400 Pixeln mit und ohne Serifen geprüft.
- [x] **Bildplatzhalter.** Bei bekannten Maßen bleibt die Bildfläche mit einem Bildsymbol bis zur Anzeige reserviert.
- [x] **Notizlinks.** Markierter Text bleibt erhalten. Die Checkbox im Linkdialog übernimmt auf Wunsch den aktuellen Notiztitel. Wikilinks folgen weiterhin Umbenennungen.
- [x] **Akzentfarbe für Fettschrift.** Im Profil und am Zahnrad wählbar, standardmäßig aus. Linkfarben und Markdown bleiben erhalten.
- [x] **Tastenkürzel.** Strg oder ⌘ mit B für Fett und I für Kursiv im visuellen Editor und in Tabellenzellen.
- [x] **Entsperren.** Derselbe Tab stellt bei derselben Anmeldung die vorherige Ansicht einschließlich Editor-Modus wieder her. Fehlende Ziele, Logout und Kontowechsel sind geprüft. URL-Routing bleibt separat zu klären.
- [x] **Tagfilter geprüft.** Ordner mit Unterordnern, Suche und angeheftete Notizen decken die Navigation innerhalb der Notizen ab. Tags könnten etwa alle Tage und Notizen einer Reise verbinden, auch wenn der Reiseort im Text fehlt. Empfehlung: Die zusätzliche Pflege erst einführen, wenn solche gemeinsamen Suchen regelmäßig vorkommen. Tags dann separat vergeben und weder aus Text noch aus Überschriften ableiten.

## Offene Punkte

- [ ] **Hohe Priorität – Geräteabnahme der mobilen Datumsvorschläge.** Auf dem iPhone war „Mit Tagebuch verlinken“ weit oberhalb des sichtbaren Ausschnitts über anderen Bedienelementen praktisch unauffindbar. Die neue gemeinsame Positionierung mit eigener Randleiste für Touch-Markierungen in Safari und auf Android während des Scrollens und der Tastaturbewegung prüfen. Insbesondere das Zusammenspiel mit dem nativen Kopiermenü testen. [Konzept, Fehlernachweis und Geräteabnahme](MOBILE-VORSCHLAEGE.md)
- [ ] **Vor öffentlicher Freigabe** den Linux-Webspace gemäß [Audit-Checkliste](SECURITY-AUDIT.md#abnahme-vor-öffentlicher-freigabe) abnehmen. Insbesondere SSH- und Web-PHP-Pfade in der Chroot, HTTPS und HSTS, das `__Host-`-Sitzungscookie, FPM-Einstellungen, Limits, Dateirechte, Release-Wert und Wiederherstellung aus einer Sicherung prüfen.
- [ ] **Mobiler Editor** auf echten iOS- und Android-Geräten mit Bildschirmtastatur, Textauswahl, Datumsvorschlägen, Links, Tabellen, verschachtelten Aufgaben, Fotos und Undo prüfen. In Safari nach längerem Wechsel zwischen Tagebuch und Notizen besonders auf selbstständiges Weiterscrollen nach Fokuswechsel und die leere iOS-Leiste mit Haken achten. [Prüfablauf](VALIDATION.md#visueller-reiter)

## Erledigt – Projekt und Betrieb

- [x] Erster Push auf `origin/main` erfolgt. Die lokalen Paketarchive und die Offline-Installation bleiben erhalten.
- [x] Prettier und PHP-CS-Fixer mit PSR-12 eingerichtet. Der gemeinsame Pre-Commit-Hook formatiert vorgemerkte Inhalte und erhält ungestagte Änderungen. [Einrichtung und Befehle](README.md#formatierung)
- [x] Apache-Build und Update um entbehrliche Symfony-Hilfsprogramme, die Windows-Eingabehilfe und Entwicklungsmetadaten bereinigt. Release-Wert nach simuliertem Update lokal geprüft.
- [x] PHPStan von Stufe 2 auf 8 erhöht und den lokalen PHP-Router aufgenommen. Verbleibende Fälle für fehlende HTTP-Header, Datei- und Datenbankzugriffe sowie die Typen der API geklärt. `composer analyse -- --debug`, Paketprüfung, CLI-/Timeout-Tests und Node-Tests sind durchgelaufen.
- [x] [Sicherheitsprüfung für öffentlichen Betrieb auf Apache/PHP-FPM](SECURITY-AUDIT.md). Schwerpunkt sind Bots und unbekannte Nutzer. Anonyme Anfragen legen vor einem erfolgreichen Login keine PHP-Sitzung an. Der Build legt Release-Metadaten für öffentliche HTTP-Abfragen ab. Anmeldung, Drosselung, CSRF, Nutzertrennung, HTTP-Grenzen, private Pfade, Browser, Tresor-Datenflüsse und Abhängigkeiten geprüft.

## PHPStan und Projektstruktur

- [x] Projektübersicht, Build, lokalen Betrieb und Deployment in der README getrennt. Das Handbuch und der Apache-Leitfaden sind eigenständig.
- [x] Frontend in `editor/`, `journal/` und `notes/` gegliedert. Einstieg, gemeinsame Datums- und Linkfunktionen, Datenhaltung und Styles bleiben direkt in `frontend/`. [Projektübersicht](README.md#projektstruktur)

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

- [x] Auf Touchgeräten beim Wiederherstellen der Auswahl den zusätzlichen Scrollbefehl unterdrückt. Vor dem Entfernen des Editors werden Fokus und Auswahl freigegeben. Der Chrome-Test reproduzierte einen einzelnen Sprung. Die Dauerschleife und die native iOS-Leiste bleiben auf dem Gerät zu prüfen.
- [x] Auf iOS `maximum-scale=1` im Viewport ergänzen, um den automatischen Zoom beim Fokussieren eines Eingabefelds zu begrenzen.
- [ ] Datumsvorschläge während des Scrollens und der Tastaturbewegung am Cursor oder an der Auswahl halten. Die neue Umsetzung wartet auf die Geräteprüfung.
- [x] Im visuellen Editor beim einfachen Klick oder Tippen auf einen Link „Link öffnen“ und „Link bearbeiten“ anbieten.
- [x] Nach iPhone-Rückmeldung überarbeitet. Das Linkmenü reagiert auf kurze Taps. Datumsvorschläge lesen die native Auswahl und werden nach Layoutänderungen neu positioniert.
  - Safari behandelt langes Drücken als native Textauswahl mit eigenem Menü. Die Folge emulierter Mausereignisse hängt vom Ziel und von der Geste ab. WebKit dokumentiert auch zwischenzeitliche Auswahländerungen. Die App wertet daher die DOM-Auswahl aus, lässt lange Gesten beim Browser und erkennt kurze Link-Taps über Pointer Events. [Apple zu Touch-Gesten](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/HandlingEvents/HandlingEvents.html) · [WebKit zur Textauswahl](https://bugs.webkit.org/show_bug.cgi?id=246029)
  - Bisheriger Versuch mit Platzierung am Viewport-Rand bei Touch-Auswahl. Die iPhone-Rückmeldung widerlegt die Annahme, dass die Aktion so sichtbar bleibt. Der ursprüngliche Touch-Test für das Datum prüfte lediglich den Mindestabstand. Der Test ohne nachfolgendes `click` betrifft das Menü für bestehende Links. [Neuer Ansatz](MOBILE-VORSCHLAEGE.md)

## Zurück-Navigation

- [x] Browser-Zurück und -Vorwärts sowie eine sichtbare Zurück-Schaltfläche für Ansichtswechsel und interne Links. Die Ziele liegen im Arbeitsspeicher des entsperrten Tresors. Der Browserverlauf enthält einen zufälligen Marker und einen Index. Der Test prüft Notiz → Tagebuch → dieselbe Notiz im vorherigen Modus und die Trennung nach erneutem Entsperren.
