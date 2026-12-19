import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Bold, Italic, List, ListOrdered, ListChecks, IndentIncrease, IndentDecrease,
  CalendarDays, Link2, Table2, Undo2, Redo2, Heading2 } from 'lucide-preact';
import { EditorView, keymap, highlightActiveLine, placeholder, type Command } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { isolateHistory, history, historyKeymap, defaultKeymap, indentMore, indentLess, undo, redo } from '@codemirror/commands';
import { autocompletion, acceptCompletion, startCompletion, selectedCompletion, completionKeymap } from '@codemirror/autocomplete';
import { markdown, deleteMarkupBackward, insertNewlineContinueMarkupCommand } from '@codemirror/lang-markdown';
import { GFM } from '@lezer/markdown';
import type { Book, Note } from './database';
import { suggestions } from './noteCompletion';
import { legacyWiki, type LinkDraft } from './noteLinks';
import { writtenDate } from './noteDates';
import { editTable, tableAt } from './noteTable';

function wrap(marker: string, end = marker): Command {
  return view => {
    const {from,to} = view.state.selection.main;
    const insert = marker + view.state.sliceDoc(from,to) + end;
    view.dispatch({changes:{from,to,insert}, selection:{anchor:from+marker.length, head:to+marker.length}, scrollIntoView:true});
    return true;
  };
}

function prefix(marker: string): Command {
  return view => {
    const {doc,selection} = view.state;
    const {from,to} = selection.main;
    const first = doc.lineAt(from).number;
    const last = doc.lineAt(to > from && doc.lineAt(to).from === to ? to-1 : to).number;
    const changes = [];
    for (let i=first; i<=last; i++) {
      const line = doc.line(i);
      const start = line.from + line.text.search(/\S|$/);
      changes.push({from:start, insert:marker === '1. ' ? (i-first+1)+'. ' : marker});
    }
    const change = view.state.changes(changes);
    view.dispatch({changes:change,selection:{anchor:change.mapPos(from,1),head:change.mapPos(to,1)}});
    return true;
  };
}

const newline = insertNewlineContinueMarkupCommand({nonTightLists:false});
function continueList(view: EditorView) {
  if (!newline(view)) return false;
  startCompletion(view);
  return true;
}

function tab(view: EditorView, backwards = false) {
  if (!backwards && acceptCompletion(view)) return true;
  if (editTable(view,backwards ? 'previousCell' : 'nextCell')) return true;
  return backwards ? indentLess(view) : indentMore(view);
}

function insertTable(view: EditorView) {
  const pos = view.state.selection.main.head;
  const line = view.state.doc.lineAt(pos);
  const start = line.text ? '\n\n' : '';
  const insert = start + '| Datum | Notiz |\n| --- | --- |\n|  |  |\n';
  view.dispatch({changes:{from:line.to,insert},selection:{anchor:line.to+insert.lastIndexOf('|  |  |')+2},scrollIntoView:true});
  return true;
}

