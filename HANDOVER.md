# Nächste Aufgaben

Die [Übergabe vom 29.12.2026](concepts-archive/HANDOVER-2026-12-29.md) und die [Übergabe zu Editor und Redesign](concepts-archive/HANDOVER-editor-und-redesign.md) liegen im Konzeptarchiv.

## Editor – erledigt

- [x] **Aufzählung aus mehreren Zeilen.** Markierte Klartextzeilen im visuellen Editor werden einzelne Punkte auf derselben Ebene. Führende Leerzeichen und Tabs vor den neuen Punkten entfallen. Aus Markdown übernommene Unterlisten behalten ihre Struktur.
- [x] **Kopierte Einrückung reduzieren.** „Ausrücken“ reduziert auch führende Leerzeichen in markierten Zeilen.
- [x] **Link schneller erreichen.** „Link einfügen“ steht in der Formatierungsgruppe neben „Kursiv“. Datum, Bilder und Hilfe bleiben bei den weiteren Werkzeugen.
- [x] **Markdown-Kürzel für Listen in „Visuell“.** Standardmäßig aktiv. Getipptes `- `, `* ` oder `1. ` am Anfang eines normalen Absatzes startet eine Liste. Enter setzt die Liste fort und Enter in einem leeren Punkt beendet sie.
- [x] **Editor-Einstellungen im Profil und am Zahnrad.** Gemeinsame Felder für die Listenkürzel, Tabulatortaste, Standardeditor, Schriftart, Serifen und Leseschutz älterer Tagebucheinträge. Das Zahnrad sitzt im visuellen Editor neben der Hilfe.

