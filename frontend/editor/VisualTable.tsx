import { prepareImage } from '../images';
import { imageMarkdown } from '../imageMarkdown';
import type { PreparedImage } from './imageInsert';
import type { RenderImage } from './VisualEditor';
import { paragraphParts, type Format, type CellBlock } from './cellFormat';
import { followAnchor } from './floatingPosition';
import { clipped } from './popupPlacement';
import { visualFocus } from './visualFocus';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import {
  Link2,
  ImagePlus,
  ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
  CalendarPlus,
  Trash2,
  PanelTop,
  Bold,
  Italic,
  Strikethrough,
  CodeXml,
  List,
  ListOrdered,
  Quote,
} from 'lucide-preact';
import type { EditorState, Transaction } from '@milkdown/prose/state';
import type { EditorView } from '@milkdown/prose/view';
import { followingDay } from '../noteDates';
import {
  alignment,
  changeCell,
  restructure,
  unsupported,
  type Grid,
  type Operation,
} from './tableSource';
import type { TableSession } from './tableSession';
import type { Book } from '../database';
import { LinkDialog } from './LinkDialog';
import type { VisualLink } from './VisualEditor';
import { applyCellLink, linkAtCell } from './tableLinks';

export type TableStart = {
  row: number;
  col: number;
  scroll: number;
  point?: { left: number; top: number };
};

type Action = Operation | 'header' | 'next' | 'undo' | 'redo';
type Status = { row: number; col: number; grid: Grid; next?: string; link?: VisualLink };
type Draft = Status & { link: VisualLink };

// Keep markup out of the editor schema. Links are decorations on plain labels.
function documentJSON(grid: Grid) {
  return {
    type: 'doc',
    content: [
      {
        type: 'table',
        content: grid.rows.map((row, i) => ({
          type: i ? 'table_row' : 'table_header_row',
          content: row.map(({ text, parts }, j) => ({
            type: i ? 'table_cell' : 'table_header',
            attrs: { alignment: alignment(grid.rules[j]) },
            content: [
              { type: 'paragraph', content: parts ?? (text ? [{ type: 'text', text }] : []) },
            ],
          })),
        })),
      },
    ],
  };
}

function status(state: EditorState, grid: Grid): Status {
  const { $from } = state.selection;
  const row = Math.min(grid.rows.length - 1, $from.depth >= 2 ? $from.index(1) : 0);
  const col = Math.min(grid.rules.length - 1, $from.depth >= 3 ? $from.index(2) : 0);
  const previous = row > 1 && grid.rows[row - 1][col];
  const next =
    previous && !previous.locked && !grid.rows[row][col].raw.trim()
      ? followingDay('- ' + previous.text)?.trim()
      : undefined;
  const { $to } = state.selection;
  const link =
    $from.depth === 4 && $from.sameParent($to)
      ? linkAtCell(grid.rows[row][col], $from.parentOffset, $to.parentOffset)
      : undefined;
  return { row, col, grid, next, link };
}

