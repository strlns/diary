# HTML und PDF lokal als Markdown importieren

**Entwurf zur Abstimmung** zum [offenen Punkt in HANDOVER](HANDOVER.md#zur-klärung). Noch keine Implementierung. Ziel ist eine neue, überprüfbare Notiz, etwa ein Rezept mit unveränderten Mengen und geordneten Schritten. Die Originaldatei bleibt außerhalb des Tresors.

## Empfehlung

**Zuerst den bestehenden Kopierweg beibehalten und eine einzelne lokale HTML-Datei mit optionaler Rezeptansicht unterstützen.** Das nutzt den vorhandenen Konverter ohne neue Pakete. PDF mit Textschicht folgt separat, sobald ein Versuch mit PDF.js die unten genannten Abnahmekriterien erfüllt. Bis dahin lässt sich markierbarer PDF-Text kopieren. Für Scans gibt es zunächst keinen automatischen Import.

| Ausgangslage                               | Sinnvoller Weg                                                          | Entscheidende Grenze                                                                                             |
| ------------------------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Ein Rezept ist bereits im Browser sichtbar | Nur Zutaten und Schritte markieren, in „Visuell“ formatiert einfügen    | Der Browser liefert oft nur einen Ausschnitt ohne Metadaten. Die Reihenfolge kommt aus der Zwischenablage.       |
| Gespeicherte HTML-Seite                    | „HTML importieren“ unter Notizen, Rezept oder Seitentext prüfen         | Nur enthaltene Daten. Nachgeladene Inhalte können fehlen, Navigation und versteckter Text können enthalten sein. |
| Langer Artikel mit viel Navigation         | Zunächst Auswahl kopieren, später optional Readability                  | Haupttext kann Zutatenlisten und Randnotizen verlieren.                                                          |
| Digital erzeugtes PDF                      | Später seitenweise Text übernehmen                                      | Textpositionen ergeben noch keine verlässlichen Spalten, Tabellen oder Absätze.                                  |
| Scan, geschützte oder unlesbare Datei      | Verständlicher Abbruch, ggf. lokal erkannten Text manuell einfügen      | Kein stiller Wechsel zu einem Onlinedienst.                                                                      |
| Häufig benötigte dynamische Seiten         | Erst bei belegtem Bedarf eine separat installierbare Erweiterung prüfen | Zusätzlicher Zugriff auf potentiell private Seiten und eigener Wartungsaufwand.                                  |

**Zur Entscheidung** stehen der Umfang der ersten Stufe (HTML und Rezept), der Verzicht auf automatische Bilder und Linkziele sowie die separate Freigabe von PDF.js. Keine URL-Eingabe, kein PHP-Proxy, kein Sammelimport, kein automatisches Zusammenführen mit vorhandenen Notizen.

## Was bereits funktioniert

- [VisualEditor.tsx](frontend/editor/VisualEditor.tsx) verarbeitet beim Einfügen zunächst interne Bildreferenzen bzw. Bilddateien. Für Text nutzt er die gespeicherte Wahl oder fragt nach. Nur außerhalb von Code wird HTML formatiert. Dokument und Auswahl müssen noch passen. Vor der Übernahme prüft er das Ergebnis über Parsen, Serialisieren und erneutes Parsen. Bei Problemen greift der Klartext der Zwischenablage. „MD bearbeiten“ bleibt bei Klartext. Diese direkte Editoraktion behält Undo, Profilauswahl und Autosave. Sie erhält keinen zusätzlichen Dateidialog. Ein [paste-Ereignis](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event) genügt, kein periodischer Zugriff auf die Zwischenablage.
- [formattedPaste.ts](frontend/editor/formattedPaste.ts) parst in einem abgetrennten `template`, entfernt unter anderem Skripte, Styles, SVG, Frames und Elemente mit `hidden` und erzeugt Markdown aus Text, Überschriften, Absätzen, Umbrüchen, Listen, Zitaten, Hervorhebungen, Code und einfachen Tabellen. Linkbeschriftungen bleiben, Ziele und Bilder entfallen. CSS wird bis auf einen Hinweis zu Leerraum ignoriert. Zusammengeführte, verschachtelte oder ungleich breite Tabellen können die Konvertierung abbrechen. **Bei einer Datei fehlt der zweite Klartextkanal.** Dafür ist ein eigener Rückfall nötig.
- [Notes.tsx](frontend/notes/Notes.tsx) öffnet bei einer einzelnen Markdown-Datei über `load` und `beginEdit` das Formular „Neue Notiz“. Mehrere Dateien gehen an [NoteImport.tsx](frontend/notes/NoteImport.tsx), das beim Import direkt je Datei speichert. Dessen UTF-8-Leser erlaubt 4 MiB und behandelt den Inhalt als fertiges Markdown. HTML und PDF dürfen diesen Pfad auch bei Mehrfachauswahl nicht erreichen.

## Bedienung und Übernahme

1. Neben „Markdown importieren“ eine eigene Aktion „HTML importieren“, später „HTML oder PDF importieren“. Ein [lokales Dateifeld](https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications) ohne Mehrfachauswahl öffnen. Den bisherigen Markdown-Eingang zusätzlich gegen versehentlich ausgewählte HTML- und PDF-Dateien absichern. Filter und MIME-Typ sind Hinweise. Kein Durchsuchen benachbarter Dateien.
2. Dialog „Import prüfen“ mit dem Hinweis „Nur auf diesem Gerät verarbeitet. Erst beim Anlegen wird die Notiz im Tresor gespeichert.“ Dateityp, Fortschritt, Abbrechen und konkrete Warnungen anzeigen. Keine ungeprüften Dateinamen als HTML oder in Fehlermeldungen ausgeben. Bei leeren Ergebnissen „Anlegen“ deaktivieren.
3. Bei brauchbaren Rezeptdaten „Rezept“ vorwählen, sonst „Seitentext“. Bei mehreren Rezepten eine Auswahl mit Titel und Position verlangen. „Seitentext“ bleibt erreichbar. Fehlende Zutaten oder Schritte, ausgelassene Bilder, vereinfachte Tabellen und mögliche Navigationsreste ausdrücklich melden. Keine fehlenden Mengen ergänzen. Bei einem Wechsel mit manuellen Änderungen vor deren Verwerfen fragen.
4. Titel und Ordner über [NoteFields.tsx](frontend/notes/NoteFields.tsx) prüfen. Rezeptname, sonst erste Überschrift, sonst Dateistamm als bearbeitbarer Vorschlag. Keinen vollständigen Pfad oder Herkunftsvermerk speichern. „Vorschau“ und „Markdown bearbeiten“ zeigen denselben Entwurf. Nach Änderungen Vorschau neu berechnen. Links bleiben darin inaktiv. Die Endansicht muss auch manuell ergänzte Syntax sichtbar machen.
5. „Als neue Notiz anlegen“ speichert genau die geprüfte Fassung einmal. Bei Titelkonflikt oder Platzmangel Entwurf offen lassen. Erst nach lokalem Erfolg zur Notiz wechseln. Synchronisationsstatus wie bei anderen Notizen anzeigen. Abbrechen verwirft den temporären Import und kehrt zum Auslöser zurück. Bei bearbeitetem Entwurf vor freiwilligem Verwerfen warnen. Vorab klar auf Verlust der ungespeicherten Vorschau bei automatischer Sperre oder Reload hinweisen. Sperre niemals verzögern.
6. Desktop mit nebeneinander liegendem Text und Vorschau, mobil eine Spalte mit Umschalter. Beschriftete Bedienelemente, Tastaturfokus im Dialog, Escape wie Abbrechen, Status per Live-Region, Fehler in Textform. Bei Bildschirmtastatur bleiben Aktionen erreichbar. Tabellen scrollen innerhalb der Vorschau.

## HTML sicher in Text und Struktur zerlegen

**Einmal parsen, zwei getrennte Auswertungen.** In einem kleinen Modul unter `frontend/notes/` die Datei größenbegrenzt als UTF-8 mit fataler Dekodierung lesen. BOM zulassen, NUL, Binärdaten, unlesbare Kodierung und leeres Ergebnis ablehnen. Bei älteren Zeichensätzen „Als UTF-8 speichern oder den sichtbaren Text kopieren“ anbieten. Nur einzelne `.html` und `.htm`, kein MHTML, ZIP oder Verzeichnis.

Den abgetrennten [Template-Inhalt](https://html.spec.whatwg.org/multipage/scripting.html#the-template-element) wie beim Einfügen verwenden. Keine Knoten in die App übernehmen, kein iframe, kein Ausführen, kein Auflösen von URLs. Ein Wechsel zu [DOMParser für text/html](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser/parseFromString) wäre kein ausreichender Netzschutz, da Ressourcen bereits beim Parsen geladen werden können. Auch eigene relative Pfade sind kritisch, da die CSP sie teilweise erlaubt.

1. Vor dem Entfernen der Skripte ausschließlich den Text passender `script[type="application/ld+json"]`-Blöcke begrenzt auslesen. Keine externen Skripte, kein `eval`. Dann alle Skripte entfernen. Keine Regex über die HTML-Datei.
2. Aus `formattedPaste` die Baumverarbeitung mit unveränderter Schnittstelle für den Editor herauslösen. Für Dateien zusätzlich Formulare, Bedienelemente, Medien, Ressourcenhinweise und nicht sichtbare Metadaten ausschließen. Kein Stylesheet auswerten. Klassennamen und CSS können Inhalte verbergen, daher heißt die Alternative „Seitentext“ und verspricht keine exakte Bildschirmkopie.
3. Bei nicht unterstützter Struktur einen zweiten Durchlauf über den bereinigten Baum anbieten. Textknoten mit Absatz-, Zeilen- und Zellgrenzen sammeln, als literalen Text schützen, komplexe Tabellen zeilenweise mit sichtbaren Trennern wiedergeben. Keine Zellzuordnung erfinden. Niemals Roh-HTML als Markdown einsetzen. Bei überschrittenen Schutzlimits abbrechen, nicht auf einen unbegrenzten Durchlauf ausweichen.

### Rezept als begrenzte Projektion

[Schema.org Recipe](https://schema.org/Recipe) lässt verschiedene Feldtypen zu. Die [Beispiele von Google](https://developers.google.com/search/docs/appearance/structured-data/recipe) zeigen typische Zutaten und gruppierte Anleitungen. Unterstützt wird bewusst nur eine Teilmenge, kein allgemeiner JSON-LD-Prozessor.

- Pro Block `JSON.parse` mit Fehlerbehandlung. Objekte, Arrays, `@graph` und eingebettete Objekte begrenzt durchlaufen. `@type` als String oder Array prüfen, exakt `Recipe` oder die entsprechende HTTP(S)-Schema.org-IRI. Keine externen Kontexte laden, keine `@id`-Verweise verfolgen, keine Objekte in App-Konfigurationen mischen. Nur bekannte Felder und erwartete Typen lesen. Ungültige Blöcke überspringen und zählen.
- `name` als Titel. Optional `description`, `recipeYield`, `prepTime`, `cookTime` und `totalTime` beschriftet übernehmen, Zeitwerte zunächst im Original. `recipeIngredient` aus Text oder Textliste in Quellreihenfolge als Aufzählung ausgeben. Brüche, Dezimalkommas, Temperaturen, Einheiten und Bereiche unverändert lassen.
- `recipeInstructions` als zusammenhängenden Text belassen oder Array aus Text und `HowToStep.text` nummerieren. `HowToSection.name` als Unterüberschrift mit eigener Liste aus `itemListElement`. Unbekannte Typen melden. Keine Trennung an Punkten, kein automatisches Sortieren oder Vermischen mit Seitentext. Feldwerte sind Text, auch wenn sie wie HTML aussehen.
- Nur Kandidaten mit Zutaten oder Schritten anbieten. Beide vorhanden bedeutet vorwählbar, nicht verifiziert. Bei nur einem Teil „Rezept unvollständig“ anzeigen und Seitentext vorwählen. Metadaten können veraltet sein. Vor allem Mengen und Schritte mit der Quelle vergleichen.

Synthetischer Prüffall für einen JSON-LD-Block und den erwarteten Notizinhalt mit Titel „Birnen“:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Recipe"],
      "name": "Birnen",
      "recipeIngredient": ["2 Birnen", "½ TL Zimt"],
      "recipeInstructions": [
        { "@type": "HowToStep", "text": "Birnen teilen." },
        { "@type": "HowToStep", "text": "Mit Zimt bestreuen." }
      ]
    }
  ]
}
```

```markdown
## Zutaten

