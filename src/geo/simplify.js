// Ramer–Douglas–Peucker line simplification, iterative (no recursion depth
// limits on a 4,000-point track). Keep the point furthest from the chord
// between the ends; if it is further than the tolerance, split there and
// repeat on both halves, otherwise drop everything between the ends.
// Distances are measured in metres in a local equirectangular frame, which
// is accurate to well under 1% over a single stage.
const D2R = Math.PI / 180;
const M_PER_DEG = 111320;

function toLocal(points) {
  const lat0 = points[0][0] * D2R;
  const kx = M_PER_DEG * Math.cos(lat0);
  return points.map((p) => [p[1] * kx, p[0] * M_PER_DEG]);
}

function segDist2(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const x = a[0] + t * dx - p[0];
  const y = a[1] + t * dy - p[1];
  return x * x + y * y;
}

// Returns the indices of the points to keep, in order.
export function simplifyIndices(points, tolerance) {
  const n = points.length;
  if (n < 3) return points.map((_, i) => i);
  const local = toLocal(points);
  const keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;
  const tol2 = tolerance * tolerance;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxD = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = segDist2(local[i], local[first], local[last]);
      if (d > maxD) { maxD = d; index = i; }
    }
    if (index !== -1 && maxD > tol2) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(i);
  return out;
}

export function simplify(points, tolerance) {
  return simplifyIndices(points, tolerance).map((i) => points[i]);
}
