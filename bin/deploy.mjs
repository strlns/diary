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
  const urls = names.map(name => origin + '/diary-app-data/' + name);
  function check(targets, auth = []) {
    const args = ['-q','--silent','--show-error','--fail-early','--max-time','20','-w','%{http_code}\n'];
    const result = spawnSync('curl',[...args,...auth,...targets.flatMap(url => ['-o','/dev/null',url])],
      {encoding:'utf8',stdio:['inherit','pipe','inherit']});
    if (result.error) throw result.error;
    if (result.status !== 0) throw Error('HTTP-Sperrtest fehlgeschlagen.');
    const statuses = result.stdout.trim().split('\n');
    if (statuses.length !== targets.length) throw Error('Unerwartete Antwort beim HTTP-Sperrtest.');
    return targets.filter((_, i) => {
      const status = statuses[i];
      if (status === '401') return true;
      if (status !== '403') throw Error('Sperrtest fehlgeschlagen (HTTP ' + status + '). nginx und Apache prüfen.');
      return false;
    });
  }
  try {
    remote(`set -C
for file in ${paths}; do printf '%s' diary-test > "$file"; chmod 644 "$file"; done`);
    let pending = check(urls);
    if (pending.length && basicUser) {
      if (basicUser.includes(':')) throw Error('Nur den Basic-Auth-Namen angeben.');
      // One curl invocation shares its own hidden password prompt across both URLs.
      for (let attempt = 1; pending.length && attempt <= 3; attempt++) {
        pending = check(pending, ['--user',basicUser]);
        if (pending.length && attempt < 3) console.error('Basic Auth abgewiesen. Bitte erneut eingeben.');
      }
    }
    if (pending.length) throw Error('Basic Auth verdeckt die Apache-Prüfung. HTTP_BASIC_AUTH_USERNAME und Passwort prüfen.');
  } finally { remote('rm -f ' + paths); }
  console.log('Apache-Sperrtest bestanden (zweimal HTTP 403).');
}

const { output, files } = build();
const stage = mkdtempSync(join(tmpdir(),'diary-upload-'));
const webPrefix = 'httpdocs/diary/';
try {
  const dest = host + ':' + base + '/';
  console.log((preview ? 'Vorschau für ' : 'Deployment nach ') + dest);
  if (preview) {
    for (const file of files) console.log(file);
    console.log(`Beim Deployment werden zusätzliche Einträge unter ${webPrefix} entfernt.`);
    console.log('Nur lokale Vorschau. Keine Verbindung, keine Datenübernahme.');
  } else {
    withSession(host, (client, rsyncShell) => {
      const remote = (command,options={}) => run('ssh',[...client,host,`set -eu
cd '${base}'
${command}`],options);
      remote(`test -d httpdocs
for dir in httpdocs httpdocs/diary httpdocs/diary/assets ${root} ${root}/src ${root}/templates ${root}/bin ${root}/var ${guards.join(' ')}; do
  if test -L "$dir"; then echo "Unerwarteter Symlink: $dir" >&2; exit 1; fi
done
${scp ? '' : 'command -v rsync >/dev/null'}
mkdir -p ${root}
umask 077
mkdir -p ${root}/var`);
      // Install both guards before sending any application files. Never truncate a live guard.
      for (const file of guards) {
        const tmp = file + '.' + randomUUID();
        try {
          run('scp',[...client,join(output,file),dest + tmp]);
          remote(`mv -f '${tmp}' '${file}'`);
        } catch (error) {
          try { remote(`rm -f -- '${tmp}'`); }
          catch { console.warn('Temporäre Sperrdatei konnte nicht entfernt werden: ' + tmp); }
          throw error;
        }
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
      const webFiles = files.filter(path => path.startsWith(webPrefix)).map(path => path.slice(webPrefix.length));
      const manifest = Buffer.from(JSON.stringify(webFiles)).toString('base64');
      remote(`DIARY_WEB_MANIFEST='${manifest}' php`,{
        input:readFileSync(new URL('../scripts/mirror-web.php',import.meta.url)),stdio:['pipe','inherit','inherit']
      });
    });
    console.log('Übertragung abgeschlossen.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(stage,{recursive:true,force:true});
}
