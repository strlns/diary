import { test, expect, type APIRequestContext } from '@playwright/test';

async function start(client: APIRequestContext, username: string) {
  const anonymous = await client.get('/api/session');
  expect(anonymous.headers()['cache-control']).toContain('no-store');
  expect(anonymous.headers()['set-cookie']).toMatch(/HttpOnly; SameSite=Strict/i);
  const old = (await anonymous.json()).csrf;
  const data = { username, password:'local-test-password' };
  expect((await client.post('/api/login',{ data })).status()).toBe(403);
  const login = await client.post('/api/login',{ data,headers:{ 'X-CSRF-Token':old } });
  expect(login.status()).toBe(200);
  const { csrf, user } = await login.json();
  expect(user.username).toBe(username);
  expect(csrf).not.toBe(old);
  expect((await client.get('/api/vault',{headers:{ 'X-CSRF-Token':old }})).status()).toBe(403);
  return { 'X-CSRF-Token':csrf };
}
test('session, CSRF, size, revision, isolation, logout and rate limit', async ({ request, playwright, baseURL }) => {
  for (const path of ['/var/server.sqlite','/.htaccess','/src/Api.php','/bin/user.php']) {
    expect((await request.get(path)).status()).toBe(404);
  }
  const headers = await start(request,'alice');
  expect((await request.get('/api/vault',{headers})).status()).toBe(204);
  const data = Buffer.alloc(4148);
  data.write('DIARY001');
  const put = (body: Buffer, revision='0') => request.put('/api/vault',{data:body,headers:{...headers,'If-Match':revision}});
  expect((await request.put('/api/vault',{headers,data})).status()).toBe(428);
  expect((await put(data.subarray(0,4147))).status()).toBe(400);
  expect((await put(Buffer.alloc(4148))).status()).toBe(400);
  expect((await put(Buffer.alloc(32*1024*1024+1))).status()).toBe(413);
  expect((await put(data)).status()).toBe(200);
  const other = Buffer.from(data);
  other[40] = 4;
  expect((await put(other)).status()).toBe(409);
  await expect((await request.get('/api/vault',{headers})).body()).resolves.toEqual(data);
  const full = Buffer.alloc(52 + 2*4124);
  full.write('DIARY002');
  expect((await put(full,'1')).status()).toBe(200);
  const patch = (body:Buffer, rev='2') => request.patch('/api/vault',{
    data:body,headers:{...headers,'If-Match':rev}
  });
  const delta = Buffer.alloc(56+4128);
  full.copy(delta,0,0,52);
  delta.writeUInt32BE(3,52);
  delta.writeUInt32BE(1,56);
  expect((await patch(delta)).status()).toBe(400); // missing new page
  delta.writeUInt32BE(2,56);
  delta[60] = 123;
  expect((await patch(Buffer.concat([delta,delta.subarray(56)]))).status()).toBe(400);
  expect((await patch(delta)).status()).toBe(200);
  expect((await patch(delta)).status()).toBe(409);
  expect(await (await request.get('/api/vault',{headers})).body()).toEqual(Buffer.concat([full,delta.subarray(60)]));
  const second = await playwright.request.newContext({baseURL});
  const bob = await start(second,'bob');
  expect((await second.get('/api/vault',{headers:bob})).status()).toBe(204);
  await second.dispose();
  expect((await request.post('/api/logout',{headers})).status()).toBe(200);
  expect((await request.get('/api/vault',{headers})).status()).toBe(403);
  const csrf = (await (await request.get('/api/session')).json()).csrf;
  for (let i=0;i<16;i++) {
    const response = await request.post('/api/login',{headers:{'X-CSRF-Token':csrf},data:{username:'absent',password:'incorrect'}});
    expect(response.status()).toBe(i===15 ? 429 : 401);
  }
});
