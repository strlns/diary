# Meilenstein 1 · Vergleich der visuellen Editoren

**Empfehlung für Meilenstein 2: Milkdown für die begrenzte Tabellenbearbeitung.** Beide Kandidaten bestehen mit demselben schmalen Adapter die zwölf Tabellenprüfungen. Milkdown bringt im getesteten Aufbau weniger JavaScript mit und bewahrt im separaten Volltextversuch rohes HTML als Text. Tiptap startet schneller und hat breiter verteilte Paketpflege. Bei einem Wechsel auf kleinere Modulsätze die Größen erneut messen. Für eine komplette Notiz ist keiner der beiden getesteten Standardexporte geeignet.

[Exakte Ein- und Ausgaben dieses Laufs](comparison.json) · [Kriterien und Originalnotiz](../../WYSIWYG.md) · [Paketstände](package-lock.json)

## So läuft der Vergleich

Im Projektstamm müssen die normalen Entwicklungsabhängigkeiten und lokales Chrome verfügbar sein. Der Versuch hat ein separates npm-Projekt. Die Archive der beiden Kandidaten werden für diesen Vergleich aus npm bezogen. Sie sind keine Abhängigkeiten des Produktes.

~~~sh
npm ci
cd experiments/wysiwyg
npm ci --ignore-scripts
npm test
~~~

Playwright liefert die beiden separaten esbuild-Bundles und das Testgerüst lokal über abgefangene Browseranfragen aus. Es gibt keinen PHP-Server, kein Login, keine Datenbank und keinen Zugriff auf den Tresor. Die echte CSP aus [public/index.php](../../public/index.php) wird mit frischer Nonce als HTTP-Header gesetzt. Browseranfragen außerhalb der vier Testressourcen werden abgebrochen und als Fehler gezählt. Der Versuch verwendet ausschließlich die künstlichen Beispiele. Die ungefilterten Kontrollversuche dürfen keine persönlichen Notizen laden.

- `out/comparison.json` enthält den neuen Vergleich. `comparison.json` ist der festgehaltene Lauf. Die vollständigen Zustände, alle 100 Messungen und Screenshots liegen nach jedem Durchlauf im ignorierten Ordner `out/`.
- Im Abschnitt `raw` stehen Original und nativer Export, bei der Testnotiz zusätzlich der Export nach dem Ersetzen der zweiten „Suppe“. `sameRendering` vergleicht die HTML-Strings des diary-Renderers. `sameLinks` vergleicht dessen Notizziele. Tageslinks und Bildmaße werden über den HTML-Vergleich erfasst. Der lange Wiederholungsfall ist als Erzeugungsvorschrift angegeben.
- Unter `table` stehen die erwarteten Bearbeitungsstufen im tatsächlichen Wortlaut. Die Zahlen in `undoRedo` bezeichnen 0 für Original, 1 für Pasta, 2 für die neue Zeile und 3 für das Datum. Der Test vergleicht bei jedem Schritt den gesamten Quelltext.
- Ein grüner Lauf bedeutet erfolgreiche Tabellenprüfungen und Lastprobe. Der native Export ist ein absichtlich ungeschützter Kontrollversuch. Seine Abweichungen und CSP-Meldungen werden separat protokolliert und sind **keine Freigabe**.

## Was passierte im Browser?

| Fall | Tiptap 3.35.3 | Milkdown 7.26.1 |
| --- | --- | --- |
| Unbearbeiteten Wochenplan vollständig exportieren | Zusätzliche Leerzeilen, andere Tabellenabstände und Listenabstände, alter Wikilink verloren | Andere Tabellenabstände, alter Wikilink verloren |
| Nur zweite „Suppe“ im vollständigen Dokument ändern | Auch unbeteiligte Bereiche umgeschrieben | Auch unbeteiligte Bereiche umgeschrieben |
| Stabile Notiz- und Tageslinks | ID und Tag bleiben im Export und mit konfigurierten Protokollen im DOM | Im Export erhalten, im DOM leeres Linkziel. Eigene Navigation über validierte Modellattribute nötig |
| Fetter Text und Tageslink in derselben Zelle, kursives Emoji | Darstellung gleich, andere Schreibweise | Darstellung gleich, andere Abstände |
| Rohes HTML im Text | Aus `<strong>Text</strong>` wird `**Text**`. Bedeutungsänderung gegenüber diary | Wortlaut und Darstellung im diary-Renderer bleiben erhalten |
| Lokales Bild mit beiden Maßen | ID und Suffix erhalten, abschließender Zeilenumbruch entfernt. CSP blockiert Bildquelle | Wortlaut erhalten. CSP blockiert Bildquelle |
| Externe Bild-URL | Browser versucht das Bild zu laden, CSP blockiert | Ebenfalls durch CSP blockiert |
| Referenzlink, harter Umbruch, Leerzeilen, Emoji und Code | Referenz wird Inline-Link, Leerzeilen verändert | Zusätzlich andere Schreibweise für harten Umbruch |
| 4.000 wiederholte Attributtexte | 14 ms, identisch | 23 ms, abschließender Zeilenumbruch ergänzt |

