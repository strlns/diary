# Handbuch

## Sprache

diary startet auf Englisch. Meldet der Browser eine andere Hauptsprache,
erscheint beim ersten Besuch „Choose language“. Wähle direkt „Deutsch“
oder „English“. Du kannst auch gleich mit der Anmeldung auf Englisch fortfahren.

Auf den Anmelde- und Entsperrseiten sowie unter „Profile and colors“
(„Profil und Farben“) wechselst du die Sprache jederzeit. Die Auswahl
gilt sofort für diesen Browser, auch wenn du die übrigen Profiländerungen
abbrichst. Bei gesperrtem Browserspeicher gilt sie nur für den aktuellen Aufruf.

Beim Anlegen eines Tresors erhalten die vorgegebenen Felder Namen in der
gewählten Sprache. Ein späterer Wechsel lässt Feldnamen, Texte und Linkziele
unverändert. Im englischen Editor kannst du zum Beispiel `tomorrow` oder
`Monday` verwenden. Ausgeschriebene Daten in Listen behalten das Format
ihrer Vorlage.

## Profil und Farben

Öffne das Profil am Willkommensbild über den Stift oder in der App über
dein Profilbild. Auf Touchscreens ist der Stift immer sichtbar. Zur Wahl
stehen acht Motive, ein eigenes Bild, eine Farbe mit automatischer Schattierung
und ein eigener Verlauf. Unter „Verlauf“ kannst du zwei Farben auswählen,
sie tauschen und die Richtung einstellen. Der Balken zeigt die Vorschau.
Bei Verläufen schlägt der Browser anhand der Startfarbe ein Farbschema vor.
Über „…“ erscheinen fünf weitere Paletten. Eine manuelle Auswahl bleibt
bei einem Bildwechsel erhalten.

Unter „Lesen und Schreiben“ wählst du die Schrift für Einträge und Notizen.
Ohne gespeicherte Auswahl verwendet diary Atkinson Hyperlegible. Daneben
stehen DM Sans, Nunito, Source Serif 4, Lora, Alegreya, EB Garamond, Bitter,
Literata, IBM Plex Mono und die Handschrift Caveat zur Wahl. Unter „Schrift für den
Markdown-Editor“ wählst du die Monospace-Schrift für den Markdown-Quelltext
in Tagesnotizen und Notizen. Standard ist IBM Plex Mono.
Für „App-Überschriften“ und „Überschriften im Text“ kannst du die Schrift
getrennt auswählen. Voreingestellt sind Source Serif 4 für die App und
Space Grotesk für den Text. „Abstand darunter“ gibt es in drei Stufen
(Klein, Mittel, Groß). Mittel entspricht dem bisherigen Abstand.
Die Einstellung gilt für alle sechs Überschriftenebenen in Notizen und
Tagebucheinträgen beim visuellen Schreiben und Lesen. Sie ändert weder
den gespeicherten Text noch den Export.

Fettschrift hat zunächst
die Farbe des umgebenden Texts. Mit „Fettschrift in Akzentfarbe“ verwendet
sie die Akzentfarbe des aktuellen Farbschemas. Linkfarben und Markdown-Quelltext
bleiben unverändert. Diese Einstellungen findest du auch am Zahnrad im
visuellen Editor. Alle Schriften werden lokal geladen.
Erst „Speichern“ übernimmt die Änderungen.

**Das Willkommensbild ist außerhalb des Tresors sichtbar.** Wähle dafür
ein unempfindliches Bild. Der Browser verkleinert ein JPEG oder PNG (bis
16 MiB, 32 Megapixel) auf höchstens 1200 Pixel Kantenlänge und kodiert es
als JPEG neu. Der Server speichert diese Kopie unverschlüsselt im Konto.
Speicherst du ein Motiv, eine Farbe oder einen Verlauf, wird das eigene Bild
aus dem aktiven Profil entfernt. Das .diary-Backup enthält ausschließlich den Tresor
und dessen Anhänge. Das Serverbackup umfasst auch die Profile.

## Bedienung

Ohne Direktlink öffnen sich die heutigen Tagesnotizen. Sperrst du den Tresor oder sperrt er sich automatisch,
kehrst du nach dem Entsperren im selben Tab zur letzten Ansicht zurück.
Das gilt auch für den gewählten Tag, die geöffnete Notiz und den
Editor-Modus. Der Leseschutz älterer Einträge hat Vorrang. Fehlt die
Notiz inzwischen, öffnet sich die normale Notizansicht. Der Editor-Modus bleibt nur bis zum Neuladen oder Abmelden im Tab.
Die Adresse enthält nach dem `#` die Ansicht und ggf. eine Notiz-UUID oder
Jahr und Tag im Jahr (`#/tagebuch/2024-060` für den 29. Februar).
Diese Angaben können im Browserverlauf bleiben.

Das Symbol neben den Tagespfeilen vergrößert die Schreibfläche.
Bei Notizen blendet das Symbol neben dem Titel die Liste aus oder wieder ein.
Eine neue leere Notiz öffnet sich am Desktop nach dem Speichern in der Großansicht.
Am Desktop kannst du die Breite von Kalender und Notizliste sowie die Höhe
von Tagesnotizen und Notizen getrennt einstellen. Ziehe am jeweiligen Griff
oder nutze die Pfeiltasten. Doppelklick oder Enter setzt die Größe zurück.
Der Browser speichert nur die Maße lokal für alle Konten auf diesem Gerät.

Lange Notizen scrollst du direkt im Textbereich. Ist der Editor höher als
das Fenster, bleibt die Werkzeugleiste beim Scrollen am oberen Fensterrand
sichtbar, bis du das Ende des Editors erreichst.

- Im „Tagebuch“ blätterst du mit den Pfeilen am Tagesformular von Tag zu Tag.
  Ab 1000 Pixeln Fensterbreite öffnet das Buchsymbol den „Blättermodus“
  mit dem gewählten Tag und dem Folgetag nebeneinander. Die Pfeile blättern
  um zwei Tage. Über das Buchsymbol oder beim Verkleinern des Fensters kommst
  du zur Einzelansicht des gewählten Tags zurück.
  Im kleinen Monatskalender bleibt beim Blättern der ausgewählte Tag erhalten.
  Der Strich unter der Tageszahl markiert heute, die ausgefüllte Kachel die Auswahl.
  „Kalenderzeichen“ erklärt die eigenen Symbole.
