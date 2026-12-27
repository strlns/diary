#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  constants,
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const noticesFile = 'THIRD_PARTY_NOTICES.md';
const startNotice = '<!-- npm licenses: start -->';
const endNotice = '<!-- npm licenses: end -->';
const namePattern = /^(?:@[a-z0-9._-]+\/)?[a-z0-9][a-z0-9._-]*$/;
const exactVersion = /^\d+\.\d+\.\d+(?:-[0-9a-z.-]+)?(?:\+[0-9a-z.-]+)?$/i;
const localArchive =
  /^file:(npm-packages\/(?:@[a-z0-9._-]+\/)?[a-z0-9][a-z0-9._-]*\/[a-z0-9._+-]+\.tgz)$/i;
const licenseFile = /^[^/]+\/(?:licen[cs]e|copying|notice|copyright)(?:[._ -][^/]*)?$/i;
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const root = fileURLToPath(new URL('../', import.meta.url));

const read = (dir, name) => readFileSync(join(dir, name), 'utf8');
const readJson = (dir, name) => JSON.parse(read(dir, name));
const json = (value) => JSON.stringify(value, null, 2) + '\n';

function runNpm(dir, args, capture = false) {
  return execFileSync(npm, args, {
    cwd: dir,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
}

function packages(lock) {
  return Object.entries(lock.packages).filter(([location]) => location !== '');
}

function assertArchive(dir, path, integrity) {
  const match = /^(sha512|sha384|sha256|sha1)-([a-z0-9+/]+={0,2})$/i.exec(integrity ?? '');
  const file = join(dir, path);
  if (
    !match ||
    !lstatSync(file).isFile() ||
    createHash(match[1]).update(readFileSync(file)).digest('base64') !== match[2]
  ) {
    throw Error('Archiv fehlt oder die Prüfsumme stimmt nicht: ' + path);
  }
  return file;
}

function archivePaths(dir, lock) {
  const archives = new Map();
  for (const [location, pkg] of packages(lock)) {
    const path = localArchive.exec(pkg.resolved ?? '')?.[1];
    if (!path) throw Error('Kein lokales Archiv für ' + location);
    if (!archives.has(path)) assertArchive(dir, path, pkg.integrity);
    else if (archives.get(path) !== pkg.integrity)
      throw Error('Widersprüchliche Prüfsummen für ' + path);
    archives.set(path, pkg.integrity);
  }
  return archives;
}

function npmPackage(location, pkg) {
  const name = pkg.name ?? location.split('node_modules/').at(-1);
  if (!namePattern.test(name) || !exactVersion.test(pkg.version)) {
    throw Error('Unerwartetes npm-Paket: ' + location);
  }
  return { name, version: pkg.version };
}

export function npmNotices(dir, lock) {
  const seen = new Set();
  const licenses = new Map();
  for (const [location, pkg] of packages(lock)) {
    if (pkg.dev || seen.has(pkg.resolved)) continue;
    seen.add(pkg.resolved);
    const { name, version } = npmPackage(location, pkg);
    const file = join(dir, localArchive.exec(pkg.resolved)[1]);
    const members = execFileSync('tar', ['-tf', file], { encoding: 'utf8' })
      .split('\n')
      .filter((path) => licenseFile.test(path))
      .sort();
    if (!members.length) throw Error('Keine Lizenzdatei im Archiv für ' + name + '@' + version);
    for (const path of members) {
      const license = execFileSync('tar', ['-xOf', file, '--', path], { encoding: 'utf8' })
        .replace(/[ \t\r]+$/gm, '')
        .trim();
      if (!license) throw Error('Leere Lizenzdatei: ' + name + '/' + path);
      if (!licenses.has(license)) licenses.set(license, new Set());
      licenses.get(license).add(name + '@' + version);
    }
  }
  const lines = [
    startNotice,
    '## npm-Produktionsabhängigkeiten',
    '',
    'Diese Hinweise stammen aus den lokalen npm-Archiven der Produktionsabhängigkeiten. Gleiche Lizenztexte sind zusammengefasst.',
    '',
  ];
  const entries = Array.from(licenses, ([text, names]) => ({
    text,
    title: Array.from(names).sort().join(', '),
  }));
  entries.sort((a, b) =>
    a.title < b.title ? -1 : a.title > b.title ? 1 : a.text < b.text ? -1 : 1,
  );
  for (const { text, title } of entries) {
    const fence = '`'.repeat(
      Math.max(3, ...Array.from(text.matchAll(/`+/g), (match) => match[0].length + 1)),
    );
    lines.push('### ' + title, '', fence + 'text', text, fence, '');
  }
  return [...lines, endNotice].join('\n');
}

export function replaceNpmNotices(text, generated) {
  const start = text.indexOf(startNotice);
  const end = text.indexOf(endNotice);
  if (
    start < 0 ||
    end < start ||
    text.lastIndexOf(startNotice) !== start ||
    text.lastIndexOf(endNotice) !== end
  ) {
    throw Error('Der Abschnitt für npm-Lizenzhinweise fehlt oder ist nicht eindeutig.');
  }
  return text.slice(0, start) + generated + text.slice(end + endNotice.length);
}

function changeVersions(manifest, specs) {
  const seen = new Set();
  for (const spec of specs) {
    const cut = spec.lastIndexOf('@');
    const name = spec.slice(0, cut);
    const version = spec.slice(cut + 1);
    if (cut < 1 || !namePattern.test(name) || !exactVersion.test(version) || seen.has(name)) {
      throw Error('Erwartet wird eine eindeutige Paketangabe mit exakter Version: ' + spec);
    }
    const group = Object.hasOwn(manifest.dependencies ?? {}, name)
      ? manifest.dependencies
      : manifest.devDependencies;
    if (!Object.hasOwn(group ?? {}, name)) throw Error('Keine direkte Abhängigkeit: ' + name);
    group[name] = version;
    seen.add(name);
  }
}

function vendorNewArchives(stage, lock) {
  const download = join(stage, 'download');
  mkdirSync(download);
  const mirrored = new Map();
  for (const [location, pkg] of packages(lock)) {
    if (localArchive.test(pkg.resolved ?? '')) continue;
    const { name, version } = npmPackage(location, pkg);
    const url = new URL(pkg.resolved);
    if (url.protocol !== 'https:' || url.username || url.password) {
      throw Error('Nur HTTPS-Archive ohne Zugangsdaten unterstützt: ' + location);
    }
    const path = 'npm-packages/' + name + '/' + name.split('/').at(-1) + '-' + version + '.tgz';
    if (!mirrored.has(path)) {
      const filename = JSON.parse(
        runNpm(
          stage,
          ['pack', url.href, '--ignore-scripts', '--json', '--pack-destination', download],
          true,
        ),
      )[0]?.filename;
      if (!filename || !/^[a-z0-9._+-]+\.tgz$/i.test(filename))
        throw Error('Unerwarteter Archivname: ' + location);
      const downloaded = assertArchive(download, filename, pkg.integrity);
      mkdirSync(dirname(join(stage, path)), { recursive: true });
      copyFileSync(downloaded, join(stage, path), constants.COPYFILE_EXCL);
      unlinkSync(downloaded);
      mirrored.set(path, pkg.integrity);
    } else if (mirrored.get(path) !== pkg.integrity)
      throw Error('Widersprüchliche Prüfsummen für ' + path);
    pkg.resolved = 'file:' + path;
  }
}

function publish(dir, stage, originals, before, after) {
  // Archives are added first, so either lockfile can still be installed.
  for (const [path, content] of originals) {
    if (read(dir, path) !== content)
      throw Error('Datei wurde während des Updates geändert: ' + path);
  }
  for (const [path, integrity] of before) {
    assertArchive(dir, path, integrity);
    if (after.has(path) && after.get(path) !== integrity)
      throw Error('Archivinhalt geändert: ' + path);
  }
  const transaction = mkdtempSync(join(dir, '.npm-update-'));
  const replaced = [];
  const added = [];
  try {
    for (const [path, content] of originals) {
      writeFileSync(join(transaction, 'previous-' + path), content);
      copyFileSync(join(stage, path), join(transaction, path));
    }
    for (const path of after.keys()) {
      if (before.has(path)) continue;
      const dest = join(dir, path);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(join(stage, path), dest, constants.COPYFILE_EXCL);
      added.push(dest);
    }
    for (const [path, original] of originals) {
      if (read(transaction, path) === original) continue;
      renameSync(join(transaction, path), join(dir, path));
      replaced.push(path);
    }
  } catch (error) {
    for (const path of replaced.reverse())
      renameSync(join(transaction, 'previous-' + path), join(dir, path));
    for (const file of added) unlinkSync(file);
    throw error;
  } finally {
    rmSync(transaction, { recursive: true, force: true });
  }
  for (const path of before.keys()) {
    if (after.has(path)) continue;
    const file = join(dir, path);
    unlinkSync(file);
    for (
      let parent = dirname(file);
      relative(dir, parent) !== 'npm-packages';
      parent = dirname(parent)
    ) {
      try {
        rmdirSync(parent);
      } catch (error) {
        if (error.code !== 'ENOTEMPTY' && error.code !== 'EEXIST') throw error;
        break;
      }
    }
  }
}

function main(args) {
  const oldLock = readJson(root, 'package-lock.json');
  const before = archivePaths(root, oldLock);
  if (args.length === 1 && args[0] === '--check') {
    const text = read(root, noticesFile);
    if (replaceNpmNotices(text, npmNotices(root, oldLock)) !== text)
      throw Error('npm-Lizenzhinweise sind veraltet.');
    console.log(before.size + ' npm-Archive und Lizenzhinweise geprüft.');
    return;
  }
  const specs = args.filter((arg) => arg !== '--dry-run');
  if (!specs.length) throw Error('Aufruf: npm run deps:update -- [--dry-run] paket@1.2.3 …');
  const manifest = readJson(root, 'package.json');
  changeVersions(manifest, specs);
  const originals = new Map(
    ['package.json', 'package-lock.json', noticesFile].map((path) => [path, read(root, path)]),
  );
  const stage = mkdtempSync(join(tmpdir(), 'diary-npm-update-'));
  const cache = join(stage, 'offline-cache');
  try {
    writeFileSync(join(stage, 'package.json'), json(manifest));
    writeFileSync(join(stage, 'package-lock.json'), originals.get('package-lock.json'));
    for (const path of before.keys()) {
      mkdirSync(dirname(join(stage, path)), { recursive: true });
      copyFileSync(join(root, path), join(stage, path));
    }
    runNpm(stage, [
      'install',
      '--package-lock-only',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
    ]);
    const lock = readJson(stage, 'package-lock.json');
    vendorNewArchives(stage, lock);
    const after = archivePaths(stage, lock);
    writeFileSync(join(stage, 'package-lock.json'), json(lock));
    writeFileSync(
      join(stage, noticesFile),
      replaceNpmNotices(originals.get(noticesFile), npmNotices(stage, lock)),
    );
    runNpm(stage, ['ci', '--offline', '--no-audit', '--no-fund', '--cache', cache]);
    const difference = (first, second) =>
      [...first.keys()].filter((path) => !second.has(path)).length;
    console.log(
      `Offline-Installation geprüft. Archive neu: ${difference(after, before)}, entfallen: ${difference(before, after)}.`,
    );
    if (args.includes('--dry-run')) console.log('Vorschau abgeschlossen.');
    else publish(root, stage, originals, before, after);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(root, 'bin/npm-update.mjs')) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
