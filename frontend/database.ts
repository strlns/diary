import { writeEntry } from './entry';
import { databaseLimit, maxPages } from './vaultLimits';
import { checkImages, type ImageMeta, type Pending } from './images';
import emoji from './emoji.tsv?raw';
import initSqlJs, { type Database, type SqlValue } from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm-browser.wasm?url';
import type { Bytes } from './crypto';
import { noteLink, noteIdPattern, upgradeLegacyLinks } from './noteLinks';

export type Field = {
  id: number;
  name: string;
  kind: 'text' | 'choice';
  position: number;
  yes: string;
  no: string;
  empty_icon: string;
  empty_all_days?: number;
  archived: number;
};
export type Note = { id: number; title: string; body: string; folder: string; link_id: string };
export type Answer = { day: string; field: number; value: string };
export const catalogue = emoji.split('\n').map((line) => {
  const [icon, name, group] = line.split('\t');
  return { icon, name, group, search: line.toLowerCase() };
});
export const favorites: Record<string, string> = {
  '': 'Kein Icon',
  '✓': 'Haken',
  '×': 'Kreuz',
  '●': 'Punkt',
  '♥': 'Herz',
  '☀️': 'Sonne',
  '📖': 'Lesen',
  '💡': 'Idee',
  '⭐': 'Goldstern',
  '🌱': 'Pflanze',
  '✏️': 'Stift',
  '🎨': 'Palette',
  '✅': 'Häkchen',
  '❌': 'X',
  '❤️': 'Rotes Herz',
  '★': 'Stern',
  '☀': 'Sonne (Text)',
  '☾': 'Mond',
  '◆': 'Raute',
  '▲': 'Dreieck',
  '⚑': 'Fahne',
};
export const icons: Record<string, string> = {
  ...Object.fromEntries(catalogue.map((e) => [e.icon, e.name])),
  ...favorites,
};
export function indicator(field: Field, future: boolean, value?: string) {
  if (!value?.trim())
    return field.kind === 'choice' && !field.archived && (!future || field.empty_all_days === 1)
      ? field.empty_icon
      : '';
  return field.kind === 'text' || value === 'yes' ? field.yes : field.no;
}

const templates = [
  ['Gedanken', 'text', '', ''],
  ['Tageshighlight', 'text', '', ''],
  ['Draußen gewesen?', 'choice', '☀️', ''],
  ['Gelesen?', 'choice', '📖', ''],
  ['Etwas Neues gelernt?', 'choice', '💡', ''],
  ['Zeit für mich genommen?', 'choice', '♥', ''],
];
// Never edit an existing migration. Append the next schema change instead.
const migrations = [
  `CREATE TABLE entries(day TEXT PRIMARY KEY, body TEXT NOT NULL) STRICT;
   CREATE TABLE fields(id INTEGER PRIMARY KEY, name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 100),
     kind TEXT NOT NULL CHECK(kind IN ('text','choice')), position INTEGER NOT NULL,
     yes TEXT NOT NULL, no TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1))) STRICT;
   CREATE TABLE answers(day TEXT NOT NULL, field INTEGER NOT NULL REFERENCES fields(id),
     value TEXT NOT NULL, PRIMARY KEY(day,field)) STRICT;
   CREATE TABLE notes(id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE COLLATE NOCASE
     CHECK(length(trim(title)) BETWEEN 1 AND 160), body TEXT NOT NULL) STRICT;`,
  "ALTER TABLE notes ADD COLUMN folder TEXT NOT NULL DEFAULT '';",
  "ALTER TABLE fields ADD COLUMN empty_icon TEXT NOT NULL DEFAULT '';",
  "ALTER TABLE notes ADD COLUMN link_id TEXT NOT NULL DEFAULT '';",
  'CREATE TABLE images(id TEXT PRIMARY KEY, size INTEGER NOT NULL, digest TEXT NOT NULL, secret TEXT NOT NULL) STRICT;',
  `CREATE TABLE pinned_notes(note INTEGER PRIMARY KEY REFERENCES notes(id) ON DELETE CASCADE) STRICT;
   CREATE TABLE pinned_folders(folder TEXT PRIMARY KEY) STRICT;`,
  `CREATE TABLE recent_note(slot INTEGER PRIMARY KEY CHECK(slot=1),
     note INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE) STRICT;`,
  'ALTER TABLE fields ADD COLUMN empty_all_days INTEGER NOT NULL DEFAULT 0 CHECK(empty_all_days IN (0,1));',
];
function migrate(db: Database, version: number, target = 4) {
  for (let i = version; i < target; i++) {
    db.run('BEGIN;' + migrations[i] + 'PRAGMA user_version = ' + (i + 1) + '; COMMIT;');
  }
}
function settings(db: Database) {
  // sql.js reopens the connection on export().
  db.run(
    `PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA max_page_count=${maxPages};`,
  );
}
function scalar(db: Database, sql: string) {
  return db.exec(sql)[0]?.values[0][0];
}
function schema(db: Database) {
  return JSON.stringify(db.exec('SELECT type,name,sql FROM sqlite_schema ORDER BY name'));
}

