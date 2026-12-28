import { ResizeHandle } from '../ResizeHandle';
import { useModeSwitch, MarkdownTabs, type MarkdownMode } from '../editor/MarkdownTabs';
import { VisualEditor } from '../editor/VisualEditor';
import { afterVisualBlock, standaloneImage, type VisualBlock } from '../editor/visualSource';
import { VisualDiaryTools } from '../editor/VisualDiaryTools';
import { VisualImageSize } from '../editor/VisualImageSize';
import { VisualTable } from '../editor/VisualTable';
import { render } from 'preact';
import type { EditorView } from '@codemirror/view';
import { tablesIn, unsupported } from '../editor/tableSource';
import { tableSession } from '../editor/tableSession';
import type { AccountProfile } from '../Profile';
import { decodeImage, loadImage } from '../images';
import { useEffect, useState, useRef, useLayoutEffect, useMemo } from 'preact/hooks';
import {
  Pin,
  BookMarked,
  ChevronDown,
  Download,
  Scaling,
  Pencil,
  FileText,
  FileSliders,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-preact';
import type { Book, Note } from '../database';
import { NoteEditor, type EditorImages } from './NoteEditor';
import { markdown } from '../markdown';
import { saveFile } from '../common';
import type { LinkDraft, NoteTarget } from '../noteLinks';

type NoteForm = Partial<Note> & {
  selection?: { action: 'link' | 'move'; source: Note; from: number; to: number };
};

function selectionForm(source: Note, from: number, to: number, action: 'link' | 'move'): NoteForm {
  // CodeMirror counts CRLF as a single character in imported Markdown.
  for (const match of source.body.matchAll(/\r\n/g)) {
    if (match.index >= to) break;
    if (match.index < from) from++;
    to++;
  }
  return { folder: source.folder, selection: { source, from, to, action } };
}

function lower(text: string) {
  return text.toLowerCase();
}

export function linkedNote(notes: Note[], link: NoteTarget) {
  if ('id' in link) return notes.find((n) => n.link_id === link.id);
  const exact = notes.find((n) => n.title === link.title);
  const matches = notes.filter((n) => lower(n.title) === lower(link.title));
  return exact ?? (matches.length === 1 ? matches[0] : undefined);
}

function useTableEditors(
  article: { current: HTMLElement | null },
  body: string,
  source: () => EditorView | undefined,
  write: () => void,
) {
  // Freeze the surrounding preview while CodeMirror saves changes to the inline table.
  const frozen = useRef<string>();
  const [, refresh] = useState(0);
  const displayed = frozen.current ?? body;

  useLayoutEffect(() => {
    let active = true;
    const cleanup: Array<() => void> = [];
    const buttons: HTMLButtonElement[] = [];
    const disable = (value: boolean) => buttons.forEach((b) => (b.disabled = value));
    for (const target of tablesIn(displayed, article.current!)) {
      const { table, source: original, from, valid } = target;
      const slot = document.createElement('div');
      slot.className = 'table-slot';
      table.before(slot);
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Tabelle bearbeiten';
      buttons.push(button);
      const reset = () => {
        render(null, slot);
        slot.replaceChildren(button);
        table.hidden = false;
        disable(false);
        button.textContent = 'Tabelle bearbeiten';
      };
      slot.append(button);
      cleanup.push(() => {
        render(null, slot);
        slot.remove();
      });
      const fallback = (loadError = false) => {
        button.textContent = loadError
          ? 'Tabelleneditor nicht verfügbar · In Markdown bearbeiten'
          : 'In Markdown bearbeiten';
        button.title = unsupported;
        button.onclick = () => {
          const view = source();
          if (!view || frozen.current !== undefined) return;
          view.dispatch({ selection: { anchor: from }, scrollIntoView: true });
          write();
        };
      };
      if (!valid || displayed.includes('\r')) {
        fallback();
        continue;
      }
      button.onclick = async () => {
        if (frozen.current !== undefined) return;
        const view = source();
        if (!view || view.state.sliceDoc() !== displayed) return;
        let session;
        try {
          session = tableSession(view, from, original, table);
        } catch {
          fallback();
          return;
        }
        disable(true);
        button.textContent = 'Tabelle wird geladen …';
        try {
          const kit = await import('../editor/milkdown');
          if (
            !active ||
            frozen.current !== undefined ||
            source() !== view ||
            view.state.sliceDoc() !== displayed
          )
            return;
          frozen.current = displayed;
          button.remove();
          table.hidden = true;
          render(
            <VisualTable
              kit={kit}
              session={session}
              close={() => {
                frozen.current = undefined;
                reset();
                refresh((n) => n + 1);
                button.focus({ preventScroll: true });
              }}
            />,
            slot,
          );
        } catch {
          if (!active) return;
          frozen.current = undefined;
          reset();
          fallback(true);
        }
      };
    }
    return () => {
      active = false;
      cleanup.forEach((fn) => fn());
    };
  }, [displayed]);
  return displayed;
}

type PreviewProps = {
  write: () => void;
  source: () => EditorView | undefined;
  book: Book;
  csrf: string;
  body: string;
  open: (link: NoteTarget) => void;
  openDay: (day: string) => void;
};

function Preview(props: PreviewProps) {
  const article = useRef<HTMLElement>(null);
  const displayed = useTableEditors(article, props.body, props.source, props.write);
  return <NoteArticle {...props} body={displayed} article={article} />;
}

export function NoteArticle({
  book,
  csrf,
  body,
  open,
  openDay,
  article,
  resize,
  visualPreview,
  inline,
  empty = 'Diese Notiz ist leer.',
}: {
  book?: Book;
  csrf?: string;
  body: string;
  open: (target: NoteTarget) => void;
  openDay: (day: string) => void;
  article?: { current: HTMLElement | null };
  resize?: () => void;
  visualPreview?: boolean;
  inline?: boolean;
  empty?: string;
}) {
  const local = useRef<HTMLElement>(null);
  const host = article ?? local;
  const rendered = useMemo(() => {
    const titles = new Map(book?.notes().map((note) => [note.link_id, note.title]));
    return markdown(body, (id) => titles.get(id));
  }, [body, book]);
  useLayoutEffect(() => {
    if (visualPreview)
      host.current
        ?.querySelectorAll<HTMLElement>('[data-day],[data-wiki],a[data-link-source]')
        .forEach((link) => {
          link.tabIndex = -1;
        });
  }, [rendered, visualPreview]);
  useLayoutEffect(() => {
    const slots = host.current!.querySelectorAll<HTMLElement>('span[data-image]');
    if (!slots.length || !book || !csrf) return;
    let active = true;
    const urls = new Map<string, string>();
    const images = new Map(book.images().map((meta) => [meta.id, meta]));
    async function display(token: string, copies: Book['copies']) {
      for (const slot of slots) {
        if (!active) return;
        const id = slot.dataset.image!;
        const alt = slot.textContent || 'Bild';
        slot.textContent = alt + ' wird geladen …';
        try {
          const meta = images.get(id);
          if (!meta) throw Error();
          if (!urls.has(id)) {
            const blob = await decodeImage(meta, await loadImage(token, id, copies));
            if (!active) return;
            urls.set(id, URL.createObjectURL(blob));
          }
          const img = new Image();
          img.alt = alt;
          img.draggable = false;
          img.loading = 'lazy';
          const width = Number(slot.dataset.width);
          const height = Number(slot.dataset.height);
          if (width) img.width = width;
          if (height)
            img.onload = () => {
              // One width keeps CSS max-width responsive and the intrinsic ratio intact.
              const scaled = (height * img.naturalWidth) / img.naturalHeight;
              img.width = Math.max(1, Math.floor(Math.min(width || 4096, scaled)));
            };
          img.src = urls.get(id)!;
          slot.replaceChildren(img);
          if (resize) {
            const control = document.createElement('span');
            slot.append(control);
            render(
              <button
                type="button"
                class="image-resize"
                aria-label="Anzeigegröße ändern"
                onClick={resize}
              >
                <Scaling size={16} />
              </button>,
              control,
            );
          }
        } catch {
          slot.textContent = alt + ' (nicht verfügbar)';
        }
      }
    }
    void display(csrf, book.copies);
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [book, csrf, rendered, resize]);
  function follow(e: MouseEvent) {
    const target = (e.target as HTMLElement).closest('button')?.dataset;
    if (target?.day) return openDay(target.day);
    const index = target?.wiki;
    if (index !== undefined) open(rendered.targets[Number(index)]);
  }
  if (inline)
    return (
      <span
        ref={host}
        onClick={follow}
        dangerouslySetInnerHTML={{ __html: rendered.html.replace(/^<p>|<\/p>\s*$/g, '') }}
      />
    );
  return (
    <article
      ref={host}
      tabIndex={visualPreview ? undefined : 0}
      onClick={follow}
      {...(rendered.html ? { dangerouslySetInnerHTML: { __html: rendered.html } } : {})}
    >
      {!rendered.html && <p>{empty}</p>}
    </article>
  );
}

export function InlineVisualImage({
  props,
  raw,
  save,
}: {
  props: Pick<PreviewProps, 'book' | 'csrf' | 'open' | 'openDay'>;
  raw: string;
  save: (value: string) => void;
}) {
  const [resizing, resize] = useState(false);
  const openSize = useRef(() => resize(true)).current;
  const image = standaloneImage({ text: raw, from: 0, to: raw.length, locked: false });
  if (!image) return null;
  return (
    <>
      <NoteArticle {...props} body={raw} inline resize={openSize} />
      {resizing && <VisualImageSize image={image} save={save} close={() => resize(false)} />}
    </>
  );
}

function VisualNote(
  props: PreviewProps & {
    tabMode: 'cursor' | 'line';
    visualReady: (focus: () => void) => void;
    images: EditorImages;
    move: (from: number, to: number) => void;
    create: (draft: LinkDraft) => void;
  },
) {
  const { source, write, tabMode, images, move, create } = props;
  const [revision, refresh] = useState(0);
  const [error, fail] = useState('');
  const [resizing, resize] = useState<{ block: VisualBlock; doc: EditorView['state']['doc'] }>();
  const input = useRef<HTMLInputElement>(null);
  const target = useRef<{ at: number; view: EditorView; doc: EditorView['state']['doc'] }>();
  const live = useRef(true);
  const [over, setOver] = useState(false);
  useLayoutEffect(
    () => () => {
      live.current = false;
    },
    [],
  );
  const reload = () => refresh((n) => n + 1);

  function imageTarget(block?: VisualBlock) {
    const view = source();
    const at = view && afterVisualBlock(view, block);
    if (!view || at === undefined) {
      fail('Hier lässt sich kein Bild einfügen. Verwende MD bearbeiten.');
      return;
    }
    return { view, at, doc: view.state.doc };
  }
  async function addImage(files: File[], placement: ReturnType<typeof imageTarget>) {
    if (!placement || images.busy) return;
    const { view, at, doc } = placement;
    await images.insert(
      files,
      at,
      () => live.current && source() === view && view.state.doc === doc,
    );
    if (live.current && view.state.doc !== doc) reload();
  }
  function chooseImage(block?: VisualBlock) {
    fail('');
    target.current = imageTarget(block);
    if (target.current) input.current?.click();
  }
  const image = resizing && standaloneImage(resizing.block);

  return (
    <section
      class={'visual-note' + (over ? ' visual-drop' : '')}
      aria-label="Visueller Modus"
      onDragOver={(e) => {
        if (!e.dataTransfer?.types.includes('Files')) return;
        e.preventDefault();
        if (!images.busy) {
          e.dataTransfer.dropEffect = 'copy';
          setOver(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      }}
      onDropCapture={(e) => {
        if (e.target instanceof Element && e.target.closest('.visual-table')) return;
        e.preventDefault();
        e.stopPropagation();
        setOver(false);
        const data = e.dataTransfer;
        const files = data?.files.length
          ? Array.from(data.files)
          : Array.from(data?.items ?? [])
              .map((item) => item.getAsFile())
              .filter((f): f is File => !!f);
        if (files.length) void addImage(files, imageTarget());
      }}
    >
      <input
        hidden
        ref={input}
        type="file"
        accept="image/*"
        aria-label="Bild für Visuell auswählen"
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = '';
          if (files.length) void addImage(files, target.current);
          target.current = undefined;
        }}
      />
      {images.busy && <small aria-live="polite">Bild wird verschlüsselt …</small>}
      {(error || images.error) && <p role="alert">{error || images.error}</p>}
      <VisualEditor
        onReady={props.visualReady}
        key={revision}
        book={props.book}
        openNote={props.open}
        openDay={props.openDay}
        source={source}
        write={write}
        tabMode={tabMode}
        imageClipboard={{
          accepts: (id) => props.book.images().some((image) => image.id === id),
          insert: (files) => void addImage(files, imageTarget()),
        }}
        renderImage={(host, raw, save) => {
          render(<InlineVisualImage props={props} raw={raw} save={save} />, host);
          return () => render(null, host);
        }}
        renderMarkdown={(host, raw, locate, inline) => {
          const changeSize = () => {
            const block = locate(),
              view = source();
            if (view && block) resize({ block, doc: view.state.doc });
          };
          const editableImage = standaloneImage({
            text: raw,
            from: 0,
            to: raw.length,
            locked: true,
          });
          render(
            <NoteArticle
              {...props}
              body={raw}
              visualPreview
              inline={inline}
              resize={editableImage ? changeSize : undefined}
            />,
            host,
          );
          return () => render(null, host);
        }}
        tools={(block, selection, focus, selectedLink) => {
          const view = source();
          return (
            view && (
              <VisualDiaryTools
                view={view}
                block={block}
                selection={selection}
                focus={focus}
                selectedLink={selectedLink}
                book={props.book}
                close={reload}
                chooseImage={chooseImage}
                create={create}
                move={move}
              />
            )
          );
        }}
      />
      {resizing && image && (
        <VisualImageSize
          image={image}
          close={() => resize(undefined)}
          save={(insert) => {
            const view = source();
            const { from, to, text } = resizing.block;
            if (!view || view.state.doc !== resizing.doc || view.state.sliceDoc(from, to) !== text)
              throw Error('Die Notiz hat sich geändert. Öffne die Anzeigegröße erneut.');
            if (insert === text) return;
            view.dispatch({ changes: { from, to, insert } });
            if (view.state.doc === resizing.doc)
              throw Error('Anzeigegröße konnte nicht gespeichert werden.');
            reload();
          }}
        />
      )}
    </section>
  );
}

function validPath(path: string) {
  return path.split('/').every((part) => part.trim() !== '' && part.trim() === part);
}
function PinButton({
  book,
  target,
  pinned,
}: {
  book: Book;
  target: number | string;
  pinned: boolean;
}) {
  const title = (typeof target === 'number' ? 'Notiz' : 'Ordner') + ' anheften';
  return (
    <button
      class="icon"
      aria-label={title}
      aria-pressed={pinned}
      onClick={() => book.pin(target, !pinned)}
    >
      <Pin fill={pinned ? 'currentColor' : 'none'} />
    </button>
  );
}

function RenameFolder({
  name,
  folders,
  save,
  close,
}: {
  name: string;
  folders: string[];
  save: (name: string) => boolean;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, fail] = useState('');
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-label="Ordner umbenennen" onClose={close}>
      <form
        class="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const next = String(new FormData(e.currentTarget).get('name') ?? '').trim();
          if (!validPath(next) || next.startsWith(name + '/'))
            return fail('Gültigen Pfad außerhalb des eigenen Unterordners eingeben.');
          if (next !== name && folders.includes(next))
            return fail('Dieser Ordnername ist bereits vergeben.');
          if (next !== name && !save(next))
            return fail('Der Ordner konnte nicht umbenannt werden.');
          dialog.current?.close();
        }}
      >
        <label>
          Ordnername
          <input name="name" required maxLength={100} defaultValue={name} />
        </label>
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button type="submit" class="primary">
            Umbenennen
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Abbrechen
          </button>
        </div>
      </form>
    </dialog>
  );
}

