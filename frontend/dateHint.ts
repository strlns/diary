import { syntaxTree } from '@codemirror/language';
import { StateEffect, StateField, type EditorState } from '@codemirror/state';
import { EditorView, keymap, showTooltip, type Tooltip } from '@codemirror/view';
import { completeDate, listPrefix } from './noteDates';
import { tableCell } from './noteTable';

function hint(state: EditorState) {
  const {head,empty} = state.selection.main;
  if (!empty) return;
  const line = state.doc.lineAt(head);
  const prefix = state.sliceDoc(Math.max(line.from,head-25),head);
  const match = /(?:^|[\s|(])((?:(?:So|Mo|Di|Mi|Do|Fr|Sa), *)?\d{1,2}\.[\d.]{0,6})$/i.exec(prefix);
  if (!match || /[\p{L}\d.]/u.test(state.sliceDoc(head,head+1))) return;
  let previous = '';
  for (let node = syntaxTree(state).resolveInner(head,-1); node.parent; node = node.parent) {
    if (['FencedCode','CodeBlock','InlineCode','HTMLBlock','Link','Image','LegacyWiki'].includes(node.name)) return;
    if (node.name === 'TableRow') {
      const cell = tableCell(state);
      if (cell && state.sliceDoc(cell.from,head).trimStart() === match[1]) previous = cell.previous;
    }
    if (node.name === 'ListItem') {
      const sibling = node.prevSibling;
      const before = state.sliceDoc(line.from,head-match[1].length);
      if (sibling?.name === 'ListItem' && listPrefix.exec(before)?.[0] === before) {
        previous = state.doc.lineAt(sibling.from).text.replace(listPrefix,'');
      }
      break;
    }
  }
  const date = completeDate(match[1],previous);
  if (date) return {pos:head,date,insert:date.slice(match[1].length)};
}

const dismiss = StateEffect.define<null>();
const field = StateField.define<ReturnType<typeof hint>>({
  create:()=>undefined,
  update(value,tr) {
    if (tr.effects.some(e=>e.is(dismiss))) return;
    if (tr.docChanged) return tr.isUserEvent('input.type') ? hint(tr.state) : undefined;
    return tr.selection ? undefined : value;
  }
});

function accept(view: EditorView) {
  const item = view.state.field(field);
  if (!item || view.composing) return false;
  view.dispatch({changes:{from:item.pos,insert:item.insert},selection:{anchor:item.pos+item.insert.length},scrollIntoView:true});
  view.focus();
  return true;
}

export const dateHint = [
  field,
  keymap.of([
    {key:'Mod-Enter',run:accept},
    {key:'Escape',run:view=>{
      if (!view.state.field(field)) return false;
      view.dispatch({effects:dismiss.of(null)});
      return true;
    }}
  ]),
  showTooltip.compute([field],(state): Tooltip|null => {
    const item = state.field(field);
    if (!item) return null;
    return {pos:item.pos,create(view) {
      const dom = document.createElement('button');
      dom.type = 'button';
      dom.className = 'date-hint';
      dom.textContent = item.date;
      dom.title = 'Datum ergänzen (Strg/⌘ + Enter)';
      dom.onmousedown = e=>e.preventDefault();
      dom.onclick = ()=>{ if (view.state.field(field) === item) accept(view); };
      return {dom};
    }};
  })
];
