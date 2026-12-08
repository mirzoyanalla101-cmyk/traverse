import { Link } from 'react-router-dom';
import { useHead } from '../components/useHead.js';
import StageTable from '../components/StageTable.jsx';
import { ends } from '../data/places.js';
import { route } from '../data/generated/route.js';
import { kmNum, num } from '../lib/format.js';

export default function StagesIndex() {
  useHead('Stages', 'All twenty stages of the Cordal Way with distance, ascent, descent, walking time, grade and beds.');
  const day = route.stages.filter((s) => (ends[s.n - 1].bus || ends[s.n - 1].rail) && (ends[s.n].bus || ends[s.n].rail));
  return (
    <>
      <header className="wrap page-head">
        <h1>Stages</h1>
        <p className="lede">Times are walking time by Naismith's rule with no stops: add a quarter for breaks. Grades: Easy, Moderate, Hard, Serious (high, exposed, no exits).</p>
      </header>
      <section className="wrap sec"><StageTable /></section>
      <section className="wrap sec" id="day-walks" aria-labelledby="dw-h">
        <h2 id="dw-h">Day walks with a bus at both ends</h2>
        {day.length ? (
          <ul className="itemlist">
            {day.map((s) => <li key={s.n}><span className="at num">{s.n}</span><div><Link to={`/stages/${s.n}`}>{ends[s.n - 1].name} to {ends[s.n].name}</Link> <span className="num">{kmNum(s.distance)} km, ↑ {num(s.ascent)} m</span></div></li>)}
          </ul>
        ) : <p>None.</p>}
        <p>Check the last bus on the <Link to="/transport">transport page</Link> before you set out.</p>
      </section>
    </>
  );
}
