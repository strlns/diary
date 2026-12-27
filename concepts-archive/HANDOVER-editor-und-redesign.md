# Nächste Aufgaben

- [ ] GitHub-Remote `git@github.com:strlns/diary.git` ist bereits als `origin` eingerichtet. Der erste Push steht noch aus. Der SSH-Key ist derzeit im Keyring verfügbar.
- [x] Der Branch `wyswig` wurde von moritz in master gemerged und der `experiments` Ordner git-ignoriert. Noch offene Punkte aus der `WYSIWYG.md` müssten hier her überführt werden, sofern noch offene Punkte existieren.
      Die Konzeptdatei kann in einen `concepts-archive` Ordner verschoben werden. Nicht viel Zeit
      mit der Suche nach Detailabweichungen verbringen, diese Datei hier ist aktueller.
- [x] Diese Datei hier ist der zentrale Konzeptions-Einstiegspunkt. Nach Abhaken aller Kästchen oder Erreichen von mehr als 120 Zeilen wird sie archiviert und eine neue erstellt. Während der Entwicklung dürfen Punkte präzisiert oder ergänzt, aber nicht entfernt werden. Sie ist bewusst nicht git-ignoriert.
- [x] Vom Tagebuch aus auf Notizen verlinken können.
- [x] Prüfen, ob sich Ordner umbenennen lassen, und die Funktion bei Bedarf ergänzen.
- [x] Ordner- und Notizverwaltung überdenken. Ein selbst angelegter Ordner „Archiv“ soll für alte Notizen praktisch nutzbar sein. Sortierung und verschachtelte Ordner prüfen.
- [x] Die Ordnerverwaltung muss geschachtelte Ordner erlauben, sonst ist ein "Archiv"-Ordner nicht praktisch nutzbar.
- [x] Notizen und Ordner sollten eine simple Pin-Funktion bieten.
- [x] Links zwischen Notizen und Kalender in beide Richtungen und Links zwischen Notizen referenziell stabil halten. Neue Notizlinks per ID speichern. Den aktuellen Titel in der UI anzeigen und nach Umbenennen automatisch aktualisieren. Im Markdown darf die ID sichtbar sein. Bei `[[…]]` keinen Titel als festen Linktext einfügen und keine abweichenden Beschriftungen anbieten. Das bisherige Verhalten namensbasierter Links und der Titelaktualisierung berücksichtigen. Für Kalendertage reicht das absolute Datum als Ziel und Beschriftung.
- [x] Login-Timeout verlängern. Den bisherigen Tresor-Timeout als Standard beibehalten. Beide getrennt per Umgebungsvariable konfigurierbar machen.
- [x] Prettier, ESLint und einen PHP-Linter mit vernünftigen Standardkonfigurationen einrichten.
- [x] Notizliste und visuelle Werkzeugleiste vor größeren Umbauten kompakter machen.
- [x] **Design**: im Ordner `experiments/redesign` liegen einige Vorlagen für ein Redesign. Auch, wenn in einer davon steht "finales Design": es sind nur Ideen, wo inhaltlich Dinge nicht
      zur App passen, machst du Kompromisse.
- [x] Das user.php CLI-Tool sollte auch das Entfernen von Benutzern sowie das Ändern von Passwörtern ermöglichen. Für das Entfernen reicht vorerst eine Bestätigungsfunktion, es gibt keine "Admin-User", nur den Serveradmin. Die Tresordateien sind ja ohnehin portabel.
- [x] Der Nutzer sollte in der App die Möglichkeit haben, sein eigenes Passwort zu ändern. Dazu wird natürlich das alte Passwort benötigt, und eine explizite Bestätigung + Doppeleingabe zu ändern.
- [x] Der Nutzer sollte in der App die Möglichkeit haben, das Passwort einer Tresordatei zu ändern. Dazu wird natürlich das alte Passwort benötigt, und eine explizite Bestätigung + Doppeleingabe zu ändern.
- [x] Das Anlegen oder Löschen von Nutzeraccounts bleibt weiter erstmal der CLI vorbehalten.
- [x] Warum exakt gibt es für "Tooling" ein eigenes npm-Projekt? Damit die Sachen nicht auf dem Server landen? Das ist dubios, dafür haben wir doch einen Bundler? Warum sind die nicht einfach devDependencies?
  - Schau dir in dem Zug bitte auch das Vendoring der Dependencies nochmal an. Ich verstehe nicht, warum in der package-lock nur "@milkdown/utils" einen lokalen Pfad hat. Das Projekt soll mit npm + composer installierbar sein, selbst wenn man keine Internetverbindung hätte, und nur das Repository cloned.
