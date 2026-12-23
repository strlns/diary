# Nächste Aufgaben

- [ ] GitHub-Remote `git@github.com:strlns/diary.git` ist bereits als `origin` eingerichtet. Der erste Push steht noch aus. Der SSH-Key ist derzeit im Keyring verfügbar.
- [ ] Der Branch wyswig wurde von moritz in master gemerged und der `experiments` Ordner git-ignoriert. Noch offene Punkte aus der `WYSIGIG.md` müssten hier her überführt werden, sofern noch offene Punkte existieren.
      Die Konzeptdatei kann in einen `concepts-archive` Ordner verschoben werden. Nicht viel Zeit
      mit der Suche nach Detailabweichungen verbringen, diese Datei hier ist aktueller.
- [ ] Diese Datei hier ist der zentrale Konzeptions-Einstiegspunkt. Nach Abhaken aller Kästchen oder Erreichen von mehr als 120 Zeilen wird sie archiviert und eine neue erstellt. Während der Entwicklung dürfen Punkte präzisiert oder ergänzt, aber nicht entfernt werden. Sie ist bewusst nicht git-ignoriert.
- [x] Vom Tagebuch aus auf Notizen verlinken können.
- [x] Prüfen, ob sich Ordner umbenennen lassen, und die Funktion bei Bedarf ergänzen.
- [x] Ordner- und Notizverwaltung überdenken. Ein selbst angelegter Ordner „Archiv“ soll für alte Notizen praktisch nutzbar sein. Sortierung und verschachtelte Ordner prüfen.
- [ ] Die Orderverwaltung muss geschachtelte Ordner erlauben, sonst ist ein "Archiv"-Ordner nicht praktisch nutzbar.
- [ ] Notizen und Ordner sollten eine simple Pin-Funktion bieten.
- [x] Links zwischen Notizen und Kalender in beide Richtungen und Links zwischen Notizen referenziell stabil halten. Neue Notizlinks per ID speichern. Den aktuellen Titel in der UI anzeigen und nach Umbenennen automatisch aktualisieren. Im Markdown darf die ID sichtbar sein. Bei `[[…]]` keinen Titel als festen Linktext einfügen und keine abweichenden Beschriftungen anbieten. Das bisherige Verhalten namensbasierter Links und der Titelaktualisierung berücksichtigen. Für Kalendertage reicht das absolute Datum als Ziel und Beschriftung.
- [x] Login-Timeout verlängern. Den bisherigen Tresor-Timeout als Standard beibehalten. Beide getrennt per Umgebungsvariable konfigurierbar machen.
- [x] Prettier, ESLint und einen PHP-Linter mit vernünftigen Standardkonfigurationen einrichten.
- [x] Notizliste und visuelle Werkzeugleiste vor größeren Umbauten kompakter machen.
- [ ] Das user.php CLI-Tool sollte auch das Entfernen von Benutzern sowie das Ändern von Passwörtern ermöglichen. Für das Entfernen reicht vorerst eine Bestätitungsfunktion, es gibt keine "Admin-User", nur den Serveradmin. Die Tresordateien sind ja ohnehin portabel.
- [ ] Der Nutzer sollte in der App die Möglichkeit haben, sein eigenes Passwort zu ändern. Dazu wird natürlich das alte Passwort benötigt, und eine explizite Bestätigung + Doppeleingabe zu ändern.
- [ ] Der Nutzer sollte in der App die Möglichkeit haben, das Passwort einer Tresordatei zu ändern. Dazu wird natürlich das alte Passwort benötigt, und eine explizite Bestätigung + Doppeleingabe zu ändern.
- [ ] Das Anlegen oder Löschen von Nutzeraccounts bleibt weiter erstmal der CLI vorbehalten.
- [ ] Warum exakt gibt es für "Tooling" ein eigenes npm-Projekt? Damit die Sachen nicht auf dem Server landen? Das ist dubios, dafür haben wir doch einen Bundler? Warum sind die nicht einfach devDependencies?
  - Schau dir in dem Zug bitte auch das Vendoring der Dependencies nochmal an. Ich verstehe nicht, warum in der package-lock nur "@milkdown/utils" einen lokalen Pfad had. Das Projekt soll mit npm + composer installierbar sein, selbst wenn man keine Internetverbindung hätte, und nur das Repository cloned.

## Bugs 26.12. A

- [ ] Datumsvorschläge bei WYSWIG erscheinen über dem Editor und verschieben ihn beim Tippen: das muss weg. Warum nicht das Popup wie beim Markdown-Editor?
- [ ] Im WYSIWIG löst bereits "1.1" in einer Überschriftenhierarchie einen Datumsvorschlag aus. Das ist nicht gut. Wenigstens der zweite Punkt im Text sollte Pflicht sein (Ausnahmen für Überschriften etc. erstmal vermeiden, da könnten Datumswerte evt. sinnvoll sein).
- [ ] Die Vorschläge von Markdown- und WYSWIG bei Datumswerten sollten einheitlich sein (s.o.)
- [ ] Je nachdem, was der Nutzer eintippt, sollte adaptiv vervollständigt werden:
  - also wenn man z.B. "24.12." eingibt, könnte als erster Vorschlag "24.12.2026" sinnvoller sein, als "Donnerstag, 24.12.2026". Das ganze muss aber kontextabhängig sein: wenn ich bereits in einer Hierarchie oder Aufzählung mit anderen Datumswerten bin, die etwa ohne Jahr oder mit Tag sind, sollte der oberste Vorschlag dem auch entsprechen.
  - "oberster Vorschlag" heißt: es können mehrere Datumsvorschläge gemacht werden, wenn der Kontext nicht eindeutig ist. Allerdings nicht zu aggressiv und nicht zu viele.

---

Für Links und Anhänge sind vorerst keine Migrationen nötig. Es gibt bisher nur Testlinks und zwei Testbilder.

Die Ordnerliste bleibt vorerst flach. Notizen werden nach Titel sortiert und „Archiv“ ist über den Ordnerfilter erreichbar.

## Nach praktischer Abnahme prüfen

- Linkdialog auch bei mehrfach vorkommenden Links und auf Touch-Geräten prüfen.
- Ordnerumbenennung, Anzeige aktueller Notiztitel im Tagesrückblick und vom Standard abweichende Zeitlimits als gezielte Regressionstests ergänzen.
