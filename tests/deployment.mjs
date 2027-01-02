import { execFileSync } from 'node:child_process';
import {
  statSync,
  cpSync,
  renameSync,
  existsSync,
  readFileSync,
  readdirSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  symlinkSync,
  chmodSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import assert from 'node:assert/strict';

import { assemble, timeouts } from '../bin/build.mjs';
import { deployment, privateRoot } from '../bin/deploy-config.mjs';

const output = 'dist/apache';
assert.ok(existsSync(join(output, privateRoot, 'bin/console')));
assert.ok(
  !readdirSync(output, { recursive: true }).some((path) => path.split('/').includes('.env')),
);

const config = (values) => (key) => values[key];
const url = { DEPLOYMENT_URL: 'https://diary.example.org/diary/' };
assert.deepEqual(deployment(false, config(url)), {
  origin: 'https://diary.example.org',
  base: '/diary.example.org',
  host: 'diary.example.org',
});
for (const invalid of [
  { DEPLOYMENT_URL: '' },
  { DEPLOYMENT_URL: 'https://x:y@example.org' },
  { DEPLOYMENT_SSH_HOST: '-Fbad' },
  { DEPLOYMENT_PATH: '/tmp/../other' },
  { DEPLOYMENT_PATH: "/dir';echo bad" },
]) {
  assert.throws(() => deployment(false, config({ ...url, ...invalid })));
}
const durations = { DIARY_VAULT_IDLE_SECONDS: '3456', DIARY_LOGIN_MAX_SECONDS: '543210' };
for (const value of ['0', '2592001', '-1', '1.5', '3600\nSetEnv OTHER 1', '']) {
  assert.throws(
    () => timeouts(config({ DIARY_VAULT_IDLE_SECONDS: value })),
    /DIARY_VAULT_IDLE_SECONDS/,
  );
}
const tmp = mkdtempSync(join(tmpdir(), 'diary-deploy-'));
try {
  verifyPackage(tmp);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

function verifyPackage(tmp) {
  const notice = privateRoot + '/THIRD_PARTY_NOTICES.md';
  function assertOnlyLicenseMarkdown(paths) {
    assert.deepEqual(
      paths.filter((path) => /\.(md|markdown)$/i.test(path)),
      [notice],
    );
  }
  assertOnlyLicenseMarkdown(assemble(tmp, join(output, privateRoot, 'vendor'), config(durations)));
  assertOnlyLicenseMarkdown(readdirSync(tmp, { recursive: true }));
  const home = join(tmp, privateRoot);
  const vendor = join(home, 'vendor');
  for (const name of ['phpstan', 'php-cs-fixer', 'bin']) {
    assert.ok(!existsSync(join(vendor, name)), name);
  }
  assert.ok(existsSync(join(vendor, 'symfony/console/LICENSE')));
  assert.ok(
    !readdirSync(vendor, { recursive: true }).some((name) =>
      /(^|\/)(\.gitignore|\.editorconfig|[^/]+\.exe|patch-type-declarations|extract-tentative-return-types\.php|var-dump-server)$/.test(
        name,
      ),
    ),
  );
  assert.ok(!existsSync(join(tmp, '.env')));
  assert.ok(!existsSync(join(tmp, 'httpdocs/diary-app-data')));
  const root = join(tmp, 'httpdocs');
  assert.ok(!existsSync(join(root, '.htaccess')) && existsSync(join(root, 'diary/.htaccess')));
  assert.ok(!existsSync(join(root, 'diary/src')));
  const apache = readFileSync(join(root, 'diary/.htaccess'), 'utf8');
  for (const [key, value] of Object.entries(durations)) {
    assert.ok(apache.includes('SetEnv ' + key + ' ' + value + '\n'));
  }
  const defaults = JSON.parse(
    execFileSync(
      'php',
      ['-r', 'echo json_encode(require $argv[1]);', join(home, 'src/timeouts.php')],
      { encoding: 'utf8' },
    ),
  );
  assert.deepEqual(defaults, { DIARY_VAULT_IDLE_SECONDS: 3456, DIARY_LOGIN_MAX_SECONDS: 543210 });
  const assets = join(root, 'diary/assets');
  const chunks = readdirSync(assets).filter((name) => name.endsWith('.js') && name !== 'app.js');
  assert.ok(chunks.some((name) => /^milkdown(?:Visual)?-/.test(name)));
  for (const chunk of chunks) {
    assert.doesNotMatch(readFileSync(join(assets, chunk), 'utf8'), /['"]\.\/app\.js['"]/);
  }
  const data = join(home, 'var');
  const checkTarget = (...args) =>
    execFileSync('sh', [join(process.cwd(), 'scripts/check-deploy-target.sh'), ...args], {
      cwd: tmp,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
  const assetLink = join(assets, 'previous.js');
  symlinkSync('app.js', assetLink);
  assert.throws(
    () => checkTarget('--check-only', '--initialize'),
    /Symlink im Upload-Ziel abgelehnt/,
  );
  rmSync(assetLink);
  const sourceLink = join(home, 'src/previous.php');
  symlinkSync('Kernel.php', sourceLink);
  assert.throws(
    () => checkTarget('--check-only', '--initialize'),
    /Symlink im Upload-Ziel abgelehnt/,
  );
  rmSync(sourceLink);
  renameSync(root, root + '.missing');
  assert.throws(() => checkTarget('--check-only'), /httpdocs fehlt.*DEPLOYMENT_PATH/);
  renameSync(root + '.missing', root);
  mkdirSync(join(tmp, 'httpdocs/diary-app-data'));
  assert.throws(checkTarget, /Alter App-Ordner/);
  rmSync(join(tmp, 'httpdocs/diary-app-data'), { recursive: true });
  assert.throws(checkTarget, /Zieldatenbank fehlt/);
  renameSync(join(root, 'diary/index.php'), join(root, 'diary/index.php.pending'));
  assert.match(checkTarget('--check-only'), /Ersteinrichtung/);
  assert.ok(!existsSync(data));
  assert.match(checkTarget(), /Ersteinrichtung/);
  renameSync(join(root, 'diary/index.php.pending'), join(root, 'diary/index.php'));
  assert.equal(statSync(data).mode & 0o777, 0o700);
  const entry = join(root, 'diary/index.php');
  const autoload = join(home, 'vendor/autoload.php');
  assert.ok(existsSync(autoload));
  assert.ok(!existsSync(join(root, 'diary/vendor')));
  assert.ok(!existsSync(join(root, 'diary/router.php')));
  const php = (args, dir = '', input = '') =>
    execFileSync('php', args, {
      env: {
        ...process.env,
        DIARY_DATA_DIR: dir,
        DIARY_VAULT_IDLE_SECONDS: undefined,
        DIARY_LOGIN_MAX_SECONDS: undefined,
      },
      encoding: 'utf8',
      input,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
  const start = (web = root, dir = '', uri = '/diary/', transport = 'on') =>
    php(
      [
        '-r',
        '$_SERVER["REQUEST_METHOD"]="GET"; $_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]=$argv[2]; ' +
          '$_SERVER["HTTPS"]=$argv[4]; $_SERVER["HTTP_X_FORWARDED_PROTO"]="https"; ' +
          'putenv("DIARY_SECURE_COOKIE=".($argv[4]==="proxy"?"1":"0")); require $argv[3];',
        web,
        uri,
        entry,
        transport,
      ],
      dir,
    );
  assert.match(start(root, '', '/diary/api/session', 'off'), /HTTPS erforderlich/);
  assert.ok(!existsSync(join(data, 'sessions')));
  assert.match(start(root, '', '/diary/api/session'), /"user":null.*"csrf":/);
  assert.match(start(root, '', '/diary/api/vault'), /"error"/);
  assert.ok(!existsSync(join(data, 'sessions')));
  assert.ok(!existsSync(join(data, 'server.sqlite')));
  assert.match(start(), /data-vault-idle="3456"/);
  assert.match(start(), /data-release=/);
  assert.match(start(root, '', '/diary/', 'proxy'), /data-release=/);
  assert.equal(start(root, '', '/diary/license'), readFileSync('LICENSE', 'utf8'));
  assert.equal(start(root, '', '/diary/notices'), readFileSync('THIRD_PARTY_NOTICES.md', 'utf8'));
  assert.ok(!readdirSync(home).includes('diary-source.zip'));
  renameSync(autoload, autoload + '.hidden');
  assert.match(start(), /D110/);
  renameSync(autoload + '.hidden', autoload);
  assert.match(start(tmp), /D102/);
  const bootstrap = join(home, 'src/bootstrap.php');
  renameSync(bootstrap, bootstrap + '.hidden');
  const fallback = join(tmp, 'php-errors.log');
  const missing = php([
    '-d',
    'log_errors=1',
    '-d',
    'error_log=' + fallback,
    '-r',
    '$_SERVER["REQUEST_METHOD"]="GET"; $_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2];',
    root,
    entry,
  ]);
  assert.match(missing, /D110/);
  assert.ok(!missing.includes(tmp));
  assert.match(readFileSync(fallback, 'utf8'), /D110.*fehlt/);
  renameSync(bootstrap + '.hidden', bootstrap);
  assert.match(php([join(home, 'bin/console'), 'system:check']), /beschreibbarer Datenordner/);
  assert.match(start(root, join(root, 'diary/assets')), /D203/);
  const restrict = (paths) =>
    php([
      '-d',
      'log_errors=1',
      '-d',
      'error_log=' + fallback,
      '-d',
      'open_basedir=' + paths + ':' + fallback,
      '-r',
      '$_SERVER["HTTPS"]="on"; $_SERVER["REQUEST_METHOD"]="GET"; $_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2]; diary_log("[diary] DOCROOT-Test.");',
      root,
      entry,
    ]);
  assert.match(restrict(root), /D110/);
  const restricted = restrict(root + ':' + home);
  assert.match(restricted, /data-release=/);
  assert.ok(!restricted.includes(tmp));
  assert.match(readFileSync(join(data, 'diary.log'), 'utf8'), /DOCROOT-Test/);
  assert.equal(statSync(join(data, 'diary.log')).mode & 0o777, 0o600);

  assert.match(start(root, root), /verweigert/);
  assert.match(start(root, join(root, 'apps')), /verweigert/);
  assert.match(start(tmp, '', '/diary/api/session'), /"error"/);
  symlinkSync(root, join(tmp, 'alias'));
  assert.match(start(root, join(tmp, 'alias')), /verweigert/);
  rmSync(join(tmp, 'alias'));
  const external = join(tmp, 'private');
  mkdirSync(external, { mode: 0o700 });
  chmodSync(external, 0o755);
  assert.match(start(root, external), /D205/);
  chmodSync(external, 0o700);
  writeFileSync(join(home, 'config.php'), "<?php return __DIR__ . '/../private';");
  assert.match(start(), /data-release=/);
  if (process.getuid() !== 0) {
    chmodSync(external, 0o500);
    const denied = start();
    assert.match(denied, /D204/);
    assert.ok(!denied.includes(tmp));
    chmodSync(external, 0o700);
  }
  php([
    '-r',
    '$_SERVER["REQUEST_METHOD"]="GET"; $_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2]; diary_log("[diary] Test.");',
    root,
    entry,
  ]);
  assert.match(readFileSync(join(external, 'diary.log'), 'utf8'), /Test\./);
  assert.equal(statSync(join(external, 'diary.log')).mode & 0o777, 0o600);
  php(
    [join(home, 'bin/console'), 'user:add', 'tester', '--stdin'],
    '',
    'test-login-101\ntest-login-101\n',
  );
  mkdirSync(join(external, 'sessions'), { mode: 0o700 });
  for (const [file, code, mode] of [
    ['sessions', 'D213', 0o700],
    ['server.sqlite', 'D223', 0o600],
  ]) {
    chmodSync(join(external, file), mode | 0o044);
    assert.match(start(), new RegExp(code));
    chmodSync(join(external, file), mode);
  }
  php([join(home, 'bin/console'), 'system:maintain']);
  const img = crypto.randomUUID() + '.bin';
  mkdirSync(join(external, 'attachments/1'), { recursive: true, mode: 0o700 });
  writeFileSync(join(external, 'attachments/1', img), 'DIMG0001' + 'x'.repeat(64), { mode: 0o600 });
  const backup = php([join(home, 'bin/console'), 'backup:create', tmp]).trim();
  assert.equal(
    readFileSync(join(backup + '.attachments', '1', img), 'utf8'),
    'DIMG0001' + 'x'.repeat(64),
  );
  assert.equal(
    php([
      '-r',
      'echo (new PDO("sqlite:".$argv[1]))->query("SELECT username FROM users")->fetchColumn();',
      backup,
    ]),
    'tester',
  );
  const finderFile = join(home, 'vendor', '.DS_Store');
  assert.ok(!existsSync(finderFile));
  writeFileSync(finderFile, 'Finder metadata');
  const release = php([join(home, 'bin/console'), 'system:release']).trim();
  assert.ok(start().includes(release));
  assert.equal(JSON.parse(readFileSync(join(home, 'release.json'), 'utf8')).release, release);
  const uploadedCss = join(assets, 'app.css');
  const originalCss = readFileSync(uploadedCss);
  writeFileSync(
    uploadedCss,
    Buffer.concat([originalCss, Buffer.from('\n/* local release check */\n')]),
  );
  assert.ok(start().includes(release));
  assert.notEqual(php([join(home, 'bin/console'), 'system:release']).trim(), release);
  writeFileSync(uploadedCss, originalCss);
  // Check both the scope and the exclusions of the release digest.
  const currentRelease = () => php([join(home, 'bin/console'), 'system:release']).trim();
  // Simulate an overlay upgrade from a release that still shipped these tools.
  const trimVendor = () =>
    execFileSync('sh', [join(process.cwd(), 'scripts/trim-vendor.sh'), '--upgrade'], {
      cwd: tmp,
      stdio: 'pipe',
    });
  const previous = join(vendor, 'symfony/console/Resources/bin/hiddeninput.exe');
  mkdirSync(dirname(previous), { recursive: true });
  writeFileSync(previous, 'old tool');
  assert.notEqual(currentRelease(), release);
  const unsafe = join(vendor, 'bin');
  symlinkSync(home, unsafe);
  assert.throws(trimVendor, /Symlink/);
  assert.ok(existsSync(previous));
  rmSync(unsafe);
  trimVendor();
  assert.ok(!existsSync(previous));
  trimVendor();
  assert.equal(currentRelease(), release);
  for (const [name, covered] of [
    ['src/Kernel.php', true],
    ['templates/boot.js', true],
    ['vendor/autoload.php', true],
    ['bin/console', false],
    ['release.json', false],
    ['LICENSE', false],
  ]) {
    const file = join(home, name);
    const bytes = readFileSync(file);
    writeFileSync(file, Buffer.concat([bytes, Buffer.from('\n')]));
    assert.equal(currentRelease() !== release, covered, name);
    writeFileSync(file, bytes);
  }
  assert.equal(currentRelease(), release);
  rmSync(finderFile);
  renameSync(join(home, 'config.php'), join(home, 'config.saved'));
  const target = join(data, 'server.sqlite');
  assert.ok(!existsSync(target));
  cpSync(backup, target);
  assert.equal(statSync(target).mode & 0o777, 0o600);
  assert.equal(
    php([
      '-r',
      'echo (new PDO("sqlite:".$argv[1]))->query("SELECT username FROM users")->fetchColumn();',
      target,
    ]),
    'tester',
  );
  const snapshot = readFileSync(target);
  const old = join(tmp, 'httpdocs/diary-app-data');
  mkdirSync(old);
  assert.throws(() => checkTarget('--check-only'), /Alter App-Ordner/);
  writeFileSync(join(old, 'untouched'), 'preserve');
  assert.equal(readFileSync(join(old, 'untouched'), 'utf8'), 'preserve');
  rmSync(old, { recursive: true });
  assert.throws(
    () => checkTarget('--check-only', '--initialize'),
    /Zieldatenbank ist bereits vorhanden/,
  );
  assert.match(checkTarget('--check-only'), /bleibt erhalten/);
  assert.ok(!existsSync(join(tmp, '.diary-database-initialized')));
  assert.match(checkTarget(), /bleibt erhalten/);
  assert.deepEqual(readFileSync(target), snapshot);
  renameSync(target, target + '.missing');
  assert.throws(checkTarget, /Zieldatenbank fehlt/);
  assert.ok(!existsSync(target));
  renameSync(target + '.missing', target);
  renameSync(join(home, 'config.saved'), join(home, 'config.php'));
  writeFileSync(target, 'preserve');
  writeFileSync(join(home, 'DEPLOYMENT.md'), 'Stale build documentation');
  mkdirSync(join(home, 'examples'), { recursive: true });
  writeFileSync(join(home, 'examples/config.example.php'), 'Stale configuration example');
  const files = assemble(tmp, join(output, privateRoot, 'vendor'));
  assertOnlyLicenseMarkdown(files);
  assertOnlyLicenseMarkdown(readdirSync(tmp, { recursive: true }));
  assert.ok(!existsSync(join(home, 'examples/config.example.php')));
  assert.deepEqual(readFileSync(join(tmp, notice)), readFileSync('THIRD_PARTY_NOTICES.md'));
  assert.equal(readFileSync(target, 'utf8'), 'preserve');
  assert.match(readFileSync(join(home, 'config.php'), 'utf8'), /private/);
  console.log('Apache distribution, private paths, maintenance and SQLite backup OK');
  const web = join(root, 'diary');
  mkdirSync(join(web, 'old-release'));
  writeFileSync(join(web, 'old-release/app.js'), 'old build');
  writeFileSync(join(web, 'assets/retired.js'), 'old asset');
  symlinkSync(home, join(web, 'old-link'));
  const webFiles = files
    .filter((path) => path.startsWith('httpdocs/diary/'))
    .map((path) => path.slice('httpdocs/diary/'.length));
  const mirror = (list) =>
    execFileSync('sh', [join(process.cwd(), 'scripts/finish-deploy.sh'), ...list], {
      cwd: tmp,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
  assert.throws(() => mirror([...webFiles, 'assets/missing.js']));
  assert.ok(existsSync(join(web, 'assets/retired.js')));
  assert.match(mirror(webFiles), /retired\.js/);
  assert.ok(!existsSync(join(web, 'old-release')));
  assert.ok(!existsSync(join(web, 'old-link')));
  assert.deepEqual(
    readdirSync(web, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(web.length + 1))
      .sort(),
    webFiles.sort(),
  );
  assert.equal(readFileSync(target, 'utf8'), 'preserve');
  assert.equal(mirror(webFiles), '');
  const legacy = join(home, 'php-vendor');
  mkdirSync(legacy);
  writeFileSync(join(legacy, 'autoload.php'), 'old');
  assert.throws(() => checkTarget('--check-only'), /Altes Composer-Verzeichnis/);
  assert.throws(() => mirror(webFiles), /Altes Composer-Verzeichnis/);
  assert.ok(existsSync(legacy));
  mkdirSync(join(legacy, 'composer'));
  writeFileSync(join(legacy, 'composer/installed.php'), 'old');
  assert.match(checkTarget('--check-only'), /bleibt erhalten/);
  assert.match(mirror(webFiles), /Altes Composer-Verzeichnis entfernt/);
  assert.ok(!existsSync(legacy));
  assert.equal(readFileSync(target, 'utf8'), 'preserve');
}
