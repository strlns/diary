import { Fragment } from 'preact';
import { TextPreview } from '../TextPreview';
import { useState } from 'preact/hooks';
import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Expand,
  Text,
  List,
  PenLine,
} from 'lucide-preact';
import { type Book, type Field, icons, indicator } from '../database';
import { date, format, iso, longDate, offset, calendarWeek } from '../calendarDates';

type Props = {
  backlinks: import('preact').ComponentChildren;
  book: Book;
  month: string;
  day: string;
  overview: boolean;
  jump: (day: string) => void;
  shift: (months: number) => void;
  expand: () => void;
  write: () => void;
};
const modes = { Monat: CalendarDays, Woche: CalendarRange, Liste: List };
type CalendarMode = keyof typeof modes;
const modeKey = 'diary.layout.calendarMode';

function savedMode(): CalendarMode {
  try {
    const mode = localStorage.getItem(modeKey);
    if (mode === 'Woche' || mode === 'Liste') return mode;
  } catch {
    // Storage may be disabled.
  }
  return 'Monat';
}

const shortDate = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
function meaning(field: Field, value?: string) {
  return (
    field.name +
    ' · ' +
    (field.kind === 'text' ? 'Text vorhanden' : !value ? 'Offen' : value === 'yes' ? 'Ja' : 'Nein')
  );
}
const previewKey = 'diary.layout.calendarPreview';
function savedPreview() {
  try {
    const saved = localStorage.getItem(previewKey);
    if (saved !== null) return saved === 'true';
  } catch {
    /* Storage may be disabled. */
  }
  return !matchMedia('(max-width: 780px)').matches;
}

