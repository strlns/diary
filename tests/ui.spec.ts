import { readFile } from 'node:fs/promises';
import initSqlJs from 'sql.js';
import { test, expect, type Page } from '@playwright/test';
// Exercise the German UI, including the release prompt before app startup.
test.use({
  storageState: {
    cookies: [],
    origins: [
      { origin: 'http://127.0.0.1:18746', localStorage: [{ name: 'diary.language', value: 'de' }] },
    ],
  },
});

const pass = 'vault-browser-only-117';
function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true });
}
async function login(page: Page, user: string) {
  await page.goto('/');
  await signIn(page, user);
}
async function signIn(page: Page, user: string) {
  await page.getByLabel('Benutzername').fill(user);
  await page.getByLabel('Login-Passwort', { exact: true }).fill('local-test-password');
  await button(page, 'Anmelden').click();
}
async function create(page: Page, user: string) {
  await login(page, user);
  await setupVault(page);
}
async function setupVault(page: Page) {
  await page.locator('#password').fill(pass);
  await page.locator('#confirm').fill(pass);
  await button(page, 'Tresor anlegen').click();
  await synced(page);
}
async function synced(page: Page) {
  await expect(page.getByRole('status')).toHaveText('Synchronisiert');
}
async function unlock(page: Page) {
  await page.locator('#password').fill(pass);
  await button(page, 'Entsperren').click();
  await synced(page);
}
test('gradient, typography and Markdown survive mode changes and reload', async ({ page }) => {
  await create(page, 'typography');
  await expect(page.locator('.journal-markdown .visual-document')).toHaveCSS(
    'font-family',
    /Atkinson Hyperlegible/,
  );
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  await expect(raw).toHaveCSS('font-family', /IBM Plex Mono/);
  const body =
    '## Titel\n\n**Fett** und ~~weg~~\n\n> *Zitat* mit `Code`\n\n```js\nconst x = 1;\n```';
  await raw.fill(body);
  for (const [font, family] of [
    ['serif', 'Source Serif 4'],
    ['sans', 'DM Sans'],
    ['atkinson', 'Atkinson Hyperlegible'],
    ['nunito', 'Nunito'],
    ['lora', 'Lora'],
    ['alegreya', 'Alegreya'],
    ['garamond', 'EB Garamond'],
    ['bitter', 'Bitter'],
    ['literata', 'Literata'],
    ['caveat', 'Caveat'],
    ['mono', 'IBM Plex Mono'],
  ]) {
    await button(page, 'Profil und Farben').click();
    if (font === 'serif') {
      await expect(page.getByLabel('Schrift für Einträge und Notizen')).toHaveValue('atkinson');
      await button(page, 'Verlauf').click();
      await page.getByLabel('Hintergrundfarbe').fill('#112233');
      await page.getByLabel('Endfarbe').fill('#abcdef');
      await button(page, 'Farben tauschen').click();
      await page.getByLabel('Richtung', { exact: true }).press('Home');
      await page.getByLabel('Richtung', { exact: true }).press('ArrowRight');
      await expect(page.getByLabel('App-Überschriften')).toHaveValue('serif');
      await expect(page.getByLabel('Überschriften im Text')).toHaveValue('space');
      await expect(page.getByLabel('Abstand darunter')).toHaveValue('medium');
    }
    const choice = page.getByLabel('Schrift für Einträge und Notizen');
    await expect(choice.locator('option')).toHaveCount(11);
    await choice.selectOption(font);
    await expect(choice).toHaveCSS('font-family', new RegExp(family));
    const loaded = await page.evaluate(async (family) => {
      const styles = ['normal 400', 'normal 700', 'italic 400', 'italic 700'];
      return Promise.all(
        styles.map(async (style) => {
          const faces = await document.fonts.load(style + ' 16px "' + family + '"', 'Grüße');
          return faces.some((face) => face.status === 'loaded');
        }),
      );
    }, family);
    expect(loaded).toEqual([true, true, true, true]);
    await button(page, 'Speichern').click();
    if (font === 'sans') {
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await synced(page);
      await page.reload();
      await unlock(page);
      await expect(page.locator('html')).toHaveAttribute('data-font', 'sans');
    }
    await expect(page.locator('.heading h1')).toHaveCSS('font-family', /Source Serif/);
    for (const mode of ['Visuell', 'Lesen']) {
      await button(page, mode).click();
      const article = page.locator('.journal-markdown article').first();
      await expect(article).toHaveCSS('font-family', new RegExp(family));
      await expect(article.locator('h2')).toHaveCSS('font-family', /Space Grotesk/);
      await expect(article.locator('strong,b')).toHaveCSS('font-weight', '700');
      await expect(article.locator('s,del,strike')).toHaveCSS(
        'text-decoration-line',
        'line-through',
      );
      await expect(article.locator('blockquote em,blockquote i')).toHaveCSS('font-style', 'italic');
      await expect(article.locator('blockquote code')).toHaveCSS('font-family', /IBM Plex Mono/);
      await expect(article.locator('pre')).toContainText('const x = 1;');
      await expect(article.locator('pre code')).toHaveCSS('font-family', /IBM Plex Mono/);
    }
    await button(page, 'MD bearbeiten').click();
    await expect(raw).toHaveValue(body);
  }
  await button(page, 'Profil und Farben').click();
  await page.getByLabel('Schrift für den Markdown-Editor').selectOption('unispace');
  await page.getByLabel('App-Überschriften').selectOption('space');
  await page.getByLabel('Überschriften im Text').selectOption('serif');
  await page.getByLabel('Abstand darunter').selectOption('large');
  await button(page, 'Speichern').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await synced(page);
  await page.reload();
  await expect(page.locator('.art .color')).toHaveCSS(
    'background-image',
    'linear-gradient(1deg, rgb(171, 205, 239), rgb(17, 34, 51))',
  );
  await unlock(page);
  await expect(page.locator('html')).toHaveAttribute('data-font', 'mono');
  await expect(page.locator('.heading h1')).toHaveCSS('font-family', /Space Grotesk/);
  for (const mode of ['Visuell', 'Lesen']) {
    await button(page, mode).click();
    await expect(page.locator('.journal-markdown article h2')).toHaveCSS(
      'font-family',
      /Source Serif/,
    );
  }
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue(body);
  await expect(raw).toHaveCSS('font-family', /Unispace/);
  await page.setViewportSize({ width: 375, height: 812 });
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Gliederung');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const markdown = page.getByLabel('Markdown', { exact: true });
  await expect(markdown).toHaveCSS('font-family', /Unispace/);
  expect(
    await page.evaluate(async () => (await document.fonts.load('16px Unispace', 'Ä0')).length),
  ).toBe(1);
  const headings = [1, 2, 3, 4, 5, 6].map((n) => '#'.repeat(n) + ' Ebene ' + n).join('\n\n');
  await expect(markdown).toBeFocused();
  await markdown.fill(headings);
  for (const [family, font, gap, ratio] of [
    ['Source Serif', 'serif', 'large', 1.15],
    ['EB Garamond', 'garamond', 'small', 0.35],
    ['Space Grotesk', 'space', 'medium', 0.75],
  ] as const) {
    if (font !== 'serif') {
      await button(page, 'Profil und Farben').click();
      await page.getByLabel('Überschriften im Text').selectOption(font);
      await page.getByLabel('Abstand darunter').selectOption(gap);
      await button(page, 'Speichern').click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
    for (const width of [375, 1400]) {
      await page.setViewportSize({ width, height: 812 });
      let visualSizes: number[] | undefined;
      for (const mode of ['Visuell', 'Lesen']) {
        await button(page, mode).click();
        if (mode === 'Visuell')
          await expect(page.getByRole('textbox', { name: 'Visueller Text' })).toBeFocused();
        const levels = page.locator('.note-sheet article :is(h1,h2,h3,h4,h5,h6)');
        await expect(levels).toHaveCount(6);
        const metrics = await levels.evaluateAll((headings) =>
          headings.map((heading) => {
            const style = getComputedStyle(heading);
            return {
              family: style.fontFamily,
              size: parseFloat(style.fontSize),
              gap: parseFloat(style.marginBottom),
            };
          }),
        );
        const sizes = metrics.map((m) => m.size);
        for (const [i, level] of metrics.entries()) {
          expect(level.family).toContain(family);
          if (i) expect(level.size).toBeLessThan(sizes[i - 1]);
          expect(level.size).toBeGreaterThanOrEqual(16);
          expect(level.gap / level.size).toBeCloseTo(ratio);
        }
        if (mode === 'Visuell') visualSizes = sizes;
        else expect(sizes).toEqual(visualSizes);
      }
    }
  }
  await button(page, 'MD bearbeiten').click();
  await expect(markdown.locator('.cm-line')).toHaveText(headings.split('\n'));
});

test('bold accent follows the profile in both Markdown views and preserves links', async ({
  page,
}) => {
  await create(page, 'boldaccent');
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  const body = 'Text **Fett**\n\n[**Verweis**](https://example.org/)';
  await raw.fill(body);
  const setting = page.getByLabel('Fettschrift in Akzentfarbe');
  const checkColors = async (enabled: boolean) => {
    for (const mode of ['Lesen', 'Visuell']) {
      await button(page, mode).click();
      const article = page.locator('.journal-markdown article').first();
      const text = article.locator('p').first();
      const link = article.getByRole('link', { name: 'Verweis' });
      const ink = await text.evaluate((el) => getComputedStyle(el).color);
      const accent = await link.evaluate((el) => getComputedStyle(el).color);
      expect(accent).not.toBe(ink);
      await expect(text.locator('strong,b')).toHaveCSS('color', enabled ? accent : ink);
      await expect(link.locator('strong')).toHaveCSS('color', accent);
    }
  };
  await checkColors(false);
  await button(page, 'Editor-Einstellungen').click();
  await expect(setting).not.toBeChecked();
  await setting.check();
  await button(page, 'Speichern').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await checkColors(true);
  await synced(page);
  await page.reload();
  await unlock(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await checkColors(true);
  await button(page, 'Profil und Farben').click();
  await expect(setting).toBeChecked();
  await setting.uncheck();
  await button(page, 'Speichern').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await checkColors(false);
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue(body);
});

test('visual defaults, desktop layout, full editor and saved appearance', async ({
  page,
}, info) => {
  await create(page, 'layout');
  const visual = page.getByRole('textbox', { name: 'Visueller Text' });
  await expect(visual).toBeVisible();
  await expect(visual).not.toBeFocused();
  await visual.click();
  await page.keyboard.type('Winterspaziergang');
  const pane = page.locator('.journal-rail');
  const paper = page.locator('.paper-content');
  const width = (await pane.boundingBox())!.width;
  const height = (await paper.boundingBox())!.height;
  await button(page, 'Kalenderbreite ändern').press('ArrowRight');
  await button(page, 'Höhe der Tagesnotizen ändern').press('ArrowDown');
  await expect(pane).toHaveCSS('width', Math.round(width + 16) + 'px');
  await expect(paper).toHaveCSS('height', Math.round(height + 16) + 'px');
  async function checkSticky(selector: string) {
    const bar = page.locator(selector);
    await bar.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top + 100));
    await expect.poll(async () => (await bar.boundingBox())!.y).toBeCloseTo(0, 0);
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.setViewportSize({ width: 1400, height: 400 });
  await checkSticky('.visual-bar');
  await button(page, 'MD bearbeiten').click();
  await checkSticky('.journal-tools');
  await button(page, 'Visuell').click();
  await page.setViewportSize({ width: 1400, height: 980 });
  await button(page, 'Tagesnotizen vergrößern').click();
  await expect(pane).toBeHidden();
  await expect(page.locator('nav small')).toBeVisible();
  await expect(visual).toHaveText('Winterspaziergang');
  await page.screenshot({ path: info.outputPath('large.png') });
  await button(page, 'Großansicht schließen').click();
  await expect(pane).toBeVisible();
  await expect(page.locator('nav small')).toHaveCount(0);
  await button(page, 'Profil und Farben').click();
  await expect(page.locator('.scenes button')).toHaveCount(8);
  const columns = page.locator('.profile-columns > div');
  expect((await columns.last().boundingBox())!.x).toBeGreaterThan(
    (await columns.first().boundingBox())!.x,
  );
  await page.screenshot({ path: info.outputPath('profile-wide.png') });
  await button(page, 'Orbit').click();
  await button(page, 'Weitere Farbschemata').click();
  await button(page, 'Flieder').click();
  await page.getByLabel('Hintergrundfarbe').fill('#665493');
  await page.screenshot({ path: info.outputPath('colors.png') });
  await button(page, 'Speichern').click();
  await expect(page.locator('.avatar .color')).toHaveCSS('background-color', 'rgb(102, 84, 147)');
  await button(page, 'Notizen').click();
  for (const name of ['Anfang', 'Ziel']) {
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel', { exact: true }).fill(name);
    await button(page, 'Speichern').click();
    await button(page, 'Großansicht schließen').click();
    await button(page, 'MD bearbeiten').click();
    await page.getByLabel('Markdown', { exact: true }).fill('Inhalt ' + name);
  }
  await synced(page);
  await page.reload();
  await expect(page.locator('.art .color')).toHaveCSS('background-color', 'rgb(102, 84, 147)');
  await unlock(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'lilac');
  await expect(visual).toHaveText('Inhalt Ziel');
  await button(page, 'Tagebuch').click();
  await expect(visual).toHaveText('Winterspaziergang');
  await expect(paper).toHaveCSS('height', Math.round(height + 16) + 'px');
  await expect(pane).toHaveCSS('width', Math.round(width + 16) + 'px');
  await page.screenshot({ path: info.outputPath('layout.png') });
  await button(page, 'Notizen').click();
  await expect(visual).toHaveText('Inhalt Ziel');
  await button(page, 'Breite der Notizliste ändern').press('ArrowLeft');
  const normalWidth = (await visual.boundingBox())!.width;
  await button(page, 'Notiz vergrößern').click();
  await expect(page.locator('.note-index')).toBeHidden();
  expect((await visual.boundingBox())!.width).toBeGreaterThan(normalWidth);
  await expect(visual).toHaveText('Inhalt Ziel');
  await button(page, 'Großansicht schließen').click();
  await expect(page.locator('.note-index')).toBeVisible();
  const note = page.locator('.visual-document');
  const noteHeight = Math.round((await note.boundingBox())!.height + 16);
  await button(page, 'Höhe der Notiz ändern').press('ArrowDown');
  await expect(note).toHaveCSS('height', noteHeight + 'px');
  await page.setViewportSize({ width: 1400, height: 400 });
  await checkSticky('.visual-bar');
  await button(page, 'MD bearbeiten').click();
  await expect(page.locator('.cm-editor')).toHaveCSS('height', noteHeight + 'px');
  await checkSticky('.editor-bar');
  await button(page, 'Lesen').click();
  await expect(page.locator('.note-content > article')).toHaveCSS('height', noteHeight + 'px');
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator('.resize-handle:visible')).toHaveCount(0);
  await button(page, 'Tagebuch').click();
  await expect(page.locator('.resize-handle:visible')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('calendar overview shares the selected day with both diary editors', async ({
  page,
}, info) => {
  await create(page, 'calendarview');
  await button(page, 'Profil und Farben').click();
  await page.getByLabel('Tagebucheinträge, die älter als zwei Tage sind, nur lesen').uncheck();
  await button(page, 'Speichern').click();
  const input = page.getByLabel('Tagesnotizen', { exact: true });
  await page.getByLabel('Datum auswählen').fill('2026-12-22');
  await page.getByRole('group', { name: 'Gelesen?' }).getByText('Ja', { exact: true }).click();
  await page.getByLabel('Datum auswählen').fill('2026-12-28');
  await button(page, 'MD bearbeiten').click();
  await input.fill('Ein klarer Winterabend');
  await input.selectText();
  await button(page, 'Überschrift 1').click();
  await expect(input).toHaveValue('# Ein klarer Winterabend');
  await input.press('ControlOrMeta+End');
  await input.press('Enter');
  await input.press('Enter');
  await page.keyboard.insertText(
    'Am Fluss entlang bis zur alten Brücke. Auf dem Rückweg waren schon die ersten Sterne zu sehen.',
  );
  await page.getByRole('group', { name: 'Gelesen?' }).getByText('Nein', { exact: true }).click();
  await synced(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath('journal.png') });
  await button(page, 'Visuell').click();
  await expect(page.locator('.ProseMirror h1')).toHaveText('Ein klarer Winterabend');
  await page.screenshot({ path: info.outputPath('visual.png') });
  await button(page, 'Nächster Monat').click();
  await button(page, 'Kalender öffnen').click();
  await expect(page.locator('.calendar-controls h2')).toHaveText('Januar 2027');
  await button(page, 'Voriger Monat').click();
  await expect(page.locator('.day-detail')).toContainText('Nein');
  await expect(page.locator('.day-detail')).toContainText('Winterabend');
  await button(page, 'Nächster Monat').click();
  await expect(page.locator('.day-detail')).toContainText('28. Dezember 2026');
  await button(page, 'Voriger Monat').click();
  await expect(page.locator('.day[aria-pressed=true] strong')).toHaveText('Ein klarer Winterabend');
  await page.screenshot({ path: info.outputPath('calendar.png') });
  await button(page, 'Woche').click();
  await expect(page.locator('.day')).toHaveCount(7);
  await button(page, 'Im Tagebuch öffnen').click();
  await expect(page.locator('.day[aria-pressed=true]')).toHaveCount(1);
  await expect(button(page, 'Nächster Monat')).toBeVisible();
  await button(page, 'Kalender öffnen').click();
  await expect(button(page, 'Woche')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.day')).toHaveCount(7);
  await button(page, 'Liste').click();
  await expect(page.locator('.entry-list button')).toHaveCount(2);
  await page.locator('.entry-list button').filter({ hasText: '22.12.2026' }).click();
  await expect(page.locator('.day-detail')).toContainText('Ja');
  await page.locator('.entry-list button').filter({ hasText: '28.12.2026' }).click();
  await button(page, 'Monat').click();
  for (const width of [1024, 780, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: info.outputPath('calendar-mobile.png') });
  await page.locator('.day[aria-pressed=true]').click();
  await button(page, 'Im Tagebuch öffnen').click();
  await button(page, 'MD bearbeiten').click();
  await expect(input).toHaveValue(/Winterabend/);
  await expect(page.getByLabel('Datum auswählen')).toHaveValue('2026-12-28');
  await expect(page.locator('.entry h1')).toBeInViewport();
  await page.screenshot({ path: info.outputPath('journal-mobile.png'), fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await button(page, 'Kalender').click();
  for (const name of ['Liste', 'Woche', 'Monat']) {
    await button(page, name).click();
    await button(page, 'Bilder').click();
    await button(page, 'Kalender').click();
    await expect(button(page, name)).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await unlock(page);
    await button(page, 'Kalender').click();
    await expect(button(page, 'Monat')).toHaveAttribute('aria-pressed', 'true');
  }
});

test('nested folders and pins survive rename and reload, visual dates stay in place', async ({
  page,
}) => {
  await create(page, 'newfeatures');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Zugfahrt');
  await page.getByRole('combobox', { name: 'Ordner', exact: true }).selectOption('new');
  const suffix = '/Wintererinnerungen 2026/Spaziergänge';
  const path = 'Archiv' + suffix;
  await page.getByLabel('Ordnername').fill(path);
  await button(page, 'Speichern').click();
  await button(page, 'Großansicht schließen').click();
  await button(page, 'Notiz anheften').click();
  const filter = page.getByLabel('Ordner filtern');
  await expect(filter).toBeHidden();
  const folder = button(page, path);
  const text = folder.locator('.overflow-text');
  const tip = page.locator('.action-tooltip');
  await expect(text).toHaveCSS('white-space', 'nowrap');
  await expect(text).toHaveCSS('text-overflow', 'ellipsis');
  expect(await text.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(
    await text.evaluate((el) => {
      el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
      return document.querySelector('.action-tooltip')?.textContent;
    }),
  ).toBe(path);
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await button(page, 'Archiv').hover();
  await expect(tip).toHaveCount(0);
  await button(page, 'Archiv').click();
  await page.keyboard.press('Tab');
  await expect(button(page, 'Archiv/Wintererinnerungen 2026')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(folder).toBeFocused();
  await expect(tip).toHaveText(path);
  await folder.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(folder).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  if (!(await filter.isVisible())) await page.getByRole('button', { name: /Liste \(/ }).click();
  await expect(filter).toBeVisible();
  await expect(page.locator('.note-index .folder-list')).toBeHidden();
  await filter.selectOption('f' + path);
  await filter.selectOption('fArchiv');
  await page.setViewportSize({ width: 1400, height: 980 });
  await button(page, 'Ordner anheften').click();
  await button(page, 'MD bearbeiten').click();
  await button(page, 'Ordner umbenennen').click();
  await page.getByLabel('Ordnername').fill('Unterwegs');
  await button(page, 'Umbenennen').click();
  await page.getByLabel('Markdown', { exact: true }).fill('Anreise');
  await expect(page.locator('.note-list')).toContainText('Unterwegs' + suffix);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await button(page, 'Unterwegs').click();
  for (const name of ['Notiz', 'Ordner'])
    await expect(button(page, name + ' anheften')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Visuell').click();
  const editor = page.getByLabel('Visueller Text');
  await editor.click();
  await editor.press('End');
  await page.keyboard.type(' Plan 1.1');
  await expect(page.locator('.visual-dates')).toHaveCount(0);
  const y = (await editor.boundingBox())!.y;
  await page.keyboard.type('.');
  await expect(page.locator('.visual-dates button')).toHaveCount(2);
  expect((await editor.boundingBox())!.y).toBe(y);
  await page.keyboard.press('Tab');
  await expect(editor.locator('[data-day]')).toHaveCount(1);
  await expect(editor).toHaveText(/Plan 1\.1\.\d{4}/);
});

test('password changes stay separate and survive login', async ({ page }) => {
  const next = pass + '-changed';
  const leaks: string[] = [];
  page.on('request', (req) => {
    if (req.postDataBuffer()?.includes(pass) || req.url().includes(pass)) leaks.push(req.url());
  });
  await create(page, 'accountchange');
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('Historie');
  await button(page, 'Sicherung').click();
  async function change(kind: string, old: string, value: string) {
    await page.getByText(kind + '-Passwort ändern', { exact: true }).click();
    await page.getByLabel('Bisheriges ' + kind + '-Passwort', { exact: true }).fill(old);
    await page.getByLabel('Neues ' + kind + '-Passwort', { exact: true }).fill(value);
    await page.getByLabel('Wiederholung für das neue ' + kind + '-Passwort').fill(value);
    page.once('dialog', (d) => d.accept());
    await button(page, kind + '-Passwort speichern').click();
    await expect(page.getByText(kind + '-Passwort geändert', { exact: true })).toBeVisible();
  }
  await page.getByText('Tresor-Passwort ändern', { exact: true }).click();
  await page.getByLabel('Bisheriges Tresor-Passwort', { exact: true }).fill('not-the-password');
  await page.getByLabel('Neues Tresor-Passwort', { exact: true }).fill(next);
  await page.getByLabel('Wiederholung für das neue Tresor-Passwort').fill(next);
  page.once('dialog', (d) => d.accept());
  await button(page, 'Tresor-Passwort speichern').click();
  await expect(page.getByRole('alert')).toContainText('Tresor-Passwort falsch');
  await page.getByText('Tresor-Passwort ändern', { exact: true }).click();
  await change('Tresor', pass, next);
  await change('Login', 'local-test-password', 'another-test-password');
  await button(page, 'Abmelden').click();
  await page.getByLabel('Benutzername').fill('accountchange');
  await page.getByLabel('Login-Passwort', { exact: true }).fill('another-test-password');
  await button(page, 'Anmelden').click();
  await page.locator('#password').fill(next);
  await button(page, 'Entsperren').click();
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Historie');
  expect(leaks).toEqual([]);
});

test.describe('touch links', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('edit only the second identical calendar link', async ({ page }) => {
    await create(page, 'touchlinks');
    const review = page.getByLabel('Tagesnotizen', { exact: true });
    await button(page, 'MD bearbeiten').click();
    const link = '[Termin](diary-day:2026-12-24)';
    await review.fill(link + ' und ' + link);
    await button(page, 'Visuell').tap();
    await page
      .locator('.visual-document [data-day]')
      .nth(1)
      .evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        getSelection()!.removeAllRanges();
        getSelection()!.addRange(range);
      });
    await button(page, 'Link einfügen').tap();
    await page.getByLabel('Kalendertag', { exact: true }).fill('2026-12-25');
    await button(page, 'Link speichern').tap();
    await button(page, 'MD bearbeiten').tap();
    await expect(review).toHaveValue(link + ' und [Fr, 25.12.2026](diary-day:2026-12-25)');
  });
});

for (const user of ['desktop', 'mobile'])
  test(user, async ({ page }, info) => {
    const issues: string[] = [];
    if (user === 'mobile') await page.setViewportSize({ width: 390, height: 844 });
    page.on('pageerror', (e) => issues.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text());
    });
    page.on('request', (r) => {
      if (
        !r.url().startsWith('http://127.0.0.1:18746/') ||
        r.url().includes(pass) ||
        r.postDataBuffer()?.includes(pass) ||
        r.postDataBuffer()?.includes('Privater Eintrag')
      )
        issues.push('request');
    });
    const shot = async (name: string) => {
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true);
      await page.screenshot({ path: info.outputPath(name + '.png'), fullPage: true });
    };
    await page.goto('/');
    await button(page, 'Anmelden').waitFor();
    await expect(page.locator('.art, .brand')).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        performance.getEntriesByType('resource').some((r) => r.name.includes('/api/profile')),
      ),
    ).toBe(false);
    await expect(page.getByLabel('Benutzername')).toBeFocused();
    await shot('login');
    const source = page.getByRole('link', { name: 'Quellcode auf GitHub' });
    await expect(source).toBeInViewport();
    await expect(source).toHaveAttribute('href', 'https://github.com/strlns/diary');
    if (user === 'desktop') {
      const devtools = await page.context().newCDPSession(page);
      await devtools.send('DOM.enable');
      await devtools.send('CSS.enable');
      const { root } = await devtools.send('DOM.getDocument');
      const { nodeId } = await devtools.send('DOM.querySelector', {
        nodeId: root.nodeId,
        selector: '#login-password',
      });
      await devtools.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['autofill'] });
      await expect(page.locator('#login-password')).toHaveCSS('box-shadow', /inset/);
      await devtools.detach();
    }
    const infoButton = button(page, 'Wie ist mein Tresor geschützt?');
    await infoButton.focus();
    await expect(page.getByRole('tooltip')).toContainText('Browser');
    await infoButton.press('Escape');
    await expect(page.getByRole('tooltip')).toBeHidden();
    await login(page, user);
    await expect(page.locator('.art .landscape')).toBeInViewport();
    const lake = page.locator('.art > .lake');
    if (user === 'mobile')
      await expect(button(page, 'Willkommensbild ändern')).toHaveCSS('opacity', '1');
    if (user === 'desktop') {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(lake).toHaveCSS('animation-name', 'moonlight', { pseudo: 'after' });
      await expect(lake).toHaveCSS('visibility', 'hidden', { pseudo: 'after', timeout: 7000 });
    } else {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(lake).toHaveCSS('animation-name', 'none', { pseudo: 'after' });
    }
    await expect(page.locator('#password')).toBeFocused();
    await expect(page.locator('.art .brand svg text')).toHaveText('DIARY');
    await shot('vault');
    await setupVault(page);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('header h1')).toHaveCSS('font-family', /Source Serif/);
    expect(await page.evaluate(() => document.fonts.check('700 24px "Source Serif 4"'))).toBe(true);
    await expect(page.locator('footer')).toHaveCount(1);
    await expect(page.locator('aside .brand svg')).toBeVisible();
    await shot('day');
    for (const section of ['Notizen', 'Sicherung', 'Felder']) {
      await button(page, section).click();
      await expect(page.locator('footer')).toHaveCount(0);
    }
    for (const name of ['Detail', 'Gezeichnet?']) {
      await button(page, 'Neues Feld').click();
      await page.getByLabel('Bezeichnung').fill(name);
      if (name === 'Gezeichnet?') {
        await page.getByLabel('Feldtyp').selectOption('choice');
        await page.getByRole('combobox', { name: 'Bei Ja', exact: true }).selectOption('★');
        await page.getByRole('combobox', { name: 'Bei Nein', exact: true }).selectOption('×');
        await button(page, 'Alle Emojis · Falls leer').click();
        await page.getByRole('searchbox', { name: 'Emoji suchen' }).fill('Karotte');
        await button(page, 'Karotte').click();
        await expect(page.getByRole('combobox', { name: 'Falls leer', exact: true })).toHaveValue(
          '🥕',
        );
      }
      await button(page, 'Feld speichern').click();
    }
    await button(page, 'Tagebuch').click();
    await button(page, 'MD bearbeiten').click();
    await page.getByLabel('Tagesnotizen', { exact: true }).fill('Privater Eintrag');
    await page.getByLabel('Detail').fill('Zeile 1\nZeile 2');
    const group = page.getByRole('group', { name: 'Gezeichnet?' });
    const day = page.locator('.day[aria-pressed=true]');
    for (const [label, icon] of [
      ['Ja', '★'],
      ['Nein', '×'],
      ['Offen', ''],
      ['Ja', '★'],
    ]) {
      await group.getByText(label, { exact: true }).click();
      await expect(day.locator('small')).toHaveText(icon);
    }
    await button(page, 'Nächster Tag').click();
    await expect(day.locator('small')).toHaveText('');
    await button(page, 'Voriger Tag').click();
    await button(page, 'MD bearbeiten').click();
    await button(page, 'Nächster Monat').click();
    await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Privater Eintrag');
    await button(page, 'Nächster Tag').click();
    await expect(page.getByLabel('Detail')).toHaveValue('');
    await button(page, 'Voriger Tag').click();
    await expect(page.getByLabel('Detail')).toHaveValue('Zeile 1\nZeile 2');
    await button(page, 'Felder').click();
    await button(page, 'Detail archivieren').click();
    await button(page, 'Gezeichnet? bearbeiten').click();
    const allDays = page.getByRole('checkbox', { name: /auch heute und an zukünftigen Tagen/ });
    await expect(allDays).not.toBeChecked();
    await allDays.check();
    await button(page, 'Feld speichern').click();
    await button(page, 'Tagebuch').click();
    await expect(page.locator('.archived')).toContainText('Zeile 1');
    await button(page, 'Notizen').click();
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel').fill('Erste');
    await button(page, 'Speichern').click();
    await button(page, 'MD bearbeiten').click();
    const markdown = page.getByLabel('Markdown', { exact: true });
    await markdown.fill(
      '**Text** ![alt](https://example.org/i) [url](javascript:alert(1)) <img src=x onerror=alert(1)>',
    );
    await button(page, 'Lesen').click();
    await expect(page.locator('article strong')).toHaveText('Text');
    await expect(page.locator('article img,article a,article [onerror]')).toHaveCount(0);
    await button(page, 'MD bearbeiten').click();
    await markdown.press('Control+End');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.keyboard.type('[[Zweite');
    await page.getByRole('option', { name: '„Zweite“ anlegen …' }).click();
    await expect(page.getByLabel('Titel', { exact: true })).toHaveValue('Zweite');
    await button(page, 'Anlegen und verlinken').click();
    await expect(markdown).toContainText(/\[\[[a-f0-9-]{36}\]\]/);
    if (user === 'mobile') await page.getByRole('button', { name: /Liste \(/ }).click();
    else await button(page, 'Großansicht schließen').click();
    await page.locator('.note-list button').filter({ hasText: 'Zweite' }).click();
    await button(page, 'MD bearbeiten').click();
    await expect(page.getByText('Rückverweise')).toBeVisible();
    await page.getByLabel('Markdown', { exact: true }).fill('Zweiter Inhalt');
    await button(page, 'Sperren').click();
    await expect(page.getByText('Zweiter Inhalt')).toHaveCount(0);
    await expect(page.locator('#password')).toBeFocused();
    await unlock(page);
    await expect(page.getByRole('heading', { name: 'Zweite' })).toBeVisible();
    await expect(markdown).toHaveText('Zweiter Inhalt');
    if (user === 'mobile') await expect(page.locator('#note-register')).toBeHidden();
    await button(page, 'Tagebuch').click();
    await expect(day.locator('small')).toHaveText('★');
    await page.reload();
    await expect(page.locator('#password')).toBeFocused();
    await unlock(page);
    await button(page, 'MD bearbeiten').click();
    await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Privater Eintrag');
    await button(page, 'Nächster Tag').click();
    await expect(day.locator('small')).toHaveText('🥕');
    await expect(group.getByText('Offen', { exact: true })).toHaveAttribute('aria-pressed', 'true');
    await button(page, 'Voriger Tag').click();
    await page.keyboard.press('Control+k');
    await page.getByLabel('Notizen durchsuchen').fill('Inhalt');
    await page.locator('.list button').click();
    await button(page, 'Lesen').click();
    await expect(page.locator('article')).toHaveText('Zweiter Inhalt');
    await button(page, 'Abmelden').click();
    await expect(button(page, 'Anmelden')).toBeVisible();
    await expect(page.getByLabel('Benutzername')).toBeFocused();
    expect(issues).toEqual([]);
  });

