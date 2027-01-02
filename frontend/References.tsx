import { l } from './i18n.ts';
import { usePages } from './lists';
import { OverflowText } from './OverflowText';
import { useMemo } from 'preact/hooks';
import { date, longDate } from './calendarDates';
import type { Book, Note } from './database';
import { markdown } from './markdown';
import type { NoteTarget } from './noteLinks';

export function linkedNote(notes: Note[], link: NoteTarget) {
  if ('id' in link) return notes.find((n) => n.link_id === link.id);
  const exact = notes.find((n) => n.title === link.title);
  const matches = notes.filter((n) => n.title.toLowerCase() === link.title.toLowerCase());
  return exact ?? (matches.length === 1 ? matches[0] : undefined);
}

type Origin = { id: number; title: string } | { day: string };
type Navigation = { note: (id: number) => void; openDay: (day: string) => void };

export function sources(
  book: Book,
  marker: string,
  visit: (origin: Origin, links: ReturnType<typeof markdown>) => void,
) {
  const { notes, days } = book.linkSources(marker);
  for (const { id, title, body } of notes) visit({ id, title }, markdown(body));
  for (const { day, body } of days) visit({ day }, markdown(body));
}

export function Origins({ items, note, openDay }: Navigation & { items: Origin[] }) {
  const { visible, controls } = usePages(items, 30);
  return (
    <>
      {controls}
      {visible.map((item) =>
        'day' in item ? (
          <button onClick={() => openDay(item.day)}>{longDate.format(date(item.day))}</button>
        ) : (
          <button onClick={() => note(item.id)}>
            <OverflowText text={item.title} />
          </button>
        ),
      )}
    </>
  );
}

export function Backlinks({
  book,
  target,
  ...nav
}: Navigation & { book: Book; target: number | string }) {
  const items = useMemo(() => {
    const result: Origin[] = [];
    const notes = typeof target === 'number' ? book.notes() : [];
    sources(
      book,
      typeof target === 'string' ? 'diary-day:' + target : 'diary-note:',
      (origin, links) => {
        if (('day' in origin ? origin.day : origin.id) === target) return;
        if (
          typeof target === 'string'
            ? links.days.has(target)
            : links.targets.some((t) => linkedNote(notes, t)?.id === target)
        )
          result.push(origin);
      },
    );
    return result;
  }, [book, target]);
  return items.length ? (
    <div class="row wrap backlinks">
      <small>{l('Backlinks')}</small>
      <Origins items={items} {...nav} />
    </div>
  ) : null;
}
export type { Origin, Navigation };
