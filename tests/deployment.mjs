import { execFileSync } from 'node:child_process';
import { statSync, cpSync, renameSync, existsSync, readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

import { assemble } from '../bin/build.mjs';
import { deployment, layout } from '../bin/deployment.mjs';

const output = 'dist/web-toplevel';
const packaged = ['httpdocs/diary-app-data','diary-app-data'].filter(path=>existsSync(join(output,path)));
assert.equal(packaged.length,1);
assert.ok(existsSync(join(output,packaged[0],'bin/cleanup-images.php')));
assert.ok(!readdirSync(output,{recursive:true}).some(path=>path.split('/').includes('.env')));

const config = values => key => values[key];
const url = {DEPLOYMENT_URL:'https://diary.example.org/diary/'};
assert.deepEqual(deployment(false,config(url)),{origin:'https://diary.example.org',base:'/diary.example.org',host:'diary.example.org',basicUser:''});
assert.equal(layout(config({})).name,'outside');
assert.throws(()=>layout(config({DEPLOYMENT_LAYOUT:'inside'})));
for (const invalid of [{DEPLOYMENT_URL:''},{DEPLOYMENT_URL:'https://x:y@example.org'},
  {DEPLOYMENT_SSH_HOST:'-Fbad'},{DEPLOYMENT_PATH:'/tmp/../other'},{DEPLOYMENT_PATH:"/dir';echo bad"},
  {HTTP_BASIC_AUTH_USERNAME:'name:password'}]) {
  assert.throws(()=>deployment(false,config({...url,...invalid})));
}
for (const name of ['outside','protected']) testLayout(layout(config({DEPLOYMENT_LAYOUT:name})));

function testLayout(plan) {
  const tmp = mkdtempSync(join(tmpdir(), 'diary-deploy-'));
  try { verifyPackage(tmp,plan); }
  finally { rmSync(tmp,{recursive:true,force:true}); }
}

function verifyPackage(tmp,plan) {
  const notice = plan.root+'/THIRD_PARTY_NOTICES.md';
  function assertOnlyLicenseMarkdown(paths) {
    assert.deepEqual(paths.filter(path => /\.(md|markdown)$/i.test(path)), [notice]);
  }
  assertOnlyLicenseMarkdown(assemble(tmp,plan));
  assertOnlyLicenseMarkdown(readdirSync(tmp,{recursive:true}));
  const home = join(tmp,plan.root);
  assert.ok(!existsSync(join(tmp,'.env')));
  assert.ok(!existsSync(join(tmp,plan.other)));
  const root = join(tmp,'httpdocs');
  assert.ok(existsSync(join(root,'.htaccess')) && existsSync(join(root,'diary/.htaccess')));
  assert.ok(!existsSync(join(root,'diary/src')));
  const data = join(home,'var');
  const checkTarget = (...args) => execFileSync('sh',[join(process.cwd(),'scripts/check-deploy-target.sh'),plan.name,...args],{
    cwd:tmp, encoding:'utf8', stdio:['pipe','pipe','pipe']
  });
  renameSync(root,root+'.missing');
  assert.throws(()=>checkTarget('--check-only'),/httpdocs fehlt.*DEPLOYMENT_PATH/);
  renameSync(root+'.missing',root);
  mkdirSync(join(tmp,plan.other));
  assert.throws(checkTarget,/Anderes Layout/);
  rmSync(join(tmp,plan.other),{recursive:true});
  assert.throws(checkTarget,/Zieldatenbank fehlt/);
  renameSync(join(root,'diary/index.php'),join(root,'diary/index.php.pending'));
  assert.match(checkTarget('--check-only'),/Ersteinrichtung/);
  assert.ok(!existsSync(data));
  assert.match(checkTarget(),/Ersteinrichtung/);
  renameSync(join(root,'diary/index.php.pending'),join(root,'diary/index.php'));
  assert.equal(statSync(data).mode & 0o777, 0o700);
  const entry = join(root,'diary/index.php');
  const autoload = join(home,'php-vendor/autoload.php');
  assert.ok(existsSync(autoload));
  assert.ok(!existsSync(join(root,'diary/php-vendor')));
  assert.ok(!existsSync(join(root,'diary/router.php')));
  const php = (args, dir = '', input = '') => execFileSync('php',args,{
    env:{ ...process.env, DIARY_DATA_DIR:dir },encoding:'utf8',input,stdio:['pipe','pipe','pipe']
  });
  const start = (web=root,dir='',uri='/diary/') => php(['-r',
    '$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]=$argv[2]; require $argv[3];',web,uri,entry],dir);
  assert.match(start(), /data-release=/);
  assert.equal(start(root,'','/diary/license'),readFileSync('LICENSE','utf8'));
  assert.equal(start(root,'','/diary/notices'),readFileSync('THIRD_PARTY_NOTICES.md','utf8'));
  const zip = join(home,'diary-source.zip');
  const members = execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).trim().split('\n');
  assert.deepEqual(members,readFileSync('bin/source-files.txt','utf8').trim().split('\n'));
  assertOnlyLicenseMarkdown(members.map(path=>join(plan.root,path)));
  for (const dir of ['src','frontend','bin','templates','scripts']) {
    for (const item of readdirSync(dir)) {
      if (/\.(php|tsx?|mjs|css|js|html|sh)$/.test(item)) assert.ok(members.includes(dir+'/'+item),item);
    }
  }
  assert.ok(!members.some(path=>/(^|\/)(?:\.env|\.git|config\.php|var\/)|\.(?:sqlite|diary)$/.test(path)));
  assert.deepEqual(execFileSync('php',['-r',
    '$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/source.zip"; require $argv[2];',
    root,entry],{maxBuffer:32*1024*1024,env:{...process.env,DIARY_DATA_DIR:''}}),readFileSync(zip));
  renameSync(autoload,autoload+'.hidden');
  assert.match(start(), /D110/);
  renameSync(autoload+'.hidden',autoload);
  assert.match(start(tmp), /D102/);
  const bootstrap = join(home,'src/bootstrap.php');
  renameSync(bootstrap,bootstrap+'.hidden');
  const fallback = join(tmp,'php-errors.log');
  const missing = php(['-d','log_errors=1','-d','error_log='+fallback,'-r',
    '$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2];',root,entry]);
  assert.match(missing,/D110/);
  assert.ok(!missing.includes(tmp));
  assert.match(readFileSync(fallback,'utf8'), /D110.*fehlt/);
  renameSync(bootstrap+'.hidden',bootstrap);
  assert.match(php([join(home,'bin/check.php')]), /D110/);
  if (plan.inside) for (const guard of [join(home,'.htaccess'),join(root,'.htaccess')]) {
    renameSync(guard,guard+'.disabled');
    assert.match(start(),/D104/);
    renameSync(guard+'.disabled',guard);
  }
  assert.match(start(root,join(root,'diary/assets')), /D203/);
  const restrict = paths => php(['-d','log_errors=1','-d','error_log='+fallback,'-d','open_basedir='+paths+':'+fallback,
    '-r','$_SERVER["DOCUMENT_ROOT"]=$argv[1]; $_SERVER["REQUEST_URI"]="/diary/"; require $argv[2]; diary_log("[diary] DOCROOT-Test.");',root,entry]);
  if (!plan.inside) assert.match(restrict(root),/D110/);
  const restricted = restrict(plan.inside ? root : root+':'+home);
  assert.match(restricted,/data-release=/);
  assert.ok(!restricted.includes(tmp));
  assert.match(readFileSync(join(data,'diary.log'),'utf8'), /DOCROOT-Test/);
  assert.equal(statSync(join(data,'diary.log')).mode & 0o777, 0o600);

  assert.match(start(root,root), /verweigert/);
  assert.match(start(root,join(root,'apps')), /verweigert/);
  assert.match(start(tmp,'','/diary/api/session'), /"error"/);
  symlinkSync(root,join(tmp,'alias'));
  assert.match(start(root,join(tmp,'alias')), /verweigert/);
  rmSync(join(tmp,'alias'));
  const external = join(tmp,'private');
  mkdirSync(external,{mode:0o700});
  chmodSync(external,0o755);
  assert.match(start(root,external), /D205/);
  chmodSync(external,0o700);
  writeFileSync(join(home,'config.php'),"<?php return __DIR__ . '/"+(plan.inside?'../../':'../')+"private';");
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
  const img = crypto.randomUUID()+'.bin';
  mkdirSync(join(external,'attachments/1'),{recursive:true,mode:0o700});
  writeFileSync(join(external,'attachments/1',img),'DIMG0001'+'x'.repeat(64),{mode:0o600});
  const backup = php([join(home,'bin/backup.php'),tmp]).trim();
  assert.equal(readFileSync(join(backup+'.attachments','1',img),'utf8'),'DIMG0001'+'x'.repeat(64));
  assert.equal(php(['-r','echo (new PDO("sqlite:".$argv[1]))->query("SELECT username FROM users")->fetchColumn();',backup]),'tester');
  const finderFile = join(home,'php-vendor','.DS_Store');
  assert.ok(!existsSync(finderFile));
  writeFileSync(finderFile,'Finder metadata');
  const release = php([join(home,'bin/release.php')]).trim();
  assert.ok(start().includes(release));
  if (!plan.inside) assert.equal(release,php(['bin/release.php']).trim());
  rmSync(finderFile);
  renameSync(join(home,'config.php'),join(home,'config.saved'));
  const target = join(data,'server.sqlite');
  assert.ok(!existsSync(target));
  cpSync(backup,target);
  assert.equal(statSync(target).mode & 0o777, 0o600);
  assert.equal(php(['-r','echo (new PDO("sqlite:".$argv[1]))->query("SELECT username FROM users")->fetchColumn();',target]),'tester');
  const snapshot = readFileSync(target);
  const old = join(tmp,plan.other);
  mkdirSync(old);
  assert.match(checkTarget('--check-only'),/Zusätzlicher Ordner/);
  writeFileSync(join(old,'untouched'),'preserve');
  symlinkSync(data,join(old,'var'));
  assert.throws(checkTarget,/Symlink/);
  rmSync(join(old,'var'));
  mkdirSync(join(old,'var'));
  for (const name of ['config.php','server.sqlite','var/server.sqlite']) {
    writeFileSync(join(old,name),'other');
    assert.throws(()=>checkTarget('--check-only'),/Zweite Datenbank/);
    assert.throws(checkTarget,/Zweite Datenbank/);
    assert.equal(readFileSync(join(old,name),'utf8'),'other');
    rmSync(join(old,name));
  }
  assert.ok(!existsSync(join(tmp,'.diary-database-initialized')));
  assert.match(checkTarget('--check-only'),/bleibt erhalten/);
  assert.equal(readFileSync(join(old,'untouched'),'utf8'),'preserve');
  rmSync(old,{recursive:true});
  assert.match(checkTarget('--check-only'),/bleibt erhalten/);
  assert.ok(!existsSync(join(tmp,'.diary-database-initialized')));
  assert.match(checkTarget(),/bleibt erhalten/);
  assert.deepEqual(readFileSync(target),snapshot);
  renameSync(target,target+'.missing');
  assert.throws(checkTarget,/Zieldatenbank fehlt/);
  assert.ok(!existsSync(target));
  renameSync(target+'.missing',target);
  renameSync(join(home,'config.saved'),join(home,'config.php'));
  writeFileSync(target,'preserve');
  writeFileSync(join(home,'DEPLOYMENT.md'),'Stale build documentation');
  mkdirSync(join(home,'examples'),{recursive:true});
  writeFileSync(join(home,'examples/config.example.php'),'Stale configuration example');
  const files = assemble(tmp,plan);
  assertOnlyLicenseMarkdown(files);
  assertOnlyLicenseMarkdown(readdirSync(tmp,{recursive:true}));
  assert.ok(!existsSync(join(home,'examples/config.example.php')));
  assert.deepEqual(readFileSync(join(tmp,notice)),readFileSync('THIRD_PARTY_NOTICES.md'));
  assert.equal(readFileSync(target,'utf8'),'preserve');
  assert.match(readFileSync(join(home,'config.php'),'utf8'), /private/);
  console.log(plan.name,'Apache distribution, private paths, maintenance and SQLite backup OK');
  const web = join(root,'diary');
  mkdirSync(join(web,'old-release'));
  writeFileSync(join(web,'old-release/app.js'),'old build');
  writeFileSync(join(web,'assets/retired.js'),'old asset');
  symlinkSync(home,join(web,'old-link'));
  const webFiles = files.filter(path => path.startsWith('httpdocs/diary/')).map(path => path.slice('httpdocs/diary/'.length));
  const mirror = list => execFileSync('sh',[join(process.cwd(),'scripts/mirror-web.sh'),...list],{
    cwd:tmp, encoding:'utf8', stdio:['pipe','pipe','pipe']
  });
  assert.throws(() => mirror([...webFiles,'assets/missing.js']));
  assert.ok(existsSync(join(web,'assets/retired.js')));
  assert.match(mirror(webFiles), /retired\.js/);
  assert.ok(!existsSync(join(web,'old-release')));
  assert.ok(!existsSync(join(web,'old-link')));
  assert.deepEqual(readdirSync(web,{recursive:true,withFileTypes:true}).filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath,entry.name).slice(web.length+1)).sort(),webFiles.sort());
  assert.equal(readFileSync(target,'utf8'),'preserve');
  assert.equal(mirror(webFiles),'');
}
