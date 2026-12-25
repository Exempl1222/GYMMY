import test from 'node:test';
import assert from 'node:assert/strict';
import { encrypt, validSub, vapidHeader, vapidKey } from '../src/push.js';
import { RestTimer } from '../src/rest.js';
import { handle } from '../src/handle.js';

// The worked example in RFC 8291, section 5 and appendix A
const RFC = {
  keys: { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' },
  d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw', pub: 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',
  salt: 'DGv6ra1nlYgDCS1FRnbzlw',
  body: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
};
const sub = { endpoint: 'https://web.push.apple.com/abc', keys: RFC.keys };

function fakeDB() {
  const m = new Map();
  return { prepare: (sql) => ({ bind: (...a) => ({ first: async () => (m.has(a[0]) ? { value: m.get(a[0]) } : null), run: async () => { if (!m.has(a[0])) m.set(a[0], a[1]); } }) }) };
}
function clock(env) {
  const m = new Map(), db = { at: null, get: async (k) => m.get(k), put: async (k, v) => { m.set(k, v); }, delete: async (k) => m.delete(k), setAlarm: async (t) => { db.at = t; }, deleteAlarm: async () => { db.at = null; } };
  const t = new RestTimer({ storage: db }, env);
  return { t, db, m, tell: async (o) => (await t.fetch(new Request('https://rest/', { method: 'POST', body: JSON.stringify({ sub, label: 'Next: Squat', contact: 'https://x.test', ...o }) }))).json() };
}
async function withPush(status, fn) {
  const real = globalThis.fetch, sent = [];
  globalThis.fetch = async (url, o) => { sent.push({ url, ...o }); return new Response('', { status }); };
  try { await fn(sent); } finally { globalThis.fetch = real; }
}

test('encryption matches the RFC 8291 example', async () => {
  const raw = Buffer.from(RFC.pub, 'base64url'), jwk = { kty: 'EC', crv: 'P-256', d: RFC.d, x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') };
  const EC = { name: 'ECDH', namedCurve: 'P-256' };
  const pair = { privateKey: await crypto.subtle.importKey('jwk', jwk, EC, true, ['deriveBits']), publicKey: await crypto.subtle.importKey('raw', raw, EC, true, []) };
  const out = await encrypt('When I grow up, I want to be a watermelon', RFC.keys, { pair, salt: new Uint8Array(Buffer.from(RFC.salt, 'base64url')) });
  assert.equal(Buffer.from(out).toString('base64url'), RFC.body);
});
test('the signature checks out and names the push service', async () => {
  const db = fakeDB(), key = await vapidKey(db);
  assert.deepEqual(await vapidKey(db), key); // same key next time
  const [, t, k] = /^vapid t=(.+), k=(.+)$/.exec(await vapidHeader(sub.endpoint, key, 'https://x.test', 1000000));
  const [h, p, s] = t.split('.'), claims = JSON.parse(Buffer.from(p, 'base64url'));
  assert.deepEqual(claims, { aud: 'https://web.push.apple.com', exp: 1000 + 43200, sub: 'https://x.test' });
  const pub = await crypto.subtle.importKey('raw', Buffer.from(k, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, Buffer.from(s, 'base64url'), Buffer.from(h + '.' + p)));
});
test('only real push services are accepted', () => {
  assert.ok(validSub(sub));
  for (const e of ['https://evil.test/x', 'https://push.apple.com.evil.test/x', 'https://evilpush.apple.com/x', 'http://web.push.apple.com/x', 'https://web.push.apple.com:8443/x', 'https://a@evil.test/push.apple.com']) assert.ok(!validSub({ ...sub, endpoint: e }), e);
  assert.ok(!validSub({ endpoint: sub.endpoint }));
});
test('a rest sends one push at the end; skip, +15s and late taps are respected', () => withPush(201, async (sent) => {
  const c = clock({ DB: fakeDB() });
  await c.tell({ seq: 1, wait: 1000 });
  await c.tell({ seq: 3, wait: 90000 });
  const at = c.db.at;
  await c.tell({ seq: 2, wait: 0 }); // an older tap arriving late
  assert.equal(c.db.at, at);
  await c.t.alarm();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].headers.Urgency, 'high');
  await c.t.alarm(); // Cloudflare may wake it twice
  assert.equal(sent.length, 1);
  await c.tell({ seq: 4, wait: 5000 });
  await c.tell({ seq: 5, wait: 0 });
  assert.equal(c.db.at, null);
  await c.t.alarm();
  assert.equal(sent.length, 1);
}));
test('a dead subscription is reported back, a busy push service is retried', async () => {
  const c = clock({ DB: fakeDB() });
  await withPush(410, async () => { await c.tell({ seq: 1, wait: 1000 }); await c.t.alarm(); });
  assert.equal((await c.tell({ seq: 2, wait: 1000 })).last, 410);
  await withPush(503, () => assert.rejects(c.t.alarm()));
  assert.ok(c.m.get('job'));
});
test('the API needs a key and checks what it is sent', async () => {
  const got = [], env = { DB: fakeDB(), GYMMY_KEYS: 'sam:bbbbbbbbbbbbbbbb2', REST: { idFromName: (n) => n, get: (id) => ({ fetch: async (_, o) => { got.push([id, JSON.parse(o.body)]); return Response.json({ ok: true, last: 0 }); } }) } };
  const call = (body, key = 'bbbbbbbbbbbbbbbb2') => handle(new Request('https://x.test/rest', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: JSON.stringify(body) }), env);
  // a wrong key looks in the users table, which this fake database answers with nothing
  assert.equal((await call({ seq: 1, wait: 1000, sub }, 'wrongwrongwrongwrong')).status, 401);
  for (const b of [{ seq: 1, wait: 1000 }, { seq: 1, wait: -1, sub }, { seq: 1, wait: 9e9, sub }, { wait: 1000, sub }, null]) assert.equal((await call(b)).status, 400);
  assert.equal((await call({ seq: 1, wait: 1000, sub, label: 'x'.repeat(999) })).status, 200);
  assert.equal(got.length, 1);
  assert.equal(got[0][0], 'sam|' + sub.endpoint);
  assert.equal(got[0][1].label.length, 200);
});
