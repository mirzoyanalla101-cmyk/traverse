import { useLayoutEffect, useRef } from 'react';
import { useMap } from './MapProvider.jsx';

// A place on a page where the one map appears, with what it should show.
export default function MapSlot({ mode, className = '', label }) {
  const ctx = useMap();
  const ref = useRef(null);
  const hadMode = useRef(false);

  useLayoutEffect(() => {
    if (!ctx) return;
    ref.current.appendChild(ctx.engine.root);
    return () => {
      ctx.engine.setDrawProgress(1);
      ctx.engine.setInteractive(true);
      ctx.park();
    };
  }, [ctx]);

  useLayoutEffect(() => {
    if (!ctx) return;
    // animate only if the map was on screen a moment ago (page to page,
    // or stage to stage); a map arriving from nowhere just appears
    const recent = performance.now() - ctx.lastParked < 400;
    ctx.engine.setMode(mode, { animate: hadMode.current || recent });
    hadMode.current = true;
  }, [ctx, mode.type, mode.n]);

  return (
    <div className={`map-slot ${className}`} ref={ref}>
      {!ctx && <p className="map-fallback">{label ?? 'The map needs JavaScript. The route is described in words on each stage page.'}</p>}
    </div>
  );
}
