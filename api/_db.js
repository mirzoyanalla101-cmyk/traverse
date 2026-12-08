// Optional Neon storage over its SQL-over-HTTP endpoint, so the functions
// need no driver dependency. Without DATABASE_URL, callers just log.
export async function query(sql, params = []) {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const host = new URL(url).hostname;
  const r = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'Neon-Connection-String': url },
    body: JSON.stringify({ query: sql, params }),
  });
  if (!r.ok) throw new Error(`neon ${r.status}`);
  return r.json();
}
export const hasDb = () => !!process.env.DATABASE_URL;
