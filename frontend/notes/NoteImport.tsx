import { usePages } from '../lists';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { message } from '../common';
import type { Book } from '../database';
import { NoteFolderFields, noteFolder, noteTitle } from './NoteFields';

export function markdownTitle(file: File) {
  return file.name.replace(/\.(md|markdown)$/i, '').slice(0, 160);
}

export async function readMarkdownFile(file: File) {
  if (file.size > 4 * 1024 * 1024) throw Error('Markdown-Datei größer als 4 MiB.');
  try {
    const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
    if (body.includes('\0')) throw Error();
    return body;
  } catch {
    throw Error('Keine lesbare UTF-8-Datei.');
  }
}

type ImportResult = { name: string; reason?: string };

export function NoteImport({
  book,
  files,
  folders,
  folder,
  imported,
  close,
}: {
  book: Book;
  files: File[];
  folders: string[];
  folder?: string;
  imported: (destination: string) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const [results, setResults] = useState<ImportResult[]>();
  const { visible, controls } = usePages(results ?? []);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState('');
  useLayoutEffect(() => dialog.current?.showModal(), []);
  useLayoutEffect(() => {
    if (results) summary.current?.focus();
  }, [results]);

  function dismiss() {
    dialog.current?.close();
    close();
  }

  async function run(form: FormData) {
    const element = dialog.current;
    if (!element || busy || results) return;
    let destination: string;
    try {
      destination = noteFolder(form);
    } catch (error) {
      fail(message(error));
      return;
    }

    fail('');
    setBusy(true);
    const titles = new Set(book.notes().map((note) => note.title.toLowerCase()));
    const log: ImportResult[] = [];
    for (const file of files) {
      const { name } = file;
      try {
        const title = noteTitle(markdownTitle(file));
        const key = title.toLowerCase();
        if (titles.has(key)) throw Error('Diesen Titel gibt es schon.');
        const body = await readMarkdownFile(file);
        // Navigation or an automatic lock can close the vault during the file read.
        if (!element.isConnected || !element.open) return;
        if (!book.saveNote(title, destination, body))
          throw Error('Die Notiz konnte im Tresor nicht gespeichert werden.');
        titles.add(key);
        log.push({ name });
      } catch (error) {
        if (!element.isConnected || !element.open) return;
        log.push({ name, reason: message(error) });
      }
    }
    if (log.some((result) => !result.reason)) imported(destination);
    setResults(log);
    setBusy(false);
  }

  const count = results?.filter((result) => !result.reason).length ?? 0;
  return (
    <dialog
      closedby="any"
      class="link-dialog note-import"
      aria-label="Markdown-Import"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) dismiss();
      }}
    >
      {results ? (
        <div class="stack">
          <h2 ref={summary} tabIndex={-1}>
            Import abgeschlossen
          </h2>
          <p>
            {count} importiert · {results.length - count} nicht importiert
          </p>
          {controls}
          <ul>
            {visible.map(({ name, reason }, index) => (
              <li key={index}>
                <strong>{name}</strong>
                <small>{reason ? 'Nicht importiert · ' + reason : 'Importiert'}</small>
              </li>
            ))}
          </ul>
          <button type="button" class="primary" onClick={dismiss}>
            Schließen
          </button>
        </div>
      ) : (
        <form
          class="stack"
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            void run(new FormData(event.currentTarget));
          }}
        >
          <h2>Markdown-Dateien importieren</h2>
          <p>{files.length} Dateien ausgewählt. Doppelte Titel werden übersprungen.</p>
          <fieldset class="stack" disabled={busy}>
            <NoteFolderFields folders={folders} folder={folder} />
          </fieldset>
          {error && <p role="alert">{error}</p>}
          {busy && <p role="status">Dateien werden importiert …</p>}
          <div class="row wrap">
            <button type="submit" class="primary" disabled={busy}>
              Importieren
            </button>
            <button type="button" disabled={busy} onClick={dismiss}>
              Abbrechen
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
