import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The archive can be downloaded before login. Never recursively zip a checkout.
export function packageSource() {
  const root = realpathSync(fileURLToPath(new URL('../',import.meta.url)));
  const paths = readFileSync(join(root,'bin/source-files.txt'),'utf8').trim().split(/\r?\n/);
  for (const name of paths) {
    const file = join(root,name);
    if (/(^|\/)(?:\.env[^/]*|\.git|var|config\.php)(?:\/|$)/.test(name) ||
        !/^[\w.@][\w.@/-]*$/.test(name) || name.split('/').includes('..') ||
        realpathSync(file)!==file || !lstatSync(file).isFile()) {
      throw Error('Ungültiger Eintrag in bin/source-files.txt: '+name);
    }
  }
  // stdout creates a fresh archive. Updating an old ZIP could retain removed files.
  const bytes = execFileSync('zip',['-X','-q','-',...paths],{
    cwd:root, env:{PATH:process.env.PATH,COPYFILE_DISABLE:'1'}, maxBuffer:32*1024*1024
  });
  const dir = join(root,'dist');
  mkdirSync(dir,{recursive:true});
  const target = join(dir,'diary-source.zip');
  const temp = target+'.'+process.pid;
  writeFileSync(temp,bytes,{flag:'wx'});
  renameSync(temp,target);
}
