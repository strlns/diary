#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, mkdtempSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { withSession } from './ssh-session.mjs';
import { build } from './build.mjs';
import { deployment, privateRoot as root } from './deploy-config.mjs';

const args = process.argv.slice(2);
const preview = args.includes('--dry-run');
const checkOnly = args.includes('--check-target');
const initialize = args.includes('--initialize');
if (
  new Set(args).size !== args.length ||
  args.some((arg) => !['--dry-run', '--check-target', '--initialize'].includes(arg)) ||
  (preview && (checkOnly || initialize))
) {
  console.error(
    'Nutzung: composer deploy [-- --dry-run|--check-target [--initialize]|--initialize]',
  );
  process.exit(2);
}
function run(step, command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw Error(step + ' – ' + result.error.message);
  if (result.status !== 0) {
    const reason = result.signal ?? 'Exit-Code ' + result.status;
    throw Error(step + ' fehlgeschlagen (' + command + ', ' + reason + ').');
  }
}

const { host, base } = deployment(preview);
const web = 'httpdocs/diary';
const webGuard = web + '/.htaccess';
const shellQuote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";

// Keep the SSH command fixed. Paths and script arguments are quoted positional
// parameters, and only local deployment scripts are sent on stdin.
function runRemote(client, step, script, args = []) {
  const marker = randomUUID();
  const input = [
    "printf '%s\\n' '" + marker + "-start'",
    'set -eu',
    'cd ' +
      shellQuote(base) +
      " || { echo 'DEPLOYMENT_PATH fehlt oder ist nicht zugänglich.' >&2; exit 1; }",
    "printf '%s\\n' '" + marker + "-cwd'",
    'set -- ' + args.map(shellQuote).join(' '),
    script,
    "printf '%s\\n' '" + marker + "-done'",
    '',
  ].join('\n');
  const result = spawnSync('ssh', [...client, '-T', host, 'sh -s'], { input, encoding: 'utf8' });
  if (result.error && result.error.code !== 'EPIPE')
    throw Error(step + ' – ' + result.error.message);
  const lines = (result.stdout ?? '').split(/\r?\n/);
  const seen = (phase) => lines.includes(marker + '-' + phase);
  for (const line of lines) if (line && !line.startsWith(marker)) console.log(line);
  if (result.stderr) process.stderr.write(result.stderr);
  if (!result.error && result.status === 0 && seen('start') && seen('cwd') && seen('done')) return;
  const reason = result.error?.code ?? result.signal ?? 'Exit-Code ' + result.status;
  let detail = result.stderr?.trim() ? '' : 'Das Skript hat den Abschluss nicht bestätigt.';
  if (!seen('start')) {
    // Diagnostic only. Never repeat a potentially mutating operation.
    const probe = spawnSync('ssh', [...client, '-T', host, 'echo diary-ssh-ok'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
      timeout: 10000,
    });
    detail =
      probe.status === 0 && probe.stdout?.split(/\r?\n/).includes('diary-ssh-ok')
        ? 'Ein einfacher SSH-Befehl funktioniert. Der Start von sh -s über die Standardeingabe wurde nicht bestätigt.'
        : 'Keine Startbestätigung. Auch ein einfacher SSH-Befehl scheitert. SSH-Shell-Zugang und Konto beim Hoster prüfen.';
  } else if (!seen('cwd')) {
    detail = 'Die Shell ist gestartet. Wechsel nach DEPLOYMENT_PATH fehlgeschlagen.';
  } else if (seen('done')) {
    detail = 'Das Skript lief bis zum Ende, SSH meldete danach einen Fehler.';
  }
  throw Error((step + ' fehlgeschlagen (ssh, ' + reason + '). ' + detail).trim());
}

let stage;
const webPrefix = web + '/';
try {
  const dest = host + ':' + base + '/';
  const { output, files } = checkOnly ? {} : build();
  console.log(
    (preview ? 'Vorschau für ' : checkOnly ? 'Zielprüfung für ' : 'Deployment nach ') + dest,
  );
  console.log('Privater App-Ordner: ' + root);
  if (preview) {
    for (const file of files) console.log(file);
    console.log(`Beim Deployment werden zusätzliche Einträge unter ${webPrefix} entfernt.`);
    console.log('Nur lokale Vorschau. Keine Verbindung, keine Datenübernahme.');
  } else {
    withSession(host, (client) => {
      console.log('Lokaler SSH-Prozess bereit. Starte Zielprüfung auf dem Server …');
      const remote = (step, script, args) => runRemote(client, step, script, args);
      const runRemoteScript = (step, file, args) =>
        remote(step, readFileSync(new URL('../scripts/' + file, import.meta.url), 'utf8'), args);
      runRemoteScript('Zielprüfung', 'check-deploy-target.sh', [
        '--check-only',
        ...(initialize ? ['--initialize'] : []),
      ]);
      if (checkOnly) return;
      stage = mkdtempSync(join(tmpdir(), 'diary-upload-'));
      remote('App-Ordner anlegen', `mkdir -p ${root} ${web}`);
      function installGuard(file) {
        const tmp = file + '.' + randomUUID();
        try {
          run(file + ' übertragen', 'scp', [...client, join(output, file), dest + tmp]);
          remote(file + ' aktivieren', `mv -f '${tmp}' '${file}'`);
        } catch (error) {
          try {
            remote('Temporäre Sperrdatei entfernen', `rm -f -- '${tmp}'`);
          } catch {
            console.warn('Temporäre Sperrdatei konnte nicht entfernt werden: ' + tmp);
          }
          throw error;
        }
      }
      runRemoteScript(
        'Datenverzeichnis vorbereiten',
        'check-deploy-target.sh',
        initialize ? ['--initialize'] : [],
      );
      for (const file of files) {
        if (file === webGuard) continue;
        const path = join(stage, file);
        mkdirSync(dirname(path), { recursive: true });
        copyFileSync(join(output, file), path);
      }
      run('Privaten App-Ordner übertragen', 'scp', [...client, '-r', join(stage, root), dest]);
      runRemoteScript('Alte Composer-Hilfsdateien entfernen', 'trim-vendor.sh', ['--upgrade']);
      run('Webroot übertragen', 'scp', [...client, '-r', join(stage, 'httpdocs'), dest]);
      // Apply the frontend rules last, after the new entry point has arrived.
      installGuard(webGuard);
      const webFiles = files
        .filter((path) => path.startsWith(webPrefix))
        .map((path) => path.slice(webPrefix.length));
      runRemoteScript(
        'Dateien abgleichen und Deployment abschließen',
        'finish-deploy.sh',
        webFiles,
      );
    });
    console.log(
      checkOnly
        ? 'Zielprüfung bestanden. Keine Änderungen am Server.'
        : 'Übertragung abgeschlossen.',
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (stage) rmSync(stage, { recursive: true, force: true });
}