- [x] Kalender von heute, und die zuletzt bearbeite Notiz, starten im "Visuell"-Modus.
- [x] Nach Login oder, bei etwas längerer Inaktivität nach Entsperren des Tresors, startet die App am heutigen Tag im Tagebuchmodus.
- [x] Die Nutzer-Menü-Sektion unten links ist etwas aufgehübscht (besser zentriert, kleiner
      Avatar mit dem gewählten Bild + dem Menü aus dem Tresor-Screen).
- [x] Es gibt noch ein paar mehr Standard-Themabilder (8 insgesamt), und für selbst hochgeladene Bilder auch noch mehr Farbschemata, die in der Auswahl aber hinter einem
      ...-Menü liegen, um es nicht zu überfüllen.
- [x] Der Nutzer kann auch selbst eine Farbe auswählen statt des Bilds, die mit einem subtilen, schwachen Gradien dargestellt wird.
- [x] Die Anwendung bekommt subtile Schatten an den Grenzlinien, wie im Mock (minimal, subtil)
- [x] Wo es sinnvoll ist, kann der Nutzer selbst ein bisschen verschieben und die Größe der Bereiche ändern (nur Desktop). Textareas können das immer, ist ja schon nativ, aber würde sich
      lohnen, Nutzeränderungen an der Größe des Tagebuch-Felds zu speichern.
- [x] Ich mag den Calendar-Resize-Button im Tagebuch. Das gleiche könnte man natürlich auch für den WYSIWIG-Modus machen, auch wenn der nicht unbedingt einen permanenten Menüpunkt braucht. Ich könnte mir einen dynamischen Unterpunkt mit dem Datum unter "Tagebuch" vorstellen, der rein indikativ ist, und wieder verschwindet, wenn man die große Ansicht verlässt.

## Bugs 26.12. A

- [x] Datumsvorschläge bei WYSIWYG erscheinen über dem Editor und verschieben ihn beim Tippen: das muss weg. Warum nicht das Popup wie beim Markdown-Editor?
- [x] Im WYSIWYG löst bereits "1.1" in einer Überschriftenhierarchie einen Datumsvorschlag aus. Das ist nicht gut. Wenigstens der zweite Punkt im Text sollte Pflicht sein (Ausnahmen für Überschriften etc. erstmal vermeiden, da könnten Datumswerte evt. sinnvoll sein).
- [x] Die Vorschläge von Markdown- und WYSIWYG bei Datumswerten sollten einheitlich sein (s.o.)
- [x] Je nachdem, was der Nutzer eintippt, sollte adaptiv vervollständigt werden:
  - also wenn man z.B. "24.12." eingibt, könnte als erster Vorschlag "24.12.2026" sinnvoller sein, als "Donnerstag, 24.12.2026". Das ganze muss aber kontextabhängig sein: wenn ich bereits in einer Hierarchie oder Aufzählung mit anderen Datumswerten bin, die etwa ohne Jahr oder mit Tag sind, sollte der oberste Vorschlag dem auch entsprechen.
  - "oberster Vorschlag" heißt: es können mehrere Datumsvorschläge gemacht werden, wenn der Kontext nicht eindeutig ist. Allerdings nicht zu aggressiv und nicht zu viele.

