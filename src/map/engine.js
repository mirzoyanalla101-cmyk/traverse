// The map engine: one per page load, created above the router so it
// survives navigation. Owns the canvas, the DOM marker layer, the view and
// the mode; everything else (drawing, labels, input, camera) is delegated.
import { fit, clampView, boxOf, growBox, screenToWorld, scaleOf } from '../geo/viewport.js';
import { project } from '../geo/mercator.js';
import { pointAt } from '../geo/track.js';
import { createGrid } from '../geo/grid.js';
import { request } from '../motion/loop.js';
import { route } from '../data/generated/route.js';
import { data, onData, loadOverview, loadStage, loadHillshade, trackFor } from './data.js';
import { draw, drawLabels, mppAt } from './render.js';
import { createLabelLayer } from './labelLayer.js';
import { createMarkers } from './markers.js';
import { attachInput } from './input.js';
import { flyTo } from './camera.js';
import { cursor, onCursor, setCursor } from './cursor.js';
import { buildDom, readColors, showCallout, hideCallout } from './dom.js';

export function createMapEngine({ onNavigate }) {
  const dom = buildDom();
  const st = {
    view: { cx: 0.485, cy: 0.37, zoom: 8, width: 0, height: 0 }, mode: { type: 'overview' },
    drawProgress: 1, interactive: true, engaged: false, flying: false, userMoved: false,
    ctx: dom.canvas.getContext('2d'), dpr: 1, colors: null, grid: null,
  };
  const labels = createLabelLayer();
  const markers = createMarkers(dom.layer, (href) => onNavigate(href));
  let bounds = null, minZoom = 5;

  const stageMid = (n) => { const t = trackFor(n, 200); return t ? (({ x, y }) => [x, y])(pointAt(t, t.length / 2)) : null; };

  function viewFor(mode) {
    const w = st.view.width || 360, h = st.view.height || 360;
    let box;
    if (mode.type === 'stage' && data.overview) box = growBox(boxOf(data.overview.stages[mode.n - 1].l2.xy), 0.14);
    else if (mode.type === 'stage') { const s = route.stages[mode.n - 1]; box = growBox(boxOf([...project(...s.start), ...project(...s.end)]), 0.3); }
    else if (data.overview) box = boxOf(Float64Array.from(data.overview.stages.flatMap((s) => [...s.l3.xy])));
    else box = boxOf([...project(...route.stages[0].start), ...project(...route.stages[19].end)]);
    const pad = Math.max(14, Math.min(w, h) * 0.06);
    return fit(box, w, h, { top: pad, right: pad, bottom: pad + 18, left: pad });
  }

  function rebuildIndex() {
    if (!data.overview) return;
    const g = createGrid(0.00005);
    for (const s of data.overview.stages) g.add((data.stages.get(s.n)?.l0 ?? s.l2).xy, s.n);
    st.grid = g;
    const all = boxOf(Float64Array.from(data.overview.stages.flatMap((s) => [...s.l3.xy])));
    bounds = growBox(all, 0.2);
    minZoom = fit(all, st.view.width || 360, st.view.height || 360).zoom - 1.2;
    labels.reset();
  }

  function frame() {
    if (!st.view.width) return;
    if (!st.colors) st.colors = readColors(dom.root);
    draw(st);
    if (data.overview) drawLabels(st, labels.get(st, (scale) => markers.boxes(st, stageMid, scale)));
    markers.update(st, stageMid);
    placeCursor();
  }
  const invalidate = () => request('map-draw', frame);

  function placeCursor() {
    const t = cursor.stage ? trackFor(cursor.stage, mppAt(st.view.zoom)) : null;
    if (!t || cursor.dist == null) { dom.cursor.style.display = 'none'; return; }
    const p = pointAt(t, Math.min(cursor.dist, t.length));
    const s = scaleOf(st.view.zoom);
    dom.cursor.style.display = '';
    dom.cursor.style.transform = `translate(${(p.x - st.view.cx) * s + st.view.width / 2}px, ${(p.y - st.view.cy) * s + st.view.height / 2}px)`;
  }

  function hit(p, radiusPx) {
    if (!st.grid) return null;
    const [wx, wy] = screenToWorld(st.view, p[0], p[1]);
    const h = st.grid.nearest(wx, wy, radiusPx / scaleOf(st.view.zoom));
    if (!h) return null;
    const t = data.stages.get(h.trackId)?.l0 ?? data.overview.stages[h.trackId - 1].l2;
    const d = t.dist[h.index] + (t.dist[Math.min(t.n - 1, h.index + 1)] - t.dist[h.index]) * h.t;
    return { stage: h.trackId, dist: d };
  }

  const api = {
    root: dom.root, state: st, invalidate,
    setView(v, { clamp = true } = {}) {
      st.view = clamp && bounds ? clampView(v, bounds, minZoom, 16) : v;
      if (!st.flying) st.userMoved = true;
      invalidate();
    },
    setMode(mode, { animate = true } = {}) {
      const changed = mode.type !== st.mode.type || mode.n !== st.mode.n;
      st.mode = mode; st.userMoved = false; hideCallout(dom);
      if (mode.type === 'stage') loadStage(mode.n);
      dom.viewport.setAttribute('aria-label', mode.type === 'stage' ? `Map of stage ${mode.n}` : 'Map of the whole trail');
      const target = viewFor(mode);
      if (animate && changed && st.view.width) flyTo(api, target);
      else { st.view = { ...st.view, ...target }; invalidate(); }
      st.userMoved = false;
    },
    reset() { flyTo(api, viewFor(st.mode)); st.userMoved = false; },
    setDrawProgress(p) { if (p !== st.drawProgress) { st.drawProgress = p; invalidate(); } },
    // On a narrow screen the whole trail is too small to read, so while it
    // draws itself the camera follows the head of the line at a closer zoom,
    // then pulls back to the whole route at the end. Scroll-linked only.
    followHead(p) {
      const o = data.overview;
      if (!o || st.view.width >= 600) return;
      const all = viewFor({ type: 'overview' });
      if (p >= 0.995) { if (st.view.zoom !== all.zoom) flyTo(api, all, { duration: 420 }); return; }
      const d = p * route.total.distance;
      const s = route.stages.find((x) => d <= x.chainage + x.distance) ?? route.stages[19];
      const t = o.stages[s.n - 1].l3;
      const head = pointAt(t, d - s.chainage);
      const zoom = all.zoom + 1.3, half = st.view.width / 2 / scaleOf(zoom);
      const box = boxOf(Float64Array.from(o.stages.flatMap((x) => [...x.l3.xy])));
      const cx = Math.max(box.minX + half * 0.6, Math.min(box.maxX - half * 0.6, head.x));
      st.flying = false;
      st.view = { ...st.view, cx, cy: head.y, zoom };
      invalidate();
    },
    setInteractive(b) { st.interactive = b; dom.root.classList.toggle('is-static', !b); },
    tap(p) {
      const h = hit(p, 22);
      if (!h) { hideCallout(dom); return; }
      if (st.mode.type === 'stage' && h.stage === st.mode.n) { setCursor(h.stage, h.dist, 'map'); return; }
      showCallout(dom, p, h.stage, onNavigate);
    },
    hover(p) {
      if (st.mode.type !== 'stage') return;
      const h = p && hit(p, 28);
      if (h && h.stage === st.mode.n) setCursor(h.stage, h.dist, 'map');
    },
    hint() { dom.root.classList.add('show-hint'); clearTimeout(api._h); api._h = setTimeout(() => dom.root.classList.remove('show-hint'), 1500); },
    resize(w, h) {
      st.dpr = Math.min(2, window.devicePixelRatio || 1);
      dom.canvas.width = Math.round(w * st.dpr); dom.canvas.height = Math.round(h * st.dpr);
      const first = !st.view.width;
      st.view = { ...st.view, width: w, height: h };
      if (first || !st.userMoved) st.view = { ...st.view, ...viewFor(st.mode) };
      rebuildIndex();
      invalidate();
    },
  };
  onData(() => { rebuildIndex(); if (!st.userMoved && !st.flying) st.view = { ...st.view, ...viewFor(st.mode) }; invalidate(); });
  onCursor(() => placeCursor());
  attachInput(api, dom.viewport);
  dom.zoom.addEventListener('click', (e) => {
    const z = e.target.closest('button')?.dataset.z;
    if (z == null) return;
    if (z === '0') api.reset();
    else flyTo(api, { cx: st.view.cx, cy: st.view.cy, zoom: Math.max(minZoom, Math.min(16, st.view.zoom + Number(z))) }, { duration: 300 });
  });
  new ResizeObserver(([e]) => api.resize(e.contentRect.width, e.contentRect.height)).observe(dom.root);
  loadOverview().then(() => setTimeout(loadHillshade, 300));
  return api;
}
