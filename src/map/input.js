// Pan, inertia, wheel zoom at the pointer, pinch, double-tap, keyboard.
// Handlers only change state and ask for a frame; they never draw.
import { panBy, zoomAt } from '../geo/viewport.js';
import { animate, cancel } from '../motion/loop.js';
import { motion } from '../motion/prefs.js';
import { flyTo, stopCamera } from './camera.js';

export function attachInput(engine, el) {
  const pts = new Map();
  let last = null, vel = [0, 0], samples = [], pinch = null, downAt = 0, moved = 0, lastTap = 0;
  const local = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  function onDown(e) {
    if (!engine.state.interactive) return;
    el.setPointerCapture(e.pointerId);
    stopCamera(engine); cancel('inertia');
    pts.set(e.pointerId, local(e));
    engine.state.engaged = true;
    if (pts.size === 1) { last = local(e); samples = []; downAt = performance.now(); moved = 0; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: engine.state.view.zoom, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
    }
  }

  function onMove(e) {
    if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') engine.hover(local(e)); return; }
    const p = local(e);
    pts.set(e.pointerId, p);
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let v = panBy(engine.state.view, mid[0] - pinch.mid[0], mid[1] - pinch.mid[1]);
      v = zoomAt(v, mid[0], mid[1], pinch.z + Math.log2(Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d));
      pinch.mid = mid; pinch.z = v.zoom; pinch.d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      engine.setView(v);
      return;
    }
    const dx = p[0] - last[0], dy = p[1] - last[1];
    moved += Math.abs(dx) + Math.abs(dy);
    last = p;
    samples.push([performance.now(), dx, dy]);
    engine.setView(panBy(engine.state.view, dx, dy));
  }

  function onUp(e) {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId);
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) { last = [...pts.values()][0]; return; }
    const now = performance.now();
    if (moved < 8 && now - downAt < 350) {
      if (now - lastTap < 320) { zoomIn(p, 1); lastTap = 0; } else { lastTap = now; engine.tap(p); }
      return;
    }
    // velocity from the last 80 ms of movement, in px per ms
    const recent = samples.filter((s) => now - s[0] < 80);
    if (recent.length > 1 && !motion.reduced) {
      const span = Math.max(16, now - recent[0][0]);
      vel = [recent.reduce((a, s) => a + s[1], 0) / span, recent.reduce((a, s) => a + s[2], 0) / span];
      animate('inertia', (t, dt) => {
        const decay = Math.exp(-dt / 325); // exponential decay, time constant 325 ms
        vel = [vel[0] * decay, vel[1] * decay];
        engine.setView(panBy(engine.state.view, vel[0] * dt, vel[1] * dt));
        return Math.hypot(vel[0], vel[1]) > 0.02;
      });
    }
  }

  function zoomIn(p, by) {
    const v = zoomAt(engine.state.view, p[0], p[1], engine.state.view.zoom + by);
    flyTo(engine, { cx: v.cx, cy: v.cy, zoom: v.zoom }, { duration: 300 });
  }

  function onWheel(e) {
    if (!engine.state.interactive) return;
    // cooperative: the page keeps scrolling unless the map is engaged or ctrl is held
    if (!engine.state.engaged && !e.ctrlKey && !e.metaKey) { engine.hint(); return; }
    e.preventDefault();
    stopCamera(engine); cancel('inertia');
    const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
    const p = local(e);
    engine.setView(zoomAt(engine.state.view, p[0], p[1], engine.state.view.zoom - e.deltaY * unit * 0.0022));
  }

  function onKey(e) {
    if (e.target !== el || !engine.state.interactive) return;
    const step = 80, v = engine.state.view, c = [v.width / 2, v.height / 2];
    const keys = {
      ArrowLeft: () => engine.setView(panBy(v, step, 0)), ArrowRight: () => engine.setView(panBy(v, -step, 0)),
      ArrowUp: () => engine.setView(panBy(v, 0, step)), ArrowDown: () => engine.setView(panBy(v, 0, -step)),
      '+': () => zoomIn(c, 1), '=': () => zoomIn(c, 1), '-': () => zoomIn(c, -1), _: () => zoomIn(c, -1),
      Home: () => engine.reset(), 0: () => engine.reset(),
    };
    const f = keys[e.key];
    if (f) { e.preventDefault(); engine.state.engaged = true; f(); }
  }

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pts.size) engine.hover(null); });
  el.addEventListener('wheel', onWheel, { passive: false });
  el.addEventListener('keydown', onKey);
  el.addEventListener('blur', () => { engine.state.engaged = false; });
}
