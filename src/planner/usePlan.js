// Plan state: from the URL first (a shared link), then this device's last
// plan, then defaults. Every change is written back to both.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { encodePlan, decodePlan } from './plancode.js';
import { NAISMITH } from './time.js';

const KEY = 'cordal-plan';
function defaults() {
  const m = new Date().getMonth() + 1;
  return { from: 1, to: 20, days: 20, kmh: NAISMITH.kmh, mph: NAISMITH.mph, month: m >= 6 && m <= 10 ? m : 7, tent: false };
}

export function usePlan() {
  const [params, setParams] = useSearchParams();
  const [plan, setPlan] = useState(() => {
    const fromUrl = decodePlan(params.get('p'));
    if (fromUrl) return fromUrl;
    try { const saved = decodePlan(localStorage.getItem(KEY)); if (saved) return saved; } catch { /* private mode */ }
    return defaults();
  });
  const code = encodePlan(plan);
  useEffect(() => {
    try { localStorage.setItem(KEY, code); } catch { /* ignore */ }
    if (params.get('p') !== code) setParams({ p: code }, { replace: true });
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const update = (patch) => setPlan((p) => {
    const next = { ...p, ...patch };
    if (next.to < next.from) next[patch.from != null ? 'to' : 'from'] = patch.from ?? patch.to;
    next.days = Math.max(1, Math.min(40, Math.round(next.days) || 1));
    if (!(next.kmh >= 1 && next.kmh <= 9)) next.kmh = p.kmh;
    if (!(next.mph >= 100 && next.mph <= 1200)) next.mph = p.mph;
    return next;
  });
  return { plan, update, reset: () => setPlan(defaults()), code };
}
