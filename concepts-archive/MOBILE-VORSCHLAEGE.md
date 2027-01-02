# Mobile Vorschläge am Cursor und an der Textauswahl

**Status** – Umgesetzt mit gemeinsamer synchroner Positionsberechnung in [floatingPosition.ts](../frontend/editor/floatingPosition.ts) und [popupPlacement.ts](../frontend/editor/popupPlacement.ts), ohne neue Abhängigkeit. Die folgenden Befunde und Messungen beziehen sich auf den vorherigen Stand `83141f8`. Die Geräteabnahme steht aus.

## Was die Nutzerin oder der Nutzer erleben soll

In langen Tagesnotizen „Montag, 28.12.2026“ markieren. Bei Touch oder Stift erscheint **Mit Tagebuch verlinken** als kontrastreiche Leiste am weiter entfernten sichtbaren Rand. Sie bleibt an genau diese Auswahl gebunden. Mit der Maus erscheint die Aktion direkt an der Auswahl. Der bestätigte Link bewahrt den Text und verweist auf den 28. Dezember 2026.

**Verbindlich ist die Bewegung.** Schreibvorschläge folgen dem Cursor, die Touch-Leiste dem sichtbaren Rand. Beim Scrollen, Ausrollen, Bewegen der Auswahlgriffe und beim Einblenden der Tastatur die aktuelle Auswahl laufend prüfen. Niemand soll zum Vorschlag scrollen müssen. Die App scrollt beim Anzeigen oder Nachführen auch nicht selbst.

## Recherche zur nativen Auswahl

