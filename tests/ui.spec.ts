import { readFile } from 'node:fs/promises';
import initSqlJs from 'sql.js';
import { test, expect, type Page } from '@playwright/test';

const pass = 'vault-browser-only-117';
function button(page: Page, name: string) { return page.getByRole('button',{name,exact:true}); }
async function login(page: Page, user: string) {
  await page.goto('/');
  await page.getByLabel('Benutzername').fill(user);
  await page.getByLabel('Login-Passwort',{exact:true}).fill('local-test-password');
  await button(page,'Anmelden').click();
}
async function create(page: Page, user: string) {
  await login(page,user);
  await setupVault(page);
}
async function setupVault(page: Page) {
  await page.locator('#password').fill(pass);
  await page.locator('#confirm').fill(pass);
  await button(page,'Tresor anlegen').click();
  await synced(page);
}
async function synced(page: Page) {
  await expect(page.getByRole('status')).toHaveText('Synchronisiert');
}
async function unlock(page: Page) {
  await page.locator('#password').fill(pass);
  await button(page,'Entsperren').click();
  await synced(page);
}
for (const user of ['desktop','mobile']) test(user,async ({page},info) => {
  const issues: string[] = [];
  if (user === 'mobile') await page.setViewportSize({width:390,height:844});
  page.on('pageerror', e => issues.push(e.message));
  page.on('console', m => { if (m.type()==='error') issues.push(m.text()); });
  page.on('request', r => {
    if (!r.url().startsWith('http://127.0.0.1:18746/') || r.url().includes(pass) ||
        r.postDataBuffer()?.includes(pass) || r.postDataBuffer()?.includes('Privater Eintrag')) issues.push('request');
  });
  const shot = async (name:string) => {
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath(name+'.png'),fullPage:true});
  };
  await page.goto('/');
  await button(page,'Anmelden').waitFor();
  await expect(page.locator('.art, .brand')).toHaveCount(0);
  expect(await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('/api/profile')))).toBe(false);
  await expect(page.getByLabel('Benutzername')).toBeFocused();
  await shot('login');
  const source = page.getByRole('link',{name:'Quellcode (ZIP)'});
  await expect(source).toBeInViewport();
  const archive = page.waitForEvent('download');
  await source.click();
  const file = await archive;
  expect(file.suggestedFilename()).toBe('diary-source.zip');
  expect((await readFile(await file.path())).equals(await readFile('dist/diary-source.zip'))).toBe(true);
  if (user === 'desktop') {
    const devtools = await page.context().newCDPSession(page);
    await devtools.send('DOM.enable');
    await devtools.send('CSS.enable');
    const {root} = await devtools.send('DOM.getDocument');
    const {nodeId} = await devtools.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#login-password'});
    await devtools.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:['autofill']});
    await expect(page.locator('#login-password')).toHaveCSS('box-shadow',/inset/);
    await devtools.detach();
  }
  const infoButton = button(page,'Wie ist mein Tresor geschützt?');
  await infoButton.focus();
  await expect(page.getByRole('tooltip')).toContainText('Browser');
  await infoButton.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await login(page,user);
  await expect(page.locator('.art .landscape')).toBeInViewport();
  const lake = page.locator('.art > .lake');
  if (user === 'mobile') await expect(button(page,'Willkommensbild ändern')).toHaveCSS('opacity','1');
  if (user === 'desktop') {
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect(lake).toHaveCSS('animation-name','moonlight',{pseudo:'after'});
    await expect(lake).toHaveCSS('visibility','hidden',{pseudo:'after',timeout:7000});
  } else {
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(lake).toHaveCSS('animation-name','none',{pseudo:'after'});
  }
  await expect(page.locator('#password')).toBeFocused();
  await shot('vault');
  await setupVault(page);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('header h1')).toHaveCSS('font-family', /Space Grotesk/);
  expect(await page.evaluate(() => document.fonts.check('600 24px "Space Grotesk"'))).toBe(true);
  await expect(page.locator('footer')).toHaveCount(1);
  await shot('day');
  for (const section of ['Notizen','Sicherung','Felder']) {
    await button(page,section).click();
    await expect(page.locator('footer')).toHaveCount(0);
  }
  for (const name of ['Detail','Gezeichnet?']) {
    await button(page,'Neues Feld').click();
    await page.getByLabel('Bezeichnung').fill(name);
    if (name==='Gezeichnet?') {
      await page.getByLabel('Feldtyp').selectOption('choice');
      await page.getByRole('combobox',{name:'Bei Ja',exact:true}).selectOption('★');
      await page.getByRole('combobox',{name:'Bei Nein',exact:true}).selectOption('×');
      await button(page,'Alle Emojis · Falls leer').click();
      await page.getByRole('searchbox',{name:'Emoji suchen'}).fill('Karotte');
      await button(page,'Karotte').click();
      await expect(page.getByRole('combobox',{name:'Falls leer',exact:true})).toHaveValue('🥕');
    }
    await button(page,'Feld speichern').click();
  }
  await button(page,'Tagebuch').click();
  await page.getByLabel('Tagesrückblick').fill('Privater Eintrag');
  await page.getByLabel('Detail').fill('Zeile 1\nZeile 2');
  const group = page.getByRole('group',{name:'Gezeichnet?'});
  const day = page.locator('.day[aria-pressed=true]');
  for (const [label,icon] of [['Ja','★'],['Nein','×'],['Offen','🥕'],['Ja','★']]) {
    await group.getByText(label,{exact:true}).click();
    await expect(day.locator('small')).toHaveText(icon);
  }
  await button(page,'Nächster Monat').click();
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('Privater Eintrag');
  await button(page,'Nächster Tag').click();
  await expect(page.getByLabel('Detail')).toHaveValue('');
  await button(page,'Voriger Tag').click();
  await expect(page.getByLabel('Detail')).toHaveValue('Zeile 1\nZeile 2');
  await button(page,'Felder').click();
  await button(page,'Detail archivieren').click();
  await button(page,'Tagebuch').click();
  await expect(page.locator('.archived')).toContainText('Zeile 1');
  await button(page,'Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Erste');
  await button(page,'Speichern').click();
  const markdown = page.getByLabel('Markdown',{exact:true});
  await markdown.fill('**Text** ![alt](https://example.org/i) [url](javascript:alert(1)) <img src=x onerror=alert(1)>');
  await button(page,'Lesen').click();
  await expect(page.locator('article strong')).toHaveText('Text');
  await expect(page.locator('article img,article a,article [onerror]')).toHaveCount(0);
  await button(page,'MD bearbeiten').click();
  await markdown.press('Control+End');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('[[Zweite');
  await page.getByRole('option',{name:'„Zweite“ anlegen …'}).click();
  await expect(page.getByLabel('Titel')).toHaveValue('Zweite');
  await button(page,'Speichern').click();
  await expect(page.getByText('Rückverweise')).toBeVisible();
  await page.getByLabel('Markdown',{exact:true}).fill('Zweiter Inhalt');
  await button(page,'Sperren').click();
  await expect(page.getByText('Zweiter Inhalt')).toHaveCount(0);
  await expect(page.locator('#password')).toBeFocused();
  await unlock(page);
  await expect(day.locator('small')).toHaveText('★');
  await page.reload();
  await expect(page.locator('#password')).toBeFocused();
  await unlock(page);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('Privater Eintrag');
  await page.keyboard.press('Control+k');
  await page.getByLabel('Notizen durchsuchen').fill('Inhalt');
  await page.locator('.list button').click();
  await expect(page.locator('article')).toHaveText('Zweiter Inhalt');
  await button(page,'Abmelden').click();
  await expect(button(page,'Anmelden')).toBeVisible();
  await expect(page.getByLabel('Benutzername')).toBeFocused();
  expect(issues).toEqual([]);
});

test('failed upload survives reload and can be recovered',async ({page}) => {
  await create(page,'offline');
  await page.route('**/api/vault', r => r.request().method()!=='GET' ? r.abort() : r.continue());
  await page.getByLabel('Tagesrückblick').fill('offline body');
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  await expect(page.getByRole('alert')).toContainText('nicht erreichbar');
  await page.unroute('**/api/vault');
  await page.reload();
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page,'Lokalen Stand öffnen').click();
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('offline body');
});

