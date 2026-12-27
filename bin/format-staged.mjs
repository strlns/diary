import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import * as prettier from 'prettier';

function git(args, input) {
  return execFileSync('git', args, { input, encoding: 'utf8' });
}

// PHP-CS-Fixer edits files in place. Only give it temporary copies of the staged blobs.
function formatPhp(files) {
  const dir = mkdtempSync(join(tmpdir(), 'diary-format-'));
  try {
    const paths = files.map(({ path, source }) => {
      const copy = join(dir, path);
      mkdirSync(dirname(copy), { recursive: true });
      writeFileSync(copy, source);
      return copy;
    });
    // "fix" can skip invalid PHP with exit code 0. "check" rejects it.
    for (const action of ['fix', 'check']) {
      execFileSync(
        'sh',
        ['scripts/php-cs-fixer.sh', action, '--show-progress=none', '--', ...paths],
        {
          stdio: 'pipe',
        },
      );
    }
    return files.map((file, i) => ({ ...file, formatted: readFileSync(paths[i], 'utf8') }));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Read the staged blobs, including when Git uses a temporary index for a commit.
const changes = git([
  'diff',
  '--cached',
  '--raw',
  '--no-abbrev',
  '--no-renames',
  '--diff-filter=AMT',
  '-z',
]).split('\0');
const edits = [];
const php = [];
for (let i = 0; i < changes.length - 1; i += 2) {
  const [, mode, , id] = changes[i].split(' ');
  const path = changes[i + 1];
  if (!mode.startsWith('100')) continue;
  const info = await prettier.getFileInfo(path, { ignorePath: ['.gitignore', '.prettierignore'] });
  if (info.ignored) continue;
  if (path.endsWith('.php') || path === 'bin/console') {
    php.push({ mode, path, source: git(['cat-file', 'blob', id]) });
    continue;
  }
  if (!info.inferredParser) continue;
  const source = git(['cat-file', 'blob', id]);
  try {
    const formatted = await prettier.format(source, {
      ...(await prettier.resolveConfig(path)),
      filepath: path,
    });
    if (source !== formatted) edits.push({ mode, path, source, formatted });
  } catch (error) {
    console.error(`Prettier: ${path}: ${error.message}`);
    process.exit(1);
  }
}

if (php.length) {
  try {
    for (const file of formatPhp(php)) {
      if (file.source !== file.formatted) edits.push(file);
    }
  } catch (error) {
    console.error(
      'PHP-CS-Fixer:',
      error.stdout?.toString() || '',
      error.stderr?.toString() || error.message,
    );
    process.exit(1);
  }
}

if (edits.length) {
  // Update the index once, only after every file parsed successfully.
  const entries = edits.map(({ mode, path, formatted }) => {
    const id = git(['hash-object', '-w', '--stdin'], formatted).trim();
    return `${mode} ${id}\t${path}\0`;
  });
  git(['update-index', '-z', '--index-info'], entries.join(''));
  for (const { path, source, formatted } of edits) {
    if (
      lstatSync(path, { throwIfNoEntry: false })?.isFile() &&
      readFileSync(path, 'utf8') === source
    ) {
      writeFileSync(path, formatted);
    } else {
      console.log(`${path} nur im Git-Index formatiert.`);
    }
  }
}
