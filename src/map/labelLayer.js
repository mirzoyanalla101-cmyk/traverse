// Decides which labels exist at this zoom, places them with the collision
// routine, and keeps the result until the zoom changes enough to matter.
import { placeLabels } from '../geo/labels.js';
import { project } from '../geo/mercator.js';
import { scaleOf } from '../geo/viewport.js';
import { ends, villages, peaks } from '../data/places.js';
import { route } from '../data/generated/route.js';
import { data } from './data.js';

const widthCache = new Map();
function measure(ctx, font, text) {
  const k = font + '|' + text;
  let w = widthCache.get(k);
  if (w == null) { ctx.font = font; w = ctx.measureText(text).width; widthCache.set(k, w); }
  return w;
}

function candidates(st) {
  const z = st.view.zoom, f = st.colors.font;
  const out = [];
  const add = (id, text, lat, lon, priority, font, kind, size) => {
    const [x, y] = project(lat, lon);
    out.push({ id, text, x, y, priority, font, kind, h: size + 4 });
  };
  ends.forEach((e, i) => {
    const endpoint = i === 0 || i === ends.length - 1;
    if (endpoint || (z >= 8.2 && e.kind === 'town') || z >= 9.3) add(e.id, e.name, e.lat, e.lon, endpoint ? 0 : 1, `600 ${z < 9 ? 12 : 14}px ${f}`, 'end', z < 9 ? 12 : 14);
  });
  if (z >= 9.6) peaks.forEach((p) => add(p.id, '▲ ' + p.name, p.lat, p.lon, 3, `italic 12px ${f}`, 'peak', 12));
  if (z >= 10) villages.forEach((p) => add(p.id, p.name, p.lat, p.lon, 4, `12px ${f}`, 'village', 12));
  if (z >= 10.5 && data.overview) data.overview.rivers.forEach((r) => {
    const i = Math.floor(r.xy.length / 4) * 2;
    out.push({ id: 'r-' + r.name, text: r.name, x: r.xy[i], y: r.xy[i + 1], priority: 5, font: `italic 12px ${f}`, kind: 'river', h: 16 });
  });
  if (z >= 12) for (const ft of route.features) {
    if (ft.type !== 'point' && ft.type !== 'water') continue;
    if (st.mode.type === 'stage' && Math.abs(ft.stage - st.mode.n) > 1) continue;
    add(ft.id, ft.name, ft.ll[0], ft.ll[1], ft.type === 'point' ? 6 : 7, `12px ${f}`, ft.type, 12);
  }
  for (const c of out) c.w = measure(st.ctx, c.font, c.text) + 2;
  return out;
}

export function createLabelLayer() {
  const memory = new Map();
  let placed = [], zoomPlaced = -1, key = '', at = [0, 0];
  return {
    // Recompute only when the zoom has moved by more than a fifth of a
    // level, or the data/mode changed. Panning never recomputes.
    get(st, reserved) {
      const k = `${st.mode.type}${st.mode.n}|${!!data.overview}|${st.colors.font}`;
      const scale = scaleOf(st.view.zoom), v = st.view;
      // a pan of more than half a screen can bring edge labels into view
      const moved = Math.hypot(v.cx - at[0], v.cy - at[1]) * scale > Math.min(v.width, v.height) / 2;
      if (Math.abs(v.zoom - zoomPlaced) > 0.2 || k !== key || moved) {
        const hw = v.width / 2 / scale, hh = v.height / 2 / scale;
        const res = placeLabels(candidates(st), {
          scale, gap: 7, memory, reserved: reserved(scale),
          // keep off the route, and inside the frame
          avoid: (a, b, c, d) => a < v.cx - hw || c > v.cx + hw || b < v.cy - hh || d > v.cy + hh || st.grid?.hitsBox(a, b, c, d),
        });
        at = [v.cx, v.cy];
        placed = res.map((l) => ({ ...l, ox: (l.box.minX - l.x) * scale, oy: (l.box.minY - l.y) * scale }));
        zoomPlaced = st.view.zoom; key = k;
      }
      return placed;
    },
    reset() { zoomPlaced = -1; },
  };
}
