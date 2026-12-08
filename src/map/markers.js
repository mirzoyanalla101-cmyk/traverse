// The DOM layer above the canvas: real buttons that a keyboard can reach
// and a screen reader can read, in route order. Positioned with transforms
// each draw; hidden (display: none, so out of the tab order) when they are
// off-screen, beyond the drawn part of the route, or outside their zoom.
import { route } from '../data/generated/route.js';
import { ends } from '../data/places.js';
import { project } from '../geo/mercator.js';
import { worldToScreen } from '../geo/viewport.js';
import { kmNum } from '../lib/format.js';

const TYPES = {
  stage: { minZoom: 0 },
  hazard: { minZoom: 10 },
  stay: { minZoom: 10.8 },
  water: { minZoom: 11.5 },
  exit: { minZoom: 12 },
};

function list() {
  const out = [];
  for (const s of route.stages) {
    // the stage number sits at the middle of the stage
    out.push({ type: 'stage', n: s.n, c: s.chainage + s.distance / 2, href: `/stages/${s.n}`, text: String(s.n),
      label: `Stage ${s.n}: ${ends[s.n - 1].name} to ${ends[s.n].name}, ${kmNum(s.distance)} km` });
  }
  for (const f of route.features) {
    const st = route.stages[f.stage - 1];
    const c = st.chainage + (f.km == null ? st.distance : f.km * 1000);
    const where = f.km == null ? `end of stage ${f.stage}` : `stage ${f.stage}, km ${f.km}`;
    if (f.type === 'water') out.push({ type: 'water', stage: f.stage, c, ll: f.ll, href: `/stages/${f.stage}#water`, label: `Water: ${f.name}, ${where}` });
    if (f.type === 'stay') out.push({ type: 'stay', stage: f.stage, c, ll: f.ll, href: `/stay#${f.id.slice(2)}`, label: `Sleep: ${f.name}, ${where}` });
    if (f.type === 'exit') out.push({ type: 'exit', stage: f.stage, c, ll: f.ll, href: `/stages/${f.stage}#exits`, label: `Exit route, ${where}` });
    if (f.type === 'point' && (f.kind === 'ford' || f.kind === 'descent')) out.push({ type: 'hazard', stage: f.stage, c, ll: f.ll, href: '/safety', label: `Hazard: ${f.name}, ${where}` });
  }
  return out.sort((a, b) => a.c - b.c);
}

export function createMarkers(layer, onNavigate) {
  const items = list();
  for (const m of items) {
    const a = document.createElement('a');
    a.href = m.href;
    a.className = `mk mk-${m.type}`;
    a.setAttribute('aria-label', m.label);
    if (m.text) a.innerHTML = `<span aria-hidden="true">${m.text}</span>`;
    a.addEventListener('click', (e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onNavigate(m.href); } });
    a.style.display = 'none';
    layer.appendChild(a);
    m.el = a; m.shown = false;
  }
  return {
    items,
    // positions for stage markers come from the track, so call with a resolver
    update(st, positionOf) {
      const v = st.view, limit = st.drawProgress * route.total.distance;
      for (const m of items) {
        let show = v.zoom >= TYPES[m.type].minZoom && m.c <= limit;
        if (show && st.mode.type === 'stage' && m.type !== 'stage') show = Math.abs(m.stage - st.mode.n) <= 1;
        let x = 0, y = 0;
        if (show) {
          const w = m.type === 'stage' ? positionOf(m.n) : project(m.ll[0], m.ll[1]);
          if (!w) show = false;
          else { [x, y] = worldToScreen(v, w[0], w[1]); show = x > -20 && y > -20 && x < v.width + 20 && y < v.height + 20; }
        }
        if (show !== m.shown) { m.el.style.display = show ? '' : 'none'; m.shown = show; }
        if (show) {
          m.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
          m.el.classList.toggle('is-active', m.type === 'stage' && st.mode.type === 'stage' && st.mode.n === m.n);
          m.el.classList.toggle('is-small', v.zoom < 8.3);
        }
      }
    },
    // screen boxes the labels must not cover
    boxes(st, positionOf, scale) {
      const out = [];
      for (const m of items) {
        if (m.type !== 'stage') continue;
        const w = positionOf(m.n);
        if (!w) continue;
        const r = 13 / scale;
        out.push({ minX: w[0] - r, minY: w[1] - r, maxX: w[0] + r, maxY: w[1] + r });
      }
      return out;
    },
  };
}
