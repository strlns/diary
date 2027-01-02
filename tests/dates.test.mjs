import { setLanguage } from '../frontend/i18n.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { followingDay, relativeDates } from '../frontend/noteDates.ts';

setLanguage('de');
test('Local dates in lists preserve the format across calendar boundaries', () => {
  const today = new Date(2026, 11, 19, 12);
  assert.equal(followingDay('- Mi, 23.12.: Suppe', today), 'Do, 24.12.: ');
  assert.equal(followingDay('  3. 31.12.2026: Silvester'), '01.01.2027: ');
  assert.equal(followingDay('- [x] Mi, 28.02.2024 Test'), 'Do, 29.02.2024 ');
  assert.equal(followingDay('- 28.02.2025 Test'), '01.03.2025 ');
  assert.equal(followingDay('- Do, 28.02.2024 Test'), undefined);
  assert.equal(followingDay('- 31.04.: Ungültig'), undefined);
  assert.equal(followingDay('31.12.2026: Text'), undefined);
  assert.equal(relativeDates(new Date(2024, 2, 30, 23))[2].date, 'Mo, 01.04.2024');
  assert.equal(relativeDates(new Date(2024, 9, 27, 0))[1].date, 'Mo, 28.10.2024');
});

test('Date choices use local days, next weekdays and valid German dates', async () => {
  const { dateChoices } = await import('../frontend/noteDates.ts');
  const today = new Date(2024, 11, 30, 23);
  const date = (term) => dateChoices(term, today)[0]?.date;
  assert.equal(dateChoices('montag', new Date(2025, 0, 3, 12))[0].date, 'Mo, 06.01.2025');
  assert.equal(date('montag'), 'Mo, 06.01.2025');
  assert.equal(date('Di'), 'Di, 31.12.2024');
  assert.equal(date('d+2'), undefined);
  assert.equal(date('d-1'), undefined);
  assert.equal(date('+3'), undefined);
  assert.equal(date('-2'), undefined);
  assert.equal(date('29.2.'), 'Do, 29.02.2024');
  assert.equal(date('29.2.2025'), undefined);
  assert.equal(date('24.12.2026'), 'Do, 24.12.2026');
  assert.equal(date('24.122026'), undefined);
});

test('Contextual dates respect weekdays, nearby years and leap days', async () => {
  const { completeDate, dateRange } = await import('../frontend/noteDates.ts');
  const today = new Date(2026, 11, 15, 12);
  assert.equal(completeDate('Mo, 21.', '', today), 'Mo, 21.12.2026');
  assert.equal(completeDate('Mo, 21.12.20', '', today), 'Mo, 21.12.2026');
  assert.equal(completeDate('21.', '', today), undefined);
  assert.equal(completeDate('01.', '31.12.2031', today), '01.01.2032');
  assert.equal(completeDate('29.', '28.02.2024', today), '29.02.2024');
  assert.equal(completeDate('29.', '28.02.2025', today), undefined);
  assert.equal(completeDate('Mo, 31.04.', '', today), undefined);
  assert.deepEqual(dateRange('2024-03-30', '2024-04-01'), [
    'Sa, 30.03.2024',
    'So, 31.03.2024',
    'Mo, 01.04.2024',
  ]);
  assert.throws(() => dateRange('2024-02-30', '2024-03-01'));
  assert.throws(() => dateRange('2024-02-29', '2024-02-28'));
  assert.throws(() => dateRange('2024-01-01', '2025-01-01'));
});

test('Plain weekdays follow the plan and keep the typed prefix', async () => {
  const { completeDate, dateFragment, dateOptions } = await import('../frontend/noteDates.ts');
  const friday = new Date(2025, 0, 3, 12);
  assert.deepEqual(dateOptions('Sonntag', '', friday), [
    'Sonntag, 29.12.2024',
    'Sonntag, 05.01.2025',
  ]);
  assert.deepEqual(dateOptions('Freitag', '', friday), [
    'Freitag, 27.12.2024',
    'Freitag, 10.01.2025',
  ]);
  const plan = 'Montag, 21.12.2026: [Salatrezept](diary-note:example)';
  for (const prefix of [
    'Dienstag',
    'Dienstag,',
    'Dienstag, ',
    'Dienstag, 2',
    'Dienstag, 22',
    'Dienstag, 22.',
    'Dienstag, 22.12.20',
  ]) {
    assert.equal(dateFragment.exec('- ' + prefix)?.[1], prefix);
    assert.equal(completeDate(prefix, plan, friday), 'Dienstag, 22.12.2026');
  }
  assert.equal(completeDate('Di, ', plan, friday), 'Di, 22.12.2026');
  assert.equal(completeDate('Montag', '', friday), 'Montag, 06.01.2025');
  assert.equal(completeDate('Montag', '', new Date(2025, 0, 6)), 'Montag, 13.01.2025');
  assert.equal(completeDate('Freitag', 'Donnerstag, 31.12.2026', friday), 'Freitag, 01.01.2027');
  assert.equal(followingDay('- ' + plan, friday), 'Dienstag, 22.12.2026: ');
  for (const text of ['so', '@Montag', 'Ostermontag', 'Montags', 'Dienstag geht'])
    assert.equal(dateFragment.exec(text), null);
});

