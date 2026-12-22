#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, mkdtempSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { withSession } from './ssh-session.mjs';
import { build } from './build.mjs';
import { deployment, layout } from './deployment.mjs';

const args = process.argv.slice(2);
const preview = args.includes('--dry-run');
const checkOnly = args.includes('--check-target');
if (args.length > 1 || (args.length && !preview && !checkOnly)) {
  console.error('Nutzung: composer deploy [-- --dry-run|--check-target]');
  process.exit(2);
}
function run(step, command, args, options={}) {
  const result = spawnSync(command,args,{stdio:'inherit',...options});
  if (result.error) throw Error(step + ' – ' + result.error.message);
  if (result.status !== 0) {
    const reason = result.signal ?? 'Exit-Code ' + result.status;
    throw Error(step + ' fehlgeschlagen (' + command + ', ' + reason + ').');
  }
}

const {host,base,origin,basicUser} = deployment(preview);
const plan = layout();
const {root} = plan;
const web = 'httpdocs/diary';
const guards = ['httpdocs/.htaccess', root + '/.htaccess'];
const webGuard = web + '/.htaccess';
const shellQuote = value => "'" + value.replaceAll("'", "'\\''") + "'";

// Keep the SSH command fixed. Paths and script arguments are quoted positional
// parameters, and only local deployment scripts are sent on stdin.
function runRemote(client,step,script,args=[]) {
  const marker = randomUUID();
  const input = [
    "printf '%s\\n' '"+marker+"-start'",
    'set -eu',
    'cd '+shellQuote(base)+" || { echo 'DEPLOYMENT_PATH fehlt oder ist nicht zugänglich.' >&2; exit 1; }",
    "printf '%s\\n' '"+marker+"-cwd'",
    'set -- '+args.map(shellQuote).join(' '),
    script,
    "printf '%s\\n' '"+marker+"-done'",
    ''
  ].join('\n');
  const result = spawnSync('ssh',[...client,'-T',host,'sh -s'],{input,encoding:'utf8'});
  if (result.error && result.error.code!=='EPIPE') throw Error(step+' – '+result.error.message);
  const lines = (result.stdout ?? '').split(/\r?\n/);
  const seen = phase => lines.includes(marker+'-'+phase);
  for (const line of lines) if (line && !line.startsWith(marker)) console.log(line);
  if (result.stderr) process.stderr.write(result.stderr);
  if (!result.error && result.status===0 && seen('start') && seen('cwd') && seen('done')) return;
  const reason = result.error?.code ?? result.signal ?? 'Exit-Code '+result.status;
  let detail = result.stderr?.trim() ? '' : 'Das Skript hat den Abschluss nicht bestätigt.';
  if (!seen('start')) {
    // Diagnostic only. Never repeat a potentially mutating operation.
    const probe = spawnSync('ssh',[...client,'-T',host,'echo diary-ssh-ok'],
      {encoding:'utf8',stdio:['ignore','pipe','inherit'],timeout:10000});
    detail = probe.status===0 && probe.stdout?.split(/\r?\n/).includes('diary-ssh-ok')
      ? 'Ein einfacher SSH-Befehl funktioniert. Der Start von sh -s über die Standardeingabe wurde nicht bestätigt.'
      : 'Keine Startbestätigung. Auch ein einfacher SSH-Befehl scheitert. SSH-Shell-Zugang und Konto beim Hoster prüfen.';
  } else if (!seen('cwd')) {
    detail = 'Die Shell ist gestartet. Wechsel nach DEPLOYMENT_PATH fehlgeschlagen.';
  } else if (seen('done')) {
    detail = 'Das Skript lief bis zum Ende, SSH meldete danach einen Fehler.';
  }
  throw Error((step+' fehlgeschlagen (ssh, '+reason+'). '+detail).trim());
}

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
  let failed = false;
  try {
    remote('Prüfdateien anlegen',`set -C
for file in ${paths}; do printf '%s' diary-test > "$file"; chmod 644 "$file"; done`);
    let pending = check(urls);
    if (pending.length && basicUser) {
      // One curl invocation shares its own hidden password prompt across both URLs.
      for (let attempt = 1; pending.length && attempt <= 3; attempt++) {
        pending = check(pending, ['--user',basicUser]);
        if (pending.length && attempt < 3) console.error('Basic Auth abgewiesen. Bitte erneut eingeben.');
      }
    }
    if (pending.length) throw Error('Basic Auth verdeckt die Apache-Prüfung. HTTP_BASIC_AUTH_USERNAME und Passwort prüfen.');
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    try { remote('Prüfdateien entfernen','rm -f ' + paths); }
    catch (error) {
      if (!failed) throw error;
      console.warn(error.message);
    }
  }
  console.log('Apache-Sperrtest bestanden (zweimal HTTP 403).');
}

