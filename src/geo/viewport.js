// The viewport model: a centre in world coordinates (Web Mercator, 0..1)
// and a zoom. scale = 256 * 2^zoom pixels per world unit. Every conversion
// between world and screen goes through these functions and nowhere else.
export const TILE = 256;
export const scaleOf = (zoom) => TILE * 2 ** zoom;

export function worldToScreen(v, x, y) {
  const s = scaleOf(v.zoom);
  return [(x - v.cx) * s + v.width / 2, (y - v.cy) * s + v.height / 2];
}

export function screenToWorld(v, sx, sy) {
  const s = scaleOf(v.zoom);
  return [v.cx + (sx - v.width / 2) / s, v.cy + (sy - v.height / 2) / s];
}

// Zoom so that the world point under (sx, sy) stays under (sx, sy).
export function zoomAt(v, sx, sy, zoom) {
  const [wx, wy] = screenToWorld(v, sx, sy);
  const s = scaleOf(zoom);
  return { ...v, zoom, cx: wx - (sx - v.width / 2) / s, cy: wy - (sy - v.height / 2) / s };
}

export function panBy(v, dx, dy) {
  const s = scaleOf(v.zoom);
  return { ...v, cx: v.cx - dx / s, cy: v.cy - dy / s };
}

// Fit a world-space box into the viewport with padding in pixels.
export function fit(box, width, height, pad = {}) {
  const { top = 24, right = 24, bottom = 24, left = 24 } = pad;
  const w = Math.max(1, width - left - right), h = Math.max(1, height - top - bottom);
  const bw = Math.max(box.maxX - box.minX, 1e-9), bh = Math.max(box.maxY - box.minY, 1e-9);
  const zoom = Math.log2(Math.min(w / (bw * TILE), h / (bh * TILE)));
  const s = scaleOf(zoom);
  // centre the box inside the padded area, not the whole viewport
  const cx = (box.minX + box.maxX) / 2 - (left - right) / 2 / s;
  const cy = (box.minY + box.maxY) / 2 - (top - bottom) / 2 / s;
  return { cx, cy, zoom };
}

export function clampView(v, bounds, minZoom, maxZoom) {
  const zoom = Math.max(minZoom, Math.min(maxZoom, v.zoom));
  const cx = Math.max(bounds.minX, Math.min(bounds.maxX, v.cx));
  const cy = Math.max(bounds.minY, Math.min(bounds.maxY, v.cy));
  return { ...v, zoom, cx, cy };
}

export function boxOf(xy, box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }) {
  for (let i = 0; i < xy.length; i += 2) {
    if (xy[i] < box.minX) box.minX = xy[i];
    if (xy[i] > box.maxX) box.maxX = xy[i];
    if (xy[i + 1] < box.minY) box.minY = xy[i + 1];
    if (xy[i + 1] > box.maxY) box.maxY = xy[i + 1];
  }
  return box;
}

export function growBox(b, f) {
  const dx = (b.maxX - b.minX) * f, dy = (b.maxY - b.minY) * f;
  return { minX: b.minX - dx, minY: b.minY - dy, maxX: b.maxX + dx, maxY: b.maxY + dy };
}
