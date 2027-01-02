import { l } from '../i18n.ts';
import { syntaxTree } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';
import { Point, TableEditor, options } from '@susisu/mte-kernel';

export function tableAt(view: EditorView) {
  const { state } = view;
  const pos = state.selection.main.head;
  const tree = syntaxTree(state);
  for (const side of [-1, 1] as const) {
    let node = tree.resolveInner(pos, side);
    while (node.parent && node.name !== 'Table') node = node.parent;
    if (node.name === 'Table' && /^ *\|/.test(state.doc.lineAt(pos).text)) return node;
  }
}

export function editTable(
  view: EditorView,
  action: 'format' | 'nextCell' | 'previousCell' | 'insertRow' | 'insertColumn',
) {
  const table = tableAt(view);
  if (!table) return false;
  const { doc, selection } = view.state;
  const first = doc.lineAt(table.from);
  const last = doc.lineAt(table.to);
  const lines = doc.sliceString(first.from, last.to).split('\n');
  // Limit the kernel to a single GFM table with explicit leading pipes.
  if (!lines.every((line) => /^ *\|/.test(line))) return false;
  const current = doc.lineAt(selection.main.head);
  let head = new Point(current.number - first.number, selection.main.head - current.from);
  let anchor = head;
  const editor = new TableEditor({
    getCursorPosition: () => head,
    setCursorPosition(p) {
      anchor = head = p;
    },
    setSelectionRange(range) {
      anchor = range.start;
      head = range.end;
    },
    getLastRow: () => lines.length - 1,
    acceptsTableEdit: (row) => row >= 0 && row < lines.length,
    getLine: (row) => lines[row],
    insertLine(row, line) {
      lines.splice(row, 0, line);
    },
    deleteLine(row) {
      lines.splice(row, 1);
    },
    replaceLines(start, end, replacement) {
      lines.splice(start, end - start, ...replacement);
    },
    transact(fn) {
      fn();
    },
  });
  // The kernel inserts above the focus. For a plan the new row belongs below it.
  if (action === 'insertRow' && current.number === last.number) {
    editor.nextRow(options({}));
  } else {
    if (action === 'insertRow' && head.row >= 2) head = new Point(head.row + 1, 0);
    editor[action](options({}));
  }
  const offset = (p: Point) =>
    first.from + lines.slice(0, p.row).reduce((n, s) => n + s.length + 1, 0) + p.column;
  const insert = lines.join('\n');
  view.dispatch({
    changes:
      insert === doc.sliceString(first.from, last.to)
        ? []
        : { from: first.from, to: last.to, insert },
    selection: { anchor: offset(anchor), head: offset(head) },
    scrollIntoView: true,
  });
  return true;
}

type Node = ReturnType<typeof syntaxTree>['topNode'];

// Lezer excludes escaped pipes and reports delimiters even around empty cells.
export function cells(row: Node) {
  const bars = row.getChildren('TableDelimiter');
  const start = bars[0]?.from === row.from ? bars.shift()!.to : row.from;
  const ends = bars.map((b) => b.from);
  if (bars.at(-1)?.to !== row.to) ends.push(row.to);
  return ends.map((to, i) => ({ from: i ? ends[i - 1] + 1 : start, to }));
}

export function tableCell(state: EditorView['state']) {
  const pos = state.selection.main.head;
  const row = syntaxTree(state).resolveInner(pos, -1);
  let current = row;
  while (current.parent && current.name !== 'TableRow') current = current.parent;
  if (current.name !== 'TableRow') return;
  const ranges = cells(current);
  const column = ranges.findIndex((c) => c.from <= pos && c.to >= pos);
  if (column < 0) return;
  const prior = current.prevSibling;
  const cell = prior?.name === 'TableRow' && cells(prior)[column];
  const previous = cell ? state.sliceDoc(cell.from, cell.to).trim() : '';
  return { row: current, column, previous, ...ranges[column] };
}

export function fillDates(view: EditorView, dates: string[]) {
  const { state } = view;
  const start = tableCell(state);
  if (!start || !state.selection.main.empty)
    throw Error(l('Place the cursor in an empty table cell.'));
  const table = start.row.parent!;
  const width = cells(table.getChild('TableHeader')!).length;
  const changes = [];
  let row: Node | null = start.row;
  let extra = '';
  for (const date of dates) {
    if (row) {
      const fields = cells(row);
      const field = fields[start.column];
      if (!field || fields.length !== width)
        throw Error(l('Table rows have different numbers of columns.'));
      if (state.sliceDoc(field.from, field.to).trim())
        throw Error(l('This date range would overwrite a populated cell.'));
      changes.push({ ...field, insert: ' ' + date + ' ' });
      row = row.nextSibling;
    } else {
      const values = Array<string>(width).fill('');
      values[start.column] = date;
      extra += '\n| ' + values.join(' | ') + ' |';
    }
  }
  if (extra) changes.push({ from: table.to, insert: extra });
  view.dispatch({
    changes,
    selection: { anchor: start.from + 1 + dates[0].length },
    scrollIntoView: true,
  });
  return true;
}

const emptyHeader = '|  |  |\n| --- | --- |\n';
const dateTableHeader = '| Date | Note |\n| --- | --- |\n';
export const emptyTable = emptyHeader + '|  |  |';
export function dateTable(dates: string[]) {
  return l(dateTableHeader) + dates.map((date) => '| ' + date + ' |  |\n').join('');
}

export function insertTable(view: EditorView, dates?: string[]) {
  const { doc, selection } = view.state;
  const line = doc.lineAt(selection.main.head);
  // A blank header directly after a list can become part of the last item.
  const start = line.text ? '\n\n' : line.number > 1 && doc.line(line.number - 1).text ? '\n' : '';
  const insert = start + (dates ? dateTable(dates) : emptyTable + '\n');
  const anchor =
    line.to +
    start.length +
    (dates ? l(dateTableHeader).length + dates[0].length + 5 : emptyHeader.length + 2);
  view.dispatch({
    changes: { from: line.to, insert },
    selection: { anchor },
    scrollIntoView: true,
  });
  return true;
}
