#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { copyFileSync, lstatSync, mkdirSync, readdirSync, rmSync, unlinkSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist/web-toplevel');

// The returned file list is also the deployment allowlist.
export function assemble(target = output) {
  const filesBuilt = [];
  const home = join(target,'httpdocs/diary-app-data');
  const web = join(target,'httpdocs/diary');
  const assets = join(web,'assets');
  const copy = (src, dest) => {
    mkdirSync(dirname(dest),{recursive:true});
    copyFileSync(join(root,src),dest);
    filesBuilt.push(relative(target,dest));
  };
  function files(src, dest, pattern) {
    const names = new Set();
    for (const entry of readdirSync(join(root,src),{withFileTypes:true})) {
      if (!entry.isFile() || !pattern.test(entry.name)) continue;
      names.add(entry.name);
      copy(join(src,entry.name),join(dest,entry.name));
    }
    return names;
  }
  function composerFiles(src, dest) {
    for (const entry of readdirSync(join(root,src),{withFileTypes:true})) {
      if (entry.name === '.git' || entry.name === '.DS_Store') continue;
      const source = join(src,entry.name);
      const target = join(dest,entry.name);
      if (entry.isDirectory()) composerFiles(source,target);
      else if (!entry.isFile()) throw Error('Unerwarteter Eintrag in den PHP-Abhängigkeiten: ' + source);
      else if (!/\.(md|markdown)$/i.test(entry.name) ||
        /^(licen[cs]e|copying|notice)([._-]|$)/i.test(entry.name)) copy(source,target);
    }
  }
  const composerDir = 'php-vendor';
  if (!lstatSync(join(root,composerDir,'autoload.php'),{throwIfNoEntry:false})?.isFile()) {
    throw Error('Composer-Autoloader fehlt. Composer-Build ausführen.');
  }
  copy('examples/httpdocs/diary-app-data/.htaccess', join(home,'.htaccess'));
  files('src',join(home,'src'),/\.php$/);
  files('bin',join(home,'bin'),/\.php$/);
  files('templates',join(home,'templates'),/\.(html|js|png|webmanifest)$/);
  rmSync(join(home,composerDir),{recursive:true,force:true});
  composerFiles(composerDir,join(home,composerDir));
  copy('THIRD_PARTY_NOTICES.md', join(home,'THIRD_PARTY_NOTICES.md'));
  // Remove obsolete files from a reused build directory.
  for (const name of ['DEPLOYMENT.md','examples/config.example.php']) {
    const obsolete = join(home,name);
    if (lstatSync(obsolete,{throwIfNoEntry:false})?.isFile()) unlinkSync(obsolete);
  }
  copy('examples/httpdocs/.htaccess',join(target,'httpdocs/.htaccess'));
  files('public',web,/^(index\.php|\.htaccess|favicon\.svg)$/);
  const oldRouter = join(web,'router.php');
  if (lstatSync(oldRouter,{throwIfNoEntry:false})?.isFile()) unlinkSync(oldRouter);
  const current = files('public/assets',assets,/\.(wasm|woff2|webp|css|js)$/);
  if (!current.has('app.js') || !current.has('app.css')) throw Error('Vite-Build fehlt.');
  // Retire only old generated, content-hashed assets.
  for (const name of readdirSync(assets)) {
    if (!current.has(name) && /^(twilight|space-grotesk|sql-wasm-browser)-[\w-]{8}\.(webp|wasm|woff2)$/.test(name)
        && lstatSync(join(assets,name)).isFile()) unlinkSync(join(assets,name));
  }
  return filesBuilt;
}
export function build() {
  execFileSync('composer',['install','--no-dev','--prefer-dist','--optimize-autoloader','--no-interaction','--no-plugins','--no-scripts'],
    {cwd:root,stdio:'inherit'});
  for (const [tool, ...args] of [['tsc','--noEmit'],['vite','build']]) {
    execFileSync(join(root,'node_modules/.bin',tool),args,{cwd:root,stdio:'inherit'});
  }
  const files = assemble();
  console.log('Apache-Build in ' + relative(root,output) + '/');
  return { output, files };
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build();