test('failed upload survives reload and can be recovered', async ({ page }) => {
  await create(page, 'offline');
  await page.route('**/api/vault', (r) =>
    r.request().method() !== 'GET' ? r.abort() : r.continue(),
  );
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('offline body');
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  await expect(page.getByRole('alert')).toContainText('nicht erreichbar');
  await page.unroute('**/api/vault');
  await page.reload();
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page, 'Lokalen Stand öffnen').click();
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('offline body');
});

test('delayed upload, missing acknowledgement and two tabs', async ({ page, context }) => {
  await page.clock.install();
  await create(page, 'race');
  const second = await context.newPage();
  await second.goto('/');
  await unlock(second);
  await button(page, 'MD bearbeiten').click();
  const review = page.getByLabel('Tagesnotizen', { exact: true });
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let count = 0;
  await page.route('**/api/vault', async (route) => {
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
  await button(page, 'Erneut versuchen').click();
  await synced(page);
  await button(second, 'MD bearbeiten').click();
  await second.getByLabel('Tagesnotizen', { exact: true }).fill('conflicting edit');
  await expect(second.getByRole('alert')).toContainText('anderen Gerät');
  const download = second.waitForEvent('download');
  await button(second, 'Backup exportieren').click();
  expect((await download).suggestedFilename()).toMatch(/\.diary$/);
  second.once('dialog', (d) => d.accept());
  await button(second, 'Serverstand laden').click();
  await unlock(second);
  await button(second, 'MD bearbeiten').click();
  await expect(second.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('two');
});

test('logout in another tab requires fresh login and allows recovery', async ({
  page,
  context,
}) => {
  await create(page, 'session');
  const second = await context.newPage();
  await second.goto('/');
  await page.route('**/api/vault', (r) =>
    r.request().method() === 'PATCH' ? r.abort() : r.continue(),
  );
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('session recovery');
  await button(second, 'Abmelden').click();
  await expect(button(second, 'Anmelden')).toBeVisible();
  await expect(button(page, 'Anmelden')).toBeVisible();
  await page.unroute('**/api/vault');
  await login(page, 'session');
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page, 'Lokalen Stand öffnen').click();
  await synced(page);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('session recovery');
});

test('restore only after password, SQLite checks and confirmation', async ({ page }) => {
  await create(page, 'restore');
  await button(page, 'MD bearbeiten').click();
  const review = page.getByLabel('Tagesnotizen', { exact: true });
  await review.fill('old content');
  await button(page, 'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page, 'Backup herunterladen').click();
  const path = await (await download).path();
  await button(page, 'Tagebuch').click();
  await button(page, 'MD bearbeiten').click();
  await review.fill('new content');
  await synced(page);
  await button(page, 'Sicherung').click();
  const submit = async (value: string, file: string | Buffer = path) => {
    await page
      .getByLabel('Backup-Datei')
      .setInputFiles(
        typeof file === 'string'
          ? file
          : { name: 'bad.diary', mimeType: 'application/octet-stream', buffer: file },
      );
    await page.locator('#password').fill(value);
    await button(page, 'Backup prüfen').click();
  };
  await submit('bad');
  await expect(page.getByRole('alert')).toContainText('Passwort falsch');
  const { derive, unseal } = await import('../frontend/crypto');
  const { seal } = await import('./legacy');
  await submit(pass, Buffer.from(await seal(await derive(pass), new Uint8Array(4096))));
  await expect(page.getByRole('alert')).toContainText('SQLite-Struktur');
  page.once('dialog', (d) => d.dismiss());
  await submit(pass);
  await button(page, 'Tagebuch').click();
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('new content');
  await button(page, 'Sicherung').click();
  // Both older schemas must pass validation before migration.
  const SQL = await initSqlJs();
  const backup = await unseal(new Uint8Array(await readFile(path)), pass);
  const old = new SQL.Database(backup.plain);
  old.run(
    'ALTER TABLE notes DROP COLUMN link_id; ALTER TABLE fields DROP COLUMN empty_icon; PRAGMA user_version=2;',
  );
  const v2 = await seal(backup.secret, new Uint8Array(old.export()));
  page.once('dialog', (d) => d.accept());
  await submit(pass, Buffer.from(v2));
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('old content');
  await synced(page);
  await button(page, 'Sicherung').click();
  old.run('ALTER TABLE notes DROP COLUMN folder; PRAGMA user_version=1;');
  old.run('INSERT INTO notes(title,body) VALUES (?,?)', ['Original', 'Bestehende Notiz']);
  const migrated = await seal(backup.secret, new Uint8Array(old.export()));
  old.close();
  page.once('dialog', (d) => d.accept());
  await submit(pass, Buffer.from(migrated));
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('old content');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('old content');
  await button(page, 'Notizen').click();
  await expect(page.locator('article')).toHaveText('Bestehende Notiz');
  const dates = page.locator('.note-dates');
  await expect(dates).toContainText('Zuletzt geändert Unbekannt');
  const created = await dates.locator('time').getAttribute('datetime');
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Markdown', { exact: true }).fill('Überarbeitete Alt-Notiz');
  await expect(dates.locator('time')).toHaveCount(2);
  await expect(dates.locator('time').first()).toHaveAttribute('datetime', created!);
});

test('batch Markdown import reports skipped files and reuses the selected folder', async ({
  page,
}) => {
  await create(page, 'batchimport');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Risotto');
  await button(page, 'Speichern').click();
  await button(page, 'Großansicht schließen').click();

  const input = page.getByLabel('Markdown importieren');
  const dialog = page.getByRole('dialog', { name: 'Markdown-Import' });
  const folder = dialog.getByRole('combobox', { name: 'Ordner', exact: true });
  const importButton = dialog.getByRole('button', { name: 'Importieren' });
  const list = page.locator('.note-list');
  function file(name: string, buffer: Buffer | string) {
    return {
      name,
      mimeType: 'text/markdown',
      buffer: typeof buffer === 'string' ? Buffer.from(buffer) : buffer,
    };
  }
  const recipe = '# Linsensuppe\r\n\r\n**Linsen** und Öl.  \r\nMit Brot servieren.\r\n';
  await input.setInputFiles([
    file('Linsensuppe.md', recipe),
    file('linsensuppe.md', 'Darf das erste Rezept nicht ersetzen.'),
    file('Brot.markdown', '## Sauerteig'),
    file('RISOTTO.md', 'Darf die vorhandene Notiz nicht ersetzen.'),
    file('Kaputt.md', Buffer.from([0xff])),
    file('Zu groß.md', Buffer.alloc(4 * 1024 * 1024 + 1)),
  ]);
  await expect(folder).toHaveValue('');
  await folder.selectOption('new');
  await dialog.getByLabel('Ordnername').fill('Küche//Rezepte');
  await importButton.click();
  await expect(dialog.getByRole('alert')).toHaveText('Ordnerpfad ohne leere Abschnitte eingeben.');
  await dialog.getByLabel('Ordnername').fill('Küche/Rezepte');
  await importButton.click();
  await expect(dialog.getByRole('heading', { name: 'Import abgeschlossen' })).toBeFocused();
  await expect(dialog.getByText('2 importiert · 4 nicht importiert')).toBeVisible();
  await expect(dialog.getByRole('listitem')).toHaveText([
    'Linsensuppe.mdImportiert',
    'linsensuppe.mdNicht importiert · Diesen Titel gibt es schon.',
    'Brot.markdownImportiert',
    'RISOTTO.mdNicht importiert · Diesen Titel gibt es schon.',
    'Kaputt.mdNicht importiert · Keine lesbare UTF-8-Datei.',
    'Zu groß.mdNicht importiert · Markdown-Datei größer als 4 MiB.',
  ]);
  await dialog.getByRole('button', { name: 'Schließen' }).click();
  await expect(button(page, 'Küche/Rezepte')).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByRole('button')).toHaveCount(2);
  await list.getByRole('button', { name: /Linsensuppe/ }).click();
  const download = page.waitForEvent('download');
  await button(page, 'Markdown exportieren').click();
  expect(await readFile(await (await download).path(), 'utf8')).toBe(recipe);
  await synced(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: /^Liste \(/ }).click();
  const more = [file('Brot.md', 'Darf das Brot nicht ersetzen.'), file('Kuchen.md', '## Kuchen')];
  await input.setInputFiles(more);
  await expect(folder).toHaveValue('fKüche/Rezepte');
  await dialog.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(list.getByRole('button')).toHaveCount(2);
  await input.setInputFiles(more);
  await expect(folder).toHaveValue('fKüche/Rezepte');
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await importButton.click();
  await expect(dialog.getByText('1 importiert · 1 nicht importiert')).toBeVisible();
  await dialog.getByRole('button', { name: 'Schließen' }).click();
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  const folderFilter = page.getByLabel('Ordner filtern');
  if (!(await folderFilter.isVisible()))
    await page.getByRole('button', { name: /^Liste \(/ }).click();
  await folderFilter.selectOption('fKüche/Rezepte');
  await expect(list.getByRole('button')).toHaveCount(3);
  await expect(list.getByRole('button', { name: /Kuchen/ })).toBeVisible();
});

test('Markdown import, rename, export, delete, date shortcuts', async ({ page }) => {
  await create(page, 'notes');
  await button(page, 'Profil und Farben').click();
  await page.getByLabel('Tagebucheinträge, die älter als zwei Tage sind, nur lesen').uncheck();
  await button(page, 'Speichern').click();
  const date = page.getByLabel('Datum auswählen');
  await date.fill('2024-02-28');
  await button(page, 'Nächster Tag').click();
  await expect(date).toHaveValue('2024-02-29');
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).press('ArrowRight');
  await expect(date).toHaveValue('2024-02-29');
  await page.getByLabel('Tagesnotizen', { exact: true }).blur();
  await page.keyboard.press('ArrowRight');
  await expect(date).toHaveValue('2024-03-01');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
  await expect(date).toHaveValue('2024-02-25');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await expect(date).toHaveValue('2024-03-01');
  await button(page, 'Notizen').click();
  await page.getByLabel('Markdown importieren').setInputFiles({
    name: 'Probe.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('## Überschrift'),
  });
  await page
    .getByRole('combobox', { name: 'Ordner', exact: true })
    .selectOption({ label: 'Neuer Ordner …' });
  await page.getByLabel('Ordnername').fill('Proben');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Markdown', { exact: true })).toHaveText('## Überschrift');
  await button(page, 'Metadaten bearbeiten').hover();
  await expect(page.locator('.action-tooltip')).toHaveText('Metadaten bearbeiten');
  await expect(button(page, 'Metadaten bearbeiten')).not.toHaveAttribute('title');
  await button(page, 'Metadaten bearbeiten').click();
  await expect(page.getByRole('heading', { name: 'Metadaten bearbeiten' })).toBeVisible();
  await page.getByLabel('Titel').fill('Neu');
  await expect(
    page.getByRole('combobox', { name: 'Ordner', exact: true }).locator('option:checked'),
  ).toHaveText('Proben');
  await button(page, 'Speichern').click();
  const file = page.waitForEvent('download');
  await button(page, 'Markdown exportieren').click();
  expect((await file).suggestedFilename()).toBe('Neu.md');
  page.once('dialog', (d) => d.dismiss());
  await button(page, 'Notiz löschen').click();
  page.once('dialog', (d) => d.accept());
  await button(page, 'Notiz löschen').click();
  await expect(page.getByText('Noch keine Notizen')).toBeVisible();
  await synced(page);
});

test('missing browser cache and failed upload block silent logout', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { value: undefined });
  });
  await create(page, 'private');
  await page.route('**/api/vault', (r) =>
    r.request().method() !== 'GET' ? r.abort() : r.continue(),
  );
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('only in memory');
  await expect(page.getByRole('alert')).toContainText('Kein lokaler Speicher');
  await expect(page.getByRole('status')).toHaveText('Änderungen offen');
  page.once('dialog', (d) => d.dismiss());
  const file = page.waitForEvent('download');
  await button(page, 'Abmelden').click();
  expect((await file).suggestedFilename()).toMatch(/\.diary$/);
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('only in memory');
  await page.unroute('**/api/vault');
  await button(page, 'Erneut versuchen').click();
  await synced(page);
});

test('idle timeout and explicit lock across tabs', async ({ page, context }) => {
  await page.clock.install();
  await create(page, 'idle');
  await button(page, 'Voriger Tag').click();
  const day = await page.getByLabel('Datum auswählen').inputValue();
  await button(page, 'Nächster Monat').click();
  const month = await page.locator('.calendar-controls h2').innerText();
  await button(page, 'MD bearbeiten').click();
  await button(page, 'Tagesnotizen vergrößern').click();
  await page.clock.fastForward(482000);
  await expect(button(page, 'Entsperren')).toBeVisible();
  await unlock(page);
  await button(page, 'Großansicht schließen').click();
  await expect(page.locator('.calendar-controls h2')).toHaveText(month);
  await expect(page.getByLabel('Datum auswählen')).toHaveValue(day);
  await expect(button(page, 'MD bearbeiten')).toHaveAttribute('aria-pressed', 'true');
  const second = await context.newPage();
  await second.goto('/');
  await unlock(second);
  await button(second, 'Felder').click();
  await button(page, 'Sperren').click();
  await expect(button(second, 'Entsperren')).toBeVisible();
  await unlock(second);
  await expect(button(second, 'Felder')).toHaveAttribute('aria-current', 'page');
  await unlock(page);
  await expect(page.getByLabel('Datum auswählen')).toHaveValue(day);
});

for (const name of ['lockedtimer', 'lockedresume']) {
  test(
    name + ' asks for login before a single unlock after both timeouts',
    async ({ page, context }) => {
      if (name === 'lockedresume') await page.setViewportSize({ width: 390, height: 844 });
      await page.clock.install();
      await create(page, name);
      await button(page, 'Felder').click();
      await page.clock.fastForward(482000);
      await expect(button(page, 'Entsperren')).toBeVisible();
      await expect(page.locator('#password')).toBeFocused();
      await context.clearCookies();
      if (name === 'lockedtimer') await page.clock.fastForward(3601000);
      else await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      await expect(page.getByLabel('Benutzername')).toBeFocused();
      await expect(button(page, 'Entsperren')).toHaveCount(0);
      await signIn(page, name);
      await unlock(page);
      await expect(button(page, 'Tagebuch')).toHaveAttribute('aria-current', 'page');
    },
  );
}

test('release change blocks the app until confirmed', async ({ page }) => {
  await page.goto('/');
  await expect(button(page, 'Anmelden')).toBeVisible();
  await page.evaluate(() =>
    localStorage.setItem(
      'diary.release.v1',
      JSON.stringify({ release: 'old', date: '01.01.2026' }),
    ),
  );
  let loads = 0;
  page.on('request', (r) => {
    if (new URL(r.url()).pathname === '/assets/app.js') loads++;
  });
  await page.reload();
  await expect(page.getByRole('heading')).toContainText('01.01.2026');
  await button(page, 'Nein, abbrechen').click();
  await expect(page.locator('#app')).toContainText('Abgebrochen');
  expect(loads).toBe(0);
  await page.reload();
  await button(page, 'Ja, weiter').click();
  await expect(button(page, 'Anmelden')).toBeVisible();
  await page.reload();
  await expect(button(page, 'Anmelden')).toBeVisible();
  expect(loads).toBe(2);
});

test('resumed app detects a new release and reloads only after sync', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await create(page, 'resume');
  const current = await page.locator('#app').getAttribute('data-release');
  const head = await page.request.head('/');
  expect(head.headers()['x-diary-release']).toBe(current);
  expect(head.headers()['cache-control']).toContain('no-store');
  for (const asset of ['boot.js', 'assets/app.js', 'assets/app.css', 'manifest.webmanifest']) {
    await expect(
      page.locator(`[href="./${asset}?v=${current}"],[src="./${asset}?v=${current}"]`),
    ).toHaveCount(1);
  }
  const reload = button(page, 'Neu laden');
  await expect(reload).toHaveCount(0);
  await page.route(/\/$/, (route) =>
    route.request().method() === 'HEAD'
      ? route.fulfill({ status: 200, headers: { 'X-Diary-Release': 'a'.repeat(64) } })
      : route.continue(),
  );
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(reload).toBeVisible();
  await button(page, 'MD bearbeiten').click();
  const review = page.getByLabel('Tagesnotizen', { exact: true });
  await review.fill('Vor dem Update');
  await page.route('**/api/vault', (r) => r.abort());
  page.once('dialog', (d) => d.accept());
  await reload.click();
  await expect(page.getByRole('alert')).toContainText('nicht erreichbar');
  await expect(review).toHaveValue('Vor dem Update');
  await page.unroute('**/api/vault');
  page.once('dialog', (d) => d.accept());
  await reload.click();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('Vor dem Update');
  await button(page, 'Sperren').click();
  await expect(button(page, 'Entsperren')).toBeVisible();
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
  await expect(reload).toBeVisible();
  await reload.click();
  await expect(reload).toHaveCount(0);
  await expect(button(page, 'Entsperren')).toBeVisible();
});

test('first login imports an encrypted backup without creating an empty vault', async ({
  page,
  context,
}) => {
  await create(page, 'exporter');
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('Aus meiner Sicherung');
  await synced(page);
  await button(page, 'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page, 'Backup herunterladen').click();
  const file = await (await download).path();
  await button(page, 'Abmelden').click();
  await expect(button(page, 'Anmelden')).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await login(page, 'firstimport');
  await button(page, 'Backup importieren').click();
  await button(page, 'Zurück zum leeren Tresor').click();
  await button(page, 'Backup importieren').click();
  const stale = await context.newPage();
  await stale.goto('/');
  await button(stale, 'Backup importieren').click();
  const writes: string[] = [];
  context.on('request', (req) => {
    if (['PUT', 'PATCH'].includes(req.method())) writes.push(req.headers()['if-match']);
  });
  const choose = page.getByLabel('Backup-Datei');
  const submit = async (target: Page, value: string) => {
    await target.getByLabel('Passwort des Backups', { exact: true }).fill(value);
    await button(target, 'Backup prüfen').click();
  };
  await choose.setInputFiles({
    name: 'defekt.diary',
    mimeType: 'application/octet-stream',
    buffer: Buffer.alloc(10),
  });
  await submit(page, pass);
  await expect(page.getByRole('alert')).toContainText('Tresordatei');
  await choose.setInputFiles(file);
  await submit(page, 'falsch');
  await expect(page.getByRole('alert')).toContainText('Passwort falsch');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  page.once('dialog', (d) => d.dismiss());
  await submit(page, pass);
  await expect(button(page, 'Backup prüfen')).toBeEnabled();
  expect(writes).toEqual([]);
  page.once('dialog', (d) => d.accept());
  await submit(page, pass);
  await synced(page);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue(
    'Aus meiner Sicherung',
  );
  await stale.getByLabel('Backup-Datei').setInputFiles(file);
  stale.once('dialog', (d) => d.accept());
  await submit(stale, pass);
  await expect(stale.getByRole('alert')).toContainText('Inzwischen');
  await expect(button(stale, 'Entsperren')).toBeVisible();
  expect(writes).toEqual(['0']);
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue(
    'Aus meiner Sicherung',
  );
  await expect(button(page, 'Backup importieren')).toHaveCount(0);
});

test('Markdown editor retains history across preview and completes local links, dates and lists', async ({
  page,
}, info) => {
  const issues: string[] = [];
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text());
  });
  page.on('request', (r) => {
    if (
      !r.url().startsWith('http://127.0.0.1:18746/') ||
      r.postDataBuffer()?.includes('Essensplan')
    )
      issues.push('request');
  });
  await create(page, 'editor');
  const date = page.getByLabel('Datum auswählen');
  await date.fill('2024-03-05');
  await date.blur();
  await page.keyboard.press('ArrowUp');
  await expect(date).toHaveValue('2024-02-27');
  await page.keyboard.press('ArrowDown');
  await expect(date).toHaveValue('2024-03-05');
  await button(page, 'Zu den Notizen').click();
  for (const title of ['Einkauf', 'Essensplan']) {
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel').fill(title);
    await button(page, 'Speichern').click();
    await button(page, 'Großansicht schließen').click();
  }
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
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
  await button(page, 'Lesen').click();
  await expect(page.locator('article h2')).toHaveText('Montag');
  await expect(page.locator('article p')).toHaveText('Plaen');
  await button(page, 'MD bearbeiten').click();
  await expect(editor).toBeFocused();
  await key.press(mod + '+z');
  await expect(lines).toHaveText(['## Montag', 'Plan']);
  await key.press(mod + '+Shift+z');
  await expect(lines).toHaveText(['## Montag', 'Plaen']);
  await key.type('X');
  await expect(lines).toHaveText(['## Montag', 'PlaeXn']);
  await key.press('Tab');
  await expect(editor).toBeFocused();
  await expect(lines.last()).toHaveJSProperty('textContent', 'PlaeX\tn');
  await key.press(mod + '+z');
  await expect(lines.last()).toHaveJSProperty('textContent', 'PlaeXn');
  await button(page, 'Editor-Einstellungen').click();
  await expect(page.getByLabel('Tabulator am Cursor einfügen')).toBeChecked();
  await page.getByLabel('Ganze Zeile einrücken').check();
  await button(page, 'Speichern').click();
  await expect(editor).toBeFocused();
  await key.press('Tab');
  await expect(lines.last()).toHaveJSProperty('textContent', '  PlaeXn');
  await key.press('Shift+Tab');
  await key.press('Shift+Tab');
  await expect(editor).toBeFocused();
  await expect(lines.last()).toHaveJSProperty('textContent', 'PlaeXn');
  await key.press('Escape');
  await key.press('Tab');
  await expect(editor).not.toBeFocused();
  await editor.focus();
  await key.press(mod + '+a');
  await key.type('- Mi, 23.12.: Suppe');
  await key.press('Enter');
  const suggestion = page.locator('.cm-completionLabel');
  await expect(suggestion).toHaveText('Do, 24.12.:');
  await key.press('Tab');
  await key.type('[[Ein');
  await expect(suggestion.first()).toHaveText('Einkauf');
  await key.press('Enter');
  await expect(lines.last()).toHaveText(
    /^- \[Do, 24\.12\.\]\(diary-day:\d{4}-12-24\): \[\[[a-f0-9-]+\]\]$/,
  );
  await key.press('Enter');
  await expect(suggestion).toHaveText('Fr, 25.12.:');
  await key.press('Enter');
  await expect(lines.last()).toHaveText('');
  await button(page, 'Wikilink').click();
  await page.locator('.link-dialog .note-list button').filter({ hasText: 'Einkauf' }).click();
  await expect(lines.last()).toHaveText(/^\[\[[a-f0-9-]+\]\]$/);
  await key.press('Enter');
  await key.type('1. Test');
  await key.press('Enter');
  await expect(lines.last()).toHaveText('2.');
  await key.press('Tab');
  await expect(lines.last()).toHaveJSProperty('textContent', '   1. ');
  await key.press('Shift+Tab');
  await key.press('Enter');
  await key.type('- [x] Brot');
  await key.press('Enter');
  await expect(lines.last()).toHaveText('- [ ]');
  await key.press('Enter');
  await key.press('Enter');
  await key.type('morgen');
  await expect(page.locator('.date-hint')).toBeVisible();
  await key.press('Tab');
  await expect(lines.last()).toHaveText(
    /^\[[A-Z][a-z], \d\d\.\d\d\.\d{4}\]\(diary-day:\d{4}-\d\d-\d\d\)$/,
  );
  await button(page, 'Tabelle einfügen').click();
  await button(page, 'Datum einfügen').click();
  await page.getByLabel('Datum für die Notiz').fill('2024-02-29');
  await button(page, 'Einfügen').click();
  await key.press('Tab');
  await key.type('Suppe');
  await button(page, 'Ausrichten').click();
  await button(page, '+ Zeile').click();
  await button(page, '+ Spalte').click();
  await button(page, 'Lesen').click();
  await expect(page.locator('article th')).toHaveCount(3);
  await expect(page.locator('article th')).toHaveText(['', '', '']);
  await expect(page.locator('article tbody tr')).toHaveCount(2);
  await expect(page.locator('article td')).toContainText(['Do, 29.02.2024', 'Suppe']);
  await button(page, 'MD bearbeiten').click();
  await key.press(mod + '+z');
  await button(page, 'Lesen').click();
  await expect(page.locator('article th')).toHaveCount(2);
  await button(page, 'MD bearbeiten').click();
  for (const width of [1400, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    await page.screenshot({ path: info.outputPath('editor-' + width + '.png'), fullPage: true });
  }
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await page.locator('.list button').filter({ hasText: 'Essensplan' }).click();
  await expect(page.getByRole('textbox', { name: 'Visueller Text' })).toBeVisible();
  await button(page, 'MD bearbeiten').click();
  await button(page, 'Editor-Einstellungen').click();
  await expect(page.getByLabel('Ganze Zeile einrücken')).toBeChecked();
  await button(page, 'Abbrechen').click();
  await expect(editor).toContainText(/\[\[[a-f0-9-]{36}\]\]/);
  expect(issues).toEqual([]);
});

test('upload waits for a pause, has a deadline and flushes on lock', async ({ page }) => {
  await page.clock.install();
  await create(page, 'debounce');
  await page.clock.pauseAt(new Date(Date.now() + 3000));
  const uploads: string[] = [];
  page.on('request', (r) => {
    if (['PUT', 'PATCH'].includes(r.method())) uploads.push(r.headers()['if-match']);
  });
  await button(page, 'MD bearbeiten').click();
  const review = page.getByLabel('Tagesnotizen', { exact: true });
  await review.fill('one');
  await page.clock.runFor(1500);
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  await review.fill('two');
  await page.clock.runFor(1999);
  expect(uploads).toEqual([]);
  await page.clock.runFor(1);
  await synced(page);
  expect(uploads).toEqual(['1']);

  for (let i = 0; i < 10; i++) {
    await review.fill('continuous ' + i);
    await page.clock.runFor(1000);
    if (i < 9) expect(uploads).toEqual(['1']);
  }
  await synced(page);
  expect(uploads).toEqual(['1', '2']);
  // Hold a checkpoint past the idle timer. Its older snapshot must never win the race.
  await page.evaluate(() => {
    const encrypt = crypto.subtle.encrypt.bind(crypto.subtle);
    const gate = new Promise<void>((resolve) =>
      window.addEventListener('resume-test', () => resolve(), { once: true }),
    );
    crypto.subtle.encrypt = async (...args) => {
      await gate;
      return encrypt(...args);
    };
  });
  await review.fill('intermediate');
  await page.clock.runFor(300);
  await review.fill('after slow checkpoint');
  await page.clock.runFor(2000);
  expect(uploads).toEqual(['1', '2']);
  await page.evaluate(() => window.dispatchEvent(new Event('resume-test')));
  await synced(page);
  expect(uploads).toEqual(['1', '2', '3']);
  await review.fill('last edit');
  await button(page, 'Sperren').click();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('last edit');
  await page.clock.runFor(11000);
  expect(uploads).toEqual(['1', '2', '3', '4']);
});

