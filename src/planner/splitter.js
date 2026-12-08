// THE DAY SPLITTER. Given a section and a number of days, choose where each
// day ends. You can only stop where there is a bed (or a campsite, if the
// walker carries a tent), so this is choosing days-1 stopping points from a
// fixed set. We balance EFFORT (Naismith hours), not distance, by dynamic
// programming: minimise the sum of squared differences from the mean day.
// O(days * stops^2), trivial for a trail with twenty-odd beds.
import { walkingHours } from './time.js';
import { ascentBetween } from './section.js';
import { ends } from '../data/places.js';

export const MAX_DAY_HOURS = 9;

export function splitDays(sec, days, pace, { tent = false } = {}) {
  const stops = sec.beds.filter((b) => (tent || b.kind !== 'campsite') && b.c > sec.start + 100 && b.c < sec.end - 100);
  const notes = [];
  const pts = [sec.start, ...stops.map((s) => s.c), sec.end];
  const hoursBetween = (i, j) => walkingHours(pts[j] - pts[i], ascentBetween(pts[i], pts[j]), pace);
  const maxDays = stops.length + 1;
  let n = Math.max(1, Math.round(days));
  if (n > maxDays) {
    notes.push({ kind: 'beds', text: `There ${stops.length === 1 ? 'is only 1 place' : `are only ${stops.length} places`} to sleep on this section${tent ? '' : ' (not counting campsites)'}, so it cannot be split into more than ${maxDays} day${maxDays > 1 ? 's' : ''}. Showing ${maxDays}.` });
    n = maxDays;
  }
  const total = hoursBetween(0, pts.length - 1);
  const mean = total / n;
  const last = pts.length - 1;
  // cost[k][j]: best cost of reaching point j in k days
  const cost = Array.from({ length: n + 1 }, () => new Float64Array(pts.length).fill(Infinity));
  const prev = Array.from({ length: n + 1 }, () => new Int32Array(pts.length).fill(-1));
  cost[0][0] = 0;
  for (let k = 1; k <= n; k++) {
    for (let j = 1; j <= last; j++) {
      if (k < n && j === last) continue;
      for (let i = k - 1; i < j; i++) {
        if (cost[k - 1][i] === Infinity) continue;
        const h = hoursBetween(i, j);
        const c = cost[k - 1][i] + (h - mean) ** 2 + (h > MAX_DAY_HOURS ? (h - MAX_DAY_HOURS) ** 2 * 10 : 0);
        if (c < cost[k][j]) { cost[k][j] = c; prev[k][j] = i; }
      }
    }
  }
  const idx = [last];
  for (let k = n, j = last; k > 0; k--) { j = prev[k][j]; idx.unshift(j); }
  const result = [];
  for (let d = 1; d < idx.length; d++) {
    const a = pts[idx[d - 1]], b = pts[idx[d]];
    const asc = ascentBetween(a, b);
    result.push({ day: d, from: a, to: b, distance: b - a, ascent: asc, hours: walkingHours(b - a, asc, pace),
      sleep: idx[d] === last ? null : stops[idx[d] - 1] });
  }
  for (const r of result) {
    if (r.hours <= MAX_DAY_HOURS) continue;
    const between = stops.some((s) => s.c > r.from + 100 && s.c < r.to - 100);
    notes.push({ kind: 'long', text: between
      ? `Day ${r.day} is ${r.hours.toFixed(1)} hours of walking. Add a day to shorten it.`
      : `Day ${r.day} is ${r.hours.toFixed(1)} hours of walking, and there is nowhere to sleep that would shorten it.` });
  }
  // the longest stretch with no bed at all, said plainly
  let gap = { d: 0 };
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > gap.d) gap = { d: pts[i] - pts[i - 1], a: i - 1, b: i };
  if (gap.d > 20000) {
    const name = (i) => (i === 0 ? ends[sec.from - 1].name : i === last ? ends[sec.to].name : stops[i - 1].name);
    notes.push({ kind: 'gap', text: `${(gap.d / 1000).toFixed(1)} km between ${name(gap.a)} and ${name(gap.b)} with nowhere to sleep.` });
  }
  return { days: result, notes, total, stops };
}
