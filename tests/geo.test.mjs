import test from 'node:test';
import assert from 'node:assert/strict';
import { project, unproject, metresPerWorldUnit, areaFactor } from '../src/geo/mercator.js';
import { haversine } from '../src/geo/haversine.js';
import { simplifyIndices } from '../src/geo/simplify.js';
import { encodeTrack, decodeTrack } from '../src/geo/codec.js';
import { climb, naiveClimb } from '../src/geo/ascent.js';
import { worldToScreen, screenToWorld, zoomAt, fit, scaleOf } from '../src/geo/viewport.js';
import { createGrid } from '../src/geo/grid.js';
import { placeLabels, overlaps } from '../src/geo/labels.js';

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg ?? ''} ${a} vs ${b}`);

test('mercator: hand-worked values', () => {
  assert.deepEqual(project(0, 0), [0.5, 0.5]);
  near(project(0, 180)[0], 1, 1e-12);
  // 45°N: y = 0.5 - ln(tan(67.5°)) / 2π = 0.5 - 0.88137 / 6.28319 = 0.35972
  near(project(45, 0)[1], 0.359725, 1e-6);
});

test('mercator: round trip at many points', () => {
  for (const [lat, lon] of [[0, 0], [43.0123, -5.5], [-33.9, 151.2], [60, 10], [84.9, -179.9]]) {
    const [x, y] = project(lat, lon);
    const [lat2, lon2] = unproject(x, y);
    near(lat2, lat, 1e-9, 'lat'); near(lon2, lon, 1e-9, 'lon');
  }
});

test('mercator: areas at 60°N are four times those at the equator', () => {
  near(areaFactor(60), 4, 1e-9);
  near(areaFactor(0), 1, 1e-12);
});

test('haversine: known distances', () => {
  // one degree of latitude ~ 111.2 km on the mean sphere
  near(haversine(43, -5, 44, -5), 111195, 5);
  // Madrid (40.4168, -3.7038) to Barcelona (41.3874, 2.1686): ~505 km
  near(haversine(40.4168, -3.7038, 41.3874, 2.1686) / 1000, 505, 3);
});

test('projection costs: projected length overstates ground length by ~1/cos(lat)', () => {
  // 10 km east-west at 43°N measured in projected metres (equator-scaled)
  const a = project(43, -5), b = project(43, -5 + 10000 / (111320 * Math.cos((43 * Math.PI) / 180)));
  const projected = (b[0] - a[0]) * metresPerWorldUnit(0);
  near(projected / 10000, 1 / Math.cos((43 * Math.PI) / 180), 0.002);
});

test('simplify: keeps the ends, removes collinear points, respects tolerance', () => {
  const line = Array.from({ length: 101 }, (_, i) => [43, -5 + i * 0.0001]);
  assert.deepEqual(simplifyIndices(line, 1), [0, 100]);
  const bump = line.map(([la, lo], i) => [la + (i === 50 ? 0.0005 : 0), lo]); // ~55 m spike
  assert.ok(simplifyIndices(bump, 10).includes(50));
  assert.ok(!simplifyIndices(bump, 100).includes(50));
});

test('codec: round trip within rounding, and deltas are compact', () => {
  const pts = Array.from({ length: 500 }, (_, i) => [43 + i * 0.00003, -5 - i * 0.00004, 800 + Math.sin(i / 20) * 30]);
  const s = encodeTrack(pts, 5);
  const back = decodeTrack(s, 5);
  for (let i = 0; i < pts.length; i++) {
    near(back[i * 3], pts[i][0], 0.000005); near(back[i * 3 + 1], pts[i][1], 0.000005);
    near(back[i * 3 + 2], pts[i][2], 0.5);
  }
  assert.ok(s.length < JSON.stringify(pts).length / 5);
});

test('ascent: hand check, and why it is not max minus min', () => {
  const eles = [100, 200, 300, 400, 500, 400, 300, 200, 300, 400, 500, 600];
  assert.deepEqual(climb(eles, 5), { ascent: 800, descent: 300 });
  assert.equal(Math.max(...eles) - Math.min(...eles), 500);
  // noise: flat ground with ±2 m jitter has no ascent, but the naive sum invents some
  const flat = Array.from({ length: 1000 }, (_, i) => 500 + (i % 2 ? 2 : -2));
  assert.equal(climb(flat, 5).ascent, 0);
  assert.ok(naiveClimb(flat).ascent > 1900);
});

test('viewport: screen <-> world round trip and zoom at pointer is exact', () => {
  const v = { cx: 0.48, cy: 0.37, zoom: 9.3, width: 390, height: 600 };
  const [wx, wy] = screenToWorld(v, 120, 77);
  const [sx, sy] = worldToScreen(v, wx, wy);
  near(sx, 120, 1e-9); near(sy, 77, 1e-9);
  const z = zoomAt(v, 120, 77, 11.7);
  const [sx2, sy2] = worldToScreen(z, wx, wy);
  near(sx2, 120, 1e-6); near(sy2, 77, 1e-6);
  assert.equal(scaleOf(0), 256);
});

test('viewport: fit puts the box inside the padded area', () => {
  const box = { minX: 0.48, minY: 0.37, maxX: 0.49, maxY: 0.372 };
  const v = { ...fit(box, 400, 300, { top: 20, right: 20, bottom: 60, left: 20 }), width: 400, height: 300 };
  const [x0, y0] = worldToScreen(v, box.minX, box.minY), [x1, y1] = worldToScreen(v, box.maxX, box.maxY);
  assert.ok(x0 >= 19.99 && x1 <= 380.01 && y0 >= 19.99 && y1 <= 240.01);
  assert.ok(Math.abs(x0 - 20) < 1e-6 || Math.abs(y0 - 20) < 1e-6 || Math.abs(y1 - 240) < 1e-6);
});

test('grid index: nearest segment agrees with brute force', () => {
  const xy = new Float64Array(4000);
  for (let i = 0; i < 2000; i++) { xy[i * 2] = 0.48 + i * 1e-6; xy[i * 2 + 1] = 0.37 + Math.sin(i / 50) * 2e-5; }
  const g = createGrid(5e-5);
  g.add(xy, 'a');
  for (let k = 0; k < 50; k++) {
    const x = 0.48 + Math.random() * 0.002, y = 0.37 + (Math.random() - 0.5) * 6e-5;
    const hit = g.nearest(x, y, 1e-3);
    let best = Infinity;
    for (let i = 0; i < 1999; i++) {
      const ax = xy[i * 2], ay = xy[i * 2 + 1], bx = xy[i * 2 + 2], by = xy[i * 2 + 3];
      const dx = bx - ax, dy = by - ay; let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
      t = Math.max(0, Math.min(1, t)); best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
    }
    near(hit.distance, best, 1e-12);
  }
});

test('labels: never overlap, avoid the route, and are stable', () => {
  const items = Array.from({ length: 40 }, (_, i) => ({ id: 'l' + i, x: (i % 8) * 30, y: Math.floor(i / 8) * 12, w: 50, h: 14, priority: i }));
  const memory = new Map();
  const avoid = (x0, y0, x1, y1) => y0 < 30 && y1 > 28; // a horizontal "route" at y = 29
  const a = placeLabels(items, { scale: 1, avoid, memory });
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) assert.ok(!overlaps(a[i].box, a[j].box));
  assert.ok(a.every((p) => !avoid(p.box.minX, p.box.minY, p.box.maxX, p.box.maxY)));
  const b = placeLabels(items, { scale: 1, avoid, memory });
  assert.deepEqual(b.map((p) => [p.id, p.k]), a.map((p) => [p.id, p.k]));
});