let stage;
const webPrefix = web + '/';
try {
  const dest = host + ':' + base + '/';
  const {output,files} = checkOnly ? {} : build(plan);
  console.log((preview ? 'Vorschau für ' : checkOnly ? 'Zielprüfung für ' : 'Deployment nach ') + dest);
  console.log('Privater App-Ordner: ' + root);
  if (preview) {
    for (const file of files) console.log(file);
    console.log(`Beim Deployment werden zusätzliche Einträge unter ${webPrefix} entfernt.`);
    console.log('Nur lokale Vorschau. Keine Verbindung, keine Datenübernahme.');
  } else {
    withSession(host, client => {
      console.log('Lokaler SSH-Prozess bereit. Starte Zielprüfung auf dem Server …');
      const remote = (step,script,args) => runRemote(client,step,script,args);
      const runRemoteScript = (step,file,args) => remote(step,
        readFileSync(new URL('../scripts/' + file,import.meta.url),'utf8'),args);
      runRemoteScript('Zielprüfung','check-deploy-target.sh',[plan.name,'--check-only']);
      if (checkOnly) return;
      stage = mkdtempSync(join(tmpdir(),'diary-upload-'));
      remote('App-Ordner anlegen',`mkdir -p ${root} ${web}`);
      function installGuard(file) {
        const tmp = file + '.' + randomUUID();
        try {
          run(file+' übertragen','scp',[...client,join(output,file),dest + tmp]);
          remote(file+' aktivieren',`mv -f '${tmp}' '${file}'`);
        } catch (error) {
          try { remote('Temporäre Sperrdatei entfernen',`rm -f -- '${tmp}'`); }
          catch { console.warn('Temporäre Sperrdatei konnte nicht entfernt werden: ' + tmp); }
          throw error;
        }
      }
      // Install both private guards before sending any application files.
      for (const file of guards) installGuard(file);
      if (plan.inside) verifyProtection(remote);
      runRemoteScript('Datenverzeichnis vorbereiten','check-deploy-target.sh',[plan.name]);
      for (const file of files) {
        if (guards.includes(file) || file === webGuard) continue;
        const path = join(stage,file);
        mkdirSync(dirname(path),{recursive:true});
        copyFileSync(join(output,file),path);
      }
      if (!plan.inside) run('Privaten App-Ordner übertragen','scp',[...client,'-r',join(stage,root),dest]);
      run('Webroot übertragen','scp',[...client,'-r',join(stage,'httpdocs'),dest]);
      // Apply the frontend rules last, after the new entry point has arrived.
      installGuard(webGuard);
      const webFiles = files.filter(path => path.startsWith(webPrefix)).map(path => path.slice(webPrefix.length));
      runRemoteScript('Frontend abgleichen','mirror-web.sh',webFiles);
    });
    console.log(checkOnly ? 'Zielprüfung bestanden. Keine Änderungen am Server.' : 'Übertragung abgeschlossen.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (stage) rmSync(stage,{recursive:true,force:true});
}
