import { Link } from 'react-router-dom';
import { route } from '../data/generated/route.js';
import { notices } from '../data/content/conditions.js';
import { useHead } from '../components/useHead.js';
import Notice from '../components/Notice.jsx';
import { num } from '../lib/format.js';

export default function Home() {
  useHead(null, 'The Cordal Way: 371 km in twenty stages across the Cordal, from the station at Valdeorna to the harbour at Porto Llanavar.');
  const t = route.total;
  return (
    <>
      <section className="hero wrap">
        <p className="kicker">A waymarked walk, maintained by volunteers</p>
        <h1>The Cordal Way crosses the mountains in twenty stages, from a railway station to a harbour wall.</h1>
        <dl className="hero-facts num">
          <div><dt>Distance</dt><dd>{num(t.distance / 1000)} km</dd></div>
          <div><dt>Ascent</dt><dd>{num(t.ascent)} m</dd></div>
          <div><dt>Stages</dt><dd>20</dd></div>
          <div><dt>Season</dt><dd>June to October</dd></div>
        </dl>
        <div className="actions">
          <Link className="btn btn-primary" to="/stages">Find a stage</Link>
          <Link className="btn" to="/planner">Plan your days</Link>
        </div>
      </section>
      <section className="wrap sec" aria-labelledby="now-h">
        <h2 id="now-h">On the trail now</h2>
        {notices.map((n) => <Notice key={n.id} notice={n} compact />)}
        <p><Link to="/conditions">Conditions and recent reports</Link></p>
      </section>
      <section className="wrap sec" aria-labelledby="start-h">
        <h2 id="start-h">Start here</h2>
        <ul className="cards">
          <li><h3><Link to="/plan">Planning the whole walk</Link></h3><p>When to go, how long it takes, how fit you need to be, what to carry.</p></li>
          <li><h3><Link to="/stages">Walking tomorrow</Link></h3><p>Each stage: distance, climb, water, exits and beds first, then the route in words.</p></li>
          <li><h3><Link to="/stages#day-walks">Out for one day</Link></h3><p>Stages with a bus at both ends, so you can leave the car at home.</p></li>
          <li><h3><Link to="/association">Helping</Link></h3><p>Sixty-four volunteers keep 371 km of waymarks. Join them, or give.</p></li>
        </ul>
      </section>
      <section className="wrap sec" aria-labelledby="see-h">
        <h2 id="see-h">See where it goes</h2>
        <p>The route drawn across the map, stage by stage: <Link to="/trail">the trail</Link>.</p>
      </section>
    </>
  );
}
