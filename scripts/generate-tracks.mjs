// SYNTHETIC DATA. Generates GPS-like tracks for the invented Cordal Way:
// one GPX file per stage, an alternative route, rivers, a coastline and a
// hillshade raster. Deterministic (seeded) so the repo can be rebuilt.
// Output goes to raw/ (not committed) and public/route/hillshade.png.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ends } from '../src/data/places.js';
import { elevation } from './lib/terrain.mjs';
import { encodePNG } from './lib/png.mjs';
import { project, unproject } from '../src/geo/mercator.js';
import { haversine } from '../src/geo/haversine.js';

const rand = ((a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
})(20260612);
const gauss = () => (rand() + rand() + rand() - 1.5) * 1.4;

const STEP = 5; // metres between fixes, like a 1 s GPS log at walking pace
const M = 111320;

function walk(a, b, { wander = 1.7, slopeWeight = 0.55 } = {}) {
  const pts = [];
  let lat = a.lat, lon = a.lon;
  const phases = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
  let heading = null;
  let s = 0;
  for (let guard = 0; guard < 20000; guard++) {
    pts.push([lat, lon]);
    const d = haversine(lat, lon, b.lat, b.lon);
    if (d < STEP * 2) break;
    const kx = M * Math.cos((lat * Math.PI) / 180);
    const target = Math.atan2((b.lat - lat) * M, (b.lon - lon) * kx);
    const fade = Math.min(1, d / 2500);
    const meander = wander * fade *
      (0.75 * Math.sin(s / 900 + phases[0]) + 0.45 * Math.sin(s / 330 + phases[1]) + 0.25 * Math.sin(s / 140 + phases[2]));
    let best = null, bestCost = Infinity;
    for (let k = -3; k <= 3; k++) {
      const h = target + meander + k * 0.22;
      const nlat = lat + (Math.sin(h) * 30) / M, nlon = lon + (Math.cos(h) * 30) / kx;
      const slope = Math.abs(elevation(nlat, nlon) - elevation(lat, lon)) / 30;
      const cost = slopeWeight * slope * fade * 3 + Math.abs(k) * 0.12;
      if (cost < bestCost) { bestCost = cost; best = h; }
    }
    if (heading === null) heading = best;
    let dh = Math.atan2(Math.sin(best - heading), Math.cos(best - heading));
    heading += Math.max(-0.08, Math.min(0.08, dh)); // walkers do not turn on a pin
    if (d < 400) heading = target;
    lat += (Math.sin(heading) * STEP) / M;
    lon += (Math.cos(heading) * STEP) / kx;
    s += STEP;
  }
  pts.push([b.lat, b.lon]);
  return pts;
}

// GPS is never exact: slowly drifting horizontal error, noisy elevation.
function addNoise(pts) {
  let ex = 0, ey = 0;
  return pts.map(([lat, lon]) => {
    ex = ex * 0.95 + gauss() * 0.6; ey = ey * 0.95 + gauss() * 0.6;
    const kx = M * Math.cos((lat * Math.PI) / 180);
    const ele = elevation(lat, lon) + gauss() * 2.5;
    return [lat + ey / M, lon + ex / kx, ele];
  });
}

function gpx(name, pts) {
  const body = pts.map(([la, lo, el]) =>
    `<trkpt lat="${la.toFixed(7)}" lon="${lo.toFixed(7)}"><ele>${el.toFixed(1)}</ele></trkpt>`).join('\n');
  return `<?xml version="1.0"?>\n<gpx version="1.1" creator="traverse synthetic generator">\n<trk><name>${name}</name><trkseg>\n${body}\n</trkseg></trk></gpx>\n`;
}