test('delayed upload, missing acknowledgement and two tabs',async ({page,context}) => {
  await page.clock.install();
  await create(page,'race');
  const second = await context.newPage();
  await second.goto('/');
  await unlock(second);
  const review = page.getByLabel('Tagesrückblick');
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let count = 0;
  await page.route('**/api/vault',async route => {
    if (route.request().method() === 'GET') return route.continue();
    count++;
    if (count === 1) await gate;
    if (count === 2) {
      await route.fetch();
      return route.abort();
    }
    await route.continue();
  });
  await review.fill('one');
  await expect.poll(() => count).toBe(1);
  await review.fill('two');
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  // Let the next debounce expire while the first request is still in flight.
  await page.clock.fastForward(2100);
  expect(count).toBe(1);
  release();
  await button(page,'Erneut versuchen').click();
  await synced(page);
  await second.getByLabel('Tagesrückblick').fill('conflicting edit');
  await expect(second.getByRole('alert')).toContainText('anderen Gerät');
  const download = second.waitForEvent('download');
  await button(second,'Backup exportieren').click();
  expect((await download).suggestedFilename()).toMatch(/\.diary$/);
  second.once('dialog', d => d.accept());
  await button(second,'Serverstand laden').click();
  await unlock(second);
  await expect(second.getByLabel('Tagesrückblick')).toHaveValue('two');
});

test('logout in another tab requires fresh login and allows recovery',async ({ page, context }) => {
  await create(page,'session');
  const second = await context.newPage();
  await second.goto('/');
  await page.route('**/api/vault', r => r.request().method()==='PATCH' ? r.abort() : r.continue());
  await page.getByLabel('Tagesrückblick').fill('session recovery');
  await button(second,'Abmelden').click();
  await expect(button(second,'Anmelden')).toBeVisible();
  await expect(button(page,'Anmelden')).toBeVisible();
  await page.unroute('**/api/vault');
  await login(page,'session');
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page,'Lokalen Stand öffnen').click();
  await synced(page);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('session recovery');
});

