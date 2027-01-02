#!/usr/bin/env node
import { privateRoot, settings } from './deploy-config.mjs';
import { execFileSync } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  cpSync,
  lstatSync,
  mkdtempSync,
  symlinkSync,
  mkdirSync,
  readdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist/apache');

// Only the two validated durations may cross from the local environment into the package.
export function timeouts(get = settings()) {
  const values = JSON.parse(
    execFileSync(
      'php',
      [
        '-r',
        'echo json_encode(require $argv[1], JSON_THROW_ON_ERROR);',
        join(root, 'src/timeouts.php'),
      ],
      { encoding: 'utf8' },
    ),
  );
  for (const key of Object.keys(values)) {
    const value = get(key) ?? String(values[key]);
    if (!/^[1-9]\d{0,6}$/.test(value) || Number(value) > 2592000)
      throw Error(key + ' muss zwischen 1 und 2592000 Sekunden liegen.');
    values[key] = Number(value);
  }
  return values;
}

function writeTimeouts(home, web, values) {
  const entries = Object.entries(values);
  // CLI maintenance and FPM without mod_env use the same release settings.
  writeFileSync(
    join(home, 'src/timeouts.php'),
    [
      '<?php',
      'declare(strict_types=1);',
      'return [',
      ...entries.map(([key, seconds]) => `    '${key}' => ${seconds},`),
      '];',
      '',
    ].join('\n'),
  );
  appendFileSync(
    join(web, '.htaccess'),
    [
      '',
      '<IfModule mod_env.c>',
      ...entries.map(([key, seconds]) => `    SetEnv ${key} ${seconds}`),
      '</IfModule>',
      '',
    ].join('\n'),
  );
}

// The returned file list is also the deployment allowlist.
export function assemble(target, composerDir, get = settings()) {
  const durations = timeouts(get);
  const filesBuilt = [];
  const home = join(target, privateRoot);
  const web = join(target, 'httpdocs/diary');
  // Drop the former generated Composer directory from a reused local package.
  rmSync(join(home, 'php-vendor'), { recursive: true, force: true });
  const assets = join(web, 'assets');
  const copy = (src, dest) => {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(resolve(root, src), dest);
    filesBuilt.push(relative(target, dest));
  };
  function files(src, dest, pattern) {
    const names = new Set();
    for (const entry of readdirSync(resolve(root, src), { withFileTypes: true })) {
      if (!entry.isFile() || !pattern.test(entry.name)) continue;
      names.add(entry.name);
      copy(join(src, entry.name), join(dest, entry.name));
    }
    return names;
  }
  function composerFiles(src, dest) {
    for (const entry of readdirSync(resolve(root, src), { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === '.DS_Store') continue;
      const source = join(src, entry.name);
      const target = join(dest, entry.name);
      if (entry.isDirectory()) composerFiles(source, target);
      else if (!entry.isFile())
        throw Error('Unerwarteter Eintrag in den PHP-Abhängigkeiten: ' + source);
      else if (
        !/\.(md|markdown)$/i.test(entry.name) ||
        /^(licen[cs]e|copying|notice)([._-]|$)/i.test(entry.name)
      )
        copy(source, target);
    }
  }
  if (!lstatSync(resolve(root, composerDir, 'autoload.php'), { throwIfNoEntry: false })?.isFile()) {
    throw Error('Composer-Autoloader fehlt. Composer-Build ausführen.');
  }
  function phpFiles(src, dest) {
    for (const entry of readdirSync(resolve(root, src), { withFileTypes: true })) {
      if (entry.isDirectory()) phpFiles(join(src, entry.name), join(dest, entry.name));
      else if (entry.isFile() && entry.name.endsWith('.php'))
        copy(join(src, entry.name), join(dest, entry.name));
    }
  }
  phpFiles('src', join(home, 'src'));
  files('bin', join(home, 'bin'), /^(?:console|.*\.php)$/);
  files('templates', join(home, 'templates'), /\.(html|js|png|webmanifest)$/);
  rmSync(join(home, 'vendor'), { recursive: true, force: true });
  composerFiles(composerDir, join(home, 'vendor'));
  for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) copy(name, join(home, name));
  // Remove obsolete files from a reused build directory.
  for (const name of ['diary-source.zip', 'DEPLOYMENT.md', 'examples/config.example.php']) {
    const obsolete = join(home, name);
    if (lstatSync(obsolete, { throwIfNoEntry: false })?.isFile()) unlinkSync(obsolete);
  }
  files('public', web, /^(index\.php|\.htaccess|favicon\.svg)$/);
  const oldRouter = join(web, 'router.php');
  if (lstatSync(oldRouter, { throwIfNoEntry: false })?.isFile()) unlinkSync(oldRouter);
  const current = files('public/assets', assets, /\.(wasm|woff2|webp|css|js)$/);
  if (!current.has('app.js') || !current.has('app.css')) throw Error('Vite-Build fehlt.');
  // Retire only old generated, content-hashed assets.
  for (const name of readdirSync(assets)) {
    if (
      !current.has(name) &&
      /^[\w-]+-[\w-]{8}\.(webp|wasm|woff2|js)$/.test(name) &&
      lstatSync(join(assets, name)).isFile()
    )
      unlinkSync(join(assets, name));
  }
  writeTimeouts(home, web, durations);
  const release = join(home, 'release.json');
  const metadata = execFileSync(
    'php',
    [
      '-r',
      'require $argv[1]; echo json_encode(Diary\\Release::metadata(), JSON_THROW_ON_ERROR);',
      join(home, 'src/bootstrap.php'),
    ],
    { encoding: 'utf8' },
  );
  writeFileSync(release, metadata);
  filesBuilt.push(relative(target, release));
  return filesBuilt;
}
export function build() {
  const stage = mkdtempSync(join(tmpdir(), 'diary-composer-'));
  let files;
  try {
    for (const name of ['composer.json', 'composer.lock'])
      copyFileSync(join(root, name), join(stage, name));
    cpSync(join(root, 'src'), join(stage, 'src'), { recursive: true });
    symlinkSync(join(root, 'php-packages'), join(stage, 'php-packages'), 'dir');
    execFileSync(
      'composer',
      [
        'install',
        '--no-dev',
        '--prefer-dist',
        '--optimize-autoloader',
        '--no-interaction',
        '--no-plugins',
        '--no-scripts',
      ],
      { cwd: stage, stdio: 'inherit' },
    );
    execFileSync('sh', [join(root, 'scripts/trim-vendor.sh'), '--build'], {
      cwd: stage,
      stdio: 'inherit',
    });
    for (const [tool, ...args] of [
      ['tsc', '--noEmit'],
      ['vite', 'build'],
    ]) {
      execFileSync(join(root, 'node_modules/.bin', tool), args, { cwd: root, stdio: 'inherit' });
    }
    files = assemble(output, join(stage, 'vendor'));
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  console.log('Apache-Build in ' + relative(root, output) + '/');
  return { output, files };
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build();
