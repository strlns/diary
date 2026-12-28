import type { Database } from 'sql.js';

// SQLite can update equal-size payloads in place. For growing overflow chains
// REPLACE can reuse the old pages before allocating the new ones.
export function writeEntry(db: Database, day: string, body: string) {
  const action = db.exec(
    `SELECT CASE
       WHEN octet_length(body) <> octet_length(?1) THEN 'replace'
       WHEN body = ?1 THEN 'skip'
       ELSE 'update'
     END FROM entries WHERE day = ?2`,
    [body, day],
  )[0]?.values[0][0];
  if (action === 'skip') return false;
  if (action === 'update') db.run('UPDATE entries SET body=? WHERE day=?', [body, day]);
  else db.run('INSERT OR REPLACE INTO entries(day,body) VALUES (?,?)', [day, body]);
  return true;
}
