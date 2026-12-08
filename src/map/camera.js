// The camera move between views. Centre and zoom are interpolated over
// ~500 ms with a decelerating ease. Zoom is interpolated LINEARLY IN ZOOM,
// which is logarithmic in scale (scale = 256 * 2^zoom): every equal slice of
// time multiplies the scale by the same factor, so the motion looks steady.
// Interpolating the scale itself (mode 'linear-scale', for comparison in the
// dev overlay) spends almost all the time at the small end and then lurches.
import { animate, cancel } from '../motion/loop.js';
import { easeOutCubic } from '../motion/easing.js';
import { motion } from '../motion/prefs.js';

export const cameraOptions = { interp: 'log' };

export function flyTo(engine, target, { duration = 520 } = {}) {
  const from = { ...engine.state.view };
  cancel('camera');
  if (motion.reduced || duration <= 0) { engine.setView({ ...from, ...target }); return; }
  const t0 = performance.now();
  engine.state.flying = true;
  animate('camera', (now) => {
    const raw = Math.min(1, (now - t0) / duration);
    const t = easeOutCubic(raw);
    let zoom;
    if (cameraOptions.interp === 'log') zoom = from.zoom + (target.zoom - from.zoom) * t;
    else {
      const s0 = 2 ** from.zoom, s1 = 2 ** target.zoom;
      zoom = Math.log2(s0 + (s1 - s0) * t);
    }
    engine.setView({ ...engine.state.view, cx: from.cx + (target.cx - from.cx) * t, cy: from.cy + (target.cy - from.cy) * t, zoom }, { clamp: false });
    if (raw >= 1) { engine.state.flying = false; return false; }
    return true;
  });
}

export function stopCamera(engine) {
  cancel('camera');
  engine.state.flying = false;
}