type Kit = typeof import('./milkdown');
function controller(
  kit: Kit,
  host: HTMLElement,
  session: TableSession,
  update: (s: Status) => void,
  fail: (s: string) => void,
  edit: (draft: Draft) => void,
  renderImage?: RenderImage,
  start?: TableStart,
) {
  const {
    Editor,
    rootCtx,
    editorViewCtx,
    editorViewOptionsCtx,
    defaultValueCtx,
    docSchema,
    textSchema,
    paragraphAttr,
    paragraphSchema,
    tableSchema,
    tableHeaderRowSchema,
    tableHeaderSchema,
    tableRowSchema,
    tableCellSchema,
    tableEditingPlugin,
    keepTableAlignPlugin,
    addRowAfter,
    addColumnAfter,
    deleteRow,
    deleteColumn,
    goToNextCell,
    selectedRect,
    TableMap,
    TextSelection,
    Decoration,
    DecorationSet,
  } = kit;
  function position(state: EditorState, row: number, col: number) {
    const table = state.doc.child(0);
    return TableMap.get(table).positionAt(row, col, table) + 3;
  }

  let grid = session.originalGrid;
  let view: EditorView;
  let active = true;
  let operation: Operation | undefined;
  let escapeTab = false;
  const report = (e: unknown) => fail(e instanceof Error ? e.message : unsupported);

  function setImage(at: Grid, row: number, col: number, raw: string, prepared?: PreparedImage) {
    if (!active || grid !== at)
      throw Error('Die Tabelle hat sich geändert. Bitte erneut versuchen.');
    const rows = grid.rows.slice();
    rows[row] = rows[row].slice();
    rows[row][col] = { raw: ' ' + raw + ' ', text: '', locked: true, start: 1, image: raw };
    const next = { ...grid, rows };
    session.save(next, undefined, prepared);
    show(next, row, col);
    view.focus();
  }
  function decorations(state: EditorState) {
    const current = status(state, grid);
    const table = state.doc.firstChild!;
    const marks: InstanceType<typeof Decoration>[] = [];
    table.forEach((row, offset, i) =>
      row.forEach((cell, inner, j) => {
        const { locked, links, block, image } = grid.rows[i][j];
        const selected = current.row === i && current.col === j;
        if (!locked && !selected && !block) return;
        const from = offset + inner + 2;
        if (image && renderImage) {
          let release: (() => void) | undefined;
          marks.push(
            Decoration.widget(
              from + 2,
              () => {
                const span = document.createElement('span');
                span.className = 'visual-image table-picture';
                release = renderImage(
                  span,
                  image,
                  (value) => {
                    if (grid.rows[i]?.[j]?.image !== image) throw Error(unsupported);
                    setImage(grid, i, j, value);
                  },
                  true,
                );
                return span;
              },
              { key: i + '/' + j + '/' + image, stopEvent: () => true, destroy: () => release?.() },
            ),
          );
        }
        for (const link of links ?? []) {
          marks.push(
            Decoration.inline(from + 2 + link.begin, from + 2 + link.end, {
              class: 'table-link',
              title: 'Link mit dem Linksymbol bearbeiten',
            }),
          );
        }
        marks.push(
          Decoration.node(from, from + cell.nodeSize, {
            ...(locked
              ? {
                  'data-locked': 'true',
                  title: links
                    ? 'Link mit dem Linksymbol bearbeiten'
                    : 'Formatierte Zelle · in Markdown bearbeiten',
                }
              : {}),
            ...(block ? { 'data-block': block } : {}),
            ...(selected ? { 'data-current': 'true' } : {}),
          }),
        );
      }),
    );
    return DecorationSet.create(state.doc, marks);
  }
  function dispatch(tr: Transaction) {
    if (!active || !view) return;
    try {
      const prev = view.state;
      const state = prev.apply(tr);
      if (!state.doc.eq(prev.doc)) {
        const { row, col } = status(prev, grid);
        const table = state.doc.child(0);
        const next = operation
          ? restructure(grid, operation, row, col)
          : changeCell(
              grid,
              row,
              col,
              table.child(row).child(col).textContent,
              paragraphParts(table.child(row).child(col).child(0)),
              grid.rows[row][col].block,
            );
        // Includes ProseMirror's appended table repairs and alignment transactions.
        const expected = state.schema.nodeFromJSON(documentJSON(next));
        if (!state.doc.eq(expected))
          throw Error('Bitte nur eine einfache Zelle auf einmal bearbeiten.');
        session.save(next, operation ? undefined : row + '/' + col);
        grid = next;
        fail('');
      }
      focus.update(view, state);
    } catch (e) {
      view.updateState(view.state);
      report(e);
    }
    update(status(view.state, grid));
  }
  function select(row: number, col: number, offset = 0) {
    const state = view.state;
    const pos = position(state, row, col) + offset;
    view.dispatch(state.tr.setSelection(TextSelection.create(state.doc, pos)).scrollIntoView());
  }
  function show(next: Grid, row: number, col: number, offset = 0) {
    grid = next;
    const { state } = view;
    const doc = state.schema.nodeFromJSON(documentJSON(grid));
    view.updateState(state.apply(state.tr.replaceWith(0, state.doc.content.size, doc.content)));
    select(Math.min(row, grid.rows.length - 1), Math.min(col, grid.rules.length - 1), offset);
    fail('');
  }
  function openLink() {
    if (!active || !view || view.composing) return;
    const current = status(view.state, grid);
    if (current.link) edit({ ...current, link: current.link });
  }
  function format(kind: Format | CellBlock) {
    if (!active || !view || view.composing) return;
    try {
      const { state } = view;
      const { row, col } = status(state, grid);
      const cell = grid.rows[row][col];
      if (cell.locked || !state.selection.$from.sameParent(state.selection.$to))
        throw Error('Bitte eine einfache Zelle wählen.');
      if (kind === 'ul' || kind === 'ol' || kind === 'quote') {
        if (!cell.text.trim()) throw Error('Schreibe zuerst etwas in die Zelle.');
        const next = changeCell(
          grid,
          row,
          col,
          cell.text,
          cell.parts,
          cell.block === kind ? undefined : kind,
        );
        session.save(next);
        show(next, row, col, cell.text.length);
      } else kit.toggleMark(state.schema.marks[kind])(state, view.dispatch);
    } catch (error) {
      report(error);
    } finally {
      view.focus();
    }
  }
  function act(action: Action) {
    if (!active || !view || view.composing) return;
    try {
      const { state } = view;
      const { row, col, next } = status(state, grid);
      if (action === 'undo' || action === 'redo') {
        const restored = session.history(action === 'undo');
        if (!restored) return;
        show(restored, row, col);
      } else if (action === 'header') {
        if (grid.rows[0].some((c) => c.raw.trim())) {
          if (!confirm('Kopfzeile leeren und beim Lesen ausblenden?')) return;
          const rows = grid.rows.slice();
          rows[0] = grid.rules.map(() => ({ raw: '  ', text: '', locked: false, start: 1 }));
          const next = { ...grid, rows };
          session.save(next);
          show(next, 1, col);
        } else select(0, col);
      } else if (action === 'next') {
        if (next) view.dispatch(state.tr.insertText(next));
      } else {
        const rect = selectedRect(state);
        if (rect.right !== col + 1 || rect.bottom !== row + 1)
          throw Error('Bitte genau eine Zelle auswählen.');
        if (action === 'removeRow' && (!row || grid.rows.length <= 2))
          throw Error('Kopfzeile und eine Datenzeile bleiben erhalten.');
        if (action === 'removeCol' && grid.rules.length === 1)
          throw Error('Eine Spalte muss erhalten bleiben.');
        if (action === 'removeRow' && !confirm('Diese Zeile mit allen Inhalten entfernen?')) return;
        if (action === 'removeCol' && !confirm('Diese Spalte mit allen Inhalten entfernen?'))
          return;
        operation = action;
        const old = grid;
        if (action === 'left' || action === 'center' || action === 'right') {
          const tr = state.tr;
          const pos = rect.tableStart + rect.map.map[col];
          tr.setNodeMarkup(pos, undefined, {
            ...rect.table.nodeAt(rect.map.map[col])!.attrs,
            alignment: action,
          });
          view.dispatch(tr);
        } else {
          const command = {
            addRow: addRowAfter,
            addCol: addColumnAfter,
            removeRow: deleteRow,
            removeCol: deleteColumn,
          }[action];
          command(state, view.dispatch);
        }
        operation = undefined;
        if (old !== grid)
          select(
            action === 'addRow' ? row + 1 : Math.min(row, grid.rows.length - 1),
            action === 'addRow'
              ? 0
              : action === 'addCol'
                ? col + 1
                : Math.min(col, grid.rules.length - 1),
          );
      }
    } catch (e) {
      report(e);
    } finally {
      operation = undefined;
      view.focus();
    }
  }
  const focus = visualFocus(host);
  const editor = Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, host);
      ctx.set(defaultValueCtx, { type: 'json', value: documentJSON(grid) });
      ctx.set(editorViewOptionsCtx, {
        handleScrollToSelection: focus.handleScrollToSelection,
        attributes: {
          'aria-label': 'Tabelleninhalt',
          spellcheck: 'false',
          autocorrect: 'off',
          autocapitalize: 'off',
        },
        dispatchTransaction: dispatch,
        decorations,
        handleKeyDown(v, e) {
          if (e.isComposing) return false;
          const key = e.key.toLowerCase();
          if ((e.ctrlKey || e.metaKey) && (key === 'b' || key === 'i')) {
            format(key === 'b' ? 'strong' : 'emphasis');
            return true;
          }
          if ((e.ctrlKey || e.metaKey) && key === 'k') {
            openLink();
            return true;
          }
          if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'y')) {
            act(e.shiftKey || key === 'y' ? 'redo' : 'undo');
            return true;
          }
          const leave = escapeTab;
          escapeTab = key === 'escape';
          if (key === 'tab')
            return !leave && goToNextCell(e.shiftKey ? -1 : 1)(v.state, v.dispatch);
          if (key === 'enter') {
            goToNextCell(1)(v.state, v.dispatch);
            return true;
          }
          return false;
        },
        handleDOMEvents: {
          beforeinput(_v, e) {
            if (e.inputType !== 'historyUndo' && e.inputType !== 'historyRedo') return false;
            e.preventDefault();
            act(e.inputType === 'historyUndo' ? 'undo' : 'redo');
            return true;
          },
        },
      });
    })
    .use(
      [
        docSchema,
        textSchema,
        paragraphAttr,
        paragraphSchema,
        kit.strongAttr,
        kit.strongSchema,
        kit.emphasisAttr,
        kit.emphasisSchema,
        kit.inlineCodeAttr,
        kit.inlineCodeSchema,
        kit.strikethroughAttr,
        kit.strikethroughSchema,
        tableSchema,
        tableHeaderRowSchema,
        tableHeaderSchema,
        tableRowSchema,
        tableCellSchema,
        tableEditingPlugin,
        keepTableAlignPlugin,
      ].flat(),
    );
  const ready = editor.create().then(() => {
    if (!active) return;
    view = editor.ctx.get(editorViewCtx);
    if (start) {
      const table = host.querySelector('table')!;
      table.scrollLeft = start.scroll;
      const from = position(view.state, start.row, start.col);
      const end = from + grid.rows[start.row][start.col].text.length;
      const hit = start.point && view.posAtCoords(start.point);
      const pos = hit ? Math.max(from, Math.min(end, hit.pos)) : from;
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos)));
    } else select(1, 0);
    view.focus();
  });
  return {
    ready,
    act,
    openLink,
    format,
    focus: () => view.focus(),
    async insertImage(file: File) {
      const { row, col } = status(view.state, grid);
      const at = grid;
      if (grid.rows[row][col].raw.trim()) throw Error('Bitte eine leere Zelle auswählen.');
      const prepared = await prepareImage(file);
      if (!active || !host.isConnected || host.closest('[inert]')) return;
      setImage(
        at,
        row,
        col,
        imageMarkdown(prepared.meta.id, 'Bild', { width: 144, height: 144 }),
        prepared,
      );
    },
    saveLink(draft: Draft, value: string, title: (id: string) => string | undefined) {
      if (!active || draft.grid !== grid) throw Error('Öffne den Link erneut.');
      const { row, col, link } = draft;
      const next = applyCellLink(grid, row, col, link, value, title);
      session.save(next.grid);
      show(next.grid, row, col, next.offset);
    },
    paste(value: string) {
      if (view && value) view.dispatch(view.state.tr.insertText(value));
    },
    destroy() {
      active = false;
      focus.release();
      void ready
        .catch(() => {})
        .then(() => editor.destroy())
        .catch(() => {});
    },
  };
}

