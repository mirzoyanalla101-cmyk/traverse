// THE ONE SCROLL LISTENER. Passive. On scroll it only records scrollY and
// asks the loop for a frame; trackers compute their progress from cached
// measurements (taken on resize and after fonts load), so nothing reads
// layout during a frame.
import { request } from './loop.js';
import { progress } from './easing.js';

const trackers = new Set(); // { el, onProgress, top, height, last }
let y = 0;
let vh = 0;
let installed = false;

function measure() {
  vh = window.innerHeight;
  y = window.scrollY;
  for (const t of trackers) {
    const r = t.el.getBoundingClientRect();
    t.top = r.top + y;
    t.height = r.height;
  }
  update();
}

function update() {
  for (const t of trackers) {
    // 0 when the element's top reaches the top of the viewport,
    // 1 when its bottom reaches the bottom of the viewport
    const p = progress(y, t.top, t.top + t.height - vh);
    if (p !== t.last) { t.last = p; t.onProgress(p); }
  }
}

function install() {
  if (installed) return;
  installed = true;
  window.addEventListener('scroll', () => { y = window.scrollY; request('scroll', update); }, { passive: true });
  window.addEventListener('resize', () => request('scroll-measure', measure), { passive: true });
  document.fonts?.ready.then(() => request('scroll-measure', measure));
}

export function trackScroll(el, onProgress) {
  install();
  const t = { el, onProgress, top: 0, height: 0, last: -1 };
  trackers.add(t);
  request('scroll-measure', measure);
  return () => trackers.delete(t);
}

export const remeasure = () => request('scroll-measure', measure);
export const scrollStats = () => ({ trackers: trackers.size });