test('restore only after password, SQLite checks and confirmation', async ({page}) => {
  await create(page,'restore');
  const review = page.getByLabel('Tagesrückblick');
  await review.fill('old content');
  await button(page,'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page,'Backup herunterladen').click();
  const path = await (await download).path();
  await button(page,'Tagebuch').click();
  await review.fill('new content');
  await synced(page);
  await button(page,'Sicherung').click();
  const submit = async (value: string,file: string | Buffer=path) => {
    await page.getByLabel('Backup-Datei').setInputFiles(typeof file === 'string' ? file :
      { name:'bad.diary',mimeType:'application/octet-stream',buffer:file });
    await page.locator('#password').fill(value);
    await button(page,'Backup prüfen').click();
  };
  await submit('bad');
  await expect(page.getByRole('alert')).toContainText('Passwort falsch');
  const { derive, seal, unseal } = await import('../frontend/crypto');
  await submit(pass,Buffer.from(await seal(await derive(pass),new Uint8Array(4096))));
  await expect(page.getByRole('alert')).toContainText('SQLite-Struktur');
  page.once('dialog', d => d.dismiss());
  await submit(pass);
  await button(page,'Tagebuch').click();
  await expect(review).toHaveValue('new content');
  await button(page,'Sicherung').click();
  // Both older schemas must pass validation before migration.
  const SQL = await initSqlJs();
  const backup = await unseal(new Uint8Array(await readFile(path)),pass);
  const old = new SQL.Database(backup.plain);
  old.run("ALTER TABLE notes DROP COLUMN link_id; ALTER TABLE fields DROP COLUMN empty_icon; PRAGMA user_version=2;");
  const v2 = await seal(backup.secret, new Uint8Array(old.export()));
  page.once('dialog', d => d.accept());
  await submit(pass,Buffer.from(v2));
  await expect(review).toHaveValue('old content');
  await synced(page);
  await button(page,'Sicherung').click();
  old.run("ALTER TABLE notes DROP COLUMN folder; PRAGMA user_version=1;");
  old.run('INSERT INTO notes(title,body) VALUES (?,?)',['Original','Bestehende Notiz']);
  const migrated = await seal(backup.secret, new Uint8Array(old.export()));
  old.close();
  page.once('dialog', d => d.accept());
  await submit(pass,Buffer.from(migrated));
  await expect(review).toHaveValue('old content');
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(review).toHaveValue('old content');
  await button(page,'Notizen').click();
  await expect(page.locator('article')).toHaveText('Bestehende Notiz');
});

test('Markdown import, rename, export, delete, date shortcuts',async ({page}) => {
  await create(page,'notes');
  const date = page.getByLabel('Datum auswählen');
  await date.fill('2024-02-28');
  await button(page,'Nächster Tag').click();
  await expect(date).toHaveValue('2024-02-29');
  await page.getByLabel('Tagesrückblick').press('ArrowRight');
  await expect(date).toHaveValue('2024-02-29');
  await page.getByLabel('Tagesrückblick').blur();
  await page.keyboard.press('ArrowRight');
  await expect(date).toHaveValue('2024-03-01');
  for (let i=0; i<5; i++) await page.keyboard.press('ArrowLeft');
  await expect(date).toHaveValue('2024-02-25');
  for (let i=0; i<5; i++) await page.keyboard.press('ArrowRight');
  await expect(date).toHaveValue('2024-03-01');
  await button(page,'Notizen').click();
  await page.getByLabel('Markdown importieren').setInputFiles({
    name:'Probe.md',mimeType:'text/markdown',buffer:Buffer.from('## Überschrift')
  });
  await page.getByRole('combobox',{name:'Ordner',exact:true}).selectOption({label:'Neuer Ordner …'});
  await page.getByLabel('Ordnername').fill('Proben');
  await button(page,'Speichern').click();
  await expect(page.getByLabel('Markdown',{exact:true})).toHaveText('## Überschrift');
  await expect(button(page,'Metadaten bearbeiten')).toHaveAttribute('title','Metadaten bearbeiten');
  await button(page,'Metadaten bearbeiten').click();
  await expect(page.getByRole('heading',{name:'Metadaten bearbeiten'})).toBeVisible();
  await page.getByLabel('Titel').fill('Neu');
  await expect(page.getByRole('combobox',{name:'Ordner',exact:true}).locator('option:checked')).toHaveText('Proben');
  await button(page,'Speichern').click();
  const file = page.waitForEvent('download');
  await button(page,'Markdown exportieren').click();
  expect((await file).suggestedFilename()).toBe('Neu.md');
  page.once('dialog',d=>d.dismiss());
  await button(page,'Notiz löschen').click();
  page.once('dialog',d=>d.accept());
  await button(page,'Notiz löschen').click();
  await expect(page.getByText('Noch keine Notizen')).toBeVisible();
  await synced(page);
});

test('missing browser cache and failed upload block silent logout',async ({page}) => {
  await page.addInitScript(() => { Object.defineProperty(window,'indexedDB',{value:undefined}); });
  await create(page,'private');
  await page.route('**/api/vault', r => r.request().method()!=='GET' ? r.abort() : r.continue());
  await page.getByLabel('Tagesrückblick').fill('only in memory');
  await expect(page.getByRole('alert')).toContainText('Kein lokaler Speicher');
  await expect(page.getByRole('status')).toHaveText('Änderungen offen');
  page.once('dialog',d=>d.dismiss());
  const file = page.waitForEvent('download');
  await button(page,'Abmelden').click();
  expect((await file).suggestedFilename()).toMatch(/\.diary$/);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('only in memory');
  await page.unroute('**/api/vault');
  await button(page,'Erneut versuchen').click();
  await synced(page);
});

test('idle timeout and explicit lock across tabs',async ({page,context}) => {
  await page.clock.install();
  await create(page,'idle');
  await page.clock.fastForward(601000);
  await expect(button(page,'Entsperren')).toBeVisible();
  await unlock(page);
  const second = await context.newPage();
  await second.goto('/');
  await unlock(second);
  await button(page,'Sperren').click();
  await expect(button(second,'Entsperren')).toBeVisible();
});

test('release change blocks the app until confirmed',async ({page}) => {
  await page.goto('/');
  await expect(button(page,'Anmelden')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('diary.release.v1', JSON.stringify({release:'old',date:'01.01.2026'})));
  let loads = 0;
  page.on('request', r => { if (new URL(r.url()).pathname === '/assets/app.js') loads++; });
  await page.reload();
  await expect(page.getByRole('heading')).toContainText('01.01.2026');
  await button(page,'Nein, abbrechen').click();
  await expect(page.locator('#app')).toContainText('Abgebrochen');
  expect(loads).toBe(0);
  await page.reload();
  await button(page,'Ja, weiter').click();
  await expect(button(page,'Anmelden')).toBeVisible();
  await page.reload();
  await expect(button(page,'Anmelden')).toBeVisible();
  expect(loads).toBe(2);
});

test('resumed app detects a new release and reloads only after sync', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await create(page,'resume');
  const current = await page.locator('#app').getAttribute('data-release');
  const head = await page.request.head('/');
  expect(head.headers()['x-diary-release']).toBe(current);
  expect(head.headers()['cache-control']).toContain('no-store');
  for (const asset of ['boot.js','assets/app.js','assets/app.css','manifest.webmanifest']) {
    await expect(page.locator(`[href="./${asset}?v=${current}"],[src="./${asset}?v=${current}"]`)).toHaveCount(1);
  }
  const reload = button(page,'Neu laden');
  await expect(reload).toHaveCount(0);
  await page.route(/\/$/,route => route.request().method()==='HEAD'
    ? route.fulfill({status:200,headers:{'X-Diary-Release':'a'.repeat(64)}}) : route.continue());
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(reload).toBeVisible();
  const review = page.getByLabel('Tagesrückblick');
  await review.fill('Vor dem Update');
  await page.route('**/api/vault', r => r.abort());
  page.once('dialog',d=>d.accept());
  await reload.click();
  await expect(page.getByRole('alert')).toContainText('nicht erreichbar');
  await expect(review).toHaveValue('Vor dem Update');
  await page.unroute('**/api/vault');
  page.once('dialog',d=>d.accept());
  await reload.click();
  await unlock(page);
  await expect(review).toHaveValue('Vor dem Update');
  await button(page,'Sperren').click();
  await expect(button(page,'Entsperren')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  await expect(reload).toBeVisible();
  await reload.click();
  await expect(reload).toHaveCount(0);
  await expect(button(page,'Entsperren')).toBeVisible();
});

test('first login imports an encrypted backup without creating an empty vault', async ({page,context}) => {
  await create(page,'exporter');
  await page.getByLabel('Tagesrückblick').fill('Aus meiner Sicherung');
  await synced(page);
  await button(page,'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page,'Backup herunterladen').click();
  const file = await (await download).path();
  await button(page,'Abmelden').click();
  await expect(button(page,'Anmelden')).toBeVisible();

  await page.setViewportSize({width:375,height:812});
  await login(page,'firstimport');
  await button(page,'Backup importieren').click();
  await button(page,'Zurück zum leeren Tresor').click();
  await button(page,'Backup importieren').click();
  const stale = await context.newPage();
  await stale.goto('/');
  await button(stale,'Backup importieren').click();
  const writes: string[] = [];
  context.on('request',req => {
    if (['PUT','PATCH'].includes(req.method())) writes.push(req.headers()['if-match']);
  });
  const choose = page.getByLabel('Backup-Datei');
  const submit = async (target:Page, value:string) => {
    await target.getByLabel('Passwort des Backups',{exact:true}).fill(value);
    await button(target,'Backup prüfen').click();
  };
  await choose.setInputFiles({name:'defekt.diary',mimeType:'application/octet-stream',buffer:Buffer.alloc(10)});
  await submit(page,pass);
  await expect(page.getByRole('alert')).toContainText('Tresordatei');
  await choose.setInputFiles(file);
  await submit(page,'falsch');
  await expect(page.getByRole('alert')).toContainText('Passwort falsch');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  page.once('dialog',d=>d.dismiss());
  await submit(page,pass);
  await expect(button(page,'Backup prüfen')).toBeEnabled();
  expect(writes).toEqual([]);
  page.once('dialog',d=>d.accept());
  await submit(page,pass);
  await synced(page);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('Aus meiner Sicherung');
  await stale.getByLabel('Backup-Datei').setInputFiles(file);
  stale.once('dialog',d=>d.accept());
  await submit(stale,pass);
  await expect(stale.getByRole('alert')).toContainText('Inzwischen');
  await expect(button(stale,'Entsperren')).toBeVisible();
  expect(writes).toEqual(['0']);
  await page.reload();
  await unlock(page);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('Aus meiner Sicherung');
  await expect(button(page,'Backup importieren')).toHaveCount(0);
});

test('Markdown editor retains history across preview and completes local links, dates and lists', async ({page},info) => {
  const issues: string[] = [];
  page.on('pageerror', e => issues.push(e.message));
  page.on('console', m => { if (m.type()==='error') issues.push(m.text()); });
  page.on('request', r => {
    if (!r.url().startsWith('http://127.0.0.1:18746/') || r.postDataBuffer()?.includes('Essensplan')) issues.push('request');
  });
  await create(page,'editor');
  const date = page.getByLabel('Datum auswählen');
  await date.fill('2024-03-05');
  await date.blur();
  await page.keyboard.press('ArrowUp');
  await expect(date).toHaveValue('2024-02-27');
  await page.keyboard.press('ArrowDown');
  await expect(date).toHaveValue('2024-03-05');
  await button(page,'Zu den Notizen').click();
  for (const title of ['Einkauf','Essensplan']) {
    await button(page,'Neue Notiz').click();
    await page.getByLabel('Titel').fill(title);
    await button(page,'Speichern').click();
  }
  const editor = page.getByRole('textbox',{name:'Markdown',exact:true});
  const lines = editor.locator('.cm-line');
  const key = page.keyboard;
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control';
  await editor.click();
  await key.type('## Montag');
  await key.press('Enter');
  await key.type('Plan');
  await key.press('ArrowLeft');
  await key.type('e');
  await synced(page);
  await button(page,'Lesen').click();
  await expect(page.locator('article h2')).toHaveText('Montag');
  await expect(page.locator('article p')).toHaveText('Plaen');
  await button(page,'MD bearbeiten').click();
  await expect(editor).toBeFocused();
  await key.press(mod+'+z');
  await expect(lines).toHaveText(['## Montag','Plan']);
  await key.press(mod+'+Shift+z');
  await expect(lines).toHaveText(['## Montag','Plaen']);
  await key.type('X');
  await expect(lines).toHaveText(['## Montag','PlaeXn']);
  await key.press('Tab');
  await expect(editor).toBeFocused();
  await expect(lines.last()).toHaveJSProperty('textContent','PlaeX\tn');
  await key.press(mod+'+z');
  await expect(lines.last()).toHaveJSProperty('textContent','PlaeXn');
  await button(page,'Editor-Einstellungen').click();
  await expect(page.getByLabel('Tabulator am Cursor einfügen')).toBeChecked();
  await page.getByLabel('Ganze Zeile einrücken').check();
  await button(page,'Speichern').click();
  await expect(editor).toBeFocused();
  await key.press('Tab');
  await expect(lines.last()).toHaveJSProperty('textContent','  PlaeXn');
  await key.press('Shift+Tab');
  await key.press('Shift+Tab');
  await expect(editor).toBeFocused();
  await expect(lines.last()).toHaveJSProperty('textContent','PlaeXn');
  await key.press('Escape');
  await key.press('Tab');
  await expect(editor).not.toBeFocused();
  await editor.focus();
  await key.press(mod+'+a');
  await key.type('- Mi, 23.12.: Suppe');
  await key.press('Enter');
  const suggestion = page.locator('.cm-completionLabel');
  await expect(suggestion).toHaveText('Do, 24.12.:');
  await key.press('Tab');
  await key.type('[[Ein');
  await expect(suggestion.first()).toHaveText('Einkauf');
  await key.press('Enter');
  await expect(lines.last()).toHaveText(/^- Do, 24\.12\.: \[Einkauf\]\(diary-note:[a-f0-9-]+\)$/);
  await key.press('Enter');
  await expect(suggestion).toHaveText('Fr, 25.12.:');
  await key.press('Enter');
  await expect(lines.last()).toHaveText('');
  await button(page,'Wikilink').click();
  await suggestion.filter({hasText:'Einkauf'}).click();
  await expect(lines.last()).toHaveText(/^\[Einkauf\]\(diary-note:[a-f0-9-]+\)$/);
  await key.press('Enter');
  await key.type('1. Test');
  await key.press('Enter');
  await expect(lines.last()).toHaveText('2.');
  await key.press('Tab');
  await expect(lines.last()).toHaveJSProperty('textContent','   1. ');
  await key.press('Shift+Tab');
  await key.press('Enter');
  await key.type('- [x] Brot');
  await key.press('Enter');
  await expect(lines.last()).toHaveText('- [ ]');
  await key.press('Enter');
  await key.press('Enter');
  await key.type('@mor');
  await expect(suggestion).toHaveText('@morgen');
  await key.press('Enter');
  await expect(lines.last()).toHaveText(/^[A-Z][a-z], \d\d\.\d\d\.\d{4}$/);
  await button(page,'Tabelle einfügen').click();
  await button(page,'Datum einfügen').click();
  await page.getByLabel('Datum für die Notiz').fill('2024-02-29');
  await button(page,'Einfügen').click();
  await key.press('Tab');
  await key.type('Suppe');
  await button(page,'Ausrichten').click();
  await button(page,'+ Zeile').click();
  await button(page,'+ Spalte').click();
  await button(page,'Lesen').click();
  await expect(page.locator('article th')).toHaveCount(3);
  await expect(page.locator('article tbody tr')).toHaveCount(2);
  await expect(page.locator('article td')).toContainText(['Do, 29.02.2024','Suppe']);
  await button(page,'MD bearbeiten').click();
  await key.press(mod+'+z');
  await button(page,'Lesen').click();
  await expect(page.locator('article th')).toHaveCount(2);
  await button(page,'MD bearbeiten').click();
  for (const width of [1400,390]) {
    await page.setViewportSize({width,height:900});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath('editor-'+width+'.png'),fullPage:true});
  }
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page,'Notizen').click();
  await page.locator('.list button').filter({hasText:'Essensplan'}).click();
  await expect(page.locator('article')).toBeVisible();
  await button(page,'MD bearbeiten').click();
  await button(page,'Editor-Einstellungen').click();
  await expect(page.getByLabel('Ganze Zeile einrücken')).toBeChecked();
  await button(page,'Abbrechen').click();
  await expect(editor).toContainText('[Einkauf](diary-note:');
  expect(issues).toEqual([]);
});

