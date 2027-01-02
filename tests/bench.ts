import { test, expect } from '@playwright/test';
import { unseal } from '../frontend/crypto';
// Exercise the German UI, including the release prompt before app startup.
test.use({
  storageState: {
    cookies: [],
    origins: [
      { origin: 'http://127.0.0.1:18746', localStorage: [{ name: 'diary.language', value: 'de' }] },
    ],
  },
});

test('single character edits on loopback', async ({ page }) => {
  test.setTimeout(150000);
  page.on('response', (r) => {
    if (!r.ok()) console.log(r.status(), r.url());
  });
  let uploadBytes = 0;
  page.on('request', (r) => {
    if (['PUT', 'PATCH'].includes(r.method())) uploadBytes = r.postDataBuffer()?.length ?? 0;
  });
  const password = 'test-vault-for-bench';
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const saved = () =>
    expect(page.getByRole('status'))
      .toHaveText('Synchronisiert', { timeout: 15000 })
      .catch(async (e) => {
        console.log(await page.getByRole('alert').allTextContents());
        throw e;
      });
  await page.goto('/');
  await page.getByLabel('Benutzername').fill('bench');
  await page.getByLabel('Login-Passwort', { exact: true }).fill('local-test-password');
  await click('Anmelden');
  await page.locator('#password').fill(password);
  await page.locator('#confirm').fill(password);
  await click('Tresor anlegen');
  await saved();
  const { csrf } = await (await page.request.get('/api/session')).json();
  async function bytes() {
    const response = await page.request.get('/api/vault', { headers: { 'X-CSRF-Token': csrf } });
    return new Uint8Array(await response.body());
  }

  let serial = 0;
  async function grow(kib: number) {
    await click('Notizen');
    await page.getByLabel('Markdown importieren').setInputFiles({
      name: 'probe' + ++serial + '.md',
      mimeType: 'text/markdown',
      buffer: Buffer.alloc(kib * 1024, 65),
    });
    await click('Speichern');
    await click('Tagebuch');
    await saved();
  }

  for (const additions of [[], [1024], [3072], [3072, 3072]]) {
    for (const kib of additions) await grow(kib);
    const field = page.getByLabel('Tagesnotizen');
    await field.fill('A');
    await saved();
    const before = await bytes();
    const timings: number[][] = [];
    for (const value of ['B', 'C', 'D']) {
      const result = await field.evaluate((element, value) => {
        const input = element as HTMLTextAreaElement;
        const status = document.querySelector('[role=status]')!;
        return new Promise<number[]>((resolve) => {
          performance.clearResourceTimings();
          const start = performance.now();
          let local = 0;
          const observer = new MutationObserver(() => {
            if (status.textContent === 'Lokal verschlüsselt') local = performance.now() - start;
            if (status.textContent !== 'Synchronisiert') return;
            observer.disconnect();
            const upload = performance.getEntriesByName(location.origin + '/api/vault').at(-1)!;
            resolve([local, upload.duration, performance.now() - start].map(Math.round));
          });
          observer.observe(status, { childList: true, subtree: true, characterData: true });
          input.value = value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      }, value);
      timings.push(result);
    }
    const after = await bytes();
    const a = Buffer.from((await unseal(before, password)).plain);
    const b = Buffer.from((await unseal(after, password)).plain);
    let differing = 0,
      pages = 0;
    for (let i = 0; i < before.length; i++) if (before[i] !== after[i]) differing++;
    for (let i = 0; i < a.length; i += 4096)
      if (!a.subarray(i, i + 4096).equals(b.subarray(i, i + 4096))) pages++;
    const [localMs, putMs, totalMs] = [0, 1, 2].map(
      (i) => timings.map((t) => t[i]).sort((a, b) => a - b)[1],
    );
    console.log({
      bytes: after.length,
      uploadBytes,
      localMs,
      putMs,
      totalMs,
      pages,
      totalPages: a.length / 4096,
      changedPercent: ((100 * differing) / before.length).toFixed(2),
    });
  }
});

test('visual table with 366 dates and local autosave', async ({ page }) => {
  test.setTimeout(60000);
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.goto('/');
  await page.getByLabel('Benutzername').fill('visual');
  await page.getByLabel('Login-Passwort', { exact: true }).fill('local-test-password');
  await click('Anmelden');
  await page.locator('#password').fill('isolated-bench-pass');
  await page.locator('#confirm').fill('isolated-bench-pass');
  await click('Tresor anlegen');
  await click('Notizen');
  const body = [
    '| Tag | Essen | Link |',
    '| :--- | :---: | ---: |',
    ...Array.from(
      { length: 366 },
      (_, i) => '| ' + new Date(2024, 0, i + 1).toLocaleDateString('de-DE') + ' | Suppe | Text |',
    ),
  ].join('\n');
  await page
    .getByLabel('Markdown importieren')
    .setInputFiles({ name: 'Jahr.md', mimeType: 'text/markdown', buffer: Buffer.from(body) });
  await click('Speichern');
  await click('Lesen');
  await click('Tabelle bearbeiten');
  const cell = page.locator('.visual-table tr').nth(180).locator('td').nth(1);
  await cell.dblclick();
  const times: number[] = [];
  for (let i = 0; i < 100; i++) {
    await page.evaluate(() => performance.mark('begin'));
    await page.keyboard.press('x');
    times.push(
      await page.evaluate(
        () =>
          new Promise<number>((done) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => done(performance.measure('input', 'begin').duration)),
            ),
          ),
      ),
    );
  }
  await expect(cell).toHaveText('x'.repeat(100));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('status')).toHaveText('Synchronisiert');
  console.log('Visual table p95 (ms)', times.sort((a, b) => a - b)[94]);
});
