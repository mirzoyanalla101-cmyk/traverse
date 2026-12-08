import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { stays } from '../data/content/stays.js';
import { Fact } from '../components/Fact.jsx';

export default function Stays() {
  return (
    <Page title="Where to sleep" lede={`${stays.length} places along the route, in route order. Prices are per person per night and approximate. Each entry shows when a volunteer last checked it.`}>
      <ul className="stay-list">
        {stays.map((s) => (
          <li key={s.id} id={s.id} className="stay-card">
            <h2>{s.large ? <Link to={`/stay/${s.id}`}>{s.name}</Link> : s.name}</h2>
            <p className="num muted">Stage {s.stage}, {s.at === 'end' ? 'end' : `km ${s.km}`} · {s.place}</p>
            <dl className="mini">
              <div><dt>Kind</dt><dd>{s.kind}</dd></div>
              <div><dt>Price</dt><dd className="num">{s.price ? `about €${s.price}` : 'free'}</dd></div>
              <div><dt>Booking</dt><dd>{s.booking === 'no' ? 'not needed' : s.booking}</dd></div>
              <div><dt>Food</dt><dd>{s.meals}</dd></div>
              <div><dt>Drying room</dt><dd>{s.drying ? 'yes' : 'no'}</dd></div>
              <div><dt>Camping</dt><dd>{s.camping ? 'yes' : 'no'}</dd></div>
            </dl>
            {s.season && <p>{s.season}</p>}
            {s.note && <p>{s.note}</p>}
            <p><Fact verified={s.verified} by={s.by} ask={s.place}>{s.phone ? <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a> : 'No phone.'}</Fact></p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
