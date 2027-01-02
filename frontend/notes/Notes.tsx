import { Lightbox } from '../Lightbox';
import { OverflowText } from '../OverflowText';
import { l, language } from '../i18n.ts';
import { useListSearch } from '../lists';
import { imageGrip } from '../editor/imageGrip';
import { imageMarkdown, type ImageSize } from '../imageMarkdown';
import { NoteTitle } from './NoteTitle';
import { Backlinks, linkedNote } from '../References';
import { TextPreview } from '../TextPreview';
import { ResizeHandle } from '../ResizeHandle';
import { useModeSwitch, MarkdownTabs, type MarkdownMode } from '../editor/MarkdownTabs';
import { VisualEditor } from '../editor/VisualEditor';
import { afterVisualBlock, standaloneImage, type VisualBlock } from '../editor/visualSource';
import { VisualDiaryTools } from '../editor/VisualDiaryTools';
import { VisualImageSize } from '../editor/VisualImageSize';
import { VisualTable } from '../editor/VisualTable';
import type { ImagePlacement } from '../editor/imageInsert';
import { render } from 'preact';
import type { EditorView } from '@codemirror/view';
import { tablesIn, unsupported } from '../editor/tableSource';
import { tableSession } from '../editor/tableSession';
import type { AccountProfile } from '../Profile';
import { decodeImage, loadImage } from '../images';
import { useEffect, useState, useRef, useLayoutEffect, useMemo } from 'preact/hooks';
import {
  Expand,
  Shrink,
  Pin,
  BookMarked,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Download,
  Scaling,
  ImageIcon,
  Pencil,
  FileSliders,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-preact';
import type { Book, Note } from '../database';
import { NoteEditor, type EditorImages } from './NoteEditor';
import { markdown } from '../markdown';
import { message, saveFile } from '../common';
import {
  directory,
  NoteList,
  FolderList,
  titleOrder,
  NoteDate,
  noteSorts,
  type NoteSort,
} from './NoteBrowser';
import { noteDetails, NoteFields, validPath } from './NoteFields';
import { DocumentImport } from './DocumentImport';
import { markdownTitle, NoteImport, readMarkdownFile } from './NoteImport';
import type { NoteTarget } from '../noteLinks';

type NoteForm = Partial<Note> & {
  selection?: { source: Note; from: number; to: number };
};

function selectionForm(source: Note, from: number, to: number): NoteForm {
  // CodeMirror counts CRLF as a single character in imported Markdown.
  for (const match of source.body.matchAll(/\r\n/g)) {
    if (match.index >= to) break;
    if (match.index < from) from++;
    to++;
  }
  return { folder: source.folder, selection: { source, from, to } };
}

function useTableEditors(
  props: PreviewProps,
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
      button.textContent = l('Edit table');
      buttons.push(button);
      const reset = () => {
        render(null, slot);
        slot.replaceChildren(button);
        table.hidden = false;
        disable(false);
        button.textContent = l('Edit table');
      };
      slot.append(button);
      cleanup.push(() => {
        render(null, slot);
        slot.remove();
      });
      const fallback = (loadError = false) => {
        button.textContent = loadError
          ? l('Table editor unavailable · Edit in Markdown')
          : l('Edit in Markdown');
        button.title = l(unsupported);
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
        button.textContent = l('Loading table …');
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
              book={props.book}
              renderImage={(host, raw, save) => {
                render(<InlineVisualImage table props={props} raw={raw} save={save} />, host);
                return () => render(null, host);
              }}
              kit={kit}
              session={session}
              close={(focus = true) => {
                frozen.current = undefined;
                reset();
                refresh((n) => n + 1);
                if (focus) button.focus({ preventScroll: true });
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
  }, [displayed, language]);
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
  const displayed = useTableEditors(props, article, props.body, props.source, props.write);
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
  dragSize,
  visualPreview,
  inline,
  empty = l('This note is empty.'),
}: {
  book?: Book;
  csrf?: string;
  body: string;
  open: (target: NoteTarget) => void;
  openDay: (day: string) => void;
  article?: { current: HTMLElement | null };
  resize?: () => void;
  dragSize?: (size: Required<ImageSize>) => void;
  visualPreview?: boolean;
  inline?: boolean;
  empty?: string;
}) {
  const local = useRef<HTMLElement>(null);
  const [image, zoom] = useState<HTMLImageElement>();
  const host = article ?? local;
  const titles = book?.noteTitles();
  const rendered = useMemo(() => markdown(body, (id) => titles?.get(id)), [body, titles, language]);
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
    // Reserve all slots before the first asynchronous fetch, including later images.
    for (const slot of slots) {
      const alt = slot.dataset.imageAlt ?? (slot.textContent || l('Image'));
      slot.dataset.imageAlt = alt;
      slot.classList.remove('image-unavailable');
      const width = Number(slot.dataset.width);
      const height = Number(slot.dataset.height);
      const placeholder = document.createElement('span');
      placeholder.className = 'image-placeholder';
      placeholder.role = 'img';
      placeholder.ariaLabel = alt + l(' is loading');
      slot.replaceChildren(placeholder);
      if (width && height) {
        const scale = slot.closest('td,th') ? Math.min(1, 144 / Math.max(width, height)) : 1;
        const spacer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        spacer.classList.add('image-spacer');
        spacer.setAttribute('width', String(width * scale));
        spacer.setAttribute('height', String(height * scale));
        spacer.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
        spacer.setAttribute('aria-hidden', 'true');
        slot.classList.add('image-frame');
        slot.append(spacer);
      }
      render(<ImageIcon aria-hidden="true" />, placeholder);
    }
    async function display(token: string, copies: Book['copies']) {
      for (const slot of slots) {
        if (!active) return;
        const id = slot.dataset.image!;
        const alt = slot.dataset.imageAlt!;
        const placeholder = slot.firstElementChild!;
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
          img.onload = () => {
            if (!active) return;
            placeholder.remove();
            if (!visualPreview && !inline && !resize && !dragSize && !slot.closest('a,button')) {
              img.role = 'button';
              img.tabIndex = 0;
              img.ariaLabel = l('Enlarge image') + ' · ' + alt;
              img.onclick = () => zoom(img);
              img.onkeydown = (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  zoom(img);
                }
              };
            }
            if (height && !width) {
              // One width keeps CSS max-width responsive and the intrinsic ratio intact.
              const scaled = (height * img.naturalWidth) / img.naturalHeight;
              img.width = Math.max(1, Math.floor(Math.min(4096, scaled)));
            }
          };
          img.onerror = () => {
            if (active) slot.textContent = alt + l(' (unavailable)');
          };
          img.src = urls.get(id)!;
          slot.append(img);
          if (dragSize) imageGrip(slot, img, dragSize);
          if (resize) {
            const control = document.createElement('span');
            slot.append(control);
            render(
              <button
                type="button"
                class="image-resize"
                aria-label={l('Change display size')}
                onClick={resize}
              >
                <Scaling size={16} />
              </button>,
              control,
            );
          }
        } catch {
          if (active) {
            slot.classList.add('image-unavailable');
            slot.textContent = alt + l(' (unavailable)');
          }
        }
      }
    }
    void display(csrf, book.copies);
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [book, csrf, rendered, resize, dragSize]);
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
    <>
      <article
        ref={host}
        tabIndex={visualPreview ? undefined : 0}
        onClick={follow}
        {...(rendered.html ? { dangerouslySetInnerHTML: { __html: rendered.html } } : {})}
      >
        {!rendered.html && <p>{empty}</p>}
      </article>
      {image && <Lightbox image={image} close={() => zoom(undefined)} />}
    </>
  );
}

