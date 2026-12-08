import { Navigate, useParams, Link } from 'react-router-dom';
import { route } from '../data/generated/route.js';
import { stages } from '../data/content/index.js';
import { ends } from '../data/places.js';
import { stays } from '../data/content/stays.js';
import { notices } from '../data/content/conditions.js';
import { hazards } from '../data/content/hazards.js';
import { redirects } from '../data/content/redirects.js';
import { useHead } from '../components/useHead.js';
import { useStageTrack } from '../components/useStageTrack.js';
import MapSlot from '../map/MapSlot.jsx';
import ElevationProfile from '../map/ElevationProfile.jsx';
import PrevNext from '../components/PrevNext.jsx';
import Notice from '../components/Notice.jsx';
import NotFound from './NotFound.jsx';
import StageFacts from './stage/StageFacts.jsx';
import StageDetail from './stage/StageDetail.jsx';
import { describeStage } from '../geo/describe.js';
import { km, m } from '../lib/format.js';

export function stageFromParam(id) {
  if (/^\d+$/.test(id)) return +id >= 1 && +id <= 20 ? { n: +id } : null;
  const s = stages.find((x) => x.slug === id);
  if (s) return { redirect: s.n };
  if (redirects[id]) return { redirect: redirects[id] };
  return null;
}

export default function Stage() {
  const { id } = useParams();
  const r = stageFromParam(id);
  if (!r) return <NotFound />;
  if (r.redirect) return <Navigate to={`/stages/${r.redirect}`} replace />;
  return <StageView n={r.n} />;
}

function StageView({ n }) {
  const s = route.stages[n - 1], c = stages[n - 1];
  const from = ends[n - 1].name, to = ends[n].name;
  useHead(`Stage ${n}: ${from} to ${to}`, `${km(s.distance)}, ${m(s.ascent)} up, ${m(s.descent)} down. Water, exits, beds and current conditions for stage ${n} of the Cordal Way.`);
  const track = useStageTrack(n);
  const month = new Date().getMonth() + 1;
  const live = notices.filter((x) => x.stages.includes(n));
  const seasonal = hazards.filter((h) => h.stages.includes(n) && h.months.includes(month));
  const words = track ? describeStage(track, c, from, to) : null;
  return (
    <article className="stage">
      <header className="wrap stage-head">
        <p className="kicker">Stage {n} of 20 · <Link to="/stages">all stages</Link></p>
        <h1>{from} <span aria-hidden="true">→</span><span className="sr-only">to</span> {to}</h1>
      </header>
      <div className="wrap">
        {live.map((x) => <Notice key={x.id} notice={x} compact={x.level === 'info'} />)}
        {seasonal.length > 0 && (
          <ul className="season-list" aria-label="Hazards this month">
            {seasonal.map((h) => <li key={h.id}><Link to={`/safety#${h.id}`}>{h.title}</Link>: {h.short}</li>)}
          </ul>
        )}
        <StageFacts n={n} />
        <PrevNext n={n} />
      </div>
      <section className="wrap stage-map" aria-labelledby="map-h">
        <h2 id="map-h" className="sr-only">Map and elevation profile</h2>
        <MapSlot mode={{ type: 'stage', n }} className="slot-stage" />
        <ElevationProfile n={n} />
      </section>
      <div className="wrap stage-body">
        <section aria-labelledby="words-h" className="sec">
          <h2 id="words-h">The route in words</h2>
          {words ? <ol className="route-words">{words.map((w, i) => <li key={i}>{w.text}</li>)}</ol> : <p className="muted">Loading the route description…</p>}
        </section>
        <section aria-labelledby="like-h" className="sec">
          <h2 id="like-h">What the walking is like</h2>
          <p className="lede">{c.text}</p>
        </section>
        <StageDetail n={n} stays={stays.filter((x) => x.stage === n)} />
      </div>
      <div className="wrap"><PrevNext n={n} /></div>
    </article>
  );
}
