import type { AccountProfile } from '../Profile';
import type { DefaultEditor, MarkdownMode } from '../editor/MarkdownTabs';
import { ResizeHandle } from '../ResizeHandle';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import {
  Expand,
  Shrink,
  ChevronLeft,
  ChevronRight,
  AlignLeft,
  ListChecks,
  SlidersHorizontal,
} from 'lucide-preact';
import { type Book } from '../database';
import { JournalMarkdown } from './JournalMarkdown';
import type { NoteTarget } from '../noteLinks';

import { Backlinks } from '../References';
import { YearDay } from './YearDay';
import { Calendar } from './Calendar';
import { iso, offset, date, format, calendarWeek } from '../calendarDates';

type Props = {
  chooseNote: (id: number) => void;
  large: boolean;
  enlarge: (active: boolean) => void;
  overview: boolean;
  showCalendar: () => void;
  writeDay: () => void;
  book: Book;
  csrf: string;
  day: string;
  month: string;
  browse: (month: string) => void;
  select: (day: string) => void;
  notes: () => void;
  fields: () => void;
  openNote: (target: NoteTarget) => void;
  openDay: (day: string) => void;
  account: AccountProfile;
  defaultEditor: DefaultEditor;
  readOlderEntries: boolean;
  initialMode?: MarkdownMode;
  rememberMode: (mode: MarkdownMode) => void;
};
export function Journal({
  large,
  enlarge,
  chooseNote,
  overview,
  showCalendar,
  writeDay,
  book,
  csrf,
  day,
  month,
  browse,
  select,
  notes,
  fields,
  openNote,
  openDay,
  account,
  defaultEditor,
  readOlderEntries,
  initialMode,
  rememberMode,
}: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const focusDay = useRef(false);
  useLayoutEffect(() => {
    if (!overview && focusDay.current) {
      focusDay.current = false;
      heading.current?.focus();
    }
  }, [overview]);
  const first = month + '-01';
  const config = book.fields();
  const values = new Map(book.answers(day).map((a) => [a.field, a.value]));
  const [today, setToday] = useState(iso);
  useLayoutEffect(() => {
    let timer: number;
    function updateDay() {
      clearTimeout(timer);
      setToday(iso());
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timer = window.setTimeout(updateDay, midnight.getTime() - Date.now() + 100);
    }
    updateDay();
    document.addEventListener('visibilitychange', updateDay);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', updateDay);
    };
  }, []);
  const readOnly = readOlderEntries && day < offset(today, -2);
  const jump = (value: string) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(value) || value < '1000-01-01' || value > '9999-12-31') return;
    select(value);
  };
  function shift(n: number) {
    const d = date(first);
    d.setMonth(d.getMonth() + n);
    if (d.getFullYear() >= 1000 && d.getFullYear() <= 9999) browse(iso(d).slice(0, 7));
  }
  // Keep the keyboard handler in sync with the displayed date before the next keydown.
  useLayoutEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        document.querySelector('.workspace[inert], dialog[open]') ||
        (e.target as HTMLElement).closest('input,textarea,select,[contenteditable]') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      if (!e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        jump(offset(day, e.key === 'ArrowUp' ? -7 : 7));
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const n = e.key === 'ArrowLeft' ? -1 : 1;
        if (e.shiftKey) shift(n);
        else jump(offset(day, n));
      }
      if (e.key.toLowerCase() === 'h') jump(iso());
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [day, month]);

  const backlinks = <Backlinks book={book} target={day} note={chooseNote} openDay={openDay} />;
  const calendar = (
    <Calendar
      backlinks={backlinks}
      book={book}
      month={month}
      day={day}
      jump={jump}
      shift={shift}
      overview={overview}
      expand={showCalendar}
      write={() => {
        focusDay.current = true;
        jump(day);
        writeDay();
      }}
    />
  );
  if (overview) return calendar;
  const toggleLabel = large ? 'Großansicht schließen' : 'Tagesnotizen vergrößern';
  return (
    <div class={large ? 'journal large' : 'journal'}>
      {calendar}
      <ResizeHandle pane="calendar" />
      <section class="entry" key={day}>
        <header class="row heading">
          <div class="grow">
            <h1 ref={heading} tabIndex={-1}>
              {format(day, { weekday: 'short', day: 'numeric', month: 'long' })}
              <span class="heading-year"> {day.slice(0, 4)}</span>
            </h1>
            <small>
              {day === today ? 'Heute · ' : ''}
              <label htmlFor="journal-markdown">Tagesnotizen</label> · KW&nbsp;{calendarWeek(day)}
            </small>
          </div>
          <YearDay day={day} />
          <button
            class="icon enlarge"
            aria-label={toggleLabel}
            aria-pressed={large}
            onClick={() => {
              enlarge(!large);
              heading.current?.scrollIntoView({ block: 'start' });
            }}
          >
            {large ? <Shrink /> : <Expand />}
          </button>
          <button class="icon" aria-label="Voriger Tag" onClick={() => jump(offset(day, -1))}>
            <ChevronLeft />
          </button>
          <button class="icon" aria-label="Nächster Tag" onClick={() => jump(offset(day, 1))}>
            <ChevronRight />
          </button>
        </header>
        <JournalMarkdown
          book={book}
          csrf={csrf}
          day={day}
          openNote={openNote}
          openDay={openDay}
          account={account}
          defaultEditor={defaultEditor}
          readOnly={readOnly}
          initialMode={initialMode}
          rememberMode={rememberMode}
        />
        {backlinks}
        {config
          .filter((f) => !f.archived)
          .map((f) => {
            const value = values.get(f.id) ?? '';
            return f.kind === 'text' ? (
              <label key={f.id}>
                <span>
                  <AlignLeft />
                  {f.name}
                </span>
                <textarea
                  readOnly={readOnly}
                  autoComplete="off"
                  rows={2}
                  placeholder="Text eintragen …"
                  value={value}
                  onInput={(e) => book.answer(day, f, e.currentTarget.value)}
                />
              </label>
            ) : (
              <div key={f.id} class="question" role="group" aria-label={f.name}>
                <span>
                  <ListChecks />
                  {f.name}
                </span>
                <div class="options">
                  {[
                    ['', 'Offen'],
                    ['yes', 'Ja'],
                    ['no', 'Nein'],
                  ].map(([v, label]) => (
                    <button
                      disabled={readOnly}
                      aria-pressed={value === v}
                      onClick={() => book.answer(day, f, v)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        {config
          .filter((f) => f.archived && values.has(f.id))
          .map((f) => (
            <div class="archived">
              <small>{f.name} · archiviert</small>
              <p>
                {f.kind === 'text' ? values.get(f.id) : values.get(f.id) === 'yes' ? 'Ja' : 'Nein'}
              </p>
            </div>
          ))}
        <div class="row wrap">
          <button class="plain" onClick={notes}>
            <AlignLeft />
            Zu den Notizen
          </button>
          <button class="plain" onClick={fields}>
            <SlidersHorizontal />
            Felder anpassen
          </button>
        </div>
      </section>
    </div>
  );
}
