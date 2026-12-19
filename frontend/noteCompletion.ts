import { insertCompletionText, pickedCompletion, type Completion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';
import type { Note } from './database';
import { linkId, noteLink, legacyPattern, type LinkDraft } from './noteLinks';
import { followingDay, relativeDates } from './noteDates';

export function suggestions(
  notes: () => Note[],
  ensureId: (note: Note) => string | undefined,
  create: (draft: LinkDraft) => void,
  linkPicker: () => boolean
) {
  function choices(from: number, to: number, term: string, selected?: string, allowNew = true): CompletionResult {
    const query = term.trim().toLowerCase();
    const available = notes();
    const options: Completion[] = available
      .filter(n => selected || n.title.toLowerCase().includes(query))
      .sort((a,b) => Number(b.link_id === selected) - Number(a.link_id === selected))
      .map(note => ({
        label:note.title, detail:note.folder,
        apply(view, completion, start, end) {
          const id = ensureId(note);
          if (!id) return;
          view.dispatch({
            ...insertCompletionText(view.state,noteLink(id,note.title),start,end),
            annotations:pickedCompletion.of(completion)
          });
        }
      }));
    if (allowNew && !available.some(n => n.title.toLowerCase() === query)) {
      options.push({
        label: term.trim() ? '„' + term.trim() + '“ anlegen …' : 'Neue Notiz …',
        apply(_view,_completion,start,end) { create({from:start,to:end,title:term.trim()}); }
      });
    }
    return {from,to,filter:false,options};
  }

  return (ctx: CompletionContext): CompletionResult | null => {
    const { state, pos } = ctx;
    const tree = syntaxTree(state);
    const selection = state.selection.main;
    for (let node = tree.resolveInner(pos,-1); node.parent; node = node.parent) {
      if (['FencedCode','CodeBlock','InlineCode','HTMLBlock'].includes(node.name)) return null;
      if (node.name === 'Link') {
        const url = node.getChild('URL');
        const id = url && linkId(state.sliceDoc(url.from,url.to));
        if (ctx.explicit && id) return choices(node.from,node.to,'',id,false);
        // Lezer may parse one bracket pair of old Wiki syntax as a link.
        if (url) return null;
      }
      if (ctx.explicit && node.name === 'LegacyWiki') {
        const title = legacyPattern.exec(state.sliceDoc(node.from,node.to))?.[1].trim();
        if (title) return choices(node.from,node.to,title);
      }
    }
    const wiki = selection.empty && ctx.matchBefore(/\[\[[^\[\]\n]{0,160}/);
    if (wiki) {
      const term = wiki.text.slice(2);
      const rest = state.sliceDoc(pos,state.doc.lineAt(pos).to);
      const closing = /^[^\[\]\n]{0,160}\]\]/.exec(rest)?.[0];
      return choices(wiki.from,pos+(closing?.length ?? 0),term);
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
    return ctx.explicit && linkPicker() ? choices(selection.from,selection.to,'') : null;
  };
}
