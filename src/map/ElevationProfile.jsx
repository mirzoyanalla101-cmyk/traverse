// Height against distance for one stage, drawn as SVG from the track.
// Linked to the map through the shared cursor: dragging here moves a marker
// on the map, hovering the route there moves the line here. The hot path is
// imperative (no React state), so it stays stuck to the finger.
import { useEffect, useMemo, useRef, useState } from 'react';
import { cursor, onCursor, setCursor } from './cursor.js';
import { pointAt } from '../geo/track.js';
import { buildProfile, W, H, M } from './profileGeometry.js';
import { useStageTrack } from '../components/useStageTrack.js';
import { kmNum, num } from '../lib/format.js';

const pct = (v, of) => `${(v / of) * 100}%`;

export default function ElevationProfile({ n }) {
  const track = useStageTrack(n);
  const g = useMemo(() => (track ? buildProfile(track) : null), [track]);
  const [size, setSize] = useState(null);
  const box = useRef(null), cur = useRef(null), dot = useRef(null), label = useRef(null), rect = useRef(null);

  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => { rect.current = null; setSize([e.contentRect.width, e.contentRect.height]); });
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [g]);

  useEffect(() => {
    if (!g) return;
    const show = (c) => {
      if (!cur.current) return;
      const on = c.stage === n && c.dist != null;
      cur.current.style.display = dot.current.style.display = label.current.style.display = on ? '' : 'none';
      if (!on) return;
      const p = pointAt(track, c.dist);
      const x = pct(g.x(c.dist), W);
      cur.current.setAttribute('x1', g.x(c.dist)); cur.current.setAttribute('x2', g.x(c.dist));
      dot.current.style.left = x; dot.current.style.top = pct(g.y(p.ele), H);
      const txt = `km ${kmNum(c.dist)} · ${num(p.ele)} m`;
      label.current.textContent = txt;
      label.current.style.left = x;
      label.current.classList.toggle('flip', g.x(c.dist) > W * 0.7);
      box.current.setAttribute('aria-valuenow', (c.dist / 1000).toFixed(1));
      box.current.setAttribute('aria-valuetext', txt);
    };
    show(cursor);
    return onCursor(show);
  }, [g, n, track]);

  if (!g) return <div className="profile profile-loading" aria-hidden="true" />;

  const distAt = (e) => {
    if (!rect.current) rect.current = box.current.getBoundingClientRect();
    const r = rect.current;
    return Math.max(0, Math.min(track.length, g.dist(((e.clientX - r.left) / r.width) * W)));
  };
  const onDown = (e) => { rect.current = box.current.getBoundingClientRect(); e.currentTarget.setPointerCapture(e.pointerId); setCursor(n, distAt(e), 'profile'); };
  const onMove = (e) => { if (e.pointerType === 'mouse' || e.currentTarget.hasPointerCapture(e.pointerId)) setCursor(n, distAt(e), 'profile'); };
  const onKey = (e) => {
    const step = { ArrowRight: 100, ArrowUp: 100, ArrowLeft: -100, ArrowDown: -100, PageUp: 1000, PageDown: -1000 }[e.key];
    const at = cursor.stage === n && cursor.dist != null ? cursor.dist : 0;
    const d = step ? at + step : e.key === 'Home' ? 0 : e.key === 'End' ? track.length : null;
    if (d == null) return;
    e.preventDefault();
    setCursor(n, Math.max(0, Math.min(track.length, d)), 'profile');
  };

  return (
    <figure className="profile">
      <div ref={box} className="profile-box" tabIndex={0} role="slider"
        aria-label={`Elevation profile, stage ${n}. Arrow keys move along the stage 100 m at a time; Page Up and Page Down 1 km.`}
        aria-valuemin={0} aria-valuemax={(track.length / 1000).toFixed(1)} aria-valuenow={0} aria-valuetext="start"
        onPointerDown={onDown} onPointerMove={onMove} onKeyDown={onKey}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {g.yTicks.map((t) => <line key={t.v} x1={M.l} x2={W - M.r} y1={t.y} y2={t.y} className="tick" />)}
          {g.bands.map((b, i) => <path key={i} d={b.d} className={`grad grad-${b.band}`} />)}
          <path d={g.line} className="profile-line" />
          <line ref={cur} y1={M.t - 6} y2={H - M.b} className="profile-cursor" style={{ display: 'none' }} />
        </svg>
        <div className="profile-labels" aria-hidden="true">
          {g.yTicks.map((t) => <span key={t.v} className="yl" style={{ top: pct(t.y, H) }}>{num(t.v)}</span>)}
          {g.xTicks.map((t) => <span key={t.v} className="xl" style={{ left: pct(t.x, W) }}>{t.v}</span>)}
          <span className="xl unit" style={{ left: pct(W - M.r, W) }}>km</span>
          <span ref={dot} className="pdot" style={{ display: 'none' }} />
          <span ref={label} className="plabel num" style={{ display: 'none' }} />
        </div>
      </div>
      <figcaption className="profile-key">
        <span>Height in metres. {size ? `Vertical scale exaggerated ×${g.exaggeration(size[0], size[1])}.` : ''} Every stage uses the same height range.</span>
        <span className="key"><i className="grad-1" /> 5–10%</span>
        <span className="key"><i className="grad-2" /> 10–15%</span>
        <span className="key"><i className="grad-3" /> over 15%</span>
      </figcaption>
    </figure>
  );
}
