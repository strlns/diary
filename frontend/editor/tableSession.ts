import { imageInsert, type PreparedImage } from './imageInsert';
import { isolateHistory, undo, redo, undoDepth, redoDepth } from '@codemirror/commands';
import { Transaction } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import { type Grid, parseGrid, serialize, unsupported } from './tableSource';

const conflict = 'Der Notiztext hat sich geändert. Bitte öffne die Tabelle erneut.';
const rejected = 'Änderung nicht gespeichert. Bitte prüfe den Speicherplatz.';

// All confirmed edits pass through the mounted Markdown editor, including undo/redo.
// Keep the original boundaries fixed even if the table grows or contains duplicate rows.
export function tableSession(
  view: EditorView,
  from: number,
  original: string,
  table: HTMLTableElement,
) {
  let doc = view.state.doc;
  let source = original;
  const before = doc.sliceString(0, from),
    after = doc.sliceString(from + original.length);
  const initialDepth = undoDepth(view.state);
  let redos = 0,
    lastCell = '';
  const check = () => {
    if (
      !view.dom.isConnected ||
      view.state.doc !== doc ||
      doc.sliceString(from, from + source.length) !== source
    )
      throw Error(conflict);
  };
  check();
  const originalGrid = parseGrid(original, table);

  const protectedCells = new Map(
    originalGrid.rows
      .flat()
      .filter((c) => c.locked)
      .map((c) => [c.raw, c]),
  );

  function write(next: string, cell = '', image?: PreparedImage) {
    check();
    if (source === next) return;
    let left = 0,
      right = 0;
    // Match the suffix first so typing a space before cell padding stays in the same undo group.
    const limit = Math.min(source.length, next.length);
    while (right < limit && source[source.length - 1 - right] === next[next.length - 1 - right])
      right++;
    while (left < limit - right && source[left] === next[left]) left++;
    const insert = next.slice(left, next.length - right);
    const changes = { from: from + left, to: from + source.length - right, insert };
    view.dispatch({
      changes,
      selection: { anchor: changes.from + insert.length },
      annotations: cell
        ? [
            Transaction.userEvent.of('input.type'),
            ...(cell !== lastCell ? [isolateHistory.of('before')] : []),
          ]
        : image
          ? [isolateHistory.of('full'), imageInsert.of(image)]
          : isolateHistory.of('full'),
    });
    if (view.state.doc === doc) throw Error(rejected);
    doc = view.state.doc;
    source = next;
    redos = 0;
    lastCell = cell;
  }

  return {
    originalGrid,
    get changed() {
      return source !== original;
    },
    get canUndo() {
      return undoDepth(view.state) > initialDepth;
    },
    get canRedo() {
      return redos > 0 && redoDepth(view.state) > 0;
    },
    remove() {
      write('');
    },
    save(grid: Grid, cell?: string, image?: PreparedImage) {
      const next = serialize(grid);
      if (next.length > 256000) throw Error(unsupported);
      const parsed = parseGrid(next);
      if (
        parsed.rows.length !== grid.rows.length ||
        parsed.rules.length !== grid.rules.length ||
        parsed.rows.some((row, i) =>
          row.some((c, j) => {
            const expected = grid.rows[i][j];
            return (
              c.raw !== expected.raw ||
              (!expected.locked &&
                (c.locked || c.block !== expected.block || c.text !== expected.text.trim()))
            );
          }),
        )
      )
        throw Error(
          'Diese Eingabe ändert die Markdown-Formatierung. Bitte in Markdown bearbeiten.',
        );
      write(next, cell, image);
      if (!cell) {
        for (const row of grid.rows) for (const c of row) if (c.links) protectedCells.set(c.raw, c);
      }
    },
    history(back: boolean) {
      check();
      if (back ? !this.canUndo : !this.canRedo) return;
      let grid: Grid | undefined;
      const ok = (back ? undo : redo)({
        state: view.state,
        dispatch: (tr) => {
          const text = tr.state.sliceDoc();
          if (!text.startsWith(before) || !text.endsWith(after)) throw Error(conflict);
          const next = text.slice(from, text.length - after.length);
          grid = parseGrid(next);
          for (const cell of grid.rows.flat()) {
            const original = protectedCells.get(cell.raw);
            if (original) Object.assign(cell, original);
          }
          view.dispatch(tr);
          if (view.state.doc !== tr.state.doc) throw Error(rejected);
          source = next;
          doc = view.state.doc;
          lastCell = '';
          redos += back ? 1 : -1;
        },
      });
      return ok ? grid : undefined;
    },
  };
}
export type TableSession = ReturnType<typeof tableSession>;