- Apple beschreibt [Bearbeitungsmenüs bei Touch und Zeigereingabe](https://developer.apple.com/videos/play/wwdc2022/10009/?time=244). Die [Zielgeometrie des Menüs](https://developer.apple.com/documentation/uikit/uieditmenuinteractiondelegate/editmenuinteraction%28_%3Atargetrectfor%3A%29) gehört zu UIKit. Selbst dort ist das Zielrechteck etwas anderes als die tatsächlich überdeckte Fläche. Die [Web Selection API](https://www.w3.org/TR/selection-api/) beschreibt die Auswahl. Eine JavaScript-Schnittstelle für das sichtbare Rechteck des iOS-Kopiermenüs ließ sich nicht belegen.
- [Tiptap #6276](https://github.com/ueberdosis/tiptap/issues/6276) beschreibt auf iPhone und Android blockierte Schaltflächen bei Textauswahl. [Readest #5427](https://github.com/readest/readest/issues/5427) berichtet direkt von einer durch das native Android-Menü verdeckten Auswahlleiste. [Tiptap #6571](https://github.com/ueberdosis/tiptap/issues/6571) beschreibt eine versetzte Werkzeugleiste bei geöffneter Tastatur. Das sind vergleichbare Fehlerberichte. Ob das Kopiermenü hier zusätzlich stört, ist offen.
- [WebKit 244149](https://bugs.webkit.org/show_bug.cgi?id=244149) behandelt einen behobenen Fehler beim Sekundärklick in einer iPadOS-WebView. Daraus lässt sich keine Lösung für eine Touch-Auswahl in Safari ableiten. [WebKit 312149](https://bugs.webkit.org/show_bug.cgi?id=312149) berichtet sogar von abweichender Darstellung trotz plausibler DOM-Messwerte bei einem unten fixierten Element. Deshalb sind Sichtprüfung und echter Tap erforderlich.

**Entscheidung aus diesen Befunden:** Keine Schätzung von Menüseite und -höhe. Das Betriebssystem behält seine Auswahlfunktionen. Die mobile Markierungsaktion nutzt grundsätzlich den weiter entfernten Rand mit stabilem Seitenwechsel. Auf engem Raum bleibt eine Überdeckung möglich. Weder ein DOM-Treffertest noch eine Positionierungsbibliothek können das ausschließen. Die Grenze gilt auch für automatisierte Tests.

## Befund am bisherigen Stand

**Rückmeldung vom iPhone mit Safari:** Die Aktion ist praktisch unauffindbar. Sie liegt weit oberhalb des sichtbaren Ausschnitts und schwebt im gleichen Farbschema über anderen Bedienelementen. Selbst wer gezielt hochscrollt und danach sucht, übersieht sie leicht. Der Eindruck, es erscheine gar kein Vorschlag, lässt sich durch dieselbe Fehlplatzierung erklären. Es gibt bisher keinen Beleg für einen zweiten Fehler, der die Anzeige unterdrückt. Für Android und die Vorschläge während des Tippens liegt bislang kein gleichwertiger Fehlernachweis vor.

| Oberfläche                                        | Woher kommen Position und Anzeige?                                                                                                                                                                                                                                           | Folgerung                                                                                                                                |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Visuell in Tagebuch und Notizen, markiertes Datum | [VisualDates und nativeEditorRange](../frontend/editor/VisualEditor.tsx) lesen die DOM-Auswahl und ordnen sie ProseMirror und Markdown zu. [DatePopup](../frontend/editor/DatePopup.tsx) setzt für Touch den Auswahlmodus von [followAnchor](../frontend/editor/floatingPosition.ts). | Dort wird die Position absichtlich an den rechten und oberen oder unteren Rand verlegt. Die letzte Fingerposition dient nicht als Anker. |
| Visuell, beim Tippen                              | Dieselben Komponenten, aber erstes Range-Rechteck oder `coordsAtPos` und ein anderer Platzierungszweig.                                                                                                                                                                      | Der Randsprung ist auswahlspezifisch. Messfehler beim Scrollen können beide Wege betreffen.                                              |
| Tagebuch in Markdown                              | [JournalSource](../frontend/journal/JournalSource.tsx) misst den Caret in einer unsichtbaren Kopie des Textfelds einschließlich internem Scrollversatz. Danach ebenfalls `DatePopup`.                                                                                           | Umbruch, Schriftwechsel und Scrollen im Textfeld separat testen.                                                                         |
| Notizen in Markdown                               | [dateHint](../frontend/editor/dateHint.ts) verwendet ein CodeMirror-Zustandsfeld, `showTooltip`, `tooltipSpace` und `repositionTooltips`. [Wikilinks und Folgetage](../frontend/editor/noteCompletion.ts) laufen über die CodeMirror-Vervollständigung.                            | Eigener Anzeigeweg. Ein Fix nur in `DatePopup` erreicht ihn nicht.                                                                       |
| Bereits vorhandener Link                          | [VisualLinkMenu](../frontend/editor/VisualLinkMenu.tsx) übergibt das Linkelement an `followAnchor`. Pointer-Koordinaten unterscheiden kurze Taps von Ziehen.                                                                                                                    | Diesen Anker beibehalten. Die Tap-Erkennung ist kein Positionsgeber.                                                                     |

### Nachweis des Sprungs

Die vorhandene Funktion `followAnchor` wurde lokal mit synthetischen Maßen aufgerufen. Sichtbarer Bereich 390 × 844 CSS-Pixel, kein Scrollversatz, Popup 180 × 44, Markierung links bei 35 und 22 Pixel hoch, `touch` und `selection` aktiv.

| Oberkante Markierung | Gemessenes Popup links / oben | Abstand zur Markierung |
| -------------------: | ----------------------------: | ---------------------: |
|                  180 |                     204 / 792 |           590 darunter |
|                  410 |                     204 / 792 |           360 darunter |
|                  413 |                       204 / 8 |            361 darüber |
|                  620 |                       204 / 8 |            568 darüber |

Drei Pixel Bewegung lösen 784 Pixel Sprung aus. Der bisherige Test `touch date selection offers a separate action` akzeptiert jeden Abstand ab 44 Pixeln. Auch ein weit oberhalb des Bildschirms platziertes Popup kann diese Bedingung erfüllen. Playwright kann beim anschließenden `tap()` automatisch ins Bild scrollen.

**Noch ungeklärt** ist der zusätzliche Versatz aus dem sichtbaren Bereich. Das Beispiel oben reproduziert nur den Sprung. Die alte Version positioniert ein absolutes Portal unter `body`, addiert `scrollX/Y` und vergleicht Client-Rechtecke mit `visualViewport.offsetTop/Left`. Sie zieht bei vermuteter Tastatur pauschal 48 Pixel ab. Prüfen, ob beim Verschieben der Seite Messwerte aus verschiedenen Frames, ein falscher Koordinatenursprung, ein bereits veralteter Auswahlbereich oder eine fehlende Aktualisierung zusammenkommen. Eine weitere konstante Pixelkorrektur wäre ohne Nachweis spekulativ.

## Was der Browser tatsächlich liefert

- Die [Selection API](https://www.w3.org/TR/selection-api/) liefert Anker und bewegtes Ende der Auswahl. `selectionchange` wird asynchron eingeplant. Ein Wechsel der Auswahlrichtung kann das aktive Ende ändern, obwohl `from/to` gleich bleiben. Die [CSSOM-View-Spezifikation](https://drafts.csswg.org/cssom-view/#extensions-to-the-range-interface) unterscheidet einzelne Textrechtecke und deren umschließende Box. Bei jeder Bewegung frisch messen.
- Der sichtbare Ausschnitt kann sich unabhängig vom Layout verschieben oder verkleinern. [Chrome beschreibt das Verhalten der Bildschirmtastatur](https://developer.chrome.com/blog/viewport-resize-behavior). [WebKit 265578](https://bugs.webkit.org/show_bug.cgi?id=265578) dokumentiert einen Fall verspäteter Größenmeldungen während der Tastaturanimation. [WebKit 246029](https://bugs.webkit.org/show_bug.cgi?id=246029) beschreibt vorübergehende Auswahländerungen. Das sind Testhinweise, keine Diagnose des konkreten Geräts.
- [Apple](https://developer.apple.com/documentation/uikit/uieditmenuinteraction) und [Android](https://developer.android.com/reference/android/view/ActionMode.Callback2) haben native Schnittstellen für Bearbeitungsmenüs. In den geprüften Webschnittstellen gibt es keine verlässliche, plattformübergreifende Angabe zu Sichtbarkeit, Größe oder Seite dieses Menüs. Apples [`-webkit-touch-callout`](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariCSSRef/Articles/StandardCSSProperties.html) beschreibt den Aufruf beim langen Drücken etwa auf Links. Daraus folgt keine verlässliche Steuerung des Kopiermenüs bei editierbarem Text.
- Kopieren, Einsetzen, Auswahlgriffe, Lupe und Scrollgesten erhalten. Keine globale Unterdrückung von `contextmenu`, `user-select` oder `touchstart`, kein Fokuswechsel zur Positionierung. Ein höherer `z-index` kann die native Oberfläche nicht kontrollieren. Auch ein DOM-Treffertest erkennt deren Überdeckung nicht zuverlässig.

## Platzierung und Ausweichlösung

### 1. Den echten Bezugspunkt messen

Pro Frame liefert der aktive Editor die aktuelle Geometrie in CSS-Pixeln. Keine gespeicherten Tap-Koordinaten, auch nicht als Ersatz bei fehlender Messung.

- **Schreibcursor:** die kollabierte Range verwenden. Ist das Rechteck leer oder unplausibel, `coordsAtPos` für die verifizierte aktuelle Position nutzen. Breite null ist bei einem Caret normal. Für Schnittprüfungen ein Pixel Breite ansetzen. Bei der Textarea die Messkopie einschließlich Umbruch, Tabulatoren, Innenabstand und Scrollposition prüfen. Eine geänderte Auswahl entwertet den bisherigen Tipp.
- **Markierung:** genau eine Auswahl im aktiven Editor verlangen. `focusNode/focusOffset` in einer separaten Range kollabieren, ohne die echte Auswahl anzufassen. Die aktive Zeile aus `getClientRects()` anhand dieses Endes bestimmen. Bei leerer Endmessung die passende ProseMirror-Position mit Affinität zur markierten Seite verwenden. Rückwärtsauswahl, Umbruch und gemischte Schreibrichtungen berücksichtigen. Horizontale Mitte des sichtbaren aktiven Zeilenstücks als Ziel nehmen. Vertikal die gesamte sichtbare Markierung samt Griffen freihalten. Bei abgeschnittenem aktivem Ende das nächstgelegene sichtbare Fragment nehmen.
- **Sichtbarkeit:** Fragmente gegen den sichtbaren Ausschnitt und die tatsächlich abschneidenden Vorfahren des Editors prüfen. Ein Portal darf über den Editor hinausragen. Ein in dessen internem Scrollbereich versteckter Text darf kein frei schwebendes Menü erzeugen. Verlässt der Bezugspunkt das Bild vollständig, Anzeige ausblenden und während derselben gültigen Auswahl weiter beobachten. Beim Zurückscrollen wieder einblenden. Bei kurzzeitig leeren Messungen nachmessen, nie auf `0,0` oder den letzten Touch zurückfallen.

### 2. Vorschläge beim Schreiben und mit der Maus

Schreibvorschläge starten 6 px unter dem Cursor, Mausaktionen 8 px über der Markierung. Bei Platzmangel die Gegenseite nutzen. Seitlich nur so weit verschieben wie nötig, bei langen Listen die Höhe begrenzen. Die Seite beibehalten, solange sie vollständig passt. Keine nachlaufende CSS-Animation.

### 3. Mobile Aktionsleiste für markierte Daten

```text
        sichtbarer Ausschnitt, 390 px breit
┌──────────────────────────────────────────┐
│ …                                        │
│          [ Kopieren   Teilen   › ]       │
│ Am  ▸Montag, 28.12.2026◂  gehen wir …    │
│ …                                        │
│ ┌──────────────────────────────────────┐ │
│ │ [↗  Mit Tagebuch verlinken]     [×]  │ │
│ └──────────────────────────────────────┘ │
├──────────────────────────────────────────┤
│          Bildschirmtastatur              │
└──────────────────────────────────────────┘
```

- **Ort:** bevorzugt unten im sichtbaren Ausschnitt, unmittelbar oberhalb der Tastatur. Bei einer Auswahl unten die Leiste oben platzieren. Die Seite mit dem größeren freien Bereich wählen und halten, bis weniger als ein Drittel des freien Raums auf dieser Seite liegt oder der Platz für Leiste und Griffe fehlt. Bei gleicher Eignung unten beginnen. Die Leiste folgt dem sichtbaren Rand während jeder Tastatur- und Scrollbewegung. Ihre Aktion bleibt an genau die gültige Auswahl gebunden.
- **Gestaltung:** mit 8 px Randabstand, maximal 28 rem breit, horizontal zentriert. Dunkle, undurchsichtige Oberfläche der aktiven Palette, feine Kontur, dezenter Schatten, 12 px Radius. Links Kalender-Link-Symbol und ausgeschriebene Aktion auf indigofarbener bzw. aktiver Primärfläche. Rechts eigener Schließen-Button mit zugänglichem Namen. Beide mindestens 44 × 44 px. Bei 320 px und großer Schrift darf der Text umbrechen. Reale Höhe danach neu messen. Keine Tab-Hinweise auf Touch, kein Pfeil zum Text, keine Abdunklung und keine Layoutverschiebung im Editor.
- **Grenzfall:** Die Leiste muss Markierung und Griffe freilassen. Passt selbst das nicht, keine verdeckte Schaltfläche anlegen. Den vorhandenen Linkbefehl als expliziten Weg zum markierten Datum erhalten. Diesen Extremfall in der Geräteprüfung festhalten. Sind typische Tastaturgrößen betroffen, bleibt die Abnahme offen.
- **Ein einziges Bedienelement:** Popup und Leiste sind zwei Darstellungen derselben Aktion. Beim Wechsel bleiben Auswahl, Vorgang und Tastaturzustand erhalten. Schließen verwirft den Vorschlag für diese Auswahl ohne Textänderung. Erst eine neue Auswahl oder explizites erneutes Öffnen aktiviert ihn wieder.

## Gemeinsame technische Lösung

### Zuständigkeiten

1. **Fachlogik im Editor belassen.** `readDate`, `dayLink`, `dateHintAt`, die Zuordnung im visuellen Editor sowie CodeMirrors Zustandsfeld bleiben maßgeblich. Automatische Verlinkung markierter Daten gibt es bislang in „Visuell“. Dieses Konzept erweitert keine Markdown-Syntax und führt keine neuen Auslöser in anderen Modi ein.
2. **Ein gemeinsamer Messvertrag** für den aktuellen Cursor, die aktive Auswahl und ein Linkelement. Ein Adapter liefert pro Messung Editor, Dokumentversion, Start, Ende, aktives Ende, sichtbare Fragmente und Anker oder einen eindeutigen Grund für fehlende Geometrie. Der Koordinator kennt keine Tagebuchtexte. Nur semantische Änderungen lösen erneut die teurere Markdown-Zuordnung aus. Beim Scrollen genügen neue Rechtecke.
3. **Eine Positionierung** in [floatingPosition.ts](../frontend/editor/floatingPosition.ts) mit getrennt testbarer Entscheidung über Platz, Abstand und Leiste. Ein gemeinsamer Lebenszyklus für Messung, Anzeige, Aktualisierung und Aufräumen. `DatePopup` und `VisualLinkMenu` verwenden dieselbe Infrastruktur. Die vorhandenen Tastaturbefehle und die fachlich verschiedenen Menüs bleiben erhalten.
4. **Eine Datumsanzeige für alle Editoren.** Die Schaltflächen aus `dateHint.ts` und `DatePopup.tsx` zusammenführen. Für Notizen in Markdown steuert ein CodeMirror-`updateListener` denselben Renderer über `view.coordsAtPos(head)` nach dem Editor-Update. Das Zustandsfeld bleibt für Annahme und Tasten zuständig. Den bisherigen `showTooltip` nur für diese Datumsoptionen ablösen. Bei einem Portal das bisherige CSS zum Verbergen im unfokussierten `.cm-editor` durch explizite Fokuslogik ersetzen.
5. **Weitere Vorschläge abgrenzen.** Wikilinks und Folgetage haben ihre eigene CodeMirror-Liste mit Navigation und Vervollständigung. Deren `tooltipSpace` und `repositionTooltips` weiterhin an denselben sichtbaren Ausschnitt und dieselben Änderungsereignisse anbinden. Kein zweiter Positionierer am selben DOM-Knoten. Nur eine Vorschlagsliste gleichzeitig. Das Linkmenü für bestehende Links und der modale Linkdialog haben Vorrang. Beim Wechsel in Dialog, Tabellenbearbeitung oder anderen Editor die vorherige Anzeige abbauen.

### Koordinaten und laufende Bewegung

Die lokale Lösung misst synchron pro Frame. [Floating UI](https://floating-ui.com/docs/autoupdate) kann DOM-Änderungen beobachten, liefert aber keine Geometrie des Systemmenüs. Für die verbleibenden zwei Platzierungsarten genügt die lokale Berechnung. Paketbestand, Archive und Lockfile bleiben unverändert.

- Festes Portal unter `body`. Eine unsichtbare feste Referenz bei (0, 0) liefert den Ursprung der CSS-Positionen in Client-Koordinaten. Den sichtbaren Ausschnitt mit diesem Ursprung in dasselbe System wie die Range bringen. Zum Schreiben den Ursprung genau einmal abziehen. Kein zusätzlicher Dokumentversatz und kein geschätzter Tastaturabzug.
- Änderungen an Fenster, Visual Viewport, Scrollvorfahren, Größe und Auswahl zusammenfassen. Die aktive Anzeige aktualisieren, ohne Dokumenttransaktionen auszulösen.
- Solange eine mobile Aktion sichtbar ist, die kleinen Geometriedaten von Anker und Viewport auch frameweise vergleichen. Dadurch werden reines Verschieben ohne Größenänderung und Lücken in der Ereignisfolge erfasst. Nur bei Änderungen neu platzieren. Kein parallel laufender zweiter Frame-Loop. Beim Ausblenden nur die nötigen Beobachter für das Wiedererscheinen behalten. Nach einer Tastaturbewegung nochmals die tatsächliche Endlage prüfen. Ein festes Warten auf das Animationsende erfüllt die Anforderung nicht.
- **Messen, anwenden, verifizieren.** Erst alle Rechtecke lesen, dann einmal schreiben. Für asynchrone Berechnungen eine laufende Nummer je aktiver Anzeige prüfen. Ein altes Ergebnis darf eine neuere Position nie überschreiben. Im Folgeframe die reale Box mit der erwarteten Box und dem sichtbaren Ausschnitt in derselben Koordinatenbasis vergleichen. Bei Abweichung die Geometrie neu erfassen, bei anhaltender Fehlposition die Leiste erproben. Kein Aufsummieren von Korrekturwerten. Auch die Leiste muss die Sichtprüfung bestehen.
- Bei verspäteten oder falschen Browserwerten ist lückenloses Folgen während der nativen Animation nicht garantiert. Deshalb am Gerät mit Bildschirmaufnahme prüfen. Bei sichtbarem Versatz trotz korrekter DOM-Werte ist die Variante für diesen Fall nicht abgenommen.

### Interaktion, Fokus und Daten

- Auswahl und Vorschlag logisch von der gerade gemessenen Position trennen. `selectionchange`, erneutes Rendern und eine kurz fehlende Range dürfen keine alte Auswahl reaktivieren. Bei einer neuen Auswahl die vorige Aktion sofort ungültig machen. Beim Ziehen der Griffe keine Änderungen vornehmen und das native Menü nicht aktiv schließen.
- Die Aktion behält beim Antippen den Bezug zum Ausgangseditor. Nur auf der eigenen Schaltfläche den ungewollten Fokuswechsel verhindern. Primäre Aktivierung über `click` einschließlich Tastatur und assistiver Bedienung. Falls am Gerät ein Tap ohne `click` nachweisbar ist, die vorhandene Tap-Erkennung für kurze Gesten teilen und gegen doppelte Aktivierung absichern. `pointercancel`, Ziehen und langes Drücken dürfen nie übernehmen.
- Unmittelbar vor dem Einfügen den aktiven Editor, Dokumentstand, Bereich, exakten Text, zulässige Position und Kompositionszustand erneut prüfen. Eine reine Aktualisierung der ProseMirror-Auswahl von einer Inhaltsänderung unterscheiden. Bei nicht eindeutig passendem Ziel abbrechen. Nie ein gleichlautendes Datum an anderer Stelle suchen. Zwei gleiche Datumsangaben sind ein Pflichtfall.
- Genau eine bestätigte Änderung über den vorhandenen Editorpfad. Beschriftung erhalten, absolutes `diary-day:YYYY-MM-DD` speichern, Undo und Redo erhalten. Kein Schreiben bei bloßer Auswahl, Messung, Abbruch oder Scrollen. `insertDate` löst bisher nach der Annahme `scrollIntoView` aus. Auf Touch unnötige Sprünge durch diesen Aufruf und anschließendes Fokussieren im Zusammenspiel mit [visualFocus](../frontend/editor/visualFocus.ts) prüfen.
- Escape, Pfeiltasten, Tab und explizites Wiederöffnen erhalten. Verborgene Vorschläge dürfen keine Tasten abfangen. Zugängliche Aktionsnamen, sichtbarer Fokus, Kontraste und Erreichbarkeit mit VoiceOver, TalkBack und Hardwaretastatur prüfen. Die aktive Option nur bei inhaltlicher Änderung ansagen. Keine erneute Ansage bei jeder Positionsänderung.
- Beim Schließen, Sperren, Logout, Dokument- oder Moduswechsel alle Listener, Frames, Beobachter und Portal-Knoten entfernen und ausstehende Berechnungen entwerten. Kein Klartext in Messprotokollen, URLs, Persistenz oder an PHP. Keine Telemetrie und keine extern geladenen Assets.

## Umsetzung und Abnahme

### Reihenfolge für die nächste Bearbeitung

1. **Ist-Zustand sichern.** Den gemeldeten Fall mit einer langen, lokalen Testnotiz und langen Tagesnotizen reproduzieren. Jeweils dieselbe Datumsangabe am Anfang und weit unten verwenden. Den letzten Tap absichtlich an einer anderen Stelle setzen. Die zweite Angabe nativ markieren, sobald sie gut sichtbar ist. Vor jedem weiteren Scrollen den Bildschirm und die Geometrie prüfen.
2. **Ursache eingrenzen.** Nur in einer isolierten Testumgebung eine kurzlebige Messansicht für Zeit, Auswahlart, Zahl der Fragmente, Ankerbox, tatsächlich gerenderte Popupbox, Fenster- und Container-Scrollversatz, Viewport-Offsets, Größe, Maßstab, gewählte Seite und Ausblendgrund vorsehen. Keine Textinhalte, Datumswerte, Nutzerkennungen oder DOM-Dumps erfassen. Bei Geräteaufnahmen nur Testdaten verwenden.
3. **Geräteabnahme** mit den Szenarien unten durchführen. Messwerte, geprüfte Geräte und offene Grenzen in [VALIDATION.md](../VALIDATION.md) festhalten. Erst dann den offenen Punkt in [HANDOVER.md](../HANDOVER.md) schließen.

### Diagnose bei der Geräteprüfung

Die Tabelle beschreibt mögliche Messbefunde. Beobachtet wurde bisher die weit außerhalb des Bildes platzierte Aktion.

| Beobachtung bei sichtbarem Datum                     | Nächster Prüfschritt                                                                                                                                                                                                          |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kein Aktionsknoten                                   | Auswahldauer, Fokus, `readDate`, Quelltextzuordnung, Komposition und Verwerfungszustand untersuchen.                                                                                                                          |
| Knoten vorhanden, aber verborgen                     | Geometrie, Clipping und Ausblendgrund prüfen. Kontrollieren, ob ein späterer gültiger Frame die Anzeige wieder freigibt.                                                                                                      |
| Box liegt weit über dem sichtbaren Ausschnitt        | Vor dem Hochscrollen Differenz zwischen Soll- und Ist-Position messen. Mit Änderungen von `scrollY`, `visualViewport.offsetTop` und internem `scrollTop` vergleichen. Prüfen, ob ein alter Messwert erneut geschrieben wurde. |
| Box liegt im sichtbaren Bereich, Aktion ist verdeckt | DOM-Überlagerungen per Treffertest und native Überlagerungen am echten Gerät unterscheiden.                                                                                                                                   |
| Aktion sichtbar, Tap wirkungslos                     | Ereignisfolge, verlorene Auswahl und die Prüfung auf veralteten Dokumentstand nachverfolgen. Keine Sicherheitsprüfung pauschal entfernen.                                                                                     |

### Automatisierte Regressionstests

- **Reine Geometrie:** denselben Fall mit 410 und 413 px aus der Tabelle prüfen. Die Leiste darf beim Überschreiten der Bildschirmmitte nicht die Seite wechseln. Die Mausaktion muss um drei Pixel folgen. Zusätzlich horizontale Ränder, umgekehrte und mehrzeilige Auswahl, Nullbreiten-Caret, interne Scrollbereiche, Safe Area, Zoom, schmaler und niedriger Viewport sowie den Wechsel des Leistenrands abdecken.
- **Dokumentversatz:** identische sichtbare Ankergeometrie einmal bei `scrollY = 0` und einmal weit unten, etwa bei `scrollY = 1600`, simulieren. Gleiche sichtbare Position erwarten. Separat einen verschobenen und verkleinerten Visual Viewport mit unverändertem Layout testen. Eine neue Messung vor einer älteren asynchron abschließen lassen. Nur das jüngste Ergebnis darf sichtbar werden.
- **Browser:** in [tests/ui.spec.ts](../tests/ui.spec.ts) die Fälle `touch date selection` und `date suggestions sit near the mobile caret` erweitern. In Tagebuch und Notizen jeweils „Visuell“ und „MD bearbeiten“ für die dort angebotenen Vorschläge prüfen. Mit 320 und 390 px Breite, Querformat und Desktop testen. Bei einer Markierung die Richtung wechseln und den letzten Touch weit entfernt vom Anker setzen. Ein echtes Scrollen der Seite und eines inneren Editors getrennt auslösen.
- **Vor der Aktion messen:** vor jedem automatischen Klick, Tap oder Fokus die komplette Schaltfläche innerhalb des sichtbaren Ausschnitts nachweisen. Die Mitte muss per `elementFromPoint` das richtige Element oder ein Kind treffen. Anschließend anhand der gemessenen Bildschirmkoordinaten tippen, ohne dass ein Locator den Button vorher ins Bild scrollt. Im Test mit unverschobenem Viewport dafür `page.touchscreen.tap` verwenden. Vor und nach dem Öffnen die Scrollposition vergleichen.
- **Während der Bewegung:** je Frame Sollposition, tatsächliche Lage und gewählte Variante erfassen. Bei freiem Platz und unveränderter Seite muss die Bewegung der Auswahl mit höchstens einem Messframe Verzögerung folgen. Als Starttoleranz 2 CSS-Pixel nach dem Anwenden zulassen. Einen tatsächlich notwendigen Seitenwechsel separat prüfen. Keine alte Box am ursprünglichen Dokumentort, kein Springen zur Gegenseite in der Bildschirmmitte. Die Leiste muss währenddessen am gewählten sichtbaren Rand bleiben. Die Aktion bei vollständig herausgescrollter Auswahl ausblenden und beim Zurückscrollen wieder korrekt zeigen.
- **Funktion:** Datum, Wochentag, zwei gleiche Daten, Standard-Markdown, Codebeispiel, bereits verlinktes Datum, IME-Komposition, Escape, Tab, Klick, Tap, Undo, Redo und Reload. Die zweite von zwei identischen Angaben muss genau einmal verlinkt werden. Abbruch, Auswahlwechsel und Sperren während einer laufenden Messung dürfen keine Änderung hinterlassen. Die bisherigen Tests für Linkaktionen, Tabellen, Wikilinks, Folgetage und Fokuswiederherstellung beibehalten.

Nach Implementierung mit isolierten Daten starten und den vollständigen Prüfstand gemäß [VALIDATION.md](../VALIDATION.md) ergänzen.

```sh
COMPOSER_DISABLE_NETWORK=1 composer build
npm run lint
node --test tests/*.test.mjs
npx --no-install playwright test -g 'touch date selection|date suggestions sit near|mobile focus recovery|iOS viewport|quiet date hints|visual diary tools|calendar Markdown modes'
```

### Abnahme auf physischen Geräten

Chrome mit Touch-Emulation liefert keine verlässliche Aussage über das native Kopiermenü und die Bildschirmtastatur von iOS. Mindestens iPhone mit Safari und Android mit Chrome prüfen. Geräte-, Browser- und Tastaturversion sowie Hoch- oder Querformat pro Lauf festhalten. Bei Nutzung als installierte Web-App auch diesen Modus gesondert prüfen.

| Aufgabe                                                                                              | Bestanden, wenn …                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Weit unten markieren, Tastatur offen und geschlossen                                                 | Die Aktion ist sofort im sichtbaren Ausschnitt und ohne Hochscrollen bedienbar. Kopieren bleibt verfügbar.                                                                     |
| Auswahlgriffe in beide Richtungen verschieben, Datum über zwei Bildschirmzeilen                      | Die Aktion folgt der gültigen Auswahl. Text und Griffe bleiben erreichbar. Eine ungültige Auswahl bietet keine Verlinkung an.                                                  |
| Mit bestehender Auswahl langsam scrollen, schnell wischen und ausrollen lassen                       | Die Position stimmt unterwegs und am Ende. Bleibt die native Auswahl bestehen, kehrt die Aktion beim Zurückscrollen wieder. Löst das System die Auswahl auf, verschwindet sie. |
| Tastatur öffnen, schließen, Vorschlagszeile ändern, Browserleisten ein- und ausblenden, Gerät drehen | Keine abgetrennte Aktion über oder unter dem Bild, kein Überdecken durch die Tastatur. Sichtbare Bewegung anhand einer Aufnahme prüfen.                                        |
| Kopiermenü über und unter der Markierung, Datum nahe beiden Rändern                                  | Der erste gezielte Tap führt die Aktion einmal aus. Das Systemmenü verdeckt keine benötigte Schaltfläche. Eine Überdeckung als offenen Gerätefehler festhalten.                |
| Eingabe von „heute“, Datumsfragment und Wochentag, anschließend Wikilink und Folgetag                | Jeder angebotene Vorschlag folgt seinem Cursor. Keine konkurrierenden Oberflächen und kein Verlust der Eingabeposition.                                                        |
| Auswahl abbrechen, zu einer anderen Notiz wechseln, sperren, entsperren                              | Keine verwaisten Aktionen, Textänderungen, Scrollschleifen oder Wiederherstellung einer fremden Auswahl.                                                                       |

**Freigabekriterium:** Jeder reproduzierbare Fall, in dem eine Person bei sichtbarer Auswahl das Popup erst suchen, die Seite nachscrollen oder das Kopiermenü wegdrücken muss, bleibt ein offener Fehler.