export async function openDatabase(data?: Bytes) {
  if (data && data.length > databaseLimit) throw Error('SQLite-Datei größer als 32 MiB.');
  const SQL = await initSqlJs({ locateFile: () => wasm });
  const db = new SQL.Database(data);
  try {
    settings(db);
    if (data) {
      const version = Number(scalar(db, 'PRAGMA user_version'));
      if (
        !Number.isInteger(version) ||
        version < 1 ||
        version > migrations.length ||
        scalar(db, 'PRAGMA page_size') !== 4096 ||
        Number(scalar(db, 'PRAGMA page_count')) * 4096 !== data.length
      )
        throw Error();
      const reference = new SQL.Database();
      try {
        migrate(reference, 0, version);
        if (schema(reference) !== schema(db)) throw Error();
      } finally {
        reference.close();
      }
      if (
        scalar(db, 'PRAGMA integrity_check') !== 'ok' ||
        db.exec('PRAGMA foreign_key_check').length ||
        db.exec(
          "SELECT 1 FROM answers JOIN fields ON field=id WHERE kind='choice' AND value NOT IN ('yes','no') LIMIT 1",
        ).length
      )
        throw Error();
      if (version < 4) migrate(db, version);
    } else {
      db.run('PRAGMA page_size=4096');
      migrate(db, 0);
      templates.forEach(([name, kind, yes, no], i) =>
        db.run('INSERT INTO fields(name,kind,position,yes,no) VALUES (?,?,?,?,?)', [
          name,
          kind,
          i,
          yes,
          no,
        ]),
      );
    }
    const ids = db.exec("SELECT link_id FROM notes WHERE link_id <> ''")[0]?.values ?? [];
    const unique = new Set(ids.map(([id]) => id));
    if (
      unique.size !== ids.length ||
      [...unique].some((id) => typeof id !== 'string' || !noteIdPattern.test(id))
    )
      throw Error();
    const book = new Book(db);
    checkImages(book.images());
    if (
      book
        .fields()
        .some(
          (f) =>
            !Object.hasOwn(icons, f.yes) ||
            !Object.hasOwn(icons, f.no) ||
            !Object.hasOwn(icons, f.empty_icon),
        )
    )
      throw Error();
    return book;
  } catch {
    db.close();
    throw Error('SQLite-Struktur beschädigt oder Version nicht unterstützt.');
  }
}

