import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

test('all npm archives including platform-specific optional packages are available offline', () => {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  for (const [name, pkg] of Object.entries(lock.packages)) {
    if (!name) continue;
    assert.match(pkg.resolved, /^file:npm-packages\/.+\.tgz$/, name);
    const [algorithm, expected] = pkg.integrity.split('-');
    const data = readFileSync(pkg.resolved.slice(5));
    assert.equal(createHash(algorithm).update(data).digest('base64'), expected, name);
  }
});

test('Composer archives match the offline production and development lock', () => {
  const lock = JSON.parse(readFileSync('composer.lock', 'utf8'));
  for (const pkg of [...lock.packages, ...lock['packages-dev']]) {
    assert.equal(pkg.dist.url, `php-packages/${pkg.name}/${pkg.version}.zip`);
    const bytes = readFileSync(pkg.dist.url);
    assert.equal(createHash('sha1').update(bytes).digest('hex'), pkg.dist.shasum, pkg.name);
  }
});

test('npm notices reflect the local production archives', async () => {
  const { npmNotices, replaceNpmNotices } = await import('../bin/npm-update.mjs');
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  const current = readFileSync('THIRD_PARTY_NOTICES.md', 'utf8');
  assert.equal(replaceNpmNotices(current, npmNotices('.', lock)), current);
});
