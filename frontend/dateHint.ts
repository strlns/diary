import { syntaxTree } from '@codemirror/language';
import { StateEffect, StateField, type EditorState } from '@codemirror/state';
import { EditorView, keymap, showTooltip, type Tooltip } from '@codemirror/view';
import { suggestedLink, dateChoices, dateOptions, dateFragment, listPrefix } from './noteDates';
import { tableCell } from './noteTable';

export function dateTrigger(prefix:string, shortcuts:boolean) {
  return (shortcuts && /(?:^|\s)(@[\p{L}\d.+-]{1,14})$/u.exec(prefix)) ||
    dateFragment.exec(prefix) || /(?:^|[\s|(])(heute|gestern|morgen|übermorgen)$/i.exec(prefix);
}

export function dateHintAt(state: EditorState, shortcuts=false) {
  const {head,empty} = state.selection.main;
  if (!empty) return;
  const line = state.doc.lineAt(head);
  const prefix = state.sliceDoc(Math.max(line.from,head-36),head);
  const match = dateTrigger(prefix,shortcuts);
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
  const fragment=match[1];
  const options=fragment.startsWith('@') || /^(heute|gestern|morgen|übermorgen)$/i.test(fragment)
    ? dateChoices(fragment.replace(/^@/,'')).slice(0,3).map(choice=>choice.date)
    : dateOptions(fragment,previous);
  if (options.length) return {pos:head,from:head-fragment.length,fragment,options,links:options.map(label=>suggestedLink(label,previous))};
}

const dismiss = StateEffect.define<null>();
const field = StateField.define<ReturnType<typeof dateHintAt>>({
  create:()=>undefined,
  update(value,tr) {
    if (tr.effects.some(e=>e.is(dismiss))) return;
    if (tr.docChanged) return tr.isUserEvent('input.type') ? dateHintAt(tr.state) : undefined;
    return tr.selection ? undefined : value;
  }
});

function accept(view: EditorView,index=0) {
  const item = view.state.field(field);
  if (!item || view.composing) return false;
  const insert=item.links[index];
  view.dispatch({changes:{from:item.from,to:item.pos,insert},selection:{anchor:item.from+insert.length},scrollIntoView:true});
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
      const dom = document.createElement('div');
      dom.className='date-popup';
      item.options.forEach((date,index)=>{
        const button=document.createElement('button');
        button.type='button';
        button.className='date-hint';
        button.textContent=date;
        button.onmousedown=e=>e.preventDefault();
        button.onclick=()=>{ if (view.state.field(field)===item) accept(view,index); };
        dom.append(button);
      });
      return {dom};
    }};
  })
];