test('full vault rejects growth and exports a restorable encrypted backup', async ({
  page,
}, info) => {
  test.setTimeout(90000);
  const { unseal } = await import('../frontend/crypto');
  const { writeFile } = await import('node:fs/promises');
  const documentResponse = page.waitForResponse((r) => r.request().resourceType() === 'document');
  await create(page, 'fullvault');
  expect((await documentResponse).headers()['content-security-policy']).toContain(
    "'wasm-unsafe-eval'",
  );
  await button(page, 'MD bearbeiten').click();
  const review = page.getByLabel('Tagesnotizen', { exact: true });
  await review.fill('Letzter gültiger Stand');
  await button(page, 'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page, 'Backup herunterladen').click();
  const seed = await unseal(new Uint8Array(await readFile(await (await download).path())), pass);
  const SQL = await initSqlJs();
  const db = new SQL.Database(seed.plain);
  db.run('ALTER TABLE notes DROP COLUMN link_id; PRAGMA user_version=3;');
  const used = Number(db.exec('PRAGMA page_count')[0].values[0][0]);
  // Fill the legacy container to its limit. DIARY002 has room for one more page.
  db.run("INSERT INTO notes(title,body) VALUES ('Test',printf('%.*c',?, 'X'))", [
    (8191 - used) * 4092,
  ]);
  const plain = new Uint8Array(db.export());
  db.close();
  expect(plain.length).toBe(8191 * 4096);
  const path = info.outputPath('full.diary');
  const { seal } = await import('./legacy');
  await writeFile(path, await seal(seed.secret, plain));
  async function restore(file: string) {
    await page.getByLabel('Backup-Datei').setInputFiles(file);
    await page.locator('#password').fill(pass);
    page.once('dialog', (d) => d.accept());
    await button(page, 'Backup prüfen').click();
    await button(page, 'MD bearbeiten').click();
    await expect(review).toHaveValue('Letzter gültiger Stand', { timeout: 15000 });
  }
  await synced(page);
  const report = page.waitForResponse('**/api/upload-limit');
  await page.route('**/api/vault', (r) => r.fulfill({ status: 413 }), { times: 1 });
  await restore(path);
  await expect(page.getByRole('alert')).toContainText('Upload zu groß');
  const response = await report;
  expect(response.status()).toBe(204);
  expect(response.request().postData()).toBeNull();
  await expect(page.getByText(/Tresor zu mindestens 90/)).toBeVisible();
  await review.fill('X'.repeat(16000));
  await expect(page.getByLabel(/Abgewiesener Text zum Kopieren/)).toHaveValue('X'.repeat(16000));
  await expect(page.getByRole('alert')).toContainText('Tresor voll');
  await expect(review).toHaveValue('Letzter gültiger Stand');
  const rescue = page.waitForEvent('download');
  await button(page, 'Backup exportieren').click();
  const file = await (await rescue).path();
  const exported = await readFile(file);
  expect(exported.subarray(0, 8).toString()).toBe('DIARY002');
  const saved = await unseal(new Uint8Array(exported), pass);
  expect(saved.plain.length).toBe(8191 * 4096);
  const check = new SQL.Database(saved.plain);
  expect(check.exec('PRAGMA integrity_check')[0].values[0][0]).toBe('ok');
  expect(check.exec('SELECT body FROM entries')[0].values[0][0]).toBe('Letzter gültiger Stand');
  expect(check.exec('SELECT length(body) FROM notes')[0].values[0][0]).toBe((8191 - used) * 4092);
  check.close();
  await button(page, 'Erneut versuchen').click();
  await synced(page);
  await button(page, 'Sicherung').click();
  await restore(file);
  // Restoring this nearly full vault requires another complete upload.
  await expect(page.getByRole('status')).toHaveText('Synchronisiert', { timeout: 15000 });
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue('Letzter gültiger Stand');
  const delta = page.waitForRequest(
    (r) => r.url().endsWith('/api/vault') && r.method() === 'PATCH',
  );
  await review.fill('Letzter gültiger Punkt');
  expect((await delta).postDataBuffer()?.length).toBe(4184);
  await synced(page);
  const growth = page.waitForRequest(
    (r) => r.url().endsWith('/api/vault') && r.method() === 'PATCH',
  );
  const last = 'x'.repeat(5000);
  await review.fill(last);
  expect((await growth).postDataBuffer()?.readUInt32BE(52)).toBe(8192);
  await synced(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await review.fill(last.repeat(2));
  await expect(page.getByRole('alert')).toContainText('Tresor voll');
  await expect(review).toHaveValue(last);
  await expect(page.getByLabel(/Abgewiesener Text zum Kopieren/)).toHaveValue(last.repeat(2));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue(last);
});

test('note links retain their target, refresh their label and respect deletion', async ({
  page,
}) => {
  await create(page, 'links');
  await button(page, 'Notizen').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
  async function add(title: string) {
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel').fill(title);
    await button(page, 'Speichern').click();
    await button(page, 'Großansicht schließen').click();
  }
  await add('Ziel');
  await button(page, 'Metadaten bearbeiten').click();
  const folder = page.getByRole('combobox', { name: 'Ordner', exact: true });
  await folder.selectOption({ label: 'Neuer Ordner …' });
  await page.getByLabel('Ordnername').fill('Archiv');
  await button(page, 'Speichern').click();
  await button(page, 'Neue Notiz').click();
  await expect(folder).toHaveValue('fArchiv');
  await folder.selectOption('');
  await page.getByLabel('Titel', { exact: true }).fill('Quelle');
  await button(page, 'Speichern').click();
  await button(page, 'Großansicht schließen').click();
  const filter = page.getByLabel('Ordner filtern');
  await button(page, 'Ohne Ordner').click();
  await expect(button(page, 'Ohne Ordner')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.note-list button')).toHaveCount(1);
  await expect(page.locator('.note-list button')).toHaveAccessibleName('Quelle');
  await page.locator('.note-list button').click();
  await expect(filter.locator('option:checked')).toHaveText('Ohne Ordner');
  await button(page, 'Alle Ordner').click();
  await button(page, 'MD bearbeiten').click();
  await editor.fill('[[Ziel]]\n\n`[[Ziel]]`');
  await button(page, 'Tagebuch').click();
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('[[Ziel]]');
  await button(page, 'Notizen').click();
  await page.locator('.note-list button').filter({ hasText: 'Ziel' }).click();
  await button(page, 'Metadaten bearbeiten').click();
  await page.getByLabel('Titel').fill('Neuer Titel');
  await expect(folder.locator('option:checked')).toHaveText('Archiv');
  await button(page, 'Speichern').click();
  await expect(page.getByText('Rückverweise')).toBeVisible();
  await button(page, 'Tagebuch').click();
  await button(page, 'Lesen').click();
  await expect(page.locator('.journal-markdown article button')).toHaveText('Neuer Titel');
  await button(page, 'Notizen').click();
  await page.locator('.note-list button').filter({ hasText: 'Quelle' }).click();
  await button(page, 'MD bearbeiten').click();
  const lines = editor.locator('.cm-line');
  await expect(lines.first()).toHaveText(/^\[\[[a-f0-9-]+\]\]$/);
  await expect(lines.last()).toHaveText('`[[Ziel]]`');
  const idLink = await lines.first().textContent();
  await button(page, 'Lesen').click();
  await page.locator('article').getByRole('button', { name: 'Neuer Titel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Neuer Titel', exact: true })).toBeVisible();
  await page.locator('.note-list button').filter({ hasText: 'Quelle' }).click();
  await button(page, 'MD bearbeiten').click();
  await editor.press('Control+Home');
  await editor.press('Home');
  await editor.press('ArrowRight');
  await editor.press('ArrowRight');
  await button(page, 'Wikilink').click();
  await expect(page.locator('.link-dialog .note-list button[aria-pressed=true]')).toContainText(
    'Neuer Titel',
  );
  await page.keyboard.press('Enter');
  await expect(lines.first()).toHaveText(idLink!);
  await page.locator('.note-list button').filter({ hasText: 'Neuer Titel' }).click();
  page.once('dialog', (d) => d.accept());
  await button(page, 'Notiz löschen').click();
  await add('Neuer Titel');
  await page.locator('.note-list button').filter({ hasText: 'Quelle' }).click();
  await button(page, 'MD bearbeiten').click();
  await button(page, 'Lesen').click();
  await page
    .locator('article')
    .getByRole('button', { name: 'Verknüpfte Notiz', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('nicht vorhanden');
  await expect(page.getByRole('heading', { name: 'Quelle', exact: true })).toBeVisible();
});

test('encrypted pictures survive retry, reload, another device and full restore', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(80000);
  await create(page, 'pictures');
  await button(page, 'Zu den Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Fotos');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
  await editor.fill('Start ');
  await synced(page);
  const puts: Buffer[] = [];
  let vaultWrites = 0;
  page.on('request', (req) => {
    if (req.url().endsWith('/api/vault') && ['PATCH', 'PUT'].includes(req.method())) vaultWrites++;
    if (req.url().includes('/api/attachments/') && req.method() === 'PUT')
      puts.push(req.postDataBuffer()!);
  });
  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2500;
    canvas.height = 500;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#5755ca';
    c.fillRect(0, 0, 2500, 500);
    return canvas.toDataURL('image/jpeg').split(',')[1];
  });
  await expect(page.getByLabel('Bild auswählen')).toBeHidden();
  const picker = page.waitForEvent('filechooser');
  await button(page, 'Bild einfügen').click();
  await (
    await picker
  ).setFiles({ name: 'invalid.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<svg/>') });
  await expect(page.getByRole('alert')).toContainText('JPEG');
  await page.route('**/api/attachments/*', (route) => route.abort(), { times: 1 });
  await page.getByLabel('Bild auswählen').setInputFiles({
    name: 'private-name.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(image, 'base64'),
  });
  await expect(editor).toContainText('diary-image:');
  await page.keyboard.type('Indigo');
  await expect(page.getByRole('alert')).toContainText('Server nicht erreichbar');
  expect(vaultWrites).toBe(0);
  expect(puts[0].subarray(0, 8).toString()).toBe('DIMG0001');
  expect(puts[0].includes('private-name')).toBe(false);
  await button(page, 'Lesen').click();
  await expect(page.getByAltText('Indigo')).toHaveJSProperty('naturalWidth', 2048);
  const rescue = page.waitForEvent('download');
  await button(page, 'Backup exportieren').click();
  expect((await readFile(await (await rescue).path())).subarray(0, 8).toString()).toBe('DIARY003');
  await page.reload();
  const locked = page.waitForEvent('download');
  await button(page, 'Export').click();
  expect((await readFile(await (await locked).path())).includes(puts[0])).toBe(true);
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page, 'Lokalen Stand öffnen').click();
  await synced(page);
  expect(puts[1].equals(puts[0])).toBe(true);
  await expect(page.getByRole('heading', { name: 'Fotos' })).toBeVisible();
  await button(page, 'MD bearbeiten').click();
  const png = await readFile('templates/icon-192.png');
  let release!: () => void;
  const pause = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/api/attachments/*',
    async (route) => {
      await pause;
      await route.continue();
    },
    { times: 1 },
  );
  const transfer = await page.evaluateHandle((data) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(data)], 'icon.png', { type: 'image/png' }));
    return transfer;
  }, Array.from(png));
  const box = (await editor.boundingBox())!;
  await editor.dispatchEvent('drop', {
    dataTransfer: transfer,
    clientX: box.x + 2,
    clientY: box.y + 13,
  });
  await expect(editor).toHaveText(/^!\[Bild\].*Start !\[Indigo\]/);
  await expect.poll(() => puts.length).toBe(3);
  await editor.press('ControlOrMeta+a');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type(' Text');
  await expect(editor).toHaveText(/\)\{width=900 height=180\} Text$/);
  await expect(page.getByRole('status')).toHaveText('Lokal verschlüsselt');
  release();
  await synced(page);
  expect(puts).toHaveLength(3);
  async function preview(target: Page) {
    await button(target, 'Notizen').click();
    await button(target, 'Lesen').click();
    await expect(target.locator('article img')).toHaveCount(2);
    await expect(target.locator('article')).toContainText('Text');
    await expect(target.getByAltText('Indigo')).toHaveJSProperty('naturalWidth', 2048);
  }
  const other = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await login(other, 'pictures');
  await unlock(other);
  await preview(other);
  await other.screenshot({ path: info.outputPath('mobile-images.png'), fullPage: true });
  await other.close();
  await button(page, 'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page, 'Backup herunterladen').click();
  const file = await readFile(await (await download).path());
  expect(file.includes('Indigo')).toBe(false);
  expect(file.includes(puts[0])).toBe(true);
  await button(page, 'Abmelden').click();
  await button(page, 'Anmelden').waitFor();
  await login(page, 'album');
  await button(page, 'Backup importieren').click();
  async function restore(buffer: Buffer) {
    await page
      .getByLabel('Backup-Datei')
      .setInputFiles({ name: 'images.diary', mimeType: 'application/octet-stream', buffer });
    await page.locator('#password').fill(pass);
    await button(page, 'Backup prüfen').click();
  }
  await restore(file.subarray(0, -1));
  await expect(page.getByRole('alert')).toContainText('fehlen');
  const broken = Buffer.from(file);
  broken[broken.length - 1] ^= 1;
  await restore(broken);
  await expect(page.getByRole('alert')).toContainText('beschädigt');
  page.once('dialog', (d) => d.accept());
  await restore(file);
  await synced(page);
  await page.reload();
  await unlock(page);
  await preview(page);
  await button(page, 'Sicherung').click();
  page.once('dialog', (d) => d.accept());
  await restore(file);
  await preview(page);
  await synced(page);
});

test('visual list creates one item per selected line and outdents pasted spaces', async ({
  page,
}) => {
  await create(page, 'visuallines');
  await button(page, 'Zu den Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Rezept');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByRole('textbox', { name: 'Markdown', exact: true });
  const original = '**Mehl**\nMilch  \nSalz';
  await raw.fill(original);
  await button(page, 'Visuell').click();
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  const formatting = page.getByRole('group', { name: 'Formatierung' });
  const linkTool = formatting.getByRole('button', { name: 'Link einfügen' });
  await expect(linkTool).toBeVisible();
  await expect(formatting.getByRole('button', { name: 'Datum einfügen' })).toHaveCount(0);
  await editor.press('ControlOrMeta+a');
  await button(page, 'Aufzählung').click();
  await expect(editor.locator('li')).toHaveText(['Mehl', 'Milch', 'Salz']);
  await expect(editor.locator('li strong')).toHaveText('Mehl');
  await button(page, 'Rückgängig').click();
  await expect(editor.locator('li')).toHaveCount(0);
  await button(page, 'MD bearbeiten').click();
  await expect(raw.locator('.cm-line')).toHaveText(original.split('\n'));

  await raw.fill('Vorher\n**Mehl**\nMilch  \nDanach');
  await button(page, 'Visuell').click();
  await editor.focus();
  await editor.evaluate((el) => {
    const first = el.querySelector('strong')!.firstChild!;
    const last = el.querySelector('br')!.nextSibling!;
    getSelection()!.setBaseAndExtent(first, 0, last, 0);
  });
  await button(page, 'Aufzählung').click();
  await expect(editor.locator('li')).toHaveText(['Mehl', 'Milch']);
  await expect(editor.locator(':scope > p')).toHaveText(['Vorher', 'Danach']);

  await button(page, 'MD bearbeiten').click();
  await raw.fill('');
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, 'Visuell').click();
  await expect(linkTool).toBeInViewport();
  await editor.focus();
  await editor.evaluate((el) => {
    const data = new DataTransfer();
    data.setData('text/plain', '   Mehl\n  Milch\n Salz');
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  await button(page, 'Ohne Formatierung').click();
  const paragraphs = editor.locator('p');
  await expect(paragraphs).toHaveCount(1);
  const lines = () => paragraphs.evaluate((node) => (node as HTMLElement).innerText.split('\n'));
  await expect.poll(lines).toEqual(['   Mehl', '  Milch', ' Salz']);
  await editor.press('ControlOrMeta+a');
  await button(page, 'Ausrücken').click();
  await expect.poll(lines).toEqual([' Mehl', 'Milch', 'Salz']);
  await editor.press('ControlOrMeta+a');
  await button(page, 'Aufzählung').click();
  await expect
    .poll(() => editor.locator('li').evaluateAll((nodes) => nodes.map((node) => node.textContent)))
    .toEqual(['Mehl', 'Milch', 'Salz']);
  await button(page, 'Rückgängig').click();
  await expect.poll(lines).toEqual([' Mehl', 'Milch', 'Salz']);
  await editor.press('ControlOrMeta+a');
  await button(page, 'Ausrücken').click();
  await expect.poll(lines).toEqual(['Mehl', 'Milch', 'Salz']);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await page.locator('.note-list').getByRole('button', { name: 'Rezept', exact: true }).click();
  await button(page, 'Visuell').click();
  await expect(paragraphs).toHaveCount(1);
  await expect.poll(lines).toEqual(['Mehl', 'Milch', 'Salz']);
});

test('visual list shortcuts use the shared editor preferences', async ({ page }) => {
  await create(page, 'visualsettings');
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  const listSetting = 'Listen in „Visuell“ beim Tippen beginnen';
  for (const [marker, list] of [
    ['-', 'ul'],
    ['*', 'ul'],
    ['1.', 'ol'],
  ]) {
    await editor.focus();
    await page.keyboard.type(marker + ' ');
    await expect(editor.locator(list + ' > li')).toHaveCount(1);
    await page.keyboard.type('Mehl');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Salz');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Danach');
    await expect(editor.locator(list + ' > li')).toHaveText(['Mehl', 'Salz']);
    await expect(editor.locator(':scope > p').last()).toHaveText('Danach');
    await button(page, 'MD bearbeiten').click();
    await raw.fill('');
    await button(page, 'Visuell').click();
  }
  await editor.focus();
  await page.keyboard.type('- ');
  await button(page, 'Rückgängig').click();
  await expect(editor.locator('ul')).toHaveCount(0);
  await expect(editor.locator('p')).toHaveText('-');
  await button(page, 'MD bearbeiten').click();
  await raw.fill('');
  await button(page, 'Visuell').click();

  await page.setViewportSize({ width: 375, height: 820 });
  const gear = button(page, 'Editor-Einstellungen');
  await expect(gear).toBeInViewport();
  await expect(button(page, 'Hilfe zum Editor')).toBeInViewport();
  await expect(button(page, 'Link einfügen')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await gear.click();
  const settings = page.getByRole('dialog', { name: 'Editor-Einstellungen' });
  for (const action of ['outside', 'escape']) {
    await expect(settings.getByLabel(listSetting)).toBeChecked();
    await settings.getByLabel(listSetting).uncheck();
    await settings.getByRole('heading').click();
    await expect(settings).toBeVisible();
    if (action === 'outside') await page.mouse.click(2, 2);
    else await page.keyboard.press('Escape');
    await expect(settings).toHaveCount(0);
    await expect(editor).toBeFocused();
    await gear.click();
  }
  await expect(settings.getByLabel(listSetting)).toBeChecked();
  await expect(settings.getByLabel('Überschriften im Text')).toBeVisible();
  await expect(
    settings.getByLabel('Tagebucheinträge, die älter als zwei Tage sind, nur lesen'),
  ).toBeChecked();
  await settings.getByLabel('Schrift für Einträge und Notizen').selectOption('mono');
  await settings.getByLabel(listSetting).uncheck();
  await settings.getByRole('button', { name: 'Speichern' }).click();
  await expect(settings).toHaveCount(0);
  await expect(editor).toBeFocused();
  await page.keyboard.type('- Klartext');
  await expect(editor.locator(':scope > p')).toHaveText('- Klartext');

  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Profil und Farben').click();
  const profile = page.getByRole('dialog', { name: 'Profil und Farben' });
  await expect(profile.getByLabel(listSetting)).not.toBeChecked();
  await expect(profile.getByLabel('Schrift für Einträge und Notizen')).toHaveValue('mono');
});

test('nested lists use sibling dates and unwind one level at a time', async ({ page }) => {
  await create(page, 'nested');
  await button(page, 'Zu den Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Reise');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
  const last = editor.locator('.cm-line').last();
  const suggestion = page.locator('.cm-completionLabel');
  const key = page.keyboard;
  await editor.click();
  await key.type('- 30.12.2026: Reise');
  await key.press('Enter');
  await expect(suggestion).toHaveText('31.12.2026:');
  await button(page, 'Einrücken').click();
  await expect(last).toHaveJSProperty('textContent', '  - ');
  await expect(suggestion).toHaveCount(0);
  await key.type('01.02.2026: Ticket');
  await key.press('Enter');
  await expect(suggestion).toHaveText('02.02.2026:');
  await key.press('Shift+Tab');
  await expect(last).toHaveJSProperty('textContent', '- ');
  await expect(suggestion).toHaveText('31.12.2026:');
  await key.press('Tab');
  await key.type('Ziel');
  await key.press('Enter');
  await key.press('Enter');
  await key.type('@24.12.2026');
  await expect(suggestion).toHaveCount(0);
  await expect(page.locator('.date-hint')).toHaveCount(0);
  await expect(last).toHaveText('@24.12.2026');
  await key.press('Enter');
  await key.type('a@mo');
  await expect(suggestion).toHaveCount(0);
});

test('quiet date hints, mobile register and calendar tables', async ({ page }, info) => {
  const issues: string[] = [];
  page.on('pageerror', (e) => issues.push(e.message));
  await create(page, 'calendarplan');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Reiseplanung');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
  const key = page.keyboard;
  const hint = page.locator('.date-hint');
  await editor.click();
  await key.type('1.1');
  await expect(hint).toHaveCount(0);
  await key.type('.');
  await expect(hint).toHaveCount(2);
  await hint.last().click();
  await expect(editor).toHaveText(/tag, 1\.1\.\d{4}|Mittwoch, 1\.1\.\d{4}/);
  await key.press('ControlOrMeta+a');
  await key.type('@d+3');
  await expect(hint).toHaveCount(0);
  await expect(editor).toHaveText('@d+3');
  await key.press('ControlOrMeta+a');
  await key.type('- Montag, 21.12.2026: [Salatrezept](diary-note:example)');
  await key.press('Enter');
  await key.type('Dienstag');
  await expect(hint).toHaveText('Dienstag, 22.12.2026');
  await key.type(', ');
  await expect(hint).toHaveText('Dienstag, 22.12.2026');
  await key.type('22.');
  await expect(hint).toHaveText('Dienstag, 22.12.2026');
  await key.press('Tab');
  await expect(editor.locator('.cm-line').last()).toHaveText(
    '- [Dienstag, 22.12.2026](diary-day:2026-12-22)',
  );
  await key.press('ControlOrMeta+a');
  await key.type('- So, 20.12.2026: Start');
  await key.press('Enter');
  await key.type('Mo, 21.');
  await expect(hint).toHaveText('Mo, 21.12.2026');
  await page.screenshot({ path: info.outputPath('hint.png') });
  await key.press('Tab');
  await expect(editor.locator('.cm-line').last()).toHaveText(
    '- [Mo, 21.12.2026](diary-day:2026-12-21)',
  );
  await key.press('ControlOrMeta+z');
  await expect(editor.locator('.cm-line').last()).toHaveText('- Mo, 21.');
  await key.type(' Termin');
  await expect(hint).toHaveCount(0);
  await key.press('Enter');
  await key.press('Enter');
  await button(page, 'Tabelle einfügen').click();
  await key.type('So, 20.12.2026');
  await button(page, '+ Zeile').click();
  await key.type('21.');
  await expect(hint).toHaveText('21.12.2026');
  await hint.click();
  await expect(editor).toContainText('21.12.2026');
  await button(page, 'Datum einfügen').click();
  await button(page, 'Zeitraum').click();
  await button(page, 'Spalte füllen').click();
  await expect(page.getByRole('alert')).toContainText('überschreiben');
  await button(page, 'Datum einfügen').click();
  await button(page, '+ Zeile').click();
  async function range() {
    await button(page, 'Datum einfügen').click();
    await button(page, 'Zeitraum').click();
    await page.getByLabel('Datum für die Notiz').fill('2024-02-28');
    await page.getByLabel('Bis einschließlich').fill('2024-03-01');
  }
  await range();
  await button(page, 'Spalte füllen').click();
  await button(page, 'Lesen').click();
  await expect(page.locator('article tbody tr')).toHaveCount(5);
  await expect(page.locator('article')).toContainText('Do, 29.02.2024');
  await button(page, 'MD bearbeiten').click();
  await key.press('ControlOrMeta+z');
  await expect(editor).not.toContainText('29.02.2024');
  await key.press('ControlOrMeta+a');
  await key.press('Backspace');
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, 'Hilfe zum Editor').click();
  const help = page.getByRole('dialog', { name: 'Schreibhilfe' });
  await help.getByText('Datum und Wochentage').click();
  await expect(help).toContainText('zuerst der letzte Freitag');
  await page.screenshot({ path: info.outputPath('help.png') });
  await key.press('Escape');
  await expect(help).toBeHidden();
  await range();
  await page.screenshot({ path: info.outputPath('range.png'), fullPage: true });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  await button(page, 'Tabelle anlegen').click();
  await button(page, 'Lesen').click();
  await expect(page.locator('article tbody tr')).toHaveCount(3);
  await page.getByRole('button', { name: /Liste \(/ }).click();
  await expect(page.getByLabel('Notizen durchsuchen')).toBeVisible();
  expect(issues).toEqual([]);
});

test('icon hints follow mouse and keyboard and close on Escape without moving focus', async ({
  page,
}) => {
  await page.goto('/');
  const show = button(page, 'Passwort anzeigen');
  const tip = page.locator('.action-tooltip');
  await show.hover();
  await expect(show).not.toHaveAttribute('title');
  await expect(tip).toHaveText('Passwort anzeigen');
  await tip.hover();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await page.locator('#login-password').focus();
  await page.keyboard.press('Tab');
  await expect(show).toBeFocused();
  await expect(show).toHaveCSS('outline-style', 'solid');
  await expect(tip).toHaveText('Passwort anzeigen');
  await show.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(show).toBeFocused();
  await show.press('Enter');
  await expect(button(page, 'Passwort verbergen')).toBeFocused();
});

test.describe('mobile note editor', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });
  test('tap a date in the second column and dismiss hints without inserting', async ({ page }) => {
    await create(page, 'datephone');
    await button(page, 'Notizen').tap();
    await button(page, 'Neue Notiz').tap();
    await page.getByLabel('Titel').fill('Termine');
    await button(page, 'Speichern').tap();
    await button(page, 'MD bearbeiten').tap();
    await button(page, 'Hilfe zum Editor').tap();
    await expect(button(page, 'Hilfe schließen')).toBeVisible();
    await expect(page.locator('.action-tooltip')).toHaveCount(0);
    await page.getByText('Datum und Wochentage').tap();
    await button(page, 'Hilfe schließen').tap();
    const editor = page.getByLabel('Markdown', { exact: true });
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
    await button(page, 'Lesen').tap();
    await expect(page.locator('article td')).toHaveText(['A | B', '31.12.2031', 'C', '01.01.2032']);
    await button(page, 'MD bearbeiten').tap();
    await editor.tap();
    await key.press('ControlOrMeta+a');
    await button(page, 'Auswahl verschieben').tap();
    await expect(page.locator('.selection-preview')).toContainText('Ort');
    await button(page, 'Abbrechen').tap();
    await expect(editor).toContainText('01.01.2032');
  });
});

test('move three Markdown lines only on confirmation and preserve the source on cancel', async ({
  page,
}, info) => {
  await create(page, 'extract');
  await button(page, 'Notizen').click();
  const lines = ['Davor', '## Abschnitt', '- Käse 🧀', '- Brot', 'Danach'];
  await page.getByLabel('Markdown importieren').setInputFiles({
    name: 'Quelle.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from(lines.join('\r\n')),
  });
  const folder = page.getByRole('combobox', { name: 'Ordner', exact: true });
  const leaveLink = page.getByRole('checkbox', { name: 'Link zur Zielnotiz hinterlassen' });
  await expect(leaveLink).toHaveCount(0);
  await folder.selectOption({ label: 'Neuer Ordner …' });
  await page.getByLabel('Ordnername').fill('Reise');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByLabel('Markdown', { exact: true });
  const move = button(page, 'Auswahl verschieben');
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
  await expect(page.getByLabel('Titel', { exact: true })).toBeFocused();
  await expect(folder.locator('option:checked')).toHaveText('Reise');
  await expect(page.locator('.selection-preview p')).toHaveText(
    'Inhalt zu Beginn: Abschnitt Käse 🧀 Brot',
  );
  await expect(page.locator('.selection-preview strong')).toHaveText('Abschnitt');
  await expect(leaveLink).not.toBeChecked();
  await leaveLink.check();
  await button(page, 'Abbrechen').click();
  await expect(editor).toBeFocused();
  await expect(editor.locator('.cm-line')).toHaveText(lines);
  await expect(move).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await move.click();
  await expect(leaveLink).not.toBeChecked();
  await page.getByLabel('Titel', { exact: true }).fill('Quelle');
  await button(page, 'Speichern').click();
  await expect(page.getByRole('alert')).toContainText('schon');
  await button(page, 'Abbrechen').click();
  await expect(editor.locator('.cm-line')).toHaveText(lines);
  await move.click();
  await page.getByLabel('Titel', { exact: true }).fill('Einkauf');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  await page.screenshot({ path: info.outputPath('move.png'), fullPage: true });
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1, 4), '']);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await page.locator('.note-list button').filter({ hasText: 'Quelle' }).click();
  await button(page, 'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText(['Davor', 'Danach']);

  await page.setViewportSize({ width: 1200, height: 900 });
  await editor.fill(lines.join('\n'));
  await key.press('ControlOrMeta+a');
  await key.press('ArrowLeft');
  await key.press('ArrowDown');
  for (let i = 0; i < 3; i++) await key.press('Shift+ArrowDown');
  await move.click();
  await leaveLink.check();
  await page.getByLabel('Titel', { exact: true }).fill('Packliste');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1, 4), '']);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await page.locator('.note-list button').filter({ hasText: 'Quelle' }).click();
  await button(page, 'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText([
    'Davor',
    /^\[\[[a-f0-9-]{36}\]\]$/,
    'Danach',
  ]);
  await button(page, 'Lesen').click();
  await page.locator('article').getByRole('button', { name: 'Packliste' }).click();
  await button(page, 'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1, 4), '']);
  await editor.focus();
  await key.press('ControlOrMeta+a');
  await move.click();
  const destination = page.getByRole('combobox', { name: 'Zielnotiz', exact: true });
  await expect(destination.locator('option')).toHaveText([
    'Neue Notiz …',
    'Einkauf · Reise',
    'Quelle · Reise',
  ]);
  await destination.selectOption({ label: 'Einkauf · Reise' });
  await button(page, 'Abbrechen').click();
  await expect(editor.locator('.cm-line')).toHaveText([...lines.slice(1, 4), '']);
  await move.click();
  await destination.selectOption({ label: 'Einkauf · Reise' });
  await leaveLink.check();
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const combined = [...lines.slice(1, 4), '', ...lines.slice(1, 4), ''];
  await expect(editor.locator('.cm-line')).toHaveText(combined);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await page.locator('.note-list button').filter({ hasText: 'Packliste' }).click();
  await button(page, 'Lesen').click();
  await page.locator('article').getByRole('button', { name: 'Einkauf' }).click();
  await button(page, 'MD bearbeiten').click();
  await expect(editor.locator('.cm-line')).toHaveText(combined);
});

test('profile artwork, automatic palette, contrast and account isolation', async ({
  page,
}, info) => {
  await login(page, 'profile');
  const edit = button(page, 'Willkommensbild ändern');
  await page.locator('.art').hover();
  await edit.click();
  const dialog = page.getByRole('dialog', { name: 'Profil und Farben' });
  await button(page, 'Nordlicht').click();
  await expect(dialog).toHaveAttribute('data-theme', 'mint');
  await page.screenshot({ path: info.outputPath('profile.png') });
  await button(page, 'Abbrechen').click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.art > .lake')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 760 });
  await edit.click();
  const file = dialog.locator('input[type=file]');
  await file.setInputFiles({
    name: 'invalid.png',
    mimeType: 'image/png',
    buffer: Buffer.from('<svg/>'),
  });
  await expect(dialog.getByRole('alert')).toBeVisible();
  const green = await page.evaluate(() => {
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#22cc66';
    ctx.fillRect(0, 0, 300, 150);
    return canvas.toDataURL().split(',')[1];
  });
  await file.setInputFiles({
    name: 'green.png',
    mimeType: 'image/png',
    buffer: Buffer.from(green, 'base64'),
  });
  await expect(dialog).toHaveAttribute('data-theme', 'mint');
  await expect(dialog.locator('img')).toBeVisible();
  await expect(button(page, 'Speichern')).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: info.outputPath('phone.png') });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await button(page, 'Speichern').click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.art > .scene img')).toHaveAttribute('src', /^blob:/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mint');
  await setupVault(page);
  const selected = page.locator('.day[aria-pressed=true]');
  const day = await selected.getAttribute('aria-label');
  await button(page, 'Profil und Farben').click();
  await dialog.press('ArrowLeft');
  await expect(selected).toHaveAttribute('aria-label', day!);
  await button(page, 'Weitere Farbschemata').click();
  for (const [name, theme] of Object.entries({
    Indigo: 'indigo',
    Beere: 'berry',
    Bernstein: 'amber',
    Minze: 'mint',
    Flieder: 'lilac',
    Koralle: 'coral',
    Limette: 'lime',
    Sand: 'sand',
    Eis: 'ice',
    Ozean: 'ocean',
  })) {
    await button(page, name).click();
    await expect(dialog).toHaveAttribute('data-theme', theme);
    const ratios = await dialog.evaluate((el) => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      const luminance = (color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (x) => x / 255).map((c) =>
          c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
        );
        return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
      };
      const styles = getComputedStyle(el);
      const lum = (key: string) => luminance(styles.getPropertyValue('--' + key).trim());
      return [
        lum('primary') / lum('on-primary'),
        lum('soft') / lum('surface'),
        lum('accent') / lum('selected'),
        lum('contrast') / lum('surface'),
      ];
    });
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  }
  await button(page, 'Speichern').click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'ocean');
  await expect(page.locator('.art > .scene img')).toBeVisible();
  const csrf = (await (await page.request.get('/api/session')).json()).csrf;
  expect((await page.request.get('/api/profile')).status()).toBe(403);
  const put = (data: object) =>
    page.request.put('/api/profile', { headers: { 'X-CSRF-Token': csrf }, data });
  for (const invalid of [
    { font: 'other' },
    { headingFont: 'unknown' },
    { textHeadingFont: 'unknown' },
    { headingGap: 'huge' },
    { serifHeadings: 1 },
    { serifMarkdownHeadings: 1 },
    { accentBold: 1 },
    { pasteMode: 'html' },
    { angle: 361 },
    { gradient: 1 },
    { endColor: 'url(unsafe)' },
  ]) {
    expect((await put({ art: 'color', scheme: 'auto', revision: 2, ...invalid })).status()).toBe(
      400,
    );
  }
  expect((await put({ art: 'lake', scheme: 'auto', revision: 0 })).status()).toBe(409);
  expect(
    (await put({ art: 'color', scheme: 'auto', color: 'url(unsafe)', revision: 2 })).status(),
  ).toBe(400);
  expect((await put({ art: 'photo', photo: 'abc', scheme: 'auto', revision: 2 })).status()).toBe(
    400,
  );
  await edit.click();
  await button(page, 'Abendrot').click();
  await button(page, 'Aus Bild wählen · Bernstein').click();
  await button(page, 'Speichern').click();
  await expect(page.locator('.art > .dawn')).toBeVisible();
  await button(page, 'Abmelden').click();
  await button(page, 'Anmelden').waitFor();
  await login(page, 'otherprofile');
  await expect(edit).toBeEnabled();
  await expect(page.locator('.art > .lake')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'indigo');
});

test('copy weekly plan, continue daily, adjust pasted dates and undo', async ({ page }, info) => {
  await create(page, 'datecopy');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Wochenplan');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByLabel('Markdown', { exact: true });
  const key = page.keyboard;
  const lines = editor.locator('.cm-line');
  const original = ['- MO, 21.12.2026: A', '- MI, 23.12.2026: B', '- FR, 25.12.2026: C'];
  const paste = async (text: string) =>
    editor.evaluate((el, text) => {
      const data = new DataTransfer();
      data.setData('text/plain', text);
      el.dispatchEvent(
        new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
      );
    }, text);
  await editor.click();
  await paste(original.join('\n'));
  await button(page, 'Beibehalten').click();
  await key.press('Enter');
  await expect(page.locator('.cm-completionLabel')).toHaveText('MO, 28.12.2026:');
  await key.press('Escape');
  await key.press('ControlOrMeta+z');
  await expect(lines).toHaveText(original);
  await key.press('ControlOrMeta+a');
  await button(page, 'Zeitraum kopieren').click();
  await page.getByLabel('Erstes Datum').fill('2027-01-15');
  await button(page, 'Abbrechen').click();
  await button(page, 'Zeitraum kopieren').click();
  await expect(page.getByLabel('Erstes Datum')).toHaveValue('2026-12-28');
  await button(page, 'Kopie einfügen').click();
  await expect(lines).toHaveText([
    ...original,
    '- MO, 28.12.2026: A',
    '- MI, 30.12.2026: B',
    '- FR, 01.01.2027: C',
  ]);
  await key.press('ControlOrMeta+z');
  await expect(lines).toHaveText(original);
  await key.press('ControlOrMeta+a');
  await button(page, 'Zeitraum kopieren').click();
  await button(page, 'Täglich fortsetzen').click();
  await button(page, 'Kopie einfügen').click();
  await expect(lines).toHaveText([
    ...original,
    '- SA, 26.12.2026: A',
    '- SO, 27.12.2026: B',
    '- MO, 28.12.2026: C',
  ]);
  await key.press('ControlOrMeta+a');
  await paste('| Plan | Tag |\n| --- | --- |\n| A | 2024-02-28 |\n| B | 2024-02-29 |');
  await button(page, 'Eingefügte Daten anpassen').click();
  await page.getByLabel('Erstes Datum').fill('2025-02-28');
  await button(page, 'Übernehmen').click();
  await expect(editor).toContainText('2025-03-01');
  await key.press('ControlOrMeta+z');
  await expect(editor).toContainText('2024-02-29');
  await key.press('ControlOrMeta+a');
  await page.setViewportSize({ width: 360, height: 800 });
  await button(page, 'Zeitraum kopieren').click();
  const dialog = page.getByRole('dialog', { name: 'Zeitraum anpassen' });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('copy-mobile.png') });
  await button(page, 'Kopie einfügen').click();
  await expect(lines).toHaveCount(6);
  await expect(lines.last()).toContainText('2024-03-07');
  for (const ambiguous of [
    '- 01.01.2026\n- 31.02.2026\n- 03.03.2026',
    '| A | B |\n| --- | --- |\n| 01.02.2026 | 02.02.2026 |\n| 03.02.2026 | 04.02.2026 |',
  ]) {
    await key.press('ControlOrMeta+a');
    await paste(ambiguous);
    await expect(button(page, 'Eingefügte Daten anpassen')).toHaveCount(0);
  }
  await key.press('ControlOrMeta+a');
  await paste('```\n2026-01-01\n2026-01-02\n```');
  await expect(button(page, 'Eingefügte Daten anpassen')).toHaveCount(0);
});

test('Markdown image dimensions, safe suffix handling and standalone help', async ({
  page,
  context,
}, info) => {
  const issues: string[] = [];
  page.on('pageerror', (err) => issues.push(err.message));
  page.on('request', (req) => {
    if (req.url().startsWith('https://')) issues.push('remote request');
  });
  await create(page, 'sizes');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Bildgrößen');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByLabel('Markdown', { exact: true });
  await editor.click();
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 400;
    return canvas.toDataURL().split(',')[1];
  });
  await page
    .getByLabel('Bild auswählen')
    .setInputFiles({ name: 'bild.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await expect(editor).toContainText('diary-image:');
  const raw = await editor.innerText();
  const uploaded = raw.trim();
  expect(uploaded).toMatch(/\{width=800 height=400\}$/);
  const ref = uploaded.split('{')[0];
  const lines = [
    ref + '{width=320}',
    ref + '{height=60}',
    ref + '{width=320 height=100}',
    ref + '{height=180 width=90}',
    uploaded,
    ref,
    ref + '{width=0}',
    ref + '{width=4097}',
    ref + '{width=33 width=22}',
    ref + '{width=10 onload=alert(1)}',
    '`' + ref + '{width=100}`',
    '![Extern](https://example.org/pixel.png){width=33}',
  ];
  await editor.fill(lines.join('\n\n'));
  await synced(page);
  await page.reload();
  let release!: () => void;
  const pause = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/attachments/*', async (route) => {
    await pause;
    await route.continue();
  });
  await unlock(page);
  await button(page, 'Lesen').click();
  const frames = page.locator('.note-content > article .image-frame');
  await expect(frames.locator('.image-placeholder')).toHaveCount(3);
  const sizes = () =>
    frames.evaluateAll((nodes) => nodes.map((n) => [n.clientWidth, n.clientHeight]));
  const reserved = await sizes();
  await page.setViewportSize({ width: 360, height: 800 });
  const mobileReserved = await sizes();
  expect(mobileReserved[2][0]).toBeLessThan(reserved[2][0]);
  expect(mobileReserved[2][0] / mobileReserved[2][1]).toBeCloseTo(2, 1);
  await page.setViewportSize({ width: 1400, height: 980 });
  const fallback = page.locator('.note-content > article [data-image]').nth(5);
  const placeholder = (await fallback.boundingBox())!;
  release();
  expect(placeholder.width).toBeCloseTo(Math.min(800, reserved[2][0]), 0);
  expect(placeholder.height).toBeCloseTo(placeholder.width * 0.75, 0);
  expect(reserved.slice(0, 2)).toEqual([
    [320, 100],
    [90, 180],
  ]);
  expect(reserved[2][0]).toBeGreaterThan(320);
  expect(reserved[2][0] / reserved[2][1]).toBeCloseTo(2, 1);
  const images = page.locator('article img');
  await expect(images).toHaveCount(10);
  await images.nth(4).scrollIntoViewIfNeeded();
  await expect(frames.locator('.image-placeholder')).toHaveCount(0);
  expect(await sizes()).toEqual(reserved);
  const frameImageSizes = () =>
    frames.locator('img').evaluateAll((nodes) => nodes.map((n) => [n.clientWidth, n.clientHeight]));
  expect(await frameImageSizes()).toEqual(reserved);
  await images.nth(5).scrollIntoViewIfNeeded();
  await expect(fallback.locator('.image-placeholder')).toHaveCount(0);
  expect((await fallback.boundingBox())!.height).toBeCloseTo(placeholder.width / 2, 0);
  for (const [i, [width, height]] of [
    [320, 160],
    [120, 60],
    [320, 100],
    [90, 180],
  ].entries()) {
    await expect(images.nth(i)).toHaveJSProperty('width', width);
    await expect(images.nth(i)).toHaveJSProperty('height', height);
  }
  for (const suffix of [
    '{width=0}',
    '{width=4097}',
    '{width=33 width=22}',
    '{width=10 onload=alert(1)}',
  ]) {
    await expect(page.locator('article')).toContainText(suffix);
  }
  await expect(page.locator('article code')).toContainText(ref + '{width=100}');
  await expect(page.locator('article [onload],article [style]')).toHaveCount(0);
  await page.setViewportSize({ width: 360, height: 800 });
  expect(await sizes()).toEqual(mobileReserved);
  expect(await frameImageSizes()).toEqual(mobileReserved);
  await expect
    .poll(() => images.first().evaluate((img) => img.getBoundingClientRect().width))
    .toBeLessThan(320);
  await button(page, 'MD bearbeiten').click();
  const portrait = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1600;
    return canvas.toDataURL().split(',')[1];
  });
  await editor.fill('');
  await page.getByLabel('Bild auswählen').setInputFiles({
    name: 'portrait.png',
    mimeType: 'image/png',
    buffer: Buffer.from(portrait, 'base64'),
  });
  await expect(editor).toContainText('{width=450 height=900}');
  await button(page, 'Lesen').click();
  await expect(frames).toHaveCount(1);
  expect((await frames.boundingBox())!.width).toBeLessThan(360);
  await page.setViewportSize({ width: 1400, height: 980 });
  await expect(frames).toHaveCSS('width', '450px');
  await expect(frames).toHaveCSS('height', '900px');
  await page.setViewportSize({ width: 360, height: 800 });
  await button(page, 'MD bearbeiten').click();
  await button(page, 'Hilfe zum Editor').click();
  const help = page.getByRole('dialog', { name: 'Schreibhilfe' });
  await expect(help.locator('.format-guide')).toContainText('{width=320}');
  await page.screenshot({ path: info.outputPath('compact.png') });
  const opened = context.waitForEvent('page');
  await help.getByRole('link', { name: /Ausführliche Anleitung/ }).click();
  const guide = await opened;
  await expect(guide.getByRole('heading', { name: 'Schreibhilfe' })).toBeVisible();
  await expect(guide.locator('main')).toContainText('{height=180}');
  expect(
    await guide.evaluate(
      () =>
        window.opener === null &&
        !performance.getEntriesByType('resource').some((r) => r.name.includes('/api/')),
    ),
  ).toBe(true);
  await guide.close();
  expect(issues).toEqual([]);
});

test('image retention respects Undo and an older offline draft survives pruning on another device', async ({
  page,
  browser,
}) => {
  test.setTimeout(80000);
  await create(page, 'retention');
  await button(page, 'Zu den Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Reise');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByLabel('Markdown', { exact: true });
  await editor.click();
  let ciphertext: Buffer | undefined;
  const lists: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/attachments/') && req.method() === 'PUT')
      ciphertext = req.postDataBuffer()!;
    if (req.url().endsWith('/api/vault') && ['PUT', 'PATCH'].includes(req.method()))
      lists.push(req.headers()['x-diary-images']);
  });
  await page.getByLabel('Bild auswählen').setInputFiles('templates/icon-192.png');
  await expect(editor).toContainText('diary-image:');
  await synced(page);
  expect(ciphertext).toBeTruthy();
  const original = await editor.innerText();
  await editor.press('ControlOrMeta+a');
  await editor.press('Backspace');
  await synced(page);
  expect(lists.at(-1)).toBe('unchanged');
  await editor.press('ControlOrMeta+z');
  await expect(editor).toHaveText(original);
  await synced(page);
  const old = await browser.newPage();
  try {
    await login(old, 'retention');
    let requests = 0;
    await old.route('**/api/attachments/*', (route) => {
      requests++;
      return route.fulfill({ status: 404 });
    });
    await unlock(old);
    expect(requests).toBe(0);
    await old.route('**/api/vault', (r) =>
      ['PUT', 'PATCH'].includes(r.request().method()) ? r.abort() : r.continue(),
    );
    await button(old, 'MD bearbeiten').click();
    await old.getByLabel('Tagesnotizen', { exact: true }).fill('Offline-Änderung');
    await expect(old.getByRole('status')).toHaveText('Lokal verschlüsselt');
    await editor.press('ControlOrMeta+a');
    await editor.press('Backspace');
    await synced(page);
    await page.reload();
    await button(page, 'Entsperren').waitFor();
    await page.setViewportSize({ width: 375, height: 740 });
    // Simulate a slow device and delay the scan's cooperative yield.
    await page.evaluate(() => {
      const now = performance.now.bind(performance);
      let extra = 0;
      performance.now = () => now() + (extra += 12);
      const schedule = window.setTimeout.bind(window);
      window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) =>
        schedule(
          fn,
          ms === 0 && typeof fn === 'function' && fn.name === '' ? 1500 : ms,
          ...args,
        )) as typeof window.setTimeout;
    });
    const writes = lists.length;
    await unlock(page);
    await expect(page.getByRole('progressbar', { name: 'Bildverweise prüfen' })).toBeVisible();
    await button(page, 'Einklappen').click();
    await button(page, 'Meldungen (1)').click();
    await button(page, 'Abbrechen').click();
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    await page.waitForTimeout(1700);
    expect(lists.length).toBe(writes);
    await page.reload();
    await unlock(page);
    await expect.poll(() => lists.at(-1)).toMatch(/^[a-f0-9]{64}$/);
    await old.reload();
    await button(old, 'Export').click();
    await expect(old.getByRole('alert')).toContainText('Backup unvollständig');
    await old.unroute('**/api/vault');
    await old.locator('.drafts .row button').first().click();
    await old.locator('#password').fill(pass);
    await button(old, 'Lokalen Stand öffnen').click();
    await expect(old.getByRole('alert')).toContainText('anderen Gerät');
    await button(old, 'Zu den Notizen').click();
    await button(old, 'Lesen').click();
    await expect(old.locator('article')).toContainText('nicht verfügbar');
    await old.unroute('**/api/attachments/*');
    await button(old, 'MD bearbeiten').click();
    await button(old, 'Lesen').click();
    await expect(old.locator('article img')).toHaveJSProperty('naturalWidth', 192);
  } finally {
    await old.close();
  }
});

