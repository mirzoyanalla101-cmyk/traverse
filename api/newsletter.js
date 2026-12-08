import { query, hasDb } from './_db.js';
// POST /api/newsletter: one email address. Stored in Neon if configured,
// otherwise logged. No third-party mailing service on the page.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return res.status(400).json({ error: 'email' });
  if (hasDb()) {
    try {
      await query('insert into subscribers (email) values ($1) on conflict do nothing', [email]);
    } catch (e) { console.error(e); return res.status(503).json({ error: 'store' }); }
  } else console.log('subscribe', email);
  return res.status(201).json({ ok: true });
}
