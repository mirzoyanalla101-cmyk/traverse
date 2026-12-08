// THE PIPELINE. raw/*.gpx -> public/route/*.json + src/data/generated/route.js
// 1. parse  2. measure (haversine, ascent)  3. simplify to levels of detail
// 4. round  5. pack (delta + zig-zag + base-64-ish text). Nothing is
// projected here: geographic coordinates are stored, projection happens at
// render time. Prints and records the size of every step.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { cumulative } from '../src/geo/haversine.js';
import { simplifyIndices } from '../src/geo/simplify.js';
import { encodeTrack } from '../src/geo/codec.js';
import { smoothElevations, trailClimb, naiveClimb, climbProfile } from '../src/geo/ascent.js';
import { stages } from '../src/data/content/index.js';
import { resolveFeatures } from './lib/features.mjs';

export const LODS = [2, 8, 25, 80]; // tolerance in metres for levels 0..3
const PREC = 5; // 5 decimals = 1.1 m north-south, 0.8 m east-west at 43°N

const parseGPX = (xml) => [...xml.matchAll(/lat="([-\d.]+)" lon="([-\d.]+)"><ele>([-\d.]+)/g)]
  .map((m) => [+m[1], +m[2], +m[3]]);
const kb = (n) => Math.round(n / 102.4) / 10;
const gz = (s) => gzipSync(s).length;

function processTrack(raw) {
  const eles = smoothElevations(raw.map((p) => p[2]), 15);
  const smooth = raw.map((p, i) => [p[0], p[1], eles[i]]);
  const levels = LODS.map((tol) => simplifyIndices(smooth, tol).map((i) => smooth[i]));
  const dist = cumulative(levels[0]);
  return { smooth, levels, distance: dist[dist.length - 1] };
}

const sizes = { gpx: 0, objects: 0, rounded: 0, arrays: 0, deltaJson: 0, packedFull: 0, lods: LODS.map(() => 0) };
const gzs = { objects: 0, deltaJson: 0, packedFull: 0, lods: LODS.map(() => 0) };
const counts = { raw: 0, lods: LODS.map(() => 0) };
const lengths = { raw: 0, lods: LODS.map(() => 0) };
const out = [];
let chainage = 0;
mkdirSync('public/route', { recursive: true });

for (let n = 1; n <= 20; n++) {
  const file = `raw/stage-${String(n).padStart(2, '0')}.gpx`;
  const xml = readFileSync(file, 'utf8');
  const raw = parseGPX(xml);
  const { levels, distance } = processTrack(raw);
  const climbRaw = trailClimb(raw.map((p) => p[2]));
  const naive = naiveClimb(raw.map((p) => p[2]));
  const eles = levels[0].map((p) => p[2]);
  // climb sampled every 500 m, scaled so the stage total matches the
  // published figure exactly (the raw track is measured, then distributed)
  const rawDist = cumulative(raw);
  const prof = climbProfile(Array.from(rawDist, (d) => (d * distance) / rawDist.at(-1)), raw.map((p) => p[2]));

  // the size story, step by step
  const objects = JSON.stringify(raw.map(([lat, lon, ele]) => ({ lat, lon, ele })));
  const rounded = JSON.stringify(raw.map(([lat, lon, ele]) => ({ lat: +lat.toFixed(PREC), lon: +lon.toFixed(PREC), ele: Math.round(ele) })));
  const arrays = JSON.stringify(raw.map(([lat, lon, ele]) => [+lat.toFixed(PREC), +lon.toFixed(PREC), Math.round(ele)]));
  let p = [0, 0, 0];
  const deltaJson = JSON.stringify(raw.map(([lat, lon, ele]) => {
    const q = [Math.round(lat * 1e5), Math.round(lon * 1e5), Math.round(ele)];
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; p = q; return d;
  }).flat());
  const packedFull = encodeTrack(raw, PREC);
  sizes.gpx += xml.length; sizes.objects += objects.length; sizes.rounded += rounded.length;
  sizes.arrays += arrays.length; sizes.deltaJson += deltaJson.length; sizes.packedFull += packedFull.length;
  gzs.objects += gz(objects); gzs.deltaJson += gz(deltaJson); gzs.packedFull += gz(packedFull);
  counts.raw += raw.length; lengths.raw += cumulative(raw).at(-1);

  const packed = levels.map((l) => encodeTrack(l, PREC));
  packed.forEach((s, i) => {
    sizes.lods[i] += s.length; gzs.lods[i] += gz(s); counts.lods[i] += levels[i].length;
    lengths.lods[i] += cumulative(levels[i]).at(-1);
  });
  writeFileSync(`public/route/stage-${String(n).padStart(2, '0')}.json`, JSON.stringify({ n, l0: packed[0], l1: packed[1] }));
  out.push({ n, packed, levels, stat: {
    n, distance: Math.round(distance), ascent: climbRaw.ascent, descent: climbRaw.descent,
    naiveAscent: naive.ascent, minEle: Math.round(Math.min(...eles)), maxEle: Math.round(Math.max(...eles)),
    startEle: Math.round(eles[0]), endEle: Math.round(eles.at(-1)), chainage: Math.round(chainage),
    start: levels[0][0].slice(0, 2).map((v) => +v.toFixed(5)), end: levels[0].at(-1).slice(0, 2).map((v) => +v.toFixed(5)),
    points: { raw: raw.length, lods: levels.map((l) => l.length) },
    up: prof.up, down: prof.down,
  } });
  chainage += Math.round(distance); // published distances add up exactly
}

