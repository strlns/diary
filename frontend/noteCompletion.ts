import { type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';
import type { Note } from './database';
import { followingDay, relativeDates } from './noteDates';

export function suggestions(notes: Note[]) {
  return (ctx: CompletionContext): CompletionResult | null => {
    const { state, pos } = ctx;
    if (!state.selection.main.empty) return null;
    let node = syntaxTree(state).resolveInner(pos, -1);
    while (node.parent) {
      if (['FencedCode','CodeBlock','InlineCode','URL'].includes(node.name)) return null;
      node = node.parent;
    }
    const wiki = ctx.matchBefore(/\[\[[^\[\]\n]{0,160}/);
    if (wiki) {
      const term = wiki.text.slice(2).toLowerCase();
      const suffix = state.sliceDoc(pos,pos+2).match(/^\]{0,2}/)![0];
      return {
        from: wiki.from, to: pos + suffix.length, filter: false,
        options: notes.filter(n => n.title.toLowerCase().includes(term))
          .map(n => ({label:n.title, detail:n.folder, apply:'[['+n.title+']]'}))
      };
    }
    const when = ctx.matchBefore(/@[a-zäöüÄÖÜA-Z]*/);
    if (when && (when.from === 0 || !/[\p{L}\d_.]/u.test(state.sliceDoc(when.from-1, when.from)))) {
      return { from: when.from, filter: false, options: relativeDates()
        .filter(d => d.name.startsWith(when.text.slice(1).toLowerCase()))
        .map(d => ({ label: '@'+d.name, detail: d.date, apply: d.date })) };
    }
    const line = state.doc.lineAt(pos);
    if (line.number > 1 && line.to === pos && /^\s*(?:[-*+]|\d+[.)])\s+(?:\[ \]\s+)?$/.test(line.text)) {
      const next = followingDay(state.doc.line(line.number-1).text);
      if (next) return {from: pos, options:[{label: next, type:'nextDay', detail:'Folgetag · Tab'}]};
    }
    return null;
  };
}
