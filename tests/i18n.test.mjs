import { test } from 'node:test';
import assert from 'node:assert/strict';
import { de } from '../frontend/de.ts';
import { l, setLanguage } from '../frontend/i18n.ts';
import { dateOptions, daySuggestion, followingDay } from '../frontend/noteDates.ts';
test('English fallback, literal substitutions and matching placeholders', () => {
  assert.equal(l('Diary'), 'Diary');
  setLanguage('de');
  assert.equal(l('Diary'), 'Tagebuch');
  assert.equal(l('Unknown'), 'Unknown');
  assert.equal(l('Edit {name}', { name: '$& {name}' }), '$& {name} bearbeiten');
  const tokens = (s) => s.match(/\{\w+\}/g)?.sort() ?? [];
  for (const [key, text] of Object.entries(de)) assert.deepEqual(tokens(key), tokens(text), key);
  setLanguage('en');
});
test('English shortcuts and stable links across languages', () => {
  const today = new Date(2026, 11, 30, 12);
  assert.deepEqual(daySuggestion('tomorrow', today), {
    label: 'Thu, 31.12.2026',
    apply: '[Thu, 31.12.2026](diary-day:2026-12-31)',
  });
  assert.equal(followingDay('- Thu, 31.12.2026: Plan', today), 'Fri, 01.01.2027: ');
  assert.equal(followingDay('- Do, 31.12.2026: Plan', today), 'Fr, 01.01.2027: ');
  assert.equal(dateOptions('Friday', '', today)[1], 'Friday, 01.01.2027');
});