test('upload waits for a pause, has a deadline and flushes on lock', async ({page}) => {
  await page.clock.install();
  await create(page,'debounce');
  await page.clock.pauseAt(new Date(Date.now()+3000));
  const uploads: string[] = [];
  page.on('request', r => {
    if (['PUT','PATCH'].includes(r.method())) uploads.push(r.headers()['if-match']);
  });
  const review = page.getByLabel('Tagesrückblick');
  await review.fill('one');
  await page.clock.runFor(1500);
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  await review.fill('two');
  await page.clock.runFor(1999);
  expect(uploads).toEqual([]);
  await page.clock.runFor(1);
  await synced(page);
  expect(uploads).toEqual(['1']);

  for (let i=0; i<10; i++) {
    await review.fill('continuous '+i);
    await page.clock.runFor(1000);
    if (i<9) expect(uploads).toEqual(['1']);
  }
  await synced(page);
  expect(uploads).toEqual(['1','2']);
  // Hold a checkpoint past the idle timer. Its older snapshot must never win the race.
  await page.evaluate(() => {
    const encrypt = crypto.subtle.encrypt.bind(crypto.subtle);
    const gate = new Promise<void>(resolve => window.addEventListener('resume-test',()=>resolve(),{once:true}));
    crypto.subtle.encrypt = async (...args) => {
      await gate;
      return encrypt(...args);
    };
  });
  await review.fill('intermediate');
  await page.clock.runFor(300);
  await review.fill('after slow checkpoint');
  await page.clock.runFor(2000);
  expect(uploads).toEqual(['1','2']);
  await page.evaluate(() => window.dispatchEvent(new Event('resume-test')));
  await synced(page);
  expect(uploads).toEqual(['1','2','3']);
  await review.fill('last edit');
  await button(page,'Sperren').click();
  await unlock(page);
  await expect(review).toHaveValue('last edit');
  await page.clock.runFor(11000);
  expect(uploads).toEqual(['1','2','3','4']);
});

