import { seal } from './legacy.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { derive, unseal, checkContainer } from '../frontend/crypto.ts';

test('DIARY001, fresh nonces, authenticated envelope and wrong password', async () => {
  const plain = crypto.getRandomValues(new Uint8Array(4096));
  const secret = await derive('test password');
  const bytes = await seal(secret, plain);
  assert.notDeepEqual(bytes, await seal(secret, plain));
  assert.deepEqual((await unseal(bytes, 'test password')).plain, plain);
  assert.equal(secret.key.extractable, false);
  await assert.rejects(unseal(bytes, 'another password'));
  for (const index of [0, 8, 24, 36, bytes.length - 1]) {
    const changed = bytes.slice();
    changed[index] ^= 1;
    await assert.rejects(unseal(changed, 'test password'));
  }
  assert.throws(() => checkContainer(bytes.slice(0, -1)));
});

import { sealPages, patch } from '../frontend/pages.ts';
test('DIARY002 rejects reordered, replayed, truncated and altered records', async () => {
  const password = 'test pages';
  const secret = await derive(password);
  const plain = crypto.getRandomValues(new Uint8Array(4096 * 3));
  const bytes = await sealPages(secret, plain);
  const changed = plain.slice();
  changed[13] ^= 1;
  const next = await sealPages(secret, changed, { plain, bytes });
  assert.deepEqual((await unseal(next, password)).plain, changed);
  const body = patch(bytes, next);
  assert.equal(body.length, 56 + 4128);
  assert.equal(patch(undefined, next), undefined);
  const replay = next.slice();
  replay.set(bytes.subarray(52, 52 + 4124), 52);
  await assert.rejects(unseal(replay, password));
  const swapped = next.slice();
  swapped.set(next.subarray(52 + 4124, 52 + 8248), 52);
  swapped.set(next.subarray(52, 52 + 4124), 52 + 4124);
  await assert.rejects(unseal(swapped, password));
  await assert.rejects(unseal(next.slice(0, -4124), password));
  const altered = next.slice();
  altered[222] ^= 1;
  await assert.rejects(unseal(altered, password));
});

test('DIARY002 stays patchable through 8192 pages and rejects excess pages', async () => {
  const secret = await derive('limits');
  const storage = new Uint8Array(8193 * 4096);
  await assert.rejects(sealPages(secret, storage));
  const oversized = new Uint8Array(52 + 8193 * 4124);
  oversized.set(new TextEncoder().encode('DIARY002'));
  assert.throws(() => checkContainer(oversized));
  let previous;
  for (const pages of [8136, 8137, 8191, 8192]) {
    const plain = storage.slice(0, pages * 4096);
    const bytes = await sealPages(secret, plain, previous);
    checkContainer(bytes);
    previous = { plain, bytes };
    const changed = plain.slice();
    changed[changed.length - 1] = 1;
    const delta = patch(bytes, await sealPages(secret, changed, previous));
    assert.equal(delta.length, 4184);
    assert.equal(new DataView(delta.buffer).getUint32(56), pages - 1);
  }
});
