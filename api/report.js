// POST /api/report: a walker's problem report. Validated and logged. If a
// Neon database is configured (DATABASE_URL), it is stored for a volunteer
// to check; reports are published on the conditions page only after that
// check, so nothing a stranger submits appears on the site unreviewed.
import { query, hasDb } from './_db.js';

const KINDS = new Set(['waymark', 'path', 'water', 'bed', 'hazard', 'other']);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (!KINDS.has(b.kind)) return res.status(400).json({ error: 'kind' });
  const stage = b.stage ? Number(b.stage) : null;
  if (stage !== null && !(stage >= 1 && stage <= 20)) return res.status(400).json({ error: 'stage' });
  const report = {
    kind: b.kind, stage, where: String(b.km || '').slice(0, 200), text: String(b.text || '').slice(0, 2000),
    date: /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : null,
    email: /^[^@\s]+@[^@\s]+$/.test(b.email || '') ? b.email : null,
    photoBytes: typeof b.photo === 'string' ? b.photo.length : 0,
    received: new Date().toISOString(),
  };
  if (typeof b.photo === 'string' && b.photo.length > 1_500_000) return res.status(413).json({ error: 'photo too large' });
  if (hasDb()) {
    try {
      await query('insert into reports (kind, stage, place, body, seen_on, email, photo) values ($1, $2, $3, $4, $5, $6, $7)',
        [report.kind, report.stage, report.where, report.text, report.date, report.email, b.photo || null]);
    } catch (e) {
      console.error('report store failed', e);
      return res.status(503).json({ error: 'store' });
    }
  } else {
    console.log('report', JSON.stringify(report));
  }
  return res.status(202).json({ ok: true });
}
