// Great-circle distance on a sphere. The ground truth for every distance on
// the site: we never measure in projected units or screen pixels.
const R = 6371008.8; // mean Earth radius, metres
const D2R = Math.PI / 180;

export function haversine(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * D2R;
  const dLon = (lon2 - lon1) * D2R;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

// Cumulative distance along a list of [lat, lon, ...] points, in metres.
export function cumulative(points) {
  const out = new Float64Array(points.length);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    out[i] = out[i - 1] + haversine(a[0], a[1], b[0], b[1]);
  }
  return out;
}

export function lengthOf(points) {
  const c = cumulative(points);
  return c[c.length - 1] || 0;
}