export function VisualTable({
  renderImage,
  book,
  kit,
  session,
  start,
  close,
}: {
  renderImage?: RenderImage;
  book: Book;
  kit: Kit;
  session: TableSession;
  start?: TableStart;
  close: (focus?: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [pending, wait] = useState(false);
  const toolbar = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const instance = useRef<ReturnType<typeof controller>>();
  const [state, update] = useState<Status>();
  const [error, fail] = useState('');
  const [editing, edit] = useState<Draft & { titles: Map<string, string> }>();
  const closeLink = () => {
    edit(undefined);
    instance.current?.focus();
  };
  useLayoutEffect(() => {
    const editor = controller(
      kit,
      host.current!,
      session,
      update,
      fail,
      (draft) => {
        edit({ ...draft, titles: book.noteTitles() });
      },
      renderImage,
      start,
    );
    instance.current = editor;
    void editor.ready.catch(() => fail(unsupported));
    const root = section.current!;
    function outside(e: Event) {
      if (root.isConnected && e.target instanceof Node && !root.contains(e.target)) close(false);
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      editor.destroy();
    };
  }, []);
  useLayoutEffect(() => {
    if (!start) return;
    const bar = toolbar.current!;
    const area = host.current!;
    return followAnchor(
      bar,
      area,
      (clip, viewport) => {
        const table = clipped(area.getBoundingClientRect(), clip);
        if (!table) return;
        const active = area.querySelector('[data-current]')?.getBoundingClientRect();
        const bounds = active && clipped(active, clip);
        // The scroll container clips the table, but the floating bar can
        // use the space outside it. Prefer keeping all visible rows clear.
        const space = bar.offsetHeight + 16;
        const protect =
          table.top - viewport.top >= space || viewport.bottom - table.bottom >= space
            ? table
            : (bounds ?? table);
        return {
          left: table.right - bar.offsetWidth / 2,
          top: protect.top,
          bottom: protect.bottom,
        };
      },
      'selection',
      area.closest('.visual-block-editor')?.querySelector('.visual-bar'),
    );
  }, [start, state?.row, state?.col]);
  useLayoutEffect(() => {
    if (!matchMedia('(pointer: coarse), (max-width: 600px)').matches) return;
    const viewport = window.visualViewport;
    const hostElement = host.current!;
    const reveal = () => {
      const current = hostElement.querySelector('[data-current]');
      if (!current || !hostElement.contains(document.activeElement)) return;
      const rect = current.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? innerHeight);
      if (rect.top < top || rect.bottom > bottom || rect.left < 0 || rect.right > innerWidth)
        current.scrollIntoView({ block: 'center', inline: 'nearest' });
    };
    const frame = requestAnimationFrame(reveal);
    viewport?.addEventListener('resize', reveal);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', reveal);
    };
  }, [state?.row, state?.col]);
  const act = (action: Action) => instance.current?.act(action);
  const locked = state?.grid.rows.some((r) => r.some((c) => c.locked));
  return (
    <section
      ref={section}
      class="visual-table"
      aria-label="Tabelle bearbeiten"
      onKeyDown={(e) => {
        if (
          e.key === 'Escape' &&
          !e.isComposing &&
          !section.current?.querySelector('dialog[open]')
        ) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <input
        hidden
        ref={picker}
        type="file"
        accept="image/*"
        aria-label="Bild für Tabellenzelle"
        onChange={async (e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (!file || pending) return;
          wait(true);
          try {
            await instance.current?.insertImage(file);
          } catch (error) {
            fail(error instanceof Error ? error.message : unsupported);
          } finally {
            wait(false);
          }
        }}
      />
      <div ref={toolbar} class="row table-toolbar" role="group" aria-label="Tabellenwerkzeuge">
        <div class="row table-actions" onMouseDown={(e) => e.preventDefault()}>
          {(
            [
              ['strong', 'Fett', Bold],
              ['emphasis', 'Kursiv', Italic],
              ['strike_through', 'Durchstreichen', Strikethrough],
              ['inlineCode', 'Inline-Code', CodeXml],
              ['ul', 'Aufzählung', List],
              ['ol', 'Nummerierte Liste', ListOrdered],
              ['quote', 'Zitat', Quote],
            ] as const
          ).map(([kind, label, Icon]) => (
            <button
              type="button"
              class="icon"
              aria-label={label}
              disabled={!state || state.grid.rows[state.row][state.col].locked}
              onClick={() => instance.current?.format(kind)}
            >
              <Icon />
            </button>
          ))}
          {renderImage && (
            <button
              class="icon"
              type="button"
              aria-label="Bild in leere Zelle einfügen"
              disabled={pending || !state || !!state.grid.rows[state.row][state.col].raw.trim()}
              onClick={() => picker.current?.click()}
            >
              <ImagePlus />
            </button>
          )}
          <button onClick={() => act('addRow')}>+ Zeile</button>
          <button onClick={() => act('addCol')}>+ Spalte</button>
          <button
            disabled={!state?.row || state.grid.rows.length <= 2}
            onClick={() => act('removeRow')}
          >
            − Zeile
          </button>
          <button
            disabled={!state || state.grid.rules.length <= 1}
            onClick={() => act('removeCol')}
          >
            − Spalte
          </button>
          {(
            [
              ['left', 'Links', AlignLeft],
              ['center', 'Mittig', AlignCenter],
              ['right', 'Rechts', AlignRight],
            ] as const
          ).map(([op, label, Icon]) => (
            <button
              class="icon"
              aria-label={label + ' ausrichten'}
              aria-pressed={!!state && alignment(state.grid.rules[state.col]) === op}
              onClick={() => act(op)}
            >
              <Icon />
            </button>
          ))}
          <button
            type="button"
            class="icon"
            aria-label={state?.link?.target ? 'Link bearbeiten' : 'Link einfügen'}
            aria-haspopup="dialog"
            disabled={!state?.link}
            onClick={() => instance.current?.openLink()}
          >
            <Link2 />
          </button>
          <button
            class="icon"
            aria-label="Rückgängig"
            disabled={!session.canUndo}
            onClick={() => act('undo')}
          >
            <Undo2 />
          </button>
          <button
            class="icon"
            aria-label="Wiederholen"
            disabled={!session.canRedo}
            onClick={() => act('redo')}
          >
            <Redo2 />
          </button>
          <button
            type="button"
            class="icon"
            aria-label={
              state?.grid.rows[0].some((c) => c.raw.trim())
                ? 'Kopfzeile entfernen'
                : 'Kopfzeile bearbeiten'
            }
            onClick={() => act('header')}
          >
            <PanelTop />
          </button>
          {state?.next && (
            <button onClick={() => act('next')}>
              <CalendarPlus />
              {state.next}
            </button>
          )}
        </div>
        <button
          type="button"
          class="icon"
          aria-label="Tabelle löschen"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (!confirm('Die ganze Tabelle mit allen Inhalten löschen?')) return;
            try {
              session.remove();
              close();
            } catch (e) {
              fail(e instanceof Error ? e.message : unsupported);
            }
          }}
        >
          <Trash2 />
        </button>
      </div>
      <div
        class="table-scroll"
        ref={host}
        onPasteCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          instance.current?.paste(e.clipboardData?.getData('text/plain') ?? '');
        }}
        onDragStartCapture={(e) => e.preventDefault()}
        onDropCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      />
      {editing && (
        <LinkDialog
          book={book}
          link={editing.link}
          close={closeLink}
          save={(value, noteTitle) => {
            instance.current!.saveLink(editing, value, (id) =>
              value === '[[' + id + ']]' ? noteTitle : editing.titles.get(id),
            );
            closeLink();
          }}
        />
      )}
      {pending && (
        <span class="table-pending" aria-live="polite">
          <ImageIcon /> Bild wird vorbereitet …
        </span>
      )}
      {error && <p role="alert">{error}</p>}
      {locked && (
        <small>Gestrichelte Zellen sind geschützt. Links bearbeitest du über das Linksymbol.</small>
      )}
    </section>
  );
}
