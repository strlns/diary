import { render } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { history } from '@codemirror/commands';
import { EditorView } from '@codemirror/view';
import { markdown } from '@codemirror/lang-markdown';
import { GFM } from '@lezer/markdown';
import { legacyWiki } from './noteLinks';
import { Feather } from 'lucide-preact';
import type { Book } from './database';
import { MarkdownTabs, type MarkdownMode } from './MarkdownTabs';
import { NoteArticle } from './Notes';
import type { NoteTarget } from './noteLinks';
import { VisualEditor } from './VisualEditor';
import { VisualDiaryTools } from './VisualDiaryTools';

export function JournalMarkdown({book,day,openNote,openDay,tabMode}:{
  book:Book; day:string; openNote:(target:NoteTarget)=>void; openDay:(day:string)=>void; tabMode:'cursor'|'line';
}) {
  const [revision,refresh]=useState(0);
  const [mode,show]=useState<MarkdownMode>('source');
  const raw=useRef<HTMLTextAreaElement>(null);
  const hidden=useRef<HTMLDivElement>(null);
  const source=useRef<EditorView>();
  const body=book.entry(day);
  useLayoutEffect(()=>{
    if (mode!=='visual') return;
    const view=new EditorView({
      parent:hidden.current!,
      doc:book.entry(day),
      extensions:[history(),markdown({extensions:[GFM,legacyWiki],addKeymap:false}),EditorView.cspNonce.of(document.getElementById('app')!.dataset.styleNonce!)],
      dispatchTransactions(transactions,active) {
        const updated=transactions.at(-1)?.state;
        if (updated && transactions.some(tr=>tr.docChanged) && !book.setEntry(day,updated.sliceDoc())) return;
        active.update(transactions);
      }
    });
    source.current=view;
    return ()=>{source.current=undefined;view.destroy();};
  },[mode,book,day]);

  return <section class="journal-markdown">
    <label htmlFor="journal-markdown"><span><Feather/>Tagesrückblick</span></label>
    <MarkdownTabs mode={mode} change={next=>{
      show(next);
      if (next==='source') requestAnimationFrame(()=>raw.current?.focus());
    }}/>
    <div hidden ref={hidden}/>
    {mode==='source' && <textarea ref={raw} id="journal-markdown" autoComplete="off" rows={4} value={body}
      placeholder="Was möchtest du festhalten?" onInput={e=>{
        if (!book.setEntry(day,e.currentTarget.value)) e.currentTarget.value=book.entry(day);
      }}/>}
    {mode==='read' && <NoteArticle book={book} body={body} open={openNote} openDay={openDay} empty="Kein Tagesrückblick."/>}
    {mode==='visual' && <div class="visual-note">
      <VisualEditor key={revision} source={()=>source.current} write={()=>show('source')} tabMode={tabMode}
        tools={(block,selection,focus,selectedLink)=>{
          const view=source.current;
          return view && <VisualDiaryTools view={view} block={block} selection={selection} focus={focus}
            selectedLink={selectedLink} book={book} close={()=>refresh(n=>n+1)}/>;
        }}
        renderMarkdown={(host,markdown)=>{
          render(<NoteArticle book={book} body={markdown} open={openNote} openDay={openDay}/>,host);
          return ()=>render(null,host);
        }}/>
    </div>}
  </section>;
}