test('session expiry in profile returns to login and open vault preserves a draft', async ({
  page,
  context,
}) => {
  await create(page, 'expiry');
  await button(page, 'Sperren').click();
  await page.locator('.art').hover();
  await button(page, 'Willkommensbild ändern').click();
  await button(page, 'Nordlicht').click();
  await context.clearCookies();
  await button(page, 'Speichern').click();
  await expect(button(page, 'Anmelden')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await login(page, 'expiry');
  await unlock(page);
  await context.clearCookies();
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('Entwurf nach Ablauf');
  await expect(button(page, 'Anmelden')).toBeVisible();
  await login(page, 'expiry');
  await page.locator('.drafts .row button').first().click();
  await page.locator('#password').fill(pass);
  await button(page, 'Lokalen Stand öffnen').click();
  await synced(page);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Entwurf nach Ablauf');
});

test('desktop file drag over blank editor space and reading view', async ({ page }) => {
  await create(page, 'dropfiles');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel').fill('Fotos');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
  await editor.fill('Ausflug');
  const session = await page.context().newCDPSession(page);
  async function drop(selector: string) {
    const area = page.locator(selector);
    await area.scrollIntoViewIfNeeded();
    const box = (await area.boundingBox())!;
    const position = { x: box.x + box.width / 2, y: box.y + box.height - 12 };
    const data = {
      items: [],
      files: [process.cwd() + '/templates/icon-192.png'],
      dragOperationsMask: 1,
    };
    for (const type of ['dragEnter', 'dragOver'] as const) {
      await session.send('Input.dispatchDragEvent', { type, ...position, data });
    }
    await expect(page.locator('.drop-label')).toBeVisible();
    await session.send('Input.dispatchDragEvent', { type: 'drop', ...position, data });
    await expect(page.locator('.drop-label')).toHaveCount(0);
  }
  await drop('.cm-editor');
  await expect(editor).toContainText('{width=192 height=192}');
  await editor.fill((await editor.innerText()) + '\n\nAbsatz'.repeat(50));
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await button(page, 'Lesen').click();
  await expect(page.locator('article img')).toHaveJSProperty('naturalWidth', 192);
  const sheet = page.locator('.note-sheet');
  const before = await sheet.boundingBox();
  const reader = page.locator('.note-content > article');
  await reader.evaluate((el) => (el.scrollTop = 100));
  await expect(reader).toHaveJSProperty('scrollTop', 100);
  expect((await sheet.boundingBox())!.width).toBe(before!.width);
  expect((await sheet.boundingBox())!.x).toBe(before!.x);
  await drop('article');
  // CodeMirror only mounts the visible lines. Count both references in the reading view.
  await expect(editor).toHaveText(/Absatz!\[Bild\]\(diary-image:/);
  await button(page, 'Lesen').click();
  await expect(page.locator('article img')).toHaveCount(2);
  await button(page, 'MD bearbeiten').click();
  await editor.press('ControlOrMeta+z');
  await button(page, 'Lesen').click();
  await expect(page.locator('article img')).toHaveCount(1);
  await button(page, 'Visuell').click();
  const visual = page.locator('.visual-document');
  // Chrome gets a synthetic caret separator after a non-editable inline image.
  await expect(visual.locator('img:not(.ProseMirror-separator)')).toHaveCount(1);
  await visual.evaluate((el) => (el.scrollTop = 100));
  await expect(visual).toHaveJSProperty('scrollTop', 100);
  await session.detach();
});

test('calendar links from notes open absolute journal days and return to the source', async ({
  page,
}) => {
  await create(page, 'daylinks');
  await button(page, 'Notizen').click();
  for (const name of ['Anfang', 'Wochenplan']) {
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel').fill(name);
    await button(page, 'Speichern').click();
    await button(page, 'Großansicht schließen').click();
  }
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByRole('textbox', { name: 'Markdown', exact: true });
  await editor.fill(
    '[Ungültig](diary-day:2025-02-29) [Relativ](diary-day:gestern) `[Code](diary-day:2026-01-01)` ',
  );
  await editor.press('ControlOrMeta+End');
  await page.keyboard.type('[[29.02.2024');
  await expect(page.locator('.cm-completionLabel').first()).toHaveText('Do, 29.02.2024');
  await page.keyboard.press('Enter');
  await expect(editor).toContainText('[Do, 29.02.2024](diary-day:2024-02-29)');
  await button(page, 'Datum einfügen').click();
  const linked = page.getByLabel('Mit Tagebuch verlinken');
  await expect(linked).not.toBeChecked();
  await linked.check();
  await page.getByLabel('Datum für die Notiz').fill('2026-12-31');
  await button(page, 'Einfügen').click();
  await expect(editor).toContainText('diary-day:2026-12-31');
  await editor.press('ControlOrMeta+z');
  await expect(editor).not.toContainText('diary-day:2026-12-31');
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, 'Datum einfügen').click();
  await button(page, 'Zeitraum').click();
  await linked.check();
  await page.getByLabel('Datum für die Notiz').fill('2026-12-31');
  await page.getByLabel('Bis einschließlich').fill('2027-01-01');
  await button(page, 'Tabelle anlegen').click();
  await button(page, 'Lesen').click();
  const article = page.locator('article');
  await expect(article.locator('button[data-day]')).toHaveCount(3);
  await expect(article.locator('th')).toHaveText(['Datum', 'Notiz']);
  await expect(article.locator('a')).toHaveCount(0);
  for (const [label, day] of [
    ['Do, 29.02.2024', '2024-02-29'],
    ['Fr, 01.01.2027', '2027-01-01'],
  ]) {
    await article.getByRole('button', { name: label }).click();
    await expect(page.getByLabel('Datum auswählen')).toHaveValue(day);
    await expect(page.locator('.day[aria-pressed=true]')).toHaveCount(1);
    await expect(page).toHaveURL(
      new RegExp('#/tagebuch/' + (day === '2024-02-29' ? '2024-060' : '2027-001') + '$'),
    );
    await button(page, 'Notizen').click();
    await expect(page.getByRole('heading', { name: 'Wochenplan' })).toBeVisible();
    await button(page, 'Lesen').click();
  }
});

const milkdownModule = /\/assets\/milkdown(?:Visual)?-[^/]+\.js(?:\?|$)/;

test('visual table edits preserve Markdown, follow dates, undo and survive reload', async ({
  page,
}, info) => {
  const errors: string[] = [];
  let loads = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('request', (req) => {
    if (milkdownModule.test(req.url())) loads++;
    if (!req.url().startsWith('http://127.0.0.1:18746/')) errors.push(req.url());
  });
  await create(page, 'visual');
  const plan = (await readFile('concepts-archive/WYSIWYG.md', 'utf8'))
    .split('```md\n')[1]
    .split('```')[0];
  await button(page, 'Notizen').click();
  await page
    .getByLabel('Markdown importieren')
    .setInputFiles({ name: 'Test.md', mimeType: 'text/markdown', buffer: Buffer.from(plan) });
  await button(page, 'Speichern').click();
  await button(page, 'Lesen').click();
  const open = button(page, 'Tabelle bearbeiten');
  await expect(open).toBeVisible();
  expect(loads).toBe(1);
  await open.click();
  const pane = page.locator('.visual-table');
  const cell = (i: number, j: number) => pane.locator('tr').nth(i).locator('td,th').nth(j);
  await expect(cell(2, 1)).toHaveText('Suppe');
  await cell(2, 1).dblclick();
  await page.keyboard.insertText('Pasta');
  await expect(cell(2, 1)).toHaveText('Pasta');
  await page.keyboard.press('Tab');
  await expect(cell(2, 2)).toHaveAttribute('data-current', 'true');
  await page.keyboard.press('Shift+Tab');
  await expect(cell(2, 1)).toHaveAttribute('data-current', 'true');
  await button(page, '+ Zeile').click();
  await expect(cell(3, 0)).toHaveAttribute('data-current', 'true');
  await button(page, 'Mi, 23.12.2026').click();
  await expect(cell(3, 0)).toHaveText('Mi, 23.12.2026');
  await page.screenshot({ path: info.outputPath('table.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('article')).toContainText('Pasta');
  await button(page, 'MD bearbeiten').click();
  const exported = async () => {
    const wait = page.waitForEvent('download');
    await button(page, 'Markdown exportieren').click();
    return readFile(await (await wait).path(), 'utf8');
  };
  const edited = plan.replace('22.12.2026 | Suppe', '22.12.2026 | Pasta');
  const row = edited.replace('\n\n![', '\n|  |  |  |\n\n![');
  const dated = row.replace('|  |  |  |', '| Mi, 23.12.2026 |  |  |');
  expect(await exported()).toBe(dated);
  for (const expected of [row, edited, plan]) {
    await button(page, 'Rückgängig').click();
    expect(await exported()).toBe(expected);
  }
  for (const expected of [edited, row, dated]) {
    await button(page, 'Wiederholen').click();
    expect(await exported()).toBe(expected);
  }
  await button(page, 'Lesen').click();
  await open.click();
  await cell(2, 1).click();
  await button(page, '+ Spalte').click();
  await expect(cell(2, 3)).toHaveText('a|b');
  await button(page, 'Rechts ausrichten').click();
  await expect(button(page, 'Rechts ausrichten')).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  await page.screenshot({ path: info.outputPath('table-mobile.png') });
  page.once('dialog', (d) => d.accept());
  await button(page, '− Spalte').click();
  await expect(cell(2, 2)).toHaveText('a|b');
  await cell(1, 1).click();
  page.once('dialog', (d) => d.accept());
  await button(page, '− Zeile').click();
  await expect(cell(1, 1)).toHaveText('Pasta');
  await button(page, 'Rückgängig').click();
  await expect(cell(1, 1)).toHaveText('Suppe');
  await button(page, 'Wiederholen').click();
  await expect(cell(1, 1)).toHaveText('Pasta');
  await expect(pane.getByText('Abbrechen')).toHaveCount(0);
  await expect(pane.getByText('Fertig')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(pane).toHaveCount(0);
  const saved = await exported();
  expect(saved).toContain('Pasta');
  expect(saved).not.toContain('Suppe');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  expect(await exported()).toBe(saved);
  expect(errors).toEqual([]);
});

test('visual table protects rich cells, rejects unsafe input and handles a missing module', async ({
  page,
}) => {
  const issues: string[] = [];
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('request', (r) => {
    if (new URL(r.url()).hostname !== '127.0.0.1' || r.url().endsWith('/assets/app.js'))
      issues.push(r.url());
  });
  await create(page, 'visualfail');
  await button(page, 'Notizen').click();
  const raw = '| Datum | Text |\n| --- | --- |\n| [Heute](diary-day:2026-12-24) | Brot |';
  const original = raw + '\n\n' + raw + '\n\n| A | B |\n| --- | --- |\n| A |';
  await page
    .getByLabel('Markdown importieren')
    .setInputFiles({ name: 'Test.md', mimeType: 'text/markdown', buffer: Buffer.from(original) });
  await button(page, 'Speichern').click();
  await button(page, 'Lesen').click();
  const buttons = button(page, 'Tabelle bearbeiten');
  await buttons.nth(1).click();
  const pane = page.locator('.visual-table');
  const cells = pane.locator('td');
  await expect(cells.first()).toHaveAttribute('data-locked', 'true');
  await cells.first().dblclick();
  await page.keyboard.insertText('Verboten');
  await expect(pane.getByRole('alert')).toContainText('Markdown');
  await expect(cells.first()).toHaveText('Heute');
  await cells.last().dblclick();
  await page.keyboard.type('Gutes Brot');
  await expect(cells.last()).toHaveText('Gutes Brot');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(cells.last()).toHaveText('Brot');
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(cells.last()).toHaveText('Gutes Brot');
  await cells.last().click();
  await page.keyboard.insertText('|');
  await expect(pane.getByRole('alert')).toContainText('Sonderzeichen');
  await expect(cells.last()).toHaveText('Gutes Brot');
  await cells.last().dblclick();
  await cells.last().evaluate((td) => {
    const data = new DataTransfer();
    data.setData('text/plain', 'Obst');
    data.setData('text/html', '<img src="https://example.invalid/test.png">');
    td.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  await expect(cells.last()).toContainText('Obst');
  await page.keyboard.press('Escape');
  await expect(page.locator('article table').first()).toContainText('Brot');
  await expect(page.locator('article table').nth(1)).toContainText('Obst');
  await expect(page.locator('article button[data-day]')).toHaveCount(2);
  await synced(page);
  await page.route(milkdownModule, (r) => r.abort());
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await button(page, 'Lesen').click();
  await buttons.first().click();
  await expect(page.locator('article')).toContainText('Tabelleneditor nicht verfügbar');
  await page.getByText('Tabelleneditor nicht verfügbar', { exact: false }).first().click();
  await expect(page.getByRole('textbox', { name: 'Markdown', exact: true })).toContainText(
    'diary-day:2026-12-24',
  );
  expect(issues).toEqual([]);
});

test('visual note edits text and nested tasks through the Markdown history', async ({
  page,
}, info) => {
  const errors: string[] = [];
  let writes = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('request', (req) => {
    if (!req.url().startsWith('http://127.0.0.1:18746/')) errors.push(req.url());
    if (req.url().endsWith('/api/vault') && ['PATCH', 'PUT'].includes(req.method())) writes++;
  });
  await create(page, 'visualnote');
  const original = [
    '## Wochenplan',
    'Frischer Text',
    '- [ ] Einkauf\n  - [x] Brot\n- [ ] Obst',
    '[Ausflug](diary-day:2026-12-24) und [[Altbestand]]',
    '![Fluss](diary-image:22222222-2222-4222-8222-222222222222){height=180 width=320}',
    '<img src="https://example.invalid/no.png">',
  ].join('\n\n');
  await button(page, 'Notizen').click();
  await page.getByLabel('Markdown importieren').setInputFiles({
    name: 'Testnotiz.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from(original),
  });
  await button(page, 'Speichern').click();
  const exported = async () => {
    const wait = page.waitForEvent('download');
    await button(page, 'Markdown exportieren').click();
    return readFile((await (await wait).path())!, 'utf8');
  };
  await synced(page);
  const initialWrites = writes;
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  const edit = async (value: string) => {
    await editor.getByText(value, { exact: true }).click();
    await page.keyboard.press('ControlOrMeta+ArrowLeft');
  };
  for (let i = 0; i < 10; i++) {
    await button(page, 'Visuell').click();
    await button(page, 'Lesen').click();
    await button(page, 'MD bearbeiten').click();
  }
  expect(await exported()).toBe(original);
  expect(writes).toBe(initialWrites);
  await button(page, 'Visuell').click();
  await expect(
    page.getByRole('button', { name: /Abschnitt bearbeiten|In Markdown bearbeiten/ }),
  ).toHaveCount(0);
  await expect(editor).toContainText('Ausflug und Altbestand');
  const began = await page.evaluate(() => performance.now());
  await expect(editor).toBeFocused();
  await edit('Frischer Text');
  console.log(
    'Visual note first focus (ms)',
    Math.round((await page.evaluate(() => performance.now())) - began),
  );
  await page.keyboard.press('ControlOrMeta+ArrowRight');
  await page.keyboard.insertText(' am Morgen');
  await expect(editor).toContainText('Frischer Text am Morgen');
  await page.keyboard.press('ControlOrMeta+Shift+ArrowLeft');
  await button(page, 'Fett').click();
  await expect(editor.locator('strong')).toHaveText('Frischer Text am Morgen');
  await page.setViewportSize({ width: 390, height: 844 });
  await edit('Einkauf');
  await expect(editor).toBeFocused();
  await editor.getByRole('checkbox').nth(1).uncheck();
  await expect(editor.getByRole('checkbox').nth(1)).not.toBeChecked();
  const nested = editor.locator('ul ul p').first();
  await nested.click();
  await page.keyboard.press('ControlOrMeta+ArrowRight');
  await page.keyboard.insertText(' 🥖');
  await expect(nested).toHaveText('Brot 🥖');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: info.outputPath('visual-note-mobile.png') });
  await button(page, 'MD bearbeiten').click();
  const changed = original
    .replace('Frischer Text', '**Frischer Text am Morgen**')
    .replace('[x] Brot', '[ ] Brot 🥖');
  expect(await exported()).toBe(changed);
  const markdown = page.getByRole('textbox', { name: 'Markdown', exact: true });
  await markdown.press('ControlOrMeta+z');
  expect(await exported()).toBe(changed.replace(' 🥖', ''));
  await button(page, 'Visuell').click();
  await edit('Einkauf');
  await button(page, 'Rückgängig').click();
  expect(await exported()).toBe(changed.replace('[ ] Brot 🥖', '[x] Brot'));
  await button(page, 'Rückgängig').click();
  expect(await exported()).toBe(original.replace('Frischer Text', 'Frischer Text am Morgen'));
  await edit('Wochenplan');
  await page.getByLabel('Absatzformat').selectOption('3');
  await expect(editor.locator('h3')).toHaveText('Wochenplan');
  await button(page, 'Rückgängig').click();
  await expect(editor.locator('h2')).toHaveText('Wochenplan');
  await edit('Frischer Text am Morgen');
  await button(page, 'Aufgabenliste').click();
  await expect(editor.getByRole('checkbox').first()).not.toBeChecked();
  await page.keyboard.press('ControlOrMeta+ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText('Zweite Aufgabe');
  await expect(editor.getByRole('checkbox')).toHaveCount(5);
  await button(page, 'Einrücken').click();
  await expect(editor.locator('ul ul').first()).toContainText('Zweite Aufgabe');
  await button(page, 'Ausrücken').click();
  await expect(editor.locator('ul ul')).toHaveCount(1);
  await edit('Wochenplan');
  await button(page, 'Codeblock').click();
  await expect(editor.locator('pre')).toContainText('Wochenplan');
  await editor.evaluate((el) => {
    const data = new DataTransfer();
    data.setData('text/html', '<img src="https://example.invalid/paste.png">');
    data.setData('text/plain', 'Nur Text');
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  await expect(editor).toContainText('Nur Text');
  await expect(editor.locator('img[src]')).toHaveCount(0);
  expect(await exported()).toContain('```');
  await button(page, 'MD bearbeiten').click();
  await markdown.fill('# Altbestand\nText ohne Leerzeile');
  await button(page, 'Visuell').click();
  await expect(editor).toBeFocused();
  await editor.getByText('Text ohne Leerzeile').click();
  await page.keyboard.press('ControlOrMeta+ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Ein neuer Absatz');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Noch einer');
  await expect(editor.locator('p')).toHaveText([
    'Text ohne Leerzeile',
    'Ein neuer Absatz',
    'Noch einer',
  ]);
  expect(await exported()).toContain('Ein neuer Absatz\n\nNoch einer');
  for (const phrase of ['25.12.', 'gestern', 'Freitag']) {
    await editor.locator('p').last().click();
    await page.keyboard.press('ControlOrMeta+ArrowRight');
    await page.keyboard.press('Enter');
    await page.keyboard.insertText(phrase);
    await expect(page.locator('.visual-dates button.date-hint').first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('note images insert at the caret and move through the clipboard and desktop drag', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await create(page, 'visualimageclipboard');
  await button(page, 'Zu den Notizen').click();
  async function addNote(title: string, text: string) {
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel', { exact: true }).fill(title);
    await button(page, 'Speichern').click();
    await button(page, 'Großansicht schließen').click();
    await button(page, 'MD bearbeiten').click();
    await page.getByRole('textbox', { name: 'Markdown', exact: true }).fill(text);
  }
  await addNote('Bildquelle', 'Oben\n\nUnten');
  const raw = page.getByRole('textbox', { name: 'Markdown', exact: true });
  const rich = page.getByRole('textbox', { name: 'Visueller Text' });
  const file = await readFile('templates/icon-192.png');
  const pasteFile = async (target: typeof raw) =>
    target.evaluate((host, bytes) => {
      const data = new DataTransfer();
      data.items.add(new File([new Uint8Array(bytes)], 'icon.png', { type: 'image/png' }));
      host.dispatchEvent(
        new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
      );
    }, Array.from(file));
  await raw.locator('.cm-line').first().click();
  await raw.press('Home');
  await pasteFile(raw);
  await expect(raw.locator('.cm-line').first()).toHaveText(/^!\[Bild\].*Oben$/);
  await raw.press('ControlOrMeta+z');
  await expect(raw.locator('.cm-line').first()).toHaveText('Oben');

  await button(page, 'Visuell').click();
  const top = rich.locator('p').first();
  const bottom = rich.locator('p').last();
  async function startOfTop() {
    await top.click();
    await rich.press('ControlOrMeta+ArrowLeft');
  }
  await startOfTop();
  await pasteFile(rich);
  await expect(top.locator('img[src]')).toHaveCount(1);
  await expect(top.locator('.visual-image:first-child img[src]')).toBeVisible();
  await expect(bottom.locator('img[src]')).toHaveCount(0);
  await button(page, 'Rückgängig').click();
  await expect(top.locator('img[src]')).toHaveCount(0);

  await startOfTop();
  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Bild einfügen').click();
  await (await chooser).setFiles({ name: 'icon.png', mimeType: 'image/png', buffer: file });
  await expect(top.locator('img[src]')).toHaveCount(1);
  await top.getByRole('button', { name: 'Anzeigegröße ändern' }).click();
  await expect(page.getByLabel('Höhe (px)')).toHaveValue('192');
  await page.getByLabel('Höhe (px)').clear();
  await page.getByLabel('Alternativtext').fill('Motiv');
  await page.getByLabel('Breite (px)').fill('112');
  await button(page, 'Anzeigegröße speichern').click();
  const image = rich.getByAltText('Motiv', { exact: true });

  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, 'write', {
      configurable: true,
      value: () => Promise.reject(new Error('Clipboard gesperrt')),
    });
  });
  await image.click();
  await page.keyboard.press('ControlOrMeta+x');
  await expect(page.getByRole('alert')).toHaveText(
    'Die Bilddaten konnten nicht in die Zwischenablage kopiert werden.',
  );
  await expect(image).toBeVisible();
  await page.evaluate(() => Reflect.deleteProperty(navigator.clipboard, 'write'));

  await page.evaluate(() => navigator.clipboard.writeText('Clipboard-Test'));
  await image.click();
  await page.keyboard.press('ControlOrMeta+x');
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toMatch(/^!\[Motiv\]\(diary-image:[\da-f-]+\)\{width=112\}$/);
  expect(
    await page.evaluate(async () => {
      const item = (await navigator.clipboard.read()).find((part) =>
        part.types.includes('image/png'),
      );
      return item ? (await item.getType('image/png')).size : 0;
    }),
  ).toBeGreaterThan(0);
  await expect(image).toHaveCount(0);
  await bottom.click();
  await rich.press('End');
  await page.keyboard.press('ControlOrMeta+v');
  await expect(bottom.getByAltText('Motiv')).toHaveJSProperty('width', 112);

  await image.dragTo(top, { targetPosition: { x: 8, y: 8 } });
  await expect(top.getByAltText('Motiv')).toHaveCount(1);
  await expect(bottom.getByAltText('Motiv')).toHaveCount(0);
  await button(page, 'Rückgängig').click();
  await expect(bottom.getByAltText('Motiv')).toHaveCount(1);

  await page.evaluate(() => navigator.clipboard.writeText('Clipboard-Test'));
  await image.click();
  await page.keyboard.press('ControlOrMeta+c');
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toMatch(/^!\[Motiv\]\(diary-image:[\da-f-]+\)\{width=112\}$/);
  await expect(image).toHaveCount(1);
  await addNote('Bildziel', 'Ziel');
  await button(page, 'Visuell').click();
  await startOfTop();
  await page.keyboard.press('ControlOrMeta+v');
  await expect(top.getByAltText('Motiv')).toHaveJSProperty('width', 112);
  // The bitmap can be pasted independently of the diary reference.
  await page.evaluate(async () => {
    const item = (await navigator.clipboard.read()).find((part) =>
      part.types.includes('image/png'),
    )!;
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': await item.getType('image/png') }),
    ]);
  });
  await startOfTop();
  await page.keyboard.press('ControlOrMeta+v');
  await expect(top.getByAltText('Bild', { exact: true })).toBeVisible();
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await page.locator('.note-list').getByRole('button', { name: 'Bildziel', exact: true }).click();
  await button(page, 'Visuell').click();
  await expect(top.getByAltText('Motiv')).toHaveJSProperty('width', 112);
  await startOfTop();
  await rich.evaluate((host) => {
    const data = new DataTransfer();
    data.setData(
      'text/plain',
      '![Fehlendes Bild](diary-image:22222222-2222-4222-8222-222222222222)',
    );
    host.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  await expect(top.locator('.image-unavailable')).toHaveText('Fehlendes Bild (nicht verfügbar)');
});

test('visual diary tools reuse link, date, image and note workflows', async ({ page, context }) => {
  test.setTimeout(80000);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors: string[] = [];
  const encrypted: Buffer[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('request', (req) => {
    if (new URL(req.url()).origin !== 'http://127.0.0.1:18746') errors.push(req.url());
    if (req.url().includes('/api/attachments/') && req.method() === 'PUT')
      encrypted.push(req.postDataBuffer()!);
  });
  const md = page.getByRole('textbox', { name: 'Markdown', exact: true });
  const visible = page.getByRole('region', { name: 'Visueller Modus' });
  const edit = async (text: string) => {
    await visible.getByRole('textbox', { name: 'Visueller Text' }).getByText(text).first().click();
  };
  const exported = async () => {
    const wait = page.waitForEvent('download');
    await button(page, 'Markdown exportieren').click();
    return readFile((await (await wait).path())!, 'utf8');
  };
  async function add(title: string, body: string) {
    await button(page, 'Neue Notiz').click();
    await page.getByLabel('Titel', { exact: true }).fill(title);
    await button(page, 'Speichern').click();
    await button(page, 'Großansicht schließen').click();
    await button(page, 'MD bearbeiten').click();
    await md.fill(body);
  }
  await create(page, 'visualtools');
  await button(page, 'Notizen').click();
  await add('Zielnotiz', 'Ziel');
  await add(
    'Werkzeuge',
    'Link: hier\n\nDatum: hier\n\nZum Verschieben\n\n- Mo, 21.12.2026: Suppe\n- Mi, 23.12.2026: Tee',
  );
  await button(page, 'Visuell').click();
  await edit('Link: hier');
  const rich = page.getByRole('textbox', { name: 'Visueller Text' });
  await rich.press('ControlOrMeta+ArrowRight');
  await button(page, 'Link einfügen').click();
  await page.getByLabel('Notiz oder Kalendertag').fill('Zielnotiz');
  await visible
    .locator('.link-dialog')
    .getByRole('button', { name: 'Zielnotiz', exact: true })
    .click();
  const link = /\[\[([\da-f-]+)\]\]/.exec(await exported())?.[0];
  expect(link).toBeTruthy();
  await visible.getByRole('button', { name: 'Zielnotiz', exact: true }).click();
  await page
    .getByRole('group', { name: 'Linkaktionen' })
    .getByRole('button', { name: 'Link öffnen' })
    .click();
  await button(page, 'Metadaten bearbeiten').click();
  await page.getByLabel('Titel', { exact: true }).fill('Umbenannt');
  await button(page, 'Speichern').click();
  await page.locator('.note-list').getByRole('button', { name: 'Werkzeuge' }).click();
  await button(page, 'Visuell').click();
  expect(await exported()).toContain(link!);
  await edit('Datum: hier');
  await rich.press('ControlOrMeta+ArrowRight');
  await button(page, 'Datum einfügen').click();
  await page.getByLabel('Datum für die Notiz').fill('2026-12-24');
  await page.getByLabel('Mit Tagebuch verlinken').check();
  await button(page, 'Einfügen').click();
  expect(await exported()).toContain('(diary-day:2026-12-24)');
  const dayLink = visible.locator('[data-day="2026-12-24"]');
  await dayLink.scrollIntoViewIfNeeded();
  const bounds = (await dayLink.boundingBox())!;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + 2, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width - 2, y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toContain('24.12.');
  await expect(page.getByRole('group', { name: 'Linkaktionen' })).toBeHidden();
  await dayLink.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await button(page, 'Link einfügen').click();
  const linkDialog = page.getByRole('dialog', { name: 'Link bearbeiten' });
  await expect(linkDialog).toBeVisible();
  await linkDialog.getByLabel('Kalendertag', { exact: true }).fill('2026-12-25');
  await linkDialog.getByRole('button', { name: 'Link speichern' }).click();
  expect(await exported()).toContain('(diary-day:2026-12-25)');
  await edit('Suppe');
  await button(page, 'Zeitraum kopieren').click();
  await button(page, 'Kopie einfügen').click();
  expect(await exported()).toContain('28.12.2026');
  await expect(rich.getByText('Mo, 28.12.2026: Suppe')).toBeVisible();
  await rich.getByText('Zum Verschieben', { exact: true }).evaluate((paragraph) => {
    const range = document.createRange();
    range.selectNodeContents(paragraph);
    const selection = getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe('Zum Verschieben');
  const move = button(page, 'Auswahl verschieben');
  await expect(move).toBeVisible();
  await move.click();
  await expect(page.getByText('Inhalt zu Beginn: Zum Verschieben')).toBeVisible();
  await page.getByLabel('Titel', { exact: true }).fill('Auszug');
  await page.getByLabel('Link zur Zielnotiz hinterlassen').check();
  await button(page, 'Speichern').click();
  expect(await exported()).toBe('Zum Verschieben');
  await page.locator('.note-list').getByRole('button', { name: 'Werkzeuge' }).click();
  await button(page, 'Visuell').click();
  expect(await exported()).toMatch(/\[\[[\da-f-]{36}\]\]/);

  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 400;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#653aab';
    context.fillRect(0, 0, 800, 400);
    return canvas.toDataURL().split(',')[1];
  });
  const bytes = Buffer.from(png, 'base64');
  const picker = page.waitForEvent('filechooser');
  await button(page, 'Bild einfügen').click();
  await (await picker).setFiles({ name: 'probe.png', mimeType: 'image/png', buffer: bytes });
  await expect(visible.locator('img[src]')).toHaveCount(1);
  await visible.locator('img[src]').scrollIntoViewIfNeeded();
  await expect(visible.locator('img[src]')).toHaveJSProperty('naturalWidth', 800);
  await visible.evaluate((host, bytes) => {
    const data = new DataTransfer();
    data.items.add(new File([new Uint8Array(bytes)], 'drop.png', { type: 'image/png' }));
    host.dispatchEvent(
      new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }),
    );
  }, Array.from(bytes));
  await expect(visible.locator('img[src]')).toHaveCount(2);
  await visible.getByRole('button', { name: 'Anzeigegröße ändern', exact: true }).first().click();
  await page.getByLabel('Alternativtext').fill('Fluss');
  await page.getByLabel('Breite (px)').fill('320');
  await page.getByLabel('Höhe (px)').fill('160');
  await button(page, 'Anzeigegröße speichern').click();
  await page.getByAltText('Fluss').scrollIntoViewIfNeeded();
  await expect(page.getByAltText('Fluss')).toHaveJSProperty('width', 320);
  const withImages = await exported();
  expect(withImages).toMatch(/!\[Fluss\]\(diary-image:[\da-f-]+\)\{width=320 height=160\}/);
  await visible.getByRole('button', { name: 'Rückgängig', exact: true }).click();
  await expect(page.getByAltText('Fluss')).toHaveCount(0);
  await visible.getByRole('button', { name: 'Rückgängig', exact: true }).click();
  await expect(visible.locator('img[src]')).toHaveCount(1);
  await visible.getByRole('button', { name: 'Wiederholen', exact: true }).click();
  await visible.getByRole('button', { name: 'Wiederholen', exact: true }).click();
  expect(await exported()).toBe(withImages);
  // Reuse a picture through the clipboard, then cut only the selected reference.
  const bodyBeforeClipboard = await exported();
  const firstImage = visible.locator('img[src]').first();
  await firstImage.click();
  await page.keyboard.press('ControlOrMeta+c');
  const clipboardText = () => page.evaluate(() => navigator.clipboard.readText());
  await expect
    .poll(clipboardText)
    .toMatch(/^!\[Fluss\]\(diary-image:[\da-f-]+\)\{width=320 height=160\}$/);
  const copied = await clipboardText();
  await button(page, 'MD bearbeiten').click();
  await md.fill(copied + ' danach.\n\n' + bodyBeforeClipboard.trimStart());
  await button(page, 'Visuell').click();
  await expect(rich).toBeFocused();
  await expect(rich.locator('p').first().getByAltText('Fluss')).toBeVisible();
  await page.keyboard.insertText('Vor dem Bild ');
  expect(await exported()).toBe(
    'Vor dem Bild ' + copied + ' danach.\n\n' + bodyBeforeClipboard.trimStart(),
  );
  const cutImage = visible.locator('img[src]').first();
  await cutImage.click();
  await page.keyboard.press('ControlOrMeta+x');
  await expect(visible.locator('img[src]')).toHaveCount(2);
  await rich.evaluate((host, ref) => {
    const data = new DataTransfer();
    data.setData('text/plain', ref);
    host.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  }, copied);
  await expect(visible.locator('img[src]')).toHaveCount(3);
  await button(page, 'MD bearbeiten').click();
  await md.fill(withImages);
  await button(page, 'Visuell').click();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await synced(page);
  await button(page, 'Sicherung').click();
  const download = page.waitForEvent('download');
  await button(page, 'Backup herunterladen').click();
  const file = await readFile((await (await download).path())!);
  expect(encrypted).toHaveLength(2);
  expect(encrypted.every((data) => file.includes(data))).toBe(true);
  await button(page, 'Abmelden').click();
  await login(page, 'visualrestore');
  await button(page, 'Backup importieren').click();
  await page
    .getByLabel('Backup-Datei')
    .setInputFiles({ name: 'visual.diary', mimeType: 'application/octet-stream', buffer: file });
  await page.locator('#password').fill(pass);
  page.once('dialog', (d) => d.accept());
  await button(page, 'Backup prüfen').click();
  await synced(page);
  await button(page, 'Zu den Notizen').click();
  await page.locator('.note-list').getByRole('button', { name: 'Werkzeuge' }).click();
  await button(page, 'Visuell').click();
  expect(await exported()).toBe(withImages);
  await page.getByAltText('Fluss').scrollIntoViewIfNeeded();
  await expect(page.getByAltText('Fluss')).toHaveJSProperty('naturalWidth', 800);
  // Pause the raster conversion until the original editor has been destroyed.
  await page.evaluate(() => {
    const convert = window.createImageBitmap.bind(window);
    window.createImageBitmap = async (file: ImageBitmapSource) => {
      await new Promise<void>((resolve) => {
        window.addEventListener('resume-image', () => resolve(), { once: true });
        document.body.dataset.converting = 'yes';
      });
      return convert(file);
    };
  });
  await rich.evaluate((host, bytes) => {
    const data = new DataTransfer();
    data.items.add(new File([new Uint8Array(bytes)], 'late.png', { type: 'image/png' }));
    host.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  }, Array.from(bytes));
  await expect(page.locator('body')).toHaveAttribute('data-converting', 'yes');
  await button(page, 'Sperren').click();
  await expect(button(page, 'Entsperren')).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('resume-image')));
  await unlock(page);
  await expect(page.getByRole('heading', { name: 'Werkzeuge' })).toBeVisible();
  expect(await exported()).toBe(withImages);
  expect(errors).toEqual([]);
});

async function paragraphEditor(page: Page, user: string) {
  await create(page, user);
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  const format = page.getByLabel('Absatzformat');
  await button(page, 'MD bearbeiten').click();
  await raw.fill('Ein **langer** Absatz.');
  await button(page, 'Visuell').click();
  const paragraph = editor.locator('p').first();
  async function start() {
    await editor.focus();
    await paragraph.evaluate(async (p) => {
      getSelection()!.collapse(p, 0);
      await new Promise(requestAnimationFrame);
    });
    await expect(format).toHaveValue('0');
  }
  await start();
  return { editor, paragraph, format, raw, start };
}

test('Enter at the start of prose creates an empty paragraph reachable with ArrowUp', async ({
  page,
}) => {
  const { editor, paragraph, format, raw } = await paragraphEditor(page, 'paragraphup');
  const blocks = editor.locator(':scope > p');
  const caretBlock = () =>
    blocks.evaluateAll((ps) => {
      const selection = getSelection()!;
      if (!selection.isCollapsed || selection.focusOffset !== 0) return -1;
      return ps.findIndex((p) => p.contains(selection.focusNode));
    });
  await page.keyboard.press('Enter');
  await expect(blocks).toHaveText(['', 'Ein langer Absatz.']);
  await expect(blocks.first().locator('strong,em,a,code')).toHaveCount(0);
  await expect(blocks.last().locator('strong')).toHaveText('langer');
  await expect.poll(caretBlock).toBe(1);
  await page.keyboard.press('ArrowUp');
  await expect.poll(caretBlock).toBe(0);
  await expect(format).toHaveValue('0');
  await expect(blocks).toHaveText(['', 'Ein langer Absatz.']);
  await format.selectOption('2');
  await expect(format).toHaveValue('2');
  await page.keyboard.type('Titel');
  await expect(editor.locator('h2')).toHaveText('Titel');
  await expect(paragraph).toHaveText('Ein langer Absatz.');
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue('## Titel\n\nEin **langer** Absatz.');
});

test('heading on an empty first line separates only the leading hard break', async ({ page }) => {
  const { editor, paragraph, format, raw, start } = await paragraphEditor(page, 'paragraphformat');
  await page.keyboard.press('Shift+Enter');
  await expect(paragraph.locator('br')).toHaveCount(1);
  await page.keyboard.press('ArrowLeft');
  await format.selectOption('2');
  await expect(editor.locator('h2')).toHaveText('');
  await expect(format).toHaveValue('2');
  await expect(paragraph).toHaveText('Ein langer Absatz.');
  await button(page, 'Rückgängig').click();
  await expect(editor.locator('h2')).toHaveCount(0);
  await expect(paragraph.locator('br')).toHaveCount(1);
  await start();
  await format.selectOption('2');
  await page.keyboard.type('Titel');
  await expect(editor.locator('h2')).toHaveText('Titel');
  await start();
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue('## Titel\n\nEin **langer** Absatz.');
});

test('calendar Markdown modes save the same daily entry', async ({ page }) => {
  await create(page, 'visualjournal');
  const body =
    '# Rückblick\n\nHeute war **gut**.\n\n| Zeit | Plan |\n| --- | --- |\n| 9 Uhr | Lesen |\n\nBis morgen';
  await button(page, 'MD bearbeiten').click();
  const review = page.getByLabel('Tagesnotizen', { exact: true });
  await review.fill(body);
  await button(page, 'Lesen').click();
  await expect(page.getByRole('heading', { name: 'Rückblick' })).toBeVisible();
  await expect(page.getByRole('table')).toContainText('9 Uhr');
  await button(page, 'Visuell').click();
  const visual = page.getByRole('textbox', { name: 'Visueller Text' });
  await expect(visual.getByRole('table')).toContainText('9 Uhr');
  await expect(visual.getByText('gut', { exact: true })).toBeVisible();
  await visual.getByText('Bis morgen', { exact: true }).click();
  await page.keyboard.press('ControlOrMeta+ArrowRight');
  await page.keyboard.type(' und gute Nacht.');
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue(body + ' und gute Nacht.');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue(body + ' und gute Nacht.');
  await button(page, 'Visuell').click();
  await expect(button(page, 'Tabelle bearbeiten')).toHaveCount(0);
  const targetCell = visual.getByRole('cell', { name: 'Lesen' });
  const before = await targetCell.boundingBox();
  await targetCell.click();
  const tableEditor = page.locator('.visual-table');
  const cell = tableEditor.getByRole('cell', { name: 'Lesen' });
  await expect(cell).toHaveAttribute('data-current', 'true');
  expect(await cell.boundingBox()).toEqual(before);
  const docked = tableEditor.getByRole('group', { name: 'Tabellenwerkzeuge' });
  await expect(docked).toBeInViewport();
  const bar = (await page.locator('.visual-bar').boundingBox())!;
  expect((await docked.boundingBox())!.y).toBeCloseTo(bar.y + bar.height, 0);
  await cell.dblclick();
  await page.keyboard.insertText('Schreiben');
  await expect(tableEditor.getByRole('cell', { name: 'Schreiben' })).toBeVisible();
  await tableEditor.getByRole('button', { name: '+ Zeile', exact: true }).click();
  await expect(tableEditor.getByRole('row')).toHaveCount(3);
  await tableEditor.getByRole('button', { name: 'Rückgängig', exact: true }).click();
  await expect(tableEditor.getByRole('row')).toHaveCount(2);
  await visual.getByText('Bis morgen und gute Nacht.', { exact: true }).click();
  await expect(tableEditor).toHaveCount(0);
  await expect(visual).toBeFocused();
  await visual.getByRole('columnheader', { name: 'Plan' }).focus();
  await expect(tableEditor.getByRole('columnheader', { name: 'Plan' })).toHaveAttribute(
    'data-current',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(tableEditor).toHaveCount(0);
  await expect(visual.getByRole('table')).toContainText('Schreiben');
  const end = visual.getByText('Bis morgen und gute Nacht.', { exact: true });
  await end.click();
  await button(page, 'Tabelle einfügen').click();
  await expect(tableEditor).toBeVisible();
  await expect(tableEditor.getByRole('columnheader')).toHaveText(['', '']);
  await tableEditor.getByRole('button', { name: '+ Spalte', exact: true }).click();
  await expect(tableEditor.getByRole('columnheader')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(visual.getByRole('table')).toHaveCount(2);
  await visual.getByRole('table').last().getByRole('cell').first().click();
  const trash = button(page, 'Tabelle löschen');
  await expect(trash).toBeInViewport();
  page.once('dialog', (d) => d.dismiss());
  await trash.click();
  await expect(tableEditor).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await trash.click();
  await expect(visual.getByRole('table')).toHaveCount(1);
  await page.keyboard.press('ControlOrMeta+z');
  await expect(visual.getByRole('table')).toHaveCount(2);
  await page
    .getByRole('group', { name: 'Formatierung' })
    .getByRole('button', { name: 'Rückgängig', exact: true })
    .click();
  await page
    .getByRole('group', { name: 'Formatierung' })
    .getByRole('button', { name: 'Rückgängig', exact: true })
    .click();
  await expect(visual.getByRole('table')).toHaveCount(1);
  await button(page, 'MD bearbeiten').click();
  await expect(review).toHaveValue(body.replace('Lesen', 'Schreiben') + ' und gute Nacht.');
});

test('date suggestions in both journal modes, preserving literal shortcuts', async ({ page }) => {
  await create(page, 'journalhints');
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  await button(page, 'Visuell').click();
  const visual = page.getByRole('textbox', { name: 'Visueller Text' });
  await visual.click();
  await page.keyboard.type('@+7');
  await expect(visual).toHaveText('@+7');
  await visual.press('Tab');
  await expect(page.locator('.visual-block-editor [role=alert]')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('.visual-block-editor [role=alert]')).toHaveCount(0);
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue('@+7');
  const hint = page.locator('.date-hint').first();
  for (const mode of ['MD bearbeiten', 'Visuell']) {
    await button(page, mode).click();
    const editor = mode === 'Visuell' ? visual : raw;
    await editor.click();
    for (const word of ['gestern', '12.12.', 'heute', 'Dienstag']) {
      await editor.press('ControlOrMeta+a');
      await page.keyboard.type(word);
      await expect(hint).toBeVisible();
      await editor.press('Escape');
      await expect(hint).toBeHidden();
    }
    await editor.press('ControlOrMeta+a');
    await page.keyboard.type('heute');
    const date = await hint.innerText();
    await editor.press('Tab');
    await button(page, 'MD bearbeiten').click();
    const [, d, m, y] = date.match(/(\d+)\.(\d+)\.(\d{4})/)!;
    await expect(raw).toHaveValue('[' + date + '](diary-day:' + y + '-' + m + '-' + d + ')');
    await raw.fill('');
  }
  await raw.fill('Am  war ich im Zoo.\n\nDanach.');
  await button(page, 'Visuell').click();
  const sentence = visual.locator('p').first();
  await sentence.click();
  await sentence.evaluate((p) => getSelection()!.collapse(p.firstChild, 3));
  await page.keyboard.type('Freitag');
  const dates = page.locator('.date-hint');
  await expect(dates).toHaveCount(2);
  await visual.press('Escape');
  await expect(dates).toHaveCount(0);
  await visual.press('ArrowDown');
  await expect(dates).toHaveCount(2);
  await visual.press('ArrowDown');
  const upcoming = await dates.nth(1).textContent();
  await expect(dates.nth(1)).toHaveAttribute('aria-current', 'true');
  await visual.press('Tab');
  await expect(sentence).toHaveText('Am ' + upcoming + ' war ich im Zoo.');
  await page.keyboard.type(' wirklich');
  await expect(sentence).toHaveText('Am ' + upcoming + ' wirklich war ich im Zoo.');
  await expect(sentence.locator('[data-day]')).toHaveText(upcoming!);
  await button(page, 'MD bearbeiten').click();
  await button(page, 'Visuell').click();
  await sentence.click();
  await sentence.evaluate((p) => getSelection()!.collapse(p, p.childNodes.length));
  await visual.press('Enter');
  await expect(visual.locator('p')).toHaveCount(3);
  await visual.press('Backspace');
  await expect(visual.locator('p')).toHaveCount(2);
  await expect(visual).toBeFocused();
  await button(page, 'MD bearbeiten').click();
  await raw.fill('29.02.2024');
  await raw.selectText();
  await button(page, 'Link einfügen').click();
  await expect(page.getByLabel('Datum für die Notiz')).toHaveValue('2024-02-29');
  await button(page, 'Abbrechen').click();
  await button(page, 'Visuell').click();
  await visual.press('ControlOrMeta+a');
  await button(page, 'Link einfügen').click();
  await expect(page.getByLabel('Kalendertag', { exact: true })).toHaveValue('2024-02-29');
  await button(page, 'Link speichern').click();
  await expect(visual.locator('[data-day]')).toHaveText('29.02.2024');
});

test('visual note links keep surrounding text editable and selected dates offer a link', async ({
  page,
}) => {
  await create(page, 'visualselection');
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  await button(page, 'MD bearbeiten').click();
  await raw.fill('- Di, 22.12.2026 und Mi, 23.12.2026\n\nWie in [[Salatrezept]].');
  await button(page, 'Visuell').click();
  const visual = page.getByRole('textbox', { name: 'Visueller Text' });
  const paragraph = visual.locator('p').filter({ hasText: 'Wie i' });
  await paragraph.click();
  await paragraph.evaluate((p) => getSelection()!.collapse(p.firstChild, 6));
  await page.keyboard.press('Backspace');
  await page.keyboard.type('m');
  await expect(paragraph).toHaveText('Wie im Salatrezept.');
  await expect(paragraph.getByRole('button', { name: 'Salatrezept' })).toBeVisible();

  await paragraph.evaluate((p) => getSelection()!.collapse(p, p.childNodes.length));
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.type(' nachlesen');
  await expect(paragraph).toHaveText('Wie im Salatrezept nachlesen.');

  const row = visual.locator('li p');
  await row.click();
  await row.evaluate((p) => {
    const text = p.firstChild!;
    const start = text.textContent!.indexOf('Mi,');
    getSelection()!.setBaseAndExtent(text, start, text, text.textContent!.length);
  });
  const suggestion = page.getByRole('button', { name: /^Mit Tagebuch verlinken/ });
  await expect(suggestion).toBeVisible();
  await visual.press('Escape');
  await expect(suggestion).toBeHidden();
  await visual.press('ArrowDown');
  await expect(suggestion).toBeVisible();
  await visual.press('Tab');
  await expect(row.locator('[data-day="2026-12-23"]')).toHaveText('Mi, 23.12.2026');
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue(
    '- Di, 22.12.2026 und [Mi, 23.12.2026](diary-day:2026-12-23)\n\nWie im [[Salatrezept]] nachlesen.',
  );
});

test('empty visual editor accepts clicks below the first line', async ({ page }) => {
  await create(page, 'emptyvisual');
  const visual = page.getByRole('textbox', { name: 'Visueller Text' });
  const area = page.locator('article.visual-document');
  async function clickBlankSpace() {
    await expect(visual).toBeVisible();
    await visual.blur();
    await expect(visual).not.toBeFocused();
    const box = (await area.boundingBox())!;
    await area.click({
      position: { x: Math.floor(box.width / 2), y: Math.floor(box.height * 0.8) },
    });
    await expect(visual).toBeFocused();
  }
  await clickBlankSpace();
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Leere Notiz');
  await button(page, 'Speichern').click();
  await button(page, 'Visuell').click();
  await clickBlankSpace();
  await page.setViewportSize({ width: 390, height: 844 });
  await clickBlankSpace();
  await page.keyboard.type('Hallo');
  await expect(visual).toHaveText('Hallo');
});

test('workspace history returns from a linked day to the same note', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await create(page, 'workspacehistory');
  const back = button(page, 'Zurück');
  await expect(back).toHaveCount(0);
  await button(page, 'Notizen').click();
  await expect(back).toHaveCount(0);
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Ausgangsnotiz');
  await button(page, 'Speichern').click();
  await expect(back).toHaveCount(0);
  await button(page, 'MD bearbeiten').click();
  await page
    .getByRole('textbox', { name: 'Markdown', exact: true })
    .fill('[Kalendertag](diary-day:2026-12-28)');
  await button(page, 'Visuell').click();
  const link = page
    .getByRole('textbox', { name: 'Visueller Text' })
    .getByText('Kalendertag', { exact: true });
  await link.click();
  await button(page, 'Link öffnen').click();
  const day = page.getByRole('heading', { name: /28\. Dezember 2026/ });
  await expect(day).toBeVisible();
  await expect(page).toHaveURL(/#\/tagebuch\/2026-362$/);
  const backRow = page.locator('.workspace-back');
  await expect(backRow).toHaveCSS('padding-top', '4px');
  await expect(backRow).toHaveCSS('padding-bottom', '4px');
  await expect(page.locator('.workspace main')).toHaveCSS('padding-top', '0px');
  await backRow.screenshot({ path: info.outputPath('back-day.png') });
  expect(Object.keys(await page.evaluate(() => history.state)).sort()).toEqual([
    'diaryHistory',
    'entry',
  ]);

  await page.locator('.backlinks button').filter({ hasText: 'Ausgangsnotiz' }).click();
  await expect(back).toBeVisible();
  await expect(backRow).toHaveCSS('padding-top', '4px');
  await expect(backRow).toHaveCSS('padding-bottom', '4px');
  await expect(page.locator('.workspace main')).toHaveCSS('padding-top', '0px');
  await backRow.screenshot({ path: info.outputPath('back-note.png') });
  await button(page, 'Kalender').click();
  await expect(back).toHaveCount(0);
  await page.locator('.calendar-page').screenshot({ path: info.outputPath('calendar.png') });
  await page.goBack();
  await expect(back).toBeVisible();
  await page.goForward();
  await expect(back).toHaveCount(0);
  await button(page, 'Im Tagebuch öffnen').click();
  await expect(back).toBeVisible();
  await back.click();
  await expect(back).toHaveCount(0);
  await page.goBack();
  await expect(back).toBeVisible();
  await back.click();
  await expect(day).toBeVisible();
  await expect(back).toBeVisible();
  await back.click();
  await expect(page.getByRole('heading', { name: 'Ausgangsnotiz' })).toBeVisible();
  await expect(link).toBeVisible();
  await expect(back).toHaveCount(0);
  await page.goForward();
  await expect(day).toBeVisible();
  await expect(back).toBeVisible();
  await page.goBack();
  await expect(link).toBeVisible();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Zuletzt bearbeitet');
  await button(page, 'Speichern').click();
  const register = page.getByRole('button', { name: /Liste \(/ });
  if ((await register.getAttribute('aria-expanded')) === 'false') await register.click();
  await page.locator('.note-list button').filter({ hasText: 'Ausgangsnotiz' }).click();
  await expect(back).toHaveCount(0);
  await button(page, 'Lesen').click();
  await button(page, 'Sperren').click();
  const title = page.getByRole('heading', { name: 'Ausgangsnotiz' });
  await page.locator('#password').fill('falsches Passwort');
  await button(page, 'Entsperren').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(title).toBeHidden();
  await unlock(page);
  await expect(title).toBeVisible();
  await expect(button(page, 'Lesen')).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/#\/notizen\/[a-f0-9-]{36}$/);
  await expect(button(page, 'Zurück')).toHaveCount(0);
  await page.goBack();
  await expect(title).toBeVisible();
  await expect(button(page, 'Zurück')).toHaveCount(0);
  await page.evaluate(() => (location.hash = '/kalender/2026-362'));
  await expect(page.getByRole('heading', { name: 'Kalender', exact: true })).toBeVisible();
  await expect(back).toHaveCount(0);
});

test('missing note, logout and account change discard the former view', async ({
  page,
  context,
}) => {
  await create(page, 'lockednote');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Vor der Sperre');
  await button(page, 'Speichern').click();
  await button(page, 'Lesen').click();
  await button(page, 'Sperren').click();
  await expect(button(page, 'Entsperren')).toBeVisible();

  // A new note can receive the same numeric SQLite id as the deleted note.
  const second = await context.newPage();
  await second.goto('/');
  await unlock(second);
  await button(second, 'Notizen').click();
  second.once('dialog', (d) => d.accept());
  await button(second, 'Notiz löschen').click();
  await button(second, 'Neue Notiz').click();
  await second.getByLabel('Titel', { exact: true }).fill('Ersatz');
  await button(second, 'Speichern').click();
  await synced(second);
  await second.close();
  await unlock(page);
  await expect(page.getByRole('heading', { name: 'Ersatz' })).toBeVisible();
  await expect(button(page, 'Visuell')).toHaveAttribute('aria-pressed', 'true');

  await button(page, 'Abmelden').click();
  await signIn(page, 'lockednote');
  await unlock(page);
  await expect(button(page, 'Tagebuch')).toHaveAttribute('aria-current', 'page');
  await button(page, 'Felder').click();
  await button(page, 'Sperren').click();
  await expect(button(page, 'Entsperren')).toBeVisible();
  await button(page, 'Abmelden').click();
  await signIn(page, 'lockedother');
  await setupVault(page);
  await expect(button(page, 'Tagebuch')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText('Ersatz')).toHaveCount(0);
});

test('editor preferences persist and old journal days are read-only by default', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  await create(page, 'editorpreferences');
  const tabs = page.getByRole('group', { name: 'Markdown-Ansicht' });
  const modes = tabs.locator('button[aria-pressed]');
  await expect(modes).toHaveText(['Visuell', 'MD bearbeiten', 'Lesen']);
  await expect(button(page, 'Visuell')).toHaveAttribute('aria-pressed', 'true');
  const date = page.getByLabel('Datum auswählen');
  await date.fill('2026-12-26');
  await expect(button(page, 'Visuell')).toBeEnabled();
  await date.fill('2026-12-25');
  await expect(button(page, 'Lesen')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Visuell')).toBeDisabled();
  await expect(button(page, 'MD bearbeiten')).toBeDisabled();
  await expect(
    page.getByRole('group', { name: 'Gelesen?' }).getByRole('button', { name: 'Ja' }),
  ).toBeDisabled();

  await button(page, 'Profil und Farben').click();
  await page.getByLabel('Standardeditor').selectOption({ label: 'Markdown' });
  await page.getByLabel('Tagebucheinträge, die älter als zwei Tage sind, nur lesen').uncheck();
  await button(page, 'Speichern').click();
  await expect(modes).toHaveText(['MD bearbeiten', 'Visuell', 'Lesen']);
  await expect(button(page, 'MD bearbeiten')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toBeEditable();
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Editorwahl');
  await button(page, 'Speichern').click();
  await expect(page.getByRole('textbox', { name: 'Markdown', exact: true })).toBeEditable();
  await button(page, 'Visuell').click();
  await button(page, 'Tagebuch').click();
  await button(page, 'Notizen').click();
  await expect(button(page, 'Visuell')).toHaveAttribute('aria-pressed', 'true');
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(button(page, 'MD bearbeiten')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Editorwahl' })).toBeVisible();
  await button(page, 'Tagebuch').click();
  await date.fill('2026-12-25');
  await expect(button(page, 'MD bearbeiten')).toHaveAttribute('aria-pressed', 'true');
});

test('external links omit the referrer and remote resources stay blocked', async ({
  page,
  context,
}) => {
  const origin = 'http://127.0.0.1:18747';
  const requests: { url: string; headers: Record<string, string> }[] = [];
  await context.route(origin + '/**', async (route) => {
    requests.push({ url: route.request().url(), headers: await route.request().allHeaders() });
    await route.fulfill({ contentType: 'text/plain', body: 'Extern' });
  });
  await create(page, 'linkprivacy');
  const response = await page.request.get('/', { headers: { Origin: origin } });
  expect(response.headers()['access-control-allow-origin']).toBeUndefined();
  expect(response.headers()['cross-origin-resource-policy']).toBe('same-origin');
  expect(response.headers()['referrer-policy']).toBe('no-referrer');
  expect(response.headers()['content-security-policy']).toContain("img-src 'self' blob:");
  await expect(page.locator('meta[name=referrer]')).toHaveAttribute('content', 'no-referrer');
  const icon = await page.locator('link[rel=icon][type="image/svg+xml"]').getAttribute('href');
  expect((await page.request.get(icon!)).ok()).toBe(true);

  await button(page, 'MD bearbeiten').click();
  await page
    .getByLabel('Tagesnotizen', { exact: true })
    .fill(`[Externe Seite](${origin}/link) ![Bild](${origin}/markdown.png)`);
  await button(page, 'Lesen').click();
  await expect(page.locator('.journal-markdown article img')).toHaveCount(0);
  const external = page.getByRole('link', { name: 'Externe Seite' });
  await expect(external).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  await expect(external).toHaveAttribute('referrerpolicy', 'no-referrer');
  const popup = page.waitForEvent('popup');
  await external.click();
  await (await popup).close();
  await button(page, 'Visuell').click();
  await external.click();
  const visualPopup = page.waitForEvent('popup');
  await button(page, 'Link öffnen').click();
  await (await visualPopup).close();

  const blocked = await page.evaluate(
    (url) =>
      new Promise<string>((resolve) => {
        document.addEventListener(
          'securitypolicyviolation',
          (event) => resolve(event.effectiveDirective),
          { once: true },
        );
        const image = new Image();
        image.src = url;
        document.body.append(image);
      }),
    origin + '/blocked.png',
  );
  expect(blocked).toBe('img-src');
  expect(requests.map((request) => request.url)).toEqual([origin + '/link', origin + '/link']);
  for (const request of requests) expect(request.headers.referer).toBeUndefined();
});

test.describe('mobile editor gestures', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
  });
  test('mobile focus recovery respects scroll position and releases the editor before navigation', async ({
    page,
  }) => {
    await create(page, 'focusphone');
    await button(page, 'MD bearbeiten').tap();
    const text = Array.from({ length: 60 }, (_, i) => 'Absatz ' + i).join('\n\n');
    await page.getByLabel('Tagesnotizen', { exact: true }).fill(text);
    await button(page, 'Visuell').tap();
    const editor = page.getByRole('textbox', { name: 'Visueller Text' });
    await expect(editor.locator('p')).toHaveCount(60);
    await editor.evaluate((el) => {
      el.focus({ preventScroll: true });
      getSelection()!.collapse(el.querySelector('p')!.firstChild, 3);
      document.dispatchEvent(new Event('selectionchange'));
    });
    const position = await editor.evaluate(async (el) => {
      el.blur();
      el.querySelectorAll('p')[35].scrollIntoView();
      const before = scrollY;
      el.focus({ preventScroll: true });
      // Simulate the browser resetting the caret on focus, with no further gesture.
      getSelection()!.collapse(el.querySelector('p')!.firstChild, 0);
      document.dispatchEvent(new Event('selectionchange'));
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return { before, after: scrollY, offset: getSelection()?.anchorOffset };
    });
    expect(position.offset).toBe(3);
    expect(position.after).toBe(position.before);
    // Safari can activate a navigation button without first focusing it.
    const released = await editor.evaluate(async (el) => {
      let blurred = false;
      el.addEventListener(
        'blur',
        () => {
          blurred = el.isConnected;
        },
        { once: true },
      );
      const next = Array.from(document.querySelectorAll('nav button')).find((b) =>
        b.textContent.includes('Notizen'),
      );
      (next as HTMLButtonElement).click();
      await new Promise(requestAnimationFrame);
      return blurred && !el.isConnected;
    });
    expect(released).toBe(true);
    await button(page, 'Tagebuch').tap();
    await expect(editor).not.toBeFocused();
    await expect(editor.locator('p')).toHaveCount(60);
  });
  test('iOS viewport and a tap open calendar link actions', async ({ page }) => {
    await create(page, 'ioseditor');
    await expect(page.locator('meta[name=viewport]')).toHaveAttribute('content', /maximum-scale=1/);
    await button(page, 'MD bearbeiten').tap();
    const raw = page.getByLabel('Tagesnotizen', { exact: true });
    await expect(raw).toBeFocused();
    await raw.fill('Vorher [Mo, 28.12.2026](diary-day:2026-12-28) nachher.');
    await button(page, 'Visuell').tap();
    const link = page.locator('.visual-day-link');
    const actions = page.getByRole('group', { name: 'Linkaktionen' });
    await expect(link).toBeVisible();
    const visual = page.getByRole('textbox', { name: 'Visueller Text' });
    await expect(visual).toBeFocused();
    await visual.blur();
    await expect(visual).not.toBeFocused();
    await page.evaluate(() => {
      document.addEventListener(
        'click',
        (event) => {
          if (event.target instanceof Element && event.target.closest('.visual-day-link')) {
            event.preventDefault();
            event.stopPropagation();
          }
        },
        true,
      );
    });
    const touch = { pointerType: 'touch', isPrimary: true, pointerId: 7 };
    await link.dispatchEvent('pointerdown', touch);
    await page.waitForTimeout(450);
    await link.dispatchEvent('pointerup', touch);
    await expect(actions).toBeHidden();
    await expect(page.locator('.action-tooltip')).toHaveCount(0);
    // The browser can change its native selection before releasing the finger.
    await link.evaluate((element) => {
      const pointer = { pointerType: 'touch', isPrimary: true, pointerId: 8, bubbles: true };
      element.dispatchEvent(new PointerEvent('pointerdown', pointer));
      const text = element.previousSibling!;
      getSelection()!.setBaseAndExtent(text, 0, text, 6);
      element.dispatchEvent(new PointerEvent('pointerup', pointer));
    });
    await expect(actions).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(actions).toBeHidden();
    await link.tap();
    await expect(actions).toBeVisible();
    await actions.getByRole('button', { name: 'Link bearbeiten' }).tap();
    const dialog = page.getByRole('dialog', { name: 'Link bearbeiten' });
    await expect(dialog.getByLabel('Kalendertag', { exact: true })).toHaveValue('2026-12-28');
    await dialog.getByLabel('Kalendertag', { exact: true }).fill('2026-12-29');
    await dialog.getByRole('button', { name: 'Link speichern' }).tap();
    await expect(link).toHaveAttribute('data-day', '2026-12-29');
    await link.tap();
    await actions.getByRole('button', { name: 'Link öffnen' }).tap();
    await expect(page.getByRole('heading', { name: /29\. Dezember 2026/ })).toBeVisible();
  });
  test('touch selection and taps edit existing labels after scrolling', async ({ page }, info) => {
    await create(page, 'mobilelinkactions');
    await button(page, 'MD bearbeiten').tap();
    const raw = page.getByLabel('Tagesnotizen', { exact: true });
    const filler = Array.from({ length: 60 }, (_, i) => 'Absatz ' + i).join('\n\n');
    const link = '[Gleicher Linktext](https://example.org/a)';
    await raw.fill(
      filler + '\n\n' + link + ' und ' + link + '\n\n* [Eigener Termin](<diary-day:2026-12-28>)\n',
    );
    await button(page, 'Visuell').tap();
    const web = page.locator('.visual-document a[data-link-source]').nth(1);
    await web.scrollIntoViewIfNeeded();
    // Safari can publish a native text selection without a compatibility click.
    await web.evaluate((element) => {
      const selection = getSelection()!;
      selection.setBaseAndExtent(element.firstChild!, 0, element.firstChild!, 8);
    });
    const actions = page.getByRole('group', { name: 'Linkaktionen' });
    await expect(actions).toBeVisible();
    await actions.screenshot({ path: info.outputPath('mobile-link-actions.png') });
    await actions.getByRole('button', { name: 'Link bearbeiten' }).tap();
    const dialog = page.getByRole('dialog', { name: 'Link bearbeiten' });
    await expect(dialog.getByLabel('Linktext')).toHaveValue('Gleicher Linktext');
    await dialog.getByLabel('Linktext').fill('Neuer Linktext');
    await dialog.getByRole('button', { name: 'Link speichern' }).tap();
    await expect(actions).toBeHidden();
    await expect(web).toHaveText('Neuer Linktext');
    await expect(page.locator('.visual-document a[data-link-source]').first()).toHaveText(
      'Gleicher Linktext',
    );

    const day = page.locator('.visual-document [data-day="2026-12-28"]');
    await day.scrollIntoViewIfNeeded();
    await day.tap();
    await expect(actions).toBeVisible();
    await actions.getByRole('button', { name: 'Link bearbeiten' }).tap();
    await expect(dialog.getByLabel('Kalendertag', { exact: true })).toHaveValue('2026-12-28');
    await dialog.getByRole('button', { name: 'Abbrechen' }).tap();
    await expect(actions).toBeHidden();
  });
  test('date suggestions sit near the mobile caret in Markdown and Visuell', async ({ page }) => {
    await create(page, 'mobiledateposition');
    const first = 'Erste Zeile\n\nZweiter Absatz\n\nDritter Absatz\n\n';
    const raw = page.getByLabel('Tagesnotizen', { exact: true });
    await button(page, 'MD bearbeiten').tap();
    await raw.fill('Absatz\n'.repeat(30) + 'hier ' + '\nAbsatz'.repeat(20));
    await raw.evaluate((el: HTMLTextAreaElement) => {
      el.scrollIntoView({ block: 'center' });
      const pos = el.value.indexOf('hier ') + 5;
      el.setSelectionRange(pos, pos);
      el.scrollTop = (el.scrollHeight * 30) / 51 - el.clientHeight / 2;
    });
    await page.keyboard.type('gestern');
    const hint = page.locator('.date-popup');
    await expect(hint).toBeVisible();
    const before = (await hint.boundingBox())!.y;
    await raw.evaluate((el) => (el.scrollTop += 12));
    await expect
      .poll(async () => Math.abs((await hint.boundingBox())!.y - before + 12))
      .toBeLessThan(2);
    await raw.fill(first);
    await raw.press('ControlOrMeta+End');
    await page.keyboard.type('gestern');
    const popup = page.locator('.date-popup');
    await expect(popup).toBeVisible();
    const textarea = (await raw.boundingBox())!;
    expect((await popup.boundingBox())!.y).toBeGreaterThan(textarea.y + 65);
    await button(page, 'Visuell').tap();
    const visual = page.getByRole('textbox', { name: 'Visueller Text' });
    const last = visual.locator('p').last();
    await last.tap();
    await last.evaluate((p) => getSelection()!.collapse(p, p.childNodes.length));
    await page.keyboard.press('Enter');
    await page.keyboard.type('heute');
    await expect(popup).toBeVisible();
    const caret = await page.evaluate(
      () => getSelection()!.getRangeAt(0).getBoundingClientRect().bottom,
    );
    expect(Math.abs((await popup.boundingBox())!.y - caret)).toBeLessThan(72);
    await page.evaluate((bottom) => {
      Object.defineProperty(visualViewport!, 'height', { configurable: true, value: bottom + 15 });
      visualViewport!.dispatchEvent(new Event('resize'));
    }, caret);
    await expect
      .poll(async () =>
        popup.evaluate((el) => {
          const top = getSelection()!.getRangeAt(0).getBoundingClientRect().top;
          return Math.abs(top - el.getBoundingClientRect().bottom - 6);
        }),
      )
      .toBeLessThan(2);
  });
  test('touch date selection offers a separate action that preserves the selected text', async ({
    page,
  }) => {
    await create(page, 'touchdateselection');
    await button(page, 'MD bearbeiten').tap();
    const date = 'Siehe Montag, 28.12.2026';
    const filler = 'Absatz\n\n'.repeat(45);
    await page
      .getByLabel('Tagesnotizen', { exact: true })
      .fill(date + '\n\n' + filler + date + '\n\n' + filler);
    await button(page, 'Visuell').tap();
    const dates = page
      .getByRole('textbox', { name: 'Visueller Text' })
      .locator('p')
      .filter({ hasText: date });
    await dates.first().tap();
    const paragraph = dates.last();
    const initial = await paragraph.evaluate((element) => {
      window.scrollBy(0, element.getBoundingClientRect().top - 410);
      const text = element.firstChild!;
      getSelection()!.setBaseAndExtent(text, text.textContent!.length, text, 6);
      return scrollY;
    });
    expect(initial).toBeGreaterThan(1000);
    const action = button(page, 'Mit Tagebuch verlinken');
    await expect(action).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBe(initial);
    const edges = await page.evaluate(async () => {
      const result = [];
      for (const delta of [0, -3, 6, 9, 12, 15, 12, 9, 6, 3]) {
        window.scrollBy(0, delta);
        await new Promise(requestAnimationFrame);
        const bar = document.querySelector('.date-dock')!.getBoundingClientRect();
        result.push(bar.top);
      }
      return result;
    });
    expect(Math.max(...edges) - Math.min(...edges)).toBeLessThan(2);
    // Move the selection close to either edge without changing the range.
    for (const [target, edge] of [
      [120, 'bottom'],
      [710, 'top'],
    ] as const) {
      await paragraph.evaluate(
        (p, y) => window.scrollBy(0, p.getBoundingClientRect().top - y),
        target,
      );
      await expect
        .poll(() =>
          page.locator('.date-dock').evaluate((el, edge) => {
            const rect = el.getBoundingClientRect();
            return Math.abs((edge === 'top' ? rect.top : innerHeight - rect.bottom) - 8);
          }, edge),
        )
        .toBeLessThan(2);
    }
    await page.evaluate((y) => window.scrollTo(0, y), initial);
    // Model keyboard panning and resizing independently of the layout viewport.
    const distances = await page.evaluate(async () => {
      const viewport = visualViewport!;
      const selection = getSelection()!.getRangeAt(0).getBoundingClientRect();
      const result = [];
      for (const shift of [0, 5, 10, 15]) {
        Object.defineProperties(viewport, {
          offsetTop: { configurable: true, value: selection.top - 90 + shift },
          height: { configurable: true, value: 210 - shift / 2 },
        });
        if (!shift) viewport.dispatchEvent(new Event('resize'));
        await new Promise(requestAnimationFrame);
        const bar = document.querySelector('.date-dock')?.getBoundingClientRect();
        result.push(
          bar
            ? Math.min(
                bar.top - viewport.offsetTop,
                viewport.offsetTop + viewport.height - bar.bottom,
              )
            : -1,
        );
      }
      Reflect.deleteProperty(viewport, 'offsetTop');
      Reflect.deleteProperty(viewport, 'height');
      viewport.dispatchEvent(new Event('scroll'));
      return result;
    });
    for (const gap of distances) expect(Math.abs(gap - 8)).toBeLessThan(2);
    await page.evaluate(() => window.scrollBy(0, 600));
    await expect(action).toBeHidden();
    await page.evaluate((y) => window.scrollTo(0, y), initial);
    await expect(action).toBeVisible();
    const point = await action.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const x = rect.left + rect.width / 2,
        y = rect.top + rect.height / 2;
      const selection = getSelection()!.getRangeAt(0).getBoundingClientRect();
      if (
        rect.left < 0 ||
        rect.top < 0 ||
        rect.right > innerWidth ||
        rect.bottom > innerHeight ||
        (rect.bottom >= selection.top && rect.top <= selection.bottom) ||
        !el.contains(document.elementFromPoint(x, y))
      )
        return;
      return { x, y };
    });
    expect(point).toBeTruthy();
    await page.touchscreen.tap(point!.x, point!.y);
    await expect(dates.first().locator('[data-day]')).toHaveCount(0);
    await expect(paragraph.locator('[data-day="2026-12-28"]')).toHaveText('Montag, 28.12.2026');
  });
});

test.describe('mobile visual editor', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('touch editing, composition, nested tasks and image undo across modes', async ({ page }) => {
    await create(page, 'touchvisual');
    await button(page, 'Notizen').tap();
    await button(page, 'Neue Notiz').tap();
    await page.getByLabel('Titel', { exact: true }).fill('Einkauf');
    await button(page, 'Speichern').tap();
    await button(page, 'MD bearbeiten').tap();
    const markdown = page.getByRole('textbox', { name: 'Markdown', exact: true });
    await markdown.fill('- [ ] Einkauf\n  - [ ] Brot\n\nFoto');
    await button(page, 'Visuell').tap();
    const editor = page.getByRole('textbox', { name: 'Visueller Text' });
    const nested = editor.locator('ul ul');
    await nested.getByRole('checkbox').tap();
    await expect(nested.getByRole('checkbox')).toBeChecked();
    const item = nested.locator('p');
    await item.tap();
    await item.evaluate((p) => getSelection()!.selectAllChildren(p));
    const input = await page.context().newCDPSession(page);
    await input.send('Input.imeSetComposition', {
      text: 'Apfel',
      selectionStart: 5,
      selectionEnd: 5,
    });
    await input.send('Input.insertText', { text: 'Äpfel' });
    await expect(item).toHaveText('Äpfel');
    await editor.getByText('Foto', { exact: true }).tap();
    const picker = page.waitForEvent('filechooser');
    await button(page, 'Bild einfügen').tap();
    await (await picker).setFiles('templates/icon-192.png');
    const image = editor.locator('img[src]');
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty('naturalWidth', 192);
    await button(page, 'MD bearbeiten').tap();
    await expect(markdown).toContainText('diary-image:');
    await button(page, 'Visuell').tap();
    await button(page, 'Rückgängig').tap();
    await expect(image).toHaveCount(0);
    await expect(item).toHaveText('Äpfel');
    await expect(nested.getByRole('checkbox')).toBeChecked();
    await button(page, 'Wiederholen').tap();
    await expect(image).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  });
});

test('inline note creation and calendar previews share current titles and line breaks', async ({
  page,
}, info) => {
  await create(page, 'inlinepreview');
  await button(page, 'MD bearbeiten').click();
  const raw = page.locator('#journal-markdown');
  await raw.fill('# Unterwegs\n\nErste Zeile\n\nZweite Zeile  \nPlan');
  await raw.evaluate((el: HTMLTextAreaElement) =>
    el.setSelectionRange(el.value.length - 4, el.value.length),
  );
  await button(page, 'Link einfügen').click();
  const dialog = page.locator('.link-dialog');
  await dialog.getByRole('button', { name: 'Neue Notiz' }).click();
  await expect(dialog.getByLabel('Titel', { exact: true })).toHaveValue('Plan');
  await dialog.getByLabel('Notiztitel als Linktext verwenden').check();
  await dialog.getByRole('combobox', { name: 'Ordner', exact: true }).selectOption('new');
  await dialog.getByLabel('Ordnername').fill('Reisen/Europa');
  await dialog.getByLabel('Inhalt').fill('Am Bahnhof');
  await dialog.getByText('Anlegen und verlinken').click();
  await expect(raw).toHaveValue(/\n\[\[[\da-f-]{36}\]\]$/);
  const source = await raw.inputValue();
  const id = source.slice(-38, -2);
  const extended =
    source + `\n[Abfahrt](diary-note:${id})\n[Web](https://example.org) und \`[[Code]]\``;
  await raw.fill(extended);
  await expect(page.locator('.entry-list .preview-icon')).toHaveCount(2);
  await button(page, 'Notizen').click();
  await expect(page.locator('.note-sheet')).toContainText('Am Bahnhof');
  await button(page, 'Metadaten bearbeiten').click();
  await page.getByLabel('Titel').fill('Fahrplan');
  await button(page, 'Speichern').click();
  await button(page, 'Kalender').click();
  const tile = page.locator('.day[aria-pressed=true]');
  await expect(tile.locator('strong')).toHaveText('Unterwegs');
  await expect(tile.locator('.preview-icon')).toHaveCount(2);
  await expect(tile.locator('.text-preview')).toContainText('Fahrplan');
  expect(await page.locator('.review-snippet').textContent()).toBe(
    'Unterwegs\nErste Zeile\nZweite Zeile\nFahrplan\nAbfahrt\nWeb und [[Code]]',
  );
  await page.screenshot({ path: info.outputPath('preview.png') });
  await button(page, 'Vorschau').click();
  await expect(tile.locator('.day-preview')).toHaveCount(0);
  await expect(tile.locator('i')).toBeVisible();
  for (const name of ['Woche', 'Liste']) {
    await button(page, name).click();
    await expect(page.locator('.overview section:first-child .preview-icon')).toHaveCount(2);
  }
  await button(page, 'Monat').click();
  await expect(button(page, 'Vorschau')).toHaveAttribute('aria-pressed', 'false');
  await button(page, 'Im Tagebuch öffnen').click();
  await button(page, 'MD bearbeiten').click();
  await raw.press('Control+End');
  await raw.press('End');
  await button(page, 'Link einfügen').click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Reisen', exact: true }).click();
  await expect(dialog.locator('.note-list')).toContainText('Fahrplan');
  await page.screenshot({ path: info.outputPath('picker.png') });
  const kind = dialog.getByLabel('Zieltyp');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const search = dialog.getByRole('searchbox');
    await expect(search).toBeVisible();
    await page.screenshot({ path: info.outputPath('search-' + width + '.png') });
    await kind.selectOption('day');
    const date = dialog.getByLabel('Kalendertag', { exact: true });
    await date.fill('2026-12-29');
    await expect(date).toBeInViewport({ ratio: 1 });
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath('day-' + width + '.png') });
    await kind.selectOption('note');
  }
  await dialog.getByRole('button', { name: 'Neue Notiz' }).click();
  await dialog.getByLabel('Titel', { exact: true }).fill('fahrplan');
  await dialog.getByText('Anlegen und verlinken').click();
  await expect(dialog.getByRole('alert')).toContainText('schon');
  await page.keyboard.press('Escape');
  await expect(raw).toHaveValue(extended);
});

test('inline note creation in visual diary and both note editors', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await create(page, 'inlinevisual');
  const dialog = page.locator('.link-dialog');
  async function add(title: string, tool = 'Link einfügen') {
    await button(page, tool).click();
    await dialog.getByLabel('Notiz oder Kalendertag').fill(title);
    await dialog.getByRole('button', { name: 'Neue Notiz' }).click();
    await expect(dialog.getByLabel('Titel', { exact: true })).toHaveValue(title);
    await dialog.getByLabel('Inhalt').fill('Text');
    await page.screenshot({ path: info.outputPath(title + '.png') });
    await dialog.getByText('Anlegen und verlinken').click();
    await expect(dialog).toHaveCount(0);
  }
  await page.getByLabel('Visueller Text').click();
  await add('Reise');
  await expect(page.locator('.visual-document [data-wiki]')).toHaveText('Reise');
  await button(page, 'Notizen').click();
  await page.getByLabel('Visueller Text').click();
  await add('Berg');
  await expect(page.locator('.visual-document [data-wiki]')).toHaveText('Berg');
  await button(page, 'MD bearbeiten').click();
  const editor = page.getByLabel('Markdown', { exact: true });
  await editor.press('Control+End');
  await editor.press('Enter');
  await add('See', 'Wikilink');
  await expect(page.locator('.cm-line').last()).toHaveText(/^\[\[[\da-f-]{36}\]\]$/);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await expect(page.locator('.note-list button')).toHaveCount(3);
});

