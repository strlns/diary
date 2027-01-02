import { completionStatus } from '@codemirror/autocomplete';
import { clipped, type Box } from './popupPlacement';
import { syntaxTree } from '@codemirror/language';
import { StateEffect, StateField, type EditorState } from '@codemirror/state';
import { EditorView, keymap, tooltips, repositionTooltips, ViewPlugin } from '@codemirror/view';
import { suggestedLink, dateChoices, dateOptions, dateFragment, listPrefix } from '../noteDates';
import { visibleViewport } from './floatingPosition';
import { tableCell } from './noteTable';

export function dateTrigger(prefix: string) {
  return (
    dateFragment.exec(prefix) ||
    /(?:^|[\s|(])(heute|gestern|morgen|übermorgen|today|yesterday|day after tomorrow|tomorrow)$/i.exec(
      prefix,
    )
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
  const options =
    /^(heute|gestern|morgen|übermorgen|today|yesterday|day after tomorrow|tomorrow)$/i.test(
      fragment,
    )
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

type Hint = NonNullable<ReturnType<typeof dateHintAt>>;
const setHint = StateEffect.define<Hint | undefined>();
const field = StateField.define<Hint | undefined>({
  create: () => undefined,
  update(value, tr) {
    for (const effect of tr.effects) if (effect.is(setHint)) return effect.value;
    if (tr.docChanged) {
      const hint = tr.isUserEvent('input.type') && dateHintAt(tr.state);
      return hint || undefined;
    }
    return tr.selection ? undefined : value;
  },
});

// Called by the Preact popup after CodeMirror has completed the view update.
export function editorHint(view: EditorView) {
  const item = view.state.field(field);
  if (!item || !view.hasFocus || view.composing || completionStatus(view.state) === 'active')
    return;
  const valid = () =>
    view.dom.isConnected && view.hasFocus && !view.composing && view.state.field(field) === item;
  return {
    host: view.contentDOM,
    options: item.options,
    coords(clip: Box) {
      if (!valid()) return;
      const rect = view.coordsAtPos(item.pos);
      return rect ? clipped(rect, clip) : undefined;
    },
    close() {
      if (view.dom.isConnected && view.state.field(field) === item)
        view.dispatch({ effects: setHint.of(undefined) });
    },
    accept(index: number) {
      if (!valid() || view.state.sliceDoc(item.from, item.pos) !== item.fragment) return;
      const insert = item.links[index];
      view.dispatch({
        changes: { from: item.from, to: item.pos, insert },
        selection: { anchor: item.from + insert.length },
        scrollIntoView: !matchMedia('(pointer:coarse)').matches,
      });
    },
  };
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

export function dateHint(show: (hint: ReturnType<typeof editorHint>) => void) {
  return [
    field,
    followViewport,
    tooltips({
      tooltipSpace: (view) => visibleViewport(view.dom.ownerDocument.defaultView ?? window),
    }),
    EditorView.updateListener.of((update) => {
      if (
        update.focusChanged ||
        update.startState.field(field) !== update.state.field(field) ||
        completionStatus(update.startState) !== completionStatus(update.state)
      )
        show(editorHint(update.view));
    }),
    keymap.of([
      {
        key: 'ArrowDown',
        run(view) {
          if (
            view.composing ||
            view.state.field(field) ||
            completionStatus(view.state) === 'active'
          )
            return false;
          const available = dateHintAt(view.state);
          if (!available) return false;
          view.dispatch({ effects: setHint.of(available) });
          return true;
        },
      },
    ]),
  ];
}
