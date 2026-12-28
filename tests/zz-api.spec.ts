import { createHash } from 'node:crypto';
import { test, expect, type APIRequestContext } from '@playwright/test';

async function start(client: APIRequestContext, username: string) {
  const anonymous = await client.get('/api/session');
  expect(anonymous.headers()['cache-control']).toContain('no-store');
  expect(anonymous.headers()['set-cookie']).toMatch(/^diary_login=.*HttpOnly; SameSite=Strict/i);
  const old = (await anonymous.json()).csrf;
  expect(
    (await client.post('/api/upload-limit', { headers: { 'X-CSRF-Token': old } })).status(),
  ).toBe(401);
  const data = { username, password: 'local-test-password' };
  expect((await client.post('/api/login', { data })).status()).toBe(403);
  const login = await client.post('/api/login', { data, headers: { 'X-CSRF-Token': old } });
  expect(login.status()).toBe(200);
  expect(login.headers()['set-cookie']).toMatch(/^diary_session=/);
  const { csrf, user } = await login.json();
  expect(user.username).toBe(username);
  expect(csrf).not.toBe(old);
  expect((await client.get('/api/vault', { headers: { 'X-CSRF-Token': old } })).status()).toBe(403);
  return { 'X-CSRF-Token': csrf };
}
test('session, CSRF, size, revision, isolation, logout and rate limit', async ({
  request,
  playwright,
  baseURL,
}) => {
  for (const path of [
    '/var/server.sqlite',
    '/.htaccess',
    '/src/Kernel.php',
    '/src/Controller/ApiController.php',
    '/bin/console',
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  const anonymousVault = await request.get('/api/vault');
  expect(anonymousVault.status()).toBe(403);
  expect(anonymousVault.headers()['set-cookie']).toBeUndefined();
  const headers = await start(request, 'alice');
  const replacement = { old: 'local-test-password', next: 'new-account-password' };
  expect((await request.post('/api/password', { data: replacement })).status()).toBe(403);
  expect(
    (
      await request.post('/api/password', { headers, data: { ...replacement, next: 'short' } })
    ).status(),
  ).toBe(400);
  expect((await request.post('/api/upload-limit')).status()).toBe(403);
  expect((await request.post('/api/upload-limit', { headers })).status()).toBe(204);
  expect((await request.get('/api/vault', { headers })).status()).toBe(204);
  const data = Buffer.alloc(52 + 4124);
  data.write('DIARY002');
  const put = (body: Buffer, revision = '0') =>
    request.put('/api/vault', {
      data: body,
      headers: { ...headers, 'If-Match': revision, 'X-Diary-Images': 'unchanged' },
    });
  expect(
    (
      await request.put('/api/vault', {
        headers: { ...headers, 'X-Diary-Images': 'unchanged' },
        data,
      })
    ).status(),
  ).toBe(428);
  expect(
    (await request.put('/api/vault', { headers: { ...headers, 'If-Match': '0' }, data })).status(),
  ).toBe(428);
  expect((await request.post('/api/image-changes', { data: [] })).status()).toBe(403);
  expect(
    (
      await request.post('/api/image-changes', { headers, data: [['../other', '0'.repeat(64)]] })
    ).status(),
  ).toBe(400);
  const legacy = Buffer.alloc(4148);
  legacy.write('DIARY001');
  expect((await put(legacy)).status()).toBe(400);
  expect((await put(data.subarray(0, 4147))).status()).toBe(400);
  expect((await put(Buffer.alloc(4148))).status()).toBe(400);
  expect((await put(Buffer.alloc(33 * 1024 * 1024 + 1))).status()).toBe(413);
  expect((await put(data)).status()).toBe(200);
  const other = Buffer.from(data);
  other[40] = 4;
  expect((await put(other)).status()).toBe(409);
  await expect((await request.get('/api/vault', { headers })).body()).resolves.toEqual(data);
  const full = Buffer.alloc(52 + 2 * 4124);
  full.write('DIARY002');
  expect((await put(full, '1')).status()).toBe(200);
  const patch = (body: Buffer, rev = '2') =>
    request.patch('/api/vault', {
      data: body,
      headers: { ...headers, 'If-Match': rev, 'X-Diary-Images': 'unchanged' },
    });
  const delta = Buffer.alloc(56 + 4128);
  full.copy(delta, 0, 0, 52);
  delta.writeUInt32BE(3, 52);
  delta.writeUInt32BE(1, 56);
  expect((await patch(delta)).status()).toBe(400); // missing new page
  delta.writeUInt32BE(2, 56);
  delta[60] = 123;
  expect((await patch(Buffer.concat([delta, delta.subarray(56)]))).status()).toBe(400);
  expect((await patch(delta)).status()).toBe(200);
  expect((await patch(delta)).status()).toBe(409);
  expect(await (await request.get('/api/vault', { headers })).body()).toEqual(
    Buffer.concat([full, delta.subarray(60)]),
  );
  // Exercise both upload methods above the former 32 MiB request limit.
  const large = Buffer.alloc(52 + 8192 * 4124);
  large.write('DIARY002');
  expect((await put(Buffer.concat([large, Buffer.alloc(4124)]), '3')).status()).toBe(400);
  const oversized = Buffer.alloc(56);
  large.copy(oversized, 0, 0, 52);
  oversized.writeUInt32BE(8193, 52);
  expect((await patch(oversized, '3')).status()).toBe(400);
  expect((await put(large, '3')).status()).toBe(200);
  const changes = Buffer.alloc(56 + 8183 * 4128);
  large.copy(changes, 0, 0, 52);
  changes.writeUInt32BE(8192, 52);
  for (let i = 0; i < 8183; i++) {
    changes.writeUInt32BE(i + 9, 56 + i * 4128);
    changes[56 + (i + 1) * 4128 - 1] = 123;
    large[52 + (i + 10) * 4124 - 1] = 123;
  }
  expect((await patch(changes, '4')).status()).toBe(200);
  const result = await request.get('/api/vault', { headers });
  expect((await result.body()).equals(large)).toBe(true);
  const second = await playwright.request.newContext({ baseURL });
  const bob = await start(second, 'bob');
  expect((await second.get('/api/vault', { headers: bob })).status()).toBe(204);
  const path = '/api/attachments/' + crypto.randomUUID();
  const cipher = Buffer.alloc(100);
  cipher.write('DIMG0001');
  expect((await request.put(path, { data: cipher })).status()).toBe(403);
  expect((await request.put(path, { headers, data: Buffer.alloc(100) })).status()).toBe(400);
  expect((await request.put(path, { headers, data: Buffer.alloc(4194305) })).status()).toBe(413);
  expect((await request.put(path, { headers, data: cipher })).status()).toBe(428);
  const imageHeaders = { ...headers, 'X-Diary-Images': 'v2' };
  for (let i = 0; i < 2; i++)
    expect((await request.put(path, { headers: imageHeaders, data: cipher })).status()).toBe(204);
  expect(
    (await request.put(path, { headers: imageHeaders, data: cipher.subarray(0, 99) })).status(),
  ).toBe(409);
  expect((await request.get(path)).status()).toBe(403);
  expect((await second.get(path, { headers: bob })).status()).toBe(404);
  expect((await (await request.get(path, { headers })).body()).equals(cipher)).toBe(true);
  const refs = [
    ['add', path.split('/').at(-1)!, createHash('sha256').update(cipher).digest('hex')],
  ];
  const stage = async (list: string[][]) =>
    (await (await request.post('/api/image-changes', { headers, data: list })).json()).digest;
  const commit = (digest: string, rev = '5') =>
    request.put('/api/vault', {
      data,
      headers: { ...headers, 'If-Match': rev, 'X-Diary-Images': digest },
    });
  const digest = await stage(refs);
  expect(digest).toBe(createHash('sha256').update(JSON.stringify(refs)).digest('hex'));
  expect((await commit(digest, '4')).status()).toBe(409);
  const wrong = await stage([['add', refs[0][1], '0'.repeat(64)]]);
  expect((await commit(digest)).status()).toBe(422);
  expect((await commit(wrong)).status()).toBe(422);
  expect(
    (
      await second.put('/api/vault', {
        data,
        headers: { ...bob, 'If-Match': '0', 'X-Diary-Images': digest },
      })
    ).status(),
  ).toBe(422);
  expect((await commit(await stage(refs))).status()).toBe(200);
  expect(
    (await request.get('/api/vault', { headers })).headers()['x-diary-images'],
  ).toBeUndefined();
  await second.dispose();
  const parallel = await playwright.request.newContext({ baseURL });
  const parallelHeaders = await start(parallel, 'alice');
  expect((await parallel.get('/api/vault', { headers: parallelHeaders })).status()).toBe(200);
  const oldState = await request.storageState();
  const before = oldState.cookies.find((cookie) => cookie.name === 'diary_session')?.value;
  expect(before).toBeTruthy();
  const changed = await request.post('/api/password', { headers, data: replacement });
  expect(changed.status()).toBe(200);
  const after = (await request.storageState()).cookies.find(
    (cookie) => cookie.name === 'diary_session',
  )?.value;
  expect(after).toBeTruthy();
  expect(after).not.toBe(before);
  const previous = await playwright.request.newContext({ baseURL, storageState: oldState });
  for (const [client, token] of [
    [previous, headers],
    [parallel, parallelHeaders],
  ] as const) {
    expect((await client.get('/api/vault', { headers: token })).status()).toBe(403);
    expect((await (await client.get('/api/session')).json()).user).toBeNull();
    await client.dispose();
  }
  expect((await request.get('/api/vault', { headers })).status()).toBe(200);
  expect((await request.post('/api/logout', { headers })).status()).toBe(200);
  expect((await request.get('/api/vault', { headers })).status()).toBe(403);
  const csrf = (await (await request.get('/api/session')).json()).csrf;
  for (let i = 0; i < 16; i++) {
    const response = await request.post('/api/login', {
      headers: { 'X-CSRF-Token': csrf },
      data: { username: 'absent', password: 'incorrect' },
    });
    expect(response.status()).toBe(i === 15 ? 429 : 401);
    expect(response.headers()['set-cookie']).toBeUndefined();
  }
});