---

Für Links und Anhänge sind vorerst keine Migrationen nötig. Es gibt bisher nur Testlinks und zwei Testbilder.

Die Ordnerauswahl zeigt vollständige Pfade wie `Archiv/2026`. Der Ordnerfilter schließt Unterordner ein. Angeheftete Einträge stehen oben, danach gilt die Titelsortierung.

## Nach praktischer Abnahme prüfen

- [x] Linkdialog bei mehrfach vorkommenden Links mit Touch-Emulation geprüft. Die Prüfung auf echten Geräten bleibt offen.
- [x] Ordnerumbenennung, Anzeige aktueller Notiztitel im Tagesrückblick und vom Standard abweichende Zeitlimits als gezielte Regressionstests ergänzen.

## Stand nach der Umsetzung

- Der heutige Eintrag startet nach dem Entsperren visuell. Beim ersten Aufruf von „Notizen“ wird die zuletzt bearbeitete Notiz visuell geöffnet. Ihre ID liegt ab der nächsten Notizbearbeitung im verschlüsselten Tresor (Schema 7).
- Die Größen für Kalender, Notizliste und Tagesrückblick bleiben pro Browser erhalten. Die Großansicht ist vorübergehend. Ziehen oder Pfeiltasten ändern die Maße, Doppelklick oder Enter setzen sie zurück.

- Das Konzept liegt in `concepts-archive/WYSIWYG.md`. Die Tests verwenden weiterhin den dortigen Wochenplan.
- ESLint und Prettier sind devDependencies. Die Offline-Installation nutzt 293 lokale npm-Archive. Der Build übernimmt keine npm-Archive ins Serverpaket.
- „Tagebuch“ zeigt einen kompakten Monatskalender und auf dem Desktop die Einträge des Monats. „Kalender“ hat eine eigene Monats-, Wochen- und Listenansicht mit Tagesvorschau. Die Suche in Tagesrückblicken bleibt deaktiviert.
- [ ] Visuellen Editor auf echten iOS- und Android-Geräten mit Bildschirmtastatur, Auswahl, Fotos, verschachtelten Aufgaben und Undo prüfen.
- [ ] Offen, niedrigste Priorität — Bringt ein Tagfilter für Kalendereinträge und Notizen zusätzlich zu Ordnern genug Nutzen? Falls ja, Tags separat pflegen. Keine Tags aus Text oder Markdown-Überschriften ableiten.

## Datumsvorschläge und visueller Editor

- [x] Kalenderlinks im visuellen Text bearbeitbar halten. Beim Übernehmen eines Datumsvorschlags mitten im Absatz bleibt der Cursor hinter dem Link. Enter und Backspace bearbeiten den Text.
- [x] Datumsvorschläge in Markdown und Visuell mit Tab übernehmen, mit Esc schließen und mit Pfeil runter erneut öffnen. Offene Vorschläge mit den Pfeiltasten durchgehen.
- [x] Bei ausgeschriebenen Wochentagen im Fließtext zuerst den letzten und dann den kommenden Termin anbieten. Datierte Listen und Tabellen behalten ihren Kontext.
- [x] Die Datumskurzformen mit `@` entfernen. Vorhandener Text und gespeicherte Kalenderlinks bleiben erhalten.

## Für die nächste HANDOVER besprechen

- [ ] PHP-Analyse und Repository-Struktur klären. Der JS-Aufruf unter `tooling/` prüft derzeit nur PHP-Syntax. Vorschlag sind statische Analyse mit PHPStan über Composer und eine kleinere Verzeichnisstruktur. Entscheiden, ob Routing, HTTP und CLI einen Einstieg in Symfony 7.4 LTS rechtfertigen.
- [ ] Den Update-Ablauf für lokale npm-Archive vereinfachen. Vorschlag ist ein reproduzierbarer Befehl für Archive, Lockfile und Lizenzhinweise mit anschließender Offline-Prüfung.
