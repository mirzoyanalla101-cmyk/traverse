// The map's DOM: canvas, focusable viewport, marker layer, cursor, callout,
// hint, attribution and zoom buttons.
import { route } from '../data/generated/route.js';
import { ends } from '../data/places.js';
import { kmNum, num } from '../lib/format.js';

export function buildDom() {
  const root = document.createElement('div');
  root.className = 'map';
  root.innerHTML = `
    <div class="map-viewport" tabindex="0" role="application" aria-roledescription="map" aria-label="Map of the whole trail" aria-describedby="map-help">
      <canvas aria-hidden="true"></canvas>
    </div>
    <p id="map-help" class="sr-only">Arrow keys pan, plus and minus zoom, Home resets. Tab moves through the stages and places on the map in route order.</p>
    <div class="map-layer"></div>
    <div class="map-cursor" aria-hidden="true" style="display:none"></div>
    <div class="map-callout" hidden></div>
    <div class="map-hint" aria-hidden="true">Use ctrl + scroll to zoom, or the buttons</div>
    <div class="map-zoom">
      <button type="button" data-z="1" aria-label="Zoom in">+</button>
      <button type="button" data-z="-1" aria-label="Zoom out">−</button>
      <button type="button" data-z="0" aria-label="Show the whole view">⤢</button>
    </div>
    <p class="map-attrib">Invented trail, synthetic terrain. Map drawn by this site.</p>`;
  return {
    root,
    viewport: root.querySelector('.map-viewport'),
    canvas: root.querySelector('canvas'),
    layer: root.querySelector('.map-layer'),
    cursor: root.querySelector('.map-cursor'),
    callout: root.querySelector('.map-callout'),
    zoom: root.querySelector('.map-zoom'),
  };
}

export function readColors(el) {
  const cs = getComputedStyle(el);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    paper: v('--paper'), ink: v('--ink'), ink2: v('--ink-2'), route: v('--route'), routeDim: v('--route-dim'),
    water: v('--water'), sea: v('--sea'), font: v('--font') || 'system-ui',
  };
}

export function showCallout(dom, p, n, onNavigate) {
  const s = route.stages[n - 1];
  const c = dom.callout;
  c.innerHTML = `<p><strong>Stage ${n}</strong>: ${ends[n - 1].name} to ${ends[n].name}</p>
    <p class="num">${kmNum(s.distance)} km · ↑ ${num(s.ascent)} m · ↓ ${num(s.descent)} m</p>
    <a href="/stages/${n}">Open stage ${n}</a> <button type="button" aria-label="Close">×</button>`;
  c.hidden = false;
  c.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
  c.querySelector('a').onclick = (e) => { e.preventDefault(); c.hidden = true; onNavigate(`/stages/${n}`); };
  c.querySelector('button').onclick = () => { c.hidden = true; };
  c.querySelector('a').focus({ preventScroll: true });
}

export function hideCallout(dom) { dom.callout.hidden = true; }
