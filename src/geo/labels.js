// Label placement without collisions. Labels are placed in priority order;
// each tries up to four positions around its point and takes the first that
// overlaps nothing already placed and does not cover the route. Placement is
// done in WORLD units at a given zoom, so panning never changes the result
// (no flicker), and each label tries last time's winning position first so
// small zoom changes keep labels where they were.
const OFFSETS = [
  (w, h, g) => [g, -h / 2],          // right
  (w, h, g) => [-w - g, -h / 2],     // left
  (w, h, g) => [-w / 2, -h - g],     // above
  (w, h, g) => [-w / 2, g],          // below
];

// items: [{ id, x, y (world), w, h (px), priority }]
// options: { scale, gap, avoid(minX, minY, maxX, maxY) -> bool, memory: Map }
export function placeLabels(items, { scale, gap = 6, avoid, memory = new Map(), reserved = [] }) {
  const placed = [];
  const boxes = reserved.slice();
  const sorted = items.slice().sort((a, b) => a.priority - b.priority);
  for (const it of sorted) {
    const w = it.w / scale, h = it.h / scale, g = gap / scale;
    const prev = memory.get(it.id);
    const order = prev != null ? [prev, ...[0, 1, 2, 3].filter((i) => i !== prev)] : [0, 1, 2, 3];
    for (const k of order) {
      const [ox, oy] = OFFSETS[k](w, h, g);
      const box = { minX: it.x + ox, minY: it.y + oy, maxX: it.x + ox + w, maxY: it.y + oy + h };
      if (boxes.some((b) => overlaps(b, box))) continue;
      if (avoid && avoid(box.minX, box.minY, box.maxX, box.maxY)) continue;
      boxes.push(box);
      memory.set(it.id, k);
      placed.push({ ...it, box, k });
      break;
    }
  }
  return placed;
}

export function overlaps(a, b) {
  return a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
}
