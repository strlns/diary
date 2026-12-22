import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

function settings() {
  let local = {};
  try { local = parseEnv(readFileSync(new URL('../.env',import.meta.url),'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  return key => process.env[key] ?? local[key];
}

export function deployment(preview = false, get = settings()) {
  const url = get('DEPLOYMENT_URL') || (preview ? 'https://diary.example.org' : '');
  if (!/^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?:\/diary)?\/?$/i.test(url) ||
      url.includes('..') || /\s/.test(url)) {
    throw Error('DEPLOYMENT_URL als HTTPS-Adresse ohne Zugangsdaten angeben.');
  }
  const {origin, hostname, pathname} = new URL(url);
  if (!['/','/diary','/diary/'].includes(pathname)) throw Error('Ungültiger App-Pfad.');
  const host = get('DEPLOYMENT_SSH_HOST') ?? hostname;
  const base = get('DEPLOYMENT_PATH') ?? '/' + hostname;
  const basicUser = get('HTTP_BASIC_AUTH_USERNAME') ?? '';
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(host)) throw Error('Ungültiger SSH-Alias.');
  if (!base.startsWith('/') || !base.slice(1).split('/').every(part=>
      /^[a-zA-Z0-9._-]+$/.test(part) && part!=='.' && part!=='..')) throw Error('Ungültiger absoluter Zielpfad.');
  if (/[:\x00-\x1f\x7f]/.test(basicUser)) throw Error('Nur den Basic-Auth-Namen angeben.');
  return {origin,host,base,basicUser};
}

export function layout(get = settings()) {
  const name = get('DEPLOYMENT_LAYOUT') ?? 'outside';
  if (!['outside','protected'].includes(name)) throw Error('DEPLOYMENT_LAYOUT muss outside oder protected sein.');
  const inside = name === 'protected';
  const inner = 'httpdocs/diary-app-data', outer = 'diary-app-data';
  return {name,inside,root:inside ? inner : outer,other:inside ? outer : inner};
}
