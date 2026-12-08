// Web Mercator, written out by hand. World coordinates run 0..1 on both axes:
// x = 0 at 180°W, y = 0 at ~85.05°N. Multiply by 256 * 2^zoom to get pixels.
export const EARTH_RADIUS = 6378137; // metres, the WGS84 equatorial radius Web Mercator uses
export const MAX_LAT = 85.0511287798; // where the square world ends: y would be infinite at 90°

const D2R = Math.PI / 180;

export function project(lat, lon) {
  const clamped = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  const s = Math.sin(clamped * D2R);
  const x = (lon + 180) / 360;
  const y = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
  return [x, y];
}

export function unproject(x, y) {
  const lon = x * 360 - 180;
  const n = Math.PI - 2 * Math.PI * y;
  const lat = Math.atan(Math.sinh(n)) / D2R;
  return [lat, lon];
}

// Mercator stretches everything by 1 / cos(latitude). One world unit is the
// equator's length; at latitude φ the same unit only covers cos φ of that.
export function metresPerWorldUnit(lat) {
  return 2 * Math.PI * EARTH_RADIUS * Math.cos(lat * D2R);
}

// Linear scale factor (k) and area factor (k²) at a latitude.
export function scaleFactor(lat) {
  return 1 / Math.cos(lat * D2R);
}
export function areaFactor(lat) {
  const k = scaleFactor(lat);
  return k * k;
}
