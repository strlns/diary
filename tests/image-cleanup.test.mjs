import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  linkSync,
  symlinkSync,
  renameSync,
  writeFileSync,
  rmSync,
  readFileSync,
  unlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('Image retention and CLI fail closed, including backup and restore races', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'diary-gc-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const php = (...args) =>
    execFileSync('php', args, {
      env: { ...process.env, DIARY_DATA_DIR: dir },
      encoding: 'utf8',
      stdio: 'pipe',
    });
  const cli = (...args) => php('bin/console', 'images:cleanup', ...args);
  const run = (code) =>
    php(
      '-r',
      String.raw`
    require 'src/bootstrap.php';
    $db = new Diary\Storage();
    $service = new Diary\ImageCleanup($db);
    function id($n) { return sprintf('10000000-0000-4000-8000-%012d',$n); }
    function image($n) { return 'DIMG0001'.str_repeat((string)$n,50); }
    function commitRefs($user,$rev,$ids,$removed=[]) {
        global $db,$service;
        $refs=json_encode(array_merge(
            array_map(fn($n)=>['add',id($n),hash('sha256',image($n))],$ids),
            array_map(fn($n)=>['remove',id($n),hash('sha256',image($n))],$removed)));
        $db->db->exec('BEGIN IMMEDIATE');
        if (!$service->commit($user,$rev,$refs==='[]'?'unchanged':hash('sha256',$refs),$refs)) throw new Exception();
        $db->query("INSERT OR REPLACE INTO vaults VALUES (?,?,'test','now')",[$user,$rev]);
        $db->db->exec('COMMIT');
    }
    function ageFiles() {
        global $db;
        $db->query('UPDATE image_candidates SET unused_since=? WHERE unused_since IS NOT NULL',[time()-31*86400]);
    }
    ` + code,
    );
  const path = (n, user = 1) =>
    join(
      dir,
      'attachments',
      String(user),
      '10000000-0000-4000-8000-' + String(n).padStart(12, '0') + '.bin',
    );
  run(String.raw`
    foreach ([1=>'alice',2=>'bob'] as $user=>$name) {
        $db->query('INSERT INTO users VALUES (?,?,?)',[$user,$name,'test']);
        for ($n=1;$n<=8;$n++) if ($service->put($user,id($n),image($n))!==204) throw new Exception();
        commitRefs($user,1,[1,2,3,4,5,6,7,8]);
        commitRefs($user,2,[],[2,3,4,5,6,7,8]);
    }
    if (Diary\ImageCleanup::validChanges('[["../other","x"]]')) throw new Exception();
    if (Diary\ImageCleanup::validChanges('{}')) throw new Exception();
  `);
  assert.match(cli(), / 0\s*$/);
  run('ageFiles();');
  for (const args of [
    ['--usre', 'alice'],
    ['--user'],
    ['--user', ''],
    ['--user', 'nobody'],
    ['--user', '..'],
    ['--user', '../alice'],
    ['--user', 'alice;exit'],
    ['--user', 'alice', '--user', 'bob'],
    ['--user', 'alice', '--all'],
    ['--bad-option'],
  ]) {
    assert.throws(() => cli(...args));
  }
  assert.match(cli('--dry-run', '--user', 'alice'), / 7\s*$/);
  assert.ok(existsSync(path(2)) && existsSync(path(2, 2)));
  const other = path(99);
  writeFileSync(other, 'DIMG0001' + 'x'.repeat(60), { mode: 0o600 });
  const select = () => cli('--user', 'alice');
  run(" $db->query('UPDATE vaults SET revision=3 WHERE user_id=1'); ");
  assert.throws(select);
  run(" $db->query('UPDATE vaults SET revision=2 WHERE user_id=1'); ");
  const a = path(2);
  renameSync(a, a + '.saved');
  for (const connect of [symlinkSync, linkSync]) {
    connect(other, a);
    assert.throws(select);
    assert.ok(existsSync(other));
    unlinkSync(a);
  }
  writeFileSync(a, 'DIMG0001' + 'z'.repeat(80), { mode: 0o600 });
  assert.throws(select);
  assert.ok(existsSync(a));
  renameSync(a + '.saved', a);
  run(String.raw`
    $lock=Diary\ImageCleanup::backupLock(true);
    try { $service->collect(1,false); throw new Exception('backup not protected'); }
    catch (RuntimeException) {}
    fclose($lock);
    if ($service->put(1,id(2),image(2))!==204) throw new Exception();
    if ($service->collect(1,false)!==5) throw new Exception();
  `);
  assert.ok(existsSync(a) && existsSync(path(1)) && existsSync(path(3, 2)));
  assert.match(select(), / 1\s*$/);
  assert.ok(existsSync(other));
  run('commitRefs(1,3,[2]); ageFiles();');
  assert.match(cli(), / 7\s*$/);
  assert.ok(existsSync(a) && existsSync(path(1, 2)) && !existsSync(path(3, 2)));
  run(String.raw`
    (new Diary\Attachments(1))->put(id(9),image(9));
    commitRefs(1,4,[]);
    ageFiles();
  `);
  assert.match(cli(), / 0\s*$/);
  assert.ok(existsSync(path(9)));
  run('commitRefs(1,5,[],[9]);');
  assert.match(select(), / 0\s*$/);
  run('ageFiles();');
  assert.match(select(), / 1\s*$/);
  assert.ok(!existsSync(path(9)));
  assert.equal(readFileSync(other, 'utf8'), 'DIMG0001' + 'x'.repeat(60));
});
