// A decoded track with everything the renderer and the profile need,
// computed once: world coordinates and cumulative distance.
import { decodeTrack } from './codec.js';
import { project } from './mercator.js';
import { haversine } from './haversine.js';

export function makeTrack(encoded, precision = 5) {
  const flat = decodeTrack(encoded, precision);
  const n = flat.length / 3;
  const xy = new Float64Array(n * 2);
  const dist = new Float64Array(n);
  const ele = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const lat = flat[i * 3], lon = flat[i * 3 + 1];
    const [x, y] = project(lat, lon);
    xy[i * 2] = x; xy[i * 2 + 1] = y;
    ele[i] = flat[i * 3 + 2];
    if (i) dist[i] = dist[i - 1] + haversine(flat[i * 3 - 3], flat[i * 3 - 2], lat, lon);
  }
  return { n, flat, xy, dist, ele, length: n ? dist[n - 1] : 0 };
}

// Index of the last point at or before distance d (binary search).
export function indexAt(track, d) {
  let lo = 0, hi = track.n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (track.dist[mid] <= d) lo = mid; else hi = mid - 1;
  }
  return lo;
}

// Interpolated position (world x, y) and elevation at distance d.
export function pointAt(track, d) {
  const i = indexAt(track, d);
  const j = Math.min(track.n - 1, i + 1);
  const span = track.dist[j] - track.dist[i];
  const t = span > 0 ? Math.max(0, Math.min(1, (d - track.dist[i]) / span)) : 0;
  return {
    x: track.xy[i * 2] + (track.xy[j * 2] - track.xy[i * 2]) * t,
    y: track.xy[i * 2 + 1] + (track.xy[j * 2 + 1] - track.xy[i * 2 + 1]) * t,
    ele: track.ele[i] + (track.ele[j] - track.ele[i]) * t,
    i, t,
  };
}