- Unter „Kalender“ kannst du den Monat, eine Woche oder eine Liste der Tage
  mit Einträgen ansehen. Die Ansicht bleibt beim Modulwechsel bis zum Sperren oder Neuladen erhalten.
  Mit „Vorschau“ blendest du in „Monat“ die Kacheltexte ein oder aus.
  Auf schmalen Bildschirmen sind sie anfangs ausgeblendet. Der Browser
  merkt sich die Einstellung. Das Notizsymbol neben einem Titel kennzeichnet
  einen Verweis. Ein Klick in die Kachel wählt den Tag aus.
  Wähle einen Tag für die Vorschau und wechsle mit
  „Im Tagebuch öffnen“ direkt zum Tagesformular.
- „Bilder“ zeigt bis zu 20 Anhänge pro Seite mit Links zu ihren Fundstellen.
  Hier und in „Lesen“ öffnest du ein Bild per Klick, Eingabe- oder Leertaste
  in Großansicht. Escape oder das Kreuz schließt die Ansicht.
- Unter „Felder“ die sechs Startfelder anpassen, sortieren, ergänzen oder
  archivieren. „Falls leer“ zeigt bei offenen Ja/Nein-Fragen das gewählte Zeichen standardmäßig bis einschließlich gestern. Mit „Symbol auch heute und an zukünftigen Tagen anzeigen“ erweiterst du die Anzeige je Feld. Diese Auswahl benötigt Tresorschema 8. Es wird keine Antwort angelegt. Unter „Alle Emojis“ stehen die lokalen Unicode-18-Daten mit Suche und Kategorien bereit. Die Darstellung hängt von den installierten Schriften ab.
  Unter „SVG-Symbole“ findest du außerdem 136 durchsuchbare, zweifarbige Symbole.
  Nach der Auswahl kannst du Kontur und Hintergrund für dieses Symbol ändern
  und auf die Motivfarben zurücksetzen. Eigene Farben benötigen Tresorschema 9.
  Ältere App-Versionen können Tresore mit diesen Feldsymbolen oder dem neueren
  Schema nicht öffnen. „Offen“ entfernt die Antwort, „Nein“ ist eine eigene Antwort.
  Zeichen drücken die eigene Konfiguration aus. Es gibt keine Gesundheitswertung.
  Archivierte Antworten bleiben am ursprünglichen Tag sichtbar. Umbenennen und
  Symboländerungen gelten rückwirkend. Für Typwechsel ein neues Feld anlegen.
- „Notizen“ durchsucht Titel und Inhalte lokal. Beim Anlegen und Umbenennen
  lässt sich ein bestehender oder ein neuer Ordner auswählen. Notizlinks
  behalten ihr Ziel bei einer Umbenennung. Rückverweise zeigen in Notizen,
  Tagesnotizen und Kalenderdetails die verlinkenden Notizen und Tage. Die Ordnerauswahl kann auch gezielt Notizen ohne Ordner anzeigen.
  Die Auswahl eines Treffers behält die Filter bei. Rohes HTML erscheint als
  Text, externe Bilder als Beschreibung.
  Externe HTTP(S)-Links werden erst beim Anklicken geöffnet.
- Unter „Markdown importieren“ kannst du mehrere UTF-8-Dateien bis je 4 MiB
  auswählen. Der aktuelle Ordner ist vorausgewählt. Du kannst einen anderen
  Ordner wählen oder einen neuen anlegen. Die Dateinamen ohne Endung werden
  zu Notiztiteln. Titel, die unabhängig von Groß- und Kleinschreibung schon
  vorhanden sind, werden übersprungen. Die Ergebnisliste zeigt jede Datei
  und bei übersprungenen Dateien den Grund. Bei einer einzelnen Datei kannst
  du den Titel vor dem Speichern bearbeiten.
- Über „HTML“ im Notizregister wählst du **eine lokale HTML-Datei** aus
  (UTF-8, `.html` oder `.htm`, höchstens 1 MiB). Du kannst eine Rezeptseite
  im Browser als HTML speichern und dann diese Datei auswählen. Die Datei
  bleibt auf deinem Gerät. diary öffnet keine Webseiten oder Begleitdateien.
- Enthält die Seite Rezeptdaten im Format JSON-LD, bietet diary die
  Zutaten und die Zubereitung an. Bei mehreren Rezepten wählst du eines aus.
  Alternativ kannst du den Seitentext prüfen. Er kann Menüs und versteckte
  Texte enthalten. Kontrolliere Mengen, Schritte und Tabellen. Bilder und
  Linkziele werden ausgelassen. Dynamisch geladener Inhalt kann fehlen.
- Korrigiere Titel, Ordner und Markdown im Dialog. Auf kleinen Bildschirmen
  öffnet „MD bearbeiten“ den Text. Nach Textänderungen „Vorschau aktualisieren“
  wählen. Links und Bilder kannst du nach dem Import im Editor ergänzen.
  Erst „Als neue Notiz anlegen“ speichert und synchronisiert die Notiz
  verschlüsselt. Abbrechen, Sperren oder Neuladen verwirft die Vorschau.
  Bei zu großen oder zu komplexen Seiten kannst du stattdessen den gewünschten
  Ausschnitt kopieren und in „Visuell“ einfügen.
- Der Markdown-Download der aktuellen Notiz enthält **Klartext**. Für den
  kompletten Tresor „Sicherung“ verwenden.
- Außerhalb von Eingabefeldern wechseln ← und → den Tag, mit Umschalt den
  Monat. ↑ und ↓ springen um eine Woche. H springt zu heute. Strg+K bzw. ⌘K öffnet die Notizsuche.
- „Sperren“ benachrichtigt andere aktive Tabs derselben Origin. Nach 60 Minuten Inaktivität sperrt sich der jeweilige Tab automatisch. „Abmelden“ beendet zusätzlich
  die Serversitzung. Auf geteilten Rechnern alle entsperrten Tabs schließen.
