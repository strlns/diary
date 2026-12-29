import { LinkDialog } from '../editor/LinkDialog';
import type { VisualLink } from '../editor/VisualEditor';
import { sourceLink } from '../editor/sourceLink';
import { afterVisualBlock } from '../editor/visualSource';
import type { ComponentChildren } from 'preact';
import type { AccountProfile } from '../Profile';
import type { Profile } from '../api';
import { prepareImage } from '../images';
import { imageMarkdown } from '../imageMarkdown';
import { message } from '../common';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import {
  Settings2,
  Scissors,
  ImagePlus,
  Bold,
  Italic,
  List,
  ListOrdered,
  ListChecks,
  IndentIncrease,
  IndentDecrease,
  CalendarDays,
  Link2,
  Table2,
  Undo2,
  Redo2,
  Heading2,
} from 'lucide-preact';
import { EditorView, keymap, highlightActiveLine, type Command } from '@codemirror/view';
import { Annotation, EditorState, Prec } from '@codemirror/state';
import {
  isolateHistory,
  history,
  historyKeymap,
  defaultKeymap,
  insertTab,
  indentMore,
  indentLess,
  undo,
  redo,
} from '@codemirror/commands';
import {
  autocompletion,
  acceptCompletion,
  startCompletion,
  selectedCompletion,
  completionKeymap,
} from '@codemirror/autocomplete';
import {
  markdown,
  deleteMarkupBackward,
  insertNewlineContinueMarkupCommand,
} from '@codemirror/lang-markdown';
import { syntaxTree } from '@codemirror/language';
import { GFM } from '@lezer/markdown';
import type { Book, Note } from '../database';
import { suggestions } from '../editor/noteCompletion';
import { legacyWiki } from '../noteLinks';
import { EditorHelp } from '../editor/EditorHelp';
import { DateCopy, datePlan } from '../editor/DateCopy';
import { DateInsert } from '../editor/DateInsert';
import { DatePopup } from '../editor/DatePopup';
import { dateHint, type editorHint } from '../editor/dateHint';
import { editTable, tableAt, insertTable, fillDates } from '../editor/noteTable';

const imageInsert = Annotation.define<Awaited<ReturnType<typeof prepareImage>>>();

function wrap(marker: string, end = marker): Command {
  return (view) => {
    const { from, to } = view.state.selection.main;
    const insert = marker + view.state.sliceDoc(from, to) + end;
    view.dispatch({
      changes: { from, to, insert },
      selection: { anchor: from + marker.length, head: to + marker.length },
      scrollIntoView: true,
    });
    return true;
  };
}

function prefix(marker: string): Command {
  return (view) => {
    const { doc, selection } = view.state;
    const { from, to } = selection.main;
    const first = doc.lineAt(from).number;
    const last = doc.lineAt(to > from && doc.lineAt(to).from === to ? to - 1 : to).number;
    const changes = [];
    for (let i = first; i <= last; i++) {
      const line = doc.line(i);
      const start = line.from + line.text.search(/\S|$/);
      changes.push({ from: start, insert: marker === '1. ' ? i - first + 1 + '. ' : marker });
    }
    const change = view.state.changes(changes);
    view.dispatch({
      changes: change,
      selection: { anchor: change.mapPos(from, 1), head: change.mapPos(to, 1) },
    });
    return true;
  };
}

const newline = insertNewlineContinueMarkupCommand({ nonTightLists: false });
function continueList(view: EditorView) {
  if (!newline(view)) return false;
  startCompletion(view);
  return true;
}

// Empty markers can change levels without rewriting text the user already typed.
const emptyItem = /^( *)([-*+]|\d+[.)]) (?:\[ \] )?$/;
function indentItem(view: EditorView, backwards = false) {
  const { state } = view;
  const { head, empty } = state.selection.main;
  const line = state.doc.lineAt(head);
  const marker = emptyItem.test(line.text);
  if (empty && head === line.to && marker) {
    let item = syntaxTree(state).resolveInner(head, -1);
    while (item.parent && item.name !== 'ListItem') item = item.parent;
    if (item.name === 'ListItem') {
      if (backwards && item.parent?.parent?.name === 'ListItem') return continueList(view);
      const sibling = item.prevSibling;
      if (!backwards && sibling?.name === 'ListItem') {
        const parent = state.doc.lineAt(sibling.from).text;
        const prefix = /^ *(?:[-*+]|\d+[.)]) +/.exec(parent)?.[0];
        if (prefix) {
          const child = line.text.trimStart().replace(/^\d+/, '1');
          const insert = ' '.repeat(prefix.length) + child;
          view.dispatch({
            changes: { from: line.from, to: head, insert },
            selection: { anchor: line.from + insert.length },
          });
          return true;
        }
      }
    }
  }
  return backwards ? indentLess(view) : indentMore(view);
}

