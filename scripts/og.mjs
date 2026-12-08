// Share-card images (600 x 315 PNG): the overview and each stage drawn on
// the synthetic hillshade, so a pasted stage link shows that stage's map.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { elevation } from './lib/terrain.mjs';
import { encodePNG } from './lib/png.mjs';
import { decodeTrack } from '../src/geo/codec.js';
import { project, unproject } from '../src/geo/mercator.js';

const W = 600, H = 315;
const PAPER = [245, 242, 234], ROUTE = [192, 57, 29], DIM = [217, 138, 116], SEA = [215, 228, 236];
const ov = JSON.parse(readFileSync('public/route/overview.json', 'utf8'));
const tracks = ov.stages.map((s) => { const f = decodeTrack(s.l2); const out = []; for (let i = 0; i < f.length; i += 3) out.push(project(f[i], f[i + 1])); return out; });

function render(active) {
  const pts = active ? tracks[active - 1] : tracks.flat();
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pad = active ? 0.35 : 0.08;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const s = Math.min(W / ((x1 - x0) * (1 + 2 * pad)), H / ((y1 - y0) * (1 + 2 * pad)));
  const toPx = ([x, y]) => [(x - cx) * s + W / 2, (y - cy) * s + H / 2];
  const px = new Uint8Array(W * H * 4);
  const el = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const [lat, lon] = unproject(cx + (i - W / 2) / s, cy + (j - H / 2) / s);
    el[j * W + i] = elevation(lat, lon);
  }
  const mpp = 40075016 * Math.cos(0.752) / s;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const e = el[j * W + i], k = (j * W + i) * 4;
    const ex = el[j * W + Math.min(W - 1, i + 1)] - el[j * W + Math.max(0, i - 1)];
    const ey = el[Math.min(H - 1, j + 1) * W + i] - el[Math.max(0, j - 1) * W + i];
    const shade = Math.max(0.6, Math.min(1, 0.9 - (ex + ey) / (2 * mpp) * 0.6));
    const c = e < 0 ? SEA : PAPER.map((v) => v * shade);
    px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = 255;
  }
  const dot = (x, y, r, col) => {
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
      if (i < 0 || j < 0 || i >= W || j >= H || (i - x) ** 2 + (j - y) ** 2 > r * r) continue;
      const k = (j * W + i) * 4; px[k] = col[0]; px[k + 1] = col[1]; px[k + 2] = col[2];
    }
  };
  tracks.forEach((t, n) => {
    const on = !active || active === n + 1;
    for (let i = 1; i < t.length; i++) {
      const [ax, ay] = toPx(t[i - 1]), [bx, by] = toPx(t[i]);
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay));
      for (let q = 0; q <= steps; q++) dot(ax + (bx - ax) * q / (steps || 1), ay + (by - ay) * q / (steps || 1), on ? 4 : 2.5, on ? ROUTE : DIM);
    }
  });
  return encodePNG(W, H, px, 4);
}

mkdirSync('public/og', { recursive: true });
writeFileSync('public/og/overview.png', render(0));
for (let n = 1; n <= 20; n++) writeFileSync(`public/og/stage-${String(n).padStart(2, '0')}.png`, render(n));
console.log('share images written');
