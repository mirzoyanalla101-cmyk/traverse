// Pure geometry for the elevation profile. Every stage uses the SAME
// vertical scale (1,100 m of height over the plot, unless a stage needs
// more), so a steep stage looks steep next to a gentle one, and the
// exaggeration factor stated on the page is true for all of them.
export const W = 1000, H = 300;
export const M = { l: 48, r: 8, t: 30, b: 26 };
const SPAN = 1100;
export { SPAN };

export function buildProfile(track) {
  const len = track.length;
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < track.n; i++) { min = Math.min(min, track.ele[i]); max = Math.max(max, track.ele[i]); }
  const span = Math.max(SPAN, Math.ceil((max - min + 150) / 100) * 100);
  // same span on every stage; the line sits in the middle of it
  const lo = Math.max(0, Math.floor((min - (span - (max - min)) / 2) / 100) * 100);
  const pw = W - M.l - M.r, ph = H - M.t - M.b;
  const x = (d) => M.l + (d / len) * pw;
  const y = (e) => M.t + ph - ((e - lo) / span) * ph;
  const dist = (px) => ((px - M.l) / pw) * len;
  // vertical exaggeration for a box of w x h pixels: horizontal metres per
  // pixel over vertical metres per pixel
  const exaggeration = (bw, bh) => Math.round((len / (bw * pw / W)) / (span / (bh * ph / H)));

  let line = '';
  for (let i = 0; i < track.n; i++) line += `${i ? 'L' : 'M'}${x(track.dist[i]).toFixed(1)} ${y(track.ele[i]).toFixed(1)}`;

  // gradient bands: resample every 200 m, shade each slice by steepness
  const bands = [];
  const step = 200; // gradient over 200 m: what a walker feels, not GPS jitter
  let j = 0;
  const eleAt = (d) => {
    while (j < track.n - 2 && track.dist[j + 1] < d) j++;
    const a = track.dist[j], b = track.dist[j + 1];
    const t = b > a ? Math.max(0, Math.min(1, (d - a) / (b - a))) : 0;
    return track.ele[j] + (track.ele[j + 1] - track.ele[j]) * t;
  };
  let prevE = eleAt(0);
  for (let d = step; d <= len + step - 1; d += step) {
    const d1 = Math.min(d, len), e1 = eleAt(d1);
    const grade = Math.abs(e1 - prevE) / Math.max(1, d1 - (d - step)) * 100;
    const band = grade < 5 ? 0 : grade < 10 ? 1 : grade < 15 ? 2 : 3;
    if (band) {
      const x0 = x(d - step), x1 = x(d1);
      bands.push({ band, d: `M${x0.toFixed(1)} ${y(prevE).toFixed(1)}L${x1.toFixed(1)} ${y(e1).toFixed(1)}L${x1.toFixed(1)} ${H - M.b}L${x0.toFixed(1)} ${H - M.b}Z` });
    }
    prevE = e1;
  }
  const yTicks = [];
  for (let v = Math.ceil(lo / 200) * 200; v <= lo + span; v += 200) if (y(v) < H - M.b - 14) yTicks.push({ v, y: y(v) });
  const kmStep = len > 20000 ? 5 : 2;
  const xTicks = [];
  for (let k = 0; k * 1000 <= len - 400; k += kmStep) xTicks.push({ v: k, x: x(k * 1000) });
  return { x, y, dist, line, bands, yTicks, xTicks, exaggeration };
}
