import { test } from 'node:test';
import assert from 'node:assert/strict';
import { followingDay, relativeDates } from '../frontend/noteDates.ts';

test('Local dates in lists preserve the format across calendar boundaries', () => {
  const today = new Date(2026, 11, 19, 12);
  assert.equal(followingDay('- Mi, 23.12.: Suppe',today), 'Do, 24.12.: ');
  assert.equal(followingDay('  3. 31.12.2026: Silvester'), '01.01.2027: ');
  assert.equal(followingDay('- [x] Mi, 28.02.2024 Test'), 'Do, 29.02.2024 ');
  assert.equal(followingDay('- 28.02.2025 Test'), '01.03.2025 ');
  assert.equal(followingDay('- Do, 28.02.2024 Test'), undefined);
  assert.equal(followingDay('- 31.04.: Ungültig'), undefined);
  assert.equal(followingDay('31.12.2026: Text'), undefined);
  assert.equal(relativeDates(new Date(2024,2,30,23))[2].date, 'Mo, 01.04.2024');
  assert.equal(relativeDates(new Date(2024,9,27,0))[1].date, 'Mo, 28.10.2024');
});
