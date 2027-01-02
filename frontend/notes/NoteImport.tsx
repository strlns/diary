import { l } from '../i18n.ts';
import { usePages } from '../lists';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { message } from '../common';
import type { Book } from '../database';
import { NoteFolderFields, noteFolder, noteTitle } from './NoteFields';

export function markdownTitle(file: File) {
  return file.name.replace(/\.(md|markdown)$/i, '').slice(0, 160);
}

export async function readMarkdownFile(file: File) {
  if (/\.(html?|pdf)$/i.test(file.name)) throw Error(l('Select a Markdown file.'));
  if (file.size > 4 * 1024 * 1024) throw Error(l('Markdown file exceeds 4 MiB.'));
  try {
    const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
    if (body.includes('\0')) throw Error();
    return body;
  } catch {
    throw Error(l('Unreadable UTF-8 file.'));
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
        if (titles.has(key)) throw Error(l('This title is already in use.'));
        const body = await readMarkdownFile(file);
        // Navigation or an automatic lock can close the vault during the file read.
        if (!element.isConnected || !element.open) return;
        if (!book.saveNote(title, destination, body))
          throw Error(l('Couldn’t save the note in your vault.'));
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
      aria-label={l('Markdown import')}
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) dismiss();
      }}
    >
      {results ? (
        <div class="stack">
          <h2 ref={summary} tabIndex={-1}>
            {l('Import complete')}
          </h2>
          <p>
            {l('{count} imported · {skipped} skipped', { count, skipped: results.length - count })}
          </p>
          {controls}
          <ul>
            {visible.map(({ name, reason }, index) => (
              <li key={index}>
                <strong>{name}</strong>
                <small>{reason ? l('Skipped · ') + reason : l('Imported')}</small>
              </li>
            ))}
          </ul>
          <button type="button" class="primary" onClick={dismiss}>
            {l('Close')}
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
          <h2>{l('Import Markdown files')}</h2>
          <p>
            {files.length} {l('files selected. Duplicate titles will be skipped.')}
          </p>
          <fieldset class="stack" disabled={busy}>
            <NoteFolderFields folders={folders} folder={folder} />
          </fieldset>
          {error && <p role="alert">{error}</p>}
          {busy && <p role="status">{l('Importing files …')}</p>}
          <div class="row wrap">
            <button type="submit" class="primary" disabled={busy}>
              {l('Import')}
            </button>
            <button type="button" disabled={busy} onClick={dismiss}>
              {l('Cancel')}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
