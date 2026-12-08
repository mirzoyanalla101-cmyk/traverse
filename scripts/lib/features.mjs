// Resolve every km-referenced thing in the content (water, exits, named
// points, mid-stage stays) to a coordinate on the track, so the map and the
// words can never disagree about where something is.
import { cumulative } from '../../src/geo/haversine.js';
import { stays } from '../../src/data/content/stays.js';

function at(track, km) {
  const c = cumulative(track);
  const target = Math.min(km * 1000, c[c.length - 1]);
  let i = 1;
  while (i < c.length - 1 && c[i] < target) i++;
  const t = (target - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
  const a = track[i - 1], b = track[i];
  return [+(a[0] + (b[0] - a[0]) * t).toFixed(5), +(a[1] + (b[1] - a[1]) * t).toFixed(5)];
}

export function resolveFeatures(stages, tracks) {
  const out = [];
  for (const s of stages) {
    const tr = tracks[s.n - 1];
    s.water.forEach(([km, name, kind], i) => out.push({ id: `w${s.n}-${i}`, type: 'water', name, kind, stage: s.n, km: km === 'end' ? null : km, ll: at(tr, km === 'end' ? 1e6 : km) }));
    s.exits.forEach(([km], i) => out.push({ id: `x${s.n}-${i}`, type: 'exit', name: `Exit, stage ${s.n}`, stage: s.n, km, ll: at(tr, km) }));
    s.points.forEach(([km, name, kind], i) => out.push({ id: `p${s.n}-${i}`, type: 'point', name, kind, stage: s.n, km, ll: at(tr, km) }));
  }
  for (const st of stays) {
    const tr = tracks[st.stage - 1];
    const km = st.at === 'end' ? Infinity : st.km;
    out.push({ id: `s-${st.id}`, type: 'stay', name: st.name, stage: st.stage, km: st.at === 'end' ? null : st.km, ll: at(tr, km === Infinity ? 1e6 : km) });
  }
  return out;
}
