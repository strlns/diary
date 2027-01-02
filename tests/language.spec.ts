import { test, expect } from '@playwright/test';

test('English by default, German in profile without losing editor state', async ({ page }) => {
  await page.goto('/');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('combobox', { name: 'Language', exact: true })).toHaveValue('en');
  await page.getByLabel('Username').fill('languages');
  const password = page.getByLabel('Login password', { exact: true });
  // Keep the shared PHP rate-limit counter untouched for zz-api.spec.ts.
  await page.route(
    '**/api/login',
    (route) =>
      route.fulfill({ status: 401, json: { error: 'Benutzername oder Passwort stimmt nicht.' } }),
    { times: 1 },
  );
  await password.fill('incorrect');
  await button('Sign in').click();
  await expect(page.getByRole('alert')).toHaveText('Incorrect username or password.');
  await password.fill('local-test-password');
  await button('Sign in').click();
  await page.locator('#password').fill('temporary-vault-password');
  await page.locator('#confirm').fill('temporary-vault-password');
  await button('Create vault').click();
  await expect(page.getByRole('status')).toHaveText('Synced');
  await button('Edit Markdown').click();
  await page.getByLabel('Daily notes', { exact: true }).fill('Heute · Today');
  const url = page.url();
  await button('Profile and colors').click();
  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('de');
  await button('Abbrechen').click();
  await expect(page.getByLabel('Tagesnotizen', { exact: true })).toHaveValue('Heute · Today');
  await expect(page.getByRole('status')).toHaveText('Synchronisiert');
  await expect(page).toHaveURL(url);
  await page.reload();
  await expect(button('Entsperren')).toBeVisible();
  await page.getByRole('combobox', { name: 'Sprache', exact: true }).selectOption('en');
  await expect(button('Unlock')).toBeVisible();
  await page.locator('#password').fill('temporary-vault-password');
  await button('Unlock').click();
  await button('Notes').click();
  await page.getByLabel('Import HTML').setInputFiles({
    name: 'fruit.htm',
    mimeType: 'text/html',
    buffer: Buffer.from(
      '<script type="application/ld+json">{"@type":"Recipe","name":"Fruit","recipeIngredient":["1 apple"],"recipeInstructions":"Slice."}</script>',
    ),
  });
  const review = page.getByRole('dialog', { name: 'Review import' });
  await expect(review.locator('article h2')).toHaveText(['Ingredients', 'Instructions']);
  await review.getByRole('button', { name: 'Cancel' }).click();
});
test.describe('first visit', () => {
  test.use({ locale: 'fr-FR', viewport: { width: 360, height: 740 } });
  test('compact choice remembers explicit English and preserves input', async ({ page }) => {
    await page.goto('/');
    const choice = page.getByRole('combobox', { name: 'Choose language' });
    await expect(choice).toBeVisible();
    expect(
      await choice.evaluate((el) => parseFloat(getComputedStyle(el).paddingRight)),
    ).toBeGreaterThanOrEqual(32);
    await page.getByLabel('Username').fill('keep');
    await page.getByLabel('Login password', { exact: true }).fill('retained');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
    await page.getByRole('combobox', { name: 'Choose language', exact: true }).selectOption('de');
    await expect(page.getByLabel('Login-Passwort', { exact: true })).toHaveValue('retained');
    await expect(page.getByLabel('Benutzername')).toHaveValue('keep');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.getByRole('combobox', { name: 'Sprache', exact: true }).selectOption('en');
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'Language', exact: true })).toHaveValue('en');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  });
});
