import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

test('pre-commit formats staged content without adding unrelated edits', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'diary-format-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { PATH: process.env.PATH, HOME: cwd, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: 'pipe' });
  const write = (path, text) => writeFileSync(join(cwd, path), text);
  const read = (path) => readFileSync(join(cwd, path), 'utf8');

  const prepare = () => execFileSync('npm', ['run', 'prepare'], { cwd, env, stdio: 'pipe' });
  copyFileSync('package.json', join(cwd, 'package.json'));
  prepare(); // The offline dependency check runs outside a Git checkout.
  git('init', '-q');
  symlinkSync(resolve('.githooks'), join(cwd, '.githooks'));
  prepare();
  assert.equal(git('config', '--local', '--get', 'core.hooksPath').trim(), '.githooks');
  for (const dir of ['bin', 'src', 'examples', 'tests', 'public']) mkdirSync(join(cwd, dir));
  for (const dir of ['node_modules', 'scripts', 'vendor'])
    symlinkSync(resolve(dir), join(cwd, dir));
  for (const path of [
    '.gitignore',
    '.prettierignore',
    '.prettierrc.json',
    '.php-cs-fixer.dist.php',
    'bin/format-staged.mjs',
  ]) {
    copyFileSync(path, join(cwd, path));
  }
  write('example.tsx', 'const el=<input value={text}/>;');
  write('with space.ts', 'const x=1');
  write('package-lock.json', '{}');
  write('bin/console', '#!/usr/bin/env php\n<?php\n$x=1;');
  write('src/with space.php', '<?php\n$value=1;');
  git(
    'add',
    'example.tsx',
    'with space.ts',
    'package-lock.json',
    'bin/console',
    'src/with space.php',
  );
  git('update-index', '--chmod=+x', 'bin/console');
  write('with space.ts', 'const x=2');
  write('src/with space.php', '<?php\n$value=2;');
  git(
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '--no-gpg-sign',
    '-qm',
    'Test',
  );

  assert.equal(git('show', 'HEAD:example.tsx'), 'const el = <input value={text} />;\n');
  assert.equal(read('example.tsx'), git('show', 'HEAD:example.tsx'));
  assert.equal(git('show', 'HEAD:with space.ts'), 'const x = 1;\n');
  assert.equal(read('with space.ts'), 'const x=2');
  assert.equal(git('show', 'HEAD:package-lock.json'), '{}');
  assert.equal(git('show', 'HEAD:src/with space.php'), '<?php\n\n$value = 1;\n');
  assert.equal(read('src/with space.php'), '<?php\n$value=2;');
  assert.equal(read('bin/console'), '#!/usr/bin/env php\n<?php\n\n$x = 1;\n');
  assert.equal(git('show', 'HEAD:bin/console'), read('bin/console'));
  assert.match(git('ls-tree', 'HEAD', 'bin/console'), /^100755 /);

  write('src/invalid.php', '<?php\n$value=;');
  git('add', 'with space.ts', 'src/invalid.php');
  const invalidPhp = git('write-tree');
  assert.throws(() => git('hook', 'run', 'pre-commit'), /invalid\.php/);
  assert.equal(git('write-tree'), invalidPhp);
  assert.equal(read('with space.ts'), 'const x=2');
  git('rm', '--cached', 'src/invalid.php');

  write('invalid.ts', 'const =');
  git('add', 'with space.ts', 'invalid.ts');
  const before = git('write-tree');
  assert.throws(() => git('hook', 'run', 'pre-commit'), /Prettier: invalid\.ts:/);
  assert.equal(git('write-tree'), before);
  assert.equal(read('with space.ts'), 'const x=2');

  git('config', 'core.hooksPath', 'custom-hooks');
  prepare();
  assert.equal(git('config', '--get', 'core.hooksPath').trim(), 'custom-hooks');
});
