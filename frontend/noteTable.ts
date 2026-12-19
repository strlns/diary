import { syntaxTree } from '@codemirror/language';
import type { EditorView } from '@codemirror/view';
import { Point, TableEditor, options } from '@susisu/mte-kernel';

export function tableAt(view: EditorView) {
  const {state} = view;
  const pos = state.selection.main.head;
  const tree = syntaxTree(state);
  for (const side of [-1,1] as const) {
    let node = tree.resolveInner(pos, side);
    while (node.parent && node.name !== 'Table') node = node.parent;
    if (node.name === 'Table' && /^ *\|/.test(state.doc.lineAt(pos).text)) return node;
  }
}

export function editTable(view: EditorView, action: 'format'|'nextCell'|'previousCell'|'insertRow'|'insertColumn') {
  const table = tableAt(view);
  if (!table) return false;
  const {doc, selection} = view.state;
  const first = doc.lineAt(table.from);
  const last = doc.lineAt(table.to);
  const lines = doc.sliceString(first.from,last.to).split('\n');
  // Limit the kernel to a single GFM table with explicit leading pipes.
  if (!lines.every(line => /^ *\|/.test(line))) return false;
  const current = doc.lineAt(selection.main.head);
  let head = new Point(current.number-first.number,selection.main.head-current.from);
  let anchor = head;
  const editor = new TableEditor({
    getCursorPosition: () => head,
    setCursorPosition(p) { anchor = head = p; },
    setSelectionRange(range) { anchor = range.start; head = range.end; },
    getLastRow: () => lines.length-1,
    acceptsTableEdit: row => row >= 0 && row < lines.length,
    getLine: row => lines[row],
    insertLine(row, line) { lines.splice(row,0,line); },
    deleteLine(row) { lines.splice(row,1); },
    replaceLines(start,end,replacement) { lines.splice(start,end-start,...replacement); },
    transact(fn) { fn(); }
  });
  editor[action](options({}));
  const offset = (p: Point) => first.from + lines.slice(0,p.row).reduce((n,s) => n+s.length+1,0) + p.column;
  const insert = lines.join('\n');
  view.dispatch({
    changes: insert === doc.sliceString(first.from,last.to) ? [] : {from:first.from,to:last.to,insert},
    selection: {anchor:offset(anchor),head:offset(head)}, scrollIntoView:true
  });
  return true;
}
