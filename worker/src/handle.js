// GYMMY sync API. Pure request -> response, so it runs in node tests and in a Cloudflare Worker.
// Who you are comes from your sync key. Two ways to get one:
//   1) GYMMY_KEYS, "name:key,name2:key2" (each key 16+ characters), set by the owner
//   2) self-signup: POST /register with the owner's GYMMY_INVITE code. The app makes the key; only its SHA-256 hash is stored.
// Nobody without a valid key can read or write anything. Each name only ever sees its own rows.

import { validSub, vapidKey } from './push.js';

const ID = /^(settings|active|[thc]_[A-Za-z0-9_-]{1,64})$/;
const MAX_BODY = 900_000, MAX_DOC = 60_000, MAX_OPS = 100, MAX_USERS = 20, MAX_SUGGESTIONS = 200, MAX_REST = 3_600_000;

const cors = (h = {}) => ({
  'Access-Control-Allow-Origin': '*', // safe: auth is a bearer key, never a cookie
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
  ...h,
});
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: cors({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }) });

export function parseKeys(s) {
  return String(s || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const i = x.indexOf(':');
      return { name: x.slice(0, i).toLowerCase(), key: x.slice(i + 1) };
    })
    .filter((u) => /^[a-z0-9_-]{1,32}$/.test(u.name) && u.key.length >= 16);
}

function same(a, b) { // constant time, so response timing does not leak a key
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b);
  let d = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) d |= (ea[i] || 0) ^ (eb[i] || 0);
  return d === 0;
}

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function who(request, env) {
  const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
  if (!m) return null;
  let found = null;
  for (const u of parseKeys(env.GYMMY_KEYS)) if (same(m[1], u.key)) found = u.name;
  if (found) return found;
  if (m[1].length >= 16 && m[1].length <= 128) {
    const row = await env.DB.prepare('SELECT name FROM users WHERE key_hash = ?').bind(await sha256(m[1])).first();
    if (row) return row.name;
  }
  return null;
}

async function register(request, env, now) {
  const invite = String(env.GYMMY_INVITE || '');
  if (invite.length < 10) return json({ error: 'signup_closed' }, 403);
  const text = await request.text();
  if (text.length > 2000) return json({ error: 'too_big' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
  if (!b || !same(String(b.invite || ''), invite)) return json({ error: 'bad_invite' }, 403);
  const name = String(b.name || '').trim().toLowerCase(), key = String(b.key || '');
  if (!/^[a-z0-9_-]{2,32}$/.test(name)) return json({ error: 'bad_name' }, 400);
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(key)) return json({ error: 'bad_key' }, 400);
  if (parseKeys(env.GYMMY_KEYS).some((u) => u.name === name)) return json({ error: 'name_taken' }, 409);
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
  if (c && c.n >= MAX_USERS) return json({ error: 'full' }, 403);
  try {
    await env.DB.prepare('INSERT INTO users (name, key_hash, created) VALUES (?, ?, ?)').bind(name, await sha256(key), now).run();
  } catch { return json({ error: 'name_taken' }, 409); }
  return json({ ok: true, name });
}

// Suggestions from the app's suggestion bar. Write only: they are reviewed in the database (see worker/README.md).
async function suggest(request, env, user, now) {
  const text = await request.text();
  if (text.length > 5000) return json({ error: 'too_big' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
  const id = String((b && b.id) || ''), msg = String((b && b.text) || '').trim();
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || !['exercise', 'general'].includes(b.kind) || !msg || msg.length > 500) return json({ error: 'bad_suggestion' }, 400);
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM suggestions WHERE user = ?').bind(user).first();
  if (c && c.n >= MAX_SUGGESTIONS) return json({ error: 'full' }, 403);
  // same id again means the app retried after losing the reply, so keep the first
  await env.DB.prepare('INSERT OR IGNORE INTO suggestions (user, id, kind, text, created) VALUES (?, ?, ?, ?, ?)').bind(user, id, b.kind, msg, now).run();
  return json({ ok: true });
}

// Lock-screen alert: "push this phone in `wait` ms", or 0 to cancel. The waiting happens in rest.js.
async function rest(request, env, user) {
  const text = await request.text();
  if (text.length > 5000) return json({ error: 'too_big' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
  if (!b || !validSub(b.sub) || !Number.isFinite(b.wait) || b.wait < 0 || b.wait > MAX_REST || !Number.isSafeInteger(b.seq)) return json({ error: 'bad_rest' }, 400);
  const { endpoint, keys } = b.sub;
  const clock = env.REST.get(env.REST.idFromName(user + '|' + endpoint));
  const r = await clock.fetch('https://rest/', {
    method: 'POST',
    body: JSON.stringify({ seq: b.seq, wait: b.wait, label: String(b.label || '').slice(0, 200), sub: { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } }, contact: new URL(request.url).origin }),
  });
  return json(await r.json(), r.status);
}

export async function handle(request, env, now = Date.now()) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });
  const path = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return new Response('GYMMY sync', { headers: cors({ 'Content-Type': 'text/plain' }) });
  if (path === '/register' && request.method === 'POST') return register(request, env, now);
  if (!parseKeys(env.GYMMY_KEYS).length && !env.GYMMY_INVITE) return json({ error: 'not_configured' }, 503);
  const user = await who(request, env);
  if (!user) return json({ error: 'bad_key' }, 401);

  if (path === '/me' && request.method === 'GET') return json({ name: user });

  if (path === '/pushkey' && request.method === 'GET') return json({ key: (await vapidKey(env.DB)).pub });
  if (path === '/rest' && request.method === 'POST') return rest(request, env, user);

  if (path === '/suggest' && request.method === 'POST') return suggest(request, env, user, now);

  if (path === '/sync' && request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, data FROM docs WHERE user = ?').bind(user).all();
    const docs = {};
    for (const r of results || []) { try { docs[r.id] = JSON.parse(r.data); } catch { /* skip a damaged row */ } }
    return json({ docs });
  }

  if (path === '/sync' && request.method === 'POST') {
    const text = await request.text();
    if (text.length > MAX_BODY) return json({ error: 'too_big' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
    const put = body && typeof body.put === 'object' && body.put ? body.put : {};
    const del = Array.isArray(body && body.del) ? body.del : [];
    const ids = Object.keys(put);
    if (ids.length + del.length > MAX_OPS) return json({ error: 'too_many' }, 400);
    const stmts = [];
    for (const id of ids) {
      const data = JSON.stringify(put[id]);
      if (!ID.test(id) || data === undefined || data.length > MAX_DOC) return json({ error: 'bad_doc', id }, 400);
      stmts.push(
        env.DB.prepare('INSERT INTO docs (user, id, data, updated) VALUES (?, ?, ?, ?) ON CONFLICT (user, id) DO UPDATE SET data = excluded.data, updated = excluded.updated')
          .bind(user, id, data, now),
      );
    }
    for (const id of del) {
      if (typeof id !== 'string' || !ID.test(id)) return json({ error: 'bad_doc', id: String(id) }, 400);
      stmts.push(env.DB.prepare('DELETE FROM docs WHERE user = ? AND id = ?').bind(user, id));
    }
    if (stmts.length) await env.DB.batch(stmts);
    return json({ ok: true, put: ids.length, del: del.length });
  }

  return json({ error: 'not_found' }, 404);
}
