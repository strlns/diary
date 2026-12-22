import type { AccountProfile } from './Profile';
import { decodeImage, loadImage } from './images';
import { useEffect, useState, useRef, useLayoutEffect, useMemo } from 'preact/hooks';
import { BookMarked, ChevronDown, Download, FileText, FileSliders, Plus, Search, Trash2, Upload } from 'lucide-preact';
import type { Book, Note } from './database';
import { NoteEditor } from './NoteEditor';
import { markdown } from './markdown';
import { saveFile } from './common';
import type { NoteTarget } from './noteLinks';

type NoteForm = Partial<Note> & {
  selection?: {action: 'link'|'move'; source: Note; from: number; to: number};
};

function selectionForm(source: Note, from: number, to: number, action: 'link'|'move'): NoteForm {
  // CodeMirror counts CRLF as a single character in imported Markdown.
  for (const match of source.body.matchAll(/\r\n/g)) {
    if (match.index >= to) break;
    if (match.index < from) from++;
    to++;
  }
  return {folder:source.folder, selection:{source,from,to,action}};
}

function lower(text: string) { return text.toLowerCase(); }

function linkedNote(notes: Note[], link: NoteTarget) {
  if ('id' in link) return notes.find(n => n.link_id === link.id);
  const exact = notes.find(n => n.title === link.title);
  const matches = notes.filter(n => lower(n.title) === lower(link.title));
  return exact ?? (matches.length === 1 ? matches[0] : undefined);
}

function Preview({ book, csrf, body, open, openDay }: {
  book: Book; csrf: string; body: string; open: (link: NoteTarget) => void; openDay: (day: string) => void
}) {
  const article = useRef<HTMLElement>(null);
  const rendered = useMemo(() => markdown(body),[body]);
  useLayoutEffect(() => {
    let active = true;
    const urls = new Map<string,string>();
    const images = new Map(book.images().map(meta => [meta.id,meta]));
    const slots = article.current!.querySelectorAll<HTMLElement>('span[data-image]');
    async function display() {
      for (const slot of slots) {
        if (!active) return;
        const id = slot.dataset.image!;
        const alt = slot.textContent || 'Bild';
        slot.textContent = alt+' wird geladen …';
        try {
          const meta = images.get(id);
          if (!meta) throw Error();
          if (!urls.has(id)) {
            const blob = await decodeImage(meta,await loadImage(csrf,id,book.copies));
            if (!active) return;
            urls.set(id,URL.createObjectURL(blob));
          }
          const img = new Image();
          img.alt = alt;
          img.draggable = false;
          img.loading = 'lazy';
          const width = Number(slot.dataset.width);
          const height = Number(slot.dataset.height);
          if (width) img.width = width;
          if (height) img.onload = ()=>{
            // One width keeps CSS max-width responsive and the intrinsic ratio intact.
            const scaled = height * img.naturalWidth / img.naturalHeight;
            img.width = Math.max(1,Math.floor(Math.min(width || 4096,scaled)));
          };
          img.src = urls.get(id)!;
          slot.replaceChildren(img);
        } catch { slot.textContent = alt+' (nicht verfügbar)'; }
      }
    }
    void display();
    return () => { active = false; urls.forEach(url=>URL.revokeObjectURL(url)); };
  },[book,csrf,rendered]);
  return <article ref={article} onClick={e => {
    const target = (e.target as HTMLElement).closest('button')?.dataset;
    if (target?.day) return openDay(target.day);
    const index = target?.wiki;
    if (index !== undefined) open(rendered.targets[Number(index)]);
  }} dangerouslySetInnerHTML={{ __html: rendered.html || '<p>Diese Notiz ist leer.</p>' }}/>;
}

