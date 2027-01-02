import { l } from '../i18n.ts';
import {
  insertCompletionText,
  pickedCompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';
import type { Note } from '../database';
import { linkId, noteLink, noteIdPattern, legacyPattern, type LinkDraft } from '../noteLinks';
import { dayLink, selectedDay, listSuggestion, daySuggestion } from '../noteDates';

export function linkChoices(
  available: Note[],
  ensureId: (note: Note) => string | undefined,
  create: ((draft: LinkDraft) => void) | undefined,
  from: number,
  to: number,
  term: string,
  selected?: string,
  allowNew = true,
): CompletionResult {
  const query = term.trim().toLowerCase();
  // Linear ranking keeps every match available to CodeMirror's windowed list.
  const groups: Note[][] = [[], [], [], [], []];
  let exact = false;
  for (const note of available) {
    const title = note.title.toLowerCase();
    const equal = title === query;
    if (equal) exact = true;
    if (selected && note.link_id === selected) groups[0].push(note);
    else if (equal) groups[1].push(note);
    else if (title.startsWith(query)) groups[2].push(note);
    else if (selected || title.includes(query)) groups[3].push(note);
    else if (note.folder.toLowerCase().includes(query)) groups[4].push(note);
  }
  const options: Completion[] = groups.flat().map((note) => ({
    label: note.title,
    detail: note.folder,
    apply(view, completion, start, end) {
      const id = ensureId(note);
      if (!id) return;
      view.dispatch({
        ...insertCompletionText(view.state, noteLink(id), start, end),
        annotations: pickedCompletion.of(completion),
      });
    },
  }));

  const day = allowNew && daySuggestion(query);
  if (day) options.splice(exact ? 1 : 0, 0, { ...day, detail: l('Diary') });
  if (allowNew && create && !exact) {
    options.splice(options.length > 12 ? 5 : options.length, 0, {
      label: term.trim() ? l('Create “{title}” …', { title: term.trim() }) : l('New note …'),
      apply(_view, _completion, start, end) {
        create({ from: start, to: end, title: term.trim() });
      },
    });
  }
  return { from, to, filter: false, options };
}

export function suggestions(
  notes: () => Note[],
  ensureId: (note: Note) => string | undefined,
  create: (draft: LinkDraft) => void,
  linkPicker: () => boolean,
) {
  const choices = (from: number, to: number, term: string, selected?: string, allowNew = true) =>
    linkChoices(notes(), ensureId, create, from, to, term, selected, allowNew);

  return (ctx: CompletionContext): CompletionResult | null => {
    const { state, pos } = ctx;
    const tree = syntaxTree(state);
    const selection = state.selection.main;
    for (let node = tree.resolveInner(pos, -1); node.parent; node = node.parent) {
      if (['FencedCode', 'CodeBlock', 'InlineCode', 'HTMLBlock'].includes(node.name)) return null;
      if (node.name === 'Link') {
        const url = node.getChild('URL');
        const id = url && linkId(state.sliceDoc(url.from, url.to));
        if (ctx.explicit && id) return choices(node.from, node.to, '', id, false);
        // Lezer may parse one bracket pair of old Wiki syntax as a link.
        if (url) return null;
      }
      if (ctx.explicit && node.name === 'LegacyWiki') {
        const title = legacyPattern.exec(state.sliceDoc(node.from, node.to))?.[1].trim();
        if (title)
          return noteIdPattern.test(title)
            ? choices(node.from, node.to, '', title, false)
            : choices(node.from, node.to, title);
      }
    }
    const wiki = selection.empty && ctx.matchBefore(/\[\[[^[\]\n]{0,160}/);
    if (wiki) {
      const term = wiki.text.slice(2);
      const rest = state.sliceDoc(pos, state.doc.lineAt(pos).to);
      const closing = /^[^[\]\n]{0,160}\]\]/.exec(rest)?.[0];
      return choices(wiki.from, pos + (closing?.length ?? 0), term);
    }
    const line = state.doc.lineAt(pos);
    if (
      selection.empty &&
      line.number > 1 &&
      line.to === pos &&
      /^\s*(?:[-*+]|\d+[.)])\s+(?:\[ \]\s+)?$/.test(line.text)
    ) {
      // Only siblings share a date sequence. Skip any children of the previous item.
      let item = tree.resolveInner(pos, -1);
      while (item.parent && item.name !== 'ListItem') item = item.parent;
      const lines: string[] = [];
      if (item.name === 'ListItem') {
        for (
          let node = item.prevSibling;
          node?.name === 'ListItem' && lines.length < 14;
          node = node.prevSibling
        ) {
          lines.push(state.doc.lineAt(node.from).text);
        }
      }
      const next = listSuggestion(lines);
      if (next) {
        const label = next.text.replace(/: ?$| $/, '');
        const apply = next.date
          ? dayLink(next.date, label) + next.text.slice(label.length)
          : next.text;
        return {
          from: pos,
          options: [
            {
              label: next.text,
              apply,
              type: 'nextDay',
              detail: next.pattern ? l('Pattern · Tab') : l('Next day · Tab'),
            },
          ],
        };
      }
    }
    if (!ctx.explicit || !linkPicker()) return null;
    const text = state.sliceDoc(selection.from, selection.to);
    return choices(selection.from, selection.to, selectedDay(text) ?? '');
  };
}
