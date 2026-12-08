// The map lives ABOVE the router. Pages do not own it; they offer a slot
// (MapSlot) and the one map element is moved into it. Moving a canvas keeps
// its pixels, so navigating never reloads or flashes the map - it moves.
import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMapEngine } from './engine.js';

const Ctx = createContext(null);
export const useMap = () => useContext(Ctx);

export function MapProvider({ children }) {
  const navigate = useNavigate();
  const nav = useRef(navigate);
  nav.current = navigate;
  const park = useRef(null);
  const [value] = useState(() => {
    if (typeof document === 'undefined') return null;
    const engine = createMapEngine({ onNavigate: (href) => nav.current(href) });
    return { engine, lastParked: 0, park: () => {} };
  });
  useLayoutEffect(() => {
    if (!value) return;
    value.park = () => { park.current?.appendChild(value.engine.root); value.lastParked = performance.now(); };
    if (!value.engine.root.parentNode) value.park();
  }, [value]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div ref={park} className="map-park" aria-hidden="true" />
    </Ctx.Provider>
  );
}
