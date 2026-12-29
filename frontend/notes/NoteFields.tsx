import { useState } from 'preact/hooks';
import type { RefObject } from 'preact';
import type { Note } from '../database';

export function validPath(path: string) {
  return path.split('/').every((part) => part.trim() !== '' && part.trim() === part);
}

export function noteDetails(form: FormData, notes: Note[], id?: number) {
  const title = String(form.get('title') ?? '').trim();
  if (!title || /[[\]]/.test(title)) throw Error('Titel ohne eckige Klammern eingeben.');
  if (notes.some((n) => n.id !== id && n.title.toLowerCase() === title.toLowerCase()))
    throw Error('Diesen Titel gibt es schon.');
  const choice = String(form.get('folder') ?? '');
  const folder = choice === 'new' ? String(form.get('newFolder') ?? '').trim() : choice.slice(1);
  if (choice === 'new' && !validPath(folder))
    throw Error('Ordnerpfad ohne leere Abschnitte eingeben.');
  return { title, folder };
}

export function NoteFields({
  folders,
  title,
  folder,
  titleField,
}: {
  folders: string[];
  title?: string;
  folder?: string;
  titleField?: RefObject<HTMLInputElement>;
}) {
  const [choice, choose] = useState(folder ? 'f' + folder : '');
  return (
    <>
      <label>
        Titel
        <input name="title" ref={titleField} required maxLength={160} defaultValue={title} />
      </label>
      <label>
        Ordner
        <select name="folder" value={choice} onChange={(e) => choose(e.currentTarget.value)}>
          <option value="">Ohne Ordner</option>
          {folders.map((f) => (
            <option key={f} value={'f' + f}>
              {f}
            </option>
          ))}
          <option value="new">Neuer Ordner …</option>
        </select>
      </label>
      {choice === 'new' && (
        <label>
          Ordnername
          <input name="newFolder" required placeholder="Archiv/2026" maxLength={100} />
        </label>
      )}
    </>
  );
}
