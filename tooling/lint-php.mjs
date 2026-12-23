import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

function lint(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) lint(path);
    else if (entry.isFile() && path.endsWith('.php')) {
      const result = spawnSync('php', ['-l', path], { stdio: 'inherit' });
      if (result.error) throw result.error;
      if (result.status !== 0) process.exitCode = 1;
    }
  }
}

for (const directory of ['src', 'public', 'bin', 'scripts', 'examples']) lint(directory);
