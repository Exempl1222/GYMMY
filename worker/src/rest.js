import { send, vapidKey } from './push.js';

// One alarm clock per phone (a Cloudflare Durable Object). It wakes at the end of a rest and sends the push,
// so the alert arrives with the phone locked and the app asleep.
export class RestTimer {
  constructor(state, env) { this.db = state.storage; this.env = env; }

  async fetch(request) {
    const { seq, wait, sub, label, contact } = await request.json(), now = Date.now();
    // taps can arrive out of order: only a newer one counts
    if (seq > ((await this.db.get('seq')) || 0)) {
      await this.db.put('seq', seq);
      if (wait > 0) { await this.db.put('job', { sub, label, contact, end: now + wait }); await this.db.setAlarm(now + wait); }
      else { await this.db.delete('job'); await this.db.deleteAlarm(); }
    }
    return Response.json({ ok: true, last: (await this.db.get('last')) || 0 }); // what the push service said last time
  }

  async alarm() {
    const job = await this.db.get('job');
    if (!job) return;
    const late = Date.now() - job.end;
    if (late < 20000) {
      const r = await send(job.sub, { title: 'Rest over. Go!', body: job.label }, await vapidKey(this.env.DB), job.contact);
      await this.db.put('last', r.status);
      if (!r.ok) console.log('push refused', r.status, (await r.text()).slice(0, 200));
      if (r.status === 429 || r.status >= 500) throw new Error('push service busy'); // Cloudflare tries again shortly
    }
    // a new rest may have started while the push was going out
    const cur = await this.db.get('job');
    if (cur && cur.end === job.end) await this.db.delete('job');
  }
}
