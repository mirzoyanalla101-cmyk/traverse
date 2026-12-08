// Compact track encoding: round to fixed decimals, store each value as the
// difference from the previous point, zig-zag the sign into the low bit and
// write it as 5-bit chunks in printable ASCII (the same idea as Google's
// encoded polyline, written from scratch and extended to a third value).
// Walking tracks move in tiny steps, so most deltas fit in one or two chars.

function writeInt(n, out) {
  let v = n < 0 ? ~(n << 1) : n << 1;
  while (v >= 0x20) {
    out.push(String.fromCharCode((0x20 | (v & 0x1f)) + 63));
    v >>= 5;
  }
  out.push(String.fromCharCode(v + 63));
}

// points: [[lat, lon, ele]], coordinates rounded to `precision` decimals,
// elevation to whole metres.
export function encodeTrack(points, precision = 5) {
  const f = 10 ** precision;
  const out = [];
  let pLat = 0, pLon = 0, pEle = 0;
  for (const p of points) {
    const lat = Math.round(p[0] * f);
    const lon = Math.round(p[1] * f);
    const ele = Math.round(p[2] ?? 0);
    writeInt(lat - pLat, out);
    writeInt(lon - pLon, out);
    writeInt(ele - pEle, out);
    pLat = lat; pLon = lon; pEle = ele;
  }
  return out.join('');
}

// Returns a flat Float64Array [lat, lon, ele, lat, lon, ele, ...]
export function decodeTrack(str, precision = 5) {
  const f = 10 ** precision;
  const vals = [];
  let i = 0;
  while (i < str.length) {
    let result = 0, shift = 0, b;
    do {
      b = str.charCodeAt(i++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    vals.push(result & 1 ? ~(result >> 1) : result >> 1);
  }
  const n = vals.length / 3;
  const out = new Float64Array(vals.length);
  let lat = 0, lon = 0, ele = 0;
  for (let k = 0; k < n; k++) {
    lat += vals[k * 3]; lon += vals[k * 3 + 1]; ele += vals[k * 3 + 2];
    out[k * 3] = lat / f;
    out[k * 3 + 1] = lon / f;
    out[k * 3 + 2] = ele;
  }
  return out;
}