test('full vault rejects growth and exports a restorable encrypted backup',async ({page},info) => {
  test.setTimeout(90000);
  const {unseal,seal} = await import('../frontend/crypto');
  const {writeFile} = await import('node:fs/promises');
  await create(page,'fullvault');
  const review = page.getByLabel('Tagesrückblick');
  await review.fill('Letzter gültiger Stand');
  await button(page,'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page,'Backup herunterladen').click();
  const seed = await unseal(new Uint8Array(await readFile(await (await download).path())),pass);
  const SQL = await initSqlJs();
  const db = new SQL.Database(seed.plain);
  db.run('ALTER TABLE notes DROP COLUMN link_id; PRAGMA user_version=3;');
  const used = Number(db.exec('PRAGMA page_count')[0].values[0][0]);
  // One overflow page carries 4092 bytes. Leave no spare pages for an expanding entry.
  db.run("INSERT INTO notes(title,body) VALUES ('Test',printf('%.*c',?, 'X'))",[(8191-used)*4092]);
  const plain = new Uint8Array(db.export());
  db.close();
  expect(plain.length).toBe(8191*4096);
  const path = info.outputPath('full.diary');
  await writeFile(path,await seal(seed.secret,plain));
  async function restore(file:string) {
    await page.getByLabel('Backup-Datei').setInputFiles(file);
    await page.locator('#password').fill(pass);
    page.once('dialog', d=>d.accept());
    await button(page,'Backup prüfen').click();
    await expect(review).toHaveValue('Letzter gültiger Stand',{timeout:15000});
  }
  await synced(page);
  const report = page.waitForResponse('**/api/upload-limit');
  await page.route('**/api/vault', r => r.fulfill({status:413}), {times:1});
  await restore(path);
  await expect(page.getByRole('alert')).toContainText('Upload zu groß');
  const response = await report;
  expect(response.status()).toBe(204);
  expect(response.request().postData()).toBeNull();
  await review.fill('X'.repeat(16000));
  await expect(page.getByRole('alert')).toContainText('Tresor voll');
  await expect(review).toHaveValue('Letzter gültiger Stand');
  const rescue = page.waitForEvent('download');
  await button(page,'Backup exportieren').click();
  const file = await (await rescue).path();
  const saved = await unseal(new Uint8Array(await readFile(file)),pass);
  expect(saved.plain.length).toBe(8191*4096);
  const check = new SQL.Database(saved.plain);
  expect(check.exec('PRAGMA integrity_check')[0].values[0][0]).toBe('ok');
  expect(check.exec('SELECT body FROM entries')[0].values[0][0]).toBe('Letzter gültiger Stand');
  expect(check.exec('SELECT length(body) FROM notes')[0].values[0][0]).toBe((8191-used)*4092);
  check.close();
  await button(page,'Erneut versuchen').click();
  await synced(page);
  await button(page,'Sicherung').click();
  await restore(file);
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(review).toHaveValue('Letzter gültiger Stand');
});

test('note links retain their target, refresh their label and respect deletion', async ({page}) => {
  await create(page,'links');
  await button(page,'Notizen').click();
  const editor = page.getByRole('textbox',{name:'Markdown',exact:true});
  async function add(title:string) {
    await button(page,'Neue Notiz').click();
    await page.getByLabel('Titel').fill(title);
    await button(page,'Speichern').click();
  }
  await add('Ziel');
  await button(page,'Metadaten bearbeiten').click();
  const folder = page.getByRole('combobox',{name:'Ordner',exact:true});
  await folder.selectOption({label:'Neuer Ordner …'});
  await page.getByLabel('Ordnername').fill('Archiv');
  await button(page,'Speichern').click();
  await add('Quelle');
  const filter = page.getByLabel('Ordner filtern');
  await filter.selectOption({label:'Ohne Ordner'});
  await expect(page.locator('.note-list button')).toHaveText(['Quelle']);
  await page.locator('.note-list button').click();
  await expect(filter.locator('option:checked')).toHaveText('Ohne Ordner');
  await filter.selectOption({label:'Alle Ordner'});
  await button(page,'MD bearbeiten').click();
  await editor.fill('[[Ziel]]\n\n`[[Ziel]]`');
  await page.locator('.note-list button').filter({hasText:'Ziel'}).click();
  await button(page,'Metadaten bearbeiten').click();
  await page.getByLabel('Titel').fill('Neuer Titel');
  await expect(folder.locator('option:checked')).toHaveText('Archiv');
  await button(page,'Speichern').click();
  await expect(page.getByText('Rückverweise')).toBeVisible();
  await page.locator('.note-list button').filter({hasText:'Quelle'}).click();
  await button(page,'MD bearbeiten').click();
  const lines = editor.locator('.cm-line');
  await expect(lines.first()).toHaveText(/^\[Ziel\]\(diary-note:[a-f0-9-]+\)$/);
  await expect(lines.last()).toHaveText('`[[Ziel]]`');
  const idLink = await lines.first().textContent();
  await button(page,'Lesen').click();
  await page.locator('article').getByRole('button',{name:'Ziel',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Neuer Titel',exact:true})).toBeVisible();
  await page.locator('.note-list button').filter({hasText:'Quelle'}).click();
  await button(page,'MD bearbeiten').click();
  await editor.press('Control+Home');
  await editor.press('Home');
  await editor.press('ArrowRight');
  await editor.press('ArrowRight');
  await button(page,'Wikilink').click();
  await expect(page.locator('.cm-completionLabel').first()).toHaveText('Neuer Titel');
  await page.keyboard.press('Enter');
  await expect(lines.first()).toHaveText(idLink!.replace('[Ziel]','[Neuer Titel]'));
  await page.locator('.note-list button').filter({hasText:'Neuer Titel'}).click();
  page.once('dialog',d=>d.accept());
  await button(page,'Notiz löschen').click();
  await add('Neuer Titel');
  await page.locator('.note-list button').filter({hasText:'Quelle'}).click();
  await button(page,'MD bearbeiten').click();
  await button(page,'Lesen').click();
  await page.locator('article').getByRole('button',{name:'Neuer Titel',exact:true}).click();
  await expect(page.getByRole('alert')).toContainText('nicht vorhanden');
  await expect(page.getByRole('heading',{name:'Quelle',exact:true})).toBeVisible();
});

test('encrypted pictures survive retry, reload, another device and full restore', async ({page,browser},info) => {
  test.setTimeout(80000);
  await create(page,'pictures');
  await button(page,'Zu den Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Fotos');
  await button(page,'Speichern').click();
  const editor = page.getByRole('textbox',{name:'Markdown',exact:true});
  await editor.fill('Start ');
  await synced(page);
  const puts: Buffer[] = [];
  let vaultWrites = 0;
  page.on('request',req=>{
    if (req.url().endsWith('/api/vault') && ['PATCH','PUT'].includes(req.method())) vaultWrites++;
    if (req.url().includes('/api/attachments/') && req.method()==='PUT') puts.push(req.postDataBuffer()!);
  });
  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width=2500; canvas.height=500;
    const c=canvas.getContext('2d')!;
    c.fillStyle='#5755ca'; c.fillRect(0,0,2500,500);
    return canvas.toDataURL('image/jpeg').split(',')[1];
  });
  await expect(page.getByLabel('Bild auswählen')).toBeHidden();
  const picker = page.waitForEvent('filechooser');
  await button(page,'Bild einfügen').click();
  await (await picker).setFiles({name:'invalid.jpg',mimeType:'image/jpeg',buffer:Buffer.from('<svg/>')});
  await expect(page.getByRole('alert')).toContainText('JPEG');
  await page.route('**/api/attachments/*',route=>route.abort(),{times:1});
  await page.getByLabel('Bild auswählen').setInputFiles({name:'private-name.jpg',mimeType:'image/jpeg',buffer:Buffer.from(image,'base64')});
  await expect(editor).toContainText('diary-image:');
  await page.keyboard.type('Indigo');
  await expect(page.getByRole('alert')).toContainText('Server nicht erreichbar');
  expect(vaultWrites).toBe(0);
  expect(puts[0].subarray(0,8).toString()).toBe('DIMG0001');
  expect(puts[0].includes('private-name')).toBe(false);
  await button(page,'Lesen').click();
  await expect(page.getByAltText('Indigo')).toHaveJSProperty('naturalWidth',2048);
  const rescue = page.waitForEvent('download');
  await button(page,'Backup exportieren').click();
  expect((await readFile(await (await rescue).path())).subarray(0,8).toString()).toBe('DIARY003');
  await page.reload();
  const locked = page.waitForEvent('download');
  await button(page,'Export').click();
  expect((await readFile(await (await locked).path())).includes(puts[0])).toBe(true);
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page,'Lokalen Stand öffnen').click();
  await synced(page);
  expect(puts[1].equals(puts[0])).toBe(true);
  await button(page,'Zu den Notizen').click();
  await button(page,'MD bearbeiten').click();
  const png = await readFile('templates/icon-192.png');
  let release!: () => void;
  const pause = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/attachments/*', async route => {
    await pause;
    await route.continue();
  },{times:1});
  const transfer = await page.evaluateHandle(data => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(data)],'icon.png',{type:'image/png'}));
    return transfer;
  },Array.from(png));
  const box = (await editor.boundingBox())!;
  await editor.dispatchEvent('drop',{dataTransfer:transfer,clientX:box.x+2,clientY:box.y+13});
  await expect(editor).toHaveText(/^!\[Bild\].*Start !\[Indigo\]/);
  await expect.poll(()=>puts.length).toBe(3);
  await editor.press('ControlOrMeta+a');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type(' Text');
  await expect(editor).toHaveText(/\) Text$/);
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  release();
  await synced(page);
  expect(puts).toHaveLength(3);
  async function preview(target: Page) {
    await button(target,'Zu den Notizen').click();
    await button(target,'Lesen').click();
    await expect(target.locator('article img')).toHaveCount(2);
    await expect(target.locator('article')).toContainText('Text');
    await expect(target.getByAltText('Indigo')).toHaveJSProperty('naturalWidth',2048);
  }
  const other = await browser.newPage({viewport:{width:390,height:844}});
  await login(other,'pictures');
  await unlock(other);
  await preview(other);
  await other.screenshot({path:info.outputPath('mobile-images.png'),fullPage:true});
  await other.close();
  await button(page,'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page,'Backup herunterladen').click();
  const file = await readFile(await (await download).path());
  expect(file.includes('Indigo')).toBe(false);
  expect(file.includes(puts[0])).toBe(true);
  await button(page,'Abmelden').click();
  await button(page,'Anmelden').waitFor();
  await login(page,'album');
  await button(page,'Backup importieren').click();
  async function restore(buffer:Buffer) {
    await page.getByLabel('Backup-Datei').setInputFiles({name:'images.diary',mimeType:'application/octet-stream',buffer});
    await page.locator('#password').fill(pass);
    await button(page,'Backup prüfen').click();
  }
  await restore(file.subarray(0,-1));
  await expect(page.getByRole('alert')).toContainText('fehlen');
  const broken = Buffer.from(file);
  broken[broken.length-1]^=1;
  await restore(broken);
  await expect(page.getByRole('alert')).toContainText('beschädigt');
  page.once('dialog',d=>d.accept());
  await restore(file);
  await synced(page);
  await page.reload();
  await unlock(page);
  await preview(page);
  await button(page,'Sicherung').click();
  page.once('dialog',d=>d.accept());
  await restore(file);
  await preview(page);
  await synced(page);
});

test('nested lists use sibling dates and unwind one level at a time', async ({page}) => {
  await create(page,'nested');
  await button(page,'Zu den Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Reise');
  await button(page,'Speichern').click();
  const editor = page.getByRole('textbox',{name:'Markdown',exact:true});
  const last = editor.locator('.cm-line').last();
  const suggestion = page.locator('.cm-completionLabel');
  const key = page.keyboard;
  await editor.click();
  await key.type('- 30.12.2026: Reise');
  await key.press('Enter');
  await expect(suggestion).toHaveText('31.12.2026:');
  await button(page,'Einrücken').click();
  await expect(last).toHaveJSProperty('textContent','  - ');
  await expect(suggestion).toHaveCount(0);
  await key.type('01.02.2026: Ticket');
  await key.press('Enter');
  await expect(suggestion).toHaveText('02.02.2026:');
  await key.press('Shift+Tab');
  await expect(last).toHaveJSProperty('textContent','- ');
  await expect(suggestion).toHaveText('31.12.2026:');
  await key.press('Tab');
  await key.type('Ziel');
  await key.press('Enter');
  await key.press('Enter');
  await key.type('@24.12.2026');
  await expect(suggestion).toHaveText('@24.12.2026');
  await key.press('Enter');
  await expect(last).toHaveText('Do, 24.12.2026');
  await key.press('Enter');
  await key.type('a@mo');
  await expect(suggestion).toHaveCount(0);
});

test('quiet date hints, mobile register and calendar tables', async ({page},info) => {
  const issues: string[] = [];
  page.on('pageerror', e=>issues.push(e.message));
  await create(page,'calendarplan');
  await button(page,'Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Reiseplanung');
  await button(page,'Speichern').click();
  const editor = page.getByRole('textbox',{name:'Markdown',exact:true});
  const key = page.keyboard;
  const hint = page.locator('.date-hint');
  await editor.click();
  await key.type('@d+3');
  await expect(page.locator('.cm-completionLabel')).toHaveText('@d+3');
  await key.press('Enter');
  await expect(editor).toHaveText(/^[A-Z][a-z], \d\d\.\d\d\.\d{4}$/);
  await key.press('ControlOrMeta+a');
  await key.type('- Montag, 21.12.2026: [Salatrezept](diary-note:example)');
  await key.press('Enter');
  await key.type('Dienstag');
  await expect(hint).toHaveText('Dienstag, 22.12.2026');
  await key.type(', ');
  await expect(hint).toHaveText('Dienstag, 22.12.2026');
  await key.type('22.');
  await expect(hint).toHaveText('Dienstag, 22.12.2026');
  await key.press('ControlOrMeta+Enter');
  await expect(editor.locator('.cm-line').last()).toHaveText('- Dienstag, 22.12.2026');
  await key.press('ControlOrMeta+a');
  await key.type('- So, 20.12.2026: Start');
  await key.press('Enter');
  await key.type('Mo, 21.');
  await expect(hint).toHaveText('Mo, 21.12.2026');
  await page.screenshot({path:info.outputPath('hint.png')});
  await key.press('ControlOrMeta+Enter');
  await expect(editor.locator('.cm-line').last()).toHaveText('- Mo, 21.12.2026');
  await key.press('ControlOrMeta+z');
  await expect(editor.locator('.cm-line').last()).toHaveText('- Mo, 21.');
  await key.type(' Termin');
  await expect(hint).toHaveCount(0);
  await key.press('Enter');
  await key.press('Enter');
  await button(page,'Tabelle einfügen').click();
  await key.type('So, 20.12.2026');
  await button(page,'+ Zeile').click();
  await key.type('21.');
  await expect(hint).toHaveText('21.12.2026');
  await hint.click();
  await expect(editor).toContainText('21.12.2026');
  await button(page,'Datum einfügen').click();
  await button(page,'Zeitraum').click();
  await button(page,'Spalte füllen').click();
  await expect(page.getByRole('alert')).toContainText('überschreiben');
  await button(page,'Datum einfügen').click();
  await button(page,'+ Zeile').click();
  async function range() {
    await button(page,'Datum einfügen').click();
    await button(page,'Zeitraum').click();
    await page.getByLabel('Datum für die Notiz').fill('2024-02-28');
    await page.getByLabel('Bis einschließlich').fill('2024-03-01');
  }
  await range();
  await button(page,'Spalte füllen').click();
  await button(page,'Lesen').click();
  await expect(page.locator('article tbody tr')).toHaveCount(5);
  await expect(page.locator('article')).toContainText('Do, 29.02.2024');
  await button(page,'MD bearbeiten').click();
  await key.press('ControlOrMeta+z');
  await expect(editor).not.toContainText('29.02.2024');
  await key.press('ControlOrMeta+a');
  await key.press('Backspace');
  await page.setViewportSize({width:390,height:844});
  await button(page,'Hilfe zum Editor').click();
  const help = page.getByRole('dialog',{name:'Schreibhilfe'});
  await help.getByText('Datum und Wochentage').click();
  await expect(help).toContainText('Freitags in drei Tagen, montags in sieben');
  await expect(help).toContainText('@d+3');
  await page.screenshot({path:info.outputPath('help.png')});
  await key.press('Escape');
  await expect(help).toBeHidden();
  await range();
  await page.screenshot({path:info.outputPath('range.png'),fullPage:true});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await button(page,'Tabelle anlegen').click();
  await button(page,'Lesen').click();
  await expect(page.locator('article tbody tr')).toHaveCount(3);
  await page.getByRole('button',{name:/Liste \(/}).click();
  await expect(page.getByLabel('Notizen durchsuchen')).toBeVisible();
  expect(issues).toEqual([]);
});

test.describe('mobile note editor',()=>{
  test.use({hasTouch:true,viewport:{width:360,height:800}});
  test('tap a date in the second column and dismiss hints without inserting',async ({page})=>{
    await create(page,'datephone');
    await button(page,'Notizen').tap();
    await button(page,'Neue Notiz').tap();
    await page.getByLabel('Titel').fill('Termine');
    await button(page,'Speichern').tap();
    await button(page,'Hilfe zum Editor').tap();
    await page.getByText('Datum und Wochentage').tap();
    await button(page,'Hilfe schließen').tap();
    const editor = page.getByLabel('Markdown',{exact:true});
    const key = page.keyboard;
    const hint = page.locator('.date-hint');
    await editor.tap();
    await key.type('Mo, 21.');
    await expect(hint).toBeVisible();
    await key.press('Escape');
    await expect(hint).toHaveCount(0);
    await expect(editor).toHaveText('Mo, 21.');
    await key.press('ControlOrMeta+a');
    await key.insertText('| Ort | Termin |\n| --- | --- |\n| A \\| B | 31.12.2031 |\n| C |  |');
    await key.press('ArrowLeft');
    await key.press('ArrowLeft');
    await key.type('01.');
    await expect(hint).toHaveText('01.01.2032');
    await hint.tap();
    await button(page,'Lesen').tap();
    await expect(page.locator('article td')).toHaveText(['A | B','31.12.2031','C','01.01.2032']);
    await button(page,'MD bearbeiten').tap();
    await key.press('ControlOrMeta+a');
    await button(page,'Ausschneiden und in neue Notiz einfügen').tap();
    await expect(page.locator('.selection-preview')).toContainText('Ort');
    await button(page,'Abbrechen').tap();
    await expect(editor).toContainText('01.01.2032');
  });
});

test('move three Markdown lines only on confirmation and preserve the source on cancel',async ({page},info)=>{
  await create(page,'extract');
  await button(page,'Notizen').click();
  const lines = ['Davor','## Abschnitt','- Käse 🧀','- Brot','Danach'];
  await page.getByLabel('Markdown importieren').setInputFiles({
    name:'Quelle.md',mimeType:'text/markdown',buffer:Buffer.from(lines.join('\r\n'))
  });
  const folder = page.getByRole('combobox',{name:'Ordner',exact:true});
  const leaveLink = page.getByRole('checkbox',{name:'Link zur neuen Notiz hinterlassen'});
  await expect(leaveLink).toHaveCount(0);
  await folder.selectOption({label:'Neuer Ordner …'});
  await page.getByLabel('Ordnername').fill('Reise');
  await button(page,'Speichern').click();
  const editor = page.getByLabel('Markdown',{exact:true});
  const move = button(page,'Ausschneiden und in neue Notiz einfügen');
  await editor.focus();
  const key = page.keyboard;
  await key.press('ControlOrMeta+a');
  await key.press('ArrowLeft');
  await key.press('ArrowDown');
  await key.press('Shift+ArrowDown');
  await key.press('Shift+ArrowDown');
  await expect(move).toHaveCount(0);
  await key.press('Shift+ArrowDown');
  await move.click();
  await expect(page.getByLabel('Titel')).toBeFocused();
  await expect(folder.locator('option:checked')).toHaveText('Reise');
  await expect(page.locator('.selection-preview p')).toHaveText('Inhalt zu Beginn: ## Abschnitt - Käse 🧀 - Brot');
  await expect(leaveLink).not.toBeChecked();
  await leaveLink.check();
  await button(page,'Abbrechen').click();
  await expect(editor).toBeFocused();
  await expect(editor.locator('.cm-line')).toHaveText(lines);
  await expect(move).toBeVisible();
  await page.setViewportSize({width:360,height:800});
  await move.click();
  await expect(leaveLink).not.toBeChecked();
  await page.getByLabel('Titel').fill('Quelle');
  await button(page,'Speichern').click();
  await expect(page.getByRole('alert')).toContainText('schon');
  await page.getByLabel('Titel').fill('Einkauf');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('move.png'),fullPage:true});
  await button(page,'Speichern').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1,4),'']);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page,'Notizen').click();
  await page.locator('.note-list button').filter({hasText:'Quelle'}).click();
  await button(page,'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText(['Davor','Danach']);

  await page.setViewportSize({width:1200,height:900});
  await editor.fill(lines.join('\n'));
  await key.press('ControlOrMeta+a');
  await key.press('ArrowLeft');
  await key.press('ArrowDown');
  for (let i=0;i<3;i++) await key.press('Shift+ArrowDown');
  await move.click();
  await leaveLink.check();
  await page.getByLabel('Titel').fill('Packliste');
  await button(page,'Speichern').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1,4),'']);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page,'Notizen').click();
  await page.locator('.note-list button').filter({hasText:'Quelle'}).click();
  await button(page,'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText(['Davor',/^\[Packliste\]\(diary-note:[a-f0-9-]{36}\)$/,'Danach']);
  await button(page,'Lesen').click();
  await page.locator('article').getByRole('button',{name:'Packliste'}).click();
  await button(page,'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1,4),'']);
});

test('profile artwork, automatic palette, contrast and account isolation',async ({page},info)=>{
  await login(page,'profile');
  const edit = button(page,'Willkommensbild ändern');
  await page.locator('.art').hover();
  await edit.click();
  const dialog = page.getByRole('dialog',{name:'Profil und Farben'});
  await button(page,'Nordlicht').click();
  await expect(dialog).toHaveAttribute('data-theme','mint');
  await page.screenshot({path:info.outputPath('profile.png')});
  await button(page,'Abbrechen').click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.art > .lake')).toBeVisible();
  await page.setViewportSize({width:375,height:760});
  await edit.click();
  const file = dialog.locator('input[type=file]');
  await file.setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('<svg/>')});
  await expect(dialog.getByRole('alert')).toBeVisible();
  const green = await page.evaluate(()=>{
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')!;
    ctx.fillStyle='#22cc66'; ctx.fillRect(0,0,300,150);
    return canvas.toDataURL().split(',')[1];
  });
  await file.setInputFiles({name:'green.png',mimeType:'image/png',buffer:Buffer.from(green,'base64')});
  await expect(dialog).toHaveAttribute('data-theme','mint');
  await expect(dialog.locator('img')).toBeVisible();
  await page.screenshot({path:info.outputPath('phone.png')});
  expect(await dialog.evaluate(el=>el.scrollWidth <= el.clientWidth)).toBe(true);
  await button(page,'Speichern').click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.art > .scene img')).toHaveAttribute('src',/^blob:/);
  await expect(page.locator('html')).toHaveAttribute('data-theme','mint');
  await setupVault(page);
  const selected = page.locator('.day[aria-pressed=true]');
  const day = await selected.getAttribute('aria-label');
  await button(page,'Profil und Farben').click();
  await dialog.press('ArrowLeft');
  await expect(selected).toHaveAttribute('aria-label',day!);
  for (const [name,theme] of Object.entries({Indigo:'indigo',Beere:'berry',Bernstein:'amber',Minze:'mint',Ozean:'ocean'})) {
    await button(page,name).click();
    await expect(dialog).toHaveAttribute('data-theme',theme);
    const ratios = await dialog.evaluate(el=>{
      const ctx=document.createElement('canvas').getContext('2d')!;
      const luminance=(color:string)=>{
        ctx.fillStyle=color; ctx.fillRect(0,0,1,1);
        const [r,g,b]=Array.from(ctx.getImageData(0,0,1,1).data,x=>x/255)
          .map(c=>c<=0.04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
        return .2126*r+.7152*g+.0722*b+.05;
      };
      const styles=getComputedStyle(el);
      const lum=(key:string)=>luminance(styles.getPropertyValue('--'+key).trim());
      return [lum('primary')/lum('on-primary'),lum('soft')/lum('surface'),
        lum('accent')/lum('selected'),lum('contrast')/lum('surface')];
    });
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  }
  await button(page,'Speichern').click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','ocean');
  await expect(page.locator('.art > .scene img')).toBeVisible();
  const csrf=(await (await page.request.get('/api/session')).json()).csrf;
  expect((await page.request.get('/api/profile')).status()).toBe(403);
  const put=(data:object)=>page.request.put('/api/profile',{headers:{'X-CSRF-Token':csrf},data});
  expect((await put({art:'lake',scheme:'auto',revision:0})).status()).toBe(409);
  expect((await put({art:'photo',photo:'abc',scheme:'auto',revision:2})).status()).toBe(400);
  await edit.click();
  await button(page,'Abendrot').click();
  await button(page,'Aus Bild wählen · Bernstein').click();
  await button(page,'Speichern').click();
  await expect(page.locator('.art > .dawn')).toBeVisible();
  await button(page,'Abmelden').click();
  await button(page,'Anmelden').waitFor();
  await login(page,'otherprofile');
  await expect(edit).toBeEnabled();
  await expect(page.locator('.art > .lake')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme','indigo');
});

test('copy weekly plan, continue daily, adjust pasted dates and undo',async ({page},info)=>{
  await create(page,'datecopy');
  await button(page,'Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Wochenplan');
  await button(page,'Speichern').click();
  const editor=page.getByLabel('Markdown',{exact:true});
  const key=page.keyboard;
  const lines=editor.locator('.cm-line');
  const original=['- MO, 21.12.2026: A','- MI, 23.12.2026: B','- FR, 25.12.2026: C'];
  const paste=async (text:string)=>editor.evaluate((el,text)=>{
    const data=new DataTransfer();
    data.setData('text/plain',text);
    el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
  },text);
  await editor.click();
  await paste(original.join('\n'));
  await button(page,'Beibehalten').click();
  await key.press('Enter');
  await expect(page.locator('.cm-completionLabel')).toHaveText('MO, 28.12.2026:');
  await key.press('Escape');
  await key.press('ControlOrMeta+z');
  await expect(lines).toHaveText(original);
  await key.press('ControlOrMeta+a');
  await button(page,'Zeitraum kopieren').click();
  await page.getByLabel('Erstes Datum').fill('2027-01-15');
  await button(page,'Abbrechen').click();
  await button(page,'Zeitraum kopieren').click();
  await expect(page.getByLabel('Erstes Datum')).toHaveValue('2026-12-28');
  await button(page,'Kopie einfügen').click();
  await expect(lines).toHaveText([...original,'- MO, 28.12.2026: A','- MI, 30.12.2026: B','- FR, 01.01.2027: C']);
  await key.press('ControlOrMeta+z');
  await expect(lines).toHaveText(original);
  await key.press('ControlOrMeta+a');
  await button(page,'Zeitraum kopieren').click();
  await button(page,'Täglich fortsetzen').click();
  await button(page,'Kopie einfügen').click();
  await expect(lines).toHaveText([...original,'- SA, 26.12.2026: A','- SO, 27.12.2026: B','- MO, 28.12.2026: C']);
  await key.press('ControlOrMeta+a');
  await paste('| Plan | Tag |\n| --- | --- |\n| A | 2024-02-28 |\n| B | 2024-02-29 |');
  await button(page,'Eingefügte Daten anpassen').click();
  await page.getByLabel('Erstes Datum').fill('2025-02-28');
  await button(page,'Übernehmen').click();
  await expect(editor).toContainText('2025-03-01');
  await key.press('ControlOrMeta+z');
  await expect(editor).toContainText('2024-02-29');
  await key.press('ControlOrMeta+a');
  await page.setViewportSize({width:360,height:800});
  await button(page,'Zeitraum kopieren').click();
  const dialog=page.getByRole('dialog',{name:'Zeitraum anpassen'});
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('copy-mobile.png')});
  await button(page,'Kopie einfügen').click();
  await expect(lines).toHaveCount(6);
  await expect(lines.last()).toContainText('2024-03-07');
  for (const ambiguous of ['- 01.01.2026\n- 31.02.2026\n- 03.03.2026',
    '| A | B |\n| --- | --- |\n| 01.02.2026 | 02.02.2026 |\n| 03.02.2026 | 04.02.2026 |']) {
    await key.press('ControlOrMeta+a');
    await paste(ambiguous);
    await expect(button(page,'Eingefügte Daten anpassen')).toHaveCount(0);
  }
  await key.press('ControlOrMeta+a');
  await paste('```\n2026-01-01\n2026-01-02\n```');
  await expect(button(page,'Eingefügte Daten anpassen')).toHaveCount(0);
});

test('Markdown image dimensions, safe suffix handling and standalone help',async ({page,context},info)=>{
  const issues:string[]=[];
  page.on('pageerror',err=>issues.push(err.message));
  page.on('request',req=>{ if (req.url().startsWith('https://')) issues.push('remote request'); });
  await create(page,'sizes');
  await button(page,'Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Bildgrößen');
  await button(page,'Speichern').click();
  const editor=page.getByLabel('Markdown',{exact:true});
  await editor.click();
  const png = await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=800; canvas.height=400;
    return canvas.toDataURL().split(',')[1];
  });
  await page.getByLabel('Bild auswählen').setInputFiles({name:'bild.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await expect(editor).toContainText('diary-image:');
  const raw=await editor.innerText();
  const ref = raw.trim();
  const lines=[
    ref+'{width=320}',ref+'{height=60}',ref+'{width=320 height=100}',ref+'{height=180 width=90}',
    ref+'{width=0}',ref+'{width=4097}',ref+'{width=33 width=22}',ref+'{width=10 onload=alert(1)}',
    '`'+ref+'{width=100}`','![Extern](https://example.org/pixel.png){width=33}'
  ];
  await editor.fill(lines.join('\n\n'));
  await button(page,'Lesen').click();
  const images=page.locator('article img');
  await expect(images).toHaveCount(8);
  for (const [i,width] of [320,120,200,90].entries()) {
    await expect(images.nth(i)).toHaveJSProperty('width',width);
    await expect(images.nth(i)).toHaveJSProperty('height',width/2);
  }
  for (const suffix of ['{width=0}','{width=4097}','{width=33 width=22}','{width=10 onload=alert(1)}']) {
    await expect(page.locator('article')).toContainText(suffix);
  }
  await expect(page.locator('article code')).toContainText(ref+'{width=100}');
  await expect(page.locator('article [onload],article [style]')).toHaveCount(0);
  await page.setViewportSize({width:360,height:800});
  await expect.poll(()=>images.first().evaluate(img=>img.getBoundingClientRect().width)).toBeLessThan(320);
  await button(page,'MD bearbeiten').click();
  await button(page,'Hilfe zum Editor').click();
  const help=page.getByRole('dialog',{name:'Schreibhilfe'});
  await expect(help.locator('.format-guide')).toContainText('{width=320}');
  await page.screenshot({path:info.outputPath('compact.png')});
  const opened=context.waitForEvent('page');
  await help.getByRole('link',{name:/Ausführliche Anleitung/}).click();
  const guide=await opened;
  await expect(guide.getByRole('heading',{name:'Schreibhilfe'})).toBeVisible();
  await expect(guide.locator('main')).toContainText('{height=180}');
  expect(await guide.evaluate(()=>window.opener===null && !performance.getEntriesByType('resource').some(r=>r.name.includes('/api/')))).toBe(true);
  await guide.close();
  expect(issues).toEqual([]);
});

test('image retention respects Undo and an older offline draft survives pruning on another device',async ({page,browser})=>{
  test.setTimeout(80000);
  await create(page,'retention');
  await button(page,'Zu den Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Reise');
  await button(page,'Speichern').click();
  const editor=page.getByLabel('Markdown',{exact:true});
  await editor.click();
  let ciphertext:Buffer|undefined;
  const lists:string[]=[];
  page.on('request',req=>{
    if (req.url().includes('/api/attachments/') && req.method()==='PUT') ciphertext=req.postDataBuffer()!;
    if (req.url().endsWith('/api/vault') && ['PUT','PATCH'].includes(req.method())) lists.push(req.headers()['x-diary-images']);
  });
  await page.getByLabel('Bild auswählen').setInputFiles('templates/icon-192.png');
  await expect(editor).toContainText('diary-image:');
  await synced(page);
  expect(ciphertext).toBeTruthy();
  const original=await editor.innerText();
  await editor.press('ControlOrMeta+a');
  await editor.press('Backspace');
  await synced(page);
  expect(lists.at(-1)).toBe('unchanged');
  await editor.press('ControlOrMeta+z');
  await expect(editor).toHaveText(original);
  await synced(page);
  const old=await browser.newPage();
  try {
    await login(old,'retention');
    let requests=0;
    await old.route('**/api/attachments/*',route=>{ requests++; return route.fulfill({status:404}); });
    await unlock(old);
    expect(requests).toBe(0);
    await old.route('**/api/vault',r=>['PUT','PATCH'].includes(r.request().method())?r.abort():r.continue());
    await old.getByLabel('Tagesrückblick').fill('Offline-Änderung');
    await expect(old.getByRole('status')).toHaveText('Lokal verschlüsselt');
    await editor.press('ControlOrMeta+a');
    await editor.press('Backspace');
    await synced(page);
    await page.reload();
    await button(page,'Entsperren').waitFor();
    await page.setViewportSize({width:375,height:740});
    // Simulate a slow device and delay the scan's cooperative yield.
    await page.evaluate(()=>{
      const now=performance.now.bind(performance);
      let extra=0;
      performance.now=()=>now()+(extra+=12);
      const schedule=window.setTimeout.bind(window);
      window.setTimeout=((fn:TimerHandler,ms?:number,...args:unknown[])=>schedule(fn,ms===0 && typeof fn==='function' && fn.name==='' ? 1500 : ms,...args)) as typeof window.setTimeout;
    });
    const writes=lists.length;
    await unlock(page);
    await expect(page.getByRole('progressbar',{name:'Bildverweise prüfen'})).toBeVisible();
    await button(page,'Einklappen').click();
    await button(page,'Meldungen (1)').click();
    await button(page,'Abbrechen').click();
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    await page.waitForTimeout(1700);
    expect(lists.length).toBe(writes);
    await page.reload();
    await unlock(page);
    await expect.poll(()=>lists.at(-1)).toMatch(/^[a-f0-9]{64}$/);
    await old.reload();
    await button(old,'Export').click();
    await expect(old.getByRole('alert')).toContainText('Backup unvollständig');
    await old.unroute('**/api/vault');
    await old.locator('.drafts .row button').first().click();
    await old.locator('#password').fill(pass);
    await button(old,'Lokalen Stand öffnen').click();
    await expect(old.getByRole('alert')).toContainText('anderen Gerät');
    await button(old,'Zu den Notizen').click();
    await button(old,'Lesen').click();
    await expect(old.locator('article')).toContainText('nicht verfügbar');
    await old.unroute('**/api/attachments/*');
    await button(old,'MD bearbeiten').click();
    await button(old,'Lesen').click();
    await expect(old.locator('article img')).toHaveJSProperty('naturalWidth',192);
  } finally { await old.close(); }
});

