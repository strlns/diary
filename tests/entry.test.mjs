import { test } from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { writeEntry } from '../frontend/entry.ts';
import { derive, unseal } from '../frontend/crypto.ts';
import { patch, sealPages } from '../frontend/pages.ts';

const SQL = await initSqlJs();
const day = '2026-12-28';

function create() {
  const db = new SQL.Database();
  db.run(
    'PRAGMA page_size=4096; PRAGMA secure_delete=ON; CREATE TABLE entries(day TEXT PRIMARY KEY, body TEXT NOT NULL) STRICT;',
  );
  return db;
}

test('entries distinguish absent, empty, identical and changed UTF-8 text', () => {
  const db = create();
  for (const body of ['', '😁', 'öö', 'ä', 'a', '']) {
    assert.equal(writeEntry(db, day, body), true);
    const before = db.export();
    assert.equal(writeEntry(db, day, body), false);
    assert.deepEqual(db.export(), before);
    assert.deepEqual(db.exec('SELECT day,body FROM entries')[0].values, [[day, body]]);
  }
  db.close();
});

test('one-page edits stay small and appending reuses overflow pages', async () => {
  const password = 'entry fixture';
  const secret = await derive(password);
  for (const size of [100, 5000, 50000]) {
    const db = create();
    const text = Array.from({ length: size }, (_, i) =>
      String.fromCharCode(32 + ((31 * i + i * i) % 95)),
    ).join('');
    writeEntry(db, day, text);
    const plain = db.export();
    const bytes = await sealPages(secret, plain);
    const middle = size / 2;
    const edited = text.slice(0, middle) + 'ä' + text.slice(middle + 2);
    for (const body of [edited, text + 'x', 'x' + text]) {
      const current = new SQL.Database(plain.slice());
      current.run('PRAGMA secure_delete=ON');
      writeEntry(current, day, body);
      const next = current.export();
      const sealed = await sealPages(secret, next, { plain, bytes });
      if (body === edited) assert.equal(patch(bytes, sealed)?.length, 4184);
      else assert.equal(next.length, plain.length);
      const opened = new SQL.Database((await unseal(sealed, password)).plain);
      assert.equal(opened.exec('SELECT body FROM entries')[0].values[0][0], body);
      opened.close();
      current.close();
    }
    db.close();
  }
});

test('mixed edits transfer fewer bytes than replacing every row', async (t) => {
  const secret = await derive('mixed edits');
  for (const size of [100, 50000]) {
    const db = create();
    const original = Array.from({ length: size }, (_, i) =>
      String.fromCharCode(32 + ((31 * i + i * i) % 95)),
    ).join('');
    for (let i = 1; i <= 30; i++) writeEntry(db, '2026-11-' + String(i).padStart(2, '0'), original);
    const initial = db.export();
    db.close();
    async function measure(write) {
      const current = new SQL.Database(initial.slice());
      current.run('PRAGMA secure_delete=ON');
      let previous = { plain: initial, bytes: await sealPages(secret, initial) };
      let body = original;
      let total = 0;
      for (let i = 0; i < 12; i++) {
        const j = size / 2 + i;
        body = i % 2 ? body + 'x' : body.slice(0, j) + 'ö' + body.slice(j + 2);
        write(current, '2026-11-12', body);
        const plain = current.export();
        const bytes = await sealPages(secret, plain, previous);
        total += patch(previous.bytes, bytes)?.length ?? bytes.length;
        previous = { plain, bytes };
      }
      assert.equal(
        current.exec('SELECT body FROM entries WHERE day=?', ['2026-11-12'])[0].values[0][0],
        body,
      );
      current.close();
      return total;
    }
    const before = await measure((db, key, value) =>
      db.run('INSERT OR REPLACE INTO entries(day,body) VALUES (?,?)', [key, value]),
    );
    const after = await measure(writeEntry);
    t.diagnostic(`${size} characters, ${before} -> ${after} bytes`);
    assert.ok(after < before);
  }
});
