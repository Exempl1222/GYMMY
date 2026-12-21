// GYMMY sync API. Pure request -> response, so it runs in node tests and in a Cloudflare Worker.
// Who you are comes from your sync key. GYMMY_KEYS is "name:key,name2:key2"; each key must be 16+ characters.
// Nobody not on that list can read or write anything. Each name only ever sees its own rows.

const ID = /^(settings|active|[thc]_[A-Za-z0-9_-]{1,64})$/;
const MAX_BODY = 900_000, MAX_DOC = 60_000, MAX_OPS = 100;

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

function who(request, env) {
  const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
  if (!m) return null;
  let found = null;
  for (const u of parseKeys(env.GYMMY_KEYS)) if (same(m[1], u.key)) found = u.name;
  return found;
}

export async function handle(request, env, now = Date.now()) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });
  const path = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return new Response('GYMMY sync', { headers: cors({ 'Content-Type': 'text/plain' }) });
  if (!parseKeys(env.GYMMY_KEYS).length) return json({ error: 'not_configured' }, 503);
  const user = who(request, env);
  if (!user) return json({ error: 'bad_key' }, 401);

  if (path === '/me' && request.method === 'GET') return json({ name: user });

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