test('session expiry in profile returns to login and open vault preserves a draft',async ({page,context})=>{
  await create(page,'expiry');
  await button(page,'Sperren').click();
  await page.locator('.art').hover();
  await button(page,'Willkommensbild ändern').click();
  await button(page,'Nordlicht').click();
  await context.clearCookies();
  await button(page,'Speichern').click();
  await expect(button(page,'Anmelden')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await login(page,'expiry');
  await unlock(page);
  await context.clearCookies();
  await page.getByLabel('Tagesrückblick').fill('Entwurf nach Ablauf');
  await expect(button(page,'Anmelden')).toBeVisible();
  await login(page,'expiry');
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page,'Lokalen Stand öffnen').click();
  await synced(page);
  await expect(page.getByLabel('Tagesrückblick')).toHaveValue('Entwurf nach Ablauf');
});

test('desktop file drag over blank editor space and reading view',async ({page})=>{
  await create(page,'dropfiles');
  await button(page,'Notizen').click();
  await button(page,'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Fotos');
  await button(page,'Speichern').click();
  const editor=page.getByRole('textbox',{name:'Markdown',exact:true});
  await editor.fill('Ausflug');
  const session=await page.context().newCDPSession(page);
  async function drop(selector:string) {
    const area=page.locator(selector);
    await area.scrollIntoViewIfNeeded();
    const box=(await area.boundingBox())!;
    const position={x:box.x+box.width/2,y:box.y+box.height-12};
    const data={items:[],files:[process.cwd()+'/templates/icon-192.png'],dragOperationsMask:1};
    for (const type of ['dragEnter','dragOver'] as const) {
      await session.send('Input.dispatchDragEvent',{type,...position,data});
    }
    await expect(page.locator('.drop-label')).toBeVisible();
    await session.send('Input.dispatchDragEvent',{type:'drop',...position,data});
    await expect(page.locator('.drop-label')).toHaveCount(0);
  }
  await drop('.cm-editor');
  await expect(editor).toContainText('diary-image:');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page,'Notizen').click();
  await expect(page.locator('article img')).toHaveJSProperty('naturalWidth',192);
  await drop('article');
  await expect(editor).toHaveText(/diary-image:.*diary-image:/s);
  await editor.press('ControlOrMeta+z');
  await button(page,'Lesen').click();
  await expect(page.locator('article img')).toHaveCount(1);
  await session.detach();
});

