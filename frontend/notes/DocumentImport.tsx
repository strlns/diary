import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { l } from '../i18n';
import { importPreview } from '../markdown';
import { NoteFields, noteDetails } from './NoteFields';
import { readHtml, extractHtml, type HtmlResult } from './htmlImport';
import { ImportError, maxBody } from './importText';
import { incomplete } from './recipe';
import type { Book } from '../database';

type Props = {
  book: Book;
  folders: string[];
  folder?: string;
  file: File;
  active: () => boolean;
  close: () => void;
  saved: (id: number, destination: string) => void;
};

function titleSuggestion(text: string) {
  return text.slice(0, 160).replace(/[\uD800-\uDBFF]$/, '');
}

function check(body: string) {
  if (!body.trim()) return { html: '', error: l('Enter some text before importing.') };
  if (body.length > maxBody || body.includes('\0'))
    return { html: '', error: l('HTML import limit exceeded.') };
  try {
    const html = importPreview(body);
    if (html.trim()) return { html, error: '' };
  } catch {
    // Never log parser exceptions or untrusted source data.
  }
  return {
    html: '',
    error: l('Preview unavailable. Remove links, images and HTML or mark examples as code.'),
  };
}

export function DocumentImport({ book, file, folders, folder, active, close, saved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLInputElement>(null);
  const saving = useRef(false);
  const [data, setData] = useState<HtmlResult>();
  const [choice, choose] = useState(-1);
  const [suggestion, suggest] = useState('');
  const [body, write] = useState('');
  const [preview, show] = useState<ReturnType<typeof check>>();
  const [error, fail] = useState('');
  const [edited, mark] = useState(false);
  const [titleEdited, markTitle] = useState(false);
  const [editing, edit] = useState(false);

  function current() {
    return active() && dialog.current?.isConnected && dialog.current.open;
  }
  function load(result: HtmlResult, index: number) {
    const recipe = result.found[index - 1];
    const value = recipe?.body ?? (index === 0 ? result.body : '');
    if (!titleEdited) {
      const proposed = (recipe?.title || result.heading || file.name.replace(/\.html?$/i, ''))
        .replace(/\s+/g, ' ')
        .trim();
      suggest(proposed);
      if (title.current) title.current.value = titleSuggestion(proposed);
    }
    choose(index);
    write(value);
    const next = index < 0 ? undefined : check(value);
    show(next);
    edit(!!next?.error);
    fail('');
  }

  useLayoutEffect(() => {
    dialog.current?.showModal();
    void readHtml(file)
      .then((source) => {
        if (!current()) return;
        const result = extractHtml(source);
        setData(result);
        const only = result.found.length === 1 && result.found[0];
        load(
          result,
          only && !incomplete(only) ? 1 : result.found.length > 1 || !result.body ? -1 : 0,
        );
      })
      .catch((error) => {
        if (current())
          fail(error instanceof ImportError ? error.message : l('Unreadable UTF-8 file.'));
      });
  }, [file]);

  function cancel() {
    if (edited && !confirm(l('Discard your changes to the import?'))) return;
    dialog.current?.close();
    close();
  }
  function save(form: HTMLFormElement) {
    if (!current() || !preview?.html || saving.current) return;
    saving.current = true;
    let details;
    try {
      details = noteDetails(new FormData(form), book.notes());
    } catch (error) {
      saving.current = false;
      return fail((error as Error).message);
    }
    const id = book.saveNote(details.title, details.folder, body);
    if (!id) {
      saving.current = false;
      return fail(l('Couldn’t save the note in your vault.'));
    }
    dialog.current?.close();
    saved(id, details.folder);
  }
  const recipe = data?.found[choice - 1];
  return (
    <dialog
      class="link-dialog document-import"
      ref={dialog}
      aria-label={l('Review import')}
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
    >
      <form
        class="stack"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          save(e.currentTarget);
        }}
        onInput={(e) => {
          if (!(e.target instanceof HTMLSelectElement && e.target.name === '')) mark(true);
          fail('');
          if (e.target === title.current) markTitle(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault();
        }}
      >
        <h2>{l('Review import')}</h2>
        <small>
          {l(
            'Local preview only. Locking or reloading discards it. Only the new note will sync, encrypted.',
          )}
        </small>
        {!data && !error && <p role="status">{l('Reading HTML …')}</p>}
        {data && (
          <>
            {!!data.found.length && (
              <label>
                {l('Content to import')}
                <select
                  value={choice}
                  onChange={(e) => {
                    const index = Number(e.currentTarget.value);
                    if (
                      body !== (recipe?.body ?? (choice === 0 ? data.body : '')) &&
                      !confirm(l('Discard your text corrections?'))
                    ) {
                      e.currentTarget.value = String(choice);
                      return;
                    }
                    load(data, index);
                  }}
                >
                  {choice < 0 && (
                    <option value="-1" disabled>
                      {l('Choose a recipe or page text')}
                    </option>
                  )}
                  {data.found.map((r, i) => (
                    <option key={i + 1} value={i + 1}>
                      {l('Recipe')} {i + 1} · {r.title.slice(0, 160) || l('Untitled')}
                      {incomplete(r) ? ' · ' + l('Incomplete') : ''}
                    </option>
                  ))}
                  {data.body && <option value="0">{l('Page text')}</option>}
                </select>
              </label>
            )}
            <div class="import-notices" aria-live="polite">
              {data.invalid > 0 && (
                <small>
                  {l('Unreadable metadata or empty recipes skipped: {count}', {
                    count: data.invalid,
                  })}
                </small>
              )}
              {data.omitted && <small>{l('Images, media and form controls omitted.')}</small>}
              {choice === 0 && (
                <small>{l('Page text may include navigation or hidden content.')}</small>
              )}
              {choice === 0 && data.simplified && (
                <small>
                  {l('Complex table found. Check the simplified text and column order.')}
                </small>
              )}
              {recipe && <small>{l('Compare amounts and steps with the original recipe.')}</small>}
              {recipe?.missingIngredients && <small>{l('Ingredients missing.')}</small>}
              {recipe?.missingSteps && <small>{l('Instructions missing.')}</small>}
              {!!recipe?.skipped && (
                <small>
                  {l('Skipped ingredients or steps: {count}', { count: recipe.skipped })}
                </small>
              )}
              {!titleEdited && suggestion.length > 160 && (
                <small>{l('Title shortened to 160 characters.')}</small>
              )}
            </div>
            <div class="import-fields">
              <NoteFields
                titleField={title}
                title={titleSuggestion(suggestion)}
                folder={folder}
                folders={folders}
              />
            </div>
            {choice >= 0 && (
              <>
                <div class="row wrap">
                  <button
                    type="button"
                    class="import-edit"
                    aria-pressed={editing}
                    onClick={() => edit(!editing)}
                  >
                    {editing ? l('Preview') : l('Edit Markdown')}
                  </button>
                  <button
                    type="button"
                    disabled={!!preview?.html}
                    onClick={() => {
                      const result = check(body);
                      show(result);
                      edit(!!result.error);
                    }}
                  >
                    {l('Update preview')}
                  </button>
                </div>
                <div class={'import-body' + (editing ? ' editing' : '')}>
                  <label>
                    {l('Markdown view')}
                    <textarea
                      value={body}
                      spellcheck={false}
                      autoCorrect="off"
                      onInput={(e) => {
                        write(e.currentTarget.value);
                        show(undefined);
                        edit(true);
                      }}
                    />
                  </label>
                  <section class="stack" aria-label={l('Preview')}>
                    <strong>{l('Preview')}</strong>
                    {preview?.html ? (
                      <article tabIndex={0} dangerouslySetInnerHTML={{ __html: preview.html }} />
                    ) : (
                      <p>{l('Update the preview before saving.')}</p>
                    )}
                  </section>
                </div>
                {preview?.error && <p role="alert">{preview.error}</p>}
              </>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div class="row wrap import-actions">
          {data && (
            <button class="primary" type="submit" disabled={!preview?.html}>
              {l('Create as new note')}
            </button>
          )}
          <button type="button" onClick={cancel}>
            {l('Cancel')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