export class Book {
  private db: Database;
  changed = () => {};
  rejected: (reason: string, text?: string) => void = () => {};
  constructor(db: Database) {
    this.db = db;
    this.checkCapacity();
  }
  nearlyFull = false;
  private checkCapacity() {
    const pages = Number(scalar(this.db, 'PRAGMA page_count'));
    this.nearlyFull =
      pages >= maxPages * 0.9 &&
      pages - Number(scalar(this.db, 'PRAGMA freelist_count')) >= maxPages * 0.9;
  }
  close() {
    this.changed = () => {};
    this.db.close();
  }
  snapshot() {
    const data = this.db.export();
    settings(this.db);
    this.checkCapacity();
    return data as Bytes;
  }
  private read<T>(sql: string, params: SqlValue[] = []) {
    const stmt = this.db.prepare(sql, params);
    const rows: T[] = [];
    try {
      while (stmt.step()) rows.push(stmt.getAsObject() as T);
    } finally {
      stmt.free();
    }
    return rows;
  }
  private write(sql: string, params: SqlValue[]) {
    return this.update(() => {
      this.db.run(sql, params);
    });
  }
  private update(work: () => void | boolean, text?: string) {
    try {
      if (work() === false) return true;
    } catch (error) {
      const full = error instanceof Error && error.message.includes('database or disk is full');
      this.rejected(
        full
          ? 'Tresor voll (32 MiB). Die letzte Änderung wurde abgewiesen. Das Backup enthält alle zuvor gespeicherten Daten. Exportiere es, bevor du Platz schaffst.'
          : 'Änderung nicht übernommen. Eingabe und Speicherplatz prüfen (max. 32 MiB).',
        text,
      );
      return false;
    }
    this.changed();
    return true;
  }
  private transaction(work: () => void, text?: string) {
    return this.update(() => {
      this.db.run('BEGIN');
      try {
        work();
        this.db.run('COMMIT');
      } catch (error) {
        try {
          this.db.run('ROLLBACK');
        } catch {
          /* SQLITE_FULL can roll back itself. */
        }
        throw error;
      }
    }, text);
  }
  fields() {
    return this.read<Field>('SELECT * FROM fields ORDER BY position,id');
  }
  saveField(
    field: Pick<Field, 'name' | 'kind' | 'yes' | 'no' | 'empty_icon' | 'empty_all_days'>,
    id?: number,
  ) {
    const { name, kind, yes, no, empty_icon, empty_all_days = 0 } = field;
    return this.transaction(() => {
      if (id)
        this.db.run('UPDATE fields SET name=?,yes=?,no=?,empty_icon=? WHERE id=? AND kind=?', [
          name.trim(),
          yes,
          no,
          empty_icon,
          id,
          kind,
        ]);
      else
        this.db.run(
          'INSERT INTO fields(name,kind,yes,no,empty_icon,position) SELECT ?,?,?,?,?,coalesce(max(position),0)+1 FROM fields',
          [name.trim(), kind, yes, no, empty_icon],
        );
      // Keep old vaults on their current schema until the first opt-out.
      if (empty_all_days || Number(scalar(this.db, 'PRAGMA user_version')) >= 8) {
        const fieldId = id ?? Number(scalar(this.db, 'SELECT last_insert_rowid()'));
        this.ensureSchema(8);
        this.db.run('UPDATE fields SET empty_all_days=? WHERE id=?', [empty_all_days, fieldId]);
      }
    });
  }
  archive(field: Field) {
    this.write('UPDATE fields SET archived=1-archived WHERE id=?', [field.id]);
  }
  swap(a: Field, b: Field) {
    this.write('UPDATE fields SET position=CASE WHEN id=? THEN ? ELSE ? END WHERE id IN (?,?)', [
      a.id,
      b.position,
      a.position,
      a.id,
      b.id,
    ]);
  }
  entry(day: string) {
    return (
      this.read<{ body: string }>('SELECT body FROM entries WHERE day=?', [day])[0]?.body ?? ''
    );
  }
  // The editors synchronously dispatch their normal text change, preserving
  // undo history. Commit the new target in that same text transaction.
  private pendingNote?: Pick<Note, 'title' | 'folder' | 'link_id' | 'body'>;
  insertLinkedNote(note: Pick<Note, 'title' | 'folder' | 'body'>, insert: (link: string) => void) {
    const link_id = crypto.randomUUID();
    this.titles = undefined;
    this.pendingNote = { ...note, link_id };
    try {
      insert(noteLink(link_id));
      if (this.pendingNote) throw Error('Notiz und Link konnten nicht gespeichert werden.');
    } finally {
      this.pendingNote = undefined;
    }
  }
  private saveText(body: string, write: () => void | boolean, transactional = false) {
    const note = this.pendingNote;
    if (
      !note ||
      (!body.includes(noteLink(note.link_id)) &&
        !body.includes('](diary-note:' + note.link_id + ')'))
    )
      return transactional ? this.transaction(write, body) : this.update(write, body);
    const ok = this.transaction(() => {
      this.db.run('INSERT INTO notes(title,folder,body,link_id) VALUES (?,?,?,?)', [
        note.title,
        note.folder,
        note.body,
        note.link_id,
      ]);
      write();
    }, body);
    if (ok) this.pendingNote = undefined;
    return ok;
  }
  setEntry(day: string, body: string) {
    return this.saveText(body, () => writeEntry(this.db, day, body));
  }
  answers(day: string) {
    return this.read<Answer>('SELECT * FROM answers WHERE day=?', [day]);
  }
  linkSources(marker: string) {
    // Limit the text crossing the SQLite bridge before parsing actual Markdown links.
    const params = [marker, marker === 'diary-note:' ? '[[' : null];
    const filter = ' WHERE instr(body,?) OR instr(body,?)';
    return {
      notes: this.read<Pick<Note, 'id' | 'title' | 'body'>>(
        'SELECT id,title,body FROM notes' + filter + ' ORDER BY title COLLATE NOCASE',
        params,
      ),
      days: this.read<{ day: string; body: string }>(
        'SELECT day,body FROM entries' + filter + ' ORDER BY day DESC',
        params,
      ),
    };
  }
  excerpts(start: string, end: string) {
    const rows = this.read<{ day: string; body: string }>(
      'SELECT day,substr(body,1,280) AS body FROM entries WHERE day BETWEEN ? AND ?',
      [start, end],
    );
    return new Map(rows.map((row) => [row.day, row.body.trim()]));
  }
  markers(start: string, end: string) {
    const rows = this.read<Answer>(
      `SELECT day,field,
      CASE WHEN kind='text' THEN substr(trim(value, char(9,10,13,32)),1,1) ELSE value END AS value
      FROM answers JOIN fields ON field=id WHERE day BETWEEN ? AND ?`,
      [start, end],
    );
    return new Map(rows.map((a) => [a.day + '/' + a.field, a.value]));
  }
  answer(day: string, field: Field, value: string) {
    if (!value) this.write('DELETE FROM answers WHERE day=? AND field=?', [day, field.id]);
    else
      this.write('INSERT OR REPLACE INTO answers(day,field,value) VALUES (?,?,?)', [
        day,
        field.id,
        value,
      ]);
  }
  pending: Pending[] = [];
  copies: Pending[] = [];

