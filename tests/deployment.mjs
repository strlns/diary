import { execFileSync } from 'node:child_process';
import { statSync, cpSync, renameSync, existsSync, readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const tmp = mkdtempSync(join(tmpdir(), 'diary-deploy-'));
const notice = 'httpdocs/diary-app-data/THIRD_PARTY_NOTICES.md';
function assertOnlyLicenseMarkdown(paths) {
  assert.deepEqual(paths.filter(path => /\.(md|markdown)$/i.test(path)), [notice]);
}
try {
  assertOnlyLicenseMarkdown(readdirSync('dist/web-toplevel',{recursive:true}));
  cpSync('dist/web-toplevel',tmp,{recursive:true,filter: path => !/\/diary-app-data\/(var|config\.php)$/.test(path)});
  const home = join(tmp,'httpdocs/diary-app-data');
  const root = join(tmp,'httpdocs');
  assert.ok(existsSync(join(root,'.htaccess')) && existsSync(join(root,'diary/.htaccess')));
  assert.ok(!existsSync(join(root,'diary/src')));
  assert.ok(existsSync('dist/web-toplevel/httpdocs/diary-app-data/var'));
  const entry = join(root,'diary/index.php');
  const php = (args, dir = '', input = '') => execFileSync('php',args,{
    env:{ ...process.env, DIARY_DATA_DIR:dir },encoding:'utf8',input,stdio:['pipe','pipe','pipe']
  });
  const start = (web=root,dir='',uri='/diary/') => php(['-r',
    '$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]=$argv[2]; require $argv[3];',web,uri,entry],dir);
  assert.match(start(), /data-release=/);
  assert.match(start(tmp), /D102/);
  const bootstrap = join(home,'src/bootstrap.php');
  renameSync(bootstrap,bootstrap+'.hidden');
  const missing = start();
  assert.match(missing,/D110/);
  assert.ok(!missing.includes(tmp));
  const log = join(home,'var/diary.log');
  assert.match(readFileSync(log,'utf8'), /D110.*fehlt/);
  assert.equal(statSync(log).mode & 0o777, 0o600);
  renameSync(bootstrap+'.hidden',bootstrap);
  assert.match(php([join(home,'bin/check.php')]), /D110/);
  for (const guard of [join(home,'.htaccess'),join(root,'.htaccess')]) {
    renameSync(guard,guard+'.disabled');
    assert.match(start(),/D104/);
    renameSync(guard+'.disabled',guard);
  }
  assert.match(start(root,join(root,'diary-app-data/src')), /D203/);
  const fallback = join(tmp,'php-errors.log');
  const restricted = php(['-d','log_errors=1','-d','error_log='+fallback,'-d','open_basedir='+root+':'+fallback,
    '-r','$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2];',root,entry]);
  assert.match(restricted,/data-release=/);
  assert.ok(!restricted.includes(tmp));

  assert.match(start(root,root), /verweigert/);
  assert.match(start(root,join(root,'apps')), /verweigert/);
  assert.match(start(tmp,'','/diary/api/session'), /"error"/);
  symlinkSync(root,join(tmp,'alias'));
  assert.match(start(root,join(tmp,'alias')), /verweigert/);
  const external = join(tmp,'private');
  mkdirSync(external,{mode:0o700});
  chmodSync(external,0o755);
  assert.match(start(root,external), /D205/);
  chmodSync(external,0o700);
  writeFileSync(join(home,'config.php'),"<?php return __DIR__ . '/../../private';");
  assert.match(start(), /data-release=/);
  if (process.getuid() !== 0) {
    chmodSync(external,0o500);
    const denied = start();
    assert.match(denied,/D204/);
    assert.ok(!denied.includes(tmp));
    chmodSync(external,0o700);
  }
  php(['-r','$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2]; diary_log("[diary] Test.");',root,entry]);
  assert.match(readFileSync(join(external,'diary.log'),'utf8'),/Test\./);
  assert.equal(statSync(join(external,'diary.log')).mode & 0o777, 0o600);
  php([join(home,'bin/user.php'),'add','tester','--stdin'],'','test-login-101\ntest-login-101\n');
  mkdirSync(join(external,'sessions'),{mode:0o700});
  for (const [file,code,mode] of [['sessions','D213',0o700],['server.sqlite','D223',0o600]]) {
    chmodSync(join(external,file),mode | 0o044);
    assert.match(start(),new RegExp(code));
    chmodSync(join(external,file),mode);
  }
  php([join(home,'bin/maintenance.php')]);
  const backup = php([join(home,'bin/backup.php'),tmp]).trim();
  assert.equal(php(['-r','echo (new PDO("sqlite:".$argv[1]))->query("SELECT username FROM users")->fetchColumn();',backup]),'tester');
  assert.equal(php([join(home,'bin/release.php')]),php(['bin/release.php']));
  const old = join(tmp,'diary-app-data/var');
  mkdirSync(old,{recursive:true});
  cpSync(backup,join(old,'server.sqlite'));
  renameSync(join(home,'config.php'),join(home,'config.saved'));
  const migrate = () => execFileSync('php',[],{cwd:tmp,stdio:['pipe','pipe','pipe'],input:readFileSync('scripts/migrate-server.php'),encoding:'utf8',env:{...process.env,DIARY_DATA_DIR:''}});
  assert.match(migrate(), /übernommen/);
  const target = join(home,'var/server.sqlite');
  assert.equal(statSync(target).mode & 0o777, 0o600);
  assert.equal(php(['-r','echo (new PDO("sqlite:".$argv[1]))->query("SELECT username FROM users")->fetchColumn();',target]),'tester');
  const snapshot = readFileSync(target);
  assert.match(migrate(),/bleibt erhalten/);
  assert.deepEqual(readFileSync(target),snapshot);
  renameSync(target,target+'.missing');
  assert.throws(migrate);
  assert.ok(!existsSync(target));
  renameSync(target+'.missing',target);
  assert.deepEqual(readFileSync(join(old,'server.sqlite')),readFileSync(backup));
  renameSync(join(home,'config.saved'),join(home,'config.php'));
  const { assemble } = await import('../bin/build.mjs');
  writeFileSync(join(home,'var/server.sqlite'),'preserve');
  writeFileSync(join(home,'DEPLOYMENT.md'),'Stale build documentation');
  mkdirSync(join(home,'examples'),{recursive:true});
  writeFileSync(join(home,'examples/config.example.php'),'Stale configuration example');
  const files = assemble(tmp);
  assertOnlyLicenseMarkdown(files);
  assertOnlyLicenseMarkdown(readdirSync(root,{recursive:true}).map(path => join('httpdocs',path)));
  assert.ok(!existsSync(join(home,'examples/config.example.php')));
  assert.deepEqual(readFileSync(join(tmp,notice)),readFileSync('THIRD_PARTY_NOTICES.md'));
  assert.equal(readFileSync(join(home,'var/server.sqlite'),'utf8'),'preserve');
  assert.match(readFileSync(join(home,'config.php'),'utf8'), /private/);
  console.log('Apache distribution, private paths, maintenance and SQLite backup OK');
  const web = join(root,'diary');
  mkdirSync(join(web,'old-release'));
  writeFileSync(join(web,'old-release/app.js'),'old build');
  writeFileSync(join(web,'assets/retired.js'),'old asset');
  symlinkSync(home,join(web,'old-link'));
  const webFiles = files.filter(path => path.startsWith('httpdocs/diary/')).map(path => path.slice('httpdocs/diary/'.length));
  const mirror = list => execFileSync('php',[],{
    cwd:tmp, input:readFileSync('scripts/mirror-web.php'), encoding:'utf8', stdio:['pipe','pipe','pipe'],
    env:{...process.env, DIARY_WEB_MANIFEST:Buffer.from(JSON.stringify(list)).toString('base64')}
  });
  assert.throws(() => mirror([...webFiles,'assets/missing.js']));
  assert.ok(existsSync(join(web,'assets/retired.js')));
  assert.match(mirror(webFiles), /retired\.js/);
  assert.ok(!existsSync(join(web,'old-release')));
  assert.ok(!existsSync(join(web,'old-link')));
  assert.deepEqual(readdirSync(web,{recursive:true,withFileTypes:true}).filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath,entry.name).slice(web.length+1)).sort(),webFiles.sort());
  assert.equal(readFileSync(join(home,'var/server.sqlite'),'utf8'),'preserve');
  assert.equal(mirror(webFiles),'');
} finally { rmSync(tmp,{recursive:true,force:true}); }
