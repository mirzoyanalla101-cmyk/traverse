import { useEffect, useState } from 'react';
import { data, loadStage } from '../map/data.js';

export function useStageTrack(n) {
  const [t, setT] = useState(() => data.stages.get(n)?.l0 ?? null);
  useEffect(() => {
    let live = true;
    setT(data.stages.get(n)?.l0 ?? null);
    loadStage(n).then((s) => live && setT(s.l0));
    return () => { live = false; };
  }, [n]);
  return t;
}