Wichtig für Rückverweise: Beide maskieren die öffnenden Klammern von `[[Altbestand]]`. diary erkennt danach nur noch das ID-Ziel der Testnotiz. Ein vermeintlich harmloser Export würde eine Verknüpfung verlieren. Bei Bildern setzen beide die Rohadresse als `src`. Es ging kein externer Request durch. Bereits der Ladeversuch schließt diese Konfiguration aus.

## Tabellenversuch

[Gemeinsames Testgerüst](browser.js) mit 158 Zeilen einschließlich Messhilfen, [Tiptap-Adapter](tiptap.js) mit 25 und [Milkdown-Adapter](milkdown.js) mit 17 Zeilen. Der größte Eigenanteil ist die Zuordnung zwischen ProseMirror und den Quellbereichen aus Lezer. Die Bibliotheken liefern Zellbearbeitung, Tab-Navigation und Zeilenbefehl. Die App liefert Zellgrenzen, Datumslogik, Markdown-Renderer und CodeMirror-Verlauf.

1. Nur die Tabelle an die Bibliothek geben. Zehnmal zwischen Quellansicht und visuellem Editor wechseln. Bei beiden null Quelländerungen und null Undo-Schritte.
2. Dienstag per Doppelklick auswählen und durch „Pasta“ ersetzen. Tab führt zur Codezelle, Umschalt+Tab zurück. Mit dem jeweiligen Tabellenbefehl eine letzte Zeile anfügen. Aus der Dienstag-Zelle über die bestehende Datumsfunktion den Mittwoch einfügen. In beiden Fällen stimmte jeder Quelltext exakt, einschließlich der unveränderten Bilder, Links und Leerzeichen.
3. In der Quellansicht dreimal ⌘Z und dreimal ⇧⌘Z ausführen. Beide lieferten exakt die Folge 2, 1, 0, 1, 2, 3. Erneutes Öffnen zeigte den Mittwoch. Der Versuch verwendet einen echten CodeMirror-Zustand mit History und einer einfachen Quelltextanzeige. Die vollständige Editoroberfläche, Markierungsübernahme und IME sind noch offen.
4. Eine Änderung an der maskierten Linkzelle wurde abgelehnt. Synthetisches Einfügen mit HTML und Klartext übernahm nur „Brot“. Der simulierte Drop wurde vollständig abgefangen. Keine CSP-Verletzung im Tabellenversuch. Kein Bild-Upload in diesem Meilenstein.

### Messwerte

Chrome 159.0.8154.113 headless auf Apple M1 Pro, macOS ARM64, Node 24.22.3. Beide verwenden ProseMirror View 1.45.0. Ein dokumentierter Lauf mit 366 Datenzeilen und drei Spalten, 100 einzelnen Tastendrücken in Zeile 180.

| Messung | Tiptap | Milkdown |
| --- | ---: | ---: |
| Separates Editor-Bundle, minifiziert und gzip | 165.008 Byte | 147.508 Byte |
| Aufbau bis Layout und Fokus, Module bereits geladen | 31,1 ms | 63,8 ms |
| 95. Perzentil bis zum zweiten Animationsframe | 32,6 ms | 33,1 ms |
| Änderungen übernommen | 100/100 | 100/100 |
| 390 und 1400 Pixel | Lokaler Tabellen-Scrollbereich | Lokaler Tabellen-Scrollbereich |

Die Latenz enthält Playwright-Aufwand und zwei Frame-Grenzen als Näherung für die sichtbare Aktualisierung. Der geringe Abstand ist kein belastbarer Geschwindigkeitsvorteil. Bundlegrößen schließen das gemeinsame Testgerüst aus und sind keine Prognose für den finalen Vite-Build. Echte Mobilgeräte und eine Bildschirmtastatur wurden nicht getestet.

### Vor der Integration

- Die Versuche lassen nur eine einfache Textzelle oder eine leere Zeile am Ende zu. Sie nutzen die ProseMirror-Transaktion vor der Übergabe an den Editor. Die Zuordnung ist auf die Testdaten begrenzt. Für das Produkt vollständige Struktur und Bedeutung vor und nach jeder Änderung prüfen, einschließlich Plugin-Folgetransaktionen. Geschützte Zellen vor dem Bearbeiten kennzeichnen. Fehler sichtbar melden und bei Konflikten zur Quelle zurückkehren.
- Keine Standard-Bilderweiterung für echte Notizen aktivieren. HTML, Bilder und komplexe Zellen bei der ersten Integration vor der Übergabe abgrenzen. Links brauchen eine eigene sichere Darstellung. Keine globale Lockerung der URL-Filter. Bei der Auswahl ausschließlich für Tabellen ist die kleinere Paketpflegebasis von Milkdown weiter zu beobachten.
- Die isolierte Installation zog über Milkdown eine zweite CodeMirror-State-Instanz ein. Der erste Lauf scheiterte deshalb beim Aufbau der History. Der Test bündelt das gemeinsame Gerüst mit der Instanz aus der App. Beim Vite-Build die Auflösung und den Modulgraph erneut prüfen.
- Der npm-Abgleich des isolierten Lockfiles meldete bei 221 Abhängigkeiten null bekannte Schwachstellen. Das ersetzt keine Codeprüfung. Erst vor einer Übernahme ins Produkt die gewählten Module vendoren, Lizenzen und Quellarchiv aktualisieren und die übrigen Freigabekriterien prüfen.
