import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/handle.js';

function fakeDB() {
  const rows = new Map();
  const stmt = (sql) => ({ bind: (...a) => ({
    async all() { return { results: [...rows.entries()].filter(([k]) => k.startsWith(a[0] + '|')).map(([k, v]) => ({ id: k.split('|')[1], data: v })) }; },
    async run() {
      if (sql.startsWith('INSERT')) rows.set(a[0] + '|' + a[1], a[2]);
      else if (sql.startsWith('DELETE')) rows.delete(a[0] + '|' + a[1]);
    },
  }) });
  return { prepare: stmt, async batch(list) { for (const s of list) await s.run(); }, rows };
}
const KEYS = 'eric:aaaaaaaaaaaaaaaa1,sam:bbbbbbbbbbbbbbbb2';
const env = () => ({ DB: fakeDB(), GYMMY_KEYS: KEYS });
const call = (e, method, path, key, body) =>
  handle(new Request('https://x.test' + path, { method, headers: key ? { Authorization: 'Bearer ' + key } : {}, body: body ? JSON.stringify(body) : undefined }), e, 1000);

test('no or wrong key is refused', async () => {
  const e = env();
  assert.equal((await call(e, 'GET', '/sync')).status, 401);
  assert.equal((await call(e, 'GET', '/sync', 'nope')).status, 401);
  assert.equal((await call(e, 'GET', '/sync', 'aaaaaaaaaaaaaaaa')).status, 401); // prefix of a real key
});
test('not configured', async () => {
  const r = await handle(new Request('https://x.test/sync'), { DB: fakeDB(), GYMMY_KEYS: '' });
  assert.equal(r.status, 503);
});
test('short keys are ignored', async () => {
  const r = await handle(new Request('https://x.test/me', { headers: { Authorization: 'Bearer short' } }), { DB: fakeDB(), GYMMY_KEYS: 'eric:short' });
  assert.equal(r.status, 503);
});
test('each person only sees their own rows', async () => {
  const e = env();
  assert.equal((await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { put: { settings: { unit: 'kg' }, t_1: { name: 'Push' } } })).status, 200);
  assert.equal((await call(e, 'POST', '/sync', 'bbbbbbbbbbbbbbbb2', { put: { t_9: { name: 'Legs' } } })).status, 200);
  const a = await (await call(e, 'GET', '/sync', 'aaaaaaaaaaaaaaaa1')).json();
  const b = await (await call(e, 'GET', '/sync', 'bbbbbbbbbbbbbbbb2')).json();
  assert.deepEqual(Object.keys(a.docs).sort(), ['settings', 't_1']);
  assert.deepEqual(Object.keys(b.docs), ['t_9']);
  assert.equal((await (await call(e, 'GET', '/me', 'bbbbbbbbbbbbbbbb2')).json()).name, 'sam');
});
test('update and delete', async () => {
  const e = env();
  await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { put: { t_1: { v: 1 } } });
  await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { put: { t_1: { v: 2 } }, del: [] });
  assert.deepEqual((await (await call(e, 'GET', '/sync', 'aaaaaaaaaaaaaaaa1')).json()).docs.t_1, { v: 2 });
  await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { del: ['t_1'] });
  assert.deepEqual((await (await call(e, 'GET', '/sync', 'aaaaaaaaaaaaaaaa1')).json()).docs, {});
});
test('bad ids and oversize docs are refused', async () => {
  const e = env();
  assert.equal((await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { put: { 'x; DROP': {} } })).status, 400);
  assert.equal((await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { put: { t_1: { big: 'x'.repeat(70000) } } })).status, 400);
  assert.equal((await call(e, 'POST', '/sync', 'aaaaaaaaaaaaaaaa1', { del: ['../x'] })).status, 400);
});
test('preflight works', async () => {
  const r = await handle(new Request('https://x.test/sync', { method: 'OPTIONS' }), env());
  assert.equal(r.status, 204);
  assert.match(r.headers.get('Access-Control-Allow-Headers'), /Authorization/);
});