test('visual table links preserve labels, duplicate targets, surrounding Markdown and undo', async ({
  page,
}) => {
  const issues: string[] = [];
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('request', (r) => {
    if (new URL(r.url()).hostname !== '127.0.0.1') issues.push(r.url());
  });
  await create(page, 'tablelinks');
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  const old = '[Heute](diary-day:2026-12-24)';
  const initial =
    '| Datum | Text |\n| --- | --- |\n| **' +
    old +
    '** und ' +
    old +
    ' | Brot |\n|  | `' +
    old +
    '` |';
  await raw.fill(initial);
  await button(page, 'Visuell').click();
  await page.getByRole('cell', { name: 'Brot' }).click();
  const pane = page.locator('.visual-table');
  const cells = pane.locator('td');
  const action = (name: string) => pane.getByRole('button', { name, exact: true });
  const dialog = page.getByRole('dialog');
  await expect(pane.locator('.table-link')).toHaveCount(2);
  await cells.nth(1).dblclick();
  await action('Link einfügen').click();
  await dialog.getByLabel('Zieltyp').selectOption('web');
  await expect(dialog.getByLabel('Linktext')).toHaveValue('Brot');
  await dialog.getByLabel('Webadresse').fill('https://example.invalid/a|b');
  await dialog.getByLabel('Linktext').fill('Brot | [Butter]');
  await button(page, 'Link speichern').click();
  await expect(cells.nth(1)).toHaveText('Brot | [Butter]');
  await expect(pane.getByLabel('Tabelleninhalt')).toBeFocused();
  await action('Rückgängig').click();
  await expect(cells.nth(1)).toHaveText('Brot');
  await action('Wiederholen').click();
  await cells.nth(1).locator('.table-link').click();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(dialog.getByLabel('Webadresse')).toHaveValue('https://example.invalid/a%7Cb');
  await page.keyboard.press('Escape');
  await expect(pane.getByLabel('Tabelleninhalt')).toBeFocused();
  await cells.first().locator('.table-link').last().click();
  await action('Link bearbeiten').click();
  await dialog.getByLabel('Kalendertag').fill('2026-12-25');
  await button(page, 'Link speichern').click();
  await expect(cells.first()).toHaveText('Heute und Fr, 25.12.2026');
  await page.setViewportSize({ width: 390, height: 844 });
  await cells.nth(2).click();
  await action('Link einfügen').click();
  await dialog.getByLabel('Zieltyp').selectOption('new');
  await dialog.getByLabel('Titel', { exact: true }).fill('Wintermenü');
  await button(page, 'Anlegen und verlinken').click();
  await expect(cells.nth(2)).toHaveText('Wintermenü');
  await page.keyboard.press('Escape');
  await button(page, 'MD bearbeiten').click();
  const expected = initial
    .replace('und ' + old, 'und [Fr, 25.12.2026](diary-day:2026-12-25)')
    .replace('Brot', '[Brot \\| \\[Butter\\]](https://example.invalid/a%7Cb)');
  const actual = await raw.inputValue();
  expect(actual.replace(/\[\[[a-f0-9-]{36}\]\]/, '')).toEqual(expected);
  expect(actual).toContain('[[');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue(actual);
  expect(issues).toEqual([]);
});

