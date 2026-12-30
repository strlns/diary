import { useRef, useState } from 'preact/hooks';
import { CalendarPlus } from 'lucide-preact';
import { syntaxTree } from '@codemirror/language';
import type { EditorState } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import { iso } from '../calendarDates';
import {
  dayLink,
  daysBetween,
  listPrefix,
  looksDated,
  offsetDays,
  readDate,
  writtenDate,
} from '../noteDates';
import { cells } from './noteTable';

type Item = NonNullable<ReturnType<typeof readDate>> & { pos: number };
type Plan = { doc: EditorState['doc']; from: number; to: number; items: Item[]; pasted: boolean };

// Restrict changes to date labels at the start of a line, list item or table cell.
export function datePlan(
  state: EditorState,
  from: number,
  to: number,
  pasted: boolean,
): Plan | undefined {
  const { doc } = state;
  if (from >= to || to - from > 64000) return;
  const first = doc.lineAt(from),
    last = doc.lineAt(to - 1);
  if (first.number === last.number || last.number - first.number >= 366) return;
  const tree = syntaxTree(state);
  if (tree.length < last.to) return;
  const items: Item[] = [];
  let column: number | undefined;
  let tableStart: number | undefined;
  let copyFrom = first.from;
  for (let i = first.number; i <= last.number; i++) {
    const line = doc.line(i);
    const skip = listPrefix.exec(line.text)?.[0].length ?? line.text.search(/\S|$/);
    if (skip === line.length) continue;
    const pos = line.from + skip;
    let node = tree.resolveInner(pos, 1);
    while (node.parent && node.name !== 'TableRow') {
      if (['FencedCode', 'CodeBlock', 'HTMLBlock', 'TableHeader', 'Blockquote'].includes(node.name))
        break;
      node = node.parent;
    }
    if (node.parent && node.name !== 'TableRow') continue;
    const ranges = node.name === 'TableRow' ? cells(node) : [{ from: pos, to: line.to }];
    const previous = items.at(-1)?.date;
    const matches: Item[] = [];
    for (const [index, range] of ranges.entries()) {
      const text = doc.sliceString(range.from, range.to);
      const item = readDate(text.trimStart(), previous);
      if (!item) {
        if (looksDated(text.trimStart())) return;
        continue;
      }
      const start = range.from + text.search(/\S/);
      if (start < from || start + item.token.length > to) return;
      const table = node.name === 'TableRow' ? node.parent?.from : undefined;
      if (items.length && table !== tableStart) return;
      if (!items.length && table !== undefined) {
        tableStart = table;
        copyFrom = line.from;
      }
      if (column !== undefined && column !== index) return;
      column = index;
      matches.push({ ...item, pos: start });
    }
    if (!matches.length) continue;
    if (matches.length !== 1 || (previous && daysBetween(previous, matches[0].date) <= 0)) return;
    items.push(matches[0]);
  }
  if (items.length < 2) return;
  // Copy through the last dated row only in tables. Never duplicate the header.
  const end = tableStart === undefined ? last.to : doc.lineAt(items.at(-1)!.pos).to;
  return { doc, items, from: pasted ? from : copyFrom, to: pasted ? to : end, pasted };
}

export function DateCopy({
  plan,
  view,
  clear,
  focus = () => view.focus(),
  applied,
}: {
  plan: Plan;
  view: EditorView;
  clear: () => void;
  focus?: () => void;
  applied?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { items, doc, from, to, pasted } = plan;
  const first = items[0].date,
    last = items.at(-1)!.date;
  const weeks = 1 + Math.floor(daysBetween(first, last) / 7);
  const [daily, setDaily] = useState(false);
  const nextWeek = iso(offsetDays(first, weeks * 7));
  const [start, setStart] = useState(nextWeek);
  function repeatWeekdays() {
    setDaily(false);
    setStart(nextWeek);
  }
  const target = new Date(start + 'T12:00:00');
  const delta = daysBetween(first, target);
  const dates = items.map((item, i) =>
    daily ? offsetDays(last, i + 1) : offsetDays(item.date, delta),
  );
  const valid =
    (daily || /^[1-9]\d{3}-\d{2}-\d{2}$/.test(start)) &&
    dates.every((date) => date.getFullYear() >= 1000 && date.getFullYear() <= 9999);
  function close() {
    dialog.current?.close();
    focus();
  }
  function apply() {
    if (!valid || view.state.doc !== doc || !view.dom.isConnected) return;
    let text = '',
      cursor = from;
    items.forEach((item, i) => {
      const label = item.format(dates[i]);
      text += doc.sliceString(cursor, item.pos) + (item.linked ? dayLink(dates[i], label) : label);
      cursor = item.pos + item.token.length;
    });
    text += doc.sliceString(cursor, to);
    const insert = pasted ? text : '\n' + text;
    const at = pasted ? from : to;
    close();
    view.dispatch({
      changes: { from: at, to, insert },
      selection: { anchor: at + insert.length },
      scrollIntoView: true,
    });
    if (view.state.doc !== doc) applied?.();
  }
  return (
    <div class="date-copy row wrap">
      <button
        class="plain"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          repeatWeekdays();
          dialog.current?.showModal();
        }}
      >
        <CalendarPlus />
        {pasted ? 'Eingefügte Daten anpassen' : 'Zeitraum kopieren'}
      </button>
      {pasted && (
        <button
          class="plain"
          onClick={() => {
            clear();
            focus();
          }}
        >
          Beibehalten
        </button>
      )}
      <dialog
        closedby="any"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        class="preferences"
        ref={dialog}
        aria-label="Zeitraum anpassen"
      >
        <h2>{pasted ? 'Daten anpassen' : 'Zeitraum kopieren'}</h2>
        <p>
          {items.length} Daten · {writtenDate(first)} – {writtenDate(last)}
        </p>
        <fieldset>
          <legend>Wie soll es weitergehen?</legend>
          <button aria-pressed={!daily && delta === weeks * 7} onClick={repeatWeekdays}>
            Gleiche Wochentage
          </button>
          <button aria-pressed={daily} onClick={() => setDaily(true)}>
            Täglich fortsetzen
          </button>
          {!daily && (
            <label>
              Erstes Datum · Abstände erhalten
              <input
                type="date"
                min="1000-01-01"
                max="9999-12-31"
                value={start}
                onInput={(e) => setStart(e.currentTarget.value)}
              />
            </label>
          )}
        </fieldset>
        {valid ? (
          <div class="date-samples">
            {items.slice(0, 4).map((item, i) => (
              <div>
                {item.token} → <strong>{item.format(dates[i])}</strong>
              </div>
            ))}
            {items.length > 4 && <small>… und {items.length - 4} weitere</small>}
          </div>
        ) : (
          <p role="alert">Bitte ein gültiges Startdatum wählen.</p>
        )}
        <p>
          {pasted
            ? 'Nur die eingefügten Datumsangaben ändern sich.'
            : 'Die vollständigen Zeilen werden mit ihrem Inhalt direkt darunter kopiert.'}
        </p>
        <div class="row wrap">
          <button onClick={close}>Abbrechen</button>
          <button class="primary grow" disabled={!valid} onClick={apply}>
            {pasted ? 'Übernehmen' : 'Kopie einfügen'}
          </button>
        </div>
      </dialog>
    </div>
  );
}
