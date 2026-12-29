import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const path = mkdtempSync(join(tmpdir(), 'diary-test-'));
const env = {
  ...process.env,
  DIARY_DATA_DIR: path,
  DIARY_VAULT_IDLE_SECONDS: '481',
  DIARY_LOGIN_IDLE_SECONDS: '3600',
  DIARY_LOGIN_MAX_SECONDS: '7200',
};
for (const name of [
  'layout',
  'journalhints',
  'calendarview',
  'inlinepreview',
  'inlinevisual',
  'desktop',
  'mobile',
  'alice',
  'bob',
  'notes',
  'batchimport',
  'private',
  'bench',
  'restore',
  'offline',
  'race',
  'session',
  'idle',
  'lockednote',
  'lockedother',
  'lockedtimer',
  'lockedresume',
  'exporter',
  'firstimport',
  'editor',
  'fullvault',
  'debounce',
  'resume',
  'links',
  'pictures',
  'album',
  'nested',
  'calendarplan',
  'datephone',
  'extract',
  'profile',
  'typography',
  'boldaccent',
  'otherprofile',
  'datecopy',
  'sizes',
  'retention',
  'expiry',
  'dropfiles',
  'daylinks',
  'visual',
  'visualfail',
  'tablelinks',
  'mobiletable',
  'customlabel',
  'visualnote',
  'visualtools',
  'visualrestore',
  'visualjournal',
  'paragraphformat',
  'paragraphup',
  'newfeatures',
  'accountchange',
  'touchlinks',
  'emptyvisual',
  'touchvisual',
  'visualselection',
  'ioseditor',
  'focusphone',
  'mobiledateposition',
  'touchdateselection',
  'workspacehistory',
  'editorpreferences',
  'linkprivacy',
]) {
  execFileSync('php', ['bin/console', 'user:add', name, '--stdin'], {
    env,
    input: 'local-test-password\n'.repeat(2),
  });
}
const child = spawn(
  'php',
  [
    '-d',
    'post_max_size=34M',
    '-d',
    'memory_limit=256M',
    '-S',
    '127.0.0.1:18746',
    '-t',
    'public',
    'public/router.php',
  ],
  { env, stdio: 'ignore' },
);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill());
child.on('exit', (code) => {
  rmSync(path, { recursive: true, force: true });
  process.exit(code ?? 0);
});