test.describe('mobile inline table', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('keeps the tapped column visible and restores a deleted table', async ({ page }) => {
    await create(page, 'mobiletable');
    await button(page, 'MD bearbeiten').tap();
    const raw = page.getByLabel('Tagesnotizen', { exact: true });
    const body = '| A | B | C | D |\n| --- | --- | --- | --- |\n| eins | zwei | drei | vier |';
    await raw.fill(body);
    await button(page, 'Visuell').tap();
    const table = page.getByRole('table');
    await table.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await page.getByRole('cell', { name: 'vier' }).tap();
    const pane = page.locator('.visual-table');
    const current = pane.locator('[data-current]');
    await expect(current).toHaveText('vier');
    await expect
      .poll(() =>
        pane.evaluate((el) => {
          const bar = el.querySelector('.table-toolbar')!.getBoundingClientRect();
          const grid = el.querySelector('table')!.getBoundingClientRect();
          return bar.bottom <= grid.top || bar.top >= grid.bottom;
        }),
      )
      .toBe(true);
    await expect(current).toBeInViewport();
    await page.setViewportSize({ width: 390, height: 430 });
    await expect(current).toBeInViewport();
    await pane.getByRole('button', { name: '+ Zeile', exact: true }).tap();
    await expect(pane.getByRole('row')).toHaveCount(3);
    await pane.getByRole('button', { name: 'Rückgängig' }).tap();
    await expect(pane.getByRole('row')).toHaveCount(2);
    await expect(pane.getByLabel('Tabelleninhalt')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    page.once('dialog', (d) => d.accept());
    await button(page, 'Tabelle löschen').tap();
    await expect(table).toHaveCount(0);
    await button(page, 'Rückgängig').tap();
    await expect(table).toHaveCount(1);
    await button(page, 'MD bearbeiten').tap();
    await expect(raw).toHaveValue(body);
  });
});

