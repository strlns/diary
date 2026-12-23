# Visuell schreiben in diary

**Ergebnis von Meilenstein 1** · [Vergleichsprototypen und Messwerte](experiments/wysiwyg/README.md) sprechen für Milkdown als ersten Versuch zur begrenzten Tabellenbearbeitung. Beide Kandidaten bestanden die zwölf Prüfungen mit gezielten Änderungen am Originaltext. Für vollständige Notizen scheiterten beide Standardexporte an alten Wikilinks und Bildquellen. Es wurde noch keine Bibliothek in die App übernommen.

## Wie sich das anfühlen soll

Eine gespeicherte Notiz öffnet sich weiterhin in **Lesen**, eine neue in **Markdown**. Als dritter Reiter kommt **Visuell** hinzu. Beim ersten Versuch heißt die Aktion enger gefasst „Tabelle bearbeiten“ und steht direkt an geeigneten Tabellen. Den dritten Reiter erst zeigen, wenn auch Fließtext, Listen, Links und Bilder bearbeitbar sind.

Beispiel Wochenplan. Ich tippe in der Tabelle auf „Suppe“, ersetze es durch „Pasta“, füge darunter eine Zeile ein und übernehme den nächsten Tag. Das Datum bleibt gewöhnlicher Text. Ein Tipp auf „Lesen“ zeigt die fertige Tabelle. In „MD bearbeiten“ kann ich die drei Aktionen mit ⌘Z bzw. Strg+Z einzeln zurücknehmen. Eine Notizverknüpfung in der Nachbarzelle behält ihre ID, ein Foto darunter seine Größe.

Die drei Ansichten verwenden denselben Notiztext. Öffnen, Auswählen und Wechseln lösen keinen Schreibvorgang aus. Lässt sich eine Stelle visuell nicht sicher ändern, bleibt sie sichtbar und erhält „In Markdown bearbeiten“. Das öffnet den Quelltext an der passenden Stelle. Kein automatisches Reparieren beim Öffnen.

## Welche fertige Lösung passt?

