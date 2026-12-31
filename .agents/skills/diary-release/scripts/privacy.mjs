import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
}

function check() {
  const local = parseEnv(readFileSync('.env', 'utf8'));
  const domain = new URL(local.DEPLOYMENT_URL).hostname.toLowerCase();
  if (!domain) throw Error();
  const email = git('config', 'user.email').trim().toLowerCase();
  const hits = new Set();
  function inspect(where, value) {
    const lower = value.toLowerCase();
    if (lower.includes(domain)) hits.add(where + ' · Deployment-Domain');
    if (email && lower.includes(email)) hits.add(where + ' · eigene E-Mail');
    if (
      /(?:\/(?:Users|home)\/[^/\s"'`<>]+\/|[a-z]:[\\/]Users[\\/]|\/(?:private\/)?var\/folders\/)/i.test(
        value,
      )
    )
      hits.add(where + ' · lokaler Pfad');
    if (/-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/.test(value))
      hits.add(where + ' · privater Schlüssel');
  }

  const [base] = process.argv.slice(2);
  const revisions = base
    ? git('rev-list', '--reverse', '--end-of-options', base + '..HEAD')
        .trim()
        .split('\n')
        .filter(Boolean)
    : [null];
  for (const rev of revisions) {
    const label = rev ? rev.slice(0, 10) : 'Index';
    if (rev) inspect(label + ' Nachricht', git('log', '-1', '--format=%B', rev));
    const refs = rev ? [rev + '^1', rev] : ['--cached'];
    const diff = (...options) =>
      git('diff', '--no-ext-diff', '--no-textconv', '--no-renames', ...options, ...refs, '--');
    for (const path of diff('--name-only', '-z', '--diff-filter=AMT').split('\0').filter(Boolean)) {
      inspect(label + ' Dateiname', path);
      if (
        /(^|\/)(?:\.env(?:\..*)?|config\.php|[^/]+\.(?:sqlite(?:[.-].*)?|diary|pem|key))$/i.test(
          path,
        ) &&
        !path.endsWith('.env.example')
      )
        hits.add(label + ' · private Datei');
    }
    let file = 0;
    let line = 0;
    for (const row of diff('--unified=0', '--no-color').split('\n')) {
      if (row.startsWith('diff --git ')) {
        file++;
        line = 0;
      } else if (row.startsWith('@@ ')) {
        line = Number(row.match(/^@@ -\S+ \+(\d+)/)[1]);
      } else if (line && row.startsWith('+')) {
        inspect(label + ' Diff-Datei ' + file + ' Zeile ' + line++, row.slice(1));
      }
    }
  }
  if (hits.size) {
    for (const hit of hits) console.error(hit);
    process.exitCode = 1;
  } else console.log('Datenschutzcheck ohne Treffer (' + revisions.length + ').');
}

try {
  check();
} catch {
  console.error(
    'Datenschutzcheck unvollständig. Projektstamm, .env, Git-E-Mail und Basisrevision prüfen.',
  );
  process.exitCode = 2;
}
