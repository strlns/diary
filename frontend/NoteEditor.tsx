import { prepareImage } from './images';
import { message } from './common';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ImagePlus, Bold, Italic, List, ListOrdered, ListChecks, IndentIncrease, IndentDecrease,
  CalendarDays, Link2, Table2, Undo2, Redo2, Heading2 } from 'lucide-preact';
import { EditorView, keymap, highlightActiveLine, placeholder, type Command } from '@codemirror/view';
import { Annotation, EditorState, Prec } from '@codemirror/state';
import { isolateHistory, history, historyKeymap, defaultKeymap, indentMore, indentLess, undo, redo } from '@codemirror/commands';
import { autocompletion, acceptCompletion, startCompletion, selectedCompletion, completionKeymap } from '@codemirror/autocomplete';
import { markdown, deleteMarkupBackward, insertNewlineContinueMarkupCommand } from '@codemirror/lang-markdown';
import { syntaxTree } from '@codemirror/language';
import { GFM } from '@lezer/markdown';
import type { Book, Note } from './database';
import { suggestions } from './noteCompletion';
import { legacyWiki, type LinkDraft } from './noteLinks';
import { iso } from './Journal';
import { writtenDate } from './noteDates';
import { editTable, tableAt } from './noteTable';

const imageInsert = Annotation.define<Awaited<ReturnType<typeof prepareImage>>>();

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

// Empty markers can change levels without rewriting text the user already typed.
function indentItem(view: EditorView, backwards = false) {
  const {state} = view;
  const {head,empty} = state.selection.main;
  const line = state.doc.lineAt(head);
  const marker = /^( *)([-*+]|\d+[.)]) (?:\[ \] )?$/.exec(line.text);
  if (empty && head === line.to && marker) {
    let item = syntaxTree(state).resolveInner(head,-1);
    while (item.parent && item.name !== 'ListItem') item = item.parent;
    if (item.name === 'ListItem') {
      if (backwards && item.parent?.parent?.name === 'ListItem') return continueList(view);
      const sibling = item.prevSibling;
      if (!backwards && sibling?.name === 'ListItem') {
        const parent = state.doc.lineAt(sibling.from).text;
        const prefix = /^ *(?:[-*+]|\d+[.)]) +/.exec(parent)?.[0];
        if (prefix) {
          const child = line.text.trimStart().replace(/^\d+/, '1');
          const insert = ' '.repeat(prefix.length)+child;
          view.dispatch({changes:{from:line.from,to:head,insert},selection:{anchor:line.from+insert.length}});
          return true;
        }
      }
    }
  }
  return backwards ? indentLess(view) : indentMore(view);
}

function tab(view: EditorView, backwards = false) {
  if (!backwards && acceptCompletion(view)) return true;
  if (editTable(view,backwards ? 'previousCell' : 'nextCell')) return true;
  return indentItem(view,backwards);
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
  const input = useRef<HTMLInputElement>(null);
  const insertion = useRef<number>();
  const [processing, processImage] = useState(false);
  const [error, fail] = useState('');
  async function insertImage(files: FileList, pos: number) {
    const view = editor.current;
    if (!view || insertion.current !== undefined || !files.length) return;
    if (files.length !== 1) return fail('Bitte jeweils ein Bild einfügen.');
    const initial = view.state;
    insertion.current = pos;
    processImage(true);
    fail('');
    try {
      const prepared = await prepareImage(files[0]);
      if (editor.current !== view) return;
      const from = insertion.current;
      const moved = view.state.doc !== initial.doc || !view.state.selection.eq(initial.selection);
      const insert = '![Bild](diary-image:'+prepared.meta.id+')';
      view.dispatch({changes:{from,insert}, selection:moved ? undefined : {anchor:from+2, head:from+6},
        annotations:imageInsert.of(prepared), scrollIntoView:true});
      if (!moved && view.dom.isConnected && !view.dom.closest('[hidden]')) view.focus();
    } catch (e) { fail(message(e)); }
    finally { insertion.current = undefined; processImage(false); }
  }
  const [table,inTable] = useState(false);
  const [calendar,toggleCalendar] = useState(false);
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      doc: note.body,
      dispatchTransactions(transactions, view) {
        const updated = transactions.at(-1)?.state;
        if (updated && transactions.some(tr => tr.docChanged)) {
          const image = transactions[0]?.annotation(imageInsert);
          const saved = image ? book.saveImage(note,updated.sliceDoc(),image.meta,image.data)
            : book.saveNote(note.title,note.folder,updated.sliceDoc(),note.id);
          if (!saved) return;
        }
        view.update(transactions);
      },
      extensions: [
        EditorView.domEventHandlers({
          dragover(event) {
            if (!event.dataTransfer?.types.includes('Files')) return false;
            event.preventDefault();
            return true;
          },
          drop(event,view) {
            if (!event.dataTransfer?.files.length) return false;
            event.preventDefault();
            const pos = view.posAtCoords({x:event.clientX,y:event.clientY},false);
            void insertImage(event.dataTransfer.files,pos);
            return true;
          }
        }),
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
          {key:'Mod-]',run:v=>indentItem(v)}, {key:'Mod-[',run:v=>indentItem(v,true)},
          {key:'Ctrl-Space',run:openPicker},
          {key:'Enter',run:v => selectedCompletion(v.state)?.type === 'nextDay' && continueList(v)},
          ...completionKeymap,
          {key:'Enter',run:continueList}, {key:'Backspace',run:deleteMarkupBackward},
          ...historyKeymap, ...defaultKeymap
        ])),
        EditorView.updateListener.of(update => {
          if (update.docChanged && insertion.current !== undefined) {
            insertion.current = update.changes.mapPos(insertion.current,1);
          }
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
      <button class="icon" title="Bild einfügen" aria-label="Bild einfügen" disabled={processing}
        onClick={() => input.current?.click()}><ImagePlus/></button>
      <input hidden ref={input} type="file" accept="image/*" aria-label="Bild auswählen" onChange={e => {
        if (e.currentTarget.files) void insertImage(e.currentTarget.files,editor.current!.state.selection.main.head);
        e.currentTarget.value = '';
      }}/>
      {tool('Fett',Bold,wrap('**'))}
      {tool('Kursiv',Italic,wrap('*'))}
      {tool('Überschrift',Heading2,prefix('## '))}
      {tool('Liste',List,prefix('- '))}
      {tool('Nummerierte Liste',ListOrdered,prefix('1. '))}
      {tool('Aufgabenliste',ListChecks,prefix('- [ ] '))}
      {tool('Einrücken',IndentIncrease,v=>indentItem(v))}
      {tool('Ausrücken',IndentDecrease,v=>indentItem(v,true))}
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
      <input class="grow" type="date" name="date" defaultValue={iso()} min="1000-01-01" max="9999-12-31" required aria-label="Datum für die Notiz"/>
      <button class="primary">Einfügen</button>
    </form>}
    {table && <div class="tools">
      <button onClick={() => run(v=>editTable(v,'format'))}>Ausrichten</button>
      <button onClick={() => run(v=>editTable(v,'insertRow'))}>+ Zeile</button>
      <button onClick={() => run(v=>editTable(v,'insertColumn'))}>+ Spalte</button>
    </div>}
    {processing && <small aria-live="polite">Bild wird verschlüsselt …</small>}
    {error && <p role="alert">{error}</p>}
    <div class="editor" ref={host}/>
    <small class="note-hints"><span><b>[[</b> Notiz</span><span><b>@mo</b> Wochentag</span><span><b>@+3</b> in 3 Tagen</span><span><b>Esc → Tab</b> Editor verlassen</span></small>
  </div>;
}
