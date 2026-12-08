// THE ONE ANIMATION LOOP. Callbacks register for the next frame; the loop
// runs only while something is registered, and the registry empties itself
// every frame (a callback that wants another frame asks again). Nothing in
// here reads layout. Frame times are kept for the dev overlay.
const queue = new Map(); // key -> fn(now, dt)
let rafId = 0;
let last = 0;
export const stats = { frames: 0, avg: 0, worst: 0, subscribers: 0, recent: [] };

function frame(now) {
  rafId = 0;
  const dt = last ? now - last : 16.7;
  last = now;
  const jobs = [...queue.values()];
  stats.subscribers = jobs.length;
  queue.clear();
  const t0 = performance.now();
  for (const fn of jobs) fn(now, dt);
  const cost = performance.now() - t0;
  stats.frames++;
  stats.recent.push(dt);
  if (stats.recent.length > 120) stats.recent.shift();
  stats.avg = stats.recent.reduce((a, b) => a + b, 0) / stats.recent.length;
  stats.worst = Math.max(...stats.recent);
  stats.work = cost;
  if (queue.size) rafId = requestAnimationFrame(frame);
  else last = 0;
}

// Ask for `fn` to run on the next frame. Same key = runs once.
export function request(key, fn) {
  queue.set(key, fn);
  if (!rafId) rafId = requestAnimationFrame(frame);
}

export function cancel(key) { queue.delete(key); }

// Run fn every frame until it returns false.
export function animate(key, fn) {
  const step = (now, dt) => { if (fn(now, dt) !== false) request(key, step); };
  request(key, step);
  return () => cancel(key);
}
