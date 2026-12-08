// Route data loading. The overview file holds every stage at low detail
// (levels 2 and 3); a stage file holds ONE stage at high detail (levels 0
// and 1) and is only fetched when that stage is shown.
import { makeTrack } from '../geo/track.js';
import { decodeTrack } from '../geo/codec.js';
import { project } from '../geo/mercator.js';
import { route } from '../data/generated/route.js';

const P = route.precision;
const store = { overview: null, stages: new Map(), pending: new Map(), hillshade: null };
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
export const onData = (f) => (listeners.add(f), () => listeners.delete(f));
export const data = store;

function line2d(encoded) {
  const flat = decodeTrack(encoded, P);
  const xy = new Float64Array((flat.length / 3) * 2);
  for (let i = 0; i < flat.length / 3; i++) {
    const [x, y] = project(flat[i * 3], flat[i * 3 + 1]);
    xy[i * 2] = x; xy[i * 2 + 1] = y;
  }
  return xy;
}

export function loadOverview() {
  if (store.overview || store.pending.has('o')) return store.pending.get('o');
  const p = fetch('/route/overview.json').then((r) => r.json()).then((o) => {
    store.overview = {
      stages: o.stages.map((s) => ({ n: s.n, l2: makeTrack(s.l2, P), l3: makeTrack(s.l3, P) })),
      alt: { l1: makeTrack(o.alt.l1, P), l3: makeTrack(o.alt.l3, P) },
      rivers: o.rivers.map((r) => ({ name: r.name, xy: line2d(r.line) })),
      coast: line2d(o.coast),
    };
    emit();
  });
  store.pending.set('o', p);
  return p;
}

export function loadStage(n) {
  const key = 's' + n;
  if (store.stages.has(n)) return Promise.resolve(store.stages.get(n));
  if (store.pending.has(key)) return store.pending.get(key);
  const p = fetch(`/route/stage-${String(n).padStart(2, '0')}.json`).then((r) => r.json()).then((s) => {
    const t = { n, l0: makeTrack(s.l0, P), l1: makeTrack(s.l1, P) };
    store.stages.set(n, t);
    emit();
    return t;
  });
  store.pending.set(key, p);
  return p;
}

export function loadHillshade() {
  if (store.hillshade || typeof Image === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const b = route.hillshade.bounds;
    const [x0, y0] = project(b.n, b.w), [x1, y1] = project(b.s, b.e);
    store.hillshade = { img, x0, y0, x1, y1 };
    emit();
  };
  img.src = '/route/hillshade.png';
}

// Best available track for a stage at a given tolerance (metres per pixel).
export function trackFor(n, mpp) {
  const hi = store.stages.get(n);
  // a level's tolerance should be about a pixel or less at this zoom
  if (hi && mpp < 6) return hi.l0;
  if (hi && mpp < 20) return hi.l1;
  const o = store.overview?.stages[n - 1];
  if (!o) return hi?.l0 ?? null;
  return mpp < 70 ? o.l2 : o.l3;
}