- Der gesperrte Tab prüft die Sitzung beim Zurückkehren und zum erwarteten
  Ablaufzeitpunkt. Ist sie abgelaufen, melde dich zuerst an und entsperre
  dann den Tresor einmal.

Die Notizliste lässt sich nach Name, Ordner, Erstellung oder letzter Änderung sortieren. Angeheftete Notizen stehen zuerst. Die Liste zeigt das zur Sortierung passende Datum, bei Name und Ordner die letzte Änderung. Unter dem Notizinhalt stehen beide Zeitpunkte. Bei älteren Notizen setzt die einmalige Migration auf Schema 10 das Erstelldatum auf den Migrationszeitpunkt. Die letzte Änderung wird ab der nächsten Bearbeitung erfasst. Wenn dafür vorerst kein Speicherplatz verfügbar ist, bleiben fehlende Daten als unbekannt sichtbar. Ein Klick auf den Titel öffnet ihn zum Bearbeiten. Enter oder ein Klick außerhalb speichert, Escape verwirft die Änderung. Beim Anlegen einer Notiz ist der gefilterte Ordner oder der zuletzt gewählte Notizordner dieser Ansicht voreingestellt.
Wähle einen Ordner im Filter, um ihn über
das Stiftsymbol umzubenennen. Alle darin enthaltenen Notizen ziehen gemeinsam
um. Ein Ordner „Archiv“ kann wie jeder Ordner gezielt angezeigt werden.
Ein Pfad wie `Archiv/2026/Reisen` legt Unterordner an. Der Filter zeigt
auch die darunterliegenden Notizen. Beim Umbenennen zieht der gesamte
Teilbaum mit. Die Reißzwecke neben dem Ordnerfilter oder dem Notiztitel
heftet einen Eintrag oben in der jeweiligen Liste an. Die erste solche
Änderung aktiviert Schema 6 im Tresor. Ältere App-Versionen können diese
Dateien anschließend nicht mehr öffnen.

### Schreiben in Notizen

Das Zahnrad öffnet in allen drei Ansichten die Editor-Einstellungen.
Das Fragezeichen rechts an der Werkzeugleiste öffnet die Schreibhilfe.
Beim ersten Einfügen in „Visuell“ wählst du mit oder ohne Formatierung.
Die Wahl lässt sich am Zahnrad und im Profil ändern. Im eingefügten Klartext trennt ein Zeilenwechsel zwei Zeilen, eine Leerzeile zwei Absätze. Markdown, Codeblöcke
und Tabellenzellen übernehmen Klartext.

Notizen und Tagesnotizen starten in „Visuell“. Unter **Profil und Farben**
kannst du „Markdown“ als Standardeditor auswählen. Der Standard steht
jeweils links, „Lesen“ rechts. Tagebucheinträge, die älter als zwei
Kalendertage sind, öffnen sich standardmäßig schreibgeschützt. Deaktiviere
die Option im Profil, wenn du einen älteren Eintrag bearbeiten möchtest.
Die App merkt sich die zuletzt bearbeitete Notiz-ID im verschlüsselten
Tresor (Schema 7). Vorherige App-Versionen können diesen Stand nicht mehr öffnen.
„Visuell“ (Beta) zeigt Notizen in einer durchgehenden Schreibfläche.
Die Tagesnotizen im Tagebuch bieten ebenfalls „Lesen“, „MD bearbeiten“
und „Visuell“. Beim Wechsel zwischen „Visuell“ und „MD bearbeiten“ erhält
die neue Schreibfläche den Fokus. Die App speichert weiterhin Markdown im
vorhandenen Eintrag.
Auf dem Handy klappt die Liste nach der Auswahl ein. Mit „Liste“ oder
Strg/⌘ + K kommst du zurück zur Suche.

Nach einem Link von einer Notiz oder einem Tagesdetail zu einem anderen
Eintrag führt **Zurück** zur vorherigen Ansicht. Nach einem Sprung von
einer Notiz ins Tagebuch öffnet sich wieder dieselbe Notiz im vorherigen
Modus. Über Zurück und Vorwärts im Browser kannst du auch zwischen
den geöffneten Modulen wechseln. Der Verlauf gilt für den aktuell
entsperrten Tresor.

Tab fügt standardmäßig einen Tabulator am Cursor ein. Über die
Editor-Einstellungen neben der Hilfe kannst du für dein Konto stattdessen
die ganze Zeile einrücken lassen. Die Wahl liegt im Profil und gilt auch
auf anderen Geräten nach dem erneuten Laden.

- Markiere mindestens drei Markdown-Zeilen und wähle „Auswahl verschieben“.
  Wähle eine vorhandene Zielnotiz, um den Text am Ende als eigenen Absatz
  anzufügen. Für eine neue Notiz gibst du direkt Titel und Ordner an.
  Der bisherige Ordner ist vorausgewählt.
  „Link zur Zielnotiz hinterlassen“ ist standardmäßig aus. Aktivierst du
  die Option, ersetzt ein stabiler Notizlink die Auswahl in der Ausgangsnotiz.
  Erst beim Speichern verschiebt die App die genaue Auswahl. Der Vorgang
  nutzt keine Zwischenablage. Abbrechen erhält die Markierung im Editor.
- Im Tagebuch und in Notizen öffnet das Linksymbol die Linkauswahl.
  Suche nach dem Titel oder wähle einen Ordner und dann die gewünschte Notiz.
  Mit „Neue Notiz“ übernimmst du den Suchtext oder die Markierung als Titel.
  Ergänze bei Bedarf Ordner und Inhalt. „Anlegen und verlinken“ fügt den
  Link an der Schreibposition ein oder ersetzt die Markierung. Rückgängig
  entfernt den eingefügten Link und behält die angelegte Notiz.
  Im Markdown-Editor für Notizen kannst du auch `[[` und den Titelanfang tippen.
  Neue Notizlinks speichern die Ziel-ID als `[[…]]`. Die Vorschau zeigt den aktuellen Titel.
  Setze den Cursor in einen Link und öffne die Auswahl erneut, um den Titel zu
  aktualisieren oder das Ziel zu wechseln. Alte `[[Titel]]` bleiben lesbar.