type Props = { book: Book; note: Note; notes: Note[]; preview: boolean; createLinked: (draft: LinkDraft) => void };
export function NoteEditor({book,note,notes,preview,createLinked}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView>();
  const latest = useRef({notes,createLinked});
  latest.current = {notes,createLinked};
  const picker = useRef(false);
  const [table,inTable] = useState(false);
  const [calendar,toggleCalendar] = useState(false);
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      doc: note.body,
      dispatchTransactions(transactions, view) {
        const updated = transactions.at(-1)?.state;
        if (updated && transactions.some(tr => tr.docChanged) &&
            !book.saveNote(note.title,note.folder,updated.sliceDoc(),note.id)) return;
        view.update(transactions);
      },
      extensions: [
        EditorView.cspNonce.of(document.getElementById('app')!.dataset.styleNonce!),
        EditorView.contentAttributes.of({'aria-label':'Markdown',spellcheck:'false',autocorrect:'off',autocapitalize:'off'}),
        EditorState.phrases.of({'Completions':'Vorschläge','Completion options':'Vorschläge'}),
        // Keep ordinary typing grouped, but make each toolbar command a separate undo step.
        EditorState.transactionExtender.of(tr => tr.docChanged && !tr.isUserEvent('input.type') &&
          !tr.isUserEvent('delete') ? {annotations:isolateHistory.of('full')} : null),
        EditorView.lineWrapping, highlightActiveLine(), history(), placeholder('Schreib deine Gedanken auf …'),
        markdown({extensions:[GFM,legacyWiki],addKeymap:false,completeHTMLTags:false,pasteURLAsLink:false}),
        autocompletion({override:[suggestions(() => latest.current.notes, n => book.ensureLinkId(n), d => latest.current.createLinked(d), () => picker.current)],defaultKeymap:false,icons:false,activateOnTypingDelay:60,interactionDelay:0}),
        Prec.high(keymap.of([
          {key:'Mod-b',run:wrap('**')}, {key:'Mod-i',run:wrap('*')},
          {key:'Tab',run:v=>tab(v),shift:v=>tab(v,true),preventDefault:true},
          {key:'Ctrl-Space',run:openPicker},
          {key:'Enter',run:v => selectedCompletion(v.state)?.type === 'nextDay' && continueList(v)},
          ...completionKeymap,
          {key:'Enter',run:continueList}, {key:'Backspace',run:deleteMarkupBackward},
          ...historyKeymap, ...defaultKeymap
        ])),
        EditorView.updateListener.of(update => {
          if (update.selectionSet || update.docChanged) {
            picker.current = false;
            inTable(!!tableAt(update.view));
          }
        })
      ]
    });
    editor.current = view;
    inTable(!!tableAt(view));
    return () => { view.destroy(); editor.current = undefined; };
  },[book,note.id]);

  const wasPreview = useRef(false);
  useLayoutEffect(() => {
    if (wasPreview.current && !preview) {
      editor.current?.requestMeasure();
      editor.current?.focus();
    }
    wasPreview.current = preview;
  }, [preview]);

  function openPicker(view: EditorView) {
    picker.current = true;
    return startCompletion(view);
  }

  function run(command: Command) {
    const view = editor.current!;
    view.focus();
    command(view);
  }
  function tool(label: string, Icon: typeof Bold, command: Command) {
    return <button type="button" class="icon" title={label} aria-label={label} onClick={() => run(command)}><Icon/></button>;
  }
  return <div class="composer">
    <div class="tools" role="group" aria-label="Markdown-Werkzeuge">
      {tool('Wikilink', Link2, openPicker)}
      <button class="icon" title="Datum einfügen" aria-label="Datum einfügen" aria-expanded={calendar}
        onClick={() => toggleCalendar(!calendar)}><CalendarDays/></button>
      {tool('Fett',Bold,wrap('**'))}
      {tool('Kursiv',Italic,wrap('*'))}
      {tool('Überschrift',Heading2,prefix('## '))}
      {tool('Liste',List,prefix('- '))}
      {tool('Nummerierte Liste',ListOrdered,prefix('1. '))}
      {tool('Aufgabenliste',ListChecks,prefix('- [ ] '))}
      {tool('Einrücken',IndentIncrease,indentMore)}
      {tool('Ausrücken',IndentDecrease,indentLess)}
      {tool('Tabelle einfügen',Table2,insertTable)}
      {tool('Rückgängig',Undo2,undo)}
      {tool('Wiederholen',Redo2,redo)}
    </div>
    {calendar && <form class="row wrap date-insert" onSubmit={e => {
      e.preventDefault();
      const date = new Date(new FormData(e.currentTarget).get('date')+'T12:00:00');
      toggleCalendar(false);
      run(view => { view.dispatch(view.state.replaceSelection(writtenDate(date))); return true; });
    }}>
      <input class="grow" type="date" name="date" min="1000-01-01" max="9999-12-31" required aria-label="Datum für die Notiz"/>
      <button class="primary">Einfügen</button>
    </form>}
    {table && <div class="tools">
      <button onClick={() => run(v=>editTable(v,'format'))}>Ausrichten</button>
      <button onClick={() => run(v=>editTable(v,'insertRow'))}>+ Zeile</button>
      <button onClick={() => run(v=>editTable(v,'insertColumn'))}>+ Spalte</button>
    </div>}
    <div class="editor" ref={host}/>
    <small class="note-hints"><span><b>[[</b> Notiz</span><span><b>@</b> Datum</span><span><b>Esc → Tab</b> Editor verlassen</span></small>
  </div>;
}