export function Calendar({
  book,
  month,
  day,
  overview,
  jump,
  shift,
  expand,
  write,
  backlinks,
}: Props) {
  const [selectedMode, setMode] = useState<CalendarMode>(savedMode);
  const [preview, setPreview] = useState(savedPreview);
  const titles = book.noteTitles();
  const mode = overview ? selectedMode : 'Monat';
  function choose(next: CalendarMode) {
    setMode(next);
    try {
      localStorage.setItem(modeKey, next);
    } catch {
      // The switch still works without persistent storage.
    }
  }

  const week = mode === 'Woche';
  const first = week ? day : month + '-01';
  const lead = (date(first).getDay() + 6) % 7;
  const start = offset(first, -lead);
  const length = new Date(date(first).getFullYear(), date(first).getMonth() + 1, 0).getDate();
  const count = week ? 7 : Math.ceil((length + lead) / 7) * 7;
  const end = offset(start, count - 1);
  const fields = book.fields();
  const answers = book.markers(start, end);
  const entries = book.excerpts(start, end);
  const today = iso();
  const days = Array.from({ length: count }, (_, i) => {
    const key = offset(start, i);
    const markers: string[] = [],
      labels: string[] = [];
    const text = entries.get(key) ?? '';
    const summary: string[] = [];
    for (const field of fields) {
      const value = answers.get(key + '/' + field.id);
      if (value) summary.push(field.kind === 'text' ? field.name : meaning(field, value));
      const symbol = indicator(field, key > today, value);
      if (symbol) {
        markers.push(symbol);
        labels.push(meaning(field, value));
      }
    }
    const label = [
      longDate.format(date(key)),
      ...(text ? ['Tagesnotizen vorhanden'] : []),
      ...labels,
      ...(summary.length && !labels.length ? ['Feldantwort vorhanden'] : []),
    ].join(', ');
    return {
      key,
      label,
      markers,
      text,
      summary,
      inside: week || key.startsWith(month),
    };
  });
  const filled = days.filter((item) => item.inside && (item.text || item.summary.length));
  const move = (n: number) => (week ? jump(offset(day, n * 7)) : shift(n));
  const title = week
    ? 'KW ' +
      calendarWeek(day) +
      ' · ' +
      format(start, { day: 'numeric', month: 'short' }) +
      ' – ' +
      longDate.format(date(end))
    : format(first, { month: 'long', year: 'numeric' });
  const controls = (
    <div class="row calendar-controls">
      <h2 class="grow">{title}</h2>
      <button
        class="icon"
        aria-label={week ? 'Vorige Woche' : 'Voriger Monat'}
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      {overview && <button onClick={() => jump(today)}>Heute</button>}
      <button
        class="icon"
        aria-label={week ? 'Nächste Woche' : 'Nächster Monat'}
        onClick={() => move(1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
  const grid = (
    <div class={'grid' + (week ? ' weekly' : overview && !preview ? ' compact-month' : '')}>
      {!week && <b class="week-number">KW</b>}
      {weekdays.map((d) => (
        <b key={d}>{d}</b>
      ))}
      {days.map(({ key, label, markers, text, summary, inside }, i) => (
        <Fragment key={key}>
          {!week && i % 7 === 0 && <span class="week-number">{calendarWeek(key)}</span>}
          <button
            class={'day' + (inside ? '' : ' outside')}
            title={label}
            aria-label={label}
            aria-pressed={key === day}
            aria-current={key === today ? 'date' : undefined}
            onClick={() => jump(key)}
          >
            <span>
              {week && weekdays[i] + ' '}
              {date(key).getDate()}
            </span>
            <small>
              {markers.slice(0, 3).join('')}
              {markers.length > 3 && '+'}
            </small>
            {text ? (
              <i aria-hidden="true" />
            ) : (
              summary.length > 0 && !markers.length && <i class="field-dot" aria-hidden="true" />
            )}
            {overview && (week || preview) && (
              <span class="day-preview">
                <TextPreview source={text} titles={titles} fallback={summary.join(' · ')} />
              </span>
            )}
          </button>
        </Fragment>
      ))}
    </div>
  );
  const list = (
    <div class="entry-list">
      {filled.length === 0 && <p>In diesem Monat gibt es noch keine Einträge.</p>}
      {filled
        .slice()
        .reverse()
        .map(({ key, text, summary }) => (
          <button
            key={key}
            aria-current={key === today ? 'date' : undefined}
            aria-pressed={key === day}
            onClick={() => jump(key)}
          >
            <strong>{shortDate.format(date(key))}</strong>
            <TextPreview source={text} titles={titles} fallback={summary.join(' · ')} />
          </button>
        ))}
    </div>
  );
  if (!overview)
    return (
      <div class="journal-rail">
        <section class="panel calendar" aria-label="Monatskalender">
          {controls}
          {grid}
          <div class="dates row">
            <input
              aria-label="Datum auswählen"
              type="date"
              value={day}
              min="1000-01-01"
              max="9999-12-31"
              onChange={(e) => jump(e.currentTarget.value)}
            />
            <button onClick={() => jump(today)}>Heute</button>
            <button class="icon" aria-label="Kalender öffnen" onClick={expand}>
              <Expand />
            </button>
          </div>
          <details>
            <summary>Kalenderzeichen</summary>
            <p>
              Heute ist unterstrichen, die Auswahl hinterlegt. Ein Strich am unteren Rand steht für
              Tagesnotizen, ein Punkt für Antworten ohne Zeichen und ein + für weitere Zeichen.
            </p>
            {fields.flatMap((f) =>
              [f.yes, f.no, f.archived ? '' : f.empty_icon].map(
                (icon, i) =>
                  icon && (
                    <p>
                      <strong>
                        {icon} {icons[icon]}
                      </strong>{' '}
                      · {meaning(f, ['yes', 'no', ''][i])}
                    </p>
                  ),
              ),
            )}
          </details>
        </section>
        {filled.length > 0 && (
          <section class="month-entries">
            <h3>
              Einträge im Monat <span>{filled.length}</span>
            </h3>
            {list}
          </section>
        )}
      </div>
    );
  const body = book.entry(day);
  const values = new Map(book.answers(day).map((a) => [a.field, a.value]));
  return (
    <section class="calendar-page">
      <header class="row wrap">
        <h1 class="grow">Kalender</h1>
        {mode === 'Monat' && (
          <button
            aria-pressed={preview}
            onClick={() => {
              setPreview(!preview);
              try {
                localStorage.setItem(previewKey, String(!preview));
              } catch {
                /* Session only. */
              }
            }}
          >
            <Text />
            Vorschau
          </button>
        )}
        <div class="options calendar-modes" role="group" aria-label="Kalenderansicht">
          {(Object.keys(modes) as CalendarMode[]).map((name) => {
            const Icon = modes[name];
            return (
              <button aria-pressed={mode === name} key={name} onClick={() => choose(name)}>
                <Icon />
                {name}
              </button>
            );
          })}
        </div>
      </header>
      <div class="overview">
        <section aria-label="Kalenderübersicht">
          {controls}
          {mode === 'Liste' ? list : grid}
        </section>
        <section class="panel day-detail">
          <div>
            <h2>{longDate.format(date(day))}</h2>
            <small>
              {format(day, { weekday: 'long' })} · KW {calendarWeek(day)}
              {day === today ? ' · Heute' : ''}
            </small>
          </div>
          {body.trim() && (
            <div class="review-snippet">
              <TextPreview source={body.slice(0, 600)} titles={titles} />
            </div>
          )}
          {fields.map((f) => {
            const value = values.get(f.id);
            return (
              value && (
                <div key={f.id} class="detail-field">
                  <small>{f.name}</small>
                  <p>{f.kind === 'choice' ? (value === 'yes' ? 'Ja' : 'Nein') : value}</p>
                </div>
              )
            );
          })}
          {!body.trim() && !values.size && <p>Noch kein Eintrag für diesen Tag.</p>}
          {backlinks}
          <button onClick={write}>
            <PenLine />
            Im Tagebuch öffnen
          </button>
        </section>
      </div>
    </section>
  );
}
