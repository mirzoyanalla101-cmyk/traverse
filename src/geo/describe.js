// Generates the text route description for a stage from its data:
// legs between named points, each with distance, surface and climb.
// Serves screen-reader users, walkers with no signal, and anyone who
// prefers words. Used in the browser and in the prerender.
import { climb } from './ascent.js';
import { kmNum, m, num } from '../lib/format.js';

function surfaceAt(surface, km) {
  for (const [upTo, kind] of surface) if (km <= upTo) return kind;
  return surface[surface.length - 1][1];
}

function legClimb(track, a, b) {
  const eles = [];
  for (let i = 0; i < track.n; i++) if (track.dist[i] >= a && track.dist[i] <= b) eles.push(track.ele[i]);
  return climb(eles, 3);
}

function shape({ ascent, descent }) {
  if (ascent < 40 && descent < 40) return 'nearly level';
  if (ascent >= 2 * descent) return `climbing ${m(ascent)}`;
  if (descent >= 2 * ascent) return `descending ${m(descent)}`;
  return `up ${m(ascent)} and down ${m(descent)}`;
}

const NOTE = { water: 'water', pass: 'a pass', bridge: 'a bridge', ford: 'a ford', hut: 'a hut', viewpoint: 'a viewpoint', summit: 'a summit', junction: 'a junction', campsite: 'a campsite', descent: 'the top of the descent', lake: 'a lake', village: 'a village' };

// track: { n, dist, ele }  stage: content  from/to: place names
export function describeStage(track, stage, from, to) {
  const total = track.dist[track.n - 1];
  const stops = stage.points
    .map(([km, name, kind]) => ({ d: km * 1000, name, kind }))
    .filter((p) => p.d > 200 && p.d < total - 200)
    .sort((a, b) => a.d - b.d);
  const marks = [{ d: 0, name: from }, ...stops, { d: total, name: to }];
  const startEle = Math.round(track.ele[0]);
  const endEle = Math.round(track.ele[track.n - 1]);
  const lines = [];
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1], b = marks[i];
    const dist = b.d - a.d;
    const surface = surfaceAt(stage.surface, (a.d + b.d) / 2000);
    const s = shape(legClimb(track, a.d, b.d));
    const target = i === marks.length - 1 ? `${b.name} (${num(endEle)} m)` : `${b.name}${NOTE[b.kind] ? `, ${NOTE[b.kind]}` : ''}`;
    const lead = i === 1 ? `From ${a.name} (${num(startEle)} m), ` : 'Then ';
    lines.push({ km: b.d / 1000, text: `${lead}${kmNum(dist)} km of ${surface}, ${s}, to ${target}.` });
  }
  return lines;
}

// Longest distance between water sources (including stage ends if they have water).
export function longestDry(stage, total) {
  const marks = stage.water.map(([k]) => (k === 'end' ? total / 1000 : k)).sort((a, b) => a - b);
  const pts = [0, ...marks, total / 1000];
  let best = { km: 0, from: 0, to: 0 };
  // if there is no water at the start, the stretch begins at km 0 anyway
  for (let i = 1; i < pts.length; i++) {
    const gap = pts[i] - pts[i - 1];
    if (gap > best.km) best = { km: gap, from: pts[i - 1], to: pts[i] };
  }
  return best;
}
