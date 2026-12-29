import { syntaxTree } from '@codemirror/language';
import type { EditorState } from '@codemirror/state';
import { legacyPattern, noteIdPattern } from '../noteLinks';
import { selectedDay } from '../noteDates';
import type { VisualLink } from './VisualEditor';

// Use the same Markdown tree in both source editors. Replace the whole
// existing link when the caret is in it, leaving code examples alone.
export function sourceLink(state: EditorState): VisualLink | undefined {
  const { from, to } = state.selection.main;
  const label = state.sliceDoc(from, to);
  for (
    let node = syntaxTree(state).resolveInner(from, from === to ? 0 : 1);
    node.parent;
    node = node.parent
  ) {
    if (['FencedCode', 'CodeBlock', 'InlineCode', 'HTMLBlock'].includes(node.name)) return;
    if (node.to < to) continue;
    const range = { from: node.from, to: node.to };
    if (node.name === 'LegacyWiki') {
      const name = legacyPattern.exec(state.sliceDoc(node.from, node.to))?.[1].trim();
      if (name)
        return {
          ...range,
          label: name,
          target: noteIdPattern.test(name) ? 'diary-note:' + name : name,
        };
    }
    if (node.name === 'Link') {
      const url = node.getChild('URL');
      const end = node.getChildren('LinkMark')[1];
      if (url && end)
        return {
          ...range,
          label: state.sliceDoc(node.from + 1, end.from),
          target: state.sliceDoc(url.from, url.to),
        };
    }
  }
  const day = selectedDay(label);
  return { from, to, label, target: day ? 'diary-day:' + day : '' };
}
