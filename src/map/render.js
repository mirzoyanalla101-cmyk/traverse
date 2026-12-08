// Draws the map on the canvas, in cartographic order: paper, sea,
// hillshade, rivers, alternative route, route, cursor, labels. Reads only
// the engine state; never touches the DOM layout.
import { worldToScreen, scaleOf } from '../geo/viewport.js';
import { metresPerWorldUnit } from '../geo/mercator.js';
import { indexAt } from '../geo/track.js';
import { data, trackFor } from './data.js';
import { route } from '../data/generated/route.js';

export const mppAt = (zoom) => metresPerWorldUnit(43.1) / scaleOf(zoom);

function path(ctx, v, xy, from = 0, to = xy.length / 2 - 1) {
  const s = scaleOf(v.zoom), ox = v.width / 2 - v.cx * s, oy = v.height / 2 - v.cy * s;
  ctx.moveTo(xy[from * 2] * s + ox, xy[from * 2 + 1] * s + oy);
  for (let i = from + 1; i <= to; i++) ctx.lineTo(xy[i * 2] * s + ox, xy[i * 2 + 1] * s + oy);
  return { s, ox, oy };
}

export function draw(st) {
  const { ctx, view: v, colors: c, dpr } = st;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = c.paper;
  ctx.fillRect(0, 0, v.width, v.height);
  const o = data.overview;
  if (!o) return;
  const mpp = mppAt(v.zoom);

  // sea: the coastline closed along the top of the world
  ctx.beginPath();
  path(ctx, v, o.coast);
  const [, topY] = worldToScreen(v, 0, o.coast[1] - 0.01);
  const [rx] = worldToScreen(v, o.coast[o.coast.length - 2], 0), [lx] = worldToScreen(v, o.coast[0], 0);
  ctx.lineTo(rx, topY); ctx.lineTo(lx, topY); ctx.closePath();
  ctx.fillStyle = c.sea; ctx.fill();

  const h = data.hillshade;
  if (h) {
    const [x0, y0] = worldToScreen(v, h.x0, h.y0), [x1, y1] = worldToScreen(v, h.x1, h.y1);
    ctx.globalCompositeOperation = 'multiply';
    // strongest at the overview, fading as it is enlarged past its resolution
    ctx.globalAlpha = Math.max(0.28, Math.min(0.75, 0.75 - (v.zoom - 9) * 0.12));
    ctx.drawImage(h.img, x0, y0, x1 - x0, y1 - y0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (v.zoom >= 8.5) {
    ctx.strokeStyle = c.water; ctx.lineWidth = v.zoom > 11 ? 2 : 1.25;
    for (const r of o.rivers) { ctx.beginPath(); path(ctx, v, r.xy); ctx.stroke(); }
  }
  const alt = st.mode.type === 'stage' && st.mode.n === 10 || v.zoom >= 10.5;
  if (alt) {
    const t = mpp < 20 ? o.alt.l1 : o.alt.l3;
    ctx.setLineDash([6, 5]); ctx.strokeStyle = c.ink; ctx.lineWidth = 2;
    ctx.beginPath(); path(ctx, v, t.xy); ctx.stroke(); ctx.setLineDash([]);
  }
  drawRoute(st, mpp);
}

function drawRoute(st, mpp) {
  const { ctx, view: v, colors: c } = st;
  const limit = st.drawProgress * route.total.distance;
  const active = st.mode.type === 'stage' ? st.mode.n : null;
  const base = v.zoom < 8 ? 2.5 : v.zoom < 11 ? 3.5 : 4.5;
  const passes = [];
  for (const s of route.stages) {
    if (s.chainage >= limit) break;
    const t = trackFor(s.n, mpp);
    if (!t) continue;
    const end = s.chainage + s.distance <= limit ? t.n - 1 : indexAt(t, limit - s.chainage);
    if (end < 1) continue;
    passes.push({ t, end, on: active == null || active === s.n });
  }
  // casing first (all), then line, so crossings stay readable
  for (const pass of [0, 1]) {
    for (const p of passes) {
      const w = (p.on && active ? base + 1.5 : base);
      ctx.lineWidth = pass ? w : w + 3.5;
      ctx.strokeStyle = pass ? (p.on ? c.route : c.routeDim) : c.paper;
      ctx.beginPath(); path(ctx, v, p.t.xy, 0, p.end); ctx.stroke();
    }
  }
  // the moving head of the line while it draws itself
  if (st.drawProgress < 1 && passes.length) {
    const last = passes[passes.length - 1];
    const s = scaleOf(v.zoom);
    const x = (last.t.xy[last.end * 2] - v.cx) * s + v.width / 2, y = (last.t.xy[last.end * 2 + 1] - v.cy) * s + v.height / 2;
    ctx.fillStyle = c.route; ctx.beginPath(); ctx.arc(x, y, base + 2, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawLabels(st, placed) {
  const { ctx, view: v, colors: c } = st;
  ctx.textBaseline = 'top';
  for (const l of placed) {
    const [x, y] = worldToScreen(v, l.x, l.y);
    const tx = x + l.ox, ty = y + l.oy;
    ctx.font = l.font;
    ctx.lineWidth = 3; ctx.strokeStyle = c.paper; ctx.strokeText(l.text, tx, ty + 1);
    ctx.fillStyle = l.kind === 'river' ? c.water : c.ink;
    ctx.fillText(l.text, tx, ty + 1);
  }
}