mkdirSync('raw', { recursive: true });
const tracks = [];
for (let i = 1; i < ends.length; i++) {
  const pts = addNoise(walk(ends[i - 1], ends[i]));
  tracks.push(pts);
  writeFileSync(`raw/stage-${String(i).padStart(2, '0')}.gpx`, gpx(`Stage ${i}`, pts));
}
// Bad-weather variant of stage 10: leaves the ridge early, rejoins late.
{
  const t = tracks[9];
  const a = t[Math.floor(t.length * 0.18)], b = t[Math.floor(t.length * 0.86)];
  const mid = { lat: (a[0] + b[0]) / 2 - 0.03, lon: (a[1] + b[1]) / 2 };
  const pts = addNoise([...walk({ lat: a[0], lon: a[1] }, mid, { wander: 0.5 }),
    ...walk(mid, { lat: b[0], lon: b[1] }, { wander: 0.5 }).slice(1)]);
  writeFileSync('raw/alt-10.gpx', gpx('Stage 10 low-level variant', pts));
}
// Rivers cross the route at chosen points and run roughly perpendicular to it.
const riverDefs = [
  ['Río Orna', 2, 0.55], ['Río Pando', 5, 0.62], ['Río Nora', 15, 0.42],
  ['Río Sella Chico', 17, 0.7], ['Río Arenal', 19, 0.35],
];
const rivers = riverDefs.map(([name, stage, frac]) => {
  const t = tracks[stage - 1];
  const i = Math.floor(t.length * frac);
  const [la, lo] = t[i];
  const [la2, lo2] = t[Math.min(t.length - 1, i + 40)];
  const dir = Math.atan2(la2 - la, lo2 - lo) + Math.PI / 2;
  const half = (sign) => walk({ lat: la, lon: lo },
    { lat: la + sign * Math.sin(dir) * 0.08, lon: lo + sign * Math.cos(dir) * 0.11 }, { wander: 1.4, slopeWeight: 0 });
  const pts = [...half(-1).reverse(), ...half(1).slice(1)].filter((_, k) => k % 6 === 0);
  return { name, stage, points: pts.map(([a, b]) => [+a.toFixed(5), +b.toFixed(5)]) };
});
// Coastline: for each longitude, the first latitude from the north that is land.
const coast = [];
for (let lon = -6.95; lon <= -4.25; lon += 0.004) {
  let lat = 43.48;
  while (lat > 43.2 && elevation(lat, lon) < 0) lat -= 0.0004;
  coast.push([+lat.toFixed(5), +lon.toFixed(5)]);
}
// Hillshade raster in Web Mercator, NW light, greyscale for multiply.
const bounds = { w: -6.95, e: -4.25, s: 42.74, n: 43.46 };
const [x0, y0] = project(bounds.n, bounds.w), [x1, y1] = project(bounds.s, bounds.e);
const W = 1400, H = Math.round((W * (y1 - y0)) / (x1 - x0));
const el = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const [lat, lon] = unproject(x0 + ((x + 0.5) / W) * (x1 - x0), y0 + ((y + 0.5) / H) * (y1 - y0));
  el[y * W + x] = elevation(lat, lon);
}
const cell = haversine(bounds.s, bounds.w, bounds.s, bounds.e) / W;
const px = new Uint8Array(W * H);
const az = (315 * Math.PI) / 180, alt = (45 * Math.PI) / 180;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const g = (dx, dy) => el[Math.min(H - 1, Math.max(0, y + dy)) * W + Math.min(W - 1, Math.max(0, x + dx))];
  const dzdx = (g(1, 0) - g(-1, 0)) / (2 * cell), dzdy = (g(0, 1) - g(0, -1)) / (2 * cell);
  const slope = Math.atan(1.6 * Math.hypot(dzdx, dzdy)), aspect = Math.atan2(dzdy, -dzdx);
  let shade = Math.sin(alt) * Math.cos(slope) + Math.cos(alt) * Math.sin(slope) * Math.cos(az - Math.PI / 2 - aspect);
  shade = Math.max(0, Math.min(1, shade));
  const flat = Math.sin(alt);
  let v = el[y * W + x] < 0 ? 255 : 255 - Math.max(0, flat - shade) * 300 + Math.max(0, shade - flat) * 0;
  // quantise to steps of 8 with a 4x4 ordered dither: small file, no banding
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y % 4) * 4 + (x % 4)] / 16 - 0.5;
  px[y * W + x] = Math.max(0, Math.min(255, Math.round(Math.min(255, v) / 8 + bayer) * 8 + 7));
}
writeFileSync('public/route/hillshade.png', encodePNG(W, H, px, 1));
writeFileSync('raw/features.json', JSON.stringify({ rivers, coast, hillshade: { bounds, width: W, height: H } }));
console.log('tracks', tracks.map((t) => t.length).join(' '), 'hillshade', W, 'x', H);
