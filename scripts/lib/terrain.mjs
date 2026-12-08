// A deterministic, invented terrain for the synthetic trail. Value noise
// over a smooth "range" shape: low in the west, a high cordal around
// 5.5°W, falling north to a coast near 43.4°N.
function hash(ix, iy, seed) {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const smooth = (t) => t * t * (3 - 2 * t);

function value(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = smooth(x - ix), fy = smooth(y - iy);
  const a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// km-ish coordinates
const KX = 81.4, KY = 111.2;

function fbm(lat, lon) {
  let x = lon * KX, y = lat * KY;
  // domain warp: bends the ridges so they read as geology, not a grid
  const wx = value(x / 23, y / 23, 5) - 0.5, wy = value(x / 23 + 9, y / 23 + 4, 6) - 0.5;
  x += wx * 7; y += wy * 7;
  let amp = 1, freq = 1 / 6, sum = 0, norm = 0;
  for (let o = 0; o < 6; o++) {
    // rotate each octave so the lattice of the value noise never lines up
    const a = 0.6 + o * 1.13, c = Math.cos(a), s = Math.sin(a);
    const u = (x * c - y * s) * freq + o * 7.3, w = (x * s + y * c) * freq - o * 3.1;
    const v = value(u, w, 17 + o);
    sum += amp * (o < 2 ? 1 - Math.abs(v * 2 - 1) : v); // ridged at large scale
    norm += amp;
    amp *= 0.5; freq *= 2.1;
  }
  return sum / norm; // 0..1
}

export function elevation(lat, lon) {
  const coast = 43.4 + (value(lon * 40, 3.5, 2) - 0.5) * 0.05 + (value(lon * 60, 1.5, 3) - 0.5) * 0.012;
  const north = Math.max(-0.2, Math.min(1, (coast - lat) / 0.5));
  const range = 520 + 1250 * Math.exp(-(((lon + 5.5) / 0.5) ** 2)) + 180 * Math.exp(-(((lon + 6.3) / 0.3) ** 2));
  const south = 1 - 0.25 * Math.max(0, (42.98 - lat) / 0.15);
  const base = north > 0 ? range * north * (2 - north) * south : north * 300;
  const n = fbm(lat, lon);
  const relief = north > 0 ? (n - 0.5) * 1150 * Math.min(1, north * 2.2) : 0;
  return base + relief;
}
