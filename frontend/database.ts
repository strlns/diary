import emoji from './emoji.tsv?raw';
import initSqlJs, { type Database, type SqlValue } from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm-browser.wasm?url';
import type { Bytes } from './crypto';

export type Field = {
  id: number; name: string; kind: 'text' | 'choice'; position: number;
  yes: string; no: string; empty_icon: string; archived: number;
};
export type Note = { id: number; title: string; body: string; folder: string };
export type Answer = { day: string; field: number; value: string };
export const catalogue = emoji.split('\n').map(line => {
  const [icon, name, group] = line.split('\t');
  return { icon, name, group, search: line.toLowerCase() };
});
export const favorites: Record<string, string> = {
  '': 'Kein Icon', '✓': 'Haken', '×': 'Kreuz', '●': 'Punkt', '♥': 'Herz', '☀️': 'Sonne',
  '📖': 'Lesen', '💡': 'Idee', '⭐': 'Goldstern', '🌱': 'Pflanze', '✏️': 'Stift', '🎨': 'Palette',
  '✅': 'Häkchen', '❌': 'X', '❤️': 'Rotes Herz', '★': 'Stern', '☀': 'Sonne (Text)',
  '☾': 'Mond', '◆': 'Raute', '▲': 'Dreieck', '⚑': 'Fahne'
};
export const icons: Record<string,string> = {
  ...Object.fromEntries(catalogue.map(e => [e.icon,e.name])), ...favorites
};
export function indicator(field: Field, value?: string) {
  if (!value?.trim()) return field.kind === 'choice' && !field.archived ? field.empty_icon : '';
  return field.kind === 'text' || value === 'yes' ? field.yes : field.no;
}

const templates = [
  ['Gedanken', 'text', '', ''], ['Tageshighlight', 'text', '', ''],
  ['Draußen gewesen?', 'choice', '☀️', ''], ['Gelesen?', 'choice', '📖', ''],
  ['Etwas Neues gelernt?', 'choice', '💡', ''], ['Zeit für mich genommen?', 'choice', '♥', '']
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
  "ALTER TABLE fields ADD COLUMN empty_icon TEXT NOT NULL DEFAULT '';"
];
function migrate(db: Database, version: number, target = migrations.length) {
  for (let i = version; i < target; i++) {
    db.run('BEGIN;' + migrations[i] + 'PRAGMA user_version = ' + (i + 1) + '; COMMIT;');
  }
}
function settings(db: Database) {
  // sql.js reopens the connection on export().
  db.run('PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA max_page_count=8191;');
}
function scalar(db: Database, sql: string) {
  return db.exec(sql)[0]?.values[0][0];
}
function schema(db: Database) {
  return JSON.stringify(db.exec('SELECT type,name,sql FROM sqlite_schema ORDER BY name'));
}

export async function openDatabase(data?: Bytes) {
  const SQL = await initSqlJs({ locateFile: () => wasm });
  const db = new SQL.Database(data);
  try {
    settings(db);
    if (data) {
      const version = Number(scalar(db, 'PRAGMA user_version'));
      if (!Number.isInteger(version) || version < 1 || version > migrations.length ||
          scalar(db, 'PRAGMA page_size') !== 4096 || Number(scalar(db, 'PRAGMA page_count')) * 4096 !== data.length) throw Error();
      const reference = new SQL.Database();
      try {
        migrate(reference, 0, version);
        if (schema(reference) !== schema(db)) throw Error();
      } finally { reference.close(); }
      if (scalar(db, 'PRAGMA integrity_check') !== 'ok' || db.exec('PRAGMA foreign_key_check').length ||
          db.exec("SELECT 1 FROM answers JOIN fields ON field=id WHERE kind='choice' AND value NOT IN ('yes','no') LIMIT 1").length) throw Error();
      migrate(db, version);
    } else {
      db.run('PRAGMA page_size=4096');
      migrate(db, 0);
      templates.forEach(([name, kind, yes, no], i) =>
        db.run('INSERT INTO fields(name,kind,position,yes,no) VALUES (?,?,?,?,?)', [name, kind, i, yes, no]));
    }
    const book = new Book(db);
    if (book.fields().some(f => !Object.hasOwn(icons, f.yes) || !Object.hasOwn(icons, f.no) || !Object.hasOwn(icons, f.empty_icon))) throw Error();
    return book;
  } catch {
    db.close();
    throw Error('SQLite-Struktur beschädigt oder Version nicht unterstützt.');
  }
}

