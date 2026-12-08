// Dev overlay (?dev in the URL): frame time, loop subscribers, scroll
// trackers, observed reveals, and the camera interpolation switch.
import { useEffect, useState } from 'react';
import { stats } from '../motion/loop.js';
import { scrollStats } from '../motion/scroll.js';
import { revealStats } from '../motion/reveal.js';
import { cameraOptions } from '../map/camera.js';

export default function DevOverlay() {
  const [on] = useState(() => typeof location !== 'undefined' && /[?&]dev\b/.test(location.search));
  const [, tick] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => tick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, [on]);
  if (!on) return null;
  return (
    <div className="dev" aria-hidden="true">
      <div>frame avg {stats.avg.toFixed(1)} ms · worst {stats.worst.toFixed(1)} ms · work {(stats.work ?? 0).toFixed(2)} ms</div>
      <div>loop subscribers {stats.subscribers} · scroll trackers {scrollStats().trackers} · reveals pending {revealStats().targets}</div>
      <label><input type="checkbox" defaultChecked onChange={(e) => { cameraOptions.interp = e.target.checked ? 'log' : 'linear-scale'; }} /> zoom interpolated in log space</label>
    </div>
  );
}
