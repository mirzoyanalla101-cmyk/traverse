// A uniform grid spatial index over line segments, in world coordinates.
// Why a grid is enough: a trail is a line, so its segments are spread
// thinly and evenly over the cells it passes through. A tap touches a
// handful of cells, each holding a few dozen segments, so a query costs the
// same whether the route has 1,000 points or 80,000. A tree would only pay
// off for data that clusters, which a walking route does not.
export function createGrid(cellSize) {
  const cells = new Map();
  const segs = []; // [ax, ay, bx, by, trackId, index]
  const key = (cx, cy) => cx * 73856093 ^ cy * 19349663;

  function add(xy, trackId) {
    for (let i = 0; i + 3 < xy.length; i += 2) {
      const ax = xy[i], ay = xy[i + 1], bx = xy[i + 2], by = xy[i + 3];
      const id = segs.length;
      segs.push([ax, ay, bx, by, trackId, i / 2]);
      const x0 = Math.floor(Math.min(ax, bx) / cellSize), x1 = Math.floor(Math.max(ax, bx) / cellSize);
      const y0 = Math.floor(Math.min(ay, by) / cellSize), y1 = Math.floor(Math.max(ay, by) / cellSize);
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
        const k = key(cx, cy);
        let list = cells.get(k);
        if (!list) cells.set(k, (list = []));
        list.push(id);
      }
    }
  }

  function candidates(minX, minY, maxX, maxY) {
    const out = new Set();
    for (let cx = Math.floor(minX / cellSize); cx <= Math.floor(maxX / cellSize); cx++)
      for (let cy = Math.floor(minY / cellSize); cy <= Math.floor(maxY / cellSize); cy++) {
        const list = cells.get(key(cx, cy));
        if (list) for (const id of list) out.add(id);
      }
    return out;
  }

  // Nearest point on any segment within radius r of (x, y).
  function nearest(x, y, r) {
    let best = null, bestD = r * r;
    for (const id of candidates(x - r, y - r, x + r, y + r)) {
      const [ax, ay, bx, by, trackId, index] = segs[id];
      const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
      let t = len2 ? ((x - ax) * dx + (y - ay) * dy) / len2 : 0;
      t = Math.max(0, Math.min(1, t));
      const px = ax + t * dx - x, py = ay + t * dy - y, d = px * px + py * py;
      if (d <= bestD) { bestD = d; best = { trackId, index, t, distance: Math.sqrt(d) }; }
    }
    return best;
  }

  // Does any segment pass through this box? (used to keep labels off the route)
  function hitsBox(minX, minY, maxX, maxY) {
    for (const id of candidates(minX, minY, maxX, maxY)) {
      const [ax, ay, bx, by] = segs[id];
      if (segmentHitsBox(ax, ay, bx, by, minX, minY, maxX, maxY)) return true;
    }
    return false;
  }

  return { add, nearest, hitsBox, get size() { return segs.length; }, get cellCount() { return cells.size; } };
}

function segmentHitsBox(ax, ay, bx, by, minX, minY, maxX, maxY) {
  // Liang–Barsky clipping: does the segment survive being clipped to the box?
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  const p = [-dx, dx, -dy, dy], q = [ax - minX, maxX - ax, ay - minY, maxY - ay];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    const r = q[i] / p[i];
    if (p[i] < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