test('selected note label can be kept or replaced by the current title', async ({ page }) => {
  await create(page, 'customlabel');
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  await raw.fill('Mein Text');
  await raw.selectText();
  await button(page, 'Link einfügen').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Linktext', { exact: true })).toHaveValue('Mein Text');
  await dialog.getByLabel('Zieltyp').selectOption('new');
  await dialog.getByLabel('Titel', { exact: true }).fill('Ziel');
  await button(page, 'Anlegen und verlinken').click();
  await expect(raw).toHaveValue(/^\[Mein Text\]\(diary-note:[a-f0-9-]{36}\)$/);
  await button(page, 'Lesen').click();
  await expect(page.locator('[data-wiki]')).toHaveText('Mein Text');
  await button(page, 'MD bearbeiten').click();
  await raw.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(3, 3));
  await button(page, 'Link einfügen').click();
  const checkbox = dialog.getByRole('checkbox', { name: 'Notiztitel als Linktext verwenden' });
  for (const width of [1400, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const layout = await checkbox.evaluate((input) => {
      const row = input.closest('label')!;
      const box = input.getBoundingClientRect();
      const caption = row.querySelector('span')!.getBoundingClientRect();
      return {
        inset: box.left - row.getBoundingClientRect().left,
        width: box.width,
        gap: caption.left - box.right,
      };
    });
    expect(layout.inset).toBeLessThan(8);
    expect(layout.width).toBe(18);
    expect(layout.gap).toBeGreaterThanOrEqual(8);
    expect(layout.gap).toBeLessThan(16);
  }
  await checkbox.check();
  await dialog.getByRole('button', { name: 'Ziel', exact: true }).click();
  await expect(raw).toHaveValue(/^\[\[[a-f0-9-]{36}\]\]$/);
});

test('empty table headers stay optional and editable', async ({ page }) => {
  await create(page, 'headers');
  await button(page, 'Tabelle einfügen').click();
  const pane = page.locator('.visual-table');
  await expect(pane.locator('th').first()).toHaveAttribute('data-current', 'true');
  await page.keyboard.type('Titel');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('columnheader', { name: 'Titel' })).toBeVisible();
  await page.getByRole('cell').first().click();
  page.once('dialog', (d) => d.accept());
  await button(page, 'Kopfzeile entfernen').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('columnheader')).toHaveCount(0);
  await page.getByRole('cell').first().focus();
  await button(page, 'Kopfzeile bearbeiten').click();
  await page.keyboard.type('Name');
  await button(page, 'Lesen').click();
  await expect(page.getByRole('columnheader', { name: 'Name' })).toBeVisible();
});

test('visual shortcuts format and toggle selected text with Ctrl and Meta', async ({ page }) => {
  await create(page, 'shortcuts');
  const editor = page.getByLabel('Visueller Text');
  await editor.click();
  await page.keyboard.type('Schreiben');
  for (const [key, selector] of [
    ['b', 'strong,b'],
    ['i', 'em,i'],
  ]) {
    await editor.press('ControlOrMeta+a');
    await editor.press('Control+' + key);
    await expect(editor.locator(selector)).toHaveText('Schreiben');
    await editor.press('Meta+' + key);
    await expect(editor.locator(selector)).toHaveCount(0);
  }
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Schreiben');
});

test('rich cells support inline marks, list items and quotes without changing code', async ({
  page,
}) => {
  await create(page, 'richcells');
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByLabel('Tagesnotizen', { exact: true });
  await raw.fill('| A | B |\n| --- | --- |\n| Text | Beispiel |\n| Liste | `:diary-ul: Test` |');
  await button(page, 'Visuell').click();
  await page.getByRole('cell', { name: 'Text', exact: true }).click();
  const pane = page.locator('.visual-table');
  const cells = pane.locator('td');
  await cells.first().dblclick();
  await page.keyboard.press('ControlOrMeta+b');
  await expect(cells.first().locator('strong,b')).toHaveText('Text');
  await cells.nth(1).dblclick();
  await pane.getByLabel('Kursiv').click();
  await expect(cells.nth(1).locator('i,em')).toHaveText('Beispiel');
  await pane.getByLabel('Zitat').click();
  await cells.nth(2).click();
  await pane.getByLabel('Aufzählung').click();
  await page.keyboard.press('Escape');
  await button(page, 'Lesen').click();
  await expect(page.locator('td strong')).toHaveText('Text');
  await expect(page.locator('td blockquote em')).toHaveText('Beispiel');
  await expect(page.locator('td ul li')).toHaveText('Liste');
  await expect(page.locator('td code')).toHaveText(':diary-ul: Test');
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toHaveValue(/\*\*Text\*\*/);
});

test('table picture has bounded dimensions and survives unlock in journal and notes', async ({
  page,
}) => {
  await create(page, 'tablepicture');
  const pane = page.locator('.visual-table');
  const add = async () => {
    await button(page, 'Tabelle einfügen').click();
    await pane.locator('td').first().click();
    const chooser = page.waitForEvent('filechooser');
    await button(page, 'Bild in leere Zelle einfügen').click();
    await (await chooser).setFiles('templates/icon-192.png');
    const picture = pane.locator('img[src]');
    await expect(picture).toHaveJSProperty('naturalWidth', 192);
    expect((await picture.boundingBox())!.width).toBeLessThanOrEqual(144);
    await pane.getByLabel('Anzeigegröße ändern').click();
    const size = page.getByRole('dialog');
    await expect(size.getByLabel('Breite (px)')).toHaveAttribute('max', '144');
    await size.getByLabel('Alternativtext').fill('Rezept');
    await size.getByLabel('Breite (px)').fill('92');
    await button(page, 'Anzeigegröße speichern').click();
    await expect(pane.getByAltText('Rezept')).toBeVisible();
    await page.keyboard.press('Escape');
    await button(page, 'Lesen').click();
    await expect(page.getByAltText('Rezept')).toHaveJSProperty('naturalWidth', 192);
  };
  await add();
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Fotos');
  await button(page, 'Speichern').click();
  await add();
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(page.getByAltText('Rezept')).toHaveJSProperty('naturalWidth', 192);
  await button(page, 'Notizen').click();
  await expect(page.getByAltText('Rezept')).toHaveJSProperty('naturalWidth', 192);
});

test('paste choice saves safe structure and keeps plain text available', async ({ page }) => {
  await create(page, 'pastechoice');
  const rich = page.getByRole('textbox', { name: 'Visueller Text' });
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('example.invalid')) requests.push(r.url());
  });
  const paste = async (html: string) =>
    rich.evaluate((host, html) => {
      const data = new DataTransfer();
      data.setData('text/plain', 'Nur Text');
      if (html) data.setData('text/html', html);
      host.dispatchEvent(
        new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
      );
    }, html);
  await rich.focus();
  await paste(
    '<h2>Plan</h2><ul><li><b>Salz</b></li><li><i>Öl</i></li></ul><ol><li>Rühren</li></ol><p><code>x</code></p><pre>abc</pre><img src="https://example.invalid/x"><script>evil()</script><table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>',
  );
  await button(page, 'Mit Formatierung').click();
  await expect(rich.locator('h2')).toHaveText('Plan');
  await expect(rich.locator('li strong')).toHaveText('Salz');
  await expect(rich.locator('li em')).toHaveText('Öl');
  await expect(rich.locator('ol')).toContainText('Rühren');
  await expect(rich.locator('pre')).toContainText('abc');
  await expect(rich.locator('table')).toContainText('2');
  await expect(rich).not.toContainText('evil');
  expect(requests).toEqual([]);
  await synced(page);
  await page.reload();
  await unlock(page);
  await rich.focus();
  await paste('');
  await expect(rich).toContainText('Nur Text');
  await button(page, 'Editor-Einstellungen').click();
  await page.getByLabel('Einfügen in „Visuell“').selectOption('plain');
  await button(page, 'Speichern').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await rich.focus();
  await paste('<b>Fremd</b>');
  await expect(rich).not.toContainText('Fremd');
  await expect(rich).toContainText('Nur TextNur Text');
});

test('empty table alone can be removed and undone', async ({ page }) => {
  await create(page, 'emptyremove');
  await button(page, 'Tabelle einfügen').click();
  await expect(page.locator('.visual-table')).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await button(page, 'Tabelle löschen').click();
  await expect(page.getByRole('table')).toHaveCount(0);
  await button(page, 'Rückgängig').click();
  await expect(page.getByRole('table')).toHaveCount(1);
  await page.getByRole('cell').first().click();
  page.once('dialog', (d) => d.accept());
  await button(page, 'Tabelle löschen').click();
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(page.getByRole('textbox', { name: 'Visueller Text' })).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
});

test('year day routes and backlinks across calendar and notes', async ({ page }) => {
  await create(page, 'yearlinks');
  const current = page.locator('.day[aria-current=date]');
  await expect(current).toHaveAttribute('aria-pressed', 'true');
  await expect(current.locator('span').first()).toHaveCSS('height', '2px', { pseudo: 'after' });
  await page.locator('.day:not(.outside):not([aria-current])').first().click();
  await expect(current).toHaveAttribute('aria-pressed', 'false');
  await expect(current).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
  await expect(current.locator('span').first()).toHaveCSS('height', '2px', { pseudo: 'after' });
  await page.evaluate(() => (location.hash = '/tagebuch/2024-366'));
  await expect(page.locator('.year-day')).toContainText('366/366');
  await expect(page.locator('.heading .year-day + .enlarge')).toBeVisible();
  await page.setViewportSize({ width: 1680, height: 900 });
  await button(page, 'Felder').click();
  const left = (await page.locator('main h1').boundingBox())!.x;
  await button(page, 'Sicherung').click();
  expect((await page.locator('main h1').boundingBox())!.x).toBe(left);
  await button(page, 'Tagebuch').click();
  await expect(page.locator('.grid span.week-number')).toHaveText([
    '48',
    '49',
    '50',
    '51',
    '52',
    '1',
  ]);
  await expect(page.locator('.heading')).toContainText('KW 1');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Testziel');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  await page
    .getByRole('textbox', { name: 'Markdown', exact: true })
    .fill('[Tag](diary-day:2024-12-31)');
  await button(page, 'Tagebuch').click();
  await expect(page.locator('.backlinks')).toContainText('Testziel');
  await button(page, 'Kalender').click();
  await expect(page.locator('.backlinks')).toContainText('Testziel');
  await page.evaluate(() => (location.hash = '/tagebuch/2027-001'));
  await expect(page.locator('.heading')).toContainText('KW 53');
  await button(page, 'Heute').click();
  const today = page.url();
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('[[Testziel]]');
  await button(page, 'Notizen').click();
  await page.locator('.backlinks button').click();
  await expect(page).toHaveURL(today);
});

test('gallery pages link to the source note and adapt to mobile', async ({ page }) => {
  await create(page, 'gallerypages');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Fotos');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const file = await readFile('templates/icon-192.png');
  const raw = page.getByRole('textbox', { name: 'Markdown', exact: true });
  for (let i = 1; i <= 21; i++) {
    // Collapse the selection at the document start, independent of line wrapping.
    await raw.press('ControlOrMeta+a');
    await raw.press('ArrowLeft');
    await page
      .getByLabel('Bild auswählen', { exact: true })
      .setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: file });
    await expect
      .poll(async () => ((await raw.innerText()).match(/diary-image:/g) ?? []).length)
      .toBe(i);
  }
  await synced(page);
  await button(page, 'Bilder').click();
  await expect(page.locator('.gallery img')).toHaveCount(20);
  await expect(button(page, 'Fotos')).toHaveCount(20);
  await expect(page.getByRole('button', { name: /Bild vergrößern/ })).toHaveCount(20);
  await page.setViewportSize({ width: 375, height: 812 });
  await button(page, 'Nächste Seite').click();
  await expect(page.locator('.gallery img')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await button(page, 'Fotos').click();
  await expect(page.getByRole('heading', { name: 'Fotos' })).toBeVisible();
  await expect(page).toHaveURL(/#\/notizen\/[a-f0-9-]{36}$/);
});

for (const formatted of [true, false])
  test(
    'preserve verse line breaks on paste from ' + (formatted ? 'html' : 'plain'),
    async ({ page }, info) => {
      await create(page, formatted ? 'revhtml' : 'revplain');
      const rich = page.getByRole('textbox', { name: 'Visueller Text' });
      await rich.focus();
      await rich.evaluate((host) => {
        const data = new DataTransfer();
        data.setData('text/plain', 'Wind\r\nRegen\r\n\r\nSonne\u2028Mond');
        data.setData(
          'text/html',
          '<p><b>Wind</b><br>Regen</p><p><span style="white-space: pre-wrap">Sonne\nMond</span></p>',
        );
        host.dispatchEvent(
          new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
        );
      });
      const modal = page.getByRole('dialog', { name: 'Einfügen' });
      if (!formatted) await page.setViewportSize({ width: 375, height: 812 });
      await expect(modal).toHaveAccessibleDescription(/in den Editor-Einstellungen ändern/);
      await modal.screenshot({ path: info.outputPath('paste.png') });
      const gap = await modal.evaluate(
        (dialog) =>
          dialog.querySelector('.row')!.getBoundingClientRect().top -
          dialog.querySelector('#paste-choice-hint')!.getBoundingClientRect().bottom,
      );
      expect(gap).toBeGreaterThanOrEqual(12);
      expect(gap).toBeLessThan(32);
      await expect(modal.locator('h2')).toHaveCSS('flex-basis', 'auto');
      await button(page, formatted ? 'Mit Formatierung' : 'Ohne Formatierung').click();
      await expect(rich.locator('p')).toHaveText(['WindRegen', 'SonneMond']);
      await expect(rich.locator('br:not(.ProseMirror-trailingBreak)')).toHaveCount(2);
      await expect(rich.locator('strong')).toHaveCount(formatted ? 1 : 0);
      await button(page, 'MD bearbeiten').click();
      await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue(
        (formatted ? '**Wind**' : 'Wind') + '  \nRegen\n\nSonne  \nMond',
      );
      await synced(page);
      await page.reload();
      await unlock(page);
      await button(page, 'Visuell').click();
      await expect(rich.locator('p')).toHaveText(['WindRegen', 'SonneMond']);
    },
  );

test('inline title and folder preference', async ({ page }, info) => {
  await create(page, 'revtitle');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  const field = page.getByLabel('Titel', { exact: true });
  await field.fill('Titel A');
  const folder = page.getByRole('combobox', { name: 'Ordner', exact: true });
  await folder.selectOption('new');
  await page.getByLabel('Ordnername').fill('Reise');
  await button(page, 'Speichern').click();
  await button(page, 'Großansicht schließen').click();
  const title = page.getByRole('textbox', { name: 'Notiztitel' });
  await expect(title).toHaveText('Titel A');
  await title.fill('Titel B');
  await title.press('Escape');
  await expect(title).toHaveText('Titel A');
  await title.fill('Titel C');
  await title.press('Enter');
  await expect(page.locator('.note-list')).toContainText('Titel C');
  await page.locator('.note-heading').screenshot({ path: info.outputPath('title.png') });
  await button(page, 'Neue Notiz').click();
  await expect(folder).toHaveValue('fReise');
  await field.fill('Titel D');
  await button(page, 'Speichern').click();
  await title.fill('Titel C');
  await title.press('Enter');
  await expect(title).toHaveText('Titel D');
  await expect(page.getByRole('alert')).toContainText('schon');
  await title.fill('SehrLang'.repeat(20));
  await button(page, 'MD bearbeiten').click();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(title).toHaveText('SehrLang'.repeat(20));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(title).toHaveText('SehrLang'.repeat(20));
});

