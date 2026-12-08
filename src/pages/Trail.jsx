// The trail overview. The one bold thing on the site: as you scroll, the
// route draws itself across the map from Valdeorna to the sea, and the
// stage numbers appear as the line reaches them. Scrolling back undraws it.
import { useEffect, useRef } from 'react';
import { useHead } from '../components/useHead.js';
import { useMap } from '../map/MapProvider.jsx';
import MapSlot from '../map/MapSlot.jsx';
import StageTable from '../components/StageTable.jsx';
import { trackScroll } from '../motion/scroll.js';
import { motion } from '../motion/prefs.js';
import { route } from '../data/generated/route.js';
import { num } from '../lib/format.js';

const C = route.stages;
const at = (n) => (C[n - 1].chainage + C[n - 1].distance) / route.total.distance;
const STEPS = [
  { to: 0.02, title: 'Valdeorna', text: 'The trail starts at the railway station, 2 h 10 from León. Three trains a day; the last arrives at 19:42.' },
  { to: at(5), title: 'Stages 1 to 5: valleys', text: `Chestnut woods, hay meadows and small villages, ${num((C[5].chainage) / 1000)} km to Pandiello. Shops in Santolaya and Pandiello.` },
  { to: at(8), title: 'Stages 6 to 8: the pastures', text: 'The first big climbs, to the huts and lakes of the high pasture. Rubiales is the last shop for two days.' },
  { to: at(12), title: 'Stages 9 to 12: the high section', text: 'Four days above 1,500 m, two of them on the crest of the Cordal. Exposed to storms in summer; a winter route from November to May.' },
  { to: at(17), title: 'Stages 13 to 17: forest and rivers', text: 'Beech forest, the Ribadosa valley and the Río Nora ford, then softer country north of the range.' },
  { to: 1, title: 'Stages 18 to 20: to the sea', text: `The last climb shows you the sea. ${num(route.total.distance / 1000)} km and ${num(route.total.ascent)} m of ascent end at the harbour wall in Porto Llanavar.` },
];

export default function Trail() {
  useHead('The trail', `The whole Cordal Way: ${num(route.total.distance / 1000)} km, ${num(route.total.ascent)} m of ascent, twenty stages from Valdeorna to Porto Llanavar.`);
  const ctx = useMap();
  const ref = useRef(null);
  useEffect(() => {
    if (!ctx) return;
    const e = ctx.engine;
    if (motion.reduced) { e.setDrawProgress(1); e.setInteractive(true); return; }
    // the drawing happens over the steps; the first and last screen are still
    const stop = trackScroll(ref.current, (p) => {
      const d = Math.max(0, Math.min(1, (p - 0.04) / 0.86));
      e.setDrawProgress(d);
      e.followHead(d);
      e.setInteractive(d >= 1);
    });
    return () => { stop(); e.setDrawProgress(1); e.setInteractive(true); };
  }, [ctx]);
  return (
    <>
      <header className="wrap page-head">
        <h1>The trail</h1>
        <p className="lede">{num(route.total.distance / 1000)} km in twenty stages, west to east along the Cordal and north to the coast. Scroll to follow the line.</p>
      </header>
      <section className="scrolly" ref={ref} aria-label="The route, section by section">
        <div className="scrolly-map"><MapSlot mode={{ type: 'overview' }} className="slot-overview" /></div>
        <ol className="scrolly-steps">
          {STEPS.map((s) => <li key={s.title} className="step"><h2>{s.title}</h2><p>{s.text}</p></li>)}
        </ol>
      </section>
      <section className="wrap sec"><StageTable /></section>
    </>
  );
}