test('Weekly patterns, date formats and calendar offsets', async () => {
  const { listSuggestion, readDate, offsetDays, daysBetween } =
    await import('../frontend/noteDates.ts');
  const next = (...lines) => listSuggestion(lines.reverse().map((v) => '- ' + v))?.text;
  assert.equal(next('MO', 'MI', 'FR'), 'MO ');
  assert.equal(next('MO', 'MI', 'FR', 'MO'), 'MI ');
  assert.equal(next('Di', 'Do', 'Di', 'Do'), 'Di ');
  assert.equal(next('MI', 'FR'), undefined);
  assert.equal(next('Mo, 21.12.2026', 'Mi, 23.12.2026', 'Fr, 25.12.2026'), 'Mo, 28.12.2026 ');
  assert.equal(next('MI 30.12.2026: Plan'), 'DO 31.12.2026: ');
  assert.equal(next('2024-02-28'), '2024-02-29 ');
  assert.equal(next('1.3.2025'), '2.3.2025 ');
  assert.equal(next('2024-02-30'), undefined);
  const a = readDate('Sonntag, 29.03.2026');
  assert.equal(a.format(offsetDays(a.date, 1)), 'Montag, 30.03.2026');
  assert.equal(daysBetween(a.date, offsetDays(a.date, 7)), 7);
});

test('Calendar links resolve shortcuts once and keep absolute local days', async () => {
  const { calendarDate, daySuggestion, dateRange } = await import('../frontend/noteDates.ts');
  const today = new Date(2027, 0, 1, 0, 10);
  assert.equal(daySuggestion('gestern', today).apply, '[Do, 31.12.2026](diary-day:2026-12-31)');
  assert.equal(daySuggestion('21.12.', today).apply, '[Di, 21.12.2027](diary-day:2027-12-21)');
  assert.equal(daySuggestion('2024-02-29', today).label, 'Do, 29.02.2024');
  assert.equal(daySuggestion('gest', today), undefined);
  assert.equal(daySuggestion('29.02.', today), undefined);
  for (const invalid of [
    'gestern',
    '21.12.',
    '2026-02-29',
    '2026-04-31',
    '2026-12-01?x',
    '0999-12-31',
  ]) {
    assert.equal(calendarDate(invalid), undefined);
  }
  assert.deepEqual(dateRange('2024-03-31', '2024-04-01', true), [
    '[So, 31.03.2024](diary-day:2024-03-31)',
    '[Mo, 01.04.2024](diary-day:2024-04-01)',
  ]);
});

test('numeric dates require two dots and respect sibling formatting', async () => {
  const { dateOptions } = await import('../frontend/noteDates.ts');
  const today = new Date(2026, 11, 1);
  const choices = (text, previous = '') => dateOptions(text, previous, today);
  assert.deepEqual(choices('1.1', '31.12.2026'), []);
  assert.deepEqual(choices('31.02.'), []);
  assert.deepEqual(choices('24.12.'), ['24.12.2026', 'Donnerstag, 24.12.2026']);
  assert.deepEqual(choices('24.12.', 'Mi, 23.12.'), ['Do, 24.12.']);
  assert.deepEqual(choices('24.12.', '23.12.'), []);
  assert.deepEqual(choices('01.01.', '31.12.2031'), ['01.01.2032']);
});

test('Selected dates and linked continuations retain their calendar day', async () => {
  const { selectedDay, readDate, suggestedLink, listSuggestion } =
    await import('../frontend/noteDates.ts');
  const today = new Date(2026, 0, 1);
  assert.equal(selectedDay(' 29.02.2024 ', today), '2024-02-29');
  assert.equal(selectedDay('Do, 29.02.2024', today), '2024-02-29');
  assert.equal(selectedDay('2024-02-29', today), '2024-02-29');
  assert.equal(selectedDay('12.12.', today), '2026-12-12');
  assert.equal(selectedDay('31.02.2024', today), undefined);
  assert.equal(selectedDay('29.02.2024 Termin', today), undefined);
  const last = '[31.12.](diary-day:2031-12-31)';
  assert.equal(suggestedLink('01.01.', last, today), '[01.01.](diary-day:2032-01-01)');
  assert.equal(readDate(last, today).date.getFullYear(), 2031);
  assert.equal(listSuggestion(['- ' + last + ': Test'], today).text, '01.01.: ');
});

test('ISO weeks and ordinal days include leap days and ignore daylight saving time', async () => {
  const { calendarWeek, ordinal } = await import('../frontend/calendarDates.ts');
  assert.equal(ordinal('2024-01-01'), 1);
  assert.equal(ordinal('2024-02-29'), 60);
  assert.equal(ordinal('2024-07-01'), 183);
  assert.equal(ordinal('2024-12-31'), 366);
  assert.equal(ordinal('2026-12-31'), 365);
  assert.equal(calendarWeek('2024-12-30'), 1);
  assert.equal(calendarWeek('2027-01-01'), 53);
  assert.equal(calendarWeek('2027-01-04'), 1);
});
