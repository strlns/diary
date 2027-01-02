import { l } from '../i18n.ts';
import { Checkbox } from '../Checkbox';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Book } from '../database';
import { Plus, CalendarDays } from 'lucide-preact';
import { directory, FolderList, NoteList } from '../notes/NoteBrowser';
import { NoteFields, noteDetails } from '../notes/NoteFields';
import { daySuggestion, calendarDate, selectedDay, writtenDate } from '../noteDates';
import { linkId, linkLabel, noteLink } from '../noteLinks';
import type { VisualLink } from './VisualEditor';

export function LinkDialog({
  link,
  create,
  initialFolder,
  book,
  save,
  close,
}: {
  link: VisualLink;
  create?: boolean;
  initialFolder?: string;
  book: Book;
  save: (value: string, noteTitle?: string) => void;
  close: () => void;
}) {
  const [notes] = useState(() => book.notes());
  const [pins] = useState(() => book.pins());
  const [folder, filter] = useState<string>();
  const [query, search] = useState('');
  const { folders, paths, matches } = directory(notes, pins, folder, query);
  const suggestion = daySuggestion(query.trim().toLowerCase());
  const titleField = useRef<HTMLInputElement>(null);
  const oldId = linkId(link.target);
  const oldNote = notes.find((n) => (oldId ? n.link_id === oldId : n.title === link.target));
  const [kind, choose] = useState(
    create
      ? 'new'
      : link.target.startsWith('diary-day:')
        ? 'day'
        : /^https?:\/\//i.test(link.target)
          ? 'web'
          : 'note',
  );

  const [day, setDay] = useState(
    link.target.startsWith('diary-day:') ? link.target.slice(10) : (selectedDay(link.label) ?? ''),
  );
  const [url, setUrl] = useState(/^https?:\/\//i.test(link.target) ? link.target : '');
  const [useTitle, setUseTitle] = useState(
    create || !link.label.trim() || link.label === oldId || link.label === oldNote?.title,
  );
  const [label, setLabel] = useState(link.label);
  const [error, fail] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  useLayoutEffect(() => {
    if (kind === 'new') titleField.current?.focus();
    fail('');
  }, [kind]);
  const heading = link.target ? l('Edit link') : l('Insert link');
  function commit(value: string, noteTitle?: string) {
    // Native textarea insertion needs focus outside the modal.
    const element = dialog.current!;
    element.close();
    try {
      save(value, noteTitle);
    } catch (error) {
      if (element.isConnected) element.showModal();
      throw error;
    }
  }
  function commitNote(id: string, title: string) {
    if (useTitle) return commit(noteLink(id), title);
    if (!label.trim() || /[\r\n]/.test(label)) throw Error(l('Enter a single line of link text.'));
    commit('[' + linkLabel(label) + '](diary-note:' + id + ')', title);
  }
  function pick(id: number) {
    const selected = notes.find((n) => n.id === id);
    const target = selected && book.ensureLinkId(selected);
    if (!target) throw Error(l('Select a note.'));
    commitNote(target, selected.title);
  }
  function run(action: () => void) {
    try {
      action();
    } catch (e) {
      fail(e instanceof Error ? e.message : l('Couldn’t change the link.'));
    }
  }
  return (
    <dialog
      closedby="any"
      ref={dialog}
      class="link-dialog"
      aria-label={heading}
      onClose={(e) => {
        if (!e.currentTarget.open) close();
      }}
    >
      <form
        class="stack"
        autoComplete="off"
        onInput={() => fail('')}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          run(() => {
            if (kind === 'new') {
              const note = {
                ...noteDetails(form, book.notes()),
                body: String(form.get('body') ?? ''),
              };
              book.insertLinkedNote(note, (value) => commitNote(value.slice(2, -2), note.title));
            } else if (kind === 'note') {
              if (suggestion && !matches.some((n) => n.title.toLowerCase() === query.toLowerCase()))
                commit(suggestion.apply);
              else {
                const exact = matches.find(
                  (n) => n.title.toLowerCase() === query.trim().toLowerCase(),
                );
                const current = matches.find((n) => n.id === oldNote?.id);
                pick((exact ?? current ?? matches[0])?.id);
              }
            } else if (kind === 'day') {
              const date = calendarDate(day);
              if (!date) throw Error(l('Choose a valid calendar day.'));
              commit(
                '[' +
                  (selectedDay(link.label) === day ? link.label : writtenDate(date)) +
                  '](diary-day:' +
                  day +
                  ')',
              );
            } else {
              const target = new URL(url);
              if (!['https:', 'http:'].includes(target.protocol))
                throw Error(l('Use an HTTP or HTTPS address.'));
              const address = target.href.replaceAll('(', '%28').replaceAll(')', '%29');
              commit('[' + linkLabel(label.trim() || address) + '](' + address + ')');
            }
          });
        }}
      >
        <div class="row wrap">
          <h2 class="grow">{heading}</h2>
          <select
            aria-label={l('Link type')}
            value={kind}
            onChange={(e) => choose(e.currentTarget.value)}
          >
            <option value="note">{l('Note')}</option>
            <option value="new">{l('New note')}</option>
            <option value="day">{l('Calendar day')}</option>
            <option value="web">{l('Web address')}</option>
          </select>
        </div>
        {(kind === 'note' || kind === 'new') && (
          <>
            <Checkbox
              label={l('Use note title as link text')}
              checked={useTitle}
              onChange={setUseTitle}
            />
            {!useTitle && (
              <label>
                {l('Link text')}
                <input value={label} onInput={(e) => setLabel(e.currentTarget.value)} />
              </label>
            )}
          </>
        )}
        {kind === 'note' && (
          <>
            <div class="row wrap">
              <input
                autoFocus
                class="grow"
                type="search"
                aria-label={l('Note or calendar day')}
                placeholder={l('Note or date')}
                value={query}
                maxLength={160}
                onInput={(e) => search(e.currentTarget.value)}
              />
              <button type="button" onClick={() => choose('new')}>
                <Plus />
                {l('New note')}
              </button>
            </div>
            {suggestion && (
              <button type="button" onClick={() => run(() => commit(suggestion.apply))}>
                <CalendarDays />
                {suggestion.label}
              </button>
            )}
            <div class="directory">
              {folders.length > 0 && (
                <FolderList
                  folders={folders}
                  pins={pins}
                  folder={folder}
                  filter={filter}
                  unfiled={paths.has('')}
                />
              )}
              <NoteList
                matches={matches}
                pins={pins}
                current={oldNote?.id}
                select={(n) => run(() => pick(n.id))}
                empty={notes.length ? l('No results') : l('No notes yet')}
              />
            </div>
          </>
        )}
        {kind === 'new' && (
          <>
            <NoteFields
              folders={folders}
              folder={folder ?? initialFolder}
              title={query.trim() || (!link.target ? link.label.trim() : '')}
              titleField={titleField}
            />
            <label>
              {l('Content (Markdown, optional)')}
              <textarea name="body" rows={4} />
            </label>
          </>
        )}
        {kind === 'day' && (
          <label>
            {l('Calendar day')}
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
              {l('Web address')}
              <input
                required
                type="url"
                value={url}
                onInput={(e) => setUrl(e.currentTarget.value)}
              />
            </label>
            <label>
              {l('Link text')}
              <input value={label} onInput={(e) => setLabel(e.currentTarget.value)} />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button type="submit" hidden={kind === 'note'} class="primary">
            {kind === 'new' ? l('Create and link') : l('Save link')}
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            {l('Cancel')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