- In „Visuell“ beginnt Enter im Fließtext einen neuen Absatz. Umschalt+Enter
  fügt einen Zeilenumbruch im Absatz ein.
  Das Menü „Absatzformat“ zeigt den aktuellen Absatztyp an. Für eine Überschrift
  über bestehendem Text kannst du ganz am Absatzanfang einen Zeilenumbruch
  einfügen, mit dem Cursor in die leere erste Zeile zurückgehen und eine
  Überschrift wählen. Der folgende Text bleibt ein eigener Absatz. Das gilt
  nur für normalen Fließtext außerhalb von Listen und Zitaten.
- Klicke oder tippe in „Visuell“ auf einen Link, um **Link öffnen** oder **Link bearbeiten** auszuwählen.
- Bei einem markierten Datum bietet „Visuell“ direkt „Mit Tagebuch verlinken“ an. Bei Touch- oder Stiftauswahl erscheint eine Leiste oben oder unten im sichtbaren Bereich. Sie weicht der Markierung aus. Mit dem Kreuz lässt sie sich schließen. Scrollst du die Markierung aus dem Bild, verschwindet auch die Leiste. Beim Schreiben folgen die Vorschläge dem Cursor. Bestätigte Datumsvorschläge verlinken auf den passenden Tag im Tagebuch.
  Das Ziel enthält immer das Jahr, auch wenn der sichtbare Text es auslässt.
  Markiere ein Datum, um es beim Verlinken zu übernehmen. Ohne Bestätigung
  bleibt der eingegebene Text unverändert.
- Auch `heute`, `gestern`, `morgen` und `übermorgen` zeigen Vorschläge.
  Bei ausgeschriebenen Wochentagen im Fließtext steht der letzte Termin
  vor dem kommenden. Eingaben mit `@` bleiben normaler Text.
- Im Markdown-Editor und unter „Visuell“ zeigt `24.12.` zuerst das Datum
  mit Jahreszahl und danach eine Variante mit Wochentag. `1.1` bleibt
  ohne Vorschlag. Bei einem vorangehenden Datum auf derselben Listenebene
  oder in derselben Tabellenspalte übernimmt der Vorschlag dessen Format.
- Schon bei `Montag` oder `Mo,` erscheint der nächste passende Wochentag
  nach dem vorherigen Datum, wenn es einen solchen Bezugspunkt gibt. Bei `Montag, 21.`
  oder `Mo, 21.` zählt das nächstgelegene passende Datum.
  In Listen und Tabellen dient das vorherige Datum auf derselben Ebene bzw.
  in derselben Spalte als Bezugspunkt. Nach dem 20. genügt dort auch `21.`.
  Tab oder ein Tipp übernimmt die Auswahl, die Pfeiltasten wechseln sie.
  Esc schließt die Liste und gibt Tab wieder frei. Pfeil runter zeigt die
  Liste am passenden Datum erneut. Im visuellen Editor lässt sich Text mit
  Kalenderlinks direkt weiterbearbeiten. In „Lesen“ öffnet der Link den Tag.
- Eine Liste mit MO, MI, FR schlägt wieder MO vor. Auch wiederholte
  Wochenmuster werden auf derselben Listenebene erkannt. Tab übernimmt den
  Vorschlag. Enter lässt ihn aus.
- Markiere 2 bis 366 Zeilen mit aufsteigenden Daten für „Zeitraum kopieren“.
  Die Kopie enthält die vollständigen Zeilen. „Gleiche Wochentage“ setzt
  um ganze Wochen fort, „Täglich fortsetzen“ ab dem nächsten Tag ohne Lücken.
  Ein eigenes Startdatum erhält die Abstände. Nach normalem Einfügen passt
  „Eingefügte Daten anpassen“ nur den eingefügten Block an. Prüfe die Vorschau,
  besonders bei fehlendem Jahr. Die Erkennung beschränkt sich auf deutsche
  Daten mit Punkten oder ISO-Daten am Zeilen- bzw. Listeneintragsanfang
  oder in einer einzelnen Tabellenspalte, bis 64.000 Zeichen.
- Über das Kalendersymbol kannst du ein Datum oder alle Tage eines Zeitraums
  mit „Mit Tagebuch verlinken“ einfügen. In „Lesen“ öffnet ein Klick den
  jeweiligen Kalendertag, auch wenn er noch leer ist. Über „Notizen“ kommst
  du zur Ausgangsnotiz zurück. Alternativ tippe `[[gestern`, `[[21.12.`
  (laufendes Jahr) oder `[[2026-12-21` und bestätige den Vorschlag „Tagebuch“.
  Das Ziel bleibt fest. Eigene Linktexte sind möglich, etwa
  `[Ausflug](diary-day:2026-12-24)`. Ohne Häkchen bleiben Daten normaler Text.
- Kalendersymbol → „Zeitraum“ legt eine Tabelle mit Datum und Notiz an.
  Anfang und Ende zählen mit, maximal 366 Tage. In einer leeren Tabellenzelle
  füllt „Spalte füllen“ die Spalte nach unten und hängt bei Bedarf Zeilen an.
  Belegte Zellen führen zum Abbruch. Strg/⌘ + Z nimmt die gesamte Änderung zurück.
- Nach `- Mi, 23.12.: Suppe` erzeugt Enter einen neuen Listenpunkt.
  Tab oder ein Tipp auf den Vorschlag ergänzt `Do, 24.12.: `. Schreib direkt
  weiter, um das Datum wegzulassen. Ohne Jahreszahl wird das nächstgelegene
  passende Datum angenommen. Bei Schaltjahren am besten das Jahr angeben.