export function Notes({ book, focus, csrf, account, openDay, id, choose }: {
  account: AccountProfile; book: Book; focus: number; csrf: string;
  openDay: (day: string) => void; id?: number; choose: (id: number) => void
}) {
  const notes = book.notes();
  const [query, search] = useState('');
  const [folder, filter] = useState<string>();
  const [folded, fold] = useState(false);
  const [preview, show] = useState(true);
  const [edit, setEdit] = useState<NoteForm>();
  const moving = edit?.selection?.action === 'move' ? edit.selection : undefined;
  const titleField = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => { if (edit) titleField.current?.focus(); }, [edit]);
  const [folderChoice, setFolderChoice] = useState('');
  const [error, fail] = useState('');
  const current = notes.find(n => n.id === id) ?? notes[0];
  const matches = notes.filter(n => (folder === undefined || n.folder === folder) && (!query || lower(n.title+'\n'+n.body).includes(lower(query))));
  const folders = Array.from(new Set(notes.map(n => n.folder).filter(Boolean))).sort((a,b)=>a.localeCompare(b,'de'));
  useEffect(() => {
    if (folder !== undefined && !notes.some(note => note.folder === folder)) filter(undefined);
  },[folder,notes]);
  const links = current && notes.filter(n => n !== current && /\[\[|diary-note:/.test(n.body) &&
    markdown(n.body).targets.some(t => linkedNote(notes,t)?.id === current.id));
  function beginEdit(note: NoteForm) {
    const index = folders.indexOf(note.folder ?? '');
    setFolderChoice(index < 0 ? '' : String(index));
    fail(''); setEdit(note);
  }
  function select(id: number, destination?: string, read = true) {
    fold(true); choose(id); show(read); setEdit(undefined); fail('');
    if (destination !== undefined || !matches.some(n => n.id === id)) {
      search('');
      if ((destination ?? notes.find(n=>n.id===id)?.folder) !== folder) filter(undefined);
    }
  }
  useEffect(() => {
    if (!focus) return;
    fold(false);
    const frame = requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('#search')?.focus());
    return ()=>cancelAnimationFrame(frame);
  }, [focus]);

  function open(link: NoteTarget) {
    const target = linkedNote(notes,link);
    if (target) select(target.id);
    else fail('Die verknüpfte Notiz ist in diesem Tresor nicht vorhanden.');
  }
  async function load(file?: File) {
    if (!file) return;
    if (file.size > 4*1024*1024) return fail('Markdown-Datei größer als 4 MiB.');
    try {
      const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (body.includes('\0')) throw Error();
      beginEdit({ folder, title: file.name.replace(/\.md$/i, '').slice(0,160), body });
    } catch { fail('Keine lesbare UTF-8-Datei.'); }
  }

  return <div class="notes">
    <section class={'panel stack note-index'+(folded ? ' folded' : '')}>
      <div class="row index-heading">
        <h3><BookMarked/>{matches.length===notes.length
          ? notes.length+(notes.length===1 ? ' Notiz' : ' Notizen')
          : matches.length+' von '+notes.length}</h3>
        <button class="plain" aria-expanded={!folded} aria-controls="note-register"
          onClick={()=>fold(!folded)}><BookMarked/>Liste ({matches.length})<ChevronDown/></button>
        <button class="primary" onClick={() => beginEdit({folder})}><Plus/>Neue Notiz</button>
      </div>
      <div id="note-register" class="stack">
        <div class="row"><span class="control grow"><Search/><input autoComplete="off" type="search" id="search" aria-label="Notizen durchsuchen"
          placeholder="Suchen …" value={query} onInput={e => search(e.currentTarget.value)}/></span>
          <label class="file icon" title="Markdown importieren"><Upload/><input aria-label="Markdown importieren" type="file" accept=".md,text/markdown"
            onChange={e => { void load(e.currentTarget.files?.[0]); e.currentTarget.value=''; }}/></label>
        </div>
        {folders.length > 0 && <select aria-label="Ordner filtern" value={folder === undefined ? '' : 'f'+folder}
          onChange={e => filter(e.currentTarget.value ? e.currentTarget.value.slice(1) : undefined)}>
          <option value="">Alle Ordner</option>
          {notes.some(n => !n.folder) && <option value="f">Ohne Ordner</option>}
          {folders.map(f => <option key={f} value={'f'+f}>{f}</option>)}</select>}
        <div class="list note-list">{matches.map(n => <button key={n.id} aria-pressed={current?.id===n.id && !edit} onClick={() => select(n.id)}>
          {current?.id===n.id && !edit ? <BookMarked/> : <FileText/>}<span>{n.title}{n.folder && <small>{n.folder}</small>}</span>
        </button>)}
        {!matches.length && <small>{notes.length ? 'Keine Treffer' : 'Noch keine Notizen'}</small>}</div>
      </div>
      {!edit && error && <p role="alert">{error}</p>}
    </section>
    {edit && <form autoComplete="off" class="panel stack" key={edit.title} onInput={()=>fail('')}
      onKeyDown={e=>{ if (e.key === 'Escape') { setEdit(undefined); fail(''); } }} onSubmit={e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const title = String(form.get('title')).trim();
      if (!title || /[\[\]]/.test(title)) return fail('Titel ohne eckige Klammern eingeben.');
      if (notes.some(n => n.id !== edit.id && lower(n.title) === lower(title))) return fail('Diesen Titel gibt es schon.');
      const chosenFolder = String(form.get('folder'));
      const destination = chosenFolder === 'new' ? String(form.get('newFolder')).trim()
        : (chosenFolder === '' ? '' : folders[Number(chosenFolder)] ?? '');
      if (chosenFolder === 'new' && !destination) return fail('Namen für den neuen Ordner eingeben.');
      const original = notes.find(n => n.id === edit.id);
      let saved: number | undefined;
      if (edit.selection) {
        const {source,from,to,action} = edit.selection;
        const mode = action === 'move' && form.has('leaveLink') ? 'moveLinked' : action;
        saved = book.createFromSelection(title,destination,source,from,to,mode);
      } else if (original) {
        saved = book.renameNote(original,title,destination);
      } else if (!edit.id) {
        saved = book.saveNote(title,destination,edit.body ?? '');
      }
      if (saved) select(saved,destination,original ? preview : false);
    }}>
      <h2>{edit.id ? 'Metadaten bearbeiten' : 'Neue Notiz'}</h2>
      {moving && <div class="selection-preview">
        <small>Aus „{moving.source.title}“ · wird beim Speichern verschoben</small>
        <p>Inhalt zu Beginn: {moving.source.body.slice(moving.from,moving.to).trim().slice(0,240)}{moving.to-moving.from > 240 && '…'}</p>
      </div>}
      <label>Titel<input name="title" ref={titleField} required maxLength={160} defaultValue={edit.title}/></label>
      {error && <p role="alert">{error}</p>}
      <label>Ordner<select name="folder" value={folderChoice} onChange={e => setFolderChoice(e.currentTarget.value)}>
        <option value="">Ohne Ordner</option>
        {folders.map((f,i) => <option key={f} value={String(i)}>{f}</option>)}
        <option value="new">Neuer Ordner …</option>
      </select></label>
      {folderChoice === 'new' && <label>Ordnername<input name="newFolder" required maxLength={80}/></label>}
      {moving && <label class="row leave-link">
        <input type="checkbox" name="leaveLink"/>Link zur neuen Notiz hinterlassen
      </label>}
      <div class="row"><button class="primary">Speichern</button>
        <button type="button" onClick={() => {setEdit(undefined); fail('');}}>Abbrechen</button></div>
    </form>}
    {current && (!edit || moving) ? <section class="panel stack note-sheet" hidden={!!moving} key={current.id}>
      <div class="row wrap note-heading"><h2 class="grow">{current.title}</h2>
        <button class="icon" aria-label="Metadaten bearbeiten" title="Metadaten bearbeiten" onClick={() => beginEdit(current)}><FileSliders/></button>
        <button class="icon" aria-label="Markdown exportieren" onClick={() =>
          saveFile(current.title.replace(/[^\p{L}\p{N} ._-]/gu,'_')+'.md',current.body)}><Download/></button>
        <button class="icon" aria-label="Notiz löschen" onClick={() => {
          if (confirm('„'+current.title+'“ wirklich löschen?')) { book.deleteNote(current); show(true); }
        }}><Trash2/></button>
      </div>
      <div class="options note-tabs">
        <button aria-pressed={preview} onClick={() => show(true)}>Lesen</button>
        <button aria-pressed={!preview} onClick={() => show(false)}>MD bearbeiten</button>
      </div>
      <NoteEditor account={account} write={()=>show(false)} preview={preview || !!moving} note={current} notes={notes} book={book}
        move={(from,to) => beginEdit(selectionForm(current,from,to,'move'))}
        createLinked={({title,from,to}) => beginEdit({...selectionForm(current,from,to,'link'),title})}>
        {preview && <Preview book={book} csrf={csrf} body={current.body} open={open} openDay={openDay}/>}
      </NoteEditor>
      {links?.length ? <div class="row wrap"><small>Rückverweise</small>{links.map(n =>
        <button onClick={() => select(n.id)}>{n.title}</button>)}</div> : null}
    </section> : !edit && <section class="panel stack"><h2>Platz für deine Gedanken</h2>
      <p>Lege eine Notiz an oder importiere eine Markdown-Datei. Verknüpfe Notizen über die Linkauswahl und öffne sie in der Leseansicht.</p>
    </section>}
  </div>;
}
