import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Book } from '../database';
import { calendarDate, selectedDay, writtenDate } from '../noteDates';
import { linkId, linkLabel, noteLink } from '../noteLinks';
import type { VisualLink } from './VisualEditor';

export function VisualLinkDialog({
  link,
  book,
  save,
  close,
}: {
  link: VisualLink;
  book: Book;
  save: (value: string) => void;
  close: () => void;
}) {
  const notes = book.notes();
  const oldId = linkId(link.target);
  const oldNote = notes.find((n) => (oldId ? n.link_id === oldId : n.title === link.target));
  const [kind, choose] = useState(
    link.target.startsWith('diary-day:')
      ? 'day'
      : /^https?:\/\//i.test(link.target)
        ? 'web'
        : 'note',
  );
  const [note, setNote] = useState(oldNote?.id ?? 0);
  const [day, setDay] = useState(
    link.target.startsWith('diary-day:') ? link.target.slice(10) : (selectedDay(link.label) ?? ''),
  );
  const [url, setUrl] = useState(/^https?:\/\//i.test(link.target) ? link.target : '');
  const [label, setLabel] = useState(link.label);
  const [error, fail] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-label="Link bearbeiten" onClose={close}>
      <form
        class="stack"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            if (kind === 'note') {
              const selected = notes.find((n) => n.id === note);
              const id = selected && book.ensureLinkId(selected);
              if (!selected || !id) throw Error('Wähle eine Notiz.');
              save(noteLink(id));
            } else if (kind === 'day') {
              const date = calendarDate(day);
              if (!date) throw Error('Wähle einen gültigen Kalendertag.');
              save(
                '[' +
                  (selectedDay(link.label) === day ? link.label : writtenDate(date)) +
                  '](diary-day:' +
                  day +
                  ')',
              );
            } else {
              const target = new URL(url);
              if (!['https:', 'http:'].includes(target.protocol))
                throw Error('Verwende eine HTTP- oder HTTPS-Adresse.');
              const address = target.href.replaceAll('(', '%28').replaceAll(')', '%29');
              save('[' + linkLabel(label.trim() || address) + '](' + address + ')');
            }
          } catch (e) {
            fail(e instanceof Error ? e.message : 'Link konnte nicht geändert werden.');
          }
        }}
      >
        <label>
          Zieltyp
          <select value={kind} onChange={(e) => choose(e.currentTarget.value)}>
            <option value="note">Notiz</option>
            <option value="day">Kalendertag</option>
            <option value="web">Webadresse</option>
          </select>
        </label>
        {kind === 'note' && (
          <label>
            Notiz
            <select
              required
              value={note || ''}
              onChange={(e) => setNote(Number(e.currentTarget.value))}
            >
              <option value="">Notiz auswählen</option>
              {notes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                  {n.folder && ' · ' + n.folder}
                </option>
              ))}
            </select>
          </label>
        )}
        {kind === 'day' && (
          <label>
            Kalendertag
            <input
              required
              type="date"
              value={day}
              onInput={(e) => setDay(e.currentTarget.value)}
            />
          </label>
        )}
        {kind === 'web' && (
          <>
            <label>
              Webadresse
              <input
                required
                type="url"
                value={url}
                onInput={(e) => setUrl(e.currentTarget.value)}
              />
            </label>
            <label>
              Linktext
              <input value={label} onInput={(e) => setLabel(e.currentTarget.value)} />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button type="submit" class="primary">
            Link speichern
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Abbrechen
          </button>
        </div>
      </form>
    </dialog>
  );
}
