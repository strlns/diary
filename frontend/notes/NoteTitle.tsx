import { l } from '../i18n.ts';
import type { Book, Note } from '../database';
import { noteTitle } from './NoteFields';
import { message } from '../common';

export function NoteTitle({
  book,
  note,
  fail,
}: {
  book: Book;
  note: Note;
  fail: (error: string) => void;
}) {
  return (
    <h2 class="grow">
      <span
        class="note-title"
        contentEditable="plaintext-only"
        role="textbox"
        aria-label={l('Note title')}
        onKeyDown={(e) => {
          if (e.isComposing) return;
          if (e.key === 'Escape' || e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === 'Escape') e.currentTarget.textContent = note.title;
            e.currentTarget.blur();
          }
        }}
        onBlur={(e) => {
          const field = e.currentTarget;
          try {
            const title = noteTitle((field.textContent ?? '').replace(/[\r\n]+/g, ' '));
            if (title.length > 160) throw Error(l('Use up to 160 characters for the title.'));
            if (title !== note.title) {
              const notes = book.notes();
              if (
                notes.some((n) => n.id !== note.id && n.title.toLowerCase() === title.toLowerCase())
              )
                throw Error(l('This title is already in use.'));
              const current = notes.find((n) => n.id === note.id);
              if (!current || !book.renameNote(current, title, current.folder))
                throw Error(l('Couldn’t save the title.'));
            }
            field.textContent = title;
            fail('');
          } catch (error) {
            field.textContent = note.title;
            fail(message(error));
          }
        }}
      >
        {note.title}
      </span>
    </h2>
  );
}
