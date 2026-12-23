import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const path = mkdtempSync(join(tmpdir(), 'diary-test-'));
const env = { ...process.env, DIARY_DATA_DIR: path };
for (const name of ['desktop','mobile','alice','bob','notes','private','bench','restore','offline','race','session','idle','exporter','firstimport','editor','fullvault','debounce','resume','links','pictures','album','nested','calendarplan','datephone','extract','profile','otherprofile','datecopy','sizes','retention','expiry','dropfiles','daylinks','visual','visualfail','visualnote','visualtools','visualrestore','visualjournal']) {
  execFileSync('php', ['bin/user.php','add',name,'--stdin'], { env, input: 'local-test-password\n'.repeat(2) });
}
const child = spawn('php',['-d','post_max_size=32M','-d','memory_limit=256M','-S','127.0.0.1:18746','-t','public','public/router.php'],{ env, stdio: 'ignore' });
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => child.kill());
child.on('exit', code => {
  rmSync(path,{ recursive:true, force:true });
  process.exit(code ?? 0);
});