  // No writes until a full scan finishes. Never retain a SQLite cursor across a yield.
  async pruneImages(signal: AbortSignal, progress: (done: number, total: number) => void) {
    const unused = new Set(this.images().map((i) => i.id));
    if (!unused.size || signal.aborted) return false;
    const sources = [
      ['notes', 'body,title,folder'],
      ['entries', 'body'],
      ['answers', 'value'],
      ['fields', 'name'],
    ];
    const total = sources.reduce(
      (n, [table]) => n + Number(scalar(this.db, 'SELECT count(*) FROM ' + table)),
      0,
    );
    let done = 0,
      start = performance.now();
    for (const [table, fields] of sources) {
      // Detect embedded NULs in SQLite before the JS bridge can truncate a string.
      const columns = fields
        .split(',')
        .map(
          (name) =>
            'CASE WHEN instr(' + name + ',char(0)) THEN NULL ELSE ' + name + ' END AS ' + name,
        )
        .join(',');
      let cursor = '';
      while (true) {
        const rows = this.read<Record<string, string>>(
          'SELECT CAST(rowid AS TEXT) AS cursor,' +
            columns +
            ' FROM ' +
            table +
            (cursor ? ' WHERE rowid > CAST(? AS INTEGER)' : '') +
            ' ORDER BY rowid LIMIT 64',
          cursor ? [cursor] : [],
        );
        if (!rows.length) break;
        for (const { cursor: next, ...values } of rows) {
          cursor = next;
          for (const value of Object.values(values)) {
            if (typeof value !== 'string') return false;
            const text = value.replaceAll('\\-', '-');
            for (let offset = 0; offset <= text.length; offset += 65536) {
              // Overlap chunks so even a bare UUID crossing the boundary is retained.
              const part = text.slice(offset, offset + 65536 + 35);
              for (const match of part.matchAll(
                /(?=([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}))/gi,
              )) {
                unused.delete(match[1].toLowerCase());
              }
              if (!unused.size) return false;
              if (performance.now() - start > 10) {
                progress(done, total);
                await new Promise((resolve) => setTimeout(resolve, 0));
                if (signal.aborted) return false;
                start = performance.now();
              }
            }
          }
          done++;
        }
      }
    }
    if (signal.aborted || done !== total) return false;
    return (
      unused.size > 0 &&
      this.transaction(() => {
        for (const id of unused) this.db.run('DELETE FROM images WHERE id=?', [id]);
      })
    );
  }
  images() {
    return Number(scalar(this.db, 'PRAGMA user_version')) >= 5
      ? this.read<ImageMeta>('SELECT * FROM images ORDER BY id LIMIT 1025')
      : [];
  }
  saveImage(note: Note | string, body: string, meta: ImageMeta, data: Blob) {
    checkImages([...this.images(), meta]);
    const { id, size, digest, secret } = meta;
    const ok = this.transaction(() => {
      // Defer allocating pages until needed, even a full v4 vault must still open.
      if (scalar(this.db, 'PRAGMA user_version') === 4)
        this.db.run(migrations[4] + 'PRAGMA user_version=5;');
      this.db.run('INSERT INTO images VALUES (?,?,?,?)', [id, size, digest, secret]);
      if (typeof note === 'string') {
        writeEntry(this.db, note, body);
        return;
      }
      this.db.run('UPDATE notes SET body=? WHERE id=?', [body, note.id]);
      if (this.db.getRowsModified() !== 1) throw Error();
    });
    if (ok) {
      this.pending.push({ id, data });
      this.copies.push({ id, data });
    }
    return ok;
  }
  private titles?: Map<string, string>;
  noteTitles() {
    if (this.titles) return this.titles;
    const rows = this.read<Pick<Note, 'link_id' | 'title'>>(
      "SELECT link_id,title FROM notes WHERE link_id <> ''",
    );
    return (this.titles = new Map(rows.map((n) => [n.link_id, n.title])));
  }
  notes() {
    return this.read<Note>('SELECT * FROM notes ORDER BY title COLLATE NOCASE');
  }
  resolveNoteId(id: number, link: string) {
    // Older notes without a UUID can only be matched to the same unlinked row.
    const rows = link
      ? this.read<{ id: number }>('SELECT id FROM notes WHERE link_id=?', [link])
      : this.read<{ id: number }>("SELECT id FROM notes WHERE id=? AND link_id=''", [id]);
    return rows[0]?.id;
  }
  recentNote() {
    if (Number(scalar(this.db, 'PRAGMA user_version')) < 7) return;
    return this.read<{ note: number }>('SELECT note FROM recent_note WHERE slot=1')[0]?.note;
  }
  private ensureSchema(version: number) {
    for (let i = Number(scalar(this.db, 'PRAGMA user_version')); i < version; i++) {
      this.db.run(migrations[i] + ' PRAGMA user_version=' + (i + 1));
    }
  }
  private rememberNote(id: number) {
    if (this.recentNote() === id) return;
    this.ensureSchema(7);
    this.db.run('INSERT OR REPLACE INTO recent_note VALUES (1,?)', [id]);
  }
  saveBody(id: number, body: string) {
    return this.saveText(
      body,
      () => {
        this.db.run('UPDATE notes SET body=? WHERE id=?', [body, id]);
        this.rememberNote(id);
      },
      true,
    );
  }
  saveNote(title: string, folder: string, body: string, id?: number) {
    this.titles = undefined;
    let row = id;
    const ok = this.transaction(() => {
      if (id)
        this.db.run('UPDATE notes SET title=?,folder=?,body=? WHERE id=?', [
          title,
          folder,
          body,
          id,
        ]);
      else {
        this.db.run('INSERT INTO notes(title,folder,body,link_id) VALUES (?,?,?,?)', [
          title,
          folder,
          body,
          crypto.randomUUID(),
        ]);
        row = Number(scalar(this.db, 'SELECT last_insert_rowid()'));
      }
      this.rememberNote(row!);
    });
    if (ok) return row;
  }
  ensureLinkId(note: Note) {
    const current = this.read<{ link_id: string }>('SELECT link_id FROM notes WHERE id=?', [
      note.id,
    ])[0];
    if (!current) return;
    if (current.link_id) return current.link_id;
    const id = crypto.randomUUID();
    this.titles = undefined;
    if (this.write('UPDATE notes SET link_id=? WHERE id=?', [id, note.id])) return id;
  }
  saveSelection(
    title: string,
    folder: string,
    source: Note,
    from: number,
    to: number,
    action: 'move' | 'moveLinked',
    target?: Note,
  ) {
    const stored = this.read<{ body: string }>('SELECT body FROM notes WHERE id=?', [source.id])[0];
    if (stored?.body !== source.body || from < 0 || from > to || to > source.body.length) {
      this.rejected('Die Ausgangsnotiz wurde geändert. Bitte wähle den Text erneut aus.');
      return;
    }
    if (target) {
      const current = this.read<Note>('SELECT * FROM notes WHERE id=?', [target.id])[0];
      if (
        target.id === source.id ||
        current?.body !== target.body ||
        current.link_id !== target.link_id
      ) {
        this.rejected('Zielnotiz geändert. Bitte wähle das Ziel erneut aus.');
        return;
      }
    }
    this.titles = undefined;
    const id = target?.link_id || crypto.randomUUID();
    const selected = source.body.slice(from, to);
    let replacement = action === 'move' ? '' : noteLink(id);
    if (action === 'moveLinked') {
      // Line selections often include the newline before the following paragraph.
      const leading = selected.slice(0, selected.length - selected.trimStart().length);
      const trailing = selected.slice(selected.trimEnd().length);
      replacement = leading + replacement + trailing;
    }
    const remaining = source.body.slice(0, from) + replacement + source.body.slice(to);
    let row = 0;
    const ok = this.transaction(() => {
      if (target) {
        const separator =
          !target.body || target.body.endsWith('\n\n')
            ? ''
            : target.body.endsWith('\n')
              ? '\n'
              : '\n\n';
        this.db.run('UPDATE notes SET body=?,link_id=? WHERE id=?', [
          target.body + separator + selected,
          id,
          target.id,
        ]);
        row = target.id;
      } else {
        this.db.run('INSERT INTO notes(title,folder,body,link_id) VALUES (?,?,?,?)', [
          title,
          folder,
          selected,
          id,
        ]);
        row = Number(scalar(this.db, 'SELECT last_insert_rowid()'));
      }
      this.db.run('UPDATE notes SET body=? WHERE id=?', [remaining, source.id]);
      this.rememberNote(row);
    });
    if (ok) return row;
  }
  renameFolder(from: string, to: string) {
    return this.transaction(() => {
      this.db.run(
        "UPDATE notes SET folder=? || substr(folder,length(?)+1) WHERE folder=? OR instr(folder,? || '/')=1",
        [to, from, from, from],
      );
      if (this.hasPins())
        this.db.run(
          "UPDATE OR REPLACE pinned_folders SET folder=? || substr(folder,length(?)+1) WHERE folder=? OR instr(folder,? || '/')=1",
          [to, from, from, from],
        );
    });
  }
  private hasPins() {
    return Number(scalar(this.db, 'PRAGMA user_version')) >= 6;
  }
  pins() {
    return {
      notes: new Set(
        this.hasPins()
          ? this.read<{ note: number }>('SELECT note FROM pinned_notes').map((row) => row.note)
          : [],
      ),
      folders: new Set(
        this.hasPins()
          ? this.read<{ folder: string }>('SELECT folder FROM pinned_folders').map(
              (row) => row.folder,
            )
          : [],
      ),
    };
  }
  pin(target: string | number, enabled: boolean) {
    return this.transaction(() => {
      this.ensureSchema(6);
      const note = typeof target === 'number';
      const insert = note
        ? 'INSERT INTO pinned_notes VALUES (?)'
        : 'INSERT INTO pinned_folders VALUES (?)';
      const remove = note
        ? 'DELETE FROM pinned_notes WHERE note=?'
        : 'DELETE FROM pinned_folders WHERE folder=?';
      this.db.run(enabled ? insert : remove, [target]);
    });
  }
  renameNote(note: Note, title: string, folder: string) {
    if (note.title === title) return this.saveNote(title, folder, note.body, note.id);
    return this.rewriteNote(note, { title, folder }) ? note.id : undefined;
  }
  deleteNote(note: Note) {
    return this.rewriteNote(note);
  }
  private rewriteNote(target: Note, rename?: Pick<Note, 'title' | 'folder'>) {
    this.titles = undefined;
    const id = target.link_id || crypto.randomUUID();
    const notes = this.notes();
    const ambiguous = notes.some(
      (n) => n.id !== target.id && n.title.toLowerCase() === target.title.toLowerCase(),
    );
    return this.transaction(() => {
      if (!rename) this.db.run('DELETE FROM notes WHERE id=?', [target.id]);
      const entries = this.read<{ day: string; body: string }>(
        "SELECT day,body FROM entries WHERE instr(body,'[[')>0",
      );
      for (const entry of entries) {
        const body = upgradeLegacyLinks(entry.body, target.title, id, ambiguous);
        if (body !== entry.body)
          this.db.run('UPDATE entries SET body=? WHERE day=?', [body, entry.day]);
      }
      for (const note of notes) {
        if (note.id === target.id && !rename) continue;
        const body = upgradeLegacyLinks(note.body, target.title, id, ambiguous);
        if (note.id === target.id && rename) {
          this.db.run('UPDATE notes SET title=?,folder=?,body=?,link_id=? WHERE id=?', [
            rename.title,
            rename.folder,
            body,
            id,
            note.id,
          ]);
          this.rememberNote(note.id);
        } else if (body !== note.body) {
          this.db.run('UPDATE notes SET body=? WHERE id=?', [body, note.id]);
        }
      }
    });
  }
}