[Chrome-Prüfungen auf Desktop- und Mobilgröße](VALIDATION.md#visueller-reiter)

## Bilder im Editor – erledigt

- [x] **Bilder an der Cursorposition einfügen.** ⌘V und „Bild einfügen“ verwenden die Cursorposition in „Visuell“ und „MD bearbeiten“.
- [x] **Vorhandene Bilder in „Visuell“ kopieren und verschieben.** Kopieren und Ausschneiden übertragen PNG-Daten und den Markdown-Verweis. Im selben Tresor bleibt die vorhandene Referenz mit Alternativtext und Anzeigegröße wiederverwendbar. Ausschneiden entfernt das Bild erst nach bestätigtem Schreiben in die Zwischenablage. Ein gültiger Verweis ohne verfügbaren Anhang zeigt einen Platzhalter.
- [x] **Bilder am Desktop ziehen.** In „Visuell“ lassen sich vorhandene Bilder mit der Maus innerhalb der Notiz verschieben und mit Rückgängig zurücksetzen.

[Chrome-Prüfungen für Bilder und Zwischenablage](VALIDATION.md#bilder-und-verschachtelte-listen)

## Navigation und Editor – umgesetzt

- [x] Dialoge einheitlich per Escape und Klick außerhalb schließen.
- [x] Heute mit kräftigem Unterstrich, ausgewählter Tag weiterhin hinterlegt.
- [x] „Offen“ standardmäßig bis einschließlich heute, per Checkbox je Feld für alle Tage.
- [x] Neues SVG-Logo für Entsperren und Navigation, Buchsymbol für Favicon und App-Icons.
- [x] Rückverweise aus Notizen und Tagen in Tagesnotizen, Kalenderdetails und Notizen. Direkte Notizanlage über den Linkdialog.
- [x] Bilderübersicht mit Fundstellen und je 20 Bildern pro Seite.
- [x] Lokale Navigation über URL-Fragmente mit Modul und UUID oder Jahr und Tag im Jahr. ISO-Kalenderwochen und Jahresring in den Tagesnotizen.
- [x] Linkaktionen in „Visuell“ reagieren auf kurze Taps und auf Textauswahl innerhalb eines bestehenden Links. Bei Touch liegt die Leiste am Rand des sichtbaren Ausschnitts. Die Abnahme mit der nativen Auswahl auf einem iPhone steht aus.
- [x] „Zurück“ erscheint nach Verweisen zwischen Detailansichten und hat einheitliche vertikale Abstände. Modulwechsel, Listenwahl und direkte Einstiege bleiben ohne Schaltfläche. Browser-Zurück und -Vorwärts stellen den Zustand des jeweiligen Verlaufs­eintrags wieder her.
- [x] Löschtest für leere Tabellen und Akzent für das Linkwerkzeug.
- [x] **Formatiert einfügen.** „Visuell“ merkt die erste Wahl im Profil. Überschriften, Listen, einfache Tabellen, Fett, Kursiv, Inline-Code und Codeblöcke aus HTML werden lokal in Markdown umgewandelt. Zusammengeführte Zellen verwenden Klartext. Schriftarten, CSS und fremde Ressourcen entfallen. „MD bearbeiten“ bleibt bei Klartext.

## Zur Klärung

- [ ] **HTML und PDF lokal als Markdown importieren.** Einsatzfall sind unter anderem Kochrezepte. Möglichkeiten für kopierte Inhalte, lokale Dateien und den Zugriff auf die bereits gerenderte Seite prüfen. Umsetzung erst nach Abstimmung.

Für den Dateiimport bleiben zwei Wege offen.

- **HTML-Datei oder Rezept.** Eine lokale HTML-Datei könnte dieselbe Konvertierung nutzen. Für ganze Seiten kann Readability den Haupttext extrahieren. Rezeptdaten aus `Recipe`-JSON-LD können Zutaten und Schritte zuverlässiger liefern, sofern die Quelle sie enthält. Ein direkter Zugriff auf den DOM eines fremden Tabs erfordert eine Mitwirkung der Seite oder eine vom Nutzer aufgerufene Browsererweiterung. [Readability](https://github.com/mozilla/readability) · [Rezeptdaten](https://developers.google.com/search/docs/appearance/structured-data/recipe) · [Same-Origin-Policy](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy) · [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- **PDF-Datei.** PDF.js kann Text lokal extrahieren. Bei vielen PDFs müssen Lesereihenfolge, Tabellen und Listen daraus rekonstruiert werden. Scans brauchen OCR. Pandoc unterstützt HTML → Markdown auch als Browser-WASM. In Pandoc ist PDF ein reines Ausgabeformat. [PDF.js](https://mozilla.github.io/pdf.js/api/draft/api.js.html) · [Pandoc-Formate](https://pandoc.org/) · [Pandoc-WASM](https://pandoc.org/releases.html)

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
- [x] **Entsperren.** Derselbe Tab stellt bei derselben Anmeldung die vorherige Ansicht einschließlich Editor-Modus wieder her. Fehlende Ziele, Logout und Kontowechsel sind geprüft. Direktlinks siehe oben.
- [x] **Tagfilter geprüft.** Ordner mit Unterordnern, Suche und angeheftete Notizen decken die Navigation innerhalb der Notizen ab. Tags könnten etwa alle Tage und Notizen einer Reise verbinden, auch wenn der Reiseort im Text fehlt. Empfehlung: Die zusätzliche Pflege erst einführen, wenn solche gemeinsamen Suchen regelmäßig vorkommen. Tags dann separat vergeben und weder aus Text noch aus Überschriften ableiten.

## Fortsetzung vom 31.12.2026 – umgesetzt und in Chrome geprüft

- [x] Kalenderlisten ohne Unterstreichung. Im Raster bleibt eine kurze Linie für heute, der Eintragsmarker ist ein separater Punkt.
- [x] „Neue Notiz“ übernimmt in derselben Ansicht den Ordnerfilter oder den Ordner der zuletzt gewählten, erstellten oder bearbeiteten Notiz. Eigenes Symbol für „Ohne Ordner“.
- [x] Titel direkt in der Überschrift ändern. Enter und Fokuswechsel speichern, Escape verwirft die Eingabe.
- [x] Einfügedialog mit Innenabstand. In „Visuell“ werden einzelne Klartextumbrüche, HTML-Umbrüche und Zeilen in vorformatierten Textspannen als feste Umbrüche behandelt. Leerzeilen im Klartext trennen Absätze. Zwischen Textzeilen verwendet der Editor zwei Leerzeichen. Am Absatzanfang bleibt der Backslash erforderlich.
- [x] Bilder an den Textanfang ziehen, Einfügemarke und Ziehgriff zur Breitenänderung außerhalb von Tabellen. Geladene Bilder belegen auch innerhalb einer Überschrift Platz im Layout. In Chrome nach dem Neuladen vor dem ersten Buchstaben und zwischen zwei Buchstaben der Überschrift geprüft.
- [x] Einzeilige Rückverweise mit Überlauf-Tooltip auch in der Galerie. Lange Feldnamen, Importergebnisse, Titel und Auswahlmöglichkeiten werden gekürzt oder umgebrochen.
- [x] Gemeinsame Seitensteuerung für Galerie (20), Rückverweise (30), Feldverwaltung und Importergebnisse (50), Notizlisten (80). Ordner und Verschiebeziele ab 21 Einträgen durchsuchbar. Die lokale `[[`-Suche priorisiert exakte Titel, Titelanfänge und Teiltreffer vor Ordnern. CodeMirror rendert ein Fenster von 40 Vorschlägen. Alle Treffer bleiben per Tastatur erreichbar. Kein Serverabruf.

[Prüfstand für diese Fortsetzung](VALIDATION.md#kalender-notiztitel-und-zeilenumbrüche). Produktionsbuild, 24 Node-Tests und 83 Playwright-Tests bestanden. Die Einfügetests verwenden simulierte Zwischenablageinhalte. Die Geräteabnahme bleibt offen.

## Offene Punkte

- [ ] **Sichtbare Textzeilen beim Schreiben prüfen.** Für Notizen und Tagesnotizen in „Visuell“ und „MD bearbeiten“ einen Playwright-Test mit längerem Fließtext entwerfen. Nach Eingabe und automatischem Nachscrollen sollen bei Standardzoom mindestens drei vollständige Zeilen einschließlich der Cursorzeile sichtbar sein. Kleine Editorhöhe und einen Editor höher als das Fenster prüfen. Den sichtbaren Textbereich aus Editor und sichtbarem Fensterausschnitt bestimmen und verdeckte Flächen der Werkzeugleisten abziehen. Auf echten Mobilgeräten mit Bildschirmtastatur nachprüfen. Lassen große Überschriften, Zoom oder Tastatur zu wenig Platz für drei Zeilen, mindestens die Sichtbarkeit des Cursors prüfen.

### Vor Abschluss (nur nach Rückfrage)

- [ ] **Geräteabnahme der mobilen Datumsvorschläge.** Auf dem iPhone war „Mit Tagebuch verlinken“ weit oberhalb des sichtbaren Ausschnitts über anderen Bedienelementen praktisch unauffindbar. Die neue gemeinsame Positionierung mit eigener Randleiste für Touch-Markierungen in Safari und auf Android während des Scrollens und der Tastaturbewegung prüfen. Insbesondere das Zusammenspiel mit dem nativen Kopiermenü testen. [Konzept, Fehlernachweis und Geräteabnahme](MOBILE-VORSCHLAEGE.md)
- [ ] **Vor öffentlicher Freigabe** den Linux-Webspace gemäß [Audit-Checkliste](SECURITY-AUDIT.md#abnahme-vor-öffentlicher-freigabe) abnehmen. Insbesondere SSH- und Web-PHP-Pfade in der Chroot, HTTPS und HSTS, das `__Host-`-Sitzungscookie, FPM-Einstellungen, Limits, Dateirechte, Release-Wert und Wiederherstellung aus einer Sicherung prüfen.
- [ ] **Mobiler Editor** auf echten iOS- und Android-Geräten mit Bildschirmtastatur, Textauswahl, Datumsvorschlägen, Links, Tabellen, verschachtelten Aufgaben, Fotos und Undo prüfen. In Safari nach längerem Wechsel zwischen Tagebuch und Notizen besonders auf selbstständiges Weiterscrollen nach Fokuswechsel und die leere iOS-Leiste mit Haken achten. [Prüfablauf](VALIDATION.md#visueller-reiter)
