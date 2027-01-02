import { l } from '../i18n.ts';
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
          {range ? l('From') : l('Date')}
          <input
            type="date"
            min="1000-01-01"
            max="9999-12-31"
            required
            aria-label={l('Date for the note')}
            value={start}
            onInput={(e) => {
              setStart(e.currentTarget.value);
              fail('');
            }}
          />
        </label>
        {range && (
          <label>
            {l('Through')}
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
          {!range ? l('Insert') : table ? l('Fill column') : l('Create table')}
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
            {range ? l('Single date') : l('Date range')}
          </button>
        )}
        {linkByDefault && (
          <button type="button" onClick={close}>
            {l('Cancel')}
          </button>
        )}
      </div>
      <label class="row leave-link">
        <input
          type="checkbox"
          checked={linked}
          onChange={(e) => setLinked(e.currentTarget.checked)}
        />
        {l('Link to diary')}
      </label>
      {range && (
        <small>
          {table
            ? l('Fill down from the empty cell. Missing rows will be added.')
            : l('New table with a date and a note for each day.')}{' '}
          {l('Up to 366 days.')}
        </small>
      )}
      {error && <span role="alert">{error}</span>}
    </form>
  );
}
