import { syntaxTree } from '@codemirror/language';
import { StateEffect, StateField, type EditorState } from '@codemirror/state';
import {
  EditorView,
  keymap,
  showTooltip,
  tooltips,
  repositionTooltips,
  ViewPlugin,
  type Tooltip,
} from '@codemirror/view';
import { suggestedLink, dateChoices, dateOptions, dateFragment, listPrefix } from '../noteDates';
import { visibleViewport } from './floatingPosition';
import { tableCell } from './noteTable';

export function dateTrigger(prefix: string) {
  return (
    dateFragment.exec(prefix) || /(?:^|[\s|(])(heute|gestern|morgen|übermorgen)$/i.exec(prefix)
  );
}

export function dateHintAt(state: EditorState) {
  const { head, empty } = state.selection.main;
  if (!empty) return;
  const line = state.doc.lineAt(head);
  const prefix = state.sliceDoc(Math.max(line.from, head - 36), head);
  const match = dateTrigger(prefix);
  if (!match || /[\p{L}\d.]/u.test(state.sliceDoc(head, head + 1))) return;
  let previous = '';
  for (let node = syntaxTree(state).resolveInner(head, -1); node.parent; node = node.parent) {
    if (
      [
        'FencedCode',
        'CodeBlock',
        'InlineCode',
        'HTMLBlock',
        'Link',
        'Image',
        'LegacyWiki',
      ].includes(node.name)
    )
      return;
    if (node.name === 'TableRow') {
      const cell = tableCell(state);
      if (cell && state.sliceDoc(cell.from, head).trimStart() === match[1])
        previous = cell.previous;
    }
    if (node.name === 'ListItem') {
      const sibling = node.prevSibling;
      const before = state.sliceDoc(line.from, head - match[1].length);
      if (sibling?.name === 'ListItem' && listPrefix.exec(before)?.[0] === before) {
        previous = state.doc.lineAt(sibling.from).text.replace(listPrefix, '');
      }
      break;
    }
  }
  const fragment = match[1];
  const options = /^(heute|gestern|morgen|übermorgen)$/i.test(fragment)
    ? dateChoices(fragment)
        .slice(0, 3)
        .map((choice) => choice.date)
    : dateOptions(fragment, previous);
  if (options.length)
    return {
      pos: head,
      from: head - fragment.length,
      fragment,
      options,
      links: options.map((label) => suggestedLink(label, previous)),
    };
}

export function datePopupKey(
  key: string,
  length: number,
  index: number,
  accept: (i: number) => void,
  close: () => void,
  select: (i: number) => void,
) {
  switch (key) {
    case 'Escape':
      close();
      break;
    case 'Tab':
      accept(index);
      break;
    case 'ArrowDown':
      select((index + 1) % length);
      break;
    case 'ArrowUp':
      select((index + length - 1) % length);
      break;
    default:
      return false;
  }
  return true;
}

type Hint = NonNullable<ReturnType<typeof dateHintAt>> & { index: number };
const setHint = StateEffect.define<Hint | undefined>();
const field = StateField.define<Hint | undefined>({
  create: () => undefined,
  update(value, tr) {
    for (const effect of tr.effects) if (effect.is(setHint)) return effect.value;
    if (tr.docChanged) {
      const hint = tr.isUserEvent('input.type') && dateHintAt(tr.state);
      return hint ? { ...hint, index: 0 } : undefined;
    }
    return tr.selection ? undefined : value;
  },
});

function accept(view: EditorView, index: number) {
  const item = view.state.field(field);
  if (!item || view.composing) return;
  const insert = item.links[index];
  view.dispatch({
    changes: { from: item.from, to: item.pos, insert },
    selection: { anchor: item.from + insert.length },
    scrollIntoView: true,
  });
  view.focus();
}

const followViewport = ViewPlugin.fromClass(
  class {
    readonly viewport: VisualViewport | null;
    readonly reposition: () => void;
    constructor(view: EditorView) {
      this.viewport = (view.dom.ownerDocument.defaultView ?? window).visualViewport;
      this.reposition = () => repositionTooltips(view);
      this.viewport?.addEventListener('resize', this.reposition);
      this.viewport?.addEventListener('scroll', this.reposition);
    }
    destroy() {
      this.viewport?.removeEventListener('resize', this.reposition);
      this.viewport?.removeEventListener('scroll', this.reposition);
    }
  },
);

export const dateHint = [
  field,
  followViewport,
  tooltips({
    tooltipSpace: (view) => visibleViewport(view.dom.ownerDocument.defaultView ?? window),
  }),
  keymap.of(
    ['Tab', 'Escape', 'ArrowDown', 'ArrowUp'].map((key) => ({
      key,
      run(view: EditorView) {
        if (view.composing) return false;
        const hint = view.state.field(field);
        const set = (value: Hint | undefined) => view.dispatch({ effects: setHint.of(value) });
        if (hint)
          return datePopupKey(
            key,
            hint.options.length,
            hint.index,
            (i) => accept(view, i),
            () => set(undefined),
            (i) => set({ ...hint, index: i }),
          );
        if (key !== 'ArrowDown') return false;
        const available = dateHintAt(view.state);
        if (!available) return false;
        set({ ...available, index: 0 });
        return true;
      },
    })),
  ),
  showTooltip.compute([field], (state): Tooltip | null => {
    const item = state.field(field);
    if (!item) return null;
    return {
      pos: item.pos,
      create(view) {
        const dom = document.createElement('div');
        dom.className = 'date-popup';
        item.options.forEach((date, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.tabIndex = -1;
          button.className = 'date-hint';
          button.setAttribute('aria-current', String(index === item.index));
          button.textContent = date;
          button.onmousedown = (e) => e.preventDefault();
          button.onclick = () => {
            if (view.state.field(field) === item) accept(view, index);
          };
          dom.append(button);
        });
        return { dom };
      },
    };
  }),
];
