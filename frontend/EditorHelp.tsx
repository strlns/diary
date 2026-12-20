import { useRef } from 'preact/hooks';
import { CalendarDays, CircleHelp, ImagePlus, Link2, ListChecks, Table2, X } from 'lucide-preact';
import type { ComponentChildren } from 'preact';

function Topic({title,icon:Icon,children}: {
  title: string; icon: typeof CalendarDays; children: ComponentChildren
}) {
  return <details>
    <summary><Icon/>{title}</summary>
    <div>{children}</div>
  </details>;
}

export function EditorHelp() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button class="icon help-trigger" type="button" aria-label="Hilfe zum Editor" title="Hilfe zum Editor"
      aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><CircleHelp/></button>
    <dialog ref={dialog} class="editor-help" aria-labelledby="editor-help-title"
      onClick={e=>{ if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div>
        <div class="row"><h2 id="editor-help-title" class="grow">Schreibhilfe</h2>
          <button type="button" class="icon" aria-label="Hilfe schließen" onClick={()=>dialog.current?.close()}><X/></button>
        </div>
        <Topic icon={CalendarDays} title="Datum und Wochentage">
          <p>Beginne etwa mit <code>Mo, 21.</code> und tippe auf den Vorschlag oder drücke <kbd>Strg/⌘ + Enter</kbd>.
            Schreib weiter oder drücke Esc, um ihn zu ignorieren.</p>
          <p>In einer Liste oder Tabellenspalte dient das vorherige Datum als Anhaltspunkt. Nach dem 20. reicht für den Folgetag auch <code>21.</code> Sonst wird das nächstgelegene passende Datum vorgeschlagen.</p>
          <p>Die Vorschläge mit <code>@</code> übernimmst du mit Enter oder per Tipp.</p>
          <dl>
            <dt>@montag</dt><dd>Immer der nächste Montag. Freitags in drei Tagen, montags in sieben. Das gilt für alle Wochentage.</dd>
            <dt>@heute</dt><dd>Auch @gestern, @morgen und @übermorgen.</dd>
            <dt>@d+3</dt><dd>In drei Tagen ab heute.</dd>
            <dt>@d-2</dt><dd>Vor zwei Tagen.</dd>
            <dt>@24.12.</dt><dd>Im laufenden Jahr. Für ein anderes Jahr etwa @24.12.2028 eingeben.</dd>
          </dl>
        </Topic>
        <Topic icon={Table2} title="Tabellen und Zeiträume">
          <p>Öffne das Kalendersymbol und wähle „Zeitraum“. Die neue Tabelle enthält für jeden Tag eine Zeile, einschließlich Anfang und Ende. Maximal 366 Tage.</p>
          <p>Setze den Cursor in eine leere Zelle und wähle „Spalte füllen“, um eine bestehende Tabelle zu ergänzen. Belegte Zellen bleiben erhalten. Fehlende Zeilen werden angehängt.</p>
          <p>In Tabellen mit führenden <code>|</code> wechselst du mit Tab zur nächsten und mit Umschalt + Tab zur vorherigen Zelle.</p>
        </Topic>
        <Topic icon={ListChecks} title="Listen und Einrückung">
          <p>Beginne mit <code>- </code>, <code>1. </code> oder <code>- [ ] </code> und einem Leerzeichen. Enter führt die Liste fort. Auf einem leeren Punkt geht es eine Ebene zurück.</p>
          <p>Tab rückt ein, Umschalt + Tab rückt aus. Bei einem offenen Folgetag übernimmt Tab den Vorschlag. Nutze dann „Einrücken“ für eine Unterliste.</p>
          <p>Esc und danach Tab verlässt den Editor.</p>
        </Topic>
        <Topic icon={Link2} title="Notizlinks und Markdown">
          <p>Markiere mindestens drei Zeilen und wähle „In neue Notiz“. Mit „Link zur neuen Notiz hinterlassen“ ersetzt du die Auswahl durch einen Link. Erst beim Speichern wird der Text verschoben. Abbrechen erhält Text und Markierung.</p>
          <p>Tippe <code>[[</code> und einen Titel. Wähle eine Notiz oder lege eine an. Zum Aktualisieren eines Linktexts öffne das Linksymbol mit dem Cursor im Link.</p>
          <p><code>## Titel</code> erzeugt eine Überschrift. <code>**fett**</code> und <code>*kursiv*</code> funktionieren auch mit Strg/⌘ + B und Strg/⌘ + I.</p>
          <p>Strg/⌘ + Z macht Änderungen auch nach einem Wechsel zur Vorschau rückgängig.</p>
        </Topic>
        <Topic icon={ImagePlus} title="Bilder und Export">
          <p>Wähle ein JPEG oder PNG über das Bildsymbol oder ziehe es in den Editor. Ersetze „Bild“ in den eckigen Klammern durch deine Beschreibung.</p>
          <p>Ein Markdown-Export enthält Klartext und Bildverweise. Für Bilder und Notizen zusammen verwende das verschlüsselte Backup unter „Sicherung“.</p>
        </Topic>
      </div>
    </dialog>
  </>;
}