function tab(view: EditorView, mode: Profile['tabMode'], backwards = false) {
  if (!backwards && acceptCompletion(view)) return true;
  if (editTable(view, backwards ? 'previousCell' : 'nextCell')) return true;
  if (!backwards && mode !== 'line') {
    const { head } = view.state.selection.main;
    const line = view.state.doc.lineAt(head);
    if (head !== line.to || !emptyItem.test(line.text)) return insertTab(view);
  }
  return indentItem(view, backwards);
}

function canMove(state: EditorState) {
  const { from, to } = state.selection.main;
  // A selection ending at the start of the next line excludes that line.
  return (
    state.selection.ranges.length === 1 &&
    to > from &&
    state.doc.lineAt(to - 1).number >= state.doc.lineAt(from).number + 2 &&
    /\S/.test(state.sliceDoc(from, to))
  );
}

function EditorSettings({ account, close }: { account: AccountProfile; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState(account.value.tabMode ?? 'cursor');
  const [busy, block] = useState(false);
  const [error, fail] = useState('');
  useLayoutEffect(() => {
    dialog.current!.showModal();
  }, []);
  async function save() {
    block(true);
    fail('');
    try {
      await account.save({ ...account.value, tabMode: mode });
      dialog.current?.close();
    } catch (e) {
      fail(message(e));
    } finally {
      block(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      class="preferences"
      aria-label="Editor-Einstellungen"
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClose={close}
    >
      <h2>Editor-Einstellungen</h2>
      <fieldset disabled={busy}>
        <legend>Tabulatortaste</legend>
        <label class="row leave-link">
          <input
            type="radio"
            name="tabMode"
            checked={mode === 'cursor'}
            onChange={() => setMode('cursor')}
          />
          Tabulator am Cursor einfügen
        </label>
        <label class="row leave-link">
          <input
            type="radio"
            name="tabMode"
            checked={mode === 'line'}
            onChange={() => setMode('line')}
          />
          Ganze Zeile einrücken
        </label>
        <small>
          Gilt für alle Notizen deines Kontos. In beiden Modi übernimmt Tab Vorschläge, wechselt
          Tabellenzellen und rückt leere Listenpunkte oder markierte Zeilen ein.
        </small>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div class="row">
        <button disabled={busy} onClick={() => dialog.current?.close()}>
          Abbrechen
        </button>
        <button class="primary grow" disabled={busy || !account.ready} onClick={save}>
          Speichern
        </button>
      </div>
    </dialog>
  );
}

export type EditorImages = {
  busy: boolean;
  error: string;
  insert: (files: File[], pos: number, guard: () => boolean) => Promise<void>;
};

type Props = {
  account: AccountProfile;
  children: (source: () => EditorView | undefined, images: EditorImages) => ComponentChildren;
  write: () => void;
  book: Book;
  note: Note;
  notes: Note[];
  preview: boolean;
  move: (from: number, to: number) => void;
};
export function NoteEditor({ book, note, notes, preview, move, account, children, write }: Props) {
  const [link, setLink] = useState<{
    link: VisualLink;
    doc: EditorState['doc'];
    create?: boolean;
  }>();
  const [hint, showHint] = useState<ReturnType<typeof editorHint>>();
  const [settings, configure] = useState(false);
  const [dragging, drag] = useState(false);
  const [plan, setPlan] = useState<ReturnType<typeof datePlan>>();
  const [movable, setMovable] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView>();
  const latest = useRef({ notes, tabMode: account.value.tabMode });
  latest.current = { notes, tabMode: account.value.tabMode };
  const picker = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const insertion = useRef<number>();
  const [processing, processImage] = useState(false);
  const [error, fail] = useState('');
  async function insertImage(files: File[], pos: number, append = false, guard?: () => boolean) {
    const view = editor.current;
    if (!view || (guard && !guard())) return;
    if (insertion.current !== undefined)
      return fail('Bitte warte, bis das erste Bild eingefügt ist.');
    if (!files.length) return fail('Bitte eine lokale JPEG- oder PNG-Datei ablegen.');
    if (files.length !== 1) return fail('Bitte jeweils ein Bild einfügen.');
    const initial = view.state;
    insertion.current = pos;
    processImage(true);
    fail('');
    try {
      const prepared = await prepareImage(files[0]);
      if (editor.current !== view) return;
      if (guard && (!guard() || initial.doc !== view.state.doc))
        return fail('Bild nicht eingefügt. Die Auswahl hat sich geändert.');
      const from = insertion.current;
      const moved = view.state.doc !== initial.doc || !view.state.selection.eq(initial.selection);
      const prefix = append && from ? '\n\n' : '';
      const insert = prefix + imageMarkdown(prepared.meta.id);
      view.dispatch({
        changes: { from, insert },
        selection: moved
          ? undefined
          : { anchor: from + prefix.length + 2, head: from + prefix.length + 6 },
        annotations: imageInsert.of(prepared),
        scrollIntoView: true,
      });
      if (guard && view.state.doc === initial.doc)
        return fail('Bild konnte nicht gespeichert werden.');
      if (!moved && view.dom.isConnected && !view.dom.closest('[hidden]')) view.focus();
    } catch (e) {
      fail(message(e));
    } finally {
      insertion.current = undefined;
      processImage(false);
    }
  }
  const [table, inTable] = useState(false);
  const [calendar, toggleCalendar] = useState(false);
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      doc: note.body,
      dispatchTransactions(transactions, view) {
        const updated = transactions.at(-1)?.state;
        if (updated && transactions.some((tr) => tr.docChanged)) {
          const image = transactions[0]?.annotation(imageInsert);
          const saved = image
            ? book.saveImage(note, updated.sliceDoc(), image.meta, image.data)
            : book.saveBody(note.id, updated.sliceDoc());
          if (!saved) return;
        }
        view.update(transactions);
      },
      extensions: [
        EditorView.cspNonce.of(document.getElementById('app')!.dataset.styleNonce!),
        EditorView.contentAttributes.of({
          'aria-label': 'Markdown',
          spellcheck: 'false',
          autocorrect: 'off',
          autocapitalize: 'off',
        }),
        EditorState.phrases.of({ Completions: 'Vorschläge', 'Completion options': 'Vorschläge' }),
        // Keep ordinary typing grouped, but make each toolbar command a separate undo step.
        EditorState.transactionExtender.of((tr) =>
          tr.docChanged && !tr.isUserEvent('input.type') && !tr.isUserEvent('delete')
            ? { annotations: isolateHistory.of('full') }
            : null,
        ),
        EditorView.lineWrapping,
        highlightActiveLine(),
        history(),
        markdown({
          extensions: [GFM, legacyWiki],
          addKeymap: false,
          completeHTMLTags: false,
          pasteURLAsLink: false,
        }),
        autocompletion({
          override: [
            suggestions(
              () => latest.current.notes,
              (n) => book.ensureLinkId(n),
              ({ from, to, title }) =>
                setLink({
                  doc: view.state.doc,
                  link: { from, to, label: title, target: '' },
                  create: true,
                }),
              () => picker.current,
            ),
          ],
          defaultKeymap: false,
          icons: false,
          activateOnTypingDelay: 60,
          interactionDelay: 0,
        }),
        Prec.high(dateHint(showHint)),
        Prec.high(
          keymap.of([
            { key: 'Mod-b', run: wrap('**') },
            { key: 'Mod-i', run: wrap('*') },
            {
              key: 'Tab',
              run: (v) => tab(v, latest.current.tabMode),
              shift: (v) => tab(v, latest.current.tabMode, true),
              preventDefault: true,
            },
            { key: 'Mod-]', run: (v) => indentItem(v) },
            { key: 'Mod-[', run: (v) => indentItem(v, true) },
            { key: 'Ctrl-Space', run: openPicker },
            {
              key: 'Enter',
              run: (v) => selectedCompletion(v.state)?.type === 'nextDay' && continueList(v),
            },
            ...completionKeymap,
            { key: 'Enter', run: continueList },
            { key: 'Backspace', run: deleteMarkupBackward },
            ...historyKeymap,
            ...defaultKeymap,
          ]),
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && insertion.current !== undefined) {
            insertion.current = update.changes.mapPos(insertion.current, 1);
          }
          if (update.selectionSet || update.docChanged) {
            const { main, ranges } = update.state.selection;
            let plan: ReturnType<typeof datePlan>;
            if (update.transactions.some((tr) => tr.isUserEvent('input.paste'))) {
              update.changes.iterChangedRanges((_a, _b, from, to) => {
                plan = datePlan(update.state, from, to, true);
              });
            } else if (ranges.length === 1 && !main.empty) {
              plan = datePlan(update.state, main.from, main.to, false);
            }
            setPlan(plan);
            setMovable(canMove(update.state));
            picker.current = false;
            inTable(!!tableAt(update.view));
          }
        }),
      ],
    });
    setPlan(undefined);
    editor.current = view;
    inTable(!!tableAt(view));
    return () => {
      view.destroy();
      editor.current = undefined;
    };
  }, [book, note.id]);

  const wasPreview = useRef(false);
  useLayoutEffect(() => {
    if (wasPreview.current && !preview) {
      editor.current?.requestMeasure();
      editor.current?.focus();
    }
    wasPreview.current = preview;
  }, [preview]);

  function linkDialog(view: EditorView) {
    const link = sourceLink(view.state);
    if (link) setLink({ link, doc: view.state.doc });
    return !!link;
  }
  function openPicker(view: EditorView) {
    picker.current = true;
    return startCompletion(view);
  }

  function run(command: Command) {
    const view = editor.current!;
    view.focus();
    command(view);
  }
  function tool(label: string, Icon: typeof Bold, command: Command) {
    return (
      <button
        type="button"
        class="icon"
        aria-label={label}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => run(command)}
      >
        <Icon />
      </button>
    );
  }
  function fileDrag(event: DragEvent) {
    const data = event.dataTransfer;
    if ((event.target as Element).closest('.visual-note')) return false;
    if ((event.target as Element).closest('.visual-table')) {
      event.preventDefault();
      return false;
    }
    if (
      !data ||
      (!data.types.includes('Files') &&
        !data.files.length &&
        !Array.from(data.items ?? []).some((item) => item.kind === 'file'))
    )
      return false;
    event.preventDefault();
    event.stopPropagation();
    data.dropEffect = 'copy';
    return true;
  }
  // Capture before CodeMirror's text drop handler, including padding and blank space.
  return (
    <div
      class={'note-content' + (dragging ? ' file-over' : '')}
      onDragEnterCapture={(e) => {
        if (fileDrag(e)) drag(true);
      }}
      onDragOverCapture={(e) => {
        if (fileDrag(e)) drag(true);
      }}
      onDragLeaveCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) drag(false);
      }}
      onPasteCapture={(e) => {
        if (preview || !(e.target as Element).closest('.cm-content')) return;
        const files = Array.from(e.clipboardData?.files ?? []);
        const view = editor.current;
        if (!files.length || !view) return;
        e.preventDefault();
        e.stopPropagation();
        const at = afterVisualBlock(view);
        if (at === undefined)
          return fail('Am Notizende kann kein eigenständiges Bild eingefügt werden.');
        const doc = view.state.doc;
        void insertImage(files, at, true, () => view.state.doc === doc);
      }}
      onDropCapture={(e) => {
        drag(false);
        if (!fileDrag(e)) return;
        const data = e.dataTransfer!;
        const files = data.files.length
          ? Array.from(data.files)
          : Array.from(data.items)
              .map((item) => item.getAsFile())
              .filter((f): f is File => !!f);
        const view = editor.current!;
        const pos = preview
          ? view.state.doc.length
          : view.posAtCoords({ x: e.clientX, y: e.clientY }, false);
        if (preview) write();
        void insertImage(files, pos, preview);
      }}
    >
      {dragging && (
        <span class="drop-label">{preview ? 'Bild am Ende einfügen' : 'Bild hier einfügen'}</span>
      )}
      {children(() => editor.current, {
        busy: processing,
        error,
        insert: (files, pos, guard) => insertImage(files, pos, true, guard),
      })}
      {link && (
        <LinkDialog
          book={book}
          link={link.link}
          create={link.create}
          initialFolder={note.folder}
          close={() => {
            setLink(undefined);
            editor.current?.focus();
          }}
          save={(insert) => {
            const view = editor.current!;
            if (view.state.doc !== link.doc)
              throw Error('Die Notiz hat sich geändert. Öffne den Dialog erneut.');
            const { from, to } = link.link;
            if (view.state.sliceDoc(from, to) !== insert) {
              view.dispatch({
                changes: { from, to, insert },
                selection: { anchor: from + insert.length },
                scrollIntoView: true,
              });
              if (view.state.doc === link.doc) throw Error('Link konnte nicht gespeichert werden.');
            }
            setLink(undefined);
            view.focus();
          }}
        />
      )}
      {hint && !preview && !link && !settings && !calendar && (
        <DatePopup key={hint.options.join('|')} {...hint} />
      )}
      <div class="composer" hidden={preview}>
        <div class={'editor-bar' + (movable ? ' has-selection' : '')}>
          {movable && (
            <button
              type="button"
              class="move-note"
              disabled={processing}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const state = editor.current!.state;
                const { from, to } = state.selection.main;
                if (canMove(state)) move(from, to);
              }}
            >
              <Scissors />
              Auswahl verschieben
            </button>
          )}
          <div class="tools" role="group" aria-label="Markdown-Werkzeuge">
            {tool('Wikilink', Link2, linkDialog)}
            <button
              class="icon"
              aria-label="Datum einfügen"
              aria-expanded={calendar}
              onClick={() => toggleCalendar(!calendar)}
            >
              <CalendarDays />
            </button>
            <button
              class="icon"
              aria-label="Bild einfügen"
              disabled={processing}
              onClick={() => input.current?.click()}
            >
              <ImagePlus />
            </button>
            <input
              hidden
              ref={input}
              type="file"
              accept="image/*"
              aria-label="Bild auswählen"
              onChange={(e) => {
                if (e.currentTarget.files)
                  void insertImage(
                    Array.from(e.currentTarget.files),
                    editor.current!.state.selection.main.head,
                  );
                e.currentTarget.value = '';
              }}
            />
            {tool('Fett', Bold, wrap('**'))}
            {tool('Kursiv', Italic, wrap('*'))}
            {tool('Überschrift', Heading2, prefix('## '))}
            {tool('Liste', List, prefix('- '))}
            {tool('Nummerierte Liste', ListOrdered, prefix('1. '))}
            {tool('Aufgabenliste', ListChecks, prefix('- [ ] '))}
            {tool('Einrücken', IndentIncrease, (v) => indentItem(v))}
            {tool('Ausrücken', IndentDecrease, (v) => indentItem(v, true))}
            {tool('Tabelle einfügen', Table2, insertTable)}
            {tool('Rückgängig', Undo2, undo)}
            {tool('Wiederholen', Redo2, redo)}
          </div>
          <button
            class="icon help-trigger"
            type="button"
            aria-haspopup="dialog"
            disabled={!account.ready && !account.failed}
            aria-label={account.failed ? 'Profil erneut laden' : 'Editor-Einstellungen'}
            onClick={() => (account.failed ? account.reload() : configure(true))}
          >
            <Settings2 />
          </button>
          {settings && (
            <EditorSettings
              account={account}
              close={() => {
                configure(false);
                editor.current?.focus();
              }}
            />
          )}
          <EditorHelp />
        </div>
        {plan && !preview && editor.current?.state.doc === plan.doc && (
          <DateCopy plan={plan} view={editor.current} clear={() => setPlan(undefined)} />
        )}
        {calendar && (
          <DateInsert
            selected={editor.current?.state.sliceDoc(
              editor.current.state.selection.main.from,
              editor.current.state.selection.main.to,
            )}
            table={table}
            close={() => {
              toggleCalendar(false);
              editor.current?.focus();
            }}
            insert={(dates, range) => {
              const view = editor.current!;
              if (!range) view.dispatch(view.state.replaceSelection(dates[0]));
              else if (table) fillDates(view, dates);
              else insertTable(view, dates);
            }}
          />
        )}
        {table && (
          <div class="tools">
            <button onClick={() => run((v) => editTable(v, 'format'))}>Ausrichten</button>
            <button onClick={() => run((v) => editTable(v, 'insertRow'))}>+ Zeile</button>
            <button onClick={() => run((v) => editTable(v, 'insertColumn'))}>+ Spalte</button>
          </div>
        )}
        {processing && <small aria-live="polite">Bild wird verschlüsselt …</small>}
        {error && <p role="alert">{error}</p>}
        <div class="editor" ref={host} />
        <small class="note-hints">
          <span>
            <b>[[</b> Notiz
          </span>
          <span>
            <b>Montag</b> Datum
          </span>
          <span>
            <b>Esc → Tab</b> Editor verlassen
          </span>
        </small>
      </div>
    </div>
  );
}
