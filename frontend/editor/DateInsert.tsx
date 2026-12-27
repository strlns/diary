import { useState } from 'preact/hooks';
import { iso } from '../calendarDates';
import { dateRange, selectedDay } from '../noteDates';
import { message } from '../common';

export function DateInsert({
  table,
  insert,
  close,
  selected = '',
  linkByDefault = false,
}: {
  linkByDefault?: boolean;
  selected?: string;
  table: boolean;
  insert: (dates: string[], range: boolean) => void;
  close: () => void;
}) {
  const [linked, setLinked] = useState(linkByDefault);
  const [range, setRange] = useState(false);
  const [start, setStart] = useState(() => selectedDay(selected) ?? iso());
  const [end, setEnd] = useState('');
  const [error, fail] = useState('');
  const last = new Date(start + 'T12:00:00');
  last.setDate(last.getDate() + 6);
  const weekEnd = !start ? '' : last.getFullYear() > 9999 ? '9999-12-31' : iso(last);
  const until = end || weekEnd;
  return (
    <form
      class="date-insert"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        try {
          insert(dateRange(start, range ? until : start, linked), range);
          close();
        } catch (err) {
          fail(message(err));
        }
      }}
    >
      <div class="row wrap">
        <label>
          {range ? 'Von' : 'Datum'}
          <input
            type="date"
            min="1000-01-01"
            max="9999-12-31"
            required
            aria-label="Datum für die Notiz"
            value={start}
            onInput={(e) => {
              setStart(e.currentTarget.value);
              fail('');
            }}
          />
        </label>
        {range && (
          <label>
            Bis einschließlich
            <input
              type="date"
              min={start}
              max="9999-12-31"
              required
              value={until}
              onInput={(e) => {
                setEnd(e.currentTarget.value);
                fail('');
              }}
            />
          </label>
        )}
        <button class="primary">
          {!range ? 'Einfügen' : table ? 'Spalte füllen' : 'Tabelle anlegen'}
        </button>
        {!linkByDefault && (
          <button
            type="button"
            class="plain"
            onClick={() => {
              setRange(!range);
              fail('');
            }}
          >
            {range ? 'Einzeldatum' : 'Zeitraum'}
          </button>
        )}
        {linkByDefault && (
          <button type="button" onClick={close}>
            Abbrechen
          </button>
        )}
      </div>
      <label class="row leave-link">
        <input
          type="checkbox"
          checked={linked}
          onChange={(e) => setLinked(e.currentTarget.checked)}
        />
        Mit Tagebuch verlinken
      </label>
      {range && (
        <small>
          {table
            ? 'Ab der leeren Zelle nach unten. Fehlende Zeilen werden ergänzt.'
            : 'Neue Tabelle mit Datum und Notiz, eine Zeile pro Tag.'}{' '}
          Bis zu 366 Tage.
        </small>
      )}
      {error && <span role="alert">{error}</span>}
    </form>
  );
}
