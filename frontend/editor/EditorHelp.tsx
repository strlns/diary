import { linkPrivacy } from '../linkPrivacy';
import { useRef } from 'preact/hooks';
import { CalendarDays, CircleHelp, ImagePlus, Link2, ListChecks, Table2, X } from 'lucide-preact';
import type { ComponentChildren } from 'preact';

function Topic({
  title,
  icon: Icon,
  children,
  expanded,
}: {
  expanded: boolean;
  title: string;
  icon: typeof CalendarDays;
  children: ComponentChildren;
}) {
  return (
    <details open={expanded}>
      <summary>
        <Icon />
        {title}
      </summary>
      <div>{children}</div>
    </details>
  );
}

export function EditorHelp({ visual = false }: { visual?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = visual ? 'visual-help-title' : 'editor-help-title';
  return (
    <>
      <button
        class="icon help-trigger"
        type="button"
        aria-label="Hilfe zum Editor"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <CircleHelp />
      </button>
      <dialog closedby="any" ref={dialog} class="editor-help" aria-labelledby={heading}>
        <div>
          <div class="row">
            <h2 id={heading} class="grow">
              Schreibhilfe
            </h2>
            <button
              type="button"
              class="icon"
              aria-label="Hilfe schließen"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <a class="help-more" href="./#schreibhilfe" target="_blank" {...linkPrivacy}>
            Ausführliche Anleitung ↗ <small>Neuer Tab</small>
          </a>
          {visual && (
            <p>
              Schreibe direkt im Text. Enter beginnt einen Absatz oder setzt eine Liste fort.
              Umschalt+Enter fügt einen Zeilenumbruch ein. Markiere einen Link vollständig und öffne
              das Linksymbol, um das Ziel zu ändern. Über das Symbol am Bild kannst du seine
              Anzeigegröße und seinen Alternativtext ändern. Die Schere verschiebt markierten Text
              nach Bestätigung in eine neue Notiz. Bei komplexem Markdown oder fehlender Schere
              kannst du im Markdown-Editor weiterarbeiten.
            </p>
          )}
          {visual && (
            <p>
              Mit <code>-</code>, <code>*</code> oder <code>1.</code> und einem Leerzeichen am
              Absatzanfang beginnst du eine Liste. In den Editor-Einstellungen am Zahnrad kannst du
              die Kürzel ausschalten.
            </p>
          )}
          <QuickGuide />
          <EditorTopics />
          <p>
            Am Zahnrad und in deinem Profil kannst du die Schrift für Einträge und Notizen ändern
            und Serifen für App- und Markdown-Überschriften getrennt einstellen.
          </p>
        </div>
      </dialog>
    </>
  );
}

const formats = [
  ['# bis ######', 'Überschriften'],
  ['**B**  *I*  ~~S~~', 'Fett, kursiv, gestrichen'],
  ['`x`  oder  ```', 'Code oder Codeblock'],
  ['- A · 1. A', 'Listen'],
  ['- [ ] · - [x]', 'Aufgaben'],
  ['> A · ---', 'Zitat oder Trennlinie'],
  ['| A | B |', 'Tabelle'],
  ['[A](URL) · [[', 'Weblink oder Notiz'],
  ['![Bild](…)', 'Bild per Symbol'],
  ['{width=320}', 'Breite nach )'],
  ['{height=180}', 'Höhe nach )'],
  ['Leerzeile  ·  2 Leerzeichen', 'Absatz oder Umbruch'],
];

function QuickGuide() {
  return (
    <dl class="format-guide">
      {formats.map(([code, label]) => (
        <div>
          <dt>
            <code>{code}</code>
          </dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HelpPage() {
  return (
    <main class="editor-help help-page">
      <h1>Schreibhilfe</h1>
      <p>
        Schreibe in Markdown. In der Leseansicht siehst du die Formatierung. Mit Strg/⌘ + Z kannst
        du auch nach einem Wechsel zur Leseansicht Änderungen zurücknehmen.
      </p>
      <QuickGuide />
      <h2>Absätze und Text</h2>
      <p>
        Lass zwischen Absätzen eine Zeile frei. Zwei Leerzeichen oder ein Backslash vor dem
        Zeilenende erzwingen einen Umbruch. Ein Backslash vor einem Satzzeichen wie <code>\*</code>{' '}
        zeigt das Zeichen wörtlich.
      </p>
      <p>
        Beginne eine Überschrift mit einem bis sechs Rauten und einem Leerzeichen.{' '}
        <code>_kursiv_</code> und <code>__fett__</code> funktionieren ebenfalls. Kombiniere beides
        mit <code>***wichtig***</code>.
      </p>
      <p>
        Setze <code>&gt; </code> vor eine Zitatzeile. Eine Zeile mit <code>---</code> nach einer
        Leerzeile ergibt eine Trennlinie. Setze Code zwischen einzelne Backticks oder einen ganzen
        Block zwischen zwei Zeilen mit je drei Backticks. HTML wird als Text angezeigt.
      </p>
      <h2>Listen und Tabellen</h2>
      <p>
        Als Aufzählungszeichen funktionieren auch <code>*</code> und <code>+</code>. Rücke
        Unterpunkte mit Tab ein. Die zweite Tabellenzeile trennt die Überschrift vom Inhalt.
        Doppelpunkte bestimmen die Ausrichtung links, mittig oder rechts. Schreibe <code>\|</code>{' '}
        für einen senkrechten Strich in einer Zelle.
      </p>
      <pre>{'| Tag | Plan | Dauer |\n| :--- | :---: | ---: |\n| Mo | Lesen | 30 min |'}</pre>
      <h2>Links und Bilder</h2>
      <p>
        Schreibe <code>[Beispiel](https://example.org)</code> für einen Weblink. Webadressen mit
        HTTP oder HTTPS sind anklickbar. Mit <code>[[</code> wählst du eine Notiz. Ihre ID bleibt
        beim Umbenennen gültig. Externe Bilder werden nicht geladen.
      </p>
      <p>
        Wähle ein Bild über das Bildsymbol oder ziehe eine JPEG- oder PNG-Datei in die Notiz. In der
        Leseansicht wird sie am Ende eingefügt. Die App ergänzt Breite und Höhe proportional bis 900
        Pixel pro Seite. Lass die erzeugte ID stehen und ändere bei Bedarf die Größe direkt hinter
        der runden Klammer. Die Werte sind Pixel von 1 bis 4096. Die Angaben ändern nur die
        Darstellung. Auf schmalen Bildschirmen passt sich die Breite an.
      </p>
      <pre>
        {
          '![See](diary-image:…){width=320}\n![Wald](diary-image:…){height=180}\n![Fluss](diary-image:…){width=320 height=180}'
        }
      </pre>
      <p>
        Bei zwei Angaben passt das Bild in den angegebenen Rahmen. Es bleibt vollständig sichtbar
        und behält sein Seitenverhältnis. Andere Markdown-Programme können die Größenangabe als Text
        anzeigen.
      </p>
      <h2>Werkzeuge und Tastenkürzel</h2>
      <EditorTopics expanded />
    </main>
  );
}

function EditorTopics({ expanded = false }: { expanded?: boolean }) {
  return (
    <>
      <Topic expanded={expanded} icon={CalendarDays} title="Datum und Wochentage">
        <p>
          Tippe <code>Montag</code>, <code>Mo,</code> oder <code>Montag, 21.</code> und übernimm den
          Vorschlag mit <kbd>Tab</kbd> oder per Tipp. Mit Pfeil hoch und runter wechselst du den
          Vorschlag. Bestätigte Datumsangaben verlinken auf den Tag im Tagebuch. Esc schließt die
          Liste. Pfeil runter öffnet sie am gleichen Datum wieder.
        </p>
        <p>
          Markiere ein Datum, um es beim Verlinken zu übernehmen. Wähle am Kalendersymbol „Mit
          Tagebuch verlinken“ für ein Datum oder einen Zeitraum. In „Lesen“ öffnet der Link den Tag.
          Der Linktext ist frei wählbar, etwa <code>[Ausflug](diary-day:2026-12-24)</code>.
        </p>
        <p>
          In Listen und Tabellenspalten zählt der nächste passende Wochentag nach dem vorherigen
          Datum. Nach dem 20. genügt auch <code>21.</code>
        </p>
        <p>
          Bei <code>24.12.</code> erscheint nach dem zweiten Punkt die Jahreszahl. Listen und
          Tabellen übernehmen das Format des vorherigen Datums. Mit Esc schließt du die Vorschläge.
        </p>
        <p>
          Im Fließtext erscheint bei <code>Freitag</code> zuerst der letzte Freitag, darunter der
          kommende. Auch <code>heute</code>, <code>gestern</code>, <code>morgen</code> und{' '}
          <code>übermorgen</code> zeigen einen Vorschlag.
        </p>
      </Topic>
      <Topic expanded={expanded} icon={CalendarDays} title="Wochenpläne kopieren">
        <p>
          Markiere Zeilen mit mindestens zwei aufsteigenden Datumsangaben und wähle „Zeitraum
          kopieren“. Die Kopie steht unter dem Original. Nach dem Einfügen aus der Zwischenablage
          gibt es „Eingefügte Daten anpassen“.
        </p>
        <p>
          „Gleiche Wochentage“ wiederholt Mo/Mi/Fr nächste Woche. „Täglich fortsetzen“ macht daraus
          Sa/So/Mo. Ein eigenes Startdatum erhält die Abstände.
        </p>
        <p>
          Setze das Datum an den Zeilenanfang, nach das Listenzeichen oder in dieselbe
          Tabellenspalte. Beispiele sind <code>MO 21.12.</code>, <code>Dienstag, 22.12.2026</code>{' '}
          und <code>2026-12-23</code>. Prüfe bei fehlender Jahreszahl das vorgeschlagene Jahr.
        </p>
      </Topic>
      <Topic expanded={expanded} icon={Table2} title="Tabellen und Zeiträume">
        <p>
          In „Visuell“ wählst du eine Zelle direkt aus. Unter „Lesen“ öffnet „Tabelle bearbeiten“
          die Tabelle in der Notiz. Tab und Umschalt + Tab wechseln die Zelle. Neue Zeilen
          erscheinen darunter, Spalten rechts. Die Ausrichtung gilt für die ganze Spalte. Unter
          einem Datum kannst du den Folgetag übernehmen.
        </p>
        <p>
          Die App speichert laufend. Mit Esc oder einem Klick außerhalb verlässt du die Tabelle. Der
          Papierkorb löscht die ganze Tabelle nach Bestätigung. Im Editor kannst du auch das Löschen
          rückgängig machen. Markiere Text in einer einfachen Zelle oder setze den Cursor in einen
          Link. Das Linksymbol oder Strg/⌘ + K öffnet den Linkdialog. Fett, Kursiv, Durchstreichen
          und Inline-Code gelten für die Auswahl. Liste und Zitat gelten für die ganze Zelle.
        </p>
        <p>
          Öffne das Kalendersymbol und wähle „Zeitraum“. Die neue Tabelle enthält für jeden Tag eine
          Zeile, einschließlich Anfang und Ende. Maximal 366 Tage.
        </p>
        <p>
          Setze den Cursor in eine leere Zelle und wähle „Spalte füllen“, um eine bestehende Tabelle
          zu ergänzen. Belegte Zellen bleiben erhalten. Fehlende Zeilen werden angehängt.
        </p>
        <p>
          In Tabellen mit führenden <code>|</code> wechselst du mit Tab zur nächsten und mit
          Umschalt + Tab zur vorherigen Zelle.
        </p>
      </Topic>
      <Topic expanded={expanded} icon={ListChecks} title="Listen und Einrückung">
        <p>
          Beginne mit <code>- </code>, <code>1. </code> oder <code>- [ ] </code> und einem
          Leerzeichen. Enter führt die Liste fort. Auf einem leeren Punkt geht es eine Ebene zurück.
        </p>
        <p>
          Tab fügt am Cursor einen Tabulator ein. In den Editor-Einstellungen kannst du stattdessen
          die ganze Zeile einrücken lassen. Tab rückt markierte Zeilen und leere Listenpunkte ein,
          Umschalt + Tab rückt aus. Nach Mo, Mi und Fr schlägt die Liste wieder Mo vor. Tab
          übernimmt einen offenen Vorschlag. Nutze dann „Einrücken“ für eine Unterliste.
        </p>
        <p>Esc und danach Tab verlässt den Editor.</p>
      </Topic>
      <Topic expanded={expanded} icon={Link2} title="Notizlinks und Markdown">
        <p>
          Markiere mindestens drei Zeilen und wähle „Auswahl verschieben“. Wähle eine vorhandene
          Notiz zum Anhängen oder gib einen neuen Titel ein. Mit „Link zur Zielnotiz hinterlassen“
          ersetzt du die Auswahl durch einen Link. Erst beim Speichern wird der Text verschoben.
          Abbrechen erhält Text und Markierung.
        </p>
        <p>
          Tippe <code>[[gestern</code> oder <code>[[21.12.</code> (laufendes Jahr) und wähle den
          Tagebuch-Vorschlag. Das Ziel bleibt fest.
        </p>
        <p>
          Tippe <code>[[</code> und einen Titel. Wähle eine Notiz oder lege eine an. Zum
          Aktualisieren eines Linktexts öffne das Linksymbol mit dem Cursor im Link.
        </p>
        <p>
          <code>## Titel</code> erzeugt eine Überschrift. <code>**fett**</code> und{' '}
          <code>*kursiv*</code> funktionieren auch mit Strg/⌘ + B und Strg/⌘ + I.
        </p>
        <p>Strg/⌘ + Z macht Änderungen auch nach einem Wechsel zur Leseansicht rückgängig.</p>
      </Topic>
      <Topic expanded={expanded} icon={ImagePlus} title="Bilder und Export">
        <p>
          Wähle ein JPEG oder PNG über das Bildsymbol oder ziehe es in den Editor. Ersetze „Bild“ in
          den eckigen Klammern durch deine Beschreibung.
        </p>
        <p>
          Ändere die automatisch eingetragene Größe hinter <code>)</code> zum Beispiel in{' '}
          <code>{'{width=320}'}</code>, <code>{'{height=180}'}</code> oder{' '}
          <code>{'{width=320 height=180}'}</code>. Das Bild behält seine Proportionen.
        </p>
        <p>
          Ein Markdown-Export enthält Klartext und Bildverweise. Für Bilder und Notizen zusammen
          verwende das verschlüsselte Backup unter „Sicherung“.
        </p>
      </Topic>
    </>
  );
}