test('field markers in calendar and list', async ({ page }, info) => {
  await page.clock.setFixedTime(new Date(2027, 0, 15, 12));
  await create(page, 'revfields');
  await button(page, 'Felder').click();
  await button(page, 'Neues Feld').click();
  await page.getByLabel('Bezeichnung').fill('Auswahl');
  await page.getByLabel('Feldtyp').selectOption('choice');
  await page.getByRole('combobox', { name: 'Falls leer', exact: true }).selectOption('★');
  const box = page.getByRole('checkbox', { name: /auch heute und an zukünftigen Tagen/ });
  await expect(box).toHaveCSS('width', '18px');
  for (const width of [1400, 375]) {
    await page.setViewportSize({ width, height: 820 });
    await page
      .locator('label.checkbox')
      .screenshot({ path: info.outputPath('check' + width + '.png') });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await button(page, 'Feld speichern').click();
  await button(page, 'Tagebuch').click();
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Tagesnotizen', { exact: true }).fill('Heute');
  await page.setViewportSize({ width: 1400, height: 980 });
  const day = page.locator('.day[aria-current=date]');
  await expect(day.locator('small')).toHaveText('');
  await expect(day.locator('i')).toHaveCSS('width', '4px');
  await page.locator('.calendar').screenshot({ path: info.outputPath('grid.png') });
  await button(page, 'Voriger Tag').click();
  await expect(page.locator('.day[aria-pressed=true] small')).toHaveText('★');
  await button(page, 'Heute').click();
  await button(page, 'Nächster Tag').click();
  await expect(page.locator('.day[aria-pressed=true] small')).toHaveText('');
  await button(page, 'Felder').click();
  await button(page, 'Auswahl bearbeiten').click();
  await box.check();
  await button(page, 'Feld speichern').click();
  await button(page, 'Tagebuch').click();
  await expect(day.locator('small')).toHaveText('★');
  await expect(page.locator('.day[aria-pressed=true] small')).toHaveText('★');
  await button(page, 'Heute').click();
  await button(page, 'Kalender').click();
  await button(page, 'Liste').click();
  await expect(page.locator('.entry-list [aria-current=date] strong')).toHaveCSS(
    'text-decoration-line',
    'none',
  );
});

test('image drop at start, resize, heading layout after reload', async ({ page }, info) => {
  await create(page, 'revimage');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  const long = 'Bildquelle'.repeat(15);
  await page.getByLabel('Titel', { exact: true }).fill(long);
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByRole('textbox', { name: 'Markdown', exact: true });
  await page.getByLabel('Bild auswählen', { exact: true }).setInputFiles('templates/icon-192.png');
  await expect(raw).toContainText('diary-image:');
  const ref = (await raw.innerText()).trim().split('{')[0];
  await raw.fill('## Zutaten\n\n' + ref + '{width=120}\n\nEnde');
  await button(page, 'Visuell').click();
  const rich = page.getByRole('textbox', { name: 'Visueller Text' });
  const picture = rich.locator('img[src]').first();
  const heading = rich.locator('h2');
  await expect(picture).toHaveJSProperty('width', 120);
  await picture.dragTo(heading, { targetPosition: { x: 4, y: 9 } });
  await expect(heading.locator('.visual-image img')).toBeVisible();
  await picture.hover();
  const grip = heading.locator('.image-grip');
  await expect(grip).toBeVisible();
  const rect = (await grip.boundingBox())!;
  await page.mouse.move(rect.x + 15, rect.y + 15);
  await page.mouse.down();
  await page.mouse.move(rect.x + 75, rect.y + 15, { steps: 5 });
  await page.mouse.up();
  await expect(picture).toHaveJSProperty('width', 180);
  await synced(page);
  let release!: () => void;
  const pause = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/attachments/*', async (route) => {
    await pause;
    await route.continue();
  });
  await page.reload();
  await unlock(page);
  const reserved = heading.locator('.image-placeholder');
  await expect(reserved).toBeVisible();
  const before = (await reserved.boundingBox())!;
  const headingHeight = (await heading.boundingBox())!.height;
  release();
  await expect(reserved).toHaveCount(0);
  await expect(picture).toHaveJSProperty('width', 180);
  const after = (await picture.boundingBox())!;
  expect(after.width).toBeCloseTo(before.width);
  expect(after.height).toBeCloseTo(before.height);
  expect((await heading.boundingBox())!.height).toBeCloseTo(headingHeight);
  await expect(heading).toContainText('Zutaten');
  await heading.screenshot({ path: info.outputPath('image.png') });
  expect((await heading.boundingBox())!.height).toBeGreaterThanOrEqual(180);
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toContainText('## ' + ref + '{width=180 height=180}Zutaten');
  await raw.fill('## Z' + ref + '{width=200 height=200}utaten\n\nEnde');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Visuell').click();
  await expect(picture).toHaveJSProperty('width', 200);
  expect((await heading.boundingBox())!.height).toBeGreaterThanOrEqual(200);
  await button(page, 'Bilder').click();
  const source = button(page, long);
  await source.hover();
  await expect(page.locator('.action-tooltip')).toHaveText(long);
  await page.locator('.gallery .panel').screenshot({ path: info.outputPath('gallery.png') });
});

test('large directory, import paging and wiki completion', async ({ page }, info) => {
  await create(page, 'revlists');
  await button(page, 'Notizen').click();
  const input = page.getByLabel('Markdown importieren');
  await input.setInputFiles(
    Array.from({ length: 85 }, (_, i) => ({
      name: 'Rezept ' + (i + 1) + '.md',
      mimeType: 'text/markdown',
      buffer: Buffer.from('Text'),
    })),
  );
  const dialog = page.getByRole('dialog', { name: 'Markdown-Import' });
  await dialog.getByRole('button', { name: 'Importieren' }).click();
  await expect(dialog.locator('li')).toHaveCount(50);
  await dialog.getByLabel('Nächste Seite').click();
  await expect(dialog.locator('li')).toHaveCount(35);
  await dialog.getByRole('button', { name: 'Schließen' }).click();
  const list = page.locator('.note-list');
  await expect(list.locator('.note-label')).toHaveCount(80);
  await list.getByLabel('Nächste Seite').click();
  await expect(list.locator('.note-label')).toHaveCount(5);
  await button(page, 'Rezept 85').click();
  await button(page, 'MD bearbeiten').click();
  const raw = page.getByRole('textbox', { name: 'Markdown', exact: true });
  await raw.press('ControlOrMeta+a');
  await raw.pressSequentially('[[Rezept');
  const options = page.locator('.cm-completionLabel');
  await expect(options).toHaveCount(40);
  await page
    .locator('.cm-tooltip-autocomplete')
    .screenshot({ path: info.outputPath('suggestions.png') });
  for (let i = 0; i < 42; i++) await raw.press('ArrowDown');
  await expect(page.locator('.cm-tooltip-autocomplete li[aria-selected=true]')).toBeVisible();
  await raw.pressSequentially(' 82');
  await expect(options.first()).toHaveText('Rezept 82');
  await raw.press('Enter');
  await expect(raw).toHaveText(/^\[\[[\da-f-]{36}\]\]$/);
  await button(page, 'Lesen').click();
  await expect(page.locator('article button')).toHaveText('Rezept 82');
});

test('Shift+Enter at the end of a paragraph', async ({ page }) => {
  await create(page, 'revbreak');
  const rich = page.getByRole('textbox', { name: 'Visueller Text' });
  await rich.focus();
  await page.keyboard.type('Erste');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.type('Zweite');
  await expect(rich.locator('p')).toHaveCount(1);
  await expect(rich.locator('p br')).toHaveCount(1);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Erste  \nZweite');
});

test('search nested folders and reset the new-note default on leaving Notes', async ({
  page,
}, info) => {
  await create(page, 'revfolders');
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  const title = page.getByLabel('Titel', { exact: true });
  await title.fill('Notiz mit Ordner');
  const folder = page.getByRole('combobox', { name: 'Ordner', exact: true });
  await folder.selectOption('new');
  const path = Array.from({ length: 22 }, (_, i) => 'O' + (i + 1)).join('/');
  await page.getByLabel('Ordnername').fill(path);
  await button(page, 'Speichern').click();
  await button(page, 'Großansicht schließen').click();
  const folderList = page.locator('.folder-list');
  await folderList.getByRole('searchbox').fill('O21');
  await expect(folderList.locator('button')).toHaveCount(3);
  await folderList.getByRole('button', { name: path, exact: true }).click();
  await button(page, 'Neue Notiz').click();
  await expect(folder).toHaveValue('f' + path);
  const form = page.locator('.notes form');
  await form.getByRole('searchbox').fill('O20');
  await expect(folder.locator('option')).toHaveCount(5);
  await expect(folder).toHaveValue('f' + path);
  await page.setViewportSize({ width: 375, height: 812 });
  await form.screenshot({ path: info.outputPath('folder.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await button(page, 'Abbrechen').click();
  await button(page, 'Tagebuch').click();
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await expect(folder).toHaveValue('');
});

test('two-day view keeps entries separate and calendar mode in memory', async ({ page }, info) => {
  await create(page, 'spread');
  await button(page, 'Blättermodus').click();
  const entries = page.locator('.spread .entry');
  await expect(entries).toHaveCount(2);
  const days = await entries.evaluateAll((nodes) => nodes.map((n) => n.ariaLabel));
  for (const i of [0, 1]) {
    const entry = entries.nth(i);
    await entry.getByRole('button', { name: 'MD bearbeiten' }).click();
    await entry.locator('textarea').fill('Text ' + days[i]);
    for (const mode of ['MD bearbeiten', 'Lesen']) {
      await entry.getByRole('button', { name: mode }).click();
      await entry.getByRole('button', { name: 'Editor-Einstellungen' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
    }
    await expect(entry.locator('article')).toHaveText('Text ' + days[i]);
  }
  expect((await entries.last().boundingBox())!.x).toBeGreaterThan(
    (await entries.first().boundingBox())!.x,
  );
  await button(page, 'Zwei Tage weiter').click();
  await expect(entries.first()).not.toHaveAttribute('aria-label', days[0]!);
  await button(page, 'Zwei Tage zurück').click();
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect(entries).toHaveCount(2);
  expect((await entries.last().boundingBox())!.x).toBeGreaterThan(
    (await entries.first().boundingBox())!.x,
  );
  await page.locator('.spread').screenshot({ path: info.outputPath('spread-desktop.png') });
  for (const i of [0, 1]) {
    const entry = entries.nth(i);
    await entry.getByRole('button', { name: 'MD bearbeiten' }).click();
    await expect(entry.locator('textarea')).toHaveValue('Text ' + days[i]);
  }
  await synced(page);
  await entries.last().locator('textarea').fill('Änderung vor dem Wechsel');

  await page.setViewportSize({ width: 999, height: 900 });
  await expect(entries).toHaveCount(0);
  await expect(button(page, 'Blättermodus')).toHaveCount(0);
  await expect(page.getByLabel('Datum auswählen')).toHaveValue(days[0]!);
  const dailyNotes = page.getByLabel('Tagesnotizen', { exact: true });
  await expect(dailyNotes).toHaveValue('Text ' + days[0]);

  await page.setViewportSize({ width: 375, height: 812 });
  const heading = page.locator('.journal .heading');
  const buttons = heading.getByRole('button');
  await expect(buttons).toHaveCount(3);
  const boxes = await buttons.evaluateAll((nodes) =>
    nodes.map((node) => {
      const { width, height, x, y } = node.getBoundingClientRect();
      return { width, height, x, y };
    }),
  );
  for (const box of boxes) {
    expect(box.width).toBe(44);
    expect(box.height).toBe(44);
    expect(box.y).toBeCloseTo(boxes[0]!.y);
  }
  expect(boxes[2]!.x - boxes[1]!.x).toBeCloseTo(boxes[1]!.x - boxes[0]!.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await heading.screenshot({ path: info.outputPath('journal-mobile-heading.png') });
  await button(page, 'Nächster Tag').click();
  await button(page, 'MD bearbeiten').click();
  await expect(dailyNotes).toHaveValue('Änderung vor dem Wechsel');
  await button(page, 'Voriger Tag').click();
  await page.setViewportSize({ width: 1400, height: 900 });
  await expect(entries).toHaveCount(0);
  await expect(button(page, 'Blättermodus')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });

  await button(page, 'Kalender').click();
  await button(page, 'Liste').click();
  await button(page, 'Bilder').click();
  await button(page, 'Kalender').click();
  await expect(button(page, 'Liste')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Tagebuch').click();
  await expect(page.locator('.journal-rail')).toBeVisible();
  await synced(page);
  await page.reload();
  await unlock(page);
  await expect(button(page, 'Blättermodus')).toHaveCount(0);
  await expect(page.getByLabel('Datum auswählen')).toHaveValue(days[0]!);
  await button(page, 'Kalender').click();
  await expect(button(page, 'Monat')).toHaveAttribute('aria-pressed', 'true');
});

test('SVG symbols and local image enlargement survive reload', async ({ page }, info) => {
  await create(page, 'zoompictures');
  await button(page, 'Felder').click();
  await button(page, 'Neues Feld').click();
  await page.getByLabel('Bezeichnung').fill('Sport');
  await page.getByLabel('Feldtyp').selectOption('choice');
  await button(page, 'SVG-Symbole · Falls leer').click();
  const sun = button(page, 'Sonne');
  await expect(sun).toHaveText('Sonne');
  await expect(sun.locator('svg')).toHaveCSS('color', 'rgb(255, 218, 120)');
  await expect(button(page, 'Mond').locator('svg')).toHaveCSS('color', 'rgb(211, 186, 255)');
  await page.getByRole('dialog').screenshot({ path: info.outputPath('svg-picker.png') });
  await page.getByRole('searchbox', { name: 'SVG-Symbole suchen' }).fill('Fahrrad');
  await button(page, 'Fahrrad').click();
  const yes = page.getByRole('combobox', { name: 'Bei Ja', exact: true });
  const empty = page.getByRole('combobox', { name: 'Falls leer', exact: true });
  const preview = page.locator('.picker-preview svg');
  await expect(empty).toHaveValue('svg:Bike');
  expect((await empty.boundingBox())!.y).toBe((await yes.boundingBox())!.y);
  for (const width of [1400, 375]) {
    await page.setViewportSize({ width, height: 900 });
    const selectBox = (await empty.boundingBox())!;
    const previewBox = (await preview.boundingBox())!;
    expect(previewBox.y + previewBox.height / 2).toBeCloseTo(selectBox.y + selectBox.height / 2);
    expect(previewBox.x).toBeGreaterThan(selectBox.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await page.locator('.pickers').screenshot({ path: info.outputPath(`field-${width}.png`) });
  }
  await page.getByLabel('Kontur', { exact: true }).fill('#f5ce61');
  await page.getByLabel('Hintergrund', { exact: true }).fill('#782695');
  await expect(preview).toHaveCSS('color', 'rgb(245, 206, 97)');
  await page.getByRole('checkbox', { name: /auch heute und an zukünftigen Tagen/ }).check();
  await button(page, 'Feld speichern').click();
  await button(page, 'Tagebuch').click();
  const marker = page.locator('.day[aria-current=date] svg.field-symbol');
  await expect(marker).toHaveCSS('color', 'rgb(245, 206, 97)');
  await expect(marker).toHaveCSS('--symbol-background', '#782695');
  await page.setViewportSize({ width: 1400, height: 980 });
  await button(page, 'Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Foto');
  await button(page, 'Speichern').click();
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Bild auswählen', { exact: true }).setInputFiles('templates/icon-192.png');
  await expect(page.locator('.cm-content')).toContainText('diary-image:');
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Lesen').click();
  await button(page, 'Editor-Einstellungen').click();
  await page.keyboard.press('Escape');
  for (const section of ['Notizen', 'Bilder']) {
    if (section === 'Bilder') {
      await page.setViewportSize({ width: 375, height: 812 });
      await button(page, section).click();
    }
    const trigger = page.getByRole('button', { name: /Bild vergrößern/ });
    await trigger.press('Enter');
    const modal = page.locator('dialog.lightbox');
    await expect(modal.locator('img')).toHaveAttribute('src', /^blob:/);
    await expect(modal.locator('img')).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
  await button(page, 'Tagebuch').click();
  await expect(marker).toHaveCSS('color', 'rgb(245, 206, 97)');
  await expect(marker).toHaveCSS('--symbol-background', '#782695');
  await button(page, 'Felder').click();
  await button(page, 'Sport bearbeiten').click();
  await expect(page.getByLabel('Kontur', { exact: true })).toHaveValue('#f5ce61');
  await expect(page.getByLabel('Hintergrund', { exact: true })).toHaveValue('#782695');
  await button(page, 'Symbolfarben zurücksetzen').click();
  await expect(preview).toHaveCSS('color', 'rgb(167, 232, 173)');
  await button(page, 'Feld speichern').click();
  await button(page, 'Tagebuch').click();
  await expect(marker).toHaveCSS('color', 'rgb(167, 232, 173)');
});

// Use actual wrapped glyph rectangles. Textarea contents alone need a mirror,
// since their selection is not exposed as a DOM Range.
function visibleWritingLines(el: HTMLElement) {
  const box = el.closest<HTMLElement>('.cm-scroller,.visual-document,textarea')!;
  const bounds = box.getBoundingClientRect();
  const viewport = window.visualViewport!;
  let top = Math.max(bounds.top + box.clientTop, viewport.offsetTop);
  const bottom = Math.min(
    bounds.top + box.clientTop + box.clientHeight,
    viewport.offsetTop + viewport.height,
  );
  for (const bar of document.querySelectorAll(
    '.visual-bar,.journal-tools,.editor-bar,.workspace nav',
  )) {
    const rect = bar.getBoundingClientRect();
    if (
      rect.left < bounds.right &&
      rect.right > bounds.left &&
      rect.top <= top &&
      rect.bottom > top
    )
      top = rect.bottom;
  }
  let mirror: HTMLElement | undefined;
  let shift = 0;
  const range = document.createRange();
  if (el instanceof HTMLTextAreaElement) {
    if (el.selectionStart !== el.value.length) return 0;
    const css = getComputedStyle(el);
    mirror = document.createElement('div');
    Object.assign(mirror.style, {
      position: 'fixed',
      visibility: 'hidden',
      top: '0',
      left: '0',
      boxSizing: 'border-box',
      width: el.clientWidth + 'px',
      fontFamily: css.fontFamily,
      fontSize: css.fontSize,
      fontWeight: css.fontWeight,
      fontVariantLigatures: css.fontVariantLigatures,
      lineHeight: css.lineHeight,
      letterSpacing: css.letterSpacing,
      padding: css.padding,
      whiteSpace: 'pre-wrap',
      overflowWrap: 'break-word',
    });
    mirror.textContent = el.value;
    document.body.append(mirror);
    shift = bounds.top + el.clientTop - el.scrollTop - mirror.getBoundingClientRect().top;
    range.selectNodeContents(mirror);
  } else {
    const selection = getSelection();
    if (!selection?.isCollapsed || !el.contains(selection.focusNode)) return 0;
    range.selectNodeContents(el);
    range.setEnd(selection.focusNode!, selection.focusOffset);
  }
  const lines = [...range.getClientRects()].filter((r) => r.height && r.width);
  mirror?.remove();
  const visible = (r: DOMRect) => r.top + shift >= top - 1 && r.bottom + shift <= bottom + 1;
  if (!lines.length || !visible(lines.at(-1)!)) {
    const end = lines.at(-1);
    return {
      top,
      bottom,
      caretTop: (end?.top ?? 0) + shift,
      caretBottom: (end?.bottom ?? 0) + shift,
      scrollTop: box.scrollTop,
      height: box.clientHeight,
    };
  }
  return { count: new Set(lines.filter(visible).map((r) => Math.round(r.top))).size };
}

test('three complete lines including caret after typing wrapped text', async ({ page }) => {
  await create(page, 'lines');
  await page.setViewportSize({ width: 1400, height: 720 });
  for (const journal of [true, false]) {
    if (!journal) {
      await button(page, 'Notizen').click();
      await button(page, 'Neue Notiz').click();
      await page.getByLabel('Titel', { exact: true }).fill('Umbruch');
      await button(page, 'Speichern').click();
    }
    for (const mode of ['MD bearbeiten', 'Visuell']) {
      await button(page, mode).click();
      const input = page.locator(
        mode === 'Visuell'
          ? '.visual-document .ProseMirror'
          : journal
            ? '#journal-markdown'
            : '.cm-content',
      );
      await expect(input).toBeVisible();
      for (const size of [260, 1100]) {
        await page.locator(journal ? '.journal-markdown' : '.note-content').evaluate(
          (host, { journal, size }) => {
            host.style.setProperty(journal ? '--paper-size' : '--note-size', size + 'px');
          },
          { journal, size },
        );
        await input.focus();
        await page.keyboard.press('ControlOrMeta+a');
        await page.keyboard.insertText(
          'Der Weg führt über die Wiese bis zum alten Bahnhof. '.repeat(160),
        );
        await page.keyboard.type('Am Ziel.');
        await expect
          .poll(() => input.evaluate(visibleWritingLines), {
            message: [journal, mode, size].join(' '),
          })
          .toMatchObject({ count: expect.any(Number) });
        const result = await input.evaluate(visibleWritingLines);
        expect(result && result.count).toBeGreaterThanOrEqual(3);
      }
    }
  }
});

test('note sorting and dates in a populated directory', async ({ page }, info) => {
  await page.clock.setFixedTime(new Date('2027-01-02T23:57:00Z'));
  await create(page, 'notesort');
  await button(page, 'Notizen').click();
  const list = page.locator('#note-register .note-list');
  const first = () => list.locator('button[aria-pressed]').first();
  const sort = page.getByLabel('Sortieren nach');
  const input = page.getByLabel('Markdown importieren');
  const dialog = page.getByRole('dialog', { name: 'Markdown-Import' });
  const paths = [
    'Wissen/Technik',
    'Alltag/Einkauf',
    'Arbeit/Projekte',
    'Freizeit/Reisen',
    'Archiv/Leseliste',
    'Wissen/Sprachen',
  ];
  for (const [i, path] of paths.entries()) {
    await page.clock.setFixedTime(new Date(Date.UTC(2027, 0, 2, 23, 57 + i)));
    await input.setInputFiles(
      Array.from({ length: 8 }, (_, j) => ({
        name: `Notiz ${i * 8 + j + 1} – ${path.split('/')[1]}.md`,
        mimeType: 'text/markdown',
        buffer: Buffer.from('Synthetischer Text für die Layoutprüfung.'),
      })),
    );
    await dialog.getByRole('combobox', { name: 'Ordner', exact: true }).selectOption('new');
    await dialog.getByLabel('Ordnername').fill(path);
    await dialog.getByRole('button', { name: 'Importieren' }).click();
    await dialog.getByRole('button', { name: 'Schließen' }).click();
  }
  await button(page, 'Alle Ordner').click();
  await expect(list.locator('button[aria-pressed]')).toHaveCount(48);
  await expect(first()).toContainText('Notiz 1 –');
  const label = first().locator('.note-label');
  const titleBox = (await label.locator(':scope > .overflow-text').boundingBox())!;
  const folderBox = (await label.locator('.note-list-meta > .overflow-text').boundingBox())!;
  expect(folderBox.y).toBeGreaterThan(titleBox.y);
  expect(folderBox.x).toBeCloseTo(titleBox.x);
  await sort.selectOption('folder');
  await expect(first()).toContainText('Notiz 9 –');
  await button(page, 'Absteigend sortieren').click();
  await expect(first()).toContainText('Notiz 1 –');
  await sort.selectOption('created_at');
  await expect(first()).toContainText('Notiz 41 –');
  await expect(first().locator('.note-list-date time')).toHaveAttribute(
    'datetime',
    '2027-01-03T00:02:00.000Z',
  );
  await list.getByRole('button', { name: /^Notiz 1 –/ }).click();
  await page.clock.setFixedTime(new Date('2027-01-03T00:04:00Z'));
  await button(page, 'MD bearbeiten').click();
  await page.getByLabel('Markdown', { exact: true }).fill('Synthetischer Text nach Bearbeitung.');
  const dates = page.locator('.note-dates time');
  await expect(dates.nth(0)).toHaveAttribute('datetime', '2027-01-02T23:57:00.000Z');
  await expect(dates.nth(1)).toHaveAttribute('datetime', '2027-01-03T00:04:00.000Z');
  await sort.selectOption('updated_at');
  await expect(first()).toContainText('Notiz 1 –');
  await page.getByRole('searchbox', { name: 'Notizen durchsuchen' }).fill('nach Bearbeitung');
  await expect(list.locator('button[aria-pressed]')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Notizen durchsuchen' }).clear();
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await expect(dates.nth(1)).toHaveAttribute('datetime', '2027-01-03T00:04:00.000Z');
  const footer = page.locator('footer.note-dates');
  const content = page.locator('.note-sheet .note-content');
  async function checkFooterPosition() {
    await expect(footer).toBeVisible();
    const pane = (await content.boundingBox())!;
    const meta = (await footer.boundingBox())!;
    expect(meta.y).toBeGreaterThanOrEqual(pane.y + pane.height);
    expect(meta.y - (pane.y + pane.height)).toBeLessThan(12);
  }
  await checkFooterPosition();
  await sort.selectOption('folder');
  const controlGaps = await page
    .locator('#note-register :is(.note-search, .note-sort)')
    .evaluateAll((rows) =>
      rows.map((row) => {
        const [field, button] = Array.from(row.children, (node) => node.getBoundingClientRect());
        return button.left - field.right;
      }),
    );
  expect(controlGaps).toHaveLength(2);
  expect(controlGaps[0]).toBeCloseTo(controlGaps[1]!);
  const controlSizes = await page
    .locator('#note-register :is(.note-search, .note-sort)')
    .evaluateAll((rows) =>
      rows.map((row) => {
        const field = row.querySelector('.control, select')!.getBoundingClientRect();
        const button = row.querySelector('.icon')!.getBoundingClientRect();
        return {
          fieldHeight: field.height,
          buttonHeight: button.height,
          verticalOffset: button.top - field.top,
        };
      }),
    );
  expect(controlSizes).toEqual(
    Array(2).fill({ fieldHeight: 44, buttonHeight: 44, verticalOffset: 0 }),
  );
  const searchAction = (await page.locator('.note-search .icon').boundingBox())!;
  const sortAction = (await page.locator('.note-sort .icon').boundingBox())!;
  expect(searchAction.x).toBeCloseTo(sortAction.x);
  expect(searchAction.width).toBeCloseTo(sortAction.width);
  const indexHeading = page.locator('.note-index h2');
  const uiFont = await button(page, 'Neue Notiz').evaluate(
    (node) => getComputedStyle(node).fontFamily,
  );
  await expect(indexHeading).toHaveCSS('font-family', uiFont);
  await expect(list.locator('.note-folder-heading').first()).toHaveText('Alltag/Einkauf');
  await page.locator('.notes').screenshot({ path: info.outputPath('notes-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  const register = page.locator('#note-register');
  const toggle = page.getByRole('button', { name: /^Liste \(/ });
  if (!(await register.isVisible())) await toggle.click();
  await expect(toggle).toHaveCSS('padding-inline-start', '3px');
  await expect(toggle).toHaveCSS('padding-inline-end', '6px');
  const folders = page.getByRole('combobox', { name: 'Ordner filtern' });
  await folders.selectOption('fWissen');
  await expect(list.locator('button[aria-pressed]')).toHaveCount(16);
  await folders.selectOption('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('.note-index').screenshot({ path: info.outputPath('notes-mobile.png') });
  await checkFooterPosition();
  await footer.screenshot({ path: info.outputPath('note-metadata-mobile.png') });
  await button(page, 'Profil und Farben').click();
  await page.getByRole('combobox', { name: 'Sprache', exact: true }).selectOption('en');
  await button(page, 'Cancel').click();
  await expect(footer).toContainText('Created');
  await expect(footer).toContainText('Last modified');
  await expect(dates.nth(1)).toHaveAttribute('datetime', '2027-01-03T00:04:00.000Z');
});

test('visual dash list paste and conversion preserve editable Markdown', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await create(page, 'dashpaste');
  await button(page, 'Zu den Notizen').click();
  await button(page, 'Neue Notiz').click();
  await page.getByLabel('Titel', { exact: true }).fill('Strichliste');
  await button(page, 'Speichern').click();
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  const raw = page.getByRole('textbox', { name: 'Markdown', exact: true });
  const items = editor.locator('li');
  const sourceLines = raw.locator('.cm-line');
  async function paste(text: string, html = '') {
    await editor.focus();
    await editor.evaluate(
      (host, { text, html }) => {
        const data = new DataTransfer();
        data.setData('text/plain', text);
        if (html) data.setData('text/html', html);
        host.dispatchEvent(
          new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }),
        );
      },
      { text, html },
    );
  }

  await paste('- Punkt 1\r\n- Punkt 2\r\n', '<div>- Punkt 1</div><div>- Punkt 2</div>');
  await button(page, 'Mit Formatierung').click();
  await expect(items).toHaveText(['Punkt 1', 'Punkt 2']);
  await expect(editor.locator(':scope > p, .preserved-markdown')).toHaveCount(0);
  await page.keyboard.insertText('!');
  await expect(items.last()).toHaveText('Punkt 2!');
  await button(page, 'MD bearbeiten').click();
  await expect(sourceLines).toHaveText(['- Punkt 1', '- Punkt 2!']);
  await button(page, 'Visuell').click();
  await expect(items).toHaveText(['Punkt 1', 'Punkt 2!']);
  await expect(editor.locator(':scope > p, .preserved-markdown')).toHaveCount(0);

  await button(page, 'MD bearbeiten').click();
  await raw.fill('\\- Punkt 1  \n\\- Punkt 2');
  await button(page, 'Visuell').click();
  await expect(items).toHaveCount(0);
  await editor.press('ControlOrMeta+a');
  await button(page, 'Aufzählung').click();
  await expect(items).toHaveText(['Punkt 1', 'Punkt 2']);
  await button(page, 'MD bearbeiten').click();
  await expect
    .poll(() => sourceLines.allTextContents())
    .toEqual([expect.stringMatching(/^[-*+] Punkt 1$/), expect.stringMatching(/^[-*+] Punkt 2$/)]);

  await raw.fill('');
  await button(page, 'Visuell').click();
  const calculation = ' 40\n- 8\n= 2\n\n- das ist keine Liste! Auch diese Zeile hier nicht.';
  await paste(calculation);
  await expect(items).toHaveCount(0);
  await expect(editor.locator(':scope > p')).toHaveCount(2);
  await expect(editor).toContainText('- 8');
  await expect(editor).toContainText('- das ist keine Liste!');
  await button(page, 'MD bearbeiten').click();
  await expect(raw).toContainText('\\- 8');
  await button(page, 'Visuell').click();
  await expect(editor.locator('.preserved-markdown')).toHaveCount(0);
  await expect(items).toHaveCount(0);
  await expect(editor).toContainText('- 8');
});

function htmlFile(source: string | Buffer, name = 'example.html') {
  return { name, mimeType: 'text/html', buffer: Buffer.from(source) };
}
const pears = {
  '@type': ['Thing', 'Recipe'],
  name: 'Birnen',
  datePublished: '2099-01-01',
  recipeIngredient: ['2 Birnen', '½ TL Zimt'],
  recipeInstructions: [{ '@type': 'HowToStep', text: 'Birnen teilen.' }, 'Mit Zimt bestreuen.'],
};
function metadata(...items: unknown[]) {
  return (
    '<script type="application/ld+json">' +
    JSON.stringify({ '@context': 'https://schema.org', '@graph': items }) +
    '</script>'
  );
}
test('HTML recipe preview, correction, folder and creation time survive editor round trip', async ({
  page,
}, info) => {
  await page.clock.setFixedTime(new Date('2027-01-03T11:00:00Z'));
  await create(page, 'htmlrecipe');
  await button(page, 'Notizen').click();
  const file = page.getByLabel('HTML importieren');
  const dialog = page.getByRole('dialog', { name: 'Import prüfen' });
  const save = dialog.getByRole('button', { name: 'Als neue Notiz anlegen' });
  const text = dialog.getByRole('textbox', { name: 'Markdown-Ansicht' });
  const folder = dialog.getByRole('combobox', { name: 'Ordner', exact: true });
  await file.setInputFiles(
    htmlFile(
      '<html><head>' +
        metadata(pears) +
        '</head><body><h1>Test</h1><p>Navigation</p></body></html>',
    ),
  );
  await expect(dialog.getByLabel('Titel', { exact: true })).toHaveValue('Birnen');
  await expect(dialog.locator('article li')).toHaveText([
    '2 Birnen',
    '½ TL Zimt',
    'Birnen teilen.',
    'Mit Zimt bestreuen.',
  ]);
  await expect(text).not.toHaveValue(/Navigation/);
  await folder.selectOption('new');
  await dialog.getByLabel('Ordnername').fill('Küche/Obst');
  await text.fill((await text.inputValue()).replace('2 Birnen', '3 Birnen'));
  await expect(save).toBeDisabled();
  await button(page, 'Vorschau aktualisieren').click();
  await expect(dialog.locator('article li').first()).toHaveText('3 Birnen');
  await dialog.screenshot({ path: info.outputPath('html-desktop.png') });
  const now = '2027-01-03T11:01:00.000Z';
  await page.clock.setFixedTime(new Date(now));
  await save.click();
  const dates = page.locator('.note-dates time');
  await expect(dates.nth(0)).toHaveAttribute('datetime', now);
  await expect(dates.nth(1)).toHaveAttribute('datetime', now);
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  await expect(editor.locator('li')).toHaveCount(4);
  await expect(editor.locator('.preserved-markdown')).toHaveCount(0);
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Markdown', { exact: true })).toContainText('3 Birnen');
  await button(page, 'Visuell').click();
  await expect(editor.locator('li')).toHaveCount(4);
  await file.setInputFiles(htmlFile('<p>Abbrechen</p>'));
  await expect(folder).toHaveValue('fKüche/Obst');
  await dialog.getByLabel('Titel', { exact: true }).fill('BIRNEN');
  await save.click();
  await expect(dialog.getByRole('alert')).toHaveText('Diesen Titel gibt es schon.');
  await expect(text).toHaveValue('Abbrechen');
  page.once('dialog', (d) => d.accept());
  await button(page, 'Abbrechen').click();
  await expect(page.locator('.note-list button[aria-pressed]')).toHaveCount(1);
  await synced(page);
  await page.reload();
  await unlock(page);
  await button(page, 'Notizen').click();
  await expect(editor.locator('li').first()).toHaveText('3 Birnen');
  await expect(dates.nth(1)).toHaveAttribute('datetime', now);
});

test('HTML stays inert and rejects links, reference definitions and diary targets', async ({
  page,
}) => {
  await create(page, 'htmlsafe');
  await button(page, 'Notizen').click();
  const requests: string[] = [];
  const logs: string[] = [];
  page.on('request', (r) => requests.push(r.url() + ' ' + (r.postData() ?? '')));
  page.on('console', (m) => logs.push(m.text()));
  const marker = 'private-marker-444';
  const file = page.getByLabel('HTML importieren');
  const dialog = page.getByRole('dialog', { name: 'Import prüfen' });
  const save = dialog.getByRole('button', { name: 'Als neue Notiz anlegen' });
  await file.setInputFiles(
    htmlFile(
      `<base href="/${marker}"><link rel="stylesheet" href="/${marker}">
    <script>console.log('${marker}')</script><style>body{background:url(/${marker})}</style>
    <img src="/${marker}" onerror="console.log('${marker}')" srcset="https://example.invalid/${marker}">
    <iframe src="/${marker}"></iframe><svg><image href="/${marker}"></image></svg>
    <form><textarea>secret</textarea></form><div hidden>secret</div>
    <p><a href="javascript:alert(1)">Text</a> [[Titel]] https://example.invalid/a</p>
    <p>40<br>- 8<br>= 2</p><pre>[[Titel]]</pre>`,
      marker + '.html',
    ),
  );
  await expect(save).toBeEnabled();
  await expect(dialog.locator('article')).toContainText('[[Titel]] https://example.invalid/a');
  await expect(dialog.locator('article')).not.toContainText('secret');
  await expect(dialog.locator('article :is(button,a,img,li,iframe)')).toHaveCount(0);
  expect(requests.join('')).not.toContain(marker);
  expect(logs.join('')).not.toContain(marker);
  const text = dialog.locator('textarea');
  for (const body of [
    '[[Titel]]',
    '[Tag](diary-day:2027-01-01)',
    '[foo](javascript:alert)',
    'https://example.invalid',
    '![a](diary-image:a)',
    '[id]: https://example.invalid',
    '<img src="/private-marker-444">',
  ]) {
    await text.fill(body);
    await button(page, 'Vorschau aktualisieren').click();
    await expect(save).toBeDisabled();
    await expect(dialog.getByRole('alert')).toBeVisible();
  }
  await text.fill('`[[Titel]]`');
  await button(page, 'Vorschau aktualisieren').click();
  await expect(save).toBeEnabled();
  page.once('dialog', (d) => d.accept());
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.note-sheet')).toHaveCount(0);
  expect(requests.join('')).not.toContain(marker);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href])),
  ).not.toContain(marker);
});

test('HTML mobile multiple recipes, section steps, incomplete recipe and list editing', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await create(page, 'htmlphone');
  await button(page, 'Zu den Notizen').click();
  const file = page.getByLabel('HTML importieren');
  const dialog = page.getByRole('dialog', { name: 'Import prüfen' });
  const save = dialog.getByRole('button', { name: 'Als neue Notiz anlegen' });
  const pick = dialog.getByLabel('Inhalt auswählen');
  await file.setInputFiles(
    htmlFile(
      metadata(
        {
          ...pears,
          recipeInstructions: [
            { '@type': 'HowToSection', name: 'Teig', itemListElement: ['Rühren'] },
          ],
        },
        { ...pears, recipeInstructions: [] },
      ) + '<ul><li>A</li><li>B</li></ul>',
    ),
  );
  await expect(save).toBeDisabled();
  await pick.selectOption('2');
  await expect(dialog).toContainText('Zubereitung fehlt.');
  await pick.selectOption('1');
  await expect(dialog.locator('article h3')).toHaveText('Teig');
  const title = dialog.getByLabel('Titel', { exact: true });
  await title.fill('Einkauf');
  await pick.selectOption('0');
  await expect(title).toHaveValue('Einkauf');
  await expect(dialog.locator('article li')).toHaveText(['A', 'B']);
  await button(page, 'MD bearbeiten').click();
  await dialog.locator('textarea').fill('- A\n- B!');
  await expect(save).toBeDisabled();
  await button(page, 'Vorschau aktualisieren').click();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
  await dialog.screenshot({ path: info.outputPath('html-phone.png') });
  await save.click();
  const editor = page.getByRole('textbox', { name: 'Visueller Text' });
  await expect(editor.locator('li')).toHaveText(['A', 'B!']);
  await expect(editor.locator(':scope > p,.preserved-markdown')).toHaveCount(0);
  await editor.locator('li').last().click();
  await page.keyboard.press('End');
  await page.keyboard.insertText('Z');
  await button(page, 'MD bearbeiten').click();
  await expect(page.getByLabel('Markdown', { exact: true })).toContainText('Z');
  await button(page, 'Visuell').click();
  await expect(editor.locator(':scope > p,.preserved-markdown')).toHaveCount(0);
});

test('HTML limits, broken metadata and table fallback', async ({ page }) => {
  await create(page, 'htmlerrors');
  await button(page, 'Notizen').click();
  const file = page.getByLabel('HTML importieren');
  const dialog = page.getByRole('dialog', { name: 'Import prüfen' });
  for (const data of [
    Buffer.from([255]),
    Buffer.alloc(1024 * 1024 + 1),
    'abc\0',
    '<div>'.repeat(66) + 'text',
    '<script>1</script>',
  ]) {
    await file.setInputFiles(htmlFile(data));
    await expect(dialog.getByRole('alert')).toBeVisible();
    await button(page, 'Abbrechen').click();
  }
  await file.setInputFiles(
    htmlFile(
      '<script type="application/ld+json">{bad}</script><table><tr><td colspan="2">A</td><td>B</td></tr></table>',
    ),
  );
  await expect(dialog).toContainText('Komplexe Tabelle');
  await expect(dialog).toContainText('Metadaten');
  await expect(dialog.locator('article')).toContainText('A · B');
  await button(page, 'Abbrechen').click();

  // Release a pending read only after the next preview has been displayed.
  await page.evaluate(() => {
    const read = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = async function () {
      if (this.name === 'late.html')
        await new Promise<void>((resolve) => {
          window.addEventListener('finish-test-read', () => resolve(), { once: true });
        });
      return read.call(this);
    };
  });
  await file.setInputFiles(htmlFile('<p>Old</p>', 'late.html'));
  await expect(dialog.getByRole('status')).toBeVisible();
  await button(page, 'Abbrechen').click();
  await file.setInputFiles(
    htmlFile('<div>- A</div><div>- B</div><ol><li>X<ul><li>Y</li></ul></li></ol>'),
  );
  await expect(dialog.locator('article p')).toHaveText(['- A', '- B']);
  await page.evaluate(() => window.dispatchEvent(new Event('finish-test-read')));
  await expect(dialog.locator('article ol ul li')).toHaveText('Y');
  await expect(dialog.locator('article')).not.toContainText('Old');
  await button(page, 'Abbrechen').click();
  await page.getByLabel('Markdown importieren').setInputFiles(htmlFile('<h1>Wrong input</h1>'));
  await expect(page.getByRole('alert')).toContainText('Markdown-Datei');
});