test('calendar links from notes open absolute journal days and return to the source',async ({page})=>{
  await create(page,'daylinks');
  await button(page,'Notizen').click();
  for (const name of ['Anfang','Wochenplan']) {
    await button(page,'Neue Notiz').click();
    await page.getByLabel('Titel').fill(name);
    await button(page,'Speichern').click();
  }
  const editor=page.getByRole('textbox',{name:'Markdown',exact:true});
  await editor.fill('[Ungültig](diary-day:2025-02-29) [Relativ](diary-day:gestern) `[Code](diary-day:2026-01-01)` ');
  await editor.press('ControlOrMeta+End');
  await page.keyboard.type('[[29.02.2024');
  await expect(page.locator('.cm-completionLabel').first()).toHaveText('Do, 29.02.2024');
  await page.keyboard.press('Enter');
  await expect(editor).toContainText('[Do, 29.02.2024](diary-day:2024-02-29)');
  await button(page,'Datum einfügen').click();
  const linked=page.getByLabel('Mit Tagebuch verlinken');
  await expect(linked).not.toBeChecked();
  await linked.check();
  await page.getByLabel('Datum für die Notiz').fill('2026-12-31');
  await button(page,'Einfügen').click();
  await expect(editor).toContainText('diary-day:2026-12-31');
  await editor.press('ControlOrMeta+z');
  await expect(editor).not.toContainText('diary-day:2026-12-31');
  await page.setViewportSize({width:390,height:844});
  await button(page,'Datum einfügen').click();
  await button(page,'Zeitraum').click();
  await linked.check();
  await page.getByLabel('Datum für die Notiz').fill('2026-12-31');
  await page.getByLabel('Bis einschließlich').fill('2027-01-01');
  await button(page,'Tabelle anlegen').click();
  await button(page,'Lesen').click();
  const article=page.locator('article');
  await expect(article.locator('button')).toHaveCount(3);
  await expect(article.locator('a')).toHaveCount(0);
  const url=page.url();
  for (const [label,day] of [['Do, 29.02.2024','2024-02-29'],['Fr, 01.01.2027','2027-01-01']]) {
    await article.getByRole('button',{name:label}).click();
    await expect(page.getByLabel('Datum auswählen')).toHaveValue(day);
    await expect(page.locator('.day[aria-pressed=true]')).toHaveCount(1);
    await expect(page).toHaveURL(url);
    await button(page,'Notizen').click();
    await expect(page.getByRole('heading',{name:'Wochenplan'})).toBeVisible();
  }
});
