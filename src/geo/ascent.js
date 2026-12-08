// Cumulative ascent is the sum of every climb along the way, not the
// difference between the highest and lowest points: a stage that goes up
// 400 m, down 300 m and up 400 m again has 800 m of ascent and only 500 m
// of relief. Summing every positive step of raw GPS data is wrong the other
// way - elevation noise of a few metres turns flat ground into hundreds of
// phantom metres. So we use a dead band: a change only counts once it has
// moved `threshold` metres from the last accepted level.
export function climb(eles, threshold = 5) {
  let ascent = 0;
  let descent = 0;
  if (!eles.length) return { ascent, descent };
  let level = eles[0];
  for (let i = 1; i < eles.length; i++) {
    const d = eles[i] - level;
    if (d >= threshold) { ascent += d; level = eles[i]; }
    else if (d <= -threshold) { descent -= d; level = eles[i]; }
  }
  return { ascent: Math.round(ascent), descent: Math.round(descent) };
}

// Moving average over `window` points (centred). GPS elevation noise is
// high-frequency; real hills are not, so a ~75 m window removes the first
// and keeps the second.
export function smoothElevations(eles, window = 15) {
  const n = eles.length, half = Math.floor(window / 2);
  const out = new Float64Array(n);
  let sum = 0, count = 0, lo = 0, hi = -1;
  for (let i = 0; i < n; i++) {
    while (hi < Math.min(n - 1, i + half)) { sum += eles[++hi]; count++; }
    while (lo < i - half) { sum -= eles[lo++]; count--; }
    out[i] = sum / count;
  }
  return out;
}

// What the site publishes: smooth, then dead band.
export function trailClimb(eles) {
  return climb(smoothElevations(eles, 15), 3);
}

export function naiveClimb(eles) {
  let ascent = 0, descent = 0;
  for (let i = 1; i < eles.length; i++) {
    const d = eles[i] - eles[i - 1];
    if (d > 0) ascent += d; else descent -= d;
  }
  return { ascent: Math.round(ascent), descent: Math.round(descent) };
}

// Cumulative ascent and descent sampled every `step` metres along a track,
// with the same smoothing and dead band as trailClimb, so a planner can ask
// "how much climbing between km 4.5 and km 11" without the whole track.
export function climbProfile(dist, eles, step = 500, threshold = 3) {
  const sm = smoothElevations(eles, 15);
  const up = [0], down = [0];
  let ascent = 0, descent = 0, level = sm[0], next = step;
  for (let i = 1; i < sm.length; i++) {
    const d = sm[i] - level;
    if (d >= threshold) { ascent += d; level = sm[i]; }
    else if (d <= -threshold) { descent -= d; level = sm[i]; }
    while (dist[i] >= next) { up.push(Math.round(ascent)); down.push(Math.round(descent)); next += step; }
  }
  up.push(Math.round(ascent)); down.push(Math.round(descent));
  return { up, down };
}