| Kandidat | Was wir übernehmen können | Was wir nachweisen müssen |
| --- | --- | --- |
| **Tiptap 3** mit `@tiptap/core`, `@tiptap/extension-table` und versuchsweise `@tiptap/markdown` | Frameworkunabhängiger Editor, [TableKit](https://tiptap.dev/docs/editor/extensions/nodes/table), [eigene Markdown-Tokenizer](https://tiptap.dev/docs/editor/markdown/advanced-usage/custom-tokenizer). Wie unsere Leseansicht verwendet die [Markdown-Erweiterung](https://tiptap.dev/docs/editor/markdown) Marked. | Markdown ist als Beta gekennzeichnet. Die Doku begrenzt Tabellen auf ein Kind pro Zelle. Formatierter Text und Links im selben Absatz müssen funktionieren. [Eingebettetes HTML](https://tiptap.dev/docs/editor/markdown/getting-started/basic-usage) kann im Browser interpretiert werden. Diesen Pfad ausschließen. Gemeinsame Parserfamilie garantiert keine identische Ausgabe. |
| **Milkdown** mit `@milkdown/kit`, CommonMark und GFM | Das [GFM-Preset](https://milkdown.dev/docs/api/preset-gfm) bringt Tabellenbearbeitung, Aufgaben und Durchstreichen mit. Der [Transformer](https://milkdown.dev/docs/api/transformer) bietet Ein- und Ausgabe für eigene Syntax über Remark und ProseMirror. | Eine weitere Markdown-Auslegung neben Marked und Lezer. Besonders Escaping, Zeilenumbrüche, verschachtelte Listen, Inline-Bilder und die Umformung eingefügter Tabellen vergleichen. Gewinnt, wenn weniger Sondercode nötig ist. |
| **ProseMirror direkt** mit `prosemirror-tables` | [Transaktionen, Selektion und NodeViews](https://prosemirror.net/docs/ref/) sowie ein [fertiges Tabellenmodul](https://github.com/ProseMirror/prosemirror-tables). Beide Kandidaten oben bauen auf ProseMirror auf. | [prosemirror-markdown](https://github.com/ProseMirror/prosemirror-markdown) liefert im Kern CommonMark. Für GFM, Bedienung und Integration bliebe mehr eigene Arbeit. Nur als begrenzte Tabellenlösung erwägen, falls die darüberliegenden Pakete die Kontrolle über Änderungen verhindern. |

Tiptap wurde zuerst getestet, weil der bestehende Marked-Tokenizer und der frameworkunabhängige Einstieg die Integration vereinfachen könnten. Die [Editor-Konfiguration](https://tiptap.dev/docs/editor/api/editor) erlaubt, automatische CSS-Injektion abzuschalten. Für beide Kandidaten nur die benötigten lokalen Module verwenden. Kein React-Adapter, Cloud-Dienst oder zweites UI-System. Keine selbstgebaute Tabellensteuerung auf Basis von `contenteditable`.

**Auswahlregel.** Ein einziger stiller Datenverlust, Fremdabruf oder nicht rückgängig zu machender Testfall sperrt die betreffende Funktion. Unter den geeigneten Kandidaten gewinnt der mit mehr vollständig bestandenen Anwendungsfällen, danach weniger eigenem Konvertierungscode und kleinerer komprimierter Zusatzlast. Wenn beide an ganzen Dokumenten scheitern, die sichere Tabellenfunktion separat ausliefern. Wenn auch sie scheitert, bei Lesen und Markdown bleiben.

## Wer pflegt die Software und wie werden Sicherheitsprobleme behandelt?

**Stand 23.12.2026.** Vor dem Praxistest lag Tiptap vorn. Ausschlaggebend sind die breitere Verteilung der Paketpflege und die öffentlich dokumentierten Meldewege. Milkdown bleibt im Vergleich. ProseMirror ist eine gemeinsame Abhängigkeit beider Lösungen, seine Pflege betrifft uns in jedem Fall.

### Träger, Maintainer und Aktivität

Die npm-Registry führt Maintainer-Konten je Paket. Sie verrät weder die interne Teamgröße noch die tatsächlichen Freigaberechte einzelner Personen. Die Ortsangaben stammen aus Impressum oder öffentlichen Projektprofilen und sind kein Sicherheitskriterium.

| Projekt und Herkunft | Öffentlich gelistete npm-Konten | Aktivität in 90 Tagen |
| --- | --- | --- |
| [Tiptap GmbH, Berlin](https://tiptap.dev/legal-notice), kommerziell getragenes Open-Source-Projekt | Je **6** bei [Core](https://registry.npmjs.org/@tiptap%2fcore), [Markdown](https://registry.npmjs.org/@tiptap%2fmarkdown), [Table](https://registry.npmjs.org/@tiptap%2fextension-table) und [PM](https://registry.npmjs.org/@tiptap%2fpm). Dieselben fünf persönlichen Konten plus `tiptap-bot`. | [1.038 Commits](https://github.com/ueberdosis/tiptap/commits/), 39 Autorenkonten. Zwei davon verfassten 909 Commits. 13 reguläre Core-Releases, zuletzt 3.35.3. |
| [Milkdown](https://github.com/Milkdown), 2021 von [Mirone](https://github.com/Saul-Mirone) gegründet, Profilstandort Tokio | Je **1** bei [Kit](https://registry.npmjs.org/@milkdown%2fkit), [Core](https://registry.npmjs.org/@milkdown%2fcore), [GFM](https://registry.npmjs.org/@milkdown%2fpreset-gfm) und [Transformer](https://registry.npmjs.org/@milkdown%2ftransformer), überall `mirone`. | [187 Commits](https://github.com/Milkdown/milkdown/commits/), 19 Autorenkonten. Davon 125 Commits von Saul-Mirone. 8 reguläre Kit-Releases, zuletzt 7.26.1. |
| [ProseMirror](https://marijnhaverbeke.nl/blog/prosemirror-1.html), unabhängiges Projekt von [Marijn Haverbeke, Berlin](https://github.com/marijnh) | Je **1** bei [View](https://registry.npmjs.org/prosemirror-view), [Model](https://registry.npmjs.org/prosemirror-model) und [Markdown](https://registry.npmjs.org/prosemirror-markdown), überall `marijn`. Separat **6** bei [Tables](https://registry.npmjs.org/prosemirror-tables). | Auf der [Projekt-Forge](https://code.haverbeke.berlin/prosemirror) 108 Commits in View, 4 in Model, 17 in Markdown. Entsprechend 13, 3 und 6 reguläre Releases. [Tables](https://github.com/ProseMirror/prosemirror-tables/commits/) ohne Commit oder Release im Zeitraum. |

Gezählt vom 24.09. bis 22.12.2026 einschließlich, Hauptzweig inklusive Merge-Commits. GitHub-Autoren sind zugeordnete Konten vom Typ User. npm-Releases basieren auf dem Feld `time` ohne Vorabversionen. Monorepos enthalten auch Doku und Werkzeuge. Commit-Zahlen messen weder Reviews noch Sicherheitsqualität. Die archivierten GitHub-Repositories mehrerer ProseMirror-Module erklären sich durch den [Umzug zu Forgejo](https://discuss.prosemirror.net/t/prosemirrors-migration-to-forgejo/8974).

### Sicherheitsprüfungen und konkrete Fixes

Für keinen der drei Kandidaten konnte ich einen öffentlich einsehbaren, unabhängigen Auditbericht mit explizitem Prüfumfang für die hier geplante Kombination aus Editor, Markdown und Tabellen belegen. Das schließt interne oder nicht öffentliche Prüfungen nicht aus.

- **Tiptap** nennt [SOC 2 Type II, regelmäßige externe Penetrationstests und automatisierte Abhängigkeitsprüfungen](https://tiptap.dev/security). Diese Angaben betreffen die Plattform. Das [Projekt veröffentlicht drei Advisories](https://github.com/ueberdosis/tiptap/security/advisories). Am 26.08.2026 erschienen Core 3.30.4 gegen [unsichere DOM-Attribute](https://github.com/advisories/GHSA-cp6q-959q-f8rh) und 3.30.5 gegen [übermäßige Laufzeit beim Parsen von Markdown-Attributen](https://github.com/advisories/GHSA-j95f-988m-3j2f). Eine weitere Meldung vom 04.09. betrifft [CSS-Injektion in Collaboration Caret](https://github.com/ueberdosis/tiptap/security/advisories/GHSA-pmh9-4rj3-c67g), das diary nicht benötigt.
- **Milkdown** behob am 12.07.2026 in 7.21.3 zwei XSS-Probleme in [Links](https://nvd.nist.gov/vuln/detail/CVE-2026-57530) und im [Emoji-Plugin](https://www.vulncheck.com/advisories/milkdown-dom-xss-via-innerhtml-assignment). Der [gemeinsame Fix](https://github.com/Milkdown/milkdown/commit/db1ae721854a0ab2f188b83cf8695702966640f1) enthält Regressionstests für beide Bereiche. Die Linkverarbeitung ist für uns unmittelbar relevant. Das Emoji-Plugin brauchen wir nicht.
- **ProseMirror** dokumentiert einen [extern gemeldeten XSS-Befund beim Einfügen](https://discuss.prosemirror.net/t/xss-vulnerability-found-in-prosemirror-view/9067). View 1.42.3 erschien am 24.08.2026, die [öffentliche Meldung](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w) folgte am 25.08. Bereits 2024 erläuterte der Autor ein [Risiko bei der DOM-Ausgabe und Attributvalidierung](https://discuss.prosemirror.net/t/heads-up-xss-risk-in-domserializer/6572). Eigene Bild- und Linkattribute müssen wir selbst validieren.

**Wie häufig?** In den 90 Tagen fanden sich bei Tiptap sieben und bei Milkdown sechs ausdrücklich sicherheitsbezogene Änderungscommits zu Abhängigkeiten und Werkzeugen. Beispiele sind Tiptaps [markdown-it-Lockfile](https://github.com/ueberdosis/tiptap/commit/ee633f4cfb40d4d3de3b89ab755fc77ac480678d) und [Vite](https://github.com/ueberdosis/tiptap/commit/72556f9cfdf069f4089026b0f7bc219e63a8b7b9) sowie Milkdowns [ProseMirror View](https://github.com/Milkdown/milkdown/commit/6d7c1881ae5dc2118b0c3cb1d2f71eaaebc5cc75) und [DOMPurify](https://github.com/Milkdown/milkdown/commit/1d2ef31788170a4f8b831a0fc3bfc8570e7af6f4). Bei den drei ProseMirror-Kernmodulen gab es in dieser Stichprobe keinen entsprechenden Treffer. Gezählt wurden Betreffzeilen mit `security`, `vulnerab`, `XSS`, `ReDoS` oder `CVE-`, ohne Merge-Betreffe. Das ist eine Untergrenze für sichtbare Pflegearbeit. Aus der Anzahl lassen sich weder die Zahl der Lücken noch die Zeit zwischen Erstmeldung und Behebung verlässlich ableiten.

### Zusätzliche Freigabekriterien

- Vor der Auswahl die konkret aufgelösten Paketversionen einschließlich transitiver Abhängigkeiten gegen aktuelle Advisories prüfen. Keine offene relevante Sicherheitsmeldung ohne dokumentierte Bewertung und wirksame Abhilfe. Bei beiden Kandidaten die tatsächlich gebündelte Version von `prosemirror-view` prüfen. Die oben genannten Fixversionen sind historische Bezugspunkte.
- Im Vergleich zusätzlich große Markdown-Importe mit Attributen, Linkvalidierung, lokale Bildattribute und Einfügen aus fremden Anwendungen prüfen. Erwartet werden eine bedienbare Oberfläche, ausschließlich erlaubte Attribute und null automatische Fremdabrufe.
- Bei jedem Update die Paketpflege und Versionsänderungen prüfen, danach dieselben Regressionstests ausführen. Monatlich und vor Releases die vendorten Versionen abgleichen. Auch ohne Editor-Update müssen Sicherheitsfixes gemeinsamer Abhängigkeiten übernommen werden können.

## Grenzen des Datenmodells

- Maßgeblich bleibt `notes.body`. Keine Migration, kein HTML- oder Editor-JSON neben dem Markdown, keine Änderung an Export, Tresor oder Backup. Der visuelle Dokumentbaum existiert nur im Arbeitsspeicher der geöffneten Notiz.
- [Markdown-Renderer](frontend/markdown.ts) und [Linkregeln](frontend/noteLinks.ts) bestimmen, was eine Notiz bedeutet. Die bereinigte HTML-Ausgabe ist keine Importquelle. Sie enthält etwa Schaltflächen mit temporären Indizes und verliert Schreibweisen. Für die Blockgrenzen den vollständigen Lezer-Baum prüfen. Bei widersprüchlicher Interpretation oder unvollständiger Analyse im Quelltext bleiben.
- **Verlustfrei** bedeutet hier, dass ohne Änderung der gesamte ursprüngliche String identisch bleibt. Nach einer Änderung bleiben alle unberührten Bereiche exakt erhalten, einschließlich Leerzeichen, Escape-Zeichen, Leerzeilen und abschließendem Zeilenumbruch. Eine Textänderung in einer Zelle darf nur deren Inhalt ersetzen. Strukturaktionen dürfen die betroffene Tabelle neu ausrichten, aber keine Zellinhalte, Spaltenausrichtung oder Verweise nebenbei ändern. Nur innerhalb bewusst geänderter Inhalte sind gleichwertige Schreibweisen erlaubt. Undo stellt den exakten Ausgangstext wieder her.
- Für den ersten Versuch nur rechteckige Tabellen mit Kopfzeile und führenden Pipes wie in [noteTable.ts](frontend/noteTable.ts). Eine Zelle enthält einen Absatz mit Inline-Inhalt. Kein Verbinden, keine verschachtelten Tabellen, Spaltenbreiten, freien Farben oder mehrteiligen Zellen. Bei Einfügen mehrerer Absätze keine stille Kürzung. Im Zweifel die Aktion mit Hinweis ablehnen.
- Im vollständigen Modus Überschriften 1–6, Absätze, fett, kursiv, durchgestrichen, Inline-Code, Codeblöcke samt Sprachangabe, Trennlinien, Zitate, nummerierte Listen, Aufzählungen und Aufgaben anbieten. Unbekannte Syntax und mehrdeutige Blöcke schreibgeschützt erhalten. Auch eine blockübergreifende Auswahl darf geschützte Inhalte nicht unbemerkt löschen.

## Integration mit der bestehenden App

1. **Ein Schreibweg und ein Verlauf.** Der [CodeMirror-Editor](frontend/NoteEditor.tsx) bleibt wie beim Lesen gemountet. Ein visueller Befehl erzeugt eine begrenzte Änderung am aktuellen Quelltext. Vor dem Anwenden Notiz-ID, Dokumentstand und erwarteten Ausgangsbereich prüfen. Ergebnis erneut parsen und mit der beabsichtigten Struktur vergleichen. Nie bei jedem Tastendruck die ganze Notiz aus dem Editor exportieren. Keine Zuordnung per Textsuche bei identischen Zeilen.
2. **Erst übernehmen, dann anzeigen.** Die visuelle Transaktion vor dem dauerhaften Wechsel des Editorzustands prüfen. Über CodeMirror an [saveNote bzw. saveImage](frontend/database.ts) weiterreichen. Nur bei erfolgreicher lokaler Übernahme den neuen Stand bestätigen. Bei Ablehnung den letzten gültigen Stand und Fokus wiederherstellen, einen Fehler zeigen und die Eingabe zur Korrektur im geöffneten Editor erhalten. Keine zweite Autosave-Warteschlange. Veraltete asynchrone Ergebnisse nach Notizwechsel, Sperre oder Restore verwerfen.
3. **Undo auch über Moduswechsel.** Den zweiten Undo-Stack deaktivieren. Tastatur, Werkzeugleiste und mobile Undo-Ereignisse an CodeMirror leiten. Zusammenhängendes Tippen gruppieren, Strukturaktionen, Bild und Datumsbereich jeweils isolieren. Bei Undo/Redo die visuelle Darstellung ohne Rückschreiben aktualisieren. Während IME-Eingabe den DOM-Bereich nicht neu aufbauen. Eine zuverlässige Zuordnung zwischen Quellposition und sichtbarer Auswahl ist Teil des Prototyps.
4. **Links und Bilder.** Neue Links ausschließlich über die bestehende Auswahl als `[Titel](diary-note:UUID)`. Titel nur auf ausdrückliche Übernahme aktualisieren. Alte `[[Titel]]` erhalten. Tageslinks wie `[Ausflug](diary-day:2026-12-24)` mit frei wählbarem Text und festem Kalendertag erhalten. Bildknoten tragen ID, Alternativtext und optionale Maße von 1 bis 4096 Pixeln. [Bildverarbeitung](frontend/images.ts), Dateidialog, Drop, lokale Entwürfe und verschlüsselte Anhänge wiederverwenden. Fehlende Bilder zeigen Platzhalter samt Alt-Text. Keine Änderungen an der Bereinigung durch bloßes Anzeigen. Objekt-URLs beim Verlassen freigeben.
5. **Editorhilfen.** Die Datumslogik aus [noteDates.ts](frontend/noteDates.ts) an Zell- und Listenpositionen anbinden. Vorschläge, Datumsspalten, Kopieren von Zeiträumen und „In neue Notiz“ nur bei eindeutig zuordenbarer Auswahl aktivieren. Bis dahin mit erhaltener Auswahl zu Markdown wechseln. Tab wechselt Tabellenzellen, übernimmt offene Vorschläge und respektiert sonst die Kontoeinstellung. Esc gefolgt von Tab verlässt den Editor.
6. **Privatsphäre.** Fremde Bilder weder beim Parsen noch beim Einfügen kurzzeitig als `src` setzen. HTML als Text behandeln, Clipboard zunächst nur als Klartext und lokale Bilddateien über den geprüften Bildweg zulassen. Keine Standard-Erweiterung, die fremde URLs auflöst. Externe HTTP(S)-Links nur bewusst öffnen. CSP unverändert lassen. Keine Klartexte in Browserpersistenz, Logs, Telemetrie oder Fehlerberichten.
7. **Auslieferung.** Editor erst bei Bedarf lokal laden. Bei fehlendem Modul, etwa offline nach einem Releasewechsel, bleiben Markdown und Lesen nutzbar. Neue JS- und CSS-Dateien mit Vite, Release-Prüfung und beiden Deployment-Layouts testen. Für die gewählte Lösung Originalpakete samt transitiven Archiven in `vendor/`, Lockfile, Lizenzhinweise und Quellarchivliste prüfen. Keine Parallelinstallation beider Kandidaten im Produkt.

## Abnahme mit reproduzierbaren Beispielen

Gemeinsame künstliche Testnotiz für beide Prototypen. Die Wiederholung der Mahlzeit ist beabsichtigt.

~~~md
## Wochenplan

| Tag | Essen | Link |
| :--- | :---: | ---: |
| Mo, 21.12.2026 | Suppe | [A\|B](diary-note:11111111-1111-4111-8111-111111111111) |
| Di, 22.12.2026 | Suppe | `a\|b` |

![Fluss](diary-image:22222222-2222-4222-8222-222222222222){height=180 width=320}

- [ ] Einkauf
  - [x] Brot
- [[Altbestand]] und `[[kein Link]]`
~~~

| Prüfung | Bestanden, wenn … |
| --- | --- |
| Nur ansehen | Zehn Wechsel durch alle verfügbaren Modi verändern kein Zeichen und erzeugen weder SQLite-Schreibvorgang noch neuen Sync oder Undo-Schritt. |
| Zweite „Suppe“ ersetzen | Der Textvergleich zeigt genau eine Änderung in der Dienstag-Zelle. Spalten, maskierte Pipes, Rückverweise, Maße und die erste „Suppe“ bleiben identisch. |
| Zeile einfügen, Datum ergänzen | Der Mittwoch folgt korrekt. Tab und Umschalt+Tab wechseln Zellen. Drei Undo-Schritte über einen Moduswechsel liefern das Original, Redo das bearbeitete Ergebnis. |
| Links und Anhänge | Ziel umbenennen, löschen und gleichnamig neu anlegen bindet den Link nie um. Bild per Picker und Drop einfügen, skalieren, rückgängig machen, wiederholen, verschlüsselt sichern und auf leerem Konto wiederherstellen. ID, Maße, Alt-Text und Bildinhalt stimmen. |
| Schwierige Eingaben | Zusätzliche Fälle mit Leerzeilen, harten Umbrüchen, Emoji, verschachtelten Listen, Referenzlinks, unbekannten Suffixen, Code und rohem HTML. Jeder Fall ist entweder semantisch korrekt bearbeitbar oder vor der Änderung erkennbar geschützt. |
| Netzwerk und Ausfälle | Bei Paste, Drop, Öffnen und Import null Fremdabrufe und CSP-Verstöße. Offline-Entwurf, HTTP 409, voller Tresor, fehlendes Bild und Sperren während Bildverarbeitung mit den Tests aus [VALIDATION.md](VALIDATION.md) prüfen. Kein stiller Verlust oder Schreiben in eine andere Notiz. |
| Bedienung und Aufwand | Bei 390 und 1400 Pixeln keine seitliche Seitenverschiebung, breite Tabellen scrollen lokal. Tastatur, Touch, Fokus und Bildschirmtastatur auf iOS und Android prüfen. Bei 366 Tabellenzeilen auf dokumentiertem Testgerät 100 Eingaben messen. Zielwert vom Tastendruck bis zur Darstellung im 95. Perzentil unter 100 ms. Zusatzgröße in gzip und Zeit bis zur ersten Eingabe protokollieren. |

## Meilensteine

1. **Vergleich ohne Tresorzugriff (abgeschlossen).** Zwei isolierte Versuche mit identischen Testdaten, festgehaltenen Paketversionen und echter Browser-CSP. Öffnen, Einzelzelle, Tabellenstruktur, Undo, HTML und Bildreferenzen testen. Pro Fall Ergebnis, exakten Textvergleich, nötigen Sondercode und Messwerte festhalten. Ergebnis ist eine begründete Bibliothekswahl oder ein Stopp. Keine Produktabhängigkeit vor diesem Entscheid.
2. **Tabellen als erste nutzbare Funktion.** Eine Tabelle direkt an Ort und Stelle bearbeiten, Zeilen und Spalten ergänzen oder entfernen, ausrichten und per Tab navigieren. Original bei Abbruch unverändert, bestätigte Aktionen über den gemeinsamen Verlauf. Vor Freigabe den Wochenplan samt Datum, Fehlersituationen und Undo nach Wechsel bestehen.
3. **Reiter „Visuell“.** Textblöcke, Formatierung, verschachtelte Listen und Aufgaben integrieren. Bestehende Bilder und Links sicher anzeigen und unverändert erhalten. Geschützte Bereiche, Cursorwechsel, gemischte Undo-Folge und mobile Texteingabe prüfen. Zunächst nur im Testbuild sichtbar.
4. **Diary-Funktionen und Freigabe.** Linkauswahl, Bilder samt Größen, Datumshelfer und Notizauszug ergänzen. Alle obigen Abnahmetests, bestehende Testreihe, beide Builds und echte Mobilgeräte prüfen. Schreibhilfe und Grenzen dokumentieren. Erst dann den dritten Reiter allgemein aktivieren. Rücknahme bleibt durch Entfernen des Modus ohne Datenkonvertierung möglich.
