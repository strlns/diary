import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';

// The socket grants access to the authenticated connection. Keep its path short
// enough for macOS and independent of TMPDIR and the project directory.
export function withSession(host, deploy) {
  const dir = mkdtempSync('/tmp/diary-ssh-'); // 0700
  const socket = dir + '/control';
  const common = ['-o', 'ControlPath=' + socket, '-o', 'ForwardAgent=no',
    '-o', 'ForwardX11=no', '-o', 'ClearAllForwardings=yes', '-o', 'AddKeysToAgent=no'];
  const client = [...common, '-o', 'ControlMaster=no', '-o', 'ControlPersist=no',
    '-o', 'BatchMode=yes', '-o', 'PreferredAuthentications=none'];

  function control(action) {
    return spawnSync('ssh', ['-S', socket, '-O', action, host], {stdio:'ignore',timeout:5000});
  }
  let started = false;
  try {
    const master = spawnSync('ssh', [...common, '-o', 'ControlMaster=yes', '-o', 'ControlPersist=120',
      '-fNT', host], {stdio:'inherit'});
    if (master.error) throw master.error;
    if (master.status !== 0) throw Error('SSH-Verbindung fehlgeschlagen.');
    started = true;
    if (control('check').status !== 0) throw Error('SSH-Verbindung kann nicht geteilt werden.');
    // rsync parses -e itself. Only fixed options and the generated socket name
    // are allowed here. No shell, user input, credentials or environment paths.
    if (!/^\/tmp\/diary-ssh-[a-zA-Z0-9]{6}$/.test(dir)) throw Error('Ungültiger Socket-Pfad.');
    deploy(client, ['ssh', ...client].join(' '));
  } finally {
    if (started && control('exit').status !== 0) {
      console.warn('SSH-Verbindung nicht erreichbar. Leerlaufzeit bis zum automatischen Ende: 120 Sekunden.');
    }
    rmSync(dir,{recursive:true,force:true});
  }
}
