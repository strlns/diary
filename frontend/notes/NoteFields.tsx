import { l } from '../i18n.ts';
import { useListSearch } from '../lists';
import { useState } from 'preact/hooks';
import type { RefObject } from 'preact';
import type { Note } from '../database';

export function validPath(path: string) {
  return path.split('/').every((part) => part.trim() !== '' && part.trim() === part);
}

export function noteTitle(value: string) {
  const title = value.trim();
  if (!title || /[[\]]/.test(title)) throw Error(l('Enter a title without square brackets.'));
  return title;
}

export function noteFolder(form: FormData) {
  const choice = String(form.get('folder') ?? '');
  const folder = choice === 'new' ? String(form.get('newFolder') ?? '').trim() : choice.slice(1);
  if (choice === 'new' && !validPath(folder))
    throw Error(l('Enter a folder path without empty segments.'));
  return folder;
}

export function noteDetails(form: FormData, notes: Note[], id?: number) {
  const title = noteTitle(String(form.get('title') ?? ''));
  if (notes.some((n) => n.id !== id && n.title.toLowerCase() === title.toLowerCase()))
    throw Error(l('This title is already in use.'));
  return { title, folder: noteFolder(form) };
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
  return (
    <>
      <label>
        {l('Title')}
        <input name="title" ref={titleField} required maxLength={160} defaultValue={title} />
      </label>
      <NoteFolderFields folders={folders} folder={folder} />
    </>
  );
}

export function NoteFolderFields({ folders, folder }: { folders: string[]; folder?: string }) {
  const [choice, choose] = useState(folder ? 'f' + folder : '');
  const { input, matches } = useListSearch(folders, l('Search folders'), choice.slice(1));
  return (
    <>
      {input}
      <label>
        {l('Folder')}
        <select name="folder" value={choice} onChange={(e) => choose(e.currentTarget.value)}>
          <option value="">{l('No folder')}</option>
          {folders.filter(matches).map((f) => (
            <option key={f} value={'f' + f}>
              {f}
            </option>
          ))}
          <option value="new">{l('New folder …')}</option>
        </select>
      </label>
      {choice === 'new' && (
        <label>
          {l('Folder name')}
          <input name="newFolder" required placeholder={l('Archive/2026')} maxLength={100} />
        </label>
      )}
    </>
  );
}