- Enter führt auch nummerierte Listen, Aufgaben und Zitate fort. Ein weiterer
  Druck auf Enter beendet den leeren Punkt. Bei leeren Listenpunkten oder markierten
  Zeilen ändern Tab und Umschalt+Tab die Einrückung. Folgetage beziehen sich auf die jeweilige Listenebene.
  Bei offenem Datumsvorschlag mit „Einrücken“ oder Strg/⌘ + ] einen
  Unterpunkt beginnen. Enter auf einem leeren Unterpunkt führt eine Ebene
  zurück. Esc gefolgt von Tab verlässt den Editor.
- Die Werkzeugleiste lässt sich auf dem Handy seitlich scrollen. In Tabellen
  mit führenden `|` wechseln Tab und Umschalt+Tab die Zelle. Du kannst die
  Tabelle ausrichten und Zeilen oder Spalten ergänzen. Auch hier funktioniert
  die Datumsauswahl.
- ⌘B und ⌘I formatieren Text. ⌘Z und ⇧⌘Z machen Änderungen rückgängig und
  wiederholen sie. Unter Windows verwende Strg+B, Strg+I, Strg+Z und Strg+Y.
  Der Verlauf bleibt beim Wechsel zwischen Markdown und Lesen erhalten.
  Er liegt nur im offenen Editor und endet etwa beim Wechsel der Notiz,
  Sperren oder Neuladen.

### Tabellen direkt bearbeiten

Wähle in „Visuell“ eine Zelle direkt aus. In „Lesen“ wählst du **Tabelle bearbeiten**. In „Visuell“ öffnet **Tabelle einfügen** zusätzlich eine neue Tabelle unter dem aktuellen Absatz. Klicke oder tippe
in eine Zelle. Mit Tab und Umschalt+Tab wechselst du zwischen Zellen. Mit Esc oder einem Klick außerhalb verlässt du die Tabelle. „+ Zeile“ fügt unterhalb der aktuellen Zeile
eine neue ein, „+ Spalte“ rechts daneben. Zum Löschen ist eine Bestätigung
nötig. Die Ausrichtung gilt für die gesamte Spalte. Unter einem erkannten
Datum erscheint der Folgetag als Vorschlag in der Werkzeugleiste.

Die App speichert laufend. Der Papierkorb löscht die ganze Tabelle nach
Bestätigung. Die Pfeile in der Tabelle nehmen einzelne Schritte zurück oder
wiederholen sie. Nach dem Verlassen kannst du auch das Löschen mit Strg/⌘ + Z
in „Visuell“ oder „MD bearbeiten“ rückgängig machen.

Der Editor unterstützt rechteckige Tabellen mit führenden `|`, Kopfzeile und
mindestens einer Datenzeile. Eine leere Kopfzeile bleibt beim Lesen verborgen.
Über das Kopfzeilensymbol kannst du sie füllen oder nach Bestätigung leeren.

In einfachen Zellen kannst du Text fett, kursiv, durchgestrichen oder als
Inline-Code formatieren. Strg/⌘ + B und Strg/⌘ + I funktionieren auch hier.
Für einen einzelnen Listenpunkt oder ein Zitat verwendet diary eine Erweiterung
am Anfang der Tabellenzelle. Beispiele sind `:diary-ul: Milch`, `:diary-ol: Rühren`
und `:diary-quote: Guten Morgen`. Andere Markdown-Viewer zeigen diese Präfixe als
Text an. In Inline-Code und außerhalb von Tabellen bleiben sie normaler Text.

Mit dem Linksymbol oder Strg/⌘ + K verlinkst du markierten Klartext. Im
Linkdialog kannst du den Text behalten oder den Notiztitel übernehmen.
Zum Ändern setzt du den Cursor in den Link. Gestrichelte Zellen sind vor
direkter Texteingabe geschützt. Für komplexe Formatierungen nutze
„MD bearbeiten“. Beim Einfügen in Zellen übernimmt die App nur Klartext.

In einer leeren Zelle fügt das Bildsymbol ein verschlüsseltes Bild ein.
Das gilt auch in den Tagesnotizen. Während der Verarbeitung siehst du einen
Platzhalter. Lass die Tabelle bis zum Einfügen geöffnet. Über das Symbol
am Bild änderst du Alternativtext und Anzeigegröße. Tabellenbilder sind
auf 144 × 144 Pixel begrenzt. Auf schmalen Bildschirmen können sie kleiner
erscheinen. Für Bild und Text in derselben Zelle nutze „MD bearbeiten“.

Der visuelle Editor und die Tabellen teilen sich ein Modul, das beim ersten
visuellen Bearbeiten geladen wird. Fehlt es etwa offline,
bleibt der Quelltext nutzbar. Es gibt keine Änderung am Backupformat.

### Bilder in Notizen

Mit „Bild einfügen“ den Systemdialog öffnen. Je nach Gerät bietet dieser auch
die Kamera an. Am Desktop ein Bild an die gewünschte Stelle im Markdown ziehen.
In der Leseansicht fügt die App es am Ende ein und öffnet den Editor. Jeweils ein
JPEG oder PNG bis 16 MiB, 32 Megapixel und 16.384 Pixel Kantenlänge auswählen.
Der Browser kodiert das Bild ohne die ursprünglichen Metadaten neu und
verkleinert es auf höchstens 2048 Pixel Kantenlänge. Die Originaldatei selbst
wird nicht gesichert. Beim Einfügen trägt der Editor beide Anzeigemaße ins
Markdown ein, zum Beispiel `![Bild](diary-image:UUID){width=900 height=600}`.
Die längere Seite erhält höchstens 900 Pixel, in Tabellen 144. Kleinere Bilder
bleiben in ihrer Größe. So kann die App vor dem Laden den passenden Platz
freihalten. Ersetze „Bild“ durch eine Beschreibung. Der Markdown-Export
enthält nur den Verweis mit den Anzeigemaßen.

