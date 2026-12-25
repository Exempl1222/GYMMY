import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/handle.js';

function fakeDB() {
  const sugs = new Map();
  const rows = new Map(), users = new Map(); // users: name -> key_hash
  const stmt = (sql) => { const bound = (...a) => ({
    async all() { return { results: [...rows.entries()].filter(([k]) => k.startsWith(a[0] + '|')).map(([k, v]) => ({ id: k.split('|')[1], data: v })) }; },
    async first() {
      if (sql.includes('FROM suggestions')) return { n: [...sugs.keys()].filter((k) => k.startsWith(a[0] + '|')).length };
      if (sql.includes('COUNT(*)')) return { n: users.size };
      if (sql.includes('FROM users')) { const e = [...users.entries()].find(([, h]) => h === a[0]); return e ? { name: e[0] } : null; }
      return null;
    },
    async run() {
      if (sql.startsWith('INSERT INTO docs')) rows.set(a[0] + '|' + a[1], a[2]);
      else if (sql.startsWith('INSERT OR IGNORE INTO suggestions')) { const k = a[0] + '|' + a[1]; if (!sugs.has(k)) sugs.set(k, a.slice(2)); }
      else if (sql.startsWith('DELETE')) rows.delete(a[0] + '|' + a[1]);
      else if (sql.startsWith('INSERT INTO users')) { if (users.has(a[0])) throw new Error('UNIQUE'); users.set(a[0], a[1]); }
    },
  }); return { bind: bound, first: () => bound().first(), all: () => bound().all(), run: () => bound().run() }; };
  return { prepare: stmt, async batch(list) { for (const s of list) await s.run(); }, rows, users, sugs };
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

const reg = (e, body) => handle(new Request('https://x.test/register', { method: 'POST', body: JSON.stringify(body) }), e, 1000);
const INVITE = 'open-sesame-123';
const envI = () => ({ DB: fakeDB(), GYMMY_KEYS: KEYS, GYMMY_INVITE: INVITE });
const NEWKEY = 'cccccccccccccccccccccccccccccccc';

test('signup is closed without an invite code on the server', async () => {
  assert.equal((await reg(env(), { name: 'jess', key: NEWKEY, invite: 'x' })).status, 403);
  const e = { DB: fakeDB(), GYMMY_KEYS: KEYS, GYMMY_INVITE: 'short' }; // too short to count
  assert.equal((await reg(e, { name: 'jess', key: NEWKEY, invite: 'short' })).status, 403);
});
test('wrong invite is refused', async () => {
  const e = envI();
  const r = await reg(e, { name: 'jess', key: NEWKEY, invite: 'nope' });
  assert.equal(r.status, 403);
  assert.equal((await r.json()).error, 'bad_invite');
  assert.equal(e.DB.users.size, 0);
});
test('a new person can sign up, then save and read their own data', async () => {
  const e = envI();
  const r = await reg(e, { name: ' Jess ', key: NEWKEY, invite: INVITE });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).name, 'jess');
  assert.notEqual([...e.DB.users.values()][0], NEWKEY); // only a hash is stored
  assert.equal((await (await call(e, 'GET', '/me', NEWKEY)).json()).name, 'jess');
  await call(e, 'POST', '/sync', NEWKEY, { put: { t_1: { name: 'Mine' } } });
  assert.deepEqual(Object.keys((await (await call(e, 'GET', '/sync', NEWKEY)).json()).docs), ['t_1']);
  assert.deepEqual((await (await call(e, 'GET', '/sync', 'aaaaaaaaaaaaaaaa1')).json()).docs, {}); // eric sees none of it
  assert.equal((await call(e, 'GET', '/sync', 'cccccccccccccccccccccccccccccccd')).status, 401);
});
test('names are unique, including the owner-set ones', async () => {
  const e = envI();
  assert.equal((await reg(e, { name: 'eric', key: NEWKEY, invite: INVITE })).status, 409);
  assert.equal((await reg(e, { name: 'jess', key: NEWKEY, invite: INVITE })).status, 200);
  assert.equal((await reg(e, { name: 'JESS', key: 'dddddddddddddddddddddddd', invite: INVITE })).status, 409);
});
test('bad names and weak keys are refused', async () => {
  const e = envI();
  assert.equal((await reg(e, { name: 'a', key: NEWKEY, invite: INVITE })).status, 400);
  assert.equal((await reg(e, { name: 'bad name!', key: NEWKEY, invite: INVITE })).status, 400);
  assert.equal((await reg(e, { name: 'jess', key: 'short', invite: INVITE })).status, 400);
});
test('signup stops at the user cap', async () => {
  const e = envI();
  for (let i = 0; i < 20; i++) e.DB.users.set('u' + i, 'h' + i);
  assert.equal((await reg(e, { name: 'jess', key: NEWKEY, invite: INVITE })).status, 403);
});

test('suggestions: stored once under the sender, refused without a key, when bad, or past the cap', async () => {
  const e = env(), k = 'aaaaaaaaaaaaaaaa1', s = { id: 's1', kind: 'exercise', text: ' Zercher squat ' };
  assert.equal((await call(e, 'POST', '/suggest', null, s)).status, 401);
  assert.equal((await call(e, 'POST', '/suggest', k, s)).status, 200);
  assert.equal((await call(e, 'POST', '/suggest', k, s)).status, 200); // a retry
  assert.deepEqual([...e.DB.sugs], [['eric|s1', ['exercise', 'Zercher squat', 1000]]]);
  for (const bad of [{ ...s, text: ' ' }, { ...s, text: 'x'.repeat(501) }, { ...s, kind: 'spam' }, { ...s, id: '../x' }, null, 7])
    assert.equal((await handle(new Request('https://x.test/suggest', { method: 'POST', headers: { Authorization: 'Bearer ' + k }, body: JSON.stringify(bad) }), e, 1000)).status, 400);
  assert.deepEqual((await (await call(e, 'GET', '/sync', k)).json()).docs, {}); // never mixed into workout data
  for (let i = 0; i < 200; i++) e.DB.sugs.set('eric|x' + i, []);
  assert.equal((await call(e, 'POST', '/suggest', k, { ...s, id: 's2' })).status, 403);
  assert.equal((await call(e, 'POST', '/suggest', 'bbbbbbbbbbbbbbbb2', s)).status, 200);
});