// alternative route, rivers, coast
const alt = processTrack(parseGPX(readFileSync('raw/alt-10.gpx', 'utf8')));
const altClimb = trailClimb(alt.smooth.map((p) => p[2]));
const feat = JSON.parse(readFileSync('raw/features.json', 'utf8'));
const overview = {
  stages: out.map((s) => ({ n: s.n, l2: s.packed[2], l3: s.packed[3] })),
  alt: { stage: 10, l1: encodeTrack(alt.levels[1], PREC), l3: encodeTrack(alt.levels[3], PREC) },
  rivers: feat.rivers.map((r) => ({ name: r.name, line: encodeTrack(simplifyIndices(r.points, 20).map((i) => [...r.points[i], 0]), PREC) })),
  coast: encodeTrack(simplifyIndices(feat.coast, 40).map((i) => [...feat.coast[i], 0]), PREC),
};
const overviewJson = JSON.stringify(overview);
writeFileSync('public/route/overview.json', overviewJson);

const stats = out.map((s) => s.stat);
const features = resolveFeatures(stages, out.map((s) => s.levels[0]));
const route = {
  precision: PREC, lods: LODS, stages: stats,
  total: { distance: Math.round(chainage), ascent: stats.reduce((a, s) => a + s.ascent, 0), descent: stats.reduce((a, s) => a + s.descent, 0) },
  alt: { stage: 10, distance: Math.round(alt.distance), ascent: altClimb.ascent, descent: altClimb.descent },
  hillshade: feat.hillshade, features,
};
writeFileSync('src/data/generated/route.js',
  `// GENERATED by scripts/build-data.mjs. Do not edit.\nexport const route = ${JSON.stringify(route)};\n`);

const report = {
  points: counts, lengthsKm: { raw: lengths.raw / 1000, lods: lengths.lods.map((l) => l / 1000) },
  bytes: sizes, gzip: gzs, overview: { bytes: overviewJson.length, gzip: gz(overviewJson) },
  stageFileAvg: Math.round(out.reduce((a, s) => a + JSON.stringify({ l0: s.packed[0], l1: s.packed[1] }).length, 0) / 20),
};
mkdirSync('docs', { recursive: true });
writeFileSync('docs/pipeline-report.json', JSON.stringify(report, null, 2));
console.log(`points raw ${counts.raw} -> lods ${counts.lods.join(' / ')}`);
console.log(`GPX ${kb(sizes.gpx)} KB, objects ${kb(sizes.objects)} KB, packed full ${kb(sizes.packedFull)} KB, overview ${kb(overviewJson.length)} KB (${kb(gz(overviewJson))} KB gz)`);
console.log(`total ${(chainage / 1000).toFixed(1)} km, ascent ${route.total.ascent} m`);
