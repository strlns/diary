import { FieldIcon } from './FieldIcon';
import { l, language } from '../i18n.ts';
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
import { type Book, type Field, iconName, indicator } from '../database';
import { date, format, iso, longDate, offset, calendarWeek } from '../calendarDates';

type Props = {
  backlinks: import('preact').ComponentChildren;
  book: Book;
  month: string;
  day: string;
  selectedMode: CalendarMode;
  choose: (mode: CalendarMode) => void;
  overview: boolean;
  jump: (day: string) => void;
  shift: (months: number) => void;
  expand: () => void;
  write: () => void;
};
const modes = { Monat: CalendarDays, Woche: CalendarRange, Liste: List };
export type CalendarMode = keyof typeof modes;

function calendarLabels() {
  const shortDate = new Intl.DateTimeFormat(language, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const weekdays =
    language === 'de'
      ? ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
      : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  return { weekdays, shortDate };
}
function meaning(field: Field, value?: string) {
  return (
    field.name +
    ' · ' +
    (field.kind === 'text'
      ? l('Contains text')
      : !value
        ? l('Open')
        : value === 'yes'
          ? l('Yes')
          : l('No'))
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
  selectedMode,
  choose,
  overview,
  jump,
  shift,
  expand,
  write,
  backlinks,
}: Props) {
  const { weekdays, shortDate } = calendarLabels();

  const [preview, setPreview] = useState(savedPreview);
  const titles = book.noteTitles();
  const mode = overview ? selectedMode : 'Monat';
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
    const markers: Array<{ value: string; colors?: string }> = [],
      labels: string[] = [];
    const text = entries.get(key) ?? '';
    const summary: string[] = [];
    for (const field of fields) {
      const value = answers.get(key + '/' + field.id);
      if (value) summary.push(field.kind === 'text' ? field.name : meaning(field, value));
      const symbol = indicator(field, key >= today, value);
      if (symbol?.value) {
        markers.push(symbol);
        labels.push(meaning(field, value));
      }
    }
    const label = [
      longDate.format(date(key)),
      ...(text ? [l('Contains daily notes')] : []),
      ...labels,
      ...(summary.length && !labels.length ? [l('Contains a field answer')] : []),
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
    ? l('W ') +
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
        aria-label={week ? l('Previous week') : l('Previous month')}
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      {overview && <button onClick={() => jump(today)}>{l('Today')}</button>}
      <button
        class="icon"
        aria-label={week ? l('Next week') : l('Next month')}
        onClick={() => move(1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
  const grid = (
    <div class={'grid' + (week ? ' weekly' : overview && !preview ? ' compact-month' : '')}>
      {!week && <b class="week-number">{l('W')}</b>}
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
              {markers.slice(0, 3).map((symbol) => (
                <FieldIcon {...symbol} />
              ))}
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
      {filled.length === 0 && <p>{l('No entries this month yet.')}</p>}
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
        <section class="panel calendar" aria-label={l('Monthly calendar')}>
          {controls}
          {grid}
          <div class="dates row">
            <input
              aria-label={l('Choose date')}
              type="date"
              value={day}
              min="1000-01-01"
              max="9999-12-31"
              onChange={(e) => jump(e.currentTarget.value)}
            />
            <button onClick={() => jump(today)}>{l('Today')}</button>
            <button class="icon" aria-label={l('Open calendar')} onClick={expand}>
              <Expand />
            </button>
          </div>
          <details>
            <summary>{l('Calendar symbols')}</summary>
            <p>
              {l(
                'Today is underlined. The selected day is highlighted. A dot marks daily notes or answers without a symbol. A + indicates more symbols.',
              )}
            </p>
            {fields.flatMap((f) =>
              (f.kind === 'choice' ? ['yes', 'no', ''] : ['yes']).map((answer) => {
                const symbol = indicator(f, false, answer);
                return (
                  symbol?.value && (
                    <p key={f.id + '/' + answer}>
                      <strong>
                        <FieldIcon {...symbol} /> {iconName(symbol.value)}
                      </strong>{' '}
                      · {meaning(f, answer)}
                    </p>
                  )
                );
              }),
            )}
          </details>
        </section>
        {filled.length > 0 && (
          <section class="month-entries">
            <h3>
              {l('Entries this month')} <span>{filled.length}</span>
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
        <h1 class="grow">{l('Calendar')}</h1>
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
            {l('Preview')}
          </button>
        )}
        <div class="options calendar-modes" role="group" aria-label={l('Calendar view')}>
          {(Object.keys(modes) as CalendarMode[]).map((name) => {
            const Icon = modes[name];
            return (
              <button aria-pressed={mode === name} key={name} onClick={() => choose(name)}>
                <Icon />
                {l({ Monat: 'Month', Woche: 'Week', Liste: 'List' }[name])}
              </button>
            );
          })}
        </div>
      </header>
      <div class="overview">
        <section aria-label={l('Calendar overview')}>
          {controls}
          {mode === 'Liste' ? list : grid}
        </section>
        <section class="panel day-detail">
          <div>
            <h2>{longDate.format(date(day))}</h2>
            <small>
              {format(day, { weekday: 'long' })} {l('· W')} {calendarWeek(day)}
              {day === today ? l(' · Today') : ''}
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
                  <p>{f.kind === 'choice' ? (value === 'yes' ? l('Yes') : l('No')) : value}</p>
                </div>
              )
            );
          })}
          {!body.trim() && !values.size && <p>{l('No entry for this day yet.')}</p>}
          {backlinks}
          <button onClick={write}>
            <PenLine />
            {l('Open in diary')}
          </button>
        </section>
      </div>
    </section>
  );
}
