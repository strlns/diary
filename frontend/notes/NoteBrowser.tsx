import { usePages, useListSearch } from '../lists';
import { BookMarked, FileText, Folder, FolderOpen, FolderMinus, Folders, Pin } from 'lucide-preact';
import type { Book, Note } from '../database';
import { OverflowText } from '../OverflowText';

export const titleOrder = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
type Pins = ReturnType<Book['pins']>;

export function directory(
  notes: Note[],
  pins: Pins,
  folder: string | undefined,
  query: string,
  fullText = false,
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
        titleOrder.compare(a.title, b.title) ||
        a.id - b.id,
    );
  return { paths, folders, matches };
}

export function FolderList({
  folders,
  folder,
  filter,
  pins,
  unfiled,
}: {
  folders: string[];
  folder?: string;
  filter: (path?: string) => void;
  pins: Pins;
  unfiled: boolean;
}) {
  const { input, matches } = useListSearch(folders, 'Ordner suchen', folder);
  return (
    <div class="folder-list list" aria-label="Ordner">
      {input}
      {[undefined, ...(unfiled ? [''] : []), ...folders.filter(matches)].map((path) => {
        const active = folder === path;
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
            onClick={() => filter(path)}
          >
            <Icon />
            <OverflowText text={path === undefined ? 'Alle Ordner' : path || 'Ohne Ordner'} />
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
}: {
  matches: Note[];
  pins: Pins;
  current?: number;
  select: (note: Note) => void;
  empty: string;
}) {
  const { controls, visible } = usePages(
    matches,
    80,
    [current, matches.length, matches[0]?.id, matches.at(-1)?.id].join('/'),
    matches.findIndex((n) => n.id === current),
  );
  return (
    <div class="list note-list">
      {controls}
      {visible.map((n) => (
        <button type="button" key={n.id} aria-pressed={current === n.id} onClick={() => select(n)}>
          {pins.notes.has(n.id) ? (
            <Pin aria-label="Angeheftet" />
          ) : current === n.id ? (
            <BookMarked />
          ) : (
            <FileText />
          )}
          <span class="note-label">
            <OverflowText text={n.title} />
            {n.folder && (
              <small>
                <OverflowText text={n.folder} />
              </small>
            )}
          </span>
        </button>
      ))}
      {!matches.length && <small>{empty}</small>}
    </div>
  );
}