Im visuellen Editor bleiben verschlüsselte Bilder im Absatz. Text vor und nach einem Bild lässt sich direkt bearbeiten. Das Symbol am Bild öffnet Alternativtext und Anzeigegröße. Am Desktop kannst du die Breite außerhalb von Tabellen an der unteren rechten Ecke ziehen. Im Markdown bestimmst du sie beispielsweise mit `![Bild](diary-image:UUID){width=320}`.
Auch `{height=180}` und `{width=320 height=180}` sind möglich. Beide Maße
zusammen geben den Rahmen vor. Das Seitenverhältnis bleibt erhalten, die
verfügbare Breite begrenzt die Anzeige. Erlaubt sind ganze Pixelwerte von
1 bis 4096. Diese Erweiterung ändert weder Bilddatei noch Anhangs-ID.
Der Ziehgriff speichert beide Anzeigemaße, damit der Platzhalter denselben
Rahmen wie das geladene Bild belegt. Bei älteren Verweisen mit nur einem
Maß steht das Seitenverhältnis erst nach dem Laden fest.
Die Schreibhilfe am Fragezeichen enthält eine Kurzreferenz und einen Link
zur ausführlichen Anleitung im neuen Tab.

Beim Entsperren werden keine Bildanhänge abgerufen. Vorschau und Backup
laden die benötigten Bilder bei Bedarf. Neu eingefügte Bilder sind bereits
vor dem Upload lokal sichtbar und werden mit dem Entwurf verschlüsselt
gesichert. Für ältere Bilder braucht die Vorschau eine Verbindung. Fehlt
ein Bild, erscheint ein Platzhalter. Ein unvollständiges Backup lädt die App
nicht herunter. Das gilt auch für die Sicherung vor einem Restore.
Pro Konto gelten 128 MiB und 1024 Dateien, pro verschlüsseltem Bild 4 MiB.

### Bilder entfernen

Solange der Editor geöffnet ist, lässt sich ein gelöschter Bildverweis mit
Undo wiederherstellen. Der nächste reguläre Start aus dem synchronisierten
Tresor prüft die Bild-IDs in allen Notizen und weiteren Textfeldern. Auch
eine kopierte ID genügt, damit das Bild erhalten bleibt. Beim Öffnen eines
lokalen Entwurfs und beim Import findet diese Prüfung nicht statt.
Bei längeren Prüfungen zeigt eine einklappbare Meldung den Fortschritt.
„Abbrechen“ oder eine Änderung am Tresor beendet die laufende Prüfung ohne
Teilergebnis. Beim nächsten regulären Entsperren beginnt sie von vorn.

Nicht mehr verwendete Bilder entfernt die App aus dem Bildkatalog. **Danach
sind sie auch in neuen .diary-Backups nicht mehr enthalten.** Bei Bedarf vor
dem Sperren ein Backup exportieren. Die 30 Tage auf dem Server sind eine
Sicherheitsfrist für verschlüsselte Dateien, kein Papierkorb mit Schlüsseln.
Erst der bestätigte Katalogwechsel startet die Frist für entfernte Bilder.
Bei Uploads ohne nachfolgende Bestätigung zählt der Uploadzeitpunkt.
Ein Restore stellt die Bilder vor der neuen Tresorversion bereit.

