import { l, language, changes } from '../i18n.ts';
import { usePages, useListSearch } from '../lists';
import { BookMarked, FileText, Folder, FolderOpen, FolderMinus, Folders, Pin } from 'lucide-preact';
import type { Book, Note } from '../database';
import { OverflowText } from '../OverflowText';
import { Fragment } from 'preact';

const collator = () => new Intl.Collator(language, { numeric: true, sensitivity: 'base' });
const dateFormats = () => ({
  list: new Intl.DateTimeFormat(language, { dateStyle: 'short' }),
  detail: new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }),
});
export let titleOrder = collator();
let dates = dateFormats();
changes.addEventListener('change', () => {
  titleOrder = collator();
  dates = dateFormats();
});
type Pins = ReturnType<Book['pins']>;
export type NoteSort = 'title' | 'folder' | 'created_at' | 'updated_at';
export const noteSorts: Record<NoteSort, string> = {
  title: 'Name',
  folder: 'Folder',
  created_at: 'Created',
  updated_at: 'Last modified',
};

function compareNotes(a: Note, b: Note, sort: NoteSort, descending: boolean) {
  const direction = descending ? -1 : 1;
  if (sort === 'created_at' || sort === 'updated_at') {
    const first = a[sort],
      second = b[sort];
    if (first == null || second == null) {
      if (first != null) return -1;
      if (second != null) return 1;
    } else if (first !== second) return direction * (first - second);
  }
  if (sort === 'folder' && a.folder !== b.folder)
    return direction * (titleOrder.compare(a.folder, b.folder) || (a.folder < b.folder ? -1 : 1));
  return (sort === 'title' ? direction : 1) * titleOrder.compare(a.title, b.title) || a.id - b.id;
}

export function NoteDate({
  value,
  detailed = false,
}: {
  value?: number | null;
  detailed?: boolean;
}) {
  if (value == null || !Number.isFinite(new Date(value).getTime())) return <>{l('Date unknown')}</>;
  const date = new Date(value);
  return (
    <time dateTime={date.toISOString()}>{(detailed ? dates.detail : dates.list).format(date)}</time>
  );
}

export function directory(
  notes: Note[],
  pins: Pins,
  folder: string | undefined,
  query: string,
  fullText = false,
  sort: NoteSort = 'title',
  descending = false,
) {
  const paths = new Set<string>();
  for (const { folder: path } of notes) {
    paths.add(path);
    for (let i = path.indexOf('/'); i >= 0; i = path.indexOf('/', i + 1))
      paths.add(path.slice(0, i));
  }
  const folders = [...paths]
    .filter(Boolean)
    .sort(
      (a, b) =>
        Number(pins.folders.has(b)) - Number(pins.folders.has(a)) || titleOrder.compare(a, b),
    );
  const term = query.toLowerCase();
  const matches = notes
    .filter(
      (n) =>
        (folder === undefined ||
          n.folder === folder ||
          (folder && n.folder.startsWith(folder + '/'))) &&
        (!term ||
          n.title.toLowerCase().includes(term) ||
          (fullText && n.body.toLowerCase().includes(term))),
    )
    .sort(
      (a, b) =>
        Number(pins.notes.has(b.id)) - Number(pins.notes.has(a.id)) ||
        compareNotes(a, b, sort, descending),
    );
  return { paths, folders, matches };
}

export function FolderList({
  folders,
  folder,
  filter,
  pins,
  unfiled,
  nested = false,
}: {
  folders: string[];
  folder?: string;
  filter: (path?: string) => void;
  pins: Pins;
  unfiled: boolean;
  nested?: boolean;
}) {
  const { input, matches } = useListSearch(folders, l('Search folders'), folder);
  const visible = folders.filter(matches);
  const visiblePaths = new Set(visible);
  return (
    <div class="folder-list list" aria-label={l('Folder')}>
      {input}
      {[undefined, ...(unfiled ? [''] : []), ...visible].map((path) => {
        const active = folder === path;
        const label = path === undefined ? l('All folders') : path || l('No folder');
        const parent = path?.slice(0, Math.max(0, path.lastIndexOf('/')));
        const showLeaf = nested && !!parent && visiblePaths.has(parent) && !pins.folders.has(label);
        const Icon =
          path === undefined
            ? Folders
            : path === ''
              ? FolderMinus
              : pins.folders.has(path)
                ? Pin
                : active
                  ? FolderOpen
                  : Folder;
        return (
          <button
            type="button"
            key={path === undefined ? 'all' : 'f' + path}
            aria-pressed={active}
            aria-label={showLeaf ? label : undefined}
            style={
              showLeaf ? { '--folder-depth': Math.min(3, label.split('/').length - 1) } : undefined
            }
            onClick={() => filter(path)}
          >
            <Icon />
            <OverflowText
              text={showLeaf ? label.slice(label.lastIndexOf('/') + 1) : label}
              fullText={showLeaf ? label : undefined}
            />
          </button>
        );
      })}
    </div>
  );
}

export function NoteList({
  matches,
  pins,
  current,
  select,
  empty,
  sort,
  descending,
}: {
  matches: Note[];
  pins: Pins;
  current?: number;
  select: (note: Note) => void;
  empty: string;
  sort?: NoteSort;
  descending?: boolean;
}) {
  const { controls, visible } = usePages(
    matches,
    80,
    [current, matches.length, matches[0]?.id, matches.at(-1)?.id, sort, descending].join('/'),
    matches.findIndex((n) => n.id === current),
  );
  return (
    <div class="list note-list">
      {controls}
      {visible.map((n, index) => {
        const dateField = sort === 'created_at' ? 'created_at' : 'updated_at';
        const showDate = sort !== undefined && n[dateField] != null;
        const dateId = 'note-list-date-' + n.id;
        const pinned = pins.notes.has(n.id);
        const grouped = sort === 'folder' && !pinned;
        const previous = visible[index - 1];
        const groupStart =
          grouped && (!previous || pins.notes.has(previous.id) || previous.folder !== n.folder);
        const description = l(noteSorts[dateField]);
        return (
          <Fragment key={n.id}>
            {groupStart && <small class="note-folder-heading">{n.folder || l('No folder')}</small>}
            <button
              type="button"
              aria-pressed={current === n.id}
              aria-describedby={showDate ? dateId : undefined}
              class={grouped ? 'note-in-folder' : undefined}
              aria-label={grouped ? [n.title, n.folder].filter(Boolean).join(' · ') : undefined}
              onClick={() => select(n)}
            >
              {pinned ? (
                <Pin aria-label={l('Pinned')} />
              ) : current === n.id ? (
                <BookMarked />
              ) : (
                <FileText />
              )}
              <span class="note-label">
                <OverflowText text={n.title} />
                {((n.folder && !grouped) || showDate) && (
                  <small class="note-list-meta">
                    {n.folder && !grouped && <OverflowText text={n.folder} />}
                    {showDate && (
                      <span hidden id={dateId}>
                        {description} <NoteDate value={n[dateField]} />
                      </span>
                    )}
                    {showDate && (
                      <span aria-hidden="true" title={description} class="note-list-date">
                        <NoteDate value={n[dateField]} />
                      </span>
                    )}
                  </small>
                )}
              </span>
            </button>
          </Fragment>
        );
      })}
      {!matches.length && <small>{empty}</small>}
    </div>
  );
}
