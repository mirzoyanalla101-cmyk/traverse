// The linked-highlight cursor: a position along one stage, shared by the
// map and the elevation profile. A tiny pub/sub, deliberately outside React
// so a finger dragging along the profile never causes a render.
const subs = new Set();
export const cursor = { stage: null, dist: null, source: null };
export function setCursor(stage, dist, source) {
  cursor.stage = stage; cursor.dist = dist; cursor.source = source;
  subs.forEach((f) => f(cursor));
}
export const clearCursor = (source) => setCursor(null, null, source);
export const onCursor = (f) => (subs.add(f), () => subs.delete(f));