const titleOrder = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });

export function Notes({
  book,
  focus,
  csrf,
  account,
  openDay,
  id,
  choose,
  initialMode,
  rememberMode,
}: {
  account: AccountProfile;
  book: Book;
  focus: number;
  csrf: string;
  openDay: (day: string) => void;
  id?: number;
  choose: (id: number, mode: MarkdownMode) => void;
  initialMode?: MarkdownMode;
  rememberMode: (mode: MarkdownMode) => void;
}) {
  const notes = book.notes();
  const [query, search] = useState('');
  const [folder, filter] = useState<string>();
  const [renaming, renameFolder] = useState<string>();
  const [folded, fold] = useState(false);
  const [recent] = useState(() => book.recentNote());
  const defaultEditor = account.value.defaultEditor;
  const [mode, setMode] = useState<MarkdownMode>(() => initialMode ?? defaultEditor);
  const previousDefault = useRef(defaultEditor);
  useLayoutEffect(() => {
    if (previousDefault.current === defaultEditor) return;
    previousDefault.current = defaultEditor;
    showMode(defaultEditor);
  }, [defaultEditor]);
  const preview = mode !== 'source',
    visual = mode === 'visual';
  const tabs = useModeSwitch(showMode);
  function showMode(next: MarkdownMode) {
    setMode(next);
    rememberMode(next);
  }
  const [edit, setEdit] = useState<NoteForm>();
  const moving = edit?.selection?.action === 'move' ? edit.selection : undefined;
  const titleField = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (edit) titleField.current?.focus();
  }, [edit]);
  const [targetId, setTargetId] = useState('');
  const [folderChoice, setFolderChoice] = useState('');
  const [error, fail] = useState('');
  const current = notes.find((n) => n.id === (id ?? recent)) ?? notes[0];
  const pins = book.pins();
  const matches = notes
    .filter(
      (n) =>
        (folder === undefined ||
          n.folder === folder ||
          (folder && n.folder.startsWith(folder + '/'))) &&
        (!query || lower(n.title + '\n' + n.body).includes(lower(query))),
    )
    .sort(
      (a, b) =>
        Number(pins.notes.has(b.id)) - Number(pins.notes.has(a.id)) ||
        titleOrder.compare(a.title, b.title) ||
        a.id - b.id,
    );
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
  useEffect(() => {
    if (folder !== undefined && !paths.has(folder)) filter(undefined);
  }, [folder, notes]);
  const links =
    current &&
    notes.filter(
      (n) =>
        n !== current &&
        /\[\[|diary-note:/.test(n.body) &&
        markdown(n.body).targets.some((t) => linkedNote(notes, t)?.id === current.id),
    );
  function beginEdit(note: NoteForm) {
    const index = folders.indexOf(note.folder ?? '');
    setTargetId('');
    setFolderChoice(index < 0 ? '' : String(index));
    fail('');
    setEdit(note);
  }
  function select(id: number, destination?: string, next: MarkdownMode = defaultEditor) {
    fold(true);
    choose(id, next);
    showMode(next);
    setEdit(undefined);
    fail('');
    if (destination !== undefined || !matches.some((n) => n.id === id)) {
      search('');
      if ((destination ?? notes.find((n) => n.id === id)?.folder) !== folder) filter(undefined);
    }
  }
  useEffect(() => {
    if (!focus) return;
    fold(false);
    const frame = requestAnimationFrame(() =>
      document.querySelector<HTMLInputElement>('#search')?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [focus]);

  function open(link: NoteTarget) {
    const target = linkedNote(notes, link);
    if (target) select(target.id);
    else fail('Die verknüpfte Notiz ist in diesem Tresor nicht vorhanden.');
  }
  async function load(file?: File) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return fail('Markdown-Datei größer als 4 MiB.');
    try {
      const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (body.includes('\0')) throw Error();
      beginEdit({ folder, title: file.name.replace(/\.md$/i, '').slice(0, 160), body });
    } catch {
      fail('Keine lesbare UTF-8-Datei.');
    }
  }

  return (
    <div class="notes">
      <section class={'panel stack note-index' + (folded ? ' folded' : '')}>
        <div class="row index-heading">
          <h2>
            <BookMarked />
            {matches.length === notes.length
              ? notes.length + (notes.length === 1 ? ' Notiz' : ' Notizen')
              : matches.length + ' von ' + notes.length}
          </h2>
          <button
            class="plain"
            aria-expanded={!folded}
            aria-controls="note-register"
            onClick={() => fold(!folded)}
          >
            <BookMarked />
            Liste ({matches.length})<ChevronDown />
          </button>
          <button class="primary" onClick={() => beginEdit({ folder })}>
            <Plus />
            Neue Notiz
          </button>
        </div>
        <div id="note-register" class="stack">
          <div class="row">
            <span class="control grow">
              <Search />
              <input
                autoComplete="off"
                type="search"
                id="search"
                aria-label="Notizen durchsuchen"
                placeholder="Suchen …"
                value={query}
                onInput={(e) => search(e.currentTarget.value)}
              />
            </span>
            <label class="file icon">
              <Upload />
              <input
                aria-label="Markdown importieren"
                type="file"
                accept=".md,text/markdown"
                onChange={(e) => {
                  void load(e.currentTarget.files?.[0]);
                  e.currentTarget.value = '';
                }}
              />
            </label>
          </div>
          {folders.length > 0 && (
            <div class="row note-folder-filter">
              <select
                aria-label="Ordner filtern"
                value={folder === undefined ? '' : 'f' + folder}
                onChange={(e) =>
                  filter(e.currentTarget.value ? e.currentTarget.value.slice(1) : undefined)
                }
              >
                <option value="">Alle Ordner</option>
                {notes.some((n) => !n.folder) && <option value="f">Ohne Ordner</option>}
                {folders.map((f) => (
                  <option key={f} value={'f' + f}>
                    {pins.folders.has(f) ? '★ ' : ''}
                    {f}
                  </option>
                ))}
              </select>
              {folder && (
                <PinButton book={book} target={folder} pinned={pins.folders.has(folder)} />
              )}
              {folder && (
                <button
                  type="button"
                  class="icon"
                  aria-label="Ordner umbenennen"
                  onClick={() => renameFolder(folder)}
                >
                  <Pencil size={16} />
                </button>
              )}
            </div>
          )}
          {renaming && (
            <RenameFolder
              name={renaming}
              folders={folders}
              close={() => renameFolder(undefined)}
              save={(next) => {
                if (!book.renameFolder(renaming, next)) return false;
                filter(next);
                return true;
              }}
            />
          )}
          <div class="list note-list">
            {matches.map((n) => (
              <button
                key={n.id}
                aria-pressed={current?.id === n.id && !edit}
                onClick={() => select(n.id)}
              >
                {pins.notes.has(n.id) ? (
                  <Pin aria-label="Angeheftet" />
                ) : current?.id === n.id && !edit ? (
                  <BookMarked />
                ) : (
                  <FileText />
                )}
                <span>
                  {n.title}
                  {n.folder && <small>{n.folder}</small>}
                </span>
              </button>
            ))}
            {!matches.length && (
              <small>{notes.length ? 'Keine Treffer' : 'Noch keine Notizen'}</small>
            )}
          </div>
        </div>
        {!edit && error && <p role="alert">{error}</p>}
      </section>
      <ResizeHandle pane="register" />
      {edit && (
        <form
          autoComplete="off"
          class="panel stack"
          key={edit.title}
          onInput={() => fail('')}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setEdit(undefined);
              fail('');
            }
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const target =
              moving && targetId ? notes.find((n) => String(n.id) === targetId) : undefined;
            if (moving && targetId && !target) return fail('Bitte wähle das Ziel erneut aus.');
            const title = target?.title ?? String(form.get('title')).trim();
            if (!target && (!title || /[[\]]/.test(title)))
              return fail('Titel ohne eckige Klammern eingeben.');
            if (!target && notes.some((n) => n.id !== edit.id && lower(n.title) === lower(title)))
              return fail('Diesen Titel gibt es schon.');
            const chosenFolder = String(form.get('folder'));
            const destination = target
              ? target.folder
              : chosenFolder === 'new'
                ? String(form.get('newFolder')).trim()
                : chosenFolder === ''
                  ? ''
                  : (folders[Number(chosenFolder)] ?? '');
            if (chosenFolder === 'new' && !validPath(destination))
              return fail('Ordnerpfad ohne leere Abschnitte eingeben.');
            const original = notes.find((n) => n.id === edit.id);
            let saved: number | undefined;
            if (edit.selection) {
              const { source, from, to, action } = edit.selection;
              const mode = action === 'move' && form.has('leaveLink') ? 'moveLinked' : action;
              saved = book.saveSelection(title, destination, source, from, to, mode, target);
            } else if (original) {
              saved = book.renameNote(original, title, destination);
            } else if (!edit.id) {
              saved = book.saveNote(title, destination, edit.body ?? '');
            }
            if (saved) select(saved, destination, original ? mode : defaultEditor);
          }}
        >
          <h2>
            {moving ? 'Auswahl verschieben' : edit.id ? 'Metadaten bearbeiten' : 'Neue Notiz'}
          </h2>
          {moving && (
            <div class="selection-preview">
              <small>Aus „{moving.source.title}“ · wird beim Speichern verschoben</small>
              <p>
                Inhalt zu Beginn:{' '}
                {moving.source.body.slice(moving.from, moving.to).trim().slice(0, 240)}
                {moving.to - moving.from > 240 && '…'}
              </p>
            </div>
          )}
          {moving && (
            <label>
              Zielnotiz
              <select value={targetId} onChange={(e) => setTargetId(e.currentTarget.value)}>
                <option value="">Neue Notiz …</option>
                {notes
                  .filter((n) => n.id !== moving.source.id)
                  .sort((a, b) => titleOrder.compare(a.title, b.title))
                  .map((n) => (
                    <option key={n.id} value={String(n.id)}>
                      {n.title}
                      {n.folder && ' · ' + n.folder}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          {moving && targetId ? (
            <small>Der Text wird am Ende der Zielnotiz angefügt.</small>
          ) : (
            <>
              <label>
                Titel
                <input
                  name="title"
                  ref={titleField}
                  required
                  maxLength={160}
                  defaultValue={edit.title}
                />
              </label>
              <label>
                Ordner
                <select
                  name="folder"
                  value={folderChoice}
                  onChange={(e) => setFolderChoice(e.currentTarget.value)}
                >
                  <option value="">Ohne Ordner</option>
                  {folders.map((f, i) => (
                    <option key={f} value={String(i)}>
                      {f}
                    </option>
                  ))}
                  <option value="new">Neuer Ordner …</option>
                </select>
              </label>
              {folderChoice === 'new' && (
                <label>
                  Ordnername
                  <input name="newFolder" required placeholder="Archiv/2026" maxLength={100} />
                </label>
              )}
            </>
          )}
          {moving && (
            <label class="row leave-link">
              <input type="checkbox" name="leaveLink" />
              Link zur Zielnotiz hinterlassen
            </label>
          )}
          <div class="row">
            <button class="primary">Speichern</button>
            <button
              type="button"
              onClick={() => {
                setEdit(undefined);
                fail('');
              }}
            >
              Abbrechen
            </button>
          </div>
        </form>
      )}
      {current && (!edit || moving) ? (
        <section class="panel stack note-sheet" hidden={!!moving} key={current.id}>
          <div class="row wrap note-heading">
            <h2 class="grow">{current.title}</h2>
            <PinButton book={book} target={current.id} pinned={pins.notes.has(current.id)} />
            <button
              class="icon"
              aria-label="Metadaten bearbeiten"
              onClick={() => beginEdit(current)}
            >
              <FileSliders />
            </button>
            <button
              class="icon"
              aria-label="Markdown exportieren"
              onClick={() =>
                saveFile(current.title.replace(/[^\p{L}\p{N} ._-]/gu, '_') + '.md', current.body)
              }
            >
              <Download />
            </button>
            <button
              class="icon"
              aria-label="Notiz löschen"
              onClick={() => {
                if (confirm('„' + current.title + '“ wirklich löschen?')) {
                  book.deleteNote(current);
                  showMode(defaultEditor);
                }
              }}
            >
              <Trash2 />
            </button>
          </div>
          <MarkdownTabs mode={mode} defaultEditor={defaultEditor} change={tabs.select} />
          <NoteEditor
            account={account}
            write={() => showMode('source')}
            preview={preview || !!moving}
            note={current}
            notes={notes}
            book={book}
            move={(from, to) => beginEdit(selectionForm(current, from, to, 'move'))}
            createLinked={({ title, from, to }) =>
              beginEdit({ ...selectionForm(current, from, to, 'link'), title })
            }
          >
            {(source, images) => {
              if (!preview) return null;
              const props = {
                book,
                csrf,
                body: current.body,
                open,
                openDay,
                source,
                write: () => showMode('source'),
              };
              return visual ? (
                <VisualNote
                  visualReady={tabs.visualReady}
                  {...props}
                  images={images}
                  move={(from, to) => beginEdit(selectionForm(current, from, to, 'move'))}
                  create={({ title, from, to }) =>
                    beginEdit({ ...selectionForm(current, from, to, 'link'), title })
                  }
                  tabMode={account.value.tabMode ?? 'cursor'}
                />
              ) : (
                <Preview {...props} />
              );
            }}
          </NoteEditor>
          {links?.length ? (
            <div class="row wrap">
              <small>Rückverweise</small>
              {links.map((n) => (
                <button onClick={() => select(n.id)}>{n.title}</button>
              ))}
            </div>
          ) : null}
        </section>
      ) : (
        !edit && (
          <section class="panel stack">
            <p>
              Lege eine Notiz an oder importiere eine Markdown-Datei. Verknüpfe Notizen über die
              Linkauswahl und öffne sie in der Leseansicht.
            </p>
          </section>
        )
      )}
    </div>
  );
}