export function InlineVisualImage({
  table,
  props,
  raw,
  save,
}: {
  table?: boolean;
  props: Pick<PreviewProps, 'book' | 'csrf' | 'open' | 'openDay'>;
  raw: string;
  save: (value: string) => void;
}) {
  const [resizing, resize] = useState(false);
  const openSize = useRef(() => resize(true)).current;
  const image = standaloneImage({ text: raw, from: 0, to: raw.length, locked: false });
  const dragSize = useMemo(
    () =>
      !image || table
        ? undefined
        : (size: Required<ImageSize>) => {
            try {
              save(imageMarkdown(image.id, image.alt, size));
            } catch {
              openSize();
            }
          },
    [raw, table, save],
  );
  if (!image) return null;
  return (
    <>
      <NoteArticle {...props} body={raw} inline resize={openSize} dragSize={dragSize} />
      {resizing && (
        <VisualImageSize table={table} image={image} save={save} close={() => resize(false)} />
      )}
    </>
  );
}

function VisualNote(
  props: PreviewProps & {
    account: AccountProfile;
    visualReady: (focus: () => void) => void;
    images: EditorImages;
    move: (from: number, to: number) => void;
  },
) {
  const { source, write, account, images, move } = props;
  const [revision, refresh] = useState(0);
  const [error, fail] = useState('');
  const [resizing, resize] = useState<{ block: VisualBlock; doc: EditorView['state']['doc'] }>();
  const input = useRef<HTMLInputElement>(null);
  const target = useRef<ImagePlacement>();
  const live = useRef(true);
  const [over, setOver] = useState(false);
  useLayoutEffect(
    () => () => {
      live.current = false;
    },
    [],
  );
  const reload = () => refresh((n) => n + 1);

  function imageTarget() {
    const view = source();
    const at = view && afterVisualBlock(view);
    if (!view || at === undefined) {
      fail(l('Can’t insert an image here. Choose Edit Markdown.'));
      return;
    }
    return { view, at, doc: view.state.doc };
  }
  async function addImage(files: File[], placement: ReturnType<typeof imageTarget>) {
    if (!placement || images.busy) return;
    const { view, at, doc } = placement;
    await images.append(
      files,
      at,
      () => live.current && source() === view && view.state.doc === doc,
    );
    if (live.current && view.state.doc !== doc) reload();
  }
  function chooseImage(place: ImagePlacement) {
    fail('');
    target.current = place;
    input.current?.click();
  }
  const image = resizing && standaloneImage(resizing.block);

  return (
    <section
      class={'visual-note' + (over ? ' visual-drop' : '')}
      aria-label={l('Visual mode')}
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
        const data = e.dataTransfer;
        const files = data?.files.length
          ? Array.from(data.files)
          : Array.from(data?.items ?? [])
              .map((item) => item.getAsFile())
              .filter((f): f is File => !!f);
        if (files.length) {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          void addImage(files, imageTarget());
        }
      }}
    >
      <input
        hidden
        ref={input}
        type="file"
        accept="image/*"
        aria-label={l('Choose image for Visual mode')}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = '';
          if (files.length && target.current) void images.insert(files, target.current);
          target.current = undefined;
        }}
      />
      {images.busy && <small aria-live="polite">{l('Encrypting image …')}</small>}
      {(error || images.error) && <p role="alert">{error || images.error}</p>}
      <VisualEditor
        onReady={props.visualReady}
        key={revision}
        book={props.book}
        openNote={props.open}
        openDay={props.openDay}
        source={source}
        write={write}
        account={account}
        imageClipboard={{
          accepts: (id) => props.book.images().some((image) => image.id === id),
          insert: (files, place) => void images.insert(files, place),
          choose: chooseImage,
        }}
        renderImage={(host, raw, save, table) => {
          render(<InlineVisualImage table={table} props={props} raw={raw} save={save} />, host);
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
              dragSize={
                editableImage
                  ? (size) => {
                      const block = locate(),
                        view = source();
                      if (!block || !view || view.state.sliceDoc(block.from, block.to) !== raw)
                        return;
                      const insert = imageMarkdown(editableImage.id, editableImage.alt, size);
                      view.dispatch({ changes: { from: block.from, to: block.to, insert } });
                      reload();
                    }
                  : undefined
              }
            />,
            host,
          );
          return () => render(null, host);
        }}
        tools={(block, selection, focus, selectedLink, formatTools, chooseImage) => {
          const view = source();
          return (
            view && (
              <VisualDiaryTools
                view={view}
                block={block}
                selection={selection}
                account={account}
                focus={focus}
                selectedLink={selectedLink}
                formatTools={formatTools}
                book={props.book}
                close={reload}
                chooseImage={chooseImage}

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
              throw Error(l('The note has changed. Reopen the display size settings.'));
            if (insert === text) return;
            view.dispatch({ changes: { from, to, insert } });
            if (view.state.doc === resizing.doc) throw Error(l('Couldn’t save the display size.'));
            reload();
          }}
        />
      )}
    </section>
  );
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
  const title = typeof target === 'number' ? l('Pin note') : l('Pin folder');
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
    <dialog closedby="any" ref={dialog} aria-label={l('Rename folder')} onClose={close}>
      <form
        class="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const next = String(new FormData(e.currentTarget).get('name') ?? '').trim();
          if (!validPath(next) || next.startsWith(name + '/'))
            return fail(l('Enter a valid path outside this folder’s own subfolders.'));
          if (next !== name && folders.includes(next))
            return fail(l('This folder name is already in use.'));
          if (next !== name && !save(next)) return fail(l('Couldn’t rename the folder.'));
          dialog.current?.close();
        }}
      >
        <label>
          {l('Folder name')}
          <input name="name" required maxLength={100} defaultValue={name} />
        </label>
        {error && <p role="alert">{error}</p>}
        <div class="row wrap">
          <button type="submit" class="primary">
            {l('Rename')}
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            {l('Cancel')}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function Notes({
  book,
  focus,
  csrf,
  account,
  openDay,
  id,
  choose,
  initialMode,
  initialFolded,
  rememberNote,
}: {
  account: AccountProfile;
  book: Book;
  focus: number;
  csrf: string;
  openDay: (day: string) => void;
  id?: number;
  choose: (id: number, mode: MarkdownMode, linked?: boolean) => void;
  initialMode?: MarkdownMode;
  initialFolded?: boolean;
  rememberNote: (note: Note | undefined, mode: MarkdownMode, folded: boolean) => void;
}) {
  const notes = book.notes();
  const [query, search] = useState('');
  const [folder, filter] = useState<string>();
  const [sort, setSort] = useState<NoteSort>('title');
  const [descending, setDescending] = useState(false);
  const lastFolder = useRef<string>();
  const [renaming, renameFolder] = useState<string>();
  const [folded, fold] = useState(initialFolded ?? false);
  const [expanded, expand] = useState<number>();
  const [recent] = useState(() => book.recentNote());
  const defaultEditor = account.value.defaultEditor;
  const [mode, showMode] = useState<MarkdownMode>(() => initialMode ?? defaultEditor);
  const previousDefault = useRef(defaultEditor);
  useLayoutEffect(() => {
    if (previousDefault.current === defaultEditor) return;
    previousDefault.current = defaultEditor;
    showMode(defaultEditor);
  }, [defaultEditor]);
  const preview = mode !== 'source',
    visual = mode === 'visual';
  const tabs = useModeSwitch(showMode);
  const [edit, setEdit] = useState<NoteForm>();
  const moving = edit?.selection;
  const titleField = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (edit) titleField.current?.focus();
  }, [edit]);
  const [targetId, setTargetId] = useState('');
  const [error, fail] = useState('');
  const current = notes.find((n) => n.id === (id ?? recent)) ?? notes[0];
  const large = !!current && current.id === expanded && !edit;
  const previous = useRef<Note | undefined>(current);
  useLayoutEffect(() => {
    if (
      current &&
      (current.id !== previous.current?.id ||
        current.body !== previous.current?.body ||
        current.folder !== previous.current?.folder ||
        current.title !== previous.current?.title)
    )
      lastFolder.current = current.folder;
    previous.current = current;
  }, [current]);
  useLayoutEffect(() => {
    rememberNote(current, mode, folded);
  }, [current?.id, current?.link_id, mode, folded]);
  const [importFiles, setImportFiles] = useState<File[]>();
  const importRequest = useRef(0);
  const [documentFile, setDocumentFile] = useState<{
    file: File;
    request: number;
    folder?: string;
  }>();
  function closeDocument() {
    importRequest.current++;
    setDocumentFile(undefined);
  }
  const pins = book.pins();
  const { matches, paths, folders } = directory(notes, pins, folder, query, true, sort, descending);
  useEffect(() => {
    if (folder !== undefined && !paths.has(folder)) filter(undefined);
  }, [folder, notes]);
  const folderSearch = useListSearch(folders, l('Search folders'), folder);
  const targetSearch = useListSearch(
    notes.map((n) => n.title),
    l('Find destination note'),
    notes.find((n) => String(n.id) === targetId)?.title,
  );
  function beginEdit(note: NoteForm) {
    setTargetId('');
    fail('');
    setEdit(note);
  }
  function select(
    id: number,
    destination?: string,
    next: MarkdownMode = defaultEditor,
    linked = false,
  ) {
    lastFolder.current = destination ?? notes.find((n) => n.id === id)?.folder;
    expand(undefined);
    fold(true);
    choose(id, next, linked);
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
    expand(undefined);
    fold(false);
    const frame = requestAnimationFrame(() =>
      document.querySelector<HTMLInputElement>('#search')?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [focus]);

  function open(link: NoteTarget) {
    const target = linkedNote(notes, link);
    if (target) openLinkedNote(target.id);
    else fail(l('The linked note isn’t in this vault.'));
  }
  function openLinkedNote(id: number) {
    select(id, undefined, defaultEditor, true);
  }
  async function load(files: File[]) {
    if (!files.length) return;
    const request = ++importRequest.current;
    if (files.length > 1) {
      fail('');
      setImportFiles(files);
      return;
    }
    const [file] = files;
    try {
      const body = await readMarkdownFile(file);
      if (request === importRequest.current)
        beginEdit({ folder, title: markdownTitle(file), body });
    } catch (error) {
      if (request === importRequest.current) fail(message(error));
    }
  }

  return (
    <div class={large ? 'notes large' : 'notes'}>
      <section class={'panel stack note-index' + (folded ? ' folded' : '')}>
        <div class="row index-heading">
          <h2>
            <BookMarked />
            {matches.length === notes.length
              ? notes.length + (notes.length === 1 ? l(' note') : l(' notes'))
              : matches.length + l(' of ') + notes.length}
          </h2>
          <button
            class="plain"
            aria-expanded={!folded}
            aria-controls="note-register"
            onClick={() => fold(!folded)}
          >
            <BookMarked />
            {l('List (')}
            {matches.length})<ChevronDown />
          </button>
          <button
            class="primary"
            onClick={() => beginEdit({ folder: folder ?? lastFolder.current })}
          >
            <Plus />
            {l('New note')}
          </button>
        </div>
        <div id="note-register" class="stack">
          <div class="row note-search">
            <span class="control grow">
              <Search />
              <input
                autoComplete="off"
                type="search"
                id="search"
                aria-label={l('Search notes')}
                placeholder={l('Search …')}
                value={query}
                onInput={(e) => search(e.currentTarget.value)}
              />
            </span>
            <label class="file html-file" title={l('Import HTML')}>
              HTML
              <input
                type="file"
                accept=".html,.htm,text/html"
                disabled={!!edit}
                aria-label={l('Import HTML')}
                onChange={(e) => {
                  const files = Array.from(e.currentTarget.files ?? []);
                  e.currentTarget.value = '';
                  if (files.length === 1)
                    setDocumentFile({
                      file: files[0],
                      request: ++importRequest.current,
                      folder: folder ?? lastFolder.current,
                    });
                }}
              />
            </label>
            <label class="file icon">
              <Upload />
              <input
                aria-label={l('Import Markdown')}
                type="file"
                accept=".md,.markdown,text/markdown"
                multiple
                onChange={(e) => {
                  void load(Array.from(e.currentTarget.files ?? []));
                  e.currentTarget.value = '';
                }}
              />
            </label>
          </div>
          {folders.length > 0 && (
            <div class="row note-folder-filter">
              {folderSearch.input}
              <select
                aria-label={l('Filter folders')}
                value={folder === undefined ? '' : 'f' + folder}
                onChange={(e) =>
                  filter(e.currentTarget.value ? e.currentTarget.value.slice(1) : undefined)
                }
              >
                <option value="">{l('All folders')}</option>
                {notes.some((n) => !n.folder) && <option value="f">{l('No folder')}</option>}
                {folders.filter(folderSearch.matches).map((f) => (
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
                  aria-label={l('Rename folder')}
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
                lastFolder.current = next;
                filter(next);
                return true;
              }}
            />
          )}
          <div class="row note-sort">
            <label>
              {l('Sort notes by')}
              <select
                value={sort}
                onChange={(event) => {
                  const next = event.currentTarget.value as NoteSort;
                  setSort(next);
                  setDescending(next === 'created_at' || next === 'updated_at');
                }}
              >
                {Object.entries(noteSorts).map(([key, label]) => (
                  <option key={key} value={key}>
                    {l(label)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              class="icon"
              aria-label={l('Descending order')}
              aria-pressed={descending}
              onClick={() => setDescending(!descending)}
            >
              {descending ? <ArrowDown /> : <ArrowUp />}
            </button>
          </div>
          <div class="directory">
            {folders.length > 0 && (
              <FolderList
                folders={folders}
                pins={pins}
                folder={folder}
                filter={filter}
                unfiled={paths.has('')}
                nested
              />
            )}
            <NoteList
              matches={matches}
              pins={pins}
              current={edit ? undefined : current?.id}
              select={(n) => select(n.id)}
              empty={notes.length ? l('No results') : l('No notes yet')}
              sort={sort}
              descending={descending}
            />
          </div>
        </div>
        {!edit && !current && error && <p role="alert">{error}</p>}
      </section>
      {documentFile && (
        <DocumentImport
          key={documentFile.request}
          book={book}
          file={documentFile.file}
          folders={folders}
          folder={documentFile.folder}
          active={() => documentFile.request === importRequest.current}
          close={closeDocument}
          saved={(id, destination) => {
            closeDocument();
            select(id, destination, defaultEditor);
            requestAnimationFrame(() =>
              document.querySelector<HTMLElement>('.note-sheet .enlarge-note')?.focus(),
            );
          }}
        />
      )}
      {importFiles && (
        <NoteImport
          book={book}
          files={importFiles}
          folders={folders}
          folder={folder}
          imported={(destination) => {
            search('');
            filter(destination);
            fold(false);
          }}
          close={() => setImportFiles(undefined)}
        />
      )}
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
            if (moving && targetId && !target) return fail(l('Select the destination again.'));
            let details;
            try {
              details = target ?? noteDetails(form, notes, edit.id);
            } catch (error) {
              return fail((error as Error).message);
            }
            const { title, folder: destination } = details;
            const original = notes.find((n) => n.id === edit.id);
            let saved: number | undefined;
            if (edit.selection) {
              const { source, from, to } = edit.selection;
              const mode = form.has('leaveLink') ? 'moveLinked' : 'move';
              saved = book.saveSelection(title, destination, source, from, to, mode, target);
            } else if (original) {
              saved = book.renameNote(original, title, destination);
            } else if (!edit.id) {
              saved = book.saveNote(title, destination, edit.body ?? '');
            }
            if (saved) {
              select(saved, destination, original ? mode : defaultEditor);
              if (
                (original && expanded === saved) ||
                (!edit.id &&
                  !moving &&
                  edit.body === undefined &&
                  matchMedia('(min-width: 781px)').matches)
              )
                expand(saved);
            }
          }}
        >
          <h2>{moving ? l('Move selection') : edit.id ? l('Edit metadata') : l('New note')}</h2>
          {moving && (
            <div class="selection-preview">
              <small>
                {l('From “')}
                {moving.source.title}
                {l('” · Will move when saved')}
              </small>
              <p>
                {l('Initial content:')}{' '}
                <TextPreview
                  titles={book.noteTitles()}
                  source={moving.source.body.slice(
                    moving.from,
                    Math.min(moving.to, moving.from + 240),
                  )}
                />
                {moving.to - moving.from > 240 && '…'}
              </p>
            </div>
          )}
          {moving && targetSearch.input}
          {moving && (
            <label>
              {l('Destination note')}
              <select value={targetId} onChange={(e) => setTargetId(e.currentTarget.value)}>
                <option value="">{l('New note …')}</option>
                {notes
                  .filter((n) => n.id !== moving.source.id && targetSearch.matches(n.title))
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
            <small>{l('The text will be appended to the destination note.')}</small>
          ) : (
            <NoteFields
              folders={folders}
              title={edit.title}
              folder={edit.folder}
              titleField={titleField}
            />
          )}
          {moving && (
            <label class="row leave-link">
              <input type="checkbox" name="leaveLink" />
              {l('Leave a link to the destination note')}
            </label>
          )}
          <div class="row">
            <button class="primary">{l('Save')}</button>
            <button
              type="button"
              onClick={() => {
                setEdit(undefined);
                fail('');
              }}
            >
              {l('Cancel')}
            </button>
          </div>
        </form>
      )}
      {current && (!edit || moving) ? (
        <section class="panel stack note-sheet" hidden={!!moving} key={current.id}>
          <div class="row wrap note-heading">
            <NoteTitle note={current} book={book} fail={fail} />
            <button
              class="icon enlarge-note"
              aria-label={large ? l('Close expanded view') : l('Expand note')}
              aria-pressed={large}
              onClick={() => expand(large ? undefined : current.id)}
            >
              {large ? <Shrink /> : <Expand />}
            </button>
            <PinButton book={book} target={current.id} pinned={pins.notes.has(current.id)} />
            <button class="icon" aria-label={l('Edit metadata')} onClick={() => beginEdit(current)}>
              <FileSliders />
            </button>
            <button
              class="icon"
              aria-label={l('Export Markdown')}
              onClick={() =>
                saveFile(current.title.replace(/[^\p{L}\p{N} ._-]/gu, '_') + '.md', current.body)
              }
            >
              <Download />
            </button>
            <button
              class="icon"
              aria-label={l('Delete note')}
              onClick={() => {
                if (confirm(l('Delete “{title}” permanently?', { title: current.title }))) {
                  expand(undefined);
                  book.deleteNote(current);
                  showMode(defaultEditor);
                }
              }}
            >
              <Trash2 />
            </button>
          </div>
          {!edit && error && <p role="alert">{error}</p>}
          <MarkdownTabs
            account={mode === 'read' ? account : undefined}
            mode={mode}
            defaultEditor={defaultEditor}
            change={tabs.select}
          />
          <NoteEditor
            account={account}
            write={() => showMode('source')}
            preview={preview || !!moving}
            note={current}
            notes={notes}
            book={book}
            move={(from, to) => beginEdit(selectionForm(current, from, to))}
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
                  move={(from, to) => beginEdit(selectionForm(current, from, to))}
                  account={account}
                />
              ) : (
                <Preview {...props} />
              );
            }}
          </NoteEditor>
          <footer class="note-dates">
            {current.folder && (
              <span class="note-current-folder">
                <OverflowText text={current.folder} />
              </span>
            )}
            <span>
              {l('Created')} <NoteDate value={current.created_at} detailed />
            </span>
            <span>
              {l('Last modified')} <NoteDate value={current.updated_at} detailed />
            </span>
          </footer>
          <Backlinks book={book} target={current.id} note={openLinkedNote} openDay={openDay} />
        </section>
      ) : (
        !edit && (
          <section class="panel stack">
            <p>
              {l(
                'Create a note or import a Markdown or HTML file. Use the link picker to connect notes and open them in reading view.',
              )}
            </p>
          </section>
        )
      )}
    </div>
  );
}
