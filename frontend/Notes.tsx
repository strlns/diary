import { useEffect, useState } from 'preact/hooks';
import { Download, FileText, Pencil, Plus, Search, Trash2, Upload } from 'lucide-preact';
import type { Book, Note } from './database';
import { markdown } from './markdown';
import { saveFile } from './common';

function lower(text: string) { return text.toLowerCase(); }

export function Notes({ book, focus }: { book: Book; focus: number }) {
  const notes = book.notes();
  const [id, choose] = useState<number>();
  const [query, search] = useState('');
  const [folder, filter] = useState('');
  const [preview, show] = useState(false);
  const [edit, setEdit] = useState<Partial<Note>>();
  const [error, fail] = useState('');
  const current = notes.find(n => n.id === id) ?? notes[0];
  const matches = notes.filter(n => (!folder || n.folder === folder) && (!query || lower(n.title+'\n'+n.body).includes(lower(query))));
  const folders = Array.from(new Set(notes.map(n => n.folder).filter(Boolean)));
  const links = current && notes.filter(n => n !== current && n.body.includes('[[') &&
    markdown(n.body).targets.some(t => lower(t) === lower(current.title)));
  function select(id: number) {
    choose(id); show(false); setEdit(undefined); fail(''); filter(''); search('');
  }
  useEffect(() => {
    if (focus) document.querySelector<HTMLInputElement>('#search')?.focus();
  }, [focus]);

  function open(title: string) {
    const target = notes.find(n => lower(n.title) === lower(title));
    if (target) select(target.id);
    else setEdit({ title });
  }
  async function load(file?: File) {
    if (!file) return;
    if (file.size > 4*1024*1024) return fail('Markdown-Datei größer als 4 MiB.');
    try {
      const body = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (body.includes('\0')) throw Error();
      setEdit({ title: file.name.replace(/\.md$/i, '').slice(0,160), body });
    } catch { fail('Keine lesbare UTF-8-Datei.'); }
  }
  const rendered = preview && current ? markdown(current.body) : undefined;
  return <div class="notes">
    <section class="panel stack">
      <span class="control"><Search/><input autoComplete="off" type="search" id="search" aria-label="Notizen durchsuchen"
        placeholder="Suchen …" value={query} onInput={e => search(e.currentTarget.value)}/></span>
      {folders.length > 0 && <select aria-label="Ordner filtern" value={folder} onChange={e => filter(e.currentTarget.value)}>
        <option value="">Alle Ordner</option>{folders.map(f => <option>{f}</option>)}</select>}
      <div class="row"><button class="primary grow" onClick={() => setEdit({})}><Plus/>Neue Notiz</button>
        <label class="file icon" title="Markdown importieren"><Upload/><input aria-label="Markdown importieren" type="file" accept=".md,text/markdown"
          onChange={e => { void load(e.currentTarget.files?.[0]); e.currentTarget.value=''; }}/></label>
      </div>
      {error && <p role="alert">{error}</p>}
      <div class="list">{matches.map(n => <button key={n.id} aria-pressed={current?.id===n.id && !edit} onClick={() => select(n.id)}>
        <FileText/><span>{n.title}{n.folder && <small>{n.folder}</small>}</span>
      </button>)}
      {!matches.length && <small>{notes.length ? 'Keine Treffer' : 'Noch keine Notizen'}</small>}</div>
    </section>
    {edit ? <form autoComplete="off" class="panel stack" key={edit.title} onSubmit={e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const title = String(form.get('title')).trim();
      if (!title || /[\[\]]/.test(title)) return fail('Titel ohne eckige Klammern eingeben.');
      if (notes.some(n => n.id !== edit.id && lower(n.title) === lower(title))) return fail('Diesen Titel gibt es schon.');
      const saved = book.saveNote(title,String(form.get('folder')).trim(),edit.body ?? '',edit.id);
      if (saved) select(saved);
    }}>
      <h2>{edit.id ? 'Notiz umbenennen' : 'Neue Notiz'}</h2>
      <label>Titel<input name="title" autoFocus required maxLength={160} defaultValue={edit.title}/></label>
      <label>Ordner (optional)<input name="folder" list="folders" maxLength={80} defaultValue={edit.folder}/></label>
      <datalist id="folders">{folders.map(f => <option value={f}/>)}</datalist>
      {edit.id && <small>Vorhandene Wikilinks behalten ihren bisherigen Zielnamen.</small>}
      <div class="row"><button class="primary">Speichern</button>
        <button type="button" onClick={() => {setEdit(undefined); fail('');}}>Abbrechen</button></div>
    </form> : current ? <section class="panel stack" key={current.id}>
      <div class="row wrap"><h2 class="grow">{current.title}</h2>
        <button class="icon" aria-label="Notiz umbenennen" onClick={() => setEdit(current)}><Pencil/></button>
        <button class="icon" aria-label="Markdown exportieren" onClick={() =>
          saveFile(current.title.replace(/[^\p{L}\p{N} ._-]/gu,'_')+'.md',current.body)}><Download/></button>
        <button class="icon" aria-label="Notiz löschen" onClick={() => {
          if (confirm('„'+current.title+'“ wirklich löschen?')) book.deleteNote(current.id);
        }}><Trash2/></button>
      </div>
      <div class="options">
        <button aria-pressed={!preview} onClick={() => show(false)}>Schreiben</button>
        <button aria-pressed={preview} onClick={() => show(true)}>Vorschau</button>
      </div>
      {rendered ? <article onClick={e => {
        const index = (e.target as HTMLElement).closest('button')?.dataset.wiki;
        if (index !== undefined) open(rendered.targets[Number(index)]);
      }} dangerouslySetInnerHTML={{ __html: rendered.html || '<p>Diese Notiz ist leer.</p>' }}/>
      : <textarea autoComplete="off" class="editor" aria-label="Markdown" placeholder="Markdown schreiben und mit [[Titel]] verlinken …" value={current.body}
        onInput={e => book.saveNote(current.title,current.folder,e.currentTarget.value,current.id)}/>}
      {links?.length ? <div class="row wrap"><small>Rückverweise</small>{links.map(n =>
        <button onClick={() => select(n.id)}>{n.title}</button>)}</div> : null}
    </section> : <section class="panel stack"><h2>Platz für deine Gedanken</h2>
      <p>Lege eine Notiz an oder importiere eine Markdown-Datei. Verknüpfe Notizen mit [[Titel]] und öffne den Link in der Vorschau.</p>
    </section>}
  </div>;
}
