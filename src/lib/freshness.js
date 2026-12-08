// THE FRESHNESS RULE (IA.md 1.6). Every practical fact has a date and a
// source. Its age decides how the site presents it:
//   up to 12 months   -> 'fresh': shown normally, with its date
//   12 to 24 months   -> 'stale': shown, marked "not checked since", amber
//   over 24 months    -> 'unknown': the fact is withheld and replaced with
//                        "we have no recent information - ask in <place>"
export const FRESH_MONTHS = 12;
export const UNKNOWN_MONTHS = 24;

export function monthsSince(iso, now = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  return (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) + (now.getDate() - d) / 31;
}

export function freshness(iso, now = new Date()) {
  if (!iso) return 'unknown';
  const age = monthsSince(iso, now);
  if (age <= FRESH_MONTHS) return 'fresh';
  if (age <= UNKNOWN_MONTHS) return 'stale';
  return 'unknown';
}