export class Book {
  private db: Database;
  changed = () => {};
  rejected = (_reason: string) => {};
  constructor(db: Database) { this.db = db; }
  close() { this.changed = () => {}; this.db.close(); }
  snapshot() {
    const data = this.db.export();
    settings(this.db);
    return data as Bytes;
  }
  private read<T>(sql: string, params: SqlValue[] = []) {
    const stmt = this.db.prepare(sql, params);
    const rows: T[] = [];
    try { while (stmt.step()) rows.push(stmt.getAsObject() as T); }
    finally { stmt.free(); }
    return rows;
  }
  private write(sql: string, params: SqlValue[]) {
    try {
      this.db.run(sql, params);
    } catch (error) {
      const full = error instanceof Error && error.message.includes('database or disk is full');
      this.rejected(full
        ? 'Tresor voll (32 MiB). Die letzte Änderung wurde abgewiesen. Das Backup enthält alle zuvor gespeicherten Daten. Exportiere es, bevor du Platz schaffst.'
        : 'Änderung nicht übernommen. Eingabe und Speicherplatz prüfen (max. 32 MiB).');
      return false;
    }
    this.changed();
    return true;
  }
  fields() { return this.read<Field>('SELECT * FROM fields ORDER BY position,id'); }
  saveField(field: Pick<Field, 'name' | 'kind' | 'yes' | 'no' | 'empty_icon'>, id?: number) {
    const { name, kind, yes, no, empty_icon } = field;
    if (id) return this.write('UPDATE fields SET name=?,yes=?,no=?,empty_icon=? WHERE id=? AND kind=?', [name.trim(), yes, no, empty_icon, id, kind]);
    return this.write('INSERT INTO fields(name,kind,yes,no,empty_icon,position) SELECT ?,?,?,?,?,coalesce(max(position),0)+1 FROM fields',
      [name.trim(), kind, yes, no, empty_icon]);
  }
  archive(field: Field) { this.write('UPDATE fields SET archived=1-archived WHERE id=?', [field.id]); }
  swap(a: Field, b: Field) {
    this.write('UPDATE fields SET position=CASE WHEN id=? THEN ? ELSE ? END WHERE id IN (?,?)',
      [a.id, b.position, a.position, a.id, b.id]);
  }
  entry(day: string) {
    return this.read<{ body: string }>('SELECT body FROM entries WHERE day=?', [day])[0]?.body ?? '';
  }
  setEntry(day: string, body: string) {
    this.write('INSERT OR REPLACE INTO entries(day,body) VALUES (?,?)', [day, body]);
  }
  answers(day: string) {
    return this.read<Answer>('SELECT * FROM answers WHERE day=?', [day]);
  }
  markers(start: string, end: string) {
    const rows = this.read<Answer>(`SELECT day,field,
      CASE WHEN kind='text' THEN substr(trim(value, char(9,10,13,32)),1,1) ELSE value END AS value
      FROM answers JOIN fields ON field=id WHERE day BETWEEN ? AND ?`, [start,end]);
    return new Map(rows.map(a => [a.day + '/' + a.field, a.value]));
  }
  answer(day: string, field: Field, value: string) {
    if (!value) this.write('DELETE FROM answers WHERE day=? AND field=?', [day, field.id]);
    else this.write('INSERT OR REPLACE INTO answers(day,field,value) VALUES (?,?,?)', [day, field.id, value]);
  }
  notes() { return this.read<Note>('SELECT * FROM notes ORDER BY title COLLATE NOCASE'); }
  saveNote(title: string, folder: string, body: string, id?: number) {
    const ok = id
      ? this.write('UPDATE notes SET title=?,folder=?,body=? WHERE id=?', [title, folder, body, id])
      : this.write('INSERT INTO notes(title,folder,body) VALUES (?,?,?)', [title, folder, body]);
    if (!ok) return;
    return id ?? Number(scalar(this.db, 'SELECT last_insert_rowid()'));
  }
  deleteNote(id: number) { this.write('DELETE FROM notes WHERE id=?', [id]); }
}
