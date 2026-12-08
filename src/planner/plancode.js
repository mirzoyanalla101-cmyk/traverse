// A whole plan packed into a short URL-safe string: fixed-width base-36
// fields. v1: from(1) to(1) days(2) kmh*10(2) mph/10(2) month(1) tent(1)
// Readable enough to debug,
// short enough to send in a text message.
const F = [['from', 1], ['to', 1], ['days', 2], ['kmh10', 2], ['mph10', 2], ['month', 1], ['tent', 1]];

export function encodePlan(p) {
  const v = { ...p, kmh10: Math.round(p.kmh * 10), mph10: Math.round(p.mph / 10), tent: p.tent ? 1 : 0 };
  return '1' + F.map(([k, w]) => Math.max(0, Math.round(v[k])).toString(36).padStart(w, '0').slice(-w)).join('');
}

export function decodePlan(s) {
  if (!s || s[0] !== '1') return null;
  let i = 1;
  const v = {};
  for (const [k, w] of F) { v[k] = parseInt(s.slice(i, i + w), 36); i += w; }
  if (Object.values(v).some(Number.isNaN)) return null;
  const plan = { from: v.from, to: v.to, days: v.days, kmh: v.kmh10 / 10, mph: v.mph10 * 10, month: v.month, tent: !!v.tent };
  if (plan.from < 1 || plan.to > 20 || plan.from > plan.to || plan.days < 1 || plan.month < 1 || plan.month > 12) return null;
  return plan;
}
