// Positions along the whole trail are measured as chainage: metres from
// the start of stage 1. These helpers turn stage + km into chainage and
// answer "how much climbing between here and there".
import { route } from '../data/generated/route.js';
import { stays } from '../data/content/stays.js';
import { stages as content } from '../data/content/index.js';

const S = route.stages;

export function chainageOf(stageN, km) {
  const s = S[stageN - 1];
  return s.chainage + (km == null || km === 'end' ? s.distance : Math.min(km * 1000, s.distance));
}

function cumulativeAt(c, key, totalKey) {
  let before = 0;
  for (const s of S) {
    if (c <= s.chainage + s.distance) {
      const local = Math.max(0, c - s.chainage);
      const arr = s[key];
      const last = arr.length - 1;
      const pos = local / 500;
      if (pos >= last - 1) {
        // between the last whole 500 m sample and the stage end
        const a = (last - 1) * 500, span = s.distance - a || 1;
        const t = Math.min(1, (local - a) / span);
        return before + arr[last - 1] + (arr[last] - arr[last - 1]) * t;
      }
      const i = Math.floor(pos), t = pos - i;
      return before + arr[i] + (arr[i + 1] - arr[i]) * t;
    }
    before += s[totalKey];
  }
  return before;
}

export const ascentBetween = (a, b) => Math.round(cumulativeAt(b, 'up', 'ascent') - cumulativeAt(a, 'up', 'ascent'));
export const descentBetween = (a, b) => Math.round(cumulativeAt(b, 'down', 'descent') - cumulativeAt(a, 'down', 'descent'));

export function stayChainage(st) {
  return chainageOf(st.stage, st.at === 'end' ? 'end' : st.km);
}

// The section from the start of stage `from` to the end of stage `to`.
export function section(from, to) {
  const start = S[from - 1].chainage;
  const end = S[to - 1].chainage + S[to - 1].distance;
  const inRange = (c) => c >= start - 1 && c <= end + 1;
  const beds = stays.map((st) => ({ ...st, c: stayChainage(st) })).filter((st) => inRange(st.c)).sort((a, b) => a.c - b.c);
  const water = [];
  for (const s of content) {
    if (s.n < from || s.n > to) continue;
    for (const w of s.water) water.push({ stage: s.n, km: w[0], name: w[1], kind: w[2], note: w[3], verified: w[4], by: w[5], c: chainageOf(s.n, w[0]) });
  }
  const exits = content.filter((s) => s.n >= from && s.n <= to)
    .flatMap((s) => s.exits.map(([km, text]) => ({ stage: s.n, km, text, c: chainageOf(s.n, km) })));
  return {
    from, to, start, end, distance: end - start,
    ascent: ascentBetween(start, end), descent: descentBetween(start, end),
    beds, water, exits,
  };
}
