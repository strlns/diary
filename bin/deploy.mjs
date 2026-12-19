#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, mkdtempSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { withSession } from './ssh-session.mjs';
import { build } from './build.mjs';

import { deployment } from './deployment.mjs';
const {host,base,origin,basicUser} = deployment(process.argv.slice(2).includes('--dry-run'));
const args = process.argv.slice(2);
const preview = args.includes('--dry-run');
const scp = !args.includes('--rsync');
if ((!scp && args.includes('--scp')) || args.some(arg => !['--dry-run','--scp','--rsync'].includes(arg))) {
  console.error('Nutzung: npm run deploy -- [--dry-run] [--scp|--rsync]');
  process.exit(2);
}

function run(command, args, options={}) {
  const result = spawnSync(command,args,{stdio:'inherit',...options});
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(command + ' fehlgeschlagen.');
}

const root = 'httpdocs/diary-app-data';
const guards = ['httpdocs/.htaccess', root + '/.htaccess'];

function verifyProtection(remote) {
  const marker = 'check-' + randomUUID();
  const names = ['css','sqlite'].map(ext => marker + '.' + ext);
  const paths = names.map(name => root + '/' + name).join(' ');
  remote(`set -C
for file in ${paths}; do printf '%s' diary-test > "$file"; chmod 644 "$file"; done`);
  try {
    for (const name of names) {
      const url = origin + '/diary-app-data/' + name;
      const args = ['-q','--silent','--show-error','--max-time','20','-o','/dev/null','-w','%{http_code}',url];
      const check = extra => spawnSync('curl',[...extra,...args],{encoding:'utf8',stdio:['inherit','pipe','inherit']}).stdout;
      let status = check([]);
      if (status === '401' && basicUser) {
        // curl prompts directly for the password. Never put it in argv or logs.
        if (basicUser.includes(':')) throw Error('Nur den Basic-Auth-Namen angeben.');
        status = check(['-q','--user',basicUser]);
      }
      if (status !== '403') throw Error(status === '401'
        ? 'Basic Auth verdeckt die Apache-Prüfung. HTTP_BASIC_AUTH_USERNAME auf den Benutzernamen setzen und erneut starten.'
        : 'Sperrtest fehlgeschlagen (HTTP ' + status + '). nginx und Apache prüfen.');
    }
  } finally { remote('rm -f ' + paths); }
  console.log('Apache-Sperrtest bestanden (zweimal HTTP 403).');
}

const { output, files } = build();
const stage = mkdtempSync(join(tmpdir(),'diary-upload-'));
try {
  const dest = host + ':' + base + '/';
  console.log((preview ? 'Vorschau für ' : 'Deployment nach ') + dest);
  if (preview) {
    for (const file of files) console.log(file);
    console.log('Nur lokale Vorschau. Keine Verbindung, keine Datenübernahme.');
  } else {
    withSession(host, (client, rsyncShell) => {
      const remote = (command,options={}) => run('ssh',[...client,host,`set -eu
cd '${base}'
${command}`],options);
      remote(`test -d httpdocs
for dir in httpdocs httpdocs/diary httpdocs/diary/assets ${root} ${root}/src ${root}/templates ${root}/bin ${root}/examples ${root}/var ${guards.join(' ')}; do
  if test -L "$dir"; then echo "Unerwarteter Symlink: $dir" >&2; exit 1; fi
done
${scp ? '' : 'command -v rsync >/dev/null'}
mkdir -p ${root}
umask 077
mkdir -p ${root}/var`);
      // Install both guards before sending any application files. Never truncate a live guard.
      for (const file of guards) {
        const tmp = file + '.' + randomUUID();
        run('scp',[...client,join(output,file),dest + tmp]);
        remote(`mv -f '${tmp}' '${file}'`);
      }
      verifyProtection(remote);
      remote('php',{input:readFileSync(new URL('../scripts/migrate-server.php',import.meta.url)),stdio:['pipe','inherit','inherit']});
      for (const file of files) {
        if (guards.includes(file)) continue;
        const path = join(stage,file);
        mkdirSync(dirname(path),{recursive:true});
        copyFileSync(join(output,file),path);
      }
      if (scp) run('scp',[...client,'-r',join(stage,'httpdocs'),dest]);
      else run('rsync',['-rci','--delay-updates','--omit-dir-times','-e',rsyncShell,stage+'/',dest]);
    });
    console.log('Übertragung abgeschlossen.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(stage,{recursive:true,force:true});
}