Nach erfolgreichem Speichern räumt PHP bis zu fünf fällige Dateien dieses
Kontos auf. Ein optionaler CLI-Lauf prüft alle fälligen Bilder. Für ältere
Offline-Entwürfe können Bilder fehlen, wenn sie auf einem anderen Gerät
entfernt wurden und die Frist abgelaufen ist.
Siehe [Server warten](#server-warten).

## Speichern und Wiederherstellen

„Änderungen offen“ bedeutet, dass der letzte Stand möglicherweise nur im
Arbeitsspeicher liegt. Nach etwa 250 ms exportiert der Browser SQLite und
schreibt einen verschlüsselten Stand in IndexedDB. „Lokal verschlüsselt“
bestätigt diesen Schritt. Nach zwei Sekunden Schreibpause fordert die App den Upload an. Bei fortlaufender
Eingabe geschieht das spätestens nach zehn Sekunden, sofern der Browser die
Timer ausführt. Ein laufender Upload oder die lokale Verschlüsselung kann den
Start verzögern. Beim Wechsel in den Hintergrund versucht die App sofort zu speichern.
„Synchronisiert“ erscheint nach Bestätigung der aktuellen Änderung durch den
Server. Sperren und Abmelden warten auf ausstehende Arbeiten. Beim Verlassen
der Seite kann der Browser laufende Arbeiten abbrechen. Auch lokaler Speicher
kann gesperrt oder gelöscht werden.

Bei einem Fehler zuerst den lokalen Stand über „Backup exportieren“ sichern.
Auch wenn der Server den Upload mit HTTP 413 abweist, wird das verschlüsselte
Backup direkt im Browser erzeugt. Ab 90 % belegten SQLite-Seiten erscheint
ein Hinweis. Freie Seiten innerhalb der Datei zählen dabei als verfügbar.
Wenn SQLite bei 8192 Seiten (32 MiB) keinen Platz
mehr findet, enthält der Export den letzten gültigen Stand einschließlich
lokaler, noch nicht hochgeladener Änderungen. Eine ausdrücklich abgewiesene
Eingabe fehlt darin. Abgewiesene Tages- und Notiztexte kannst du bis zum
Sperren aus dem eingeblendeten Textfeld kopieren. Eine weitere abgewiesene
Eingabe ersetzt den Text im Feld. Bei vollem Tresor vor dem Löschen von Notizen den Download prüfen.
Gelöschte Daten geben Platz innerhalb von SQLite frei. Die Datei selbst kann groß bleiben.

Nach Neuladen und Anmeldung ist eine lokale Sicherung am Zeitstempel wählbar.
Dazu denselben Browser, dasselbe Profil, dieselbe Origin (inklusive Port) und
dasselbe Konto verwenden. Ein Serverkontakt ist zum Anmelden und Öffnen nötig.
Erkennt die App beim nächsten Serverkontakt eine abgelaufene Sitzung,
kehrt sie zur Anmeldung zurück. Bei offenem Tresor sichert sie zuerst
ausstehende Änderungen. Schlägt das fehl, den Tab geöffnet lassen. Ein anderer Tab kann noch aktiv sein.

Bei einem Versionskonflikt zuerst das lokale Backup herunterladen, dann
„Serverstand laden“ wählen, bestätigen und den Serverstand entsperren. Es gibt
keine automatische Zusammenführung. Benötigte Notizen vor dem Wechsel als
Markdown exportieren, einzelne Tageswerte manuell übertragen. Veraltete lokale
Sicherungen erst nach Prüfung löschen. Bei einer fehlenden Upload-Antwort
akzeptiert der Client einen später gemeldeten Konflikt nur dann als Erfolg,
wenn die Bytes auf dem Server mit dem gesendeten Stand übereinstimmen.

Regelmäßig unter „Sicherung“ ein vollständiges verschlüsseltes Backup
herunterladen. Bei einem Konto ohne Tresor auf „Tresor anlegen“ direkt
„Backup importieren“ wählen, die .diary-Datei auswählen, ihr Passwort eingeben
und nach der Prüfung bestätigen. Das Backup-Passwort bleibt das Tresor-Passwort.
Warte auf „Synchronisiert“, bevor du den Tab schließt.

Für einen bestehenden Tresor unter „Sicherung“ die Datei wählen und das Passwort
**dieser Datei** eingeben. Nach Prüfung von Authentizität, Schema und
SQLite-Integrität das Ersetzen bestätigen. Die App startet dann
einen Download des alten Stands und verschlüsselt die importierten Daten
unter dem aktuellen Tresor-Passwort. Vorher eine eigene Sicherung prüfen,
da der Browser Downloads blockieren kann. Eine Wiederherstellung ersetzt
alle Einträge, Felder und Notizen.

## Technik und Vertrauensgrenzen

- PHP verwendet PDO, Sessions, bcrypt (Kostenfaktor 12) und einen zufälligen
  CSRF-Token. Kein öffentliches Registrieren, keine PHP-Pakete erforderlich.
  Maximal 15 Fehlversuche je Konto und Quell-IP im 15-Minuten-Fenster.
  Proxys können dadurch mehrere Nutzer gemeinsam betreffen. Der Login gilt standardmäßig höchstens sieben Tage ab Anmeldung.
  Auch die Inaktivitätsgrenze beträgt sieben Tage. Die Sitzung kann früher enden,
  wenn der Browser das Sitzungscookie beim Schließen verwirft oder der Server
  die Sitzung bereinigt. Cookies sind HttpOnly und SameSite=Strict.
- `GET /api/session` liefert Login-Status, Token und bei aktivem Login die
  verbleibenden Sekunden. Die Abfrage verlängert die Sitzung nicht.
  `POST /api/login` wechselt
  Sitzungs-ID und Token. `POST /api/logout` beendet die Sitzung. Alle Anfragen
  außer der Session-Abfrage brauchen `X-CSRF-Token`. `HEAD /api/vault` liefert
  nur Metadaten, `GET` den gesamten Tresor, bei leerem Konto 204. Revision in
  `X-Vault-Revision`. `PUT` ersetzt den Stand, `PATCH` aktualisiert verschlüsselte
  Seiten. Beide erfordern `If-Match` mit der numerischen Revision (anfangs 0).
  Prüfung und Speicherung laufen unter `BEGIN IMMEDIATE`. Bei Abweichung HTTP 409.
  Der Header `X-Diary-Images` enthält `unchanged` oder die SHA-256-Prüfsumme
  der zuvor mit `POST /api/image-changes` übermittelten Änderungen. Jeder
  Eintrag enthält `add` oder `remove`, UUID und SHA-256 des verschlüsselten
  Bilds. Die Sitzung hält höchstens einen vorbereiteten Änderungssatz.
  Die Datenbank speichert nur Löschkandidaten. Der Server sieht die
  Änderungen, kann die Verweise im verschlüsselten Inhalt aber nicht prüfen.
- `GET /api/profile` und `PUT /api/profile` arbeiten nur für das angemeldete
  Konto mit CSRF-Token. Eine veraltete Profilrevision ergibt HTTP 409.
- Bei einer vorgelagerten HTTP-413-Antwort versucht der Browser mit einem
  leeren `POST /api/upload-limit` einen festen Hinweis im App-Log zu hinterlegen.
  Die Anfrage erfordert eine gültige Sitzung und den CSRF-Token.
- `frontend/database.ts` migriert in Transaktionen über `PRAGMA user_version`.
  Version 1 legt entries, fields, answers und notes an. Version 2 ergänzt den
  Notizordner, Version 3 das optionale Zeichen für offene Fragen und Version 4
  stabile Notiz-IDs. Beim Öffnen werden ältere Sicherungen bis Version 4 migriert.
  Weitere Versionen kommen bei Bedarf hinzu. Version 5 speichert den Bildkatalog,
  Version 6 die Pins und Version 7 die zuletzt bearbeitete Notiz-ID.
  Die Datenbank lebt in sql.js/WASM, die persistente Datei
  `server.sqlite` enthält Konten, unverschlüsselte Profile, Login-Limits, Metadaten und verschlüsselte
  Tresore. IndexedDB enthält verschlüsselte Dateien, Zuordnungs- und
  Versionsdaten sowie IDs, Größen und Prüfsummen der verschlüsselten Bilder. Die App persistiert keine Entschlüsselungsschlüssel.
  JavaScript kann eine vollständige RAM-Löschung nicht garantieren.
- DIARY001 und DIARY002 verwenden PBKDF2-HMAC-SHA-256 mit festen 600.000
  Iterationen, zufälligem Salz (16 Bytes), UTF-8-Passwort und einem nicht
  exportierbaren AES-256-GCM-Schlüssel. Jede Verschlüsselung erhält eine
  neue zufällige 12-Byte-IV und ein 16-Byte-Tag. Siehe
  [OWASP zur Passwortableitung](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
  und [Web Crypto zu AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams).
- Ab dem ersten Bild ergänzt Schema 5 die Tabelle `images`. Pro Bild liegen
  darin eine zufällige UUID, Länge, SHA-256 des verschlüsselten Anhangs und
  ein separater zufälliger AES-256-Schlüssel. Die verschlüsselte Datei enthält
  `DIMG0001`, eine zufällige 12-Byte-IV und AES-GCM-Geheimtext mit 16-Byte-Tag.
  Header einschließlich IV und die ASCII-UUID bilden die Zusatzdaten.
  `GET/PUT api/attachments/UUID` erfordern Sitzung und CSRF-Token. Der Server
  sieht IDs, Größen und Zugriffe. Ein Restore kann dieselben Bilddateien
  wiederverwenden. Kopien sind dadurch über Konten hinweg zuordenbar.
- `DIARY003` bündelt bei Bildern den verschlüsselten Tresor und die separaten
  verschlüsselten Dateien. Nach der Kennung folgt die Tresorlänge (uint32
  Big Endian), dann der Tresor, dann alle Bilder nach ID sortiert. Der
  authentifizierte Katalog in SQLite bestimmt Reihenfolge, Länge und Prüfsumme.
  Der Import prüft jedes Bild vor der Bestätigung. Anschließend werden alle
  Dateien vor dem Tresor bereitgestellt. Alte Clients können Schema 5 und
  Bildbackups nicht lesen.
- `DIARY001` wird nur noch gelesen. 8 ASCII-Bytes, Salz, IV, danach
  die verschlüsselte SQLite-Datei samt Tag. Die ersten 36 Bytes sind
  authentifizierte Zusatzdaten. Maximal 32 MiB inklusive Hülle.
- `DIARY002` ist das Format für neue Tresore und Backups. 8 ASCII-Bytes, Salz, IV und
  ein Tag über eine leere Nachricht mit den ersten 36 Bytes und der geordneten
  Folge aller Seiten-IVs und -Tags als Zusatzdaten. Danach je Seite 12 Bytes
  IV, 4096 Bytes Geheimtext und 16 Bytes Tag. Jede Seite bindet Format, Salz
  und Seitenindex (uint32, Big Endian, ab 0) als Zusatzdaten ein. Unveränderte
  Seiten werden unverändert übernommen. Vor Entschlüsselung der Seiten prüft
  der Client die authentifizierte Liste. Ein lokaler Rettungsexport in diesem
  Format kann ebenfalls eingespielt werden.
- PATCH überträgt den neuen 52-Byte-Kopf, die neue Seitenzahl und sortierte
  Paare aus Index und verschlüsseltem Seitensatz. Zahlen sind uint32 Big Endian.
  Die Basis ist der letzte bestätigte Serverstand. Erstübertragung, Restore und
  ungünstige Deltas verwenden PUT. Beim ersten Speichern eines alten Tresors
  erfolgt einmalig ein PUT im neuen Format. Auch bei 8192 Seiten bleibt PATCH
  möglich. Für den verschlüsselten Tresor und die Uploads gilt eine Grenze von
  33 MiB. Bildanhänge haben eigene Limits. PHP kann nur die äußere Struktur prüfen.
  Die verwendete Kryptografie und das Protokoll wurden nicht unabhängig auditiert.
- Der Server sieht Konto, Zeit, Dateigröße und welche Seiten sich ändern.
  Die App verhindert keine Rückgabe eines kompletten alten, gültigen Tresors
  durch einen böswilligen Server. Ein aktiv manipulierter Server kann zudem
  JavaScript austauschen und damit Klartext oder Passwort abgreifen. HTTPS und
  optionale separate HTTP Basic Auth lösen dieses Vertrauensproblem nicht.
  Auch Browsererweiterungen, Eingabehilfen, Passwortmanager und das Endgerät
  liegen außerhalb der Kontrolle der App.

## Server warten

Die folgenden Befehle im privaten App-Ordner `diary-app-data/` mit PHP ab 8.2
ausführen. Im lokalen Checkout steht dieselbe Konsole zur Verfügung.

| Befehl                                                 | Aufgabe                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `php bin/console user:add NAME`                        | Erstes Login anlegen. Das getrennte Tresor-Passwort legst du im Browser fest.                      |
| `php bin/console user:password NAME`                   | Login-Passwort ändern. Bestehende Anmeldungen laufen bei der nächsten Anfrage aus.                 |
| `php bin/console user:delete NAME`                     | Das Konto mit seinem Tresor und den Anhängen nach Eingabe des Kontonamens löschen. Vorher sichern. |
| `php bin/console system:check`                         | PHP-Umgebung und Schreibrechte aus SSH-Sicht prüfen.                                               |
| `php bin/console system:maintain`                      | Sitzungen und Anmeldeversuche pflegen und verfügbaren Speicher prüfen.                             |
| `php bin/console backup:create ZIELORDNER`             | SQLite-Datenbank und Anhänge in einem privaten Zielverzeichnis sichern.                            |
| `php bin/console images:cleanup --dry-run --user NAME` | Fällige Bildlöschungen für ein Konto anzeigen.                                                     |
| `php bin/console system:release`                       | Versionswert des Pakets für den Vergleich mit `X-Diary-Release` ausgeben.                          |

Die interaktive Passworteingabe ist verdeckt. Wenn `stty` fehlt, nutzt sie
Bashs `read -s`. Für Skripte liest `--stdin` Passwort und Wiederholung als zwei
Zeilen. Login- und Tresor-Passwort können auch unter „Sicherung“ getrennt
geändert werden. Alte Backups und lokale Entwürfe behalten ihr bisheriges
Tresor-Passwort.

Eine Serverkopie enthält Konten, Passwort-Hashes und gegebenenfalls einen
Ordner `<Dateiname>.sqlite.attachments/`. Beide Teile privat aufbewahren.
Für eine Wiederherstellung bei gestoppter App die Datenbank als
`var/server.sqlite` und die Anhänge als `var/attachments/` ablegen.
Der Datenordner hat Modus `0700`, die Datenbank `0600`. Das verschlüsselte
Tresor-Backup aus der App bleibt der portable Weg zur Wiederherstellung.

Entfernte Bilder werden nach bestätigter Tresorrevision vorgemerkt. Der
Bereinigungslauf ohne `--dry-run` entfernt fällige Dateien. Ohne `--user`
prüft er alle Konten. Ein bestätigter Import hebt Vormerkungen seiner Bilder
wieder auf. Der Lauf kann regelmäßig unter demselben Konto wie Web-PHP
eingeplant werden.