- 2 Birnen
- ½ TL Zimt

## Zubereitung

1. Birnen teilen.
2. Mit Zimt bestreuen.
```

### Markdown, Bilder und Links

Die Eingabe liefert Text, nur der Konverter setzt Strukturzeichen. Die bisherige Maskierung in [noteLinks.ts](frontend/noteLinks.ts) und im Konverter für alle neuen Ausgabepfade kontextabhängig prüfen. Auch Listenanfänge, Tabellenpipes, Backticks, HTML-Entities, GFM-Autolinks, `[[Titel]]`, `diary-note:`, `diary-day:`, Bildreferenzen und `:diary-ul:` in Zellen berücksichtigen. Keine Datums- oder Editor-Kürzel auflösen. Code bleibt Code. Keine globale Ersetzung auf fertigem Markdown.

Vorschau nur über [markdown.ts](frontend/markdown.ts) mit Marked, HTML-Escaping und DOMPurify-Allowlist. Den Fehlerfall des Renderers für den Dialog explizit erkennbar machen. Automatisch erzeugtes Markdown vor Freigabe auf unerwartete Ziele, Tage, Bilder und aktive Links prüfen, auch nach einem visuellen Rundlauf. Bei Abweichung sicheren Text anbieten oder blockieren. Rein optisches Deaktivieren in der Vorschau allein schützt die spätere Notiz nicht. Eigene Markdown-Änderungen getrennt behandeln und neu entstandene Verweise vor Bestätigung anzeigen. Keine Anhänge in der Vorschau laden.

Im MVP nur Linktext, keine Ziele aus `href`, `base`, JSON-LD oder PDF. Sichtbare URLs bleiben als Text erhalten, können selbst Geheimnisse enthalten und sind vor Übernahme zu prüfen. Keine Bildbytes, Data-URLs, Trackingpixel, PDF-Grafiken oder lokalen Begleitdateien übernehmen. Bilder anschließend bewusst über den vorhandenen Bilddialog hinzufügen. Quellen bei Bedarf manuell als Weblink ergänzen. Dafür gilt [linkPrivacy.ts](frontend/linkPrivacy.ts). Beim Öffnen erfährt die Zielseite trotzdem vom Besuch.

## Zweite Stufe – PDF mit Textschicht

[PDF.js](https://github.com/mozilla/pdf.js) als `pdfjs-dist` erst nach Dateiauswahl dynamisch laden. Nur die [Extraktions-API](https://mozilla.github.io/pdf.js/api/draft/api.js.html) verwenden. Kein Viewer, keine Annotationsschicht, Aktionen, eingebetteten Dateien, Formulare oder PDF-Skripte ausführen. Kein Versprechen eines layoutgetreuen Exports.

1. Endung, Größe und PDF-Signatur als Vorprüfung. `getDocument` ausschließlich mit `data: Uint8Array` aus der ausgewählten Datei starten. Keine Dokument-URL. Echten lokalen Worker verlangen. Hauptbibliothek und Worker müssen [exakt dieselbe Version](https://github.com/mozilla/pdf.js/wiki/Frequently-Asked-Questions) haben. Bei Workerfehler abbrechen. Hilfsdaten wie CMaps, Standardschriften und WASM nur aus fest definierten lokalen Assets, niemals aus Eingabepfaden laden. Fehlende Ressourcen als Qualitätsproblem melden. Diagnoseausgaben der gewählten Version auf Klartext prüfen und unterbinden.
2. Seitenzahl anzeigen, Seitenbereich wählen lassen, sequentiell verarbeiten. Pro Seite `getTextContent()` auslesen. `str`, `dir`, `transform`, Breite, Höhe und `hasEOL` sind Hinweise. Ein Textstück ist weder zwingend ein Wort noch eine Zeile. Seitenrotation über den Viewport normalisieren. Bei plausibel einspaltigem horizontalem Satz nahe Grundlinien relativ zur Schrifthöhe gruppieren, Leserichtung beachten und Wortabstände aus Lücken ableiten. Keine automatische Silbentrennung rückgängig machen, keine Kopfzeilen löschen. Seiten sichtbar trennen.
3. Bei getaggten PDFs kann später `getStructTree()` zusammen mit markierten Inhalts-IDs aus `getTextContent({includeMarkedContent:true})` die logische Reihenfolge liefern. Nur bei vollständiger, eindeutiger Zuordnung verwenden. Tags können fehlen oder falsch sein. Die [W3C-Hinweise zur Lesereihenfolge](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF3) zeigen das Problem mehrspaltiger Seiten.
4. Bei wiederkehrenden großen Lücken, überlappenden Spalten, gemischten Richtungen oder gedrehten Textblöcken keine globale Sortierung nach Y und X erzwingen. „Reihenfolge auf Seite 2 unsicher“ anzeigen, Text in Lieferreihenfolge als prüfbare Alternative anbieten und Bestätigung verlangen. Tabellen und Listen zunächst als Zeilen erhalten. Keine Zuordnung von Mengen zu Zutaten aus bloßer Nähe, keine synthetischen Tabellenköpfe. Eine spätere Tabellenoption braucht konsistente Zellgrenzen und eigene Vorschau.
5. Leere oder unlesbare Seiten einzeln ausweisen. Bei gemischten Dokumenten Auslassungen bestätigen lassen. Bei vollständig fehlendem Text „Kein lesbarer Text gefunden. Möglicherweise ein Scan.“ Fehlende Zeichenzuordnungen und defekte Schriften sind ebenfalls möglich. Passwortanforderung, Beschädigung, Zeitlimit und Speicherfehler getrennt melden. Keine Passworteingabe im MVP, insbesondere kein Rückgriff auf das Tresor-Passwort. Bei Abbruch Ladeauftrag zerstören, Seiten freigeben, eigenen Worker beenden und verspätete Ergebnisse ignorieren.

**OCR zurückstellen.** [Tesseract.js](https://github.com/naptha/tesseract.js) verarbeitet Bilder. Für PDF müssten Seiten zuerst mit begrenzter Pixelzahl gerastert werden. [Worker, WASM und Sprachdaten](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md) müssten vollständig lokal vorliegen. Zusätzliches Downloadvolumen, Speicher, Laufzeit, Cache-Verhalten und Fehler wie „12“ statt „1/2“ sind gesondert zu prüfen. OCR löst die Tabellenfrage nicht. Später allenfalls pro ausgewählter Seite und mit Originalvergleich.

## Weitere Alternativen

- **[Mozilla Readability](https://github.com/mozilla/readability)** nur als optionale Ansicht „Haupttext“, falls Tests mit Artikeln einen deutlichen Vorteil zeigen. Auf einem abgetrennten Dokument aus bereits von aktiven Elementen und URL-Attributen befreiten Strukturen arbeiten. Kopie verwenden, da `parse()` den Baum verändert. `maxElemsToParse` setzen, `disableJSONLD` aktivieren und per `serializer` einen Teilbaum an den Konverter geben. Kein Sanitizer. Bei leerem oder abgeschnittenem Ergebnis zum Seitentext wechseln. Für Rezepte haben explizite Felder Vorrang.
- **Gerenderte Seite** kann diary wegen der [Same-Origin-Policy](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy) nicht aus einem fremden Tab auslesen. Ein URL-Abruf würde zusätzlich den Besuch offenlegen und liefert nicht zuverlässig den angemeldeten DOM-Zustand. Für seltene Fälle reicht Kopieren. Später könnte eine separate Chromium-Erweiterung mit [activeTab und scripting](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) nach Klick einmalig im Hauptframe die Auswahl oder Rezeptfelder auslesen. Keine dauerhaften Hostrechte, Hintergrundbeobachtung, Cookies, Formularwerte oder fremden Frames. Nur HTTP(S)-Quellseiten, niemals auf dem konfigurierten diary-Ursprung ausführen. Temporärer Zugriff kann über den Klick hinaus bestehen. Ergebnis im Popup prüfen und bewusst als Text kopieren, in diary manuell einfügen. Kein direkter Tresorzugriff, kein Nachrichtenkanal zur App. Systemzwischenablage und deren Synchronisierung liegen außerhalb des Tresors. Safari und Firefox separat prüfen.
- **[Pandoc](https://pandoc.org/)** konvertiert HTML, führt PDF aber als Ausgabeformat. Ein zusätzlicher WASM-Konverter löst weder Rezeptauswahl noch PDF-Extraktion und müsste dieselben Sicherheits- und Markdown-Tests bestehen. Deshalb kein zusätzlicher Konverter im MVP.

## Integration, Datenschutz und Betrieb

- Vorgeschlagene kleine Module `frontend/notes/DocumentImport.tsx` für Dialog und Lebenszyklus, `htmlImport.ts` für Baum und Warnungen, `recipe.ts` für Felder, später `pdfImport.ts`. Die Konverter erhalten nur die Quelle und liefern Titelvorschlag, Markdown und strukturierte Warnungen. Kein Zugriff auf `Book`, Schlüssel, API oder Speicher. Den Entwurf nur im Zustand des entsperrten Dialogs halten. Bei neuer Auswahl, Schließen, Sperre oder Kontoänderung Auftragsnummer entwerten, Referenzen und Dateifeld leeren. Keine Garantie physischer RAM-Löschung.
- Den bestehenden Formularpfad in `Notes.tsx` um die Vorschau für neue Importnotizen ergänzen. `importRequest` auch bei Abbruch invalidieren. Keine Zwischenstände in den aktiven Editor schreiben. Erst nach Bestätigung über `noteDetails` und [Book.saveNote](frontend/database.ts) ohne ID transaktional anlegen. Gegen Doppelklick sperren. Kein neuer Endpunkt, kein Backup-Restore, keine Migration.
- **Lokal betrifft die Konvertierung.** Kein Upload von Original, Vorschaudaten oder Klartext. Keine Eingabedaten in URLs, Browserpersistenz, Telemetrie, Fehlerlogs oder Sitzungen. Nach Bestätigung gilt die normale verschlüsselte Synchronisation über [Sync](frontend/sync.ts) und [Cache](frontend/cache.ts). Nur bestätigte Generationen als synchronisiert markieren. Bei unklarem Upload oder HTTP 409 verschlüsselte Wiederherstellung erhalten. Sperren und Logout dürfen bestehende Änderungen nicht verlieren. [32 MiB SQLite und 33 MiB Container](KRYPTO-KONZEPT.md) bleiben verbindlich. Login, Tresorschlüssel, DIARY001-Lesbarkeit und DIARY002-Schreibpfad bleiben unverändert. Manipulierter Clientcode bleibt außerhalb der Schutzgarantie.
- **Vorgeschlagene Startgrenzen**, noch keine Messwerte. Für HTML 1 MiB vor dem Lesen, zusätzlich die bestehenden 1.000.000 UTF-16-Codeeinheiten vor dem Parsen. Danach höchstens 20.000 Knoten und Tiefe 64, JSON-LD insgesamt 256 KiB und Tiefe 32. Für PDF zunächst 10 MiB, höchstens 20 gewählte Seiten und 50.000 Textstücke pro Seite, 30 Sekunden je Auftrag. Für beide maximal 256.000 UTF-16-Codeeinheiten Ausgabe analog zum formatierten Einfügen. Grenzen während der Verarbeitung prüfen, niemals still kürzen. Große Zwischenresultate, tiefe Rekursion und überlange Codebegrenzungen gesondert absichern. Eine Dateigröße begrenzt weder dekomprimierte PDF-Daten noch DOM-Speicher. Ein Timer unterbricht kein synchrones Parsing. Bei blockierender Oberfläche Grenzen senken oder für Dateien einen separat abbrechbaren Parser prüfen.
- **Pakete und Lizenzen.** Erste Stufe mit den bereits eingebundenen Marked- und DOMPurify-Versionen. PDF.js, Readability und Tesseract.js stehen laut den oben verlinkten Projekten jeweils unter Apache-2.0. Vor jeder Aufnahme konkrete Version, transitive Pakete, Hilfsdateien, Fonts, Sprachmodelle, Lizenztexte und NOTICE separat prüfen. Gemäß [README](README.md#npm-abhängigkeiten-aktualisieren) exakte Versionen, npm-Lockfile, lokale Archive, Prüfsummen und Drittanbieterhinweise pflegen. Keine Laufzeitinstallation auf dem Server.
- PDF erst freigeben, wenn [Vite](vite.config.ts) Worker und Hilfsdateien unter relativem Basispfad im Apache-Paket ausliefert. [CSP](src/Kernel.php) unverändert lassen, insbesondere `worker-src 'self'`, `connect-src 'self'` und kein allgemeines `unsafe-eval`. Auch gleiche Herkunft ist keine Freigabe für beliebige Eingabe-URLs. Keine CDN-Fallbacks. Downloadgröße getrennt für App-Start und ersten PDF-Import sowie Spitzenverbrauch und Abbruchzeit auf Mobilgeräten messen.

## Abnahme vor Umsetzung der nächsten Stufe

Nur synthetische Dateien und isolierte Testkonten nach [VALIDATION.md](VALIDATION.md) verwenden. Konverterfälle als feste Eingabe-Ergebnis-Paare, Bedienwege über Playwright wie in [tests/ui.spec.ts](tests/ui.spec.ts). Die folgenden Kriterien sind geplant, keine bereits bestandenen Tests.

| Prüfung                     | Erwartung                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bestehende Wege             | „Visuell“ mit beiden Profilwahlen, Code, Tabellen, Bildern, Undo und geänderter Auswahl prüfen. „MD bearbeiten“, einzelne und mehrere Markdown-Dateien unverändert. Standard-Markdown, Codebeispiele und echte diary-Verweise bleiben erhalten.                                                                                                                                       |
| HTML                        | Überschriften, feste Umbrüche, verschachtelte Listen, Zitate, Code mit Backticks, einfache und verbundene Tabellen. Bei Verlust sichtbare Warnung und brauchbarer Klartext. Ungültiges UTF-8, NUL, falscher Typ, leere und zu große Datei erzeugen keine Notiz.                                                                                                                       |
| Rezept                      | Birnen-Beispiel exakt, mehrere Blöcke, Arrays, Gruppen, fehlerhaftes JSON, fehlende Schritte und mehrere Rezepte. Keine Verdopplung, keine erfundenen Mengen, keine Kontextauflösung.                                                                                                                                                                                                 |
| Unvertrauenswürdiger Inhalt | Skripte, Events, CSS-URLs, SVG, Frames, Formulare, relative und externe Bilder, `srcset`, `base`, Daten-URLs, Autolinks, Wiki- und Bildsyntax in Text und Code. Kein Skript läuft, keine ungewollten Ziele, Anhänge oder Rückverweise nach Vorschau, Speichern, Editorwechsel und Reload.                                                                                             |
| Netz und Speicher           | Im Browserkontext einschließlich Worker alle Anfragen ab Auswahl erfassen. Nur fest erwartete App-Assets und regulären App-Verkehr zulassen, auch keine relativen Testabrufe. Eindeutige Testmarker aus Inhalt und Dateinamen fehlen in Requests, Konsole, URLs und persistenten Klartextspeichern. Vor Bestätigung keine importbedingte Änderung der Datenbank oder Sync-Generation. |
| Dialog                      | Bei 375 und 1400 Pixeln sowie realer Mobil-Tastatur Fokus, Kontrast, Touch-Ziele, lange Titel, Abbruch, zweite Auswahl und Sperre während des Lesens prüfen. Kein verspätetes Ergebnis. Titelkollision, Doppelklick und voller Tresor überschreiben nichts.                                                                                                                           |
| Speicherung                 | Genau eine neue Notiz nach Bestätigung, Inhalt nach Reload identisch. Gleichzeitiges Autosave, HTTP 409, Verbindungsabbruch, Wiederherstellung, Logout und Kontowechsel mit getrennten Konten prüfen. Bestehende Login-, CSRF-, Restore- und CSP/WASM-Tests bleiben grün.                                                                                                             |
| PDF separat                 | Einspaltiger Text, zwei Spalten, Tabelle, Tags, Rotation, fehlende Glyphen, Scan, Mischdatei, Passwort, defekte Datei, Timeout und Workerfehler. Einfache Vorlage in richtiger Reihenfolge, unsichere Testfälle mit Warnung, keine still fehlenden Seiten. Abbruch beendet Arbeit. Keine PDF-Assets beim normalen App-Start.                                                          |

**Freigabevorschlag** – Erst HTML und Rezept mit dem obigen Prüfumfang abstimmen. PDF.js anschließend an einem kleinen synthetischen Korpus bewerten. Wenn Reihenfolge, Ressourcenverbrauch oder Netzfreiheit die Kriterien verfehlen, bleibt Kopieren der unterstützte PDF-Weg.
